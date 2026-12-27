/* Surrounding town, visible in the isometric view */
const STX=290,STZ=-110;
function inStad(x,z,m){return Math.abs(x-STX)<92+(m||0)&&Math.abs(z-STZ)<74+(m||0)}
function town(){const r=rng(77),inside=(x,z,m)=>(x>-84-(m||0)&&x<104+(m||0)&&z>-62-(m||0)&&z<126+(m||0))||inStad(x,z,m);
  const at=T.X.asph.clone();at.needsUpdate=true;at.wrapS=at.wrapT=THREE.RepeatWrapping;const roadM=new THREE.MeshLambertMaterial({map:at});const lineM=LM('#e8e4d8'),walkM=LM('#bdb6a6');
  const S0=-330,S1=360,STEP=40;T.roads=[];
  for(let v=S0;v<=S1;v+=STEP){// Streets in x and z direction
    for(const dir of [0,1]){const segs=[];let a=S0;for(let u=S0;u<=S1;u+=4){const [x,z]=dir?[v,u]:[u,v];const inn=inside(x,z,6);if(inn&&a!==null){if(u-a>8)segs.push([a,u-4]);a=null}else if(!inn&&a===null)a=u}if(a!==null)segs.push([a,S1]);
      segs.forEach(([u0,u1])=>{const L=u1-u0,c=(u0+u1)/2;const t2=at.clone();t2.needsUpdate=true;t2.repeat.set(dir?1:L/8,dir?L/8:1);const m=new THREE.Mesh(new THREE.PlaneGeometry(dir?8:L,dir?L:8),new THREE.MeshLambertMaterial({map:t2}));m.rotation.x=-Math.PI/2;m.position.set(dir?v:c,.035,dir?c:v);m.receiveShadow=true;T.sc.add(m);
        const w=new THREE.Mesh(new THREE.PlaneGeometry(dir?11:L,dir?L:11),walkM);w.rotation.x=-Math.PI/2;w.position.set(dir?v:c,.025,dir?c:v);w.receiveShadow=true;T.sc.add(w);
        for(let u=u0+2;u<u1;u+=6){const d=new THREE.Mesh(new THREE.PlaneGeometry(dir?.18:2.4,dir?2.4:.18),lineM);d.rotation.x=-Math.PI/2;d.position.set(dir?v:u,.05,dir?u:v);T.sc.add(d)}
        T.roads.push({dir,v,u0,u1})})}}
  // ===== Houses: districts with their own types =====
  const o=new THREE.Object3D(),c=new THREE.Color();
  const B=[],GR=[],HP=[],CH=[],AW=[],WB=[],GL=[],PV=[];// body, gable roof, hip roof, chimney, awning, window band, glass band, pavement
  const P={brick:['#9c4a35','#a8573e','#8a3f2e','#b86b4b','#7d3a2c','#c9a27e','#b5651d'],stock:['#d8c7a3','#cdb891','#e2d3b5'],pastel:['#f2d7d0','#cfe0e8','#f3e6b5','#d9e8cf','#e9d3e6','#f6efe2','#c9dcef'],
    render:['#efe6d6','#e7d3bd','#f4efe6','#e9dfcf'],flat:['#c9c3b8','#b9b1a3','#d6d0c6','#a6a9ad','#e3ddd2','#8f9499'],office:['#c4c7c9','#d9dcdd','#a9b3ba'],
    slate:['#4a4f57','#3d434a','#555b63'],tile:['#8e3b2c','#a2462f','#6b4a3a','#7a3328'],awn:['#c62828','#2e7d32','#1565c0','#f9a825','#6a1b9a','#00838f','#ef6c00','#37474f']};
  const pk=a=>a[Math.floor(r()*a.length)];
  const box=(x,z,w,d,h,ry,col,win)=>{B.push([x,z,w,d,h,ry,col]);if(win)WB.push([x,z,w,d,h,ry,win])};
  const LMK=[];// Landmarks: [type,x,z]
  let church=0,school=0,market=0,petrol=0,factory=0,park=0;
  for(let gx=S0;gx<S1;gx+=STEP)for(let gz=S0;gz<S1;gz+=STEP){const cx=gx+STEP/2,cz=gz+STEP/2;if(inside(cx,cz,20))continue;
    const dist=Math.hypot(cx-10,cz-10),k=r(),ang=Math.atan2(cz,cx);
    // Special buildings
    if(!church&&dist<190&&k<.12){church=1;LMK.push(['church',cx,cz]);continue}
    if(!school&&dist<230&&k<.1){school=1;LMK.push(['school',cx,cz]);continue}
    if(market<2&&dist>150&&dist<300&&k<.07){market++;LMK.push(['market',cx,cz]);continue}
    if(petrol<2&&k<.05){petrol++;LMK.push(['petrol',cx,cz]);continue}
    if(factory<3&&ang>1.2&&dist>220&&k<.18){factory++;LMK.push(['factory',cx,cz]);continue}
    if(park<4&&k<.06){park++;LMK.push(['park',cx,cz]);continue}
    if(k<.05){for(let t=0;t<14;t++)TREES.push([cx+(r()-.5)*24,cz+(r()-.5)*24,1+r()*.6]);continue}
    const zone=dist<170?(r()<.5?'terrace':r()<.6?'detached':r()<.5?'shops':'semi'):dist<270?(r()<.3?'flats':r()<.35?'shops':r()<.4?'terrace':r()<.5?'office':'semi'):(r()<.38?'tower':r()<.4?'office':r()<.5?'flats':'shops');
    if(zone==='terrace'){const col=pk(r()<.75?P.brick:P.stock),roofC=pk(P.slate);for(const side of [-1,1]){const n=6+Math.floor(r()*3),w=26/n,h=6+Math.floor(r()*2)*2.4,colS=r()<.25?null:col;
        for(let q=0;q<n;q++){const x=cx-13+w*(q+.5),z=cz+side*9,cl=colS||pk(P.pastel);box(x,z,w-.05,8,h,0,cl,'h');GR.push([x,z,w+.05,8.6,h,side<0?0:Math.PI,roofC,w*.5]);if(q%2===0)CH.push([x+w*.3,z,h+2.4])}}
      for(let t=0;t<4;t++)TREES.push([cx+(r()-.5)*20,cz+(r()-.5)*4,.7+r()*.3])}
    else if(zone==='semi'||zone==='detached'){const spots=zone==='semi'?[[-8,-8],[8,-8],[-8,8],[8,8]]:[[-9,-9],[9,-9],[-9,9],[9,9],[0,0]];
      spots.forEach(([ox,oz])=>{if(r()<.15)return;const w=7+r()*3,dd=7+r()*2,h=4.6+Math.floor(r()*2)*2.6,ry=oz<0?0:Math.PI,cl=pk(r()<.5?P.render:r()<.6?P.brick:P.pastel),rc=pk(r()<.6?P.tile:P.slate);
        box(cx+ox,cz+oz,w,dd,h,ry,cl,'h');if(r()<.5)HP.push([cx+ox,cz+oz,w+.6,dd+.6,h,rc,2.2+r()*1]);else GR.push([cx+ox,cz+oz,dd+.6,w+.6,h,ry+Math.PI/2,rc,w*.42]);if(r()<.6)CH.push([cx+ox+w*.3,cz+oz,h+2.2]);
        for(let t=0;t<2;t++)TREES.push([cx+ox+(r()-.5)*10,cz+oz+(r()<.5?-5:5),.6+r()*.4])})}
    else if(zone==='shops'){PV.push([cx,cz,30,30]);for(const side of [-1,1]){let x=cx-14;while(x<cx+13){const w=4+r()*5,h=5+Math.floor(r()*3)*2.8,z=cz+side*10,ry=side<0?Math.PI:0;
        box(x+w/2,z,w-.1,9,h,ry,pk(r()<.5?P.brick:P.pastel),'s');AW.push([x+w/2,z-side*4.7,w-.4,pk(P.awn)]);if(r()<.4)GR.push([x+w/2,z,w,9.4,h,side<0?0:Math.PI,pk(P.slate),3]);x+=w}}}
    else if(zone==='flats'){PV.push([cx,cz,30,30]);const n=r()<.5?1:2;for(let q=0;q<n;q++){const w=n===1?24:11,dd=n===1?12:22,h=14+Math.floor(r()*5)*3,x=cx+(n===1?0:(q?7:-7));box(x,cz,w,dd,h,0,pk(P.flat),'f');CH.push([x+w*.3,cz,h+1.4])}}
    else if(zone==='office'){PV.push([cx,cz,30,30]);for(const [ox,oz] of r()<.5?[[-7,0],[7,0]]:[[0,0]]){const w=ox?11:20,dd=ox?20:16,h=16+r()*18,x=cx+ox;box(x,cz+oz,w,dd,h,0,pk(P.office),null);GL.push([x,cz+oz,w,dd,h,r()<.5?'#6f97b3':'#5f86a3'])}}
    else {PV.push([cx,cz,30,30]);const w=12+r()*8,dd=12+r()*8,h=30+r()*45;box(cx,cz,w,dd,h,0,pk(P.office),null);GL.push([cx,cz,w,dd,h,pk(['#5f86a3','#6f97b3','#4f7591','#7aa0b8','#86a9bf'])]);if(r()<.5){box(cx,cz,w*.6,dd*.6,h+6,0,'#9aa3aa',null)}else{box(cx-w*.2,cz,w*.25,dd*.3,h+2.5,0,'#7d858c',null);box(cx+w*.2,cz+dd*.2,w*.2,dd*.2,h+1.6,0,'#8d959c',null)}}
  }
  // Instances
  const inst=(geo,mat,arr,fn)=>{if(!arr.length)return null;const m=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((a,i)=>{fn(a,i,m)});m.castShadow=m.receiveShadow=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;T.sc.add(m);return m};
  const bodyG=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
  inst(bodyG,new THREE.MeshLambertMaterial({color:'#ffffff'}),B,([x,z,w,d,h,ry,col],i,m)=>{o.position.set(x,0,z);o.rotation.set(0,ry,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))});
  const pr=new THREE.Shape();pr.moveTo(-.5,0);pr.lineTo(.5,0);pr.lineTo(0,1);pr.lineTo(-.5,0);const gableG=new THREE.ExtrudeGeometry(pr,{depth:1,bevelEnabled:false});gableG.translate(0,0,-.5);
  inst(gableG,new THREE.MeshLambertMaterial({color:'#ffffff'}),GR,([x,z,len,dep,h,ry,col,rh],i,m)=>{o.position.set(x,h,z);o.rotation.set(0,ry+Math.PI/2,0);o.scale.set(dep,rh,len);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))});
  const hipG=new THREE.ConeGeometry(.7071,1,4,1).rotateY(Math.PI/4).translate(0,.5,0);
  inst(hipG,new THREE.MeshLambertMaterial({color:'#ffffff',flatShading:true}),HP,([x,z,w,d,h,col,rh],i,m)=>{o.position.set(x,h,z);o.rotation.set(0,0,0);o.scale.set(w,rh,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))});
  inst(new THREE.BoxGeometry(.7,1.6,.7).translate(0,0,0),LM('#7a4b3a'),CH,([x,z,y],i,m)=>{o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  const awG=new THREE.BoxGeometry(1,.18,1.6);awG.rotateX(.35);
  inst(awG,new THREE.MeshLambertMaterial({color:'#ffffff'}),AW,([x,z,w,col],i,m)=>{o.position.set(x,2.9,z);o.rotation.set(0,0,0);o.scale.set(w,1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))});
  inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),LM('#b4ada0'),PV,([x,z,w,d],i,m)=>{o.position.set(x,.02,z);o.rotation.set(0,0,0);o.scale.set(w,1,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  // Window bands (houses, shops, apartment blocks), lit in the evening
  const winTex=(dense)=>cvTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);const n=dense?4:3;for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle='#4f6f86';g.fillRect(x*w/n+w/n*.25,y*h/n+h/n*.3,w/n*.5,h/n*.45)}},true);
  const emTex=cvTex(64,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const q=rng(4);for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(q()<.5){g.fillStyle='#ffd590';g.fillRect(x*16+4,y*16+5,8,8)}}},true);
  T.winBand=new THREE.MeshLambertMaterial({map:winTex(true),transparent:true,emissive:'#ffcf80',emissiveIntensity:0,emissiveMap:emTex});
  inst(new THREE.BoxGeometry(1.01,1,1.01).translate(0,.5,0),T.winBand,WB,([x,z,w,d,h,ry,kind],i,m)=>{const y0=kind==='s'?3.4:.7;o.position.set(x,y0,z);o.rotation.set(0,ry,0);o.scale.set(w,Math.max(1,h-y0-.5),d);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  T.wins.push(T.winBand);
  // Glass fronts (offices, towers)
  const glassMap=cvTex(64,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=8)g.fillRect(0,y,w,1.5);for(let x=0;x<w;x+=8)g.fillRect(x,0,1,h)},true);glassMap.wrapS=glassMap.wrapT=THREE.RepeatWrapping;glassMap.repeat.set(2,6);
  const glassEm=cvTex(64,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const q=rng(9);for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8)if(q()<.35){g.fillStyle='#ffe0a0';g.fillRect(x+1,y+2,6,5)}},true);glassEm.wrapS=glassEm.wrapT=THREE.RepeatWrapping;glassEm.repeat.set(2,6);
  const glassM=new THREE.MeshStandardMaterial({color:'#ffffff',map:glassMap,roughness:.3,metalness:.12,emissive:'#ffd08a',emissiveMap:glassEm,emissiveIntensity:0});T.wins.push(glassM);
  inst(new THREE.BoxGeometry(1.02,1,1.02).translate(0,.5,0),glassM,GL,([x,z,w,d,h,col],i,m)=>{o.position.set(x,1.2,z);o.rotation.set(0,0,0);o.scale.set(w,h-2.4,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))});
  // Landmarks
  LMK.forEach(([t,x,z])=>landmark(t,x,z,r));
  // Trees (instanced)
  const tg=new THREE.CylinderGeometry(.2,.3,2.4,5);tg.translate(0,1.2,0);const cg=new THREE.IcosahedronGeometry(1.7,0);cg.translate(0,3.6,0);
  const it=new THREE.InstancedMesh(tg,LM('#6b4a32'),TREES.length),ic=new THREE.InstancedMesh(cg,new THREE.MeshLambertMaterial({color:'#ffffff',flatShading:true}),TREES.length);const tc=['#4f8f3f','#5a9c46','#447f3a','#6aa04c','#3f7a3a'];
  TREES.forEach(([x,z,s],i)=>{o.position.set(x,0,z);o.rotation.set(0,i,0);o.scale.set(s,s,s);o.updateMatrix();it.setMatrixAt(i,o.matrix);ic.setMatrixAt(i,o.matrix);ic.setColorAt(i,c.set(tc[i%5]))});
  [it,ic].forEach(m=>{m.castShadow=m.receiveShadow=true;T.sc.add(m)});ic.instanceColor.needsUpdate=true;
  // Moving cars
  T.cars=[];const cc=['#c8ccd0','#1d1f22','#7a1f1f','#2a4d7a','#e7e7e2','#d6a21e','#2f5d3a','#f2f2f2'];
  for(let i=0;i<34;i++){const rd=T.roads[Math.floor(r()*T.roads.length)];if(!rd||rd.u1-rd.u0<30){continue}const g=car(0,0,0,cc[i%cc.length],['hatch','saloon','estate','suv','van','hatch','saloon'][i%7]);g.scale.setScalar(1.1);T.cars.push({g,rd,u:rd.u0+r()*(rd.u1-rd.u0),sp:(6+r()*6)*(r()<.5?1:-1)})}}
