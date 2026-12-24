/* ===== Women's and men's teams. The first team can be either, the club also runs the other one (z_women.js) ===== */
const WF=['Emma','Grace','Lucy','Chloe','Ella','Holly','Amelia','Freya','Isla','Megan','Poppy','Ruby','Sophie','Zoe','Daisy','Erin','Hannah','Jess','Leah','Niamh','Abbie','Beth','Georgia','Maya'];
const wmOn=()=>S.gen==='w';let WMG=null;
/* turn a player into a woman and back. Numbers and ability stay the same */
function wmSet(p,w){if(!p)return p;if(!!p.w===!!w)return p;if(w){p.nm0=p.name;p.hs0=p.hs;const r=rng(p.id*613+7),l=String(p.name).split(' ').slice(1).join(' ');p.name=WF[Math.floor(r()*WF.length)]+' '+l;p.hs=Math.floor(r()*4);p.w=1}else{p.name=p.nm0||p.name;p.hs=p.hs0===undefined?p.hs:p.hs0;p.w=0}return p}
{const _m=mkPlayer;mkPlayer=function(){const p=_m.apply(this,arguments);return wmSet(p,WMG===null?wmOn():WMG)}}
function wmTurn(g){if((S.gen||'m')===g)return;S.gen=g;[...S.players,...S.youth].forEach(p=>wmSet(p,g==='w'));if(S.tm)S.tm=null;S.t2=null;for(const k in PCACHE)delete PCACHE[k]}
{const _k=kitLook;kitLook=function(p){const r=_k.apply(this,arguments);if(p&&p.w){r.hw=[3,4,2,3][p.hs|0];r.scale=.965}return r}}
/* portrait: long hair, bun, curls */
{const _p=portrait;portrait=function(p,w,h){if(!p||!p.w)return _p.apply(this,arguments);const key='w'+p.id+'_'+w+'_'+h;if(PCACHE[key])return PCACHE[key];const q=Object.assign({},p,{id:'w_'+p.id,hs:1}),base=_p.call(this,q,w,h),c=document.createElement('canvas');c.width=base.width;c.height=base.height;const g=c.getContext('2d');g.drawImage(base,0,0);g.scale(2,2);
  const cx=w/2,b=h,hs=Math.min(w,h)*.26,s=p.hs|0;g.fillStyle=p.hair;const cap=()=>{g.beginPath();g.ellipse(cx,b-hs*3.5,hs*.95,hs*.8,0,Math.PI,0);g.quadraticCurveTo(cx+hs*.5,b-hs*3.75,cx-hs*.1,b-hs*3.95);g.quadraticCurveTo(cx-hs*.6,b-hs*3.7,cx-hs*.95,b-hs*3.45);g.fill()},side=(q,l)=>{g.beginPath();g.moveTo(cx+q*hs*.62,b-hs*3.75);g.quadraticCurveTo(cx+q*hs*1.35,b-hs*3.2,cx+q*hs*(l>1.5?1.15:1.02),b-hs*(3.1-l));g.quadraticCurveTo(cx+q*hs*.62,b-hs*(3-l),cx+q*hs*.74,b-hs*2.9);g.closePath();g.fill()};
  if(s===0||s===3){side(1,1.75);side(-1,1.75);cap()}else if(s===1){g.beginPath();g.arc(cx,b-hs*4.42,hs*.42,0,7);g.fill();cap()}else{for(let i=0;i<13;i++){const a=Math.PI*(.86+i/12*1.28);g.beginPath();g.arc(cx+Math.cos(a)*hs*.98,b-hs*3.2+Math.sin(a)*hs*1.02,hs*.3,0,7);g.fill()}}
  return PCACHE[key]=c}}
