/* ===== Trophy room and club history (z_trophies.js) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#trx{position:absolute;inset:0;z-index:58;display:none;color:#fff}#trx.on{display:block;animation:tin .35s}#trx.out{animation:tout .3s forwards}
#trx .hb{position:absolute;inset:0;pointer-events:none}
#trx .h1{backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);-webkit-mask-image:linear-gradient(transparent 0,#000 16%);mask-image:linear-gradient(transparent 0,#000 16%)}
#trx .h2{backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);-webkit-mask-image:linear-gradient(transparent 8%,#000 36%);mask-image:linear-gradient(transparent 8%,#000 36%)}
.trtint{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(14,10,4,.25),rgba(12,9,6,.7) 26%,rgba(8,7,6,.88))}
.trw{position:relative;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column}
.trtop{padding:calc(14px + env(safe-area-inset-top,0px)) 20px 0}.trbody{flex:1;min-height:0;overflow-y:auto;padding:6px 20px 30px;-webkit-overflow-scrolling:touch}.trbody::-webkit-scrollbar{display:none}
.trh{display:flex;align-items:center;gap:12px;min-height:44px}.trh h1{margin:0;font:800 34px 'Barlow Condensed';flex:1}.trh small{font:700 13px Barlow;color:#e9c46a;letter-spacing:.06em;text-transform:uppercase}
.trx2{width:44px;height:44px;flex:none;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center}
.trk{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0 12px}.trk div{padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.08)}
.trk small{display:block;font:700 12px Barlow;color:rgba(255,255,255,.6)}.trk b{font:800 24px/1.1 'Barlow Condensed'}.trk b span{font-size:14px;color:rgba(255,255,255,.55);margin-left:3px}
.trseg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08);margin-bottom:6px}
.trseg button{min-height:42px;border:0;border-radius:10px;background:none;color:#fff;font:700 14px Barlow}.trseg button.on{background:#f3d27a;color:#1b1405}
.trl{font:800 13px Barlow;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.5);margin:18px 0 6px}
.trshelf{position:relative;display:flex;align-items:flex-end;gap:6px;min-height:136px;padding:12px 10px 14px;margin-bottom:14px;overflow-x:auto;border-radius:6px 6px 4px 4px;
  background:linear-gradient(to top,#2e1c0f 0,#5b3a20 5px,#8a5a33 12px,rgba(0,0,0,.35) 12px,transparent 26px),radial-gradient(90% 120% at 50% 0,rgba(255,214,120,.14),transparent 70%);box-shadow:0 10px 14px -6px rgba(0,0,0,.6)}.trshelf::-webkit-scrollbar{display:none}

.trshelf.sm{min-height:100px}
.tro{flex:none;width:86px;border:0;background:none;color:#fff;padding:0 0 4px;text-align:center;display:flex;flex-direction:column;align-items:center}
.trshelf.sm .tro{width:70px}.tro svg{display:block;filter:drop-shadow(0 6px 6px rgba(0,0,0,.45))}.tro small{display:block;font:700 11px/1.15 Barlow;color:rgba(255,255,255,.75);margin-top:4px;max-width:100%}
.tro.ghost svg{opacity:.14;filter:grayscale(1)}.tro.ghost small{color:rgba(255,255,255,.35)}
.tro:active svg{transform:scale(.94)}
.trdet{margin:2px 0 14px;padding:16px;border-radius:18px;background:rgba(243,210,122,.1);border:1px solid rgba(243,210,122,.35);display:flex;gap:14px;align-items:center;animation:tin .25s}
.trdet b{display:block;font:800 22px/1.05 'Barlow Condensed'}.trdet p{margin:4px 0 0;color:rgba(255,255,255,.7);font:500 14px/1.35 Barlow}
.trtl{position:relative;padding-left:26px}.trtl:before{content:'';position:absolute;left:8px;top:6px;bottom:6px;width:2px;background:rgba(255,255,255,.14)}
.trs{position:relative;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);margin-bottom:10px}
.trs:before{content:'';position:absolute;left:-23px;top:18px;width:12px;height:12px;border-radius:50%;background:var(--c,#8e9792);box-shadow:0 0 0 4px rgba(0,0,0,.4)}
.trsh{display:flex;align-items:center;gap:10px}.trsh .pos{font:800 34px/1 'Barlow Condensed';min-width:46px}.trsh span{flex:1}.trsh small{display:block;color:rgba(255,255,255,.55);font:700 12px Barlow}.trsh b{font:700 16px Barlow}
.trbad{font:800 11px Barlow;letter-spacing:.05em;text-transform:uppercase;padding:4px 8px;border-radius:99px;background:var(--c);color:#0b0d0c}
.trsd{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:10px;font:500 13px Barlow;color:rgba(255,255,255,.75)}.trsd i{font-style:normal;color:rgba(255,255,255,.45);display:block;font-size:11px;font-weight:700}
.trr{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)}.trr .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(243,210,122,.14);color:#f3d27a;flex:none}
.trr span{flex:1;min-width:0}.trr small{display:block;color:rgba(255,255,255,.55);font:700 12px Barlow}.trr b{font:700 16px Barlow}.trr em{font-style:normal;font:800 22px 'Barlow Condensed';color:#f3d27a;text-align:right}
.trleg{display:flex;align-items:center;gap:14px;padding:12px;border-radius:18px;background:rgba(255,255,255,.07);margin-bottom:8px}
.trleg canvas,.trleg .trav{flex:none;width:56px;height:56px;border-radius:14px}.trav{display:grid;place-items:center;background:#3a3226;font:800 22px 'Barlow Condensed';color:#f3d27a}
.trleg span{flex:1;min-width:0}.trleg b{display:block;font:700 17px Barlow}.trleg small{display:block;color:rgba(255,255,255,.6);font-size:13px;margin-top:2px}.trleg i{font-style:normal;font:700 11px Barlow;color:#f3d27a;letter-spacing:.05em;text-transform:uppercase}
.trleg strong{font:800 26px/1 'Barlow Condensed';color:#f3d27a;text-align:right}.trleg strong small{font:700 11px Barlow;color:rgba(255,255,255,.5)}
.trbar{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}.trbar i{display:block;height:100%;background:#f3d27a}
.trempty{padding:46px 10px;text-align:center}.trempty b{display:block;font:800 26px 'Barlow Condensed'}.trempty span{color:rgba(255,255,255,.6)}
.hub.trhub{background:linear-gradient(150deg,rgba(243,210,122,.22),rgba(243,210,122,.04));border-color:rgba(243,210,122,.45)!important}.hub.trhub b{color:#f3d27a}
#trrev{position:absolute;inset:0;z-index:95;display:none;place-items:center;text-align:center;color:#fff;background:radial-gradient(80% 60% at 50% 42%,rgba(60,42,10,.75),rgba(4,4,6,.92));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#trrev.on{display:grid;animation:tin .3s}#trrev.out{animation:tout .3s forwards}
#trrev .rays{position:absolute;left:50%;top:40%;width:760px;height:760px;margin:-380px 0 0 -380px;border-radius:50%;pointer-events:none;
  background:repeating-conic-gradient(rgba(255,214,120,.18) 0 8deg,transparent 8deg 22deg);-webkit-mask-image:radial-gradient(closest-side,#000 20%,transparent);mask-image:radial-gradient(closest-side,#000 20%,transparent);animation:trspin 14s linear infinite}
@keyframes trspin{to{transform:rotate(360deg)}}
#trrev .cup{position:relative;animation:trpop 1s cubic-bezier(.2,1.5,.4,1) both}#trrev .cup svg{filter:drop-shadow(0 18px 30px rgba(0,0,0,.6)) drop-shadow(0 0 30px rgba(255,210,110,.35))}
@keyframes trpop{0%{transform:translateY(60px) scale(.2) rotate(-12deg);opacity:0}60%{opacity:1}100%{transform:none}}
#trrev .txt{position:relative;animation:trup .6s .45s both}@keyframes trup{from{transform:translateY(20px);opacity:0}}
#trrev small{display:block;font:800 13px Barlow;letter-spacing:.18em;color:#f3d27a;text-transform:uppercase;margin-top:18px}
#trrev h2{margin:6px 20px 4px;font:800 40px/1 'Barlow Condensed'}#trrev p{margin:0 30px;color:rgba(255,255,255,.75);font:500 16px/1.4 Barlow}
#trrev .tap{display:block;margin-top:26px;font:700 13px Barlow;color:rgba(255,255,255,.45)}
#trrev .cf{position:absolute;inset:0;pointer-events:none;overflow:hidden}#trrev .cf i{position:absolute;top:-12px;width:8px;height:12px;border-radius:2px;animation:trfall linear forwards}
@keyframes trfall{to{transform:translate(var(--dx),110vh) rotate(var(--r))}}
#trrev .shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:300% 100%;mix-blend-mode:overlay;animation:trsh 1.6s .9s ease-out both;-webkit-mask-image:var(--m);mask-image:var(--m)}
@keyframes trsh{from{background-position:120% 0}to{background-position:-60% 0}}
</style>`);

/* --- state --- */
function trS(){if(!S.trophies)S.trophies={list:[],hist:[],rec:{},car:{},cur:null,wins:0,unb:0,cs:0,games:0,done:{}};const t=S.trophies;
  if(!t.cur)t.cur={w:0,d:0,l:0,gf:0,ga:0,g:{},r:{}};if(!t.car)t.car={};if(!t.rec)t.rec={};if(!t.done)t.done={};return t}
