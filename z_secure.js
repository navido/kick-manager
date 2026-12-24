/* ===== Security: the grounds close themselves off as the club climbs. Fence, gate, cameras, guards, VIP car park ===== */
const SEC={f:0,g:null,arms:[],open:0,cams:null,t:0,roof:[],cam:0,lvl:0};
const SECZ=102.5,SECX=[25.3,34.7],secOn=()=>lvl()<=3,secVip=()=>lvl()<=1;
/* fence line, corner by corner; the driveway stays free */
const SECP=[[SECX[0],SECZ],[21,SECZ],[21,124],[-83.2,124],[-83.2,-71],[103.2,-71],[103.2,SECZ],[SECX[1],SECZ]];
const secStars=()=>typeof bkStars==='function'?bkStars('sec'):0,secN=()=>({2:2,1:4}[lvl()]||0);
/* ---- trees make room for the fence and the car park ---- */
{const _t=town;town=function(){let n=0;const fix=(t)=>{const [x,z]=t;if(x>43&&x<105&&z>76&&z<108||x>19&&x<44&&z>90&&z<116){t[0]=41+(n*7.3)%60;t[1]=119+(n*3)%4;n++;return}
    for(let i=1;i<SECP.length;i++){const [a,b]=SECP[i-1],[c,d]=SECP[i],q=2.6;if(a===c){if(Math.abs(x-a)<q&&z>Math.min(b,d)-q&&z<Math.max(b,d)+q)t[0]=a+(a>21?-3:a===21?-3.4:3)}else if(Math.abs(z-b)<q&&x>Math.min(a,c)-q&&x<Math.max(a,c)+q)t[1]=b+(b>0?-3:3)}};
  TREES.forEach(fix);if(typeof GN!=='undefined')GN.trees.forEach(fix);return _t.apply(this,arguments)}}
/* ---- materials ---- */
let secBarM=null;function secBars(){if(secBarM)return secBarM;const t=cvTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*16+5,q=g.createLinearGradient(x,0,x+6,0);q.addColorStop(0,'#59636c');q.addColorStop(.5,'#8a959e');q.addColorStop(1,'#39414a');g.fillStyle=q;g.fillRect(x,0,6,h)}},true);
  secBarM=new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false});secBarM.userData.gbShare=1;return secBarM}
