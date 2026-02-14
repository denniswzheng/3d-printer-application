import { supabase } from '../config/supabase.js';
import type { Bid, CreateBidInput, UpdateBidInput } from '@printconnect/shared';
import { AppError } from '../middleware/errorHandler.js';

export async function createBid(jobId: string, ownerId: string, input: CreateBidInput) {
  // Verify job is open
  const { data: job } = await supabase
    .from('jobs')
    .select('status, requester_id')
    .eq('id', jobId)
    .single();

  if (!job) throw new AppError(404, 'Job not found');
  if (job.status !== 'open') throw new AppError(400, 'Job is not accepting bids');
  if (job.requester_id === ownerId) throw new AppError(400, 'Cannot bid on your own job');

  // Verify printer belongs to user
  const { data: printer } = await supabase
    .from('printers')
    .select('id')
    .eq('id', input.printer_id)
    .eq('owner_id', ownerId)
    .single();

  if (!printer) throw new AppError(400, 'Printer not found or not owned by you');

  const { data, error } = await supabase
    .from('bids')
    .insert({
      job_id: jobId,
      printer_owner_id: ownerId,
      printer_id: input.printer_id,
      price: input.price,
      estimated_days: input.estimated_days,
      message: input.message,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') throw new AppError(409, 'You already have a bid on this job');
    throw error;
  }
  return data as Bid;
}

export async function getBidsForJob(jobId: string) {
  const { data, error } = await supabase
    .from('bids')
    .select('*, users!bids_printer_owner_id_fkey(display_name), printers(name)')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    printer_owner_name: row.users?.display_name,
    printer_name: row.printers?.name,
    users: undefined,
    printers: undefined,
  })) as Bid[];
}

export async function getMyBids(ownerId: string) {
  const { data, error } = await supabase
    .from('bids')
    .select('*, jobs(title)')
    .eq('printer_owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    job_title: row.jobs?.title,
    jobs: undefined,
  })) as Bid[];
}

export async function updateBid(id: string, ownerId: string, updates: UpdateBidInput) {
  const { data, error } = await supabase
    .from('bids')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('printer_owner_id', ownerId)
    .eq('status', 'pending')
    .select()
    .single();

  if (error) throw new AppError(404, 'Bid not found or cannot be updated');
  return data as Bid;
}

export async function deleteBid(id: string, ownerId: string) {
  const { error } = await supabase
    .from('bids')
    .delete()
    .eq('id', id)
    .eq('printer_owner_id', ownerId)
    .eq('status', 'pending');

  if (error) throw new AppError(404, 'Bid not found or cannot be deleted');
}
