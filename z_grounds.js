/* ===== Groundsman's shed: mowing patterns, grass care, ground staff (z_grounds.js) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.gdhero{position:relative;border-radius:18px;overflow:hidden;margin:6px 0 10px;background:#2f6b37;box-shadow:0 10px 24px -10px rgba(0,0,0,.7)}
.gdhero canvas{display:block;width:100%;height:auto}
.gdhero .ov{position:absolute;left:0;right:0;bottom:0;padding:26px 14px 12px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.78));display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
.gdhero .ov b{font:800 50px/.9 'Barlow Condensed';display:block}.gdhero .ov small{display:block;font:700 11px Barlow;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.gdhero .ov em{font:800 20px/1 'Barlow Condensed';font-style:normal;padding:6px 10px;border-radius:99px;background:rgba(0,0,0,.45)}
.gdhero .wx{position:absolute;top:10px;right:10px;padding:5px 10px;border-radius:99px;background:rgba(0,0,0,.5);font:700 12px Barlow;color:#fff}
.gdbar{height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:2px 0 10px}.gdbar i{display:block;height:100%;border-radius:99px}
.gdfx{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:4px}
.gdfx div{padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.06);font:600 13px/1.25 Barlow}.gdfx div small{display:block;color:var(--mut);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.06em}
.gdfx div b{font:800 19px 'Barlow Condensed'}
.gdwho{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);margin:8px 0 2px;font:600 14px Barlow}.gdwho canvas{border-radius:50%;flex:none}.gdwho small{display:block;color:var(--mut);font-size:12px}
.gdpats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gdpat{position:relative;border:2px solid rgba(255,255,255,.06);border-radius:14px;background:var(--pan2);padding:5px 5px 7px;color:#fff;text-align:left;font:inherit}
.gdpat canvas{width:100%;aspect-ratio:70/48;border-radius:9px;display:block}.gdpat b{font:700 13px/1.15 Barlow;display:block;margin:5px 2px 0}.gdpat small{display:block;font-size:11px;line-height:1.2;color:var(--mut);margin:1px 2px 0}
.gdpat.sel{border-color:var(--warn);background:rgba(255,196,58,.1)}.gdpat .now{position:absolute;top:9px;left:9px;padding:2px 7px;border-radius:99px;background:var(--ok);color:#06130c;font:800 10px Barlow;letter-spacing:.05em}
.gdpat.lk canvas{filter:grayscale(1) brightness(.45)}.gdpat.lk::after{content:'🔒';position:absolute;top:22%;left:0;right:0;text-align:center;font-size:20px}
.gdmowb{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}.gdmowb small{font:600 12px Barlow;opacity:.75}
.gdseg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.07)}
.gdseg button{min-height:46px;border:0;border-radius:10px;background:none;color:#fff;font:700 14px Barlow;line-height:1.1}.gdseg button small{display:block;font-size:11px;color:var(--mut);font-weight:600}
.gdseg button.on{background:#fff;color:#0b0d0c}.gdseg button.on small{color:#3a4440}
.gdnote{font:600 13px/1.35 Barlow;color:var(--mut);margin:8px 2px 0}
.gdrow{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:10px 11px;border-radius:14px;background:var(--pan2);border:1px solid var(--line);margin-bottom:7px}
.gdrow .ic{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;font-size:20px}
.gdrow b{display:block;font:700 15px Barlow}.gdrow small{display:block;color:var(--mut);font:500 12px/1.3 Barlow}
.gdrow button{min-width:84px;min-height:40px;padding:0 12px;border:0;border-radius:99px;background:var(--ok);color:#06130c;font:800 13px/1.05 Barlow}
.gdrow button small{font:700 10px Barlow;color:inherit;opacity:.75}
.gdrow button.gh{background:rgba(255,255,255,.1);color:#fff}.gdrow button.fire{background:rgba(255,75,62,.16);color:#ff8a80}
.gdrow button:disabled{opacity:.35}
.gdrow.hired{border-color:rgba(33,208,122,.45);background:rgba(33,208,122,.08)}
.gdsum{display:flex;justify-content:space-between;font:700 13px Barlow;color:var(--mut);margin:2px 4px 0}
#gdmw{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 108px);z-index:40;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 14px;border-radius:16px;background:rgba(12,16,14,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;animation:tin .3s}
#gdmw div{flex:1;min-width:0}#gdmw b{display:block;font:800 16px Barlow}#gdmw small{display:block;font:600 12px Barlow;color:rgba(255,255,255,.65)}
#gdmw .pb{height:5px;border-radius:99px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#gdmw .pb i{display:block;height:100%;background:var(--ok);width:0}
#gdmw button{min-height:40px;padding:0 14px;border:0;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;font:800 13px Barlow}
</style>`);

const GD={tex:null,noise:null,mow:null,sel:null,mesh:null,sess:0,paintKey:''};
const GPAT=[
  {k:'stripes',n:'Classic stripes',d:'14 straight bands'},
  {k:'wide',n:'Wide stripes',d:'7 broad bands'},
  {k:'checker',n:'Checkerboard',d:'Cross-cut squares'},
  {k:'diag',n:'Diagonal',d:'Bands at 45°'},
  {k:'plaid',n:'Tartan',d:'Stripes both ways'},
  {k:'diamond',n:'Diamonds',d:'Crossed diagonals',lock:()=>gdHas('exp')||(S.up.rasen||0)>=1,lt:'Needs experienced groundsman or Pitch level 1'},
  {k:'waves',n:'Waves',d:'Rolling bands',lock:()=>gdHas('exp')||gdHas('app'),lt:'Needs an apprentice or experienced groundsman'},
  {k:'circles',n:'Circles',d:'Rings round the centre spot',lock:()=>gdHas('exp'),lt:'Needs experienced groundsman'},
  {k:'crest',n:'Club crest',d:'Crest in the centre circle',lock:()=>gdHas('head'),lt:'Needs head of grounds'}];
const GSTAFF=[
  {k:'app',n:'Apprentice',ic:'🧑‍🌾',w:450,d:'Care jobs give 30 % more condition. Unlocks Waves.'},
  {k:'exp',n:'Experienced groundsman',ic:'🧔',w:1200,d:'Training wears the pitch 30 % less. Unlocks Diamonds, Waves and Circles.'},
  {k:'irr',n:'Irrigation tech',ic:'💧',w:900,d:'Sprinklers run every day. Dry weeks do no harm.'},
  {k:'head',n:'Head of grounds',ic:'🎩',w:2400,d:'+3 condition every week. Two jobs per slot. Unlocks the club crest.'}];
const GHT=[['Short','fast passing'],['Medium','all-round'],['Long','slow, physical']];
function gdS(){if(!S.grounds)S.grounds={pat:'stripes',h:1,cond:72,wear:.3,staff:{},jobs:{k:0,n:0},water:-1,waterN:0,feedW:-99,seedW:-99,rollD:-1,rain:false,freshW:-1};
  const g=S.grounds;g.staff=g.staff||{};g.jobs=g.jobs||{k:0,n:0};if(g.h===undefined)g.h=1;return g}
const gdHas=k=>!!(S.grounds&&S.grounds.staff&&S.grounds.staff[k]);
const gdWages=()=>GSTAFF.reduce((a,s)=>a+(gdHas(s.k)?s.w:0),0);
const gdSlotKey=()=>S.week*100+S.day*10+S.slot;
const gdJobsLeft=()=>{const g=gdS();return (gdHas('head')?2:1)-(g.jobs.k===gdSlotKey()?g.jobs.n:0)};
function gdUseJob(){const g=gdS(),k=gdSlotKey();if(g.jobs.k!==k)g.jobs={k,n:0};g.jobs.n++}
const gdCareMul=()=>gdHas('app')?1.3:1;
const gdWearMul=()=>{const g=gdS();return (gdHas('exp')?.7:1)*[1.25,1,.8][g.h]*(1-.1*(S.up.rasen||0))};
function gdLabel(c){return c>=85?'Excellent':c>=65?'Good':c>=45?'Fair':c>=25?'Poor':'Ruined'}
function gdCol(c){return c>=65?'var(--ok)':c>=45?'var(--warn)':'var(--acc)'}
function gdXpMul(k){const g=gdS();let m=1+(g.cond-60)/400;if(g.h===0)m*=k==='k'||k==='c'?1.08:k==='d'?.96:1;if(g.h===2)m*=k==='d'?1.08:k==='k'?.92:1;return m}
const gdInj=()=>Math.max(0,(45-gdS().cond)/10);// extra % per player per session
function gdAdd(v){const g=gdS();g.cond=clamp(Math.round((g.cond+v)*10)/10,0,100)}
const pctTxt=v=>(v>=0?'+':'−')+Math.abs(Math.round(v*100))+' %';

/* ---------- Pitch texture ---------- */
function gdShade(g){const cond=g?g.cond:80,h=g?g.h:1,c=[.85,1.3,1.75][h],dry=Math.max(0,(60-cond)/60)*.45;
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));const mid=mix([66,152,75],[150,150,82],dry),off=[4.5*c,8.5*c,5*c];
  const rgb=a=>`rgb(${a.map(v=>clamp(Math.round(v),0,255)).join(',')})`;return {L:rgb(mid.map((v,i)=>v+off[i])),D:rgb(mid.map((v,i)=>v-off[i])),mid,off}}
