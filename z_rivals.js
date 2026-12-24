/* ===== Rivals, derbies and live results ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#rvb{position:absolute;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:46;max-width:520px;margin:0 auto;border-radius:22px;overflow:hidden;color:#fff;
  background:linear-gradient(135deg,rgba(14,17,18,.9),rgba(14,17,18,.78));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 18px 50px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.1);
  transform:translateY(-130%);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.25,1.1),opacity .3s;pointer-events:none}
#rvb.on{transform:none;opacity:1;pointer-events:auto}
#rvb .rvst{position:absolute;inset:0 auto 0 0;width:6px}
#rvb .rvin{padding:14px 16px 14px 20px}
#rvb .rvk{display:flex;align-items:center;gap:8px;font:800 12px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
#rvb .rvk em{font-style:normal;padding:2px 8px;border-radius:99px;background:var(--acc);color:#fff;letter-spacing:.08em}
#rvb h1{margin:4px 0 2px;font:800 30px/1 'Barlow Condensed';letter-spacing:.01em}
#rvb .rvvs{display:flex;align-items:center;gap:10px;margin:10px 0 4px}
#rvb .rvc{width:30px;height:30px;border-radius:9px;flex:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
#rvb .rvvs b{font:800 19px 'Barlow Condensed';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rvb .rvvs i{font:800 14px Barlow;font-style:normal;color:rgba(255,255,255,.45)}
#rvb .rvq{display:flex;gap:10px;align-items:center;margin-top:10px;font:600 14px/1.3 Barlow;color:rgba(255,255,255,.88)}
#rvb .rvq canvas{border-radius:12px;flex:none}
#rvb .rvq small{display:block;font:700 11px Barlow;color:rgba(255,255,255,.5);margin-top:2px}
#rvb .rvnews{margin-top:10px;padding:8px 12px;border-radius:10px;background:#efe9dc;color:#16130e;font:800 17px/1.1 'Barlow Condensed';text-transform:uppercase}
#rvb .rvnews small{display:block;font:700 10px Barlow;letter-spacing:.1em;color:#6b6252;margin-bottom:2px}
#rvb .rvx{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 18px Barlow;display:grid;place-items:center}
#rvb .rvgo{margin-top:12px;width:100%;min-height:44px;border:0;border-radius:12px;background:#fff;color:#0b0d0c;font:800 15px Barlow}
#rvb .rvbar{position:absolute;left:0;bottom:0;height:3px;background:rgba(255,255,255,.5);animation:rvbar linear forwards}
@keyframes rvbar{from{width:100%}to{width:0}}
.rvtag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:99px;background:var(--acc);color:#fff;font:800 10px Barlow;letter-spacing:.06em;text-transform:uppercase;vertical-align:1px}
.rvline{display:flex;align-items:center;gap:8px}
.sbar.rvderby{box-shadow:inset 0 -2px 0 var(--acc);background:linear-gradient(180deg,rgba(60,14,12,.97),rgba(15,18,17,.97))}
.rvd{font:800 10px Barlow;letter-spacing:.14em;text-transform:uppercase;color:#fff;background:var(--acc);padding:1px 8px;border-radius:99px;animation:rvpulse 1.6s ease-in-out infinite}
@keyframes rvpulse{50%{box-shadow:0 0 0 4px rgba(255,75,62,.25)}}
#rvlive{grid-column:1/-1;margin-top:6px;border-top:1px solid var(--line);padding-top:6px}
#rvlive .rvh{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--ink);padding:0;min-height:30px;font:700 12px Barlow;text-align:left}
#rvlive .rvdot{width:7px;height:7px;border-radius:50%;background:var(--ok);flex:none;animation:rvblink 1.2s infinite}
#rvlive.done .rvdot{background:var(--mut);animation:none}
@keyframes rvblink{50%{opacity:.25}}
#rvlive .rvlab{color:var(--mut);letter-spacing:.08em;text-transform:uppercase;font-size:11px;flex:none}
#rvlive .rvpos{flex:none;padding:2px 8px;border-radius:99px;background:var(--pan3);font-size:12px}
#rvlive .rvpos .u{color:var(--ok)}#rvlive .rvpos .d{color:var(--acc)}
#rvlive .rvsc{flex:1;min-width:0;display:flex;gap:6px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}
#rvlive .rvch{flex:none;padding:2px 7px;border-radius:6px;background:var(--pan2);color:var(--mut);font-weight:600;white-space:nowrap}
#rvlive .rvch b{color:var(--ink);margin:0 3px}
#rvlive .rvch.fl,#rvlive .rvf.fl{background:rgba(33,208,122,.22);color:var(--ink)}
#rvlive .rvchev{flex:none;color:var(--mut);transition:transform .25s}
#rvlive.open .rvchev{transform:rotate(180deg)}
#rvlive .rvbody{display:none;padding:6px 0 2px}
#rvlive.open .rvbody{display:block}
#rvlive.open .rvsc{visibility:hidden}
#rvlive .rvfx{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#rvlive .rvf{padding:6px 8px;border-radius:8px;background:var(--pan2);font-size:12px;transition:background .4s}
#rvlive .rvf div{display:flex;justify-content:space-between;gap:6px;line-height:1.45}
#rvlive .rvf span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mut)}
#rvlive .rvf b{font-variant-numeric:tabular-nums}
#rvlive .rvf.rv span{color:var(--ink)}
#rvlive .rvt{margin-top:6px;font-size:12px}
#rvlive .rvt div{display:grid;grid-template-columns:20px 10px 1fr 34px 30px 22px;gap:6px;align-items:center;padding:3px 6px;border-radius:6px}
#rvlive .rvt div.me{background:rgba(255,196,58,.14);color:var(--warn);font-weight:700}
#rvlive .rvt i{width:10px;height:10px;border-radius:2px}
#rvlive .rvt span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rvlive .rvt em{font-style:normal;text-align:right;color:var(--mut);font-variant-numeric:tabular-nums}
#rvlive .rvt b{text-align:right;font-variant-numeric:tabular-nums}
#rvlive .rvt .u{color:var(--ok)}#rvlive .rvt .d{color:var(--acc)}
.rvres{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(255,75,62,.22),rgba(255,75,62,.06));font-size:14px}
.rvres b{display:block;font:800 18px 'Barlow Condensed';text-transform:uppercase;letter-spacing:.02em}
.rvres small{color:var(--mut)}
.rvstory{margin:12px 0 4px;border-radius:14px;overflow:hidden}
.rvstory.win{padding:14px;background:linear-gradient(135deg,rgba(33,208,122,.28),rgba(255,196,58,.14));text-align:center}
.rvstory.win b{display:block;font:800 26px/1.05 'Barlow Condensed';text-transform:uppercase}
.rvstory.win small{color:var(--mut)}
.rvstory.lose{padding:12px 14px;background:#efe9dc;color:#16130e}
.rvstory.lose small{display:block;font:700 10px Barlow;letter-spacing:.12em;color:#6b6252;border-bottom:1px solid #cfc6b4;padding-bottom:4px;margin-bottom:6px}
.rvstory.lose b{display:block;font:800 24px/1.02 'Barlow Condensed';text-transform:uppercase}
.rvstory.lose p{margin:6px 0 0;font:500 13px/1.35 Barlow;color:#4a4236}
</style>`);

const RV={idle:0,shownAt:0,hideT:0,mode:null};
const rvS=()=>S.rivals||(S.rivals={});
const rvTeam=()=>{const r=S.rivals;return r&&r.season===S.season?S.teams.find(t=>t.n===r.name):null};
const rvRate=t=>Math.round(t.str*5+18);
function rvMine(){try{const ids=autoLineup(),ps=ids.map(findP).filter(Boolean);return ps.length?ps.reduce((a,p)=>a+ovr(p),0)/ps.length:60}catch(e){return 60}}
const rvAb=n=>{const w=String(n).split(' ')[0];return w.length>9?w.slice(0,8)+'.':w};
function rvPick(){const me=rvMine(),prev=S.rivals&&S.rivals.name;
  const c=S.teams.slice(1).map((t,i)=>({t,d:Math.abs(rvRate(t)-me)+(t.n===prev?-1.5:0)+((S.season*7+i*3)%5)*.15})).sort((a,b)=>a.d-b.d)[0];
  if(!c)return;const old=S.rivals||{};S.rivals={name:c.t.n,season:S.season,intro:0,dw:0,h2h:[],liveOpen:!!old.liveOpen,hist:(old.hist||[]).slice(-6)};save()}
const rvNextOpp=()=>md()<SEASON_MD?S.teams[1+(md()%9)]:null;
const rvIsDerby=()=>{const t=rvTeam();return !!t&&opp()===t&&md()<=SEASON_MD};
const rvIsDerbyM=()=>{const t=rvTeam();return !!(M&&t&&M.opp===t)};

/* Top card: intro at season start, derby week preview */
function rvIdle(){return S.club&&T&&T.me&&!PAUSE&&!CINE&&!M&&!(typeof HT!=='undefined'&&HT)&&!sheet.classList.contains('on')&&!(TR&&TR.on)&&!document.querySelector('#tmx.on,#setup.on')&&!(document.getElementById('title')&&document.getElementById('title').offsetParent)}
function rvCard(html,col,ms){let el=document.getElementById('rvb');if(!el){el=document.createElement('div');el.id='rvb';$('#app').appendChild(el)}
  el.innerHTML=`<i class="rvst" style="background:${col}"></i><div class="rvin">${html}</div><button class="rvx" data-rv="x" aria-label="Close">×</button><i class="rvbar" style="animation-duration:${ms}ms"></i>`;
  el.querySelectorAll('canvas[data-por]').forEach(c=>{const id=c.dataset.por,p=id.startsWith('s:')?staffP(id.slice(2)):findP(+id);if(p)putCanvas(c,portrait(p,+c.dataset.w||64,+c.dataset.h||64))});
  void el.offsetWidth;el.classList.add('on');RV.shownAt=performance.now();clearTimeout(RV.hideT);RV.hideT=setTimeout(rvHide,ms)}
