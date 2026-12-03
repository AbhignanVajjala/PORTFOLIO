import { useEffect, useId, useRef } from "react";
import { BiologicalArtwork } from "./BiologicalArtwork";

// Recovered from a640c1b: reversing scroll reverses the original phase mapping.
export function phaseForScroll(scrollY: number): number {
  return 0.55 + Math.max(0, scrollY) * 0.006;
}

export function HelixScene() {
  const scene = useRef<HTMLDivElement>(null);
  const stream = useId();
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
      <figure className="helix-composition">
        <BiologicalArtwork kind="dna" priority />
        <svg
          className="helix-binary"
          viewBox="0 0 100 100"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <path
              id={stream + "-near"}
              d="M8 78 C17 72 11 59 22 50 S37 50 42 35 S56 22 66 15"
            />
            <path
              id={stream + "-far"}
              d="M27 92 C38 80 54 86 62 69 S63 53 76 46 S91 34 94 22"
            />
          </defs>
          <text>
            <textPath href={"#" + stream + "-near"} startOffset="14%">
              0 1 0 0 1 1 0 1 0 1 1 0 0 1
            </textPath>
          </text>
          <text className="helix-binary-far">
            <textPath href={"#" + stream + "-far"} startOffset="8%">
              1 0 1 1 0 0 1 0 0 1 0 1 1 0
            </textPath>
          </text>
        </svg>
      </figure>
    </div>
  );
}