function gdNoise(w,h){if(GD.noise&&GD.noise.width===w)return GD.noise;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data,r=rng(9);
  for(let p=0;p<d.length;p+=4){const v=r()-.5;if(v>0){d[p]=d[p+1]=d[p+2]=255}d[p+3]=Math.abs(v)*44}x.putImageData(id,0,0);return GD.noise=c}
function gdCrestImg(s,sh){const n=Math.ceil(s*1.15),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  try{drawCrest(x,n/2,n/2,s,'#ffffff','#000000')}catch(e){x.fillStyle='#fff';x.beginPath();x.arc(n/2,n/2,s*.45,0,7);x.fill()}
  const id=x.getImageData(0,0,n,n),d=id.data;for(let p=0;p<d.length;p+=4){if(!d[p+3])continue;const l=d[p]/255,t=l*2-1;for(let i=0;i<3;i++)d[p+i]=sh.mid[i]+sh.off[i]*1.9*t}x.putImageData(id,0,0);return c}
function gdDraw(g,w,h,pat,o){o=o||{};const st=o.st,sh=gdShade(st),m=w/70,L=sh.L,D=sh.D;g.save();
  const bands=n=>{for(let i=0;i<n;i++){g.fillStyle=i%2?D:L;g.fillRect(i*w/n,0,w/n+1,h)}};
  const R=Math.hypot(w,h),b=w/14;
  if(pat==='wide')bands(7);
  else if(pat==='checker'){const cw=w/14,ch=h/10;for(let i=0;i<14;i++)for(let j=0;j<10;j++){g.fillStyle=(i+j)%2?D:L;g.fillRect(i*cw,j*ch,cw+1,ch+1)}}
  else if(pat==='diag'){g.translate(w/2,h/2);g.rotate(-Math.PI/4);for(let i=-Math.ceil(R/b);i<=R/b;i++){g.fillStyle=(i&1)?D:L;g.fillRect(i*b,-R,b+1,2*R)}g.setTransform(1,0,0,1,0,0)}
  else if(pat==='diamond'){const s=b*1.15;g.translate(w/2,h/2);g.rotate(Math.PI/4);const n=Math.ceil(R/s);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){g.fillStyle=((i+j)&1)?D:L;g.fillRect(i*s-s/2,j*s-s/2,s+1,s+1)}g.setTransform(1,0,0,1,0,0)}
  else if(pat==='plaid'){bands(14);g.fillStyle='rgba(15,55,20,.16)';for(let j=0;j<10;j+=2)g.fillRect(0,j*h/10,w,h/10+1)}
  else if(pat==='waves'){g.fillStyle=L;g.fillRect(0,0,w,h);g.fillStyle=D;const bw=h/9,A=bw*.45,lam=w/(2*Math.PI*2.5);for(let j=-1;j<10;j+=1){if(j&1)continue;g.beginPath();g.moveTo(0,j*bw);for(let x=0;x<=w+16;x+=16)g.lineTo(x,j*bw+A*Math.sin(x/lam));for(let x=w+16;x>=0;x-=16)g.lineTo(x,(j+1)*bw+A*Math.sin(x/lam));g.closePath();g.fill()}}
  else if(pat==='circles'){const rw=2.6*m;let k=Math.ceil(R/2/rw);for(let r=k*rw;r>0;r-=rw){g.fillStyle=(k--)&1?D:L;g.beginPath();g.arc(w/2,h/2,r,0,7);g.fill()}}
  else bands(14);
  if(!o.noNoise)g.drawImage(gdNoise(w,h),0,0,w,h);
  if(o.wear&&st){const r=rng(11),wa=.08+.45*(st.wear||0)+.25*(1-st.cond/100);g.fillStyle=`rgba(140,110,60,${Math.min(.75,wa)})`;
    for(const gx of [5.5*m,w-5.5*m]){g.beginPath();g.ellipse(gx,h/2,3*m,5*m,0,0,7);g.fill();g.beginPath();g.ellipse(gx+(gx<w/2?1:-1)*3*m,h/2,1.6*m,2.4*m,0,0,7);g.fill()}
    if(st.cond<60){const n=Math.round((60-st.cond)*.8);g.fillStyle=`rgba(170,150,80,${.12+(60-st.cond)/250})`;for(let i=0;i<n;i++){g.beginPath();g.ellipse(r()*w,r()*h,(1+r()*3)*m,(1+r()*2)*m,r()*3,0,7);g.fill()}}}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=Math.max(1,.12*m);const ox=3*m,oy=3*m,fw=64*m,fh=42*m;g.strokeRect(ox,oy,fw,fh);g.beginPath();g.moveTo(ox+fw/2,oy);g.lineTo(ox+fw/2,oy+fh);g.stroke();g.beginPath();g.arc(ox+fw/2,oy+fh/2,6*m,0,7);g.stroke();
  g.strokeRect(ox,oy+fh/2-10*m,11*m,20*m);g.strokeRect(ox+fw-11*m,oy+fh/2-10*m,11*m,20*m);g.strokeRect(ox,oy+fh/2-4*m,4*m,8*m);g.strokeRect(ox+fw-4*m,oy+fh/2-4*m,4*m,8*m);
  if(pat==='crest'){const s=9.2*m,ci=gdCrestImg(s,sh);g.drawImage(ci,w/2-ci.width/2,h/2-ci.height/2)}
  g.restore()}
