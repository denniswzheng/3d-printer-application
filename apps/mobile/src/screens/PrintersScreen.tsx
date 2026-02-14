import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { usePrinters, useDeletePrinter } from '../hooks/usePrinters';
import { formatBuildVolume } from '@printconnect/shared';

export default function PrintersScreen({ navigation }: any) {
  const { data: printers, isLoading, refetch } = usePrinters();
  const deletePrinter = useDeletePrinter();

  const handleDelete = (id: string) => {
    Alert.alert('Delete Printer', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deletePrinter.mutate(id) },
    ]);
  };

  const renderPrinter = ({ item: printer }: any) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.printerName}>{printer.name}</Text>
          <Text style={styles.printerType}>{printer.printer_type}</Text>
        </View>
        <TouchableOpacity onPress={() => handleDelete(printer.id)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.metaText}>Build: {formatBuildVolume(printer.build_volume_x, printer.build_volume_y, printer.build_volume_z)}</Text>
      <Text style={styles.metaText}>Materials: {printer.materials.join(', ')}</Text>
      <Text style={styles.metaText}>Location: {printer.zip_code}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={printers}
        renderItem={renderPrinter}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No printers added yet.</Text>}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddPrinter')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  printerName: { fontSize: 18, fontWeight: '600' },
  printerType: { color: '#6b7280', fontSize: 14 },
  deleteText: { color: '#ef4444', fontSize: 14 },
  metaText: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    backgroundColor: '#2563eb', width: 56, height: 56,
    borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 30 },
});
