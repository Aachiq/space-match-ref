"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mail, X, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { friendlyAiRoomMessage } from "@/services/aiRoom.service";
import { trackEvent } from "@/lib/analytics";

const RESEND_COOLDOWN_S = 30;
// Backend requires strict international format for phone; only forward it when
// it matches so an oddly-formatted checkout phone can't block the OTP request.
const PHONE_RE = /^\+[1-9]\d{1,14}$/;

interface CheckoutOtpModalProps {
  email: string;
  fullName?: string;
  phone?: string;
  onVerified: () => void;
  onClose: () => void;
}

export default function CheckoutOtpModal({
  email,
  fullName,
  phone,
  onVerified,
  onClose,
}: CheckoutOtpModalProps) {
  const { requestEmailOtp, verifyEmailOtp } = useAuth();

  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [sending, setSending] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  const didRequestRef = useRef(false);

  const sendCode = useCallback(async () => {
    setSending(true);
    setError(null);
    try {
      const opts: { fullName?: string; phone?: string } = {};
      const trimmedName = fullName?.trim();
      const trimmedPhone = phone?.trim();
      if (trimmedName) opts.fullName = trimmedName.slice(0, 120);
      if (trimmedPhone && PHONE_RE.test(trimmedPhone)) opts.phone = trimmedPhone;
      await requestEmailOtp(email, opts);
      trackEvent("checkout_otp_sent", { email_domain: email.split("@")[1] });
      setResendIn(RESEND_COOLDOWN_S);
      setCode(["", "", "", "", "", ""]);
      setTimeout(() => codeRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(
        friendlyAiRoomMessage(err, "Could not send the code. Please try again.")
      );
    } finally {
      setSending(false);
    }
  }, [email, fullName, phone, requestEmailOtp]);

  // Auto-send the code once when the modal mounts.
  useEffect(() => {
    if (didRequestRef.current) return;
    didRequestRef.current = true;
    sendCode();
  }, [sendCode]);

  // Resend cooldown ticker.
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setInterval(() => setResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendIn]);

  const handleResend = async () => {
    if (resendIn > 0 || sending || verifying) return;
    await sendCode();
  };

  const handleCodeChange = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, "");
    if (!v) {
      const next = [...code];
      next[i] = "";
      setCode(next);
      return;
    }
    // Handle paste of full code into a single box.
    if (v.length > 1) {
      const chars = v.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      for (let k = 0; k < chars.length; k++) next[k] = chars[k];
      setCode(next);
      const focusIdx = Math.min(chars.length, 5);
      codeRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...code];
    next[i] = v;
    setCode(next);
    if (i < 5) codeRefs.current[i + 1]?.focus();
  };

  const handleCodeKeyDown = (
    i: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      codeRefs.current[i - 1]?.focus();
    }
  };

  const submitOtp = useCallback(async () => {
    const joined = code.join("");
    if (joined.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }
    setVerifying(true);
    setError(null);
    try {
      await verifyEmailOtp(email, joined);
      trackEvent("checkout_otp_verified", {});
      onVerified();
    } catch (err) {
      const msg = friendlyAiRoomMessage(
        err,
        "Could not verify the code. Please try again."
      );
      setError(msg);
      trackEvent("checkout_otp_failed", { error: msg });
      setCode(["", "", "", "", "", ""]);
      setTimeout(() => codeRefs.current[0]?.focus(), 50);
    } finally {
      setVerifying(false);
    }
  }, [code, email, onVerified, verifyEmailOtp]);

  // Auto-submit once all 6 digits are present.
  useEffect(() => {
    if (sending || verifying) return;
    if (code.every((c) => c.length === 1)) {
      submitOtp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-lg shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-7 sm:p-9">
          <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-5 bg-gray-100">
            <Mail size={22} className="text-black" />
          </div>

          <h3 className="text-xl text-center font-semibold mb-2 text-gray-900">
            Verify your email
          </h3>
          <p className="text-center text-sm text-gray-500 mb-6">
            {sending ? (
              <>Sending a 6-digit code to </>
            ) : (
              <>We sent a 6-digit code to </>
            )}
            <span className="font-medium text-gray-900">{email}</span>
          </p>

          <div
            className="flex justify-center gap-2 mb-5"
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (/^\d{4,6}$/.test(text.trim())) {
                e.preventDefault();
                handleCodeChange(0, text.trim());
              }
            }}
          >
            {code.map((c, i) => (
              <input
                key={i}
                ref={(el) => {
                  codeRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={c}
                onChange={(e) => {
                  handleCodeChange(i, e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => handleCodeKeyDown(i, e)}
                disabled={sending || verifying}
                className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-md border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-black transition disabled:bg-gray-50 disabled:opacity-60"
                style={error ? { borderColor: "#fca5a5" } : undefined}
                aria-label={`Digit ${i + 1}`}
              />
            ))}
          </div>

          {error && (
            <p className="text-xs text-red-600 text-center mb-4">{error}</p>
          )}

          <button
            type="button"
            onClick={submitOtp}
            disabled={sending || verifying || code.join("").length !== 6}
            className="w-full py-3 rounded-md font-medium text-sm tracking-wide text-white bg-black hover:bg-gray-900 flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {verifying ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Verifying…
              </>
            ) : sending ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Sending code…
              </>
            ) : (
              <>
                <CheckCircle size={15} /> Verify &amp; continue
              </>
            )}
          </button>

          <div className="flex items-center justify-center mt-5 text-xs">
            <button
              type="button"
              onClick={handleResend}
              disabled={resendIn > 0 || sending || verifying}
              className="font-medium text-gray-700 hover:text-black transition-colors disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
