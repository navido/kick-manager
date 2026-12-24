/* ===== Analyst: opponent scouting, smarter assistant, ghost line-up ===== */
const AN_TAC=['defensive','balanced','attacking'],AN_PRS=['low press','normal press','high press'];
const AN_CTR={'4-3-3':['3-5-2','Five in midfield beat their three.'],'4-4-2':['4-2-3-1','Our number 10 finds space between their lines.'],
  '3-5-2':['4-3-3','Our wingers run behind their wing-backs.'],'5-3-2':['4-2-3-1','Four attackers to break their wall.'],'4-2-3-1':['4-4-2','Two strikers keep their two holders busy.']};
function anOn(){return typeof bkStars==='function'&&bkStars('an')>0}
function anName(){const x=S.bk&&S.bk.st&&S.bk.st.an;return x&&x.n?String(x.n).split(' ')[0]:'The analyst'}
// Each opponent gets a fixed likely formation and style from its name and strength.
function anOpp(nx){const ts=S.teams.slice(1),avg=ts.reduce((a,t)=>a+(t.str||0),0)/Math.max(1,ts.length),rel=(nx.str||avg)-avg,h=lsHash(nx.n+'#an');
  if(rel>.35)return {form:['4-3-3','4-2-3-1','4-3-3'][h%3],tac:2,press:rel>.6?2:[1,2][(h>>>3)%2]};
  if(rel<-.35)return {form:['5-3-2','5-3-2','4-4-2'][h%3],tac:0,press:0};
  return {form:['4-4-2','4-2-3-1','3-5-2','4-4-2'][h%4],tac:1,press:[1,1,2,0][(h>>>3)%4]}}
function anOurEdge(nx){const xi=autoLineupFor('4-4-2'),my=xi.reduce((a,id)=>a+ovr(findP(id)),0)/Math.max(1,xi.length);return (my-18)/4+(home()?.2:-.3)-nx.str}
// Counter plan, using the scouting report.
function anCounter(nx,o){o=o||anOpp(nx);const d=anOurEdge(nx);
  if(d<-1&&o.tac===2)return {form:'5-3-2',tac:0,press:0,why:'They attack and are much stronger. Five at the back, hit the space they leave.'};
  const c=AN_CTR[o.form]||['4-4-2','Stay solid.'];
  const tac=o.tac===2?(d>.3?1:0):o.tac===0?(d<-1?1:2):(d>.3?2:d<-.3?0:1);
  const press=o.press===2?(d>0?1:0):o.tac===0?(d<-1?1:2):(d>.5?2:1);
  return {form:c[0],tac,press,why:c[1]}}
function anDesc(o){return `${o.form} · ${AN_TAC[o.tac]} · ${AN_PRS[o.press]}`}

/* Assistant pick: with an analyst he counters their real plan. */
{const _ap=asstPick;asstPick=function(nx){const r=_ap.apply(this,arguments);if(!anOn()||!nx)return r;
  const o=anOpp(nx),c=anCounter(nx,o),derby=typeof S.rivals==='object'&&S.rivals&&S.rivals.name===nx.n;
  const out={form:c.form,tac:c.tac,press:c.press,why:`${anName()}'s report: they play ${o.form}. ${c.why}`};
  if(derby&&out.press<2){out.press=2;out.why+=' Derby, so we press high.'}return out}}

/* Report card in the tactics block. */
{const _lt=lsTactics;lsTactics=function(nx){const r=_lt.apply(this,arguments);let card;
  if(!anOn())card=`<p class="sub" style="margin:6px 0 0;font:600 12px/1.3 Barlow;color:#8f9792"><span style="display:inline-block;width:16px;height:16px;margin-right:5px;border-radius:50%;background:rgba(197,139,255,.18);color:#c58bff;font:800 10px/16px Barlow;text-align:center;vertical-align:-3px">?</span>Hire an analyst to see their likely line-up.</p>`;
  else{const o=anOpp(nx),c=anCounter(nx,o),ok=(S.form||'4-4-2')===c.form,tip=S.assist?'':`<br><span style="color:${ok?'var(--ok)':'#c9b8ff'}">${ok?'✓ Your '+c.form+' counters them.':'Try '+c.form+'. '+esc(c.why)}</span>`;
    card=`<div class="anrep" style="display:flex;gap:7px;align-items:flex-start;margin-top:6px;padding:5px 9px;border-radius:12px;background:rgba(197,139,255,.1);border:1px solid rgba(197,139,255,.32);text-align:left">
    <span style="flex:none;width:16px;height:16px;margin-top:1px;border-radius:50%;background:#c58bff;color:#1a1024;font:800 10px/16px Barlow;text-align:center">A</span>
    <span style="flex:1;min-width:0;font:600 12px/1.3 Barlow;color:#d9dedb"><b style="color:#fff">${esc(anName())}:</b> ${esc(nx.n)} likely ${esc(anDesc(o))}.${tip}</span></div>`}
  const k=r.indexOf('</button>');return k<0?r+card:r.slice(0,k+9)+card+r.slice(k+9)}}

