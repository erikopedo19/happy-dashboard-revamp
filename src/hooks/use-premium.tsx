import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface PremiumState {
  loading: boolean;
  isPremium: boolean;
  error: string | null;
  tier: string | null;
  endDate: string | null;
  refresh: () => Promise<void>;
}

const LIMITS = {
  freeServices: 5,
  freeCustomers: 50,
  freeBookingsPerMonth: 20,
};

export function usePremium(): PremiumState {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tier, setTier] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const load = async () => {
    if (!user) {
      setLoading(false);
      setIsPremium(false);
      return;
    }
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from("subscribers")
        .select("subscribed, subscription_tier, subscription_end")
        .or(`user_id.eq.${user.id},email.eq.${user.email}`)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (err) throw err;
      const active = !!data?.subscribed &&
        (!data?.subscription_end || new Date(data.subscription_end) > new Date());
      setIsPremium(active);
      setTier(data?.subscription_tier ?? null);
      setEndDate(data?.subscription_end ?? null);
    } catch {
      setIsPremium(false);
      setError("We couldn't check your subscription.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
    const onFocus = () => load();
    const onRefresh = () => load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("premium:refresh", onRefresh);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("premium:refresh", onRefresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (tier !== "premium_trial" || !endDate || !isPremium) return;
    const end = Date.parse(endDate);
    if (!Number.isFinite(end)) return;
    const expire = () => {
      if (Date.now() >= end) setIsPremium(false);
    };
    expire();
    const timer = window.setInterval(expire, 1000);
    return () => window.clearInterval(timer);
  }, [tier, endDate, isPremium]);

  return { loading, isPremium, error, tier, endDate, refresh: load };
}

export const PREMIUM_LIMITS = LIMITS;
