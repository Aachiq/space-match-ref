"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface VirtualTourFrameProps {
  iframeUrl: string;
  storeName: string;
  poster?: string;
}

export default function VirtualTourFrame({ iframeUrl, storeName, poster }: VirtualTourFrameProps) {
  const [launched, setLaunched] = useState(false);

  if (launched) {
    return (
      <iframe
        src={iframeUrl}
        width="100%"
        height="100%"
        frameBorder="0"
        allowFullScreen
        className="w-full h-full"
        title={`${storeName} - Virtual Store`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLaunched(true)}
      className="group absolute inset-0 w-full h-full flex flex-col items-center justify-center text-white"
      aria-label={`Launch ${storeName} virtual tour`}
    >
      {poster && (
        <Image
          src={poster}
          alt={`${storeName} virtual tour preview`}
          fill
          sizes="100vw"
          className="object-cover opacity-60"
          loading="lazy"
        />
      )}
      <span className="relative z-10 flex flex-col items-center gap-3">
        <span className="flex items-center justify-center w-16 h-16 rounded-full bg-white/90 text-stone-800 transition-transform duration-300 group-hover:scale-110">
          <Play size={26} className="ml-1" fill="currentColor" />
        </span>
        <span className="text-sm font-semibold tracking-wide drop-shadow">Launch Virtual Tour</span>
      </span>
    </button>
  );
}
