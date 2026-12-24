/* ===== Start wizard: found the club inside the 3D world. Every choice shows up on a real object. ===== */
let WZ=null;
const wzEsc=esc,wzRM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const MG_SKIN=['#f6d7bd','#f1c9a5','#e0ac83','#c68a62','#8d5a3b','#5e3a24'],MG_HAIR=['#1a1a1a','#3a2a1c','#6b4526','#c9a060','#b5462a','#8f9498','#e4e0d6'];
const MG_HS=['Short','Parted','Curly','Long','Bun','Buzz cut','Bald'],MG_BE=['No beard','Stubble','Full beard'],MG_FIT=['Tracksuit','Suit','Coat','Polo'],MG_EX=['Nothing','Glasses','Cap'];
const MG_DEF={name:'Alex Hartley',skin:'#e0ac83',hair:'#3a2a1c',hs:0,be:0,fit:0,ex:0};
const mgr=()=>S.mgr||null,mgrLast=()=>{const m=mgr();return m&&m.name?m.name.trim().split(/\s+/).pop():''};
/* the manager's small figure on the grounds */
function meLook(){const m=mgr();if(!m)return {shirt:'#1f2a33',shorts:'#1f2a33',track:1,skin:'#e0ac83',hair:'#3a2a1c',hs:0,cap:1};
  const F=[{shirt:CC[0],shorts:CC[0],stripe:CC[1]},{shirt:'#262b33',shorts:'#262b33'},{shirt:'#a9825a',shorts:'#2b2f36',stripe:CC[0]},{shirt:CC[1],shorts:'#22272e',stripe:CC[0]}][m.fit|0];
  return Object.assign({track:1,skin:m.skin,hair:m.hs===6?m.skin:m.hair,hs:m.hs>=5?3:0,cap:m.ex===2?1:0},F)}
function meDress(){const e=T.me;if(!e)return;const keep=e.G.children.filter(c=>c.userData.ring),n=makeChar(meLook());e.G.clear();n.G.children.slice().forEach(c=>e.G.add(c));keep.forEach(c=>e.G.add(c));n.G=e.G;e.c=n;e._cast=null;e._con=undefined;e.G.traverse(m=>{if(m.isMesh)m.userData.ent=e});makeGhost()}
/* ---- signs and flag that stay on the grounds ---- */
const SGN={club:[-30.5,41],mgr:[-19.95,42.3]};
function fitText(g,t,x,y,w,px,wt){let s=px;do{g.font=`${wt||800} ${s}px "Barlow Condensed",Barlow,sans-serif`;s-=3}while(g.measureText(t).width>w&&s>14);g.fillText(t,x,y)}
function drawClubSign(g,W,H){const a=CC[0],b=CC[1],c=S.club||{};g.fillStyle=a;g.fillRect(0,0,W,H);g.strokeStyle=b;g.lineWidth=10;g.strokeRect(20,20,W-40,H-40);g.lineWidth=3;g.strokeRect(36,36,W-72,H-72);
  drawCrest(g,208,H/2-4,300,a,b,c.crest,CLUB);g.fillStyle=b;g.textAlign='center';g.textBaseline='middle';
  const w=(CLUB||'').trim().toUpperCase().split(/\s+/),X=676,MW=580;let L=[w.join(' ')];if(w.length>1&&L[0].length>10){let best=1e9;for(let i=1;i<w.length;i++){const p=w.slice(0,i).join(' '),q=w.slice(i).join(' '),d=Math.max(p.length,q.length);if(d<best){best=d;L=[p,q]}}}
  const nk=(c.nick||'').trim();if(L.length>1){fitText(g,L[0],X,H*.29,MW,136);fitText(g,L[1],X,H*.55,MW,136)}else fitText(g,L[0],X,H*.42,MW,168);
  if(nk){g.globalAlpha=.75;g.fillRect(X-210,H*.72,420,3);g.globalAlpha=1;fitText(g,'Home of '+nk,X,H*.82,MW,52,600)}}
function drawMgrSign(g,W,H){const m=mgr();g.fillStyle='#f4f4f2';g.fillRect(0,0,W,H);g.fillStyle=CC[0];g.fillRect(0,0,W,H*.3);g.fillRect(0,H-16,W,16);g.fillStyle=CC[1];g.textAlign='center';g.textBaseline='middle';fitText(g,'RESERVED',W/2,H*.16,W-60,78);
  g.fillStyle='#14181b';fitText(g,'CLUB MANAGER',W/2,H*.44,W-60,54,700);fitText(g,(m&&m.name||'').trim()||'THE GAFFER',W/2,H*.7,W-44,96)}
function drawFlag(g,W,H){const a=CC[0],b=CC[1];g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;g.fillRect(0,H*.1,W,H*.06);g.fillRect(0,H*.84,W,H*.06);drawCrest(g,W/2,H/2-2,H*.6,a,b,S.club&&S.club.crest,CLUB)}
function repaint(t,fn){if(!t)return;const c=t.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);fn(g,c.width,c.height);t.needsUpdate=true}
/* redraw everything that carries the club's name, crest or colours */
function clubDress(){if(!T.sc)return;const F=T.flags&&T.flags[0];if(F){if(!T.flagTx){T.flagTx=cvTex(512,320,drawFlag);F.m.material.map=T.flagTx;F.m.material.needsUpdate=true}else repaint(T.flagTx,drawFlag)}
  (T.cc0||[]).forEach(m=>m.material.color.set(CC[0]));repaint(T.sgClub,drawClubSign);repaint(T.sgMgr,drawMgrSign);(T.sgPost||[]).forEach(m=>m.material.color.set(CC[0]))}
