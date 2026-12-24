
/* ---------- Wonderkid stories: yearly youth intake with one hidden gem, story beats, growth ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#wkx{position:absolute;inset:0;z-index:61;display:none;color:#fff}#wkx.on{display:block;animation:tin .4s}#wkx.out{animation:tout .34s forwards}
#wkx .hb{position:absolute;inset:0;pointer-events:none}
#wkx .h1{backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(#000 0,transparent 20%,transparent 40%,#000 56%);mask-image:linear-gradient(#000 0,transparent 20%,transparent 40%,#000 56%)}
#wkx .h2{backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);-webkit-mask-image:linear-gradient(#000 0,transparent 12%,transparent 48%,#000 64%);mask-image:linear-gradient(#000 0,transparent 12%,transparent 48%,#000 64%)}
#wkx .h3{backdrop-filter:blur(34px);-webkit-backdrop-filter:blur(34px);-webkit-mask-image:linear-gradient(#000 0,transparent 6%,transparent 56%,#000 74%);mask-image:linear-gradient(#000 0,transparent 6%,transparent 56%,#000 74%)}
#wkx .ht{background:linear-gradient(rgba(5,8,10,.6),rgba(5,8,10,0) 24%,rgba(5,8,10,0) 42%,rgba(5,8,10,.66) 62%,rgba(5,8,10,.86))}
.wkc{position:relative;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top,0px)) 22px calc(22px + env(safe-area-inset-bottom,0px))}
.wkhead{animation:hwin .55s cubic-bezier(.2,.9,.2,1)}.wkhead small{font:800 13px Barlow;letter-spacing:1.3px;text-transform:uppercase;color:#ffd34d}
.wkhead h2{margin:6px 0 0;font:800 40px/1.02 'Barlow Condensed';text-shadow:0 2px 14px rgba(0,0,0,.45)}
.wkhead p{margin:8px 0 0;font:500 16px/1.4 Barlow;color:rgba(255,255,255,.85);text-shadow:0 1px 8px rgba(0,0,0,.5)}
.wkbot{margin-top:auto;animation:hwin .55s .08s cubic-bezier(.2,.9,.2,1) both}
.wkkids{display:grid;gap:10px;margin-bottom:16px}
.wkkid{display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;padding:10px;border-radius:16px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12);animation:wkup .5s cubic-bezier(.2,.9,.2,1) both}
.wkkid canvas{width:72px;height:80px;border-radius:12px;display:block}
.wkkid b{display:block;font:800 22px/1 'Barlow Condensed'}.wkkid small{display:block;font:700 12px Barlow;letter-spacing:.6px;color:rgba(255,255,255,.65);margin:3px 0 5px;text-transform:uppercase}
.wkkid i{display:block;font:italic 500 14px/1.3 Barlow;color:rgba(255,255,255,.9)}
.wkkid em{font:800 26px 'Barlow Condensed';font-style:normal;color:#fff;opacity:.9}
@keyframes wkup{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.wkstory{display:flex;flex-direction:column;align-items:flex-start}
.wkstory canvas{width:120px;height:134px;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.45);margin-bottom:14px}
.wkstory h3{margin:0;font:800 46px/1 'Barlow Condensed'}.wkstory .wkm{font:700 13px Barlow;letter-spacing:.6px;text-transform:uppercase;color:rgba(255,255,255,.65);margin:4px 0 12px}
.wkstory p{margin:0 0 20px;font:500 19px/1.4 Barlow;color:rgba(255,255,255,.95)}
.wkbtn{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}.wkbtn.one{grid-template-columns:1fr}.wkbtn .btn{margin:0}
.wkgrow{display:flex;gap:6px;margin:-8px 0 18px;flex-wrap:wrap}.wkgrow span{font:700 12px Barlow;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.12)}
@media (prefers-reduced-motion:reduce){.wkhead,.wkbot,.wkkid{animation:none}}
</style>`);
const WKQ_PLAIN=['“Works hard. Needs time.”','“Quick feet, quiet lad.”','“Good engine. Bit raw.”','“Brave in the tackle.”','“Reads the game well.”','“Strong for his age.”'];
const WKQ_GEM=['“Something about this one. Watch him.”','“He does things you cannot coach.”','“Ask me again in a month.”'];
const WKBEATS=[
  {k:'hint',at:1},
  {k:'train',at:2,tag:'First team',txt:p=>`${p.name} trains with the first team. The senior players stop and watch.`,o:[['Keep him there','pro'],['Back to the kids','kids']]},
  {k:'goal',at:3,tag:'Youth game',txt:p=>`${p.name} scores his first goal for the youth side. A lovely finish.`,o:[['Great','ok']]},
  {k:'scout',at:5,tag:'Watched',txt:p=>`A scout from a bigger club was at youth training. He only watched ${p.name}.`,o:[['Talk to him','talk'],['Say nothing','ok']]},
  {k:'offer',at:7,tag:'First big offer',txt:(p,s)=>`${s.club} offer ${fmt(s.amt)} for ${p.name}.`,o:[['Sell','sell'],['Keep him','keep']]},
  {k:'promo',at:9,tag:'Ready?',txt:p=>`The youth coach says ${p.name} is ready for the first team.`,o:[['Promote him now','promo'],['Not yet','later']]}];
const WK={on:false,prev:null,cur:null,temp:[]};
function wkS(){if(!S.wonderkid)S.wonderkid={last:0,next:5000,st:[]};return S.wonderkid}
function wkKid(id){return S.youth.find(p=>p.id===id)||S.players.find(p=>p.id===id)}
function wkIdle(){const t=$('#title');return S.club&&!PAUSE&&!M&&!CINE&&!HT&&!WK.on&&!(typeof TMX!=='undefined'&&TMX.on)&&!sheet.classList.contains('on')&&!(t&&t.classList.contains('on'))&&!$('#app').classList.contains('howon')&&T.pl&&T.me}
function wkWhere(){return S.up.jugend&&T.sites&&T.sites.jugend?[76,34]:[8,-2]}
function wkOpen(){let el=$('#wkx');if(!el){el=document.createElement('div');el.id='wkx';$('#app').appendChild(el)}
  if(!WK.on){WK.on=true;hideCtx();PAUSE=true;WK.prev={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom};const [x,z]=wkWhere();camTween(sceneAt(x,z,{el:.95,zoom:.3,frac:.3}),1200);el.classList.add('on');$('#app').classList.add('howon')}return el}
function wkClose(){const el=$('#wkx');if(!WK.on)return;WK.on=false;WK.cur=null;el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},360);$('#app').classList.remove('howon');
  if(!S.up.jugend&&WK.temp.length){WK.temp.forEach(id=>{if(!S.players.some(p=>p.id===id))wkDespawn(id)});WK.temp=[]}
  const p=WK.prev;CAM.focus=null;if(p)camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},900);PAUSE=false;if(typeof hud==='function')hud();save()}
function wkSpawn(p,x,z){if(!T.pl||T.pl[p.id])return;T.pl[p.id]=new Ent({kind:'pl',p,x,z,speed:2.8,look:kitLook(p)})}
function wkDespawn(id){const e=T.pl&&T.pl[id];if(!e)return;T.sc.remove(e.G);const k=T.ents.indexOf(e);if(k>=0)T.ents.splice(k,1);delete T.pl[id]}
const wkPaint=el=>el.querySelectorAll('canvas[data-wkp]').forEach(c=>{const p=wkKid(+c.dataset.wkp);if(p)putCanvas(c,portrait(p,+c.dataset.w,+c.dataset.h))});
const wkPor=(p,w,h)=>`<canvas data-wkp="${p.id}" data-w="${w}" data-h="${h}"></canvas>`;
/* Intake day */
function wkIntake(){const W=wkS();W.last=S.season;
  while(S.youth.length>6){const out=S.youth.filter(p=>!W.st.some(s=>s.id===p.id&&!s.end)).sort((a,b)=>ovr(a)-ovr(b))[0];if(!out)break;S.youth.splice(S.youth.indexOf(out),1);wkDespawn(out.id);S.log.unshift(`${out.name} leaves the academy.`)}
  const kids=[],gem=Math.floor(R()*3),qs=WKQ_PLAIN.slice().sort(()=>R()-.5);
  for(let i=0;i<3;i++){const id=W.next++;const p=mkPlayer(id,1);p.age=15+Math.floor(R()*3);
    if(i===gem){p.pot=20;p.heart=4;p.q=pick(WKQ_GEM)}else{p.pot=12+Math.floor(R()*5);p.q=qs[i]}
    p.sal=60;p.cy=3;kids.push(p);S.youth.push(p)}
  W.st.push({id:kids[gem].id,w0:S.week,step:0,season:S.season,end:0});
  const [x,z]=wkWhere();kids.forEach((p,i)=>{if(S.up.jugend)wkSpawn(p,76+i*1.6,30);else{wkSpawn(p,x-2+i*1.6,z+4);WK.temp.push(p.id)}const e=T.pl&&T.pl[p.id];if(e)e.go(x-2+i*2,z-1)});
  S.log.unshift(`Youth intake: ${kids.map(p=>p.name).join(', ')} join the academy.`);save();
  const el=wkOpen();
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="hb h3"></div><div class="hb ht"></div><div class="wkc">
  <div class="wkhead"><small>Youth intake day</small><h2>Three new kids<br>join the club</h2><p>The scouts say one of them is special. They will not say who.</p></div>
  <div class="wkbot"><div class="wkkids">${kids.map((p,i)=>`<div class="wkkid" style="animation-delay:${.15+i*.12}s">${wkPor(p,72,80)}<span><b>${esc(p.name)}</b><small>${p.age} · ${p.pos}</small><i>${esc(p.q)}</i></span></div>`).join('')}</div>
  <div class="wkbtn one"><button class="btn" data-wk="close">Welcome, lads</button></div></div></div>`;wkPaint(el)}
/* Story beats */
function wkStory(s,b){const p=wkKid(s.id);if(!p)return;WK.cur={s,b};const el=wkOpen();
  const g=[`Rating ${ovr(p)}`,`Age ${p.age}`,p.pos,`Wage ${fmt(p.sal||60)}`];
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="hb h3"></div><div class="hb ht"></div><div class="wkc">
  <div class="wkhead"><small>Wonderkid story · ${b.tag}</small></div>
  <div class="wkbot wkstory">${wkPor(p,120,134)}<h3>${esc(p.name)}</h3><div class="wkm">${S.youth.includes(p)?'Academy':'First team'}</div>
  <div class="wkgrow">${g.map(x=>`<span>${x}</span>`).join('')}${S.cheat?'':`<span>Budget ${fmt(S.money)}</span>`}</div>
  <p>${esc(b.txt(p,s))}</p><div class="wkbtn${b.o.length<2?' one':''}">${b.o.map(([t,k],i)=>`<button class="btn${i?' ghost':''}" data-wk="${k}">${t}</button>`).join('')}</div></div></div>`;wkPaint(el)}
