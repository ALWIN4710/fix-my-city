import { describe, expect, it } from 'vitest';
import type { Complaint } from '../types/domain';
import {
  distanceInMeters,
  findNearbyDuplicates,
  findNearestCoimbatoreArea,
  generateComplaintCode,
  isNativeApp,
} from './utils';

const TEST_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-test-1',
    complaintCode: 'FMC-2026-0001',
    citizenId: 'u-1',
    citizenName: 'Test Citizen',
    title: 'Deep pothole near DB Road',
    description: 'Road hazard near signal.',
    category: 'pothole_roads',
    severity: 'high',
    status: 'verified',
    contactPhone: '+91 98422 00000',
    latitude: 11.0094,
    longitude: 76.9502,
    address: 'DB Road, RS Puram',
    wardArea: 'RS Puram',
    supporterIds: ['u-1'],
    timeline: [],
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
];

describe('FIX MY CITY core utilities', () => {
  it('generates sequential Problem Passport IDs', () => {
    const code = generateComplaintCode(['FMC-2026-0001', 'FMC-2026-0004', 'FMC-2025-0099'], 2026);
    expect(code).toBe('FMC-2026-0005');

    const first = generateComplaintCode([], 2026);
    expect(first).toBe('FMC-2026-0001');
  });

  it('computes Haversine distance accurately', () => {
    const samePoint = distanceInMeters(11.0094, 76.9502, 11.0094, 76.9502);
    expect(samePoint).toBe(0);

    const rsToGandhi = distanceInMeters(11.0094, 76.9502, 11.0183, 76.9674);
    expect(rsToGandhi).toBeGreaterThan(1800);
    expect(rsToGandhi).toBeLessThan(2500);
  });

  it('identifies nearest Coimbatore neighborhood', () => {
    const area = findNearestCoimbatoreArea(11.028, 77.002);
    expect(area.name).toBe('Peelamedu');
  });

  it('detects nearby duplicate complaints within 250m and same category', () => {
    const matches = findNearbyDuplicates(
      TEST_COMPLAINTS,
      11.0096,
      76.9504,
      'pothole_roads'
    );
    expect(matches.map((m) => m.complaintCode)).toContain('FMC-2026-0001');

    const differentCat = findNearbyDuplicates(
      TEST_COMPLAINTS,
      11.0096,
      76.9504,
      'streetlight'
    );
    expect(differentCat).toHaveLength(0);
  });

  it('detects Capacitor native app vs website environment', () => {
    expect(isNativeApp()).toBe(false);

    const originalWindow = (globalThis as { window?: unknown }).window;
    try {
      (globalThis as { window?: unknown }).window = {
        Capacitor: { isNativePlatform: () => false },
      };
      expect(isNativeApp()).toBe(false);

      (globalThis as { window?: unknown }).window = {
        Capacitor: { isNativePlatform: () => true },
      };
      expect(isNativeApp()).toBe(true);
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = originalWindow;
      }
    }
  });
});
