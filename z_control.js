/* ===== Free camera and character control =====
   Default: the map is free. One finger drags it, two fingers zoom and turn. Nobody has to walk anywhere.
   Optional: pick a person and choose Control. Then the camera follows that person and one finger steers. */
const CTL={e:null,me:0,ring:null,mow:null,shotT:0,near:null,ui:'',zoom:0};
Object.assign(CAM,{home:[-27,6],uz:.78,vel:null,held:false});
function ctlEnt(){return CTL.e}
function ctlBase(){return CTL.e?[CTL.e.x,CTL.e.z]:CAM.home}
/* screen pixels (from the middle of the picture) to metres on the ground */
function ctlScr(dx,dy,zoom,yaw){const h=glc.clientHeight||800,s=105*zoom*(CAM.mz||1)/h,el=Math.sin(CAM.el||.6155),a=dx*s,b=dy*s/el;return [Math.cos(yaw)*a+Math.sin(yaw)*b,-Math.sin(yaw)*a+Math.cos(yaw)*b]}
const ctlMid=(x,y)=>{const r=glc.getBoundingClientRect();return [x-r.left-r.width/2,y-r.top-r.height/2]};
function ctlClamp(){const h=CAM.home;h[0]=clamp(h[0],-96,STX+92);h[1]=clamp(h[1],lerp(-84,STZ-84,clamp((h[0]-90)/110,0,1)),lerp(132,40,clamp((h[0]-120)/160,0,1)))}
function panBy(dx,dy){if(CAM.focus)return;const [x,z]=ctlScr(dx,dy,CAM.vz||CAM.zoom,CAM.yaw);
  if(CTL.e){CAM.px-=x;CAM.pz-=z;const L=Math.hypot(CAM.px,CAM.pz);if(L>90){CAM.px*=90/L;CAM.pz*=90/L}CAM.free=true;return}
  CAM.home[0]-=x;CAM.home[1]-=z;ctlClamp()}
/* zoom and turn around the point between the fingers (or under the mouse) */
function ctlZoom(z,yaw,x,y){z=clamp(z,.35,2.6);const m=ctlMid(x,y),free=!CTL.e&&!CAM.focus,a=free&&ctlScr(m[0],m[1],CAM.vz||CAM.zoom,CAM.yaw);CAM.tok=(CAM.tok||0)+1;CAM.zoom=CAM.vz=CAM.uz=z;if(yaw!==undefined)CAM.yaw=yaw;
  if(free){const b=ctlScr(m[0],m[1],z,CAM.yaw);CAM.home[0]+=a[0]-b[0];CAM.home[1]+=a[1]-b[1];ctlClamp()}}
const ctlFar=()=>CAM.home[0]>125||CAM.home[1]<-78&&CAM.home[0]>60;
function ctlGrounds(){CAM.vel=null;CAM.home=[-27,6];if(CAM.zoom>1.2)camTween({zoom:CAM.uz=.78},700)}
/* names: the picked person always, others near the middle of the picture when zoomed in */
function ctlNear(e,more){if(CTX===e||CTL.e===e)return true;if(CTL.e)return !!more&&Math.hypot(e.x-CTL.e.x,e.z-CTL.e.z)<4;const v=CAM.vz||CAM.zoom,r=v<.5?10:v<.85?7:v<1.05&&more?2:0;return !!r&&e.G.visible&&Math.hypot(e.x-CAM.tx,e.z-CAM.tz)<r+more}

