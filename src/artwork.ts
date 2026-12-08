function lightArtworkSource(
  name: string,
  widths: [...number[], number],
  height: number,
) {
  const width = widths[widths.length - 1];
  const file = (size: number) => `/artwork/light/${name}-${size}.webp`;
  return {
    src: file(width),
    srcSet: widths.map((size) => `${file(size)} ${size}w`).join(", "),
    width,
    height,
  };
}

// The home prerender uses these same candidates for its first-paint preload.
export const heroArtwork = {
  mobileMedia: "(max-width: 650px)",
  dark: {
    src: "/artwork/hero-bioinformatics-dna-1200.webp",
    srcSet:
      "/artwork/hero-bioinformatics-dna-768.webp 768w, /artwork/hero-bioinformatics-dna-1200.webp 1200w, /artwork/hero-bioinformatics-dna-1672.webp 1672w",
    sizes: "(max-width: 650px) 570px, (max-width: 1200px) 100vw, 84vw",
    width: 1672,
    height: 941,
  },
  lightDesktop: {
    ...lightArtworkSource("hero-dna-desktop", [768, 1200, 1672], 941),
    sizes: "(max-width: 1840px) 76vw, 1400px",
  },
  lightMobile: {
    ...lightArtworkSource("hero-dna-mobile", [384, 768, 1122], 1402),
    sizes: "70vw",
  },
};

export const lightArtwork = {
  flagship: lightArtworkSource(
    "agent-skills-neural",
    [480, 768, 1200, 1672],
    941,
  ),
  vesicles: lightArtworkSource("extracellular-vesicles", [320, 640, 960], 960),
  "golgi-er": lightArtworkSource("golgi", [224, 448], 448),
};
