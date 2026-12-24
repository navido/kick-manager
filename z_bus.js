/* ===== Drive the team bus through the town. Road works, late players, a plane that waits for nobody (z_bus.js) ===== */
function bzMap(){if(MG.bz)return MG.bz;const V=new Map(),k=(i,j)=>i+','+j,X0=30,Z0=110,St=40,ok=[],has=(d,v,a,b)=>T.roads.some(s=>s.dir===d&&Math.abs(s.v-v)<.5&&a>=s.u0-7&&b<=s.u1+7);
  const E=(a,b)=>{V.has(a)||V.set(a,new Set());V.has(b)||V.set(b,new Set());V.get(a).add(b);V.get(b).add(a)};
  for(let i=0;i<=8;i++)for(let j=-2;j<=4;j++){const x=X0+i*St,z=Z0+j*St;if(i<8&&(has(0,z,x,x+St)||j===0&&i<2)&&(j>=0||i>=2))E(k(i,j),k(i+1,j));if(j<4&&(has(1,x,z,z+St)||!i&&!j)&&(j>=0||i>=2))E(k(i,j),k(i,j+1))}
  return MG.bz={V,k,xy:n=>{const [i,j]=n.split(',').map(Number);return [X0+i*St,Z0+j*St]}}}
function bzPath(a,b,closed){const {V}=bzMap(),pr=new Map([[a,null]]),q=[a];while(q.length){const n=q.shift();if(n===b)break;[...V.get(n)].forEach(m=>{if(pr.has(m)||closed.has(n+'|'+m)||closed.has(m+'|'+n))return;pr.set(m,n);q.push(m)})}if(!pr.has(b))return null;const L=[];for(let n=b;n;n=pr.get(n))L.unshift(n);return L}
function mgBus(o){const Z=bzMap(),fly=apFly(),g={kind:'bus',cine:o.cine,done:o.done,objs:[],v:0,a:0,bump:0,on:[],
  init(){const B=g.B=T.busG;WATCH=[];resetBus();B.visible=true;busMarker(B,true);MG.bh=MG.bh||gb_layout().B.filter(q=>q[4]>9);B.position.set(30,0,66);g.a=0;B.rotation.y=0;g.vis=MOVERS;MOVERS=[];
    g.dest=fly?[402,110]:[350,110];g.dn='8,0';const r=Math.random;g.cl=new Set();
    /* the direct road is dug up in two or three places */
    const cand=[2,3,4,5,6,7].sort(()=>r()-.5).slice(0,3).map(i=>Z.k(i,0)+'|'+Z.k(i+1,0)),extra=[...Z.V.keys()].filter(n=>+n.split(',')[1]>0).sort(()=>r()-.5).slice(0,3).map(n=>n+'|'+[...Z.V.get(n)][0]);
    [...cand,...extra].forEach(e=>{g.cl.add(e);if(!bzPath('0,0',g.dn,g.cl))g.cl.delete(e)});g.cl.forEach(e=>{const [a,b]=e.split('|').map(Z.xy);g.works((a[0]+b[0])/2,(a[1]+b[1])/2,a[0]!==b[0])});
    /* two players overslept */
    const P=S.players.filter(p=>!p.inj).sort(()=>r()-.5).slice(0,2),nodes=[...Z.V.keys()].filter(n=>{const [i,j]=n.split(',').map(Number);return i>=2&&i<=7&&j>=1&&j<=3&&Z.V.get(n).size>2&&bzPath('0,0',n,g.cl)}).sort(()=>r()-.5);let n1=nodes[0],n2=nodes.find(n=>Math.abs(+n.split(',')[0]-+n1.split(',')[0])>=2)||nodes[1];
    if(+n1.split(',')[0]>+n2.split(',')[0])[n1,n2]=[n2,n1];g.stop=[n1,n2].map((n,i)=>{const [x,z]=Z.xy(n),e=mgAct({x:x+5.4,z:z-5.6,look:kitLook(P[i])});e.act='cheer';e.faceTo=[x,z];const rg=mgRing('#ffc43a',4.4,5.2);rg.position.set(x,.09,z);rg.material.depthTest=true;return {n,x,z,e,rg,nm:mgLast(P[i].name)}});
    const L=(a,b)=>(bzPath(a,b,g.cl)||[]).length*40;g.left=Math.round((L('0,0',n1)+L(n1,n2)+L(n2,g.dn)+60)/15+(fly?24:19));g.t0=g.left;
    const fr=mgRing('#5cf2a0',5,6);fr.position.set(g.dest[0],.09,g.dest[1]);fr.material.depthTest=true;g.fin=fr;
    /* road arrows */const s=new THREE.Shape();s.moveTo(0,1.1);s.lineTo(1.15,-.35);s.lineTo(.55,-.35);s.lineTo(0,.3);s.lineTo(-.55,-.35);s.lineTo(-1.15,-.35);const cg=new THREE.ShapeGeometry(s);cg.rotateX(-Math.PI/2);cg.rotateY(Math.PI);g.ch=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({color:mgC('#ffb300'),toneMapped:false,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}),90);g.ch.frustumCulled=false;g.ch.renderOrder=3;g.ch.userData.noBake=1;T.sc.add(g.ch);g.objs.push(g.ch);
    /* traffic */const ks=[...Z.V.keys()].filter(n=>+n.split(',')[0]>=2);g.cars=Array.from({length:9},(_,i)=>{const m=carMesh(CARTYPES[1][i%6],CARCOLS[1][i%CARCOLS[1].length]);m.traverse(q=>{q.userData.noBake=1;q.userData.keep=1});T.sc.add(m);g.objs.push(m);const a=ks[Math.floor(r()*ks.length)],b=[...Z.V.get(a)].filter(x=>!g.shut(a,x))[0]||a;return {m,a,b,u:r(),v:7+r()*3,s:1}});
    mgText(fly?'Take the team to the airport':'Take the team to the motorway','');mgHint('Hold a finger on the screen and push it where the bus should go. Follow the arrows.');mgBig(`${g.stop[0].nm} and ${g.stop[1].nm} overslept`,'#ffc43a',2600);mgQ('.mgbig').style.fontSize='30px';g.pt=0;g.cam(1)},
  shut(a,b){return g.cl.has(a+'|'+b)||g.cl.has(b+'|'+a)},
  works(x,z,h){const G=new THREE.Group(),w=LM('#f4f4f0'),r=LM('#e5482d'),d=LM('#6b4d30');for(const s of [-1,1]){for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1.4,.42,.16),i%2?w:r);m.position.set((i-2.5)*1.4,1,s*6);G.add(m)}for(const q of [-3.4,3.4]){const l=new THREE.Mesh(new THREE.BoxGeometry(.18,1.2,.5),w);l.position.set(q,.6,s*6);G.add(l)}for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.42,1,8),r);c.position.set((i-1)*2.8,.5,s*8.4);G.add(c)}}
    const p=new THREE.Mesh(new THREE.BoxGeometry(6.6,.1,8),d);p.position.y=.06;G.add(p);const hp=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),LM('#8a6540'));hp.scale.y=.6;hp.position.set(1.5,.4,1);G.add(hp);G.position.set(x,0,z);if(h)G.rotation.y=Math.PI/2;G.traverse(m=>{m.castShadow=true;m.userData.noBake=1});T.sc.add(G);g.objs.push(G);(g.wk=g.wk||[]).push([x-(h?9.5:4),z-(h?4:9.5),x+(h?9.5:4),z+(h?4:9.5)])},
  /* may the bus stand here? */
  ok(x,z){if(x>25.4&&x<34.6&&z>60&&z<114)return true;const m=4.3;if(fly&&z>110-m&&z<110+m&&x>345&&x<408)return true;if(g.wk&&g.wk.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]))return false;
    const i=Math.round((x-30)/40),j=Math.round((z-110)/40),dx=x-(30+i*40),dz=z-(110+j*40),n=Z.k(i,j);if(!Z.V.has(n))return false;const V=Z.V.get(n);if(Math.abs(dx)<=m&&Math.abs(dz)<=m)return true;
    if(Math.abs(dz)<=m&&V.has(Z.k(i+Math.sign(dx),j)))return true;return Math.abs(dx)<=m&&V.has(Z.k(i,j+Math.sign(dz)))},
  ptr(k,x,y){if(k==='d'){g.j0=[x,y];g.j=null}else if(k==='m'&&g.j0){const dx=x-g.j0[0],dy=y-g.j0[1],l=Math.hypot(dx,dy);g.j=l>10?[dx,dy,Math.min(1,l/60)]:null;if(l>70){g.j0=[x-dx/l*70,y-dy/l*70]}}else{g.j0=g.j=null}},
  goal(){const s=g.stop.find(q=>!q.got);return s?[s.x,s.z,s.n]:[g.dest[0],g.dest[1],g.dn]},
  near(x,z){return Z.k(clamp(Math.round((x-30)/40),0,8),clamp(Math.round((z-110)/40),-2,4))},
  route(){const p=g.B.position,[gx,gz,gn]=g.goal();/* on the last road there is no way back over the crossing */const last=gn===g.dn&&g.stop.every(q=>q.got)&&p.x>344&&Math.abs(p.z-110)<8;let L=null,best=1e9;/* start with the end of this street that gives the shorter way */
    const i=(p.x-30)/40,j=(p.z-110)/40,I=[Math.floor(i+.02),Math.ceil(i-.02)],J=[Math.floor(j+.02),Math.ceil(j-.02)],c=new Set();I.forEach(a=>J.forEach(b=>c.add(Z.k(a,b))));if(p.z<106)c.clear(),c.add('0,0');if(p.x>352)c.clear(),c.add('8,0');
    c.forEach(n=>{if(!Z.V.has(n))return;const q=Z.xy(n);if(Math.min(Math.abs(q[0]-p.x),Math.abs(q[1]-p.z))>6)return;const w=bzPath(n,gn,g.cl);if(!w)return;let blocked=false;if(g.wk)g.wk.forEach(b=>{const mx=(b[0]+b[2])/2,mz=(b[1]+b[3])/2;if(Math.abs(mx-(p.x+q[0])/2)<20&&Math.abs(mz-(p.z+q[1])/2)<8&&(mx-p.x)*(mx-q[0])<0||Math.abs(mz-(p.z+q[1])/2)<20&&Math.abs(mx-(p.x+q[0])/2)<8&&(mz-p.z)*(mz-q[1])<0)blocked=true});if(blocked)return;const d=Math.hypot(q[0]-p.x,q[1]-p.z)+(w.length-1)*40;if(d<best){best=d;L=w}});
    const P=[[p.x,p.z],...(last?[]:L||[g.near(p.x,p.z)]).map(Z.xy)];if(Math.hypot(P[P.length-1][0]-gx,P[P.length-1][1]-gz)>2)P.push([gx,gz]);g.P=P;
    const O=new THREE.Object3D();let c2=0;for(let i=1;i<P.length&&c2<90;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],l=Math.hypot(bx-ax,bz-az),a=Math.atan2(bx-ax,bz-az);for(let d=i===1?8:4;d<l-2&&c2<90;d+=5.5){O.position.set(ax+(bx-ax)*d/l,.075,az+(bz-az)*d/l);O.rotation.y=a;O.updateMatrix();g.ch.setMatrixAt(c2++,O.matrix)}}g.ch.count=c2;g.ch.instanceMatrix.needsUpdate=true},
  cam(f){const p=g.B.position,k=f?1:.12,tx=p.x+Math.sin(g.a)*g.v*.55,tz=p.z+Math.cos(g.a)*g.v*.4;g.cx=lerp(g.cx===undefined?tx:g.cx,tx,k);g.cz=lerp(g.cz===undefined?tz:g.cz,tz,k);mgCam(g.cx,g.cz,0,1.28,mgZoom(50,0))},
  tick(dt){const B=g.B,p=B.position;if(g.st==='end'){g.q+=dt;if(g.q>1.6)g.finish();return}
    g.left-=dt;const s=Math.max(0,Math.ceil(g.left));mgScore(`<span style="color:${s<10?'#ff9c8f':'#fff'}">${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</span>`);
    let th=0;if(g.j){let w=Math.atan2(g.j[0],g.j[1]);/* straight streets: snap to the nearest direction */const q=Math.round(w/(Math.PI/2))*(Math.PI/2);if(Math.abs(w-q)<.5)w=q;let d=Math.atan2(Math.sin(w-g.a),Math.cos(w-g.a));const tr=(2.5+g.v*.03)*dt;g.a+=clamp(d,-tr,tr);th=g.j[2]*(Math.abs(d)>.6?.5:1);
        /* pull gently towards the lane */if(Math.abs(d)<.3){const ax=Math.abs(Math.sin(g.a))>.7,c=ax?Math.round((p.z-110)/40)*40+110:Math.round((p.x-30)/40)*40+30,off=c-(ax?p.z:p.x);if(Math.abs(off)<8){const m=clamp(off,-3.2*dt,3.2*dt);if(ax)p.z+=m;else p.x+=m}}}
    const vm=23*th;g.v+=clamp(vm-g.v,-(g.j?26:14)*dt,13*dt);const nx=p.x+Math.sin(g.a)*g.v*dt,nz=p.z+Math.cos(g.a)*g.v*dt;
    if(g.ok(nx,nz)){p.x=nx;p.z=nz}else{const hv=g.v;if(g.ok(nx,p.z)&&Math.abs(Math.sin(g.a))>.25){p.x=nx;g.v*=1-2.2*dt}else if(g.ok(p.x,nz)&&Math.abs(Math.cos(g.a))>.25){p.z=nz;g.v*=1-2.2*dt}else{g.v*=.25;if(hv>9)g.hit()}}
    B.rotation.y=g.a;p.y=g.v>1?Math.abs(Math.sin(g.t*17))*.03:0;if(g.v>4&&g.t>4)mgHint('');
    g.cars.forEach(c=>{const A=Z.xy(c.a),E=Z.xy(c.b),dx=E[0]-A[0],dz=E[1]-A[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,x=A[0]+dx*c.u-uz*2.1,z=A[1]+dz*c.u+ux*2.1;const fx=p.x-x,fz=p.z-z,ah=fx*ux+fz*uz,sd=Math.abs(-fx*uz+fz*ux),busy=ah>0&&ah<13&&sd<3.4;c.s+=((busy?0:1)-c.s)*Math.min(1,dt*5);c.u+=c.v*c.s*dt/L;
      c.m.position.set(x,0,z);c.m.rotation.y=Math.atan2(ux,uz);if(Math.abs(fx*ux+fz*uz)<6.2&&sd<2.3&&g.v>5&&!(c.h>g.t)){c.h=g.t+2;g.v*=.3;g.hit()}
      if(c.u>=1){const n=[...Z.V.get(c.b)].filter(m=>m!==c.a&&!g.shut(c.b,m)),b=n[Math.floor(Math.random()*n.length)]||c.a;c.a=c.b;c.b=b;c.u=0}});
    g.stop.forEach(q=>{q.rg.visible=!q.got;if(!q.got){q.rg.scale.setScalar(1+Math.sin(g.t*5)*.06);if(Math.hypot(p.x-q.x,p.z-q.z)<7.5&&g.v<24){q.got=1;q.e.G.visible=false;mgBig(`${q.nm} is on board`,'#5cf2a0',1300);tone(660,.18,{type:'triangle',v:.08});tone(880,.22,{type:'triangle',v:.08,at:.12});g.pt=0}}});
    const all=g.stop.every(q=>q.got);g.fin.visible=all;g.fin.scale.setScalar(1+Math.sin(g.t*5)*.06);
    if(all&&Math.hypot(p.x-g.dest[0],p.z-g.dest[1])<8){g.win=1;g.over(fly?'Boarding complete!':'On the road!','#5cf2a0')}else if(g.left<=0)g.over(fly?'The plane had to wait':'You are late','#ff9c8f');
    /* a yellow outline only while a tall house hides the bus */if(B.userData.mk)B.userData.mk.visible=MG.bh.some(q=>Math.abs(p.x-q[0])<q[2]/2+1&&p.z>q[1]-q[3]/2-q[4]*.3&&p.z<q[1]+q[3]/2);
    if((g.pt-=dt)<=0){g.pt=.25;g.route()}g.cam()},
  hit(){g.bump++;CAM.shake=.35;noise(.22,{ft:'lowpass',f:500,v:.2});tone(300,.3,{type:'square',v:.03,lp:900});if(navigator.vibrate)navigator.vibrate(40);mgText(fly?'Take the team to the airport':'Take the team to the motorway',`${g.bump} ${g.bump>1?'bumps':'bump'}`)},
  over(t,c){g.st='end';g.q=0;g.v=0;mgBig(t,c,1600);if(g.win)SFX.done();else SFX.groan()},
  free(){mgQ('.mgbig').style.fontSize='';busMarker(g.B,false);if(!g.cine)resetBus()},
  quit(){if(g.cine){g.res={skip:1};mgEnd()}else mgEnd()},
  finish(){const s=Math.max(0,Math.ceil(g.left)),w=!!g.win;g.res={win:w,left:s,bump:g.bump};const nb=w&&mgBest('bus',s);mgEnd();if(!g.cine)mgPay('bus','c',w?clamp(1-g.bump*.12,.4,1):0,w?`Arrived with ${s} s left`:'Too late this time',(g.bump?`${g.bump} ${g.bump>1?'bumps':'bump'}`:'Smooth ride')+(nb?' · New record':''));else save()}};return mgBegin(g)}
