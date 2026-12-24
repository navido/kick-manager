/* Club shop: merch catalogue, prices, stock orders, limited drops, weekly report (owner: shop) */
const SHOPI={
  home:{n:'Home shirt',c:18,f:55,b:34,lv:1,sh:1,d:'The one everyone wants'},
  away:{n:'Away shirt',c:18,f:50,b:20,lv:1,sh:1,d:'For the travelling fans'},
  scarf:{n:'Scarf',c:4,f:15,b:39,lv:1,d:'Cheap, cheerful, sells in winter'},
  cap:{n:'Cap',c:5,f:18,b:22,lv:1,d:'Summer seller'},
  mug:{n:'Mug',c:3,f:10,b:26,lv:1,d:'Office desks across town'},
  kids:{n:'Kids kit',c:14,f:38,b:17,lv:1,sh:.7,d:'Shirt and shorts for the little ones'},
  plush:{n:'Plush mascot',c:7,f:22,b:15,lv:1,d:'Birthday present number one'},
  third:{n:'Third shirt',c:20,f:50,b:14,lv:2,sh:1,d:'Bold, dark, a bit cheeky'},
  retro:{n:'Retro shirt',c:22,f:65,b:10,lv:2,sh:.5,d:'Big collar, old crest, pure nostalgia'},
  jacket:{n:'Rain jacket',c:30,f:85,b:8,lv:3,sh:.4,d:'Megastore only · high margin'},
  ball:{n:'Club football',c:8,f:28,b:15,lv:3,d:'Megastore only · crest on every panel'}};
const SHOPK=Object.keys(SHOPI);
const SHOPD={promo:{n:'Promotion shirt',c:22,f:70,h:1.3,ev:1,d:'We went up. Everyone needs this shirt.'},champ:{n:'Champions shirt',c:24,f:80,h:1.5,ev:1,d:'Gold trim for the title winners.'},
  derby:{n:'Derby shirt',c:20,f:62,h:.9,ev:1,d:'Bragging rights, now wearable.'},
  anniv:{n:'Anniversary shirt',c:22,f:68,h:1,fee:1,d:'Cream, hoops, old-school crest.'},charity:{n:'Charity shirt',c:20,f:55,h:.8,fee:1,fans:3,d:'Part of every sale goes to town charities. Fans +3.'},
  fan:{n:'Fan-designed shirt',c:20,f:60,h:1.1,fee:1,d:'Voted by the supporters. Chaotic and loved.'}};
const SHOPB=[50,200,500],SHOPDISC=[0,.08,.15],SHOPCAP=[0,900,2600,6000];
const SHOP={open:null,tick:null,kitFrom:false,disp:null};
function shopS(){if(!S.shop){S.shop={it:{},h:[],auto:true,feat:'home',drop:null,bz:0,lastDrop:-10,mood:''};shopEnsure(true)}else shopEnsure(false);return S.shop}
function shopLv(){return S.up.fanshop||0}
function shopUnlocked(k){return shopLv()>=SHOPI[k].lv}
function shopEnsure(first){const s=S.shop;SHOPK.forEach(k=>{if(!s.it[k]&&shopUnlocked(k)){s.it[k]={p:shopFair(k),st:0,inc:0,sold:0,lost:0};s.it[k].st=first||s.auto?Math.round(shopDemand(k)*2/10)*10:0}})}
function shopDef(k){if(k==='drop'){const d=S.shop&&S.shop.drop;return d?SHOPD[d.k]:null}return SHOPI[k]}
function shopRec(k){const s=S.shop;return k==='drop'?s.drop:s.it[k]}
function shopFairMult(){return ({5:1,4:1.06,3:1.13,2:1.22,1:1.32})[lvl()]*(shopLv()>=3?1.05:1)}
function shopFair(k){const d=shopDef(k);return d?Math.round(d.f*shopFairMult()):0}
function shopForm(){const F=(S.teams&&S.teams[0]&&S.teams[0].F||[]).slice(-5);return F.reduce((a,r)=>a+(r==='S'?1:r==='N'?-1:0),0)}
function shopAud(noBuzz){const s=S.shop||{};const boost=1+(S.camp||[]).reduce((a,c)=>a+((CAMPS[c.k]||{}).merch||0),0);
  return (.4+S.fans*.012)*({5:1,4:1.25,3:1.6,2:2.1,1:2.8})[lvl()]*[0,1,1.7,2.4][shopLv()]*(1+shopForm()*.05)*(.85+S.moral/100*.3)*(noBuzz?1:1+(s.bz||0))*boost}
function shopPF(r){return r<=1?1+(1-Math.max(r,.3))*1.5:Math.exp(-(r-1)*1.3)}
function shopKitF(sh){return 1+((.6+kitScore()/100*.8)-1)*(sh||0)}
function shopDemand(k,price){const d=shopDef(k);if(!d)return 0;const rec=shopRec(k),p=price!==undefined?price:(rec?rec.p:shopFair(k)),r=p/shopFair(k);
  let v=(k==='drop'?60*(S.shop.drop.hype||0):d.b)*shopAud(k==='drop')*shopPF(r)*shopKitF(k==='drop'?1:d.sh);if(S.shop&&S.shop.feat===k)v*=1.25;return v*BAL.shop}