/* ---- fingers and mouse ---- */
function ctlBind(){
  const two=()=>{const [a,b]=Object.values(PT);PINCH={d:Math.hypot(a.x-b.x,a.y-b.y),z:CAM.zoom,ang:Math.atan2(b.y-a.y,b.x-a.x),yaw:CAM.yaw}};
  glc.addEventListener('pointerdown',e=>{if(PAUSE)return;try{glc.setPointerCapture(e.pointerId)}catch(x){}CAM.vel=null;(PT=PT||{})[e.pointerId]={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,h:[]};const n=Object.keys(PT).length;
    if(n>=2){MULTI=true;CAM.held=true;PANM=midPT();JOY=null;joyUI(null)}if(n===2)two()});
  glc.addEventListener('pointermove',e=>{const p=PT&&PT[e.pointerId];if(!p||PAUSE)return;const ox=p.x,oy=p.y;p.x=e.clientX;p.y=e.clientY;const n=Object.keys(PT).length;
    if(n>=2&&PANM){const m=midPT();panBy(m.x-PANM.x,m.y-PANM.y);PANM=m;if(n===2&&PINCH){const [a,b]=Object.values(PT);let da=Math.atan2(b.y-a.y,b.x-a.x)-PINCH.ang;da=Math.atan2(Math.sin(da),Math.cos(da));ctlZoom(PINCH.z*PINCH.d/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),PINCH.yaw+da,m.x,m.y)}return}
    if(n!==1||MULTI||TR.on)return;const dx=p.x-p.x0,dy=p.y-p.y0;
    if(CTL.e){if(!JOY&&Math.hypot(dx,dy)>14){JOY={id:e.pointerId};CAM.free=false;if(CTX)hideCtx()}if(JOY){JOY.dx=dx;JOY.dy=dy;joyUI(p)}return}
    if(!p.pan){if(Math.hypot(dx,dy)<9)return;p.pan=1;CAM.held=true;panBy(dx,dy)}else panBy(p.x-ox,p.y-oy);
    const t=e.timeStamp;p.h.push([t,p.x,p.y]);while(p.h.length>2&&t-p.h[0][0]>110)p.h.shift()});
  const end=e=>{const p=PT&&PT[e.pointerId];if(!p)return;delete PT[e.pointerId];const n=Object.keys(PT).length;if(n<2)PINCH=null;if(n>=2){PANM=midPT();if(n===2)two()}else PANM=null;
    if(MULTI){if(n===0){MULTI=false;CAM.held=false}return}
    if(JOY&&JOY.id===e.pointerId){JOY=null;joyUI(null);const c=CTL.e;if(c){ctlDo(()=>c.steer(c.x,c.z));c.speed=ctlSpeed(c)}return}
    if(p.pan){CAM.held=false;const h=p.h,a=h[0],b=h[h.length-1];if(b&&b[0]-a[0]>12&&e.timeStamp-b[0]<70&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const k=1000/(b[0]-a[0]);CAM.vel=[(b[1]-a[1])*k,(b[2]-a[2])*k]}return}
    if(e.type==='pointerup'&&Math.hypot(p.x-p.x0,p.y-p.y0)<10)tap(e.clientX,e.clientY)};
  glc.addEventListener('pointerup',end);glc.addEventListener('pointercancel',end);
  glc.addEventListener('wheel',e=>{e.preventDefault();if(PAUSE)return;CAM.vel=null;ctlZoom((CAM.vz||CAM.zoom)*(1+clamp(e.deltaY,-120,120)*.0012),undefined,e.clientX,e.clientY)},{passive:false})}

/* ---- tap: show what is there, at once ---- */
function ctlPick(t){GOAL=null;CTL.near=null;if(CTX&&CTX!==t)hideCtx();marker(t.x,t.z,true);showCtx(t)}
function tap(cx,cy){if(PAUSE||TR.on)return;const r=glc.getBoundingClientRect();ptr.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(ptr,T.cam);
  const objs=[],can=en=>en!==CTL.e&&!en.noPick&&en.G.visible&&!en.away;T.ents.forEach(en=>{if(can(en))objs.push(en.G)});T.pick.forEach(g=>objs.push(g));T.dyn.children.forEach(c=>objs.push(c));
  const hit=ray.intersectObjects(objs,true)[0];let tgt=null;if(hit&&hit.object.userData.egg==='believe'){believeTap();return}
  if(hit){let o=hit.object;while(o&&!o.userData.ent&&!o.userData.site)o=o.parent;if(o&&o.userData.ent)tgt=o.userData.ent;else if(o&&o.userData.site)tgt=T.sites[o.userData.site]}
  if(!tgt||!tgt.kind){/* people are small: a tap close by counts */let bd=24;T.ents.forEach(en=>{if(!can(en))return;const [x,y,ok]=toScreen(en.x,1.1,en.z);if(!ok)return;const d=Math.hypot(x-cx,(y-cy)*.8);if(d<(tgt?18:bd)&&d<bd){bd=d;CTL.hit=en}});if(CTL.hit){tgt=CTL.hit;CTL.hit=null}}
  if(!tgt&&hit){const pt=hit.point;let best=null,bd=5;['passwand','torwand','dummies','bus','jugend'].forEach(k=>{const s=T.sites[k];if(!s)return;const d=Math.hypot(pt.x-s.x,pt.z-s.z+(k==='bus'?0:3));if(d<bd){bd=d;best=s}});tgt=best}
  if(tgt)return ctlPick(tgt);
  const pt=new THREE.Vector3(),on=ray.ray.intersectPlane(GP,pt),had=CTX;hideCtx();CTL.near=null;const c=CTL.e;
  if(c){if(on){c.speed=ctlSpeed(c);ctlDo(()=>c.go(clamp(pt.x,-100,106),clamp(pt.z,-80,126)));marker(pt.x,pt.z);CAM.free=false}return}
  /* the empty training pitch and other open places */
  if(on&&!had&&pt.x>-27&&pt.x<43&&pt.z>-26&&pt.z<22)ctlPick(T.sites.pitch)}
