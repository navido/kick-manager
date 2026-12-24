
/* Matchday: ticket prices per area, season tickets, catering, away end. Plus the tea hut (kiosk) on the grounds. */
const MDS=()=>{const d=S.matchday||(S.matchday={});if(!d.p)d.p={};if(!d.f)d.f={};if(d.kids===undefined)d.kids=0;if(d.away===undefined)d.away=.06;
  if(!d.st)d.st={price:0,hold:0,season:S.season,wave:md()>1||!!S.played};
  if(d.st.season!==S.season){d.st={price:d.st.price,hold:0,season:S.season,wave:false}}
  if(!d.hist)d.hist=[];return d};
const MDX={tab:'t'};
/* ---------- model ---------- */
const mdBase=()=>6+(5-lvl())*3.5;
const MD_AREAS=[{k:'ter',n:'Terrace',d:'Standing, the loud bit',m:1},{k:'seat',n:'Seats',d:'Back stand, west end, corners',m:1.2},{k:'main',n:'Main stand',d:'Best view, near the dugouts',m:1.5},{k:'wall',n:'The Wall',d:'The huge end stand',m:1.1},{k:'vip',n:'VIP boxes',d:'Glass boxes, food included',m:5}];
function mdCaps(){const U=S.up,w=U.st_wall||0,m=U.st_main||0,c={ter:2500+(w<2?[1500,9000][w]:0),seat:[0,3000,8500][U.st_back||0]+[0,4000][U.st_west||0]+(U.corners?6000:0),main:[0,3500,9000][m],wall:w>=2?24500:0,vip:0};
  if(m>=2){c.vip=600;c.main-=600}return c}
const mdFair=k=>{const a=MD_AREAS.find(x=>x.k===k);return Math.max(2,Math.round(mdBase()*a.m))};
const mdPrice=k=>{const d=MDS();return d.p[k]||mdFair(k)};
const mdF=r=>r<=1?1+(1-r)*.6:Math.max(.03,1-(r-1)*1.25);
const mdStFair=()=>Math.round(mdBase()*SEASON_MD/2*.72/5)*5;
const mdStPrice=()=>MDS().st.price||mdStFair();
function mdHomeOpp(){const m=md(),nx=home()&&!S.played?m:home()?m+2:m+1;return S.teams[1+((nx-1)%9)]}
function mdCalc(o){const d=MDS(),caps=mdCaps(),tot=Object.values(caps).reduce((a,b)=>a+b,0);o=o||mdHomeOpp();
  const derby=!!(S.rivals&&S.rivals.name&&o&&S.rivals.name===o.n),tb=table(),big=!!(md()>3&&o&&tb.indexOf(o)<=2&&tb.indexOf(o)>=0);
  const F=(S.teams[0].F||[]).slice(-5),form=F.reduce((a,x)=>a+(x==='S'?.04:x==='N'?-.04:0),0);
  let D=(typeof stadDemand==='function'?stadDemand():4000)*(1+form)*(derby?1.35:1)*(big?1.15:1)*(d.kids?1.08:1);
  /* away end is carved out of terrace, seats and the Wall, in proportion */
  const cap=Object.assign({},caps),pool=caps.ter+caps.seat+caps.wall;let awayCap=0;for(const k of ['ter','seat','wall']){const t=Math.round(tot*d.away*caps[k]/pool);cap[k]-=t;awayCap+=t}
  const homeCap=cap.ter+cap.seat+cap.main+cap.wall,hold=Math.min(d.st.hold||0,homeCap),holdIn=Math.round(hold*.92);
  const A={},rs=[];let crowd=0,gate=0,pay=0;const disc=d.kids?.94:1;
  for(const a of MD_AREAS){const c=cap[a.k];if(!c){A[a.k]=null;continue}const pr=mdPrice(a.k),r=pr/mdFair(a.k);let h=0,dem;
    if(a.k==='vip'){dem=c*(.45+.12*(5-lvl())+S.fans/250)*(derby?1.2:1)*mdF(r)}
    else{h=Math.round(holdIn*c/homeCap);dem=Math.max(0,D*c/homeCap-h)*mdF(r)}
    const n=Math.min(c,h+Math.round(dem)),pd=Math.max(0,n-h);A[a.k]={cap:c,n,hold:h,pay:pd,price:pr,fair:mdFair(a.k),r,inc:Math.round(pd*pr*disc)};crowd+=n;gate+=A[a.k].inc;pay+=pd;rs.push([r,pd||1])}
  const awPr=mdPrice(caps.seat?'seat':'ter'),awDem=Math.round((250+(5-lvl())*500+((o&&o.str)||10)*20)*(derby?2.4:1)*(big?1.3:1)),awN=Math.min(awayCap,awDem);
  A.away=awayCap?{cap:awayCap,n:awN,price:awPr,inc:Math.round(awN*awPr)}:null;crowd+=awN;gate+=A.away?A.away.inc:0;
  const rw=rs.reduce((a,x)=>a+x[1],0)||1,pi=rs.reduce((a,x)=>a+x[0]*x[1],0)/rw;
  const cat=mdCatCalc(crowd-(A.vip?A.vip.n:0),A.vip?A.vip.n:0);
  let mood=0;if(pi>1.5)mood-=3;else if(pi>1.3)mood-=2;else if(pi>1.15)mood-=1;else if(pi<.85)mood+=1;if(d.kids)mood+=1;if(cat.r>1.4)mood-=1;mood=clamp(mood,-4,2);
  return {A,cap:tot,crowd,gate,pay,hold,holdIn,derby,big,o,pi,cat,mood,D:Math.round(D)}}
