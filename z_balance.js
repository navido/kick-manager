/* Balance layer: one place for the tuning knobs (see /home/claude/bal for the season tests) */
const BAL={shop:.75,xp:.45,cat:.55,fanEq:.25,morEq:.25};
function balFanEq(){const tb=table(),pos=tb.findIndex(t=>t.n===CLUB)+1||5;return clamp(36+(10-pos)*3+S.media/10,20,90)}
{const _x=xpGain;xpGain=function(p,k,v){return _x.call(this,p,k,v*BAL.xp*(14/((p.a[k]||10)+4)))}}
{const _w=weekTick;weekTick=function(){const r=_w.apply(this,arguments);
  S.fans=clamp(Math.round(S.fans+(balFanEq()-S.fans)*BAL.fanEq),0,100);S.moral=clamp(Math.round(S.moral+(60-S.moral)*BAL.morEq),0,100);return r}}
/* A club that starts higher up already owns a stadium that fits its league */
const BAL_STAD={3:{st_main:1},2:{st_main:1,st_back:1},1:{st_main:1,st_back:1,st_west:1,st_wall:1,stadlights:1}};
{const _f=foundClub;foundClub=function(){const r=_f.apply(this,arguments);try{const L=BAL_STAD[lvl()];if(L&&S.mode!=='built'){let ch=0;for(const k in L)if((S.up[k]||0)<L[k]){S.up[k]=L[k];ch=1}if(ch&&typeof buildDynamic==='function')buildDynamic()}}catch(e){}return r}}
