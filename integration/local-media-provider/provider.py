"""Offline raster rehearsal only. Never a production provider or content approval.
Read bounded binary stdin; only verified normalized bytes or metadata go to stdout.
"""
import hashlib, io, json, shutil, subprocess, sys, tempfile, warnings
from pathlib import Path
from PIL import Image, ImageOps, ImageFile

CAP = 3 * 1024 * 1024
FORMATS = {'image/png': 'PNG', 'image/jpeg': 'JPEG', 'image/webp': 'WEBP'}
POLICY = 'TIDCS-LOCAL-RASTER-REHEARSAL-NOT-APPROVED'
Image.MAX_IMAGE_PIXELS = 3200 * 3200
ImageFile.LOAD_TRUNCATED_IMAGES = False
warnings.simplefilter('error', Image.DecompressionBombWarning)

def verify_input(raw, mime, checksum):
    if mime not in FORMATS or not 0 < len(raw) <= CAP or hashlib.sha256(raw).hexdigest() != checksum:
        raise ValueError('invalid raster input')

def dimensions(image, mime):
    if image.format != FORMATS[mime] or getattr(image, 'n_frames', 1) != 1 or not all(200 <= d <= 3200 for d in image.size):
        raise ValueError('invalid format, dimensions or animation')

def normalize(raw, mime, checksum):
    verify_input(raw, mime, checksum)
    with Image.open(io.BytesIO(raw)) as probe:
        dimensions(probe, mime)
        probe.verify()
    with Image.open(io.BytesIO(raw)) as source:
        dimensions(source, mime)
        source.load()
        oriented = ImageOps.exif_transpose(source)
        mode = 'RGB' if mime == 'image/jpeg' else 'RGBA'
        # A fresh image owns only pixels, not source metadata (EXIF, ICC, XMP, text).
        pixels = oriented.convert(mode)
        clean = Image.new(mode, pixels.size)
        clean.paste(pixels)
        output = io.BytesIO()
        options = {'quality': 90} if mime == 'image/jpeg' else {'lossless': True} if mime == 'image/webp' else {}
        clean.save(output, format=FORMATS[mime], **options)
        result = output.getvalue()
    if not 0 < len(result) <= CAP:
        raise ValueError('normalized size exceeds cap')
    with Image.open(io.BytesIO(result)) as check:
        dimensions(check, mime)
        check.load()
        if any(k in check.info for k in ('exif', 'icc_profile', 'xmp', 'comment', 'XML:com.adobe.xmp')):
            raise ValueError('metadata remains')
    return result

def scan(raw, mime, checksum):
    verify_input(raw, mime, checksum)
    # No cloud credentials or network provider, no content PASS under any outcome.
    malware = 'UNAVAILABLE'
    tool = shutil.which('clamscan')
    if tool:
        try:
            with tempfile.TemporaryDirectory(prefix='tidcs-scan-') as d:
                p = Path(d) / 'raster.bin'
                p.write_bytes(raw)
                r = subprocess.run([tool, '--no-summary', str(p)], stdin=subprocess.DEVNULL,
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                   timeout=15, check=False)
                malware = {0: 'PASS', 1: 'BLOCKED'}.get(r.returncode, 'UNAVAILABLE')
        except (OSError, subprocess.SubprocessError):
            pass
    return {'checksum': checksum, 'policyVersion': POLICY, 'malware': malware, 'content': 'UNAVAILABLE'}

def main():
    try:
        if len(sys.argv) != 4:
            raise ValueError('invalid command')
        action, mime, checksum = sys.argv[1:]
        raw = sys.stdin.buffer.read(CAP + 1)
        if action == 'normalize':
            sys.stdout.buffer.write(normalize(raw, mime, checksum))
        elif action == 'screen':
            sys.stdout.write(json.dumps(scan(raw, mime, checksum)))
        else:
            raise ValueError('invalid command')
    except Exception:
        print('Local raster rehearsal refused input or processing failed.', file=sys.stderr)
        return 2
    return 0

if __name__ == '__main__':
    sys.exit(main())
