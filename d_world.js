/* ===== 3D world ===== */
const T={};
const cvTex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t};
const LM=c=>new THREE.MeshLambertMaterial({color:c});
const SM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
function initWorld(){
  const r=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  const sc=new THREE.Scene();sc.fog=new THREE.Fog('#cfe0ea',380,900);
  const cam=new THREE.OrthographicCamera(-50,50,50,-50,1,2000);
  const hemi=new THREE.HemisphereLight('#dbe9ff','#4a5a3a',.75);sc.add(hemi);
  const sun=new THREE.DirectionalLight('#fff2dc',2.2);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);const sh=sun.shadow.camera;sh.left=-140;sh.right=140;sh.top=140;sh.bottom=-140;sh.near=10;sh.far=500;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.add(sun);sc.add(sun.target);
  Object.assign(T,{r,sc,cam,hemi,sun,pick:[],ents:[],lamps:[],wins:[],flags:[],stations:{},dyn:new THREE.Group()});sc.add(T.dyn);
  /* Textures */
  const X=T.X={};
  X.grass=cvTex(512,512,(g,w,h)=>{g.fillStyle='#5f9a48';g.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<9000;i++){const v=r();g.fillStyle=v<.5?`rgba(40,80,30,${.06+r()*.1})`:`rgba(170,210,120,${.05+r()*.08})`;g.fillRect(r()*w,r()*h,1.5,2+r()*3)}
    for(let i=0;i<40;i++){g.fillStyle=`rgba(90,120,60,${.06})`;g.beginPath();g.ellipse(r()*w,r()*h,20+r()*60,12+r()*30,r()*3,0,7);g.fill()}},true);X.grass.repeat.set(160,160);
  X.gravel=cvTex(256,256,(g,w,h)=>{g.fillStyle='#cdbf9f';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<4000;i++){g.fillStyle=`rgba(${r()<.5?'90,80,60':'240,232,210'},${.15+r()*.2})`;g.fillRect(r()*w,r()*h,2,2)}},true);
  X.asph=cvTex(256,256,(g,w,h)=>{g.fillStyle='#4a4e52';g.fillRect(0,0,w,h);const r=rng(6);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${r()<.5?'20,20,20':'140,140,140'},${.15+r()*.15})`;g.fillRect(r()*w,r()*h,1.5,1.5)}},true);
  X.plaster=cvTex(256,256,(g,w,h)=>{g.fillStyle='#efe6d6';g.fillRect(0,0,w,h);const r=rng(7);for(let i=0;i<2500;i++){g.fillStyle=`rgba(${r()<.5?'120,100,80':'255,255,255'},${.04+r()*.05})`;g.fillRect(r()*w,r()*h,2,2)}},true);
  X.roof=cvTex(256,256,(g,w,h)=>{g.fillStyle='#8e3b2c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){for(let x=(y/16)%2*12;x<w;x+=24){g.fillStyle=`rgba(0,0,0,${.12+((x*y)%7)/60})`;g.fillRect(x,y,23,15);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x,y,23,3)}}},true);
  X.wood=cvTex(128,128,(g,w,h)=>{g.fillStyle='#8a5f3c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y,w,2);g.fillStyle='rgba(255,220,180,.08)';g.fillRect(0,y+4,w,3)}},true);
  X.win=cvTex(256,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='#ffd590';g.fillRect(i*64+14,26,36,56)}},true);
  X.winD=cvTex(256,128,(g,w,h)=>{g.fillStyle='rgba(0,0,0,0)';g.clearRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='#f4f1ea';g.fillRect(i*64+10,22,44,64);const gr=g.createLinearGradient(0,26,0,82);gr.addColorStop(0,'#9ec3dc');gr.addColorStop(1,'#4f6f86');g.fillStyle=gr;g.fillRect(i*64+14,26,36,56);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(i*64+14,26,36,6);g.fillStyle='#f4f1ea';g.fillRect(i*64+31,26,2,56)}},true);
  X.pitch=cvTex(2048,1400,(g,w,h)=>{const m=w/70;for(let i=0;i<14;i++){g.fillStyle=i%2?'#3d8f46':'#46a050';g.fillRect(i*w/14,0,w/14+1,h)}const r=rng(9);const id=g.getImageData(0,0,w,h),d=id.data;for(let p=0;p<d.length;p+=4){const v=(r()-.5)*18;d[p]+=v*.5;d[p+1]+=v;d[p+2]+=v*.4}g.putImageData(id,0,0);
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.12*m;const ox=3*m,oy=3*m,fw=64*m,fh=42*m;g.strokeRect(ox,oy,fw,fh);g.beginPath();g.moveTo(ox+fw/2,oy);g.lineTo(ox+fw/2,oy+fh);g.stroke();g.beginPath();g.arc(ox+fw/2,oy+fh/2,6*m,0,7);g.stroke();
    g.strokeRect(ox,oy+fh/2-10*m,11*m,20*m);g.strokeRect(ox+fw-11*m,oy+fh/2-10*m,11*m,20*m);g.strokeRect(ox,oy+fh/2-4*m,4*m,8*m);g.strokeRect(ox+fw-4*m,oy+fh/2-4*m,4*m,8*m);
    g.fillStyle='rgba(140,110,60,.3)';g.beginPath();g.ellipse(ox+2.5*m,oy+fh/2,3*m,5*m,0,0,7);g.ellipse(ox+fw-2.5*m,oy+fh/2,3*m,5*m,0,0,7);g.fill()});
  X.sky=null;
  /* Ground */
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({map:X.grass}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);T.ground=ground;
  buildStatic();buildDynamic();
  addEventListener('resize',resizeWorld);resizeWorld();
}
function resizeWorld(){const c=$('#gl'),w=c.clientWidth,h=c.clientHeight;T.r.setSize(w,h,false);T.W=w;T.H=h;T.aspect=w/h;T.vz=-1}
function mesh(geo,mat,x,y,z,o){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=!(o&&o.noCast);m.receiveShadow=true;if(o&&o.ry)m.rotation.y=o.ry;if(o&&o.rx)m.rotation.x=o.rx;(o&&o.par||T.sc).add(m);return m}
function flat(w,d,mat,x,z,y,ry,par){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;if(ry)m.rotation.z=ry;m.position.set(x,y||.02,z);m.receiveShadow=true;(par||T.sc).add(m);return m}
function path(x1,z1,x2,z2,w){const L=Math.hypot(x2-x1,z2-z1),t=T.X.gravel.clone();t.needsUpdate=true;t.repeat.set(w/4,L/4);const m=flat(w,L,new THREE.MeshLambertMaterial({map:t}),(x1+x2)/2,(z1+z2)/2,.03);m.rotation.z=-Math.atan2(x2-x1,z2-z1)}
function signTex(text,bg,fg,w,h){return cvTex(w||512,h||128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=`800 ${H*.55}px "Barlow Condensed",Barlow,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2+2,W-20)})}
/* Buildings */
function house(o){const G=new THREE.Group();G.position.set(o.x,0,o.z);if(o.ry)G.rotation.y=o.ry;(o.dyn?T.dyn:T.sc).add(G);G.userData.dyn=!!o.dyn;
  const pl=T.X.plaster.clone();pl.needsUpdate=true;pl.repeat.set(o.w/6,o.h/6);const wallM=new THREE.MeshLambertMaterial({map:pl,color:o.wall||'#ffffff'});
  mesh(new THREE.BoxGeometry(o.w,o.h,o.d),wallM,0,o.h/2,0,{par:G});
  mesh(new THREE.BoxGeometry(o.w+.3,.5,o.d+.3),LM('#6d6a63'),0,.25,0,{par:G});
  // Windows on both sides
  const floors=Math.max(1,Math.round(o.h/3.4));for(const side of [1,-1])for(let f=0;f<floors;f++){const n=Math.max(1,Math.floor(o.w/4));const wt=T.X.winD.clone();wt.needsUpdate=true;wt.repeat.set(n/4,1);
    const wm=new THREE.MeshLambertMaterial({map:wt,transparent:true,emissive:'#ffcf80',emissiveIntensity:0});const em=T.X.win.clone();em.needsUpdate=true;em.repeat.set(n/4,1);wm.emissiveMap=em;if(o.dyn)wm.userData.dyn=1;T.wins.push(wm);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(n*4,3),wm);p.position.set(0,1.9+f*3.3,side*(o.d/2+.03));if(side<0)p.rotation.y=Math.PI;G.add(p)}
  if(o.roof==='gable'){const s=new THREE.Shape();s.moveTo(-o.d/2-.8,0);s.lineTo(o.d/2+.8,0);s.lineTo(0,o.rh||4);s.lineTo(-o.d/2-.8,0);const rt=T.X.roof.clone();rt.needsUpdate=true;rt.repeat.set(.12,.2);
    const rg=new THREE.ExtrudeGeometry(s,{depth:o.w+1.2,bevelEnabled:false});rg.translate(0,0,-(o.w+1.2)/2);const rm=new THREE.Mesh(rg,new THREE.MeshLambertMaterial({map:rt,color:o.roofCol||'#ffffff'}));rm.rotation.y=Math.PI/2;rm.position.y=o.h;rm.castShadow=rm.receiveShadow=true;G.add(rm)}
  else{mesh(new THREE.BoxGeometry(o.w+.6,.6,o.d+.6),LM(o.roofCol||'#3f5566'),0,o.h+.3,0,{par:G});mesh(new THREE.BoxGeometry(o.w-1,.4,o.d-1),LM('#58616a'),0,o.h+.7,0,{par:G})}
  {// details: corner trims, sills, side windows, gutters, chimney, roof units, door frame, wall lamp
    const trim=LM(o.trim||'#d9d2c4'),dk=LM('#4b5157'),hw=o.w/2,hd=o.d/2,fl=Math.max(1,Math.round(o.h/3.4));
    for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.32,o.h,.32),trim,sx*(hw-.1),o.h/2,sz*(hd-.1),{par:G,noCast:true});
    for(let f=0;f<fl;f++){const n=Math.max(1,Math.floor(o.w/4));for(const sd of [1,-1])mesh(new THREE.BoxGeometry(n*4-.6,.14,.32),trim,0,.85+f*3.3,sd*(hd+.12),{par:G,noCast:true});
      if(f>0)mesh(new THREE.BoxGeometry(o.w+.08,.22,o.d+.08),trim,0,f*3.3+.05,0,{par:G,noCast:true})}
    if(o.d>=6&&!o.noSide){const n=Math.max(1,Math.floor(o.d/4.2));for(let f=0;f<fl;f++)for(const sx of [1,-1]){const wt=T.X.winD.clone();wt.needsUpdate=true;wt.repeat.set(n/4,1);const wm=new THREE.MeshLambertMaterial({map:wt,transparent:true,emissive:'#ffcf80',emissiveIntensity:0});const em=T.X.win.clone();em.needsUpdate=true;em.repeat.set(n/4,1);wm.emissiveMap=em;if(o.dyn)wm.userData.dyn=1;T.wins.push(wm);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(n*3.6,3),wm);p.position.set(sx*(hw+.03),1.9+f*3.3,0);p.rotation.y=sx*Math.PI/2;G.add(p)}}
    if(o.roof==='gable'){for(const sd of [1,-1])mesh(new THREE.BoxGeometry(o.w+1.3,.22,.28),dk,0,o.h-.05,sd*(hd+.9),{par:G,noCast:true});
      for(const sx of [-1,1])mesh(new THREE.CylinderGeometry(.09,.09,o.h,6),dk,sx*(hw+.45),o.h/2,hd+.75,{par:G,noCast:true});
      if(o.w>=8){mesh(new THREE.BoxGeometry(1,2.4,1),LM(o.chim||'#8a4a3a'),hw*.45,o.h+(o.rh||4)*.55,-hd*.3,{par:G});mesh(new THREE.BoxGeometry(1.2,.2,1.2),dk,hw*.45,o.h+(o.rh||4)*.55+1.25,-hd*.3,{par:G,noCast:true})}}
    else if(o.w>=6){const r=rng(Math.floor(o.x*7+o.z*13));const k=Math.max(1,Math.floor(o.w/6));for(let i=0;i<k;i++){const ux=(r()-.5)*(o.w-3),uz=(r()-.5)*(o.d-3);mesh(new THREE.BoxGeometry(1.6,.9,1.1),LM('#9aa2a8'),ux,o.h+1.3,uz,{par:G});mesh(new THREE.CylinderGeometry(.35,.35,.08,10),dk,ux,o.h+1.79,uz,{par:G,noCast:true})}
      if(o.w>=10)mesh(new THREE.BoxGeometry(2.4,.4,1.6),new THREE.MeshLambertMaterial({color:'#9fc6d8',emissive:'#ffd59a',emissiveIntensity:0}),-hw*.45,o.h+1,hd*.2,{par:G})}
    mesh(new THREE.BoxGeometry(2.5,2.9,.12),trim,0,1.45,hd+.02,{par:G,noCast:true});mesh(new THREE.BoxGeometry(2.8,.18,1.1),LM('#9b968c'),0,.09,hd+.55,{par:G,noCast:true});
    const wl=mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),1.7,2.3,hd+.18,{par:G,noCast:true});if(o.dyn)wl.userData.dyn=1;T.lamps.push(wl);
    if(o.w>=9&&!o.noPlant)for(const sx of [-1,1]){mesh(new THREE.BoxGeometry(1.4,.6,.7),LM('#6d6a63'),sx*(hw*.55),.3,hd+.45,{par:G,noCast:true});mesh(new THREE.SphereGeometry(.55,8,6),LM('#4f8f3f'),sx*(hw*.55),.85,hd+.45,{par:G})}}
  // Door, canopy, sign
  mesh(new THREE.BoxGeometry(2,2.6,.2),LM('#4a3324'),0,1.3,o.d/2+.05,{par:G});mesh(new THREE.BoxGeometry(4,.2,1.6),LM('#3a3f44'),0,3,o.d/2+.8,{par:G});
  if(o.sign){const st=signTex(o.sign,o.signBg||'#14181b','#ffffff');const sp=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(o.w*.7,10),2),new THREE.MeshBasicMaterial({map:st}));sp.position.set(0,o.h-.6+(o.roof==='gable'?0:.2),o.d/2+.06);G.add(sp)}
  const site={key:o.key,x:o.x,z:o.z+o.d/2+2.4,box:[o.x-o.w/2-.5,o.z-o.d/2-.5,o.x+o.w/2+.5,o.z+o.d/2+.5]};G.traverse(m=>{if(m.isMesh)m.userData.site=o.key});T.pick.push(G);(T.sites=T.sites||{})[o.key]=site;if(o.dyn)site.box.dyn=1;(T.solid=T.solid||[]).push(site.box);return G}
