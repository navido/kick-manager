/* ===== Tips: the staff tell you what to improve ===== */
const TIPS_AREA={money:['Money','#21d07a'],team:['Team','#5fd0ff'],club:['Club','#c58bff'],build:['Build','#ffc43a']};
function tipsList(){
  const out=[],add=(id,area,pri,t,d,go,gl)=>out.push({id,area,pri,t,d,go,gl:gl||'Go'}),tr=f=>{try{f()}catch(e){}};
  const b=S.bk&&S.bk.st||{},inc=()=>Object.values(S.fin.inc).reduce((a,x)=>a+x,0),cost=()=>-Object.values(S.fin.cost).reduce((a,x)=>a+x,0);
  let net=0;tr(()=>{net=weekFinance()});
  // money
  const L0=S.matchday&&S.matchday.last,tix=(S.fin.inc.Tickets||0)>0,est=net+(!tix&&L0&&L0.gate?Math.round(L0.gate/2):0);
  tr(()=>{if(est<0)add('net','money',100,`You lose about ${fmt(-est)} a week.`,!tix&&!L0?'Wages and upkeep are higher than income. Ticket money from home games is not counted yet.':'Wages and upkeep are higher than income. Check where the money goes.',finSheet,'Finances')});
  tr(()=>{if(!S.cheat&&cost()>0&&S.money<cost()*2)add('cash','money',96,'Cash is running low.',`You have less than two weeks of costs in the bank. Earn more or cut wages.`,finSheet,'Finances')});
  tr(()=>{if(!S.spons.main)add('spons','money',90,'No shirt sponsor yet.','A main sponsor pays you every week. Pick one now.',sponsorSheet,'Sponsors')});
  tr(()=>{if(typeof boardSlots==='function'&&S.spons.boards.length<boardSlots())add('boards','money',68,`${boardSlots()-S.spons.boards.length} ad boards are empty.`,'Sell pitch-side boards for extra weekly money.',sponsorSheet,'Sponsors')});
  tr(()=>{if(!S.up.fanshop)add('shop','build',76,'Build a club shop.','Fans buy shirts and scarves every week.',()=>openTree('fanshop'),'Build')});
  tr(()=>{const L=S.matchday&&S.matchday.last;if(!L||!L.cap)return;const r=L.crowd/L.cap;
    if(r>=.97)add('sold','money',66,'Your last home game was sold out.','Raise ticket prices a little, or add seats.',mdPage,'Tickets');
    else if(r<.6)add('empty','money',64,`${Math.round((1-r)*100)} % of seats stayed empty.`,'Lower ticket prices or run a marketing campaign.',mdPage,'Tickets')});
  tr(()=>{const i=inc()+(!tix&&L0&&L0.gate?L0.gate/2:0),w=-(S.fin.cost.Wages||0);if(L0&&i>0&&w/i>.7)add('wages','money',56,`Wages take ${Math.round(w/i*100)} % of your income.`,'Sell or loan a player you do not use.',tmOpen,'Transfers')});
  // team
  tr(()=>{const t=S.players.filter(p=>!p.inj&&p.fit<55).length;if(t>=3)add('tired','team',62,`${t} players are tired.`,'Pick light training for a day so they recover.',trainSheet,'Training')});
  tr(()=>{const n=S.players.filter(p=>p.inj).length;if(n&&!b.physio)add('inj','team',52,`${n} player${n>1?'s are':' is'} injured.`,'A physio gets injured players back sooner.',bkStaff,'Staff')});
  tr(()=>{if(S.moral<45)add('moral','team',54,'Team morale is low.','A win helps most. A kit manager or chef lifts the mood every week.',bkStaff,'Staff')});
  tr(()=>{if(!b.co)add('co','team',46,'Hire an assistant coach.','Every training session gives more XP.',bkStaff,'Staff')});
  tr(()=>{if(!b.an&&S.week>=2)add('an','team',30,'Hire an analyst.','You see the opponent\u2019s likely line-up, and the assistant picks better tactics.',bkStaff,'Staff')});
  tr(()=>{const c=gdS().cond;if(c<55)add('pitch','team',58,'The pitch is worn.','Water and roll it. Good grass makes training work better.',()=>gdPage(),'Groundsman')});
  // club
  tr(()=>{if(S.fans<35)add('fans','club',50,'Few fans follow the club.','Run a marketing campaign to bring more people in.',marketingSheet,'Marketing')});
  tr(()=>{if(S.media<35)add('media','club',34,'The press does not like you.','Face the media at the Sunday press conference.',pressSheet,'Press')});
  // affordable upgrades
  tr(()=>{for(const tab in TREE){const by=treeState(treeNodes(tab));for(const id in by){const n=by[id],u=UP[n.key];if(n.s!=='avail'||!u||(S.up[n.key]||0)>=u.lv.length)continue;
      if(canPay(u.cost(S.up[n.key]||0))){add('up','build',61,`You can build ${u.n} now.`,`${u.lv[S.up[n.key]||0][1]||'It makes the club stronger.'}`,()=>openTree(n.key),'Build');return}}}});
  const hid=S.tipHide||{};return out.filter(x=>hid[x.id]!==S.week).sort((a,c)=>c.pri-a.pri)}
