
/* Transfer market: scouted market, agents, negotiations with clubs and agents, wage budget, press rumours, incoming bids */
const AGENTS=[['Rex Calloway','shark'],['Mona Feld','fair'],['Vic Tarrant','shark'],['Priya Shah','fair'],['Old Tommy Briggs','friend'],['Lena Vos','fair'],['Duke Marlow','shark'],['Sal Okafor','friend']];
const AGT={shark:{n:'Shark',pat:2,greed:1.45,fee:.12},fair:{n:'Fair',pat:3,greed:1.2,fee:.07},friend:{n:'Old friend',pat:4,greed:1.05,fee:.04}};
const ROLES=[['star','Key player',.86],['start','Starter',.93],['rot','Rotation',1],['squad','Squad player',1.12]];
const valFor=p=>{const o=ovr(p),aF=p.age<21?1.45:p.age<24?1.2:p.age<29?1:p.age<32?.7:.4;return Math.max(5e3,Math.round(25e3*Math.pow(1.085,o-66)*aF*(1+(p.pot-14)*.04)/1e3)*1e3)};
const salFor=p=>p.young&&!p.signed?60:Math.round((valFor(p)*.005+100)/10)*10;
function wageBill(){return 1500+allPlayers().reduce((s,p)=>s+(p.sal||salFor(p)),0)}
function wageCap(){const T0=S.tm||{};const b=T0.capBase||wageBill();return Math.round(b*1.3*(.85+S.fans/220)/1.077*Math.pow(1.7,(T0.capLv||lvl())-lvl())/100)*100}
function tmEnsure(){if(!S.tm)S.tm={pool:[],neg:null,news:[],short:[],bids:[],nextId:2000,gen:0};allPlayers().forEach(p=>{if(p.sal==null)p.sal=salFor(p);if(p.cy==null)p.cy=1+(p.id%3)});if(!S.tm.capBase){S.tm.capBase=wageBill();S.tm.capLv=lvl()}
  if(!S.tm.pool.length)tmRefill(34)}
function tmClubs(lv){return (LEAGUES[lv]||[]).filter(n=>n!==CLUB)}
function tmMake(){const T0=S.tm,id=T0.nextId++,r=rng(id*131+S.week*7);const L=clamp(lvl()+[-1,0,0,0,1,1][Math.floor(r()*6)],1,5),free=r()<.14;
  const p=mkPlayer(id);p.id=id;p.young=false;const b=(5-L)*2.4+(r()-.4)*3;CK.forEach(k=>p.a[k]=Math.max(3,Math.round(p.a[k]+b)));p.age=18+Math.floor(r()*16);p.pot=Math.max(p.pot,Math.round(12+(5-L)*1.6+r()*5));
  if(free)p.age=Math.max(p.age,27);p.club=free?null:pick(tmClubs(L));p.clv=L;const ag=AGENTS[Math.floor(r()*AGENTS.length)];p.agent={n:ag[0],t:ag[1]};p.val=valFor(p);p.sal=salFor(p);p.cy=1+Math.floor(r()*3);
  p.listed=!free&&r()<.25;p.need=r()*.3;p.fit=100;p.heart=3;p.wish=-1;p.nr=0;return p}
function tmRefill(n){for(let i=0;i<n;i++)S.tm.pool.push(tmMake())}
function tmFind(id){return S.tm.pool.find(p=>p.id===id)||allPlayers().find(p=>p.id===id)}
function tmInterest(p){let s=60;s-=Math.max(0,lvl()-p.clv)*28;s+=Math.max(0,p.clv-lvl())*12;s+=(S.fans-50)*.3;const pos=table().findIndex(t=>t.n===CLUB)+1;s+=(6-pos)*2;s+=Object.values(S.up).reduce((a,v)=>a+v,0)*.6;if(!p.club)s+=10;if(p.age>30)s+=8;return clamp(Math.round(s),0,100)}
const intTxt=v=>v>=70?['Keen','var(--ok)']:v>=45?['Open','var(--warn)']:v>=25?['Unsure','#ff9f5a']:['Not interested','var(--acc)'];
const mpor=(p,w,h)=>`<canvas data-mpor="${p.id}" style="width:${w}px;height:${h}px;border-radius:10px"></canvas>`;
function tmPaint(){card.querySelectorAll('canvas[data-mpor]').forEach(c=>{const p=tmFind(+c.dataset.mpor);if(p)putCanvas(c,portrait(p,+c.style.width.replace('px','')||48,+c.style.height.replace('px','')||48))})}
function tmNews(txt,kind){S.tm.news.unshift({w:S.week,t:txt,k:kind||'rumour'});S.tm.news=S.tm.news.slice(0,30)}
let TMV={tab:'market',pos:'all',sort:'ovr'};



