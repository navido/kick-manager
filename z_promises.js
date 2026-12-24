/* ===== Promises that matter: role promises, playing time, unrest ===== */
const PMR={star:{n:'Key player',need:.85,run:2,low:.7,min:4},start:{n:'Starter',need:.6,run:3,low:.5,min:5},rot:{n:'Rotation',need:.4,run:5,low:.3,min:6},squad:{n:'Squad player',need:0}};
const PMX={on:false,id:0,view:'ask',res:null,prev:null};
document.head.insertAdjacentHTML('beforeend',`<style>
#pmx{position:absolute;inset:0;z-index:59;display:none;color:#fff}#pmx.on{display:block;animation:tin .35s}#pmx.out{animation:tout .3s forwards}
#pmx .hb{position:absolute;inset:0;pointer-events:none}
#pmx .h1{backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(transparent 0,#000 30%);mask-image:linear-gradient(transparent 0,#000 30%)}
#pmx .h2{backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);-webkit-mask-image:linear-gradient(transparent 22%,#000 48%);mask-image:linear-gradient(transparent 22%,#000 48%)}
#pmx .tint{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(6,9,12,0) 0,rgba(6,9,12,.45) 26%,rgba(6,9,12,.88) 52%,rgba(6,9,12,.94))}
#pmx .pw{position:relative;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;justify-content:flex-end;padding:0 20px calc(18px + env(safe-area-inset-bottom,0px))}
.pmtag{display:inline-block;font:800 12px Barlow;letter-spacing:1.5px;text-transform:uppercase;padding:5px 10px;border-radius:99px;background:var(--acc);color:#fff}.pmtag.ok{background:var(--ok);color:#06140c}.pmtag.warn{background:var(--warn);color:#1a1200}
.pmhero{display:flex;gap:14px;align-items:center;margin:10px 0 4px}.pmhero canvas{border-radius:20px!important;flex:none}.pmhero h1{margin:0;font:800 34px/1 'Barlow Condensed'}.pmhero p{margin:4px 0 0;color:rgba(255,255,255,.7);font:600 14px Barlow}
.pmstat{display:grid;grid-template-columns:1.3fr 1fr;gap:8px;margin:10px 0 0}.pmstat>div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.08)}.pmstat small{display:block;font:700 11px Barlow;color:rgba(255,255,255,.55);text-transform:uppercase;letter-spacing:.5px}.pmstat b{font:800 22px/1.1 'Barlow Condensed'}
.pmdots{display:flex;gap:4px;margin-top:6px}.pmdots i{width:14px;height:6px;border-radius:3px;background:rgba(255,255,255,.18)}.pmdots i.s{background:var(--ok)}.pmdots i.b{background:var(--acc)}
.pmans{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.pmans button{display:flex;gap:12px;align-items:center;width:100%;min-height:64px;padding:10px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#fff;text-align:left}.pmans button:active{background:rgba(255,255,255,.14)}
.pmans button span{flex:1}.pmans b{display:block;font:700 17px Barlow}.pmans small{display:block;font:600 13px/1.3 Barlow;color:rgba(255,255,255,.62);margin-top:2px}
.pmans em{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 14px Barlow;font-style:normal;background:rgba(255,255,255,.14)}
.pmfx{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 14px}.pmfx span{padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.08);font:700 14px Barlow}.pmfx .up{color:var(--ok)}.pmfx .dn{color:var(--acc)}.pmfx .wn{color:var(--warn)}
.pmb{display:flex;align-items:center;gap:10px;padding:10px 12px;margin:4px 0 10px;border-radius:12px;background:var(--pan2);font-size:14px}.pmb i{flex:none;width:10px;height:10px;border-radius:50%}.pmb span{flex:1}.pmb small{display:block;color:var(--mut,#8a93a6);font-size:12px}
</style>`);
function pmS(){if(!S.promises)S.promises={p:{},q:[]};if(!S.promises.q)S.promises.q=[];return S.promises}
function pmT(id){const P=pmS().p;return P[id]||(P[id]={h:[],run:0,cool:0,hard:0,sad:0})}
function pmRole(p){return p&&p.role&&PMR[p.role]?p.role:null}
function pmInfo(p){const r=pmRole(p),t=pmT(p.id),n=t.h.length,st=t.h.reduce((a,b)=>a+b,0),R0=r?PMR[r]:null;
  let state='none';if(R0&&R0.need){const rate=n?st/n:1;state=t.sad?'broken':t.hard?'hard':(t.run>=R0.run-1||(n>=3&&rate<R0.need))?'risk':'ok'}
  return {r,R:R0,t,n,st,state,txt:R0?`Promised: ${R0.n}${R0.need?` · started ${st} of ${n}`:''}`:''}}
