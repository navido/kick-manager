/* ===== Eingaben ===== */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.gm)return menuAct(d.gm);if(d.tm)return tmClick(d.tm);if(d.egg)return eggChoice(d.egg);if(b.closest('#tree')&&treeClick(d))return;
  if(d.close!==undefined)return closeSheet();
  if(d.nav){if(d.nav==='next')return nextBtn();if(PAUSE&&d.nav!=='liga')return;closeSheet().then(()=>({kal:calendar,kader:()=>kader(),ausbau:()=>ausbau(),liga,club:clubHub})[d.nav]());return}
  if(d.act)return doAct(d.act);
  if(d.ans)return answer(+d.ans);
  if(d.solo){const [id,k]=d.solo.split(':');return solo(+id,k)}
  if(d.prof)return profile(findP(+d.prof));
  if(d.ktab)return kader(d.ktab);
  if(d.int){TR.int=+d.int;$$('[data-int]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#intD').textContent=['Light: 65 % XP, fitness −3','Normal: full XP, fitness −10','Hard: 145 % XP, fitness −18, injury risk'][TR.int];return}
  if(d.train)return startTraining(d.train);
  if(d.buy)return buy(d.buy);
  if(d.budget)return budget();
  if(false){const a=+d.pans;if(a===0)S.fans=Math.min(100,S.fans+6);if(a===1)S.moral=Math.min(100,S.moral+4);if(a===2)allPlayers().forEach(p=>p.heart=clamp(p.heart+1,0,10));closeSheet();toast('The paper prints it tomorrow.');hud();return}
  if(d.ev)return evAnswer(+d.ev);
  if(d.reset){if(d.reset==='1'){openSheet(`<h2>Reset game?</h2><p class="sub">This deletes your club, squad, grounds and season. You start again from club setup. This cannot be undone.</p><button class="btn" data-reset="2" style="background:var(--acc)">Yes, reset</button><button class="btn ghost" data-close>Cancel</button>`);return}
    RESETTING=true;try{localStorage.removeItem('km-gelaende-5')}catch(e){}location.reload();return}
  if(d.cheat){S.cheat=!S.cheat;if(!S.cheat)S.money=Math.min(S.money,250000);hud();save();toast(S.cheat?'Test mode: unlimited money':'Test mode off');return d.cheat==='menu'?renderMenu():d.cheat==='1'?calendar():office()}
  if(d.hub)return ({spons:sponsorSheet,kit:()=>{KDRAFT=null;kitSheet()},mkt:marketingSheet,fans:fansSheet,press:pressSheet,fin:finSheet,liga,ausbau:()=>ausbau(),tm:()=>transferHub('market'),staff:()=>bkStaff()})[d.hub]();
  if(d.atab){ATAB=d.atab;return ausbau()}
  if(d.kpat||d.kc1||d.kc2||d.ksh){if(d.kpat)KDRAFT.pat=d.kpat;if(d.kc1)KDRAFT.c1=d.kc1;if(d.kc2)KDRAFT.c2=d.kc2;if(d.ksh)KDRAFT.sh=d.ksh;const sc=card.scrollTop;kitSheet();card.scrollTop=sc;return}
  if(d.kapply){S.kit=Object.assign({},KDRAFT);S.kitWeek=S.week;S.teams[0].c1=S.kit.c1;S.teams[0].c2=S.kit.c2;for(const k in KITC)delete KITC[k];respawnPlayers();S.fans=clamp(S.fans+2,0,100);toast('New kit! The fans want it.');KDRAFT=null;save();return closeSheet()}
  if(d.offers)return offerSheet(d.offers);
  if(d.sign)return sign(+d.sign);
  if(d.spons)return sponsorSheet();
  if(d.camp)return startCamp(d.camp);
  if(d.fan)return fanAct(d.fan);
  if(d.pr)return prAct(d.pr);
  if(d.pc){const [i,j]=d.pc.split(':').map(Number);return pcAnswer(i,j)}
  if(d.recenter){if(!ctlEnt()){ctlGrounds();return}CAM.free=false;CAM.focus=null;const k=()=>{CAM.px*=.8;CAM.pz*=.8;if(Math.hypot(CAM.px,CAM.pz)>.3)requestAnimationFrame(k);else{CAM.px=CAM.pz=0}};k();return}
  if(d.crestedit)return crestSheet();
  if(d.csh||d.cem){S.club.crest=Object.assign({sh:0,em:0},S.club.crest||{});if(d.csh)S.club.crest.sh=+d.csh;if(d.cem)S.club.crest.em=+d.cem;save();clubDress();const sy=card.scrollTop;crestSheet();card.scrollTop=sy;return}
  if(d.found)return foundClub();
  if(d.autoweek)return autoWeek();
  if(d.newweek)return newWeek();
  if(d.newseason)return newSeason();
  if(d.lastmd)return testLastMatchday();
  if(d.ls){LSEL=LSEL===+d.ls?-1:+d.ls;return lineupSheet()}
  if(d.lin){S.lineup[LSEL]=+d.lin;LSEL=-1;return lineupSheet()}
  if(d.ltac){S.assist=false;S.tac=+d.ltac;lineupPlace();tacFx('tac');return lineupSheet()}
  if(d.lform){S.assist=false;S.form=d.lform;applyForm();lineupPlace();tacFx('form');return lineupSheet()}
  if(d.lpress){S.assist=false;S.press=+d.lpress;lineupPlace();tacFx('press');return lineupSheet()}
  if(d.lassist){S.assist=!S.assist;if(S.assist){asstApply(opp());lineupPlace();tacFx('asst')}return lineupSheet()}
  if(d.autol){S.lineup=autoLineup();LSEL=-1;return lineupSheet()}
  if(d.kick)return flGone()?startMatch():travelCine(startMatch);
  if(d.cineskip)return endCine(true);
  if(d.lvl)return cycleLvl();
  if(!M)return;
  if(d.mplay){M.run=!M.run;if(M.min===0&&M.run)mlog('Here we go!');return renderMatch()}
  if(d.msp){M.sp=+d.msp;return renderMatch()}
  if(d.mskip)return skipMatch();
  if(d.mtac){M.tac=+d.mtac;mlog(`New approach: ${['Defensive','Balanced','Attacking'][M.tac]}.`);return renderMatch()}
  if(d.mcmd)return cmd(d.mcmd);
  if(d.msub){M.subUI={w:M.run};M.run=false;return renderMatch()}
  if(d.subout!==undefined){M.subUI.o=+d.subout;return renderMatch()}
  if(d.subin){const w=M.subUI.w;doSub(M.subUI.o,+d.subin);M.run=w;return renderMatch()}
  if(d.subx){const w=M.subUI.w;M.subUI=null;M.run=w;return renderMatch()}
  if(d.dec)return resolveDec(d.dec);
  if(d.talkht){const a=+d.talkht;M.xi.forEach(s=>{s.e=Math.min(100,s.e+(a===2?18:12))});if(a===1)M.flow=.6;if(a===0)M.chem=Math.min(1,M.chem+.08);M.ht=false;M.run=true;mlog(['Praise in the dressing room. Spirits rise.','The manager raises his voice. The lads are awake.','Calm words. Legs recover.'][a]);return renderMatch()}
  if(d.mview){M.view=d.mview;return renderMatch()}
  if(d.leave)return leaveMatch();
});
/* Tippen, Ziehen, Zoomen */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),GP=new THREE.Plane(new THREE.Vector3(0,1,0),0);
let PT=null,PINCH=null,GOAL=null,PANM=null,MULTI=false;
function midPT(){const v=Object.values(PT||{});let x=0,y=0;v.forEach(p=>{x+=p.x;y+=p.y});return {x:x/v.length,y:y/v.length}}
const recEl=document.createElement('button');recEl.id='recenter';recEl.textContent='◎ Recenter';recEl.dataset.recenter='1';recEl.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:calc(132px + env(safe-area-inset-bottom));z-index:6;display:none;background:rgba(18,22,26,.82);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:7px 12px;font:700 13px Barlow,sans-serif;backdrop-filter:blur(6px)';
document.addEventListener('DOMContentLoaded',()=>{});(document.getElementById('app')||document.body).appendChild(recEl);
function recUI(){const ce=ctlEnt(),on=!PAUSE&&(ce?Math.hypot(CAM.px,CAM.pz)>4:ctlFar()),tx=ce?'◎ Recenter':'◎ Back to the grounds';if(recEl.textContent!==tx)recEl.textContent=tx;if(recEl.style.display!==(on?'block':'none'))recEl.style.display=on?'block':'none'}
const glc=$('#gl');
let JOY=null;const joyEl=document.createElement('div');joyEl.id='joy';joyEl.innerHTML='<i></i>';$('#app').appendChild(joyEl);
ctlBind();
function joyUI(p){if(!p){joyEl.style.display='none';return}const q=PT[JOY.id],r=$('#app').getBoundingClientRect();joyEl.style.display='block';joyEl.style.left=(q.x0-r.left)+'px';joyEl.style.top=(q.y0-r.top)+'px';const m=Math.min(46,Math.hypot(JOY.dx,JOY.dy)),a=Math.atan2(JOY.dy,JOY.dx);joyEl.firstChild.style.transform=`translate(${Math.cos(a)*m}px,${Math.sin(a)*m}px)`}
let MK=null;function marker(x,z,hot){if(!MK){MK=new THREE.Mesh(new THREE.RingGeometry(.5,.7,32),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));MK.rotation.x=-Math.PI/2;T.sc.add(MK)}MK.position.set(x,.08,z);MK.material.color.set(hot?'#ffc43a':'#ffffff');MK.userData.t=performance.now()}
/* Namensschilder */
const TAGS={};
function tags(){const host=$('#tags');const seen=new Set();if(M||PAUSE&&!TR.on){host.style.opacity=0;return}host.style.opacity=1;
  const show=(key,x,y,z,txt,cls)=>{const [sx,sy,ok]=toScreen(x,y,z),r=glc.getBoundingClientRect();if(!ok||sx<r.left||sx>r.right||sy<r.top+120||sy>r.bottom-110)return;seen.add(key);let el=TAGS[key];if(!el){el=TAGS[key]=document.createElement('div');el.dataset.k=key;host.appendChild(el)}el.className='tag '+(cls||'');el.textContent=txt;el.style.left=(sx-r.left)+'px';el.style.top=(sy-r.top)+'px'};
  if(typeof PENDEV!=='undefined'&&PENDEV&&PENDEV.e.G.visible)show('ev',PENDEV.e.x,2.95,PENDEV.e.z,'! Wants a word','quest tap');
  allPlayers().forEach(p=>{const e=T.pl[p.id];if(!e)return;const nr=ctlNear(e,0);if(p.wish>=0&&!TR.on)show('w'+p.id,e.x,2.55,e.z,'!','wish tap');else if(p.promise!=null&&p.promise!==undefined&&!TR.on)show('w'+p.id,e.x,2.55,e.z,'…','quest tap');if(nr)show('n'+p.id,e.x,2.25+(p.wish>=0?.55:0),e.z,p.name.split(' ').pop())});
  Object.values(T.st).forEach(s=>{if(ctlNear(s,5))show('s'+s.id,s.x,2.3,s.z,s.role)});if(T.me.G.visible&&ctlNear(T.me,8))show('me',T.me.x,2.4,T.me.z,'You');
  if(S.day===5&&!S.played&&!flGone()){const s=T.sites.bus;if(s)show('mt',s.x,4.5,s.z,home()?'Team bus · home game':'Team bus · away game','quest tap')}
  Object.keys(TAGS).forEach(k=>{if(!seen.has(k)){TAGS[k].remove();delete TAGS[k]}})}