function secPlane(G,w,h,x,y,z,m,ry){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);if(ry)p.rotation.y=ry;p.userData.noBake=1;G.add(p);return p}
/* bars of the whole fence in one mesh */
function secBarMesh(G,runs,h){const P=[],U=[],N=[];runs.forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),nx=-(d-b)/L,nz=(c-a)/L,q=[[a,.18,b,0,0],[c,.18,d,L/1.3,0],[c,h-.12,d,L/1.3,1],[a,.18,b,0,0],[c,h-.12,d,L/1.3,1],[a,h-.12,b,0,1]];q.forEach(v=>{P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);N.push(nx,.4,nz)})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const m=new THREE.Mesh(g,secBars());m.receiveShadow=true;m.userData.noBake=1;m.raycast=()=>{};G.add(m)}
/* ---- fence, gate, gatehouse ---- */
function secFence(){const L=lvl(),H=L===1?2.7:2.4,G=new THREE.Group();T.dyn.add(G);const B=GB(),st=gb_lin('#3b444c'),lt=gb_lin('#6d7881'),runs=[];
  for(let i=1;i<SECP.length;i++){const [a,b]=SECP[i-1],[c,d]=SECP[i];let pts=[[a,b,c,d]];if(L===1&&i===7)pts=[[a,b,51,d]];if(L===1&&i===1)pts=[];
    pts.forEach(([a,b,c,d])=>{const D=Math.hypot(c-a,d-b),n=Math.round(D/3.1),ho=b===d;runs.push([a,b,c,d]);for(let k=0;k<=n;k++)B.box(a+(c-a)*k/n,0,b+(d-b)*k/n,.13,H+.08,.13,st,{ao:.7});
      const cx=(a+c)/2,cz=(b+d)/2,X=ho?D:.07,Z=ho?.07:D;B.box(cx,.12,cz,X,.08,Z,st);B.box(cx,H-.14,cz,X,.1,Z,lt);B.box(cx,0,cz,ho?D:.3,.12,ho?.3:D,gb_lin('#a8a296'))});
    const x0=Math.min(a,c)-.15,x1=Math.max(a,c)+.15,z0=Math.min(b,d)-.15,z1=Math.max(b,d)+.15;/* long lines in pieces, so contact shadows stay off */solidBox(x0,z0,x1,z1)}
  secBarMesh(G,runs,H);
  /* gate pillars and name beam */
  const pc=gb_lin(L===1?'#eceff0':'#4a545c');for(const x of SECX){B.box(x,0,SECZ,.9,3.5,.9,pc,{ao:.7});B.box(x,3.5,SECZ,1.05,.14,1.05,gb_cc(0,1.1));B.box(x,2.75,SECZ+.46,.5,.16,.05,[1,.97,.9],{cell:GBCELL.lamp});solidBox(x-.5,SECZ-.5,x+.5,SECZ+.5)}
  if(L<=2){B.box(30,4.4,SECZ,10.6,1.25,.5,gb_cc(0,1),{bt:1});for(const x of SECX)B.box(x,3.6,SECZ,.4,.9,.4,st);B.box(30,5.65,SECZ,10.9,.12,.7,gb_cc(1,1));gbSign(G,CLUB.toUpperCase(),CC[0],CC[1],9.6,1.05,30,5.02,SECZ+.27);
    B.box(30,0,100.4,.9,.2,3,gb_lin('#d5cfc2'),{ts:'pave'})}
  else gbSign(G,'PLAYERS & STAFF','#1b2229','#ffffff',3.6,.75,21+2.15,1.5,SECZ+.12);
  if(L===1){/* louvres and glass at the front, turnstiles for people */
    for(let x=35.4;x<51;x+=.62)B.box(x,.1,SECZ,.1,H+.25,.36,Math.round((x-35.4)/.62)%6<2?gb_cc(0,1.1):gb_lin('#e8ebec'),{ry:.5});B.box(43.1,0,SECZ,16,.2,.6,gb_lin('#b9b4a8'));B.box(43.1,H+.3,SECZ,16.2,.14,.55,st);for(let i=0;i<4;i++)secPlane(G,3.8,H-.3,37.2+i*3.95,H/2+.1,SECZ-.22,glassM());
    B.box(23.1,3.05,SECZ-.2,5,.24,2.4,gb_cc(0,1.1),{bt:1,t:gb_lin('#8d9398')});for(const x of [21.3,22.7,24.1])B.box(x,0,SECZ-.1,.24,3.05,1.3,gb_lin('#cfd5d8'),{ao:.7});for(const x of [22,23.4]){for(const s of [1,-1])B.quad([x-.58,.05,SECZ+s*.05],[x+.58,.05,SECZ+s*.05],[x+.58,2.4,SECZ+s*.05],[x-.58,2.4,SECZ+s*.05],[1,1,1],null,GBCELL.turn,[0,0,s])}
    B.quad([21.2,3.04,SECZ],[24.9,3.04,SECZ],[24.9,3.04,SECZ+.5],[21.2,3.04,SECZ+.5],[1,1,1],null,GBCELL.lamp,[0,-1,0])}
  B.mesh(G);
  /* moving parts */
  SEC.arms=[];if(L===3){for(const s of [-1,1]){const g=new THREE.Group();g.position.set(30+s*2.35,0,SECZ-.32);T.dyn.add(g);const b=GB();for(const y of [.14,2.1])b.box(0,y,0,4.6,.1,.08,lt);for(const x of [-2.26,2.26])b.box(x,.1,0,.1,2.1,.1,st);b.mesh(g);const p=secPlane(g,4.5,1.95,0,1.15,0,secBars());p.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2===0)a[i]=v*3.4});g.traverse(m=>{m.userData.noBake=1});g.userData.noBake=1;SEC.arms.push({g,s,x0:30+s*2.35,k:'slide'})}}
  else for(const s of [-1,1]){const x=30+s*4.35;B0(G,x,100.4);const g=new THREE.Group();g.position.set(x,1.05,100.4);T.dyn.add(g);const b=GB();for(let i=0;i<7;i++)b.box(-s*(.35+i*.58),-.06,0,.58,.13,.1,i%2?gb_lin('#d8322c'):gb_lin('#f7f5ef'),{bt:1});b.box(s*.45,-.12,0,.6,.26,.24,st,{bt:1});b.mesh(g);g.traverse(m=>{m.userData.noBake=1});g.userData.noBake=1;SEC.arms.push({g,s,k:'arm'})}
  /* gatehouse */
  if(L<=2){const h=house({key:'gate',dyn:1,x:39.4,z:96.4,w:6.4,d:5,h:3.3,roof:'flat',roofCol:CC[0],wall:'#e9ecec',sign:'SECURITY',signBg:'#1b2229',noPlant:1});}
  tagSite(G,'gate');G.userData.site='gate';G.userData.dyn=true;T.pick.push(G);T.sites.gate={key:'gate',x:36.4,z:93,sec:1};
  if(L===3)T.sites.gate={key:'gate',x:36.6,z:99.5,sec:1}}
