"use client";

import { useState } from "react";
import { ChevronDown, ImageOff, ExternalLink } from "lucide-react";
import type { AiRoomHistoryJob } from "@/services/aiRoom.service";
import "./DesignHistory.css";

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const datePart = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
    const timePart = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d);
    return `${datePart} · ${timePart}`;
  } catch {
    return iso;
  }
}

function truncate(str: string | null | undefined, max: number): string {
  if (!str) return "No description";
  return str.length <= max ? str : str.slice(0, max) + "…";
}

interface HistoryCardProps {
  job: AiRoomHistoryJob;
}

export default function HistoryCard({ job }: HistoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  const badgeClass =
    job.status === "complete"
      ? "dh-badge dh-badge--complete"
      : job.status === "pending"
        ? "dh-badge dh-badge--pending"
        : "dh-badge dh-badge--failed";

  const badgeLabel =
    job.status === "complete" ? "Done" : job.status === "pending" ? "Processing" : "Failed";

  return (
    <div className="dh-card" onClick={() => setExpanded((v) => !v)}>
      <div className="dh-card__collapsed">
        <div className="dh-card__thumb-wrap">
          {job.output_image_url ? (
            <img
              src={job.output_image_url}
              alt="Design output"
              className="dh-card__thumb"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="dh-card__thumb-placeholder">
              <ImageOff size={20} />
            </div>
          )}
        </div>

        <div className="dh-card__meta">
          <p className="dh-card__prompt">{truncate(job.prompt, 60)}</p>
          <p className="dh-card__date">{formatDate(job.created_at)}</p>
        </div>

        <div className="dh-card__right">
          <span className={badgeClass}>{badgeLabel}</span>
          <ChevronDown
            size={14}
            className={`dh-chevron${expanded ? " dh-chevron--open" : ""}`}
          />
        </div>
      </div>

      <div
        className={`dh-card__expanded${expanded ? " dh-card__expanded--open" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dh-card__expanded-inner">
          {job.prompt && (
            <>
              <p className="dh-card__label">Prompt</p>
              <p className="dh-card__full-prompt">{job.prompt}</p>
            </>
          )}

          {job.output_image_url && (
            <>
              <p className="dh-card__label">Output</p>
              <img
                src={job.output_image_url}
                alt="Generated room design"
                className="dh-card__output-img"
              />
              <a
                href={job.output_image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="dh-view-link"
              >
                View Full Size <ExternalLink size={11} />
              </a>
            </>
          )}

          {(job.style || job.mode || job.input_image_url) && (
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
              {job.input_image_url && (
                <div>
                  <p className="dh-card__label">Original Room</p>
                  <img
                    src={job.input_image_url}
                    alt="Input room"
                    className="dh-card__input-thumb"
                  />
                </div>
              )}
              {(job.style || job.mode) && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  {job.style && (
                    <>
                      <p className="dh-card__label">Style</p>
                      <p
                        style={{
                          fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
                          fontSize: 12,
                          color: "rgba(255,255,255,0.65)",
                          marginBottom: 8,
                        }}
                      >
                        {job.style}
                      </p>
                    </>
                  )}
                  {job.mode && (
                    <>
                      <p className="dh-card__label">Mode</p>
                      <p
                        style={{
                          fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
                          fontSize: 12,
                          color: "rgba(255,255,255,0.65)",
                        }}
                      >
                        {job.mode}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="dh-card__job-id">Job ID: {job.job_id || job.id}</p>
        </div>
      </div>
    </div>
  );
}
