import { useEffect, useRef } from "react";
import type { HelixScene, HelixTheme } from "./helixScene";

// The homepage hero DNA: a realtime 3D helix (src/helixScene.ts), loaded
// after the page itself. It turns slowly on its own; scrolling pushes the
// turn forward (down) or back (up) before it eases back to the idle speed.
// It pauses off-screen, and stays still for reduced motion.

const IDLE_SPEED = 0.45; // radians per second
const RADIANS_PER_PX = Math.PI / 800; // one screen of scrolling: half a turn
const EASE = 5; // how quickly a scroll push plays out, per second
const MAX_PUSH = Math.PI * 2;

export function HeroHelix() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = matchMedia("(max-width: 650px)").matches;
    const currentTheme = (): HelixTheme =>
      document.documentElement.dataset.theme === "light" ? "light" : "dark";

    let scene: HelixScene | null = null;
    let disposed = false;
    let angle = 0.6;
    let pending = 0; // scroll push still to play out, in radians
    let lastScroll = window.scrollY;
    let lastTime = 0;
    let raf = 0;
    let visible = true;

    const tick = (now: number) => {
      raf = 0;
      if (!scene) return;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
      lastTime = now;
      const push = pending * (1 - Math.exp(-dt * EASE));
      pending -= push;
      angle = (angle + IDLE_SPEED * dt + push) % (Math.PI * 2);
      scene.render(angle);
      schedule();
    };
    const schedule = () => {
      if (!raf && scene && !still && visible && !document.hidden)
        raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (visible) {
        pending += (y - lastScroll) * RADIANS_PER_PX;
        pending = Math.max(-MAX_PUSH, Math.min(MAX_PUSH, pending));
      }
      lastScroll = y;
    };
    const onVisibility = () => (document.hidden ? stop() : schedule());

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        stop();
        pending = 0;
      }
    });
    const themeObserver = new MutationObserver(() =>
      scene?.setTheme(currentTheme()),
    );
    const resizeObserver = new ResizeObserver(() => scene?.resize());

    const start = async () => {
      try {
        const { createHelixScene } = await import("./helixScene");
        if (disposed) return;
        scene = createHelixScene(canvas, { theme: currentTheme(), compact });
        scene.render(angle);
        root.classList.add("is-ready");
        observer.observe(root);
        resizeObserver.observe(canvas);
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });
        window.addEventListener("scroll", onScroll, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        schedule();
      } catch {
        // No WebGL: the hero simply shows without the helix.
      }
    };

    // Load the 3D scene once the page itself has finished loading.
    let timer = 0;
    const begin = () => {
      timer = window.setTimeout(() => void start(), 150);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      disposed = true;
      stop();
      window.clearTimeout(timer);
      window.removeEventListener("load", begin);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      scene?.dispose();
    };
  }, []);

  return (
    <div className="hero-helix" aria-hidden="true" ref={rootRef}>
      <canvas ref={canvasRef} />
    </div>
  );
}
