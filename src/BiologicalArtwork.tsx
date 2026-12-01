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

/** Original generated artwork. Scientific figures use ResearchFigure separately. */
export function BiologicalArtwork({
  kind,
  className = "",
  priority = false,
}: {
  kind: ArtworkKind;
  className?: string;
  priority?: boolean;
}) {
  const widths = kind === "dna" ? [480, 960] : [320, 640];
  return (
    <img
      className={`biological-art art-${kind} ${className}`}
      src={`/artwork/${kind}-${widths[1]}.webp`}
      srcSet={widths
        .map((width) => `/artwork/${kind}-${width}.webp ${width}w`)
        .join(", ")}
      sizes={sizes[kind]}
      width={widths[1]}
      height={widths[1]}
      alt={labels[kind]}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
