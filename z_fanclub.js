/* Supporters club (pub) and matchday fan zone: members, fee, fan groups, weekly events, tifo on the stand, fan zone activities */
const FCG={old:{n:'Old Guard',c:'#d6a94f',fee:1.35,want:'Fair prices, quiz nights, the old pub',who:['Ray','Maureen','Stan','Doreen']},
  ultra:{n:'Ultras',c:'#ef5a4c',fee:.9,want:'Tifos, away trips, noise',who:['Kai','Lenny','Mo','Jaz']},
  fam:{n:'Families',c:'#4fb3ea',fee:1.2,want:'Kids’ days, safe fun, cheap tickets',who:['Priya','Tom & the kids','Sara','The Okafors']},
  new:{n:'New Fans',c:'#7fdc8e',fee:.6,want:'Wins, stars, a good show',who:['Finn','Zoe','Dev','Lia']}};
const FCK=['old','ultra','fam','new'];
const FCSAY={old:['Proper football club again. Pint’s on me.','Seen worse. Seen better too.','Back in my day the members’ card cost a fiver.'],
  ultra:['The whole end is bouncing. Keep it loud!','We need something to sing about.','No tifo, no coach, no voice. Wake up, club.'],
  fam:['The kids won’t stop talking about the club.','Nice day out. Bit pricey.','Hard to bring the little ones at these prices.'],
  new:['Got my first members’ card. Hooked!','Fun, but we want wins.','Might just watch from the sofa instead.']};
const FCEV={
  quiz:{n:'Quiz night',ic:'?',cost:1200,lv:1,d:'Pub quiz on club history. Losers buy the crisps.',fx:{old:9,new:3},fans:1,say:['old','Knew every answer since ’78. Brilliant night.']},
  screen:{n:'Away game screening',ic:'TV',cost:800,lv:1,d:'Big screen in the pub for Saturday’s away game. The bar takings come back.',fx:{old:6,ultra:3,new:5},fans:1,bar:1,say:['new','Packed pub, great view, cold drinks.'],gate:()=>S.played?'Saturday’s game is done':home()?'Only in away weeks':''},
  kids:{n:'Kids’ football day',ic:'K',cost:2500,lv:1,slot:1,d:'The squad coaches local kids on the training pitch.',fx:{fam:14,new:4},fans:3,media:3,heart:.2,say:['fam','My lad scored past the real keeper. Made his year.']},
  sign:{n:'Player signing night',ic:'✎',cost:1500,lv:1,slot:1,d:'Three players sign shirts and pose for photos at the pub.',fx:{new:12,fam:6},fans:3,merch:1,tired:.4,say:['new','Got a selfie and a signed shirt!']},
  tifo:{n:'Tifo planning',ic:'▦',cost:4000,lv:2,d:'Paint a giant mosaic for the next home game. It goes up on the stand.',fx:{ultra:12,old:3},media:2,tifo:1,say:['ultra','Three nights of paint. Wait till you see it.'],gate:()=>S.choreo?'A tifo is already ready':''},
  coach:{n:'Away trip coach',ic:'⇢',cost:5000,lv:2,d:'The club pays half the coach to Saturday’s away game.',fx:{ultra:12,old:4},fans:2,moral:3,say:['ultra','Two coaches full. We’ll out-sing them at their place.'],gate:()=>S.played?'Saturday’s game is done':home()?'Only in away weeks':''},
  charity:{n:'Charity match',ic:'♥',cost:3000,lv:2,slot:1,d:'The squad plays a charity game for the local hospital.',fx:{fam:8,old:5},fans:2,media:8,fit:8,say:['fam','Raised a fortune for the ward. Proud of this club.']}};
const TIFOS=[['Stripes','Club colours in bold bands'],['Crest','A giant club crest'],['Name','The club name, stand-high'],['Checks','A chequered wall of colour']];
const FZA={music:{n:'Live music',cost:3000,att:.25,head:0,fx:{new:4,fam:2,ultra:1},d:'Local bands on a small stage'},
  pens:{n:'Penalty shootout game',cost:600,att:.12,head:.8,fx:{fam:3,new:3},d:'Beat the cardboard keeper, win a scarf'},
  food:{n:'Food trucks',cost:0,att:.1,head:3.5,fx:{old:2,new:2},d:'Burgers, pies and tea. We take a cut'},
  kids:{n:'Kids’ corner',cost:1200,att:.2,head:0,fx:{fam:8},d:'Face paint, bouncy goal, mascot hugs'}};

function fcS(){if(!S.fc)S.fc={fee:60,mem:Math.round(120+(S.fans||30)*14),g:{old:62,ultra:56,fam:58,new:52},ev:null,hist:[],feed:[],td:0,mh:[],dm:0,fw:-1};
  if(!S.fz)S.fz={price:4,acts:{food:1,music:1},last:null,pend:0,pw:-1};return S.fc}
