
/* Clubhouse and gym grow with their upgrades */
function glassM(c){const m=new THREE.MeshLambertMaterial({color:c||'#a9d3e6',transparent:true,opacity:.45,emissive:'#ffd59a',emissiveIntensity:0,depthWrite:false});m.userData.dyn=1;T.wins.push(m);return m}
function grp(site){const G=new THREE.Group();G.userData.site=site;G.userData.dyn=true;T.dyn.add(G);T.pick.push(G);return G}
function solidBox(x0,z0,x1,z1){const b=[x0,z0,x1,z1];b.dyn=1;T.solid.push(b)}
function tagSite(G,key){G.traverse(m=>{if(m.isMesh)m.userData.site=key})}
function glassBox(G,w,h,d,x,z,o){o=o||{};const fr=LM(o.frame||'#3a4148');
  mesh(new THREE.BoxGeometry(w+.2,.4,d+.2),LM('#8b8a84'),x,.2,z,{par:G});
  mesh(new THREE.BoxGeometry(w-.3,.05,d-.3),LM(o.floor||'#4a4f55'),x,.43,z,{par:G,noCast:true});
  const gl=new THREE.Mesh(new THREE.BoxGeometry(w-.2,h-.4,d-.2),glassM(o.glass));gl.position.set(x,.4+(h-.4)/2,z);gl.renderOrder=2;G.add(gl);
  for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.3,h,.3),fr,x+sx*w/2,h/2,z+sz*d/2,{par:G});
  const n=Math.max(1,Math.round(w/2.6));for(let i=1;i<n;i++){const px=x-w/2+i*w/n;for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.12,h,.12),fr,px,h/2,z+sz*d/2,{par:G,noCast:true})}
  const m=Math.max(1,Math.round(d/2.6));for(let i=1;i<m;i++){const pz=z-d/2+i*d/m;for(const sx of [-1,1])mesh(new THREE.BoxGeometry(.12,h,.12),fr,x+sx*w/2,h/2,pz,{par:G,noCast:true})}
  if(o.glassRoof){const fr2=LM(o.roof||'#2f363c');for(const sz of [-1,1])mesh(new THREE.BoxGeometry(w+.6,.35,.5),fr2,x,h+.15,z+sz*d/2,{par:G});for(const sx of [-1,1])mesh(new THREE.BoxGeometry(.5,.35,d+.6),fr2,x+sx*w/2,h+.15,z,{par:G});for(let i=1;i<n;i++)mesh(new THREE.BoxGeometry(.14,.2,d),fr2,x-w/2+i*w/n,h+.1,z,{par:G,noCast:true});const gr=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),glassM('#cfe6ef'));gr.position.set(x,h+.05,z);gr.renderOrder=3;G.add(gr)}
  else mesh(new THREE.BoxGeometry(w+.6,.5,d+.6),LM(o.roof||'#2f363c'),x,h+.25,z,{par:G})}
function parasol(G,x,z,c){mesh(new THREE.CylinderGeometry(.06,.06,2.6,6),LM('#d9d4c8'),x,1.6,z,{par:G,noCast:true});mesh(new THREE.ConeGeometry(1.5,.6,8),LM(c),x,2.9,z,{par:G});
  mesh(new THREE.CylinderGeometry(.6,.6,.08,10),LM('#f1ede4'),x,1.05,z,{par:G,noCast:true});for(const a of [0,2.1,4.2])mesh(new THREE.BoxGeometry(.45,.5,.45),LM('#5b4636'),x+Math.cos(a)*1,.55,z+Math.sin(a)*1,{par:G,noCast:true})}
function rail(G,x0,x1,z,y,c){mesh(new THREE.BoxGeometry(x1-x0,.08,.08),LM(c||'#7a858c'),(x0+x1)/2,y+1,z,{par:G,noCast:true});for(let x=x0;x<=x1+.01;x+=1.6)mesh(new THREE.BoxGeometry(.07,1,.07),LM(c||'#7a858c'),x,y+.5,z,{par:G,noCast:true})}
function signAt(G,txt,bg,x,y,z,w,ry){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4.2),new THREE.MeshBasicMaterial({map:signTex(txt,bg,'#ffffff',256,61)}));p.position.set(x,y,z);if(ry)p.rotation.y=ry;G.add(p);return p}

