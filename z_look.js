/* ===== Picture finish: clay look, morning mist, sunset, rain, matchday crowd (z_look.js) ===== */
const LK_CLAY=.9;/* 1 = full clay as in the style lab */
const LK={ok:false,dead:false,auto:0,t:0,pre:0,phone:Math.min(innerWidth,innerHeight)<600,dn:'',life:null,sum:0,n:0,bad:0,last:0};
/* extra light fields: mi mist, mc its colour, bo bloom, th its threshold, gw sun glow in the corner, gc its colour, sa saturation, co contrast, ti tint, vg vignette, rn rain */
const LKN={mi:0,mc:'#fbe6d0',bo:0,th:.8,gw:0,gc:'#ffb45e',sa:1,co:1,ti:'#ffffff',vg:.06,rn:0};
for(const i in LIGHT)LIGHT[i]=Object.assign({},LIGHT[i],LKN);
const LKB={day0:Object.assign({},LIGHT[0]),
 mist:Object.assign({},LIGHT[0],{sun:[-74,21,30],sc:'#ffb765',si:2.5,hi:.5,hs:'#93a8ea',hg:'#a08250',top:'#7ea6da',bot:'#ffdcae',fog:'#ffd9a6',exp:.88,win:.25,cl:.12,cc:'#fff0da',ca:.6,sg:'#ffd98c',hl:'#a4a78f',bl:.5,bc:'#241f3a',mi:.72,bo:.14,th:.74,gw:.26,sa:1.02,co:1.03,ti:'#fffaf2',vg:.2}),
 sunset:Object.assign({},LIGHT[2],{sun:[70,17,-34],sc:'#ff7a3a',si:2.35,hi:.56,hs:'#8a7ff0',hg:'#7a4560',top:'#34418c',bot:'#ff9e6b',fog:'#f59a78',exp:.95,win:1,lamp:1,cl:.1,cc:'#ffb894',ca:.7,sg:'#ffb050',hl:'#77506c',bl:.45,bc:'#1a1238',mi:.2,mc:'#ff9f7c',bo:.36,th:.68,gw:.32,gc:'#ff7f4a',sa:1.05,co:1.03,ti:'#fff4ee',vg:.24}),
 rain:Object.assign({},LIGHT[2],{sun:[40,70,-30],sc:'#94abff',si:.55,hi:.62,hs:'#6a86e2',hg:'#36446c',top:'#0b1430',bot:'#23325c',fog:'#1c2949',exp:1.08,win:1.2,lamp:1,cl:0,cc:'#44527a',ca:.9,sg:'#5b6da8',hl:'#17213c',bl:.5,bc:'#02040c',bo:.5,th:.56,sa:.97,co:1.05,ti:'#eef2ff',vg:.34,rn:1})};
LIGHT[2]=LKB.sunset;Object.assign(LIGHT[3],{bo:.3,th:.62,vg:.2});
function lkMix(a,b,t){const o={};for(const k in b){const x=a[k],y=b[k];o[k]=k==='lamp'||k==='rn'?(t>.5?y:x):Array.isArray(y)?y.map((v,i)=>lerp(x[i],v,t)):typeof y==='number'?lerp(x,y,t):mixC(x,y,t)}return o}
/* today's weather: how misty the morning is, and whether the evening is wet */
function lkDay(){const k=S.week+'_'+S.day+(WZ?'w':'');if(LK.dn===k)return;LK.dn=k;const r=rng(S.week*131+S.day*17+5),a=r(),b=r();
  LK.mist=WZ?0:S.week===1&&S.day===0?.85:a<.35?0:.3+.7*(a-.35)/.65;let rain=false;try{rain=!WZ&&gdS().rain&&b<.6}catch(e){}LK.rain=rain;
  LIGHT[0]=LK.mist?lkMix(LKB.day0,LKB.mist,LK.mist):LKB.day0;LIGHT[2]=rain?LKB.rain:LKB.sunset}
{const _s=setLight;setLight=function(){lkDay();return _s.apply(this,arguments)}}
{const _a=applyLight;applyLight=function(L){const r=_a.apply(this,arguments),U=LK.U;if(!U)return r;const D=k=>L[k]===undefined?LKN[k]:L[k];
  LK.mi=D('mi');LK.bo=D('bo');LK.rn=D('rn');U.uTh.value=D('th');U.uGlow.value=D('gw');U.uSat.value=D('sa');U.uCon.value=D('co');U.uVig.value=D('vg');U.mC.value.set(D('mc'));U.glowC.value.set(D('gc'));U.tint.value.set(D('ti'));return r}}