function tmOffer(id){const n=S.tm.neg,p=tmFind(id);if(!n||!p)return;const f=n.fee;if(!S.cheat&&f>S.money){n.say='“Come back when you have the money.”';return tmNego(id)}
  const m=n.minFee;if(f>=m){n.stage='agent';n.say=`“Deal at ${fmt(f)} with ${esc(p.club)}. Now convince me.”`;tmNews(`${p.club} accept a ${fmt(f)} bid from ${CLUB} for ${p.name}.`,'rumour');return tmNego(id)}
  n.pat-=f<m*.6?2:1;if(n.pat<=0){S.tm.neg=null;tmNews(`${p.club} end talks with ${CLUB} over ${p.name}.`,'club');tmMsg('Talks are off','“We are done here.”',p.club,'Back to the market','tab:market');return}
  const ctr=Math.round((m*1.05+f)/2/1e3)*1e3;n.say=f<m*.6?`“Is that a joke? We want ${fmt(ctr)}.”`:`“Close. Make it ${fmt(ctr)} and we talk.”`;n.minFee=Math.min(m,ctr);n.fee=ctr;tmNego(id)}
function tmTerms(id){const n=S.tm.neg,p=tmFind(id);if(!n||!p)return;const role=ROLES.find(r=>r[0]===n.role),it=tmInterest(p);
  const need=n.ask*role[2]*(1-(n.years-2)*.04)*(1-(it-50)/400);const wb=wageBill()+n.wage;
  if(wb>wageCap()&&!S.cheat){n.say=`The chairman calls: “${fmt(wb)} a week in wages? Not with my money.”`;return tmNego(id)}
  if(n.wage>=need){const fee=n.fee||0,tot=fee+n.afee;if(!S.cheat&&tot>S.money){n.say='“Fee plus my cut. You do not have it.”';return tmNego(id)}tmSign(p,fee,n);return}
  n.apat--;if(n.apat<=0){S.tm.neg=null;tmNews(`${p.name} turns down ${CLUB}.`,'club');tmMsg('He said no','“My client has other options.”',p.agent.n,'Back to the market','tab:market');return}
  const ctr=Math.round((need*1.04+n.wage)/2/10)*10;n.say=p.agent.t==='shark'?`“${fmt(ctr)} a week, plus he starts. Take it or leave it.”`:p.agent.t==='friend'?`“For you, ${fmt(ctr)}. He just wants to play.”`:`“We are close. ${fmt(ctr)} a week works.”`;n.wage=ctr;tmNego(id)}
function tmSign(p,fee,n){if(S.players.length>=24){n.say='Your squad is full (24). Sell or release someone first.';return tmNego(p.id)}
  if(!S.cheat)S.money-=fee+n.afee;const pool=S.tm.pool;pool.splice(pool.indexOf(p),1);S.tm.neg=null;S.tm.short=S.tm.short.filter(x=>x!==p.id);
  const used=new Set(allPlayers().map(q=>q.nr));p.nr=[...Array(40).keys()].map(i=>i+1).find(i=>!used.has(i)&&i!==13)||40;const from=p.club;
  p.sal=n.wage;p.cy=n.years;p.role=n.role;p.signed=1;p.club=null;p.listed=false;p.heart=n.role==='star'||n.role==='start'?5:4;p.xp={k:0,t:0,d:0,c:0};S.players.push(p);
  tmNews(`${CLUB} sign ${p.name}${from?` from ${from} for ${fmt(fee)}`:' on a free transfer'}.`,'done');S.log.unshift(`${p.name} signed for ${n.years} year${n.years>1?'s':''}.`);
  if(T.pl&&!T.pl[p.id]){const e=new Ent({kind:'pl',p,x:-4,z:48,speed:3.4,look:kitLook(p)});T.pl[p.id]=e;e.go(-46,-6)}hud();save();
  TMX.view='signed';TMX.id=p.id;tmRender()}
