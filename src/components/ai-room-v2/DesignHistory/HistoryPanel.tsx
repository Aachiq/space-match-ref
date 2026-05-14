"use client";

import { useEffect, useRef, useState } from "react";
import { X, Loader2 } from "lucide-react";
import type { AiRoomHistoryJob } from "@/services/aiRoom.service";
import HistoryCard from "./HistoryCard";
import "./DesignHistory.css";

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  jobs: AiRoomHistoryJob[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

function SkeletonCard() {
  return (
    <div
      className="dh-skeleton"
      style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}
    >
      <div className="dh-skeleton__thumb" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="dh-skeleton__line" style={{ height: 13, marginBottom: 8, width: "75%" }} />
        <div className="dh-skeleton__line" style={{ height: 11, width: "45%" }} />
      </div>
      <div
        className="dh-skeleton__line"
        style={{ width: 44, height: 18, borderRadius: 20, flexShrink: 0 }}
      />
    </div>
  );
}

export default function HistoryPanel({
  isOpen,
  onClose,
  jobs,
  total,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
}: HistoryPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Track whether the panel has ever been opened so we don't render
  // the DOM until first use (avoids invisible fixed elements on page).
  const [everOpened, setEverOpened] = useState(false);

  useEffect(() => {
    if (isOpen) setEverOpened(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Don't add any DOM nodes until the panel has been opened at least once.
  if (!everOpened) return null;

  return (
    <>
      {/* Overlay fades with the panel via CSS opacity transition */}
      <div
        className={`dh-overlay${isOpen ? " dh-overlay--visible" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className={`dh-panel${isOpen ? " dh-panel--open" : ""}`}
        role="dialog"
        aria-label="Design History"
        aria-modal="true"
      >
        <div className="dh-panel__header">
          <div>
            <h2 className="dh-panel__title">Your Designs</h2>
            {total > 0 && (
              <p className="dh-panel__subtitle">
                {total} design{total !== 1 ? "s" : ""} found
              </p>
            )}
          </div>
          <button className="dh-close-btn" onClick={onClose} aria-label="Close history panel">
            <X size={16} />
          </button>
        </div>

        <div className="dh-panel__body">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : jobs.length === 0 ? (
            <p className="dh-empty">No designs to display.</p>
          ) : (
            <>
              {jobs.map((job) => (
                <HistoryCard key={job.id || job.job_id} job={job} />
              ))}

              {hasMore && (
                <button
                  className="dh-load-more"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Loading…
                    </>
                  ) : (
                    "Load more"
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
