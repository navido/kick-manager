/* ===== Graphics: nature. Ground, paths, car park surface, pitches, trees, hedges, plants. Prefix gn_ =====
   The ground is ONE plane. Paths, car park and the building plot are drawn in its shader from a small signed distance map
   (512 px, 0.5 m per pixel), so there are no overlapping path meshes. All trees, bushes and hedges are merged per map cell and share one material. */
const gn_lin=h=>new THREE.Color(h).convertSRGBToLinear();
const gn_v3=h=>{const c=gn_lin(h);return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const gn_U={t:{value:0},n:{value:null},s:{value:null}};
const GN={X0:-110,Z0:-112,SZ:256,N:512,stat:[],dyn:[],bases:[],trees:[],sd:null,tuft:null,pm:{}};
const GN_FX=[-30.25,-29.25,46.25,25.25];// training pitch fence
const GN_RD=`#if __VERSION__>=300
#define gnFw(x) fwidth(x)
#else
#define gnFw(x) .06
#endif
`;
/* Add a shader hook without losing an earlier one. A clone (faded buildings) keeps the hook. */
function gn_hook(mat,key,fn){const p=mat.onBeforeCompile,pk=mat.customProgramCacheKey?mat.customProgramCacheKey.call(mat):'',own=Object.prototype.hasOwnProperty.call(mat,'onBeforeCompile');
  mat.onBeforeCompile=function(s,r){if(own&&p)p.call(this,s,r);fn(s,r)};mat.customProgramCacheKey=()=>pk+'|gn_'+key;
  const pc=mat.clone;mat.clone=function(){const c=pc.call(this);c.onBeforeCompile=this.onBeforeCompile;c.customProgramCacheKey=this.customProgramCacheKey;return c};mat.needsUpdate=true;return mat}

/* ---------- Noise: R broad, G broad 2, B medium, A grain ---------- */
function gn_noiseTex(){const N=256,d=new Uint8Array(N*N*4),r=rng(17);
  const lay=(cells)=>{const L=cells.map(n=>{const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();return [n,g]});const o=new Float32Array(N*N);let lo=9,hi=-9;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=1;for(const [n,g] of L){const fx=x/N*n,fy=y/N*n,i=fx|0,j=fy|0;let u=fx-i,w=fy-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const i1=(i+1)%n,j1=(j+1)%n;
        v+=a*((g[j*n+i]*(1-u)+g[j*n+i1]*u)*(1-w)+(g[j1*n+i]*(1-u)+g[j1*n+i1]*u)*w);a*=.5}o[y*N+x]=v;if(v<lo)lo=v;if(v>hi)hi=v}
    for(let i=0;i<o.length;i++)o[i]=(o[i]-lo)/(hi-lo);return o};
  const A=lay([4,9,19]),B=lay([5,11,23]),C=lay([13,27,52]);
  for(let i=0;i<N*N;i++){d[i*4]=A[i]*255;d[i*4+1]=B[i]*255;d[i*4+2]=C[i]*255;d[i*4+3]=r()*255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

/* ---------- Distance map: R path, G asphalt, B earth plot, A tall grass at fences, trees, hedge ---------- */
const gn_box=(x,z,b,r)=>{const cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,qx=Math.abs(x-cx)-(b[2]-b[0])/2+r,qz=Math.abs(z-cz)-(b[3]-b[1])/2+r;return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r};
function gn_field(){const {X0,Z0,SZ,N}=GN,q=SZ/N;let F=GN.sd;
  if(!F){F=GN.sd={P:new Float32Array(N*N),Q:new Float32Array(N*N),E:new Float32Array(N*N),W:new Float32Array(N*N),A:new Float32Array(N*N),d:new Uint8Array(N*N*4)};
    F.tex=new THREE.DataTexture(F.d,N,N,THREE.RGBAFormat);F.tex.magFilter=F.tex.minFilter=THREE.LinearFilter;gn_U.s.value=F.tex}
  const {P,Q,E,W,A,d}=F;P.fill(9);Q.fill(9);E.fill(9);W.fill(0);
  const over=(b,m,fn)=>{const i0=Math.max(0,Math.floor((b[0]-m-X0)/q)),i1=Math.min(N-1,Math.ceil((b[2]+m-X0)/q)),j0=Math.max(0,Math.floor((b[1]-m-Z0)/q)),j1=Math.min(N-1,Math.ceil((b[3]+m-Z0)/q));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fn(X0+(i+.5)*q,Z0+(j+.5)*q,j*N+i)};
  const sm=(a,b,k)=>{if(k<.05)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
  // paths: capsules. Fillets only where the directions differ, so parallel pieces do not swell.
  [...GN.stat,...GN.dyn].forEach(([x1,z1,x2,z2,w])=>{const dx=x2-x1,dz=z2-z1,L=dx*dx+dz*dz||1,an=Math.atan2(dz,dx);
    over([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)],w/2+4.2,(x,z,i)=>{const t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L)),v=Math.hypot(x-x1-dx*t,z-z1-dz*t)-w/2,o=P[i];
      P[i]=o>8?v:sm(o,v,3*Math.abs(Math.sin(an-A[i])));if(v<o)A[i]=an})});
  // nothing inside the training fence
  over(GN_FX,0,(x,z,i)=>{const n=-gn_box(x,z,GN_FX,0);if(n>P[i])P[i]=n});
  // car park, drive, stub of the link road (hidden below the road, keeps the kerb open)
  [[-19,41,39,63,1.6],[26,58,34,143,.1],[29,106,112,114,.1]].forEach(b=>over(b,4.5,(x,z,i)=>{const v=gn_box(x,z,b,b[4]);Q[i]=Q[i]>8?v:sm(Q[i],v,3)}));
  if(!(S.up&&S.up.jugend))over([63,-4,89,32],4.5,(x,z,i)=>{E[i]=gn_box(x,z,[63,-4,89,32],3)});
  const wv=(i,v)=>{if(v>W[i])W[i]=v};
  GN.bases.forEach(([x0,z0,r])=>over([x0,z0,x0,z0],r+1.6,(x,z,i)=>wv(i,Math.max(0,Math.min(1,1-(Math.hypot(x-x0,z-z0)-r)/1.5)))));
  over(GN_FX,2,(x,z,i)=>wv(i,Math.max(0,.75-Math.abs(gn_box(x,z,GN_FX,0))/.9)));
  over([-30,-31.2,44.5,-31.2],2.6,(x,z,i)=>wv(i,Math.max(0,1-Math.max(0,Math.abs(z+31.2)-.9)/1.2)));
  const e=v=>v<=-4?0:v>=4?255:Math.round((v+4)*31.875);
  for(let i=0;i<N*N;i++){d[i*4]=e(P[i]);d[i*4+1]=e(Q[i]);d[i*4+2]=e(E[i]);d[i*4+3]=W[i]*255}
  F.tex.needsUpdate=true}