function buildHeim(){const L=S.up.clubhaus||0,x=-50,z=-16,front=z+6;
  if(L<4)house({key:'heim',dyn:1,x,z,w:20,d:12,h:L>=3?10.2:7,roof:'gable',rh:4.4,sign:'CLUBHOUSE',signBg:CC[0]});
  else house({key:'heim',dyn:1,x,z,w:22,d:12,h:10.6,roof:'flat',roofCol:'#2a3036',wall:'#f4f4f1',sign:'CLUBHOUSE',signBg:CC[0]});
  const G=grp('heim');
  if(L>=1){// wooden terrace with parasols
    const dk=mesh(new THREE.BoxGeometry(17,.3,4.4),new THREE.MeshLambertMaterial({map:T.X.wood}),x,.15,front+2.4,{par:G,noCast:true});
    rail(G,x-8.4,x-1.6,front+4.55,.3,'#6b4a32');rail(G,x+1.6,x+8.4,front+4.55,.3,'#6b4a32');
    const cs=[CC[0],'#f4f1ea',CC[0]];(L>=4?[[2.4,3],[6,1.4]]:[[-6,1],[-3.4,3],[3.4,3],[6,1]]).forEach(([dx,dz],i)=>parasol(G,x+dx,front+dz+.2,L>=4?'#f4f1ea':cs[i%3]));
    for(const dx of [-8,8])mesh(new THREE.BoxGeometry(.8,.7,.8),LM('#6d6a63'),x+dx,.65,front+.6,{par:G})}
  if(L>=2){// glass function room on the east side
    const wx=x-14.6,wz=z-1;glassBox(G,8.6,4.6,10,wx,wz,{floor:'#6e5a46',glassRoof:1});
    mesh(new THREE.BoxGeometry(5.6,.12,1.4),LM('#f1ede4'),wx,1.25,wz,{par:G,noCast:true});for(let i=-2;i<=2;i++)for(const s of [-1,1])mesh(new THREE.BoxGeometry(.45,.9,.45),LM(CC[0]),wx+i*1.2,.85,wz+s*1.15,{par:G,noCast:true});
    signAt(G,'FUNCTION ROOM','#1b2229',wx,4.0,wz+5.12,5);solidBox(wx-4.7,wz-5.2,wx+4.7,wz+5.2)}
  if(L===3){// balcony on the new floor
    mesh(new THREE.BoxGeometry(14,.3,1.6),LM('#d8d2c6'),x,3.5,front+.8,{par:G});rail(G,x-7,x+7,front+1.55,3.65,'#9aa3a9')}
  if(L>=4){// glass atrium, roof terrace
    glassBox(G,7,10.4,2.2,x-6.5,front+1.1,{frame:'#2a3036',roof:'#2a3036'});solidBox(x-10.2,front-.2,x-2.8,front+2.4);
    rail(G,x-10.6,x+10.6,z+5.6,10.9,'#c9d1d6');rail(G,x-10.6,x+10.6,z-5.6,10.9,'#c9d1d6');
    parasol(G,x-4,z,'#f4f1ea');parasol(G,x+4,z,CC[0]);
    mesh(new THREE.BoxGeometry(18,.3,1.4),LM('#2a3036'),x+2,3.6,front+.7,{par:G})}
  tagSite(G,'heim')}

