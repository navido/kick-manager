/* ===== Trainingsformen auf dem Platz: Rondo, Runden, Sprints, Passen, Torschuss ===== */
const DR={groups:[],t:0,next:6,key:''};
const DPITCH={x0:-23,x1:39,z0:-21,z1:17,cx:8,cz:-2};
const DYPITCH={cx:76,cz:14};
function drFree(e){return e&&e.G.visible&&!e.away&&!e.hold&&!e.drill&&!e.ctl}
function drOn(){return !document.querySelector('#lslots.on')&&!TR.on&&!CINE&&!M&&S.day<5&&S.slot<2}
function drEnd(){DR.groups.forEach(g=>g.ps.forEach(e=>drRelease(e)));DR.groups=[];DR.next=DR.t+7}
function drRelease(e){if(!e)return;e.drill=null;e.dpose=null;if(e.speedSave){e.speed=e.speedSave;e.speedSave=0}e.lifeT=0}
function drClaim(e,sp){e.drill=1;clearPose&&clearPose(e);e.lact=null;e.mate=null;if(!e.speedSave)e.speedSave=e.speed;e.speed=sp||e.speedSave}
function kickPose(e){e.kickT=DR.t+.28}
function drSpot(w,h,avoid){for(let k=0;k<30;k++){const x=DPITCH.x0+w/2+R()*(DPITCH.x1-DPITCH.x0-w),z=DPITCH.z0+h/2+R()*(DPITCH.z1-DPITCH.z0-h);if(!avoid.some(a=>Math.abs(a[0]-x)<(a[2]+w)/2&&Math.abs(a[1]-z)<(a[3]+h)/2))return [x,z]}return null}
/* Gruppen planen */
function drPlan(){const key=S.week+'_'+S.day+'_'+S.slot;const seniors=allPlayers().filter(p=>!p.young).map(p=>T.pl[p.id]).filter(drFree);
  const youth=allPlayers().filter(p=>p.young).map(p=>T.pl[p.id]).filter(drFree);
  let pool=seniors.sort(()=>R()-.5);if(S.slot===1)pool=pool.slice(0,Math.ceil(pool.length*.55));
  const used=[],take=n=>pool.splice(0,n);const kinds=['rondo','laps','shoot','pairs','shuttle','rondo2'].sort(()=>R()-.5);
  if(pool.length>=6&&!kinds.slice(0,3).includes('rondo'))kinds.unshift('rondo');
  for(const k of kinds){if(pool.length<2)break;
    if(k==='rondo'||k==='rondo2'){if(pool.length<5)continue;const sp=drSpot(12,12,used);if(!sp)continue;used.push([...sp,12,12]);DR.groups.push(mkRondo(take(Math.min(6,pool.length)),sp))}
    else if(k==='laps'){DR.groups.push(mkLaps(take(Math.min(4,pool.length))))}
    else if(k==='shoot'){if(pool.length<3)continue;used.push([33,-2,14,14]);DR.groups.push(mkShoot(take(Math.min(4,pool.length))))}
    else if(k==='pairs'){const sp=drSpot(14,6,used);if(!sp)continue;used.push([...sp,14,6]);DR.groups.push(mkPairs(take(2),sp))}
    else if(k==='shuttle'){if(pool.length<2)continue;const sp=drSpot(6,16,used);if(!sp)continue;used.push([...sp,6,16]);DR.groups.push(mkShuttle(take(Math.min(3,pool.length)),sp))}}
  if(S.up.jugend&&youth.length>=4)DR.groups.push(mkRondo(youth.slice(0,6),[DYPITCH.cx,DYPITCH.cz]));
  DR.key=key;DR.groups.forEach(g=>{g.end=DR.t+lrand(40,70)})}
/* Schweinchen in der Mitte */
function mkRondo(ps,[cx,cz]){ps.forEach(e=>drClaim(e,3.2));const mid=ps[ps.length-1],ring=ps.slice(0,-1);const g={kind:'rondo',ps,cx,cz,mid,ring,hold:0,passT:0,n:0,r:4.6};
  ring.forEach((e,i)=>{const a=i/ring.length*Math.PI*2;e.go(cx+Math.cos(a)*g.r,cz+Math.sin(a)*g.r)});mid.go(cx,cz);mid.speed=4.2;return g}
