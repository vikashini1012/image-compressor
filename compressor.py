from PIL import Image
import zlib


# Quality settings per platform
PLATFORM_QUALITY = {
    'facebook': 70,
    'instagram': 60,
    'whatsapp': 50,
    'twitter': 65,
    'default': 70
}


def compress_image(input_path, output_path, platform='default'):
    """JPEG compression (Deflate-like approach using Pillow quality reduction)."""
    quality = PLATFORM_QUALITY.get(platform, 70)
    img = Image.open(input_path)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    img.save(output_path, format="JPEG", optimize=True, quality=quality)


def compress_with_vp8(input_path, output_path):
    """WEBP compression using VP8 codec."""
    img = Image.open(input_path)
    img.save(output_path, format="WEBP", quality=70, method=6)


def compress_with_deflate_bytes(input_path, output_path):
    """Alternative pure DEFLATE binary compression (zlib)."""
    with open(input_path, 'rb') as f:
        data = f.read()
    compressed = zlib.compress(data, level=9)
    with open(output_path, 'wb') as f:
        f.write(compressed)
