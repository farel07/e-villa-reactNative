import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config/api';
import { COLORS, SIZES } from '../config/theme';

export default function HomeScreen({ navigation }) {
  const [masterData, setMasterData] = useState([]); // Data Asli dari API
  const [filteredData, setFilteredData] = useState([]); // Data yang Ditampilkan (Hasil Search)
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);

  // --- FUNGSI AMBIL DATA ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/get_villas.php`);
      const json = await response.json();
      setMasterData(json);
      setFilteredData(json); // Awalnya tampilkan semua
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const checkUser = async () => {
        const r = await AsyncStorage.getItem('userRole');
        setRole(r);
      };
      checkUser();
      fetchData();
    }, [])
  );

  // --- LOGIC SEARCH / PENCARIAN ---
  const searchFilter = (text) => {
    if (text) {
      const newData = masterData.filter((item) => {
        // Gabungkan Nama dan Lokasi agar bisa dicari dua-duanya
        const itemData = item.nama_villa ? item.nama_villa.toUpperCase() : ''.toUpperCase();
        const locationData = item.lokasi ? item.lokasi.toUpperCase() : ''.toUpperCase();
        const textData = text.toUpperCase();
        
        // Cek apakah text ada di Nama ATAU Lokasi
        return itemData.indexOf(textData) > -1 || locationData.indexOf(textData) > -1;
      });
      setFilteredData(newData);
      setSearch(text);
    } else {
      // Jika search kosong, kembalikan data asli
      setFilteredData(masterData);
      setSearch(text);
    }
  };

  // --- LOGIC HAPUS (ADMIN) ---
  const handleDelete = async (id) => {
    if (confirm('Yakin ingin menghapus data ini?')) {
      try {
        await fetch(`${API_URL}/delete_villa.php?id=${id}`);
        fetchData();
      } catch (error) { alert('Gagal menghapus'); }
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      activeOpacity={0.9}
      style={styles.card} 
      onPress={() => navigation.navigate('Detail', { item })}
    >
      <Image source={{ uri: item.gambar_url }} style={styles.cardImage} />
      
      {/* Badge Harga */}
      <View style={styles.priceBadge}>
        <Text style={styles.priceText}>Rp {parseInt(item.harga).toLocaleString()}</Text>
      </View>

      <View style={styles.cardContent}>
        <View style={{flex: 1}}>
            <Text style={styles.cardTitle}>{item.nama_villa}</Text>
            <View style={styles.locationWrapper}>
                <Ionicons name="location-sharp" size={16} color={COLORS.textLight} />
                <Text style={styles.cardLocation}>{item.lokasi}</Text>
            </View>
        </View>

        {/* Action Button Admin */}
        {role === 'admin' && (
           <View style={styles.adminActions}>
             <TouchableOpacity onPress={() => navigation.navigate('FormVilla', { item })} style={[styles.iconBtn, {backgroundColor: COLORS.warning}]}>
               <Ionicons name="create-outline" size={18} color="white" />
             </TouchableOpacity>
             <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.iconBtn, {backgroundColor: COLORS.danger}]}>
               <Ionicons name="trash-outline" size={18} color="white" />
             </TouchableOpacity>
           </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
            <Text style={styles.welcomeText}>Hello, {role === 'admin' ? 'Admin' : 'Travelers'}!</Text>
            <Text style={styles.subText}>Find your dream villa</Text>
        </View>
        
        <View style={{flexDirection: 'row', gap: 15}}>
            <TouchableOpacity onPress={() => navigation.navigate(role === 'admin' ? 'AdminBooking' : 'History')}>
                <Ionicons name={role === 'admin' ? "clipboard" : "time"} size={28} color={COLORS.primary} />
            </TouchableOpacity>

            <TouchableOpacity onPress={async () => { await AsyncStorage.clear(); navigation.replace('Login'); }}>
                <Ionicons name="log-out-outline" size={28} color={COLORS.danger} />
            </TouchableOpacity>
        </View>
      </View>

      {/* SEARCH BAR (BARU) */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
            <Ionicons name="search" size={20} color={COLORS.textLight} style={{marginRight: 10}} />
            <TextInput
                style={styles.searchInput}
                placeholder="Cari nama villa atau lokasi..."
                value={search}
                onChangeText={(text) => searchFilter(text)}
            />
            {search.length > 0 && (
                <TouchableOpacity onPress={() => searchFilter('')}>
                    <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
                </TouchableOpacity>
            )}
        </View>
      </View>

      {/* LIST VILLA */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{marginTop: 50}} />
      ) : (
        <FlatList 
            data={filteredData} // Gunakan data hasil filter
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ padding: SIZES.padding, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
                <View style={{alignItems: 'center', marginTop: 50}}>
                    <Ionicons name="search" size={50} color={COLORS.textLight} />
                    <Text style={{color: COLORS.textLight, marginTop: 10}}>Villa tidak ditemukan.</Text>
                </View>
            )}
        />
      )}

      {/* Floating Action Button (Admin) */}
      {role === 'admin' && (
        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('FormVilla')}>
          <Ionicons name="add" size={32} color="white" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, maxWidth: 600, alignSelf: 'center', width: '100%' },
  
  // Header Style
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, paddingBottom: 15, backgroundColor: COLORS.white },
  welcomeText: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary },
  subText: { color: COLORS.textLight, fontSize: 14 },

  // Search Style (BARU)
  searchContainer: { paddingHorizontal: 25, paddingBottom: 15, backgroundColor: COLORS.white, borderBottomRightRadius: 20, borderBottomLeftRadius: 20, elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, marginBottom: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 15, height: 45 },
  searchInput: { flex: 1, height: '100%', color: COLORS.textDark },
  
  // Card Style
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, marginBottom: 20, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: {width:0, height:2} },
  cardImage: { width: '100%', height: 180, resizeMode: 'cover' },
  
  priceBadge: { position: 'absolute', top: 15, right: 15, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  priceText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  
  cardContent: { padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 5 },
  locationWrapper: { flexDirection: 'row', alignItems: 'center' },
  cardLocation: { color: COLORS.textLight, fontSize: 13, marginLeft: 4 },
  
  adminActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 8, borderRadius: 8 },
  
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, backgroundColor: COLORS.primary, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 10, shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 8 }
});