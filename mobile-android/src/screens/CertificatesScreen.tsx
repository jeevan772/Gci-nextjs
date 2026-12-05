import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { GCI_COLORS } from '../theme';
import { downloadAndShareCertificate, mobileFetch } from '../services/api';

interface CertItem {
  id: string;
  certificateNo: string;
  grade: string;
  originalName: string;
  course?: { title: string };
}

export default function CertificatesScreen({ onBack }: { onBack: () => void }) {
  const [certs, setCerts] = useState<CertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    mobileFetch<CertItem[]>('/certificates')
      .then((res) => setCerts(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (item: CertItem) => {
    try {
      setDownloadingId(item.id);
      await downloadAndShareCertificate(item.id, item.originalName || `${item.certificateNo}.pdf`);
    } catch (e: any) {
      Alert.alert('Download Error', e?.message || 'Unable to download PDF certificate.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={onBack}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.appBarTitle}>PDF Certificates</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={GCI_COLORS.primary} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={certs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={<Text style={styles.empty}>No certificates issued yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.certNo}>{item.certificateNo}</Text>
              <Text style={styles.course}>{item.course?.title || 'Institute Certificate'}</Text>
              <Text style={styles.grade}>Grade: {item.grade}</Text>
              <TouchableOpacity
                style={styles.downloadBtn}
                onPress={() => handleDownload(item)}
                disabled={downloadingId === item.id}
              >
                <Text style={styles.downloadText}>
                  {downloadingId === item.id ? 'Downloading PDF...' : 'Download PDF Certificate'}
                </Text>
              </TouchableOpacity>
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
  card: { backgroundColor: GCI_COLORS.surface, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: GCI_COLORS.border },
  certNo: { color: GCI_COLORS.primary, fontWeight: '700', fontSize: 12 },
  course: { color: GCI_COLORS.navy, fontWeight: '700', fontSize: 16, marginTop: 4 },
  grade: { color: GCI_COLORS.success, fontWeight: '600', marginTop: 4, marginBottom: 12 },
  downloadBtn: { backgroundColor: GCI_COLORS.primary, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  downloadText: { color: GCI_COLORS.surface, fontWeight: '700' },
  empty: { textAlign: 'center', color: GCI_COLORS.muted, marginTop: 32 },
});