const fcFair=()=>40+(5-lvl())*20;
function fcAvg(){const g=fcS().g;return FCK.reduce((a,k)=>a+g[k],0)/4}
function fcFeeF(fee){const r=fee/fcFair();return 1.3/(1+.35*r*r)}
function fcTarget(fee){const F=fcS();fee=fee===undefined?F.fee:fee;return Math.round((150+S.fans*16)*(1+(5-lvl())*.5)*fcFeeF(fee)*(.6+fcAvg()/125)*(S.up.fanclub>1?1.25:1))}
const fcInc=fee=>{const F=fcS();fee=fee===undefined?F.fee:fee;return Math.round(F.mem*fee/52)};
function fcMood(v){return v>=70?['Buzzing','#7fdc8e']:v>=50?['Content','#f2d36b']:v>=32?['Grumbling','#f0a04b']:['Angry','#ef5a4c']}
function fcSay(k,t){const F=fcS();F.feed.unshift({k,t,w:S.week,who:FCG[k].who[(S.week+F.feed.length)%4]});F.feed=F.feed.slice(0,14)}
function fcBump(fx,mult){const g=fcS().g;for(const k in fx)g[k]=clamp(Math.round(g[k]+fx[k]*(mult||1)),0,100)}
function fcBuilt(){return (S.up.fanclub||0)>0}

/* Week tick: members drift to their target, moods react to the fee and settle, fans follow the mood */
{const _w=weekTick;weekTick=function(){const r=_w.apply(this,arguments);try{if(fcBuilt()){const F=fcS();
  const pr=(F.fee-fcFair())/fcFair();FCK.forEach(k=>{let v=F.g[k];v+=(55-v)*.08;v-=pr>0?pr*6*FCG[k].fee:pr*2.5*FCG[k].fee;F.g[k]=clamp(Math.round(v),0,100)});
  if(!F.mh.length)F.mh.push(F.mem);const t=fcTarget(),d=Math.round((t-F.mem)*.3);F.mem=Math.max(20,F.mem+d);F.dm=d;F.mh.push(F.mem);F.mh=F.mh.slice(-12);
  const a=fcAvg();S.fans=clamp(S.fans+Math.round((a-55)/18),0,100);
  const low=FCK.slice().sort((x,y)=>F.g[x]-F.g[y])[0];if(F.g[low]<40)fcSay(low,FCSAY[low][2]);else if(R()<.5){const hi=FCK.slice().sort((x,y)=>F.g[y]-F.g[x])[0];if(F.g[hi]>68)fcSay(hi,FCSAY[hi][0])}}
  if(S.fz){S.fz.pend=0}}catch(e){}return r}}
/* Weekly money: members' fees and the fan zone */
function fzPlan(){const Z=S.fz||(fcS(),S.fz),A=Z.acts;let att=1,head=0,cost=1500;const fx={};
  for(const k in FZA)if(A[k]){const a=FZA[k];att+=a.att;head+=a.head;cost+=a.cost;for(const g in a.fx)fx[g]=(fx[g]||0)+a.fx[g]}
  if(Z.price>10)fx.fam=(fx.fam||0)-4;
  const pf=1/(1+.6*Math.pow(Z.price/8,2)),base=typeof stadGate==='function'?stadGate():2000,n=Math.round(base*.18*att*pf*(.7+S.fans/170));
  const inc=Math.round(n*(Z.price+head));return {n,inc,cost,net:inc-cost,fx}}
{const _f=weekFinance;weekFinance=function(){let n=_f.apply(this,arguments);try{if(fcBuilt()){const v=fcInc();if(v){S.fin.inc['Members’ fees']=v;n+=v}}
  if(S.up.fanzone){fcS();let v=S.fz.pw===S.week?S.fz.pend:(home()&&!S.played?fzPlan().net:0);if(v){if(v>0)S.fin.inc['Fan zone']=v;else S.fin.cost['Fan zone']=v;n+=v}}}catch(e){}return n}}
/* Match results move members and moods; the fan zone runs on home days */
{const _m=finishMatch;finishMatch=function(){const hm=home(),h=M.h,a=M.a,r=_m.apply(this,arguments);try{if(fcBuilt()||S.up.fanzone){const F=fcS();
  if(fcBuilt()){if(h>a){fcBump({old:3,ultra:6,fam:3,new:7});F.mem=Math.round(F.mem*1.02);fcSay(R()<.5?'new':'ultra',pick(['What a win! Best club in the land.','Sang myself hoarse. Worth every penny.']))}
   else if(h<a){fcBump({old:-2,ultra:-3,fam:-2,new:-7});F.mem=Math.round(F.mem*.985);fcSay(R()<.5?'new':'old',pick(['Long way home after that one.','We pay our fees for this?']))}else fcBump({new:-2,old:1})}
  if(hm&&S.up.fanzone){const P=fzPlan();S.fz.pend=P.net;S.fz.pw=S.week;S.fz.last={n:P.n,inc:P.inc,cost:P.cost,w:S.week};if(fcBuilt())fcBump(P.fx,.5);if(P.n>1500)S.fans=clamp(S.fans+1,0,100)}}}catch(e){}return r}}