function rvHide(){const el=document.getElementById('rvb');if(el)el.classList.remove('on');clearTimeout(RV.hideT)}
const rvCrest=t=>`<span class="rvc" style="background:linear-gradient(135deg,${t.c1} 50%,${t.c2} 50%)"></span>`;
const RV_CH_INTRO=['“Them again. I want to finish above that lot. Nothing else matters as much.”','“My father hated them. His father hated them. Do not let me down.”','“Every pub in town has an opinion about them. Give the pubs something to sing.”'];
const RV_CH_DERBY=['“Beat them on Saturday and the first round is on me.”','“I don’t care about the table this week. Just win the derby.”','“Their chairman sent me a text. I won’t repeat it. Win.”','“The town talks about nothing else. Make it a good story.”'];
const RV_NEWS=['Bragging rights up for grabs','Town divided ahead of derby','“They don’t scare us,” say rivals','Derby fever: tickets gone in hours','Who rules the town?'];
function rvIntro(){const t=rvTeam(),me=Math.round(rvMine()),r=S.rivals;if(!t)return;const first=!r.intro0;r.intro=1;r.intro0=1;RV.mode='intro';save();
  const last=(r.hist||[]).filter(h=>h.name===t.n).slice(-1)[0];
  rvCard(`<div class="rvk"><em>Rival</em>Season ${S.season} · ${LVLN[lvl()]}</div><h1>Meet your rival</h1>
    <div class="rvvs">${rvCrest(t)}<b>${esc(t.n)}</b><i>· strength ${rvRate(t)} vs your ${me}</i></div>
    <div class="rvq">${por('s:praes',44,44)}<span>${esc(pick(RV_CH_INTRO))}<small>Chairman Ashcroft${last?` · last season: they ${last.above?'finished below us':'finished above us'}`:''}</small></span></div>
    <button class="rvgo" data-rv="x">Bring it on</button>`,t.c1,11000);
  if(first)S.log.unshift(`New rival this season: ${t.n}.`)}
