/* ===== Actions ===== */
function doAct(a){if(PAUSE)return;const t=CTX;
  if(a.startsWith('ausbau:'))return ausbau(a.split(':')[1]);
  switch(a){
    case 'talk':return talk(t.p);case 'praise':return praise(t.p);case 'solo':return soloSheet(t.p);case 'profile':return profile(t.p);
    case 'stalk':return staffTalk(t);case 'regen':return regen();case 'autoweek':return autoWeek();case 'ausbau':return ausbau();
    case 'office':return office();case 'sponsor':return sponsor();case 'press':return press();case 'gossip':return gossip();
    case 'kit':KDRAFT=null;return kitSheet();case 'fansheet':return fansSheet();case 'mkt':return marketingSheet();case 'presssheet':return pressSheet();case 'sponsheet':return sponsorSheet();case 'club':return clubHub();
    case 'train':return trainSheet();case 'scout':return scout();case 'match':return preMatch();case 'kader':return kader();case 'exsay':{const c=exCtx(t);toast(c._say);return}}}
/* Conversations */
const TOPICS=[
  {q:'Gaffer, I am not getting enough minutes.',o:[['“Earn it in training.”',{heart:-.5,push:1}],['“You play on Saturday.”',{heart:1.5,promise:1}],['“We will talk after the match.”',{heart:0}]]},
  {q:'My girlfriend wants to move to Manchester.',o:[['“Family first. We will find a solution.”',{heart:1.5}],['“Here you are somebody. Remember that.”',{heart:.5}],['“Football first.”',{heart:-1,push:1}]]},
  {q:'I feel really sharp right now.',o:[['“Then show it on Saturday.”',{heart:.5,form:1}],['“Stay grounded.”',{heart:0,push:1}],['“I can see it. Keep going!”',{heart:1}]]},
  {q:'The pitch is a disaster, gaffer.',o:[['“I will talk to Kowalski.”',{heart:1}],['“Pros do not moan.”',{heart:-.5,push:1}],['“Points will make it better.”',{heart:.5}]]},
  {q:'I do not get along with the new lad.',o:[['“I will sit you down together.”',{heart:1,chem:6}],['“Sort it out yourselves.”',{heart:-.5}],['“Team first.”',{heart:.5,chem:3}]]},
  {q:'When do we finally get a proper bus?',o:[['“Win and the bus will come.”',{heart:.5,push:1}],['“The minibus has character.”',{heart:0}],['“I will sort it.”',{heart:1}]]}];
const WISHQ=[['k','Can we do passing drills again?'],['t','Gaffer, I need shooting practice.'],['d','Some duel work would be good.'],['c','How about something for the team?']];
function talk(p){const wish=p.wish>=0,top=TOPICS[(p.id*7+S.day+S.week)%TOPICS.length];
  const q=wish?WISHQ[p.wish][1]:p.heart>=8&&R()<.4?'I will run twice as much for you on Saturday, gaffer.':top.q;
  const opts=wish?[[`“We will do it. This week.”`,{heart:.5,promise:2}],['“The plan stands.”',{heart:-1}],['“Earn it.”',{push:1,heart:-.5}]]:top.o;
  TALK={p,opts};
  openSheet(`<div class="who">${por(p.id,64,64)}<div><h2>${esc(p.name)}</h2><p class="sub" style="margin:0">${p.pos} · ${p.age} yrs · ${p.char} · ${hearts(p.heart)}</p></div></div><div class="say">“${esc(q)}“</div>${opts.map((o,i)=>`<button class="row" data-ans="${i}"><span class="ic" style="background:var(--pan3);color:var(--ink)">${i+1}</span><span>${esc(o[0])}</span><span></span></button>`).join('')}`)}
let TALK=null;
function answer(i){const {p,opts}=TALK,e=opts[i][1];p.talked=dayKey();const lb=1+S.up.lounge*.15;if(e.heart)p.heart=clamp(p.heart+e.heart*(e.heart>0?lb:1),0,10);if(e.push)p.push=1;if(e.promise)p.promise=e.promise===2?p.wish:'play';if(e.chem){gainAt(T.pl[p.id],'c',e.chem)}
  if(p.wish>=0&&!e.promise)p.wish=-1;
  flAnswer(p,e);TR.int=1;
  PCACHE[p.id+'_64_64_']=null;delete PCACHE[p.id+'_38_38_'];T.pl[p.id].act='face';T.pl[p.id].faceTo=[T.me.x,T.me.z]}
