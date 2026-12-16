# Platform Security & Remediation Walkthrough

# Security Summary

## Reviewed Areas

- `server.ts` & `lib/serverSecurityCore.ts` — Express API server, proxy-trust and rate-limiting controls, server-verified payment gateway settlement, authoritative stay/platform booking calculation, supplier API authorization, OpenRouter model allowlisting, tokenized card validation, deduplicated property view tracking, and WebSocket `/api/live` authentication and connection limits.
- `supabase/migrations/001_afriestate_consolidated_backend.sql` — Single canonical database migration replacing nine fragmented root SQL scripts, adding row-level security, account-standing checks (`status`, `is_wallet_frozen`, `can_publish`), trigger-protected listing and booking columns, private storage bucket policies (`kyc-documents`, `user-documents`), role-guarded governance tables, and `service_role`-only financial and view-counter writes.
- `lib/supabase.ts`, `lib/data.ts`, `lib/kyc.ts`, `lib/banking.ts`, `lib/carV1.ts`, `lib/ai.ts`, `lib/http.ts` — Environment-only Supabase configuration without hardcoded credentials, authenticated server-route writes for bookings and financial actions, explicit failure surfacing on uploads and RPCs, and strict error handling.
- `contexts/PlatformStateContext.tsx`, `contexts/AdminStateContext.tsx`, `components/dashboards/SuperAdminDashboard.tsx`, `components/PropertyFormModal.tsx`, `components/KycVerificationPanel.tsx`, `components/pages/AuthPage.tsx`, `components/payments/PaymentSettlementPanel.tsx`, `components/flights/FlightBookingFlow.tsx`, `components/stay/StayModals.tsx` — Removal of forged client receipts, self-issued verification/featured flags, browser-controlled governance overrides, and unverified KYC approvals.
- `App.tsx`, `components/VRTourModal.tsx`, `vite.config.ts`, `tests/security.test.ts`, `.github/workflows/ci.yml` — Route/modal code-splitting (`React.lazy` + `manualChunks`), production bundle cleanup, security unit tests, and continuous integration checks.

## Issues Resolved

| Risk Area | Remediation Applied |
| :--- | :--- |
| Server-Verified Payments & Protected Receipts | `/api/payments/settle` requires authentication and active standing, verifies transactions against real Stripe, Paystack, or Flutterwave secrets on the server (returning HTTP `503` when no gateway secret is configured), writes verified `payment_settlements` rows exclusively via `service_role`, and rejects browser-created financial receipts via database policies. |
| Server-Calculated Booking Totals & Status | Stay and platform bookings compute subtotals, taxes, and status strictly on the server (`/api/bookings/stays`, `/api/bookings/platform`, and `computeAuthoritativeStayTotals`) and verify matching settled payments before marking a booking `Confirmed`. Database `WITH CHECK` policies and triggers pin financial amounts and status columns on user updates. |
| Listing Verification, Featured Boost & Ownership Integrity | Removed client-controlled `featured` and `verified` defaults from `PropertyFormModal.tsx` and client insert payloads. Database policies reject `owner_id IS NULL` and unprivileged `can_publish` accounts, while triggers pin `featured`, `verified`, `status`, and `verification_details` so only moderation or paid server boosts can elevate listings. |
| Supplier API, AI & Web3 Authorization + Model Allowlist | Enforced authentication and active-account checks across `/api/travel/*`, `/api/gemini/*`, `/api/ai/*`, `/api/web3/*`, `/api/secrets/rotation-status`, and `/api/compliance/*`. Added booking-ownership verification on hotel/car booking endpoints and locked `mapOpenRouterModel` strictly to `ALLOWED_OPENROUTER_MODELS` and `ALLOWED_ALTERNATIVE_AI_MODELS`. |
| Non-Spoofable Rate Limiting | Restricted `trust proxy` to explicit `TRUST_PROXY_HOPS` or verified single-hop Cloud Run ingress proxies (`169.254.x.x` / `10.x.x.x`), ignoring spoofable `X-Forwarded-For` headers on direct connections, and disabled `X-Powered-By`. |
| Elimination of Server-Side Raw PAN & CVV Handling | Rejected raw `cardNumber` (>4 digits) and `cardCvv` across all banking, payout, and settlement endpoints via `rejectRawCardSensitiveFields`, accepting only tokenized references (`cardLast4`, `cardBrand`, `cardExpiry`, or gateway `paymentToken`). |
| Database Enforcement of Account Standing, KYC & Storage | Enforced `profiles.status`, `is_wallet_frozen`, and `can_publish` inside RLS policies and server routes. Marked `kyc-documents` and `user-documents` storage buckets private with owner/admin signed-URL policies, wired KYC document uploads to private storage and `submit_kyc_verification` RPC (`Pending` review status), and prevented client-side instant `Approved` KYC or immediate public `agent` role self-granting. |
| Admin Governance Isolation & Truthful Financial Ledger | Split sensitive `user_overrides` out of public governance into a `super_admin`-only `user_governance_overrides` table, exposed only sanitized public flags via `GET /api/governance/public`, removed insecure `localStorage` governance overrides, replaced hardcoded Super Admin seed revenue with settled `payment_settlements` totals vs. clearly labeled projected estimates, and moved view counting to `POST /api/properties/:id/view` (`service_role` only). |
| Hardcoded Config, Demo Content, WebSocket, Tests & Bundle Size | Removed hardcoded Supabase project URL/anon JWT fallbacks, scrubbed Rickroll placeholder URLs, gated local catalog demo listings behind dev opt-in, authenticated WebSocket `/api/live` connections (with account standing check and 2-socket / 10-minute limits), consolidated SQL into one migration, deleted leftover root debug/SQL scripts, updated runtime dependencies (`0` production audit issues), added automated security unit tests (`npm test`), and split heavy routes and Three.js chunks. |