const XNET=[[60,30,60,40],[-36,-30,-36,-46],[-36,-46,58,-46],[46,-24,46,-46],[-36,40,-36,64]];
function nearXNet(x,z,r){return XNET.some(([x1,z1,x2,z2])=>x>Math.min(x1,x2)-r&&x<Math.max(x1,x2)+r&&z>Math.min(z1,z2)-r&&z<Math.max(z1,z2)+r)}
function tree(x,z,s,kind){if(nearXNet(x,z,3))return;if((x>-66&&x<18&&z>62&&z<124)||(x>-26&&x<63&&z>-70&&z<-51))return;const g=new THREE.Group();g.position.set(x,0,z);T.sc.add(g);const tr=mesh(new THREE.CylinderGeometry(.18*s,.28*s,2.4*s,6),LM('#6b4a32'),0,1.2*s,0,{par:g});
  if(kind===1){const c1=mesh(new THREE.ConeGeometry(1.8*s,4.5*s,7),new THREE.MeshLambertMaterial({color:'#2f6b3c',flatShading:true}),0,4.2*s,0,{par:g});mesh(new THREE.ConeGeometry(1.4*s,3.4*s,7),new THREE.MeshLambertMaterial({color:'#3a7d45',flatShading:true}),0,5.8*s,0,{par:g})}
  else{const cols=['#4f8f3f','#5a9c46','#447f3a','#6aa04c'];for(let i=0;i<3;i++){const c=mesh(new THREE.IcosahedronGeometry((1.6-i*.25)*s,0),new THREE.MeshLambertMaterial({color:cols[(i+Math.floor(x))%4],flatShading:true}),(i-1)*.6*s,(3.4+i*.7)*s,((i*7)%3-1)*.4*s,{par:g});c.rotation.y=i}}}
