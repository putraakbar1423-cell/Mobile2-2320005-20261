import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { produkStyles } from "../styles/produkStyles";
import {
  getReferensi,
  createProduk,
  updateProduk,
  deleteProduk,
  getProdukDetail,
  createKategori,
  createSatuan,
  Kategori,
  Satuan,
  Produk,
} from "../services/produkService";

export default function ProdukFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEdit = !!params.id;

  // Form state
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [namaProduk, setNamaProduk] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [harga, setHarga] = useState("");
  const [kategoriId, setKategoriId] = useState<number | null>(null);
  const [satuanId, setSatuanId] = useState<number | null>(null);
  const [jumlahStok, setJumlahStok] = useState("");
  const [gambar, setGambar] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [currentGambarUrl, setCurrentGambarUrl] = useState<string | null>(null);

  // Reference data
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [satuanList, setSatuanList] = useState<Satuan[]>([]);

  // Quick-add modals
  const [showKategoriModal, setShowKategoriModal] = useState(false);
  const [showSatuanModal, setShowSatuanModal] = useState(false);
  const [newKategoriName, setNewKategoriName] = useState("");
  const [newSatuanName, setNewSatuanName] = useState("");

  useEffect(() => {
    loadReferensi();
    if (isEdit && params.id) {
      loadProdukData(Number(params.id));
    }
  }, [params.id]);

  const loadReferensi = async () => {
    try {
      const response = await getReferensi();
      setKategoriList(response.kategori);
      setSatuanList(response.satuan);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data referensi");
    }
  };

  const loadProdukData = async (id: number) => {
    try {
      setLoading(true);
      const response = await getProdukDetail(id);
      if (response.produk) {
        const p = response.produk;
        setNamaProduk(p.nama_produk);
        setDeskripsi(p.deskripsi || "");
        setHarga(p.harga.toString());
        setKategoriId(p.kategori_id);
        setSatuanId(p.satuan_id);
        setJumlahStok(p.stok?.jumlah_stok.toString() || "0");
        setCurrentGambarUrl(p.gambar_url);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data produk");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const pickImageFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Izin Ditolak", "Aplikasi memerlukan izin akses galeri");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setGambar({
        uri: asset.uri,
        name: `produk_${Date.now()}.jpg`,
        type: asset.type === "image" ? "image/jpeg" : "image/jpeg",
      });
      setCurrentGambarUrl(null); // Clear old image
    }
  };

  const pickImageFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Izin Ditolak", "Aplikasi memerlukan izin akses kamera");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setGambar({
        uri: asset.uri,
        name: `produk_${Date.now()}.jpg`,
        type: "image/jpeg",
      });
      setCurrentGambarUrl(null);
    }
  };

  const removeImage = () => {
    setGambar(null);
    setCurrentGambarUrl(null);
  };

  const handleQuickAddKategori = async () => {
    if (!newKategoriName.trim()) {
      if (Platform.OS === 'web') {
        window.alert("Error: Nama kategori tidak boleh kosong");
      } else {
        Alert.alert("Error", "Nama kategori tidak boleh kosong");
      }
      return;
    }

    try {
      console.log('Creating kategori:', newKategoriName.trim());
      setSubmitting(true); // Show loading
      
      const response = await createKategori(newKategoriName.trim());
      console.log('Kategori response:', response);
      
      if (response.success && response.kategori) {
        setKategoriList((prev) => [...prev, response.kategori!]);
        setKategoriId(response.kategori.id);
        setNewKategoriName("");
        setShowKategoriModal(false);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Kategori berhasil ditambahkan");
        } else {
          Alert.alert("Sukses", "Kategori berhasil ditambahkan");
        }
      } else {
        const errorMsg = response.message || "Gagal menambahkan kategori";
        if (Platform.OS === 'web') {
          window.alert("❌ Error: " + errorMsg);
        } else {
          Alert.alert("Error", errorMsg);
        }
      }
    } catch (error: any) {
      console.error('Kategori error:', error);
      const errorMsg = error.message || "Gagal menambahkan kategori";
      if (Platform.OS === 'web') {
        window.alert("❌ Error: " + errorMsg);
      } else {
        Alert.alert("Error", errorMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAddSatuan = async () => {
    if (!newSatuanName.trim()) {
      if (Platform.OS === 'web') {
        window.alert("Error: Nama satuan tidak boleh kosong");
      } else {
        Alert.alert("Error", "Nama satuan tidak boleh kosong");
      }
      return;
    }

    try {
      console.log('Creating satuan:', newSatuanName.trim());
      setSubmitting(true); // Show loading
      
      const response = await createSatuan(newSatuanName.trim());
      console.log('Satuan response:', response);
      
      if (response.success && response.satuan) {
        setSatuanList((prev) => [...prev, response.satuan!]);
        setSatuanId(response.satuan.id);
        setNewSatuanName("");
        setShowSatuanModal(false);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Satuan berhasil ditambahkan");
        } else {
          Alert.alert("Sukses", "Satuan berhasil ditambahkan");
        }
      } else {
        const errorMsg = response.message || "Gagal menambahkan satuan";
        if (Platform.OS === 'web') {
          window.alert("❌ Error: " + errorMsg);
        } else {
          Alert.alert("Error", errorMsg);
        }
      }
    } catch (error: any) {
      console.error('Satuan error:', error);
      const errorMsg = error.message || "Gagal menambahkan satuan";
      if (Platform.OS === 'web') {
        window.alert("❌ Error: " + errorMsg);
      } else {
        Alert.alert("Error", errorMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const validateForm = (): boolean => {
    if (!namaProduk.trim()) {
      Alert.alert("Error", "Nama produk wajib diisi");
      return false;
    }
    if (!harga || isNaN(Number(harga)) || Number(harga) < 0) {
      Alert.alert("Error", "Harga harus berupa angka valid");
      return false;
    }
    if (!kategoriId) {
      Alert.alert("Error", "Kategori wajib dipilih");
      return false;
    }
    if (!satuanId) {
      Alert.alert("Error", "Satuan wajib dipilih");
      return false;
    }
    if (!jumlahStok || isNaN(Number(jumlahStok)) || Number(jumlahStok) < 0) {
      Alert.alert("Error", "Stok harus berupa angka valid");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      console.log('Submitting produk form...');

      const data = {
        nama_produk: namaProduk.trim(),
        deskripsi: deskripsi.trim() || undefined,
        harga: Number(harga),
        kategori_id: kategoriId!,
        satuan_id: satuanId!,
        jumlah_stok: Number(jumlahStok),
        gambar: gambar || undefined,
      };

      console.log('Produk data:', {
        ...data,
        gambar: gambar ? 'has image' : 'no image'
      });

      if (isEdit && params.id) {
        console.log('Updating produk:', params.id);
        const response = await updateProduk(Number(params.id), data);
        console.log('Update response:', response);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Produk berhasil diupdate");
          router.back();
        } else {
          Alert.alert("Sukses", "Produk berhasil diupdate", [
            { text: "OK", onPress: () => router.back() },
          ]);
        }
      } else {
        console.log('Creating new produk');
        const response = await createProduk(data);
        console.log('Create response:', response);
        
        if (Platform.OS === 'web') {
          window.alert("✅ Sukses: Produk berhasil ditambahkan");
          router.back();
        } else {
          Alert.alert("Sukses", "Produk berhasil ditambahkan", [
            { text: "OK", onPress: () => router.back() },
          ]);
        }
      }
    } catch (error: any) {
      console.error('Submit produk error:', error);
      const errorMsg = error.message || "Gagal menyimpan produk";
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
      "Apakah Anda yakin ingin menghapus produk ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              setSubmitting(true);
              await deleteProduk(Number(params.id));
              Alert.alert("Sukses", "Produk berhasil dihapus", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (error: any) {
              Alert.alert("Error", error.message || "Gagal menghapus produk");
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={produkStyles.container} edges={["top"]}>
        <View style={produkStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={produkStyles.formContainer} edges={["top"]}>
      {/* Header */}
      <View style={produkStyles.headerContainer}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#333" }}>
            {isEdit ? "Edit Produk" : "Tambah Produk"}
          </Text>
        </View>
      </View>

      <ScrollView style={produkStyles.formScroll}>
        {/* Image Upload */}
        <View style={produkStyles.imageUploadContainer}>
          <Text style={produkStyles.formLabel}>Foto Produk</Text>
          {(gambar || currentGambarUrl) && (
            <View style={produkStyles.imagePreviewContainer}>
              <Image
                source={{ uri: gambar?.uri || currentGambarUrl || undefined }}
                style={produkStyles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={produkStyles.removeImageButton}
                onPress={removeImage}
              >
                <Ionicons name="close" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
          {!gambar && !currentGambarUrl && (
            <View style={[produkStyles.imagePreview, produkStyles.imagePreviewPlaceholder]}>
              <Ionicons name="image-outline" size={64} color="#ccc" />
              <Text style={{ color: "#999", marginTop: 8 }}>Belum ada foto</Text>
            </View>
          )}
          <View style={produkStyles.uploadButtonsRow}>
            <TouchableOpacity
              style={produkStyles.uploadButton}
              onPress={pickImageFromGallery}
            >
              <Ionicons name="images" size={20} color="#fff" />
              <Text style={produkStyles.uploadButtonText}>Galeri</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={produkStyles.uploadButton}
              onPress={pickImageFromCamera}
            >
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={produkStyles.uploadButtonText}>Kamera</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nama Produk */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Nama Produk *</Text>
          <TextInput
            style={produkStyles.formInput}
            placeholder="Contoh: Minyak Goreng 2L"
            value={namaProduk}
            onChangeText={setNamaProduk}
          />
        </View>

        {/* Deskripsi */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Deskripsi</Text>
          <TextInput
            style={[produkStyles.formInput, produkStyles.formTextArea]}
            placeholder="Deskripsi produk (opsional)"
            value={deskripsi}
            onChangeText={setDeskripsi}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Harga */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Harga *</Text>
          <TextInput
            style={produkStyles.formInput}
            placeholder="0"
            value={harga}
            onChangeText={setHarga}
            keyboardType="numeric"
          />
        </View>

        {/* Kategori with Quick Add */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Kategori *</Text>
          <View style={produkStyles.formPickerRow}>
            <View style={produkStyles.formPickerContainer}>
              <Picker
                selectedValue={kategoriId}
                onValueChange={setKategoriId}
                style={produkStyles.formPicker}
              >
                <Picker.Item label="Pilih Kategori" value={null} />
                {kategoriList.map((kat) => (
                  <Picker.Item key={kat.id} label={kat.nama_kategori} value={kat.id} />
                ))}
              </Picker>
            </View>
            <TouchableOpacity
              style={produkStyles.quickAddButton}
              onPress={() => setShowKategoriModal(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Satuan with Quick Add */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Satuan *</Text>
          <View style={produkStyles.formPickerRow}>
            <View style={produkStyles.formPickerContainer}>
              <Picker
                selectedValue={satuanId}
                onValueChange={setSatuanId}
                style={produkStyles.formPicker}
              >
                <Picker.Item label="Pilih Satuan" value={null} />
                {satuanList.map((sat) => (
                  <Picker.Item key={sat.id} label={sat.nama_satuan} value={sat.id} />
                ))}
              </Picker>
            </View>
            <TouchableOpacity
              style={produkStyles.quickAddButton}
              onPress={() => setShowSatuanModal(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stok */}
        <View style={produkStyles.formSection}>
          <Text style={produkStyles.formLabel}>Jumlah Stok *</Text>
          <TextInput
            style={produkStyles.formInput}
            placeholder="0"
            value={jumlahStok}
            onChangeText={setJumlahStok}
            keyboardType="numeric"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={produkStyles.saveButton}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={produkStyles.saveButtonText}>
              {isEdit ? "Update Produk" : "Simpan Produk"}
            </Text>
          )}
        </TouchableOpacity>

        {/* Delete Button (only on edit mode) */}
        {isEdit && (
          <TouchableOpacity
            style={produkStyles.deleteButton}
            onPress={handleDelete}
            disabled={submitting}
          >
            <Text style={produkStyles.deleteButtonText}>Hapus Produk</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Quick-Add Kategori Modal */}
      <Modal
        visible={showKategoriModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowKategoriModal(false)}
      >
        <View style={produkStyles.modalOverlay}>
          <View style={produkStyles.modalContainer}>
            <Text style={produkStyles.modalTitle}>Tambah Kategori Baru</Text>
            <TextInput
              style={produkStyles.modalInput}
              placeholder="Nama kategori"
              value={newKategoriName}
              onChangeText={setNewKategoriName}
              autoFocus
            />
            <View style={produkStyles.modalButtonRow}>
              <TouchableOpacity
                style={[produkStyles.modalButton, produkStyles.modalButtonSecondary]}
                onPress={() => {
                  setShowKategoriModal(false);
                  setNewKategoriName("");
                }}
              >
                <Text style={produkStyles.modalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[produkStyles.modalButton, produkStyles.modalButtonPrimary]}
                onPress={handleQuickAddKategori}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={produkStyles.modalButtonText}>Simpan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick-Add Satuan Modal */}
      <Modal
        visible={showSatuanModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSatuanModal(false)}
      >
        <View style={produkStyles.modalOverlay}>
          <View style={produkStyles.modalContainer}>
            <Text style={produkStyles.modalTitle}>Tambah Satuan Baru</Text>
            <TextInput
              style={produkStyles.modalInput}
              placeholder="Nama satuan"
              value={newSatuanName}
              onChangeText={setNewSatuanName}
              autoFocus
            />
            <View style={produkStyles.modalButtonRow}>
              <TouchableOpacity
                style={[produkStyles.modalButton, produkStyles.modalButtonSecondary]}
                onPress={() => {
                  setShowSatuanModal(false);
                  setNewSatuanName("");
                }}
              >
                <Text style={produkStyles.modalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[produkStyles.modalButton, produkStyles.modalButtonPrimary]}
                onPress={handleQuickAddSatuan}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={produkStyles.modalButtonText}>Simpan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
