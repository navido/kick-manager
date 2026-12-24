/* ===== Line-up v2: sprint to positions, labels stay under dialogs, position fit ===== */
const LU_RUN=9.2;
/* Position fit: 2 natural, 1 adjacent role, 0 wrong */
function posFit(pp,sp){if(pp===sp)return 2;if(pp==='GK'||sp==='GK')return 0;const o={DF:0,MF:1,ST:2};return Math.abs(o[pp]-o[sp])===1?1:0}
const FIT_CL=['bad','ok','good'],FIT_TX=['Wrong position','Can play there','Natural position'];
(function(){const st=document.createElement('style');st.textContent=`
#lslots .lslot .lnm{display:flex;align-items:center;gap:3px;max-width:96px}
#lslots .lslot{width:auto}
#lslots .lslot b{max-width:62px}
.lpos{flex:none;font:800 9.5px/1 Barlow;letter-spacing:.3px;padding:2px 4px;border-radius:4px;color:#0b0f0d}
.lpos.good{background:#21d07a}.lpos.ok{background:#ffc43a}.lpos.bad{background:#ff6b5e;color:#fff}
.lslot .dot.ok{box-shadow:0 0 0 2px #ffc43a,0 3px 10px rgba(0,0,0,.35)}.lslot .dot.bad{box-shadow:0 0 0 2px #ff6b5e,0 3px 10px rgba(0,0,0,.35)}
.bench .lfit{display:inline-block;margin-left:6px;font:800 10px/1 Barlow;padding:2px 5px;border-radius:4px;vertical-align:1px;color:#0b0f0d}
.bench .lfit.good{background:#21d07a}.bench .lfit.ok{background:#ffc43a}.bench .lfit.bad{background:#ff6b5e;color:#fff}
.lsfitk{display:flex;gap:10px;font:700 11.5px Barlow;color:var(--mut);margin:-2px 0 8px}.lsfitk i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}`;document.head.appendChild(st)})();

/* 1. Sprint: everyone runs to the spot, bench included */
{const _lp=lineupPlace;lineupPlace=function(){const r=_lp.apply(this,arguments);
  S.players.forEach(p=>{const e=T.pl[p.id];if(!e||!e.lineup)return;if(!e.luSpd)e.luSpd=e.speedSave||Math.min(e.speed,3.2);e.speed=LU_RUN});return r}}
{const _le=lineupEnd;lineupEnd=function(){S.players.forEach(p=>{const e=T.pl[p.id];if(!e)return;if(e.luSpd){e.speed=e.luSpd;e.luSpd=0}luPoseOff(e)});return _le.apply(this,arguments)}}
function luPoseOff(e){if(!e._run)return;e._run=false;const c=e.c;e.G.rotation.x=0;c.A1.rotation.z=c.A2.rotation.z=0;c.torso.position.y=1.28;e.G.position.y=0}
{const _up=Ent.prototype.update;Ent.prototype.update=function(dt,t){const mv=_up.call(this,dt,t);
  if(this.kind==='pl'&&this.lineup&&this.speed>5&&mv){const c=this.c,w=Math.sin(this.walk*1.75),k=Math.abs(w);
    if(!this._run){this._run=true;this.G.rotation.order='YXZ'}
    c.L.rotation.x=w*1.05;c.R.rotation.x=-w*1.05;c.A1.rotation.x=-w*1.1-.25;c.A2.rotation.x=w*1.1-.25;c.A1.rotation.z=-.12;c.A2.rotation.z=.12;
    c.torso.position.y=1.28+k*.05;this.G.position.y=k*.09;this.G.rotation.x=.2}
  else if(this._run&&(!mv||!this.lineup))luPoseOff(this);
  return mv}}

/* 2. Labels: never on top of the sheet, the header card or any other overlay */
const LU_OV={t:0,list:[]};
function luOverlays(){const now=performance.now();if(now-LU_OV.t<400)return LU_OV.list;LU_OV.t=now;const out=[],skip=new Set(['app','main','lslots','lshead','sheet','gl','joy','tags','toast']);
  const scan=par=>{if(!par)return;for(const el of par.children){if(skip.has(el.id)||el.tagName==='CANVAS'||el.tagName==='SCRIPT'||el.tagName==='STYLE')continue;const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05||cs.pointerEvents==='none'||(cs.position!=='fixed'&&cs.position!=='absolute'))continue;out.push(el)}};
  scan($('#app'));scan($('#main'));scan(document.body);LU_OV.list=out;return out}
