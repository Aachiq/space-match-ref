"use client";

import { useEffect, useRef, HTMLAttributes, ReactNode } from "react";

interface RevealWrapperProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  delay?: number;
}

export default function RevealWrapper({
  children,
  className = "",
  delay = 0,
  style,
  ...rest
}: RevealWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.animationDelay = `${delay}ms`;
          el.classList.add("projects-revealed");
          observer.disconnect();
        }
      },
      { rootMargin: "-80px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`projects-reveal ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
