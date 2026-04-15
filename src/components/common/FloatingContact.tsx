"use client";

import { useState } from "react";
import { Phone, X, MessageCircle } from "lucide-react";

export default function FloatingContact() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <div
        id="floating-contact-actions"
        aria-hidden={!isExpanded}
        className={`flex flex-col items-end gap-3 transition-all duration-300 ease-out ${
          isExpanded
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-2 scale-95 pointer-events-none"
        }`}
      >
          <a
            href="https://wa.me/971506716344"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contact us on WhatsApp"
            tabIndex={isExpanded ? 0 : -1}
            className="group flex items-center gap-0 hover:gap-3 focus-within:gap-3 transition-all duration-300 animate-fade-in-up"
            style={{ animationDelay: "100ms" }}
          >
            <span className="max-w-0 group-hover:max-w-[120px] group-focus-within:max-w-[120px] overflow-hidden whitespace-nowrap transition-all duration-300 text-sm font-medium text-gray-700 bg-white/90 backdrop-blur-sm shadow-md px-0 group-hover:px-3 group-focus-within:px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
              WhatsApp
            </span>
            <span className="relative w-11 h-11 flex items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_14px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.5)] hover:scale-105 focus-visible:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] transition-all duration-200">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping-slow opacity-30" />
            </span>
          </a>

          <a
            href="tel:+971506716344"
            aria-label="Call us"
            tabIndex={isExpanded ? 0 : -1}
            className="group flex items-center gap-0 hover:gap-3 focus-within:gap-3 transition-all duration-300 animate-fade-in-up"
          >
            <span className="max-w-0 group-hover:max-w-[120px] group-focus-within:max-w-[120px] overflow-hidden whitespace-nowrap transition-all duration-300 text-sm font-medium text-gray-700 bg-white/90 backdrop-blur-sm shadow-md px-0 group-hover:px-3 group-focus-within:px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
              Call Us
            </span>
            <span className="w-11 h-11 flex items-center justify-center rounded-full bg-[#d6ac60] text-white shadow-[0_4px_14px_rgba(214,172,96,0.4)] hover:shadow-[0_6px_20px_rgba(214,172,96,0.5)] hover:scale-105 focus-visible:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6ac60] transition-all duration-200">
              <Phone className="w-[18px] h-[18px]" />
            </span>
          </a>
      </div>

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={isExpanded ? "Hide contact buttons" : "Show contact buttons"}
        aria-expanded={isExpanded}
        aria-controls="floating-contact-actions"
        className="w-11 h-11 flex items-center justify-center rounded-full border border-black/60 bg-white/95 backdrop-blur-sm text-gray-900 hover:text-black hover:bg-white hover:scale-105 focus-visible:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 shadow-[0_2px_16px_rgba(0,0,0,0.32)] transition-all duration-200"
      >
        {isExpanded ? (
          <X className="w-4 h-4" />
        ) : (
          <MessageCircle className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
