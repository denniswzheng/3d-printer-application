import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Job, CreateJobInput, UpdateJobInput } from '@printconnect/shared';
import { apiGet, apiPost, apiPut, apiDelete } from '../lib/api';

export function useJobs(filters?: { status?: string }) {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  const qs = params.toString();

  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => apiGet<Job[]>(`/jobs${qs ? `?${qs}` : ''}`),
  });
}

export function useMyJobs() {
  return useQuery({
    queryKey: ['jobs', 'mine'],
    queryFn: () => apiGet<Job[]>('/jobs/mine'),
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ['jobs', id],
    queryFn: () => apiGet<Job>(`/jobs/${id}`),
    enabled: !!id,
  });
}

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobInput) => apiPost<Job>('/jobs', input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useUpdateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateJobInput & { id: string }) =>
      apiPut<Job>(`/jobs/${id}`, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useDeleteJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/jobs/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useAcceptBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, bidId }: { jobId: string; bidId: string }) =>
      apiPost<Job>(`/jobs/${jobId}/accept-bid`, { bid_id: bidId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
      qc.invalidateQueries({ queryKey: ['bids'] });
    },
  });
}

export function useCompleteJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => apiPost<Job>(`/jobs/${jobId}/complete`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useConfirmJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => apiPost<Job>(`/jobs/${jobId}/confirm`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
