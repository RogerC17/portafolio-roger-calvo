#!/usr/bin/env python3
"""Tratamiento de color de marca para la foto de Sobre mí (sin alterar rasgos)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "referencias" / "avatar" / "foto-sobre-mi.png"
OUT = ROOT / "public" / "images" / "about"


def brand_grade(img: Image.Image) -> Image.Image:
    """Recorte, contraste y tinte frío sutil (navy/menta) sin morphing facial."""
    # Recorte centrado 4:5 (retrato)
    w, h = img.size
    target_ratio = 4 / 5
    current = w / h
    if current > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        img = img.crop((left, 0, left + new_w, h))
    else:
        new_h = int(w / target_ratio)
        top = int((h - new_h) * 0.12)  # un poco hacia arriba (cara)
        img = img.crop((0, top, w, top + new_h))

    # Luz: ligeramente más contraste y un poco más de claridad en medios
    img = ImageEnhance.Contrast(img).enhance(1.08)
    img = ImageEnhance.Brightness(img).enhance(1.03)
    img = ImageEnhance.Color(img).enhance(0.92)  # desaturar un poco hacia marca

    # Overlay sutil navy en sombras (multiply-ish) vía blend
    base = img.convert("RGBA")
    overlay = Image.new("RGBA", base.size, (16, 24, 39, 0))
    # Gradiente suave: más navy en bordes inferiores, sin tocar el centro de la cara
    px = overlay.load()
    bw, bh = overlay.size
    for y in range(bh):
        for x in range(bw):
            # Distancia al centro superior (zona facial)
            cx, cy = bw * 0.5, bh * 0.38
            nx = (x - cx) / (bw * 0.55)
            ny = (y - cy) / (bh * 0.55)
            dist = (nx * nx + ny * ny) ** 0.5
            edge = max(0.0, min(1.0, (dist - 0.55) / 0.7))
            alpha = int(38 * edge)  # máximo ~15% navy en bordes
            px[x, y] = (16, 24, 39, alpha)

    graded = Image.alpha_composite(base, overlay)

    # Highlight menta muy sutil en el borde izquierdo (luz de marca)
    mint = Image.new("RGBA", graded.size, (143, 240, 206, 0))
    mpx = mint.load()
    for y in range(bh):
        for x in range(bw):
            # Solo una franja estrecha a la izquierda, baja opacidad
            t = 1.0 - min(1.0, x / (bw * 0.18))
            if t <= 0:
                continue
            # Más fuerte en la zona del hombro/cabeza
            vert = 1.0 - abs((y / bh) - 0.42) / 0.55
            vert = max(0.0, min(1.0, vert))
            a = int(22 * t * vert)
            if a:
                mpx[x, y] = (143, 240, 206, a)
    graded = Image.alpha_composite(graded, mint)

    # Violeta suave a la derecha (simetría con el avatar)
    purple = Image.new("RGBA", graded.size, (114, 107, 255, 0))
    ppx = purple.load()
    for y in range(bh):
        for x in range(bw):
            t = max(0.0, (x - bw * 0.82) / (bw * 0.18))
            if t <= 0:
                continue
            vert = 1.0 - abs((y / bh) - 0.4) / 0.55
            vert = max(0.0, min(1.0, vert))
            a = int(18 * t * vert)
            if a:
                ppx[x, y] = (114, 107, 255, a)
    graded = Image.alpha_composite(graded, purple)

    return graded.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(SRC).convert("RGB")
    graded = brand_grade(img)

    # Exportar tamaños responsivos
    for width in (480, 720, 960):
        h = int(width * graded.height / graded.width)
        scaled = graded.resize((width, h), Image.Resampling.LANCZOS)
        # Un toque de nitidez suave
        scaled = scaled.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=3))
        path = OUT / f"foto-sobre-mi-{width}.webp"
        scaled.save(path, "WEBP", quality=84, method=6)
        print(f"{path.name}: {path.stat().st_size // 1024} KB ({width}×{h})")

    # PNG de respaldo a 720
    h720 = int(720 * graded.height / graded.width)
    graded.resize((720, h720), Image.Resampling.LANCZOS).save(
        OUT / "foto-sobre-mi.png", optimize=True
    )
    print("Listo.")


if __name__ == "__main__":
    main()
