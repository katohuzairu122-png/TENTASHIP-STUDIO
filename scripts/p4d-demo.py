"""Create a local editable six/twelve-scene source and exact-clock offline speech fixture."""
import argparse, hashlib, json, pathlib, shutil, subprocess, uuid, wave, tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
def run(args):
    subprocess.run([str(x) for x in args],check=True,timeout=60)
def create(output,profile,seconds):
    dst=pathlib.Path(output).absolute()
    if ROOT==dst or ROOT in dst.parents:raise RuntimeError('OUTPUT_OUTSIDE_PACKAGE')
    dst.mkdir(exist_ok=False)
    run(['node',ROOT/'scripts/p4d-workspace.mjs','demo',profile,seconds,dst/'workspace.json'])
    w=json.loads((dst/'workspace.json').read_text(encoding='utf-8'));timeline=w['snapshot']['timeline']
    pcm=bytearray(timeline['durationSamples']*2);cues=[]
    labels=['Introduction','Membership','Purchase','Rewards','Community','Closing']
    with tempfile.TemporaryDirectory(prefix='tidcs-p4d-speech-') as scratch:
        for i,s in enumerate(timeline['scenes']):
            # Closed fixture text, never arbitrary filter interpolation.
            caption='Local studio illustration. '+labels[i%6]+'.'
            f=pathlib.Path(scratch)/f'{i}.pcm'
            run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-n','-f','lavfi','-i','flite=voice=slt:text='+caption,'-ac','1','-ar','22050','-f','s16le',f])
            speech=f.read_bytes();start=s['startSample']+22050;end=start+len(speech)//2
            if len(speech)%2 or not speech or end>s['endSample']:raise RuntimeError('SPEECH_FIT_REQUIRED')
            pcm[start*2:end*2]=speech;cues.append(dict(id=str(uuid.uuid5(uuid.NAMESPACE_URL,'tidcs-p4d:'+s['id'])),sceneId=s['id'],sourceDigest=s['sourceDigest'],startSample=start,endSample=end,caption=caption))
    with wave.open(str(dst/'narration.wav'),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(22050);f.writeframes(pcm)
    binding=dict(format='tidcs-p4d-local-audio-v1',workspaceDigest=w['workspaceDigest'],wavSha256=hashlib.sha256((dst/'narration.wav').read_bytes()).hexdigest(),cues=cues,publicationBlocked=True,providerAuthorized=False,speechOriginVerified=False)
    (dst/'audio.json').write_text(json.dumps(binding,indent=2),encoding='utf-8')
    print('PASS: local editable source, offline synthetic speech waveform and exact scene cue binding')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--profile',choices=['landscape','portrait','square'],default='landscape');p.add_argument('--seconds',type=int,choices=[60,120],default=60);p.add_argument('--output',required=True);a=p.parse_args();create(a.output,a.profile,a.seconds)
