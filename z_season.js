/* ===== Dates, months and seasons. A season runs from August to May (z_season.js) ===== */
const SE={u:{value:new THREE.Vector3()},t:[0,0,0],on:0,p:null,pt:{value:0},pm:{value:new THREE.Vector4()}};
const SEM=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],SEML=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* 18 matchdays spread over 40 weeks, always on a Saturday */
function seDate(d,w,m){const f=new Date(2025+(S.season||1),7,1);f.setDate(1+(8-(f.getDay()||7))%7);const k=clamp(m!==undefined?m-1:md()-1+(w||0),0,SEASON_MD-1);f.setDate(f.getDate()+Math.round(k*2.3)*7+(d||0));return f}
const seTxt=(d,w)=>{const t=seDate(d===undefined?S.day:d,w);return t.getDate()+' '+SEM[t.getMonth()]},seName=t=>{const m=t.getMonth();return m===11||m<2?'Winter':m<5?'Spring':m<8?'Summer':'Autumn'};
const SE_C={Summer:'#ffd24a',Autumn:'#f08a3c',Winter:'#a9d4f2',Spring:'#8fdc7a'};
function seGoal(){if(WZ||!S.club)return [0,0,0];const t=seDate(S.day);let x=t.getMonth()+t.getDate()/31;if(x<7)x+=12;const b=(a,c,d,e)=>clamp((x-a)/(c-a),0,1)*clamp((e-x)/(e-d),0,1),r=rng(S.season*37+md()*11+3)(),wi=b(10.9,11.6,13.8,14.6);
  return [b(8.2,9.4,10.8,11.5),wi*(r<.25?.4:.72+r*.28),b(14.2,15.1,16.4,17.1)]}
