import { emailLayout, emailHeading, emailButton, emailTheme } from "../_shared/email-design.ts";
/* eslint-disable */
declare const Deno: { env: { get(key: string): string | undefined } };

// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/brevo";
const SENDER_EMAIL = "hello@cutzioo.com";
const SENDER_NAME = "Cutzioo Team";
const APP_URL = "https://cutzioo.com";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function buildHtml(name: string, trialEnds: string) {
  return emailLayout(`${emailHeading('Your free month is ready.')}
    <p style="margin:0 0 16px;color:${emailTheme.muted};">Hi ${esc(name || 'there')},</p>
    <p style="margin:0 0 20px;color:${emailTheme.muted};">Welcome to Cutzioo. Our team has activated a complimentary month of Premium on your account. No credit card or commitment required.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:24px;">
      <tr><td style="padding:12px 0;border-bottom:1px solid ${emailTheme.border};color:${emailTheme.muted};">Plan</td><td align="right" style="padding:12px 0;border-bottom:1px solid ${emailTheme.border};font-weight:600;">Premium · Free for 30 days</td></tr>
      <tr><td style="padding:12px 0;border-bottom:1px solid ${emailTheme.border};color:${emailTheme.muted};">Trial ends</td><td align="right" style="padding:12px 0;border-bottom:1px solid ${emailTheme.border};font-weight:600;">${esc(trialEnds)}</td></tr>
    </table>
    ${emailButton('Open your dashboard', `${APP_URL}/admin`)}
    <p style="margin:24px 0 0;font-size:12px;color:${emailTheme.muted};">Questions? Just reply to this email. A human on our team will get back to you.</p>
  `, 'Your complimentary month of Cutzioo Premium is active.');
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY");

    // Identify caller
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userRes, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userRes?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userRes.user;
    const email = user.email;
    if (!email) {
      return new Response(JSON.stringify({ error: "No email on account" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Only send once
    const { data: prof } = await admin
      .from("profiles")
      .select("full_name, welcome_email_sent")
      .eq("id", user.id)
      .maybeSingle();

    if (prof?.welcome_email_sent) {
      return new Response(JSON.stringify({ ok: true, skipped: true }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 30);

    // Grant premium trial via subscribers table (upsert)
    await admin.from("subscribers").upsert(
      {
        user_id: user.id,
        email,
        subscribed: true,
        subscription_tier: "premium_trial",
        subscription_end: trialEnd.toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" }
    );

    // Send email via Brevo
    if (!LOVABLE_API_KEY || !BREVO_API_KEY) {
      console.error("Missing gateway credentials");
    } else {
      const html = buildHtml(
        (prof?.full_name || (user.user_metadata as any)?.full_name || "").split(" ")[0] || "there",
        trialEnd.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
      );
      const res = await fetch(`${GATEWAY_URL}/smtp/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: { name: SENDER_NAME, email: SENDER_EMAIL },
          to: [{ email }],
          subject: "🎁 Your free month of Cutzioo Premium is active",
          htmlContent: html,
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        console.error("Brevo send failed", res.status, txt);
      }
    }

    await admin.from("profiles").update({ welcome_email_sent: true }).eq("id", user.id);

    // --- Internal admin notification (not a user-facing feature) ---
    try {
      if (LOVABLE_API_KEY && BREVO_API_KEY) {
        const { count } = await admin
          .from("profiles")
          .select("id", { count: "exact", head: true });

        const method =
          (user.app_metadata as any)?.provider ||
          ((user.identities || [])[0] as any)?.provider ||
          "email";
        const created = new Date(user.created_at || new Date().toISOString());
        const when = created.toISOString().replace("T", " ").slice(0, 19) + " UTC";

        const rows: [string, string][] = [
          ["User #", String(count ?? "?")],
          ["Email", email],
          ["User ID", user.id],
          ["Signup method", String(method)],
          ["Date & time", when],
        ];

        const adminHtml = emailLayout(`${emailHeading('New account created')}
<p style="margin:0 0 16px;color:${emailTheme.muted};font-size:13px;">Cutzioo · Internal</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows.map(([k, v]) => `<tr><td style="padding:12px 0;vertical-align:top;width:32%;border-bottom:1px solid ${emailTheme.border};font-size:13px;color:${emailTheme.muted};">${esc(k)}</td><td style="padding:12px 0;border-bottom:1px solid ${emailTheme.border};font-size:14px;overflow-wrap:anywhere;">${esc(v)}</td></tr>`).join('')}</table>`, 'A new Cutzioo account was created.');

        const adminRes = await fetch(`${GATEWAY_URL}/smtp/email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": BREVO_API_KEY,
          },
          body: JSON.stringify({
            sender: { name: "Cutzioo Signups", email: SENDER_EMAIL },
            to: [{ email: "erikballiu19@gmail.com" }],
            subject: `New signup #${count ?? "?"} · ${email}`,
            htmlContent: adminHtml,
          }),
        });
        if (!adminRes.ok) console.error("Admin notify failed", adminRes.status, await adminRes.text());
      }
    } catch (notifyErr) {
      console.error("Admin notify error", notifyErr);
    }

    // Refresh any listeners
    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