---

## PoC Verification

All checks below ran live against the updated application and local Express server (`http://127.0.0.1:3000`):

1. **Unauthenticated Endpoint Protection (HTTP `401`)**
   - `GET /api/secrets/rotation-status` -> `401`
   - `POST /api/payments/settle` -> `401`
   - `POST /api/travel/hotel-v6/book` -> `401`
   - `POST /api/gemini/generate` -> `401`
   - `POST /api/banking/visa-card-validation` -> `401`
   - `POST /api/compliance/requests` -> `401`
   - `POST /api/web3/rpc` -> `401`
   - `POST /api/bookings/stays` -> `401`

2. **Public Governance Isolation & Security Headers**
   - `GET /api/governance/public` -> `200`, `user_overrides` / `userOverrides` absent (`false`), `X-Powered-By` header absent (`null`).

3. **Non-Spoofable Rate Limiter Probe**
   - Sent 65 rapid `POST /api/security/verify-hash` requests with rotating `X-Forwarded-For: 203.0.113.<n>` headers.
   - Server enforced the socket connection bucket regardless of header rotation and returned HTTP `429` at request #61.

4. **Authenticated WebSocket Bridge (`/api/live`)**
   - Connected an unauthenticated WebSocket client to `ws://127.0.0.1:3000/api/live` using protocol `afriestate-live`.
   - Server rejected the session with `{"type":"error","error":"Authentication required for Live voice sessions."}` and closed the socket with code `1008` (`Authentication required`).

5. **Static Checks, Security Unit Tests & Production Build**
   - `npm run typecheck && npm run lint`: `tsc --noEmit` completed with 0 errors.
   - `npm test`: All 5 security unit tests passed (`mapOpenRouterModel` allowlisting, `computeAuthoritativeStayTotals` pricing math, `rejectRawCardSensitiveFields` PAN/CVV rejection, `resolveClientBucketIp` IP resolution, and `sanitizeSafeUrl` / `escapeCsvCell` protections).
   - `npm audit --omit=dev`: Reported 0 production dependency vulnerabilities.
   - `npm run build` (`vite build`): Compiled cleanly with code-split route chunks and isolated `three`, `supabase`, `maps`, `icons`, and `markdown` vendor chunks.