function wkNews(t){if(S.tm&&typeof tmNews==='function')tmNews(t,'club')}
function wkChoice(k){if(k==='close')return wkClose();const c=WK.cur;if(!c)return wkClose();const {s,b}=c,p=wkKid(s.id);s.step=WKBEATS.indexOf(b)+1;
  if(!p){s.end=1;return wkClose()}
  if(k==='pro'){s.pro=1;p.heart=clamp((p.heart||4)+1,0,10);toast(`${p.name} stays with the first team in training`)}
  if(k==='kids'){toast(`${p.name} goes back to the kids`)}
  if(k==='talk'){p.heart=clamp((p.heart||4)+2,0,10);toast(`“I am happy here, boss.”`)}
  if(k==='sell'){S.money+=s.amt;S.youth=S.youth.filter(q=>q!==p);S.players=S.players.filter(q=>q!==p);if(S.tm)S.tm.bids=S.tm.bids.filter(x=>x.id!==p.id);
    const e=T.pl&&T.pl[p.id];if(e){e.go(-4,48);setTimeout(()=>wkDespawn(p.id),9000)}s.end=1;wkNews(`${p.name} leaves for ${s.club}. Fee: ${fmt(s.amt)}.`);S.log.unshift(`${p.name} sold to ${s.club}.`);toast(`${p.name} sold for ${fmt(s.amt)}`)}
  if(k==='keep'){p.heart=clamp((p.heart||4)+1,0,10);wkNews(`${CLUB} say ${p.name} is not for sale.`);toast(`${p.name} stays`)}
  if(k==='promo')wkPromote(p,s);
  if(k==='later'){s.step--;s.again=S.week+3;toast('Maybe in a few weeks')}
  wkClose()}