/* ---- shaders: one full-screen pass; bloom adds two small ones, and only when the light asks for it ---- */
const LKV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LKF=`varying vec2 vUv;uniform sampler2D tC,tD,tN,tB,tA;uniform mat4 iVP,VP;uniform vec3 cF,cP,uZ,mC,glowC,tint;uniform vec2 res,uW;uniform float t,uPx,uMist,uClay,uBloom,uTh,uGlow,uSat,uCon,uVig;
float ns(vec2 p){return texture2D(tN,p).r;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
/* distance from the camera plane: x near, y far, z 1 for perspective */
float zd(float d){return uZ.z>.5?uZ.x*uZ.y/(uZ.y-(uZ.y-uZ.x)*d):uZ.x+(uZ.y-uZ.x)*d;}
float zAt(vec2 u){return zd(texture2D(tD,u).r);}
vec3 aa(vec2 u){vec2 q=1./res;vec3 m=texture2D(tC,u).rgb;float a=lum(texture2D(tC,u+q*vec2(-1,-1)).rgb),b=lum(texture2D(tC,u+q*vec2(1,-1)).rgb),c=lum(texture2D(tC,u+q*vec2(-1,1)).rgb),d=lum(texture2D(tC,u+q*vec2(1,1)).rgb),l=lum(m);
 float mn=min(l,min(min(a,b),min(c,d))),mx=max(l,max(max(a,b),max(c,d)));if(mx-mn<.06)return m;vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-6.,6.)*q;
 vec3 A=.5*(texture2D(tC,u-g*.166).rgb+texture2D(tC,u+g*.166).rgb),B=A*.5+.25*(texture2D(tC,u-g*.5).rgb+texture2D(tC,u+g*.5).rgb);float lb=lum(B);return lb<mn||lb>mx?A:B;}
void main(){vec2 uv=vUv;float d=texture2D(tD,uv).r;vec3 c=aa(uv);bool bg=d>.99999;
#ifdef WORLD
 vec3 w=vec3(0.);if(!bg){vec4 p=iVP*vec4(uv*2.-1.,d*2.-1.,1.);w=p.xyz/p.w;
#ifdef RAIN
  {float g0=smoothstep(1.05,1.6,c.g/(max(c.r,c.b)+.001));c=mix(c,vec3(lum(c))*vec3(.66,.88,.82),g0*.5);}
  if(w.y<.16){float gn=smoothstep(1.02,1.25,c.g/(max(c.r,c.b)+.001)),pn=ns(w.xz*.021)*.6+ns(w.xz*.063+.3)*.4,pu=smoothstep(.5,.56,pn)*(1.-gn*.82),wet=mix(.2,.78,pu)*(1.-gn*.72);
   vec2 cell=floor(w.xz*1.1),lc=fract(w.xz*1.1)-.5;float rh=h1(cell),ph=fract(t*(.7+rh*.6)+rh*7.),rr=length(lc-(vec2(h1(cell+3.),h1(cell+9.))-.5)*.4),rg=smoothstep(.05,.0,abs(rr-ph*.42))*(1.-ph);
   vec2 rp=(vec2(ns(w.xz*.35+t*.05),ns(w.xz*.35-t*.04+.5))-.5)*.16+rg*.12;vec3 V=normalize(uZ.z>.5?w-cP:cF),R=normalize(vec3(V.x+rp.x,-V.y,V.z+rp.y));vec3 rc=vec3(.05,.075,.15);float s=.3;
   if(wet>.12)for(int i=0;i<RAIN;i++){vec3 p=w+R*s;vec4 k=VP*vec4(p,1.);vec3 n=k.xyz/k.w*.5+.5;if(n.x<0.||n.x>1.||n.y<0.||n.y>1.)break;float sd=zAt(n.xy),pd=dot(p-cP,cF);if(sd<pd-.05&&sd>pd-2.8){rc=texture2D(tC,n.xy).rgb;break;}s*=RSTEP;}
   c=mix(c*(1.-.35*wet),rc*1.15,wet*.8)+rg*.10*(1.-gn*.6);}
#endif
  if(uMist>0.){float m=ns(w.xz*.008+vec2(t*.004,t*.0015))*.62+ns(w.xz*.024-vec2(t*.006,0.))*.38,k=uMist*exp(-max(w.y,0.)*.34)*smoothstep(.36,.68,m);k+=uMist*.16*exp(-max(w.y,0.)*.05)*smoothstep(-60.,50.,-(w.z+w.x)*.5);c=mix(c,mC,clamp(k,0.,.62));}}
#endif
 if(!bg&&uClay>0.){vec2 e=2./res;float ao=.25*(texture2D(tA,uv+e*vec2(-1.,-1.)).r+texture2D(tA,uv+e*vec2(1.,-1.)).r+texture2D(tA,uv+e*vec2(-1.,1.)).r+texture2D(tA,uv+e).r);
  float l=lum(c);vec3 k=mix(vec3(l),c,.86);k=pow(max(k,0.),vec3(.86));k=mix(k,smoothstep(vec3(0.),vec3(1.),k),.3);k*=mix(vec3(.42,.36,.46),vec3(1.05,1.02,.98),pow(ao,1.5));k+=(ns(uv*res/uPx*.021)-.5)*.045;c=mix(c,k,uClay);}
#ifdef BLOOM
 c+=max(texture2D(tB,uv).rgb-uTh,0.)*uBloom;
#endif
 c+=glowC*uGlow*pow(max(0.,1.-length((uv-vec2(.02,1.02))*vec2(1.,.75))),2.2);
#ifdef RAIN
 {vec2 q=uv*res/uPx;for(int i=0;i<3;i++){float f=float(i),s=1.+f*.5;vec2 p=q/s+vec2(q.y*.09/s,t*(980.-f*190.)/s);vec2 cl=floor(p/vec2(9.,130.));float r=h1(cl+f*17.),y=fract(p.y/130.),x=fract(p.x/9.);c+=vec3(.62,.72,1.)*step(.72,r)*smoothstep(.16,.0,abs(x-.5))*smoothstep(.0,.25,y)*smoothstep(.5,.25,y)*(.17-f*.04);}}
#endif
 float g=lum(c);c=mix(vec3(g),c,uSat);c=(c-.5)*uCon+.5;c*=tint;vec2 v=uv-.5;c*=1.-uVig*dot(v,v)*1.6;gl_FragColor=vec4(c+(h1(uv*res+fract(t))-.5)*.008,1.);}`;
