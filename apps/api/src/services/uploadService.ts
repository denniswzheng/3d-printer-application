import { supabase } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';
import crypto from 'crypto';

export async function uploadStlFile(file: Express.Multer.File, userId: string) {
  const ext = file.originalname.split('.').pop()?.toLowerCase();
  if (ext !== 'stl') {
    throw new AppError(400, 'Only STL files are allowed');
  }

  const filename = `${userId}/${crypto.randomUUID()}.stl`;

  const { error } = await supabase.storage
    .from('stl-files')
    .upload(filename, file.buffer, {
      contentType: 'application/sla',
      upsert: false,
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('stl-files')
    .getPublicUrl(filename);

  return urlData.publicUrl;
}