/* ---------- catering ---------- */
const MD_FOOD=[{k:'pie',n:'Pie',e:'🥧',f:3.5,t:.16},{k:'saus',n:'Sausage roll',e:'🌭',f:4,t:.11},{k:'chips',n:'Chips',e:'🍟',f:3,t:.13},{k:'tea',n:'Tea',e:'🍵',f:2,t:.1},{k:'cof',n:'Coffee',e:'☕',f:2.5,t:.08},{k:'soft',n:'Soft drink',e:'🥤',f:2.5,t:.1},{k:'beer',n:'Beer',e:'🍺',f:5,t:.18}];
const MD_PREM=[{k:'fizz',n:'Sparkling wine',e:'🥂',f:12,t:.3},{k:'steak',n:'Steak dinner',e:'🥩',f:26,t:.35},{k:'wine',n:'Red wine',e:'🍷',f:9,t:.3}];
const mdFoodFair=it=>Math.round(it.f*(1+(5-lvl())*.15)*2)/2;
const mdFoodPrice=it=>MDS().f[it.k]||mdFoodFair(it);
const mdG=r=>r<=1?1+(1-r)*.5:Math.max(0,1-(r-1)*1.3);
function mdCatCalc(n,vip){let ph=0,pv=0,rr=0,rw=0;const rows={};
  MD_FOOD.forEach(it=>{const pr=mdFoodPrice(it),r=pr/mdFoodFair(it),tk=it.t*mdG(r);ph+=tk*pr;rr+=r*it.t;rw+=it.t;rows[it.k]={pr,r,tk,sold:Math.round(n*tk)}});
  if(vip)MD_PREM.forEach(it=>{const pr=mdFoodPrice(it),r=pr/mdFoodFair(it),tk=it.t*mdG(r);pv+=tk*pr;rows[it.k]={pr,r,tk,sold:Math.round(vip*tk)}});
  return {ph,pv,rows,r:rr/(rw||1),inc:Math.round((n*ph+vip*(ph+pv))*BAL.cat)}}