function buildKabine(){const L=S.up.gym||0,x=-50,z=12;
  house({key:'kabine',dyn:1,x,z,w:18,d:11,h:L>=2?7.8:4.6,roof:'flat',roofCol:'#3f5566',sign:L>=2?'DRESSING ROOMS · PHYSIO':'DRESSING ROOMS'});
  const G=grp('kabine');
  if(L>=1){// glass gym on the east side
    const gx=x-13.6,gz=z;glassBox(G,8,4.4,10,gx,gz,{floor:'#2f3338',glassRoof:1});
    const dark=LM('#23272b'),red=LM(CC[0]),steel=LM('#b7bfc5');
    for(const dz of [-3,3]){// power racks
      for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.BoxGeometry(.12,2.6,.12),dark,gx-2.3+sx*.7,1.75,gz+dz+sz*.7,{par:G,noCast:true});
      mesh(new THREE.CylinderGeometry(.05,.05,2.2,6),steel,gx-2.3,1.9,gz+dz,{par:G,noCast:true}).rotation.x=Math.PI/2;
      mesh(new THREE.BoxGeometry(.5,.35,1.4),red,gx-.6,.65,gz+dz,{par:G,noCast:true})}
    for(let i=0;i<(L>=3?3:2);i++){const tz=gz-3+i*3;mesh(new THREE.BoxGeometry(1.7,.35,.8),dark,gx+2.3,.65,tz,{par:G,noCast:true});mesh(new THREE.BoxGeometry(.12,1.1,.8),dark,gx+3,1.1,tz,{par:G,noCast:true})}
    for(let i=0;i<6;i++)mesh(new THREE.CylinderGeometry(.14,.14,.5,8),steel,gx+3.4,.8,gz-1.5+i*.6,{par:G,noCast:true}).rotation.z=Math.PI/2;
    signAt(G,'GYM','#1b2229',gx,3.9,gz+5.12,3);solidBox(gx-4.3,gz-5.3,gx+4.3,gz+5.3)}
  if(L>=2){// red cross for physio
    const c=new THREE.Group();c.position.set(x-6.5,6.2,z+5.56);G.add(c);mesh(new THREE.PlaneGeometry(1.4,.45),new THREE.MeshBasicMaterial({color:'#d8332f'}),0,0,0,{par:c,noCast:true});mesh(new THREE.PlaneGeometry(.45,1.4),new THREE.MeshBasicMaterial({color:'#d8332f'}),0,0,0,{par:c,noCast:true})}
  if(L>=3){// sauna cabin with chimney on the west side
    const sx=x-2,sz=z-9.3;
    const sh=house({key:'sauna_x',dyn:1,x:sx,z:sz,w:6,d:5,h:3,roof:'gable',rh:1.8,roofCol:'#4a3a2c',wall:'#b98a5a',ry:Math.PI});delete T.sites.sauna_x;tagSite(sh,'kabine');
    mesh(new THREE.CylinderGeometry(.25,.3,2,8),LM('#555b60'),sx+1.6,4.6,sz-1,{par:G});signAt(G,'SAUNA','#3b2a1c',sx,2.6,sz-2.56,2.4,Math.PI);
    mesh(new THREE.CylinderGeometry(.9,.9,.9,14),LM('#d6e6ee'),sx+4.6,.45,sz,{par:G});mesh(new THREE.CylinderGeometry(.78,.78,.05,14),new THREE.MeshLambertMaterial({color:'#5fc3e4',emissive:'#0b4a66'}),sx+4.6,.88,sz,{par:G,noCast:true});
    solidBox(sx+3.7,sz-.9,sx+5.5,sz+.9)}
  if(L>=4){// pool behind the dressing rooms, a hall at level 5
    const px=x-10,pz=z+14.5,big=L>=5,pw=big?12:9,pd=big?6:5;
    mesh(new THREE.BoxGeometry(pw+3,.25,pd+3),LM('#e3ddd2'),px,.12,pz,{par:G,noCast:true});
    const wat=mesh(new THREE.BoxGeometry(pw,.1,pd),new THREE.MeshLambertMaterial({color:'#1e9ad4',emissive:'#06507a',emissiveIntensity:.7}),px,.26,pz,{par:G,noCast:true});
    for(let i=1;i<(big?6:4);i++)mesh(new THREE.BoxGeometry(pw,.03,.06),LM('#ffffff'),px,.33,pz-pd/2+i*pd/(big?6:4),{par:G,noCast:true});
    for(let i=0;i<3;i++){const lz=pz+pd/2+1;mesh(new THREE.BoxGeometry(.8,.3,1.8),LM('#f4f1ea'),px-pw/2+1.5+i*2.2,.4,lz+.2,{par:G,noCast:true})}
    if(big){glassBox(G,pw+4,5.6,pd+6,px,pz+.8,{frame:'#2a3036',glassRoof:1,floor:'#e3ddd2'});signAt(G,'POOL','#1b2229',px,5,pz+.8+(pd+6)/2+.12,3.6);solidBox(px-(pw+4)/2-.4,pz+.8-(pd+6)/2-.4,px+(pw+4)/2+.4,pz+.8+(pd+6)/2+.4)}
    else{rail(G,px-pw/2-1.5,px+pw/2+1.5,pz-pd/2-1.5,.1,'#c9d1d6');solidBox(px-pw/2,pz-pd/2,px+pw/2,pz+pd/2)}}
  tagSite(G,'kabine')}

/* Paths from every door to the network, with lamps */
const NET=[[-36,-6,-36,40],[-36,30,60,30],[-36,-6,-20,-6],[46,-24,46,30],[-36,-6,-36,-30],[0,30,0,52],[40,30,40,52],[-24,30,-24,40],[60,40,98,40],[98,40,98,74],[60,74,98,74],[60,40,60,74]];
let POOLM=null;
function poolMat(){if(POOLM)return POOLM;const t=cvTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,214,150,1)');gr.addColorStop(.45,'rgba(255,200,130,.45)');gr.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
  POOLM=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});return POOLM}
function lampAt(par,x,z,list){mesh(new THREE.CylinderGeometry(.08,.12,4.2,8),LM('#2f3438'),x,2.1,z,{par});mesh(new THREE.CylinderGeometry(.34,.22,.3,10),LM('#2f3438'),x,4.35,z,{par,noCast:true});
  const b=mesh(new THREE.SphereGeometry(.26,10,8),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),x,4.1,z,{par,noCast:true});b.userData.path=1;list.push(b);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(9,9),poolMat());p.rotation.x=-Math.PI/2;p.position.set(x,.06,z);p.renderOrder=1;par.add(p)}
