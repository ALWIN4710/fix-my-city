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
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    throw new Error('Please sign in before uploading photo or video evidence.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || fallbackExt;
  const path = `${folder}/${Date.now()}-${Math.random().toString(16).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('complaint-evidence')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    if (error.message.toLowerCase().includes('row-level security')) {
      throw new Error(
        `Storage upload failed: ${error.message}. Run supabase/migrations/009_fix_storage_rls.sql in your Supabase SQL Editor.`
      );
    }
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('complaint-evidence').getPublicUrl(path);
  if (!data.publicUrl) {
    throw new Error('Failed to obtain public URL for uploaded media.');
  }
  return data.publicUrl;
}

function normalizeImageFile(file: File): File {
  const lower = file.name.toLowerCase();
  let mime = file.type.toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  if (!mime) {
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) mime = 'image/jpeg';
    else if (lower.endsWith('.png')) mime = 'image/png';
    else if (lower.endsWith('.webp')) mime = 'image/webp';
  }
  return mime && mime !== file.type ? new File([file], file.name, { type: mime }) : file;
}

function normalizeVideoFile(file: File): File {
  const lower = file.name.toLowerCase();
  let mime = file.type.toLowerCase();
  if (!mime) {
    if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) mime = 'video/mp4';
    else if (lower.endsWith('.webm')) mime = 'video/webm';
    else if (lower.endsWith('.mov')) mime = 'video/quicktime';
  }
  return mime && mime !== file.type ? new File([file], file.name, { type: mime }) : file;
}

async function compressImageIfNeeded(file: File): Promise<File> {
  if (
    file.size <= MAX_EVIDENCE_BYTES ||
    typeof document === 'undefined' ||
    !ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], name, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Uploads evidence image to the Supabase `complaint-evidence` storage bucket.
 */
export async function uploadEvidenceFile(file: File, folder = 'general'): Promise<string> {
  const normalized = normalizeImageFile(file);
  const prepared = await compressImageIfNeeded(normalized);
  const check = validateEvidenceFile(prepared);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return uploadToComplaintBucket(prepared, folder, 'jpg');
}

/**
 * Uploads evidence video to the Supabase `complaint-evidence` storage bucket.
 */
export async function uploadEvidenceVideo(file: File, folder = 'videos'): Promise<string> {
  const prepared = normalizeVideoFile(file);
  const check = validateEvidenceVideo(prepared);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return uploadToComplaintBucket(prepared, folder, 'mp4');
}
