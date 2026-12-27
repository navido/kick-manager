(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=rng((Date.now()%1e6)|0);
const pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=n=>Math.round(n).toLocaleString(KML.loc),fmt=n=>(n<0?'−':'')+'£'+Math.abs(Math.round(n)).toLocaleString(KML.loc),lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],DS=['Mo','Di','Mi','Do','Fr','Sa','So'],SLOTN=['Morning','Afternoon','Evening'];
let CLUB='Hotham Bees',CC=['#111111','#f2c200'];
const CAT={d:{n:'Defence',c:'#5ee08a'},k:{n:'Creativity',c:'#ff7eb6'},t:{n:'Threat',c:'#ff8f2e'},c:{n:'Chemistry',c:'#3fd0e8'}};
const CK=['d','k','t','c'];
/* Facilities */
const UP={
  passwand:{tab:'training',n:'Passing station',cat:'k',where:'Training pitch',lv:[['Rebounder row','Creativity training +25 %'],['Passing cage 360','+50 %, key moment One-two']],cost:l=>({k:[90,260][l],m:[15e3,6e4][l]})},
  torwand:{tab:'training',n:'Shooting station',cat:'t',where:'Training pitch',lv:[['Shooting robot','Threat training +25 %'],['Goalkeeper hologram','+50 %, key moment Chip']],cost:l=>({t:[90,260][l],m:[15e3,6e4][l]})},
  dummies:{tab:'training',n:'Duel garden',cat:'d',where:'Training pitch',lv:[['Blocking sled','Defence training +25 %'],['Sensor vests','+50 %, opponents shoot worse']],cost:l=>({d:[90,260][l],m:[15e3,6e4][l]})},
  lounge:{tab:'verein',n:'Team lounge',cat:'c',where:'Clubhouse',lv:[['Beer garden','Chemistry training +25 %, mood +'],['Lounge with table football','+50 %, talks count more'],['Dressing room cinema','+100 %, chemistry never drops']],cost:l=>({c:[50,150,320][l],m:[8e3,3e4,8e4][l]})},
  gym:{tab:'training',n:'Gym & wellness',cat:'d',where:'Dressing rooms',lv:[['Weights room','Glass gym. Fitness +3 per day'],['Physio floor','Second floor. Injuries heal faster'],['Sauna','Fitness +6 per day'],['Outdoor pool','Recovery +12 fitness'],['Pool hall','Fitness +10 per day, fewer injuries']],cost:l=>({d:[60,140,240,360,520][l],m:[2e4,6e4,1.5e5,3e5,6e5][l]})},
  clubhaus:{tab:'verein',n:'Clubhouse',cat:'c',where:'Clubhouse',lv:[['Terrace','Beer terrace. +€3k per week'],['Function room','Glass wing. Sponsor offers +15 %'],['Second floor','Offices on top. +€7k per week'],['Modern clubhouse','Glass atrium, roof terrace. +€12k per week, offers +30 %']],cost:l=>({c:[60,140,260,420][l],m:[2.5e4,8e4,2e5,5e5][l]})},
  taktik:{tab:'x',n:'Tactics lab',cat:'k',where:'Clubhouse',lv:[['Tactics lab','Every match rating +0.3.']],cost:()=>({k:300,t:200,m:1.5e5})},
  recov:{tab:'x',n:'Recovery centre',cat:'d',where:'Dressing rooms',lv:[['Recovery centre','Fitness +8 per day.']],cost:()=>({d:400,c:200,m:8e5})},
  akademie:{tab:'x',n:'Youth academy',cat:'c',where:'Youth pitch',lv:[['Youth academy','Youngsters learn twice as fast.']],cost:()=>({c:220,k:120,m:1.5e5})},
  derby:{tab:'x',n:'Derby day',cat:'c',where:'Stadium',lv:[['Derby day','Fans +10 and media +10 at once.']],cost:()=>({c:300,m:1.5e5})},
  icebath:{tab:'x',n:'Ice baths',cat:'d',where:'Dressing rooms',lv:[['Ice baths','Injuries heal one day faster.']],cost:()=>({d:120,m:4e4})},
  video:{tab:'x',n:'Video room',cat:'k',where:'Clubhouse',lv:[['Video room','Every match rating +0.2.']],cost:()=>({k:260,t:120,m:1.2e5})},
  museum:{tab:'x',n:'Club museum',cat:'c',where:'Behind the clubhouse',lv:[['Club museum','Fans +1 and media +1 every week.']],cost:()=>({c:240,m:1.6e5})},
  fanzone:{tab:'x',n:'Fan zone',cat:'c',where:'Next to the tea hut',lv:[['Fan zone','Food trucks and music. Fans +6, ticket money +20 %.']],cost:()=>({c:180,m:9e4})},
  screen:{tab:'x',n:'Big screen',cat:'k',where:'Training pitch',lv:[['Big screen','Sponsors pay 10 % more.']],cost:()=>({k:200,m:1.8e5})},
  smallpitch:{tab:'x',n:'Small pitches',cat:'k',where:'North of the pitch',lv:[['Two small pitches','Creativity and Chemistry training +15 %'],['3G cages with lights','+30 %, small games all year']],cost:l=>({k:[120,260][l],c:[60,140][l],m:[6e4,1.6e5][l]})},
  padel:{tab:'x',n:'Padel court',cat:'c',where:'North of the pitch',lv:[['Padel court','Players play in the evening. Chemistry +5 and morale +1 every week.']],cost:()=>({c:110,m:7e4})},
  bball:{tab:'x',n:'Basketball court',cat:'c',where:'North of the pitch',lv:[['Basketball court','Players play in the evening. Chemistry +5 and morale +1 every week.']],cost:()=>({c:90,m:5e4})},
  secret:{tab:'x',n:'Closed pitch',cat:'t',where:'Behind the car park',lv:[['Curtained pitch','Secret sessions, no press. Every match rating +0.25.']],cost:()=>({t:220,d:120,m:1.4e5})},
  st_main:{tab:'x',n:'Main stand',cat:'c',where:'Stadium',lv:[['Seated main stand','+3,500 seats'],['Two tiers with boxes','+5,500 seats, VIP boxes, sponsors +10 %']],cost:l=>({c:[120,320][l],m:[2.5e5,1.2e6][l]})},
  st_back:{tab:'x',n:'Back stand',cat:'c',where:'Stadium',lv:[['Seated back stand','+3,000 seats'],['Two tiers','+5,500 seats']],cost:l=>({c:[100,280][l],m:[2e5,9e5][l]})},
  st_west:{tab:'x',n:'West end',cat:'c',where:'Stadium',lv:[['Seated west end','+4,000 seats']],cost:()=>({c:110,m:2.4e5})},
  st_wall:{tab:'x',n:'East end',cat:'c',where:'Stadium',lv:[['Big terrace','+7,500 standing places'],['The Wall','One giant steep stand, +15,500 places. Home games +0.3 rating.']],cost:l=>({c:[160,420][l],m:[3e5,1.8e6][l]})},
  stadlights:{tab:'x',n:'Stadium lights',cat:'t',where:'Stadium',lv:[['Floodlight towers','Evening kick-offs, fans +2']],cost:()=>({t:80,m:1.2e5})},
  corners:{tab:'x',n:'Corner stands',cat:'c',where:'Stadium',lv:[['Closed corners','+6,000 seats, louder ground']],cost:()=>({c:260,m:1.1e6})},
  roof:{tab:'x',n:'Roof',cat:'c',where:'Stadium',lv:[['Roof with pylons','Full roof on yellow masts. Home games +0.2 rating, fans +5.']],cost:()=>({c:380,m:2.6e6})},
  rasen:{tab:'training',n:'Pitch',cat:'d',where:'Groundsman',lv:[['Mown grass','All training +10 %'],['Pro pitch','+20 %, fewer injuries'],['Hybrid pitch','+35 %']],cost:l=>({d:[40,110,240][l],k:[40,110,240][l],m:[1e4,4e4,1e5][l]})},
  flutlicht:{tab:'training',n:'Floodlights',cat:'t',where:'Training pitch',lv:[['Floodlights','Training in the evening too']],cost:()=>({t:100,k:80,m:45000})},
  jugend:{tab:'verein',n:'Youth pitch',cat:'c',where:'Groundsman',lv:[['Youth pitch','Youngsters train along']],cost:()=>({c:120,k:80,m:6e4})},
  bus:{tab:'verein',n:'Team bus',cat:'c',where:'Car park',lv:[['Coach','Fresher away'],['Luxury coach','Away +morale, club livery']],cost:l=>({c:[100,260][l],m:[9e4,2.4e5][l]})},
  fanshop:{tab:'fans',n:'Club shop',cat:'c',where:'next to the kiosk',lv:[['Merch stall','Sell shirts'],['Club shop','double sales'],['Megastore','triple sales']],cost:l=>({c:[40,140,300][l],m:[2e4,8e4,2.5e5][l]})},
  fanclub:{tab:'fans',n:'Supporters club',cat:'c',where:'behind the groundsman',lv:[['Club pub','Fan events, fans +'],['Supporters club','Tifos at home games']],cost:l=>({c:[70,220][l],m:[3e4,1e5][l]})},
  marketing:{tab:'medien',n:'Marketing office',cat:'k',where:'next to the clubhouse',lv:[['One desk','Social Media'],['Agency','Posters and radio'],['Media department','TV ad, campaigns −25 %']],cost:l=>({k:[50,150,300][l],m:[15e3,6e4,1.8e5][l]})},
  presse:{tab:'medien',n:'Press area',cat:'t',where:'next to the dressing rooms',lv:[['Press cabin','Interviews'],['Media centre','Exclusive stories']],cost:l=>({t:[60,200][l],m:[2.5e4,1.2e5][l]})},
  banden:{tab:'sponsor',n:'Pitchside boards',cat:'k',where:'Training pitch',lv:[['4 boards','4 ad slots'],['8 boards','8 ad slots'],['LED boards','12 slots, double price']],cost:l=>({k:[40,120,260][l],m:[1e4,4e4,1.5e5][l]})},
  slounge:{tab:'sponsor',n:'Sponsor lounge',cat:'c',where:'behind the clubhouse',lv:[['Lounge','Offers +30 %'],['Business club','+70 %, stadium naming rights']],cost:l=>({c:[90,260][l],m:[5e4,2e5][l]})},
  tribuene:{tab:'fans',n:'Training stand',cat:'c',where:'Training pitch',lv:[['Wooden stand','Fans watch, chemistry +'],['Covered stand','More fans, sponsors come']],cost:l=>({c:[80,200][l],m:[2e4,7e4][l]})}
};
/* Players */
const FIRST=['Harry','Jack','Oliver','Charlie','George','Alfie','Callum','Ryan','Jamie','Kieran','Danny','Luke','Tom','Josh','Liam','Ben','Sam','Reece','Kai','Ollie'],LAST=['Whitmore','Hargreaves','Bentley','Coates','Ashworth','Pemberton','Doyle','Fletcher','Gallagher','Haines','Marsh','Pryce','Quinn','Rowntree','Sutton','Tilley','Walsh','Yardley','Oduya','Nwosu'];
const SKIN=['#f1c9a5','#e0ac83','#c68a62','#8d5a3b','#f6d7bd','#5e3a24'],HAIR=['#2a1c12','#4a3020','#8a6038','#c9a060','#1a1a1a','#b5462a','#d9d0c0'];
const POSL=['GK','DF','DF','DF','DF','MF','MF','MF','MF','ST','ST','GK','DF','MF','ST','MF'];
const CHAR=['Leader','Joker','Calm','Ambitious','Sensitive','Pro'];
function mkPlayer(i,young){const r=rng(i*977+13),q=young?7:10;const pos=young?['MF','ST','DF'][i%3]:POSL[i%POSL.length];
  const p={id:i,name:FIRST[Math.floor(r()*FIRST.length)]+' '+LAST[(i*7+3)%LAST.length],pos,young:!!young,age:young?16+Math.floor(r()*3):19+Math.floor(r()*14),char:CHAR[Math.floor(r()*CHAR.length)],
    a:{k:q+Math.floor(r()*6),t:q+Math.floor(r()*6),d:q+Math.floor(r()*6),c:q+Math.floor(r()*5)},pot:young?17+Math.floor(r()*4):12+Math.floor(r()*7),
    xp:{k:0,t:0,d:0,c:0},heart:young?2:2+Math.floor(r()*4),fit:100,last:0,talked:-1,wish:r()<.3?Math.floor(r()*4):-1,push:0,
    skin:SKIN[Math.floor(r()*SKIN.length)],hair:HAIR[Math.floor(r()*HAIR.length)],hs:Math.floor(r()*4),nr:young?30+i%10:[1,2,4,5,3,6,8,10,7,9,11,12,15,14,19,16][i%16]};
  if(pos==='GK'){p.a.d+=4;p.a.t=Math.max(3,p.a.t-5)}if(pos==='ST')p.a.t+=3;if(pos==='MF')p.a.k+=3;if(pos==='DF')p.a.d+=3;return p}
