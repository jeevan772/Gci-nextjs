import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';
import { mobileFetch } from '../services/api';

interface CourseItem {
  id: string;
  code: string;
  title: string;
  duration: string;
  progressPct?: number;
}

export default function CoursesScreen() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mobileFetch<{ items: CourseItem[] }>('/courses')
      .then((res) => setCourses(res.items || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>My Enrolled Courses</Text>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color={GCI_COLORS.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No enrolled courses found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.codeBadge}>{item.code}</Text>
                <Text style={styles.duration}>{item.duration}</Text>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${item.progressPct ?? 0}%` }]} />
              </View>
              <Text style={styles.progressLabel}>Progress: {item.progressPct ?? 0}%</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GCI_COLORS.background },
  appBar: { backgroundColor: GCI_COLORS.primary, padding: 18 },
  appBarTitle: { color: GCI_COLORS.surface, fontSize: 18, fontWeight: '700' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: GCI_COLORS.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: GCI_COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  codeBadge: { backgroundColor: GCI_COLORS.primarySoft, color: GCI_COLORS.primary, fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  duration: { color: GCI_COLORS.muted, fontSize: 12 },
  title: { color: GCI_COLORS.navy, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  progressTrack: { height: 7, backgroundColor: '#E2E8F0', borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: GCI_COLORS.primary, borderRadius: 99 },
  progressLabel: { marginTop: 6, fontSize: 12, color: GCI_COLORS.muted, fontWeight: '600' },
  errorText: { color: GCI_COLORS.error, textAlign: 'center', marginTop: 32, paddingHorizontal: 20 },
  emptyText: { color: GCI_COLORS.muted, textAlign: 'center', marginTop: 32 },
});
