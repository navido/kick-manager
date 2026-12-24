
/* Game menu: slides in from the left over the game, with progressive blur */
const MI={
  menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',play:'<path d="M7 5l12 7-12 7z"/>',save:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',club:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',squad:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
  pitch:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.5"/>',table:'<path d="M4 5h16M4 10h16M4 15h16M4 20h16"/>',week:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  build:'<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/>',money:'<circle cx="12" cy="12" r="9"/><path d="M15 9c-.5-1-1.6-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.5 0-2.7-.6-3.2-1.7M12 6v1.5M12 16.5V18"/>',
  spons:'<path d="M3 12l4-4 4 3 4-5 6 6"/><path d="M3 20h18"/>',kit:'<path d="M8 4l-4 3 2 3 2-1v11h8V9l2 1 2-3-4-3c-1 2-2 2-4 2s-3 0-4-2z"/>',mkt:'<path d="M4 10v4l11 5V5L4 10zM15 9a3 3 0 0 1 0 6"/>',fans:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  press:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h10M7 13h6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',test:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/>',
  reset:'<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/>',quit:'<path d="M14 4h5v16h-5M10 16l-4-4 4-4M6 12h10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const mic=(k,s)=>`<svg width="${s||20}" height="${s||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MI[k]}</svg>`;
function menuInit(){if($('#drawer'))return;const app=$('#app'),h=$('#hud .hrow');if(!h)return;
  // the main screen lives in one layer so it can recede as a whole
  const main=document.createElement('div');main.id='main';const keep=new Set(['tree','match','setup','title']);
  [...app.children].forEach(c=>{if(!keep.has(c.id))main.appendChild(c)});app.insertBefore(main,app.firstChild);
  const sh=document.createElement('div');sh.id='mshade';main.appendChild(sh);
  const b=document.createElement('button');b.id='menuBtn';b.setAttribute('aria-label','Menu');b.innerHTML=mic('menu',22);b.addEventListener('click',e=>{e.stopPropagation();openMenu()});h.insertBefore(b,h.firstChild);
  const d=document.createElement('aside');d.id='drawer';d.setAttribute('aria-label','Game menu');app.appendChild(d);
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.id='importSave';inp.style.display='none';inp.addEventListener('change',importSave);app.appendChild(inp);
  drawerGestures(app,main,sh,d)}
/* Drawer physics: x is how far the drawer is open in px (0 closed, W open) */
const DRW={x:0,v:0,target:0,drag:null,raf:0,W:300};
function drwW(){return ($('#app')||document.body).clientWidth||innerWidth}
function drwRender(){const W=DRW.W=drwW(),x=DRW.x,p=Math.max(0,Math.min(1.06,x/W)),q=Math.min(1,p);
  const d=$('#drawer'),m=$('#main'),sh=$('#mshade');if(!d)return;
  d.style.transform=`translateX(${x-W}px)`;
  CAM.mz=1+.12*q;
  sh.style.opacity=Math.min(1,q*1.2);sh.style.backdropFilter=sh.style.webkitBackdropFilter=`blur(${(18*q).toFixed(1)}px)`;
  m.classList.toggle('dopen',q>.02)}
function rubber(x,W){if(x>W)return W+(x-W)*.22/(1+(x-W)/160);if(x<0)return x*.22;return x}
function drwSpring(){cancelAnimationFrame(DRW.raf);let last=performance.now();const k=420,c=2*Math.sqrt(k)*.82;
  const f=now=>{const dt=Math.min(.032,(now-last)/1000);last=now;const a=-k*(DRW.x-DRW.target)-c*DRW.v;DRW.v+=a*dt;DRW.x+=DRW.v*dt;drwRender();
    if(Math.abs(DRW.x-DRW.target)<.4&&Math.abs(DRW.v)<8){DRW.x=DRW.target;DRW.v=0;drwRender();drwSettled();return}DRW.raf=requestAnimationFrame(f)};DRW.raf=requestAnimationFrame(f)}
function drwSettled(){if(DRW.target===0){MENU=false;if(!sheet.classList.contains('on')&&!SCENE)PAUSE=false}}
function drwTo(open,v){DRW.W=drwW();DRW.target=open?DRW.W:0;if(v!==undefined)DRW.v=v;if(open){MENU=true;PAUSE=true;hideCtx();renderMenu();$('#drawer').scrollTop=0}drwSpring()}
function drawerGestures(app,main,sh,d){
  const start=(e,from)=>{DRW.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,xs:DRW.x,from,moved:false,hist:[[performance.now(),e.clientX]]}};
  app.addEventListener('pointerdown',e=>{DRW.drag=null;
    if(MENU&&(e.target===sh||d.contains(e.target))){start(e,'open');return}
    if(!MENU&&e.clientX<24&&!PAUSE&&!TR.on&&!M&&!CINE){e.stopPropagation();start(e,'edge');renderMenu();MENU=true;PAUSE=true}},true);
  app.addEventListener('pointermove',e=>{const g=DRW.drag;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x0,dy=e.clientY-g.y0;
    if(!g.moved){if(Math.abs(dx)<6&&g.from==='open')return;if(g.from==='open'&&Math.abs(dy)>Math.abs(dx))return(DRW.drag=null);g.moved=true;cancelAnimationFrame(DRW.raf)}
    DRW.x=rubber(g.xs+dx,drwW());DRW.v=0;g.hist.push([performance.now(),e.clientX]);if(g.hist.length>6)g.hist.shift();drwRender();e.preventDefault()},true);
  const end=e=>{const g=DRW.drag;if(!g||g.id!==e.pointerId)return;DRW.drag=null;
    /* the browser took the touch over to scroll the menu */
    if(e.type==='pointercancel'&&!g.moved&&g.from==='open')return;
    if(!g.moved){if(g.from==='open'&&!e.target.closest('button')&&!e.target.closest('#gmCrest'))drwTo(false,0);else if(g.from==='edge')drwTo(false,0);return}
    const h=g.hist,a=h[0],b=h[h.length-1],vel=(b[1]-a[1])/Math.max(.016,(b[0]-a[0])/1000);const W=drwW();
    const open=Math.abs(vel)>380?vel>0:DRW.x>W*.45;drwTo(open,vel*.9)};
  app.addEventListener('pointerup',end,true);app.addEventListener('pointercancel',end,true);
  addEventListener('resize',()=>{if(MENU){DRW.W=drwW();DRW.x=DRW.target=DRW.W;drwRender()}})}