function gn_at(k,x,z){const i=Math.floor((x-GN.X0)/GN.SZ*GN.N),j=Math.floor((z-GN.Z0)/GN.SZ*GN.N);return i<0||j<0||i>=GN.N||j>=GN.N?9:GN.sd[k][j*GN.N+i]}

/* Paths report to the map instead of making planes */
path=function(x1,z1,x2,z2,w){if(x1===46&&x2===46){x1=x2=47.75}GN.stat.push([x1,z1,x2,z2,w])};
{const _s=seg,_j=joint;
  seg=function(par,x1,z1,x2,z2,w,y){if(!par||par.name!=='paths')return _s.apply(this,arguments);if(Math.hypot(x2-x1,z2-z1)<.05)return;if(x1===46&&x2===46){x1=x2=47.75}GN.dyn.push([x1,z1,x2,z2,w])};
  joint=function(par){if(!par||par.name!=='paths')return _j.apply(this,arguments)};
  const _b=buildPaths;buildPaths=function(){GN.dyn=[];const r=_b.apply(this,arguments);try{if(gn_U.s.value){gn_field();gn_tufts()}}catch(e){console.warn(e)}return r}}

/* ---------- Ground shader ---------- */
function gn_groundMat(m){return gn_hook(m,'ground',s=>{s.uniforms.gnN=gn_U.n;s.uniforms.gnS=gn_U.s;
  s.vertexShader='varying vec2 vGn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGn=vec2(position.x,-position.y);');
  s.fragmentShader=GN_RD+`varying vec2 vGn;uniform sampler2D gnN;uniform sampler2D gnS;
float gnBx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
`+s.fragmentShader.replace('#include <map_fragment>',`float gnIn=gnBx(vGn,vec2(8.,-2.),vec2(33.,22.),0.);
if(gnIn<0.){diffuseColor.rgb*=${gn_v3('#4a9a50')};}else{
#include <map_fragment>
vec2 P=vGn;float det=diffuseColor.g/${gn_lin('#5f9a48').g.toFixed(4)};
vec4 a=texture2D(gnN,P/260.),b=texture2D(gnN,P.yx/83.+.37),n=texture2D(gnN,P/13.);float px=gnFw(P.x)+gnFw(P.y);
float ed=(n.b-.5)*.42+(b.b-.5)*.3;
vec4 f=vec4(1.,1.,1.,0.);if(P.x>-109.&&P.x<145.&&P.y>-111.&&P.y<143.)f=texture2D(gnS,(P-vec2(${GN.X0}.,${GN.Z0}.))/${GN.SZ}.);
vec3 d=f.rgb*8.-4.;
float club=1.-smoothstep(12.,70.,gnBx(P,vec2(2.,8.),vec2(62.,40.),20.));
vec3 g=mix(${gn_v3('#4f8f40')},${gn_v3('#6ea84c')},smoothstep(.2,.8,a.r*.6+b.g*.4));
float md=smoothstep(.5,.72,a.g*.7+b.r*.3)*(1.-club*.75);
g=mix(g,${gn_v3('#94a855')},md*.62);
g=mix(g,${gn_v3('#3f7d3a')},smoothstep(.55,.85,b.b*.45+a.b*.55)*.45);
g*=mix(1.,.86+.28*n.b,.35+.5*(1.-club)+md*.3);
g=mix(g,${gn_v3('#4d9e4d')},(1.-smoothstep(1.5,6.5,gnIn))*.75);
g=mix(g,${gn_v3('#3d7a35')},clamp(f.a*1.1+(n.b-.5)*f.a,0.,1.)*.75);
g*=mix(1.,det,.9)*(.95+.1*n.a);
float aa=max(px*.5,.05);
vec3 rim=mix(g,${gn_v3('#417a36')},.6);
if(d.z<1.5){float e=d.z+ed*1.3;g=mix(g,rim,1.-smoothstep(.1,.9,e));
  vec3 s=mix(${gn_v3('#7d5f3e')},${gn_v3('#a07e54')},n.b*.55+b.r*.45)*(.9+.2*n.a);s*=1.-.13*smoothstep(.25,.9,sin(P.x*4.2+(b.b-.5)*2.)*.5+.5)*(1.-smoothstep(.25,.6,px));
  s*=mix(.74,1.,smoothstep(.0,.7,-e));g=mix(g,s,1.-smoothstep(-aa,aa,e));}
if(d.x<1.6){float e=d.x+ed*.8;g=mix(g,rim,1.-smoothstep(.05,.75,e));
  vec3 s=mix(${gn_v3('#bda98a')},${gn_v3('#d6c6a4')},n.b*.5+b.b*.5);s*=.84+.32*n.a;s*=mix(.72,1.,smoothstep(.02,.4,-e));s*=1.+.07*smoothstep(.5,1.4,-e);
  g=mix(g,s,1.-smoothstep(-aa,aa,e));}
float q=d.y,pv=9.;if(P.x>150.){q=gnBx(P,vec2(${STX-96}.,${STZ}.),vec2(35.,20.),2.);pv=gnBx(P,vec2(${STX}.,${STZ+66}.),vec2(88.,15.),2.);}
vec3 kerb=${gn_v3('#b9b4a8')}*(.92+.16*n.a);
if(pv<1.5){g=mix(g,rim,1.-smoothstep(.3,1.,pv+ed*.6));g=mix(g,kerb,1.-smoothstep(.3-aa,.3+aa,pv));
  vec2 t=abs(fract(P/2.4)-.5)*2.4;float j=1.-smoothstep(.04,.04+aa,1.2-max(t.x,t.y));vec2 c=floor(P/2.4);
  vec3 s=mix(${gn_v3('#aaa395')},${gn_v3('#beb7a8')},fract(sin(dot(c,vec2(12.9,78.2)))*437.5)*.6+b.b*.4);
  g=mix(g,s*(1.-j*.22*(1.-smoothstep(.3,.9,px))),1.-smoothstep(-aa,aa,pv));}
if(q<1.5){float op=smoothstep(-.1,.25,d.x);
  g=mix(g,rim,(1.-smoothstep(.35,1.,q+ed*.5))*op);
  g=mix(g,kerb,(1.-smoothstep(.34-aa,.34+aa,q))*mix(.25,1.,op));g=mix(g,kerb*.55,(1.-smoothstep(.02,.1+aa,abs(q-.02)))*mix(.2,1.,op));
  vec3 s=mix(${gn_v3('#45494d')},${gn_v3('#54585b')},b.b*.6+n.b*.4)*(.88+.24*n.a);s*=mix(.8,1.,smoothstep(0.,1.2,-q));
  g=mix(g,s,1.-smoothstep(-aa,aa,q));}
diffuseColor.rgb=g;}`)})}

