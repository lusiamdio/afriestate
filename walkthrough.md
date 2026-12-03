# Platform Security & Diagnostic Walkthrough

# Security Summary

## Reviewed Files

- `server.ts` — Express server middleware, security headers, Supabase Bearer token authentication guard, rate limiting, Visa Direct & Banking routes, OAG Aviation Intelligence routes, Gemini AI proxy routes, WebSocket bridge, and payment settlement API.
- `lib/banking.ts` & `lib/oagFlights.ts` — Client API wrappers attaching authenticated Supabase Bearer tokens on protected Visa Direct, banking validation, and OAG alert profile calls.
- `contexts/PlatformStateContext.tsx` & `App.tsx` — Cross-page journey/booking state provider, cross-tab `storage` synchronization, and Supabase realtime database subscriptions.
- `components/flights/FlightSearchWidget.tsx` — Responsive airport, date-picker, and traveller selection popovers.
- `components/payments/PaymentSettlementPanel.tsx` & `components/flights/FlightBookingFlow.tsx` — Tokenized card settlement flows for short stays, car hire, and flights.
- `lib/data.ts` & `lib/security.ts` — Supabase queries, client input sanitization, CSPRNG booking reference generation, and CSV formula escaping.
- `package.json` — Production and development dependency manifest.

## Issues Resolved

| Risk Area | File(s) | Remediation Applied |
| :--- | :--- | :--- |
| Unauthenticated Account Payout, Reversal & Alert Profile APIs | `server.ts`, `lib/banking.ts`, `lib/oagFlights.ts` | Added `requireAuthenticatedUser` middleware verifying Supabase Bearer tokens against Supabase Auth before allowing access to `/api/visa-direct/*` payouts/adjustments/reversals/reports, `/api/banking/validate-connection`, and `/api/travel/oag/alerts/profile/:accountId`. Updated client helpers to pass session access tokens cleanly while keeping guest checkout (`/api/payments/settle`, `/api/banking/visa-card-validation`) functional. |
| Clickjacking & Frame Embedding Header Conflict | `server.ts` | Replaced legacy `X-Frame-Options: SAMEORIGIN` with `Content-Security-Policy: frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com`, blocking arbitrary third-party framing while preserving preview iframe compatibility. |
| Upstream Error Key Leakage & Metadata Bounds | `server.ts` | Added `sanitizeUpstreamErrorMessage()` to redact query credentials (`apikey`, `api_key`, `key`, `token`, `subscription-key`) and `Bearer` headers from upstream error responses; restricted `/api/payments/settle` metadata entries to bounded primitive scalars (`<= 20` keys, `<= 200` chars per string). |
| Vulnerable `ws` Dependency | `package.json` | Upgraded `ws` from `8.22.2` to `8.23.1` to resolve known denial-of-service advisories in the WebSocket server runtime. |
| Payment Card Data & Non-Cryptographic References | `server.ts`, `components/payments/PaymentSettlementPanel.tsx`, `components/flights/FlightBookingFlow.tsx`, `components/pages/RentACarPage.tsx` | Transmitted only tokenized card metadata (`cardLast4`, `cardBrand`, `cardExpiry`), rejected raw PAN/CVV submissions (`400`), and replaced `Math.random()` transaction references with CSPRNG IDs. |
| State Updater Side Effects & Realtime Sync Resilience | `contexts/PlatformStateContext.tsx`, `App.tsx` | Removed `localStorage` and Supabase side effects from React state updater callbacks, introduced ref-backed deterministic reads (`sharedJourneyRef`, `savedStayIdsRef`, `unifiedBookingsRef`), added cross-tab `window.storage` synchronization and `platform_bookings` realtime updates, guarded realtime handlers with `try/catch` + unmount flags, and stripped PostgREST filter special characters from channel filters. |
| Small-Viewport Flight Search Popover Overflow | `components/flights/FlightSearchWidget.tsx` | Constrained airport, recent searches, dual-month calendar, and travellers dialog widths with `w-[min(...,...)] max-w-[calc(100vw-2rem)]` and responsive alignment classes (`sm:left-auto sm:right-0 lg:-left-20`). |

## Safeguards Verified