/* soft corner shadows: half size, the 4x4 pattern of sample angles is averaged away when it is read */
const LKAO=`varying vec2 vUv;uniform sampler2D tD;uniform vec3 uZ;uniform vec2 res,uW;uniform float uPx;
float zd(float d){return uZ.z>.5?uZ.x*uZ.y/(uZ.y-(uZ.y-uZ.x)*d):uZ.x+(uZ.y-uZ.x)*d;}
float zAt(vec2 u){return zd(texture2D(tD,u).r);}
void main(){vec2 uv=vUv;float d=texture2D(tD,uv).r;if(d>.99999){gl_FragColor=vec4(.96);return;}
 vec2 m=mod(floor(gl_FragCoord.xy),4.);float an=(m.x+m.y*4.)/16.*3.1416,z=zd(d),ao=0.,q=(uZ.z>.5?z*uW.x:uW.x)/.087;vec2 o1=46.*uPx/res;
 for(int i=0;i<AON;i++){float r=(float(i)+.6)/float(AON),g=an+float(i)*2.4;vec2 o=vec2(cos(g),sin(g))*r*r*o1;float a=(z-zAt(uv+o))/q,b=(z-zAt(uv-o))/q;ao+=smoothstep(.1,.75,(a+b)*.5)*(1.-smoothstep(3.,6.5,max(a,b)));}
 gl_FragColor=vec4(.96-min(.8,1.15*ao/float(AON)));}`;