/* ---------- Pitches: soft edge, tonal variation, crisp lines ---------- */
function gn_pitchMat(m,kind){m.transparent=true;const w=kind==='y'?'vec2(26.,36.)':'vec2(70.,47.85)';
  const lines=kind==='y'?`vec2 p=abs(gp-c).yx;float d=abs(gnR(p,vec2(17.,12.)));d=min(d,p.y<12.?p.x:9.);d=min(d,abs(length(p)-3.6));d=min(d,abs(gnR(p-vec2(14.,0.),vec2(3.,6.))));d=min(d,length(p)-.12);`
    :`vec2 p=abs(gp-c);float d=abs(gnR(p,vec2(32.,21.)));d=min(d,p.y<21.?p.x:9.);d=min(d,abs(length(p)-6.));d=min(d,abs(gnR(p-vec2(26.5,0.),vec2(5.5,10.))));d=min(d,abs(gnR(p-vec2(30.,0.),vec2(2.,4.))));d=min(d,min(length(p),length(p-vec2(24.,0.)))-.12);`;
  return gn_hook(m,'pitch'+kind,s=>{s.uniforms.gnN=gn_U.n;s.fragmentShader=GN_RD+`uniform sampler2D gnN;
float gnR(vec2 p,vec2 h){vec2 q=abs(p)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec2 gD=${w};vec2 gp=vUv*gD,c=gD*.5;vec4 n=texture2D(gnN,gp/11.),b=texture2D(gnN,gp/64.+.21);
float e=min(min(gp.x,gD.x-gp.x),min(gp.y,gD.y-gp.y));
diffuseColor.rgb*=(.9+.2*b.r)*(.95+.1*n.b);
{${lines}
float aa=(gnFw(gp.x)+gnFw(gp.y))*.5,cl=1.-smoothstep(.1,.22,aa);
diffuseColor.rgb*=1.-.3*cl*(1.-smoothstep(.07,.2,d));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.88,.84),(1.-smoothstep(.075-aa*.6,.075+aa*.6+.004,d))*.95*clamp(.15/(aa+.001),.35,1.));}
diffuseColor.a*=${kind==='y'?'smoothstep(.05,.8,e+(n.b-.5)*.3)':'smoothstep(.1,2.1,e+(n.b-.5)*.7)'};`)})}
gdNoise=function(w,h){if(GD.noise&&GD.noise.width===w)return GD.noise;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),r=rng(9);
  const n=Math.round(w*h/70);for(let i=0;i<n;i++){const l=r()<.5;x.fillStyle=l?`rgba(235,255,190,${.03+r()*.07})`:`rgba(8,50,16,${.03+r()*.09})`;x.fillRect(r()*w,r()*h,1.3,3+r()*6)}return GD.noise=c};