/* controlling the manager: standing in front of a building opens it, like before */
function nearCheck(){const c=CTL.e;if(CTL.near&&CTX===CTL.near&&(!c||Math.hypot(CTX.x-c.x,CTX.z-c.z)>6)){hideCtx();CTL.near=null}
  if(!c||c!==T.me||PAUSE||TR.on||M||CTX||JOY||Math.hypot(c.tx-c.x,c.tz-c.z)>.2||CTL.last===undefined)return;let best=null,bd=3.2;Object.values(T.sites).forEach(s=>{const d=Math.hypot(s.x-c.x,s.z-c.z);if(d<bd){bd=d;best=s}});
  if(best!==CTL.last){CTL.last=best;if(best){CTL.near=best;showCtx(best)}}}

/* ---- control a person ---- */
function ctlDo(f){CTL.me=1;try{return f()}finally{CTL.me=0}}
const ctlSpeed=e=>CTL.mow?9:e===T.me?6.2:e.kind==='pl'?6.6:4.8;
const ctlName=e=>e===T.me?(mgr()&&mgr().name||'Manager'):e.p?e.p.name:(e.name||e.def&&e.def.name||'Person');
{const P=Ent.prototype,_g=P.go,_s=P.steer,_u=P.update,_h=P.stopFor;
 P.go=function(){if(this.ctl&&!CTL.me)return;return _g.apply(this,arguments)};P.steer=function(){if(this.ctl&&!CTL.me)return;return _s.apply(this,arguments)};
 P.stopFor=function(){if(this.ctl)return;return _h.apply(this,arguments)};
 P.update=function(){if(!this.ctl)return _u.apply(this,arguments);const a=this,b=arguments;return ctlDo(()=>_u.apply(a,b))};
 const _m=moveEnt;moveEnt=function(e){if(e&&e.ctl)return;return _m.apply(this,arguments)};
 const _d=departEnt;departEnt=function(e){if(e&&e.ctl)return;return _d.apply(this,arguments)};
 const _a=arriveEnt;arriveEnt=function(e){if(e&&e.ctl)return;return _a.apply(this,arguments)};
 const _hd=hideEnt;hideEnt=function(e){if(e&&e.ctl)ctlStop();return _hd.apply(this,arguments)}}
function ctlStart(e){if(!e||!e.G||!e.G.visible||e.away||PAUSE||M||CINE||TR.on)return;if(PENDEV&&PENDEV.e===e){evNow();return}
  if(CTL.e)ctlStop();hideCtx();GOAL=null;
  if(e.drill){const g=DR.groups.find(g=>g.ps.includes(e));if(g){drKill(g);DR.groups=DR.groups.filter(x=>x!==g)}e.drill=null}
  if(CO.busy&&(CO.busy.e===e||T.st.co===e)){const c=T.st.co;clearPose(c);c.lact=null;c.evWalk=false;CO.busy=null;CO.next=DR.t+20}
  WATCH=WATCH.filter(w=>w.e!==e);if(e.ride)dismount(e);if(e.speedSave){e.speed=e.speedSave;e.speedSave=0}clearPose(e);e.G.rotation.z=0;
  Object.assign(e,{leis:null,lact:null,pact:null,act:null,mate:null,busy:null,dpose:null,evWalk:false,hold:false,jog:null,path:[],goal:null,greetT:0,tx:e.x,tz:e.z,ctlSp:e.speed,ctl:1});e.speed=ctlSpeed(e);
  CTL.e=e;CTL.last=null;CTL.zoom=CAM.zoom;CAM.vel=null;CAM.px=CAM.pz=0;CAM.free=false;if(CAM.zoom>.56)camTween({zoom:.5},700);ctlUI()}
