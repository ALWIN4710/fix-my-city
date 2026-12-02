import type {
  Complaint,
  ComplaintCategory,
  Department,
  SurveyResponse,
} from '../types/domain';

export interface AreaInsight {
  wardArea: string;
  total: number;
  resolved: number;
  active: number;
  resolutionRate: number;
  totalSupporters: number;
  topCategory: ComplaintCategory;
}

export interface DepartmentPerformance {
  departmentId: string;
  departmentName: string;
  assignedCount: number;
  resolvedCount: number;
  resolutionRate: number;
}

export interface SurveyAnalytics {
  totalResponses: number;
  averageSatisfaction: number;
  priorityCounts: Array<{ category: ComplaintCategory; count: number; percentage: number }>;
  areaCounts: Array<{ wardArea: string; count: number }>;
}

const ALL_CATEGORIES: ComplaintCategory[] = [
  'pothole_roads',
  'garbage_waste',
  'streetlight',
  'water_drainage',
  'encroachment_safety',
  'other',
];

export function computeAreaInsights(complaints: Complaint[]): AreaInsight[] {
  const byArea = new Map<string, Complaint[]>();

  for (const complaint of complaints) {
    if (complaint.status === 'rejected' || complaint.status === 'duplicate') continue;
    const list = byArea.get(complaint.wardArea) ?? [];
    list.push(complaint);
    byArea.set(complaint.wardArea, list);
  }

  const results: AreaInsight[] = [];

  for (const [wardArea, items] of byArea.entries()) {
    const total = items.length;
    const resolved = items.filter((c) => c.status === 'resolved').length;
    const active = total - resolved;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const totalSupporters = items.reduce((sum, c) => sum + c.supporterIds.length, 0);

    const catCount = new Map<ComplaintCategory, number>();
    for (const c of items) {
      catCount.set(c.category, (catCount.get(c.category) ?? 0) + 1);
    }

    let topCategory: ComplaintCategory = items[0].category;
    let bestCount = -1;
    for (const [cat, count] of catCount.entries()) {
      if (count > bestCount) {
        bestCount = count;
        topCategory = cat;
      }
    }

    results.push({
      wardArea,
      total,
      resolved,
      active,
      resolutionRate,
      totalSupporters,
      topCategory,
    });
  }

  return results.sort((a, b) => b.total - a.total || b.totalSupporters - a.totalSupporters);
}

export function computeDepartmentPerformance(
  complaints: Complaint[],
  departments: Department[]
): DepartmentPerformance[] {
  return departments.map((dept) => {
    const assigned = complaints.filter((c) => c.assignedDepartmentId === dept.id);
    const resolvedCount = assigned.filter((c) => c.status === 'resolved').length;
    const resolutionRate =
      assigned.length > 0 ? Math.round((resolvedCount / assigned.length) * 100) : 0;
    return {
      departmentId: dept.id,
      departmentName: dept.name,
      assignedCount: assigned.length,
      resolvedCount,
      resolutionRate,
    };
  });
}

export function computeSurveyAnalytics(surveys: SurveyResponse[]): SurveyAnalytics {
  const totalResponses = surveys.length;
  const averageSatisfaction =
    totalResponses > 0
      ? Number(
          (
            surveys.reduce((sum, s) => sum + s.satisfactionRating, 0) / totalResponses
          ).toFixed(1)
        )
      : 0;

  const priorityCounts = ALL_CATEGORIES.map((category) => {
    const count = surveys.filter((s) => s.topPriority === category).length;
    const percentage = totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0;
    return { category, count, percentage };
  }).sort((a, b) => b.count - a.count);

  const areaMap = new Map<string, number>();
  for (const s of surveys) {
    areaMap.set(s.wardArea, (areaMap.get(s.wardArea) ?? 0) + 1);
  }
  const areaCounts = Array.from(areaMap.entries())
    .map(([wardArea, count]) => ({ wardArea, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalResponses,
    averageSatisfaction,
    priorityCounts,
    areaCounts,
  };
}