function rvDerbyCard(){const t=rvTeam(),r=S.rivals;if(!t)return;r.dw=S.week;RV.mode='derby';const first=r.dt!==S.week;r.dt=S.week;save();
  if(first)toast(`Derby week! ${t.n} on Saturday.`);
  const h2=(r.h2h||[]).filter(x=>x.season===S.season),noH2=!h2.length;
  setTimeout(()=>{if(!rvIdle()){r.dw=0;return}rvCard(`<div class="rvk"><em>Derby</em>Week ${S.week} · Saturday${home()?' at home':' away'}</div><h1>Derby week</h1>
    <div class="rvvs">${rvCrest({c1:S.kit.c1,c2:S.kit.c2})}<b>${esc(CLUB)}</b><i>vs</i><b>${esc(t.n)}</b>${rvCrest(t)}</div>
    <div class="rvq">${por('s:praes',44,44)}<span>${esc(pick(RV_CH_DERBY))}<small>Chairman Ashcroft</small></span></div>
    <div class="rvnews"><small>Hotham Echo · back page</small>${esc(noH2?pick(RV_NEWS):`Revenge on the menu after ${h2[0].res==='w'?'our win':h2[0].res==='l'?'their win':'the draw'} in round one`)}</div>
    <button class="rvgo" data-rv="x">Let’s win it</button>`,'var(--acc)',12000)},first?900:0);
  if(first)S.log.unshift(`Derby week: ${CLUB} vs ${t.n} on Saturday. Bigger swings for fans and morale.`)}
