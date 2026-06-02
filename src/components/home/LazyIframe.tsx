"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  title?: string;
  height?: number | string;
  allow?: string;
  className?: string;
};

export default function LazyIframe({
  src,
  title,
  height = 500,
  allow,
  className = "block w-full",
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  const style = { height: typeof height === "number" ? `${height}px` : height };

  return (
    <div ref={containerRef} style={style} className={className}>
      {shouldLoad ? (
        <iframe
          src={src}
          title={title}
          width="100%"
          height="100%"
          allow={allow}
          loading="lazy"
          className="block w-full h-full border-0"
        />
      ) : null}
    </div>
  );
}
