import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config/api';
import { COLORS, SIZES } from '../config/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    // ... (Logika login SAMA seperti sebelumnya, copy paste logic-nya saja)
    // Supaya singkat, saya fokus di UI-nya di sini
    try {
        const response = await fetch(`${API_URL}/login.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const json = await response.json();
  
        if (json.status === 'success') {
          await AsyncStorage.setItem('userId', json.data.id.toString()); // SIMPAN ID USER
          await AsyncStorage.setItem('userToken', 'token_dummy');
          await AsyncStorage.setItem('userRole', json.data.role);
          await AsyncStorage.setItem('userName', json.data.nama);
          navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
        } else {
          alert(json.message);
        }
      } catch (error) {
        alert('Gagal koneksi ke server');
      }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Hiasan */}
      <View style={styles.header}>
        <Ionicons name="business" size={80} color={COLORS.white} />
        <Text style={styles.headerTitle}>E Villa</Text>
        <Text style={styles.headerSubtitle}>Temukan Ketenangan Anda</Text>
      </View>

      {/* Form Container */}
      <View style={styles.formContainer}>
        <Text style={styles.loginTitle}>Welcome Back</Text>
        
        <View style={styles.inputWrapper}>
          <Ionicons name="mail-outline" size={20} color={COLORS.textLight} style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Email Address" 
            placeholderTextColor={COLORS.textLight}
            value={email} 
            onChangeText={setEmail} 
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={20} color={COLORS.textLight} style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Password" 
            placeholderTextColor={COLORS.textLight}
            secureTextEntry 
            value={password} 
            onChangeText={setPassword} 
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>LOGIN</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{marginTop: 20}}>
          <Text style={styles.registerText}>Belum punya akun? <Text style={{fontWeight: 'bold', color: COLORS.primary}}>Daftar</Text></Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  header: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 32, fontWeight: 'bold', color: COLORS.white, marginTop: 10 },
  headerSubtitle: { color: '#e2e8f0', marginTop: 5 },
  formContainer: { 
    flex: 2, 
    backgroundColor: COLORS.background, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 30,
    elevation: 10,
    // Web Responsive
    maxWidth: 500, width: '100%', alignSelf: 'center' 
  },
  loginTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 25 },
  inputWrapper: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, 
    paddingHorizontal: 15, marginBottom: 15, height: 50, borderWidth: 1, borderColor: '#e5e7eb'
  },
  icon: { marginRight: 10 },
  input: { flex: 1, color: COLORS.textDark },
  button: { 
    backgroundColor: COLORS.primary, height: 50, borderRadius: SIZES.radius, 
    justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 
  },
  buttonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
  registerText: { textAlign: 'center', color: COLORS.textLight }
});