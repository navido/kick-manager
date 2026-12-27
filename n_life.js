/* ===== More life on the grounds: staff, press, fans, activities ===== */
const EXTRA=[
  {id:'gk',name:'Goalkeeper Coach Okafor',role:'Goalkeeper coach',look:{shirt:'#2f3d22',shorts:'#2f3d22',track:1,skin:'#8d5a3b',hair:'#1a1310',hs:3},prop:'clip',plan:'gk'},
  {id:'fit',name:'Fitness Coach Ruiz',role:'Fitness coach',look:{shirt:'#c62828',shorts:'#1b2229',skin:'#c99a72',hair:'#2a1c12',hs:0},prop:'whistle',plan:'gym'},
  {id:'ana',name:'Analyst Priya',role:'Video analyst',look:{shirt:'#37474f',shorts:'#263238',track:1,skin:'#b98a63',hair:'#120c08',hs:1,w:1},prop:'tab',plan:'ana'},
  {id:'phx',name:'Physio Assistant Tom',role:'Physio assistant',look:{shirt:'#f4f6f7',shorts:'#2b3a4a',track:1,skin:'#f1c9a5',hair:'#b5835a',hs:0},prop:null,plan:'physio'},
  {id:'kitm',name:'Kit Man Derek',role:'Kit man',look:{shirt:'#1f2a33',shorts:'#1f2a33',track:1,skin:'#e8b996',hair:'#9a9a9a',hs:3,cap:1},prop:'basket',plan:'kit'},
  {id:'clean',name:'Maureen',role:'Cleaner',look:{shirt:'#5c6bc0',shorts:'#3949ab',track:1,skin:'#f1c9a5',hair:'#c9c9c9',hs:1,w:1},prop:'broom',plan:'clean'},
  {id:'rep1',name:'Reporter, Hotham Echo',role:'Press',look:{shirt:'#8d6e63',shorts:'#4e342e',track:1,skin:'#e0ac83',hair:'#6d4c41',hs:1},prop:'pad',plan:'press',media:0},
  {id:'pho',name:'Photographer',role:'Press',look:{shirt:'#212121',shorts:'#424242',track:1,skin:'#f1c9a5',hair:'#3e2723',hs:0,cap:1},prop:'camera',plan:'photo',media:20},
  {id:'tv',name:'TV Reporter',role:'Press',look:{shirt:'#0d47a1',shorts:'#1a237e',track:1,skin:'#c99a72',hair:'#1a1310',hs:1,w:1},prop:'mic',plan:'tv',media:50},
  {id:'tvc',name:'Camera Operator',role:'Press',look:{shirt:'#455a64',shorts:'#263238',track:1,skin:'#e0ac83',hair:'#2a1c12',hs:0,cap:1},prop:'tvcam',plan:'tvc',media:50}];
const EXLINES={gk:['“Hands like buckets today, gaffer.”','“The new hologram? I talk to it more than to my wife.”'],gym:['“Core, core, core. Nobody skips leg day here.”','“Ten more reps and they can go home.”'],
  ana:['“Their left back pushes up. We can hurt them there.”','“I clipped 40 minutes of throw-ins. You’re welcome.”'],physio:['“Ice, then stretching. Then more ice.”'],kit:['“Somebody keeps stealing the left socks.”','“Washed, dried, folded. Every single shirt.”'],
  clean:['“Mind the wet floor, love.”','“I’ve seen managers come and go. You’ll do.”'],press:['“Any team news for Saturday?”','“Can I quote you on that?”'],photo:['“Look sharp, gaffer!”'],tv:['“Thirty seconds for Hotham Live?”'],tvc:['“Rolling.”'],fan:['“Up the Roosters!”','“Sign my shirt, gaffer?”','“We want a striker!”','“Best training I’ve seen all year.”']};
