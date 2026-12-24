/* ===== Light, shadow, sky, contact shadows, automatic quality ===== */
/* extra fields: cl cloud shadow strength, cc cloud colour, ca cloud cover, sg sun glow, hl hills, bl contact shadow strength, bc its colour */
Object.assign(LIGHT[0],{sun:[-66,46,56],sc:'#ffca8c',si:1.62,hi:.62,hs:'#a9bcf2',hg:'#8a7a4c',top:'#6fa9e4',bot:'#ffd9ae',fog:'#f3d9b8',exp:.88,cl:.3,cc:'#fff3e2',ca:.72,sg:'#ffdf9e',hl:'#a4a78f',bl:.42,bc:'#1a2238'});
Object.assign(LIGHT[1],{sun:[34,76,-52],sc:'#fff0d8',si:1.5,hi:.43,hs:'#aac6ff',hg:'#6f7f4a',top:'#3f8bdf',bot:'#cbe4f5',fog:'#c6dcea',exp:.77,cl:.3,cc:'#ffffff',ca:.85,sg:'#fff6d8',hl:'#86a596',bl:.42,bc:'#142433'});
Object.assign(LIGHT[2],{sun:[78,30,-26],sc:'#ff9440',si:1.75,hi:.5,hs:'#9a93e0',hg:'#8a5a48',top:'#3d4f94',bot:'#ffb27c',fog:'#eab08c',exp:.88,cl:.22,cc:'#ffc49a',ca:.8,sg:'#ffb765',hl:'#8d6d7c',bl:.4,bc:'#1c1838'});
Object.assign(LIGHT[3],{sun:[58,62,-34],sc:'#a9bcff',si:.42,hi:.4,hs:'#6480d8',hg:'#46557a',top:'#0a1230',bot:'#2c3f6e',fog:'#22335a',exp:1,cl:.16,cc:'#5a6d9c',ca:.6,sg:'#7f95d8',hl:'#1c2a4a',bl:.42,bc:'#050a1c'});
const GL_={u:{t:{value:0},cloud:{value:null},cl:{value:0},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},cc:{value:new THREE.Color()},ca:{value:.8},sg:{value:new THREE.Color()},hl:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},bc:{value:new THREE.Color()},bl:{value:.4},fn:{value:380},ff:{value:900}},
  phone:Math.min(innerWidth,innerHeight)<600,n:0,dirty:true,hooked:new WeakSet(),cars:[],trees:[],force:true,dir:new THREE.Vector3(0,1,0),c0:new Float32Array(16),still:0,cover:false};
/* ---- light table to scene ---- */
function gl_col(u,h){u.value.set(h)}
applyLight=function(L){LCUR.v=L;const u=GL_.u,D=(k,d)=>L[k]===undefined?d:L[k];
  T.sun.color.set(L.sc);T.sun.intensity=L.si;T.hemi.intensity=L.hi;T.hemi.color.set(L.hs||'#dbe9ff');T.hemi.groundColor.set(L.hg||'#4a5a3a');T.sc.fog.color.set(L.fog);T.r.toneMappingExposure=L.exp;
  gl_col(u.top,L.top);gl_col(u.hor,L.fog);gl_col(u.cc,D('cc','#ffffff'));gl_col(u.sg,D('sg','#ffffff'));gl_col(u.hl,D('hl','#86a596'));gl_col(u.bc,D('bc','#142433'));u.cl.value=D('cl',.25);u.ca.value=D('ca',.8);u.bl.value=D('bl',.4);
  T.wins.forEach(m=>m.emissiveIntensity=L.win*.9);T.lamps.forEach(m=>m.material.color.set(L.lamp?'#fff1c4':'#e9e2cf'));if(typeof poolMat==='function')poolMat().opacity=L.lamp?.85:0;T.band.material.color.set(L.lamp?'#556':'#fff')};