function tickRondo(g){const ready=g.ps.every(e=>e.hold||Math.hypot(e.tx-e.x,e.tz-e.z)<.4&&!(e.path&&e.path.length));
  g.ring.forEach(e=>{e.faceTo=[g.cx,g.cz];e.dpose='ready'});g.mid.dpose='chase';
  if(!ready||DR.t<g.passT)return;const A=g.ring[g.hold];if(A.hold)return;
  let j=g.hold;while(j===g.hold)j=Math.floor(R()*g.ring.length);const B=g.ring[j];
  // ab und zu fängt der in der Mitte den Ball: dann wechseln sie die Rollen
  if(g.n>5&&R()<.18){const ax=A.x,az=A.z;g.mid.go(ax,az);A.go(g.cx,g.cz);g.ring[g.hold]=g.mid;g.mid.speed=3.2;g.mid=A;A.speed=4.2;g.n=0;g.passT=DR.t+1.6;
    kickPose(A);kickBall([A.x,A.z],[ax+ .4,az],.1,.5);return}
  kickPose(A);const d=Math.hypot(B.x-A.x,B.z-A.z),dur=.35+d*.06;kickBall([A.x,A.z],[B.x,B.z],R()<.25?.9:.15,dur);
  g.mid.go(g.cx+(B.x-g.cx)*.45+lrand(-.6,.6),g.cz+(B.z-g.cz)*.45+lrand(-.6,.6));g.hold=j;g.n++;g.passT=DR.t+dur+lrand(.15,.5)}
/* Runden laufen, hintereinander */
const LAP=[[-22,-20],[38,-20],[38,16],[-22,16]];
function mkLaps(ps){ps.forEach((e,i)=>drClaim(e,4+R()*.5));const g={kind:'laps',ps,wp:ps.map(()=>0)};ps.forEach((e,i)=>{const [x,z]=LAP[0];e.go(x-i*1.8,z)});return g}
function tickLaps(g){g.ps.forEach((e,i)=>{if(e.hold)return;e.dpose='run';if(Math.hypot(e.tx-e.x,e.tz-e.z)<.5&&!(e.path&&e.path.length)){g.wp[i]=(g.wp[i]+1)%LAP.length;const [x,z]=LAP[g.wp[i]];e.go(x+lrand(-.5,.5),z+lrand(-.5,.5))}})}
/* Torschuss mit Torwart */
function mkShoot(ps){ps.forEach(e=>drClaim(e,3.6));const gk=ps.find(e=>e.p&&e.p.pos==='GK')||null;const shooters=ps.filter(e=>e!==gk);const g={kind:'shoot',ps,gk,q:shooters,i:0,next:DR.t+2,phase:0};
  shooters.forEach((e,i)=>e.go(22-i*1.4,-2+(i%2?1.2:-1.2)));if(gk)gk.go(39.2,-2);return g}
function tickShoot(g){g.q.forEach(e=>{e.faceTo=[40,-2]});if(g.gk){g.gk.faceTo=[20,-2];g.gk.dpose=g.dive&&DR.t<g.dive.t?'dive':'keeper'}
  if(DR.t<g.next)return;const e=g.q[g.i%g.q.length];if(e.hold)return;
  if(g.phase===0){e.go(28,-2+lrand(-1.5,1.5));e.speed=5;g.phase=1;g.next=DR.t+1.3;return}
  if(g.phase===1){kickPose(e);const z=-2+lrand(-3,3),save=g.gk&&R()<.35;kickBall([e.x,e.z],[save?38.6:40.6,z],lrand(.2,1.3),.55,()=>{});if(g.gk){g.dive={t:DR.t+.9,dir:z>-2?1:-1};g.gk.diveDir=z>-2?1:-1}
    g.phase=2;g.next=DR.t+.9;return}
  e.speed=3.6;e.go(22-(g.q.length-1)*1.4,-2+lrand(-1.2,1.2));g.i++;g.phase=0;g.next=DR.t+.8}
/* Passen zu zweit */
function mkPairs(ps,[cx,cz]){ps.forEach(e=>drClaim(e,3));const g={kind:'pairs',ps,cx,cz,n:0,next:DR.t+2.5};ps[0].go(cx-5,cz);ps[1].go(cx+5,cz);return g}
function tickPairs(g){const [a,b]=g.ps;a.faceTo=[b.x,b.z];b.faceTo=[a.x,a.z];a.dpose=b.dpose='ready';if(DR.t<g.next||a.hold||b.hold)return;
  const A=g.n%2?b:a,B=g.n%2?a:b;kickPose(A);kickBall([A.x,A.z],[B.x,B.z],R()<.3?1.2:.12,.75);g.n++;g.next=DR.t+lrand(1,1.6);
  if(g.n%6===0){const dz=lrand(-2,2);a.go(g.cx-5,g.cz+dz);b.go(g.cx+5,g.cz+dz)}}
