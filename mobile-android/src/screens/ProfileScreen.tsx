import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { GCI_COLORS } from '../theme';
import { AuthUser } from '../services/api';

export default function ProfileScreen({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const initial = user.fullName.trim().charAt(0).toUpperCase() || 'S';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Student Profile</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user.fullName}</Text>
        <Text style={styles.meta}>{user.email}</Text>
        {user.studentCode ? <Text style={styles.code}>Student ID: {user.studentCode}</Text> : null}

        <View style={styles.infoCard}>
          <Text style={styles.infoHeading}>Global Computer Institute (ISO 9001:2015)</Text>
          <Text style={styles.infoLine}>Near Bus Stand, Manne Wala Road, Jalalabad (West), Punjab</Text>
          <Text style={styles.infoLine}>Helpline: 98770-92062 • 85569-50470 • 98555-25945</Text>
          <Text style={styles.infoLine}>Email: globalacademyjbd@gmail.com</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GCI_COLORS.background },
  appBar: { backgroundColor: GCI_COLORS.primary, padding: 18 },
  appBarTitle: { color: GCI_COLORS.surface, fontSize: 18, fontWeight: '700' },
  body: { padding: 20, alignItems: 'center' },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: GCI_COLORS.primary, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  avatarText: { color: GCI_COLORS.surface, fontSize: 32, fontWeight: '800' },
  name: { color: GCI_COLORS.navy, fontSize: 20, fontWeight: '800', marginTop: 12 },
  meta: { color: GCI_COLORS.muted, fontSize: 13, marginTop: 4 },
  code: { color: GCI_COLORS.primary, fontWeight: '700', fontSize: 13, marginTop: 6 },
  infoCard: { width: '100%', backgroundColor: GCI_COLORS.surface, borderRadius: 14, padding: 16, marginTop: 22, borderWidth: 1, borderColor: GCI_COLORS.border },
  infoHeading: { color: GCI_COLORS.navy, fontWeight: '700', fontSize: 14, marginBottom: 6 },
  infoLine: { color: GCI_COLORS.muted, fontSize: 12, marginTop: 3 },
  logoutBtn: { width: '100%', backgroundColor: GCI_COLORS.error, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 24 },
  logoutText: { color: GCI_COLORS.surface, fontWeight: '700', fontSize: 15 },
});
