"use client";

import AiRoomTool from "./AiRoomTool";
import AiRoomErrorBoundary from "./AiRoomErrorBoundary";

export default function AiRoomInlineSection() {
  return (
    <section
      id="ai-room-tool-section"
      className="w-full"
      style={{ backgroundColor: "#FAFAF8" }}
    >
      <div
        className="w-full border-b border-gray-100"
        style={{ backgroundColor: "#fff" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#C9A96E1a" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] font-semibold leading-none mb-0.5" style={{ color: "#C9A96E" }}>
              Try It Now — Free
            </p>
            <h2
              className="text-3xl md:text-4xl font-bold leading-tight"
              style={{ fontFamily: "var(--font-playfair), serif", color: "#1A1A1A" }}
            >
              AI Room Design Tool
            </h2>
          </div>
        </div>
      </div>

      <AiRoomErrorBoundary>
        <AiRoomTool />
      </AiRoomErrorBoundary>
    </section>
  );
}
