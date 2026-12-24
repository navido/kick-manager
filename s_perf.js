
/* Performance: merge static meshes that share a material into one mesh (same look, far fewer draw calls). */
const BAKE={stat:{before:0,after:0},off:/nobake/.test(location.search),lampSet:new Set(),vc:{}};
function bakeSig(m){const a=m.material;if(!a||Array.isArray(a)||m.isInstancedMesh||m.isSkinnedMesh||!m.isMesh||m.userData.noBake||m.morphTargetInfluences)return null;
  if(a.transparent||a.vertexColors||m.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)return null;
  const g=m.geometry;if(!g||!g.attributes.position||g.morphAttributes&&Object.keys(g.morphAttributes).length)return null;
  if(m.matrixWorld.determinant()<0)return null;
  if(!a.map&&!a.emissiveMap&&a.color&&!(a.emissive&&a.emissive.getHex())&&!BAKE.lampSet.has(m)&&/^Mesh(Lambert|Standard|Basic)Material$/.test(a.type))
    return ['VC',a.type,a.opacity,a.side,a.flatShading,a.roughness,a.metalness,a.depthWrite,a.depthTest,a.toneMapped,a.fog,m.castShadow,m.receiveShadow,m.renderOrder,m.frustumCulled,m.userData.site||''].join('|');
  return [a.type,a.color&&a.color.getHex(),a.map&&a.map.uuid,a.emissive&&a.emissive.getHex(),a.emissiveMap&&a.emissiveMap.uuid,a.emissiveIntensity,a.opacity,a.side,a.flatShading,a.roughness,a.metalness,a.depthWrite,a.depthTest,a.blending,a.alphaTest,a.toneMapped,a.fog,a.wireframe,
    m.castShadow,m.receiveShadow,m.renderOrder,m.frustumCulled,m.userData.site||''].join('|')}
function mergeGeos(list,inv,vc){let n=0;const parts=list.map(m=>{let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();const mx=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);g.applyMatrix4(mx);if(!g.attributes.normal)g.computeVertexNormals();n+=g.attributes.position.count;return g});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),col=vc?new Float32Array(n*3):null;let o=0;
  parts.forEach((g,pi)=>{const c=g.attributes.position.count;if(vc){const cc=list[pi].material.color;for(let i=0;i<c;i++){col[(o+i)*3]=cc.r;col[(o+i)*3+1]=cc.g;col[(o+i)*3+2]=cc.b}}pos.set(g.attributes.position.array.subarray(0,c*3),o*3);nor.set(g.attributes.normal.array.subarray(0,c*3),o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array.subarray(0,c*2),o*2);o+=c;g.dispose()});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(vc)G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeBoundingSphere();G.computeBoundingBox();return G}
// Merge the meshes under root (skipping subtrees in skip) and attach the merged meshes to root.
function bakeInto(root,skip,cell){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();const buckets=new Map();const v=new THREE.Vector3();
  const walk=o=>{if(skip.has(o)||o.visible===false)return;if(o!==root&&o.userData&&(o.userData.ent||o.userData.noBake))return;
    if(o.isMesh&&o!==root){const sg=bakeSig(o);if(sg){let key=sg;if(cell){o.getWorldPosition(v);key+='#'+Math.floor(v.x/cell)+','+Math.floor(v.z/cell)}let b=buckets.get(key);if(!b)buckets.set(key,b=[]);b.push(o)}}
    o.children.slice().forEach(walk)};
  walk(root);let before=0,after=0;
  buckets.forEach((list,key)=>{if(list.length<2)return;before+=list.length;after++;const m0=list[0],vc=key.startsWith('VC|');
    let mat=m0.material;if(vc){const mk=key.split('#')[0].split('|').slice(1,11).join('|');mat=BAKE.vc[mk];if(!mat){const a=m0.material;mat=a.clone();mat.color.set('#ffffff');mat.vertexColors=true;mat.needsUpdate=true;BAKE.vc[mk]=mat}}
    const mesh=new THREE.Mesh(mergeGeos(list,inv,vc),mat);
    mesh.castShadow=m0.castShadow;mesh.receiveShadow=m0.receiveShadow;mesh.renderOrder=m0.renderOrder;mesh.frustumCulled=m0.frustumCulled;if(m0.userData.site)mesh.userData.site=m0.userData.site;if(m0.userData.dyn)mesh.userData.dyn=m0.userData.dyn;
    mesh.userData.baked=1;list.forEach(m=>{m.parent&&m.parent.remove(m);m.userData.bakedInto=mesh});root.add(mesh);mesh.updateMatrix();mesh.matrixAutoUpdate=false;mesh.updateMatrixWorld(true)});
  // empty groups left behind need no matrix work
  BAKE.stat.before+=before;BAKE.stat.after+=after;return before-after}