function rvPoll(){if(!S||!S.club||!S.teams||S.teams.length<2)return;
  const el=document.getElementById('rvb');if(el&&el.classList.contains('on')&&(PAUSE||CINE||M)&&performance.now()-RV.shownAt>300){if(performance.now()-RV.shownAt<3500&&S.rivals){if(RV.mode==='intro')S.rivals.intro=0;if(RV.mode==='derby')S.rivals.dw=0}rvHide()}
  if(S.seasonRes)return;const r=S.rivals;if(!r||r.season!==S.season){if(md()>=1)rvPick();return}
  if(!rvIdle()){RV.idle=0;return}if(++RV.idle<3)return;
  if(!r.intro){RV.idle=0;return rvIntro()}
  if(S.day<5&&rvIsDerby()&&r.dw!==S.week&&!(el&&el.classList.contains('on'))){RV.idle=0;return rvDerbyCard()}}
setInterval(()=>{try{rvPoll()}catch(e){console.error(e)}},600);

/* League table */
{const _o=liga;liga=function(){const r=_o.apply(this,arguments);try{const t=rvTeam();if(t){card.querySelectorAll('table tr').forEach(tr=>{const td=tr.children[1];if(td&&td.textContent.trim()===t.n)td.insertAdjacentHTML('beforeend','<span class="rvtag">Rival</span>')});
  const h=(S.rivals.h2h||[]).filter(x=>x.season===S.season),w=h.filter(x=>x.res==='w').length,d=h.filter(x=>x.res==='d').length,l=h.filter(x=>x.res==='l').length,tb=table(),gap=tb.indexOf(S.teams[0])-tb.indexOf(t);
  const nx=card.querySelector('table+p.sub');const line=`<p class="sub rvline"><span class="rvtag" style="margin:0">Rival</span><span>${esc(t.n)} · ${gap<0?`we are ${-gap} place${gap<-1?'s':''} above`:gap>0?`they are ${gap} place${gap>1?'s':''} above`:'level'}${h.length?` · derbies ${w}-${d}-${l}`:''}</span></p>`;
  if(nx)nx.insertAdjacentHTML('afterend',line)}}catch(e){console.error(e)}return r}}

