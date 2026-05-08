/**
 * @jest-environment jsdom
 */
import React, { useEffect } from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import AiRoomErrorBoundary from "@/components/ai-room-v2/AiRoomErrorBoundary";

jest.mock("@/lib/analytics", () => ({
  trackEvent: jest.fn(),
}));

interface ChildProps {
  shouldThrow: boolean;
  retryRef: React.MutableRefObject<(() => void) | null>;
  retry: () => void;
}

function Child({ shouldThrow, retryRef, retry }: ChildProps) {
  useEffect(() => {
    retryRef.current = retry;
    return () => {
      if (retryRef.current === retry) retryRef.current = null;
    };
  }, [retryRef, retry]);
  if (shouldThrow) throw new Error("boom");
  return <div>tool-mounted</div>;
}

describe("AiRoomErrorBoundary", () => {
  let errorSpy: jest.SpyInstance;
  beforeEach(() => {
    // Silence the expected React error-log noise from intentional throws.
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    errorSpy.mockRestore();
  });

  it("shows the fallback when a child throws and invokes the retryRef on Try again", async () => {
    jest.useFakeTimers();
    const retry = jest.fn();
    const retryRef: React.MutableRefObject<(() => void) | null> = { current: null };

    const { rerender } = render(
      <AiRoomErrorBoundary retryRef={retryRef}>
        <Child shouldThrow={true} retryRef={retryRef} retry={retry} />
      </AiRoomErrorBoundary>
    );

    // Fallback is shown; the throwing child never mounted, so retryRef is null.
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(retryRef.current).toBeNull();

    // Swap to a non-throwing child so the next render after reset succeeds.
    rerender(
      <AiRoomErrorBoundary retryRef={retryRef}>
        <Child shouldThrow={false} retryRef={retryRef} retry={retry} />
      </AiRoomErrorBoundary>
    );

    // Boundary is still in error state until the user clicks Try again.
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Try again"));

    // After reset the child remounts, its effect re-registers the retry
    // callback, and the boundary's queued setTimeout fires it.
    await act(async () => {
      jest.runAllTimers();
    });

    await waitFor(() => expect(retry).toHaveBeenCalledTimes(1));
    expect(screen.getByText("tool-mounted")).toBeInTheDocument();
    jest.useRealTimers();
  });
});