function buildSigns(){const G=new THREE.Group();T.dyn.add(G);T.sgPost=[];const wd=LM('#5b4330'),st=LM('#8b939a');
  {const [x,z]=SGN.club;for(const s of [-1,1]){mesh(new THREE.BoxGeometry(.28,3.5,.28),wd,x+s*2.75,1.75,z,{par:G});mesh(new THREE.BoxGeometry(.4,.14,.4),wd,x+s*2.75,3.55,z,{par:G,noCast:true})}
   const fr=mesh(new THREE.BoxGeometry(5.3,2.75,.18),LM(CC[0]),x,2.05,z,{par:G});T.sgPost.push(fr);T.sgClub=cvTex(1024,512,drawClubSign);
   for(const s of [1,-1]){const p=mesh(new THREE.PlaneGeometry(5.1,2.55),new THREE.MeshBasicMaterial({map:T.sgClub,color:'#ececec'}),x,2.05,z+s*.1,{par:G,noCast:true});if(s<0)p.rotation.y=Math.PI}
   mesh(new THREE.BoxGeometry(5,.42,.8),LM('#7b6a58'),x,.21,z+.55,{par:G});const r=rng(12),fc=['#e7473c','#f4c542','#f6f3ea','#d46aa0'];for(let i=0;i<22;i++){const fx=x-2.3+i*.22;mesh(new THREE.IcosahedronGeometry(.17,0),new THREE.MeshLambertMaterial({color:'#4b8a3d',flatShading:true}),fx,.48,z+.45+r()*.25,{par:G,noCast:true});if(i%2)mesh(new THREE.IcosahedronGeometry(.085,0),LM(fc[i%4]),fx,.66,z+.55+r()*.2,{par:G,noCast:true})}}
  {const [x,z]=SGN.mgr;mesh(new THREE.CylinderGeometry(.035,.035,1.9,8),st,x,.95,z-.05,{par:G});mesh(new THREE.BoxGeometry(.98,.66,.05),st,x,1.62,z,{par:G});T.sgMgr=cvTex(768,512,drawMgrSign);mesh(new THREE.PlaneGeometry(.94,.62),new THREE.MeshBasicMaterial({map:T.sgMgr,color:'#ececec'}),x,1.62,z+.03,{par:G,noCast:true})}}
{const _b=buildDynamic;buildDynamic=function(){if(!T.sgSolid&&T.solid){T.solid.push([-33.5,40.6,-27.5,42.1],[-20.3,42,-19.6,42.6]);T.sgSolid=1}const r=_b.apply(this,arguments);try{buildSigns();clubDress()}catch(e){console.error(e)}return r};
 const _k=bakeStatic;bakeStatic=function(){T.cc0=[];const hx=new THREE.Color(CC[0]).getHex();const w=o=>{if(o===T.dyn)return;if(o.isMesh&&o.material&&o.material.color&&!o.material.map&&o.material.color.getHex()===hx){o.userData.noBake=1;T.cc0.push(o)}o.children.forEach(w)};w(T.sc);return _k.apply(this,arguments)}}
/* ---- close-up figures ---- */
function shirtTex(o){return cvTex(1024,512,(g,W,H)=>{const F=256,B=768;g.textAlign='center';g.textBaseline='middle';
  if(o.kit){const k=o.kit;g.fillStyle=k.c1;g.fillRect(0,0,W,H);g.fillStyle=k.c2;
    if(k.pat==='stripes')for(let i=-1;i<11;i++)g.fillRect(F+i*102.4-26-256,0,52,H);
    else if(k.pat==='hoops')for(let y=70;y<H;y+=130)g.fillRect(0,y,W,62);
    else if(k.pat==='halves')g.fillRect(F,0,512,H);
    else if(k.pat==='sash')for(const c of [F,B]){const s=c===F?1:-1;g.beginPath();g.moveTo(c-s*190,0);g.lineTo(c-s*90,0);g.lineTo(c+s*190,H);g.lineTo(c+s*90,H);g.closePath();g.fill()}
    else g.fillRect(0,H-26,W,26);
    drawCrest(g,F+82,150,100,CC[0],CC[1],S.club.crest,CLUB);
    if(o.nr){const busy=k.pat!=='plain';if(busy){g.fillStyle=k.c1;g.beginPath();g.arc(B,250,150,0,7);g.fill()}g.fillStyle=k.c2;g.font='800 270px "Barlow Condensed",Barlow';g.fillText(o.nr,B,262)}return}
  const m=o.m,a=CC[0],b=CC[1],ini=(m.name||'').trim().split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()).slice(0,3).join('');
  if(m.fit===0){g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;g.fillRect(0,236,W,18);g.fillRect(0,268,W,8);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(F-3,0,6,H);g.fillStyle='#c9ced2';g.fillRect(F-6,30,12,34);drawCrest(g,F+92,150,96,a,b,S.club.crest,CLUB);g.fillStyle=b;g.font='800 74px "Barlow Condensed",Barlow';g.fillText(ini,F-92,152);fitText(g,'MANAGER',B,140,330,86)}
  else if(m.fit===1||m.fit===2){const c=m.fit===1?'#262b33':'#a9825a',d=m.fit===1?'#1b1f26':'#8d6a46';g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#f4f4f2';g.beginPath();g.moveTo(F-74,0);g.lineTo(F+74,0);g.lineTo(F,m.fit===1?300:230);g.closePath();g.fill();
    if(m.fit===1){g.fillStyle=a;g.beginPath();g.moveTo(F-17,0);g.lineTo(F+17,0);g.lineTo(F+12,34);g.lineTo(F+26,230);g.lineTo(F,268);g.lineTo(F-26,230);g.lineTo(F-12,34);g.closePath();g.fill();g.fillStyle=b;for(let y=70;y<220;y+=46){g.save();g.beginPath();g.rect(F-20,y,40,14);g.clip();g.fillRect(F-20,y,40,14);g.restore()}}
    g.fillStyle=d;for(const s of [-1,1]){g.beginPath();g.moveTo(F+s*74,0);g.lineTo(F+s*124,0);g.lineTo(F+s*132,120);g.lineTo(F+s*96,142);g.lineTo(F+s*6,m.fit===1?320:260);g.lineTo(F,m.fit===1?300:230);g.closePath();g.fill()}
    g.fillStyle='rgba(0,0,0,.3)';g.fillRect(F-2,m.fit===1?310:250,4,H);g.fillStyle='#e8dcc0';for(const y of m.fit===1?[360,430]:[330,410]){g.beginPath();g.arc(F+14,y,8,0,7);g.fill()}
    if(m.fit===1){drawCrest(g,F+118,190,44,a,b,S.club.crest,CLUB)}}
  else{g.fillStyle=b;g.fillRect(0,0,W,H);g.fillStyle=a;g.fillRect(F-20,0,40,130);g.fillStyle=b;for(const y of [36,84]){g.beginPath();g.arc(F,y,7,0,7);g.fill()}drawCrest(g,F+88,150,96,a,b,S.club.crest,CLUB);g.fillStyle=a;g.font='800 70px "Barlow Condensed",Barlow';g.fillText(ini,F-88,152)}})}
