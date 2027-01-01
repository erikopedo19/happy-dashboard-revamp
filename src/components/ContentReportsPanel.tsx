import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Flag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { REPORT_REASONS } from "@/lib/contentSafetyRules";

const db = supabase as any;

type Report = {
  id: string;
  content_type: string;
  content_id: string;
  author_id: string | null;
  reason: string;
  details: string | null;
  status: "open" | "resolved";
  created_at: string;
};

const reasonLabel = (key: string) => REPORT_REASONS.find((r) => r.key === key)?.label ?? key;

/** Superadmin list of reports people sent about stories, listings, events and reviews. */
export function ContentReportsPanel() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["content-reports"],
    queryFn: async () => {
      const { data: reports, error: err } = await db
        .from("content_reports")
        .select("id, content_type, content_id, author_id, reason, details, status, created_at")
        .order("status", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(200);
      if (err) throw err;
      const authorIds = Array.from(new Set((reports as Report[]).map((r) => r.author_id).filter(Boolean)));
      const names = new Map<string, string>();
      if (authorIds.length) {
        const { data: profiles } = await db.from("profiles").select("id, business_name, full_name").in("id", authorIds);
        for (const p of profiles ?? []) names.set(p.id, p.business_name || p.full_name || "Unnamed account");
      }
      return { reports: reports as Report[], names };
    },
  });

  const resolve = async (id: string) => {
    const { error: err } = await db
      .from("content_reports")
      .update({ status: "resolved", resolved_at: new Date().toISOString() })
      .eq("id", id);
    if (err) toast.error("Couldn't mark this report as handled.");
    else {
      toast.success("Marked as handled");
      queryClient.invalidateQueries({ queryKey: ["content-reports"] });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading reports…
      </div>
    );
  }
  if (error) return <p className="py-10 text-sm text-muted-foreground">Reports couldn't be loaded. Try again.</p>;

  const reports = data?.reports ?? [];
  if (reports.length === 0) {
    return (
      <div className="py-16 text-center">
        <Flag className="mx-auto h-7 w-7 text-muted-foreground" />
        <p className="mt-3 font-semibold">No reports</p>
        <p className="text-sm text-muted-foreground">Reports about stories, listings, events and reviews show up here.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {reports.map((r) => (
        <li key={r.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold capitalize">
                {r.content_type} · {reasonLabel(r.reason)}
              </p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {new Date(r.created_at).toLocaleString()}
                {r.author_id ? ` · published by ${data?.names.get(r.author_id) ?? "an account"}` : ""}
              </p>
            </div>
            {r.status === "open" ? (
              <button
                type="button"
                onClick={() => resolve(r.id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-medium"
              >
                <CheckCircle2 className="h-4 w-4" /> Mark as handled
              </button>
            ) : (
              <span className="text-[13px] text-muted-foreground">Handled</span>
            )}
          </div>
          {r.details && <p className="mt-3 whitespace-pre-wrap break-words text-[14px]">{r.details}</p>}
          <p className="mt-3 break-all text-[12px] text-muted-foreground">Reference: {r.content_id}</p>
        </li>
      ))}
    </ul>
  );
}
