import { supabase } from '../config/supabase.js';
import type { Printer, CreatePrinterInput, UpdatePrinterInput } from '@printconnect/shared';
import { AppError } from '../middleware/errorHandler.js';

export async function createPrinter(ownerId: string, input: CreatePrinterInput) {
  const { data, error } = await supabase
    .from('printers')
    .insert({ ...input, owner_id: ownerId })
    .select()
    .single();

  if (error) throw error;
  return data as Printer;
}

export async function getPrinters(ownerId: string) {
  const { data, error } = await supabase
    .from('printers')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Printer[];
}

export async function getPrinterById(id: string) {
  const { data, error } = await supabase
    .from('printers')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw new AppError(404, 'Printer not found');
  return data as Printer;
}

export async function updatePrinter(id: string, ownerId: string, updates: UpdatePrinterInput) {
  const { data, error } = await supabase
    .from('printers')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) throw new AppError(404, 'Printer not found or not owned by you');
  return data as Printer;
}

export async function deletePrinter(id: string, ownerId: string) {
  const { error } = await supabase
    .from('printers')
    .delete()
    .eq('id', id)
    .eq('owner_id', ownerId);

  if (error) throw new AppError(404, 'Printer not found or not owned by you');
}