function B0(G,x,z){const b=GB();b.box(x,0,z,.55,1.15,.5,gb_lin('#f2b632'),{ao:.7,t:gb_lin('#39424a')});b.mesh(G)}
/* ---- camera masts ---- */
const SECC=[[24.4,101],[45.2,101],[-81.8,-69.6],[101.8,-69.6],[-81.8,122.4],[101.8,30],[-81.8,2],[20,-69.6],[60,-69.6],[101.9,-20],[101.7,76],[-30,122.4]];
function secCams(){SEC.cams=null;if(lvl()>2)return;const n=lvl()===1?12:6,G=new THREE.Group(),B=GB(),m=gb_lin('#4a545c');T.dyn.add(G);for(let i=0;i<n;i++){const [x,z]=SECC[i];B.cyl(x,0,z,.13,.08,5.2,6,m,{ao:.6});B.box(x,0,z,.5,.16,.5,gb_lin('#a8a296'));B.box(x,5.1,z,.3,.12,.3,m)}B.mesh(G);
  const g=new THREE.BoxGeometry(.3,.28,.8).translate(0,0,.22),h=new THREE.InstancedMesh(g,LM('#eef1f2'),n),l=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.12,.05).translate(0,.02,.63),new THREE.MeshBasicMaterial({color:'#11161a'}),n),r=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,6,5).translate(0,.24,-.05),new THREE.MeshBasicMaterial({color:'#ff2a1c'}),n);h.castShadow=true;
  [h,l,r].forEach(q=>{q.frustumCulled=false;q.raycast=()=>{};T.dyn.add(q)});SEC.cams={n,h,l,r}}
