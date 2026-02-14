import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useCreateJob } from '../hooks/useJobs';
import { apiUpload } from '../lib/api';

export default function CreateJobScreen({ navigation }: any) {
  const createJob = useCreateJob();
  const [form, setForm] = useState({
    title: '', description: '', budget_min: '', budget_max: '', zip_code: '',
  });
  const [file, setFile] = useState<{ uri: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (!result.canceled && result.assets[0]) {
      setFile({ uri: result.assets[0].uri, name: result.assets[0].name });
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let stl_file_url: string | undefined;
      if (file) {
        stl_file_url = await apiUpload('/upload/stl', file.uri, file.name);
      }

      const job = await createJob.mutateAsync({
        title: form.title,
        description: form.description,
        budget_min: parseFloat(form.budget_min),
        budget_max: parseFloat(form.budget_max),
        zip_code: form.zip_code,
        stl_file_url,
      });

      navigation.replace('JobDetail', { id: job.id });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Post a Print Job</Text>
      <TextInput style={styles.input} placeholder="Title" value={form.title} onChangeText={(v) => update('title', v)} />
      <TextInput style={[styles.input, { height: 120 }]} placeholder="Description" value={form.description} onChangeText={(v) => update('description', v)} multiline textAlignVertical="top" />
      <TouchableOpacity style={styles.fileButton} onPress={pickFile}>
        <Text style={styles.fileButtonText}>{file ? file.name : 'Attach STL File (optional)'}</Text>
      </TouchableOpacity>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Min Budget ($)" value={form.budget_min} onChangeText={(v) => update('budget_min', v)} keyboardType="decimal-pad" />
        <View style={{ width: 12 }} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Max Budget ($)" value={form.budget_max} onChangeText={(v) => update('budget_max', v)} keyboardType="decimal-pad" />
      </View>
      <TextInput style={styles.input} placeholder="Zip Code" value={form.zip_code} onChangeText={(v) => update('zip_code', v)} keyboardType="number-pad" maxLength={5} />
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitText}>{loading ? 'Posting...' : 'Post Job'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  row: { flexDirection: 'row' },
  fileButton: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, alignItems: 'center' },
  fileButtonText: { color: '#6b7280' },
  submitButton: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
