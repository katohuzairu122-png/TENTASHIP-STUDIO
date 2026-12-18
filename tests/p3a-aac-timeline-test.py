"""Metadata fixtures are synthetic; real media readback is a separate check."""
import contextlib,io,struct,sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'scripts'))
from p3a_aac_timeline import audio_edit_proof, validate_audio_packets, packet_report

def u(*values):return struct.pack('>'+'I'*len(values),*values)
def box(tag,data):return u(8+len(data))+tag+data

def fixture(final=512, edit_start=1024, edit_duration=20000, sample_count=939, media_extra=0, interior=1024, duplicate=False):
    hdr=b'\0'*4
    mvhd=box(b'mvhd',hdr+u(0,0,1000,20000))
    tkhd=box(b'tkhd',hdr+u(0,0,2,0,20000))
    elst=box(b'elst',hdr+u(1,edit_duration,edit_start)+struct.pack('>hh',1,0))
    stts=box(b'stts',hdr+u(2,938,interior,1,final))
    stsz=box(b'stsz',hdr+u(4,sample_count))
    mdhd=box(b'mdhd',hdr+u(0,0,48000,938*interior+final+media_extra))
    hdlr=box(b'hdlr',hdr+u(0)+b'soun')
    tr=box(b'trak',tkhd+box(b'edts',elst)+box(b'mdia',mdhd+hdlr+box(b'minf',box(b'stbl',stts+stsz))))
    return box(b'ftyp',b'isom')+box(b'moov',mvhd+tr+(tr if duplicate else b''))+box(b'mdat',b'x')

def packets(final=512):
    p=[{'pts':(i-1)*1024,'duration':1024} for i in range(939)]
    p[0]['side_data_list']=[{'side_data_type':'Skip Samples','skip_samples':1024,'discard_padding':0}]
    p[-1]['duration']=final
    return p

class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.path=Path(self.tmp.name)/'fixture.mp4'
    def tearDown(self): self.tmp.cleanup()
    def proof(self,**kwargs):
        self.path.write_bytes(fixture(**kwargs));return audio_edit_proof(self.path)
    def validate(self,p,**kwargs):
        self.path.write_bytes(fixture(**kwargs))
        with contextlib.redirect_stdout(io.StringIO()):return validate_audio_packets(p,self.path)
    def test_legacy_short_final(self):
        self.assertEqual(self.validate(packets())['containerEdit']['excludedStoredTailSamples'],0)
    def test_full_report_clipped_sample_table(self):
        result=self.validate(packets(1024))
        self.assertEqual(result['packets']['finalDuration'],1024);self.assertEqual(result['finalPresentedSamples'],512)
    def test_full_stored_tail_edit_excludes_padding(self):
        self.assertEqual(self.validate(packets(1024),final=1024)['containerEdit']['excludedStoredTailSamples'],512)
    def test_short_report_full_storage(self):
        self.assertEqual(self.validate(packets(),final=1024)['containerEdit']['excludedStoredTailSamples'],512)
    def test_invalid_pts(self):
        p=packets();p[3]['pts']+=1
        with self.assertRaisesRegex(RuntimeError,'AAC_PACKET_TIMELINE'):self.validate(p)
    def test_missing_duration(self):
        p=packets();del p[3]['duration']
        with self.assertRaisesRegex(RuntimeError,'AAC_PACKET_TIMELINE'):self.validate(p)
    def test_interior_duration(self):
        p=packets();p[7]['duration']=512
        with self.assertRaisesRegex(RuntimeError,'AAC_PACKET_TIMELINE'):self.validate(p)
    def test_priming(self):
        p=packets();p[0]['side_data_list']=[]
        with self.assertRaisesRegex(RuntimeError,'AAC_PRIMING'):self.validate(p)
    def test_packet_count(self):
        with self.assertRaisesRegex(RuntimeError,'AAC_PRIMING'):self.validate(packets()[:-1])
    def test_other_final_duration(self):
        with self.assertRaisesRegex(RuntimeError,'AAC_PACKET_TIMELINE'):self.validate(packets(511))
    def test_edit_start(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_EDIT_RANGE'):self.proof(edit_start=0)
    def test_edit_duration(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_EDIT_RANGE'):self.proof(edit_duration=20011)
    def test_inconsistent_media_duration(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_MEDIA_DURATION'):self.proof(media_extra=1)
    def test_stts_interior(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_STTS_TIMELINE'):self.proof(interior=1023)
    def test_sample_count(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_SAMPLE_COUNT'):self.proof(sample_count=938)
    def test_duplicate_audio_track(self):
        with self.assertRaisesRegex(RuntimeError,'MP4_AUDIO_TRACK_COUNT'):self.proof(duplicate=True)
    def test_truncated_box(self):
        self.path.write_bytes(fixture()[:-2])
        with self.assertRaisesRegex(RuntimeError,'MP4_TOP_LEVEL_BOUNDS'):audio_edit_proof(self.path)
    def test_bounded_diagnostic(self):
        p=packets();[x.update(duration='N/A') for x in p[1:]]
        r=packet_report(p);self.assertEqual(r['mismatchCount'],938);self.assertEqual(len(r['firstMismatches']),8)

if __name__=='__main__':unittest.main(verbosity=2)