/* Nähe-Kontext */
/* Hauptschleife */
let lastT=performance.now(),flagT=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-lastT)/1000);lastT=t;const ts=t/1000;
  if(M){matchTick(t,dt);return}
  if(typeof simStep==='function'&&simStep()){T.r.render(T.sc,T.cam);return}
  const sdt=dt*(CINE?CINE.ts:1);joyTick();T.ents.forEach(e=>e.update(sdt,ts));tickCars(sdt);tickMovers(sdt);tickCine(sdt);lifeTick(sdt,ts);drillTick(sdt,ts);if(typeof eggTick==='function')eggTick(sdt);if(typeof leisureTick==='function')leisureTick(sdt);occlusion(dt);trainTick(dt,t);tickLight(sdt);updateCam(dt);
  if(CTX&&CTX.kind&&CTX.G&&!CTX.G.visible)hideCtx();nearCheck();
  if(BUILDFX){BUILDFX.t+=dt;BUILDFX.dust.forEach(d=>{d.m.position.x+=d.v[0]*dt;d.m.position.y+=d.v[1]*dt;d.m.position.z+=d.v[2]*dt;d.v[1]-=2*dt;d.m.material.opacity=Math.max(0,.8-BUILDFX.t/2.6);d.m.scale.setScalar(1+BUILDFX.t)});if(BUILDFX.t>2.7){BUILDFX.dust.forEach(d=>{T.sc.remove(d.m);d.m.geometry.dispose()});BUILDFX=null}}
  T.flags.forEach(F=>{const p=F.m.geometry.attributes.position,a=p.array,b=F.base;for(let i=0;i<a.length;i+=3){const x=b[i];a[i+2]=Math.sin(ts*4+x*1.6)*.25*(x/3.2)}p.needsUpdate=true});
  if(T.holo){T.holo.position.y=1.1+Math.sin(ts*2)*.08;T.holo.material.opacity=.35+Math.sin(ts*6)*.1}
  if(MK){const a=(t-MK.userData.t)/600;MK.material.opacity=Math.max(0,1-a);MK.scale.setScalar(1+a*.6)}
  S.me=[T.me.x,T.me.z];if(t-flagT>300){flagT=t;tags()}else tags();
  const tro=document.getElementById('tree');if(tro&&tro.classList.contains('on')&&(FRN=(FRN||0)+1)%6)return;if(typeof lslotsTick==='function')lslotsTick();if(typeof shadowCull==='function')shadowCull();T.r.render(T.sc,T.cam)}
