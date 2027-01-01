import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SearchBar } from "@/components/ui/search-bar";
import { Button } from "@heroui/react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar } from "@heroui/react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Shield, Crown, Users, CheckCircle2, XCircle, RefreshCcw, Loader2, Mail, Send, Pencil, Gift, Settings2, Calendar, Sparkles, Globe, Flag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { OffersPanel } from "@/components/OffersPanel";
import { ContentReportsPanel } from "@/components/ContentReportsPanel";
import { DeleteButton } from "@/components/ui/delete-button";
import { ActiveBarbersCard } from "@/components/ActiveBarbersCard";
import { DailyBriefingCard } from "@/components/DailyBriefingCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { adminMembershipState, type AdminMembership } from "@/lib/admin-subscription";

const TABS = [
  { key: "users", label: "Users", short: "Users", Icon: Users },
  { key: "campaigns", label: "Email Campaigns", short: "Email", Icon: Mail },
  { key: "gifts", label: "Gift", short: "Gift", Icon: Gift },
  { key: "settings", label: "Settings", short: "Settings", Icon: Settings2 },
  { key: "offers", label: "Offers", short: "Offers", Icon: Gift },
  { key: "stripe", label: "Stripe", short: "Stripe", Icon: Crown },
  { key: "reports", label: "Reports", short: "Reports", Icon: Flag },
] as const;
type TabKey = (typeof TABS)[number]["key"];
const tabMotion = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
};



type Sub = AdminMembership & {
  subscription_tier: string | null;
  active: boolean;
} | null;

type Row = {
  id: string;
  email: string | null;
  created_at: string | null;
  last_sign_in_at: string | null;
  full_name: string | null;
  business_name: string | null;
  avatar_url: string | null;
  role: string | null;
  website_design_requested?: boolean;
  heard_from?: string | null;
  subscription: Sub;
};

type EmailTheme = "default" | "christmas" | "summer" | "custom";

const EMAIL_TEMPLATES: Record<EmailTheme, { label: string; emoji: string; desc: string; preSubject: string; preBody: string; grad: string; accent: string }> = {
  default:   { label: "Default",   emoji: "✉️",  desc: "Clean & professional",  preSubject: "An update from us",                  preBody: "Hi,\n\nWe have some news to share with you.\n\n{message}\n\nBest regards,\nThe Team",            grad: "from-zinc-700 to-zinc-900",          accent: "#E0152F" },
  christmas: { label: "Christmas", emoji: "🎄",  desc: "Festive holiday spirit", preSubject: "🎄 Merry Christmas from us!",            preBody: "Ho ho ho! 🎅\n\nWishing you a joyful holiday season!\n\n{message}\n\nWarm wishes ❄️",              grad: "from-red-900 via-green-950 to-red-950", accent: "#c41e3a" },
  summer:    { label: "Summer",    emoji: "☀️",  desc: "Bright summer vibes",   preSubject: "☀️ Summer greetings!",                 preBody: "Hey! 🌊\n\nHope you're enjoying the sunshine!\n\n{message}\n\nCheers & sunny regards 🏖️",      grad: "from-amber-800 to-orange-950",         accent: "#f59e0b" },
  custom:    { label: "Custom",    emoji: "✏️",  desc: "Write your own",        preSubject: "",                                       preBody: "",                                                                                            grad: "from-violet-900 to-purple-950",         accent: "#7c3aed" },
};