/* words: he and she. Other languages carry both forms in their file (0_lang.js) */
KML.fem=()=>!!S&&wmOn();
function wmTx(t){if(/chairman|Kowalski|father|grandad|binocular|streaker|biscuits|Brennan|Bloke/i.test(t))return t;const M_={he:'she',his:'her',him:'her',himself:'herself',lad:'lass',lads:'girls'};return t.replace(/\b(he|his|him|himself|lads|lad)\b/gi,m=>{const r=M_[m.toLowerCase()];return m[0]===m[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r})}
{const walk=n=>{if(n.nodeType===3){const v=wmTx(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}if(n.nodeType!==1||/^(SCRIPT|STYLE|INPUT|CANVAS|SVG)$/i.test(n.tagName))return;n.childNodes.forEach(walk)};
 const ob=new MutationObserver(L=>{if(!S||!wmOn()||KML.id!=='en')return;L.forEach(m=>m.addedNodes.forEach(walk))});ob.observe($('#app'),{childList:true,subtree:true})}
/* ---------- wizard: the first question ---------- */
WZS.unshift({id:'gen',k:'Your job',c:'var(--ok)',t:'Which team do you manage?',f:.42,shot:()=>({c:[8,1.06,5],d:[0,.05,1],w:2.5,h:2.2,fov:30})});
{const _i=wzInit;wzInit=function(){const r=_i.apply(this,arguments);SETUP.gen=SETUP.gen||'m';return r};
 const _s=wzSync;wzSync=function(){wmTurn(SETUP.gen||'m');return _s.apply(this,arguments)};
 const _c=wzCast;wzCast=function(anim){if(!WZ||WZS[WZ.i].id!=='gen')return _c.apply(this,arguments);const i=WZ.i;WZ.i=WZS.findIndex(q=>q.id==='kit');try{return _c.call(this,anim==='gen'?'kit':anim)}finally{WZ.i=i}};
 const _h=hero;hero=function(o){if(o&&o.kit&&wmOn())o=Object.assign({},o,{hs:({0:3,1:4,5:2})[o.hs|0]});return _h.call(this,o)};
 const _p=wzPanel;wzPanel=function(){if(WZS[WZ.i].id!=='gen')return _p.apply(this,arguments);return `<div class="wzgn">${[['w','Women'],['m','Men']].map(([k,n])=>`<button data-wz="gen:${k}" aria-pressed="${(SETUP.gen||'m')===k}"><b>${n}</b></button>`).join('')}</div><p class="wzn" style="margin-top:14px">The club has both. You run this one, the other plays its own league and you decide how much the club puts into it.</p>`};
 const _a=wzAct;wzAct=function(a){if(a.startsWith('gen:')){SETUP.gen=a.slice(4);wzPan();wzPaint('gen');return}return _a.apply(this,arguments)}}
/* ---------- the other team ---------- */
const T2B=[['Hobby','Kit and a pitch',0,0],['Supported','Proper training',1,.09],['Serious','Paid players',2.6,.17],['Top','Full professionals',6,.26]],t2N=()=>wmOn()?'Men':'Women',t2Cost=()=>Math.round(T2B[t2S().bud][2]*700*Math.pow(1.55,5-t2S().lv)/50)*50;
function t2S(){if(!S.t2){const lv=Math.min(5,lvl()+(lvl()<4?1:0)),P=[];WMG=!wmOn();try{for(let i=0;i<14;i++){const p=mkPlayer(5000+i);p.id=5000+i;const b=(5-lv)*2.1;CK.forEach(k=>p.a[k]=Math.max(4,Math.round(p.a[k]+b)));p.nr=[1,2,4,5,3,6,8,10,7,9,11,12,15,14][i];p.fit=100;P.push(p)}}finally{WMG=null}
    S.t2={lv,bud:1,pl:P,str:strFor(lv,5)-.35,teams:null,last:null,seen:0,hist:[],g:[0,0,0,0,0],wk:0}}
  const t=S.t2;if(!t.teams||t.ss!==S.season){if(t.teams&&t.ss!==undefined){const T0=t2Table(),pos=T0.findIndex(x=>x.me)+1,res=pos<=2&&t.lv>1?'up':pos>=9&&t.lv<5?'down':'stay';t.hist.push({s:t.ss,lv:t.lv,pos,res});if(res==='up')t.lv--;if(res==='down')t.lv++}
    t.ss=S.season;t.wk=0;const r=rng(S.season*77+t.lv*5),L=LEAGUES[t.lv].filter(n=>n!==CLUB).map(n=>[n,r()]).sort((a,b)=>a[1]-b[1]).slice(0,9);t.teams=L.map(([n],i)=>({n,str:strFor(t.lv,i+1),P:0,Sp:0,G:0,A:0}));t.me={P:0,Sp:0,G:0,A:0}}return t}
const t2Table=()=>{const t=S.t2;return [{n:CLUB,me:1,...t.me},...t.teams].sort((a,b)=>b.P-a.P||(b.G-b.A)-(a.G-a.A)||b.G-a.G)};
/* one round, played while you play */
function t2Play(){const t=t2S();if(t.wk>=md())return null;t.wk=md();const o=t.teams[(md()+3)%9],hm=md()%2===0,me={str:t.str+(hm?.25:-.2)},h=aiG(me,o),a=aiG(o,me),pt=(x,g,b)=>{x.Sp++;x.G+=g;x.A+=b;x.P+=g>b?3:g===b?1:0};pt(t.me,h,a);pt(o,a,h);
  const rest=t.teams.filter(x=>x!==o);for(let i=0;i+1<rest.length;i+=2){const x=aiG(rest[i],rest[i+1]),y=aiG(rest[i+1],rest[i]);pt(rest[i],x,y);pt(rest[i+1],y,x)}
  t.g[h>a?0:h===a?1:2]++;t.g[3]+=h;t.g[4]+=a;const sc=[];for(let i=0;i<h;i++){const p=pick(t.pl.filter(q=>q.pos!=='GK').concat(t.pl.filter(q=>q.pos==='ST'),t.pl.filter(q=>q.pos==='ST')));p.gl=(p.gl||0)+1;sc.push(p.name.split(' ').pop())}
  if(h>a)S.fans=clamp(S.fans+1,0,100);t.str+=T2B[t.bud][3]*(1-(t.str-strFor(t.lv,1))*.04)-.045;t.last={h,a,o:o.n,hm,sc,pos:t2Table().findIndex(x=>x.me)+1};return t.last}
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);if(!S.club)return n;const t=t2S(),c=t2Cost(),g=Math.round((6-t.lv)*(6-t.lv)*160*(t.last&&t.last.h>t.last.a?1.35:1)*(.6+S.fans/120)/50)*50,k=t2N()+'’s team';if(c)S.fin.cost[k]=-c;S.fin.inc[k+' gate']=g;return n-c+g}}
function t2Page(){const t=t2S(),T0=t2Table(),pos=T0.findIndex(x=>x.me)+1,n=t2N(),L=t.last,sc=t.pl.slice().sort((a,b)=>(b.gl||0)-(a.gl||0))[0];
  openSheet(`<h2>Squad</h2>${sqTabs('w')}<div class="t2h"><div><small>${LVLN[t.lv]}</small><b>${ORD(pos)}</b></div><div><small>Record</small><b>${t.g[0]}-${t.g[1]}-${t.g[2]}</b></div><div><small>Goals</small><b>${t.g[3]}:${t.g[4]}</b></div></div>
   ${L?`<p class="sub" style="margin:10px 0 0">Last game: ${L.h}:${L.a} ${L.hm?'at home to':'away at'} ${esc(L.o)}${L.sc.length?` · ${esc(L.sc.slice(0,3).join(', '))}`:''}</p>`:''}
   <div class="gl"><span>Support from the club</span><span>${fmt(t2Cost())} a week</span></div><div class="t2b">${T2B.map((b,i)=>`<button data-t2="${i}" aria-pressed="${t.bud===i}"><b>${b[0]}</b><small>${b[1]}</small></button>`).join('')}</div>
   <p class="sub" style="margin:8px 0 0">More support makes the team stronger every week. Wins bring fans, higher leagues bring more gate money.</p>
   <div class="gl"><span>Table</span><span>top 2 go up</span></div><table>${T0.map((x,i)=>`<tr class="${x.me?'me':''}"><td>${i+1}</td><td>${esc(x.n)}</td><td class="n">${x.Sp}</td><td class="n">${x.G}:${x.A}</td><td class="n"><b>${x.P}</b></td></tr>`).join('')}</table>
   <div class="gl"><span>Players</span><span>${sc&&sc.gl?`top scorer ${esc(sc.name.split(' ').pop())}, ${sc.gl}`:''}</span></div><div class="t2p">${t.pl.map(p=>`<div><canvas data-t2p="${p.id}"></canvas><b>${esc(p.name.split(' ').pop())}</b><small>${p.pos} · ${ovr(p)}</small></div>`).join('')}</div><button class="btn ghost" data-close>Close</button>`,{full:true,scene:sceneAt(8,-2,{el:.95,zoom:.6,frac:.2})});
  card.querySelectorAll('canvas[data-t2p]').forEach(c=>putCanvas(c,portrait(t.pl.find(p=>p.id===+c.dataset.t2p),76,76)))}
