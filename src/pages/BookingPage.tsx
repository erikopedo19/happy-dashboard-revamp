import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { usePremium } from "@/hooks/use-premium";
import { useIsMobile } from "@/hooks/use-mobile";
import BookingLinkGenerator from "@/components/BookingLinkGenerator";
import { BookingQR } from "@/components/BookingQR";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import {
  Globe,
  Share2,
  QrCode,
  Link2,
  ExternalLink,
  Pencil,
  CalendarCheck,
  Printer,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { publicBookingUrl, shareOrigin } from "@/lib/bookingUrl";

const springSoft = { type: "spring" as const, stiffness: 350, damping: 32 };

const cleanSlug = (raw: string) =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const TABS = [
  { value: "link", label: "Booking Link", shortLabel: "Link", icon: Link2 },
  { value: "qr", label: "QR Flyer", shortLabel: "QR", icon: QrCode },
  { value: "site", label: "Website", shortLabel: "Website", icon: Globe },
] as const;

const STEPS = [
  { icon: Link2, title: "Claim your slug", desc: "Pick a short URL that fits your brand." },
  { icon: Printer, title: "Print the QR flyer", desc: "Scannable code for mirrors and counters." },
  { icon: Share2, title: "Share everywhere", desc: "Bio links, stories, WhatsApp. One tap." },
  { icon: CalendarCheck, title: "Get booked 24/7", desc: "Auto-synced straight to your agenda." },
];

const MicrositePanel = ({ slug }: { slug: string }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const siteUrl = slug ? `${shareOrigin()}/site/${slug}` : "";
  const [about, setAbout] = useState("");
  const [savedAbout, setSavedAbout] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: site } = useQuery({
    queryKey: ["microsite-about", user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("microsites").select("about").eq("user_id", user?.id).maybeSingle();
      return data;
    },
  });
  useEffect(() => {
    const value = site?.about || "";
    setAbout(value);
    setSavedAbout(value);
  }, [site]);

  const saveAbout = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("microsites").upsert({ user_id: user.id, about: about.trim() }, { onConflict: "user_id" });
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save", description: error.message, variant: "destructive" });
      return;
    }
    haptic("success");
    setSavedAbout(about.trim());
    if (slug) localStorage.removeItem(`cutzio:site:${slug}`);
    toast({ title: "About saved", description: "It's live on your website." });
  };

  const copyLink = async () => {
    if (!siteUrl) return;
    await navigator.clipboard?.writeText(siteUrl).catch(() => {});
    haptic("light");
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3.5">
        <div className="h-11 w-11 rounded-[14px] bg-primary shadow-none flex items-center justify-center shrink-0">
          <Globe className="h-5 w-5 text-primary-foreground" strokeWidth={2.2} />
        </div>
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold text-foreground tracking-normal">Your website</h3>
          <p className="text-[12px] text-muted-foreground mt-0.5">A one-page microsite generated from your profile.</p>
        </div>
      </div>

      {siteUrl && (
        <Button variant="quiet"
          type="button"
          onClick={copyLink}
          className="flex w-full items-center gap-3 rounded-[14px] bg-secondary/[0.04] border border-border/[0.08] px-4 py-3 text-left active:scale-[0.99] transition"
        >
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-muted-foreground">
            {shareOrigin().replace(/^https?:\/\//, "")}/site/<span className="text-foreground">{slug}</span>
          </span>
          {copied ? <Check className="h-4 w-4 shrink-0 text-success" /> : <Copy className="h-4 w-4 shrink-0 text-muted-foreground" />}
        </Button>
      )}
      <div className="rounded-[18px] bg-secondary/[0.04] border border-border/[0.08] p-4">
        <div className="flex items-center justify-between">
          <label htmlFor="site-about" className="text-[11px] font-semibold uppercase tracking-normal text-muted-foreground">About</label>
          <span className="text-[11px] text-muted-foreground tabular-nums">{about.length}/600</span>
        </div>
        <textarea
          id="site-about"
          value={about}
          maxLength={600}
          rows={4}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="Tell clients about you, your shop and your style…"
          className="mt-2 w-full resize-none bg-transparent text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground outline-none"
        />
        {about.trim() !== savedAbout && (
          <Button variant="quiet"
            type="button"
            onClick={saveAbout}
            disabled={saving}
            className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#FF5A6E_0%,#FF2D46_55%,#E0152F_100%)] text-[14px] font-semibold text-foreground shadow-none active:scale-[0.98] transition disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save about
          </Button>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <Button variant="flat"
          onClick={() => navigate("/microsite")}
          className="flex-1 h-12 rounded-full bg-primary text-primary-foreground text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-none active:scale-[0.98] transition"
        >
          <Pencil className="h-4 w-4" strokeWidth={2.3} />
          Customise website
        </Button>
        {siteUrl && (
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 h-12 rounded-full bg-secondary/[0.06] border border-border/[0.1] text-foreground text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-secondary/[0.1] active:scale-[0.98] transition"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={2.3} />
            View live
          </a>
        )}
      </div>
    </div>
  );
};

const BookingPage = () => {
  const { user } = useAuth();
  const { isPremium } = usePremium();
  const isMobile = useIsMobile() ?? false;
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab = rawTab === "qr" || rawTab === "site" ? rawTab : "link";
  const panelGesture = useRef<{
    x: number;
    y: number;
    axis: "horizontal" | "vertical" | null;
  } | null>(null);
  const setTab = (value: (typeof TABS)[number]["value"]) => {
    if (value === tab) return;
    haptic("selection");
    const next = new URLSearchParams(searchParams);
    next.set("tab", value);
    setSearchParams(next, { replace: true });
  };
  const onPanelTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      panelGesture.current = null;
      return;
    }
    const touch = event.touches[0];
    panelGesture.current = { x: touch.clientX, y: touch.clientY, axis: null };
  };
  const onPanelTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const gesture = panelGesture.current;
    const touch = event.touches[0];
    if (!gesture || !touch || gesture.axis) return;
    const dx = Math.abs(touch.clientX - gesture.x);
    const dy = Math.abs(touch.clientY - gesture.y);
    if (Math.max(dx, dy) >= 8) {
      gesture.axis = dx > dy ? "horizontal" : "vertical";
    }
  };
  const onPanelTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const gesture = panelGesture.current;
    panelGesture.current = null;
    const touch = event.changedTouches[0];
    if (!gesture || gesture.axis !== "horizontal" || !touch) return;
    const dx = touch.clientX - gesture.x;
    const dy = touch.clientY - gesture.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    const currentIndex = visibleTabs.findIndex((item) => item.value === tab);
    const nextIndex = currentIndex + (dx < 0 ? 1 : -1);
    if (nextIndex >= 0 && nextIndex < visibleTabs.length) {
      setTab(visibleTabs[nextIndex].value);
    }
  };

  const visibleTabs = isPremium ? TABS : TABS.filter((t) => t.value === "link");

  const { data: profile } = useQuery({
    queryKey: ["booking-page-profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data } = await (supabase as any)
        .from("profiles")
        .select("booking_link, full_name, business_name")
        .eq("id", user.id)
        .single();
      return data as { booking_link: string | null; full_name: string | null; business_name: string | null } | null;
    },
  });

  const fallbackSlug = cleanSlug((profile?.business_name || profile?.full_name || "").trim());

  const bookingUrl = (profile?.booking_link || fallbackSlug)
    ? publicBookingUrl(profile?.booking_link || fallbackSlug)
    : "";

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 font-geist">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={springSoft}
          className="max-w-md w-full text-center rounded-[24px] bg-card border border-border/[0.08] p-8"
        >
          <div className="w-12 h-12 rounded-[16px] mx-auto mb-4 flex items-center justify-center bg-[#FF2D46] shadow-none">
            <Globe className="h-5 w-5 text-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-1 tracking-normal">Sign in required</h2>
          <p className="text-sm text-muted-foreground">Log in to manage your booking page.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <div className="h-[100dvh] flex w-full bg-background font-geist relative overflow-hidden">
        <AppSidebar />

        <main className="relative z-10 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          {/* iOS large-title header */}
          <div className="sticky top-0 z-30 bg-background/75 backdrop-blur-2xl border-b border-border/[0.06]">
            <div className="max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <SidebarTrigger className="lg:hidden text-foreground" />
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={springSoft}
                  className="min-w-0"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-normal text-muted-foreground">
                    Share & grow
                  </p>
                  <h1 className="text-[28px] md:text-[40px] font-bold text-foreground tracking-normal leading-none">
                    Booking
                  </h1>
                </motion.div>
              </div>
            </div>

            {/* iOS segmented control */}
            <div className="max-w-2xl mx-auto px-4 md:px-8 pb-4">
              <div className="inline-flex w-full sm:w-auto p-1 rounded-full bg-secondary/[0.05] border border-border/[0.07] gap-0.5">
                {visibleTabs.map((t) => {
                  const active = tab === t.value;
                  return (
                    <Button variant="quiet"
                      key={t.value}
                      onClick={() => setTab(t.value)}
                      className={cn(
                        "relative flex-1 sm:flex-none h-10 px-5 rounded-full text-[13px] font-semibold transition-colors inline-flex items-center justify-center gap-2",
                        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                      )}
                    >
                      <t.icon className="relative w-4 h-4" strokeWidth={2.3} />
                      <span className="relative sm:hidden">{t.shortLabel}</span>
                      <span className="relative hidden sm:inline">{t.label}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="relative max-w-2xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-[calc(env(safe-area-inset-bottom)+6rem)] md:pb-10 space-y-5">
            {/* Main content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={springSoft}
                onTouchStart={onPanelTouchStart}
                onTouchMove={onPanelTouchMove}
                onTouchEnd={onPanelTouchEnd}
                onTouchCancel={() => { panelGesture.current = null; }}
                className="touch-pan-y overscroll-y-contain"
                style={{ touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
              >
                <div className="p-0 md:p-8">
                  {tab === "site" ? (
                    <MicrositePanel slug={profile?.booking_link || fallbackSlug} />
                  ) : tab === "qr" ? (
                    <BookingQR
                      url={bookingUrl}
                      businessName={profile?.business_name || profile?.full_name}
                      isPremium={isPremium}
                    />
                  ) : (
                    <BookingLinkGenerator />
                  )}
                </div>
              </motion.div>
            </AnimatePresence>


          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default BookingPage;
