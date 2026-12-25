/* ===== Mini games: free kicks and penalties, goalkeeper, rondo. One small frame carries all of them (z_mini.js) ===== */
const MG={on:null,el:null,crowd:null};
const mgS=()=>S.mg||(S.mg={best:{},day:{}});
const mgGa=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
const mgLast=n=>String(n).split(' ').pop();
function mgEl(){if(MG.el)return MG.el;const e=MG.el=document.createElement('div');e.id='mgo';
  e.innerHTML='<div class="mgfade"></div><svg class="mgsv"><polyline class="b"/><polyline class="a"/></svg><div class="mgtop"><div class="mgtt"><small></small><b></b></div><div class="mgsc"></div></div><div class="mgbig" role="status"></div><div class="mghint"></div><button class="mgq">Leave</button>';
  $('#app').appendChild(e);const P=(k,v)=>{const g=MG.on;if(!g||v.target.closest('button'))return;v.preventDefault();const r=glc.getBoundingClientRect();g.ptr&&g.ptr(k,v.clientX,v.clientY,v.timeStamp,r)};
  e.addEventListener('pointerdown',v=>{if(MG.pid!==undefined&&MG.pid!==null)return;MG.pid=v.pointerId;try{e.setPointerCapture(v.pointerId)}catch(x){}P('d',v)});e.addEventListener('pointermove',v=>{if(v.pointerId===MG.pid)P('m',v)});
  const up=v=>{if(v.pointerId!==MG.pid)return;MG.pid=null;P(v.type==='pointerup'?'u':'c',v)};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
  e.querySelector('.mgq').addEventListener('click',v=>{v.stopPropagation();const g=MG.on;if(g)g.quit?g.quit():mgEnd()});return e}
