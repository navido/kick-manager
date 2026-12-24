
/* Stadium builder. Fully built it is a steep, rectangular ground with a huge single-tier end stand and yellow roof pylons. */
// local coords: pitch 86 x 58, long axis x. East end (+x) holds the big wall.
const STD={pitchX:43,pitchZ:29,gap:4};
function stadCap(){const U=S.up;return 2500+[0,3500,9000][U.st_main||0]+[0,3000,8500][U.st_back||0]+[0,4000][U.st_west||0]+[1500,9000,24500][U.st_wall||0]+(U.corners?6000:0)}
function stadDemand(){return Math.round((1800+S.fans*140)*(1+(5-lvl())*1.25))}
function ticketYield(){return 6+(5-lvl())*3.5}
function stadGate(){return Math.min(stadCap(),stadDemand())}
function standMesh(par,len,rows,rowD,rowH,y0,seat,conc){const s=new THREE.Shape();s.moveTo(0,y0);for(let i=0;i<rows;i++){s.lineTo(i*rowD,y0+(i+1)*rowH);s.lineTo((i+1)*rowD,y0+(i+1)*rowH)}s.lineTo(rows*rowD,0);s.lineTo(0,0);s.lineTo(0,y0);
  const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);const m=new THREE.Mesh(g,[LM(conc),LM(seat)]);m.castShadow=m.receiveShadow=true;par.add(m);return m}
function placeStand(sg,side,spec){const G=new THREE.Group();sg.add(G);const P=STD,end=side==='e'||side==='w',len=end?P.pitchZ*2+P.gap*2:P.pitchX*2+P.gap*2,d0=end?P.pitchX+P.gap:P.pitchZ+P.gap;let depth=0,top=0;
  spec.forEach(t=>{depth+=t.off||0;const sm=standMesh(G,len,t.rows,t.rowD,t.rowH,t.y0||0,t.col,'#bfc4c8');sm.position.x=depth;
    if(t.vip){const v=mesh(new THREE.BoxGeometry(1.4,1.8,len-6),new THREE.MeshLambertMaterial({color:'#9fc6d8',emissive:'#ffd59a',emissiveIntensity:0}),depth-.5,(t.y0||0)-1.2,0,{par:G});v.material.userData.dyn=1;T.wins.push(v.material)}
    depth+=t.rows*t.rowD;top=Math.max(top,(t.y0||0)+t.rows*t.rowH)});
  mesh(new THREE.BoxGeometry(.8,top+1.5,len),LM('#d9dde0'),depth+.4,(top+1.5)/2,0,{par:G});for(let z=-len/2+3;z<len/2;z+=6)mesh(new THREE.BoxGeometry(.5,top+1.5,.5),LM('#b3b8bc'),depth+1,(top+1.5)/2,z,{par:G,noCast:true});
  const ry={e:0,w:Math.PI,n:Math.PI/2,s:-Math.PI/2}[side];G.rotation.y=ry;G.position.copy(new THREE.Vector3(d0,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),ry));
  return {depth,top,len,G,d0}}
