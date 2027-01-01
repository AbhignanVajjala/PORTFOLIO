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

// The homepage hero helix is a frame loop from a Gemini-generated video (HeroHelix,
// scripts/prepare_helix.py) and the Agent Skills diagram is drawn in SVG
// (SkillsDiagram). These raster illustrations remain in use.
export const lightArtwork = {
  vesicles: artworkSource("light/extracellular-vesicles", [320, 640, 960], 960),
  "golgi-er": artworkSource("light/golgi", [224, 448], 448),
};
