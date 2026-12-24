/* ===== UI-Grundlagen ===== */
function hud(){if(S.cheat&&S.money<1e9)S.money=1e9;$('#dname').textContent=DAYS[S.day];$('#wsub').textContent=`Week ${S.week} · ${S.day===5?'Matchday':S.day===6?'Rest day':SLOTN[S.slot]}`;
  $$('#slots i').forEach((el,i)=>{el.className=S.day>=5?'used':i<S.slot?'used':i===S.slot?'on':''});
  $('#money').firstChild.textContent=S.cheat?'£ ∞':fmt(S.money);$('#pos').textContent=`Pos. ${table().findIndex(t=>t.n===CLUB)+1} · ${LVLN[lvl()]}`;
  CK.forEach(k=>$('#p-'+k+' b').textContent=num(S.pts[k]));
  const nb=$('#nextBtn');nb.classList.toggle('go',S.day>=5);nb.querySelector('span').textContent=S.day===5?(S.played?'Next':'To the match'):S.day===6?'New week':S.slot===2?'Call it a day':'Next'}
function bump(k,neg){const el=$('#p-'+k);if(!el)return;el.classList.remove('hit','hitn');void el.offsetWidth;el.classList.add(neg?'hitn':'hit')}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2300)}
function fly(sx,sy,k,v,target){const tg=(target||$('#p-'+k)).getBoundingClientRect(),el=document.createElement('span');el.className='fly';el.innerHTML=(CAT[k]||k==='f'?stIc(k,14):'')+(v>0?'+':'')+v;el.style.color=v<0?'#ff4b3e':CAT[k].c;el.style.left=sx+'px';el.style.top=sy+'px';document.body.appendChild(el);
  const a=el.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:0},{transform:'translate(-50%,-50%) translateY(-20px) scale(1.2)',opacity:1,offset:.22},{transform:`translate(-50%,-50%) translate(${tg.left+tg.width/2-sx}px,${tg.top+tg.height/2-sy}px) scale(.5)`,opacity:.85}],{duration:950,easing:'cubic-bezier(.55,0,.7,.4)'});
  return new Promise(res=>a.onfinish=()=>{el.remove();res()})}
function gain(k,v,sx,sy){if(!v)return;if(sx===undefined){S.pts[k]+=v;hud();bump(k);return}fly(sx,sy,k,v).then(()=>{S.pts[k]+=v;$('#p-'+k+' b').textContent=num(S.pts[k]);bump(k)})}
let PAUSE=false;
const sheet=$('#sheet'),card=$('#card');
function openSheet(html,o){if(o&&o.scene&&!SCENE){hideCtx();SCENE={cfg:o.scene,prev:{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom}};camTween(o.scene,o.scene.ms||1100)}
  card.className='card'+(o&&o.full?' full':'')+(o&&o.compact?' compact':'');sheet.classList.toggle('scene',!!SCENE);card.innerHTML='<div class="grab"></div>'+html;sheet.classList.remove('out');sheet.classList.add('on');PAUSE=true;card.scrollTop=0;
  card.querySelectorAll('canvas[data-por]').forEach(c=>{const id=c.dataset.por,p=id.startsWith('s:')?staffP(id.slice(2)):findP(+id);if(p)putCanvas(c,portrait(p,+c.dataset.w||64,+c.dataset.h||64))});
  SHEETCB=o&&o.onClose||null}
let SHEETCB=null;
function closeSheet(){if(!sheet.classList.contains('on'))return Promise.resolve();sheet.classList.add('out');return new Promise(r=>setTimeout(()=>{sheet.classList.remove('on','out','scene');PAUSE=false;save();const cb=SHEETCB;SHEETCB=null;if(cb)cb();endScene();r()},240))}
/* Scene dialogs: the camera flies into a place on the grounds, then the dialog opens over it with progressive blur */
let SCENE=null;
sheet.insertAdjacentHTML('afterbegin','<div class="sb sb1"></div><div class="sb sb2"></div><div class="sb sb3"></div><div class="sb sb4"></div><div class="sb sbt"></div>');
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function camTween(to,ms,done){const fr={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom},t0=performance.now();let dy=(to.yaw===undefined?fr.yaw:to.yaw)-fr.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
  if(to.x!==undefined){CAM.focus=[to.x,to.z];CAM.px=CAM.pz=0}const tok=CAM.tok=(CAM.tok||0)+1;
  const f=()=>{if(CAM.tok!==tok)return;const t=Math.min(1,(performance.now()-t0)/ms),e=ease(t);if(to.yaw!==undefined)CAM.yaw=fr.yaw+dy*e;if(to.el!==undefined)CAM.el=fr.el+(to.el-fr.el)*e;if(to.zoom!==undefined){CAM.zoom=fr.zoom+(to.zoom-fr.zoom)*e;CAM.vz=CAM.zoom}if(t<1)requestAnimationFrame(f);else if(done)done()};f()}
