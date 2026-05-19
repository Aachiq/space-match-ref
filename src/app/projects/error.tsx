"use client";

import { useEffect } from "react";

export default function ProjectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <h2
          className="font-playfair text-2xl font-bold mb-3 text-[#111]"
        >
          Something went wrong
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          We encountered an unexpected error loading this page. Please try again.
        </p>
        <button
          onClick={reset}
          className="px-8 py-3 rounded-full text-sm font-semibold cursor-pointer border-none transition-colors duration-300 bg-[#c9a96e] text-[#111]"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