const mgQ=s=>mgEl().querySelector(s);
function mgText(a,b){mgQ('.mgtt small').textContent=a||'';mgQ('.mgtt b').textContent=b||''}
function mgHint(t){const e=mgQ('.mghint');if(e.textContent!==t)e.textContent=t||''}
function mgBig(t,c,ms){const e=mgQ('.mgbig');e.textContent=t;e.style.color=c||'#fff';e.classList.remove('sh');void e.offsetWidth;e.classList.add('sh');clearTimeout(MG.bt);MG.bt=setTimeout(()=>e.classList.remove('sh'),ms||1300)}
function mgScore(h){mgQ('.mgsc').innerHTML=h||''}
function mgDots(n,res){mgScore(Array.from({length:n},(_,i)=>`<i class="${res[i]===undefined?'':res[i]?'y':'n'}"></i>`).join(''))}
function mgTrail(p){mgEl().querySelectorAll('polyline').forEach(l=>l.setAttribute('points',(p||[]).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')))}
/* camera without any flight, plus a near plane that cuts away the stand behind us */
function mgCam(x,z,yaw,el,zoom,near){CAM.tok=(CAM.tok||0)+1;CAM.focus=[x,z];CAM.tx=x;CAM.tz=z;CAM.px=CAM.pz=0;CAM.yaw=yaw;CAM.el=el;CAM.zoom=CAM.vz=zoom;const n=near||.1;if(MG.near!==n){MG.near=n;T.cam.near=n;T.vz=0}}
const mgZoom=(w,h)=>Math.max(w/(T.aspect||.46),h||0)/105;
function mgCan(){return !!S.club&&!MG.on&&!PAUSE&&!M&&!CINE&&!TR.on&&!sheet.classList.contains('on')&&!SCENE}
function mgBegin(g){mgEl();ctlStop(1);hideCtx();GOAL=null;if(FL.on&&!FL.on.live)flOut();
  MG.prev={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.uz||CAM.zoom,focus:CAM.focus,pause:PAUSE,home:CAM.home.slice()};PAUSE=true;MG.on=g;g.acts=[];g.t=0;MG.pid=null;MG.near=.1;mgTrail();mgBig('','',1);mgHint('');mgScore('');mgQ('.mgq').textContent=g.match?'Skip':g.cine?'Let the driver do it':'Leave';
  $('#app').classList.add('mgon');MG.el.classList.add('on');mgFade();g.init();return g}
function mgFade(){const f=mgQ('.mgfade');f.style.transition='none';f.style.opacity=1;void f.offsetWidth;f.style.transition='opacity .4s';f.style.opacity=0}
function mgAct(o){const e=new Ent(Object.assign({kind:'mg',noPick:1,speed:5,act:'face'},o));MG.on.acts.push(e);return e}
function mgKill(e){T.sc.remove(e.G);if(e.jb&&e.jb.parent)e.jb.parent.remove(e.jb);const k=T.ents.indexOf(e);if(k>=0)T.ents.splice(k,1);gcFree(e.c)}
function mgEnd(){const g=MG.on;if(!g)return;MG.on=null;(g.acts||[]).forEach(mgKill);(g.objs||[]).forEach(o=>{T.sc.remove(o);o.traverse&&o.traverse(m=>{if(m.geometry&&m.geometry!==BALLG&&!m.userData.keep)m.geometry.dispose()})});g.free&&g.free();
  if(MG.crowd)MG.crowd.visible=false;T.cam.near=.1;T.vz=0;MG.near=.1;MG.el.classList.remove('on');$('#app').classList.remove('mgon');mgTrail();const p=MG.prev;CAM.tok=(CAM.tok||0)+1;CAM.yaw=p.yaw;CAM.el=p.el;CAM.zoom=CAM.vz=p.zoom;CAM.focus=p.focus;CAM.home=p.home;
  if(!g.match&&!g.cine){PAUSE=false;CAM.focus=null;CAM.tx=CAM.home[0];CAM.tz=CAM.home[1];hud()}else PAUSE=true;
  if(g.done)g.done(g.res)}
/* practice pays once a day per game */
function mgPay(k,cat,f,title,txt){const m=mgS(),d=S.season*1e4+dayKey(),first=m.day[k]!==d;f=clamp(f,0,1);const v=first?Math.round((20+(5-lvl())*8)*f):0;if(v>0){m.day[k]=d;S.moral=clamp(S.moral+1,0,100)}save();flow({title,sub:txt,gains:v?{[cat]:v}:null,pay:1,rows:v?[['Morale +1','#5fe3a1']]:first?[]:[['Points once a day. This one was for fun.']],ms:3600})}
function mgBest(k,v){const m=mgS(),o=m.best[k]||0;if(v>o)m.best[k]=v;return v>o&&v>0}
/* every picture */
function mgTick(dt){const g=MG.on;if(!g)return;g.t+=dt;g.tick(dt)}
{const _u=updateCam;updateCam=function(dt){if(MG.on)mgTick(dt);return _u.apply(this,arguments)}}
{const _m=matchTick;matchTick=function(t,dt){if(!MG.on)return _m.apply(this,arguments);const g=MG.on;g.acts.forEach(e=>e.update(dt,t/1000));tickLight(dt);updateCam(dt);if(typeof shadowCull==='function')shadowCull();T.r.render(T.sc,T.cam)}}
{const _d=drOn;drOn=function(){return !MG.on&&_d.apply(this,arguments)}}
/* ---------- the goal end of the stadium ---------- */
const MGX=STX+32*86/70,MGZ=STZ,MGW=4.21,MGH=2.8;
/* people on the stand behind the goal: shoulders, head and hair */
const mgLathe=(p,z)=>new THREE.LatheBufferGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),9).scale(z,1,1);
function mgHair(){const g=new THREE.SphereBufferGeometry(.142,9,6,0,Math.PI*2,0,Math.PI*.56),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);/* the stand looks towards -x: keep the face free */p.setXYZ(i,x+(y<.06?.045:.008),y*(y<.06&&x>0?1:.95)+(y<.06&&x<-.02?.075:.045),p.getZ(i))}g.computeVertexNormals();return g}
function mgCrowd(){const lv=S.up.st_wall||0,[rows,rd,rh]=[[7,1.2,.55],[16,1.25,.85],[30,1.05,.88]][lv],my=[CC[0],CC[1],'#e8e4da','#3a4048',CC[0]],key=lv+CC.join();if(MG.crowd&&MG.ck===key){MG.crowd.visible=true;return}
  if(MG.crowd){T.sc.remove(MG.crowd);MG.crowd.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()})}MG.ck=key;const G=MG.crowd=new THREE.Group(),r=rng(31),nr=Math.min(rows,17);G.userData.noBake=1;
  const bg=mgLathe([[.0,-.31],[.2,-.31],[.21,-.2],[.2,-.02],[.225,.12],[.215,.2],[.14,.275],[.065,.31],[.06,.4]],.66),hg=mgLathe([[.0,-.17],[.05,-.165],[.1,-.1],[.128,-.01],[.13,.06],[.1,.14],[.0,.18]],1.05),hr=mgHair(),SK=['#f1c9a5','#e0ac83','#8d5a3b','#5a3825'],O=new THREE.Object3D(),C=new THREE.Color();
  const P=[];for(let i=0;i<nr;i++)for(let z=-13;z<=13;z+=.82)if(r()<.86)P.push([STX+47+(i+.55)*rd,(i+1)*rh,MGZ+z+(r()-.5)*.25,r()]);
  G.userData.m=[0,1,2].map(q=>{const L=P.filter((_,i)=>i%3===q),g=new THREE.Group(),b=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({color:'#fff'}),L.length),h=new THREE.InstancedMesh(hg,new THREE.MeshLambertMaterial({color:'#fff'}),L.length),hh=new THREE.InstancedMesh(hr,new THREE.MeshLambertMaterial({color:'#fff'}),L.length);
    L.forEach(([x,y,z,k],i)=>{O.position.set(x,y+.45,z);O.updateMatrix();b.setMatrixAt(i,O.matrix);b.setColorAt(i,C.set(my[Math.floor(k*5)]).convertSRGBToLinear());O.position.y=y+.93;O.updateMatrix();h.setMatrixAt(i,O.matrix);h.setColorAt(i,C.set(SK[Math.floor(k*97)%4]).convertSRGBToLinear());O.scale.set(1,k*53%1<.5?1.55:1,1);O.updateMatrix();hh.setMatrixAt(i,O.matrix);O.scale.set(1,1,1);hh.setColorAt(i,C.set(Math.floor(k*97)%4>1?'#17110e':['#2a1c12','#6d4628','#c69a58','#a9a7a3','#1a1310'][Math.floor(k*331)%5]).convertSRGBToLinear())});b.frustumCulled=h.frustumCulled=hh.frustumCulled=false;g.add(b,h,hh);G.add(g);return g});T.sc.add(G)}
