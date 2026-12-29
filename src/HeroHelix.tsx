// The homepage hero DNA: an original, pre-rendered portrait artwork (see
// scripts/render_helix.py), one variant per theme. CSS shows the variant for
// the active theme, places it on the right of the hero and animates its
// arrival. Decorative only: not a sequence-specific or simulated structure.

const SIZES = "(max-width: 650px) 70vw, (max-width: 1100px) 40vw, 36vw";

function variant(theme: "dark" | "light") {
  const base = `/artwork/helix/${theme}`;
  return {
    src: `${base}-1000.webp`,
    srcSet: `${base}-640.webp 640w, ${base}-1000.webp 1000w`,
  };
}

export function HeroHelix() {
  return (
    <div className="hero-helix" aria-hidden="true">
      <img
        className="hero-helix-dark"
        {...variant("dark")}
        sizes={SIZES}
        width={1000}
        height={2000}
        alt=""
        decoding="async"
        fetchPriority="high"
      />
      <img
        className="hero-helix-light"
        {...variant("light")}
        sizes={SIZES}
        width={1000}
        height={2000}
        alt=""
        decoding="async"
        loading="lazy"
      />
    </div>
  );
}
