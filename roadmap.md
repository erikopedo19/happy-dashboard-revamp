# Current work

- [x] Rebuild the Reports "Chair health" poles as flat tap-to-read bars; checked with sample numbers at 320/430px, with and without reduced motion.
- [x] Phone app loading: one loader instead of two, dropped as soon as the screen is ready; Quick view shows the app instead of an endless spinner (checked).
- [x] Remove the lock-screen booking widget so the phone app can build; awaiting owner confirmation.
- [ ] Apple Wallet card on booking pages: built, deployed and 3 tests pass; button stays hidden until the owner adds the Apple pass certificate (secrets APPLE_PASS_P12_BASE64, APPLE_PASS_P12_PASSWORD). Real pass on an iPhone unverified.
- [ ] Upload the phone app to TestFlight: owner presses Publish -> App Store and connects App Store Connect; publish the website first so the app shows these changes.

- [x] Simplify the Agenda appointment drawer to essentials, remove drawer/button glows, and switch rose action buttons to flat dark Apple-style controls.
- [x] Verify drawer open/expand/close in isolated fixtures at 320/430/1280px, light/dark and reduced motion; verify actual Pricing and welcome buttons. Three Agenda handle regression tests pass.
- [ ] Verify updated Agenda drawers with a real signed-in account; blocked by the unavailable external Supabase session.

- [x] Restore tap-only QR access directly in Booking Link, remove booking button glow, and refresh the login background; phone/desktop login and isolated QR open/reveal/close checked. Signed-in booking-page verification remains unavailable without an external Supabase session.

- [x] Refresh account, booking, membership, review, marketing and owner emails with the Cutzioo PNG logo and a shared minimal design; deployed 13 functions, checked 29 sample variants at 320/430/800px (87 checks), and passed 48 existing rule tests. Actual inbox rendering remains unverified; no customer emails were sent during design testing.

- [x] Polish phone navigation with a compact icon launcher, readable dock labels and reduced-motion-aware feedback; verified menu/navigation in isolated UI fixtures at 320, 375 and 430px in both themes.
- [ ] Verify the new phone navigation with a real signed-in account and physical iPhone haptics; blocked by unavailable external Supabase session and device runtime.

- [x] Recheck published Pro purchase consent and sign-in handoff; 37 purchase, access, cancellation and reminder regression checks pass (2026-11-25).
- [x] Inspect live reminder records: daily job ran November 25; latest reminder recorded November 22. No checkout attempts or provider-linked member plans found.
- [ ] Complete a real Pro purchase and verify unlocked access and received emails; account erikballiu19@gmail.com confirmed on Free with no Stripe plans (2026-11-26); waits on user-entered card payment. External Supabase does not provide a signed-in test session. Auto-renewing plans receive receipts, not expiry reminders; ending-plan reminders currently use a three-day window.

- [x] Add Superadmin cancellation for member subscriptions, including PayPal paid through Stripe, with confirmation and provider-backed status.
- [x] Verify administrator-only cancellation and existing member cancellation safeguards; 37 regression tests pass, live unauthorized calls rejected, mobile/desktop confirmation and retry checked with fixtures.
- [ ] Verify Superadmin cancellation against a real member and received email; blocked by unavailable signed-in session on external Supabase.

- [x] Cancel button for every Pro membership (paid and gifted); cancelling stops every live plan so nothing is charged afterwards.
- [x] Minimal redesign of the Pro upgrade screens.

- [x] PayPal on booking pages: client pays the barber's own PayPal directly (barber adds PayPal email in Settings).
- [ ] Switch PayPal connection from test (sandbox) to live; waits on owner's live PayPal app.
- [x] Fix Stripe booking-payment issues (connect country, tax, multi-service amount, error messages).
- [ ] PayPal as a payment option for the Pro subscription: code ready; waits on owner turning on PayPal in Stripe Dashboard → Payment methods.
- [x] Clear, working Cancel option for Stripe Pro subscriptions (also when a payment failed).
- [x] "Pro expires soon" emails only for members whose Pro is really ending (cancelled or gifted).

- [ ] Make website style choices change the public site.
- [ ] Make multi-service bookings reserve their full length and total price.
- [ ] Daily morning AI briefing email from yesterday's sales, bookings and open tasks; recipient and task source to confirm.

- [x] Simplify subscription tabs and state-specific renewal, cancellation, and payment controls.
- [x] Require purchase-terms consent and disclose renewal, cancellation, and statutory refund rights.
- [x] Audit subscription lifecycle; 12 billing tests and 3 status tests pass.
- [ ] Verify signed-in checkout, cancellation and renewal end-to-end; external Supabase session unavailable.
- [x] Prevent double subscription charges; stopped the duplicate unpaid subscription.
- [ ] Decide whether to refund one overlapping €8.99 charge; awaiting owner decision.
- [ ] Lovable payments installation; blocked because it requires Lovable Cloud and this app uses its own connected backend and Stripe.

- [x] Repair subscription controls when no manageable recurring plan exists; three regression tests pass.
- [x] Repair team invitations and preserve selected pages when accepting; schema verified, two validation tests pass, email function deployed.
- [x] Verify regression checks and compilation.
- [ ] Verify these two fixes signed-in and confirm invitation email receipt; blocked by unavailable external Supabase session.

- [x] Repair logged Agenda organization-permission errors and the empty-state Create booking button; pass five permission regression checks and preview compilation.
- [ ] Verify Agenda booking creation end-to-end; blocked by unavailable signed-in session on external Supabase.

- [x] Repair subscription payment, renewal, cancellation, and return-to-app synchronization.
- [x] Implement renewal/cancellation emails, retry tracking, and duplicate protection; deploy payment functions.
- [x] Pass nine lifecycle tests, verify unauthenticated rejection, confirm €8.99 pricing, enable billing portal, and check public checkout behavior.
- [x] Save Stripe notification signing secret and verify deployed signature acceptance with a harmless event (200 acknowledged).
- [ ] Verify signed-in payment, renewal, cancellation, and received emails end-to-end; external Supabase session and safe payment test account unavailable.

- [x] Remove the decorative gradient from Reports.
- [x] Redesign Manage Subscription as a functional Apple-style Settings list.
- [x] Verify the updated screens and build status.
- [x] Make the mobile Settings list and every subpage scroll reliably.
- [x] Add a subscription summary tab with current plan details.
- [x] Offer and save a salon choice during onboarding.
- [x] Fix security findings (tightened organizations insert, blocked-slots read, story uploads; ignored intentional-public ones).
- [x] Show images on rent/staff listings (scrape og:image in find-listings, render in Aggelies cards).
- [x] Polish the existing Expo shell with theme-aware chrome and smooth loading recovery.
- [x] Add the supplied stepper to team creation and connect email invitations.
- [x] Check public invitation capture, invitation validation tests, Expo syntax, and preview build.
- [ ] Verify signed-in team creation and received invitation email; blocked by unavailable external Supabase test session.
- [ ] Verify Expo on a physical iPhone; blocked by unavailable device runtime.
## Open
- [ ] Help create first ad campaign (user asked 2026-10-16); no ad accounts linked yet, snapshot empty
