/* ===== Training week: the planner behind "Plan". Next runs the planned slot, Skip to Saturday runs the rest (z_week.js) ===== */
const TWI={
  d:{n:'Duels',tr:1,l:[1,2,3.4]},k:{n:'Passing',tr:1,l:[1,2,3.4]},t:{n:'Shooting',tr:1,l:[1,2,3.4]},c:{n:'Team play',tr:1,l:[1,2,3.4]},
  set:{n:'Set pieces',d:'Threat + Defence, better on Saturday',l:1,col:'#ffc43a',give:{t:.4,d:.4},fit:-4},
  tac:{n:'Tactics',d:'Creativity, better on Saturday',l:.5,col:'#ffc43a',give:{k:.35,d:.25},fit:-2},
  gym:{n:'Gym',d:'Defence XP, fitness −5',l:1.5,col:'#d7dde0',give:{d:.4,t:.2},fit:-5},
  vid:{n:'Video',d:'Study the opponent, legs rest',l:0,col:'#d7dde0',give:{k:.3,d:.25},fit:3,lock:()=>S.up.video?'':'Needs the video room'},
  rec:{n:'Recovery',d:'Fitness +20 for everyone',l:-2,col:'#7fd4f2',fit:20},
  free:{n:'Free time',d:'Fitness +6, trust +',l:-1,col:'#aab4b0',fit:6,heart:.15},
  fam:{n:'Family day',d:'Morale +6, trust ++, no XP',l:-1.5,col:'#ff8a7e',fit:6,heart:.6,moral:6,fans:1,pts:{c:20}},
  out:{n:'Team outing',d:'Chemistry, morale +3',l:0,col:'#ff8a7e',give:{c:.7},fit:-1,moral:3,cost:1},
  open:{n:'Open training',d:'Fans +3, some Chemistry',l:1,col:'#c9b6ff',give:{c:.4},fit:-4,fans:3,media:1},
  yth:{n:'Youth session',d:'Youngsters learn a lot',l:.5,col:'#c9b6ff',lock:()=>S.up.jugend?'':'Needs the youth pitch'}};
const TWP={set:'<path d="M5 21V4l11 4-11 4"/><circle cx="17" cy="18" r="3"/>',tac:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3M10 9l-3 3M13 15c3 0 4-2 4-6M15 10l2-2 2 2"/>',gym:'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',vid:'<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10 9l5 2.5-5 2.5zM8 21h8"/>',
  rec:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',free:'<path d="M3 18V8M3 14h18v4M21 14a4 4 0 0 0-4-4H9v4"/>',fam:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="11" r="2"/><path d="M3 20c0-4 2-6 5-6s5 2 5 6M14 20c0-3 1-4 3-4s3 1 3 4"/>',out:'<path d="M5 8h11v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM16 11h2a2 2 0 0 1 0 5h-2M8 4v1M12 4v1"/>',open:'<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M17 5a3.5 3.5 0 0 1 0 6M22 21v-2a4 4 0 0 0-3-3.8"/>',yth:'<path d="M12 21V11M12 13c-5 0-7-3-7-7 5 0 7 3 7 7zM12 11c0-3 2-5 7-5 0 4-2 6-7 6"/>',
  bus:'<path d="M4 5h16v11H4zM4 11h16M7 19v-3M17 19v-3"/>',fly:'<path d="M21 3L3 11l6 3 3 7z"/><path d="M9 14l5-5"/>',hot:'<path d="M4 21V4h11v17M15 10h5v11M8 8h3M8 12h3M8 16h3M2 21h20"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',dot:'<circle cx="12" cy="12" r="3"/>'};
const twSvg=(k,s)=>`<svg viewBox="0 0 24 24" width="${s||20}" height="${s||20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TWP[k]||TWP.dot}</svg>`;
const twIcon=(k,s)=>CK.includes(k)?stIc(k,Math.round(s*.72)).replace(/margin-right:\d+px/,'margin-right:0'):twSvg(k,s);
const TWT={bal:['Balanced','Everything a bit'],atk:['Attack week','Shooting, passing'],def:['Defence week','Duels, set pieces'],light:['Light week','Fresh legs'],last:['Copy last week','Same as before'],co:['Assistant plans it','20 % fewer points']};
const TWTG={bal:'k1 d1 gym t1 c1 tac d1 k1 rec c1 t1 free set free free',atk:'t1 k1 gym t2 c1 tac k1 t1 rec t1 k1 free set rec free',def:'d1 c1 gym d2 k1 tac d1 c1 rec d1 t1 free set rec free',light:'k0 c0 free d0 t0 rec c0 tac free k0 rec free set free free'};
const TW_INT=['Light','Normal','Hard'],TW_OUT=[0,8000,5000,3000,1500,800],TW_BON=.25;
const TWU={i:1,sel:-1,busy:0,t:0,kids:null,done:null};
const twParse=s=>s.split(' ').map(w=>w==='-'?null:/^[dktc]\d$/.test(w)?{k:w[0],i:+w[1]}:{k:w});
const twNow=()=>S.day*3+S.slot;
/* ---- the plan of this week ---- */
function twS(){let w=S.tw;if(!w||!Array.isArray(w.g)||w.g.length!==15)w=S.tw={w:S.week,g:twParse(TWTG.bal),last:null,done:[]};
  if(w.w!==S.week){w.last=(w.shape||w.g).map(x=>x&&Object.assign({},x));w.w=S.week;w.done=[]}
  if(!w.done)w.done=[];if(S.day<5)w.shape=w.g.map(x=>x&&Object.assign({},x));twTrip();return w}
