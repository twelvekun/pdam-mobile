import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TextInput,
  TouchableOpacity, Alert, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../../utils/api'; // Sesuaikan path utils api kamu
import { Colors, Shadows, Spacing, BorderRadius } from '../../constants/colors'; // Sesuaikan path constants

export default function App() {
  // 1. Ubah state email menjadi name
  const [name, setName] = useState(''); 
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter(); 

  const handleLogin = async () => {
    // 2. Sesuaikan validasi
    if (!name || !password) {
      Alert.alert('Peringatan', 'Nama Petugas dan Password tidak boleh kosong!');
      return;
    }

    setIsLoading(true);

    try {
      const json = await apiClient('/login', {
        method: 'POST',
        body: JSON.stringify({
          name: name, // 3. Pastikan key ini 'name' untuk dikirim ke backend
          password: password,
          device_name: 'HP_Petugas_Expo'
        })
      });

      if (json.success && json.token) {
        await AsyncStorage.setItem('userToken', json.token);
        router.replace('/home');
      } else {
        Alert.alert('Login Gagal', json.message || 'Kredensial salah.');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal terhubung ke server.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>💧</Text>
          </View>
          <Text style={styles.appTitle}>PDAM Desa</Text>
          <Text style={styles.appSubtitle}>Portal Petugas Lapangan</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Masuk Sistem</Text>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Nama Petugas</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan nama pengguna"
              placeholderTextColor={Colors.textTertiary}
              value={name} // Pakai state name
              onChangeText={setName} // Set state name
              autoCapitalize="none" // Biarkan none agar huruf besar/kecil tidak otomatis berubah
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan password"
              placeholderTextColor={Colors.textTertiary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.surface} />
            ) : (
              <Text style={styles.buttonText}>MASUK</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.infoText}>
            Gunakan akun petugas yang terdaftar di sistem
          </Text>
        </View>
      </View>
    </View>
  );
}

// Bagian ini mirip dengan CSS di Web
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 400,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.large,
  },
  logoText: {
    fontSize: 48,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.surface,
    marginBottom: Spacing.sm,
  },
  appSubtitle: {
    fontSize: 14,
    color: Colors.surface,
    opacity: 0.9,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.large,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  inputWrapper: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 15,
    backgroundColor: Colors.inputBackground,
    color: Colors.text,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    marginTop: Spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.surface,
    fontWeight: '700',
    fontSize: 16,
  },
  infoText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    fontStyle: 'italic',
  },
});