const TRMILE={win1:['First win','The first three points. The start of something.'],win10:['10 wins','Ten wins for the club under you.'],win25:['25 wins','A quarter century of wins.'],win50:['50 wins','Fifty wins. They will name a stand after you.'],
  unb5:['Unbeaten in 5','Five league games without a defeat.'],unb10:['Unbeaten in 10','Ten games and nobody beat us.'],thrash:['Thrashing','Won a game by four goals or more.'],
  sign1:['First signing','Your first deal on the transfer market.'],sale1m:['Million sale','Sold a player for over £1 million.'],season1:['First season','You survived a full season in charge.'],
  build10:['Builders','Ten levels built at the ground.'],build25:['Big plans','Twenty-five levels built at the ground.'],buildall:['Fully built','Every building at the ground is maxed out.'],fans90:['Full house','The fans love this club: 90+.']};
const trHas=id=>trS().list.some(x=>x.id===id);
let TRQ=[],TRON=false;
function trAward(id,kind,title,sub,quiet){const t=trS();if(t.list.some(x=>x.id===id))return;const o={id,kind,t:title,sub:sub||'',s:S.season,w:S.week};t.list.push(o);
  if(quiet)return;S.log&&S.log.unshift(`Trophy: ${title}.`);TRQ.push(o);if(!M)setTimeout(trFlush,700)}
