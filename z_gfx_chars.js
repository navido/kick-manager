/* ===== People, balls, birds =====
   One person = one mesh = one draw call (plus one in the shadow pass). The pivots L,R,A1,A2,head,torso stay plain
   groups that every other file may turn; the shader reads their matrices and also bends knees and elbows.
   Looks are a small colour palette per person, shapes are shared, all shirts and numbers live in one texture. */
const GC={geo:{},rm:matchMedia('(prefers-reduced-motion:reduce)'),tex:null,cv:null,cell:{},num:{},nn:0,lo:false,nb:0,v:null,off:null};
/* palette slots */
const gcS={shirt:0,sleeve:1,trim:2,leg:3,sock:4,skin:5,hair:6,boot:7,white:8,dark:9,cap:10,mouth:11,brim:12,beard:13};
/* a little softer than true sRGB, so dark cloth keeps its shape in the shade */
const gcL=c=>new THREE.Color(c).convertGammaToLinear(1.8);
/* ---- shapes ---- */
function gcBuild(v,lo){const P=[],N=[],A=[],U=[],I=[],sg=n=>lo?Math.max(5,Math.round(n*.6)):n;
  const vert=(x,y,z,nx,ny,nz,b,s,sh,tx,u,w)=>{const l=Math.hypot(nx,ny,nz)||1;P.push(x,y,z);N.push(nx/l,ny/l,nz/l);A.push(b,s,sh,tx);U.push(u||0,w||0);return P.length/3-1};
  /* lathe: rings from top to bottom [y, rx, rz, slot, shade, cx, cz]; the slot belongs to the part above the ring */
  const tube=(b,seg,R,o)=>{o=o||{};seg=sg(seg);const n=R.length,pn=[];for(let i=0;i<n-1;i++){const dy=R[i][0]-R[i+1][0],dr=R[i+1][1]-R[i][1],l=Math.hypot(dy,dr)||1;pn.push([dy/l,dr/l])}
    for(let i=0;i<n-1;i++){const nrm=k=>{const q=pn[k<=i?i-1:i+1],m=pn[i];return q&&q[0]*m[0]+q[1]*m[1]>.45?[m[0]+q[0],m[1]+q[1]]:m},s=R[i+1][3],ids=[];
      for(const k of [i,i+1]){const [y,rx,rz,,sh,cx,cz]=R[k],nn=nrm(k),row=[];for(let j=0;j<=seg;j++){const a=-Math.PI/2+j/seg*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a),h=Math.hypot(sn*rz,cs*rx)||1;
          row.push(vert((cx||0)+sn*rx,y,(cz||0)+cs*rz,sn*rz/h*nn[0],nn[1],cs*rx/h*nn[0],b,s,sh||1,o.tx&&s===0?1:0,j/seg,o.tx?Math.max(.012,Math.min(.988,(y-o.tx[0])/(o.tx[1]-o.tx[0]))):0))}ids.push(row)}
      for(let j=0;j<seg;j++){const a=ids[0][j],d=ids[0][j+1],bb=ids[1][j],c=ids[1][j+1];if(R[i][1]>1e-4)I.push(a,bb,d);if(R[i+1][1]>1e-4)I.push(d,bb,c)}}};
  /* ellipsoid, or a part of one: th = polar range, ph = around range, rx = tilt back, min = flat bottom */
  const ell=(b,s,c,r,w,h,o)=>{o=o||{};w=sg(w);if(lo)h=Math.max(3,h-2);const [t0,t1]=o.th||[0,Math.PI],[p0,pl]=o.ph||[0,Math.PI*2],cr=Math.cos(o.rx||0),sr=Math.sin(o.rx||0),cz=Math.cos(o.rz||0),sz=Math.sin(o.rz||0),k0=P.length/3;
    for(let i=0;i<=h;i++){const t=t0+(t1-t0)*i/h;for(let j=0;j<=w;j++){const p=p0+pl*j/w,x=Math.sin(p)*Math.sin(t),y=Math.cos(t),z=Math.cos(p)*Math.sin(t);
      let a=[x*r[0],y*r[1],z*r[2]],q=[x/r[0],y/r[1],z/r[2]];const rot=m=>{const y1=m[1]*cr-m[2]*sr,z1=m[1]*sr+m[2]*cr;return [m[0]*cz-y1*sz,m[0]*sz+y1*cz,z1]};a=rot(a);q=rot(q);let yy=a[1]+c[1];if(o.min!==undefined&&yy<o.min)yy=o.min;vert(a[0]+c[0],yy,a[2]+c[2],q[0],q[1],q[2],b,s,o.sh||1,0)}}
    for(let i=0;i<h;i++)for(let j=0;j<w;j++){const a=k0+i*(w+1)+j,d=a+1,bb=a+w+1,c2=bb+1;if(i||t0>0)I.push(a,bb,d);if(i<h-1||t1<Math.PI-.01)I.push(d,bb,c2)}};
  /* small flat patch on the face, turned sideways by yaw */
  const disc=(s,x,y,z,rx,ry,yaw,n,rz)=>{const c=Math.cos(yaw),sn=Math.sin(yaw),k0=vert(x,y,z,sn,.1,c,4,s,1,0);n=n||6;for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2,u0=Math.cos(a)*rx,v0=Math.sin(a)*ry,q=rz||0,u=u0*Math.cos(q)-v0*Math.sin(q),w=u0*Math.sin(q)+v0*Math.cos(q);vert(x+u*c,y+w,z-u*sn,sn,.1,c,4,s,1,0)}for(let i=0;i<n;i++)I.push(k0,k0+1+i,k0+1+(i+1)%n)};
  const S=gcS;
  for(const k of [0,1]){ /* legs, pivot at the hip */
    if(!v.track){tube(k,9,[[.05,.09,.09,S.leg,.8],[-.03,.118,.122,S.leg,.9],[-.2,.13,.135,S.leg],[-.33,.138,.142,S.leg],[-.325,.085,.09,S.leg,.55]]);
      tube(k,8,[[-.28,.088,.092,S.skin,.75],[-.4,.076,.08,S.skin,.95],[-.47,.074,.08,S.skin],[-.53,.066,.07,S.skin]]);
      tube(k,8,[[-.505,.05,.05,S.trim],[-.505,.079,.082,S.trim],[-.55,.08,.084,S.trim],[-.56,.076,.081,S.sock],[-.65,.08,.086,S.sock],[-.78,.06,.064,S.sock],[-.9,.05,.055,S.sock,.85]])}
    else tube(k,9,[[.05,.09,.09,S.leg,.8],[-.03,.12,.125,S.leg,.9],[-.2,.122,.128,S.leg],[-.46,.092,.1,S.leg],[-.72,.082,.09,S.leg],[-.885,.084,.092,S.leg],[-.885,.05,.05,S.leg,.5]]);
    ell(k,S.boot,[0,-.878,.05],[.072,.075,.142],8,5,{min:-.945});if(!lo)ell(k,S.white,[0,-.938,.05],[.075,.014,.146],8,2,{min:-.948})}
  /* trunk with hips and neck */
  const T0=-.31,T1=.285;tube(5,10,[[-.25,.2,.13,S.leg,.7],[-.32,.205,.142,S.leg,.85],[-.38,.17,.12,S.leg,.75],[-.42,.001,.001,S.leg,.7]]);
  tube(5,14,[[.345,.07,.066,S.shirt],[.315,.125,.1,S.shirt],[.28,.215,.128,S.shirt],[.215,.268,.15,S.shirt],[.08,.252,.166,S.shirt],[-.1,.226,.152,S.shirt],[T0,.236,.16,S.shirt,.92],[T0+.005,.19,.12,S.shirt,.5]],{tx:[T0,T1]});
  tube(5,8,[[.42,.066,.068,S.skin,.75],[.35,.07,.072,S.skin,.7],[.3,.085,.085,S.skin,.75]]);
  if(!v.scarf&&!lo)tube(5,10,[[.362,.074,.074,S.trim],[.366,.092,.09,S.trim],[.328,.108,.098,S.trim],[.31,.1,.08,S.trim]]);
  if(v.scarf){tube(5,10,[[.385,.08,.08,S.trim],[.38,.115,.115,S.trim],[.33,.142,.135,S.trim],[.285,.12,.11,S.trim]]);if(!lo)ell(5,S.trim,[.075,.13,.168],[.042,.17,.022],6,4,{rx:-.05})}
  if(v.coat)tube(5,14,[[-.2,.235,.157,S.sleeve],[-.24,.25,.172,S.sleeve],[-.5,.284,.205,S.sleeve],[-.72,.295,.225,S.sleeve,.9],[-.715,.2,.15,S.sleeve,.45]]);
  for(const k of [2,3]){const s=k===2?-1:1,o=y=>s*(-.066-y*.13);const R=L=>L.map(([y,r,sl,sh])=>[y,r,r*1.04,sl,sh||1,o(y),0]);
    if(!v.track||v.polo){tube(k,8,R([[.045,.001,S.sleeve],[.032,.045,S.sleeve],[-.02,.078,S.sleeve],[-.07,.084,S.sleeve],[-.12,.088,S.sleeve],[-.215,.093,S.sleeve],[-.215,.097,S.trim],[-.25,.097,S.trim],[-.245,.055,S.trim,.5]]));
      tube(k,7,R([[-.2,.056,S.skin,.75],[-.3,.05,S.skin],[-.42,.045,S.skin],[-.53,.037,S.skin]]))}
    else tube(k,8,R([[.045,.001,S.sleeve],[.032,.045,S.sleeve],[-.02,.078,S.sleeve],[-.07,.084,S.sleeve],[-.14,.082,S.sleeve],[-.3,.07,S.sleeve],[-.47,.062,S.sleeve],[-.47,.065,S.trim],[-.505,.064,S.trim],[-.5,.03,S.trim,.5]]));
    ell(k,S.skin,[o(-.57),-.572,.008],[.04,.064,.054],7,5)}
  /* head, origin a little below its middle */
  const H=[.166,.2,.174],hc=[0,.012,0],Z=(x,y)=>H[2]*Math.sqrt(Math.max(0,1-x*x/H[0]/H[0]-(y-hc[1])*(y-hc[1])/H[1]/H[1]));ell(4,S.skin,hc,H,12,8);
  if(!lo){for(const s of [-1,1]){const x=s*.062,y=.024,yw=s*.36;ell(4,S.skin,[s*.162,0,-.005],[.022,.04,.03],5,4);if(v.gl){disc(S.dark,x,y,Z(x,y)+.007,.05,.045,yw,8);disc(S.skin,x,y,Z(x,y)+.0085,.041,.036,yw,8)}
      disc(S.white,x,y,Z(x,y)+.0095,.027,.021,yw,7);disc(S.dark,x-s*.002,y,Z(x,y)+.0125,.017,.0195,yw,7);const by=.079;disc(v.hs===6?S.dark:S.hair,x,by,Z(x,by)+.006,.036,.0085,yw,5,-s*.12)}
    ell(4,S.skin,[0,-.022,H[2]+.004],[.02,.026,.022],5,4);
    for(const s of [-1,0,1]){const x=s*.024,y=-.075+Math.abs(s)*.006;disc(S.mouth,x,y,Z(x,y)+.006+(v.be===2?.012:v.be?.004:0),.016,.0065,s*.16,4,s*.35)}
    if(v.be){const q=v.be===2?1.085:1.025;ell(4,S.beard,hc,[H[0]*q,H[1]*q,H[2]*q],12,4,{ph:[-1.72,3.44],th:[Math.PI*.6,Math.PI*.96]})}}
  const cap=(q,th,tl)=>ell(4,S.hair,[0,.022,-.002],[H[0]*q,H[1]*q*.99,H[2]*q*1.01],12,lo?5:6,{th:[0,Math.PI*th],rx:tl});const hs=v.hs;
  if(!v.cap){if(hs===0)cap(1.1,.5,-.52);else if(hs===1){cap(1.09,.5,-.46);ell(4,S.hair,[.05,.178,.065],[.115,.052,.1],8,4,{rz:-.25});ell(4,S.hair,[-.085,.165,.07],[.06,.032,.06],6,4)}
    else if(hs===2){cap(1.08,.49,-.48);const r=rng(4),n=lo?8:15;for(let i=0;i<n;i++){const a=i*2.4,e=.3+(i/n)*1.2,x=Math.cos(a)*Math.cos(e)*H[0],y=Math.sin(e)*H[1]+.03,z=Math.sin(a)*Math.cos(e)*H[2],q=.056+r()*.014;if(z>.1&&y<.12)continue;ell(4,S.hair,[x,y,z],[q,q,q],6,lo?3:4)}}
    else if(hs===3||hs===4)cap(1.1,.52,-.48);else if(hs===5)cap(1.065,.49,-.46)}
  if(hs===3)ell(4,S.hair,[0,-.075,-.062],[.178,.215,.128],9,6);
  if(hs===4&&!v.cap)ell(4,S.hair,[0,.225,-.075],[.078,.072,.078],7,5);
  if(v.cap){if(hs!==6)cap(1.07,.53,-.55);ell(4,S.cap,[0,.045,-.004],[H[0]*1.13,H[1]*1.05,H[2]*1.14],12,5,{th:[0,Math.PI*.47],rx:-.1});ell(4,S.brim,[0,.072,.17],[.14,.014,.13],8,lo?3:4,{rx:.14})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(A,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  return g}
/* Vertices are stored relative to their pivot. A second copy at rest is what taps are tested against. */
const gcRest=[[-.12,.95],[.12,.95],[-.33,1.55],[.33,1.55],[0,1.82],[0,1.28]];
function gcGeo(v){const k=[v.track,v.polo,v.hs,v.cap,v.be,v.gl,v.scarf,v.coat].join();let e=GC.geo[k];if(e)return e;
  const mk=lo=>{const g=gcBuild(v,lo),s=g.attributes.aS.array,p=g.attributes.position.array;for(let i=0;i<s.length/4;i++){const r=gcRest[s[i*4]];p[i*3]+=r[0];p[i*3+1]+=r[1]}g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.1,0),1.75);g.boundingBox=new THREE.Box3(new THREE.Vector3(-.6,0,-.5),new THREE.Vector3(.6,2.1,.5));return g};
  return GC.geo[k]={hi:mk(false),lo:mk(true)}}
