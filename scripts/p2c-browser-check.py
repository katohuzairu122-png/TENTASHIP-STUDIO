"""Actual isolated Chromium acceptance. Requires installed Python Playwright + Chromium."""
import os,sys,socket,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent.parent
with socket.socket() as s:
    s.bind(('127.0.0.1',0));port=s.getsockname()[1]
origin=f'http://127.0.0.1:{port}';url=origin+'/preview/av-effects/index.html'
server=subprocess.Popen(['node','preview/server.mjs'],cwd=root,env={**os.environ,'TIDCS_PORT':str(port)},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Preview server stopped')
        try:
            with urllib.request.urlopen(url,timeout=1) as r:
                if r.status==200:break
        except OSError:time.sleep(.1)
    else:raise RuntimeError('Preview server unavailable')
    with sync_playwright() as p:
        kwargs={'headless':True}
        if len(sys.argv)>1:kwargs['executable_path']=sys.argv[1]
        browser=p.chromium.launch(**kwargs);context=browser.new_context(viewport={'width':1440,'height':900});page=context.new_page();errors=[];external=[]
        page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:external.append(r.url) if not r.url.startswith(origin+'/') else None)
        page.goto(url);expect(page.locator('#state')).to_contain_text('Ready.')
        page.locator('#preset').select_option('crossfade-v1');page.locator('#commit').click();expect(page.locator('#rev')).to_have_text('2');expect(page.locator('#phase')).to_contain_text('crossfade-v1');expect(page.locator('#weight')).to_contain_text('0 / 10000')
        page.locator('#mid').click();expect(page.locator('#weight')).to_contain_text('4828 / 10000');expect(page.locator('#caption')).to_contain_text('Synthetic signal B');page.locator('#after').click();expect(page.locator('#phase')).to_contain_text('ordinary frame');expect(page.locator('#caption')).to_contain_text('Synthetic signal B')
        page.locator('#preset').select_option('slide-left-v1');page.locator('#annotation').select_option('focus-marker-v1');page.locator('#commit').click();expect(page.locator('#rev')).to_have_text('3');page.locator('#mid').click();expect(page.locator('#weight')).to_contain_text('-927, 993 px');page.locator('#seek').fill('340');expect(page.locator('#phase')).to_contain_text('focus-marker-v1')
        for profile in ['portrait','square','landscape']:
            page.locator('#profile').select_option(profile);expect(page.locator('#edit-status')).to_contain_text('New synthetic profile');expect(page.locator('#profile')).to_be_enabled()
        page.locator('#duration').fill('31');page.locator('#commit').click();expect(page.locator('#edit-status')).to_contain_text('Edit blocked');expect(page.locator('#phase')).to_contain_text('focus-marker-v1')
        page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');expect(page.locator('#play')).to_be_disabled();page.locator('#seek').fill('314');expect(page.locator('#caption')).to_contain_text('Synthetic signal B');assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        page.locator('#allow-motion').check();page.locator('#seek').fill('570');page.locator('#play').click();expect(page.locator('#state')).to_contain_text('Completed:',timeout=5000);expect(page.locator('#time')).to_contain_text('600 / 600');expect(page.locator('#phase')).to_have_text('Terminal');assert not errors,errors;assert not external,external
        context.close();browser.close();print('PASS: isolated P2C Chromium transition, annotation, caption continuity, mobile, reduced motion and terminal')
finally:
    server.terminate()
    try:server.wait(timeout=5)
    except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
