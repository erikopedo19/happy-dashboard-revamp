import { emailLayout, emailHeading, emailButton, emailTheme, escapeEmail } from "../email-design.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';
import { BillingSubscription, subscriptionFields, cancellationKey, renewalResetFields, cancelMode } from './logic.ts';
import { shouldApplySubscription } from './purchase.ts';
export const adminClient = () => createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false } });
export async function stripeRequest(path: string, body?: URLSearchParams, idempotencyKey?: string, method?: 'DELETE') {
  const key = Deno.env.get('STRIPE_SECRET_KEY');
  if (!key) throw new Error('payment_config_missing');
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method: method ?? (body ? 'POST' : 'GET'),
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': '2024-06-20', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) }, body,
  });
  const data = await response.json();
  if (!response.ok) {
    console.error('Stripe request failed', response.status, data.error?.code ?? data.error?.type);
    throw new Error('payment_provider_unavailable');
  }
  return data;
}
export async function sendBillingEmail(admin: ReturnType<typeof adminClient>, userId: string, email: string, key: string, kind: string, end: string | null, amount?: number | null, currency = 'EUR') {
  const { data: claimed, error } = await admin.rpc('claim_billing_email', { p_key: key, p_user_id: userId, p_kind: kind });
  if (error) throw error;
  if (!claimed) return;
  try {
    const brevo = Deno.env.get('BREVO_API_KEY');
    const gateway = Deno.env.get('LOVABLE_API_KEY');
    if (!brevo || !gateway) throw new Error('email_config_missing');
    const date = end ? new Date(end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null;
    const subject = kind === 'renewal' ? 'Your Cutzioo Pro renewal is confirmed' : kind === 'resumed' ? 'Cutzioo Pro auto-renewal is back on' : kind === 'ended' ? 'Your Cutzioo Pro subscription has ended' : 'Your Cutzioo Pro cancellation is confirmed';
    const detail = kind === 'renewal'
      ? `Your payment${amount != null ? ` of ${new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount)}` : ''} is confirmed.${date ? ` Pro access is available until ${date}.` : ''}`
      : kind === 'resumed' ? `Auto-renewal is enabled.${date ? ` Your next renewal date is ${date}.` : ''}`
      : kind === 'ended' ? 'Your subscription has ended and your account is now on the free plan. Your saved data is kept.'
      : `Auto-renewal is off. You will not be charged for another subscription period.${date ? ` Your Pro access continues until ${date}.` : ''} Your saved data is kept.`;
    const response = await fetch('https://connector-gateway.lovable.dev/brevo/smtp/email', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Connection-Api-Key': brevo, Authorization: `Bearer ${gateway}` },
      body: JSON.stringify({ sender: { email: 'hello@cutzioo.com', name: 'Cutzioo' }, to: [{ email }], subject,
        htmlContent: emailLayout(`${emailHeading(subject)}<p style="margin:0 0 24px;color:${emailTheme.muted};">${escapeEmail(detail)}</p>${emailButton('Manage your membership', 'https://cutzioo.com/settings')}`, detail),
        textContent: `${subject}\n\n${detail}\n\nManage your membership: https://cutzioo.com/settings`,
        headers: { 'idempotencyKey': key },
      }),
    });
    await response.text();
    if (!response.ok) throw new Error('confirmation_email_failed');
    const { error: sentError } = await admin.from('billing_email_deliveries').update({ status: 'sent', sent_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('delivery_key', key);
    if (sentError) throw sentError;
  } catch (error) {
    await admin.from('billing_email_deliveries').update({ status: 'pending', updated_at: new Date().toISOString() }).eq('delivery_key', key);
    throw error;
  }
}
export async function syncSubscription(admin: ReturnType<typeof adminClient>, userId: string, email: string, sub: BillingSubscription) {
  const { data: old, error: lookupError } = await admin.from('subscribers').select('subscription_end, stripe_subscription_id, cancel_at_period_end').eq('user_id', userId).maybeSingle();
  if (lookupError) throw lookupError;
  const fields = subscriptionFields(sub, old?.subscription_end);
  if (!shouldApplySubscription(old?.stripe_subscription_id, sub)) return { ...fields, applied: false };
  const renewed = fields.subscribed && sub.status === 'active' && fields.subscription_end !== old?.subscription_end;
  const { error } = await admin.from('subscribers').upsert({ user_id: userId, email, ...fields, updated_at: new Date().toISOString(), ...(sub.status === 'active' ? { payment_failed_at: null } : {}), ...renewalResetFields(renewed) }, { onConflict: 'user_id' });
  if (error) throw error;
  return { ...fields, applied: true };
}
export async function cancellationEmail(admin: ReturnType<typeof adminClient>, userId: string, email: string, sub: BillingSubscription, end: string | null) {
  if (sub.cancel_at_period_end) await sendBillingEmail(admin, userId, email, cancellationKey(sub), 'cancelled', end);
  if (sub.status === 'canceled') await sendBillingEmail(admin, userId, email, `ended:${sub.id}`, 'ended', end);
}
export async function findSubscriptions(customer: string) {
  const subscriptions: BillingSubscription[] = [];
  let cursor: string | undefined;
  for (;;) {
    const query = new URLSearchParams({ customer, status: 'all', limit: '100' });
    if (cursor) query.set('starting_after', cursor);
    const result = await stripeRequest(`/subscriptions?${query}`);
    const page = (result.data ?? []) as BillingSubscription[];
    subscriptions.push(...page);
    if (!result.has_more || !page.length) break;
    cursor = page[page.length - 1]?.id;
    if (!cursor) break;
  }
  return subscriptions;
}
export function newestSubscription(subs: BillingSubscription[]) {
  return [...subs].filter(s => cancelMode(s.status) !== null || s.status === 'canceled').sort((a,b) => {
    const live = (s: BillingSubscription) => cancelMode(s.status) !== null ? 1 : 0;
    return live(b)-live(a) || (b.created ?? 0)-(a.created ?? 0);
  })[0] ?? null;
}