/* Selling: incoming bids, transfer list, release */
function tmSell(i,how){const b=S.tm.bids[i];if(!b)return;const p=findP(b.id);S.tm.bids.splice(i,1);if(!p)return transferHub('offers');
  if(how==='acc'){tmGone(p,b);return}
  if(how==='rej'){if(p.listed||R()<.3)p.heart=clamp(p.heart-1,0,10);tmNews(`${CLUB} turn down ${b.club}'s bid for ${p.name}.`,'club');return transferHub('offers')}
  if(how==='ctr'){if(R()<.5){b.amt=Math.round(b.amt*1.25/1e3)*1e3;tmGone(p,b);return}tmNews(`${b.club} walk away from talks for ${p.name}.`,'club');return transferHub('offers')}}
function tmGone(p,b){S.money+=b.amt;S.players=S.players.filter(q=>q!==p);if(S.lineup)S.lineup=S.lineup.includes(p.id)?null:S.lineup;S.tm.bids=S.tm.bids.filter(x=>x.id!==p.id);
  const e=T.pl&&T.pl[p.id];if(e){e.go(-4,48);setTimeout(()=>{T.sc.remove(e.G);const k=T.ents.indexOf(e);if(k>=0)T.ents.splice(k,1);delete T.pl[p.id]},9000)}
  tmNews(`${p.name} joins ${b.club} for ${fmt(b.amt)}.`,'done');S.log.unshift(`${p.name} sold to ${b.club}.`);hud();save();toast(`${p.name} sold for ${fmt(b.amt)}`);transferHub('news')}
function tmList(id){const p=findP(id);if(!p)return;p.listed=!p.listed;toast(p.listed?`${p.name} is on the transfer list`:`${p.name} is off the list`);if(p.listed)tmNews(`${CLUB} put ${p.name} up for sale.`,'club');save();profile(p)}
function tmRelease(id){const p=findP(id);if(!p)return;const cost=(p.sal||0)*8;openSheet(`<h2>Release ${esc(p.name)}?</h2><p class="sub">You pay him 8 weeks of wages: ${fmt(cost)}. He leaves today.</p><button class="btn" data-tm="relok:${id}" style="background:var(--acc)">Release</button><button class="btn ghost" data-close>Cancel</button>`)}
function tmReleaseOk(id){const p=findP(id);if(!p)return;if(!S.cheat)S.money-=(p.sal||0)*8;tmGone(p,{club:'free agency',amt:0});closeSheet()}
/* Weekly: new bids, rumours, agents calling, the market moves */
function tmWeek(){tmEnsure();const T0=S.tm;T0.bids=T0.bids.filter(b=>R()<.5);
  S.players.forEach(p=>{const o=ovr(p),c=(p.listed?.45:.06)+Math.max(0,o-60-(5-lvl())*9)*.004;if(R()<c&&T0.bids.length<4&&!T0.bids.some(b=>b.id===p.id)){const lv=clamp(lvl()-(R()<.6?1:0),1,5),club=pick(tmClubs(lv));const amt=Math.round(valFor(p)*(.75+R()*.6)/1e3)*1e3;T0.bids.push({id:p.id,club,lv,amt});tmNews(`${club} are watching ${p.name}.`,'rumour')}});
  const rum=[()=>{const q=pick(T0.pool);return q&&q.club?`${q.club} could cash in on ${q.name} this window.`:null},()=>{const q=pick(T0.pool);return q?`Agent ${q.agent.n} is shopping ${q.name} around ${LVLN[q.clv]}.`:null},()=>{const p=pick(S.players);return p?`Scouts from bigger clubs were seen at ${CLUB} training. ${p.name} impressed.`:null}];
  for(let i=0;i<2;i++){const t=pick(rum)();if(t)tmNews(t,'rumour')}
  T0.pool=T0.pool.filter(p=>R()>.12);T0.pool.forEach(p=>{p.val=valFor(p);if(R()<.15)p.listed=!p.listed});tmRefill(Math.max(0,34-T0.pool.length));
  S.players.forEach(p=>{if(p.listed&&R()<.25)p.heart=clamp(p.heart-.5,0,10)});
  if(T0.bids.length){const b0=T0.bids[0];setTimeout(()=>{const p=b0&&findP(b0.id);toast(`Transfer offer for ${p?p.name:'a player'}`)},2600)}
  if(R()<.4&&T.st&&T.st.praes&&typeof deliverEvent==='function'){const q=T0.pool.filter(p=>tmInterest(p)>=45).sort((a,b)=>ovr(b)-ovr(a))[Math.floor(R()*5)];
    if(q)setTimeout(()=>deliverEvent(T.st.praes,()=>openSheet(`<div class="who">${por('s:praes',64,64)}<div><h2>An agent on the line</h2><p class="sub" style="margin:0">The chairman hands you the phone</p></div></div><div class="say">“${esc(q.agent.n)} here. I have ${esc(q.name)}, ${q.age}, ${q.pos}, rating ${ovr(q)}. ${q.club?`${esc(q.club)} would listen to offers.`:'He is a free agent.'} Interested?”</div><button class="btn" data-tm="nego:${q.id}">Open talks</button><button class="btn ghost" data-close>Not now</button>`)),4200)}}