function trMile(id){if(!trHas('m_'+id)&&TRMILE[id])trAward('m_'+id,'mile',TRMILE[id][0],TRMILE[id][1])}
function trBuilt(){return Object.values(S.up||{}).reduce((a,b)=>a+(+b||0),0)}
function trChecks(){const t=trS(),b=trBuilt();if(b>=10)trMile('build10');if(b>=25)trMile('build25');
  if(typeof UP!=='undefined'&&Object.keys(UP).every(k=>(S.up[k]||0)>=UP[k].lv.length))trMile('buildall');if(S.fans>=90)trMile('fans90')}

/* --- hooks: matches --- */
{const _f=finishMatch;finishMatch=function(){const r=_f.apply(this,arguments);try{trMatch()}catch(e){console.warn(e)}return r}}
function trMatch(){if(!M)return;const t=trS(),c=t.cur,h=M.h,a=M.a,opp=M.opp&&M.opp.n;t.games++;c.gf+=h;c.ga+=a;
  if(h>a){c.w++;t.wins++}else if(h<a)c.l++;else c.d++;t.unb=h>=a?(t.unb||0)+1:0;
  [...M.xi,...M.outs].forEach(s=>{const p=s.p;if(!p)return;const k=p.id;const r=c.r[k]||(c.r[k]=[0,0,p.name]);r[0]+=s.rt||6;r[1]++;r[2]=p.name;if(s.g)c.g[k]=(c.g[k]||0)+s.g;
    const ca=t.car[k]||(t.car[k]={n:p.name,pos:p.pos,apps:0,sr:0,good:0,g:0,from:S.season});ca.n=p.name;ca.apps++;ca.sr+=s.rt||6;if((s.rt||0)>=7.5)ca.good++;ca.g+=s.g||0;ca.gone=0;ca.last=S.season});
  const bw=t.rec.bigWin,m=h-a;if(m>0&&(!bw||m>bw.h-bw.a||(m===bw.h-bw.a&&h>bw.h)))t.rec.bigWin={h,a,opp,s:S.season,w:S.week};
  const tg=Object.entries(c.g).sort((x,y)=>y[1]-x[1])[0];if(tg&&(!t.rec.seasonGoals||tg[1]>t.rec.seasonGoals.g)){const nm=(c.r[tg[0]]||[])[2]||'';t.rec.seasonGoals={n:nm,g:tg[1],s:S.season}}
  if(h>a){trMile('win1');if(t.wins>=10)trMile('win10');if(t.wins>=25)trMile('win25');if(t.wins>=50)trMile('win50');if(m>=4)trMile('thrash')}
  if(t.unb>=5)trMile('unb5');if(t.unb>=10)trMile('unb10')}
{const _l=leaveMatch;leaveMatch=function(){const r=_l.apply(this,arguments);setTimeout(trFlush,1600);return r}}

