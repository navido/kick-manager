/* ===== Sound: synthesized with the Web Audio API only (no files, no network) ===== */
const SND={ctx:null,on:localStorage.getItem('km-sound')!=='off',m:null,nb:null,amb:null,crowd:null,last:{},trOn:false,mk:{},chantT:0,birdT:0,crT:0,iv:0,nodes:0};
function sndNode(n){SND.nodes++;return n}
function sndInit(){if(SND.ctx)return SND.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  const c=SND.ctx=new AC();SND.m=sndNode(c.createGain());SND.m.gain.value=SND.on?.8:0;
  const comp=sndNode(c.createDynamicsCompressor());comp.threshold.value=-18;comp.ratio.value=4;SND.m.connect(comp);comp.connect(c.destination);
  const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;p=.97*p+.03*w;d[i]=w*.5+p*2}SND.nb=b;
  // wind bed
  const ws=sndNode(c.createBufferSource());ws.buffer=b;ws.loop=true;const wf=sndNode(c.createBiquadFilter());wf.type='lowpass';wf.frequency.value=420;const wg=sndNode(c.createGain());wg.gain.value=0;ws.connect(wf);wf.connect(wg);wg.connect(SND.m);ws.start();
  const lfo=sndNode(c.createOscillator()),lg=sndNode(c.createGain());lfo.frequency.value=.09;lg.gain.value=180;lfo.connect(lg);lg.connect(wf.frequency);lfo.start();SND.amb={g:wg};
  // crowd bed
  const cs=sndNode(c.createBufferSource());cs.buffer=b;cs.loop=true;cs.playbackRate.value=.83;const cf=sndNode(c.createBiquadFilter());cf.type='bandpass';cf.frequency.value=650;cf.Q.value=.6;const cg=sndNode(c.createGain());cg.gain.value=0;cs.connect(cf);cf.connect(cg);cg.connect(SND.m);cs.start();SND.crowd={g:cg,f:cf};
  if(!SND.iv)SND.iv=setInterval(sndTick,250);
  return c}
const sndOk=()=>SND.ctx&&SND.on&&SND.ctx.state==='running';
function sndSet(on){SND.on=on;localStorage.setItem('km-sound',on?'on':'off');if(!SND.ctx){if(on)sndInit();return}
  const t=SND.ctx.currentTime;SND.m.gain.cancelScheduledValues(t);SND.m.gain.value=on?.8:0;SND.m.gain.setValueAtTime(on?.8:0,t);
  if(on)SND.ctx.resume();else SND.ctx.suspend()}
function sndUnlock(){if(!SND.on)return;const c=sndInit();if(c&&c.state!=='running'&&!document.hidden)c.resume()}
window.addEventListener('pointerdown',sndUnlock,true);window.addEventListener('keydown',sndUnlock,true);
document.addEventListener('visibilitychange',()=>{if(!SND.ctx)return;if(document.hidden)SND.ctx.suspend();else if(SND.on)SND.ctx.resume()});
/* building blocks */
function sndEnv(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(f,dur,o){if(!sndOk())return;o=o||{};const c=SND.ctx,t=c.currentTime+(o.at||0),os=sndNode(c.createOscillator()),g=sndNode(c.createGain());os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  sndEnv(g,t,o.a||.005,o.v||.1,dur);let out=g;if(o.lp){const fl=sndNode(c.createBiquadFilter());fl.type='lowpass';fl.frequency.value=o.lp;g.connect(fl);out=fl}out.connect(o.dest||SND.m);os.connect(g);os.start(t);os.stop(t+(o.a||.005)+dur+.05)}
function noise(dur,o){if(!sndOk())return;o=o||{};const c=SND.ctx,t=c.currentTime+(o.at||0),s=sndNode(c.createBufferSource()),f=sndNode(c.createBiquadFilter()),g=sndNode(c.createGain());s.buffer=SND.nb;s.playbackRate.value=o.rate||1;f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.fto)f.frequency.exponentialRampToValueAtTime(o.fto,t+dur);f.Q.value=o.q||1;
  sndEnv(g,t,o.a||.005,o.v||.1,dur);s.connect(f);f.connect(g);g.connect(SND.m);s.start(t,Math.random()*1.5);s.stop(t+(o.a||.005)+dur+.05)}
