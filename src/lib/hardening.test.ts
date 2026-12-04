import { describe, expect, it } from 'vitest';
import type { Complaint } from '../types/domain';
import { DEFAULT_DEPARTMENTS } from './departments';
import { computeAreaInsights } from './insights';
import { buildAreaInsightsCsv, buildComplaintsCsv, escapeCsvCell } from './reporting';
import {
  MAX_EVIDENCE_BYTES,
  MAX_VIDEO_BYTES,
  validateEvidenceFile,
  validateEvidenceVideo,
} from './validation';

const TEST_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    complaintCode: 'FMC-2026-0001',
    citizenId: 'u1',
    citizenName: 'Resident A',
    title: 'Pothole near junction',
    description: 'Road damage',
    category: 'pothole_roads',
    severity: 'high',
    status: 'resolved',
    contactPhone: '9842200000',
    latitude: 11.0183,
    longitude: 76.9674,
    address: 'Crosscut Road',
    wardArea: 'Gandhipuram',
    assignedDepartmentId: 'dept-roads',
    supporterIds: ['u1'],
    timeline: [],
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
];

describe('Phase 7 Security Validation & Reporting Exports', () => {
  it('validates allowed image types and maximum 5MB size', () => {
    expect(validateEvidenceFile({ type: 'image/jpeg', size: 1024 * 500 }).valid).toBe(true);
    expect(validateEvidenceFile({ type: 'image/png', size: 1024 }).valid).toBe(true);

    const badType = validateEvidenceFile({ type: 'application/pdf', size: 1024 });
    expect(badType.valid).toBe(false);

    const tooLarge = validateEvidenceFile({
      type: 'image/jpeg',
      size: MAX_EVIDENCE_BYTES + 1,
    });
    expect(tooLarge.valid).toBe(false);
  });

  it('validates allowed video types and maximum 25MB size', () => {
    expect(validateEvidenceVideo({ type: 'video/mp4', size: 1024 * 1024 }).valid).toBe(true);
    expect(validateEvidenceVideo({ type: 'video/webm', size: 1024 * 500 }).valid).toBe(true);

    expect(validateEvidenceVideo({ type: 'text/plain', size: 100 }).valid).toBe(false);
    expect(
      validateEvidenceVideo({ type: 'video/mp4', size: MAX_VIDEO_BYTES + 1 }).valid
    ).toBe(false);
  });

  it('escapes CSV cells and protects against formula injection', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('RS Puram, Coimbatore')).toBe('"RS Puram, Coimbatore"');
  });

  it('generates valid complaints and area insights CSV exports', () => {
    const complaintsCsv = buildComplaintsCsv(TEST_COMPLAINTS, DEFAULT_DEPARTMENTS);
    expect(complaintsCsv.split('\n').length).toBe(TEST_COMPLAINTS.length + 1);
    expect(complaintsCsv).toContain('FMC-2026-0001');

    const areaCsv = buildAreaInsightsCsv(computeAreaInsights(TEST_COMPLAINTS));
    expect(areaCsv).toContain('Ward / Area');
    expect(areaCsv).toContain('Gandhipuram');
  });
});
