import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useCreatePrinter } from '../hooks/usePrinters';
import { PRINTER_TYPES, MATERIALS } from '@printconnect/shared';
import type { PrinterType } from '@printconnect/shared';

export default function AddPrinterScreen({ navigation }: any) {
  const createPrinter = useCreatePrinter();
  const [form, setForm] = useState({
    name: '',
    printer_type: 'FDM' as PrinterType,
    build_volume_x: '', build_volume_y: '', build_volume_z: '',
    materials: [] as string[],
    zip_code: '',
  });

  const update = (field: string, value: any) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleMaterial = (m: string) => {
    setForm((prev) => ({
      ...prev,
      materials: prev.materials.includes(m) ? prev.materials.filter((x) => x !== m) : [...prev.materials, m],
    }));
  };

  const handleSubmit = async () => {
    try {
      await createPrinter.mutateAsync({
        name: form.name,
        printer_type: form.printer_type,
        build_volume_x: parseFloat(form.build_volume_x),
        build_volume_y: parseFloat(form.build_volume_y),
        build_volume_z: parseFloat(form.build_volume_z),
        materials: form.materials,
        zip_code: form.zip_code,
      });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to add printer');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Printer</Text>
      <TextInput style={styles.input} placeholder="Printer Name" value={form.name} onChangeText={(v) => update('name', v)} />

      <Text style={styles.label}>Type</Text>
      <View style={styles.chipRow}>
        {PRINTER_TYPES.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.chip, form.printer_type === t && styles.chipActive]}
            onPress={() => update('printer_type', t)}
          >
            <Text style={[styles.chipText, form.printer_type === t && styles.chipTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Build Volume (mm)</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="X" value={form.build_volume_x} onChangeText={(v) => update('build_volume_x', v)} keyboardType="decimal-pad" />
        <View style={{ width: 8 }} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Y" value={form.build_volume_y} onChangeText={(v) => update('build_volume_y', v)} keyboardType="decimal-pad" />
        <View style={{ width: 8 }} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Z" value={form.build_volume_z} onChangeText={(v) => update('build_volume_z', v)} keyboardType="decimal-pad" />
      </View>

      <Text style={styles.label}>Materials</Text>
      <View style={styles.chipRow}>
        {MATERIALS.map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.chip, form.materials.includes(m) && styles.chipActive]}
            onPress={() => toggleMaterial(m)}
          >
            <Text style={[styles.chipText, form.materials.includes(m) && styles.chipTextActive]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput style={styles.input} placeholder="Zip Code" value={form.zip_code} onChangeText={(v) => update('zip_code', v)} keyboardType="number-pad" maxLength={5} />

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={createPrinter.isPending}>
        <Text style={styles.submitText}>{createPrinter.isPending ? 'Adding...' : 'Add Printer'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8, marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  row: { flexDirection: 'row' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  chipText: { color: '#6b7280', fontSize: 14 },
  chipTextActive: { color: '#2563eb' },
  submitButton: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
