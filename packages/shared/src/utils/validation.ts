import { z } from 'zod';
import { PRINTER_TYPES, USER_ROLES, MATERIALS } from '../constants';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  display_name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  role: z.enum(USER_ROLES),
  zip_code: z.string().regex(/^\d{5}$/, 'Must be a 5-digit zip code'),
});

export const profileUpdateSchema = z.object({
  display_name: z.string().min(2).max(50).optional(),
  role: z.enum(USER_ROLES).optional(),
  zip_code: z.string().regex(/^\d{5}$/).optional(),
});

export const createPrinterSchema = z.object({
  name: z.string().min(1, 'Printer name is required').max(100),
  printer_type: z.enum(PRINTER_TYPES),
  build_volume_x: z.number().positive('Must be positive'),
  build_volume_y: z.number().positive('Must be positive'),
  build_volume_z: z.number().positive('Must be positive'),
  materials: z.array(z.string()).min(1, 'Select at least one material'),
  zip_code: z.string().regex(/^\d{5}$/, 'Must be a 5-digit zip code'),
});

export const updatePrinterSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  printer_type: z.enum(PRINTER_TYPES).optional(),
  build_volume_x: z.number().positive().optional(),
  build_volume_y: z.number().positive().optional(),
  build_volume_z: z.number().positive().optional(),
  materials: z.array(z.string()).min(1).optional(),
  zip_code: z.string().regex(/^\d{5}$/).optional(),
  is_active: z.boolean().optional(),
});

export const createJobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
  stl_file_url: z.string().url().optional().or(z.literal('')),
  budget_min: z.number().positive('Budget must be positive'),
  budget_max: z.number().positive('Budget must be positive'),
  zip_code: z.string().regex(/^\d{5}$/, 'Must be a 5-digit zip code'),
}).refine(data => data.budget_max >= data.budget_min, {
  message: 'Maximum budget must be >= minimum budget',
  path: ['budget_max'],
});

export const updateJobSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(5000).optional(),
  stl_file_url: z.string().url().optional(),
  budget_min: z.number().positive().optional(),
  budget_max: z.number().positive().optional(),
  zip_code: z.string().regex(/^\d{5}$/).optional(),
});

export const createBidSchema = z.object({
  printer_id: z.string().uuid('Invalid printer ID'),
  price: z.number().positive('Price must be positive'),
  estimated_days: z.number().int().positive('Estimated days must be a positive integer'),
  message: z.string().min(1, 'Message is required').max(2000),
});

export const updateBidSchema = z.object({
  price: z.number().positive().optional(),
  estimated_days: z.number().int().positive().optional(),
  message: z.string().min(1).max(2000).optional(),
});

export const createConversationSchema = z.object({
  job_id: z.string().uuid('Invalid job ID'),
  printer_owner_id: z.string().uuid('Invalid user ID'),
});

export const sendMessageSchema = z.object({
  body: z.string().min(1, 'Message cannot be empty').max(5000),
});
