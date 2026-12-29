"""Render the homepage hero DNA as a portrait artwork for both themes.

An original, procedurally generated illustration: a vertical, right-handed
double helix whose backbones are built from stacked, jittered disc-shaped
segments (giving a ribbed, sculptural surface), joined by lumpy base-pair
bars and surrounded by translucent molecular fragments. Each segment is an
ellipsoid ray-cast into a depth buffer, so neighbouring segments intersect
and leave the creases between ribs. Shading combines a key light, a Fresnel
rim, specular gloss and crease darkening; glow, bloom and faint smoke are
composited afterwards. Colours follow the site's cyan and electric-blue
accents. Deterministic: the same seed always gives the same artwork.

Usage: python scripts/render_helix.py   (writes public/artwork/helix/*.webp)
Requires numpy, scipy and Pillow.
"""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

W, H = 1000, 2000  # design units = output pixels of the largest size
SS = 2  # supersampling factor
OUT = Path(__file__).resolve().parent.parent / "public" / "artwork" / "helix"
SIZES = (1000, 640)


def hex_rgb(value: str) -> np.ndarray:
    value = value.lstrip("#")
    return np.array([int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)])


THEMES = {
    "dark": {
        # bottom -> top: ultramarine, electric blue (#3d8dff), azure, cyan (#62e7ff)
        "ramp": ["#3a5cff", "#3d8dff", "#2fb6ff", "#62e7ff"],
        "deep": "#071d4a",
        "rim": "#c6fbff",
        "spec": 0.9,
        "ambient": 0.3,
        "emission": 0.42,
        "crease": 0.5,
        "rim_gain": 1.25,
        "far": 0.55,
        "fragment": "#7ae7ff",
        "glow": 1.0,
        "smoke": "#0a5fd8",
        "smoke_gain": 0.5,
    },
    "light": {
        "ramp": ["#1d46c8", "#1667c4", "#1683d6", "#22a6e4"],
        "deep": "#081f5c",
        "rim": "#c8ecff",
        "spec": 0.8,
        "ambient": 0.3,
        "emission": 0.22,
        "crease": 0.45,
        "rim_gain": 0.95,
        "far": 0.62,
        "fragment": "#1f7fd0",
        "glow": 0.0,
        "smoke": "#5aa6ec",
        "smoke_gain": 0.22,
    },
}


