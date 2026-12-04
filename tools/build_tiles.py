#!/usr/bin/env python3
"""Build the Leaflet tile pyramid for the official "Great State of Leonida" poster.

Input : Rockstar's printable poster JPG (5775 x 7900, CMYK, GRACoL2013 ICC profile),
        taken from https://www.rockstargames.com/VI/media  ->  "Leonida Map & Cover Art Poster".
Output: map/tiles/{z}/{x}/{y}.webp  +  map/preview.jpg

All marker coordinates in data/markers.json live in "poster units": the pixel space of
Rockstar's 2805 x 3840 RGB preview of the same poster. The printable file is slightly
differently scaled (frame edges differ by ~0.2 %), so it is mapped into poster units with
an affine transform measured from the frame edges, then rendered at SCALE px per unit.

The deepest level (z6, 4 px per unit) is rendered straight from the printable file and
sharpened slightly, so zooming in shows the poster's full detail instead of a blown-up z5.
Zoom levels z0-z5 keep their old pixel grid (z5 = 2 px per unit), so all coordinates stay valid.

Usage:
    python3 -I tools/build_tiles.py /path/to/Leonida_Map_Poster_Printable.jpg map

Run with `-I` and pass paths as arguments: the input is a downloaded, untrusted file.
"""
import io
import math
import os
import sys

from PIL import Image, ImageCms, ImageFilter

Image.MAX_IMAGE_PIXELS = None

POSTER_W, POSTER_H = 2805, 3840      # poster units (= pixels of the RGB preview)
SCALE = 4                            # canvas pixels per poster unit at the deepest zoom (z6)
MAX_Z = 6                            # deepest tile zoom level
TILE = 256
WEBP_QUALITY = 86                    # z0-z5
WEBP_QUALITY_MAX = 82                # z6 (four times the tiles, detail comes from the source)

# Affine measured from the black frame of the poster:  unit = A * print_px + B
AX, BX = 0.4867, -2.4
AY, BY = 0.4869, -2.9


def load_rgb(path):
    full = Image.open(path)
    if full.mode != "CMYK":
        return full.convert("RGB")
    icc = full.info.get("icc_profile")
    if not icc:
        raise SystemExit("CMYK poster without ICC profile: refusing a naive conversion")
    src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
    srgb = ImageCms.createProfile("sRGB")
    # relative colorimetric + black point compensation matches Rockstar's RGB preview best
    return ImageCms.profileToProfile(
        full, src, srgb, outputMode="RGB", renderingIntent=1,
        flags=ImageCms.Flags.BLACKPOINTCOMPENSATION,
    )


def to_canvas(rgb):
    w, h = POSTER_W * SCALE, POSTER_H * SCALE
    # output (u, v) -> unit (u/SCALE, v/SCALE) -> print px ((unit - B) / A)
    a = 1.0 / (AX * SCALE)
    c = -BX / AX
    e = 1.0 / (AY * SCALE)
    f = -BY / AY
    return rgb.transform((w, h), Image.AFFINE, (a, 0, c, 0, e, f), resample=Image.BICUBIC)


def write_tiles(canvas, out_dir):
    total = 0
    count = 0
    pad_color = canvas.getpixel((canvas.width - 3, canvas.height // 2))
    for z in range(MAX_Z, -1, -1):
        f = 2 ** (MAX_Z - z)
        w, h = math.ceil(canvas.width / f), math.ceil(canvas.height / f)
        if f == 1:
            # deepest level: straight from the print, lightly sharpened against the bicubic upsampling
            level = canvas.filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
        else:
            level = canvas.resize((w, h), Image.LANCZOS)
        quality = WEBP_QUALITY_MAX if f == 1 else WEBP_QUALITY
        for ty in range(math.ceil(h / TILE)):
            for tx in range(math.ceil(w / TILE)):
                box = (tx * TILE, ty * TILE, min((tx + 1) * TILE, w), min((ty + 1) * TILE, h))
                tile = level.crop(box)
                if tile.size != (TILE, TILE):
                    padded = Image.new("RGB", (TILE, TILE), pad_color)
                    padded.paste(tile, (0, 0))
                    tile = padded
                d = os.path.join(out_dir, "tiles", str(z), str(tx))
                os.makedirs(d, exist_ok=True)
                p = os.path.join(d, f"{ty}.webp")
                tile.save(p, "WEBP", quality=quality, method=6)
                total += os.path.getsize(p)
                count += 1
        print(f"z{z}: {math.ceil(w / TILE)} x {math.ceil(h / TILE)} tiles", flush=True)
        del level
    print(f"{count} tiles, {total / 1e6:.1f} MB")


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    src, out_dir = sys.argv[1], sys.argv[2]
    rgb = load_rgb(src)
    canvas = to_canvas(rgb)
    del rgb
    os.makedirs(out_dir, exist_ok=True)
    preview = canvas.resize((1500, round(1500 * POSTER_H / POSTER_W)), Image.LANCZOS)
    preview.save(os.path.join(out_dir, "preview.jpg"), quality=84, optimize=True, progressive=True)
    write_tiles(canvas, out_dir)


if __name__ == "__main__":
    main()