function shopVerdict(r){return r<.8?['Bargain','#5fd0ff']:r<=1.12?['Fair','var(--ok)']:r<=1.35?['Steep','var(--warn)']:['Rip-off','var(--acc)']}
function shopKeys(){return SHOPK.filter(shopUnlocked).concat(S.shop&&S.shop.drop?['drop']:[])}
function shopStock(){const s=S.shop;let n=0;for(const k in s.it)n+=s.it[k].st+s.it[k].inc;if(s.drop)n+=s.drop.st+s.drop.inc;return n}
function shopCost(k,q){const i=SHOPB.indexOf(q);return Math.round(shopDef(k).c*q*(1-(SHOPDISC[i]||0)))}
/* forecast (no mutation): revenue, cost of goods, units */
function shopFc(){const s=shopS();let rev=0,cogs=0,u=0;shopKeys().forEach(k=>{const r=shopRec(k),n=Math.min(r.st,Math.round(shopDemand(k)));rev+=n*r.p;cogs+=n*shopDef(k).c;u+=n});return {rev:Math.round(rev),cogs:Math.round(cogs),prof:Math.round(rev-cogs),u}}
function shopAutoPlan(after){const s=S.shop;let cost=0;const plan=[];if(!s.auto)return {cost,plan};let room=SHOPCAP[shopLv()]-shopStock();
  let budget=Math.max(1500,shopKeys().reduce((a,k)=>a+shopDemand(k)*shopRec(k).p,0)*.55);
  shopKeys().map(k=>[k,shopDemand(k)*shopRec(k).p]).sort((a,b)=>b[1]-a[1]).forEach(([k])=>{const r=shopRec(k),need=shopDemand(k)*1.6,have=(after?after[k]:r.st)+r.inc;if(have>=need*.8||room<=0)return;let q=SHOPB.find(b=>b>=need-have)||SHOPB[2];if(q>room)q=SHOPB.filter(b=>b<=room).pop();while(q&&shopCost(k,q)>budget)q=SHOPB.filter(b=>b<q).pop();if(!q)return;room-=q;budget-=shopCost(k,q);plan.push([k,q]);cost+=shopCost(k,q)});return {cost,plan}}
/* the real week: sell, deliver, auto-restock, report */
function shopWeek(){const s=shopS();if(!shopLv())return {rev:0,stock:0};let rev=0,cogs=0,u=0,lost=0,best=null,bestV=0,ratioW=0,wSum=0;const after={};
  shopKeys().forEach(k=>{const r=shopRec(k),d=shopDemand(k),want=Math.max(0,Math.round(d*(.85+R()*.3))),n=Math.min(r.st,want);r.lost=want-n;r.st-=n;r.sold=n;rev+=n*r.p;cogs+=n*shopDef(k).c;u+=n;lost+=r.lost;
    if(n*r.p>bestV){bestV=n*r.p;best=k}const rt=r.p/shopFair(k);ratioW+=rt*d;wSum+=d;after[k]=r.st});
  const rt=wSum?ratioW/wSum:1;s.mood=rt>1.6?'angry':rt>1.3?'grumble':rt<.82?'happy':'ok';
  if(rt>1.3){S.fans=clamp(S.fans-(rt>1.6?2:1),0,100);S.log.unshift('Fans grumble about the prices in the club shop.')}else if(rt<.82&&R()<.35)S.fans=clamp(S.fans+1,0,100);
  const auto=shopAutoPlan(after);auto.plan.forEach(([k,q])=>shopRec(k).inc+=q);
  shopKeys().forEach(k=>{const r=shopRec(k);r.st+=r.inc;r.inc=0});
  const bestN=best?(best==='drop'?SHOPD[s.drop.k].n:SHOPI[best].n):'–';
  s.h.push({w:S.week,rev:Math.round(rev),prof:Math.round(rev-cogs),best:bestN,u,lost});if(s.h.length>8)s.h.shift();
  s.bz=(s.bz||0)*.6;if(s.bz<.03)s.bz=0;
  if(s.drop){s.drop.sold2=(s.drop.sold2||0)+s.drop.sold;s.drop.hype*=.72;if(s.drop.hype<.1){const back=Math.round(s.drop.st*SHOPD[s.drop.k].c*.5);S.money+=back;S.log.unshift(`The ${SHOPD[s.drop.k].n.toLowerCase()} is sold out of fashion: ${num(s.drop.sold2)} sold${back?`, leftovers cleared for ${fmt(back)}`:''}.`);if(s.feat==='drop')s.feat='home';s.drop=null;s.lastDrop=S.week}}
  return {rev:Math.round(rev),stock:auto.cost}}
function shopEvent(kind){const s=shopS();if(!shopLv())return;const D=SHOPD[kind];
  if(kind==='promo')s.bz=(s.bz||0)+.6;else if(kind==='champ')s.bz=(s.bz||0)+.8;else if(kind==='derby')s.bz=(s.bz||0)+.35;
  if(s.drop&&s.drop.hype>.5)return;s.drop={k:kind,hype:D.h,st:0,inc:0,p:Math.round(D.f*shopFairMult()),sold:0,lost:0,w:S.week};s.lastDrop=S.week;
  S.log.unshift(`Limited edition: the ${D.n.toLowerCase()} is in the club shop.`);setTimeout(()=>toast(`Limited edition: ${D.n}! Order stock in the club shop.`),1800);shopDispUpd()}
/* economy hooks */
merchWeek=function(){if(!shopLv())return 0;if(SHOP.tick)return SHOP.tick.rev;return shopFc().rev};
{const _w=weekFinance;weekFinance=function(){const n=_w.apply(this,arguments);if(!shopLv()||!S.fin)return n;const v=SHOP.tick?SHOP.tick.stock:(shopS(),shopAutoPlan().cost);if(!v)return n;S.fin.cost['Shop stock']=-v;return n-v}}
{const _t=weekTick;weekTick=function(){try{SHOP.tick=shopWeek()}catch(e){SHOP.tick=null}try{return _t.apply(this,arguments)}finally{SHOP.tick=null;shopDispUpd()}}}
{const _f=finishMatch;finishMatch=function(){let der=false;try{der=typeof rvIsDerbyM==='function'&&rvIsDerbyM()}catch(e){}const r=_f.apply(this,arguments);
  try{if(M&&S.shop&&shopLv()){if(M.h>M.a&&der)shopEvent('derby');else if(M.h-M.a>=3)S.shop.bz=(S.shop.bz||0)+.1}}catch(e){}return r}}
{const _n=newSeason;newSeason=function(){const R0=S.seasonRes;const r=_n.apply(this,arguments);try{if(R0&&R0.res==='up')shopEvent(R0.champ?'champ':'promo');else if(R0&&R0.champ)shopEvent('champ')}catch(e){}return r}}
/* actions */
function shopOrder(k,q){const s=shopS(),cost=shopCost(k,q),room=SHOPCAP[shopLv()]-shopStock();if(q>room){toast('Not enough room in the stockroom');return}
  if(!S.cheat&&S.money<cost){toast('Not enough money');return}if(!S.cheat)S.money-=cost;shopRec(k).inc+=q;toast(`${q} × ${shopDef(k).n} ordered · arrives next week`);hud();save();shopPage()}
