import { useEffect, useRef } from "react";
import { BiologicalArtwork } from "./BiologicalArtwork";

// Recovered from a640c1b: reversing scroll reverses the original phase mapping.
export function phaseForScroll(scrollY: number): number {
  return 0.55 + Math.max(0, scrollY) * 0.006;
}

export function HelixScene() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true,
      frame = 0;
    let current = motion.matches ? 0.55 : phaseForScroll(window.scrollY);
    let target = current;
    const paint = () => {
      element.style.setProperty(
        "--helix-turn",
        `${Math.sin(current - 0.55) * 5}deg`,
      );
      element.style.setProperty(
        "--helix-lift",
        `${Math.sin(current - 0.55) * -8}px`,
      );
      element.dataset.phase = current.toFixed(3);
    };
    const tick = () => {
      frame = 0;
      const delta = target - current;
      current += delta * 0.13;
      if (Math.abs(delta) < 0.002) current = target;
      paint();
      if (current !== target && visible && !motion.matches)
        frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (!visible || motion.matches) return;
      target = phaseForScroll(window.scrollY);
      if (current !== target && !frame) frame = requestAnimationFrame(tick);
    };
    const onMotionChange = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      current = motion.matches ? 0.55 : phaseForScroll(window.scrollY);
      target = current;
      paint();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(element);
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);
  return (
    <div className="hero-scene" ref={scene}>
      <BiologicalArtwork kind="dna" priority />
    </div>
  );
}