const LIFE={ex:{},fans:[],balls:[],t:0,flash:null,van:null,birds:null,birdT:20,vanKey:null,mower:null};
const PITCH={x0:-24,x1:40,z0:-22,z1:18},GOALS=[[-24,-2],[40,-2]],GYM=[-43,25],TABLE=[-41,19.6],KIOSK=[-24,39],BENCH=[[-20,26.6],[0,26.6],[20,26.6]];
function lrand(a,b){return a+R()*(b-a)}
/* Props to hold */
function addProp(e,kind){const h=e.c.A2,M=(g,c,x,y,z)=>{const m=new THREE.Mesh(g,LM(c));m.position.set(x+.08,y+.05,z);m.castShadow=true;h.add(m);return m};
  if(kind==='clip')M(new THREE.BoxGeometry(.04,.32,.24),'#d7ccc8',0,-.62,.12);
  if(kind==='tab')M(new THREE.BoxGeometry(.03,.26,.36),'#212121',0,-.62,.12);
  if(kind==='pad')M(new THREE.BoxGeometry(.03,.2,.14),'#fff8e1',0,-.62,.08);
  if(kind==='mic'){M(new THREE.CylinderGeometry(.03,.03,.22,6),'#212121',0,-.66,.1);M(new THREE.SphereGeometry(.06,8,6),'#424242',0,-.54,.1)}
  if(kind==='camera'){M(new THREE.BoxGeometry(.2,.16,.14),'#111',0,-.64,.12);M(new THREE.CylinderGeometry(.05,.05,.16,8),'#222',0,-.64,.24).rotation.x=Math.PI/2}
  if(kind==='tvcam'){const m=M(new THREE.BoxGeometry(.22,.26,.5),'#263238',.05,-.3,.2);m.position.set(.03,0,.15)}
  if(kind==='basket')M(new THREE.BoxGeometry(.4,.3,.3),'#8d6e63',-.2,-.62,.22);
  if(kind==='broom'){M(new THREE.CylinderGeometry(.02,.02,1.4,5),'#a1887f',0,-.9,.15);M(new THREE.BoxGeometry(.3,.12,.08),'#5d4037',0,-1.55,.15)}
  if(kind==='whistle')M(new THREE.SphereGeometry(.04,6,4),'#ffd600',0,-.62,.08)}
/* Setup */
function lifeInit(){if(LIFE.ok)return;LIFE.ok=1;
  EXTRA.forEach(d=>{const e=new Ent(Object.assign({kind:'ex',speed:3,x:OUT[0],z:OUT[1]},d));addProp(e,d.prop);hideEnt(e,OUT[0],OUT[1]);e.def=d;LIFE.ex[d.id]=e});
  // Fitness corner in front of the dressing room
  const G=new THREE.Group();G.position.set(GYM[0],0,GYM[1]);T.sc.add(G);const mat=(x,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,.06,2),LM(c));m.position.set(x,.03,z);m.receiveShadow=true;G.add(m)};
  mat(-2.5,0,'#26323a');mat(0,0,'#26323a');mat(2.5,0,'#26323a');const rack=new THREE.Mesh(new THREE.BoxGeometry(3,1,.5),LM('#455a64'));rack.position.set(0,.5,-2.2);rack.castShadow=true;G.add(rack);
  for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.5,8),LM('#111'));d.rotation.z=Math.PI/2;d.position.set(-1.2+i*.6,1.08,-2.2);G.add(d)}
  const tb=new THREE.Mesh(new THREE.BoxGeometry(1.9,.72,.8),LM('#90a4ae'));tb.position.set(TABLE[0],.36,TABLE[1]);tb.castShadow=true;T.sc.add(tb);
  // Lawn mower
  const mw=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.6,1.8),SM('#2e7d32',{roughness:.5}));b.position.y=.55;mw.add(b);const s=new THREE.Mesh(new THREE.BoxGeometry(.6,.3,.5),LM('#212121'));s.position.set(0,1,-.3);mw.add(s);
  for(const [x,z] of [[-.6,.6],[.6,.6],[-.6,-.6],[.6,-.6]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.2,10),LM('#111'));w.rotation.z=Math.PI/2;w.position.set(x,.28,z);mw.add(w)}
  mw.traverse(m=>{if(m.isMesh)m.castShadow=true});mw.visible=false;T.sc.add(mw);LIFE.mower=mw;
  // Flash for the photographer
  const fl=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,toneMapped:false,depthWrite:false}));T.sc.add(fl);LIFE.flash=fl;
  if(T.st){if(T.st.co)T.st.co.def={plan:'co'};if(T.st.physio)T.st.physio.def={plan:'physio'};if(T.st.praes)T.st.praes.def={plan:'praes'}}
  lifeSlot()}