const ovr=p=>Math.round((p.a.k+p.a.t+p.a.d+p.a.c)/4*4+18+(p.pos==='GK'?p.a.d*.6:0));
/* Condition */
const OPP=[['Fenwick Athletic','#6a3fa0','#f2f2f2'],['Lowmoor Rovers','#1f5fbf','#f2c200'],['Stanbury Town','#1e8c45','#f2f2f2'],['Crossgate United','#111111','#d62d20'],['Ashby Wanderers','#e67e22','#111111'],['Kettlewell Vale','#2b59c3','#f2f2f2'],['Harlow Borough','#7a1f1f','#f2c200'],['Millbrook Albion','#2c2c2c','#f2f2f2'],['Redford City','#c0392b','#f2f2f2']];
let S;
/* Leagues and season */
const SEASON_MD=18;
const LEAGUES={5:[...OPP.map(o=>o[0]),'Pilton Park','Oakhurst Town','Brindle Athletic','Wexcombe Rovers','Shepley Dale'],
  4:['Thornbury Town','Castlebridge','Hollins Athletic','Marsden Vale','Elmstead United','Ravensworth','Coldharbour Town','Penford Rovers','Ashwick Borough','Saltmarsh City','Linwood Albion','Greystone United','Bramley Heath'],
  3:['Northgate City','Westholm United','Kingsferry Town','Hartcliffe Athletic','Abbotsford Rovers','Carrow Vale','Stonebridge Albion','Fairhaven City','Mortlake Borough','Blackwater Town','Highcross United','Wendham Athletic','Silverdale'],
  2:['Port Ellery','Ironbridge City','Dunmore United','Calder Rovers','Southmead Athletic','Kingsholme','Harrowgate City','Lyndon Albion','Westbury Town','Eastfield United','Redcliffe Borough','Merrow Vale','Greenhithe Athletic'],
  1:['Royal Ashford','Albion Crown','Kingsway City','Northbridge United','Thamesmead Athletic','Hollowmere Vale','Grand Union','Belgrave City','Sovereign Rovers','Regent Athletic','Crownhill United','Marlowe Park','Saint Aldric']};