/* Press conference: a derby question */
{const _o=press;press=function(){const r=_o.apply(this,arguments);try{const t=rvTeam();if(t&&PCQ&&PCQ.length){const nx=rvNextOpp(),justPlayed=S.played&&opp()===t;let q=null;
  if(justPlayed){const h=(S.rivals.h2h||[]).slice(-1)[0];q=h&&h.res==='w'?{q:`You beat ${t.n}. How sweet is it?`,o:[['“The town is ours this week. Enjoy it, everyone.”',{fans:5,media:2,moral:2}],['“Three points. Same as any other game.”',{media:2,moral:1}],['“Their manager should buy me a drink now.”',{fans:6,media:-3,moral:2}]]}
      :h&&h.res==='l'?{q:`Losing the derby to ${t.n}. Can you look the fans in the eye?`,o:[['“I am sorry. It hurts us too.”',{fans:3,media:1}],['“It was one game. The season is long.”',{media:2,moral:-1}],['“The referee decided it.”',{fans:2,media:-4,moral:2}]]}
      :{q:`A draw in the derby. Happy with a point?`,o:[['“No. We wanted the win.”',{fans:3,moral:1}],['“A fair result.”',{media:2}]]}}
  else if(nx===t)q={q:`Next week it is the derby against ${t.n}. A message for their fans?`,o:[['“Enjoy the next few days. They will be your best.”',{fans:6,media:2,moral:2}],['“Every game is three points.”',{media:2,moral:1}],['“A fine club. Respect.”',{fans:-3,media:4}]]};
  if(q){PCQ[0]=q;pcStep(0)}}}catch(e){console.error(e)}return r}}

/* Match: fixtures elsewhere, computed up front and revealed minute by minute */
function rvMins(n){const a=[];for(let i=0;i<n;i++)a.push(1+Math.floor(Math.random()*90));return a.sort((x,y)=>x-y)}
function rvInit(){if(!M||M.rv)return;const o=M.opp,rest=S.teams.slice(1).filter(x=>x!==o),fx=[];
  for(let j=0;j<rest.length;j+=2){const x=rest[j],y=rest[j+1];if(!y)break;const gx=aiG(x,y),gy=aiG(y,x);fx.push({x,y,gx,gy,mx:rvMins(gx),my:rvMins(gy),seen:0,fl:0})}
  const base=S.teams.map(t=>({t,P:t.P,G:t.G,A:t.A}));M.rv={fx,base,pos0:rvOrder(base).findIndex(b=>b.t===S.teams[0])+1,derby:rvIsDerbyM(),open:!!rvS().liveOpen}}
const rvLive=(f,m)=>M.done?[f.gx,f.gy]:[f.mx.filter(v=>v<=m).length,f.my.filter(v=>v<=m).length];
const rvOrder=a=>a.slice().sort((a,b)=>b.P-a.P||(b.G-b.A)-(a.G-a.A)||b.G-a.G);
function rvTable(){const R0=M.rv,m=M.min;if(M.done)return rvOrder(S.teams.map(t=>({t,P:t.P,G:t.G,A:t.A})));
  const rows=R0.base.map(b=>Object.assign({},b)),get=t=>rows.find(r=>r.t===t),res=(a,b,ga,gb)=>{if(!m)return;const A=get(a),B=get(b);if(!A||!B)return;A.G+=ga;A.A+=gb;B.G+=gb;B.A+=ga;if(ga>gb)A.P+=3;else if(gb>ga)B.P+=3;else{A.P++;B.P++}};
  res(S.teams[0],M.opp,M.h,M.a);R0.fx.forEach(f=>{const [a,b]=rvLive(f,m);res(f.x,f.y,a,b)});return rvOrder(rows)}