/* ---- one texture for all shirts and back numbers: 6 shirts of 512x256, 64 numbers of 64x64 ---- */
const gcCells=['kit','gk','young','me','track','plain'];
function gcPaint(k){const i=gcCells.indexOf(k),X=(i%2)*512,Y=(i>>1)*256,g=GC.cv.getContext('2d');g.save();g.beginPath();g.rect(X,Y,512,256);g.clip();
  const put=o=>{const t=shirtTex(o);g.drawImage(t.image,X,Y,512,256);t.dispose()};
  if(k==='kit'){put({kit:S.kit});if(S.spons&&S.spons.main){const n=S.spons.main.n.split(' ')[0].toUpperCase(),busy=S.kit.pat!=='plain';g.textAlign='center';g.textBaseline='middle';g.font='800 40px "Barlow Condensed",Barlow';g.lineJoin='round';if(busy){g.lineWidth=9;g.strokeStyle=S.kit.c1;g.strokeText(n,X+128,Y+140,130)}g.fillStyle=lum(S.kit.c1)>.6?'#1b1b1b':'#ffffff';g.fillText(n,X+128,Y+140,130)}}
  else if(k==='gk')put({kit:{pat:'plain',c1:'#2b2f3a',c2:'#ffffff'}});else if(k==='young')put({kit:{pat:'plain',c1:'#ff8a2b',c2:'#1b2229'}});
  else if(k==='me'){if(S.mgr)put({m:S.mgr})}
  else{g.fillStyle='#fff';g.fillRect(X,Y,512,256);if(k==='track'){g.fillStyle='rgba(0,0,0,.42)';g.fillRect(X+126,Y,4,256);g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.moveTo(X+92,Y);g.lineTo(X+164,Y);g.lineTo(X+128,Y+56);g.fill();for(const s of [-1,1]){g.save();g.translate(X+128+s*62,Y+190);g.rotate(s*.3);g.fillRect(-2,-22,4,44);g.restore()}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X,Y+236,512,20)}}
  g.restore();GC.tex.needsUpdate=true}
