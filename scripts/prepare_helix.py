"""Prepare the hero DNA frame loop from the Gemini-generated video.

The source is a 10 s, 24 fps clip of a glowing blue DNA helix twisting on a
black background, supplied by the site owner (not kept in the repository).
This script:

1. takes frames 29-124, one full twist (96 frames, 4 s). Frame 125 matches
   frame 29 almost exactly, so the loop closes; the last frames are also
   blended into the frames just before 29 to hide the small remaining gap;
2. clears the visible Gemini sparkle mark from the lower-right corner
   (the invisible SynthID watermark is untouched);
3. crops every frame to the helix and lifts the black point so the
   background is pure black (the page blends it away with `screen`);
4. derives a light-theme set: deep blues on pure white (blended away with
   `multiply`), with the faint smoke removed;
5. writes each set at two sizes, for large screens and for phones.

Usage: python scripts/prepare_helix.py path/to/video.mp4
(requires numpy, Pillow and opencv-python-headless)
"""

import shutil
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / "public" / "artwork" / "helix"
START, END = 29, 125  # frame END looks like frame START: one seamless twist
BLEND = 12  # frames blended into the pre-roll at the end of the loop
HEIGHTS = {"lg": 920, "sm": 540}


def read_frames(path: str, first: int, last: int) -> list[np.ndarray]:
    cap = cv2.VideoCapture(path)
    frames, index = [], 0
    while index < last:
        ok, frame = cap.read()
        if not ok:
            raise SystemExit(f"video ended at frame {index}")
        if index >= first:
            frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB).astype(np.float32))
        index += 1
    return frames


def clear_mark(rgb: np.ndarray) -> np.ndarray:
    """Black out the grey, unsaturated sparkle in the lower-right corner."""
    h, w, _ = rgb.shape
    y0, x0 = int(h * 0.84), int(w * 0.66)
    region = rgb[y0:, x0:]
    spread = region.max(axis=-1) - region.min(axis=-1)
    grey = (region.max(axis=-1) > 6) & (spread < 40)
    out = rgb.copy()
    out[y0:, x0:][grey] = 0
    return out


def loop_frames(frames: list[np.ndarray]) -> list[np.ndarray]:
    """Frames START..END-1, the tail eased into the frames before START."""
    pre = BLEND  # frames[0:pre] are the pre-roll START-BLEND..START-1
    body = frames[pre:]
    n = len(body)
    out = []
    for i, frame in enumerate(body):
        k = i - (n - BLEND)
        if k >= 0:
            t = (k + 1) / (BLEND + 1)
            t = t * t * (3 - 2 * t)  # smoothstep
            # the frame that sits the same distance before START
            frame = (1 - t) * frame + t * frames[pre - (n - i)]
        out.append(frame)
    return out


def crop_box(frames: list[np.ndarray]) -> tuple[int, int, int, int]:
    # average brightness per column: the helix and its fragments light their
    # columns steadily, drifting dust specks barely register
    mean = np.mean([f.max(axis=-1) for f in frames], axis=0)
    profile = mean.mean(axis=0)
    floor = profile.min()  # the video's black is not quite zero
    cols = np.where(profile > floor + 0.03 * (profile.max() - floor))[0]
    h, w = mean.shape
    pad = 28
    x0, x1 = max(0, cols[0] - pad), min(w, cols[-1] + pad)
    return x0, 0, x1, h


def to_alpha(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Light-on-black -> straight colour + alpha (exact over black)."""
    alpha = np.clip((rgb.max(axis=-1) - 0.03) / 0.97, 0, 1)
    colour = rgb / np.maximum(rgb.max(axis=-1, keepdims=True), 1e-3)
    return colour, alpha


def dark_frame(rgb: np.ndarray) -> np.ndarray:
    colour, alpha = to_alpha(rgb)
    return colour * alpha[..., None]


def light_frame(rgb: np.ndarray) -> np.ndarray:
    """Deep blues on white, with the faint smoke and glow faded out."""
    colour, alpha = to_alpha(rgb)
    deep = np.array([0.03, 0.17, 0.52])
    mid = np.array([0.08, 0.42, 0.82])
    tone = deep + (mid - deep) * np.clip(colour[..., 1:2] * 1.1, 0, 1)
    tone = tone + (colour - tone) * np.clip((alpha[..., None] - 0.75) * 1.6, 0, 0.45)
    a = (np.clip((alpha - 0.17) / 0.5, 0, 1) ** 0.8)[..., None]
    return 1 - a + a * np.clip(tone, 0, 1)


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    frames = read_frames(sys.argv[1], START - BLEND, END)
    frames = [clear_mark(f) for f in frames]
    x0, y0, x1, y1 = crop_box(frames)
    frames = [f[y0:y1, x0:x1] / 255 for f in loop_frames(frames)]
    print(f"{len(frames)} frames, crop x {x0}-{x1}, size {x1 - x0}x{y1 - y0}")
    for theme, render in (("dark", dark_frame), ("light", light_frame)):
        images = [
            Image.fromarray((np.clip(render(f), 0, 1) * 255 + 0.5).astype(np.uint8))
            for f in frames
        ]
        for size, height in HEIGHTS.items():
            folder = ART / f"{theme}-{size}"
            shutil.rmtree(folder, ignore_errors=True)
            folder.mkdir(parents=True)
            width = round(images[0].width * height / images[0].height)
            total = 0
            for i, image in enumerate(images):
                path = folder / f"{i:03d}.webp"
                image.resize((width, height), Image.LANCZOS).save(
                    path, "WEBP", quality=56, method=6
                )
                total += path.stat().st_size
            print(f"{folder.name}: {width}x{height}, {total // 1024} KB")


if __name__ == "__main__":
    main()
