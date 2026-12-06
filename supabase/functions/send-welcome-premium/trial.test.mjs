import { expect, test } from "bun:test";
import { welcomeTrial } from "./trial.ts";
const now = Date.parse("2026-12-06T09:00:00Z");
test("a new account gets exactly its first 10 minutes, not a free month", () => {
  const trial = welcomeTrial([], "test", "test@example.invalid", now);
  expect(trial.subscription_start).toBe("2026-12-06T09:00:00.000Z");
  expect(trial.subscription_end).toBe("2026-12-06T09:10:00.000Z");
});
test("an initial trial never overwrites a paid, gifted, cancelled or previously expired trial plan", () => {
  for (const row of [{ stripe_subscription_id: "sub_paid", subscribed: true }, { subscribed: true, subscription_tier: "gift" }, { subscribed: false }, { subscription_tier: "premium_trial", subscription_end: "2026-12-05T09:10:00Z" }]) {
    expect(welcomeTrial([row], "test", "test@example.invalid", now)).toBeNull();
  }
});