const CARG={},CARM={};
function cgeo(k,f){return CARG[k]||(CARG[k]=f())}
function cmat(c,k){const key=c+(k||'');return CARM[key]||(CARM[key]=k==='glass'?new THREE.MeshStandardMaterial({color:'#1c2731',roughness:.15,metalness:.6}):k==='lam'?LM(c):new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.35}))}
const CARSPEC={hatch:{b:[1.7,.75,3.6,.62],c:[1.5,.66,2.0,1.32,-.35],w:.33,wb:1.15},estate:{b:[1.8,.72,4.4,.62],c:[1.62,.6,3.0,1.27,-.5],w:.34,wb:1.45},
  van:{b:[1.9,1.75,4.7,1.18],c:[1.86,.7,.9,1.55,1.95],w:.36,wb:1.6,van:1},saloon:{b:[1.84,.68,4.7,.6],c:[1.6,.55,2.3,1.2,-.25],w:.34,wb:1.55},
  suv:{b:[2.0,1.0,4.6,.9],c:[1.82,.72,2.8,1.75,-.35],w:.44,wb:1.5},coupe:{b:[1.86,.56,4.35,.52],c:[1.46,.46,1.8,1.0,-.55],w:.34,wb:1.45,spoiler:1},
  super:{b:[2.04,.5,4.6,.46],c:[1.36,.38,1.55,.88,-.25],w:.34,wb:1.55,wedge:1}};
