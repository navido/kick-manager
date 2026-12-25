/* ===== Languages. The game is written in English. Every text that reaches the page or a canvas is looked up here.
   lang/<code>.json maps English text to the translation. Syntax in the files:
     {0} {1}      placeholders, in the order they appear in the English text (values are translated too)
     {0#a|b}      a if value 0 is 1, else b (singular and plural)
     {0?a|b}      a if value 0 is not empty, else b
     [a|b]        a for the men's team, b for the women's team
   To add a language: add lang/<code>.json and one line in KML.list. ===== */
window.KML=(()=>{
const DICT=/*DICT*/{};
const F=(b)=>`<svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">${b}</svg>`;
const list=[
  {id:'en',name:'English',loc:'en-GB',say:'en-GB',flag:F('<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="4" d="M0 0l30 20M30 0L0 20"/><path stroke="#C8102E" stroke-width="1.6" d="M0 0l30 20M30 0L0 20"/><path stroke="#fff" stroke-width="6.6" d="M15 0v20M0 10h30"/><path stroke="#C8102E" stroke-width="4" d="M15 0v20M0 10h30"/>')},
  {id:'de',name:'Deutsch',loc:'de-DE',say:'de-DE',flag:F('<path d="M0 0h30v6.7H0z"/><path fill="#D00" d="M0 6.67h30v6.67H0z"/><path fill="#FFCE00" d="M0 13.33h30V20H0z"/>')}];
/* 1st, 2nd, 3rd */
const ORD={de:n=>n+'.'};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
/* saved choice first, then the languages of the browser or system in order, else English */
const detect=()=>{const has=c=>list.find(l=>l.id===c),s=get('km-lang');if(has(s))return s;
  for(const n of navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en']){const c=String(n).toLowerCase().split('-')[0];if(has(c))return c}return 'en'};
const K={list,id:'en',loc:'en-GB',fem:()=>false};
let exact=null,upper=null,pats=[],cache=new Map(),femWas=false;const NAME=/\{(\d+)\}/g,esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function load(id){const L=list.find(l=>l.id===id)||list[0];K.id=L.id;K.loc=L.loc;K.say=L.say;document.documentElement.lang=L.id;cache=new Map();pats=[];exact=null;const D=DICT[L.id];if(!D)return;exact=new Map();
  for(const k in D){if(!/\{\d+\}/.test(k)){exact.set(k,D[k]);continue}
    const lit=k.split(NAME).filter((_,i)=>i%2===0);pats.push({n:lit.join('').length,key:lit.reduce((a,b)=>b.length>a.length?b:a,''),re:new RegExp('^'+lit.map(esc).join('([\\s\\S]*?)')+'$'),out:D[k]})}
  pats.sort((a,b)=>b.n-a.n);upper=new Map([...exact].map(([k,v])=>[k.toUpperCase(),v]))}
const fill=(o,c,d)=>o.replace(/\[([^\]|]*)\|([^\]]*)\]/g,(_,m,f)=>femWas?f:m).replace(/\{(\d+)([#?])([^|}]*)\|([^}]*)\}/g,(_,i,q,a,b)=>(q==='#'?c[i].trim()==='1':c[i]!=='')?a:b).replace(NAME,(_,i)=>one(c[i]||'',d+1));
/* text with its outer spaces kept */
function one(t,d){const s=t.trim();if(!s||!/[A-Za-z]/.test(s))return t;const r=core(s.replace(/[ \n\t]+/g,' '),d);return r===null?t:t.slice(0,t.indexOf(s))+r+t.slice(t.indexOf(s)+s.length)}
function core(s,d){const e=exact.get(s);if(e!==undefined)return fill(e,[],d);let m;
  if(m=/^(\d+)(st|nd|rd|th)$/.exec(s))return (ORD[K.id]||(n=>n))(m[1]);
  if(s.length>3&&s===s.toUpperCase()&&(m=upper.get(s))!==undefined)return fill(m,[],d).toUpperCase();
  /* a number, a mark or an opening quote in front of a known text */
  if(m=/^([+−-]?£?[\d.,]+ |[●▲▼★✓] ?)(.+)$/.exec(s)){const r=exact.get(m[2]);if(r!==undefined)return m[1]+fill(r,[],d)}
  if(m=/^“(.+)[“”]$/.exec(s)){const r=d<5&&exact.get(m[1]);if(r)return '„'+fill(r,[],d)+'“'}if(d>5||s.length<3)return null;
  for(const p of pats){if(s.length<p.n||!s.includes(p.key))continue;m=p.re.exec(s);if(m)return fill(p.out,m.slice(1),d)}
  /* joined texts: translate the parts */
  for(const [a,j] of [[s.split(' · '),' · '],[s.replace(/([.!?”]) (?=\S)/g,'$1\n').split('\n'),' '],[s.split(', '),', ']]){if(a.length<2)continue;let hit=false;const b=a.map(x=>{const r=core(x.trim(),d+1);if(r===null)return x;hit=true;return r});if(hit)return b.join(j)}
  return null}
const tx=K.tx=t=>{if(!exact||!t)return t;const f=!!K.fem();if(f!==femWas){femWas=f;cache.clear()}let r=cache.get(t);if(r===undefined){r=one(t,0);if(r===t&&window.KML_MISS&&/[A-Za-z]{3}/.test(t))window.KML_MISS.add(t.trim());if(cache.size>6000)cache.clear();cache.set(t,r)}return r};
/* page: translate nodes as they appear, before the browser paints them */
const src=new WeakMap(),SKIP=/^(SCRIPT|STYLE|TEXTAREA|CANVAS)$/,ATT=['aria-label','title','placeholder','data-t'];
function node(n){const v=n.nodeValue,o=src.get(n);if(o&&o.out===v)return;const r=tx(v);if(r!==v){src.set(n,{in:v,out:r});n.nodeValue=r}else if(o)src.delete(n)}
function attr(e,a){const v=e.getAttribute(a);if(v===null||a==='data-t'&&e.id!=='mfx')return;const m=src.get(e)||{};if(m[a]&&m[a].out===v)return;const r=tx(v);if(r!==v){m[a]={in:v,out:r};src.set(e,m);e.setAttribute(a,r)}}
function walk(n){if(n.nodeType===3)return node(n);if(n.nodeType!==1||SKIP.test(n.tagName)||n.hasAttribute('data-raw'))return;for(const a of ATT)if(n.hasAttribute(a))attr(n,a);for(let c=n.firstChild;c;c=c.nextSibling)walk(c)}
const raw=n=>{const p=n.nodeType===1?n:n.parentElement;return !p||SKIP.test(p.tagName)||!!p.closest('[data-raw]')};
load(detect());
if(exact)new MutationObserver(L=>{for(const m of L){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.isConnected&&!raw(n))walk(n)});else if(raw(m.target))continue;else if(m.type==='characterData')node(m.target);else attr(m.target,m.attributeName)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT});
/* signs in the 3D world. A longer word is squeezed into the room the English one had */
if(exact){const P=CanvasRenderingContext2D.prototype,mt=P.measureText;P.measureText=function(t){return mt.call(this,typeof t==='string'?tx(t):t)};
  for(const k of ['fillText','strokeText']){const f=P[k];P[k]=function(t,x,y,w){if(typeof t==='string'){const r=tx(t);if(r!==t){const room=mt.call(this,t).width*1.15;w=w===undefined?Math.max(room,this.measureText(t).width>room&&t.length>4?room:0):w;t=r}}return w===undefined?f.call(this,t,x,y):f.call(this,t,x,y,w)}}}
/* a new language needs new signs and numbers everywhere, so the page starts again. how: 'intro' shows the start screen, 'game' goes straight back */
K.set=(id,how)=>{if(id===K.id&&get('km-lang'))return false;try{localStorage.setItem('km-lang',id)}catch(e){return false}if(id===K.id)return false;try{sessionStorage.setItem('km-intro',how||'intro')}catch(e){}location.reload();return true};
K.picker=attr=>list.map(l=>`<button type="button" class="kfl" ${attr}="${l.id}" lang="${l.id}" aria-pressed="${l.id===K.id}" data-raw>${l.flag}<span>${l.name}</span></button>`).join('');
return K})();
