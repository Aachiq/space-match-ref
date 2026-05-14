"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  requestOtp as requestOtpApi,
  verifyOtp as verifyOtpApi,
  getCredits as getCreditsApi,
  getAiRoomOtpToken,
  getAiRoomOtpEmail,
  clearAiRoomOtpSession,
  AiRoomError,
} from "@/services/aiRoom.service";

export interface AiRoomIdentity {
  /** True when the user is authed via Supabase session OR has a verified OTP token. */
  isAuthed: boolean;
  /** "session" for logged-in user, "email" for OTP, null when unknown. */
  identity: "session" | "email" | null;
  /** Email associated with the OTP session (only set when identity === "email"). */
  email: string | null;
  /** Credits remaining; null until first refresh resolves. */
  creditsRemaining: number | null;
  /** True while we're loading initial credits. */
  loadingCredits: boolean;
  requestOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<{ creditsRemaining: number }>;
  refreshCredits: () => Promise<void>;
  /** Local-only: clears stored OTP token (does not affect logged-in session). */
  signOutOtp: () => void;
  /** Drop a stale OTP token (e.g. backend rejected it as expired/invalid). */
  invalidateOtp: () => void;
}

export function useAiRoomIdentity(): AiRoomIdentity {
  const { isAuthenticated } = useAuth();

  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);
  const [loadingCredits, setLoadingCredits] = useState(false);

  // When verifyOtp already sets credits from the response, the isAuthed state
  // change immediately triggers refreshCredits() via useEffect. This ref prevents
  // that redundant API call from overwriting the freshly-set correct value.
  const skipNextCreditRefresh = useRef(false);

  // Hydrate from sessionStorage on mount (client-only).
  useEffect(() => {
    setOtpToken(getAiRoomOtpToken());
    setOtpEmail(getAiRoomOtpEmail());
  }, []);

  const isAuthed = isAuthenticated || !!otpToken;
  const identity: "session" | "email" | null = isAuthenticated
    ? "session"
    : otpToken
      ? "email"
      : null;

  const refreshCredits = useCallback(async () => {
    // Skip this call if verifyOtp just set the value — avoids overwriting the
    // correct credits count with a stale or incorrectly-parsed API response.
    if (skipNextCreditRefresh.current) {
      skipNextCreditRefresh.current = false;
      return;
    }
    if (!isAuthed) {
      setCreditsRemaining(null);
      return;
    }
    setLoadingCredits(true);
    try {
      const res = await getCreditsApi();
      // Only update if the API returned a parseable value — leave the existing
      // count intact rather than silently overwriting it with null.
      if (res.credits_remaining !== null) {
        setCreditsRemaining(res.credits_remaining);
      }
    } catch (err) {
      // If the stored OTP token is rejected, drop it so the gate can
      // reappear instead of leaving the user in a stuck "authed" state.
      if (err instanceof AiRoomError && err.code === "OTP_REQUIRED" && !isAuthenticated) {
        clearAiRoomOtpSession();
        setOtpToken(null);
        setOtpEmail(null);
      }
      // Surface no number rather than crashing — the gate UI handles unknown.
      setCreditsRemaining(null);
    } finally {
      setLoadingCredits(false);
    }
  }, [isAuthed, isAuthenticated]);

  /** Drop a stale OTP token (e.g. backend rejected it with OTP_REQUIRED).
   * No-op for logged-in users. */
  const invalidateOtp = useCallback(() => {
    if (isAuthenticated) return;
    clearAiRoomOtpSession();
    setOtpToken(null);
    setOtpEmail(null);
    setCreditsRemaining(null);
  }, [isAuthenticated]);

  // Refresh credits whenever the identity becomes available (or changes).
  useEffect(() => {
    if (isAuthed) {
      refreshCredits();
    } else {
      setCreditsRemaining(null);
    }
  }, [isAuthed, refreshCredits]);

  const requestOtp = useCallback(async (email: string) => {
    await requestOtpApi(email);
  }, []);

  const verifyOtp = useCallback(async (email: string, code: string) => {
    const res = await verifyOtpApi(email, code);
    // Set the skip flag BEFORE updating the token so that the isAuthed-triggered
    // refreshCredits() call (fired by the useEffect) is skipped — the verify
    // response already gives us the correct up-to-date credit count.
    skipNextCreditRefresh.current = true;
    setOtpToken(res.token);
    setOtpEmail(email.trim().toLowerCase());
    setCreditsRemaining(res.credits_remaining);
    return { creditsRemaining: res.credits_remaining };
  }, []);

  const signOutOtp = useCallback(() => {
    clearAiRoomOtpSession();
    setOtpToken(null);
    setOtpEmail(null);
    if (!isAuthenticated) setCreditsRemaining(null);
  }, [isAuthenticated]);

  return {
    isAuthed,
    identity,
    email: identity === "email" ? otpEmail : null,
    creditsRemaining,
    loadingCredits,
    requestOtp,
    verifyOtp,
    refreshCredits,
    signOutOtp,
    invalidateOtp,
  };
}
