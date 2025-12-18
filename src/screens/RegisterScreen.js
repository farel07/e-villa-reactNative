import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config/api';
import { COLORS, SIZES } from '../config/theme';

export default function RegisterScreen({ navigation }) {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // Validasi sederhana
    if (!nama || !email || !password) {
        alert("Mohon lengkapi semua data!");
        return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, email, password })
      });

      const json = await response.json();

      if (json.status === 'success') {
        alert('Registrasi Berhasil! Silakan Login.');
        navigation.navigate('Login');
      } else {
        alert(json.message);
      }
    } catch (error) {
      alert('Gagal koneksi server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header Area */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
            <Ionicons name="person-add-outline" size={40} color={COLORS.primary} />
        </View>
        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.headerSubtitle}>Join us and find your dream villa</Text>
      </View>

      {/* Form Container */}
      <View style={styles.formContainer}>
        <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.formTitle}>Sign Up</Text>
            
            {/* Input Nama */}
            <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={COLORS.textLight} style={styles.icon} />
                <TextInput 
                    style={styles.input} 
                    placeholder="Full Name" 
                    placeholderTextColor={COLORS.textLight}
                    value={nama} 
                    onChangeText={setNama} 
                />
            </View>

            {/* Input Email */}
            <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={COLORS.textLight} style={styles.icon} />
                <TextInput 
                    style={styles.input} 
                    placeholder="Email Address" 
                    placeholderTextColor={COLORS.textLight}
                    value={email} 
                    onChangeText={setEmail}
                    keyboardType="email-address"
                />
            </View>

            {/* Input Password */}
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

            {/* Button */}
            <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Text style={styles.buttonText}>REGISTER</Text>
                )}
            </TouchableOpacity>

            {/* Link ke Login */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.linkText}>Login</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  
  header: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 20 },
  iconCircle: { width: 80, height: 80, backgroundColor: COLORS.white, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 15, elevation: 5 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white },
  headerSubtitle: { color: '#cbd5e1', marginTop: 5, fontSize: 14 },

  formContainer: { 
    flex: 2, 
    backgroundColor: COLORS.background, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 30,
    elevation: 20,
    // Web Responsive
    maxWidth: 500, width: '100%', alignSelf: 'center' 
  },
  
  formTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 25 },
  
  inputWrapper: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, 
    paddingHorizontal: 15, marginBottom: 15, height: 50, 
    borderWidth: 1, borderColor: '#e5e7eb'
  },
  icon: { marginRight: 10 },
  input: { flex: 1, color: COLORS.textDark },
  
  button: { 
    backgroundColor: COLORS.secondary, height: 50, borderRadius: SIZES.radius, 
    justifyContent: 'center', alignItems: 'center', marginTop: 10, 
    shadowColor: COLORS.secondary, shadowOpacity: 0.4, shadowRadius: 5, elevation: 5 
  },
  buttonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: COLORS.textLight },
  linkText: { fontWeight: 'bold', color: COLORS.primary }
});