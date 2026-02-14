import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Printer, CreatePrinterInput } from '@printconnect/shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';

export function usePrinters() {
  return useQuery({
    queryKey: ['printers'],
    queryFn: () => apiGet<Printer[]>('/printers'),
  });
}

export function useCreatePrinter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePrinterInput) => apiPost<Printer>('/printers', input),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['printers'] }); },
  });
}

export function useDeletePrinter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/printers/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['printers'] }); },
  });
}
