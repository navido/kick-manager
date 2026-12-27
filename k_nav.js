/* ===== Pathfinding ===== */
const NAV={x0:-104,z0:-84,cs:1,w:0,h:0,g:null};
function buildNav(){const N=NAV;N.w=Math.ceil((110-N.x0)/N.cs);N.h=Math.ceil((130-N.z0)/N.cs);N.g=new Uint8Array(N.w*N.h);
  const solids=[...T.solid,[-37,-25,-35,-23]];const inf=.55;
  solids.forEach(b=>{const i0=Math.max(0,Math.floor((b[0]-inf-N.x0)/N.cs)),i1=Math.min(N.w-1,Math.floor((b[2]+inf-N.x0)/N.cs)),j0=Math.max(0,Math.floor((b[1]-inf-N.z0)/N.cs)),j1=Math.min(N.h-1,Math.floor((b[3]+inf-N.z0)/N.cs));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)N.g[j*N.w+i]=1});
  // Edge of the world
  for(let i=0;i<N.w;i++){N.g[i]=1;N.g[(N.h-1)*N.w+i]=1}for(let j=0;j<N.h;j++){N.g[j*N.w]=1;N.g[j*N.w+N.w-1]=1}
  unstick();if(typeof buildPaths==='function')buildPaths()}