function nearestNet(x,z){let best=null,bd=1e9;NET.forEach(([x1,z1,x2,z2])=>{const dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L2)),px=x1+dx*t,pz=z1+dz*t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best=[px,pz]}});return best}
function seg(par,x1,z1,x2,z2,w,y){const L=Math.hypot(x2-x1,z2-z1);if(L<.05)return;const t=T.X.gravel.clone();t.needsUpdate=true;t.repeat.set(w/4,L/4);const m=flat(w,L,new THREE.MeshLambertMaterial({map:t}),(x1+x2)/2,(z1+z2)/2,y,0,par);m.rotation.z=-Math.atan2(x2-x1,z2-z1)}
function joint(par,x,z,w,y){const t=T.X.gravel.clone();t.needsUpdate=true;t.repeat.set(w/4,w/4);const m=new THREE.Mesh(new THREE.CircleGeometry(w/2,16),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;par.add(m)}
function buildPaths(){if(!T.dyn)return;const old=T.dyn.getObjectByName('paths');if(old){old.traverse(o=>{if(o.geometry)o.geometry.dispose()});T.dyn.remove(old)}
  T.lamps=T.lamps.filter(l=>!l.userData.path);const G=new THREE.Group();G.name='paths';T.dyn.add(G);const lamps=[];
  const U=S.up,net=NET.map(a=>a.slice());const add=[[60,30,60,40]];
  if(U.smallpitch||U.padel||U.bball)add.push([-36,-30,-36,-46],[-36,-46,(U.bball?58:46),-46],[46,-24,46,-46]);
  if(U.secret)add.push([-36,40,-36,64]);
  add.forEach(a=>{seg(G,a[0],a[1],a[2],a[3],3,.035);joint(G,a[0],a[1],3,.036);joint(G,a[2],a[3],3,.036);net.push(a)});
  const clear=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.5);for(let i=1;i<n;i++){const t=i/n;if(navBlocked(ax+(bx-ax)*t,az+(bz-az)*t))return false}return true};
  const foot=(x,z,[x1,z1,x2,z2])=>{const dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L2));return [x1+dx*t,z1+dz*t]};
  const z1g=g=>g[1],z2g=g=>g[3];const route=(sx,sz)=>{let best=null,bl=1e9;net.forEach(sg=>{const [fx,fz]=foot(sx,sz,sg),opts=[];
      if(Math.abs(fx-sx)<.3||Math.abs(fz-sz)<.3)opts.push([[fx,fz]]);else{opts.push([[sx,fz],[fx,fz]],[[fx,sz],[fx,fz]])}
      [2,4,6,9].forEach(d=>{const hz=Math.abs(z1g(sg)-z2g(sg))<.3;if(hz){opts.push([[sx,sz+d],[fx,sz+d],[fx,fz]].map(q=>q),[[sx,sz-d],[fx,sz-d],[fx,fz]])}else{opts.push([[sx+d,sz],[sx+d,fz],[fx,fz]],[[sx-d,sz],[sx-d,fz],[fx,fz]],[[sx,sz+d],[fx,sz+d],[fx,fz]])}});
      opts.forEach(o=>{let px=sx,pz=sz,L=0,ok=true;o.forEach(([qx,qz])=>{if(ok&&!clear(px,pz,qx,qz))ok=false;L+=Math.hypot(qx-px,qz-pz);px=qx;pz=qz});L+=o.length*3;if(ok&&L<bl){bl=L;best=o}})});return best};
  const keys=['heim','kabine','wart','kiosk','fanshop','fanclub','marketing','presse','slounge','ssg','courts','secret','fanzone','museum','medic'].filter(k=>T.sites[k]);
  const dist=k=>{const s=T.sites[k];return Math.min(...net.map(g=>{const f=foot(s.x,s.z+1,g);return Math.hypot(f[0]-s.x,f[1]-s.z-1)}))};
  const done=new Set();
  while(done.size<keys.length){const k=keys.filter(k=>!done.has(k)).sort((a,b)=>dist(a)-dist(b))[0];done.add(k);const s=T.sites[k],sx=s.x,sz=s.z+1;
    let pts=route(sx,sz);if(!pts){try{pts=findPath(sx,sz,...nearestNet(sx,sz))}catch(e){}}if(!pts||!pts.length)continue;
    const poly=[[s.x,s.z-1.2],[sx,sz],...pts];let acc=0;
    for(let i=1;i<poly.length;i++){const [ax,az]=poly[i-1],[bx,bz]=poly[i];seg(G,ax,az,bx,bz,2.4,.045);joint(G,bx,bz,2.4,.046);if(i>1)net.push([ax,az,bx,bz]);
      const L=Math.hypot(bx-ax,bz-az);for(let d=6-acc;d<L;d+=13){const t=d/L,px=ax+(bx-ax)*t,pz=az+(bz-az)*t,nx=-(bz-az)/L,nz=(bx-ax)/L;const lx=px+nx*1.9,lz=pz+nz*1.9;if(!navBlocked(lx,lz))lampAt(G,lx,lz,lamps)}acc=(acc+L)%13}}
  add.forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1),nx=-(z2-z1)/L,nz=(x2-x1)/L;for(let d=7;d<L-3;d+=15){const t=d/L,lx=x1+(x2-x1)*t+nx*2.4,lz=z1+(z2-z1)*t+nz*2.4;if(!navBlocked(lx,lz))lampAt(G,lx,lz,lamps)}});
  // lamps along the main paths
  NET.forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1),nx=-(z2-z1)/L,nz=(x2-x1)/L;for(let d=7;d<L-3;d+=15){const t=d/L,lx=x1+(x2-x1)*t+nx*2.4,lz=z1+(z2-z1)*t+nz*2.4;if(!navBlocked(lx,lz))lampAt(G,lx,lz,lamps)}});
  if(typeof bakeInto==='function'&&!BAKE.off){BAKE.lampSet=new Set(lamps);bakeInto(G,new Set(),40)}lamps.forEach(b=>T.lamps.push(b));if(typeof LCUR!=='undefined'&&LCUR&&LCUR.v!==undefined){const L=typeof LCUR.v==='object'?LCUR.v:LIGHT[LCUR.v];if(L)setPools(L)}}
