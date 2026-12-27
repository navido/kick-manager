/* ===== Characters ===== */
function makeChar(o){const G=new THREE.Group();const s=o.scale||1;
  const skin=LM(o.skin),shirt=SM(o.shirt,{roughness:.7}),shorts=LM(o.shorts||'#1d2228'),sock=LM(o.socks||o.shirt);
  const leg=(x)=>{const p=new THREE.Group();p.position.set(x,.95,0);const th=new THREE.Mesh(new THREE.BoxGeometry(.2,.5,.22),shorts);th.position.y=-.2;const sh=new THREE.Mesh(new THREE.BoxGeometry(.17,.5,.18),o.track?shorts:sock);sh.position.y=-.65;const sk=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.3),LM('#111'));sk.position.set(0,-.9,.05);[th,sh,sk].forEach(m=>{m.castShadow=true;p.add(m)});G.add(p);return p};
  const L=leg(-.13),Rl=leg(.13);
  const torso=new THREE.Mesh(new THREE.BoxGeometry(.52,.62,.3),o.tex?new THREE.MeshStandardMaterial({map:o.tex,roughness:.7}):shirt);torso.position.y=1.28;torso.castShadow=true;G.add(torso);
  if(o.stripe){const st=new THREE.Mesh(new THREE.BoxGeometry(.53,.1,.31),LM(o.stripe));st.position.y=1.2;G.add(st)}
  if(o.nr){const nt=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:numTex(o.nr,o.numCol||(o.shirt==='#f2f2f2'||o.shirt==='#f4f4f2'?'#222':'#fff')),transparent:true}));nt.position.set(0,1.32,-.16);nt.rotation.y=Math.PI;G.add(nt)}
  const arm=(x)=>{const p=new THREE.Group();p.position.set(x,1.55,0);const a=new THREE.Mesh(new THREE.BoxGeometry(.13,.55,.15),shirt);a.position.y=-.26;const h=new THREE.Mesh(new THREE.BoxGeometry(.11,.13,.12),skin);h.position.y=-.6;[a,h].forEach(m=>{m.castShadow=true;p.add(m)});G.add(p);return p};
  const A1=arm(-.33),A2=arm(.33);
  const head=new THREE.Group();head.position.y=1.82;G.add(head);const hm=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),skin);hm.scale.set(1,1.1,1);hm.castShadow=true;head.add(hm);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.215,14,8,0,Math.PI*2,0,Math.PI*(o.hs===3?.38:.5)),LM(o.hair));hair.position.y=.04;hair.rotation.x=-.25;head.add(hair);
  if(o.cap){const c=new THREE.Mesh(new THREE.SphereGeometry(.225,14,8,0,Math.PI*2,0,Math.PI*.45),LM('#1b2229'));c.position.y=.05;head.add(c);const b=new THREE.Mesh(new THREE.BoxGeometry(.28,.03,.2),LM('#1b2229'));b.position.set(0,.06,.22);head.add(b)}
  for(const x of [-.07,.07]){const e=new THREE.Mesh(new THREE.SphereGeometry(.025,6,4),LM('#1a1a1a'));e.position.set(x,.02,.19);head.add(e)}
  if(!/nobake/.test(location.search))[L,Rl,A1,A2,head].forEach(mergeVC);
  G.scale.setScalar(s*1.05);
  return {G,L,R:Rl,A1,A2,head,torso}}