const secO=typeof THREE!=='undefined'?new THREE.Object3D():null;
function secCamTick(){const C=SEC.cams;if(!C)return;const t=SEC.t;for(let i=0;i<C.n;i++){const [x,z]=SECC[i];secO.position.set(x,5.4,z);secO.rotation.set(.35,Math.atan2(8-x,10-z)+Math.sin(t*.45+i*1.7)*.75,0,'YXZ');secO.scale.setScalar(1);secO.updateMatrix();C.h.setMatrixAt(i,secO.matrix);C.l.setMatrixAt(i,secO.matrix);if((t*1.1+i*.37)%1>.3)secO.scale.setScalar(.01);secO.updateMatrix();C.r.setMatrixAt(i,secO.matrix)}[C.h,C.l,C.r].forEach(m=>{m.instanceMatrix.needsUpdate=true})}
/* ---- VIP car park: players' cars on the ground floor, storeys above, spiral ramp ---- */
const VPA=88.6,VPX=i=>54.5+i*3.2,VPSLOT=[];for(let i=0;i<13;i++)VPSLOT.push([VPX(i),95.2,Math.PI]);for(let i=0;i<13;i++)if(i!==2)VPSLOT.push([VPX(i),82.5,0]);
function secGarage(){if(!secVip()){delete T.sites.garage;return}const G=grp('garage'),B=GB(),wh=gb_lin('#eef0ee'),con=gb_lin('#b9bcbc'),dk=gb_lin('#363f46'),X0=51,X1=95,Z0=79,Z1=91.6,cx=73,cw=44;
  /* asphalt, bays, spur road */
  const at=T.X.asph.clone();at.needsUpdate=true;at.repeat.set(8,4);flat(46,21,new THREE.MeshLambertMaterial({map:at}),73.5,89.3,.05,0,G);const a2=T.X.asph.clone();a2.needsUpdate=true;a2.repeat.set(3,1);flat(18,7,new THREE.MeshLambertMaterial({map:a2}),42.6,VPA,.045,0,G);
  for(let i=0;i<=13;i++)for(const z of [82.3,95.2])B.box(52.9+i*3.2,.05,z,.12,.02,5.2,gb_lin('#f1ede2'));for(let i=0;i<8;i++)B.box(38+i*7,.05,VPA,2.6,.02,.14,gb_lin('#f1ede2'));
  /* ground floor: wall at the back with a way out to the park, columns */
  for(const [a,b] of [[X0,58.6],[63.2,X1]])B.box((a+b)/2,0,Z0,b-a,3.4,.3,con,{ao:.6});B.box(X1,0,85.3,.3,3.4,12.6,con,{ao:.6});
  for(let i=0;i<=6;i++)for(const z of [85.4,Z1-.3])B.box(52.9+i*6.4+(i===6?1.6:0),0,z,.45,3.4,.45,wh,{ao:.6});
  B.quad([X0+.6,3.38,86.3],[X1-.6,3.38,86.3],[X1-.6,3.38,86.7],[X0+.6,3.38,86.7],[1,1,1],null,GBCELL.lamp,[0,-1,0]);
  /* storeys */
  for(let f=0;f<3;f++){const y=3.4+f*3.1;B.box(cx,y,85.3,cw+.6,.4,Z1-Z0+.6,wh,{bt:1,t:f===2?gb_lin('#9da3a4'):con});B.box(cx,y+.02,Z1+.33,cw+.6,.34,.06,gb_cc(0,1.1));
    if(f<2){B.box(cx,y+.4,85.3,cw-1.4,2.7,Z1-Z0-2.4,gb_lin('#59626a'),{ao:.7});B.box(cx,y+2.7,Z1-.9,cw-1.6,.14,.1,[1,.96,.86],{cell:GBCELL.lamp});
      for(let i=0;i<14;i++){const x=X0+2.4+i*3.02,z=Z1-1.17;B.quad([x-1.35,y+.55,z],[x+1.35,y+.55,z],[x+1.35,y+2.5,z],[x-1.35,y+2.5,z],[1,.98,.94],null,GBCELL[i%3?'win0':'win1'],[0,0,1])}
      for(let i=0;i<54;i++){const q=(i*7+f*5)%9;if(q<3)continue;B.box(X0+.5+i*.81,y+.4,Z1+.1,.13,2.7,.5,q>6?gb_cc(0,1.05):q===3?gb_lin('#c0864f'):wh)}for(let i=0;i<15;i++)B.box(X1+.1,y+.4,Z0+.5+i*.84,.5,2.7,.13,i%4?wh:gb_cc(0,1.05));
      secPlane(G,cw-.6,2.7,cx,y+1.75,Z1-.35,glassM());secPlane(G,Z1-Z0-.6,2.7,X1-.35,y+1.75,85.3,glassM(),Math.PI/2)}}
  /* open top deck */
  {const y=10;for(const z of [Z0-.1,Z1+.1])B.box(cx,y,z,cw+.6,.9,.16,wh);for(const x of [X0-.1])B.box(x,y,85.3,.16,.9,Z1-Z0,wh);B.box(X1+.1,y,81,.16,.9,4,wh);for(let i=0;i<10;i++)B.box(56+i*3.4,y,88.9,.1,.02,4.6,gb_lin('#f4f1e8'));for(let i=0;i<9;i++){B.box(57+i*4.1,y,80,3.4,.5,1,gb_lin('#8b6a4c'),{t:gb_lin('#3d2f24')});for(let k=0;k<3;k++)B.blob(56+i*4.1+k,y+.75,80,.5,.9,gb_lin(['#4c8a3c','#5c9a46','#79a94f'][(i+k)%3]))}}
  /* glass canopy over the front bays */
  B.box(cx,3.42,99,cw+.6,.2,.2,dk);for(let i=0;i<=6;i++){const x=52.9+i*6.4+(i===6?1.6:0);B.box(x,0,99,.18,3.42,.18,dk,{ao:.7});B.beam([x,3.55,Z1+.2],[x,3.5,99.1],.09,dk)}{const p=secPlane(G,cw,7.3,cx,3.66,95.3,SEC.gm||(SEC.gm=new THREE.MeshLambertMaterial({color:'#dff1f8',transparent:true,opacity:.2,depthWrite:false})));B.box(cx,3.3,99.13,cw,.1,.06,[1,.97,.9],{cell:GBCELL.lamp});B.box(cx,3.3,Z1+.36,cw,.12,.06,[1,.97,.9],{cell:GBCELL.lamp});p.rotation.x=-Math.PI/2}
  /* stair tower with the crest */
  B.box(49,0,81.2,4,13.4,4.6,gb_cc(0,1.02),{ao:.75,t:gb_lin('#9da3a4')});B.box(49,13.4,81.2,4.3,.25,4.9,gb_cc(1,1));B.box(51.02,1,81.2,.06,11,1.1,[.95,.93,.86],{cell:GBCELL.win0});B.quad([48,.05,83.54],[50,.05,83.54],[50,2.5,83.54],[48,2.5,83.54],[1,1,1],null,GBCELL.door);
  {const c=cvTex(256,256,(g,W)=>{drawCrest(g,W/2,W/2-4,W*.84,CC[0],CC[1],S.club.crest,CLUB)}),mk=()=>new THREE.MeshBasicMaterial({map:c,transparent:true,color:'#ececec'}),m=mk();SEC.crest=c;secPlane(G,3.4,3.4,49,10.9,83.56,m);secPlane(G,3.4,3.4,51.06,10.9,81.2,m,Math.PI/2)}
  gbSign(G,'VIP PLAYERS PARKING','#14181b','#ffffff',15,1.5,73,11.2,Z1+.42);for(const x of [67,79])B.box(x,10.2,Z1+.25,.16,1.2,.16,dk);B.box(73,10.35,Z1+.28,15.3,1.7,.1,gb_cc(1,1));
  /* spiral ramp */
  {const px=98.7,pz=87,r0=1.2,r1=3.7,N=22,T0=6.283,tot=Math.round(N*3.22);for(let i=0;i<tot;i++){const a=Math.PI+i/N*T0,e=Math.PI+(i+1)/N*T0,y=.1+i/N*3.1,Y=.1+(i+1)/N*3.1,p=(q,r,h)=>[px+Math.cos(q)*r,h,pz+Math.sin(q)*r];B.quad(p(a,r0,y),p(a,r1,y),p(e,r1,Y),p(e,r0,Y),con,null,null,[0,1,0]);const o=[Math.cos(a),0,Math.sin(a)];B.quad(p(a,r1,y-.35),p(e,r1,Y-.35),p(e,r1,Y+.75),p(a,r1,y+.75),i%6<3?gb_cc(0,1.05):wh,null,null,o);B.quad(p(a,r1-.12,y),p(e,r1-.12,Y),p(e,r1-.12,Y+.75),p(a,r1-.12,y+.75),gb_sh(wh,.8),null,null,o.map(v=>-v));B.quad(p(a,r1,y+.75),p(e,r1,Y+.75),p(e,r1-.12,Y+.75),p(a,r1-.12,y+.75),wh,null,null,[0,1,0])}B.cyl(px,0,pz,r0,r0,11.4,14,con,{ao:.6,cap:1})}
  /* small sign at the entry, footpath to the park */
  B.box(48.3,0,94,.16,2.3,.16,dk);gbSign(G,'VIP','#14181b','#ffc43a',1.5,.8,48.3,2.2,94.1);
  B.mesh(G);seg(G,60.9,79.2,60.9,74,2.4,.044);tagSite(G,'garage');
  solidBox(X0,Z0-.2,58.6,Z0+.2);solidBox(63.2,Z0-.2,X1,Z0+.2);solidBox(X1-.2,Z0,X1+.2,Z1);solidBox(47,78.9,51,83.5);solidBox(95,83.2,102.4,90.8);
  T.sites.garage={key:'garage',x:46.5,z:85.5}}
