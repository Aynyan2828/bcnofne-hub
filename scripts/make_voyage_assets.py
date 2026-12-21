#!/usr/bin/env python3
"""航海タブの素材を作る。元は Hakobune の宣伝動画 v5 の版画素材（ChatGPT で描いた AYN の世界）。

使い方: python3 scripts/make_voyage_assets.py <動画の v5 素材フォルダ> <港の絵フォルダ（a.png・b.png）>
港の絵は ChatGPT に灯台を見本に描かせた、緑背景に 3 つずつの 2 枚（頼んだ文は同じフォルダの a.txt・b.txt）。
出る物: src/assets/voyage/*.webp（要: pip install pillow）
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

SRC = Path(sys.argv[1]).expanduser()
HARBORS = Path(sys.argv[2]).expanduser()
OUT = Path(__file__).resolve().parent.parent / "src/assets/voyage"
PAPER = (250, 240, 214)


def unkey(im: Image.Image) -> Image.Image:
    """緑背景を抜いて、縁に残る緑も落とす"""
    r, g, b = im.convert("RGB").split()
    rb = ImageChops.lighter(r, b)
    alpha = ImageChops.subtract(g, rb).point(lambda v: max(0, min(255, round((95 - v) * 255 / 60))))
    return Image.merge("RGBA", (r, ImageChops.darker(g, rb), b, alpha))


def cutout(name: str, height: int, border: int, im: "Image.Image | None" = None) -> None:
    """切り抜き絵に、紙の白フチを付ける（下端はフチを付けず、紙の折り目にする）"""
    im = im or Image.open(SRC / f"{name}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    big = Image.new("RGBA", (im.width + border * 2, im.height + border), (0, 0, 0, 0))
    big.paste(im, (border, border))
    edge = big.getchannel("A").filter(ImageFilter.MaxFilter(border * 2 - 1)).filter(ImageFilter.GaussianBlur(1))
    paper = Image.new("RGBA", big.size, PAPER + (0,))
    paper.putalpha(edge)
    paper.alpha_composite(big)
    paper.save(OUT / f"{name.replace('prop_', '')}.webp", quality=84, method=6)


def figures(sheet: str, names: "tuple[str, ...]") -> None:
    """横一列に並んだあゆにゃんを、間のすき間で切り分ける"""
    im = unkey(Image.open(HARBORS / f"{sheet}.png"))
    cols = im.getchannel("A").point(lambda a: 255 if a > 60 else 0).resize((im.width, 1), Image.BOX).tobytes()
    runs, start = [], None
    for x, v in enumerate(cols + b"\0"):
        if v and start is None:
            start = x
        elif not v and start is not None:
            if x - start > 40:
                runs.append((start, x))
            start = None
    if len(runs) != len(names):
        raise SystemExit(f"{sheet}.png: {len(names)} 人のはずが {len(runs)} 人に切れた {runs}")
    for (a, b), name in zip(runs, names):
        cutout(f"ayn_{name}", 640, 11, im.crop((a, 0, b, im.height)))


def ship() -> None:
    """船の設計図（ship.png。真横・斜め・真後ろの 3 面）から、立体に貼る絵を切り出す。座標は幅 1500 に縮めた時の物"""
    src = Image.open(HARBORS / "ship.png").convert("RGB")
    k = src.width / 1500

    def crop(box, size, fill=None):
        im = unkey(src.crop(tuple(round(v * k) for v in box))).resize(size, Image.LANCZOS)
        if fill:  # 緑だった所を船の紺で埋める（貼った時に縁へ抜けた色を出さん）
            back = Image.new("RGBA", size, fill + (255,))
            back.alpha_composite(im)
            im = back.convert("RGB")
        return im

    crop((30, 425, 490, 700), (736, 440), (18, 48, 92)).save(OUT / "ship_side.webp", quality=84, method=6)
    crop((1118, 488, 1478, 706), (480, 290), (18, 48, 92)).save(OUT / "ship_stern.webp", quality=82, method=6)
    crop((1150, 196, 1446, 378), (560, 344)).save(OUT / "ship_sail.webp", quality=84, method=6)
    crop((205, 441, 287, 513), (246, 216), (150, 30, 24)).save(OUT / "ship_wall.webp", quality=82, method=6)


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
    for sheet, names in (("a", ("phone", "radio", "guitar")), ("b", ("signal", "engine", "helm"))):
        im = Image.open(HARBORS / f"{sheet}.png")
        for i, name in enumerate(names):
            cutout(name, 620, 12, unkey(im.crop((im.width * i // 3, 0, im.width * (i + 1) // 3, im.height))))
    figures("ayn1", ("phone", "radio", "guitar", "signal"))
    figures("ayn2", ("engine", "helm", "lighthouse"))
    ship()
    for p in sorted(OUT.glob("*.webp")):
        print(p.name, Image.open(p).size, p.stat().st_size)


if __name__ == "__main__":
    main()
