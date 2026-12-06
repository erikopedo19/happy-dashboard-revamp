import { useState, useEffect, useMemo, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { displayBookingUrl, publicBookingUrl } from "@/lib/bookingUrl";
import { copyText, openExternal, platformShareUrl, shareFile, shareLink as shareSheet, type SharePlatform } from "@/lib/share";
import { generateShareBanner } from "@/lib/generateShareBanner";
import { useIsMobile } from "@/hooks/use-mobile";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Copy,
  ExternalLink,
  RefreshCw,
  Share2,
  Save,
  Link as LinkIcon,
  Check,
  Crown,
  QrCode,
  Globe,
  Mail,
  ChevronDown,
  MessageCircle,
  MessageSquare,
  Send,
  Instagram,
  Facebook,
  Twitter,
  ImageDown,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { usePremium } from "@/hooks/use-premium";
import { supabase } from "@/integrations/supabase/client";
import BookingLinkPreview from "@/components/BookingLinkPreview";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BOOKING_LANGUAGES, isBookingLocale, type BookingLocale } from "@/lib/bookingLocales";
import { Button } from "@/components/ui/button";

const BUTTON_COLORS: { value: string; label: string; tw: string }[] = [
  { value: "default", label: "Default UI", tw: "bg-secondary/10 border border-border/20" },
  { value: "pink", label: "Rose", tw: "bg-primary" },
  { value: "blue", label: "Ocean", tw: "bg-phone-blue" },
  { value: "orange", label: "Sunset", tw: "bg-warning" },
  { value: "yellow", label: "Gold", tw: "bg-warning" },
  { value: "green", label: "Mint", tw: "bg-success" },
  { value: "purple", label: "Berry", tw: "bg-phone-violet" },
];

