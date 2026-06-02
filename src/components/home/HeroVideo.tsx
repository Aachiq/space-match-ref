"use client";

import { useEffect, useRef, useState } from "react";

const MOBILE_BREAKPOINT = 768;
const VIDEO_SRC = "/videos/hero_demo_compressed.mp4";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const start = () => {
      if (video.getAttribute("src")) return;

      const conn = (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection;
      if (conn) {
        if (conn.saveData) return;
        if (typeof conn.effectiveType === "string" && /2g$/.test(conn.effectiveType))
          return;
      }

      video.setAttribute("src", VIDEO_SRC);
      video.load();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };

    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
      return () => window.removeEventListener("load", start);
    }
  }, []);

  const poster = isMobile ? "/videos/poster_mobile.webp" : "/videos/poster_1.webp";
  const width = isMobile ? 412 : 1920;
  const height = isMobile ? 232 : 1080;

  return (
    <video
      ref={videoRef}
      autoPlay
      loop
      playsInline
      muted
      preload="none"
      poster={poster}
      width={width}
      height={height}
      className="w-full h-full object-cover block outline-none border-none"
      // @ts-expect-error: iOS-specific attribute
      webkit-playsinline="true"
    />
  );
}
