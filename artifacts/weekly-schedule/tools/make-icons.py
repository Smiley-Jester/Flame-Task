"""Generates the PWA icons (needs Pillow). Run from the project root:

    python3 tools/make-icons.py

Design: solid accent square (no transparency, no pre-rounded corners; iOS rounds it),
a white calendar page with a blue header band and a moon cut into the page.
"""
from pathlib import Path

from PIL import Image, ImageDraw

INK = (36, 59, 100)
BLUE = (120, 152, 200)
WHITE = (255, 255, 255)

SS = 4  # supersampling for clean edges


def draw_icon(size: int) -> Image.Image:
    n = size * SS
    img = Image.new("RGB", (n, n), INK)
    d = ImageDraw.Draw(img)

    def px(v: float) -> int:
        return round(v * n)

    # calendar body
    left, top, right, bottom = 0.22, 0.27, 0.78, 0.79
    radius = px(0.035)
    d.rounded_rectangle((px(left), px(top), px(right), px(bottom)), radius=radius, fill=WHITE)
    # header band
    d.rounded_rectangle((px(left), px(top), px(right), px(top + 0.13)), radius=radius, fill=BLUE)
    d.rectangle((px(left), px(top + 0.08), px(right), px(top + 0.13)), fill=BLUE)
    # binder rings
    for cx in (0.37, 0.63):
        d.rounded_rectangle(
            (px(cx - 0.022), px(0.20), px(cx + 0.022), px(0.33)),
            radius=px(0.022),
            fill=WHITE,
        )

    # moon: ink disc minus an offset white disc
    mx, my, mr = 0.50, 0.575, 0.115
    moon = Image.new("L", (n, n), 0)
    md = ImageDraw.Draw(moon)
    md.ellipse((px(mx - mr), px(my - mr), px(mx + mr), px(my + mr)), fill=255)
    cut = Image.new("L", (n, n), 0)
    cd = ImageDraw.Draw(cut)
    cr = mr * 0.82
    cd.ellipse((px(mx + 0.045 - cr), px(my - 0.03 - cr), px(mx + 0.045 + cr), px(my - 0.03 + cr)), fill=255)
    crescent = Image.composite(Image.new("L", (n, n), 0), moon, cut)
    img.paste(Image.new("RGB", (n, n), INK), (0, 0), crescent)

    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    out = Path("public")
    (out / "icons").mkdir(parents=True, exist_ok=True)
    for size in (180, 192, 512):
        draw_icon(size).save(out / "icons" / f"icon-{size}.png", optimize=True)
    draw_icon(180).save(out / "apple-touch-icon.png", optimize=True)
    print("icons written")


if __name__ == "__main__":
    main()
