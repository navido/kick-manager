
/* Club menu: full screen, the clubhouse turns slowly behind a progressive blur */
const CBX={on:false,prev:null,raf:0};
(function(){const css=`
#cbx{position:absolute;inset:0;z-index:57;display:none;color:#fff;font-family:Barlow,system-ui,sans-serif}
#cbx.on{display:block;animation:tin .35s}#cbx.out{animation:tout .3s forwards}
#cbx .hb{position:absolute;inset:0;pointer-events:none}
#cbx .h1{backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(transparent 14%,#000 26%);mask-image:linear-gradient(transparent 14%,#000 26%)}
#cbx .h2{backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);-webkit-mask-image:linear-gradient(transparent 20%,#000 40%);mask-image:linear-gradient(transparent 20%,#000 40%)}
#cbx .h3{background:linear-gradient(rgba(11,13,12,0) 16%,rgba(11,13,12,.55) 34%,rgba(11,13,12,.86) 60%)}
#cbx .cs{position:absolute;inset:0;overflow-y:auto;-webkit-mask-image:linear-gradient(transparent 7%,#000 15%);mask-image:linear-gradient(transparent 7%,#000 15%);padding:calc(env(safe-area-inset-top) + 23vh) 16px 34px;scrollbar-width:none}
#cbx .cs::-webkit-scrollbar{display:none}
#cbx .top{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;z-index:2}
#cbx .lbl{font:800 13px 'Barlow Condensed',Barlow;letter-spacing:.18em;text-transform:uppercase;background:rgba(0,0,0,.35);padding:6px 10px;border-radius:99px;backdrop-filter:blur(8px)}
#cbx .x{width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.4);color:#fff;font-size:18px;backdrop-filter:blur(8px)}
#cbx .ani{opacity:0;transform:translateY(18px);animation:cbin .55s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes cbin{to{opacity:1;transform:none}}
#cbx .hero{display:flex;gap:14px;align-items:center;margin-bottom:16px}
#cbx .crest{position:relative;flex:none;width:86px;height:86px;min-width:86px;overflow:visible;border:0;padding:0;background:none;clip-path:none}
#cbx .crest canvas{position:static;display:block;inset:auto;width:86px;height:86px;background:none;filter:drop-shadow(0 8px 16px rgba(0,0,0,.45)) drop-shadow(0 0 1px rgba(255,255,255,.25))}
#cbx .crest i{position:absolute;right:-4px;bottom:-4px;width:26px;height:26px;border-radius:50%;background:#fff;color:#111;font:700 13px/26px Barlow;font-style:normal;text-align:center}
#cbx h1{font:800 34px/1 'Barlow Condensed',Barlow;margin:0 0 4px;letter-spacing:-.01em}
#cbx .sub{color:rgba(255,255,255,.62);font-size:13px;margin:0 0 8px}
#cbx .chips{display:flex;gap:6px;flex-wrap:wrap}
#cbx .chip{font:700 11px Barlow;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.1)}
#cbx .chip.c{background:var(--cc1);color:var(--cc2)}
#cbx .cbc{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:14px;margin-bottom:10px;width:100%;text-align:left;color:#fff;display:block;font:inherit}
#cbx button.cbc:active,#cbx .hub:active{transform:scale(.97)}
#cbx .pulse{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
#cbx .ring{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:12px 6px 10px;text-align:center;color:#fff;font:inherit}
#cbx .ring svg{width:62px;height:62px;display:block;margin:0 auto 4px}
#cbx .ring circle.v{transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1) .25s}
#cbx .ring b{font:800 12px Barlow;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.7)}
#cbx .k{font:700 11px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
#cbx .big{font:800 30px/1.05 'Barlow Condensed',Barlow;margin:3px 0 2px}
#cbx .cbr{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
#cbx .net{font:800 15px Barlow}
#cbx .bar{display:flex;height:9px;border-radius:5px;overflow:hidden;margin:10px 0 6px;background:rgba(255,255,255,.08)}
#cbx .bar span{height:100%}
#cbx .leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:rgba(255,255,255,.6)}
#cbx .leg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;vertical-align:0}
#cbx .form{display:flex;gap:5px;margin-top:8px}
#cbx .form span{width:26px;height:26px;border-radius:8px;font:800 12px/26px Barlow;text-align:center}
#cbx .hubg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:2px}
#cbx .hub{position:relative;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:13px 13px 12px;text-align:left;color:#fff;min-height:112px;display:flex;flex-direction:column;justify-content:flex-end;font:inherit;overflow:hidden;transition:transform .15s}
#cbx .hub.w{grid-column:span 2;min-height:96px}
#cbx .hub small{position:absolute;top:12px;left:13px;font:700 11px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
#cbx .hub b{font:800 26px/1.05 'Barlow Condensed',Barlow;display:block}
#cbx .hub span{font-size:12px;color:rgba(255,255,255,.6)}
#cbx .hub .ic{position:absolute;top:10px;right:11px;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.1);display:grid;place-items:center}
#cbx .hub .ic svg{width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#cbx .hub canvas{position:absolute;right:6px;bottom:6px;width:92px;height:69px}
#cbx .hub .pb{height:5px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:7px;overflow:hidden}
#cbx .hub .pb i{display:block;height:100%;background:#fff;border-radius:3px}
#cbx .hub.trhub{grid-column:span 2;background:linear-gradient(120deg,rgba(233,181,32,.28),rgba(255,255,255,.05));border-color:rgba(233,181,32,.35)}
#cbx .hub.hot b{color:var(--warn)}

.sheet.cbfull{z-index:59;background:rgba(9,11,11,.74);backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);animation:tin .25s}
.sheet.cbfull .sb{display:none}
.sheet.cbfull .card,.sheet.cbfull.scene .card,.sheet.cbfull .card.full{position:absolute;inset:0;max-height:none;height:100%;border-radius:0;background:transparent;border:0;backdrop-filter:none;-webkit-backdrop-filter:none;padding:calc(env(safe-area-inset-top) + 66px) 16px 34px;overflow-y:auto;animation:cbsl .4s cubic-bezier(.2,.8,.2,1)}
.sheet.cbfull .grab{display:none}
.sheet.cbfull .card,.sheet.cbfull.scene .card{-webkit-mask-image:linear-gradient(transparent calc(env(safe-area-inset-top) + 50px),#000 calc(env(safe-area-inset-top) + 74px));mask-image:linear-gradient(transparent calc(env(safe-area-inset-top) + 50px),#000 calc(env(safe-area-inset-top) + 74px))}
.sheet.cbfull.out{animation:tout .26s forwards}.sheet.cbfull.out .card{animation:cbslo .26s forwards}
.sheet.cbfull .card h2:first-of-type{font:800 34px/1.05 'Barlow Condensed',Barlow;margin:0 0 6px}
.sheet.cbfull .cbbar{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:12px;right:12px;display:flex;align-items:center;gap:10px;z-index:3}
.sheet.cbfull .cbbar button{display:flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 10px;border-radius:99px;border:0;background:rgba(255,255,255,.1);color:#fff;font:800 14px Barlow}
.sheet.cbfull .cbbar span{font:700 11px Barlow;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5)}
.cbbar{display:none}.sheet.cbfull .cbbar{display:flex}
@keyframes cbsl{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
@keyframes cbslo{to{opacity:0;transform:translateX(40px)}}
#cbx.noani .ani{animation:none;opacity:1;transform:none}
#cbx .back{display:block;width:100%;margin-top:14px;padding:15px;border-radius:16px;border:0;background:#fff;color:#111;font:800 15px Barlow}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
const CBI={staff:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',tm:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',kit:'<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>',spons:'<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',mkt:'<path d="M3 11v3l13 5V6L3 11zM16 8a4 4 0 0 1 0 8"/>',press:'<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',build:'<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/>',liga:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',fans:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'};
const cbIc=k=>`<i class="ic"><svg viewBox="0 0 24 24">${CBI[k]||''}</svg></i>`;
function cbRing(v,lbl,col,i){const r=26,c=2*Math.PI*r;return `<button class="ring ani" style="animation-delay:${.12+i*.05}s" data-hub="${lbl==='Media'?'press':'fans'}"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle class="v" cx="31" cy="31" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" transform="rotate(-90 31 31)" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-off="${(c*(1-clamp(v,0,100)/100)).toFixed(1)}"/><text x="31" y="36" text-anchor="middle" fill="#fff" style="font:800 16px 'Barlow Condensed',Barlow">${Math.round(v)}</text></svg><b>${lbl}</b></button>`}
function cbOrd(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function cbHtml(){const tb=table(),pos=tb.findIndex(t=>t.n===CLUB)+1,me=S.teams[0],net=weekFinance(),F=S.fin||{inc:{},cost:{}};
  const inc=Object.entries(F.inc).filter(([,v])=>v>0),cost=Object.entries(F.cost).filter(([,v])=>v<0),tot=inc.reduce((a,[,v])=>a+v,0)+cost.reduce((a,[,v])=>a-v,0)||1;
  const gcol=['#21d07a','#5fe0a0','#9df0c4','#c9f7de'],rcol=['#ff4b3e','#ff8a7e'];
  const bar=inc.map(([k,v],i)=>`<span style="width:${v/tot*100}%;background:${gcol[i%4]}"></span>`).join('')+cost.map(([k,v],i)=>`<span style="width:${-v/tot*100}%;background:${rcol[i%2]}"></span>`).join('');
  const leg=inc.map(([k],i)=>`<span><i style="background:${gcol[i%4]}"></i>${esc(k)}</span>`).join('')+cost.map(([k],i)=>`<span><i style="background:${rcol[i%2]}"></i>${esc(k)}</span>`).join('');
  const fm=(me.F||[]).slice(-5),fcol={S:['#21d07a','#062'],U:['#8e9792','#111'],N:['#ff4b3e','#300']},fl={S:'W',U:'D',N:'L'};
  const built=Object.values(S.up).reduce((a,b)=>a+b,0),maxB=Object.values(UP).reduce((a,u)=>a+u.lv.length,0),bids=S.tm&&S.tm.bids?S.tm.bids.length:0;
  const rival=S.rivals&&S.rivals.name?`<span class="chip" style="background:rgba(255,75,62,.22);color:#ffb3ad">Rival · ${esc(S.rivals.name)}</span>`:'';
  let d=0;const A=()=>`class="ani" style="animation-delay:${(d+=.05).toFixed(2)}s"`,Ah=(c)=>`class="hub ani${c?' '+c:''}" style="animation-delay:${(d+=.04).toFixed(2)}s"`;
  return `<div class="hb h1"></div><div class="hb h2"></div><div class="hb h3"></div>
  <div class="top"><span class="lbl">Club</span><button class="x" data-cb="close" aria-label="Close">✕</button></div>
  <div class="cs" style="--cc1:${CC[1]};--cc2:${CC[0]}">
   <div class="hero ani"><button class="crest" data-crestedit="1"><canvas id="cbCrest" width="172" height="172"></canvas><i>✎</i></button>
    <div><h1>${esc(CLUB)}</h1><p class="sub">${esc(S.club.nick||'')} · ${esc(S.club.stadium||'')}</p><div class="chips"><span class="chip c">${LVLN[lvl()]}</span><span class="chip">${cbOrd(pos)} place</span><span class="chip">Season ${S.season||1}</span>${rival}</div></div></div>
   <div class="pulse">${cbRing(S.fans,'Fans','#5fd0ff',0)}${cbRing(S.moral,'Morale','#21d07a',1)}${cbRing(S.media,'Media','#c58bff',2)}</div>
   <button class="cbc" data-hub="fin" ${A()}><div class="cbr"><div><div class="k">Club balance</div><div class="big">${fmt(S.money)}</div></div><div class="net" style="color:${net>=0?'var(--ok)':'var(--acc)'}">${net>=0?'+':''}${fmt(net)}<span style="font-weight:600;color:rgba(255,255,255,.5);font-size:12px"> / week</span></div></div>
    <div class="bar">${bar}</div><div class="leg">${leg}</div></button>
   <button class="cbc" data-hub="liga" ${A()}><div class="cbr"><div><div class="k">League · ${me.P||0} pts from ${me.Sp||0}</div><div class="big">${cbOrd(pos)} of ${tb.length}</div></div><div class="form">${fm.length?fm.map(r=>`<span style="background:${fcol[r][0]};color:${fcol[r][1]}">${fl[r]}</span>`).join(''):'<span style="width:auto;padding:0 8px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.6)">No games yet</span>'}</div></div>${S.last?`<div class="sub" style="margin:8px 0 0">Last: ${esc(S.last)}</div>`:''}</button>
   <div class="hubg">
    <button ${Ah('w'+(bids?' hot':''))} data-hub="tm">${cbIc('tm')}<small>Transfers</small><b>${bids?bids+' offer'+(bids>1?'s':'')+' waiting':'Transfer market'}</b><span>Agents, talks and rumours</span></button>
    ${(()=>{const c=shCount();return `<button ${Ah('w')} data-hub="staff">${cbIc('staff')}<small>Staff</small><b>${c.n} of ${c.all} roles filled</b><span>${c.open?c.open+' open position'+(c.open>1?'s':'')+' to fill':'Full backroom team'}</span></button>`})()}
    <button ${Ah()} data-hub="spons">${cbIc('spons')}<small>Sponsors</small><b>${fmt(weeklySponsor())}</b><span>per week</span></button>
    <button ${Ah()} data-hub="kit"><small>Kit</small><canvas id="cbKit" width="200" height="150"></canvas><b style="position:relative">${kitScore()}</b><span style="position:relative">design score</span></button>
    <button ${Ah()} data-hub="mkt">${cbIc('mkt')}<small>Marketing</small><b>${S.camp.length}</b><span>campaign${S.camp.length===1?'':'s'} active</span></button>
    <button ${Ah()} data-hub="press">${cbIc('press')}<small>Press</small><b>${S.media}</b><span>media image</span></button>
    <button ${Ah('w')} data-ar="open">${cbIc('build')}<small>Building style</small><b>${ARN[arStyle()]}</b><span>${S.archN?'Change the look of every building':'First change is free'}</span></button>
    <button ${Ah('w')} data-hub="ausbau">${cbIc('build')}<small>Build</small><b>${built} of ${maxB} levels</b><span>Open the upgrade tree</span><div class="pb"><i style="width:${built/maxB*100}%"></i></div></button>
   </div>
   <button class="back ani" style="animation-delay:${(d+=.05).toFixed(2)}s" data-cb="close">Back to the grounds</button>
  </div>`}
function clubHub(){if(sheet.classList.contains('on')){closeSheet().then(clubHub);return}let el=$('#cbx');if(!el){el=document.createElement('div');el.id='cbx';sheet.parentNode.insertBefore(el,sheet)}
  el.innerHTML=cbHtml();if(!CBX.on){CBX.on=true;hideCtx();PAUSE=true;CBX.prev={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom,focus:CAM.focus};camTween(sceneAt(-50,-16,{el:.62,zoom:.5,frac:.12}),1100);el.classList.add('on');$('#app').classList.add('howon');
    let last=0;const t0=performance.now();const spin=t=>{if(!CBX.on)return;if(t-t0>1200&&last)CAM.yaw+=(t-last)/1000*.045;last=t;CBX.raf=requestAnimationFrame(spin)};CBX.raf=requestAnimationFrame(spin)}
  el.classList.remove('noani');cbDraw();
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.querySelectorAll('circle.v').forEach(c=>c.style.strokeDashoffset=c.dataset.off)))}
function cbClose(restore){const el=$('#cbx');if(!CBX.on)return;CBX.on=false;cancelAnimationFrame(CBX.raf);el.classList.add('out');setTimeout(()=>{if(!CBX.on){el.classList.remove('on','out');el.innerHTML=''}},320);$('#app').classList.remove('howon');
  const p=CBX.prev;PAUSE=false;if(!p)return;if(restore){CAM.focus=p.focus||null;camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800)}else{CAM.tok=(CAM.tok||0)+1;CAM.yaw=p.yaw;CAM.el=p.el;CAM.zoom=p.zoom;CAM.focus=p.focus||null}save()}
