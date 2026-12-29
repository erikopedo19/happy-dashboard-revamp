import { useState } from "react";
import { Link } from "react-router-dom";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export interface CheckoutItem {
  /** "card" goes through Stripe; "paypal" pays the barber's own PayPal account. */
  method?: "card" | "paypal";
  business_id: string;
  business_name?: string;
  kind: "booking" | "product";
  /** Required when kind === "booking". */
  service_id?: string;
  appointment_id?: string;
  /** Required when kind === "product". */
  product_id?: string;
  quantity?: number;
  title: string;
  amount: number;
  currency?: string;
  customer_email: string;
  customer_name?: string;
}

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: CheckoutItem | null;
}

async function readError(error: unknown, data: any): Promise<{ code?: string; message?: string }> {
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.clone().json().catch(() => null);
    return { code: body?.error, message: body?.message };
  }
  return { code: data?.error, message: data?.message };
}

export function CheckoutDialog({ open, onOpenChange, item }: CheckoutDialogProps) {
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const isPayPal = item?.method === "paypal";
  const currency = item?.currency || "EUR";
  const price = item
    ? new Intl.NumberFormat(undefined, { style: "currency", currency }).format(item.amount)
    : "";
  const shop = item?.business_name || "your barber";

  const pay = async () => {
    if (!item || !accepted || busy) return;
    setBusy(true);
    setProblem(null);
    const back = window.location.pathname + window.location.search;
    const { data, error } = isPayPal
      ? await supabase.functions.invoke("paypal-booking-checkout", {
          body: {
            action: "create",
            business_id: item.business_id,
            appointment_id: item.appointment_id,
            customer_email: item.customer_email,
            customer_name: item.customer_name,
            terms_accepted: true,
            return_origin: window.location.origin,
            return_path: back,
          },
        })
      : await supabase.functions.invoke("create-payment-checkout", {
          body: {
            business_id: item.business_id,
            kind: item.kind,
            service_id: item.service_id,
            appointment_id: item.appointment_id,
            product_id: item.product_id,
            quantity: item.quantity ?? 1,
            customer_email: item.customer_email,
            customer_name: item.customer_name,
            terms_accepted: true,
            success_url: `${window.location.origin}${window.location.pathname}?paid=1`,
            cancel_url: `${window.location.origin}/payment-failed?type=booking&reason=cancelled&back=${encodeURIComponent(back)}`,
          },
        });
    if (error || !data?.url) {
      const { code, message } = await readError(error, data);
      setBusy(false);
      if (code === "not_set_up" || code === "paypal_not_set_up") {
        window.location.href = `/payment-failed?type=booking&reason=not_set_up&back=${encodeURIComponent(back)}`;
        return;
      }
      setProblem(message || "Online payment couldn't start. Your booking is kept — you can pay at the shop.");
      return;
    }
    window.location.href = data.url;
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { setProblem(null); setAccepted(false); } onOpenChange(o); }}>
      <DialogContent className="rounded-t-[28px] border-black/[0.06] bg-white p-6 text-black dark:border-white/[0.08] dark:bg-[#1C1C1E] dark:text-white sm:max-w-sm sm:rounded-[28px]">
        <DialogTitle className="pr-8 text-[13px] font-semibold text-black/45 dark:text-white/50">
          {isPayPal ? "Pay with PayPal" : "Pay by card"}
        </DialogTitle>
        <p className="mt-1 text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums">{price}</p>

        <dl className="mt-5 divide-y divide-black/[0.06] rounded-2xl bg-black/[0.03] px-4 text-[14px] dark:divide-white/[0.07] dark:bg-white/[0.05]">
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="shrink-0 text-black/50 dark:text-white/50">For</dt>
            <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{item?.title}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="shrink-0 text-black/50 dark:text-white/50">Paid to</dt>
            <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{shop}</dd>
          </div>
        </dl>
        <DialogDescription className="mt-2.5 px-1 text-[12.5px] leading-relaxed text-black/45 dark:text-white/45">
          {isPayPal
            ? "You finish the payment on PayPal, then come back here. The money goes straight to the shop."
            : "You finish the payment on a secure card page, then come back here."}
        </DialogDescription>

        <label className="mt-4 flex min-h-[44px] cursor-pointer items-start gap-3 px-1">
          <Checkbox
            checked={accepted}
            onCheckedChange={(v) => setAccepted(v === true)}
            className="mt-0.5 h-5 w-5 rounded-md border-black/25 focus-visible:ring-black/30 focus-visible:ring-offset-0 dark:focus-visible:ring-white/40 data-[state=checked]:border-action data-[state=checked]:bg-action data-[state=checked]:text-action-foreground dark:border-white/30 dark:data-[state=checked]:border-white dark:data-[state=checked]:bg-white dark:data-[state=checked]:text-black"
          />
          <span className="text-[13px] leading-relaxed text-black/70 dark:text-white/70">
            I agree to the{" "}
            <Link to="/terms" target="_blank" className="font-medium text-black underline underline-offset-2 dark:text-white">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" target="_blank" className="font-medium text-black underline underline-offset-2 dark:text-white">
              Privacy Policy
            </Link>
            , and understand {shop} is the seller and handles refunds.
          </span>
        </label>

        {problem && (
          <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-destructive">
            {problem}
          </p>
        )}

        <button
          type="button"
          onClick={pay}
          disabled={!accepted || busy}
          className={cn(
            "mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[16px] font-semibold transition active:scale-[0.98]",
            accepted ? "bg-action text-action-foreground ring-1 ring-inset ring-action-border dark:bg-white dark:text-black dark:ring-0" : "bg-black/[0.06] text-black/35 dark:bg-white/[0.07] dark:text-white/35",
          )}
        >
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Opening {isPayPal ? "PayPal" : "payment"}…</> : isPayPal ? "Continue to PayPal" : `Pay ${price}`}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => { setProblem(null); setAccepted(false); onOpenChange(false); }}
          className="mt-1 h-11 w-full rounded-full text-[15px] font-medium text-black/60 active:opacity-60 dark:text-white/60"
        >
          Pay at the shop instead
        </button>

        <p className="mt-1 flex items-center justify-center gap-1.5 text-[11.5px] text-black/35 dark:text-white/35">
          <ShieldCheck className="h-3.5 w-3.5" /> {isPayPal ? "Secure payment by PayPal" : "Secure payment by Stripe"}
        </p>
      </DialogContent>
    </Dialog>
  );
}
