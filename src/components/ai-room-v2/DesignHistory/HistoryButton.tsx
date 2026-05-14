"use client";

import { Clock } from "lucide-react";
import "./DesignHistory.css";

interface HistoryButtonProps {
  onClick: () => void;
  variant?: "dark" | "light";
}

export default function HistoryButton({ onClick, variant = "light" }: HistoryButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`dh-history-btn${variant === "light" ? " dh-history-btn--light" : ""}`}
      aria-label="Open design history"
    >
      <Clock size={14} />
      <span>History</span>
    </button>
  );
}
