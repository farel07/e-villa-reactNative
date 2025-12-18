import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config/api';
import { COLORS, SIZES } from '../config/theme';

export default function AdminBookingScreen() {
  const [bookings, setBookings] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBookings = async () => {
    try {
      const response = await fetch(`${API_URL}/booking_get_admin.php`);
      const json = await response.json();
      setBookings(json);
    } catch (error) { 
      console.error(error); 
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => { fetchBookings(); }, [])
  );

  const updateStatus = async (id, status) => {
    try {
        await fetch(`${API_URL}/booking_update.php`, {
            method: 'POST',
            body: JSON.stringify({ id, status })
        });
        fetchBookings(); // Refresh data
        alert(`Booking berhasil di-${status === 'approved' ? 'TERIMA' : 'TOLAK'}`);
    } catch (error) { alert('Gagal update'); }
  };

  // Helper: Hitung Durasi Malam
  const getDuration = (inDate, outDate) => {
    if(!inDate || !outDate) return 0;
    const d1 = new Date(inDate);
    const d2 = new Date(outDate);
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays;
  };

  // Helper: Format Tanggal Indo
  const formatDate = (dateString) => {
    if(!dateString) return "-";
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  const renderItem = ({ item }) => {
    const durasi = getDuration(item.check_in, item.check_out);
    
    return (
      <View style={styles.card}>
        {/* Header Card: Gambar & Nama */}
        <View style={styles.row}>
          <Image source={{ uri: item.gambar_url }} style={styles.thumb} />
          <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.villaName}>{item.nama_villa}</Text>
              <Text style={styles.userName}>👤 Pemesan: {item.nama_user}</Text>
              
              {/* Badge Status */}
              <View style={[styles.badge, 
                  { backgroundColor: item.status === 'approved' ? COLORS.secondary : item.status === 'rejected' ? COLORS.danger : COLORS.warning }]}>
                  <Text style={styles.badgeText}>{item.status.toUpperCase()}</Text>
              </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Detail Pesanan: Tanggal & Harga */}
        <View style={styles.detailContainer}>
            <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.textLight} />
                <Text style={styles.detailText}>
                    {formatDate(item.check_in)}  ➝  {formatDate(item.check_out)}
                </Text>
            </View>
            
            <View style={styles.detailRow}>
                <Ionicons name="moon-outline" size={16} color={COLORS.textLight} />
                <Text style={styles.detailText}>{durasi} Malam</Text>
            </View>

            <View style={styles.totalRow}>
                <Text style={{color: COLORS.textLight}}>Total Harga:</Text>
                <Text style={styles.totalPrice}>
                    Rp {item.total_harga ? parseInt(item.total_harga).toLocaleString('id-ID') : '0'}
                </Text>
            </View>
        </View>

        {/* Tombol Aksi (Hanya jika status Pending) */}
        {item.status === 'pending' && (
          <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.danger }]} onPress={() => updateStatus(item.id, 'rejected')}>
                  <Ionicons name="close-circle" size={18} color="white" style={{marginRight:5}} />
                  <Text style={styles.btnText}>Tolak</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.secondary }]} onPress={() => updateStatus(item.id, 'approved')}>
                  <Ionicons name="checkmark-circle" size={18} color="white" style={{marginRight:5}} />
                  <Text style={styles.btnText}>Terima Pesanan</Text>
              </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kelola Pesanan</Text>
      <FlatList 
        data={bookings} 
        renderItem={renderItem} 
        keyExtractor={item => item.id.toString()} 
        contentContainerStyle={{paddingBottom: 20}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20, maxWidth: 600, alignSelf: 'center', width: '100%' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, color: COLORS.textDark },
  
  card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 15, marginBottom: 15, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#eee' },
  villaName: { fontWeight: 'bold', fontSize: 18, color: COLORS.textDark },
  userName: { color: COLORS.textLight, fontSize: 13, marginTop: 2 },
  
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginTop: 6 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 12 },
  
  detailContainer: { backgroundColor: '#f8fafc', padding: 10, borderRadius: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  detailText: { marginLeft: 8, color: COLORS.textDark, fontSize: 14 },
  
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5, borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 8 },
  totalPrice: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },

  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, gap: 10 },
  btn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, borderRadius: 8 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 14 }
});