function hero(o){const G=new THREE.Group(),R7=c=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.78});m.color.convertSRGBToLinear();return m},cy=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||20),sp=(r,w,h)=>new THREE.SphereGeometry(r,w||20,h||14);
  const ad=(p,geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(sx)m.scale.set(sx,sy,sz);m.castShadow=true;p.add(m);return m};
  const skin=R7(o.skin),hair=R7(o.hair),m=o.m,k=o.kit,top=k?k.c1:[CC[0],'#262b33','#a9825a',CC[1]][m.fit],leg=R7(k?k.sh:[CC[0],'#262b33','#2b2f36','#22272e'][m.fit]),dk=R7('#16191c'),shirt=R7(top),trim=R7(k?k.c2:m.fit===3?CC[0]:CC[1]);
  for(const s of [-1,1]){const x=s*.115;
    if(k){ad(G,cy(.115,.14,.36),leg,x,.83,0);ad(G,cy(.078,.082,.22),skin,x,.58,0);ad(G,cy(.082,.064,.4),R7(k.c2),x,.3,0);ad(G,cy(.085,.085,.05),R7(k.c1),x,.47,0)}
    else{ad(G,cy(.115,.085,.86),leg,x,.53,0);if(m.fit===0)ad(G,new THREE.BoxGeometry(.012,.78,.05),trim,x+s*.098,.54,0)}
    ad(G,sp(.1),dk,x,.06,.055,.85,.62,1.5)}
  ad(G,cy(.207,.21,.2),leg,0,.98,0,1,1,.62);
  const tex=shirtTex(o),torso=ad(G,new THREE.CylinderGeometry(.245,.215,.64,36,1),[new THREE.MeshStandardMaterial({map:tex,roughness:.78}),shirt,shirt],0,1.34,0,1,1,.64);torso.rotation.y=0;
  /* put the front of the texture (u=.25) towards +z */{const uv=torso.geometry.attributes.uv,n=37*2;for(let i=0;i<n;i++)uv.setX(i,uv.getX(i)+.25);uv.needsUpdate=true;tex.wrapS=THREE.RepeatWrapping}
  if(!k&&m.fit===2)ad(G,new THREE.CylinderGeometry(.215,.27,.5,30,1,true),Object.assign(R7(top),{side:THREE.DoubleSide}),0,.8,0,1,1,.72);
  ad(G,sp(.245,28,12),shirt,0,1.655,0,1,.34,.62);
  const arms=[];for(const s of [-1,1]){const A=new THREE.Group();A.position.set(s*.262,1.62,0);A.rotation.z=s*.13;G.add(A);arms.push(A);ad(A,sp(.088),shirt);
    if(k||m.fit===3){ad(A,cy(.086,.088,.25),shirt,0,-.13,0);ad(A,cy(.09,.09,.035),trim,0,-.25,0);ad(A,cy(.052,.043,.3),skin,0,-.41,0)}else{ad(A,cy(.086,.062,.52),shirt,0,-.27,0);if(m.fit===0)ad(A,new THREE.BoxGeometry(.012,.46,.045),trim,s*.074,-.26,0);if(m.fit===1)ad(A,cy(.056,.056,.03),R7('#f4f4f2'),0,-.54,0)}
    ad(A,sp(.056),skin,0,-.6,.01,.8,1.15,.95)}
  ad(G,cy(.066,.08,.16),skin,0,1.76,0);
  if(!k&&m.fit===2){ad(G,new THREE.TorusGeometry(.095,.045,10,24),R7(CC[0]),0,1.735,.005).rotation.x=Math.PI/2;ad(G,new THREE.BoxGeometry(.1,.34,.035),R7(CC[0]),.07,1.55,.165).rotation.x=-.06;ad(G,new THREE.BoxGeometry(.102,.05,.037),R7(CC[1]),.07,1.43,.173).rotation.x=-.06}
  else ad(G,new THREE.TorusGeometry(.083,.02,8,24),k||m.fit===3?trim:m.fit===0?trim:R7('#f4f4f2'),0,1.715,.004,1,1,1).rotation.x=Math.PI/2;
  const H=new THREE.Group();H.position.y=1.94;G.add(H);ad(H,sp(.155,28,20),skin,0,0,0,.92,1.12,.98);
  for(const s of [-1,1]){ad(H,sp(.032,10,8),skin,s*.142,-.005,0,.55,1,.8);ad(H,sp(.027,12,8),R7('#ffffff'),s*.054,.018,.131,1,.95,.5);const pu=ad(H,sp(.0145,10,8),new THREE.MeshBasicMaterial({color:'#1d1712'}),s*.052,.018,.142,1,1,.6);pu.castShadow=false;
    const br=ad(H,new THREE.BoxGeometry(.056,.012,.012),o.hs===6?R7('#4a3a2c'):hair,s*.054,.064,.142);br.rotation.z=-s*.1}
  ad(H,sp(.022,10,8),skin,0,-.022,.156,.85,1.1,1);const mo=ad(H,new THREE.TorusGeometry(.036,.0065,6,14,Math.PI*.8),new THREE.MeshBasicMaterial({color:'#8c4a3c'}),0,-.052,.136);mo.rotation.z=Math.PI*1.1;mo.castShadow=false;
  const hs=o.hs|0,cap=(r,th,rx,z)=>{const h=ad(H,new THREE.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI*th),hair,0,.012,z||0,.95,1.13,1.02);h.rotation.x=rx;return h};
  if(hs===0)cap(.168,.48,-.42);else if(hs===1){cap(.166,.47,-.46);ad(H,sp(.09,14,10),hair,.05,.142,.06,1.15,.5,1).rotation.z=-.25;ad(H,sp(.05,12,8),hair,-.07,.135,.07,1,.55,1.1)}
  else if(hs===2){cap(.162,.47,-.5);const r=rng(4);for(let i=0;i<30;i++){const a=r()*6.28,e=.25+r()*1.25,q=.158;const y=Math.sin(e)*q*1.12,z=Math.sin(a)*Math.cos(e)*q;if(z>.09&&y<.1)continue;ad(H,sp(.047,8,6),hair,Math.cos(a)*Math.cos(e)*q*.95,y+.025,z)}}
  else if(hs===3){cap(.168,.5,-.5);ad(H,sp(.15,18,12),hair,0,-.08,-.06,1.06,1.45,.72)}
  else if(hs===4){cap(.166,.5,-.48);ad(H,sp(.07,14,10),hair,0,.19,-.06)}
  else if(hs===5)cap(.158,.47,-.42);
  if(o.be){const b=ad(H,new THREE.SphereGeometry(o.be===2?.168:.158,24,10,-.15,Math.PI+.3,Math.PI*.645,Math.PI*.355),o.be===2?hair:R7(mixC(o.hair,o.skin,.55)),0,0,.002,.93,1.13,.98);b.castShadow=false}
  if(o.ex===1){const gm=R7('#15181b');for(const s of [-1,1])ad(H,new THREE.TorusGeometry(.04,.0055,6,20),gm,s*.054,.016,.153);ad(H,new THREE.BoxGeometry(.03,.007,.007),gm,0,.022,.158);for(const s of [-1,1])ad(H,new THREE.BoxGeometry(.006,.007,.15),gm,s*.142,.022,.08)}
  if(o.ex===2){const cm=R7(CC[0]);const c=ad(H,new THREE.SphereGeometry(.178,24,12,0,Math.PI*2,0,Math.PI*.46),cm,0,.035,-.004,.96,1.08,1.04);c.rotation.x=-.12;ad(H,cy(.13,.13,.016),R7(CC[1]),0,.066,.15,.92,1,.85).rotation.x=.14}
  G.userData={arms,head:H,torso,ph:Math.random()*6,spin:0,hop:0};return G}
