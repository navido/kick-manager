/* Transfer windows + Deadline day. Summer window: matchweeks 1-4. Winter window: 2 weeks mid-season. Friday of the last window week is Deadline day. */
document.head.insertAdjacentHTML('beforeend',`<style>
#ddx{position:absolute;inset:0;z-index:60;display:none;color:#fff}#ddx.on{display:block;animation:tin .35s}#ddx.out{animation:tout .35s forwards}#ddx.hid{display:none}
#ddx .db{position:absolute;inset:0;pointer-events:none}
#ddx .d1{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);-webkit-mask-image:linear-gradient(transparent 0,#000 14%);mask-image:linear-gradient(transparent 0,#000 14%)}
#ddx .d2{backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);-webkit-mask-image:linear-gradient(transparent 4%,#000 30%);mask-image:linear-gradient(transparent 4%,#000 30%)}
#ddx .dt{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 60% at 50% 0,rgba(214,45,32,.28),transparent 60%),linear-gradient(rgba(6,8,10,.45),rgba(6,8,10,.82) 30%,rgba(6,8,10,.92))}
.ddw{position:relative;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top,0px)) 20px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
.ddtag{display:flex;align-items:center;gap:8px;font:800 14px Barlow;letter-spacing:.14em;color:#ff5a4a;text-transform:uppercase}.ddtag i{width:9px;height:9px;border-radius:50%;background:#ff5a4a;animation:ddbl 1s infinite}
@keyframes ddbl{50%{opacity:.2}}
.ddclock{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:2px}
.ddclock b{font:800 86px/.9 'Barlow Condensed';letter-spacing:-.01em;font-variant-numeric:tabular-nums}.ddclock b.hot{color:#ff5a4a}
.ddclock span{text-align:right;font:600 14px/1.3 Barlow;color:rgba(255,255,255,.7);padding-bottom:8px}.ddclock span strong{display:block;font:800 22px 'Barlow Condensed';color:#fff}
.ddsl{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:12px 0 6px}.ddsl span{position:relative;overflow:hidden;height:30px;border-radius:8px;background:rgba(255,255,255,.08);font:700 12px/30px Barlow;text-align:center;color:rgba(255,255,255,.55)}
.ddsl span i{position:absolute;inset:0 auto 0 0;background:rgba(255,255,255,.16)}.ddsl span.on{color:#fff}.ddsl span.done{color:#fff;background:rgba(255,255,255,.2)}.ddsl span em{position:relative;font-style:normal}.ddsl span.shut{color:#ff8a7e}
.ddkp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}.ddkp div{padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.07)}.ddkp small{display:block;font:700 11px Barlow;color:rgba(255,255,255,.55)}.ddkp b{font:800 19px/1.1 'Barlow Condensed'}
.ddcalls{display:flex;flex-direction:column;gap:8px}
.ddcall{position:relative;overflow:hidden;padding:12px;border-radius:18px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14)}.ddcall.nw{animation:ddin .35s ease-out}
.ddcall.bid{border-color:rgba(74,222,128,.45);background:rgba(74,222,128,.1)}
@keyframes ddin{from{transform:translateY(-10px);opacity:0}}
.ddch{display:flex;align-items:center;gap:12px}.ddch>span:not(.ddph){flex:1;min-width:0}.ddch small{display:block;font:700 12px Barlow;color:rgba(255,255,255,.6)}.ddch b{display:block;font:700 16px Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ddch strong{font:800 24px 'Barlow Condensed';color:var(--ok)}
.ddph{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;background:#ff5a4a;animation:ddring 1.1s infinite}
@keyframes ddring{0%,40%,100%{transform:rotate(0)}5%,15%,25%{transform:rotate(-14deg)}10%,20%,30%{transform:rotate(14deg)}}
.ddcall p{margin:8px 0 0;font:500 15px/1.35 Barlow;color:rgba(255,255,255,.88)}
.ddbt{display:grid;grid-template-columns:1.4fr 1fr;gap:8px;margin-top:10px}.ddbt button{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:none;color:#fff;font:700 15px Barlow}.ddbt button.ok{background:#fff;color:#0b0d0c;border-color:#fff}.ddcall.bid .ddbt button.ok{background:var(--ok);border-color:var(--ok);color:#06140c}
.ddtm{position:absolute;left:0;bottom:0;height:3px;background:#ff5a4a}.ddcall.bid .ddtm{background:var(--ok)}
.ddtl{font:800 13px Barlow;letter-spacing:.1em;color:rgba(255,255,255,.5);margin:12px 0 4px;text-transform:uppercase}
.ddtick{flex:1;min-height:0;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.ddti{display:flex;gap:10px;align-items:baseline;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.ddti.nw{animation:ddin .4s ease-out}
.ddti em{flex:none;font:800 11px Barlow;font-style:normal;letter-spacing:.06em;padding:2px 6px;border-radius:5px;background:rgba(255,255,255,.12);color:rgba(255,255,255,.7)}
.ddti.done em{background:var(--ok);color:#06140c}.ddti.you em{background:#ff5a4a;color:#fff}.ddti.done p{color:#fff}
.ddti p{margin:0;font:500 15px/1.35 Barlow;color:rgba(255,255,255,.8)}.ddti small{flex:none;margin-left:auto;font:600 12px Barlow;color:rgba(255,255,255,.4)}
.ddft{display:grid;grid-template-columns:1.4fr 1fr;gap:8px;padding-top:10px}.ddft button{min-height:52px;border-radius:16px;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 16px Barlow}.ddft button.on{background:#fff;color:#0b0d0c}
.ddhero{flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center}
.ddhero h1{margin:6px 0;font:800 64px/.92 'Barlow Condensed';text-transform:uppercase}.ddhero p{margin:10px auto 0;max-width:320px;font:500 17px/1.4 Barlow;color:rgba(255,255,255,.78)}
.ddcta{min-height:56px;border-radius:18px;border:0;background:#fff;color:#0b0d0c;font:800 18px Barlow;width:100%}
.ddsum{flex:1;min-height:0;overflow-y:auto}.ddsum h1{margin:4px 0 2px;font:800 46px/1 'Barlow Condensed'}.ddsum>p{margin:0 0 14px;color:rgba(255,255,255,.65)}
.ddsb{padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);margin-bottom:10px}.ddsb h3{margin:0 0 6px;font:800 14px Barlow;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.ddsr{display:flex;justify-content:space-between;gap:10px;padding:6px 0;font:600 16px Barlow}.ddsr span:last-child{font-family:'Barlow Condensed';font-weight:800;font-size:19px}.ddsb .none{color:rgba(255,255,255,.45);font-size:14px}
.ddtot{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}.ddtot div{padding:10px;border-radius:14px;background:rgba(255,255,255,.08)}.ddtot small{display:block;font:700 11px Barlow;color:rgba(255,255,255,.55)}.ddtot b{font:800 22px 'Barlow Condensed'}
#ddpill{position:absolute;z-index:61;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:99px;border:0;background:#d62d20;color:#fff;font:700 14px Barlow;box-shadow:0 6px 20px rgba(0,0,0,.35)}
#ddpill.on{display:flex}#ddpill i{width:8px;height:8px;border-radius:50%;background:#fff;animation:ddbl 1s infinite}
.twb{display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:6px 11px;border-radius:99px;font:700 13px Barlow;background:rgba(74,222,128,.16);color:var(--ok);white-space:nowrap}
.twb i{width:7px;height:7px;border-radius:50%;background:currentColor}.twb.shut{background:rgba(255,255,255,.1);color:rgba(255,255,255,.7)}.twb.dd{background:#d62d20;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(214,45,32,.45)}.twb.dd i{animation:ddbl 1s infinite}
.twban{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.07);margin:8px 0;font:600 14px/1.35 Barlow;color:rgba(255,255,255,.75)}.twban b{color:#fff}
#app.ddon #tmx .tmw{visibility:hidden}
#tmx .twoff button{opacity:.35;pointer-events:none}
.tmcta.twno{background:rgba(255,255,255,.14)!important;color:rgba(255,255,255,.7)!important;pointer-events:none}
</style>`);

