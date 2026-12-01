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

const intensity = {
  dna: "hero",
  vesicles: "strong",
  mitochondrion: "medium",
  protein: "medium",
  "golgi-er": "medium",
  nuclei: "subtle",
} satisfies Record<ArtworkKind, string>;

/** Original generated artwork. Scientific figures use ResearchFigure separately. */
export function BiologicalArtwork({
  kind,
  priority = false,
}: {
  kind: ArtworkKind;
  priority?: boolean;
}) {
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
    <span
      className={`bio-illumination bio-${kind}`}
      data-intensity={intensity[kind]}
    >
      <img
        {...source}
        className={`biological-art art-${kind}`}
        alt={labels[kind]}
        fetchPriority={priority ? "high" : "auto"}
      />
      <img {...source} className="bio-bloom" alt="" aria-hidden="true" />
    </span>
  );
}