window.addEventListener('click',e=>{const bk=e.target.closest('[data-cbback]');if(bk&&(CBX.on||PAGE.on)){e.preventDefault();e.stopPropagation();closeSheet();return}if(!CBX.on)return;
  const b=e.target.closest('#cbx [data-cb],#cbx [data-hub],#cbx [data-tr],#sheet [data-hub],#sheet [data-tr]');if(!b)return;
  if(b.dataset.cb){e.preventDefault();e.stopPropagation();cbClose(true);return}
  if(b.dataset.tr||b.dataset.hub==='tm'||b.dataset.hub==='ausbau'){if(sheet.classList.contains('on')){sheet.classList.remove('on','out','scene','cbfull');PAUSE=false}cbClose(false)}},true);
function cbDraw(){const c=$('#cbCrest');if(c)drawCrest(c.getContext('2d'),86,88,150,CC[0],CC[1]);
  const km=$('#cbKit');if(km&&!$('#kitcv')){KDRAFT=Object.assign({},S.kit);const tmp=document.createElement('canvas');tmp.id='kitcv';tmp.width=440;tmp.height=400;tmp.style.display='none';document.body.appendChild(tmp);try{drawKitPreview();km.getContext('2d').drawImage(tmp,0,0,440,400,30,0,165,150)}catch(e){}tmp.remove();KDRAFT=null}}