function luVis(r){const x0=Math.max(0,r.left),y0=Math.max(0,r.top),x1=Math.min(innerWidth,r.right),y1=Math.min(innerHeight,r.bottom);return x1-x0>2&&y1-y0>2?{left:x0,top:y0,right:x1,bottom:y1,a:(x1-x0)*(y1-y0)}:null}
function luHideAll(el){el.querySelectorAll('.lslot').forEach(b=>{b.style.visibility='hidden';b.style.pointerEvents='none'})}
{const _lt=lslotsTick;lslotsTick=function(){_lt.apply(this,arguments);const el=$('#lslots');if(!el||!el.classList.contains('on'))return;
  /* another dialog replaced the line-up sheet */
  if(sheet.classList.contains('on')&&!card.querySelector('[data-kick]')){luHideAll(el);return}
  const vw=innerWidth,vh=innerHeight,rects=[];
  if(sheet.classList.contains('on'))rects.push(card.getBoundingClientRect());
  const hd=$('#lshead .lsm')||$('#lshead');if(hd&&$('#lshead').classList.contains('on'))rects.push(hd.getBoundingClientRect());
  ['#toast.on','#ctx.on'].forEach(s=>{const x=$(s);if(x)rects.push(x.getBoundingClientRect())});
  for(const o of luOverlays()){const r=luVis(o.getBoundingClientRect());if(!r)continue;if(r.a>vw*vh*.6){luHideAll(el);return}rects.push(r)}
  el.querySelectorAll('.lslot').forEach(b=>{luChip(b);const r=b.getBoundingClientRect(),m=4;
    const hit=rects.some(q=>r.right>q.left-m&&r.left<q.right+m&&r.bottom>q.top-m&&r.top<q.bottom+m);
    b.style.opacity='';b.style.visibility=hit?'hidden':'';b.style.pointerEvents=hit?'none':''})}}

/* 3. Position fit chip on each label */
function luChip(b){const i=+b.dataset.ls,id=S.lineup[i],p=findP(id),sp=SLOTPOS[i];if(!p||!sp)return;const key=id+sp;if(b.dataset.pf===key)return;b.dataset.pf=key;
  const f=posFit(p.pos,sp),nm=b.querySelector('b');if(!nm)return;let w=b.querySelector('.lnm');if(!w){w=document.createElement('span');w.className='lnm';nm.replaceWith(w);w.appendChild(nm)}
  let c=w.querySelector('.lpos');if(!c){c=document.createElement('i');w.appendChild(c)}c.className='lpos '+FIT_CL[f];c.textContent=sp;
  const d=b.querySelector('.dot');if(d){d.classList.remove('ok','bad');if(f<2)d.classList.add(FIT_CL[f])}
  b.title=`${p.name}: ${FIT_TX[f]} (${p.pos} at ${sp})`}

/* Fit in the bench picker + a short key */
{const _ls=lineupSheet;lineupSheet=function(){const r=_ls.apply(this,arguments);try{luSheetFit()}catch(e){}return r}}
function luSheetFit(){if(!sheet.classList.contains('on')||!card.querySelector('[data-kick]'))return;
  if(LSEL>=0){const sp=SLOTPOS[LSEL],bn=card.querySelector('.bench');if(!bn)return;
    const bs=[...bn.querySelectorAll('[data-lin]')];bs.forEach(b=>{const p=findP(+b.dataset.lin);if(!p)return;const f=posFit(p.pos,sp);b.dataset.pfit=f;const sm=b.querySelector('small');if(sm&&!sm.querySelector('.lfit'))sm.insertAdjacentHTML('beforeend',`<i class="lfit ${FIT_CL[f]}">${f===2?'Natural':f===1?'Can play':'Wrong spot'}</i>`)});
    bs.sort((a,b)=>(b.disabled?-1:0)-(a.disabled?-1:0)||b.dataset.pfit-a.dataset.pfit).forEach(b=>bn.appendChild(b));
    const cur=findP(S.lineup[LSEL]),sub=card.querySelector('p.sub');if(cur&&sub)sub.innerHTML=`Pick a player for ${sp}. Now: <b>${esc(cur.name.split(' ').pop())}</b> <i class="lfit ${FIT_CL[posFit(cur.pos,sp)]}" style="font-style:normal;font:800 10px/1 Barlow;padding:2px 5px;border-radius:4px;color:#0b0f0d;background:${['#ff6b5e','#ffc43a','#21d07a'][posFit(cur.pos,sp)]}">${cur.pos}</i>`}
  else{const sub=card.querySelector('p.sub');if(sub&&!card.querySelector('.lsfitk')){const n=luMisfits();sub.insertAdjacentHTML('afterend',`<div class="lsfitk"><span><i style="background:#21d07a"></i>Natural</span><span><i style="background:#ffc43a"></i>Can play</span><span><i style="background:#ff6b5e"></i>Wrong spot</span>${n.bad+n.ok?`<span style="margin-left:auto;color:${n.bad?'#ffb4a8':'#ffd77a'}">${n.bad+n.ok} off position</span>`:''}</div>`)}}}
function luMisfits(){const n={ok:0,bad:0};(S.lineup||[]).forEach((id,i)=>{const p=findP(id);if(!p)return;const f=posFit(p.pos,SLOTPOS[i]);if(f===1)n.ok++;if(f===0)n.bad++});return n}

/* Small match penalty for players out of position */
{const _l0=log0;log0=function(){const r=_l0.apply(this,arguments);try{if(M&&M.xi){let pen=0;const names=[];M.xi.forEach(s=>{const f=posFit(s.p.pos,SLOTPOS[s.sl]);if(f<2){pen+=f?.4:1.5;names.push(s.p.name.split(' ').pop())}});
  if(pen){M.os+=Math.min(4,pen);mlog(`${names.join(', ')} ${names.length>1?'play':'plays'} out of position.`)}}}catch(e){}return r}}
