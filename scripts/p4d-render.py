"""Source-bound local audiovisual compositor. No host, provider or publication authority."""
import argparse,array,hashlib,json,math,os,re,shutil,subprocess,sys,tempfile,threading,time
from fractions import Fraction
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageChops,ImageStat,features
from p3a_aac_timeline import boxes,one,full,uint,read_moov,time_fields
ROOT=Path(__file__).resolve().parents[1]
NOTICE='LOCAL CANDIDATE — NOT APPROVED FOR PUBLICATION'
CAP=200*1024*1024
FLAGS=dict(publicationBlocked=True,providerAuthorized=False,releaseReady=False,hostAuthorityVerified=False,approvedCharacterVerified=False,speechOriginVerified=False,formalAcceptance='BLOCKED')
def require(ok,code):
    if not ok:raise RuntimeError(code)
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def dump(p,obj):
    with p.open('x',encoding='utf-8',newline='\n') as f:json.dump(obj,f,ensure_ascii=False,indent=2);f.write('\n');f.flush();os.fsync(f.fileno())
def read(p,cap):
    require(p.is_file() and not p.is_symlink() and 0<p.stat().st_size<=cap,'INPUT_FILE_LIMIT')
    return p.read_bytes()
def tool(n):
    p=shutil.which(n);require(p is not None,'MISSING_EXECUTABLE: '+n);return p
def call(n,args,timeout=180,limit=8*1024*1024):
    # Output collected in bounded temporary files, not an unbounded PIPE.
    with tempfile.TemporaryFile() as out,tempfile.TemporaryFile() as err:
        p=subprocess.run([tool(n),*map(str,args)],stdin=subprocess.DEVNULL,stdout=out,stderr=err,timeout=timeout)
        require(p.returncode==0 and out.tell()<=limit and err.tell()<=1024*1024,'PROCESS_FAILED: '+n)
        out.seek(0);return out.read()