/* ---------- window maths ---------- */
const TW_WIN=()=>{const w=Math.floor(SEASON_MD/2);return [{k:'sum',n:'Summer window',a:1,b:4},{k:'win',n:'Winter window',a:w,b:w+1}]};
function twAt(m){return TW_WIN().find(w=>m>=w.a&&m<=w.b)||null}
function twDL(){if(!S.deadline)S.deadline={done:{},win:null};if(!S.deadline.done)S.deadline.done={};return S.deadline}
function twKey(w){return w?S.season+'-'+w.k:null}
function twOpen(){if(DD.on)return true;const w=twAt(md());return !!w&&!twDL().done[twKey(w)]}
function twNext(){const m=md();const ws=TW_WIN();for(const w of ws)if(w.a>m)return w.a-m;return SEASON_MD-m+1}
function twLeft(){const w=twAt(md());return w?w.b-md()+1:0}
function twLabel(){if(DD.on)return ['dd',DD.hid?`Deadline ${ddHM(ddMin())} · back ›`:'Deadline day!'];if(twOpen()){const l=twLeft();return ['',l>1?`Open · ${l} wks left`:'Open · Deadline Fri']}const n=twNext();return ['shut',`Closed · opens in ${n} wk${n>1?'s':''}`]}
function twShutMsg(){const n=twNext();return `The transfer window is shut. It opens again in ${n} week${n>1?'s':''}.`}

