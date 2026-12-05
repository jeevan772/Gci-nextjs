import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';
import { mobileFetch } from '../services/api';

interface Notice {
  id: string;
  title: string;
  body: string;
  tag: string;
  createdAt: string;
}

export default function NotificationsScreen() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mobileFetch<{ items: Notice[] }>('/notifications')
      .then((res) => setNotices(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Notifications</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={GCI_COLORS.primary} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={notices}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={<Text style={styles.empty}>No institute notices right now.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.tag}>{item.tag}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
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
  card: { backgroundColor: GCI_COLORS.surface, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: GCI_COLORS.border },
  tag: { color: GCI_COLORS.primary, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  title: { color: GCI_COLORS.navy, fontSize: 15, fontWeight: '700', marginTop: 4 },
  body: { color: GCI_COLORS.muted, fontSize: 13, marginTop: 4, lineHeight: 19 },
  empty: { textAlign: 'center', color: GCI_COLORS.muted, marginTop: 32 },
});
