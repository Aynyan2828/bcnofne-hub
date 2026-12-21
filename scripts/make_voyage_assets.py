#!/usr/bin/env python3
"""航海タブの素材を作る。元は Hakobune の宣伝動画 v5 の版画素材（ChatGPT で描いた AYN の世界）。

使い方: python3 scripts/make_voyage_assets.py <動画の v5 素材フォルダ>
出る物: src/assets/voyage/*.webp（要: pip install pillow）
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

SRC = Path(sys.argv[1]).expanduser()
OUT = Path(__file__).resolve().parent.parent / "src/assets/voyage"
PAPER = (250, 240, 214)


def cutout(name: str, height: int, border: int) -> None:
    """切り抜き絵に、紙の白フチを付ける（下端はフチを付けず、紙の折り目にする）"""
    im = Image.open(SRC / f"{name}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    big = Image.new("RGBA", (im.width + border * 2, im.height + border), (0, 0, 0, 0))
    big.paste(im, (border, border))
    edge = big.getchannel("A").filter(ImageFilter.MaxFilter(border * 2 - 1)).filter(ImageFilter.GaussianBlur(1))
    paper = Image.new("RGBA", big.size, PAPER + (0,))
    paper.putalpha(edge)
    paper.alpha_composite(big)
    paper.save(OUT / f"{name.replace('prop_', '')}.webp", quality=84, method=6)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    sea = Image.open(SRC / "tex_sea.png").convert("RGB").resize((1024, 1024), Image.LANCZOS)
    # 船と港を主役にするため、海の色の差を少しだけ寝かせる
    sea = Image.blend(sea, Image.new("RGB", sea.size, (22, 84, 150)), 0.3)
    sea.save(OUT / "sea.webp", quality=62, method=6)
    planks = Image.open(SRC / "tex_planks.png").convert("RGB").resize((512, 512), Image.LANCZOS)
    planks.save(OUT / "planks.webp", quality=70, method=6)
    cutout("prop_light", 720, 14)
    cutout("prop_buoy_r", 260, 8)
    cutout("prop_buoy_b", 260, 8)
    for p in sorted(OUT.glob("*.webp")):
        print(p.name, Image.open(p).size, p.stat().st_size)


if __name__ == "__main__":
    main()
