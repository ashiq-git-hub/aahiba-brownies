# Security Checklist — Aahiba Brownies

## 1. Pre-Deployment Verification
- [ ] Confirm `npm audit` reports `0` high/critical vulnerabilities.
- [ ] Run `npm run typecheck` and `npm run build` with zero errors.
- [ ] Verify `.env` / `.env.local` are **not** tracked in Git (`git status` must never show secret files).
- [ ] Verify no private keys or tokens use the `NEXT_PUBLIC_` prefix.
- [ ] Verify HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and absence of `X-Powered-By`.
- [ ] Confirm `Strict-Transport-Security` is enabled (`ENABLE_HSTS="true"` or `VERCEL="1"`) **only** when serving over HTTPS.

## 2. Application & Input Hygiene
- [ ] Keep all product & topping prices sourced strictly from `src/config/products.ts` and `src/config/ingredients.ts`.
- [ ] If a backend API route or database is added later, enforce:
  - Zod schema validation on request body & params
  - Server-side price recalculation from authoritative config/DB
  - Request body size limits and IP/token rate limiting
  - CSRF protection and `HttpOnly; Secure; SameSite=Lax` cookies if sessions are introduced

## 3. Ongoing Maintenance
- [ ] Run `npm audit` and review `npm outdated` monthly.
- [ ] Update `Expires` in `public/.well-known/security.txt` before `2027-12-31`.
- [ ] Initialize Git with a secret scanner (e.g., `gitleaks` pre-commit hook) before pushing to any remote repository.

## 4. Post-Domain Purchase Checklist (Deferred)
- [ ] Provision custom domain HTTPS certificate and verify HSTS header.
- [ ] Configure **DNSSEC** and **DS records** at your domain registrar.
- [ ] Configure **CAA** records limiting TLS issuance to your hosting provider's CA.
- [ ] Configure **SPF**, **DKIM**, and **DMARC** (`p=quarantine` or `p=reject`) if sending email from the domain.
- [ ] Update `Contact` (`mailto:security@<domain>`) and `Canonical` in `public/.well-known/security.txt` and `SECURITY.md`.
- [ ] Consider HSTS preload (`includeSubDomains; preload`) only after confirming all subdomains support HTTPS.
