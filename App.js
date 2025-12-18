import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import DetailScreen from './src/screens/DetailScreen';
import FormVillaScreen from './src/screens/FormVillaScreen';
import AdminBookingScreen from './src/screens/AdminBookingScreen';
import HistoryScreen from './src/screens/HistoryScreen';


const Stack = createNativeStackNavigator();

function SplashScreen({ navigation }) {
  useEffect(() => {
    const checkSession = async () => {
      // Delay 2 detik (Syarat Soal)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const token = await AsyncStorage.getItem('userToken');
      // Jika ada token -> Home, jika tidak -> Login
      navigation.replace(token ? 'Home' : 'Login');
    };
    checkSession();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>VillaBooking App</Text>
      <ActivityIndicator size="large" color="blue" />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Daftar Akun' }} />
        
        {/* Home Screen */}
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Villa Booking' }} />
        
        {/* Detail */}
        <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Detail Villa' }} />
        
        {/* Form Admin */}
        <Stack.Screen name="FormVilla" component={FormVillaScreen} options={{ title: 'Form Data Villa' }} />
        <Stack.Screen name="AdminBooking" component={AdminBookingScreen} options={{ title: 'Kelola Pesanan' }} />
<Stack.Screen name="History" component={HistoryScreen} options={{ title: 'Riwayat Pesanan' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}