function wkPromote(p,s){if(!S.youth.includes(p))return;S.youth=S.youth.filter(q=>q!==p);p.young=false;
  const used=new Set([...S.players,...S.youth].map(q=>q.nr));p.nr=[...Array(40).keys()].map(i=>i+1).find(i=>!used.has(i)&&i!==13)||40;p.shirt=null;
  p.sal=typeof salFor==='function'?Math.max(200,salFor(p)):300;p.cy=3;S.players.push(p);if(s)s.end=1;
  const e=T.pl&&T.pl[p.id];if(e){T.sc.remove(e.G);const i=T.ents.indexOf(e);if(i>=0)T.ents.splice(i,1)}delete T.pl[p.id];wkSpawn(p,T.me?T.me.x+2:-40,T.me?T.me.z+2:20);
  wkNews(`${p.name} (${p.age}) joins the ${CLUB} first team. Shirt number ${p.nr}.`);S.log.unshift(`${p.name} promoted to the first team, number ${p.nr}.`);toast(`${p.name} is in the first team · #${p.nr}`)}
function wkBeat(s){const b=WKBEATS[s.step];if(!b)return s.end=1;const p=wkKid(s.id);if(!p){s.end=1;return}
  if(b.k==='promo'&&!S.youth.includes(p)){s.end=1;return}
  if(b.k==='hint'){s.step++;toast('Youth coach: “One of the new kids stays late every day.”');wkNews(`Word from the academy: one of the new ${CLUB} kids looks special.`);save();return}
  if(b.k==='goal'){wkNews(`${p.name} scores his first goal for the ${CLUB} youth side.`)}
  if(b.k==='train'){wkNews(`${p.name} (${p.age}) trains with the ${CLUB} first team.`)}
  if(b.k==='scout'){wkNews(`A scout from a bigger club watched ${p.name} at ${CLUB}.`)}
  if(b.k==='offer'){const lv=Math.max(1,lvl()-1),cl=typeof tmClubs==='function'?tmClubs(lv):(LEAGUES[lv]||[]).filter(n=>n!==CLUB);s.club=pick(cl)||'A big club';
    s.amt=Math.round(Math.max(1.5e5,(typeof valFor==='function'?valFor(p):1e5)*2.2)/1e3)*1e3;wkNews(`${s.club} bid ${fmt(s.amt)} for ${CLUB} youngster ${p.name}.`);
    if(S.tm&&findP(p.id)&&!S.tm.bids.some(x=>x.id===p.id))S.tm.bids.unshift({id:p.id,club:s.club,lv,amt:s.amt})}
  wkStory(s,b);save()}
