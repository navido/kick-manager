
/* ===== Commercial: sponsor lounge hospitality, club museum, big screen (z_commercial.js) ===== */
function cmS(){if(!S.commercial)S.commercial={};const c=S.commercial;
  if(!c.hosp)c.hosp={lunch:{p:0},box:{p:0},seat:{p:0},cat:1,sat:60,last:null};
  if(!c.mood)c.mood={};if(!c.inv)c.inv={};if(!c.pend)c.pend={h:0,s:0};if(!c.net)c.net='';
  if(!c.mus)c.mus={ex:{},price:6,tours:0,school:0,kits:[],last:0};
  if(!c.mus.found)c.mus.found=1880+[...(S.club&&S.club.name||'Club')].reduce((a,ch)=>a+ch.charCodeAt(0),0)%70;
  if(!c.scr)c.scr={slots:4,p:0,mode:'replays',last:null};return c}
const cmLv=()=>Math.max(1,S.up.slounge||0);
const cmRefK=()=>1+(5-lvl())*.5;
/* ---------- Hospitality ---------- */
const CMH={lunch:{n:'Matchday Lunch',d:'Three courses before kick-off',cap:[0,40,80],base:95,u:'guests',g:1,ic:'🍽'},
  box:{n:'Executive Box',d:'Private box for 12 with own waiter',cap:[0,4,10],base:1600,u:'boxes',g:12,ic:'🥂'},
  seat:{n:'Business Club seat',d:'Padded seat, lounge access, parking',cap:[0,0,150],base:70,u:'seats',g:1,ic:'💺'}};
const CMCAT=[['Simple','£8 a guest',8,-12],['Classic','£20 a guest',20,0],['Star chef','£40 a guest',40,14]];
const cmRef=k=>Math.round(CMH[k].base*cmRefK()/5)*5;
const cmPrice=k=>{const h=cmS().hosp;if(!h[k].p)h[k].p=cmRef(k);return h[k].p};
const cmCap=k=>CMH[k].cap[Math.min(2,S.up.slounge||0)];
function cmSold(k){const h=cmS().hosp,cap=cmCap(k);if(!cap)return 0;const r=cmPrice(k)/cmRef(k);
  const f=clamp(.3+S.fans/250+S.media/500+(h.sat-50)/200+(k==='seat'?.1:0)-(r-1)*.85,.03,1);return Math.round(cap*f)}
function cmHosp(){const h=cmS().hosp;let rev=0,guests=0;const rows={};for(const k in CMH){const s=cmSold(k);rows[k]=s;rev+=s*cmPrice(k);guests+=s*CMH[k].g}
  const cat=Math.round(guests*CMCAT[h.cat][2]*(1));return {rows,rev,guests,cat,net:rev-cat}}
function cmPriceRatio(){let a=0,n=0;for(const k in CMH)if(cmCap(k)){a+=cmPrice(k)/cmRef(k);n++}return n?a/n:1}
/* ---------- Big screen ---------- */
const CMMODE={replays:['Replays','Goals and big chances again',1,0,0],fancam:['Fan cam','Fans wave at themselves',.9,1,0],kiss:['Kiss cam','The crowd loves it',.82,2,1],reel:['Sponsor reel','Logos between every break',1.3,-1,0]};
const cmScrRef=()=>Math.round(450*cmRefK()/10)*10;
const cmScrPrice=()=>{const s=cmS().scr;if(!s.p)s.p=cmScrRef();return s.p};
function cmScrDemand(){const r=cmScrPrice()/cmScrRef();return Math.max(0,Math.round((3+S.fans/10+S.media/20)*(1+(5-lvl())*.25)*clamp(1.7-.7*r,0,2)))}
function cmScr(){const s=cmS().scr,m=CMMODE[s.mode]||CMMODE.replays,sold=Math.min(s.slots,cmScrDemand());const fans=m[3]-(s.slots>8?1:0)-(s.slots>10?1:0);
  return {sold,rev:Math.round(sold*cmScrPrice()*m[2]),fans,media:m[4]}}
/* ---------- Museum ---------- */
const CMX=[['found','Founding years','The first ledger, old photos, the founders’ table',12000,10],['kits','Kit history','Every shirt the club has worn',18000,12],
  ['cabinet','Trophy cabinet','Every trophy and milestone, polished',22000,8],['legends','Hall of legends','Life-size cut-outs of the club heroes',26000,8],['ball','Famous match ball','The signed ball from a famous day',6000,6]];
