import { requireSupabase } from './supabase';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateEvidenceFile(file: {
  type: string;
  size: number;
  name?: string;
}): FileValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return {
      valid: false,
      error: 'Only JPEG, PNG, or WebP images are supported for complaint evidence.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected image file is empty.',
    };
  }
  if (file.size > MAX_EVIDENCE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or less.',
    };
  }
  return { valid: true };
}

/**
 * Uploads evidence image to the Supabase `complaint-evidence` storage bucket.
 */
export async function uploadEvidenceFile(file: File, folder = 'general'): Promise<string> {
  const check = validateEvidenceFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const supabase = requireSupabase();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(16).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('complaint-evidence')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('complaint-evidence').getPublicUrl(path);
  if (!data.publicUrl) {
    throw new Error('Failed to obtain public URL for uploaded image.');
  }
  return data.publicUrl;
}
