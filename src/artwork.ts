function artworkSource(
  path: string,
  widths: [...number[], number],
  height: number,
) {
  const width = widths[widths.length - 1];
  const file = (size: number) => `/artwork/${path}-${size}.webp`;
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
    ...artworkSource("dark/hero-dna-refined", [768, 1200, 1672], 941),
    sizes: "(max-width: 650px) 100vw, (max-width: 833px) 600px, (max-width: 1875px) 72vw, 1350px",
  },
  lightDesktop: {
    ...artworkSource("light/hero-dna-desktop", [768, 1200, 1672], 941),
    sizes: "(max-width: 1840px) 76vw, 1400px",
  },
  lightMobile: {
    ...artworkSource("light/hero-dna-mobile", [384, 768, 1122], 1402),
    sizes: "70vw",
  },
};

export const darkFlagshipArtwork = artworkSource(
  "dark/agent-skills-refined",
  [480, 768, 1200, 1672],
  941,
);

export const lightArtwork = {
  flagship: artworkSource(
    "light/agent-skills-neural",
    [480, 768, 1200, 1672],
    941,
  ),
  vesicles: artworkSource("light/extracellular-vesicles", [320, 640, 960], 960),
  "golgi-er": artworkSource("light/golgi", [224, 448], 448),
};