function praise(p){p.praised=dayKey();p.talked=dayKey();p.heart=clamp(p.heart+1,0,10);const e=T.pl[p.id];e.act='cheer';setTimeout(()=>e.act=null,1600);toast(`${p.name.split(' ')[0]} is delighted.`);gainAt(e,'c',2);showCtx(CTX)}
function gainAt(e,k,v){const [sx,sy]=toScreen(e.x,2.4,e.z);gain(k,v,sx,sy)}
function profile(p){const n=CK;openSheet(`<div class="who">${por(p.id,72,72)}<div><h2>${esc(p.name)}</h2><p class="sub" style="margin:0">${p.pos} · Nr. ${p.nr} · ${p.age} yrs · ${p.char}</p><div>${hearts(p.heart)}</div></div></div>
  <div class="gl"><span>Stats</span><span>Potential ${p.pot}</span></div><div class="vals">${n.map(k=>`<small>${stIc(k,12)}${CAT[k].n}</small><div class="vb"><i style="width:${p.a[k]*5}%;background:${CAT[k].c}"></i></div><b>${p.a[k]}</b>`).join('')}</div>
  <div class="gl">XP to the next point</div><div class="vals">${n.map(k=>`<small>${stIc(k,12)}${CAT[k].n}</small><div class="vb"><i style="width:${p.xp[k]/20*100}%;background:${CAT[k].c};opacity:.6"></i></div><b>${Math.round(p.xp[k])}</b>`).join('')}</div>
  <div class="gl">Condition</div><div class="vals"><small>Fitness</small><div class="vb"><i style="width:${p.fit}%;background:${p.fit>60?'var(--ok)':p.fit>35?'var(--warn)':'var(--acc)'}"></i></div><b>${Math.round(p.fit)}</b></div>
  ${p.inj?`<p class="sub" style="color:var(--acc)">Injured, ${p.inj} days left</p>`:''}${p.last?`<p class="sub">Last rating: ${p.last.toFixed(1)}</p>`:''}${typeof salFor==='function'&&!p.young?`<div class="gl"><span>Contract</span><span>value ${fmt(valFor(p))}</span></div><p class="sub" style="margin:0 0 8px">${fmt(p.sal||salFor(p))} a week · ${p.cy||1} year${(p.cy||1)>1?'s':''} left${p.listed?' · on the transfer list':''}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn ghost" data-tm="list:${p.id}" style="margin-top:0">${p.listed?'Take off the list':'Transfer list'}</button><button class="btn ghost" data-tm="rel:${p.id}" style="margin-top:0;color:var(--acc)">Release</button></div>`:''}<button class="btn ghost" data-close>Close</button>`)}
/* 1-on-1 training */
function soloSheet(p){openSheet(`<div class="who">${por(p.id,56,56)}<div><h2>1-on-1 training</h2><p class="sub" style="margin:0">${esc(p.name)} · triple XP</p></div></div><div class="gl">Focus</div>${CK.map(k=>`<button class="row" data-solo="${p.id}:${k}"><span class="ic" style="background:${CAT[k].c}">${p.a[k]}</span><span>${stIc(k,13)}${CAT[k].n}<small>${p.xp[k]|0} / 20 XP</small></span><span class="cost">1 slot</span></button>`).join('')}<button class="btn ghost" data-close>Cancel</button>`)}
function solo(id,k){const p=findP(id);closeSheet().then(()=>{const e=T.pl[id];CAM.focus=[e.x,e.z];e.hold=false;if(Math.hypot(e.x-T.me.x,e.z-T.me.z)<14)e.go(T.me.x+1.5,T.me.z);setTimeout(()=>{const v=Math.round(p.a[k]*1.2*(1+.25*(S.up[{k:'passwand',t:'torwand',d:'dummies',c:'lounge'}[k]]||0)));xpGain(p,k,v*3);gainAt(e,k,Math.round(v*.6));e.act='cheer';
  setTimeout(()=>{e.act=null;CAM.focus=null;logPlan('solo',k);endSlot()},1600)},900)})}
function xpGain(p,k,v){p.xp[k]+=v*(p.push?2:1);let ups=0;while(p.xp[k]>=20&&p.a[k]<Math.max(p.pot,p.a[k])&&p.a[k]<20){p.xp[k]-=20;p.a[k]++;ups++}if(p.xp[k]>=20&&(p.a[k]>=p.pot||p.a[k]>=20))p.xp[k]=19;if(ups){S.log.unshift(`${p.name}: ${CAT[k].n} rises to ${p.a[k]}.`);(UPS=UPS||[]).push([p,k])}return ups}
let UPS=null;
/* Staff */
function staffTalk(s){const L={co:['“We should focus on defending. Saturday’s opponents counter.”','“If you want, I will plan the rest of the week. Then it is straight to the match.”','“The lads like variety in training.”'],
  wart:['“Whoever slide-tackles on my pitch mows it too.”','“A hybrid pitch, gaffer. I dream of it at night.”','“With floodlights we could train in the evening.”'],
  physio:['“Hard training costs fitness. Give them some recovery.”','“Good mood heals faster. No joke.”'],
  praes:['“The board wants promotion. No pressure.”','“Full stands, full tills. Simple as that.”','“A new bus? Bring points, then we talk.”']}[s.id];
  flStaff(s,pick(L))}
function budget(){const pos=table().findIndex(t=>t.n===CLUB)+1,ok=S.fans>55&&pos<=4&&S.askedBudget!==S.week;S.askedBudget=S.week;closeSheet();if(ok){S.money+=25000;toast('Chairman: £25,000 extra!')}else{S.moral=Math.max(0,S.moral-3);toast('Chairman: “Results first.”')}hud()}
/* Small actions */
function regen(){closeSheet();allPlayers().forEach(p=>p.fit=Math.min(100,p.fit+28+(S.up.gym>=4?12:0)));toast('Recovery: everyone fitter');gainAt(T.st.physio,'c',4);logPlan('regen');setTimeout(endSlot,900)}
function sponsor(){const v=12000+S.fans*300+S.up.tribuene*8000;S.money+=v;toast(`Sponsor meeting: +${fmt(v)}`);logPlan('sponsor');hud();endSlot()}
function scout(){S.youth.forEach(p=>{xpGain(p,pick(CK),24*(S.up.akademie?2:1))});const e=T.pl[S.youth[0].id];gainAt(e,'k',6);toast('Youngsters scouted, they learn faster');logPlan('scout');setTimeout(endSlot,800)}
function gossip(){openSheet(`<h2>At the tea hut</h2><div class="say">${pick(['“If that lad keeps it up, a big club will snap him up.”','“The bus? My grandad took it to his wedding.”','“Saturday will be packed. I can feel it in my bones.”','“The pies are better than the defence today.”'])}</div><p class="sub">Fans: ${S.fans} · Morale: ${S.moral}</p><button class="btn ghost" data-close>Next</button>`)}
function office(){const nx=opp();openSheet(`<h2>Office</h2><p class="sub">Saturday: ${home()?'Home game':'Away'} vs ${esc(nx.n)}</p>${S.log.length?S.log.slice(0,6).map(l=>`<div style="padding:7px 0;border-bottom:1px solid var(--line);font-size:14px">${esc(l)}</div>`).join(''):'<p class="sub">No mail yet.</p>'}<button class="btn ghost" data-cheat="2">Test mode money: ${S.cheat?'on':'off'}</button><button class="btn ghost" data-lvl="1">Test: jump league (${LVLN[lvl()]})</button><button class="btn ghost" data-lastmd="1">Test: last matchday</button><button class="btn ghost" data-nav="liga">Table</button><button class="btn ghost" data-reset="1" style="color:var(--acc)">Reset game</button><button class="btn ghost" data-close>Close</button>`)}
/* Training */
const UNIT={k:{n:'Passing',d:'Rondos in groups',st:'passwand'},t:{n:'Shooting',d:'Finishing against the keeper',st:'torwand'},d:{n:'Duels',d:'One against one',st:'dummies'},c:{n:'Team play',d:'Circles, small games, fun',st:'lounge'}};
function trainSheet(){let int=1;const w=CK.map(k=>allPlayers().filter(p=>p.wish===CK.indexOf(k)).length);
  openSheet(`<h2>Lead training</h2><p class="sub">${DAYS[S.day]} · ${SLOTN[S.slot]}</p><div class="gl">Intensity</div><div class="tabs" id="intT">${['Light','Balanced','Hard'].map((n,i)=>`<button data-int="${i}" aria-pressed="${i===1}">${n}</button>`).join('')}</div>
  <p class="sub" id="intD">Normal: full XP, fitness −10</p><div class="gl">Session</div>${CK.map(k=>{const l=S.up[UNIT[k].st]||0;return `<button class="row" data-train="${k}"><span class="ic" style="background:${CAT[k].c}">${CAT[k].n[0]}</span><span>${UNIT[k].n}<small>${UNIT[k].d}${l?` · facility level ${l}`:''}${w[CK.indexOf(k)]?` · ${w[CK.indexOf(k)]} want this`:''}</small></span><span class="cost" style="color:${CAT[k].c}">${stIc(k,13)}${CAT[k].n}</span></button>`}).join('')}<button class="btn ghost" data-close>Cancel</button>`);TR.int=1}
const TR={on:false,balls:[],int:1};
function startTraining(cat){closeSheet().then(()=>{hideCtx();T.ents.forEach(e=>e.release&&e.release());const ps=allPlayers().filter(p=>!p.inj);TR.on=true;TR.cat=cat;TR.t0=performance.now();TR.dur=7500;TR.ps=ps;TR.next=0;TR.queue=[];UPS=[];
  if(!TR.quiet){CAM.focus=[8,-2];CAM.zoom=.82}
  const mult=(1+.25*(cat==='c'?S.up.lounge:S.up[UNIT[cat].st])*((S.up[UNIT[cat].st]||0)>=UP[UNIT[cat].st].lv.length?1.33:1))*(1+[0,.1,.2,.35][S.up.rasen]+S.up.tribuene*.05),inten=[.65,1,1.45][TR.int];const ssgB=(cat==='k'||cat==='c')?1+.15*(S.up.smallpitch||0):1;
  ps.forEach((p,i)=>{let x,z;const n=ps.length;
    if(cat==='k'){const gI=i%3,m=Math.floor(i/3),cx=[-10,8,26][gI],cz=-4,a=m/5*Math.PI*2;x=cx+Math.cos(a)*4;z=cz+Math.sin(a)*4}
    else if(cat==='t'){if(p.pos==='GK'&&!TR.gk){TR.gk=p;x=39.6;z=-2}else{x=22+(i%2)*1.2;z=-10+i*1.1}}
    else if(cat==='d'){const pr=Math.floor(i/2),col=pr%4,row=Math.floor(pr/4);x=-14+col*12+(i%2?1.4:-1.4);z=-14+row*9}
    else{const a=i/n*Math.PI*2;x=8+Math.cos(a)*11;z=-2+Math.sin(a)*11}
    const e=T.pl[p.id];e.go(x,z);e.speed=5;e.act='face';e.faceTo=cat==='k'?[[-10,8,26][i%3],-4]:cat==='t'?[40,-2]:cat==='d'?[x+(i%2?-3:3),z]:[8,-2];
    const mood=.55+p.heart*.07,fitf=.5+p.fit/200,v=Math.max(1,Math.round(p.a[cat]/3*mult*ssgB*mood*inten*fitf*(.8+R()*.4)));
    const wishOk=p.promise===CK.indexOf(cat)||p.wish===CK.indexOf(cat);if(wishOk){p.heart=clamp(p.heart+2,0,10);p.wish=-1;p.promise=null}
    xpGain(p,cat,v*1.4);p.push=0;p.fit=clamp(p.fit-[3,10,18][TR.int],0,100);if(TR.int===2&&R()<.05-S.up.rasen*.012-(S.up.gym>=5?.012:0)){p.inj=2+Math.floor(R()*4);S.log.unshift(`${p.name} got injured in training.`)}
    TR.queue.push({p,v,wishOk})});
  TR.gk=null;T.st.co.go(8,24);logPlan('train',cat)})}
function trainTick(dt,t){if(!TR.on)return;const el=t-TR.t0,cat=TR.cat;
  if(el>1600&&TR.queue.length&&t>TR.next){const q=TR.queue.shift(),e=T.pl[q.p.id];trPop(e,cat,q.v);if(q.wishOk)flPop(e,'♥ +2','#ff8fa3',250);TR.next=t+Math.max(120,4200/TR.ps.length)}
  if(el>1400&&R()<dt*(cat==='t'?1.2:3)){// Balls
    const ps=TR.ps;if(cat==='t'){const sh=ps.filter(p=>p.pos!=='GK');const p=pick(sh),e=T.pl[p.id];const goal=R()<.55;ball([e.x,.2,e.z],[40.4,goal?.6+R()*1.6:1+R()*1.5,-2+(R()-.5)*(goal?6:9)],.6,2.2,goal?'net':'out');e.act='kick';setTimeout(()=>e.act='face',200)}
    else if(cat==='k'){const g=Math.floor(R()*3),mem=ps.filter((p,i)=>i%3===g);if(mem.length>1){const a=T.pl[pick(mem).id],b=T.pl[pick(mem).id];if(a!==b)ball([a.x,.2,a.z],[b.x,.2,b.z],.45,.6)}}
    else if(cat==='c'){const a=T.pl[pick(ps).id],b=T.pl[pick(ps).id];if(a!==b)ball([a.x,.2,a.z],[b.x,.2,b.z],.8,2.4)}
    else{const i=Math.floor(R()*ps.length/2)*2,a=T.pl[ps[i]&&ps[i].id],b=T.pl[ps[i+1]&&ps[i+1].id];if(a&&b){a.G.position.x+=(b.x-a.x)*.15;ball([a.x,.2,a.z],[b.x,.2,b.z],.3,.2)}}}
  TR.balls=TR.balls.filter(B=>{B.t+=dt/B.dur;const k=Math.min(1,B.t);B.m.position.set(lerp(B.a[0],B.b[0],k),lerp(B.a[1],B.b[1],k)+Math.sin(k*Math.PI)*B.h,lerp(B.a[2],B.b[2],k));B.m.rotation.x+=dt*12;if(k>=1){if(B.end==='net'&&!B.fx){B.fx=1;B.b=[B.b[0]+.8,B.b[1]*.4,B.b[2]];B.a=[B.m.position.x,B.m.position.y,B.m.position.z];B.t=0;B.dur=.3;B.h=0;return true}T.sc.remove(B.m);return false}return true});
  if(el>TR.dur&&!TR.queue.length){TR.on=false;if(!TR.quiet){CAM.focus=null;CAM.zoom=CAM.uz}TR.ps.forEach(p=>{const e=T.pl[p.id];e.speed=2.4+R()*.8;e.act=null});trainReport()}}
const BALLG=new THREE.SphereGeometry(.13,12,8),BALLM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.5});
function ball(a,b,dur,h,end){const m=new THREE.Mesh(BALLG,BALLM);m.castShadow=true;T.sc.add(m);TR.balls.push({m,a,b,dur,h,t:0,end})}
function trainReport(){const ups=UPS||[];UPS=null;openSheet(`<h2>Training report</h2><p class="sub">${UNIT[TR.cat].n} · ${['light','normal','hard'][TR.int]}</p>${ups.length?`<div class="gl">Improved</div>${ups.map(([p,k])=>`<div class="row" style="min-height:48px">${por(p.id,34,34)}<span>${esc(p.name)}<small>${CAT[k].n} now ${p.a[k]}</small></span><span class="cost" style="color:${CAT[k].c}">+1</span></div>`).join('')}`:'<p class="sub">No one levelled up today. The XP is saved.</p>'}
  ${allPlayers().some(p=>p.inj&&p.injNew!==false)?'':''}<button class="btn" data-close>Next</button>`,{onClose:()=>endSlot()})}
