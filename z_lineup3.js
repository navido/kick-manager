/* ===== Line-up v3: whole pitch from above, controls in one flat bar. Plus quick actions without a second dialog (z_lineup3.js) ===== */
let LST='';
lsTactics=function(nx){const on=!!S.assist,F=S.form||'4-4-2',A=['Defend','Balance','Attack'],P=['Low','Normal','High'],seg=(arr,key,cur)=>`<div class="l3s">${arr.map((n,i)=>`<button data-${key}="${key==='lform'?n:i}" class="${(key==='lform'?n:i)===cur?'on':''}">${n}</button>`).join('')}</div>`;
  let tip='';if(on)tip=`<p class="l3t">${esc(S.asstWhy||'Brennan sets it up.')}</p>`;else if(anOn()){const o=anOpp(nx),c=anCounter(nx,o);tip=c.form===F?`<p class="l3t">They play ${esc(o.form)}, ${AN_TAC[o.tac]}. Your ${F} is a good answer.</p>`:`<button class="l3t" data-lform="${c.form}">They play ${esc(o.form)}, ${AN_TAC[o.tac]}. <b>Use ${c.form}</b></button>`}
  const T0=(k,n,v)=>`<button data-lst="${k}" class="${LST===k?'on':''}" aria-expanded="${LST===k}"><small>${n}</small><b>${v}</b></button>`;
  return `${LST==='f'?seg(Object.keys(FORMS),'lform',F):LST==='a'?seg(A,'ltac',S.tac??1):LST==='p'?seg(P,'lpress',S.press??1):''}${tip}<div class="l3c">${T0('f','Formation',F)}${T0('a','Approach',A[S.tac??1])}${T0('p','Pressing',P[S.press??1])}<button data-lassist="1" class="as${on?' go':''}" aria-pressed="${on}"><small>Assistant</small><b>${on?'Picks':'Off'}</b></button></div>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lst]');if(!b)return;e.stopPropagation();LST=LST===b.dataset.lst?'':b.dataset.lst;lineupSheet()},true);
/* fit the pitch between the score card and the controls */
function l3Fit(ms){if(!SCENE||!sheet.classList.contains('on')||!card.querySelector('[data-kick]'))return;const A=$('#app').getBoundingClientRect(),hd=$('#lshead .lsm'),r=hd&&hd.getBoundingClientRect(),top=r&&r.height?r.bottom-A.top+10:104,bot=A.height-card.offsetHeight-6,free=Math.max(160,bot-top),el=1.44,L=68,W=47;
  const zoom=clamp(Math.max(L*Math.sin(el)/105*A.height/free,W/105*A.height/A.width),.6,2.2),key=[top|0,bot|0].join();if(l3Fit.k===key&&!ms)return;l3Fit.k=key;camTween(sceneAt(8.2,-2,{yaw:-Math.PI/2,el,zoom,frac:(top+free/2)/A.height}),ms||350)}
{const _l=lineupSheet;lineupSheet=function(){const f=!(SCENE&&sheet.classList.contains('on'));const r=_l.apply(this,arguments);if(f){l3Fit.k='';l3Fit(1200);setTimeout(()=>l3Fit(),1250)}else l3Fit();return r}}
/* stop drills and court games first, or they pull players away from their spot */
{const _p=lineupPlace;lineupPlace=function(){if(DR.groups.length){DR.groups.forEach(drKill);DR.groups=[]}S.players.forEach(p=>{const e=T.pl[p.id];if(e){e.leis=null;e.evWalk=false}});return _p.apply(this,arguments)}}
{const _e=lineupEnd;lineupEnd=function(){LST='';return _e.apply(this,arguments)}}
/* ---- quick actions: pick the session right in the bar ---- */
let L3SOLO=null;
{const _c=ctxFor;ctxFor=function(t){const c=_c.apply(this,arguments);if(!c||!t)return c;
  if(t.kind==='pl'&&L3SOLO===t.p.id){c.sub='1-on-1: what do you work on?';c.acts=CK.map(k=>['qs:'+k,CAT[k].n,`${t.p.a[k]} · ${t.p.xp[k]|0}/20 XP`,false]);c.main='';return c}
  const i=c.acts.findIndex(a=>a[0]==='train'),one={passwand:'k',torwand:'t',dummies:'d',ssg:'c'}[t.key];if(i<0)return c;const dis=c.acts[i][3];
  if(one)c.acts[i]=['qt:'+one,UNIT[one].n,'1 slot',dis];
  else if(t.key==='pitch'){const rest=c.acts.filter(a=>a[0]!=='train'&&!a[0].startsWith('ausbau'));c.acts=[...CK.map(k=>['qt:'+k,UNIT[k].n,CAT[k].n,dis]),['qi',TW_INT[TR.int===undefined?1:TR.int],'Intensity',dis],...rest];if(CK.includes(c.main)||c.main==='train')c.main=''}return c}}
{const _d=doAct;doAct=function(a){if(PAUSE)return _d.apply(this,arguments);const t=CTX;if(a==='solo'&&t&&t.p){L3SOLO=t.p.id;return showCtx(t)}if(a.startsWith('qs:'))return solo(t.p.id,a.slice(3));if(a.startsWith('qt:')){if(TR.int===undefined)TR.int=1;return startTraining(a.slice(3))}if(a==='qi'){TR.int=((TR.int===undefined?1:TR.int)+1)%3;return showCtx(t)}return _d.apply(this,arguments)}}
{const _h=hideCtx;hideCtx=function(){L3SOLO=null;return _h.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`#app:has(#lshead.on) #hud,#app:has(#lshead.on) .dock{opacity:0}#lshead .lsk i{display:none}
.sheet.scene:has([data-kick]){background:none}.sheet:has([data-kick]) :is(.sb1,.sb2,.sb3,.sb4){display:none!important}
.l3c{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:2px}.l3c button{min-height:50px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:rgba(255,255,255,.07);color:#fff;font:inherit;padding:4px 2px}.l3c small{display:block;font:600 11.5px/1.2 Barlow;color:rgba(255,255,255,.7)}.l3c b{display:block;font:800 16px/1.15 'Barlow Condensed',Barlow}.l3c .on{background:#f3f5f4;color:#0b0d0c}.l3c .on small{color:#4c5551}.l3c .go{border-color:#21d07a;background:rgba(33,208,122,.2)}
.l3s{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:3px;margin-bottom:7px;border-radius:12px;background:rgba(255,255,255,.08)}.l3s button{min-height:42px;border:0;border-radius:9px;background:none;color:#dfe5e2;font:700 13.5px Barlow;padding:0 2px;white-space:nowrap}.l3s .on{background:#f3f5f4;color:#0b0d0c}
.l3t{display:block;width:100%;margin:0 0 7px;padding:0;border:0;background:none;text-align:left;font:600 13px/1.3 Barlow;color:rgba(255,255,255,.82)}button.l3t{min-height:34px}.l3t b{color:var(--warn)}
.l3f{display:grid;grid-template-columns:1fr 1.15fr 1.7fr;gap:7px;margin-top:8px}.l3f .btn{margin:0;min-height:50px;padding:4px}`;document.head.appendChild(st)}
