import { requireSupabase, supabase } from '../lib/supabase';
import { generateComplaintCode } from '../lib/utils';
import type {
  AppNotification,
  Complaint,
  ComplaintStatus,
  CreateComplaintInput,
  Department,
  Language,
  UserProfile,
  UserRole,
} from '../types/domain';

const LANGUAGE_STORAGE_KEY = 'fmc_language_v1';

export const complaintService = {
  getLanguage(): Language {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'ta' ? 'ta' : 'en';
  },

  setLanguage(lang: Language): void {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  },

  async getDepartments(): Promise<Department[]> {
    const client = requireSupabase();
    const { data, error } = await client.from('departments').select('*').order('name');
    if (error) throw new Error(error.message);
    return (data ?? []).map((d) => ({
      id: d.id as string,
      code: d.code as string,
      name: d.name as string,
      nameTa: d.name_ta as string,
      contactEmail: (d.contact_email as string) ?? '',
    }));
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    if (!supabase) return null;
    const { data, error: authErr } = await supabase.auth.getUser();
    if (authErr || !data.user) return null;

    let { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    // Auto-heal missing profile row (e.g., user created before trigger was added)
    if (!profile && !error) {
      const meta = (data.user.user_metadata ?? {}) as Record<string, string | undefined>;
      const fallbackName =
        meta.full_name?.trim() ||
        data.user.email?.split('@')[0] ||
        'Citizen';

      const { data: created } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          full_name: fallbackName,
          email: data.user.email ?? '',
          phone: meta.phone?.trim() ?? null,
          role: 'citizen',
          preferred_language: meta.preferred_language === 'ta' ? 'ta' : 'en',
          ward_area: meta.ward_area?.trim() || 'RS Puram',
        })
        .select('*')
        .maybeSingle();
      profile = created;
    }

    if (error || !profile) return null;

    return {
      id: profile.id as string,
      fullName: profile.full_name as string,
      email: profile.email as string,
      phone: (profile.phone as string) ?? '',
      role: profile.role as UserRole,
      departmentId: (profile.department_id as string | null) ?? undefined,
      preferredLanguage: (profile.preferred_language as Language) ?? 'en',
      wardArea: (profile.ward_area as string) ?? 'RS Puram',
      createdAt: profile.created_at as string,
    };
  },

  async signIn(email: string, password: string): Promise<{ user: UserProfile | null; error?: string }> {
    try {
      const client = requireSupabase();
      const { error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { user: null, error: error.message };
      const user = await this.getCurrentUser();
      if (!user) {
        return {
          user: null,
          error:
            'Signed in to Auth, but your profile could not be loaded from public.profiles. Check that SQL migrations 001–003 were executed in Supabase.',
        };
      }
      return { user };
    } catch (err) {
      return { user: null, error: err instanceof Error ? err.message : 'Sign in failed.' };
    }
  },

  async registerCitizen(params: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    wardArea: string;
  }): Promise<{ user: UserProfile | null; error?: string; info?: string }> {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          phone: params.phone.trim(),
          ward_area: params.wardArea,
          preferred_language: this.getLanguage(),
        },
      },
    });

    if (error || !data.user) {
      return { user: null, error: error?.message ?? 'Account creation failed.' };
    }

    // If email confirmation is enabled, session is null until the user clicks their email link.
    // The 003_auto_profile_trigger.sql trigger still creates their profile row automatically.
    if (!data.session) {
      return {
        user: null,
        info: 'Account created! Please check your email inbox to confirm your email, then sign in.',
      };
    }

    // Ensure profile exists even if trigger wasn't run yet when session is active
    await client.from('profiles').upsert({
      id: data.user.id,
      full_name: params.fullName.trim(),
      email: params.email.trim(),
      phone: params.phone.trim(),
      role: 'citizen',
      preferred_language: this.getLanguage(),
      ward_area: params.wardArea,
    });

    return { user: await this.getCurrentUser() };
  },

  async signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async getComplaints(): Promise<Complaint[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('complaints')
      .select('*, profiles:citizen_id(full_name), complaint_timeline(*), complaint_votes(user_id)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => {
      const profileRel = row.profiles as { full_name?: string } | null;
      const timelineRows = (row.complaint_timeline as Array<Record<string, unknown>> | null) ?? [];
      const voteRows = (row.complaint_votes as Array<{ user_id: string }> | null) ?? [];
      return {
        id: row.id as string,
        complaintCode: row.complaint_code as string,
        citizenId: row.citizen_id as string,
        citizenName: profileRel?.full_name ?? 'Citizen',
        title: row.title as string,
        description: row.description as string,
        category: row.category as Complaint['category'],
        severity: row.severity as Complaint['severity'],
        status: row.status as ComplaintStatus,
        contactPhone: (row.contact_phone as string) ?? '',
        contactEmail: (row.contact_email as string | null) ?? undefined,
        latitude: row.latitude as number,
        longitude: row.longitude as number,
        address: row.address as string,
        wardArea: row.ward_area as string,
        beforeImageUrl: (row.before_image_url as string | null) ?? undefined,
        afterImageUrl: (row.after_image_url as string | null) ?? undefined,
        beforeVideoUrl: (row.before_video_url as string | null) ?? undefined,
        afterVideoUrl: (row.after_video_url as string | null) ?? undefined,
        assignedDepartmentId: (row.assigned_department_id as string | null) ?? undefined,
        supporterIds: voteRows.map((v) => v.user_id),
        citizenRating: (row.citizen_rating as number | null) ?? undefined,
        citizenFeedback: (row.citizen_feedback as string | null) ?? undefined,
        reopenReason: (row.reopen_reason as string | null) ?? undefined,
        timeline: timelineRows
          .map((t) => ({
            id: t.id as string,
            complaintId: t.complaint_id as string,
            actorName: t.actor_name as string,
            actorRole: t.actor_role as UserRole,
            status: t.status as ComplaintStatus,
            note: t.note as string,
            evidenceImageUrl: (t.evidence_image_url as string | null) ?? undefined,
            createdAt: t.created_at as string,
          }))
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    });
  },

  async createComplaint(input: CreateComplaintInput, author: UserProfile): Promise<Complaint> {
    const client = requireSupabase();
    const existing = await this.getComplaints();
    const code = generateComplaintCode(existing.map((c) => c.complaintCode));

    const { data: inserted, error } = await client
      .from('complaints')
      .insert({
        complaint_code: code,
        citizen_id: author.id,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        severity: input.severity,
        status: 'submitted',
        contact_phone: input.contactPhone.trim(),
        contact_email: input.contactEmail?.trim() || null,
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address.trim(),
        ward_area: input.wardArea,
        before_image_url: input.beforeImageUrl ?? null,
        before_video_url: input.beforeVideoUrl ?? null,
      })
      .select('*')
      .single();

    if (error || !inserted) {
      throw new Error(error?.message ?? 'Failed to register complaint.');
    }

    await Promise.all([
      client.from('complaint_timeline').insert({
        complaint_id: inserted.id,
        actor_id: author.id,
        actor_name: author.fullName,
        actor_role: author.role,
        status: 'submitted',
        note: 'Complaint registered with Problem Passport ID.',
      }),
      client.from('complaint_votes').insert({
        complaint_id: inserted.id,
        user_id: author.id,
      }),
      client.from('notifications').insert({
        user_id: author.id,
        complaint_id: inserted.id,
        title: `Complaint Registered: ${code}`,
        message: `Your report "${input.title.trim()}" has been assigned Problem Passport ${code}.`,
      }),
    ]);

    void this.dispatchRemoteNotification({
      userId: author.id,
      complaintCode: code,
      title: `Complaint Registered: ${code}`,
      message: `Your report "${input.title.trim()}" has been registered in FIX MY CITY.`,
    });

    const refreshed = await this.getComplaints();
    const found = refreshed.find((c) => c.id === inserted.id);
    if (!found) {
      throw new Error('Complaint was saved but could not be reloaded.');
    }
    return found;
  },

  async updateComplaintWorkflow(params: {
    complaintId: string;
    actor: UserProfile;
    status: ComplaintStatus;
    note: string;
    assignedDepartmentId?: string;
    duplicateOfCode?: string;
    afterImageUrl?: string;
    afterVideoUrl?: string;
  }): Promise<Complaint[]> {
    const client = requireSupabase();
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = {
      status: params.status,
      updated_at: now,
    };
    if (params.assignedDepartmentId !== undefined) {
      updatePayload.assigned_department_id = params.assignedDepartmentId || null;
    }
    if (params.afterImageUrl) {
      updatePayload.after_image_url = params.afterImageUrl;
    }
    if (params.afterVideoUrl) {
      updatePayload.after_video_url = params.afterVideoUrl;
    }
    if (params.status === 'verified') updatePayload.verified_at = now;
    if (params.status === 'resolved') updatePayload.resolved_at = now;

    const { error: updateErr } = await client
      .from('complaints')
      .update(updatePayload)
      .eq('id', params.complaintId);
    if (updateErr) throw new Error(updateErr.message);

    const { error: timelineErr } = await client.from('complaint_timeline').insert({
      complaint_id: params.complaintId,
      actor_id: params.actor.id,
      actor_name: params.actor.fullName,
      actor_role: params.actor.role,
      status: params.status,
      note: params.note,
      evidence_image_url: params.afterImageUrl ?? null,
    });
    if (timelineErr) throw new Error(timelineErr.message);

    const { data: targetRow } = await client
      .from('complaints')
      .select('citizen_id, complaint_code')
      .eq('id', params.complaintId)
      .maybeSingle();

    if (targetRow) {
      const code = targetRow.complaint_code as string;
      const citizenId = targetRow.citizen_id as string;
      const title = `Status Updated (${code})`;
      const message = `${params.actor.fullName} updated status to ${params.status.replace('_', ' ')}: ${params.note}`;

      await client.from('notifications').insert({
        user_id: citizenId,
        complaint_id: params.complaintId,
        title,
        message,
      });

      void this.dispatchRemoteNotification({
        userId: citizenId,
        complaintCode: code,
        title,
        message,
      });
    }

    return this.getComplaints();
  },

  async submitCitizenFeedback(params: {
    complaintId: string;
    rating: number;
    feedback: string;
  }): Promise<Complaint[]> {
    const client = requireSupabase();
    const { error } = await client
      .from('complaints')
      .update({
        citizen_rating: params.rating,
        citizen_feedback: params.feedback,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.complaintId);

    if (error) throw new Error(error.message);
    return this.getComplaints();
  },

  async toggleSupport(complaintId: string, userId: string): Promise<Complaint[]> {
    const client = requireSupabase();
    const { data: existing } = await client
      .from('complaint_votes')
      .select('*')
      .eq('complaint_id', complaintId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) {
      await client
        .from('complaint_votes')
        .delete()
        .eq('complaint_id', complaintId)
        .eq('user_id', userId);
    } else {
      await client.from('complaint_votes').insert({ complaint_id: complaintId, user_id: userId });
    }
    return this.getComplaints();
  },

  async getSavedComplaintIds(userId: string): Promise<string[]> {
    const client = requireSupabase();
    const { data } = await client
      .from('saved_complaints')
      .select('complaint_id')
      .eq('user_id', userId);
    return (data ?? []).map((row) => row.complaint_id as string);
  },

  async toggleSavedComplaint(complaintId: string, userId: string): Promise<string[]> {
    const client = requireSupabase();
    const { data: existing } = await client
      .from('saved_complaints')
      .select('*')
      .eq('complaint_id', complaintId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) {
      await client
        .from('saved_complaints')
        .delete()
        .eq('complaint_id', complaintId)
        .eq('user_id', userId);
    } else {
      await client.from('saved_complaints').insert({ complaint_id: complaintId, user_id: userId });
    }
    return this.getSavedComplaintIds(userId);
  },

  async getNotifications(userId: string): Promise<AppNotification[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('notifications')
      .select('*, complaints:complaint_id(complaint_code)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Unable to load notifications: ${error.message}`);
    }

    return (data ?? []).map((n) => {
      const compRel = n.complaints as { complaint_code?: string } | null;
      return {
        id: n.id as string,
        userId: n.user_id as string,
        complaintId: (n.complaint_id as string | null) ?? undefined,
        complaintCode: compRel?.complaint_code ?? undefined,
        title: n.title as string,
        message: n.message as string,
        isRead: n.is_read as boolean,
        createdAt: n.created_at as string,
      };
    });
  },

  async markAllNotificationsRead(userId: string): Promise<AppNotification[]> {
    const client = requireSupabase();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);
    if (error) {
      throw new Error(`Unable to update notifications: ${error.message}`);
    }
    return this.getNotifications(userId);
  },

  async dispatchRemoteNotification(params: {
    userId: string;
    complaintCode: string;
    title: string;
    message: string;
  }): Promise<void> {
    if (!supabase) return;
    try {
      await supabase.functions.invoke('send-notification', { body: params });
    } catch {
      // Non-blocking: email/WhatsApp dispatch failures do not block workflow state
    }
  },
};
