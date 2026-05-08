"use client";

import { Component, ReactNode, MutableRefObject } from "react";
import { AlertCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const GOLD = "#C9A96E";

export type AiRoomRetryRef = MutableRefObject<(() => void) | null>;

interface Props {
  children: ReactNode;
  onClose?: () => void;
  /**
   * Ref populated by AiRoomTool with its current `runGenerateDesign`
   * function. The fallback's "Try again" button invokes it after clearing
   * the error so the user retries the same generate call (the modal,
   * uploaded image, selections, and scroll position all stay intact when
   * the error is non-render — e.g. a render glitch in the result step).
   */
  retryRef?: AiRoomRetryRef;
}

interface State {
  error: Error | null;
}

export default class AiRoomErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error) {
    try {
      trackEvent("ai_room_v2_generate_boundary_caught", { error: error.message });
    } catch {
      // never let analytics failure mask the real error
    }
  }

  handleReset = () => {
    const { retryRef } = this.props;
    this.setState({ error: null }, () => {
      // Defer reading retryRef.current until AFTER the children have
      // re-mounted and their useEffect has re-registered the latest
      // runGenerateDesign. (The pre-error retry function was nulled
      // by the unmount cleanup, so we cannot capture it before reset.)
      setTimeout(() => {
        const retry = retryRef?.current;
        if (typeof retry === "function") {
          try {
            retry();
          } catch {
            // boundary will re-catch the next render error if any
          }
        }
      }, 0);
    });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="px-6 py-16 flex flex-col items-center justify-center text-center gap-3">
          <AlertCircle size={36} className="text-red-400" />
          <p className="text-base font-semibold text-gray-900">Something went wrong</p>
          <p className="text-sm text-gray-500 max-w-sm">
            We couldn&apos;t finish that step. Please try again.
          </p>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 rounded text-white text-sm font-medium"
              style={{ backgroundColor: GOLD }}
            >
              Try again
            </button>
            {this.props.onClose && (
              <button
                type="button"
                onClick={this.props.onClose}
                className="px-4 py-2 rounded text-sm font-medium border border-gray-200 hover:bg-gray-50"
              >
                Close
              </button>
            )}
          </div>
        </div>
      );
    }

    return <>{this.props.children}</>;
  }
}