/* ---------- block deals outside the window ---------- */
{const _n=tmNego;tmNego=function(id){if(!twOpen()){tmOpen();const p=tmFind(id);S.tm.neg=null;tmMsg('Window closed',`“${twShutMsg()} Call me then.”`,p&&p.agent?p.agent.n:'The league','Back to the market','tab:market');return}return _n.apply(this,arguments)}}
{const _o=tmOffer;tmOffer=function(){if(!twOpen()){S.tm.neg=null;tmMsg('Window closed',`“${twShutMsg()}”`,'The league','Back to the market','tab:market');return}return _o.apply(this,arguments)}}
{const _t=tmTerms;tmTerms=function(){if(!twOpen()){S.tm.neg=null;tmMsg('Window closed',`“${twShutMsg()}”`,'The league','Back to the market','tab:market');return}return _t.apply(this,arguments)}}
{const _s=tmSell;tmSell=function(i,how){if(!twOpen()&&how!=='rej'){toast('Window closed. No sales until it opens.');return transferHub('offers')}return _s.apply(this,arguments)}}
/* weekly market: no bids or agent calls if next week is outside a window */
{const _w=tmWeek;tmWeek=function(){const nm=md()>=SEASON_MD?1:md()+1,w=twAt(nm),open=!!w&&!twDL().done[twKey(w)];
  if(open)return _w.apply(this,arguments);tmEnsure();const pl=S.players,st=T.st;S.players=[];T.st={};let r;try{r=_w.apply(this,arguments)}finally{S.players=pl;T.st=st}S.tm.bids=[];return r}}
/* if a window ends without a deadline day (skipped week), close it quietly */
{const _k=weekTick;weekTick=function(){const w=twAt(md());if(w&&md()===w.b&&!DD.on&&!twDL().done[twKey(w)]){twDL().done[twKey(w)]=1;if(S.tm){S.tm.neg=null;tmNews(`The ${w.n.toLowerCase()} has closed.`,'club')}}return _k.apply(this,arguments)}}

