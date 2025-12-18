import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, Image, Platform, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../config/api';

export default function FormVillaScreen({ route, navigation }) {
  // Cek Mode Edit atau Tambah
  const item = route.params?.item;
  const isEdit = !!item;

  // State Form
  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [harga, setHarga] = useState('');
  const [wa, setWa] = useState('');
  const [maps, setMaps] = useState('');
  
  // State Gambar
  const [image, setImage] = useState(null); // Gambar BARU yang dipilih
  const [oldImage, setOldImage] = useState(null); // URL Gambar LAMA (untuk preview edit)
  const [loading, setLoading] = useState(false);

  // Jika Edit Mode, isi form saat pertama buka
  useEffect(() => {
    if (isEdit) {
      setNama(item.nama_villa);
      setDeskripsi(item.deskripsi);
      setLokasi(item.lokasi);
      setHarga(item.harga);
      setWa(item.no_wa);
      setMaps(item.maps_url || ''); // Isi maps url jika ada
      setOldImage(item.gambar_url); // Simpan url lama
    }
  }, [item]);

  // Fungsi Pilih Gambar
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0]); // User memilih gambar baru
    }
  };

  const handleSubmit = async () => {
    // Validasi sederhana
    if (!isEdit && !image) {
      alert("Wajib pilih gambar untuk data baru!");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    
    // Jika Edit, wajib kirim ID
    if (isEdit) {
      formData.append('id', item.id);
    }

    // Append data teks
    formData.append('nama_villa', nama);
    formData.append('deskripsi', deskripsi);
    formData.append('lokasi', lokasi);
    formData.append('harga', harga);
    formData.append('no_wa', wa);
    formData.append('maps_url', maps); // Kirim Maps URL

    // Append Gambar (Hanya jika ada gambar BARU dipilih)
    if (image) {
      if (Platform.OS === 'web') {
        const response = await fetch(image.uri);
        const blob = await response.blob();
        formData.append('gambar', blob, 'upload.jpg');
      } else {
        formData.append('gambar', {
          uri: image.uri,
          name: 'upload.jpg',
          type: 'image/jpeg',
        });
      }
    }

    // Tentukan Endpoint
    const endpoint = isEdit ? '/update_villa.php' : '/create_villa.php';

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
        // Jangan set Content-Type header secara manual saat pake FormData
      });
      
      const json = await response.json();
      if (json.status === 'success') {
        alert(isEdit ? 'Data berhasil diupdate!' : 'Data berhasil disimpan!');
        navigation.goBack();
      } else {
        alert('Gagal: ' + json.message);
      }
    } catch (error) {
      console.log(error);
      alert('Error koneksi ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{isEdit ? 'Edit Data Villa' : 'Tambah Villa Baru'}</Text>

      {/* Logic Preview Gambar */}
      <Button title={isEdit ? "Ganti Gambar (Opsional)" : "Pilih Gambar"} onPress={pickImage} />
      
      {/* Tampilkan Gambar Baru (Jika user barusan pilih) */}
      {image ? (
        <Image source={{ uri: image.uri }} style={styles.preview} />
      ) : (
        // Jika tidak pilih gambar baru, Tampilkan Gambar Lama (Jika Edit Mode)
        isEdit && oldImage && <Image source={{ uri: oldImage }} style={styles.preview} />
      )}

      <Text style={styles.label}>Nama Villa</Text>
      <TextInput style={styles.input} value={nama} onChangeText={setNama} />

      <Text style={styles.label}>Deskripsi</Text>
      <TextInput style={styles.input} multiline value={deskripsi} onChangeText={setDeskripsi} />

      <Text style={styles.label}>Lokasi</Text>
      <TextInput style={styles.input} value={lokasi} onChangeText={setLokasi} />

      <Text style={styles.label}>Link Embed Maps (src)</Text>
      <TextInput 
        style={styles.input} 
        placeholder="https://www.google.com/maps/embed?..." 
        value={maps} 
        onChangeText={setMaps} 
      />

      <Text style={styles.label}>Harga</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={harga} onChangeText={setHarga} />

      <Text style={styles.label}>No WhatsApp</Text>
      <TextInput style={styles.input} value={wa} onChangeText={setWa} />

      <View style={{marginTop: 20}}>
        {loading ? (
           <ActivityIndicator size="large" color="blue" />
        ) : (
           <Button title={isEdit ? "Update Perubahan" : "Simpan Data"} onPress={handleSubmit} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', maxWidth: 600, alignSelf: 'center', width: '100%' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 5, marginTop: 5 },
  preview: { width: '100%', height: 200, marginTop: 10, borderRadius: 10, resizeMode: 'cover', backgroundColor: '#eee' }
});