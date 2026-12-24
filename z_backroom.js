/* ===== Back room: staff room, clubhouse bar, gym, ice baths, video room (z_backroom.js) ===== */
const BK={up:null,pill:0,por:{},inj:null};
const BKR=[
  {k:'co',d:'Runs the drills with you. Every session teaches more.',n:'Assistant coach',c:'#5fd0ff',base:300,fx:s=>`Training XP +${s*4}% in every skill`},
  {k:'fit',d:'Keeps legs fresh and bodies in one piece.',n:'Fitness coach',c:'#7fe0a0',base:250,fx:s=>`Fitness +${s*2} a day · ${s*6}% of training knocks avoided`},
  {k:'gk',d:'Works only with the keepers. Shot-stopping and positioning.',n:'Goalkeeping coach',c:'#ffc43a',base:180,fx:s=>`Keepers learn Defence ${s*20}% faster`},
  {k:'an',d:'Studies every opponent frame by frame.',n:'Analyst',c:'#c58bff',base:220,fx:s=>`Opponent ${s*2}% weaker on matchday · stronger video insights`},
  {k:'chef',d:'Fuel for the week. Food, drinks, diet plans.',n:'Nutritionist & chef',c:'#ff9f43',base:200,fx:s=>`Fitness +${s} a day · Morale +${Math.ceil(s/2)} a week · diet plans`},
  {k:'physio',d:'Treats the knocks and gets players back sooner.',n:'Physio',c:'#ff7a5c',base:260,fx:s=>`${s*12}% chance a day to heal an injury a day early`},
  {k:'sc',d:'Finds talent and reports on who comes next.',n:'Scout',c:'#21d07a',base:200,fx:s=>`Youngsters learn ${s*15}% faster · +${s*2} Threat a week`},
  {k:'kit',d:'Boots, shirts, routines. A happy dressing room.',n:'Kit manager',c:'#8e9792',base:120,fx:s=>`Morale +${s} a week · kick-off chemistry +${s}%`}];
const BKRk=k=>BKR.find(r=>r.k===k);
const BKFN=['Dale','Morag','Theo','Priya','Callum','Ines','Rhys','Hannah','Owen','Tariq','Sinead','Marco','Freya','Jonah','Ada','Kofi','Lars','Mei','Bram','Nadia','Gus','Elif','Rory','Signe','Wes','Paula','Dev','Orla'];
const BKLN=['Pembury','Achterberg','Lowe','Okonjo','Sandoval','Brannigan','Halloran','Whitcombe','Varga','Lindgaard','Mbalu','Trent','Quigley','Fairbairn','Ostrova','Penhallow','Duarte','Kettering','Ashdown','Morrow','Castellane','Rudd','Haverly','Nyqvist'];
const BKTR=['Ex-pro','Loves data','Old school','Calm voice','Workaholic','Young and hungry','Big network','Players trust them','Ex-academy','Tough but fair'];
const BKSK=['#f1c9a5','#e0ac83','#c68a5e','#8d5a3b','#5e3a24'],BKHR=['#2a1c12','#4a3020','#a0a0a0','#d9b26a','#1a1a1a','#7a3b1e','#d9d9d9'];
function bkS(){if(!S.bk)S.bk={};const b=S.bk;
  if(!b.st)b.st={co:{n:'Brennan',full:'Assistant Coach Brennan',s:2,core:1,id:'co'},physio:{n:'Dr. Lena Moll',full:'Dr. Lena Moll',s:2,core:1,id:'physio'}};
  if(!b.bar)b.bar={p:2,sp:'none'};if(!b.gym)b.gym={GK:'none',DF:'none',MF:'none',ST:'none'};if(!b.nut)b.nut='bal';if(b.ice===undefined)b.ice=-1;
  if(b.off===undefined||b.offWk!==S.week){b.offWk=S.week;b.off={};BKR.forEach((r,ri)=>{if(!b.st[r.k]||!b.st[r.k].core)b.off[r.k]=bkCands(r,ri)})}
  return b}
const bkStars=k=>{const b=S.bk&&S.bk.st&&S.bk.st[k];return b?b.s:0};
const bkLvF=()=>[1,4,2.6,1.8,1.3,1][lvl()]||1;
const bkWage=(r,s)=>Math.round(r.base*(.6+.4*Math.pow(s,1.5))*bkLvF()/10)*10;
function bkCands(r,ri){const g=rng(S.week*7919+ri*131+(S.club&&S.club.c1?S.club.c1.charCodeAt(2):3)),out=[];const n=g()<.35?2:3;
  for(let i=0;i<n;i++){const x=g(),s=x<.2?1:x<.5?2:x<.78?3:x<.93?4:5;const fn=BKFN[Math.floor(g()*BKFN.length)],ln=BKLN[Math.floor(g()*BKLN.length)];
    out.push({id:'c'+S.week+'_'+ri+'_'+i,n:fn+' '+ln,s,w:Math.round(bkWage(r,s)*(.85+g()*.3)/10)*10,tr:BKTR[Math.floor(g()*BKTR.length)],look:{skin:BKSK[Math.floor(g()*5)],hair:BKHR[Math.floor(g()*7)],hs:Math.floor(g()*4),cap:g()<.15?1:0,shirt:r.c}})}
  return out}
const bkWages=()=>{const b=bkS();let t=0;for(const k in b.st){const x=b.st[k];if(x&&!x.core)t+=x.w}return t};
const bkStarH=(s,col)=>`<span class="bk-st" style="color:${col||'var(--warn)'}">${'★'.repeat(s)}<i>${'★'.repeat(5-s)}</i></span>`;
function bkPorObj(k,x){if(x.core){const p=staffP(x.id);return p}return {id:'bk_'+(x.cid||x.id),staff:1,skin:x.look.skin,hair:x.look.hair,hs:x.look.hs,cap:x.look.cap,shirt:x.look.shirt,heart:7}}
function bkPor(key,obj,w,h){BK.por[key]=obj;return `<canvas data-bkpor="${key}" style="width:${w}px;height:${h}px" data-w="${w}" data-h="${h}"></canvas>`}
function bkPaint(){document.querySelectorAll('canvas[data-bkpor]').forEach(c=>{const o=BK.por[c.dataset.bkpor];if(o)try{putCanvas(c,portrait(o,+c.dataset.w,+c.dataset.h))}catch(e){}})}
function bkScene(k){const s=T.sites[k]||T.sites.heim;return s?sceneAt(s.x,s.z,{el:.8,zoom:.5,frac:.2}):undefined}
function bkOpen(html,o){openPage(html,o);bkPaint();BK.up=o&&o.up||null}
const bkCan=v=>S.cheat||S.money>=v;
const bkPay=v=>{if(!S.cheat)S.money-=v;hud()};