/* Booking an event */
function fcGate(k){const E=FCEV[k],F=fcS();if((S.up.fanclub||0)<E.lv)return 'Needs the Supporters Club upgrade';if(F.ev&&F.ev.w===S.week)return 'One event per week';
  if(E.slot&&!slotFree())return 'Needs a free slot (weekdays)';if(!S.cheat&&S.money<E.cost)return 'Not enough money';return E.gate?E.gate():''}
function fcSignees(){return allPlayers().filter(p=>!p.inj).sort((a,b)=>ovr(b)-ovr(a)).slice(0,3)}
function fcBook(k){const E=FCEV[k],F=fcS();if(fcGate(k))return;if(!S.cheat)S.money-=E.cost;fcBump(E.fx);
  if(E.fans)S.fans=clamp(S.fans+E.fans,0,100);if(E.media)S.media=clamp(S.media+E.media,0,100);if(E.moral)S.moral=clamp(S.moral+E.moral,0,100);
  if(E.heart)allPlayers().forEach(p=>p.heart=clamp(p.heart+E.heart,0,10));if(E.fit)allPlayers().forEach(p=>p.fit=clamp(p.fit-E.fit,0,100));
  let extra='';if(E.tired){const ps=fcSignees();ps.forEach(p=>p.heart=clamp(p.heart-E.tired,0,10));extra=' '+ps.map(p=>p.name.split(' ').pop()).join(', ')+' signed all night.'}
  if(E.merch){const v=800+S.fans*40;S.money+=v;extra+=` Shirt sales +${fmt(v)}.`}if(E.bar){const v=Math.round(F.mem*2.2);S.money+=v;extra+=` Bar takings +${fmt(v)}.`}
  if(E.tifo){S.choreo=1;S.fc.tifoW=S.week;fcTifoRefresh(true)}
  F.mem=Math.round(F.mem*1.01)+2;F.ev={w:S.week,k};F.hist.unshift({w:S.week,k});F.hist=F.hist.slice(0,10);fcSay(E.say[0],E.say[1]);
  S.log.unshift(`Supporters club: ${E.n}.${extra}`);toast(`${E.n} booked!${extra}`);hud();save();
  if(E.slot){closeSheet();if(typeof logPlan==='function')try{logPlan('fans')}catch(e){}setTimeout(endSlot,700)}else fcPage()}

