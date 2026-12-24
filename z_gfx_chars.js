/* ===== People, balls, birds =====
   One person = one mesh = one draw call (plus one in the shadow pass). The pivots L,R,A1,A2,head,torso stay plain
   groups that every other file may turn; the shader reads their matrices and also bends knees and elbows.
   Looks are a small colour palette per person, shapes are shared, all shirts and numbers live in one texture. */
const GC={geo:{},rm:matchMedia('(prefers-reduced-motion:reduce)'),tex:null,cv:null,cell:{},num:{},nn:0,lo:false,nb:0,v:null,off:null};
/* palette slots */
const gcS={shirt:0,sleeve:1,trim:2,leg:3,sock:4,skin:5,hair:6,boot:7,white:8,dark:9,cap:10,mouth:11,brim:12,beard:13,iris:14,lip:15,brow:16,fade:17,blush:18,eye:19};
/* a little softer than true sRGB, so dark cloth keeps its shape in the shade */
const gcL=c=>new THREE.Color(c).convertGammaToLinear(1.8);
/* ---- shapes ---- */
/* cartoon people: sculpted from smooth grids. q = 0 far, 1 near, 2 close-up */
function gcBuild(v,lo,close){const P=[],N=[],A=[],U=[],I=[],S=gcS,F=!!v.w,Y=!!v.y,W=F||Y,Q=lo?.5:close?1.7:.74,sg=n=>Math.max(5,Math.round(n*Q)),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},ga=x=>Math.exp(-x*x);
  const lerpK=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const a=K[i-1],b=K[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t)}return K[K.length-1][1]};
  /* rows of points [x,y,z,slot,shade,u,v,tx]; normals are smoothed over the grid */
  const grid=(b,R,closed)=>{const n=R.length,m=R[0].length,k0=P.length/3,nn=new Float32Array(n*m*3),at=(i,j)=>R[i][j],add=(i,j,x,y,z)=>{const k=(i*m+j)*3;nn[k]+=x;nn[k+1]+=y;nn[k+2]+=z};
    const tri=(a,b2,c)=>{const p=at(...a),q=at(...b2),r=at(...c),ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;if(x*x+y*y+z*z<1e-20)return;I.push(k0+a[0]*m+a[1],k0+b2[0]*m+b2[1],k0+c[0]*m+c[1]);for(const e of [a,b2,c])add(e[0],e[1],x,y,z)};
    for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){tri([i,j],[i+1,j],[i,j+1]);tri([i,j+1],[i+1,j],[i+1,j+1])}
    if(closed)for(let i=0;i<n;i++)for(let c=0;c<3;c++){const a=(i*m)*3+c,e=(i*m+m-1)*3+c,s=nn[a]+nn[e];nn[a]=nn[e]=s}
    /* poles: one common normal */
    for(const i of [0,n-1]){const p=at(i,0),q=at(i,m>>2),r=at(i,m>>1);if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])+Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2])<1e-3){let s=[0,0,0];for(let j=0;j<m;j++)for(let c=0;c<3;c++)s[c]+=nn[(i*m+j)*3+c];for(let j=0;j<m;j++)for(let c=0;c<3;c++)nn[(i*m+j)*3+c]=s[c]}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=at(i,j),k=(i*m+j)*3,l=Math.hypot(nn[k],nn[k+1],nn[k+2])||1;P.push(p[0],p[1],p[2]);N.push(nn[k]/l,nn[k+1]/l,nn[k+2]/l);A.push(b,p[3],p[4]===undefined?1:p[4],p[7]||0);U.push(p[5]||0,p[6]||0)}};
  /* tube along a path: rings [x,y,z,r side,r front,slot,shade] */
  const sweep=(b,seg,R,o)=>{o=o||{};seg=sg(seg);if(o.sm&&!lo){const L=[],m=close?4:1,g=i=>R[Math.max(0,Math.min(o.sm-1,i))];for(let i=0;i<o.sm-1;i++)for(let q=0;q<m;q++){const t=q/m,a=g(i-1),b2=g(i),c=g(i+1),d=g(i+2);L.push([0,1,2,3,4,5,6].map(k=>{if(k===5)return b2[5];const f=x=>x[k]===undefined?1:x[k];return .5*(2*f(b2)+(f(c)-f(a))*t+(2*f(a)-5*f(b2)+4*f(c)-f(d))*t*t+(3*f(b2)-f(a)-3*f(c)+f(d))*t*t*t)}))}R=[...L,...R.slice(o.sm-1)]}const n=R.length,rows=[];for(let i=0;i<n;i++){const r=R[i],a=R[Math.max(0,i-1)],c=R[Math.min(n-1,i+1)];let t=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=Math.hypot(...t)||1;t=t.map(x=>x/l);if(o.t)t=o.t;
      let w=Math.abs(t[2])>.8?[0,1,0]:[0,0,1];const d=w[0]*t[0]+w[1]*t[1]+w[2]*t[2];w=w.map((x,k)=>x-d*t[k]);l=Math.hypot(...w);w=w.map(x=>x/l);const u=[w[1]*t[2]-w[2]*t[1],w[2]*t[0]-w[0]*t[2],w[0]*t[1]-w[1]*t[0]],row=[];
      for(let j=0;j<=seg;j++){const f=-Math.PI/2+j/seg*Math.PI*2;let s=Math.sin(f),k=Math.cos(f);if(o.sq){s=Math.sign(s)*Math.pow(Math.abs(s),o.sq);k=Math.sign(k)*Math.pow(Math.abs(k),o.sq)}const wr=o.wr?1+o.wr(j/seg*Math.PI*2,i/(n-1)):1,x=r[0]+(u[0]*s*r[3]+w[0]*k*r[4])*wr,z=r[2]+(u[2]*s*r[3]+w[2]*k*r[4])*wr;let y=r[1]+u[1]*s*r[3]+w[1]*k*r[4];if(o.min!==undefined)y=Math.max(o.min,y);if(o.max!==undefined)y=Math.min(o.max,y);
        const tx=o.tx&&r[5]===0;row.push([x,y,z,r[5],r[6],tx?j/seg:0,tx?Math.max(.012,Math.min(.988,(y-o.tx[0])/(o.tx[1]-o.tx[0]))):0,tx?1:0])}rows.push(row)}grid(b,rows,true)};
  const ell=(b,s,c,r,w,h,o)=>{o=o||{};w=sg(w);h=Math.max(3,sg(h));const cr=Math.cos(o.rx||0),sr=Math.sin(o.rx||0),cz=Math.cos(o.rz||0),sz=Math.sin(o.rz||0),R=[];for(let i=0;i<=h;i++){const t=i/h*Math.PI,row=[];for(let j=0;j<=w;j++){const p=j/w*Math.PI*2;let x=Math.sin(p)*Math.sin(t)*r[0],y=Math.cos(t)*r[1],z=Math.cos(p)*Math.sin(t)*r[2];const y1=y*cr-z*sr,z1=y*sr+z*cr,x2=x*cz-y1*sz,y2=x*sz+y1*cz;row.push([x2+c[0],y2+c[1],z1+c[2],s,o.sh?o.sh(t,p):1])}R.push(row)}grid(b,R,true)};
  const k3=W?.88:1;
  /* ---- legs, pivot at the hip, knee at -.46 ---- */
  for(const k of [0,1]){const s=k?1:-1,x=y=>-s*(W?.012:.004)*Math.min(1,-y/.46),L=(seg,R,o)=>sweep(k,seg,R.map(([y,r,sl,sh,cz,rz])=>[x(y),y,cz||0,r,rz||r*1.04,sl,sh]),Object.assign({t:[0,-1,0]},o));
    if(!v.track){const e=W?-.3:-.36,fl=W?.132:.134;L(16,[[-.005,.06,S.leg,.9],[-.04,.09,S.leg,.95],[-.1,W?.116:.114,S.leg],[-.17,W?.125:.122,S.leg],[e+.02,fl,S.leg],[e,fl+.002,S.leg,.95],[e+.004,.085,S.leg,.45]],{wr:(f,t)=>.018*Math.sin(f*4+k*2)*t});
      L(14,[[-.24,.092*k3,S.skin,.6],[e,.088*k3,S.skin,.8],[-.39,.076*k3,S.skin],[-.45,.069*k3,S.skin,1,.004],[-.5,.064*k3,S.skin,1,.002],[-.56,.066*k3,S.skin]]);
      L(14,[[-.515,.05,S.trim,.6],[-.512,.0715*k3,S.trim],[-.55,.075*k3,S.trim],[-.552,.0725*k3,S.sock],[-.63,.079*k3,S.sock,1,-.01],[-.71,.068*k3,S.sock,1,-.006],[-.81,.05*k3,S.sock],[-.9,.046*k3,S.sock,.85]])}
    else L(16,[[-.005,.06,S.leg,.9],[-.04,.09,S.leg,.95],[-.1,W?.11:.112,S.leg],[-.17,W?.113:.115,S.leg],[-.3,.1*k3,S.leg],[-.46,.087*k3,S.leg],[-.62,.082*k3,S.leg,1,-.004],[-.8,.075*k3,S.leg],[-.88,.079*k3,S.leg,.95],[-.878,.05,S.leg,.5]],{wr:(f,t)=>.02*Math.sin(f*3+t*14)*t});
    const f=x(-.9),z=W?.92:1,B=(g,y,sl,mi,ma)=>sweep(k,14,[[f,y,-.078*z,.004,.004],[f,y,-.072*z,.034,.03],[f,y,-.045*z,.05,.052],[f,y,.0,.053,.056],[f,y-.004,.05*z,.056,.046],[f+s*.004,y-.01,.1*z,.056,.037],[f+s*.004,y-.014,.14*z,.044,.03],[f+s*.003,y-.018,.163*z,.022,.018],[f+s*.003,y-.02,.169*z,.003,.003]].map(q=>[q[0],q[1],q[2],q[3]*g,q[4]*g,sl,1]),{t:[0,0,1],min:mi,max:ma});
    B(1,-.896,S.boot,-.94);if(!lo)B(1.09,-.918,S.white,-.948,-.928)}
  /* ---- trunk ---- */
  const T0=-.31,T1=.285,TR=Y?[[.33,.052,.052],[.312,.08,.068],[.292,.108,.082],[.264,.135,.094],[.22,.157,.108],[.15,.178,.124,.006],[.07,.184,.127,.006],[-.03,.18,.122,.003],[-.12,.179,.12],[-.22,.186,.124],[T0,.196,.132]]:W?[[.33,.052,.052],[.312,.08,.068],[.292,.106,.082],[.264,.131,.094],[.22,.152,.108],[.15,.174,.128,.012],[.07,.183,.133,.013],[-.03,.168,.118,.006],[-.12,.166,.114,.002],[-.22,.186,.126],[T0,.204,.14]]:[[.33,.065,.062],[.313,.1,.082],[.293,.132,.096],[.262,.162,.11],[.218,.186,.125],[.15,.208,.142,.008],[.07,.215,.144,.009],[-.03,.21,.137,.005],[-.12,.203,.133],[-.22,.206,.137],[T0,.214,.145]];
  sweep(5,16,[[0,-.24,0,.16,.11,S.leg,.7],[0,-.3,0,Y?.184:W?.194:.202,.13,S.leg,.95],[0,-.36,0,Y?.2:W?.214:.216,.135,S.leg],...(v.track?[[0,-.4,0,Y?.16:.175,.108,S.leg],[0,-.435,0,.09,.07,S.leg,.95],[0,-.44,0,.002,.002,S.leg,.9]]:[[0,-.42,0,Y?.19:.203,.13,S.leg],[0,-.46,0,.13,.09,S.leg,.9],[0,-.475,0,.002,.002,S.leg,.8]])],{t:[0,-1,0]});
  const tk=TR.map(r=>[0,r[0],r[3]||0,r[1],r[2],S.shirt,1]);sweep(5,26,[...tk,[0,T0-.008,0,TR[10][1]*.985,TR[10][2]*.985,S.shirt,.8],[0,T0+.005,0,.15,.1,S.shirt,.45]],{sm:11,tx:[T0,T1],t:[0,-1,0],sq:W?.96:.9,wr:(f,t)=>t>.45&&t<.95?.014*Math.sin(f*5+t*9)*sm(.45,.8,t):0});
  const nk=W?.052:.068;sweep(5,14,[[0,.46,-.012,nk*.98,nk,S.skin,.7],[0,.4,-.008,nk,nk,S.skin,.78],[0,.345,0,nk*1.12,nk*1.08,S.skin,.85],[0,.3,0,nk*1.5,nk*1.2,S.skin,.8]],{t:[0,-1,0]});
  const cl=W?.066:.08;if(!v.scarf)sweep(5,18,[[0,.322,-.002,cl-.012,cl-.013,S.trim,.6],[0,.336,-.006,cl,cl-.002,S.trim],[0,.326,-.002,cl+.01,cl+.006,S.trim],[0,.308,.002,cl+.016,cl+.008,S.trim]],{t:[0,-1,0]});
  else{sweep(5,18,[[0,.4,0,.075,.075,S.trim,.6],[0,.405,0,.1,.1,S.trim],[0,.37,.004,.128,.12,S.trim],[0,.325,.004,.125,.115,S.trim],[0,.3,0,.09,.09,S.trim,.7]],{t:[0,-1,0]});if(!lo)ell(5,S.trim,[.06,.17,.15],[.04,.17,.02],8,6,{rx:-.05})}
  if(v.coat)sweep(5,20,[[0,-.18,0,.2,.138,S.sleeve],[0,-.26,0,.222,.158,S.sleeve],[0,-.5,0,.25,.185,S.sleeve],[0,-.7,0,.262,.2,S.sleeve,.92],[0,-.695,0,.17,.13,S.sleeve,.45]],{t:[0,-1,0],wr:(f,t)=>.02*Math.sin(f*5)*t});
  /* ---- arms: grow out of the trunk, elbow at -.27; coordinates are from the shoulder pivot (.2, 1.5) ---- */
  for(const k of [2,3]){const s=k===2?-1:1,dx=W?-.03:0,g=W?.84:1,R=L=>L.map(([x,y,r,sl,sh,z,r2])=>[s*(x+dx-.2),y-1.5,z||0,r*g,(r2||r*1.06)*g,sl,sh]);
    const sh0=[[.055,1.515,.045],[.105,1.508,.064],[.15,1.488,.075],[.19,1.454,.08],[.219,1.408,.08],[.236,1.358,.078],[.245,1.31,.0765]];
    if(!v.track||v.polo){sweep(k,14,R([...sh0.map(q=>[...q,S.sleeve]),[.25,1.27,.0765,S.sleeve],[.2505,1.268,.078,S.trim],[.254,1.242,.079,S.trim],[.253,1.246,.05,S.trim,.5]]),{sm:8});
      sweep(k,12,R([[.24,1.33,.05,S.skin,.6],[.254,1.25,.051,S.skin,.8],[.262,1.21,.046,S.skin],[.268,1.17,.046,S.skin,1,.002],[.274,1.12,.042,S.skin,1,.006],[.28,1.06,.033,S.skin,1,.014],[.283,1.02,.027,S.skin,1,.02,.032],[.284,.995,.025,S.skin,1,.022,.034]]),{sm:8})}
    else{sweep(k,14,R([...sh0.map(q=>[...q,S.sleeve]),[.254,1.26,.07,S.sleeve],[.264,1.2,.065,S.sleeve],[.274,1.13,.06,S.sleeve,1,.006],[.281,1.06,.052,S.sleeve,1,.014],[.281,1.058,.054,S.trim,1,.014],[.283,1.03,.052,S.trim,1,.018],[.283,1.034,.03,S.trim,.5,.018]]),{sm:11,wr:(f,t)=>.03*Math.sin(f*2+t*22)*sm(.35,.6,t)});sweep(k,10,R([[.282,1.05,.026,S.skin,.7,.016,.034],[.284,.995,.025,S.skin,1,.022,.034]]))}
    const hx=.284,hz=.024;sweep(k,10,R([[hx,1.012,.026,S.skin,1,.021,.035],[hx,.985,.027,S.skin,1,hz,.043],[hx-.002,.955,.026,S.skin,1,hz+.002,.045],[hx-.006,.932,.021,S.skin,1,hz+.003,.04],[hx-.009,.922,.004,S.skin,1,hz+.003,.02]]));
    if(lo)sweep(k,5,R([[hx-.004,.95,.02,S.skin,1,hz,.04],[hx-.014,.9,.014,S.skin,1,hz,.03]]));else{for(let i=0;i<4;i++){const z=hz+.034-i*.0205,l=[.052,.06,.056,.044][i];sweep(k,7,R([[hx-.004,.948,.011,S.skin,1,z],[hx-.008,.938-l*.45,.0118,S.skin,1,z+.001],[hx-.017,.938-l*.85,.0108,S.skin,1,z+.001],[hx-.022,.938-l,.003,S.skin,1,z+.001]]))}
      sweep(k,7,R([[hx-.004,.992,.012,S.skin,1,hz+.024],[hx-.01,.966,.0145,S.skin,1,hz+.05],[hx-.016,.94,.0125,S.skin,1,hz+.06],[hx-.019,.927,.003,S.skin,1,hz+.061]]))}}
  /* ---- head ---- */
  const HA=W?.152:.156,HC=.163,hp=(th,ph)=>{const x=Math.sin(th)*Math.sin(ph),y=Math.cos(th),z=Math.sin(th)*Math.cos(ph),ax=Math.abs(x);let X=HA*x,Y=y>0?.193*y:(W?.186:.19)*y,Z=HC*z;
    X*=(1+(W?-.055:.05)*ga((y+.55)/.26))*(1-(W?.2:.13)*sm(.6,1,-y));if(z<0){Z*=1-.3*sm(.05,.9,-y);if(y>-.2)Z*=1+.05*ga((y-.2)/.5)}else{const f=Math.min(1,z*2);Z+=(W?.02:.03)*sm(.5,.92,-y)*f;Z-=.011*ga((ax-.4)/.2)*ga((y-.02)/.16)*f;Z+=.009*ga((ax-.5)/.24)*ga((y+.3)/.2)*f;if(!W)Z+=.005*ga((y-.25)/.09)*f}
    return [X,Y,Z]};
  {const w=sg(30),h=sg(20),R=[];for(let i=0;i<=h;i++){const th=i/h*Math.PI,row=[];for(let j=0;j<=w;j++){const ph=-Math.PI+j/w*Math.PI*2,p=hp(th,ph),y=Math.cos(th);p.push(S.skin,1-.2*sm(.75,1,-y)-.07*ga((Math.abs(p[0])-.06)/.03)*ga((p[1]-.004)/.03)*(p[2]>0?1:0));row.push(p)}R.push(row)}grid(4,R,true)}
  /* depth of the face at x,y */
  const fz=(x,y)=>{let a=x/HA,b=y/.193;for(let i=0;i<9;i++){const r=Math.min(.999,Math.hypot(a,b));if(Math.hypot(a,b)>.999){a*=.999/Math.hypot(a,b);b*=.999/Math.hypot(a,b)}const p=hp(Math.acos(b),Math.atan2(a,Math.sqrt(Math.max(0,1-a*a-b*b))));a+=(x-p[0])/HA;b+=(y-p[1])/.193}const p=hp(Math.acos(Math.max(-1,Math.min(1,b))),Math.atan2(a,Math.sqrt(Math.max(0,1-a*a-b*b))));return p[2]};
  /* flat shape lying on the face */
  const patch=(s,pts,e,sh,rim)=>{let cur=s;const n=pts.length;let cx=0,cy=0;pts.forEach(p=>{cx+=p[0]/n;cy+=p[1]/n});const k0=P.length/3,put=(x,y)=>{const d=.004,z=fz(x,y),nx=-(fz(x+d,y)-fz(x-d,y))/(2*d),ny=-(fz(x,y+d)-fz(x,y-d))/(2*d),l=Math.hypot(nx,ny,1);P.push(x+nx/l*e,y+ny/l*e,z+e/l);N.push(nx/l,ny/l,1/l);A.push(4,cur,sh||1,0);U.push(0,0)};
    put(cx,cy);pts.forEach(p=>put(cx+(p[0]-cx)*.55,cy+(p[1]-cy)*.55));if(rim!==undefined)cur=rim;pts.forEach(p=>put(p[0],p[1]));for(let i=0;i<n;i++){const j=(i+1)%n;I.push(k0,k0+1+i,k0+1+j,k0+1+i,k0+1+n+i,k0+1+j,k0+1+j,k0+1+n+i,k0+1+n+j)}};
  const strip=(s,L,e,sh)=>{const a=[],b=[];L.forEach((p,i)=>{const q=L[Math.max(0,i-1)],r=L[Math.min(L.length-1,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1;a.push([p[0]-dy/l*p[2],p[1]+dx/l*p[2]]);b.push([p[0]+dy/l*p[2],p[1]-dx/l*p[2]])});for(let i=0;i<L.length-1;i++){const q=[b[i],b[i+1],a[i+1],a[i]];patch(s,q,e,sh)}};
  const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),E=.0035;
  if(!lo){const ey=W?.004:.002,ew=W?.0285:.0265,eh=W?.0245:.0205,ex=.0585;
    for(const s of [-1,1]){/* eyes */const up=t=>eh*Math.pow(Math.sin(Math.PI*t),.62),dn=t=>-eh*.72*Math.pow(Math.sin(Math.PI*t),.7),X=t=>s*ex+(t-.5)*2*ew,tl=t=>s*(t-.5)*(W?.007:.002),n=close?16:9,al=[...arc(n,t=>[X(t),ey+dn(t)+tl(t)]),...arc(n,t=>[X(1-t),ey+up(1-t)+tl(1-t)]).slice(1,-1)];patch(S.eye,al,E);
      const clip=(x,y)=>{const t=Math.max(.02,Math.min(.98,(x-s*ex)/2/ew+.5));return [x,Math.max(ey+dn(t)+tl(t)+.0005,Math.min(ey+up(t)+tl(t)-.0005,y))]},ci=(r,cx,cy,m)=>arc(m,t=>{const a=t*Math.PI*2;return clip(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}).slice(0,-1),ix=s*(ex-.002),iy=ey+.003;
      patch(S.iris,ci(.0178,ix,iy,close?20:12),E+.0012,.55);patch(S.iris,ci(.0152,ix,iy,close?20:12),E+.0018);patch(S.dark,ci(.0088,ix,iy,close?14:9),E+.0024,.5);patch(S.eye,arc(8,t=>[ix+.0062+Math.cos(t*6.283)*.0045,iy+.0072+Math.sin(t*6.283)*.0045]).slice(0,-1),E+.0032,1.15);
      strip(S.dark,arc(n,t=>{const q=s>0?t:1-t;return [X(t),ey+up(t)+tl(t)+.001,F?.0012+.0024*q:.0012+.0008*Math.sin(Math.PI*t)]}),E+.0028,.8);if(F)strip(S.dark,[[s*(ex+ew*.86),ey+.010,.0022],[s*(ex+ew*1.12),ey+.0165,.0012],[s*(ex+ew*1.25),ey+.021,.0004]].sort((a,b)=>a[0]-b[0]),E+.0028,.8);
      const by=F?.049:.043;strip(S.brow,arc(7,t=>{const q=s>0?t:1-t;return [s*(.0275+q*.064),by+(F?.0085:.005)*Math.sin(Math.PI*Math.min(1,q*.95+.12))-(F?.002:.001)*q,(F?.0036:Y?.005:.0066)*(1-.68*Math.pow(q,1.8))]}),E+.002);
      /* cheeks and ears */patch(S.blush,arc(12,t=>[s*.088+Math.cos(t*6.283)*.034,-.05+Math.sin(t*6.283)*.026]).slice(0,-1),.0012,1,S.skin);
      ell(4,S.skin,[s*(HA-.001),-.006,-.012],[.017,.038,.027],10,8,{rz:-s*.16,rx:-.12});ell(4,S.blush,[s*(HA+.009),-.005,-.008],[.0105,.024,.016],8,6,{rz:-s*.16,rx:-.12});if(v.ear)ell(4,S.white,[s*(HA+.005),-.047,-.008],[.0065,.0065,.0065],6,5)}
    /* nose */{const n=close?22:10,R=[],g=W?.84:1,x0=.04,y0=.034,y1=-.074;for(let i=0;i<=n;i++){const row=[],y=y0+(y1-y0)*i/n;for(let j=0;j<=n;j++){const u=(j/n-.5)*2,x=u*x0,t=(y0-y)/(y0+.046),pr=y>-.046?Math.pow(sm(0,1,t),.9)*(.35+.65*t):1-sm(-.046,-.069,y),pr2=y>-.046?pr:Math.max(0,1-Math.pow((-.046-y)/.024,2)),wd=(.0095+.0095*sm(.3,1,t))*g,ed=(1-Math.pow(Math.abs(u),6))*sm(0,.12,i/n)*sm(0,.1,1-i/n);
      const h=(.0275*g*pr2*ga(x/wd)+.0085*g*(ga((x-.0175*g)/.0085)+ga((x+.0175*g)/.0085))*ga((y+.053)/.0105))*ed+.0006;row.push([x,y,fz(x,y)+h,S.skin,1-.07*sm(-.052,-.066,y)*ga(x/.03)*ed+.03*ga(x/.008)*ga((y+.04)/.014)])}R.push(row)}grid(4,R)}
    /* mouth */const my=-.094,mw=W?.034:.039,cv=t=>-.0145*Math.sin(Math.PI*t);if(F){patch(S.lip,[...arc(8,t=>[(t-.5)*2*mw*.86,my+cv(t)-.0095*Math.sin(Math.PI*t)]),...arc(8,t=>[(.5-t)*2*mw*.86,my+cv(t)+.0062*Math.pow(Math.sin(Math.PI*t),.8)-.0018*ga((t-.5)/.1)]).slice(1,-1)],E)}else patch(S.lip,[...arc(8,t=>[(t-.5)*2*mw*.62,my-.003+cv(.2+t*.6)-.0068*Math.sin(Math.PI*t)]),...arc(8,t=>[(.5-t)*2*mw*.62,my-.003+cv(.2+(1-t)*.6)]).slice(1,-1)],E);
    strip(S.mouth,arc(10,t=>[(t-.5)*2*mw,my+cv(t),.0009+.0016*Math.sin(Math.PI*t)]),E+.0014)}
  else for(const s of [-1,1]){patch(S.dark,arc(6,t=>[s*.058+Math.cos(t*6.283)*.016,.004+Math.sin(t*6.283)*.02]).slice(0,-1),.004);strip(S.brow,[[-.027,0],[0,.004],[.027,-.003]].map(q=>[s*(.058+q[0]),.049+q[1],F?.0032:.0048]).sort((a,b)=>a[0]-b[0]),.004)}
  /* ---- hair: a shell on the skull with a real hairline ---- */
  const hs=v.hs,PI=Math.PI,nse=(a,b)=>Math.sin(a*1.7+b*2.3)*.5+Math.sin(a*3.1-b*1.9+1)*.3+Math.sin(a*5.3+b*4.1+2)*.2;
  /* end = polar angle of the hairline by |angle from the front|; t = thickness */
  const shell=(s,end,t,o)=>{o=o||{};const w=sg(o.w||34),h=sg(o.h||12),R=[];for(let i=0;i<=h+1;i++){const u=Math.min(1,i/h),row=[];for(let j=0;j<=w;j++){const ph=-PI+j/w*2*PI,e=end(ph),th=Math.max(.0001,u*e),p=hp(th,ph),l=Math.hypot(p[0],p[1],p[2])||1,d=i>h?-.006:t(u,ph,th)*(o.edge?1-Math.pow(u,o.edge):Math.sqrt(1-Math.pow(u,6)*.8)),k=1+d/l;const sh=(o.sh?o.sh(u,ph,th):1)*(i>=h?.86:1);row.push([p[0]*k,p[1]*k+(o.dy||0),p[2]*k,s,sh])}R.push(row)}grid(4,R,true)};
  const line=K=>ph=>lerpK(K,Math.abs(ph))*PI,strd=(n,a)=>(u,ph)=>1+a*Math.sin(ph*n+Math.sin(ph*3)*1.4)*sm(.1,.6,u);
  const men=[[0,.315],[.45,.3],[.8,.325],[1.05,.44],[1.25,.545],[1.4,.55],[1.52,.43],[1.8,.44],[2.1,.62],[2.6,.7],[3.2,.71]],wom=[[0,.29],[.5,.3],[.85,.36],[1.1,.46],[1.3,.52],[1.5,.42],[1.8,.44],[2.1,.62],[2.6,.7],[3.2,.71]],over=[[0,.25],[.3,.285],[.7,.37],[1.0,.5],[1.25,.62],[1.6,.68],[2.2,.7],[3.2,.72]];
  /* hair hanging behind and beside the face: closed crescent */
  const drape=(y0,y1,a,o)=>{const n=sg(18),h=sg(10),R=[];for(let i=0;i<=h+1;i++){const u=Math.min(1,i/h),row=[],last=i>h;for(let j=0;j<=2*n;j++){const out=j<=n,q=out?-1+2*j/n:1-2*(j-n)/n,ang=PI+q*a,yb=y1+(1-Math.abs(Math.cos(ang*.5+PI/2)))*0+(o.side||0)*Math.pow(Math.abs(q),2),y=y0+(yb-y0)*u,ed=Math.sqrt(1-Math.pow(Math.abs(q),4)),wv=(o.wave||0)*Math.sin(u*11+q*2),d=(out?1:-1)*(o.d||.02)*(.35+.65*sm(0,.4,u))*ed*(1-Math.pow(u,7)*.9)*(last?0:1),rr=1+lerpK(o.fl,u),rx=(HA+.006+d)*rr+wv,rz=(HC*lerpK(o.bz,u)+.004+d)+wv;row.push([Math.sin(ang)*rx,y,Math.cos(ang)*rz-.004,S.hair,(out?1:.7)*(1+.09*Math.sin(q*17))])}R.push(row)}grid(4,R,true)};
  const cp=v.cap;
  if(hs===6);else if(hs===5)shell(S.fade,line(men),()=>.0035,{sh:()=>1});
  else if(hs===0){shell(S.hair,line(men),(u,ph,th)=>{const y=Math.cos(th),f=Math.cos(ph);return cp?.006:.009+.028*sm(.25,.85,y)*(1+.25*f)+.006*nse(ph*4,th*7)*sm(.3,.7,y)},{sh:strd(15,.09)})}
  else if(hs===1){shell(S.hair,ph=>lerpK(men,Math.abs(ph))*PI-(ph>.2&&ph<1?.12*Math.sin((ph-.2)/.8*PI):0),(u,ph,th)=>{const y=Math.cos(th),x=Math.sin(ph)*Math.sin(th),part=ga((x-.42)/.07)*sm(.45,.7,y);return cp?.006:.01+.042*sm(.3,.9,y)*(x<.42?1:.45)*(1+.35*Math.cos(ph)*Math.sin(th))-.016*part},{sh:(u,ph,th)=>1+.1*Math.sin(Math.cos(ph)*Math.sin(th)*34+Math.sin(ph)*3)})}
  else if(hs===10){shell(S.fade,line(men),()=>.003);if(!cp)shell(S.hair,line([[0,.3],[.9,.29],[1.4,.3],[1.9,.31],[3.2,.36]]),(u,ph,th)=>.018+.045*(.5+.5*Math.cos(ph))*Math.sin(Math.min(PI/2,u*2))+.004*nse(ph*5,th*9),{edge:2.6,sh:(u,ph)=>1+.1*Math.sin(Math.sin(ph)*u*24)})}
  else if(hs===11)shell(S.hair,line([[0,.17],[.3,.18],[.6,.2],[.95,.4],[1.25,.545],[1.4,.55],[1.52,.43],[1.8,.44],[2.1,.62],[2.6,.7],[3.2,.71]]),()=>.009,{sh:strd(15,.08)});
  else if(hs===2){const b=(ph,th)=>Math.pow(Math.abs(Math.sin(ph*4.5+Math.floor(th*7)*1.6)*Math.sin(th*11)),.7);
    if(F){shell(S.hair,line([[0,.27],[.5,.3],[.85,.4],[1.1,.6],[1.35,.72],[2,.78],[3.2,.8]]),(u,ph,th)=>cp?.02+.05*sm(.5,.9,u):.04+.05*sm(.1,.6,u)*(Math.abs(ph)>.9?1:.55)+.017*b(ph,th),{w:54,h:22,sh:(u,ph,th)=>.8+.35*b(ph,th),edge:7})}
    else shell(S.hair,line(men),(u,ph,th)=>{const y=Math.cos(th);return cp?.008:.01+.03*sm(.15,.6,y)+.017*b(ph,th)*sm(.1,.5,y)},{w:48,h:18,sh:(u,ph,th)=>.82+.32*b(ph,th)})}
  else if(hs===3||hs===8){const bb=hs===8;shell(S.hair,line(bb?[[0,.345],[.45,.35],[.7,.4],[.95,.55],[1.25,.68],[1.6,.7],[3.2,.72]]:over),(u,ph,th)=>{const x=Math.sin(ph)*Math.sin(th);return (cp?.008:.024)+.006*sm(.3,.9,u)-(bb||cp?0:.012*ga(x/.05)*sm(0,.2,u))},{sh:strd(17,.09)});
    if(bb)drape(.05,-.2,1.72,{d:.024,side:.01,fl:[[0,.03],[.35,.12],[.7,.17],[.9,.14],[1,.03]],bz:[[0,1],[.7,1.04],[1,.86]]});else drape(.05,F?-.4:-.24,1.95,{d:.02,side:F?.12:.03,wave:.004,fl:[[0,.03],[.3,.11],[.55,.15],[1,F?.02:.1]],bz:[[0,1],[.5,1],[1,1.12]]})}
  else{/* tied back */shell(S.hair,line(wom),(u,ph,th)=>.013+.008*Math.sin(Math.min(PI,th*1.6)),{sh:(u,ph,th)=>1+.1*Math.sin(Math.cos(th)*26+Math.abs(ph)*6)});
    if(hs===4){const y=cp?.02:.17,z=cp?-.2:-.115;ell(4,S.hair,[0,y,z],[.066,.06,.06],16,12,{sh:(t,p)=>1+.13*Math.sin(t*7+p*2)});ell(4,S.trim,[0,y*.86,z*.9],[.05,.028,.045],12,6,{rx:.5})}
    else{const y=cp?0:.1,z=-.172;ell(4,S.trim,[.02,y,z-.004],[.03,.03,.022],10,7);
      if(hs===9){/* braid, laid over one shoulder */const n=lo?6:9;for(let i=0;i<n;i++){const u=i/(n-1);ell(4,S.hair,[.03+.125*Math.sin(Math.min(1,u*1.5)*PI/2)+(i%2?.007:-.007),y-.02-u*.35,z-.02+.215*sm(.3,1,u)],[.033-.011*u,.031,.03-.009*u],9,7,{rz:(i%2?-1:1)*.5,sh:()=>i%2?1.07:.92})}ell(4,S.trim,[.155,y-.395,z+.2],[.014,.012,.014],7,5);ell(4,S.hair,[.156,y-.425,z+.203],[.014,.028,.014],7,6)}
      else sweep(4,14,[[.02,y,z,.018,.018,S.hair],[.028,y+.03,z-.03,.036,.032,S.hair],[.042,y+.02,z-.068,.054,.043,S.hair],[.07,y-.05,z-.085,.062,.048,S.hair],[.098,y-.15,z-.072,.056,.042,S.hair],[.116,y-.25,z-.05,.038,.029,S.hair],[.12,y-.33,z-.036,.003,.003,S.hair]],{sm:7,t:[0,-1,0],wr:(f,t)=>.07*Math.sin(f*6+t*2)})}}
  /* ---- beard ---- */
  if(v.be&&!lo){const s=S.beard,d=v.be===2?.013:.0022,top=line([[0,.695],[.22,.675],[.45,.63],[.8,.6],[1.1,.56],[1.35,.5],[1.5,.5]]),w=sg(28),h=sg(8),R=[];for(let i=0;i<=h;i++){const row=[];for(let j=0;j<=w;j++){const ph=(-1+2*j/w)*1.5,a=top(ph),u=i/h,th=a+(PI*.93-a)*u,p=hp(th,ph),l=Math.hypot(...p),e=Math.min(1,u*5,(1-Math.abs(ph)/1.5)*6+.1),k=1+(d*e+(e<.12?-.002:0)+(v.be===2?.0025*nse(ph*9,th*9):0))/l;row.push([p[0]*k,p[1]*k,p[2]*k,s,1])}R.push(row)}grid(4,R);
    const m=v.be===2?.0112:.0092;strip(s,arc(16,t=>{const x=(t-.5)*2,q=Math.abs(x);return [x*.051,-.0785-.003*q-.027*q*q*q*q,m*(1-.2*q)*(1-.18*ga(x/.08))]}),v.be===2?.008:.0032)}
  if(v.gl&&!lo)for(const s of [-1,1]){const pt=a=>[s*.0585+Math.cos(a)*.037,.001+Math.sin(a)*.032],z=.166,n=close?22:12;const R=[];for(let i=0;i<=4;i++){const b=i/4*PI*2,row=[];for(let j=0;j<=n;j++){const a=j/n*PI*2,r=1+Math.cos(b)*.1,q=pt(a);row.push([s*.0585+(q[0]-s*.0585)*r,.001+(q[1]-.001)*r,z-Math.abs(q[0])*.14+Math.sin(b)*.0035,S.dark,1])}R.push(row)}grid(4,R,true);sweep(4,5,[[s*.096,.01,.15,.003,.003,S.dark],[s*.158,.008,.09,.003,.003,S.dark],[s*.168,.004,-.01,.003,.003,S.dark]],{t:[0,0,-1]});if(s>0)sweep(4,5,[[-.022,.006,z,.0032,.0032,S.dark],[.022,.006,z,.0032,.0032,S.dark]],{t:[1,0,0]})}
  if(v.cap){shell(S.cap,line([[0,.33],[.8,.34],[1.6,.42],[3.2,.5]]),(u)=>.03+.008*Math.sin(u*PI),{sh:(u,ph)=>1-.12*Math.pow(Math.abs(Math.cos(ph*3)),40)});ell(4,S.cap,[0,.226,0],[.012,.007,.012],7,4);ell(4,S.brim,[0,.09,.185],[.115,.011,.105],18,6,{rx:.16})}
  for(let i=0;i<A.length/4;i++)if(A[i*4]===4)P[i*3+1]+=.022;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(A,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  return g}
/* Vertices are stored relative to their pivot. A second copy at rest is what taps are tested against. */
const gcRest=[[-.12,.95],[.12,.95],[-.2,1.5],[.2,1.5],[0,1.82],[0,1.28]];
function gcGeo(v){const k=[v.track,v.polo,v.hs,v.cap,v.be,v.gl,v.scarf,v.coat,v.w,v.ear,v.y].join();let e=GC.geo[k];if(e)return e;
  const mk=(lo,cl)=>{const g=gcBuild(v,lo,cl),s=g.attributes.aS.array,p=g.attributes.position.array;for(let i=0;i<s.length/4;i++){const r=gcRest[s[i*4]];p[i*3]+=r[0];p[i*3+1]+=r[1]}g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.1,0),1.75);g.boundingBox=new THREE.Box3(new THREE.Vector3(-.6,0,-.5),new THREE.Vector3(.6,2.1,.5));return g};
  return GC.geo[k]={get hi(){return this._h=this._h||mk(false)},get lo(){return this._l=this._l||mk(true)},get close(){return this._c=this._c||mk(false,true)}}}