function tickCars(dt){(T.cars||[]).forEach(C=>{const rd=C.rd;C.u+=C.sp*dt;if(C.u>rd.u1)C.u=rd.u0;if(C.u<rd.u0)C.u=rd.u1;const lane=C.sp>0?-1.9:1.9;
  if(rd.dir){C.g.position.set(rd.v+lane,0,C.u);C.g.rotation.y=C.sp>0?0:Math.PI}else{C.g.position.set(C.u,0,rd.v-lane);C.g.rotation.y=C.sp>0?Math.PI/2:-Math.PI/2}})}
let TREES=[];

/* Special buildings in the town */
function landmark(t,x,z,r){const M=(g,c,px,py,pz,o)=>{const m=new THREE.Mesh(g,typeof c==='string'?LM(c):c);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;if(o&&o.ry)m.rotation.y=o.ry;T.sc.add(m);return m};
  const gab=(px,pz,len,dep,h,rh,col,ry)=>{const pr=new THREE.Shape();pr.moveTo(-dep/2,0);pr.lineTo(dep/2,0);pr.lineTo(0,rh);pr.lineTo(-dep/2,0);const g=new THREE.ExtrudeGeometry(pr,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);const m=M(g,col,px,h,pz);m.rotation.y=ry||0;return m};
  const pave=(w,d,col)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),LM(col||'#b4ada0'));p.rotation.x=-Math.PI/2;p.position.set(x,.025,z);p.receiveShadow=true;T.sc.add(p)};
  if(t==='church'){pave(30,30,'#a8a394');M(new THREE.BoxGeometry(9,7,20).translate(0,3.5,0),'#c9bfa8',x,0,z+2);gab(x,z+2,20.4,9.6,7,5,'#4a4f57');M(new THREE.BoxGeometry(5,15,5).translate(0,7.5,0),'#bdb39b',x,0,z-10);
    M(new THREE.ConeGeometry(3.4,11,4).rotateY(Math.PI/4).translate(0,5.5,0),'#3d434a',x,15,z-10);M(new THREE.BoxGeometry(.3,2,.3),'#d4af37',x,26.5,z-10);M(new THREE.BoxGeometry(1.2,.3,.3),'#d4af37',x,26.9,z-10);
    for(let i=0;i<6;i++)M(new THREE.BoxGeometry(.6,.9,.2).translate(0,.45,0),'#8a8f94',x-11+(i%3)*1.6,0,z+8+Math.floor(i/3)*2.4)}
  else if(t==='school'){pave(30,30,'#c6c0b2');M(new THREE.BoxGeometry(24,7,8).translate(0,3.5,0),'#b5653f',x,0,z-9);M(new THREE.BoxGeometry(8,7,14).translate(0,3.5,0),'#b5653f',x-8,0,z+2);
    M(new THREE.BoxGeometry(24.2,.6,8.2),'#e8e2d4',x,7.2,z-9);const ct=new THREE.Mesh(new THREE.PlaneGeometry(14,10),LM('#3b7bbf'));ct.rotation.x=-Math.PI/2;ct.position.set(x+5,.04,z+6);T.sc.add(ct);
    const ln=new THREE.Mesh(new THREE.PlaneGeometry(13,.15),LM('#ffffff'));ln.rotation.x=-Math.PI/2;ln.position.set(x+5,.05,z+6);T.sc.add(ln);for(const sx of [-1,1])M(new THREE.CylinderGeometry(.08,.08,3,6),'#ddd',x+5+sx*6,1.5,z+6)}
  else if(t==='market'){pave(32,32,'#5c5f63');M(new THREE.BoxGeometry(26,6,14).translate(0,3,0),'#e9e7e1',x,0,z-7);M(new THREE.BoxGeometry(26.2,1.2,14.2),'#e65100',x,6,z-7);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(12,1.6),new THREE.MeshBasicMaterial({map:signTex(pk2(r,['FRESHCO','VALUMART','CORNER FOODS']),'#e65100','#ffffff',512,72)}));sg.position.set(x,4.6,z+.02);T.sc.add(sg);
    const cs=['#c8ccd0','#1d1f22','#7a1f1f','#2a4d7a','#e7e7e2','#5b6066','#9a7b3c'];for(let i=0;i<12;i++)if(r()<.7){const g=carMesh(['hatch','estate','saloon','suv','van'][Math.floor(r()*5)],cs[Math.floor(r()*cs.length)]);g.position.set(x-11+(i%6)*4.2,0,z+6+Math.floor(i/6)*6);g.rotation.y=Math.floor(i/6)?Math.PI:0;T.sc.add(g)}}
  else if(t==='petrol'){pave(30,30,'#8b8e92');M(new THREE.BoxGeometry(16,.6,9),'#f2f2f2',x,5,z);for(const [a,b] of [[-6,-3],[6,-3],[-6,3],[6,3]])M(new THREE.CylinderGeometry(.25,.25,5,8).translate(0,2.5,0),'#d0d0d0',x+a,0,z+b);
    M(new THREE.BoxGeometry(16.2,.4,9.2),'#2e7d32',x,5.4,z);for(const a of [-3,3])M(new THREE.BoxGeometry(.8,1.6,.6).translate(0,.8,0),'#2e7d32',x+a,0,z);M(new THREE.BoxGeometry(10,3.6,6).translate(0,1.8,0),'#ffffff',x,0,z-11)}
  else if(t==='factory'){pave(32,32,'#9a958a');for(let i=0;i<4;i++){M(new THREE.BoxGeometry(6,6,22).translate(0,3,0),'#9fa4a6',x-9+i*6,0,z);const pr=new THREE.Shape();pr.moveTo(-3,0);pr.lineTo(3,0);pr.lineTo(3,2.6);pr.lineTo(-3,0);const g=new THREE.ExtrudeGeometry(pr,{depth:22,bevelEnabled:false});g.translate(0,0,-11);M(g,i%2?'#6f7a80':'#7c878c',x-9+i*6,6,z)}
    M(new THREE.CylinderGeometry(1.1,1.5,26,10).translate(0,13,0),'#8c4a3a',x+12,0,z+9);M(new THREE.CylinderGeometry(1.15,1.15,1,10),'#f2f2f2',x+12,22,z+9);T.chimney=[x+12,26.5,z+9]}
  else if(t==='park'){const g=new THREE.Mesh(new THREE.PlaneGeometry(30,30),LM('#5fa84a'));g.rotation.x=-Math.PI/2;g.position.set(x,.03,z);g.receiveShadow=true;T.sc.add(g);
    const pd=new THREE.Mesh(new THREE.CircleGeometry(6,24),new THREE.MeshStandardMaterial({color:'#4f8fbf',roughness:.15,metalness:.2}));pd.rotation.x=-Math.PI/2;pd.position.set(x+3,.05,z-2);T.sc.add(pd);
    const pth=new THREE.Mesh(new THREE.RingGeometry(9,10.4,32),LM('#d8ccb0'));pth.rotation.x=-Math.PI/2;pth.position.set(x,.04,z);T.sc.add(pth);
    for(let i=0;i<10;i++)TREES.push([x+(r()-.5)*26,z+(r()-.5)*26,1+r()*.6]);M(new THREE.CylinderGeometry(2.2,2.2,.3,8),'#e8e2d4',x-7,3.2,z+7);for(let i=0;i<6;i++)M(new THREE.CylinderGeometry(.12,.12,3.2,6).translate(0,1.6,0),'#e8e2d4',x-7+Math.cos(i)*2,0,z+7+Math.sin(i)*2)}}
function pk2(r,a){return a[Math.floor(r()*a.length)]}