/* a few classic cars on the top deck stay in the scene, only shown when the building stands */
function secRoof(){const on=secVip();if(on&&!SEC.roof.length){[['suv','#e7e7e2',57.7],['saloon','#7a1f1f',64.5],['coupe','#1f4fa8',67.9],['estate','#5b6066',78.1],['super','#f2c200',84.9]].forEach(([k,c,x],i)=>{const n=GL_.cars.length,g=carMesh(k,c);GL_.cars.length=n;g.position.set(x,10.05,88.8);g.rotation.y=i%2?Math.PI:0;g.traverse(m=>{m.userData.noBake=1});T.sc.add(g);SEC.roof.push(g)})}SEC.roof.forEach(g=>g.visible=on)}
/* players' cars: other bays, other way out */
const SECOLD=PSLOT.map(p=>p.slice());
{const _e=ensurePCars;ensurePCars=function(){const w=secVip()?VPSLOT:SECOLD;if(PSLOT[0][0]!==w[0][0]){PSLOT.length=0;w.forEach(p=>PSLOT.push(p.slice()));PCTIER=-1}return _e.apply(this,arguments)}}
{const _d=drive;drive=function(g,pts,sp,done){if(secVip()&&pts.length===4){const [a,b,c,d]=pts;
  if(c[0]===EXITX&&b[1]===AISLE&&d[1]===FAR&&a[1]>76)pts=[a,[a[0],VPA+1.1],[46,VPA+1.1],[EXITX,VPA+1.1],d];
  else if(a[0]===ENTX&&b[1]===AISLE&&d[1]>76)pts=[a,[ENTX,VPA-1.1],[46,VPA-1.1],[d[0],VPA-1.1],d]}return _d.call(this,g,pts,sp,done)}}