// Merge the plain coloured parts of one limb into one mesh with vertex colours (same look, fewer draw calls)
let VCMAT=null;
function mergeVC(p){if(!VCMAT)VCMAT=new THREE.MeshLambertMaterial({vertexColors:true});const by={};
  p.children.forEach(m=>{const a=m.material;if(!m.isMesh||!a||a.type!=='MeshLambertMaterial'||a.map||a.transparent||a.vertexColors)return;(by[m.castShadow?1:0]=by[m.castShadow?1:0]||[]).push(m)});
  Object.entries(by).forEach(([cs,list])=>{if(list.length<2)return;let n=0;const parts=list.map(m=>{m.updateMatrix();const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix);n+=g.attributes.position.count;return [g,m.material.color]});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
    parts.forEach(([g,c])=>{const k=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);for(let i=0;i<k;i++){col[(o+i)*3]=c.r;col[(o+i)*3+1]=c.g;col[(o+i)*3+2]=c.b}o+=k;g.dispose()});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeBoundingSphere();
    const mm=new THREE.Mesh(G,VCMAT);mm.castShadow=cs==='1';mm.receiveShadow=list[0].receiveShadow;list.forEach(m=>p.remove(m));p.add(mm)})}
const NUMC={};function numTex(n,col){const k=n+col;if(NUMC[k])return NUMC[k];return NUMC[k]=cvTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=col;g.font='800 46px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+2)})}
class Ent{constructor(o){const {x:_x,z:_z,...rest}=o;Object.assign(this,rest);this.c=makeChar(o.look);this.G=this.c.G;T.sc.add(this.G);this.G.position.set(o.x,0,o.z);this.tx=o.x;this.tz=o.z;this.ph=Math.random()*6;this.walk=0;this.retry=0;this.speed=o.speed||3.2;this.act=null;this.G.traverse(m=>{if(m.isMesh)m.userData.ent=this});T.ents.push(this)}
  get x(){return this.G.position.x}get z(){return this.G.position.z}
  go(x,z){if(this.hold&&!this._force)return;this.goal=[x,z];this.path=NAV.g?findPath(this.x,this.z,x,z):[[x,z]];const p=this.path.shift()||[x,z];this.tx=p[0];this.tz=p[1]}
  steer(x,z){this.path=[];this.goal=null;this.tx=x;this.tz=z}
  stopFor(){if(this.hold)return;this.saved=this.goal||[this.tx,this.tz];this.hold=true;this.path=[];this.tx=this.x;this.tz=this.z;this.greetT=performance.now()/1000+1}
  release(){if(!this.hold)return;this.hold=false;this.act=null;if(this.saved)this.go(this.saved[0],this.saved[1])}
  update(dt,t){const p=this.G.position;if(this.path&&this.path.length&&Math.hypot(this.tx-p.x,this.tz-p.z)<.45){const n=this.path.shift();this.tx=n[0];this.tz=n[1]}const dx=this.tx-p.x,dz=this.tz-p.z,d=Math.hypot(dx,dz);let moving=false;
    if(d>.08){const s=Math.min(d,this.speed*dt);let nx=p.x+dx/d*s,nz=p.z+dz/d*s;if(blocked(nx,nz)&&!blocked(p.x,p.z)){if(!blocked(nx,p.z))nz=p.z;else if(!blocked(p.x,nz))nx=p.x;else{nx=p.x+dz/d*s;nz=p.z-dx/d*s;if(blocked(nx,nz)){nx=p.x;nz=p.z}}}
      const mv=Math.hypot(nx-p.x,nz-p.z);if(mv>.001){p.x=nx;p.z=nz;moving=true;this.walk+=mv;const ang=Math.atan2(dx,dz);let da=ang-this.G.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));this.G.rotation.y+=da*Math.min(1,dt*10)}}
    const c=this.c,w=moving?Math.sin(this.walk*2.6):0,amp=moving?Math.min(1,this.speed/3):0;
    c.L.rotation.x=w*.7*amp;c.R.rotation.x=-w*.7*amp;c.A1.rotation.x=-w*.6*amp;c.A2.rotation.x=w*.6*amp;c.torso.position.y=1.28+Math.abs(w)*.04*amp;
    if(!moving){const i=Math.sin(t*1.6+this.ph);c.head.rotation.y=Math.sin(t*.5+this.ph)*.35;c.A1.rotation.x=i*.04;c.A2.rotation.x=-i*.04;
      if(this.act==='cheer'){c.A1.rotation.x=-2.8+Math.sin(t*8+this.ph)*.3;c.A2.rotation.x=-2.8+Math.cos(t*8+this.ph)*.3;p.y=Math.abs(Math.sin(t*6+this.ph))*.25}else p.y=0;
      if(this.hold){this.faceTo=[p.x+Math.sin(CAM.yaw)*9,p.z+Math.cos(CAM.yaw)*9];if(this.act!=='cheer')this.act='face'}
      if(this.greetT&&t<this.greetT){c.A2.rotation.x=-2.6+Math.sin(t*14)*.35;c.A2.rotation.z=-.3}else c.A2.rotation.z=0;
      if(this.act==='face'&&this.faceTo){const a=Math.atan2(this.faceTo[0]-p.x,this.faceTo[1]-p.z);let da=a-this.G.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));this.G.rotation.y+=da*Math.min(1,dt*6)}}
    else p.y=0;
    if(!moving&&d>.5&&this.goal){this.stuck=(this.stuck||0)+dt;if(this.stuck>.4){this.stuck=0;const g=this.goal;this.go(g[0],g[1]);if(this.path.length===0&&Math.hypot(this.tx-p.x,this.tz-p.z)>.5&&this.retry++>3){this.tx=p.x;this.tz=p.z;this.goal=null}}}else{this.stuck=0;if(moving)this.retry=0}
    return moving}}
