/**
 * @jest-environment jsdom
 */
import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import AiRoomErrorBoundary from "@/components/ai-room-v2/AiRoomErrorBoundary";

jest.mock("@/lib/analytics", () => ({
  trackEvent: jest.fn(),
}));

interface ChildProps {
  shouldThrow: boolean;
}

function Child({ shouldThrow }: ChildProps) {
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

  it("shows the fallback when a child throws and invokes onRetry on Try again", async () => {
    jest.useFakeTimers();
    const onRetry = jest.fn();

    const { rerender } = render(
      <AiRoomErrorBoundary onRetry={onRetry}>
        <Child shouldThrow={true} />
      </AiRoomErrorBoundary>
    );

    // Fallback is shown.
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    // Parent state would be preserved — simulate by swapping to a
    // non-throwing child so the next render after reset succeeds.
    rerender(
      <AiRoomErrorBoundary onRetry={onRetry}>
        <Child shouldThrow={false} />
      </AiRoomErrorBoundary>
    );

    // Boundary still in error state until the user clicks Try again.
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Try again"));

    // After reset, the boundary's queued setTimeout fires onRetry.
    await act(async () => {
      jest.runAllTimers();
    });

    await waitFor(() => expect(onRetry).toHaveBeenCalledTimes(1));
    expect(screen.getByText("tool-mounted")).toBeInTheDocument();
    jest.useRealTimers();
  });
});