const LKBL='varying vec2 vUv;uniform sampler2D tC;uniform vec2 dir;void main(){vec3 c=texture2D(tC,vUv).rgb*.2;for(int i=1;i<5;i++){float f=float(i);float w=f<1.5?.16:f<2.5?.12:f<3.5?.08:.04;c+=w*(texture2D(tC,vUv+dir*f*1.5).rgb+texture2D(tC,vUv-dir*f*1.5).rgb);}gl_FragColor=vec4(c,1.);}';
const lkOn=()=>LK.ok&&!LK.dead&&!S.gfx&&!LK.auto;
function lkInit(){const r=T.r;try{if(!r.capabilities.isWebGL2&&!r.extensions.get('WEBGL_depth_texture'))return}catch(e){return}
  const q=new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2)),sc=new THREE.Scene(),cam=new THREE.Camera(),sz=new THREE.Vector2(),V=new THREE.Vector4();q.frustumCulled=false;sc.add(q);
  const U=LK.U={tC:{value:null},tD:{value:null},tN:GL_.u.cloud,tB:{value:null},tA:{value:null},iVP:{value:new THREE.Matrix4()},VP:{value:new THREE.Matrix4()},cF:{value:new THREE.Vector3()},cP:{value:new THREE.Vector3()},uZ:{value:new THREE.Vector3()},uW:{value:new THREE.Vector2()},res:{value:new THREE.Vector2()},dir:{value:new THREE.Vector2()},mC:{value:new THREE.Color()},glowC:{value:new THREE.Color()},tint:{value:new THREE.Color()}};
  for(const k of ['t','uMist','uBloom','uGlow','uVig'])U[k]={value:0};Object.assign(U,{uPx:{value:2},uTh:{value:.8},uSat:{value:1},uCon:{value:1},uClay:{value:LK_CLAY}});LK.mi=LK.bo=LK.rn=0;
  const mt=(f,d)=>new THREE.ShaderMaterial({vertexShader:LKV,fragmentShader:f,uniforms:U,defines:d||{},depthTest:false,depthWrite:false}),MM={},bl=mt(LKBL),aom=mt(LKAO,{AON:LK.phone?5:7});
  const fin=(w,b,n)=>{const k=(w?1:0)+(b?2:0)+(n?4:0);if(!MM[k]){const d={};if(w||n)d.WORLD=1;if(b)d.BLOOM=1;if(n){d.RAIN=LK.phone?8:14;d.RSTEP=LK.phone?'1.75':'1.36'}MM[k]=mt(LKF,d)}return MM[k]};
  let A=null,C,D,E;const rt=()=>{const x=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false});x.texture.encoding=THREE.sRGBEncoding;x.texture.generateMipmaps=false;return x};
  const make=()=>{A=rt();A.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);C=rt();D=rt();E=rt();E.texture.encoding=THREE.LinearEncoding;C.depthBuffer=D.depthBuffer=E.depthBuffer=false;U.tD.value=A.depthTexture};
  LK.free=()=>{if(!A)return;[A,C,D,E].forEach(x=>x.dispose());A.depthTexture.dispose();A=null};
  const R0=r.render,_g=gl_pre;gl_pre=function(){return LK.pre?true:_g.apply(this,arguments)};
  const pass=(m,src,dst)=>{q.material=m;U.tC.value=src;r.setRenderTarget(dst);R0.call(r,sc,cam)};
  r.render=function(s,c){if(s!==T.sc||c!==T.cam||!lkOn()||r.getRenderTarget())return R0.apply(r,arguments);
    if(!gl_pre())return;LK.pre=1;
    try{lkSlow();if(!lkOn())return R0.call(r,s,c);if(!A)make();r.getDrawingBufferSize(sz);if(sz.x<8||sz.y<8)return R0.call(r,s,c);
      if(A.width!==sz.x||A.height!==sz.y){A.setSize(sz.x,sz.y);C.setSize(sz.x>>2,sz.y>>2);D.setSize(sz.x>>2,sz.y>>2);E.setSize(sz.x>>1,sz.y>>1);LK.chk=0}
      r.setRenderTarget(A);if(!LK.chk){LK.chk=1;const gl=r.getContext();if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){LK.dead=true;r.setRenderTarget(null);LK.free();return R0.call(r,s,c)}}
      R0.call(r,s,c);const P=c.isPerspectiveCamera,H=T.H||844,el=CAM.el||.6155,top=clamp((el-.7)/.22,0,1);
      U.VP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);U.iVP.value.copy(U.VP.value).invert();c.getWorldDirection(U.cF.value);U.cP.value.copy(c.position);U.res.value.copy(sz);U.uPx.value=r.getPixelRatio();U.t.value=(performance.now()/1000)%3600;
      U.uZ.value.set(c.near,c.far,P?1:0);U.uW.value.x=P?2*Math.tan(c.fov*Math.PI/360)/H:(c.top-c.bottom)/c.zoom/H;
      const mist=WZ||P?0:LK.mi*(1-top),bloom=LK.bo>.03,rain=LK.rn>.5&&!WZ;U.uMist.value=mist;U.uBloom.value=LK.bo;
      if(bloom){U.dir.value.set(4/sz.x,0);pass(bl,A.texture,C);U.dir.value.set(0,4/sz.y);pass(bl,C.texture,D)}
      U.tA.value=null;pass(aom,null,E);U.tA.value=E.texture;U.tB.value=bloom?D.texture:null;pass(fin(mist>.01,bloom,rain),A.texture,null);U.tB.value=U.tC.value=null}
    catch(e){console.warn(e);LK.dead=true;r.setRenderTarget(null)}finally{LK.pre=0}};
  LK.ok=true}
