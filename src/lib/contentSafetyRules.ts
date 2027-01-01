// Rules for reporting content and hiding accounts. Kept free of imports so they can be tested alone.

export const REPORT_REASONS = [
  { key: "spam", label: "Spam or advertising" },
  { key: "inappropriate", label: "Sexual, violent or offensive" },
  { key: "harassment", label: "Harassment or hate" },
  { key: "misleading", label: "Fake or misleading" },
  { key: "other", label: "Something else" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["key"];
export type ReportType = "story" | "listing" | "event" | "review" | "profile";

export const REPORT_DETAILS_MAX = 1000;

export type ReportInput = {
  type: ReportType;
  id: string;
  authorId?: string | null;
  reason: ReportReason;
  details?: string;
  reporterId?: string | null;
};

/** The row saved for a report. Throws when the report has no reason or no target. */
export function buildReport(input: ReportInput) {
  if (!input.id) throw new Error("Nothing to report");
  if (!REPORT_REASONS.some((r) => r.key === input.reason)) throw new Error("Choose a reason");
  const details = (input.details ?? "").trim().slice(0, REPORT_DETAILS_MAX);
  return {
    content_type: input.type,
    content_id: String(input.id),
    author_id: input.authorId ?? null,
    reason: input.reason,
    details: details || null,
    reporter_id: input.reporterId ?? null,
  };
}

/** A person can hide any account except their own. */
export function canHide(viewerId: string | null | undefined, authorId: string | null | undefined) {
  return !!authorId && authorId !== viewerId;
}

/** Drops everything published by an account the viewer has hidden. */
export function withoutHidden<T>(items: T[], hidden: ReadonlySet<string>, authorOf: (item: T) => string | null | undefined) {
  if (hidden.size === 0) return items;
  return items.filter((item) => {
    const author = authorOf(item);
    return !author || !hidden.has(author);
  });
}