tickLight=function(dt){if(!LTARGET||LT>=1)return;LT=Math.min(1,LT+dt/1.6);const a=LFROM,b=LTARGET,t=LT*LT*(3-2*LT),o={};
  if(LT>=1){applyLight(b);return}
  for(const k in b){const x=a[k]===undefined?b[k]:a[k],y=b[k];o[k]=k==='lamp'?(t>.5?y:x):Array.isArray(y)?y.map((v,i)=>lerp(x[i],v,t)):typeof y==='number'?lerp(x,y,t):mixC(x,y,t)}applyLight(o)};
/* ---- one small tiling noise picture for sky clouds and cloud shadows ---- */
function gl_noise(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),r=rng(77),f=new Float32Array(N*N);let amp=1,tot=0;
  for(const n of [4,8,16,32]){const v=new Float32Array(n*n);for(let i=0;i<v.length;i++)v[i]=r();for(let y=0;y<N;y++){const fy=y*n/N,j=fy|0,q=fy-j,sy=q*q*(3-2*q),j1=(j+1)%n;for(let x=0;x<N;x++){const fx=x*n/N,i=fx|0,p=fx-i,sx=p*p*(3-2*p),i1=(i+1)%n;
      const A=v[j*n+i]+(v[j*n+i1]-v[j*n+i])*sx,B=v[j1*n+i]+(v[j1*n+i1]-v[j1*n+i])*sx;f[y*N+x]+=(A+(B-A)*sy)*amp}}tot+=amp;amp*=.5}
  for(let i=0;i<f.length;i++){const k=f[i]/tot*255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=k;im.data[i*4+3]=255}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
