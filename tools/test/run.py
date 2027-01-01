"""Self-test in headless Chrome.  Needs Google Chrome + Python with websocket-client.  Usage: python tools/test/run.py"""
import json,os,pathlib,shutil,subprocess,sys,tempfile,time,urllib.request
import websocket
ROOT=pathlib.Path(__file__).resolve().parents[2]; EXE=os.environ.get('CHROME') or shutil.which('chrome') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
port=9477; prof=tempfile.mkdtemp(prefix='wp2_'); p=subprocess.Popen([EXE,'--headless=new','--use-angle=d3d11',f'--remote-debugging-port={port}','--remote-allow-origins=*',f'--user-data-dir={prof}','--window-size=960,540','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
errs=[]; n=0
try:
    for _ in range(60):
        try: tabs=json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')); break
        except Exception: time.sleep(.2)
    ws=websocket.create_connection([t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'],timeout=120)
    def call(m,**a):
        global n; n+=1; i=n; ws.send(json.dumps({'id':i,'method':m,'params':a}))
        while True:
            r=json.loads(ws.recv())
            if r.get('method')=='Runtime.consoleAPICalled' and r['params']['type']=='error': errs.append(' '.join(str(x.get('value',x.get('description'))) for x in r['params']['args'])[:300])
            if r.get('method')=='Runtime.exceptionThrown': errs.append(str(r['params']['exceptionDetails'].get('exception',{}).get('description'))[:300])
            if r.get('id')==i: return r.get('result',{})
    ev=lambda e: call('Runtime.evaluate',expression=e,returnByValue=True)
    call('Runtime.enable'); call('Page.enable'); call('Page.navigate',url=ROOT.as_uri()+'/index.html?noscale=1&noshow=1&mute=1')
    for _ in range(120):
        if ev('window.READY||0').get('result',{}).get('value'): break
        time.sleep(.25)
    r=ev((ROOT/'tools/test/selftest.js').read_text(encoding='utf-8')); v=r.get('result',{}).get('value')
    sys.stdout.reconfigure(encoding='utf-8'); print('\n'.join(v) if v else r); print('console errors',len(errs),*errs[:5]); sys.exit(0 if v and not errs and not any(x.startswith('FAIL') for x in v) else 1)
finally: p.terminate()