/* Pages */
(function(){const css=`
.fcx{color:#fff}
.fcx .fcard{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:14px;margin-bottom:10px}
.fcx .k{font:700 11px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.fcx .hero{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
.fcx .huge{font:800 52px/1 'Barlow Condensed',Barlow;letter-spacing:-.01em}
.fcx .dl{font:800 14px Barlow;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.1);display:inline-block;margin-left:6px;vertical-align:10px}
.fcx .up{color:#7fdc8e}.fcx .dn{color:#ff7a6b}
.fcx .spark{width:120px;height:46px;flex:none}
.fcx .mini{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.fcx .mini div{background:rgba(255,255,255,.05);border-radius:14px;padding:8px 10px}.fcx .mini b{display:block;font:800 20px 'Barlow Condensed',Barlow}
.fcx .fee{display:flex;align-items:center;gap:10px;margin:8px 0 4px}
.fcx .fee .v{flex:1;text-align:center;font:800 40px/1 'Barlow Condensed',Barlow}.fcx .fee .v small{display:block;font:600 12px Barlow;color:rgba(255,255,255,.55)}
.fcx .stp{width:50px;height:50px;border-radius:16px;border:0;background:rgba(255,255,255,.12);color:#fff;font:800 26px Barlow}
.fcx .stp:active{transform:scale(.93)}
.fcx input[type=range]{width:100%;accent-color:var(--cc1,#e9b520);margin:6px 0 2px}
.fcx .cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.fcx .cmp div{background:rgba(0,0,0,.22);border-radius:12px;padding:8px 10px;font-size:12px;color:rgba(255,255,255,.65)}.fcx .cmp b{display:block;font:800 18px Barlow;color:#fff}
.fcx .grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.fcx .grp{position:relative;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:11px 11px 10px;overflow:hidden}
.fcx .grp:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--g)}
.fcx .grp b{font:800 18px 'Barlow Condensed',Barlow;display:block}.fcx .grp .mv{font:800 26px/1 'Barlow Condensed',Barlow;color:var(--g)}
.fcx .grp .md{font:700 11px Barlow;color:var(--m)}.fcx .grp small{display:block;font-size:11px;color:rgba(255,255,255,.55);margin-top:5px;line-height:1.25}
.fcx .gb{height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden}.fcx .gb i{display:block;height:100%;background:var(--g);border-radius:3px}
.fcx .wk{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 10px}
.fcx .wk div{background:rgba(255,255,255,.05);border-radius:14px;padding:7px 4px;text-align:center;min-height:74px;border:1px solid transparent}
.fcx .wk div.now{border-color:var(--cc1,#e9b520);background:rgba(255,255,255,.1)}
.fcx .wk small{display:block;font:700 10px Barlow;color:rgba(255,255,255,.5);letter-spacing:.06em}
.fcx .wk .e{display:grid;place-items:center;width:30px;height:30px;margin:5px auto 3px;border-radius:10px;background:rgba(255,255,255,.1);font:800 13px Barlow}
.fcx .wk .e.on{background:var(--cc1,#e9b520);color:var(--cc2,#111)}
.fcx .wk em{font:700 10px Barlow;font-style:normal;color:rgba(255,255,255,.7)}
.fcx .ev{display:block;width:100%;text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:12px;margin-bottom:8px;color:#fff;font:inherit}
.fcx .ev:active:not([disabled]){transform:scale(.98)}
.fcx .ev[disabled]{opacity:.45}
.fcx .ev .t{display:flex;align-items:center;gap:10px}
.fcx .ev .ic{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.1);font:800 15px Barlow}
.fcx .ev b{font:800 19px/1.05 'Barlow Condensed',Barlow;flex:1}.fcx .ev .c{font:800 15px Barlow}
.fcx .ev p{margin:6px 0 7px;font-size:12.5px;color:rgba(255,255,255,.62);line-height:1.3}
.fcx .chs{display:flex;flex-wrap:wrap;gap:5px}
.fcx .ch{font:700 11px Barlow;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.09);color:rgba(255,255,255,.85)}
.fcx .ch.g{background:color-mix(in srgb,var(--g) 22%,transparent);color:var(--g)}
.fcx .ch.w{background:rgba(255,170,60,.16);color:#ffb35c}
.fcx .ch.x{background:rgba(255,90,80,.16);color:#ff8a7e}
.fcx .booked{background:linear-gradient(120deg,color-mix(in srgb,var(--cc1,#e9b520) 40%,transparent),rgba(255,255,255,.04));border:1px solid color-mix(in srgb,var(--cc1,#e9b520) 50%,transparent);border-radius:18px;padding:12px 14px;margin-bottom:10px}
.fcx .booked b{font:800 22px 'Barlow Condensed',Barlow;display:block}
.fcx .tf{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 2px}
.fcx .tf button{border:2px solid transparent;border-radius:12px;padding:0;background:none;color:#fff;font:700 10px Barlow;overflow:hidden}
.fcx .tf button[aria-pressed=true]{border-color:#fff}
.fcx .tf canvas{display:block;width:100%;height:44px}
.fcx .tf span{display:block;padding:3px 0 4px;background:rgba(0,0,0,.35)}
.fcx .fsay{display:flex;gap:9px;margin-bottom:9px;align-items:flex-start}
.fcx .fsay .av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:800 13px Barlow;color:#111;background:var(--g)}
.fcx .fsay .bb{background:rgba(255,255,255,.08);border-radius:4px 16px 16px 16px;padding:8px 11px;font-size:13.5px;line-height:1.3}
.fcx .fsay .bb small{display:block;font:700 10.5px Barlow;color:var(--g);margin-bottom:2px;letter-spacing:.04em}
.fcx .row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.fcx .btn{margin-top:0}
.fcx .tg{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:12px;margin-bottom:8px;color:#fff;font:inherit}
.fcx .tg b{font:800 18px/1.1 'Barlow Condensed',Barlow;display:block}.fcx .tg small{font-size:12px;color:rgba(255,255,255,.6)}
.fcx .tg .fsw{flex:none;width:46px;height:28px;border-radius:99px;background:rgba(255,255,255,.18);position:relative;transition:background .2s}
.fcx .tg .fsw:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.fcx .tg[aria-pressed=true] .fsw{background:#45c46a}.fcx .tg[aria-pressed=true] .fsw:after{transform:translateX(18px)}
.fcx .tg .c{margin-left:auto;font:800 14px Barlow;text-align:right;white-space:nowrap}
.fcx .fzbar{display:flex;height:10px;border-radius:5px;overflow:hidden;margin:10px 0 8px;background:rgba(255,255,255,.08)}.fcx .fzbar i{display:block;height:10px;min-height:10px}
.fcx .flash{animation:fcfl .7s}
@keyframes fcfl{0%{transform:scale(.96);filter:brightness(1.6)}100%{transform:none;filter:none}}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();

function fcSpark(arr){if(arr.length<2)arr=[arr[0]||0,arr[0]||0];const mx=Math.max(...arr),mn=Math.min(...arr),r=mx-mn||1,w=120,h=46;
  const p=arr.map((v,i)=>[(i/(arr.length-1))*(w-6)+3,h-6-((v-mn)/r)*(h-14)]);const d=p.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}"><path d="${d} L${w-3} ${h} L3 ${h}Z" fill="rgba(255,255,255,.08)"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${p[p.length-1][0]}" cy="${p[p.length-1][1]}" r="3.5" fill="#fff"/></svg>`}
const fcCh=(k,v)=>`<span class="ch g" style="--g:${FCG[k].c}">${FCG[k].n} ${v>0?'+':''}${v}</span>`;
function fcFeeBlock(){const F=fcS(),t=fcTarget(),inc=fcInc(),fair=fcFair(),pr=(F.fee-fair)/fair;
  const hit=FCK.filter(k=>pr>.15&&FCG[k].fee>=1).map(k=>FCG[k].n);
  return `<div class="cmp"><div>Fees per week<b id="fcInc">${fmt(inc)}</b></div><div>Members heading to<b id="fcTgt">${num(t)}</b></div></div>
   <p class="sub" id="fcFair" style="margin:8px 0 0;font-size:12px">${pr>.15?`Above the fair price (${fmt(fair)}). ${hit.join(' and ')} will grumble every week.`:pr<-.25?`Cheap. Everyone is happy, the bank less so. Fair price ${fmt(fair)}.`:`Around the fair price for ${LVLN[lvl()]} (${fmt(fair)}).`}</p>`}
function fcPage(){fcS();const F=fcS(),lv=S.up.fanclub||0,y=card.scrollTop,booked=F.ev&&F.ev.w===S.week?FCEV[F.ev.k]:null;
  const mood=fcMood(fcAvg());const nh=home(),nxt=opp();
  const w0=Math.max(S.week-2,S.ss||1),wk=[0,1,2,3,4].map(i=>{const w=w0+i,o=w-S.week,h=F.hist.find(x=>x.w===w),hm=(md()+o)%2===1,e=h?FCEV[h.k]:null;
    return `<div class="${o?'':'now'}"><small>${o===0?'THIS WEEK':`WK ${w}`}</small><span class="e ${e?'on':''}">${e?e.ic:o<0?'–':o===0?'+':'·'}</span><em>${e?esc(e.n.split(' ')[0]):''}${e?'<br>':''}${hm?'Home':'Away'}</em></div>`}).join('');
  const evs=Object.entries(FCEV).map(([k,E])=>{const g=fcGate(k),lock=(S.up.fanclub||0)<E.lv;const need=[];
    if(E.slot)need.push(`<span class="ch w">1 slot</span>`);if(E.tired)need.push(`<span class="ch x">${fcSignees().map(p=>esc(p.name.split(' ').pop())).join(', ')} ♥ −${E.tired}</span>`);if(E.fit)need.push(`<span class="ch x">Squad fitness −${E.fit}</span>`);
    const fx=[...Object.entries(E.fx).map(([g,v])=>fcCh(g,v)),E.fans?`<span class="ch">Fans +${E.fans}</span>`:'',E.media?`<span class="ch">Media +${E.media}</span>`:'',E.moral?`<span class="ch">Morale +${E.moral}</span>`:'',E.heart?`<span class="ch">Squad ♥ +${E.heart}</span>`:'',E.merch?`<span class="ch">Shirt sales</span>`:'',E.bar?`<span class="ch">Bar takings ≈ ${fmt(F.mem*2.2)}</span>`:''].join('');
    const tf=E.tifo&&!lock?`<div class="tf">${TIFOS.map((t,i)=>`<button data-fctd="${i}" aria-pressed="${F.td===i}"><canvas data-fctc="${i}" width="96" height="44"></canvas><span>${t[0]}</span></button>`).join('')}</div>`:'';
    return `<div class="ev" ${g?'style="opacity:.5"':''}><div class="t"><span class="ic">${E.ic}</span><b>${E.n}</b><span class="c">${fmt(E.cost)}</span></div><p>${E.d}</p><div class="chs">${need.join('')}${fx}</div>${tf}
      <button class="btn ${g?'ghost':''}" data-fcev="${k}" ${g?'disabled':''} style="margin-top:9px;min-height:40px">${g?esc(lock?`Supporters Club (level 2) needed`:g):E.slot?'Book · uses a slot':'Book this week'}</button></div>`}).join('');
  const feed=F.feed.length?F.feed.slice(0,5):FCK.map(k=>({k,t:FCSAY[k][F.g[k]>=65?0:F.g[k]>=40?1:2],who:FCG[k].who[0],w:S.week})).slice(0,3);
  const nzt=S.up.fanzone?`<button class="btn ghost" data-fcz="1">Fan zone</button>`:'';
  const tifoUp=S.choreo&&(S.up.fanclub||0)>=1;
  openPage(`<div class="fcx"><h2>${lv>1?'Supporters Club':'The Golden Pint'}</h2><p class="sub">${lv>1?'Members, fan groups and events':'The club pub'} · the fans are <b style="color:${mood[1]}">${mood[0].toLowerCase()}</b> · Saturday ${nh?'at home':'away'} vs ${esc(nxt.n)}</p>
  <div class="fcard"><div class="hero"><div><span class="k">Members</span><div class="huge">${num(F.mem)}${F.dm?`<span class="dl ${F.dm>0?'up':'dn'}">${F.dm>0?'▲':'▼'} ${num(Math.abs(F.dm))}</span>`:''}</div></div>${fcSpark([...F.mh.slice(-11),F.mem])}</div>
   <div class="mini"><div><span class="k">Fans</span><b>${S.fans}</b></div><div><span class="k">Morale</span><b>${S.moral}</b></div><div><span class="k">Media</span><b>${S.media}</b></div></div></div>
  <div class="gl">Yearly membership fee</div>
  <div class="fcard"><div class="fee"><button class="stp" data-fcfee="-10">−</button><div class="v"><span id="fcFee">${fmt(F.fee)}</span><small>per member, per year</small></div><button class="stp" data-fcfee="10">+</button></div>
   <input type="range" min="0" max="240" step="5" value="${F.fee}" data-fcfr="1"><div id="fcFeeB">${fcFeeBlock()}</div></div>
  <div class="gl"><span>Fan groups</span><span>${Math.round(fcAvg())} avg</span></div>
  <div class="grid2">${FCK.map(k=>{const v=F.g[k],m=fcMood(v);return `<div class="grp" style="--g:${FCG[k].c};--m:${m[1]}"><b>${FCG[k].n}</b><span class="mv">${v}</span> <span class="md">${m[0]}</span><div class="gb"><i style="width:${v}%"></i></div><small>Wants: ${FCG[k].want}</small></div>`}).join('')}</div>
  <div class="gl"><span>Events calendar</span><span>one per week</span></div>
  <div class="wk">${wk}</div>
  ${booked?`<div class="booked"><span class="k">Booked this week</span><b>${booked.ic} ${booked.n}</b><span style="font-size:12.5px;color:rgba(255,255,255,.7)">Next pick from Monday, week ${S.week+1}.</span></div>`:''}
  ${tifoUp?`<div class="booked"><span class="k">Tifo ready</span><b>▦ ${TIFOS[F.td||0][0]} mosaic</b><span style="font-size:12.5px;color:rgba(255,255,255,.7)">Goes up on the ${(S.up.st_wall||0)>=1?'Wall':'main stand'} at the next home game.</span><button class="btn ghost" data-fcpeek="1" style="margin-top:9px;min-height:38px">Preview on the stand</button></div>`:''}
  ${booked?`<p class="sub" style="margin:0 0 4px;font-size:12.5px">Next week: ${Object.values(FCEV).filter(E=>(S.up.fanclub||0)>=E.lv).map(E=>E.n).join(' · ')}.</p>`:evs}
  <div class="gl">What the fans say</div>
  ${feed.map(f=>`<div class="fsay" style="--g:${FCG[f.k].c}"><span class="av">${esc(f.who[0])}</span><div class="bb"><small>${esc(f.who)} · ${FCG[f.k].n}</small>${esc(f.t)}</div></div>`).join('')}
  <div class="row2"><button class="btn ghost" data-fcmore="1">Team at the pub</button>${nzt||'<button class="btn ghost" data-close>Back</button>'}</div>
  ${nzt?'<button class="btn ghost" data-close style="margin-top:8px">Back</button>':''}</div>`,{back:'Grounds',scene:sceneAt(80,-24,{el:.8,zoom:.5,frac:.2})});
  card.scrollTop=y;fcDrawTifos()}
function fcDrawTifos(){card.querySelectorAll('canvas[data-fctc]').forEach(c=>{const g=c.getContext('2d');tifoDraw(g,c.width,c.height,+c.dataset.fctc)})}
function fcFeeLive(v){const F=fcS();F.fee=v;const e=$('#fcFee');if(e)e.textContent=fmt(v);const b=$('#fcFeeB');if(b)b.innerHTML=fcFeeBlock()}

/* Fan zone page */
function fzPage(){fcS();const Z=S.fz,P=fzPlan(),y=card.scrollTop,L=Z.last,gate=typeof stadGate==='function'?stadGate():0;
  const nextH=home()&&!S.played?'This Saturday':'Next home game';const tot=Object.values(P.fx).reduce((a,b)=>a+b,0)+8;
  const share=FCK.map(k=>[k,(P.fx[k]||0)+2]);const sum=share.reduce((a,b)=>a+b[1],0);
  openPage(`<div class="fcx"><h2>Fan zone</h2><p class="sub">Matchday party next to the tea hut · opens on home games</p>
  <div class="fcard"><div class="hero"><div><span class="k">${nextH}</span><div class="huge">${num(P.n)}</div><span style="font-size:13px;color:rgba(255,255,255,.65)">expected visitors · crowd ${num(gate)}</span></div>
   <div style="text-align:right"><span class="k">Per home game</span><div style="font:800 30px 'Barlow Condensed',Barlow;color:${P.net>=0?'#7fdc8e':'#ff7a6b'}">${P.net>=0?'+':''}${fmt(P.net)}</div><span style="font-size:12px;color:rgba(255,255,255,.55)">${fmt(P.inc)} in · ${fmt(P.cost)} out</span></div></div>
   <div class="fzbar">${share.map(([k,v])=>`<i style="flex:0 0 ${(v/sum*100).toFixed(1)}%;background:${FCG[k].c}"></i>`).join('')}</div>
   <div class="chs">${share.map(([k,v])=>`<span class="ch g" style="--g:${FCG[k].c}">${FCG[k].n} ${Math.round(v/sum*100)} %</span>`).join('')}</div></div>
  <div class="gl">Entry price</div>
  <div class="fcard"><div class="fee"><button class="stp" data-fzp="-1">−</button><div class="v">${Z.price?fmt(Z.price):'Free'}<small>per visitor</small></div><button class="stp" data-fzp="1">+</button></div>
   <p class="sub" style="margin:6px 0 0;font-size:12px">${Z.price===0?'Free entry pulls the biggest crowd. Money comes from food and games.':Z.price>10?'Steep. Families will stay outside.':'A fair price for a day out.'}</p></div>
  <div class="gl"><span>Activities</span><span>cost per home game</span></div>
  ${Object.entries(FZA).map(([k,a])=>`<button class="tg" data-fza="${k}" aria-pressed="${!!Z.acts[k]}"><span class="fsw"></span><span><b>${a.n}</b><small>${a.d}</small><div class="chs" style="margin-top:5px">${Object.entries(a.fx).map(([g,v])=>fcCh(g,v)).join('')}<span class="ch">Visitors +${Math.round(a.att*100)} %</span>${a.head?`<span class="ch">+${fmt(a.head)} a head</span>`:''}</div></span><span class="c">${a.cost?fmt(a.cost):'free'}</span></button>`).join('')}
  <div class="gl">Last home game</div>
  <div class="fcard">${L?`<div class="mini" style="margin-top:0"><div><span class="k">Visitors</span><b>${num(L.n)}</b></div><div><span class="k">Income</span><b>${fmt(L.inc)}</b></div><div><span class="k">Net</span><b style="color:${L.inc-L.cost>=0?'#7fdc8e':'#ff7a6b'}">${fmt(L.inc-L.cost)}</b></div></div><p class="sub" style="margin:8px 0 0;font-size:12px">Week ${L.w}. Paid out with the weekly finances. Staff and stewards cost ${fmt(1500)} each time.</p>`:'<p class="sub" style="margin:0">No home game with the fan zone yet.</p>'}</div>
  <div class="row2">${fcBuilt()?'<button class="btn ghost" data-fcpage="1">Supporters club</button>':''}<button class="btn ghost" data-close>Back</button></div></div>`,{back:'Grounds',scene:sceneAt(-65,41,{el:.8,zoom:.45,frac:.2})});card.scrollTop=y}

/* Context bars */
{const _x=ctxFor;ctxFor=function(t){if(t&&t.key==='fanzone'&&!t.kind){fcS();const P=fzPlan();return {title:'Fan zone',sub:`About ${num(P.n)} visitors per home game`,main:'fzpage',acts:[['fzpage','Fan zone','Matchday',false],...(fcBuilt()?[['fcpage','Supporters','Club',false]]:[])]}}
  const c=_x.apply(this,arguments);if(c&&t&&t.key==='fanclub'&&!t.kind){fcS();c.sub=`${num(S.fc.mem)} members · fans ${fcMood(fcAvg())[0].toLowerCase()}`;c.acts=c.acts.filter(a=>a[0]!=='fansheet');c.acts.unshift(['fcpage','Supporters','Members & events',false]);c.main='fcpage';c.acts=c.acts.slice(0,4)}return c}}
{const _d=doAct;doAct=function(a){if(a==='fcpage'){if(PAUSE&&!sheet.classList.contains('on'))return;hideCtx&&hideCtx();return fcPage()}if(a==='fzpage'){if(PAUSE&&!sheet.classList.contains('on'))return;hideCtx&&hideCtx();return fzPage()}return _d.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fcev],[data-fcfee],[data-fctd],[data-fcmore],[data-fcz],[data-fzp],[data-fza],[data-fcpage],[data-fcpeek]');if(!b||!sheet.contains(b))return;e.preventDefault();e.stopPropagation();const d=b.dataset;
  if(d.fcev)return fcBook(d.fcev);
  if(d.fcfee){const F=fcS();F.fee=clamp(F.fee+(+d.fcfee),0,240);fcPage();save();return}
  if(d.fctd!==undefined){fcS().td=+d.fctd;fcTifoRefresh(true);fcPage();return}
  if(d.fcmore){return fansSheet()}
  if(d.fcpeek)return fcPeek();
  if(d.fcz)return fzPage();if(d.fcpage)return fcPage();
  if(d.fzp){const Z=S.fz;Z.price=clamp(Z.price+(+d.fzp),0,20);save();return fzPage()}
  if(d.fza){const Z=S.fz;Z.acts[d.fza]=Z.acts[d.fza]?0:1;save();return fzPage()}},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fcfr)fcFeeLive(+t.value)},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fcfr){fcFeeLive(+t.value);save();fcPage()}},true);

