"use client";
import { AlertCircle, CheckCircle, Loader2, Sparkles } from "lucide-react";
import FramerMotion from "../common/FramerMotion";
import { useState } from "react";
import { API_BACKEND } from "@/utils/constants";
import { trackEvent } from "@/lib/analytics";

export default function NewsLetter() {
    // Newsletter form state
    const [email, setEmail] = useState("");
    const [newsletterStatus, setNewsletterStatus] = useState<
        "idle" | "loading" | "success" | "error"
    >("idle");
    const [newsletterMessage, setNewsletterMessage] = useState("");
    // Newsletter form handler
    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !email.includes("@")) {
            setNewsletterStatus("error");
            setNewsletterMessage("Please enter a valid email address");
            return;
        }

        setNewsletterStatus("loading");

        try {
            const cleanEmail = email.toLowerCase().trim();
            const userName = cleanEmail.split("@")[0];

            const response = await fetch(`${API_BACKEND}/api/send-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    toEmail: cleanEmail,
                    toName: userName,
                    type: "newsletter",
                    templateParams: {
                        PRENOM: userName,
                    },
                }),
            });

            const data = await response.json();

            if (data.success) {
                trackEvent("newsletter_subscribed");
                setNewsletterStatus("success");
                setNewsletterMessage(
                    data.message ||
                        "Successfully subscribed! Check your email for a welcome message.",
                );
                setEmail("");
            } else {
                throw new Error(data.error || "Subscription failed");
            }
        } catch (error) {
            trackEvent("newsletter_subscription_failed", {
                error_message:
                    error instanceof Error ? error.message : "Unknown error",
            });
            console.error("Newsletter subscription error:", error);
            setNewsletterStatus("error");
            setNewsletterMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
            );
        }
    };

    const resetNewsletterStatus = () => {
        if (newsletterStatus === "error" || newsletterStatus === "success") {
            setNewsletterStatus("idle");
            setNewsletterMessage("");
        }
    };

    return (
        <section className="py-16 bg-white">
            <div className="container-custom">
                <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="max-w-2xl mx-auto text-center"
                >
                    <div className="mb-8">
                        <Sparkles className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                        <h2 className="font-serif text-3xl md:text-4xl mb-4">
                            Stay Inspired
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Be the first to discover new collections, exclusive
                            offers, and design inspiration from Spacematch.
                        </p>
                    </div>

                    <form
                        onSubmit={handleNewsletterSubmit}
                        className="max-w-md mx-auto space-y-4"
                    >
                        <div className="flex flex-col sm:flex-row gap-4">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    resetNewsletterStatus();
                                }}
                                placeholder="Enter your email address"
                                className="flex-1 px-4 py-3 border border-gray-300 focus:outline-none focus:border-black text-gray-900"
                                required
                                disabled={newsletterStatus === "loading"}
                            />
                            <button
                                type="submit"
                                disabled={
                                    newsletterStatus === "loading" ||
                                    newsletterStatus === "success"
                                }
                                className="bg-black text-white px-8 py-3 font-medium hover:bg-gray-900 
                           transition-colors uppercase tracking-wide disabled:opacity-50 
                           disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {newsletterStatus === "loading" && (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                )}
                                {newsletterStatus === "loading"
                                    ? "Subscribing..."
                                    : "Subscribe"}
                            </button>
                        </div>

                        {/* Status Messages */}
                        {newsletterMessage && (
                            <FramerMotion
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
                                    newsletterStatus === "success"
                                        ? "bg-green-50 text-green-700 border border-green-200"
                                        : "bg-red-50 text-red-700 border border-red-200"
                                }`}
                            >
                                {newsletterStatus === "success" ? (
                                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                                ) : (
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                )}
                                <span>{newsletterMessage}</span>
                            </FramerMotion>
                        )}
                    </form>

                    <p className="text-sm text-gray-500 mt-4">
                        Join over 50,000 design enthusiasts. Unsubscribe at any
                        time.
                    </p>
                </FramerMotion>
            </div>
        </section>
    );
}
