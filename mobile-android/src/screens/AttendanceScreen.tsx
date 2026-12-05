import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';
import { mobileFetch } from '../services/api';

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
}

export default function AttendanceScreen({ onBack }: { onBack: () => void }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [pct, setPct] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mobileFetch<{ attendancePct: number; items: AttendanceRecord[] }>('/attendance')
      .then((res) => {
        setPct(res.attendancePct ?? 0);
        setRecords(res.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.appBarTitle}>Attendance Record</Text>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Overall Attendance</Text>
        <Text style={styles.summaryValue}>{pct}%</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={GCI_COLORS.primary} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          ListEmptyComponent={<Text style={styles.empty}>No attendance records yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.rowCard}>
              <Text style={styles.date}>{item.date}</Text>
              <Text
                style={[
                  styles.status,
                  { color: item.status === 'PRESENT' ? GCI_COLORS.success : item.status === 'LATE' ? GCI_COLORS.warning : GCI_COLORS.error },
                ]}
              >
                {item.status}
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GCI_COLORS.background },
  appBar: { backgroundColor: GCI_COLORS.primary, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { color: GCI_COLORS.surface, fontSize: 20, fontWeight: '700' },
  appBarTitle: { color: GCI_COLORS.surface, fontSize: 18, fontWeight: '700' },
  summaryCard: { margin: 16, padding: 18, backgroundColor: GCI_COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: GCI_COLORS.border },
  summaryLabel: { color: GCI_COLORS.muted, fontSize: 13 },
  summaryValue: { color: GCI_COLORS.primary, fontSize: 30, fontWeight: '800', marginTop: 4 },
  rowCard: { backgroundColor: GCI_COLORS.surface, padding: 14, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', borderWidth: 1, borderColor: GCI_COLORS.border },
  date: { color: GCI_COLORS.navy, fontWeight: '600' },
  status: { fontWeight: '700', fontSize: 13 },
  empty: { textAlign: 'center', color: GCI_COLORS.muted, marginTop: 24 },
});