/* ---------- track ins and outs for the current window ---------- */
function twRec(){const k=DD.on?DD.key:twKey(twAt(md()));if(!k)return null;const D=twDL();if(!D.win||D.win.key!==k)D.win={key:k,ins:[],outs:[]};return D.win}
{const _s=tmSign;tmSign=function(p,fee,n){const c=S.players.length,m0=S.money,af=n&&n.afee||0;const r=_s.apply(this,arguments);
  if(S.players.length>c){const w=twRec();if(w)w.ins.push({n:p.name,f:S.cheat?(fee||0)+af:m0-S.money,dd:DD.on?1:0});if(DD.on)ddTick2(`${CLUB} sign ${p.name}${fee?` for ${fK(fee)}`:' on a free'}.`,'you')}return r}}
{const _g=tmGone;tmGone=function(p,b){const w=twRec();if(w&&p)w.outs.push({n:p.name,f:b.amt||0,c:b.club,dd:DD.on?1:0});if(DD.on&&p)ddTick2(`${p.name} leaves ${CLUB} for ${b.club}${b.amt?` · ${fK(b.amt)}`:''}.`,'you');return _g.apply(this,arguments)}}

/* ---------- market header badge + closed state ---------- */
{const _r=tmRender;tmRender=function(){const r=_r.apply(this,arguments);try{twDecor()}catch(e){}return r}}
function twDecor(){const el=$('#tmx');if(!el||!S.tm)return;const [c,t]=twLabel(),h=el.querySelector('.tmh');
  if(h&&!h.querySelector('.twb'))h.insertAdjacentHTML('beforeend',`<span class="twb ${c}" ${c==='dd'&&DD.hid?'data-dd="back"':''}><i></i>${t}</span>`);
  if(twOpen())return;const v=TMX.view;
  if(v==='list'){const b=el.querySelector('.tmbody');if(b&&TMV.tab!=='news')b.insertAdjacentHTML('afterbegin',`<div class="twban"><b>Window closed.</b> Scout and shortlist now. Deals open again in ${twNext()} week${twNext()>1?'s':''}.</div>`);el.querySelectorAll('.tmob').forEach(x=>x.classList.add('twoff'))}
  if(v==='prof'){const f=el.querySelector('.tmfoot .tmcta');if(f){f.classList.add('twno');f.removeAttribute('data-tm');f.textContent=`Window closed · opens in ${twNext()} wk${twNext()>1?'s':''}`}}}
/* if the player wanders into the market on deadline Friday before it fired */
{const _h=transferHub;transferHub=function(){const r=_h.apply(this,arguments);if(!DD.on&&ddDue()&&!DD.wait)setTimeout(()=>{if(!DD.on&&ddDue())ddIntro()},400);return r}}
{const _c=tmClose;tmClose=function(){if(DD.on&&DD.hid){ddShow();return}return _c.apply(this,arguments)}}

/* ---------- deadline day ---------- */
const DD={on:false,hid:false,ph:'',t:0,tot:51000,key:null,ev:[],calls:[],tick:[],nextTick:0,spd:1,iv:0,last:0,cnt:0,wait:0,test:false};
function ddDue(){const w=twAt(md());return !!w&&md()===w.b&&S.day>=4&&!twDL().done[twKey(w)]}
{const _d=newDay;newDay=function(){const r=_d.apply(this,arguments);if(ddDue())ddQueue();return r}}
function ddBusy(){return (typeof M!=='undefined'&&M)||(typeof CINE!=='undefined'&&CINE)||sheet.classList.contains('on')||$('#app').classList.contains('howon')||TMX.on}
function ddQueue(){if(DD.wait||DD.on)return;let n=0;DD.wait=setInterval(()=>{n++;if(DD.on||!ddDue()){clearInterval(DD.wait);DD.wait=0;return}if(!ddBusy()){clearInterval(DD.wait);DD.wait=0;ddIntro()}},1000)}
function ddEl(){let el=$('#ddx');if(!el){el=document.createElement('div');el.id='ddx';$('#app').appendChild(el);const p=document.createElement('button');p.id='ddpill';p.dataset.dd='back';$('#app').appendChild(p)}return el}
function ddIntro(test){if(DD.on)return;if(sheet.classList.contains('on'))closeSheet();const w=twAt(md());DD.test=!!test;DD.key=twKey(w)||('test-'+S.week);
  Object.assign(DD,{on:true,hid:false,ph:'intro',t:0,ev:[],calls:[],tick:[],nextTick:0,spd:1,cnt:0,m0:S.money});
  if(!TMX.on){transferHub('market')}const el=ddEl();el.classList.remove('out','hid');el.classList.add('on');$('#app').classList.add('ddon');
  el.innerHTML=`<div class="db d1"></div><div class="db d2"></div><div class="dt"></div><div class="ddw"><div class="ddhero"><div class="ddtag" style="justify-content:center"><i></i>${w?w.n:'Transfer window'}</div><h1>Deadline<br>day</h1><p>The window shuts at 23:00 tonight. Phones will ring. Clubs will panic. You have until then.</p></div><button class="ddcta" data-dd="go">Let's go</button></div>`;
  ddPill()}
