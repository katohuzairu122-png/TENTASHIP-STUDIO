"""Optional isolated Chromium check. Requires Python Playwright and installed Chromium.
No host access, credentials, storage, provider, or production acceptance.
Usage: python scripts/p1c-browser-check.py [path-to-chromium]
"""
import os, sys, socket, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent.parent
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/preview/av-studio/index.html'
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
        page=context.new_page(); errors=[]; external=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{port}/') else None)
        page.goto(url); expect(page.locator('#status')).to_contain_text('Ready.');expect(page.locator('#scenes option')).to_have_count(6);expect(page.locator('#revision')).to_contain_text('Revision 1');expect(page.locator('#digest')).to_contain_text('Local content digest:');print('PASS: six-scene browser startup and local source preview')
        initial=page.locator('#digest').inner_text();page.locator('#objects').select_option('headline');expect(page.locator('#apply')).to_be_disabled();page.locator('#objects').select_option('custom-shape');expect(page.locator('#apply')).to_be_enabled();page.locator('#apply').click();expect(page.locator('#revision')).to_contain_text('Revision 2');expect(page.locator('#motion-summary')).to_contain_text('x');page.locator('#playhead').fill('299');expect(page.locator('#time')).to_contain_text('Frame 299 /');assert 'translate(76.8 0)' in page.locator('[data-layer="custom-shape"]').get_attribute('transform');print('PASS: protected target lock, guided motion and frame endpoint')
        page.locator('#mode').select_option('advanced');page.locator('#to').fill('20001');page.locator('#apply').click();expect(page.locator('#status')).to_contain_text('Edit rejected');expect(page.locator('#revision')).to_contain_text('Revision 2');page.locator('#to').fill('300');page.locator('#apply').click();expect(page.locator('#revision')).to_contain_text('Revision 3');page.locator('#undo').click();expect(page.locator('#revision')).to_contain_text('Revision 4');page.locator('#redo').click();expect(page.locator('#revision')).to_contain_text('Revision 5');print('PASS: advanced edit validation and monotonic undo/redo')
        page.locator('#duplicate').click();expect(page.locator('#scenes option')).to_have_count(7);expect(page.locator('#revision')).to_contain_text('Revision 6');page.locator('#up').click();expect(page.locator('#revision')).to_contain_text('Revision 7');page.locator('#duration').fill('330');page.locator('#resize').click();expect(page.locator('#revision')).to_contain_text('Revision 8');page.locator('#duration').fill('1');page.locator('#resize').click();expect(page.locator('#status')).to_contain_text('Edit rejected');expect(page.locator('#revision')).to_contain_text('Revision 8');print('PASS: duplicate, reorder, explicit extension and rejected truncation')
        page.locator('#play').click();page.wait_for_timeout(300);page.locator('#pause').click();assert int(page.locator('#playhead').input_value())>0;expect(page.locator('#revision')).to_contain_text('Revision 8');print('PASS: actual browser visual play/pause with no edit')
        page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');page.locator('#play').click();expect(page.locator('#status')).to_contain_text('Reduced motion');assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth');page.locator('#canvas').select_option('1080x1920');page.once('dialog',lambda d:d.accept());page.locator('#reset').click();expect(page.locator('#status')).to_contain_text('Ready.');expect(page.locator('#board')).to_have_attribute('viewBox','0 0 1080 1920');expect(page.locator('#revision')).to_contain_text('Revision 1');print('PASS: mobile viewport, reduced motion and explicit portrait reset')
        assert not errors,errors;assert not external,external;context.close();browser.close();print('PASS: no page errors or non-loopback requests; isolated Chromium only')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill();server.wait(timeout=5)