function gdPaint(){if(!T.pitchMesh)return;const g=gdS();
  if(!GD.tex){GD.tex=cvTex(2048,1400,()=>{});T.pitchMesh.material.map=GD.tex;T.pitchMesh.material.needsUpdate=true}
  const c=GD.tex.image;gdDraw(c.getContext('2d'),c.width,c.height,g.pat,{st:g,wear:true});GD.tex.needsUpdate=true;
  // the stadium and other pitches share the club pattern, without training wear
  const pk=g.pat+'_'+g.h;if(T.X&&T.X.pitch&&GD.paintKey!==pk){GD.paintKey=pk;const pc=T.X.pitch.image;gdDraw(pc.getContext('2d'),pc.width,pc.height,g.pat,{st:{cond:90,h:g.h,wear:0}});T.X.pitch.needsUpdate=true}}
{const _l=lifeInit;lifeInit=function(){const r=_l.apply(this,arguments);try{gdS();gdPaint()}catch(e){console.warn(e)}return r}}

/* ---------- The mower ---------- */
function gdMower(){if(GD.mesh)return GD.mesh;const G=new THREE.Group(),body=GD.body=SM(CC[0]||'#2e7d32',{roughness:.45}),dark=LM('#1d2226'),grey=SM('#9aa3a8',{roughness:.4,metalness:.5});
  const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;G.add(m);return m};
  add(new THREE.BoxGeometry(1.3,.55,2.1),body,0,.75,0);add(new THREE.BoxGeometry(1.15,.45,.9),body,0,1.15,.55);add(new THREE.BoxGeometry(.7,.12,.6),dark,0,1.12,-.45);add(new THREE.BoxGeometry(.7,.6,.12),dark,0,1.42,-.75);
  const sw=add(new THREE.CylinderGeometry(.22,.22,.05,12),dark,0,1.55,.05);sw.rotation.x=-.9;add(new THREE.BoxGeometry(.06,.5,.06),dark,0,1.3,.12);
  const wheels=[];for(const [x,z,r] of [[-.75,.75,.3],[.75,.75,.3],[-.78,-.7,.45],[.78,-.7,.45]]){const w=add(new THREE.CylinderGeometry(r,r,.26,12),dark,x,r,z);w.rotation.z=Math.PI/2;wheels.push(w)}
  add(new THREE.BoxGeometry(3.6,.28,.9),grey,0,.32,1.75);for(const x of [-1.2,0,1.2]){const rl=add(new THREE.CylinderGeometry(.22,.22,1.1,10),LM('#c9d1d6'),x,.24,1.75);rl.rotation.z=Math.PI/2}
  add(new THREE.BoxGeometry(.25,.25,.9),grey,0,.5,1.2);
  // driver: Kowalski himself
  const st=(typeof STAFF!=='undefined'&&STAFF.find(s=>s.id==='wart'))||{look:{shirt:'#5a6b3e',shorts:'#3b4a2a',skin:'#e0ac83',hair:'#a0a0a0',hs:3,cap:1}};
  const dr=makeChar(st.look);dr.G.position.set(0,.55,-.45);dr.L.rotation.x=dr.R.rotation.x=-1.45;dr.A1.rotation.x=dr.A2.rotation.x=-1;G.add(dr.G);
  G.scale.setScalar(1.35);G.userData.noBake=true;G.traverse(m=>{m.userData.noBake=true});G.userData.wheels=wheels;G.visible=false;T.sc.add(G);return GD.mesh=G}