/* what the calendar has already taken: nx=1 looks at next week */
function twHome(nx){let m=md()+(nx?1:0);if(m>SEASON_MD)m=1;return m%2===1}
function twOpp(nx){let m=md()+(nx?1:0);if(m>SEASON_MD)return null;return S.teams[1+((m-1)%9)]}
function twBooked(nx){const t=S.leisure&&S.leisure.trip,m=md()+(nx?1:0);return t&&t.md===m?t.mode:null}
function twBlock(i,nx){const l=lvl();if(twHome(nx))return i===14&&l===1?{k:'hot',n:'Team hotel',d:'Quiet night, fresh legs'}:null;
  const b=twBooked(nx);if(b==='camp'&&i>=11)return {k:i===11?'bus':'hot',n:i===11?'To the camp':'Training camp',d:'Booked by you'};
  if(l<=2&&i>=13)return i===13?{k:'fly',n:'Flight',d:'Team flies out'}:{k:'hot',n:'Hotel',d:'Night near the ground'};
  if(i===14&&(l===3||b==='hotel'))return {k:'bus',n:'Travel & hotel',d:'Night near the ground'};return null}
function twBad(k,i,nx){const T0=TWI[k];if(!T0)return 'x';if(T0.tr&&i%3===2&&!S.up.flutlicht)return 'Needs floodlights';return T0.lock?T0.lock():''}
function twItem(i,nx){if(twBlock(i,nx))return null;const x=twS().g[i];return x&&!twBad(x.k,i,nx)?x:null}
/* higher leagues always sleep near the away ground: the club books it, the bill comes with the weekly finances */
function twTrip(){try{if(home()||lvl()>3||S.day>=5||typeof lzS!=='function')return;const L=lzS(),A=lzAway();if(!A||!A.now)return;let t=L.trip;if(!t||t.md!==A.m||t.used)t={md:A.m,mode:'hotel',mus:null,film:null,seats:[],paid:0,used:0};else if(t.auto||t.mode!=='bus')return;
  const old=t.paid||0;t.mode='hotel';t.paid=lzTripFx(t,A).cost;t.auto=1;t.autoc=Math.max(0,t.paid-old);L.trip=t}catch(e){}}
