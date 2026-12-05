import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';
import { mobileFetch } from '../services/api';

interface FeeItem {
  id: string;
  receiptNo: string;
  amountINR: number;
  channel: 'ONLINE' | 'OFFLINE_CASH';
  method: string;
  referenceNo?: string | null;
  paidAt: string;
}

export default function FeeDetailsScreen({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<FeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mobileFetch<{ items: FeeItem[] }>('/fees')
      .then((res) => setItems(res.items || []))
      .catch((e) => setError(e.message || 'Unable to load fee records'))
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = items.reduce((sum, p) => sum + (p.amountINR || 0), 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.appBarTitle}>Fee Details & Slips</Text>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.label}>Total Paid</Text>
        <Text style={styles.amount}>₹ {totalPaid.toLocaleString('en-IN')}</Text>
        <Text style={styles.due}>{items.length} verified receipt(s)</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={GCI_COLORS.primary} style={{ marginTop: 28 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No fee payment slips recorded yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.receiptCard}>
              <View style={styles.row}>
                <Text style={styles.receiptNo}>{item.receiptNo}</Text>
                <Text style={[styles.badge, item.channel === 'ONLINE' ? styles.onlineBadge : styles.cashBadge]}>
                  {item.channel === 'ONLINE' ? 'Online UPI' : 'Offline Cash'}
                </Text>
              </View>
              <Text style={styles.receiptAmount}>₹ {item.amountINR.toLocaleString('en-IN')}</Text>
              <Text style={styles.meta}>
                {item.method}{item.referenceNo ? ` • Ref: ${item.referenceNo}` : ''}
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
  label: { color: GCI_COLORS.muted, fontSize: 13 },
  amount: { color: GCI_COLORS.navy, fontSize: 28, fontWeight: '800', marginTop: 4 },
  due: { color: GCI_COLORS.success, fontSize: 12, fontWeight: '600', marginTop: 4 },
  receiptCard: { backgroundColor: GCI_COLORS.surface, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: GCI_COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  receiptNo: { color: GCI_COLORS.primary, fontWeight: '700', fontSize: 12 },
  badge: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  onlineBadge: { backgroundColor: GCI_COLORS.primarySoft, color: GCI_COLORS.primary },
  cashBadge: { backgroundColor: GCI_COLORS.successSoft, color: GCI_COLORS.success },
  receiptAmount: { color: GCI_COLORS.navy, fontSize: 18, fontWeight: '800', marginTop: 6 },
  meta: { color: GCI_COLORS.muted, fontSize: 12, marginTop: 4 },
  errorText: { color: GCI_COLORS.error, textAlign: 'center', marginTop: 24, paddingHorizontal: 20 },
  emptyText: { color: GCI_COLORS.muted, textAlign: 'center', marginTop: 24 },
});