function tmClick(d){const [k,v]=d.split(':');const n=S.tm&&S.tm.neg;if(k==='close')return tmClose();if(!TMX.on&&sheet.classList.contains('on')){closeSheet().then(()=>tmClick(d));return}
  if(k==='tab'){return transferHub(v)}if(k==='pos'){TMV.pos=v;return transferHub()}if(k==='sort'){TMV.sort=v;return transferHub()}
  if(k==='prof')return tmProfile(+v);if(k==='star'){const s=S.tm.short,i=s.indexOf(+v);if(i>=0)s.splice(i,1);else s.push(+v);return tmProfile(+v)}
  if(k==='nego'){closeSheetFast();return tmNego(+v)}if(k==='offer'){n.fee=digits(($('#tmFeeN')||{}).value)||n.fee;return tmOffer(+v)}
  if(k==='terms'){n.wage=digits(($('#tmWageN')||{}).value)||n.wage;return tmTerms(+v)}if(k==='yrs'){n.wage=digits(($('#tmWageN')||{}).value)||n.wage;n.years=+v;return tmNego(n.id)}
  if(k==='role'){n.wage=digits(($('#tmWageN')||{}).value)||n.wage;n.role=v;return tmNego(n.id)}
  if(k==='walk'){const p=tmFind(+v);S.tm.neg=null;if(p)tmNews(`${CLUB} pull out of the race for ${p.name}.`,'club');return transferHub('market')}if(k==='yrs'||k==='role'){}
  if(k==='bacc')return tmSell(+v,'acc');if(k==='brej')return tmSell(+v,'rej');if(k==='bctr')return tmSell(+v,'ctr');
  if(k==='list')return tmList(+v);if(k==='rel')return tmRelease(+v);if(k==='relok')return tmReleaseOk(+v)}
function closeSheetFast(){}
document.addEventListener('input',e=>{const id=e.target.id;
  if(id==='tmFee'||id==='tmWage'){const t=$(id==='tmFee'?'#tmFeeN':'#tmWageN');if(t){t.value=num(+e.target.value);t.style.width=(t.value.length+.4)+'ch'}}
  if(id==='tmFeeN'||id==='tmWageN'){e.target.style.width=(Math.max(1,e.target.value.length)+.4)+'ch';const v=digits(e.target.value),sl=$(id==='tmFeeN'?'#tmFee':'#tmWage');if(sl)sl.value=v;const n=S.tm&&S.tm.neg;if(n){if(id==='tmFeeN')n.fee=v;else n.wage=v}}});
document.addEventListener('focusout',e=>{if(e.target.id==='tmFeeN'||e.target.id==='tmWageN')e.target.value=num(digits(e.target.value))});
document.addEventListener('keydown',e=>{if((e.target.id==='tmFeeN'||e.target.id==='tmWageN')&&e.key==='Enter')e.target.blur()});

/* ---------- Full-screen transfer UI ---------- */
const TMX={on:false,view:'list',id:0,msg:null,prev:null};
function tmOpen(){tmEnsure();let el=$('#tmx');if(!el){el=document.createElement('div');el.id='tmx';$('#app').appendChild(el)}
  if(!TMX.on){TMX.on=true;hideCtx();PAUSE=true;TMX.prev={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom};camTween(sceneAt(-50,-16,{el:1.0,zoom:.42,frac:.13}),1100);el.classList.add('on');$('#app').classList.add('howon')}}
function tmClose(){const el=$('#tmx');if(!TMX.on)return;TMX.on=false;el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},320);$('#app').classList.remove('howon');
  const p=TMX.prev;CAM.focus=null;if(p)camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800);PAUSE=false;save()}