function gn_youthMat(){if(GN.pm.y)return GN.pm.y;const t=cvTex(512,700,(g,w,h)=>{for(let i=0;i<9;i++){g.fillStyle=i%2?'#3f9148':'#54ab59';g.fillRect(0,i*h/9,w,h/9+1)}const r=rng(8);for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'rgba(230,255,190,.07)':'rgba(8,50,16,.08)';g.fillRect(r()*w,r()*h,3+r()*4,1.3)}
    g.fillStyle='rgba(140,110,60,.28)';for(const y of [32,h-32]){g.beginPath();g.ellipse(w/2,y,42,20,0,0,7);g.fill()}});
  return GN.pm.y=gn_pitchMat(new THREE.MeshLambertMaterial({map:t}),'y')}

/* ---------- Merged plant geometry ---------- */
function gn_new(){return {p:[],n:[],c:[],i:[]}}
const gn_ico={};
function gn_icoG(d){if(gn_ico[d])return gn_ico[d];const g=new THREE.IcosahedronGeometry(1,d),a=g.attributes.position.array,m=new Map(),v=[],ix=[];
  for(let i=0;i<a.length;i+=3){const k=[a[i],a[i+1],a[i+2]].map(q=>Math.round(q*1e3)).join();let j=m.get(k);if(j===undefined){j=v.length;m.set(k,j);v.push([a[i],a[i+1],a[i+2]])}ix.push(j)}g.dispose();return gn_ico[d]={v,ix}}
const gn_C={};const gn_c=h=>gn_C[h]||(gn_C[h]=gn_lin(h));
/* leaf cluster: lumpy ball, dark below and inside, light on top */
function gn_blob(B,x,y,z,rx,ry,det,lo,hi,r,o){o=o||{};const I=gn_icoG(det),s=B.p.length/3,ph=r()*6.3,L=gn_c(lo),H=gn_c(hi),y0=o.y0===undefined?y-ry:o.y0,y1=o.y1===undefined?y+ry:o.y1,ca=Math.cos(ph),sa=Math.sin(ph),rz=o.rz||rx;
  I.v.forEach(([a,b,c])=>{const ax=a*ca-c*sa,az=a*sa+c*ca,q=1+(o.lump===undefined?.16:o.lump)*(r()-.5)+.06*Math.sin(ax*5+ph)*Math.sin(az*4+b*3);const X=x+ax*rx*q,Y=y+b*ry*q*(b<0?.8:1),Z=z+az*rz*q;B.p.push(X,Y,Z);
    const nl=Math.hypot(ax,b+.18,az)||1;B.n.push(ax/nl,(b+.18)/nl,az/nl);let t=Math.max(0,Math.min(1,(Y-y0)/(y1-y0)));t=t*.8+.2*(b*.5+.5)+(r()-.5)*.16;t=Math.max(0,Math.min(1,t));t=t*t*(3-2*t);B.c.push(L.r+(H.r-L.r)*t,L.g+(H.g-L.g)*t,L.b+(H.b-L.b)*t)});I.ix.forEach(i=>B.i.push(s+i))}
/* open tube, rings: [y,r,colour] */
function gn_tube(B,x,z,rings,n,lean){const s=B.p.length/3;rings.forEach(([y,r,c],k)=>{const C=gn_c(c),lx=(lean||0)*y;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);B.p.push(x+lx+ca*r,y,z+sa*r);B.n.push(ca,.15,sa);B.c.push(C.r,C.g,C.b)}
    if(k)for(let i=0;i<n;i++){const a=s+(k-1)*n+i,b=s+(k-1)*n+(i+1)%n,c2=a+n,d=b+n;B.i.push(a,c2,b,b,c2,d)}})}
function gn_bx(B,x,y,z,w,h,d,col,ry){const C=gn_c(col),ca=Math.cos(ry||0),sa=Math.sin(ry||0);[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]].forEach(([a,b,c])=>{const s=B.p.length/3,u=a?[0,0,1]:[1,0,0],v=b?[0,0,1]:[0,1,0];
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>{const X=(a+u[0]*p+v[0]*q)*w/2,Y=(b+u[1]*p+v[1]*q)*h/2,Z=(c+u[2]*p+v[2]*q)*d/2;B.p.push(x+X*ca+Z*sa,y+Y,z-X*sa+Z*ca);B.n.push(a*ca+c*sa,b,-a*sa+c*ca);B.c.push(C.r,C.g,C.b)});
    const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],f=cr[0]*a+cr[1]*b+cr[2]*c>0;f?B.i.push(s,s+1,s+2,s,s+2,s+3):B.i.push(s,s+2,s+1,s,s+3,s+2)})}
