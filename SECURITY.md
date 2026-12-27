# Security Policy — Aahiba Brownies

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.0.x` (Current Next.js 16 production storefront) | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability in the Aahiba Brownies web application, please report it responsibly without exploiting user data or disrupting service availability.

- **Primary Temporary Contact (pre-domain):** Direct message via official business WhatsApp (`+91 99948 91023`) marked **[SECURITY REPORT]** — replace with a dedicated `security@<domain>` mailbox in `public/.well-known/security.txt` and this document once a custom domain is acquired.
- **Please include:**
  - A clear description of the vulnerability and affected route or component.
  - Step-by-step reproduction instructions.
  - Potential security impact.

We aim to acknowledge reports within **48 hours** and remediate confirmed issues promptly.

## Security Maintenance Policy

- Dependencies are audited regularly via `npm audit` and `npm outdated`.
- Security headers and Content Security Policy are maintained centrally in `next.config.ts`.
- Customer orders currently flow strictly via client-side WhatsApp click-to-chat (`https://wa.me/...`) with zero server-side persistence of PII or payment credentials.
