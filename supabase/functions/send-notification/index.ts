// Supabase Edge Function: Consent-based Email & WhatsApp Notification Dispatcher
// Deploy with: supabase functions deploy send-notification
// Configure optional secrets: RESEND_API_KEY, RESEND_FROM_EMAIL, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface NotificationPayload {
  userId: string;
  complaintCode: string;
  title: string;
  message: string;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const payload = (await req.json()) as NotificationPayload;
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Missing Supabase server credentials' }), {
        status: 500,
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const [{ data: profile }, { data: prefs }] = await Promise.all([
      adminClient
        .from('profiles')
        .select('email, phone, full_name')
        .eq('id', payload.userId)
        .maybeSingle(),
      adminClient
        .from('notification_preferences')
        .select('email_enabled, whatsapp_enabled, whatsapp_number')
        .eq('user_id', payload.userId)
        .maybeSingle(),
    ]);

    const dispatched: string[] = [];

    // 1. Email dispatch via Resend when consented & configured
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') ?? 'FIX MY CITY <alerts@fixmycity.in>';
    if (resendKey && profile?.email && (prefs?.email_enabled ?? true)) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [profile.email],
          subject: `[FIX MY CITY] ${payload.complaintCode}: ${payload.title}`,
          text: `Hello ${profile.full_name ?? 'Citizen'},\n\n${payload.message}\n\nProblem Passport: ${payload.complaintCode}`,
        }),
      });
      if (res.ok) dispatched.push('email');
    }

    // 2. WhatsApp dispatch via Meta Cloud API when explicitly opted in & configured
    const waToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
    const waPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
    const recipientPhone = (prefs?.whatsapp_number || profile?.phone || '').replace(/[^\d]/g, '');

    if (waToken && waPhoneId && prefs?.whatsapp_enabled && recipientPhone) {
      const waRes = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipientPhone,
          type: 'text',
          text: {
            body: `FIX MY CITY (${payload.complaintCode}): ${payload.title} — ${payload.message}`,
          },
        }),
      });
      if (waRes.ok) dispatched.push('whatsapp');
    }

    return new Response(JSON.stringify({ ok: true, dispatched }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }),
      { status: 500 }
    );
  }
});
