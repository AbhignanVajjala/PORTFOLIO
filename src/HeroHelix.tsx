// The homepage hero DNA: a Gemini-generated artwork prepared by
// scripts/prepare_helix.py, one variant per theme. CSS shows the variant for
// the active theme, places it on the right of the hero, animates its arrival,
// a slow 3D sway and (in dark mode) a pulse of light travelling up the
// strands. Decorative only: not a sequence-specific or simulated structure.

const SIZES = "(max-width: 650px) 60vw, (max-width: 1100px) 40vw, 36vw";

function source(theme: "dark" | "light") {
  const base = `/artwork/helix/${theme}`;
  return {
    src: `${base}-704.webp`,
    srcSet: `${base}-480.webp 480w, ${base}-704.webp 704w`,
    sizes: SIZES,
    width: 704,
    height: 1408,
    alt: "",
    decoding: "async" as const,
  };
}

export function HeroHelix() {
  return (
    <div className="hero-helix" aria-hidden="true">
      <div className="hero-helix-art hero-helix-dark">
        <img {...source("dark")} fetchPriority="high" />
        <img className="hero-helix-shine" {...source("dark")} />
      </div>
      <div className="hero-helix-art hero-helix-light">
        <img {...source("light")} loading="lazy" />
      </div>
    </div>
  );
}
