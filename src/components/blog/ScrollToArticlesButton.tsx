"use client";

interface ScrollToArticlesButtonProps {
  label: string;
  className?: string;
}

export default function ScrollToArticlesButton({ label, className }: ScrollToArticlesButtonProps) {
  const handleScroll = () => {
    const target = document.getElementById("all-articles");
    if (!target) return;
    const offset = 120;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <button
      onClick={handleScroll}
      className={className}
    >
      {label}
    </button>
  );
}