function ddGo(){DD.ph='live';DD.t=0;DD.last=performance.now();const T0=DD.tot;
  DD.ev=[[.05,'phone'],[.18,'bid'],[.36,'phone'],[.5,'bid'],[.66,'phone'],[.8,'bid'],[.9,'phone']].map(([f,k])=>({at:f*T0,k}));
  ddTick2('Deadline day is here. The fax machines are warm.','rumour');ddLay();clearInterval(DD.iv);DD.iv=setInterval(ddStep,100)}
function ddLay(){const el=ddEl();el.innerHTML=`<div class="db d1"></div><div class="db d2"></div><div class="dt"></div><div class="ddw">
  <div class="ddtag"><i></i>Deadline day</div>
  <div class="ddclock"><b id="ddClk">09:00</b><span>Window shuts in<strong id="ddLeft">14h 00m</strong></span></div>
  <div class="ddsl" id="ddSl"></div>
  <div class="ddkp" id="ddKp"></div>
  <div class="ddcalls" id="ddCalls"></div>
  <div class="ddtl">Live ticker</div><div class="ddtick" id="ddTick"></div>
  <div class="ddft"><button data-dd="mkt">Open the market</button><button data-dd="ff" id="ddFF">Speed ×3</button></div></div>`;ddUpd();ddCalls();ddTicker()}
const ddMin=()=>9*60+Math.min(1,DD.t/DD.tot)*14*60;
const ddHM=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60/5)*5).padStart(2,'0');
function ddUpd(){if(DD.ph!=='live'||DD.hid)return;const m=ddMin(),left=23*60-m;const c=$('#ddClk');if(!c)return;c.textContent=ddHM(m);c.classList.toggle('hot',left<=120);
  $('#ddLeft').textContent=`${Math.floor(left/60)}h ${String(Math.floor(left%60/5)*5).padStart(2,'0')}m`;
  const sl=[['Morning',540,780],['Afternoon',780,1080],['Evening',1080,1380]];
  $('#ddSl').innerHTML=sl.map(([n,a,b])=>{const f=clamp((m-a)/(b-a),0,1);return `<span class="${f>=1?'done':f>0?'on':''}"><i style="width:${f*100}%"></i><em>${n}</em></span>`}).join('')+`<span class="shut"><em>Shut 23:00</em></span>`;
  const wb=wageBill(),cap=wageCap();$('#ddKp').innerHTML=`<div><small>Budget</small><b>${S.cheat?'∞':fK(S.money)}</b></div><div><small>Wages / wk</small><b style="color:${wb>cap?'var(--acc)':'inherit'}">${fK(wb)}<span style="font-size:13px;color:rgba(255,255,255,.5)"> / ${fK(cap)}</span></b></div><div><small>Squad</small><b>${S.players.length}<span style="font-size:13px;color:rgba(255,255,255,.5)"> / 24</span></b></div>`;
  DD.calls.forEach(c=>{const b=document.querySelector(`[data-ddc="${c.id}"] .ddtm`);if(b)b.style.width=Math.max(0,100*(1-(DD.t-c.t0)/c.dur))+'%'})}
