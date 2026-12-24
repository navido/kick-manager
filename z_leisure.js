/* ===== Leisure: courts league, small-sided formats, team bus travel, youth academy (z_leisure.js) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.lzp{--lzA:#4da3ff}
.lzp .sub{font-size:15px;color:rgba(255,255,255,.68)}
.lzk{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 4px}
.lzk div{padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.07);min-width:0}
.lzk small{display:block;font:700 11px Barlow;letter-spacing:.05em;text-transform:uppercase;color:rgba(255,255,255,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lzk b{display:block;font:800 26px/1.08 'Barlow Condensed';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lzk b span{font-size:14px;color:rgba(255,255,255,.55);margin-left:3px}
.lzseg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08);margin:14px 0 4px}
.lzseg button{min-height:42px;border:0;border-radius:10px;background:none;color:#fff;font:700 14px Barlow}.lzseg button.on{background:var(--lzA);color:#081018}
.lzseg button:disabled{opacity:.35}
.lzl{font:800 12px Barlow;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.5);margin:20px 0 8px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.lzl em{font-style:normal;color:var(--lzA);letter-spacing:.03em;text-transform:none;font-size:13px}
.lzt{display:grid;grid-template-columns:26px 34px 1fr 52px 44px;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;margin-bottom:4px;background:rgba(255,255,255,.04)}
.lzt.hd{background:none;padding-top:0;padding-bottom:2px;font:700 11px Barlow;letter-spacing:.05em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.lzt.top{background:linear-gradient(90deg,color-mix(in srgb,var(--lzA) 28%,transparent),rgba(255,255,255,.04))}
.lzt .n{font:800 20px 'Barlow Condensed';text-align:center;color:rgba(255,255,255,.7)}.lzt.top .n{color:var(--lzA)}
.lzt canvas{width:34px;height:34px;border-radius:9px;display:block}
.lzt span{min-width:0}.lzt b{display:block;font:700 15px Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lzt small{display:block;font:600 12px Barlow;color:rgba(255,255,255,.5)}
.lzt i{font-style:normal;font:700 14px Barlow;text-align:center;color:rgba(255,255,255,.75)}.lzt strong{font:800 22px 'Barlow Condensed';text-align:right}
.lzr{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);margin-bottom:5px;font:600 13px/1.25 Barlow}
.lzr span:last-child{text-align:right}.lzr .w{color:#fff;font-weight:800}.lzr span{color:rgba(255,255,255,.6)}
.lzr b{font:800 20px 'Barlow Condensed';white-space:nowrap;padding:2px 10px;border-radius:8px;background:rgba(255,255,255,.08)}
.lzcard{padding:14px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);margin-bottom:10px}
.lzcard.hot{border-color:color-mix(in srgb,var(--lzA) 60%,transparent);background:color-mix(in srgb,var(--lzA) 13%,rgba(255,255,255,.04))}
.lzwho{display:flex;gap:12px;align-items:center}.lzwho canvas{width:58px;height:58px;border-radius:14px;flex:none}
.lzwho b{display:block;font:800 24px/1.05 'Barlow Condensed'}.lzwho small{display:block;font:600 13px Barlow;color:rgba(255,255,255,.6);margin-top:2px}
.lzchips{display:flex;flex-wrap:wrap;gap:6px}.lzchips.g3{display:grid;grid-template-columns:repeat(3,1fr)}
.lzchip{min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;font:700 14px/1.15 Barlow;text-align:left}
.lzchip small{display:block;font:600 11px Barlow;color:rgba(255,255,255,.55);margin-top:2px}
.lzchip.on{background:var(--lzA);border-color:var(--lzA);color:#081018}.lzchip.on small{color:rgba(8,16,24,.7)}.lzchip:disabled{opacity:.4}
.lzpick{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.lzpick button{position:relative;padding:6px 2px 7px;border-radius:12px;border:2px solid transparent;background:rgba(255,255,255,.06);color:#fff;font:700 11px Barlow;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
.lzpick button canvas{width:46px;height:46px;border-radius:10px}.lzpick button span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}
.lzpick button.on{border-color:var(--lzA);background:color-mix(in srgb,var(--lzA) 18%,transparent)}.lzpick button:disabled{opacity:.35}
.lzpick button em{position:absolute;top:3px;right:4px;font:800 10px Barlow;font-style:normal;color:var(--lzA)}
.lzduo{display:grid;grid-template-columns:1fr 34px 1fr;align-items:center;gap:6px;margin:4px 0 10px}
.lzduo div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;border-radius:16px;border:2px dashed rgba(255,255,255,.2);min-height:112px;justify-content:center;text-align:center;font:700 14px Barlow}
.lzduo div.f{border-style:solid;border-color:var(--lzA);background:color-mix(in srgb,var(--lzA) 12%,transparent)}
.lzduo canvas{width:58px;height:58px;border-radius:14px}.lzduo small{font:600 12px Barlow;color:rgba(255,255,255,.55)}
.lzduo i{font:800 26px 'Barlow Condensed';font-style:normal;text-align:center;color:var(--lzA)}
.lzbond{display:flex;gap:4px;justify-content:center;margin:2px 0 4px}.lzbond i{width:26px;height:6px;border-radius:3px;background:rgba(255,255,255,.14)}.lzbond i.on{background:var(--lzA)}
.lzbig{font:800 52px/1 'Barlow Condensed';text-align:center;margin:6px 0 2px;animation:lzpop .5s cubic-bezier(.2,1.4,.4,1)}
@keyframes lzpop{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
.lzfx{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.lzfx span{font:700 12px Barlow;padding:5px 9px;border-radius:99px;background:rgba(255,255,255,.1)}
.lzfx span.p{background:rgba(95,242,160,.16);color:#8ff5bf}.lzfx span.m{background:rgba(255,90,70,.16);color:#ff9d8f}
.lzfm{display:grid;grid-template-columns:104px 1fr;gap:12px;align-items:center;width:100%;text-align:left;color:#fff;font:inherit;cursor:pointer}
.lzfm svg{width:104px;height:72px;border-radius:10px;display:block}
.lzfm b{display:block;font:800 24px/1 'Barlow Condensed'}.lzfm small{display:block;font:600 13px/1.3 Barlow;color:rgba(255,255,255,.62);margin-top:3px}
.lzfm .lzfx{margin-top:6px}
.lztag{display:inline-block;font:800 10px Barlow;letter-spacing:.08em;text-transform:uppercase;padding:3px 7px;border-radius:6px;background:var(--lzA);color:#081018;margin-left:6px;vertical-align:3px}
.lzmode{display:grid;gap:8px}
.lzmode button{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:12px;border-radius:16px;border:2px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#fff;text-align:left;font:inherit}
.lzmode button.on{border-color:var(--lzA);background:color-mix(in srgb,var(--lzA) 14%,transparent)}
.lzmode .ico{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.1);font:800 20px 'Barlow Condensed'}
.lzmode button.on .ico{background:var(--lzA);color:#081018}
.lzmode b{display:block;font:800 20px/1.05 'Barlow Condensed'}.lzmode small{display:block;font:600 12px/1.3 Barlow;color:rgba(255,255,255,.6);margin-top:2px}
.lzmode strong{font:800 18px 'Barlow Condensed';text-align:right;white-space:nowrap}
.lzmeter{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;font:700 13px Barlow;color:rgba(255,255,255,.7);margin:6px 0}
.lzmeter .bar{height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden}.lzmeter .bar i{display:block;height:100%;background:var(--lzA);border-radius:4px}
.lzbus{position:relative;padding:34px 14px 14px;border-radius:26px 26px 14px 14px;background:linear-gradient(rgba(255,255,255,.1),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.12)}
.lzbus:before{content:'FRONT';position:absolute;top:10px;left:0;right:0;text-align:center;font:800 10px Barlow;letter-spacing:.2em;color:rgba(255,255,255,.35)}
.lzrow{display:grid;grid-template-columns:1fr 1fr 18px 1fr 1fr;gap:6px;margin-bottom:6px}
.lzseat{aspect-ratio:1/1.05;border-radius:12px 12px 8px 8px;border:2px dashed rgba(255,255,255,.2);background:rgba(0,0,0,.18);display:grid;place-items:center;color:rgba(255,255,255,.4);font:800 20px Barlow;padding:0;overflow:hidden}
.lzseat.f{border:2px solid var(--lzA);background:color-mix(in srgb,var(--lzA) 14%,transparent)}
.lzseat canvas{width:100%;height:100%;display:block}
.lzban{font:500 13px/1.35 Barlow;color:rgba(255,255,255,.75);padding:7px 10px;border-left:3px solid var(--lzA);margin:6px 0;background:rgba(255,255,255,.04);border-radius:0 8px 8px 0}
.lzreg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lzreg button{padding:12px;border-radius:16px;border:2px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#fff;text-align:left;font:inherit;min-height:124px;display:flex;flex-direction:column;gap:3px}
.lzreg button.on{border-color:var(--lzA);background:color-mix(in srgb,var(--lzA) 14%,transparent)}.lzreg button:disabled{opacity:.45}
.lzreg b{font:800 22px/1 'Barlow Condensed'}.lzreg small{font:600 12px/1.25 Barlow;color:rgba(255,255,255,.6)}
.lzreg .st{margin-top:auto;display:flex;justify-content:space-between;align-items:baseline;font:700 13px Barlow}.lzreg .st em{font-style:normal;color:var(--lzA);letter-spacing:1px}
.lzbtn2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lzbtn2 .btn{margin-top:10px}
.lzp .btn:disabled{background:rgba(255,255,255,.1);color:rgba(255,255,255,.5);opacity:1}
.lzempty{padding:22px 14px;text-align:center;border-radius:16px;background:rgba(255,255,255,.05);font:600 14px/1.4 Barlow;color:rgba(255,255,255,.65)}
.lzempty b{display:block;font:800 24px 'Barlow Condensed';color:#fff;margin-bottom:4px}
</style>`);

/* ---------- state ---------- */
const LZ={tab:'pad',sel:[],draft:null,flash:null,fresh:null};
function lzS(){if(!S.leisure)S.leisure={};const L=S.leisure;
  if(!L.tab)L.tab={pad:{},bb:{}};if(!L.bond)L.bond={};if(L.season!==S.season){L.season=S.season;L.tab={pad:{},bb:{}};L.champ=null}
  if(!L.ac)L.ac={send:null,intel:0,trial:[],openW:-99,focus:null,nid:7000,last:null};return L}
