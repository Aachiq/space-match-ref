"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getCredits as getCreditsApi } from "@/services/aiRoom.service";

/**
 * AI Room identity is now just the main-site session. OTP is no longer a
 * separate identity — verifying an OTP signs the user into their main-site
 * account (creating a passwordless one if needed). This hook is a thin
 * wrapper around `useAuth` + the AI Room credits endpoint so the existing
 * call sites in AiRoomTool keep the same shape.
 */
export interface AiRoomIdentity {
  isAuthed: boolean;
  /** Kept for legacy event/telemetry compatibility; always "session" now. */
  identity: "session" | null;
  email: string | null;
  creditsRemaining: number | null;
  creditsLimit: number | null;
  loadingCredits: boolean;
  requestOtp: (email: string, opts?: { fullName?: string; phone?: string }) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<{ creditsRemaining: number }>;
  refreshCredits: () => Promise<void>;
  /** Sign the user out (e.g. backend rejected the token). */
  invalidateOtp: () => void;
  /** Alias of invalidateOtp; kept for API compatibility. */
  signOutOtp: () => void;
}

export function useAiRoomIdentity(): AiRoomIdentity {
  const { isAuthenticated, user, signOut, requestEmailOtp, verifyEmailOtp } = useAuth();

  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);
  const [creditsLimit, setCreditsLimit] = useState<number | null>(null);
  const [loadingCredits, setLoadingCredits] = useState(false);

  const isAuthed = isAuthenticated;
  const identity: "session" | null = isAuthenticated ? "session" : null;

  const refreshCredits = useCallback(async () => {
    if (!isAuthed) {
      setCreditsRemaining(null);
      return;
    }
    setLoadingCredits(true);
    try {
      const res = await getCreditsApi();
      setCreditsRemaining(res.credits_remaining);
      setCreditsLimit(res.limit);
    } catch {
      // Don't force a global sign-out from a credits fetch failure — the
      // token may simply be transient/network-flaky. The auth context owns
      // session invalidation via its own /me check; we just clear the
      // local credit display so the user isn't shown stale numbers.
      setCreditsRemaining(null);
    } finally {
      setLoadingCredits(false);
    }
  }, [isAuthed]);

  const invalidateOtp = useCallback(() => {
    // Token is bad — drop the session entirely. The gate will reappear.
    void signOut();
    setCreditsRemaining(null);
  }, [signOut]);

  // Refresh credits whenever the identity becomes available (or changes).
  useEffect(() => {
    if (isAuthed) {
      refreshCredits();
    } else {
      setCreditsRemaining(null);
    }
  }, [isAuthed, refreshCredits]);

  const requestOtp = useCallback(
    async (email: string, opts?: { fullName?: string; phone?: string }) => {
      await requestEmailOtp(email, opts);
    },
    [requestEmailOtp]
  );

  const verifyOtp = useCallback(
    async (email: string, code: string) => {
      await verifyEmailOtp(email, code);
      // Credits will be refreshed by the effect above once `isAuthenticated`
      // flips true. Return 0 as a placeholder — the caller (AiRoomGate) does
      // not use this value, it just needs verify to resolve.
      return { creditsRemaining: 0 };
    },
    [verifyEmailOtp]
  );

  return {
    isAuthed,
    identity,
    email: user?.email ?? null,
    creditsRemaining,
    creditsLimit,
    loadingCredits,
    requestOtp,
    verifyOtp,
    refreshCredits,
    invalidateOtp,
    signOutOtp: invalidateOtp,
  };
}