/* Anyone standing inside a building after an upgrade is moved outside */
function unstick(){(T.ents||[]).forEach(e=>{if(!e.G||!e.G.visible)return;const x=e.x,z=e.z;if(x<NAV.x0||z<NAV.z0||!navBlocked(x,z))return;const [i,j]=cellOf(x,z),[a,b]=nearestFree(i,j),nx=NAV.x0+(a+.5)*NAV.cs,nz=NAV.z0+(b+.5)*NAV.cs;e.G.position.set(nx,0,nz);const g=e.goal;e.steer(nx,nz);if(g&&e.kind!=='me')e.go(g[0],g[1])});if(typeof GOAL!=='undefined')GOAL=null}
const cellOf=(x,z)=>[Math.floor((x-NAV.x0)/NAV.cs),Math.floor((z-NAV.z0)/NAV.cs)];
function navBlocked(x,z){const [i,j]=cellOf(x,z);if(i<0||j<0||i>=NAV.w||j>=NAV.h)return true;return NAV.g[j*NAV.w+i]===1}
function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az)||1,n=Math.ceil(d/(NAV.cs*.35)),px=-(bz-az)/d*.45,pz=(bx-ax)/d*.45;for(let k=1;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(navBlocked(x,z)||navBlocked(x+px,z+pz)||navBlocked(x-px,z-pz))return false}return true}
function nearestFree(i,j){const N=NAV;for(let r=1;r<40;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,b=j+dj;if(a>0&&b>0&&a<N.w-1&&b<N.h-1&&!N.g[b*N.w+a])return [a,b]}return [i,j]}
function findPath(sx,sz,tx,tz){const N=NAV;if(los(sx,sz,tx,tz)&&!navBlocked(tx,tz))return [[tx,tz]];
  let [si,sj]=cellOf(sx,sz),[ti,tj]=cellOf(tx,tz);si=clamp(si,1,N.w-2);sj=clamp(sj,1,N.h-2);ti=clamp(ti,1,N.w-2);tj=clamp(tj,1,N.h-2);
  if(N.g[sj*N.w+si])[si,sj]=nearestFree(si,sj);let freeT=true;if(N.g[tj*N.w+ti]){[ti,tj]=nearestFree(ti,tj);freeT=false}
  const W=N.w,start=sj*W+si,goal=tj*W+ti,gS=new Float32Array(N.w*N.h).fill(1e9),from=new Int32Array(N.w*N.h).fill(-1),closed=new Uint8Array(N.w*N.h);
  const heap=[],push=(n,f)=>{heap.push([f,n]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  const hh=n=>{const i=n%W,j=(n/W)|0,dx=Math.abs(i-ti),dz=Math.abs(j-tj);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
  gS[start]=0;push(start,hh(start));let found=false,it=0;
  while(heap.length&&it++<60000){const [,n]=pop();if(closed[n])continue;closed[n]=1;if(n===goal){found=true;break}const i=n%W,j=(n/W)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj,m=b*W+a;if(N.g[m]||closed[m])continue;if(di&&dj&&(N.g[j*W+a]||N.g[b*W+i]))continue;const c=gS[n]+(di&&dj?1.414:1);if(c<gS[m]){gS[m]=c;from[m]=n;push(m,c+hh(m))}}}
  if(!found)return [[tx,tz]];
  const pts=[];for(let n=goal;n!==-1&&n!==start;n=from[n])pts.push([N.x0+(n%W+.5)*N.cs,N.z0+(((n/W)|0)+.5)*N.cs]);pts.reverse();if(freeT)pts.push([tx,tz]);
  // Smoothing
  const out=[];let cx=sx,cz=sz,k=0;while(k<pts.length){let far=k;for(let q=pts.length-1;q>k;q--){if(los(cx,cz,pts[q][0],pts[q][1])){far=q;break}}out.push(pts[far]);cx=pts[far][0];cz=pts[far][1];k=far+1}return out}
/* ===== Occlusion: buildings become transparent, the character gets an outline ===== */
const OCC={on:new Map(),ray:new THREE.Raycaster()};
function occlusion(dt){const me=T.me;if(!me)return;const ce=ctlEnt(),targets=[];if(ce)targets.push([ce.x,1,ce.z]);if(CTX&&CTX.kind&&CTX!==ce)targets.push([CTX.x,1,CTX.z]);if(!targets.length&&!OCC.on.size){if(T.meGhost)T.meGhost.forEach(g=>g.visible=false);return}
  const objs=[...T.pick,T.stadium,...T.dyn.children.filter(c=>c.isGroup)].filter(Boolean),hitNow=new Set();let hidden=false;
  targets.forEach(([x,y,z],ti)=>{const p=new THREE.Vector3(x,y,z),dir=p.clone().sub(T.cam.position);const dist=dir.length();dir.normalize();OCC.ray.set(T.cam.position,dir);OCC.ray.far=dist-.5;
    OCC.ray.intersectObjects(objs,true).forEach(h=>{let o=h.object;let root=o;while(root.parent&&!objs.includes(root))root=root.parent;hitNow.add(root);if(ti===0&&ce===me)hidden=true})});
  objs.forEach(root=>{const want=hitNow.has(root)?(root===T.stadium?.12:.25):1;let cur=OCC.on.get(root);if(cur===undefined){if(want===1)return;cur=1;root.traverse(m=>{if(m.isMesh&&!m.userData.occM){m.userData.occM=m.material;m.material=Array.isArray(m.material)?m.material.map(x=>x.clone()):m.material.clone();(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{x.transparent=true;x.userData.baseOp=x.opacity})}})}
    const nv=lerp(cur,want,Math.min(1,dt*8));OCC.on.set(root,nv);root.traverse(m=>{if(m.isMesh&&m.userData.occM)(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{x.opacity=x.userData.baseOp*nv;x.depthWrite=nv>.95})});
    if(want===1&&nv>.995){root.traverse(m=>{if(m.isMesh&&m.userData.occM){(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x.dispose());m.material=m.userData.occM;delete m.userData.occM}});OCC.on.delete(root)}});
  if(T.meGhost)T.meGhost.forEach(g=>g.visible=hidden)}
function makeGhost(){const mat=new THREE.MeshBasicMaterial({color:'#ffc43a',transparent:true,opacity:.55,depthTest:false,depthWrite:false});T.meGhost=[];
  T.me.G.traverse(m=>{if(m.isMesh&&!m.userData.ghost){const g=new THREE.Mesh(m.geometry,mat);g.userData.ghost=1;g.renderOrder=999;g.visible=false;m.add(g);T.meGhost.push(g)}})}
