# STRIDE Threat Model — Sajilo

This threat model covers the **Sajilo** platform (Sprint 3 design baseline, revisited during Sprint 11 security testing).

| Category | Threat | Target | Mitigation (Design & Implementation) |
|---|---|---|---|
| **S — Spoofing** | Attacker impersonates a customer, provider, or admin | Auth & Arrival Flow | Passwords hashed with `bcryptjs`/`argon2`; short-lived JWT access tokens + rotating hashed refresh tokens in `httpOnly`, `SameSite=Lax/Strict`, `Secure` cookies; single-use time-limited arrival code (`4`-digit TOTP-style) verified server-side. |
| **T — Tampering** | Provider or attacker alters quote prices, extra work, or job history | Bookings, Quotes, Logs | **Quote lock** hashes confirmed quote lines and rejects unapproved invoice lines; **Extra-work approval** requires customer opt-in before billing; **Event log** chains each status transition with `prevHash` and server-keyed `HMAC-SHA256`. |
| **R — Repudiation** | Provider claims they arrived on time or customer denies approving extra work | Job Lifecycle | Append-only HMAC-signed `eventLog` records timestamps, actor roles, GPS coordinates, arrival-code usage, and explicit customer approval/decline events. |
| **I — Information Disclosure** | Leakage of customer home address, provider live GPS, or tokens | API, Logs, DB | Role checks on every endpoint; provider live location retained only during active jobs and purged after retention window; `pino` logger redacts `password`, `token`, `phone`; global error handler hides stack traces. |
| **D — Denial of Service** | Brute-force login/OTP guessing or offer-cascade flooding | Auth & Dispatch APIs | `express-rate-limit` on `/api/auth/login`, `/api/auth/register`, and arrival-code verification endpoints; bounded dispatch cascade attempts; MongoDB `2dsphere` indexed queries. |
| **E — Elevation of Privilege** | Customer calls provider/admin endpoints (e.g., approve providers, flag review) | Express Routes | Explicit `requireRole(...)` middleware on every protected route; Zod request validation + Mongoose schema validation + sanitisation against NoSQL operator injection (`$`/`__proto__`); Helmet headers and strict CORS allowlist. |
