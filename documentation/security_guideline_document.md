# Security Guidelines for next-firebase-bear-assistant ("Cute Bear Assistant")

This document describes the security-by-design approach and best practices for the **next-firebase-bear-assistant** repository—serving as the backend and admin dashboard for the "Cute Bear Assistant" iOS app. Following these guidelines helps ensure confidentiality, integrity, and availability of user data and services.

---

## 1. Security by Design

- **Embed security early:** Treat every feature—API routes, Firestore access, AI integration, scheduling, and admin UI—as security-critical from day one.  
- **Defense in depth:** Layer controls (e.g., Clerk authentication + API keys + input validation) so that if one control fails, others mitigate risk.  
- **Least privilege:** Grant the minimum permissions required. For example, the Cloud Function or serverless role used for notifications should only have Firestore read on the `users` collection.

## 2. Authentication & Access Control

### 2.1 Clerk & JWT
- Enforce **Clerk middleware** on all protected API routes.  
- Validate JWTs at the serverless boundary; reject expired or malformed tokens.  
- Rotate signing keys periodically and avoid using the `none` algorithm.

### 2.2 Role-Based Access Control (RBAC)
- Define roles (`user`, `admin`, `scheduler`) in Clerk or Firestore.  
- Perform server-side authorization on every request. Example: only `admin` may call `/api/cron/send-notifications`.

### 2.3 Session & Token Security
- Use `Secure`, `HttpOnly`, and `SameSite=Strict` on cookies.  
- Set short idle and absolute timeouts.  
- Provide explicit logout endpoints to revoke tokens.

## 3. Input Validation & Output Encoding

- **Server-side validation:** Never rely solely on the mobile app. Use **Zod** schemas in Next.js API routes for:
  - Device registration (`token`: valid APNs format).
  - Summarize endpoint (`text`: max length, no control characters).
  - Notification scheduler (`cronSecret`: exact-match allow-list).
- **Sanitize all inputs:** Although Firestore uses a document model, guard against malformed data by validating objects before writing.
- **Output encoding:** If any data ends up in an HTML admin dashboard, apply context-aware encoding to prevent XSS.

## 4. Data Protection & Privacy

- **Encrypt in transit:** Enforce HTTPS (TLS 1.2+) on all endpoints.  
- **Encrypt at rest:** Ensure Firestore rules and any backup storage use server-side encryption (Google-managed keys or a customer-managed key).  
- **Passwords & secrets:** No plaintext storage of API keys. Store OpenAI key, Firebase service account, and Cron secrets in a secure vault (e.g., Vercel secrets, AWS Secrets Manager).  
- **PII minimization:** Store only required user data (device token, timezone). Mask or redact anything else.

## 5. API & Service Security

- **Rate limiting & throttling:** Protect `/api/summarize` from abuse. Implement a per-user rate limit.  
- **CORS:** Restrict origins to the iOS app’s backend domain.  
- **Correct HTTP verbs:** Use POST for `/api/device/register`, `/api/summarize`, `/api/cron/send-notifications`.  
- **API versioning:** Prefix critical routes (e.g., `/api/v1/summarize`) to support future breaking changes.
- **Minimal data exposure:** Return only the summary payload to the client—not raw AI tokens or internal logs.

## 6. Secure AI Integration

- **Validate AI inputs:** Strip or reject unexpected control sequences or extremely large payloads before sending to OpenAI.  
- **Limit output:** Use OpenAI’s `max_tokens` and `temperature` controls to prevent unexpected behavior.  
- **Error handling:** Catch and log AI errors server-side. Return generic error messages to clients.

## 7. Web-Based Admin Interface Security

- **Anti-CSRF tokens:** Protect state-changing admin operations.  
- **Security headers:** In the Next.js `_middleware` or deployment configuration, set:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`  
  - `X-Content-Type-Options: nosniff`  
  - `X-Frame-Options: DENY`  
  - `Referrer-Policy: no-referrer`  
  - `Content-Security-Policy` restricting script and style sources.
- **SRI for CDNs:** Apply subresource integrity checks on external assets.

## 8. Scheduled & Randomized Notifications

- **Secure Cron endpoint:** Protect `/api/cron/send-notifications` with a strong, rotating secret passed via an `Authorization: Bearer <cronSecret>` header.  
- **Time-window enforcement:** Retrieve each user’s stored timezone and compute local time server-side. Send only if between 9 AM–11 PM.  
- **Randomization logic:** Implement on the server; do not expose scheduling logic or tokens client-side.
- **Least privilege scheduler role:** The service calling this endpoint should have exactly one purpose: triggering notifications.

## 9. Infrastructure & Configuration

- **Environment variables:**  
  - Store credentials in a secrets manager.  
  - Do not commit `.env` or credentials to source control.  
- **Hardening:**  
  - Disable debug logs and error stacks in production.  
  - Expose only required network ports.  
  - Keep all runtime dependencies (Next.js, Firebase SDK, OpenAI client) up to date.
- **Logging & monitoring:** Capture security-relevant events (login attempts, rate-limit blocks, cron invocations) in a central system. Mask PII in logs.

## 10. Dependency Management

- **Lockfile usage:** Commit `package-lock.json` to ensure reproducible builds.  
- **Vulnerability scanning:** Integrate SCA tools (e.g., Dependabot, Snyk) to detect known CVEs.  
- **Minimal footprint:** Audit dependencies and remove unused packages (e.g., front-end libs if you strip the admin UI).

## 11. Developer Workflow & Secure CI/CD

- **Pre-commit hooks:** Lint and run unit tests (including security tests) on every push.  
- **Secrets in CI:** Pull secrets at build time from a vault instead of environment variables in YAML.  
- **Review process:** All changes to security-critical code (authentication, scheduling, Firestore rules) must pass a security review.

---

Adhering to these guidelines will help you build a resilient, secure backend for the "Cute Bear Assistant" MVP. When in doubt, err on the side of stricter controls and consult the security review board for critical design decisions.