function ctlStop(now){const e=CTL.e;if(!e)return;if(CTL.mow)ctlMowEnd(false);CTL.e=null;JOY=null;joyUI(null);if(e.ride)dismount(e);e.ctl=0;e.speed=e.ctlSp||2.6;e.path=[];e.goal=null;e.tx=e.x;e.tz=e.z;e.lifeT=0;if(e.jb)e.jb.visible=false;
  CAM.home=[CAM.tx,CAM.tz];ctlClamp();CAM.px=CAM.pz=0;CAM.free=false;if(CTL.zoom&&!SCENE&&!CINE&&!M){const z=CTL.zoom;CAM.uz=z;if(now){CAM.tok=(CAM.tok||0)+1;CAM.zoom=z}else camTween({zoom:z},600)}if(CTL.ring)CTL.ring.visible=false;ctlUI();
  /* back to the daily routine */
  if(e===T.me||!T.ents.includes(e)||!e.G.visible)return;try{const tg=slotTargets();if(e.kind==='pl'){const q=tg.pl[e.p.id];if(q)moveEnt(e,q[0],q[1],false,e.p)}else if(e.kind==='st'){const q=tg.st[e.id];if(q)moveEnt(e,q[0],q[1],false,null)}
    else if(e.def&&e.def.plan==='fan'){if(LIFE.fans.indexOf(e)>=fanCount())departEnt(e,null)}else if(e.def&&!exOn(e))departEnt(e,null)}catch(x){}}
/* everything that takes over the people ends the control first */
{const w=f=>function(){ctlStop(1);return f.apply(this,arguments)};dayCine=w(dayCine);travelCine=w(travelCine);startMatch=w(startMatch);preMatch=w(preMatch);startTraining=w(startTraining);simHalt=w(simHalt);solo=w(solo);regen=w(regen);gdMowStart=w(gdMowStart);showTitle=w(showTitle);howToPlay=w(howToPlay);
 const _p=gdPaint;gdPaint=function(){if(CTL.mow)return;return _p.apply(this,arguments)};
 const _e=deliverEvent;deliverEvent=function(e){if(e&&e.ctl)ctlStop();return _e.apply(this,arguments)}}

/* ---- the groundsman really mows ---- */
const CMW=5.4;
function ctlPat(d){const L=GPAT.filter(p=>!p.lock||p.lock());let i=L.findIndex(p=>p.k===(GD.sel||gdS().pat));if(i<0)i=0;return L[(i+(d||0))%L.length]}
function ctlMowTex(){const w=CTL.mow,g=gdS();if(!w.c){w.c=document.createElement('canvas');w.c.width=2048;w.c.height=1400}gdDraw(w.c.getContext('2d'),2048,1400,w.pat,{st:Object.assign({},g,{cond:Math.min(100,g.cond+2*gdCareMul())}),wear:true})}
function ctlMowStart(){const e=CTL.e;if(!e||CTL.mow)return;if(GD.mow){toast('The mower is already out.');return}if(gdJobsLeft()<=0){toast('No mowing job left in this slot.');return}
  if(!GD.tex)gdPaint();if(e.ride)dismount(e);const p=ctlPat();CTL.mow={pat:p.k,cells:new Uint8Array(64*42),n:0,lx:e.x,lz:e.z,up:0,dirty:false};ctlMowTex();
  /* long, dark grass everywhere: the fresh cut stands out */
  const x=GD.tex.image.getContext('2d'),r=rng(S.week*7+S.day);x.fillStyle='rgba(34,66,22,.4)';x.fillRect(0,0,2048,1400);for(let i=0;i<5200;i++){x.fillStyle=r()<.5?'rgba(20,46,12,.28)':'rgba(120,160,70,.2)';x.fillRect(r()*2048,r()*1400,2,5+r()*7)}GD.tex.needsUpdate=true;
  const G=gdMower();if(GD.body&&CC[0])GD.body.color.set(CC[0]);G.visible=true;e.G.visible=false;e.speed=9;ctlUI();toast('Drive over the pitch. The cut shows at once.')}
