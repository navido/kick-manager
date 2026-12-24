
/* Rides: the chairman drives a golf cart, the manager takes a bike for longer distances */
function makeCart(){const V=new THREE.Group(),w=LM('#f4f4f2'),dk=LM('#2b3036'),col=LM((S.club&&S.club.c1)||CC[0]);
  mesh(new THREE.BoxGeometry(1.3,.35,2.3),w,0,.5,0,{par:V});mesh(new THREE.BoxGeometry(1.32,.12,2.32),col,0,.7,0,{par:V,noCast:true});
  mesh(new THREE.BoxGeometry(1.1,.25,.55),dk,0,.85,-.25,{par:V});mesh(new THREE.BoxGeometry(1.1,.5,.12),dk,0,1.12,-.55,{par:V});
  mesh(new THREE.BoxGeometry(1.25,.4,.5),w,0,.85,.85,{par:V});
  for(const x of [-.58,.58])for(const z of [-.6,.75])mesh(new THREE.BoxGeometry(.05,1.5,.05),LM('#c9ced2'),x,1.7,z,{par:V,noCast:true});
  mesh(new THREE.BoxGeometry(1.4,.08,1.7),col,0,2.45,.05,{par:V});
  mesh(new THREE.CylinderGeometry(.03,.03,.45,6),dk,0,1.25,.55,{par:V,noCast:true}).rotation.x=-.6;
  for(const x of [-.66,.66])for(const z of [-.75,.8]){const wh=mesh(new THREE.CylinderGeometry(.24,.24,.16,12),dk,x,.24,z,{par:V});wh.rotation.z=Math.PI/2}
  V.userData.noBake=true;V.traverse(m=>{m.userData.noBake=true});return V}
function makeBike(){const V=new THREE.Group(),fr=SM((S.club&&S.club.c1)||CC[0],{roughness:.4,metalness:.3}),dk=LM('#1d2125'),wheels=[];
  for(const z of [-.62,.62]){const wh=mesh(new THREE.TorusGeometry(.4,.05,6,18),dk,0,.45,z,{par:V});wh.rotation.y=Math.PI/2;wheels.push(wh)}
  const bar=(a,b)=>{const d=new THREE.Vector3().subVectors(b,a),m=mesh(new THREE.CylinderGeometry(.035,.035,d.length(),6),fr,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,{par:V,noCast:true});m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
  const P=(y,z)=>new THREE.Vector3(0,y,z);bar(P(.45,-.62),P(.45,0));bar(P(.45,0),P(.95,-.18));bar(P(.95,-.18),P(1.0,.42));bar(P(.45,0),P(1.0,.42));bar(P(1.0,.42),P(.45,.62));bar(P(.45,-.62),P(.95,-.18));
  mesh(new THREE.BoxGeometry(.16,.05,.3),dk,0,.99,-.2,{par:V,noCast:true});mesh(new THREE.BoxGeometry(.6,.04,.04),dk,0,1.18,.42,{par:V,noCast:true});bar(P(1.0,.42),P(1.18,.42));
  V.userData.wheels=wheels;V.traverse(m=>{m.userData.noBake=true});return V}
const RIDE={park:new Map()};
function rideKind(e){if(!T.me)return null;if(e===T.me)return 'bike';if(T.st&&e===T.st.praes)return 'cart';return null}
function pathLen(e){let x=e.x,z=e.z,L=0;[[e.tx,e.tz],...(e.path||[])].forEach(([a,b])=>{L+=Math.hypot(a-x,b-z);x=a;z=b});return L}
function mount(e,k){if(e.ride)return;let V=RIDE.park.get(e);if(V){T.sc.remove(V)}else{V=k==='cart'?makeCart():makeBike();RIDE.park.set(e,V)}
  V.position.set(0,0,0);V.rotation.set(0,0,0);V.scale.setScalar(1/1.05);if(k==='cart')V.position.x=.32;e.G.add(V);e.ride=k;e.baseSpeed=e.speed;e.speed=e.baseSpeed*(k==='cart'?2:2.5)}
function dismount(e){if(!e.ride)return;const V=RIDE.park.get(e);e.G.updateMatrixWorld(true);if(V){const wp=new THREE.Vector3(),wq=new THREE.Quaternion();V.getWorldPosition(wp);V.getWorldQuaternion(wq);e.G.remove(V);V.position.copy(wp);V.quaternion.copy(wq);V.scale.setScalar(1);
    V.position.x+=Math.cos(e.G.rotation.y)*1.1;V.position.z-=Math.sin(e.G.rotation.y)*1.1;V.position.y=0;T.sc.add(V)}
  e.speed=e.baseSpeed||e.speed;e.ride=null;const c=e.c;c.torso.position.y=1.28;c.A1.rotation.z=c.A2.rotation.z=0}
{const _go=Ent.prototype.go;Ent.prototype.go=function(x,z){_go.call(this,x,z);const k=rideKind(this);if(!k||this.hold)return;const L=pathLen(this);
    if(!this.ride&&L>(k==='cart'?10:26)&&!(typeof M!=='undefined'&&M)&&!(typeof TR!=='undefined'&&TR.on&&this===T.me))mount(this,k)}
 const _up=Ent.prototype.update;Ent.prototype.update=function(dt,t){const mv=_up.call(this,dt,t);if(!this.ride)return mv;
    const c=this.c,p=this.G.position;p.y=0;
    if(this.ride==='cart'){c.L.rotation.x=c.R.rotation.x=-1.45;c.A1.rotation.x=c.A2.rotation.x=-1.15;c.torso.position.y=1.28}
    else{const ph=this.walk*1.6;c.L.rotation.x=-.55+Math.sin(ph)*.55;c.R.rotation.x=-.55-Math.sin(ph)*.55;c.A1.rotation.x=c.A2.rotation.x=-1.05;c.A1.rotation.z=.12;c.A2.rotation.z=-.12;p.y=.08;
      const V=RIDE.park.get(this);if(V&&mv)V.userData.wheels.forEach(w=>w.rotation.x+=dt*this.speed*2.4)}
    const d=Math.hypot(this.tx-p.x,this.tz-p.z);if(!mv&&d<.15&&!(this.path&&this.path.length))dismount(this);
    else if(this.hold||(typeof M!=='undefined'&&M&&this===T.me))dismount(this);return mv}}