function setPools(L){poolMat().opacity=L.lamp?.85:0;T.lamps.forEach(m=>m.material.color.set(L.lamp?'#fff1c4':'#e9e2cf'))}

/* Build camera: find where an upgrade appears, frame it and turn the camera so nothing hides it */
let DRYB=false;
function dynBoxes(){const out=[];T.dyn.updateMatrixWorld(true);const b=new THREE.Box3();T.dyn.traverse(m=>{if(!m.isMesh||!m.visible)return;let p=m,vis=true;while(p&&p!==T.dyn){if(!p.visible)vis=false;p=p.parent}if(!vis)return;b.setFromObject(m);if(b.isEmpty())return;out.push(b.clone())});return out}
function buildSpot(k){const key=b=>[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>Math.round(v*20)).join(',');
  DRYB=true;let added=null;try{buildDynamic();const before=dynBoxes();const cnt=new Map();before.forEach(b=>{const q=key(b);cnt.set(q,(cnt.get(q)||0)+1)});
    S.up[k]++;buildDynamic();const after=dynBoxes();S.up[k]--;
    after.forEach(b=>{const q=key(b),c=cnt.get(q)||0;if(c>0){cnt.set(q,c-1);return}if(b.max.x-b.min.x>140||b.max.z-b.min.z>140)return;added=added?added.union(b):b.clone()});
  }catch(e){}DRYB=false;buildDynamic();return added}
function pickYaw(box,cur){const el=.6155,objs=[...T.pick,T.stadium,...T.dyn.children.filter(c=>c.isGroup)].filter(Boolean),ray=new THREE.Raycaster(),c=box.getCenter(new THREE.Vector3()),grow=box.clone().expandByScalar(.6);
  const pts=[c.clone(),new THREE.Vector3(c.x,box.max.y,c.z),new THREE.Vector3(box.min.x,box.max.y*.6,box.max.z),new THREE.Vector3(box.max.x,box.max.y*.6,box.min.z),new THREE.Vector3(box.min.x,box.max.y*.6,box.min.z),new THREE.Vector3(box.max.x,box.max.y*.6,box.max.z),new THREE.Vector3(c.x,.4,c.z)];
  let best=cur,bs=1e9;[0,.785,-.785,1.571,-1.571,2.356,-2.356,3.1416].forEach(dy=>{const yaw=cur+dy,dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el));let hits=0;
    pts.forEach(p=>{ray.set(p.clone().addScaledVector(dir,.3),dir);ray.far=300;if(ray.intersectObjects(objs,true).some(h=>!grow.containsPoint(h.point)))hits++});
    const sc=hits*10+Math.abs(dy);if(sc<bs){bs=sc;best=yaw}});return best}