function bakeStatic(){if(BAKE.off)return;BAKE.lampSet=new Set(T.lamps||[]);const skip=new Set([T.dyn,T.sky,T.band,T.busG,T.holo,T.sun&&T.sun.target,T.cam].filter(Boolean));(T.cars||[]).forEach(c=>c.g&&skip.add(c.g));(T.flags||[]).forEach(f=>f.m&&skip.add(f.m));(T.ents||[]).forEach(e=>e.G&&skip.add(e.G));
  const roots=[...(T.pick||[]),T.stadium].filter(g=>g&&g.parent&&!skip.has(g));roots.forEach(g=>skip.add(g));
  roots.forEach(g=>bakeInto(g,new Set([...skip].filter(x=>x!==g))));
  bakeInto(T.sc,skip,60);freezeStatic(T.sc,skip)}
function bakeDyn(){if(!T.dyn||BAKE.off)return;BAKE.lampSet=new Set(T.lamps||[]);const skip=new Set([T.busG,T.holo].filter(Boolean));(T.flags||[]).forEach(f=>f.m&&skip.add(f.m));
  const roots=T.dyn.children.filter(c=>c.isGroup&&!skip.has(c));roots.forEach(g=>skip.add(g));
  roots.forEach(g=>bakeInto(g,new Set([...skip].filter(x=>x!==g))));bakeInto(T.dyn,skip,0)}
// Objects that never move: compute their matrix once.
function freezeStatic(root,skip){root.children.forEach(o=>{if(skip.has(o)||o.userData.ent)return;if(o.isLight||o.isCamera)return;o.traverse(c=>{if(c.isLight)return;c.updateMatrix();c.matrixAutoUpdate=false})})}
// Shadows: things far outside the view cannot throw a shadow into it, so they skip the shadow pass.
const SHC={list:[],n:0,fr:new THREE.Frustum(),pm:new THREE.Matrix4(),sp:new THREE.Sphere()};
function shadowCollect(){SHC.list=[];T.sc.traverse(o=>{if(!o.isMesh||o.userData.ent)return;if(o.userData.cs0===undefined)o.userData.cs0=o.castShadow;if(!o.userData.cs0)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();SHC.list.push(o)})}
function shadowCull(){if(BAKE.off)return;if(SHC.n++%45===0)shadowCollect();T.cam.updateMatrixWorld();SHC.pm.multiplyMatrices(T.cam.projectionMatrix,T.cam.matrixWorldInverse);SHC.fr.setFromProjectionMatrix(SHC.pm);
  const fr=SHC.fr,sp=SHC.sp;
  SHC.list.forEach(o=>{if(!o.parent){return}sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);sp.radius+=26;o.castShadow=fr.intersectsSphere(sp)});
  T.ents.forEach(e=>{if(!e._cast){e._cast=[];e.G.traverse(m=>{if(m.isMesh&&m.castShadow)e._cast.push(m)})}sp.center.set(e.G.position.x,1,e.G.position.z);sp.radius=8;const on=fr.intersectsSphere(sp);if(e._con!==on){e._con=on;e._cast.forEach(m=>m.castShadow=on)}})}
/* Sim handshake: a skip only asks the simulation to stop. On the next frame the loop acknowledges it,
   stops every running action on the grounds, and only then the skipped time is calculated in one go. */
const SIM={pending:null,halted:false};
function simRequest(kind,fn){if(SIM.pending)return;SIM.pending={kind,fn};PAUSE=true}
function simHalt(){
  try{DR.groups.forEach(drKill);DR.groups=[];DR.next=9999}catch(e){}
  try{if(CO.busy){CO.busy=null}CO.next=30}catch(e){}
  try{if(PENDEV){const e=PENDEV.e;e.evWalk=false;if(e.speedEv){e.speed=e.speedEv;e.speedEv=0}PENDEV=null}}catch(e){}
  try{LIFE.balls.forEach(m=>{m.on=false;m.g.visible=false})}catch(e){}
  try{if(BUILDFX){BUILDFX.dust.forEach(d=>{T.sc.remove(d.m);d.m.geometry.dispose()});BUILDFX=null}}catch(e){}
  document.querySelectorAll('.fly').forEach(el=>el.remove());
  T.ents.forEach(e=>{e.drill=null;e.evWalk=false;e.lineup=false;e.act=null;e.hold=false;e.path=[];e.goal=null;e.tx=e.x;e.tz=e.z;e.lifeT=0});
  GOAL=null;hideCtx();SIM.halted=true}
function simStep(){const P=SIM.pending;if(!P)return false;SIM.pending=null;simHalt();try{P.fn()}finally{SIM.halted=false;DR.next=6+Math.random()*4}return true}