const lzP=id=>findP(+id)||(S.youth||[]).find(p=>p.id===+id);
const lzFirst=p=>p?esc(p.name.split(' ')[0]):'?';
const lzLast=p=>p?esc(p.name.split(' ').slice(-1)[0]):'?';
const lzKey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const lzBond=(a,b)=>(lzS().bond[lzKey(a,b)]||0);
const lzStr=p=>ovr(p)+p.heart*.6+(p.fit||0)/25;
function lzOpen(html,scene,keep){const y=keep?card.scrollTop:0;openPage(`<div class="lzp" style="--lzA:${LZ.acc||'#4da3ff'}">${html}</div>`,{back:'Grounds',scene});if(keep)card.scrollTop=y}
const lzScene=k=>{const s=T.sites&&T.sites[k];return s?sceneAt(s.x,s.z,{el:.8,zoom:.5,frac:.2}):undefined};
const lzFx=(t,cls)=>`<span class="${cls||''}">${t}</span>`;

/* ---------- attendance: who is on the courts in the evening ---------- */
{const _lt=leisureTick;leisureTick=function(dt){const r=_lt.apply(this,arguments);try{if(!T.pl||!S.club)return r;const L=lzS();
  if(!L.att||L.att.wk!==S.week)L.att={wk:S.week,m:{}};const dk=dayKey();
  allPlayers().forEach(p=>{const e=T.pl[p.id];if(!e||!e.leis||e.leis.d===dk)return;if(Math.hypot(e.x-e.leis.c[0],e.z-e.leis.c[1])>1.4)return;
    e.leis.d=dk;const sp=e.leis.c[0]<37&&S.up.padel?'p':'b';const m=L.att.m[p.id]||(L.att.m[p.id]={p:0,b:0});m[sp]++})}catch(e){console.error(e)}return r}}
const lzOnCourt=()=>T.pl?allPlayers().filter(p=>{const e=T.pl[p.id];return e&&e.leis}).length:0;

/* ---------- weekly league sim ---------- */
function lzRR(teams,score){const out=[];for(let i=0;i<teams.length;i++)for(let j=i+1;j<teams.length;j++){const A=teams[i],B=teams[j];
  const sa=A.reduce((s,p)=>s+lzStr(p),0)*(.85+R()*.3),sb=B.reduce((s,p)=>s+lzStr(p),0)*(.85+R()*.3),aw=sa>=sb;out.push({a:A.map(p=>p.id),b:B.map(p=>p.id),aw,sc:score()})}return out}
function lzWeek(){const L=lzS();if(L.simW===S.week)return;L.simW=S.week;
  const att=L.att&&L.att.wk===S.week?L.att.m:{},pool=allPlayers().filter(p=>!p.inj),res={week:S.week,pad:[],bb:[],pts:{}};
  const take=(sp,n)=>{const a=pool.filter(p=>att[p.id]&&att[p.id][sp]).sort((x,y)=>att[y.id][sp]-att[x.id][sp]).slice(0,n);
    pool.filter(p=>!a.includes(p)).sort(()=>R()-.5).forEach(p=>{if(a.length<n)a.push(p)});return a};
  const book=(sp,ms)=>{const T2=L.tab[sp];ms.forEach(m=>{[[m.a,m.aw],[m.b,!m.aw]].forEach(([ids,w])=>ids.forEach(id=>{const r=T2[id]||(T2[id]={w:0,l:0,pts:0});if(w){r.w++;r.pts+=3}else r.l++;res.pts[id]=(res.pts[id]||0)+(w?3:0)}))})};
  if(S.up.padel){let ps=take('p',8);const ch=L.chPair&&L.chPair.week===S.week?[lzP(L.chPair.a),lzP(L.chPair.b)].filter(Boolean):[];
    ps=ps.filter(p=>!ch.includes(p));const pairs=[];if(ch.length===2){pairs.push(ch);ps=ps.slice(0,6)}ps.sort(()=>R()-.5);for(let i=0;i+1<ps.length;i+=2)pairs.push([ps[i],ps[i+1]]);
    if(pairs.length>=2){res.pad=lzRR(pairs,()=>'6–'+Math.floor(R()*5));book('pad',res.pad)}}
  if(S.up.bball){const ps=take('b',9).sort(()=>R()-.5),teams=[];for(let i=0;i+2<ps.length;i+=3)teams.push(ps.slice(i,i+3));
    if(teams.length>=2){res.bb=lzRR(teams,()=>'21–'+(10+Math.floor(R()*10)));book('bb',res.bb)}}
  const ids=Object.keys(res.pts);if(ids.length){const best=ids.sort(()=>R()-.5).sort((a,b)=>res.pts[b]-res.pts[a])[0],p=lzP(best);
    if(p){res.win=p.id;L.prize={pid:p.id,week:S.week,pts:res.pts[best],done:0};S.log.unshift(`Leisure league: ${p.name} wins the week on the courts.`)}}
  L.wk=res;L.att={wk:S.week+1,m:{}}}