function blocked(x,z){return navBlocked(x,z)}
/* Staff */
const STAFF=[{id:'co',name:'Assistant Coach Brennan',role:'Assistant',look:{shirt:'#2b3a4a',shorts:'#2b3a4a',track:1,skin:'#e0ac83',hair:'#2a1c12',hs:0},x:-30,z:24},
  {id:'wart',name:'Groundsman Kowalski',role:'Groundsman',look:{shirt:'#5a6b3e',shorts:'#3b4a2a',track:1,skin:'#e0ac83',hair:'#a0a0a0',hs:3,cap:1},x:58,z:-18},
  {id:'physio',name:'Dr. Lena Moll',role:'Physio',look:{shirt:'#f4f6f7',shorts:'#2b3a4a',track:1,skin:'#f1c9a5',hair:'#4a3020',hs:1,w:1},x:-46,z:20},
  {id:'praes',name:'Chairman Ashcroft',role:'Chairman',look:{shirt:'#22303c',shorts:'#22303c',track:1,skin:'#f1c9a5',hair:'#d9d9d9',hs:3},x:-46,z:-6}];
function spawnAll(){T.me=new Ent({kind:'me',x:S.me[0],z:S.me[1],speed:6.2,look:meLook()});
  T.pl={};allPlayers().forEach(p=>{T.pl[p.id]=new Ent({kind:'pl',p,x:-40+R()*20,z:20+R()*8,speed:2.4+R()*.8,look:kitLook(p)})});
  T.st={};STAFF.forEach(s=>{T.st[s.id]=new Ent(Object.assign({kind:'st',speed:2.2},s))});placeForSlot(true)}
function respawnYouth(){S.youth.forEach(p=>{if(!T.pl[p.id])T.pl[p.id]=new Ent({kind:'pl',p,x:76,z:30,speed:2.8,look:kitLook(p)})})}
/* Where people are in each part of the day */
function slotTargets(){const sl=S.slot,d=S.day,r=rng(S.week*97+d*13+sl*7),out={pl:{},st:{}};
  allPlayers().forEach((p,i)=>{let x,z;
    if(d===5){x=-2+(i%6)*1.4;z=46.6-Math.floor(i/6)*1.4}
    else if(d===6){if(i<5){x=-56+r()*14;z=-6+r()*3}else{x=-200;z=60}}
    else if(p.young){x=sl===2?-200:66+r()*20;z=sl===2?60:2+r()*26}
    else if(sl===0){x=-20+r()*56;z=-20+r()*34}
    else if(sl===1){const k=r();if(k<.4){x=-58+r()*16;z=-6+r()*3}else if(k<.6){x=-27+r()*6;z=39+r()*3}else if(k<.8){x=-56+r()*12;z=19+r()*3}else{x=-10+r()*40;z=27+r()*2}}
    else{const k=r();if(k<.5){x=-56+r()*14;z=-6+r()*3}else{x=-10+r()*40;z=27+r()*3}}
    out.pl[p.id]=[x,z]});
  out.st={co:sl===2?[-46,-6]:[-26,20],wart:sl===0?[30,-20]:[58,-18],physio:[-46,19],praes:(d===0||d===3)&&sl<2&&d<5?[-44,-5]:[-200,-40]};return out}
