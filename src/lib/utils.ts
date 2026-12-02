import type { Complaint, ComplaintCategory, ComplaintSeverity, ComplaintStatus } from '../types/domain';

export const COIMBATORE_CENTER = {
  lat: 11.0168,
  lng: 76.9558,
};

export interface CoimbatoreArea {
  name: string;
  nameTa: string;
  lat: number;
  lng: number;
}

export const COIMBATORE_AREAS: CoimbatoreArea[] = [
  { name: 'RS Puram', nameTa: 'ஆர்.எஸ். புரம்', lat: 11.0094, lng: 76.9502 },
  { name: 'Gandhipuram', nameTa: 'காந்திபுரம்', lat: 11.0183, lng: 76.9674 },
  { name: 'Peelamedu', nameTa: 'பீளமேடு', lat: 11.0286, lng: 77.0029 },
  { name: 'Race Course', nameTa: 'ரேஸ் கோர்ஸ்', lat: 11.0018, lng: 76.9765 },
  { name: 'Saibaba Colony', nameTa: 'சாய்பாபா காலனி', lat: 11.0247, lng: 76.9445 },
  { name: 'Ukkadam', nameTa: 'உக்கடம்', lat: 10.9901, lng: 76.9617 },
  { name: 'Singanallur', nameTa: 'சிங்காநல்லூர்', lat: 10.9985, lng: 77.0282 },
  { name: 'Vadavalli', nameTa: 'வடவள்ளி', lat: 11.0246, lng: 76.9041 },
  { name: 'Saravanampatti', nameTa: 'சரவணம்பட்டி', lat: 11.0797, lng: 77.0048 },
  { name: 'Town Hall', nameTa: 'டவுன் ஹால்', lat: 10.9956, lng: 76.9602 },
];

/**
 * Generates a unique Problem Passport code (e.g., FMC-2026-0042).
 */
export function generateComplaintCode(existingCodes: string[], year = new Date().getFullYear()): string {
  const prefix = `FMC-${year}-`;
  let maxNum = 0;
  for (const code of existingCodes) {
    if (code.startsWith(prefix)) {
      const parsed = Number.parseInt(code.slice(prefix.length), 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

/**
 * Haversine distance in meters between two geographic coordinates.
 */
export function distanceInMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Finds nearest Coimbatore neighborhood for given coordinates.
 */
export function findNearestCoimbatoreArea(lat: number, lng: number): CoimbatoreArea {
  let nearest = COIMBATORE_AREAS[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const area of COIMBATORE_AREAS) {
    const d = distanceInMeters(lat, lng, area.lat, area.lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = area;
    }
  }
  return nearest;
}

/**
 * Finds potential duplicate complaints within 250m and matching category.
 */
export function findNearbyDuplicates(
  complaints: Complaint[],
  latitude: number,
  longitude: number,
  category: ComplaintCategory,
  excludeId?: string,
  radiusMeters = 250
): Complaint[] {
  return complaints.filter(
    (c) =>
      c.id !== excludeId &&
      c.status !== 'rejected' &&
      c.status !== 'duplicate' &&
      c.category === category &&
      distanceInMeters(c.latitude, c.longitude, latitude, longitude) <= radiusMeters
  );
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  submitted: '#64748b',
  verified: '#2563eb',
  assigned: '#7c3aed',
  in_progress: '#d97706',
  resolved: '#16a34a',
  rejected: '#dc2626',
  duplicate: '#9ca3af',
  reopened: '#e11d48',
};

export const SEVERITY_BADGE_CLASSES: Record<ComplaintSeverity, string> = {
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  critical: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const STATUS_BADGE_CLASSES: Record<ComplaintStatus, string> = {
  submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  verified: 'bg-blue-50 text-blue-700 border-blue-200',
  assigned: 'bg-violet-50 text-violet-700 border-violet-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  duplicate: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  reopened: 'bg-pink-50 text-pink-700 border-pink-200',
};