function fanLook(i){const r=rng(i*13+7),scarf=r()<.6;return {shirt:scarf?CC[0]:['#455a64','#8d6e63','#37474f','#6d4c41','#2e7d32','#1565c0'][Math.floor(r()*6)],shorts:['#263238','#3e2723','#1a237e','#4e342e'][Math.floor(r()*4)],track:1,skin:['#f1c9a5','#e0ac83','#c99a72','#8d5a3b'][Math.floor(r()*4)],hair:['#2a1c12','#6d4c41','#c9c9c9','#b5835a','#111'][Math.floor(r()*5)],hs:Math.floor(r()*4),cap:r()<.3,stripe:scarf?CC[1]:null}}
function fanCount(){if(S.day===6)return 0;const base=Math.round(S.fans/9)+(S.up.tribuene||0)*3;return clamp(S.day===5?base+4:S.slot===2?0:base,0,12)}
function lifeSlot(){if(!LIFE.ok)return;const now=performance.now()/1000;
  allPlayers().forEach(p=>{const e=T.pl[p.id];if(e){e.lifeT=now+lrand(5,12);e.lact=null;e.busy=null}});
  ['co','physio','praes'].forEach(k=>{const e=T.st&&T.st[k];if(e){e.lifeT=now+lrand(4,8);e.step=-1;e.pact=null}});
  // Fans
  const n=fanCount();while(LIFE.fans.length<n){const i=LIFE.fans.length,e=new Ent({kind:'ex',id:'fan'+i,name:'Supporter',role:'Fan',look:fanLook(i),speed:2.1,x:OUT[0],z:OUT[1],plan:'fan'});hideEnt(e,OUT[0],OUT[1]);e.def={plan:'fan',role:'Fan',name:'Supporter'};LIFE.fans.push(e)}
  LIFE.fans.forEach((e,i)=>{const want=i<n;e.lifeT=now+R()*3;if(want&&e.away){const [x,z]=fanSpot(i);arriveEnt(e,null,x,z)}else if(!want&&!e.away&&e.G.visible)departEnt(e,null)});
  Object.values(LIFE.ex).forEach(e=>{const on=exOn(e);e.lifeT=now+R()*4;e.step=0;if(on&&e.away){const w=route(e)[0];if(w){if(['press','photo','tv','tvc'].includes(e.def.plan))arriveEnt(e,null,w[0],w[1]);else{showEnt(e,-40+lrand(-1,1),-10+lrand(-2,2));e.go(w[0],w[1])}}}else if(!on&&!e.away&&e.G.visible)departEnt(e,null)})}
function fanSpot(i){if(S.day===5)return [-6+(i%8)*2.2,40.5-Math.floor(i/8)*1.6];return i%2?[-24+(i*4.3)%62,27.6+(i%3)*.8]:[47.2+(i%3)*.8,-20+(i*3.7)%36]}
function exOn(e){const d=e.def;if(S.day===6)return d.plan==='clean';if(d.media!==undefined&&S.media<d.media)return false;if(S.day===5)return ['press','photo','tv','tvc','kit'].includes(d.plan);
  if(S.slot===2)return ['clean','kit','ana'].includes(d.plan);if(d.plan==='press'||d.plan==='photo')return S.slot===0||S.day===4;if(d.plan==='tv'||d.plan==='tvc')return S.day===4&&S.slot<2;return true}