/* ---- plants ---- */
{const _l=gn_leafMat;gn_leafMat=function(){if(GN.pm.l)return GN.pm.l;const m=_l.apply(this,arguments);return gn_hook(m,'season',s=>{s.uniforms.uSe=SE.u;
  s.vertexShader='varying vec4 vSe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSe=vec4(position,normal.y);');
  s.fragmentShader='uniform vec3 uSe;varying vec4 vSe;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 k=vColor;float gr=smoothstep(1.,1.25,k.g/max(max(k.r,k.b),.0001)),co=smoothstep(.385,.43,k.b/max(k.g,.0001)),hi=smoothstep(1.3,2.2,vSe.y),dec=gr*(1.-co)*mix(.3,1.,hi);
 vec4 q=texture2D(gnN,vSe.xz/47.);float L=dot(diffuseColor.rgb,vec3(.3,.6,.1));
 vec3 au=mix(mix(vec3(1.9,.62,.10),vec3(2.1,1.18,.14),smoothstep(.35,.6,q.r)),vec3(1.7,.28,.09),smoothstep(.6,.75,q.g))*L*1.25;diffuseColor.rgb=mix(diffuseColor.rgb,au,uSe.x*dec*(.55+.45*smoothstep(.3,.5,q.b+uSe.x*.2)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.25,.98,.8)*(L*.55+.045),clamp(uSe.y*1.3,0.,1.)*dec*.85);
 vec3 bl=mix(vec3(.93,.55,.66),vec3(.95,.9,.88),smoothstep(.5,.62,q.g));diffuseColor.rgb=mix(diffuseColor.rgb,bl*(.45+L*1.2),uSe.z*dec*hi*smoothstep(.5,.6,q.b)*smoothstep(.3,.6,texture2D(gnN,vSe.xz/5.+vSe.y*.2).b)*.85);
 float sn=smoothstep(.15,.7,vSe.w+(texture2D(gnN,vSe.xz/4.+vSe.y*.13).b-.5)*.9)*clamp(uSe.y*1.25,0.,1.)*mix(.35,1.,gr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.96),sn*.92);}`)})}}

/* ---- ground: dry grass and leaves, then snow. Paths and roads are cleared ---- */
function seGround(m){return gn_hook(m,'season',s=>{s.uniforms.uSe=SE.u;s.fragmentShader='uniform vec3 uSe;\n'+s.fragmentShader.replace('diffuseColor.rgb=g;}',`
{float sg=smoothstep(.0,.35,d.x)*smoothstep(.3,.6,q)*smoothstep(.2,.5,pv)*smoothstep(-.2,.2,d.z);
 if(uSe.x>.01){g=mix(g,g*vec3(1.5,1.02,.62),uSe.x*.5*sg*(.5+.8*a.g));float lf=smoothstep(.66,.74,texture2D(gnN,P/3.7).b*.8+f.a*.3*(1.-step(8.,d.x)*.0)+b.r*.12);vec3 lc=mix(vec3(.62,.2,.03),vec3(.72,.42,.05),n.a);g=mix(g,lc,lf*uSe.x*(.25+.75*sg)*.8);}
 if(uSe.z>.01){g=mix(g,g*vec3(.98,1.12,.9),uSe.z*.6*sg);}
 if(uSe.y>.01){float w=1.-uSe.y*1.12,v=b.b*.4+n.b*.35+a.r*.25,sn=smoothstep(w*.8,w*.8+.2,v)*(.35+.65*sg)*mix(.5,1.,sg)*mix(1.,.3,(1.-smoothstep(-.4,.2,q)));g=mix(g,vec3(.8,.86,.95)*(.9+.12*n.b+.05*n.a),sn*.95);}}
diffuseColor.rgb=g;}`)})}
{const _i=initWorld;initWorld=function(){const r=_i.apply(this,arguments);seGround(T.ground.material);seSnap();return r}}
/* ---- snow on roofs, walls tops and cars ---- */
function seRoof(m){m.userData.se=1;return gn_hook(m,'snow',s=>{s.uniforms.uSe=SE.u;s.uniforms.gnN2=gn_U.n;
  s.vertexShader='varying vec4 vSw;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec4 a=vec4(position,1.);vec3 b=normal;
#ifdef USE_INSTANCING
a=instanceMatrix*a;b=mat3(instanceMatrix)*b;
#endif
vSw=vec4((modelMatrix*a).xyz,normalize(mat3(modelMatrix)*b).y);}`);
  s.fragmentShader='uniform vec3 uSe;uniform sampler2D gnN2;varying vec4 vSw;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(uSe.y>.01){float k=smoothstep(.45,.75,vSw.w)*smoothstep(.45,.8,vSw.y)*smoothstep(.62-uSe.y*.7,.8-uSe.y*.7,texture2D(gnN2,vSw.xz/9.).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.88,.95),k*.93);}')})}
{const _m=gbM;gbM=function(){const f=!gb_mat,m=_m.apply(this,arguments);if(f)seRoof(m);return m}}
function seDress(){if(!T.dyn)return;const no=new Set();T.ents&&T.ents.forEach(e=>e.G.traverse(m=>m.material&&no.add(m.material)));T.sc.traverse(m=>{if(!m.isMesh)return;const a=Array.isArray(m.material)?m.material:[m.material];a.forEach(q=>{if(!q||!q.isMeshLambertMaterial||q.transparent||q.userData.se||no.has(q)||q===T.ground.material||q===GN.pm.l)return;seRoof(q)})})}
{const _b=buildDynamic;buildDynamic=function(){const r=_b.apply(this,arguments);if(SE.t[1]>0||SE.on)seDress();return r}}
/* ---- falling leaves and snow, around the picture ---- */
function seParts(){const n=LK.phone?170:260,g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneBufferGeometry(1,1)),a=new Float32Array(n*4),r=rng(12);g.instanceCount=n;for(let i=0;i<a.length;i++)a[i]=r();g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));
  const m=SE.p=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:SE.pt,uP:SE.pm,uSe:SE.u},vertexShader:`attribute vec4 aI;varying vec2 vU;varying vec4 vI;uniform float uT;uniform vec4 uP;uniform vec3 uSe;
void main(){vU=uv;vI=aI;float sn=step(.02,uSe.y)*step(uSe.x*.5,uSe.y),R=uP.z,H=R*.55,sp=mix(1.3+aI.w*1.2,1.6+aI.w*1.3,sn);vec2 b=aI.xz*R+vec2(uT*mix(1.3,.7,sn),uT*.35)+vec2(sin(uT*(.8+aI.w)+aI.x*30.),cos(uT*(.7+aI.w)+aI.z*30.))*mix(1.1,.45,sn);vec2 c=uP.xy+mod(b-uP.xy,R)-R*.5;
 float y=H-mod(aI.y*H+uT*sp,H);float s=(sn>.5?.16+aI.w*.16:.34)*uP.w;vec4 v=viewMatrix*vec4(c.x,y,c.y,1.);float q=uT*(2.+aI.w*3.)+aI.x*20.;vec2 p=position.xy*s;if(sn<.5){p.y*=.35+.65*abs(sin(q));p=mat2(cos(q*.6),-sin(q*.6),sin(q*.6),cos(q*.6))*p;}v.xy+=p;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec2 vU;varying vec4 vI;uniform vec3 uSe;void main(){float sn=step(.02,uSe.y)*step(uSe.x*.5,uSe.y);vec2 p=vU-.5;float am=max(uSe.x,uSe.y);if(vI.w>am*.95)discard;if(sn>.5){float d=1.-smoothstep(.2,.5,length(p));gl_FragColor=vec4(1.,1.,1.,d*.85);}else{if(length(p*vec2(1.,1.7))>.5)discard;vec3 c=mix(vec3(.88,.36,.08),vec3(.95,.68,.16),fract(vI.w*7.3));gl_FragColor=vec4(mix(c,vec3(.68,.18,.1),step(.75,vI.x)),1.);}}`}));
  m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=6;m.userData.noBake=1;T.sc.add(m)}