function ddStep(){const now=performance.now(),dt=Math.min(1000,now-DD.last);DD.last=now;if(!DD.on||DD.ph!=='live'||DD.hid)return;DD.t+=dt*DD.spd;
  let ch=false;while(DD.ev.length&&DD.ev[0].at<=DD.t){const e=DD.ev.shift();if(e.k==='phone')ch=ddPhone()||ch;else ch=ddBid()||ch}
  const n0=DD.calls.length;DD.calls=DD.calls.filter(c=>{if(DD.t-c.t0<c.dur)return true;if(c.k==='phone'){const p=tmFind(c.pid);ddTick2(`Missed call from ${c.ag}${p?` about ${p.name}`:''}.`,'you')}else{const p=findP(c.pid);if(p)ddTick2(`${c.club} withdraw their bid for ${p.name}.`,'rumour')}return false});if(DD.calls.length!==n0)ch=true;
  if(DD.t>=DD.nextTick){DD.nextTick=DD.t+2300+R()*1200;ddLeague()}
  if(ch)ddCalls();ddUpd();if(DD.t>=DD.tot)ddShut()}
function ddCand(){const pool=S.tm.pool.filter(p=>tmInterest(p)>=30&&!DD.calls.some(c=>c.pid===p.id)&&(!S.tm.neg||S.tm.neg.id!==p.id));return pool.sort((a,b)=>ovr(b)-ovr(a))[Math.floor(R()*Math.min(6,pool.length))]}
function ddPhone(){const p=ddCand();if(!p)return false;const lines=[`I have ${p.name}. ${p.pos}, ${p.age}, rating ${ovr(p)}. ${p.club?`${p.club} need the money tonight.`:'Free agent, ready to sign.'}`,`${p.name} wants out of ${p.club||'unemployment'}. Rating ${ovr(p)}. Deadline price, tonight only.`,`Last chance. ${p.name}, ${p.pos}, rating ${ovr(p)}. Another club is calling me in ten minutes.`];
  DD.calls.unshift({id:++DD.cnt,k:'phone',pid:p.id,ag:p.agent.n,say:pick(lines),t0:DD.t,dur:9500});return true}
function ddBid(){const ps=S.players.filter(p=>!DD.calls.some(c=>c.pid===p.id));if(S.players.length<=14||!ps.length)return false;const p=ps.sort((a,b)=>ovr(b)-ovr(a)+(R()-.5)*10)[Math.floor(R()*Math.min(8,ps.length))];
  const lv=clamp(lvl()-(R()<.5?1:0),1,5),club=pick(tmClubs(lv)),amt=Math.round(valFor(p)*(1+R()*.6)/1e3)*1e3;DD.calls.unshift({id:++DD.cnt,k:'bid',pid:p.id,club,amt,t0:DD.t,dur:9000});ddTick2(`${club} make a late bid for ${p.name}.`,'rumour');return true}
function ddCalls(){const box=$('#ddCalls');if(!box)return;const vis=DD.calls.slice(0,2),ids=vis.map(c=>''+c.id);box.querySelectorAll('[data-ddc]').forEach(n=>{if(!ids.includes(n.dataset.ddc))n.remove()});
  vis.slice().reverse().forEach(c=>{if(box.querySelector(`[data-ddc="${c.id}"]`))return;const h=ddCallH(c);if(h)box.insertAdjacentHTML('afterbegin',h)});
  box.querySelectorAll('canvas[data-por]:not([data-pd])').forEach(c=>{c.dataset.pd=1;const p=findP(+c.dataset.por);if(p)putCanvas(c,portrait(p,44,44))});ddUpd()}