function transferHub(tab){if(!TMX.on&&sheet.classList.contains('on')){closeSheet().then(()=>transferHub(tab));return}tmOpen();if(tab)TMV.tab=tab==='short'||tab==='talks'?'market':tab;TMX.view='list';tmRender()}
function tmProfile(id){tmOpen();TMX.view='prof';TMX.id=id;tmRender()}
function tmMsg(title,say,who,btn,act){TMX.view='msg';TMX.msg={title,say,who,btn,act};tmRender()}
function tmNego(id){tmOpen();const p=tmFind(id);if(!p)return;let n=S.tm.neg;
  if(!n||n.id!==id){const it=tmInterest(p);if(it<25){tmMsg('No chance',`“My client is not interested in ${LVLN[lvl()]}. Call me when you are bigger.”`,p.agent.n,'Back','prof:'+p.id);return}
    const minFee=p.club?Math.round(p.val*(1+p.need)*(p.listed?.82:1)/1e3)*1e3:0;
    n=S.tm.neg={id,stage:p.club?'club':'agent',pat:3,minFee,fee:p.club?Math.round(minFee*.85/1e3)*1e3:0,say:p.club?(p.listed?'“He is available. Make us an offer.”':'“He is not for sale. But everyone has a price.”'):'“My client is a free agent. Let us talk terms.”',
      ask:0,wage:0,years:2,role:'start',apat:AGT[p.agent.t].pat};
    if(R()<.55)tmNews(`${p.name} (${p.club||'free agent'}) linked with a move to ${CLUB}.`,'rumour')}
  const ag=AGT[p.agent.t];if(n.stage==='agent'&&!n.ask){const diff=Math.max(0,lvl()-p.clv);n.ask=Math.round(p.sal*ag.greed*(1+.25*diff)*(p.club?1:1.15)/10)*10;n.wage=Math.round(n.ask*.85/10)*10}
  if(n.stage==='agent')n.afee=Math.round((n.fee||p.sal*30)*ag.fee/1e3)*1e3;
  TMX.view='nego';TMX.id=id;tmRender()}