function gcKey(k){return k==='kit'?JSON.stringify([S.kit,S.spons&&S.spons.main&&S.spons.main.n,S.club.crest,CLUB,CC]):k==='me'?JSON.stringify([S.mgr,S.club.crest,CLUB,CC]):k==='gk'||k==='young'?JSON.stringify([S.club.crest,CLUB,CC]):'1'}
function gcCell(k){if(!GC.tex){GC.tex=cvTex(1024,1024,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,1024)});GC.tex.anisotropy=4;GC.cv=GC.tex.image;
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{GC.num&&Object.entries(GC.num).forEach(([n,i])=>gcNumDraw(n,i));Object.keys(GC.cell).forEach(gcPaint)})}
  const q=gcKey(k);if(GC.cell[k]!==q){GC.cell[k]=q;gcPaint(k)}const i=gcCells.indexOf(k);return new THREE.Vector4((i%2)*.5,1-((i>>1)+1)*.25,.5,.25)}
function gcNumDraw(n,i){const g=GC.cv.getContext('2d'),x=(i%16)*64,y=768+(i>>4)*64;g.fillStyle='#000';g.fillRect(x,y,64,64);g.font='800 48px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0f0';g.beginPath();g.arc(x+32,y+32,28,0,7);g.fill();g.fillStyle='#f00';g.fillText(n,x+32,y+34,48);GC.tex.needsUpdate=true}
/* red = digit, green = round patch in the shirt colour behind it, so one drawing serves every colour */
function gcNum(n){if(!n)return new THREE.Vector4(0,0,0,0);let i=GC.num[n];if(i===undefined){i=GC.num[n]=GC.nn++%64;gcNumDraw(n,i)}return new THREE.Vector4((i%16)/16+.002,1-(768+((i>>4)+1)*64)/1024+.002,1/16-.004,1/16-.004)}
/* crest, name or sponsor changed: refresh the shirts that carry them */
function gcRefresh(){if(GC.tex)['kit','gk','young','me'].forEach(k=>{if(GC.cell[k]!==undefined)gcCell(k)})}
{const _c=clubDress;clubDress=function(){const r=_c.apply(this,arguments);if(!WZ&&GC.tex)gcRefresh();return r}}
/* ---- shaders ---- */
const gcHead=`#include <common>
uniform mat4 uB[6];uniform vec4 uK;attribute vec4 aS;
vec3 gcPiv(){return aS.x<.5?vec3(-.12,.95,0.):aS.x<1.5?vec3(.12,.95,0.):aS.x<2.5?vec3(-.33,1.55,0.):aS.x<3.5?vec3(.33,1.55,0.):aS.x<4.5?vec3(0.,1.82,0.):vec3(0.,1.28,0.);}
vec2 gcBend(float y){if(aS.x>3.5)return vec2(0.);float a=aS.x<.5?uK.x:aS.x<1.5?uK.y:aS.x<2.5?-uK.z:-uK.w,j=aS.x<1.5?-.46:-.28;return vec2(a*(1.-smoothstep(j-.06,j+.06,y)),j);}
mat3 gcRx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
`,gcPos=`vec3 gp=position-gcPiv();vec2 gb=gcBend(gp.y);gp.y-=gb.y;gp=gcRx(gb.x)*gp;gp.y+=gb.y;vec3 transformed=(uB[int(aS.x+.5)]*vec4(gp,1.)).xyz;`;
function gcHookBasic(sh){sh.uniforms.uB=this.userData.uB;sh.uniforms.uK=this.userData.uK;sh.vertexShader=sh.vertexShader.replace('#include <common>',gcHead).replace('#include <begin_vertex>',gcPos)}
function gcHook(sh){const u=this.userData;for(const k in u)sh.uniforms[k]=u[k];
  sh.vertexShader=sh.vertexShader.replace('#include <common>',gcHead+'uniform vec3 uP[14];varying vec3 vC;varying float vT;')
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=mat3(uB[int(aS.x+.5)])*(gcRx(gcBend(position.y-gcPiv().y).x)*normal);vC=uP[int(aS.y+.5)]*aS.z;vT=aS.w;').replace('#include <begin_vertex>',gcPos);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uCell,uNum;uniform vec3 uNc,uNo;varying vec3 vC;varying float vT;')
    .replace('#include <map_fragment>',`vec3 gcol=vC;{vec3 st=pow(texture2D(map,vUv*uCell.zw+uCell.xy).rgb,vec3(1.8));vec2 q=clamp((vUv-vec2(.75,.5))/vec2(.33,.66)+.5,0.,1.);vec3 nt=texture2D(map,q*uNum.zw+uNum.xy).rgb*step(.001,uNum.z)*step(.5,vUv.x);
      vec3 full=vC*st;full=mix(full,uNo,clamp(nt.g+nt.r,0.,1.));full=mix(full,uNc,nt.r);gcol=mix(vC,full,step(.5,vT));}diffuseColor.rgb*=gcol;`).replace('reflectedLight.indirectDiffuse += vIndirectFront;','reflectedLight.indirectDiffuse += vIndirectFront*1.5;')}