function seSnap(){SE.t=seGoal();SE.u.value.fromArray(SE.t);if(SE.t[1]>0){SE.on=1;seDress()}}
{const _t=tickLight;tickLight=function(dt){const r=_t.apply(this,arguments);try{const g=seGoal(),v=SE.u.value,k=Math.min(1,dt*.9);if(g[1]>0&&!SE.on){SE.on=1;seDress()}SE.t=g;['x','y','z'].forEach((c,i)=>{v[c]+=(g[i]-v[c])*k;if(Math.abs(v[c]-g[i])<.002)v[c]=g[i]});
  const am=Math.max(v.x,v.y),on=am>.25&&!M&&!WZ&&(CAM.el||.6)<.95;if(on&&!SE.p)seParts();if(SE.p){SE.p.visible=on;if(on){SE.pt.value=(SE.pt.value+Math.min(dt,.05))%3600;const z=CAM.vz||CAM.zoom;SE.pm.value.set(CAM.tx,CAM.tz,clamp(150*z,60,190),clamp(z*1.35,.7,2))}}}catch(e){}return r}}
/* ---- light: cool and low in winter, warm in autumn ---- */
SE.l1=Object.assign({},LIGHT[1]);
{const _d=lkDay;lkDay=function(){const k=LK.dn;_d.apply(this,arguments);if(LK.dn===k)return;const [au,wi]=seGoal(),hl=(L)=>{L.hl=mixC(mixC(L.hl,'#a8794a',au*.55),'#cdd6de',wi*.6);return L};
  LIGHT[1]=hl(lkMix(lkMix(SE.l1,Object.assign({},SE.l1,{sc:'#ffe2ae',ti:'#fff6ea'}),au),Object.assign({},SE.l1,{sc:'#eef0ff',si:SE.l1.si*.86,hs:'#c5d6f2',ti:'#f4f8ff',sa:.95}),wi));LIGHT[0]=hl(Object.assign({},LIGHT[0]));
  if(wi>.4&&LK.rain){LK.rain=false;LIGHT[2]=LKB.sunset}LIGHT[2]=hl(Object.assign({},LIGHT[2]))}}