function ctlMowTick(dt){const w=CTL.mow,e=CTL.e,G=GD.mesh,x=e.x,z=e.z,a=e.G.rotation.y,mv=Math.hypot(x-w.lx,z-w.lz),now=performance.now();
  G.position.set(x,mv>.01?Math.abs(Math.sin(now/90))*.03:0,z);G.rotation.y=a;G.userData.wheels.forEach(q=>q.rotation.x+=mv*2.2);
  if(mv>.05){const s=Math.sin(a),c=Math.cos(a),h=CMW/2,b0=-mv-.6,b1=2.7,P=(l,f)=>[x+c*l+s*f,z-s*l+c*f],Q=[P(-h,b0),P(h,b0),P(h,b1),P(-h,b1)],U=2048/70,V=1400/48;
    const xs=Q.map(q=>q[0]),zs=Q.map(q=>q[1]),x0=Math.max(-27,Math.min(...xs)),x1=Math.min(43,Math.max(...xs)),z0=Math.max(-26,Math.min(...zs)),z1=Math.min(22,Math.max(...zs));
    if(x1>x0&&z1>z0){const g=GD.tex.image.getContext('2d'),X=Math.floor((x0+27)*U),Y=Math.floor((z0+26)*V),W=Math.min(2048-X,Math.ceil((x1-x0)*U)+1),H=Math.min(1400-Y,Math.ceil((z1-z0)*V)+1);
      if(W>0&&H>0){g.save();g.beginPath();Q.forEach((q,i)=>g[i?'lineTo':'moveTo']((q[0]+27)*U,(q[1]+26)*V));g.closePath();g.clip();g.drawImage(w.c,X,Y,W,H,X,Y,W,H);g.restore();w.dirty=true}
      for(let i=Math.max(0,Math.floor(x0+24));i<=Math.min(63,x1+24);i++)for(let j=Math.max(0,Math.floor(z0+23));j<=Math.min(41,z1+23);j++){if(w.cells[j*64+i])continue;const dx=i-23.5-x,dz=j-22.5-z,l=dx*c-dz*s,f=dx*s+dz*c;if(Math.abs(l)<=h+.2&&f>=b0-.3&&f<=b1+.2){w.cells[j*64+i]=1;w.n++}}}
    w.lx=x;w.lz=z}
  if(w.dirty&&now-w.up>110){w.up=now;w.dirty=false;GD.tex.needsUpdate=true;const p=Math.min(100,Math.round(w.n/2688*100)),el=$('#ctlPc');if(el){el.textContent=p+' %';el.style.setProperty('--p',p+'%')}if(p>=92)ctlMowEnd(true)}}
function ctlMowEnd(ok){const w=CTL.mow,e=CTL.e;if(!w)return;CTL.mow=null;const G=GD.mesh;G.visible=false;e.G.visible=true;e.speed=ctlSpeed(e);e.path=[];e.tx=e.x;e.tz=e.z;
  if(ok){gdUseJob();const F=CAM.focus;GD.sel=null;GD.mow={pat:w.pat,prev:{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom,focus:F}};gdMowEnd()}else gdPaint();ctlUI()}
/* ---- a player has the ball at his feet ---- */
const ctlPitch=e=>e.x>-26&&e.x<42&&e.z>-25&&e.z<21;
function ctlShoot(){const e=CTL.e;if(!e||e.kind!=='pl'||performance.now()<CTL.shotT)return;const p=e.p,a=e.G.rotation.y,fx=Math.sin(a),fz=Math.cos(a);let g=fx>=0?GOALS[1]:GOALS[0];
  if(Math.abs(fx)<.25)g=Math.abs(e.x-GOALS[1][0])<Math.abs(e.x-GOALS[0][0])?GOALS[1]:GOALS[0];const dx=g[0]-e.x,d=Math.hypot(dx,g[1]-e.z);if(!ctlPitch(e)||d>34){toast('Get closer to the goal.');return}
  /* he shoots where he looks, but a little towards the goal */
  const aim=Math.abs(fx)>.25?e.z+fz/Math.abs(fx)*Math.abs(dx):e.z,z=lerp(clamp(aim,g[1]-9,g[1]+9),g[1],.35)+lrand(-1,1)*d*.16*(1.35-p.a.t/20),inn=Math.abs(z-g[1])<3.4,kept=inn&&R()<.1+d*.012+(Math.abs(z-g[1])<1?.25:0),out=g[0]+(dx>0?1:-1)*(kept?-1.2:1.1),dur=.3+d*.024;
  CTL.shotT=performance.now()+dur*1000+900;if(d>4)ctlDo(()=>e.steer(e.x,e.z));e.G.rotation.y=Math.atan2(out-e.x,z-e.z);kickBall([e.x,e.z],[out,z],lrand(.4,1.6),dur,()=>{if(CTL.e!==e)return;
    if(inn&&!kept){e.act='cheer';setTimeout(()=>{if(e.act==='cheer')e.act=null},1300);if(S.ctlFun!==dayKey()){S.ctlFun=dayKey();toast('Goal! That lifts the mood today.');gainAt(e,'t',3);p.heart=clamp(p.heart+.5,0,10);save()}else toast(pick(['Goal!','Top corner!','What a finish!']))}else toast(kept?'Saved!':'Wide.')})}