/* ---- one texture for all shirts and back numbers: 6 shirts of 512x256, 64 numbers of 64x64 ---- */
const gcCells=['kit','gk','young','me','track','plain'];
function gcPaint(k){const i=gcCells.indexOf(k),X=(i%2)*512,Y=(i>>1)*256,g=GC.cv.getContext('2d');g.save();g.beginPath();g.rect(X,Y,512,256);g.clip();
  const put=o=>{const t=shirtTex(o);g.drawImage(t.image,X,Y,512,256);t.dispose()};
  if(k==='kit'){put({kit:S.kit});if(S.spons&&S.spons.main){const n=S.spons.main.n.split(' ')[0].toUpperCase(),busy=S.kit.pat!=='plain';g.textAlign='center';g.textBaseline='middle';g.font='800 40px "Barlow Condensed",Barlow';g.lineJoin='round';if(busy){g.lineWidth=9;g.strokeStyle=S.kit.c1;g.strokeText(n,X+128,Y+140,130)}g.fillStyle=lum(S.kit.c1)>.6?'#1b1b1b':'#ffffff';g.fillText(n,X+128,Y+140,130)}}
  else if(k==='gk')put({kit:{pat:'plain',c1:'#2b2f3a',c2:'#ffffff'}});else if(k==='young')put({kit:{pat:'plain',c1:'#ff8a2b',c2:'#1b2229'}});
  else if(k==='me'){if(S.mgr)put({m:S.mgr})}
  else{g.fillStyle='#fff';g.fillRect(X,Y,512,256);if(k==='track'){g.fillStyle='rgba(0,0,0,.42)';g.fillRect(X+126,Y,4,256);g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.moveTo(X+92,Y);g.lineTo(X+164,Y);g.lineTo(X+128,Y+56);g.fill();for(const s of [-1,1]){g.save();g.translate(X+128+s*62,Y+190);g.rotate(s*.3);g.fillRect(-2,-22,4,44);g.restore()}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X,Y+236,512,20)}}
  g.restore();GC.tex.needsUpdate=true}