| Control | Location | Verification Status |
| :--- | :--- | :--- |
| Authenticated Financial & Alert Endpoints | `server.ts` (`requireAuthenticatedUser`) | Rejects missing/invalid `Authorization: Bearer` tokens with HTTP `401` on all Visa Direct operational endpoints, bank validation, and OAG alert profile endpoints. |
| PCI-Safe Payment Settlement Guardrail | `server.ts` (`/api/payments/settle`) | Rejects payloads containing `cardCvv` or >4 PAN digits (`400`), restricts verticals outside `['flight', 'short-stay', 'car-hire']` (`403`), caps amounts (`<= 50,000,000`), and sanitizes metadata primitives. |
| Video Proxy Target Allowlist | `server.ts` (`/api/gemini/video-proxy`) | Restricts proxying strictly to HTTPS URLs on `generativelanguage.googleapis.com` or `*.googleapis.com` and injects API keys server-side only. |
| Security Response Headers | `server.ts` | Applies `X-Content-Type-Options: nosniff`, `Content-Security-Policy: frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`. |
| Server-Side Key Isolation & Rotation Status | `server.ts` (`/api/secrets/rotation-status`) | Keeps all OAG, Visa Direct, Gemini, OpenAI, and Web3 provider keys strictly in `process.env` server-side with redacted prefix status reporting only. |
| Markdown, URL & CSV Export Sanitization | `components/BlogDetailModal.tsx`, `lib/security.ts` | Renders Markdown with raw HTML disabled, restricts links via `sanitizeSafeUrl` / `isSafeExternalHref`, and neutralizes spreadsheet formula triggers in `escapeCsvCell`. |
| Production Native ESM Server Execution | `package.json`, `server.ts` | Verified `NODE_ENV=production node server.ts` starts cleanly without `tsx` or devDependencies and serves built assets on `/` (`200 OK`). |

---

## PoC Verification

### 1. Authenticated Access Control on Visa Direct & OAG Profile Routes
1. **Reproduction Before Fix**: Unauthenticated `POST /api/visa-direct/payouts/v3`, `POST /api/visa-direct/adjustment`, `POST /api/banking/validate-connection`, and `GET /api/travel/oag/alerts/profile/:accountId` accepted requests without checking user identity.
2. **Patch Applied**: Attached `requireAuthenticatedUser` in `server.ts` to validate Supabase `Authorization: Bearer <token>` sessions against Supabase Auth, and updated `lib/banking.ts` and `lib/oagFlights.ts` to include the signed-in user's access token.
3. **Verification Probe**:
   - Unauthenticated `POST /api/visa-direct/payouts/v3`, `POST /api/visa-direct/adjustment`, `POST /api/banking/validate-connection`, and `GET /api/travel/oag/alerts/profile/test-account` return HTTP `401` (`Authentication required. Please sign in to access this endpoint.`).
   - Public capability discovery (`GET /api/banking/visa-capabilities`, `GET /api/travel/oag/status`) and tokenized checkout (`POST /api/payments/settle`) continue to respond `200 OK`.

### 2. PCI-Safe Payment Settlement & Metadata Sanitization (`/api/payments/settle`)
1. **Reproduction Before Fix**: Unbounded nested metadata objects could be attached to settlement payloads, and legacy clients transmitted raw card CVV fields.
2. **Patch Applied**: `server.ts` rejects any payload containing `cardCvv` or >4 PAN digits (`400 Bad Request`), enforces currency format and upper amount bounds, and restricts metadata entries to bounded primitive scalars.
3. **Verification Probe**:
   - Request containing `cardCvv` returns HTTP `400`.
   - Request with `{ cardLast4: "1234", cardBrand: "Visa", cardExpiry: "12/28" }` returns HTTP `200` with `settlementMode: "sandbox-gateway"` and CSPRNG references.

### 3. Security Headers & Upstream Error Redaction (`server.ts`)
1. **Reproduction Before Fix**: `X-Frame-Options: SAMEORIGIN` conflicted with cross-origin workspace iframe previews, and upstream API failures could echo credential query parameters.
2. **Patch Applied**: Updated middleware to emit `Content-Security-Policy: frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com` and added `sanitizeUpstreamErrorMessage()` across error handlers.
3. **Verification Probe**:
   - HTTP responses include `Content-Security-Policy: frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com` and omit `X-Frame-Options`.

### 4. Synchronisation & Responsive Viewport Layout (`PlatformStateContext.tsx`, `App.tsx`, `FlightSearchWidget.tsx`)
1. **Reproduction Before Fix**: `toggleSavedStay` and `updateSharedJourney` performed storage/network side effects inside React state updaters, cross-tab `storage` and `platform_bookings` realtime updates were absent, and the 600px calendar dialog in `FlightSearchWidget.tsx` risked right-edge clipping on `320px`–`640px` viewports.
2. **Patch Applied**: Moved storage and Supabase sync calls outside state updaters using synced refs, added `window.storage` and `platform_bookings` realtime subscriptions, wrapped `App.tsx` realtime handlers in `try/catch`, and bounded all flight search picker widths to `max-w-[calc(100vw-2rem)]`.
3. **Verification Probe**:
   - TypeScript build (`vite build`), `eslint` (`npm run lint`), and production Node start (`NODE_ENV=production node server.ts`) all pass cleanly with `200 OK` responses on `/`.
