import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { apiClient } from '../utils/api';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Pelanggan {
  id: number;
  nama: string;
  nomor_rekening: string;
}

const BULAN_OPTIONS = [
  { label: "Januari", value: "01" }, { label: "Februari", value: "02" },
  { label: "Maret", value: "03" }, { label: "April", value: "04" },
  { label: "Mei", value: "05" }, { label: "Juni", value: "06" },
  { label: "Juli", value: "07" }, { label: "Agustus", value: "08" },
  { label: "September", value: "09" }, { label: "Oktober", value: "10" },
  { label: "November", value: "11" }, { label: "Desember", value: "12" },
];

export default function InputMeteran() {
  const router = useRouter();

  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString().padStart(2, "0"));

  const currentYear = new Date().getFullYear();
  const tahunOptions = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());

  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<Pelanggan[]>([]);
  const [selectedPelanggan, setSelectedPelanggan] = useState<Pelanggan | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const [meteran, setMeteran] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");

  const cariWarga = async (teks: string) => {
    setSearchKeyword(teks);
    if (teks.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await apiClient<Pelanggan[]>(`/pelanggan/search?keyword=${teks}`);
      if (response.success && response.data) {
        setSearchResults(response.data);
      }
    } catch (error) {
      console.error('Error pencarian:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Fungsi untuk me-reset form setelah sukses (kecuali bulan dan tahun)
  const resetFormSukses = () => {
    setSearchKeyword("");
    setSearchResults([]);
    setSelectedPelanggan(null);
    setMeteran("");
  };

  const handleSimpan = async () => {
    if (!selectedPelanggan) {
      Alert.alert("Peringatan", "Harap cari dan pilih warga terlebih dahulu!");
      return;
    }
    if (!meteran || !year || !month) {
      Alert.alert("Peringatan", "Tahun, Bulan, dan Meteran wajib diisi!");
      return;
    }

    setIsLoading(true);

    try {
      setLoadingText("Mengunci Titik GPS...");
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Gagal", "Izin lokasi tidak diberikan. Tidak bisa menyimpan data.");
        setIsLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const lat = location.coords.latitude;
      const lng = location.coords.longitude;

      setLoadingText('Menyimpan Data...');
      
      const response = await apiClient('/pemakaian', {
        method: 'POST',
        body: JSON.stringify({
          id_pelanggan: selectedPelanggan.id,
          year: year,
          month: month,
          meteran: meteran,
          latitude: lat,
          longitude: lng
        })
      });

      if (response.success) {
        // Alert sukses diubah formatnya dan HANYA me-reset form, bukan kembali (router.back)
        Alert.alert(
          'Sukses Disimpan! 🎉', 
          `Warga: ${selectedPelanggan.nama}\nPeriode: ${month}/${year}\nAngka Meter: ${meteran} M³\n\nSilakan lanjut mencatat warga berikutnya.`, 
          [
            { text: 'Oke, Lanjut', onPress: resetFormSukses }
          ]
        );
      } else {
        Alert.alert('Gagal', response.message || 'Error saat menyimpan.');
      }
    } catch (error) {
      Alert.alert("Error", "Gagal terhubung ke server atau GPS.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>⬅ Kembali</Text>
      </TouchableOpacity>

      <Text style={styles.header}>Input Meteran Baru</Text>

      <View style={styles.card}>
        {/* DROPDOWN TAHUN DAN BULAN */}
        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Tahun</Text>
            <View style={styles.pickerWrapper}>
              <Picker 
                selectedValue={year} 
                onValueChange={setYear} 
                style={styles.picker}
                dropdownIconColor="#1f2937" // <-- TAMBAHKAN INI
              >
                {tahunOptions.map((thn) => (
                  <Picker.Item 
                    key={thn} 
                    label={thn} 
                    value={thn} 
                    color="#1f2937" // <-- TAMBAHKAN INI
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.halfInput}>
            <Text style={styles.label}>Bulan</Text>
            <View style={styles.pickerWrapper}>
              <Picker 
                selectedValue={month} 
                onValueChange={setMonth} 
                style={styles.picker}
                dropdownIconColor="#1f2937" // <-- TAMBAHKAN INI
              >
                {BULAN_OPTIONS.map((item) => (
                  <Picker.Item 
                    key={item.value} 
                    label={item.label} 
                    value={item.value} 
                    color="#1f2937" // <-- TAMBAHKAN INI
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>
        
        {/* AREA PENCARIAN (DIBUNGKUS Z-INDEX AGAR TIDAK NABRAK) */}
        <View style={{ zIndex: 10, position: 'relative' }}>
          {!selectedPelanggan ? (
            <View>
              <TextInput
                style={styles.input}
                placeholder="Ketik nama warga..."
                value={searchKeyword}
                onChangeText={cariWarga}
              />
              {isSearching && (
                <ActivityIndicator size="small" color="#2563eb" style={{ marginBottom: 10 }} />
              )}

              {/* DAFTAR HASIL PENCARIAN */}
              {searchResults.length > 0 && (
                <View style={styles.resultContainer}>
                  {/* Gunakan ScrollView khusus untuk daftar pencarian ini */}
                  <ScrollView style={styles.resultScroll} nestedScrollEnabled={true} keyboardShouldPersistTaps="handled">
                    {searchResults.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.resultItem}
                        onPress={() => {
                          setSelectedPelanggan(item);
                          setSearchResults([]);
                          setSearchKeyword("");
                        }}
                      >
                        <Text style={styles.resultName}>{item.nama}</Text>
                        <Text style={styles.resultRek}>Rek: {item.nomor_rekening}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.selectedBox}>
              <Text style={styles.selectedName}>{selectedPelanggan.nama}</Text>
              <Text style={styles.selectedRek}>Rekening: {selectedPelanggan.nomor_rekening}</Text>
              <TouchableOpacity onPress={() => setSelectedPelanggan(null)}>
                <Text style={styles.cancelText}>❌ Ganti Warga</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.label}>Angka Meteran Saat Ini</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: 1550"
          value={meteran}
          onChangeText={setMeteran}
          keyboardType="numeric"
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSimpan}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ActivityIndicator color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.submitText}>{loadingText}</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>SIMPAN DATA</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.infoText}>
          *Lokasi GPS akan dikunci secara otomatis saat Anda menekan Simpan.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6", padding: 20 },
  backButton: { marginTop: 30, marginBottom: 15, padding: 5 },
  backText: { color: "#2563eb", fontSize: 16, fontWeight: "bold" },
  header: { fontSize: 26, fontWeight: "bold", color: "#1f2937", marginBottom: 20 },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 15, elevation: 2, marginBottom: 40 },

  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  halfInput: { width: "48%" },
  pickerWrapper: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, backgroundColor: "#f9fafb", overflow: "hidden" },
  picker: { height: 50, width: "100%" },

  label: { fontSize: 14, fontWeight: "bold", color: "#374151", marginBottom: 8, marginTop: 5 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16, backgroundColor: "#f9fafb" },

  // STYLE BARU UNTUK KOTAK HASIL PENCARIAN (TIDAK NABRAK KE BAWAH)
  resultContainer: {
    position: 'absolute',
    top: 55, // Geser ke bawah sedikit agar muncul tepat di bawah input box
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderColor: "#d1d5db",
    borderWidth: 1,
    borderRadius: 8,
    elevation: 5, // Memberikan bayangan agar terlihat melayang di atas elemen lain
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  // Batasi maksimal tinggi agar menampung +/- 3 item, sisa list bisa di-scroll
  resultScroll: {
    maxHeight: 180, 
  },
  resultItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  resultName: { fontWeight: "bold", fontSize: 15, color: "#1f2937" },
  resultRek: { fontSize: 12, color: "#6b7280" },
  
  selectedBox: { backgroundColor: "#eff6ff", borderColor: "#bfdbfe", borderWidth: 1, padding: 15, borderRadius: 8, marginBottom: 20 },
  selectedName: { fontWeight: "bold", fontSize: 18, color: "#1e3a8a" },
  selectedRek: { fontSize: 14, color: "#3b82f6", marginBottom: 10 },
  cancelText: { color: "#ef4444", fontWeight: "bold" },

  submitButton: { backgroundColor: "#2563eb", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 10 },
  submitText: { color: "#ffffff", fontWeight: "bold", fontSize: 16 },
  infoText: { fontSize: 11, color: "#6b7280", textAlign: "center", marginTop: 10, fontStyle: "italic" },
});