function gcKey(k){return k==='kit'?JSON.stringify([S.kit,S.spons&&S.spons.main&&S.spons.main.n,S.club.crest,CLUB,CC]):k==='me'?JSON.stringify([S.mgr,S.club.crest,CLUB,CC]):k==='gk'||k==='young'?JSON.stringify([S.club.crest,CLUB,CC]):'1'}
function gcCell(k){if(!GC.tex){GC.tex=cvTex(1024,1024,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,1024)});GC.tex.anisotropy=4;GC.cv=GC.tex.image;
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{GC.num&&Object.entries(GC.num).forEach(([n,i])=>gcNumDraw(n,i));Object.keys(GC.cell).forEach(gcPaint)})}
  const q=gcKey(k);if(GC.cell[k]!==q){GC.cell[k]=q;gcPaint(k)}const i=gcCells.indexOf(k);return new THREE.Vector4((i%2)*.5,1-((i>>1)+1)*.25,.5,.25)}
function gcNumDraw(n,i){const g=GC.cv.getContext('2d'),x=(i%16)*64,y=768+(i>>4)*64;g.fillStyle='#000';g.fillRect(x,y,64,64);g.font='800 48px "Barlow Condensed",Barlow';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0f0';g.beginPath();g.arc(x+32,y+32,28,0,7);g.fill();g.fillStyle='#f00';g.fillText(n,x+32,y+34,48);GC.tex.needsUpdate=true}
/* red = digit, green = round patch in the shirt colour behind it, so one drawing serves every colour */
function gcNum(n){if(!n)return new THREE.Vector4(0,0,0,0);let i=GC.num[n];if(i===undefined){i=GC.num[n]=GC.nn++%64;gcNumDraw(n,i)}return new THREE.Vector4((i%16)/16+.002,1-(768+((i>>4)+1)*64)/1024+.002,1/16-.004,1/16-.004)}
/* crest, name or sponsor changed: refresh the shirts that carry them */
function gcRefresh(){if(GC.tex)['kit','gk','young','me'].forEach(k=>{if(GC.cell[k]!==undefined)gcCell(k)})}
{const _c=clubDress;clubDress=function(){const r=_c.apply(this,arguments);if(!WZ&&GC.tex)gcRefresh();return r}}
/* ---- shaders ---- */
const gcHead=`#include <common>
uniform mat4 uB[6];uniform vec4 uK;attribute vec4 aS;
vec3 gcPiv(){return aS.x<.5?vec3(-.12,.95,0.):aS.x<1.5?vec3(.12,.95,0.):aS.x<2.5?vec3(-.2,1.5,0.):aS.x<3.5?vec3(.2,1.5,0.):aS.x<4.5?vec3(0.,1.82,0.):vec3(0.,1.28,0.);}
vec2 gcBend(float y){if(aS.x>3.5)return vec2(0.);float a=aS.x<.5?uK.x:aS.x<1.5?uK.y:aS.x<2.5?-uK.z:-uK.w,j=aS.x<1.5?-.46:-.27;return vec2(a*(1.-smoothstep(j-.06,j+.06,y)),j);}
mat3 gcRx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
`,gcPos=`vec3 gp=position-gcPiv();vec2 gb=gcBend(gp.y);gp.y-=gb.y;gp=gcRx(gb.x)*gp;gp.y+=gb.y;vec3 transformed=(uB[int(aS.x+.5)]*vec4(gp,1.)).xyz;`;
function gcHookBasic(sh){sh.uniforms.uB=this.userData.uB;sh.uniforms.uK=this.userData.uK;sh.vertexShader=sh.vertexShader.replace('#include <common>',gcHead).replace('#include <begin_vertex>',gcPos)}
function gcHook(sh){const u=this.userData;for(const k in u)sh.uniforms[k]=u[k];
  sh.vertexShader=sh.vertexShader.replace('#include <common>',gcHead+'uniform vec3 uP[20];varying vec3 vC;varying float vT;')
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=mat3(uB[int(aS.x+.5)])*(gcRx(gcBend(position.y-gcPiv().y).x)*normal);vC=uP[int(aS.y+.5)]*aS.z;vT=aS.w;').replace('#include <begin_vertex>',gcPos);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uCell,uNum;uniform vec3 uNc,uNo;varying vec3 vC;varying float vT;')
    .replace('#include <map_fragment>',`vec3 gcol=vC;{vec3 st=pow(texture2D(map,vUv*uCell.zw+uCell.xy).rgb,vec3(1.8));vec2 q=clamp((vUv-vec2(.75,.5))/vec2(.33,.66)+.5,0.,1.);vec3 nt=texture2D(map,q*uNum.zw+uNum.xy).rgb*step(.001,uNum.z)*step(.5,vUv.x);
      vec3 full=vC*st;full=mix(full,uNo,clamp(nt.g+nt.r,0.,1.));full=mix(full,uNc,nt.r);gcol=mix(vC,full,step(.5,vT));}diffuseColor.rgb*=gcol;`).replace('reflectedLight.indirectDiffuse += vIndirectFront;','reflectedLight.indirectDiffuse += vIndirectFront*1.5;')}
function gcMats(c,o){const uB={value:[c.L.matrix,c.R.matrix,c.A1.matrix,c.A2.matrix,c.head.matrix,c.torso.matrix]},uK={value:c.K};
  const m=new THREE.MeshLambertMaterial({map:GC.tex});Object.assign(m.userData,{uB,uK},o);m.onBeforeCompile=gcHook;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});Object.assign(d.userData,{uB,uK});d.onBeforeCompile=gcHookBasic;return [m,d]}