function twTravel(){if(!S.club)return 0;twS();if(home())return lvl()===1?6000:0;const t=S.leisure&&S.leisure.trip;return t&&t.md===md()&&t.auto?t.autoc||0:0}
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);let v=0;try{v=twTravel()}catch(e){}if(v&&S.fin)S.fin.cost.Travel=-v;return n-v}}
/* ---- numbers ---- */
const twLoadOf=x=>{if(!x)return -.5;const l=TWI[x.k].l;return Array.isArray(l)?l[x.i===undefined?1:x.i]:l};
function twLoad(nx){let s=0;for(let i=0;i<15;i++){const b=twBlock(i,nx);s+=b?-.5:twLoadOf(twItem(i,nx))}return Math.max(0,s)}
const twLoadTxt=l=>l>21?['Too much','var(--acc)','Tired legs, players get hurt']:l>17?['Heavy','var(--warn)','Some injury risk']:l>7?['Good','var(--ok)','Fresh for Saturday']:['Easy','#7fd4f2','Very fresh, little progress'];
function twMul(c){const st=c==='c'?'lounge':UNIT[c].st,l=S.up[st]||0;return (1+.25*l*(l>=UP[st].lv.length?1.33:1))*(1+[0,.1,.2,.35][S.up.rasen||0]+(S.up.tribuene||0)*.05)*(c==='k'||c==='c'?1+.15*(S.up.smallpitch||0):1)}
/* skipped sessions are run by the assistant: they get little out of the facilities, as before */
const TW_SK=.08;
const twV=(p,c,f,sk)=>p.a[c]/3*(sk?1+(twMul(c)-1)*TW_SK:twMul(c))*(.55+p.heart*.07)*(.5+p.fit/200)*f;
const twF=x=>TWI[x.k].tr?[.65,1,1.45][x.i===undefined?1:x.i]*(1+TW_BON)*(x.a?.8:1):(x.a?.8:1);
function twGiveOf(x){const T0=TWI[x.k];return T0.tr?{[x.k]:1}:T0.give||{}}
function twEst(nx){const o={d:0,k:0,t:0,c:0},ps=allPlayers().filter(p=>!p.inj);for(let i=nx||S.day>=5?0:twNow();i<15;i++){const x=twItem(i,nx);if(!x)continue;const g=twGiveOf(x);for(const c in g)ps.forEach(p=>o[c]+=twV(p,c,g[c]*twF(x)));const q=TWI[x.k].pts;if(q)for(const c in q)o[c]+=q[c]}return o}
/* ---- run one slot without pictures. Adds to tot, returns nothing ---- */
function twDo(x,tot,sk){const T0=TWI[x.k],g=twGiveOf(x),f=twF(x),ps=allPlayers().filter(p=>!p.inj),hard=T0.tr?(x.i===undefined?1:x.i):0;
  for(const c in g)ps.forEach(p=>{const v=Math.max(g[c]<.5?0:1,Math.round(twV(p,c,g[c]*f*(.8+R()*.4),sk)));if(v){let q=v*1.4;if(T0.tr&&typeof gdXpMul==='function')q*=gdXpMul(c);xpGain(p,c,q);tot[c]+=v}});
  if(T0.tr)ps.forEach(p=>{const w=CK.indexOf(x.k);if(p.promise===w||p.wish===w){p.heart=clamp(p.heart+2,0,10);p.wish=-1;p.promise=null}p.push=0;p.fit=clamp(p.fit-[3,10,18][hard],0,100);
    if(hard===2&&R()<.05-(S.up.rasen||0)*.012-(S.up.gym>=5?.012:0)){p.inj=2+Math.floor(R()*4);S.log.unshift(`${p.name} got injured in training.`)}});
  else if(T0.fit)allPlayers().forEach(p=>p.fit=clamp(p.fit+T0.fit+(x.k==='rec'&&S.up.gym>=4?8:0),0,100));
  if(T0.pts)for(const c in T0.pts)tot[c]+=T0.pts[c];if(x.k==='rec')tot.c+=4;
  if(T0.heart)allPlayers().forEach(p=>p.heart=clamp(p.heart+T0.heart,0,10));if(T0.moral)S.moral=clamp(S.moral+T0.moral,0,100);
  if(T0.fans){const n=twS().done.filter(q=>q&&q.v===x.k).length;S.fans=clamp(S.fans+Math.round(T0.fans/(1+n)),0,100)}if(T0.media)S.media=clamp(S.media+T0.media,0,100);
  if(T0.cost&&!S.cheat)S.money-=TW_OUT[lvl()];
  if(x.k==='yth'){S.youth.forEach(p=>xpGain(p,pick(CK),24*(S.up.akademie?2:1)));tot.k+=6}
  if(x.k==='set'||x.k==='tac'||x.k==='vid'){const w=twS();if(!w.bon||w.bon.md!==md())w.bon={md:md(),set:0,tac:0,vid:0};w.bon[x.k]++}
  if(T0.tr)twOver(hard)}
/* a week that is too heavy costs somebody now and then */
function twOver(hard){const l=twLoad();if(l<=17||!hard)return;if(R()<(l-17)*.02){const p=pick(allPlayers().filter(q=>!q.inj));if(p){p.inj=2+Math.floor(R()*3);S.log.unshift(`${p.name} pulled a muscle. The week was too heavy.`)}}}
/* ---- remember what really happened ---- */
{const _l=logPlan;logPlan=function(type,cat){const r=_l.apply(this,arguments);try{if(S.day<5){const w=twS(),i=twNow(),x=twItem(i);w.done[i]={v:cat||type,i:type==='train'?TR.int:TWU.di};
   if(type==='train'&&TR.on&&TR.queue){/* a session that was in the plan works better */
     if(x&&x.k===cat){const f=(1+TW_BON)*(x.a?.8:1)-1;TR.queue.forEach(q=>{const e=Math.round(q.v*f);if(e){if(e>0)xpGain(q.p,cat,e*1.4);q.v+=e}})}twOver(TR.int)}}}catch(e){console.error(e)}return r}}