function shopCommission(k){const s=shopS(),fee=shopFee();if(s.drop){toast('A limited edition is already on sale');return}if(!S.cheat&&S.money<fee){toast('Not enough money');return}
  if(!S.cheat)S.money-=fee;const D=SHOPD[k];s.drop={k,hype:D.h,st:0,inc:0,p:Math.round(D.f*shopFairMult()),sold:0,lost:0,w:S.week};s.lastDrop=S.week;if(D.fans)S.fans=clamp(S.fans+D.fans,0,100);
  S.log.unshift(`New limited edition: ${D.n}.`);toast(`${D.n} launched. Order stock!`);SHOP.open='drop';hud();save();shopPage();shopDispUpd()}
function shopFee(){return [0,5000,12000,25000][shopLv()]}
function shopSetPrice(k,p){const r=shopRec(k);if(!r)return;const lo=Math.max(1,Math.round(shopDef(k).c*.8)),hi=Math.round(shopFair(k)*2.2);r.p=clamp(Math.round(p),lo,hi);save()}
/* drawing */
function shopShirtPath(g,long){g.beginPath();g.moveTo(150,40);g.lineTo(110,55);if(long){g.lineTo(62,120);g.lineTo(34,330);g.lineTo(88,338);g.lineTo(120,200)}else{g.lineTo(40,110);g.lineTo(80,180);g.lineTo(120,155)}g.lineTo(120,370);g.lineTo(320,370);
  if(long){g.lineTo(320,200);g.lineTo(352,338);g.lineTo(406,330);g.lineTo(378,120)}else{g.lineTo(320,155);g.lineTo(360,180);g.lineTo(400,110)}g.lineTo(330,55);g.lineTo(290,40);g.quadraticCurveTo(220,90,150,40);g.closePath()}
function shopShirt(g,o){const W=440,H=400;g.save();shopShirtPath(g,o.long);g.fillStyle=o.c1;g.fill();g.save();g.clip();g.fillStyle=o.c2;const p=o.pat;
  if(p==='stripes')for(let x=125;x<330;x+=50)g.fillRect(x,0,22,H);else if(p==='hoops')for(let y=80;y<H;y+=62)g.fillRect(0,y,W,26);else if(p==='halves')g.fillRect(220,0,W,H);
  else if(p==='sash'){g.beginPath();g.moveTo(120,60);g.lineTo(170,40);g.lineTo(330,330);g.lineTo(290,370);g.closePath();g.fill()}else if(p==='pin')for(let x=130;x<330;x+=24)g.fillRect(x,0,4,H);
  if(!o.long){g.fillRect(40,100,60,14);g.fillRect(340,100,60,14)}else{g.fillRect(30,310,60,16);g.fillRect(350,310,60,16)}g.restore();
  shopShirtPath(g,o.long);g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();
  if(o.collar){g.fillStyle=o.collar;g.beginPath();g.moveTo(150,40);g.lineTo(220,120);g.lineTo(178,96);g.lineTo(150,40);g.moveTo(290,40);g.lineTo(220,120);g.lineTo(262,96);g.closePath();g.fill()}
  else{g.strokeStyle=o.trim||o.c2;g.lineWidth=9;g.beginPath();g.moveTo(152,44);g.quadraticCurveTo(220,92,288,44);g.stroke()}
  if(o.zip){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=5;g.beginPath();g.moveTo(220,70);g.lineTo(220,370);g.stroke()}
  if(o.gold){g.strokeStyle='#e8b93a';g.lineWidth=7;shopShirtPath(g,o.long);g.stroke()}
  try{drawCrest(g,282,130,o.crest||52,CC[0],CC[1])}catch(e){}
  if(o.star){g.fillStyle='#e8b93a';for(let i=0;i<(o.star|0);i++)shopStar(g,262+i*20,84,9)}
  if(o.heart){g.fillStyle=o.heart;g.beginPath();g.moveTo(220,260);g.bezierCurveTo(150,210,180,160,220,195);g.bezierCurveTo(260,160,290,210,220,260);g.fill()}
  if(o.txt){g.fillStyle=lum(o.c1)>.6?'#1b1b1b':'#fff';g.font='800 40px "Barlow Condensed",Barlow';g.textAlign='center';g.fillText(o.txt,220,250,180)}
  g.restore()}