/* Sprints zwischen Hütchen */
function mkShuttle(ps,[cx,cz]){ps.forEach(e=>drClaim(e,5.8));const g={kind:'shuttle',ps,cx,cz,side:ps.map(()=>0),rest:ps.map((_,i)=>DR.t+1.5+i*.8)};
  ps.forEach((e,i)=>e.go(cx-2+i*2,cz+7));g.cones=[];for(const s of [-1,1])for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.45,10),LM('#ff7a1a'));c.position.set(cx-2+i*2,.22,cz+s*7);T.sc.add(c);g.cones.push(c)}return g}
function tickShuttle(g){g.ps.forEach((e,i)=>{if(e.hold)return;const at=Math.hypot(e.tx-e.x,e.tz-e.z)<.4;e.dpose=at?'ready':'run';e.faceTo=[e.x,g.cz];
  if(at&&DR.t>g.rest[i]){g.side[i]^=1;e.go(g.cx-2+i*2,g.cz+(g.side[i]?-7:7));g.rest[i]=DR.t+(g.side[i]?.1:lrand(1.2,2.4))}})}
function drKill(g){if(g.cones)g.cones.forEach(c=>{T.sc.remove(c);c.geometry.dispose()});g.ps.forEach(e=>drRelease(e))}
/* Haltungen */
function drPose(e,t){const c=e.c;if(e.kickT&&DR.t<e.kickT){const k=1-(e.kickT-DR.t)/.28;c.R.rotation.x=-1.3*Math.sin(k*Math.PI);c.L.rotation.x=.2*Math.sin(k*Math.PI);return}
  const moving=Math.hypot(e.tx-e.x,e.tz-e.z)>.3;
  if(e.faceTo&&!moving){const a=Math.atan2(e.faceTo[0]-e.x,e.faceTo[1]-e.z);let da=a-e.G.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));e.G.rotation.y+=da*.15}
  if(moving)return;const ph=e.ph||0;
  if(e.dpose==='ready'){c.L.rotation.x=.15;c.R.rotation.x=-.1+Math.sin(t*6+ph)*.08;e.G.position.y=Math.abs(Math.sin(t*5+ph))*.05}
  else if(e.dpose==='chase'){c.A1.rotation.x=-.5;c.A2.rotation.x=-.5;c.A1.rotation.z=-.5;c.A2.rotation.z=.5;e.G.position.y=Math.abs(Math.sin(t*9+ph))*.08}
  else if(e.dpose==='keeper'){c.A1.rotation.z=-.7;c.A2.rotation.z=.7;c.A1.rotation.x=c.A2.rotation.x=-.4;c.L.rotation.z=.15;c.R.rotation.z=-.15;e.G.position.y=Math.abs(Math.sin(t*7+ph))*.04}
  else if(e.dpose==='dive'){const d=e.diveDir||1;c.A1.rotation.x=c.A2.rotation.x=-2.6;e.G.rotation.z=-d*.9;e.G.position.y=.35}}
function drillTick(dt,t){DR.t+=dt;if(!DR.capped){DR.capped=1;wishCap()}coTick(dt);evTick(dt);
  if(!drOn()){if(DR.groups.length){DR.groups.forEach(drKill);DR.groups=[]}DR.next=DR.t+5;return}
  const key=S.week+'_'+S.day+'_'+S.slot;if(key!==DR.key&&DR.groups.length){DR.groups.forEach(drKill);DR.groups=[];DR.next=DR.t+6;DR.key=key}
  if(!DR.groups.length&&DR.t>DR.next){drPlan();if(!DR.groups.length)DR.next=DR.t+5}
  DR.groups=DR.groups.filter(g=>{if(DR.t>g.end){drKill(g);DR.next=DR.t+lrand(3,6);return false}return true});
  if(DR.groups.length===0)return;
  DR.groups.forEach(g=>{({rondo:tickRondo,laps:tickLaps,shoot:tickShoot,pairs:tickPairs,shuttle:tickShuttle})[g.kind](g)});
  DR.groups.forEach(g=>g.ps.forEach(e=>{if(!e.hold&&e.G.visible){e.G.rotation.z=e.dpose==='dive'&&DR.t<((g.dive&&g.dive.t)||0)?e.G.rotation.z:0;drPose(e,t)}}))}
