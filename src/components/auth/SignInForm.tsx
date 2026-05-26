"use client";
import Link from "next/link";
import GoogleSignIn from "@/components/auth/GoogleSignIn";
import AiRoomGate from "@/components/ai-room-v2/AiRoomGate";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/common/Logo";
import { trackEvent, identifyUser } from "@/lib/analytics";
import { wasPasswordNudgeDismissed } from "@/components/auth/PasswordNudgeBanner";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [useOtp, setUseOtp] = useState(false);
  const [otpRedirect, setOtpRedirect] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const navigate = useRouter();
  const { signIn, isAuthenticated, requestEmailOtp, verifyEmailOtp, checkAuth } = useAuth();

  const handleOtpRequest = useCallback(
    async (email: string, opts?: { fullName?: string; phone?: string }) => {
      await requestEmailOtp(email, opts);
      trackEvent("sign_in_otp_requested", { method: "otp" });
    },
    [requestEmailOtp]
  );

  const handleOtpVerify = useCallback(
    async (email: string, code: string) => {
      const { user } = await verifyEmailOtp(email, code);
      trackEvent("user_signed_in", { method: "otp" });
      if (user?.id) identifyUser(user.id, { email: user.email });
      // Honor an explicit non-default redirect target.
      const redirectParam = searchParams.get("redirect_to");
      if (redirectParam && redirectParam !== "/dashboard") {
        setOtpRedirect(redirectParam);
        return { creditsRemaining: 0 };
      }
      // The verify-otp response may not include `has_password`. Refresh from
      // /me so we never nudge a user who actually has a password set.
      let resolved = user;
      if (resolved?.has_password === undefined) {
        try {
          const fresh = await checkAuth();
          if (fresh) resolved = fresh;
        } catch {
          /* keep `resolved` as the verify-otp user; fall through */
        }
      }
      const userId = resolved?.id;
      const isPasswordless = resolved?.has_password !== true;
      const dismissed = userId ? wasPasswordNudgeDismissed(userId) : false;
      if (isPasswordless && !dismissed) {
        trackEvent("password_nudge_shown", { source: "signin_otp" });
        setOtpRedirect("/dashboard/security?from=otp");
      } else {
        setOtpRedirect("/dashboard");
      }
      return { creditsRemaining: 0 };
    },
    [verifyEmailOtp, searchParams, checkAuth]
  );

  // OTP verify writes the access_token + sets isAuthenticated, which the
  // effect below picks up to do the single canonical redirect. We don't
  // navigate from this callback to avoid a double push race.
  const handleOtpVerified = useCallback(() => {}, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const target =
      otpRedirect || searchParams.get("redirect_to") || "/dashboard";
    navigate.push(target);
  }, [isAuthenticated, navigate, searchParams, otpRedirect]);

  // Handle OAuth errors from URL parameters
  useEffect(() => {
    const urlError = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    if (urlError) {
      console.error(" OAuth Error from URL:", urlError);
      console.error(" Error Description:", errorDescription);

      let errorMessage = "Authentication failed";

      switch (urlError) {
        case "oauth_error":
          errorMessage = "OAuth authentication failed. Please try again.";
          break;
        case "access_denied":
          errorMessage = "Access was denied. Please try signing in again.";
          break;
        case "invalid_request":
          errorMessage = "Invalid authentication request. Please try again.";
          break;
        case "server_error":
          errorMessage = "Server error occurred during authentication.";
          break;
        default:
          errorMessage =
            errorDescription || `Authentication error: ${urlError}`;
      }

      setError(errorMessage);

      // Clean up the URL by removing error parameters
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn(formData.email, formData.password);

      // Simplified success check - just check if success is true and no error
      if (result?.success === true && !result?.error) {
        trackEvent("user_signed_in", { method: "email" });
        if (result?.user?.id) {
          identifyUser(result.user.id, { email: formData.email });
        }
        const redirectTo = searchParams.get("redirect_to") || "/dashboard";
        navigate.push(redirectTo);
      } else {
        const errorMessage = result?.error || "Sign in failed - unknown error";
        trackEvent("user_sign_in_failed", { error_message: errorMessage });
        console.error(" Sign in failed:", errorMessage);
        setError(errorMessage);
      }
    } catch (err) {
      console.error(" Sign in exception:", err);
      // setError(`An unexpected error occurred: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleOAuthSuccess = () => {
    // Clear any existing errors
    setError("");
    // Navigate to dashboard
    const redirectTo = searchParams.get("redirect_to") || "/dashboard";
    navigate.push(redirectTo);
  };

  const handleOAuthError = (error: string) => {
    console.error(" OAuth error callback triggered:", error);
    setError(error);
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Link href="/" className="inline-block mb-8">
            <Logo className="h-12 md:h-14 w-auto mx-auto" />
          </Link>
          <h2 className="font-didot text-3xl text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600">
            Sign in to your account to continue your luxury furniture journey
          </p>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <p className="text-red-800 text-sm">{error}</p>
          </motion.div>
        )}

        {useOtp ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <AiRoomGate
              requestOtp={handleOtpRequest}
              verifyOtp={handleOtpVerify}
              onVerified={handleOtpVerified}
              onCancel={() => setUseOtp(false)}
              title="Sign in with an email code"
              subtitle="We'll email you a 6-digit code. No password required — and if you don't have an account yet, we'll create one for you."
              showPasswordLink={false}
              cancelLabel="Use password instead"
            />
          </motion.div>
        ) : (
        <>
        {/* Google Sign In */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <GoogleSignIn
            variant="signin"
            onError={handleOAuthError}
            onSuccess={handleOAuthSuccess}
          />

          <button
            type="button"
            onClick={() => { setError(""); setUseOtp(true); }}
            className="w-full mt-3 py-3 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 transition-colors text-sm font-medium text-stone-700 flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" />
            Email me a sign-in code
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                Or sign in with email
              </span>
            </div>
          </div>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                className="h-4 w-4 text-stone-600 focus:ring-stone-500 border-gray-300 rounded"
              />
              <label
                htmlFor="rememberMe"
                className="ml-2 block text-sm text-gray-700"
              >
                Remember me
              </label>
            </div>
            <Link
              href="/forgot-password"
              className="text-sm text-stone-600 hover:text-stone-800 transition-colors font-medium"
            >
              Forgot password?
            </Link>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none disabled:hover:scale-100"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>

          {/* Sign Up Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-stone-600 hover:text-stone-800 transition-colors"
              >
                Create one now
              </Link>
            </p>
          </div>
        </motion.form>
        </>
        )}
      </div>
    </div>
  );
}