/* Plan / calendar */
function logPlan(type,cat){S.plan[S.week+'_'+S.day+'_'+S.slot]=cat||type}
function calendar(){const cells=DS.map((d,i)=>{const past=i<S.day,now=i===S.day,m=i===5;let sl='';if(i<5)for(let s=0;s<3;s++){const v=S.plan[S.week+'_'+i+'_'+s];sl+=`<div class="sl ${v&&CK.includes(v)?v:v?'x':''}">${v?(CK.includes(v)?CAT[v].n.slice(0,5):{solo:'1-on-1',regen:'Recov.',sponsor:'Sponsor',scout:'Youth',auto:'Co-Tr.'}[v]||'·'):(past||(now&&s<S.slot)?'free':'')}</div>`}
    else sl=`<div class="sl ${m?'x':''}" style="height:52px;line-height:1.2;padding-top:6px;white-space:normal">${m?(home()?'Home':'Away'):'Press'}</div>`;
    return `<div class="wd ${past?'past':''} ${now?'now':''} ${m?'match':''}"><b>${d}</b><small>${m?'Match':i===6?'Rest':''}</small>${sl}</div>`}).join('');
  openSheet(`<h2>Week ${S.week}</h2><p class="sub">Saturday ${home()?'Home game':'away'} vs ${esc(opp().n)}</p><div class="week">${cells}</div>
  ${S.day<5?`<button class="row" data-autoweek="1"><span class="ic" style="background:var(--warn)">»</span><span>Skip to Saturday<small>Assistant Brennan plans and runs all free sessions</small></span><span></span></button>`:''}<button class="btn ghost" data-close>Close</button>`)}