function tweenYaw(to,ms){const from=CAM.yaw,t0=performance.now();let d=to-from;d=Math.atan2(Math.sin(d),Math.cos(d));const f=()=>{const t=Math.min(1,(performance.now()-t0)/ms),e=t*t*(3-2*t);CAM.yaw=from+d*e;if(t<1)requestAnimationFrame(f)};f()}
/* Visuals for the extra upgrades */
function extraBuild(){const U=S.up;
  if(U.icebath){const G=grp('kabine');for(const x of [-55.6,-58.2]){mesh(new THREE.CylinderGeometry(1,1,.95,16),LM('#d9e3e8'),x,.48,20.2,{par:G});mesh(new THREE.CylinderGeometry(.86,.86,.06,16),new THREE.MeshLambertMaterial({color:'#7fd4f2',emissive:'#0b5a7a',emissiveIntensity:.5}),x,.92,20.2,{par:G,noCast:true})}tagSite(G,'kabine');solidBox(-59.4,19,-54.4,21.4)}
  if(U.video){const G=grp('heim');mesh(new THREE.CylinderGeometry(.12,.16,3.2,8),LM('#6d7378'),-40.5,1.6,-23.5,{par:G});const d=mesh(new THREE.SphereGeometry(1.1,18,10,0,Math.PI*2,0,Math.PI/2.6),LM('#eef1f3'),-40.5,3.5,-23.5,{par:G});d.rotation.x=-.8;d.rotation.z=.3;
    mesh(new THREE.CylinderGeometry(.04,.04,.9,6),LM('#6d7378'),-40.5,3.9,-23.1,{par:G,noCast:true});tagSite(G,'heim');solidBox(-41.3,-24.3,-39.7,-22.7)}
  if(U.museum){const h=house({key:'museum_x',dyn:1,x:-68,z:-31,w:9,d:6,h:4.6,roof:'flat',roofCol:'#3a3f44',wall:'#ece4d2',sign:'MUSEUM',signBg:CC[0],noPlant:1});delete T.sites.museum_x;
    for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.22,.26,4.2,10),LM('#f6f2e8'),-3.3+i*2.2,2.1,3.4,{par:h});mesh(new THREE.BoxGeometry(9.6,.5,1.4),LM('#f6f2e8'),0,4.45,3.3,{par:h});tagSite(h,'heim')}
  if(U.fanzone){const G=grp('fanshop'),cs=[CC[0],'#f2b632'];[[-69,38],[-61.5,38]].forEach(([x,z],i)=>{mesh(new THREE.BoxGeometry(4.2,2.4,2.2),LM(cs[i]),x,1.5,z,{par:G});mesh(new THREE.BoxGeometry(1.4,1.8,2.1),LM('#2b3238'),x+2.6,1.2,z,{par:G});
      const aw=mesh(new THREE.BoxGeometry(4.2,.08,1.3),LM('#f4f1ea'),x,2.6,z+1.6,{par:G,noCast:true});aw.rotation.x=.35;for(const wx of [-1.3,1.3])mesh(new THREE.CylinderGeometry(.38,.38,.25,12),LM('#151515'),x+wx,.4,z-1.1,{par:G,noCast:true}).rotation.x=Math.PI/2;
      mesh(new THREE.PlaneGeometry(3,.6),new THREE.MeshBasicMaterial({map:signTex(['BURGERS','PIES & TEA'][i],'#1b2229','#fff',256,52)}),x,2.1,z+1.12,{par:G,noCast:true})});
    const t=mesh(new THREE.ConeGeometry(3,2.4,8),LM('#f4f1ea'),-65,3.4,45,{par:G});mesh(new THREE.CylinderGeometry(3,3,2.2,8,1,true),LM(CC[0]),-65,1.1,45,{par:G});
    for(let i=0;i<9;i++){const b=mesh(new THREE.SphereGeometry(.12,6,4),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),-71+i*1.5,3.4-Math.sin(i/8*Math.PI)*.5,40.6,{par:G,noCast:true});b.userData.dyn=1;T.lamps.push(b)}
    tagSite(G,'fanshop');solidBox(-71.3,36.6,-58.6,39.3);solidBox(-68.1,41.9,-61.9,48.1)}
  if(U.screen){const G=grp('pitch');for(const z of [-16,-8])mesh(new THREE.CylinderGeometry(.22,.28,7,10),LM('#3a3f44'),49.5,3.5,z,{par:G});mesh(new THREE.BoxGeometry(.5,4.8,9.4),LM('#1b1f23'),49.5,7.6,-12,{par:G});
    const sc=mesh(new THREE.PlaneGeometry(8.8,4.3),new THREE.MeshBasicMaterial({map:signTex(CLUB.toUpperCase(),CC[0],'#ffffff',1024,500)}),49.22,7.6,-12,{par:G,noCast:true});sc.rotation.y=-Math.PI/2;solidBox(49,-16.6,50,-7.4)}}
/* Small pitches, padel and basketball courts, the curtained pitch */
function fieldTex(w,h,lines,col1,col2){return cvTex(256,Math.round(256*h/w),(g,W,H)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?col1:col2;g.fillRect(i*W/8,0,W/8+1,H)}g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);if(lines){g.beginPath();g.moveTo(W/2,6);g.lineTo(W/2,H-6);g.stroke();g.beginPath();g.arc(W/2,H/2,H*.16,0,7);g.stroke();g.strokeRect(6,H*.3,W*.12,H*.4);g.strokeRect(W-6-W*.12,H*.3,W*.12,H*.4)}})}
function miniGoal(G,x,z,ry,s){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);const wm=LM('#f4f4f2');for(const dz of [-1.4*s,1.4*s])mesh(new THREE.BoxGeometry(.1,1.2*s,.1),wm,0,.6*s,dz,{par:g});mesh(new THREE.BoxGeometry(.1,.1,2.9*s),wm,0,1.2*s,0,{par:g});
  const n=new THREE.Mesh(new THREE.PlaneGeometry(2.8*s,1.1*s),new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.35,side:THREE.DoubleSide}));n.position.set(-.5*s,.6*s,0);n.rotation.y=Math.PI/2;n.userData.noBake=1;g.add(n)}
