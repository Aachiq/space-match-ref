"use client";

import { useState } from "react";
import { X, Link2, Check } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  title: string;
  blogId?: string;
}

function resolveUrl(url: string): string {
  if (typeof window !== "undefined" && url.startsWith("/")) {
    return `${window.location.origin}${url}`;
  }
  return url;
}

export default function ShareModal({ isOpen, onClose, url, title, blogId }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const fullUrl = resolveUrl(url);

  const trackShare = (platform: string) => {
    trackEvent("blog_shared", {
      blog_id: blogId || null,
      blog_title: title,
      platform,
    });
  };

  const handleCopyLink = async () => {
    trackShare("copy_link");
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = fullUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleWhatsApp = () => {
    trackShare("whatsapp");
    const text = encodeURIComponent(`${title} ${fullUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleLinkedIn = () => {
    trackShare("linkedin");
    const encodedUrl = encodeURIComponent(fullUrl);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, "_blank");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-[320px] p-6 relative shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close share modal"
          className="absolute top-3 right-3 text-gray-400 hover:text-[#1a1a4d] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-playfair text-lg font-semibold text-[#1a1a4d] mb-1">
          Share Article
        </h3>
        <p className="text-[0.75rem] text-gray-400 mb-5 line-clamp-1">{title}</p>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-3 w-full px-4 py-3 border border-[rgba(214,172,96,0.2)] hover:border-[#d6ac60] transition-all duration-200 group"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
            ) : (
              <Link2 className="w-4 h-4 text-[#d6ac60] flex-shrink-0" />
            )}
            <span className="text-sm text-[#1a1a4d] group-hover:text-[#d6ac60] transition-colors">
              {copied ? "Link Copied!" : "Copy Link"}
            </span>
          </button>

          <button
            onClick={handleWhatsApp}
            className="flex items-center gap-3 w-full px-4 py-3 border border-[rgba(214,172,96,0.2)] hover:border-[#d6ac60] transition-all duration-200 group"
          >
            <svg className="w-4 h-4 text-[#25D366] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span className="text-sm text-[#1a1a4d] group-hover:text-[#d6ac60] transition-colors">
              WhatsApp
            </span>
          </button>

          <button
            onClick={handleLinkedIn}
            className="flex items-center gap-3 w-full px-4 py-3 border border-[rgba(214,172,96,0.2)] hover:border-[#d6ac60] transition-all duration-200 group"
          >
            <svg className="w-4 h-4 text-[#0A66C2] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <span className="text-sm text-[#1a1a4d] group-hover:text-[#d6ac60] transition-colors">
              LinkedIn
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