function heroKill(h){if(!h)return;h.traverse(m=>{if(m.isMesh){m.geometry.dispose();(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x.map)x.map.dispose();x.dispose()})}});h.parent&&h.parent.remove(h)}
/* ---- wizard state ---- */
const WZC=['Ashdown Rovers|The Rovers|Mill Lane','Brackley Vale|The Valers|Orchard Road','Kingsmere Town|The Swans|Lakeside Park','Oldbridge Athletic|The Stags|Bridge Street','Fernhill United|The Foxes|Fernhill Road','Portland Albion|The Dockers|Harbour Ground','Wickham Borough|The Bees|Honey Lane','Hotham Roosters|The Roosters|Rooster Lane'];
const WZM=['Alex Hartley','Sam Whitlock','Jo Prescott','Morgan Ashby','Chris Dunmore','Robin Calloway','Frankie Mercer','Nico Bramwell'];
const WZPAT=[['plain','Plain'],['stripes','Stripes'],['hoops','Hoops'],['halves','Halves'],['sash','Sash']];
const WZS=[
 {id:'name',k:'Your club',c:'var(--ok)',t:'What is it called?',f:.45,shot:()=>({c:[-30.5,1.95,41],d:[.2,.04,1],w:6.3,h:3.6,fov:36})},
 {id:'flag',k:'Your colours',c:'var(--warn)',t:'Raise the flag',f:.36,shot:()=>({c:[-34.35,8.95,-24],d:[.16,-.17,1],w:4.1,h:2.7,fov:32})},
 {id:'arch',k:'Your buildings',c:'var(--k)',t:'How should it look?',f:.42,shot:()=>({c:[-51,4.4,-11],d:[.62,.5,1],w:35,h:18,fov:40})},
 {id:'kit',k:'Your team',c:'var(--c)',t:'Hand out the kit',f:.42,shot:()=>({c:[8,1.06,5],d:[0,.05,1],w:2.5,h:2.2,fov:30})},
 {id:'mgr',k:'You',c:'var(--t)',t:'Who is the gaffer?',f:.44,shot:()=>({c:[-20.38,1.62,43],d:[-.05,.03,1],w:1.95,h:1.0,fov:28})},
 {id:'stad',k:'Your ground',c:'var(--d)',t:'Name the stadium',f:.46,shot:()=>({c:[STX,(T.stSign?T.stSign.position.y:4)+.6,STZ+45],d:[.12,.02,1],w:25,h:12,fov:58})},
 {id:'start',k:'Your start',c:'var(--acc)',t:'Where do you begin?',f:.32,shot:()=>({c:[STX,4,STZ],d:[.55,.78,.9],w:150,h:80,fov:38})}];
function wzInit(){Object.assign(SETUP,{kit:{pat:'plain',c1:SETUP.c1,c2:SETUP.c2,sh:SETUP.c2},mgr:Object.assign({},MG_DEF),lvl:5,mode:'career',arch:0})}
function wzSync(){const s=SETUP;S.club={name:s.name.trim()||'Your Club',nick:s.nick.trim(),stadium:s.stadium.trim()||'The Ground',c1:s.c1,c2:s.c2,crest:Object.assign({},s.crest)};S.kit=Object.assign({},s.kit);S.mgr=Object.assign({},s.mgr);S.arch=s.arch|0;applyClub()}
setupScreen=function(){WZ={i:0,h:[],tab:{flag:'c1',mgr:'skin'},spin:0};wzInit();RESETTING=true;PAUSE=true;wzSync();
  let el=$('#wiz');if(!el){el=document.createElement('div');el.id='wiz';$('#app').appendChild(el);wzBind(el)}
  el.className='on';$('#app').classList.add('howon');wzRender(1);setTimeout(wzBoot,40)};
function wzBoot(){if(!WZ||WZ.ready)return;WZ.ready=1;boot();WZ.orth=T.cam;WZ.cam=new THREE.PerspectiveCamera(34,.5,.1,1500);T.cam=WZ.cam;PAUSE=true;
  T.me.G.visible=false;wzCast();const s=wzShot(WZS[WZ.i]);WZ.v={p:s.p.map((v,i)=>v+[5,9,14][i]),l:s.l.slice(),fov:s.fov,f:s.f};wzFly(1900);wzRender(1)}
