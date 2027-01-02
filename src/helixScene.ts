// Realtime 3D DNA double helix for the homepage hero. The design (organic
// glass beads, liquid-glass shader, bloom) is based on a Three.js scene
// generated with Gemini for the site owner; adapted here for both themes,
// phones, and rotation driven by HeroHelix. Decorative only: the geometry is
// an idealized helix, not a sequence-specific or simulated model.

import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export type HelixTheme = "dark" | "light";

const SHAPE = {
  helixRadius: 1.28,
  helixPitch: 6.0,
  turns: 2.42,
  backboneBeadSize: 0.2,
  backboneBeadsPerStrand: 220,
  rungCount: 30,
  rungBeadSize: 0.072,
  beadsPerRung: 11,
};

type Palette = {
  top: number;
  bottom: number;
  core: number;
  highlight: number;
  rim: number; // multiplier on the Fresnel rim
  coreAlpha: number;
  bloom: { strength: number; radius: number; threshold: number } | null;
  exposure: number;
};

const PALETTES: Record<HelixTheme, Palette> = {
  // Neon cyan to electric blue on black, with a soft even glow.
  dark: {
    top: 0x62e7ff,
    bottom: 0x3d8dff,
    core: 0x020d24,
    highlight: 0xdbf7ff,
    rim: 1,
    coreAlpha: 0.92,
    // a high threshold: only the glints glow, evenly along the helix
    bloom: { strength: 0.55, radius: 0.5, threshold: 0.7 },
    exposure: 1.05,
  },
  // Deep glass blues that read on the pale page; no glow.
  light: {
    top: 0x2f86d6,
    bottom: 0x0755a0,
    core: 0x0d3f7f,
    highlight: 0xffffff,
    rim: 0.85,
    coreAlpha: 0.95,
    bloom: null,
    exposure: 1,
  },
};

