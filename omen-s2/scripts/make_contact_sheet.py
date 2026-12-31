#!/usr/bin/env python3
"""Builds the 12-frame 4x3 contact sheet (out/contact-sheet.png) with frame numbers.

Expects frame PNGs rendered by Remotion into out/frames (element-XXXX.png).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

FRAMES = [30, 110, 195, 255, 315, 430, 530, 560, 700, 900, 970, 1120]
COLS, ROWS = 4, 3
CELL_W, CELL_H = 480, 270
PAD = 10
LABEL_H = 30
HEADER_H = 46

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
FRAME_DIR = os.path.join(ROOT, "out", "frames")
OUT = os.path.join(ROOT, "out", "contact-sheet.png")

def find_frame(n: int) -> str:
    # Remotion writes element-<frame>.<ext>, padded to the highest frame digits.
    cands = glob.glob(os.path.join(FRAME_DIR, "*.png")) + glob.glob(os.path.join(FRAME_DIR, "*.jpg"))
    for p in cands:
        m = re.search(r"(\d+)\.[a-zA-Z]+$", os.path.basename(p))
        if m and int(m.group(1)) == n:
            return p
    # fallback: explicit patterns
    for pat in (f"element-{n:04d}.png", f"element-{n:03d}.png", f"element-{n}.png", f"element-{n:04d}.jpg"):
        p = os.path.join(FRAME_DIR, pat)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(f"frame {n} not found in {FRAME_DIR}")

def load_font(size: int):
    for f in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
    ):
        if os.path.exists(f):
            try:
                return ImageFont.truetype(f, size)
            except Exception:
                pass
    return ImageFont.load_default()

def main():
    W = PAD + COLS * (CELL_W + PAD)
    H = HEADER_H + PAD + ROWS * (CELL_H + LABEL_H + PAD) + PAD
    sheet = Image.new("RGB", (W, H), (9, 5, 16))
    draw = ImageDraw.Draw(sheet)
    font_title = load_font(24)
    font_label = load_font(18)
    draw.text((PAD + 4, 12), "OMENSMP SEASON 2 - CONTACT SHEET (1200 frames @ 60 fps)", fill=(255, 255, 255), font=font_title)

    for i, n in enumerate(FRAMES):
        r, c = divmod(i, COLS)
        x = PAD + c * (CELL_W + PAD)
        y = HEADER_H + PAD + r * (CELL_H + LABEL_H + PAD)
        img = Image.open(find_frame(n)).convert("RGB")
        img = img.resize((CELL_W, CELL_H), Image.LANCZOS)
        sheet.paste(img, (x, y))
        # frame label bar
        draw.rectangle([x, y + CELL_H, x + CELL_W, y + CELL_H + LABEL_H], fill=(20, 10, 34))
        draw.text((x + 10, y + CELL_H + 6), f"FRAME {n}  |  {n/60:.2f}s", fill=(251, 191, 36), font=font_label)
        draw.rectangle([x, y, x + CELL_W - 1, y + CELL_H - 1], outline=(124, 58, 237), width=2)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    sheet.save(OUT)
    print(f"wrote {OUT} ({W}x{H}) from {len(FRAMES)} frames")

if __name__ == "__main__":
    main()
