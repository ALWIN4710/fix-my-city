export type UserRole = 'citizen' | 'admin' | 'department';
export type Language = 'en' | 'ta';

export type ComplaintCategory =
  | 'pothole_roads'
  | 'garbage_waste'
  | 'streetlight'
  | 'water_drainage'
  | 'encroachment_safety'
  | 'other';

export type ComplaintSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ComplaintStatus =
  | 'submitted'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected'
  | 'duplicate'
  | 'reopened';

export type AppView =
  | 'home'
  | 'dashboard'
  | 'report'
  | 'map'
  | 'passport'
  | 'insights'
  | 'how_it_works'
  | 'about'
  | 'admin';

export interface Department {
  id: string;
  code: string;
  name: string;
  nameTa: string;
  contactEmail: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId?: string;
  preferredLanguage: Language;
  wardArea: string;
  createdAt: string;
}

export interface TimelineEntry {
  id: string;
  complaintId: string;
  actorName: string;
  actorRole: UserRole;
  status: ComplaintStatus;
  note: string;
  evidenceImageUrl?: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  complaintCode: string;
  citizenId: string;
  citizenName: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  status: ComplaintStatus;
  contactPhone: string;
  contactEmail?: string;
  latitude: number;
  longitude: number;
  address: string;
  wardArea: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  beforeVideoUrl?: string;
  afterVideoUrl?: string;
  assignedDepartmentId?: string;
  duplicateOfCode?: string;
  supporterIds: string[];
  citizenRating?: number;
  citizenFeedback?: string;
  reopenReason?: string;
  timeline: TimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  complaintId?: string;
  complaintCode?: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface CreateComplaintInput {
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  contactPhone: string;
  contactEmail?: string;
  latitude: number;
  longitude: number;
  address: string;
  wardArea: string;
  beforeImageUrl?: string;
  beforeVideoUrl?: string;
}

export type NotificationChannel = 'in_app' | 'email' | 'whatsapp';

export interface SurveyResponse {
  id: string;
  respondentName: string;
  wardArea: string;
  topPriority: ComplaintCategory;
  satisfactionRating: number;
  preferredChannel: NotificationChannel;
  comment?: string;
  createdAt: string;
}

export interface CreateSurveyInput {
  respondentName: string;
  wardArea: string;
  topPriority: ComplaintCategory;
  satisfactionRating: number;
  preferredChannel: NotificationChannel;
  comment?: string;
}

export interface NotificationPreferences {
  userId: string;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  updatedAt: string;
}
