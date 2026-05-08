"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import AiRoomTool from "./AiRoomTool";
import AiRoomErrorBoundary, { AiRoomRetryRef } from "./AiRoomErrorBoundary";

const GOLD = "#C9A96E";

export const AI_ROOM_MODAL_EVENT = "open-ai-room-modal";

export function openAiRoomModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AI_ROOM_MODAL_EVENT));
  }
}

export default function AiRoomModal() {
  const [open, setOpen] = useState(false);
  const retryRef: AiRoomRetryRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(AI_ROOM_MODAL_EVENT, handler);
    return () => window.removeEventListener(AI_ROOM_MODAL_EVENT, handler);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="ai-room-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            key="ai-room-modal-panel"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col w-full max-w-4xl mx-auto my-auto rounded-2xl overflow-hidden shadow-2xl"
            style={{
              backgroundColor: "#FAFAF8",
              maxHeight: "92vh",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0"
              style={{ backgroundColor: "#fff" }}
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] font-semibold mb-0.5" style={{ color: GOLD }}>
                  Try It Now — Free
                </p>
                <h2
                  className="text-lg font-bold leading-tight"
                  style={{ fontFamily: "var(--font-playfair), serif", color: "#1A1A1A" }}
                >
                  AI Room Design Tool
                </h2>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100 flex-shrink-0"
                style={{ color: "#9ca3af" }}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <AiRoomErrorBoundary onClose={() => setOpen(false)} retryRef={retryRef}>
                <AiRoomTool onClose={() => setOpen(false)} retryRef={retryRef} />
              </AiRoomErrorBoundary>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
