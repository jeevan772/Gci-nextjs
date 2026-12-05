import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView } from 'react-native';

export default function StudentDashboardScreen({
  studentName = 'Seerat Rai',
  studentId = 'STU001',
  onNavigate,
}: {
  studentName?: string;
  studentId?: string;
  onNavigate: (screen: string) => void;
}) {
  const firstLetter = studentName.trim().charAt(0).toUpperCase() || 'S';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Student Dashboard</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.profileCenter}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>{firstLetter}</Text>
          </View>
          <Text style={styles.name}>{studentName}</Text>
          <Text style={styles.studentId}>Student ID: {studentId}</Text>
        </View>

        <View style={styles.grid}>
          {[
            { id: 'courses', label: 'My Courses', sub: '2 Enrolled' },
            { id: 'attendance', label: 'Attendance', sub: '94% Present' },
            { id: 'fees', label: 'Fees', sub: 'Paid' },
            { id: 'certificates', label: 'Certificates', sub: 'PDF Ready' },
          ].map((tile) => (
            <TouchableOpacity key={tile.id} style={styles.tile} onPress={() => onNavigate(tile.id)}>
              <Text style={styles.tileTitle}>{tile.label}</Text>
              <Text style={styles.tileSub}>{tile.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { backgroundColor: '#155EEF', paddingHorizontal: 20, paddingVertical: 16 },
  appBarTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  body: { padding: 16 },
  profileCenter: { alignItems: 'center', marginVertical: 12 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#155EEF', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  avatarLetter: { color: '#FFFFFF', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: '#111827', marginTop: 10 },
  studentId: { fontSize: 12, color: '#64748B', marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  tile: { width: '48%', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, marginBottom: 14, alignItems: 'center', elevation: 2 },
  tileTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  tileSub: { fontSize: 12, color: '#64748B', marginTop: 4 },
});
