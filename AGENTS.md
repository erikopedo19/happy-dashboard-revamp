Business onboarding uses the existing profile `freelancer_mode` and `business_name` fields for solo versus salon setup; keep both the public onboarding draft and first-login setup aligned so no new schema or role is needed.
Mobile Settings subpages use their own full-height scrolling area without locking document scrolling, preventing stale scroll locks after overlays close.
Mobile pages use a fixed `h-[100dvh]`/`h-screen` shell with an inner `overflow-y-auto` region — never let the document itself scroll, and never leave a `transform`/`filter`/`animation-fill-mode` on `body`, `html`, or `#root` (it becomes the containing block for portaled `position:fixed` UI like the dock and pins it to the document bottom).
npm installs require `--legacy-peer-deps` (`devignerui` wants tailwind >=4 while the app is on tailwind 3); keep `@heroui/theme` installed at top level so nested `@heroui/system-rsc` resolves it. Verify with `npm run build`.
Expo dev shell lives in `expo/`; if Expo Go shows "couldn't connect to server" on Windows LAN (virtual adapters pick the wrong IP), use `npm run tunnel` — `@expo/ngrok` is installed for that.
Expo marks the document as native before first paint and relays theme changes to native chrome so safe areas and status bars match the web app.
Team setup uses a dedicated guided dialog; email invitations grant organization membership through the existing invitation RPC, not squad membership, because squads contain stylist records.
Invitations use organizations.id and accepted_at; acceptance copies selected page access and verifies the recipient and expiry to prevent lost permissions or unauthorized membership.
Membership checkout and management use authenticated Edge Functions and the shared billing service; Stripe is authoritative, so local-only cancellation RPCs must never change renewal settings.
Superadmin cancellation uses the same membership management function with a server-verified administrator grant and an Auth-resolved target; gift controls cannot edit live provider plans, preventing access-only revocation from leaving charges running.
Billing emails use a service-only delivery ledger and stable invoice/cancellation keys; this prevents duplicate confirmation emails across webhook retries and app synchronization.
Organization checks used by RLS keep signed-in execute access through public invoker wrappers over private definer functions; revoking those wrappers breaks Agenda-related reads.
`npm run build` regenerates `public/sitemap.xml` first (`scripts/generate-sitemap.mjs`, one `/b/:slug` entry per `list_public_profiles` row); it never fails the build if Supabase is unreachable. Page SEO goes through `src/components/Seo.tsx` (title, description, og image, JSON-LD) — don't add duplicate canonical/robots tags to index.html.
Subscription checkout requires the current server-validated terms version and reuses one pending checkout per user; this records purchase consent and prevents duplicate paid subscriptions.
Replaced or ended subscriptions cannot overwrite a member's different live subscription; this keeps duplicate cleanup from removing paid access.
Booking PayPal uses the platform's PayPal app with each barber's PayPal email as payee, and marks a booking paid only after a server-side capture matches amount, currency and payee; this keeps barbers' money out of the platform account.
Pro subscription payment methods (including PayPal) come from Stripe Checkout's dashboard-managed methods, not a separate PayPal billing flow, so Stripe stays the single source of truth for renewals and cancellations.
Cancelling a past-due Pro plan ends it immediately and voids its open invoices; paid-up plans cancel at period end.
- Cancelling Pro stops every live Stripe plan the member has (not only the newest), and gifted Pro cancels server-side via `subscribers.pro_cancelled_at`; this guarantees no charge after cancelling.
Mobile navigation uses semantic surface tokens and accessible dialog primitives; dock targets stay at least 44px and retain labels when compact to keep phone navigation usable.
Customer email templates share `_shared/email-design.ts` tokens and a table-based branded layout; inline styles and a public PNG logo keep transactional emails compatible with mail clients.
Booking Link embeds the shared BookingQR controls using the saved public URL; QR scenes initialize only after a tap, avoiding overlays while editing the link.

Primary action buttons use shared action tokens rather than brand-accent fills; this keeps dark flat buttons consistent across themes.
Appointment drawers retain the last appointment during exit and fetch only summary details with a short cache; this avoids abrupt closing and unnecessary history loading.
Apple Wallet passes are signed server-side from the pass certificate secret, which also supplies the pass type and team; the booking-page button renders only when the function reports it configured, so customers never hit an unsigned pass.