function autoWeek(){closeSheet().then(()=>simRequest('week',()=>{const tot={k:0,t:0,d:0,c:0};UPS=[];let n=0;
  while(S.day<5){const cat=CK.slice().sort((a,b)=>(S.pts[a]+tot[a])-(S.pts[b]+tot[b]))[0];allPlayers().filter(p=>!p.inj).forEach(p=>{const v=Math.max(1,Math.round(p.a[cat]/3*.8*(.55+p.heart*.07)));xpGain(p,cat,v*1.2);tot[cat]+=v;p.fit=clamp(p.fit-6,0,100)});logPlan('auto',cat);n++;
    S.slot++;if(S.slot>2){S.slot=0;newDay(true)}}
  const ups=UPS;UPS=null;placeForSlot(false);setLight(1);
  openSheet(`<h2>Week done</h2><p class="sub">Assistant Brennan led ${n} sessions. Without you there are 20 % fewer points.</p><div class="pts" style="margin-top:0">${CK.map(k=>`<div class="pc" data-s="${k}" style="--c0:${CAT[k].c}"><small>${CAT[k].n}</small><b>+${tot[k]}</b></div>`).join('')}</div>
    ${ups.length?`<div class="gl">Improved</div>${ups.slice(0,6).map(([p,k])=>`<div style="padding:5px 0;border-bottom:1px solid var(--line);font-size:14px">${esc(p.name)}: ${CAT[k].n} ${p.a[k]}</div>`).join('')}`:''}<button class="btn" data-close>To matchday</button>`,{onClose:()=>{const r=$('#gl').getBoundingClientRect();CK.forEach((k,j)=>setTimeout(()=>gain(k,tot[k],r.left+r.width/2,r.top+r.height*.55),j*160));hud();slotFx('Saturday','Matchday')}})}))}