function mgCrowdTick(j){const G=MG.crowd;if(!G||!G.visible)return;const t=performance.now()/1000;G.userData.m.forEach((g,i)=>{g.position.y=j?Math.abs(Math.sin(t*7+i*1.3))*.42:Math.max(0,Math.sin(t*2.1+i*2.1))*.05})}
function mgBall(){const b=new THREE.Mesh(BALLG,BALLM);b.castShadow=true;b.scale.setScalar(1.6);b.userData.noBake=1;T.sc.add(b);(MG.on.objs=MG.on.objs||[]).push(b);return b}
const mgCc={},mgC=h=>mgCc[h]||(mgCc[h]=gn_lin(h));
function mgRing(col,r0,r1,wall){const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40),new THREE.MeshBasicMaterial({color:mgC(col),toneMapped:false,transparent:true,opacity:.95,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));if(wall)m.rotation.y=-Math.PI/2;else m.rotation.x=-Math.PI/2;m.renderOrder=20;m.userData.noBake=1;T.sc.add(m);(MG.on.objs=MG.on.objs||[]).push(m);return m}
/* finger to a point on the goal line */
function mgGoalPt(x,y,r){ptr.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(ptr,T.cam);const o=ray.ray.origin,d=ray.ray.direction,k=(MGX-o.x)/d.x;return [o.z+d.z*k-MGZ,o.y+d.y*k]}
function mgGround(x,y,r){ptr.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(ptr,T.cam);const p=new THREE.Vector3();return ray.ray.intersectPlane(GP,p)?[p.x,p.z]:null}
const mgOppLook=n=>{const o=M?M.opp:opp();return {shirt:o.c1,shorts:o.c2,socks:o.c1,skin:['#f1c9a5','#e0ac83','#8d5a3b'][n%3],hair:['#2a1c12','#4a3020','#111'][n%3],hs:n%5,nr:2+n*3%20,numCol:o.c2,w:wmOn()?1:0,sd:n+300}};
const mgGkLook={shirt:'#e8d43a',shorts:'#23262b',socks:'#e8d43a',skin:'#e0ac83',hair:'#2a1c12',hs:0,nr:1,numCol:'#111'};
/* body of a keeper: ready, then a dive to (z,y) with progress k */
function mgKeeper(e,k,z,y,t){const c=e.c,G=e.G;gcState(e).fresh=true;if(k<=0){G.rotation.z=0;G.position.set(e.kx,Math.abs(Math.sin(t*5))*.05,e.kz);G.rotation.y=-Math.PI/2;e.dpose='keeper';e.drill=1;c.A1.rotation.z=-.7;c.A2.rotation.z=.7;c.A1.rotation.x=c.A2.rotation.x=-.4;return}
  e.drill=0;const q=1-Math.pow(1-Math.min(1,k),2.2),dz=z-(e.kz-MGZ),s=Math.sign(dz)||1,a=Math.min(1,Math.abs(dz)/1.6),reach=1.55*a;
  /* the hands arrive at the point, the body hangs behind them */
  const bz=dz-s*reach,by=Math.max(0,(y-.35)*a+(y>2?(1-a)*(y-1.9):0));const fall=k>1?Math.min(1,(k-1)*1.6):0;
  G.position.set(e.kx,by*q*(1-fall*fall)+.12*a*q,e.kz+bz*q);G.rotation.y=-Math.PI/2;G.rotation.z=-s*1.42*a*q*(1-(y>1.7?.22:0));c.A1.rotation.x=c.A2.rotation.x=lerp(-.4,-2.95,q);c.A1.rotation.z=.12;c.A2.rotation.z=-.12;c.L.rotation.z=.16*a;c.R.rotation.z=-.16*a}

