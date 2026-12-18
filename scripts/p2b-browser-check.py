"""Actual isolated Chromium test; installed Python Playwright and Chromium required.
No native host, actual speech, external transfer or publication.
"""
import os, sys, socket, subprocess, time, urllib.request, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent.parent
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
origin=f'http://127.0.0.1:{port}'
url=origin+'/preview/av-captions/index.html'
server=subprocess.Popen(['node','preview/server.mjs'],cwd=root,env={**os.environ,'TIDCS_PORT':str(port)},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Preview server stopped')
        try:
            with urllib.request.urlopen(url,timeout=1) as r:
                if r.status==200: break
        except OSError: time.sleep(.1)
    else: raise RuntimeError('Preview server did not start')
    with sync_playwright() as p:
        kwargs={'headless':True}
        if len(sys.argv)>1: kwargs['executable_path']=sys.argv[1]
        browser=p.chromium.launch(**kwargs)
        context=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
        page=context.new_page();errors=[];external=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:external.append(r.url) if not r.url.startswith(origin+'/') and not r.url.startswith('blob:'+origin+'/') else None)
        page.goto(url);expect(page.locator('#state')).to_contain_text('Ready.')
        expect(page.locator('#caption')).to_contain_text('Synthetic signal A');expect(page.locator('#layout')).to_contain_text('Preview fit:')
        page.locator('#seek').fill('90');expect(page.locator('#caption')).to_have_text('Silence / terminal')
        page.get_by_role('button',name='Seek cue 2').click();expect(page.locator('#seek')).to_have_value('120');expect(page.locator('#caption')).to_contain_text('Synthetic signal B')
        for profile in ['portrait','square','landscape']:
            page.locator('#canvas').select_option(profile);expect(page.locator('#layout')).to_contain_text('Preview fit:')
        for style in ['institutional-upper','institutional-large','institutional-standard']:
            page.locator('#style').select_option(style);expect(page.locator('#layout')).to_contain_text('Preview fit:')
        page.locator('#show').uncheck();expect(page.locator('#caption')).to_have_text('Captions hidden');expect(page.locator('#transcript li')).to_have_count(2)
        page.locator('#show').check();expect(page.locator('#caption')).to_contain_text('Synthetic signal B')
        for fmt in ['srt','vtt']:
            with page.expect_download() as d: page.locator('#'+fmt).click()
            item=d.value;assert item.suggested_filename==f'synthetic-sync-en.{fmt}'
            raw=Path(item.path()).read_bytes();assert b'Synthetic signal A' in raw and b'Synthetic signal B' in raw
            expect(page.locator('#download-status')).to_contain_text(hashlib.sha256(raw).hexdigest())
            assert raw.startswith(b'WEBVTT\n\n' if fmt=='vtt' else b'1\n')
        page.locator('#seek').fill('270');page.locator('#play').click();expect(page.locator('#state')).to_contain_text('Playing synthetic test tones');expect(page.locator('#state')).to_contain_text('Completed:',timeout=5000);expect(page.locator('#seek')).to_have_value('300')
        page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');page.locator('#seek').fill('120');expect(page.locator('#caption')).to_contain_text('Synthetic signal B');assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert not errors,errors;assert not external,external;context.close();browser.close()
        print('PASS: isolated P2B Chromium preview, styles, exact cue seek, exports, terminal and mobile')
finally:
    server.terminate()
    try:server.wait(timeout=5)
    except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
