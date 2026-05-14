"use client";

import { Clock } from "lucide-react";

interface HistoryButtonProps {
  onClick: () => void;
  variant?: "dark" | "light";
}

export default function HistoryButton({ onClick }: HistoryButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors"
      aria-label="Open design history"
    >
      <Clock size={13} />
      <span className="hidden sm:inline">History</span>
    </button>
  );
}
