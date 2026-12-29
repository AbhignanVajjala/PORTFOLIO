import { useEffect, useRef } from "react";

// A right-handed, B-DNA-like double helix rendered in 3D on a canvas. Each
// backbone is a tube built from many shaded atoms and each base pair is a
// chain of beads, in the spirit of a space-filling model. It assembles on
// load, rotates slowly, follows the active theme and honors reduced motion.
// Decorative only: it is not a sequence-specific or simulated structure.

const PAIRS = 44;
const PAIRS_PER_TURN = 10.5;
const GROOVE = Math.PI * 0.76; // strand offset that opens major and minor grooves
const INTRO_MS = 2200;
const LEVELS = 9;
const BUCKETS = 160;
const SEQUENCE = "ATGCGTACCTGATCGGATCCATGCAAGCTTGCGTACGATCGTAC";
const COMPLEMENT: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

type RGB = readonly [number, number, number];
type Theme = "dark" | "light";

const themes = {
  dark: {
    // cyan, azure, deep blue, pale silver: the mix of the original artwork
    atoms: [
      [70, 206, 250],
      [44, 120, 232],
      [30, 76, 186],
      [168, 196, 220],
    ] as RGB[],
    shadow: [3, 10, 28] as RGB,
    tube: [
      [5, 18, 44],
      [24, 78, 150],
    ] as RGB[],
    fog: [0.38, 0.86],
    bloom: 0.2,
    aura: "0 96 220",
    particle: "140 220 255",
    wave: "56 160 240",
    molecule: "120 200 255",
    spark: "210 248 255",
  },
  light: {
    atoms: [
      [74, 182, 238],
      [40, 128, 214],
      [26, 90, 184],
      [206, 232, 248],
    ] as RGB[],
    shadow: [9, 40, 86] as RGB,
    tube: [
      [150, 190, 226],
      [40, 112, 190],
    ] as RGB[],
    fog: [0.34, 0.9],
    bloom: 0,
    aura: "110 176 236",
    particle: "34 104 172",
    wave: "40 128 206",
    molecule: "40 120 200",
    spark: "60 150 230",
  },
} as const;

type Palette = (typeof themes)[Theme];

// Base pair halves use the silver and cyan atoms for A/T and blue for G/C.
const baseColor: Record<string, number> = { A: 3, T: 0, G: 1, C: 0 };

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

const CELL = 40;

/**
 * Every shaded atom sprite (specular highlight, body color, darker rim) in one
 * atlas: a column per lighting level, a row per atom color. Drawing from a
 * single source image lets the browser batch thousands of atoms per frame.
 */