function gcMats(c,o){const uB={value:[c.L.matrix,c.R.matrix,c.A1.matrix,c.A2.matrix,c.head.matrix,c.torso.matrix]},uK={value:c.K};
  const m=new THREE.MeshLambertMaterial({map:GC.tex});Object.assign(m.userData,{uB,uK},o);m.onBeforeCompile=gcHook;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});Object.assign(d.userData,{uB,uK});d.onBeforeCompile=gcHookBasic;return [m,d]}
/* ---- a person ---- */
makeChar=function(o){const G=new THREE.Group(),me=o.m||null,mk=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);p.updateMatrix();G.add(p);return p};
  const c={G,L:mk(-.12,.95),R:mk(.12,.95),A1:mk(-.33,1.55),A2:mk(.33,1.55),head:mk(0,1.82),torso:mk(0,1.28),K:new THREE.Vector4(0,0,.12,.12)};
  const kit=!!o.tex,young=!kit&&o.nr&&o.shirt==='#ff8a2b',ck=me?'me':kit?'kit':young?'young':o.nr?'gk':o.track?'track':'plain',fit=me?me.fit|0:-1;
  const hs=me?me.hs|0:o.hw?o.hw:o.hs===3?5:o.hs===1&&!o.nr?3:o.hs|0,v={track:o.track?1:0,polo:fit===3?1:0,hs,cap:o.cap?1:0,be:me?me.be|0:0,gl:me&&me.ex===1?1:0,scarf:o.stripe&&(!me||fit===2)?1:0,coat:fit===2?1:0};
  const cell=gcCell(ck),k=S.kit,tint=ck==='track'||ck==='plain'?o.shirt:'#ffffff',trim=me?[CC[1],'#f4f4f2',CC[0],CC[0]][fit]:kit?k.c2:young?'#1b2229':o.nr?'#8d95a3':o.stripe||mixC(o.shirt,lum(o.shirt)>.45?'#000000':'#ffffff',.16);
  const boots=o.nr?['#16191c','#f4f4f2','#16191c','#ff5a36','#16191c','#c8f03c','#2b7de0'][o.nr%7]:me&&(fit===1||fit===2)?'#2a1c14':'#1b1e22';
  const P=[tint,o.shirt,trim,o.shorts||'#1d2228',o.socks||o.shirt,o.skin,hs===6?o.skin:o.hair,boots,o.nr||(o.track&&fit<1)?'#f4f4f2':boots,'#1d1712',me&&o.cap?CC[0]:'#1b2229','#8c4a3c',me&&o.cap?CC[1]:'#1b2229',v.be===1?mixC(o.hair,o.skin,.55):o.hair].map(gcL);
  P[8].multiplyScalar(.92);
  const [m,d]=gcMats(c,{uP:{value:P},uCell:{value:cell},uNum:{value:gcNum(o.nr)},uNc:{value:gcL(o.numCol||'#ffffff')},uNo:{value:gcL(o.shirt)}});
  c.geo=gcGeo(v);const b=c.body=new THREE.Mesh(GC.lo?c.geo.lo:c.geo.hi,m);b.customDepthMaterial=d;b.castShadow=true;b.userData.noBake=1;G.add(b);
  G.scale.setScalar((o.scale||1)*1.05);return c};