/* ---------- prize, challenge ---------- */
const PRIZE={trophy:['Golden racket','Trophy on his locker. ♥ +1',p=>{p.heart=clamp(p.heart+1,0,10)}],
  off:['Morning off','Lie-in on Monday. ♥ +0.5, fitness +20',p=>{p.heart=clamp(p.heart+.5,0,10);p.fit=clamp(p.fit+20,0,100)}],
  cash:['Dinner on the club','£1,500 for him and a guest. ♥ +1.5',p=>{p.heart=clamp(p.heart+1.5,0,10);if(!S.cheat)S.money-=1500}]};
function lzPrize(k){const L=lzS(),pr=L.prize,p=pr&&lzP(pr.pid);if(!pr||pr.done||!p)return;PRIZE[k][2](p);pr.done=k;S.log.unshift(`${p.name} gets the weekly prize: ${PRIZE[k][0]}.`);toast(`${p.name.split(' ')[0]}: “Cheers, gaffer!”`);
  const e=T.pl&&T.pl[p.id];if(e){e.act='cheer';setTimeout(()=>{if(e.act==='cheer')e.act=null},1800)}hud();save();lzLeague(true)}
function lzChallenge(){const L=lzS(),[a,b]=LZ.sel.map(lzP);if(!a||!b||L.chD===dayKey())return;L.chD=dayKey();
  const sp=S.up.padel?'pad':'bb',others=allPlayers().filter(p=>p!==a&&p!==b&&!p.inj).sort((x,y)=>((L.tab[sp][y.id]||{pts:0}).pts-(L.tab[sp][x.id]||{pts:0}).pts)||(lzStr(y)-lzStr(x)));
  const oa=others[0],ob=others[1];if(!oa||!ob)return;const bd=lzBond(a.id,b.id);
  const sa=(lzStr(a)+lzStr(b))*(1+bd*.04)*(.8+R()*.4),sb=(lzStr(oa)+lzStr(ob))*(.8+R()*.4),win=sa>=sb;
  const sc=sp==='pad'?(win?'6–'+Math.floor(R()*5):Math.floor(R()*5)+'–6'):(win?'21–'+(10+Math.floor(R()*10)):(10+Math.floor(R()*10))+'–21');
  L.bond[lzKey(a.id,b.id)]=Math.min(5,bd+1);[a,b].forEach(p=>p.heart=clamp(p.heart+(win?1:.5),0,10));S.pts.c+=win?5:3;bump('c');if(win)S.moral=clamp(S.moral+1,0,100);
  L.chPair={week:S.week,a:a.id,b:b.id};L.last={a:a.id,b:b.id,oa:oa.id,ob:ob.id,win,sc,sp,day:dayKey()};S.log.unshift(`Court challenge: ${a.name} & ${b.name} ${win?'beat':'lose to'} ${oa.name} & ${ob.name}.`);
  LZ.fresh=1;hud();save();lzLeague(true)}

/* ---------- Leisure league page ---------- */
function lzLeague(keep){const L=lzS(),has={pad:!!S.up.padel,bb:!!S.up.bball};LZ.acc=LZ.tab==='bb'?'#ff8a3d':LZ.tab==='ch'?'#5fd0ff':'#4da3ff';
  if(!has.pad&&!has.bb){LZ.acc='#4da3ff';return lzOpen(`<h2>Leisure league</h2><p class="sub">Padel doubles and 3-on-3 basketball after training.</p>
    <div class="lzempty"><b>No courts yet</b>Build a padel or basketball court. The lads play there in the evening and a ladder starts.</div>
    <div class="lzbtn2"><button class="btn" data-lz="build:padel">Build padel</button><button class="btn ghost" data-lz="build:bball">Build basketball</button></div>`,lzScene('courts'),keep)}
  if(LZ.tab==='pad'&&!has.pad)LZ.tab='bb';if(LZ.tab==='bb'&&!has.bb)LZ.tab='pad';
  const wk=L.wk,attN=L.att&&L.att.wk===S.week?Object.keys(L.att.m).length:0,bonds=Object.values(L.bond).filter(v=>v>0).length;
  const lead=sp=>{const e=Object.entries(L.tab[sp]).filter(([id])=>lzP(id)).sort((x,y)=>y[1].pts-x[1].pts||y[1].w-x[1].w)[0];return e?lzP(e[0]):null};
  const ld=lead(LZ.tab==='bb'?'bb':'pad');
  let h=`<h2>Leisure league</h2><p class="sub">Evening games on the courts. Results come in at the end of each week.</p>
  <div class="lzk"><div><small>On court now</small><b>${lzOnCourt()}<span>players</span></b></div><div><small>This week</small><b>${attN}</b></div><div><small>Pair bonds</small><b>${bonds}</b></div></div>`;
  const pr=L.prize,pp=pr&&lzP(pr.pid);
  if(pp&&!pr.done)h+=`<div class="lzl">Player of the week <em>week ${pr.week}</em></div><div class="lzcard hot"><div class="lzwho">${por(pp.id,58,58)}<div><b>${esc(pp.name)}</b><small>${pr.pts} points on the courts · ${hearts(pp.heart)}</small></div></div>
    <div class="lzl" style="margin-top:12px">Pick a prize</div><div class="lzchips g3">${Object.entries(PRIZE).map(([k,v])=>`<button class="lzchip" data-lz="prize:${k}">${v[0]}<small>${v[1]}</small></button>`).join('')}</div></div>`;
  else if(pp&&pr.done)h+=`<div class="lzl">Player of the week <em>week ${pr.week}</em></div><div class="lzcard"><div class="lzwho">${por(pp.id,58,58)}<div><b>${esc(pp.name)}</b><small>Prize: ${PRIZE[pr.done][0]} · ${hearts(pp.heart)}</small></div></div></div>`;
  h+=`<div class="lzseg">${has.pad?`<button class="${LZ.tab==='pad'?'on':''}" data-lz="tab:pad">Padel</button>`:''}${has.bb?`<button class="${LZ.tab==='bb'?'on':''}" data-lz="tab:bb">Basketball</button>`:''}<button class="${LZ.tab==='ch'?'on':''}" data-lz="tab:ch">Challenge</button></div>`;
  if(LZ.tab==='ch')h+=lzChHtml();
  else{const sp=LZ.tab,rows=Object.entries(L.tab[sp]).map(([id,r])=>[lzP(id),r]).filter(x=>x[0]).sort((x,y)=>y[1].pts-x[1].pts||y[1].w-x[1].w).slice(0,10);
    h+=`<div class="lzl">${sp==='pad'?'Padel doubles ladder':'3-on-3 ladder'} <em>season ${S.season}</em></div>`;
    h+=rows.length?`<div class="lzt hd"><span>#</span><span></span><span>Player</span><i>W–L</i><strong style="font:inherit;text-align:right">Pts</strong></div>`+rows.map(([p,r],i)=>`<div class="lzt ${i===0?'top':''}"><span class="n">${i+1}</span>${por(p.id,34,34)}<span><b>${esc(p.name)}</b><small>${p.pos} · ${ovr(p)}${wk&&wk.win===p.id?' · ★ week':''}</small></span><i>${r.w}–${r.l}</i><strong>${r.pts}</strong></div>`).join('')
      :`<div class="lzempty"><b>No games yet</b>The first ${sp==='pad'?'doubles':'3-on-3'} results come in at the end of the week. Play evenings on the courts.</div>`;
    const ms=wk&&wk[sp]||[];if(ms.length){const nm=ids=>ids.map(id=>lzLast(lzP(id))).join(' & ');
      h+=`<div class="lzl">Results week ${wk.week}</div>`+ms.slice(0,6).map(m=>`<div class="lzr"><span class="${m.aw?'w':''}">${nm(m.a)}</span><b>${m.aw?m.sc:m.sc.split('–').reverse().join('–')}</b><span class="${m.aw?'':'w'}">${nm(m.b)}</span></div>`).join('')}
    if(ld)h+=`<p class="sub" style="margin-top:12px">${esc(ld.name)} leads the ${sp==='pad'?'padel':'basketball'} ladder.</p>`}
  h+=`<button class="btn ghost" data-close>Back</button>`;lzOpen(h,lzScene('courts'),keep);LZ.fresh=null}