/* ---------- Staff room ---------- */
function bkStaff(){const b=bkS(),filled=BKR.filter(r=>b.st[r.k]).length,w=bkWages(),avg=filled?BKR.filter(r=>b.st[r.k]).reduce((a,r)=>a+b.st[r.k].s,0)/filled:0;
  const card=(r,i)=>{const x=b.st[r.k];const d=`style="animation-delay:${(.04+i*.03).toFixed(2)}s"`;
    if(!x)return `<button class="bk-card bk-vac bk-ani" ${d} data-bk="role:${r.k}"><span class="bk-plus" style="color:${r.c}">+</span><small style="color:${r.c}">${r.n}</small><b>Vacant</b><span class="bk-fx">${r.d}</span><span class="bk-w" style="color:${r.c}">${(b.off[r.k]||[]).length} candidates ›</span></button>`;
    return `<button class="bk-card bk-ani" ${d} data-bk="role:${r.k}" style="--rc:${r.c}">${bkPor('sr_'+r.k,bkPorObj(r.k,x),52,52)}<small style="color:${r.c}">${r.n}</small><b>${esc(x.n)}</b>${bkStarH(x.s)}<span class="bk-fx">${r.fx(x.s)}</span><span class="bk-w">${x.core?'Club contract':fmt(x.w)+' / wk'}</span></button>`};
  const links=[['bar','Clubhouse bar',S.up.clubhaus?`${['Bargain','Fair','Standard','Pricey','Premium'][b.bar.p]} prices · ${fmt(bkBarInc())} a week`:'Expand the clubhouse to open it',''],
    ...(S.up.video?[['vid','Video room','Analyse '+opp().n,'']]:[]),
    ['appt','Sponsor appointment',slotFree()?'1 slot · cash in':'No slots left today',slotFree()?'':'disabled'],
    ['press','Press conference',S.day===6?(S.pressed===S.week?'Done this week':'Sunday · face the media'):'Sundays only',S.day===6&&S.pressed!==S.week?'':'disabled'],
    ['exp','Expand clubhouse',(S.up.clubhaus||0)>=UP.clubhaus.lv.length?'Fully built':'Next level','' ],['lounge','Players’ lounge','Build or upgrade','']];
  bkOpen(`<h2>Staff room</h2><p class="sub">${filled} of ${BKR.length} roles filled. Good people make every day count.</p>
   <div class="bk-kpi"><div><small>Staff</small><b>${filled}<i>/${BKR.length}</i></b></div><div><small>Wages</small><b>${fmt(w)}<i>/wk</i></b></div><div><small>Avg</small><b>${avg.toFixed(1)}<i>★</i></b></div></div>
   <div class="gl"><span>Your back room</span><span>Tap a role</span></div>
   <div class="bk-grid">${BKR.map(card).join('')}</div>
   <div class="gl">Also in the clubhouse</div>
   ${links.map(([k,t,s,dis],i)=>`<button class="row" data-bk="link:${k}" ${dis}><span class="ic" style="background:${['#ff9f43','#c58bff','var(--warn)','#5fd0ff','var(--ok)','#8e9792'][i%6]}">${t[0]}</span><span>${t}<small>${s}</small></span><span class="bk-chev">›</span></button>`).join('')}
   <button class="btn ghost" data-close>Close</button>`,{back:'Grounds',scene:bkScene('heim')})}
function bkRole(k){const b=bkS(),r=BKRk(k),x=b.st[k],cs=b.off[k]||[];
  const cur=x?`<div class="bk-hero" style="--rc:${r.c}">${bkPor('rh_'+k,bkPorObj(k,x),84,84)}<div><small style="color:${r.c}">${x.core?'Core staff':'Current'} · ${x.tr?esc(x.tr):'Club legend'}</small><b>${esc(x.n)}</b>${bkStarH(x.s)}<span class="bk-fx">${r.fx(x.s)}</span><span class="bk-w">${x.core?'Paid by the chairman':fmt(x.w)+' a week'}</span></div></div>
     ${x.core?(x.s<5?`<button class="btn" data-bk="course:${k}" ${bkCan(bkCourse(x.s))&&b.course!==S.week?'':'disabled'}>Send on a course · ${fmt(bkCourse(x.s))}<small class="bk-bs">${b.course===S.week?'One course a week':`${x.s}★ → ${x.s+1}★: `+r.fx(x.s+1)}</small></button>`:'<p class="sub">Top of the profession. Nothing left to learn.</p>')+'<p class="sub" style="margin-top:10px">Core staff stay with the club. A course adds a star, one course a week.</p>'
      :`<button class="btn ghost bk-sack" data-bk="sack:${k}" ${bkCan(x.w*3)?'':'disabled'}>Sack · ${fmt(x.w*3)} pay-off</button>`}`
    :`<div class="bk-hero bk-vac" style="--rc:${r.c}"><span class="bk-plus" style="color:${r.c}">+</span><div><small style="color:${r.c}">Vacant</small><b>No ${r.n.toLowerCase()}</b><span class="bk-fx">Hire one: ${r.fx(3)} (at 3★)</span></div></div>`;
  const cand=x&&x.core?'':`<div class="gl"><span>Candidates this week</span><span>new on Monday</span></div>${cs.length?cs.map((c,i)=>{const fee=c.w*2+(x?x.w*3:0),diff=x?c.s-x.s:c.s;
      return `<div class="bk-cand bk-ani" style="animation-delay:${(.05+i*.05).toFixed(2)}s">${bkPor('cd_'+c.id,bkPorObj(k,Object.assign({cid:c.id},c)),60,60)}<div class="bk-ci"><b>${esc(c.n)}</b><small>${esc(c.tr)}</small>${bkStarH(c.s)}${x?`<span class="bk-diff ${diff>0?'up':diff<0?'dn':''}">${diff>0?'+':''}${diff}★</span>`:''}<span class="bk-fx">${r.fx(c.s)}</span></div>
        <div class="bk-cw"><b>${fmt(c.w)}</b><small>a week</small><button class="bk-hire" data-bk="hire:${k}:${i}" ${bkCan(fee)?'':'disabled'}>${x?'Replace':'Hire'}<small>${fmt(fee)}</small></button></div></div>`}).join(''):'<p class="sub">Nobody left on the list. New names on Monday.</p>'}
    <p class="sub" style="margin-top:8px">Hiring costs two weeks’ wages up front${x?', plus the pay-off for the current one':''}. Wages show as “Staff” in the weekly finances.</p>`;
  bkOpen(`<h2>${r.n}</h2><p class="sub">${r.d} Better staff, bigger effect.</p>${cur}${cand}<button class="btn ghost" data-bk="staff">All staff</button>`,{back:'Staff room',up:bkStaff})}