// lanes along the length of the 70x48 pitch plane (x -27..43, z -26..22), starting at the shed side
function gdRoute(){const pts=[];const n=10,lw=7;for(let i=0;i<n;i++){const x=43-lw/2-i*lw,z0=i%2?22:-26,z1=i%2?-26:22;pts.push([x,z0],[x,z1])}return pts}
function gdMowStart(pat){const g=gdS();if(GD.mow)return;if(gdJobsLeft()<=0){toast('Kowalski is busy this slot.');return}
  closeSheet().then(()=>{gdUseJob();hideCtx();const c=document.createElement('canvas');c.width=2048;c.height=1400;const st=Object.assign({},g,{cond:Math.min(100,g.cond+2*gdCareMul())});gdDraw(c.getContext('2d'),2048,1400,pat,{st,wear:true});
    const mw=gdMower();if(GD.body&&CC[0])GD.body.color.set(CC[0]);
    const rt=gdRoute();let len=0;for(let i=1;i<rt.length;i++)len+=Math.hypot(rt[i][0]-rt[i-1][0],rt[i][1]-rt[i-1][1]);
    const w=T.st&&T.st.wart;GD.mow={pat,c,rt,seg:1,t:0,len,done:0,last:performance.now(),up:0,wasVis:w?w.G.visible:true,prev:{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom,focus:CAM.focus}};
    mw.position.set(rt[0][0],0,rt[0][1]);mw.rotation.y=0;mw.visible=true;
    camTween({el:.9,zoom:.55},1000);
    const el=document.createElement('div');el.id='gdmw';el.innerHTML=`<div><b>Kowalski is mowing</b><small>${esc(GPAT.find(p=>p.k===pat).n)} · time-lapse</small><div class="pb"><i></i></div></div><button data-gd="skip">Skip ›</button>`;($('#app')||document.body).appendChild(el);
    requestAnimationFrame(gdMowTick)})}
