import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useJob, useAcceptBid, useCompleteJob, useConfirmJob } from '../hooks/useJobs';
import { useBidsForJob, useCreateBid } from '../hooks/useBids';
import { usePrinters } from '../hooks/usePrinters';
import { formatBudgetRange, formatCurrency, formatDate, statusLabel } from '@printconnect/shared';

export default function JobDetailScreen({ route }: any) {
  const { id } = route.params;
  const { user } = useAuth();
  const { data: job } = useJob(id);
  const { data: bids } = useBidsForJob(id);
  const { data: myPrinters } = usePrinters();
  const createBid = useCreateBid();
  const acceptBid = useAcceptBid();
  const completeJob = useCompleteJob();
  const confirmJob = useConfirmJob();

  const [showBidForm, setShowBidForm] = useState(false);
  const [bidForm, setBidForm] = useState({ printer_id: '', price: '', estimated_days: '', message: '' });

  if (!job) return <View style={styles.center}><Text>Loading...</Text></View>;

  const isOwner = job.requester_id === user?.id;
  const canBid = !isOwner && job.status === 'open' && (user?.role === 'printer_owner' || user?.role === 'both');
  const acceptedBid = bids?.find((b) => b.id === job.accepted_bid_id);
  const isAcceptedOwner = acceptedBid?.printer_owner_id === user?.id;
  const activePrinters = myPrinters?.filter(p => p.is_active) || [];

  const handleBidSubmit = async () => {
    if (!bidForm.printer_id) {
      Alert.alert('Error', 'Please select a printer');
      return;
    }
    try {
      await createBid.mutateAsync({
        jobId: id,
        printer_id: bidForm.printer_id,
        price: parseFloat(bidForm.price),
        estimated_days: parseInt(bidForm.estimated_days),
        message: bidForm.message,
      });
      setShowBidForm(false);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to place bid');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={[styles.statusBadge, job.status === 'open' && styles.statusOpen]}>{statusLabel(job.status)}</Text>
        </View>
        <Text style={styles.description}>{job.description}</Text>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Budget</Text>
            <Text style={styles.metaValue}>{formatBudgetRange(job.budget_min, job.budget_max)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Location</Text>
            <Text style={styles.metaValue}>{job.zip_code}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Posted</Text>
            <Text style={styles.metaValue}>{formatDate(job.created_at)}</Text>
          </View>
        </View>

        {isOwner && job.status === 'in_progress' && (
          <TouchableOpacity style={styles.greenButton} onPress={() => confirmJob.mutate(job.id)}>
            <Text style={styles.buttonText}>Confirm Completion</Text>
          </TouchableOpacity>
        )}
        {isAcceptedOwner && job.status === 'in_progress' && (
          <TouchableOpacity style={styles.greenButton} onPress={() => completeJob.mutate(job.id)}>
            <Text style={styles.buttonText}>Mark as Complete</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Bids ({bids?.length || 0})</Text>
          {canBid && (
            <TouchableOpacity onPress={() => setShowBidForm(!showBidForm)}>
              <Text style={styles.linkText}>Place Bid</Text>
            </TouchableOpacity>
          )}
        </View>

        {showBidForm && (
          <View style={styles.bidForm}>
            <Text style={styles.formLabel}>Printer</Text>
            {activePrinters.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.printerOption, bidForm.printer_id === p.id && styles.printerOptionActive]}
                onPress={() => setBidForm({ ...bidForm, printer_id: p.id })}
              >
                <Text>{p.name} ({p.printer_type})</Text>
              </TouchableOpacity>
            ))}
            <TextInput style={styles.input} placeholder="Price ($)" value={bidForm.price} onChangeText={(v) => setBidForm({ ...bidForm, price: v })} keyboardType="decimal-pad" />
            <TextInput style={styles.input} placeholder="Estimated days" value={bidForm.estimated_days} onChangeText={(v) => setBidForm({ ...bidForm, estimated_days: v })} keyboardType="number-pad" />
            <TextInput style={[styles.input, { height: 80 }]} placeholder="Message" value={bidForm.message} onChangeText={(v) => setBidForm({ ...bidForm, message: v })} multiline />
            <TouchableOpacity style={styles.submitButton} onPress={handleBidSubmit}>
              <Text style={styles.buttonText}>Submit Bid</Text>
            </TouchableOpacity>
          </View>
        )}

        {bids?.map((bid) => (
          <View key={bid.id} style={[styles.bidCard, bid.status === 'accepted' && styles.bidAccepted]}>
            <View style={styles.headerRow}>
              <Text style={styles.bidOwner}>{bid.printer_owner_name || 'Owner'}</Text>
              <Text style={styles.bidPrice}>{formatCurrency(bid.price)}</Text>
            </View>
            <Text style={styles.bidMeta}>{bid.estimated_days}d · {bid.printer_name || 'printer'}</Text>
            <Text style={styles.bidMessage}>{bid.message}</Text>
            <View style={styles.headerRow}>
              <Text style={styles.bidStatus}>{statusLabel(bid.status)}</Text>
              {isOwner && job.status === 'open' && bid.status === 'pending' && (
                <TouchableOpacity
                  style={styles.acceptButton}
                  onPress={() => acceptBid.mutate({ jobId: job.id, bidId: bid.id })}
                >
                  <Text style={styles.acceptText}>Accept</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', flex: 1 },
  statusBadge: { fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: '#f3f4f6', color: '#6b7280', overflow: 'hidden' },
  statusOpen: { backgroundColor: '#dcfce7', color: '#15803d' },
  description: { color: '#374151', marginBottom: 16, lineHeight: 22 },
  metaGrid: { flexDirection: 'row', gap: 16 },
  metaItem: { flex: 1 },
  metaLabel: { fontSize: 12, color: '#9ca3af' },
  metaValue: { fontSize: 14, fontWeight: '500' },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  linkText: { color: '#2563eb', fontWeight: '600' },
  bidForm: { borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingTop: 12, marginTop: 8 },
  formLabel: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  printerOption: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginBottom: 6 },
  printerOptionActive: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 14 },
  submitButton: { backgroundColor: '#2563eb', borderRadius: 8, padding: 12, alignItems: 'center' },
  greenButton: { backgroundColor: '#16a34a', borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: '600' },
  bidCard: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginTop: 8 },
  bidAccepted: { borderColor: '#86efac', backgroundColor: '#f0fdf4' },
  bidOwner: { fontWeight: '600' },
  bidPrice: { fontSize: 18, fontWeight: '700' },
  bidMeta: { fontSize: 12, color: '#9ca3af', marginBottom: 4 },
  bidMessage: { color: '#374151', fontSize: 14, marginBottom: 8 },
  bidStatus: { fontSize: 12, color: '#6b7280' },
  acceptButton: { backgroundColor: '#16a34a', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  acceptText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
