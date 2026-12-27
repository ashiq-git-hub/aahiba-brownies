# Security Audit Report — Aahiba Brownies

**Audit Date:** 2026-12-26  
**Scope:** Full workspace (`src/`, `scripts/`, `public/`, `next.config.ts`, `package.json`)  
**Architecture Summary:** Next.js `16.5.3` (App Router, static-prerendered routes), React `19.3.1`, TypeScript `5.9.3`, Three.js `0.188.0`, Zustand `5.1.1`, Zod validation, zero API routes, zero server actions, zero database/auth/file-upload endpoints.

---

## 1. Findings Discovered & Remediated

| ID | Finding | Severity | Fix Implemented | Status |
| :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | Missing HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) | **High** | Configured full security headers for `/(.*)` in `next.config.ts` compatible with Next.js, R3F/Three.js WebGL, local `.glb`, and `next/font`. | **Fixed** |
| **AUD-02** | `X-Powered-By: Next.js` header exposed framework fingerprint | **Low** | Set `poweredByHeader: false` in `next.config.ts`. | **Fixed** |
| **AUD-03** | Missing `.gitignore` & `.env.example` for secret hygiene | **Medium** | Created `.gitignore` excluding `.env`, `.env.*`, `*.pem`, `*.key`, `.next/`, `node_modules/`, and `.env.example` with dummy placeholders only. | **Fixed** |
| **AUD-04** | Unbounded checkout input & WhatsApp markdown/control-char injection risk | **Medium** | Added strict `zod` schema (`checkoutFormSchema`), `sanitizeOrderText()`, strict numeric `wa.me` digits check, and URL length cap in `src/lib/order.ts`. | **Fixed** |
| **AUD-05** | `localStorage` persisted cart prices trusted without catalog re-verification | **Medium** | Added `onRehydrateStorage` catalog validation & authoritative price recomputation in `src/store/brownieStore.ts`. | **Fixed** |
| **AUD-06** | Missing RFC 9116 `security.txt` and vulnerability disclosure docs | **Low** | Added `public/.well-known/security.txt`, `SECURITY.md`, `SECURITY_AUDIT.md`, and `SECURITY_CHECKLIST.md`. | **Fixed** |

---

## 2. Not Applicable (Verified Absent)

- **API Routes & Server Actions:** `0` routes under `src/app/api/`, `0` `"use server"` directives. No SSRF, SQLi, or server-side CSRF endpoints exist; rate limiting & server-side CSRF tokens are not applicable until a backend API is introduced.
- **Authentication, Cookies & Sessions:** No user login, cookies, or JWT/session tokens exist.
- **File Uploads & Server Storage:** No user file upload endpoints or dynamic server filesystem reads exist; static 3D/image assets are served from `public/`.
- **Secrets Scan:** `0` hardcoded API keys, tokens, or `NEXT_PUBLIC_` secrets found in `src/`.

---

## 3. Dependency Security Status

- `npm audit` (with `zod` installed): **0 vulnerabilities** across `122` packages.
- `npm outdated`: `@types/node` (`24.19.5` -> `26.6.12`), `lucide-react` (`0.511.0` -> `1.96.0`), `typescript` (`5.9.3` -> `7.1.2`). None are security advisories; core React/Next.js/Three.js versions preserved for stability.

---

## 4. Remaining Risks & Limitations

- **CSP `'unsafe-inline'` & `'wasm-unsafe-eval'` in `script-src`:** `'unsafe-inline'` is required for Next.js static prerendered App Router hydration scripts and Framer Motion / Tailwind inline styles, and `'wasm-unsafe-eval'` is required for WebAssembly instantiation (`WebAssembly.instantiate()` without enabling JS `eval()`). Moving to strict nonce-based CSP requires dynamic SSR middleware (`proxy.ts`) if strict nonces are mandated later.
- **Client-Side Only Ordering:** Because ordering uses `https://wa.me/...`, there is no server-side order ledger; final price and item verification still rests with the shop owner confirming the received WhatsApp message.
- **No Automated Git Pre-Commit Hook Installed:** `.git` repository is not initialized in this workspace; secret-scanning hooks (e.g., `gitleaks` / `husky`) should be added when Git is initialized.

---

## 5. Domain-Dependent Items Deferred (No Domain Owned Yet)

These controls require owning a custom domain and DNS zone and were intentionally **not** fabricated:
- **DNSSEC** & **DS records** at registrar
- **SPF**, **DKIM**, and **DMARC** email authentication records
- **CAA** records restricting certificate authorities
- **HSTS Preload** submission (`hstspreload.org`) & `Canonical` URL in `security.txt`
- Note: `Strict-Transport-Security` and `upgrade-insecure-requests` are automatically activated in `next.config.ts` only when `VERCEL === "1"` or `ENABLE_HSTS === "true"` in HTTPS production.
