"""Build project WebP previews, preferring captures in public/img/sources.

Place original captures in sources/<project-stem>.jpg (or .jpeg, .png, .webp).
Captures override legacy GIF/PNG previews. Originals are never overwritten.
Requires Pillow: pip install Pillow.
"""
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

CAPTURE_SUFFIXES = ('.jpg', '.jpeg', '.png', '.webp')
LEGACY_SUFFIXES = ('.gif', '.png')
PREVIEW_WIDTHS = (320, 640, 960)
BACKGROUND = (246, 246, 244)
MAX_PREVIEW_BYTES = 100_000


def sources_in(directory: Path, suffixes: tuple[str, ...]) -> dict[str, Path]:
    """Choose one source per stem in suffix priority, then filename order."""
    if not directory.is_dir():
        return {}
    candidates = sorted(
        (path for path in directory.iterdir()
         if path.is_file() and path.suffix.lower() in suffixes),
        key=lambda path: (suffixes.index(path.suffix.lower()), path.name),
    )
    sources = {}
    for path in candidates:
        sources.setdefault(path.stem, path)
    return sources


def load_frame(source: Path) -> Image.Image:
    with Image.open(source) as image:
        if source.suffix.lower() == '.gif':
            # Preserve the legacy representative early frame.
            image.seek(min(10, image.n_frames - 1))
        frame = ImageOps.exif_transpose(image).convert('RGBA')
        background = Image.new('RGB', frame.size, BACKGROUND)
        background.paste(frame, mask=frame.getchannel('A'))
        return background


def make_preview(frame: Image.Image, requested_width: int) -> Image.Image:
    # Multiples of eight produce an exact 16:10 canvas. The image itself is
    # only reduced, so small legacy frames never gain invented resolution.
    width = max(8, min(requested_width, frame.width) // 8 * 8)
    height = width * 5 // 8
    content = frame.copy()
    content.thumbnail((width, height), Image.Resampling.LANCZOS)
    preview = Image.new('RGB', (width, height), BACKGROUND)
    preview.paste(content, ((width - content.width) // 2,
                           (height - content.height) // 2))
    return preview


def encode_preview(preview: Image.Image) -> bytes:
    """Keep every output below the site's byte budget, with quality <= 80."""
    candidate = preview
    while True:
        for quality in range(80, -1, -5):
            buffer = BytesIO()
            candidate.save(buffer, format='WEBP', quality=quality, method=6)
            data = buffer.getvalue()
            if len(data) < MAX_PREVIEW_BYTES:
                return data
        # High-entropy captures can exceed the budget even at low quality.
        # Reduce their dimensions without cropping any captured content.
        width = max(8, int(candidate.width * .9) // 8 * 8)
        candidate = preview.resize((width, width * 5 // 8),
                                   Image.Resampling.LANCZOS)


def prepare_images(image_dir: Path) -> None:
    sources = sources_in(image_dir, LEGACY_SUFFIXES)
    # A dedicated capture wins regardless of a legacy file's timestamp.
    sources.update(sources_in(image_dir / 'sources', CAPTURE_SUFFIXES))
    for stem, source in sorted(sources.items()):
        frame = load_frame(source)
        for width in PREVIEW_WIDTHS:
            data = encode_preview(make_preview(frame, width))
            (image_dir / f'{stem}-{width}.webp').write_bytes(data)
        (image_dir / f'{stem}.webp').write_bytes(data)


if __name__ == '__main__':
    prepare_images(Path(__file__).resolve().parents[1] / 'public' / 'img')