const bkCourse=s=>[0,15e3,3e4,6e4,12e4,24e4][s]||0;
function bkDo(a){const [c,k,i]=a.split(':'),b=bkS();
  if(c==='role')return bkRole(k);if(c==='staff')return bkStaff();
  if(c==='hire'){const r=BKRk(k),cd=(b.off[k]||[])[+i];if(!cd)return;const x=b.st[k],fee=cd.w*2+(x&&!x.core?x.w*3:0);if(!bkCan(fee)){toast('Not enough money');return}bkPay(fee);
    b.st[k]=Object.assign({},cd,{cid:cd.id});b.off[k].splice(+i,1);if(x)b.off[k].push(Object.assign({},x,{id:'old'+S.week,w:Math.round(x.w*.95)}));S.log.unshift(`${cd.n} joins as ${r.n.toLowerCase()}.`);toast(`${cd.n.split(' ')[0]} joins the staff`);S.moral=clamp(S.moral+1,0,100);save();return bkRole(k)}
  if(c==='sack'){const x=b.st[k];if(!x||x.core)return;bkPay(x.w*3);delete b.st[k];S.log.unshift(`${x.n} has left the club.`);toast(`${x.n.split(' ')[0]} has cleared the desk`);save();return bkRole(k)}
  if(c==='course'){const x=b.st[k];if(!x||x.s>=5||b.course===S.week)return;const v=bkCourse(x.s);if(!bkCan(v))return;bkPay(v);x.s++;b.course=S.week;toast(`${x.n} passed the course: ${x.s}★`);save();return bkRole(k)}
  if(c==='link'){const go=f=>{BK.up=null;closeSheet().then(f)};
    if(k==='bar')return bkBar(bkStaff);if(k==='vid')return bkVideo(bkStaff);
    if(k==='appt')return go(()=>sponsor());if(k==='press')return go(()=>press());if(k==='exp')return go(()=>ausbau('clubhaus'));if(k==='lounge')return go(()=>ausbau('lounge'))}
  if(c==='bprice'){b.bar.p=clamp(b.bar.p+(+k),0,4);save();return bkBar(BK.up)}
  if(c==='bsp'){b.bar.sp=k;save();return bkBar(BK.up)}
  if(c==='gym'){b.gym[k]=i;save();return bkGym(BK.up)}
  if(c==='nut'){b.nut=k;save();return bkGym(BK.up)}
  if(c==='ice'){bkIce();return bkGym(BK.up)}
  if(c==='regen'){BK.up=null;return regen()}
  if(c==='gymx'){BK.up=null;return closeSheet().then(()=>ausbau('gym'))}
  if(c==='ins'){b.vid={md:md(),i:+k,opp:opp().n};save();toast('Insight locked in for Saturday');return bkVideo(BK.up)}
  if(c==='rev')return bkReview(bkVideoBack());
  if(c==='lesson'){const L=b.last;if(!L||L.rev||!slotFree())return;L.rev=1;const w=CK.slice().sort((x,y)=>L.sh[x]-L.sh[y])[0],v=8+bkStars('an')*3;BK.up=null;closeSheet().then(()=>{gain(w,v);S.moral=clamp(S.moral+1,0,100);toast(`Video session: +${v} ${CAT[w].n}`);logPlan('video');setTimeout(endSlot,700)});return}
  if(c==='vidgo')return bkVideo(bkVideoBack())}
const bkVideoBack=()=>BK.up||null;

/* ---------- Clubhouse bar ---------- */
const BKP=['Bargain','Fair','Standard','Pricey','Premium'],BKPM=[.72,.9,1,1.1,1.16],BKPMO=[2,1,0,-1,-2],BKPPR=[.8,.9,1,1.15,1.3];
const BKSP={none:{n:'No special',d:'Just the usual',inc:0,mo:0,fa:0},quiz:{n:'Quiz night',d:'Busy Thursday',inc:.08,mo:1,fa:0},pie:{n:'Pie & pint deal',d:'Fans pack the bar',inc:.12,mo:0,fa:1},
  curry:{n:'Curry night with the squad',d:'Team bonding',inc:-.05,mo:3,fa:0,tr:1},family:{n:'Family roast',d:'Sunday crowd',inc:.05,mo:0,fa:2},healthy:{n:'Healthy bowls',d:'Needs a chef · fitness +3',inc:-.08,mo:1,fa:0,chef:1}};
const BKMENU=[['Pint of bitter',4.2],['Cup of tea',1.8],['Steak pie',3.9],['Chips & gravy',2.6],['Bacon roll',3.2],['Soft drink',2]];
function bkBarBase(){return [0,3e3,3e3,7e3,12e3][S.up.clubhaus||0]||0}
function bkBarInc(){const b=bkS(),base=bkBarBase();if(!base)return 0;const sp=BKSP[b.bar.sp]||BKSP.none;return Math.round(base*BKPM[b.bar.p]*(1+sp.inc)*(.85+S.fans/330)/10)*10}
function bkBar(up){const b=bkS(),base=bkBarBase(),sp=BKSP[b.bar.sp]||BKSP.none,mo=BKPMO[b.bar.p]+sp.mo,fa=sp.fa+(b.bar.p===0?1:b.bar.p===4?-1:0);
  if(!base){bkOpen(`<h2>Clubhouse bar</h2><p class="sub">The shutters are down. Expand the clubhouse to open the bar.</p><div class="bk-board" style="filter:grayscale(.7) brightness(.8);text-align:center"><div class="bk-bh">THE CLUBHOUSE</div><div style="font:800 44px 'Barlow Condensed';letter-spacing:.12em;color:#ffd0b0">CLOSED</div><div class="bk-spb" style="color:#f2f0e6;opacity:.8">Pints, pies and match talk. Earns money every week once open.</div></div><button class="btn" data-bk="link:exp">Expand clubhouse</button>${up?'<button class="btn ghost" data-bk="staff">Staff room</button>':''}`,{back:up?'Staff room':'Grounds',up,scene:bkScene('heim')});return}
  const pr=BKPPR[b.bar.p];
  bkOpen(`<h2>Clubhouse bar</h2><p class="sub">Set the prices and this week’s special. Fans and players both drink here.</p>
   <div class="bk-board"><div class="bk-bh">THE CLUBHOUSE <span>· today’s menu</span></div>${BKMENU.map(([n,p])=>`<div class="bk-mi"><span>${n}</span><i></i><b>£${(p*pr).toFixed(2)}</b></div>`).join('')}
    <div class="bk-spb">${b.bar.sp!=='none'?`★ Special: ${sp.n}`:'No special this week'}</div></div>
   <div class="gl">Price level</div>
   <div class="bk-step"><button data-bk="bprice:-1" ${b.bar.p?'':'disabled'}>−</button><div><b>${BKP[b.bar.p]}</b><small>${['Cheap pints, full bar','Good value','Normal prices','Nice margin','Top shelf only'][b.bar.p]}</small><div class="bk-dots">${BKP.map((_,i)=>`<i class="${i<=b.bar.p?'on':''}"></i>`).join('')}</div></div><button data-bk="bprice:1" ${b.bar.p<4?'':'disabled'}>+</button></div>
   <div class="gl">Weekly special</div>
   <div class="bk-chips">${Object.entries(BKSP).map(([k,v])=>{const dis=v.chef&&!bkStars('chef');return `<button data-bk="bsp:${k}" class="${b.bar.sp===k?'on':''}" ${dis?'disabled':''}>${v.n}<small>${dis?'needs a chef':v.d}</small></button>`}).join('')}</div>
   <div class="bk-out"><div><small>Bar income</small><b>${fmt(bkBarInc())}<i>/wk</i></b></div><div><small>Morale</small><b class="${mo>0?'up':mo<0?'dn':''}">${mo>0?'+':''}${mo}<i>/wk</i></b></div><div><small>Fans</small><b class="${fa>0?'up':fa<0?'dn':''}">${fa>0?'+':''}${fa}<i>/wk</i></b></div></div>
   ${(S.up.clubhaus||0)<UP.clubhaus.lv.length?`<button class="row" data-bk="link:exp"><span class="ic" style="background:var(--ok)">↑</span><span>Expand the clubhouse<small>A bigger bar sells more</small></span><span class="bk-chev">›</span></button>`:''}
   ${up?'<button class="btn ghost" data-bk="staff">Staff room</button>':'<button class="btn ghost" data-close>Close</button>'}`,{back:up?'Staff room':'Grounds',up,scene:bkScene('heim')})}

