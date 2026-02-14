import { supabase } from '../config/supabase.js';
import type { Job, CreateJobInput, UpdateJobInput } from '@printconnect/shared';
import { AppError } from '../middleware/errorHandler.js';

export async function createJob(requesterId: string, input: CreateJobInput) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({ ...input, requester_id: requesterId })
    .select()
    .single();

  if (error) throw error;
  return data as Job;
}

export async function getJobs(filters?: { status?: string; zip_code?: string }) {
  let query = supabase
    .from('jobs')
    .select('*, users!jobs_requester_id_fkey(display_name), bids!bids_job_id_fkey(count)')
    .order('created_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.zip_code) {
    query = query.eq('zip_code', filters.zip_code);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    requester_name: row.users?.display_name,
    bid_count: row.bids?.[0]?.count ?? 0,
    users: undefined,
    bids: undefined,
  })) as Job[];
}

export async function getJobById(id: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, users!jobs_requester_id_fkey(display_name)')
    .eq('id', id)
    .single();

  if (error) throw new AppError(404, 'Job not found');

  return {
    ...data,
    requester_name: (data as any).users?.display_name,
    users: undefined,
  } as Job;
}

export async function getMyJobs(requesterId: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, bids!bids_job_id_fkey(count)')
    .eq('requester_id', requesterId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    bid_count: row.bids?.[0]?.count ?? 0,
    bids: undefined,
  })) as Job[];
}

export async function updateJob(id: string, requesterId: string, updates: UpdateJobInput) {
  const { data, error } = await supabase
    .from('jobs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('requester_id', requesterId)
    .eq('status', 'open')
    .select()
    .single();

  if (error) throw new AppError(404, 'Job not found, not owned by you, or not editable');
  return data as Job;
}

export async function deleteJob(id: string, requesterId: string) {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', id)
    .eq('requester_id', requesterId)
    .eq('status', 'open');

  if (error) throw new AppError(404, 'Job not found or cannot be deleted');
}

export async function acceptBid(jobId: string, bidId: string, requesterId: string) {
  // Verify ownership
  const { data: job } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .eq('requester_id', requesterId)
    .eq('status', 'open')
    .single();

  if (!job) throw new AppError(404, 'Job not found or not in open status');

  // Accept bid and update job
  const { error: bidError } = await supabase
    .from('bids')
    .update({ status: 'accepted', updated_at: new Date().toISOString() })
    .eq('id', bidId)
    .eq('job_id', jobId);

  if (bidError) throw bidError;

  // Reject all other bids
  await supabase
    .from('bids')
    .update({ status: 'rejected', updated_at: new Date().toISOString() })
    .eq('job_id', jobId)
    .neq('id', bidId);

  // Update job status
  const { data: updatedJob, error: jobError } = await supabase
    .from('jobs')
    .update({
      status: 'in_progress',
      accepted_bid_id: bidId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId)
    .select()
    .single();

  if (jobError) throw jobError;
  return updatedJob as Job;
}

export async function completeJob(jobId: string, userId: string) {
  // Printer owner marks complete — check that the user has the accepted bid
  const { data: bid } = await supabase
    .from('bids')
    .select('*')
    .eq('job_id', jobId)
    .eq('printer_owner_id', userId)
    .eq('status', 'accepted')
    .single();

  if (!bid) throw new AppError(403, 'You are not the accepted printer owner for this job');

  const { data, error } = await supabase
    .from('jobs')
    .update({ status: 'completed', updated_at: new Date().toISOString() })
    .eq('id', jobId)
    .eq('status', 'in_progress')
    .select()
    .single();

  if (error) throw new AppError(400, 'Job cannot be marked as complete');
  return data as Job;
}

export async function confirmJob(jobId: string, requesterId: string) {
  const { data, error } = await supabase
    .from('jobs')
    .update({ status: 'completed', updated_at: new Date().toISOString() })
    .eq('id', jobId)
    .eq('requester_id', requesterId)
    .eq('status', 'in_progress')
    .select()
    .single();

  if (error) throw new AppError(400, 'Job cannot be confirmed');
  return data as Job;
}
