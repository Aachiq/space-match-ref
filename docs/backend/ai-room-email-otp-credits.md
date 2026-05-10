# AI Room — Email/OTP Gate + Per-Email Credits (Backend Spec)

## What & Why
The AI Room Designer flow on `/ai-room-v2` currently lets anyone hit `match-products`
and `generate-design` anonymously, which burns AI credits and gives us no way to follow
up with the user. We need to gate generation behind a verified identity (a logged-in
account **or** an email verified via a one-time passcode) and limit each verified email
to **3 generations**, after which the user is asked to create an account.

This document is the API contract the backend team must implement to unblock the
frontend work in task #109. It mirrors the structure of the existing AI Room spec
(see `docs/backend/ai-room-backend-api-spec.md` / task #93) and reuses the same
error-envelope shape.

## Scope
- New endpoints to request and verify an email OTP, and to read the current credit balance.
- Modifications to the existing `match-products` and `generate-design` endpoints to
  enforce identity and consume credits.
- Two new tables: `ai_room_email_credits`, `ai_room_otp_codes`.

### Out of scope
- Paid credit packs / upgrade flow (the frontend just shows a "create an account" CTA).
- Admin UI to view or top up a user's credits.
- Per-account credit limits for already-logged-in users (logged-in users skip the
  email gate entirely; their quota is a separate decision tracked by user id).
- Replacing Supabase auth — this OTP is **only** for the AI Room, not a global auth method.

---

## 1. `POST /api/ai-room/request-otp`

Generates a 6-digit code, stores the **hash** (e.g. SHA-256) of the code with a
10-minute expiry, and emails the code to the user via Brevo.

**Request body** (`application/json`):
```json
{ "email": "user@example.com" }
```

**Success `200`:**
```json
{ "ok": true }
```

**Errors:**
| Code | HTTP | Trigger |
|---|---|---|
| `INVALID_EMAIL` | 400 | Email fails RFC validation |
| `RATE_LIMITED` | 429 | More than 3 requests per email per hour, or 10 per IP per hour |

**Implementation notes**
- Always return `200` for unknown emails too — do not leak account existence.
  (The OTP simply won't go anywhere if the address is bogus.)
- Rate limit per lowercased email **and** per IP (sliding window).
- Brevo template: a new "AI Room verification code" template, 6-digit code in body,
  10 minute validity copy.

---

## 2. `POST /api/ai-room/verify-otp`

Validates the code and, on success, returns a short-lived JWT the frontend attaches
to subsequent AI Room calls.

**Request body:**
```json
{ "email": "user@example.com", "code": "123456" }
```

**Success `200`:**
```json
{
  "token": "eyJhbGciOi...",
  "credits_remaining": 3,
  "expires_at": "2026-05-11T12:00:00Z"
}
```

- `token` is a JWT signed by the backend, valid for **24 hours**, with claims
  `{ sub: <lowercased email>, scope: "ai_room", iat, exp }`.
- `credits_remaining` is the row from `ai_room_email_credits` for this email
  (defaulting to `3` if it's the first verification).

**Errors:**
| Code | HTTP | Trigger |
|---|---|---|
| `OTP_INVALID` | 400 | Code does not match the stored hash |
| `OTP_EXPIRED` | 400 | Code older than 10 minutes |
| `TOO_MANY_ATTEMPTS` | 429 | More than 5 verify attempts per email per hour |
| `INVALID_EMAIL` | 400 | Email malformed |

After 5 failed attempts on a given pending code, invalidate it and require a fresh
`request-otp` call.

---

## 3. `GET /api/ai-room/credits`

Returns the current credit balance for the caller. Identifies the caller by either
the OTP JWT **or** a Supabase session token in the `Authorization` header.

**Request headers:**
```
Authorization: Bearer <token>
```

**Success `200`:**
```json
{
  "credits_remaining": 2,
  "identity": "email"   // "session" if logged-in, "email" if OTP token
}
```

**Errors:**
| Code | HTTP | Trigger |
|---|---|---|
| `OTP_REQUIRED` | 401 | No / invalid token |

For logged-in users, treat the call as a no-op-but-success and return whatever quota
the account-level policy decides (out of scope here — the table exists, but the
limit is `null` / unlimited for now).

---

## 4. Modified: `POST /api/ai-room/match-products`

The existing endpoint (task #93) is unchanged on the wire **except**:

- Requires `Authorization: Bearer <token>` (either Supabase session or OTP JWT).
  Reject with `OTP_REQUIRED` (401) if missing/invalid.
- Does **not** consume a credit. Matching is free; only `generate-design` debits.
- If `credits_remaining === 0` for an email-identified caller, still allow matching
  (so the UI can preview products) — the gate happens on `generate-design`.

---

## 5. Modified: `POST /api/ai-room/generate-design`

Same wire shape as task #93, plus:

- Requires `Authorization: Bearer <token>`.
- **Atomic credit decrement on submit.** Before kicking off the AI job, atomically
  do `UPDATE ai_room_email_credits SET credits_remaining = credits_remaining - 1
  WHERE email = $1 AND credits_remaining > 0 RETURNING credits_remaining`. If
  zero rows updated, reject with `NO_CREDITS_REMAINING` (402) **before** spending
  any AI vendor credits.
- Include the new balance in the success response so the frontend can refresh
  its indicator without a second round-trip:
  ```json
  {
    "image_url": null,
    "job_id": "job_xyz789",
    "credits_remaining": 2
  }
  ```
- **Refund mechanism.** Debit is on submit; refund is on terminal failure. When
  the polling endpoint transitions a job to `status: "failed"`, the backend MUST
  refund 1 credit to the originating email (atomic increment, capped at 3 — never
  let a refund push someone above their starting allowance) **once per job**. Use
  a `refunded_at` column on the job row to make the refund idempotent.

**New error:**
| Code | HTTP | Trigger |
|---|---|---|
| `NO_CREDITS_REMAINING` | 402 | Caller's `credits_remaining` is 0 |
| `OTP_REQUIRED` | 401 | Missing/invalid token |

---

## 6. Modified: `GET /api/ai-room/generate-design/:job_id` (poll)

Unchanged shape, but:
- Requires `Authorization: Bearer <token>` and the token must own the job
  (job row stores the email/user id at creation time). Reject mismatches with
  `JOB_NOT_FOUND` (404) — do not leak that someone else's job exists.
- When transitioning to `status: "failed"`, perform the refund described above.
- Optionally include `credits_remaining` in the response when status is terminal
  so the frontend can refresh.

---

## 7. Data Model

```sql
CREATE TABLE ai_room_email_credits (
  email             text PRIMARY KEY,                 -- always lowercased
  credits_remaining integer NOT NULL DEFAULT 3,
  verified_at       timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ai_room_otp_codes (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email        text NOT NULL,
  code_hash    text NOT NULL,                          -- sha256(code)
  attempts     integer NOT NULL DEFAULT 0,
  expires_at   timestamptz NOT NULL,
  consumed_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_room_otp_codes_email_idx ON ai_room_otp_codes (email, created_at DESC);

-- Parallel table for logged-in users so we are ready when account-level
-- limits are decided. No hard limit enforced today.
CREATE TABLE ai_room_user_credits (
  user_id           uuid PRIMARY KEY,
  credits_remaining integer,                            -- nullable = unlimited
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
```

---

## 8. Error Code Reference (frontend mirror)

The frontend's `FRIENDLY_MESSAGES` map in `src/services/aiRoom.service.ts` mirrors
this list — keep both in sync when adding new codes.

| Code | HTTP | Endpoint |
|---|---|---|
| `INVALID_EMAIL` | 400 | request-otp, verify-otp |
| `RATE_LIMITED` | 429 | request-otp |
| `OTP_INVALID` | 400 | verify-otp |
| `OTP_EXPIRED` | 400 | verify-otp |
| `TOO_MANY_ATTEMPTS` | 429 | verify-otp |
| `OTP_REQUIRED` | 401 | credits, match-products, generate-design, poll |
| `NO_CREDITS_REMAINING` | 402 | generate-design |

All errors follow the existing envelope:
```json
{ "error": { "code": "OTP_INVALID", "message": "Human-readable message." } }
```

## Relevant files
- `src/services/aiRoom.service.ts` (frontend — adds requestOtp/verifyOtp/getCredits, attaches Authorization)
- `src/components/ai-room-v2/AiRoomTool.tsx` (frontend — inserts gate step + credits indicator)
- `src/hooks/useAiRoomIdentity.ts` (frontend — identity hook)
- `docs/backend/ai-room-backend-api-spec.md` (sibling spec, task #93)