let MENU=false;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#drawer [data-lang]');if(!b)return;save();KML.set(b.dataset.lang,'game')});
function openMenu(){if(PAUSE||TR.on||M||CINE)return;menuInit();drwTo(true)}
function closeMenu(){if(!MENU)return;drwTo(false)}
function renderMenu(){const d=$('#drawer');if(!d)return;const pos=table().findIndex(t=>t.n===CLUB)+1;
  const item=(k,ic,label,cls)=>`<button class="di ${cls||''}" data-gm="${k}">${mic(ic,24)}<span>${label}</span></button>`;
  d.innerHTML=`<div class="dh"><canvas id="gmCrest" width="104" height="104"></canvas><div><b>${esc(CLUB)}</b><small>${LVLN[lvl()]} · Pos. ${pos}</small></div></div>
  <nav>${item('resume','play','Continue')}${item('save','save','Save')}${item('help','help','How to play')}${item('quit','quit','Quit')}${item('reset','reset','New game','warn')}</nav>
  <div class="dlang" role="group" aria-label="Language"><b>Language</b><div>${KML.picker('data-lang')}</div></div>
  <button data-cheat="menu" style="display:flex;align-items:center;gap:12px;width:100%;margin-top:0;padding:12px 4px;border:0;border-top:1px solid rgba(255,255,255,.1);background:none;color:#fff;text-align:left"><span style="flex:1"><b style="display:block;font:700 16px Barlow">Test mode</b><small style="display:block;font:500 13px Barlow;color:rgba(255,255,255,.6)">${S.cheat?'On · unlimited money':'Off · unlimited money for testing'}</small></span><span style="flex:none;width:44px;height:26px;border-radius:13px;background:${S.cheat?'#21d07a':'rgba(255,255,255,.18)'};position:relative"><i style="position:absolute;top:3px;left:${S.cheat?21:3}px;width:20px;height:20px;border-radius:50%;background:#fff"></i></span></button>
  <div class="df">${mgr()?`Manager: ${esc(mgr().name)}<br>`:''}Week ${S.week} · ${DAYS[S.day]} · Season ${S.season||1}<br><span id="gmVer">Version @@VERSION@@</span></div>`;
  drawCrest($('#gmCrest').getContext('2d'),52,54,92,CC[0],CC[1]);$('#gmCrest').addEventListener('click',crestTap)}
