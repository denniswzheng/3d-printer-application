import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Printer, CreatePrinterInput, UpdatePrinterInput } from '@printconnect/shared';
import { apiGet, apiPost, apiPut, apiDelete } from '../lib/api';

export function usePrinters() {
  return useQuery({
    queryKey: ['printers'],
    queryFn: () => apiGet<Printer[]>('/printers'),
  });
}

export function usePrinter(id: string) {
  return useQuery({
    queryKey: ['printers', id],
    queryFn: () => apiGet<Printer>(`/printers/${id}`),
    enabled: !!id,
  });
}

export function useCreatePrinter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePrinterInput) => apiPost<Printer>('/printers', input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['printers'] });
    },
  });
}

export function useUpdatePrinter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdatePrinterInput & { id: string }) =>
      apiPut<Printer>(`/printers/${id}`, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['printers'] });
    },
  });
}

export function useDeletePrinter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/printers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['printers'] });
    },
  });
}
