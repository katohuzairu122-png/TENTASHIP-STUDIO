"""Private read-only loopback fixture delivery; never mount in a production host."""
import contextlib,json,re,secrets,threading
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from p4d_governed_import import library as lib

@contextlib.contextmanager
def serve(library):
    sessions={secrets.token_urlsafe(32):a for a in ('owner','foreign','reviewer','cashier')}
    class Handler(BaseHTTPRequestHandler):
        protocol_version='HTTP/1.0'
        def log_message(self,*args):pass
        def setup(self):
            super().setup();self.connection.settimeout(8)
        def respond(self,status,headers,body):
            self.send_response(status)
            for k,v in {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; media-src 'self'; style-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",'Content-Length':str(len(body)),**headers}.items():self.send_header(k,v)
            self.end_headers()
            try:self.wfile.write(body)
            except (BrokenPipeError,ConnectionResetError):pass
        def reject(self,status=404):self.respond(status,{'Content-Type':'text/plain; charset=utf-8'},b'Unavailable')
        def do_GET(self):
            try:
                if self.headers.get_all('Host')!=[f'127.0.0.1:{self.server.server_port}']:return self.reject()
                if self.headers.get('Origin') not in (None,f'http://127.0.0.1:{self.server.server_port}'):return self.reject()
                if self.headers.get('Transfer-Encoding') or self.headers.get('Content-Length') not in (None,'0'):return self.reject()
                u=urlsplit(self.path)
                if u.query or u.fragment or u.scheme or u.netloc or len(self.path)>256:return self.reject()
                auth=self.headers.get_all('Authorization') or [];cookie=self.headers.get_all('Cookie') or []
                if len(auth)>1 or len(cookie)>1 or (auth and cookie):return self.reject()
                token=auth[0][7:] if auth and auth[0].startswith('Bearer ') else cookie[0][14:] if cookie and re.fullmatch(r'tidcs_fixture=[A-Za-z0-9_-]{43}',cookie[0]) else ''
                actor=sessions.get(token)
                if not actor:return self.reject()
                match=re.fullmatch(r'/(assets|history)/([a-f0-9]{32})/(video|captions|transcript|metadata|preview)',u.path)
                draft=None
                if not match:
                    d=re.fullmatch(r'/drafts/([a-f0-9]{32})/preview/([a-f0-9]{32})/(video|captions|transcript|preview)',u.path)
                    if not d:return self.reject()
                    draft,asset,component=d.groups();historical=False
                else:
                    mode,asset,component=match.groups();historical=mode=='history'
                ranges=self.headers.get_all('Range') or []
                if len(ranges)>1 or (ranges and component not in ('video',)):return self.reject(416)
                if component=='metadata':
                    m=library.inspect(actor,asset,historical);return self.respond(200,{'Content-Type':'application/json'},lib.canonical(m))
                if component=='preview':
                    if draft:
                        with library.tx() as db:library.active_attachment(db,actor,draft,asset)
                    library.inspect(actor,asset,historical)
                    prefix=u.path.rsplit('/',1)[0]
                    html=('<!doctype html><html lang="en"><meta charset="utf-8"><title>Private audiovisual candidate</title><h1>Private audiovisual candidate</h1><p>LOCAL FIXTURE — NOT APPROVED FOR PUBLICATION</p><video controls preload="metadata" width="640" src="'+prefix+'/video"><track kind="captions" src="'+prefix+'/captions" srclang="en" label="English"></video><p><a href="'+prefix+'/transcript">Transcript</a></p></html>').encode()
                    return self.respond(200,{'Content-Type':'text/html; charset=utf-8'},html)
                status,headers,body=library.content(actor,asset,component,ranges[0] if ranges else None,historical,draft)
                self.respond(status,headers,body)
            except (RuntimeError,OSError,ValueError,KeyError) as exc:
                # Avoid logging file paths, request values or authorization tokens.
                self.reject(416 if str(exc) in ('RANGE','RANGE_REQUIRED') else 404)
        def denied(self):self.reject(405)
        do_POST=do_PUT=do_PATCH=do_DELETE=do_HEAD=do_OPTIONS=do_CONNECT=do_TRACE=denied
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try:yield server.server_port,{actor:token for token,actor in sessions.items()}
    finally:server.shutdown();server.server_close();thread.join(10);lib.need(not thread.is_alive(),'LISTENER_SHUTDOWN')