function wkPoll(){if(!S||!S.club)return;const W=wkS();if(!wkIdle())return;
  if(W.last!==S.season&&md()>=4&&md()<SEASON_MD){wkIntake();return}
  for(const s of W.st){if(s.end)continue;const b=WKBEATS[s.step];if(!b){s.end=1;continue}if(s.again&&S.week<s.again)continue;if(S.week-s.w0>=b.at){wkBeat(s);return}}}
/* Growth every week */
function wkGrow(){const W=S.wonderkid;if(!W)return;W.st.forEach(s=>{if(s.end&&!wkKid(s.id))return;const p=wkKid(s.id);if(!p||S.week-s.w0>40)return;
  const ks=CK.slice().sort(()=>R()-.5).slice(0,2);ks.forEach(k=>xpGain(p,k,(s.pro?14:10)));if(p.pot<20&&R()<.2)p.pot++})}
{const _o=weekTick;weekTick=function(){const r=_o.apply(this,arguments);try{wkGrow()}catch(e){}return r}}
{const _o=tmGone;tmGone=function(p){S.youth=S.youth.filter(q=>q!==p);return _o.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b)return;e.stopPropagation();wkChoice(b.dataset.wk)},true);
setInterval(()=>{try{wkPoll()}catch(e){console.error(e)}},1200);
/* Debug: run an intake now, and jump story beats */
function wkTest(step){const W=wkS();if(step===undefined){W.last=0;if(WK.on)wkClose();setTimeout(()=>{W.last=-1;wkIntake()},WK.on?400:0);return 'intake'}
  const s=W.st.filter(x=>!x.end).pop();if(!s)return 'no story';s.step=step;s.again=0;s.w0=S.week-WKBEATS[step].at;return 'beat '+WKBEATS[step].k}
window.wkTest=wkTest;