function gcFree(c){if(c&&c.body){c.body.material.dispose();c.body.customDepthMaterial.dispose()}}
/* the manager keeps hair, beard, glasses and clothes chosen in the wizard */
{const _m=meLook;meLook=function(){const o=_m.apply(this,arguments),m=mgr();if(m){o.m=m;o.hair=m.hair}return o};
 const _d=meDress;meDress=function(){const old=T.me&&T.me.c,r=_d.apply(this,arguments);if(old&&T.me.c!==old)gcFree(old);return r};
 const _r=respawnPlayers;respawnPlayers=function(){const old=Object.values(T.pl).map(e=>e.c),r=_r.apply(this,arguments);old.forEach(gcFree);return r}}
makeGhost=function(){const c=T.me.c,g=new THREE.Mesh(c.body.geometry,new THREE.MeshBasicMaterial({color:'#ffc43a',transparent:true,opacity:.55,depthTest:false,depthWrite:false}));
  if(T.meGhost)T.meGhost.forEach(x=>{x.parent&&x.parent.remove(x);x.material.dispose()});g.material.userData={uB:c.body.material.userData.uB,uK:c.body.material.userData.uK};g.material.onBeforeCompile=gcHookBasic;
  g.userData.ghost=1;g.renderOrder=999;g.visible=false;c.body.add(g);T.meGhost=[g]};
{const _g=gdMower;gdMower=function(){const had=GD.mesh,_mk=makeChar;let dr=null;if(!had)makeChar=o=>dr=_mk(o);let r;try{r=_g.apply(this,arguments)}finally{makeChar=_mk}if(dr)dr.K.set(1.4,1.4,.3,.3);return r}}
/* ---- movement ---- */
const gcJoint=['L','R','A1','A2','head','torso'],gcE=new THREE.Euler(),gcV=new THREE.Vector3();
const gcSm=(a,b,x)=>{const t=x<=a?0:x>=b?1:(x-a)/(b-a);return t*t*(3-2*t)};
function gcState(e){return e.gc=e.gc||{r:new Float32Array(22),k:new Float32Array(4),on:false,fresh:false,ph:Math.random()*6,m:0,s:0,kick:0,ball:false,idle:0}}
function gcBall(e){if(!e.jb){e.jb=new THREE.Mesh(BALLG,BALLM);e.jb.castShadow=true;e.jb.scale.setScalar(1.15);e.jb.gc=1;e.G.add(e.jb)}return e.jb}
{const _up=Ent.prototype.update;Ent.prototype.update=function(dt,t){const c=this.c,g=gcState(this);
  /* every pose is written anew each frame, so start from a clean body */
  c.L.rotation.set(0,0,0);c.R.rotation.set(0,0,0);c.A1.rotation.set(0,0,0);c.A2.rotation.set(0,0,0);c.head.rotation.set(0,0,0);c.torso.rotation.set(0,0,0);if(g.ball){g.ball=false;this.jb.visible=false}
  const w0=this.walk,mv=_up.call(this,dt,t);gcAnim(this,g,dt,t,mv,this.walk-w0);g.fresh=true;return mv}}