/* ===== Co-Trainer kümmert sich um Wünsche, Leute kommen mit Ereignissen zum Trainer ===== */
let PENDEV=null;const CO={next:20,busy:null};
function wishCap(){const w=allPlayers().filter(p=>p.wish>=0);w.slice(2).forEach(p=>{p.wish=-1})}
function coTick(dt){const co=T.st&&T.st.co;if(!co||co.ctl||!drOn()||PENDEV&&PENDEV.e===co)return;
  if(CO.busy){const B=CO.busy,e=B.e;if(co.hold||!e.G.visible||e.away||e.hold){co.evWalk=false;CO.busy=null;return}
    const d=Math.hypot(co.x-e.x,co.z-e.z);
    if(B.phase===0){if(DR.t>B.re){co.go(e.x+1.2,e.z+.6);B.re=DR.t+1.5}if(d<1.9){B.phase=1;B.until=DR.t+5;co.steer(co.x,co.z);co.lact='talk';co.faceTo=[e.x,e.z];e.lact='talk';e.faceTo=[co.x,co.z];if(e.drill)e.dpose=null}if(DR.t>B.give){co.evWalk=false;CO.busy=null}}
    else{pose(co,DR.t);if(!e.drill)pose(e,DR.t);if(DR.t>B.until){const p=B.p;if(p.wish>=0){p.promise=p.wish;p.wish=-1;toast(`Brennan talked to ${p.name.split(' ').pop()}: ${CAT[CK[p.promise]].n} training wanted`)}clearPose(co);co.lact=null;co.evWalk=false;CO.busy=null;CO.next=DR.t+lrand(25,45)}}return}
  if(DR.t<CO.next||co.hold||!co.G.visible||co.away)return;
  const cand=allPlayers().filter(p=>p.wish>=0&&T.pl[p.id]&&T.pl[p.id].G.visible&&!T.pl[p.id].away&&!T.pl[p.id].hold&&!T.pl[p.id].ctl);if(!cand.length){CO.next=DR.t+15;return}
  const p=pick(cand),e=T.pl[p.id];co.release&&co.release();co.evWalk=true;co.speed=Math.max(co.speed,3.6);clearPose(co);co.go(e.x+1.2,e.z+.6);CO.busy={p,e,phase:0,re:DR.t+1.5,give:DR.t+30}}
function deliverEvent(e,open){if(!e){open();return}PENDEV={e,open,t0:DR.t,re:0};e.speedEv=e.speed;e.speed=Math.max(e.speed,4.4);e.release&&e.release();e.evWalk=true;if(e.drill){DR.groups.forEach(g=>{if(g.ps.includes(e)){drKill(g)}});DR.groups=DR.groups.filter(g=>!g.ps.every(x=>!x.drill)||g.ps.some(x=>x.drill))}
  if(!e.G.visible||e.away){arriveEnt(e,e.p||null,T.me.x+2,T.me.z+2)}}
function evTick(dt){const P=PENDEV;if(!P)return;if(CINE||TR.on||M)return;const e=P.e,me=T.me;
  if(e.hold){if(CTX!==e)e.release();P.t0+=dt;return}
  const d=Math.hypot(e.x-me.x,e.z-me.z);
  if(DR.t>P.re&&e.G.visible){const a=Math.atan2(e.z-me.z,e.x-me.x);e.go(me.x+Math.cos(a)*1.8,me.z+Math.sin(a)*1.8);P.re=DR.t+1.2}
  if((d<2.8&&e.G.visible)||DR.t-P.t0>16){if(PAUSE)return;PENDEV=null;e.steer(e.x,e.z);if(e.speedEv){e.speed=e.speedEv;e.speedEv=0}e.faceTo=[me.x,me.z];e.evWalk=false;e.lifeT=0;P.open()}}

function evNow(){const P=PENDEV;if(!P||PAUSE)return;PENDEV=null;const e=P.e;e.steer(e.x,e.z);if(e.speedEv){e.speed=e.speedEv;e.speedEv=0}e.evWalk=false;e.lifeT=0;P.open()}
