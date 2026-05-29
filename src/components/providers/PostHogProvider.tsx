'use client';

import { useEffect, Suspense } from 'react';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import posthog from '@/lib/posthog';
import { initPostHog } from '@/lib/posthog';
import PostHogPageView from './PostHogPageView';

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;

    const run = () => {
      if (!cancelled) initPostHog();
    };

    const schedule = () => {
      const w = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
      };
      if (typeof w.requestIdleCallback === "function") {
        w.requestIdleCallback(run, { timeout: 3000 });
      } else {
        setTimeout(run, 2000);
      }
    };

    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
    };
  }, []);

  return (
    <PHProvider client={posthog}>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </PHProvider>
  );
}
