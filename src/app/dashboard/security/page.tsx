"use client";
export const dynamic = "force-dynamic";

import {
  Building,
  CheckCircle,
  CreditCard,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import {
  friendlySetPasswordMessage,
  setPassword as setPasswordApi,
} from "@/services/account.service";
import { markPasswordNudgeDismissed } from "@/components/auth/PasswordNudgeBanner";

const MIN_LEN = 8;

function formatDate(value?: string | null) {
  if (!value) return null;
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

export default function SecurityPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, loading, checkAuth } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fromOtp = searchParams.get("from") === "otp";

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/signin?redirect_to=/dashboard/security");
    }
  }, [loading, isAuthenticated, router]);

  // Visiting the page implicitly dismisses any pending nudge for this user.
  useEffect(() => {
    if (user?.id) markPasswordNudgeDismissed(user.id);
  }, [user?.id]);

  const hasPassword = user?.has_password === true;
  const passwordSetAt = formatDate(user?.password_set_at ?? null);

  const sidebarItems = useMemo(
    () => [
      { id: "overview", label: "Overview", icon: Home, path: "/dashboard" },
      { id: "orders", label: "My Orders", icon: Package, path: "/dashboard/orders" },
      { id: "wishlist", label: "Wishlist", icon: Heart, path: "/dashboard/wishlist" },
      { id: "addresses", label: "Addresses", icon: MapPin, path: "/dashboard/addresses" },
      { id: "payment", label: "Payment Methods", icon: CreditCard, path: "/dashboard/payment" },
      { id: "profile", label: "Profile Settings", icon: User, path: "/dashboard/profile" },
      { id: "security", label: "Security", icon: Lock, path: "/dashboard/security" },
      { id: "company", label: "Company Profile", icon: Building, path: "/dashboard/company-profile" },
      { id: "support", label: "Help & Support", icon: HelpCircle, path: "/dashboard/support" },
      { id: "consultations", label: "Consultations Chat", icon: MessageCircle, path: "/dashboard/consultations" },
    ],
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < MIN_LEN) {
      setError(`Password must be at least ${MIN_LEN} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await setPasswordApi(newPassword);
      trackEvent("password_set", {
        was_passwordless: !hasPassword,
        source: fromOtp ? "otp_redirect" : "dashboard",
      });
      setSuccess(
        hasPassword
          ? "Your password has been updated."
          : "Password set! You can now sign in with your email and password."
      );
      setNewPassword("");
      setConfirmPassword("");
      await checkAuth();
    } catch (err) {
      setError(
        friendlySetPasswordMessage(err, "Couldn't set your password. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4">
                {sidebarItems.map((item) => {
                  const isActive =
                    item.path === "/dashboard"
                      ? pathname === "/dashboard" || pathname === "/dashboard/"
                      : pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.id}
                      href={item.path}
                      onClick={() => {
                        const previous =
                          sidebarItems.find((i) =>
                            i.path === "/dashboard"
                              ? pathname === "/dashboard"
                              : pathname.startsWith(i.path)
                          )?.id || null;
                        if (previous !== item.id) {
                          trackEvent("dashboard_tab_switched", {
                            tab: item.id,
                            previous_tab: previous,
                          });
                        }
                      }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5 ${
                        isActive
                          ? "bg-black text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Security</h1>
              <p className="text-sm text-gray-600 mt-1">
                Manage how you sign in to your SpaceMatch account.
              </p>
            </div>

            {fromOtp && !hasPassword && (
              <div className="rounded-xl border border-[#d6ac60]/40 bg-[#fdf8ee] p-5">
                <h2 className="text-base font-semibold text-stone-900">
                  You're signed in!
                </h2>
                <p className="text-sm text-stone-700 mt-1">
                  Set a password below so you can sign in faster next time —
                  without waiting for an email code.
                </p>
              </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#d6ac60]/15 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#a07f3f]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Password
                  </h2>
                  {hasPassword ? (
                    <p className="text-sm text-gray-600 mt-1">
                      Password set
                      {passwordSetAt ? ` on ${passwordSetAt}` : ""}.
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">
                      Email codes only — no password set.
                    </p>
                  )}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    {hasPassword ? "New password" : "Password"}
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={MIN_LEN}
                      className="w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#d6ac60] focus:border-[#d6ac60] outline-none transition"
                      placeholder={`At least ${MIN_LEN} characters`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={showNew ? "Hide password" : "Show password"}
                    >
                      {showNew ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={MIN_LEN}
                      className="w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#d6ac60] focus:border-[#d6ac60] outline-none transition"
                      placeholder="Re-enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={
                        showConfirm ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-800 text-sm">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-700 mt-0.5 shrink-0" />
                    <p className="text-green-800 text-sm">{success}</p>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#d6ac60] hover:bg-[#c39a52] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                  >
                    {submitting
                      ? "Saving…"
                      : hasPassword
                      ? "Update password"
                      : "Set password"}
                  </button>
                  <p className="text-xs text-gray-500">
                    Use at least {MIN_LEN} characters.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