function fcPeek(){closeSheet().then(()=>{TIFO.peek=1;fcTifoRefresh(true);const P=TIFO.at||{x:STX+60,z:STZ};
  openSheet(`<h2>${TIFOS[(S.fc&&S.fc.td)||0][0]} tifo</h2><p class="sub">This is how the ${(S.up.st_wall||0)>=1?'Wall':'main stand'} looks at kick-off of the next home game.</p><button class="btn" data-fcpage="1">Back to the club</button>`,{compact:true,scene:Object.assign(sceneAt(P.x,P.z,{yaw:P.yaw,el:.38,zoom:1.3,frac:.5}),{ms:1400}),onClose:()=>{TIFO.peek=0;fcTifoRefresh(false)}})})}
/* Fan zone gets its own tap target; tifo mosaic on the stand */
{const _e=extraBuild;extraBuild=function(){delete T.sites.fanzone;const before=new Set(T.dyn.children);const r=_e.apply(this,arguments);
  if(S.up.fanzone){T.dyn.children.filter(c=>!before.has(c)&&c.isGroup&&c.userData.site==='fanshop').forEach(G=>{let ok=true,n=0;G.traverse(m=>{if(m.isMesh){n++;if(m.position.x>-50||m.position.z<30)ok=false}});
    if(ok&&n){G.userData.site='fanzone';tagSite(G,'fanzone')}});T.sites.fanzone={key:'fanzone',x:-65,z:40.5}}return r}}
