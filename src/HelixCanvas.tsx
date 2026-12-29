import { useEffect, useRef } from "react";

// A right-handed, B-DNA-like double helix rendered in 3D on a canvas, drawn as
// a glossy illustration: each backbone is a tube of fused, rim-lit segments,
// each base pair a rounded bar split in the middle, with vesicle-like droplets
// drifting around it. It assembles on load, rotates slowly, follows the active
// theme and honors reduced motion. Decorative only: not a sequence-specific or
// simulated structure.

const PAIRS = 40;
const PAIRS_PER_TURN = 10.5;
const GROOVE = Math.PI * 0.76; // strand offset that opens major and minor grooves
const SEGMENTS_PER_PAIR = 5;
const INTRO_MS = 2200;
const HUES = 12;
const LEVELS = 6;
const CELL = 64;
const WHITE = [255, 255, 255] as const;

type RGB = readonly [number, number, number];
type Theme = "dark" | "light";

const themes = {
  dark: {
    glass: true,
    // cyan at the near end, through azure, to electric blue at the far end
    ramp: [
      [104, 236, 255],
      [66, 192, 255],
      [61, 141, 255],
      [86, 108, 250],
    ] as RGB[],
    shadow: [4, 14, 40] as RGB,
    fog: [0.36, 0.9],
    bloom: 0.26,
    aura: "0 104 230",
    particle: "150 224 255",
    bubble: "150 220 255",
    spark: "210 248 255",
  },
  light: {
    glass: false,
    ramp: [
      [44, 168, 226],
      [26, 130, 208],
      [18, 100, 184],
      [44, 82, 180],
    ] as RGB[],
    shadow: [10, 44, 96] as RGB,
    fog: [0.3, 0.92],
    bloom: 0,
    aura: "110 176 236",
    particle: "34 104 172",
    bubble: "30 120 200",
    spark: "60 150 230",
  },
} as const;

type Palette = (typeof themes)[Theme];

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const css = (c: RGB, alpha = 1) =>
  `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${alpha})`;
const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);