function fenceRect(G,x0,z0,x1,z1,h,col,opa){const m=new THREE.MeshLambertMaterial({color:col||'#4b5560',transparent:opa<1,opacity:opa||1,side:THREE.DoubleSide});const post=LM('#3a3f44');
  [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),p=new THREE.Mesh(new THREE.PlaneGeometry(L,h),m);p.position.set((a+c)/2,h/2,(b+d)/2);p.rotation.y=-Math.atan2(d-b,c-a);if(opa<1)p.userData.noBake=1;G.add(p);for(let t=0;t<=L;t+=4)mesh(new THREE.BoxGeometry(.12,h,.12),post,a+(c-a)*t/L,h/2,b+(d-b)*t/L,{par:G,noCast:true})})}
function courtsBuild(){const U=S.up;['ssg','courts','secret'].forEach(k=>delete T.sites[k]);
  if(U.smallpitch){const G=grp('ssg'),lv=U.smallpitch,c1=lv>1?'#2f9a52':'#3d9a4a',c2=lv>1?'#2a8c49':'#44a352';
    [[-14,-61],[4,-61]].forEach(([x,z])=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(16,11),new THREE.MeshLambertMaterial({map:fieldTex(16,11,true,c1,c2)}));f.rotation.x=-Math.PI/2;f.position.set(x,.05,z);f.receiveShadow=true;G.add(f);
      miniGoal(G,x-7.6,z,0,1);miniGoal(G,x+7.6,z,Math.PI,1)});
    fenceRect(G,-23,-67.5,13,-54.5,lv>1?4:1.1,lv>1?'#8a949c':'#6e7880',lv>1?.35:1);
    if(lv>1)for(const [x,z] of [[-23,-67.5],[13,-67.5],[-23,-54.5],[13,-54.5]]){mesh(new THREE.CylinderGeometry(.14,.2,9,8),SM('#9aa5a0'),x,4.5,z,{par:G});const l=mesh(new THREE.BoxGeometry(1.4,.6,.4),LM('#2b3238'),x,9,z,{par:G});l.lookAt(-5,0,-61)}
    T.sites.ssg={key:'ssg',x:-5,z:-52};tagSite(G,'ssg');solidBox(-23.3,-67.8,-6.2,-66.9);solidBox(-3.8,-67.8,13.3,-66.9)}
  if(U.padel||U.bball){const G=grp('courts');
    if(U.padel){const f=new THREE.Mesh(new THREE.PlaneGeometry(19,10),new THREE.MeshLambertMaterial({map:cvTex(256,135,(g,W,H)=>{g.fillStyle='#2f6fb3';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(4,4,W-8,H-8);g.beginPath();g.moveTo(W*.3,4);g.lineTo(W*.3,H-4);g.moveTo(W*.7,4);g.lineTo(W*.7,H-4);g.moveTo(W*.3,H/2);g.lineTo(W*.7,H/2);g.stroke()})}));f.rotation.x=-Math.PI/2;f.position.set(25,.05,-61);G.add(f);
      mesh(new THREE.BoxGeometry(.06,1,10),LM('#e9e9e9'),25,.5,-61,{par:G,noCast:true});fenceRect(G,15.5,-66,34.5,-56,3,'#bcd6e6',.28);
      mesh(new THREE.PlaneGeometry(4,.8),new THREE.MeshBasicMaterial({map:signTex('PADEL','#1b2229','#fff',256,52)}),25,3.4,-55.9,{par:G,noCast:true})}
    if(U.bball){const f=new THREE.Mesh(new THREE.PlaneGeometry(22,13),new THREE.MeshLambertMaterial({map:cvTex(256,152,(g,W,H)=>{g.fillStyle='#c9693a';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(4,4,W-8,H-8);g.beginPath();g.moveTo(W/2,4);g.lineTo(W/2,H-4);g.stroke();g.beginPath();g.arc(W/2,H/2,H*.15,0,7);g.stroke();for(const s of [0,1]){g.beginPath();g.arc(s?W-4:4,H/2,H*.38,s?Math.PI/2:-Math.PI/2,s?Math.PI*1.5:Math.PI/2);g.stroke()}})}));
      f.rotation.x=-Math.PI/2;f.position.set(49,.05,-61);G.add(f);
      for(const s of [-1,1]){const x=49+s*10.2;mesh(new THREE.CylinderGeometry(.1,.12,3.4,8),LM('#3a3f44'),x+s*.6,1.7,-61,{par:G});mesh(new THREE.BoxGeometry(.1,1.1,1.8),LM('#f4f4f2'),x,3.3,-61,{par:G});const r=mesh(new THREE.TorusGeometry(.32,.04,6,14),LM('#e0602c'),x-s*.4,2.95,-61,{par:G,noCast:true});r.rotation.x=Math.PI/2}}
    T.sites.courts={key:'courts',x:U.padel?25:49,z:-53};tagSite(G,'courts');if(U.padel)solidBox(15.3,-66.2,34.7,-65.8);}
  if(U.secret){const G=grp('secret'),X0=-62,X1=14,Z0=66,Z1=120,GX=-36;const f=new THREE.Mesh(new THREE.PlaneGeometry(70,48),new THREE.MeshLambertMaterial({map:T.X.pitch}));f.rotation.x=-Math.PI/2;f.position.set(-24,.05,93);f.receiveShadow=true;G.add(f);
    const ap=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0-.4,Z1-Z0-.4),LM('#3f7d43'));ap.rotation.x=-Math.PI/2;ap.position.set((X0+X1)/2,.04,(Z0+Z1)/2);G.add(ap);
    miniGoal(G,-58,93,0,2.4);miniGoal(G,10,93,Math.PI,2.4);
    const cur=new THREE.MeshLambertMaterial({color:'#1f3a2a'}),post=LM('#2b3238'),H=5.2;
    [[X0,Z0,GX-2.5,Z0],[GX+2.5,Z0,X1,Z0],[X1,Z0,X1,Z1],[X1,Z1,X0,Z1],[X0,Z1,X0,Z0]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),p=new THREE.Mesh(new THREE.BoxGeometry(L,H,.12),cur);p.position.set((a+c)/2,H/2,(b+d)/2);p.rotation.y=-Math.atan2(d-b,c-a);p.castShadow=p.receiveShadow=true;G.add(p);
      for(let t=0;t<=L;t+=4)mesh(new THREE.BoxGeometry(.18,H+.4,.18),post,a+(c-a)*t/L,(H+.4)/2,b+(d-b)*t/L,{par:G,noCast:true})});
    for(const x of [GX-2.5,GX+2.5])mesh(new THREE.BoxGeometry(.3,H+1,.3),post,x,(H+1)/2,Z0,{par:G});
    mesh(new THREE.PlaneGeometry(7,1.2),new THREE.MeshBasicMaterial({map:signTex('CLOSED SESSION','#b8312c','#fff',512,86)}),-16,3.4,Z0-.08,{par:G,noCast:true}).rotation.y=Math.PI;
    for(const [x,z] of [[X0+1,Z0+1],[X1-1,Z0+1],[X0+1,Z1-1],[X1-1,Z1-1]]){mesh(new THREE.CylinderGeometry(.25,.35,14,8),SM('#9aa5a0'),x,7,z,{par:G});const hd=mesh(new THREE.BoxGeometry(2.6,1.2,.5),SM('#2b3238'),x,14,z,{par:G,noCast:true});hd.lookAt(-24,0,93)}
    T.sites.secret={key:'secret',x:GX,z:Z0-2.6};tagSite(G,'secret');
    solidBox(X0-.3,Z0-.2,GX-2.5,Z0+.2);solidBox(GX+2.5,Z0-.2,X1+.3,Z0+.2);solidBox(X1-.2,Z0,X1+.2,Z1);solidBox(X0-.3,Z1-.2,X1+.3,Z1+.2);solidBox(X0-.2,Z0,X0+.2,Z1)}}
