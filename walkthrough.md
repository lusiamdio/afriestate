# Platform Security & Remediation Walkthrough

# Security Summary

## Reviewed Areas

- `server.ts` & `lib/serverSecurityCore.ts` — Express API server, proxy-trust and rate-limiting controls, Super Admin DB-profile authority verification (`isVerifiedSuperAdminProfile`), server-verified payment gateway settlement (`ALLOWED` category matching & authoritative short-stay totals), supplier API authorization, strict model allowlisting across OpenRouter (`ALLOWED_OPENROUTER_MODELS`), OpenAI (`ALLOWED_OPENAI_MODELS`), and video (`ALLOWED_VIDEO_MODELS`), tokenized card validation, deduplicated property view tracking, authenticated integration health/provider diagnostics, and WebSocket `/api/live` authentication and connection limits.
- `supabase/migrations/001_afriestate_consolidated_backend.sql` — Single canonical database migration replacing nine fragmented root SQL scripts, adding row-level security, consistent account-standing checks (`status` excluding `'Suspended'` and `'Restricted'`, `is_wallet_frozen`, `can_publish`, `has_approved_kyc`), DB-authoritative `is_super_admin()` checks, trigger-protected listing and booking columns, private storage bucket policies (`kyc-documents`, `user-documents`), role-guarded governance tables, and `service_role`-only financial and view-counter writes.
- `lib/supabase.ts`, `lib/data.ts`, `lib/kyc.ts`, `lib/banking.ts`, `lib/carV1.ts`, `lib/ai.ts`, `lib/http.ts` — Environment-only Supabase configuration without hardcoded credentials, authenticated server-route writes for bookings and financial actions, aligned database column/enum payloads (`pending_review` service status and `owner_id` on `user_documents`), live Supabase-backed hotel registrations and investor vault/distribution queries without hardcoded mock arrays, explicit failure surfacing on uploads and RPCs, and strict error handling.
- `contexts/PlatformStateContext.tsx`, `contexts/AdminStateContext.tsx`, `components/dashboards/SuperAdminDashboard.tsx`, `components/dashboards/investor/InvestorReturns.tsx`, `components/dashboards/investor/InvestorDocuments.tsx`, `components/widgets/EmbeddedWidgetToolkit.tsx`, `components/PropertyFormModal.tsx`, `components/KycVerificationPanel.tsx`, `components/pages/AuthPage.tsx`, `components/payments/PaymentSettlementPanel.tsx`, `components/flights/FlightBookingFlow.tsx`, `components/stay/StayModals.tsx` — Removal of forged client receipts, self-issued verification/featured flags, untrusted realtime broadcast state mutations, client synthetic download blobs, stale cookie-consent widgets, and unverified KYC approvals.
- `App.tsx`, `components/VRTourModal.tsx`, `vite.config.ts`, `tests/security.test.ts`, `.github/workflows/ci.yml` — Route/modal code-splitting (`React.lazy` + `manualChunks`), production bundle cleanup, expanded automated security unit tests, and continuous integration checks.

## Issues Resolved