/* ---- a person ---- */
makeChar=function(o){o=ppLook(o);if(o.pp&&lum(o.skin)>.55)o.skin=mixC(o.skin,'#d2814f',lum(o.skin)>.78?.27:.17);const G=new THREE.Group(),me=o.m||null,mk=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);p.updateMatrix();G.add(p);return p};
  const c={G,L:mk(-.12,.95),R:mk(.12,.95),A1:mk(-.2,1.5),A2:mk(.2,1.5),head:mk(0,1.82),torso:mk(0,1.28),K:new THREE.Vector4(0,0,.12,.12)};
  const kit=!!o.tex,young=!kit&&o.nr&&o.shirt==='#ff8a2b',ck=me?'me':kit?'kit':young?'young':o.nr?'gk':o.track?'track':'plain',fit=me?me.fit|0:-1;
  const hs=me?me.hs|0:o.hs|0,v={track:o.track?1:0,polo:fit===3?1:0,hs,cap:o.cap?1:0,be:me?me.be|0:0,gl:me&&me.ex===1?1:0,scarf:o.stripe&&(!me||fit===2)?1:0,coat:fit===2||o.coat?1:0,w:o.w?1:0,ear:o.ear?1:0};if(o.st!==undefined&&!me)v.hs=o.st;if(o.be!==undefined&&!me)v.be=o.be;v.y=o.slim?1:0;
  const cell=gcCell(ck),k=S.kit,tint=ck==='track'||ck==='plain'?o.shirt:'#ffffff',trim=me?[CC[1],'#f4f4f2',CC[0],CC[0]][fit]:kit?k.c2:young?'#1b2229':o.nr?'#8d95a3':o.stripe||mixC(o.shirt,lum(o.shirt)>.45?'#000000':'#ffffff',.16);
  const boots=o.nr?['#16191c','#f4f4f2','#16191c','#ff5a36','#16191c','#c8f03c','#2b7de0'][o.nr%7]:me&&(fit===1||fit===2)?'#2a1c14':'#1b1e22';
  const P=[tint,o.shirt,trim,o.shorts||'#1d2228',o.socks||o.shirt,o.skin,o.hair,boots,o.nr||(o.track&&fit<1)?'#f4f4f2':boots,'#1d1712',me&&o.cap?CC[0]:'#1b2229','#8c4a3c',me&&o.cap?CC[1]:'#1b2229',v.be===1?mixC(o.hair,o.skin,.55):o.hair,o.iris||'#5a3a22',mixC(o.skin,'#b8434f',v.w?.5:.28),mixC(o.hair,'#1c100a',lum(o.hair)>.55?.4:.3),mixC(o.hair,o.skin,.22),mixC(o.skin,'#d8553f',.2),'#ffffff'].map(gcL);
  P[8].multiplyScalar(.92);
  const [m,d]=gcMats(c,{uP:{value:P},uCell:{value:cell},uNum:{value:gcNum(o.nr)},uNc:{value:gcL(o.numCol||'#ffffff')},uNo:{value:gcL(o.shirt)}});
  c.geo=gcGeo(v);const b=c.body=new THREE.Mesh(o.close?c.geo.close:GC.lo?c.geo.lo:c.geo.hi,m);b.customDepthMaterial=d;b.castShadow=true;b.userData.noBake=1;G.add(b);
  G.scale.setScalar((o.scale||1)*(o.ht||1)*1.05);if(o.hd)c.head.scale.set(o.hd[0],o.hd[1],o.hd[2]);return c};
