#!/usr/bin/env python3
"""Quita el fondo navy de las poses del avatar y exporta WebP responsivos."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "referencias" / "avatar"
OUT = ROOT / "public" / "images" / "avatar"

# Fondo azul medianoche típico de las poses v2
BG = (16, 24, 39)  # #101827
# Umbral amplio para el relleno sólido; la luz de contorno queda fuera
THRESHOLD = 42
# Soft edge para anti-aliasing del contorno
SOFT = 18

POSES = {
    "izquierda": "avatar-roger-izquierda-v2.jpg",
    "frente": "avatar-roger-frente-v2.jpg",
    "derecha": "avatar-roger-derecha-v2.jpg",
}

SIZES = (640, 1024)


def color_distance(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def remove_navy_bg(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    pixels = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            d = color_distance((r, g, b), BG)
            if d <= THRESHOLD:
                pixels[x, y] = (r, g, b, 0)
            elif d < THRESHOLD + SOFT:
                # Suavizar borde: conservar tono del contorno con alfa parcial
                t = (d - THRESHOLD) / SOFT
                pixels[x, y] = (r, g, b, int(a * t))
    return rgba


def trim_transparent(img: Image.Image, pad: int = 12) -> Image.Image:
    alpha = img.split()[-1]
    bbox = alpha.getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(img.width, r + pad)
    b = min(img.height, b + pad)
    return img.crop((l, t, r, b))


def fit_canvas(img: Image.Image, size: tuple[int, int]) -> Image.Image:
    """Centra el sujeto en un lienzo cuadrado transparente del mismo tamaño."""
    canvas = Image.new("RGBA", size, (0, 0, 0, 0))
    # Escalar manteniendo proporción
    img_ratio = img.width / img.height
    box_ratio = size[0] / size[1]
    if img_ratio > box_ratio:
        new_w = size[0]
        new_h = int(size[0] / img_ratio)
    else:
        new_h = size[1]
        new_w = int(size[1] * img_ratio)
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    x = (size[0] - new_w) // 2
    y = (size[1] - new_h) // 2
    canvas.paste(resized, (x, y), resized)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    processed: dict[str, Image.Image] = {}

    for key, filename in POSES.items():
        src = SRC / filename
        print(f"Procesando {src.name}…")
        img = Image.open(src)
        cut = remove_navy_bg(img)
        cut = trim_transparent(cut, pad=16)
        processed[key] = cut

    # Alinear: mismo lienzo basado en el mayor bounding box
    max_w = max(im.width for im in processed.values())
    max_h = max(im.height for im in processed.values())
    # Preferir cuadrado ligeramente alto para cabeza+hombros
    side = max(max_w, max_h)
    canvas_size = (side, side)

    aligned = {k: fit_canvas(im, canvas_size) for k, im in processed.items()}

    for key, im in aligned.items():
        # PNG de respaldo a tamaño completo (útil para debugging)
        png_path = OUT / f"avatar-{key}.png"
        im.save(png_path, optimize=True)
        print(f"  → {png_path.name} ({png_path.stat().st_size // 1024} KB)")

        for w in SIZES:
            h = int(w * im.height / im.width)
            scaled = im.resize((w, h), Image.Resampling.LANCZOS)
            webp = OUT / f"avatar-{key}-{w}.webp"
            scaled.save(webp, "WEBP", quality=82, method=6)
            print(f"  → {webp.name} ({webp.stat().st_size // 1024} KB)")

    print("Listo.")


if __name__ == "__main__":
    main()