function gdMowTick(now){const mw=GD.mow;if(!mw)return;const dt=Math.min(.25,(now-mw.last)/1000);mw.last=now;
  if(M||CINE){gdMowEnd();return}
  const w=T.st&&T.st.wart;if(w){w.G.visible=false}
  const ctx=GD.tex.image.getContext('2d'),sp=30;let adv=sp*dt;
  const paint=(a,b,za,zb)=>{if(a[0]!==b[0])return;// only lanes (straight along z) cut grass
    const x0=Math.round((a[0]-3.5+27)/70*2048),x1=Math.round((a[0]+3.5+27)/70*2048);let zz0=Math.min(za,zb),zz1=Math.max(za,zb);const y0=Math.max(0,Math.floor((zz0+26)/48*1400)-2),y1=Math.min(1400,Math.ceil((zz1+26)/48*1400)+2);
    if(y1>y0)ctx.drawImage(mw.c,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0)};
  while(adv>0&&mw.seg<mw.rt.length){const a=mw.rt[mw.seg-1],b=mw.rt[mw.seg],L=Math.hypot(b[0]-a[0],b[1]-a[1]),s=Math.min(adv,L-mw.t);const t0=mw.t;mw.t+=s;adv-=s;mw.done+=s;
    const za=a[1]+(b[1]-a[1])*t0/L,zb=a[1]+(b[1]-a[1])*mw.t/L;paint(a,b,za,zb);
    if(mw.t>=L-1e-6){mw.seg++;mw.t=0}}
  if(mw.seg>=mw.rt.length){gdMowEnd();return}
  const a=mw.rt[mw.seg-1],b=mw.rt[mw.seg],L=Math.hypot(b[0]-a[0],b[1]-a[1]),f=mw.t/L,G=GD.mesh;G.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);
  const ang=Math.atan2(b[0]-a[0],b[1]-a[1]);let da=ang-G.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));G.rotation.y+=da*Math.min(1,dt*9);
  {const fx=G.position.x*.85+8*.15,fz=G.position.z*.85-2*.15,sc=sceneAt(fx,fz,{el:.9,zoom:.55,frac:.5});CAM.focus=[sc.x,sc.z]}
  G.userData.wheels.forEach(wh=>wh.rotation.x+=sp*dt*1.5);G.position.y=Math.abs(Math.sin(now/90))*.03;
  if(now-mw.up>110){mw.up=now;GD.tex.needsUpdate=true;const bar=document.querySelector('#gdmw .pb i');if(bar)bar.style.width=(mw.done/mw.len*100).toFixed(1)+'%'}
  requestAnimationFrame(gdMowTick)}