/* Players use the courts in the evening */
const LEIS={t:0};
function leisureTick(dt){LEIS.t+=dt;if(LEIS.t<1.2)return;LEIS.t=0;if(!T.pl)return;const on=(S.slot===2&&S.day<5&&!TR.on&&!CINE&&!M),courts=[];
  if(S.up.padel)courts.push(...[[19,-63],[19,-59],[31,-63],[31,-59]]);if(S.up.bball)courts.push(...[[44,-63],[44,-59],[54,-63],[54,-59]]);
  const busy=allPlayers().map(p=>T.pl[p.id]).filter(e=>e&&e.leis);
  if(!on||!courts.length){busy.forEach(e=>{e.leis=null;if(e.act==='cheer')e.act=null});return}
  const taken=new Set(busy.map(e=>e.leis.k));courts.forEach((c,k)=>{if(taken.has(k))return;const e=allPlayers().map(p=>T.pl[p.id]).find(e=>e&&e.G.visible&&!e.away&&!e.leis&&!e.drill&&!e.evWalk&&!e.lineup&&!e.hold&&!e.ctl&&R()<.5);if(!e)return;e.leis={k,c};e.go(c[0],c[1])});
  busy.forEach(e=>{if(Math.hypot(e.x-e.leis.c[0],e.z-e.leis.c[1])<1.2){e.act=R()<.5?'cheer':null;e.faceTo=[e.leis.c[0]<37?25:49,-61]}})}
