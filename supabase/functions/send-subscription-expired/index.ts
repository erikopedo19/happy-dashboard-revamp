import { emailLayout, emailHeading, emailButton, emailTheme } from "../_shared/email-design.ts";
/* eslint-disable */
declare const Deno: { env: { get(key: string): string | undefined } };

// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";
import { planIsReallyEnding, REALLY_ENDING_FILTER } from "../_shared/billing/logic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/brevo";
const SENDER_EMAIL = "hello@cutzioo.com";
const SENDER_NAME = "Cutzioo";
const APP_URL = "https://cutzioo.com";
const REMIND_DAYS_AHEAD = 3;

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function html(name: string, endedOn: string) {
  return emailLayout(`${emailHeading('Your Pro plan has ended.')}
    <p style="margin:0 0 16px;color:${emailTheme.muted};">Hi ${esc(name || 'there')},</p>
    <p style="margin:0 0 16px;color:${emailTheme.muted};">Your Cutzioo Pro plan ended on <strong>${esc(endedOn)}</strong>. Your account is still here. It's just back on the free plan, so Pro features like unlimited bookings, teams and analytics are paused.</p>
    <p style="margin:0 0 24px;color:${emailTheme.muted};">Renewing takes less than a minute and everything picks up right where you left off.</p>
    ${emailButton('Renew Cutzioo Pro', `${APP_URL}/pricing`)}
    <p style="margin:24px 0 0;font-size:12px;color:${emailTheme.muted};">Questions? Just reply to this email.</p>
  `, `Your Cutzioo Pro plan ended on ${endedOn}.`);
}

function soonHtml(name: string, endsOn: string, daysLeft: number) {
  const when = daysLeft <= 1 ? 'tomorrow' : `in ${daysLeft} days`;
  return emailLayout(`${emailHeading(`Your Pro plan ends ${when}.`)}
    <p style="margin:0 0 16px;color:${emailTheme.muted};">Hi ${esc(name || 'there')},</p>
    <p style="margin:0 0 24px;color:${emailTheme.muted};">Just a heads-up: your Cutzioo Pro membership ends on <strong>${esc(endsOn)}</strong>. Renew now and there'll be no gap: unlimited bookings, your team and your map listing stay exactly as they are.</p>
    ${emailButton('Renew Cutzioo Pro', `${APP_URL}/pricing`)}
    <p style="margin:24px 0 0;font-size:12px;color:${emailTheme.muted};">Questions? Just reply to this email.</p>
  `, `Your Cutzioo Pro membership ends on ${endsOn}.`);
}

async function sendEmail(
  supabase: SupabaseClient,
  row: { id: number; user_id: string; email: string | null; subscription_end: string },
  claimColumn: string,
  claimSet: Record<string, unknown>,
  subject: string,
  htmlBody: (name: string, dateStr: string) => string,
  brevoKey: string,
): Promise<boolean> {
  if (!row.email) return false;

  // Claim the row first so a retry can never double-send.
  const { data: claimed } = await supabase
    .from("subscribers")
    .update({ ...claimSet, [claimColumn]: new Date().toISOString() })
    .eq("id", row.id)
    .is(claimColumn, null)
    .select("id");
  if (!claimed || claimed.length === 0) return false;

  const { data: profile } = await supabase
    .from("profiles").select("full_name").eq("id", row.user_id).maybeSingle();

  const dateStr = new Date(row.subscription_end).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });

  try {
    const res = await fetch(`${GATEWAY_URL}/smtp/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Connection-Api-Key": brevoKey, ...(Deno.env.get("LOVABLE_API_KEY") ? { Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}` } : {}) },
      body: JSON.stringify({
        sender: { email: SENDER_EMAIL, name: SENDER_NAME },
        to: [{ email: row.email }],
        subject,
        htmlContent: htmlBody(profile?.full_name ?? "", dateStr),
      }),
    });
    if (res.ok) return true;
  } catch { /* fallthrough */ }
  // Release the claim so it can be retried next run.
  await supabase.from("subscribers").update({ [claimColumn]: null }).eq("id", row.id);
  return false;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!BREVO_API_KEY || !supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "missing_config" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const now = new Date().toISOString();

  // Pass 1: subscriptions that ended and were never notified
  const { data: expired, error } = await supabase
    .from("subscribers")
    .select("id, user_id, email, subscription_end, stripe_subscription_id, cancel_at_period_end, auto_renew")
    .lt("subscription_end", now)
    .is("expiration_email_sent_at", null)
    .or(REALLY_ENDING_FILTER)
    .limit(50);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let expiredSent = 0;
  // Auto-renewing Stripe plans are kept in sync by Stripe itself; never mark them expired here.
  for (const row of (expired ?? []).filter(planIsReallyEnding)) {
    const ok = await sendEmail(
      supabase, row,
      "expiration_email_sent_at",
      { subscribed: false },
      "Your Cutzioo subscription has expired",
      html,
      BREVO_API_KEY,
    );
    if (ok) expiredSent++;
  }

  // Pass 2: subscriptions expiring soon that were never reminded
  const soon = new Date(Date.now() + REMIND_DAYS_AHEAD * 24 * 60 * 60 * 1000).toISOString();
  const { data: upcoming, error: upcomingErr } = await supabase
    .from("subscribers")
    .select("id, user_id, email, subscription_end, stripe_subscription_id, cancel_at_period_end, auto_renew")
    .eq("subscribed", true)
    .gt("subscription_end", now)
    .lt("subscription_end", soon)
    .is("expiry_reminder_sent_at", null)
    .or(REALLY_ENDING_FILTER)
    .limit(50);

  if (upcomingErr) {
    return new Response(JSON.stringify({ error: upcomingErr.message, hint: "apply the expiry_reminder_sent_at migration" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let reminderSent = 0;
  for (const row of (upcoming ?? []).filter(planIsReallyEnding)) {
    const daysLeft = Math.max(1, Math.ceil((new Date(row.subscription_end).getTime() - Date.now()) / 86400000));
    const ok = await sendEmail(
      supabase, row,
      "expiry_reminder_sent_at",
      {},
      daysLeft <= 1 ? "Your Cutzioo Pro expires tomorrow" : `Your Cutzioo Pro expires in ${daysLeft} days`,
      (name, dateStr) => soonHtml(name, dateStr, daysLeft),
      BREVO_API_KEY,
    );
    if (ok) reminderSent++;
  }

  return new Response(JSON.stringify({ success: true, expired_sent: expiredSent, reminders_sent: reminderSent }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
