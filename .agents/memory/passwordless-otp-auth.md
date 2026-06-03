---
name: Passwordless OTP auth
description: How email OTP sign-in works across SpaceMatch (checkout, AI room) and its non-obvious backend constraints.
---

# Passwordless OTP auth

SpaceMatch has ONE passwordless email-OTP sign-in system reused by multiple
surfaces (AI room gate, checkout email verification). When a feature needs to
sign a user in by email, reuse this — do not build a parallel auth path.

- `useAuth()` exposes `requestEmailOtp(email, { fullName?, phone? })` and
  `verifyEmailOtp(email, code)` (AuthContext). They wrap
  `requestAuthOtp` / `verifyAuthOtp` in `aiRoom.service.ts` →
  `POST /api/auth/request-otp` and `/api/auth/verify-otp`.
- `verifyEmailOtp` on success persists the token + user to localStorage AND
  calls `setUser` / `setAuthToken`, so it updates global auth state. After it
  resolves the user is fully signed in everywhere that reads `useAuth()`.
- Error handling: catch and pass through `friendlyAiRoomMessage(err, fallback)`;
  `AiRoomError` codes include `OTP_INVALID`, `OTP_EXPIRED`, `TOO_MANY_ATTEMPTS`.

**Why (non-obvious constraint):** the backend `request-otp` validates `phone`
as strict E.164 (`^\+[1-9]\d{1,14}$`). Forwarding a loosely-formatted phone
(e.g. a checkout shipping phone) makes the WHOLE request-otp call fail and
blocks OTP entirely. Phone is optional on this endpoint.

**How to apply:** only include `phone` in the OTP request when it matches the
E.164 regex; otherwise omit it. `fullName` is free-form. For verify-otp on a
brand-new email, the backend is expected to auto-create the account and return
token + user (so guest checkout / first-time AI-room users get signed in).
