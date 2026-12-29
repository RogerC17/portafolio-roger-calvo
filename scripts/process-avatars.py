#!/usr/bin/env python3
"""Silueta por flood-fill: solo navy azul desde bordes (no come pelo/sudadera oscuros)."""

from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "referencias" / "avatar"
OUT = ROOT / "public" / "images" / "avatar"
BG = (16, 24, 39)
THRESHOLD = 36
SIZES = (400, 640, 1024)
POSES = {
    "izquierda": "avatar-roger-izquierda-v2.jpg",
    "frente": "avatar-roger-frente-v2.jpg",
    "derecha": "avatar-roger-derecha-v2.jpg",
}


def dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def is_navy(r: int, g: int, b: int) -> bool:
    """Fondo azul medianoche; rechaza negros/marrones del pelo y la sudadera."""
    d = dist((r, g, b), BG)
    if d > THRESHOLD:
        return False
    if r + g + b < 70 and b < r + 12:
        return False
    if r > b + 8 and g > b - 5:
        return False
    return b >= g - 2 and b >= r - 2


def flood_bg(px, w: int, h: int) -> list[list[bool]]:
    bg = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not bg[y][x]:
            r, g, b = px[x, y]
            if is_navy(r, g, b):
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
    return bg


def fill_enclosed_navy(px, bg: list[list[bool]], w: int, h: int) -> int:
    """Huecos navy cerrados por el sujeto → fondo (no quedan opacos)."""
    visited = [[False] * w for _ in range(h)]
    filled = 0
    for y0 in range(h):
        for x0 in range(w):
            if bg[y0][x0] or visited[y0][x0]:
                continue
            r, g, b = px[x0, y0]
            if not is_navy(r, g, b):
                continue
            # Componente conexa de navy no alcanzada desde el borde
            stack = [(x0, y0)]
            region: list[tuple[int, int]] = []
            visited[y0][x0] = True
            while stack:
                x, y = stack.pop()
                region.append((x, y))
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx] and not bg[ny][nx]:
                        rr, gg, bb = px[nx, ny]
                        if is_navy(rr, gg, bb):
                            visited[ny][nx] = True
                            stack.append((nx, ny))
            for x, y in region:
                bg[y][x] = True
                filled += 1
    return filled


def soft_alpha(d: float) -> int:
    """Rampa hasta transparencia total en el umbral (sin halo navy a 50%)."""
    soft_start = THRESHOLD - 10
    if d <= soft_start:
        return 0
    return int(255 * min(1.0, (d - soft_start) / 10))


def silhouette_mask(img: Image.Image) -> Image.Image:
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    bg = flood_bg(px, w, h)
    fill_enclosed_navy(px, bg, w, h)

    out = Image.new("RGBA", (w, h))
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if bg[y][x]:
                a = soft_alpha(dist((r, g, b), BG))
                opx[x, y] = (r, g, b, a)
            else:
                opx[x, y] = (r, g, b, 255)
    return out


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


def align(img: Image.Image, size: int, anchor: tuple[float, float], target: tuple[float, float]) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Escala por ambas dimensiones para no recortar poses anchas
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
        print(f"Máscara {filename}…")
        masked = trim(silhouette_mask(Image.open(SRC / filename)))
        cut[key] = masked
        anchors[key] = head_anchor(masked)
        print(f"  anchor {key}: {anchors[key]}")

    side = 1024
    target = (side * 0.5, side * 0.28)
    for key, im in cut.items():
        aligned = align(im, side, anchors[key], target)
        sample = aligned.resize((64, 64), Image.Resampling.NEAREST)
        sp = sample.load()
        dark_clear = sum(
            1
            for y in range(64)
            for x in range(64)
            if sp[x, y][3] < 40 and sum(sp[x, y][:3]) < 80
        )
        print(f"  {key} dark-transparent samples: {dark_clear}")
        for w in SIZES:
            scaled = aligned.resize((w, w), Image.Resampling.LANCZOS)
            path = OUT / f"avatar-{key}-{w}.webp"
            scaled.save(path, "WEBP", quality=84, method=6)
            print(f"  {path.name}: {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
