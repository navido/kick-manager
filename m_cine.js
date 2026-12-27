/* ===== Player cars, change of day, travel to the match ===== */
const LVLN={1:'Top Division',2:'Division Two',3:'Division Three',4:'Division Four',5:'Division Five'};
function lvl(){return S.lvl||5}
function carTier(){const l=lvl();return l>=4?0:l>=2?1:2}
const CARTYPES=[['hatch','estate','van','hatch','estate','hatch'],['saloon','suv','saloon','estate','suv','coupe'],['coupe','super','suv','super','coupe','super']];
const CARCOLS=[['#c8ccd0','#7a1f1f','#2a4d7a','#e7e7e2','#5b6066','#9a7b3c','#2f5d3a','#b0b4b8'],['#1d1f22','#e7e7e2','#2a4d7a','#5b6066','#7a1f1f','#c8ccd0'],['#d01818','#f2c200','#1d1f22','#f4f4f2','#c0c4c8','#1f4fa8','#ff6a00']];
const PSLOT=[];for(let i=0;i<10;i++)PSLOT.push([3.6+i*3.2,44.5,0]);for(let i=0;i<8;i++)PSLOT.push([3.6+i*3.2,59.5,Math.PI]);
const EXITX=28.1,ENTX=31.9,AISLE=52,FAR=250,OUT=[30,64];
let PC={},PCTIER=-1,MOVERS=[],WATCH=[],CINE=null,STAFFCARS=[];
const inGrounds=(x)=>x>-150;
/* Build the cars */
function ensurePCars(){const tier=carTier(),ids=S.players.map(p=>p.id).join(',');if(PCTIER===tier&&PC._ids===ids)return;
  Object.values(PC).forEach(c=>{if(c&&c.g)T.sc.remove(c.g)});STAFFCARS.forEach(g=>T.sc.remove(g));STAFFCARS=[];PC={_ids:ids};PCTIER=tier;
  S.players.forEach((p,i)=>{const sl=PSLOT[i%PSLOT.length],r=rng(p.id*31+tier*7),type=CARTYPES[tier][Math.floor(r()*CARTYPES[tier].length)],col=CARCOLS[tier][Math.floor(r()*CARCOLS[tier].length)];
    const g=carMesh(type,col);g.position.set(sl[0],0,sl[1]);g.rotation.y=sl[2];T.sc.add(g);PC[p.id]={g,sl,state:'parked'}});
  // Cars of the staff and the president, they do not drive away
  const sr=rng(5);[[-9.2,44.5,0],[-12.4,44.5,0],[-9.2,59.5,Math.PI],[-12.4,59.5,Math.PI]].forEach(([x,z,ry],i)=>{const g=carMesh(i===0?(['saloon','suv','super'][tier]):CARTYPES[Math.max(0,tier-1)][Math.floor(sr()*5)],i===0?'#1d1f22':CARCOLS[0][Math.floor(sr()*8)]);g.position.set(x,0,z);g.rotation.y=ry;T.sc.add(g);STAFFCARS.push(g)})}
function carSide(c){return [c.sl[0]+1.5,c.sl[1]+(c.sl[2]?-1.2:1.2)]}
/* Drive along a line */
function drive(g,pts,sp,done){g.visible=true;MOVERS=MOVERS.filter(m=>m.g!==g);g.position.set(pts[0][0],0,pts[0][1]);MOVERS.push({g,pts,i:1,sp,done,v:0})}
function tickMovers(dt){for(let k=MOVERS.length-1;k>=0;k--){const m=MOVERS[k],p=m.g.position,t=m.pts[m.i];if(!t){MOVERS.splice(k,1);m.done&&m.done();continue}
  m.v=Math.min(m.sp,m.v+m.sp*dt*1.2);const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz),s=m.v*dt;
  if(d<=s){p.x=t[0];p.z=t[1];m.i++;if(m.i<m.pts.length){const n=m.pts[m.i];if(Math.hypot(n[0]-p.x,n[1]-p.z)>.1)m.v*=.55}}else{p.x+=dx/d*s;p.z+=dz/d*s}
  if(d>.05){const a=Math.atan2(dx,dz)+(m.g.userData.faceX||0);let da=a-m.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));m.g.rotation.y+=da*Math.min(1,dt*7)}
  if(m.g.userData.smoke&&R()<dt*20)puff(p.x,p.z)}
  for(let k=WATCH.length-1;k>=0;k--){const w=WATCH[k];if(!w.e.G.visible||Math.hypot(w.e.x-w.x,w.e.z-w.z)<1.4||(w.t=(w.t||0)+dt)>w.max){WATCH.splice(k,1);w.cb()}}}
