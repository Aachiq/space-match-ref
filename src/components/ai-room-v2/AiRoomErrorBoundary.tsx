"use client";

import { Component, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const GOLD = "#C9A96E";

interface Props {
  children: ReactNode;
  onClose?: () => void;
}

interface State {
  error: Error | null;
  resetKey: number;
}

export default class AiRoomErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: 0 };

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
    this.setState((prev) => ({ error: null, resetKey: prev.resetKey + 1 }));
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

    // Bumping the key on reset forces the children subtree to fully remount,
    // so the AI Room tool starts from a clean state after a render error.
    return <div key={this.state.resetKey}>{this.props.children}</div>;
  }
}
