import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config/api';
import { COLORS } from '../config/theme';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const response = await fetch(`${API_URL}/booking_get_user.php?user_id=${userId}`);
    const json = await response.json();
    setHistory(json);
  };

  useFocusEffect(useCallback(() => { fetchHistory(); }, []));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Riwayat Booking Saya</Text>
      <FlatList 
        data={history}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
            <View style={styles.card}>
                <Image source={{ uri: item.gambar_url }} style={styles.thumb} />
                <View style={{flex: 1, marginLeft: 10}}>
                    <Text style={styles.name}>{item.nama_villa}</Text>
                    <Text style={styles.date}>{item.tanggal_booking}</Text>
                    <View style={[styles.badge, 
                        { backgroundColor: item.status === 'approved' ? COLORS.secondary : item.status === 'rejected' ? COLORS.danger : COLORS.warning }]}>
                        <Text style={styles.badgeText}>{item.status.toUpperCase()}</Text>
                    </View>
                </View>
            </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  card: { flexDirection: 'row', backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  thumb: { width: 60, height: 60, borderRadius: 8 },
  name: { fontWeight: 'bold', fontSize: 16 },
  date: { color: 'gray', fontSize: 12 },
  badge: { alignSelf: 'flex-start', padding: 4, borderRadius: 4, marginTop: 5 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' }
});