/* last resort on slow phones: the smallest picture size is still slow, so drop the finish for this session */
function lkSlow(){const Q=GLQ,now=performance.now(),dt=now-LK.last;LK.last=now;if(!Q.auto||GL_.cover||PAUSE||document.hidden||dt>600||Q.lv<Q.L.length-1){LK.sum=LK.n=LK.bad=0;return}
  LK.sum+=dt;if(++LK.n<50)return;const a=LK.sum/LK.n;LK.sum=LK.n=0;if(a<30){LK.bad=0;return}if(++LK.bad>=3){LK.auto=1;LK.free();toast('Simple graphics on, for a smoother game')}}
{const _i=initWorld;initWorld=function(){const r=_i.apply(this,arguments);try{lkInit()}catch(e){console.warn(e);LK.dead=true}return r}}
/* ---- menu switch ---- */
{const _m=renderMenu;renderMenu=function(){const r=_m.apply(this,arguments),a=document.querySelector('#drawer [data-cheat="menu"]');if(!a)return r;const on=!!(S.gfx||LK.auto),b=document.createElement('button');b.dataset.gfx='1';b.setAttribute('aria-pressed',on);b.style.cssText=a.style.cssText;b.style.marginTop='0';
  b.innerHTML=`<span style="flex:1"><b style="display:block;font:700 16px Barlow">Simple graphics</b><small style="display:block;font:500 13px Barlow;color:rgba(255,255,255,.6)">${on?'On · faster, saves battery':'Off · clay look, mist and glow'}</small></span><span style="flex:none;width:44px;height:26px;border-radius:13px;background:${on?'#21d07a':'rgba(255,255,255,.18)'};position:relative"><i style="position:absolute;top:3px;left:${on?21:3}px;width:20px;height:20px;border-radius:50%;background:#fff"></i></span>`;a.after(b);return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gfx]');if(!b)return;e.stopPropagation();const on=!!(S.gfx||LK.auto);S.gfx=on?0:1;LK.auto=0;LK.bad=0;if(S.gfx&&LK.free)LK.free();save();renderMenu();toast(S.gfx?'Simple graphics on':'Full graphics on')},true);

/* ---- matchday: fans walk from the clubhouse to the team bus, with flags, smoke, confetti and bunting ---- */
const LKP=[[-36,-9],[-36,30],[0,30],[0,36.5]];
function lkFree(){const L=LK.life;if(!L)return;LK.life=null;T.sc.remove(L.G);L.f.forEach(f=>gcFree(f.c));L.own.forEach(x=>x.dispose())}
function lkBuild(){lkFree();const G=new THREE.Group(),own=[],tm={value:0},f=[],cc=[CC[0],CC[1]],keep=x=>{own.push(x);return x};G.name='matchday';
  const N=clamp(Math.round(8+(S.fans||50)/4.5),8,LK.phone?24:30);
  for(let i=0;i<N;i++){const k=fanLook(i+40);if(i%2)Object.assign(k,{shirt:i%4===1?cc[0]:'#e9ecef',stripe:i%4===1?cc[1]:cc[0]});const c=makeChar(k);c.G.traverse(m=>{m.userData.noBake=1});G.add(c.G);
    const left=i%2,n=i>>1;f.push({c,i,o:i*1.9+(i*7%3)*.5,l:((i*13)%5-2)*.5,s:1+((i*7)%5)*.025,j:(i*37%10)/10,spot:left?[-8.5-(n%5)*1.35,39.2+(Math.floor(n/5)%3)*1.25]:[8.6+(n%6)*1.4,39.2+(Math.floor(n/6)%3)*1.25]})}
  const fg=keep(new THREE.PlaneBufferGeometry(2.6,1.7,10,1));fg.translate(1.3,0,0);const fm=keep(new THREE.MeshLambertMaterial({map:T.flagTx||null,side:THREE.DoubleSide})),pg=keep(new THREE.CylinderGeometry(.03,.03,2.9,5)),pm=keep(LM('#e8e2d0'));
  fm.onBeforeCompile=s=>{s.uniforms.uLT=tm;s.vertexShader='uniform float uLT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(uLT*7.+position.x*2.6+modelMatrix[3].x*3.)*.24*position.x/1.6;transformed.y+=sin(uLT*4.+position.x)*.07*position.x;')};
  f.forEach((q,i)=>{if(i%4!==1)return;const h=new THREE.Group(),p=new THREE.Mesh(pg,pm),m=new THREE.Mesh(fg,fm);p.position.y=1.5;m.position.y=2.1;m.castShadow=true;h.add(p,m);h.position.set(.36,1.05,.18);q.c.G.add(h);q.flag=h});
  const add=(g,m,ro)=>{const x=new THREE.Mesh(keep(g),keep(m));x.frustumCulled=false;x.userData.noBake=1;x.raycast=()=>{};if(ro)x.renderOrder=ro;G.add(x);return x};
  {const n=LK.phone?260:420,g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneBufferGeometry(.17,.27)),a=new Float32Array(n*4),c=new Float32Array(n*3),r=rng(3),cs=[cc[0],cc[1],'#ffc43a',cc[0],'#ffffff'].map(x=>new THREE.Color(x));g.instanceCount=n;for(let i=0;i<n;i++){a[i*4]=-17+r()*36;a[i*4+1]=r()*13;a[i*4+2]=33+r()*18;a[i*4+3]=r();cs[i%5].toArray(c,i*3)}g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('aC',new THREE.InstancedBufferAttribute(c,3));
   add(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:tm},vertexShader:'attribute vec4 aI;attribute vec3 aC;varying vec3 vC;uniform float uT;void main(){float a=aI.w*6.28+uT*(2.+aI.w*4.);vec3 p=position;p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;p.xz=mat2(cos(a*.6),-sin(a*.6),sin(a*.6),cos(a*.6))*p.xz;float y=mod(aI.y-uT*(1.1+aI.w*.7),13.);vec3 o=vec3(aI.x+sin(uT*.9+aI.w*20.)*.9,y+.1,aI.z+cos(uT*.7+aI.w*11.)*.7);vC=aC*(.72+.4*abs(sin(a)));gl_Position=projectionMatrix*viewMatrix*vec4(o+p,1.);}',fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'}))}
  {const n=72,g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneBufferGeometry(1,1)),a=new Float32Array(n*4),r=rng(8),E=[[-15.6,38.4],[18.4,38.4],[-39,16]];g.instanceCount=n;for(let i=0;i<n;i++){a[i*4]=E[i%3][0];a[i*4+1]=E[i%3][1];a[i*4+2]=Math.floor(i/3)/(n/3);a[i*4+3]=r()*.98+(i%2?1:0)}g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));
   /* very dark club colours would look like a fire: same hue, brighter */const sm=x=>{const c=new THREE.Color(x),m=Math.max(c.r,c.g,c.b);if(m<.04)c.setRGB(.45,.47,.52);else if(m<.8)c.multiplyScalar(.8/m);return c};
   add(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:tm,a:{value:sm(cc[0])},b:{value:sm(cc[1])}},vertexShader:'attribute vec4 aI;varying vec2 vU;varying float vA,vS;uniform float uT;void main(){float k=fract(aI.z+uT*.13),h=fract(aI.w);vU=uv;vS=step(1.,aI.w);vA=smoothstep(0.,.08,k)*(1.-k)*(1.-k);vec3 o=vec3(aI.x+k*k*6.+sin(h*40.+k*5.)*(.2+k*1.6),1.+k*7.,aI.y-k*3.+cos(h*30.+k*4.)*(.2+k*1.4));vec4 v=viewMatrix*vec4(o,1.);v.xy+=position.xy*(.7+k*4.6);gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec2 vU;varying float vA,vS;uniform vec3 a,b;void main(){float d=1.-smoothstep(.1,.5,length(vU-.5));vec3 c=mix(a,b,vS);gl_FragColor=vec4(mix(c,vec3(1.),.16+.25*(vU.y-.3)),d*vA*.55);}'}),5)}
  {const pos=[],col=[],cs=[cc[0],cc[1],'#ffc43a',cc[0]].map(x=>new THREE.Color(x)),Q=[[-38.6,24,-33.4,24],[-38.6,8,-33.4,8],[-38.6,24,-38.6,8],[-2.7,34,2.7,34],[-2.7,40.4,2.7,40.4],[-2.7,34,-2.7,40.4],[2.7,34,2.7,40.4]],pp=new Set(),pq=[];Q.forEach(([a,b,c,d],q)=>{const n=Math.round(Math.hypot(c-a,d-b)*1.7),s=k=>4.7-Math.sin(k*Math.PI)*.7;for(let i=0;i<n;i++){const u=i/n,g=(i+.8)/n,x=k=>a+(c-a)*k,z=k=>b+(d-b)*k,m=(u+g)/2;pos.push(x(u),s(u),z(u),x(g),s(g),z(g),x(m),s(m)-.62,z(m));for(let j=0;j<3;j++)cs[(i+q)%4].toArray(col,col.length)}
     for(const [x,z] of [[a,b],[c,d]]){const k=x+'_'+z;if(!pp.has(k)){pp.add(k);pq.push([x,z])}}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uLT=tm;s.vertexShader='uniform float uLT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.xz+=sin(uLT*3.4+position.x*1.3+position.z*1.7)*.11*(5.-position.y);')};add(g,m);
   const po=new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(.06,.06,4.8,6).translate(0,2.4,0)),keep(LM('#f1ede2')),pq.length),mx=new THREE.Matrix4();pq.forEach(([x,z],i)=>po.setMatrixAt(i,mx.makeTranslation(x,0,z)));po.castShadow=true;po.userData.cs0=false;po.frustumCulled=false;po.raycast=()=>{};G.add(po)}
  const sg=[];let len=0;for(let i=1;i<LKP.length;i++){const l=Math.hypot(LKP[i][0]-LKP[i-1][0],LKP[i][1]-LKP[i-1][1]);sg.push([len,l]);len+=l}
  LK.life={G,f,tm,own,sg,len,cc:CC.join(),t:16};T.sc.add(G)}
