/* ===== The day runs by itself: 40 seconds from one morning to the next, the night included. Next only skips ahead (z_dayclock.js) ===== */
const DAYLEN=40,DCNIGHT=8,DC={k:'',s:-1,t:0,from:0,end:0,last:0,free:0,busy:0,ctx:0,skip:0,auto:0,run:0,rep:0};
/* seconds a planned slot needs on screen, so it starts early enough to end with the slot */
function dcNeed(){if(flNow())return 0;if(twBlock(twNow()))return 1.3;const x=twItem(twNow());return !x?0:TWI[x.k].tr?7.8:x.k==='fam'?6.5:1.5}
const dcStop=()=>document.hidden||!S.club||document.getElementById('intro')||WZ||M||MG.on||HT||GD.mow||CTL.mow||(CINE?CINE.kind!=='day':PAUSE);
const dcNext=nextBtn;
/* a tap on Next jumps the clock to the end of the slot, so the rest of the day keeps its pace */
nextBtn=function(){if(!PAUSE&&!CINE&&S.club&&S.day<5)DC.skip=1;return dcNext.apply(this,arguments)};
function dcSplit(){DC.from=DC.t;DC.end=S.day>=5?DAYLEN:DC.t+Math.max(0,DAYLEN-DC.t)/(3-S.slot)}
function dcTick(){const now=performance.now(),dt=Math.min(1,(now-DC.last)/1000);DC.last=now;dcReport(dt);
  if(dcStop()){DC.free=0;return}
  const k=S.season+'_'+S.week+'_'+S.day;
  if(k!==DC.k){const c=S.clk;DC.t=!DC.k&&c&&c.k===k?c.t:0;DC.k=k;DC.s=-1;DC.skip=0}
  DC.t+=dt;
  /* the night scene follows the frame rate, so a slow phone gets it cut short */
  if(CINE){DC.s=-1;DC.free=0;dcBar();if(DC.t>DCNIGHT)endCine(true);return}
  if(DC.s!==S.slot){if(DC.skip&&DC.s>=0)DC.t=Math.max(DC.t,DC.end);DC.s=S.slot;DC.skip=0;DC.auto=0;DC.busy=0;DC.ctx=0;dcSplit()}
  S.clk={k,t:Math.min(DC.t,DAYLEN)};dcBar();
  if(TR.on||TWU.busy){if(TR.on&&DC.auto)TR.dur=Math.min(TR.dur,5800);DC.free=0;return}
  /* a dialog just closed or an action is already running in this slot: let it finish first */
  DC.free+=dt;if(DC.free<1.5)return;
  if(S.day<5&&S.plan[S.week+'_'+S.day+'_'+S.slot]&&(DC.busy+=dt)<5)return;
  if(DC.t<DC.end-(S.day<5?dcNeed():0))return;
  /* an open action bubble gets a few more seconds */
  if(CTX&&(DC.ctx+=dt)<4)return;
  DC.auto=1;DC.free=0;DC.run=1;try{dcNext()}finally{DC.run=0}}
/* a slot that runs by itself leaves the camera where you put it */
{const _s=startTraining;startTraining=function(){TR.quiet=DC.run;return _s.apply(this,arguments)}}
/* the three bars next to the day fill up */
function dcBar(){$$('#slots i').forEach((e,i)=>{const f=S.day>=5?DC.t/DAYLEN*3-i:i<S.slot?1:i>S.slot||DC.s<0?0:(DC.t-DC.from)/Math.max(.1,DC.end-DC.from);e.style.setProperty('--f',Math.round(clamp(f,0,1)*100)+'%')})}
/* the weekly summary moves on after 15 s. A touch starts the count again, the season review waits for you */
function dcReport(dt){const b=sheet.classList.contains('on')&&!sheet.classList.contains('out')&&card.querySelector('[data-newweek]');if(!b||document.hidden||md()>=SEASON_MD){DC.rep=0;return}
  DC.rep+=dt;let s=b.querySelector('small');if(!s){s=document.createElement('small');s.style.cssText='display:block;font:600 11px Barlow;opacity:.7;margin-top:2px';b.appendChild(s)}
  s.textContent=`Continues in ${Math.max(0,Math.ceil(15-DC.rep))} s`;if(DC.rep>=15){DC.rep=0;b.click()}}
sheet.addEventListener('pointerdown',()=>{DC.rep=0},true);
{const st=document.createElement('style');st.textContent='.slots i,.slots i.on,.slots i.used{background:linear-gradient(90deg,var(--warn) var(--f,0%),rgba(255,255,255,.2) var(--f,0%))}.slots i.used{opacity:.6}';document.head.appendChild(st)}
DC.last=performance.now();setInterval(()=>{try{dcTick()}catch(e){console.error(e)}},100);