const GN_LEAF=[['#2c6331','#83b54c'],['#336b2f','#95bd4e'],['#28603a','#6fae55'],['#3a6b2c','#a3bf52']];
/* species 0 broad oak, 1 conifer, 2 birch, 3 tall lime. near: full detail, far: simple */
function gn_tree(B,x,z,s,kind,near){const r=rng(Math.abs(Math.floor(x*91+z*57))+7),det=1;
  if(kind===1){const n=near?10:7,T=near?5:3,lo=gn_c('#17453a'),hi=gn_c('#4f9172');gn_tube(B,x,z,[[0,.3*s,'#4a3324'],[1.5*s,.2*s,'#5f4330']],5);
    for(let k=0;k<T;k++){const t=k/(T-1||1),y=(1.05+t*4.1)*s,R=(1.95-1.3*t)*s,h=(near?2.1:2.7)*s*(1-.2*t),b=B.p.length/3,of=r()*6;
      B.p.push(x,y+h,z);B.n.push(0,1,0);B.c.push(hi.r,hi.g,hi.b);
      for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=of+i/n*Math.PI*2,rr=q?R*(i%2?.8:1.08):R*.5,yy=q?y-(i%2?0:.16*s):y+h*.42,f=q?(i%2?.25:.55)+t*.35:.35+t*.35;B.p.push(x+Math.cos(a)*rr,yy,z+Math.sin(a)*rr);B.n.push(Math.cos(a)*.75,.62,Math.sin(a)*.75);B.c.push(lo.r+(hi.r-lo.r)*f,lo.g+(hi.g-lo.g)*f,lo.b+(hi.b-lo.b)*f)}
      for(let i=0;i<n;i++){const j=(i+1)%n;B.i.push(b,b+1+j,b+1+i,b+1+i,b+1+j,b+1+n+i,b+1+j,b+1+n+j,b+1+n+i)}}return}
  let [lo,hi]=GN_LEAF[Math.floor(r()*4)];
  if(kind===2){lo='#4c7f34';hi='#b9cf62';const w='#e9e5da',k='#4a4640',h=3.6*s,le=(r()-.5)*.12,R=[[0,.2*s,k],[.35*s,.17*s,w]];if(near)for(let i=1;i<4;i++){const y=(.35+i*.75)*s;R.push([y-.1*s,.15*s,w],[y,.15*s,k],[y+.1*s,.15*s,w])}R.push([h,.09*s,w]);gn_tube(B,x,z,R,5,le);
    const y0=2*s,y1=6.6*s,o={y0,y1};const cx=x+le*4*s;gn_blob(B,cx,4.1*s,z,1.12*s,1.7*s,det,lo,hi,r,o);if(near){gn_blob(B,cx+.55*s,3.2*s,z+.35*s,.8*s,.85*s,det,lo,hi,r,o);gn_blob(B,cx-.5*s,3.5*s,z-.4*s,.78*s,.95*s,det,lo,hi,r,o);gn_blob(B,cx-.1*s,5.5*s,z+.1*s,.62*s,.95*s,det,lo,hi,r,o)}return}
  gn_tube(B,x,z,[[0,.42*s,'#4a3425'],[.35*s,.27*s,'#5d4230'],[2.6*s,.2*s,'#6b4d37']],near?6:5);
  if(kind===3){const o={y0:1.6*s,y1:6.4*s};gn_blob(B,x,3.7*s,z,1.4*s,2.1*s,det,lo,hi,r,o);if(near){gn_blob(B,x+.5*s,2.8*s,z+.45*s,1.05*s,1.05*s,det,lo,hi,r,o);gn_blob(B,x-.45*s,4.9*s,z-.2*s,.95*s,1.2*s,det,lo,hi,r,o)}return}
  const o={y0:1.9*s,y1:5.5*s},a0=r()*6.3;gn_blob(B,x,3.75*s,z,1.65*s,1.45*s,det,lo,hi,r,o);
  if(near)for(let i=0;i<3;i++){const a=a0+i*2.1+r()*.4,q=(.95+r()*.25)*s;gn_blob(B,x+Math.cos(a)*1.15*s,(3.05+i*.42+r()*.2)*s,z+Math.sin(a)*1.15*s,q,q*.86,det,lo,hi,r,o)}}