function lkMarch(L,t,dt){for(const f of L.f){const g=f.c.G,v=2.05*f.s,D=t*v-f.o;let x,z,an,go=1;if(D<0){g.visible=false;continue}g.visible=true;
    if(D<L.len){let i=0;while(i<L.sg.length-1&&D>L.sg[i][0]+L.sg[i][1])i++;const a=LKP[i],b=LKP[i+1],l=L.sg[i][1],u=(D-L.sg[i][0])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;x=a[0]+(b[0]-a[0])*u-dz*f.l;z=a[1]+(b[1]-a[1])*u+dx*f.l;an=Math.atan2(dx,dz)}
    else{const a=LKP[LKP.length-1],b=f.spot,sx=a[0]-f.l,dx=b[0]-sx,dz=b[1]-a[1],l=Math.hypot(dx,dz),u=Math.min(1,(D-L.len)/l);x=sx+dx*u;z=a[1]+dz*u;an=u<1?Math.atan2(dx,dz):Math.atan2(-3-x,52-z);go=u<1?1:0}
    if(f.x===undefined){f.x=x;f.z=z;f.an=an}const k=Math.min(1,dt*7);f.x+=(x-f.x)*k;f.z+=(z-f.z)*k;let da=an-f.an;da=Math.atan2(Math.sin(da),Math.cos(da));f.an+=da*k;
    const w=go?Math.sin(t*7.4*f.s+f.o*2):0,jp=Math.sin(t*.9+f.j*40)>(go?.6:-.1)?Math.abs(Math.sin(t*7+f.j*9)):0,c=f.c;g.position.set(f.x,jp*.28+Math.abs(w)*.04,f.z);g.rotation.y=f.an;
    c.L.rotation.x=w*.55;c.R.rotation.x=-w*.55;c.A1.rotation.x=jp?-2.7+Math.sin(t*8+f.o)*.25:-w*.5;c.A2.rotation.x=f.flag?-1.25:jp?-2.7-Math.sin(t*8+f.o)*.25:w*.5;if(f.flag){f.flag.rotation.z=Math.sin(t*2.3+f.j*8)*.26-.05;f.flag.rotation.x=.12}}}
