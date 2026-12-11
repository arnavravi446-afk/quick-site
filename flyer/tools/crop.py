"""Cut each product out of the printed flyer photos.

Usage (from anywhere):  python crop.py [--sheet out.png]
Reads  ../src/page1-4.webp  and  crops.json,  writes  ../img/<id>.webp.
Next week: replace the src photos, adjust crops.json, run again.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageDraw

HERE = Path(__file__).resolve().parent
SRC, OUT = HERE.parent / "src", HERE.parent / "img"
SIZE = 480  # longest side of each output, px


def boxes():
    cfg = json.loads((HERE / "crops.json").read_text(encoding="utf-8"))
    out = {}
    for g in cfg["grids"]:
        for r, ids in enumerate(g["ids"]):
            y1, y2 = g["rows"][r]
            for c, pid in enumerate(ids):
                x1, x2 = g["cols"][c]
                out[pid] = [g["page"], x1, y1, x2, y2]
    out.update(cfg["boxes"])
    return out


def clean(im):
    """Lift the paper's grey cast to white and give the print a little punch."""
    a = np.asarray(im).astype(np.float32)
    lo, hi = a.min(axis=2), a.max(axis=2)
    paper = np.clip((lo - 172) / 38, 0, 1) * np.clip((44 - (hi - lo)) / 26, 0, 1)
    a = a + (255 - a) * paper[..., None]
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.12)
    return ImageEnhance.Sharpness(im).enhance(1.4)


def fit(im):
    w, h = im.size
    k = SIZE / max(w, h)
    return im.resize((round(w * k), round(h * k)), Image.Resampling.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    pages = {n: Image.open(SRC / f"page{n}.webp").convert("RGB") for n in range(1, 5)}
    made = []
    for pid, (p, x1, y1, x2, y2) in boxes().items():
        im = fit(clean(pages[p].crop((x1, y1, x2, y2))))
        im.save(OUT / f"{pid}.webp", "WEBP", quality=80, method=6)
        made.append((pid, im))
    print(f"{len(made)} crops written to {OUT}")
    if "--sheet" in sys.argv:
        cols, t = 10, 150
        rows = -(-len(made) // cols)
        sheet = Image.new("RGB", (cols * t, rows * (t + 14)), (60, 60, 60))
        d = ImageDraw.Draw(sheet)
        for i, (pid, im) in enumerate(made):
            x, y = (i % cols) * t, (i // cols) * (t + 14)
            th = im.copy(); th.thumbnail((t - 4, t - 4)); sheet.paste(th, (x + 2, y + 2))
            d.text((x + 3, y + t - 1), pid[:22], fill=(255, 255, 0))
        sheet.save(sys.argv[sys.argv.index("--sheet") + 1])


if __name__ == "__main__":
    main()