/* count after each match */
function pmCount(xiIds){pmS();const xi=new Set(xiIds||[]);const out=[];
  S.players.forEach(p=>{const r=pmRole(p);if(!r)return;const t=pmT(p.id),R0=PMR[r];if(p.inj&&!xi.has(p.id))return;
    const started=xi.has(p.id);t.h.push(started?1:0);if(t.h.length>8)t.h.shift();
    if(started){t.run=0;if(R0.need)p.heart=clamp(p.heart+.2,0,10);if(t.hard){t.hard=0;p.heart=clamp(p.heart+1,0,10);S.log.unshift(`Promise kept: ${p.name} started as promised.`);toast(`Promise kept: ${p.name} ♥`)}
      if(t.sad&&(p.heart>=5||t.h.slice(-2).join('')==='11')){t.sad=0;S.log.unshift(`${p.name} is happy again.`)}if(t.cool)t.cool--;return}
    t.run++;if(t.cool)t.cool--;if(!R0.need||p.listed)return;
    if(t.hard){t.hard=0;t.cool=3;p.heart=clamp(p.heart-2.5,0,10);t.sad=1;out.push({id:p.id,k:'leave'});return}
    const n=t.h.length,rate=t.h.reduce((a,b)=>a+b,0)/n;
    if(!t.cool&&(t.run>=R0.run||(n>=R0.min&&rate<R0.low))){t.cool=3;t.run=0;p.heart=clamp(p.heart-1.5,0,10);t.sad=1;out.push({id:p.id,k:'role'})}});
  out.forEach(o=>{const p=findP(o.id);if(!pmS().q.some(x=>x.id===o.id))pmS().q.push(o);pmNews(o.k==='leave'?`${p.name} wants out of ${CLUB} after a broken promise.`:`Unrest at ${CLUB}: ${p.name} unhappy with his role.`);S.log.unshift(`${p.name} is unhappy with his playing time.`)});
  const sad=S.players.filter(p=>pmT(p.id).sad&&pmRole(p)).length;if(sad>=2){const d=Math.min(6,sad*2);S.moral=clamp(S.moral-d,0,100);S.log.unshift(`Dressing room unrest: morale −${d}.`)}
  return out}
function pmNews(t){try{if(typeof tmEnsure==='function')tmEnsure();if(typeof tmNews==='function'&&S.tm)tmNews(t,'rumour')}catch(e){}}
{const _f=finishMatch;finishMatch=function(){const ids=(M&&M.xi?M.xi.map(s=>s.p&&s.p.id):S.lineup)||[];const r=_f.apply(this,arguments);try{pmCount(ids);save()}catch(e){console.warn(e)}return r}}
/* deliver complaints when the grounds are idle */
function pmIdle(){return !M&&!PAUSE&&!CINE&&!(typeof TR!=='undefined'&&TR.on)&&!PENDEV&&!PMX.on&&!(typeof TMX!=='undefined'&&TMX.on)&&!sheet.classList.contains('on')}
setInterval(()=>{try{if(!S||!S.promises||!S.promises.q.length||!pmIdle())return;const o=S.promises.q[0],p=findP(o.id);if(!p){S.promises.q.shift();return}
  const e=T.pl[p.id];S.promises.q.shift();deliverEvent(e,()=>pmOpen(p.id,o.k))}catch(e){}},1200);
/* overlay */
function pmOpen(id,k){const p=findP(id);if(!p)return;let el=$('#pmx');if(!el){el=document.createElement('div');el.id='pmx';$('#app').appendChild(el)}
  if(!PMX.on){PMX.on=true;hideCtx();PAUSE=true;PMX.prev={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom};const e=T.pl[id];if(e)camTween(sceneAt(e.x,e.z,{el:.8,zoom:.2,frac:.17}),1000);el.classList.add('on');$('#app').classList.add('howon')}
  PMX.id=id;PMX.k=k||'role';PMX.view='ask';PMX.res=null;pmRender()}
