/* ===== Matchday ===== */
const FORMS={'4-4-2':[[.05,.5],[.22,.14],[.2,.38],[.2,.62],[.22,.86],[.42,.16],[.4,.4],[.4,.6],[.42,.84],[.62,.36],[.62,.64]],
 '4-3-3':[[.05,.5],[.22,.14],[.2,.38],[.2,.62],[.22,.86],[.4,.28],[.38,.5],[.4,.72],[.62,.18],[.64,.5],[.62,.82]],
 '3-5-2':[[.05,.5],[.2,.25],[.18,.5],[.2,.75],[.42,.1],[.38,.32],[.36,.5],[.38,.68],[.42,.9],[.62,.36],[.62,.64]],
 '5-3-2':[[.05,.5],[.25,.1],[.2,.3],[.18,.5],[.2,.7],[.25,.9],[.4,.28],[.38,.5],[.4,.72],[.62,.36],[.62,.64]],
 '4-2-3-1':[[.05,.5],[.22,.14],[.2,.38],[.2,.62],[.22,.86],[.34,.38],[.34,.62],[.48,.18],[.5,.5],[.48,.82],[.64,.5]]};
const FORM_INFO={'4-4-2':'Solid and simple. Good for every team.','4-3-3':'Three up front. More chances, a bit thinner in midfield.','3-5-2':'Crowded midfield. Strong passing, open on the wings.','5-3-2':'Five at the back. Hard to break down, fewer chances.','4-2-3-1':'Two shields in midfield, one striker with three behind him.'};
const PRESS_INFO=['Low press: stay compact, save energy.','Normal press.','High press: win the ball early, but legs get tired faster.'];
let FORM=FORMS['4-4-2'],SLOTPOS=['GK','DF','DF','DF','DF','MF','MF','MF','MF','ST','ST'];
function formCounts(f){const p=f.split('-').map(Number);return {DF:p[0],MF:p.slice(1,-1).reduce((a,b)=>a+b,0),ST:p[p.length-1]}}
function applyForm(){const f=FORMS[S.form]?S.form:'4-4-2';FORM=FORMS[f];const c=formCounts(f);SLOTPOS=['GK',...Array(c.DF).fill('DF'),...Array(c.MF).fill('MF'),...Array(c.ST).fill('ST')]}
applyForm();
const MIX=[{k:.2,t:.14,d:.46,c:.2},{k:.28,t:.24,d:.26,c:.22},{k:.32,t:.34,d:.14,c:.2}];
const CMDS=[{k:'press',n:'Pressing'},{k:'build',n:'Build-up'},{k:'attack',n:'Attack'},{k:'park',n:'Park the bus'},{k:'focus',n:'Focus'}];
function autoLineup(){const av=S.players.filter(p=>!p.inj),used=new Set(),take=(pos,key,n)=>av.filter(p=>!used.has(p.id)).sort((a,b)=>(b.pos===pos)-(a.pos===pos)||b.a[key]-a.a[key]).slice(0,n).map(p=>{used.add(p.id);return p.id});
  const c=formCounts(FORMS[S.form]?S.form:'4-4-2');return [...take('GK','d',1),...take('DF','d',c.DF),...take('MF','k',c.MF),...take('ST','t',c.ST)]}
let LSEL=-1;
function preMatch(){if(!S.lineup||S.lineup.some(id=>{const p=findP(id);return !p||p.inj}))S.lineup=autoLineup();closeSheet().then(()=>lineupSheet())}
const TACSH=[{dx:-6,sp:.8},{dx:0,sp:1},{dx:7,sp:1.15}];
const LPOS=i=>{const [x,y]=FORM[i];if(i===0)return [-22+x*58,-2];const t=TACSH[S.tac??1]||TACSH[1],w=x/.62;return [-20+x*58+t.dx*w+[-2,0,3][S.press??1]*w,-2+(y-.5)*t.sp*41]};
function tacFx(kind){if(!T.sc)return;kind=kind||'tac';const col=kind==='form'?'#21d07a':kind==='press'?'#ffc43a':['#5fd0ff','#f3f5f4','#ff4b3e'][S.tac??1],dir=kind==='press'?[-1,0,1][S.press??1]:kind==='form'?0:[-1,0,1][S.tac??1],objs=[];
  (S.lineup||[]).forEach((id,i)=>{if(!i)return;const e=T.pl[id];if(!e)return;const [x,z]=LPOS(i);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.25,28),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.08,z);T.sc.add(ring);objs.push(ring);
    if(dir){const g=new THREE.Shape();g.moveTo(0,.55);g.lineTo(.5,0);g.lineTo(.18,0);g.lineTo(.18,-.6);g.lineTo(-.18,-.6);g.lineTo(-.18,0);g.lineTo(-.5,0);
      const ar=new THREE.Mesh(new THREE.ShapeGeometry(g),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}));ar.rotation.x=-Math.PI/2;ar.rotation.z=-dir*Math.PI/2;ar.position.set(e.x+dir*1.8,.1,e.z);T.sc.add(ar);objs.push(ar)}});
  const t0=performance.now(),step=()=>{const k=(performance.now()-t0)/1100;objs.forEach(o=>{o.material.opacity=Math.max(0,.95*(1-k));if(o.geometry.type==='RingGeometry')o.scale.setScalar(1+k*.8);else o.position.x+=dir*.06});
    if(k<1)requestAnimationFrame(step);else objs.forEach(o=>{T.sc.remove(o);o.geometry.dispose();o.material.dispose()})};requestAnimationFrame(step);
  toast(kind==='form'?`${S.form}: ${FORM_INFO[S.form]}`:kind==='press'?PRESS_INFO[S.press??1]:kind==='asst'?'Brennan takes over: '+(S.asstWhy||''):['Defensive: the team drops deeper and stays compact.','Balanced: the team holds its shape.','Attacking: the team pushes up and spreads wide.'][S.tac??1])}
