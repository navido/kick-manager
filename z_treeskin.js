
/* Themed upgrade boards: Training = coach whiteboard, Club = dynasty, Stadium = blueprint, Fans = tifo.
   Replaces renderTree(); treeClick, treeNodes and treeState stay as they are. */
(function(){const css=`
.ttint{background:linear-gradient(rgba(11,13,12,.15),rgba(11,13,12,.55) 16%,rgba(11,13,12,.86) 38%,rgba(11,13,12,.93))!important}
.tsk-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 14px 0}
.tsk-back{white-space:nowrap;height:40px;padding:0 14px 0 10px;border:0;border-radius:99px;background:rgba(0,0,0,.4);color:#f3f5f4;font:700 14px Barlow;backdrop-filter:blur(8px)}
.tsk-chips{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.tsk-chips span{padding:6px 8px;border-radius:99px;background:rgba(0,0,0,.4);font:700 12px Barlow}
.tsk-tabs{display:flex;gap:4px;margin:12px 12px 0;padding:4px;border-radius:16px;background:rgba(20,24,23,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.08)}
.tsk-tabs button{flex:1;height:40px;border:0;border-radius:12px;background:transparent;color:#c4cac7;font:700 13px Barlow}.tsk-tabs button.on{background:#f3f5f4;color:#0b0d0c}
.tsk-scroll{flex:1;min-height:0;overflow-y:auto;padding:12px 12px 8px;scrollbar-width:none}.tsk-scroll::-webkit-scrollbar{display:none}
.tsk-wrap{position:relative;margin:0 auto;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.55)}
.tsk-board{position:absolute;left:0;top:0;width:370px;height:520px;transform-origin:0 0}
.tsk-board button.tn{position:absolute;border:0;padding:0;background:transparent;cursor:pointer}
.tsk-card{margin:0 12px 14px;padding:14px 16px;border-radius:22px;background:rgba(26,31,32,.8);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1)}
.tsk-card .h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.tsk-card b.n{font:800 22px 'Barlow Condensed'}.tsk-card .h span{font-size:12px;color:#8e9792;text-align:right}
.tsk-card p{margin:3px 0 10px;font-size:14px;color:#c7cdca}.tsk-card .r{display:flex;gap:10px;align-items:center}.tsk-card .c{font:700 13px Barlow;color:#c7cdca;flex:1}.tsk-card .c small{display:block;font-weight:600;color:#8e9792}
.tsk-card .bb{height:46px;padding:0 24px;border:0;border-radius:14px;font:800 15px Barlow;white-space:nowrap}.tsk-card .bb:disabled{background:rgba(255,255,255,.1)!important;color:#8e9792!important}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
const TSK_ACC={train:['#d8342b','#fff'],club:['#c9a45c','#0e2b23'],stad:['#ffd54a','#13345e'],fans:['#ffe14d','#1b1b1b']};
const tskShort=n=>{if(n.length<=13)return n;const w=n.split(' ').filter(x=>!/^(with|and|the|of|a)$/i.test(x));let o=w[0];for(let i=1;i<w.length&&(o+' '+w[i]).length<=13;i++)o+=' '+w[i];return o};
const tskLock=n=>n.gate&&lvl()>n.gate&&n.s!=='own';
function tskFocus(list,key){const ns=list.filter(n=>n.key===key).sort((a,b)=>a.lv-b.lv);return ns.find(n=>n.s!=='own')||ns[ns.length-1]}
function tskCurve(ax,ay,bx,by,r0,r1,off){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,sx=ax+ux*r0,sy=ay+uy*r0,ex=bx-ux*r1,ey=by-uy*r1;return `M${sx.toFixed(0)} ${sy.toFixed(0)} Q${((sx+ex)/2-uy*off).toFixed(0)} ${((sy+ey)/2+ux*off).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`}

/* ---------- Training: coach whiteboard ---------- */
function tskTrain(list,by,sel){const cols=TREE.train.cols,X=n=>37+n.c*74,Y=n=>462-n.r*80,vis=list.filter(n=>n.s!=='hid');
  const MK={own:'#1f5fd1',avail:'#d8342b',dim:'#8a8f93'};let p='';
  vis.forEach(n=>n.par.forEach(pid=>{const q=by[pid];if(!q||q.s==='hid')return;const c=MK[n.s]||'#8a8f93',m=n.s==='own'?'b':n.s==='avail'?'r':'g';
    if(q.root)p+=`<path d="${tskCurve(185,448,X(n),Y(n),0,24,0)}" fill="none" stroke="#1f5fd1" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`;
    else p+=`<path d="${tskCurve(X(q),Y(q),X(n),Y(n),24,28,12)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"${n.s==='dim'?' stroke-dasharray="7 7"':''} marker-end="url(#wb${m})"/>`}));
  let el='';vis.filter(n=>!n.root).forEach(n=>{const x=X(n),y=Y(n),isSel=n===sel,lk=tskLock(n);
    let mark;if(n.s==='own')mark=`<span style="width:42px;height:42px;border-radius:50%;border:3px solid #1f5fd1;background:rgba(31,95,209,.12);color:#1f5fd1;display:grid;place-items:center;box-sizing:border-box;font:400 24px 'Permanent Marker',cursive">✓</span>`;
    else if(n.s==='avail')mark=`<span style="width:42px;height:42px;border-radius:50%;border:3px ${isSel?'solid':'dashed'} #d8342b;color:#d8342b;display:grid;place-items:center;box-sizing:border-box;font:400 22px 'Permanent Marker',cursive">${lk?'!':'O'}</span>`;
    else mark=`<span style="width:42px;height:42px;display:grid;place-items:center;color:#6c7175;font:400 32px 'Permanent Marker',cursive">X</span>`;
    const ring=isSel?`outline:2px solid ${n.s==='own'?'#1f5fd1':'#d8342b'};outline-offset:5px;border-radius:50%`:'';
    const col=n.s==='own'?'#1b2a4a':n.s==='avail'?'#b22a22':'#6c7175',lab=n.s==='dim'?'?':tskShort(n.n),below=n.c%2===0||n.r>4;
    el+=`<button class="tn" data-tnode="${n.id}" aria-label="${n.s==='dim'?'Unknown upgrade':esc(n.n)}" style="left:${x-21}px;top:${y-21}px;width:42px;height:42px;${ring}">${mark}</button>
    <span style="position:absolute;left:${x-50}px;top:${below?y+24:y-42}px;width:100px;text-align:center;font:700 15px/1 Caveat,cursive;color:${col};white-space:nowrap;pointer-events:none">${esc(lab)}</span>`});
  const mk=[['b','#1f5fd1'],['r','#d8342b'],['g','#8a8f93']].map(([m,c])=>`<marker id="wb${m}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L9 5L0 9" fill="none" stroke="${c}" stroke-width="2"/></marker>`).join('');
  return `<div style="position:absolute;inset:0;background:#f6f5f0;border:6px solid #c9ccce;border-radius:22px;box-sizing:border-box;box-shadow:inset 0 0 40px rgba(0,0,0,.08)"></div>
  <svg width="370" height="520" viewBox="0 0 370 520" style="position:absolute;inset:0" aria-hidden="true"><defs>${mk}</defs><g stroke="#b9cbbf" stroke-width="1.5" fill="none"><rect x="18" y="48" width="334" height="440" rx="2"/><line x1="18" y1="168" x2="352" y2="168"/><circle cx="185" cy="168" r="40"/><rect x="90" y="416" width="190" height="72"/><rect x="135" y="458" width="100" height="30"/></g>${p}</svg>
  <span style="position:absolute;left:20px;top:12px;font:400 22px/1 'Permanent Marker',cursive;color:#1b2a4a;transform:rotate(-1.5deg)">Training plan</span>
  <span style="position:absolute;right:20px;top:14px;font:700 14px Caveat,cursive;color:#5d6266">✓ built · <span style="color:#d8342b">O ready</span> · X locked</span>
  ${el}<button class="tn" data-tnode="root" style="left:135px;top:470px;width:100px;height:22px;font:700 16px Caveat,cursive;color:#1b2a4a">Training ground</button>`}

/* ---------- Club: modern dynasty ---------- */
function tskClub(list,by,sel){const G='#c9a45c',BG='#0e2b23',X=n=>66+n.c*64,Y=n=>58+n.r*102,vis=list.filter(n=>n.s!=='hid');let ln='';
  vis.forEach(n=>n.par.forEach(pid=>{const q=by[pid];if(!q||q.s==='hid')return;ln+=`<line x1="${X(q)}" y1="${Y(q)+23}" x2="${X(n)}" y2="${Y(n)-23}" stroke="${G}" stroke-opacity="${n.s==='dim'?.25:.75}" stroke-width="1"${n.s==='dim'?' stroke-dasharray="2 4"':''}/>`}));
  let el='';vis.forEach(n=>{const x=X(n),y=Y(n),isSel=n===sel;let c;
    if(n.root)c=`border:1.5px solid ${G};color:${G};font:700 15px 'Cormorant Garamond',serif`;
    else if(n.s==='own')c=`background:${G};color:${BG}`;else if(n.s==='avail')c=`border:1.5px solid ${G};color:${G}`;else c=`border:1px solid rgba(201,164,92,.25);color:rgba(201,164,92,.4)`;
    if(isSel)c+=`;box-shadow:0 0 0 5px ${BG},0 0 0 6px rgba(201,164,92,.75)`;
    const inner=n.root?'KM':n.s==='dim'?'?':svgIc(n.ic,20),lab=n.root?'':n.s==='dim'?'Unrevealed':tskShort(n.n),below=n.c%2===0;
    const sub=n.root?'':n.s==='own'?'BUILT':n.s==='avail'?(tskLock(n)?'LOCKED':'READY'):'';
    el+=`<button class="tn" data-tnode="${n.id}" aria-label="${n.root?'The club':n.s==='dim'?'Unknown upgrade':esc(n.n)}" style="left:${x-23}px;top:${y-23}px;width:46px;height:46px;border-radius:50%;box-sizing:border-box;display:grid;place-items:center;${c}">${inner}</button>`;
    if(lab)el+=`<span style="position:absolute;left:${x-45}px;top:${below?y+27:y-49}px;width:90px;text-align:center;pointer-events:none"><span style="display:block;font:600 13.5px/1 'Cormorant Garamond',serif;color:${n.s==='dim'?'rgba(242,234,216,.35)':'#f2ead8'};white-space:nowrap">${esc(lab)}</span><span style="display:block;margin-top:3px;font:700 9.5px Barlow;letter-spacing:.12em;color:${G}">${sub}</span></span>`});
  const rn=['I','II','III','IV','V'],maxR=Math.max(...vis.map(n=>n.r));let eras='';for(let r=1;r<=maxR;r++)eras+=`<span style="position:absolute;left:12px;top:${Y({r})-14}px;width:30px;text-align:center;font:600 24px/1 'Cormorant Garamond',serif;color:${G};opacity:.8">${rn[r-1]}</span>`;
  const cor=s=>`<span style="position:absolute;${s};width:20px;height:20px;border-color:${G};border-style:solid;opacity:.7"></span>`;
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0,#1a4537,${BG} 65%)"></div><div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(201,164,92,.035) 0 1px,transparent 1px 26px)"></div>
  ${cor('left:10px;top:10px;border-width:1.5px 0 0 1.5px')}${cor('right:10px;top:10px;border-width:1.5px 1.5px 0 0')}${cor('left:10px;bottom:10px;border-width:0 0 1.5px 1.5px')}${cor('right:10px;bottom:10px;border-width:0 1.5px 1.5px 0')}
  <span style="position:absolute;left:24px;top:22px;font:700 13px 'Cormorant Garamond',serif;letter-spacing:.3em;color:#f2ead8">THE DYNASTY</span>
  <svg width="370" height="520" viewBox="0 0 370 520" style="position:absolute;inset:0" aria-hidden="true">${ln}</svg>${eras}${el}`}

/* ---------- Stadium: blueprint ---------- */
const TSK_Z={st_back0:[[105,104,160,30]],st_back1:[[105,86,160,16]],st_main0:[[105,298,160,30]],st_main1:[[105,330,160,16]],st_west0:[[58,162,36,108]],st_wall0:[[276,156,26,120]],st_wall1:[[304,156,22,120]],
  corners0:[[58,104,36,46],[276,104,48,46],[58,282,36,46],[276,282,48,46]]};
function tskStad(list,by,sel){const Y='#ffd54a',W='rgba(255,255,255,.9)',selKey=sel&&sel.key;let z='',bt='';
  const sty=n=>!n||n.s==='hid'?null:n.s==='own'?`fill="url(#bph)" stroke="${W}" stroke-width="2"`:n===sel?`fill="rgba(255,213,74,.3)" stroke="${Y}" stroke-width="3"`:n.s==='avail'?`fill="rgba(255,213,74,.10)" stroke="${Y}" stroke-width="2" stroke-dasharray="6 4"`:`fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.5" stroke-dasharray="3 4"`;
  for(const id in TSK_Z){const n=by[id],s=sty(n);if(!s)continue;TSK_Z[id].forEach(([x,y,w,h])=>{z+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${s}/>`;bt+=`<button class="tn" data-tnode="${id}" aria-label="${n.s==='dim'?'Unknown upgrade':esc(n.n)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></button>`})}
  const lt=by.stadlights0;if(lt&&lt.s!=='hid'){const c=lt.s==='own'?'#fff':lt.s==='avail'?Y:'rgba(255,255,255,.4)';[[46,82],[324,82],[46,350],[324,350]].forEach(([x,y])=>{z+=`<circle cx="${x}" cy="${y}" r="6" fill="${lt.s==='own'?'#fff':'none'}" stroke="${c}" stroke-width="2"/>`;bt+=`<button class="tn" data-tnode="stadlights0" aria-label="Floodlights" style="left:${x-12}px;top:${y-12}px;width:24px;height:24px"></button>`})}
  const rf=by.roof0;const roofS=rf&&rf.s==='own'?`fill="rgba(255,255,255,.08)" stroke="#fff" stroke-width="2"`:rf&&rf.s==='avail'?`fill="none" stroke="${Y}" stroke-width="2" stroke-dasharray="10 6"`:`fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5" stroke-dasharray="10 6"`;
  const keys=[['st_main','Main stand'],['st_back','Back stand'],['st_west','West end'],['st_wall','East end'],['corners','Corner stands'],['stadlights','Floodlights'],['roof','Roof']];
  const leg=keys.map(([k,nm],i)=>{const ns=list.filter(n=>n.key===k),own=ns.filter(n=>n.s==='own').length,f=tskFocus(list,k);if(!f)return'';const m=ns.length;
    const stt=own===m?'built':f.s==='avail'?(tskLock(f)?'locked':'ready'):f.s==='dim'?'locked':'hidden';const isSel=sel&&sel.key===k;
    const col=isSel||stt==='ready'?Y:own?'#fff':'rgba(255,255,255,.55)';const lvl=m>1?` ${own}/${m}`:'';
    const gain=f.s==='hid'?'':(UP[k].lv[Math.min(own,m-1)][1]||'').replace(' seats','').replace(' standing places','').split(/, |\. /)[0];
    return `<button class="tn" data-tnode="${f.id}" style="position:relative;display:flex;gap:8px;align-items:baseline;width:100%;padding:1px 6px;border-radius:6px;${isSel?'background:rgba(255,213,74,.14);':''}font:400 11px/1.5 'Space Mono',monospace;color:${col};text-align:left"><b style="width:14px">${i+1}</b><span style="width:118px;white-space:nowrap">${nm}${lvl}</span><span style="width:62px;opacity:.85">${stt}</span><span style="flex:1;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85">${esc(gain)}</span></button>`}).join('');
  return `<div style="position:absolute;inset:0;background-color:#1c4f8c;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:18px 18px"></div>
  <div style="position:absolute;inset:8px;border:1.5px solid rgba(255,255,255,.6);border-radius:14px;pointer-events:none"></div>
  <span style="position:absolute;left:22px;top:20px;font:700 15px 'Space Mono',monospace;letter-spacing:.08em;color:#fff">STADIUM PLAN</span>
  <span style="position:absolute;right:18px;top:14px;padding:4px 8px;border:1.5px solid rgba(255,255,255,.7);font:400 10px/1.35 'Space Mono',monospace;color:#fff;text-align:right">${num(stadCap())} SEATS<br>MAX 54,500</span>
  <svg width="370" height="520" viewBox="0 0 370 520" style="position:absolute;inset:0" aria-hidden="true"><defs><pattern id="bph" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,.55)" stroke-width="2"/></pattern></defs>
  <rect x="36" y="72" width="298" height="288" rx="20" ${roofS}/><g stroke="${W}" stroke-width="1.5" fill="none"><rect x="105" y="162" width="160" height="108"/><line x1="185" y1="162" x2="185" y2="270"/><circle cx="185" cy="216" r="18"/></g>${z}</svg>
  ${bt}<button class="tn" data-tnode="roof0" aria-label="Roof" style="left:150px;top:62px;width:70px;height:20px;font:700 10px 'Space Mono',monospace;color:${rf&&rf.s==='avail'?Y:'rgba(255,255,255,.6)'}">ROOF</button>
  <div style="position:absolute;left:16px;right:16px;top:368px;display:flex;flex-direction:column;gap:1px">${leg}</div>`}

/* ---------- Fans: tifo reveal ---------- */
const TSK_TIFO=['fanshop','fanclub','tribuene','marketing','derby','presse','banden','fanzone','screen'];
function tskFans(list,by,sel){const COLS=20,ROWS=16,P=16,SZ=14,X0=19,cb=[[0,7],[7,13],[13,20]],rb=[[0,5],[5,11],[11,16]];
  const ins=(c,r)=>{const x=(c+.5)/COLS,y=(r+.5)/ROWS,w=y<.6?.34:.34*(1-(y-.6)/.36);return y>.08&&y<.97&&Math.abs(x-.5)<w};
  const edge=(c,r)=>ins(c,r)&&![[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>ins(c+a,r+b));
  const c1=S.club?.c1||'#c8312a',c2=S.club?.c2||'#f4f4f2';
  const base=(c,r)=>{const x=(c+.5)/COLS,y=(r+.5)/ROWS;if(!ins(c,r))return (c>>1)%2?c2:c1;if(edge(c,r))return '#ffd54a';if(Math.abs((x-.5)-(y-.5)*.6)<.06)return '#f4f4f2';return '#1d2a5a'};
  let rc='',ol='',nm='',bt='',leg='',raised=0,total=0;
  TSK_TIFO.forEach((k,i)=>{const si=Math.floor(i/3),sj=i%3,ns=list.filter(n=>n.key===k),m=ns.length,own=ns.filter(n=>n.s==='own').length,f=tskFocus(list,k);if(!f)return;raised+=own;total+=m;
    const isSel=sel&&sel.key===k&&sel.s!=='own'||sel===f,hid=f.s==='hid'&&!own,st=own===m?'done':f.s==='avail'?'avail':'lock';
    const [a,b]=cb[sj],[r0,r1]=rb[si],h=r1-r0,gx=sj*5,gy=si*5,lit=Math.round(h*own/m);
    for(let r=r0;r<r1;r++)for(let c=a;c<b;c++){const col=base(c,r);const fl=(r1-r)<=lit?col:hid?'#2a2e33':mixC(col,'#3a3a3a',st==='avail'?.58:.75);rc+=`<rect x="${X0+gx+c*P}" y="${gy+r*P}" width="${SZ}" height="${SZ}" rx="2" fill="${fl}"/>`}
    const x=X0+gx+a*P-2,y=gy+r0*P-2,w=(b-a)*P+2,hh=h*P+2;
    if(isSel)ol+=`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="none" stroke="#ffe14d" stroke-width="3"/>`;else if(st==='avail')ol+=`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="none" stroke="#ffe14d" stroke-width="2" stroke-dasharray="5 4"/>`;
    nm+=`<circle cx="${x+11}" cy="${y+11}" r="8.5" fill="${isSel||st==='avail'?'#ffe14d':'#0b0d0c'}" stroke="rgba(255,255,255,.5)"/><text x="${x+11}" y="${y+15}" text-anchor="middle" font-family="Barlow" font-size="11" font-weight="800" fill="${isSel||st==='avail'?'#1b1b1b':'#f4f4f2'}">${i+1}</text>`;
    bt+=`<button class="tn" data-tnode="${f.id}" aria-label="${hid?'Unknown upgrade':esc(UP[k].n)}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px"></button>`;
    const pips=ns.map((n,q)=>`<i style="width:7px;height:7px;border-radius:2px;background:${q<own?'#21d07a':q===own&&st==='avail'?'#ffe14d':'rgba(255,255,255,.15)'}"></i>`).join('');
    const col=isSel||st==='avail'?'#ffe14d':hid?'#7c8380':'#f3f5f4';
    leg+=`<button class="tn" data-tnode="${f.id}" style="position:relative;display:flex;flex-direction:column;gap:4px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05);border:${isSel?'1.5px solid #ffe14d':'1px solid rgba(255,255,255,.07)'};text-align:left"><span style="font:700 12px Barlow;color:${col};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%"><b style="opacity:.6">${i+1}</b> ${hid?'?':esc(UP[k].n)}</span><span style="display:flex;gap:3px">${pips}</span></button>`});
  const pct=total?Math.round(raised/total*100):0;
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% -10%,#44505e,#14181c 70%)"></div>
  <span style="position:absolute;left:20px;top:12px;font:400 30px/1 'Bebas Neue',sans-serif;letter-spacing:.04em;color:#f4f4f2">THE TIFO</span>
  <span style="position:absolute;right:18px;top:12px;text-align:right"><span style="display:block;font:400 28px/1 'Bebas Neue',sans-serif;color:#ffe14d">${pct}%</span><span style="font:600 11px Barlow;color:#aab1ac">${raised} of ${total} levels</span></span>
  <div style="position:absolute;left:0;top:56px;width:370px;height:290px;transform:perspective(620px) rotateX(20deg);transform-origin:50% 100%"><svg width="370" height="290" viewBox="0 0 370 290" aria-hidden="true" style="position:absolute;inset:0">${rc}${ol}${nm}</svg>${bt}</div>
  <div style="position:absolute;left:14px;right:14px;top:350px;height:6px;border-radius:3px;background:#6b7077"></div>
  <div style="position:absolute;left:14px;right:14px;top:366px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${leg}</div>`}

renderTree=function(){const col=$('#tcol');if(!col)return;const tab=TV.tab,list=treeNodes(tab),by=treeState(list);
  const vis=list.filter(n=>n.s!=='hid');let sel=by[TV.sel];if(!sel||sel.s==='hid')sel=vis.find(n=>n.s==='avail'&&!n.root)||vis.find(n=>!n.root)||vis[0];TV.sel=sel.id;
  const board=tab==='train'?tskTrain(list,by,sel):tab==='club'?tskClub(list,by,sel):tab==='stad'?tskStad(list,by,sel):tskFans(list,by,sel);
  const Wd=Math.min((col.clientWidth||innerWidth),560)-24,sc=Wd/370;
  const u=sel.key&&UP[sel.key],cost=u&&sel.s==='avail'?u.cost(sel.lv):null,lk=tskLock(sel),afford=cost&&canPay(cost),can=sel.s==='avail'&&!lk&&afford;
  const parT=sel.par.map(p=>by[p].s==='dim'||by[p].s==='hid'?'???':by[p].n).join(' and ');
  const btn=sel.s==='own'?'Built':sel.s==='dim'?'Hidden':lk?`Needs ${LVLN[sel.gate]}`:!afford?'Not enough yet':'Build';
  const [acc,ink]=TSK_ACC[tab],kids=list.filter(k=>k.par.includes(sel.id)).length;
  col.innerHTML=`<div class="tsk-head"><button class="tsk-back" data-tclose="1">‹ Grounds</button><div class="tsk-chips">${CK.map(k=>`<span style="color:${mixC(CAT[k].c,'#ffffff',.35)}">${stIc(k,12)}${Math.floor(S.pts[k])}</span>`).join('')}<span>${fmt(S.money)}</span></div></div>
  <div class="tsk-tabs">${Object.keys(TREE).map(k=>`<button data-ttab="${k}" class="${k===tab?'on':''}">${TREE[k].name}</button>`).join('')}</div>
  <div class="tsk-scroll"><div class="tsk-wrap" style="width:${Wd}px;height:${Math.round(520*sc)}px"><div class="tsk-board" style="transform:scale(${sc})">${board}</div></div></div>
  <div class="tsk-card"><div class="h"><b class="n">${sel.root?esc(TREE[tab].root):sel.s==='dim'?'Unknown upgrade':esc(sel.n)}</b><span>${sel.root?'Start':u?esc(u.n):''}</span></div>
  <p>${sel.root?'Where it all starts.':sel.s==='dim'?`Build ${esc(parT)} first to reveal it.`:esc(sel.desc)+(sel.par.length>1&&sel.s!=='own'?` Needs ${esc(parT)}.`:'')}</p>
  <div class="r"><div class="c">${sel.s==='avail'&&cost?costTxt(cost):sel.s==='own'?'Built':'???'}<small>${kids?`Leads to ${kids} more`:'End of path'}</small></div><button class="bb" style="background:${acc};color:${ink}" data-tbuild="${can?sel.key:''}" ${can?'':'disabled'}>${sel.root?'Start':btn}</button></div></div>`};