/* ---- Next: run what is planned ---- */
{const _n=nextBtn;nextBtn=function(){if(PAUSE||!S.club)return _n.apply(this,arguments);if(TWU.busy){const f=TWU.done;clearTimeout(TWU.t);if(f)f();return}
  if(S.day>=5)return _n.apply(this,arguments);
  if(TR.on){/* second tap: finish the running session */if(performance.now()-TR.t0<900)return;TR.queue.forEach(q=>{TR.sum=(TR.sum||0)+q.v});TR.queue=[];TR.dur=0;hud();return}
  const i=twNow(),b=twBlock(i),x=twItem(i);
  if(flNow())return flTravel();
  if(b){twShow(b.n,b.d);logPlan('travel');return twWait(1300)}
  if(!x)return _n.apply(this,arguments);
  if(TWI[x.k].cost&&!S.cheat&&S.money<TW_OUT[lvl()]){toast('No money for the outing. Free time instead.');return _n.apply(this,arguments)}
  if(TWI[x.k].tr){TR.int=x.i===undefined?1:x.i;hideCtx();return startTraining(x.k)}
  const tot={d:0,k:0,t:0,c:0};UPS=[];twDo(x,tot);const up=UPS;UPS=null;logPlan(x.k);twShow(TWI[x.k].n,TWI[x.k].d);const e=T.st&&T.st.co&&T.st.co.G.visible?T.st.co:T.me;let n=0;CK.forEach(c=>{const v=Math.round(tot[c]);if(v>0)setTimeout(()=>gainAt(e,c,v),200+160*n++)});
  if(up.length)setTimeout(()=>toast(`${up[0][0].name.split(' ').pop()}: ${CAT[up[0][1]].n} ${up[0][0].a[up[0][1]]}${up.length>1?` · ${up.length-1} more improved`:''}`),700);
  if(x.k==='fam')return twFamily();twWait(1500)}}
function twShow(a,b){hideCtx();slotFx(a,b)}
function twWait(ms,end){TWU.busy=1;TWU.done=()=>{TWU.busy=0;TWU.done=null;if(end)end();endSlot()};TWU.t=setTimeout(()=>{const f=()=>{if(!TWU.busy)return;if(TR.on){TWU.busy=0;TWU.done=null;if(end)end();return}if(PAUSE){TWU.t=setTimeout(f,400);return}TWU.done()};f()},ms)}
/* family day: children run over the pitch for a few seconds */
function twFamily(){try{if(!TWU.kids)TWU.kids=Array.from({length:12},(_,i)=>{const r=rng(i*31+5),big=i>8,e=new Ent({kind:'ex',id:'kid'+i,name:'Family',role:'Family',noPick:1,speed:big?2.2:3.6+r()*1.6,x:-20+i*2,z:24,look:{shirt:['#ff8f2e','#3fd0e8','#ff7eb6','#ffd23a','#f4f4f2',CC[0]][i%6],shorts:['#263238','#3b5ea8','#7a4a34'][i%3],track:big?1:0,skin:SKIN[Math.floor(r()*SKIN.length)],hair:HAIR[Math.floor(r()*HAIR.length)],hs:Math.floor(r()*4),scale:big?.95:.58+r()*.14,w:i%2,sd:i+90}});return e});
   TWU.kids.forEach((e,i)=>showEnt(e,-16+(i%6)*8+R()*3,16+R()*4));const run=()=>{if(!TWU.busy)return;TWU.kids.forEach((e,i)=>{if(i>8&&R()<.7)return;e.go(-14+R()*44,-14+R()*26)});TWU.kt=setTimeout(run,1700)};
   allPlayers().forEach((p,i)=>{const e=T.pl[p.id];if(e&&e.G.visible&&!e.away&&!e.hold)e.go(-8+(i%8)*5,-6+Math.floor(i/8)*8)});const q=DC.run,z=CAM.zoom;if(!q){CAM.focus=[8,2];CAM.zoom=Math.min(z,.7)}
   twWait(6500,()=>{clearTimeout(TWU.kt);TWU.kids.forEach(e=>hideEnt(e,OUT[0],OUT[1]));if(!q){CAM.focus=null;CAM.zoom=z}});run()}catch(e){console.error(e);TWU.busy=0;twWait(1200)}}
/* ---- Skip to Saturday: the same plan, all at once ---- */
autoWeek=function(){if(S.day>=5||TWU.busy||TR.on)return;closeSheet().then(()=>simRequest('week',()=>{const tot={k:0,t:0,d:0,c:0},did={};let as=0;UPS=[];twS();const inj0=new Set(allPlayers().filter(p=>p.inj).map(p=>p.id)),hurt=new Set();
  const note=n=>did[n]=(did[n]||0)+1;
  let trip=0;while(S.day<5){const i=twNow(),b=twBlock(i),x=twItem(i);if(flNow()){trip=1;break}
    if(b){note(b.n);logPlan('travel')}
    else if(x&&!(TWI[x.k].cost&&!S.cheat&&S.money<TW_OUT[lvl()])){if(x.a)as++;twDo(x,tot,1);note(TWI[x.k].n);TWU.di=TWI[x.k].tr?(x.i===undefined?1:x.i):undefined;if(TWI[x.k].tr)logPlan('auto',x.k);else logPlan(x.k);TWU.di=undefined}
    else note('Free time');
    allPlayers().forEach(p=>{if(p.inj&&!inj0.has(p.id))hurt.add(p.name)});
    S.slot++;if(S.slot>2){S.slot=0;newDay(true)}}
  const ups=UPS;UPS=null;placeForSlot(false);setLight(lightFor());for(const c in tot)tot[c]=Math.round(tot[c]);PAUSE=false;hud();save();const any=Object.keys(did).length;if(any)flWeek({did,tot,ups,hurt:[...hurt]});
  if(trip)flWait(any?3400:50);else slotFx('Saturday',home()?'Matchday · home game':'Matchday · away at '+apPlace(opp().n))}))};
