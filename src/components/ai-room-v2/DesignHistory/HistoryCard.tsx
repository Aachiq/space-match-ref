"use client";

import { useRef, useState } from "react";
import { ChevronDown, ChevronsLeftRight, Download, Trash2, Loader2 } from "lucide-react";
import type { AiRoomHistoryJob } from "@/services/aiRoom.service";
import { deleteHistoryJob } from "@/services/aiRoom.service";
import "./DesignHistory.css";

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    const dStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const timePart = d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    if (dStart === todayStart) return `Today at ${timePart}`;
    if (dStart === yesterdayStart) return `Yesterday at ${timePart}`;
    const datePart = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${datePart} at ${timePart}`;
  } catch {
    return iso;
  }
}

function getRoomName(jobId: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return localStorage.getItem(`dh-name-${jobId}`) ?? fallback;
  } catch {
    return fallback;
  }
}

function setRoomName(jobId: string, name: string): void {
  try {
    localStorage.setItem(`dh-name-${jobId}`, name);
  } catch {}
}

function SplitThumbnail({
  before,
  after,
  isPending,
}: {
  before: string | null;
  after: string | null;
  isPending: boolean;
}) {
  if (isPending || (!before && !after)) {
    return <div className="dh-split-thumb dh-split-thumb--shimmer" />;
  }

  return (
    <div className="dh-split-thumb">
      <div className="dh-split-thumb__half">
        {before ? (
          <img src={before} alt="Before" />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "#e0dbd3" }} />
        )}
        <span className="dh-split-thumb__label dh-split-thumb__label--before">Before</span>
      </div>
      <div className="dh-split-thumb__half">
        {after ? (
          <img src={after} alt="After" />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "#d4cfc7" }} />
        )}
        <span className="dh-split-thumb__label dh-split-thumb__label--after">After</span>
      </div>
      <div className="dh-split-thumb__divider">
        <div className="dh-split-thumb__divider-icon">
          <ChevronsLeftRight size={10} />
        </div>
      </div>
    </div>
  );
}

function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function updatePos(clientX: number) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPos((x / rect.width) * 100);
  }

  return (
    <div
      ref={containerRef}
      className="dh-ba-slider"
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updatePos(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) updatePos(e.clientX);
      }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerCancel={() => { dragging.current = false; }}
    >
      <img src={before} alt="Before" draggable={false} />
      <div
        className="dh-ba-slider__after-layer"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img src={after} alt="After" draggable={false} />
      </div>
      <div className="dh-ba-slider__line" style={{ left: `${pos}%` }}>
        <div className="dh-ba-slider__handle">
          <ChevronsLeftRight size={14} />
        </div>
      </div>
      <span className="dh-ba-slider__label dh-ba-slider__label--before">Before</span>
      <span className="dh-ba-slider__label dh-ba-slider__label--after">After</span>
    </div>
  );
}

interface HistoryCardProps {
  job: AiRoomHistoryJob;
  token: string | null;
  onLoadDesign?: (job: AiRoomHistoryJob) => void;
  onDeleted?: (id: string) => void;
}

export default function HistoryCard({ job, token, onLoadDesign, onDeleted }: HistoryCardProps) {
  const cardId = job.id || job.job_id;
  const defaultName = "Living Room Design";

  const [expanded, setExpanded] = useState(false);
  const [roomName, setRoomNameState] = useState(() => getRoomName(cardId, defaultName));
  const [isEditingName, setIsEditingName] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const isProcessing = job.status === "pending";
  const isFailed = job.status === "failed";
  const isComplete = job.status === "complete";

  const badgeClass = isComplete
    ? "dh-badge dh-badge--complete"
    : isProcessing
    ? "dh-badge dh-badge--pending"
    : "dh-badge dh-badge--failed";

  const badgeLabel = isComplete ? "DONE" : isProcessing ? "Processing" : "Failed";

  function handleCardClick() {
    if (isProcessing) return;
    if (isEditingName) return;
    setExpanded((v) => !v);
  }

  function handleNameClick(e: React.MouseEvent) {
    e.stopPropagation();
    setIsEditingName(true);
    setTimeout(() => nameInputRef.current?.focus(), 0);
  }

  function handleNameSave() {
    const trimmed = (nameInputRef.current?.value ?? roomName).trim();
    const saved = trimmed || defaultName;
    setRoomNameState(saved);
    setRoomName(cardId, saved);
    setIsEditingName(false);
  }

  function handleNameKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleNameSave();
    if (e.key === "Escape") setIsEditingName(false);
  }

  function handleDownload(e: React.MouseEvent) {
    e.stopPropagation();
    if (!job.output_image_url) return;
    const a = document.createElement("a");
    a.href = job.output_image_url;
    a.download = `${roomName.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.target = "_blank";
    a.click();
  }

  async function handleDeleteConfirmed(e: React.MouseEvent) {
    e.stopPropagation();
    setIsDeleting(true);
    try {
      if (token) {
        await deleteHistoryJob(cardId, token);
      }
      onDeleted?.(cardId);
    } catch {
      // graceful fallback — still remove from UI
      onDeleted?.(cardId);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  const furniture = job.furniture ?? [];

  return (
    <div
      className={`dh-card${expanded ? " dh-card--expanded" : ""}${isProcessing ? " dh-card--processing" : ""}`}
      onClick={handleCardClick}
    >
      {/* Collapsed row */}
      <div className="dh-card__collapsed">
        <SplitThumbnail
          before={job.input_image_url}
          after={job.output_image_url}
          isPending={isProcessing}
        />

        <div className="dh-card__meta">
          {isEditingName ? (
            <input
              ref={nameInputRef}
              className="dh-card__name-input"
              defaultValue={roomName}
              onBlur={handleNameSave}
              onKeyDown={handleNameKeyDown}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <p
              className="dh-card__name-display"
              onClick={handleNameClick}
              title="Click to rename"
            >
              {roomName}
            </p>
          )}

          <div className="dh-card__pills">
            {job.mode && <span className="dh-card__pill">{job.mode}</span>}
            {job.style && <span className="dh-card__pill">{job.style}</span>}
          </div>

          <p className="dh-card__date">{formatDate(job.created_at)}</p>
        </div>

        <div className="dh-card__right">
          <span className={badgeClass}>
            {isProcessing && (
              <Loader2 size={8} className="animate-spin" />
            )}
            {badgeLabel}
          </span>
          {isProcessing && (
            <span style={{ fontSize: 10, color: "#aaa", fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif", whiteSpace: "nowrap" }}>
              Usually ~30s
            </span>
          )}
          {!isProcessing && (
            <ChevronDown
              size={14}
              className={`dh-chevron${expanded ? " dh-chevron--open" : ""}`}
            />
          )}
        </div>
      </div>

      {/* Expanded section */}
      <div
        className={`dh-card__expanded${expanded ? " dh-card__expanded--open" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dh-card__expanded-inner">
          {/* Before/After slider */}
          {job.input_image_url && job.output_image_url && (
            <BeforeAfterSlider
              before={job.input_image_url}
              after={job.output_image_url}
            />
          )}
          {!job.input_image_url && job.output_image_url && (
            <img
              src={job.output_image_url}
              alt="Generated room design"
              style={{ width: "100%", borderRadius: 8, display: "block", marginBottom: 14 }}
            />
          )}

          {/* Metadata row */}
          {(job.mode || job.style || job.created_at) && (
            <div className="dh-meta-row">
              {job.mode && <span className="dh-meta-row__item">{job.mode}</span>}
              {job.style && <span className="dh-meta-row__item">{job.style}</span>}
              {job.created_at && (
                <span className="dh-meta-row__item">{formatDate(job.created_at)}</span>
              )}
            </div>
          )}

          {/* Delete confirm */}
          {showDeleteConfirm && (
            <div className="dh-delete-confirm">
              <span className="dh-delete-confirm__text">Delete this design?</span>
              <div className="dh-delete-confirm__btns">
                <button
                  className="dh-delete-confirm__no"
                  onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(false); }}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  className="dh-delete-confirm__yes"
                  onClick={handleDeleteConfirmed}
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader2 size={11} className="animate-spin" /> : "Delete"}
                </button>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="dh-actions">
            {isComplete && onLoadDesign && (
              <button
                className="dh-btn-load"
                onClick={(e) => { e.stopPropagation(); onLoadDesign(job); }}
              >
                Load this design
              </button>
            )}
            {job.output_image_url && (
              <button className="dh-btn-icon" onClick={handleDownload}>
                <Download size={12} /> Download
              </button>
            )}
            {!showDeleteConfirm && (
              <button
                className="dh-btn-delete"
                onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}
              >
                <Trash2 size={12} /> Delete
              </button>
            )}
          </div>

          {/* Furniture strip */}
          {furniture.length > 0 && (
            <div className="dh-furniture">
              <p className="dh-furniture__label">Furniture in This Design</p>
              <div className="dh-furniture__strip">
                {furniture.map((item) => (
                  <div key={item.id} className="dh-furniture__item">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.name} />
                    )}
                    <div className="dh-furniture__item-info">
                      <p className="dh-furniture__item-name">{item.name}</p>
                      {item.brand && (
                        <p className="dh-furniture__item-name" style={{ color: "#888", fontWeight: 400 }}>{item.brand}</p>
                      )}
                      {item.price != null && (
                        <p className="dh-furniture__item-price">
                          AED {item.price.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