/* Waypoints per role: [x,z,dwell time,pose] */
function route(e){const d=e.def,sl=S.slot;switch(d.plan){
  case 'gk':return [[-21,-2,7,'point'],[-21,-6,6,'clip'],[37,-2,7,'point'],[34,3,5,'clap']];
  case 'gym':return [[GYM[0]+1,GYM[1]+1.6,8,'point'],[GYM[0]-1.5,GYM[1]+1.4,6,'clap'],[-12,20,6,'point'],[GYM[0],GYM[1]+2,8,'lift']];
  case 'ana':return sl===2?[[-40,-14,9,'tab'],[-24,37,6,'talk']]:[[-28,26.5,10,'tab'],[10,26,8,'tab'],[-38,-12,9,'talk']];
  case 'physio':return [[TABLE[0]+.4,TABLE[1]+1.1,10,'massage'],[-36,16,6,'talk'],[-30,24,6,'point']];
  case 'kit':return sl===2?[[-41,14,8,'carry'],[30,50,6,'carry']]:[[-41,14,6,'carry'],[-28,24,5,'carry'],[46,-6,5,'carry'],[-41,10,7,'carry']];
  case 'clean':return [[-40,-12,9,'sweep'],[-41,12,9,'sweep'],[-24,34,7,'sweep'],[-36,0,7,'sweep']];
  case 'press':return S.day===5?[[-10,44,10,'pad'],[2,44,8,'mic']]:[[-30,27.5,9,'pad'],[44,26,8,'pad'],[-36,-4,7,'pad']];
  case 'photo':return S.day===5?[[-14,46,8,'photo'],[4,45,8,'photo']]:[[-31,8,7,'photo'],[47,-14,7,'photo'],[20,27.3,7,'photo'],[47,10,7,'photo']];
  case 'tv':return S.day===5?[[-4,45,12,'mic']]:[[-33,27,14,'mic'],[30,27.4,12,'mic']];
  case 'tvc':return S.day===5?[[-4,47.5,12,'tvcam']]:[[-33,29.4,14,'tvcam'],[30,29.8,12,'tvcam']];
  case 'co':return sl===2?[[-46,-6,10,'talk'],[-40,-14,8,'tab']]:[[-12,-12,7,'point'],[20,8,7,'clap'],[8,-20,6,'point'],[-20,10,6,'clip'],[30,-14,6,'point']];
  case 'praes':return [[-44,-5,10,'talk'],[-30,26,9,'clap'],[-24,37,8,'talk'],[-38,-14,8,'point']];
  case 'fan':return null}return []}
