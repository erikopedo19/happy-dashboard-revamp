/** An initial app trial is never allowed to replace a paid, gifted or ended plan. */
export function welcomeTrial(existing: unknown[], userId: string, email: string, now: number) {
  if (existing.length > 0) return null;
  return {
    user_id: userId,
    email,
    subscribed: true,
    subscription_tier: "premium_trial",
    subscription_start: new Date(now).toISOString(),
    subscription_end: new Date(now + 10 * 60 * 1000).toISOString(),
    updated_at: new Date(now).toISOString(),
  };
}