let TIPS_CUR=[];
function tipsSheet(){TIPS_CUR=tipsList();const L=TIPS_CUR.slice(0,6);
  openSheet(`<div style="display:flex;align-items:center;gap:10px;margin:4px 0 6px">${por('s:co',40,40)}<div><h2 style="margin:0">What to do next</h2><p class="sub" style="margin:2px 0 0">${L.length?'Brennan and the staff looked at the club. Most important first.':'All good. Nothing needs your attention right now.'}</p></div></div>
  ${L.map((x,i)=>{const [an,ac]=TIPS_AREA[x.area];return `<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)"><span style="flex:none;width:4px;align-self:stretch;border-radius:2px;background:${ac}"></span><div style="flex:1;min-width:0"><small style="font:700 10px Barlow;letter-spacing:.1em;text-transform:uppercase;color:${ac}">${an}</small><b style="display:block;font:800 15px/1.2 Barlow">${esc(x.t)}</b><small style="display:block;font:500 12.5px/1.3 Barlow;color:var(--mut)">${esc(x.d)}</small></div><div style="flex:none;display:flex;flex-direction:column;gap:4px;align-items:stretch"><button data-tipgo="${i}" style="border:0;border-radius:10px;padding:7px 12px;background:#f3f5f4;color:#0b0d0c;font:800 13px Barlow">${esc(x.gl)}</button><button data-tiphide="${i}" style="border:0;background:none;color:var(--mut);font:600 11px Barlow">Later</button></div></div>`}).join('')}
  <button class="btn ghost" data-close>Close</button>`)}
{const btn=document.createElement('button');btn.id='tipsBtn';btn.setAttribute('data-tipsopen','1');
 btn.style.cssText='position:absolute;right:12px;z-index:30;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer;display:none;align-items:center;gap:6px;height:30px;padding:0 10px 0 12px;border:1px solid rgba(255,255,255,.14);border-radius:15px;background:rgba(10,14,12,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f3f5f4;font:800 13px Barlow';
 btn.innerHTML='Tips<b style="min-width:18px;height:18px;border-radius:9px;background:#ffc43a;color:#111;font:800 11px/18px Barlow;text-align:center;padding:0 4px"></b>';
 (document.getElementById('app')||document.body).appendChild(btn);
 let lastT=0;const fireT=e=>{e.preventDefault();e.stopPropagation();const t=performance.now();if(t-lastT<600)return;lastT=t;tipsSheet()};btn.removeAttribute('data-tipsopen');btn.addEventListener('pointerdown',e=>e.stopPropagation(),true);btn.addEventListener('pointerup',fireT);btn.addEventListener('click',fireT);
 let lastWeek=null,n=0;
 const tick=()=>{try{const st=$('#p-k'),row=st&&st.parentElement,vis=row&&row.offsetParent&&!PAUSE&&!sheet.classList.contains('on')&&!(typeof M!=='undefined'&&M)&&S.club;
   if(!vis){btn.style.display='none';return}
   const r=row.getBoundingClientRect(),a=$('#app').getBoundingClientRect();btn.style.top=(r.bottom-a.top+8)+'px';
   if(++n%4===1)TIPS_CUR=tipsList();const c=TIPS_CUR.length;btn.style.display=c?'flex':'none';btn.querySelector('b').textContent=c;
   if(lastWeek!==S.week){const first=lastWeek===null;lastWeek=S.week;if(!first&&c)setTimeout(()=>{if(!PAUSE&&!sheet.classList.contains('on'))toast('Tip: '+TIPS_CUR[0].t)},2500)}}catch(e){}};
 setInterval(tick,500);
 document.addEventListener('click',e=>{const t=e.target.closest('[data-tipsopen],[data-tipgo],[data-tiphide]');if(!t)return;e.stopPropagation();e.preventDefault();
   if(t.dataset.tipsopen){tipsSheet();return}
   const x=TIPS_CUR[+(t.dataset.tipgo??t.dataset.tiphide)];if(!x)return;
   if(t.dataset.tiphide!==undefined){S.tipHide=S.tipHide||{};S.tipHide[x.id]=S.week;save();tipsSheet();return}
   closeSheet().then(()=>{try{x.go()}catch(err){toast('Could not open that right now.')}})},true)}
