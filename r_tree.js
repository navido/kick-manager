
/* Upgrade tree (honeycomb). Fullscreen dialog over the game with progressive blur. */
const TREE={
  train:{name:'Training',cols:5,root:'Training ground',ic:'star',nodes:[
    ['passwand',0,0,1],['passwand',1,0,2],['torwand',0,1,1],['torwand',1,1,2],['dummies',0,2,1],['dummies',1,2,2],
    ['gym',0,3,1],['gym',1,3,2],['gym',2,3,3],['gym',3,3,4,null,4],['gym',4,3,5,null,3],
    ['rasen',0,4,1],['flutlicht',0,4,2,['rasen0']],['rasen',1,4,3,['flutlicht0']],['rasen',2,4,4,['rasen1'],4],
    ['taktik',0,1,3,['passwand1','torwand1']],['video',0,1,4,['taktik0']],['smallpitch',0,0,3,['passwand1']],['smallpitch',1,0,4],['secret',0,2,4,['taktik0']],['icebath',0,2,3,['gym1']],['recov',0,4,5,['gym3','rasen2'],3]]},
  club:{name:'Club',cols:5,root:'Clubhouse',ic:'house',nodes:[
    ['clubhaus',0,0,1],['clubhaus',1,0,2],['clubhaus',2,0,3],['clubhaus',3,0,4,null,3],
    ['slounge',0,1,3,['clubhaus1']],['slounge',1,1,4,null,4],
    ['jugend',0,2,1],['lounge',0,3,1],['lounge',1,3,2],['lounge',2,3,3],['bus',0,4,1],['bus',1,4,2],
    ['akademie',0,2,2,['jugend0','lounge1']],['museum',0,1,2,['clubhaus1']],['padel',0,4,3,['lounge1']],['bball',0,4,4,['lounge2']]]},
  stad:{name:'Stadium',cols:5,root:'Stadium',ic:'star',nodes:[
    ['st_main',0,0,1],['st_main',1,0,2],['st_back',0,1,1],['st_back',1,1,2],['stadlights',0,2,1],['st_west',0,3,1],['st_wall',0,4,1],['st_wall',1,4,2,null,3],
    ['corners',0,2,2,['st_main0','st_back0']],['roof',0,2,3,['corners0','st_wall0'],3]]},
  fans:{name:'Fans',cols:6,root:'Supporters',ic:'star',nodes:[
    ['fanshop',0,0,1],['fanshop',1,0,2],['fanshop',2,0,3,null,4],['fanclub',0,1,1],['fanclub',1,1,2],
    ['tribuene',0,2,1],['tribuene',1,2,2],['marketing',0,3,1],['marketing',1,3,2],['marketing',2,3,3],
    ['presse',0,4,1],['presse',1,4,2],['banden',0,5,1],['banden',1,5,2],['banden',2,5,3,null,4],
    ['derby',0,1,3,['fanclub1','tribuene1']],['fanzone',0,2,3,['tribuene1']],['screen',0,5,4,['banden2']]]}};
const TIC={passwand:'ball',torwand:'ball',dummies:'ball',gym:'gym',rasen:'grass',flutlicht:'light',taktik:'star',recov:'star',clubhaus:'house',slounge:'house',jugend:'grass',lounge:'house',bus:'bus',akademie:'star',fanshop:'shop',fanclub:'house',tribuene:'star',marketing:'house',presse:'house',banden:'star',derby:'star',icebath:'gym',video:'star',museum:'house',fanzone:'shop',screen:'light',st_main:'house',st_back:'house',st_west:'house',st_wall:'star',stadlights:'light',corners:'house',roof:'star',smallpitch:'grass',padel:'ball',bball:'ball',secret:'grass'};
const TSVG={ball:'<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/>',gym:'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',pool:'<path d="M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2.5-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2.5-1.5 4.5-1.5S19 19 21 19M8 12V5h3M16 12V5"/>',
  grass:'<path d="M4 20c1-5 2-8 3-10M9 20c0-5 1-9 3-13M15 20c0-4 1-7 3-9M20 20c0-3-1-5-2-6"/>',light:'<path d="M12 21V10M7 4h10l-1.5 6h-7zM4 8l2 1M20 8l-2 1"/>',house:'<path d="M4 11l8-6 8 6v9H4zM10 20v-5h4v5"/>',
  bus:'<path d="M4 5h16v11H4zM4 11h16M7 19v-3M17 19v-3"/>',shop:'<path d="M8 4l-4 3 2 3 2-1v11h8V9l2 1 2-3-4-3c-1 2-2 2-4 2s-3 0-4-2z"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'};