function cbRefresh(){const el=$('#cbx');if(!CBX.on||!el)return;const y=(el.querySelector('.cs')||{}).scrollTop||0;el.classList.add('noani');el.innerHTML=cbHtml();cbDraw();const cs=el.querySelector('.cs');if(cs)cs.scrollTop=y;
  el.querySelectorAll('circle.v').forEach(c=>{c.style.transition='none';c.style.strokeDashoffset=c.dataset.off});PAUSE=true;hideCtx()}
/* Full-screen page for building menus: openPage(html,{back:'Grounds',scene}) */
const PAGE={on:false,back:''};
function openPage(html,o){o=o||{};PAGE.on=true;PAGE.back=o.back||'Back';return openSheet(html,o)}
{const _o=openSheet;openSheet=function(html,o){const r=_o.apply(this,arguments);const full=CBX.on||PAGE.on;sheet.classList.toggle('cbfull',full);let bar=sheet.querySelector('.cbbar');
   if(full){if(!bar){bar=document.createElement('div');bar.className='cbbar';sheet.appendChild(bar)}bar.innerHTML=`<button data-cbback="1"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>${CBX.on?'Club':esc(PAGE.back)}</button><span>${esc(CLUB)}</span>`;
     card.querySelectorAll('[data-close]').forEach(b=>{if(/^\s*Close\s*$/.test(b.textContent))b.textContent=CBX.on?'Back to club':'Back'})}return r}}
{const _c=closeSheet;closeSheet=function(){const p=_c.apply(this,arguments);return p.then(v=>{if(!sheet.classList.contains('on')){sheet.classList.remove('cbfull');PAGE.on=false}if(CBX.on&&!sheet.classList.contains('on'))cbRefresh();return v})}}