const CMXI={found:'📜',kits:'👕',cabinet:'🏆',legends:'⭐',ball:'⚽'};
const cmTroph=()=>typeof trS==='function'?trS().list.length:0;
function cmLegends(){if(typeof trLegends!=='function')return [];try{return trLegends().filter(x=>x.c.apps>=25||x.c.good>=8||x.seasons>=3)}catch(e){return []}}
function cmAttr(){const ex=cmS().mus.ex;let a=0;CMX.forEach(x=>{if(ex[x[0]])a+=x[4]});if(ex.cabinet)a+=Math.min(30,cmTroph()*3);if(ex.legends)a+=Math.min(24,cmLegends().length*4);return a}
function cmMus(){const m=cmS().mus;if(!S.up.museum)return {vis:0,pay:0,inc:0,cost:0,sch:0};const a=cmAttr(),pf=clamp(1.3-m.price/12,.15,1.3);
  const pay=Math.round((a*9+S.fans*1.2)*(1+(5-lvl())*.2)*pf*(m.tours?1.2:1)),sch=m.school?40:0;
  return {vis:pay+sch,pay,sch,inc:pay*m.price+(pay+sch)*2,cost:m.tours?1200:0}}
function cmKitSnap(){const m=cmS().mus;if(!S.kit)return;if(!m.kits.length)m.kits.push({c1:S.club.c1,c2:S.club.c2,pat:'plain',s:0});
  const l=m.kits[m.kits.length-1];if(l.c1!==S.kit.c1||l.c2!==S.kit.c2||l.pat!==S.kit.pat){m.kits.push({c1:S.kit.c1,c2:S.kit.c2,pat:S.kit.pat,s:S.season||1});if(m.kits.length>8)m.kits.splice(1,1)}}
