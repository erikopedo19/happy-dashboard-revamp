import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Flag, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { sendReport, useHiddenAccounts } from "@/lib/contentSafety";
import { canHide, REPORT_DETAILS_MAX, REPORT_REASONS, type ReportReason, type ReportType } from "@/lib/contentSafetyRules";
import { cn } from "@/lib/utils";

type Props = {
  type: ReportType;
  id: string;
  /** The account that published it; lets the person hide that account too. */
  authorId?: string | null;
  /** "icon" is a round flag button, "text" a quiet text link. */
  variant?: "icon" | "text";
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onHidden?: () => void;
};

/**
 * Report button shown next to content another person published. Sits above
 * the full-screen story viewer, so it draws its own layer instead of the
 * shared dialog.
 */
export function ReportContent({ type, id, authorId, variant = "icon", className, onOpenChange, onHidden }: Props) {
  const { user } = useAuth();
  const { hide } = useHiddenAccounts();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [alsoHide, setAlsoHide] = useState(false);
  const [busy, setBusy] = useState(false);

  // Nobody reports their own content.
  if (user?.id && authorId === user.id) return null;
  const hideable = canHide(user?.id, authorId);

  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setReason(null);
      setDetails("");
      setAlsoHide(false);
    }
  };

  const submit = async () => {
    if (!reason || busy) return;
    setBusy(true);
    try {
      await sendReport({ type, id, authorId, reason, details, reporterId: user?.id });
      if (alsoHide && hideable) await hide(authorId!);
      toast.success(alsoHide && hideable ? "Report sent. You won't see this account again." : "Report sent. We'll review it.");
      change(false);
      if (alsoHide && hideable) onHidden?.();
    } catch {
      toast.error("We couldn't send your report. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          aria-label="Report"
          className={cn(
            variant === "icon"
              ? "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              : "inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium",
            className,
          )}
        >
          <Flag className="h-4 w-4" />
          {variant === "text" && <span>Report</span>}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100000] bg-black/60" />
        <Dialog.Content
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-x-0 bottom-0 z-[100001] mx-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-background p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] text-foreground shadow-2xl outline-none sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-[19px] font-semibold">Report</Dialog.Title>
              <Dialog.Description className="mt-1 text-[14px] text-muted-foreground">
                Tell us what's wrong. The person who published it won't know who reported it.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close" className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div role="radiogroup" aria-label="Reason" className="mt-4 overflow-hidden rounded-2xl border border-border">
            {REPORT_REASONS.map((r) => {
              const on = reason === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setReason(r.key)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 border-b border-border px-4 text-left text-[15px] last:border-b-0"
                >
                  <span>{r.label}</span>
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", on ? "border-foreground" : "border-muted-foreground/40")}>
                    {on && <span className="h-2.5 w-2.5 rounded-full bg-foreground" />}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="mt-4 block text-[13px] font-medium text-muted-foreground" htmlFor={`report-details-${id}`}>
            More details (optional)
          </label>
          <textarea
            id={`report-details-${id}`}
            value={details}
            maxLength={REPORT_DETAILS_MAX}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            className="mt-1.5 w-full resize-none rounded-2xl border border-border bg-transparent px-4 py-3 text-[16px] outline-none focus:border-foreground/40"
          />

          {hideable && (
            <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={alsoHide}
                onChange={(e) => setAlsoHide(e.target.checked)}
                className="h-5 w-5 shrink-0 accent-foreground"
              />
              <span>Also hide everything from this account</span>
            </label>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={!reason || busy}
            className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-action text-[16px] font-semibold text-action-foreground ring-1 ring-inset ring-action-border transition hover:bg-action-hover disabled:opacity-40"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Send report
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