function placeForSlot(instant){T.ents.forEach(e=>e.release&&e.release());if(typeof ensurePCars==='function')ensurePCars();const tg=slotTargets();
  allPlayers().forEach(p=>{const e=T.pl[p.id];if(!e)return;const [x,z]=tg.pl[p.id];e.act=null;moveEnt(e,x,z,instant,p)});
  Object.entries(tg.st).forEach(([k,[x,z]])=>{const e=T.st[k];if(e)moveEnt(e,x,z,instant,null)});if(typeof lifeSlot==='function'&&LIFE.ok)lifeSlot()}
/* Camera */
const CAM={tx:0,tz:0,zoom:1,yaw:Math.PI/4,shake:0,focus:null,px:0,pz:0};
function updateCam(dt){const CB=ctlBase(),CE=ctlEnt(),mv=CE&&CAM.lm&&CAM.le===CE?Math.hypot(CB[0]-CAM.lm[0],CB[1]-CAM.lm[1]):0;CAM.lm=CB;CAM.le=CE;if(!CAM.held&&(CAM.focus||(mv>.02&&!CAM.free))){const k=Math.min(1,dt*3);CAM.px-=CAM.px*k;CAM.pz-=CAM.pz*k}if(CAM.free&&mv>.02&&!CAM.held)CAM.free=false;
  if(typeof recUI==='function')recUI();const f0=CAM.focus||CB,f=[f0[0]+CAM.px,f0[1]+CAM.pz],fk=!CAM.focus&&!CE&&(CAM.held||CAM.vel)?1:Math.min(1,dt*4);CAM.tx=lerp(CAM.tx,f[0],fk);CAM.tz=lerp(CAM.tz,f[1],fk);
  CAM.vz=lerp(CAM.vz||CAM.zoom,CAM.zoom,Math.min(1,dt*6));const vzm=CAM.vz*(CAM.mz||1),vh=105*vzm,vw=vh*(T.aspect||.5);if(Math.abs(T.vz-vzm)>1e-4){T.cam.left=-vw/2;T.cam.right=vw/2;T.cam.top=vh/2;T.cam.bottom=-vh/2;T.cam.updateProjectionMatrix();T.vz=vzm}
  const D=400,el=CAM.el||0.6155,cx=CAM.tx+Math.sin(CAM.yaw)*Math.cos(el)*D,cz=CAM.tz+Math.cos(CAM.yaw)*Math.cos(el)*D;T.cam.position.set(cx,Math.sin(el)*D,cz);T.cam.lookAt(CAM.tx,0,CAM.tz);T.cam.far=1200;
  if(CAM.shake>0){CAM.shake-=dt;T.cam.position.x+=(Math.random()-.5)*CAM.shake*.6;T.cam.position.y+=(Math.random()-.5)*CAM.shake*.6}
  const sh=T.sun;sh.target.position.set(CAM.tx,0,CAM.tz);const L=LCUR.v;if(L)sh.position.set(CAM.tx+L.sun[0],L.sun[1],CAM.tz+L.sun[2])}
function toScreen(x,y,z){const v=new THREE.Vector3(x,y,z).project(T.cam),r=$('#gl').getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height,v.z<1]}