/* ---- date in the top bar, calendar strip and dates in the plan ---- */
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);if(S.club)$('#wsub').textContent=`${seTxt()} · ${S.day===5?'Matchday':S.day===6?'Rest day':SLOTN[S.slot]}`;return r}}
{const _f=finishMatch;finishMatch=function(){const r=_f.apply(this,arguments);try{if(!S.res||S.res.s!==S.season)S.res={s:S.season,m:{}};S.res.m[md()]=[M.h,M.a]}catch(e){}return r}}
function seStrip(){const now=md()+(S.day>5?1:0);let pm=-1,h='';for(let m=1;m<=SEASON_MD;m++){const t=seDate(5,0,m),o=S.teams[1+((m-1)%9)],q=S.res&&S.res.s===S.season&&S.res.m[m],mo=t.getMonth(),nm=seName(t);
   h+=`<div class="sed${m===now?' now':''}${m<now?' past':''}" style="--sc:${SE_C[nm]}"><em>${mo!==pm?SEML[mo]:''}</em><b>${t.getDate()}</b><span>${m%2?'Home':'Away'}</span><small>${esc(apPlace(o.n))}</small>${q?`<i style="color:${q[0]>q[1]?'#5fe3a1':q[0]<q[1]?'#ff8a7e':'#ffd77a'}">${q[0]}:${q[1]}</i>`:''}</div>`;pm=mo}return `<div class="ses" id="ses">${h}</div>`}
{const _t=twHtml;twHtml=function(){const nx=S.day>=5?1:0;let h=_t.apply(this,arguments);const t=seDate(nx?0:S.day,nx);h=h.replace(/Week \d+ · /,`${t.getDate()} ${SEML[t.getMonth()]} ${t.getFullYear()} · `).replace('<div class="twk">',seStrip()+'<div class="twk">');
  let i=0;h=h.replace(/<span class="twd">(\w+)<\/span>/g,(a,n)=>`<span class="twd">${n}<small>${seDate(i++,nx).getDate()}</small></span>`);
  setTimeout(()=>{const e=$('#ses'),n=e&&e.querySelector('.now');if(n)e.scrollLeft=n.offsetLeft-e.offsetLeft-70},0);return h}}
/* a new season of the year is announced once */
{const _n=newWeek;newWeek=function(){const a=S.club&&seName(seDate(0)),se=S.season,r=_n.apply(this,arguments);setTimeout(()=>{try{const t=seDate(0),b=seName(t);if(a!==b&&S.season===se){const w=()=>{if(CINE||PAUSE||M){setTimeout(w,600);return}flow({title:{Autumn:'Autumn is here',Winter:'Winter is here',Spring:'Spring is here',Summer:'Summer is here'}[b],sub:`${t.getDate()} ${SEML[t.getMonth()]}`,say:{Autumn:'Leaves on the grass, early sunsets.',Winter:'Kowalski clears the pitch before every session.',Spring:'The trees are in bloom. The last games are coming.',Summer:'Long evenings and a dry pitch.'}[b],ms:3600})};w()}}catch(e){}},900);return r}}
{const st=document.createElement('style');st.textContent=`.ses{display:flex;gap:6px;overflow-x:auto;margin:10px -16px 0;padding:0 16px 4px;scrollbar-width:none}.ses::-webkit-scrollbar{display:none}
.sed{position:relative;flex:0 0 74px;text-align:center;padding:0 2px 7px;border-radius:12px;background:linear-gradient(transparent 20px,rgba(255,255,255,.06) 20px)}.sed em{display:block;height:20px;font:700 12.5px/18px Barlow;color:var(--sc);text-align:left;white-space:nowrap}.sed b{display:block;margin-top:6px;font:800 22px/1 'Barlow Condensed',Barlow}.sed span{display:block;font:700 12px/1.2 Barlow;color:rgba(255,255,255,.72)}.sed small{display:block;font:500 11.5px/1.2 Barlow;color:rgba(255,255,255,.66);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sed i{display:block;font:800 14px/1.1 Barlow;font-style:normal}
.sed::after{content:'';position:absolute;left:12px;right:12px;bottom:0;height:3px;border-radius:2px;background:var(--sc);opacity:.75}.sed.past{opacity:.6}.sed.now{background:linear-gradient(transparent 20px,rgba(255,196,58,.2) 20px);box-shadow:none}.sed.now b{color:var(--warn)}.twd small{display:block;font:600 12px/1.1 Barlow;color:rgba(255,255,255,.6)}
#tipsBtn{transition:opacity .2s}#app.flon #tipsBtn,#app.flon #toast,#app:has(#toast.on) #tipsBtn{opacity:0!important;pointer-events:none}`;document.head.appendChild(st)}