/* Course of the day */
function endSlot(){if(S.day>=5)return;S.slot++;if(S.slot>2){S.slot=0;newDay()}else{slotFx(SLOTN[S.slot],DAYS[S.day]);setLight(S.slot);placeForSlot(false);if(S.slot===2)eveningDepartures();maybeEvent()}hud();save()}
function newDay(silent){S.day++;allPlayers().forEach(p=>{p.fit=Math.min(100,p.fit+12+S.up.lounge*3+[0,3,3,6,6,10][S.up.gym||0]+(S.up.recov?8:0));if(p.inj){p.inj--;if(p.inj&&S.up.icebath)p.inj--;if(p.inj&&S.up.gym>=2&&R()<.5)p.inj--;if(!p.inj)S.log.unshift(`${p.name} is fit again.`)}if(p.wish<0&&R()<.1&&allPlayers().filter(q=>q.wish>=0).length<2)p.wish=Math.floor(R()*4);if(S.up.lounge<3)p.heart=clamp(p.heart-.12,0,10)});
  if(silent)return;slotFx(DAYS[S.day],S.day===5?`Matchday · ${home()?'Home game':'away'} vs ${opp().n}`:S.day===6?'Rest day · press in the clubhouse':seTxt()+' · Morning');dayCine(()=>{if(S.day<5)maybeEvent();hud();save()})}
function nextBtn(){if(PAUSE)return;if(S.day<5){if(TR.on)return;endSlot()}else if(S.day===5){if(!S.played)preMatch();else{S.day=6;slotFx('Sunday','Rest day');setLight(1);placeForSlot(false);hud()}}else weekReport()}
let LASTFX=null;function slotFx(a,b){LASTFX=[a,b];const el=$('#slotfx');$('#slotfxB').textContent=a;$('#slotfxS').textContent=b||'';el.classList.remove('on');void el.offsetWidth;el.classList.add('on');hideCtx()}
function weekReport(){const t=table(),pos=t.findIndex(x=>x.n===CLUB)+1;openSheet(`<h2>Weekly summary</h2><p class="sub">Week ${S.week} · Pos. ${pos}</p>${S.last?`<div class="say">${esc(S.last)}</div>`:''}<div class="gl">Points balance</div><div class="pts" style="margin-top:0">${CK.map(k=>`<div class="pc" data-s="${k}" style="--c0:${CAT[k].c}"><small>${CAT[k].n}</small><b>${num(S.pts[k])}</b></div>`).join('')}</div>${(()=>{weekFinance();const F=S.fin;return `<div class="gl">Finances this week</div><table>${[...Object.entries(F.inc),...Object.entries(F.cost)].map(([k,v])=>`<tr><td>${k}</td><td class="n" style="color:${v>=0?'var(--ok)':'var(--acc)'}">${v>=0?'+':''}${fmt(v)}</td></tr>`).join('')}</table>`})()}<p class="sub" style="margin-top:10px">Fans ${S.fans} · Media ${S.media} · Morale ${S.moral}</p><button class="btn" data-newweek="1">${md()>=SEASON_MD?'Season review':'New week'}</button>`)}
function newWeekEggs(){setTimeout(()=>{if(typeof eggOffers==='function')eggOffers()},1800)}
function newWeek(){newWeekEggs();if(md()>=SEASON_MD){closeSheet().then(()=>{weekTick();seasonEnd()});return}closeSheet();weekTick();S.week++;S.day=0;S.slot=0;S.played=false;S.log.unshift(`Week ${S.week}: wages, upkeep and sponsor money booked.`);slotFx('Monday',`${seTxt(0)} · Saturday vs ${opp().n}`);dayCine(()=>{hud();save()});hud();save()}
/* End of season: promotion and relegation */
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function seasonResult(){const t=table(),pos=t.findIndex(x=>x.n===CLUB)+1,lv=lvl();const res=pos<=2&&lv>1?'up':pos>=9&&lv<5?'down':'stay';
  const prize=Math.round({5:20000,4:45000,3:90000,2:180000,1:360000}[lv]*(11-pos)/10/500)*500;return {pos,lv,res,prize,season:S.season,champ:pos===1,t:t.map(x=>x.n)}}