function ddCallH(c){{if(c.k==='phone'){const p=tmFind(c.pid);if(!p)return '';
    const nw=!c.seen;c.seen=1;return `<div class="ddcall${nw?' nw':''}" data-ddc="${c.id}"><div class="ddch"><span class="ddph">${tmI('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/>')}</span><span><small>Agent ${esc(c.ag)} calling · ${p.pos} · ${ovr(p)}</small><b>${esc(p.name)}</b></span></div><p>“${esc(c.say)}”</p><div class="ddbt"><button class="ok" data-dd="ans:${c.id}">Answer</button><button data-dd="dec:${c.id}">Decline</button></div><i class="ddtm"></i></div>`}
    const p=findP(c.pid);if(!p)return '';const nw=!c.seen;c.seen=1;return `<div class="ddcall bid${nw?' nw':''}" data-ddc="${c.id}"><div class="ddch">${por(p.id,44,44)}<span><small>${esc(c.club)} bid for</small><b>${esc(p.name)} · ${ovr(p)}</b></span><strong>${fK(c.amt)}</strong></div><p>“Fax it now or the deal is dead.” Value ${fK(valFor(p))}.</p><div class="ddbt"><button class="ok" data-dd="sell:${c.id}">Sell</button><button data-dd="keep:${c.id}">Keep</button></div><i class="ddtm"></i></div>`}}
function ddTick2(t,k){DD.tick.unshift({t,k,m:DD.ph==='live'?ddMin():540});DD.tick=DD.tick.slice(0,14);if(k!=='you'&&S.tm&&(k==='done'||R()<.4))tmNews(t,k==='done'?'done':'rumour');ddTicker()}
function ddTicker(){const b=$('#ddTick');if(!b||DD.hid)return;b.innerHTML=DD.tick.map(x=>{const nw=!x.seen;x.seen=1;return `<div class="ddti ${x.k}${nw?' nw':''}"><em>${x.k==='done'?'DONE':x.k==='you'?'YOU':'RUMOUR'}</em><p>${esc(x.t)}</p><small>${ddHM(x.m)}</small></div>`}).join('')}
function ddLeague(){const T0=S.tm,cl=tmClubs(lvl()).concat(tmClubs(clamp(lvl()-1,1,5)));const q=pick(T0.pool.filter(p=>!DD.calls.some(c=>c.pid===p.id)&&(!T0.neg||T0.neg.id!==p.id)));const c2=pick(cl);
  if(q&&R()<.45){const to=pick(cl.filter(x=>x!==q.club))||c2,fee=q.club?Math.round(q.val*(.9+R()*.5)/1e3)*1e3:0;T0.pool.splice(T0.pool.indexOf(q),1);ddTick2(`${q.name} joins ${to}${fee?` from ${q.club} for ${fK(fee)}`:' on a free'}.`,'done');return}
  const a=pick(AGENTS)[0],r=[()=>q&&`${c2} hold late talks over ${q.name}.`,()=>q&&`Medical booked for ${q.name}. Destination unknown.`,()=>`A helicopter has landed at ${c2}'s training ground.`,()=>`Agent ${a} seen in the car park at ${c2}.`,()=>`${c2} chairman: “We are done for today.”`,()=>`The fax machine at ${c2} has jammed.`,()=>q&&`${q.name} spotted at the airport with a suitcase.`,()=>`Reporters camp outside ${CLUB}. Any news?`];
  const t=pick(r)();if(t)ddTick2(t,'rumour')}
