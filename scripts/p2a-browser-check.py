"""Optional real isolated Chromium journey; Python Playwright + installed Chromium required.
No host, real speech, custody upload, or publication. Run from this package.
"""
import os, sys, socket, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent.parent
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
origin=f'http://127.0.0.1:{port}'
url=origin+'/preview/av-sync/index.html'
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
        context=browser.new_context(viewport={'width':1440,'height':900})
        page=context.new_page();errors=[];external=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:external.append(r.url) if not r.url.startswith(origin+'/') else None)
        page.goto(url);expect(page.locator('#state')).to_contain_text('Ready.')
        expect(page.locator('#caption')).to_contain_text('Synthetic signal A');expect(page.locator('#mouth')).to_have_attribute('height','18')
        page.locator('#seek').fill('90');expect(page.locator('#caption')).to_have_text('Silence / terminal');expect(page.locator('#mouth')).to_have_attribute('height','4')
        page.locator('#seek').fill('120');expect(page.locator('#caption')).to_contain_text('Synthetic signal B');expect(page.locator('#mouth')).to_have_attribute('height','18')
        page.locator('#seek').fill('270');expect(page.locator('#activity')).to_have_text('Mouth state: closed')
        page.locator('#play').click();expect(page.locator('#state')).to_contain_text('Playing synthetic audio');expect(page.locator('#state')).to_contain_text('Completed:',timeout=5000);expect(page.locator('#seek')).to_have_value('300')
        page.locator('#seek').fill('0');page.locator('#play').click();expect(page.locator('#state')).to_contain_text('Playing synthetic audio');page.wait_for_timeout(350);page.locator('#pause').click();expect(page.locator('#state')).to_have_text('Paused.');f=int(page.locator('#seek').input_value());assert 0<f<300
        page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');page.locator('#seek').fill('120');expect(page.locator('#caption')).to_contain_text('Synthetic signal B');expect(page.locator('#mouth')).to_have_attribute('height','4');assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert not errors,errors;assert not external,external;context.close();browser.close()
        print('PASS: P2A local synthetic audio clock, cues, pause, terminal, reduced motion and mobile viewport')
finally:
    server.terminate()
    try:server.wait(timeout=5)
    except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
