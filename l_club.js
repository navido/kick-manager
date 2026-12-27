/* ===== Club: Setup, Kit, Sponsors, Marketing, Fans, Press, Finances ===== */
const PAL=['#f4f4f2','#1d2a5a','#d62d20','#111111','#f2c200','#1e8c45','#2b59c3','#7a1f1f','#e67e22','#6a3fa0','#8fd3ff','#9aa3a8'];
const lum=c=>{const n=parseInt(c.slice(1),16);return(.3*((n>>16)&255)+.59*((n>>8)&255)+.11*(n&255))/255};
function applyClub(){const c=S.club;CLUB=c.name;CC=lum(c.c1)<lum(c.c2)?[c.c1,c.c2]:[c.c2,c.c1];S.teams[0].n=c.name;S.teams[0].c1=S.kit.c1;S.teams[0].c2=S.kit.c2}
/* Crest: shape × emblem */
const CREST_SH=['Shield','Round','Chief','Hexagon','Classic','Banner','Octagon','Roundel'];
const CREST_EM=['Rooster','Lion','Star','Oak','Anchor','Castle','Ball','Crown','Fox','Bolt','Swords','Initials'];
function crestSel(){return (S&&S.club&&S.club.crest)||(typeof SETUP!=='undefined'&&SETUP.crest)||{sh:0,em:0}}
function crestPath(g,sh,k){g.beginPath();const P=(pts)=>{pts.forEach(([x,y],i)=>i?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k));g.closePath()};
  if(sh===1||sh===7){g.arc(0,2*k,50*k,0,7);return}
  if(sh===3){P([[0,-54],[48,-27],[48,31],[0,58],[-48,31],[-48,-27]]);return}
  if(sh===4){g.moveTo(-44*k,-48*k);g.lineTo(44*k,-48*k);g.lineTo(44*k,12*k);g.arc(0,12*k,44*k,0,Math.PI);g.closePath();return}
  if(sh===5){P([[-42,-52],[42,-52],[42,40],[0,58],[-42,40]]);return}
  if(sh===6){P([[-21,-50],[21,-50],[50,-21],[50,25],[21,54],[-21,54],[-50,25],[-50,-21]]);return}
  g.moveTo(-44*k,-48*k);g.lineTo(44*k,-48*k);g.lineTo(44*k,8*k);g.quadraticCurveTo(44*k,40*k,0,56*k);g.quadraticCurveTo(-44*k,40*k,-44*k,8*k);g.closePath()}