/* ---- Saturday: what the week was good for ---- */
{const _l=log0;log0=function(){const r=_l.apply(this,arguments);try{if(!M||M.twDone)return r;M.twDone=1;const b=S.tw&&S.tw.bon;
  if(b&&b.md===md()){if(b.set){M.os-=.12*Math.min(2,b.set);mlog('Set pieces look sharp. They worked on them all week.')}if(b.tac){M.chem=Math.min(1,M.chem+.012*Math.min(3,b.tac));mlog('Everyone knows the plan from the tactics board.')}if(b.vid)M.os-=.06*Math.min(2,b.vid)}
  if(home()&&lvl()===1){M.xi.forEach(s=>s.e=clamp(s.e+2,40,106));mlog('A quiet night in the team hotel. Fresh legs.')}}catch(e){console.error(e)}return r}}
/* ---- the page ---- */
const TWL={solo:['1-on-1','dot'],regen:['Recovery','rec'],sponsor:['Sponsor','dot'],scout:['Youth','yth'],auto:['Training','dot'],fans:['Fans','open'],press:['Press','dot'],video:['Video','vid'],travel:['Travel','bus']};
function twAsst(){const L=CK.slice().sort((a,b)=>S.pts[a]-S.pts[b]),q=[L[0],L[1],L[2],L[0],L[3],L[1],L[2],L[0]],ps=S.players,fit=ps.reduce((a,p)=>a+p.fit,0)/Math.max(1,ps.length),n=fit<62?0:1,g=[];let j=0;
  for(let i=0;i<15;i++){const s=i%3,d=Math.floor(i/3);g.push(d===4?{k:['set','rec','free'][s]}:s===2?{k:['gym',S.up.video?'vid':'tac','rec','free'][d]}:{k:q[j++],i:n})}return g.map(x=>Object.assign(x,{a:1}))}
function twCell(i,nx){const now=!nx&&S.day<5&&i===twNow(),past=!nx&&(S.day>=5||i<twNow()),b=twBlock(i,nx),w=twS();
  if(past){const q=w.done[i],v=q&&q.v,T0=TWI[v],L=TWL[v];return `<div class="twc past${T0&&T0.tr?' tr':''}" style="--tc:${T0?(T0.tr?CAT[v].c:T0.col):'#8e9792'}">${v?twIcon(T0?v:L?L[1]:'dot',18):''}<b>${T0?T0.n:L?L[0]:'Free'}</b>${T0&&T0.tr&&q.i!==undefined?twPip(q.i):''}</div>`}
  if(b)return `<div class="twc blk${now?' now':''}">${twIcon(b.k,18)}<b>${b.n}</b></div>`;
  const x=twItem(i,nx);if(!x)return `<button class="twc emp${now?' now':''}" data-tw="cell:${i}" aria-label="Plan ${DAYS[Math.floor(i/3)]} ${SLOTN[i%3]}"><em>+</em></button>`;
  const T0=TWI[x.k];return `<button class="twc${T0.tr?' tr':''}${now?' now':''}" data-tw="cell:${i}" style="--tc:${T0.tr?CAT[x.k].c:T0.col}">${twIcon(x.k,18)}<b>${T0.n}</b>${T0.tr?twPip(x.i===undefined?1:x.i):''}</button>`}
