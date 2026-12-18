"""Bounded inspection of the fixed, nonfragmented P3A MP4 audio timeline.
No general MP4 conformance, arbitrary media intake or production safety claim.
"""
import json
import struct
from pathlib import Path

CAP = 200 * 1024 * 1024
MOOV_CAP = 4 * 1024 * 1024
PLAYABLE = 960000
PRIMING = 1024
PACKETS = 939
FINAL_PRESENTED = 512


def require(ok, code):
    if not ok:
        raise RuntimeError(code)


def uint(b, at, width=4, signed=False):
    require(0 <= at <= len(b)-width, 'MP4_TRUNCATED_FIELD')
    return int.from_bytes(b[at:at+width], 'big', signed=signed)


def boxes(b):
    """Read immediate children; no recursion over untrusted box types."""
    i = 0
    out = []
    while i < len(b):
        require(len(out) < 4096 and len(b)-i >= 8, 'MP4_BOX_BOUNDS')
        n = uint(b, i)
        tag = b[i+4:i+8]
        head = 8
        if n == 1:
            n = uint(b, i+8, 8)
            head = 16
        elif n == 0:
            n = len(b)-i
        require(n >= head and n <= len(b)-i, 'MP4_BOX_BOUNDS')
        out.append((tag, b[i+head:i+n]))
        i += n
    return out


def one(children, name):
    found = [b for k,b in children if k == name]
    require(len(found) == 1, 'MP4_REQUIRED_BOX_'+name.decode('ascii'))
    return found[0]


def full(b, allowed=(0,)):
    require(len(b)>=4 and b[0] in allowed and b[1:4]==b'\0\0\0', 'MP4_FULL_BOX')
    return b[0]


def read_moov(path):
    path = Path(path)
    require(path.is_file() and not path.is_symlink(), 'MP4_FILE_REQUIRED')
    size = path.stat().st_size
    require(0 < size < CAP, 'MP4_FILE_SIZE')
    with path.open('rb') as f:
        i = 0
        found = None
        count = 0
        while i < size:
            count += 1
            require(count <= 4096 and size-i >= 8, 'MP4_TOP_LEVEL_BOUNDS')
            f.seek(i)
            header = f.read(8)
            require(len(header)==8, 'MP4_TRUNCATED_HEADER')
            n, tag = struct.unpack('>I4s', header)
            head = 8
            if n == 1:
                ext = f.read(8)
                require(len(ext)==8, 'MP4_TRUNCATED_HEADER')
                n = uint(ext,0,8)
                head = 16
            elif n == 0:
                n = size-i
            require(head <= n <= size-i, 'MP4_TOP_LEVEL_BOUNDS')
            require(tag != b'moof', 'MP4_FRAGMENTED_UNSUPPORTED')
            if tag == b'moov':
                require(found is None and n-head <= MOOV_CAP, 'MP4_MOOV_BOUNDS')
                found = f.read(n-head)
                require(len(found)==n-head, 'MP4_TRUNCATED_MOOV')
            i += n
    require(found is not None, 'MP4_MOOV_REQUIRED')
    return found


def time_fields(b):
    v = full(b,(0,1))
    return (uint(b,12),uint(b,16)) if v==0 else (uint(b,20),uint(b,24,8))