def smoothstep(a: float, b: float, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(stops: list[np.ndarray], t: float) -> np.ndarray:
    x = min(max(t, 0.0), 1.0) * (len(stops) - 1)
    i = min(len(stops) - 2, int(x))
    return stops[i] + (stops[i + 1] - stops[i]) * (x - i)


def normalize(v: np.ndarray) -> np.ndarray:
    return v / np.linalg.norm(v)


# ---------------------------------------------------------------- geometry

rng = np.random.default_rng(20261229)

Y0, Y1 = 40.0, 1960.0  # helix extent, scene units, y up
TURNS = 2.75
OMEGA = 2 * math.pi * TURNS / (Y1 - Y0)
GROOVE = 0.82 * math.pi
TUBE = 50.0
FOCAL = 2800.0
TILT = 0.1  # view slightly from above


def axis_x(y):
    u = (y - Y0) / (Y1 - Y0)
    return (
        500
        + 52 * np.sin(2 * np.pi * u * 0.85 + 0.7)
        + 16 * np.sin(2 * np.pi * u * 2.3 + 1.9)
    )


def axis_z(y):
    u = (y - Y0) / (Y1 - Y0)
    return 26 * np.sin(2 * np.pi * u * 0.7 + 2.4)


def radius(y):
    u = (y - Y0) / (Y1 - Y0)
    return 168 * (1 + 0.07 * np.sin(2 * np.pi * u * 1.6 + 0.3))


def theta(y, strand):
    # slight irregularity in the twist keeps the helix organic
    return (
        OMEGA * (y - Y0)
        + 0.5
        + 0.08 * np.sin(y * 0.0041 + 1.2)
        + (GROOVE if strand else 0.0)
    )


def centerline(y, strand):
    t = theta(y, strand)
    r = radius(y)
    return np.stack(
        [axis_x(y) + r * np.sin(t), y, axis_z(y) + r * np.cos(t)], axis=-1
    ), np.cos(t)


def view(p: np.ndarray) -> np.ndarray:
    """Scene (x right, y up, z toward viewer) -> view space with tilt."""
    yc = (Y0 + Y1) / 2
    y = p[..., 1] - yc
    z = p[..., 2]
    c, s = math.cos(TILT), math.sin(TILT)
    return np.stack([p[..., 0], y * c - z * s + yc, y * s + z * c], axis=-1)


def view_dir(v: np.ndarray) -> np.ndarray:
    c, s = math.cos(TILT), math.sin(TILT)
    return np.array([v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c])


class Ellipsoid:
    __slots__ = ("c", "axes", "radii", "tangent", "front", "t", "kind")

    def __init__(self, c, axes, radii, tangent, front, t, kind):
        self.c = c
        self.axes = axes  # 3x3, columns are unit axes (view space)
        self.radii = radii
        self.tangent = tangent
        self.front = front
        self.t = t
        self.kind = kind


def frame(t_vec: np.ndarray, hint: np.ndarray):
    t_vec = normalize(t_vec)
    n = hint - t_vec * np.dot(hint, t_vec)
    n = normalize(n)
    b = np.cross(t_vec, n)
    return t_vec, n, b


def build_strands() -> list[Ellipsoid]:
    items: list[Ellipsoid] = []
    ys = np.linspace(Y0, Y1, 24000)
    for strand in (0, 1):
        pts, cosine = centerline(ys, strand)
        seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
        arc = np.concatenate([[0], np.cumsum(seg)])
        total = arc[-1]
        s = 0.0
        while s < total:
            i = int(np.searchsorted(arc, s))
            i = min(max(i, 1), len(ys) - 2)
            p = pts[i]
            tan = pts[i + 1] - pts[i - 1]
            y = ys[i]
            radial = p - np.array([axis_x(y), y, axis_z(y)])
            radial[1] = 0
            u = (y - Y0) / (Y1 - Y0)
            taper = 0.55 + 0.45 * float(smoothstep(0.0, 0.07, min(u, 1 - u)))
            tube = TUBE * taper * (1 + 0.08 * math.sin(s * 0.011))
            t_vec, n, b = frame(tan, radial)
            # tip each rib off the strand axis and rotate its oval cross-section,
            # so the ribs read as irregular, organic layers rather than a coil
            tipped = t_vec + (n * rng.normal() + b * rng.normal()) * 0.16
            r_vec, rn, rb = frame(tipped, n)
            spin = rng.uniform(0, math.pi)
            n2 = rn * math.cos(spin) + rb * math.sin(spin)
            b2 = np.cross(r_vec, n2)
            jitter = (n * rng.normal() + b * rng.normal()) * tube * 0.08
            centre = p + jitter
            radii = np.array(
                [
                    tube * rng.uniform(0.22, 0.34),
                    tube * rng.uniform(0.86, 1.14),
                    tube * rng.uniform(0.8, 1.04),
                ]
            )
            t_vec = r_vec
            front = (float(cosine[i]) + 1) / 2
            axes = np.stack([view_dir(t_vec), view_dir(n2), view_dir(b2)], axis=1)
            items.append(
                Ellipsoid(view(centre), axes, radii, view_dir(t_vec), front, u, "strand")
            )
            # occasional lumps on the rib rim make the surface organic
            if rng.random() < 0.8:
                a = rng.uniform(0, 2 * math.pi)
                d = n * math.cos(a) + b * math.sin(a)
                lump_c = p + d * tube * rng.uniform(0.62, 0.8)
                lr = tube * rng.uniform(0.18, 0.32)
                items.append(
                    Ellipsoid(
                        view(lump_c),
                        axes,
                        np.array([lr * 0.85, lr, lr * 0.9]),
                        view_dir(t_vec),
                        front,
                        u,
                        "strand",
                    )
                )
            s += tube * rng.uniform(0.3, 0.38)
    return items


def build_rungs() -> list[Ellipsoid]:
    items: list[Ellipsoid] = []
    pitch = (Y1 - Y0) / TURNS
    step = pitch / 11.5
    y = Y0 + step * 0.7
    while y < Y1 - step * 0.5:
        u = (y - Y0) / (Y1 - Y0)
        p1, c1 = centerline(np.array([y]), 0)
        p2, c2 = centerline(np.array([y]), 1)
        p1, p2 = p1[0], p2[0]
        d = p2 - p1
        length = float(np.linalg.norm(d))
        if length < TUBE * 1.6:
            y += step
            continue
        t_vec, n, b = frame(d, np.array([0.0, 1.0, 0.0]))
        thick = TUBE * rng.uniform(0.24, 0.34)
        wobble = rng.uniform(-1, 1) * TUBE * 0.2
        count = max(5, int(length / (thick * 0.6)))
        front = (float(c1[0]) + float(c2[0])) / 4 + 0.5
        for k in range(count + 1):
            f = k / count
            # stay out of the backbone tubes; the ends are hidden inside them
            if f * length < TUBE * 0.55 or (1 - f) * length < TUBE * 0.55:
                continue
            centre = (
                p1
                + d * f
                + n * math.sin(f * math.pi) * wobble
                + (n * rng.normal() + b * rng.normal()) * thick * 0.14
            )
            r = thick * rng.uniform(0.75, 1.25) * (1 + 0.15 * math.sin(f * math.pi))
            axes = np.stack([view_dir(t_vec), view_dir(n), view_dir(b)], axis=1)
            items.append(
                Ellipsoid(
                    view(centre),
                    axes,
                    np.array([r * rng.uniform(0.6, 0.9), r, r * rng.uniform(0.8, 1)]),
                    view_dir(t_vec),
                    front,
                    u,
                    "rung",
                )
            )
        y += step * rng.uniform(0.9, 1.1)
    return items


def build_fragments() -> list[list[Ellipsoid]]:
    """Irregular, translucent molecular fragments: small multi-lobed blobs."""
    blobs: list[list[Ellipsoid]] = []
    tries = 0
    while len(blobs) < 44 and tries < 4000:
        tries += 1
        y = rng.uniform(60, H - 60)
        side = rng.choice([-1, 1])
        dust = len(blobs) >= 24  # the rest are small specks hugging the strands
        reach = radius(y) + TUBE * (
            rng.uniform(0.9, 2.2) if dust else rng.uniform(1.3, 4.4)
        )
        x = axis_x(y) + side * reach
        if not 30 < x < W - 30:
            continue
        z = rng.uniform(-420, 260)
        size = rng.uniform(4, 10) if dust else 16 + 40 * rng.random() ** 1.5
        centre = np.array([x, y, z])
        if any(np.linalg.norm(centre[:2] - b[0].c[:2]) < size * 2.6 + 12 for b in blobs):
            continue
        lobes = []
        for _ in range(rng.integers(1, 3) if dust else rng.integers(4, 9)):
            offset = rng.normal(size=3) * size * 0.42
            r = size * rng.uniform(0.32, 0.8)
            q, _ = np.linalg.qr(rng.normal(size=(3, 3)))
            lobes.append(
                Ellipsoid(
                    view(centre + offset),
                    q,
                    np.array([r, r * rng.uniform(0.7, 0.95), r * rng.uniform(0.75, 1)]),
                    q[:, 0],
                    (z + 420) / 680,
                    y / H,
                    "fragment",
                )
            )
        blobs.append(lobes)
    return blobs


# ---------------------------------------------------------------- raster


def project(c: np.ndarray):
    s = FOCAL / (FOCAL - c[2])
    return W / 2 + (c[0] - W / 2) * s, H - ((c[1] - H / 2) * s + H / 2), s


def raster(items: list[Ellipsoid], shade, depth, color, extra=None):
    """Ray-cast each ellipsoid into the depth buffer (orthographic, scaled)."""
    hh, ww = depth.shape
    for e in items:
        sx, sy, s = project(e.c)
        radii = e.radii * s * SS
        q = e.axes.copy()
        q[1] *= -1  # scene y up -> screen y down
        m = q @ np.diag(1 / radii**2) @ q.T
        ext = np.sqrt(np.sum((q * radii) ** 2, axis=1))
        cx, cy = sx * SS, sy * SS
        x0, x1 = int(max(0, cx - ext[0] - 1)), int(min(ww, cx + ext[0] + 2))
        y0, y1 = int(max(0, cy - ext[1] - 1)), int(min(hh, cy + ext[1] + 2))
        if x0 >= x1 or y0 >= y1:
            continue
        gx, gy = np.meshgrid(
            np.arange(x0, x1) + 0.5 - cx, np.arange(y0, y1) + 0.5 - cy
        )
        a = m[2, 2]
        bq = m[0, 2] * gx + m[1, 2] * gy
        cq = m[0, 0] * gx * gx + 2 * m[0, 1] * gx * gy + m[1, 1] * gy * gy - 1
        disc = bq * bq - a * cq
        hit = disc > 0
        if not hit.any():
            continue
        dz = (-bq + np.sqrt(np.where(hit, disc, 0))) / a
        z = e.c[2] * s * SS + dz
        region = depth[y0:y1, x0:x1]
        win = hit & (z > region)
        if not win.any():
            continue
        d = np.stack([gx, gy, dz], axis=-1)
        normal = d @ m.T
        normal /= np.linalg.norm(normal, axis=-1, keepdims=True) + 1e-9
        normal[..., 1] *= -1  # back to y up for lighting
        rgb = shade(e, normal)
        region[win] = z[win]
        color[y0:y1, x0:x1][win] = rgb[win]
        if extra is not None:
            extra[y0:y1, x0:x1][win] = 1.0


def make_shader(theme: dict):
    stops = [hex_rgb(c) for c in theme["ramp"]]
    deep = hex_rgb(theme["deep"])
    rim = hex_rgb(theme["rim"])
    light = normalize(np.array([-0.45, 0.55, 0.72]))
    half = normalize(light + np.array([0, 0, 1.0]))

    def shade(e: Ellipsoid, n: np.ndarray) -> np.ndarray:
        body = ramp(stops, e.t)
        ndv = np.clip(n[..., 2], 0, 1)
        fres = (1 - ndv) ** 2.6
        diff = np.clip(n @ light, 0, 1)
        spec = np.clip(n @ half, 0, 1) ** 46
        t = e.tangent * np.array([1, 1, 1])
        crease = smoothstep(0.55, 0.95, np.abs(n @ t))
        lit = theme["ambient"] + (1 - theme["ambient"]) * diff
        col = deep + (body - deep) * lit[..., None]
        # gel-like translucency: light scattered inside the body
        col = col + body * theme["emission"] * (0.4 + 0.6 * ndv)[..., None]
        col *= (1 - theme["crease"] * crease)[..., None]
        # bright, luminous rib edges
        col = col + (rim - col) * np.clip(fres * theme["rim_gain"], 0, 1)[..., None]
        col = col + spec[..., None] * theme["spec"]
        depth_light = theme["far"] + (1 - theme["far"]) * e.front
        return np.clip(col * depth_light, 0, 1.4)

    return shade


def fbm(shape, rng_noise, octaves=5):
    hh, ww = shape
    out = np.zeros(shape)
    amp = 1.0
    for o in range(octaves):
        cells = 3 * 2**o
        grid = rng_noise.random((cells + 1, cells // 2 + 2))
        up = ndimage.zoom(grid, (hh / grid.shape[0], ww / grid.shape[1]), order=3)
        out += up[:hh, :ww] * amp
        amp *= 0.5
    return out / 1.94


def render(name: str, theme: dict, strands, rungs, fragments):
    hh, ww = H * SS, W * SS
    shade = make_shader(theme)

    depth = np.full((hh, ww), -np.inf, dtype=np.float32)
    color = np.zeros((hh, ww, 3), dtype=np.float32)
    cover = np.zeros((hh, ww), dtype=np.float32)
    raster(strands + rungs, shade, depth, color, cover)

    # fragments: their own buffers, translucent, far ones out of focus
    frag_far = np.zeros((hh, ww, 4), dtype=np.float32)
    frag_near = np.zeros((hh, ww, 4), dtype=np.float32)
    frag_rgb = hex_rgb(theme["fragment"])
    stops = [hex_rgb(c) for c in theme["ramp"]]
    for lobes in fragments:
        fd = np.full((hh, ww), -np.inf, dtype=np.float32)
        fc = np.zeros((hh, ww, 3), dtype=np.float32)
        fa = np.zeros((hh, ww), dtype=np.float32)

        def frag_shade(e, n):
            ndv = np.clip(n[..., 2], 0, 1)
            fres = (1 - ndv) ** 2.2
            spec = np.clip(n @ normalize(np.array([-0.3, 0.5, 1.0])), 0, 1) ** 40
            base = ramp(stops, e.t) * 0.55 + frag_rgb * 0.45
            col = base * (0.3 + 0.9 * fres)[..., None] + spec[..., None] * 0.95
            return np.concatenate(
                [col, np.clip(0.16 + 0.7 * fres + spec, 0, 1)[..., None]], axis=-1
            )[..., :3]

        # alpha is recomputed from the colour brightness below
        raster(lobes, frag_shade, fd, fc, fa)
        lum = fc.max(axis=-1)
        alpha = np.clip(fa * (0.05 + 1.05 * lum**2), 0, 1)
        layer = frag_far if lobes[0].front < 0.35 else frag_near
        sel = alpha > layer[..., 3]
        layer[..., :3][sel] = fc[sel]
        layer[..., 3][sel] = alpha[sel]
    frag_far = ndimage.gaussian_filter(frag_far, sigma=(4 * SS, 4 * SS, 0))

    def down(img):
        if img.ndim == 2:
            return img.reshape(H, SS, W, SS).mean(axis=(1, 3))
        return img.reshape(H, SS, W, SS, img.shape[-1]).mean(axis=(1, 3))

    # premultiplied, then downsample for anti-aliasing
    helix = down(np.concatenate([color * cover[..., None], cover[..., None]], -1))
    far = down(np.concatenate([frag_far[..., :3] * frag_far[..., 3:], frag_far[..., 3:]], -1))
    near = down(
        np.concatenate([frag_near[..., :3] * frag_near[..., 3:], frag_near[..., 3:]], -1)
    )

    alpha_h = helix[..., 3]
    smoke_rgb = hex_rgb(theme["smoke"])
    noise = fbm((H, W), np.random.default_rng(7))
    near_helix = ndimage.gaussian_filter(alpha_h, 70)
    near_helix /= near_helix.max() + 1e-6
    smoke_a = np.clip((noise - 0.4) * 1.8, 0, 1) * near_helix * theme["smoke_gain"]

    def over(dst, src):
        a = src[..., 3:]
        return src + dst * (1 - a)

    canvas = np.zeros((H, W, 4), dtype=np.float32)
    canvas = over(canvas, np.concatenate([smoke_rgb * smoke_a[..., None], smoke_a[..., None]], -1))
    canvas = over(canvas, far)

    if theme["glow"]:
        # soft halo behind the molecule, then bloom on top (additive light)
        halo_src = helix[..., :3]
        halo = ndimage.gaussian_filter(halo_src, sigma=(26, 26, 0)) * 0.55
        halo += ndimage.gaussian_filter(halo_src, sigma=(90, 90, 0)) * 0.45
        halo_a = np.clip(halo.max(axis=-1, keepdims=True), 0, 1)
        canvas = over(canvas, np.concatenate([halo, halo_a], -1))
        canvas = over(canvas, helix)
        canvas = over(canvas, near)
        bright = np.clip(helix[..., :3] - 0.5, 0, None)
        bloom = ndimage.gaussian_filter(bright, sigma=(8, 8, 0)) * 0.7
        bloom += ndimage.gaussian_filter(bright, sigma=(30, 30, 0)) * 0.6
        canvas[..., :3] += bloom
        canvas[..., 3] = np.clip(np.maximum(canvas[..., 3], bloom.max(axis=-1)), 0, 1)
    else:
        haze = ndimage.gaussian_filter(alpha_h, 40) * 0.22
        haze_rgb = hex_rgb("#6fb6f0")
        canvas = over(canvas, np.concatenate([haze_rgb * haze[..., None], haze[..., None]], -1))
        canvas = over(canvas, helix)
        canvas = over(canvas, near)

    rgb = canvas[..., :3]
    a = np.clip(canvas[..., 3], 0, 1)
    straight = np.where(a[..., None] > 1e-4, rgb / np.maximum(a[..., None], 1e-4), 0)
    rgba = np.concatenate([np.clip(straight, 0, 1), a[..., None]], -1)
    image = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA")

    OUT.mkdir(parents=True, exist_ok=True)
    for width in SIZES:
        out = image if width == W else image.resize((width, width * 2), Image.LANCZOS)
        path = OUT / f"{name}-{width}.webp"
        out.save(path, "WEBP", quality=86, method=6, alpha_quality=90)
        print(path.relative_to(OUT.parent.parent.parent), out.size, path.stat().st_size // 1024, "KB")


def main():
    strands = build_strands()
    rungs = build_rungs()
    fragments = build_fragments()
    print(len(strands), "strand ellipsoids,", len(rungs), "rung beads,", len(fragments), "fragments")
    for name, theme in THEMES.items():
        render(name, theme, strands, rungs, fragments)


if __name__ == "__main__":
    main()