COMMON=['-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','file,pipe','-n']
def fontfile(path):
    choices=[Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/'segoeui.ttf',Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')]
    f=Path(path) if path else next((x for x in choices if x.is_file()),None)
    require(f is not None and f.is_file() and f.stat().st_size<=20*1024*1024,'LOCAL_FONT_REQUIRED')
    return f.resolve()
def plan(src):
    raw=call('node',[ROOT/'scripts/p4d-plan.mjs',src/'workspace.json',src/'audio.json',src/'narration.wav',src/'rig'],45,32*1024*1024)
    p=json.loads(raw);m=p['manifest'];n=m['frames'];require(1<=n<=3600 and len(p['states'])==n and all(s['frame']==i for i,s in enumerate(p['states'])) and m['outputSamples']==n*1600 and m['sourceSamples']==n*735,'PLAN_LENGTH')
    return p
def copy_inputs(workspace,audio,wav,rig,src):
    src.mkdir();rd=src/'rig';rd.mkdir()
    for p,name,cap in [(workspace,'workspace.json',4*1024*1024),(audio,'audio.json',256*1024),(wav,'narration.wav',6*1024*1024)]:
        (src/name).write_bytes(read(Path(p),cap))
    r=Path(rig);raw=read(r/'definition.json',256*1024);d=json.loads(raw);parts=d.get('parts')
    require(isinstance(parts,list) and 1<=len(parts)<=16,'RIG_PART_COUNT');(rd/'definition.json').write_bytes(raw)
    names=set()
    for part in parts:
        name=part.get('assetRef');require(isinstance(name,str) and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{0,79}',name) and name not in names,'RIG_ASSET_REF')
        names.add(name);(rd/(name+'.png')).write_bytes(read(r/(name+'.png'),4*1024*1024))
def renderer(p,src,font):
    m=p['manifest'];w,h=m['canvas']['width'],m['canvas']['height'];locale=m['locale']
    rtl=locale in ('ar','ur');require(not rtl or features.check('raqm'),'RTL_SHAPER_REQUIRED')
    doc={s['id']:s['doc'] for s in p['scenes']};parts={s['partId']:s for s in p['parts']}
    images={}
    for key,v in parts.items():
        with Image.open(src/'rig'/(v['assetRef']+'.png')) as im:
            require(im.format=='PNG' and im.size==(v['width'],v['height']) and not getattr(im,'is_animated',False),'RIG_IMAGE_FORMAT');images[key]=im.convert('RGBA')
    fs={};cache={}
    def f(n):
        n=max(10,int(n))
        if n not in fs:fs[n]=ImageFont.truetype(str(font),n)
        return fs[n]
    def fit_text(im,text,rect,size,color,align='center',minsize=10,direction=None):
        x,y,bw,bh=map(int,rect);require(bw>0 and bh>0,'TEXT_RECT')
        if not text:return
        key=(text,bw,bh,int(size),color,align,minsize,direction)
        overlay=cache.get(key)
        if overlay is None:
            overlay=Image.new('RGBA',(bw,bh));d=ImageDraw.Draw(overlay)
            args={'direction':direction} if direction else {}
            # Wrap only at whitespace, explicitly reject content that cannot fit.
            words=text.split();require(bool(words) and len(text)<=2000,'TEXT_INPUT_LIMIT')
            for sz in range(max(minsize,int(size)),minsize-1,-1):
                ff=f(sz);lines=[];line=''
                for word in words:
                    cand=(line+' '+word).strip()
                    if d.textlength(cand,font=ff,**args)>bw-4 and line:lines.append(line);line=word
                    else:line=cand
                if line:lines.append(line)
                if len(lines)>8 or any(d.textlength(a,font=ff,**args)>bw-4 for a in lines):continue
                lineh=math.ceil(sz*1.25);require(lineh>0,'FONT_SIZE')
                if len(lines)*lineh>bh-2:continue
                yy=(bh-len(lines)*lineh)//2
                for line in lines:
                    box=d.textbbox((0,0),line,font=ff,**args);tw=box[2]-box[0];xx=2 if align=='left' else bw-tw-2 if align=='right' else (bw-tw)//2
                    require(xx>=0 and box[3]-box[1]<=lineh,'TEXT_VISIBILITY')
                    d.text((xx-box[0],yy-box[1]),line,font=ff,fill=color,**args);yy+=lineh
                break
            else:raise RuntimeError('TEXT_OVERFLOW')
            if len(cache)>=128:cache.clear()
            cache[key]=overlay
        im.alpha_composite(overlay,(x,y))
    # Protected title/caption plates and separate character lane; composition geometry remains uniform.
    top=round(h*.12);bottom=round(h*.82);stageh=bottom-top;pad=round(min(w,h)*.025)
    portrait=h>w
    if portrait:
        # Vertical composition and character lanes; remove otherwise redundant canvas letterbox padding.
        sceneleft,scenetop,scenew,sceneh=0,top,w,round(stageh*.55)
        rigsize=min(w-2*pad,stageh-sceneh-2*pad);rx=(w-rigsize)/2;ry=top+sceneh+(stageh-sceneh-rigsize)/2
    else:
        sceneleft,scenetop,scenew,sceneh=0,top,round(w*.70),stageh
        rigsize=min(w-scenew-2*pad,stageh-2*pad);rx=scenew+(w-scenew-rigsize)/2;ry=top+(stageh-rigsize)/2
    def make(s):
        im=Image.new('RGBA',(w,h),'#101b20');d=ImageDraw.Draw(im)
        d.rectangle((0,top,w,bottom),fill='#0b181c')
        d.rounded_rectangle((round(rx),round(ry),round(rx+rigsize),round(ry+rigsize)),radius=24,fill='#163b44')
        content=doc[s['sceneId']]
        if s['objects']:
            z=min(w/content['width'],h/content['height']);docw=content['width']*z;doch=content['height']*z
            # Reframe the contain rectangle, retaining the exact normalized object transforms.
            # If animated objects exceed the separate scene lane the render fails instead of clipping.
            scale=min((scenew-2*pad)/(docw if portrait else w),(sceneh-2*pad)/(doch if portrait else h));cx=sceneleft+(scenew-w*scale)/2;cy=scenetop+(sceneh-h*scale)/2
            dw=docw*scale;dh=doch*scale
            d.rectangle((round(cx+(w*scale-dw)/2),round(cy+(h*scale-dh)/2),round(cx+(w*scale+dw)/2),round(cy+(h*scale+dh)/2)),fill=content['palette']['base'])
            layers={l['id']:l for l in content['layers']}
            for o in s['objects']:
                if not o['visible'] or o['transform']['opacity']==0:continue
                b=o['bounds'];t=o['transform'];l=layers[o['id']]
                bw=max(1,round(b['width']*w*scale/10000));bh=max(1,round(b['height']*h*scale/10000))
                x=cx+(b['x']+t['x'])*w*scale/10000;y=cy+(b['y']+t['y'])*h*scale/10000
                patch=Image.new('RGBA',(bw,bh))
                if l['kind']=='shape':ImageDraw.Draw(patch).rectangle((0,0,bw-1,bh-1),fill=l['color'])
                else:
                    require(l['weight']==400,'UNSUPPORTED_FONT_WEIGHT')
                    fit_text(patch,l['text'],(0,0,bw,bh),max(10,l['size']*z*scale),l['color'],l['align'],10,'rtl' if rtl else None)
                if t['scale']!=10000:patch=patch.resize((max(1,round(bw*t['scale']/10000)),max(1,round(bh*t['scale']/10000))),Image.Resampling.BICUBIC)
                if t['rotation']:patch=patch.rotate(-t['rotation']/1000,Image.Resampling.BICUBIC,expand=True)
                if t['opacity']!=10000:patch.putalpha(patch.getchannel('A').point(lambda a:round(a*t['opacity']/10000)))
                px=round(x+bw/2-patch.width/2);py=round(y+bh/2-patch.height/2)
                require(px>=sceneleft and py>=scenetop and px+patch.width<=sceneleft+scenew and py+patch.height<=scenetop+sceneh,'COMPOSITION_STAGE_OVERFLOW')
                im.alpha_composite(patch,(px,py))
        # Evaluate inherited rig matrices and inverse affine map exact PNG part pixels.
        lane=Image.new('RGBA',(round(rigsize),round(rigsize)))
        for part in s['parts']:
            spec=parts[part['id']];sprite=images[part['id']];a,b,c,d,tx,ty=part['matrix'];unit=rigsize/200
            A=a*unit;B=b*unit;C=c*unit;D=d*unit;anchorX=spec['anchorX']*sprite.width/10000;anchorY=spec['anchorY']*sprite.height/10000
            X=tx*rigsize/10000-A*anchorX-C*anchorY;Y=ty*rigsize/10000-B*anchorX-D*anchorY;det=A*D-B*C
            require(abs(det)>1e-10,'RIG_MATRIX')
            corners=[(A*x+C*y+X,B*x+D*y+Y) for x,y in ((0,0),(sprite.width,0),(0,sprite.height),(sprite.width,sprite.height))]
            require(all(-1<=x<=rigsize+1 and -1<=y<=rigsize+1 for x,y in corners),'RIG_LANE_OVERFLOW')
            # Bound work to the transformed part's bounding rectangle, not the whole lane.
            x0=max(0,math.floor(min(x for x,y in corners)));y0=max(0,math.floor(min(y for x,y in corners)));x1=min(lane.width,math.ceil(max(x for x,y in corners)));y1=min(lane.height,math.ceil(max(y for x,y in corners)))
            if x1<=x0 or y1<=y0:continue
            ia,ic,id_,ib=D/det,-C/det,A/det,-B/det
            tile=sprite.transform((x1-x0,y1-y0),Image.Transform.AFFINE,(ia,ic,ia*(x0-X)+ic*(y0-Y),ib,id_,ib*(x0-X)+id_*(y0-Y)),Image.Resampling.BICUBIC)
            if part['opacity']!=10000:tile.putalpha(tile.getchannel('A').point(lambda a:round(a*part['opacity']/10000)))
            lane.alpha_composite(tile,(x0,y0))
        im.alpha_composite(lane,(round(rx),round(ry)))
        fit_text(im,NOTICE,(pad,0,w-2*pad,top),round(min(w,h)*.027),'#ffdda0')
        fit_text(im,'UNAPPROVED CHARACTER',(round(rx),round(ry+rigsize)-max(24,round(rigsize*.13)),round(rigsize),max(24,round(rigsize*.13))),round(rigsize*.06),'#bed5d6')
        if s['caption']:fit_text(im,s['caption'],(pad,bottom,w-2*pad,h-bottom),round(min(w,h)*.04),'#ffffff',direction='rtl' if rtl else None)
        return im.convert('RGB')
    return make
def derive(src,stage,n):
    raw=stage/'derived.pcm'
    call('ffmpeg',[*COMMON,'-i',src/'narration.wav','-af','aresample=48000','-ac','1','-ar','48000','-f','s16le',raw])
    require(raw.stat().st_size==n*2,'RESAMPLE_LENGTH');return raw
def encode(p,src,stage,font):
    m=p['manifest'];w,h=m['canvas']['width'],m['canvas']['height'];raw=derive(src,stage,m['outputSamples']);make=renderer(p,src,font)
    args=[*COMMON,'-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w}x{h}','-framerate','30','-i','pipe:0','-f','s16le','-ar','48000','-ac','1','-i',raw,'-map','0:v:0','-map','1:a:0','-filter_threads','1','-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','ultrafast','-crf','21','-threads','2','-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv','-c:a','aac','-profile:a','aac_low','-b:a','96k','-movie_timescale','48000','-video_track_timescale','30000','-movflags','+faststart+write_colr','-map_metadata','-1','-map_chapters','-1','-fs',str(CAP),stage/'candidate.mp4']
    errors=[]
    with (stage/'encoder.log').open('xb') as log:
        proc=subprocess.Popen([tool('ffmpeg'),*map(str,args)],stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=log)
        def feed():
            try:
                old=None;data=None
                for s in p['states']:
                    key=(s['sceneId'],s['objects'],s['parts'],s['caption'])
                    if key!=old:data=make(s).tobytes();old=key
                    proc.stdin.write(data)
                proc.stdin.close()
            except BaseException as e:errors.append(str(e)[:120])
        thread=threading.Thread(target=feed,daemon=True);thread.start()
        try:
            code=proc.wait(timeout=600);thread.join(10);require(code==0 and not errors and not thread.is_alive(),'ENCODER_FAILED '+str(errors))
        finally:
            if proc.poll() is None:proc.kill();proc.wait(timeout=10)
            thread.join(10)
    require(0<(stage/'candidate.mp4').stat().st_size<CAP and (stage/'encoder.log').stat().st_size<=1024*1024,'ENCODER_SIZE')
    return raw
def aac_proof(out,packets,n):
    count=math.ceil(n/1024)+1;final=n-(count-2)*1024;require(len(packets)==count,'AAC_PACKET_COUNT')
    require(any(x.get('side_data_type')=='Skip Samples' and x.get('skip_samples')==1024 and x.get('discard_padding')==0 for x in packets[0].get('side_data_list',[])),'AAC_PRIMING')
    for i,x in enumerate(packets):require(int(x['pts'])==(i-1)*1024 and int(x['duration']) in ((final,1024) if i==count-1 else (1024,)),'AAC_PACKET_TIMELINE')
    moov=boxes(read_moov(out));require(not any(k==b'mvex' for k,_ in moov),'FRAGMENTED')
    scale,duration=time_fields(one(moov,b'mvhd'));require(Fraction(duration,scale)==Fraction(n,48000),'MOVIE_DURATION')
    tracks=[]
    for k,b in moov:
        if k!=b'trak':continue
        tr=boxes(b);md=boxes(one(tr,b'mdia'));handler=one(md,b'hdlr')
        if handler[8:12]==b'soun':tracks.append((tr,md))
    require(len(tracks)==1,'AUDIO_TRACK_COUNT');tr,md=tracks[0];tk=one(tr,b'tkhd');require(tk[0] in (0,1) and Fraction(uint(tk,20) if tk[0]==0 else uint(tk,28,8),scale)==Fraction(n,48000),'AUDIO_TRACK_DURATION')
    rate,stored=time_fields(one(md,b'mdhd'));require(rate==48000,'MEDIA_RATE')
    el=one(boxes(one(tr,b'edts')),b'elst');v=full(el,(0,1));require(uint(el,4)==1 and len(el)==(20 if v==0 else 28),'EDIT_COUNT')
    segment=uint(el,8,4 if v==0 else 8);start=uint(el,12 if v==0 else 16,4 if v==0 else 8,signed=True);off=16 if v==0 else 24
    require(Fraction(segment,scale)==Fraction(n,48000) and start==1024 and (uint(el,off,2,signed=True),uint(el,off+2,2,signed=True))==(1,0),'EDIT_TIMELINE')
    st=boxes(one(boxes(one(md,b'minf')),b'stbl'));require(not any(k==b'ctts' for k,_ in st),'AUDIO_CTTS');ts=one(st,b'stts');full(ts);runs=uint(ts,4);require(runs in (1,2) and len(ts)==8+8*runs,'STTS');pairs=[(uint(ts,8+8*i),uint(ts,12+8*i)) for i in range(runs)];require(pairs in ([(count,1024)],[(count-1,1024),(1,final)],[(count-1,1024),(1,1024)]),'STTS_TIMELINE')
    require(stored==sum(a*b for a,b in pairs) and stored in (n+1024,n+1024+1024-final),'MEDIA_DURATION')
    sz=one(st,b'stsz');full(sz);fixed=uint(sz,4);require(uint(sz,8)==count and len(sz)==12+(0 if fixed else 4*count) and (fixed>0 or all(uint(sz,12+4*i)>0 for i in range(count))),'STSZ')
    return dict(packetCount=count,primingSamples=1024,finalPresentedSamples=final,excludedStoredTailSamples=stored-n-1024,playableSamples=n)
def pcm_read(path):
    vals=array.array('h');vals.frombytes(path.read_bytes())
    if sys.byteorder!='little':vals.byteswap()
    return vals
def verify(p,src,out,stage,font,derived=None):
    m=p['manifest'];n=m['frames'];samples=m['outputSamples'];w,h=m['canvas']['width'],m['canvas']['height'];require(out.is_file() and 0<out.stat().st_size<CAP,'MP4_SIZE')
    def probe(args):return json.loads(call('ffprobe',['-v','error',*args,'-of','json',out],180))
    streams=probe(['-show_streams'])['streams'];require(len(streams)==2,'STREAM_COUNT');v,a=streams
    require(v['codec_name']=='h264' and (v['width'],v['height'])==(w,h) and v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='30/1' and v['color_space']=='bt709' and v['color_primaries']=='bt709' and v['color_transfer']=='bt709' and v['color_range']=='tv','VIDEO_FORMAT')
    require(a['codec_name']=='aac' and a['profile']=='LC' and a['sample_rate']=='48000' and a['channels']==1 and a['time_base']=='1/48000' and int(a['duration_ts'])==samples and int(a['start_pts'])==0,'AUDIO_FORMAT')
    tb=Fraction(v['time_base']);require(int(v['start_pts'])==0 and int(v['duration_ts'])*tb==Fraction(n,30),'VIDEO_DURATION')
    frames=probe(['-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp'])['frames'];require(len(frames)==n and all(int(x['best_effort_timestamp'])*tb==Fraction(i,30) for i,x in enumerate(frames)),'FRAME_PTS')
    packets=probe(['-select_streams','a:0','-show_packets','-show_entries','packet=pts,duration,side_data_list'])['packets'];aac=aac_proof(out,packets,samples)
    selected={0,n-1}
    for i,s in enumerate(p['states']):
        if i and (s['sceneId']!=p['states'][i-1]['sceneId']):selected.update([i-1,i])
    for cue in p['cues']:
        a0=math.ceil(cue['startSample']/735);a1=math.ceil(cue['endSample']/735)
        selected.update(x for x in (a0,max(a0,a1-1),a1) if 0<=x<n)
    for i in range(1,n):
        if p['states'][i]['mouth']!=p['states'][i-1]['mouth']:
            selected.add(i)
            if len(selected)>=80:break
    selected=sorted(selected)
    common=[*COMMON,'-xerror','-threads','2','-i',out]
    expr='+'.join('eq(n\\,'+str(i)+')' for i in selected)
    call('ffmpeg',[*common,'-map','0:v:0','-an','-filter_threads','1','-vf','select='+expr,'-fps_mode','passthrough','-threads','1',stage/'frame-%03d.png'],360)
    files=sorted(stage.glob('frame-*.png'));require(len(files)==len(selected),'DECODED_FRAME_COUNT')
    factory=renderer(p,src,font);visual=[]
    for i,path in zip(selected,files):
        with Image.open(path) as img:
            ref=factory(p['states'][i]);diff=ImageChops.difference(ref,img.convert('RGB'));rms=max(ImageStat.Stat(diff).rms);require(rms<14,'DECODED_VISUAL_MISMATCH')
            # Independent decoded notice and caption contrast readback.
            for box in ((0,0,w,round(h*.12)),(0,round(h*.82),w,h)):
                mask=ref.crop(box).convert('L').point(lambda x:255 if x>150 else 0);count=mask.histogram()[255]
                if count:
                    actual=img.crop(box).convert('L').point(lambda x:255 if x>110 else 0);require(ImageChops.multiply(mask,actual).histogram()[255]/count>.86,'PROTECTED_TEXT_PIXEL_MISMATCH')
            visual.append({'frame':i,'rms':round(rms,3),'mouth':p['states'][i]['mouth']})
        path.unlink()
    raw=stage/'decoded.pcm';call('ffmpeg',[*common,'-map','0:a:0','-vn','-c:a','pcm_s16le','-f','s16le',raw]);x=pcm_read(raw);y=pcm_read(derived or derive(src,stage,samples));require(samples<=len(x)<=samples+1024-aac['finalPresentedSamples'] and len(y)==samples,'AAC_DECODED_LENGTH')
    # Correlate decoded audio against actual source-derived samples at identical clock positions.
    dot=xx=yy=0
    for i in range(0,samples,4):q=x[i];r=y[i];dot+=q*r;xx+=q*q;yy+=r*r
    require(xx>0 and yy>0 and dot/math.sqrt(xx*yy)>.94,'SPEECH_WAVEFORM_MISMATCH')
    return dict(videoFrames=n,exactFramePts=True,fullVideoDecode=True,sourceCorrelation=round(dot/math.sqrt(xx*yy),6),decodedAudioSamples=len(x),aac=aac,sampledFrames=visual,captionCount=len(p['cues']),openMouthFrames=sum(s['mouth']=='open' for s in p['states']))
def listing(root):
    files={}
    for f in sorted(root.rglob('*')):
        require(not f.is_symlink(),'SYMLINK_DENIED')
        if f.is_file() and f.name!='receipt.json':files[f.relative_to(root).as_posix()]={'bytes':f.stat().st_size,'sha256':sha(f)}
    return files
def run(a):
    dest=Path(a.output).absolute();parent=dest.parent.resolve(strict=True);dest=parent/dest.name
    require(ROOT!=dest and ROOT not in dest.parents and not str(dest).startswith(('\\\\','//')) and shutil.disk_usage(parent).free>=512*1024**2,'OUTPUT_LOCAL_FRESH_REQUIRED')
    dest.mkdir(exist_ok=False);src=dest/'input';stage=dest/'incomplete';stage.mkdir()
    try:
        copy_inputs(a.workspace,a.audio,a.wav,a.rig,src);manifest_before=listing(src);p=plan(src);font=fontfile(a.font);derived=encode(p,src,stage,font);result=verify(p,src,stage/'candidate.mp4',stage,font,derived)
        for ext,key in [('srt','srt'),('vtt','vtt'),('txt','transcript')]: (dest/('candidate.'+ext)).write_bytes(p[key].encode())
        dump(dest/'render-manifest.json',{'source':p['manifest'],'fontSha256':sha(font),'verification':result,**FLAGS})
        require(manifest_before==listing(src),'INPUT_CHANGED_DURING_RENDER')
        require(sha(Path(a.workspace))==sha(src/'workspace.json') and sha(Path(a.audio))==sha(src/'audio.json') and sha(Path(a.wav))==sha(src/'narration.wav'),'SOURCE_CHANGED_DURING_RENDER')
        require(all(sha(Path(a.rig)/name)==sha(f) for f in (src/'rig').iterdir() for name in [f.name]),'RIG_CHANGED_DURING_RENDER')
        os.rename(stage/'candidate.mp4',dest/'candidate.mp4');shutil.rmtree(stage)
        receipt={'format':'tidcs-p4d-local-render-v1','status':'PASS_LOCAL_SOURCE_BOUND_CANDIDATE','workspaceDigest':p['manifest']['workspaceDigest'],'files':listing(dest),**FLAGS};dump(dest/'receipt.pending',receipt);require(json.loads((dest/'receipt.pending').read_text(encoding='utf-8'))==receipt,'RECEIPT_READBACK');os.rename(dest/'receipt.pending',dest/'receipt.json');print(json.dumps({'status':receipt['status'],'frames':result['videoFrames'],'captions':result['captionCount'],'mouthOpenFrames':result['openMouthFrames'],'audio':result['aac'],'correlation':result['sourceCorrelation'],**FLAGS},indent=2))
    except BaseException:
        print('BLOCKED: retained incomplete output; do not reuse this directory',file=sys.stderr);raise
def readback(a):
    dest=Path(a.verify).resolve(strict=True);r=json.loads(read(dest/'receipt.json',256*1024));require(r['format']=='tidcs-p4d-local-render-v1' and r['status']=='PASS_LOCAL_SOURCE_BOUND_CANDIDATE' and all(r.get(k)==v for k,v in FLAGS.items()) and listing(dest)==r['files'],'RECEIPT_OR_HASH_MISMATCH')
    require({f.name for f in dest.iterdir()}=={'input','candidate.mp4','candidate.srt','candidate.vtt','candidate.txt','render-manifest.json','receipt.json'},'OUTPUT_FILE_SET')
    src=dest/'input';require({f.name for f in src.iterdir()}=={'workspace.json','audio.json','narration.wav','rig'},'INPUT_FILE_SET')
    p=plan(src);require({f.name for f in (src/'rig').iterdir()}=={'definition.json'}|{x['assetRef']+'.png' for x in p['parts']},'RIG_FILE_SET');font=fontfile(a.font);m=json.loads(read(dest/'render-manifest.json',256*1024));require(p['manifest']==m['source'] and sha(font)==m['fontSha256'] and r['workspaceDigest']==p['manifest']['workspaceDigest'] and all(m.get(k)==v for k,v in FLAGS.items()),'PLAN_OR_FONT_CHANGED')
    for ext,key in [('srt','srt'),('vtt','vtt'),('txt','transcript')]:require((dest/('candidate.'+ext)).read_bytes()==p[key].encode(),'SIDECAR_CHANGED')
    with tempfile.TemporaryDirectory(prefix='tidcs-p4d-readback-') as tmp:result=verify(p,src,dest/'candidate.mp4',Path(tmp),font)
    require(result==m['verification'],'READBACK_DRIFT');print('PASS: immutable sources, generated plan, all media timestamps, decoded waveform and sampled visual readback')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);g=p.add_mutually_exclusive_group(required=True);g.add_argument('--output');g.add_argument('--verify');p.add_argument('--workspace');p.add_argument('--audio');p.add_argument('--wav');p.add_argument('--rig',default=str(ROOT/'assets/p4d-test-rig'));p.add_argument('--font');a=p.parse_args()
    if a.verify:readback(a)
    else:
        require(all((a.workspace,a.audio,a.wav)),'SOURCE_INPUTS_REQUIRED');run(a)