/* ---------- season tickets ---------- */
function mdStTarget(){const c=mdCaps(),nv=c.ter+c.seat+c.main+c.wall,r=mdStPrice()/mdStFair();return Math.round(Math.min(nv*.45,nv*.33*clamp(S.fans/70,.3,1.2)*mdF(r)))}
function mdStWave(){const d=MDS(),st=d.st;if(st.wave)return;st.wave=true;if(!st.price)st.price=mdStFair();const n=Math.max(0,mdStTarget()-st.hold);if(!n)return;st.hold+=n;const v=n*st.price;S.money+=v;st.inc=(st.inc||0)+v;S.log.unshift(`Season tickets: ${num(n)} sold for ${fmt(v)}.`);toast(`Season tickets: ${num(n)} sold · +${fmt(v)}`)}
const mdStTrickle=()=>{const d=MDS(),st=d.st;if(!st.wave||md()>3)return 0;return Math.max(0,Math.round((mdStTarget()-st.hold)*.35))};
/* ---------- hooks: gate uses our prices ---------- */
{const _g=stadGate;stadGate=function(){try{return mdCalc(home()&&!S.played?opp():undefined).crowd}catch(e){return _g.apply(this,arguments)}}}
{const _y=ticketYield;ticketYield=function(){try{const c=mdCalc(home()&&!S.played?opp():undefined);return c.crowd?c.gate/c.crowd:0}catch(e){return _y.apply(this,arguments)}}}
{const _f=finishMatch;finishMatch=function(){const isH=M&&home();let snap=null;if(isH){try{mdStWave();snap=mdCalc(M.opp||opp())}catch(e){snap=null}}
  const r=_f.apply(this,arguments);
  if(isH&&snap&&M){const d=MDS(),cat=snap.cat.inc;S.money+=cat;M.inc=(M.inc||0)+cat;M.cat=cat;d.catWeek=(d.catWeek||0)+cat;S.fans=clamp(S.fans+snap.mood,0,100);
    d.last={wk:S.week,season:S.season,opp:snap.o?snap.o.n:'',crowd:snap.crowd,cap:snap.cap,hold:snap.holdIn,gate:M.inc-cat,cat,tot:M.inc,mood:snap.mood,ph:Math.round((snap.cat.ph)*100)/100,derby:snap.derby,res:`${M.h}:${M.a}`,
      areas:Object.fromEntries(Object.entries(snap.A).filter(x=>x[1]).map(([k,v])=>[k,[v.n,v.cap]]))};d.hist.unshift(d.last);d.hist=d.hist.slice(0,6);
    if(snap.mood<0)S.log.unshift(`Fans grumble about matchday prices (fans ${snap.mood}).`);save()}
  return r}}
/* ---------- kiosk (tea hut) ---------- */
const KI_ITEMS=[{k:'pie',n:'Pie',e:'🥧',f:3,t:.34},{k:'tea',n:'Tea',e:'🍵',f:1.5,t:.42},{k:'cof',n:'Coffee',e:'☕',f:2,t:.26},{k:'bap',n:'Bacon bap',e:'🥪',f:3.5,t:.2},{k:'cake',n:'Cake slice',e:'🍰',f:2.5,t:.16}];
const KI_Q=[{n:'Basic',d:'Cheap stock',v:1,c:.32},{n:'Homemade',d:'+15% visitors',v:1.15,c:.42},{n:'Deluxe',d:'+30% visitors, fans +1/wk',v:1.3,c:.55}];
const KIS=()=>{const k=S.kiosk||(S.kiosk={});if(!k.p)k.p={};if(k.q===undefined)k.q=1;if(!k.sp)k.sp=['pie','tea','bap','cake','cof'];if(k.sel===undefined)k.sel=Math.min(S.day,4);return k};
const kiFair=it=>Math.round(it.f*(1+(5-lvl())*.12)*2)/2;
const kiPrice=it=>KIS().p[it.k]||kiFair(it);
function kiCalc(){const K=KIS(),q=KI_Q[K.q],vd=Math.round((20+S.fans*1.6)*(S.up.fanzone?1.3:1)*(1+(5-lvl())*.3)*q.v);let rev=0,rr=0,rw=0;const days=[];
  for(let d=0;d<5;d++){let r=0;KI_ITEMS.forEach(it=>{const pr=kiPrice(it),sp=K.sp[d]===it.k,p=sp?pr*.8:pr,ra=pr/kiFair(it);r+=vd*it.t*mdG(ra)*(sp?1.8:1)*p;if(!d){rr+=ra*it.t;rw+=it.t}});days.push(Math.round(r));rev+=r}
  rev=Math.round(rev);const cost=Math.round(rev*q.c),ri=rr/rw;let mood=K.q===2?1:0;if(ri>1.4)mood-=1;
  return {vd,vis:vd*5,rev,cost,net:rev-cost,days,ri,mood}}
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);let add=0;try{const k=kiCalc();S.fin.inc['Kiosk']=k.rev;S.fin.cost['Kiosk supplies']=-k.cost;add+=k.net;
  const d=MDS();if(d.catWeek){S.fin.inc['Catering']=d.catWeek;add+=d.catWeek}const t=mdStTrickle();if(t){S.fin.inc['Season tickets']=t*d.st.price;add+=t*d.st.price}}catch(e){}return n+add}}
{const _t=weekTick;weekTick=function(){const d=MDS(),cw=d.catWeek||0,tr=mdStTrickle();let k=null;try{k=kiCalc()}catch(e){}
  const r=_t.apply(this,arguments);S.money-=cw;d.catWeek=0;if(tr){d.st.hold+=tr;d.st.inc=(d.st.inc||0)+tr*d.st.price}
  if(k){const K=KIS();K.last={wk:S.week,vis:k.vis,rev:k.rev,net:k.net};if(k.mood)S.fans=clamp(S.fans+k.mood,0,100)}return r}}