function puff(x,z){const m=new THREE.Mesh(new THREE.SphereGeometry(.35,6,4),new THREE.MeshBasicMaterial({color:'#cfcfcf',transparent:true,opacity:.6}));m.position.set(x,.5,z);T.sc.add(m);let a=0;const f=()=>{a+=.03;m.position.y+=.04;m.scale.setScalar(1+a*3);m.material.opacity=.6-a;if(a<.6)requestAnimationFrame(f);else{T.sc.remove(m);m.geometry.dispose()}};f()}
/* People arrive and leave */
function hideEnt(e,x,z){e.G.visible=false;e.G.position.set(x,0,z);e.steer(x,z);e.away=true;e.path=[]}
function showEnt(e,x,z){e.G.visible=true;e.G.position.set(x,0,z);e.steer(x,z);e.away=false}
function departEnt(e,p,cb){const c=p&&PC[p.id];if(c){const [sx,sz]=carSide(c);e.go(sx,sz);WATCH.push({e,x:sx,z:sz,max:40,cb:()=>{hideEnt(e,sx,sz);if(c.state!=='parked'){cb&&cb();return}c.state='moving';
      drive(c.g,[[c.g.position.x,c.g.position.z],[c.sl[0],AISLE],[EXITX,AISLE],[EXITX,FAR]],14,()=>{c.g.visible=false;c.state='away';cb&&cb()})}})}
  else{e.go(OUT[0],OUT[1]);WATCH.push({e,x:OUT[0],z:OUT[1],max:40,cb:()=>{hideEnt(e,OUT[0],OUT[1]);cb&&cb()}})}}
function arriveEnt(e,p,x,z,cb){const c=p&&PC[p.id];if(c&&c.state!=='parked'){c.state='moving';
    drive(c.g,[[ENTX,FAR],[ENTX,AISLE],[c.sl[0],AISLE],[c.sl[0],c.sl[1]]],14,()=>{c.state='parked';const [sx,sz]=carSide(c);showEnt(e,sx,sz);e.go(x,z);cb&&cb()})}
  else if(c){const [sx,sz]=carSide(c);showEnt(e,sx,sz);e.go(x,z);cb&&cb()}
  else{showEnt(e,OUT[0],OUT[1]);e.go(x,z);cb&&cb()}}
function moveEnt(e,x,z,instant,p){const c=p&&PC[p.id];
  if(instant){if(inGrounds(x)){showEnt(e,x,z);if(c){c.state='parked';c.g.visible=true;c.g.position.set(c.sl[0],0,c.sl[1]);c.g.rotation.y=c.sl[2]}}else{hideEnt(e,x,z);if(c){c.state='away';c.g.visible=false}}return}
  if(inGrounds(x)){if(e.away||!e.G.visible)arriveEnt(e,p,x,z);else e.go(x,z)}
  else if(!e.away&&e.G.visible)departEnt(e,p);}