function menuAct(k){if(k==='close'||k==='resume'){closeMenu();return}
  if(k==='save'){save();toast('Game saved');setTimeout(closeMenu,350);return}
  if(k==='export'){exportSave();return}
  if(k==='import'){$('#importSave').click();return}
  if(k==='export_old'){const blob=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`kick-manager-week${S.week}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return}
  closeMenu();
  setTimeout(()=>({help:howToPlay,quit:showTitle,reset:()=>{const b=document.createElement('button');b.dataset.reset='1';b.style.display='none';document.body.appendChild(b);b.click();b.remove()}})[k](),380)}
function importSave(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.v!==5||!d.club)throw 0;localStorage.setItem('km-gelaende-5',JSON.stringify(d));RESETTING=true;location.reload()}catch(err){toast('That file is not a Kick Manager save')}};r.readAsText(f);e.target.value=''}
/* How to play: a full-page wizard. Each step flies the camera to its own place on the grounds. */
const HOW=[
  {at:()=>sceneAt(-50,-16,{el:.9,zoom:.5,frac:.42,yaw:Math.PI/4}),c:'var(--warn)',k:'Your week',t:'Three slots a day',d:'Monday to Friday each day has a morning, an afternoon and an evening. Set them up in Plan. A day runs by itself in 40 seconds, open pages stop the clock. Tap someone to do something else instead. Next skips ahead.'},
  {at:()=>sceneAt(8,-2,{el:1.05,zoom:.75,frac:.42,yaw:-Math.PI/2}),c:'var(--ok)',k:'Your people',t:'Drag, tap, take over',d:'Drag the map with one finger, pinch to zoom and turn. Tap a person or a building and the actions appear at once. Choose Control to walk around as that person. A white ! means a player wants something.'},
  {at:()=>sceneAt(8,-2,{el:.9,zoom:.42,frac:.3,yaw:Math.PI/4}),c:'#fff',k:'Always at the top',t:'Your four points',d:'Training and matches earn them. Building spends them.',x:()=>`<div class="hwst">${CK.map(k=>`<div>${stIc(k,24)}<span><b>${CAT[k].n}</b><small>${{d:'Stops goals. Train it with Duels.',k:'Creates chances. Train it with Passing.',t:'Scores goals. Train it with Shooting.',c:'Team spirit. Train it with Team play.'}[k]}</small></span></div>`).join('')}</div>`},
  {at:()=>sceneAt(-56,10,{el:.8,zoom:.62,frac:.42,yaw:-Math.PI*.75}),c:'var(--c)',k:'Your grounds',t:'Points build the club',d:'Spend your four points and money in Build. Every upgrade grows the grounds, from a terrace to a pool hall.'},
  {at:()=>sceneAt(STX,STZ,{el:.75,zoom:2.0,frac:.42,yaw:-Math.PI*.62}),c:'var(--acc)',k:'Your Saturday',t:'Matchday decides it',d:'Pick your line-up on the pitch, take the bus to the stadium and make the calls in the match. The top two of each league go up, five leagues to the top.'}];
let HT=null;
function howToPlay(first){if(HT)return;hideCtx();PAUSE=true;HT={i:0,first,prev:{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom}};
  let el=$('#howto');if(!el){el=document.createElement('div');el.id='howto';$('#app').appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-hw]');if(!b)return;const k=b.dataset.hw;if(k==='next')howGo(HT.i+1);else if(k==='back')howGo(HT.i-1);else if(k==='skip')howEnd();else howGo(+k)});
    let sx=null;el.addEventListener('pointerdown',e=>{sx=e.clientX});el.addEventListener('pointerup',e=>{if(sx===null||!HT)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>60)howGo(HT.i+(dx<0?1:-1))})}
  el.classList.add('on');$('#app').classList.add('howon');howGo(0,true)}
function howGo(i,first){if(!HT)return;if(i>=HOW.length){howEnd();return}if(i<0)return;const dir=i>=HT.i?1:-1;HT.i=i;const s=HOW[i],el=$('#howto');
  camTween(s.at(),first?1300:1100);
  el.innerHTML=`<div class="hb h1"></div><div class="hb h2"></div><div class="hb h3"></div><div class="hb ht"></div>
  <div class="hwc"><div class="hwtop"><span class="hwn">${i+1} / ${HOW.length}</span><button class="hwx" data-hw="skip">${HT.first&&i<HOW.length-1?'Skip':'Close'}</button></div>
  <div class="hwhead" style="--d:${dir}"><small style="color:${s.c}">${s.k}</small><h2>${HT.first&&i===0?`Welcome, ${esc(mgrLast()||'gaffer')}.<br>`:''}${s.t}</h2></div>
  <div class="hwbot" style="--d:${dir}">${s.x?s.x():''}<p${s.x?' class="sm"':''}>${s.d}</p>
  <div class="hwdots">${HOW.map((_,j)=>`<button data-hw="${j}" aria-label="Step ${j+1}" class="${j===i?'on':''}"></button>`).join('')}</div>
  <div class="hwbtn">${i?'<button class="btn ghost" data-hw="back">Back</button>':'<span></span>'}<button class="btn" data-hw="next">${i===HOW.length-1?'Let’s go':'Next'}</button></div></div></div>`}
function howEnd(){if(!HT)return;const p=HT.prev;HT=null;$('#app').classList.remove('howon');const el=$('#howto');el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');el.innerHTML=''},380);CAM.focus=null;camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},900);PAUSE=false;save()}
/* back to the start screen: save and load the page again */
function toStart(){save();location.reload()}
/* phones keep the game open in the background. Back after ten minutes: start screen, but never in the middle of a match, a training or a sheet */
{let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){away=Date.now();return}if(away&&Date.now()-away>6e5&&mgCan()&&!MENU&&!document.getElementById('intro'))toStart()})}
function showTitle(){save();PAUSE=true;let t=$('#title');if(!t){t=document.createElement('div');t.id='title';$('#app').appendChild(t)}
  t.innerHTML=`<div class="tt"><canvas id="ttCrest" width="240" height="240"></canvas><h1>Kick Manager</h1><p>${esc(CLUB)} · ${LVLN[lvl()]} · Week ${S.week}</p>
  <button class="btn" data-tt="go">Continue</button><button class="btn ghost" data-tt="new">New game</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn ghost" data-tt="exp" style="margin-top:0">Export save</button><button class="btn ghost" data-tt="imp" style="margin-top:0">Import save</button></div></div>`;t.classList.add('on');
  drawCrest($('#ttCrest').getContext('2d'),120,124,215,CC[0],CC[1]);
  t.onclick=e=>{const b=e.target.closest('[data-tt]');if(!b)return;const k=b.dataset.tt;if(k==='exp'){exportSave();return}if(k==='imp'){$('#importSave').click();return}if(k==='go'){toStart();return}t.classList.remove('on');PAUSE=false;if(k==='new')menuAct('reset')}}

let DLNS;
try{if(window.claude&&window.claude.use)window.claude.use('downloads').then(ns=>{DLNS=ns}).catch(()=>{DLNS=null})}catch(e){}
async function exportSave(){save();const fn=`kick-manager-${(CLUB||'club').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-week${S.week}.json`,data=JSON.stringify(S);
  if(DLNS){try{await DLNS.save({filename:fn,data});toast('Save file ready');}catch(e){toast('Download was not saved')}return}
  if(window.claude&&window.claude.use){toast('Downloads are not available here');return}
  menuAct('export_old')}