/** Deterministic PRNG, so the helix looks the same on every visit. */
function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A lumpy glass droplet: an icosphere with layered smooth displacement. */
function organicBead(detail: number, amplitude: number) {
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const dir = v.fromBufferAttribute(position, i).normalize();
    const n1 = Math.sin(dir.x * 3.1 + dir.y * 2.4) * Math.cos(dir.z * 2.9);
    const n2 =
      Math.sin(dir.y * 6.3 - dir.z * 5.2) * Math.cos(dir.x * 5.7) * 0.5;
    const n3 = Math.cos((dir.x + dir.z) * 10.4 + dir.y * 8.1) * 0.25;
    dir.multiplyScalar(1 + (n1 + n2 + n3) * amplitude);
    position.setXYZ(i, dir.x, dir.y, dir.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const vertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vColor;

  void main() {
    vLocalPos = position;
    vec4 localPosition = instanceMatrix * vec4(position, 1.0);
    vec3 transformedNormal = normalize(mat3(instanceMatrix) * normal);
    vColor = instanceColor;
    vec4 worldPosition = modelMatrix * localPosition;
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * transformedNormal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uHighlight;
  uniform float uFresnelPower;
  uniform float uRimIntensity;
  uniform float uRidgeIntensity;
  uniform float uSpecularIntensity;
  uniform float uGlossiness;
  uniform float uCoreAlpha;
  uniform float uRidgeFreq;
  uniform vec3 uLightDir1;
  uniform vec3 uLightDir2;
  uniform vec3 uLightDir3;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vColor;

  // Ribbed ridge micro-detail for the organic glass surface
  float ridgePattern(vec3 p) {
    float w1 = sin(p.x * uRidgeFreq + sin(p.y * uRidgeFreq * 0.85) * 1.4);
    float w2 = cos(p.y * uRidgeFreq * 1.15 + sin(p.z * uRidgeFreq * 0.95) * 1.2);
    float w3 = sin((p.x - p.z) * uRidgeFreq * 1.55);
    float combined = w1 * 0.45 + w2 * 0.35 + w3 * 0.20;
    return pow(max(1.0 - abs(combined), 0.0), 2.5);
  }

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 baseN = normalize(vWorldNormal);

    float eps = 0.015;
    float r0 = ridgePattern(vLocalPos);
    float rx = ridgePattern(vLocalPos + vec3(eps, 0.0, 0.0)) - r0;
    float ry = ridgePattern(vLocalPos + vec3(0.0, eps, 0.0)) - r0;
    float rz = ridgePattern(vLocalPos + vec3(0.0, 0.0, eps)) - r0;
    vec3 N = normalize(baseN - vec3(rx, ry, rz) * 0.42);

    // clamp: rounding can push ndotv past 1, and pow() of a negative
    // number is NaN, which the bloom pass smears into a dark frame (flicker)
    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = pow(max(1.0 - ndotv, 0.0), uFresnelPower);
    float sharpRim = pow(max(1.0 - ndotv, 0.0), uFresnelPower * 1.85);

    vec3 H1 = normalize(uLightDir1 + V);
    vec3 H2 = normalize(uLightDir2 + V);
    vec3 H3 = normalize(uLightDir3 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), uGlossiness) * 0.95;
    float spec2 = pow(max(dot(N, H2), 0.0), uGlossiness * 0.75) * 0.55;
    float spec3 = pow(max(dot(N, H3), 0.0), uGlossiness * 1.15) * 0.50;
    float totalSpec = (spec1 + spec2 + spec3) * uSpecularIntensity;

    float diff = max(dot(N, uLightDir1), 0.0) * 0.28 + max(dot(N, uLightDir2), 0.0) * 0.20;

    vec3 col = uCoreColor * (0.85 + diff * 1.25);
    col += vColor * (r0 * uRidgeIntensity * (0.35 + fresnel * 0.90));
    col += vColor * (fresnel * uRimIntensity);
    vec3 highlightTint = mix(vColor, uHighlight, 0.65);
    col += highlightTint * (sharpRim * 0.68 + totalSpec);

    float alpha = mix(uCoreAlpha, 1.0, clamp(fresnel * 1.2 + totalSpec * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

function glassMaterial(options: {
  fresnelPower: number;
  rimIntensity: number;
  ridgeIntensity: number;
  specularIntensity: number;
  glossiness: number;
  ridgeFreq: number;
}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCoreColor: { value: new THREE.Color() },
      uHighlight: { value: new THREE.Color() },
      uFresnelPower: { value: options.fresnelPower },
      uRimIntensity: { value: options.rimIntensity },
      uRidgeIntensity: { value: options.ridgeIntensity },
      uSpecularIntensity: { value: options.specularIntensity },
      uGlossiness: { value: options.glossiness },
      uCoreAlpha: { value: 0.9 },
      uRidgeFreq: { value: options.ridgeFreq },
      uLightDir1: { value: new THREE.Vector3(0.65, 0.55, 0.72).normalize() },
      uLightDir2: { value: new THREE.Vector3(-0.75, -0.25, 0.6).normalize() },
      uLightDir3: { value: new THREE.Vector3(0.15, 0.85, -0.55).normalize() },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: true,
  });
}

export type HelixScene = {
  /** Render with the helix turned to `angle` radians about its axis. */
  render(angle: number): void;
  setTheme(theme: HelixTheme): void;
  resize(): void;
  dispose(): void;
};

export function createHelixScene(
  canvas: HTMLCanvasElement,
  { theme, compact }: { theme: HelixTheme; compact: boolean },
): HelixScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !compact,
    alpha: true,
    powerPreference: compact ? "default" : "high-performance",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0, 0, 0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const rand = seededRandom(4207);
  const bead = organicBead(compact ? 2 : 3, 0.16);
  const backboneMaterial = glassMaterial({
    fresnelPower: 2.15,
    rimIntensity: 1.55,
    ridgeIntensity: 0.52,
    specularIntensity: 0.88,
    glossiness: 46,
    ridgeFreq: 18,
  });
  const rungMaterial = glassMaterial({
    fresnelPower: 2.05,
    rimIntensity: 1.42,
    ridgeIntensity: 0.46,
    specularIntensity: 0.72,
    glossiness: 38,
    ridgeFreq: 24,
  });

  const dna = new THREE.Group();
  scene.add(dna);

  const totalHeight = SHAPE.helixPitch * SHAPE.turns;
  const halfHeight = totalHeight / 2;
  const totalAngle = Math.PI * 2 * SHAPE.turns;
  const strandPoint = (strand: number, t: number, target: THREE.Vector3) => {
    const angle = t * totalAngle + strand * Math.PI;
    return target.set(
      Math.cos(angle) * SHAPE.helixRadius,
      -halfHeight + t * totalHeight,
      Math.sin(angle) * SHAPE.helixRadius,
    );
  };

  const dummy = new THREE.Object3D();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  // Backbones: overlapping lumpy beads along both strands.
  const backbone = new THREE.InstancedMesh(
    bead,
    backboneMaterial,
    SHAPE.backboneBeadsPerStrand * 2,
  );
  const backboneHeights: number[] = [];
  let index = 0;
  for (let strand = 0; strand < 2; strand++) {
    for (let i = 0; i < SHAPE.backboneBeadsPerStrand; i++) {
      const t = i / (SHAPE.backboneBeadsPerStrand - 1);
      strandPoint(strand, t, a);
      const jitter = 0.028;
      dummy.position.set(
        a.x + (rand() - 0.5) * jitter,
        a.y + (rand() - 0.5) * jitter,
        a.z + (rand() - 0.5) * jitter,
      );
      strandPoint(strand, Math.min(1, t + 0.004), b);
      direction.subVectors(b, a).normalize();
      dummy.quaternion.setFromUnitVectors(up, direction);
      dummy.rotateY(rand() * Math.PI * 2);
      dummy.rotateX((rand() - 0.5) * 0.45);
      const pulse = 1 + Math.sin(t * Math.PI * 24 + strand * 1.7) * 0.12;
      const size = SHAPE.backboneBeadSize * pulse * (0.88 + rand() * 0.28);
      dummy.scale.set(
        size * (0.92 + rand() * 0.18),
        size * (1.05 + rand() * 0.2),
        size * (0.92 + rand() * 0.18),
      );
      dummy.updateMatrix();
      backbone.setMatrixAt(index, dummy.matrix);
      backboneHeights.push(t);
      index++;
    }
  }
  dna.add(backbone);

  // Base-pair rungs: chains of smaller beads between the strands.
  const rungs = new THREE.InstancedMesh(
    bead,
    rungMaterial,
    SHAPE.rungCount * SHAPE.beadsPerRung,
  );
  const rungHeights: number[] = [];
  index = 0;
  for (let r = 0; r < SHAPE.rungCount; r++) {
    const t = (r + 0.5) / SHAPE.rungCount;
    strandPoint(0, t, a);
    strandPoint(1, t, b);
    direction.subVectors(b, a).normalize();
    for (let k = 0; k < SHAPE.beadsPerRung; k++) {
      const u = (k + 0.5) / SHAPE.beadsPerRung;
      const point = new THREE.Vector3().lerpVectors(a, b, 0.08 + u * 0.84);
      const wobble = 0.018;
      dummy.position.set(
        point.x + (rand() - 0.5) * wobble,
        point.y + (rand() - 0.5) * wobble,
        point.z + (rand() - 0.5) * wobble,
      );
      dummy.quaternion.setFromUnitVectors(up, direction);
      dummy.rotateY(rand() * Math.PI * 2);
      const pinch = 1 - Math.sin(u * Math.PI) * 0.18;
      const size = SHAPE.rungBeadSize * pinch * (0.86 + rand() * 0.3);
      dummy.scale.set(
        size * (0.95 + rand() * 0.15),
        size * (1.28 + rand() * 0.22),
        size * (0.95 + rand() * 0.15),
      );
      dummy.updateMatrix();
      rungs.setMatrixAt(index, dummy.matrix);
      rungHeights.push(t);
      index++;
    }
  }
  dna.add(rungs);

  const colour = new THREE.Color();
  const top = new THREE.Color();
  const bottom = new THREE.Color();
  const paint = (mesh: THREE.InstancedMesh, heights: number[]) => {
    heights.forEach((t, i) => {
      colour.copy(bottom).lerp(top, Math.pow(t, 0.92));
      mesh.setColorAt(i, colour);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  let angle = 0;

  const setTheme = (next: HelixTheme) => {
    const palette = PALETTES[next];
    top.set(palette.top);
    bottom.set(palette.bottom);
    paint(backbone, backboneHeights);
    paint(rungs, rungHeights);
    for (const material of [backboneMaterial, rungMaterial]) {
      material.uniforms.uCoreColor.value.set(palette.core);
      material.uniforms.uHighlight.value.set(palette.highlight);
      material.uniforms.uCoreAlpha.value = palette.coreAlpha;
    }
    backboneMaterial.uniforms.uRimIntensity.value = 1.55 * palette.rim;
    rungMaterial.uniforms.uRimIntensity.value = 1.42 * palette.rim;
    bloom.enabled = palette.bloom !== null;
    if (palette.bloom) {
      bloom.strength = palette.bloom.strength;
      bloom.radius = palette.bloom.radius;
      bloom.threshold = palette.bloom.threshold;
    }
    renderer.toneMappingExposure = palette.exposure;
    // Dark: an opaque black canvas that the page screen-blends away, so the
    // glow spreads freely. Light: a transparent canvas without glow.
    renderer.setClearColor(0x000000, next === "dark" ? 1 : 0);
  };

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      compact ? 1.5 : 2,
    );
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Fit the whole helix: its height, and its width on narrow boxes.
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const forHeight = totalHeight / 0.9 / (2 * Math.tan(vFov / 2));
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const diameter = (SHAPE.helixRadius + SHAPE.backboneBeadSize * 1.4) * 2.35;
    const forWidth = diameter / 0.84 / (2 * Math.tan(hFov / 2));
    camera.position.set(0, 0, Math.max(forHeight, forWidth));
    camera.lookAt(0, 0, 0);
  };

  setTheme(theme);
  resize();

  return {
    render(next) {
      angle = next;
      dna.rotation.y = angle;
      composer.render();
    },
    setTheme(next) {
      setTheme(next);
      composer.render();
    },
    resize() {
      resize();
      composer.render();
    },
    dispose() {
      bead.dispose();
      backboneMaterial.dispose();
      rungMaterial.dispose();
      backbone.dispose();
      rungs.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