/* In the evening the players drive home one by one */
function eveningDepartures(){const key=S.week+'_'+S.day;S.players.forEach((p,i)=>{const e=T.pl[p.id];if(!e)return;const dl=3000+R()*17000;setTimeout(()=>{if(S.slot!==2||S.week+'_'+S.day!==key||CINE||M||!e.G.visible||e.hold)return;departEnt(e,p)},dl)})}
/* Change of day as a time lapse */
function skipBtn(on){let b=$('#cineSkip');if(!b){b=document.createElement('button');b.id='cineSkip';b.textContent='Skip ›';b.dataset.cineskip='1';b.style.cssText='position:absolute;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:7;background:rgba(18,22,26,.8);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:6px;padding:8px 14px;font:700 13px Barlow,sans-serif;backdrop-filter:blur(6px)';$('#app').appendChild(b)}b.style.display=on?'block':'none'}
function lightFor(){return S.day>=5?1:S.slot}
function dayCine(after){if(!T.pl||!T.me){placeForSlot(true);after&&after();return}
  const ents=[...allPlayers().map(p=>[T.pl[p.id],p]),...Object.values(T.st).map(e=>[e,null])].filter(([e])=>e&&e.G.visible&&!e.away);
  CINE={kind:'day',ts:7,t:0,phase:0,z0:CAM.zoom,after,left:ents.length,fx:LASTFX};$('#slotfx').classList.remove('on');PAUSE=true;hideCtx();CAM.free=false;CAM.px=CAM.pz=0;CAM.focus=[14,26];CAM.zoom=Math.max(CAM.zoom,1.55);skipBtn(true);$('#hud').classList.add('dim');$('#dock').classList.add('hide');
  ents.forEach(([e,p],i)=>setTimeout(()=>{if(!CINE||CINE.kind!=='day')return;e.release&&e.release();departEnt(e,p,()=>{if(CINE)CINE.left--})},i*90))}
function tickCine(dt){const C=CINE;if(!C)return;C.t+=dt/C.ts;
  if(C.kind==='day'){
    if(C.phase===0&&(C.left<=0||C.t>5)){C.phase=1;C.t=0;MOVERS.forEach(m=>{m.g.visible=false});MOVERS=[];WATCH=[];allPlayers().forEach(p=>{const e=T.pl[p.id],c=PC[p.id];if(e&&e.G.visible)hideEnt(e,OUT[0],OUT[1]);if(c&&c.state==='moving'){c.state='away';c.g.visible=false}});Object.values(T.st).forEach(e=>{if(e.G.visible)hideEnt(e,OUT[0],OUT[1])});setLight(3);if(C.fx)slotFx(C.fx[0],C.fx[1])}
    else if(C.phase===1&&C.t>1.4){C.phase=2;C.t=0;setLight(lightFor());const tg=slotTargets();let n=0;C.arr=0;
      allPlayers().forEach(p=>{const e=T.pl[p.id],[x,z]=tg.pl[p.id];if(!e||!inGrounds(x))return;n++;setTimeout(()=>{if(!CINE)return;arriveEnt(e,p,x,z,()=>{if(CINE)CINE.arr++})},n*90+R()*200)});
      Object.entries(tg.st).forEach(([k,[x,z]])=>{const e=T.st[k];if(!e||!inGrounds(x))return;n++;setTimeout(()=>{if(!CINE)return;arriveEnt(e,null,x,z,()=>{if(CINE)CINE.arr++})},n*90)});C.need=n}
    else if(C.phase===2&&(C.arr>=C.need&&C.t>1.4||C.t>6))endCine()}
  else if(C.kind==='trip')tripTick(dt)}
function endCine(skip){const C=CINE;if(!C)return;CINE=null;skipBtn(false);$('#hud').classList.remove('dim');if(C.kind==='day')$('#dock').classList.remove('hide');
  if(C.kind==='day'){if(skip){MOVERS=[];WATCH=[];placeForSlot(true);setLight(lightFor(),true)}CAM.zoom=C.z0;CAM.focus=null;PAUSE=false;if(LIFE.ok)lifeSlot();C.after&&C.after()}
  else{MOVERS=[];WATCH=[];if(C.plane){T.sc.remove(C.plane);C.plane=null}C.trail&&C.trail.forEach(m=>T.sc.remove(m));CAM.zoom=C.z0;CAM.focus=null;C.after&&C.after()}}
