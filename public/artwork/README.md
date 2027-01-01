# Biological artwork provenance

Created December 1, 2026 using the built-in image-generation tool. These are original generated illustrations, inspired by the user-supplied biological reference board and black/cyan lighting reference. No reference screenshot was cropped, republished, or used as a production image. No third-party stock images or hotlinks are used.

The complete final prompt set, generated source filenames, source SHA-256 hashes, and derivative filenames are in [provenance.json](provenance.json). Original PNGs remain in the image-generation output library; production WebP derivatives are checked into this directory. Conversion preserves the generated compositions and colors, resizes with LANCZOS, and encodes WebP at quality 88. All six categories have two responsive sizes. The DNA is prioritized; supporting artwork loads lazily with intrinsic dimensions to reserve layout space.

| Asset                          | Placement                                                        | Evidence boundary                                                                                  |
| ------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `dna-{480,960}.webp`           | Hero right on desktop, centered after text and actions on mobile | Illustrative double helix, not a sequence-specific model                                           |
| `vesicles-{320,640}.webp`      | EXO-TARGET preview and dossier introduction                      | Illustrative membrane surfaces, not observed vesicles                                              |
| `mitochondrion-{320,640}.webp` | General technical expertise / cellular-metabolism context        | Not part of FLUXNOVA's bacterial anatomy or results; the modeled bacteria have no mitochondria     |
| `protein-{320,640}.webp`       | EXO-TARGET methodology section                                   | Illustrative protein fold; the genuine supplied prediction is displayed separately with its source |
| `golgi-er-{320,640}.webp`      | Outer edge of the About / biological interests area              | Illustrative cellular context, not a specimen or research output                                   |
| `nuclei-{320,640}.webp`        | Beside the biography                                             | Artistic fluorescence-inspired nuclei, not experimental microscopy                                 |

The new assets use dimensional texture, cyan rim light and blue interiors, with black margins blending into the page. The lighting reference informed localized hero illumination and one peripheral contact membrane, rather than concentric-ring wallpaper. The original scroll-to-phase mapping, smoothing, off-screen pause and reduced-motion behavior were recovered from `a640c1b`; the previous procedural line drawing was replaced by the detailed generated DNA. Motion is a restrained raster tilt/lift, not physically accurate axial molecular rotation. Disabling motion leaves all artwork visible.

These are stylized generated biological concepts, not validated anatomical reconstructions. No exact species, protein identity, microscopy technique, experimentally observed structure, or biological result is claimed. Generated artwork is not covered by a borrowed stock-image license; no third-party ownership or exclusive copyright claim is made here. The self-hosted fonts retain their upstream OFL licenses, mirrored in [fonts/licenses](../fonts/licenses/). Actual research figures retain their original provenance, colors, captions and interpretation.

## Earlier Agent Skills concept

Created December 3, 2026 with built-in image generation. The 480px and 960px WebP derivatives use LANCZOS resampling and WebP quality 86. This is conceptual artwork. The synthetic specimen-matching example on the Agent Skills project page retains its separate source link.

> Stylized concept art for a premium computational biology portfolio. Wide landscape 3:2. An intricate three-dimensional open cellular organelle at center, an oblique ovoid cross-section of fine membrane filaments and nested molecular lattices, intensely detailed as a macro scientific visualization. From its lower-left perimeter, sparse molecular fragments transition into orderly fine light pathways that curve around and through the structure, suggesting computational reconstruction. Strong singular focal subject, deep layering, cyan-white edges and restrained electric blue atmosphere. The backdrop must fade to pure black near ALL four edges, no obvious horizon. Artwork should stand alone at small web sizes, crisp materials and restrained bloom. No words, numbers, charts, panels, CPU, brain, robot, symbols, DNA double helix, framing border, or generic busy sci-fi UI. This is imaginative concept art, not a scientific figure.

## Earlier approved dark homepage artwork

The earlier dark homepage used the supplied landscape DNA and holographic human illustrations. Both are conceptual illustrations and their WebP files are preserved.

The approved source PNG hashes, WebP filenames, and conversion details are listed under `approvedArtwork` in [provenance.json](provenance.json).

## Approved dark homepage replacements

The supplied landscape DNA is served as `dark/hero-dna-refined-*.webp`. The dark flagship uses `dark/agent-skills-refined-*.webp`, the supplied illustration with the neural-network brain symbol. Both are conceptual AI-generated illustrations. The WebP derivatives use LANCZOS resizing at quality 88, with responsive positioning and edge masks applied in CSS. `approvedDarkArtwork` records the supplied PNG hashes in [provenance.json](provenance.json). The social card retains its dedicated asset.

## Approved light artwork

Five supplied PNGs provide conceptual AI-generated illustrations for light mode. The originals are preserved in the supplied attachments. The files in `light/` are WebP derivatives using LANCZOS resizing and quality 88. Section-specific CSS masks soften the edges while preserving the supplied artwork compositions.

| Attachment | Artwork                               | Placement                                                            |
| ---------- | ------------------------------------- | -------------------------------------------------------------------- |
| 1          | `light/hero-dna-desktop-*.webp`       | Wide home hero                                                       |
| 2          | `light/hero-dna-mobile-*.webp`        | Home hero at 650px and below                                         |
| 3          | `light/agent-skills-neural-*.webp`    | Agent Skills flagship, with the approved neural-network brain symbol |
| 5          | `light/golgi-*.webp`                  | About section                                                        |
| 6          | `light/extracellular-vesicles-*.webp` | EXO-TARGET home preview and project hero                             |

Attachment 4 is the palette and lighting reference for the live FLUXNOVA SVG. Source hashes and derivative filenames are recorded in [provenance.json](provenance.json).

## Code-generated homepage visuals

Since December 29, 2026 the homepage hero and the Agent Skills flagship no longer use the supplied raster artwork.

The hero DNA, `helix/{dark,light}-{lg,sm}/000-095.webp`, comes from a 10-second Gemini-generated video supplied by the site owner (January 1, 2027; not kept in the repository). [`scripts/prepare_helix.py`](../../scripts/prepare_helix.py) (numpy, Pillow and opencv-python-headless) takes frames 29-124, one full twist at 24 fps: frame 125 is the closest match to frame 29 in the clip, and the last 12 frames are blended into the frames just before 29, so the loop has no visible seam. It clears the visible Gemini sparkle mark from the lower-right corner and leaves the invisible SynthID watermark intact. It crops to the helix, sets the background to pure black for the dark theme, and derives a light-theme set (deeper blues on white, faint smoke removed). The page blends the black or white background away. It is a stylized AI-generated illustration, not a sequence-specific or physically simulated model. Run `python scripts/prepare_helix.py path/to/video.mp4` to regenerate both sets.

`src/SkillsDiagram.tsx` draws a concept diagram of skills, the agent and toolkit checks. Its pass outcomes are illustrative. It takes its colours from the active theme, so one composition serves light and dark mode.

The previously approved hero and flagship WebP files (light attachments 1–3 and `approvedDarkArtwork`) remain in this directory with their provenance, but they are no longer referenced by any page.