/* ---------- Dressing rooms & gym ---------- */
const BKG={none:{n:'Rest',g:0,f:0,d:'No extra work'},str:{n:'Strength',g:2,f:2,d:'Defence XP every day · fitness −4',k:'d',fit:-4},spd:{n:'Speed',g:2,f:2,d:'Threat XP every day · fitness −4',k:'t',fit:-4},
  end:{n:'Endurance',g:2,f:2,d:'Chemistry XP daily · +5 energy at kick-off · fitness −3',k:'c',v:.75,fit:-3},rec:{n:'Recovery',g:0,f:-2,d:'Fitness +6 a day',fit:6},pre:{n:'Prehab',g:1,f:1,d:'30% of training knocks avoided · fitness −1',fit:-1}};
const BKNUT={bal:{n:'Balanced',d:'Fitness +2 a day'},carb:{n:'Carb loading',d:'+5 energy at kick-off'},prot:{n:'High protein',d:'Defence & Threat XP +10%'},comfort:{n:'Comfort food',d:'Morale +2 a week · fitness −1 a day'}};
const BKGRP=[['GK','Keepers'],['DF','Defenders'],['MF','Midfield'],['ST','Strikers']];
const bkGymF=()=>(1+.15*(S.up.gym||0))*(1+.06*bkStars('fit'));
function bkIceOk(){return S.up.icebath&&bkS().ice!==S.week}
function bkIceWin(){return (S.day===5&&S.played)||S.day===6||(S.day===0&&!!(S.bk&&S.bk.last))}
function bkIce(){const b=bkS();if(!bkIceOk())return;b.ice=S.week;const v=bkIceWin()?25:12;let healed=0;allPlayers().forEach(p=>{p.fit=clamp(p.fit+v,0,100);if(p.inj){p.inj--;healed++;if(!p.inj)S.log.unshift(`${p.name} is fit again.`)}});
  toast(`Ice baths: fitness +${v}${healed?`, ${healed} injur${healed>1?'ies':'y'} shorter`:''}`);const s=T.sites.icebath;if(s&&T.me)gainAt({x:s.x,z:s.z-2},'c',3);save();hud()}
function bkGym(up){const b=bkS(),f=bkGymF(),ps=S.players,avg=ps.reduce((a,p)=>a+p.fit,0)/Math.max(1,ps.length),inj=ps.filter(p=>p.inj).length;
  const fcol=v=>v>=75?'var(--ok)':v>=50?'var(--warn)':'var(--acc)';
  const grp=([g,gn])=>{const sel=b.gym[g]||'none',P=BKG[sel],n=ps.filter(p=>p.pos===g).length;
    return `<div class="bk-gp"><div class="bk-gph"><b>${gn}</b><small>${n} players</small><span class="bk-meter"><em>Gains</em>${[0,1,2].map(i=>`<i class="${i<P.g?'g':''}"></i>`).join('')}<em>Load</em>${[0,1,2].map(i=>`<i class="${i<P.f?'f':''}"></i>`).join('')}</span></div>
    <div class="bk-chips sm">${Object.entries(BKG).map(([k,v])=>`<button data-bk="gym:${g}:${k}" class="${sel===k?'on':''}">${v.n}</button>`).join('')}</div><p class="bk-gd">${P.d}${P.g?` · ×${f.toFixed(1)} gym & coach`:''}</p></div>`};
  const ice=S.up.icebath?`<div class="bk-ice"><div><b>Ice baths</b><small>${bkIceOk()?(bkIceWin()?'Right after a match: fitness +25, injuries 1 day shorter':'Best after a match. Now: fitness +12'):'Used this week. Ready again on Monday'}</small></div><button data-bk="ice" ${bkIceOk()?'':'disabled'}>${bkIceOk()?'Session':'Used'}</button></div>`:'';
  const nut=`<div class="gl">Food</div><button class="row" data-bk="kit_open"><span class="ic" style="background:#ff9f43">K</span><span>Kitchen<small>${shFoodLine()}</small></span><span class="bk-chev">›</span></button>`;
  bkOpen(`<h2>Dressing rooms & gym</h2><p class="sub">${['Basic weights corner','Gym','Gym','Performance centre','Performance centre','Elite lab'][S.up.gym||0]} · ${bkStars('fit')?esc(b.st.fit.n)+' runs the sessions':'no fitness coach yet'}</p>
   <div class="bk-kpi"><div><small>Squad fitness</small><b style="color:${fcol(avg)}">${Math.round(avg)}<i>%</i></b></div><div><small>Injured</small><b class="${inj?'dn':''}">${inj}</b></div><div><small>Physio</small><b>${bkStars('physio')}<i>★</i></b></div></div>
   <div class="bk-fitl">${ps.slice().sort((a,b)=>'GKDFMFST'.indexOf(a.pos)-'GKDFMFST'.indexOf(b.pos)).map(p=>`<div class="bk-fr"><span>${p.pos}</span><b>${esc(p.name.split(' ').pop())}</b><div class="bk-fb"><i style="width:${Math.round(p.fit)}%;background:${p.inj?'var(--acc)':fcol(p.fit)}"></i></div><em>${p.inj?`+${p.inj}d`:Math.round(p.fit)}</em></div>`).join('')}</div>
   ${ice}
   <div class="gl"><span>Weekly gym programme</span><span>runs Mon–Fri</span></div>
   ${BKGRP.map(grp).join('')}
   ${nut}
   <div class="gl">Sessions</div>
   <button class="row" data-bk="regen" ${slotFree()?'':'disabled'}><span class="ic" style="background:var(--c)">R</span><span>Recovery session<small>1 slot · everyone fitter</small></span><span class="bk-chev">›</span></button>
   <button class="row" data-bk="gymx"><span class="ic" style="background:var(--ok)">↑</span><span>Expand the gym<small>${(S.up.gym||0)>=UP.gym.lv.length?'Fully built':'Bigger gains, faster recovery'}</small></span><span class="bk-chev">›</span></button>
   <button class="btn ghost" data-close>Close</button>`,{back:up?'Back':'Grounds',up,scene:bkScene('kabine')})}

/* ---------- Video room ---------- */
const BKINS=[
  {t:'Their full-backs push high',d:'Hit the space behind them early.',fx:'os',v:.5,lab:'Attacks find more space'},
  {t:'Keeper hates crosses',d:'Get the ball wide and swing it in.',fx:'os',v:.5,lab:'Better chances in the box'},
  {t:'They fade after the hour',d:'Keep the tempo high, finish strong.',fx:'flow',v:.35,lab:'Momentum boost from kick-off'},
  {t:'Slow to switch on at restarts',d:'Quick throw-ins and free kicks.',fx:'flow',v:.35,lab:'Momentum boost from kick-off'},
  {t:'Their midfield presses as a pack',d:'Play through them with one-twos.',fx:'chem',v:.06,lab:'Team chemistry +6%'},
  {t:'They argue when behind',d:'Stay calm, let them crack.',fx:'chem',v:.06,lab:'Team chemistry +6%'},
  {t:'Long balls to their big striker',d:'Win the first header, sweep up the second.',fx:'e',v:6,lab:'Everyone +6 energy at kick-off'},
  {t:'They foul in midfield',d:'Carry the ball, draw the fouls.',fx:'e',v:6,lab:'Everyone +6 energy at kick-off'}];
