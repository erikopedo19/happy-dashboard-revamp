import { expect, test } from "bun:test";
import { PRO_TRIAL_MS, proTrialRemaining, startProTrial } from "./pro-trial.ts";

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};
const T0 = Date.parse("2026-12-05T09:00:00Z");

test("the free trial lasts exactly the first 10 minutes", () => {
  expect(PRO_TRIAL_MS).toBe(10 * 60 * 1000);
  expect(proTrialRemaining(T0, T0 + 9 * 60 * 1000)).toBe(60 * 1000);
  expect(proTrialRemaining(T0, T0 + 10 * 60 * 1000)).toBe(0);
  expect(proTrialRemaining(T0, T0 + 60 * 60 * 1000)).toBe(0);
});

test("the trial clock starts once per account and is shared by every Pro feature", () => {
  const store = memory();
  expect(startProTrial(store, "u1", T0)).toBe(T0);
  expect(startProTrial(store, "u1", T0 + 7 * 60 * 1000)).toBe(T0);
  expect(startProTrial(store, "u1", T0 + 20 * 60 * 1000)).toBe(T0);
  expect(startProTrial(store, "u2", T0 + 20 * 60 * 1000)).toBe(T0 + 20 * 60 * 1000);
});

test("blocked storage still gives a trial for the visit", () => {
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => {} };
  expect(startProTrial(broken, "u1", T0)).toBe(T0);
});
