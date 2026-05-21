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
  token: string | null;
  onLoadDesign?: (job: AiRoomHistoryJob) => void;
  onJobDeleted?: (id: string) => void;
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

function EmptyState() {
  return (
    <div className="dh-empty">
      <div className="dh-empty__icon">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="22" width="48" height="34" rx="4" stroke="#C9A96E" strokeWidth="2" fill="none"/>
          <path d="M20 22V16a12 12 0 0 1 24 0v6" stroke="#C9A96E" strokeWidth="2" strokeLinecap="round" fill="none"/>
          <circle cx="32" cy="39" r="5" stroke="#C9A96E" strokeWidth="2" fill="none"/>
          <path d="M32 44v4" stroke="#C9A96E" strokeWidth="2" strokeLinecap="round"/>
          <path d="M28 10 L32 6 L36 10" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <circle cx="49" cy="14" r="2" fill="#C9A96E" opacity="0.5"/>
          <circle cx="15" cy="18" r="1.5" fill="#C9A96E" opacity="0.4"/>
        </svg>
      </div>
      <h3 className="dh-empty__heading">No designs yet</h3>
      <p className="dh-empty__sub">Upload a photo of your room above to get started</p>
      <div className="dh-empty__arrow">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 16V4M10 4L5 9M10 4l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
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
  token,
  onLoadDesign,
  onJobDeleted,
}: HistoryPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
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

  if (!everOpened) return null;

  return (
    <>
      {isOpen && (
        <div
          className="dh-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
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
            <p className="dh-panel__subtitle">
              {total > 0 ? `${total} design${total !== 1 ? "s" : ""} found` : "No designs yet"}
            </p>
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
            <EmptyState />
          ) : (
            <>
              {jobs.map((job) => (
                <HistoryCard
                  key={job.id || job.job_id}
                  job={job}
                  token={token}
                  onLoadDesign={onLoadDesign}
                  onDeleted={onJobDeleted}
                />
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