function thr(k,ms){const n=performance.now();if(SND.last[k]&&n-SND.last[k]<ms)return false;SND.last[k]=n;return true}
/* sound kit */
const SFX={
  click(){if(thr('click',40))tone(1800,.035,{type:'triangle',v:.035,to:1200})},
  tick(){tone(2600,.02,{type:'sine',v:.02})},
  whoosh(v){if(!thr('whoosh',350))return;noise(.42,{ft:'bandpass',f:300,fto:2400,q:.8,a:.16,v:(v||.06)})},
  kick(d){if(!thr('kick',70))return;const at=d||0;tone(150,.09,{to:55,v:.16,at,lp:600});noise(.03,{ft:'lowpass',f:1400,v:.05,at})},
  whistle(n,long){if(!sndOk())return;const blasts=n||1;for(let i=0;i<blasts;i++){const at=i*.42,d=long&&i===blasts-1?.9:.28;tone(2850,d,{type:'sine',v:.05,at,a:.02});tone(2950,d,{type:'sine',v:.03,at,a:.02});noise(d,{f:2900,q:8,v:.025,at,a:.02})}},
  build(){for(let i=0;i<7;i++){const at=.25+i*.32+Math.random()*.05;tone(380+Math.random()*120,.06,{type:'square',v:.03,at,lp:1600});noise(.05,{f:2500,q:2,v:.04,at})}
    noise(.9,{ft:'lowpass',f:500,v:.03,at:.3,a:.3})},
  done(){[523,659,784,1047].forEach((f,i)=>tone(f,.45,{type:'triangle',v:.06,at:i*.09}))},
  cash(){noise(.06,{f:3500,q:3,v:.05});[1318,1760].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.06,at:.05+i*.08}));tone(2637,.4,{v:.025,at:.13})},
  roar(){if(!sndOk())return;const c=SND.ctx,t=c.currentTime,g=SND.crowd.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.34,t+.25);g.linearRampToValueAtTime(.18,t+2.8);g.linearRampToValueAtTime(.09,t+5);
    noise(3,{ft:'bandpass',f:900,fto:600,q:.5,v:.22,a:.15});[220,277,330].forEach((f,i)=>tone(f,1.6,{type:'sawtooth',v:.012,lp:900,a:.2,at:.1+i*.03}));SND.hold=performance.now()+4500;
    for(let i=0;i<10;i++)noise(.05,{f:1800,q:1.5,v:.05,at:1.2+i*.22+Math.random()*.08})},
  groan(){tone(260,1.4,{type:'sawtooth',to:150,v:.03,lp:700,a:.15});tone(330,1.4,{type:'sawtooth',to:190,v:.022,lp:700,a:.15});noise(1.5,{ft:'lowpass',f:700,fto:300,v:.06,a:.1})},
  bird(){const f=2400+Math.random()*1800,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)tone(f*(1+Math.random()*.15),.07,{v:.012,at:i*.11,to:f*(1.2+Math.random()*.4),a:.01})},
  cricket(){const f=4300+Math.random()*400;for(let i=0;i<3;i++)tone(f,.03,{v:.006,at:i*.06,a:.003})},
  chant(){// clap-clap-clap + "oh" tones, original rhythm, no lyrics
    const beat=.42;[0,1,2,4,5,6].forEach((b,i)=>noise(.06,{f:1500,q:1.2,v:.05,at:b*beat*.5+(i>2?.4:0)}));
    [[294,0],[330,.9],[294,1.4]].forEach(([f,at])=>{tone(f,.55,{type:'sawtooth',v:.01,lp:800,at,a:.08});tone(f*1.5,.55,{type:'triangle',v:.008,at,a:.08})})}
};
/* continuous layers, ~4 updates per second */
function sndTick(){if(!sndOk())return;const c=SND.ctx,t=c.currentTime,now=performance.now();
  const inMatch=!!(typeof M!=='undefined'&&M&&!M.skipping&&$('#match')&&$('#match').classList.contains('on'));
  const slot=S&&S.slot||0,night=!inMatch&&slot===2;
  SND.amb.g.gain.setTargetAtTime(inMatch?0:(night?.018:.03),t,.8);
  let cv=0;if(inMatch){const att=M.run?(M.ps===0?M.z/4:M.z/8):0;cv=(M.run?.07:.04)+att*.07+(M.flow>0?M.flow*.03:0);if(M.done)cv=.035;cv*=.7+.3*((S.fans||50)/100)}
  else if(S&&S.day===5&&!S.played)cv=.012;
  if(!SND.hold||now>SND.hold){SND.crowd.g.gain.setTargetAtTime(cv,t,.6);SND.crowd.f.frequency.setTargetAtTime(inMatch&&M.ps===0&&M.z>=3?850:650,t,.5)}
  if(!inMatch){if(!night&&now>SND.birdT){SND.birdT=now+2500+Math.random()*6000;if(slot===0||Math.random()<.6)SFX.bird()}
    if(night&&now>SND.crT){SND.crT=now+400+Math.random()*900;SFX.cricket()}}
  else if(M.run&&now>SND.chantT){SND.chantT=now+9000+Math.random()*9000;if(M.flow>-.2)SFX.chant()}
  // training whistles
  const tr=typeof TR!=='undefined'&&TR.on;if(tr!==SND.trOn){SND.trOn=tr;SFX.whistle(tr?1:2,!tr)}
  // match whistles
  if(inMatch){const k=M.mk||(M.mk={});if(M.run&&!k.ko&&M.min<45){k.ko=1;SFX.whistle(1,true)}if(M.run&&!k.h2&&M.min>=45&&M.min<90){k.h2=1;SFX.whistle(1,true)}
    if(M.ht&&M.min===45&&!k.ht){k.ht=1;SFX.whistle(2,true)}if(M.done&&!k.ft){k.ft=1;SFX.whistle(3,true)}}}