function flyScene(cfg,then){hideCtx();SCENE={cfg,prev:{yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom}};camTween(cfg,cfg.ms||1100,null);setTimeout(()=>{if(SCENE&&SCENE.cfg===cfg)then()},(cfg.ms||1100)*.72)}
function endScene(){if(!SCENE||sheet.classList.contains('on'))return;const sc=SCENE;SCENE=null;if(sc.cfg.onEnd)sc.cfg.onEnd();if(CINE||M)return;const p=sc.prev;CAM.focus=null;camTween({yaw:p.yaw,el:p.el,zoom:p.zoom},800)}
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});
const staffP=id=>{if(id==='me'){const l=meLook();return {id:'st_me'+l.skin+l.hair+l.shirt+l.hs+l.cap,staff:1,skin:l.skin,hair:l.hair,hs:l.hs,cap:l.cap,shirt:l.shirt,heart:7}}const s=STAFF.find(x=>x.id===id);return s&&{id:'st_'+id,staff:1,skin:s.look.skin,hair:s.look.hair,hs:s.look.hs,cap:s.look.cap,shirt:s.look.shirt,heart:6}};
const por=(id,w,h)=>`<canvas data-por="${id}" data-w="${w||64}" data-h="${h||64}" style="width:${w||64}px;height:${h||64}px"></canvas>`;
const costTxt=c=>Object.entries(c).sort((a,b)=>(a[0]==='m'?9:CK.indexOf(a[0]))-(b[0]==='m'?9:CK.indexOf(b[0]))).map(([k,v])=>k==='m'?fmt(v):`<span style="color:${CAT[k].c};white-space:nowrap">${stIc(k,12)}${v} ${CAT[k].n}</span>`).join(' · ');
const canPay=c=>Object.entries(c).every(([k,v])=>k==='m'?(S.cheat||S.money>=v):S.pts[k]>=v);
const pay=c=>{Object.entries(c).forEach(([k,v])=>{if(k==='m')S.money-=v;else{S.pts[k]-=v;bump(k,1)}});hud()};
const slotFree=()=>S.day<5;
/* ===== Kontext (unten) ===== */
let CTX=null;
function ctxFor(t){if(!t)return null;if(t.kind==='ex')return exCtx(t);
  if(t.kind==='pl'){const p=t.p,talked=p.talked===dayKey();return {title:p.name,sub:`${p.pos} · ${ovr(p)} · ${p.char}${p.inj?' · injured':''}`,por:p.id,acts:[
    ['talk',talked?'Talked':'Talk',talked?'already today':'Trust',talked],['praise','Praise','+1 ♥',talked||p.praised===dayKey()],['solo','1-on-1','1 slot',!slotFree()||p.inj],['profile','Profile','Stats',false]],main:'talk'}}
  if(t.kind==='st'){const s=t;return {title:s.name,sub:s.role,por:'s:'+s.id,acts:[['stalk','Talk','',false],...(s.id==='physio'?[['regen','Recovery','1 slot',!slotFree()]]:[]),...(s.id==='co'?[['autoweek','Plan the week','until Saturday',!slotFree()]]:[]),...(s.id==='wart'?[['ausbau','Build','Facilities',false]]:[])],main:'stalk'}}
  const k=t.key;const S2={
    heim:{title:'Clubhouse',sub:'Office, press, sponsors',acts:[['office','Office','Mail',false],['club','Club','Overview',false],['sponsor','Appointment','1 slot',!slotFree()],['ausbau:clubhaus','Expand',(S.up.clubhaus||0)>=UP.clubhaus.lv.length?'Max':'Build',false],...(S.day===6?[['press','Press','Press conference',S.pressed===S.week]]:[]),['ausbau:lounge','Lounge','Build',false]]},
    kabine:{title:'Dressing rooms & gym',sub:'Recovery and physio',acts:[['regen','Recovery','1 slot',!slotFree()],['ausbau:gym','Expand',(S.up.gym||0)>=UP.gym.lv.length?'Max':'Build',false],['kader','Squad','Overview',false]]},
    stadium:{title:S.club.stadium,sub:`Capacity ${num(stadCap())} · expected crowd ${num(stadGate())}`,acts:[['ausbau:st_main','Build','Stadium',false]]},
    ssg:{title:'Small pitches',sub:'Small games, quick feet',acts:[['train','Training','1 slot',!slotFree()],['ausbau:smallpitch','Upgrade',(S.up.smallpitch||0)>=2?'Max':'Build',false]]},
    courts:{title:'Courts',sub:S.slot===2?'The lads play here in the evening':'Padel and basketball',acts:[['ausbau:padel','Padel',S.up.padel?'Built':'Build',false],['ausbau:bball','Basketball',S.up.bball?'Built':'Build',false]]},
    secret:{title:'Closed pitch',sub:'No press, no phones',acts:[['train','Secret session','1 slot',!slotFree()]]},
    wart:{title:'Groundsman’s shed',sub:'Pitch, floodlights, youth pitch',acts:[['ausbau:rasen','Pitch','',false],['ausbau:flutlicht','Floodlights','',false],['ausbau:jugend','Youth pitch','',false]]},
    kiosk:{title:'Kiosk',sub:'Pies, tea, gossip',acts:[['gossip','Gossip','What the fans say',false]]},
    pitch:{title:'Training pitch',sub:slotFree()?(S.slot===2&&!S.up.flutlicht?'Evenings only with floodlights':'Lead team training'):'No training today',acts:[['train','Training','1 slot',!slotFree()||(S.slot===2&&!S.up.flutlicht)],['ausbau:tribuene','Stand','Build',false]]},
    passwand:{title:UP.passwand.n,sub:['Wooden wall','Rebounder row','Passing cage 360'][S.up.passwand],acts:[['ausbau:passwand','Upgrade','',false],['train','Training','1 slot',!slotFree()]]},
    torwand:{title:UP.torwand.n,sub:['Target wall','Shooting robot','Goalkeeper hologram'][S.up.torwand],acts:[['ausbau:torwand','Upgrade','',false],['train','Training','1 slot',!slotFree()]]},
    dummies:{title:UP.dummies.n,sub:['Straw dummies','Blocking sled','Sensor vests'][S.up.dummies],acts:[['ausbau:dummies','Upgrade','',false],['train','Training','1 slot',!slotFree()]]},
    bus:{title:['Minibus','Coach','Luxury coach'][S.up.bus],sub:S.day===5&&!S.played?(home()?'Drive to '+S.club.stadium:'Leave for the away game'+(lvl()<=2?' · flight':'')):'Car park',acts:[...(S.day===5&&!S.played?[['match','Depart',home()?'Home game':'Away game',false]]:[]),['ausbau:bus','Build','',false]]},
    gate:{title:S.club.stadium,sub:S.day===5&&home()&&!S.played?'Home game today':'Saturday is matchday',acts:[['match','Kick-off',home()?'Home game':'away only',!(S.day===5&&home()&&!S.played)]]},
    fanshop:{title:S.up.fanshop>2?'Megastore':S.up.fanshop>1?'Club shop':'Merch stall',sub:`Sales approx. ${fmt(merchWeek())} per week`,acts:[['kit','Kit','design',false],['fansheet','Fans','Actions',false],['ausbau:fanshop','Build','',false]]},
    fanclub:{title:S.up.fanclub>1?'Supporters Club':'The Golden Pint',sub:'The heart of the fans',acts:[['fansheet','Fan events','',false],['ausbau:fanclub','Build','',false]]},
    marketing:{title:'Marketing office',sub:`${S.camp.length} campaigns running`,acts:[['mkt','Campaigns','',false],['ausbau:marketing','Build','',false]]},
    presse:{title:S.up.presse>1?'Media centre':'Press cabin',sub:`Media image ${S.media}`,acts:[['presssheet','Press','Appointments',false],['ausbau:presse','Build','',false]]},
    slounge:{title:S.up.slounge>1?'Business Club':'Sponsor lounge',sub:`${fmt(weeklySponsor())} Sponsor money per week`,acts:[['sponsheet','Sponsors','Contracts',false],['ausbau:slounge','Build','',false]]},
    jugend:{title:'Youth pitch',sub:S.up.jugend?'Scout youngsters':'Still empty land',acts:S.up.jugend?[['scout','Scout','1 slot',!slotFree()]]:[['ausbau:jugend','Build','',false]]}}[k];
  return S2?Object.assign({main:S2.acts[0][0]},S2):null}
