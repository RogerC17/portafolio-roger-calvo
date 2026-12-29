#!/usr/bin/env python3
"""Recorte por silueta (flood-fill desde bordes) + alineación de poses."""

from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "referencias" / "avatar"
OUT = ROOT / "public" / "images" / "avatar"

BG = (16, 24, 39)
THRESHOLD = 38
SIZES = (640, 1024)

POSES = {
    "izquierda": "avatar-roger-izquierda-v2.jpg",
    "frente": "avatar-roger-frente-v2.jpg",
    "derecha": "avatar-roger-derecha-v2.jpg",
}


def dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def silhouette_mask(img: Image.Image) -> Image.Image:
    """Marca como fondo solo el navy alcanzable desde los bordes (flood-fill)."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    bg = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def try_push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not bg[y][x]:
            if dist(px[x, y], BG) <= THRESHOLD:
                bg[y][x] = True
                q.append((x, y))

    for x in range(w):
        try_push(x, 0)
        try_push(x, h - 1)
    for y in range(h):
        try_push(0, y)
        try_push(w - 1, y)

    while q:
        x, y = q.popleft()
        try_push(x - 1, y)
        try_push(x + 1, y)
        try_push(x, y - 1)
        try_push(x, y + 1)

    out = Image.new("RGBA", (w, h))
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if bg[y][x]:
                d = dist((r, g, b), BG)
                # borde suave solo en el contorno exterior
                a = 0 if d <= THRESHOLD - 8 else int(255 * min(1.0, (d - (THRESHOLD - 8)) / 16))
                opx[x, y] = (r, g, b, a)
            else:
                opx[x, y] = (r, g, b, 255)
    return out


def trim(img: Image.Image, pad: int = 8) -> Image.Image:
    bbox = img.split()[-1].getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))


def head_anchor(img: Image.Image) -> tuple[float, float]:
    """Centroide de píxeles opacos en el tercio superior (cabeza)."""
    a = img.split()[-1]
    w, h = img.size
    top = int(h * 0.42)
    xs, ys, n = 0.0, 0.0, 0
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


def align_to_canvas(img: Image.Image, size: int, anchor: tuple[float, float], target: tuple[float, float]) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Escalar para que la altura del sujeto ocupe ~92% del lienzo
    scale = (size * 0.92) / img.height
    nw, nh = max(1, int(img.width * scale)), max(1, int(img.height * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    ax, ay = anchor[0] * scale, anchor[1] * scale
    tx, ty = target
    x = int(tx - ax)
    y = int(ty - ay)
    canvas.paste(resized, (x, y), resized)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    cut: dict[str, Image.Image] = {}
    anchors: dict[str, tuple[float, float]] = {}

    for key, filename in POSES.items():
        print(f"Máscara {filename}…")
        raw = Image.open(SRC / filename)
        masked = silhouette_mask(raw)
        masked = trim(masked, pad=12)
        cut[key] = masked
        anchors[key] = head_anchor(masked)
        print(f"  anchor {key}: {anchors[key]}")

    side = 1024
    # Ancla objetivo compartida: centro horizontal, ~28% desde arriba
    target = (side * 0.5, side * 0.28)

    for key, im in cut.items():
        aligned = align_to_canvas(im, side, anchors[key], target)
        for w in SIZES:
            h = w
            scaled = aligned.resize((w, h), Image.Resampling.LANCZOS)
            path = OUT / f"avatar-{key}-{w}.webp"
            scaled.save(path, "WEBP", quality=84, method=6)
            # comprobar agujeros interiores
            a = scaled.split()[-1]
            ap = a.load()
            holes = 0
            for y in range(h):
                xs = [x for x in range(w) if ap[x, y] > 200]
                if xs:
                    holes += sum(1 for x in range(xs[0], xs[-1]) if ap[x, y] < 128)
            print(f"  {path.name}: {path.stat().st_size // 1024} KB, holes≈{holes}")


if __name__ == "__main__":
    main()
