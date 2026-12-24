/* ===== Results without dialogs: a card slides in under the numbers, the points fly up, then it leaves by itself. Plus: the team leaves on Friday (z_flow.js) ===== */
const FL={q:[],el:null,on:null,t:0};
/* o: {por|ic, title, sub, say, gains, pay, rows:[[text,colour]], act:[label,fn], ms} */
function flow(o){FL.q.push(o);if(!FL.on)flNext();else if(!FL.on.live){const left=(FL.on.res?5200:1300)-(performance.now()-FL.on.t0);clearTimeout(FL.t);FL.t=setTimeout(flOut,Math.max(200,left))}}
function flEl(){if(FL.el)return FL.el;const e=FL.el=document.createElement('div');e.id='flc';e.setAttribute('role','status');e.addEventListener('pointerdown',v=>v.stopPropagation());
  e.addEventListener('click',v=>{v.stopPropagation();const a=v.target.closest('[data-flact]'),o=FL.on;if(!o)return;if(a&&o.act){const f=o.act[1];flOut();f();return}if(!o.live)flOut()});$('#app').appendChild(e);return e}
function flNext(){const o=FL.on=FL.q.shift();if(!o)return;const e=flEl(),h=$('#hud').getBoundingClientRect(),A=$('#app').getBoundingClientRect(),g=o.gains?CK.filter(k=>Math.round(o.gains[k]||0)):[];o.t0=performance.now();
  e.style.top=Math.max(64,(h.height?h.bottom-A.top:100)+6)+'px';
  e.innerHTML=`<div class="flh">${o.por!==undefined?por(o.por,44,44):''}<div class="flt"><b>${esc(o.title)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</div>${o.big?`<span class="flb" style="color:${CAT[o.big].c}">${stIc(o.big,20)}<b>+0</b></span>`:''}</div>${o.say?`<p class="flsay">${esc(o.say)}</p>`:''}
   ${g.length?`<div class="flg">${g.map(k=>`<span data-fk="${k}" style="color:${CAT[k].c}">${stIc(k,14)}<b>+${num(Math.round(o.gains[k]))}</b></span>`).join('')}</div>`:''}<div class="flr">${flRows(o.rows)}</div>${o.act?`<button data-flact="1">${esc(o.act[0])}</button>`:''}`;
  const c=e.querySelector('canvas[data-por]');if(c){const id=c.dataset.por,p=id.startsWith('s:')?staffP(id.slice(2)):findP(+id);if(p)putCanvas(c,portrait(p,44,44))}
  e.className='on';$('#app').classList.add('flon');if(o.pay)g.forEach((k,i)=>setTimeout(()=>{const s=FL.on===o&&e.querySelector(`[data-fk="${k}"]`),v=Math.round(o.gains[k]);if(!s){gain(k,v);return}const r=s.getBoundingClientRect();gain(k,v,r.left+r.width/2,r.top+r.height/2);s.classList.add('gone')},850+i*170));
  clearTimeout(FL.t);if(!o.live)FL.t=setTimeout(flOut,o.ms||3200);if(o.run)flRun(e,o.ms)}
/* the training card stays 5 seconds, a bar shows how long */
const FL_TRAIN=5000;
function flRun(e,ms){const b=document.createElement('i');b.className='flrun';e.appendChild(b);b.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms,fill:'forwards'})}
const flRows=r=>(r||[]).map(([t,c])=>`<span${c?` style="color:${c}"`:''}>${esc(t)}</span>`).join('');
function flOut(){const e=FL.el;clearTimeout(FL.t);if(!e||!FL.on)return;const o=FL.on;e.className='on out';FL.t=setTimeout(()=>{if(FL.on!==o)return;e.className='';$('#app').classList.remove('flon');FL.on=null;if(FL.q.length)flNext()},230)}
/* short text that rises from somebody's head */
function flPop(e,t,c,d){setTimeout(()=>{if(!e||!e.G.visible||M)return;const [x,y,ok]=toScreen(e.x,2.6,e.z);if(!ok)return;const s=document.createElement('span');s.className='fly';s.textContent=t;s.style.cssText=`left:${x}px;top:${y}px;color:${c}`;document.body.appendChild(s);
  s.animate([{transform:'translate(-50%,0) scale(.6)',opacity:0},{transform:'translate(-50%,-16px) scale(1.15)',opacity:1,offset:.2},{transform:'translate(-50%,-26px) scale(1)',opacity:1,offset:.7},{transform:'translate(-50%,-50px)',opacity:0}],{duration:1700,easing:'ease-out'}).onfinish=()=>s.remove()},d||0)}