let FRN=0;
/* Start */
let SETUP={name:'Hotham Bees',nick:'The Swarm',stadium:'Honey Lane',c1:'#f2c200',c2:'#111111',crest:{sh:3,em:12}};
function setupScreen(){}
function foundClub(){const v=(x,d)=>(x||'').trim()||d;S.club={name:v(SETUP.name,'Hotham Bees'),nick:v(SETUP.nick,'The Swarm'),stadium:v(SETUP.stadium,'Honey Lane'),c1:SETUP.c1,c2:SETUP.c2,crest:Object.assign({},SETUP.crest)};S.kit=Object.assign({},SETUP.kit);S.mgr=Object.assign({},SETUP.mgr,{name:v(SETUP.mgr.name,'Alex Hartley')});S.kitWeek=1;
  {const lv=SETUP.lvl||5,b=5-lv;S.lvl=lv;S.teams=makeLeague(lv,[],S.season*17+lv);
    if(b>0){[...S.players,...S.youth].forEach(p=>{CK.forEach(k=>p.a[k]+=Math.round(b*2.4));p.pot+=b*2});S.money=[0,2e6,1.2e6,7e5,4e5,25e4][lv];CK.forEach(k=>S.pts[k]+=b*40)}
    if(SETUP.mode==='built'){for(const k in UP)S.up[k]=UP[k].lv.length;S.cheat=true;CK.forEach(k=>S.pts[k]=9999);S.seen.intro=1}}
  applyClub()}
