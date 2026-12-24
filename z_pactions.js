/* ===== Player profile: coach action items ===== */
const PA_KEY={GK:['d'],DF:['d','c'],MF:['k','c'],ST:['t','k']};
function paItems(p){const out=[],add=(pri,t,d,act,lab,dis)=>out.push({pri,t,d,act,lab,dis:!!dis}),today=dayKey(),talked=p.talked===today,b=S.bk&&S.bk.st||{};
  const sf=typeof slotFree==='function'?slotFree():true;
  if(p.inj)add(95,`Injured for ${p.inj} more day${p.inj>1?'s':''}.`,b.physio?'The physio is on it. Keep him out of the line-up.':'A physio would get him back sooner.',b.physio?'':'staff','Staff');
  if(p.heart<4)add(90,'He is unhappy.','Talk to him. An unhappy player trains worse and may want to leave.','talk',talked?'Talked today':'Talk',talked);
  else if(!talked&&p.heart<7)add(55,'Build his trust.','A short talk raises his trust in you.','talk','Talk');
  if(typeof pmInfo==='function'){try{const I=pmInfo(p);if(I.r&&(I.state==='risk'||I.state==='hard'))add(88,'You promised him games.','Start him on Saturday, or he loses trust.','',null)}catch(e){}}
  if(p.last>=7.5&&p.praised!==today)add(70,`Great last game (${p.last.toFixed(1)}).`,'Praise him. It lifts his trust and team chemistry.','praise','Praise',talked||p.praised===today);
  if(!p.inj&&p.fit<50)add(80,'He is tired.',`Fitness ${Math.round(p.fit)}. A recovery session helps the whole team.`,'regen','Recovery',!sf);
  if(!p.inj){const keys=PA_KEY[p.pos]||['k'],k=keys.slice().sort((x,y)=>p.a[x]-p.a[y])[0];
    add(p.age<=21&&p.pot>ovr(p)+4?75:50,`Work on his ${CAT[k].n.toLowerCase()}.`,`His weakest key skill for a ${p.pos}. 1-on-1 training gives triple XP.`,'solo:'+k,'1-on-1',!sf)}
  if(p.age<=21&&p.pot>=ovr(p)+8)add(60,'Big talent.',`Potential ${p.pot}. Give him minutes and 1-on-1 sessions.`,'',null);
  if(!p.young&&(p.cy||1)<=1&&!p.listed)add(58,'Contract ends this season.',`He is worth ${fmt(valFor(p))} now. Sell him soon, or keep him and let him go for free.`,'list','Transfer list');
  try{const xi=S.lineup||[],rank=S.players.filter(q=>q.pos===p.pos).sort((x,y)=>ovr(y)-ovr(x)).indexOf(p);
    if(!xi.includes(p.id)&&rank>=3&&p.age>=28&&!p.listed&&!p.young)add(45,'He rarely plays.','He is far down the order at his position. Selling him saves wages.','list','Transfer list')}catch(e){}
  return out.sort((x,y)=>y.pri-x.pri).slice(0,4)}
{const _p=profile;profile=function(p){const r=_p.apply(this,arguments);try{const L=paItems(p),who=card.querySelector('.who');if(L.length&&who){
  const el=document.createElement('div');el.className='pa-box';el.style.cssText='margin:10px 0 4px;padding:4px 12px;border-radius:14px;background:rgba(255,196,58,.07);border:1px solid rgba(255,196,58,.22)';
  el.innerHTML=`<div style="display:flex;align-items:center;gap:8px;padding:6px 0 2px"><b style="font:800 11px Barlow;letter-spacing:.1em;text-transform:uppercase;color:#ffc43a">Coach to-do</b><small style="color:var(--mut);font:600 11px Barlow">${L.length} item${L.length>1?'s':''}</small></div>`+L.map((x,i)=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 0;${i?'border-top:1px solid rgba(255,255,255,.07)':''}"><div style="flex:1;min-width:0"><b style="display:block;font:800 14px/1.2 Barlow">${esc(x.t)}</b><small style="display:block;font:500 12px/1.3 Barlow;color:var(--mut)">${esc(x.d)}</small></div>${x.lab?`<button data-pact="${x.act}:${p.id}" ${x.dis?'disabled':''} style="flex:none;border:0;border-radius:10px;padding:7px 11px;background:${x.dis?'rgba(255,255,255,.1)':'#f3f5f4'};color:${x.dis?'#8a938e':'#0b0d0c'};font:800 12.5px Barlow">${esc(x.lab)}</button>`:''}</div>`).join('');
  who.after(el)}}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-pact]');if(!t||t.disabled)return;e.stopPropagation();e.preventDefault();
  const parts=t.dataset.pact.split(':'),id=+parts[parts.length-1],a=parts[0],p=findP(id);if(!p)return;
  const go=f=>closeSheet().then(f);
  if(a==='talk')return go(()=>talk(p));
  if(a==='praise')return go(()=>praise(p));
  if(a==='solo')return solo(id,parts[1]);
  if(a==='regen')return go(()=>regen());
  if(a==='staff')return go(()=>bkStaff());
  if(a==='list'){const fake=document.createElement('button');fake.dataset.tm='list:'+id;t.parentNode.appendChild(fake);fake.click();fake.remove()}},true);