function gdMowEnd(){const mw=GD.mow;if(!mw)return;GD.mow=null;const g=gdS();g.pat=mw.pat;gdAdd(2*gdCareMul());let morale=false;if(g.freshW!==S.week){g.freshW=S.week;S.moral=clamp(S.moral+2,0,100);morale=true}
  gdPaint();const G=GD.mesh,w=T.st&&T.st.wart;if(G){G.visible=false}if(w){w.G.visible=true;if(!CINE&&!M){w.G.position.set(G.position.x,0,G.position.z);w.steer(G.position.x,G.position.z);w.go(58,-18)}}
  const el=$('#gdmw');if(el)el.remove();if(!CINE&&!M&&!PAUSE){const p=mw.prev;CAM.focus=p.focus||null;camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800)}
  if(CTX&&CTX.key==='wart')showCtx(CTX);toast(`Fresh cut: ${GPAT.find(p=>p.k===mw.pat).n}${morale?' · morale +2':''}`);hud();save()}

/* ---------- Care ---------- */
const GCARE=[
  {k:'water',n:'Water',ic:'💧',col:'#5fd0ff'},
  {k:'roll',n:'Roll',ic:'🛞',col:'#c58bff'},
  {k:'feed',n:'Feed',ic:'🌱',col:'#7fe0a0'},
  {k:'seed',n:'Re-seed goalmouths',ic:'🥅',col:'#ffc43a'}];
function gdCareInfo(k){const g=gdS(),cm=gdCareMul(),jl=gdJobsLeft()>0,mny=c=>S.cheat||S.money>=c;
  if(k==='water'){if(gdHas('irr'))return {v:0,sub:'Sprinklers do it every day',btn:'Auto',dis:true};const done=g.water===dayKey();return {v:g.rain?1:3,sub:g.rain?'Rain this week, it helps little. Free, once a day':`Free, once a day. Watered ${g.waterN} of 3 days this week`,btn:done?'Done':'Free',dis:done}}
  if(k==='roll'){const done=g.rollD===dayKey();return {v:4,sub:'Flattens bumps. Takes Kowalski’s slot, once a day',btn:done?'Done':jl?'1 job':'Busy',dis:done||!jl}}
  if(k==='feed'){const done=g.feedW===S.week;return {v:8,cost:2000,sub:`${fmt(2000)} fertiliser, once a week. Takes a job`,btn:done?'Done':jl?fmt(2000):'Busy',dis:done||!jl||!mny(2000)}}
  if(k==='seed'){const wait=2-(S.week-g.seedW);return {v:12,cost:3500,sub:`${fmt(3500)}, fixes worn goalmouths. Every 2 weeks. Takes a job`,btn:wait>0?`In ${wait} wk`:jl?fmt(3500):'Busy',dis:wait>0||!jl||!mny(3500)}}}
function gdCare(k){const g=gdS(),i=gdCareInfo(k);if(i.dis)return;const v=Math.round(i.v*gdCareMul()*10)/10;
  if(k==='water'){g.water=dayKey();g.waterN=Math.min(3,(g.waterN||0)+1)}
  if(k==='roll'){g.rollD=dayKey();gdUseJob()}
  if(k==='feed'){g.feedW=S.week;gdUseJob()}
  if(k==='seed'){g.seedW=S.week;g.wear=0;gdUseJob()}
  if(i.cost&&!S.cheat)S.money-=i.cost;gdAdd(v);gdPaint();hud();save();toast(`${GCARE.find(c=>c.k===k).n}: condition +${v}`)}

/* ---------- Weekly + training hooks ---------- */
function gdWeek(){const g=gdS();let d=-3;const dry=!g.rain&&!gdHas('irr');if(dry)d-=Math.max(0,6-2*(g.waterN||0));d*=gdWearMul()/((gdHas('exp')?.7:1));if(gdHas('head'))d+=3;
  if(g.pat==='crest')S.fans=clamp(S.fans+1,0,100);g.last={d:Math.round(d*10)/10,dry};gdAdd(d);g.wear=Math.min(1,(g.wear||0)+.05);g.rain=R()<.45;g.waterN=0;gdPaint()}
{const _w=weekTick;weekTick=function(){const r=_w.apply(this,arguments);try{gdWeek()}catch(e){console.warn(e)}return r}}
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);const v=gdWages();if(v&&S.fin){S.fin.cost['Ground staff']=-v;return n-v}return n}}
function gdWearSession(int,auto){const g=gdS();const d=(auto?1.2:[1,2,3][int||1])*gdWearMul();g.cond=clamp(Math.round((g.cond-d)*10)/10,0,100);g.wear=Math.min(1,(g.wear||0)+.03)}
{const _x=xpGain;xpGain=function(p,k,v){try{if(TR.on&&TR.t0&&performance.now()-TR.t0<500){const g=gdS();
    if(GD.sess!==TR.t0){GD.sess=TR.t0;gdWearSession(TR.int);setTimeout(()=>{try{gdPaint()}catch(e){}},9000)}
    v*=gdXpMul(k);if(!p.inj&&R()<gdInj()/100){p.inj=2+Math.floor(R()*3);S.log.unshift(`${p.name} turned an ankle on the bumpy pitch.`)}}}catch(e){}
  return _x.call(this,p,k,v)}}
{const _p=logPlan;logPlan=function(type,cat){if(type==='auto')try{gdWearSession(0,true)}catch(e){}return _p.apply(this,arguments)}}

