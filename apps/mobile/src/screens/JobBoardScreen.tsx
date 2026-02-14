import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useJobs } from '../hooks/useJobs';
import { formatBudgetRange, formatRelativeTime } from '@printconnect/shared';

export default function JobBoardScreen({ navigation }: any) {
  const { data: jobs, isLoading, refetch } = useJobs({ status: 'open' });

  const renderJob = ({ item: job }: any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('JobDetail', { id: job.id })}
    >
      <Text style={styles.jobTitle}>{job.title}</Text>
      <Text style={styles.description} numberOfLines={2}>{job.description}</Text>
      <View style={styles.meta}>
        <Text style={styles.metaText}>{formatBudgetRange(job.budget_min, job.budget_max)}</Text>
        <Text style={styles.metaText}>{job.bid_count || 0} bids</Text>
        <Text style={styles.metaText}>{formatRelativeTime(job.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={jobs}
        renderItem={renderJob}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No open jobs right now.</Text>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateJob')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12,
  },
  jobTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  description: { color: '#6b7280', marginBottom: 8 },
  meta: { flexDirection: 'row', gap: 12 },
  metaText: { fontSize: 12, color: '#9ca3af' },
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