function gcFree(c){if(c&&c.body){c.body.material.dispose();c.body.customDepthMaterial.dispose()}}
/* the manager keeps hair, beard, glasses and clothes chosen in the wizard */
{const _m=meLook;meLook=function(){const o=_m.apply(this,arguments),m=mgr();if(m){o.m=m;o.hair=m.hair}return o};
 const _d=meDress;meDress=function(){const old=T.me&&T.me.c,r=_d.apply(this,arguments);if(old&&T.me.c!==old)gcFree(old);return r};
 const _r=respawnPlayers;respawnPlayers=function(){const old=Object.values(T.pl).map(e=>e.c),r=_r.apply(this,arguments);old.forEach(gcFree);return r}}
makeGhost=function(){const c=T.me.c,g=new THREE.Mesh(c.body.geometry,new THREE.MeshBasicMaterial({color:'#ffc43a',transparent:true,opacity:.55,depthTest:false,depthWrite:false}));
  if(T.meGhost)T.meGhost.forEach(x=>{x.parent&&x.parent.remove(x);x.material.dispose()});g.material.userData={uB:c.body.material.userData.uB,uK:c.body.material.userData.uK};g.material.onBeforeCompile=gcHookBasic;
  g.userData.ghost=1;g.renderOrder=999;g.visible=false;c.body.add(g);T.meGhost=[g]};
{const _g=gdMower;gdMower=function(){const had=GD.mesh,_mk=makeChar;let dr=null;if(!had)makeChar=o=>dr=_mk(o);let r;try{r=_g.apply(this,arguments)}finally{makeChar=_mk}if(dr)dr.K.set(1.4,1.4,.3,.3);return r}}
/* ---- movement ---- */
const gcJoint=['L','R','A1','A2','head','torso'],gcE=new THREE.Euler(),gcV=new THREE.Vector3();
const gcSm=(a,b,x)=>{const t=x<=a?0:x>=b?1:(x-a)/(b-a);return t*t*(3-2*t)};
function gcState(e){return e.gc=e.gc||{r:new Float32Array(22),k:new Float32Array(4),on:false,fresh:false,ph:Math.random()*6,m:0,s:0,kick:0,ball:false,idle:0}}
function gcBall(e){if(!e.jb){e.jb=new THREE.Mesh(BALLG,BALLM);e.jb.castShadow=true;e.jb.scale.setScalar(1.15);e.jb.gc=1;e.G.add(e.jb)}return e.jb}
{const _up=Ent.prototype.update;Ent.prototype.update=function(dt,t){const c=this.c,g=gcState(this);
  /* every pose is written anew each frame, so start from a clean body */
  c.L.rotation.set(0,0,0);c.R.rotation.set(0,0,0);c.A1.rotation.set(0,0,0);c.A2.rotation.set(0,0,0);c.head.rotation.set(0,0,0);c.torso.rotation.set(0,0,0);if(g.ball){g.ball=false;this.jb.visible=false}
  const w0=this.walk,mv=_up.call(this,dt,t);gcAnim(this,g,dt,t,mv,this.walk-w0);g.fresh=true;return mv}}