function tifoDraw(g,W,H,d){const c1=(S.club&&S.club.c1)||CC[0],c2=(S.club&&S.club.c2)||CC[1];g.fillStyle=c1;g.fillRect(0,0,W,H);
  if(d===0){const n=7;for(let i=0;i<n;i++){if(i%2){g.fillStyle=c2;g.fillRect(i*W/n,0,W/n+1,H)}}}
  else if(d===1){g.fillStyle=c2;g.fillRect(0,0,W,H*.08);g.fillRect(0,H*.92,W,H*.08);try{drawCrest(g,W/2,H*.52,H*.78,c1,c2)}catch(e){g.beginPath();g.arc(W/2,H/2,H*.36,0,7);g.fillStyle=c2;g.fill()}}
  else if(d===2){g.fillStyle=c2;g.font=`800 ${H*.62}px "Barlow Condensed",Barlow,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(CLUB||'').toUpperCase(),W/2,H*.54,W*.94);g.fillRect(0,0,W,H*.07);g.fillRect(0,H*.93,W,H*.07)}
  else{const s=H/4;for(let y=0;y<4;y++)for(let x=0;x<Math.ceil(W/s);x++)if((x+y)%2){g.fillStyle=c2;g.fillRect(x*s,y*s,s+.5,s+.5)}}
  if(W>200){g.globalAlpha=.12;g.fillStyle='#000';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,1);for(let x=0;x<W;x+=6)g.fillRect(x,0,1,H);g.globalAlpha=1}}
const TIFO={m:null,d:-1,on:false};
function fcTifoWant(){return !!((S.choreo&&home()&&S.day===5&&!S.played)||(M&&M.choreo))}
function fcTifoRefresh(force){const m=TIFO.m;if(!m)return;const want=fcTifoWant()||!!TIFO.peek;if(force||TIFO.d!==(S.fc?S.fc.td||0:0)){TIFO.d=S.fc?S.fc.td||0:0;const tx=m.material.map;tifoDraw(tx.image.getContext('2d'),tx.image.width,tx.image.height,TIFO.d);tx.needsUpdate=true}
  if(m.visible!==want)m.visible=want}
{const _s=stadiumBuild;stadiumBuild=function(){const r=_s.apply(this,arguments);TIFO.m=null;try{const sg=T.stadium;if(!sg)return r;const U=S.up,P=STD;
  const wall=(U.st_wall||0)>=1,E=[[7,1.2,.55],[16,1.25,.85],[30,1.05,.88]][U.st_wall||0],Sm=[[6,1.2,.55],[12,1.15,.78],[12,1.15,.78]][U.st_main||0],t=wall?E:Sm;
  const depth=t[0]*t[1],top=t[0]*t[2],len=wall?P.pitchZ*2+P.gap*2:P.pitchX*2+P.gap*2,sl=Math.atan2(top,depth),hyp=Math.hypot(depth,top);
  const W=new THREE.Group();W.rotation.y=wall?0:-Math.PI/2;sg.add(W);
  const tw=Math.round(Math.min(len*.9,wall?len*.9:60)),th=hyp*.9,cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(128,Math.round(1024*th/tw));
  const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(tw,th),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}));
  const d0=wall?P.pitchX+P.gap:P.pitchZ+P.gap,nx=-Math.sin(sl),ny=Math.cos(sl),lift=t[2]+.25;
  m.position.set(d0+depth/2+nx*lift,top/2+ny*lift,0);m.rotation.order='YXZ';m.rotation.y=-Math.PI/2;m.rotation.x=-(Math.PI/2-sl);m.userData.noBake=true;m.renderOrder=3;W.add(m);
  sg.updateMatrixWorld(true);const wp=m.getWorldPosition(new THREE.Vector3());TIFO.at={x:wp.x,z:wp.z,yaw:wall?-Math.PI/2:Math.PI};TIFO.m=m;TIFO.d=-1;m.visible=false;fcTifoRefresh(true)}catch(e){}return r}}
setInterval(()=>{try{fcTifoRefresh(false)}catch(e){}},700);
