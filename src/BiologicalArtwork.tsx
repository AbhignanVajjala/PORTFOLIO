import { useId } from "react";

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
  dna: { near: 0.008, medium: 0.033, gain: 3.2 },
  vesicles: { near: 0.011, medium: 0.044, gain: 2.8 },
  mitochondrion: { near: 0.014, medium: 0.045, gain: 2.35 },
  protein: { near: 0.012, medium: 0.041, gain: 2.2 },
  "golgi-er": { near: 0.015, medium: 0.05, gain: 2.65 },
  nuclei: { near: 0.016, medium: 0.048, gain: 2.75 },
} satisfies Record<ArtworkKind, { near: number; medium: number; gain: number }>;

/** Original generated artwork. Scientific figures use ResearchFigure separately. */
export function BiologicalArtwork({
  kind,
  priority = false,
}: {
  kind: ArtworkKind;
  priority?: boolean;
}) {
  const filterId = useId();
  const { near, medium, gain } = lighting[kind];
  const widths = kind === "dna" ? [480, 960] : [320, 640];
  const source = {
    src: `/artwork/${kind}-${widths[1]}.webp`,
    srcSet: widths
      .map((width) => `/artwork/${kind}-${width}.webp ${width}w`)
      .join(", "),
    sizes: sizes[kind],
    width: widths[1],
    height: widths[1],
    loading: priority ? "eager" : "lazy",
    decoding: "async",
  } as const;
  return (
    <span className={`bio-illumination bio-${kind}`}>
      <svg className="bio-filter" width="0" height="0" aria-hidden="true">
        <filter
          id={filterId}
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          {/* Green-weighted luminance creates a soft alpha mask from cyan highlights. */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values={`0 0 0 0 0.64
                     0 0 0 0 0.98
                     0 0 0 0 1
                     ${0.2 * gain} ${0.72 * gain} ${0.08 * gain} 0 ${-0.27 * gain}`}
            result="emission"
          />
          <feGaussianBlur in="emission" stdDeviation={near} result="near" />
          <feColorMatrix
            in="emission"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0.82  0 0 0 0 1  0 0 0 0.85 0"
            result="cyan"
          />
          <feGaussianBlur in="cyan" stdDeviation={medium} result="medium" />
          <feBlend in="near" in2="medium" mode="screen" />
        </filter>
      </svg>
      <img
        {...source}
        className={`biological-art art-${kind}`}
        alt={labels[kind]}
        fetchPriority={priority ? "high" : "auto"}
      />
      <img
        {...source}
        className="bio-bloom"
        style={{ filter: `url("#${filterId}")` }}
        alt=""
        aria-hidden="true"
      />
    </span>
  );
}