const cleanSlug = (raw: string) =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const BookingLinkGenerator = ({ stickySave = false }: { stickySave?: boolean }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [customSlug, setCustomSlug] = useState("");
  const [askPhone, setAskPhone] = useState(true);
  const [askNotes, setAskNotes] = useState(true);
  const [bookingLocale, setBookingLocale] = useState<BookingLocale>("en");
  const [bookingTheme, setBookingTheme] = useState<string>("default");
  const [brandColor, setBrandColor] = useState<string>("#E0152F");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [bannerBusy, setBannerBusy] = useState(false);
  const [showWebsiteInfo, setShowWebsiteInfo] = useState(false);
  const [websiteRequested, setWebsiteRequested] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const { isPremium } = usePremium();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: profile, isLoading, refetch } = useQuery({
    queryKey: ["profile-booking-link", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "booking_link, full_name, business_name, ask_phone, ask_notes, brand_color, booking_theme, booking_locale, avatar_url, banner_url, address, description, rating, rating_count, website_design_requested"
        )
        .eq("id", user.id)
        .single();
      if (error) {
        if (error.code === "PGRST116") {
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({
              id: user.id,
              full_name:
                user.user_metadata?.full_name || user.email?.split("@")[0],
              ask_phone: true,
              ask_notes: true,
              brand_color: "#E0152F",
              booking_locale: "en",
            })
            .select(
              "booking_link, full_name, business_name, ask_phone, ask_notes, brand_color, booking_locale"
            )
            .single();
          if (createError) throw createError;
          return newProfile;
        }
        throw error;
      }
      return data;
    },
    enabled: !!user,
  });

  const { data: servicesCount = 0 } = useQuery({
    queryKey: ["services-count", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      const { count } = await supabase
        .from("services")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .is("deleted_at", null);
      return count ?? 0;
    },
    enabled: !!user,
  });

  // Default slug: business_name → full_name → email prefix.
  const suggestedSlug = useMemo(() => {
    const base =
      (profile as any)?.business_name ||
      profile?.full_name ||
      user?.email?.split("@")[0] ||
      "";
    return cleanSlug(base);
  }, [profile, user]);

  useEffect(() => {
    if (!profile) return;
    setCustomSlug(profile.booking_link || suggestedSlug);
    setAskPhone(profile.ask_phone ?? true);
    setAskNotes(profile.ask_notes ?? true);
    const savedLocale = (profile as any)?.booking_locale;
    setBookingLocale(isBookingLocale(savedLocale) ? savedLocale : "en");
    setBookingTheme((profile as any)?.booking_theme || "default");
    setBrandColor((profile as any)?.brand_color || "#E0152F");
    setWebsiteRequested((profile as any)?.website_design_requested ?? false);
  }, [profile, suggestedSlug]);

  const getBookingUrl = () => {
    const slug = profile?.booking_link || customSlug;
    if (!slug) return "";
    return publicBookingUrl(slug);
  };

  const bookingUrl = getBookingUrl();
  const slugForShare = profile?.booking_link || customSlug;
  const shareDisplayUrl = displayBookingUrl(slugForShare);

  const updateSlug = async () => {
    if (!user) return;
    const cleaned = cleanSlug(customSlug);
    if (!cleaned) {
      toast({
        title: "Invalid link",
        description: "Use letters and numbers.",
        variant: "destructive",
      });
      return;
    }
    setCustomSlug(cleaned);
    setIsGenerating(true);
    try {
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("booking_link", cleaned)
        .neq("id", user.id)
        .maybeSingle();
      if (existing) {
        toast({
          title: "Already taken",
          description: "Try a different link.",
          variant: "destructive",
        });
        return;
      }
      const { error } = await supabase
        .from("profiles")
        .update({
          booking_link: cleaned,
          ask_phone: askPhone,
          ask_notes: askNotes,
          booking_locale: bookingLocale,
          booking_theme: isPremium ? bookingTheme : "default",
          brand_color: isPremium ? brandColor : null,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("id", user.id);
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["profile-booking-link"] });
      await refetch();
      toast({ title: "Saved", description: "Your link is live." });
    } catch (e) {
      console.error(e);
      toast({
        title: "Couldn't save",
        description: "Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const saveLocale = async (value: BookingLocale) => {
    setBookingLocale(value);
    if (!user) return;
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          booking_locale: value,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("id", user.id);
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["profile-booking-link"] });
      toast({ title: "Language updated", description: "Booking page and emails will use it." });
    } catch (e) {
      console.error(e);
      toast({ title: "Couldn't save language", variant: "destructive" });
    }
  };

  const resetToSuggested = () => setCustomSlug(suggestedSlug);

  const shopName = (profile as any)?.business_name || profile?.full_name || "";
  const sharePayload = {
    title: shopName ? `Book with ${shopName}` : "Book an appointment",
    text: shopName ? `Book your next appointment with ${shopName}` : "Book your next appointment",
    url: bookingUrl,
  };

  const shareLink = async () => {
    if (!bookingUrl) return;
    haptic("light");
    const result = await shareSheet(sharePayload);
    if (result === "copied") toast({ title: "Link copied" });
    if (result === "failed") toast({ title: "Couldn't share", description: bookingUrl, variant: "destructive" });
  };

  const shareTo = (platform: SharePlatform) => {
    if (!bookingUrl) return;
    haptic("light");
    openExternal(platformShareUrl(platform, sharePayload));
  };

  /** Instagram and stories have no link composer: hand over the banner image and keep the link on the clipboard. */
  const shareBannerImage = async () => {
    if (!bookingUrl || bannerBusy) return;
    haptic("light");
    setBannerBusy(true);
    try {
      const blob = await generateShareBanner(shareDisplayUrl, shopName);
      const copied = await copyText(bookingUrl);
      const result = await shareFile(blob, `cutzioo-${slugForShare}.png`, { title: sharePayload.title });
      if (result === "downloaded") {
        toast({ title: "Banner saved", description: copied ? "Link copied too. Paste it in your bio or story." : undefined });
      } else if (result === "unsupported") {
        const shared = await shareSheet(sharePayload);
        if (shared === "copied") toast({ title: "Link copied", description: "This version of the app can't share images yet." });
      }
    } catch {
      toast({ title: "Couldn't create the banner", variant: "destructive" });
    } finally {
      setBannerBusy(false);
    }
  };

  const openBookingPage = () => {
    if (!bookingUrl) return;
    haptic("light");
    window.open(bookingUrl, "_blank");
  };

  const requestWebsiteDesign = async () => {
    setShowWebsiteInfo((s) => !s);
    if (!user || websiteRequested) return;
    try {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({
          website_design_requested: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);
      if (error) throw error;
      setWebsiteRequested(true);
      await queryClient.invalidateQueries({ queryKey: ["profile-booking-link"] });
      toast({ title: "Request sent", description: "Our team will email you soon." });
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) return <BookingLinkSkeleton />;

  const bookingPreview = (
    <BookingLinkPreview
      name={(profile as any)?.business_name || profile?.full_name || "Your business"}
      subtitle={(profile as any)?.business_name ? profile?.full_name || "Barber" : "Barber"}
      about={(profile as any)?.description}
      address={(profile as any)?.address}
      avatarUrl={(profile as any)?.avatar_url}
      bannerUrl={(profile as any)?.banner_url}
      rating={(profile as any)?.rating}
      ratingCount={(profile as any)?.rating_count}
      servicesCount={servicesCount}
      brandColor={brandColor}
    />
  );

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <section className="space-y-4 border-b border-border pb-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">Your booking link</h2>
          <span className="text-xs font-medium text-muted-foreground">{profile?.booking_link ? "Live" : "Not saved"}</span>
        </div>
        <p className="break-all text-xl font-semibold text-foreground">{shareDisplayUrl || "Set your link below"}</p>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="quiet" disabled={!bookingUrl} onClick={async () => {
            if (await copyText(bookingUrl)) { haptic("success"); toast({ title: "Link copied" }); }
          }}><Copy />Copy</Button>
          <Button variant="quiet" disabled={!bookingUrl} onClick={shareLink}><Share2 />Share</Button>
          <Button variant="flat" disabled={!bookingUrl} onClick={openBookingPage}><ExternalLink />Open</Button>
        </div>
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium text-muted-foreground">More ways to share<ChevronDown className="h-4 w-4 group-open:rotate-180" /></summary>
          <div className="grid grid-cols-4 gap-2 pt-2">
            {SHARE_TARGETS.map(({ key, label, Icon }) => (
              <Button key={key} variant="quiet" disabled={!bookingUrl || bannerBusy}
                onClick={() => (key === "image" || key === "instagram" ? shareBannerImage() : shareTo(key))}
                className="h-16 flex-col gap-1 px-1 text-[10px]">
                <Icon /><span>{label}</span>
              </Button>
            ))}
          </div>
        </details>
      </section>

      {/* Live booking page preview */}
      {isMobile ? (
        <div className={SECTION_CARD}>
          <Button variant="quiet"
            type="button"
            aria-expanded={previewOpen}
            onClick={() => setPreviewOpen((open) => !open)}
            className="flex w-full items-center justify-between text-left text-[14px] font-semibold text-foreground"
          >
            Preview booking page
            <motion.span animate={{ rotate: previewOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="h-4 w-4 text-foreground/60" />
            </motion.span>
          </Button>
          <AnimatePresence initial={false}>
            {previewOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="pt-4">{bookingPreview}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        bookingPreview
      )}


      {/* Slug editor */}
      <div className={cn(SECTION_CARD, "space-y-3")}>
        <div className="flex items-center justify-between">
          <SectionTitle icon={<LinkIcon className="h-3.5 w-3.5" />} title="Custom name" />
          <Button variant="quiet"
            type="button"
            onClick={resetToSuggested}
            className="min-h-11 rounded-lg bg-secondary/[0.06] px-2.5 text-[11px] font-semibold text-foreground/60 hover:text-foreground flex items-center gap-1 transition"
          >
            <RefreshCw className="h-3 w-3" /> Reset
          </Button>
        </div>
        <div className="flex items-center gap-2 rounded-[16px] bg-background/30 border border-border/[0.08] pl-1.5 pr-1.5 h-12 focus-within:border-primary/60 focus-within:shadow-none transition">
          <span className="text-[12px] font-medium text-foreground/45 shrink-0 rounded-[10px] bg-secondary/[0.06] px-2 h-8 inline-flex items-center">cutzioo.com/</span>
          <input
            value={customSlug}
            onChange={(e) => setCustomSlug(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                updateSlug();
              }
            }}
            placeholder={suggestedSlug || "your-name"}
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-foreground placeholder:text-foreground/25 outline-none"
          />
          <Button variant="quiet"
            type="button"
            onClick={updateSlug}
            disabled={isGenerating || customSlug.trim().length === 0}
            className="text-[12px] font-semibold px-3.5 h-11 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 disabled:opacity-40 transition"
          >
            Save
          </Button>
        </div>
        {suggestedSlug && customSlug !== suggestedSlug && (
          <p className="text-[11px] text-foreground/40">
            Suggested from your business:{" "}
            <Button variant="quiet"
              onClick={resetToSuggested}
              className="text-foreground/70 underline underline-offset-2"
            >
              {suggestedSlug}
            </Button>
          </p>
        )}
      </div>


      <details className="group border-t border-border pt-3">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-semibold text-foreground">Booking preferences<ChevronDown className="h-4 w-4 group-open:rotate-180" /></summary>
        <div className="space-y-4 pt-3">
      {/* Language */}
      <div className={cn(SECTION_CARD, "space-y-3")}>
        <SectionTitle
          icon={<Globe className="h-3.5 w-3.5" />}
          title="Booking language"
          subtitle="Used on your booking link and confirmation emails."
        />
        <div className="grid grid-cols-2 gap-2">
          {BOOKING_LANGUAGES.map((l) => {
            const active = bookingLocale === l.value;
            return (
              <Button variant="quiet"
                key={l.value}
                type="button"
                onClick={() => saveLocale(l.value)}
                className={cn(
                  "h-12 rounded-[16px] border px-3.5 flex items-center gap-2 text-[13px] font-medium transition",
                  active
                    ? "bg-primary/[0.12] border-primary/50 text-foreground shadow-none"
                    : "bg-background/25 border-border/[0.06] text-foreground/60 hover:text-foreground hover:border-border/15"
                )}
              >
                <span className="truncate">{l.label}</span>
                {active && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                    <Check className="h-3 w-3 text-foreground" strokeWidth={3} />
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Theme */}
      <div className={cn(SECTION_CARD, "space-y-4 overflow-hidden")}>
        <div className="flex items-center justify-between">
          <SectionTitle icon={<Crown className="h-3.5 w-3.5" />} title="Button colour" />
          {!isPremium && (
            <span className="text-[11px] flex items-center gap-1 text-primary font-medium">
              <Crown className="w-3 h-3" /> Pro
            </span>
          )}
        </div>

        {isPremium && (
          <>
            <Button variant="flat" className={cn("w-full", BUTTON_COLORS.find((c) => c.value === bookingTheme)?.tw)} disabled>Book now</Button>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {BUTTON_COLORS.map((c) => {
                const active = bookingTheme === c.value;
                return (
                  <Button variant="quiet"
                    key={c.value}
                    type="button"
                    onClick={() => setBookingTheme(c.value)}
                    className={cn(
                      "h-10 rounded-[18px] border-2 transition flex items-center justify-center",
                      active ? "border-primary" : "border-transparent"
                    )}
                    title={c.label}
                  >
                    <div className={cn("w-6 h-6 rounded-full", c.tw)} />
                  </Button>
                );
              })}
            </div>
          </>
        )}

        {isPremium ? (
          <div className="flex items-center gap-2 px-1">
            <Label className="text-[11px] font-semibold uppercase tracking-normal text-foreground/40">Brand color</Label>
            <input
              type="color"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="w-8 h-8 rounded-full overflow-hidden border border-border/[0.08] bg-transparent cursor-pointer"
            />
          </div>
        ) : (
          <p className="px-1 text-[11px] text-foreground/40">
            Upgrade to Pro for custom button colours.
          </p>
        )}
      </div>

      {/* Website design request */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative overflow-hidden rounded-lg border border-border/[0.08] bg-card p-4 space-y-3"
      >
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-10 w-10 shrink-0 rounded-[14px] bg-primary shadow-none flex items-center justify-center text-foreground">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-foreground">Need a full website?</p>
              <p className="text-[12px] text-foreground/45">Request a custom design for your brand.</p>
            </div>
          </div>
          <Button variant="quiet"
            type="button"
            onClick={requestWebsiteDesign}
            className="h-9 shrink-0 px-4 rounded-full bg-secondary text-secondary-foreground text-[13px] font-semibold active:scale-[0.98] transition"
          >
            {showWebsiteInfo ? "Hide" : "Request"}
          </Button>
        </div>
        <AnimatePresence>
          {showWebsiteInfo && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="relative pt-3 border-t border-border/10">
                <p className="text-[13px] text-foreground/70">Send your details to</p>
                <a
                  href="mailto:hello@cutzioo.com?subject=Website%20design%20request"
                  className="mt-1 inline-flex items-center gap-2 text-[14px] font-medium text-primary transition"
                >
                  <Mail className="h-4 w-4" /> hello@cutzioo.com
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

        </div>
      </details>

      {/* Save */}
      <div
        className={cn(
          stickySave &&
            "sticky bottom-0 z-20 -mx-4 border-t border-border/[0.08] bg-background/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:static md:mx-0 md:border-0 md:bg-transparent md:p-0"
        )}
      >
        <Button variant="flat"
          onClick={updateSlug}
          disabled={isGenerating || customSlug.trim().length === 0}
          className="w-full h-12 rounded-full bg-primary text-foreground text-[15px] font-semibold text-primary-foreground flex items-center justify-center gap-2 shadow-none disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="w-4 h-4" strokeWidth={2.5} /> Save
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
};

const SHARE_TARGETS: { key: SharePlatform | "instagram" | "image"; label: string; Icon: typeof Mail }[] = [
  { key: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "x", label: "X", Icon: Twitter },
  { key: "telegram", label: "Telegram", Icon: Send },
  { key: "sms", label: "SMS", Icon: MessageSquare },
  { key: "email", label: "Email", Icon: Mail },
  { key: "image", label: "Save image", Icon: ImageDown },
];

const SECTION_CARD =
  "rounded-lg bg-card border border-border/[0.07] p-4 shadow-none";

function SectionTitle({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-primary/[0.12] text-primary ring-1 ring-primary/20">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-foreground leading-tight">{title}</p>
        {subtitle && <p className="text-[11px] text-foreground/45 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

function OptionRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 h-12">
      <span className="text-[14px] text-foreground">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function BookingLinkSkeleton() {
  const bar = "bg-secondary/[0.06] rounded-md animate-pulse";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-1">
        <div className="h-10 w-10 rounded-2xl bg-secondary/[0.06] animate-pulse" />
        <div className="space-y-2 flex-1">
          <div className={cn(bar, "h-3 w-24")} />
          <div className={cn(bar, "h-2.5 w-40")} />
        </div>
      </div>
      <div className="rounded-2xl bg-secondary/[0.04] border border-border/10 p-4 space-y-3">
        <div className={cn(bar, "h-2.5 w-16")} />
        <div className={cn(bar, "h-4 w-3/4")} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="h-10 rounded-[18px] bg-secondary/[0.05] animate-pulse" />
          <div className="h-10 rounded-[18px] bg-secondary/[0.05] animate-pulse" />
        </div>
      </div>
      <div className="rounded-2xl bg-secondary/[0.04] border border-border/10 p-4 space-y-3">
        <div className={cn(bar, "h-2.5 w-20")} />
        <div className="h-12 rounded-[18px] bg-secondary/[0.05] animate-pulse" />
      </div>
      <div className="rounded-2xl bg-secondary/[0.04] border border-border/10 divide-y divide-white/5 overflow-hidden">
        <div className="h-12 animate-pulse bg-secondary/[0.02]" />
        <div className="h-12 animate-pulse bg-secondary/[0.02]" />
      </div>
      <div className="h-12 rounded-2xl bg-secondary/[0.06] animate-pulse" />
    </div>
  );
}

export default BookingLinkGenerator;
