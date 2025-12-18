import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, Platform, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker'; 
import { API_URL } from '../config/api';
import { COLORS, SIZES } from '../config/theme';

// Helper khusus untuk input date di Web
const WebDateInput = ({ value, onChange, minDate }) => {
  return (
    <View style={styles.dateBtn}>
        <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
        {/* Render HTML Input secara manual */}
        {React.createElement('input', {
            type: 'date',
            value: value.toISOString().split('T')[0],
            min: minDate ? minDate.toISOString().split('T')[0] : undefined,
            onChange: (e) => onChange(null, new Date(e.target.value)),
            style: { 
                border: 'none', 
                backgroundColor: 'transparent', 
                flex: 1, 
                marginLeft: 10, 
                fontSize: 14, 
                fontWeight: 'bold', 
                color: '#333',
                outline: 'none' 
            }
        })}
    </View>
  );
};

export default function DetailScreen({ route, navigation }) {
  const { item } = route.params;
  const [loading, setLoading] = useState(false);

  // --- STATE TANGGAL ---
  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(new Date(new Date().getTime() + 24 * 60 * 60 * 1000)); // Besok
  
  // State khusus Mobile
  const [showIn, setShowIn] = useState(false);
  const [showOut, setShowOut] = useState(false);
  
  const [totalNights, setTotalNights] = useState(1);
  const [totalPrice, setTotalPrice] = useState(item.harga);

  // --- HITUNG DURASI & HARGA ---
  useEffect(() => {
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    const nights = diffDays > 0 ? diffDays : 1;
    
    setTotalNights(nights);
    setTotalPrice(nights * item.harga);
  }, [checkIn, checkOut]);

  // --- HANDLER GANTI TANGGAL ---
  const onChangeIn = (event, selectedDate) => {
    setShowIn(false);
    if (selectedDate) {
      setCheckIn(selectedDate);
      if (selectedDate >= checkOut) {
        setCheckOut(new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000));
      }
    }
  };

  const onChangeOut = (event, selectedDate) => {
    setShowOut(false);
    if (selectedDate) {
      if (selectedDate <= checkIn) {
        alert("Tanggal Check-out harus setelah Check-in!");
        return;
      }
      setCheckOut(selectedDate);
    }
  };

  // --- BOOKING LOGIC ---
  const handleWhatsAppBooking = () => {
    const d1 = checkIn.toLocaleDateString('id-ID');
    const d2 = checkOut.toLocaleDateString('id-ID');
    const message = `Halo, saya ingin booking *${item.nama_villa}*.\nCheck-in: ${d1}\nCheck-out: ${d2} (${totalNights} Malam).\nTotal: Rp ${parseInt(totalPrice).toLocaleString()}. Available?`;
    Linking.openURL(`https://wa.me/${item.no_wa}?text=${encodeURIComponent(message)}`);
  };

  const handleAppBooking = async () => {
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      alert("Silakan Login ulang.");
      navigation.navigate('Login');
      return;
    }

    if (confirm(`Booking ${item.nama_villa} untuk ${totalNights} malam?\nTotal: Rp ${parseInt(totalPrice).toLocaleString()}`)) {
      setLoading(true);
      try {
        const formatDate = (date) => date.toISOString().split('T')[0];
        const payload = {
            user_id: userId,
            villa_id: item.id,
            check_in: formatDate(checkIn),
            check_out: formatDate(checkOut),
            total_harga: totalPrice
        };

        const response = await fetch(`${API_URL}/booking_create.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const json = await response.json();
        if (json.status === 'success') {
          alert("Booking Berhasil! Menunggu konfirmasi Admin.");
          navigation.navigate('History');
        } else {
          alert("Gagal: " + json.message);
        }
      } catch (error) {
        alert("Error koneksi");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        
        <Image source={{ uri: item.gambar_url }} style={styles.image} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textDark} />
        </TouchableOpacity>

        <View style={styles.content}>
            <Text style={styles.title}>{item.nama_villa}</Text>
            <View style={styles.row}>
                <Ionicons name="location-outline" size={18} color={COLORS.textLight} />
                <Text style={styles.location}>{item.lokasi}</Text>
            </View>

            <View style={styles.divider} />

            {/* --- BAGIAN PILIH TANGGAL (FIXED FOR WEB) --- */}
            <Text style={styles.sectionTitle}>Pilih Tanggal Menginap</Text>
            <View style={styles.dateContainer}>
                
                {/* CHECK-IN */}
                <View style={styles.dateBox}>
                    <Text style={styles.dateLabel}>Check-In</Text>
                    {Platform.OS === 'web' ? (
                        // Logic WEB
                        <WebDateInput value={checkIn} onChange={onChangeIn} minDate={new Date()} />
                    ) : (
                        // Logic MOBILE
                        <>
                            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowIn(true)}>
                                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                                <Text style={styles.dateValue}>{checkIn.toLocaleDateString('id-ID')}</Text>
                            </TouchableOpacity>
                            {showIn && <DateTimePicker value={checkIn} mode="date" display="default" onChange={onChangeIn} minimumDate={new Date()} />}
                        </>
                    )}
                </View>

                <Ionicons name="arrow-forward" size={24} color={COLORS.textLight} style={{marginTop: 20}} />

                {/* CHECK-OUT */}
                <View style={styles.dateBox}>
                    <Text style={styles.dateLabel}>Check-Out</Text>
                    {Platform.OS === 'web' ? (
                        // Logic WEB
                        <WebDateInput value={checkOut} onChange={onChangeOut} minDate={checkIn} />
                    ) : (
                        // Logic MOBILE
                        <>
                            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowOut(true)}>
                                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                                <Text style={styles.dateValue}>{checkOut.toLocaleDateString('id-ID')}</Text>
                            </TouchableOpacity>
                            {showOut && <DateTimePicker value={checkOut} mode="date" display="default" onChange={onChangeOut} minimumDate={checkIn} />}
                        </>
                    )}
                </View>
            </View>

            {/* Info Durasi */}
            <View style={styles.durationInfo}>
                <Text style={{color: COLORS.primary, fontWeight: 'bold'}}>Durasi: {totalNights} Malam</Text>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>Deskripsi</Text>
            <Text style={styles.desc}>{item.deskripsi}</Text>

            <Text style={styles.sectionTitle}>Lokasi Map</Text>
            <View style={styles.mapContainer}>
                {item.maps_url && Platform.OS === 'web' ? (
                     <iframe src={item.maps_url} width="100%" height="100%" style={{border:0}} loading="lazy"></iframe>
                ) : (
                    <Text style={{padding:20, color:'gray', textAlign:'center'}}>Buka di Web untuk lihat Maps</Text>
                )}
            </View>
        </View>
      </ScrollView>

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <View>
            <Text style={{color: COLORS.textLight, fontSize: 12}}>Total ({totalNights} malam)</Text>
            <Text style={styles.bottomPrice}>Rp {parseInt(totalPrice).toLocaleString()}</Text>
        </View>
        
        <View style={{flexDirection: 'row', gap: 10}}>
            <TouchableOpacity style={styles.waBtn} onPress={handleWhatsAppBooking}>
                <Ionicons name="logo-whatsapp" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.bookBtn} onPress={handleAppBooking} disabled={loading}>
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.bookText}>Book Now</Text>}
            </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, maxWidth: 600, alignSelf: 'center', width: '100%' },
  image: { width: '100%', height: 300, resizeMode: 'cover' },
  backBtn: { position: 'absolute', top: 40, left: 20, backgroundColor: 'rgba(255,255,255,0.9)', padding: 8, borderRadius: 20, elevation: 5 },
  content: { padding: SIZES.padding, marginTop: -30, backgroundColor: COLORS.background, borderTopLeftRadius: 30, borderTopRightRadius: 30, minHeight: 500 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.textDark },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  location: { color: COLORS.textLight, marginLeft: 5 },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 10 },
  
  // DATE PICKER STYLES
  dateContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dateBox: { width: '42%' },
  dateLabel: { fontSize: 12, color: COLORS.textLight, marginBottom: 5 },
  dateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  dateValue: { marginLeft: 8, fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  
  durationInfo: { backgroundColor: '#e0f2fe', padding: 8, borderRadius: 8, alignItems: 'center', marginBottom: 10 },

  desc: { color: COLORS.textLight, lineHeight: 24, textAlign: 'justify' },
  mapContainer: { height: 200, borderRadius: 15, overflow: 'hidden', backgroundColor: '#e2e8f0', marginTop: 10, borderWidth: 1, borderColor: '#cbd5e1' },
  
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 25, borderTopWidth: 1, borderTopColor: '#f1f5f9', elevation: 20 },
  bottomPrice: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
  waBtn: { backgroundColor: '#25D366', padding: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  bookBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 25, paddingVertical: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center', minWidth: 120 },
  bookText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});