"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getHistory, AiRoomHistoryJob } from "@/services/aiRoom.service";
import HistoryButton from "./HistoryButton";
import HistoryPanel from "./HistoryPanel";
import "./DesignHistory.css";

const PAGE_LIMIT = 10;
const LS_OPEN_KEY = "dh-panel-open";

interface DesignHistoryProps {
  token: string | null;
  onLoadDesign?: (job: AiRoomHistoryJob) => void;
  onPanelOpenChange?: (open: boolean) => void;
  /** When the parent sets this to `false`, the panel closes immediately. */
  panelOpen?: boolean;
}

function readStoredOpen(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(LS_OPEN_KEY) === "true";
  } catch {
    return false;
  }
}

function writeStoredOpen(value: boolean): void {
  try {
    localStorage.setItem(LS_OPEN_KEY, value ? "true" : "false");
  } catch {}
}

export default function DesignHistory({
  token,
  onLoadDesign,
  onPanelOpenChange,
  panelOpen,
}: DesignHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [jobs, setJobs] = useState<AiRoomHistoryJob[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const checkedTokenRef = useRef<string | null>(null);

  const hasMore = jobs.length < total;

  // Notify parent when this component unmounts so the push margin resets
  useEffect(() => {
    return () => {
      onPanelOpenChange?.(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync internal open state when the parent explicitly closes the panel
  useEffect(() => {
    if (panelOpen === false && isOpen) {
      setOpen(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelOpen]);

  const setOpen = useCallback(
    (value: boolean) => {
      setIsOpen(value);
      writeStoredOpen(value);
      onPanelOpenChange?.(value);
    },
    [onPanelOpenChange]
  );

  useEffect(() => {
    if (checkedTokenRef.current === token) return;

    // Reset visual state without touching localStorage so persisted open/closed
    // preference is preserved for restoration once history is fetched.
    setIsOpen(false);
    onPanelOpenChange?.(false);
    setJobs([]);
    setTotal(0);
    setPage(1);
    setLoading(false);
    setLoadingMore(false);

    if (!token) {
      checkedTokenRef.current = null;
      return;
    }

    checkedTokenRef.current = token;

    let cancelled = false;
    (async () => {
      try {
        const res = await getHistory(token, 1, PAGE_LIMIT);
        if (!cancelled) {
          if (res.total > 0) {
            setJobs(res.jobs);
            setTotal(res.total);
            setPage(1);
          }
          // Restore open/closed preference regardless of design count
          const storedOpen = readStoredOpen();
          if (storedOpen) {
            setIsOpen(true);
            onPanelOpenChange?.(true);
          }
        }
      } catch {
        // Silently swallow — button stays accessible on any failure
      }
    })();

    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleOpen = useCallback(async () => {
    setOpen(true);
    if (jobs.length === 0 && total === 0 && token) {
      setLoading(true);
      try {
        const res = await getHistory(token, 1, PAGE_LIMIT);
        setJobs(res.jobs);
        setTotal(res.total);
        setPage(1);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
  }, [jobs.length, total, token, setOpen]);

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || !token) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const res = await getHistory(token, nextPage, PAGE_LIMIT);
      setJobs((prev) => [...prev, ...res.jobs]);
      setTotal(res.total);
      setPage(nextPage);
    } catch {
      // ignore
    } finally {
      setLoadingMore(false);
    }
  }, [page, loadingMore, token]);

  const handleJobDeleted = useCallback((id: string) => {
    setJobs((prev) => prev.filter((j) => (j.id || j.job_id) !== id));
    setTotal((prev) => Math.max(0, prev - 1));
  }, []);

  if (!token) return null;

  return (
    <>
      <HistoryButton onClick={handleOpen} isOpen={isOpen} />
      <HistoryPanel
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        jobs={jobs}
        total={total}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
        token={token}
        onLoadDesign={onLoadDesign}
        onJobDeleted={handleJobDeleted}
      />
    </>
  );
}