function ddHide(){DD.hid=true;$('#app').classList.remove('ddon');$('#ddx').classList.add('hid');ddPill()}
function ddShow(){if(!DD.on)return;DD.hid=false;DD.last=performance.now();if(!TMX.on)tmOpen();$('#ddx').classList.remove('hid');$('#app').classList.add('ddon');ddPill();if(DD.ph==='live'){ddLay()}}
function ddPill(){const p=$('#ddpill');if(!p)return;p.classList.remove('on');p.innerHTML=`<i></i>Deadline day · ${ddHM(ddMin())} · back ›`;if(TMX.on)try{twDecorRefresh()}catch(e){}}
function twDecorRefresh(){const b=document.querySelector('#tmx .twb');if(b)b.remove();twDecor()}
function ddShut(){clearInterval(DD.iv);DD.iv=0;DD.ph='sum';DD.calls=[];const T0=S.tm;
  if(T0.neg){const p=tmFind(T0.neg.id);T0.neg=null;if(p)tmNews(`Talks for ${p.name} collapse at the buzzer.`,'club')}
  if(!DD.test&&DD.key)twDLDone();tmNews('The window has closed. No more deals.','club');
  const w=twRec()||{ins:[],outs:[]},sp=w.ins.reduce((s,x)=>s+x.f,0),gt=w.outs.reduce((s,x)=>s+x.f,0),net=gt-sp;
  const rows=(a,f)=>a.length?a.map(x=>`<div class="ddsr"><span>${esc(x.n)}${x.dd?' <small style="color:#ff8a7e">· deadline</small>':''}</span><span>${f(x)}</span></div>`).join(''):`<div class="none">Nobody</div>`;
  const el=ddEl();el.innerHTML=`<div class="db d1"></div><div class="db d2"></div><div class="dt"></div><div class="ddw"><div class="ddsum">
    <div class="ddtag"><i style="animation:none"></i>23:00 · Window shut</div><h1>Window closed</h1><p>${DD.tick.filter(x=>x.k==='done').length} deals across the league today.</p>
    <div class="ddtot"><div><small>Spent</small><b>${fK(sp)}</b></div><div><small>Received</small><b>${fK(gt)}</b></div><div><small>Net</small><b style="color:${net>=0?'var(--ok)':'var(--acc)'}">${net>=0?'+':'−'}${fK(Math.abs(net))}</b></div></div>
    <div class="ddsb"><h3>In · ${w.ins.length}</h3>${rows(w.ins,x=>x.f?fK(x.f):'free')}</div>
    <div class="ddsb"><h3>Out · ${w.outs.length}</h3>${rows(w.outs,x=>x.f?fK(x.f):'released')}</div>
    <div class="ddsb"><h3>Your club</h3><div class="ddsr"><span>Budget</span><span>${S.cheat?'∞':fmt(S.money)}</span></div><div class="ddsr"><span>Wages a week</span><span>${fmt(wageBill())}</span></div><div class="ddsr"><span>Squad</span><span>${S.players.length}</span></div></div>
    </div><div class="ddft" style="grid-template-columns:1fr"><button class="on" data-dd="end">Back to the club</button></div></div>`;save()}
function twDLDone(){twDL().done[DD.key]=1}
function ddEnd(){DD.on=false;$('#app').classList.remove('ddon');DD.hid=false;ddPill();const el=$('#ddx');el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},360);tmClose();save()}
function ddTest(){if(DD.on)return;tmEnsure();ddIntro(true)}
window.ddTest=ddTest;
document.addEventListener('click',e=>{const b=e.target.closest('[data-dd]');if(!b)return;e.stopPropagation();const [k,v]=b.dataset.dd.split(':');
  if(k==='go')return ddGo();if(k==='back')return ddShow();if(k==='end')return ddEnd();
  if(k==='ff'){DD.spd=DD.spd===1?3:1;b.classList.toggle('on',DD.spd>1);b.textContent=DD.spd>1?'Speed ×1':'Speed ×3';return}
  if(k==='mkt'){ddHide();return transferHub('market')}
  const c=DD.calls.find(x=>x.id===+v);if(!c)return;DD.calls=DD.calls.filter(x=>x!==c);
  if(k==='ans'){const p=tmFind(c.pid);if(p){if(p.club){p.listed=true;p.need=0}ddTick2(`You take the call from ${c.ag}.`,'you');ddHide();tmNego(p.id);return}}
  if(k==='dec'){ddTick2(`You let ${c.ag}'s call ring out.`,'you')}
  if(k==='sell'){const p=findP(c.pid);if(p){tmGone(p,{club:c.club,amt:c.amt,lv:lvl()});ddShow()}}
  if(k==='keep'){const p=findP(c.pid);if(p){ddTick2(`${CLUB} reject ${c.club}'s bid for ${p.name}.`,'you');if(R()<.3)p.heart=clamp(p.heart-1,0,10)}}
  ddCalls()},true);