/* ---- guards ---- */
const SECG=[{n:'Marlon',r:'Gate guard',p:()=>[[36.6,99.2,9,'talk'],[36.2,95,8,'tab'],[37,100.4,8,'point']]},
 {n:'Dunja',r:'Patrol',p:()=>[[-79,96,3,'talk'],[-80,44,2,'point'],[-80,4,3,'tab'],[-80,-52,2,'talk'],[-20,-49,3,'point'],[-80,-52,2,'tab'],[-80,44,2,'talk']]},
 {n:'Reggie',r:'Patrol',p:()=>[[100,62,3,'talk'],[100,10,2,'tab'],[100,-60,3,'point'],[66,-50,3,'talk'],[100,10,2,'point']]},
 {n:'Ife',r:'VIP car park',p:()=>[[47,93,8,'talk'],[60.9,77.4,5,'tab'],[24,96,6,'point'],[44,85,6,'tab']]}];
Object.assign(EXLINES,{guard:['“Badge, please. Only joking, gaffer.”','“Quiet shift. Just how I like it.”','“Bloke in a bush with a camera. He is gone now.”','“Every car in and out is in the book.”']});
function secGuardMake(i){const d=SECG[i],r=rng(i*17+5),def={plan:'guard',id:'sec'+i,name:d.n,role:'Security · '+d.r,gi:i};
  const e=new Ent({kind:'ex',id:def.id,name:d.n,role:def.role,speed:i?2.3:2.6,x:38,z:93,look:{shirt:'#1c2228',shorts:'#1c2228',track:1,skin:SKIN[Math.floor(r()*5)],hair:'#1a1310',hs:i%2?1:0,cap:i%2?0:1}});e.def=def;e.vip=0;
  const vm=LM('#d9e021'),v=mesh(new THREE.BoxGeometry(.5,.44,.34),vm,0,.02,0,{par:e.c.torso}),s=mesh(new THREE.BoxGeometry(.51,.07,.35),LM('#e9eef0'),0,-.06,0,{par:e.c.torso,noCast:true});mesh(new THREE.BoxGeometry(.09,.2,.07),LM('#101316'),.2,.18,.2,{par:e.c.torso,noCast:true});
  if(!SEC.tm){const t=cvTex(128,128,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2-2);q.addColorStop(0,'rgba(255,240,200,1)');q.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});SEC.tm=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});SEC.tm.userData.gbShare=1}
  const l=new THREE.Mesh(new THREE.PlaneGeometry(2.6,5),SEC.tm);l.rotation.x=-Math.PI/2;l.position.set(0,.09,3);l.visible=false;l.raycast=()=>{};e.G.add(l);e.torch=l;e.G.traverse(m=>{if(m.isMesh)m.userData.ent=e});LIFE.ex[def.id]=e;return e}