const tmI=(d)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const fK=n=>n>=1e6?'£'+(n/1e6).toFixed(n>=1e7?0:1)+'m':n>=1e4?'£'+Math.round(n/1e3)+'k':fmt(n);
const digits=v=>+String(v||'').replace(/[^0-9]/g,'')||0;
function tmStrip(p){const wb=wageBill(),cap=wageCap();return `<div class="tmstrip"><span><small>Age</small><b>${p.age}</b></span><span><small>Pos</small><b>${p.pos}</b></span><span><small>Rating</small><b>${ovr(p)}</b></span><span><small>Price</small><b>${p.club?fK(p.val):'Free'}</b></span><span><small>Wage</small><b>${fK(p.sal)}</b></span></div><div class="tmbudl"><span>Budget <b>${S.cheat?'∞':fmt(S.money)}</b></span><span>Wages <b style="color:${wb>cap?'var(--acc)':'inherit'}">${fmt(wb)}</b> / ${fmt(cap)}</span></div>`}
function tmRender(){const el=$('#tmx');if(!el)return;const T0=S.tm,v=TMX.view,wb=wageBill(),cap=wageCap();let top='',body='',foot='';
  const back=(act)=>`<button class="tx2" data-tm="${act}" aria-label="Back">${tmI('<path d="M15 5l-7 7 7 7"/>')}</button>`,close=`<button class="tx2" data-tm="close" aria-label="Close">${tmI('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  const card=p=>{const it=intTxt(tmInterest(p));return `<button class="tmc" data-tm="prof:${p.id}">${mpor(p,56,56)}<span class="tmcn"><b>${esc(p.name)}</b><small>${p.pos} · ${p.age} · ${p.club?esc(p.club):'Free agent'}</small><i style="color:${it[1]}">● ${it[0]}</i></span><span class="tmcr"><b>${ovr(p)}</b><small>${p.club?fmt(p.val):'free'}</small></span></button>`};
  if(v==='list'){const tab=TMV.tab;
    top=`<div class="tmh">${close}<h1>Transfers</h1></div>
    <div class="tmk"><div><small>Budget</small><b>${S.cheat?'∞':fmt(S.money)}</b></div><div><small>Wages a week</small><b>${fmt(wb)}<span> / ${fmt(cap)}</span></b><i class="tmbar"><i style="width:${Math.min(100,wb/cap*100)}%;background:${wb>cap?'var(--acc)':'var(--ok)'}"></i></i></div></div>
    <div class="tmseg">${[['market','Market'],['offers','Offers'],['news','News']].map(([k,n])=>`<button data-tm="tab:${k}" class="${tab===k?'on':''}">${n}${k==='offers'&&T0.bids.length?`<em>${T0.bids.length}</em>`:''}</button>`).join('')}</div>`;
    if(tab==='market'){const n=T0.neg,np=n&&tmFind(n.id);
      body=(np?`<button class="tmtalk" data-tm="nego:${np.id}">${mpor(np,40,40)}<span><small>Talks running</small><b>${esc(np.name)}</b></span><em>Continue ›</em></button>`:'')+
      `<div class="tmchips">${['all','GK','DF','MF','ST'].map(k=>`<button data-tm="pos:${k}" class="${TMV.pos===k?'on':''}">${k==='all'?'All':k}</button>`).join('')}</div>`+
      T0.pool.filter(p=>TMV.pos==='all'||p.pos===TMV.pos).sort((a,b)=>ovr(b)-ovr(a)).slice(0,30).map(card).join('')}
    if(tab==='offers')body=T0.bids.length?T0.bids.map((b,i)=>{const p=findP(b.id);if(!p)return '';return `<div class="tmo"><div class="tmoh">${por(p.id,48,48)}<span><small>${esc(b.club)} want</small><b>${esc(p.name)}</b></span><strong>${fmt(b.amt)}</strong></div>
      <div class="tmob"><button data-tm="bacc:${i}" class="ok">Sell</button><button data-tm="bctr:${i}">Ask +25 %</button><button data-tm="brej:${i}">Keep</button></div></div>`}).join(''):`<div class="tmempty"><b>No offers yet</b><span>Put a player on the transfer list in his profile and clubs will call.</span></div>`;
    if(tab==='news')body=T0.news.length?T0.news.map(n=>`<div class="tmn ${n.k}"><small>${n.k==='done'?'Official':n.k==='club'?'Your club':'Rumour'} · week ${n.w}</small><p>${esc(n.t)}</p></div>`).join(''):`<div class="tmempty"><b>All quiet</b><span>The papers will talk soon.</span></div>`}
  if(v==='prof'){const p=tmFind(TMX.id);if(!p){TMX.view='list';return tmRender()}const it=intTxt(tmInterest(p)),ag=AGT[p.agent.t];
    top=`<div class="tmh">${back('tab:'+TMV.tab)}<span class="tmhs">${p.club?esc(p.club):'Free agent'}</span></div>${tmStrip(p)}`;
    body=`<div class="tmhero">${mpor(p,88,88)}<div><h1>${esc(p.name)}</h1><p>${p.pos} · ${p.age} years · ${p.char}</p><i style="color:${it[1]}">● ${it[0]}</i></div></div>
        <div class="tmst">${CK.map(k=>`<div><span>${stIc(k,11)}${CAT[k].n}</span><i><i style="width:${p.a[k]*4.5}%;background:${CAT[k].c}"></i></i><b>${p.a[k]}</b></div>`).join('')}<div><span>Potential</span><i><i style="width:${p.pot*4.5}%;background:#fff;opacity:.5"></i></i><b>${p.pot}</b></div></div>
    <div class="tmag"><span class="tmav">${esc(p.agent.n.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><span><b>${esc(p.agent.n)}</b><small>Agent · ${ag.n}</small></span></div>`;
    foot=`<button class="tmcta" data-tm="nego:${p.id}">${T0.neg&&T0.neg.id===p.id?'Continue talks':'Make an offer'}</button>`}
  if(v==='nego'){const n=T0.neg,p=n&&tmFind(n.id);if(!p){TMX.view='list';return tmRender()}const who=n.stage==='club'?p.club:p.agent.n,patN=n.stage==='club'?n.pat:n.apat;
    top=`<div class="tmh">${back('prof:'+p.id)}<span class="tmhs">${esc(p.name)}</span></div>
    ${tmStrip(p)}<div class="tmsteps">${p.club?`<span class="${n.stage==='club'?'on':'done'}">1 · Fee</span>`:''}<span class="${n.stage==='agent'?'on':''}">${p.club?'2':'1'} · Terms</span></div>`;
    const bubble=`<div class="tmsay"><span class="tmav">${esc(who.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><div><small>${esc(who)} <em>${'●'.repeat(patN)}<i>${'●'.repeat(Math.max(0,4-patN))}</i></em></small><p>${n.say}</p></div></div>`;
    if(n.stage==='club'){const lo=Math.round(p.val*.4/1e3)*1e3,hi=Math.round(p.val*2.2/1e3)*1e3;
      body=bubble+`<div class="tmbig"><small>Your offer · tap to type</small><label class="tmnumw">£<input id="tmFeeN" class="tmnum" inputmode="numeric" enterkeyhint="done" value="${num(n.fee)}" style="width:${num(n.fee).length+.4}ch"></label><span>Price ${fmt(p.val)} · budget ${S.cheat?'∞':fmt(S.money)}</span></div><input class="tmrange" type="range" id="tmFee" min="${lo}" max="${hi}" step="1000" value="${n.fee}">`;
      foot=`<button class="tmcta" data-tm="offer:${p.id}">Send offer</button><button class="tmlink" data-tm="walk:${p.id}">Walk away</button>`}
    else{body=bubble+`<div class="tmbig"><small>Wage per week · tap to type</small><label class="tmnumw">£<input id="tmWageN" class="tmnum" inputmode="numeric" enterkeyhint="done" value="${num(n.wage)}" style="width:${num(n.wage).length+.4}ch"></label><span>Wages after signing ${fmt(wageBill()+n.wage)} / ${fmt(wageCap())}</span></div><input class="tmrange" type="range" id="tmWage" min="${Math.round(n.ask*.5/10)*10}" max="${Math.round(n.ask*2/10)*10}" step="10" value="${n.wage}">
      <div class="tml">Contract</div><div class="tmchips eq">${[1,2,3,4].map(y=>`<button data-tm="yrs:${y}" class="${n.years===y?'on':''}">${y} yr${y>1?'s':''}</button>`).join('')}</div>
      <div class="tml">Role</div><div class="tmchips eq">${ROLES.map(r=>`<button data-tm="role:${r[0]}" class="${n.role===r[0]?'on':''}">${r[1].replace(' player','')}</button>`).join('')}</div>
      <p class="tmnote">Agent fee ${fmt(n.afee||0)}${n.fee?` · transfer fee ${fmt(n.fee)}`:''}</p>`;
      foot=`<button class="tmcta" data-tm="terms:${p.id}">Offer terms</button><button class="tmlink" data-tm="walk:${p.id}">Walk away</button>`}}
  if(v==='msg'){const m=TMX.msg;top=`<div class="tmh">${close}</div>`;body=`<div class="tmmsg"><h1>${m.title}</h1><div class="tmsay"><span class="tmav">${esc((m.who||'?').split(' ').map(x=>x[0]).join('').slice(0,2))}</span><div><small>${esc(m.who||'')}</small><p>${m.say}</p></div></div></div>`;foot=`<button class="tmcta" data-tm="${m.act}">${m.btn}</button>`}
  if(v==='signed'){const p=findP(TMX.id);top=`<div class="tmh">${close}</div>`;body=p?`<div class="tmmsg center">${por(p.id,120,120)}<small class="tmok">Signed</small><h1>${esc(p.name)}</h1><p>Nr. ${p.nr} · ${fmt(p.sal)} a week · ${p.cy} year${p.cy>1?'s':''}</p><div class="tmsay"><span class="tmav">${esc(p.name.split(' ').map(x=>x[0]).join(''))}</span><div><small>${esc(p.name)}</small><p>“Happy to be here, gaffer. Let us go up.”</p></div></div></div>`:'';foot=`<button class="tmcta" data-tm="close">See him arrive</button>`}
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="tmtint"></div><div class="tmw" data-v="${v}"><div class="tmtop">${top}</div><div class="tmbody">${body}</div>${foot?`<div class="tmfoot">${foot}</div>`:''}</div>`;
  el.querySelectorAll('canvas[data-mpor]').forEach(c=>{const p=tmFind(+c.dataset.mpor);if(p)putCanvas(c,portrait(p,parseInt(c.style.width),parseInt(c.style.height)))});
  el.querySelectorAll('canvas[data-por]').forEach(c=>{const p=findP(+c.dataset.por);if(p)putCanvas(c,portrait(p,+c.dataset.w||64,+c.dataset.h||64))})}