function lineupPlace(){const bench=S.players.filter(p=>!S.lineup.includes(p.id));
  S.lineup.forEach((id,i)=>{const e=T.pl[id];if(!e)return;const [x,z]=LPOS(i);e.lineup=true;e.hold=false;e.drill=null;e.away=false;e.G.visible=true;if(Math.hypot(e.x-x,e.z-z)>34)e.G.position.set(x+(R()-.5)*6,0,21);if(Math.hypot(e.x-x,e.z-z)>.4)e.go(x,z);e.speed=Math.max(e.speed,7)});
  bench.forEach((p,k)=>{const e=T.pl[p.id];if(!e)return;e.lineup=true;e.hold=false;e.drill=null;if(Math.hypot(e.x+16-k*2.4,e.z-20.5)>34)e.G.position.set(-16+k*2.4,0,24);e.go(-16+k*2.4,20.5)})}
function lineupEnd(){$('#lslots').classList.remove('on');$('#lshead').classList.remove('on');LSEL=-1;S.players.forEach(p=>{const e=T.pl[p.id];if(e){e.lineup=false;e.speed=Math.min(e.speed,3.2)}})}
function lslotsTick(){const el=$('#lslots');if(!el||!el.classList.contains('on'))return;el.querySelectorAll('.lslot').forEach(b=>{const i=+b.dataset.ls,e=T.pl[S.lineup[i]];const [x,z]=e?[e.x,e.z]:LPOS(i);const [sx,sy]=toScreen(x,2.35,z),r=$('#app').getBoundingClientRect();b.style.left=(sx-r.left)+'px';b.style.top=(sy-r.top)+'px';const top=sheet.classList.contains('on')?card.getBoundingClientRect().top:1e9;b.style.opacity=sy>top-6?0:'';b.style.pointerEvents=sy>top-6?'none':''})}
const lsHash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)>>>0;
const lsSg=d=>(d>=0?'+':'−')+Math.abs(d).toFixed(1);
function lsClash(a,b){const p=x=>/^#[0-9a-f]{6}$/i.test(x)?[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)):null,A=p(a),B=p(b);return !!(A&&B)&&Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])<110}
function kitSvg(c1,c2,pat,sz){const P='M14 5L7 8L2 15L7 20L11 18V37H29V18L33 20L38 15L33 8L26 5Q20 10 14 5Z',id='kc'+(kitSvg.n=(kitSvg.n||0)+1);
  const pt=pat==='stripes'?[12,19,26].map(x=>`<rect x="${x}" width="3.5" height="40"/>`).join(''):pat==='hoops'?[13,21,29].map(y=>`<rect y="${y}" width="40" height="4"/>`).join(''):pat==='halves'?'<rect x="20" width="20" height="40"/>':pat==='sash'?'<path d="M11 8L15 5L32 34L28 37Z"/>':'<path d="M2 15L7 8L9 7L5 17Z"/><path d="M38 15L33 8L31 7L35 17Z"/>';
  return `<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="40" height="40" fill="${c1}"/><g fill="${c2}">${pt}</g></g><path d="M14 5Q20 10 26 5" fill="none" stroke="${c2}" stroke-width="2.2"/><path d="${P}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".9"/></svg>`}
function bxDiff(){const best=autoLineup(),cur=S.lineup,xr=ids=>ids.reduce((a,id)=>a+ovr(findP(id)),0)/Math.max(1,ids.length),ins=best.filter(i=>!cur.includes(i)),outs=cur.filter(i=>!best.includes(i));return {ins,outs,d:Math.round((xr(best)-xr(cur))*10)/10,my:xr(cur)}}
function lsHead(nx){const h=home(),B=bxDiff(),oh=lsHash(nx.n),opat=['plain','stripes','hoops','halves','sash'][oh%5],oR=Math.round(nx.str*5+18);
  let oc=[nx.c1,nx.c2],mc=[S.kit.c1,S.kit.c2],oL='Home kit',mL='Home kit';
  if(h){if(lsClash(oc[0],mc[0])){oc=[nx.c2,nx.c1];oL='Away kit'}}else if(lsClash(mc[0],oc[0])){mc=[S.kit.c2,S.kit.c1];mL='Away kit'}
  return `<div class="lsm"><div class="lst"><span data-lscr="me"></span><div><b>${esc(CLUB)}</b><span class="lsk">${kitSvg(mc[0],mc[1],S.kit.pat,26)}<em>${B.my.toFixed(1)}</em>${B.ins.length?`<i class="${B.d<0?'dn':''}">${lsSg(B.d)}</i>`:''}</span><small>${mL}${B.ins.length?' · Best XI '+lsSg(B.d):''}</small></div></div>
  <div class="lsv"><small>${h?'Home':'Away'}</small><b>vs</b></div>
  <div class="lst r"><span data-lscr="opp"></span><div><b>${esc(nx.n)}</b><span class="lsk">${kitSvg(oc[0],oc[1],opat,26)}<em>${oR}</em></span><small>${oL} · strength</small></div></div></div>`}
function lsPaint(nx){const oh=lsHash(nx.n);$('#lshead').querySelectorAll('[data-lscr]').forEach(s=>{const me=s.dataset.lscr==='me',cv=document.createElement('canvas');cv.width=cv.height=80;drawCrest(cv.getContext('2d'),40,41,72,me?CC[0]:nx.c1,me?CC[1]:nx.c2,me?undefined:{sh:oh%8,em:(oh>>3)%12},me?CLUB:nx.n);s.replaceWith(cv)})}
function asstPick(nx){const xi=autoLineupFor('4-4-2'),my=xi.reduce((a,id)=>a+ovr(findP(id)),0)/xi.length,ours=(my-18)/4+(home()?.2:-.3),d=ours-nx.str,derby=typeof S.rivals==='object'&&S.rivals&&S.rivals.name===nx.n;
  let p=d>1?['4-3-3',2,2,'We are clearly better. Go for it: three up front and press high.']:d>.3?['4-2-3-1',2,1,'We have the edge. Attack, but keep two in front of the defence.']:d>-.3?['4-4-2',1,1,'An even game. Stay solid and balanced.']:d>-1?['4-2-3-1',0,1,'They are a bit stronger. Sit a little deeper and stay compact.']:['5-3-2',0,0,'They are much stronger. Five at the back, save energy, hit on the break.'];
  if(derby&&p[2]<2)p=[p[0],p[1],2,p[3]+' It is the derby, so we press high.'];return {form:p[0],tac:p[1],press:p[2],why:p[3]}}
function autoLineupFor(f){const k=S.form;S.form=f;const r=autoLineup();S.form=k;return r}
function asstApply(nx){const a=asstPick(nx);S.form=a.form;S.tac=a.tac;S.press=a.press;applyForm();S.lineup=autoLineup();S.asstWhy=a.why}
function lsTactics(nx){const on=!!S.assist,dis=on?'aria-disabled="true"':'',seg=(arr,key,cur)=>`<div style="display:grid;grid-template-columns:repeat(${arr.length},1fr);gap:4px;padding:3px;border-radius:12px;background:rgba(255,255,255,.06);${on?'opacity:.55':''}">${arr.map((n,i)=>`<button data-${key}="${key==='lform'?n:i}" ${dis} style="height:30px;border:0;border-radius:9px;white-space:nowrap;padding:0 2px;font:700 ${key==='lform'?11.5:12.5}px Barlow;background:${(key==='lform'?n===cur:i===cur)?'#f3f5f4':'transparent'};color:${(key==='lform'?n===cur:i===cur)?'#0b0d0c':'#c4cac7'}">${n}</button>`).join('')}</div>`;
  const row=(t,h)=>`<div style="display:grid;grid-template-columns:64px 1fr;align-items:center;gap:6px;margin-top:6px"><span style="font:700 10.5px Barlow;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)">${t}</span>${h}</div>`;
  return `<button data-lassist="1" style="display:flex;align-items:center;gap:10px;width:100%;padding:7px 10px;border:1px solid ${on?'rgba(33,208,122,.5)':'rgba(255,255,255,.1)'};border-radius:14px;background:${on?'rgba(33,208,122,.1)':'rgba(255,255,255,.04)'};color:#f3f5f4;text-align:left">${por('s:co',30,30)}<span style="flex:1;min-width:0"><b style="display:block;font:800 15px Barlow">Assistant coach picks</b><small style="display:block;font:600 12px/1.3 Barlow;color:#aab1ac">${on?esc(S.asstWhy||'Brennan sets formation, approach and pressing.'):'Off. You choose. Tap to let Brennan decide.'}</small></span><span style="flex:none;width:44px;height:26px;border-radius:13px;background:${on?'#21d07a':'rgba(255,255,255,.18)'};position:relative"><i style="position:absolute;top:3px;left:${on?21:3}px;width:20px;height:20px;border-radius:50%;background:#fff"></i></span></button>
  ${row('Formation',seg(Object.keys(FORMS),'lform',S.form||'4-4-2'))}
  ${row('Approach',seg(['Defend','Balance','Attack'],'ltac',S.tac??1))}
  ${row('Pressing',seg(['Low','Normal','High'],'lpress',S.press??1))}
  <p class="sub" style="margin:6px 0 0;font-size:12.5px;line-height:1.3">${esc(FORM_INFO[S.form||'4-4-2'])} ${esc(PRESS_INFO[S.press??1])}</p>`}
function lineupSheet(){if(S.assist)asstApply(opp());else applyForm();const nx=opp(),bench=S.players.filter(p=>!S.lineup.includes(p.id)),BX=bxDiff(),lnm=ids=>ids.map(id=>esc(findP(id).name.split(' ').pop())).join(', ');
  let sl=$('#lslots');if(!sl){sl=document.createElement('div');sl.id='lslots';$('#app').appendChild(sl);const h=document.createElement('div');h.id='lshead';$('#app').appendChild(h)}
  const show=()=>{sl.classList.add('on');$('#lshead').classList.add('on');lineupPlace();
    sl.innerHTML=S.lineup.map((id,i)=>{const p=findP(id);return `<button class="lslot ${LSEL===i?'sel':''}" data-ls="${i}"><span class="dot">${p.nr}</span><b>${esc(p.name.split(' ').pop())}</b></button>`}).join('');
    $('#lshead').innerHTML=lsHead(nx);lsPaint(nx);lslotsTick()};
  const html=`${LSEL>=0?`<p class="sub" style="margin:4px 0 8px">Pick a player for ${SLOTPOS[LSEL]}.</p>`:''}
  ${LSEL>=0?`<div class="bench">${bench.map(p=>`<button data-lin="${p.id}" ${p.inj?'disabled':''}>${por(p.id,32,32)}<span>${esc(p.name.split(' ').pop())} · ${ovr(p)}<small>${p.pos} · Fit ${Math.round(p.fit)}${p.inj?' · injured':''}</small></span></button>`).join('')}</div>`:''}
  ${LSEL>=0?'':lsTactics(nx)}
  <div class="l3f"><button class="btn ghost" data-close>Later</button><button class="btn ghost" data-autol="1">Best XI<small class="lsbx">${BX.ins.length?lsSg(BX.d):'Picked'}</small></button><button class="btn" data-kick="1">Kick-off</button></div>`;
  if(SCENE&&sheet.classList.contains('on')){openSheet(html,{onClose:SHEETCB});show();return}
  openSheet(html,{scene:{x:-7,z:-1,yaw:-Math.PI/2,el:1.2,zoom:.74,ms:1300,onEnd:lineupEnd},onClose:null});setTimeout(show,700)}
let M=null;
function startMatch(){closeSheet().then(()=>{const nx=opp();const xi=S.lineup.map((id,i)=>({p:findP(id),e:90+findP(id).fit/10,pts:{k:0,t:0,d:0,c:0,f:0},g:0,sl:i}));
  M={opp:nx,os:nx.str+(home()?-.2:.3)+(md()>9?.3:0)+[.1,0,-.15][S.press??1],xi,outs:[],min:0,h:0,a:0,ps:0,z:2,q:[],mom:[],gl:[],xg:[0,0],shots:[0,0],pa:[0,0],sh:{k:0,t:0,d:0,c:0,f:0},shown:{k:0,t:0,d:0,c:0,f:0},
    run:false,sp:2,ht:false,done:false,view:'tick',tac:S.tac,cmd:null,cmdEnd:0,cd:{},subs:0,dec:null,decN:0,decAt:[8+Math.floor(R()*28),36+Math.floor(R()*8),50+Math.floor(R()*18),70+Math.floor(R()*15)],
    flow:0,log:[],bx:.5,by:.5,tx:.5,ty:.5,pp:null,links:[],bub:[],r:rng(S.week*991+7),chem:clamp(.5+allPlayers().reduce((a,p)=>a+p.heart,0)/allPlayers().length/20,.4,1)};
  if(S.choreo&&home()){M.flow=.5;M.chem=Math.min(1,M.chem+.06);S.fans=clamp(S.fans+5,0,100);S.choreo=0;M.choreo=1}$('#match').classList.add('on');$('#hud').classList.add('hide');$('#dock').classList.add('hide');PAUSE=true;renderMatch();log0()})}
function log0(){mlog(`Kick-off! ${home()?CLUB+' vs '+M.opp.n:M.opp.n+' vs '+CLUB}.`,1);if(M.choreo)mlog('The fans unveil a huge tifo! Goosebumps.',1)}
function mlog(t,hot){M.log.unshift([M.min,t,hot]);if(M.log.length>60)M.log.pop()}
/* Engine */
const ZX=[.08,.3,.5,.72,.9];
const liveXi=()=>M.xi.map((s,i)=>[s,i]).filter(([s])=>!s.red);
function actor(z){const r=M.r,L=liveXi().filter(([s])=>s.p.pos!=='GK'||z===0),w=z<=1?{GK:.5,DF:3,MF:2,ST:.3}:z===2?{GK:0,DF:1,MF:3,ST:1}:z===3?{GK:0,DF:.4,MF:2.5,ST:2}:{GK:0,DF:.3,MF:1.5,ST:4};let t=L.reduce((a,[s])=>a+w[SLOTPOS[s.sl]],0)*r();for(const x of L){if((t-=w[SLOTPOS[x[0].sl]])<=0)return x}return L[L.length-1]}
const defLvl=()=>{const L=liveXi().filter(([s])=>SLOTPOS[s.sl]==='DF'||SLOTPOS[s.sl]==='MF');return L.reduce((a,[s])=>a+(s.p.a.d*.8+s.p.a.c*.2)*(.55+.45*s.e/100),0)/Math.max(1,L.length)};
function qb(side,z,y){const x=ZX[z]+(M.r()-.5)*.08;M.q.push([side?1-x:x,y===undefined?.15+M.r()*.7:y])}
const xgOf=(z,fin,def,head)=>Math.max(.02,Math.min(.7,(z===4?(head?.14:.18):.04)*(1+(fin-def)/25)*(.8+M.r()*.5)));
function award(i,k,v){if(!v)return;const s=M.xi[i];s.pts[k]+=v;M.sh[k]+=v;M.bub.push({i,k,v,t:performance.now()})}
function goal(side,name,xg,how){if(side===0){M.h++;M.gl.push({m:M.min,s:0,n:name});mfx(true);mlog(`GOAL! ${name} ${how} (xG ${xg.toFixed(2)})`,1)}else{M.a++;M.gl.push({m:M.min,s:1});mfx(false);mlog(`Goal for ${M.opp.n} (xG ${xg.toFixed(2)})`,2)}
  M.cel={side,until:performance.now()+2200};M.lastGoal=M.min;M.q.push([side?-.01:1.01,.5]);M.ps=1-side;M.z=2}
function myShot(s,i,z,how,bonus,fx){const p=s.p,head=how==='Header',fin=head?(p.a.t+p.a.d)/2:p.a.t*1.05;const xg=fx!==undefined?fx:Math.min(.75,xgOf(z,fin*(.6+.4*s.e/100),M.os,head)+(bonus||0));M.xg[0]+=xg;M.shots[0]++;award(i,'t',Math.round(xg*60)+1);
  if(M.r()<xg){s.g++;goal(0,p.name,xg,head?'heads it in':how==='Through ball'?'finishes the through ball':'scores')}else{M.q.push([.97,.3+M.r()*.4]);mlog(`${head?'Header':'Shot'} from ${p.name}, ${M.r()<.5?'saved':'wide'} (xG ${xg.toFixed(2)})`);M.ps=1;M.z=0}}
function oppShot(z){const tw=M.xi[0],gk=tw.p.a.d,xg=xgOf(z,M.os+(M.r()-.5)*3,(gk+defLvl())/2,M.r()<.25)*(1-.12*(S.up.dummies>=2?1:0));M.xg[1]+=xg;M.shots[1]++;
  if(M.r()<xg)goal(1,'',xg);else{M.q.push([.04,.4+M.r()*.2]);award(0,'d',4);mlog(`${M.opp.n} shoots, ${tw.p.name} saves (xG ${xg.toFixed(2)})`);M.ps=0;M.z=0}}
function turn(side,z,who){M.ps=1-side;let nz=Math.max(0,Math.min(3,4-z));if(nz===3&&M.r()<.6)nz=2;M.z=nz;if(who)award(who[1],'d',3)}
function act(){const r=M.r,side=M.ps,z=M.z,tac=[-.05,0,.06][M.tac],cm=M.cmd,red=M.xi.filter(x=>x.red).length;M.pa[side]++;
  if(side===0){const [s,i]=actor(z),A=s.p.a,ef=.6+.4*s.e/100;
    if(z>=3&&M.decN<4&&M.min>=M.decAt[M.decN]&&M.min!==45&&M.min<90&&!M.skipping){openDec(s,i,z);return 'dec'}
    if(z===4&&r()<.4){if(r()<.5){turn(0,z);qb(1,M.z)}else qb(0,3);return}
    if(z===4||(z===3&&r()<.07+(cm==='attack'?.06:0))){myShot(s,i,z,'Shot');return}
    const sk=(A.k*.75+A.c*.25)*ef,p=.5+(sk-M.os)/40+M.flow*.08+tac-z*.05-red*.04+(cm==='build'?.05:0)+(cm==='focus'?.02:0);
    if(r()<p){M.z=z+1;qb(0,M.z);award(i,'k',2+(M.r()<M.chem*.5?1:0));if(r()<.5){const j=actor(M.z)[1];M.links.push({i,j,t:performance.now()});if(r()<M.chem*.4)award(j,'c',1)}}
    else if(r()<.35){qb(0,z)}
    else{if(r()<(cm==='focus'?.2:.45))award(i,'f',1);turn(0,z);qb(1,M.z)}}
  else{if(z===4&&r()<.4){if(r()<.5){turn(1,z,actor(0))}else qb(1,3);return}
    if(z===4||(z===3&&r()<.07)){oppShot(z);return}
    const dl=defLvl(),p=.5+(M.os-dl)/40-M.flow*.08-tac*.6-z*.05+red*.05-(cm==='park'?.08:0)-(cm==='press'&&z<=2?.07:0);
    if(r()<p){M.z=z+1;qb(1,M.z)}else if(r()<.35){qb(1,z)}else{turn(1,z,actor(4-z));qb(0,M.z)}}}
function openDec(s,i,z){const A=s.p.a,ef=.6+.4*s.e/100,others=liveXi().filter(([x])=>x!==s&&x.p.pos!=='GK'),st=others.slice().sort((a,b)=>b[0].p.a.t-a[0].p.a.t)[0],hd=others.slice().sort((a,b)=>(b[0].p.a.t+b[0].p.a.d)-(a[0].p.a.t+a[0].p.a.d))[0];
  const opts=[{k:'shot',n:'Shot',d:z===4?'from inside the box':'from distance',p:1,x:z===4?xgOf(4,A.t*ef,M.os):.05+M.r()*.08},{k:'pass',n:'Through ball',d:'→ '+st[0].p.name.split(' ').pop(),p:clamp(.42+(A.k*ef-M.os)/18,.15,.8),x:Math.min(.5,xgOf(4,st[0].p.a.t,M.os)+.05)},{k:'cross',n:'Cross',d:'→ '+hd[0].p.name.split(' ').pop(),p:clamp(.5+(A.k*ef-M.os)/18,.2,.85),x:xgOf(4,(hd[0].p.a.t+hd[0].p.a.d)/2,M.os,true)+.06},{k:'hold',n:'Hold',d:'reset play',p:1,x:0}];
  if(S.up.passwand>=2)opts.splice(2,0,{k:'one2',n:'One-two',d:'with '+st[0].p.name.split(' ').pop(),p:clamp(.55+(A.k*ef-M.os)/16,.25,.9),x:Math.min(.65,xgOf(4,A.t,M.os)+.18)});
  if(S.up.torwand>=2)opts.splice(1,0,{k:'chip',n:'Chip',d:'over the keeper',p:clamp(.45+(A.t*ef-M.os)/16,.2,.8),x:.42});
  opts.forEach(o=>{if(o.k==='hold')return;o.bx=o.x*(.65+M.r()*.7);o.bp=o.p;o.x=o.bx});
  M.decN++;M.q.push([ZX[z],.5]);M.dec={s,i,z,st,hd,opts:opts.slice(0,4),until:performance.now()+15000,wasRun:M.run,nt:0};mlog(`Key moment: ${s.p.name} on the ball!`,1)}
function resolveDec(k){const D=M.dec;if(!D)return;const r=M.r,o=D.opts.find(x=>x.k===k)||D.opts.reduce((a,b)=>b.p*b.x>a.p*a.x?b:a);M.dec=null;
  if(o.k==='shot')myShot(D.s,D.i,D.z,'Shot',0,o.x);else if(o.k==='hold'){M.z=2;qb(0,2);award(D.i,'c',4);M.flow=Math.min(1,M.flow+.3);mlog(`${D.s.p.name} calms things down.`)}
  else{const [t,j]=o.k==='cross'?D.hd:o.k==='chip'?[D.s,D.i]:D.st;M.links.push({i:D.i,j,t:performance.now()});
    if(r()<o.p){qb(0,4,.5);award(D.i,'k',5);if(o.k==='chip'){M.xg[0]+=o.x;M.shots[0]++;award(D.i,'t',25);if(r()<o.x*1.4){D.s.g++;goal(0,D.s.p.name,o.x,'chips it in')}else{mlog('Chip just over!');M.ps=1;M.z=0}}else myShot(t,j,4,o.k==='cross'?'Header':'Through ball',0,o.x)}
    else{mlog(`${o.n} from ${D.s.p.name} does not come off.`);award(D.i,'f',2);turn(0,D.z);qb(1,M.z)}}
  if(D.wasRun&&!M.done&&!M.skipping)M.run=true;if(!M.skipping)renderMatch()}
function mstep(){const r=M.r;M.min++;M.myAvg=M.myAvg||0;
  M.xi.forEach(s=>{if(s.red)return;s.e=Math.max(5,s.e-(.55+(M.cmd==='press'?.5:0)+(M.tac===2?.12:0)+[-.1,0,.22][S.press??1])*(1.25-s.p.fit/400))});
  if(M.cmd&&M.min>=M.cmdEnd)M.cmd=null;
  if(r()<.3*M.chem){const L=liveXi();const a=L[Math.floor(r()*L.length)];award(a[1],'c',1+(r()<M.chem*.5?1:0))}
  if(r()<.012){const L=liveXi(),a=L[Math.floor(r()*L.length)];if(r()<.12&&!a[0].yel){a[0].yel=1;mlog(`Yellow card for ${a[0].p.name}.`)}else if(r()<.04&&a[0].yel){a[0].red=1;mlog(`Second yellow! ${a[0].p.name} is sent off.`,2)}}
  const my=M.sh.k+M.sh.c*.5+M.sh.d*.3;const dm=my-(M.lastMy||0);M.lastMy=my;M.myAvg=M.myAvg*.9+dm*.1;M.flow=clamp(M.flow*.5+(dm-M.myAvg)/8,-1,1);
  const n=2+(r()<.45?1:0);let zs=0,k=0;for(;k<n;k++){const res=act();zs+=M.ps===0?M.z/4:-M.z/4;if(res==='dec'){k++;break}}
  M.mom.push(clamp(zs/k*1.3+(M.lastGoal===M.min?(M.ps?1:-1):0),-1,1));
  if(M.dec){if(M.skipping)resolveDec();else{M.run=false;renderMatch();return}}
  if(M.min===45){M.run=false;M.ht=true;mlog('Half time.',1);if(!M.skipping)renderMatch()}
  if(M.min>=90){M.run=false;M.done=true;mlog('Full time!',1);finishMatch();if(!M.skipping)renderMatch()}}
/* Lotterie der Chancen während der Entscheidung */
function decTick(now){const D=M.dec;if(!D||now<D.nt)return;D.nt=now+550+Math.random()*250;
  D.opts.forEach(o=>{if(o.k==='hold')return;o.px=o.x;o.pp=o.p;
    if(o.k==='shot'&&!o.spike&&Math.random()<.045)o.spike=now+1300+Math.random()*900;
    if(o.spike&&now<o.spike)o.x=.55+Math.random()*.2;else{o.spike=0;o.x=clamp(o.bx*(.72+Math.random()*.6),.01,.8)}
    if(o.k!=='shot')o.p=clamp(o.bp*(.85+Math.random()*.3),.08,.95)});
  updDec()}
function decLabel(x){const pc=v=>Math.round(v*100)+' %',xg=v=>v.toFixed(2);return x.k==='hold'?'safe':x.k==='shot'?'xG '+xg(x.x):pc(x.p)+' · xG '+xg(x.x)}
function updDec(){const D=M.dec;if(!D)return;D.opts.forEach(o=>{const b=document.querySelector(`[data-dec="${o.k}"] span`);if(!b)return;b.textContent=decLabel(o);if(o.px===undefined)return;const ev=o.x*o.p,pv=o.px*(o.pp||o.p);b.className=o.spike?'spike':ev>pv+.005?'up':ev<pv-.005?'dn':'';
  const btn=b.parentElement;btn.classList.toggle('hot',!!o.spike)})}
/* Subs, Kommandos */
function doSub(oi,pid){const s=M.xi[oi],p=findP(pid);if(!s||!p||M.subs>=3)return;M.outs.push(s);M.xi[oi]={p,e:100,pts:{k:0,t:0,d:0,c:0,f:0},g:0,sl:s.sl};M.subs++;M.subUI=null;mlog(`Sub: ${p.name} for ${s.p.name}.`)}
function cmd(k){if((M.cd[k]||0)>M.min||M.done)return;M.cmd=k;M.cmdEnd=M.min+10;M.cd[k]=M.min+35;mlog(`Shout: ${CMDS.find(c=>c.k===k).n}!`);renderMatch()}
/* Ergebnis */
function rating(s){const all=[...M.xi,...M.outs],tot=x=>x.pts.k+x.pts.t+x.pts.d+x.pts.c-x.pts.f,avg=all.reduce((a,x)=>a+tot(x),0)/all.length;return Math.round(clamp(6.4+(tot(s)-avg)/18+.7*s.g-(s.red?1.5:0),3,10)*10)/10}
const rtCls=r=>r>=8?'r-top':r>=7?'r-good':r>=6?'r-mid':'r-low';
function finishMatch(){const o=M.opp,T0=S.teams[0],h=M.h,a=M.a;S.lossRun=h<a?(S.lossRun||0)+1:0;if(S.lossRun>=3&&!S.docuDone)S.docuOffer=1;T0.Sp++;o.Sp++;T0.G+=h;T0.A+=a;o.G+=a;o.A+=h;if(h>a){T0.P+=3;T0.F.push('S');o.F.push('N')}else if(h<a){o.P+=3;T0.F.push('N');o.F.push('S')}else{T0.P++;o.P++;T0.F.push('U');o.F.push('U')}
  const rest=S.teams.slice(1).filter(x=>x!==o);for(let j=0;j<rest.length;j+=2){const x=rest[j],y=rest[j+1];if(!y)break;const gx=aiG(x,y),gy=aiG(y,x);x.Sp++;y.Sp++;x.G+=gx;x.A+=gy;y.G+=gy;y.A+=gx;if(gx>gy){x.P+=3;x.F.push('S');y.F.push('N')}else if(gy>gx){y.P+=3;y.F.push('S');x.F.push('N')}else{x.P++;y.P++;x.F.push('U');y.F.push('U')}}
  const tot=CK.reduce((s,k)=>s+M.sh[k],0)||1,mixT=MIX[M.tac],fit=1-.5*CK.reduce((s,k)=>s+Math.abs(M.sh[k]/tot-mixT[k]),0);
  const note=Math.round(clamp(3.6+tot/110+fit*2.4+(h-a)*.45+(S.up.taktik?.3:0)+(S.up.video?.2:0)+(S.up.secret?.25:0)+(home()?((S.up.st_wall>=2?.3:0)+(S.up.roof?.2:0)):0),1,10)*10)/10,mult=.5+note/10;M.note=note;M.fit=fit;
  M.pay={};CK.forEach(k=>M.pay[k]=Math.max(0,Math.round((M.sh[k]*mult*(.8+fit*.4)-M.sh.f/4)*.6)));
  const all=[...M.xi,...M.outs];all.forEach(s=>{s.rt=rating(s);s.p.last=s.rt;const best=CK.slice().sort((x,y)=>s.pts[y]-s.pts[x])[0];xpGain(s.p,best,(s.pts.k+s.pts.t+s.pts.d+s.pts.c)/3);s.p.fit=clamp(s.p.fit-25,0,100);s.p.heart=clamp(s.p.heart+.3+(s.p.promise==='play'?2:0),0,10);if(s.p.promise==='play')s.p.promise=null});
  S.players.filter(p=>!all.some(s=>s.p===p)).forEach(p=>{p.heart=clamp(p.heart-.3-(p.promise==='play'?2:0),0,10);if(p.promise==='play'){p.promise=null;S.log.unshift(`${p.name} is angry: he was promised minutes.`)}});
  M.inc=home()?Math.round((typeof stadGate==='function'?stadGate()*ticketYield():30000+S.fans*600)+S.up.tribuene*2000):0;S.money+=M.inc;S.ticketsWeek=M.inc;const wb=S.spons.main&&S.spons.main.q==='win'&&h>a?Math.round(S.spons.main.w*.5):0;if(wb){S.money+=wb;S.log.unshift(`Win bonus from ${S.spons.main.n}: ${fmt(wb)}.`)}S.media=clamp(S.media+(h>a?2:h<a?-2:0),0,100);S.fans=clamp(S.fans+(h>a?4:h<a?-3:1)+Math.round((note-6)),0,100);S.moral=clamp(S.moral+(h>a?6:h<a?-5:1),0,100);
  M.rat=all.slice().sort((x,y)=>y.rt-x.rt);S.played=true;S.last=`${h>a?'Win':h<a?'Defeat':'Draw'} ${home()?`${h}:${a}`:`${a}:${h}`} vs ${o.n}`;S.log.unshift(S.last+` · match rating ${note.toFixed(1)}`);save()}
function leaveMatch(){$('#match').classList.remove('on');$('#hud').classList.remove('hide');$('#dock').classList.remove('hide');PAUSE=false;const pay=M.pay;hud();
  const r=$('#gl').getBoundingClientRect();CK.forEach((k,j)=>setTimeout(()=>gain(k,pay[k],r.left+r.width/2,r.top+r.height*.55),300+j*200));
  resetBus();placeForSlot(true);allPlayers().forEach(p=>{const e=T.pl[p.id];if(e)e.act=M.h>M.a?'cheer':null});setTimeout(()=>allPlayers().forEach(p=>{const e=T.pl[p.id];if(e)e.act=null}),4000);M=null;hud()}
/* FX */
function mfx(mine){if(M.skipping)return;const fx=$('#mfx');const cols=mine?[S.kit.c1,S.kit.c2,'#ffd23f','#5cf2a0']:['#8a93a6','#5d6577'];let h='';for(let i=0;i<(mine?70:14);i++){h+=`<i style="left:${Math.random()*100}%;background:${cols[i%cols.length]};--dx:${(Math.random()-.5)*160}px;--r:${Math.random()*720}deg;animation-duration:${.9+Math.random()*1.2}s"></i>`}
  fx.innerHTML=h;fx.dataset.t=mine?'GOAL!':'Conceded';fx.className='on';clearTimeout(mfx.t);mfx.t=setTimeout(()=>{fx.className='';fx.innerHTML=''},2100);const sc=$('#msc');if(sc){sc.classList.remove('pop');void sc.offsetWidth;sc.classList.add('pop')}if(navigator.vibrate&&mine)navigator.vibrate(60)}