function seasonEnd(){const R0=S.seasonRes||(S.seasonRes=seasonResult());const nl=R0.res==='up'?R0.lv-1:R0.res==='down'?R0.lv+1:R0.lv;
  const head=R0.res==='up'?(R0.champ?'Champions and promoted!':'Promoted!'):R0.res==='down'?'Relegated':R0.champ?'Champions!':'Season complete';
  const line=R0.res==='up'?`The town is celebrating. Next season: ${LVLN[nl]}.`:R0.res==='down'?`A hard one to take. We go down to ${LVLN[nl]} and build again.`:R0.lv===1&&R0.champ?'Top of the pile. Nobody in the country finished above us.':R0.pos<=4?`So close. We stay in ${LVLN[nl]} and go again.`:`We stay in ${LVLN[nl]}. Time to build.`;
  openSheet(`<p class="sub" style="margin:0">Season ${R0.season} · ${LVLN[R0.lv]}</p><h2 style="font-size:30px;margin:4px 0 2px;color:${R0.res==='up'?'var(--ok)':R0.res==='down'?'var(--acc)':'var(--ink)'}">${head}</h2>
    <div class="say">Final position: <b>${ORD(R0.pos)}</b> of 10<br><small style="color:var(--mut)">${line}</small></div>
    <div class="gl">Final table</div><div style="font-size:13px">${R0.t.slice(0,10).map((n,i)=>`<div style="display:flex;gap:8px;padding:4px 0 4px 6px;border-bottom:1px solid var(--line);box-shadow:inset 3px 0 ${i<2&&R0.lv>1?'var(--ok)':i>=8&&R0.lv<5?'var(--acc)':'transparent'};${n===CLUB?'font-weight:700;color:var(--warn)':''}"><span style="width:18px;color:var(--mut)">${i+1}</span>${esc(n)}</div>`).join('')}</div>
    <div class="row" style="min-height:0;margin-top:10px"><span class="ic" style="background:var(--ok)">£</span><span>Prize money<small>For finishing ${ORD(R0.pos)}</small></span><span class="cost" style="color:var(--ok)">+${fmt(R0.prize)}</span></div>
    <button class="btn" data-newseason="1">Start season ${R0.season+1}</button>`,{onClose:()=>{if(S.seasonRes)setTimeout(seasonEnd,50)}})}
function newSeason(){const R0=S.seasonRes;if(!R0)return;const old=table();const nl=R0.res==='up'?R0.lv-1:R0.res==='down'?R0.lv+1:R0.lv;
  // Who stays in our new league: after promotion the other promoted club, after relegation the other relegated club, otherwise the mid-table clubs
  const mates=old.filter(x=>x.n!==CLUB),keep=R0.res==='up'?old.slice(0,2).filter(x=>x.n!==CLUB):R0.res==='down'?old.slice(8).filter(x=>x.n!==CLUB):old.filter((x,i)=>x.n!==CLUB&&(R0.lv===1||i>=2)&&(R0.lv===5||i<8));
  S.money+=R0.prize;S.hist.push({season:R0.season,lvl:R0.lv,pos:R0.pos,res:R0.res});
  if(R0.res==='up'){S.fans=clamp(S.fans+8,0,100);S.moral=clamp(S.moral+10,0,100)}else if(R0.res==='down'){S.fans=clamp(S.fans-6,0,100);S.moral=clamp(S.moral-12,0,100)}
  if(nl<=3&&nl<S.lvl&&!S.invDone)S.invOffer=1;S.lvl=nl;S.teams=makeLeague(nl,keep.slice(0,R0.res==='stay'?8:1),S.season*131+nl);S.season++;S.seasonRes=null;
  S.log.unshift(`Season ${R0.season}: ${ORD(R0.pos)} in ${LVLN[R0.lv]}${R0.res==='up'?', promoted':R0.res==='down'?', relegated':''}. Prize ${fmt(R0.prize)}.`);
  S.week++;S.ss=S.week;S.day=0;S.slot=0;S.played=false;S.last='';if(typeof PCTIER!=='undefined'){PCTIER=-1;ensurePCars()}
  SHEETCB=null;closeSheet().then(()=>{slotFx('Monday',`Season ${S.season} · ${LVLN[nl]} · Saturday vs ${opp().n}`);dayCine(()=>{hud();save()});hud();save()})}
/* Events */
const EVENTS=[
  {who:'praes',t:'The chairman wants a celebrity sponsor: a mattress chain. The logo goes on the shirt numbers.',o:[['Accept',{money:40000,fans:-4},'+£40,000, fans grumble'],['Decline',{fans:3,moral:2},'Fans +3']]},
  {who:'wart',t:'Kowalski watered the pitch overnight. Unfortunately also the gym.',o:[['Help mop up',{heart:.5,slot:1},'Costs the slot, the team likes it'],['Laugh and carry on',{c:6},'+6 Chemistry']]},
  {who:'pl',t:'A player filmed a video in the dressing room. It went viral.',o:[['Celebrate',{fans:6,c:4},'Fans +6, Chemistry +4'],['Fine: £500',{heart:-1,money:500},'Trust −1']]},
  {who:'physio',t:'The physio suggests ice baths for everyone.',o:[['Everyone in!',{fit:15,heart:-.3},'Fitness +15, grumbling'],['Only volunteers',{fit:6},'Fitness +6']]},
  {who:'praes',t:'A sovereign fund from nowhere offers 2 million for 60 % of the club.',o:[['Never. The fans own this club!',{fans:10,moral:4},'Fans celebrate you'],['At least talk…',{money:20000,fans:-12},'+£20,000 signing fee, fans furious']]},
  {who:'co',t:'Brennan scouted an opponent: they counter down the left.',o:[['Watch video',{d:10,slot:1},'+10 Defence, costs the slot'],['Later',{},'nothing']]},
  {who:'pl',t:'Two players argue about the dressing room music.',o:[['You decide: cheesy pop',{c:-4,fans:2},'Chemistry −4'],['Everyone picks a song',{c:6},'Chemistry +6']]},
  {who:'wart',t:'A school class wants to watch training.',o:[['Sure, come in!',{fans:5,c:3},'Fans +5'],['Not today',{},'nothing']]}];