/* ---------- 1. penalty and free kick: draw the shot ---------- */
function mgShoot(o){const g={kind:'shoot',match:o.match,who:o.who,n:o.match?1:5,i:-1,res:[],done:o.done,
  init(){mgCrowd();const w=g.who;g.tk=mgAct({x:MGX-20,z:MGZ,look:kitLook(w)});g.k=mgAct({x:MGX-.35,z:MGZ,look:mgGkLook});g.k.kx=MGX-.35;g.k.kz=MGZ;g.ks=o.match?clamp(.5+(M.os-w.a.t)/32,.22,.8):.42;g.wall=[0,1,2,3].map(i=>mgAct({x:MGX-10,z:MGZ+i,look:mgOppLook(i)}));g.b=mgBall();if(g.match)mgText(`${M.min}' · ${mScore()}`,mgLast(w.name));else mgText('Shooting practice',mgLast(w.name));g.next()},
  next(){g.i++;if(g.i>=g.n){g.finish();return}const fk=o.type?o.type==='fk':g.i%2===1||g.i===4,r=Math.random;g.fk=fk;g.st='aim';g.q=0;g.pts=null;mgTrail();
    const d=fk?16.5+(g.i===4?5:r()*4):9.83,z=fk?(r()<.5?-1:1)*(2.5+r()*6):0;g.p0=[MGX-d,MGZ+z];g.dist=Math.hypot(d,z);g.dir=[d/g.dist,-z/g.dist];
    g.b.visible=true;g.b.position.set(g.p0[0],.21,g.p0[1]);const s=z>=0?1:-1;g.side=s;g.tk.G.position.set(g.p0[0]-g.dir[0]*2.6-g.dir[1]*1.1*-s*0,0,g.p0[1]-g.dir[1]*2.6-1);g.tk.steer(g.tk.x,g.tk.z);g.tk.act='face';g.tk.faceTo=[MGX,MGZ];g.tk.G.rotation.y=Math.atan2(MGX-g.tk.x,MGZ-g.tk.z);
    if(fk){const L=8.6,cz=MGZ+s*MGW*.42,D=Math.hypot(MGX-g.p0[0],cz-g.p0[1]),ux=(MGX-g.p0[0])/D,uz=(cz-g.p0[1])/D;g.wx=g.p0[0]+ux*L;g.wz=g.p0[1]+uz*L;g.wh=1.25;g.wall.forEach((e,i)=>{const q=(i-1.5)*.62;e.G.visible=true;e.G.position.set(g.wx-uz*q,0,g.wz+ux*q);e.steer(e.x,e.z);e.act='face';e.faceTo=g.p0;e.G.rotation.y=Math.atan2(g.p0[0]-e.x,g.p0[1]-e.z)})}else g.wall.forEach(e=>{e.G.visible=false});
    const kz=fk?MGZ-s*.7:MGZ;g.k.kz=kz;g.kk=0;
    const mid=MGX-d*.44,vis=d*Math.sin(.4)+15;mgCam(mid,MGZ+z*.45,-Math.PI/2,.4,mgZoom(fk?14.5+Math.abs(z)*.6:12.4,vis),350);
    if(!g.match)mgDots(g.n,g.res);mgHint(fk?'Draw the shot from the ball into the goal. Draw a curve to bend it round the wall.':'Draw the shot from the ball into a corner. Fast is hard, slow is precise.');if(g.match||g.i===0)mgBig(fk?'Free kick!':'Penalty!','#ffc43a',1100)},
  ptr(k,x,y,t,r){if(g.st!=='aim')return;if(k==='d'){g.pts=[[x,y,t]];g.r=r}else if(!g.pts)return;else if(k==='m'){const l=g.pts[g.pts.length-1];if(Math.hypot(x-l[0],y-l[1])>3)g.pts.push([x,y,t]);mgTrail(g.pts.map(q=>[q[0]-r.left,q[1]-r.top]))}
    else{g.pts.push([x,y,t]);const a=g.pts[0],b=g.pts[g.pts.length-1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<44||b[1]>a[1]-20){g.pts=null;mgTrail();mgHint('Swipe up from the ball towards the goal.');return}g.shot(a,b,len,r)}},
  shot(a,b,len,r){const w=g.who,dt=Math.max(.05,(b[2]-a[2])/1000),pw=clamp((len/r.height/dt-.35)/2.3,0,1);let [z,y]=mgGoalPt(b[0],b[1],r);
    if(y<0){/* a short flick: carry on in the same direction */const P=mgGround(a[0],a[1],r),Q=mgGround(b[0],b[1],r),dx=Q[0]-P[0];z=dx>.1?g.p0[1]-MGZ+(Q[1]-P[1])/dx*(MGX-g.p0[0]):0;y=.35+pw*1.5}
    let cu=0;const nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;g.pts.forEach(q=>{const v=(q[0]-a[0])*nx+(q[1]-a[1])*ny;if(Math.abs(v)>Math.abs(cu))cu=v});cu=clamp(cu/len,-.3,.3);if(Math.abs(cu)<.035)cu=0;
    const sd=(.1+.42*Math.max(0,1-w.a.t/22)+.55*pw*pw)*(g.dist/15);z+=mgGa()*sd;y=Math.max(.16,Math.min(7,y+mgGa()*sd*.6));z=clamp(z,-13,13);
    g.z=z;g.y=y;g.cu=cu*g.dist*1.9;g.pw=pw;g.T=g.dist/lerp(15,27,pw)*(g.fk?1.08:1.2);g.h=g.fk?(.5+g.dist*.07)*(1.2-.38*pw):(.25+.02*g.dist)*(1.1-.5*pw);g.st='run';g.q=0;g.tk.speed=5.5;g.tk.act=null;g.tk.steer(g.p0[0]-g.dir[0]*.55,g.p0[1]-g.dir[1]*.55-.12);
    /* the keeper reads the first direction, so a bent ball fools him */
    const ks=g.ks,inn=Math.abs(z)<MGW-.1&&y<MGH-.08;let dl=.3-.12*ks+Math.abs(cu)*1.15,rea;const kz=g.k.kz-MGZ;
    if(!g.fk&&Math.random()<.62){const s=Math.random()<.5?-1:1;g.kd=[s*(2.1+Math.random()*.9),.5+Math.random()*1.1];g.ka=-.12;rea=Math.sign(z)===s&&Math.abs(z)>.5?3.1+ks*.9:.2;g.sv=inn&&Math.sign(z)===s&&Math.abs(z)<rea&&y<2.15&&Math.random()<.9}
    else{rea=.95+Math.max(0,g.T-dl)*(4.4+2.4*ks);rea=Math.min(rea,4-Math.abs(cu)*3)*(.86+Math.random()*.24)-(y>2.05?.32:0)-(y<.4?.15:0);const D=Math.abs(z-kz);g.sv=inn&&D<rea;g.ka=dl;const m=g.sv?z:kz+clamp(z-kz,-rea,rea);g.kd=[m,clamp(y,.4,2.3)]}
    if(g.sv)g.kd=[z,clamp(y,.3,2.5)];
    g.hit='';if(g.fk){for(let u=.05;u<1;u+=.02){const p=g.at(u);if(p[0]>=g.wx){const s2=Math.abs(p[2]-g.wz);if(s2<g.wh+.2&&p[1]<2.15){g.hit='wall';g.hu=u}break}}}
    if(!g.hit){const az=Math.abs(z);if((Math.abs(az-MGW)<.13&&y<MGH+.1)||(Math.abs(y-MGH)<.12&&az<MGW+.1))g.hit='post';else if(!inn)g.hit=y>=MGH?'over':'wide';else g.hit=g.sv?'saved':'goal'}},
  at(u){const dz=g.z+MGZ-g.p0[1],dx=MGX-g.p0[0];return [g.p0[0]+dx*u,.21+(g.y-.21)*u+4*g.h*u*(1-u),g.p0[1]+dz*u+g.cu*4*u*(1-u)]},
  over(){const h=g.hit,ok=h==='goal';g.res[g.i]=ok;g.st='res';g.q=0;const p=g.b.position;
    const T_={goal:pick(['GOAL!','What a hit!','Top finish!']),saved:'Saved!',wall:'Into the wall',post:'Off the post!',over:'Over the bar',wide:'Wide'}[h];mgBig(T_,ok?'#5cf2a0':'#ff9c8f',1500);
    g.v=ok?[4+g.pw*4,0,(g.z>0?-1:1)*.4]:h==='saved'?[-5,2.5,(g.z>0?1:-1)*3.2]:h==='wall'?[-4,3,(Math.random()-.5)*5]:h==='post'?[-7,1,(g.z>0?-1:1)*2]:[10,2,g.z*.6];
    if(ok){g.tk.act='cheer';g.tk.steer(g.tk.x,g.tk.z);if(!g.match)SFX.roar();CAM.shake=.25;if(navigator.vibrate)navigator.vibrate(50)}else{SFX.groan();if(h==='post')tone(720,.3,{type:'triangle',v:.12,to:640})}
    if(!g.match)mgDots(g.n,g.res)},
  tick(dt){const n=performance.now()/1000;g.q+=dt;mgCrowdTick(g.st==='res'&&g.res[g.i]);
    if(g.st==='aim'){mgKeeper(g.k,0,0,0,n);if(g.match&&g.q>22)g.quit()}
    else if(g.st==='run'){mgKeeper(g.k,0,0,0,n);if(g.q>.42){g.st='fly';g.q=0;SFX.kick();gcState(g.tk).kick=1;mgTrail();mgHint('')}}
    else if(g.st==='fly'){const u=Math.min(1,g.q/g.T),p=g.at(u);g.b.position.set(...p);g.b.rotation.z-=dt*14;g.b.rotation.y+=g.cu*dt*3;
      const ka=g.ka<0?g.q+.12:g.q-g.ka;mgKeeper(g.k,ka<=0?0:ka/Math.max(.22,g.ka<0?.42:g.T-g.ka),g.kd[0],g.kd[1],n);
      if(g.fk)g.wall.forEach((e,i)=>{const j=Math.sin(clamp((g.q-.08)/.62,0,1)*Math.PI);e.G.position.y=j*(.36+i*.03);e.c.A1.rotation.x=e.c.A2.rotation.x=-.5;gcState(e).fresh=true});
      if(g.hit==='wall'&&u>=g.hu||u>=1)g.over()}
    else if(g.st==='res'){const p=g.b.position,v=g.v;p.x+=v[0]*dt;p.y+=v[1]*dt;p.z+=v[2]*dt;v[1]-=9.8*dt;if(p.y<.21){p.y=.21;v[1]=Math.abs(v[1])*.45;v[0]*=.8;v[2]*=.8}if(g.hit==='goal'){const back=MGX+.7+Math.max(0,1.2-p.y*.3);if(p.x>back){p.x=back;v[0]*=-.12}if(Math.abs(p.z-MGZ)>MGW-.3)v[2]=0}g.b.rotation.z-=v[0]*dt*3;
      mgKeeper(g.k,g.hit==='wall'?0:1+g.q*1.4,g.kd[0],g.kd[1],n);if(g.q>(g.match?1.9:1.55)){if(g.match)g.finish();else g.next()}}},
  quit(){if(g.match&&g.st!=='res'){g.res=[Math.random()<(g.fk?.13:.76)];g.auto=1}else if(!g.match){mgEnd();return}g.finish()},
  finish(){const s=g.res.filter(Boolean).length;if(g.match){g.res={goal:!!g.res[0],hit:g.hit,auto:g.auto};mgEnd();return}
    const nb=mgBest('shoot',s);mgEnd();mgPay('shoot','t',s/5,`${s} of 5 scored`,nb?'New record':'Your best: '+(mgS().best.shoot||0)+' of 5')}};return mgBegin(g)}