function lzChHtml(){const L=lzS(),[a,b]=LZ.sel.map(lzP),used=L.chD===dayKey(),sp=S.up.padel?'padel doubles':'2-on-2 basketball';
  const slot=p=>p?`<div class="f">${por(p.id,58,58)}<span>${lzFirst(p)} ${lzLast(p)}</span><small>${p.pos} · ${hearts(p.heart)}</small></div>`:`<div>Pick a player<small>tap below</small></div>`;
  let h=`<div class="lzl">Set up a pairing <em>${sp} vs the ladder leaders</em></div><div class="lzduo">${slot(a)}<i>+</i>${slot(b)}</div>`;
  if(a&&b){const bd=lzBond(a.id,b.id);h+=`<div class="lzbond">${[0,1,2,3,4].map(i=>`<i class="${i<bd?'on':''}"></i>`).join('')}</div><p class="sub" style="text-align:center;margin:0 0 6px">Bond ${bd}/5 · each level adds chemistry when both start on Saturday</p>`}
  const ls=L.last;if(ls&&ls.day===dayKey()){const n=id=>lzLast(lzP(id));h+=`<div class="lzcard hot" style="text-align:center"><small style="font:700 12px Barlow;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.6)">${n(ls.a)} & ${n(ls.b)} vs ${n(ls.oa)} & ${n(ls.ob)}</small>
    <div class="lzbig" style="${LZ.fresh?'':'animation:none'}">${ls.sc}</div><b style="font:800 22px 'Barlow Condensed'">${ls.win?'They win it!':'Beaten, but closer now'}</b>
    <div class="lzfx" style="justify-content:center">${lzFx('Bond +1','p')}${lzFx(ls.win?'♥ +1 each':'♥ +0.5 each','p')}${lzFx(ls.win?'Chem points +5':'Chem points +3','p')}${ls.win?lzFx('Morale +1','p'):''}</div></div>`}
  h+=`<button class="btn" data-lz="challenge" ${!a||!b||used||S.day===5?'disabled':''}>${used?'Done for today':S.day===5?'Not on matchday':'Challenge tonight'}</button>`;
  h+=`<div class="lzl">Squad <em>${LZ.sel.length}/2 picked</em></div><div class="lzpick">${allPlayers().filter(p=>!p.inj).map(p=>{const on=LZ.sel.includes(p.id),bd=a&&!on?lzBond(a.id,p.id):0;
    return `<button class="${on?'on':''}" data-lz="sel:${p.id}">${bd?`<em>♥${bd}</em>`:''}${por(p.id,46,46)}<span>${lzLast(p)}</span></button>`}).join('')}</div>`;
  const top=Object.entries(L.bond).filter(([,v])=>v>0).sort((x,y)=>y[1]-x[1]).slice(0,5).map(([k,v])=>{const [x,y]=k.split('-').map(lzP);return x&&y?`<div class="lzr" style="grid-template-columns:1fr auto"><span class="w" style="text-align:left">${lzLast(x)} & ${lzLast(y)}</span><b>♥ ${v}</b></div>`:''}).join('');
  if(top)h+=`<div class="lzl">Strongest pairs</div>${top}`;return h}

/* ---------- small-sided formats ---------- */
const FMT={rondo:{n:'Rondo',d:'5 v 2 keep-ball in a square. One touch, quick heads.',fx:{k:.25},fit:0,chem:1},
  three:{n:'3 v 3',d:'Small goals, no keepers. Duels every few seconds.',fx:{d:.2,t:.15},fit:4,chem:0},
  five:{n:'5 v 5 + keepers',d:'Real goals, real shape. Closest to Saturday.',fx:{c:.2,t:.1},fit:2,chem:3}};
