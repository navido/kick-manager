# Builds dist/ (installable, offline Home Screen app) from ../index.html
import base64,hashlib,json,os,re,subprocess,tarfile,glob,shutil
from PIL import Image,ImageDraw
root=os.path.dirname(os.path.abspath(__file__))+'/../'
out=root+'pwa/dist/'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
html=open(root+'index.html').read()
DL=root+'pwa/.deps/'
PKGS=['three@0.128.0']+['@fontsource/%s@5'%f for f in ('barlow','barlow-condensed','caveat','permanent-marker','cormorant-garamond','space-mono','bebas-neue')]
if len(glob.glob(DL+'*.tgz'))<len(PKGS):
    os.makedirs(DL,exist_ok=True); subprocess.run(['npm','pack',*PKGS],cwd=DL,check=True)
def member(pkg,path):
    t=glob.glob(f'{DL}{pkg}-[0-9]*.tgz')[0]
    with tarfile.open(t) as tf: return tf.extractfile('package/'+path).read()
# three.js inline
three=member('three','build/three.min.js').decode().replace('</script','<\\/script')
tag='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
assert tag in html; html=html.replace(tag,'<script>'+three+'</script>')
# fonts inline
link=re.search(r'<link href="https://fonts\.googleapis\.com/css2\?([^"]+)"[^>]*>',html)
css=''
for fam in re.findall(r'family=([^&]+)',link.group(1)):
    name,_,w=fam.partition(':'); name=name.replace('+',' '); slug=name.lower().replace(' ','-')
    for wt in (w.replace('wght@','').split(';') if w else ['400']):
        data=member('fontsource-'+slug,f'files/{slug}-latin-{wt}-normal.woff2')
        css+=f"@font-face{{font-family:'{name}';font-weight:{wt};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(data).decode()}) format('woff2')}}\n"
html=html.replace(link.group(0),'<style>'+css+'</style>')
head='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Kick Manager">
<meta name="theme-color" content="#16301f">
<style>html,body{background:#16301f}@media (display-mode:standalone){html,body{height:100vh;overflow:hidden}}</style>
<script>window.KMB='@@BUILD@@';if('serviceWorker' in navigator){
/* a newer version is stored: open it at once, but only while the start screen is still waiting */
navigator.serviceWorker.addEventListener('message',e=>{const i=document.getElementById('intro');if(e.data&&e.data.km&&e.data.km!==KMB&&i&&!i.classList.contains('go')&&!i.classList.contains('out'))location.reload()});
addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{}))}</script>
'''
html=html.replace('<title>',head+'<title>',1)
ver=hashlib.sha1(html.encode()).hexdigest()[:10]; html=html.replace('@@BUILD@@',ver)
open(out+'index.html','w').write(html)
# icon: a simple bee on yellow
def icon(n):
    S=1024; im=Image.new('RGB',(S,S),'#f2c200'); d=ImageDraw.Draw(im); K='#111111'
    for box in ((170,230,480,520),(544,230,854,520)): d.ellipse(box,fill='#ffffff',outline=K,width=26)
    body=Image.new('L',(S,S),0); ImageDraw.Draw(body).ellipse((322,350,702,870),fill=255)
    stripes=Image.new('RGB',(S,S),'#f2c200'); s=ImageDraw.Draw(stripes)
    for y in (520,690): s.rectangle((0,y,S,y+90),fill=K)
    im.paste(stripes,(0,0),body); d=ImageDraw.Draw(im)
    d.ellipse((322,350,702,870),outline=K,width=30)
    d.ellipse((392,210,632,450),fill=K)
    for a,b in (((450,240),(370,120)),((574,240),(654,120))):
        d.line([a,b],fill=K,width=26); d.ellipse((b[0]-30,b[1]-30,b[0]+30,b[1]+30),fill=K)
    d.polygon([(470,860),(554,860),(512,950)],fill=K)
    im.resize((n,n),Image.LANCZOS).save(out+f'icon-{n}.png')
for n in (180,192,512): icon(n)
json.dump({"name":"Kick Manager","short_name":"Kick Manager","start_url":"./","scope":"./","display":"fullscreen","orientation":"portrait","background_color":"#16301f","theme_color":"#16301f","icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in (192,512)]},open(out+'manifest.webmanifest','w'))
files=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
# The page itself comes from the network when it answers within 3 seconds, else from the store. Everything else comes from the store.
open(out+'sw.js','w').write(f"""const V='{ver}',C='km-'+V,F={json.dumps(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('km-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll()).then(l=>l.forEach(c=>c.postMessage({{km:V}})))));
const stored=r=>caches.match(r,{{ignoreSearch:true}});
function page(r){{const net=fetch(r.url,{{cache:'no-cache'}}).then(x=>{{if(!x.ok||x.redirected)throw 0;return x}});net.catch(()=>{{}});
  return Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>stored(r).then(x=>x||net)).catch(()=>fetch(r))}}
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET')return;e.respondWith(e.request.mode==='navigate'?page(e.request):stored(e.request).then(r=>r||fetch(e.request)))}});
""")
z=root+'pwa/KickManager-App'; shutil.make_archive(z,'zip',out)
print('external refs:',re.findall(r'(?:src|href)="https?://[^"]+"',html)[:5]); print(os.path.getsize(z+'.zip'),os.listdir(out))
