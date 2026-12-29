import { useEffect, useRef } from "react";

// A right-handed B-DNA-like double helix drawn in real 3D. It assembles on
// load, then rotates slowly. It follows the active theme and honors reduced
// motion. Decorative only: it is not a sequence-specific model.

const PAIRS = 44;
const PAIRS_PER_TURN = 10.5;
const GROOVE = Math.PI * 0.76; // strand offset that opens a major and minor groove
const SUBSTEPS = 4;
const INTRO_MS = 2100;
const SEQUENCE = "ATGCGTACCTGATCGGATCCATGCAAGCTTGCGTACGATCGTAC";
const COMPLEMENT: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

type Theme = "dark" | "light";

const palettes = {
  dark: {
    additive: true,
    strand: [
      { highlight: "#f2feff", body: "#62e7ff", edge: "#06345c" },
      { highlight: "#e4f1ff", body: "#3d8dff", edge: "#071d4a" },
    ],
    backbone: ["#7befff", "#4a95ff"],
    base: { A: "#38e5ff", T: "#1fa6ff", G: "#6a8dff", C: "#a6f1ff" },
    glow: ["0 217 255", "0 120 255"],
    aura: "0 110 255",
    particle: "150 236 255",
    spark: "220 252 255",
  },
  light: {
    additive: false,
    strand: [
      { highlight: "#ffffff", body: "#1373c4", edge: "#06315f" },
      { highlight: "#ffffff", body: "#3c95dc", edge: "#0b3b70" },
    ],
    backbone: ["#0d5ea9", "#2f86d1"],
    base: { A: "#1d93d3", T: "#0f5ea8", G: "#4069c9", C: "#5fb7e6" },
    glow: ["40 140 220", "20 90 180"],
    aura: "96 170 232",
    particle: "28 98 166",
    spark: "16 112 200",
  },
} as const;

type Palette = (typeof palettes)[Theme];

function sphere(color: Palette["strand"][number], size: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const r = size / 2;
  const gradient = ctx.createRadialGradient(
    r * 0.68,
    r * 0.62,
    r * 0.08,
    r,
    r,
    r,
  );
  gradient.addColorStop(0, color.highlight);
  gradient.addColorStop(0.32, color.body);
  gradient.addColorStop(0.86, color.edge);
  gradient.addColorStop(1, "rgb(0 0 0 / 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.fill();
  return sprite;
}

function halo(rgb: string, size: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const r = size / 2;
  const gradient = ctx.createRadialGradient(r, r, 0, r, r, r);
  gradient.addColorStop(0, `rgb(${rgb} / 0.55)`);
  gradient.addColorStop(0.35, `rgb(${rgb} / 0.18)`);
  gradient.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

type Particle = {
  x: number;
  y: number;
  z: number;
  speed: number;
  drift: number;
  twinkle: number;
  letter?: string;
};

function makeParticles(count: number): Particle[] {
  const letters = "ATGC";
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.25 + Math.random() * 0.75,
    speed: 0.004 + Math.random() * 0.01,
    drift: (Math.random() - 0.5) * 0.006,
    twinkle: Math.random() * Math.PI * 2,
    letter: i % 6 === 0 ? letters[i % 4] : undefined,
  }));
}

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);

type Item = { depth: number; draw: () => void };