/* Players: what they do when they are not training */
function freeToAct(e){return !e.ctl&&e.G.visible&&!e.away&&!e.hold&&!e.act&&!(e.path&&e.path.length)&&Math.hypot(e.tx-e.x,e.tz-e.z)<.3}
function pickPlayerAct(e,p,now){const sl=S.slot,day=S.day,ps=allPlayers().filter(q=>q!==p&&T.pl[q.id]&&freeToAct(T.pl[q.id])&&!T.pl[q.id].busy);
  const near=ps.map(q=>[q,Math.hypot(T.pl[q.id].x-e.x,T.pl[q.id].z-e.z)]).sort((a,b)=>a[1]-b[1]);
  const w=day===6||sl===2?{chat:4,kiosk:3,bench:3,stretch:1}:{chat:3,jog:2,juggle:2,stretch:2,pass:3,shoot:2,gym:p.young?0:1.5,physio:p.fit<70?2:.4,kiosk:.6,bench:.8};
  let tot=0;for(const k in w)tot+=w[k];let r=R()*tot,act='chat';for(const k in w){r-=w[k];if(r<=0){act=k;break}}
  const go=(x,z)=>{e.go(x,z)};
  if((act==='chat'||act==='pass')&&near.length&&near[0][1]<30){const [q]=near[0],o=T.pl[q.id];o.busy=e.busy=now+12;
    if(act==='chat'){const a=R()*6.28,x=o.x+Math.cos(a)*1.3,z=o.z+Math.sin(a)*1.3;go(x,z);e.lact='talk';e.faceTo=[o.x,o.z];o.lact='talk';o.faceTo=[x,z];e.lifeT=o.lifeT=now+lrand(8,13);return}
    const cx=clamp(e.x,PITCH.x0+4,PITCH.x1-4),cz=clamp(e.z,PITCH.z0+4,PITCH.z1-4),a=R()*6.28,ax=cx+Math.cos(a)*5,az=cz+Math.sin(a)*5,bx=cx-Math.cos(a)*5,bz=cz-Math.sin(a)*5;
    go(ax,az);o.go(bx,bz);e.lact=o.lact='pass';e.faceTo=[bx,bz];o.faceTo=[ax,az];e.mate=o;o.mate=null;e.passN=0;e.passT=now+3;e.lifeT=o.lifeT=now+lrand(12,18);return}
  if(act==='jog'){const pts=[[PITCH.x0-2,PITCH.z0-2],[PITCH.x1+2,PITCH.z0-2],[PITCH.x1+2,PITCH.z1+2],[PITCH.x0-2,PITCH.z1+2]],k=Math.floor(R()*4);e.jog=[0,1,2,3,0].map(i=>pts[(k+i)%4]);e.speedSave=e.speed;e.speed=4.4;e.lact='jog';e.go(...e.jog.shift());e.lifeT=now+40;return}
  if(act==='juggle'||act==='stretch'){if(R()<.5)go(clamp(e.x+lrand(-4,4),PITCH.x0,PITCH.x1),clamp(e.z+lrand(-4,4),PITCH.z0,PITCH.z1));e.lact=act;e.faceTo=null;e.lifeT=now+lrand(6,10);return}
  if(act==='shoot'){const g=GOALS[R()<.5?0:1],sx=g[0]+(g[0]<0?lrand(9,15):-lrand(9,15)),sz=g[1]+lrand(-6,6);go(sx,sz);e.lact='shoot';e.faceTo=g;e.shotT=0;e.lifeT=now+lrand(9,13);return}
  if(act==='gym'){go(GYM[0]+lrand(-3,3),GYM[1]+lrand(-.5,.5));e.lact=R()<.5?'lift':'squat';e.faceTo=[GYM[0],GYM[1]-3];e.lifeT=now+lrand(9,14);return}
  if(act==='physio'){if(Object.values(T.pl).some(o=>o.lact==='lie')){e.lifeT=now+2;return}go(TABLE[0],TABLE[1]-1.1);e.lact='lie';e.lifeT=now+lrand(9,13);return}
  if(act==='kiosk'){go(KIOSK[0]+lrand(-2,2),KIOSK[1]+lrand(-1,1.5));e.lact='talk';e.faceTo=[-24,36];e.lifeT=now+lrand(8,12);return}
  if(act==='bench'){const b=BENCH[Math.floor(R()*3)];go(b[0]+lrand(-1,1),b[1]);e.lact='sit';e.faceTo=[b[0],b[1]-5];e.lifeT=now+lrand(8,14);return}
  e.lifeT=now+3}
/* Ball */
function kickBall(a,b,h,dur,cb){let m=LIFE.balls.find(x=>!x.on);if(!m){const g=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),SM('#f4f4f2',{roughness:.5}));g.castShadow=true;T.sc.add(g);m={g};LIFE.balls.push(m)}
  Object.assign(m,{on:true,a,b,h,dur,t:0,cb});m.g.visible=true}
