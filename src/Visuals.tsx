import { useEffect, useRef, type ReactNode } from "react";

/** Animate an exhibit once on arrival. Its prerendered state is always readable. */
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const exhibit = element.current;
    if (
      !exhibit ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          exhibit.classList.add("reveal-arrived");
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(exhibit);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={element} className={className}>
      {children}
    </div>
  );
}
