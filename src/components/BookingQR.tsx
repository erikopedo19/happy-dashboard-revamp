import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import BookingQR3D from "@/lib/booking-qr-3d";
import { Loader2, Share2, RefreshCw, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateBookingFlyer } from "@/lib/generateBookingFlyer";
import { shareFile, shareLink } from "@/lib/share";

interface BookingQRProps {
  url: string;
  businessName?: string | null;
  isPremium: boolean;
}

export function BookingQR({ url, businessName, isPremium }: BookingQRProps) {
  const { toast } = useToast();
  const sceneRef = useRef<any>(null);
  useEffect(() => () => { sceneRef.current?.destroy?.(); sceneRef.current = null; }, []);
  const [qr, setQr] = useState<{ url: string; data: string } | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [sharing, setSharing] = useState(false);
  const displayName = businessName?.trim() || "Cutzioo";

  useEffect(() => {
    if (!isPremium || !url) return;
    let cancelled = false;
    setError(false);
    QRCode.toDataURL(url, { width: 600, margin: 4, errorCorrectionLevel: "M" })
      .then((data) => { if (!cancelled) setQr({ url, data }); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [isPremium, url, retry]);

  if (!isPremium) return <p className="py-6 text-center text-muted-foreground">QR flyers are included with Pro.</p>;
  const ready = qr?.url === url ? qr.data : null;
  const showQr = () => {
    if (!url || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!sceneRef.current) sceneRef.current = new BookingQR3D({ url, name: displayName, title: "Scan to book", readyTitle: "Preparing your code", theme: "auto" });
    sceneRef.current.setUrl(url);
    sceneRef.current.open();
  };

  const handleShare = async () => {
    if (!ready || sharing) return;
    setSharing(true);
    try {
      const blob = await (await fetch(ready)).blob();
      const flyer = await generateBookingFlyer(blob, displayName, url.replace(/^https?:\/\//, ""));
      const filename = `qr-${displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "booking"}.png`;
      const result = await shareFile(flyer, filename, { title: `Book with ${displayName}`, text: `Scan to book with ${displayName}` });
      if (result === "downloaded") toast({ title: "Flyer saved" });
      else if (result === "unsupported" && (await shareLink({ title: `Book with ${displayName}`, url })) === "copied") toast({ title: "Link copied" });
    } catch {
      toast({ title: "Couldn't create flyer", variant: "destructive" });
    } finally { setSharing(false); }
  };

  return (
    <section className="space-y-5 text-center">
      <h2 className="text-xl font-semibold text-foreground">{displayName}</h2>
      <div className="mx-auto flex aspect-square w-full max-w-[280px] items-center justify-center overflow-hidden rounded-lg border border-border bg-card">
        {ready ? <img src={ready} alt={`Scan to book with ${displayName}`} className="h-full w-full" /> : error ?
          <Button variant="quiet" onClick={() => setRetry((n) => n + 1)}><RefreshCw />Retry</Button> :
          url ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : <p className="p-4 text-sm text-muted-foreground">Save your booking link first</p>}
      </div>
      <p className="break-all text-sm text-muted-foreground">{url.replace(/^https?:\/\//, "")}</p>
      <Button variant="quiet" onClick={showQr} disabled={!ready} className="w-full sm:w-auto"><QrCode />Show QR code</Button>
      <Button variant="flat" onClick={handleShare} disabled={!ready || sharing} className="w-full sm:w-auto">
        {sharing ? <Loader2 className="animate-spin" /> : <Share2 />}Share flyer
      </Button>
    </section>
  );
}