/* The matchup is real: a counter formation makes the opponent a bit weaker. */
{const _l=log0;log0=function(){const r=_l.apply(this,arguments);try{if(M&&!M.anDone){M.anDone=1;const o=anOpp(M.opp),c=anCounter(M.opp,o);
  if(S.form===c.form){M.os-=.15;mlog(`Our ${S.form} is a good answer to their ${o.form}.`)}}}catch(e){}anHide();return r}}

/* Ghost markers: the opponent's likely line-up on the pitch. */
const AN3={g:null,key:'',tex:{}};
function anCols(nx){let oc=[nx.c1,nx.c2];if(home()&&S.kit&&lsClash(oc[0],S.kit.c1))oc=[nx.c2,nx.c1];return oc}
function anTex(role,c1,c2){const k=role+c1+c2;if(AN3.tex[k])return AN3.tex[k];const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d');
  g.beginPath();g.arc(48,48,38,0,Math.PI*2);g.fillStyle=c1;g.fill();g.lineWidth=7;g.strokeStyle=c2;g.stroke();g.beginPath();g.arc(48,48,43,0,Math.PI*2);g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();
  g.fillStyle=c2;g.font='800 30px Barlow, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(role,48,50);
  const t=new THREE.CanvasTexture(cv);AN3.tex[k]=t;return t}
function anPos(o){const F=FORMS[o.form]||FORMS['4-4-2'],t=TACSH[o.tac]||TACSH[1],c=formCounts(o.form),roles=['GK',...Array(c.DF).fill('DF'),...Array(c.MF).fill('MF'),...Array(c.ST).fill('ST')],K=.62;
  return F.map(([fx,fy],i)=>{const w=fx/.62,xr=i?-20+fx*58+t.dx*w+[-2,0,3][o.press]*w:-20+fx*58,zr=i?-2+(fy-.5)*t.sp*41:-2;
    return {x:8+((16-xr)-8)*K,z:-4-zr,role:roles[i]}})}
function anBuild(nx){const o=anOpp(nx),[c1,c2]=anCols(nx),key=nx.n+o.form+o.tac+o.press+c1+c2;if(AN3.g&&AN3.key===key)return AN3.g;anClear();
  const g=new THREE.Group();g.name='anGhost';
  const dg=new THREE.CircleGeometry(1.05,24),rg=new THREE.RingGeometry(1.05,1.3,28);
  anPos(o).forEach(p=>{const m=new THREE.Group();m.position.set(p.x,0,p.z);
    const d=new THREE.Mesh(dg,new THREE.MeshBasicMaterial({color:c1,transparent:true,opacity:.5,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.09;m.add(d);
    const ri=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:c2,transparent:true,opacity:.95,depthWrite:false}));ri.rotation.x=-Math.PI/2;ri.position.y=.1;m.add(ri);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:anTex(p.role,c1,c2),transparent:true,depthWrite:false}));sp.scale.set(2.5,2.5,1);sp.position.y=1.5;m.add(sp);
    m.userData.sy=0;g.add(m)});
  g.visible=false;T.sc.add(g);AN3.g=g;AN3.key=key;return g}
function anClear(){if(!AN3.g)return;T.sc.remove(AN3.g);AN3.g.traverse(o=>{if(o.material)o.material.dispose()});AN3.g=null;AN3.key=''}
function anHide(){if(AN3.g)AN3.g.visible=false}
function anTick(){const ls=document.getElementById('lslots'),mt=document.getElementById('match');
  const show=!!(ls&&ls.classList.contains('on')&&sheet.classList.contains('on')&&!(mt&&mt.classList.contains('on'))&&anOn());
  if(!show){anHide();return}const nx=opp();if(!nx)return anHide();const g=anBuild(nx);g.visible=true;
  const hd=document.querySelector('#lshead .lsm')||document.getElementById('lshead'),hb=hd?hd.getBoundingClientRect().bottom:0,ct=card.getBoundingClientRect().top,ar=document.getElementById('gl').getBoundingClientRect();
  g.children.forEach(m=>{const [sx,sy,ok]=toScreen(m.position.x,1.5,m.position.z),[,gy]=toScreen(m.position.x,0,m.position.z);
    m.visible=ok&&sy>hb+14&&gy<ct-8&&sx>ar.left-10&&sx<ar.right+10})}
{const _t=lslotsTick;lslotsTick=function(){try{anTick()}catch(e){}return _t.apply(this,arguments)}}