function gcAnim(e,g,dt,t,mv,d){const c=e.c,K=g.k,rm=GC.rm.matches,q=Math.min(1,dt*8);K[0]=K[1]=.04;K[2]=K[3]=.14;g.m+=((mv?1:0)-g.m)*q;if(dt>0)g.s+=((mv?d/dt:0)-g.s)*q;
  if(e.ride){if(e.ride==='bike'){K[0]=Math.max(.15,.35-c.L.rotation.x*1.15);K[1]=Math.max(.15,.35-c.R.rotation.x*1.15);K[2]=K[3]=.25;c.torso.rotation.x=.22}else{K[0]=K[1]=1.45;K[2]=K[3]=.35}return}
  if(mv){const r=gcSm(3.7,5.8,g.s),s=Math.min(1,g.s/1.4);g.ph+=d*(2.35-.95*r);const sn=Math.sin(g.ph),cs=Math.cos(g.ph),A=(.44+.36*r)*s,B=(.42+.5*r)*s;
    c.L.rotation.x=sn*A-r*.12;c.R.rotation.x=-sn*A-r*.12;c.A1.rotation.x=-sn*B;c.A2.rotation.x=sn*B;K[0]=.06+(.55+1*r)*s*Math.max(0,-cs)+r*.15;K[1]=.06+(.55+1*r)*s*Math.max(0,cs)+r*.15;K[2]=K[3]=.22+1.2*r;
    c.A1.rotation.z=-.05-r*.1;c.A2.rotation.z=.05+r*.1;c.torso.rotation.x=.03+.17*r;c.head.rotation.x=-.08*r;
    if(!rm){c.torso.rotation.y=sn*(.09+.09*r);c.torso.rotation.z=sn*.035;c.head.rotation.z=-sn*.015;e.G.position.y=cs*cs*(.018+.06*r)*s*g.m}return}
  if(e.act==='cheer'){K[2]=K[3]=.25;return}
  if(e.greetT&&t<e.greetT){K[3]=.5;return}
  if(rm){c.head.rotation.y=0;return}
  c.torso.rotation.x=Math.sin(t*1.7+e.ph)*.012;
  if(e.act||e.hold||e.lact||e.pact||e.drill||e.lineup||e.evWalk||e.prop)return;
  /* idle: every few seconds another stance */
  const n=Math.floor(t/7+e.ph*3.1),f=(t/7+e.ph*3.1)-n;let h=(Math.sin(n*12.9898+e.ph*78.233)*43758.5453)%1;if(h<0)h+=1;const mine=e.kind==='pl';
  if(h<.2){c.A1.rotation.set(.5,.95,-.62);c.A2.rotation.set(.5,-.95,.62);K[2]=K[3]=1.35;c.L.rotation.z=-.07;c.R.rotation.z=.07}
  else if(h<.38){if(mine){c.A1.rotation.set(-.42,1.05,0);c.A2.rotation.set(-.3,-1.05,0);K[2]=K[3]=1.5}else{c.A1.rotation.set(.55,1.2,0);c.A2.rotation.set(.6,-1.2,0);K[2]=K[3]=1.05}c.torso.rotation.x=-.03;c.L.rotation.x=.05;c.R.rotation.x=-.06}
  else if(h<.52){const y=Math.sin(f*Math.PI*2);c.head.rotation.y=y*.75;c.torso.rotation.y=y*.2;K[0]=.16}
  else if(h<.66&&mine){const b=Math.sin(f*Math.PI);c.A1.rotation.set(-2.75*b,0,.25*b);c.A2.rotation.z=.3*b;c.torso.rotation.z=-.2*b;K[2]=.9*b+.14}
  else if(h<.8&&mine){const b=Math.min(1,Math.sin(f*Math.PI)*3);c.R.rotation.x=.25*b;K[1]=2.1*b;c.A2.rotation.x=.5*b;c.A1.rotation.z=-.5*b;K[0]=.1}
  else if(mine&&GC.nb<4&&e.x>PITCH.x0&&e.x<PITCH.x1&&e.z>PITCH.z0&&e.z<PITCH.z1){GC.nb++;const b=gcBall(e),r=Math.sin(t*2.2+e.ph)*.06;g.ball=b.visible=true;b.position.set(.13,.145,.27+r);b.rotation.set(r*6,.4,0);c.R.rotation.x=-.52-r*.6;K[1]=.62;c.L.rotation.x=.04;c.head.rotation.x=.22;c.A1.rotation.z=-.12;c.A2.rotation.z=.16}}
