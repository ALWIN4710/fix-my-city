import { describe, expect, it } from 'vitest';
import type { Complaint, SurveyResponse } from '../types/domain';
import { DEFAULT_DEPARTMENTS } from './departments';
import {
  computeAreaInsights,
  computeDepartmentPerformance,
  computeSurveyAnalytics,
} from './insights';

const TEST_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    complaintCode: 'FMC-2026-0001',
    citizenId: 'u1',
    citizenName: 'Resident A',
    title: 'Overflowing bin',
    description: 'Waste bin full',
    category: 'garbage_waste',
    severity: 'high',
    status: 'resolved',
    contactPhone: '9842200000',
    latitude: 11.0183,
    longitude: 76.9674,
    address: 'Crosscut Road',
    wardArea: 'Gandhipuram',
    assignedDepartmentId: 'dept-waste',
    supporterIds: ['u1', 'u2'],
    timeline: [],
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
];

const TEST_SURVEYS: SurveyResponse[] = [
  {
    id: 's1',
    respondentName: 'Resident A',
    wardArea: 'Gandhipuram',
    topPriority: 'pothole_roads',
    satisfactionRating: 4,
    preferredChannel: 'whatsapp',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 's2',
    respondentName: 'Resident B',
    wardArea: 'RS Puram',
    topPriority: 'pothole_roads',
    satisfactionRating: 4,
    preferredChannel: 'email',
    createdAt: '2026-12-01T11:00:00.000Z',
  },
];

describe('Phase 6 Namma Area Insights & People’s Voice Analytics', () => {
  it('computes area-wise resolution rates and supporter totals', () => {
    const areas = computeAreaInsights(TEST_COMPLAINTS);
    const gandhipuram = areas.find((a) => a.wardArea === 'Gandhipuram');
    expect(gandhipuram).toBeDefined();
    expect(gandhipuram?.resolved).toBe(1);
    expect(gandhipuram?.resolutionRate).toBe(100);
  });

  it('computes department resolution performance', () => {
    const perf = computeDepartmentPerformance(TEST_COMPLAINTS, DEFAULT_DEPARTMENTS);
    const waste = perf.find((d) => d.departmentId === 'dept-waste');
    expect(waste?.assignedCount).toBe(1);
    expect(waste?.resolvedCount).toBe(1);
    expect(waste?.resolutionRate).toBe(100);
  });

  it('computes People’s Voice survey analytics independently', () => {
    const analytics = computeSurveyAnalytics(TEST_SURVEYS);
    expect(analytics.totalResponses).toBe(2);
    expect(analytics.averageSatisfaction).toBe(4);
    expect(analytics.priorityCounts[0].count).toBe(2);
  });
});