/* the signs are painted before the web font arrives: paint them again once it is there */
try{document.fonts.load('800 40px "Barlow Condensed"').then(()=>{const f=()=>{if(T.sc&&S.club){clubDress();stadPaint();if(WZ&&WZ.cam)wzCast()}else setTimeout(f,400)};f()}).catch(()=>{})}catch(e){}
function wzShot(st){const s=st.shot(),n=Math.hypot(...s.d),a=(T.W||390)/(T.H||844),tn=Math.tan(s.fov*Math.PI/360),band=Math.max(.24,Math.min(.4,1-(520/(T.H||844))));const D=Math.max(s.w/(2*tn*a),s.h/(2*tn*band));return {p:s.c.map((v,i)=>v+s.d[i]/n*D),l:s.c,fov:s.fov,f:st.f}}
function wzFly(ms){WZ.from=JSON.parse(JSON.stringify(WZ.v));WZ.to=wzShot(WZS[WZ.i]);WZ.t0=performance.now();WZ.ms=wzRM()?1:ms}
{const _u=updateCam;updateCam=function(dt){if(!WZ||!WZ.cam)return _u.apply(this,arguments);wzCam(dt)};const _o=occlusion;occlusion=function(){if(WZ)return;return _o.apply(this,arguments)};
 const _z=resizeWorld;resizeWorld=function(){const r=_z.apply(this,arguments);if(WZ&&WZ.cam){WZ.to=wzShot(WZS[WZ.i]);if(performance.now()-WZ.t0>WZ.ms)WZ.v=JSON.parse(JSON.stringify(WZ.to))}return r}}
function wzCam(dt){const now=performance.now(),q=Math.min(1,(now-WZ.t0)/WZ.ms),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2,A=WZ.from,B=WZ.to,V=WZ.v,far=Math.hypot(A.p[0]-B.p[0],A.p[2]-B.p[2]),lift=Math.sin(Math.PI*e)*Math.min(46,far*.3);
  for(let i=0;i<3;i++){V.p[i]=A.p[i]+(B.p[i]-A.p[i])*e+(i===1?lift:0);V.l[i]=A.l[i]+(B.l[i]-A.l[i])*e}V.fov=A.fov+(B.fov-A.fov)*e;V.f=A.f+(B.f-A.f)*e;
  const c=WZ.cam,w=T.W||390,h=T.H||844,sw=wzRM()?0:Math.sin(now/3400)*.012*Math.hypot(V.p[0]-V.l[0],V.p[2]-V.l[2]);c.fov=V.fov;c.aspect=w/h;c.near=Math.max(.1,Math.hypot(V.p[0]-V.l[0],V.p[1]-V.l[1],V.p[2]-V.l[2])*.05);c.setViewOffset(w,h,0,(.5-V.f)*h,w,h);c.position.set(V.p[0]+sw,V.p[1],V.p[2]);c.lookAt(V.l[0],V.l[1],V.l[2]);c.updateProjectionMatrix();
  const L=LCUR.v;T.sun.target.position.set(V.l[0],0,V.l[2]);if(L)T.sun.position.set(V.l[0]+L.sun[0],L.sun[1],V.l[2]+L.sun[2]);
  /* nobody walks through the picture */
  const D=Math.hypot(V.p[0]-V.l[0],V.p[2]-V.l[2]);T.ents.forEach(en=>{if(en===T.me)return;const near=D<30&&(Math.hypot(en.x-V.p[0],en.z-V.p[2])<D+14&&Math.abs(en.x-V.l[0])<D*.5+3);if(near&&en.G.visible){en.G.visible=false;en._wz=1}else if(!near&&en._wz){en.G.visible=true;en._wz=0}});
  WZ.h.forEach((g,i)=>{const u=g.userData,t=now/1000;u.spin=Math.max(0,u.spin-dt/.85);u.hop=Math.max(0,u.hop-dt/.45);const s=u.spin;const ez=s*s*(3-2*s);g.rotation.y=(u.ry||0)+WZ.spin*(u.main?1:0)+ez*Math.PI*2;g.position.y=Math.sin(u.hop*Math.PI)*.13;
    u.head.rotation.y=Math.sin(t*.7+u.ph)*.16;u.head.rotation.x=Math.sin(t*.9+u.ph)*.03;const b=Math.sin(t*1.7+u.ph);u.arms[0].rotation.x=b*.05;u.arms[1].rotation.x=-b*.05;u.torso.scale.z=.64+b*.006;
    if(u.wave>0){u.wave-=dt;u.arms[1].rotation.z=2.55+Math.sin(t*11)*.22}else u.arms[1].rotation.z=.13;u.arms[0].rotation.z=-.13});
  if(!WZ.drag)WZ.spin*=Math.pow(.02,dt)}
/* the people on set */
function wzCast(anim){WZ.h.forEach(heroKill);WZ.h=[];if(!T.sc)return;const id=WZS[WZ.i].id;
  if(id==='kit'){const P=S.players.filter(p=>p.pos!=='GK'),pick=[P.find(p=>p.pos==='DF'),P.find(p=>p.pos==='ST'),P.find(p=>p.pos==='MF')];
    pick.forEach((p,i)=>{const g=hero({kit:S.kit,skin:p.skin,hair:p.hair,hs:[0,1,5][i],nr:p.nr});g.position.set(8+(i-1)*.78,0,i===1?5.15:4.55);const u=g.userData;u.ry=(1-i)*.2;u.main=i===1;if(anim==='kit'){u.hop=1;if(i===1)u.spin=1}T.sc.add(g);WZ.h.push(g)})}
  if(id==='mgr'){const m=S.mgr,g=hero({m,skin:m.skin,hair:m.hair,hs:m.hs,be:m.be,ex:m.ex});g.position.set(-20.82,0,43.1);g.userData.ry=.12;g.userData.main=1;if(anim==='in')g.userData.wave=2.2;else if(anim)g.userData.hop=.6;T.sc.add(g);WZ.h.push(g)}
  T.sc.updateMatrixWorld()}