/* ---------- 2. goalkeeper: one dive ---------- */
function mgKeep(o){const gkp=o.match?M.xi[0].p:(S.players.find(p=>p.pos==='GK'&&!p.inj)||S.players[0]),g={kind:'keep',match:o.match,n:o.match?1:5,i:-1,res:[],done:o.done,
  init(){mgCrowd();g.k=mgAct({x:MGX-.35,z:MGZ,look:kitLook(gkp)});g.k.kx=MGX-.35;g.k.kz=MGZ;g.tk=mgAct({x:MGX-13,z:MGZ,look:mgOppLook(2+Math.floor(Math.random()*6))});g.b=mgBall();g.ring=mgRing('#ffc43a',.62,.78,1);g.ring.visible=false;mgText(g.match?`${M.min}' · ${mScore()}`:'Goalkeeper practice',mgLast(gkp.name));mgCam(MGX-4.4,MGZ,-Math.PI/2,.4,mgZoom(12.4,19),350);g.next()},
  next(){g.i++;if(g.i>=g.n){g.finish();return}g.st='wait';g.q=0;g.dv=null;g.kk=0;g.ok=undefined;g.w=1+Math.random()*1.2;g.p0=[MGX-9.83,MGZ];g.b.position.set(g.p0[0],.21,g.p0[1]);const s=Math.random()<.5?-1:1,hard=g.match?clamp(.45+(M.os-gkp.a.d)/30,.2,.9):g.i/4;g.hard=hard;
    g.z=s*(.6+Math.random()*(2.4+hard*.7));if(Math.random()<.1)g.z=(Math.random()-.5)*.5;g.y=.25+Math.random()*2.05;g.T=lerp(1.05,.7,hard);g.tk.G.position.set(g.p0[0]-3.4,0,MGZ-s*1.5);g.tk.steer(g.tk.x,g.tk.z);g.tk.act='face';g.tk.faceTo=[MGX,MGZ];g.tk.G.rotation.y=Math.PI/2;g.ring.visible=false;
    if(!g.match)mgDots(g.n,g.res);mgHint('Watch the kick. Then swipe where you want to dive, or tap the spot.');if(g.match||!g.i)mgBig(g.match?'Penalty against us':'Get ready','#ffc43a',1100)},
  ptr(k,x,y,t,r){if(g.dv||g.st==='wait'||g.st==='res')return;if(k==='d'){g.d0=[x,y];return}if(!g.d0)return;const dx=x-g.d0[0],dy=y-g.d0[1],L=Math.hypot(dx,dy);
    if(L>38){const ux=dx/L,uy=-dy/L,bx=g.z,by=(g.y-1.15)*1.6,bl=Math.hypot(bx,by)||1;const ok=g.st==='fly'&&(ux*bx+uy*by)/bl>.7;g.dive(ok?[g.z,g.y]:[ux*3,clamp(1.15+uy*1.15,.3,2.4)])}
    else if(k==='u'){const [z,h]=mgGoalPt(x,y,r);if(Math.abs(z)<6&&h>-1&&h<4.5)g.dive([clamp(z,-3.9,3.9),clamp(h,.3,2.5)])}},
  dive(p){if(g.dv)return;g.dv=p;g.dt=0;g.d0=null;SFX.whoosh(.05)},
  tick(dt){const n=performance.now()/1000;g.q+=dt;mgCrowdTick(g.st==='res'&&g.ok);
    if(g.dv)g.dt+=dt;const D=.4,kk=g.dv?g.dt/D:0;
    if(g.st==='wait'){if(g.q>g.w){g.st='run';g.q=0;g.tk.act=null;g.tk.speed=6.4;g.tk.steer(g.p0[0]-.5,MGZ-Math.sign(g.z)*.12);mgHint('')}}
    else if(g.st==='run'){if(g.q>.56){g.st='fly';g.q=0;SFX.kick();gcState(g.tk).kick=1;g.ring.position.set(MGX-.1,g.y,MGZ+g.z)}}
    else if(g.st==='fly'){const u=Math.min(1,g.q/g.T);g.b.position.set(lerp(g.p0[0],MGX-.35,u),.21+(g.y-.21)*u+4*.35*u*(1-u),MGZ+g.z*u);g.b.rotation.z-=dt*14;const show=.16*(1-clamp(gkp.a.d,0,20)/20);g.ring.visible=g.q>show;g.ring.scale.setScalar(1+(1-u)*1.9);
      if(u>=1){const p=g.dv,e=Math.min(1,kk),q=1-Math.pow(1-e,2.2),hz=p?p[0]*q:0,hy=p?lerp(1.2,p[1],q):1.2,miss=Math.hypot(g.z-hz,(g.y-hy)*.8);g.ok=p?miss<1+gkp.a.d*.018:Math.abs(g.z)<.75;if(g.ok&&!p)g.dv=[g.z,g.y],g.dt=.3;g.res[g.i]=g.ok;g.st='res';g.q=0;g.ring.visible=false;
        mgBig(g.ok?pick(['Saved!','What a save!','Great hands!']):'Goal conceded',g.ok?'#5cf2a0':'#ff9c8f',1500);g.v=g.ok?[-6,3,Math.sign(g.z)*4]:[4,0,0];if(g.ok){SFX.roar();CAM.shake=.3;if(navigator.vibrate)navigator.vibrate(50)}else if(!g.match)SFX.groan();if(!g.match)mgDots(g.n,g.res)}}
    else if(g.st==='res'){const p=g.b.position,v=g.v;p.x+=v[0]*dt;p.y+=v[1]*dt;p.z+=v[2]*dt;v[1]-=9.8*dt;if(p.y<.21){p.y=.21;v[1]=Math.abs(v[1])*.45;v[0]*=.8;v[2]*=.8}if(!g.ok&&p.x>MGX+1.5){p.x=MGX+1.5;v[0]=0}if(!g.ok&&g.q>.2)g.tk.act='cheer';if(g.q>1.7){if(g.match)g.finish();else g.next()}}
    mgKeeper(g.k,g.dv?Math.max(.01,kk>1?1+(kk-1)*.5:kk):0,g.dv?g.dv[0]:0,g.dv?g.dv[1]:1,n)},
  quit(){if(!g.match){mgEnd();return}if(g.st!=='res'){g.ok=Math.random()<.24;g.auto=1}g.finish()},
  finish(){const s=g.res.filter(Boolean).length;if(g.match){g.res={saved:!!g.ok,auto:g.auto};mgEnd();return}const nb=mgBest('keep',s);mgEnd();mgPay('keep','d',s/5,`${s} of 5 saved`,nb?'New record':'Your best: '+(mgS().best.keep||0)+' of 5')}};return mgBegin(g)}

