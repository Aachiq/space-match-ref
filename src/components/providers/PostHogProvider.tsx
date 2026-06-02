'use client';

import { useEffect } from 'react';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import posthog from '@/lib/posthog';
import { initPostHog } from '@/lib/posthog';
import PostHogPageView from './PostHogPageView';

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initPostHog();
  }, []);

  return (
    <PHProvider client={posthog}>
      <PostHogPageView />
      {children}
    </PHProvider>
  );
}