function ramp(stops: readonly RGB[], t: number): RGB {
  const x = clamp(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  return mix(stops[i], stops[i + 1], x - i);
}

const levelLight = (level: number) => 0.35 + (0.65 * level) / (LEVELS - 1);

/**
 * Every backbone segment sprite in one atlas: a row per hue along the strand,
 * a column per depth level. Dark mode uses a glassy, rim-lit body; light mode
 * a solid, softly shaded one. Both carry a specular highlight on one side,
 * which lines up into a continuous gloss along the tube.
 */
function segmentAtlas(palette: Palette) {
  const atlas = document.createElement("canvas");
  atlas.width = CELL * LEVELS;
  atlas.height = CELL * HUES;
  const ctx = atlas.getContext("2d")!;
  const r = CELL / 2 - 1;
  for (let hue = 0; hue < HUES; hue++) {
    const color = ramp(palette.ramp, hue / (HUES - 1));
    for (let level = 0; level < LEVELS; level++) {
      const x = level * CELL + CELL / 2;
      const y = hue * CELL + CELL / 2;
      const light = levelLight(level);
      const body = mix(palette.shadow, color, light);
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (palette.glass) {
        fill.addColorStop(0, css(mix(palette.shadow, body, 0.6)));
        fill.addColorStop(0.55, css(body));
        fill.addColorStop(0.84, css(mix(body, WHITE, 0.3)));
        fill.addColorStop(0.95, css(mix(body, WHITE, 0.18), 0.7));
        fill.addColorStop(1, css(body, 0));
      } else {
        fill.addColorStop(0, css(mix(body, WHITE, 0.24)));
        fill.addColorStop(0.6, css(body));
        fill.addColorStop(0.92, css(mix(palette.shadow, body, 0.62)));
        fill.addColorStop(1, css(mix(palette.shadow, body, 0.62), 0));
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      const hx = x - r * 0.08;
      const hy = y - r * 0.44;
      const gloss = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.42);
      gloss.addColorStop(0, `rgb(255 255 255 / ${0.22 + 0.42 * light})`);
      gloss.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.fillStyle = gloss;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return atlas;
}

/** A translucent droplet: nearly clear center, bright rim, small highlight. */
function bubbleSprite(rgb: string, size = 96) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const r = size / 2;
  const body = ctx.createRadialGradient(r, r, 0, r, r, r - 1);
  body.addColorStop(0, `rgb(${rgb} / 0.04)`);
  body.addColorStop(0.68, `rgb(${rgb} / 0.09)`);
  body.addColorStop(0.88, `rgb(${rgb} / 0.46)`);
  body.addColorStop(0.97, `rgb(${rgb} / 0.18)`);
  body.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, size, size);
  const hx = r * 0.66;
  const hy = r * 0.62;
  const shine = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.24);
  shine.addColorStop(0, "rgb(255 255 255 / 0.75)");
  shine.addColorStop(1, "rgb(255 255 255 / 0)");
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

function glowSprite(rgb: string, size = 128) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d")!;
  const r = size / 2;
  const gradient = ctx.createRadialGradient(r, r, 0, r, r, r);
  gradient.addColorStop(0, `rgb(${rgb} / 0.6)`);
  gradient.addColorStop(0.3, `rgb(${rgb} / 0.18)`);
  gradient.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

/** Deterministic pseudo-random numbers, so the scene looks the same on every load. */
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildScene() {
  const next = random(29);
  const bubbles = Array.from({ length: 18 }, () => ({
    u: next(),
    side: next() < 0.5 ? -1 : 1,
    offset: 1.3 + next() * 1.5,
    size: 0.07 + Math.pow(next(), 1.6) * 0.24,
    squash: 0.74 + next() * 0.26,
    turn: next() * Math.PI,
    spin: (next() - 0.5) * 0.3,
    speed: 0.004 + next() * 0.008,
    wobble: next() * Math.PI * 2,
    alpha: 0.35 + next() * 0.4,
  }));
  const particles = Array.from({ length: 44 }, () => ({
    x: next(),
    y: next(),
    z: 0.25 + next() * 0.75,
    speed: 0.004 + next() * 0.01,
    twinkle: next() * Math.PI * 2,
  }));
  return { bubbles, particles };
}

const SEGMENTS = (PAIRS - 1) * SEGMENTS_PER_PAIR + 1;
const ITEMS = SEGMENTS * 2 + PAIRS * 2;

export function HelixCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const bloomSmall = document.createElement("canvas");
    const bloomWide = document.createElement("canvas");

    let width = 0;
    let height = 0;
    let ratio = 1;
    let theme: Theme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    let palette: Palette = themes[theme];
    let sprites = buildSprites(palette);
    const scene = buildScene();
    let phase = 0.6;
    let elapsed = reduceMotion ? INTRO_MS : 0;
    let last = performance.now();
    let lastDraw = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const dial = { value: 0, target: 0 };

    // Strand centers in screen space, and the depth-sorted draw list.
    const sx = [new Float32Array(SEGMENTS), new Float32Array(SEGMENTS)];
    const sy = [new Float32Array(SEGMENTS), new Float32Array(SEGMENTS)];
    const sz = [new Float32Array(SEGMENTS), new Float32Array(SEGMENTS)];
    const sd = [new Float32Array(SEGMENTS), new Float32Array(SEGMENTS)];
    const ss = [new Float32Array(SEGMENTS), new Float32Array(SEGMENTS)];
    const kind = new Uint8Array(ITEMS);
    const ax = new Float32Array(ITEMS);
    const ay = new Float32Array(ITEMS);
    const bx = new Float32Array(ITEMS);
    const by = new Float32Array(ITEMS);
    const depth = new Float32Array(ITEMS);
    const size = new Float32Array(ITEMS);
    const alpha = new Float32Array(ITEMS);
    const tone = new Uint16Array(ITEMS);
    const order: number[] = [];

    function buildSprites(next: Palette) {
      const rung: string[] = [];
      const rungGloss: string[] = [];
      for (let hue = 0; hue < HUES; hue++) {
        const color = ramp(next.ramp, hue / (HUES - 1));
        for (let level = 0; level < LEVELS; level++) {
          const body = mix(next.shadow, color, levelLight(level) * 0.92);
          rung.push(css(body));
          rungGloss.push(css(mix(body, WHITE, next.glass ? 0.5 : 0.4)));
        }
      }
      return {
        atlas: segmentAtlas(next),
        bubble: bubbleSprite(next.bubble),
        spark: glowSprite(next.spark),
        rung,
        rungGloss,
      };
    }

    function resize() {
      const box = canvas!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.max(1, Math.round(width * ratio));
      canvas!.height = Math.max(1, Math.round(height * ratio));
      bloomSmall.width = Math.max(1, Math.round(canvas!.width / 6));
      bloomSmall.height = Math.max(1, Math.round(canvas!.height / 6));
      bloomWide.width = Math.max(1, Math.round(canvas!.width / 16));
      bloomWide.height = Math.max(1, Math.round(canvas!.height / 16));
      if (reduceMotion || !frame) render();
    }

    function render() {
      const progress = clamp(elapsed / INTRO_MS);
      const front = easeOut(progress) * 1.3 - 0.12;
      const time = elapsed / 1000;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.clearRect(0, 0, width, height);
      if (!width || !height) return;

      const narrow = width < 700;
      const wide = width / height > 1.45;
      const angle = wide ? -0.46 : -0.74;
      const cx = width * (wide ? 0.6 : 0.66);
      const cy = height * 0.52;
      const length = Math.hypot(width, height) * (wide ? 1.04 : 1.14);
      const radius = narrow
        ? Math.min(height * 0.13, width * 0.1)
        : Math.min(height * 0.16, wide ? 140 : 118, width * 0.2);
      const tube = radius * 0.21;
      const focal = 1100;

      // View rotation: pointer yaw and pitch, then the in-plane tilt.
      const yaw = pointer.x * 0.3;
      const pitch = pointer.y * 0.16;
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const m = new Float32Array(9);
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ].forEach(([x0, y0, z0], col) => {
        const x1 = x0 * cyaw + z0 * syaw;
        const z1 = -x0 * syaw + z0 * cyaw;
        const y2 = y0 * cp - z1 * sp;
        const z2 = y0 * sp + z1 * cp;
        m[col] = x1 * ca - y2 * sa;
        m[3 + col] = x1 * sa + y2 * ca;
        m[6 + col] = z2;
      });

      const dTheta = (-2 * Math.PI) / PAIRS_PER_TURN;
      for (let st = 0; st < 2; st++) {
        const offset = st ? GROOVE : 0;
        for (let k = 0; k < SEGMENTS; k++) {
          const s = k / SEGMENTS_PER_PAIR;
          const u = s / (PAIRS - 1);
          const theta = dTheta * s + phase + dial.value + offset;
          const n = Math.sin(theta);
          const bend =
            Math.sin(u * Math.PI * 1.25 + time * 0.3) * radius * 0.18;
          const lx = (u - 0.5) * length;
          const ly = radius * Math.cos(theta) + bend;
          const lz = radius * n;
          const x = m[0] * lx + m[1] * ly + m[2] * lz;
          const y = m[3] * lx + m[4] * ly + m[5] * lz;
          const z = m[6] * lx + m[7] * ly + m[8] * lz;
          const scale = focal / (focal - z);
          sx[st][k] = cx + x * scale;
          sy[st][k] = cy + y * scale;
          sz[st][k] = z;
          sd[st][k] = (n + 1) / 2;
          ss[st][k] = scale;
        }
      }

      const fogLow = palette.fog[0];
      const fogRange = palette.fog[1] - palette.fog[0];
      const margin = radius * 1.5;
      let items = 0;

      // Backbone segments, oriented along the strand on screen.
      for (let st = 0; st < 2; st++) {
        for (let k = 0; k < SEGMENTS; k++) {
          const u = k / (SEGMENTS - 1);
          const shown = clamp((front - u) / 0.05);
          const x = sx[st][k];
          const y = sy[st][k];
          if (
            !shown ||
            x < -margin ||
            x > width + margin ||
            y < -margin ||
            y > height + margin
          )
            continue;
          const prev = Math.max(0, k - 1);
          const next = Math.min(SEGMENTS - 1, k + 1);
          const i = items++;
          const local = sd[st][k];
          kind[i] = 0;
          ax[i] = x;
          ay[i] = y;
          bx[i] = Math.atan2(
            sy[st][next] - sy[st][prev],
            sx[st][next] - sx[st][prev],
          );
          depth[i] = sz[st][k];
          size[i] = 2 * tube * ss[st][k] * (0.4 + 0.6 * shown);
          alpha[i] = (fogLow + fogRange * local) * shown;
          tone[i] =
            Math.round(u * (HUES - 1)) * LEVELS +
            Math.round(local * (LEVELS - 1));
        }
      }

      // Base pairs: rounded bars from each strand to a small central gap.
      for (let p = 0; p < PAIRS; p++) {
        const u = p / (PAIRS - 1);
        const zip = clamp((front - 0.08 - u) / 0.12);
        if (!zip) continue;
        const k = p * SEGMENTS_PER_PAIR;
        const x0 = sx[0][k];
        const y0 = sy[0][k];
        const x1 = sx[1][k];
        const y1 = sy[1][k];
        if (
          Math.max(x0, x1) < -margin ||
          Math.min(x0, x1) > width + margin ||
          Math.max(y0, y1) < -margin ||
          Math.min(y0, y1) > height + margin
        )
          continue;
        const mx = (x0 + x1) / 2;
        const my = (y0 + y1) / 2;
        const span = Math.hypot(x1 - x0, y1 - y0) / 2;
        const scale = (ss[0][k] + ss[1][k]) / 2;
        const gap = Math.min(0.4, (tube * 0.32 * scale) / Math.max(span, 1));
        const zMid = (sz[0][k] + sz[1][k]) / 2;
        const hue = Math.round(u * (HUES - 1));
        for (let st = 0; st < 2; st++) {
          const x = st ? x1 : x0;
          const y = st ? y1 : y0;
          const reach = (1 - gap) * zip;
          const local = (sd[st][k] + 0.5) / 2;
          const i = items++;
          kind[i] = 1;
          ax[i] = x;
          ay[i] = y;
          bx[i] = x + (mx - x) * reach;
          by[i] = y + (my - y) * reach;
          depth[i] = (sz[st][k] + zMid) / 2 - tube * 0.4;
          size[i] = tube * 0.74 * scale;
          alpha[i] = fogLow + fogRange * local;
          tone[i] =
            Math.min(HUES - 1, hue + st) * LEVELS +
            Math.round(local * (LEVELS - 1));
        }
      }

      order.length = items;
      for (let i = 0; i < items; i++) order[i] = i;
      order.sort((a, b) => depth[a] - depth[b]);

      ctx!.lineCap = "round";
      const atlas = sprites.atlas;
      let rotated = false;
      for (const i of order) {
        if (kind[i] === 0) {
          const c = Math.cos(bx[i]) * ratio;
          const s = Math.sin(bx[i]) * ratio;
          const d = size[i];
          const level = tone[i] % LEVELS;
          const hue = (tone[i] / LEVELS) | 0;
          ctx!.globalAlpha = alpha[i];
          ctx!.setTransform(c, s, -s, c, ax[i] * ratio, ay[i] * ratio);
          ctx!.drawImage(
            atlas,
            level * CELL,
            hue * CELL,
            CELL,
            CELL,
            -d * 0.46,
            -d / 2,
            d * 0.92,
            d,
          );
          rotated = true;
          continue;
        }
        if (rotated) {
          ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
          rotated = false;
        }
        const w = size[i];
        const dx = bx[i] - ax[i];
        const dy = by[i] - ay[i];
        const len = Math.hypot(dx, dy) || 1;
        // Offset the gloss toward the top of the screen.
        let nx = -dy / len;
        let ny = dx / len;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        ctx!.globalAlpha = alpha[i];
        ctx!.strokeStyle = sprites.rung[tone[i]];
        ctx!.lineWidth = w;
        ctx!.beginPath();
        ctx!.moveTo(ax[i], ay[i]);
        ctx!.lineTo(bx[i], by[i]);
        ctx!.stroke();
        ctx!.globalAlpha = alpha[i] * 0.6;
        ctx!.strokeStyle = sprites.rungGloss[tone[i]];
        ctx!.lineWidth = w * 0.3;
        ctx!.beginPath();
        ctx!.moveTo(ax[i] + nx * w * 0.2, ay[i] + ny * w * 0.2);
        ctx!.lineTo(bx[i] + nx * w * 0.2, by[i] + ny * w * 0.2);
        ctx!.stroke();
      }
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.globalAlpha = 1;

      // The assembly front: a soft spark that travels along the axis once.
      if (front > -0.05 && front < 1.08) {
        const fade = clamp((1.08 - front) / 0.25);
        const k = Math.round(clamp(front) * (SEGMENTS - 1));
        ctx!.globalCompositeOperation = palette.bloom
          ? "lighter"
          : "source-over";
        ctx!.globalAlpha = (palette.bloom ? 0.8 : 0.4) * fade;
        for (let st = 0; st < 2; st++) {
          const s = radius * 0.9 * ss[st][k];
          ctx!.drawImage(
            sprites.spark,
            sx[st][k] - s / 2,
            sy[st][k] - s / 2,
            s,
            s,
          );
        }
        ctx!.globalCompositeOperation = "source-over";
        ctx!.globalAlpha = 1;
      }

      // Bloom: downsampled copies of the molecule added back as soft light.
      if (palette.bloom) {
        const small = bloomSmall.getContext("2d")!;
        const broad = bloomWide.getContext("2d")!;
        small.clearRect(0, 0, bloomSmall.width, bloomSmall.height);
        small.drawImage(canvas!, 0, 0, bloomSmall.width, bloomSmall.height);
        broad.clearRect(0, 0, bloomWide.width, bloomWide.height);
        broad.drawImage(bloomSmall, 0, 0, bloomWide.width, bloomWide.height);
        ctx!.setTransform(1, 0, 0, 1, 0, 0);
        ctx!.globalCompositeOperation = "lighter";
        ctx!.globalAlpha = palette.bloom * 0.7;
        ctx!.drawImage(bloomSmall, 0, 0, canvas!.width, canvas!.height);
        ctx!.globalAlpha = palette.bloom;
        ctx!.drawImage(bloomWide, 0, 0, canvas!.width, canvas!.height);
        ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      // Background, painted beneath the molecule.
      ctx!.globalCompositeOperation = "destination-over";
      const arrive = easeOut(progress);

      // Vesicle-like droplets drifting along the helix.
      for (const bubble of scene.bubbles) {
        const along = (bubble.u - 0.5) * length * 0.92;
        const across =
          bubble.side * radius * bubble.offset +
          Math.sin(time * 0.4 + bubble.wobble) * radius * 0.16;
        const x = cx + along * ca - across * sa;
        const y = cy + along * sa + across * ca;
        const r = radius * bubble.size;
        if (x < -r || x > width + r || y < -r || y > height + r) continue;
        const turn = bubble.turn + time * bubble.spin;
        const c = Math.cos(turn) * ratio;
        const s = Math.sin(turn) * ratio;
        const ry = bubble.squash;
        ctx!.globalAlpha = bubble.alpha * arrive;
        ctx!.setTransform(
          c * r,
          s * r,
          -s * r * ry,
          c * r * ry,
          x * ratio,
          y * ratio,
        );
        ctx!.drawImage(sprites.bubble, -1, -1, 2, 2);
      }
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);

      ctx!.fillStyle = `rgb(${palette.particle})`;
      for (const p of scene.particles) {
        const x = (p.x + pointer.x * p.z * 0.012) * width;
        const y = p.y * height;
        ctx!.globalAlpha =
          (0.1 + 0.3 * p.z) *
          (0.65 + 0.35 * Math.sin(time * 1.3 + p.twinkle)) *
          arrive;
        ctx!.beginPath();
        ctx!.arc(x, y, 0.5 + 1.2 * p.z, 0, Math.PI * 2);
        ctx!.fill();
      }

      // A soft field of light along the helix axis.
      ctx!.globalAlpha = 1;
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.rotate(angle);
      ctx!.scale(1, 0.4);
      const aura = ctx!.createRadialGradient(0, 0, 0, 0, 0, length * 0.46);
      const strength = (palette.bloom ? 0.16 : 0.14) * arrive;
      aura.addColorStop(0, `rgb(${palette.aura} / ${strength})`);
      aura.addColorStop(0.55, `rgb(${palette.aura} / ${strength * 0.3})`);
      aura.addColorStop(1, `rgb(${palette.aura} / 0)`);
      ctx!.fillStyle = aura;
      ctx!.beginPath();
      ctx!.arc(0, 0, length * 0.46, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();
      ctx!.globalCompositeOperation = "source-over";
    }

    function tick(now: number) {
      const delta = Math.min(now - last, 50);
      last = now;
      elapsed += delta;
      const intro = clamp(elapsed / INTRO_MS);
      // Spin quickly while assembling, then settle into a slow rotation.
      phase += (delta / 1000) * (0.2 + 2 * Math.pow(1 - intro, 2));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      dial.value += (dial.target - dial.value) * 0.08;
      for (const bubble of scene.bubbles) {
        bubble.u += (bubble.speed * delta) / 1000;
        if (bubble.u > 1.04) bubble.u = -0.04;
      }
      for (const p of scene.particles) {
        p.y -= (p.speed * p.z * delta) / 1000;
        if (p.y < -0.03) p.y = 1.03;
      }
      const nextTheme =
        document.documentElement.dataset.theme === "light" ? "light" : "dark";
      if (nextTheme !== theme) applyTheme(nextTheme);
      // Full frame rate while assembling; about 30 fps once settled.
      if (intro < 1 || now - lastDraw > 31) {
        lastDraw = now;
        render();
      }
      frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    }

    function applyTheme(next: Theme) {
      theme = next;
      palette = themes[theme];
      sprites = buildSprites(palette);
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
      applyTheme(
        document.documentElement.dataset.theme === "light" ? "light" : "dark",
      );
      if (reduceMotion || !frame) render();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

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
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="helix-canvas" aria-hidden="true" />;
}