/* ---- sky: gradient, sun glow, far hills, soft clouds. Fog is the horizon colour, so ground and sky meet without a seam ---- */
function gl_sky(){const u=GL_.u;return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:u.t,uN:u.cloud,uTop:u.top,uHor:u.hor,uCC:u.cc,uCA:u.ca,uSG:u.sg,uHL:u.hl,uSD:u.sd},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vD;uniform float uT,uCA;uniform sampler2D uN;uniform vec3 uTop,uHor,uCC,uSG,uHL,uSD;
void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-pow(1.-min(h*1.25,1.),2.2));
 float s=max(dot(d,uSD),0.);c=mix(c,uSG,pow(s,6.)*.45);
 vec2 p=d.xz/(h+.22);float n=texture2D(uN,p*.34+vec2(uT*.0016,.12)).r*.68+texture2D(uN,p*.9+vec2(uT*.0028,.37)).r*.32;
 float k=smoothstep(.46,.6,n)*smoothstep(.02,.14,h)*uCA;c=mix(c,mix(uCC,mix(uTop,uHor,.6),smoothstep(.6,.8,n)*.35),k);
 float rg=.032+.013*sin(d.x*7.+d.z*4.+1.)+.008*sin(d.x*17.-d.z*13.)+.004*sin(d.z*31.+d.x*11.);
 c=mix(c,mix(uHor,uHL,.55),(1.-smoothstep(rg-.0025,rg+.0025,d.y))*smoothstep(-.004,.03,d.y+.012));
 gl_FragColor=vec4(c,1.);}`})}
/* ---- cloud shadows: only the sun part of the ground is dimmed. Keeps any hook that is already on the material ---- */
function gl_cloudHook(m){if(!m||GL_.hooked.has(m)||!/Lambert|Standard/.test(m.type))return;GL_.hooked.add(m);const prev=m.onBeforeCompile,key=m.customProgramCacheKey?m.customProgramCacheKey():'',u=GL_.u;
  m.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);s.uniforms.uGlN=u.cloud;s.uniforms.uGlT=u.t;s.uniforms.uGlC=u.cl;
    s.vertexShader='varying vec2 vGlW;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvGlW=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader='varying vec2 vGlW;uniform sampler2D uGlN;uniform float uGlT,uGlC;\n'+s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.directDiffuse*=1.-uGlC*smoothstep(.46,.62,texture2D(uGlN,vGlW*.0031+vec2(uGlT*.0085,uGlT*.003)).r);')};
  m.customProgramCacheKey=()=>key+'|glcloud';m.needsUpdate=true}
/* ground, pitch and everything flat on the ground (paths, roads, car parks), but no material that also sits on something tall */
function gl_hookGround(){gl_cloudHook(T.ground.material);if(T.pitchMesh)gl_cloudHook(T.pitchMesh.material);const flatM=new Set(),tall=new Set();
  T.sc.children.forEach(o=>{if(!o.isMesh||o.isInstancedMesh||!o.receiveShadow||Array.isArray(o.material)||o===T.ground)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=GL_.bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);(b.max.y<.2?flatM:tall).add(o.material)});
  flatM.forEach(m=>{if(!tall.has(m)&&m.map)gl_cloudHook(m)})}
GL_.bb=new THREE.Box3();
/* ---- contact shadows: one instanced draw call, soft rounded boxes, no texture ---- */
const GLB={max:2400,dyn:220,used:0,n:0};
function gl_blobInit(){const G=new THREE.InstancedBufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3));G.setIndex([0,1,2,0,2,3]);
  GLB.a=new THREE.InstancedBufferAttribute(new Float32Array(GLB.max*4),4);GLB.b=new THREE.InstancedBufferAttribute(new Float32Array(GLB.max*4),4);[GLB.a,GLB.b].forEach(x=>x.setUsage(THREE.DynamicDrawUsage));G.setAttribute('aP',GLB.a);G.setAttribute('aB',GLB.b);G.instanceCount=GLB.dyn;
  const u=GL_.u,m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uC:u.bc,uS:u.bl,uFn:u.fn,uFf:u.ff},
    vertexShader:'attribute vec4 aP,aB;varying vec2 vP;varying vec4 vB;varying float vZ;void main(){vec2 e=aB.xy+aB.z;vP=position.xz*e;vB=aB;vec2 q=vec2(vP.x*aP.z+vP.y*aP.w,-vP.x*aP.w+vP.y*aP.z)+aP.xy;vec4 v=viewMatrix*vec4(q.x,.075,q.y,1.);vZ=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying vec2 vP;varying vec4 vB;varying float vZ;uniform vec3 uC;uniform float uS,uFn,uFf;void main(){vec2 q=abs(vP)-vB.xy;float d=length(max(q,0.))+min(max(q.x,q.y),0.);float k=1.-clamp(d/vB.z,0.,1.);k*=k;k*=smoothstep(-3.,-.6,d);gl_FragColor=vec4(uC,k*uS*vB.w*(1.-smoothstep(uFn,uFf,vZ)));}'});
  const M=new THREE.Mesh(G,m);M.frustumCulled=false;M.renderOrder=-1;M.userData.noBake=1;M.matrixAutoUpdate=false;M.raycast=()=>{};T.sc.add(M);GLB.m=M}
function gl_put(i,x,z,ry,hw,hd,soft,str){const a=GLB.a.array,b=GLB.b.array,k=i*4;a[k]=x;a[k+1]=z;a[k+2]=Math.cos(ry);a[k+3]=Math.sin(ry);b[k]=hw;b[k+1]=hd;b[k+2]=soft;b[k+3]=str}
function gl_blobStatic(){let i=GLB.dyn;const put=(...v)=>{if(i<GLB.max)gl_put(i++,...v)},bh=T.busHome||[1e9,0];
  (T.solid||[]).forEach(s=>{const w=(s[2]-s[0])/2,d=(s[3]-s[1])/2,x=(s[0]+s[2])/2,z=(s[1]+s[3])/2;if(w>40||d>40||Math.abs(x-bh[0])<1&&Math.abs(z-bh[1])<1)return;const big=Math.min(w,d)>1.6;put(x,z,0,Math.max(.1,w-.5),Math.max(.1,d-.5),big?1.7:.7,big?1:.75)});
  GL_.trees.forEach(([x,z,s])=>put(x,z,0,.05,.05,1.5*s,.85));TREES.forEach(([x,z,s])=>put(x,z,0,.05,.05,1.5*s,.85));
  const e=new Float32Array(16);T.sc.children.forEach(m=>{if(!m.isInstancedMesh||!m.castShadow&&!m.userData.cs0)return;if(m.count<4)return;for(let k=0;k<m.count;k++){const o=k*16,q=m.instanceMatrix.array;const sx=Math.hypot(q[o],q[o+1],q[o+2]),sy=Math.hypot(q[o+4],q[o+5],q[o+6]),sz=Math.hypot(q[o+8],q[o+9],q[o+10]);
      if(q[o+13]>.4||sx<3||sy<3||sz<3)continue;if(q[o+12]>-84&&q[o+12]<104&&q[o+14]>-62&&q[o+14]<126)continue;put(q[o+12],q[o+14],Math.atan2(q[o+8],q[o+10]),sx/2,sz/2,2,.95)}});
  GLB.n=i;GLB.m.geometry.instanceCount=i;GLB.full=true}
function gl_blobDyn(cx,cz,R){let i=0;const N=GLB.dyn,near=p=>Math.abs(p.x-cx)<R&&Math.abs(p.z-cz)<R;
  for(let k=0;k<T.ents.length&&i<N;k++){const e=T.ents[k],p=e.G.position;if(!e.G.visible||!near(p))continue;const f=Math.max(.25,1-p.y*1.6);if(e.ride==='cart')gl_put(i++,p.x,p.z,e.G.rotation.y,.55,1,.6,.9);else gl_put(i++,p.x,p.z,0,.06,.06,.62*(e.G.scale.x||1),1.15*f)}
  for(let k=GL_.cars.length-1;k>=0&&i<N;k--){const g=GL_.cars[k];if(!g.parent){if(GL_.n-(g.userData.glN||0)>600)GL_.cars.splice(k,1);continue}g.userData.glN=GL_.n;const gp=g.parent===T.sc?null:g.parent.position,gx=g.position.x+(gp?gp.x:0),gz=g.position.z+(gp?gp.z:0);if(!g.visible||Math.abs(gx-cx)>R||Math.abs(gz-cz)>R)continue;gl_put(i++,gx,gz,g.rotation.y,.72*g.scale.x,((g.userData.len||4.4)/2-.25)*g.scale.z,.75,1.35)}
  const b=T.busG;if(b&&b.visible&&i<N&&near(b.position))gl_put(i++,b.position.x,b.position.z,b.rotation.y,1.05,[6,11,12.5][S.up.bus|0]/2-.3,1,1.3);
  const w=typeof LIFE!=='undefined'&&LIFE.mower;if(w&&w.visible&&i<N)gl_put(i++,w.position.x,w.position.z,w.rotation.y,.5,.8,.5,1.2);
  if(WZ&&WZ.h)for(let k=0;k<WZ.h.length&&i<N;k++){const p=WZ.h[k].position;gl_put(i++,p.x,p.z,0,.13,.08,.42,2)}
  for(let k=i;k<GLB.used;k++)gl_put(k,0,-9999,0,0,0,.01,0);const cnt=Math.max(i,GLB.used)*4;GLB.used=i;
  [GLB.a,GLB.b].forEach(x=>{x.updateRange.offset=0;x.updateRange.count=GLB.full?-1:cnt;if(GLB.full||cnt)x.needsUpdate=true});GLB.full=false}
/* ---- shadow box: fitted to what the camera sees, kept still until the view leaves it (so edges never crawl) ---- */
const GLS={x:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),up:new THREE.Vector3(),v:new THREE.Vector3(),f:new THREE.Vector3(),r:new THREE.Vector3(),u:new THREE.Vector3(),b:[0,0,0,0],box:null,pos:new THREE.Vector3(),tg:new THREE.Vector3(),z0:0,z1:0,size:0,inst:[],m:new THREE.Matrix4(),dir:new THREE.Vector3(),yaw:new THREE.Vector3()};
function gl_axes(){const G=GLS,c=T.cam;G.f.set(0,0,-1).transformDirection(c.matrixWorld);G.up.set(G.f.x,0,G.f.z);if(G.up.lengthSq()<1e-4)G.up.set(0,0,-1);G.up.normalize()}
function gl_view(){const G=GLS,c=T.cam,b=G.b;b[0]=b[1]=1e9;b[2]=b[3]=-1e9;G.z0=1e9;G.z1=-1e9;const add=(x,y,z)=>{const v=G.v.set(x,y,z),p=v.dot(G.x),q=v.dot(G.y),s=v.dot(G.z);if(p<b[0])b[0]=p;if(p>b[2])b[2]=p;if(q<b[1])b[1]=q;if(q>b[3])b[3]=q;if(s<G.z0)G.z0=s;if(s>G.z1)G.z1=s};
  if(c.isPerspectiveCamera){const V=WZ&&WZ.v,tx=V?V.l[0]:c.position.x,tz=V?V.l[2]:c.position.z,D=V?Math.hypot(V.p[0]-tx,V.p[1]-V.l[1],V.p[2]-tz):40,R=Math.max(34,Math.min(150,D*1.3)),ox=G.up.x*R*.55,oz=G.up.z*R*.55;for(const a of [-1,1])for(const e of [-1,1])for(const y of [0,8])add(tx+ox+a*R,y,tz+oz+e*R);return}
  G.r.setFromMatrixColumn(c.matrixWorld,0);G.u.setFromMatrixColumn(c.matrixWorld,1);const F=G.f,P=c.position,fy=Math.min(-.15,F.y);
  for(const a of [c.left,c.right])for(const e of [c.bottom,c.top]){const x=P.x+G.r.x*a+G.u.x*e,y=P.y+G.r.y*a+G.u.y*e,z=P.z+G.r.z*a+G.u.z*e;for(const h of [0,14]){const k=(h-y)/fy;add(x+F.x*k,h,z+F.z*k)}}}
function gl_fit(){const G=GLS,L=LCUR.v,sun=T.sun,cam=sun.shadow.camera,mz=sun.shadow.mapSize.x;gl_axes();
  G.dir.set(L.sun[0],L.sun[1],L.sun[2]).normalize();
  let re=!G.box||GL_.force||G.dir.distanceToSquared(G.z)>1e-7||G.up.distanceToSquared(G.yaw)>1e-5||G.size!==mz;
  if(re){G.z.copy(G.dir);G.yaw.copy(G.up);G.x.crossVectors(G.up,G.z).normalize();G.y.crossVectors(G.z,G.x)}
  gl_view();const b=G.b,B=G.box;/* on a flight the shadow map keeps one size, so nothing jumps while the camera zooms */G.fix=typeof CINE!=='undefined'&&CINE&&CINE.kind==='air'&&CINE.ph>=3?(CINE.ph>=5?2.1:CINE.ph===3?1.7:1)/(CAM.vz||1):0;if(!G.fix||CINE&&G.fp!==(CINE.ph>=5?CINE.ph===7?2:1:0)){G.fw=G.fh=0;G.fp=G.fix?(CINE.ph>=5?CINE.ph===7?2:1:0):-1}
  if(!re){const w=b[2]-b[0],h=b[3]-b[1];re=b[0]<B[0]||b[1]<B[1]||b[2]>B[2]||b[3]>B[3]||(!G.fix&&w<(B[2]-B[0])*.62&&h<(B[3]-B[1])*.62)}
  if(!re)return false;
  const q=v=>Math.pow(1.12,Math.ceil(Math.log(v*.5*1.14+1)/Math.log(1.12))),fx=Math.max(1,G.fix||1),hw=G.fix?(G.fw=Math.max(G.fw||0,Math.ceil((b[2]-b[0])*fx*.6/8)*8)):q(b[2]-b[0]),hh=G.fix?(G.fh=Math.max(G.fh||0,Math.ceil((b[3]-b[1])*fx*.6/8)*8)):q(b[3]-b[1]),tx=2*hw/mz,ty=2*hh/mz,cx=Math.round((b[0]+b[2])/2/tx)*tx,cy=Math.round((b[1]+b[3])/2/ty)*ty;
  G.box=[cx-hw,cy-hh,cx+hw,cy+hh];G.size=mz;const z1=G.z1+20+90/Math.max(.25,G.z.y),z0=G.z0-30,rg=z1-z0+2,tex=Math.max(tx,ty);
  G.pos.set(0,0,0).addScaledVector(G.x,cx).addScaledVector(G.y,cy).addScaledVector(G.z,z1+1);G.tg.copy(G.pos).addScaledVector(G.z,-50);
  cam.up.copy(G.up);cam.left=-hw;cam.right=hw;cam.top=hh;cam.bottom=-hh;cam.near=.5;cam.far=rg;cam.updateProjectionMatrix();sun.shadow.bias=-(.03+tex*.7)/rg;sun.shadow.normalBias=.012+tex*.5;
  /* instanced town parts: only cast when one of them can reach the box */
  G.inst.forEach(o=>{const a=o.instanceMatrix.array;let on=false;for(let k=12;k<a.length;k+=16){const x=a[k],y=a[k+1],z=a[k+2],p=x*G.x.x+y*G.x.y+z*G.x.z,s=x*G.y.x+y*G.y.y+z*G.y.z;if(p>G.box[0]-22&&p<G.box[2]+22&&s>G.box[1]-(o.userData.glH||50)&&s<G.box[3]+22){on=true;break}}o.castShadow=on});
  GL_.force=false;return true}
function gl_collect(){GLS.inst=[];T.sc.traverse(o=>{if(o.isInstancedMesh){if(o.userData.cs0===undefined)o.userData.cs0=o.castShadow;if(o.userData.cs0)GLS.inst.push(o)}})}
/* the fitted light box culls by itself, no switching of castShadow per frame */
shadowCull=function(){};
/* ---- automatic quality ---- */
const GLQ={lv:0,auto:!navigator.webdriver||/gq=1/.test(location.search),t:0,sum:0,n:0,good:0,wait:8,from:-1,ref:0,lock:0,upAt:-1e9,log:[],L:GL_.phone?[[2,1536],[1.6,1280],[1.3,1024],[1,1024]]:[[2,2048],[1.6,1536],[1.3,1024],[1,1024]]};
function gl_quality(i){GLQ.lv=i;const [p,s]=GLQ.L[i],pr=Math.min(p,devicePixelRatio||1),sh=T.sun.shadow;if(Math.abs(T.r.getPixelRatio()-pr)>.01)T.r.setPixelRatio(pr);
  if(sh.mapSize.x!==s){sh.mapSize.set(s,s);if(sh.map){sh.map.dispose();sh.map=null}GL_.force=true}}
function gl_auto(now){const Q=GLQ,dt=now-Q.t;Q.t=now;if(!Q.auto||GL_.cover||M||document.hidden||dt>1500||dt<=0){Q.sum=Q.n=0;return}
  if(dt>250&&!Q.hic){Q.hic=1;return}if(dt<=250)Q.hic=0;/* one long frame alone is a hiccup, not a slow phone */
  Q.sum+=dt;if(++Q.n<60&&Q.sum<1500)return;
  const a=Q.sum/Q.n;Q.sum=Q.n=0;const last=Q.L.length-1;
  if(Q.lock>now)return;if(!Q.t0)Q.t0=now;if(now-Q.t0<4000)return;/* the first seconds are loading */
  if(a>24){Q.good=0;
    if(Q.from>=0&&Q.lv-Q.from>=2&&a>Q.ref*.9&&a<45){gl_quality(Q.from);Q.from=-1;Q.lock=now+90000;return}/* fewer pixels did not help (browser cap or busy processor): keep the good picture */
    if(++Q.bad>=2&&Q.lv<last){if(Q.from<0){Q.from=Q.lv;Q.ref=a}if(now-Q.upAt<20000)Q.wait=Math.min(120,Q.wait*2);while(Q.lv<last&&Math.min(devicePixelRatio||1,Q.L[Q.lv+1][0])===Math.min(devicePixelRatio||1,Q.L[Q.lv][0])&&Q.L[Q.lv+1][1]===Q.L[Q.lv][1])Q.lv++;if(Q.lv<last)gl_quality(Q.lv+1);Q.bad=0}}
  else{Q.bad=0;Q.from=-1;if(a<18.5&&Q.lv>0&&++Q.good>=Q.wait){Q.good=0;Q.upAt=now;gl_quality(Q.lv-1)}else if(a>=18.5)Q.good=0}}
GLQ.bad=0;
/* ---- before every picture ---- */
const GLCOV=['cbx','tmx','trx','ddx','pmx','trrev','title'];let glCovEl=null;
function gl_covered(){if(!glCovEl||glCovEl.length<GLCOV.length)glCovEl=GLCOV.map(i=>document.getElementById(i)).filter(Boolean);for(const e of glCovEl)if(e.classList.contains('on')&&!e.classList.contains('hid')&&!e.classList.contains('out'))return true;return false}
function gl_pre(){const G=GL_,now=performance.now(),u=G.u,c=T.cam;G.n++;gl_auto(now);if(G.n%8===0)G.cover=gl_covered();c.updateMatrixWorld();
  /* under a tinted, blurred page and with a resting camera every third picture is enough */
  const e=c.matrixWorld.elements;let mv=0;for(let i=0;i<16;i++){mv+=Math.abs(e[i]-G.c0[i]);G.c0[i]=e[i]}const vz=c.isPerspectiveCamera?c.fov:c.top;if(Math.abs(vz-G.z0)>1e-3)mv=1;G.z0=vz;G.still=mv<.02?G.still+1:0;
  if(G.cover&&G.still>20&&LT>=1&&G.n%3)return false;
  u.t.value=(now/1000)%100000;
  if(G.dirty){G.dirty=false;gl_collect();gl_hookGround();gl_blobStatic();G.force=true}
  const P=c.isPerspectiveCamera;T.sky.visible=P||(CAM.el||.6155)<.3;let cx=CAM.tx,cz=CAM.tz,R=Math.max(40,130*(CAM.vz||1));
  if(P){const V=WZ&&WZ.v,D=V?Math.hypot(V.p[0]-V.l[0],V.p[1]-V.l[1],V.p[2]-V.l[2]):40;T.sky.position.set(c.position.x,0,c.position.z);u.fn.value=Math.max(150,D*1.1);u.ff.value=Math.max(690,D*4);if(V){cx=V.l[0];cz=V.l[2]}R=120}else{T.sky.position.set(0,0,0);u.fn.value=380;u.ff.value=900}
  T.sc.fog.near=u.fn.value;T.sc.fog.far=u.ff.value;gl_blobDyn(cx,cz,R);
  const fit=gl_fit(),sm=T.r.shadowMap;T.sun.position.copy(GLS.pos);T.sun.target.position.copy(GLS.tg);u.sd.value.copy(GLS.z);
  if(fit||G.n-(G.sn||0)>=(now-(G.st||0)<11?3:2)){sm.needsUpdate=true;G.sn=G.n}G.st=now;return true}
/* rebuilt buildings bring their own texture copies: give the old ones back to the GPU (a texture that is still used elsewhere is simply sent again) */
{const _c=clearDyn;clearDyn=function(){const keep=new Set(Object.values(T.X||{})),bin=new Set();T.dyn.traverse(o=>{if(!o.isMesh)return;[o.material,o.userData.occM].forEach(q=>(Array.isArray(q)?q:[q]).forEach(m=>{if(m)for(const t of [m.map,m.emissiveMap])if(t&&!keep.has(t))bin.add(t)}))});bin.forEach(t=>t.dispose());return _c.apply(this,arguments)}}
{const _i=initWorld;initWorld=function(){const t0=tree,c0=carMesh;tree=function(x,z,s){const n=T.sc.children.length,r=t0.apply(this,arguments);if(T.sc.children.length>n)GL_.trees.push([x,z,s||1]);return r};carMesh=function(){const g=c0.apply(this,arguments);g.userData.glN=GL_.n;GL_.cars.push(g);return g};
   const r=_i.apply(this,arguments);GL_.u.cloud.value=gl_noise();T.sky.material.dispose();T.sky.material=gl_sky();gl_blobInit();T.r.shadowMap.autoUpdate=false;gl_quality(0);
   const _r=T.r.render;T.r.render=function(sc,cam){if(sc===T.sc&&cam===T.cam&&!gl_pre())return;return _r.apply(this,arguments)};return r};
 const _b=buildDynamic;buildDynamic=function(){const r=_b.apply(this,arguments);GL_.dirty=true;return r};
 const _s=bakeStatic;bakeStatic=function(){const r=_s.apply(this,arguments);GL_.dirty=true;return r}}