const twPip=n=>`<span class="twp" title="${TW_INT[n]}">${[0,1,2].map(j=>`<i class="${j<=n?'on':''}"></i>`).join('')}</span>`;
function twHtml(){const nx=S.day>=5,w=twS(),l=twLoad(nx),L=twLoadTxt(l),e=twEst(nx),o=twOpp(nx),hm=twHome(nx),dv=lvl(),tc=nx?0:twTravel();
  const row=d=>{if(d===5){const sat=!nx&&S.day===5;return `<div class="twr wk${sat?' td':''}"><span class="twd">Sat</span><div class="twm"><b>${hm?'Home':'Away'}${o?' vs '+esc(o.n):''}</b><small>${hm?'Match at '+esc(S.club.stadium||'the ground'):dv>3?'Bus leaves in the morning':'Match, straight from the hotel'}</small></div></div>`}
    if(d===6)return `<div class="twr wk${!nx&&S.day===6?' td':''}"><span class="twd">Sun</span><div class="twm q"><b>Rest day</b><small>Press conference in the clubhouse</small></div></div>`;
    return `<div class="twr${!nx&&S.day===d?' td':''}"><span class="twd">${DAYS[d].slice(0,3)}</span>${[0,1,2].map(s=>twCell(d*3+s,nx)).join('')}</div>`};
  return `<h2>Training week</h2><p class="sub">Week ${S.week+(nx?1:0)} · ${hm?'Home':'Away'}${o?' vs '+esc(o.n):''}. Tap a slot to change it.</p>
  <div class="twk"><div class="twl"><span>Week load</span><b style="color:${L[1]}">${L[0]}</b><small>${L[2]}</small></div><div class="twbar"><i style="width:${Math.min(100,l/26*100)}%;background:${L[1]}"></i></div>
   <div class="twe">${CK.map(k=>`<div>${stIc(k,13)}<b>+${num(e[k])}</b><small>${CAT[k].n}</small></div>`).join('')}</div></div>
  <div class="twg"><div class="twr hd"><span></span><small>Morning</small><small>Afternoon</small><small>Evening</small></div>${[0,1,2,3,4,5,6].map(row).join('')}</div>
  ${tc?`<p class="twn">Travel and hotel this week: ${fmt(tc)}, paid with the weekly bills.</p>`:''}
  <div class="gl"><span>Start from a template</span></div><div class="twt">${Object.entries(TWT).map(([k,[n,d]])=>`<button data-tw="tpl:${k}" ${k==='last'&&!w.last?'disabled':''}><b>${n}</b><small>${k==='last'&&!w.last?'From week 2':d}</small></button>`).join('')}</div>
  <p class="twn">Planned slots run by themselves. Next only skips ahead. Planned training gives ${Math.round(TW_BON*100)} % more. You can always do something else instead. The plan carries over to the next week.</p>
  ${S.day<5?`<button class="btn" data-autoweek="1" style="margin-top:14px">Skip to Saturday</button><p class="twn" style="text-align:center">Skipping is quicker. Leading sessions yourself earns more, above all with good facilities.</p>`:''}<button class="btn ghost" data-close>Close</button>`}
calendar=function(){TWU.sel=-1;twS();save();openPage(twHtml(),{back:'Grounds'})};
function twPaint(){const y=card.scrollTop;card.innerHTML='<div class="grab"></div>'+twHtml();card.scrollTop=y}
/* the picker slides up over the plan */
function twPick(i){const nx=S.day>=5;TWU.sel=i;const x=twItem(i,nx),used=twS().g.some((q,j)=>q&&q.k==='fam'&&j!==i&&!twBlock(j,nx))||(!nx&&twS().done.some(q=>q&&q.v==='fam'));if(x&&TWI[x.k].tr)TWU.i=x.i===undefined?1:x.i;let el=$('#twpk');if(!el){el=document.createElement('div');el.id='twpk';sheet.appendChild(el)}
  const tile=k=>{const T0=TWI[k],bad=twBad(k,i,nx)||(k==='fam'&&used?'Once a week':''),on=x&&x.k===k;return `<button data-tw="set:${k}" class="${on?'on':''}" style="--tc:${T0.tr?CAT[k].c:T0.col}" ${bad?'disabled':''}>${twIcon(k,22)}<b>${T0.n}</b><small>${bad||(T0.tr?CAT[k].n:k==='out'?`${fmt(TW_OUT[lvl()])}, Chemistry`:T0.d)}</small></button>`};
  el.innerHTML=`<div class="twv" data-tw="x"></div><div class="twpb"><div class="twhd"><div><b>${DAYS[Math.floor(i/3)]}</b><small>${SLOTN[i%3]}</small></div><button data-tw="x" aria-label="Close">${twSvg('x',18)}</button></div>
   <div class="tws"><div class="twi">${TW_INT.map((n,j)=>`<button data-tw="int:${j}" aria-pressed="${TWU.i===j}">${n}${twPip(j)}</button>`).join('')}</div><p class="twn" id="twin">${twInt()}</p>
   <div class="twx four">${CK.map(tile).join('')}</div><div class="twx">${Object.keys(TWI).filter(k=>!TWI[k].tr).map(tile).join('')}<button data-tw="set:-" style="--tc:#8e9792">${twSvg('x',22)}<b>Leave empty</b><small>Decide on the day</small></button></div></div></div>`;el.className='on'}
