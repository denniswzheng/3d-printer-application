import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Bid, CreateBidInput, UpdateBidInput } from '@printconnect/shared';
import { apiGet, apiPost, apiPut, apiDelete } from '../lib/api';

export function useBidsForJob(jobId: string) {
  return useQuery({
    queryKey: ['bids', 'job', jobId],
    queryFn: () => apiGet<Bid[]>(`/jobs/${jobId}/bids`),
    enabled: !!jobId,
  });
}

export function useMyBids() {
  return useQuery({
    queryKey: ['bids', 'mine'],
    queryFn: () => apiGet<Bid[]>('/bids/mine'),
  });
}

export function useCreateBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, ...input }: CreateBidInput & { jobId: string }) =>
      apiPost<Bid>(`/jobs/${jobId}/bids`, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bids'] });
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useUpdateBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateBidInput & { id: string }) =>
      apiPut<Bid>(`/bids/${id}`, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bids'] });
    },
  });
}

export function useDeleteBid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/bids/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bids'] });
    },
  });
}