function gn_bush(B,x,z,s,k,r){const cs=[['#2b5f2e','#7fb04c'],['#2f6a3a','#69a857'],['#3f6a2a','#a0b852']][k%3];gn_blob(B,x,.42*s,z,.72*s,.62*s,1,cs[0],cs[1],r,{y0:0,y1:1.1*s});if(k%2)gn_blob(B,x+.6*s,.3*s,z+.2*s,.48*s,.44*s,0,cs[0],cs[1],r,{y0:0,y1:1*s})}
/* clipped hedge: long rounded box with a slightly uneven skin */
function gn_hedge(B,x0,x1,z,hw,h){const r=rng(5),n=Math.round((x1-x0)/1.15),lo=gn_c('#234f28'),hi=gn_c('#6fa548'),pr=[[-1,0,-1,.05],[-1.04,.55,-1,.1],[-.94,.9,-.8,.7],[-.5,1.03,-.2,1],[.5,1.03,.2,1],[.94,.9,.8,.7],[1.04,.55,1,.1],[1,0,1,.05]],m=pr.length,s=B.p.length/3;
  for(let i=0;i<=n;i++){const e=(i===0||i===n)?.82:1,x=x0+(x1-x0)*i/n;pr.forEach(([a,b,nz,ny])=>{const j=(r()-.5)*.16;B.p.push(x+(r()-.5)*.2,Math.max(0,b*h*(b>.5?e:1)+(b?j*.8:0)),z+a*hw*e+j*.7);const l=Math.hypot(nz,ny);B.n.push(0,ny/l,nz/l);const t=Math.max(0,Math.min(1,b*b*.9+(r()-.5)*.22));B.c.push(lo.r+(hi.r-lo.r)*t,lo.g+(hi.g-lo.g)*t,lo.b+(hi.b-lo.b)*t)});
    if(i)for(let k=0;k<m-1;k++){const a=s+(i-1)*m+k,b=a+1,c=a+m,d=c+1;B.i.push(a,b,c,b,d,c)}}
  for(const i of [0,n]){const b=s+i*m;for(let k=1;k<m-1;k++)i?B.i.push(b,b+k,b+k+1):B.i.push(b,b+k+1,b+k)}}
