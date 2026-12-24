/* ===== Who looks how: every person gets own hair, face, build and height (z_people.js) =====
   A look is {skin,hair,hs,w}. The rest follows from a number that belongs to the person, so it never changes. */
const PP_IRIS=['#4f7488','#5d8050','#6b7f86','#8a6a3a','#5a3a22','#4a2e1a'];
const ppHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
/* hair colours that go with the skin. Grey stays, light and red hair only on light skin */
function ppHair(skin,hair,r,young){const c=new THREE.Color(hair),grey=Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)<.09&&lum(hair)>.4;if(grey)return young?'#d3ad6c':hair;
  if(lum(skin)<.63&&lum(hair)>.24)return ['#17110e','#241812','#38231a'][Math.floor(r()*3)];return young&&lum(hair)>.75?'#d3ad6c':hair}
function ppLook(o){if(o.pp||(o.scale||1)>1.3)return o;const m=o.m,r=rng(ppHash(o.sd!==undefined?'s'+o.sd:[o.skin,o.hair,o.hs].join())),kid=(o.scale||1)<.8,q=Object.assign({},o,{pp:1}),pk=L=>L[Math.floor(r()*L.length)],w=q.w=(m?m.w:o.w)?1:0,dark=lum(o.skin)<.5;
  const a=r(),b=r(),e=r(),f=r(),g=r();if(!m){q.hair=ppHair(o.skin,o.hair,r,!!o.nr||kid);const old=lum(q.hair)>.55&&q.hair===o.hair&&!o.nr;
    q.st=w?pk(old?[8,8,4,3]:dark?[2,2,9,9,4,7,8]:[3,3,7,7,8,8,9,4,2]):kid?pk([0,0,1,2]):pk(old?[0,1,11,11,6]:dark?[5,5,10,2,2,10,0]:o.nr?[0,0,1,1,10,2,5,3]:[0,0,1,2,5,11,10,6]);
    if(o.hs===2&&!kid&&!w)q.st=2;q.be=w||kid||o.slim?0:a<(o.nr?.55:.4)?0:a<.78?1:2;q.ear=w&&!kid&&b<.6?1:0}
  q.iris=PP_IRIS[dark?4+Math.floor(e*2):lum(o.skin)<.66?3+Math.floor(e*3):Math.floor(e*5)];if(kid)q.slim=1;
  q.ht=(w&&!kid?.955:1)*(.972+f*.056);const k=kid?1.3:1;q.hd=[k*(.965+g*.07),k*(.98+b*.045),k];return q}
/* players: the number belongs to the player */
{const _k=kitLook;kitLook=function(p){const r=_k.apply(this,arguments);r.sd='p'+p.id+(p.w?'w':'');if(p.young)r.slim=1;return r}}
/* half of the supporters are women, some wear a coat */
{const _f=fanLook;fanLook=function(i){const r=_f.apply(this,arguments);r.sd=i;r.w=i%2;if(i%5===2)r.coat=1;return r}}
/* staff: names tell who is a woman */
const PP_W=new Set(['Morag','Priya','Ines','Hannah','Sinead','Freya','Ada','Mei','Nadia','Elif','Signe','Paula','Orla']);
{const _b=bkPorObj;bkPorObj=function(k,x){const r=_b.apply(this,arguments);if(r&&!x.core){r.w=PP_W.has(String(x.n||x.full).split(' ')[0])?1:0;r.sd='b'+x.n}return r};
 const _s=staffP;staffP=function(id){const r=_s.apply(this,arguments);if(!r)return r;if(id==='me'){const l=meLook();r.look=l;r.id='st_me'+JSON.stringify([l.m,CC])}else r.look=STAFF.find(x=>x.id===id).look;return r}}