const sqTabs=tab=>`<div class="tabs">${[['a','First team'],['w',t2N()],['j','Youth']].map(([k,n])=>`<button data-ktab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>`;
{const _k=kader;kader=function(tab){if(tab==='w')return t2Page();const r=_k.apply(this,arguments),t=card.querySelector('.tabs');if(t)t.outerHTML=sqTabs(tab||'a');return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-t2]');if(!b)return;e.stopPropagation();const y=card.scrollTop;t2S().bud=+b.dataset.t2;save();t2Page();card.scrollTop=y},true);
/* they train on the main pitch in the evening, when the first team has gone home */
const T2W={e:[],t:0};
function t2Tick(dt){const want=S.club&&!WZ&&S.slot===2&&S.day<4&&!CINE&&!MG.on&&!TR.on&&!TWU.busy;if(!want){if(T2W.e.length&&!CINE){T2W.e.forEach(mgKill);T2W.e=[]}return}
  if(!T2W.e.length){if(PAUSE)return;T2W.e=t2S().pl.slice(1,10).map((p,i)=>new Ent({kind:'w2',p,x:-30+i*1.2,z:21+i%2,speed:3+R()*1.2,look:kitLook(p)}));T2W.t=0}
  T2W.t-=dt;if(T2W.t<=0){T2W.t=1.5+R()*1.4;T2W.e.forEach(e=>{if(!e.ctl&&R()<.6)e.go(-12+R()*42,-17+R()*30)});const a=pick(T2W.e),b=pick(T2W.e.filter(x=>x!==a));if(a&&b&&a.x>-24&&b.x>-24)kickBall([a.x,a.z],[b.x,b.z],.6,.7)}}
{const _l=lifeTick;lifeTick=function(dt){const r=_l.apply(this,arguments);try{t2Tick(dt)}catch(e){}return r}}
{const _c=ctxFor;ctxFor=function(t){if(t&&t.kind==='w2'){const s=t2S();return {title:t.p.name,sub:`${t2N()}’s team · ${LVLN[s.lv]}`,acts:[['t2',t2N()+'’s team','Results & support',false]],main:'t2'}}return _c.apply(this,arguments)};const _d=doAct;doAct=function(a){if(a==='t2'){if(PAUSE)return;hideCtx();return t2Page()}return _d.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`.t2h{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.t2h div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07)}.t2h small{display:block;font:600 12.5px Barlow;color:var(--mut)}.t2h b{font:800 24px/1.1 'Barlow Condensed',Barlow}
.t2b{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t2b button{min-height:58px;padding:8px 12px;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(255,255,255,.05);color:inherit;text-align:left}.t2b b{display:block;font:800 16px Barlow}.t2b small{font:500 13px Barlow;color:var(--mut)}.t2b [aria-pressed=true]{background:#f3f5f4;color:#0b0d0c}.t2b [aria-pressed=true] small{color:#4c5551}
.t2p{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.t2p div{text-align:center}.t2p canvas{width:100%;height:auto;border-radius:12px}.t2p b{display:block;font:700 13.5px Barlow;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.t2p small{font:500 12.5px Barlow;color:var(--mut)}
#wiz .wzgn{display:grid;grid-template-columns:1fr 1fr;gap:10px}#wiz .wzgn button{height:64px;border:0;border-radius:16px;background:rgba(255,255,255,.16);color:#fff}#wiz .wzgn b{font:800 21px Barlow}#wiz .wzgn [aria-pressed=true]{background:#f3f5f4;color:#0b0d0c}`;document.head.appendChild(st)}
