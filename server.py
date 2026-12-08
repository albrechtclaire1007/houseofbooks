#!/usr/bin/env python3
import json, os, socket, threading, copy, webbrowser, mimetypes
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, unquote
ROOT=Path(__file__).resolve().parent
PACK=json.loads((ROOT/'game.json').read_text())
FILE=ROOT/'session.json'; LOCK=threading.RLock()
def fresh(): return dict(stage='welcome',r=0,q=0,reveal=False,low=False,players=[dict(name=n,score=0) for n in ["TETIANA","ANJALI","FATINAZ","VICTORIA","CONSTANCE","LOLA"]],history=[],version=0)
try: S=json.loads(FILE.read_text()); assert all(k in S for k in fresh())
except Exception: S=fresh()
if S['stage']=='welcome' and not S['players']: S=fresh()
def current():
 r=PACK['rounds'][S['r']]; stage=S['stage']; return r, r['example'] if stage=='example' else r['questions'][S['q']] if stage=='question' else None
def snapshot(host):
 r,q=current(); data={k:copy.deepcopy(v) for k,v in S.items() if k!='history'}; data.update(title=PACK['title'],roundName=r['name'],kind=r['kind'],rules=r['rules'],roundCount=len(PACK['rounds']),questionCount=len(r['questions']),roundNames=[x['name'] for x in PACK['rounds']],canUndo=bool(S['history']))
 for i,p in enumerate(data['players']):
  p['roundPoints']=[sum(h[1] for h in S['history'] if len(h)>2 and h[0]==i and h[2]==j) for j in range(len(PACK['rounds']))]
 if q:
  data['item']={k:v for k,v in q.items() if k not in ('a','parts','note','low')}
  if host or S['low']: data['item']['low']=q.get('low','')
  if host or S['reveal']: data['item'].update(a=q['a'],parts=q.get('parts',[]))
  if host: data['item']['note']=q.get('note','')
 return data
def save():
 tmp=FILE.with_suffix('.tmp');tmp.write_text(json.dumps(S,ensure_ascii=False));tmp.replace(FILE)
def action(d):
 global S
 a=d.get('action'); stage=S['stage']; r,q=current()
 def change(st): S.update(stage=st,reveal=False,low=False)
 if a=='setup':
  names=[str(x).strip().upper()[:40] for x in d.get('names',[]) if str(x).strip()];
  if not 1<=len(names)<=16: raise ValueError('Enter 1–16 player names.')
  S=fresh();S['players']=[dict(name=n,score=0) for n in names]
 elif a=='next':
  if stage=='welcome':
   if not S['players']: raise ValueError('Set up the players first.')
   change('intro')
  elif stage=='intro': change('example')
  elif stage=='example': S['q']=0;change('question')
  elif stage=='question':
   if S['q']+1<len(r['questions']): S['q']+=1;change('question')
   else: change('leaderboard')
  elif stage=='leaderboard':
   if S['r']+1<len(PACK['rounds']): S['r']+=1;S['q']=0;change('intro')
   else: change('final')
 elif a=='reveal' and q: S['reveal']=not S['reveal']
 elif a=='low' and q and r['kind']=='highlow': S['low']=True
 elif a=='score':
  if stage in ('example','welcome','intro') or (stage=='question' and r['kind']=='discussion'): raise ValueError('This screen is unscored.')
  i=int(d['i']); n=int(d['delta']);
  if not 0<=i<len(S['players']) or n not in (-2,-1,1,2): raise ValueError('Invalid score change.')
  S['players'][i]['score']+=n;S['history'].append([i,n,S['r']])
 elif a=='undo':
  if S['history']:
   i,n,*_=S['history'].pop();S['players'][i]['score']-=n
 elif a=='jump':
  i=int(d['r']);j=int(d.get('q',0));st=d.get('stage','intro')
  if not 0<=i<len(PACK['rounds']) or st not in ('intro','example','question','leaderboard') or not 0<=j<len(PACK['rounds'][i]['questions']): raise ValueError('Invalid jump.')
  S.update(r=i,q=j);change(st)
 elif a=='reset': S=fresh()
 else: raise ValueError('Action not available here.')
 S['version']+=1;save()
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args): pass
 def reply(self,code,body,typ='application/json; charset=utf-8'):
  self.send_response(code);self.send_header('Content-Type',typ);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
 def js(self,obj,code=200): self.reply(code,json.dumps(obj,ensure_ascii=False).encode())
 def do_GET(self):
  p=urlparse(self.path).path
  if p in ('/api/host','/api/display'):
   with LOCK:self.js(snapshot(p.endswith('host')))
  elif p in ('/','/host','/display'): self.reply(200,(ROOT/'index.html').read_bytes(),'text/html; charset=utf-8')
  elif p=='/style.css': self.reply(200,(ROOT/'style.css').read_bytes(),'text/css; charset=utf-8')
  elif p=='/app.js': self.reply(200,(ROOT/'app.js').read_bytes(),'text/javascript; charset=utf-8')
  elif p=='/static-mode.js' or p in ('/BBCReithSans_Rg.ttf','/BBCReithSans_Bd.ttf','/BBCReithSans_ExBd.ttf') or p.startswith(('/fonts/','/assets/','/players/')):
   f=(ROOT/unquote(p.lstrip('/'))).resolve()
   if f.is_file() and ROOT in f.parents and (f.name=='static-mode.js' or f.suffix.lower() in ('.woff2','.woff','.ttf','.otf','.svg','.png','.jpg','.jpeg','.webp','.json')):
    self.reply(200,f.read_bytes(),mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
   else:self.js({'error':'Not found'},404)
  else:self.js({'error':'Not found'},404)
 def do_POST(self):
  if self.path!='/api/action':self.js({'error':'Not found'},404);return
  try:
   d=json.loads(self.rfile.read(min(int(self.headers.get('Content-Length',0)),100000)))
   with LOCK: action(d);self.js(snapshot(True))
  except (ValueError,TypeError,KeyError,IndexError) as e:self.js({'error':str(e)},400)
if __name__=='__main__':
 port=int(os.environ.get('PORT','8765'));server=ThreadingHTTPServer(('0.0.0.0',port),Handler)
 try:
  with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:sock.connect(('192.0.2.1',80));ip=sock.getsockname()[0]
 except OSError:ip=socket.gethostbyname(socket.gethostname())
 print('\nHOUSE OF BOOKS\nTV on Mac: http://localhost:%s/display\niPad controller: http://%s:%s/host\nKeep this window open. Ctrl+C to stop.\n'%(port,ip,port),flush=True)
 if os.environ.get('NO_BROWSER')!='1':webbrowser.open(f'http://localhost:{port}/display')
 try:server.serve_forever()
 except KeyboardInterrupt:pass