function maybeEvent(){if(S.day>=5||R()>.35)return;const i=(S.events++)%EV2.length,E=EV2[(i*7+S.week*3)%EV2.length];EV=E;
  const pl=pick(S.players),whoP=E.who==='pl'?pl.id:'s:'+E.who,name=E.who==='pl'?pl.name:STAFF.find(s=>s.id===E.who).name;EV.pl=pl;
  const walker=E.who==='pl'?T.pl[pl.id]:T.st&&T.st[E.who];const openEv=()=>{openSheet(`<div class="who">${por(whoP,64,64)}<div><span class="gl" style="margin:0 0 4px">Event</span><h2>${esc(name)}</h2></div></div><div class="say">${esc(E.t)}</div>${E.o.map((o,j)=>`<button class="row" data-ev="${j}"><span class="ic" style="background:var(--pan3);color:var(--ink)">${j+1}</span><span>${esc(o[0])}<small>${esc(o[2])}</small></span><span></span></button>`).join('')}`)};setTimeout(()=>{if(typeof deliverEvent==='function')deliverEvent(walker,openEv);else openEv()},1200)}
let EV=null;
function evAnswer(j){const e=EV.o[j][1];closeSheet();if(e.money)S.money+=e.money;if(e.fans)S.fans=clamp(S.fans+e.fans,0,100);if(e.moral)S.moral=clamp(S.moral+e.moral,0,100);if(e.media)S.media=clamp(S.media+e.media,0,100);if(e.heartOne&&EV.pl)EV.pl.heart=clamp(EV.pl.heart+e.heartOne,0,10);S.log.unshift(EV.o[j][0]+' · '+EV.o[j][2]);if(e.fit)allPlayers().forEach(p=>p.fit=Math.min(100,p.fit+e.fit));if(e.heart)allPlayers().forEach(p=>p.heart=clamp(p.heart+e.heart,0,10));
  CK.forEach(k=>{if(e[k]){if(e[k]>0)gainAt(T.me,k,e[k]);else{S.pts[k]=Math.max(0,S.pts[k]+e[k]);bump(k,1)}}});hud();if(e.slot)setTimeout(endSlot,600)}
/* Build */
let ATAB='training';
function ausbauOld(focus){if(focus&&UP[focus])ATAB=UP[focus].tab;const TABS=[['training','Training'],['verein','Club'],['fans','Fans'],['sponsor','Sponsors'],['medien','Media']];
  const keys=Object.keys(UP).filter(k=>UP[k].tab===ATAB);
  openSheet(`<h2>Build</h2><p class="sub">Points and money improve the grounds. Every level shows outside. Upkeep per week: ${fmt(maint())}</p><div class="tabs">${TABS.map(([k,n])=>`<button data-atab="${k}" aria-pressed="${ATAB===k}">${n}</button>`).join('')}</div>${keys.map(k=>{const u=UP[k],l=S.up[k],max=l>=u.lv.length,c=max?null:u.cost(l);
    return `<div class="fac" ${k===focus?'style="border-color:var(--warn)"':''}><div class="fac-h"><b>${u.n}</b><small>${u.where}</small></div><div class="lvls" style="grid-template-columns:repeat(${u.lv.length},1fr)">${u.lv.map((v,i)=>`<div class="lv ${i<l?'done':i===l?'next':'lock'}"><b>${v[0]}</b>${v[1]}</div>`).join('')}</div>
    ${max?'<p class="sub" style="margin:0;color:var(--ok)">Fully upgraded</p>':`<button class="row" data-buy="${k}" ${canPay(c)?'':'disabled'} style="margin:0"><span class="ic" style="background:${CAT[u.cat].c}">${l+1}</span><span>Build ${u.lv[l][0]}<small>${costTxt(c)}</small></span><span class="cost">${canPay(c)?'Build':'not yet'}</span></button>`}</div>`}).join('')}<button class="btn ghost" data-close>Close</button>`);if(focus){const f=card.querySelector('.fac[style]');if(f)setTimeout(()=>f.scrollIntoView({block:'center'}),60)}}