def audio_edit_proof(path):
    moov = boxes(read_moov(path))
    require(not any(k==b'mvex' for k,_ in moov), 'MP4_FRAGMENTED_UNSUPPORTED')
    scale,duration = time_fields(one(moov,b'mvhd'))
    require(scale>0 and duration==20*scale, 'MP4_MOVIE_DURATION')
    tracks = []
    for k,b in moov:
        if k!=b'trak': continue
        tr=boxes(b)
        md=boxes(one(tr,b'mdia'))
        h=one(md,b'hdlr');full(h)
        require(len(h)>=12,'MP4_HANDLER')
        if h[8:12]==b'soun':tracks.append((tr,md))
    require(len(tracks)==1,'MP4_AUDIO_TRACK_COUNT')
    tr,md=tracks[0]
    tk=one(tr,b'tkhd')
    require(len(tk)>=4 and tk[0] in (0,1),'MP4_TRACK_HEADER')
    track_duration=uint(tk,20) if tk[0]==0 else uint(tk,28,8)
    require(track_duration==20*scale,'MP4_AUDIO_TRACK_DURATION')
    rate,media_duration=time_fields(one(md,b'mdhd'))
    require(rate==48000,'MP4_AUDIO_TIMESCALE')
    el=one(boxes(one(tr,b'edts')),b'elst');version=full(el,(0,1))
    require(uint(el,4)==1 and len(el)==(20 if version==0 else 28),'MP4_AUDIO_EDIT_COUNT')
    if version==0:
        segment,media,rate_int,rate_frac=uint(el,8),uint(el,12,signed=True),uint(el,16,2,signed=True),uint(el,18,2,signed=True)
    else:
        segment,media,rate_int,rate_frac=uint(el,8,8),uint(el,16,8,signed=True),uint(el,24,2,signed=True),uint(el,26,2,signed=True)
    require(segment==20*scale and media==PRIMING and (rate_int,rate_frac)==(1,0),'MP4_AUDIO_EDIT_RANGE')
    st=boxes(one(boxes(one(md,b'minf')),b'stbl'))
    require(not any(k==b'ctts' for k,_ in st),'MP4_AUDIO_COMPOSITION_OFFSETS_UNSUPPORTED')
    ts=one(st,b'stts');full(ts);count=uint(ts,4)
    require(count in (1,2) and len(ts)==8+count*8,'MP4_AUDIO_STTS_SHAPE')
    runs=[(uint(ts,8+8*i),uint(ts,12+8*i)) for i in range(count)]
    require(runs in ([(938,1024),(1,512)],[(939,1024)],[(938,1024),(1,1024)]),'MP4_AUDIO_STTS_TIMELINE')
    total=sum(n*d for n,d in runs)
    require(media_duration==total and total in (PRIMING+PLAYABLE,PRIMING+PLAYABLE+512),'MP4_AUDIO_MEDIA_DURATION')
    sz=one(st,b'stsz');full(sz);fixed=uint(sz,4);n=uint(sz,8)
    require(n==PACKETS and len(sz)==12+(0 if fixed else 4*n),'MP4_AUDIO_SAMPLE_COUNT')
    require(fixed>0 or all(uint(sz,12+4*i)>0 for i in range(n)),'MP4_AUDIO_EMPTY_SAMPLE')
    return {'movieTimescale':scale,'trackDurationMovieTicks':track_duration,'mediaTimescale':rate,
            'mediaDurationSamples':media_duration,'editMediaStartSamples':media,'editDurationMovieTicks':segment,
            'editRate':1,'storedPacketCount':n,'storedFinalDurationSamples':runs[-1][1],
            'playableSamples':PLAYABLE,'excludedStoredTailSamples':total-PRIMING-PLAYABLE}


def packet_report(packets):
    def val(v):
        try:
            if isinstance(v,bool):return None
            if isinstance(v,int):return v
            if isinstance(v,str) and len(v)<24 and str(int(v))==v:return int(v)
        except (ValueError,OverflowError):pass
        return None
    require(isinstance(packets,list) and len(packets)<=2000 and all(isinstance(x,dict) for x in packets),'AAC_PACKET_REPORT_BOUNDS')
    mismatches=[];count=0
    for i,x in enumerate(packets):
        pts=val(x.get('pts'));dur=val(x.get('duration'))
        expected=(512,1024) if i==PACKETS-1 else (1024,)
        if pts!=(i-1)*1024 or dur not in expected:
            count+=1
            if len(mismatches)<8:mismatches.append({'index':i,'pts':pts,'duration':dur})
    first=packets[0] if packets else {};last=packets[-1] if packets else {}
    side=first.get('side_data_list',[])
    priming=isinstance(side,list) and any(isinstance(x,dict) and x.get('side_data_type')=='Skip Samples' and val(x.get('skip_samples'))==PRIMING and val(x.get('discard_padding'))==0 for x in side)
    return {'packetCount':len(packets),'firstPts':val(first.get('pts')),'firstDuration':val(first.get('duration')),
            'primingVerified':priming,'finalPts':val(last.get('pts')),'finalDuration':val(last.get('duration')),
            'mismatchCount':count,'firstMismatches':mismatches}


def validate_audio_packets(packets,path):
    report=packet_report(packets)
    try:
        require(report['packetCount']==PACKETS and report['firstPts']==-PRIMING and report['firstDuration']==PRIMING and report['primingVerified'],'AAC_PRIMING')
        require(report['mismatchCount']==0 and report['finalPts']==PLAYABLE-FINAL_PRESENTED,'AAC_PACKET_TIMELINE')
        proof=audio_edit_proof(path)
        # FFprobe may report codec frame duration rather than clipped presentation
        # at the final packet. Exact playback extent is independently proved above.
        require(report['finalDuration'] in (FINAL_PRESENTED,1024),'AAC_FINAL_DURATION')
    except RuntimeError as e:
        print('P3A_AAC_DIAGNOSTIC '+json.dumps({'status':'BLOCKED','reason':str(e),'packets':report},separators=(',',':')),flush=True)
        raise
    evidence={'packets':report,'containerEdit':proof,'finalPresentedSamples':FINAL_PRESENTED}
    print('P3A_AAC_DIAGNOSTIC '+json.dumps({'status':'PASS_PACKET_AND_EDIT',**evidence},separators=(',',':')),flush=True)
    return evidence
