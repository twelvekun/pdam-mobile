import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BorderRadius, Colors, Shadows, Spacing } from "../constants/colors";
import { apiClient } from "../utils/api";

// Mendefinisikan bentuk data pelanggan
interface Pelanggan {
  id: number;
  nama: string;
  nomor_rekening: string;
  alamat?: string; 
}

export default function DaftarWarga() {
  const router = useRouter();
  // Menangkap parameter yang dikirim dari halaman Home
  const { status, month, year } = useLocalSearchParams<{ status: string; month: string; year: string }>();
  
  const [warga, setWarga] = useState<Pelanggan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSudah = status === "sudah";

  useEffect(() => {
    fetchDaftarWarga();
  }, [status, month, year]);

  const fetchDaftarWarga = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient<Pelanggan[]>(
        `/dashboard/detail?status=${status}&month=${month}&year=${year}`
      );

      if (response.success && response.data) {
        setWarga(response.data);
      } else {
        setError("Gagal memuat data warga.");
      }
    } catch (err) {
      console.error(err);
      setError("Koneksi gagal, silakan periksa jaringan.");
    } finally {
      setIsLoading(false);
    }
  };

  // Komponen untuk masing-masing baris warga
  const renderItem = ({ item, index }: { item: Pelanggan; index: number }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.badge, { backgroundColor: isSudah ? '#dcfce7' : '#fee2e2' }]}>
          <Text style={styles.badgeText}>{index + 1}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.namaWarga}>{item.nama}</Text>
          <Text style={styles.rekeningWarga}>Rek: {item.nomor_rekening}</Text>
        </View>
        <Text style={{ fontSize: 24 }}>{isSudah ? '✅' : '⏳'}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: isSudah ? Colors.success : Colors.error }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>⬅ Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Daftar Warga {isSudah ? "Sudah Dicatat" : "Belum Dicatat"}
        </Text>
        <Text style={styles.headerSubtitle}>
          Periode: Bulan {month} Tahun {year}
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Memuat daftar warga...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchDaftarWarga}>
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={warga}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎉</Text>
              <Text style={styles.emptyText}>
                {isSudah 
                  ? "Belum ada warga yang dicatat pada bulan ini." 
                  : "Hebat! Semua warga sudah dicatat bulan ini."}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 10,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    ...Shadows.medium,
  },
  backButton: { marginBottom: Spacing.md, alignSelf: "flex-start", padding: 5, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8 },
  backText: { color: Colors.surface, fontSize: 14, fontWeight: "bold" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: Colors.surface, marginBottom: Spacing.xs },
  headerSubtitle: { fontSize: 14, color: Colors.surface, opacity: 0.9 },
  
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: Spacing.xl },
  loadingText: { marginTop: Spacing.md, color: Colors.textSecondary },
  errorText: { color: Colors.error, fontSize: 16, marginBottom: Spacing.md, textAlign: "center" },
  retryButton: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  retryButtonText: { color: Colors.surface, fontWeight: "bold" },
  
  listContainer: { padding: Spacing.lg, paddingBottom: 40 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.small,
  },
  cardHeader: { flexDirection: "row", alignItems: "center" },
  badge: { width: 30, height: 30, borderRadius: 15, justifyContent: "center", alignItems: "center", marginRight: Spacing.md },
  badgeText: { fontWeight: "bold", color: Colors.text },
  infoContainer: { flex: 1 },
  namaWarga: { fontSize: 16, fontWeight: "bold", color: Colors.text, marginBottom: 2 },
  rekeningWarga: { fontSize: 13, color: Colors.textSecondary },
  
  emptyContainer: { alignItems: "center", marginTop: 60, padding: Spacing.xl },
  emptyIcon: { fontSize: 60, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary, textAlign: "center", lineHeight: 24 },
});