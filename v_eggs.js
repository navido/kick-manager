
/* Easter eggs: the sign, the staff circle, the documentary crew, the investors, the mascot */
function eggBuild(){// called from buildDynamic: visuals that belong to egg states
  if(S.believe){const k=T.sites.kabine;if(k){const tx=cvTex(256,96,(g,w,h)=>{g.fillStyle='#f3ead2';g.fillRect(0,0,w,h);g.strokeStyle='#c9b98f';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);
      g.fillStyle='#1f3f8a';g.font="italic 800 58px 'Barlow Condensed'";g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2+2);g.rotate(-.035);g.fillText('BELIEVE',0,0);g.restore()});
    const m=dm(new THREE.PlaneGeometry(3.2,1.2),new THREE.MeshLambertMaterial({map:tx}),k.x+4.2,2.2,k.z-2.4+.05,{noCast:true});m.userData.egg='believe';m.userData.noBake=1;
    for(const dx of [-1.3,1.3]){const n=dm(new THREE.CylinderGeometry(.06,.06,.12,6),LM('#8a6a3a'),k.x+4.2+dx,2.75,k.z-2.4+.08,{noCast:true});n.rotation.x=Math.PI/2;n.userData.noBake=1}}}
  if(S.docu>0){const G=new THREE.Group();G.position.set(-30,0,-14);G.rotation.y=-.5;G.userData.noBake=1;T.dyn.add(G);
    mesh(new THREE.BoxGeometry(5.6,2.6,2.3),LM('#f2f2f0'),0,1.6,0,{par:G});mesh(new THREE.BoxGeometry(1.6,1.8,2.2),LM('#2b3238'),2.9,1.2,0,{par:G});
    for(const x of [-1.8,1.8])for(const z of [-1.1,1.1]){const w=mesh(new THREE.CylinderGeometry(.42,.42,.3,12),LM('#1a1a1a'),x,.42,z,{par:G});w.rotation.x=Math.PI/2}
    mesh(new THREE.CylinderGeometry(.05,.05,1.6,6),LM('#888'),-1.4,3.7,0,{par:G});const dish=mesh(new THREE.SphereGeometry(.7,14,8,0,Math.PI*2,0,Math.PI/2.6),LM('#e9e9e9'),-1.4,4.5,0,{par:G});dish.rotation.x=-.9;
    mesh(new THREE.PlaneGeometry(4,.8),new THREE.MeshBasicMaterial({map:signTex('● ON AIR','#c0262d','#fff',256,52)}),0,2.2,1.17,{par:G,noCast:true})}
  if(S.invest===1){const g=carMesh('super','#141414');g.position.set(-38,0,-2);g.rotation.y=Math.PI/2;g.scale.set(1.15,1,1.5);T.dyn.add(g);g.userData.noBake=1}}
/* The sign: appears once morale is high. Tap it three times, once a week */
let BTAP={n:0,t:0};
function believeTap(){const now=performance.now();BTAP.n=now-BTAP.t<1600?BTAP.n+1:1;BTAP.t=now;if(BTAP.n<3)return;BTAP.n=0;
  if(S.believeW===S.week){toast('Once a week is enough.');return}S.believeW=S.week;S.pts.c+=15;S.moral=clamp(S.moral+3,0,100);
  const k=T.sites.kabine;if(k)gainAt({x:k.x+4.2,z:k.z-2.4},'c',15);allPlayers().forEach(p=>{const e=T.pl[p.id];if(e&&Math.hypot(e.x-k.x,e.z-k.z)<30){e.act='cheer';setTimeout(()=>{if(e.act==='cheer')e.act=null},2200)}});
  toast('The squad believes.');hud();save()}
function eggWeek(){// once per week
  if(!S.believe&&S.moral>=70){S.believe=1;S.log.unshift('Someone hung a hand-painted sign by the dressing room door.');buildDynamic();toast('Someone hung a sign by the dressing room door.')}
  if(S.docu>0){S.fans=clamp(S.fans+3,0,100);S.media=clamp(S.media+4,0,100);S.moral=clamp(S.moral-1,0,100);S.docu--;if(!S.docu){S.log.unshift('The documentary crew packed up. The series airs next month.');buildDynamic()}}}
/* After the week starts: offers that wait for a calm moment */
function eggOffers(){if(PAUSE||M||CINE)return;
  if(S.docuOffer&&!S.docuDone){S.docuOffer=0;S.docuDone=1;openSheet(`<h2>A camera crew at the gate</h2><div class="say">“Three defeats in a row is a story, gaffer. We want to follow the club for the next weeks. Every training, every talk, every bad day.”</div>
    <p class="sub">More fans and media every week, a little less peace in the dressing room.</p><button class="btn" data-egg="docu1">Let them film</button><button class="btn ghost" data-egg="docu0">Send them away</button>`,{scene:sceneAt(-30,-14,{el:.9,zoom:.42,frac:.3})});return}
  if(S.invOffer&&!S.invDone){S.invOffer=0;S.invDone=1;openSheet(`<h2>Two film stars on the phone</h2><div class="say">“We saw your season. We love this club. We would like to invest, and maybe make a little series about it.”</div>
    <p class="sub">Their money comes with cameras and attention. Your club stays yours, but it gets famous.</p><button class="btn" data-egg="inv1">Take the money · +£3,000,000</button><button class="btn ghost" data-egg="inv0">Keep the club as it is</button>`,{scene:sceneAt(-50,-16,{el:.9,zoom:.45,frac:.3})})}}