function shopStar(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function shopLook(k){const K=S.kit,sp=S.spons&&S.spons.main?S.spons.main.n.split(' ')[0].toUpperCase():'';
  if(k==='home')return {c1:K.c1,c2:K.c2,pat:K.pat,txt:sp};
  if(k==='away')return {c1:K.c2,c2:K.c1,pat:'pin',trim:K.c1,txt:sp};
  if(k==='third')return {c1:'#20262e',c2:K.c1,pat:'sash',trim:K.c1};
  if(k==='retro')return {c1:K.c2,c2:K.c1,pat:'hoops',collar:'#f4efe4',crest:44};
  if(k==='kids')return {c1:K.c1,c2:K.c2,pat:K.pat};
  if(k==='jacket')return {c1:CC[0],c2:CC[1],pat:'plain',long:1,zip:1};
  const d=S.shop&&S.shop.drop;const dk=k==='drop'&&d?d.k:k;
  return ({promo:{c1:K.c1,c2:'#e8b93a',pat:'sash',gold:1,star:1},champ:{c1:K.c1,c2:'#e8b93a',pat:'pin',gold:1,star:3},derby:{c1:CC[0],c2:K.c1,pat:'halves',gold:1},
    anniv:{c1:'#efe6d2',c2:K.c1,pat:'hoops',collar:K.c1,crest:44},charity:{c1:'#ffffff',c2:K.c1,pat:'plain',heart:K.c1==='#ffffff'?CC[0]:K.c1},fan:{c1:K.c2,c2:K.c1,pat:'stripes',star:1}})[dk]||{c1:K.c1,c2:K.c2,pat:'plain'}}
function shopDraw(cv,k){const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);const s=Math.min(W/440,H/400);g.save();g.translate((W-440*s)/2,(H-400*s)/2);g.scale(s,s);
  const c1=S.kit.c1,c2=S.kit.c2,a=CC[0],b=CC[1];
  if(['home','away','third','retro','jacket','drop'].includes(k))shopShirt(g,shopLook(k));
  else if(k==='kids'){g.save();g.translate(80,0);g.scale(.64,.64);shopShirt(g,shopLook('kids'));g.restore();g.fillStyle=S.kit.sh||'#1b2229';g.beginPath();g.moveTo(150,262);g.lineTo(290,262);g.lineTo(304,370);g.lineTo(232,370);g.lineTo(220,320);g.lineTo(208,370);g.lineTo(136,370);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=4;g.stroke()}
  else if(k==='scarf'){g.translate(220,200);g.rotate(-.55);const L=380,T=84;for(let i=0;i<10;i++){g.fillStyle=i%2?b:a;g.fillRect(-L/2+i*L/10,-T/2,L/10+1,T)}g.fillStyle='rgba(255,255,255,.85)';g.font='800 34px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle=a;g.lineWidth=5;for(const sx of [-1,1])for(let j=0;j<9;j++){const y=-T/2+6+j*9;g.beginPath();g.moveTo(sx*L/2,y);g.lineTo(sx*(L/2+26),y+(sx>0?2:-2));g.stroke()}g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=4;g.strokeRect(-L/2,-T/2,L,T)}
  else if(k==='cap'){g.fillStyle=a;g.beginPath();g.ellipse(220,230,150,140,0,Math.PI,0);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=4;for(const x of [-60,0,60]){g.beginPath();g.moveTo(220,92);g.quadraticCurveTo(220+x*1.4,160,220+x*2,230);g.stroke()}
    g.fillStyle=b;g.beginPath();g.ellipse(220,238,190,40,0,0,Math.PI);g.fill();g.fillRect(70,224,300,16);g.fillStyle=b;g.beginPath();g.arc(220,92,12,0,7);g.fill();try{drawCrest(g,220,178,70,a,b)}catch(e){}}
  else if(k==='mug'){g.strokeStyle=a;g.lineWidth=30;g.beginPath();g.arc(318,210,62,-1.2,1.2);g.stroke();g.fillStyle='#f4efe4';g.fillRect(100,100,220,250);g.fillStyle=a;g.fillRect(100,100,220,40);g.fillRect(100,318,220,32);g.fillStyle=b;g.fillRect(100,140,220,8);
    g.fillStyle='#d9d2c4';g.beginPath();g.ellipse(210,100,110,20,0,0,7);g.fill();g.fillStyle='#4b3a2c';g.beginPath();g.ellipse(210,100,96,14,0,0,7);g.fill();try{drawCrest(g,210,232,96,a,b)}catch(e){}g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=4;g.strokeRect(100,100,220,250)}
  else if(k==='plush'){const fur='#b9875a';g.fillStyle=fur;for(const x of [150,290]){g.beginPath();g.arc(x,92,36,0,7);g.fill()}g.beginPath();g.ellipse(220,290,110,100,0,0,7);g.fill();g.beginPath();g.arc(220,150,92,0,7);g.fill();
    g.fillStyle='#e9c9a0';g.beginPath();g.ellipse(220,300,62,58,0,0,7);g.fill();g.beginPath();g.ellipse(220,178,42,32,0,0,7);g.fill();g.fillStyle='#1b1b1b';for(const x of [186,254]){g.beginPath();g.arc(x,138,10,0,7);g.fill()}g.beginPath();g.ellipse(220,166,14,10,0,0,7);g.fill();
    g.fillStyle=a;g.fillRect(126,222,188,30);g.fillStyle=b;for(let x=126;x<314;x+=38)g.fillRect(x,222,16,30);g.fillStyle=a;g.fillRect(260,236,30,80);g.fillStyle=fur;for(const x of [150,290]){g.beginPath();g.ellipse(x,370,40,24,0,0,7);g.fill()}}
  else if(k==='ball'){g.fillStyle='#f4f4f2';g.beginPath();g.arc(220,200,160,0,7);g.fill();g.fillStyle=a;const pent=(x,y,r,rot)=>{g.beginPath();for(let i=0;i<5;i++){const t=rot+i*Math.PI*2/5;g.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}g.closePath();g.fill()};
    g.save();g.beginPath();g.arc(220,200,160,0,7);g.clip();pent(220,200,48,-Math.PI/2);for(let i=0;i<5;i++){const t=-Math.PI/2+Math.PI/5+i*Math.PI*2/5;pent(220+Math.cos(t)*150,200+Math.sin(t)*150,48,t+Math.PI)}g.restore();
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=5;g.beginPath();g.arc(220,200,160,0,7);g.stroke();g.fillStyle=b;g.beginPath();g.arc(220,200,20,0,7);g.fill()}
  g.restore()}
/* page */
(function(){const css=`
.shp .hero{position:relative;border-radius:24px;padding:16px;margin:4px 0 10px;overflow:hidden;background:radial-gradient(120% 90% at 20% 10%,var(--sc1a),rgba(255,255,255,.04) 70%);border:1px solid rgba(255,255,255,.1)}
.shp .win{display:flex;gap:12px;align-items:center}
.shp .win canvas{width:132px;height:120px;flex:none;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}
.shp .k{font:700 11px Barlow;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.shp .big{font:800 32px/1 'Barlow Condensed',Barlow;margin:4px 0 2px}
.shp .mid{font:800 20px/1.1 'Barlow Condensed',Barlow}
.shp .mut{color:rgba(255,255,255,.6);font-size:13px}
.shp .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.shp .chip{font:700 12px Barlow;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.1);white-space:nowrap}
.shp .chip.up{color:var(--ok)}.shp .chip.dn{color:var(--acc)}
.shp .cc{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:14px;margin-bottom:10px}
.shp .rep{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.shp .bars{display:flex;align-items:flex-end;gap:8px;height:84px;margin-top:12px}
.shp .bars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px}
.shp .bars i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:rgba(255,255,255,.18);min-height:3px}
.shp .bars div.l i{background:var(--ok)}
.shp .bars em{font:700 10px Barlow;font-style:normal;color:rgba(255,255,255,.6)}.shp .bars small{font:700 10px Barlow;color:rgba(255,255,255,.45)}
.shp .it{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:20px;margin-bottom:8px;overflow:hidden;transition:background .2s}
.shp .it.on{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.18)}
.shp .ith{display:grid;grid-template-columns:62px 1fr auto;gap:10px;align-items:center;width:100%;padding:10px 12px;background:none;border:0;color:#fff;text-align:left;font:inherit}
.shp .ith canvas{width:62px;height:56px}
.shp .ith b{font:700 16px Barlow;display:block}
.shp .ith .m{font-size:12px;color:rgba(255,255,255,.6);margin-top:2px}
.shp .pr{font:800 24px 'Barlow Condensed',Barlow;text-align:right}
.shp .pr small{display:block;font:700 11px Barlow;letter-spacing:.04em}
.shp .stgs{display:flex;gap:4px;margin-top:3px}.shp .stg{display:inline-block;font:800 10px Barlow;letter-spacing:.08em;text-transform:uppercase;padding:3px 7px;border-radius:6px}
.shp .stg.so{background:var(--acc);color:#fff}.shp .stg.in{background:rgba(95,208,255,.2);color:#5fd0ff}.shp .stg.wn{background:rgba(255,196,58,.2);color:var(--warn)}
.shp .itb{padding:0 12px 14px}
.shp .step{display:grid;grid-template-columns:52px 1fr 52px;gap:8px;align-items:center;margin-top:4px}
.shp .step button{height:52px;border-radius:16px;border:0;background:rgba(255,255,255,.12);color:#fff;font:800 26px Barlow}
.shp .step .pv{text-align:center}
.shp .step .pv b{font:800 38px/1 'Barlow Condensed',Barlow;display:block}
.shp input[type=range]{width:100%;margin:12px 0 4px;accent-color:var(--ok);height:28px}
.shp .fc{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0 10px}
.shp .fc div{background:rgba(0,0,0,.22);border-radius:12px;padding:8px;text-align:center}
.shp .fc b{display:block;font:800 19px 'Barlow Condensed',Barlow}
.shp .fc small{font:700 10px Barlow;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.5)}
.shp .ord{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.shp .ord button{min-height:58px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:none;color:#fff;font:800 17px Barlow;line-height:1.1}
.shp .ord button small{display:block;font:600 12px Barlow;color:rgba(255,255,255,.6)}
.shp .ord button:disabled{opacity:.35}
.shp .ghostb{width:100%;min-height:46px;margin-top:8px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:none;color:#fff;font:700 14px Barlow}
.shp .ghostb.on{background:var(--warn);border-color:var(--warn);color:#1b1404}
.shp .cap{height:7px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0 2px}.shp .cap i{display:block;height:100%;background:#5fd0ff;border-radius:4px}
.shp .sw{display:flex;align-items:center;gap:10px;width:100%;padding:12px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:700 15px Barlow;text-align:left;margin-bottom:8px}
.shp .sw span{flex:1}.shp .sw small{display:block;text-transform:none;letter-spacing:0;font:500 12px Barlow;color:rgba(255,255,255,.55)}
.shp .tg{width:46px;height:28px;border-radius:99px;background:rgba(255,255,255,.2);position:relative;flex:none;transition:background .2s}.shp .tg:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s}
.shp .tg.on{background:var(--ok)}.shp .tg.on:after{left:21px}
.shp .drop{position:relative;border-radius:22px;padding:14px;margin-bottom:10px;background:linear-gradient(135deg,rgba(232,185,58,.3),rgba(255,255,255,.04) 60%);border:1px solid rgba(232,185,58,.45)}
.shp .hype{height:8px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:8px 0 2px}.shp .hype i{display:block;height:100%;background:linear-gradient(90deg,#e8b93a,#ff7a5c);border-radius:4px}
.shp .dsg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}
.shp .dsg button{border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.2);color:#fff;padding:8px 4px 10px;font:700 12px/1.2 Barlow}
.shp .dsg canvas{width:72px;height:64px;display:block;margin:0 auto 4px}
.shp .dsg button:disabled{opacity:.4}
.shp .lock{opacity:.45}
.shp .kitb{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#fff;font:700 15px Barlow;text-align:left;margin-top:6px}
.shp .kitb canvas{width:56px;height:50px}.shp .kitb span{flex:1}.shp .kitb small{display:block;text-transform:none;letter-spacing:0;color:rgba(255,255,255,.55);font:500 12px Barlow}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
function shopHex(c,a){const h=(c||'#888').replace('#','');const n=parseInt(h.length===3?h.split('').map(x=>x+x).join(''):h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function shopTitle(){return shopLv()>2?'Megastore':shopLv()>1?'Club shop':'Merch stall'}
function shopItemHtml(k){const d=shopDef(k),r=shopRec(k),fair=shopFair(k),[vt,vc]=shopVerdict(r.p/fair),on=SHOP.open===k,dem=shopDemand(k),margin=Math.round((1-d.c/r.p)*100);
  const so=r.st<=0,low=!so&&r.st+r.inc<dem;const tags=(so?'<span class="stg so">Sold out</span>':low?'<span class="stg wn">Low</span>':'')+(r.inc?`<span class="stg in">+${num(r.inc)}</span>`:'')+(S.shop.feat===k?'<span class="stg wn">Window</span>':'');
  let h=`<div class="it${on?' on':''}" data-shopit="${k}"><button class="ith" data-shop="open:${k}"><canvas data-shopic="${k}" width="124" height="112"></canvas><span><b>${esc(d.n)}</b>${tags?`<div class="stgs">${tags}</div>`:''}<div class="m">Stock ${num(r.st)} · sold ${num(r.sold)} · margin ${margin}%</div></span><span class="pr">£${r.p}<small style="color:${vc}">${vt}</small></span></button>`;
  if(on){const room=SHOPCAP[shopLv()]-shopStock(),lo=Math.max(1,Math.round(d.c*.8)),hi=Math.round(fair*2.2);
    h+=`<div class="itb"><p class="mut" style="margin:0 0 8px">${esc(d.d)} · fans think about <b style="color:#fff">£${fair}</b> is fair · costs you £${d.c}</p>
    <div class="step"><button data-shop="p:${k}:-1">−</button><div class="pv"><b data-shoppv="${k}">£${r.p}</b><small data-shopvt="${k}" style="color:${vc};font:800 12px Barlow;letter-spacing:.08em;text-transform:uppercase">${vt}</small></div><button data-shop="p:${k}:1">+</button></div>
    <input type="range" min="${lo}" max="${hi}" value="${r.p}" data-shoprange="${k}">
    <div class="fc" data-shopfc="${k}">${shopFcCells(k,r.p)}</div>
    <div class="k" style="margin-bottom:6px">Order stock · arrives next week</div><div class="ord">${SHOPB.map((q,i)=>{const c=shopCost(k,q);return `<button data-shop="ord:${k}:${q}" ${q>room||(!S.cheat&&S.money<c)?'disabled':''}>${q}<small>${fmt(c)}${SHOPDISC[i]?` · −${SHOPDISC[i]*100}%`:''}</small></button>`}).join('')}</div>
    <button class="ghostb${S.shop.feat===k?' on':''}" data-shop="win:${k}">${S.shop.feat===k?'In the shop window · +25 % demand':'Put in the shop window'}</button></div>`}
  return h+'</div>'}
function shopFcCells(k,p){const d=shopDef(k),r=shopRec(k),dem=shopDemand(k,p),u=Math.min(Math.round(dem),r.st+r.inc),wk=dem>0?(r.st+r.inc)/dem:9;
  return `<div><b>${num(Math.round(dem))}</b><small>Demand / wk</small></div><div><b style="color:${p>d.c?'var(--ok)':'var(--acc)'}">${fmt(Math.round(Math.min(Math.round(dem),r.st)*(p-d.c)))}</b><small>Profit / wk</small></div><div><b style="color:${wk<1?'var(--acc)':wk<2?'var(--warn)':'#fff'}">${wk>8?'8+':wk.toFixed(1)}</b><small>Weeks stock</small></div>`}
function shopPage(){const s=shopS();if(!shopLv()){toast('Build the merch stall first');return}const fc=shopFc(),last=s.h[s.h.length-1],cap=SHOPCAP[shopLv()],used=shopStock();
  const f=shopForm(),feat=s.feat&&(s.feat==='drop'?s.drop:s.it[s.feat])?s.feat:'home',fd=shopDef(feat),fr=shopRec(feat);
  const mood={angry:['Fans are angry about prices','dn'],grumble:['Fans grumble about prices','dn'],happy:['Fans love the prices','up'],ok:['Prices feel fair','']}[s.mood||'ok'];
  const lgm=({5:1,4:1.25,3:1.6,2:2.1,1:2.8})[lvl()];
  const hist=s.h.slice(-6),mx=Math.max(1,...hist.map(x=>x.rev));
  const sold=shopKeys().filter(k=>shopRec(k).st<=0).length;
  const y0=(document.querySelector('#sheet .card')||{}).scrollTop||0;
  let h=`<div class="shp" style="--sc1a:${shopHex(CC[1]==='#ffffff'?CC[0]:CC[1],.38)}"><h2>${shopTitle()}</h2><p class="sub">Set prices, order stock and get the town into your shirts.</p>
  <div class="hero"><div class="win"><canvas data-shopic="${feat}" width="264" height="240"></canvas><div><div class="k">In the window</div><div class="mid">${esc(fd.n)}</div><div class="mut">£${fr.p} · ${num(fr.st)} in stock</div>
   <div class="k" style="margin-top:12px">This week</div><div class="big" style="color:var(--ok)">${fmt(fc.rev)}</div><div class="mut">profit ~${fmt(fc.prof)} · ${num(fc.u)} items</div></div></div>
   <div class="chips"><span class="chip">Fans ${S.fans}</span><span class="chip">Kit ${kitScore()}</span><span class="chip ${f>0?'up':f<0?'dn':''}">Form ${f>0?'▲':f<0?'▼':'–'}</span><span class="chip">League ×${lgm}</span>${s.bz?`<span class="chip up">Buzz +${Math.round(s.bz*100)}%</span>`:''}<span class="chip ${mood[1]}">${mood[0]}</span>${sold?`<span class="chip dn">${sold} sold out</span>`:''}</div></div>`;
  // limited edition
  if(s.drop){const D=SHOPD[s.drop.k];h+=`<div class="drop"><div class="k" style="color:#e8b93a">Limited edition · week ${S.week-s.drop.w+1}</div><div class="mid" style="margin-top:2px">${esc(D.n)}</div><div class="mut">${esc(D.d)}</div><div class="hype"><i style="width:${Math.min(100,s.drop.hype/1.5*100)}%"></i></div><div class="mut" style="font-size:11px">Hype fades every week · ${num((s.drop.sold2||0))} sold so far</div></div>${shopItemHtml('drop')}`}
  else{const wait=Math.max(0,(s.lastDrop||0)+4-S.week),fee=shopFee();h+=`<div class="cc"><div class="k">Limited edition</div><div class="mid" style="margin-top:2px">Launch a special shirt</div><div class="mut">Hype sells, then fades. Promotion and derby wins create their own. Design fee ${fmt(fee)}.</div>
    <div class="dsg">${['anniv','charity','fan'].map(k=>`<button data-shop="com:${k}" ${wait||(!S.cheat&&S.money<fee)?'disabled':''}><canvas data-shopdz="${k}" width="144" height="128"></canvas>${esc(SHOPD[k].n.replace(' shirt',''))}</button>`).join('')}</div>${wait?`<div class="mut" style="margin-top:8px">Next design in ${wait} week${wait>1?'s':''}.</div>`:''}</div>`}
  // report
  h+=`<div class="cc"><div class="k">Last week</div>${last?`<div class="rep" style="margin-top:6px"><div><div class="big">${fmt(last.rev)}</div><div class="mut">revenue · ${num(last.u)} items</div></div><div><div class="big" style="color:${last.prof>=0?'var(--ok)':'var(--acc)'}">${fmt(last.prof)}</div><div class="mut">profit</div></div></div>
    <div class="mut" style="margin-top:8px">Best seller: <b style="color:#fff">${esc(last.best)}</b>${last.lost?` · <span style="color:var(--acc)">${num(last.lost)} sales missed (sold out)</span>`:''}</div>
    <div class="bars">${hist.map((x,i)=>`<div class="${i===hist.length-1?'l':''}"><em>${x.rev>=1000?Math.round(x.rev/1000)+'k':x.rev}</em><i style="height:${Math.max(3,Math.round(x.rev/mx*48))}px"></i><small>W${x.w}</small></div>`).join('')}</div>`:'<div class="mut" style="margin-top:6px">No sales week yet. Your first report comes on Monday.</div>'}</div>`;
  // catalogue
  h+=`<div class="gl"><span>Catalogue</span><span>${num(used)} / ${num(cap)} in stockroom</span></div><div class="cap"><i style="width:${Math.min(100,used/cap*100)}%"></i></div>
  <button class="sw" data-shop="auto" style="margin-top:10px"><span>Auto-restock<small>The shop manager reorders when stock runs low · paid weekly</small></span><i class="tg${s.auto?' on':''}"></i></button>`;
  h+=SHOPK.filter(shopUnlocked).map(shopItemHtml).join('');
  const locked=SHOPK.filter(k=>!shopUnlocked(k));if(locked.length)h+=`<div class="gl">Unlock with a bigger shop</div>`+locked.map(k=>`<div class="it lock"><div class="ith"><canvas data-shopic="${k}" width="124" height="112"></canvas><span><b>${esc(SHOPI[k].n)}</b><div class="m">${SHOPI[k].lv===2?'Club shop (level 2)':'Megastore (level 3)'}</div></span><span class="pr">🔒</span></div></div>`).join('');
  h+=`<div class="gl">Kit</div><button class="kitb" data-shop="kit"><canvas data-shopic="home" width="112" height="100"></canvas><span>Kit designer<small>Design score ${kitScore()} · a fresh design sells more shirts</small></span><i style="font-size:22px;font-style:normal">›</i></button>
  <button class="btn ghost" data-close>Close</button></div>`;
  const wasOn=PAGE.on&&sheet.classList.contains('on');
  openPage(h,{back:'Grounds',scene:wasOn?undefined:sceneAt(-50,40,{el:.8,zoom:.42,frac:.2})});
  document.querySelectorAll('#sheet [data-shopic]').forEach(c=>shopDraw(c,c.dataset.shopic));
  document.querySelectorAll('#sheet [data-shopdz]').forEach(c=>{const g=c.getContext('2d');g.save();const sc=Math.min(c.width/440,c.height/400);g.translate((c.width-440*sc)/2,0);g.scale(sc,sc);shopShirt(g,shopLook(c.dataset.shopdz));g.restore()});
  if(wasOn){const cd=document.querySelector('#sheet .card');if(cd)cd.scrollTop=y0}if(SHOP.scrollTo){const el=document.querySelector(`#sheet [data-shopit="${SHOP.scrollTo}"]`);SHOP.scrollTo=null;if(el)el.scrollIntoView({block:'nearest',behavior:'smooth'})}}
function shopLive(k,p){const d=shopDef(k),fair=shopFair(k),[vt,vc]=shopVerdict(p/fair),pv=document.querySelector(`[data-shoppv="${k}"]`),vtE=document.querySelector(`[data-shopvt="${k}"]`),fc=document.querySelector(`[data-shopfc="${k}"]`);
  if(pv)pv.textContent='£'+p;if(vtE){vtE.textContent=vt;vtE.style.color=vc}if(fc)fc.innerHTML=shopFcCells(k,p)}
document.addEventListener('input',e=>{const r=e.target.closest&&e.target.closest('[data-shoprange]');if(!r)return;shopLive(r.dataset.shoprange,+r.value)},true);
document.addEventListener('change',e=>{const r=e.target.closest&&e.target.closest('[data-shoprange]');if(!r)return;shopSetPrice(r.dataset.shoprange,+r.value);shopPage();shopDispUpd()},true);
document.addEventListener('click',e=>{
  if(SHOP.kitFrom){const ka=e.target.closest('#sheet [data-kapply]'),kc=e.target.closest('#sheet [data-close]');
    if(ka){e.preventDefault();e.stopPropagation();S.kit=Object.assign({},KDRAFT);S.kitWeek=S.week;S.teams[0].c1=S.kit.c1;S.teams[0].c2=S.kit.c2;for(const k in KITC)delete KITC[k];respawnPlayers();S.fans=clamp(S.fans+2,0,100);toast('New kit! The fans want it.');KDRAFT=null;SHOP.kitFrom=false;save();shopPage();shopDispUpd();return}
    if(kc&&document.querySelector('#kitcv')){e.preventDefault();e.stopPropagation();SHOP.kitFrom=false;KDRAFT=null;shopPage();return}}
  const b=e.target.closest('#sheet [data-shop]');if(!b)return;e.preventDefault();e.stopPropagation();const [a,k,v]=b.dataset.shop.split(':');shopS();
  if(a==='open'){SHOP.open=SHOP.open===k?null:k;SHOP.scrollTo=SHOP.open;shopPage();return}
  if(a==='p'){const r=shopRec(k);const st=shopFair(k)>=40?(+v)*1:(+v);shopSetPrice(k,r.p+st);shopPage();shopDispUpd();return}
  if(a==='ord')return shopOrder(k,+v);
  if(a==='win'){S.shop.feat=k;save();shopPage();shopDispUpd();return}
  if(a==='auto'){S.shop.auto=!S.shop.auto;save();shopPage();return}
  if(a==='com')return shopCommission(k);
  if(a==='kit'){SHOP.kitFrom=true;KDRAFT=null;kitSheet();return}},true);
/* context bar */
{const _x=ctxFor;ctxFor=function(t){const c=_x.apply(this,arguments);if(c&&t&&t.key==='fanshop'&&shopLv()){shopS();const fc=shopFc(),so=shopKeys().filter(k=>shopRec(k).st<=0).length;
  c.sub=`~${fmt(fc.rev)} sales this week${so?` · ${so} sold out`:''}${S.shop.drop?' · limited edition on sale':''}`;c.acts=c.acts.filter(a=>a[0]!=='shop');c.acts.unshift(['shop','Shop','Merch & prices',false]);c.main='shop';if(c.acts.length>4)c.acts=c.acts.slice(0,4)}return c}}
{const _d=doAct;doAct=function(a){if(a==='shop'){if(PAUSE)return;return shopPage()}return _d.apply(this,arguments)}}
/* grounds: shop-window display board showing the featured item */
function shopDispDraw(){const D=SHOP.disp;if(!D||!S.shop)return;const cv=D.cv,g=cv.getContext('2d'),W=cv.width,H=cv.height,k=S.shop.feat&&shopDef(S.shop.feat)&&shopRec(S.shop.feat)?S.shop.feat:'home';
  g.fillStyle=CC[0];g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(10,10,W-20,H-20);
  const ic=document.createElement('canvas');ic.width=220;ic.height=200;shopDraw(ic,k);g.drawImage(ic,18,26,W-36,(W-36)*200/220);
  g.fillStyle='#fff';g.textAlign='center';g.font='800 30px "Barlow Condensed",Barlow';g.fillText(shopDef(k).n.toUpperCase(),W/2,H-62,W-24);
  g.fillStyle=CC[1]==='#ffffff'||lum(CC[1])>.35?CC[1]:'#ffc43a';g.font='800 46px "Barlow Condensed",Barlow';g.fillText(shopRec(k).st>0?'£'+shopRec(k).p:'SOLD OUT',W/2,H-16,W-24);D.tex.needsUpdate=true}
function shopDispUpd(){try{shopDispDraw()}catch(e){}}
{const _b=buildDynamic;buildDynamic=function(){const r=_b.apply(this,arguments);SHOP.disp=null;try{const L=S.up.fanshop||0;if(L&&T.sites&&T.sites.fanshop){shopS();
  const front=L>=3?43.5:L===2?42.5:41.5,x=-50-(L>=3?6.4:L===2?4.6:4),z=front+(L>=2?1.1:1.3);const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=.45;G.scale.setScalar(1.2);T.dyn.add(G);
  const frame=LM(CC[0]),dk=LM('#2b3238');for(const sx of [-.75,.75])mesh(new THREE.BoxGeometry(.12,2.6,.12),dk,sx,1.3,0,{par:G,noCast:true});mesh(new THREE.BoxGeometry(1.9,2.2,.14),frame,0,1.75,-.02,{par:G});
  const cv=document.createElement('canvas');cv.width=200;cv.height=232;const tex=new THREE.CanvasTexture(cv);const pl=mesh(new THREE.PlaneGeometry(1.7,1.98),new THREE.MeshBasicMaterial({map:tex}),0,1.75,.06,{par:G,noCast:true});pl.userData.noBake=true;
  SHOP.disp={cv,tex};shopDispDraw();G.traverse(m=>{if(m.isMesh){m.userData.site='fanshop';m.userData.noBake=true}});G.userData.dyn=true;G.userData.noBake=true;T.pick.push(G);T.solid.push(Object.assign([x-.9,z-.4,x+.9,z+.4],{dyn:1}))}}catch(e){}return r}}
