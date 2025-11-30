# tests/test_compressor.py
import os
from compressor import compress_image_bytes
from PIL import Image

SAMPLE = os.path.join(os.path.dirname(__file__), 'sample.jpg')


def test_compress_presets():
    """Test image compression for all platform presets."""
    # Create a tiny image in memory if no sample file exists
    if not os.path.exists(SAMPLE):
        img = Image.new('RGB', (64, 64), color=(123, 222, 100))
        img.save(SAMPLE, format='JPEG')

    # Read the sample image
    with open(SAMPLE, 'rb') as f:
        image_bytes = f.read()

    # Test compression for multiple platforms
    for platform in ['instagram', 'facebook', 'whatsapp', 'x', 'default_lossless']:
        result = compress_image_bytes(image_bytes, platform=platform)
        assert hasattr(result, 'bytes')
        assert len(result.bytes) > 0, f"Compression failed for {platform}"