export function HelixCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let theme: Theme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    let sprites = buildSprites(theme);
    let particles = makeParticles(window.innerWidth < 700 ? 34 : 64);
    let phase = 0;
    let elapsed = reduceMotion ? INTRO_MS : 0;
    let last = performance.now();
    let frame = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const dial = { value: 0, target: 0 };

    function buildSprites(next: Theme) {
      const palette = palettes[next];
      return {
        beads: palette.strand.map((color) => sphere(color, 64)),
        halos: palette.glow.map((rgb) => halo(rgb, 96)),
        spark: halo(palette.spark, 128),
      };
    }

    function resize() {
      const box = canvas!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2);
      canvas!.width = Math.max(1, Math.round(width * ratio));
      canvas!.height = Math.max(1, Math.round(height * ratio));
      if (reduceMotion) render();
    }

    function render() {
      const palette = palettes[theme];
      const progress = clamp(elapsed / INTRO_MS);
      const front = easeOut(progress) * 1.3 - 0.12;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      if (!width || !height) return;

      const aspect = width / height;
      const wide = aspect > 1.45;
      const angle = wide ? -0.44 : -0.78;
      const cx = width * (wide ? 0.6 : 0.68);
      const cy = height * 0.5;
      const length = Math.hypot(width, height) * (wide ? 1.02 : 1.12);
      const radius = Math.min(height * (wide ? 0.15 : 0.15), wide ? 130 : 104);
      const focal = 900;
      const yaw = pointer.x * 0.32;
      const pitch = pointer.y * 0.18;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const time = elapsed / 1000;

      // Soft field of light along the helix axis.
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.rotate(angle);
      ctx!.scale(1, 0.36);
      const aura = ctx!.createRadialGradient(0, 0, 0, 0, 0, length * 0.46);
      const auraStrength = (theme === "dark" ? 0.2 : 0.16) * easeOut(progress);
      aura.addColorStop(0, `rgb(${palette.aura} / ${auraStrength})`);
      aura.addColorStop(0.55, `rgb(${palette.aura} / ${auraStrength * 0.3})`);
      aura.addColorStop(1, `rgb(${palette.aura} / 0)`);
      ctx!.fillStyle = aura;
      ctx!.beginPath();
      ctx!.arc(0, 0, length * 0.46, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();

      // Drifting particles and sequence letters behind the helix.
      for (const p of particles) {
        const px = (p.x + pointer.x * p.z * 0.012) * width;
        const py = p.y * height;
        const alpha =
          (0.12 + 0.34 * p.z) *
          (0.65 + 0.35 * Math.sin(time * 1.4 + p.twinkle)) *
          easeOut(progress);
        ctx!.fillStyle = `rgb(${palette.particle} / ${alpha})`;
        if (p.letter) {
          ctx!.font = `500 ${Math.round(9 + 6 * p.z)}px "DM Mono", monospace`;
          ctx!.fillText(p.letter, px, py);
        } else {
          ctx!.beginPath();
          ctx!.arc(px, py, 0.6 + 1.3 * p.z, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      function project(index: number, offset: number) {
        const u = index / (PAIRS - 1);
        const t = (u - 0.5) * length;
        const theta =
          (-2 * Math.PI * index) / PAIRS_PER_TURN + phase + dial.value + offset;
        const bend = Math.sin(u * Math.PI * 1.25 + time * 0.35) * radius * 0.22;
        let x = t;
        let y = radius * Math.cos(theta) + bend;
        let z = radius * Math.sin(theta);
        // Pointer parallax: a small yaw and pitch of the whole molecule.
        const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
        z = -x * Math.sin(yaw) + z * Math.cos(yaw);
        x = x1;
        const y1 = y * Math.cos(pitch) - z * Math.sin(pitch);
        z = y * Math.sin(pitch) + z * Math.cos(pitch);
        y = y1;
        const scale = focal / (focal - z);
        return {
          x: cx + (x * cosA - y * sinA) * scale,
          y: cy + (x * sinA + y * cosA) * scale,
          depth: clamp((z / radius + 1) / 2),
          scale,
          u,
        };
      }

      const items: Item[] = [];
      const additive = palette.additive;

      for (const strand of [0, 1] as const) {
        const offset = strand ? GROOVE : 0;
        let previous = project(0, offset);
        for (let step = 1; step <= (PAIRS - 1) * SUBSTEPS; step++) {
          const point = project(step / SUBSTEPS, offset);
          const from = previous;
          previous = point;
          const shown = clamp((front - point.u) / 0.05);
          if (!shown) continue;
          const depth = (from.depth + point.depth) / 2;
          items.push({
            depth: depth - 0.002,
            draw() {
              ctx!.globalAlpha = (0.22 + 0.78 * depth) * shown;
              ctx!.strokeStyle = palette.backbone[strand];
              ctx!.lineWidth = (2.2 + 4.6 * depth) * point.scale;
              ctx!.beginPath();
              ctx!.moveTo(from.x, from.y);
              ctx!.lineTo(point.x, point.y);
              ctx!.stroke();
            },
          });
        }
      }

      for (let i = 0; i < PAIRS; i++) {
        const a = project(i, 0);
        const b = project(i, GROOVE);
        const bead = clamp((front - a.u) / 0.07);
        const zip = clamp((front - 0.09 - a.u) / 0.12);
        const letter = SEQUENCE[i % SEQUENCE.length];
        const bases = [letter, COMPLEMENT[letter]] as const;
        if (zip) {
          const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          [a, b].forEach((end, side) => {
            const reach = 0.46 * zip;
            const depth = (end.depth * 2 + (a.depth + b.depth) / 2) / 3;
            items.push({
              depth: depth - 0.004,
              draw() {
                ctx!.globalAlpha = 0.28 + 0.62 * depth;
                ctx!.strokeStyle =
                  palette.base[bases[side] as keyof Palette["base"]];
                ctx!.lineWidth = (1.6 + 2.8 * depth) * end.scale;
                ctx!.beginPath();
                ctx!.moveTo(end.x, end.y);
                ctx!.lineTo(
                  end.x + (mid.x - end.x) * reach * 2,
                  end.y + (mid.y - end.y) * reach * 2,
                );
                ctx!.stroke();
              },
            });
          });
        }
        if (!bead) continue;
        [a, b].forEach((end, strand) => {
          items.push({
            depth: end.depth,
            draw() {
              const size =
                (6 + 11 * end.depth) * end.scale * (0.4 + 0.6 * bead);
              ctx!.globalAlpha = (0.35 + 0.65 * end.depth) * bead;
              if (additive || end.depth > 0.55) {
                const glow = size * (additive ? 3.4 : 2.2);
                ctx!.globalCompositeOperation = additive
                  ? "lighter"
                  : "source-over";
                ctx!.globalAlpha *= additive ? 0.5 : 0.22;
                ctx!.drawImage(
                  sprites.halos[strand],
                  end.x - glow / 2,
                  end.y - glow / 2,
                  glow,
                  glow,
                );
                ctx!.globalCompositeOperation = "source-over";
                ctx!.globalAlpha = (0.35 + 0.65 * end.depth) * bead;
              }
              ctx!.drawImage(
                sprites.beads[strand],
                end.x - size / 2,
                end.y - size / 2,
                size,
                size,
              );
            },
          });
        });
      }

      items.sort((first, second) => first.depth - second.depth);
      ctx!.lineCap = "round";
      for (const item of items) item.draw();
      ctx!.globalAlpha = 1;

      // The assembly front: a bright spark that travels along the axis once.
      if (front > -0.05 && front < 1.08) {
        const fade = clamp((1.08 - front) / 0.25);
        for (const offset of [0, GROOVE]) {
          const spark = project(clamp(front) * (PAIRS - 1), offset);
          const size = 70 * spark.scale;
          ctx!.globalCompositeOperation = additive ? "lighter" : "source-over";
          ctx!.globalAlpha = (additive ? 0.9 : 0.45) * fade;
          ctx!.drawImage(
            sprites.spark,
            spark.x - size / 2,
            spark.y - size / 2,
            size,
            size,
          );
        }
        ctx!.globalCompositeOperation = "source-over";
        ctx!.globalAlpha = 1;
      }
    }

    function tick(now: number) {
      const delta = Math.min(now - last, 50);
      last = now;
      elapsed += delta;
      const intro = clamp(elapsed / INTRO_MS);
      // Spin quickly while assembling, then settle into a slow rotation.
      phase += (delta / 1000) * (0.26 + 2.1 * Math.pow(1 - intro, 2));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      dial.value += (dial.target - dial.value) * 0.08;
      for (const p of particles) {
        p.y -= (p.speed * p.z * delta) / 1000;
        p.x += (p.drift * delta) / 1000;
        if (p.y < -0.03) {
          p.y = 1.03;
          p.x = Math.random();
        }
        if (p.x < -0.03) p.x = 1.03;
        if (p.x > 1.03) p.x = -0.03;
      }
      const nextTheme =
        document.documentElement.dataset.theme === "light" ? "light" : "dark";
      if (nextTheme !== theme) {
        theme = nextTheme;
        sprites = buildSprites(theme);
      }
      render();
      frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    }

    function start() {
      if (reduceMotion || frame || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = event.clientX / window.innerWidth - 0.5;
      pointer.ty = event.clientY / window.innerHeight - 0.5;
    };
    const onScroll = () => {
      // Scrolling turns the molecule a little further, like a dial.
      dial.target = clamp(window.scrollY / 900) * 2.4;
    };
    const onVisibility = () => start();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    visibility.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      theme =
        document.documentElement.dataset.theme === "light" ? "light" : "dark";
      sprites = buildSprites(theme);
      if (reduceMotion || !frame) render();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    const onResizeWindow = () => {
      particles = makeParticles(window.innerWidth < 700 ? 34 : 64);
    };
    window.addEventListener("orientationchange", onResizeWindow);

    resize();
    if (reduceMotion) render();
    else start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("orientationchange", onResizeWindow);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="helix-canvas" aria-hidden="true" />;
}