/* last step before the picture: bend knees and elbows to the pose, blend, hang arms and head on the leaning trunk */
function gcFinish(dt){GC.nb=0;const lo=CAM.vz>1.15&&!WZ,k=1-Math.exp(-dt*19),E=T.ents;if(lo!==GC.lo)GC.lo=lo;
  for(let i=0;i<E.length;i++){const e=E[i],g=e.gc,c=e.c;if(!g||!g.fresh||!c.body)continue;g.fresh=false;if(!e.G.visible){g.on=false;continue}
    const ge=lo?c.geo.lo:c.geo.hi;if(c.body.geometry!==ge){c.body.geometry=ge;if(e===T.me&&T.meGhost)T.meGhost[0].geometry=ge}
    const K=g.k,a=e.lact||e.pact,L=c.L.rotation,R=c.R.rotation;
    if(L.x<-.3&&Math.abs(L.x-R.x)<.02)K[0]=K[1]=a==='squat'?-2*L.x:-L.x;
    if(a&&g.m<.5&&!e.hold){if(a==='talk'){K[2]=.75;K[3]=1.05}else if(a==='clap')K[2]=K[3]=.75;else if(a==='photo')K[2]=K[3]=.5;else if(a==='lift')K[2]=K[3]=Math.max(.1,1.9+c.A1.rotation.x*.62);else if(a==='stretch')K[2]=K[3]=.35;else if(a==='pad'||a==='tab'||a==='clip'){c.A1.rotation.x=-.75;c.A1.rotation.z=.3;K[2]=1}else if(a==='juggle')K[1]=-R.x*.7+.1}
    if(e.drill&&g.m<.4&&(e.dpose==='ready'||e.dpose==='keeper')&&!(e.kickT&&DR.t<e.kickT)){L.x-=.26;R.x-=.26;K[0]=K[1]=.52;c.torso.rotation.x=.12;K[2]=K[3]=.55}
    if(g.kick>0){g.kick=Math.max(0,g.kick-dt/.38);const s=Math.sin(Math.min(1,g.kick*1.35)*Math.PI/2);R.x=-1.15*s;K[1]=.2;c.A1.rotation.x=-.7*s;c.A2.rotation.x=.5*s}
    if(e.prop)K[3]=0;
    const r=g.r,q=g.on?k:1;for(let j=0;j<6;j++){const o=c[gcJoint[j]].rotation,n=j*3;r[n]+=(o.x-r[n])*q;r[n+1]+=(o.y-r[n+1])*q;r[n+2]+=(o.z-r[n+2])*q;o.set(r[n],r[n+1],r[n+2])}
    r[18]+=(K[0]-r[18])*q;r[19]+=(K[1]-r[19])*q;r[20]+=(K[2]-r[20])*q;r[21]+=(K[3]-r[21])*q;c.K.set(r[18],r[19],r[20],r[21]);g.on=true;
    const ty=c.torso.position.y;c.A1.position.copy(gcV.set(-.33,.27,0).applyEuler(c.torso.rotation));c.A1.position.y+=ty;c.A2.position.copy(gcV.set(.33,.27,0).applyEuler(c.torso.rotation));c.A2.position.y+=ty;c.head.position.copy(gcV.set(0,.54,0).applyEuler(c.torso.rotation));c.head.position.y+=ty;
    if(e.jb&&!e.jb.gc){e.jb.geometry.dispose();e.jb.geometry=BALLG;e.jb.material=BALLM;e.jb.scale.setScalar(1.15);e.jb.gc=1}
    if(e.jb&&e.jb.visible&&!g.ball)e.jb.rotation.x+=dt*5}}
{const _c=updateCam;updateCam=function(dt){gcFinish(dt);return _c.apply(this,arguments)}}
/* ---- balls: classic patches, rolling the way they travel ---- */
{const t=cvTex(256,128,(g,W,H)=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,W,H);const w=x=>x<0?x+W:x>=W?x-W:x,ph=(1+Math.sqrt(5))/2,V=[];for(const a of [-1,1])for(const b of [-ph,ph])V.push([0,a,b],[a,b,0],[b,0,a]);
    const im=g.getImageData(0,0,W,H),l=Math.hypot(1,ph);V.forEach(v=>{for(let i=0;i<3;i++)v[i]/=l});
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const th=(y+.5)/H*Math.PI,p=(x+.5)/W*Math.PI*2,X=-Math.cos(p)*Math.sin(th),Y=Math.cos(th),Z=Math.sin(p)*Math.sin(th);let a=-1,b=-1;for(const v of V){const d=X*v[0]+Y*v[1]+Z*v[2];if(d>a){b=a;a=d}else if(d>b)b=d}
      const i=(y*W+x)*4,s=a>.936?34:a-b<.03?168:0;if(s){im.data[i]=s;im.data[i+1]=s+2;im.data[i+2]=s+6}}g.putImageData(im,0,0)});BALLM.map=t;BALLM.color.set('#ffffff');BALLM.roughness=.42;BALLM.needsUpdate=true}
{const _k=kickBall;kickBall=function(a,b){const r=_k.apply(this,arguments);LIFE.balls.forEach(m=>{if(!m.gc){m.gc=new THREE.Vector3();m.g.geometry.dispose();m.g.geometry=BALLG;m.g.material=BALLM;m.g.scale.setScalar(1.25)}if(m.on&&m.a===a){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;m.gc.set(dz/l,0,-dx/l);m.sp=l/Math.max(.1,m.dur)/.1625*.6}});
    for(const e of T.ents)if(e.gc&&e.x===a[0]&&e.z===a[1]&&!(e.kickT&&DR.t<e.kickT))e.gc.kick=1;return r};
 const _t=tickBalls;tickBalls=function(dt){_t.apply(this,arguments);const B=LIFE.balls;for(let i=0;i<B.length;i++)if(B[i].on&&B[i].gc)B[i].g.rotateOnWorldAxis(B[i].gc,B[i].sp*dt)}}
