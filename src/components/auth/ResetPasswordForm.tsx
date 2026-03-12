"use client"
import { motion } from "framer-motion";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { trackEvent } from "@/lib/analytics";

export default function ResetPasswordForm() {
    const [formData, setFormData] = useState({
        email: "",
        otp: "",
        password: "",
        confirmPassword: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useRouter();

    // Initialize Supabase client (client-side)
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        try {
            // Verify OTP
            const { data, error } = await supabase.auth.verifyOtp({
                email: formData.email,
                token: formData.otp,
                type: "recovery",
            });

            if (error) {
                console.error(" OTP verification failed:", error.message);
                setError("Invalid or expired OTP. Please request a new code. <a href='/forgot-password' class='underline'>Request a new code</a>");
                setIsLoading(false);
                return;
            }

            if (data.session) {
                // Update password
                const { error: updateError } = await supabase.auth.updateUser({
                    password: formData.password,
                });

                if (!updateError) {
                    trackEvent('password_reset_completed');
                    setSuccess("Password updated successfully! Redirecting to sign-in...");
                    await supabase.auth.signOut();
                    setTimeout(() => navigate.push("/signin"), 2000);
                    return;
                }
                setError(updateError.message);
            } else {
                setError("Failed to verify OTP. Please try again. <a href='/forgot-password' class='underline'>Request a new code</a>");
            }
        } catch (err) {
            console.error(" Submit exception:", err);
            setError("An error occurred. Please try requesting a new password reset. <a href='/forgot-password' class='underline'>Request a new code</a>");
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    return (
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                >
                    <Link href="/" className="inline-block mb-8">
                        <Image
                            width={1640}
                            height={664}
                            src="/images/logo-transparent.png"
                            alt="SpaceMatch"
                            className="h-16 md:h-20 w-auto object-contain mx-auto"
                        />
                    </Link>
                    <h2 className="font-didot text-3xl text-gray-900 mb-2">
                        Reset Your Password
                    </h2>
                    <p className="text-gray-600">
                        Enter your email, OTP code, and new password
                    </p>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 border border-red-200 rounded-lg p-4"
                    >
                        <p className="text-red-800 text-sm" dangerouslySetInnerHTML={{ __html: error }} />
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-50 border border-green-200 rounded-lg p-4"
                    >
                        <p className="text-green-800 text-sm">{success}</p>
                    </motion.div>
                )}

                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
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

                    <div>
                        <label
                            htmlFor="otp"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            OTP Code
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="otp"
                                name="otp"
                                type="text"
                                required
                                value={formData.otp}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                placeholder="Enter your OTP code"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            New Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                placeholder="Enter your new password"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Confirm Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                required
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/80 backdrop-blur-sm"
                                placeholder="Confirm your new password"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none disabled:hover:scale-100"
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>Update Password</span>
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                        )}
                    </button>

                    <div className="text-center">
                        <p className="text-sm text-gray-600">
                            Back to{" "}
                            <Link
                                href="/signin"
                                className="font-medium text-stone-600 hover:text-stone-800 transition-colors"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </motion.form>
            </div>
        </div>
    )
}
