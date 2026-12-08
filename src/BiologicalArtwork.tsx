import { useId } from "react";
import { lightArtwork } from "./artwork";

export type ArtworkKind =
  "dna" | "mitochondrion" | "vesicles" | "protein" | "golgi-er" | "nuclei";

const labels: Record<ArtworkKind, string> = {
  dna: "Illustrative DNA double helix",
  mitochondrion:
    "Illustrative mitochondrion with internal cristae; general cellular metabolism, not bacterial anatomy",
  vesicles:
    "Illustrative extracellular vesicles with textured membranes; not observed research specimens",
  protein:
    "Illustrative folded protein ribbon; not a specific predicted or validated structure",
  "golgi-er": "Illustrative Golgi cisternae and endoplasmic reticulum",
  nuclei: "Artistic fluorescent nuclei; not experimental microscopy",
};

const sizes: Record<ArtworkKind, string> = {
  dna: "(max-width: 600px) 85vw, (max-width: 850px) 360px, (min-width: 1440px) 560px, 46vw",
  vesicles: "(max-width: 600px) 220px, 340px",
  mitochondrion: "(max-width: 600px) 130px, 220px",
  protein: "(max-width: 600px) 170px, 210px",
  "golgi-er": "(max-width: 600px) 130px, 170px",
  nuclei: "(max-width: 600px) 110px, 160px",
};

const lighting = {
  dna: { near: 0.0075, medium: 0.038, gain: 3.55 },
  vesicles: { near: 0.014, medium: 0.05, gain: 3.1 },
  mitochondrion: { near: 0.014, medium: 0.05, gain: 2.65 },
  protein: { near: 0.012, medium: 0.044, gain: 2.5 },
  "golgi-er": { near: 0.016, medium: 0.06, gain: 2.85 },
  nuclei: { near: 0.014, medium: 0.055, gain: 2.95 },
} satisfies Record<ArtworkKind, { near: number; medium: number; gain: number }>;

/** Original generated artwork. Scientific figures use ResearchFigure separately. */
export function BiologicalArtwork({
  kind,
  priority = false,
  displaySizes = sizes[kind],
}: {
  kind: ArtworkKind;
  priority?: boolean;
  displaySizes?: string;
}) {
  const filterId = useId();
  const { near, medium, gain } = lighting[kind];
  const light =
    kind === "vesicles" || kind === "golgi-er" ? lightArtwork[kind] : undefined;
  const darkLayer = light ? "dark" : undefined;
  const widths = kind === "dna" ? [480, 960] : [320, 640];
  const source = {
    src: `/artwork/${kind}-${widths[1]}.webp`,
    srcSet: widths
      .map((width) => `/artwork/${kind}-${width}.webp ${width}w`)
      .join(", "),
    sizes: displaySizes,
    width: widths[1],
    height: widths[1],
    loading: priority && !light ? "eager" : "lazy",
    decoding: "async",
  } as const;
  return (
    <span
      className={`bio-illumination bio-${kind}`}
      data-light-artwork={light ? "" : undefined}
    >
      <svg
        className="bio-filter"
        width="0"
        height="0"
        aria-hidden="true"
        data-artwork-theme={darkLayer}
      >
        <filter
          id={filterId}
          x="-35%"
          y="-35%"
          width="170%"
          height="170%"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          {/* Green-weighted luminance creates a soft alpha mask from cyan highlights. */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values={`0 0 0 0 0.78
                     0 0 0 0 0.99
                     0 0 0 0 1
                     ${0.2 * gain} ${0.72 * gain} ${0.08 * gain} 0 ${-0.27 * gain}`}
            result="emission"
          />
          <feGaussianBlur in="emission" stdDeviation={near} result="near" />
          {kind === "dna" && (
            <feComponentTransfer in="near" result="dna-near">
              <feFuncA type="linear" slope={0.67} />
            </feComponentTransfer>
          )}
          <feColorMatrix
            in="emission"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0.82  0 0 0 0 1  0 0 0 0.85 0"
            result="cyan"
          />
          <feGaussianBlur in="cyan" stdDeviation={medium} result="medium" />
          {/* A wider, blue-only diffusion pass stays beneath the two cyan halos. */}
          <feColorMatrix
            in="medium"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0.47  0 0 0 0 1  0 0 0 0.8 0"
            result="blue"
          />
          <feGaussianBlur in="blue" stdDeviation={medium * 1.8} result="wide" />
          <feBlend in="medium" in2="wide" mode="screen" result="halo" />
          <feBlend
            in={kind === "dna" ? "dna-near" : "near"}
            in2="halo"
            mode="screen"
          />
        </filter>
      </svg>
      <img
        {...source}
        className={`biological-art art-${kind}`}
        data-artwork-theme={darkLayer}
        alt={labels[kind]}
        fetchPriority={priority ? "high" : "auto"}
      />
      <img
        {...source}
        className="bio-bloom"
        data-artwork-theme={darkLayer}
        style={{ filter: `url("#${filterId}")` }}
        alt=""
        aria-hidden="true"
      />
      {light && (
        <img
          {...light}
          className={`biological-art art-${kind}`}
          data-artwork-theme="light"
          sizes={displaySizes}
          loading="lazy"
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          alt={
            kind === "vesicles"
              ? "Conceptual illustration of an extracellular vesicle in cross-section"
              : "Conceptual illustration of the Golgi apparatus"
          }
        />
      )}
    </span>
  );
}
