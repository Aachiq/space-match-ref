"use client";

import { useState } from "react";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { API_BACKEND } from "@/utils/constants";
import { trackEvent } from "@/lib/analytics";

export default function BlogNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const resetStatus = () => {
    if (status === "error" || status === "success") {
      setStatus("idle");
      setMessage("");
    }
  };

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
        error instanceof Error ? error.message : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <section className="bg-black py-16 md:py-20 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(214,172,96,0.10) 0%, transparent 65%)",
        }}
      />
      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        <p className="text-[0.62rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-4">
          Stay Inspired
        </p>
        <h2 className="font-playfair text-white text-3xl md:text-4xl font-bold tracking-tight mb-3">
          Subscribe to Luxury Insights
        </h2>
        <p className="text-white/60 text-sm font-light mb-8">
          Get exclusive tips, trends, and inspiration delivered to your inbox.
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              resetStatus();
            }}
            placeholder="Enter your email"
            required
            disabled={status === "loading" || status === "success"}
            className="flex-1 bg-transparent border border-gray-600 text-white placeholder-white/40 text-sm px-4 py-3 outline-none focus:border-[#d6ac60] transition-colors duration-200 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className="bg-[#d6ac60] text-[#1a1a4d] text-[0.72rem] font-semibold tracking-[0.16em] uppercase px-7 py-3 hover:bg-white transition-colors duration-200 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {status === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
            {status === "loading" ? "Subscribing..." : "Subscribe"}
          </button>
        </form>

        {message && (
          <div
            className={`mt-4 flex items-center justify-center gap-2 text-sm ${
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
    </section>
  );
}