/* ---------- The page ---------- */
function gdHtml(){const g=gdS(),cond=Math.round(g.cond),sel=GD.sel||g.pat,jl=gdJobsLeft(),xm=1+(g.cond-60)/400,inj=gdInj();
  const sp=GPAT.find(p=>p.k===sel),locked=sp.lock&&!sp.lock();
  const up=(k,ic,lab)=>{const lv=S.up[k]||0,max=UP[k].lv.length,cur=lv?UP[k].lv[lv-1][0]:'Not built',nx=lv<max?UP[k].lv[lv][0]:null;
    return `<div class="gdrow"><span class="ic" style="background:rgba(255,255,255,.08)">${ic}</span><span><b>${lab} · ${esc(cur)}</b><small>${nx?'Next: '+esc(nx)+' – '+esc(UP[k].lv[lv][1]):'Fully built'}</small></span><button class="gh" data-gd="up:${k}">${nx?'Build':'View'}</button></div>`};
  return `<h2>Groundsman’s shed</h2><p class="sub">Kowalski keeps the grass. You choose the look and the care.</p>
  <div class="gdhero"><canvas id="gdHero" width="700" height="480"></canvas><span class="wx">${g.rain?'🌧 Rain this week':gdHas('irr')?'☀ Dry · sprinklers on':'☀ Dry week'}</span>
   <div class="ov"><div><small>Pitch condition</small><b>${cond}</b></div><em style="color:${gdCol(cond)}">${gdLabel(cond)}</em></div></div>
  <div class="gdbar"><i style="width:${cond}%;background:${gdCol(cond)}"></i></div>
  <div class="gdfx"><div><small>Training XP</small><b style="color:${xm>=1?'var(--ok)':'var(--acc)'}">${pctTxt(xm-1)}</b></div><div><small>Injury risk</small><b style="color:${inj>0?'var(--acc)':'var(--ok)'}">${inj>0?'+'+inj.toFixed(1)+' %':'Normal'}</b></div></div>
  <p class="gdnote">${cond>=65?'Players get more out of training on good grass.':cond>=45?'The pitch is tired. Water and roll it.':'Bumpy and bare. Players learn less and can get hurt.'} Every session wears it down${g.rain||gdHas('irr')?'.':', and dry weeks too.'}</p>
  <div class="gdwho">${por('s:wart',40,40)}<span>Groundsman Kowalski<small>${jl>0?(jl>1?'2 jobs free this slot':'Free for a job this slot'):'Busy until the next slot'}${gdHas('head')?' · head of grounds helps':''}</small></span></div>
  <div class="gl"><span>Mowing pattern</span><span>Main training pitch</span></div>
  <div class="gdpats">${GPAT.map(p=>{const lk=p.lock&&!p.lock();return `<button class="gdpat${p.k===sel?' sel':''}${lk?' lk':''}" data-gd="pat:${p.k}"><canvas data-gdpv="${p.k}" width="140" height="96"></canvas>${p.k===g.pat?'<span class="now">NOW</span>':''}<b>${p.n}</b><small>${lk?p.lt:p.d}</small></button>`}).join('')}</div>
  <button class="btn gdmowb" data-gd="mow" ${locked||jl<=0?'disabled':''}>${locked?'Locked':jl<=0?'Kowalski is busy':(sel===g.pat?'Mow '+sp.n+' again':'Mow '+sp.n)}<small>${locked?esc(sp.lt):'Takes a job · fresh cut +'+Math.round(2*gdCareMul())+' condition, morale +2 once a week'}</small></button>
  <div class="gl"><span>Mowing height</span><span>next cut</span></div>
  <div class="gdseg">${GHT.map((h,i)=>`<button class="${g.h===i?'on':''}" data-gd="h:${i}">${h[0]}<small>${h[1]}</small></button>`).join('')}</div>
  <p class="gdnote">${['Short grass: the ball runs fast. Passing and team play +8 %, duels −4 %. Wears 25 % faster.','Medium: no bonus, no penalty.','Long grass: slow and heavy. Duels +8 %, passing −8 %. Wears 20 % slower.'][g.h]}</p>
  <div class="gl"><span>Grass care</span><span>${gdHas('app')?'apprentice +30 %':''}</span></div>
  ${GCARE.map(c=>{const i=gdCareInfo(c.k);return `<div class="gdrow"><span class="ic" style="background:${c.col}22">${c.ic}</span><span><b>${c.n} <span style="color:var(--ok)">${i.v?'+'+Math.round(i.v*gdCareMul()*10)/10:''}</span></b><small>${i.sub}</small></span><button data-gd="care:${c.k}" ${i.dis?'disabled':''}>${i.btn}</button></div>`}).join('')}
  <div class="gl"><span>Ground staff</span><span>${fmt(gdWages())} / week</span></div>
  ${GSTAFF.map(s=>{const h=gdHas(s.k);return `<div class="gdrow${h?' hired':''}"><span class="ic" style="background:rgba(255,255,255,.08)">${s.ic}</span><span><b>${s.n}</b><small>${s.d}</small><small style="color:var(--ink)">${fmt(s.w)} a week${h?' · on the team':''}</small></span>${h?`<button class="fire" data-gd="fire:${s.k}">Let go</button>`:`<button data-gd="hire:${s.k}">Hire</button>`}</div>`}).join('')}
  <div class="gdsum"><span>Wages show in the weekly finances as “Ground staff”.</span></div>
  <div class="gl"><span>Facilities</span><span>upgrade tree</span></div>
  ${up('rasen','🌿','Pitch')}${up('flutlicht','💡','Floodlights')}${up('jugend','⚽','Youth pitch')}
  <button class="btn ghost" data-close>Back</button>`}
