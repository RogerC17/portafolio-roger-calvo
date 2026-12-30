#!/usr/bin/env python3
"""Recorte de avatar por segmentación (rembg): figura 100% opaca, fondo transparente."""

from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter
from rembg import remove

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "referencias" / "avatar"
OUT = ROOT / "public" / "images" / "avatar"
SIZES = (400, 640, 1024)
POSES = {
    "izquierda": "avatar-roger-izquierda-v2.jpg",
    "frente": "avatar-roger-frente-v2.jpg",
    "derecha": "avatar-roger-derecha-v2.jpg",
}
# Umbral bajo: rembg deja rampa; luego rellenamos y endurecemos
SUBJECT_THRESH = 8
EDGE_PX = 0  # silueta dura: sin alfa intermedio dentro ni en el borde


def fill_interior_holes(alpha_bin: Image.Image) -> Image.Image:
    """Sujeto = todo lo que no es fondo conectado al borde."""
    w, h = alpha_bin.size
    px = alpha_bin.load()
    bg = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not bg[y][x] and px[x, y] == 0:
            bg[y][x] = True
            q.append((x, y))

    for x in range(w):
        push(x, 0)
        push(x, h - 1)
    for y in range(h):
        push(0, y)
        push(w - 1, y)
    while q:
        x, y = q.popleft()
        push(x - 1, y)
        push(x + 1, y)
        push(x, y - 1)
        push(x, y + 1)

    out = Image.new("L", (w, h), 0)
    op = out.load()
    for y in range(h):
        for x in range(w):
            op[x, y] = 0 if bg[y][x] else 255
    return out


def harden_silhouette(rgba: Image.Image) -> Image.Image:
    """
    Interior de la silueta → alfa 255 (sin huecos).
    Solo el anillo exterior (dilate − solid) puede ser < 255.
    """
    rgba = rgba.convert("RGBA")
    alpha = rgba.split()[-1]
    binary = alpha.point(lambda a: 255 if a >= SUBJECT_THRESH else 0)
    solid = fill_interior_holes(binary)

    if EDGE_PX > 0:
        dilated = solid.filter(ImageFilter.MaxFilter(EDGE_PX * 2 + 1))
        soft = dilated.filter(ImageFilter.GaussianBlur(EDGE_PX))
    else:
        dilated = solid
        soft = solid

    w, h = solid.size
    out_a = Image.new("L", (w, h))
    oa = out_a.load()
    sp = solid.load()
    dp = dilated.load()
    sfp = soft.load()
    for y in range(h):
        for x in range(w):
            if sp[x, y] >= 128:
                oa[x, y] = 255  # interior y borde del sujeto: siempre opaco
            elif dp[x, y] >= 128:
                oa[x, y] = min(255, max(0, int(sfp[x, y])))
            else:
                oa[x, y] = 0

    r, g, b, _ = rgba.split()
    return Image.merge("RGBA", (r, g, b, out_a))


def segment(path: Path) -> Image.Image:
    raw = Image.open(path).convert("RGBA")
    return harden_silhouette(remove(raw))


def trim(img: Image.Image, pad: int = 10) -> Image.Image:
    bbox = img.split()[-1].getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop(
        (max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad))
    )


def head_anchor(img: Image.Image) -> tuple[float, float]:
    a = img.split()[-1]
    w, h = img.size
    top = int(h * 0.42)
    xs = ys = n = 0.0
    ap = a.load()
    for y in range(top):
        for x in range(w):
            if ap[x, y] > 200:
                xs += x
                ys += y
                n += 1
    if n == 0:
        return w / 2, h * 0.28
    return xs / n, ys / n


def align(
    img: Image.Image, size: int, anchor: tuple[float, float], target: tuple[float, float]
) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    scale = min((size * 0.92) / img.height, (size * 0.92) / img.width)
    nw, nh = max(1, int(img.width * scale)), max(1, int(img.height * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    x = int(target[0] - anchor[0] * scale)
    y = int(target[1] - anchor[1] * scale)
    canvas.paste(resized, (x, y), resized)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    cut: dict[str, Image.Image] = {}
    anchors: dict[str, tuple[float, float]] = {}
    for key, filename in POSES.items():
        print(f"Segmentando {filename} (rembg)…")
        masked = trim(segment(SRC / filename))
        cut[key] = masked
        anchors[key] = head_anchor(masked)
        print(f"  anchor {key}: {anchors[key]}")

    side = 1024
    target = (side * 0.5, side * 0.28)
    for key, im in cut.items():
        aligned = align(im, side, anchors[key], target)
        for w in SIZES:
            # NEAREST en alfa tras LANCZOS del color: re-endurecer siempre
            scaled = aligned.resize((w, w), Image.Resampling.LANCZOS)
            scaled = harden_silhouette(scaled)
            path = OUT / f"avatar-{key}-{w}.webp"
            scaled.save(path, "WEBP", quality=86, method=6)
            print(f"  {path.name}: {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