const TCOLS=[['#6a3fa0','#f2f2f2'],['#1f5fbf','#f2c200'],['#1e8c45','#f2f2f2'],['#111111','#d62d20'],['#e67e22','#111111'],['#2b59c3','#f2f2f2'],['#7a1f1f','#f2c200'],['#2c2c2c','#f2f2f2'],['#c0392b','#f2f2f2'],['#00838f','#f2f2f2'],['#f2c200','#1d2a5a'],['#5d4037','#f2c200'],['#9e9e9e','#111111']];
function aiG(x,y){const lam=Math.min(3,Math.max(.3,1.3+((x.str||12)-(y.str||12))*.45));let L=Math.exp(-lam),k=0,p=1;do{k++;p*=R()}while(p>L&&k<9);return k-1}
const strFor=(lv,i)=>11.2+(5-lv)*2+((i*37)%7)*.33;
const md=()=>S.week-(S.ss||1)+1;
function blankTeam(n,c1,c2,str){return {n,c1,c2,P:0,G:0,A:0,Sp:0,S:0,U:0,N:0,str,F:[]}}
function makeLeague(lv,keep,seed){const r=rng(seed||7),pool=LEAGUES[lv].filter(n=>!keep.some(t=>t.n===n)).map(n=>[n,r()]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
  const ts=keep.map(t=>blankTeam(t.n,t.c1,t.c2,0));while(ts.length<9){const n=pool.shift()||('Club '+ts.length),ci=(LEAGUES[lv].indexOf(n)+lv*3)%TCOLS.length;ts.push(blankTeam(n,TCOLS[ci][0],TCOLS[ci][1],0))}
  ts.forEach((t,i)=>t.str=strFor(lv,i+1));const me=S.teams[0];return [blankTeam(me.n,me.c1,me.c2,0),...ts]}
function newState(){return {v:5,club:null,kit:{pat:'plain',c1:'#f2c200',c2:'#111111',sh:'#111111'},spons:{main:null,sleeve:null,boards:[],naming:null},offers:{},camp:[],media:45,fin:[],week:1,day:0,slot:0,money:250000,pts:{k:60,t:60,d:60,c:60},up:Object.fromEntries(Object.keys(UP).map(k=>[k,0])),
  players:Array.from({length:16},(_,i)=>mkPlayer(i)),youth:[mkPlayer(140,1),mkPlayer(141,1),mkPlayer(142,1)],plan:{},lineup:null,tac:1,
  teams:[['__club__','#1d2a5a','#f4f4f2'],...OPP].map((o,i)=>({n:o[0],c1:o[1],c2:o[2],P:0,G:0,A:0,Sp:0,S:0,U:0,N:0,str:i?11.2+((i*37)%7)*.33:0,F:[]})),
  log:[],fans:50,moral:60,me:[-36,-4],seen:{},events:0,rec:{}}}
try{const raw=localStorage.getItem('km-gelaende-5');if(raw){const d=JSON.parse(raw);if(d&&d.v===5){S=d;const fx=p=>{if(p&&p.pos==='TW')p.pos='GK';if(p&&p.pos==='AB')p.pos='DF'};for(const k in S)if(Array.isArray(S[k]))S[k].forEach(x=>x&&typeof x==='object'&&fx(x));for(const k in UP)if(S.up[k]==null)S.up[k]=0}}}catch(e){}
if(!S)S=newState();
if(!S.season)S.season=1;if(!S.ss)S.ss=1;if(!S.lvl)S.lvl=5;if(!S.hist)S.hist=[];
let RESETTING=false;const save=()=>{if(RESETTING)return;try{localStorage.setItem('km-gelaende-5',JSON.stringify(S))}catch(e){}};
const isMatch=()=>S.day===5,isSun=()=>S.day===6,home=()=>md()%2===1,opp=()=>S.teams[1+((md()-1)%9)],table=()=>S.teams.slice().sort((a,b)=>b.P-a.P||(b.G-b.A)-(a.G-a.A)||b.G-a.G);
const allPlayers=()=>[...S.players,...(S.up.jugend?S.youth:[])];
const findP=id=>allPlayers().find(p=>p.id===id);
/* Portraits */
const PCACHE={};
function portrait(p,w,h){const key=p.id+'_'+w+'_'+h+'_'+(p.shirt||'');if(PCACHE[key])return PCACHE[key];const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);
  const cx=w/2,base=h,hs=Math.min(w,h)*.26,shirt=p.shirt||(p.pos==='GK'?'#2b2f3a':S.kit.c1);
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#2d3537');bg.addColorStop(1,'#16191a');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<6;i++){g.beginPath();g.arc(w*.85,h*.1,20+i*18,0,7);g.fill()}
  g.fillStyle=shirt;g.beginPath();g.moveTo(cx-hs*2.2,base);g.quadraticCurveTo(cx-hs*2.1,base-hs*1.9,cx-hs*.7,base-hs*2.1);g.lineTo(cx+hs*.7,base-hs*2.1);g.quadraticCurveTo(cx+hs*2.1,base-hs*1.9,cx+hs*2.2,base);g.fill();
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(cx-hs*.35,base-hs*2.15,hs*.7,hs*.5);
  if(!p.staff&&p.pos!=='GK'){g.fillStyle=S.kit.c2;if(S.kit.pat==='stripes'){for(let i=-2;i<=2;i++)g.fillRect(cx+i*hs*.8-hs*.15,base-hs*2,hs*.3,hs*2)}else if(S.kit.pat==='hoops'){for(let i=0;i<3;i++)g.fillRect(cx-hs*2.1,base-hs*(1.9-i*.65),hs*4.2,hs*.3)}else if(S.kit.pat==='halves'){g.fillRect(cx,base-hs*2.1,hs*2.2,hs*2.1)}else if(S.kit.pat==='sash'){g.beginPath();g.moveTo(cx-hs*1.6,base-hs*2);g.lineTo(cx-hs*.9,base-hs*2.05);g.lineTo(cx+hs*1.8,base);g.lineTo(cx+hs*1.1,base);g.fill()}else g.fillRect(cx-hs*2.1,base-hs*1.2,hs*4.2,hs*.22)}
  g.fillStyle=p.skin;g.fillRect(cx-hs*.32,base-hs*2.5,hs*.64,hs*.6);g.beginPath();g.ellipse(cx,base-hs*3.15,hs*.82,hs*.98,0,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(cx+hs*.35,base-hs*3.05,hs*.45,hs*.85,0,0,7);g.fill();
  g.fillStyle=p.hair;const hy=base-hs*3.35;if(p.hs===0){g.beginPath();g.ellipse(cx,hy-hs*.25,hs*.86,hs*.6,0,Math.PI,0);g.fill()}else if(p.hs===1){g.beginPath();g.ellipse(cx,hy-hs*.15,hs*.9,hs*.75,0,Math.PI*1.05,-.05);g.fill();g.fillRect(cx-hs*.88,hy-hs*.2,hs*.25,hs*.7)}else if(p.hs===2){for(let i=0;i<7;i++){g.beginPath();g.arc(cx-hs*.7+i*hs*.23,hy-hs*.35,hs*.22,0,7);g.fill()}}else{g.beginPath();g.ellipse(cx,hy-hs*.3,hs*.8,hs*.45,0,Math.PI,0);g.fill()}
  if(p.cap){g.fillStyle='#1b2229';g.beginPath();g.ellipse(cx,hy-hs*.3,hs*.92,hs*.62,0,Math.PI,0);g.fill();g.fillRect(cx-hs*.2,hy-hs*.32,hs*1.25,hs*.16)}
  g.fillStyle='#1d1d1d';g.beginPath();g.arc(cx-hs*.3,base-hs*3.15,hs*.08,0,7);g.arc(cx+hs*.3,base-hs*3.15,hs*.08,0,7);g.fill();
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.2;g.beginPath();const mood=(p.heart||5)>6?.12:(p.heart||5)<3?-.1:0;g.moveTo(cx-hs*.25,base-hs*2.75);g.quadraticCurveTo(cx,base-hs*(2.75-mood*2),cx+hs*.25,base-hs*2.75);g.stroke();
  if(p.nr&&!p.staff){g.fillStyle=S.kit.c2;g.font=`800 ${hs*.8}px Barlow Condensed`;g.textAlign='center';g.fillText(p.nr,cx+hs*1.3,base-hs*.4)}
  return PCACHE[key]=c}
const putCanvas=(el,src)=>{const g=el.getContext('2d');el.width=src.width;el.height=src.height;g.drawImage(src,0,0)};
const hearts=n=>{const f=Math.round(n/2);return `<span class="hearts">${'♥'.repeat(f)}<span>${'♥'.repeat(5-f)}</span></span>`};