const svgIc=(k,s)=>`<svg width="${s||20}" height="${s||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TSVG[k]}</svg>`;
let TV={tab:'train',sel:null};
function treeNodes(tab){const T0=TREE[tab];const out=[{id:'root',root:1,n:T0.root,c:(T0.cols-1)/2,r:0,par:[],ic:T0.ic,cat:'c'}];
  T0.nodes.forEach(([key,lv,c,r,par,gate])=>{const u=UP[key];out.push({id:key+lv,key,lv,c,r,gate,cat:u.cat,n:u.lv[lv][0],desc:u.lv[lv][1],
    par:par||[lv?key+(lv-1):'root'],ic:key==='gym'&&lv>=3?'pool':TIC[key]})});return out}
function treeState(list){const by={};list.forEach(n=>by[n.id]=n);const own=n=>n.root||(S.up[n.key]||0)>n.lv;
  const st=n=>own(n)?'own':n.par.every(p=>own(by[p]))&&(n.root||(S.up[n.key]||0)===n.lv)?'avail':n.par.some(p=>own(by[p])||st(by[p])==='avail')?'dim':'hid';
  list.forEach(n=>n.s=st(n));return by}
function ausbau(focus){openTree(focus)}
function openTree(focus){if(focus&&UP[focus]){for(const t in TREE){const l=treeNodes(t);const hit=l.find(n=>n.key===focus&&n.lv===(S.up[focus]||0))||l.find(n=>n.key===focus);if(hit){TV.tab=t;TV.sel=hit.id;break}}}
  hideCtx();PAUSE=true;if(!TREECAM){TREECAM={yaw:CAM.yaw,el:CAM.el||.6155,zoom:CAM.zoom};camTween(sceneAt(-6,2,{el:1.0,zoom:1.15,frac:.32}),1100)}let el=$('#tree');if(!el){el=document.createElement('div');el.id='tree';$('#app').appendChild(el)}
  el.innerHTML=`<div class="tblur b1"></div><div class="tblur b2"></div><div class="tblur b3"></div><div class="tblur b4"></div><div class="ttint"></div><div class="tcol" id="tcol"></div>`;
  el.classList.add('on');renderTree()}