/* ---- training: every player adds to the card, at the end the sum flies up ---- */
{const _s=startTraining;startTraining=function(){TR.sum=0;TR.card=null;return _s.apply(this,arguments)}}
function trPop(e,cat,v){TR.sum=(TR.sum||0)+v;if(!TR.card){FL.q.length=0;if(FL.on){clearTimeout(FL.t);FL.on=null}TR.card={title:UNIT[cat].n,sub:`${TW_INT[TR.int]} training`,big:cat,live:1};flow(TR.card)}
  const b=FL.el&&FL.el.querySelector('.flb'),n=TR.sum,[x,y]=toScreen(e.x,2.4,e.z);if(b)fly(x,y,cat,v,b).then(()=>{const q=b.querySelector('b');if(!q)return;const now=+(q.dataset.n||0)+v;q.dataset.n=now;q.textContent='+'+num(Math.min(now,TR.sum||now));b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')})}
trainReport=function(){const ups=UPS||[],cat=TR.cat,sum=Math.round(TR.sum||0),o=TR.card,e=FL.el;UPS=null;TR.sum=0;TR.card=null;
  const hurt=TR.ps.filter(p=>p.inj),last=n=>n.split(' ').pop(),rows=ups.slice(0,4).map(([p,k])=>[`${last(p.name)} · ${CAT[k].n} ${p.a[k]}`,CAT[k].c]);if(ups.length>4)rows.push([`+${ups.length-4} more improved`]);hurt.forEach(p=>rows.push([`${last(p.name)} is hurt · ${p.inj} days`,'#ff8a7e']));
  ups.slice(0,8).forEach(([p,k],i)=>flPop(T.pl[p.id],`▲ ${CAT[k].n} ${p.a[k]}`,CAT[k].c,i*130));
  const b=e&&FL.on===o&&o&&e.querySelector('.flb');
  if(b){b.querySelector('b').textContent='+'+num(sum);e.querySelector('.flr').innerHTML=flRows(rows);const r=b.getBoundingClientRect();setTimeout(()=>{gain(cat,sum,r.left+r.width/2,r.top+r.height/2);b.classList.add('gone')},450);o.live=0;o.res=1;o.t0=performance.now();clearTimeout(FL.t);FL.t=setTimeout(flOut,FL_TRAIN);flRun(e,FL_TRAIN)}
  else{if(sum)gain(cat,sum);if(rows.length)flow({title:'Training done',rows,ms:FL_TRAIN,run:1})}
  twWait(1500)};
/* ---- a talk is answered on the spot ---- */
function flAnswer(p,e){const up=e.heart>0,pr=typeof p.promise==='number'?CK[p.promise]:null;
  closeSheet().then(()=>flow({por:p.id,title:p.name,sub:(up?'Trust up':e.heart<0?'Trust down':'No change')+(e.push?' · double XP next training':'')+(pr?` · promised: ${UNIT[pr].n} this week`:e.promise?' · promised: he plays on Saturday':''),say:up?'“Thanks, gaffer.”':e.heart<0?'“…Okay.”':'“Alright.”',act:pr&&slotFree()?[`Lead ${UNIT[pr].n} now`,()=>{if(!PAUSE&&!TR.on){TR.int=1;startTraining(pr)}}]:null,ms:pr?6500:2800}))}
gossip=function(){flow({title:'At the tea hut',sub:`Fans ${S.fans} · Morale ${S.moral}`,say:pick(['“If that lad keeps it up, a big club will snap him up.”','“The bus? My grandad took it to his wedding.”','“Saturday will be packed. I can feel it in my bones.”','“The pies are better than the defence today.”'])})};
function flStaff(s,line){const c=circleTalk(s);flow({por:'s:'+s.id,title:s.name,sub:s.role,say:line,act:s.id==='praes'?['Ask for budget',budget]:null,ms:s.id==='praes'?6500:3400});if(c)setTimeout(()=>{if(!PAUSE&&!CINE&&!M)staffCircle()},2600)}
function flPress(t){const s=v=>(v>=0?'+':'')+v,c=v=>v>0?'#5fe3a1':v<0?'#ff8a7e':'';closeSheet().then(()=>flow({title:'Press conference',sub:'In the papers tomorrow',rows:[[`Fans ${s(t.fans)}`,c(t.fans)],[`Media ${s(t.media)}`,c(t.media)],[`Morale ${s(t.moral)}`,c(t.moral)]],ms:3600}))}
/* small milestones do not need the whole screen. Titles and promotions keep it */
{const _t=trShow;trShow=function(o){if(o.kind!=='mile')return _t.apply(this,arguments);flow({title:o.t,sub:'New in the trophy room',say:o.sub,ms:3400});if(TRQ.length)setTimeout(trFlush,300)}}
/* ---- the whole week at once ---- */
function flWeek(o){flow({title:'Week done',sub:Object.entries(o.did).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n,c])=>n+(c>1?' ×'+c:'')).join(', '),gains:o.tot,pay:1,rows:[...o.ups.slice(0,3).map(([p,k])=>[`${p.name.split(' ').pop()} · ${CAT[k].n} ${p.a[k]}`,CAT[k].c]),...(o.ups.length>3?[[`+${o.ups.length-3} more improved`]]:[]),...o.hurt.map(n=>[`${n.split(' ').pop()} is hurt`,'#ff8a7e'])],ms:5200})}
/* ---- Friday: the bus really leaves, on Saturday the grounds are quiet ---- */
const flKey=()=>S.season*1000+md(),flGone=()=>!!S.club&&!home()&&S.day===5&&!S.played&&S.gone===flKey(),flDep=b=>!!b&&(b.k==='bus'||b.k==='fly'),flNow=()=>{try{return !!S.club&&S.day<5&&!home()&&flDep(twBlock(twNow()))}catch(e){return false}};
function flTravel(){if(CINE||M||TR.on)return;if(PAUSE){setTimeout(flTravel,500);return}let n=0;S.players.forEach(p=>{const e=T.pl[p.id];if(e&&(!e.G.visible||e.away)){showEnt(e,-18+(n%5)*1.6,33+Math.floor(n/5)*1.3);n++}});
  travelCine(()=>{S.gone=flKey();while(S.day<5){logPlan('travel');S.slot++;if(S.slot>2){S.slot=0;newDay(true)}}
    PAUSE=false;$('#dock').classList.remove('hide');$('#hud').classList.remove('hide');CAM.focus=null;CAM.tx=CAM.home[0];CAM.tz=CAM.home[1];placeForSlot(true);setLight(1,true);slotFx('Saturday',`Matchday · away at ${apPlace(opp().n)}`);hud();save()})}