function atomAtlas(colors: readonly RGB[], shadow: RGB) {
  const atlas = document.createElement("canvas");
  atlas.width = CELL * LEVELS;
  atlas.height = CELL * colors.length;
  const ctx = atlas.getContext("2d")!;
  const r = CELL / 2;
  colors.forEach((color, row) => {
    for (let level = 0; level < LEVELS; level++) {
      const x = level * CELL;
      const y = row * CELL;
      const light = 0.16 + (0.84 * level) / (LEVELS - 1);
      const body = mix(shadow, color, light);
      const highlight = mix(body, [255, 255, 255], 0.14 + 0.3 * light);
      const rim = mix(shadow, body, 0.42);
      const gradient = ctx.createRadialGradient(
        x + r * 0.68,
        y + r * 0.64,
        r * 0.04,
        x + r,
        y + r,
        r - 0.5,
      );
      gradient.addColorStop(0, css(highlight));
      gradient.addColorStop(0.36, css(body));
      gradient.addColorStop(0.88, css(rim));
      gradient.addColorStop(1, css(rim, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + r, y + r, r - 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return atlas;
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

/** Deterministic pseudo-random numbers, so the molecule looks the same on every load. */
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

type Quality = { slicesPerPair: number; ring: number; rungBeads: number };

/** Static atom layout in tube coordinates. Only the 3D pose changes per frame. */
function buildModel({ slicesPerPair, ring, rungBeads }: Quality) {
  const next = random(73);
  const slices = (PAIRS - 1) * slicesPerPair + 1;
  const count = slices * ring;
  const strands = [0, 1].map(() => {
    const phi = new Float32Array(count);
    const lift = new Float32Array(count);
    const size = new Float32Array(count);
    const color = new Uint8Array(count);
    for (let k = 0; k < slices; k++) {
      // Stagger each ring so atoms pack like a granular surface, not a grid.
      const twist = k * 2.399963;
      for (let j = 0; j < ring; j++) {
        const i = k * ring + j;
        phi[i] = twist + (Math.PI * 2 * j) / ring + (next() - 0.5) * 0.5;
        lift[i] = 0.9 + next() * 0.16;
        size[i] = 0.82 + next() * 0.36;
        const pick = next();
        color[i] = pick < 0.34 ? 0 : pick < 0.7 ? 1 : pick < 0.84 ? 2 : 3;
      }
    }
    return { phi, lift, size, color };
  });
  const rung = Array.from({ length: PAIRS * rungBeads }, () => ({
    size: 0.85 + next() * 0.3,
    wobble: (next() - 0.5) * 0.5,
  }));
  // Two small protein-like clusters bound to the outside of the backbone.
  const clusters = [
    { strand: 0, slice: 14.3 },
    { strand: 1, slice: 31.6 },
  ].map(({ strand, slice }) => ({
    strand,
    slice,
    atoms: Array.from({ length: 46 }, () => {
      const a = next() * Math.PI * 2;
      const b = Math.acos(2 * next() - 1);
      const d = Math.cbrt(next());
      return {
        // offsets along the radial, binormal and tangent directions
        r: Math.sin(b) * Math.cos(a) * d,
        b: Math.sin(b) * Math.sin(a) * d,
        t: Math.cos(b) * d,
        size: 0.8 + next() * 0.45,
        color: next() < 0.65 ? 2 : 1,
      };
    }),
  }));
  const particles = Array.from({ length: 70 }, () => ({
    x: next(),
    y: next(),
    z: 0.25 + next() * 0.75,
    speed: 0.004 + next() * 0.01,
    twinkle: next() * Math.PI * 2,
  }));
  return {
    slices,
    ring,
    rungBeads,
    slicesPerPair,
    strands,
    rung,
    clusters,
    particles,
  };
}

const molecules = [
  { x: 0.5, y: 0.17, scale: 1, spin: 0.3 },
  { x: 0.9, y: 0.66, scale: 0.8, spin: -0.5 },
  { x: 0.36, y: 0.6, scale: 0.7, spin: 1.2 },
];
const moleculeNodes = [
  [0, 0],
  [1, -0.6],
  [2, 0],
  [2, 1.15],
  [1, 1.75],
  [0, 1.15],
  [3, -0.6],
  [-1, -0.6],
  [1, 2.95],
] as const;
const moleculeBonds = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],
  [2, 6],
  [0, 7],
  [4, 8],
] as const;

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
    let model = buildModel(quality());
    let phase = 0.6;
    let elapsed = reduceMotion ? INTRO_MS : 0;
    let last = performance.now();
    let lastDraw = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const dial = { value: 0, target: 0 };

    // Draw list, bucket-sorted by depth each frame.
    let capacity = 0;
    let kind = new Uint8Array(0);
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let qx = new Float32Array(0);
    let qy = new Float32Array(0);
    let size = new Float32Array(0);
    let alpha = new Float32Array(0);
    let sprite = new Uint16Array(0);
    let bucket = new Uint16Array(0);
    let order = new Uint32Array(0);
    const counts = new Uint32Array(BUCKETS + 1);
    let items = 0;

    function quality(): Quality {
      const small = window.innerWidth < 700;
      const lowPower = (navigator.hardwareConcurrency || 4) < 8;
      if (small) return { slicesPerPair: 6, ring: 8, rungBeads: 13 };
      if (lowPower) return { slicesPerPair: 7, ring: 9, rungBeads: 15 };
      return { slicesPerPair: 9, ring: 12, rungBeads: 18 };
    }

    function ensureCapacity() {
      const needed =
        model.slices * model.ring * 2 +
        model.slices * 2 +
        PAIRS * model.rungBeads +
        model.clusters.length * 60 +
        64;
      if (needed <= capacity) return;
      capacity = needed;
      kind = new Uint8Array(capacity);
      px = new Float32Array(capacity);
      py = new Float32Array(capacity);
      qx = new Float32Array(capacity);
      qy = new Float32Array(capacity);
      size = new Float32Array(capacity);
      alpha = new Float32Array(capacity);
      sprite = new Uint16Array(capacity);
      bucket = new Uint16Array(capacity);
      order = new Uint32Array(capacity);
    }

    function buildSprites(next: Palette) {
      return {
        atoms: atomAtlas(next.atoms, next.shadow),
        tube: Array.from({ length: 12 }, (_, i) =>
          css(mix(next.tube[0], next.tube[1], i / 11)),
        ),
        spark: glowSprite(next.spark),
      };
    }

    function resize() {
      const box = canvas!.getBoundingClientRect();
      width = box.width;
      height = box.height;
      ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2);
      canvas!.width = Math.max(1, Math.round(width * ratio));
      canvas!.height = Math.max(1, Math.round(height * ratio));
      bloomSmall.width = Math.max(1, Math.round(canvas!.width / 6));
      bloomSmall.height = Math.max(1, Math.round(canvas!.height / 6));
      bloomWide.width = Math.max(1, Math.round(canvas!.width / 16));
      bloomWide.height = Math.max(1, Math.round(canvas!.height / 16));
      const nextModel = buildModel(quality());
      if (nextModel.slices * nextModel.ring !== model.slices * model.ring)
        model = nextModel;
      ensureCapacity();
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

      const wide = width / height > 1.45;
      const angle = wide ? -0.46 : -0.74;
      const cx = width * (wide ? 0.6 : 0.66);
      const cy = height * 0.52;
      const length = Math.hypot(width, height) * (wide ? 1.04 : 1.14);
      const radius = Math.min(height * 0.17, wide ? 150 : 124, width * 0.2);
      const tube = radius * 0.19;
      const atomRadius =
        tube * (model.ring >= 12 ? 0.38 : model.ring >= 9 ? 0.42 : 0.48);
      const focal = 1100;
      const maxDepth = radius + tube + radius * 0.6;

      // View rotation: pointer yaw and pitch, then the in-plane tilt.
      const yaw = pointer.x * 0.3;
      const pitch = pointer.y * 0.16;
      const cy0 = Math.cos(yaw);
      const sy0 = Math.sin(yaw);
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
        const x1 = x0 * cy0 + z0 * sy0;
        const z1 = -x0 * sy0 + z0 * cy0;
        const y2 = y0 * cp - z1 * sp;
        const z2 = y0 * sp + z1 * cp;
        m[col] = x1 * ca - y2 * sa;
        m[3 + col] = x1 * sa + y2 * ca;
        m[6 + col] = z2;
      });
      // Light from the upper left, toward the viewer.
      const lx = -0.42;
      const ly = -0.56;
      const lz = 0.71;

      const dTheta = (-2 * Math.PI) / PAIRS_PER_TURN;
      const step = length / (PAIRS - 1);
      const frameData = new Float32Array(12);

      /** Center, radial, binormal and tangent vectors of a strand, in view space. */
      function frameAt(s: number, offset: number, out: Float32Array) {
        const u = s / (PAIRS - 1);
        const theta = dTheta * s + phase + dial.value + offset;
        const c = Math.cos(theta);
        const n = Math.sin(theta);
        const bend = Math.sin(u * Math.PI * 1.25 + time * 0.3) * radius * 0.18;
        const x = (u - 0.5) * length;
        const y = radius * c + bend;
        const z = radius * n;
        let tx = step;
        let ty = -radius * n * dTheta;
        let tz = radius * c * dTheta;
        const tl = Math.hypot(tx, ty, tz);
        tx /= tl;
        ty /= tl;
        tz /= tl;
        const bx = ty * n - tz * c;
        const by = -tx * n;
        const bz = tx * c;
        const vectors = [x, y, z, 0, c, n, bx, by, bz, tx, ty, tz];
        for (let v = 0; v < 4; v++) {
          const a = vectors[v * 3];
          const b = vectors[v * 3 + 1];
          const d = vectors[v * 3 + 2];
          out[v * 3] = m[0] * a + m[1] * b + m[2] * d;
          out[v * 3 + 1] = m[3] * a + m[4] * b + m[5] * d;
          out[v * 3 + 2] = m[6] * a + m[7] * b + m[8] * d;
        }
        return out;
      }

      items = 0;
      const fogLow = palette.fog[0];
      const fogRange = palette.fog[1] - palette.fog[0];
      const push = (
        type: number,
        x: number,
        y: number,
        z: number,
        s: number,
        a: number,
        index: number,
        x2 = 0,
        y2 = 0,
      ) => {
        const i = items++;
        kind[i] = type;
        px[i] = x;
        py[i] = y;
        qx[i] = x2;
        qy[i] = y2;
        size[i] = s;
        alpha[i] = a;
        sprite[i] = index;
        bucket[i] = clamp(
          Math.floor(((z / maxDepth + 1) / 2) * BUCKETS),
          0,
          BUCKETS - 1,
        );
      };
      const shade = (nx: number, ny: number, nz: number) =>
        clamp(0.2 + 0.8 * Math.max(0, nx * lx + ny * ly + nz * lz));

      const margin = radius * 1.6;
      const centers = [
        new Float32Array(model.slices * 3),
        new Float32Array(model.slices * 3),
      ];

      for (let st = 0; st < 2; st++) {
        const offset = st ? GROOVE : 0;
        const atoms = model.strands[st];
        const store = centers[st];
        let prevX = 0;
        let prevY = 0;
        let prevOk = false;
        for (let k = 0; k < model.slices; k++) {
          const s = k / model.slicesPerPair;
          const u = s / (PAIRS - 1);
          const shown = clamp((front - u) / 0.05);
          const f = frameAt(s, offset, frameData);
          const scale = focal / (focal - f[2]);
          const sx = cx + f[0] * scale;
          const sy = cy + f[1] * scale;
          store[k * 3] = sx;
          store[k * 3 + 1] = sy;
          store[k * 3 + 2] = f[2];
          const onScreen =
            sx > -margin &&
            sx < width + margin &&
            sy > -margin &&
            sy < height + margin;
          if (!shown || !onScreen) {
            prevOk = false;
            continue;
          }
          const depth = clamp((f[2] / (radius + tube) + 1) / 2);
          const fog = fogLow + fogRange * depth;
          // Solid core so the tube reads as one continuous strand.
          if (prevOk)
            push(
              1,
              prevX,
              prevY,
              f[2] - tube * 0.2,
              tube * 1.7 * scale,
              fog * shown,
              Math.round(depth * 11),
              sx,
              sy,
            );
          prevX = sx;
          prevY = sy;
          prevOk = true;
          for (let j = 0; j < model.ring; j++) {
            const i = k * model.ring + j;
            const c = Math.cos(atoms.phi[i]);
            const n = Math.sin(atoms.phi[i]);
            const nx = c * f[3] + n * f[6];
            const ny = c * f[4] + n * f[7];
            const nz = c * f[5] + n * f[8];
            if (nz < -0.12) continue; // hidden behind the core and front atoms
            const lift = tube * atoms.lift[i];
            const ax = f[0] + nx * lift;
            const ay = f[1] + ny * lift;
            const az = f[2] + nz * lift;
            const as = focal / (focal - az);
            const level = Math.round(shade(nx, ny, nz) * (LEVELS - 1));
            push(
              0,
              cx + ax * as,
              cy + ay * as,
              az,
              atomRadius * 2 * atoms.size[i] * as * (0.35 + 0.65 * shown),
              fog * shown,
              atoms.color[i] * LEVELS + level,
            );
          }
        }
      }

      // Base pairs: bead chains that zip from both strands toward the middle.
      for (let p = 0; p < PAIRS; p++) {
        const u = p / (PAIRS - 1);
        const zip = clamp((front - 0.08 - u) / 0.12);
        if (!zip) continue;
        const k = p * model.slicesPerPair;
        const ax = centers[0][k * 3];
        const ay = centers[0][k * 3 + 1];
        const az = centers[0][k * 3 + 2];
        const bx = centers[1][k * 3];
        const by = centers[1][k * 3 + 1];
        const bz = centers[1][k * 3 + 2];
        if (
          Math.max(ax, bx) < -margin ||
          Math.min(ax, bx) > width + margin ||
          Math.max(ay, by) < -margin ||
          Math.min(ay, by) > height + margin
        )
          continue;
        const letter = SEQUENCE[p % SEQUENCE.length];
        const halves = [baseColor[letter], baseColor[COMPLEMENT[letter]]];
        const beads = model.rungBeads;
        for (let b = 0; b < beads; b++) {
          const t = 0.1 + (0.8 * b) / (beads - 1);
          const reach = t < 0.5 ? t / 0.5 : (1 - t) / 0.5;
          if (1 - reach > zip) continue;
          const bead = model.rung[p * beads + b];
          const x = ax + (bx - ax) * t;
          const y = ay + (by - ay) * t + bead.wobble * tube * 0.25;
          const z = az + (bz - az) * t;
          const depth = clamp((z / (radius + tube) + 1) / 2);
          const level = Math.round((0.5 + 0.35 * depth) * (LEVELS - 1));
          push(
            0,
            x,
            y,
            z - tube * 0.5,
            tube * 0.78 * bead.size * (focal / (focal - z)),
            fogLow + fogRange * depth,
            halves[t < 0.5 ? 0 : 1] * LEVELS + level,
          );
        }
      }

      // Protein-like clusters bound to the backbone.
      for (const cluster of model.clusters) {
        const u = cluster.slice / (PAIRS - 1);
        const shown = clamp((front - u) / 0.08);
        if (!shown) continue;
        const f = frameAt(
          cluster.slice,
          cluster.strand ? GROOVE : 0,
          frameData,
        );
        const reach = radius * 0.3;
        const ox = f[0] + f[3] * (tube + reach * 0.7);
        const oy = f[1] + f[4] * (tube + reach * 0.7);
        const oz = f[2] + f[5] * (tube + reach * 0.7);
        for (const atom of cluster.atoms) {
          const nx = f[3] * atom.r + f[6] * atom.b + f[9] * atom.t;
          const ny = f[4] * atom.r + f[7] * atom.b + f[10] * atom.t;
          const nz = f[5] * atom.r + f[8] * atom.b + f[11] * atom.t;
          const x = ox + nx * reach;
          const y = oy + ny * reach;
          const z = oz + nz * reach;
          const scale = focal / (focal - z);
          const depth = clamp((z / maxDepth + 1) / 2);
          const level = Math.round(shade(nx, ny, nz) * (LEVELS - 1));
          push(
            0,
            cx + x * scale,
            cy + y * scale,
            z,
            atomRadius * 2.1 * atom.size * scale * shown,
            (fogLow + fogRange * depth) * shown,
            atom.color * LEVELS + level,
          );
        }
      }

      // Counting sort by depth bucket, then draw back to front.
      counts.fill(0);
      for (let i = 0; i < items; i++) counts[bucket[i] + 1]++;
      for (let b = 1; b <= BUCKETS; b++) counts[b] += counts[b - 1];
      for (let i = 0; i < items; i++) order[counts[bucket[i]]++] = i;
      ctx!.lineCap = "round";
      const atlas = sprites.atoms;
      // Fog follows depth, so in depth order the quantized alpha rarely
      // changes; skipping redundant state changes keeps thousands of draws cheap.
      let currentAlpha = -1;
      let currentStroke = -1;
      for (let o = 0; o < items; o++) {
        const i = order[o];
        const a = Math.round(alpha[i] * 32) / 32;
        if (a !== currentAlpha) {
          ctx!.globalAlpha = a;
          currentAlpha = a;
        }
        if (kind[i] === 1) {
          if (sprite[i] !== currentStroke) {
            ctx!.strokeStyle = sprites.tube[sprite[i]];
            currentStroke = sprite[i];
          }
          ctx!.lineWidth = size[i];
          ctx!.beginPath();
          ctx!.moveTo(px[i], py[i]);
          ctx!.lineTo(qx[i], qy[i]);
          ctx!.stroke();
        } else {
          const index = sprite[i];
          const s = size[i];
          ctx!.drawImage(
            atlas,
            (index % LEVELS) * CELL,
            ((index / LEVELS) | 0) * CELL,
            CELL,
            CELL,
            px[i] - s / 2,
            py[i] - s / 2,
            s,
            s,
          );
        }
      }
      ctx!.globalAlpha = 1;

      // The assembly front: a soft spark that travels along the axis once.
      if (front > -0.05 && front < 1.08) {
        const fade = clamp((1.08 - front) / 0.25);
        ctx!.globalCompositeOperation = palette.bloom
          ? "lighter"
          : "source-over";
        for (const offset of [0, GROOVE]) {
          const f = frameAt(clamp(front) * (PAIRS - 1), offset, frameData);
          const scale = focal / (focal - f[2]);
          const s = radius * 0.9 * scale;
          ctx!.globalAlpha = (palette.bloom ? 0.8 : 0.4) * fade;
          ctx!.drawImage(
            sprites.spark,
            cx + f[0] * scale - s / 2,
            cy + f[1] * scale - s / 2,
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

      ctx!.fillStyle = `rgb(${palette.particle})`;
      for (const p of model.particles) {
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

      // Faint ball-and-stick molecules drifting in the field.
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = `rgb(${palette.molecule})`;
      ctx!.fillStyle = `rgb(${palette.molecule})`;
      molecules.forEach((molecule, index) => {
        const unit = Math.min(width, height) * 0.03 * molecule.scale;
        const spin = molecule.spin + time * 0.05 * (index % 2 ? -1 : 1);
        const ox = molecule.x * width + Math.sin(time * 0.2 + index) * 6;
        const oy = molecule.y * height + Math.cos(time * 0.17 + index) * 6;
        const points = moleculeNodes.map(([x, y]) => [
          ox + (x * Math.cos(spin) - y * Math.sin(spin)) * unit,
          oy + (x * Math.sin(spin) + y * Math.cos(spin)) * unit,
        ]);
        ctx!.globalAlpha = 0.2 * arrive;
        ctx!.beginPath();
        for (const [a, b] of moleculeBonds) {
          ctx!.moveTo(points[a][0], points[a][1]);
          ctx!.lineTo(points[b][0], points[b][1]);
        }
        ctx!.stroke();
        ctx!.globalAlpha = 0.32 * arrive;
        points.forEach(([x, y], node) => {
          ctx!.beginPath();
          ctx!.arc(x, y, unit * (node === 2 ? 0.32 : 0.2), 0, Math.PI * 2);
          ctx!.fill();
        });
      });

      // A dotted wave surface along the lower edge.
      ctx!.fillStyle = `rgb(${palette.wave})`;
      const rows = 16;
      const columns = Math.round(width / 9);
      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1);
        const base = height * (0.74 + depth * 0.24);
        const amplitude = height * (0.035 + depth * 0.03);
        for (let c = 0; c < columns; c++) {
          const x = (c / (columns - 1)) * width;
          const reach = clamp((x / width - 0.18) / 0.5);
          if (!reach) continue;
          const y =
            base +
            Math.sin(c * 0.11 + r * 0.45 + time * 0.35) * amplitude +
            Math.sin(c * 0.037 - time * 0.2) * amplitude * 0.8;
          ctx!.globalAlpha = (0.08 + 0.2 * depth) * reach * arrive;
          const dot = 0.8 + depth * 1.1;
          ctx!.fillRect(x, y, dot, dot);
        }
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
      for (const p of model.particles) {
        p.y -= (p.speed * p.z * delta) / 1000;
        if (p.y < -0.03) p.y = 1.03;
      }
      const nextTheme =
        document.documentElement.dataset.theme === "light" ? "light" : "dark";
      if (nextTheme !== theme) applyTheme(nextTheme);
      // Full frame rate while assembling; about 24 fps once settled.
      if (intro < 1 || now - lastDraw > 40) {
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