/* ---- birds: one mesh for the flock, wings beat in the shader ---- */
const gcBd={m:null,u:{value:0}};
birds=function(){if(LIFE.birds)return;if(!gcBd.m){const p=[],w=[];for(let i=0;i<7;i++){const x=-Math.abs(i-3)*1.4,z=(i-3)*1.3,s=.85+(i%3)*.1,v=(a,b,c)=>{p.push(x+a*s,0,z+b*s);w.push(c,i*1.7)};
      v(.42,0,0);v(-.42,-.06,0);v(-.42,.06,0);for(const q of [-1,1]){v(.2,0,0);v(.02,q*.42,.55);v(-.2,0,0);v(.02,q*.42,.55);v(-.16,q*.85,1);v(-.2,0,0);v(.2,0,0);v(-.16,q*.85,1);v(.02,q*.42,.55)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(w,2));const m=new THREE.MeshBasicMaterial({color:'#2b2f36',side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=gcBd.u;sh.vertexShader='attribute vec2 aW;uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float bt=sin(uT*9.+aW.y);transformed.y+=aW.x*bt*.42-abs(aW.x*aW.x)*.12;')};gcBd.m=new THREE.Mesh(g,m)}
  const G=gcBd.m,a=R()*6.28,cx=T.me.x,cz=T.me.z;G.position.set(cx-Math.cos(a)*120,24,cz-Math.sin(a)*120);G.userData.v=[Math.cos(a)*18,Math.sin(a)*18];G.rotation.y=Math.atan2(Math.cos(a),Math.sin(a))-Math.PI/2;T.sc.add(G);LIFE.birds=G;LIFE.birdLife=14};
tickBirds=function(dt){const G=LIFE.birds;gcBd.u.value+=dt;G.position.x+=G.userData.v[0]*dt;G.position.z+=G.userData.v[1]*dt;G.position.y=24+Math.sin(gcBd.u.value*.8)*.6;LIFE.birdLife-=dt;if(LIFE.birdLife<0){T.sc.remove(G);LIFE.birds=null}};
