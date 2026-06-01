"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { friendlyAiRoomMessage } from "@/services/aiRoom.service";

const GOLD = "#d6ac60";
const TEXT = "#1A1A1A";

const slideVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.28, ease: "easeIn" } },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+[1-9]\d{1,14}$/;
const RESEND_COOLDOWN_S = 30;

export default function AiRoomGate({
  onVerified,
  onCancel,
  requestOtp,
  verifyOtp,
  title,
  subtitle,
  showPasswordLink = true,
  cancelLabel = "Cancel",
}: {
  onVerified: () => void;
  onCancel: () => void;
  requestOtp: (email: string, opts?: { fullName?: string; phone?: string }) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<{ creditsRemaining: number }>;
  /** Optional title for the email step. Defaults to AI Room copy. */
  title?: string;
  /** Optional subtitle for the email step. Defaults to AI Room copy. */
  subtitle?: string;
  /** Show "Prefer a password? Sign in" link below the form. Default true. */
  showPasswordLink?: boolean;
  /** Label for the secondary action (defaults to "Cancel"). */
  cancelLabel?: string;
}) {
  const [phase, setPhase] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  // Synchronous in-flight lock. State-based `submitting` can be bypassed by
  // rapid same-tick clicks (the disabled attr lags a render); this ref blocks
  // concurrent request-otp calls so exactly one fires per user-initiated send.
  const sendingRef = useRef(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setInterval(() => setResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendIn]);

  const sendCode = async (em: string) => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const opts: { fullName?: string; phone?: string } = {};
      const trimmedName = fullName.trim();
      const trimmedPhone = phone.trim();
      if (trimmedName) opts.fullName = trimmedName.slice(0, 120);
      if (trimmedPhone) opts.phone = trimmedPhone;
      await requestOtp(em, opts);
      trackEvent("ai_room_email_submitted", { email_domain: em.split("@")[1] });
      trackEvent("ai_room_otp_sent", {});
      setPhase("otp");
      setResendIn(RESEND_COOLDOWN_S);
      setCode(["", "", "", "", "", ""]);
      setTimeout(() => codeRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(friendlyAiRoomMessage(err, "Could not send the code. Please try again."));
    } finally {
      setSubmitting(false);
      sendingRef.current = false;
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const em = email.trim();
    if (!EMAIL_RE.test(em)) {
      setError("Please enter a valid email address.");
      return;
    }
    const trimmedPhone = phone.trim();
    if (trimmedPhone && !PHONE_RE.test(trimmedPhone)) {
      setError("Phone must be in international format (e.g. +971501234567). No spaces or dashes.");
      return;
    }
    await sendCode(em);
  };

  const handleResend = async () => {
    if (resendIn > 0 || submitting) return;
    await sendCode(email.trim());
  };

  const handleCodeChange = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, "");
    if (!v) {
      const next = [...code];
      next[i] = "";
      setCode(next);
      return;
    }
    // Handle paste of full 6 digits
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

  const handleCodeKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      codeRefs.current[i - 1]?.focus();
    }
  };

  const submitOtp = async () => {
    const joined = code.join("");
    if (joined.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await verifyOtp(email.trim(), joined);
      trackEvent("ai_room_otp_verified", {});
      onVerified();
    } catch (err) {
      const msg = friendlyAiRoomMessage(err, "Could not verify the code. Please try again.");
      setError(msg);
      trackEvent("ai_room_otp_failed", { error: msg });
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-submit when 6 digits are entered.
  useEffect(() => {
    if (phase !== "otp") return;
    if (code.every((c) => c.length === 1) && !submitting) {
      submitOtp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, phase]);

  return (
    <motion.div
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-md mx-auto px-4 py-12"
    >
      <div
        className="bg-white rounded-2xl shadow-sm overflow-hidden"
        style={{ border: "1px solid #ede9e3" }}
      >
        <div className="p-7 sm:p-9">
          <div
            className="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-5"
            style={{ backgroundColor: `${GOLD}1a` }}
          >
            <Mail size={22} style={{ color: GOLD }} />
          </div>

          {phase === "email" ? (
            <>
              <h3
                className="text-xl text-center font-bold mb-2"
                style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
              >
                {title ?? "Verify your email"}
              </h3>
              <p className="text-center text-sm text-gray-500 mb-6">
                {subtitle ?? "We'll send you a 6-digit code so we can save your designs and give you 3 free generations."}
              </p>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 block mb-2">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(null); }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:outline-none focus:ring-2 transition"
                    style={{ borderColor: error ? "#fca5a5" : "#e5e7eb" }}
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 block mb-2">
                    Full name <span className="normal-case tracking-normal font-normal text-gray-300">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => { setFullName(e.target.value.slice(0, 120)); setError(null); }}
                    placeholder="Jane Doe"
                    autoComplete="name"
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:outline-none focus:ring-2 transition"
                    style={{ borderColor: "#e5e7eb" }}
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 block mb-2">
                    Phone number <span className="normal-case tracking-normal font-normal text-gray-300">(optional)</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); setError(null); }}
                    placeholder="+971501234567"
                    autoComplete="tel"
                    disabled={submitting}
                    className="w-full px-4 py-3 rounded-md border border-gray-200 text-sm focus:outline-none focus:ring-2 transition"
                    style={{ borderColor: error && PHONE_RE.test(phone.trim()) === false && phone.trim() ? "#fca5a5" : "#e5e7eb" }}
                  />
                  <p className="text-[10px] text-gray-400 mt-1">International format with country code, e.g. +971501234567</p>
                </div>

                {error && (
                  <p className="text-xs text-red-600">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-md font-semibold text-sm tracking-wide text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-60"
                  style={{ backgroundColor: GOLD }}
                >
                  {submitting ? (
                    <><Loader2 size={16} className="animate-spin" /> Sending…</>
                  ) : (
                    "Send code"
                  )}
                </button>

                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {cancelLabel}
                </button>

                {showPasswordLink && (
                  <p className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100 mt-3">
                    Prefer a password?{" "}
                    <Link
                      href="/signin"
                      className="font-medium hover:underline"
                      style={{ color: GOLD }}
                    >
                      Sign in
                    </Link>
                  </p>
                )}
              </form>
            </>
          ) : (
            <>
              <h3
                className="text-xl text-center font-bold mb-2"
                style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
              >
                Enter your code
              </h3>
              <p className="text-center text-sm text-gray-500 mb-6">
                We sent a 6-digit code to <span className="font-medium" style={{ color: TEXT }}>{email}</span>
              </p>

              <div className="flex justify-center gap-2 mb-5" onPaste={(e) => {
                const text = e.clipboardData.getData("text");
                if (/^\d{4,6}$/.test(text.trim())) {
                  e.preventDefault();
                  handleCodeChange(0, text.trim());
                }
              }}>
                {code.map((c, i) => (
                  <input
                    key={i}
                    ref={(el) => { codeRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={c}
                    onChange={(e) => { handleCodeChange(i, e.target.value); setError(null); }}
                    onKeyDown={(e) => handleCodeKeyDown(i, e)}
                    disabled={submitting}
                    className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-md border focus:outline-none focus:ring-2 transition"
                    style={{ borderColor: error ? "#fca5a5" : "#e5e7eb", color: TEXT }}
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
                disabled={submitting || code.join("").length !== 6}
                className="w-full py-3 rounded-md font-semibold text-sm tracking-wide text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-60"
                style={{ backgroundColor: GOLD }}
              >
                {submitting ? (
                  <><Loader2 size={16} className="animate-spin" /> Verifying…</>
                ) : (
                  <><CheckCircle size={15} /> Verify &amp; continue</>
                )}
              </button>

              <div className="flex items-center justify-between mt-5 text-xs">
                <button
                  type="button"
                  onClick={() => { setPhase("email"); setError(null); setCode(["","","","","",""]); }}
                  className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition-colors"
                >
                  <ArrowLeft size={12} /> Change email
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendIn > 0 || submitting}
                  className="font-medium transition-colors disabled:cursor-not-allowed"
                  style={{ color: resendIn > 0 ? "#9ca3af" : GOLD }}
                >
                  {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                </button>
              </div>

              <p className="text-[11px] text-gray-400 text-center mt-4 leading-relaxed">
                Enter the code from your most recent email. Requesting a new code
                makes older codes stop working.
              </p>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
