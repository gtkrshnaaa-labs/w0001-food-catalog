from pathlib import Path
from PIL import Image

FOLDER = Path(__file__).resolve().parent.parent / 'assets/images/food'
SIZE = (720, 720)
COLORS = 256

for path in sorted(FOLDER.glob('*.png')):
    with Image.open(path) as image:
        rgba = image.convert('RGBA')
        if rgba.size != SIZE:
            rgba = rgba.resize(SIZE, Image.Resampling.LANCZOS)
        quantized = rgba.quantize(
            colors=COLORS,
            method=Image.Quantize.FASTOCTREE,
            dither=Image.Dither.FLOYDSTEINBERG,
        )
        quantized.save(path, optimize=True, compress_level=9)
        print(f'{path.name}: {path.stat().st_size // 1024}KB')
