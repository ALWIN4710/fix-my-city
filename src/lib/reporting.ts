import type { AreaInsight } from './insights';
import type { Complaint, Department } from '../types/domain';

/**
 * Escapes CSV cells safely and guards against spreadsheet formula injection.
 */
export function escapeCsvCell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '""';
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildComplaintsCsv(
  complaints: Complaint[],
  departments: Department[]
): string {
  const deptMap = new Map(departments.map((d) => [d.id, d.name]));
  const headers = [
    'Passport ID',
    'Title',
    'Category',
    'Severity',
    'Status',
    'Ward / Area',
    'Address',
    'Assigned Department',
    'Supporters',
    'Citizen Rating',
    'Created At',
    'Updated At',
  ];

  const rows = complaints.map((c) => [
    c.complaintCode,
    c.title,
    c.category,
    c.severity,
    c.status,
    c.wardArea,
    c.address,
    c.assignedDepartmentId ? deptMap.get(c.assignedDepartmentId) ?? c.assignedDepartmentId : 'Unassigned',
    c.supporterIds.length,
    c.citizenRating ?? '',
    c.createdAt,
    c.updatedAt,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}

export function buildAreaInsightsCsv(areas: AreaInsight[]): string {
  const headers = [
    'Ward / Area',
    'Total Complaints',
    'Resolved',
    'Active',
    'Resolution Rate (%)',
    'Top Category',
    'Total Supporters',
  ];

  const rows = areas.map((a) => [
    a.wardArea,
    a.total,
    a.resolved,
    a.active,
    a.resolutionRate,
    a.topCategory,
    a.totalSupporters,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
