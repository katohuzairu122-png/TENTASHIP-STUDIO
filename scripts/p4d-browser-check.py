"""Optional standalone browser acceptance. No host or provider access."""
import os,sys,socket,subprocess,time,urllib.request,tempfile,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
url=f'http://127.0.0.1:{port}/preview/av-production/index.html'
server=subprocess.Popen(['node','preview/server.mjs'],cwd=ROOT,env={**os.environ,'TIDCS_PORT':str(port)},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        if server.poll() is not None:raise RuntimeError('Preview stopped')
        try:
            with urllib.request.urlopen(url,timeout=1) as r:
                if r.status==200:break
        except OSError:time.sleep(.1)
    else:raise RuntimeError('Preview failed')
    with sync_playwright() as p,tempfile.TemporaryDirectory() as tmp:
        kw={'headless':True}
        if len(sys.argv)>1:kw['executable_path']=sys.argv[1]
        browser=p.chromium.launch(**kw);context=browser.new_context(accept_downloads=True);page=context.new_page();errors=[];external=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{port}/') else None)
        page.goto(url);expect(page.locator('#status')).to_contain_text('Ready.');page.locator('#apply').click();expect(page.locator('#revision')).to_contain_text('Revision 2')
        page.locator('#playhead').fill('299');before=page.locator('[data-layer="custom-shape"]').get_attribute('transform')
        with page.expect_download() as dl:page.locator('#save').click()
        saved=Path(tmp)/'workspace.json';dl.value.save_as(saved)
        payload=json.loads(saved.read_text(encoding='utf-8'));assert payload['snapshot']['timeline']['revision']==2 and payload['publicationBlocked'] is True
        page.reload();expect(page.locator('#revision')).to_contain_text('Revision 1')
        page.once('dialog',lambda d:d.accept());page.locator('#open').set_input_files(saved);expect(page.locator('#status')).to_contain_text('Workspace reopened');expect(page.locator('#revision')).to_contain_text('Revision 2')
        page.locator('#playhead').fill('299');assert page.locator('[data-layer="custom-shape"]').get_attribute('transform')==before
        payload['captures'][0]['text']+=' ';bad=Path(tmp)/'bad.json';bad.write_text(json.dumps(payload),encoding='utf-8')
        page.once('dialog',lambda d:d.accept());page.locator('#open').set_input_files(bad);expect(page.locator('#status')).to_contain_text('Open rejected');expect(page.locator('#revision')).to_contain_text('Revision 2')
        assert not errors,errors;assert not external,external;context.close();browser.close();print('PASS: actual local browser edit, saved file, reload, reopened revision and tampered-file rejection')
finally:
    server.terminate()
    try:server.wait(timeout=5)
    except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