/* --- hooks: season --- */
{const _s=seasonEnd;seasonEnd=function(){const r=_s.apply(this,arguments);try{trSeason()}catch(e){console.warn(e)}return r}}
function trSeason(){const R0=S.seasonRes;if(!R0)return;const t=trS();if(t.done[R0.season])return;t.done[R0.season]=1;const c=t.cur;
  const me=table().find(x=>x.n===CLUB)||{};const tg=Object.entries(c.g).sort((x,y)=>y[1]-x[1])[0];
  const games=c.w+c.d+c.l,minApps=Math.max(2,Math.round(games*.3));const pr=Object.values(c.r).filter(r=>r[1]>=minApps).map(r=>[r[2],r[0]/r[1]]).sort((x,y)=>y[1]-x[1])[0];
  t.hist.push({s:R0.season,lv:R0.lv,pos:R0.pos,pts:me.P||0,res:R0.res,champ:R0.champ,w:c.w,d:c.d,l:c.l,gf:c.gf,ga:c.ga,top:tg?{n:(c.r[tg[0]]||[])[2]||'?',g:tg[1]}:null,poy:pr?{n:pr[0],r:Math.round(pr[1]*10)/10}:null});
  if(!t.rec.mostPts||(me.P||0)>t.rec.mostPts.p)t.rec.mostPts={p:me.P||0,s:R0.season,lv:R0.lv};
  const bf=t.rec.best;if(!bf||R0.lv<bf.lv||(R0.lv===bf.lv&&R0.pos<bf.pos))t.rec.best={lv:R0.lv,pos:R0.pos,s:R0.season};
  if(R0.champ)trAward('t_'+R0.season,'title',`${LVLN[R0.lv]} champions`,`Season ${R0.season}. ${me.P||0} points. Nobody finished above us.`);
  if(R0.res==='up')trAward('p_'+R0.season,'promo',`Promoted to ${LVLN[R0.lv-1]}`,`Season ${R0.season}. Finished ${ORD(R0.pos)} in ${LVLN[R0.lv]}.`);
  trMile('season1');t.cur=null;trS();save()}

/* --- hooks: transfers & week --- */
if(typeof tmSign==='function'){const _g=tmSign;tmSign=function(p,fee,n){const r=_g.apply(this,arguments);try{if(S.players.includes(p)){const t=trS();trMile('sign1');if(fee>0&&(!t.rec.sign||fee>t.rec.sign.fee))t.rec.sign={n:p.name,fee,s:S.season,from:p.club||null}}}catch(e){}return r}}
if(typeof tmGone==='function'){const _g=tmGone;tmGone=function(p,b){const amt=b&&b.amt||0;try{const t=trS();if(amt>0&&(!t.rec.sale||amt>t.rec.sale.fee))t.rec.sale={n:p.name,fee:amt,s:S.season,to:b.club};const ca=t.car[p.id];if(ca)ca.gone=S.season;if(amt>1e6)trMile('sale1m')}catch(e){}return _g.apply(this,arguments)}}
{const _w=weekTick;weekTick=function(){const r=_w.apply(this,arguments);try{trChecks();if(!M)setTimeout(trFlush,2000)}catch(e){}return r}}

/* --- entry points --- */
{const _c=clubHub;clubHub=function(){const r=_c.apply(this,arguments);const g=document.querySelector('#card .hubg')||document.querySelector('.hubg');
  if(g&&!g.querySelector('[data-tr]')){const n=trS().list.length;g.insertAdjacentHTML('beforeend',`<button class="hub trhub" data-tr="open"><small>Trophy room</small><b>${n}</b><span>${n===1?'trophy':'trophies'} · history</span></button>`)}return r}}
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(c&&t&&t.key==='heim'&&c.acts&&!c.acts.some(a=>a[0]==='trophies'))c.acts.splice(2,0,['trophies','Trophies',trS().list.length+' won',false]);return c}}
{const _d=doAct;doAct=function(a){if(a==='trophies'){if(PAUSE)return;return trophyRoom()}return _d.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(b){e.preventDefault();e.stopPropagation();trClick(b.dataset.tr);return}
  if(e.target.closest('#trrev'))trNext()},true);