const lzFmtM=()=>(S.up.smallpitch||0)>=2?1.5:1;
function lzFmtTags(k){const F=FMT[k],m=lzFmtM();return Object.entries(F.fx).map(([c,v])=>lzFx(`${CAT[c].n} XP +${Math.round(v*m*100)}%`,'p')).join('')+(F.chem?lzFx(`Chem points +${Math.round(F.chem*m)}`,'p'):'')+(F.fit?lzFx(`Fitness −${Math.round(F.fit*m)}`,'m'):lzFx('No extra fatigue'))}
function lzFmtSvg(k){const g='#2f9a52',w='rgba(255,255,255,.75)',A=CC[0]||'#d62d20',B='#e9eef0';const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`;
  let s=`<svg viewBox="0 0 104 72"><rect width="104" height="72" fill="${g}"/><rect x="4" y="4" width="96" height="64" fill="none" stroke="${w}" stroke-width="1.5"/>`;
  if(k==='rondo'){s+=`<rect x="28" y="10" width="48" height="52" fill="rgba(255,255,255,.06)" stroke="${w}" stroke-dasharray="3 3"/>`;[[28,20],[76,22],[30,52],[74,54],[52,10]].forEach(([x,y])=>s+=dot(x,y,A));s+=dot(48,34,B)+dot(58,40,B)+`<path d="M28 20 L76 22 L74 54" stroke="#fff" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/>`}
  else if(k==='three'){s+=`<rect x="4" y="28" width="5" height="16" fill="#fff"/><rect x="95" y="28" width="5" height="16" fill="#fff"/><line x1="52" y1="4" x2="52" y2="68" stroke="${w}"/>`;[[30,20],[38,46],[56,34]].forEach(([x,y])=>s+=dot(x,y,A));[[48,22],[66,48],[74,30]].forEach(([x,y])=>s+=dot(x,y,B))}
  else{s+=`<rect x="4" y="22" width="12" height="28" fill="none" stroke="${w}"/><rect x="88" y="22" width="12" height="28" fill="none" stroke="${w}"/><line x1="52" y1="4" x2="52" y2="68" stroke="${w}"/><circle cx="52" cy="36" r="9" fill="none" stroke="${w}"/>`;
    s+=dot(9,36,'#ffd23f')+dot(95,36,'#7a8a99');[[26,18],[24,52],[38,36],[46,22],[46,52]].forEach(([x,y])=>s+=dot(x,y,A));[[60,24],[62,48],[70,36],[80,20],[80,54]].forEach(([x,y])=>s+=dot(x,y,B))}
  return s+'</svg>'}
function lzFormats(keep){LZ.acc='#7fe0a0';const L=lzS(),lv=S.up.smallpitch||0,cur=L.fmt;
  if(!lv)return lzOpen(`<h2>Small-sided games</h2><p class="sub">Rondos, 3 v 3 and 5 v 5 on small pitches.</p><div class="lzempty"><b>No small pitches yet</b>Build them to pick a small-sided focus for every team session.</div><button class="btn" data-lz="build:smallpitch">Build small pitches</button><button class="btn ghost" data-close>Back</button>`,lzScene('ssg'),keep);
  let h=`<h2>Small-sided games</h2><p class="sub">Pick a format. It runs alongside every team training session${lv>=2?' · level 2 pitches: effects ×1.5':''}.</p>
  <div class="lzk"><div><small>Focus</small><b>${cur?FMT[cur].n.split(' +')[0]:'None'}</b></div><div><small>Pitch level</small><b>${lv}<span>/ 2</span></b></div><div><small>Sessions run</small><b>${L.fmtN||0}</b></div></div><div class="lzl">Formats</div>`;
  h+=Object.entries(FMT).map(([k,F])=>`<div class="lzcard ${cur===k?'hot':''}"><button class="lzfm" data-lz="fmt:${k}" style="background:none;border:0;padding:0">${lzFmtSvg(k)}<span><b>${F.n}${cur===k?'<span class="lztag">Focus</span>':''}</b><small>${F.d}</small></span></button><div class="lzfx">${lzFmtTags(k)}</div></div>`).join('');
  h+=`<div class="lzchips" style="margin-top:4px"><button class="lzchip ${!cur?'on':''}" data-lz="fmt:none">No focus<small>Plain sessions</small></button></div>
  <button class="btn" data-lz="trainnow" ${slotFree()?'':'disabled'}>${slotFree()?'Lead training now':'No training today'}</button><button class="btn ghost" data-close>Back</button>`;lzOpen(h,lzScene('ssg'),keep)}
function lzFmtApply(){const L=lzS(),k=L.fmt,F=k&&FMT[k];if(!F||!S.up.smallpitch||!TR.queue)return;const m=lzFmtM();
  TR.queue.forEach(q=>{Object.entries(F.fx).forEach(([c,v])=>xpGain(q.p,c,Math.max(1,Math.round(q.v*1.4*v*m))));if(F.fit)q.p.fit=clamp(q.p.fit-F.fit*m,0,100)});
  if(F.chem){S.pts.c+=Math.round(F.chem*m);bump('c')}L.fmtN=(L.fmtN||0)+1;setTimeout(()=>toast(`${F.n} on the small pitches: extra XP`),900)}
{const _l=logPlan;logPlan=function(type){const r=_l.apply(this,arguments);try{if(type==='train'&&TR.on&&performance.now()-TR.t0<1500)lzFmtApply()}catch(e){console.error(e)}return r}}
{const _t=trainSheet;trainSheet=function(){const r=_t.apply(this,arguments);try{const L=lzS(),k=L.fmt;if(k&&S.up.smallpitch){const d=card.querySelector('#intD');if(d)d.insertAdjacentHTML('afterend',`<p class="sub" style="margin-top:-4px;color:#7fe0a0">Small-sided focus: ${FMT[k].n}</p>`)}}catch(e){}return r}}

/* ---------- travel ---------- */
const BUSN=['Minibus','Coach','Luxury coach'],COMF=[1,.7,.45];
const MODES={bus:{n:'Bus only',ic:'B',d:'Leave on matchday morning.'},hotel:{n:'Overnight hotel',ic:'H',d:'Travel Friday, sleep near the ground.'},camp:{n:'Training camp trip',ic:'C',d:'Leave Thursday, train at a camp nearby.'}};
const MUS=[['anthems','Dressing-room anthems','Loud. Morale +2',{mor:2}],['retro','Kit man’s retro mixtape','Everyone sings. Chemistry +1%',{chem:.01}],['quiet','Headphones on','Rest. Legs +1',{en:1}]];
const FILM=[['final','Our old cup final','Morale +1',{mor:1}],['heist','A heist film','Chemistry +1%',{chem:.01}],['nature','Nature documentary','Half the bus sleeps. Legs +1',{en:1}]];
const BANT=['{a} has the window seat. {b} has the snacks.','{a} and {b} argue about the best pie in town.','{b} falls asleep on {a}. Photos are taken.','{a} beats {b} at cards. Again.','{a} teaches {b} a terrible magic trick.','{b} tells {a} the same story for the third time.','{a} and {b} plan a goal celebration. It is awful.','{b} rates {a}’s haircut. Out of ten: four.'];
function lzAway(){let m=md();if(S.day>=5&&S.played)m++;while(m%2===1)m++;if(m>SEASON_MD)return null;const o=S.teams[1+((m-1)%9)];if(!o)return null;
  const idx=S.teams.indexOf(o),km=35+((idx*67+S.season*13)%230),fly=lvl()<=2;return {m,o,km,fly,now:m===md()}}
function lzTripFx(t,A){const bl=S.up.bus||0,mo=t.mode||'bus',base=A.km/20*(A.fly?.5:1),fuel=Math.round(A.km*12*[1,1.15,1.3][bl]*(A.fly?3:1)/100)*100;
  const f={cost:fuel,fat:base*COMF[bl],mor:bl>=2?1:0,chem:0,en:0,heart:0};
  if(mo==='hotel'){f.cost+=7000+Math.round(A.km*20/100)*100;f.fat=base*.2;f.mor+=2;f.chem=.02}
  if(mo==='camp'){f.cost+=22000+Math.round(A.km*30/100)*100;f.fat=0;f.mor+=4;f.chem=.04;f.heart=.4}
  [MUS.find(x=>x[0]===t.mus),FILM.find(x=>x[0]===t.film)].forEach(x=>{if(x){const e=x[3];f.mor+=e.mor||0;f.chem+=e.chem||0;f.en+=e.en||0}});
  f.pairs=lzPairs(t.seats).length;f.chem+=f.pairs*.005;f.fat=Math.round(f.fat*10)/10;return f}
function lzPairs(se){const o=[];se=se||[];for(let i=0;i+1<se.length;i+=2)if(se[i]!=null&&se[i+1]!=null)o.push([se[i],se[i+1]]);return o}
function lzBan(a,b){const A=lzP(a),B=lzP(b);if(!A||!B)return'';return esc(BANT[(a*7+b*3)%BANT.length].replace('{a}',A.name.split(' ').slice(-1)[0]).replace('{b}',B.name.split(' ').slice(-1)[0]))}
function lzTravel(keep){LZ.acc='#f3c24d';const L=lzS(),A=lzAway();
  if(!A)return lzOpen(`<h2>Travel</h2><p class="sub">No away games left this season.</p><button class="btn ghost" data-close>Back</button>`,lzScene('bus'),keep);
  const saved=L.trip&&L.trip.md===A.m&&!L.trip.used?L.trip:null;if(!LZ.draft||LZ.draft.md!==A.m)LZ.draft=saved?JSON.parse(JSON.stringify(saved)):{md:A.m,mode:'bus',mus:null,film:null,seats:[]};
  const D=LZ.draft,f=lzTripFx(D,A),bl=S.up.bus||0,paid=saved?saved.paid||0:0,diff=f.cost-paid;
  let h=`<h2>Travel</h2><p class="sub">Away at ${esc(A.o.n)} · matchday ${A.m}${A.now?' · this Saturday':''}</p>
  <div class="lzk"><div><small>Distance</small><b>${A.km}<span>km</span></b></div><div><small>${A.fly?'Transfer':'Vehicle'}</small><b>${A.fly?'Flight':['Minibus','Coach','Luxury'][bl]}</b></div><div><small>Plan cost</small><b>${fmt(f.cost)}</b></div></div>
  <div class="lzmeter"><span>Comfort</span><div class="bar"><i style="width:${[34,62,92][bl]}%"></i></div><span>${BUSN[bl]}</span></div>
  <div class="lzl">How we travel</div><div class="lzmode">${Object.entries(MODES).map(([k,M0])=>{const g=lzTripFx(Object.assign({},D,{mode:k,mus:null,film:null,seats:[]}),A);
    return `<button class="${D.mode===k?'on':''}" data-lz="mode:${k}"><span class="ico">${M0.ic}</span><span><b>${M0.n}</b><small>${M0.d} Legs −${g.fat} · morale +${g.mor}${g.chem?` · chem +${Math.round(g.chem*100)}%`:''}</small></span><strong>${fmt(g.cost)}</strong></button>`}).join('')}</div>
  <div class="lzl">On the ride <em>music</em></div><div class="lzchips g3">${MUS.map(x=>`<button class="lzchip ${D.mus===x[0]?'on':''}" data-lz="mus:${x[0]}">${x[1]}<small>${x[2]}</small></button>`).join('')}</div>
  <div class="lzl">Film</div><div class="lzchips g3">${FILM.map(x=>`<button class="lzchip ${D.film===x[0]?'on':''}" data-lz="film:${x[0]}">${x[1]}<small>${x[2]}</small></button>`).join('')}</div>
  <div class="lzl">Seat plan <em>who sits together bonds</em></div><div class="lzbus">${[0,1].map(r=>`<div class="lzrow">${[0,1,null,2,3].map(c=>{if(c===null)return'<span></span>';const i=r*4+c,id=D.seats[i];return id!=null?`<button class="lzseat f" data-lz="seat:${i}">${por(id,60,64)}</button>`:`<button class="lzseat" data-lz="seat:${i}">+</button>`}).join('')}</div>`).join('')}</div>`;
  for(let i=0;i+1<D.seats.length;i+=2)if(D.seats[i]!=null&&D.seats[i+1]!=null)h+=`<div class="lzban">${lzBan(D.seats[i],D.seats[i+1])}</div>`;
  h+=`<div class="lzpick" style="margin-top:10px">${S.players.filter(p=>!p.inj).map(p=>{const on=D.seats.includes(p.id);return `<button class="${on?'on':''}" data-lz="sit:${p.id}">${por(p.id,46,46)}<span>${lzLast(p)}</span></button>`}).join('')}</div>
  <div class="lzl">At kick-off</div><div class="lzcard"><div class="lzfx" style="margin:0">${lzFx(`Legs −${Math.max(0,Math.round((f.fat-f.en)*10)/10)}`,f.fat-f.en>2?'m':'')}${lzFx(`Morale +${f.mor}`,f.mor?'p':'')}${f.chem?lzFx(`Chemistry +${Math.round(f.chem*100)}%`,'p'):''}${f.heart?lzFx('♥ +0.4 for all','p'):''}${f.pairs?lzFx(`${f.pairs} seat pair${f.pairs>1?'s':''} bond +1`,'p'):''}</div></div>
  <button class="btn" data-lz="trip" ${!S.cheat&&diff>S.money?'disabled':''}>${saved?(diff?`Update plan · ${diff>0?fmt(diff):'refund '+fmt(-diff)}`:'Plan saved'):`Book it · ${fmt(f.cost)}`}</button>
  ${S.day===5&&!S.played&&!home()?'<button class="btn ghost" data-lz="depart">Depart now</button>':''}<button class="btn ghost" data-close>Back</button>`;lzOpen(h,lzScene('bus'),keep)}
function lzTrip(){const L=lzS(),A=lzAway(),D=LZ.draft;if(!A||!D)return;const f=lzTripFx(D,A),prev=L.trip&&L.trip.md===A.m&&!L.trip.used?L.trip.paid||0:0,diff=f.cost-prev;
  if(diff>0&&!S.cheat&&S.money<diff)return toast('Not enough money');if(!S.cheat)S.money-=diff;L.trip=Object.assign(JSON.parse(JSON.stringify(D)),{paid:f.cost,used:0});
  S.log.unshift(`Travel booked for ${A.o.n}: ${MODES[D.mode].n}.`);toast(`${MODES[D.mode].n} booked`);hud();save();lzTravel(true)}
/* apply at kick-off */
{const _l0=log0;log0=function(){const r=_l0.apply(this,arguments);try{lzKick()}catch(e){console.error(e)}return r}}
function lzKick(){if(!M||!S.club)return;const L=lzS(),xi=M.xi.map(s=>s.p.id);
  let bc=0;const named=[];Object.entries(L.bond).forEach(([k,v])=>{const [a,b]=k.split('-').map(Number);if(v>0&&xi.includes(a)&&xi.includes(b)){bc+=v*.01;if(named.length<1)named.push([a,b])}});
  if(bc){M.chem=Math.min(1,M.chem+Math.min(.08,bc));const [a,b]=named[0];mlog(`${lzLast(lzP(a))} and ${lzLast(lzP(b))} know each other from the courts. It shows.`)}
  if(home())return;const A={m:md(),o:M.opp,km:35+((S.teams.indexOf(M.opp)*67+S.season*13)%230),fly:lvl()<=2};
  const t=L.trip&&L.trip.md===md()&&!L.trip.used?L.trip:{mode:'bus',seats:[]},f=lzTripFx(t,A);
  M.xi.forEach(s=>{s.e=clamp(s.e-f.fat+f.en,40,100)});S.moral=clamp(S.moral+f.mor,0,100);M.chem=Math.min(1,M.chem+f.chem);
  if(f.heart)S.players.forEach(p=>p.heart=clamp(p.heart+f.heart,0,10));
  for(const [a,b] of lzPairs(t.seats)){if(lzP(a)&&lzP(b)){const k=lzKey(a,b);L.bond[k]=Math.min(5,(L.bond[k]||0)+1);[a,b].forEach(id=>{const p=lzP(id);p.heart=clamp(p.heart+.3,0,10)})}}
  if(t.used===0)t.used=1;mlog(t.mode==='camp'?'After a few days at camp the lads look sharp and together.':t.mode==='hotel'?'A night in the hotel. Fresh legs today.':f.fat>4?`A long ${A.fly?'trip':'bus ride'}. Some heavy legs.`:'Short trip. Ready to go.')}

/* ---------- youth academy ---------- */
const REG={local:{n:'Local',d:'Town schools, Sunday leagues',cost:0,odds:.35,pot:[11,14],intel:1,q:1},region:{n:'Region',d:'County cups and trials',cost:5000,odds:.45,pot:[12,16],intel:2,q:2},
  nation:{n:'National',d:'Youth tournaments around the country',cost:20000,odds:.55,pot:[14,18],intel:3,q:3},abroad:{n:'Abroad',d:'Academies and camps overseas',cost:60000,odds:.65,pot:[15,20],intel:4,q:4}};
const FOC={k:['Technique','Creativity XP every week'],t:['Finishing','Threat XP every week'],d:['Defending','Defence XP every week'],c:['Character','♥ and Chemistry XP']};
function lzKid(rk){const L=lzS(),R0=REG[rk];let id=Math.max(L.ac.nid||7000,7000);while(findP(id)||S.youth.some(p=>p.id===id)||L.ac.trial.some(p=>p.id===id))id++;L.ac.nid=id+1;
  const p=mkPlayer(id,1);p.age=15+Math.floor(R()*3);p.pot=R0.pot[0]+Math.floor(R()*(R0.pot[1]-R0.pot[0]+1));CK.forEach(k=>p.a[k]+=Math.floor((R0.q-1)/2));p.sal=60;p.cy=3;p.from=R0.n;
  p.est=[Math.max(R0.pot[0],p.pot-2),Math.min(R0.pot[1],p.pot+1+Math.floor(R()*2))];return p}
function lzScout(rk){const L=lzS(),R0=REG[rk];if(L.ac.send&&L.ac.send.week===S.week)return;if(!S.cheat&&S.money<R0.cost)return toast('Not enough money');if(!S.cheat)S.money-=R0.cost;
  L.ac.send={r:rk,week:S.week};S.log.unshift(`Youth scout heads out: ${R0.n}.`);toast(`Scout sent: ${R0.n}`);hud();save();lzAcademy(true)}
function lzOpenDay(){const L=lzS();if(S.week-L.ac.openW<6)return;if(!S.cheat&&S.money<4000)return toast('Not enough money');if(!S.cheat)S.money-=4000;L.ac.openW=S.week;
  S.fans=clamp(S.fans+3,0,100);S.media=clamp(S.media+2,0,100);let msg='Families came, kids played, the pies sold out.';
  if(R()<.6&&L.ac.trial.length<3){const k=lzKid('region');k.from='Open day';L.ac.trial.push(k);msg=`One kid stood out: ${k.name}. He is here for a trial.`}
  L.ac.last={t:'Open day',msg,week:S.week};S.log.unshift(`Academy open day: ${msg}`);hud();save();lzAcademy(true)}
function lzSign(id,yes){const L=lzS(),i=L.ac.trial.findIndex(p=>p.id===+id);if(i<0)return;const p=L.ac.trial[i];
  if(yes){if(S.youth.length>=9)return toast('Academy is full (9)');const used=new Set([...S.players,...S.youth].map(q=>q.nr));p.nr=[...Array(30).keys()].map(x=>x+30).find(x=>!used.has(x))||59;
    delete p.est;S.youth.push(p);if(S.up.jugend&&T.pl&&typeof respawnYouth==='function')respawnYouth();S.log.unshift(`${p.name} (${p.age}) joins the academy.`);toast(`${p.name.split(' ')[0]} signs!`)}
  else toast(`${p.name.split(' ')[0]} goes home`);L.ac.trial.splice(i,1);save();lzAcademy(true)}
function lzAcademy(keep){LZ.acc='#7fe0a0';const L=lzS(),ac=L.ac,sent=ac.send&&ac.send.week===S.week?REG[ac.send.r]:null,od=S.week-ac.openW>=6,bonus=Math.min(4,Math.floor(ac.intel/2));
  let h=`<h2>Academy</h2><p class="sub">Find kids, bring them in, shape them.</p>
  <div class="lzk"><div><small>Youngsters</small><b>${S.youth.length}<span>/ 9</span></b></div><div><small>Scout intel</small><b>${ac.intel}</b></div><div><small>Next intake</small><b>+${bonus}<span>pot.</span></b></div></div>`;
  if(ac.last&&ac.last.week>=S.week-1)h+=`<div class="lzcard hot"><b style="font:800 20px 'Barlow Condensed'">${esc(ac.last.t)}</b><p class="sub" style="margin:4px 0 0">${esc(ac.last.msg)}</p></div>`;
  if(ac.trial.length)h+=`<div class="lzl">On trial <em>sign or send home</em></div>`+ac.trial.map(p=>`<div class="lzcard"><div class="lzwho"><canvas data-lzk="${p.id}" style="width:58px;height:58px"></canvas><div><b>${esc(p.name)}</b><small>${p.age} · ${p.pos} · rating ${ovr(p)} · from ${esc(p.from||'')}</small><small style="color:#7fe0a0">Scout: potential ${p.est?p.est[0]+'–'+p.est[1]:'?'}</small></div></div>
    <div class="lzbtn2"><button class="btn" data-lz="sign:${p.id}">Sign · £60/wk</button><button class="btn ghost" data-lz="home:${p.id}">Send home</button></div></div>`).join('');
  h+=`<div class="lzl">Youth scout <em>${sent?`in ${sent.n} until Sunday`:'one trip a week'}</em></div><div class="lzreg">${Object.entries(REG).map(([k,r])=>`<button class="${sent&&ac.send.r===k?'on':''}" data-lz="scout:${k}" ${sent||(!S.cheat&&S.money<r.cost)?'disabled':''}><b>${r.n}</b><small>${r.d}</small><small>Trial chance ${Math.round(r.odds*100)}% · potential ${r.pot[0]}–${r.pot[1]}</small><span class="st"><span>${r.cost?fmt(r.cost):'Free'}</span><em>${'★'.repeat(r.q)}</em></span></button>`).join('')}</div>
  <p class="sub" style="margin-top:8px">Every trip adds intel. Two intel = +1 potential for the kids at the next youth intake (max +4).</p>
  <div class="lzl">Youth coach focus</div><div class="lzchips" style="display:grid;grid-template-columns:1fr 1fr">${Object.entries(FOC).map(([k,v])=>`<button class="lzchip ${ac.focus===k?'on':''}" data-lz="focus:${k}">${v[0]}<small>${v[1]}</small></button>`).join('')}</div>
  <div class="lzl">Open day <em>every 6 weeks</em></div><div class="lzcard"><p class="sub" style="margin:0 0 4px">Open the gates for local families. Fans +3, media +2, and a good chance a kid stands out for a trial.</p>
  <button class="btn" data-lz="openday" ${od&&(S.cheat||S.money>=4000)?'':'disabled'}>${od?'Hold open day · £4,000':`Next in ${6-(S.week-ac.openW)} weeks`}</button></div>
  <div class="lzl">The kids</div>${S.youth.length?S.youth.map(p=>`<div class="lzt" style="grid-template-columns:34px 1fr 52px 44px"><canvas data-lzk="${p.id}"></canvas><span><b>${esc(p.name)}</b><small>${p.age} yrs · ${hearts(p.heart)}</small></span><i>${p.pos}</i><strong>${ovr(p)}</strong></div>`).join(''):'<div class="lzempty">No kids yet.</div>'}
  <button class="btn ghost" data-close>Back</button>`;lzOpen(h,lzScene('jugend'),keep);
  card.querySelectorAll('canvas[data-lzk]').forEach(c=>{const p=S.youth.find(q=>q.id===+c.dataset.lzk)||ac.trial.find(q=>q.id===+c.dataset.lzk);if(p)putCanvas(c,portrait(p,c.style.width?58:34,c.style.width?58:34))})}
function lzAcWeek(){const L=lzS(),ac=L.ac;
  if(ac.send&&ac.send.week===S.week&&!ac.send.done){ac.send.done=1;const r=REG[ac.send.r];ac.intel=Math.min(12,ac.intel+r.intel);
    if(R()<r.odds&&ac.trial.length<3){const k=lzKid(ac.send.r);ac.trial.push(k);ac.last={t:`Scout report: ${r.n}`,msg:`Found ${k.name} (${k.age}, ${k.pos}). He arrives for a trial.`,week:S.week+1};S.log.unshift(`Youth scout found ${k.name} (${r.n}). Trial at the academy.`)}
    else{ac.last={t:`Scout report: ${r.n}`,msg:'No one good enough this time. Intel gathered for the next intake.',week:S.week+1}}}
  if(ac.focus&&S.youth.length)S.youth.forEach(p=>{if(ac.focus==='c'){p.heart=clamp(p.heart+.5,0,10);xpGain(p,'c',6)}else xpGain(p,ac.focus,10)})}
/* the scouting intel lifts the next wonderkid intake */
if(typeof wkIntake==='function'){const _wi=wkIntake;wkIntake=function(){const before=new Set(S.youth.map(p=>p.id)),r=_wi.apply(this,arguments);try{const L=lzS(),b=Math.min(4,Math.floor(L.ac.intel/2));
  if(b){S.youth.filter(p=>!before.has(p.id)).forEach(p=>{if(p.pot<20)p.pot=Math.min(19,p.pot+b)});L.ac.intel=0;S.log.unshift(`Scouting pays off: this year's kids have +${b} potential.`)}}catch(e){console.error(e)}return r}}

/* ---------- week tick ---------- */
{const _w=weekTick;weekTick=function(){const r=_w.apply(this,arguments);try{lzWeek();lzAcWeek()}catch(e){console.error(e)}return r}}

/* ---------- context bars & actions ---------- */
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(!c||!t||t.kind)return c;const k=t.key;
  if(k==='ssg'){const f=S.leisure&&S.leisure.fmt;c.acts.unshift(['lzfmt','Formats',f?FMT[f].n.split(' +')[0]:'Small games',false]);c.main='lzfmt'}
  if(k==='courts'){c.acts.unshift(['lzleague','Leisure league',S.up.padel||S.up.bball?'Ladder':'Build',false]);c.main='lzleague'}
  if(k==='bus'){const i=c.acts.findIndex(a=>a[0]==='match');c.acts.splice(i>=0?1:0,0,['lztravel','Travel',(S.leisure&&S.leisure.trip&&!S.leisure.trip.used)?MODES[S.leisure.trip.mode].n.split(' ')[0]:'Plan',false]);c.main=i>=0?'match':'lztravel'}
  if(k==='jugend'&&S.up.jugend){c.acts.unshift(['lzacad','Academy','Scouting',false]);c.main='lzacad'}
  c.acts=c.acts.slice(0,4);return c}}
{const _d=doAct;doAct=function(a){if(a==='lzleague'||a==='lzfmt'||a==='lztravel'||a==='lzacad'){if(PAUSE)return;hideCtx();
  if(a==='lzleague'){LZ.sel=[];return lzLeague()}if(a==='lzfmt')return lzFormats();if(a==='lztravel'){LZ.draft=null;return lzTravel()}return lzAcademy()}return _d.apply(this,arguments)}}
