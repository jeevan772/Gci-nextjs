const API_BASE =
  (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const ACCESS_TOKEN_KEY = 'gci_access_token';
const REFRESH_TOKEN_KEY = 'gci_refresh_token';

export interface ApiEnvelope<T> {
  success: boolean;
  timestamp: string;
  data: T;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const tokenStore = {
  get: (): string | null => {
    try {
      return sessionStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  getRefresh: (): string | null => {
    try {
      return sessionStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setTokens: (accessToken: string, refreshToken?: string) => {
    try {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      if (refreshToken) sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch {
      // Ignore storage errors
    }
  },
  clear: () => {
    try {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      credentials: 'include',
    });
    if (!res.ok) {
      tokenStore.clear();
      return null;
    }
    const json = await res.json();
    const data = json?.data ?? json;
    if (data?.accessToken) {
      tokenStore.setTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  const token = tokenStore.get();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && allowRetry && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const newAccess = await tryRefreshAccessToken();
    if (newAccess) {
      return apiRequest<T>(path, options, false);
    }
    tokenStore.clear();
  }

  if (!res.ok) {
    let payload: any = null;
    try {
      payload = await res.json();
    } catch {
      payload = { message: res.statusText };
    }
    const msg = Array.isArray(payload?.message)
      ? payload.message.join(', ')
      : payload?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, payload);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    return (await res.blob()) as unknown as T;
  }

  const json = (await res.json()) as ApiEnvelope<T>;
  return json?.data !== undefined ? json.data : (json as unknown as T);
}