function ctlBall(e,t){if(e.kind!=='pl'||!e.G.visible)return;const on=ctlPitch(e)&&performance.now()>CTL.shotT&&e.act!=='cheer',b=on&&gcBall(e);if(!b)return;const g=gcState(e),mv=Math.hypot(e.tx-e.x,e.tz-e.z)>.2;g.ball=b.visible=true;b.position.set(.1,.145,mv?.62+Math.sin(t*9)*.16:.3);if(mv)b.rotation.x=t*11}

/* ---- pill and buttons ---- */
const ctlBar=document.createElement('div'),ctlAct=document.createElement('div');ctlBar.id='ctlBar';ctlAct.id='ctlAct';
(document.getElementById('app')||document.body).append(ctlBar,ctlAct);
document.head.insertAdjacentHTML('beforeend',`<style>#ctlBar,#ctlAct{position:absolute;z-index:30;display:none;color:#f3f5f4;font:700 14px Barlow}
#ctlBar{left:12px;top:150px;max-width:calc(100% - 104px);align-items:center;gap:8px;height:44px;padding:0 4px 0 14px;border-radius:22px;background:rgba(10,14,12,.78);border:1px solid rgba(255,196,58,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#ctlBar span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ctlBar small{display:block;font:600 11px/1.1 Barlow;color:#ffc43a}
#ctlBar button{flex:none;min-width:62px;height:36px;border:0;border-radius:18px;background:#f3f5f4;color:#0b0d0c;font:800 14px Barlow}
#ctlAct{left:0;right:0;bottom:calc(92px + env(safe-area-inset-bottom));justify-content:center;gap:8px;pointer-events:none}
#ctlAct>*{pointer-events:auto;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#ffc43a;color:#1c1405;font:800 16px Barlow;touch-action:manipulation}
#ctx.on~#skipSat{display:none!important}#ctlAct .g{background:rgba(10,14,12,.8);color:#f3f5f4;border:1px solid rgba(255,255,255,.18);font-size:14px}
#ctlAct b{display:grid;place-items:center;min-width:74px;background:linear-gradient(90deg,#21d07a var(--p,0%),rgba(10,14,12,.8) var(--p,0%));color:#fff;border:1px solid rgba(255,255,255,.18)}</style>`);
function ctlUI(){const e=CTL.e,w=CTL.mow;if(!e){CTL.ui='';ctlBar.style.display=ctlAct.style.display='none';return}
  ctlBar.innerHTML=`<span><small>You control</small>${esc(ctlName(e))}</span><button data-ctl="stop">Stop</button>`;
  ctlAct.innerHTML=e.id==='wart'&&e.kind==='st'?(w?`<button class="g" data-ctl="pat">${esc(GPAT.find(p=>p.k===w.pat).n)} ›</button><b id="ctlPc" style="--p:${Math.round(w.n/26.88)}%">${Math.round(w.n/26.88)} %</b><button class="g" data-ctl="park">Park mower</button>`:`<button data-ctl="mow">Start the mower</button>`):e.kind==='pl'?'<button data-ctl="shoot">Shoot</button>':''}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ctl]');if(!b)return;ev.preventDefault();ev.stopPropagation();const k=b.dataset.ctl;if(PAUSE)return;
  if(k==='stop')ctlStop();if(k==='mow')ctlMowStart();if(k==='park'){ctlMowEnd(false);toast('Mower parked. The cut was not finished.')}if(k==='shoot')ctlShoot();
  if(k==='pat'&&CTL.mow){const w=CTL.mow;if(w.n>160){toast('Finish this pattern first.');return}GD.sel=ctlPat().k;w.pat=GD.sel=ctlPat(1).k;ctlMowTex();ctlUI()}},true);