function gdPage(keep){const y=keep?card.scrollTop:0;openPage(gdHtml(),{back:'Grounds',scene:sceneAt(58,-24,{el:.8,zoom:.5,frac:.2})});
  card.querySelectorAll('canvas[data-gdpv]').forEach(c=>{gdDraw(c.getContext('2d'),c.width,c.height,c.dataset.gdpv,{st:Object.assign({},gdS(),{cond:85}),noNoise:true})});
  const hc=$('#gdHero');if(hc){if(!GD.tex)gdPaint();if(GD.tex)hc.getContext('2d').drawImage(GD.tex.image,0,0,hc.width,hc.height)}
  if(keep)card.scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gd]');if(!b)return;e.preventDefault();e.stopPropagation();const [a,v]=b.dataset.gd.split(':'),g=gdS();
  if(a==='skip'){const mw=GD.mow;if(mw){const x=GD.tex.image.getContext('2d');x.drawImage(mw.c,0,0);GD.tex.needsUpdate=true;gdMowEnd()}return}
  if(b.disabled)return;
  if(a==='pat'){GD.sel=v;return gdPage(true)}
  if(a==='mow'){const p=GPAT.find(x=>x.k===(GD.sel||g.pat));if(p.lock&&!p.lock())return;GD.sel=null;return gdMowStart(p.k)}
  if(a==='h'){g.h=+v;gdPaint();save();return gdPage(true)}
  if(a==='care'){gdCare(v);return gdPage(true)}
  if(a==='hire'){g.staff[v]=1;toast(`${GSTAFF.find(s=>s.k===v).n} hired`);save();return gdPage(true)}
  if(a==='fire'){delete g.staff[v];const p=GPAT.find(x=>x.k===g.pat);if(p.lock&&!p.lock())toast('The pattern stays until the next cut.');save();return gdPage(true)}
  if(a==='up'){closeSheet().then(()=>doAct('ausbau:'+v));return}},true);

/* ---------- Context bar ---------- */
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(!c||!t)return c;
  if(t.key==='wart'&&!t.kind){const g=gdS(),wi=gdCareInfo('water');c.sub=`Pitch ${Math.round(g.cond)} · ${gdLabel(g.cond)} · ${GPAT.find(p=>p.k===g.pat).n}`;
    c.acts=[['gdshed','Shed','Mow & care',false],['gdwater','Water',gdHas('irr')?'sprinklers':wi.dis?'done today':'free',!!wi.dis],['ausbau:rasen','Pitch',(S.up.rasen||0)>=UP.rasen.lv.length?'Max':'Upgrade',false],['ausbau:flutlicht','Floodlights',S.up.flutlicht?'Built':'Build',false]];c.main='gdshed'}
  if(t.kind==='st'&&t.id==='wart'){c.acts=c.acts.filter(a=>a[0]!=='ausbau');c.acts.splice(1,0,['gdshed','Mow','Pattern & care',false]);c.sub=`Groundsman · pitch ${Math.round(gdS().cond)}`}
  return c}}
{const _d=doAct;doAct=function(a){if(a==='gdshed'){if(PAUSE)return;hideCtx();return gdPage()}if(a==='gdwater'){if(PAUSE)return;gdCare('water');const t=CTX;if(t)showCtx(t);return}return _d.apply(this,arguments)}}
