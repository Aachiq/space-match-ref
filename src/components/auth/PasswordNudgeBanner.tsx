"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const STORAGE_PREFIX = "password_nudge_dismissed:";

function dismissedKey(userId: string) {
  return `${STORAGE_PREFIX}${userId}`;
}

export function wasPasswordNudgeDismissed(userId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(dismissedKey(userId)) === "1";
  } catch {
    return false;
  }
}

export function markPasswordNudgeDismissed(userId: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(dismissedKey(userId), "1");
  } catch {
    /* ignore */
  }
}

interface Props {
  userId: string;
  source: "ai_room" | "signin";
  onDismiss?: () => void;
  className?: string;
}

export default function PasswordNudgeBanner({
  userId,
  source,
  onDismiss,
  className,
}: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    trackEvent("password_nudge_shown", { source, user_id: userId });
  }, [source, userId]);

  const handleDismiss = () => {
    trackEvent("password_nudge_dismissed", { source, user_id: userId });
    markPasswordNudgeDismissed(userId);
    setVisible(false);
    onDismiss?.();
  };

  const handleClick = () => {
    trackEvent("password_nudge_clicked", { source, user_id: userId });
    markPasswordNudgeDismissed(userId);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className={
            className ??
            "mx-auto max-w-4xl mt-4 mb-2 rounded-xl border border-[#d6ac60]/40 bg-[#fdf8ee] px-4 py-3 sm:px-5 sm:py-4 shadow-sm"
          }
          role="status"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="shrink-0 w-9 h-9 rounded-full bg-[#d6ac60]/15 flex items-center justify-center">
                <Lock className="w-4 h-4 text-[#a07f3f]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-900">
                  Want to set a password so you can sign in faster next time?
                </p>
                <p className="text-xs text-stone-600 mt-0.5">
                  You're signed in with an email code. Add a password to skip
                  the code next time.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={handleDismiss}
                className="text-sm text-stone-600 hover:text-stone-900 px-3 py-2"
              >
                Maybe later
              </button>
              <Link
                href="/dashboard/security?from=nudge"
                onClick={handleClick}
                className="inline-flex items-center justify-center text-sm font-medium px-4 py-2 rounded-lg bg-[#d6ac60] hover:bg-[#c39a52] text-white transition-colors"
              >
                Set a password
              </Link>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss"
                className="ml-1 p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