function lzClick(v){const [k,a]=v.split(':'),L=lzS();
  if(k==='tab'){LZ.tab=a;return lzLeague(true)}
  if(k==='prize')return lzPrize(a);
  if(k==='sel'){const id=+a,i=LZ.sel.indexOf(id);if(i>=0)LZ.sel.splice(i,1);else{if(LZ.sel.length>=2)LZ.sel.shift();LZ.sel.push(id)}return lzLeague(true)}
  if(k==='challenge')return lzChallenge();
  if(k==='fmt'){L.fmt=a==='none'?null:a;save();toast(a==='none'?'No small-sided focus':`Focus: ${FMT[a].n}`);return lzFormats(true)}
  if(k==='trainnow')return closeSheet().then(()=>trainSheet());
  if(k==='build')return closeSheet().then(()=>ausbau(a));
  if(k==='mode'){LZ.draft.mode=a;return lzTravel(true)}
  if(k==='mus'){LZ.draft.mus=LZ.draft.mus===a?null:a;return lzTravel(true)}
  if(k==='film'){LZ.draft.film=LZ.draft.film===a?null:a;return lzTravel(true)}
  if(k==='seat'){const i=+a;if(LZ.draft.seats[i]!=null){LZ.draft.seats[i]=null}return lzTravel(true)}
  if(k==='sit'){const id=+a,D=LZ.draft,i=D.seats.indexOf(id);if(i>=0)D.seats[i]=null;else{let j=-1;for(let q=0;q<8;q++)if(D.seats[q]==null){j=q;break}if(j<0)return toast('All 8 seats are taken');D.seats[j]=id}
    while(D.seats.length&&D.seats[D.seats.length-1]==null)D.seats.pop();for(let q=0;q<D.seats.length;q++)if(D.seats[q]===undefined)D.seats[q]=null;return lzTravel(true)}
  if(k==='trip')return lzTrip();
  if(k==='depart')return closeSheet().then(()=>preMatch());
  if(k==='scout')return lzScout(a);
  if(k==='openday')return lzOpenDay();
  if(k==='sign')return lzSign(a,true);if(k==='home')return lzSign(a,false);
  if(k==='focus'){L.ac.focus=L.ac.focus===a?null:a;save();return lzAcademy(true)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lz]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();try{lzClick(b.dataset.lz)}catch(err){console.error(err)}},true);