/* ---- the real trip: take the wheel ---- */
{const b=document.createElement('button');b.id='cineDrive';b.textContent='Drive yourself';$('#app').appendChild(b);
 const st=document.createElement('style');st.textContent=`#cineDrive{position:absolute;right:12px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:7;display:none;min-height:44px;margin-bottom:-4px;padding:0 16px;border:0;border-radius:22px;background:#ffc43a;color:#1c1405;font:800 15px Barlow;touch-action:manipulation}`;document.head.appendChild(st);
 const can=()=>{const C=CINE;return !!C&&!MG.on&&(C.kind==='air'&&C.ph<=1||C.kind==='trip'&&!C.home&&C.phase<=1&&T.busG&&T.busG.position.x<120)};
 setInterval(()=>{const v=can()?'block':'none';if(b.style.display!==v)b.style.display=v},200);
 b.addEventListener('click',e=>{e.stopPropagation();const C=CINE;if(!can())return;b.style.display='none';const air=C.kind==='air';WATCH=[];MOVERS=MOVERS.filter(m=>m.g!==T.busG);(air?C.squad:S.players.map(p=>T.pl[p.id])).forEach(x=>x&&hideEnt(x,-200,60));if(air)apOver({on:0,f:0});
   mgBus({cine:1,done:r=>{if(r&&r.win){S.moral=clamp(S.moral+3,0,100);const f=r.bump<2?4:1;S.players.forEach(p=>{p.fit=Math.min(100,p.fit+f)});setTimeout(()=>{const w=()=>{if(CINE||PAUSE||M){setTimeout(w,600);return}flow({title:'You drove the bus yourself',sub:`${r.left} s to spare, ${r.bump?r.bump+(r.bump>1?' bumps':' bump'):'a smooth ride'}`,rows:[['Morale +3','#5fe3a1'],[`Fitness +${f}`,'#5fe3a1']],ms:3600})};w()},900)}
     if(CINE!==C)return;if(air){C.last=performance.now();C.ph=APH.findIndex(a=>a[0]==='gate');C.q=0;CAM.el=.6155;C.z=.95;apEnter(C)}else endCine()}})})}
{const _t=tickCine;tickCine=function(){if(MG.on)return;return _t.apply(this,arguments)}}
