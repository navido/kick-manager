/* ===== "Skip to Saturday" pill above the Next button ===== */
{const pill=document.createElement('button');pill.id='skipSat';
 pill.style.cssText='position:absolute;z-index:30;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer;display:none;transform:translateX(-50%);height:30px;padding:0 12px;border:1px solid rgba(255,255,255,.16);border-radius:15px;background:rgba(10,14,12,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f3f5f4;font:800 12.5px Barlow;white-space:nowrap';
 pill.innerHTML='Skip to Saturday <span style="color:#ffc43a">»</span>';
 (document.getElementById('app')||document.body).appendChild(pill);
 let last=0;const fire=e=>{e.preventDefault();e.stopPropagation();const t=performance.now();if(t-last<600)return;last=t;pill.style.display='none';autoWeek()};
 pill.addEventListener('pointerdown',e=>{e.stopPropagation()},true);pill.addEventListener('pointerup',fire);pill.addEventListener('click',fire);
 setInterval(()=>{try{const nb=$('#nextBtn'),a=$('#app');
   const vis=nb&&nb.offsetParent&&S.club&&S.day<5&&!PAUSE&&!ctlEnt()&&!CTX&&!sheet.classList.contains('on')&&!(typeof M!=='undefined'&&M)&&!(typeof TR!=='undefined'&&TR.on)&&!(typeof CINE!=='undefined'&&CINE)&&!(typeof MENU!=='undefined'&&MENU&&MENU.open);
   if(!vis){pill.style.display='none';return}
   const r=nb.getBoundingClientRect(),q=a.getBoundingClientRect();pill.style.left=(r.left+r.width/2-q.left)+'px';pill.style.top=(r.top-q.top-38)+'px';pill.style.display='block'}catch(e){}},400)}