/* ---------- UI ---------- */
(function(){const css=`
.mdp .hero{border-radius:22px;padding:16px;margin:4px 0 12px;background:linear-gradient(140deg,color-mix(in srgb,var(--cc1,#2a6) 55%,#0d1110),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.1)}
.mdp .k{font:700 11px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.mdp .bigN{font:800 44px/1 'Barlow Condensed',Barlow;font-variant-numeric:tabular-nums}
.mdp .bigN small{font:700 16px Barlow;color:rgba(255,255,255,.55);margin-left:4px}
.mdp .fill{height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin:10px 0 12px}.mdp .fill i{display:block;height:100%;background:#fff;border-radius:6px;transition:width .4s}
.mdp .tri{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mdp .tri div{background:rgba(0,0,0,.22);border-radius:14px;padding:8px 10px}.mdp .tri b{display:block;font:800 19px 'Barlow Condensed',Barlow;font-variant-numeric:tabular-nums}
.mdp .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.mdp .chip{font:700 11px Barlow;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.12)}
.mdp .chip.good{background:rgba(33,208,122,.2);color:#7cf0b4}.mdp .chip.bad{background:rgba(255,75,62,.22);color:#ffb3ad}.mdp .chip.hot{background:#ffd23f;color:#1b1405}
.mdp .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:rgba(22,26,25,.94);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:4px;margin-bottom:12px;position:sticky;top:54px;z-index:2;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.mdp .tabs button{border:0;background:none;color:rgba(255,255,255,.6);font:800 13px Barlow;min-height:38px;border-radius:10px}
.mdp .tabs button[aria-pressed=true]{background:#fff;color:#111}
.mdp .ar{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:12px;margin-bottom:8px}
.mdp .arh{display:flex;align-items:center;gap:10px}.mdp .arh .nm{flex:1;min-width:0}.mdp .arh .nm b{display:block;font:800 17px Barlow}.mdp .arh .nm small{display:block;color:rgba(255,255,255,.55);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mdp .em{font-size:24px;width:36px;text-align:center}
.mdp .stp{display:flex;align-items:center;gap:2px;background:rgba(0,0,0,.3);border-radius:99px;padding:3px}
.mdp .stp button{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font:800 18px Barlow}
.mdp .stp button:active{transform:scale(.9)}.mdp .stp b{min-width:58px;text-align:center;font:800 17px Barlow;font-variant-numeric:tabular-nums}
.mdp .meta{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.6);margin-top:8px}
.mdp .mini{height:6px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:6px;display:flex}.mdp .mini i{height:100%}
.mdp .fair{color:rgba(255,255,255,.5)}.mdp .over{color:#ff8a80}.mdp .under{color:#7cf0b4}
.mdp .tg{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:12px;color:#fff;font:inherit;margin-bottom:8px}
.mdp .tg .nm{flex:1}.mdp .tg b{display:block;font:800 16px Barlow}.mdp .tg small{color:rgba(255,255,255,.55);font-size:12px}
.mdp .sw2{width:50px;height:30px;border-radius:99px;background:rgba(255,255,255,.18);position:relative;flex:none;transition:background .2s}.mdp .sw2:after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}
.mdp .sw2.on{background:#21d07a}.mdp .sw2.on:after{left:23px}
.mdp .seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin-top:8px}.mdp .seg button{border:1px solid rgba(255,255,255,.12);background:none;color:#fff;border-radius:12px;min-height:40px;font:800 14px Barlow}.mdp .seg button small{display:block;font:600 10px Barlow;color:rgba(255,255,255,.55)}
.mdp .seg button[aria-pressed=true]{background:#fff;color:#111;border-color:#fff}.mdp .seg button[aria-pressed=true] small{color:#555}
.mdp .gl2{font:800 12px Barlow;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5);margin:16px 2px 8px}
.mdp .rep{display:grid;grid-template-columns:1fr auto;gap:8px 12px;font-size:15px}.mdp .rep b{font-variant-numeric:tabular-nums;text-align:right}.mdp .rep .tt{border-top:1px solid rgba(255,255,255,.15);padding-top:8px;font-weight:800}
.mdp .hrow{display:flex;justify-content:space-between;font-size:13px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.07);color:rgba(255,255,255,.75)}
.mdp .days{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.mdp .days button{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);border-radius:14px;color:#fff;padding:8px 2px;font:inherit;text-align:center}
.mdp .days button b{display:block;font:800 12px Barlow;letter-spacing:.08em;color:rgba(255,255,255,.6)}.mdp .days button span{font-size:22px;display:block;margin:2px 0}.mdp .days button small{font-size:10px;color:rgba(255,255,255,.55)}
.mdp .days button[aria-pressed=true]{border-color:#ffd23f;background:rgba(255,210,63,.14)}.mdp .days button.today b{color:#ffd23f}
.mdp .pk{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.mdp .pk button{border:1px solid rgba(255,255,255,.14);background:none;color:#fff;border-radius:99px;padding:6px 10px;font:700 13px Barlow}.mdp .pk button[aria-pressed=true]{background:#ffd23f;color:#1b1405;border-color:#ffd23f}
.mdp .say2{font:600 italic 18px/1.35 Barlow;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.07);border-left:4px solid #ffd23f;margin-bottom:8px}
.mdp .lock{opacity:.5;pointer-events:none}
.mdp .btn{margin-top:10px}`;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)})();
const mdStep=(id,val,lbl)=>`<div class="stp"><button data-md="${id}:-1" aria-label="Lower">−</button><b>${lbl||fmt(val)}</b><button data-md="${id}:1" aria-label="Raise">+</button></div>`;
const mdRc=r=>r>1.15?'over':r<.88?'under':'fair';
const mdMood=m=>m>0?`<span class="chip good">Fans +${m} per home game</span>`:m<0?`<span class="chip bad">Fans ${m} per home game</span>`:`<span class="chip">Fans happy with prices</span>`;
function mdPage(){const d=MDS(),c=mdCalc(),o=c.o,hm=home()&&!S.played,m=md();
  const wk=hm?'this Saturday':`week ${S.week+(home()?2:1)}`;
  const fill=Math.round(c.crowd/c.cap*100);
  let h=`<div class="mdp"><h2>Matchday</h2><p class="sub">${esc(S.club.stadium)} · next home game ${wk} vs <b>${esc(o?o.n:'?')}</b></p>
  <div class="hero"><div class="k">Expected crowd</div><div class="bigN">${num(c.crowd)}<small>/ ${num(c.cap)}</small></div>
   <div class="fill"><i style="width:${fill}%"></i></div>
   <div class="tri"><div><span class="k">Gate</span><b>${fmt(c.gate)}</b></div><div><span class="k">Catering</span><b>${fmt(c.cat.inc)}</b></div><div><span class="k">Total</span><b>${fmt(c.gate+c.cat.inc)}</b></div></div>
   <div class="chips">${mdMood(c.mood)}${c.derby?'<span class="chip hot">Derby · +35% demand</span>':''}${c.big?'<span class="chip hot">Big game</span>':''}${c.hold?`<span class="chip">${num(c.hold)} season tickets</span>`:''}<span class="chip">${fill}% full</span></div></div>
  <div class="tabs">${[['t','Tickets'],['c','Catering'],['s','Season'],['r','Report']].map(([k,n])=>`<button data-mdtab="${k}" aria-pressed="${MDX.tab===k}">${n}</button>`).join('')}</div>`;
  if(MDX.tab==='t'){
    MD_AREAS.forEach(a=>{const x=c.A[a.k];if(!x)return;const pf=x.n/x.cap*100,hf=x.hold/x.cap*100;
      h+=`<div class="ar"><div class="arh"><div class="nm"><b>${a.n}</b><small>${a.d}</small></div>${mdStep('p:'+a.k,x.price)}</div>
      <div class="mini"><i style="width:${hf}%;background:#7aa7ff"></i><i style="width:${pf-hf}%;background:${pf>=99?'#21d07a':'#fff'}"></i></div>
      <div class="meta"><span>${num(x.n)} / ${num(x.cap)}${x.hold?` · ${num(x.hold)} season`:''}</span><span class="${mdRc(x.r)}">fair ${fmt(x.fair)} · ${fmt(x.inc)}</span></div></div>`});
    if(c.A.away){const x=c.A.away;h+=`<div class="ar"><div class="arh"><div class="nm"><b>Away end</b><small>Visitors from ${esc(o?o.n:'?')} pay ${fmt(x.price)}</small></div></div>
      <div class="mini"><i style="width:${x.n/x.cap*100}%;background:#ff8a6a"></i></div><div class="meta"><span>${num(x.n)} / ${num(x.cap)}</span><span>${fmt(x.inc)}</span></div>
      <div class="seg">${[[.03,'3%'],[.06,'6%'],[.1,'10%'],[.15,'15%']].map(([v,l])=>`<button data-md="away:${v}" aria-pressed="${Math.abs(d.away-v)<.001}">${l}<small>${num(Math.round(c.cap*v))}</small></button>`).join('')}</div></div>`}
    h+=`<button class="tg" data-md="kids:1"><span class="nm"><b>Kids & concessions</b><small>6% off tickets · more families come · fans +1</small></span><span class="sw2 ${d.kids?'on':''}"></span></button>
    <button class="btn ghost" data-md="reset:t">Back to fair prices</button>`}
  if(MDX.tab==='c'){const C=c.cat;
    h+=`<div class="ar"><div class="arh"><div class="nm"><b>${fmtP(Math.round(C.ph*100)/100)} per fan</b><small>Average spend at the stands</small></div><div style="text-align:right"><b style="font:800 20px Barlow">${fmt(C.inc)}</b><small style="display:block;color:rgba(255,255,255,.55);font-size:12px">per home game</small></div></div></div>
    <div class="gl2">Food & drink stands</div>`;
    const row=it=>{const x=C.rows[it.k],fair=mdFoodFair(it);return `<div class="ar"><div class="arh"><span class="em">${it.e}</span><div class="nm"><b>${it.n}</b><small class="${mdRc(x.r)}">fair ${fmtP(fair)} · ${Math.round(x.tk*100)} per 100 fans</small></div>${mdStep('f:'+it.k,x.pr,fmtP(x.pr))}</div></div>`};
    MD_FOOD.forEach(it=>h+=row(it));
    if(c.A.vip){h+=`<div class="gl2">VIP menu · ${num(c.A.vip.n)} guests · ${fmtP(Math.round(C.pv*100)/100)} extra each</div>`;MD_PREM.forEach(it=>h+=row(it))}
    else h+=`<p class="sub">Build the main stand to level 2 for VIP boxes and a premium menu.</p>`;
    h+=`<button class="btn ghost" data-md="reset:c">Back to fair prices</button>`}
  if(MDX.tab==='s'){const st=d.st,open=!st.wave||m<=3,tg=mdStTarget(),pr=mdStPrice(),r=pr/mdStFair();
    h+=`<div class="ar"><div class="arh"><div class="nm"><b>Season ticket</b><small class="${mdRc(r)}">fair ${fmt(mdStFair())} · ${SEASON_MD/2} home games</small></div><div class="${open?'':'lock'}">${mdStep('st',pr)}</div></div>
     <div class="meta"><span>Sold ${num(st.hold)}</span><span>${open?`At this price: ${num(tg)} holders`:'Sales closed'}</span></div>
     <div class="mini"><i style="width:${Math.min(100,st.hold/Math.max(1,tg)*100)}%;background:#7aa7ff"></i></div></div>
    <div class="ar" style="font-size:14px;line-height:1.45;color:rgba(255,255,255,.8)">${!st.wave?`<b style="color:#fff">Sales open.</b> Fans buy at the first home game of the season.`:open?`<b style="color:#fff">Late sales open</b> until week ${S.ss+2}. Some fans still buy each week.`:`<b style="color:#fff">Sales closed.</b> Set next season's price now.`}
     <br>Season tickets pay up front: guaranteed money. Those fans pay no gate on matchday.</div>
    <div class="tri" style="margin-top:4px"><div class="ar" style="margin:0"><span class="k">Holders</span><b>${num(st.hold)}</b></div><div class="ar" style="margin:0"><span class="k">Earned</span><b>${fmt(st.inc||0)}</b></div><div class="ar" style="margin:0"><span class="k">Per game</span><b>${num(Math.round(st.hold*.92))}</b></div></div>`}
  if(MDX.tab==='r'){const L=d.last;
    if(!L)h+=`<div class="ar" style="color:rgba(255,255,255,.7)">No home game yet. Play one and the report shows up here.</div>`;
    else{h+=`<div class="gl2">Last home game · week ${L.wk}</div><div class="ar"><div style="font:800 20px Barlow;margin-bottom:10px">${esc(CLUB)} ${L.res} ${esc(L.opp)}${L.derby?' <span class="chip hot" style="font-size:11px;padding:3px 8px;border-radius:99px;vertical-align:middle">Derby</span>':''}</div>
      <div class="rep"><span>Crowd</span><b>${num(L.crowd)} / ${num(L.cap)}</b><span>Season ticket holders</span><b>${num(L.hold)}</b><span>Gate</span><b>${fmt(L.gate)}</b><span>Catering (${fmtP(L.ph)} a head)</span><b>${fmt(L.cat)}</b><span class="tt">Total</span><b class="tt">${fmt(L.tot)}</b><span>Fan mood from prices</span><b>${L.mood>0?'+':''}${L.mood}</b></div></div>`;
      if(L.areas){h+=`<div class="ar">${Object.entries(L.areas).map(([k,[n,cp]])=>`<div class="meta" style="margin:0 0 2px"><span>${k==='away'?'Away end':MD_AREAS.find(a=>a.k===k).n}</span><span>${num(n)} / ${num(cp)}</span></div><div class="mini" style="margin:0 0 8px"><i style="width:${n/cp*100}%;background:#fff"></i></div>`).join('')}</div>`}
      if(d.hist.length>1){h+=`<div class="gl2">Earlier</div>`+d.hist.slice(1).map(x=>`<div class="hrow"><span>Wk ${x.wk} · ${esc(x.opp)}</span><span>${num(x.crowd)} · ${fmt(x.tot)}</span></div>`).join('')}}}
  h+=`<button class="btn ghost" data-md="build">Build the stadium</button></div>`;
  const sc=card.scrollTop,re=PAGE.on&&sheet.classList.contains('on')&&card.querySelector('.mdp');
  openPage(h,{back:'Grounds',scene:sceneAt(STX,STZ,{el:.8,zoom:.62,frac:.2})});if(re){card.scrollTop=sc;card.style.animation='none'}else card.style.animation=''}
const fmtP=v=>'£'+(Math.round(v*100)%100?v.toFixed(2):v);
function mdAct(a){const d=MDS(),[k,x,y]=a.split(':');
  if(k==='p'){const f=mdFair(x),st=Math.max(1,Math.round(f*.05));d.p[x]=clamp(mdPrice(x)+st*(+y),1,f*3)}
  if(k==='f'){const it=[...MD_FOOD,...MD_PREM].find(i=>i.k===x),st=it.f>=9?1:.5;d.f[x]=clamp(Math.round((mdFoodPrice(it)+st*(+y))*2)/2,.5,mdFoodFair(it)*3)}
  if(k==='st'){const f=mdStFair();d.st.price=clamp(mdStPrice()+5*(+y),5,f*3)}
  if(k==='away')d.away=+x;
  if(k==='kids')d.kids=d.kids?0:1;
  if(k==='reset'){if(x==='t')d.p={};else d.f={}}
  if(k==='build'){closeSheet().then(()=>ausbau('st_main'));return}
  save();mdPage()}
/* ---------- kiosk page ---------- */
const KI_DAYS=['Mon','Tue','Wed','Thu','Fri'];
function kiGossip(){const c=mdCalc(),it=KI_ITEMS.find(i=>kiPrice(i)/kiFair(i)>1.3),best=S.players.slice().sort((a,b)=>ovr(b)-ovr(a))[0],o=c.o,L=[
  '“The bus? My grandad took it to his wedding.”','“The pies are better than the defence today.”','“Saturday will be packed. I can feel it in my bones.”'];
  if(best)L.push(`“If ${esc(best.name.split(' ').slice(-1)[0])} keeps it up, a big club will snap him up.”`);
  if(o)L.push(`“${esc(o.n)}? We'll have them. Mark my words.”`);
  if(c.derby)L.push(`“Derby week. My blood pressure can't take it.”`);
  if(c.pi>1.25)L.push(`“${fmt(c.A.ter?c.A.ter.price:mdBase())} for the terrace? I'll watch from the hill.”`);
  if(c.pi<.9)L.push('“Cheap tickets this season. Fair play to the club.”');
  if(it)L.push(`“${fmtP(kiPrice(it))} for a ${it.n.toLowerCase()}? Daylight robbery.”`);
  if(S.fans>70)L.push('“Whole town is talking about us. Never seen it like this.”');
  if(S.moral<40)L.push('“The lads look flat in training. Something is off.”');
  return pick(L)}
function kiPage(gos){const K=KIS(),k=kiCalc(),today=S.day<5?S.day:-1;
  let h=`<div class="mdp"><h2>Tea Hut</h2><p class="sub">Open Mon–Fri for fans who come to watch training.</p>
  <div class="hero"><div class="k">This week</div><div class="bigN">${fmt(k.net)}<small>profit</small></div>
   <div class="tri" style="margin-top:12px"><div><span class="k">Visitors</span><b>${num(k.vis)}</b></div><div><span class="k">Sales</span><b>${fmt(k.rev)}</b></div><div><span class="k">Supplies</span><b>${fmt(k.cost)}</b></div></div>
   <div class="chips">${k.mood>0?'<span class="chip good">Fans +1 a week</span>':k.mood<0?'<span class="chip bad">Fans −1 a week: too pricey</span>':'<span class="chip">Fair prices</span>'}${K.last?`<span class="chip">Last week ${fmt(K.last.net)}</span>`:''}</div></div>
  <div class="gl2">Daily special · 20% off, sells double</div>
  <div class="days">${KI_DAYS.map((n,i)=>{const it=KI_ITEMS.find(x=>x.k===K.sp[i])||KI_ITEMS[0];return `<button data-ki="day:${i}" aria-pressed="${K.sel===i}" class="${i===today?'today':''}"><b>${i===today?'TODAY':n}</b><span>${it.e}</span><small>${fmt(k.days[i])}</small></button>`}).join('')}</div>
  <div class="pk">${KI_ITEMS.map(it=>`<button data-ki="sp:${it.k}" aria-pressed="${K.sp[K.sel]===it.k}">${it.e} ${it.n}</button>`).join('')}</div>
  <div class="gl2">Menu</div>
  ${KI_ITEMS.map(it=>{const pr=kiPrice(it),f=kiFair(it),r=pr/f;return `<div class="ar"><div class="arh"><span class="em">${it.e}</span><div class="nm"><b>${it.n}</b><small class="${mdRc(r)}">fair ${fmtP(f)} · ~${num(Math.round(k.vd*it.t*mdG(r)*5))} a week</small></div>${mdStep('kp:'+it.k,pr,fmtP(pr))}</div></div>`}).join('')}
  <div class="gl2">Ingredients</div>
  <div class="seg">${KI_Q.map((q,i)=>`<button data-ki="q:${i}" aria-pressed="${K.q===i}">${q.n}<small>${q.d}</small></button>`).join('')}</div>
  <div class="gl2">Overheard at the counter</div>
  <div class="say2">${gos||kiGossip()}</div>
  <button class="btn ghost" data-ki="gos">Listen in again</button></div>`;
  const sc=card.scrollTop,re=PAGE.on&&sheet.classList.contains('on')&&card.querySelector('.mdp');
  openPage(h,{back:'Grounds',scene:sceneAt(-24,36,{el:.8,zoom:.32,frac:.2})});if(re){card.scrollTop=sc;card.style.animation='none'}else card.style.animation=''}
function kiAct(a){const K=KIS(),[k,x,y]=a.split(':');let gos=card.querySelector('.say2')?card.querySelector('.say2').innerHTML:null;
  if(k==='day')K.sel=+x;if(k==='sp')K.sp[K.sel]=x;if(k==='q')K.q=+x;if(k==='gos')gos=kiGossip();
  if(k==='kp'){const it=KI_ITEMS.find(i=>i.k===x);K.p[x]=clamp(Math.round((kiPrice(it)+.5*(+y))*2)/2,.5,kiFair(it)*3)}
  save();kiPage(gos)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-md],[data-mdtab],[data-ki]');if(!t||!sheet.classList.contains('on'))return;e.preventDefault();e.stopPropagation();
  if(t.dataset.mdtab){MDX.tab=t.dataset.mdtab;card.scrollTop=Math.min(card.scrollTop,card.querySelector('.tabs').offsetTop-60);return mdPage()}
  if(t.dataset.md)return mdAct(t.dataset.md);if(t.dataset.ki)return kiAct(t.dataset.ki)},true);
/* ---------- context bars ---------- */
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(c&&t&&t.key==='stadium'){c.acts=c.acts.filter(a=>a[0]!=='matchday');c.acts.unshift(['matchday','Matchday','Tickets & catering',false])}
  if(c&&t&&t.key==='kiosk'){c.acts=c.acts.filter(a=>a[0]!=='kiosk'&&a[0]!=='gossip');c.acts.unshift(['kiosk','Kiosk','Menu & prices',false],['gossip','Gossip','What the fans say',false]);c.sub=`Pies, tea, gossip · ${fmt(kiCalc().net)} a week`}return c}}
{const _d=doAct;doAct=function(a){if(a==='matchday'){if(PAUSE)return;MDX.tab='t';return mdPage()}if(a==='kiosk'){if(PAUSE)return;return kiPage()}return _d.apply(this,arguments)}}