function tickBalls(dt){LIFE.balls.forEach(m=>{if(!m.on)return;m.t+=dt;const k=Math.min(1,m.t/m.dur);m.g.position.set(m.a[0]+(m.b[0]-m.a[0])*k,.17+Math.sin(k*Math.PI)*m.h,m.a[1]+(m.b[1]-m.a[1])*k);if(k>=1){m.on=false;m.g.visible=false;m.cb&&m.cb()}})}
/* Poses after the normal update */
function pose(e,t){const c=e.c,a=e.lact||e.pact;if(!a)return;const ph=e.ph||0,s=Math.sin(t*3+ph);
  if(e.faceTo&&a!=='jog'){const ang=Math.atan2(e.faceTo[0]-e.x,e.faceTo[1]-e.z);let da=ang-e.G.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));e.G.rotation.y+=da*.12}
  switch(a){case 'talk':c.A2.rotation.x=-.5+Math.sin(t*4+ph)*.35;c.A1.rotation.x=-.2+Math.cos(t*3.3+ph)*.2;c.head.rotation.y=Math.sin(t*1.7+ph)*.25;break;
    case 'point':c.A2.rotation.x=-1.5;c.A2.rotation.z=-.1;break;case 'clip':case 'tab':case 'pad':c.A2.rotation.x=-.9;c.head.rotation.x=.3;break;
    case 'clap':{const k=Math.abs(Math.sin(t*7+ph));c.A1.rotation.x=c.A2.rotation.x=-1.2;c.A1.rotation.z=-.5*k;c.A2.rotation.z=.5*k;break}
    case 'photo':c.A2.rotation.x=-1.7;c.A1.rotation.x=-1.6;c.A1.rotation.z=-.4;break;case 'mic':c.A2.rotation.x=-1.25+s*.05;break;case 'tvcam':c.A2.rotation.x=-2.6;c.A2.rotation.z=.4;c.A1.rotation.x=-1.4;break;
    case 'carry':c.A1.rotation.x=c.A2.rotation.x=-1.1;break;case 'sweep':c.A1.rotation.x=c.A2.rotation.x=-.6+Math.sin(t*5+ph)*.45;c.torso.rotation.x=.15;break;
    case 'massage':c.A1.rotation.x=c.A2.rotation.x=-1.3+Math.sin(t*6+ph)*.25;c.torso.rotation.x=.3;break;
    case 'lift':{const k=(Math.sin(t*2.4+ph)+1)/2;c.A1.rotation.x=c.A2.rotation.x=-3.0*k;break}
    case 'squat':{const k=(Math.sin(t*2+ph)+1)/2;e.G.position.y=-.35*k;c.L.rotation.x=c.R.rotation.x=-1.0*k;c.A1.rotation.x=c.A2.rotation.x=-1.5;break}
    case 'stretch':c.A1.rotation.x=c.A2.rotation.x=-3+Math.sin(t*1.2+ph)*.2;c.torso.rotation.z=Math.sin(t*1.2+ph)*.15;break;
    case 'juggle':{const k=Math.abs(Math.sin(t*5+ph));c.R.rotation.x=-.9*k;if(!e.jb){e.jb=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),SM('#f4f4f2'));e.jb.castShadow=true;e.G.add(e.jb)}e.jb.visible=true;e.jb.position.set(.15,.25+k*1.1,.35);c.head.rotation.x=-.2;break}
    case 'sit':e.G.position.y=-.42;c.L.rotation.x=c.R.rotation.x=-1.45;c.A1.rotation.x=c.A2.rotation.x=-.3;break;
    case 'lie':e.G.position.y=.95;e.G.rotation.x=-Math.PI/2;e.G.rotation.y=Math.PI/2;break;
    case 'fan':{const up=Math.sin(t*.7+ph*3)>.85;c.A1.rotation.x=c.A2.rotation.x=up?-2.9+Math.sin(t*9)*.2:-.15;e.G.position.y=up?Math.abs(Math.sin(t*7))*.15:0;break}}}
