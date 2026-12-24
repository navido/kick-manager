/* ===== Auto-continue: half time after 20 s, full time after 30 s ===== */
{const AS={ht:null,ft:null};
 const tag=(btn,sec,txt)=>{if(!btn)return;let s=btn.querySelector('.as-cd');if(!s){s=document.createElement('small');s.className='as-cd';s.style.cssText='display:block;font:600 11px Barlow;opacity:.7;margin-top:2px';btn.appendChild(s)}const t=txt+' '+sec+' s';if(s.textContent!==t)s.textContent=t};
 setInterval(()=>{
  if(typeof M==='undefined'||!M){AS.ht=AS.ft=null;return}
  const now=performance.now();
  if(M.ht&&!M.done){if(AS.ht==null)AS.ht=now;const left=Math.max(0,Math.ceil(20-(now-AS.ht)/1000)),b=document.querySelector('[data-talkht="2"]');
   tag(b,left,'Auto in');if(left<=0&&b){AS.ht=null;b.click()}}
  else AS.ht=null;
  if(M.done){if(AS.ft==null)AS.ft=now;const left=Math.max(0,Math.ceil(30-(now-AS.ft)/1000)),b=document.querySelector('[data-leave]');
   tag(b,left,'Continues in');if(left<=0&&b){AS.ft=-1e12;b.click()}}
  else AS.ft=null;
 },250)}
