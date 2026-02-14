import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useMyJobs } from '../hooks/useJobs';
import { useMyBids } from '../hooks/useBids';
import { statusLabel, formatCurrency } from '@printconnect/shared';

export default function DashboardScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const { data: myJobs } = useMyJobs();
  const { data: myBids } = useMyBids();

  const isRequester = user?.role === 'requester' || user?.role === 'both';
  const isOwner = user?.role === 'printer_owner' || user?.role === 'both';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {user?.display_name}</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.subtitle}>{statusLabel(user?.role || '')}</Text>

      {isRequester && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Jobs</Text>
          {!myJobs?.length ? (
            <Text style={styles.emptyText}>No jobs posted yet.</Text>
          ) : (
            myJobs.slice(0, 5).map((job) => (
              <TouchableOpacity
                key={job.id}
                style={styles.listItem}
                onPress={() => navigation.navigate('JobDetail', { id: job.id })}
              >
                <Text style={styles.itemTitle}>{job.title}</Text>
                <Text style={styles.badge}>{statusLabel(job.status)}</Text>
              </TouchableOpacity>
            ))
          )}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateJob')}
          >
            <Text style={styles.actionButtonText}>Post a Job</Text>
          </TouchableOpacity>
        </View>
      )}

      {isOwner && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Bids</Text>
          {!myBids?.length ? (
            <Text style={styles.emptyText}>No bids placed yet.</Text>
          ) : (
            myBids.slice(0, 5).map((bid) => (
              <TouchableOpacity
                key={bid.id}
                style={styles.listItem}
                onPress={() => navigation.navigate('JobDetail', { id: bid.job_id })}
              >
                <Text style={styles.itemTitle}>{bid.job_title || 'Job'}</Text>
                <Text style={styles.priceText}>{formatCurrency(bid.price)}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  logoutText: { color: '#6b7280', fontSize: 14 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  emptyText: { color: '#9ca3af', marginBottom: 12 },
  listItem: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  itemTitle: { color: '#2563eb', fontSize: 14, flex: 1 },
  badge: { fontSize: 12, color: '#6b7280', backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  priceText: { fontSize: 14, color: '#374151' },
  actionButton: {
    backgroundColor: '#2563eb', borderRadius: 8, padding: 12,
    alignItems: 'center', marginTop: 12,
  },
  actionButtonText: { color: '#fff', fontWeight: '600' },
});