function carMesh(type,col){const S0=CARSPEC[type]||CARSPEC.hatch,g=new THREE.Group(),[bw,bh,bl,by]=S0.b,[cw,ch,cl,cy,cz]=S0.c;
  const add=(geoK,gf,mat,x,y,z,cast)=>{const m=new THREE.Mesh(cgeo(geoK,gf),mat);m.position.set(x,y,z);m.castShadow=cast!==false;g.add(m);return m};
  add(type+'b',()=>new THREE.BoxGeometry(bw,bh,bl),cmat(col),0,by,0);
  add(type+'c',()=>new THREE.BoxGeometry(cw,ch,cl),S0.van?cmat('#1c2731','glass'):cmat('#1c2731','glass'),0,cy,cz);
  if(!S0.van)add(type+'r',()=>new THREE.BoxGeometry(cw*.96,.06,cl*.7),cmat(col),0,cy+ch/2+.02,cz,false);
  if(S0.wedge){const n=add('wedge',()=>new THREE.BoxGeometry(bw*.98,.3,1.5),cmat(col),0,by+.12,bl/2-.85);n.rotation.x=.18;add('intake',()=>new THREE.BoxGeometry(bw+.02,.22,1.0),cmat('#111','lam'),0,by,-.4,false)}
  if(S0.spoiler){add('spl',()=>new THREE.BoxGeometry(bw*.9,.06,.42),cmat('#151515','lam'),0,by+bh/2+.28,-bl/2+.3);add('spls',()=>new THREE.BoxGeometry(.08,.26,.2),cmat('#151515','lam'),.6,by+bh/2+.13,-bl/2+.3);add('spls',()=>new THREE.BoxGeometry(.08,.26,.2),cmat('#151515','lam'),-.6,by+bh/2+.13,-bl/2+.3)}
  for(const sx of [-1,1]){add('hl',()=>new THREE.BoxGeometry(.36,.14,.05),cmat('#fff6d8','lam'),sx*(bw/2-.3),by+bh*.15,bl/2+.01,false);add('tl',()=>new THREE.BoxGeometry(.38,.13,.05),cmat('#b3121a','lam'),sx*(bw/2-.28),by+bh*.2,-bl/2-.01,false)}
  const wr=S0.w;for(const [a,b] of [[-1,1],[1,1],[-1,-1],[1,-1]]){const w=add('w'+wr,()=>new THREE.CylinderGeometry(wr,wr,.26,12),cmat('#151515','lam'),a*(bw/2-.04),wr,b*S0.wb,false);w.rotation.z=Math.PI/2}
  g.userData.len=bl;return g}
