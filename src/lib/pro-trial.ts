/** Free accounts get Pro features for the first 10 minutes after they first open the app. One clock per account, not per feature. */
export const PRO_TRIAL_MS = 10 * 60 * 1000;

export const proTrialKey = (userId: string) => `pro-trial:app:${userId}`;

type TrialStore = Pick<Storage, "getItem" | "setItem">;

/** Returns when this account's trial started, starting it now if it never ran. */
export function startProTrial(store: TrialStore | null | undefined, userId: string, now: number = Date.now()): number {
  try {
    const stored = Number(store?.getItem(proTrialKey(userId)));
    if (Number.isFinite(stored) && stored > 0 && stored <= now) return stored;
    store?.setItem(proTrialKey(userId), String(now));
  } catch {
    /* storage blocked: the trial runs for this visit only */
  }
  return now;
}

export const proTrialRemaining = (startedAt: number, now: number) => Math.max(0, PRO_TRIAL_MS - (now - startedAt));