let CMKID=0;
function cmShirt(k,w){const c1=k.c1,c2=k.c2,id='cmk'+(++CMKID);let pat='';
  if(k.pat==='stripes')pat=[18,34,50,66,82].map(x=>`<rect x="${x-4}" y="0" width="8" height="100" fill="${c2}"/>`).join('');
  else if(k.pat==='hoops')pat=[30,52,74].map(y=>`<rect x="0" y="${y}" width="100" height="10" fill="${c2}"/>`).join('');
  else if(k.pat==='halves')pat=`<rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
  else if(k.pat==='sash')pat=`<polygon points="18,12 32,10 90,95 74,98" fill="${c2}"/>`;
  else pat=`<rect x="0" y="52" width="100" height="6" fill="${c2}"/>`;
  return `<svg viewBox="0 0 100 100" width="${w}" height="${w}"><defs><clipPath id="${id}"><path d="M30 8 L42 4 Q50 12 58 4 L70 8 L94 26 L84 42 L74 36 L74 96 L26 96 L26 36 L16 42 L6 26 Z"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${c1}"/>${pat}</g><path d="M30 8 L42 4 Q50 12 58 4 L70 8 L94 26 L84 42 L74 36 L74 96 L26 96 L26 36 L16 42 L6 26 Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/><path d="M42 4 Q50 14 58 4" fill="none" stroke="${c2}" stroke-width="4"/></svg>`}
/* ---------- Sponsors ---------- */
function cmSponsors(){const L=[];['main','sleeve','naming'].forEach(k=>{if(S.spons[k])L.push([k,S.spons[k]])});(S.spons.boards||[]).forEach(b=>{if(b)L.push(['board',b])});return L}
const cmMood=n=>{const m=cmS().mood;if(m[n]===undefined)m[n]=55;return m[n]};
const CMSL={main:'Shirt',sleeve:'Sleeve',naming:'Stadium name',board:'Board'};
/* ---------- Economy hooks ---------- */
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);const c=cmS();let add=0;
  if(c.pend.h){S.fin.inc['Hospitality']=c.pend.h;add+=c.pend.h}if(c.pend.s){S.fin.inc['Big screen ads']=c.pend.s;add+=c.pend.s}
  if(S.up.museum){const m=cmMus();if(m.inc){S.fin.inc['Museum']=m.inc;add+=m.inc}if(m.cost){S.fin.cost['Museum tours']=-m.cost;add-=m.cost}}return n+add}}
{const _t=weekTick;weekTick=function(){const c=cmS(),h=c.hosp;
  /* sponsor mood drifts, then expiring contracts may renew */
  const tgt=30+S.fans*.25+h.sat*.25+(c.scr.mode==='reel'&&S.up.screen?8:0);cmSponsors().forEach(([k,o])=>{const v=cmMood(o.n);c.mood[o.n]=Math.round(clamp(v+(tgt-v)*.25,0,100))});
  const exp=cmSponsors().filter(([k,o])=>o.weeks<=1).map(([k,o])=>[k,Object.assign({},o)]);
  const r=_t.apply(this,arguments);
  try{exp.forEach(([k,o])=>{const still=k==='board'?S.spons.boards.some(b=>b.n===o.n):S.spons[k]&&S.spons[k].n===o.n;if(still)return;
      if(k!=='board'&&S.spons[k])return;if(k==='board'&&S.spons.boards.length>=boardSlots())return;const md=cmMood(o.n);
      if(R()*100<md){const n=Object.assign({},o,{weeks:10+Math.round(md/10),w:Math.max(50,Math.round(o.w*(1+(md-50)/250)/50)*50)});
        if(k==='board')S.spons.boards.push(n);else S.spons[k]=n;S.log&&S.log.unshift(`${o.n} renews (${CMSL[k]}).`);toast(`${o.n} renews the deal`);
        if(k==='main'){for(const q in KITC)delete KITC[q];respawnPlayers()}}});
    c.pend={h:0,s:0};if(S.up.museum){const m=c.mus;if(m.tours&&S.week%2)S.media=clamp(S.media+1,0,100);if(m.school&&!(S.week%2))S.fans=clamp(S.fans+1,0,100);if(cmAttr()>=40&&S.week%3===0)S.fans=clamp(S.fans+1,0,100);m.last=cmMus().vis}cmKitSnap()}catch(e){console.warn(e)}return r}}
{const _f=finishMatch;finishMatch=function(){const r=_f.apply(this,arguments);try{cmMatch()}catch(e){console.warn(e)}return r}}
function cmMatch(){if(!M||!home())return;const c=cmS(),h=c.hosp;
  if(S.up.slounge){const x=cmHosp();c.pend.h+=x.net;const res=M.h>M.a?12:M.h<M.a?-10:0;
    const tgt=clamp(45+CMCAT[h.cat][3]+cmLv()*5+res-Math.max(0,cmPriceRatio()-1)*40,0,100);h.sat=Math.round(h.sat*.6+tgt*.4);
    h.last={rev:x.rev,cat:x.cat,guests:x.guests,rows:x.rows,res:M.h+'–'+M.a,opp:M.opp&&M.opp.n}}
  if(S.up.screen){const s=cmScr();c.pend.s+=s.rev;if(s.fans)S.fans=clamp(S.fans+s.fans,0,100);if(s.media)S.media=clamp(S.media+s.media,0,100);c.scr.last={sold:s.sold,rev:s.rev,fans:s.fans}}}
/* ---------- World: tap targets for museum and big screen, live screen picture ---------- */
let CMSCR=null;
{const _b=buildDynamic;buildDynamic=function(){delete T.sites.museum;delete T.sites.screen;CMSCR=null;return _b.apply(this,arguments)}}
{const _e=extraBuild;extraBuild=function(){const n0=T.dyn.children.length;const r=_e.apply(this,arguments);
  try{const nw=T.dyn.children.slice(n0);
    if(S.up.museum){const h=nw.find(g=>Math.abs(g.position.x+68)<.1&&Math.abs(g.position.z+31)<.1);if(h){h.userData.site='museum';tagSite(h,'museum');T.sites.museum={key:'museum',x:-68,z:-24.4}}}
    if(S.up.screen){nw.forEach(g=>{if(!g.isGroup)return;g.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.type==='PlaneGeometry'&&Math.abs(m.position.x-49.22)<.05){CMSCR=m;g.userData.site='screen';tagSite(g,'screen')}})});
      if(CMSCR){CMSCR.userData.noBake=true;const tex=cvTex(512,250,(g,W,H)=>cmDrawScreen(g,W,H));CMSCR.material=new THREE.MeshBasicMaterial({map:tex});T.sites.screen={key:'screen',x:45.5,z:-12}}}}catch(e){console.warn(e)}return r}}
function cmDrawScreen(g,W,H){const s=cmS().scr;g.fillStyle='#0c0f12';g.fillRect(0,0,W,H);const md=s.mode;
  if(md==='reel'){const sp=cmSponsors();g.fillStyle=CC[0];g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font=`800 ${H*.3}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText((sp[0]?sp[0][1].n:CLUB).toUpperCase(),W/2,H/2,W-30);return}
  const grd=g.createLinearGradient(0,0,0,H);grd.addColorStop(0,CC[0]);grd.addColorStop(1,'#0c0f12');g.fillStyle=grd;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${H*.2}px "Barlow Condensed",sans-serif`;g.fillText(CLUB.toUpperCase(),W/2,H*.3,W-30);
  g.font=`800 ${H*.26}px "Barlow Condensed",sans-serif`;g.fillStyle=md==='kiss'?'#ff6fa3':'#fff';g.fillText(md==='kiss'?'♥ KISS CAM ♥':md==='fancam'?'FAN CAM':'REPLAY',W/2,H*.68,W-30)}
function cmScreenRedraw(){if(!CMSCR||!CMSCR.material.map)return;const t=CMSCR.material.map,cv=t.image;if(!cv||!cv.getContext)return;cmDrawScreen(cv.getContext('2d'),cv.width,cv.height);t.needsUpdate=true}
/* ---------- Context bars ---------- */
{const _x=ctxFor;ctxFor=function(t){if(t&&t.key==='museum'&&!t.kind){const m=cmMus();return {title:'Club museum',sub:`${num(m.vis)} visitors a week · ${fmt(m.inc)}`,acts:[['cm_museum','Museum','Exhibits',false]],main:'cm_museum'}}
  if(t&&t.key==='screen'&&!t.kind){const s=cmS().scr;return {title:'Big screen',sub:`${s.slots} ad slots · ${CMMODE[s.mode][0]}`,acts:[['cm_screen','Big screen','Ads & content',false],['train','Training','1 slot',!slotFree()||(S.slot===2&&!S.up.flutlicht)]],main:'cm_screen'}}
  const c=_x.apply(this,arguments);
  if(c&&t&&t.key==='slounge'&&!t.kind&&!c.acts.some(a=>a[0]==='cm_lounge')){c.acts.unshift(['cm_lounge','Lounge','Hospitality',false]);c.main='cm_lounge'}return c}}
{const _d=doAct;doAct=function(a){if(a==='cm_lounge'||a==='cm_museum'||a==='cm_screen'){if(PAUSE)return;hideCtx();return a==='cm_lounge'?loungePage():a==='cm_museum'?museumPage():screenPage()}
  return _d.apply(this,arguments)}}
/* ---------- CSS ---------- */
(function(){const css=`
.cm .cmhero{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 6px}
.cm .cmk{background:rgba(255,255,255,.07);border-radius:16px;padding:10px 8px;text-align:center}
.cm .cmk small{display:block;font:700 10px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.cm .cmk b{display:block;font:800 24px/1.1 'Barlow Condensed',Barlow;margin-top:2px}
.cm .cmk b.ok{color:var(--ok)}
.cm .cmc{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:14px;margin:8px 0}
.cm .cmc.off{opacity:.5}
.cm .cmh{display:flex;align-items:center;gap:12px}
.cm .cmh .ico{width:42px;height:42px;border-radius:13px;background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:20px;flex:none}
.cm .cmh span{flex:1;min-width:0}.cm .cmh span b{display:block;font:700 17px Barlow}.cm .cmh span small{display:block;color:rgba(255,255,255,.55);font-size:12.5px}
.cm .cmh strong{font:800 22px 'Barlow Condensed';color:var(--ok);text-align:right;line-height:1}.cm .cmh strong small{display:block;font:600 11px Barlow;color:rgba(255,255,255,.5)}
.cm .cmbar{height:8px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:10px 0 4px}.cm .cmbar i{display:block;height:100%;border-radius:9px;background:var(--ok);transition:width .3s}
.cm .cmrow{display:flex;justify-content:space-between;font:600 12px Barlow;color:rgba(255,255,255,.6)}
.cm .cmsl{display:flex;align-items:center;gap:10px;margin-top:10px}.cm .cmsl input{flex:1;accent-color:var(--ok);height:28px}
.cm .cmsl output{font:800 20px 'Barlow Condensed';min-width:70px;text-align:right}
.cm .cmst{display:flex;align-items:center;gap:0;border-radius:14px;background:rgba(255,255,255,.08);overflow:hidden}
.cm .cmst button{width:46px;height:44px;border:0;background:none;color:#fff;font:800 22px Barlow}.cm .cmst b{min-width:44px;text-align:center;font:800 22px 'Barlow Condensed'}
.cm .cmchips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.cm .cmchip{flex:1 1 0;min-width:0;min-height:52px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:none;color:#fff;font:700 14px Barlow;padding:6px 4px;line-height:1.15}
.cm .cmchip small{display:block;font:600 11px Barlow;color:rgba(255,255,255,.55)}
.cm .cmchip.on{background:#fff;color:#0b0d0c;border-color:#fff}.cm .cmchip.on small{color:rgba(0,0,0,.55)}
.cm .cmbtn{min-height:46px;border-radius:14px;border:0;background:var(--ok);color:#06140c;font:800 15px Barlow;padding:0 16px}
.cm .cmbtn.gh{background:rgba(255,255,255,.1);color:#fff}.cm .cmbtn:disabled{opacity:.4}
.cm .cmsp{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.cm .cmsp .av{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font:800 18px 'Barlow Condensed';flex:none;color:#fff}
.cm .cmsp span{flex:1;min-width:0}.cm .cmsp span b{display:block;font:700 15px Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cm .cmsp span small{display:block;color:rgba(255,255,255,.55);font-size:12px}
.cm .cmsp .cmbar{margin:6px 0 0;height:6px}
.cm .cmsp button{min-height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:none;color:#fff;font:700 13px Barlow;padding:0 10px;flex:none}
.cm .cmsp button:disabled{opacity:.35}
.cm .cmnote{font-size:12.5px;color:rgba(255,255,255,.55);margin:6px 0 0}
.cm .cmkits{display:flex;gap:8px;overflow-x:auto;padding:4px 0 2px;scrollbar-width:none}.cm .cmkits::-webkit-scrollbar{display:none}
.cm .cmkits div{flex:none;text-align:center;font:700 11px Barlow;color:rgba(255,255,255,.6)}
.cm .cmtro{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cm .cmtro span{font:700 12px Barlow;background:rgba(255,196,58,.14);color:var(--warn);padding:5px 9px;border-radius:99px}
.cm .cmtog{display:flex;align-items:center;gap:12px;padding:10px 0}.cm .cmtog span{flex:1}.cm .cmtog span b{display:block;font:700 15px Barlow}.cm .cmtog span small{color:rgba(255,255,255,.55);font-size:12px}
.cm .cmsw{width:54px;height:32px;border-radius:99px;border:0;background:rgba(255,255,255,.16);position:relative;flex:none}.cm .cmsw i{position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;transition:left .2s}
.cm .cmsw.on{background:var(--ok)}.cm .cmsw.on i{left:25px}
.cm .cmscr{border-radius:18px;overflow:hidden;aspect-ratio:2.05;background:#0c0f12;display:grid;place-items:center;margin:10px 0;box-shadow:0 0 0 6px #1b1f23, 0 12px 30px rgba(0,0,0,.5)}
.cm .cmscr canvas{width:100%;height:100%;display:block}
.cm .cmmeter{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;font:600 13px Barlow;margin-top:8px}
.cm .cmmeter .cmbar{margin:0}
.cm .gl{margin-top:18px}`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
/* ---------- Page helpers ---------- */
function cmOpen(html,x,z,yaw){const y=card.scrollTop;const again=sheet.classList.contains('on')&&PAGE.on;
  openPage(`<div class="cm">${html}</div>`,{back:'Grounds',scene:sceneAt(x,z,Object.assign({el:.8,zoom:.5,frac:.2},yaw!==undefined?{yaw}:{}))});if(again)card.scrollTop=y}
const cmMoney=n=>(n<0?'−':'')+fmt(Math.abs(n));
let CMPAGE=null;
function cmRe(){if(CMPAGE)CMPAGE()}
/* ---------- Lounge page ---------- */
function loungePage(){CMPAGE=loungePage;const c=cmS(),h=c.hosp,L=S.up.slounge||0,x=cmHosp(),lst=h.last,mkey=(S.season||1)+':'+Math.floor((S.week-1)/4),netDone=c.net===mkey,ncost=5000*cmLv();
  const pk=k=>{const d=CMH[k],cap=cmCap(k),sold=cmSold(k),p=cmPrice(k),ref=cmRef(k);if(!cap)return `<div class="cmc off"><div class="cmh"><span class="ico">${d.ic}</span><span><b>${d.n}</b><small>Needs Business club (lounge level 2)</small></span></div></div>`;
    return `<div class="cmc"><div class="cmh"><span class="ico">${d.ic}</span><span><b>${d.n}</b><small>${d.d}</small></span><strong>${fmt(sold*p)}<small>per home game</small></strong></div>
    <div class="cmbar"><i style="width:${sold/cap*100}%;background:${sold/cap>.85?'var(--ok)':sold/cap>.5?'var(--warn)':'var(--acc)'}"></i></div><div class="cmrow"><span>${sold} of ${cap} ${d.u} sold</span><span>fair price ${fmt(ref)}</span></div>
    <div class="cmsl"><input type="range" data-cmr="hp:${k}" min="${Math.round(ref*.4)}" max="${Math.round(ref*2.2)}" step="${Math.max(1,Math.round(ref/40))}" value="${p}"><output>${fmt(p)}</output></div></div>`};
  const sat=h.sat,satC=sat>70?'var(--ok)':sat>45?'var(--warn)':'var(--acc)';
  const sp=cmSponsors();
  cmOpen(`<h2>${L>1?'Business Club':'Sponsor lounge'}</h2><p class="sub">Hospitality on home matchdays. Happy guests mean happy sponsors.</p>
  <div class="cmhero"><div class="cmk"><small>Next home game</small><b class="ok">${fmt(x.net)}</b></div><div class="cmk"><small>Guests</small><b>${num(x.guests)}</b></div><div class="cmk"><small>Satisfaction</small><b style="color:${satC}">${sat}</b></div></div>
  ${lst?`<p class="cmnote">Last home game vs ${esc(lst.opp||'')} (${lst.res}): ${num(lst.guests)} guests, ${fmt(lst.rev)} sales, ${fmt(lst.cat)} catering.${c.pend.h?` <b style="color:var(--ok)">${fmt(c.pend.h)}</b> paid out at week end.`:''}</p>`:`<p class="cmnote">Income is booked under “Hospitality” at the end of a week with a home game.</p>`}
  <div class="gl">Packages</div>${Object.keys(CMH).map(pk).join('')}
  <div class="gl">Catering</div><div class="cmchips">${CMCAT.map((q,i)=>`<button class="cmchip ${h.cat===i?'on':''}" data-cm="cat:${i}">${q[0]}<small>${q[1]}</small></button>`).join('')}</div>
  <p class="cmnote">Better food lifts satisfaction. Wins help too. Prices far above fair annoy guests.</p>
  <div class="gl">Networking evening</div><div class="cmc"><div class="cmh"><span class="ico">🤝</span><span><b>Once a month</b><small>${netDone?'Done this month. Next one in a few weeks.':`Local business people meet the club. Costs ${fmt(ncost)} and one slot.`}</small></span></div>
   <button class="cmbtn" style="width:100%;margin-top:12px" data-cm="net" ${netDone||!slotFree()||(!S.cheat&&S.money<ncost)?'disabled':''}>${netDone?'Done this month':!slotFree()?'Not on matchday or rest day':'Host the evening'}</button></div>
  <div class="gl"><span>Sponsors</span><span>${fmt(weeklySponsor())} / week</span></div>
  ${sp.length?sp.map(([k,o])=>{const md=cmMood(o.n),inv=c.inv[o.n]===S.week,col=md>65?'var(--ok)':md>40?'var(--warn)':'var(--acc)';
    return `<div class="cmsp"><span class="av" style="background:${CC[0]}">${esc(o.n[0])}</span><span><b>${esc(o.n)}</b><small>${CMSL[k]} · ${fmt(o.w)}/wk · ${o.weeks} wks left${o.weeks<=4?` · renewal ${md}%`:''}</small><em class="cmbar" style="display:block"><i style="width:${md}%;background:${col}"></i></em></span><button data-cm="inv:${esc(o.n)}" ${inv||(!S.cheat&&S.money<1500)?'disabled':''}>${inv?'Invited':'Invite<br><small>£1.5k</small>'}</button></div>`}).join('')
   :`<p class="cmnote">No sponsors yet.</p>`}
  <p class="cmnote">Mood decides if a sponsor renews when the deal runs out. Invite them to a box to lift it.</p>
  <button class="cmbtn gh" style="width:100%;margin-top:14px" data-cm="spons">Sponsor contracts & offers ›</button>
  ${L<2?`<button class="cmbtn gh" style="width:100%;margin-top:8px" data-cm="build">Upgrade to Business club ›</button>`:''}`,-50,-34)}
function cmNetworking(){const c=cmS(),cost=5000*cmLv();if(!S.cheat)S.money-=cost;c.net=(S.season||1)+':'+Math.floor((S.week-1)/4);const r=R(),sp=cmSponsors();let msg;
  if(sp.length&&r<.4){const [k,o]=sp[Math.floor(R()*sp.length)];o.w=Math.round(o.w*1.1/50)*50;o.weeks+=4;c.mood[o.n]=clamp(cmMood(o.n)+10,0,100);msg=`${o.n} adds 10 % and 4 weeks to the deal`}
  else if(r<.75){const free=!S.spons.main?'main':!S.spons.sleeve?'sleeve':S.spons.boards.length<boardSlots()?'board':S.up.slounge>=2&&!S.spons.naming?'naming':null;
    if(free){const os=offers(free);if(os[0]){os[0].w=Math.round(os[0].w*1.2/50)*50;os[0].qt='met at the lounge';}msg=`${os[0]?os[0].n:'A local firm'} wants in: a better ${SLOTS[free].n.toLowerCase()} offer is waiting`}
    else{const v=Math.round((8000+S.fans*150)*cmLv()/500)*500;S.money+=v;msg=`A local firm pays ${fmt(v)} to be a club partner`}}
  else{const v=Math.round((4000+S.media*120)*cmLv()/500)*500;S.money+=v;msg=`Pledges from the evening: +${fmt(v)}`}
  S.log&&S.log.unshift('Networking evening: '+msg+'.');gainAt(T.me,'c',4);closeSheet();toast(msg);hud();setTimeout(endSlot,700)}
/* ---------- Museum page ---------- */
function museumPage(){CMPAGE=museumPage;const c=cmS(),m=c.mus,mm=cmMus(),a=cmAttr();cmKitSnap();const tr=typeof trS==='function'?trS().list:[],leg=cmLegends();
  const ex=x=>{const [k,n,d,cost,pts]=x,on=!!m.ex[k];let extra='';
    if(on&&k==='found')extra=`<p class="cmnote">Founded in <b style="color:#fff">${m.found}</b>. ${esc(CLUB)} started in a back room with eleven friends and one ball.</p>`;
    if(on&&k==='kits')extra=`<div class="cmkits">${m.kits.map((kt,i)=>`<div>${cmShirt(kt,62)}<br>${i===0?m.found:'Season '+kt.s}${i===m.kits.length-1?' · now':''}</div>`).join('')}</div>`;
    if(on&&k==='cabinet')extra=(tr.length?`<div class="cmtro">${tr.slice(-8).reverse().map(t=>`<span>🏆 ${esc(t.t)}</span>`).join('')}</div>`:`<p class="cmnote">Empty shelves for now. Every trophy adds visitors.</p>`)+(typeof trophyRoom==='function'?`<button class="cmbtn gh" style="width:100%;margin-top:10px" data-cm="troom">Open the trophy room ›</button>`:'');
    if(on&&k==='legends')extra=leg.length?`<div class="cmtro">${leg.slice(0,6).map(l=>`<span style="background:rgba(95,208,255,.14);color:var(--c)">★ ${esc(l.c.n)}</span>`).join('')}</div>`:`<p class="cmnote">No legends yet. 25 games or 3 seasons at the club makes one.</p>`;
    if(on&&k==='ball')extra=`<p class="cmnote">${typeof trHas==='function'&&trHas('m_win1')?'The ball from your first win as manager, signed by the whole team.':'A ball from the old ground, signed by the founders.'}</p>`;
    const bonus=k==='cabinet'?` +3 per trophy`:k==='legends'?` +4 per legend`:'';
    return `<div class="cmc ${on?'':''}"><div class="cmh"><span class="ico" style="${on?'background:rgba(33,208,122,.22);box-shadow:inset 0 0 0 2px var(--ok)':''}">${CMXI[k]}</span><span><b>${n}</b><small>${d} · ${pts} pull${bonus}</small></span>${on?'<b style="color:var(--ok);font:800 13px Barlow">ON SHOW</b>':`<button class="cmbtn" data-cm="ex:${k}" ${!S.cheat&&S.money<cost?'disabled':''}>${fmt(cost)}</button>`}</div>${extra}</div>`};
  cmOpen(`<h2>Club museum</h2><p class="sub">Tell the story of ${esc(CLUB)}. Exhibits pull visitors, visitors pay.</p>
  <div class="cmhero"><div class="cmk"><small>Visitors / wk</small><b>${num(mm.vis)}</b></div><div class="cmk"><small>Income / wk</small><b class="ok">${fmt(mm.inc-mm.cost)}</b></div><div class="cmk"><small>Pull</small><b>${a}</b></div></div>
  <div class="gl">Entry price</div><div class="cmc"><div class="cmsl" style="margin:0"><input type="range" data-cmr="mp" min="0" max="25" step="1" value="${m.price}"><output>${m.price?fmt(m.price):'Free'}</output></div><p class="cmnote">Cheap tickets fill the rooms. Every visitor also spends about £2 in the gift corner.</p></div>
  <div class="gl">Exhibits</div>${CMX.map(ex).join('')}
  <div class="gl">Programme</div><div class="cmc">
   <div class="cmtog"><span><b>Guided tours</b><small>${fmt(1200)} a week · visitors +20 %, media up</small></span><button class="cmsw ${m.tours?'on':''}" data-cm="tours"><i></i></button></div>
   <div class="cmtog"><span><b>School visits</b><small>Free for 40 kids a week · fans up</small></span><button class="cmsw ${m.school?'on':''}" data-cm="school"><i></i></button></div></div>`,-68,-31)}
/* ---------- Big screen page ---------- */
function screenPage(){CMPAGE=screenPage;const s=cmS().scr,x=cmScr(),dem=cmScrDemand(),p=cmScrPrice(),ref=cmScrRef(),lst=s.last;
  const fm=x.fans,fc=fm>0?'var(--ok)':fm<0?'var(--acc)':'var(--mut)';
  cmOpen(`<h2>Big screen</h2><p class="sub">Sell ad slots for home games and pick what the crowd sees.</p>
  <div class="cmscr"><canvas id="cmScrPrev" width="512" height="250"></canvas></div>
  <div class="cmhero"><div class="cmk"><small>Ads / game</small><b class="ok">${fmt(x.rev)}</b></div><div class="cmk"><small>Slots sold</small><b>${x.sold}/${s.slots}</b></div><div class="cmk"><small>Fan mood</small><b style="color:${fc}">${fm>0?'+':''}${fm}</b></div></div>
  ${lst?`<p class="cmnote">Last home game: ${lst.sold} slots, ${fmt(lst.rev)}. Paid out under “Big screen ads”.</p>`:''}
  <div class="gl">Ad slots per match</div><div class="cmc"><div class="cmh"><span><b>${s.slots} slots</b><small>Advertisers want about ${dem} at this price${s.slots>8?' · too many ads annoy fans':''}</small></span><span class="cmst" style="flex:none"><button data-cm="sl:-1">−</button><b>${s.slots}</b><button data-cm="sl:1">+</button></span></div>
   <div class="cmsl"><input type="range" data-cmr="sp" min="${Math.round(ref*.4/10)*10}" max="${Math.round(ref*2.4/10)*10}" step="10" value="${p}"><output>${fmt(p)}</output></div><div class="cmrow"><span>price per slot</span><span>fair ${fmt(ref)}</span></div></div>
  <div class="gl">Matchday content</div><div class="cmchips" style="display:grid;grid-template-columns:1fr 1fr">${Object.entries(CMMODE).map(([k,v])=>`<button class="cmchip ${s.mode===k?'on':''}" data-cm="mode:${k}">${v[0]}<small>${v[1]}</small><small>ads ×${v[2]} · fans ${v[3]>0?'+':''}${v[3]}</small></button>`).join('')}</div>
  <p class="cmnote">Sponsor reel pays most and pleases sponsors. Fan cam and kiss cam lift the crowd.</p>`,48,-12,-Math.PI/2);
  const cv=document.getElementById('cmScrPrev');if(cv)cmDrawScreen(cv.getContext('2d'),cv.width,cv.height)}
/* ---------- Input ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('#sheet [data-cm]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.disabled)return;
  const [a,v]=b.dataset.cm.split(/:(.*)/s),c=cmS();
  if(a==='cat'){c.hosp.cat=+v}
  else if(a==='net'){return cmNetworking()}
  else if(a==='inv'){if(c.inv[v]===S.week)return;if(!S.cheat)S.money-=1500;c.inv[v]=S.week;c.mood[v]=clamp(cmMood(v)+12,0,100);toast(`${v} enjoys the box`);hud()}
  else if(a==='spons'){return sponsorSheet()}
  else if(a==='build'){return closeSheet().then(()=>ausbau('slounge'))}
  else if(a==='ex'){const x=CMX.find(q=>q[0]===v);if(!x||c.mus.ex[v])return;if(!S.cheat)S.money-=x[3];c.mus.ex[v]=S.week;S.media=clamp(S.media+1,0,100);toast(`New exhibit: ${x[1]}`);hud()}
  else if(a==='troom'){return closeSheet().then(()=>trophyRoom())}
  else if(a==='tours'){c.mus.tours=c.mus.tours?0:1}
  else if(a==='school'){c.mus.school=c.mus.school?0:1}
  else if(a==='sl'){c.scr.slots=clamp(c.scr.slots+(+v),0,12)}
  else if(a==='mode'){c.scr.mode=v;cmScreenRedraw()}
  save();cmRe()},true);
document.addEventListener('input',e=>{const r=e.target.closest&&e.target.closest('#sheet [data-cmr]');if(!r)return;const o=r.parentNode.querySelector('output'),v=+r.value;if(o)o.textContent=r.dataset.cmr==='mp'&&!v?'Free':fmt(v)},true);
document.addEventListener('change',e=>{const r=e.target.closest&&e.target.closest('#sheet [data-cmr]');if(!r)return;const c=cmS(),v=+r.value,k=r.dataset.cmr;
  if(k.startsWith('hp:'))c.hosp[k.slice(3)].p=v;else if(k==='mp')c.mus.price=v;else if(k==='sp')c.scr.p=v;save();cmRe()},true);
