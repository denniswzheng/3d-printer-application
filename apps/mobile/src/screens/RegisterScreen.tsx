import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '@printconnect/shared';

export default function RegisterScreen({ navigation }: any) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    email: '',
    password: '',
    display_name: '',
    role: 'requester' as UserRole,
    zip_code: '',
  });
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const roles: { value: UserRole; label: string }[] = [
    { value: 'requester', label: 'Get things printed' },
    { value: 'printer_owner', label: 'Offer my printer' },
    { value: 'both', label: 'Both' },
  ];

  const handleRegister = async () => {
    setLoading(true);
    try {
      await register(form);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput style={styles.input} placeholder="Name" value={form.display_name} onChangeText={(v) => update('display_name', v)} />
      <TextInput style={styles.input} placeholder="Email" value={form.email} onChangeText={(v) => update('email', v)} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={form.password} onChangeText={(v) => update('password', v)} secureTextEntry />
      <Text style={styles.label}>I want to...</Text>
      <View style={styles.roleContainer}>
        {roles.map((r) => (
          <TouchableOpacity
            key={r.value}
            style={[styles.roleButton, form.role === r.value && styles.roleButtonActive]}
            onPress={() => update('role', r.value)}
          >
            <Text style={[styles.roleText, form.role === r.value && styles.roleTextActive]}>
              {r.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput style={styles.input} placeholder="Zip Code" value={form.zip_code} onChangeText={(v) => update('zip_code', v)} keyboardType="number-pad" maxLength={5} />
      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Sign in</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 32 },
  label: { fontSize: 14, color: '#374151', marginBottom: 8, fontWeight: '500' },
  input: {
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8,
    padding: 12, marginBottom: 12, fontSize: 16,
  },
  roleContainer: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  roleButton: {
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  roleButtonActive: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  roleText: { color: '#6b7280', fontSize: 14 },
  roleTextActive: { color: '#2563eb' },
  button: {
    backgroundColor: '#2563eb', borderRadius: 8, padding: 14,
    alignItems: 'center', marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { color: '#2563eb', textAlign: 'center', marginTop: 16 },
});
