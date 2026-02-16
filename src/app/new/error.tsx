"use client";

import { RefreshCw } from "lucide-react";

export default function error({
    error,
}: {
    error: Error;
}) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <p className="text-red-600 mb-4">Error: {error.message}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors inline-flex items-center"
                >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Try Again
                </button>
            </div>
        </div>
    );
}