/* ---------- 3. rondo: pass in time, find the open man ---------- */
function mgRondo(){const X=8,Z=-2,RR=7.2,N=6,g={kind:'rondo',score:0,combo:0,
  init(){DR.groups.forEach(drKill);DR.groups=[];g.hid=T.ents.filter(e=>e.G.visible&&e.x>-27&&e.x<43&&e.z>-26&&e.z<22);g.hid.forEach(e=>{e.G.visible=false});
    const L=S.players.filter(p=>p.pos!=='GK'&&!p.inj).sort(()=>Math.random()-.5).slice(0,N+2);g.p=L.slice(0,N).map((p,i)=>{const a=i/N*Math.PI*2+.3,e=mgAct({x:X+Math.cos(a)*RR,z:Z+Math.sin(a)*RR,look:kitLook(p)});e.nm=mgLast(p.name);e.faceTo=[X,Z];e.ring=mgRing('#5cf2a0',.74,1.02);e.ring.position.set(e.x,.07,e.z);e.ring.material.depthTest=true;return e});
    g.d=[0,1].map(i=>{const p=L[(N+i)%L.length],lk=Object.assign({},kitLook(p),{shirt:'#ff8a2b',tex:null,socks:'#ff8a2b'}),e=mgAct({x:X+i*2-1,z:Z,look:lk});e.act=null;if(i)e.G.visible=false;return e});g.b=mgBall();g.beat=mgRing('#ffffff',1.02,1.22);g.beat.material.depthTest=true;
    mgText('Rondo','0 points');mgCam(X,Z+.4,Math.PI/4,.98,mgZoom(18.2,22));mgHint('Tap a team-mate with a green ring. Pass when the white ring closes for a bonus.');mgBig('Keep the ball!','#ffc43a',1100);g.h=0;g.take(0)},
  take(i){g.h=i;g.st='hold';g.q=0;g.B=Math.max(.72,1.3-g.score*.022);const e=g.p[i];g.b.position.set(e.x+(X-e.x)*.1,.21,e.z+(Z-e.z)*.1)},
  n2(){return g.score>=8?2:1},
  open(j){const a=g.p[g.h],b=g.p[j],dx=b.x-a.x,dz=b.z-a.z,L2=dx*dx+dz*dz;return !g.d.slice(0,g.n2()).some(d=>{const u=((d.x-a.x)*dx+(d.z-a.z)*dz)/L2;return u>.08&&u<.95&&Math.hypot(d.x-a.x-dx*u,d.z-a.z-dz*u)<1.05})},
  ptr(k,x,y){if(k!=='d'||g.st!=='hold')return;let b=-1,bd=74;g.p.forEach((e,i)=>{if(i===g.h)return;const [sx,sy]=toScreen(e.x,.9,e.z),d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;b=i}});if(b<0)return;
    const pf=Math.abs(g.q-g.B)<.17,ok=g.open(b);g.pf=pf;g.to=b;g.ok=ok;g.st='pass';g.q=0;const a=g.p[g.h],e=g.p[b];g.a=[a.x,a.z];g.e=[e.x,e.z];g.T=Math.hypot(e.x-a.x,e.z-a.z)/(pf?25:19);SFX.kick();gcState(a).kick=1;if(!ok){/* who cuts it out */let m=null,md=9;g.d.slice(0,g.n2()).forEach(d=>{const dx=e.x-a.x,dz=e.z-a.z,u=((d.x-a.x)*dx+(d.z-a.z)*dz)/(dx*dx+dz*dz),q=Math.hypot(d.x-a.x-dx*u,d.z-a.z-dz*u);if(u>.05&&u<.97&&q<md){md=q;m=u}});g.cut=m||.5}},
  tick(dt){g.q+=dt;const v=Math.min(7.6,3.7+g.score*.13),h=g.p[g.h];
    if(g.st!=='end'){const t=g.st==='pass'?g.p[g.to]:h;g.d.forEach((d,i)=>{if(i&&g.n2()<2)return;if(i&&!d.G.visible){d.G.visible=true;d.G.position.set(X,0,Z);mgBig('Second man!','#ff8a2b',1100)}
        d.speed=v*(i?.86:1);if(!i)d.steer(t.x,t.z);else{/* the second one covers the middle in front of the ball */d.steer(X+(t.x-X)*.35+Math.sin(g.t*1.7)*2,Z+(t.z-Z)*.35+Math.cos(g.t*1.3)*2)}})}
    if(g.st==='hold'){const u=g.q/g.B;g.beat.visible=u<1.25;g.beat.position.set(h.x,.08,h.z);g.beat.scale.setScalar(Math.max(.86,1+(1-u)*1.5));g.beat.material.color.copy(mgC(Math.abs(g.q-g.B)<.17?'#ffb300':'#ffffff'));h.faceTo=[X,Z];
      g.p.forEach((e,i)=>{e.ring.visible=i!==g.h;if(i!==g.h)e.ring.material.color.copy(mgC(g.open(i)?'#3dff8f':'#ff3b2b'))});
      if(g.d.slice(0,g.n2()).some(d=>Math.hypot(d.x-h.x,d.z-h.z)<1.15))g.lose('Tackled!')}
    else if(g.st==='pass'){g.beat.visible=false;const u=Math.min(1,g.q/g.T);g.b.position.set(lerp(g.a[0],g.e[0],u),.21+Math.sin(u*Math.PI)*.15,lerp(g.a[1],g.e[1],u));g.b.rotation.x+=dt*16;if(!g.ok&&u>=g.cut){g.lose('Intercepted!');return}
      if(u>=1){g.combo=g.pf?g.combo+1:0;const p=g.pf?2:1;g.score+=p;if(g.pf){mgBig(g.combo>1?`Perfect ×${g.combo}`:'Perfect!','#ffc43a',650);tone(520+Math.min(8,g.combo)*70,.16,{type:'triangle',v:.07})}else SFX.tick();mgText('Rondo',g.score+' points');if(g.score>1)mgHint('');g.take(g.to)}}
    else if(g.st==='end'&&g.q>1.5)g.finish()},
  lose(t){g.st='end';g.q=0;g.beat.visible=false;g.p.forEach(e=>{e.ring.visible=false});g.d[0].act='cheer';g.d.forEach(d=>d.steer(d.x,d.z));mgBig(t,'#ff9c8f',1400);SFX.whistle(1)},
  free(){(g.hid||[]).forEach(e=>{if(!e.away)e.G.visible=true})},
  finish(){const s=g.score,nb=mgBest('rondo',s);mgEnd();mgPay('rondo','c',s/24,`Rondo: ${s} points`,nb?'New record':'Your best: '+(mgS().best.rondo||0))}};return mgBegin(g)}

