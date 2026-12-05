import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:4000/api/v1';
const TOKEN_KEY = 'gci_android_jwt';
const REFRESH_KEY = 'gci_android_refresh_jwt';
const USER_KEY = 'gci_android_user';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  studentCode?: string | null;
}

export async function saveSession(accessToken: string, refreshToken: string, user: AuthUser) {
  await SecureStore.setItemAsync(TOKEN_KEY, accessToken);
  await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

export async function loadSession(): Promise<{ token: string | null; refreshToken: string | null; user: AuthUser | null }> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  const rawUser = await SecureStore.getItemAsync(USER_KEY);
  return { token, refreshToken, user: rawUser ? JSON.parse(rawUser) : null };
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export async function getCoarseLocationWithConsent(): Promise<{ coarseLocation: string; consentGiven: boolean }> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { coarseLocation: 'Permission Declined', consentGiven: false };
    }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const [geo] = await Location.reverseGeocodeAsync({
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    });
    const label = geo ? `${geo.city || geo.subregion || 'Punjab'}, ${geo.region || 'IN'}` : 'Punjab, IN';
    return { coarseLocation: label, consentGiven: true };
  } catch {
    return { coarseLocation: 'Location Unavailable', consentGiven: false };
  }
}

async function tryRefreshMobileToken(): Promise<string | null> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      await clearSession();
      return null;
    }
    const json = await res.json();
    const data = json?.data ?? json;
    if (data?.accessToken && data?.refreshToken) {
      await SecureStore.setItemAsync(TOKEN_KEY, data.accessToken);
      await SecureStore.setItemAsync(REFRESH_KEY, data.refreshToken);
      if (data.user) await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function mobileFetch<T>(path: string, options: RequestInit = {}, allowRetry = true): Promise<T> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 && allowRetry && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const refreshed = await tryRefreshMobileToken();
    if (refreshed) return mobileFetch<T>(path, options, false);
    await clearSession();
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || `Network request failed (${res.status})`);
  }
  return (json?.data !== undefined ? json.data : json) as T;
}

export async function downloadAndShareCertificate(certificateId: string, fileName: string) {
  let token = await SecureStore.getItemAsync(TOKEN_KEY);
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const targetUri = `${FileSystem.documentDirectory}${safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`}`;
  let result = await FileSystem.downloadAsync(`${API_BASE}/certificates/${certificateId}/download`, targetUri, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (result.status === 401) {
    token = await tryRefreshMobileToken();
    if (token) {
      result = await FileSystem.downloadAsync(`${API_BASE}/certificates/${certificateId}/download`, targetUri, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  }
  if (result.status !== 200) {
    throw new Error(`Certificate download failed (${result.status})`);
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(result.uri, { mimeType: 'application/pdf' });
  }
  return result.uri;
}
