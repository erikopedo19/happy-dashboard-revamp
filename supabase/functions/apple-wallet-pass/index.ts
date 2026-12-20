import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import forge from "npm:node-forge@1.3.1";
import { PASS_IMAGES } from "./assets.ts";
import { buildPassJson, buildPkpass, credentialsFromP12, type PassCredentials, type WalletBooking } from "./pass.ts";

const SITE_URL = (Deno.env.get("APP_URL") || "https://cutzioo.com").replace(/\/$/, "");
const WWDR_URL = "https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer";

const Query = z.object({ token: z.string().min(16).max(200).regex(/^[A-Za-z0-9_-]+$/) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

let cachedCreds: PassCredentials | null = null;
let cachedWwdr: forge.pki.Certificate | null = null;

const configured = () => !!Deno.env.get("APPLE_PASS_P12_BASE64");

function credentials(): PassCredentials {
  if (!cachedCreds) {
    cachedCreds = credentialsFromP12(Deno.env.get("APPLE_PASS_P12_BASE64") ?? "", Deno.env.get("APPLE_PASS_P12_PASSWORD") ?? "");
  }
  return cachedCreds;
}

// Apple's public intermediate certificate; it must travel inside every signature.
async function wwdr(): Promise<forge.pki.Certificate> {
  if (!cachedWwdr) {
    const res = await fetch(WWDR_URL);
    if (!res.ok) throw new Error(`wwdr_unavailable_${res.status}`);
    const der = new Uint8Array(await res.arrayBuffer());
    let binary = "";
    for (const byte of der) binary += String.fromCharCode(byte);
    cachedWwdr = forge.pki.certificateFromAsn1(forge.asn1.fromDer(binary));
  }
  return cachedWwdr;
}

const decode = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") return json({ error: "method_not_allowed" }, 405);

  const url = new URL(req.url);
  if (url.searchParams.has("check")) return json({ configured: configured() });

  const parsed = Query.safeParse({ token: url.searchParams.get("token") ?? "" });
  if (!parsed.success) return json({ error: "invalid_token" }, 400);
  if (!configured()) return json({ error: "wallet_not_configured" }, 503);

  try {
    // The booking's private link token is the caller's proof; the same lookup the booking page uses.
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data, error } = await supabase.rpc("get_appointment_by_token", { _token: parsed.data.token });
    if (error || !data) return json({ error: "booking_not_found" }, 404);
    const booking = data as WalletBooking;
    if (booking.status === "cancelled") return json({ error: "booking_cancelled" }, 409);

    const creds = credentials();
    const passJson = buildPassJson(booking, `${SITE_URL}/manage/${parsed.data.token}`, creds);
    const files: Record<string, Uint8Array> = { "pass.json": new TextEncoder().encode(JSON.stringify(passJson)) };
    for (const [name, base64] of Object.entries(PASS_IMAGES)) files[name] = decode(base64);

    const pkpass = buildPkpass(files, creds, await wwdr());
    return new Response(pkpass as unknown as BodyInit, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/vnd.apple.pkpass",
        "Content-Disposition": 'attachment; filename="booking.pkpass"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("apple-wallet-pass failed:", err instanceof Error ? err.message : err);
    return json({ error: "pass_failed" }, 500);
  }
});