function bkInsFor(){const o=opp(),seed=[...o.n].reduce((a,c)=>a*31+c.charCodeAt(0)|0,md()*17),g=rng(seed),fxs=['os','flow','chem','e'],out=[];
  while(out.length<3){const f=fxs.splice(Math.floor(g()*fxs.length),1)[0],c=BKINS.filter(x=>x.fx===f);out.push(c[Math.floor(g()*c.length)])}return out}
const cbOrdBk=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const bkInsPow=()=>1+.15*bkStars('an');
function bkVideo(up){const b=bkS(),o=opp(),tb=table(),pos=tb.indexOf(o)+1,an=bkStars('an'),ins=bkInsFor(),cur=b.vid&&b.vid.md===md()?b.vid.i:-1,pw=bkInsPow();
  const fm=(o.F||[]).slice(-5),fl={S:'W',U:'D',N:'L'},fc={S:'var(--ok)',U:'#8e9792',N:'var(--acc)'};
  let myStr=60;try{const ps=autoLineup().map(findP).filter(Boolean);if(ps.length)myStr=ps.reduce((a,p)=>a+ovr(p),0)/ps.length}catch(e){}const their=Math.round(o.str*5+18),mine=Math.round(myStr);
  const played=S.day===5&&S.played;
  bkOpen(`<h2>Video room</h2><p class="sub">${played?'Match played. Study the next one on Monday.':`Saturday · ${home()?'Home':'Away'} vs ${esc(o.n)}`}</p>
   <div class="bk-opp" style="--o1:${o.c1};--o2:${o.c2}"><div class="bk-oc"><i></i></div><div><small>Next opponent</small><b>${esc(o.n)}</b><span>${pos?cbOrdBk(pos)+' in the table · ':''}${o.P||0} pts</span></div><div class="bk-form">${fm.length?fm.map(r=>`<i style="background:${fc[r]}">${fl[r]}</i>`).join(''):'<em>No games yet</em>'}</div></div>
   <div class="bk-vs"><div><small>Their rating</small><b class="${their>mine?'dn':''}">${their}</b></div><div><small>Our XI</small><b class="${mine>their?'up':''}">${mine}</b></div><div><small>Analyst</small><b>${an?an+'★':'—'}</b></div></div>
   <div class="gl"><span>Pick one insight for Saturday</span><span>${cur>=0?'locked in':'1 of 3'}</span></div>
   ${ins.map((x,i)=>{const lock=i===2&&!an;return `<button class="bk-ins ${cur===i?'on':''} ${lock?'lock':''}" data-bk="ins:${i}" ${lock||played?'disabled':''}><span class="bk-in">${lock?'?':i+1}</span><span><b>${lock?'Hire an analyst to see more':x.t}</b><small>${lock?'A third angle on the opponent':x.d}</small>${lock?'':`<em>${x.lab}${pw>1?` · ×${pw.toFixed(2)} analyst`:''}</em>`}</span>${cur===i?'<span class="bk-tick">✓</span>':''}</button>`}).join('')}
   <div class="gl">Last match</div>
   ${b.last?`<button class="row" data-bk="rev"><span class="ic" style="background:var(--k)">▶</span><span>Review: ${esc(b.last.txt)}<small>${b.last.rev?'Reviewed with the squad':'Rating '+b.last.note.toFixed(1)+' · learn from it'}</small></span><span class="bk-chev">›</span></button>`:'<p class="sub">No match on tape yet.</p>'}
   ${an?'':`<button class="row" data-bk="role:an"><span class="ic" style="background:#c58bff">+</span><span>Hire an analyst<small>Sharper insights, opponent weaker on matchday</small></span><span class="bk-chev">›</span></button>`}
   ${up?'<button class="btn ghost" data-bk="staff">Staff room</button>':'<button class="btn ghost" data-close>Close</button>'}`,{back:up?'Staff room':'Grounds',up,scene:bkScene(T.sites.video?'video':'heim')})}
function bkReview(up){const b=bkS(),L=b.last;if(!L)return;const tot=CK.reduce((a,k)=>a+L.sh[k],0)||1,poss=Math.round(L.pa[0]/Math.max(1,L.pa[0]+L.pa[1])*100),w=CK.slice().sort((x,y)=>L.sh[x]-L.sh[y])[0];
  const bar=(lab,a,c)=>{const t=(a+c)||1;return `<div class="bk-sb"><b>${typeof a==='number'&&a%1?a.toFixed(2):a}</b><div><i style="width:${a/t*100}%"></i><span>${lab}</span></div><b>${typeof c==='number'&&c%1?c.toFixed(2):c}</b></div>`};
  bkOpen(`<h2>Match review</h2><p class="sub">${esc(L.txt)}</p>
   <div class="bk-score"><div><small>${esc(L.home?CLUB:L.opp)}</small><b>${L.home?L.h:L.a}</b></div><span>:</span><div><small>${esc(L.home?L.opp:CLUB)}</small><b>${L.home?L.a:L.h}</b></div></div>
   <div class="bk-stats"><div class="bk-sl"><span>${esc(CLUB)}</span><span>${esc(L.opp)}</span></div>${bar('xG',+L.xg[0].toFixed(2),+L.xg[1].toFixed(2))}${bar('Shots',L.shots[0],L.shots[1])}${bar('Possession %',poss,100-poss)}</div>
   <div class="gl"><span>Where the points came from</span><span>rating ${L.note.toFixed(1)}</span></div>
   <div class="bk-share">${CK.map(k=>`<i style="flex:${Math.max(1,L.sh[k])};background:${CAT[k].c}" title="${CAT[k].n}"></i>`).join('')}</div>
   <div class="bk-legend">${CK.map(k=>`<span><i style="background:${CAT[k].c}"></i>${CAT[k].n} ${Math.round(L.sh[k]/tot*100)}%</span>`).join('')}</div>
   <div class="gl">Best on the day</div>
   ${L.top.map(t=>`<div class="bk-top">${por(t.id,40,40)}<span><b>${esc(t.n)}</b><small>${t.pos}</small></span><em class="${rtCls(t.rt)}">${t.rt.toFixed(1)}</em></div>`).join('')}
   <div class="bk-lesson"><b>Lesson: more ${CAT[w].n}</b><small>Weakest part of the game. A video session with the squad brings +${8+bkStars('an')*3} ${CAT[w].n} points and a bit of morale.</small>
    <button class="btn" data-bk="lesson" ${!L.rev&&slotFree()?'':'disabled'}>${L.rev?'Already reviewed':slotFree()?'Run the session · 1 slot':'No slot free today'}</button></div>
   <button class="btn ghost" data-bk="vidgo">Video room</button>`,{back:'Video room',up:()=>bkVideo(up),scene:bkScene(T.sites.video?'video':'heim')})}