const twInt=()=>['Light: 65 % points, fitness −3','Normal: full points, fitness −10','Hard: 145 % points, fitness −18, injury risk'][TWU.i];
function twOff(){const el=$('#twpk');if(!el||!el.className)return;el.className='on out';setTimeout(()=>{if(el.className==='on out'){el.className='';el.innerHTML=''}},200)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tw]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();const [a,v]=b.dataset.tw.split(':'),w=twS();
  if(a==='x')return twOff();if(a==='cell')return twPick(+v);
  if(a==='int'){TWU.i=+v;const x=w.g[TWU.sel],nx=S.day>=5;if(x&&TWI[x.k].tr&&twItem(TWU.sel,nx)){x.i=+v;delete x.a;save();hud();twPaint()}$('#twpk').querySelectorAll('[data-tw^="int:"]').forEach((q,j)=>q.setAttribute('aria-pressed',j===+v));$('#twin').textContent=twInt();return}
  if(a==='set'){const i=TWU.sel;if(i<0)return;w.g[i]=v==='-'?null:TWI[v].tr?{k:v,i:TWU.i}:{k:v};twOff();save();hud();return twPaint()}
  if(a==='tpl'){const nx=S.day>=5,from=nx?0:twNow(),g=v==='last'?w.last:v==='co'?twAsst():twParse(TWTG[v]);if(!g)return;const past=w.g.slice(0,from);w.g=g.map((x,i)=>i<from?past[i]:x&&Object.assign({},x));/* one family day only */if(!nx&&w.done.some(q=>q&&q.v==='fam'))w.g.forEach((x,i)=>{if(i>=from&&x&&x.k==='fam')w.g[i]={k:'free'}});
    save();hud();toast(`${TWT[v][0]} set`);return twPaint()}},true);
