"use client";
import { useState } from "react";
import { API_BACKEND } from "@/utils/constants";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function NewsletterBar() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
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
          templateParams: { PRENOM: userName },
        }),
      });
      const data = await response.json();
      if (data.success) {
        trackEvent("newsletter_subscribed");
        setStatus("success");
        setMessage(data.message || "Successfully subscribed!");
        setEmail("");
      } else {
        throw new Error(data.error || "Subscription failed");
      }
    } catch (error) {
      trackEvent("newsletter_subscription_failed", {
        error_message: error instanceof Error ? error.message : "Unknown error",
      });
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  const resetStatus = () => {
    if (status === "error" || status === "success") {
      setStatus("idle");
      setMessage("");
    }
  };

  return (
    <section className="bg-[#1a1a18] py-16 px-6">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="md:max-w-xs">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6ac60] uppercase mb-2">
              Stay in the loop
            </p>
            <h3 className="text-white font-semibold text-xl uppercase tracking-widest mb-2">
              Be the First to Know!
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Discover new collections, exclusive offers, and design inspiration
              from SpaceMatch.
            </p>
          </div>

          <div className="flex-1 md:max-w-md">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-0"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  resetStatus();
                }}
                placeholder="Enter your email address"
                disabled={status === "loading" || status === "success"}
                className="flex-1 bg-transparent border border-gray-600 text-white placeholder-gray-500 px-4 py-3 text-sm focus:outline-none focus:border-[#d6ac60] transition-colors duration-200"
              />
              <button
                type="submit"
                disabled={status === "loading" || status === "success"}
                className="bg-[#d6ac60] text-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-widest hover:bg-[#c49a4e] transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {status === "loading" && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </form>

            {message && (
              <div
                className={`mt-3 flex items-center gap-2 text-sm ${
                  status === "success" ? "text-green-400" : "text-red-400"
                }`}
              >
                {status === "success" ? (
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
