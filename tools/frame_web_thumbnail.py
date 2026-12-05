"""Place a website capture inside the portfolio's original black thumbnail frame."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

CANVAS = (1200, 675)
FRAME_ORIGIN = (177, 60)
FRAME_SIZE = (846, 532)
BORDER = 5
RADIUS = 10


def rounded_mask(size, radius):
    scale = 3
    mask = Image.new('L', (size[0] * scale, size[1] * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, mask.width - 1, mask.height - 1), radius=radius * scale, fill=255
    )
    return mask.resize(size, Image.Resampling.LANCZOS)


def frame_thumbnail(source, destination):
    canvas = Image.new('RGB', CANVAS, '#000000')
    canvas.paste('#454546', (*FRAME_ORIGIN, FRAME_ORIGIN[0] + FRAME_SIZE[0],
                           FRAME_ORIGIN[1] + FRAME_SIZE[1]), rounded_mask(FRAME_SIZE, RADIUS))
    inner = (FRAME_SIZE[0] - 2 * BORDER, FRAME_SIZE[1] - 2 * BORDER)
    with Image.open(source) as image:
        capture = ImageOps.fit(image.convert('RGB'), inner, Image.Resampling.LANCZOS)
    canvas.paste(capture, (FRAME_ORIGIN[0] + BORDER, FRAME_ORIGIN[1] + BORDER),
                 rounded_mask(inner, RADIUS - BORDER))
    destination = Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(destination, 'WEBP', quality=90, method=6)


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    parser.add_argument('destination')
    args = parser.parse_args()
    frame_thumbnail(args.source, args.destination)
