import { requireSupabase } from './supabase';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB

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

export function validateEvidenceVideo(file: {
  type: string;
  size: number;
  name?: string;
}): FileValidationResult {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type as (typeof ALLOWED_VIDEO_TYPES)[number])) {
    return {
      valid: false,
      error: 'Only MP4, WebM, or MOV videos are supported for complaint evidence.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected video file is empty.',
    };
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return {
      valid: false,
      error: 'Video size must be 25 MB or less.',
    };
  }
  return { valid: true };
}

async function uploadToComplaintBucket(file: File, folder: string, fallbackExt: string): Promise<string> {
  const supabase = requireSupabase();
  const ext = file.name.split('.').pop()?.toLowerCase() || fallbackExt;
  const path = `${folder}/${Date.now()}-${Math.random().toString(16).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('complaint-evidence')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('complaint-evidence').getPublicUrl(path);
  if (!data.publicUrl) {
    throw new Error('Failed to obtain public URL for uploaded media.');
  }
  return data.publicUrl;
}

/**
 * Uploads evidence image to the Supabase `complaint-evidence` storage bucket.
 */
export async function uploadEvidenceFile(file: File, folder = 'general'): Promise<string> {
  const check = validateEvidenceFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return uploadToComplaintBucket(file, folder, 'jpg');
}

/**
 * Uploads evidence video to the Supabase `complaint-evidence` storage bucket.
 */
export async function uploadEvidenceVideo(file: File, folder = 'videos'): Promise<string> {
  const check = validateEvidenceVideo(file);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return uploadToComplaintBucket(file, folder, 'mp4');
}