/* ---------- Hooks: world, context bar, actions ---------- */
{const _x=extraBuild;extraBuild=function(){delete T.sites.icebath;delete T.sites.video;const n0=T.dyn.children.length;const r=_x.apply(this,arguments);
  T.dyn.children.slice(n0).forEach(G=>{if(!G.isGroup)return;const bx=new THREE.Box3().setFromObject(G),c=bx.getCenter(new THREE.Vector3());
    if(G.userData.site==='kabine'&&Math.hypot(c.x+56.9,c.z-20.2)<2.5){G.userData.site='icebath';tagSite(G,'icebath');T.sites.icebath={key:'icebath',x:-56.9,z:18.9}}
    if(G.userData.site==='heim'&&Math.hypot(c.x+40.5,c.z+23.4)<2.5){G.userData.site='video';tagSite(G,'video');T.sites.video={key:'video',x:-40.5,z:-21.2}}});return r}}
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(!t||t.kind)return c;bkS();
  if(t.key==='heim'&&c){c.sub='Staff, bar, office';c.acts=[['bkstaff','Staff','Hire & sack',false],['bkbar','Bar',S.up.clubhaus?'Menu & prices':'Closed',false],['office','Office','Mail',false],['club','Club','Overview',false]];c.main='bkstaff'}
  if(t.key==='kabine'&&c){c.sub='Gym, recovery, physio';c.acts=[['bkgym','Gym','Programme',false],['regen','Recovery','1 slot',!slotFree()],['kader','Squad','Overview',false],['ausbau:gym','Expand',(S.up.gym||0)>=UP.gym.lv.length?'Max':'Build',false]];c.main='bkgym'}
  if(t.key==='icebath')return {title:'Ice baths',sub:bkIceOk()?(bkIceWin()?'Perfect timing after the match':'Best right after a match'):'Used this week',acts:[['bkice','Ice bath',bkIceOk()?'Whole squad':'Used',!bkIceOk()],['bkgym','Gym','Programme',false]],main:'bkice'};
  if(t.key==='video')return {title:'Video room',sub:'Next: '+opp().n,acts:[['bkvid','Analyse','Next opponent',false],['bkrev','Review','Last match',!(S.bk&&S.bk.last)]],main:'bkvid'};
  return c}}
{const _d=doAct;doAct=function(a){if(a&&a.startsWith('bk')){if(PAUSE)return;hideCtx();
  if(a==='bkstaff')return bkStaff();if(a==='bkbar')return bkBar(null);if(a==='bkgym')return bkGym(null);if(a==='bkvid')return bkVideo(null);if(a==='bkrev')return bkReview(null);
  if(a==='bkice'){bkIce();return}}return _d.apply(this,arguments)}}
// the tubs sit behind the glass pool hall at the top gym level: let taps go through glass to the ice baths / video dish
{const _tp=tap;tap=function(cx,cy){if(PAUSE||TR.on)return _tp.apply(this,arguments);try{const gs=T.dyn.children.filter(g=>g.userData.site==='icebath'||g.userData.site==='video');
  if(gs.length){const r=glc.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),T.cam);const h=rc.intersectObjects(gs,true)[0];
    if(h){const objs=[...T.pick,...T.dyn.children];T.ents.forEach(en=>{if(en.kind!=='me'&&!en.noPick)objs.push(en.G)});
      const front=rc.intersectObjects(objs,true).filter(x=>x.distance<h.distance-.01&&!gs.some(g=>{let o=x.object;while(o){if(o===g)return true;o=o.parent}return false}));
      if(front.every(x=>{const m=x.object.material;return m&&!Array.isArray(m)&&(m.transparent||m.opacity<1)})){let o=h.object;while(o&&!o.userData.site)o=o.parent;const s=o&&T.sites[o.userData.site];
        if(s){ctlPick(s);return}}}}}catch(err){}return _tp.apply(this,arguments)}}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-bk]');if(!el||el.disabled)return;e.preventDefault();e.stopPropagation();bkDo(el.dataset.bk)},true);
window.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-cbback]'))BK.pill=performance.now()},true);
{const _c=closeSheet;closeSheet=function(){if(BK.up&&performance.now()-BK.pill<900){const f=BK.up;BK.up=null;BK.pill=0;f();return Promise.resolve()}BK.up=null;return _c.apply(this,arguments)}}

/* ---------- Hooks: economy and effects ---------- */
{const _w=weekFinance;weekFinance=function(){let n=_w.apply(this,arguments);bkS();const old=S.fin.inc['Clubhouse bar']||0,v=bkBarInc();S.fin.inc['Clubhouse bar']=v;n+=v-old;const w=bkWages();if(w){S.fin.cost.Staff=-w;n-=w}return n}}
{const _t=weekTick;weekTick=function(){const r=_t.apply(this,arguments);const b=bkS(),sp=BKSP[b.bar.sp]||BKSP.none;let mo=0,fa=0;
  if(bkBarBase()){mo+=BKPMO[b.bar.p]+sp.mo;fa+=sp.fa+(b.bar.p===0?1:b.bar.p===4?-1:0);if(sp.tr)allPlayers().forEach(p=>p.heart=clamp(p.heart+.2,0,10));if(sp.chef&&bkStars('chef'))allPlayers().forEach(p=>p.fit=clamp(p.fit+3,0,100))}
  if(bkStars('chef'))mo+=Math.ceil(bkStars('chef')/2)+(b.nut==='comfort'?2:0);if(bkStars('kit'))mo+=bkStars('kit');if(bkStars('sc'))S.pts.t+=bkStars('sc')*2;
  S.moral=clamp(S.moral+mo,0,100);S.fans=clamp(S.fans+fa,0,100);return r}}
{const _x=xpGain;xpGain=function(p,k,v){let m=1+.04*bkStars('co');if(p&&p.pos==='GK'&&k==='d')m+=.2*bkStars('gk');if(p&&p.young)m+=.15*bkStars('sc');if(bkStars('chef')&&S.bk.nut==='prot'&&(k==='d'||k==='t'))m+=.1;return _x.call(this,p,k,v*m)}}
{const _n=newDay;newDay=function(){const r=_n.apply(this,arguments);const b=bkS(),f=bkGymF(),fs=bkStars('fit'),ch=bkStars('chef'),ph=bkStars('physio');
  allPlayers().forEach(p=>{let d=fs*2+ch+(ch?(b.nut==='bal'?2:b.nut==='comfort'?-1:0):0);
    if(!p.young&&!p.inj){const P=BKG[b.gym[p.pos]||'none'];if(P&&P.k)xpGain(p,P.k,(P.v||1)*1.2*f);if(P)d+=P.fit||0}
    p.fit=clamp(p.fit+d,0,100);if(p.inj&&ph&&R()<.12*ph){p.inj--;if(!p.inj)S.log.unshift(`${p.name} is fit again, thanks to the physio.`)}});return r}}
{const _s=startTraining;startTraining=function(){BK.inj=new Set(allPlayers().filter(p=>p.inj).map(p=>p.id));return _s.apply(this,arguments)}}
{const _e=endSlot;endSlot=function(){if(BK.inj){const b=bkS(),fs=bkStars('fit');allPlayers().forEach(p=>{if(p.inj&&!BK.inj.has(p.id)){const ch=fs*.06+(b.gym[p.pos]==='pre'?.3:0);if(ch&&R()<ch){p.inj=0;S.log.unshift(`${p.name} shook off a knock. ${b.gym[p.pos]==='pre'?'Prehab':'The fitness coach'} paid off.`);toast(`${p.name.split(' ').pop()} shook off a knock`)}}});BK.inj=null}return _e.apply(this,arguments)}}
{const _l=log0;log0=function(){const r=_l.apply(this,arguments);try{if(!M||M.bkDone)return r;M.bkDone=1;const b=bkS(),an=bkStars('an'),km=bkStars('kit');
  if(an)M.os-=.1*an;if(km)M.chem=Math.min(1,M.chem+.01*km);
  let e=0;if(bkStars('chef')&&b.nut==='carb')e+=5;M.xi.forEach(s=>{let x=e;if(b.gym[s.p.pos]==='end')x+=5;if(x)s.e=Math.min(106,s.e+x)});
  if(b.vid&&b.vid.md===md()){const x=bkInsFor()[b.vid.i];if(x){const v=x.v*bkInsPow();if(x.fx==='os')M.os-=v;if(x.fx==='flow')M.flow=(M.flow||0)+v;if(x.fx==='chem')M.chem=Math.min(1,M.chem+v);if(x.fx==='e')M.xi.forEach(s=>s.e=Math.min(108,s.e+v));mlog('Video room: '+x.t.toLowerCase()+'. The lads know the plan.',1)}}
  if(an)mlog(`Analyst ${b.st.an.n.split(' ').pop()} has the opponent mapped.`)}catch(err){}return r}}
{const _f=finishMatch;finishMatch=function(){const r=_f.apply(this,arguments);try{const b=bkS();
  b.last={txt:S.last,opp:M.opp.n,h:M.h,a:M.a,home:home(),note:M.note,xg:M.xg.slice(),shots:M.shots.slice(),pa:M.pa.slice(),sh:{k:M.sh.k,t:M.sh.t,d:M.sh.d,c:M.sh.c},top:(M.rat||[]).slice(0,3).map(s=>({id:s.p.id,n:s.p.name,pos:s.p.pos,rt:s.rt})),rev:0};
  if(b.vid&&b.vid.md===md())b.vid.used=1}catch(err){}return r}}