/* ---- context bar ---- */
{const _x=ctxFor;ctxFor=function(t){if(t&&t===T.me){const m=mgr();return {title:m&&m.name||'Manager',sub:'That is you',por:'s:me',acts:[['ctl','Control','Walk around',false],['office','Office','Mail',false],['club','Club','Overview',false]],main:'ctl'}}
  const c=_x.apply(this,arguments);if(c&&t&&t.kind&&!c.acts.some(a=>a[0]==='ctl'))c.acts=[...c.acts,['ctl','Control',t.id==='wart'?'Drive mower':'Take over',!!(CINE||TR.on)]];return c};
 const _d=doAct;doAct=function(a){if(a==='ctl'){const t=CTX;if(PAUSE)return;hideCtx();return ctlStart(t)}return _d.apply(this,arguments)}}
/* ---- every picture ---- */
function ctlTick(dt){const e=CTL.e,now=performance.now();
  if(CAM.vel&&!CAM.held&&!CTL.e){const k=Math.exp(-dt*4.2);panBy(CAM.vel[0]*dt,CAM.vel[1]*dt);CAM.vel[0]*=k;CAM.vel[1]*=k;if(Math.hypot(...CAM.vel)<14||PAUSE||CAM.focus)CAM.vel=null}
  if(!e)return;if(!T.ents.includes(e)||!e.G.parent){ctlStop();return}
  const vis=!PAUSE&&!M&&!CINE&&!TR.on;
  if(!CTL.ring){CTL.ring=new THREE.Mesh(new THREE.RingGeometry(.62,.86,36),new THREE.MeshBasicMaterial({color:'#ffc43a',transparent:true,opacity:.95,depthWrite:false}));CTL.ring.rotation.x=-Math.PI/2;CTL.ring.renderOrder=2;T.sc.add(CTL.ring)}
  const R0=CTL.ring;R0.visible=true;R0.position.set(e.x,.09,e.z);R0.scale.setScalar((CTL.mow?3:1)*(1+Math.sin(now/300)*.05));
  if(CTL.mow)ctlMowTick(dt);else ctlBall(e,now/1000);
  const ui=vis?'flex':'none';if(ctlBar.style.display!==ui)ctlBar.style.display=ui;const ua=vis&&!CTX&&ctlAct.innerHTML?'flex':'none';if(ctlAct.style.display!==ua)ctlAct.style.display=ua;
  if(vis&&now-(CTL.lay||0)>700){CTL.lay=now;const st=$('#p-k'),r=st&&st.parentElement.getBoundingClientRect(),q=$('#app').getBoundingClientRect();if(r&&r.height)ctlBar.style.top=(r.bottom-q.top+8)+'px'}}
{const _u=updateCam;updateCam=function(dt){if(!WZ)ctlTick(dt);return _u.apply(this,arguments)}}
function joyTick(){const c=CTL.e;if(!c||!JOY||JOY.dx===undefined||PAUSE)return;const m=Math.min(1,Math.hypot(JOY.dx,JOY.dy)/60);if(m<.12)return;if(c.ride)dismount(c);const a=Math.atan2(JOY.dy,JOY.dx),sx=Math.cos(a),sy=Math.sin(a),y=CAM.yaw,wx=Math.cos(y)*sx+Math.sin(y)*sy,wz=-Math.sin(y)*sx+Math.cos(y)*sy;
  c.speed=(CTL.mow?3.5:2.6)+(ctlSpeed(c)-2.2)*m;ctlDo(()=>c.steer(c.x+wx*1.5,c.z+wz*1.5))}
/* points fly from the edge of the picture when their owner is out of view */
{const _g=gainAt;gainAt=function(e,k,v){const [x,y]=toScreen(e.x,2.4,e.z),r=glc.getBoundingClientRect();if(x>r.left&&x<r.right&&y>r.top+90&&y<r.bottom-90)return _g.apply(this,arguments);gain(k,v,clamp(x,r.left+30,r.right-30),clamp(y,r.top+140,r.bottom-120))}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&CTL.e&&!PAUSE)ctlStop()});