function car(x,z,ry,col,type){const g=carMesh(type||'hatch',col);g.position.set(x,0,z);g.rotation.y=ry;T.sc.add(g);return g}
function lamp(x,z){mesh(new THREE.CylinderGeometry(.08,.12,4.5,8),LM('#3a3f44'),x,2.25,z);const b=mesh(new THREE.SphereGeometry(.32,12,8),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),x,4.6,z,{noCast:true});T.lamps.push(b)}
function buildStatic(){const X=T.X;
  // Paths
  [[-36,-6,-36,40,3.4],[-36,30,60,30,3.4],[-36,-6,-20,-6,3],[46,-24,46,30,3],[-36,-6,-36,-30,3],[0,30,0,52,3.4],[40,30,40,52,3.4],[-24,30,-24,40,2.4]].forEach(p=>path(...p));
  // Training pitch
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(70,48),new THREE.MeshLambertMaterial({map:X.pitch}));pm.rotation.x=-Math.PI/2;pm.position.set(8,.05,-2);pm.receiveShadow=true;T.sc.add(pm);T.pitchMesh=pm;
  for(const sx of [-1,1]){const gx=8+sx*32,G=new THREE.Group();G.position.set(gx,0,-2);T.sc.add(G);const wm=SM('#f4f4f2',{roughness:.4});
    for(const z of [-3.66,3.66])mesh(new THREE.CylinderGeometry(.06,.06,2.44,8),wm,0,1.22,z,{par:G});const cb=mesh(new THREE.CylinderGeometry(.06,.06,7.44,8),wm,0,2.44,0,{par:G});cb.rotation.x=Math.PI/2;
    const net=new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.28,side:THREE.DoubleSide});mesh(new THREE.PlaneGeometry(7.3,2.44),net,sx*1.6,1.22,0,{par:G,ry:Math.PI/2,noCast:true});mesh(new THREE.PlaneGeometry(1.6,7.3),net,sx*.8,2.44,0,{par:G,rx:Math.PI/2,noCast:true})}
  // Fence around a position
  const fz=[-29,25],fx=[-30,46];for(let x=fx[0];x<=fx[1];x+=3)for(const z of fz)mesh(new THREE.CylinderGeometry(.05,.05,1.2,6),LM('#59636a'),x,.6,z,{noCast:true});for(let z=fz[0];z<=fz[1];z+=3)for(const x of fx)mesh(new THREE.CylinderGeometry(.05,.05,1.2,6),LM('#59636a'),x,.6,z,{noCast:true});
  const rail=LM('#7a858c');for(const z of fz){mesh(new THREE.BoxGeometry(fx[1]-fx[0],.08,.08),rail,(fx[0]+fx[1])/2,1.15,z,{noCast:true})}for(const x of fx){mesh(new THREE.BoxGeometry(.08,.08,fz[1]-fz[0]),rail,x,1.15,(fz[0]+fz[1])/2,{noCast:true})}
  // Buildings
  house({key:'wart',x:58,z:-24,w:9,d:7,h:3.4,roof:'gable',rh:2.4,roofCol:'#7d8f5a',wall:'#e9dcc4',sign:'GROUNDSMAN'});
  house({key:'kiosk',x:-24,z:36,w:6,d:4,h:3,roof:'flat',roofCol:CC[0],sign:'TEA HUT',signBg:'#1b2229'});
  // Club flag
  mesh(new THREE.CylinderGeometry(.08,.08,10,8),LM('#cfd6db'),-36,5,-24);const fg=new THREE.PlaneGeometry(3.2,2,10,1);fg.translate(1.6,0,0);const fl=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({map:cvTex(128,80,(g,w,h)=>{g.fillStyle=CC[0];g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h*.38,w,h*.24)}),side:THREE.DoubleSide}));fl.position.set(-36,9,-24);T.sc.add(fl);T.flags.push({m:fl,base:fg.attributes.position.array.slice()});
  // Car park
  const at=X.asph.clone();at.needsUpdate=true;at.repeat.set(14,6);flat(58,22,new THREE.MeshLambertMaterial({map:at}),10,52,.04);
  for(let x=-14;x<=36;x+=3.2)for(const z of [44.5,59.5]){flat(.14,5,LM('#e8e4d8'),x,z,.06)}
  
  // Trees, hedges
  const rt=rng(31);for(let i=0;i<60;i++){const x=-80+rt()*268,z=-58+rt()*190;if(x>-70&&x<96&&z>-46&&z<70)continue;if(x>100||z>122||Math.abs(x-30)<7&&z>60||(x>-66&&x<18&&z>62&&z<124))continue;TREES.push([x,z,.9+rt()*.6])}
  {const rp=rng(91);for(let i=0;i<34;i++){const x=58+rp()*42,z=34+rp()*42;if(Math.abs(x-30)<8)continue;TREES.push([x,z,.9+rp()*.7])}path(60,40,98,40,2.4);path(98,40,98,74,2.4);path(60,74,98,74,2.4);path(60,40,60,74,2.4);for(const [x,z] of [[70,39],[86,39],[70,75],[86,75]]){mesh(new THREE.BoxGeometry(2.6,.12,.6),new THREE.MeshLambertMaterial({map:X.wood}),x,.55,z)}}
  [[-64,-34],[-66,0],[-89,24],[-10,-40],[22,-40],[70,-6],[72,40],[-40,48],[56,64],[-12,70]].forEach(([x,z],i)=>tree(x,z,1.1+(i%3)*.15,i%3===0?1:0));
  for(let x=-30;x<=46;x+=2.2){const b=mesh(new THREE.IcosahedronGeometry(.9,0),new THREE.MeshLambertMaterial({color:'#3f7a3a',flatShading:true}),x,.6,-31.2);b.scale.set(1.2,.8,1)}
  // Street lamps

  // Benches
  for(const x of [-20,0,20]){mesh(new THREE.BoxGeometry(2.6,.12,.6),new THREE.MeshLambertMaterial({map:X.wood}),x,.55,27.4);mesh(new THREE.BoxGeometry(2.6,.6,.12),new THREE.MeshLambertMaterial({map:X.wood}),x,.95,27.8)}
  // Stadium in the background
  // Stadium forecourt and car park
  {const pl=new THREE.Mesh(new THREE.PlaneGeometry(176,30),LM('#b9b3a6'));pl.rotation.x=-Math.PI/2;pl.position.set(STX,.03,STZ+66);pl.receiveShadow=true;T.sc.add(pl);
   const at2=X.asph.clone();at2.needsUpdate=true;at2.repeat.set(10,4);const cp=new THREE.Mesh(new THREE.PlaneGeometry(70,40),new THREE.MeshLambertMaterial({map:at2}));cp.rotation.x=-Math.PI/2;cp.position.set(STX-96,.035,STZ);cp.receiveShadow=true;T.sc.add(cp);
   const rc2=rng(55),cc2=['#c8ccd0','#1d1f22','#7a1f1f','#2a4d7a','#e7e7e2','#5b6066','#9a7b3c'];for(let x=STX-126;x<STX-68;x+=3.4)for(const z of [STZ-14,STZ-4,STZ+6,STZ+16])if(rc2()<.55){const g=carMesh(['hatch','saloon','estate','suv','van'][Math.floor(rc2()*5)],cc2[Math.floor(rc2()*cc2.length)]);g.position.set(x,0,z);T.sc.add(g)}}
  // Access road from the car park to the street
  {const at3=X.asph.clone();at3.needsUpdate=true;at3.repeat.set(1,10);const ar=new THREE.Mesh(new THREE.PlaneGeometry(8,76),new THREE.MeshLambertMaterial({map:at3}));ar.rotation.x=-Math.PI/2;ar.position.set(30,.036,99);ar.receiveShadow=true;T.sc.add(ar)}
  // Link from the access road to the town street z=110 (bus route to the stadium)
  {const u0=34,u1=106,L=u1-u0,c=(u0+u1)/2,t4=X.asph.clone();t4.needsUpdate=true;t4.wrapS=t4.wrapT=THREE.RepeatWrapping;t4.repeat.set(L/8,1);flat(L,8,new THREE.MeshLambertMaterial({map:t4}),c,110,.035);flat(L,11,LM('#bdb6a6'),c,110,.025);
   for(let u=u0+2;u<u1;u+=6)flat(2.4,.18,LM('#e8e4d8'),u,110,.05);for(let i=TREES.length-1;i>=0;i--){const [x,z]=TREES[i];if(x>24&&x<112&&Math.abs(z-110)<8)TREES.splice(i,1)}}
  // Skyline
  const sb=cvTex(2048,256,(g,w,h)=>{g.clearRect(0,0,w,h);const r=rng(42);for(let l=0;l<2;l++){g.fillStyle=l?'#8fa3b5':'#a9bac8';let x=0;while(x<w){const bw=12+r()*40,bh=(l?20:40)+r()*(l?70:150)*(r()<.12?1.7:1);g.fillRect(x,h-bh,bw,bh);x+=bw+r()*5}}},false);sb.wrapS=THREE.RepeatWrapping;sb.repeat.set(3,1);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(560,560,90,64,1,true),new THREE.MeshBasicMaterial({map:sb,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));band.position.y=38;T.sc.add(band);T.band=band;band.visible=false;town();
  // Sky
  const skyM=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false});T.sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,16),skyM);T.sc.add(T.sky);
}
/* Upgrade levels (dynamic) */
function clearDyn(){T.dyn.traverse(o=>{if(o.geometry)o.geometry.dispose()});T.dyn.clear();T.solid=T.solid.filter(b=>!b.dyn);T.pick=T.pick.filter(g=>!g.userData.dyn);T.lamps=T.lamps.filter(l=>!l.userData.dyn);['fanshop','fanclub','marketing','presse','slounge','heim','kabine','stadium'].forEach(k=>delete T.sites[k]);T.wins=T.wins.filter(m=>!m.userData.dyn)}
function dm(geo,mat,x,y,z,o){return mesh(geo,mat,x,y,z,Object.assign({par:T.dyn},o||{}))}
function buildDynamic(){clearDyn();const U=S.up,D=T.dyn;buildHeim();buildKabine();
  // Passing station
  const pw=U.passwand,px=-14,pz=22;
  if(pw===0){dm(new THREE.BoxGeometry(4,1.4,.25),new THREE.MeshLambertMaterial({map:T.X.wood}),px,.7,pz)}
  else if(pw===1){for(let i=0;i<3;i++){const m=dm(new THREE.BoxGeometry(1.4,1,.12),SM('#2f3b46'),px-2+i*2,.7,pz);m.rotation.x=-.3;dm(new THREE.BoxGeometry(.1,.8,.1),LM('#59636a'),px-2+i*2,.3,pz+.3)}}
  else{dm(new THREE.BoxGeometry(6,.15,6),SM('#1d2328'),px,.1,pz);for(let i=0;i<4;i++){const a=i*Math.PI/2,x=px+Math.cos(a)*2.8,z=pz+Math.sin(a)*2.8;dm(new THREE.BoxGeometry(2.2,2.2,.2),SM('#22303c'),x,1.2,z,{ry:-a+Math.PI/2});dm(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({color:i%2?'#c58bff':'#5fd0ff'}),x-Math.cos(a)*.12,1.2,z-Math.sin(a)*.12,{ry:-a-Math.PI/2,noCast:true})}}
  // Shooting station
  const tw=U.torwand,tx=26,tz=22;
  if(tw===0){const m=dm(new THREE.BoxGeometry(5,2.2,.15),SM('#f4f4f2'),tx,1.4,tz);for(const [a,b] of [[-1.2,.9],[1.3,1.7]])dm(new THREE.CircleGeometry(.4,16),LM('#2a6a3c'),tx+a,b,tz-.09,{ry:Math.PI,noCast:true})}
  else{const m=dm(new THREE.BoxGeometry(1.2,1.4,1.2),SM(tw===1?'#59636a':'#22303c',{metalness:.4,roughness:.3}),tx,.7,tz);dm(new THREE.CylinderGeometry(.25,.25,1.2,12),SM('#ff7a5c',{emissive:'#ff7a5c',emissiveIntensity:.3}),tx,1.6,tz-.2,{rx:Math.PI/2});
    if(tw===2){const h=dm(new THREE.BoxGeometry(1,2,.5),new THREE.MeshBasicMaterial({color:'#5fd0ff',transparent:true,opacity:.45}),tx+5,1.1,tz+1,{noCast:true});T.holo=h}}
  // Duel garden
  const dd=U.dummies,dx=6,dz=22;for(let i=-1;i<=1;i++){if(dd===0){dm(new THREE.CylinderGeometry(.3,.35,1.7,8),LM('#d8c27a'),dx+i*1.8,.85,dz);dm(new THREE.SphereGeometry(.3,8,6),LM('#d8c27a'),dx+i*1.8,1.9,dz)}else if(dd===1){dm(new THREE.BoxGeometry(1.2,1.2,.6),SM('#3a5ea8'),dx+i*1.6,.6,dz)}else{dm(new THREE.CylinderGeometry(.35,.35,1.8,12),SM('#22303c'),dx+i*1.8,.9,dz);dm(new THREE.TorusGeometry(.38,.05,6,16),new THREE.MeshBasicMaterial({color:'#7fe0a0'}),dx+i*1.8,1.3,dz,{rx:Math.PI/2,noCast:true})}}
  T.stations={passwand:{x:px,z:pz+3},torwand:{x:tx,z:tz+3},dummies:{x:dx,z:dz+3}};
  // Lounge in front of the clubhouse
  const lo=U.lounge,lx=-50,lz=-6;if(lo>=1){for(const i of [-3,3]){dm(new THREE.BoxGeometry(2.4,.1,.8),new THREE.MeshLambertMaterial({map:T.X.wood}),lx+i,.75,lz);dm(new THREE.BoxGeometry(2.4,.06,.5),new THREE.MeshLambertMaterial({map:T.X.wood}),lx+i,.45,lz+.8)}
    dm(new THREE.CylinderGeometry(1.4,.05,.08,16,1),SM(CC[0]),lx,2.4,lz,{noCast:true});dm(new THREE.CylinderGeometry(.04,.04,2.4,6),LM('#999'),lx,1.2,lz)}
  if(lo>=2){dm(new THREE.BoxGeometry(1.4,.9,.8),SM('#2f5d3a'),lx+6.5,.45,lz+.2);dm(new THREE.BoxGeometry(6,3,.2),SM('#22303c',{roughness:.2}),lx-6.6,1.5,lz-.6)}
  if(lo>=3){dm(new THREE.PlaneGeometry(5.2,2.6),new THREE.MeshBasicMaterial({color:'#5fd0ff'}),lx-6.6,1.6,lz-.48,{noCast:true})}
  // Pitch quality
  T.pitchMesh.material.color.set(['#ffffff','#f2fff2','#e8ffe8','#e0ffea'][U.rasen]);
  // Floodlights
  if(U.flutlicht)for(const [x,z] of [[-30,-29],[46,-29],[-30,25],[46,25]]){dm(new THREE.CylinderGeometry(.18,.28,16,8),SM('#9aa5a0'),x,8,z);const h=dm(new THREE.BoxGeometry(3,1.6,.5),SM('#2b3238'),x,16.3,z);h.lookAt(8,0,-2);const l=dm(new THREE.PlaneGeometry(2.6,1.2),new THREE.MeshBasicMaterial({color:'#fffbe6'}),0,0,.27,{par:h,noCast:true});T.lamps.push(l)}
  // Training stand
  const tb=U.tribuene;if(tb){const G=new THREE.Group();G.position.set(8,0,-33);T.dyn.add(G);for(let r=0;r<4;r++){const m=new THREE.Mesh(new THREE.BoxGeometry(24,.5,1.2),tb>1?SM('#8a8e92'):new THREE.MeshLambertMaterial({map:T.X.wood}));m.position.set(0,.25+r*.55,-r*1.2);m.castShadow=m.receiveShadow=true;G.add(m);
      for(let s=-11;s<=11;s+=1.1){const seat=new THREE.Mesh(new THREE.BoxGeometry(.5,.35,.45),LM(r%2?CC[0]:'#f2f2f2'));seat.position.set(s,.68+r*.55,-r*1.2+.2);G.add(seat)}}
    if(tb>1){const rf=new THREE.Mesh(new THREE.BoxGeometry(26,.25,6.4),SM('#dfe3e6'));rf.position.set(0,4.6,-2.4);rf.rotation.x=.12;rf.castShadow=true;G.add(rf);for(const x of [-12,0,12]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,4.6,8),LM('#9aa5a0'));c.position.set(x,2.3,-5.2);G.add(c)}}
    T.solid.push(Object.assign([-5,-38,21,-31.5],{dyn:1}))}
  // Youth pitch
  if(U.jugend){const jm=new THREE.Mesh(new THREE.PlaneGeometry(26,36),new THREE.MeshLambertMaterial({map:cvTex(512,700,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#3f9148':'#48a052';g.fillRect(0,i*h/8,w,h/8+1)}g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.strokeRect(20,20,w-40,h-40);g.beginPath();g.moveTo(20,h/2);g.lineTo(w-20,h/2);g.stroke();g.beginPath();g.arc(w/2,h/2,60,0,7);g.stroke()})}));jm.rotation.x=-Math.PI/2;jm.position.set(76,.05,14);jm.receiveShadow=true;T.dyn.add(jm);
    for(const z of [-3,31])dm(new THREE.BoxGeometry(4,1.5,.1),SM('#f4f4f2'),76,.75,z)}
  else{const dirt=new THREE.Mesh(new THREE.PlaneGeometry(26,36),LM('#8f8466'));dirt.rotation.x=-Math.PI/2;dirt.position.set(76,.04,14);T.dyn.add(dirt);for(let i=0;i<6;i++)dm(new THREE.DodecahedronGeometry(.6+i%3*.3,0),LM('#9b9280'),70+(i*37)%14,.3,4+(i*53)%22);const s=dm(new THREE.PlaneGeometry(5,1.4),new THREE.MeshBasicMaterial({map:signTex('BUILDING LAND','#ffc43a','#1c1405',512,128)}),76,1.6,32.2,{noCast:true});dm(new THREE.CylinderGeometry(.06,.06,1.6,6),LM('#555'),76,.8,32.1)}
  // Bus
  const bl=U.bus,bx=-6,bz=52,G=new THREE.Group();T.busG=G;T.busHome=[bx,bz];G.position.set(bx,0,bz);G.rotation.y=Math.PI/2;T.dyn.add(G);const len=[6,11,12.5][bl],col=CC[0];
  const body=new THREE.Mesh(new THREE.BoxGeometry(2.5,bl?3.2:2.4,len),SM(col,{roughness:.4,metalness:.2}));body.position.y=bl?2:1.6;body.castShadow=true;G.add(body);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(2.56,.9,len-1.4),SM('#1d2a35',{roughness:.15,metalness:.6}));gl.position.set(0,bl?2.6:2,-.2);G.add(gl);
  for(const z of [-len/2+1.4,len/2-1.6])for(const x of [-1.2,1.2]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.3,14),LM('#151515'));w.rotation.z=Math.PI/2;w.position.set(x,.5,z);G.add(w)}
  {const sh=bl?3.2:2.4,by=bl?2:1.6;for(const x of [-1.27,1.27]){const sp=new THREE.Mesh(new THREE.BoxGeometry(.05,.34,len-.4),SM(CC[1],{roughness:.5}));sp.position.set(x,by-sh/2+.55,0);G.add(sp)}const rf=new THREE.Mesh(new THREE.BoxGeometry(2.3,.12,len-.6),SM(CC[1],{roughness:.5}));rf.position.y=by+sh/2+.06;G.add(rf)}
  if(bl===2){const st=new THREE.Mesh(new THREE.PlaneGeometry(len-2,.7),new THREE.MeshBasicMaterial({map:signTex(CLUB.toUpperCase(),CC[1],CC[0],1024,96)}));st.position.set(1.29,1.2,0);st.rotation.y=Math.PI/2;G.add(st);const st2=st.clone();st2.position.x=-1.29;st2.rotation.y=-Math.PI/2;G.add(st2)}
  if(bl===0){T.busSmoke=true}else T.busSmoke=false;
  T.sites.bus={key:'bus',x:bx+4,z:bz};T.solid.push(Object.assign([bx-len/2,bz-1.4,bx+len/2,bz+1.4],{dyn:1}));
  buildClubDyn();if(typeof eggBuild==='function')eggBuild();if(typeof extraBuild==='function')extraBuild();if(typeof courtsBuild==='function')courtsBuild();if(typeof stadiumBuild==='function')stadiumBuild();if(typeof bakeDyn==='function'&&!DRYB)bakeDyn();
  T.sites.pitch={key:'pitch',x:8,z:-2};T.sites.jugend={key:'jugend',x:76,z:34};if(typeof buildNav==='function'&&T.me!==undefined&&!DRYB)buildNav();
  Object.entries(T.stations).forEach(([k,s])=>{T.sites[k]={key:k,x:s.x,z:s.z}});
}
/* Time of day */
const LIGHT={0:{sun:[-70,34,55],sc:'#ffcd92',si:1.95,hi:.4,hs:'#b7d2ff',hg:'#5f6a38',top:'#83b6e6',bot:'#ffd2a2',fog:'#efd5b6',exp:.93,win:0,lamp:0},1:{sun:[30,74,-55],sc:'#ffeccc',si:1.5,hi:.3,hs:'#b8d4ff',hg:'#3e6a2c',top:'#2f78d0',bot:'#bcdaf2',fog:'#bcd4e6',exp:.76,win:0,lamp:0},2:{sun:[80,22,-20],sc:'#ff8a4c',si:1.15,hi:.3,top:'#2a3f74',bot:'#f39a6b',fog:'#d79a7c',exp:.92,win:1,lamp:1},3:{sun:[60,40,-40],sc:'#8aa0ff',si:.25,hi:.18,top:'#060a18',bot:'#1d2a4a',fog:'#141c30',exp:1.1,win:1,lamp:1}};
const LCUR={};let LTARGET=null,LFROM=null,LT=1;
function skyTex(top,bot){return cvTex(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(.55,bot);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h)})}
function setLight(slot,instant){const L=LIGHT[slot];LFROM=JSON.parse(JSON.stringify(LCUR.v||L));LTARGET=L;LT=instant?1:0;if(instant)applyLight(L)}
function mixC(a,b,t){return '#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString()}
function applyLight(L){LCUR.v=L;T.sun.position.set(...L.sun);T.sun.target.position.set(0,0,0);T.sun.color.set(L.sc);T.sun.intensity=L.si;T.hemi.intensity=L.hi;T.hemi.color.set(L.hs||'#dbe9ff');T.hemi.groundColor.set(L.hg||'#4a5a3a');T.sc.fog.color.set(L.fog);T.r.toneMappingExposure=L.exp;
  if(!T.sky.material.map||T.skyKey!==L.top+L.bot){if(T.sky.material.map)T.sky.material.map.dispose();T.sky.material.map=skyTex(L.top,L.bot);T.sky.material.needsUpdate=true;T.skyKey=L.top+L.bot}
  T.wins.forEach(m=>m.emissiveIntensity=L.win*.9);T.lamps.forEach(m=>m.material.color.set(L.lamp?'#fff1c4':'#e9e2cf'));if(typeof poolMat==='function')poolMat().opacity=L.lamp?.85:0;T.band.material.color.set(L.lamp?'#556':'#fff')}
function tickLight(dt){if(!LTARGET||LT>=1)return;LT=Math.min(1,LT+dt/1.6);const a=LFROM,b=LTARGET,t=LT*LT*(3-2*LT);
  applyLight({sun:a.sun.map((v,i)=>lerp(v,b.sun[i],t)),sc:mixC(a.sc,b.sc,t),si:lerp(a.si,b.si,t),hi:lerp(a.hi,b.hi,t),hs:mixC(a.hs||'#dbe9ff',b.hs||'#dbe9ff',t),hg:mixC(a.hg||'#4a5a3a',b.hg||'#4a5a3a',t),top:t>.5?b.top:a.top,bot:t>.5?b.bot:a.bot,fog:mixC(a.fog,b.fog,t),exp:lerp(a.exp,b.exp,t),win:lerp(a.win,b.win,t),lamp:t>.5?b.lamp:a.lamp})}