const SITEOF={st_main:'stadium',st_back:'stadium',st_west:'stadium',st_wall:'stadium',stadlights:'stadium',corners:'stadium',roof:'stadium',smallpitch:'ssg',padel:'courts',bball:'courts',secret:'secret',icebath:'kabine',video:'heim',museum:'heim',fanzone:'fanshopX',screen:'pitch',taktik:'heim',recov:'kabine',akademie:'jugend',derby:'heim',gym:'kabine',clubhaus:'heim',passwand:'passwand',torwand:'torwand',dummies:'dummies',lounge:'heim',rasen:'pitch',flutlicht:'pitch',jugend:'jugend',bus:'bus',tribuene:'pitch',fanshop:'fanshopX',fanclub:'fanclubX',marketing:'marketingX',presse:'presseX',banden:'pitch',slounge:'sloungeX'};
function buy(k){const u=UP[k],l=S.up[k],c=u.cost(l);if(!canPay(c))return;closeSheet().then(()=>{pay(c);hideCtx();
  const st=T.sites[SITEOF[k]]||T.sites[(SITEOF[k]||'').replace('X','')]||{x:-50,z:0};
  let box=null;try{box=buildSpot(k)}catch(e){}
  if(!box){const fx=st.x,fz=st.z-(k==='tribuene'?31:2);box=new THREE.Box3(new THREE.Vector3(fx-4,0,fz-3),new THREE.Vector3(fx+4,4,fz+3))}
  const ctr=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),span=Math.max(size.x,size.z,size.y*1.4,6);
  const yaw0=CAM.yaw,yaw=pickYaw(box,yaw0);if(Math.abs(yaw-yaw0)>.01)tweenYaw(yaw,900);
  CAM.focus=[ctr.x,ctr.z];CAM.px=CAM.pz=0;CAM.zoom=clamp(span*3.4/105,.5,1.4);PAUSE=true;
  const bd=$('#build');$('#buildT').textContent=`${u.lv[l][0]} under construction`;bd.classList.add('on');const bb=$('#buildB');bb.style.transition='none';bb.style.width='0';void bb.offsetWidth;bb.style.transition='width 2.4s linear';bb.style.width='100%';
  const area=Math.max(1,size.x*size.z),N=Math.round(clamp(area/3,18,60)),dust=[];
  for(let i=0;i<N;i++){const r=.4+R()*.6+Math.min(1.2,span/30),m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),new THREE.MeshLambertMaterial({color:'#d9cfb8',transparent:true,opacity:.8}));
    const edge=R()<.5,px=box.min.x+R()*size.x,pz=box.min.z+R()*size.z;m.position.set(px,.4+(edge?0:R()*Math.min(size.y,6)*.6),pz);T.sc.add(m);dust.push({m,v:[(R()-.5)*2,2+R()*3,(R()-.5)*2]})}
  BUILDFX={dust,t:0};CAM.shake=.6;
  setTimeout(()=>{S.up[k]++;if(k==='derby'){S.fans=clamp(S.fans+10,0,100);S.media=clamp(S.media+10,0,100)}if(k==='fanzone')S.fans=clamp(S.fans+6,0,100);if(k==='stadlights')S.fans=clamp(S.fans+2,0,100);if(k==='roof')S.fans=clamp(S.fans+5,0,100);buildDynamic();applyLight(LCUR.v);if(k==='jugend')respawnYouth();CAM.shake=.4;bd.classList.remove('on');S.log.unshift(`${u.n}: ${u.lv[l][0]} is finished.`);toast(`${u.lv[l][0]} done!`);
    const [sx,sy]=toScreen(ctr.x,box.max.y*.7,ctr.z);burst(sx,sy,CAT[u.cat].c);setTimeout(()=>{PAUSE=false;CAM.focus=null;CAM.zoom=CAM.uz;if(Math.abs(CAM.yaw-yaw0)>.01)tweenYaw(yaw0,900);save()},2200)},2500)})}
let BUILDFX=null;
function burst(sx,sy,col){for(let i=0;i<22;i++){const el=document.createElement('span');el.className='fly';el.textContent='✦';el.style.color=col;el.style.left=sx+'px';el.style.top=sy+'px';el.style.fontSize=(12+R()*14)+'px';document.body.appendChild(el);const a=R()*6.28,d=50+R()*80;el.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(-50%,-50%) translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1)`,opacity:0}],{duration:800+R()*300,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>el.remove()}}
/* Squad, League */
function kader(tab){tab=tab||'a';const list=tab==='a'?S.players:S.youth;openSheet(`<h2>Squad</h2><div class="tabs">${[['a','First team'],['j','Youth']].map(([k,n])=>`<button data-ktab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div><button class="btn ghost" data-hub="tm" style="margin:8px 0">Transfer market</button>
  ${tab==='j'&&!S.up.jugend?'<p class="sub">Build the youth pitch first. Then the youngsters train along.</p>':''}<div class="pgrid">${list.map(p=>`<button class="pcard" data-prof="${p.id}">${por(p.id,150,107)}<span class="ovr">${ovr(p)}</span><span class="pos">${p.pos}</span>${p.wish>=0?'<span class="wish">!</span>':''}<b>${esc(p.name)}</b><small>${hearts(p.heart)} · Fit ${Math.round(p.fit)}${p.inj?' · injured':''}</small><div class="mini">${CK.map(k=>`<i><em style="width:${p.a[k]*5}%;background:${CAT[k].c}"></em></i>`).join('')}</div></button>`).join('')}</div><button class="btn ghost" data-close>Close</button>`,{full:true,scene:sceneAt(-50,12,{el:.95,zoom:.5,frac:.2})});
  card.querySelectorAll('.pcard canvas').forEach(c=>{c.style.width='100%';c.style.height='auto'})}
function liga(){const t=table(),nx=opp();openSheet(`<h2>${LVLN[lvl()]}</h2><p class="sub">Season ${S.season} · Matchday ${Math.min(md(),SEASON_MD)} of ${SEASON_MD} · ${lvl()===5?'top 2 promoted':lvl()===1?'bottom 2 relegated':'top 2 up · bottom 2 down'}</p><table><tr><th>#</th><th>Club</th><th class="n">Sp</th><th class="n">Goals</th><th class="n">Pts</th></tr>${t.map((x,i)=>`<tr class="${x.n===CLUB?'me':''}"><td style="box-shadow:inset 3px 0 ${i<2&&lvl()>1?'var(--ok)':i>=8&&lvl()<5?'var(--acc)':'transparent'}">${i+1}</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${x.c1};margin-right:6px"></span>${esc(x.n)}</td><td class="n">${x.Sp}</td><td class="n">${x.G}:${x.A}</td><td class="n"><b>${x.P}</b></td></tr>`).join('')}</table><p class="sub" style="margin-top:10px">Next opponent: ${esc(nx.n)} · strength ${Math.round(nx.str*5+18)}</p><button class="btn ghost" data-close>Close</button>`)}