function star(g,cx,cy,r,ri,n=5){g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?ri:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fill()}
function drawEmblem(g,em,c1,c2,name){g.fillStyle=c2;g.strokeStyle=c2;g.lineCap='round';g.lineJoin='round';
  if(em===0){g.beginPath();g.ellipse(2,8,17,13,-.2,0,7);g.fill();g.beginPath();g.arc(-12,-10,8,0,7);g.fill();
    g.beginPath();g.moveTo(-18,-10);g.lineTo(-26,-7);g.lineTo(-18,-5);g.fill();g.fillStyle='#d62d20';g.beginPath();g.arc(-14,-19,3.4,0,7);g.arc(-10,-20,3.4,0,7);g.arc(-6,-18,3,0,7);g.fill();g.beginPath();g.arc(-17,-3,2.6,0,7);g.fill();
    g.fillStyle=c2;g.beginPath();g.moveTo(14,2);g.quadraticCurveTo(34,-22,26,-30);g.quadraticCurveTo(30,-8,16,10);g.fill();g.beginPath();g.moveTo(16,6);g.quadraticCurveTo(38,-6,36,-16);g.quadraticCurveTo(34,4,18,14);g.fill();
    g.lineWidth=3;g.beginPath();g.moveTo(-2,20);g.lineTo(-4,32);g.moveTo(6,20);g.lineTo(6,32);g.stroke();g.fillStyle=c1;g.beginPath();g.arc(-11,-11,1.6,0,7);g.fill();return}
  if(em===1){star(g,0,2,33,24,14);g.fillStyle=c1;g.beginPath();g.ellipse(0,4,17,20,0,0,7);g.fill();g.fillStyle=c2;g.beginPath();g.arc(-7,-1,2.6,0,7);g.arc(7,-1,2.6,0,7);g.fill();
    g.beginPath();g.moveTo(-6,9);g.lineTo(6,9);g.lineTo(0,15);g.closePath();g.fill();g.lineWidth=2;g.beginPath();g.moveTo(0,15);g.lineTo(0,19);g.moveTo(-6,21);g.quadraticCurveTo(0,25,6,21);g.stroke();
    g.beginPath();g.moveTo(-15,-12);g.lineTo(-11,-22);g.lineTo(-5,-15);g.moveTo(15,-12);g.lineTo(11,-22);g.lineTo(5,-15);g.stroke();return}
  if(em===2){star(g,0,2,32,13);g.fillStyle=c1;star(g,0,4,9,4);return}
  if(em===3){g.fillRect(-5,6,10,26);g.beginPath();g.moveTo(-5,30);g.lineTo(-14,34);g.lineTo(14,34);g.lineTo(5,30);g.fill();[[-14,-2,14],[14,-2,14],[0,-16,16],[-6,6,11],[7,6,11]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});
    g.fillStyle=c1;[[-10,-6],[9,-10],[2,4]].forEach(([x,y])=>{g.beginPath();g.ellipse(x,y,3,4.5,.4,0,7);g.fill()});return}
  if(em===4){g.lineWidth=6;g.beginPath();g.arc(0,-24,7,0,7);g.stroke();g.beginPath();g.moveTo(0,-17);g.lineTo(0,30);g.moveTo(-16,-8);g.lineTo(16,-8);g.stroke();g.beginPath();g.arc(0,8,24,.25,Math.PI-.25);g.stroke();
    g.beginPath();g.moveTo(-30,10);g.lineTo(-20,22);g.lineTo(-17,8);g.fill();g.beginPath();g.moveTo(30,10);g.lineTo(20,22);g.lineTo(17,8);g.fill();return}
  if(em===5){g.fillRect(-24,-10,48,42);for(let i=0;i<5;i++)g.fillRect(-24+i*10.5,-20,7,11);g.fillRect(-9,-32,18,24);for(let i=0;i<3;i++)g.fillRect(-9+i*6.5,-38,4.5,7);
    g.fillStyle=c1;g.beginPath();g.moveTo(-8,32);g.lineTo(-8,14);g.arc(0,14,8,Math.PI,0);g.lineTo(8,32);g.fill();g.fillRect(-18,0,6,8);g.fillRect(12,0,6,8);g.fillRect(-2,-26,4,8);return}
  if(em===6){g.beginPath();g.arc(0,2,30,0,7);g.fill();g.fillStyle=c1;const pent=(cx,cy,r,rot)=>{g.beginPath();for(let i=0;i<5;i++){const a=rot+i*Math.PI*2/5;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath();g.fill()};
    pent(0,2,9,-Math.PI/2);g.save();g.beginPath();g.arc(0,2,30,0,7);g.clip();for(let i=0;i<5;i++){const a=Math.PI/2+i*Math.PI*2/5;pent(Math.cos(a)*30,2+Math.sin(a)*30,9,a)}g.restore();
    g.strokeStyle=c1;g.lineWidth=1.8;for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;g.beginPath();g.moveTo(Math.cos(a)*9,2+Math.sin(a)*9);g.lineTo(Math.cos(a)*22,2+Math.sin(a)*22);g.stroke()}return}
  if(em===7){g.beginPath();g.moveTo(-30,18);g.lineTo(-34,-16);g.lineTo(-16,0);g.lineTo(0,-26);g.lineTo(16,0);g.lineTo(34,-16);g.lineTo(30,18);g.closePath();g.fill();g.fillRect(-30,21,60,9);
    [[-34,-18],[0,-28],[34,-18]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,5,0,7);g.fill()});g.fillStyle=c1;[[-16,10],[0,8],[16,10]].forEach(([x,y],i)=>{g.beginPath();i===1?g.ellipse(x,y,4,6,0,0,7):g.arc(x,y,3.4,0,7);g.fill()});return}
  if(em===8){g.beginPath();g.moveTo(-30,-26);g.lineTo(-14,-14);g.lineTo(14,-14);g.lineTo(30,-26);g.lineTo(28,0);g.lineTo(0,30);g.lineTo(-28,0);g.closePath();g.fill();
    g.fillStyle=c1;g.beginPath();g.moveTo(-24,-18);g.lineTo(-16,-12);g.lineTo(-22,-6);g.fill();g.beginPath();g.moveTo(24,-18);g.lineTo(16,-12);g.lineTo(22,-6);g.fill();
    g.beginPath();g.moveTo(-15,-1);g.lineTo(-6,2);g.lineTo(-13,5);g.fill();g.beginPath();g.moveTo(15,-1);g.lineTo(6,2);g.lineTo(13,5);g.fill();g.beginPath();g.moveTo(-28,2);g.lineTo(-10,10);g.lineTo(0,30);g.lineTo(10,10);g.lineTo(28,2);g.lineTo(0,34);g.closePath();g.globalAlpha=.25;g.fill();g.globalAlpha=1;
    g.fillStyle=c2;g.beginPath();g.arc(0,24,4,0,7);g.fill();return}
  if(em===9){g.beginPath();g.moveTo(8,-36);g.lineTo(-20,6);g.lineTo(-2,6);g.lineTo(-10,38);g.lineTo(22,-6);g.lineTo(4,-6);g.closePath();g.fill();return}
  if(em===10){g.lineWidth=5;[[1],[-1]].forEach(([s])=>{g.save();g.scale(s,1);g.rotate(-.75);g.fillRect(-2.5,-34,5,46);g.fillRect(-11,10,22,5);g.fillRect(-3,14,6,12);g.beginPath();g.arc(0,29,4.5,0,7);g.fill();g.beginPath();g.moveTo(-2.5,-34);g.lineTo(0,-40);g.lineTo(2.5,-34);g.fill();g.restore()});
    g.fillStyle=c2;star(g,0,-30,6,2.6);return}
  const ini=(name||CLUB||'HR').split(/\s+/).filter(w=>w&&!/^(fc|afc|the|of|and|&)$/i.test(w)).map(w=>w[0].toUpperCase()).join('').slice(0,3)||'FC';
  g.font=`800 ${ini.length>2?30:40}px "Barlow Condensed",Barlow,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(ini,0,4);g.fillRect(-22,-26,44,3);g.fillRect(-22,30,44,3)}
function drawCrest(g,x,y,s,c1,c2,cr,name){cr=cr||crestSel();const sh=cr.sh|0,em=cr.em|0;g.save();g.translate(x,y);g.scale(s/100,s/100);
  g.fillStyle=c2;crestPath(g,sh,1);g.fill();g.fillStyle=c1;crestPath(g,sh,.86);g.fill();
  g.save();crestPath(g,sh,.86);g.clip();
  if(sh===2){g.fillStyle=c2;g.fillRect(-60,-60,120,36);g.fillStyle=c1;star(g,-20,-33,5.5,2.4);star(g,0,-33,5.5,2.4);star(g,20,-33,5.5,2.4)}
  if(sh===7){g.strokeStyle=c2;g.lineWidth=2.4;g.beginPath();g.arc(0,2,38,0,7);g.stroke()}
  if(sh===5){g.fillStyle=c2;g.globalAlpha=.18;for(let i=-3;i<4;i++)g.fillRect(i*14-3,-60,7,130);g.globalAlpha=1}
  g.restore();
  const es=sh===2?.72:sh===7?.78:1;g.translate(0,sh===2?12:0);g.scale(es,es);drawEmblem(g,em,c1,c2,name);g.restore()}

function crestPicker(pre,cr,a,b,name){return `<label class="gl" style="display:block">Crest shape</label><div class="crg">${CREST_SH.map((n,i)=>`<button data-${pre}sh="${i}" class="${cr.sh===i?'on':''}"><canvas data-cp="sh:${i}" width="80" height="80"></canvas>${n}</button>`).join('')}</div>
  <label class="gl" style="display:block">Emblem</label><div class="crg em">${CREST_EM.map((n,i)=>`<button data-${pre}em="${i}" class="${cr.em===i?'on':''}"><canvas data-cp="em:${i}" width="80" height="80"></canvas>${n}</button>`).join('')}</div>`}
function paintPicker(root,cr,a,b,name){root.querySelectorAll('canvas[data-cp]').forEach(cv=>{const [k,v]=cv.dataset.cp.split(':');const c=k==='sh'?{sh:+v,em:cr.em}:{sh:cr.sh,em:+v};drawCrest(cv.getContext('2d'),40,40,72,a,b,c,name)})}
function crestSheet(){const cr=Object.assign({sh:0,em:0},S.club.crest||{});openSheet(`<h2>Club crest</h2><p class="sub">Pick a shape and an emblem. The colours follow your club colours.</p><div class="crestbig"><canvas id="crestBig" width="200" height="200" style="width:100px;height:100px"></canvas></div>${crestPicker('c',cr,CC[0],CC[1],CLUB)}<button class="btn ghost" data-nav="club">Back</button>`);
  drawCrest($('#crestBig').getContext('2d'),100,103,180,CC[0],CC[1],cr,CLUB);paintPicker(card,cr,CC[0],CC[1],CLUB)}
function crestCanvas(px,club){const c=document.createElement('canvas');c.width=c.height=px*2;const g=c.getContext('2d');drawCrest(g,px,px*1.02,px*1.8,club.c1,club.c2);return c}
/* Kit */
const KITC={};
function kitTex(){const k=S.kit,key=k.pat+k.c1+k.c2+(S.spons.main?S.spons.main.n:'');if(KITC[key])return KITC[key];
  return KITC[key]=cvTex(128,128,(g,w,h)=>{g.fillStyle=k.c1;g.fillRect(0,0,w,h);g.fillStyle=k.c2;
    if(k.pat==='stripes')for(let x=8;x<w;x+=28)g.fillRect(x,0,12,h);else if(k.pat==='hoops')for(let y=6;y<h;y+=30)g.fillRect(0,y,w,13);else if(k.pat==='halves')g.fillRect(w/2,0,w/2,h);else if(k.pat==='sash'){g.beginPath();g.moveTo(0,8);g.lineTo(22,0);g.lineTo(w,h-14);g.lineTo(w-22,h);g.closePath();g.fill()}else{g.fillRect(0,0,w,10);g.fillRect(0,h-8,w,8)}
    if(S.spons.main){g.fillStyle=lum(k.c1)>.6?'#1b1b1b':'#ffffff';g.font='800 22px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';g.fillText(S.spons.main.n.split(' ')[0].toUpperCase(),w/2,h/2+4,w-14)}})}
function kitLook(p){if(p.pos==='GK')return {shirt:'#2b2f3a',shorts:'#2b2f3a',socks:'#2b2f3a',skin:p.skin,hair:p.hair,hs:p.hs,nr:p.nr,numCol:'#ffffff'};
  if(p.young)return {shirt:'#ff8a2b',shorts:'#1b2229',socks:'#ff8a2b',skin:p.skin,hair:p.hair,hs:p.hs,nr:p.nr,numCol:'#111111'};
  return {shirt:S.kit.c1,tex:kitTex(),shorts:S.kit.sh,socks:S.kit.c2,skin:p.skin,hair:p.hair,hs:p.hs,nr:p.nr,numCol:S.kit.c2}}
function respawnPlayers(){Object.values(T.pl).forEach(e=>{T.sc.remove(e.G);T.ents.splice(T.ents.indexOf(e),1)});const old={};Object.entries(T.pl).forEach(([id,e])=>old[id]=[e.x,e.z,e.goal]);T.pl={};
  allPlayers().forEach(p=>{const o=old[p.id]||[-40,20];const e=T.pl[p.id]=new Ent({kind:'pl',p,x:o[0],z:o[1],speed:2.4+R()*.8,look:kitLook(p)});if(o[2])e.go(o[2][0],o[2][1])});for(const k in PCACHE)delete PCACHE[k]}
function kitScore(){const k=S.kit,con=Math.abs(lum(k.c1)-lum(k.c2));return Math.round(clamp(35+con*45+({plain:0,stripes:10,hoops:8,halves:6,sash:12})[k.pat]+(S.spons.main?5:0)-(S.week-(S.kitWeek||1))*.6,10,100))}
let KDRAFT=null;
function kitSheet(){KDRAFT=KDRAFT||Object.assign({},S.kit);const pats=[['plain','Plain'],['stripes','Stripes'],['hoops','Hoops'],['halves','Halves'],['sash','Sash']];
  openSheet(`<h2>Kit</h2><p class="sub">Design and contrast sell shirts. A new design boosts the club shop.</p><div style="display:grid;place-items:center"><canvas id="kitcv" width="440" height="400" style="width:220px;height:200px"></canvas></div>
  <div class="gl">Pattern</div><div class="tabs">${pats.map(([k,n])=>`<button data-kpat="${k}" aria-pressed="${KDRAFT.pat===k}">${n}</button>`).join('')}</div>
  <div class="gl">Base colour</div><div class="sw8">${PAL.map(c=>`<button data-kc1="${c}" style="background:${c}" class="${KDRAFT.c1===c?'on':''}"></button>`).join('')}</div>
  <div class="gl">Second colour</div><div class="sw8">${PAL.map(c=>`<button data-kc2="${c}" style="background:${c}" class="${KDRAFT.c2===c?'on':''}"></button>`).join('')}</div>
  <div class="gl">Shorts</div><div class="sw8">${PAL.map(c=>`<button data-ksh="${c}" style="background:${c}" class="${KDRAFT.sh===c?'on':''}"></button>`).join('')}</div>
  <button class="btn" data-kapply="1">Use this kit</button><button class="btn ghost" data-close>Close</button>`);drawKitPreview()}
function drawKitPreview(){const cv=$('#kitcv');if(!cv)return;const g=cv.getContext('2d'),k=KDRAFT,W=440,H=400;g.clearRect(0,0,W,H);g.save();
  const shape=()=>{g.beginPath();g.moveTo(150,40);g.lineTo(110,55);g.lineTo(40,110);g.lineTo(80,180);g.lineTo(120,155);g.lineTo(120,370);g.lineTo(320,370);g.lineTo(320,155);g.lineTo(360,180);g.lineTo(400,110);g.lineTo(330,55);g.lineTo(290,40);g.quadraticCurveTo(220,90,150,40);g.closePath()};
  shape();g.fillStyle=k.c1;g.fill();g.clip();g.fillStyle=k.c2;
  if(k.pat==='stripes')for(let x=125;x<330;x+=50)g.fillRect(x,0,22,H);else if(k.pat==='hoops')for(let y=80;y<H;y+=62)g.fillRect(0,y,W,26);else if(k.pat==='halves')g.fillRect(220,0,W,H);else if(k.pat==='sash'){g.beginPath();g.moveTo(120,60);g.lineTo(170,40);g.lineTo(330,330);g.lineTo(290,370);g.closePath();g.fill()}
  g.fillStyle=k.c2;g.fillRect(40,100,60,14);g.fillRect(340,100,60,14);g.restore();shape();g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();
  g.strokeStyle=k.c2;g.lineWidth=8;g.beginPath();g.moveTo(152,44);g.quadraticCurveTo(220,92,288,44);g.stroke();
  drawCrest(g,282,128,52,CC[0],CC[1]);if(S.spons.main){g.fillStyle=lum(k.c1)>.6?'#1b1b1b':'#fff';g.font='800 40px "Barlow Condensed"';g.textAlign='center';g.fillText(S.spons.main.n.toUpperCase(),220,240,180)}}
/* Sponsors */
const SPN=['Gran\'s Pies','Dave\'s Carpets','Mattress Kingdom','Pixel Pizza','Tipsy Owl Brewery','Stonewell Insurance','NovaPhone','Greaseworks Garage','Sunny Caravans','Royal Sauna Supply','Hyperion Air','CryptoKebab','Bridgeway Bank','Lord Ashworth Estates','Fizzbolt Energy','Moorside Dairy','Quantum Plumbing','Brexley Biscuits','Glow-Up Tanning','Old Tom\'s Gin'];
const QUIRKS=[[null,'no conditions'],['win','+50 % bonus per win'],['fans','Fans find it embarrassing: fans −4'],['press','requires a press event per month'],['long','long term only'],['mascot','wants its own mascot at the ground']];
const SLOTS={main:{n:'Shirt sponsor',base:[5500,13000]},sleeve:{n:'Sleeve sponsor',base:[1400,3600]},board:{n:'Board',base:[350,1100]},naming:{n:'Stadium naming rights',base:[16000,34000]}};
function offerMult(){return [1,3.2,2.2,1.5,1,.6][lvl()]*(.7+S.fans/100*.6)*(.7+S.media/100*.6)*(1+[0,.3,.7][S.up.slounge])*(1+[0,0,.15,.15,.3][S.up.clubhaus||0])*(S.tvBoost?1.2:1)}
function genOffers(slot){const r=rng(S.week*131+slot.length*7+(S.offerSeed||0)),b=SLOTS[slot].base;const used=new Set(Object.values(S.spons).flat().filter(Boolean).map(x=>x.n));return Array.from({length:3},(_,i)=>{const q=QUIRKS[Math.floor(r()*QUIRKS.length)];let n,tries=0;do{n=SPN[Math.floor(r()*SPN.length)]}while((used.has(n))&&tries++<30);used.add(n);let w=Math.round((b[0]+r()*(b[1]-b[0]))*offerMult()/50)*50;if(q[0]==='fans')w=Math.round(w*1.35/50)*50;if(q[0]==='long')w=Math.round(w*1.15/50)*50;
  return {n,w,weeks:q[0]==='long'?34:8+Math.floor(r()*18),q:q[0],qt:q[1]}})}
function offers(slot){const key=slot+S.week;if(!S.offers[key])S.offers[key]=genOffers(slot);return S.offers[key]}
const boardSlots=()=>[0,4,8,12][S.up.banden];
function weeklySponsor(){let s=0;const _m=(S.up.screen?1.1:1)*((S.up.st_main||0)>=2?1.1:1);['main','sleeve','naming'].forEach(k=>{if(S.spons[k])s+=S.spons[k].w});S.spons.boards.forEach(b=>s+=b.w*(S.up.banden>=3?2:1));return Math.round(s*_m)}
function sponsorSheet(){const row=(slot,c,label,idx)=>`<div class="fac"><div class="fac-h"><b>${label}</b><small>${c?`${fmt(c.w)} / week · ${c.weeks} wks left`:'free'}</small></div>${c?`<p class="sub" style="margin:6px 0 0"><b style="color:var(--ink)">${esc(c.n)}</b> · ${esc(c.qt)}</p>`:`<button class="row" data-offers="${slot}${idx!==undefined?':'+idx:''}" style="margin:8px 0 0"><span class="ic" style="background:var(--warn)">€</span><span>See offers<small>3 offers this week</small></span><span></span></button>`}</div>`;
  const nb=boardSlots();openSheet(`<h2>Sponsorship</h2><p class="sub">Income per week: <b style="color:var(--ok)">${fmt(weeklySponsor())}</b> · offers grow with fans, press and lounge.</p>
  ${row('main',S.spons.main,'Shirt sponsor (on the kit)')}${row('sleeve',S.spons.sleeve,'Sleeve sponsor')}
  <div class="gl"><span>Boards at the training pitch</span><span>${S.spons.boards.length} / ${nb}</span></div>${nb?Array.from({length:nb},(_,i)=>row('board',S.spons.boards[i],`Board ${i+1}`,i)).join(''):'<p class="sub">Upgrade pitchside boards first.</p>'}
  <div class="gl">Stadium</div>${S.up.slounge>=2?row('naming',S.spons.naming,'Stadium naming rights'):'<p class="sub">Naming rights from Business club (sponsor lounge level 2).</p>'}<button class="btn ghost" data-close>Close</button>`)}
let OFFSLOT=null;
function offerSheet(arg){const [slot,idx]=arg.split(':');OFFSLOT=[slot,idx];const os=offers(slot);openSheet(`<h2>${SLOTS[slot].n}</h2><p class="sub">Offers of the week ${S.week}</p>${os.map((o,i)=>`<button class="row" data-sign="${i}"><span class="ic" style="background:var(--pan3);color:var(--ink)">${esc(o.n[0])}</span><span>${esc(o.n)}<small>${o.weeks} weeks · ${esc(o.qt)}</small></span><span class="cost" style="color:var(--ok)">${fmt(o.w*(slot==='board'&&S.up.banden>=3?2:1))}<br><small style="color:var(--mut)">per week</small></span></button>`).join('')}<button class="btn ghost" data-spons="1">Back</button>`)}
function sign(i){const [slot,idx]=OFFSLOT,o=Object.assign({},offers(slot)[i]);if(slot==='board')S.spons.boards[+idx]=o;else S.spons[slot]=o;S.offers[slot+S.week].splice(i,1);
  if(o.q==='fans')S.fans=clamp(S.fans-4,0,100);S.log.unshift(`New sponsor: ${o.n} (${SLOTS[slot].n}).`);toast(`${o.n} signs!`);S.spons.boards=S.spons.boards.filter(Boolean);
  if(slot==='main'){for(const k in KITC)delete KITC[k];respawnPlayers()}buildDynamic();applyLight(LCUR.v);hud();save();sponsorSheet()}
/* Marketing */
const CAMPS={flyer:{n:'Flyers in town',lv:0,cost:3000,weeks:2,fans:2,d:'Fans +2 per week'},social:{n:'Social media push',lv:1,cost:8000,weeks:3,fans:3,media:2,d:'Fans +3, press +2 per week'},
  plakat:{n:'Posters on the high street',lv:2,cost:20000,weeks:4,fans:4,merch:.2,d:'Fans +4 per week, club shop +20 %'},radio:{n:'Radio ad',lv:2,cost:30000,weeks:2,fans:6,d:'Fans +6 per week'},
  tv:{n:'Prime-time TV ad',lv:3,cost:90000,weeks:3,fans:10,media:5,tv:1,d:'Fans +10, press +5, sponsors pay 20 % more'}};
function marketingSheet(){const lv=S.up.marketing;openSheet(`<h2>Marketing</h2><p class="sub">Marketing office level ${lv} · campaigns bring fans, fans bring money and sponsors.</p>
  ${S.camp.length?`<div class="gl">Running now</div>${S.camp.map(c=>`<div class="row" style="min-height:44px"><span class="ic" style="background:var(--ok)">✓</span><span>${CAMPS[c.k].n}<small>${c.left} weeks left</small></span><span></span></div>`).join('')}`:''}
  <div class="gl">Campaigns</div>${Object.entries(CAMPS).map(([k,c])=>{const cost=Math.round(c.cost*(lv>=3?.75:1)),lock=lv<c.lv,run=S.camp.some(x=>x.k===k);return `<button class="row" data-camp="${k}" ${lock||run||(!S.cheat&&S.money<cost)?'disabled':''}><span class="ic" style="background:var(--k)">${c.weeks}</span><span>${c.n}<small>${lock?`from marketing office level ${c.lv}`:run?'running':c.d}</small></span><span class="cost">${fmt(cost)}</span></button>`}).join('')}<button class="btn ghost" data-close>Close</button>`)}
function startCamp(k){const c=CAMPS[k],cost=Math.round(c.cost*(S.up.marketing>=3?.75:1));if(!S.cheat)S.money-=cost;S.camp.push({k,left:c.weeks});S.log.unshift(`Campaign launched: ${c.n}.`);toast(c.n+' is live!');gainAt(T.me,'c',3);if(k==='plakat'){buildDynamic();applyLight(LCUR.v)}hud();save();marketingSheet()}
/* Fans */
function fansSheet(){const f=S.up.fanclub,sh=S.up.fanshop;openSheet(`<h2>Fans</h2><p class="sub">${S.fans} of 100 · ${S.fans>70?'The town has the fever':S.fans>45?'Loyal following':'Still a small bunch'}</p>
  <div class="vals"><small>Fans</small><div class="vb"><i style="width:${S.fans}%;background:var(--c)"></i></div><b>${S.fans}</b><small>Morale</small><div class="vb"><i style="width:${S.moral}%;background:var(--warn)"></i></div><b>${S.moral}</b><small>Kit</small><div class="vb"><i style="width:${kitScore()}%;background:var(--k)"></i></div><b>${kitScore()}</b></div>
  <div class="gl">Actions (1 slot each)</div>
  <button class="row" data-fan="open" ${slotFree()?'':'disabled'}><span class="ic" style="background:var(--c)">1</span><span>Open training<small>Fans +4, chemistry points +10</small></span><span></span></button>
  <button class="row" data-fan="sign" ${slotFree()&&sh?'':'disabled'}><span class="ic" style="background:var(--c)">2</span><span>Signing session at the club shop<small>${sh?'Fans +3, shirt sales':'needs club shop'}</small></span><span></span></button>
  <button class="row" data-fan="pub" ${slotFree()&&f?'':'disabled'}><span class="ic" style="background:var(--c)">3</span><span>Evening at the club pub<small>${f?'Morale +6, everyone’s trust +½':'needs club pub'}</small></span><span></span></button>
  <button class="row" data-fan="choreo" ${slotFree()&&f>=2&&!S.choreo?'':'disabled'}><span class="ic" style="background:var(--c)">4</span><span>Tifo for the home game<small>${f>=2?(S.choreo?'is prepared':'Home game: flow +, fans +5'):'needs supporters club'}</small></span><span></span></button>
  <button class="btn ghost" data-close>Close</button>`)}
function fanAct(k){closeSheet();if(k==='open'){S.fans=clamp(S.fans+4,0,100);gainAt(T.me,'c',10);toast('Open training: the fans love it')}
  if(k==='sign'){S.fans=clamp(S.fans+3,0,100);const v=1500+S.fans*80;S.money+=v;toast(`Signing session: +${fmt(v)} Shirt sales`)}
  if(k==='pub'){S.moral=clamp(S.moral+6,0,100);allPlayers().forEach(p=>p.heart=clamp(p.heart+.5,0,10));toast('Club pub: the mood is great')}
  if(k==='choreo'){S.choreo=1;toast('Tifo ready for the next home game')}logPlan('fans');hud();setTimeout(endSlot,700)}
/* Press */
const PQ=[{q:'Gaffer, your team is tipped for promotion. Rightly so?',o:[['“We want to go up. Full stop.”',{fans:5,media:3,moral:-2}],['“We stay humble.”',{media:1,moral:2}],['“Ask me after the match.”',{media:-3}]]},
  {q:'Rumour says your keeper wants out. True?',o:[['“Nonsense. He stays.”',{media:2,heartAll:.3}],['“Everyone has a price.”',{media:4,moral:-4}],['“No comment.”',{media:-1}]]},
  {q:'What do you say about the new sponsor?',o:[['“A partner on equal terms.”',{media:2}],['“Money does not score goals, but it helps.”',{media:4,fans:1}],['“I only wear the shirt to training.”',{media:5,fans:-2}]]},
  {q:'Your bus coughs. Is that still pro football?',o:[['“The bus has more character than some leagues.”',{media:5,fans:2}],['“A new bus is coming.”',{media:1}],['“We will walk if we must.”',{media:3,moral:1}]]},
  {q:'How big is Saturday’s derby?',o:[['“Bigger than Christmas.”',{fans:6,media:2,moral:-1}],['“Three points like any game.”',{media:-1,moral:2}],['“We have respect.”',{media:1}]]},
  {q:'Your chairman showed up in the dressing room. Is he meddling?',o:[['“He is very welcome.”',{media:1,moral:-1}],['“The dressing room belongs to the team.”',{media:3,moral:3}],['“He brought biscuits.”',{media:4,fans:2}]]}];
function pressSheet(){openSheet(`<h2>Press</h2><p class="sub">Media image ${S.media} of 100 · better press brings fans and better sponsor offers.</p><div class="vals"><small>Media</small><div class="vb"><i style="width:${S.media}%;background:var(--t)"></i></div><b>${S.media}</b></div>
  <div class="gl">Appointments</div><button class="row" data-pr="interview" ${slotFree()&&S.up.presse?'':'disabled'}><span class="ic" style="background:var(--t)">1</span><span>Give an interview<small>${S.up.presse?'1 slot · media + (small risk)':'needs press cabin'}</small></span><span></span></button>
  <button class="row" data-pr="exclusive" ${slotFree()&&S.up.presse>=2?'':'disabled'}><span class="ic" style="background:var(--t)">2</span><span>Give an exclusive<small>${S.up.presse>=2?'1 slot · media +10, fans +3, dressing room grumbles':'needs media centre'}</small></span><span></span></button>
  <button class="row" data-act="press" ${S.day===6&&S.pressed!==S.week?'':'disabled'}><span class="ic" style="background:var(--t)">3</span><span>Press conference<small>Sundays in the clubhouse · three questions</small></span><span></span></button>
  <div class="gl">Headlines</div>${S.log.slice(0,4).map(l=>`<div style="padding:6px 0;border-bottom:1px solid var(--line);font-size:14px">${esc(l)}</div>`).join('')}<button class="btn ghost" data-close>Close</button>`)}
function prAct(k){closeSheet();if(k==='interview'){const ok=R()<.8;S.media=clamp(S.media+(ok?4+Math.floor(R()*4):-5),0,100);toast(ok?'Good interview. The press likes you.':'Slip of the tongue in the interview. Mockery follows.')}
  else{S.media=clamp(S.media+10,0,100);S.fans=clamp(S.fans+3,0,100);allPlayers().forEach(p=>p.heart=clamp(p.heart-.3,0,10));toast('Exclusive: front page!')}logPlan('press');hud();setTimeout(endSlot,700)}
let PCQ=[];
function press(){PCQ=[0,1,2].map(i=>PQ[(S.week*3+i*2)%PQ.length]);S.pcTot={fans:0,media:0,moral:0};pcStep(0)}
function pcStep(i){if(i>=3){S.pressed=S.week;flPress(S.pcTot);hud();save();return}
  const Q=PCQ[i];openSheet(`<p class="sub" style="margin-top:6px">Press conference · question ${i+1} of 3</p><div class="say">“${esc(Q.q)}”</div>${Q.o.map((o,j)=>`<button class="row" data-pc="${i}:${j}"><span class="ic" style="background:var(--pan3);color:var(--ink)">${j+1}</span><span>${esc(o[0])}</span><span></span></button>`).join('')}`)}
function pcAnswer(i,j){const e=PCQ[i].o[j][1];['fans','media','moral'].forEach(k=>{if(e[k]){S[k]=clamp(S[k]+e[k],0,100);S.pcTot[k]+=e[k]}});if(e.heartAll)allPlayers().forEach(p=>p.heart=clamp(p.heart+e.heartAll,0,10));pcStep(i+1)}
/* Finances */
function maint(){return Object.values(S.up).reduce((a,v)=>a+v,0)*450}
function merchWeek(){if(!S.up.fanshop)return 0;const boost=1+S.camp.reduce((a,c)=>a+(CAMPS[c.k].merch||0),0);return Math.round((S.fans*60+kitScore()*40)*[0,1,2,3][S.up.fanshop]*boost)}
function weekFinance(){const inc={Sponsors:weeklySponsor(),'Club shop':merchWeek(),Tickets:Math.round((S.ticketsWeek||0)*(S.up.fanzone?1.2:1)),'Clubhouse bar':[0,3e3,3e3,7e3,12e3][S.up.clubhaus||0]},cost={Wages:-(typeof wageBill==='function'?(tmEnsure(),wageBill()):6000+allPlayers().length*100),Upkeep:-maint()};
  S.fin={inc,cost};return Object.values(inc).reduce((a,b)=>a+b,0)+Object.values(cost).reduce((a,b)=>a+b,0)}
function weekTick(){['padel','bball'].forEach(k=>{if(S.up[k]){S.pts.c+=5;S.moral=clamp(S.moral+1,0,100)}});if(S.up.museum){S.fans=clamp(S.fans+1,0,100);S.media=clamp(S.media+1,0,100)}if(typeof tmWeek==='function')tmWeek();if(typeof eggWeek==='function')eggWeek();const net=weekFinance();S.money+=net-(S.ticketsWeek||0);S.ticketsWeek=0;
  ['main','sleeve','naming'].forEach(k=>{const c=S.spons[k];if(c){c.weeks--;if(c.weeks<=0){S.log.unshift(`Contract with ${c.n} has expired.`);S.spons[k]=null;if(k==='main'){for(const q in KITC)delete KITC[q];respawnPlayers()}}}});
  S.spons.boards.forEach(b=>b.weeks--);S.spons.boards=S.spons.boards.filter(b=>b.weeks>0);
  S.tvBoost=0;S.camp.forEach(c=>{const C=CAMPS[c.k];S.fans=clamp(S.fans+C.fans,0,100);if(C.media)S.media=clamp(S.media+C.media,0,100);if(C.tv)S.tvBoost=1;c.left--});const had=S.camp.some(c=>c.k==='plakat');S.camp=S.camp.filter(c=>c.left>0);if(had&&!S.camp.some(c=>c.k==='plakat'))buildDynamic();
  S.fans=clamp(S.fans+Math.round((S.media-50)/20),0,100)}
function finSheet(){weekFinance();const F=S.fin,row=(k,v)=>`<tr><td>${k}</td><td class="n" style="color:${v>=0?'var(--ok)':'var(--acc)'}">${v>=0?'+':''}${fmt(v)}</td></tr>`;
  openSheet(`<h2>Finances</h2><p class="sub">Forecast for this week · cash ${S.cheat?'∞':fmt(S.money)}</p><table>${Object.entries(F.inc).map(([k,v])=>row(k,v)).join('')}${Object.entries(F.cost).map(([k,v])=>row(k,v)).join('')}<tr><td><b>Balance</b></td><td class="n"><b>${fmt(Object.values(F.inc).reduce((a,b)=>a+b,0)+Object.values(F.cost).reduce((a,b)=>a+b,0))}</b></td></tr></table><p class="sub" style="margin-top:8px">Tickets come in on home games. Upkeep rises with every upgrade.</p><button class="btn ghost" data-close>Close</button>`)}
/* Club overview */
function clubHub(){const pos=table().findIndex(t=>t.n===CLUB)+1;openSheet(`<div class="who"><button data-crestedit="1" style="padding:0;border:0;background:none;position:relative"><canvas id="crestHub" width="128" height="128" style="width:64px;height:64px;border-radius:12px;background:var(--pan3)"></canvas><span style="position:absolute;right:-4px;bottom:-4px;background:var(--warn);color:#1b1405;border-radius:4px;font-size:10px;font-weight:800;padding:1px 4px">EDIT</span></button><div><h2>${esc(CLUB)}</h2><p class="sub" style="margin:0">${esc(S.club.nick)} · ${esc(S.club.stadium)} · Division Five</p></div></div>
  <div class="hubg">
   <button class="hub" data-hub="spons"><small>Sponsorship</small><b>${fmt(weeklySponsor())}</b><span>per week</span></button>
   <button class="hub" data-hub="kit"><small>Kit</small><canvas id="kitMini" width="120" height="90"></canvas><span>Design ${kitScore()}</span></button>
   <button class="hub" data-hub="mkt"><small>Marketing</small><b>${S.camp.length}</b><span>campaigns active</span></button>
   <button class="hub" data-hub="fans"><small>Fans</small><b>${S.fans}</b><span>Morale ${S.moral}</span></button>
   <button class="hub" data-hub="press"><small>Press</small><b>${S.media}</b><span>Media image</span></button>
   <button class="hub" data-hub="tm"><small>Transfers</small><b>${S.tm&&S.tm.bids.length?S.tm.bids.length+" offer"+(S.tm.bids.length>1?"s":""):"Market"}</b><span>agents, talks, rumours</span></button><button class="hub" data-hub="fin"><small>Finances</small><b>${fmt(weekFinance())}</b><span>balance per week</span></button>
   <button class="hub" data-hub="liga"><small>League</small><b>${pos}.</b><span>${LVLN[lvl()]}</span></button>
   <button class="hub" data-hub="ausbau"><small>Build</small><b>${Object.values(S.up).reduce((a,b)=>a+b,0)}</b><span>levels built</span></button>
  </div><button class="btn ghost" data-close>Close</button><button class="btn ghost" data-reset="1" style="color:var(--acc)">Reset game</button>`,{scene:sceneAt(-50,-16,{el:.95,zoom:.5,frac:.2})});
  const cc=$('#crestHub').getContext('2d');drawCrest(cc,64,66,112,CC[0],CC[1]);const km=$('#kitMini');if(km){KDRAFT=Object.assign({},S.kit);const tmp=document.createElement('canvas');tmp.id='kitcv';tmp.width=440;tmp.height=400;document.body.appendChild(tmp);drawKitPreview();km.getContext('2d').drawImage(tmp,0,0,440,400,15,0,100,90);tmp.remove();KDRAFT=null}}
/* Events (satirical, purely fictional) */
const EV2=[
  {who:'praes',t:'A Texas investor wants to move the club to Houston. “Same name, more sun.”',o:[['Throw him out',{fans:12,media:5},'The town loves you'],['Listen over coffee',{money:15000,fans:-8},'+£15,000 consulting fee, fans sceptical']]},
  {who:'praes',t:'The mayor wants to take the ceremonial kick-off. The election is next week.',o:[['Be my guest',{money:8000,media:-3},'+£8,000 grant, press needles you'],['No campaigning at the ground',{media:4,fans:2},'Media +4']]},
  {who:'pl',t:'Your striker got a tattoo of the club crest. Sadly with a spelling mistake.',o:[['Tattoo studio sponsors the fix',{money:3000,c:5},'+£3,000, dressing room laughs'],['Say nothing',{},'nothing']]},
  {who:'pl',t:'A player wants to start a podcast: “Pitch Talk”.',o:[['Good idea!',{fans:5,media:4,moral:-2},'Fans +5'],['Performance first',{heartOne:-1,d:4},'He is gutted']]},
  {who:'co',t:'A data analyst offers a tool that measures “xG for feelings”.',o:[['Buy, £5,000',{money:-5000,c:12},'+12 Chemistry, somehow it works'],['Gut feeling is enough',{},'nothing']]},
  {who:'wart',t:'Kowalski accidentally mowed the club crest into the pitch. It looks great.',o:[['Photo for social media',{fans:6,media:4},'Fans +6'],['Protect the pitch',{d:4},'+4 Defence']]},
  {who:'praes',t:'A celebrity chef wants to take over the tea hut. Pies only with truffle.',o:[['Hipster tea hut',{money:12000,fans:-4},'+£12,000, regulars grumble'],['The pie stays',{fans:5},'Fans +5']]},
  {who:'physio',t:'Half the squad got food poisoning at the captain’s kid’s birthday party.',o:[['Rest day',{fit:10,slot:1},'Fitness +10, slot lost'],['Train anyway',{fit:-12,d:6},'Fitness −12']]},
  {who:'praes',t:'The league moves your home game to Friday 9 pm for a streaming service.',o:[['Lodge a protest',{fans:6,media:-2},'Fans +6'],['Take the money',{money:20000,fans:-6},'+£20,000, fans angry']]},
  {who:'pl',t:'A defender was filmed doing karaoke at the pub. People love him.',o:[['Record a club song',{fans:8,money:4000,c:4},'Fans +8, +£4,000'],['Warn him',{heartOne:-1},'Trust −1']]},
  {who:'co',t:'A club legend wants to help as a coach. Unpaid, but loud.',o:[['Welcome!',{c:8,media:5,moral:3},'Chemistry +8'],['Too many cooks',{},'nothing']]},
  {who:'praes',t:'The rivals from the next town stole your mascot. It is a man in a rooster costume.',o:[['Rescue mission with fans',{fans:10,media:6,slot:1},'Fans +10, costs the slot'],['Buy a new costume, £2,000',{money:-2000},'Boring, but quiet']]},
  {who:'praes',t:'Chairman Ashcroft found a sponsor: a mattress chain. The logo goes right across the shirt numbers.',o:[['Accept',{money:40000,fans:-4},'+£40,000, fans grumble'],['Decline',{fans:3,moral:2},'Fans +3']]},
  {who:'praes',t:'A sovereign fund from nowhere offers 2 million for 60 % of the club.',o:[['Never. The club belongs to its members!',{fans:10,media:4},'Fans celebrate you'],['At least talk …',{money:20000,fans:-12,media:-4},'+£20,000 signing fee, fans furious']]},
  {who:'praes',t:'A Hollywood actor wants to film the club for a docuseries.',o:[['Cameras in!',{fans:8,media:10,moral:-4},'Fans +8, media +10, dressing room annoyed'],['No circus here.',{moral:3},'Morale +3']]},
  {who:'praes',t:'Lord Ashworth, the club’s ancient benefactor, calls you “a stopgap” in the paper.',o:[['Hit back',{media:5,moral:2,fans:2},'Media +5'],['Stay silent',{media:-2},'Media −2']]},
  {who:'wart',t:'Kowalski watered the pitch overnight. Unfortunately also the gym.',o:[['Lend a hand',{heart:.5,slot:1},'Costs the slot, the team likes it'],['Laugh and carry on',{c:6},'+6 Chemistry']]},
  {who:'wart',t:'A school class wants to watch training.',o:[['Sure, come in!',{fans:5,c:3},'Fans +5'],['Not today',{},'nothing']]},
  {who:'wart',t:'A fox has moved in under the stand. Kowalski wants to call it “Gaffer”.',o:[['Gaffer becomes the mascot',{fans:6,media:3},'Fans love Gaffer'],['Call animal rescue',{},'nothing']]},
  {who:'pl',t:'A player filmed a video in the dressing room. It went viral.',o:[['Celebrate',{fans:6,c:4,media:3},'Fans +6'],['Fine: £500',{heart:-1,money:500},'Trust −1']]},
  {who:'pl',t:'Two players argue about the dressing room music.',o:[['You decide: 80s synth-pop',{c:-4,fans:2},'Chemistry −4'],['Everyone picks a song',{c:6},'Chemistry +6']]},
  {who:'pl',t:'A player wants to fly to his cousin’s wedding in Gibraltar. Midweek.',o:[['Go!',{heartOne:2},'He is grateful'],['No, training.',{heartOne:-2,d:5},'He is angry']]},
  {who:'physio',t:'The physio suggests ice baths for everyone.',o:[['Everyone in!',{fit:15,heart:-.3},'Fitness +15'],['Volunteers only',{fit:6},'Fitness +6']]},
  {who:'physio',t:'An influencer sells the players “miracle socks” for £200 a pair.',o:[['Ban it',{moral:-2,fit:4},'Common sense'],['Whatever, placebo works',{moral:4,money:-1000},'Morale +4']]},
  {who:'co',t:'Brennan scouted the next opponent: they counter down the left.',o:[['Watch video',{d:10,slot:1},'+10 Defence, costs the slot'],['Later',{},'nothing']]},
  {who:'co',t:'The San Marino national team asks for a friendly on your pitch.',o:[['Gladly!',{fans:4,media:6,money:5000},'Media +6, +£5,000'],['No room',{},'nothing']]},
  {who:'praes',t:'The FA is debating a World Cup boycott. A reporter wants your opinion.',o:[['Take a clear stance',{media:6,fans:2,moral:-1},'Media +6'],['“I am a football manager.”',{media:-2},'Media −2']]},
  {who:'praes',t:'A crypto start-up pays £100,000 if the club promotes its “FanCoin”.',o:[['To the moon!',{money:100000,fans:-10,media:-8},'+£100,000, fans and press appalled'],['No thanks',{fans:2,media:2},'Clean record']]}];
/* Models of the new facilities */
function boardTex(txt,led){return cvTex(512,80,(g,w,h)=>{g.fillStyle=led?'#0b0f14':'#f4f4f2';g.fillRect(0,0,w,h);g.fillStyle=led?'#5fd0ff':CC[0];g.font='800 46px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';g.fillText(txt.toUpperCase(),w/2,h/2+2,w-20);if(!led){g.fillStyle=CC[0];g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6)}})}
function buildClubDyn(){const U=S.up;
  if(U.fanshop===1){const G=new THREE.Group();G.position.set(-50,0,40);T.dyn.add(G);mesh(new THREE.BoxGeometry(5,2.4,3),LM('#f4efe4'),0,1.2,0,{par:G});const aw=mesh(new THREE.BoxGeometry(5.6,.1,2),LM(CC[0]),0,2.5,2,{par:G});aw.rotation.x=.3;mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({map:signTex('MERCH',CC[0],'#fff',256,64)}),0,3.2,1.52,{par:G,noCast:true});T.sites.fanshop={key:'fanshop',x:-50,z:44};T.solid.push(Object.assign([-52.8,38.2,-47.2,41.8],{dyn:1}));G.traverse(m=>{if(m.isMesh)m.userData.site='fanshop'});G.userData.dyn=true;T.pick.push(G)}
  else if(U.fanshop>=2)house({key:'fanshop',dyn:1,x:-50,z:39,w:U.fanshop>2?15:10,d:U.fanshop>2?9:7,h:U.fanshop>2?6:4,roof:'flat',roofCol:CC[0],sign:U.fanshop>2?'MEGASTORE':'CLUB SHOP',signBg:CC[0]});
  if(U.fanclub)house({key:'fanclub',dyn:1,x:80,z:-24,w:U.fanclub>1?13:9,d:8,h:U.fanclub>1?6:3.6,roof:'gable',rh:3,roofCol:'#4a4f57',wall:'#e9dcc4',sign:U.fanclub>1?'SUPPORTERS CLUB':'THE GOLDEN ROOSTER',signBg:'#2b1d12'});
  if(U.marketing)house({key:'marketing',dyn:1,x:-76,z:-8,w:[0,7,10,13][U.marketing],d:7,h:[0,3.4,5,8][U.marketing],roof:'flat',roofCol:'#2b3238',wall:'#e3e6e8',sign:'MARKETING',signBg:'#22303c'});
  if(U.presse===1){const G=new THREE.Group();G.position.set(-76,0,14);T.dyn.add(G);mesh(new THREE.BoxGeometry(8,2.8,3),SM('#2f5d8a'),0,1.4,0,{par:G});mesh(new THREE.PlaneGeometry(6,1),new THREE.MeshBasicMaterial({map:signTex('PRESS','#1b2229','#fff',256,48)}),0,2.2,1.52,{par:G,noCast:true});mesh(new THREE.CylinderGeometry(.04,.04,3,6),LM('#999'),3,4,0,{par:G});
    T.sites.presse={key:'presse',x:-76,z:18};T.solid.push(Object.assign([-80.5,12,-71.5,16],{dyn:1}));G.traverse(m=>{if(m.isMesh)m.userData.site='presse'});G.userData.dyn=true;T.pick.push(G)}
  else if(U.presse>=2){house({key:'presse',dyn:1,x:-76,z:14,w:12,d:8,h:6,roof:'flat',roofCol:'#2b3238',sign:'MEDIA CENTRE',signBg:'#1b2229'});for(const x of [-3,2]){const dsh=dm(new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2.6),LM('#f4f4f2'),-76+x,7.6,14);dsh.rotation.x=-.9}}
  if(U.slounge)house({key:'slounge',dyn:1,x:-50,z:-34,w:14,d:5,h:U.slounge>1?6.6:3.4,roof:'flat',roofCol:'#1d2328',wall:'#a9c3d4',sign:U.slounge>1?'BUSINESS CLUB':'SPONSOR LOUNGE',signBg:'#1d2328'});
  // Advertising boards
  const nb=boardSlots(),led=U.banden>=3;for(let i=0;i<nb;i++){const side=i<6?0:1,j=i%6,x=-20+j*7.2,z=side?-27.6:23.4;const sp=S.spons.boards[i];const m=dm(new THREE.BoxGeometry(6.4,1,.15),[LM('#22282d'),LM('#22282d'),LM('#22282d'),LM('#22282d'),led?new THREE.MeshBasicMaterial({map:boardTex(sp?sp.n:'Your ad here',led)}):new THREE.MeshLambertMaterial({map:boardTex(sp?sp.n:'Your ad here',false)}),LM('#22282d')],x,.5,z,{ry:side?0:Math.PI});}
  // Billboard
  if(S.camp.some(c=>c.k==='plakat')){dm(new THREE.CylinderGeometry(.2,.2,6,8),LM('#59636a'),-83,3,21.8);const b=dm(new THREE.BoxGeometry(10,5,.3),[LM('#333'),LM('#333'),LM('#333'),LM('#333'),new THREE.MeshLambertMaterial({map:cvTex(512,256,(g,w,h)=>{g.fillStyle=CC[0];g.fillRect(0,0,w,h);drawCrest(g,90,130,170,CC[0],CC[1]);g.fillStyle=CC[1];g.font='800 64px "Barlow Condensed"';g.fillText(S.club.nick.toUpperCase(),190,110,300);g.font='700 34px Barlow';g.fillText('Saturday, 3 pm',190,170)})}),LM('#333')],-83,7.5,21.8,{ry:Math.PI/4})}}