const BOOT=[()=>{applyClub();initWorld()},()=>bakeStatic(),()=>{buildNav();menuInit();spawnAll();if(!WZ)lifeInit();makeGhost()},()=>{CAM.zoom=CAM.uz;setLight(S.day>=5?1:S.slot,true);CAM.tx=CAM.home[0];CAM.tz=CAM.home[1];hud();requestAnimationFrame(frame)}];
function boot(){BOOT.forEach(f=>f())}
/* The start screen (0_intro.html) covers the world while it loads. Between two steps the browser may paint */
{const wait=()=>new Promise(r=>setTimeout(r,60)),I=window.KMIntro;
  const start=async()=>{PAUSE=true;await wait();
    if(!S.club){setupScreen();I.step(.4);while(!T.sc||!WZ||!WZ.cam)await wait()}
    else for(let i=0;i<BOOT.length;i++){BOOT[i]();I.step((i+1)/BOOT.length);await wait()}
    I.ready({sound:()=>{sndUnlock();if(!SND.on||!SND.ctx)return;const go=()=>{SFX.kick();SFX.whistle(1);setTimeout(SFX.roar,250);I.say()};SND.ctx.state==='running'?go():SND.ctx.resume().then(go)},touch:()=>SFX.kick(),
      done:o=>{if(WZ){if(WZ.cam&&!WZ.i){const s=wzShot(WZS[0]);WZ.v={p:s.p.map((v,i)=>v+[5,9,14][i]),l:s.l.slice(),fov:s.fov,f:s.f};wzFly(1900)}return}
        PAUSE=false;if(!o.fast){const z=CAM.uz;CAM.zoom=z*2.6;camTween({yaw:CAM.yaw,el:CAM.el||.6155,zoom:z},1700)}if(!S.seen.intro){S.seen.intro=1;setTimeout(()=>howToPlay(true),700)}}})};
  start().catch(e=>{console.error(e);I.fail()})}
/* Tap a marker: act at once, no walking needed */
document.getElementById('tags').addEventListener('pointerdown',ev=>{const el=ev.target.closest('.tap');if(!el||PAUSE||TR.on||M)return;ev.stopPropagation();ev.preventDefault();const k=el.dataset.k;
  if(k==='ev'){evNow();return}
  if(k==='mt'){GOAL=null;hideCtx();preMatch();return}
  if(k[0]==='w'){const p=findP(+k.slice(1))||findP(k.slice(1));if(!p)return;const e=T.pl[p.id];GOAL=null;if(e){showCtx(e);e.act='face';e.faceTo=[T.me.x,T.me.z]}talk(p)}});

window.__g={ev:s=>eval(s),light:s=>{setLight(s,true);if(typeof applyGrade==='function')applyGrade(s)},S:()=>S,T,rebuild:()=>{buildDynamic();applyLight(LCUR.v)},M:()=>M,tap,ctx:k=>showCtx(T.sites[k]),cam:CAM,nb:navBlocked,NAV,tp:(x,z)=>{T.me.G.position.set(x,0,z);T.me.go(x,z)}};
})();