/* --- trophy art --- */
let TRUID=0;
const TRMET={gold:['#fff3c4','#f2c94c','#b07d1a','#6b4a0c'],silver:['#ffffff','#d9dee4','#8f99a5','#4b535d'],bronze:['#ffe0c2','#d99357','#8f5527','#4d2a10']};
function trSvg(kind,sz,metal){const id='trg'+(++TRUID),m=TRMET[metal||(kind==='title'?'gold':kind==='promo'?'silver':'bronze')];
  const grad=`<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${m[2]}"/><stop offset=".28" stop-color="${m[0]}"/><stop offset=".55" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[3]}"/></linearGradient>
    <linearGradient id="${id}w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a3020"/><stop offset="1" stop-color="#22150c"/></linearGradient></defs>`,F=`url(#${id})`;
  if(kind==='title')return `<svg width="${sz}" height="${sz*1.2}" viewBox="0 0 100 120">${grad}
    <path d="M24 30 C4 30 6 58 30 60" fill="none" stroke="${F}" stroke-width="6" stroke-linecap="round"/><path d="M76 30 C96 30 94 58 70 60" fill="none" stroke="${F}" stroke-width="6" stroke-linecap="round"/>
    <path d="M20 14 H80 C80 52 68 70 50 72 C32 70 20 52 20 14Z" fill="${F}"/><ellipse cx="50" cy="14" rx="30" ry="5" fill="${m[3]}" opacity=".55"/>
    <path d="M44 72 H56 L58 88 H42Z" fill="${F}"/><rect x="34" y="86" width="32" height="6" rx="2" fill="${F}"/>
    <rect x="28" y="92" width="44" height="22" rx="3" fill="url(#${id}w)"/><rect x="38" y="99" width="24" height="7" rx="1" fill="${m[1]}" opacity=".85"/>
    <path d="M30 20 C31 42 38 58 46 64" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 30 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1Z" fill="${m[3]}" opacity=".45"/></svg>`;
  if(kind==='promo')return `<svg width="${sz}" height="${sz*1.2}" viewBox="0 0 100 120">${grad}
    <path d="M30 34 C14 34 16 54 34 56" fill="none" stroke="${F}" stroke-width="5" stroke-linecap="round"/><path d="M70 34 C86 34 84 54 66 56" fill="none" stroke="${F}" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 26 H72 C72 56 62 70 50 72 C38 70 28 56 28 26Z" fill="${F}"/><ellipse cx="50" cy="26" rx="22" ry="4" fill="${m[3]}" opacity=".5"/>
    <path d="M45 72 H55 L57 90 H43Z" fill="${F}"/><rect x="32" y="90" width="36" height="22" rx="3" fill="url(#${id}w)"/><rect x="40" y="97" width="20" height="6" rx="1" fill="${m[1]}" opacity=".8"/>
    <path d="M50 36 l7 10 h-4 v10 h-6 v-10 h-4Z" fill="${m[3]}" opacity=".5"/><path d="M34 32 C35 50 40 62 46 66" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  return `<svg width="${sz}" height="${sz*1.2}" viewBox="0 0 100 120">${grad}
    <path d="M30 6 L44 52 H56 L70 6 H58 L50 34 L42 6Z" fill="${CC&&CC[0]||'#d62d20'}"/><path d="M42 6 L50 34 L58 6Z" fill="${CC&&CC[1]||'#1d2a5a'}"/>
    <circle cx="50" cy="78" r="30" fill="${F}"/><circle cx="50" cy="78" r="22" fill="none" stroke="${m[3]}" stroke-opacity=".5" stroke-width="2"/>
    <path d="M50 62 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1Z" fill="${m[3]}" opacity=".55"/><path d="M30 68 C32 60 38 54 46 52" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/></svg>`}

/* --- reveal --- */
function trFlush(){if(TRON||!TRQ.length||M)return;trShow(TRQ.shift())}
function trShow(o){let el=document.getElementById('trrev');if(!el){el=document.createElement('div');el.id='trrev';$('#app').appendChild(el)}TRON=true;
  const cols=['#f3d27a','#fff3c4',CC[0],CC[1],'#ffffff'];let cf='';for(let i=0;i<60;i++)cf+=`<i style="left:${Math.random()*100}%;background:${cols[i%cols.length]};--dx:${(Math.random()-.5)*160}px;--r:${Math.random()*900}deg;animation-duration:${1.6+Math.random()*1.8}s;animation-delay:${.3+Math.random()*.8}s"></i>`;
  const big=o.kind==='title'?180:o.kind==='promo'?160:130;
  el.innerHTML=`<div class="rays"></div><div class="cf">${cf}</div><div><div class="cup">${trSvg(o.kind,big)}</div><div class="txt"><small>${o.kind==='title'?'Champions':o.kind==='promo'?'Promotion':'Milestone'} · new trophy</small><h2>${esc(o.t)}</h2><p>${esc(o.sub)}</p><span class="tap">Tap to put it in the cabinet</span></div></div>`;
  el.classList.remove('out');el.classList.add('on');if(navigator.vibrate)navigator.vibrate([40,60,40]);clearTimeout(trShow.t);trShow.t=setTimeout(trNext,o.kind==='mile'?3800:6000)}
function trNext(){const el=document.getElementById('trrev');if(!el||!TRON||trNext.busy)return;trNext.busy=1;clearTimeout(trShow.t);el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML='';TRON=false;trNext.busy=0;if(TRQ.length)trFlush();else if(TRX.on)trRender()},320)}

/* --- trophy room --- */
const TRX={on:false,tab:'cabinet',sel:null,prev:null};
function trophyRoom(tab){if(sheet.classList.contains('on')){const pv=SCENE&&SCENE.prev;closeSheet().then(()=>{TRX.pv=pv;trophyRoom(tab)});return}trS();let el=document.getElementById('trx');if(!el){el=document.createElement('div');el.id='trx';$('#app').appendChild(el)}
  if(tab)TRX.tab=tab;TRX.sel=null;if(!TRX.on){TRX.on=true;hideCtx();PAUSE=true;TRX.prev=TRX.pv||{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom};TRX.pv=null;
    const [x,z]=S.up&&S.up.museum?[-68,-31]:[-50,-16];camTween(sceneAt(x,z,{el:.9,zoom:.3,frac:.12}),1300);el.classList.remove('out');el.classList.add('on');$('#app').classList.add('howon')}trRender()}
function trClose(){const el=document.getElementById('trx');if(!TRX.on)return;TRX.on=false;el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},320);$('#app').classList.remove('howon');
  const p=TRX.prev;CAM.focus=null;if(p)camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800);PAUSE=false;save()}
function trClick(d){const [k,v]=d.split(':');if(k==='open')return trophyRoom('cabinet');if(k==='close')return trClose();if(k==='tab'){TRX.tab=v;TRX.sel=null;return trRender()}
  if(k==='sel'){TRX.sel=TRX.sel===v?null:v;return trRender()}}
const trI=d=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const trK=n=>n>=1e6?'£'+(n/1e6).toFixed(1)+'m':n>=1e4?'£'+Math.round(n/1e3)+'k':fmt(n);
const trLvS=lv=>({1:'Top Div',2:'Div Two',3:'Div Three',4:'Div Four',5:'Div Five'})[lv]||'';
function trLegends(){const t=trS(),cur=new Set(allPlayers().map(p=>p.id));return Object.entries(t.car).map(([id,c])=>{const seasons=(c.last||c.from)-c.from+1,avg=c.apps?c.sr/c.apps:0;
  return {id:+id,c,seasons,avg,cur:cur.has(+id),score:c.apps+c.good*2+c.g*1.5+seasons*6}}).sort((a,b)=>b.score-a.score)}
function trRender(){const el=document.getElementById('trx');if(!el||!TRX.on)return;const t=trS(),tab=TRX.tab,L=t.list;
  const nT=L.filter(x=>x.kind==='title').length,nP=L.filter(x=>x.kind==='promo').length,best=t.rec.best;
  let body='';
  const close=`<button class="trx2" data-tr="close" aria-label="Close">${trI('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  const top=`<div class="trh"><div style="flex:1"><small>${esc(CLUB)}</small><h1>Trophy room</h1></div>${close}</div>
    <div class="trk"><div><small>Trophies</small><b>${L.length}</b></div><div><small>League titles</small><b>${nT}</b></div><div><small>Promotions</small><b>${nP}</b></div></div>
    <div class="trseg">${[['cabinet','Cabinet'],['history','History'],['records','Records'],['legends','Legends']].map(([k,n])=>`<button data-tr="tab:${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(tab==='cabinet'){const item=(o,sz)=>`<button class="tro" data-tr="sel:${o.id}">${trSvg(o.kind,sz)}<small>${esc(o.t)}</small></button>`;
    const ghost=(kind,sz,txt)=>`<div class="tro ghost">${trSvg(kind,sz)}<small>${txt}</small></div>`;
    const sel=TRX.sel&&L.find(x=>x.id===TRX.sel);
    const det=sel?`<div class="trdet">${trSvg(sel.kind,64)}<div><b>${esc(sel.t)}</b><p>${esc(sel.sub)}</p><p style="color:#f3d27a;font-weight:700">Won in season ${sel.s}, week ${sel.w}</p></div></div>`:'';
    const big=L.filter(x=>x.kind==='title'),pro=L.filter(x=>x.kind==='promo'),mi=L.filter(x=>x.kind==='mile');
    const locked=Object.keys(TRMILE).filter(k=>!trHas('m_'+k));
    body=det+`<div class="trl">League titles</div><div class="trshelf">${big.map(o=>item(o,84)).join('')||ghost('title',84,'Win a league to fill this shelf')}</div>
      <div class="trl">Promotions</div><div class="trshelf">${pro.map(o=>item(o,72)).join('')||ghost('promo',72,'Finish top two to go up')}</div>
      <div class="trl">Milestones · ${mi.length} of ${Object.keys(TRMILE).length}</div><div class="trshelf sm" style="flex-wrap:wrap;row-gap:14px">${mi.map(o=>item(o,54)).join('')}${locked.slice(0,mi.length?4:6).map(k=>ghost('mile',54,esc(TRMILE[k][0]))).join('')}</div>`}
  if(tab==='history'){const H=t.hist.slice().reverse(),c=t.cur;
    const live=`<div class="trs" style="--c:#f3d27a;border:1px dashed rgba(243,210,122,.4)"><div class="trsh"><span class="pos">${(table().findIndex(x=>x.n===CLUB)+1)}.</span><span><small>Season ${S.season} · now</small><b>${LVLN[lvl()]}</b></span><span class="trbad" style="--c:#f3d27a">Live</span></div>
      <div class="trsd"><div><i>Record</i>${c.w}W ${c.d}D ${c.l}L</div><div><i>Goals</i>${c.gf}:${c.ga}</div></div></div>`;
    body=`<div class="trtl">${live}${H.map(h=>{const col=h.champ?'#f3d27a':h.res==='up'?'var(--ok)':h.res==='down'?'var(--acc)':'#8e9792',bad=h.champ?'Champions':h.res==='up'?'Promoted':h.res==='down'?'Relegated':'';
      return `<div class="trs" style="--c:${col}"><div class="trsh"><span class="pos" style="color:${col}">${h.pos}.</span><span><small>Season ${h.s} · ${h.pts} pts</small><b>${LVLN[h.lv]}</b></span>${bad?`<span class="trbad" style="--c:${col}">${bad}</span>`:''}</div>
      <div class="trsd"><div><i>Record</i>${h.w}W ${h.d}D ${h.l}L</div><div><i>Goals</i>${h.gf}:${h.ga}</div><div><i>Top scorer</i>${h.top?esc(h.top.n)+' · '+h.top.g:'–'}</div><div><i>Player of the season</i>${h.poy?esc(h.poy.n)+' · '+h.poy.r.toFixed(1):'–'}</div></div></div>`}).join('')}</div>
      ${H.length?'':`<div class="trempty"><b>Season one</b><span>Every finished season is written here.</span></div>`}`}
  if(tab==='records'){const R1=t.rec,row=(ic,lab,txt,val)=>`<div class="trr"><span class="ic">${trI(ic)}</span><span><small>${lab}</small><b>${txt}</b></span><em>${val}</em></div>`;
    const allG=Object.values(t.car).sort((a,b)=>b.g-a.g)[0],allA=Object.values(t.car).sort((a,b)=>b.apps-a.apps)[0];const tot=t.hist.reduce((a,h)=>({w:a.w+h.w,d:a.d+h.d,l:a.l+h.l}),{w:t.cur.w,d:t.cur.d,l:t.cur.l});
    body=`<div class="trl">Club records</div>
      ${row('<path d="M5 12l5 5L20 7"/>','Biggest win',R1.bigWin?`${R1.bigWin.h}:${R1.bigWin.a} vs ${esc(R1.bigWin.opp||'?')}<small>Season ${R1.bigWin.s}, week ${R1.bigWin.w}</small>`:'Not yet','')}
      ${row('<path d="M12 3v18M5 10l7-7 7 7"/>','Record signing',R1.sign?`${esc(R1.sign.n)}<small>${R1.sign.from?'from '+esc(R1.sign.from)+' · ':''}season ${R1.sign.s}</small>`:'Nobody bought yet',R1.sign?trK(R1.sign.fee):'')}
      ${row('<path d="M12 21V3M5 14l7 7 7-7"/>','Record sale',R1.sale?`${esc(R1.sale.n)}<small>to ${esc(R1.sale.to||'?')} · season ${R1.sale.s}</small>`:'Nobody sold yet',R1.sale?trK(R1.sale.fee):'')}
      ${row('<circle cx="12" cy="12" r="9"/><path d="M12 7l3 3-1 4h-4l-1-4z"/>','Most goals in a season',R1.seasonGoals?`${esc(R1.seasonGoals.n)}<small>Season ${R1.seasonGoals.s}</small>`:'–',R1.seasonGoals?R1.seasonGoals.g:'')}
      ${row('<path d="M4 20h16M7 16V9M12 16V5M17 16v-4"/>','Most points',R1.mostPts?`Season ${R1.mostPts.s}<small>${LVLN[R1.mostPts.lv]}</small>`:'–',R1.mostPts?R1.mostPts.p:'')}
      ${row('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>','Best finish',best?`${ORD(best.pos)} in ${LVLN[best.lv]}<small>Season ${best.s}</small>`:'–','')}
      <div class="trl">All time</div>
      ${row('<circle cx="12" cy="12" r="9"/>','Top scorer',allG&&allG.g?esc(allG.n):'–',allG&&allG.g?allG.g:'')}
      ${row('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>','Most games',allA?esc(allA.n):'–',allA?allA.apps:'')}
      ${row('<path d="M3 12h18M12 3v18"/>','Games under you',`${tot.w} wins · ${tot.d} draws · ${tot.l} defeats`,'')}
      ${row('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>','Longest unbeaten run now',`${t.unb||0} game${t.unb===1?'':'s'}`,'')}`}
  if(tab==='legends'){const all=trLegends(),leg=all.filter(x=>x.c.apps>=25||x.c.good>=8||x.seasons>=3).slice(0,8),near=all.filter(x=>!leg.includes(x)&&x.cur).slice(0,3);
    const card=(x,isLeg)=>{const c=x.c,init=esc(c.n.split(' ').map(w=>w[0]).join('').slice(0,2)),prog=Math.min(100,Math.max(c.apps/25,c.good/8,x.seasons/3)*100);
      return `<div class="trleg">${x.cur?por(x.id,56,56):`<span class="trav">${init}</span>`}<span>${isLeg?`<i>${x.cur?'Club legend':'Legend · left in season '+(c.gone||c.last)}</i>`:''}<b>${esc(c.n)}</b><small>${c.pos||''} · ${c.apps} games · ${c.g} goals · ${c.good} top ratings · since season ${c.from}</small>${isLeg?'':`<em class="trbar"><i style="width:${prog}%"></i></em>`}</span><strong>${x.avg.toFixed(1)}<br><small>avg</small></strong></div>`};
    body=`<div class="trl">Club legends</div>${leg.length?leg.map(x=>card(x,1)).join(''):`<div class="trempty" style="padding:24px 10px"><b>No legends yet</b><span>25 games, 8 top ratings or 3 seasons at the club makes a legend.</span></div>`}
      ${near.length?`<div class="trl">On the way</div>${near.map(x=>card(x,0)).join('')}`:''}`}
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="trtint"></div><div class="trw"><div class="trtop">${top}</div><div class="trbody">${body}</div></div>`;
  el.querySelectorAll('canvas[data-por]').forEach(c=>{const p=findP(+c.dataset.por);if(p)putCanvas(c,portrait(p,+c.dataset.w||56,+c.dataset.h||56))})}

/* --- debug: fake history --- */
function trophyTest(open){const t=trS(),pl=allPlayers();const nm=i=>pl[i%pl.length];
  const fake=[[1,5,3,48,'stay'],[2,5,2,61,'up'],[3,4,6,44,'stay'],[4,4,1,70,'up'],[5,3,2,63,'up'],[6,2,9,31,'down']];
  t.hist=fake.map(([s,lv,pos,pts,res],i)=>{const w=Math.round(pts/3.4),d=Math.max(0,pts-3*w);return {s,lv,pos,pts,res,champ:pos===1,w,d,l:Math.max(0,18-w-d),gf:20+(pts/2|0),ga:60-(pts/2|0),
    top:{n:nm(i+9).name,g:8+i*2},poy:{n:nm(i+3).name,r:7.1+i*.12}}});
  t.list=[{id:'p_2',kind:'promo',t:'Promoted to Division Four',sub:'Season 2. Finished 2nd in Division Five.',s:2,w:22},{id:'t_4',kind:'title',t:'Division Four champions',sub:'Season 4. 70 points. Nobody finished above us.',s:4,w:42},
    {id:'p_4',kind:'promo',t:'Promoted to Division Three',sub:'Season 4. Finished 1st in Division Four.',s:4,w:42},{id:'p_5',kind:'promo',t:'Promoted to Division Two',sub:'Season 5. Finished 2nd in Division Three.',s:5,w:62}];
  ['win1','win10','win25','unb5','thrash','sign1','sale1m','season1','build10'].forEach((k,i)=>t.list.push({id:'m_'+k,kind:'mile',t:TRMILE[k][0],sub:TRMILE[k][1],s:1+(i%5),w:3+i*7}));
  t.rec={bigWin:{h:6,a:0,opp:'Millbrook Athletic',s:4,w:31},sign:{n:nm(4).name,fee:1250000,s:5,from:'Harbour Town'},sale:{n:'Danny Corrigan',fee:2400000,s:5,to:'Castleford Rovers'},seasonGoals:{n:nm(9).name,g:19,s:4},mostPts:{p:70,s:4,lv:4},best:{lv:2,pos:9,s:6}};
  t.car={};pl.slice(0,8).forEach((p,i)=>t.car[p.id]={n:p.name,pos:p.pos,apps:60-i*7,sr:(60-i*7)*(7.4-i*.1),good:14-i*2,g:i===1?31:i*3,from:1+(i>4?3:0),last:S.season});
  t.car[99901]={n:'Danny Corrigan',pos:'ST',apps:88,sr:88*7.6,good:24,g:47,from:1,last:5,gone:5};t.car[99902]={n:'Big Mick Halloran',pos:'DF',apps:102,sr:102*7.1,good:15,g:6,from:1,last:4,gone:4};
  t.wins=62;t.unb=4;t.games=110;save();if(open!==false)trophyRoom('cabinet');return 'ok'}
window.trophyTest=trophyTest;
