import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';

export default function LoginScreen({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void> | void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) return;
    try {
      setSubmitting(true);
      await onLogin(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>Global Computer Institute</Text>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Simple Email Login • Location & IP Protected</Text>
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          placeholderTextColor={GCI_COLORS.muted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={GCI_COLORS.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity
          style={[styles.button, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={GCI_COLORS.surface} />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GCI_COLORS.background, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: GCI_COLORS.surface, borderRadius: 18, padding: 24, borderWidth: 1, borderColor: GCI_COLORS.border },
  brand: { color: GCI_COLORS.primary, fontSize: 13, fontWeight: '700', marginBottom: 6 },
  title: { color: GCI_COLORS.navy, fontSize: 24, fontWeight: '800' },
  subtitle: { color: GCI_COLORS.muted, fontSize: 12, marginTop: 4, marginBottom: 20 },
  input: { backgroundColor: GCI_COLORS.background, borderWidth: 1, borderColor: GCI_COLORS.border, borderRadius: 12, padding: 14, color: GCI_COLORS.navy, marginBottom: 12 },
  button: { backgroundColor: GCI_COLORS.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  buttonText: { color: GCI_COLORS.surface, fontSize: 16, fontWeight: '700' },
});