/* ---------- in the match ---------- */
{const _l=log0;log0=function(){const r=_l.apply(this,arguments);if(M){M.spA=[12+Math.random()*50,Math.random()<.3?60+Math.random()*22:99];M.spK=Math.random()<.35?18+Math.random()*60:99}return r}}
function mgMatch(){if(M.skipping||MG.on||M.dec||M.frozen||M.min<4||M.min>=89||M.min===45||M.z<3||!M.spA)return false;
  const back=f=>r=>{const was=g0;f(r);if(was&&!M.done&&!M.ht)M.run=true;renderMatch()},g0=M.run;
  if(M.ps===0&&M.min>=M.spA[0]){M.spA.shift();if(!M.spA.length)M.spA=[99];const fk=Math.random()<.62,L=liveXi().filter(([s])=>SLOTPOS[s.sl]!=='GK').sort((a,b)=>(b[0].p.a.t*1.2+(fk?b[0].p.a.k:0))-(a[0].p.a.t*1.2+(fk?a[0].p.a.k:0))),[s,i]=L[0],xg=fk?.12:.76;mlog(fk?`Free kick for us. ${s.p.name} puts the ball down.`:`Penalty for us! ${s.p.name} takes it.`,1);M.run=false;
    const cb=back(r=>{stSet(fk?'fk':'pen',r.goal);M.xg[0]+=xg;M.shots[0]++;award(i,'t',Math.round(xg*30)+2);if(r.goal){s.g++;goal(0,s.p.name,xg,fk?'puts the free kick in':'scores the penalty')}else{mlog(`${fk?'Free kick':'Penalty'} by ${s.p.name}: ${{wall:'into the wall',post:'off the post',over:'over the bar',wide:'wide'}[r.hit]||'saved'}.`,fk?0:2);M.ps=1;M.z=0}});
    setTimeout(()=>{if(M&&!M.skipping&&!M.frozen&&!M.done)mgShoot({match:1,type:fk?'fk':'pen',who:s.p,done:cb})},450);return true}
  if(M.ps===1&&M.min>=M.spK){M.spK=99;mlog(`Penalty for ${M.opp.n}! ${mgLast(M.xi[0].p.name)} stands on the line.`,2);M.run=false;const cb=back(r=>{stSet('sv',r.saved);M.xg[1]+=.76;M.shots[1]++;if(r.saved){award(0,'d',14);mlog(`${M.xi[0].p.name} saves the penalty!`,1);M.ps=0;M.z=1}else goal(1,'',.76)});
    setTimeout(()=>{if(M&&!M.skipping&&!M.frozen&&!M.done)mgKeep({match:1,done:cb})},450);return true}
  return false}
{const _a=act;act=function(){return mgMatch()?'dec':_a.apply(this,arguments)}}
{const _k=skipMatch;skipMatch=function(){if(MG.on)return;return _k.apply(this,arguments)}}

