"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getHistory, AiRoomHistoryJob } from "@/services/aiRoom.service";
import HistoryButton from "./HistoryButton";
import HistoryPanel from "./HistoryPanel";
import "./DesignHistory.css";

const PAGE_LIMIT = 10;

interface DesignHistoryProps {
  token: string | null;
}

export default function DesignHistory({ token }: DesignHistoryProps) {
  const [hasHistory, setHasHistory] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [jobs, setJobs] = useState<AiRoomHistoryJob[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Tracks whether we've already kicked off the initial check for the current token.
  // Stored as the token string itself so a new token automatically invalidates it.
  const checkedTokenRef = useRef<string | null>(null);

  const hasMore = jobs.length < total;

  // Reset all cached state whenever the token changes identity.
  // This prevents cross-account data exposure when users sign in/out.
  useEffect(() => {
    if (checkedTokenRef.current === token) return; // same token, no-op

    // Clear stale data immediately
    setHasHistory(false);
    setIsOpen(false);
    setJobs([]);
    setTotal(0);
    setPage(1);
    setLoading(false);
    setLoadingMore(false);

    if (!token) {
      checkedTokenRef.current = null;
      return;
    }

    // Mark this token as in-progress so re-renders don't double-fire
    checkedTokenRef.current = token;

    let cancelled = false;
    (async () => {
      try {
        const res = await getHistory(token, 1, PAGE_LIMIT);
        if (!cancelled && res.total > 0) {
          setHasHistory(true);
          setJobs(res.jobs);
          setTotal(res.total);
          setPage(1);
        }
      } catch {
        // Silently swallow — button stays hidden on any failure
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleOpen = useCallback(async () => {
    setIsOpen(true);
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
  }, [jobs.length, total, token]);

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

  if (!hasHistory || !token) return null;

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "8px 20px",
          backgroundColor: "#FAFAF8",
          borderBottom: "1px solid #f0ede8",
        }}
      >
        <HistoryButton onClick={handleOpen} variant="light" />
      </div>
      <HistoryPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        jobs={jobs}
        total={total}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
      />
    </>
  );
}
