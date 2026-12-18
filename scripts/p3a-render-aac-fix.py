"""Synthetic local MP4 renderer; no host, network, provider or publication operations."""
import argparse, array, base64, hashlib, json, math, os, shutil, subprocess, sys, tempfile, threading, time
from pathlib import Path
from fractions import Fraction
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat, __version__ as pillow_version
from p3a_aac_timeline import validate_audio_packets
ROOT=Path(__file__).resolve().parent.parent
PROFILES={'landscape':(1920,1080),'portrait':(1080,1920),'square':(1080,1080)}
PRESETS=('cut-v1','crossfade-v1','slide-left-v1','slide-right-v1')
CAP=200*1024*1024
NOTICE='LOCAL CANDIDATE — NOT APPROVED FOR PUBLICATION'
SAMPLES=(0,149,150,239,240,270,299,300,315,329,330,340,389,390,419,420,599)

def require(ok,code):
    if not ok: raise RuntimeError(code)
def sha(b): return hashlib.sha256(b).hexdigest()
def file_sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def dump(p,obj):
    with p.open('x',encoding='utf-8',newline='\n') as f: json.dump(obj,f,ensure_ascii=False,indent=2);f.write('\n')
def command(exe,args,timeout=90):
    result=subprocess.run([str(exe),*map(str,args)],stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout,check=False)
    require(result.returncode==0 and len(result.stdout)<=4*1024*1024 and len(result.stderr)<=1024*1024,'PROCESS_FAILED: '+Path(exe).name+' '+result.stderr.decode(errors='replace')[:250]);return result.stdout

def tools():
    result={}
    for n in ('node','ffmpeg','ffprobe'):
        path=shutil.which(n);require(path is not None,'MISSING_EXECUTABLE: '+n);result[n]=Path(path).resolve(strict=True)
    return result

def get_plan(t,profile,preset):
    require(profile in PROFILES and preset in PRESETS,'PROFILE_OR_PRESET')
    p=json.loads(command(t['node'],[ROOT/'scripts/p3a-render-plan.mjs',profile,preset],30));m=p['manifest'];w,h=PROFILES[profile]
    require(m['canvas']=={'width':w,'height':h,'fpsNumerator':30,'fpsDenominator':1} and m['frames']==600 and m['sourceSamples']==441000 and m['outputSamples']==960000 and m['sourceRate']==22050 and m['outputRate']==48000 and m['mode']=='SYNTHETIC_LOCAL' and m['publicationBlocked'] is True and m['providerAuthorized'] is False and m['releaseReady'] is False and m['speechOriginVerified'] is False and m['notice']==NOTICE,'PLAN_CONTRACT')
    require(len(p['states'])==600 and all(s['frame']==i for i,s in enumerate(p['states'])),'FRAME_SEQUENCE')
    require(sha(json.dumps(p['states'],ensure_ascii=False,separators=(',',':')).encode())==m['framePlanDigest'],'FRAME_PLAN_DIGEST')
    pcm=base64.b64decode(p.pop('pcm'),validate=True);require(len(pcm)==882000 and sha(pcm)==m['sourcePcmSha256'],'PCM_DIGEST')
    for ext in ('srt','vtt'): require(sha(p[ext].encode())==m[ext+'Sha256'],'SIDECAR_DIGEST')
    return p,pcm