function flWait(ms){TWU.busy=1;TWU.done=()=>{clearTimeout(TWU.t);TWU.busy=0;TWU.done=null;flTravel()};const f=()=>{if(!TWU.busy)return;if(PAUSE){TWU.t=setTimeout(f,400);return}TWU.done&&TWU.done()};TWU.t=setTimeout(f,ms)}
{const _p=placeForSlot;placeForSlot=function(){const r=_p.apply(this,arguments),g=flGone();if(!WZ&&T.me)T.me.G.visible=!g;if(g){S.players.forEach(p=>{const e=T.pl[p.id];if(e){e.lineup=false;hideEnt(e,-200,60)}});['co','physio'].forEach(k=>T.st[k]&&hideEnt(T.st[k],-200,-40));if(T.busG)T.busG.visible=false}else if(T.busG&&!CINE)T.busG.visible=true;return r}}
{const _e=lineupEnd;lineupEnd=function(){const r=_e.apply(this,arguments);if(flGone()&&!M)placeForSlot(true);return r}}
{const _e=eveningDepartures;eveningDepartures=function(){if(flNow())return;return _e.apply(this,arguments)}}
{const _f=fanCount;fanCount=function(){return flGone()?0:_f.apply(this,arguments)};const _x=exOn;exOn=function(e){return flGone()?e.def.plan==='clean':_x.apply(this,arguments)}}
{const _c=ctxFor;ctxFor=function(t){const c=_c.apply(this,arguments);if(c&&t&&t.key==='bus'&&flGone()){c.title='The team is away';c.sub='Hotel near '+apPlace(opp().n);const a=c.acts.find(q=>q[0]==='match');if(a){a[1]='Line-up';a[2]='Kick-off'}}return c}}
{const st=document.createElement('style');st.textContent=`
#flc{position:absolute;left:12px;right:12px;max-width:420px;margin:0 auto;z-index:8;display:none;padding:11px 14px 12px;border-radius:16px;background:rgba(14,18,18,.9);color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);font-family:Barlow,sans-serif}
#flc.on{display:block;animation:flin .34s cubic-bezier(.2,.9,.25,1.1)}#flc.out{opacity:0;transform:translateY(-10px);transition:opacity .2s,transform .2s}@keyframes flin{from{opacity:0;transform:translateY(-16px) scale(.97)}}
#flc .flrun{display:block;height:4px;border-radius:2px;margin-top:10px;background:#21d07a;transform-origin:0 50%}
#flc .flh{display:flex;align-items:center;gap:11px}#flc canvas{border-radius:10px;flex:none}#flc .flt{flex:1;min-width:0}#flc .flt b{display:block;font:800 21px/1.08 'Barlow Condensed',Barlow}#flc .flt small{display:block;font:500 13.5px/1.3 Barlow;color:rgba(255,255,255,.72);margin-top:2px}
#flc .flsay{margin:7px 0 0;font:600 15.5px/1.35 Barlow}#flc .flb{display:flex;align-items:center;gap:4px;font:800 30px/1 'Barlow Condensed',Barlow;transition:opacity .25s}#flc .flb b{font:inherit;min-width:46px;text-align:right}#flc .flb.hit b{animation:flhit .22s}@keyframes flhit{40%{transform:scale(1.16)}}
#flc .flg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:9px}#flc .flg span{display:flex;align-items:center;font:800 20px/1 'Barlow Condensed',Barlow;transition:opacity .25s}#flc .gone{opacity:.28}
#flc .flr{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}#flc .flr:empty{display:none}#flc .flr span{font:600 13px/1 Barlow;padding:6px 9px;border-radius:9px;background:rgba(255,255,255,.1)}
#flc button{margin-top:10px;width:100%;min-height:44px;border:0;border-radius:12px;background:#21d07a;color:#06140d;font:700 15px Barlow}@media (prefers-reduced-motion:reduce){#flc.on{animation:none}}`;document.head.appendChild(st)}
