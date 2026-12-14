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
  submitted: '#66686D',
  verified: '#00AE96',
  assigned: '#2C86D0',
  in_progress: '#C97D00',
  resolved: '#159A49',
  rejected: '#D32F34',
  duplicate: '#9ca3af',
  reopened: '#F44C26',
};

export const SEVERITY_BADGE_CLASSES: Record<ComplaintSeverity, string> = {
  low: 'bg-success/10 text-success border-success/25',
  medium: 'bg-warning/10 text-warning border-warning/25',
  high: 'bg-primary-soft text-primary border-primary/30',
  critical: 'bg-danger/10 text-danger border-danger/30',
};

export const STATUS_BADGE_CLASSES: Record<ComplaintStatus, string> = {
  submitted: 'bg-surface-2 text-ink-2 border-line',
  verified: 'bg-tertiary/15 text-tertiary border-tertiary/30',
  assigned: 'bg-secondary/15 text-secondary border-secondary/30',
  in_progress: 'bg-warning/15 text-warning border-warning/30',
  resolved: 'bg-success/15 text-success border-success/30',
  rejected: 'bg-danger/15 text-danger border-danger/30',
  duplicate: 'bg-surface-2 text-ink-2 border-line',
  reopened: 'bg-primary-soft text-primary border-primary/30',
};

/**
 * Returns true only when running inside a Capacitor native shell (Android/iOS),
 * and false in regular web browsers / PWAs.
 */
export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
  );
}