function gcAnim(e,g,dt,t,mv,d){const c=e.c,K=g.k,rm=GC.rm.matches,q=Math.min(1,dt*8);K[0]=K[1]=.04;K[2]=K[3]=.14;g.m+=((mv?1:0)-g.m)*q;if(dt>0)g.s+=((mv?d/dt:0)-g.s)*q;
  if(e.ride){if(e.ride==='bike'){K[0]=Math.max(.15,.35-c.L.rotation.x*1.15);K[1]=Math.max(.15,.35-c.R.rotation.x*1.15);K[2]=K[3]=.25;c.torso.rotation.x=.22}else{K[0]=K[1]=1.45;K[2]=K[3]=.35}return}
  if(mv){const r=gcSm(3.7,5.8,g.s),s=Math.min(1,g.s/1.4);g.ph+=d*(2.35-.95*r);const sn=Math.sin(g.ph),cs=Math.cos(g.ph),A=(.44+.36*r)*s,B=(.42+.5*r)*s;
    c.L.rotation.x=sn*A-r*.12;c.R.rotation.x=-sn*A-r*.12;c.A1.rotation.x=-sn*B;c.A2.rotation.x=sn*B;K[0]=.06+(.55+1*r)*s*Math.max(0,-cs)+r*.15;K[1]=.06+(.55+1*r)*s*Math.max(0,cs)+r*.15;K[2]=K[3]=.22+1.2*r;
    c.A1.rotation.z=-.05-r*.1;c.A2.rotation.z=.05+r*.1;c.torso.rotation.x=.03+.17*r;c.head.rotation.x=-.08*r;
    if(!rm){c.torso.rotation.y=sn*(.09+.09*r);c.torso.rotation.z=sn*.035;c.head.rotation.z=-sn*.015;e.G.position.y=cs*cs*(.018+.06*r)*s*g.m}return}
  if(e.act==='cheer'){K[2]=K[3]=.25;return}
  if(e.greetT&&t<e.greetT){K[3]=.5;return}
  if(rm){c.head.rotation.y=0;return}
  c.torso.rotation.x=Math.sin(t*1.7+e.ph)*.012;
  if(e.act||e.hold||e.lact||e.pact||e.drill||e.lineup||e.evWalk||e.prop)return;
  /* idle: every few seconds another stance */
  const n=Math.floor(t/7+e.ph*3.1),f=(t/7+e.ph*3.1)-n;let h=(Math.sin(n*12.9898+e.ph*78.233)*43758.5453)%1;if(h<0)h+=1;const mine=e.kind==='pl';
  if(h<.2){c.A1.rotation.set(1.18,0.58,-1.35);c.A2.rotation.set(1.18,-0.58,1.35);K[2]=K[3]=1.75;c.L.rotation.z=-.07;c.R.rotation.z=.07}
  else if(h<.38){if(mine){c.A1.rotation.set(-.42,1.05,0);c.A2.rotation.set(-.3,-1.05,0);K[2]=K[3]=1.5}else{c.A1.rotation.set(.55,1.2,0);c.A2.rotation.set(.6,-1.2,0);K[2]=K[3]=1.05}c.torso.rotation.x=-.03;c.L.rotation.x=.05;c.R.rotation.x=-.06}
  else if(h<.52){const y=Math.sin(f*Math.PI*2);c.head.rotation.y=y*.75;c.torso.rotation.y=y*.2;K[0]=.16}
  else if(h<.66&&mine){const b=Math.sin(f*Math.PI);c.A1.rotation.set(-2.75*b,0,.25*b);c.A2.rotation.z=.3*b;c.torso.rotation.z=-.2*b;K[2]=.9*b+.14}
  else if(h<.8&&mine){const b=Math.min(1,Math.sin(f*Math.PI)*3);c.R.rotation.x=.25*b;K[1]=2.1*b;c.A2.rotation.x=.5*b;c.A1.rotation.z=-.5*b;K[0]=.1}
  else if(mine&&GC.nb<4&&e.x>PITCH.x0&&e.x<PITCH.x1&&e.z>PITCH.z0&&e.z<PITCH.z1){GC.nb++;const b=gcBall(e),r=Math.sin(t*2.2+e.ph)*.06;g.ball=b.visible=true;b.position.set(.13,.145,.27+r);b.rotation.set(r*6,.4,0);c.R.rotation.x=-.52-r*.6;K[1]=.62;c.L.rotation.x=.04;c.head.rotation.x=.22;c.A1.rotation.z=-.12;c.A2.rotation.z=.16}}
