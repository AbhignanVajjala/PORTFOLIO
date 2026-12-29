"""Prepare the hero DNA artwork from the Gemini-generated source image.

The source is a glowing blue DNA helix on a pure black background
(scripts/helix-source.webp). This script:

1. clears the visible Gemini sparkle mark from the empty lower-right corner
   (the invisible SynthID watermark is untouched);
2. turns the black background into transparency (the image is light on black,
   so alpha follows brightness) for the dark theme;
3. derives a light-theme variant: the same alpha, with colours deepened so
   the glow reads on a pale background;
4. writes both at the source width and a smaller width for phones.

Usage: python scripts/prepare_helix.py   (requires numpy and Pillow)
"""

from pathlib import Path

import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / "public" / "artwork" / "helix"
WIDTHS = (704, 480)


def clear_mark(rgb: np.ndarray) -> np.ndarray:
    """Black out the grey, unsaturated sparkle in the lower-right corner."""
    h, w, _ = rgb.shape
    y0, x0 = int(h * 0.86), int(w * 0.74)
    region = rgb[y0:, x0:]
    spread = region.max(axis=-1) - region.min(axis=-1)
    grey = (region.max(axis=-1) > 6) & (spread < 18)
    out = rgb.copy()
    out[y0:, x0:][grey] = 0
    return out


def to_alpha(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Light-on-black -> straight colour + alpha (exact over black)."""
    alpha = rgb.max(axis=-1)
    # lift the black point slightly so compression noise becomes transparent
    alpha = np.clip((alpha - 0.012) / 0.988, 0, 1)
    colour = np.where(alpha[..., None] > 1e-3, rgb / np.maximum(rgb.max(axis=-1, keepdims=True), 1e-3), 0)
    return colour, alpha


def light_variant(colour: np.ndarray, alpha: np.ndarray):
    """Deeper blues and a firmer alpha so the helix holds up on a pale page."""
    deep = np.array([0.03, 0.17, 0.52])
    mid = np.array([0.08, 0.42, 0.82])
    brightness = alpha[..., None]
    tone = deep + (mid - deep) * np.clip(colour[..., 1:2] * 1.1, 0, 1)
    # keep a hint of the original highlights on the brightest rims
    tone = tone + (colour - tone) * np.clip((brightness - 0.75) * 1.6, 0, 0.45)
    # fade the faint smoke and glow, which would read as fog on white
    light_alpha = np.clip((alpha - 0.17) / 0.5, 0, 1) ** 0.8
    return np.clip(tone, 0, 1), light_alpha


def save(colour: np.ndarray, alpha: np.ndarray, name: str):
    rgba = np.concatenate([colour, alpha[..., None]], axis=-1)
    image = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA")
    for width in WIDTHS:
        height = round(image.height * width / image.width)
        out = image if width == image.width else image.resize((width, height), Image.LANCZOS)
        path = ART / f"{name}-{width}.webp"
        out.save(path, "WEBP", quality=90, method=6, alpha_quality=95)
        print(path.name, out.size, path.stat().st_size // 1024, "KB")


def main():
    source = Image.open(Path(__file__).with_name("helix-source.webp")).convert("RGB")
    rgb = clear_mark(np.asarray(source).astype(np.float32)) / 255
    colour, alpha = to_alpha(rgb)
    save(colour, alpha, "dark")
    save(*light_variant(colour, alpha), "light")


if __name__ == "__main__":
    main()
