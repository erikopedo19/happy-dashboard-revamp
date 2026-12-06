import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, Lock, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { usePremium } from "@/hooks/use-premium";
import { haptic } from "@/lib/haptics";
import { proTrialKey, proTrialRemaining, startProTrial } from "@/lib/pro-trial";

interface PremiumGateProps {
  children: ReactNode;
  featureName: string;
  description?: string;
  perks?: string[];
}

function formatRemainingTime(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function PremiumGate({
  children,
  featureName,
  description = "Upgrade to unlock it.",
}: PremiumGateProps) {
  const { user, loading: authLoading } = useAuth();
  const { loading, isPremium, error, refresh, tier, endDate } = usePremium();
  const navigate = useNavigate();
  const userId = user?.id ?? "anon";
  const storageKey = proTrialKey(userId);
  const [trial, setTrial] = useState<{ key: string; startedAt: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const trialStart = trial?.key === storageKey ? trial.startedAt : null;
  const remaining = trialStart === null ? 0 : proTrialRemaining(trialStart, now);
  const trialActive = trialStart !== null && remaining > 0;
  const locked = !authLoading && !loading && !isPremium && !error && trialStart !== null && !trialActive;

  useEffect(() => {
    if (authLoading || loading || error) return;

    const currentTime = Date.now();
    let store: Storage | null = null;
    try { store = window.localStorage; } catch { /* storage blocked */ }
    const serverEnd = tier === "premium_trial" && endDate ? Date.parse(endDate) : NaN;
    const startedAt = Number.isFinite(serverEnd) ? serverEnd - 10 * 60 * 1000 : startProTrial(store, userId, currentTime);
    setTrial({ key: storageKey, startedAt });
    setNow(currentTime);
  }, [authLoading, error, isPremium, loading, storageKey, userId, tier, endDate]);

  useEffect(() => {
    if (!trialActive) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [trialActive, trialStart]);

  useEffect(() => {
    if (!locked) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [locked]);

  if (authLoading || loading || (!isPremium && !error && trialStart === null)) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !isPremium) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm rounded-3xl bg-card border border-border p-6 text-center">
          <AlertCircle className="w-6 h-6 text-destructive mx-auto" />
          <p className="mt-2 text-[15px] font-semibold text-foreground">Something went wrong</p>
          <p className="text-sm text-muted-foreground mt-1">{error} Please check your connection and try again.</p>
          <Button onClick={() => refresh()} variant="outline" className="mt-4 rounded-full">
            <RefreshCw className="w-4 h-4 mr-2" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isPremium && (tier !== "premium_trial" || (endDate && Date.parse(endDate) - Date.now() > 10 * 60 * 1000))) return <>{children}</>;

  if (locked && typeof document !== "undefined") {
    return createPortal(
      <div className="fixed inset-0 z-[45] h-[100dvh] min-h-[100dvh] overflow-hidden overscroll-contain bg-background">
        <div className="pointer-events-none absolute inset-0 h-full overflow-hidden select-none" aria-hidden="true">
          <div className="h-full min-h-[100dvh] overflow-hidden blur-[7px] saturate-[0.7] opacity-35">
            {children}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-background/55" aria-hidden="true" />
        <div className="relative z-10 flex h-full min-h-[100dvh] items-center justify-center px-5 pt-[calc(env(safe-area-inset-top,0px)+2rem)] pb-[calc(env(safe-area-inset-bottom,0px)+6.75rem)] sm:pt-8 sm:pb-8">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="w-full max-w-[340px] rounded-[30px] border border-border/[0.08] bg-card/90 px-6 pb-6 pt-7 text-center text-foreground backdrop-blur-xl"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] bg-primary shadow-none">
              <Lock className="h-6 w-6 text-primary-foreground" strokeWidth={2.2} />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-normal text-primary">Pro</p>
            <p className="mt-1 text-[22px] font-semibold tracking-normal">{featureName}</p>
            <p className="mt-1.5 text-[14px] leading-snug text-foreground/55">{description}</p>
            <Button variant="flat"
              type="button"
              onClick={() => {
                haptic("medium");
                navigate("/pricing");
              }}
              className="mt-6 flex h-[52px] w-full items-center justify-center rounded-[18px] bg-primary text-[16px] font-semibold text-primary-foreground"
            >
              Upgrade to Pro
            </Button>
            <Button variant="ghost"
              type="button"
              onClick={() => { haptic("light"); navigate(-1); }}
              className="mt-2 h-11 w-full text-[15px] font-medium text-foreground/55 active:text-foreground"
            >
              Not now
            </Button>
          </motion.div>
        </div>
      </div>,
      document.body
    );
  }

  if (trialActive && typeof document !== "undefined") {
    return (
      <>
        {children}
        {createPortal(
          <div className="fixed left-1/2 bottom-[calc(env(safe-area-inset-bottom,0px)+92px)] z-[60] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-border/10 bg-background/95 px-3.5 py-2 text-[12px] font-medium text-foreground">
            <span>Pro trial · {formatRemainingTime(remaining)} left</span>
            <Link to="/pricing" className="font-semibold text-primary underline-offset-2 hover:underline">
              See Pro
            </Link>
          </div>,
          document.body
        )}
      </>
    );
  }

  return <>{children}</>;
}