function secGuards(){if(!LIFE.ok||typeof LIFE.ex!=='object')return;const n=secN();SECG.forEach((d,i)=>{const id='sec'+i,e=LIFE.ex[id];if(i<n&&!e){const q=secGuardMake(i),w=route(q)[0];showEnt(q,w[0],w[1]);q.lifeT=performance.now()/1000+3;q.step=0;q.pact=w[3]}
   else if(i>=n&&e){if(typeof CTX!=='undefined'&&CTX===e)hideCtx();T.sc.remove(e.G);T.ents=T.ents.filter(x=>x!==e);delete LIFE.ex[id]}})}
{const _r=route;route=function(e){if(e.def&&e.def.plan==='guard')return SECG[e.def.gi].p();return _r.apply(this,arguments)};
 const _x=exOn;exOn=function(e){if(e.def&&e.def.plan==='guard')return true;return _x.apply(this,arguments)};
 const _s=lifeSlot;lifeSlot=function(){const aw=Object.values(LIFE.ex).filter(e=>e.def&&e.def.plan==='guard'&&e.away);const r=_s.apply(this,arguments);aw.forEach(e=>{const w=route(e)[0];showEnt(e,w[0],w[1]);e.lifeT=performance.now()/1000+2+R()*3});return r};
 const _i=lifeInit;lifeInit=function(){const r=_i.apply(this,arguments);secGuards();return r}}
/* ---- build with everything else ---- */
{const _x=extraBuild;extraBuild=function(){delete T.sites.gate;delete T.sites.garage;SEC.arms=[];SEC.cams=null;const r=_x.apply(this,arguments);try{if(secOn()){secFence();secCams()}secGarage();if(!DRYB)secRoof()}catch(e){console.error(e)}return r};
 const _b=buildDynamic;buildDynamic=function(){const r=_b.apply(this,arguments);if(!DRYB){SEC.lvl=lvl();SEC.open=0;secArms();secCamTick();secGuards()}return r}}
function secSync(){if(!T.dyn||SEC.lvl===lvl())return;buildDynamic();if(LCUR.v)applyLight(LCUR.v);if(typeof stadPaint==='function')stadPaint();if(T.pl)ensurePCars()}
{const _n=newSeason;newSeason=function(){const r=_n.apply(this,arguments);secSync();return r};const _c=cycleLvl;cycleLvl=function(){const r=_c.apply(this,arguments);secSync();placeForSlot(true);return r}}
/* ---- every frame ---- */
function secArms(){const k=ease(SEC.open);SEC.arms.forEach(a=>{if(a.k==='slide')a.g.position.x=a.x0+a.s*4.5*k;else a.g.rotation.z=-a.s*1.36*k})}
{const _l=leisureTick;leisureTick=function(dt){const r=_l.apply(this,arguments);if(SEC.lvl!==lvl()&&T.pl&&!WZ&&!PAUSE&&!CINE&&!M&&!TR.on)secSync();if(!secOn())return r;SEC.t+=Math.min(dt,.1);
  let w=0;for(const m of MOVERS){const p=m.g.position,v=Math.max(9,m.v*1.1);if(m.g.visible&&Math.abs(p.x-30)<6&&Math.abs(p.z-SECZ)<v+8){w=1;break}}
  if(!w&&T.busG&&Math.abs(T.busG.position.x-30)<6&&Math.abs(T.busG.position.z-SECZ)<14)w=1;const o=SEC.open;SEC.open=clamp(o+(w?dt*1.6:-dt*.7),0,1);if(o!==SEC.open)secArms();secCamTick();
  const dark=!!(LCUR.v&&LCUR.v.lamp);for(let i=0;i<4;i++){const e=LIFE.ex['sec'+i];if(e)e.torch.visible=dark}return r}}