| Risk Area | Remediation Applied |
| :--- | :--- |
| Server-Verified Payments & Category-Matched Receipts | `/api/payments/settle` requires authentication and active standing, verifies transactions against real Stripe, Paystack, or Flutterwave secrets on the server (returning HTTP `503` when no gateway secret is configured), enforces authoritative short-stay calculation whenever a `roomId` is supplied, writes verified `payment_settlements` rows exclusively via `service_role`, verifies matching `booking_category` on settlement lookups, and rejects browser-created financial receipts via database policies. |
| Server-Calculated Booking Totals & Status | Stay and platform bookings compute subtotals, taxes, and status strictly on the server (`/api/bookings/stays`, `/api/bookings/platform`, and `computeAuthoritativeStayTotals`) and verify matching category-scoped settled payments before marking a booking `Confirmed`. Database `WITH CHECK` policies and triggers pin financial amounts and status columns on user updates. |
| Super Admin Authority & Account Standing Sync | Updated `isVerifiedSuperAdminProfile` and SQL `is_super_admin()` so a `profiles` row is always authoritative and stale JWT `app_metadata` roles cannot grant admin rights to demoted, `Suspended`, or `Restricted` accounts. Aligned SQL helpers (`is_active_account`, `is_financial_active_account`, `can_publish_listings`, `has_approved_kyc`) to block `Restricted` accounts uniformly while allowing non-suspended owners to view their own KYC status. |
| Listing Verification, Featured Boost & Ownership Integrity | Removed client-controlled `featured` and `verified` defaults from `PropertyFormModal.tsx` and client insert payloads. Database policies reject `owner_id IS NULL` and unprivileged `can_publish` accounts, while triggers pin `featured`, `verified`, `status`, and `verification_details` so only moderation or paid server boosts can elevate listings. |
| Supplier API, AI, Diagnostics & Web3 Authorization + Model Allowlists | Enforced authentication and active-account checks across `/api/travel/*`, `/api/gemini/*`, `/api/ai/*`, `/api/web3/*`, `/api/secrets/rotation-status`, `/api/compliance/*`, `/api/ai/providers` (`requireActiveAccount`), and `/api/integrations/health` (`requireSuperAdmin`). Locked model mapping across `ALLOWED_OPENROUTER_MODELS`, `ALLOWED_ALTERNATIVE_AI_MODELS`, `ALLOWED_OPENAI_MODELS`, and `ALLOWED_VIDEO_MODELS`. |
| Non-Spoofable Rate Limiting | Restricted `trust proxy` to explicit `TRUST_PROXY_HOPS` or verified single-hop Cloud Run ingress proxies (`169.254.x.x` / `10.x.x.x`), ignoring spoofable `X-Forwarded-For` headers on direct connections, and disabled `X-Powered-By`. |
| Elimination of Server-Side Raw PAN & CVV Handling | Rejected raw `cardNumber` (>4 digits) and `cardCvv` across all banking, payout, and settlement endpoints via `rejectRawCardSensitiveFields`, accepting only tokenized references (`cardLast4`, `cardBrand`, `cardExpiry`, or gateway `paymentToken`). |
| Database Schema Alignment, KYC & Private Storage | Marked `kyc-documents` and `user-documents` storage buckets private with owner/admin signed-URL policies, fixed `pending_review` service status enums and `owner_id` columns on `user_documents`, wired KYC document uploads to private storage and `submit_kyc_verification` RPC (`Pending` review status), and prevented client-side instant `Approved` KYC or immediate public `agent` role self-granting. |
| Admin Governance Isolation, Realtime Sync & Removal of Mock Data | Split sensitive `user_overrides` out of public governance into `user_governance_overrides`, exposed only sanitized flags via `GET /api/governance/public`, hardened realtime `admin-action` broadcast listeners to re-fetch verified `/api/governance/public` state rather than trusting broadcast payloads, removed remaining cookie-consent widget remnants, switched hotel registrations and investor returns/documents (`InvestorReturns`, `InvestorDocuments`) to live database queries without synthetic mock arrays, and verified that website headers and footers remain hidden inside all authenticated dashboard workspaces. |

---

## PoC Verification

1. **Unauthenticated Endpoint Protection (HTTP `401`)**
   - `GET /api/secrets/rotation-status` -> `401`
   - `POST /api/payments/settle` -> `401`
   - `POST /api/travel/hotel-v6/book` -> `401`
   - `POST /api/gemini/generate` -> `401`
   - `POST /api/banking/visa-card-validation` -> `401`
   - `POST /api/compliance/requests` -> `401`
   - `POST /api/web3/rpc` -> `401`
   - `POST /api/bookings/stays` -> `401`
   - `GET /api/integrations/health` (`requireSuperAdmin`) & `GET /api/ai/providers` (`requireActiveAccount`) enforce authenticated role/standing guards before exposing diagnostics.

2. **Public Governance Isolation & Security Headers**
   - `GET /api/governance/public` -> `200`, `user_overrides` / `userOverrides` absent (`false`), `X-Powered-By` header absent (`null`).

3. **Non-Spoofable Rate Limiter Probe**
   - Sent 65 rapid `POST /api/security/verify-hash` requests with rotating `X-Forwarded-For: 203.0.113.<n>` headers.
   - Server enforced the socket connection bucket regardless of header rotation and returned HTTP `429` at request #61.

4. **Authenticated WebSocket Bridge (`/api/live`)**
   - Connected an unauthenticated WebSocket client to `ws://127.0.0.1:3000/api/live` using protocol `afriestate-live`.
   - Server rejected the session with `{"type":"error","error":"Authentication required for Live voice sessions."}` and closed the socket with code `1008` (`Authentication required`).

5. **Static Checks, Dependency Audit, Security Unit Tests & Production Build**
   - `npm run typecheck && npm run lint`: `tsc --noEmit` completed with 0 errors.
   - `npm test`: All 7 security unit tests passed (`mapOpenRouterModel` allowlisting including `openrouter/free`, `mapOpenAiModel` / `mapVideoModel` allowlists, `isVerifiedSuperAdminProfile` stale-JWT/suspended/restricted checks, `computeAuthoritativeStayTotals` pricing math, `rejectRawCardSensitiveFields` PAN/CVV rejection, `resolveClientBucketIp` IP resolution, and `sanitizeSafeUrl` / `escapeCsvCell` protections).
   - `npm audit --omit=dev`: Reported 0 production dependency vulnerabilities.
   - `npm run build` (`vite build`): Compiled cleanly across 3,175 modules with code-split route chunks and isolated `three`, `supabase`, `maps`, `icons`, and `markdown` vendor chunks.