function pmClose(){const el=$('#pmx');if(!PMX.on)return;PMX.on=false;el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},320);$('#app').classList.remove('howon');const p=PMX.prev;CAM.focus=null;if(p)camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800);PAUSE=false;save();if(typeof hud==='function')hud()}
const PMQ={star:['Gaffer, you signed me as a key player. I am sitting on the bench.','I did not come here to watch. You promised me the shirt.'],start:['You told me I would be a starter. Three matches on the bench now.','I was promised a starting place. What is going on?'],rot:['You said I would get my chance. I am still waiting.','Rotation, you said. I have not seen the pitch in weeks.']};
function pmRender(){const el=$('#pmx');if(!el)return;const p=findP(PMX.id);if(!p){pmClose();return}const I=pmInfo(p),leave=PMX.k==='leave';
  const dots=I.t.h.map(x=>`<i class="${x?'s':'b'}"></i>`).join('');
  const hero=`<div class="pmhero">${por(p.id,84,84)}<div><h1>${esc(p.name)}</h1><p>${p.pos} · ${p.age} yrs · OVR ${ovr(p)} · ${fmt(p.sal||0)}/wk</p><div>${hearts(p.heart)}</div></div></div>
    <div class="pmstat"><div><small>Promised role</small><b>${I.R?I.R.n:'None'}</b></div><div><small>Started</small><b>${I.st} of ${I.n}</b><div class="pmdots">${dots}</div></div></div>`;
  let body='';
  if(PMX.view==='ask'){const q=leave?'You gave me your word. Then you benched me again. I want to leave.':pick(PMQ[I.r]||PMQ.start);
    body=`<span class="pmtag">${leave?'Wants to leave':'Unhappy player'}</span>${hero}<div class="tmsay"><span class="tmav">${esc(p.name.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><div><small>${esc(p.name)}</small><p>“${esc(q)}”</p></div></div>
    <div class="pmans">${leave?`<button data-pm="ok:leave"><em>1</em><span><b>“Okay. You can go.”</b><small>He goes on the transfer list. No more unrest.</small></span></button>
      <button data-pm="ok:beg"><em>2</em><span><b>“Give me one more week.”</b><small>Half the time he stays and you owe him a start. Else he leaves anyway. ♥ −1</small></span></button>`
      :`<button data-pm="ok:start"><em>1</em><span><b>“You start on Saturday.”</b><small>♥ +1.5 now. Hard promise: bench him again and he asks to leave.</small></span></button>
      <button data-pm="ok:earn"><em>2</em><span><b>“Earn it in training.”</b><small>♥ −0.5. Small chance he accepts it. He trains with double XP.</small></span></button>
      <button data-pm="ok:leave"><em>3</em><span><b>“You can leave if you want.”</b><small>He goes on the transfer list. Clubs can bid for him.</small></span></button>`}</div>`}
  else{const r=PMX.res;body=`<span class="pmtag ${r.tag}">${r.title}</span>${hero}<div class="tmsay"><span class="tmav">${esc(p.name.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><div><small>${esc(p.name)}</small><p>“${esc(r.say)}”</p></div></div>
    <div class="pmfx">${r.fx.map(f=>`<span class="${f[1]}">${f[0]}</span>`).join('')}</div><button class="tmcta" data-pm="done">Back to the grounds</button>`}
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="tint"></div><div class="pw">${body}</div>`;
  el.querySelectorAll('canvas[data-por]').forEach(c=>{const q=findP(+c.dataset.por);if(q)putCanvas(c,portrait(q,+c.dataset.w||64,+c.dataset.h||64))})}
function pmList(p){p.listed=true;pmT(p.id).sad=0;pmNews(`${p.name} made available by ${CLUB} after a row over playing time.`);S.log.unshift(`${p.name} is on the transfer list.`)}
function pmAnswer(a){const p=findP(PMX.id);if(!p)return;const t=pmT(p.id),h0=p.heart;let r;
  if(a==='start'){t.hard=1;p.heart=clamp(p.heart+1.5,0,10);r={tag:'warn',title:'Promise made',say:'Saturday then. I will hold you to it.',fx:[['♥ +1.5','up'],['Must start next match','wn'],['If benched: he asks to leave','dn']]}}
  else if(a==='earn'){p.push=1;const ch=.15+(p.heart>=5?.15:0)+(p.char&&/hard|work|loyal|team/i.test(p.char)?.15:0);const ok=R()<ch;p.heart=clamp(p.heart-.5+(ok?1:0),0,10);if(ok)t.sad=0;
    r=ok?{tag:'ok',title:'He accepts',say:'Fair enough. I will show you on the training pitch.',fx:[['♥ +0.5','up'],['Double XP next training','up'],['Unrest settled','up']]}:{tag:'',title:'Not convinced',say:'Training? I have been training. Fine.',fx:[['♥ −0.5','dn'],['Double XP next training','up'],['Still unhappy','wn']]};if(!ok)S.moral=clamp(S.moral-1,0,100)}
  else if(a==='leave'){pmList(p);p.heart=clamp(p.heart+(PMX.k==='leave'?1:-.5),0,10);r={tag:'',title:'On the transfer list',say:PMX.k==='leave'?'Thank you, gaffer. No hard feelings.':'So that is what I am worth to you. Fine.',fx:[['Transfer listed','wn'],[`♥ ${PMX.k==='leave'?'+1':'−0.5'}`,PMX.k==='leave'?'up':'dn'],['The press will hear','dn']]}}
  else if(a==='beg'){p.heart=clamp(p.heart-1,0,10);if(R()<.5){t.hard=1;r={tag:'warn',title:'Last chance',say:'One week. Then I am gone.',fx:[['♥ −1','dn'],['Must start next match','wn'],['If benched: he leaves','dn']]}}else{pmList(p);r={tag:'',title:'He wants out',say:'No. My agent is already making calls.',fx:[['♥ −1','dn'],['Transfer listed','wn']]}}}
  PMX.view='res';PMX.res=r;save();pmRender()}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-pm]');if(!b)return;ev.stopPropagation();const [k,v]=b.dataset.pm.split(':');
  if(k==='ok')return pmAnswer(v);if(k==='done')return pmClose();
  if(k==='chance'){const p=findP(+v);if(!p)return;p.role='rot';p.talked=typeof dayKey==='function'?dayKey():p.talked;const t=pmT(p.id);t.h=[];t.run=0;t.cool=0;t.sad=0;p.heart=clamp(p.heart+1,0,10);closeSheet();toast(`Promise: ${p.name} gets rotation minutes ♥`);S.log.unshift(`You promised ${p.name} rotation minutes.`);save()}},true);
/* talk option: "You will get your chance" */
{const _t=talk;talk=function(p){const r=_t.apply(this,arguments);try{if(!p.young&&S.players.includes(p)&&(!pmRole(p)||p.role==='squad')&&p.wish<0){const c=$('#card');const last=c.querySelectorAll('[data-ans]');const at=last[last.length-1];if(at)at.insertAdjacentHTML('afterend',`<button class="row" data-pm="chance:${p.id}"><span class="ic" style="background:var(--warn);color:#1a1200">★</span><span>“You will get your chance.”<small>Promise: rotation minutes. ♥ +1. Keep it or he gets unhappy.</small></span><span></span></button>`)}}catch(e){}return r}}
/* profile badge */
{const _p=profile;profile=function(p){const r=_p.apply(this,arguments);try{const I=pmInfo(p);if(I.r){const col={ok:'var(--ok)',risk:'var(--warn)',hard:'var(--warn)',broken:'var(--acc)',none:'#8a93a6'}[I.state];const sub={ok:'On track',risk:'At risk: he needs starts',hard:'Hard promise: he must start next match',broken:'Promise broken: he is unhappy',none:'No playing time expected'}[I.state];
  const w=$('#card .who');if(w)w.insertAdjacentHTML('afterend',`<div class="pmb"><i style="background:${col}"></i><span>${I.txt}<small>${sub}</small></span></div>`)}}catch(e){}return r}}