/* ---- context bar, camera room ---- */
{const _x=ctxFor;ctxFor=function(t){if(t&&!t.kind&&t.key==='gate'&&t.sec){const L=lvl();return {title:L===3?'Main gate':'Gatehouse',sub:L===3?'Fence and sliding gate':`${secN()} guards · ${SEC.cams?SEC.cams.n:0} cameras`,acts:[['secinfo','Security','Status',false],['seccam','Cameras',L===3?'from Division Two':'Live view',L===3]],main:'secinfo'}}
  if(t&&!t.kind&&t.key==='garage')return {title:'VIP players parking',sub:'Players drive straight in. No fans, no photographers',acts:[['seccam','Cameras','Live view',false],['kader','Squad','Overview',false]],main:'seccam'};return _x.apply(this,arguments)}}
{const _d=doAct;doAct=function(a){if(a==='secinfo'||a==='seccam'){if(PAUSE)return;hideCtx();return a==='secinfo'?secSheet():secCamSheet(0)}return _d.apply(this,arguments)}}
function secSheet(){const L=lvl(),s=secStars(),row=(t,d,v)=>`<div class="row" style="min-height:0"><span class="ic" style="background:${v?'var(--ok)':'var(--pan3)'}">${v?'✓':'–'}</span><span>${t}<small>${d}</small></span><span></span></div>`;
  openSheet(`<h2>Security</h2><p class="sub">Security grows with the division. You are in ${LVLN[L]}.</p>${row('Fence and gate','Keeps spies and strays out',L<=3)}${row('Gatehouse and guards',L<=2?secN()+' guards, day and night':'From Division Two',L<=2)}${row('Cameras',L<=2?(SEC.cams?SEC.cams.n:0)+' cameras round the grounds':'From Division Two',L<=2)}${row('VIP players parking',L<=1?'Players park inside, out of sight':'From the Top Division',L<=1)}${row('Head of security',s?`${'★'.repeat(s)} · better results when something happens`:'Nobody hired. Incidents cost more',s)}
  ${L<=2?'<button class="btn" data-sec="cam">Look at the cameras</button>':''}<button class="btn ghost" data-close>Close</button>`)}
const SECV=[['Main gate',30,97],['Car park',10,52],['Training pitch',8,-2],['West fence',-72,40],['North fence',10,-58],['VIP parking',74,92]];
function secCamSheet(i,again){const n=SECV.length-(secVip()?0:1);SEC.cam=((i%n)+n)%n;const v=SECV[SEC.cam],sc=sceneAt(v[1],v[2],{el:.72,zoom:.42,frac:.36});const h=`<h2>Camera ${SEC.cam+1} · ${v[0]}</h2><p class="sub">${pick(['All quiet.','Nothing unusual.','A fox. Again.','Two kids asked for autographs. All friendly.','Delivery van logged at the gate.'])}</p><button class="btn" data-sec="next">Next camera</button><button class="btn ghost" data-close>Close</button>`;
  if(again&&SCENE)camTween(sc,900);openSheet(h,{scene:sc,compact:1})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sec]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.sec==='next')return secCamSheet(SEC.cam+1,1);closeSheet().then(()=>setTimeout(()=>secCamSheet(0),60))},true);
/* ---- incidents, better with a good head of security ---- */
const SECE=[
 {who:'co',t:'A man with binoculars stands at the fence. He writes down our set pieces.',get o(){const s=secStars(),v=4+s*3;return [['Security walks him off',{d:v},`+${v} Defence`],['Show him a fake routine',{k:6,d:-3},'+6 Creativity, −3 Defence']]}},
 {who:'wart',t:'A streaker ran across the training pitch. The lads cannot stop laughing.',get o(){const s=secStars();return [['Security ends it quickly',{moral:1+Math.ceil(s/2),fans:1},`Morale +${1+Math.ceil(s/2)}, fans +1`],['Let him finish his lap',{fans:4,c:-4},'Fans +4, Chemistry −4']]}},
 {who:'pl',t:'Autograph hunters wait between the parked cars. Some have climbed over the fence.',get o(){const s=secStars();return [['Sign everything',{fans:5,slot:1},'Fans +5, costs the slot'],['Security leads them out',{fans:s>2?1:-2,heart:.4},(s>2?'Fans +1':'Fans −2')+', the team likes it']]}},
 {who:'praes',t:'A tabloid drone hovers over the grounds and films the session.',get o(){const s=secStars();return [['Security brings it down',{media:s>2?0:-3,d:6+s},`+${6+s} Defence${s>2?'':', media −3'}`],['Wave at it',{media:4,d:-4},'Media +4, −4 Defence']]}}];
{const _m=maybeEvent;maybeEvent=function(){for(let i=EV2.length-1;i>=0;i--)if(SECE.includes(EV2[i]))EV2.splice(i,1);if(secOn())EV2.push(...SECE);return _m.apply(this,arguments)}}