function eggChoice(k){closeSheet();if(k==='docu1'){S.docu=6;S.media=clamp(S.media+5,0,100);buildDynamic();toast('Cameras rolling.')}
  if(k==='docu0'){S.moral=clamp(S.moral+3,0,100);toast('The lads appreciate the quiet.')}
  if(k==='inv1'){S.invest=1;S.money+=3e6;S.fans=clamp(S.fans+8,0,100);S.media=clamp(S.media+15,0,100);buildDynamic();toast('Welcome to the big time.')}
  if(k==='inv0'){S.invest=2;S.moral=clamp(S.moral+8,0,100);S.fans=clamp(S.fans+3,0,100);toast('The fans love you for it.')}
  hud();save()}
/* The staff circle: talk to all four staff on the same evening */
function circleTalk(s){if(S.slot!==2||S.day>=5)return false;const k=dayKey();if(!S.circ||S.circ.k!==k)S.circ={k,ids:[]};if(!S.circ.ids.includes(s.id))S.circ.ids.push(s.id);
  return S.circ.ids.length>=4&&S.circleS!==S.season}
function staffCircle(){S.circleS=S.season;const hx=-50,hz=-7;const st=Object.values(T.st);
  st.forEach((e,i)=>{const a=i/st.length*Math.PI*2;e.release&&e.release();e.lineup=true;e.go(hx+Math.cos(a)*2.2,hz+Math.sin(a)*2.2)});
  openSheet(`<h2>The staff circle</h2><div class="say">Late in the evening the four of them pull chairs into a circle outside the clubhouse. No notes, no phones. Just honest talk about the club, and about you.</div>
    <p class="sub">Chemistry +20 · Morale +5 · every player trusts you a little more</p><button class="btn" data-close>Good night</button>`,
    {scene:sceneAt(hx,hz,{el:1.0,zoom:.3,frac:.3,onEnd:()=>st.forEach(e=>{e.lineup=false;e.hold=false})})});
  S.pts.c+=20;S.moral=clamp(S.moral+5,0,100);allPlayers().forEach(p=>p.heart=clamp(p.heart+.5,0,10));hud();save()}
/* The mascot: tap the crest in the menu seven times */
let CTAP={n:0,t:0},MASCOT=null;
function crestTap(){const now=performance.now();CTAP.n=now-CTAP.t<1500?CTAP.n+1:1;CTAP.t=now;if(CTAP.n<7)return;CTAP.n=0;closeMenu();setTimeout(mascotRun,700)}
function mascotRun(){if(MASCOT||M||CINE)return;const em=(S.club.crest&&S.club.crest.em)|0;
  const e=new Ent({kind:'mascot',x:-30,z:22,speed:8.5,look:{shirt:CC[0],shorts:CC[1],socks:CC[0],skin:CC[0],hair:CC[0],hs:0,scale:1.6}});e.noPick=1;
  const h=e.c.head;h.add(mesh(new THREE.SphereGeometry(.42,16,12),LM(CC[0]),0,.12,0,{par:h}));
  for(const x of [-.14,.14]){mesh(new THREE.SphereGeometry(.11,10,8),LM('#ffffff'),x,.22,.34,{par:h,noCast:true});mesh(new THREE.SphereGeometry(.05,8,6),LM('#111'),x,.22,.43,{par:h,noCast:true})}
  if(em===0){const b=mesh(new THREE.ConeGeometry(.1,.3,8),LM('#f2b632'),0,.06,.48,{par:h,noCast:true});b.rotation.x=Math.PI/2;for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.11,8,6),LM('#d8322a'),0,.55+i*.02,-.12+i*.13,{par:h})}
  else{for(const x of [-.3,.3]){const ear=mesh(new THREE.ConeGeometry(.12,.3,8),LM(CC[0]),x,.5,0,{par:h});ear.rotation.z=-x}mesh(new THREE.SphereGeometry(.08,8,6),LM('#111'),0,.08,.45,{par:h,noCast:true})}
  const pts=[[-26,20],[-26,-24],[42,-24],[42,20],[-26,20],[-30,23]];e.path=pts.slice(1);e.tx=pts[0][0];e.tz=pts[0][1];
  MASCOT={e,t:0,z0:CAM.zoom};CAM.zoom=.45;hideCtx();toast('The mascot is loose!');
  allPlayers().forEach(p=>{const q=T.pl[p.id];if(q&&!q.away){q.act='cheer';setTimeout(()=>{if(q.act==='cheer')q.act=null},2500)}})}
function eggTick(dt){if(!MASCOT)return;const m=MASCOT,e=m.e;m.t+=dt;if(!PAUSE)CAM.focus=[e.x,e.z];
  if((!e.path||!e.path.length)&&Math.hypot(e.tx-e.x,e.tz-e.z)<.5){if(!m.end){m.end=m.t;e.act='cheer'}if(m.t-m.end>1.6||m.t>60){T.sc.remove(e.G);T.ents.splice(T.ents.indexOf(e),1);CAM.zoom=m.z0;MASCOT=null;CAM.focus=null}}}