/* ---------- one button on the grounds, one tap per game ---------- */
const mgTaker=()=>S.players.filter(p=>!p.inj&&p.pos!=='GK').sort((a,b)=>b.a.t-a.a.t)[0]||S.players[1];
const MGL=[['shoot','Free kicks','of 5',()=>mgShoot({who:mgTaker()})],['keep','Goalkeeper','of 5',()=>mgKeep({})],['rondo','Rondo','',()=>mgRondo()],['bus','Drive the bus','',()=>mgBus({})],['plough','Snow plough','',()=>snGo()]];
{const b=document.createElement('button'),m=document.createElement('div');b.id='playBtn';b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 7.6l4.2 3-1.6 5H9.4l-1.6-5z" fill="currentColor"/></svg>Play';b.setAttribute('aria-expanded','false');m.id='playMenu';$('#app').append(b,m);
  const shut=()=>{m.classList.remove('on');b.setAttribute('aria-expanded','false')};
  const list=()=>MGL.filter(q=>q[0]!=='plough'||snOn());
  b.addEventListener('click',e=>{e.stopPropagation();if(m.classList.contains('on'))return shut();if(!mgCan())return;const B=mgS().best;m.innerHTML=list().map(q=>`<button data-mgp="${q[0]}"><b>${q[1]}</b><small>${q[0]==='plough'?'Snow on the pitch':B[q[0]]?`Best ${B[q[0]]}${q[2]?' '+q[2]:q[0]==='bus'?' s left':''}`:'New'}</small></button>`).join('');m.style.top=(b.offsetTop+44)+'px';m.classList.add('on');b.setAttribute('aria-expanded','true')});
  m.addEventListener('click',e=>{const q=e.target.closest('[data-mgp]');if(!q)return;e.stopPropagation();shut();if(!mgCan())return;MGL.find(x=>x[0]===q.dataset.mgp)[3]()});
  document.addEventListener('pointerdown',e=>{if(m.classList.contains('on')&&!e.target.closest('#playMenu,#playBtn'))shut()},true);
  setInterval(()=>{try{const st=$('#p-k'),row=st&&st.parentElement,v=row&&row.offsetParent&&mgCan()&&!CTL.e&&!flGone()&&!FL.on;if(!v){b.style.display='none';shut();return}const r=row.getBoundingClientRect(),a=$('#app').getBoundingClientRect();b.style.top=(r.bottom-a.top+8)+'px';b.style.display='flex'}catch(e){}},400)}
{const _c=ctxFor;ctxFor=function(t){const c=_c.apply(this,arguments);if(!c||!t)return c;const add={torwand:['mg:shoot','Play','Free kicks',false],passwand:['mg:rondo','Play','Rondo',false],bus:['mg:bus','Drive','Yourself',false]}[t.key];if(add&&!(t.key==='bus'&&flGone()))c.acts=[...c.acts,add];return c};
 const _d=doAct;doAct=function(a){if(a&&a.startsWith('mg:')){if(PAUSE)return;hideCtx();const q=MGL.find(x=>x[0]===a.slice(3));if(mgCan())q[3]();return}return _d.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`
#app.mgon :is(#hud,#dock,#tags,#ctx,#tipsBtn,#skipSat,#playBtn,#flc,#recenter,#cineSkip,#cineDrive,#ctlBar,#ctlAct,#toast,#slotfx){visibility:hidden!important;pointer-events:none!important}#app.mgon #match{visibility:hidden;pointer-events:none}
#mgo{position:absolute;inset:0;z-index:55;display:none;touch-action:none;user-select:none;-webkit-user-select:none;color:#fff;font-family:Barlow,sans-serif}#mgo.on{display:block}
#mgo .mgfade{position:absolute;inset:0;background:#0b0d0c;pointer-events:none}#mgo .mgsv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mgo polyline{fill:none;stroke-linecap:round;stroke-linejoin:round}#mgo .b{stroke:rgba(0,0,0,.35);stroke-width:12}#mgo .a{stroke:#ffc43a;stroke-width:6}
#mgo .mgtop{position:absolute;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-radius:16px;background:rgba(12,16,16,.88);pointer-events:none}
#mgo .mgtt small{display:block;font:600 13px/1.2 Barlow;color:rgba(255,255,255,.75)}#mgo .mgtt b{display:block;font:800 23px/1.1 'Barlow Condensed',Barlow}#mgo .mgsc{display:flex;gap:7px;align-items:center;font:800 24px/1 'Barlow Condensed',Barlow;font-variant-numeric:tabular-nums}#mgo .mgsc i{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.55)}#mgo .mgsc .y{background:#21d07a;border-color:#21d07a}#mgo .mgsc .n{background:#ff6b5e;border-color:#ff6b5e}
#mgo .mgbig{position:absolute;left:0;right:0;top:19%;text-align:center;font:800 46px/1 'Barlow Condensed',Barlow;text-shadow:0 3px 14px rgba(0,0,0,.6),0 1px 2px rgba(0,0,0,.7);opacity:0;transform:scale(.7);pointer-events:none}#mgo .mgbig.sh{opacity:1;transform:none;transition:opacity .12s,transform .28s cubic-bezier(.2,1.5,.4,1)}
#mgo .mghint{position:absolute;left:16px;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));margin:0 auto;max-width:400px;text-align:center;font:600 15.5px/1.35 Barlow;padding:10px 14px;border-radius:14px;background:rgba(12,16,16,.88);pointer-events:none}#mgo .mghint:empty{display:none}
#mgo .mgq{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom));min-width:110px;min-height:46px;padding:0 18px;border:1px solid rgba(255,255,255,.22);border-radius:23px;background:rgba(12,16,16,.88);color:#fff;font:700 15px Barlow;touch-action:manipulation}
#playBtn{position:absolute;left:12px;z-index:30;display:none;align-items:center;gap:6px;height:36px;padding:0 14px 0 10px;border:1px solid rgba(255,255,255,.16);border-radius:18px;background:rgba(10,14,12,.7);color:#f3f5f4;font:800 14px Barlow;touch-action:manipulation}#playBtn::after{content:'';position:absolute;inset:-6px}
#playMenu{position:absolute;left:12px;z-index:31;display:none;grid-template-columns:1fr;gap:4px;width:210px;padding:6px;border-radius:18px;background:rgba(12,16,16,.94);box-shadow:0 12px 34px rgba(0,0,0,.4)}#playMenu.on{display:grid}#playMenu button{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:0 12px;border:0;border-radius:12px;background:rgba(255,255,255,.07);color:#fff;text-align:left;touch-action:manipulation}#playMenu b{font:800 16px Barlow}#playMenu small{font:600 12.5px Barlow;color:rgba(255,255,255,.7)}
#app:has(#toast.on) #playBtn,#app.flon #ctlBar{opacity:0;pointer-events:none}
@media (prefers-reduced-motion:reduce){#mgo .mgbig.sh{transition:none}}`;document.head.appendChild(st)}
