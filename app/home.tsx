import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useEffect, useState, useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient"; // <-- IMPORT INI
import { BorderRadius, Colors, Shadows, Spacing } from "../constants/colors";
import { apiClient } from "../utils/api";

interface DashboardData {
  periode: {
    bulan: string;
    tahun: string;
  };
  statistik: {
    total_pelanggan: number;
    sudah_dicatat: number;
    belum_dicatat: number;
  };
}

const BULAN_OPTIONS = [
  { label: "Januari", value: "01" }, { label: "Februari", value: "02" },
  { label: "Maret", value: "03" }, { label: "April", value: "04" },
  { label: "Mei", value: "05" }, { label: "Juni", value: "06" },
  { label: "Juli", value: "07" }, { label: "Agustus", value: "08" },
  { label: "September", value: "09" }, { label: "Oktober", value: "10" },
  { label: "November", value: "11" }, { label: "Desember", value: "12" },
];

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString().padStart(2, "0"));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const currentYear = new Date().getFullYear();
  const tahunOptions = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData(selectedMonth, selectedYear);
    }, [selectedMonth, selectedYear])
  );

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Peringatan", "Mohon izinkan akses lokasi agar bisa mencatat meteran warga.");
      }
    } catch (error) {
      console.error("Location permission error:", error);
    }
  };

  const fetchDashboardData = async (month: string, year: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient<DashboardData>(`/dashboard?month=${month}&year=${year}`);
      if (response.success && response.data) {
        setDashboardData(response.data);
      } else {
        setError("Gagal memuat data dashboard");
      }
    } catch (err) {
      setError("Koneksi gagal, silakan coba lagi");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("userToken");
      router.replace("/");
    } catch (error) {
      console.error(error);
    }
  };

  const monthName = BULAN_OPTIONS.find(b => b.value === selectedMonth)?.label || "";

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

      <View style={styles.contentPadding}>
        
        {/* --- BANNER SELAMAT DATANG (MIRIP WEB) --- */}
        <LinearGradient
          colors={['#2563eb', '#06b6d4']} // Gradasi biru ke cyan
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bannerContainer}
        >
          {/* Efek Cahaya Dekoratif */}
          <View style={styles.bannerCircleTop} />
          <View style={styles.bannerCircleBottom} />

          <Text style={styles.bannerTitle}>Selamat Datang di Tirto Jaya Abadi</Text>
          <Text style={styles.bannerSubtitle}>Sistem Informasi Pengelolaan Air Bersih Desa</Text>

          <View style={styles.bannerDivider} />

          {/* Grid Info Pengurus */}
          <View style={styles.bannerInfoGrid}>
            <View style={styles.bannerInfoItem}>
              <Text style={styles.bannerInfoLabel}>Ketua Pengelola</Text>
              <Text style={styles.bannerInfoValue}>🧑‍💼 M. Zaenuri</Text>
            </View>
            <View style={styles.bannerInfoItem}>
              <Text style={styles.bannerInfoLabel}>Sekretaris</Text>
              <Text style={styles.bannerInfoValue}>👩‍💼 RENA</Text>
            </View>
          </View>
        </LinearGradient>
        {/* --- AKHIR BANNER --- */}
        {/* FILTER DROPDOWN */}
      <View style={styles.filterContainer}>
        <View style={styles.filterRow}>
          <View style={styles.pickerWrapper}>
            <Picker 
              selectedValue={selectedMonth} 
              onValueChange={setSelectedMonth} 
              style={styles.picker}
              dropdownIconColor="#1f2937" // <-- TAMBAHKAN INI (Ikon panah jadi gelap)
            >
              {BULAN_OPTIONS.map((item) => (
                <Picker.Item 
                  key={item.value} 
                  label={item.label} 
                  value={item.value} 
                  color="#1f2937" // <-- TAMBAHKAN INI (Teks jadi gelap)
                />
              ))}
            </Picker>
          </View>
          <View style={styles.pickerWrapper}>
            <Picker 
              selectedValue={selectedYear} 
              onValueChange={setSelectedYear} 
              style={styles.picker}
              dropdownIconColor="#1f2937" // <-- TAMBAHKAN INI
            >
              {tahunOptions.map((tahun) => (
                <Picker.Item 
                  key={tahun} 
                  label={tahun} 
                  value={tahun} 
                  color="#1f2937" // <-- TAMBAHKAN INI
                />
              ))}
            </Picker>
          </View>
        </View>
      </View>

        {/* LOADING & ERROR STATES */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Memuat data pencatatan...</Text>
          </View>
        )}
        {error && !isLoading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => fetchDashboardData(selectedMonth, selectedYear)}>
              <Text style={styles.retryButtonText}>Coba Lagi</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STATS CARDS & MENU */}
        {!isLoading && dashboardData && (
          <>
            <View style={styles.statsHeader}>
              <Text style={styles.sectionTitle}>Progress {monthName} {selectedYear}</Text>
              <Text style={styles.sectionIcon}>📈</Text>
            </View>

            <View style={styles.statsGrid}>
              <TouchableOpacity 
                style={[styles.statCard, { backgroundColor: Colors.statsBlue }]}
                onPress={() => router.push(`/daftar-warga?status=sudah&month=${selectedMonth}&year=${selectedYear}`)}
              >
                <Text style={styles.statIcon}>✅</Text>
                <Text style={styles.statValue}>{dashboardData.statistik.sudah_dicatat}</Text>
                <Text style={styles.statLabel}>Sudah Dicatat</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.statCard, { backgroundColor: Colors.statsRed }]}
                onPress={() => router.push(`/daftar-warga?status=belum&month=${selectedMonth}&year=${selectedYear}`)}
              >
                <Text style={styles.statIcon}>⏳</Text>
                <Text style={[styles.statValue, { color: Colors.error }]}>{dashboardData.statistik.belum_dicatat}</Text>
                <Text style={[styles.statLabel, { color: Colors.error }]}>Belum Didatangi</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Target Pelanggan Aktif</Text>
              <Text style={styles.totalValue}>{dashboardData.statistik.total_pelanggan}</Text>
            </View>

            <View style={styles.menuHeader}>
              <Text style={styles.sectionTitle}>Menu Operasional</Text>
              <Text style={styles.sectionIcon}>⚙️</Text>
            </View>

            <TouchableOpacity style={[styles.menuCard, { borderLeftColor: Colors.primary }]} onPress={() => router.push("/input-meteran")}>
              <View style={styles.menuIconContainer}>
                <Text style={styles.menuIcon}>📝</Text>
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Catat Meteran Warga</Text>
                <Text style={styles.menuDesc}>Input angka meteran bulan ini</Text>
              </View>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutIcon}>🚪</Text>
        <Text style={styles.logoutText}>Keluar dari Sistem</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl, paddingBottom: Spacing.xl, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: Colors.surface, marginBottom: 2 },
  headerSubtitle: { fontSize: 13, color: Colors.surface, opacity: 0.8 },
  headerIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, justifyContent: "center", alignItems: "center", ...Shadows.medium },
  headerIconText: { fontSize: 24 },
  
  filterContainer: { paddingHorizontal: Spacing.lg, marginTop: -15, marginBottom: Spacing.sm, zIndex: 10 },
  filterRow: { flexDirection: "row", justifyContent: "space-between" },
  pickerWrapper: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, marginHorizontal: 3, borderWidth: 1, borderColor: '#e5e7eb', overflow: 'hidden', ...Shadows.small },
  picker: { height: 50, width: '100%' },

  contentPadding: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },

  // --- STYLE UNTUK BANNER ---
  bannerContainer: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows.medium,
  },
  bannerCircleTop: {
    position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.15)',
  },
  bannerCircleBottom: {
    position: 'absolute', bottom: -30, left: 30, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.1)',
  },
  bannerTitle: { fontSize: 22, fontWeight: '900', color: '#ffffff', marginBottom: 4, zIndex: 2 },
  bannerSubtitle: { fontSize: 13, fontWeight: '500', color: '#cffafe', marginBottom: Spacing.lg, zIndex: 2 },
  bannerDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginBottom: Spacing.md, zIndex: 2 },
  bannerInfoGrid: { flexDirection: 'row', justifyContent: 'space-between', zIndex: 2 },
  bannerInfoItem: { flex: 1 },
  bannerInfoLabel: { fontSize: 10, fontWeight: 'bold', color: '#bae6fd', textTransform: 'uppercase', marginBottom: 2 },
  bannerInfoValue: { fontSize: 14, fontWeight: 'bold', color: '#ffffff' },
  // -------------------------

  loadingContainer: { paddingVertical: 40, alignItems: "center" },
  loadingText: { marginTop: Spacing.md, color: Colors.textSecondary, fontSize: 14 },
  errorContainer: { padding: Spacing.lg, backgroundColor: Colors.statsRed, borderRadius: BorderRadius.lg, alignItems: "center", marginBottom: Spacing.lg },
  errorIcon: { fontSize: 40, marginBottom: Spacing.sm },
  errorText: { color: Colors.error, fontSize: 14, textAlign: "center", marginBottom: Spacing.lg, fontWeight: "500" },
  retryButton: { backgroundColor: Colors.error, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  retryButtonText: { color: Colors.surface, fontWeight: "600", fontSize: 14 },
  
  statsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: Colors.text },
  sectionIcon: { fontSize: 20 },
  
  statsGrid: { flexDirection: "row", justifyContent: "space-between", marginBottom: Spacing.md },
  statCard: { width: "48%", paddingVertical: Spacing.xl, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.xl, alignItems: "center", ...Shadows.small },
  statIcon: { fontSize: 36, marginBottom: Spacing.sm },
  statValue: { fontSize: 28, fontWeight: "900", color: Colors.primary, marginBottom: 2 },
  statLabel: { fontSize: 13, color: Colors.primary, textAlign: "center", fontWeight: "700" },
  
  totalCard: { backgroundColor: Colors.surface, paddingVertical: Spacing.lg, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg, alignItems: "center", borderLeftWidth: 5, borderLeftColor: Colors.primary, marginBottom: Spacing.xl, ...Shadows.small },
  totalLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4, fontWeight: "bold", textTransform: 'uppercase' },
  totalValue: { fontSize: 32, fontWeight: "900", color: Colors.primary },
  
  menuHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.md },
  menuCard: { backgroundColor: Colors.surface, paddingVertical: Spacing.lg, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.xl, flexDirection: "row", alignItems: "center", borderLeftWidth: 5, ...Shadows.small },
  menuIconContainer: { width: 46, height: 46, borderRadius: 12, backgroundColor: Colors.background, justifyContent: "center", alignItems: "center", marginRight: Spacing.md },
  menuIcon: { fontSize: 24 },
  menuTextContainer: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: "bold", color: Colors.text, marginBottom: 2 },
  menuDesc: { fontSize: 12, color: Colors.textSecondary },
  menuArrow: { fontSize: 18, color: Colors.textSecondary },
  
  logoutButton: { marginHorizontal: Spacing.lg, marginTop: Spacing.sm, paddingVertical: Spacing.md, backgroundColor: '#fee2e2', borderRadius: BorderRadius.lg, flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: '#fca5a5' },
  logoutIcon: { fontSize: 18, marginRight: Spacing.sm },
  logoutText: { color: '#b91c1c', fontWeight: "bold", fontSize: 15 },
});