function rvStripH(){const R0=M.rv,m=M.min,rt=rvTeam(),tb=rvTable(),pos=tb.findIndex(r=>r.t===S.teams[0])+1,dv=R0.pos0-pos,now=performance.now();
  const arrow=dv>0?`<span class="u">▲${dv}</span>`:dv<0?`<span class="d">▼${-dv}</span>`:'';
  const chips=R0.fx.map(f=>{const [a,b]=rvLive(f,m);return `<span class="rvch ${now<f.fl?'fl':''}">${esc(rvAb(f.x.n))}<b>${a}–${b}</b>${esc(rvAb(f.y.n))}</span>`}).join('');
  const fxs=R0.fx.map(f=>{const [a,b]=rvLive(f,m),isR=rt&&(f.x===rt||f.y===rt);return `<div class="rvf ${now<f.fl?'fl':''} ${isR?'rv':''}"><div><span>${esc(f.x.n)}${f.x===rt?'<span class="rvtag">R</span>':''}</span><b>${a}</b></div><div><span>${esc(f.y.n)}${f.y===rt?'<span class="rvtag">R</span>':''}</span><b>${b}</b></div></div>`}).join('');
  const i0=Math.max(0,Math.min(tb.length-5,pos-3)),win=tb.slice(i0,i0+5);
  const base=rvOrder(R0.base);
  const rows=win.map((r,k)=>{const p=i0+k+1,p0=base.findIndex(b=>b.t===r.t)+1,d=p0-p;return `<div class="${r.t===S.teams[0]?'me':''}"><em>${p}</em><i style="background:${r.t.c1}"></i><span>${esc(r.t.n)}${rt&&r.t===rt?'<span class="rvtag">Rival</span>':''}</span><em>${r.G-r.A>0?'+':''}${r.G-r.A}</em><b>${r.P}</b><em class="${d>0?'u':d<0?'d':''}">${d>0?'▲':d<0?'▼':''}</em></div>`}).join('');
  return `<button class="rvh" data-rv="live"><i class="rvdot"></i><span class="rvlab">${M.done?'Final':'Live'}</span><span class="rvpos">${ORD(pos)} ${arrow}</span><span class="rvsc">${chips}</span><span class="rvchev">▾</span></button>
    <div class="rvbody"><div class="rvfx">${fxs}</div><div class="rvt">${rows}</div></div>`}
function rvStrip(){const el=document.getElementById('rvlive');if(!el||!M||!M.rv)return;el.className=(M.rv.open?'open ':'')+(M.done?'done':'');el.innerHTML=rvStripH()}
function rvMatchDom(){if(!M)return;rvInit();const bar=document.querySelector('#match .sbar');if(!bar)return;
  if(M.rv.derby){bar.classList.add('rvderby');const sm=bar.querySelector('.sb-m');if(sm&&!sm.querySelector('.rvd'))sm.insertAdjacentHTML('afterbegin','<span class="rvd">Derby</span>')}
  if(!document.getElementById('rvlive'))bar.insertAdjacentHTML('beforeend','<div id="rvlive"></div>');rvStrip();
  if(M.done&&M.rvRes){const p=document.querySelector('#match .panel');if(p&&!p.querySelector('.rvres'))p.insertAdjacentHTML('afterbegin',M.rvRes)}}
{const _o=renderMatch;renderMatch=function(){const r=_o.apply(this,arguments);try{rvMatchDom()}catch(e){console.error(e)}return r}}
{const _o=updMatch;updMatch=function(){const r=_o.apply(this,arguments);try{rvStrip()}catch(e){console.error(e)}return r}}
{const _o=mstep;mstep=function(){if(M&&!M.rv)rvInit();const r=_o.apply(this,arguments);try{if(M&&M.rv){const rt=rvTeam();M.rv.fx.forEach(f=>{const [a,b]=[f.mx.filter(v=>v<=M.min).length,f.my.filter(v=>v<=M.min).length],n=a+b;
    if(n>f.seen&&M.min<=90){const sc=f.mx.includes(M.min)&&a>(f.la||0)?f.x:f.y;f.seen=n;f.la=a;f.fl=performance.now()+2600;
      mlog(`Elsewhere: ${sc.n} score${sc===rt?' (our rival!)':''}. ${f.x.n} ${a}–${b} ${f.y.n}.`,sc===rt?2:0)}})}}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(!b)return;const k=b.dataset.rv;
  if(k==='x'){e.stopPropagation();rvHide()}
  else if(k==='live'&&M&&M.rv){e.stopPropagation();M.rv.open=!M.rv.open;rvS().liveOpen=M.rv.open;rvStrip()}},true);