function stadPaint(){const n=T.stSign;if(!n)return;repaint(n.material.map,(g,W,H)=>{g.fillStyle='#14181b';g.fillRect(0,0,W,H);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';fitText(g,(S.spons.naming?S.spons.naming.n:S.club.stadium).toUpperCase(),W/2,H/2+2,W-60,Math.round(H*.62))})}
function wzUp(){const built=SETUP.mode==='built',L=BAL_STAD[SETUP.lvl]||{};for(const k in UP)S.up[k]=built?UP[k].lv.length:(L[k]||0)}
function wzPaint(anim){wzSync();if(!T.sc)return;clubDress();stadPaint();if(anim)wzCast(anim)}
/* ---- interface ---- */
function wzRender(first){const i=WZ.i,s=WZS[i],el=$('#wiz'),d=WZ.dir||1,inp=(id,v,ph,max,big)=>`<input class="wzi${big?' big':''}" id="${id}" value="${wzEsc(v)}" placeholder="${ph}" aria-label="${ph}" maxlength="${max}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done">`;
  const dice=`<button class="wzd" data-wz="dice" aria-label="Suggest another">Suggest</button>`;let top='';
  if(s.id==='name')top=`<div class="wzr">${inp('su-name',SETUP.name,'Club name',26,1)}${dice}</div>`;
  if(s.id==='mgr')top=`<div class="wzr">${inp('su-mgr',SETUP.mgr.name,'Your name',22,1)}${dice}</div>`;
  if(s.id==='stad')top=`<div class="wzr">${inp('su-st',SETUP.stadium,'Stadium name',26,1)}${dice}</div>`;
  el.innerHTML=`<div class="wzb a"></div><div class="wzb b"></div><div class="wzs"></div><div class="hwc wzc"><div class="hwtop"><span class="hwn">${i+1} / ${WZS.length}</span>${i<WZS.length-1?'<button class="hwx" data-found="1">Skip</button>':'<span></span>'}</div>
  <div class="hwhead" style="--d:${d}"><small style="color:${s.c}">${s.k}</small><h2>${s.t}</h2>${top}</div>
  <div class="hwbot" style="--d:${d}"><div id="wzp">${wzPanel()}</div>
  <div class="hwdots">${WZS.map((_,j)=>`<button data-wz="go:${j}" aria-label="Step ${j+1}" class="${j===i?'on':''}"></button>`).join('')}</div>
  <div class="hwbtn">${i?'<button class="btn ghost" data-wz="back">Back</button>':'<span></span>'}${i<WZS.length-1?'<button class="btn" data-wz="next">Next</button>':'<button class="btn" data-found="1">Found club</button>'}</div></div></div>`;wzMini()}
function wzPanel(){const s=WZS[WZ.i].id,o=SETUP,sw=(key,cur,list)=>`<div class="wzsw">${list.map(c=>`<button data-wz="${key}:${c}" aria-label="Colour ${c}" aria-pressed="${c===cur}" style="background:${c}"></button>`).join('')}</div>`,
   tabs=(g,L)=>`<div class="wzt">${L.map(([k,n])=>`<button data-wz="tab:${g}:${k}" aria-pressed="${WZ.tab[g]===k}">${n}</button>`).join('')}</div>`,chips=(key,cur,L)=>`<div class="wzh">${L.map((n,i)=>`<button data-wz="${key}:${i}" aria-pressed="${cur===i}">${n}</button>`).join('')}</div>`;
  if(s==='name')return `<label class="wzl" for="su-nick">What the fans call you</label><input class="wzi" id="su-nick" value="${wzEsc(o.nick)}" placeholder="Nickname" maxlength="22" autocomplete="off" spellcheck="false" enterkeyhint="done">`;
  if(s==='flag'){const t=WZ.tab.flag;return tabs('flag',[['c1','Colour 1'],['c2','Colour 2'],['sh','Crest'],['em','Emblem']])+(t==='c1'||t==='c2'?sw(t,o[t],PAL):`<div class="wzcr">${(t==='sh'?CREST_SH:CREST_EM).map((n,i)=>`<button data-wz="${t}:${i}" aria-label="${n}" aria-pressed="${o.crest[t]===i}"><canvas data-cp="${t}:${i}" width="112" height="112"></canvas></button>`).join('')}</div>`)}
  if(s==='arch')return `<div class="wzar">${ARN.map((n,i)=>`<button data-wz="arch:${i}" aria-pressed="${o.arch===i}">${arPic(i)}<span>${n}</span></button>`).join('')}</div><div class="wzt two"><button data-wz="arbig:0" aria-pressed="${!WZ.big}">At the start</button><button data-wz="arbig:1" aria-pressed="${!!WZ.big}">Fully grown</button></div>`;
  if(s==='kit'){const k=o.kit,sh=[...new Set([k.c1,k.c2,'#f4f4f2','#111111'])];return `<div class="wzk">${WZPAT.map(([p,n])=>`<button data-wz="pat:${p}" aria-pressed="${k.pat===p}">${kitSvg(k.c1,k.c2,p,40)}<span>${n}</span></button>`).join('')}</div>
    <div class="wz2"><button class="wzd" data-wz="swap">Swap colours</button><div class="wzin"><span class="wzl">Shorts</span>${sw('shorts',k.sh,sh)}</div></div>`}
  if(s==='mgr'){const m=o.mgr,t=WZ.tab.mgr;return tabs('mgr',[['skin','Skin'],['hair','Hair'],['hs','Style'],['be','Beard'],['fit','Outfit'],['ex','Extras']])+(t==='skin'?sw('m.skin',m.skin,MG_SKIN):t==='hair'?sw('m.hair',m.hair,MG_HAIR):chips('m.'+t,m[t],{hs:MG_HS,be:MG_BE,fit:MG_FIT,ex:MG_EX}[t]))}
  if(s==='stad')return `<p class="wzn">Every home game is played here. Later you can sell the naming rights to a sponsor.</p>`;
  return `<div class="wzlv">${[5,4,3,2,1].map(l=>`<button data-wz="lvl:${l}" aria-pressed="${o.lvl===l}"><b>${LVLN[l]}</b><small>${['','Hardest','Tough','Medium','Easier','Classic start'][l]}</small></button>`).join('')}</div>
   <div class="wzt two"><button data-wz="mode:career" aria-pressed="${o.mode==='career'}">Career</button><button data-wz="mode:built" aria-pressed="${o.mode==='built'}">Fully built (test)</button></div>`}
function wzMini(){const r=$('#wzp');if(r)paintMini(r)}
function paintMini(r){r.querySelectorAll('canvas[data-cp]').forEach(cv=>{const [k,v]=cv.dataset.cp.split(':'),c=Object.assign({},SETUP.crest,{[k]:+v}),g=cv.getContext('2d');g.clearRect(0,0,112,112);drawCrest(g,56,57,98,CC[0],CC[1],c,SETUP.name)})}
function wzPan(){const p=$('#wzp'),sc=p.querySelector('.wzcr,.wzh,.wzlv,.wzt'),L=[...p.querySelectorAll('.wzcr,.wzh,.wzlv,.wzt')].map(e=>e.scrollLeft);p.innerHTML=wzPanel();[...p.querySelectorAll('.wzcr,.wzh,.wzlv,.wzt')].forEach((e,i)=>e.scrollLeft=L[i]||0);wzMini()}
function wzGo(i){if(!WZ||i<0||i>=WZS.length||i===WZ.i)return;WZ.dir=i>WZ.i?1:-1;if(WZ.big){WZ.big=0;wzUp();buildDynamic();stadPaint()}WZ.i=i;WZ.spin=0;wzSync();if(T.sc&&WZ.cam){wzPaint();wzCast('in');wzFly(1500)}wzRender()}
function wzAct(a){const [k,v,w]=a.split(':'),o=SETUP;
  if(k==='next')return wzGo(WZ.i+1);if(k==='back')return wzGo(WZ.i-1);if(k==='go')return wzGo(+v);
  if(k==='tab'){WZ.tab[v]=w;return wzPan()}
  if(k==='dice'){const id=WZS[WZ.i].id;WZ.dn=(WZ.dn||0)+1;const c=WZC[(WZ.dn-1)%WZC.length].split('|');if(id==='name'){o.name=c[0];o.nick=c[1];o.stadium=c[2];$('#su-name').value=c[0];$('#su-nick').value=c[1]}else if(id==='stad'){o.stadium=c[2];$('#su-st').value=c[2]}else{let n=WZM[WZ.dn%WZM.length];if(n===o.mgr.name)n=WZM[(WZ.dn+1)%WZM.length];o.mgr.name=n;$('#su-mgr').value=n}return wzPaint(id==='mgr'?'x':0)}
  if(k==='c1'||k==='c2'){const oth=k==='c1'?'c2':'c1';if(o[oth]===v)o[oth]=o[k];o[k]=v;if(!WZ.kitOwn)Object.assign(o.kit,{c1:o.c1,c2:o.c2,sh:o.c2});wzPaint()}
  if(k==='sh'||k==='em'){o.crest[k]=+v;wzPaint()}
  if(k==='arch'||k==='arbig'){if(k==='arch')o.arch=+v;else{WZ.big=+v;wzUp();if(WZ.big)for(const q of ['clubhaus','gym'])S.up[q]=UP[q].lv.length}wzPan();wzSync();setTimeout(()=>{if(WZ&&T.sc){buildDynamic();stadPaint()}},30);return}
  if(k==='pat'){o.kit.pat=v;wzPaint('kit')}
  if(k==='swap'){WZ.kitOwn=1;const t=o.kit.c1;o.kit.c1=o.kit.c2;o.kit.c2=t;o.kit.sh=o.kit.sh===o.kit.c1?o.kit.c2:o.kit.sh===o.kit.c2?o.kit.c1:o.kit.sh;wzPaint('kit')}
  if(k==='shorts'){WZ.kitOwn=1;o.kit.sh=v;wzPaint('kit')}
  if(k[0]==='m'&&k[1]==='.'){const f=k.slice(2);o.mgr[f]=f==='skin'||f==='hair'?v:+v;wzPaint('x')}
  if(k==='lvl'||k==='mode'){if(k==='lvl')o.lvl=+v;else o.mode=v;wzPan();{const a=$('#wiz .wzlv [aria-pressed=true]'),r=a&&a.parentNode;if(a)r.scrollLeft=a.offsetLeft-r.clientWidth/2+a.offsetWidth/2}setTimeout(()=>{if(!WZ||!T.sc)return;const b=JSON.stringify(S.up);wzUp();if(b!==JSON.stringify(S.up)){buildDynamic();stadPaint()}},30);return}
  wzPan()}
function wzBind(el){el.addEventListener('click',e=>{const b=e.target.closest('[data-wz]');if(b&&WZ)wzAct(b.dataset.wz)});
  let lt=0;el.addEventListener('input',e=>{if(!WZ)return;const v=e.target.value,o=SETUP;({'su-name':()=>o.name=v,'su-nick':()=>o.nick=v,'su-st':()=>o.stadium=v,'su-mgr':()=>o.mgr.name=v}[e.target.id]||(()=>{}))();clearTimeout(lt);const id=e.target.id;wzPaint();if(id==='su-mgr')lt=setTimeout(()=>{if(WZ&&WZS[WZ.i].id==='mgr')wzCast('n')},250)});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
  let sx=null,s0=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,#wzp'))return;const a=document.activeElement;if(a&&a.tagName==='INPUT')a.blur();sx=e.clientX;s0=WZ?WZ.spin:0;if(WZ)WZ.drag=1;try{el.setPointerCapture(e.pointerId)}catch(x){}});
  el.addEventListener('pointermove',e=>{if(sx!==null&&WZ)WZ.spin=s0+(e.clientX-sx)*.014});const up=()=>{sx=null;if(WZ){WZ.drag=0;WZ.spin=Math.atan2(Math.sin(WZ.spin),Math.cos(WZ.spin))}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
/* ---- the club exists: leave the set and start the season ---- */
{const _f=foundClub;foundClub=function(){if(!WZ||WZ.end)return;wzBoot();wzSync();if(SETUP.mode!=='built'||SETUP.lvl<5)wzUp();WZ.end=1;const el=$('#wiz');el.classList.add('cover');
  const go=()=>{_f();WZ.h.forEach(heroKill);T.cam=WZ.orth;T.ents.forEach(e=>{if(e._wz){e.G.visible=true;e._wz=0}});WZ=null;RESETTING=false;
    for(const k in KITC)delete KITC[k];buildDynamic();stadPaint();meDress();T.me.G.visible=true;respawnPlayers();placeForSlot(true);lifeInit();T.vz=-1;resizeWorld();CAM.zoom=CAM.uz;CAM.tx=CAM.home[0];CAM.tz=CAM.home[1];CAM.focus=null;PAUSE=false;setLight(S.day>=5?1:S.slot,true);hud();$('#app').classList.remove('howon');save();
    el.classList.add('out');setTimeout(()=>{el.className='';el.innerHTML=''},520);if(!S.seen.intro){S.seen.intro=1;save();setTimeout(()=>howToPlay(true),650)}};setTimeout(go,wzRM()?0:380)}}
{const st=document.createElement('style');st.textContent=`#wiz{position:absolute;inset:0;z-index:92;display:none;color:#fff;touch-action:none;background:#16301f}#wiz.on{display:block;background:none}
#wiz .wzb{position:absolute;left:0;right:0;pointer-events:none;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}#wiz .wzb.a{top:0;height:24%;-webkit-mask-image:linear-gradient(#000 30%,transparent);mask-image:linear-gradient(#000 30%,transparent)}#wiz .wzb.b{bottom:0;height:42%;-webkit-mask-image:linear-gradient(transparent,#000 45%);mask-image:linear-gradient(transparent,#000 45%)}
#wiz .wzs{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(5,8,10,.72),rgba(5,8,10,.35) 20%,rgba(5,8,10,0) 32%,rgba(5,8,10,0) 56%,rgba(5,8,10,.72) 74%,rgba(5,8,10,.88))}
#wiz:after{content:"";position:absolute;inset:0;background:#0b0d0c;opacity:0;pointer-events:none;transition:opacity .35s}#wiz.cover:after{opacity:1;pointer-events:auto}#wiz.out{opacity:0;transition:opacity .5s;pointer-events:none}
#wiz .wzc{padding-left:20px;padding-right:20px;pointer-events:none}#wiz .wzc button,#wiz .wzc input,#wiz #wzp{pointer-events:auto}
#wiz .hwhead{margin-top:12px}#wiz .hwhead h2{font-size:38px}#wiz .hwbot p{margin:0 0 18px}
#wiz .wzr{display:flex;gap:8px;margin-top:12px}#wiz .wzi{flex:1;width:100%;min-width:0;box-sizing:border-box;height:50px;padding:0 16px;border:1px solid rgba(255,255,255,.22);border-radius:14px;background:rgba(8,12,10,.62);color:#fff;font:700 18px Barlow;outline:0}#wiz .wzi.big{font-size:20px}#wiz .wzi:focus{border-color:#fff}
#wiz .wzd{flex:none;height:50px;padding:0 16px;border:0;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font:700 15px Barlow}
#wiz .wzl{display:block;margin:0 0 8px;font:700 14px Barlow;color:rgba(255,255,255,.85)}#wiz #wzp{margin-bottom:20px;touch-action:pan-x}#wiz p.wzn{margin:0;font:500 16px/1.4 Barlow;color:rgba(255,255,255,.9)}
#wiz .wzt,#wiz .wzh,#wiz .wzcr,#wiz .wzlv{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:2px 20px}#wiz .wzt::-webkit-scrollbar,#wiz .wzh::-webkit-scrollbar,#wiz .wzcr::-webkit-scrollbar,#wiz .wzlv::-webkit-scrollbar{display:none}
#wiz .wzt{gap:18px;margin-bottom:12px}#wiz .wzt button{flex:none;height:40px;padding:0 2px;border:0;border-bottom:2px solid transparent;background:none;color:rgba(255,255,255,.66);font:700 16px Barlow}#wiz .wzt button[aria-pressed=true]{color:#fff;border-color:#fff}
#wiz .wzt.two{margin:12px 0 0;padding:0;gap:22px}
#wiz .wzh button{flex:none;height:46px;padding:0 18px;border:0;border-radius:14px;background:rgba(255,255,255,.14);color:#fff;font:700 15px Barlow}#wiz .wzh button[aria-pressed=true]{background:#f3f5f4;color:#0b0d0c}
#wiz .wzsw{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}#wiz .wzsw button{height:44px;border:0;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}#wiz .wzsw button[aria-pressed=true]{box-shadow:0 0 0 2px #0b0d0c,0 0 0 5px #fff}
#wiz .wzcr button{flex:none;width:68px;height:68px;padding:6px;border:0;border-radius:16px;background:rgba(255,255,255,.14)}#wiz .wzcr canvas{width:56px;height:56px;display:block}#wiz .wzcr button[aria-pressed=true]{background:rgba(255,255,255,.42);box-shadow:inset 0 0 0 2px #fff}
#wiz .wzk{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#wiz .wzk button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 0 7px;border:0;border-radius:14px;background:rgba(255,255,255,.12);color:#fff;font:700 13px Barlow}#wiz .wzk button[aria-pressed=true]{background:rgba(255,255,255,.36);box-shadow:inset 0 0 0 2px #fff}
#wiz .wz2{display:flex;align-items:center;gap:14px;margin-top:12px}#wiz .wz2 .wzd{height:44px}#wiz .wzin{flex:1;display:flex;align-items:center;gap:10px}#wiz .wzin .wzl{margin:0}#wiz .wzin .wzsw{flex:1;display:flex;gap:9px}#wiz .wzin .wzsw button{flex:1;height:36px;max-width:44px}
#wiz .wzlv button{flex:none;min-width:128px;padding:11px 14px;border:0;border-radius:14px;background:rgba(255,255,255,.14);color:#fff;text-align:left}#wiz .wzlv b{display:block;font:700 15px Barlow}#wiz .wzlv small{font:500 13px Barlow;opacity:.8}#wiz .wzlv button[aria-pressed=true]{background:#f3f5f4;color:#0b0d0c}
#wiz button:focus-visible{outline:2px solid #fff;outline-offset:3px}#wiz .btn{height:52px}
@media (max-height:700px){#wiz .hwhead h2{font-size:30px}#wiz .hwhead{margin-top:4px}#wiz .hwdots{margin-bottom:12px}#wiz #wzp{margin-bottom:14px}}`;document.head.appendChild(st)}
