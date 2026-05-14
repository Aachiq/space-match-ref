"use client";

import { Clock } from "lucide-react";

interface HistoryButtonProps {
  onClick: () => void;
  isOpen?: boolean;
}

export default function HistoryButton({ onClick, isOpen }: HistoryButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-2 border rounded-lg text-xs sm:text-sm transition-colors"
      style={{
        background: isOpen ? "#C9A96E" : "#fff",
        color: isOpen ? "#fff" : "#374151",
        borderColor: isOpen ? "#C9A96E" : "#e5e7eb",
      }}
      aria-label="Open design history"
    >
      <Clock size={13} />
      <span className="hidden sm:inline">History</span>
    </button>
  );
}