let TREECAM=null;
function closeTree(building){const el=$('#tree');if(!el)return;el.classList.remove('on');PAUSE=false;save();const p=TREECAM;TREECAM=null;if(!p)return;if(building){CAM.tok=(CAM.tok||0)+1;camTween({el:p.el},700)}else{CAM.focus=null;camTween({el:p.el,zoom:p.zoom,yaw:p.yaw},800)}}
function renderTree(){const col=$('#tcol');if(!col)return;const tab=TV.tab,T0=TREE[tab],list=treeNodes(tab),by=treeState(list);
  const vis=list.filter(n=>n.s!=='hid');let sel=by[TV.sel];if(!sel||sel.s==='hid')sel=vis.find(n=>n.s==='avail')||vis[0];TV.sel=sel.id;
  const W=Math.min(col.clientWidth||innerWidth,560)-8,cw=W/T0.cols,hw=Math.min(cw*.96,84),hh=hw/1.12,SP=hh+6;
  const X=n=>4+cw*(n.c+.5),Y=n=>14+hh/2+n.r*SP;const H=Math.max(...vis.map(Y))+hh/2+20;
  const lines=[];vis.forEach(n=>n.par.forEach(p=>{const q=by[p];if(q.s==='hid')return;const c=CAT[n.cat].c;lines.push(`<line x1="${X(q)}" y1="${Y(q)}" x2="${X(n)}" y2="${Y(n)}" stroke="${n.s==='own'?c:n.s==='avail'?c+'aa':'rgba(255,255,255,.3)'}" stroke-width="5" stroke-linecap="round" ${n.s==='dim'?'stroke-dasharray="4 7"':''}/>`)}));
  const hexes=vis.map(n=>{const c=CAT[n.cat].c,s=n.s,isSel=n===sel,locked=n.gate&&lvl()>n.gate&&s!=='own';
    const hi=mixC(c,'#ffffff',.45),lo=mixC(c,'#000000',.35);
    const ring=isSel?'#ffffff':s==='own'?`linear-gradient(160deg,${mixC(c,'#ffffff',.7)},${lo})`:s==='dim'?'rgba(255,255,255,.18)':c;
    const fill=s==='own'?`linear-gradient(165deg,${hi} 0%,${c} 48%,${lo} 100%)`:s==='avail'?`linear-gradient(170deg,rgba(255,255,255,.08),rgba(9,12,30,.9) 55%)`:'rgba(255,255,255,.06)';
    const ink=s==='own'?'#ffffff':s==='avail'?c:'rgba(255,255,255,.45)';
    return `<div class="thex ${s}${isSel?' sel':''}" style="left:${X(n)}px;top:${Y(n)}px;width:${hw}px;height:${hh}px;--hc:${c}">${s==='avail'&&!locked?`<i class="tglow" style="background:${c}"></i>`:''}<button data-tnode="${n.id}" aria-label="${s==='dim'?'Unknown upgrade':esc(n.n)}" style="background:${ring}"><span style="background:${fill};color:${ink}">${s==='dim'?'<b>?</b>':svgIc(n.ic,hw>66?21:18)+`<em>${esc(n.root?n.n:n.n.length>16?n.n.split(' ').filter(w=>!/^(with|and|the|of|a)$/i.test(w)).slice(0,2).join(' '):n.n)}</em>`}</span></button>${s==='own'&&!n.root?'<i class="tcheck">✓</i>':''}${locked?`<i class="tlock">${svgIc('lock',10)}</i>`:''}</div>`}).join('');
  // detail
  const kids=list.filter(k=>k.par.includes(sel.id)),u=sel.key&&UP[sel.key],cost=u&&sel.s==='avail'?u.cost(sel.lv):null,locked=sel.gate&&lvl()>sel.gate&&sel.s!=='own';
  const afford=cost&&canPay(cost),can=sel.s==='avail'&&!locked&&afford;
  const parT=sel.par.map(p=>by[p].s==='dim'||by[p].s==='hid'?'???':by[p].n).join(' and ');
  const btn=sel.s==='own'?'Built':sel.s==='dim'?'Hidden':locked?`Needs ${LVLN[sel.gate]}`:!afford?'Not enough yet':'Build';
  const c=CAT[sel.cat].c;
  col.innerHTML=`<div class="thead"><button class="tx" data-tclose="1" aria-label="Close">${'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button><h2>Evolve your club</h2><span class="tpill">${fmt(S.money)}</span></div>
  <div class="tpts">${CK.map(k=>`<span class="tpill"><i style="background:${CAT[k].c}"></i>${Math.floor(S.pts[k])}</span>`).join('')}</div>
  <div class="ttabs">${Object.keys(TREE).map(k=>`<button data-ttab="${k}" class="${k===tab?'on':''}">${TREE[k].name}</button>`).join('')}</div>
  <div class="tscroll"><div class="tarea" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" style="position:absolute;inset:0">${lines.join('')}</svg>${hexes}</div></div>
  <div class="tcard"><div class="tcat"><i style="background:${c}"></i><b style="color:${c}">${sel.root?'START':CAT[sel.cat].n.toUpperCase()}</b><span>${sel.s==='own'?'Built':sel.s==='avail'?(locked?'Locked':'Ready'):'Not discovered'}</span></div>
  <h3>${sel.s==='dim'?'Unknown upgrade':esc(sel.n)}</h3><p>${sel.root?'Where it all starts.':sel.s==='dim'?`Build ${esc(parT)} first to reveal it.`:esc(sel.desc)+(sel.par.length>1&&sel.s!=='own'?` Needs ${esc(parT)}.`:'')}</p>
  <div class="trow"><div class="tcost">${sel.s==='avail'&&cost?costTxt(cost):sel.s==='own'?'':'???'}<br><small>${kids.length?`Leads to ${kids.length} more`:'End of path'}</small></div><button class="tbuild" data-tbuild="${can?sel.key:''}" ${can?'':'disabled'}>${btn}</button></div></div>`}
function treeClick(d){if(d.tclose){closeTree();return true}if(d.ttab){TV.tab=d.ttab;TV.sel=null;renderTree();return true}if(d.tnode){TV.sel=d.tnode;renderTree();return true}
  if(d.tbuild!==undefined){if(!d.tbuild)return true;const k=d.tbuild;closeTree(true);buy(k);return true}return false}
TSVG.lock='<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
