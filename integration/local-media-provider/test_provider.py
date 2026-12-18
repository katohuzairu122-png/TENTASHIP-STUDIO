import io, unittest, hashlib
from unittest.mock import patch
from PIL import Image, PngImagePlugin
from provider import normalize, scan, CAP, POLICY

def digest(b): return hashlib.sha256(b).hexdigest()
def fixture(fmt='PNG', size=(300, 300), **kwargs):
    b=io.BytesIO(); Image.new('RGB',size,(30,80,120)).save(b,format=fmt,**kwargs); return b.getvalue()
class RasterTests(unittest.TestCase):
    def test_png_pixels_and_metadata(self):
        meta=PngImagePlugin.PngInfo(); meta.add_text('Comment','private fixture')
        raw=fixture(pnginfo=meta); out=normalize(raw,'image/png',digest(raw))
        with Image.open(io.BytesIO(out)) as image:
            self.assertEqual(image.getpixel((1,1)),(30,80,120,255)); self.assertNotIn('Comment',image.info)
    def test_jpeg_metadata(self):
        exif=Image.Exif(); exif[270]='synthetic private text'; raw=fixture('JPEG',exif=exif)
        with Image.open(io.BytesIO(normalize(raw,'image/jpeg',digest(raw)))) as image:
            self.assertEqual(image.size,(300,300)); self.assertFalse(image.getexif())
    def test_webp_decode(self):
        raw=fixture('WEBP',lossless=True); out=normalize(raw,'image/webp',digest(raw))
        with Image.open(io.BytesIO(out)) as image: self.assertEqual(image.size,(300,300))
    def test_wrong_digest(self):
        raw=fixture(); self.assertRaises(ValueError,normalize,raw,'image/png','0'*64)
    def test_wrong_format(self):
        raw=fixture(); self.assertRaises(ValueError,normalize,raw,'image/jpeg',digest(raw))
    def test_small_dimensions(self):
        raw=fixture(size=(100,100)); self.assertRaises(ValueError,normalize,raw,'image/png',digest(raw))
    def test_large_dimensions(self):
        raw=fixture(size=(3201,200)); self.assertRaises(ValueError,normalize,raw,'image/png',digest(raw))
    def test_truncated(self):
        raw=fixture()[:40]; self.assertRaises(Exception,normalize,raw,'image/png',digest(raw))
    def test_oversize(self):
        raw=b'x'*(CAP+1); self.assertRaises(ValueError,normalize,raw,'image/png',digest(raw))
    def test_animation(self):
        b=io.BytesIO(); a=Image.new('RGB',(300,300)); a.save(b,format='PNG',save_all=True,append_images=[Image.new('RGB',(300,300),(1,2,3))],duration=100); raw=b.getvalue(); self.assertRaises(ValueError,normalize,raw,'image/png',digest(raw))
    def test_no_scanner(self):
        raw=fixture()
        with patch('provider.shutil.which',return_value=None): self.assertEqual(scan(raw,'image/png',digest(raw)),{'checksum':digest(raw),'policyVersion':POLICY,'malware':'UNAVAILABLE','content':'UNAVAILABLE'})
    def test_scanner_pass_does_not_approve(self):
        raw=fixture()
        with patch('provider.shutil.which',return_value='synthetic'),patch('provider.subprocess.run',return_value=subprocess_result(0)):
            self.assertEqual(scan(raw,'image/png',digest(raw))['content'],'UNAVAILABLE')
    def test_scanner_block(self):
        raw=fixture()
        with patch('provider.shutil.which',return_value='synthetic'),patch('provider.subprocess.run',return_value=subprocess_result(1)):
            self.assertEqual(scan(raw,'image/png',digest(raw))['malware'],'BLOCKED')
    def test_scanner_error(self):
        raw=fixture()
        with patch('provider.shutil.which',return_value='synthetic'),patch('provider.subprocess.run',return_value=subprocess_result(2)):
            self.assertEqual(scan(raw,'image/png',digest(raw))['malware'],'UNAVAILABLE')
def subprocess_result(code):
    from subprocess import CompletedProcess
    return CompletedProcess([],code)
if __name__=='__main__': unittest.main(verbosity=2)