/* a small flock circles over the grounds by day */
function lkBirds(){const n=11,g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*3),r=rng(6);g.instanceCount=n;g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,0,0,-.35,1,.0,-.1,0,0,.35,0,0,-.35,-1,.0,-.1],3));for(let i=0;i<n;i++){a[i*3]=(r()-.5)*9;a[i*3+1]=r()*3;a[i*3+2]=r()}g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:LK.bt={value:0}},vertexShader:'attribute vec3 aI;uniform float uT;void main(){float a=uT*.26+aI.z*.5;vec3 p=position*.5;p.y+=abs(p.x)*sin(uT*11.+aI.z*20.)*.7;float y=-a;p.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*p.xz;vec3 o=vec3(-30.+cos(a)*(30.+aI.x),18.+aI.y,2.+sin(a)*(22.+aI.x));gl_Position=projectionMatrix*viewMatrix*vec4(o+p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.13,.15,.2,1.);}'}));m.frustumCulled=false;m.userData.noBake=1;m.raycast=()=>{};T.sc.add(m);LK.birds=m}
{const _l=lifeTick;lifeTick=function(dt){const r=_l.apply(this,arguments);if(!LIFE.ok||WZ)return r;try{
  if(!LK.birds)lkBirds();LK.birds.visible=!!LCUR.v&&!LCUR.v.lamp;LK.bt.value=(LK.bt.value+Math.min(dt,.05))%1000;
  const on=!M&&(S.day===5&&!S.played&&!flGone()||flNow());if(on&&(!LK.life||LK.life.cc!==CC.join()))lkBuild();else if(!on&&LK.life)lkFree();
  const L=LK.life;if(L){const d=Math.min(dt,.06);L.t+=d;L.tm.value=L.t;lkMarch(L,L.t,d)}}catch(e){console.warn(e)}return r}}
