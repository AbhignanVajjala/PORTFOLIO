import { useEffect, useRef } from "react";

// The homepage hero DNA: one seamless twist of a Gemini-generated video, as
// 96 frames per theme and size (scripts/prepare_helix.py). The first frame is
// shown as a still at once (and stays for reduced motion); the frames then
// load and play on a canvas. The helix twists slowly on its own, and
// scrolling pushes the twist forward (down) or back (up) before it eases
// back to the idle speed. Decorative only: not a sequence-specific model.

const FRAMES = 96;
const IDLE_FPS = 14; // the video runs at 24 fps; the idle twist is calmer
const FRAMES_PER_PX = 0.12; // scrolling one screen adds about one full twist
const EASE = 5; // how quickly a scroll push plays out, per second
const SIZES = "(max-width: 650px) 60vw, 36vw";

type Theme = "dark" | "light";
type Size = "lg" | "sm";

const frameUrl = (theme: Theme, size: Size, index: number) =>
  `/artwork/helix/${theme}-${size}/${String(index).padStart(3, "0")}.webp`;

function still(theme: Theme) {
  return {
    src: frameUrl(theme, "lg", 0),
    srcSet: `${frameUrl(theme, "sm", 0)} 269w, ${frameUrl(theme, "lg", 0)} 458w`,
    sizes: SIZES,
    width: 458,
    height: 920,
    alt: "",
    decoding: "async" as const,
  };
}

const frameSets = new Map<string, Promise<HTMLImageElement[]>>();

function loadFrames(theme: Theme, size: Size) {
  const key = `${theme}-${size}`;
  let set = frameSets.get(key);
  if (!set) {
    set = Promise.all(
      Array.from({ length: FRAMES }, async (_, index) => {
        const image = new Image();
        image.decoding = "async";
        image.src = frameUrl(theme, size, index);
        await image.decode();
        return image;
      }),
    );
    set.catch(() => frameSets.delete(key));
    frameSets.set(key, set);
  }
  return set;
}

const wrap = (index: number) => ((index % FRAMES) + FRAMES) % FRAMES;

export function HeroHelix() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const size: Size = matchMedia("(max-width: 650px)").matches ? "sm" : "lg";
    const currentTheme = (): Theme =>
      document.documentElement.dataset.theme === "light" ? "light" : "dark";

    let frames: HTMLImageElement[] | null = null;
    let theme = currentTheme();
    let position = 0; // in frames, fractional
    let pending = 0; // scroll push still to play out, in frames
    let lastScroll = window.scrollY;
    let lastTime = 0;
    let drawn = -1;
    let raf = 0;
    let visible = true;
    let token = 0;
    let disposed = false;

    const draw = () => {
      if (!frames) return;
      const key = Math.round(position * 16);
      if (key === drawn) return;
      drawn = key;
      const index = Math.floor(position);
      const mix = position - index;
      const { width, height } = canvas;
      context.globalAlpha = 1;
      context.drawImage(frames[wrap(index)], 0, 0, width, height);
      // blend toward the next frame so slow twisting stays smooth
      if (mix > 0.03) {
        context.globalAlpha = mix;
        context.drawImage(frames[wrap(index + 1)], 0, 0, width, height);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
      lastTime = now;
      const push = pending * (1 - Math.exp(-dt * EASE));
      pending -= push;
      position = (position + IDLE_FPS * dt + push) % FRAMES;
      if (position < 0) position += FRAMES;
      draw();
      schedule();
    };
    const schedule = () => {
      if (!raf && frames && visible && !document.hidden)
        raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    };

    const play = async () => {
      const mine = ++token;
      frames = null;
      stop();
      root.classList.remove("is-playing");
      try {
        const set = await loadFrames(theme, size);
        if (disposed || mine !== token) return;
        canvas.width = set[0].naturalWidth;
        canvas.height = set[0].naturalHeight;
        frames = set;
        position = 0; // frame 0 is the still, so the handover is invisible
        pending = 0;
        drawn = -1;
        draw();
        root.classList.add("is-playing");
        schedule();
      } catch {
        // keep the still image
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (visible) {
        pending += (y - lastScroll) * FRAMES_PER_PX;
        pending = Math.max(-FRAMES, Math.min(FRAMES, pending));
      }
      lastScroll = y;
    };
    const onVisibility = () => (document.hidden ? stop() : schedule());
    const onTheme = () => {
      if (currentTheme() === theme) return;
      theme = currentTheme();
      void play();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        stop();
        pending = 0;
      }
    });
    observer.observe(root);
    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    // load the frames once the page itself has finished loading
    let timer = 0;
    const begin = () => {
      timer = window.setTimeout(() => void play(), 300);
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
    };
  }, []);

  return (
    <div className="hero-helix" aria-hidden="true" ref={rootRef}>
      <img
        className="hero-helix-dark"
        {...still("dark")}
        fetchPriority="high"
      />
      <img className="hero-helix-light" {...still("light")} loading="lazy" />
      <canvas ref={canvasRef} width={458} height={920} />
    </div>
  );
}