/* last step before the picture: bend knees and elbows to the pose, blend, hang arms and head on the leaning trunk */
function gcFinish(dt){GC.nb=0;const lo=CAM.vz>.6&&!WZ,k=1-Math.exp(-dt*19),E=T.ents;if(lo!==GC.lo)GC.lo=lo;
  for(let i=0;i<E.length;i++){const e=E[i],g=e.gc,c=e.c;if(!g||!g.fresh||!c.body)continue;g.fresh=false;if(!e.G.visible){g.on=false;continue}
    const ge=lo?c.geo.lo:c.geo.hi;if(c.body.geometry!==ge){c.body.geometry=ge;if(e===T.me&&T.meGhost)T.meGhost[0].geometry=ge}
    const K=g.k,a=e.lact||e.pact,L=c.L.rotation,R=c.R.rotation;
    if(L.x<-.3&&Math.abs(L.x-R.x)<.02)K[0]=K[1]=a==='squat'?-2*L.x:-L.x;
    if(a&&g.m<.5&&!e.hold){if(a==='talk'){K[2]=.75;K[3]=1.05}else if(a==='clap')K[2]=K[3]=.75;else if(a==='photo')K[2]=K[3]=.5;else if(a==='lift')K[2]=K[3]=Math.max(.1,1.9+c.A1.rotation.x*.62);else if(a==='stretch')K[2]=K[3]=.35;else if(a==='pad'||a==='tab'||a==='clip'){c.A1.rotation.x=-.75;c.A1.rotation.z=.3;K[2]=1}else if(a==='juggle')K[1]=-R.x*.7+.1}
    if(e.drill&&g.m<.4&&(e.dpose==='ready'||e.dpose==='keeper')&&!(e.kickT&&DR.t<e.kickT)){L.x-=.26;R.x-=.26;K[0]=K[1]=.52;c.torso.rotation.x=.12;K[2]=K[3]=.55}
    if(g.kick>0){g.kick=Math.max(0,g.kick-dt/.38);const s=Math.sin(Math.min(1,g.kick*1.35)*Math.PI/2);R.x=-1.15*s;K[1]=.2;c.A1.rotation.x=-.7*s;c.A2.rotation.x=.5*s}
    if(e.prop)K[3]=0;
    const r=g.r,q=g.on?k:1;for(let j=0;j<6;j++){const o=c[gcJoint[j]].rotation,n=j*3;r[n]+=(o.x-r[n])*q;r[n+1]+=(o.y-r[n+1])*q;r[n+2]+=(o.z-r[n+2])*q;o.set(r[n],r[n+1],r[n+2])}
    r[18]+=(K[0]-r[18])*q;r[19]+=(K[1]-r[19])*q;r[20]+=(K[2]-r[20])*q;r[21]+=(K[3]-r[21])*q;c.K.set(r[18],r[19],r[20],r[21]);g.on=true;
    const ty=c.torso.position.y;c.A1.position.copy(gcV.set(-.2,.22,0).applyEuler(c.torso.rotation));c.A1.position.y+=ty;c.A2.position.copy(gcV.set(.2,.22,0).applyEuler(c.torso.rotation));c.A2.position.y+=ty;c.head.position.copy(gcV.set(0,.54,0).applyEuler(c.torso.rotation));c.head.position.y+=ty;
    if(e.jb&&!e.jb.gc){e.jb.geometry.dispose();e.jb.geometry=BALLG;e.jb.material=BALLM;e.jb.scale.setScalar(1.15);e.jb.gc=1}
    if(e.jb&&e.jb.visible&&!g.ball)e.jb.rotation.x+=dt*5}}
{const _c=updateCam;updateCam=function(dt){gcFinish(dt);return _c.apply(this,arguments)}}
/* ---- balls: classic patches, rolling the way they travel ---- */
{const t=cvTex(256,128,(g,W,H)=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,W,H);const w=x=>x<0?x+W:x>=W?x-W:x,ph=(1+Math.sqrt(5))/2,V=[];for(const a of [-1,1])for(const b of [-ph,ph])V.push([0,a,b],[a,b,0],[b,0,a]);
    const im=g.getImageData(0,0,W,H),l=Math.hypot(1,ph);V.forEach(v=>{for(let i=0;i<3;i++)v[i]/=l});
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const th=(y+.5)/H*Math.PI,p=(x+.5)/W*Math.PI*2,X=-Math.cos(p)*Math.sin(th),Y=Math.cos(th),Z=Math.sin(p)*Math.sin(th);let a=-1,b=-1;for(const v of V){const d=X*v[0]+Y*v[1]+Z*v[2];if(d>a){b=a;a=d}else if(d>b)b=d}
      const i=(y*W+x)*4,s=a>.936?34:a-b<.03?168:0;if(s){im.data[i]=s;im.data[i+1]=s+2;im.data[i+2]=s+6}}g.putImageData(im,0,0)});BALLM.map=t;BALLM.color.set('#ffffff');BALLM.roughness=.42;BALLM.needsUpdate=true}
{const _k=kickBall;kickBall=function(a,b){const r=_k.apply(this,arguments);LIFE.balls.forEach(m=>{if(!m.gc){m.gc=new THREE.Vector3();m.g.geometry.dispose();m.g.geometry=BALLG;m.g.material=BALLM;m.g.scale.setScalar(1.25)}if(m.on&&m.a===a){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;m.gc.set(dz/l,0,-dx/l);m.sp=l/Math.max(.1,m.dur)/.1625*.6}});
    for(const e of T.ents)if(e.gc&&e.x===a[0]&&e.z===a[1]&&!(e.kickT&&DR.t<e.kickT))e.gc.kick=1;return r};
 const _t=tickBalls;tickBalls=function(dt){_t.apply(this,arguments);const B=LIFE.balls;for(let i=0;i<B.length;i++)if(B[i].on&&B[i].gc)B[i].g.rotateOnWorldAxis(B[i].gc,B[i].sp*dt)}}
