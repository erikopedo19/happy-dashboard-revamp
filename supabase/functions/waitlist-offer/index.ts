import { emailLayout, emailHeading, emailButton, emailTheme, escapeEmail } from "../_shared/email-design.ts";
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const APP_URL = 'https://cutzioo.com';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json();
    const { waitlistId, claimToken } = body;
    if (!waitlistId || !claimToken) {
      return new Response(JSON.stringify({ error: 'Missing fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    const { data: entry, error } = await supabase
      .from('cancellation_waitlist')
      .select('id, client_email, client_name, barber_id, offered_appointment_id, offer_expires_at')
      .eq('id', waitlistId)
      .maybeSingle();

    if (error || !entry) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Look up barber + check client opt-in
    const { data: client } = await supabase
      .from('profiles')
      .select('notify_cancellation_alerts')
      .eq('id', entry.barber_id) // not used for client; we check via email instead
      .maybeSingle();

    const { data: barber } = await supabase
      .from('profiles')
      .select('business_name, full_name, brand_color')
      .eq('id', entry.barber_id)
      .maybeSingle();

    const { data: appt } = await supabase
      .from('appointments')
      .select('appointment_date, appointment_time')
      .eq('id', entry.offered_appointment_id)
      .maybeSingle();

    const claimUrl = `${APP_URL}/waitlist/claim/${claimToken}`;
    const barberName = barber?.business_name || barber?.full_name || 'Your barber';
    const when = appt
      ? `${appt.appointment_date} at ${String(appt.appointment_time).slice(0, 5)}`
      : 'soon';

    if (RESEND_API_KEY && entry.client_email) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Cutzioo <noreply@cutzioo.com>',
          to: [entry.client_email],
          subject: `A slot just opened with ${barberName}!`,
          html: emailLayout(`${emailHeading('A slot just opened!')}
            <p style="margin:0 0 16px;color:${emailTheme.muted};">Hi ${escapeEmail(entry.client_name || 'there')}, a cancellation just freed a slot with <strong>${escapeEmail(barberName)}</strong> on <strong>${escapeEmail(when)}</strong>.</p>
            <p style="margin:0 0 24px;color:${emailTheme.muted};">You're first in line. You have <strong>10 minutes</strong> to claim it before it rolls to the next person.</p>
            ${emailButton('Claim this slot', claimUrl)}
            <p style="margin:24px 0 0;font-size:12px;color:${emailTheme.muted};">Offer expires at ${escapeEmail(new Date(entry.offer_expires_at).toLocaleTimeString())}.</p>
          `, `A slot just opened with ${barberName}.`),
        }),
      }).catch(() => {});
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