function gn_geo(B){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setIndex(B.i);g.computeBoundingSphere();g.computeBoundingBox();return g}
/* one material for every plant, wind in the vertex shader */
function gn_leafMat(){if(GN.pm.l)return GN.pm.l;return GN.pm.l=gn_hook(new THREE.MeshLambertMaterial({color:'#ffffff',vertexColors:true}),'leaf',s=>{s.uniforms.gnT=gn_U.t;s.uniforms.gnN=gn_U.n;
  s.fragmentShader='uniform sampler2D gnN;varying vec2 vGl;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec4 gl=texture2D(gnN,vGl);diffuseColor.rgb*=.78+.24*smoothstep(.3,.68,gl.b)+.2*gl.a;');
  s.vertexShader='uniform float gnT;varying vec2 vGl;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vGl=(position.xz+position.y*vec2(.83,-.61))/6.5;float gw=max(0.,position.y-1.7);float gs=sin(gnT*1.05+position.x*.13+position.z*.09);
transformed.x+=gw*(.016*gs+.007)+min(gw,1.)*.022*sin(gnT*2.6+position.z*1.7+position.y*2.);transformed.z+=gw*.010*sin(gnT*.83+position.x*.17)+min(gw,1.)*.022*sin(gnT*2.3+position.x*1.9);`)})}
const gn_tick=()=>{gn_U.t.value=(performance.now()/1000)%6283};
function gn_mesh(B,cast,par){const m=new THREE.Mesh(gn_geo(B),gn_leafMat());m.castShadow=cast;m.receiveShadow=true;m.userData.noBake=true;m.onBeforeRender=gn_tick;(par||T.sc).add(m);return m}

/* Trees: same places and rules as before, collected instead of built one by one */
tree=function(x,z,s,kind){if(nearXNet(x,z,3))return;if((x>-66&&x<18&&z>62&&z<124)||(x>-26&&x<63&&z>-70&&z<-51))return;GN.trees.push([x,z,s,kind===1?1:undefined])};
function gn_plants(){const cells=new Map(),C=115,cell=(x,z)=>{const k=Math.floor((x+115)/C)+','+Math.floor((z+100)/C);let b=cells.get(k);if(!b)cells.set(k,b=gn_new());return b};
  const near=(x,z)=>x>-112&&x<112&&z>-92&&z<130,r=rng(23);
  [...TREES.map(t=>[t[0],t[1],t[2]]),...GN.trees].forEach(([x,z,s,k])=>{const q=r();if(k===undefined)k=q<.42?0:q<.64?3:q<.83?2:1;const n=near(x,z);if(n)GN.stat.forEach(([x1,z1,x2,z2,w])=>{const dx=x2-x1,dz=z2-z1,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L)),ex=x-x1-dx*t,ez=z-z1-dz*t,e=Math.hypot(ex,ez),m=w/2+1.3;if(e<m){if(e<.01){z+=m}else{x+=ex/e*(m-e);z+=ez/e*(m-e)}}});gn_tree(cell(x,z),x,z,s,k,n);if(n)GN.bases.push([x,z,.5*s])});
  gn_hedge(cell(8,-31),-30,44.6,-31.2,.95,1.35);
  // bushes: a few loose groups at tree bases in the park and at corners of the grounds
  const bs=[[-33.2,-32.2],[-32.6,-30.6],[50.6,-30],[51.4,-28.8],[-38.8,42.4],[-39.9,43.1],[43,34.2],[44.1,33.6],[50.4,36.4],[66,36.6],[67.1,37],[91,36.8],[56.8,44],[56.4,50.2],[101.4,58],[101.8,59.4],[80,77.2],[81.2,77.8],[-33,28.6]];
  bs.forEach(([x,z],i)=>{gn_bush(cell(x,z),x,z,.95+r()*.5,i,r);GN.bases.push([x,z,.7])});
  cells.forEach((B,k)=>{const m=gn_mesh(B,true);m.name='gn_plants '+k})}

/* ---------- Grass tufts and small flowers: fences, path edges, tree bases. Rebuilt with the paths. ---------- */
function gn_tufts(){const B=gn_new(),r=rng(41),lo=gn_c('#3f7a36'),ti=[gn_c('#7fb350'),gn_c('#96b957'),gn_c('#66a048')],fc=['#f7f3e6','#f2c93c','#f7f3e6','#e58aa8','#a88ad8'].map(gn_c);
  const ok=(x,z,m)=>gn_at('P',x,z)>m&&gn_at('Q',x,z)>.7&&gn_at('E',x,z)>.25&&!(T.solid||[]).some(b=>x>b[0]-.2&&x<b[2]+.2&&z>b[1]-.2&&z<b[3]+.2);
  const tuft=(x,z,h)=>{const n=6,t=ti[Math.floor(r()*3)],a0=r()*6.3;for(let i=0;i<n;i++){const a=a0+i*2.4,w=.07+r()*.04,s=B.p.length/3,ox=Math.cos(a)*.09,oz=Math.sin(a)*.09,px=-Math.sin(a)*w,pz=Math.cos(a)*w,hh=h*(.7+r()*.5);
      B.p.push(x+ox-px,0,z+oz-pz,x+ox+px,0,z+oz+pz,x+ox*2.8,hh,z+oz*2.8);for(let k=0;k<3;k++)B.n.push(0,1,0);B.c.push(lo.r,lo.g,lo.b,lo.r,lo.g,lo.b,t.r,t.g,t.b);B.i.push(s,s+2,s+1)}};
  const flower=(x,z)=>{const c=fc[Math.floor(r()*fc.length)],y=.24+r()*.16,q=.12+r()*.05,s=B.p.length/3,a=r()*1.5;for(let i=0;i<4;i++){const b=a+i*Math.PI/2;B.p.push(x+Math.cos(b)*q,y,z+Math.sin(b)*q);B.n.push(0,1,0);B.c.push(c.r,c.g,c.b)}B.i.push(s,s+2,s+1,s,s+3,s+2);
    const e=B.p.length/3;B.p.push(x-.02,0,z,x+.02,0,z,x,y-.01,z);for(let k=0;k<3;k++){B.n.push(0,1,0);B.c.push(lo.r,lo.g,lo.b)}B.i.push(e,e+1,e+2)};
  const put=(x,z,h,m,f)=>{if(!ok(x,z,m))return;tuft(x,z,h*1.25);for(let i=0;i<2;i++){const tx=x+(r()-.5)*.7,tz=z+(r()-.5)*.7;if(r()<.6&&ok(tx,tz,m))tuft(tx,tz,h*(.7+r()*.4))}if(r()<f)for(let i=0;i<3;i++){const fx=x+(r()-.5)*.9,fz=z+(r()-.5)*.9;if(ok(fx,fz,m))flower(fx,fz)}};
  const [a,b,c,d]=GN_FX;for(let x=a;x<c;x+=.8+r()*1.1)for(const z of [b,d])put(x,z+(r()-.5)*.45,.2+r()*.16,.15,.06);for(let z=b;z<d;z+=.8+r()*1.1)for(const x of [a,c])put(x+(r()-.5)*.45,z,.2+r()*.16,.15,.06);
  [...GN.stat,...GN.dyn].forEach(([x1,z1,x2,z2,w])=>{const L=Math.hypot(x2-x1,z2-z1);if(L<2)return;const nx=-(z2-z1)/L,nz=(x2-x1)/L;for(let t=.5;t<L;t+=1.6+r()*3.2){const sd=r()<.5?-1:1,o=w/2+.35+r()*.35;put(x1+(x2-x1)*t/L+nx*sd*o,z1+(z2-z1)*t/L+nz*sd*o,.16+r()*.14,.22,.16)}});
  GN.bases.forEach(([x,z,q])=>{const n=q>.6?4:5;for(let i=0;i<n;i++){const a=r()*6.3,o=q+.1+r()*.6;put(x+Math.cos(a)*o,z+Math.sin(a)*o,.2+r()*.2,.2,.2)}});
  if(GN.tuft){GN.tuft.geometry.dispose();GN.tuft.geometry=gn_geo(B)}else{GN.tuft=gn_mesh(B,false);GN.tuft.name='gn_tufts';GN.tuft.matrixAutoUpdate=false}}

/* ---------- Building plot: pegs with string, spoil heap, planks, sign posts ---------- */
function gn_plot(){const B=gn_new(),r=rng(3),X=[64,88],Z=[-3,31];const peg=(x,z)=>{gn_bx(B,x,.42,z,.14,.84,.14,'#a3794c');gn_bx(B,x,.86,z,.17,.08,.17,'#d8542f')};
  for(let i=0;i<=4;i++){const x=X[0]+i*6;peg(x,Z[0]);if(i!==2)peg(x,Z[1])}for(let i=1;i<6;i++)for(const x of X)peg(x,Z[0]+i*34/6);
  const y=.68;gn_bx(B,76,y,Z[0],24,.045,.045,'#f1ead8');gn_bx(B,70-3,y,Z[1],6,.045,.045,'#f1ead8');gn_bx(B,85,y,Z[1],6,.045,.045,'#f1ead8');for(const x of X)gn_bx(B,x,y,14,.045,.045,34,'#f1ead8');
  gn_blob(B,69.2,.2,2.2,2.6,1.5,1,'#5f4529','#a68258',r,{y0:0,y1:1.7,rz:2});gn_blob(B,71.6,.1,3.3,1.5,.85,1,'#5f4529','#9c7850',r,{y0:0,y1:1.2});
  for(let i=0;i<6;i++)gn_bx(B,83.4+(i%3)*.42,.09+Math.floor(i/3)*.16,4+(i%2)*.15,.36,.14,3.6,i%2?'#c39a63':'#b48a55');
  [[82.6,.3,24.6,.42],[83.5,.22,25.2,.32],[82.4,.2,25.7,.26]].forEach(([x,y,z,q])=>gn_blob(B,x,y*.7,z,q,q*.75,0,'#77705f','#b5ad9a',r));
  for(const x of [73.9,78.1])gn_bx(B,x,1.2,32.08,.16,2.4,.12,'#8a6239');gn_bx(B,76,1.6,32.13,5.2,1.6,.06,'#6f4e2e');gn_mesh(B,true,T.dyn)}

/* ---------- Hooks into the world ---------- */
const gn_pl=(m,w,h,x,z)=>{const p=m.isMesh&&m.geometry&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters;return p&&p.width===w&&p.height===h&&(x===undefined||Math.abs(m.position.x-x)<.01&&Math.abs(m.position.z-z)<.01)};
function gn_planters(root){let g=null;root.traverse(m=>{const p=m.isMesh&&m.geometry.type==='SphereGeometry'&&m.geometry.parameters;if(!p||p.radius!==.55||p.widthSegments!==8||m.userData.gn)return;m.userData.gn=1;
    const B=gn_new(),r=rng(6);gn_blob(B,0,-.02,0,.62,.56,1,'#2f6a33','#7fb04c',r,{lump:.24});g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setIndex(B.i);
    m.geometry.dispose();m.geometry=g;m.material.color.copy(gn_lin('#5c9440'))})}
{const _bs=buildStatic;buildStatic=function(){gn_U.n.value=gn_noiseTex();const r=_bs.apply(this,arguments);
    const kill=[];T.sc.children.forEach(m=>{if(!m.isMesh)return;const G=m.geometry;
      if(gn_pl(m,58,22,10,52)||gn_pl(m,8,76,30,99)||gn_pl(m,176,30,STX,STZ+66)||gn_pl(m,70,40,STX-96,STZ)||(gn_pl(m,30,30)&&m.material.color.getHex()===0x5fa84a))kill.push(m);
      else if(m.isInstancedMesh&&m.count===TREES.length&&/^(Cylinder|Icosahedron)Geometry$/.test(G.type))kill.push(m);
      else if(G.type==='IcosahedronGeometry'&&G.parameters.radius===.9&&Math.abs(m.position.z+31.2)<.01)kill.push(m)});
    kill.forEach(m=>{T.sc.remove(m);m.geometry.dispose()});
    gn_plants();gn_field();gn_planters(T.sc);return r}}
{const _i=initWorld;initWorld=function(){const r=_i.apply(this,arguments);const X=T.X;
    {const c=X.grass.image,g=c.getContext('2d'),w=c.width,h=c.height,q=rng(3);g.fillStyle='#5f9a48';g.fillRect(0,0,w,h);for(let i=0;i<11000;i++){const l=q()<.5,x=q()*w,y=q()*h,a=(q()-.5)*3,b=4+q()*6;g.strokeStyle=l?`rgba(175,215,120,${.07+q()*.13})`:`rgba(35,80,30,${.07+q()*.14})`;g.lineWidth=1.3;
        for(const ox of x>w-8?[0,-w]:[0])for(const oy of y>h-12?[0,-h]:[0]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+a,y+oy+b);g.stroke()}}X.grass.needsUpdate=true}
    gn_groundMat(T.ground.material);gn_pitchMat(T.pitchMesh.material,'t');T.pitchMesh.renderOrder=-1;return r}}
{const _e=extraBuild;extraBuild=function(){const r=_e.apply(this,arguments);
    const D=T.dyn.children.slice();let plot=false;D.forEach(m=>{if(!m.isMesh)return;if(gn_pl(m,26,36,76,14)){if(S.up.jugend){m.material=gn_youthMat();m.renderOrder=-1;m.receiveShadow=true}else{plot=true;T.dyn.remove(m);m.geometry.dispose()}}
      else if(m.geometry.type==='DodecahedronGeometry'&&m.position.x>=70&&m.position.x<84&&m.position.z>=4&&m.position.z<27||m.geometry.type==='CylinderGeometry'&&Math.abs(m.position.x-76)<.01&&Math.abs(m.position.z-32.1)<.01){T.dyn.remove(m);m.geometry.dispose()}});
    if(plot)gn_plot();gn_planters(T.dyn);return r}}
{const _s=stadiumBuild;stadiumBuild=function(){const r=_s.apply(this,arguments);const G=T.stadium;G&&G.children.forEach(m=>{if(gn_pl(m,86,58)){if(!GN.pm.s)GN.pm.s=gn_pitchMat(new THREE.MeshLambertMaterial({map:T.X.pitch}),'t');m.material=GN.pm.s;m.renderOrder=-1}else if(gn_pl(m,94,66))m.material.color.copy(gn_lin('#4a9650'))});return r}}