/* hooks */
{const _g=goal;goal=function(side){const r=_g.apply(this,arguments);try{if(M&&!M.skipping){if(side===0)SFX.roar();else SFX.groan()}}catch(e){}return r}}
{const _b=ball;ball=function(){const r=_b.apply(this,arguments);try{SFX.kick()}catch(e){}return r}}
{const _b=buy;buy=function(k){let ok=false;try{ok=canPay(UP[k].cost(S.up[k]))}catch(e){}const r=_b.apply(this,arguments);if(ok){SFX.build();setTimeout(()=>SFX.done(),2800)}return r}}
{const _s=tmSign;tmSign=function(){const m0=S.money,n0=S.players.length;const r=_s.apply(this,arguments);if(S.players.length>n0||S.money<m0)SFX.cash();return r}}
{const _s=tmGone;tmGone=function(p,b){const r=_s.apply(this,arguments);if(b&&b.amt>0)SFX.cash();return r}}
{const _s=sign;sign=function(){const r=_s.apply(this,arguments);SFX.cash();return r}}
{const _d=drwTo;drwTo=function(open){const was=DRW.target>0;const r=_d.apply(this,arguments);if(!!open!==was)SFX.whoosh(.045);return r}}
{const _c=camTween;camTween=function(to,ms){if((ms||0)>=600&&!(typeof M!=='undefined'&&M&&M.run))SFX.whoosh(.04);return _c.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,[data-hw],.tap');if(!b)return;if(b.dataset.sound!==undefined){sndSet(!SND.on);if(SND.on){sndUnlock();setTimeout(SFX.click,30)}renderMenu();return}SFX.click()},true);
/* mute toggle in the side menu */
{const _r=renderMenu;renderMenu=function(){const r=_r.apply(this,arguments);const nav=document.querySelector('#drawer nav');if(nav&&!nav.querySelector('[data-sound]')){const b=document.createElement('button');b.className='di';b.dataset.sound='1';b.setAttribute('aria-pressed',SND.on);
    b.innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${SND.on?'<path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>'}</svg><span>Sound: ${SND.on?'on':'off'}</span>`;
    const ref=nav.querySelector('[data-gm="quit"]');nav.insertBefore(b,ref||null)}return r}}