def font_path(explicit=None):
    defaults=[Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/'segoeui.ttf',Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')]
    p=Path(explicit).expanduser() if explicit else next((p for p in defaults if p.is_file()),None)
    require(p is not None and p.is_file() and p.stat().st_size<=20*1024*1024,'LOCAL_FONT_REQUIRED: use --font with an installed TTF');return p.resolve()

def render_factory(m,font):
    w,h=m['canvas']['width'],m['canvas']['height'];geo=m['geometry'];viewport=geo['viewport'];target=geo['target'];size=round(min(w,h)*.027)
    fonts=[ImageFont.truetype(str(font),round(size*.9)),ImageFont.truetype(str(font),size)]
    def text(d,s,plate,f,color):
        if s is None:return
        box=d.textbbox((0,0),s,font=f);tw,th=box[2]-box[0],box[3]-box[1];require(tw<=w*.9 and th<plate['height']*.8,'TEXT_OVERFLOW')
        d.text(((w-tw)//2-box[0],plate['y']+(plate['height']-th)//2-box[1]),s,font=f,fill=color)
    def frame(state):
        im=Image.new('RGB',(w,h),(16,27,32));plane=Image.new('RGB',(viewport['width'],viewport['height']),(16,27,32));d=ImageDraw.Draw(plane)
        for l in state['layers']:
            x=l['x'];d.rectangle((x,0,x+w-1,viewport['height']-1),fill=tuple(l['background']));tx=target['x']+x;ty=target['y']-viewport['y'];d.rectangle((tx,ty,tx+target['width']-1,ty+target['height']-1),fill=tuple(l['targetColor']))
        for a in state['overlays']:
            b=a['bounds'];x,y,bw,bh=b['x'],b['y']-viewport['y'],b['width'],b['height']
            if a['preset']=='focus-marker-v1':d.polygon([(x,y+bh//4),(x+bw*45//100,y+bh//4),(x+bw*45//100,y),(x+bw-1,y+bh//2),(x+bw*45//100,y+bh-1),(x+bw*45//100,y+bh*3//4),(x,y+bh*3//4)],fill='white')
            elif a['preset']=='highlight-outline-v1':d.rectangle((x,y,x+bw-1,y+bh-1),outline='white',width=a['stroke'])
            else:raise RuntimeError('UNKNOWN_ANNOTATION')
        im.paste(plane,(0,viewport['y']));d=ImageDraw.Draw(im);text(d,NOTICE,geo['protectedPlate'],fonts[0],(255,225,160));text(d,state['caption'],geo['captionPlate'],fonts[1],(255,255,255));return im
    return frame

def encode(t,p,pcm,stage,font):
    m=p['manifest'];w,h=m['canvas']['width'],m['canvas']['height'];src=stage/'source.pcm';src.write_bytes(pcm);derived=stage/'derived.pcm'
    common=['-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','file,pipe','-n']
    command(t['ffmpeg'],[*common,'-f','s16le','-ar',22050,'-ac',1,'-i',src,'-af','aresample=48000','-ar',48000,'-ac',1,'-f','s16le',derived]);require(derived.stat().st_size==1920000,'RESAMPLE_LENGTH')
    factory=render_factory(m,font);out=stage/'candidate.mp4';err=stage/'encoder.log';hasher=hashlib.sha256();errors=[]
    args=[*common,'-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w}x{h}','-framerate',30,'-i','pipe:0','-f','s16le','-ar',48000,'-ac',1,'-i',derived,'-map','0:v:0','-map','1:a:0','-filter_threads',1,'-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',21,'-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-threads',2,'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv','-c:a','aac','-profile:a','aac_low','-b:a','96k','-movflags','+faststart+write_colr','-map_metadata','-1','-map_chapters','-1','-fs',CAP,out]
    with err.open('xb') as log:
        proc=subprocess.Popen([str(t['ffmpeg']),*map(str,args)],stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=log)
        def feed():
            try:
                old=None;data=None
                for s in p['states']:
                    key=(s['layers'],s['overlays'],s['caption'])
                    if key!=old:data=factory(s).tobytes();old=key
                    hasher.update(data);proc.stdin.write(data)
                proc.stdin.close()
            except BaseException as e:errors.append(type(e).__name__)
        worker=threading.Thread(target=feed,daemon=True);worker.start()
        try:
            code=proc.wait(timeout=300);worker.join(10);require(not worker.is_alive() and not errors and code==0,'ENCODER_FAILED')
        finally:
            if proc.poll() is None:proc.kill();proc.wait(timeout=10)
            worker.join(10)
    require(0<out.stat().st_size<CAP,'ENCODED_SIZE');require(err.stat().st_size<=1024*1024,'ENCODER_LOG_LIMIT')
    return {'sourcePcmSha256':file_sha(src),'derivedPcmSha256':file_sha(derived),'derivedSamples':derived.stat().st_size//2,'frameStreamSha256':hasher.hexdigest(),'encoder':'libx264 veryfast CRF21 / AAC-LC 96k','color':'BT.709 limited-range yuv420p'}

def verify(t,p,stage,font):
    m=p['manifest'];out=stage/'candidate.mp4';w,h=m['canvas']['width'],m['canvas']['height'];require(0<out.stat().st_size<CAP,'OUTPUT_SIZE')
    probe=json.loads(command(t['ffprobe'],['-v','error','-show_streams','-show_format','-of','json',out]));ss=probe['streams'];require(len(ss)==2,'STREAM_COUNT');v,a=ss;require(v['codec_type']=='video' and v['codec_name']=='h264' and (v['width'],v['height'])==(w,h) and v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='30/1' and v['r_frame_rate']=='30/1' and v['color_space']=='bt709' and v['color_primaries']=='bt709' and v['color_transfer']=='bt709' and v['color_range']=='tv','VIDEO_FORMAT');require(a['codec_type']=='audio' and a['codec_name']=='aac' and a['profile']=='LC' and a['sample_rate']=='48000' and a['channels']==1 and a['time_base']=='1/48000' and int(a['duration_ts'])==960000 and int(a['start_pts'])==0,'AUDIO_FORMAT_DURATION')
    tb=Fraction(v['time_base']);require(int(v['start_pts'])==0 and int(v['duration_ts'])*tb==20,'VIDEO_DURATION')
    frames=json.loads(command(t['ffprobe'],['-v','error','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp','-of','json',out]))['frames'];require(len(frames)==600 and all(int(f['best_effort_timestamp'])*tb==Fraction(i,30) for i,f in enumerate(frames)),'FRAME_PTS')
    packets=json.loads(command(t['ffprobe'],['-v','error','-select_streams','a:0','-show_packets','-show_entries','packet=pts,duration,side_data_list','-of','json',out]))['packets'];aac=validate_audio_packets(packets,out)
    common=['-nostdin','-hide_banner','-loglevel','error','-xerror','-protocol_whitelist','file,pipe','-n','-threads',2,'-i',out]
    select='+'.join('eq(n\\,'+str(i)+')' for i in SAMPLES)
    command(t['ffmpeg'],[*common,'-map','0:v:0','-an','-filter_threads',1,'-vf','select='+select,'-fps_mode','passthrough','-threads',1,stage/'decoded-%02d.png'],180)
    decoded=sorted(stage.glob('decoded-*.png'));require(len(decoded)==len(SAMPLES),'DECODED_FRAME_COUNT');factory=render_factory(m,font);visual=[]
    for i,path in zip(SAMPLES,decoded):
        with Image.open(path) as img:
            require(img.size==(w,h),'DECODED_DIMENSIONS');ref=factory(p['states'][i]);diff=ImageChops.difference(ref,img.convert('RGB'));errors=[]
            for zone in ('viewport','protectedPlate','captionPlate'):
                r=m['geometry'][zone];box=(r['x'],r['y'],r['x']+r['width'],r['y']+r['height']);rms=max(ImageStat.Stat(diff.crop(box)).rms);require(rms<12,'DECODED_VISUAL_MISMATCH');errors.append(round(rms,3))
            for zone in ('protectedPlate','captionPlate'):
                r=m['geometry'][zone];box=(r['x'],r['y'],r['x']+r['width'],r['y']+r['height']);ref_gray=ref.crop(box).convert('L');mask=ref_gray.point(lambda x:255 if x>150 else 0);count=mask.histogram()[255]
                if count:
                    actual=img.crop(box).convert('L').point(lambda x:255 if x>110 else 0);intersection=ImageChops.multiply(mask,actual).histogram()[255];require(intersection/count>.9,'VISIBLE_TEXT_MISSING')
            visual.append({'frame':i,'zoneRms':errors})
    raw=stage/'decoded.pcm';command(t['ffmpeg'],[*common,'-map','0:a:0','-vn','-c:a','pcm_s16le','-f','s16le',raw]);samples=array.array('h');samples.frombytes(raw.read_bytes())
    if sys.byteorder!='little':samples.byteswap()
    require(len(samples) in (960000,960512),'AAC_DECODED_LENGTH');levels=[]
    for start,end,active in [(0.2,4.8,False),(5.2,7.8,True),(8.2,8.8,False),(9.2,12.8,True),(13.2,19.8,False)]:
        values=samples[int(start*48000):int(end*48000)];rms=math.sqrt(sum(x*x for x in values)/len(values));require((1000<rms<2000) if active else rms<30,'AUDIO_INTERVAL_MISMATCH');levels.append({'start':start,'end':end,'rms':round(rms,3),'active':active})
    return {'format':'tidcs-p3a-verification-v2','status':'PASS_SYNTHETIC_LOCAL','videoFrames':len(frames),'videoPtsExact':True,'playableAudioSamples':960000,'decodedAudioSamples':len(samples),'aacTrailingDecodedSamples':len(samples)-960000,'aacPrimingSamples':1024,'aacFinalPacketDurationSamples':aac['packets']['finalDuration'],'aacFinalPresentedSamples':aac['finalPresentedSamples'],'aacContainerTimingProof':aac['containerEdit'],'aacPacketPtsExact':True,'decodedAudioIntervals':levels,'sampledVisualFrames':visual,'fullVideoDecode':True,'publicationBlocked':True,'providerAuthorized':False,'releaseReady':False,'productionCompositorVerified':False,'fontApprovalVerified':False,'speechOriginVerified':False}

def run(profile,preset,target,font):
    t=tools();target=Path(target).expanduser().absolute();require(not str(target).startswith(('\\\\','//')),'OUTPUT_MUST_BE_LOCAL');parent=target.parent.resolve(strict=True);target=parent/target.name
    require(parent.is_dir() and not (target==ROOT or ROOT in target.parents) and not str(target).startswith(('\\\\','//')),'OUTPUT_MUST_BE_OUTSIDE_PACKAGE_LOCAL')
    require(shutil.disk_usage(parent).free>=1024**3,'INSUFFICIENT_DISK');p,pcm=get_plan(t,profile,preset);font=font_path(font);target.mkdir(exist_ok=False);stage=target/'incomplete';stage.mkdir();start=time.monotonic()
    try:
        env={'python':sys.version.split()[0],'pillow':pillow_version,'font':font.name,'fontSha256':file_sha(font),'executables':{n:{'sha256':file_sha(x),'version':command(x,['--version'] if n=='node' else ['-version']).decode().splitlines()[0]} for n,x in t.items()}}
        enc=encode(t,p,pcm,stage,font);ver=verify(t,p,stage,font)
        for ext in ('srt','vtt','transcript'): (stage/('candidate.'+('txt' if ext=='transcript' else ext))).write_bytes(p[ext].encode())
        dump(stage/'input-manifest.json',{'source':p['manifest'],'environment':env,'render':enc});dump(stage/'verification.json',ver)
        names=['candidate.mp4','candidate.srt','candidate.vtt','candidate.txt','input-manifest.json','verification.json'];files={n:{'sha256':file_sha(stage/n),'bytes':(stage/n).stat().st_size} for n in names}
        require(sum(v['bytes'] for v in files.values())<=205*1024*1024,'PACKAGE_SIZE');require(files['candidate.srt']['sha256']==p['manifest']['srtSha256'] and files['candidate.vtt']['sha256']==p['manifest']['vttSha256'],'SIDECAR_READBACK')
        for n in names:require(not (target/n).exists(),'OUTPUT_COLLISION');os.rename(stage/n,target/n)
        shutil.rmtree(stage)
        for n,v in files.items():require(file_sha(target/n)==v['sha256'] and (target/n).stat().st_size==v['bytes'],'FINAL_READBACK')
        receipt={'format':'tidcs-p3a-local-output-v2','status':'PASS_SYNTHETIC_LOCAL','profile':profile,'preset':preset,'files':files,'elapsedSeconds':round(time.monotonic()-start,3),'publicationBlocked':True,'providerAuthorized':False,'releaseReady':False,'nativeAcceptance':False,'productionCompositorVerified':False,'speechOriginVerified':False};dump(target/'receipt.pending',receipt);require(json.loads((target/'receipt.pending').read_text(encoding='utf-8'))==receipt,'RECEIPT_READBACK');os.rename(target/'receipt.pending',target/'receipt.json');print(json.dumps(receipt,indent=2));return receipt
    except BaseException:
        print('BLOCKED: incomplete output retained; no valid receipt. Do not reuse this directory.',file=sys.stderr);raise

def verify_dir(directory,font):
    root=Path(directory).resolve(strict=True);require(root.is_dir(),'OUTPUT_DIRECTORY');names={'candidate.mp4','candidate.srt','candidate.vtt','candidate.txt','input-manifest.json','verification.json'};require({p.name for p in root.iterdir()}==names|{'receipt.json'},'OUTPUT_FILE_SET')
    require(all(p.is_file() and not p.is_symlink() and p.stat().st_size<=CAP for p in root.iterdir()),'OUTPUT_FILE_TYPE');r=json.loads((root/'receipt.json').read_text(encoding='utf-8'));require(r['format']=='tidcs-p3a-local-output-v2' and r['status']=='PASS_SYNTHETIC_LOCAL' and r['publicationBlocked'] is True and all(r[k] is False for k in ('providerAuthorized','releaseReady','nativeAcceptance','productionCompositorVerified','speechOriginVerified')) and set(r['files'])==names,'RECEIPT_CONTRACT')
    for n,v in r['files'].items():require((root/n).stat().st_size==v['bytes'] and file_sha(root/n)==v['sha256'],'OUTPUT_HASH_MISMATCH: '+n)
    t=tools();p,pcm=get_plan(t,r['profile'],r['preset']);m=json.loads((root/'input-manifest.json').read_text(encoding='utf-8'));font=font_path(font);require(m['source']==p['manifest'] and m['environment']['fontSha256']==file_sha(font),'SOURCE_OR_FONT_MISMATCH')
    for ext in ('srt','vtt','transcript'):require((root/('candidate.'+('txt' if ext=='transcript' else ext))).read_bytes()==p[ext].encode(),'SIDECAR_MISMATCH')
    with tempfile.TemporaryDirectory(prefix='tidcs-p3a-verify-') as scratch:
        stage=Path(scratch);shutil.copyfile(root/'candidate.mp4',stage/'candidate.mp4');result=verify(t,p,stage,font)
    require(result==json.loads((root/'verification.json').read_text(encoding='utf-8')),'VERIFICATION_DRIFT');print('PASS: P3A output hashes, regenerated source plan, media decode and sampled verification')

def diagnose_file(filename):
    out=Path(filename).resolve(strict=True);require(out.is_file() and 0<out.stat().st_size<CAP,'OUTPUT_SIZE');t=tools()
    probe=json.loads(command(t['ffprobe'],['-v','error','-select_streams','a:0','-show_streams','-of','json',out]));ss=probe['streams'];require(len(ss)==1,'AUDIO_STREAM_COUNT');a=ss[0]
    print('P3A_AUDIO_STREAM '+json.dumps({k:a.get(k) for k in ('codec_name','profile','sample_rate','channels','time_base','start_pts','duration_ts')}),flush=True)
    require(a['codec_type']=='audio' and a['codec_name']=='aac' and a['profile']=='LC' and a['sample_rate']=='48000' and a['channels']==1 and a['time_base']=='1/48000' and int(a['duration_ts'])==960000 and int(a['start_pts'])==0,'AUDIO_FORMAT_DURATION')
    packets=json.loads(command(t['ffprobe'],['-v','error','-select_streams','a:0','-show_packets','-show_entries','packet=pts,duration,side_data_list','-of','json',out]))['packets'];validate_audio_packets(packets,out)
    print('PASS: AAC timing diagnostic only; no media acceptance or receipt created')

def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--profile',choices=PROFILES,default='landscape');a.add_argument('--preset',choices=PRESETS,default='crossfade-v1');group=a.add_mutually_exclusive_group(required=True);group.add_argument('--output-dir');group.add_argument('--verify-dir');group.add_argument('--diagnose-file');a.add_argument('--font');v=a.parse_args();diagnose_file(v.diagnose_file) if v.diagnose_file else verify_dir(v.verify_dir,v.font) if v.verify_dir else run(v.profile,v.preset,v.output_dir,v.font)
if __name__=='__main__':main()
