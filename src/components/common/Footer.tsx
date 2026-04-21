"use client";
import { useState } from "react";
import Logo from "./Logo";
import {
  Mail,
  Phone,
  Instagram,
  Facebook,
  Linkedin,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import Image from "next/image";

export default function Footer() {
  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [email, setEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");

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
      const response = await fetch(`${API_BASE_URL}/api/send-email`, {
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
        setNewsletterStatus("success");
        setNewsletterMessage(
          data.message ||
            "Successfully subscribed! Check your email for a welcome message.",
        );
        setEmail("");
        if (typeof window !== "undefined" && (window as any).gtag) {
          (window as any).gtag("event", "sign_up", { method: "newsletter" });
        }
      } else {
        throw new Error(data.error || "Subscription failed");
      }
    } catch (error) {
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
    <footer className="bg-white border-t border-gray-200">
      <div className="container-custom py-10 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {/* Company info */}
          <div className="col-span-2 md:col-span-1 space-y-6">
            <div>
              <Logo className="h-8 md:h-9 w-auto" />
            </div>
            <p className="text-gray-600 max-w-xs leading-relaxed text-sm">
              Curating the finest furniture designs from around the world,
              bringing elegance and sophistication to your home.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/spacematch.ae/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-[#d6ac60] transition-colors"
              >
                <Instagram size={20} />
              </a>
              <a
                href="https://www.tiktok.com/@spacematch_official"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-[#d6ac60] transition-colors"
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/spacematch.ae"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-[#d6ac60] transition-colors"
              >
                <Facebook size={20} />
              </a>
              <a
                href="https://www.linkedin.com/company/spacematch-ae/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-[#d6ac60] transition-colors"
              >
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-6">
            <h4 className="font-semibold text-lg text-gray-600 uppercase">Shop</h4>
            <ul className="space-y-3">
              {[
                { href: "/category/living-room", label: "Living Room" },
                { href: "/category/bedroom", label: "Bedroom" },
                { href: "/category/dining", label: "Dining" },
                { href: "/category/office", label: "Office" },
                { href: "/category/kitchen", label: "Kitchen" },
                { href: "/category/entryway", label: "Entryway" },
                { href: "/category/outdoor", label: "Outdoor" },
                { href: "/category/toilet", label: "Toilet" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() =>
                      trackEvent("footer_link_clicked", {
                        link_text: label,
                        link_url: href,
                      })
                    }
                    className="text-gray-600 hover:text-[#d6ac60] transition-colors text-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="font-semibold text-lg text-gray-600 uppercase">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                { href: "/contact", label: "Contact Us" },
                { href: "/faq", label: "FAQ" },
                { href: "/about-us", label: "About" },
                { href: "/interior-designers", label: "Interior Designers" },
                { href: "/shipping-delivery", label: "Shipping & Delivery" },
                { href: "/designer-room-styles", label: "Smart AI Design" },
                { href: "/become-a-partner", label: "Become a Partner" },
                { href: "/projects", label: "Projects" },
              ].map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={() =>
                      trackEvent("footer_link_clicked", {
                        link_text: label,
                        link_url: href,
                      })
                    }
                    className="text-gray-600 hover:text-[#d6ac60] transition-colors text-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div className="col-span-2 md:col-span-1 space-y-6">
            <h4 className="font-semibold text-lg text-gray-600 uppercase">
              Contact
            </h4>
            <div className="space-y-4">
              <div className="flex items-center">
                <Mail size={16} className="text-gray-400 mr-3" />
                <span className="text-gray-600 text-sm">
                  contact@spacematch.ae
                </span>
              </div>
              <div className="flex items-center">
                <Phone size={16} className="text-gray-400 mr-3" />
                <span className="text-gray-600 text-sm">+971 50 671 6344</span>
              </div>
            </div>
            <div className="pt-4">
              <h5 className="font-semibold text-gray-600 uppercase my-1">
                Newsletter
              </h5>
              <div className="space-y-3">
                <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                  <input
                    type="email"
                    value={email}
                    placeholder="Your email"
                    onChange={(e) => {
                      setEmail(e.target.value);
                      resetNewsletterStatus();
                    }}
                    className="w-full px-4 py-2 text-sm border border-gray-300 focus:outline-none focus:border-[#d6ac60]"
                    disabled={newsletterStatus === "loading"}
                    required
                  />
                  <button
                    type="submit"
                    disabled={
                      newsletterStatus === "loading" ||
                      newsletterStatus === "success"
                    }
                    className="w-full px-6 py-2 bg-black text-white hover:bg-[#d6ac60] transition-colors
                            text-sm font-medium uppercase tracking-wide disabled:opacity-50
                            disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {newsletterStatus === "loading" && (
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    )}
                    {newsletterStatus === "loading"
                      ? "Sending..."
                      : "Subscribe"}
                  </button>
                </form>

                {newsletterMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-2 rounded text-xs flex items-center gap-2 ${
                      newsletterStatus === "success"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {newsletterStatus === "success" ? (
                      <CheckCircle className="w-3 h-3 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3 h-3 shrink-0" />
                    )}
                    <span className="leading-tight">{newsletterMessage}</span>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-gray-600 text-sm text-center md:text-left">
              © {new Date().getFullYear()} SpaceMatch. All rights reserved. All
              prices include VAT.
            </p>

            {/* Payment icons */}
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {/* Visa */}
              <div className="h-8 px-3 bg-white border border-gray-200 rounded flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 780 500"
                  className="h-5 w-auto"
                >
                  <path
                    fill="#1a1f71"
                    d="M293.2 348.7l33.4-195.7h53.4l-33.4 195.7zM543.4 157.8c-10.6-4-27.2-8.2-48-8.2-52.9 0-90.1 26.8-90.4 65.1-.3 28.3 26.6 44.1 46.9 53.5 20.8 9.6 27.8 15.8 27.7 24.4-.1 13.2-16.6 19.2-32 19.2-21.4 0-32.7-3-50.3-10.3l-6.9-3.1-7.5 44c12.4 5.5 35.4 10.2 59.3 10.5 56.1 0 92.5-26.5 92.9-67.5.2-22.5-14.1-39.6-45-53.7-18.7-9.1-30.2-15.2-30.1-24.5 0-8.2 9.7-17 30.7-17 17.5-.3 30.2 3.6 40.1 7.6l4.8 2.3 7.8-42.3zM657.7 153h-41.4c-12.8 0-22.4 3.5-28 16.3l-79.5 181.4h56.2s9.2-24.4 11.3-29.7c6.1 0 60.7.1 68.5.1 1.6 6.9 6.5 29.6 6.5 29.6h49.6L657.7 153zm-65.9 126.3c4.4-11.4 21.3-55.5 21.3-55.5-.3.5 4.4-11.5 7.1-18.9l3.6 17.1s10.2 47.2 12.3 57.3h-44.3zM241.9 153l-52.4 133.5-5.6-27.5c-9.7-31.6-40-65.9-73.8-83l48 171.6h56.6l84.2-194.6h-57z"
                  />
                  <path
                    fill="#f9a533"
                    d="M154.3 153H66.9l-.7 3.9c67.8 16.6 112.7 56.6 131.3 104.7l-18.9-91.7c-3.3-12.5-12.7-16.4-24.3-16.9z"
                  />
                </svg>
              </div>

              {/* Mastercard */}
              <div className="h-8 px-3 bg-white border border-gray-200 rounded flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 38 24"
                  className="h-5 w-auto"
                >
                  <circle cx="15" cy="12" r="9" fill="#eb001b" />
                  <circle cx="23" cy="12" r="9" fill="#f79e1b" />
                  <path
                    d="M19 5.8A9 9 0 0122.2 12 9 9 0 0119 18.2 9 9 0 0115.8 12 9 9 0 0119 5.8z"
                    fill="#ff5f00"
                  />
                </svg>
              </div>

              {/* PayPal */}
              <div className="h-8 px-3 bg-white border border-gray-200 rounded flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 80 32"
                  className="h-5 w-auto"
                >
                  <path
                    fill="#003087"
                    d="M15.9 8h-5.3c-.4 0-.7.3-.8.6L8 22.4c0 .3.2.5.5.5h2.5c.4 0 .7-.3.8-.6l.5-2.9c.1-.4.4-.6.8-.6h1.7c3.5 0 5.5-1.7 6-5 .2-1.5 0-2.6-.6-3.4-.7-.9-2-1.4-3.8-1.4z"
                  />
                  <path
                    fill="#009cde"
                    d="M27.4 8h-5.3c-.4 0-.7.3-.8.6L19.5 22.4c0 .3.2.5.5.5H23c.3 0 .5-.2.5-.5l.6-3c.1-.4.4-.6.8-.6h1.7c3.5 0 5.5-1.7 6-5 .2-1.5 0-2.6-.6-3.4-.7-.9-2-1.4-3.8-1.4z"
                  />
                </svg>
              </div>
            </div>

            <div className="flex space-x-6 text-sm flex-wrap gap-y-2">
              <Link
                href="/privacy-policy"
                className="text-gray-600 hover:text-[#d6ac60] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-service"
                className="text-gray-600 hover:text-[#d6ac60] transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/returns-refunds"
                className="text-gray-600 hover:text-[#d6ac60] transition-colors"
              >
                Returns & Refunds
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