function cable(par,a,b,col){const d=new THREE.Vector3().subVectors(b,a),L=d.length(),m=mesh(new THREE.CylinderGeometry(.07,.07,L,4),LM(col||'#4a4f55'),(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,{par,noCast:true});m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function stadiumBuild(){const U=S.up,sg=new THREE.Group();sg.position.set(STX,0,STZ);sg.userData.dyn=true;T.dyn.add(sg);T.stadium=sg;
  const seat=(S.club&&S.club.c1)||CC[0],grey='#9a9ea2';
  {const sp=new THREE.Mesh(new THREE.PlaneGeometry(86,58),new THREE.MeshLambertMaterial({map:T.X.pitch}));sp.rotation.x=-Math.PI/2;sp.position.y=.08;sg.add(sp);
   const ap=new THREE.Mesh(new THREE.PlaneGeometry(94,66),LM('#3f7d43'));ap.rotation.x=-Math.PI/2;ap.position.y=.06;sg.add(ap)}
  const T_=(rows,rowD,rowH,y0,col,off,vip)=>({rows,rowD,rowH,y0,col,off,vip});
  const SPEC={s:[[T_(6,1.2,.55,0,grey)],[T_(12,1.15,.78,0,seat)],[T_(12,1.15,.78,0,seat),T_(12,1.1,1,11.4,seat,1.8,1)]],
    n:[[T_(6,1.2,.55,0,grey)],[T_(11,1.15,.78,0,seat)],[T_(11,1.15,.78,0,seat),T_(12,1.1,1,10.6,seat,1.8)]],
    w:[[T_(5,1.2,.55,0,grey)],[T_(13,1.15,.8,0,seat)]],
    e:[[T_(7,1.2,.55,0,grey)],[T_(16,1.25,.85,0,seat)],[T_(30,1.05,.88,0,seat)]]};
  const lv=k=>U[k]||0,st={s:placeStand(sg,'s',SPEC.s[lv('st_main')]),n:placeStand(sg,'n',SPEC.n[lv('st_back')]),w:placeStand(sg,'w',SPEC.w[lv('st_west')]),e:placeStand(sg,'e',SPEC.e[lv('st_wall')])};
  if(lv('st_wall')>=2){const sl=Math.atan2(30*.88,30*1.05),t=new THREE.Mesh(new THREE.PlaneGeometry(44,10),new THREE.MeshBasicMaterial({map:signTex(CLUB.split(' ')[0].toUpperCase(),CC[0],CC[1],1024,232),transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));
    t.position.set(STD.pitchX+STD.gap+15.8,13.2+1.2,0);t.rotation.order='YXZ';t.rotation.y=-Math.PI/2;t.rotation.x=-(Math.PI/2-sl);sg.add(t)}
  if(U.corners){for(const sx of [-1,1])for(const sz of [-1,1]){const a=sx>0?st.e:st.w,b=sz>0?st.s:st.n,h=Math.min(a.top,b.top),x0=STD.pitchX+STD.gap,z0=STD.pitchZ+STD.gap,dx=Math.min(a.depth,22),dz=Math.min(b.depth,22),n=8;
    for(let i=0;i<n;i++){const f=(i+1)/n,w=dx*(1-i/n),d=dz*(1-i/n);mesh(new THREE.BoxGeometry(w,h*f,d),LM(seat),sx*(x0+dx-w/2),h*f/2,sz*(z0+dz-d/2),{par:sg})}
    mesh(new THREE.BoxGeometry(dx,h+1.5,.8),LM('#d9dde0'),sx*(x0+dx/2),(h+1.5)/2,sz*(z0+dz+.4),{par:sg});mesh(new THREE.BoxGeometry(.8,h+1.5,dz),LM('#d9dde0'),sx*(x0+dx+.4),(h+1.5)/2,sz*(z0+dz/2),{par:sg})}}
  const maxTop=Math.max(st.s.top,st.n.top,st.e.top,st.w.top);
  if(U.roof){const rh=maxTop+4,rm=LM('#eef0f1');
    ['s','n','e','w'].forEach(k=>{const s0=st[k],end=k==='e'||k==='w',G=new THREE.Group();G.rotation.y=s0.G.rotation.y;G.position.copy(s0.G.position);sg.add(G);
      const ext=U.corners?2*Math.min(end?st.s.depth:st.e.depth,22):0;mesh(new THREE.BoxGeometry(s0.depth+5,.45,s0.len+ext),rm,s0.depth/2-2,end?rh-.35:rh,0,{par:G});mesh(new THREE.BoxGeometry(.6,.9,s0.len+ext),LM(CC[0]),-4.3,end?rh-.35:rh,0,{par:G,noCast:true});
      T.lamps.push(mesh(new THREE.BoxGeometry(.6,.5,s0.len-4),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),-5.6,rh-.6,0,{par:G,noCast:true}))});
    const yel=(S.club&&S.club.c1)||CC[0],H=rh+20;for(const sz of [-1,1])for(const x of [-30,-10,10,30]){const b=sz>0?st.s:st.n,z=sz*(STD.pitchZ+STD.gap+b.depth+7);
      mesh(new THREE.BoxGeometry(1.8,H,1.8),SM(yel,{roughness:.55,metalness:.2}),x,H/2,z,{par:sg});for(let y=4;y<H;y+=4)mesh(new THREE.BoxGeometry(2.2,.2,2.2),SM(yel),x,y,z,{par:sg,noCast:true});
      cable(sg,new THREE.Vector3(x,H,z),new THREE.Vector3(x,rh+.4,sz*(STD.pitchZ+STD.gap-4)));cable(sg,new THREE.Vector3(x,H,z),new THREE.Vector3(x,rh+.4,sz*(STD.pitchZ+STD.gap+b.depth*.5)))}}
  else if(U.stadlights){for(const [x,z] of [[-50,-36],[50,-36],[-50,36],[50,36]]){mesh(new THREE.CylinderGeometry(.6,.9,30,8),SM('#9aa5a0'),x,15,z,{par:sg});const hd=mesh(new THREE.BoxGeometry(7,4,1),SM('#2b3238'),x,30,z,{par:sg});hd.lookAt(sg.position.x,0,sg.position.z);T.lamps.push(mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({color:'#e9e2cf'}),0,0,.55,{par:hd,noCast:true}))}}
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(36,4),new THREE.MeshBasicMaterial({map:signTex((S.spons.naming?S.spons.naming.n:S.club.stadium).toUpperCase(),'#14181b','#ffffff',1024,114)}));
  nm.position.set(0,Math.max(4,st.s.top-1),STD.pitchZ+STD.gap+st.s.depth+1.45);sg.add(nm);nm.userData.noBake=1;T.stSign=nm;
  sg.traverse(m=>{if(m.isMesh)m.userData.site='stadium'});T.sites.stadium={key:'stadium',x:STX,z:STZ+STD.pitchZ+STD.gap+st.s.depth+8}}