/* a league side does not drive on the morning of the match */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lz="mode:bus"]');if(!b||lvl()>3)return;e.preventDefault();e.stopPropagation();toast('In this division the team always stays overnight.')},true);
{const _c=closeSheet;closeSheet=function(){const el=$('#twpk');if(el){el.className='';el.innerHTML=''}return _c.apply(this,arguments)}}
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(c&&t&&t.kind==='st'&&t.id==='co'){const i=c.acts.findIndex(a=>a[0]==='autoweek');if(i>=0)c.acts.splice(i,1,['twplan','Week plan','Open',false])}return c}}
{const _d=doAct;doAct=function(a){if(a==='twplan'){if(PAUSE)return;hideCtx();return calendar()}return _d.apply(this,arguments)}}
/* ---- the planned slot is written on the Next button ---- */
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);try{const nb=$('#nextBtn'),sp=nb.querySelector('span'),on=S.club&&S.day<5;nb.classList.toggle('twn2',!!on);if(on){const i=twNow(),b=twBlock(i),x=twItem(i);sp.innerHTML=`Next<small style="color:${x?(TWI[x.k].tr?CAT[x.k].c:TWI[x.k].col):'rgba(255,255,255,.6)'}">${b?b.n.split(' ')[0]:x?TWI[x.k].n:'Free'}</small>`}}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`
#nextBtn.twn2 svg{width:16px;height:16px}#nextBtn.twn2{gap:1px}#nextBtn.twn2 span{line-height:1.12;text-align:center}#nextBtn.twn2 small{display:block;font:800 11px/1.15 Barlow;white-space:nowrap}
.twk{background:rgba(255,255,255,.06);border-radius:16px;padding:12px 14px;margin:10px 0 14px}.twl{display:flex;align-items:baseline;gap:8px;font:600 13px Barlow;color:rgba(255,255,255,.7)}.twl b{font:800 20px 'Barlow Condensed',Barlow}.twl small{margin-left:auto;font:600 12px Barlow;color:rgba(255,255,255,.62);text-align:right}
.twbar{height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0 10px}.twbar i{display:block;height:100%;border-radius:4px;transition:width .35s}
.twe{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.twe div{min-width:0;font-size:0}.twe b{font:800 18px 'Barlow Condensed',Barlow;color:#fff}.twe small{display:block;font:600 11.5px Barlow;color:rgba(255,255,255,.65);margin-top:1px}
.twg{display:grid;gap:5px}.twr{display:grid;grid-template-columns:36px repeat(3,minmax(0,1fr));gap:5px;align-items:stretch}.twr.hd small{font:700 12px Barlow;color:rgba(255,255,255,.6);text-align:center}.twd{align-self:center;font:800 16px 'Barlow Condensed',Barlow;color:rgba(255,255,255,.75)}.twr.td .twd{color:var(--warn)}
.twc{position:relative;min-height:62px;min-width:0;border:1px solid rgba(255,255,255,.09);border-radius:12px;background:rgba(255,255,255,.07);color:var(--tc,#d7dde0);padding:7px 3px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:inherit;text-align:center}
.twc b{font:700 13px/1.05 Barlow;color:#fff;max-width:100%}.twc.tr{background:color-mix(in srgb,var(--tc) 17%,rgba(20,24,24,.9));border-color:color-mix(in srgb,var(--tc) 38%,transparent)}
.twc.now{box-shadow:0 0 0 2px var(--warn)}.twc.past{opacity:.5;border-style:solid;background:rgba(255,255,255,.04)}.twc.blk{background:repeating-linear-gradient(135deg,rgba(255,196,58,.13) 0 7px,rgba(255,196,58,.05) 7px 14px);border-color:rgba(255,196,58,.3);color:var(--warn)}.twc.emp{border:1.5px dashed rgba(255,255,255,.22);background:none}.twc.emp em{font:400 24px/1 Barlow;color:rgba(255,255,255,.55)}button.twc:active{transform:scale(.96)}
.twp{display:flex;gap:2px}.twp i{width:9px;height:3px;border-radius:2px;background:rgba(255,255,255,.22)}.twp i.on{background:#fff}
.twm{grid-column:span 3;border-radius:12px;padding:9px 12px;background:rgba(33,208,122,.15);border:1px solid rgba(33,208,122,.32)}.twm.q{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.09)}.twm b{display:block;font:700 14px/1.2 Barlow}.twm small{display:block;font:500 12.5px/1.25 Barlow;color:rgba(255,255,255,.68)}
.twn{font:500 13px/1.4 Barlow;color:rgba(255,255,255,.66);margin:10px 0 0}
.twt{display:grid;grid-template-columns:1fr 1fr;gap:7px}.twt button{min-height:54px;text-align:left;border:1px solid var(--line);border-radius:13px;background:var(--pan2);color:#fff;padding:8px 12px;font:inherit}.twt b{display:block;font:700 14.5px/1.15 Barlow}.twt small{display:block;font:500 12.5px Barlow;color:rgba(255,255,255,.62)}.twt button:disabled{opacity:.45}
.twdid{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.twdid span{font:600 13px Barlow;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.09)}.twdid b{margin-left:5px;color:var(--warn)}
#twpk{display:none;position:absolute;inset:0;z-index:6}#twpk.on{display:block}#twpk .twv{position:absolute;inset:0;background:rgba(5,7,7,.55);animation:tin .2s}#twpk .twpb{position:absolute;left:0;right:0;bottom:0;max-height:88%;display:flex;flex-direction:column;background:#171c1c;border-radius:22px 22px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.5);animation:twup .28s cubic-bezier(.2,.8,.2,1);color:#fff}#twpk.out .twpb{transform:translateY(100%);transition:transform .2s ease-in}#twpk.out .twv{opacity:0;transition:opacity .2s}
@keyframes twup{from{transform:translateY(60%);opacity:.4}to{transform:none;opacity:1}}
#twpk .twhd{display:flex;justify-content:space-between;align-items:center;padding:13px 16px 9px}#twpk .twhd b{font:800 24px/1 'Barlow Condensed',Barlow}#twpk .twhd small{font:600 14px Barlow;color:rgba(255,255,255,.66);margin-left:8px}#twpk .twhd button{width:44px;height:44px;margin:-4px -8px -4px 0;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center}
#twpk .tws{overflow-y:auto;padding:0 16px calc(18px + env(safe-area-inset-bottom,0px))}#twpk .twi{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08)}#twpk .twi button{min-height:44px;border:0;border-radius:10px;background:none;color:#fff;font:700 14px Barlow;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}#twpk .twi button[aria-pressed=true]{background:#f3f5f4;color:#0b0d0c}#twpk .twi [aria-pressed=true] .twp i{background:rgba(0,0,0,.2)}#twpk .twi [aria-pressed=true] .twp i.on{background:#0b0d0c}#twpk .twn{margin:7px 2px 10px}
#twpk .twx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:12px}#twpk .twx.four{grid-template-columns:repeat(4,minmax(0,1fr))}#twpk .twx button{min-width:0;min-height:84px;border:1px solid rgba(255,255,255,.1);border-radius:13px;background:rgba(255,255,255,.06);color:var(--tc);padding:9px 5px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;text-align:center}#twpk .twx.four button{background:color-mix(in srgb,var(--tc) 16%,transparent);border-color:color-mix(in srgb,var(--tc) 36%,transparent)}
#twpk .twx b{font:700 13.5px/1.1 Barlow;color:#fff}#twpk .twx small{white-space:normal;max-width:100%;font:500 12px/1.2 Barlow;color:rgba(255,255,255,.68)}#twpk .twx.four small{font-size:11.5px}#twpk .twx button.on{box-shadow:0 0 0 2px #fff}#twpk .twx button:disabled{opacity:.42}
@media (prefers-reduced-motion:reduce){#twpk .twpb,#twpk .twv{animation:none}}`;document.head.appendChild(st)}