/* Travel: bus to the stadium, bus or plane for away matches */
function busMarker(g,on,noGhost){let m=g.userData.mk;if(!m&&on){m=new THREE.Group();const cone=new THREE.Mesh(new THREE.ConeGeometry(1.8,3.2,4),new THREE.MeshBasicMaterial({color:'#ffd23a',depthTest:false,transparent:true,toneMapped:false}));cone.rotation.x=Math.PI;cone.renderOrder=999;cone.position.y=8.5;m.add(cone);
    const gm=new THREE.MeshBasicMaterial({color:'#ffd23a',transparent:true,opacity:.35,depthTest:false,depthWrite:false,toneMapped:false});const src=[];if(!noGhost)g.traverse(o=>{if(o.isMesh)src.push(o)});src.forEach(o=>{const c=new THREE.Mesh(o.geometry,gm);c.position.copy(o.position);c.rotation.copy(o.rotation);c.scale.copy(o.scale);c.renderOrder=998;if(o.parent===g)m.add(c)});g.add(m);g.userData.mk=m}if(m)m.visible=!!on}
function resetBus(){const g=T.busG;if(!g)return;busMarker(g,false);MOVERS=MOVERS.filter(m=>m.g!==g);g.visible=true;g.position.set(T.busHome[0],0,T.busHome[1]);g.rotation.y=Math.PI/2}
function travelCine(after){closeSheet().then(()=>{const g=T.busG;if(!g){after();return}
  const squad=allPlayers().filter(p=>!p.young).map(p=>[T.pl[p.id],p]).filter(([e])=>e&&e.G.visible);
  CINE={kind:'trip',ts:2.4,t:0,phase:0,z0:CAM.zoom,after,left:squad.length,home:home(),fly:!home()&&lvl()<=2};PAUSE=true;hideCtx();CAM.free=false;CAM.px=CAM.pz=0;CAM.focus=[g.position.x,g.position.z];CAM.zoom=Math.max(1.05,CAM.zoom);skipBtn(true);$('#dock').classList.add('hide');
  g.userData.faceX=0;g.userData.smoke=S.up.bus===0;busMarker(g,true);
  squad.forEach(([e,p],i)=>{const door=[T.busHome[0]+3,T.busHome[1]-1.8];e.release&&e.release();e.go(door[0]+(i%3)*.3,door[1]);WATCH.push({e,x:door[0],z:door[1],max:12,cb:()=>{hideEnt(e,door[0],door[1]);if(CINE)CINE.left--}})})})}
function tripTick(dt){const C=CINE,g=T.busG;
  if(C.phase===0&&(C.left<=0||C.t>5)){C.phase=1;C.t=0;allPlayers().forEach(p=>{const e=T.pl[p.id];if(e&&e.G.visible&&!p.young)hideEnt(e,-200,60)});
    const pts=C.home?[[g.position.x,g.position.z],[EXITX,AISLE],[EXITX,111.9],[271.9,111.9],[271.9,STZ+86]]:[[g.position.x,g.position.z],[EXITX,AISLE],[EXITX,111.9],[C.fly?300:520,111.9]];
    drive(g,pts,C.home?34:30,()=>{if(!CINE)return;C.phase=2;C.t=0;if(C.home){CAM.focus=[STX,STZ];CAM.zoom=2.1}else if(C.fly)startFlight();else endCine()});CAM.zoom=1.5}
  if(C.phase===1){CAM.focus=[g.position.x,g.position.z];CAM.tx=g.position.x;CAM.tz=g.position.z}
  if(C.phase===2&&C.home&&C.t>2.6)endCine();
  if(C.phase===2&&C.plane){const pl=C.plane;C.v=Math.min(70,(C.v||8)+dt*30);pl.position.x+=C.v*dt*.8;pl.position.z-=C.v*dt*.6;if(C.t>1.2)pl.position.y+=C.v*dt*.35;pl.rotation.z=Math.min(.25,pl.rotation.z+dt*.1);
    {const k=pl.position.y/Math.tan(0.6155),fx=pl.position.x-k*Math.sin(CAM.yaw),fz=pl.position.z-k*Math.cos(CAM.yaw);CAM.focus=[fx,fz];CAM.tx=fx;CAM.tz=fz}if(R()<dt*30&&pl.position.y>2){const s=new THREE.Mesh(new THREE.SphereGeometry(.5,6,4),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7}));s.position.copy(pl.position);s.position.x-=4;T.sc.add(s);C.trail.push(s)}
    C.trail.forEach(s=>{s.material.opacity=Math.max(0,s.material.opacity-dt*.35);s.scale.multiplyScalar(1+dt*.6)});if(C.t>4.5)endCine()}}