/* Result: real table matches the live scores; derby stakes */
{const _o=finishMatch;finishMatch=function(){if(M&&!M.rv)rvInit();const R0=M&&M.rv,derby=R0&&R0.derby;
  const snap=R0?R0.fx.flatMap(f=>[f.x,f.y]).map(t=>({t,Sp:t.Sp,G:t.G,A:t.A,P:t.P,F:t.F.length})):null;
  const r=_o.apply(this,arguments);
  try{if(snap){snap.forEach(s=>{s.t.Sp=s.Sp;s.t.G=s.G;s.t.A=s.A;s.t.P=s.P;s.t.F.length=s.F});
      R0.fx.forEach(f=>{const x=f.x,y=f.y,gx=f.gx,gy=f.gy;x.Sp++;y.Sp++;x.G+=gx;x.A+=gy;y.G+=gy;y.A+=gx;if(gx>gy){x.P+=3;x.F.push('S');y.F.push('N')}else if(gy>gx){y.P+=3;y.F.push('S');x.F.push('N')}else{x.P++;y.P++;x.F.push('U');y.F.push('U')}})}
    if(derby){const h=M.h,a=M.a,res=h>a?'w':h<a?'l':'d',rv=rvS(),add=(k,v)=>S[k]=clamp(S[k]+v,0,100);
      const fx=res==='w'?{fans:7,moral:8,media:3}:res==='l'?{fans:-6,moral:-7,media:-2}:{fans:1,moral:0,media:0};Object.keys(fx).forEach(k=>add(k,fx[k]));
      (rv.h2h=rv.h2h||[]).push({season:S.season,week:S.week,res,h,a});
      const sc=home()?`${h}:${a}`:`${a}:${h}`;
      M.rvRes=`<div class="rvres"><b>${res==='w'?'Derby won!':res==='l'?'Derby lost':'Derby draw'}</b><small>${res==='w'?`The town is ours. Extra fans +${fx.fans} · morale +${fx.moral} · press +${fx.media}`:res==='l'?`It stings. Extra fans ${fx.fans} · morale ${fx.moral} · press ${fx.media}`:'Honours even. Nobody sleeps well tonight.'}</small></div>`;
      S.log.unshift(res==='w'?`Derby won ${sc} against ${M.opp.n}! The town is ours.`:res==='l'?`Derby lost ${sc} to ${M.opp.n}. The fans are hurting.`:`Derby draw ${sc} with ${M.opp.n}.`)}
    save()}catch(e){console.error(e)}return r}}

/* Season end: above or below the rival */
{const _o=seasonEnd;seasonEnd=function(){const r=_o.apply(this,arguments);try{const R0=S.seasonRes,rv=S.rivals;if(!R0||!rv||rv.season!==R0.season)return r;
  const ri=R0.t.indexOf(rv.name);if(ri<0)return r;const rp=ri+1,above=R0.pos<rp;
  card.querySelectorAll('div').forEach(d=>{if(d.children.length===1&&d.firstElementChild.tagName==='SPAN'&&d.textContent.trim()===String(rp)+rv.name)d.insertAdjacentHTML('beforeend','<span class="rvtag">Rival</span>')});
  if(rv.story!==R0.season){rv.story=R0.season;rv.above=above;(rv.hist=rv.hist||[]).push({season:R0.season,name:rv.name,above,pos:R0.pos,rp});
    if(above){S.fans=clamp(S.fans+4,0,100);S.moral=clamp(S.moral+4,0,100)}else{S.media=clamp(S.media-2,0,100)}
    S.log.unshift(above?`We finished above ${rv.name} (${ORD(R0.pos)} vs ${ORD(rp)}).`:`${rv.name} finished above us (${ORD(rp)} vs ${ORD(R0.pos)}).`);save()}
  const gap=Math.abs(rp-R0.pos);
  const html=above?`<div class="rvstory win"><b>The town is ours</b><small>${ORD(R0.pos)} for us, ${ORD(rp)} for ${esc(rv.name)}. ${gap>=4?'Not even close.':'Bragging rights for a whole summer.'} Fans +4 · morale +4.</small></div>`
    :`<div class="rvstory lose"><small>HOTHAM ECHO · SPORT · SEASON ${R0.season}</small><b>${esc(pick([`${rv.name} rule the town`,`Look up, ${CLUB}: ${rv.name} are ${gap} place${gap>1?'s':''} above you`,`Second best in your own town`,`${rv.name} fans throw a party at our expense`]))}</b><p>Our rivals finished ${ORD(rp)}. We finished ${ORD(R0.pos)}. Expect chants about it all summer.</p></div>`;
  const say=card.querySelector('.say');if(say&&!card.querySelector('.rvstory'))say.insertAdjacentHTML('afterend',html)}catch(e){console.error(e)}return r}}