function showCtx(t){if(CTX&&CTX!==t&&CTX.kind&&CTX.release)CTX.release();CTX=t;if(t&&t.kind&&t.stopFor)t.stopFor();const c=ctxFor(t),el=$('#ctx');if(!c){el.classList.remove('on');return}
  el.innerHTML=`<div class="ctx-h">${c.por!==undefined?`<canvas data-por="${c.por}"></canvas>`:`<canvas></canvas>`}<div><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></div></div><div class="ctx-a">${c.acts.map(a=>`<button data-act="${a[0]}" ${a[3]?'disabled':''} class="${a[0]===c.main?'main':''}">${a[1]}<small>${a[2]}</small></button>`).join('')}</div>`;
  const cv=el.querySelector('canvas');if(c.por!==undefined){const p=String(c.por).startsWith('s:')?staffP(c.por.slice(2)):findP(c.por);if(p)putCanvas(cv,portrait(p,38,38))}else{const g=cv.getContext('2d');cv.width=76;cv.height=76;g.fillStyle=CC[0];g.fillRect(0,0,76,76);g.fillStyle=CC[1];g.font='800 40px "Barlow Condensed"';g.textAlign='center';g.textBaseline='middle';g.fillText(c.title[0],38,40)}
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function hideCtx(){if(CTX&&CTX.kind&&CTX.release)CTX.release();CTX=null;$('#ctx').classList.remove('on')}
const dayKey=()=>S.week*10+S.day;

// camera settings that put world point (x,z) at a given height on screen (frac from the top)
function sceneAt(x,z,o){o=o||{};const yaw=o.yaw!==undefined?o.yaw:CAM.yaw,el=o.el||.95,zoom=o.zoom||.55,span=105*zoom/Math.sin(el),off=(.5-(o.frac||.28))*span;
  return Object.assign({},o,{x:x+Math.sin(yaw)*off,z:z+Math.cos(yaw)*off,yaw,el,zoom})}
