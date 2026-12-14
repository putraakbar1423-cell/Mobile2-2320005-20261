import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { contactStyles } from "../styles/contactStyles";
import {
  getPelangganDetail,
  createPelanggan,
  updatePelanggan,
  deletePelanggan,
} from "../services/pelangganService";

export default function PelangganFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEdit = !!params.id;

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [alamat, setAlamat] = useState("");
  const [telepon, setTelepon] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (isEdit && params.id) {
      loadPelangganData(Number(params.id));
    }
  }, [params.id]);

  const loadPelangganData = async (id: number) => {
    try {
      setLoading(true);
      const response = await getPelangganDetail(id);
      if (response.pelanggan) {
        const p = response.pelanggan;
        setNamaPelanggan(p.nama_pelanggan);
        setAlamat(p.alamat || "");
        setTelepon(p.telepon || "");
        setEmail(p.email || "");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data pelanggan");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    if (!namaPelanggan.trim()) {
      Alert.alert("Error", "Nama pelanggan wajib diisi");
      return false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert("Error", "Format email tidak valid");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      console.log('Submitting pelanggan...');

      const data = {
        nama_pelanggan: namaPelanggan.trim(),
        alamat: alamat.trim() || undefined,
        telepon: telepon.trim() || undefined,
        email: email.trim() || undefined,
      };

      console.log('Pelanggan data:', data);

      if (isEdit && params.id) {
        console.log('Updating pelanggan:', params.id);
        await updatePelanggan(Number(params.id), data);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Pelanggan berhasil diupdate");
          router.back();
        } else {
          Alert.alert("Sukses", "Pelanggan berhasil diupdate", [
            { text: "OK", onPress: () => router.back() },
          ]);
        }
      } else {
        console.log('Creating pelanggan');
        await createPelanggan(data);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Pelanggan berhasil ditambahkan");
          router.back();
        } else {
          Alert.alert("Sukses", "Pelanggan berhasil ditambahkan", [
            { text: "OK", onPress: () => router.back() },
          ]);
        }
      }
    } catch (error: any) {
      console.error('Submit pelanggan error:', error);
      const errorMsg = error.message || "Gagal menyimpan pelanggan";
      if (Platform.OS === 'web') {
        window.alert("❌ Error: " + errorMsg);
      } else {
        Alert.alert("Error", errorMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Konfirmasi Hapus",
      "Apakah Anda yakin ingin menghapus pelanggan ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              setSubmitting(true);
              await deletePelanggan(Number(params.id));
              Alert.alert("Sukses", "Pelanggan berhasil dihapus", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (error: any) {
              Alert.alert("Error", error.message || "Gagal menghapus pelanggan");
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={contactStyles.formContainer} edges={["top"]}>
        <View style={contactStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={contactStyles.formContainer} edges={["top"]}>
      {/* Header */}
      <View style={contactStyles.headerContainer}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#333" }}>
            {isEdit ? "Edit Pelanggan" : "Tambah Pelanggan"}
          </Text>
        </View>
      </View>

      <ScrollView style={contactStyles.formScroll}>
        {/* Nama */}
        <View style={contactStyles.formSection}>
          <Text style={contactStyles.formLabel}>Nama Pelanggan *</Text>
          <TextInput
            style={contactStyles.formInput}
            placeholder="Contoh: Budi Santoso"
            value={namaPelanggan}
            onChangeText={setNamaPelanggan}
          />
        </View>

        {/* Telepon */}
        <View style={contactStyles.formSection}>
          <Text style={contactStyles.formLabel}>Telepon</Text>
          <TextInput
            style={contactStyles.formInput}
            placeholder="Contoh: 081234567890"
            value={telepon}
            onChangeText={setTelepon}
            keyboardType="phone-pad"
          />
        </View>

        {/* Email */}
        <View style={contactStyles.formSection}>
          <Text style={contactStyles.formLabel}>Email</Text>
          <TextInput
            style={contactStyles.formInput}
            placeholder="Contoh: budi@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Alamat */}
        <View style={contactStyles.formSection}>
          <Text style={contactStyles.formLabel}>Alamat</Text>
          <TextInput
            style={[contactStyles.formInput, contactStyles.formTextArea]}
            placeholder="Alamat lengkap"
            value={alamat}
            onChangeText={setAlamat}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={contactStyles.saveButton}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={contactStyles.saveButtonText}>
              {isEdit ? "Update Pelanggan" : "Simpan Pelanggan"}
            </Text>
          )}
        </TouchableOpacity>

        {/* Delete Button (only on edit mode) */}
        {isEdit && (
          <TouchableOpacity
            style={contactStyles.deleteButton}
            onPress={handleDelete}
            disabled={submitting}
          >
            <Text style={contactStyles.deleteButtonText}>Hapus Pelanggan</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