function clearPose(e){const c=e.c;c.torso.rotation.set(0,0,0);c.A1.rotation.z=c.A2.rotation.z=0;c.head.rotation.x=0;e.G.rotation.x=0;e.G.position.y=0;if(e.jb)e.jb.visible=false}
/* Tick */
function lifeTick(dt,t){if(!LIFE.ok)return;const now=performance.now()/1000;LIFE.t+=dt;tickBalls(dt);
  const night=CINE&&CINE.kind==='day'&&CINE.phase===1;
  // Players
  if(!TR.on&&!CINE){allPlayers().forEach(p=>{const e=T.pl[p.id];if(!e||!e.G.visible||e.away||e.drill||e.evWalk||e.lineup||e.leis||e.ctl)return;
    if(e.hold){if(e.lact){clearPose(e);e.lact=null}return}
    const moving=Math.hypot(e.tx-e.x,e.tz-e.z)>.3||(e.path&&e.path.length);
    if(e.lact==='jog'){if(!moving){if(e.jog&&e.jog.length)e.go(...e.jog.shift());else{e.speed=e.speedSave||e.speed;e.lact=null;e.lifeT=now+lrand(3,6)}}}
    else if(moving){if(e.lact&&e.lact!=='pass'&&e.lact!=='talk'&&e.lact!=='shoot'){}clearPose(e)}
    else if(e.lact){pose(e,t);
      if(e.lact==='pass'&&e.mate&&e.mate.lact==='pass'&&now>e.passT&&Math.hypot(e.mate.tx-e.mate.x,e.mate.tz-e.mate.z)<.3){const A=e.passN%2?e.mate:e,B=e.passN%2?e:e.mate;e.passT=now+2.2;e.passN++;A.c.R.rotation.x=-1.2;kickBall([A.x,A.z],[B.x,B.z],.4,1.1)}
      if(e.lact==='shoot'&&now>(e.shotT||0)){e.shotT=now+3.2;e.c.R.rotation.x=-1.4;const g=e.faceTo;kickBall([e.x,e.z],[g[0]+(g[0]<0?-1:1),g[1]+lrand(-3,3)],lrand(.6,2),.9)}}
    if(now>(e.lifeT||0)&&!moving&&!e.hold&&(!e.busy||now>e.busy)){const was=e.lact;clearPose(e);e.lact=null;e.mate=null;if(was!=='jog')pickPlayerAct(e,p,now)}})}
  else if(TR.on)allPlayers().forEach(p=>{const e=T.pl[p.id];if(e&&e.lact){clearPose(e);e.lact=null;if(e.speedSave){e.speed=e.speedSave;e.speedSave=0}}});
  // Staff, press, fans
  [...Object.values(LIFE.ex),...LIFE.fans,...['co','physio','praes'].map(k=>T.st&&T.st[k]).filter(Boolean)].forEach(e=>{if(!e.def||e.evWalk||e.ctl)return;if(night&&e.G.visible){if(e.kind==='ex')hideEnt(e,OUT[0],OUT[1]);return}if(e.kind==='st'&&(CINE||TR.on))return;if(!e.G.visible||e.away)return;
    if(e.hold){clearPose(e);e.pact=null;return}
    const moving=Math.hypot(e.tx-e.x,e.tz-e.z)>.3||(e.path&&e.path.length);if(moving){clearPose(e);if(e.def.plan==='kit')e.c.A1.rotation.x=e.c.A2.rotation.x=-1.1;return}
    if(e.def.plan==='fan'){e.pact='fan';e.faceTo=S.day===5?[-6,52]:[8,-2];pose(e,t+e.ph);if(now>e.lifeT){e.lifeT=now+lrand(10,25);if(R()<.3){const i=LIFE.fans.indexOf(e),[x,z]=fanSpot(i+Math.floor(R()*5));e.go(x+lrand(-1,1),z)}}return}
    pose(e,t);if(e.pact==='photo'&&R()<dt*.7)flash(e);
    if(now>e.lifeT){const r=route(e);if(!r||!r.length)return;e.step=((e.step||0)+1)%r.length;const w=r[e.step];clearPose(e);e.pact=w[3];e.go(w[0]+lrand(-.6,.6),w[1]+lrand(-.4,.4));e.lifeT=now+w[2]+lrand(0,3);
      if(w[3]==='massage'||w[3]==='lift')e.faceTo=w[3]==='massage'?TABLE:[GYM[0],GYM[1]-3];else if(w[3]==='tvcam'){const tv=LIFE.ex.tv;e.faceTo=tv?[tv.x,tv.z]:null}else if(w[3]==='mic'){e.faceTo=[w[0]+lrand(-3,3),w[1]-4]}else e.faceTo=[8+lrand(-10,10),-2]}});
  // Lawn mower in the afternoon
  const wart=T.st&&T.st.wart;if(wart&&LIFE.mower){const mow=S.slot===1&&S.day<5&&!TR.on&&!CINE&&wart.G.visible&&!wart.hold&&!wart.ctl;
    if(mow){if(!LIFE.mowPath||!LIFE.mowPath.length){LIFE.mowPath=[];for(let x=PITCH.x0;x<=PITCH.x1;x+=4)LIFE.mowPath.push([x,(x/4)%2?PITCH.z1:PITCH.z0])}
      if(Math.hypot(wart.tx-wart.x,wart.tz-wart.z)<.4&&!(wart.path&&wart.path.length)){const n=LIFE.mowPath.shift();wart.steer(n[0],n[1]);wart.speed=3}
      LIFE.mower.visible=true;LIFE.mower.position.set(wart.x,0,wart.z);LIFE.mower.rotation.y=wart.G.rotation.y;wart.G.position.y=.55;wart.c.L.rotation.x=wart.c.R.rotation.x=-1.4;LIFE.mowing=1}
    else if(LIFE.mowing){LIFE.mowing=0;LIFE.mower.visible=false;wart.G.position.y=0;wart.speed=2.2;LIFE.mowPath=null;if(!CINE)wart.go(58,-18)}}
  // Delivery van to the tea hut
  const vk=S.week+'_'+S.day+'_'+S.slot;if(!CINE&&S.day<6&&LIFE.vanKey!==vk&&LIFE.t>4){LIFE.vanKey=vk;if(R()<.7)deliveryVan()}
  // Birds
  LIFE.birdT-=dt;if(LIFE.birdT<0){LIFE.birdT=lrand(25,45);birds()}if(LIFE.birds)tickBirds(dt);
  if(LIFE.flash&&LIFE.flash.material.opacity>0)LIFE.flash.material.opacity=Math.max(0,LIFE.flash.material.opacity-dt*5)}
