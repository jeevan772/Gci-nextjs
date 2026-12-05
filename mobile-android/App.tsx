import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Alert } from 'react-native';

import { GCI_COLORS } from './src/theme';
import { AuthUser, clearSession, getCoarseLocationWithConsent, loadSession, mobileFetch, saveSession } from './src/services/api';
import LoginScreen from './src/screens/LoginScreen';
import StudentDashboardScreen from './src/screens/StudentDashboardScreen';
import CoursesScreen from './src/screens/CoursesScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import FeeDetailsScreen from './src/screens/FeeDetailsScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';
import CertificatesScreen from './src/screens/CertificatesScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ user, onLogout, navigation }: { user: AuthUser; onLogout: () => void; navigation: any }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GCI_COLORS.primary,
        tabBarInactiveTintColor: GCI_COLORS.muted,
        tabBarStyle: { backgroundColor: GCI_COLORS.surface, borderTopColor: GCI_COLORS.border },
      }}
    >
      <Tab.Screen name="Home">
        {() => (
          <StudentDashboardScreen
            studentName={user.fullName}
            studentId={user.studentCode || 'STU001'}
            onNavigate={(screen) => navigation.navigate(screen)}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Profile">
        {() => <ProfileScreen user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    loadSession().then(({ user: saved }) => {
      if (saved) setUser(saved);
    });
  }, []);

  const handleLogin = async (email: string, password = '') => {
    try {
      const loc = await getCoarseLocationWithConsent();
      const res = await mobileFetch<{ accessToken: string; refreshToken: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          coarseLocation: loc.coarseLocation,
          consentGiven: loc.consentGiven,
        }),
      });
      await saveSession(res.accessToken, res.refreshToken, res.user);
      setUser(res.user);
    } catch (err: any) {
      Alert.alert('Login Failed', err?.message || 'Unable to authenticate with GCI server.');
    }
  };

  const handleLogout = async () => {
    try {
      await mobileFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on sign out
    }
    await clearSession();
    setUser(null);
  };

  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor={GCI_COLORS.primary} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login">
            {() => <LoginScreen onLogin={(email, password) => handleLogin(email, password)} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="MainTabs">
              {({ navigation }) => <MainTabs user={user} onLogout={handleLogout} navigation={navigation} />}
            </Stack.Screen>
            <Stack.Screen name="Fees">
              {({ navigation }) => <FeeDetailsScreen onBack={() => navigation.goBack()} />}
            </Stack.Screen>
            <Stack.Screen name="Attendance">
              {({ navigation }) => <AttendanceScreen onBack={() => navigation.goBack()} />}
            </Stack.Screen>
            <Stack.Screen name="Certificates">
              {({ navigation }) => <CertificatesScreen onBack={() => navigation.goBack()} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