/* ---- portraits: a photo of the same 3D person ---- */
const PPP={n:240,rt:null,sc:null,cam:null,one:{},px:null};
function ppShoot(look){const r=T.r,n=PPP.n;if(!PPP.rt){const x=PPP.rt=new THREE.WebGLRenderTarget(n,n,{format:THREE.RGBAFormat});x.texture.encoding=THREE.sRGBEncoding;x.texture.generateMipmaps=false;PPP.px=new Uint8Array(n*n*4);
    const sc=PPP.sc=new THREE.Scene(),s=new THREE.DirectionalLight('#ffe6c8',1.0),b=new THREE.DirectionalLight('#bcd6ff',.4);s.position.set(-2.2,3.6,5);b.position.set(4,2,-3);sc.add(new THREE.HemisphereLight('#e6f0ff','#8a8a6a',.3),s,b);PPP.cam=new THREE.PerspectiveCamera(11,1,.5,20)}
  const c=makeChar(Object.assign({close:1},look));c.body.castShadow=false;c.G.rotation.y=.2;c.head.rotation.y=-.1;c.A1.rotation.z=-.05;c.A2.rotation.z=.05;const h=c.G.scale.y;PPP.sc.add(c.G);c.G.updateMatrixWorld(true);PPP.cam.position.set(0,1.8*h,4.25);PPP.cam.lookAt(0,1.735*h,0);
  const t0=r.getRenderTarget(),e0=r.toneMappingExposure,a0=r.getClearAlpha(),c0=r.getClearColor(new THREE.Color()),sh=r.shadowMap.autoUpdate,nu=r.shadowMap.needsUpdate,ac=r.autoClear;
  try{r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;r.autoClear=true;r.setClearColor(0x000000,0);r.toneMappingExposure=1;r.setRenderTarget(PPP.rt);r.render(PPP.sc,PPP.cam);r.readRenderTargetPixels(PPP.rt,0,0,n,n,PPP.px)}
  finally{r.setRenderTarget(t0);r.toneMappingExposure=e0;r.setClearColor(c0,a0);r.shadowMap.autoUpdate=sh;r.shadowMap.needsUpdate=nu;r.autoClear=ac;if(PPP.keep){PPP.sc.remove(c.G);gcFree(c)}else{/* the first one stays, unseen: it keeps the shader ready */PPP.keep=c;c.body.visible=false}}
  const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)im.data.set(PPP.px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);g.putImageData(im,0,0);return cv}
{const _p=portrait;portrait=function(p,w,h){if(!T.r||!T.sc||!p)return _p.apply(this,arguments);
  const look=p.staff?(p.look||{shirt:p.shirt||'#2b3a4a',shorts:'#22272e',track:1,skin:p.skin,hair:p.hair,hs:p.hs,cap:p.cap,w:p.w,sd:p.sd}):kitLook(p),id=ppHash(JSON.stringify([look.skin,look.hair,look.hs,look.sd,look.w,look.shirt,look.cap,look.stripe,look.m,look.tex?gcKey('kit'):0]))+'_'+p.id,key='3d'+id+'_'+w+'_'+h;if(PCACHE[key])return PCACHE[key];
  let ph=PCACHE['3d'+id];if(!ph){try{ph=PCACHE['3d'+id]=ppShoot(look)}catch(e){console.warn(e);return _p.apply(this,arguments)}}
  const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d'),W=c.width,H=c.height,s=Math.min(W,H),bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#5c6f70');bg.addColorStop(1,'#263032');g.fillStyle=bg;g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';const k=W>H?Math.min(W,H*1.35):s;g.drawImage(ph,(W-k)/2,H-k*(W>H?H/k:1),k,k);
  if(p.nr&&!p.staff&&s>=100){g.font=`800 ${Math.round(s*.17)}px "Barlow Condensed",Barlow`;g.textAlign='right';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=s*.035;g.strokeStyle='rgba(8,11,12,.75)';g.strokeText(p.nr,W-s*.06,H-s*.06);g.fillStyle='#fff';g.fillText(p.nr,W-s*.06,H-s*.06)}
  return PCACHE[key]=c}}