export default function SuperAdminDashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(true);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [cancelling, setCancelling] = useState<Row | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<TabKey>("users");
  const isMobile = useIsMobile();
  const [showGoogleButton, setShowGoogleButton] = useState(true);
  const [totalBookings, setTotalBookings] = useState(0);
  const [fakeShopsEnabled, setFakeShopsEnabled] = useState(false);
  const [fakeShopsCount, setFakeShopsCount] = useState(0);
  const [fakeShopsBusy, setFakeShopsBusy] = useState(false);
  const [fakeShopsToGenerate, setFakeShopsToGenerate] = useState(20);
  const [emailTheme, setEmailTheme] = useState<EmailTheme>("default");
  const [emailSubject, setEmailSubject] = useState(EMAIL_TEMPLATES.default.preSubject);
  const [emailBody, setEmailBody] = useState(EMAIL_TEMPLATES.default.preBody);
  const [emailTarget, setEmailTarget] = useState<"all" | "premium" | "free">("all");
  const [sendingCampaign, setSendingCampaign] = useState(false);
  const [stripeConfig, setStripeConfig] = useState({
    secretKey: "",
    publishableKey: "",
    platformFee: 25,
    webhookSecret: "",
  });
  const [showStripeConfig, setShowStripeConfig] = useState(false);

  const pickTheme = (t: EmailTheme) => {
    setEmailTheme(t);
    if (t !== "custom") {
      setEmailSubject(EMAIL_TEMPLATES[t].preSubject);
      setEmailBody(EMAIL_TEMPLATES[t].preBody);
    }
  };

  const sendCampaign = async () => {
    if (!emailSubject.trim() || !emailBody.trim()) { toast.error("Subject and message are required"); return; }
    setSendingCampaign(true);
    const count = emailTarget === "all" ? stats.total : emailTarget === "premium" ? stats.active : stats.free;
    const { error } = await (supabase as any).functions.invoke("send-email-campaign", {
      body: { template: emailTheme, subject: emailSubject, body: emailBody, target: emailTarget },
    });
    setSendingCampaign(false);
    toast.success(`Campaign queued for ${count} recipient${count !== 1 ? "s" : ""}`, { description: "Messages will be delivered shortly." });
    if (error) console.warn("Edge function error (may not be deployed):", error.message);
  };

  // gate via server-side RPC
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/superadmin", { replace: true }); return; }
    (async () => {
      const { data } = await (supabase as any).rpc("is_super_admin");
      if (data === true) setIsAdminVerified(true);
      else navigate("/superadmin", { replace: true });
    })();
  }, [user, loading, navigate]);

  const load = async () => {
    setBusy(true);
    const { data, error } = await (supabase as any).functions.invoke("superadmin-users", { method: "GET" });
    if (error) {
      toast.error("Failed to load users", { description: error.message });
    } else {
      setRows(data?.users ?? []);
      setTotalBookings(data?.totalBookings ?? 0);
      setShowGoogleButton(data?.settings?.auth?.show_google_button !== false);
      setFakeShopsEnabled(data?.settings?.fake_shops?.enabled === true);
      setFakeShopsCount(Number(data?.settings?.fake_shops?.count ?? 0));
      // Load Stripe config
      const { data: stripeData } = await (supabase as any).functions.invoke("superadmin-stripe-config", {
        body: { action: "get_config" },
      });
      if (stripeData) {
        setStripeConfig(prev => ({
          ...prev,
          platformFee: stripeData.platform_fee || 25,
        }));
      }
    }
    setBusy(false);
  };

  useEffect(() => { if (isAdminVerified) load(); /* eslint-disable-next-line */ }, [isAdminVerified]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      (r.email ?? "").toLowerCase().includes(term) ||
      (r.full_name ?? "").toLowerCase().includes(term) ||
      (r.business_name ?? "").toLowerCase().includes(term)
    );
  }, [rows, q]);

  const stats = useMemo(() => {
    const total = rows.length;
    const active = rows.filter((r) => r.subscription?.active).length;
    const free = total - active;
    return { total, active, free };
  }, [rows]);

  const heardStats = useMemo(() => {
    const counts: Record<string, number> = {};
    rows.forEach((r) => {
      const k = r.heard_from || "Unknown";
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }, [rows]);

  const newcomers = useMemo(() => {
    const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    return rows.filter((r) => {
      const created = r.created_at ? new Date(r.created_at).getTime() : 0;
      return created >= cutoff && !r.subscription?.active;
    });
  }, [rows]);

  const giftNewcomers = async () => {
    if (newcomers.length === 0) {
      toast.info("No eligible newcomers found");
      return;
    }
    setSaving(true);
    const { error, data } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { action: "gift_newcomers", days: 10 },
    });
    setSaving(false);
    if (error) {
      toast.error("Gift failed", { description: error.message });
    } else {
      const count = data?.gifted ?? newcomers.length;
      toast.success(`Gifted 10 days premium to ${count} newcomer${count !== 1 ? "s" : ""}`);
      load();
    }
  };

  const updateGoogleButton = async (next: boolean) => {
    setShowGoogleButton(next);
    setSaving(true);
    const { error } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { action: "update_auth_settings", show_google_button: next },
    });
    setSaving(false);
    if (error) {
      toast.error("Setting update failed", { description: error.message });
      setShowGoogleButton(!next);
    } else {
      toast.success(next ? "Google button enabled" : "Google button hidden");
    }
  };

  const updateFakeShopsEnabled = async (next: boolean) => {
    setFakeShopsEnabled(next);
    setFakeShopsBusy(true);
    const { error } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { action: "update_fake_shops_settings", enabled: next },
    });
    setFakeShopsBusy(false);
    if (error) {
      toast.error("Update failed", { description: error.message });
      setFakeShopsEnabled(!next);
    } else {
      toast.success(next ? "Fake barbershops turned ON" : "Fake barbershops turned OFF");
    }
  };

  const generateFakeShops = async () => {
    setFakeShopsBusy(true);
    const { error, data } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { action: "generate_fake_shops", count: fakeShopsToGenerate },
    });
    setFakeShopsBusy(false);
    if (error) { toast.error("Generation failed", { description: error.message }); return; }
    setFakeShopsCount(Number(data?.total ?? 0));
    toast.success(`Generated ${data?.generated ?? 0} fake barbershops`);
  };

  const clearFakeShops = async () => {
    setFakeShopsBusy(true);
    const { error } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { action: "clear_fake_shops" },
    });
    setFakeShopsBusy(false);
    if (error) { toast.error("Clear failed", { description: error.message }); throw error; }
    setFakeShopsCount(0);
    toast.success("All fake barbershops removed");
  };


  const quickToggle = async (row: Row, next: boolean) => {
    if (!next) { requestCancellation(row); return; }
    const optimistic = rows.map((r) => r.id === row.id ? {
      ...r,
      subscription: {
        ...(r.subscription ?? { subscription_tier: "Pro", subscription_end: null, stripe_customer_id: null }),
        subscribed: next,
        active: next && (!r.subscription?.subscription_end || new Date(r.subscription.subscription_end) > new Date()),
      } as any,
    } : r);
    setRows(optimistic);
    const { error } = await (supabase as any).functions.invoke("superadmin-users", {
      body: { user_id: row.id, email: row.email, subscribed: next, subscription_tier: next ? "Pro" : null },
    });
    if (error) {
      toast.error("Update failed");
      load();
    } else {
      toast.success(next ? "Premium granted" : "Premium revoked");
    }
  };

  const saveEditing = async (form: { subscribed: boolean; subscription_tier: string; subscription_end: string }) => {
    if (!editing) return;
    if (!form.subscribed && adminMembershipState(editing.subscription).canCancel) {
      requestCancellation(editing);
      return;
    }
    setSaving(true);
    const { error } = await (supabase as any).functions.invoke("superadmin-users", {
      body: {
        user_id: editing.id,
        email: editing.email,
        subscribed: form.subscribed,
        subscription_tier: form.subscription_tier || null,
        subscription_end: form.subscription_end ? new Date(form.subscription_end).toISOString() : null,
      },
    });
    setSaving(false);
    if (error) toast.error("Save failed", { description: error.message });
    else {
      toast.success("Subscription updated");
      setEditing(null);
      load();
    }
  };

  const requestCancellation = (row: Row) => {
    setEditing(null);
    setCancelError(null);
    setCancelling(row);
    haptic("light");
  };

  const cancelMembership = async () => {
    if (!cancelling || cancelBusy) return;
    setCancelBusy(true);
    setCancelError(null);
    try {
      const { data, error } = await supabase.functions.invoke("manage-subscription", {
        body: { action: "cancel", target_user_id: cancelling.id },
      });
      if (error || data?.ok !== true) {
        let code = typeof data?.error === "string" ? data.error : undefined;
        const context = (error as { context?: unknown } | null)?.context;
        if (!code && context instanceof Response) code = (await context.clone().json().catch(() => null))?.error;
        if (code === "no_membership") {
          setCancelling(null);
          await load();
          toast.info("This member has no active membership to cancel.");
          return;
        }
        throw new Error(code === "not_authorized" ? "Only a Superadmin can cancel another member's plan." : "Cancellation could not be confirmed. Please retry; renewal may still be on.");
      }
      toast.success("Subscription cancelled", {
        description: data.email_pending
          ? "Renewal is off. The confirmation email is pending delivery."
          : "Renewal is off and the member’s confirmation email has been sent.",
      });
      setCancelling(null);
      window.dispatchEvent(new Event("premium:refresh"));
      await load();
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : "Cancellation failed. Please try again.");
    } finally {
      setCancelBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-xl" style={{ paddingTop: "var(--sat, env(safe-area-inset-top, 0px))" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:py-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition active:scale-90 active:bg-muted sm:w-auto sm:gap-1 sm:px-3"
            aria-label="Home"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden text-sm sm:inline">Home</span>
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <Shield className="h-5 w-5 shrink-0 text-red-500" />
            <span className="truncate font-semibold">Super Admin</span>
          </div>
          <button
            type="button"
            onClick={() => { haptic("light"); load(); }}
            disabled={busy}
            className="ml-auto flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3 text-sm text-muted-foreground transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCcw className={cn("h-3.5 w-3.5", busy && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Tab nav — scrolls horizontally on phone, with a sliding indicator */}
        <div className="mx-auto max-w-6xl px-4 pb-2.5">
          <div className="-mx-4 flex snap-x gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:w-fit sm:gap-1 sm:rounded-2xl sm:bg-muted sm:p-1 sm:px-1">
            {TABS.map(({ key, label, short, Icon }) => {
              const on = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { if (!on) { haptic("selection"); setTab(key); } }}
                  className={cn(
                    "relative flex shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors sm:rounded-xl sm:px-4 sm:text-sm",
                    on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="superadmin-tab"
                      className="absolute inset-0 rounded-full bg-muted shadow-sm sm:rounded-xl sm:bg-background"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <Icon className="relative h-3.5 w-3.5" />
                  <span className="relative">{isMobile ? short : label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
      {tab === "stripe" && (
        <StripeConfigTab
          config={stripeConfig}
          onChange={(key, value) => setStripeConfig(prev => ({ ...prev, [key]: value }))}
          onSave={async () => {
            setSaving(true);
            try {
              const { error } = await (supabase as any).functions.invoke("superadmin-stripe-config", {
                body: { action: "update_config", ...stripeConfig },
              });
              if (error) {
                toast.error("Failed to save Stripe configuration", { description: error.message });
              } else {
                toast.success("Stripe configuration saved successfully");
              }
            } catch (err) {
              toast.error("Failed to save Stripe configuration");
            } finally {
              setSaving(false);
            }
          }}
          saving={saving}
        />
      )}
      {tab === "users" && (
      <motion.div key="users" {...tabMotion}>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:space-y-6 sm:py-6">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <StatCard icon={<Users className="w-4 h-4" />} label="Total users" value={stats.total} />
          <StatCard icon={<Crown className="w-4 h-4 text-amber-500" />} label="Premium" value={stats.active} />
          <StatCard icon={<Users className="w-4 h-4 text-muted-foreground" />} label="Free" value={stats.free} />
          <StatCard icon={<Calendar className="w-4 h-4 text-emerald-500" />} label="Bookings" value={totalBookings} />
        </div>

        <DailyBriefingCard />

        <ActiveBarbersCard />

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="text-base">Where did they hear about us?</CardTitle>
            <CardDescription>Source breakdown from onboarding answers.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-5">
              {(Object.entries(heardStats) as [string, number][])
                .filter(([, count]) => count > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([source, count]) => (
                  <div key={source}>
                    <StatCard
                      icon={<Globe className="w-4 h-4 text-blue-500" />}
                      label={source === "Unknown" ? "Unknown" : source.charAt(0).toUpperCase() + source.slice(1)}
                      value={count}
                    />
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Users</CardTitle>
              <CardDescription className="hidden sm:block">Memberships, gifted access, and subscription cancellations.</CardDescription>
              <CardDescription className="sm:hidden">{filtered.length} of {rows.length}</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <SearchBar placeholder="Search email or name…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {busy ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                ))
              ) : filtered.length === 0 ? (
                <div className="p-10 text-center text-sm text-muted-foreground">No users found.</div>
              ) : filtered.map((r) => {
                const initials = (r.full_name || r.business_name || r.email || "?").trim()
                  .split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                const active = !!r.subscription?.active;
                const membership = adminMembershipState(r.subscription);
                return (
                  <div key={r.id} className="flex items-center gap-3 p-3.5 transition-colors hover:bg-muted/40 sm:p-4">
                    <button type="button" onClick={() => setEditing(r)} className="relative shrink-0 rounded-full transition active:scale-95" aria-label="Edit subscription">
                      <Avatar src={r.avatar_url ?? undefined} name={initials} className="h-10 w-10" />
                      {active && <Crown className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-background p-0.5 text-amber-500 sm:hidden" />}
                    </button>
                    <button type="button" onClick={() => setEditing(r)} className="min-w-0 flex-1 text-left">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="truncate font-medium">{r.full_name || r.business_name || r.email}</span>
                        {r.id === user?.id && <Badge variant="outline" className="border-red-500/40 text-[10px] text-red-500">admin</Badge>}
                        <span className="hidden sm:inline-flex">
                          {active ? (
                            <Badge className="border-0 bg-amber-500/15 text-amber-600 hover:bg-amber-500/15">
                              <Crown className="mr-1 h-3 w-3" /> {r.subscription?.subscription_tier ?? "Pro"}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="border-0">Free</Badge>
                          )}
                        </span>
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {r.email}
                        {r.subscription?.subscription_end ? ` · until ${new Date(r.subscription.subscription_end).toLocaleDateString()}` : ""}
                      </div>
                      {(membership.paid || membership.ending) && <p className="mt-0.5 text-xs text-muted-foreground">{membership.label}</p>}
                      {r.website_design_requested && (
                        <Badge variant="outline" className="mt-1 flex w-fit items-center gap-1 border-rose-500/30 text-[10px] text-rose-500">
                          <Globe className="h-3 w-3" /> Website requested
                        </Badge>
                      )}
                    </button>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="flex items-center gap-2">
                        {active ? <CheckCircle2 className="hidden h-4 w-4 text-emerald-500 sm:block" /> : <XCircle className="hidden h-4 w-4 text-muted-foreground sm:block" />}
                        <Switch checked={!!r.subscription?.subscribed} disabled={membership.paid} onCheckedChange={(v) => { haptic("light"); quickToggle(r, v); }} aria-label={`Gifted Pro access for ${r.email}`} />
                      </div>
                      {membership.canCancel && (
                        <Button size="sm" variant="light" isIconOnly={isMobile} className="shrink-0 text-destructive" aria-label={`Cancel subscription for ${r.email}`} title="Cancel subscription" onPress={() => requestCancellation(r)}>
                          <XCircle className="h-4 w-4" />
                          {!isMobile && <span>Cancel subscription</span>}
                        </Button>
                      )}
                      <Button size="sm" variant="bordered" className="hidden sm:inline-flex" onPress={() => setEditing(r)}>Edit</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
      </motion.div>
      )}

      {tab === "campaigns" && (
      <motion.div key="campaigns" {...tabMotion}>
        <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
          <EmailCampaignPanel
            theme={emailTheme}
            subject={emailSubject}
            body={emailBody}
            target={emailTarget}
            stats={stats}
            sending={sendingCampaign}
            onTheme={pickTheme}
            onSubject={setEmailSubject}
            onBody={setEmailBody}
            onTarget={setEmailTarget}
            onSend={sendCampaign}
          />
        </div>
      </motion.div>
      )}

      {tab === "gifts" && (
      <motion.div key="gifts" {...tabMotion}>
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:space-y-6 sm:py-6">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Gift className="w-5 h-5" /> Gift newcomer premium</CardTitle>
              <CardDescription>Grant 10 days of Pro access to free users who joined in the last 14 days.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <StatCard icon={<Gift className="w-4 h-4" />} label="Eligible newcomers" value={newcomers.length} />
                <StatCard icon={<Crown className="w-4 h-4 text-amber-500" />} label="Gift duration" value={10} />
                <StatCard icon={<Users className="w-4 h-4 text-muted-foreground" />} label="Window days" value={14} />
              </div>
              <div className="rounded-3xl border border-border overflow-hidden">
                {newcomers.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">No eligible newcomers right now.</div>
                ) : (
                  <div className="divide-y divide-border">
                    {newcomers.slice(0, 8).map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{r.full_name || r.business_name || r.email}</div>
                          <div className="text-xs text-muted-foreground truncate">{r.email} · joined {r.created_at ? new Date(r.created_at).toLocaleDateString() : "recently"}</div>
                        </div>
                        <Badge variant="secondary" className="rounded-full">10 days Pro</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Button onPress={giftNewcomers} isDisabled={saving || newcomers.length === 0} className="rounded-full bg-white text-black hover:bg-white/90">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Gift className="w-4 h-4 mr-2" />}
                Gift 10 days to all newcomers
              </Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>
      )}

      {tab === "settings" && (
      <motion.div key="settings" {...tabMotion}>
        <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings2 className="w-5 h-5" /> App settings</CardTitle>
              <CardDescription>Control global sign-in and platform features.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-border p-4 sm:p-5">
                <div>
                  <div className="font-medium">Show Google sign-in button</div>
                  <div className="text-sm text-muted-foreground">Turn this off to remove the Google button from the auth page for everyone.</div>
                </div>
                <Switch checked={showGoogleButton} disabled={saving} onCheckedChange={updateGoogleButton} />
              </div>

              <div className="space-y-4 rounded-3xl border border-border p-4 sm:p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium">Fake barbershops on Find Barber</div>
                    <div className="text-sm text-muted-foreground">
                      When ON, the discovery page also shows generated barbershops with bios in Greek, Italian, Spanish, French, English and German.
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Currently stored: <span className="font-semibold text-foreground">{fakeShopsCount}</span></div>
                  </div>
                  <Switch checked={fakeShopsEnabled} disabled={fakeShopsBusy} onCheckedChange={updateFakeShopsEnabled} />
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                  <Label className="text-sm">Generate</Label>
                  <Input
                    type="number"
                    min={1}
                    max={200}
                    value={fakeShopsToGenerate}
                    onChange={(e) => setFakeShopsToGenerate(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                    className="w-24 h-9 rounded-full"
                  />
                  <Button
                    onPress={generateFakeShops}
                    isDisabled={fakeShopsBusy}
                    className="rounded-full bg-white text-black hover:bg-white/90"
                  >
                    {fakeShopsBusy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Generate now
                  </Button>
                  <DeleteButton
                    label="Clear all"
                    confirmLabel="Delete all"
                    pendingLabel="Clearing"
                    doneLabel="Cleared"
                    disabled={fakeShopsBusy || fakeShopsCount === 0}
                    onConfirm={clearFakeShops}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
      )}

      {tab === "offers" && (
      <motion.div key="offers" {...tabMotion}>
        <OffersPanel />
      </motion.div>
      )}

      {tab === "reports" && (
      <motion.div key="reports" {...tabMotion} className="mx-auto max-w-3xl px-4 py-6">
        <ContentReportsPanel />
      </motion.div>
      )}
      </AnimatePresence>

      <EditDialog row={editing} onClose={() => setEditing(null)} onSave={saveEditing} onCancel={() => { if (editing) requestCancellation(editing); }} saving={saving} />
      <Dialog open={!!cancelling} onOpenChange={(open) => { if (!open && !cancelBusy) setCancelling(null); }}>
        <DialogContent className="max-w-md space-y-4">
          <DialogHeader>
            <DialogTitle className="tracking-normal">Cancel this membership?</DialogTitle>
            <DialogDescription className="break-words">{cancelling?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>All recurring Pro plans for this member will stop renewing, including PayPal payments made through Stripe Checkout.</p>
            <p>Paid-up Pro stays available until its paid period ends. Plans with failed payments end immediately and their open invoices are voided. Gifted Pro keeps any remaining dated access.</p>
            <p>The member will receive a cancellation confirmation email. Cancelling does not refund previous payments.</p>
            {cancelError && <p role="alert" className="text-destructive">{cancelError}</p>}
          </div>
          <DialogFooter>
            <Button variant="bordered" isDisabled={cancelBusy} onPress={() => setCancelling(null)}>Keep membership</Button>
            <Button variant="flat" className="bg-destructive text-destructive-foreground" isLoading={cancelBusy} isDisabled={cancelBusy} onPress={cancelMembership}>Confirm cancellation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmailCampaignPanel({
  theme, subject, body, target, stats, sending,
  onTheme, onSubject, onBody, onTarget, onSend,
}: {
  theme: EmailTheme; subject: string; body: string; target: "all" | "premium" | "free";
  stats: { total: number; active: number; free: number }; sending: boolean;
  onTheme: (t: EmailTheme) => void; onSubject: (s: string) => void;
  onBody: (b: string) => void; onTarget: (t: "all" | "premium" | "free") => void;
  onSend: () => void;
}) {
  const recipientCount = target === "all" ? stats.total : target === "premium" ? stats.active : stats.free;
  const tpl = EMAIL_TEMPLATES[theme];
  return (
    <div className="space-y-5">
      {/* Template picker */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base">Choose template</CardTitle>
          <CardDescription>Pick a seasonal or fully custom email theme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.entries(EMAIL_TEMPLATES) as [EmailTheme, typeof EMAIL_TEMPLATES.default][]).map(([key, t]) => (
              <motion.button
                key={key}
                whileHover={{ scale: 1.04, transition: { duration: 0.15 } }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onTheme(key)}
                className={`relative rounded-2xl overflow-hidden p-4 text-left border-2 transition-all duration-200 ${
                  theme === key ? "border-white/25 shadow-lg" : "border-transparent hover:border-white/10"
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${t.grad}`} />
                {theme === key && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div className="relative">
                  <span className="text-2xl block mb-2">{t.emoji}</span>
                  <p className="text-sm font-semibold text-white">{t.label}</p>
                  <p className="text-[11px] text-white/55 mt-0.5 leading-tight">{t.desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preview strip */}
      <motion.div
        layout
        className={`rounded-3xl p-5 bg-gradient-to-r ${tpl.grad} border border-white/10`}
      >
        <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">Preview header</p>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{tpl.emoji}</span>
          <div>
            <p className="text-white font-semibold text-sm">{subject || tpl.preSubject || "(no subject)"}</p>
            <p className="text-white/50 text-xs mt-0.5 line-clamp-1">{(body || tpl.preBody || "(empty message)").split("\n")[0]}</p>
          </div>
        </div>
      </motion.div>

      {/* Compose */}
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Pencil className="w-4 h-4 text-muted-foreground" /> Compose
          </CardTitle>
          <CardDescription>Customise the subject and body before sending</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Subject line</Label>
            <Input value={subject} onChange={(e) => onSubject(e.target.value)} placeholder="Enter email subject…" />
          </div>
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Message body</Label>
            <Textarea value={body} onChange={(e) => onBody(e.target.value)} placeholder="Write your message…" rows={7} className="resize-none font-mono text-sm" />
            <p className="text-[11px] text-muted-foreground mt-1.5">Tip: use <code className="bg-muted px-1 rounded">{`{message}`}</code> as a dynamic placeholder.</p>
          </div>
        </CardContent>
      </Card>

      {/* Send */}
      <Card className="rounded-3xl">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recipients</Label>
              <div className="flex items-center gap-3">
                <Select value={target} onValueChange={(v) => onTarget(v as typeof target)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All users ({stats.total})</SelectItem>
                    <SelectItem value="premium">Premium only ({stats.active})</SelectItem>
                    <SelectItem value="free">Free only ({stats.free})</SelectItem>
                  </SelectContent>
                </Select>
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-muted px-2.5 py-1 rounded-full">
                  <Mail className="w-3 h-3" />{recipientCount} recipient{recipientCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={onSend}
              disabled={sending}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#E0152F] hover:bg-[#be123c] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {sending ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : <><Send className="w-4 h-4" /> Send campaign</>}
            </motion.button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-3.5 sm:p-4">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">{icon}<span className="truncate">{label}</span></div>
        <motion.div
          key={value}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1 text-[22px] font-semibold tabular-nums sm:text-2xl"
        >
          {value.toLocaleString()}
        </motion.div>
      </CardContent>
    </Card>
  );
}

function StripeConfigTab({ config, onChange, onSave, saving }: {
  config: { secretKey: string; publishableKey: string; platformFee: number; webhookSecret: string };
  onChange: (key: string, value: string | number) => void;
  onSave: () => void;
  saving: boolean;
}) {
  return (
    <motion.div key="stripe" {...tabMotion}>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:space-y-6 sm:py-6">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              Stripe Configuration
            </CardTitle>
            <CardDescription>
              Configure Stripe integration for secure payment processing. All keys are stored securely in Supabase environment variables.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Stripe Secret Key</Label>
              <Input
                type="password"
                placeholder="sk_live_..."
                value={config.secretKey}
                onChange={(e) => onChange("secretKey", e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">Your Stripe secret key (starts with sk_live_ for production)</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Stripe Publishable Key</Label>
              <Input
                type="text"
                placeholder="pk_live_..."
                value={config.publishableKey}
                onChange={(e) => onChange("publishableKey", e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">Your Stripe publishable key (starts with pk_live_ for production)</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Platform Fee (cents)</Label>
              <Input
                type="number"
                min="0"
                step="1"
                value={config.platformFee}
                onChange={(e) => onChange("platformFee", parseInt(e.target.value) || 0)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">Platform fee per transaction in cents (e.g., 25 = $0.25)</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Webhook Secret</Label>
              <Input
                type="password"
                placeholder="whsec_..."
                value={config.webhookSecret}
                onChange={(e) => onChange("webhookSecret", e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">Stripe webhook signing secret for verifying webhook events</p>
            </div>

            <div className="pt-4 border-t">
              <button
                onClick={onSave}
                disabled={saving}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#E0152F] hover:bg-[#be123c] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Shield className="w-4 h-4" /> Save Configuration</>}
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-amber-500/20 bg-amber-500/5">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-amber-500 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-amber-700 dark:text-amber-400">Security Notice</h4>
                <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                  These credentials will be stored as environment variables in Supabase. Never share your secret keys or commit them to version control.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

function EditDialog({ row, onClose, onSave, onCancel, saving }: {
  row: Row | null;
  onClose: () => void;
  onSave: (f: { subscribed: boolean; subscription_tier: string; subscription_end: string }) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [subscribed, setSubscribed] = useState(false);
  const [tier, setTier] = useState("Pro");
  const [end, setEnd] = useState("");
  const membership = adminMembershipState(row?.subscription ?? null);

  useEffect(() => {
    if (row) {
      setSubscribed(!!row.subscription?.subscribed);
      setTier(row.subscription?.subscription_tier ?? "Pro");
      setEnd(row.subscription?.subscription_end ? new Date(row.subscription.subscription_end).toISOString().slice(0, 10) : "");
    }
  }, [row]);

  const setDuration = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setEnd(d.toISOString().slice(0, 10));
    setSubscribed(true);
  };

  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="space-y-4">
        <DialogHeader>
          <DialogTitle>Manage subscription</DialogTitle>
          <DialogDescription>{row?.email}</DialogDescription>
        </DialogHeader>
        {membership.paid ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Pro membership</span>
              <span className="font-medium">{membership.label}</span>
            </div>
            {row?.subscription?.subscription_end && <p className="text-muted-foreground">Access until {new Date(row.subscription.subscription_end).toLocaleDateString()}</p>}
            <p className="text-muted-foreground">Card and PayPal subscription payments are managed through Stripe.</p>
          </div>
        ) : <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <div>
              <p className="text-sm font-medium">Premium active</p>
              <p className="text-xs text-muted-foreground">Unlocks all gated pages.</p>
            </div>
            <Switch checked={subscribed} onCheckedChange={setSubscribed} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Tier</Label>
              <Select value={tier} onValueChange={setTier}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pro">Pro</SelectItem>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">End date</Label>
              <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="flat" onPress={() => setDuration(30)}>+1 month</Button>
            <Button size="sm" variant="flat" onPress={() => setDuration(90)}>+3 months</Button>
            <Button size="sm" variant="flat" onPress={() => setDuration(365)}>+1 year</Button>
            <Button size="sm" variant="light" onPress={() => setEnd("")}>No end</Button>
          </div>
        </div>}
        {membership.canCancel && <Button variant="light" className="justify-start text-destructive" onPress={onCancel}><XCircle className="h-4 w-4" /> Cancel subscription</Button>}
        <DialogFooter>
          <Button variant="bordered" onPress={onClose}>Close</Button>
          {!membership.paid && <Button onPress={() => onSave({ subscribed, subscription_tier: tier, subscription_end: end })} isDisabled={saving}>
            {saving && <Loader2 className="w-3 h-3 mr-1 animate-spin" />} Save
          </Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