/* ---- birds: one mesh for the flock, wings beat in the shader ---- */
const gcBd={m:null,u:{value:0}};
birds=function(){if(LIFE.birds)return;if(!gcBd.m){const p=[],w=[];for(let i=0;i<7;i++){const x=-Math.abs(i-3)*1.4,z=(i-3)*1.3,s=.85+(i%3)*.1,v=(a,b,c)=>{p.push(x+a*s,0,z+b*s);w.push(c,i*1.7)};
      v(.42,0,0);v(-.42,-.06,0);v(-.42,.06,0);for(const q of [-1,1]){v(.2,0,0);v(.02,q*.42,.55);v(-.2,0,0);v(.02,q*.42,.55);v(-.16,q*.85,1);v(-.2,0,0);v(.2,0,0);v(-.16,q*.85,1);v(.02,q*.42,.55)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(w,2));const m=new THREE.MeshBasicMaterial({color:'#2b2f36',side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{sh.uniforms.uT=gcBd.u;sh.vertexShader='attribute vec2 aW;uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float bt=sin(uT*9.+aW.y);transformed.y+=aW.x*bt*.42-abs(aW.x*aW.x)*.12;')};gcBd.m=new THREE.Mesh(g,m)}
  const G=gcBd.m,a=R()*6.28,cx=T.me.x,cz=T.me.z;G.position.set(cx-Math.cos(a)*120,24,cz-Math.sin(a)*120);G.userData.v=[Math.cos(a)*18,Math.sin(a)*18];G.rotation.y=Math.atan2(Math.cos(a),Math.sin(a))-Math.PI/2;T.sc.add(G);LIFE.birds=G;LIFE.birdLife=14};
tickBirds=function(dt){const G=LIFE.birds;gcBd.u.value+=dt;G.position.x+=G.userData.v[0]*dt;G.position.z+=G.userData.v[1]*dt;G.position.y=24+Math.sin(gcBd.u.value*.8)*.6;LIFE.birdLife-=dt;if(LIFE.birdLife<0){T.sc.remove(G);LIFE.birds=null}};