/* ---------- Styles ---------- */
(()=>{const st=document.createElement('style');st.textContent=`
.bk-ani{animation:bkin .42s cubic-bezier(.2,.8,.2,1) both}@keyframes bkin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.bk-kpi,.bk-out,.bk-vs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 4px}
.bk-kpi>div,.bk-out>div,.bk-vs>div{background:rgba(255,255,255,.06);border-radius:14px;padding:10px 12px}
.bk-kpi small,.bk-out small,.bk-vs small{display:block;font:700 10px Barlow;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.bk-kpi b,.bk-out b,.bk-vs b{font:800 26px/1.1 'Barlow Condensed',Barlow}.bk-kpi i,.bk-out i{font-style:normal;font-size:14px;color:var(--mut);margin-left:2px}
b.up{color:var(--ok)}b.dn{color:var(--acc)}
.bk-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bk-card{position:relative;text-align:left;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid var(--line);border-radius:16px;padding:10px;color:var(--ink);display:flex;flex-direction:column;gap:2px;min-height:168px;font:600 13px Barlow;overflow:hidden}
.bk-card:before{content:'';position:absolute;left:0;top:0;right:0;height:3px;background:var(--rc)}
.bk-card canvas{border-radius:12px;margin-bottom:4px}
.bk-card small{font:700 10px Barlow;letter-spacing:.07em;text-transform:uppercase}
.bk-card b{font:800 18px/1.05 'Barlow Condensed',Barlow}
.bk-fx{font:500 12px/1.3 Barlow;color:rgba(255,255,255,.72)}.bk-w{font:700 12px Barlow;color:var(--mut);margin-top:auto}
.bk-vac{border:1.5px dashed rgba(255,255,255,.18);background:rgba(255,255,255,.02)}
.bk-card.bk-vac b{color:rgba(255,255,255,.55)}
.bk-plus{font:300 40px/1 Barlow;margin:2px 0 6px}
.bk-st{font-size:13px;letter-spacing:1px}.bk-st i{font-style:normal;color:rgba(255,255,255,.15)}
.bk-chev{font-size:22px;color:var(--mut)}
.bk-hero{display:flex;gap:14px;align-items:center;background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border-radius:18px;padding:14px;margin:12px 0 4px;border-left:4px solid var(--rc)}
.bk-hero canvas{border-radius:14px;flex:none}.bk-hero>div{display:flex;flex-direction:column;gap:3px;min-width:0}
.bk-hero small{font:700 10px Barlow;letter-spacing:.08em;text-transform:uppercase}.bk-hero b{font:800 24px/1 'Barlow Condensed',Barlow}
.bk-hero.bk-vac{border-left:4px solid var(--rc)}
.bk-bs{display:block;font:600 11px Barlow;opacity:.75;margin-top:2px}
.btn small.bk-bs{color:#06130c}
.bk-sack{color:var(--acc)!important;border-color:rgba(255,75,62,.4)!important}
.bk-cand{display:grid;grid-template-columns:60px 1fr auto;gap:10px;align-items:center;background:var(--pan2);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:8px}
.bk-cand canvas{border-radius:12px}.bk-ci{display:flex;flex-direction:column;gap:1px;min-width:0}.bk-ci b{font:800 17px/1.1 'Barlow Condensed',Barlow}.bk-ci small{color:var(--mut);font-size:11px}
.bk-diff{display:inline-block;font:800 11px Barlow;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.1);width:max-content}.bk-diff.up{background:rgba(33,208,122,.2);color:var(--ok)}.bk-diff.dn{background:rgba(255,75,62,.18);color:#ffb3ad}
.bk-cw{display:flex;flex-direction:column;align-items:flex-end;gap:2px}.bk-cw b{font:800 18px 'Barlow Condensed'}.bk-cw small{font-size:10px;color:var(--mut)}
.bk-hire{margin-top:4px;border:0;border-radius:10px;background:var(--ok);color:#06130c;font:800 13px Barlow;padding:7px 10px;min-width:74px}.bk-hire small{display:block;color:#06130c!important;opacity:.7;font-size:10px}
.bk-hire:disabled{background:rgba(255,255,255,.1);color:var(--mut)}
.bk-board{background:radial-gradient(circle at 30% 20%,#2f4a3a,#1d2e25 70%);border:8px solid #6b4a2c;border-radius:12px;padding:14px 16px;margin:12px 0;box-shadow:inset 0 0 30px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.4);font-family:'Barlow Condensed',Barlow;color:#f2f0e6}
.bk-bh{font:800 22px 'Barlow Condensed';letter-spacing:.06em;margin-bottom:8px;text-shadow:0 0 1px #fff}.bk-bh span{font-weight:500;font-size:14px;opacity:.7;letter-spacing:0}
.bk-mi{display:flex;align-items:baseline;gap:6px;font-size:18px;padding:2px 0}.bk-mi i{flex:1;border-bottom:2px dotted rgba(255,255,255,.3)}.bk-mi b{font-weight:800;color:#ffe08a}
.bk-spb{margin-top:8px;font:700 16px 'Barlow Condensed';color:#ffd0b0}
.bk-step{display:grid;grid-template-columns:56px 1fr 56px;gap:8px;align-items:center;text-align:center}
.bk-step>button{height:56px;border-radius:14px;border:0;background:rgba(255,255,255,.1);color:#fff;font:600 28px Barlow}.bk-step>button:disabled{opacity:.3}
.bk-step b{font:800 26px/1 'Barlow Condensed'}.bk-step small{display:block;color:var(--mut);font-size:12px}
.bk-dots{display:flex;gap:4px;justify-content:center;margin-top:6px}.bk-dots i{width:22px;height:5px;border-radius:3px;background:rgba(255,255,255,.12)}.bk-dots i.on{background:var(--warn)}
.bk-chips{display:flex;flex-wrap:wrap;gap:6px}
.bk-chips button{flex:1 1 calc(50% - 6px);text-align:left;border:1px solid var(--line);background:var(--pan2);color:var(--ink);border-radius:12px;padding:8px 10px;font:700 13px Barlow}
.bk-chips button small{display:block;font:500 11px Barlow;color:var(--mut)}.bk-chips button.on{background:rgba(33,208,122,.16);border-color:var(--ok);color:#fff}
.bk-chips button:disabled{opacity:.4}
.bk-chips.sm button{flex:1 1 calc(33% - 6px);text-align:center;padding:7px 4px;font-size:12px}
.bk-fitl{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;background:rgba(255,255,255,.04);border-radius:14px;padding:10px 12px;margin:10px 0}
.bk-fr{display:grid;grid-template-columns:20px 1fr 44px 28px;gap:5px;align-items:center;font-size:12px}.bk-fr span{font:700 9px Barlow;color:var(--mut)}.bk-fr b{font:600 12px Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-fr em{font:700 11px Barlow;font-style:normal;text-align:right;color:var(--mut)}
.bk-fb{height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.bk-fb i{display:block;height:100%;border-radius:3px}
.bk-ice{display:flex;align-items:center;gap:10px;background:linear-gradient(120deg,rgba(127,212,242,.22),rgba(127,212,242,.06));border:1px solid rgba(127,212,242,.35);border-radius:14px;padding:12px;margin:8px 0}
.bk-ice div{flex:1}.bk-ice b{font:800 18px 'Barlow Condensed'}.bk-ice small{display:block;color:rgba(255,255,255,.7);font-size:12px}
.bk-ice button{border:0;border-radius:12px;background:#7fd4f2;color:#05222e;font:800 14px Barlow;padding:12px 14px}.bk-ice button:disabled{background:rgba(255,255,255,.1);color:var(--mut)}
.bk-gp{background:var(--pan2);border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:8px}
.bk-gph{display:flex;align-items:baseline;gap:6px;margin-bottom:8px}.bk-gph b{font:800 17px 'Barlow Condensed'}.bk-gph small{color:var(--mut);font-size:11px}
.bk-meter{margin-left:auto;display:flex;align-items:center;gap:3px}.bk-meter em{font:700 9px Barlow;font-style:normal;color:var(--mut);text-transform:uppercase;margin:0 2px 0 6px}
.bk-meter i{width:7px;height:12px;border-radius:2px;background:rgba(255,255,255,.12)}.bk-meter i.g{background:var(--ok)}.bk-meter i.f{background:var(--warn)}
.bk-gd{margin:6px 0 0;font-size:12px;color:var(--mut)}
.bk-opp{display:flex;align-items:center;gap:12px;border-radius:16px;padding:12px;margin:12px 0 0;background:linear-gradient(120deg,color-mix(in srgb,var(--o1) 45%,transparent),rgba(255,255,255,.04))}
.bk-oc{width:46px;height:46px;border-radius:50%;background:var(--o1);border:4px solid var(--o2);flex:none}
.bk-opp>div:nth-child(2){flex:1;min-width:0}.bk-opp small{font:700 10px Barlow;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}.bk-opp b{display:block;font:800 22px/1.05 'Barlow Condensed'}.bk-opp span{font-size:12px;color:rgba(255,255,255,.7)}
.bk-form{display:flex;gap:3px}.bk-form i{width:20px;height:20px;border-radius:5px;font:800 11px/20px Barlow;font-style:normal;text-align:center;color:#111}.bk-form em{font-size:11px;font-style:normal;color:rgba(255,255,255,.6)}
.bk-ins{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;background:var(--pan2);border:1.5px solid var(--line);border-radius:14px;padding:12px;margin-bottom:8px;color:var(--ink)}
.bk-ins b{display:block;font:800 17px/1.1 'Barlow Condensed'}.bk-ins small{display:block;color:rgba(255,255,255,.7);font-size:12px;margin-top:2px}.bk-ins em{display:block;font:700 11px Barlow;font-style:normal;color:var(--k);margin-top:4px}
.bk-in{width:34px;height:34px;border-radius:50%;background:rgba(197,139,255,.2);color:var(--k);font:800 16px/34px Barlow;text-align:center}
.bk-ins.on{border-color:var(--k);background:rgba(197,139,255,.14)}.bk-ins.lock{opacity:.5;border-style:dashed}.bk-ins:disabled:not(.lock){opacity:.6}
.bk-tick{color:var(--k);font:800 20px Barlow}
.bk-score{display:flex;align-items:center;justify-content:center;gap:16px;margin:10px 0;text-align:center}.bk-score b{font:800 56px/1 'Barlow Condensed'}.bk-score small{display:block;font:700 11px Barlow;color:var(--mut);max-width:130px}.bk-score>span{font:800 40px 'Barlow Condensed';color:var(--mut)}
.bk-stats{background:rgba(255,255,255,.05);border-radius:14px;padding:10px 12px}.bk-sl{display:flex;justify-content:space-between;font:700 10px Barlow;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-bottom:4px}
.bk-sb{display:grid;grid-template-columns:36px 1fr 36px;gap:8px;align-items:center;margin:6px 0}.bk-sb b{font:800 15px Barlow}.bk-sb b:last-child{text-align:right}
.bk-sb div{position:relative;height:18px;border-radius:9px;background:rgba(255,75,62,.35);overflow:hidden}.bk-sb div i{display:block;height:100%;background:var(--ok)}.bk-sb div span{position:absolute;inset:0;text-align:center;font:700 11px/18px Barlow;color:#fff}
.bk-share{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:2px}
.bk-legend{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:12px;color:var(--mut)}.bk-legend i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
.bk-top{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}.bk-top canvas{border-radius:10px}.bk-top b{display:block;font:700 14px Barlow}.bk-top small{color:var(--mut);font-size:11px}.bk-top em{font:800 18px Barlow;font-style:normal;padding:2px 8px;border-radius:8px}
.bk-lesson{margin-top:14px;background:linear-gradient(135deg,rgba(197,139,255,.18),rgba(197,139,255,.05));border-radius:14px;padding:12px}.bk-lesson b{font:800 18px 'Barlow Condensed'}.bk-lesson small{display:block;color:rgba(255,255,255,.75);font-size:12px}
`;document.head.appendChild(st)})();
