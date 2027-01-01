import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { buildReport, type ReportInput } from "@/lib/contentSafetyRules";

const db = supabase as any;
// Guests have no account to save against, so their hidden accounts stay on the device.
const GUEST_KEY = "cutzio.hidden.accounts.v1";
const GUEST_EVENT = "cutzio:hidden-accounts";

function readGuestHidden(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export async function sendReport(input: ReportInput) {
  const { error } = await db.from("content_reports").insert(buildReport(input));
  if (error) throw error;
}

/** Accounts the current person has hidden; their stories, listings and events are left out. */
export function useHiddenAccounts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [guest, setGuest] = useState<string[]>(readGuestHidden);

  useEffect(() => {
    const sync = () => setGuest(readGuestHidden());
    window.addEventListener(GUEST_EVENT, sync);
    return () => window.removeEventListener(GUEST_EVENT, sync);
  }, []);

  const key = ["hidden-accounts", user?.id ?? null];
  const { data: saved = [] } = useQuery({
    queryKey: key,
    enabled: !!user?.id,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await db.from("hidden_accounts").select("hidden_user_id").eq("user_id", user!.id);
      if (error) throw error;
      return (data ?? []).map((row: { hidden_user_id: string }) => row.hidden_user_id);
    },
  });

  const hidden = useMemo(() => new Set<string>([...(user?.id ? saved : []), ...guest]), [saved, guest, user?.id]);

  const hide = async (accountId: string) => {
    if (user?.id) {
      // Shown as hidden at once; the save follows.
      queryClient.setQueryData<string[]>(key, (prev = []) => (prev.includes(accountId) ? prev : [...prev, accountId]));
      const { error } = await db
        .from("hidden_accounts")
        .upsert({ user_id: user.id, hidden_user_id: accountId }, { onConflict: "user_id,hidden_user_id", ignoreDuplicates: true });
      if (error) {
        queryClient.invalidateQueries({ queryKey: key });
        throw error;
      }
      return;
    }
    const next = Array.from(new Set([...readGuestHidden(), accountId]));
    localStorage.setItem(GUEST_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(GUEST_EVENT));
  };

  return { hidden, hide };
}