function startFlight(){const C=CINE,g=T.busG;g.visible=false;C.trail=[];const pl=new THREE.Group(),W=SM('#f4f6f7',{roughness:.4,metalness:.2});
  const f=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,22,14),W);f.rotation.z=Math.PI/2;pl.add(f);const nose=new THREE.Mesh(new THREE.SphereGeometry(1.4,14,10),W);nose.position.x=11;nose.scale.set(1.6,1,1);pl.add(nose);
  const wing=new THREE.Mesh(new THREE.BoxGeometry(5,.3,26),W);wing.position.x=1;pl.add(wing);const tail=new THREE.Mesh(new THREE.BoxGeometry(3,5,.3),new THREE.MeshBasicMaterial({color:CC[0]}));tail.position.set(-10,3,0);pl.add(tail);
  const ts=new THREE.Mesh(new THREE.BoxGeometry(3,.3,9),W);ts.position.set(-10,.6,0);pl.add(ts);const st=new THREE.Mesh(new THREE.BoxGeometry(20,.5,2.9),new THREE.MeshBasicMaterial({color:CC[0]}));st.position.y=-.2;pl.add(st);
  pl.traverse(m=>{if(m.isMesh)m.castShadow=true});busMarker(pl,true,true);pl.position.set(310,1.6,111.9);pl.rotation.y=Math.atan2(.6,.8);T.sc.add(pl);C.plane=pl;C.v=6;CAM.zoom=1.8}
/* Test: change league, last matchday */
function cycleLvl(){S.lvl=lvl()<=1?5:lvl()-1;S.teams=makeLeague(S.lvl,[],S.season*17+S.lvl);S.ss=S.week-((md()-1)%SEASON_MD);PCTIER=-1;ensurePCars();placeForSlot(true);hud();save();closeSheet();toast(`Test: ${LVLN[lvl()]} · cars ${['budget','mid-range','sports'][carTier()]}${lvl()<=2?' · away trips by plane':''}`)}
function testLastMatchday(){// Simulate 17 matchdays for everyone, then Saturday of the 18th
  S.teams.forEach(t=>{t.P=t.G=t.A=t.Sp=0;t.F=[]});const r=rng(S.season*7+3);
  for(let m=0;m<SEASON_MD-1;m++){const ts=S.teams.slice().sort(()=>r()-.5);for(let j=0;j<10;j+=2){const x=ts[j],y=ts[j+1],sx=x.str||11.5+S.season*.2,sy=y.str||11.5;const gx=Math.floor(r()*(1+sx/5)),gy=Math.floor(r()*(1+sy/5));x.Sp++;y.Sp++;x.G+=gx;x.A+=gy;y.G+=gy;y.A+=gx;if(gx>gy)x.P+=3;else if(gy>gx)y.P+=3;else{x.P++;y.P++}}}
  S.week=S.ss+SEASON_MD-1;S.day=5;S.slot=0;S.played=false;placeForSlot(true);setLight(1,true);hud();save();closeSheet();toast('Test: last matchday of the season')}
