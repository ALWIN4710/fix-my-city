import { requireSupabase } from '../lib/supabase';
import type {
  CreateSurveyInput,
  NotificationPreferences,
  SurveyResponse,
} from '../types/domain';

export const surveyService = {
  async getSurveys(): Promise<SurveyResponse[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('public_surveys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: row.id as string,
      respondentName: row.respondent_name as string,
      wardArea: row.ward_area as string,
      topPriority: row.top_priority as SurveyResponse['topPriority'],
      satisfactionRating: row.satisfaction_rating as number,
      preferredChannel: row.preferred_channel as SurveyResponse['preferredChannel'],
      comment: (row.comment as string | null) ?? undefined,
      createdAt: row.created_at as string,
    }));
  },

  async submitSurvey(input: CreateSurveyInput, userId: string): Promise<SurveyResponse[]> {
    const client = requireSupabase();
    const { error } = await client.from('public_surveys').insert({
      user_id: userId,
      respondent_name: input.respondentName.trim() || 'Coimbatore Resident',
      ward_area: input.wardArea,
      top_priority: input.topPriority,
      satisfaction_rating: input.satisfactionRating,
      preferred_channel: input.preferredChannel,
      comment: input.comment?.trim() || null,
    });

    if (error) throw new Error(error.message);
    return this.getSurveys();
  },

  async getNotificationPreferences(
    userId: string,
    defaultPhone = ''
  ): Promise<NotificationPreferences> {
    const client = requireSupabase();
    const { data } = await client
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (data) {
      return {
        userId: data.user_id as string,
        emailEnabled: Boolean(data.email_enabled),
        whatsappEnabled: Boolean(data.whatsapp_enabled),
        whatsappNumber: (data.whatsapp_number as string | null) ?? defaultPhone,
        updatedAt: data.updated_at as string,
      };
    }

    return {
      userId,
      emailEnabled: true,
      whatsappEnabled: false,
      whatsappNumber: defaultPhone,
      updatedAt: new Date().toISOString(),
    };
  },

  async saveNotificationPreferences(
    prefs: NotificationPreferences
  ): Promise<NotificationPreferences> {
    const client = requireSupabase();
    const next: NotificationPreferences = {
      ...prefs,
      updatedAt: new Date().toISOString(),
    };

    const { error } = await client.from('notification_preferences').upsert({
      user_id: next.userId,
      email_enabled: next.emailEnabled,
      whatsapp_enabled: next.whatsappEnabled,
      whatsapp_number: next.whatsappNumber || null,
      updated_at: next.updatedAt,
    });

    if (error) throw new Error(error.message);
    return next;
  },
};