function flash(e){const f=LIFE.flash;f.position.set(e.x+Math.sin(e.G.rotation.y)*.4,1.75,e.z+Math.cos(e.G.rotation.y)*.4);f.material.opacity=1}
function deliveryVan(){if(!LIFE.van){const g=carMesh('van','#f4f4f2');const sd=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.9),new THREE.MeshBasicMaterial({map:signTex(pk2(R,['GRAN’S PIES','MOORSIDE DAIRY','FIZZBOLT']),'#c62828','#ffffff',512,128)}));sd.position.set(.97,1.4,0);sd.rotation.y=Math.PI/2;g.add(sd);const sd2=sd.clone();sd2.position.x=-.97;sd2.rotation.y=-Math.PI/2;g.add(sd2);T.sc.add(g);g.visible=false;LIFE.van=g}
  const g=LIFE.van;drive(g,[[ENTX,FAR],[ENTX,AISLE+4],[34.5,AISLE+4]],12,()=>setTimeout(()=>{if(CINE)return;drive(g,[[g.position.x,g.position.z],[EXITX,AISLE+4],[EXITX,FAR]],12,()=>{g.visible=false})},14000))}
function birds(){if(LIFE.birds)return;const G=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#2b2b2b',side:THREE.DoubleSide});for(let i=0;i<7;i++){const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.25),m);w.position.set(-Math.abs(i-3)*1.4,0,(i-3)*1.3);w.userData.i=i;G.add(w)}
  const a=R()*6.28,cx=T.me.x,cz=T.me.z;G.position.set(cx-Math.cos(a)*120,24,cz-Math.sin(a)*120);G.userData.v=[Math.cos(a)*18,Math.sin(a)*18];G.rotation.y=Math.atan2(Math.cos(a),Math.sin(a))-Math.PI/2;T.sc.add(G);LIFE.birds=G;LIFE.birdLife=14}
function tickBirds(dt){const G=LIFE.birds;G.position.x+=G.userData.v[0]*dt;G.position.z+=G.userData.v[1]*dt;G.children.forEach(w=>{w.rotation.x=Math.sin(LIFE.t*10+w.userData.i)*.6});LIFE.birdLife-=dt;if(LIFE.birdLife<0){T.sc.remove(G);LIFE.birds=null}}
function exCtx(t){const d=t.def||{},lines=EXLINES[d.plan]||EXLINES.press;return {title:t.name||d.name,sub:t.role||d.role,acts:[['exsay','Chat','',false]],_say:pick(lines)}}
