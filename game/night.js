/* GENERATED from src/night.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Night 7.7: an interface for the dark.

   The interface was made light for a bright winter map (ui.css: dark chrome over a white map is a hole in the screen),
   and over a battle at night the same is true the other way about. In the night reconnaissance at 1440 by 900 the panels
   averaged 0.83 in luminance over a scene of 0.013: sixty times brighter than the battle under them, so every glance at
   a panel took the eye's dark adaptation with it and the men in the dark were harder to find afterwards.

   Three settings, kept in this browser: DAY, NIGHT, and AUTO (the default), which follows the battle on the screen by
   its own light (flares.js ambientLight: the day is 1, dusk .65, night .28). Below NIGHT_BELOW the interface goes dark.

   How it goes dark. The design system's tokens have night values of their own (clear.css). But the game's two hundred
   files each brought their own colours, and most of them are written out (#f6f8f1, rgba(247,249,248,.94)) rather than
   taken from the tokens; writing all of them again would be a second copy of every file's look to keep in step with
   the first. So the night pass reads every stylesheet as the browser parsed it and writes a night twin of each rule
   that sets a colour. Each colour is moved in lightness by what it is for: a ground goes dark, ink goes light, a line
   goes to a dark grey, a shadow stays a shadow. Its hue and most of its chroma are kept, in a perceptual space (OKLab),
   so a warning stays the warning's colour and a friendly blue stays blue. A colour already right for the night (a dark
   backdrop, white letters on a coloured button) is left alone. The twins all sit under html.cv-night, so the switch is
   one class, and a stylesheet added later (a screen built when it is first opened) gets its twin when it arrives.

   Presentation only: the battle's canvases are not touched, and nothing here is read by the simulation. */
(function(root){
'use strict';

const NIGHT_BELOW=.7;
/* sRGB to OKLab and back (Björn Ottosson's matrices). */
const lin=(v     )=>(v/=255)<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
const gam=(v     )=>{v=v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055;return Math.round(Math.max(0,Math.min(1,v))*255);};
function lab(r     ,g     ,b     ){
 r=lin(r);g=lin(g);b=lin(b);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),
  s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
function rgb(L     ,a     ,b     ){
 const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return[gam(4.0767416621*l-3.3077115913*m+.2309699292*s),gam(-1.2684380046*l+2.6097574011*m-.3413193965*s),gam(-.0041960863*l-.7034186147*m+1.707614701*s)];
}
/* What a colour is for, by the property that sets it, and where each kind goes at night: [lightness, share of chroma],
   from its lightness L and chroma C. A shadow that is a colour (the red bar inside a section card in trouble) is a mark,
   not a shadow, and keeps its colour; only a pale glow is put out. */
const MOVE     ={
 ground:(L     )=>L>.5?[.17+(1-L)*.36,.8]:[L*.85,.9],
 ink:(L     )=>L<.62?[.9-L*.45,.9]:[Math.min(L,.92),1],
 line:(L     )=>L>.5?[.26+(1-L)*.32,.7]:[L,1],
 shade:(L     ,C     )=>L>.55&&C<.06?[.1,.5]:[L,1]
};
function roleOf(p     ){
 if(p==='color'||p==='caret-color'||p==='-webkit-text-fill-color'||p==='fill'||p==='stroke'||p==='text-decoration-color')return'ink';
 if(p==='background-color'||p==='background-image')return'ground';
 if(/^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?-color$/.test(p)||p==='outline-color'||p==='column-rule-color')return'line';
 if(p==='box-shadow'||p==='text-shadow')return'shade';
 return null;
}
const NAMED     ={white:[255,255,255],black:[0,0,0]};
const COLOUR=/#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\)|\b(?:white|black)\b/g;
function parse(c     ){
 c=c.toLowerCase();
 if(NAMED[c])return[...NAMED[c],1];
 if(c[0]==='#'){
  let h=c.slice(1);if(h.length===3||h.length===4)h=[...h].map(x=>x+x).join('');
  if(h.length!==6&&h.length!==8)return null;
  const n=(i     )=>parseInt(h.slice(i,i+2),16);return[n(0),n(2),n(4),h.length===8?n(6)/255:1];
 }
 const v=(c.match(/[\d.]+%?/g)||[]).map((x     )=>x.endsWith('%')?parseFloat(x)/100:+x);
 if(c.startsWith('rgb')&&v.length>=3)return[v[0],v[1],v[2],v.length>3?v[3]:1];
 if(c.startsWith('hsl')&&v.length>=3){
  const h=v[0]/360,s=v[1],l=v[2],k=(n     )=>(n+h*12)%12,a=s*Math.min(l,1-l),f=(n     )=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));
  return[f(0)*255,f(8)*255,f(4)*255,v.length>3?v[3]:1];
 }
 return null;
}
function nightColour(c     ,role     ){
 const p=parse(c);if(!p)return c;
 const [L,a,b]=lab(p[0],p[1],p[2]),[L2,k]=MOVE[role](L,Math.hypot(a,b));
 if(L2===L&&k===1)return c;
 const [r,g,bl]=rgb(L2,a*k,b*k),al=Math.round(p[3]*1000)/1000;
 return al>=1?'rgb('+r+', '+g+', '+bl+')':'rgba('+r+', '+g+', '+bl+', '+al+')';
}
/* A declaration's value at night, or null when it has nothing to move. */
function recolour(value     ,role     ){
 if(!value||!MOVE[role]||/var\(|url\(/.test(value))return null;
 let moved=false;
 const out=value.replace(COLOUR,(c     )=>{const n=nightColour(c,role);if(n!==c)moved=true;return n;});
 return moved&&out!==value?out:null;
}
/* The rule's selector, under html.cv-night: :root and html become the night's own element, the rest go under it. */
function split(sel     ){
 const out=[];let depth=0,s='';
 for(const ch of sel){
  if(ch==='('||ch==='[')depth++;else if(ch===')'||ch===']')depth--;
  if(ch===','&&!depth){out.push(s.trim());s='';}else s+=ch;
 }
 if(s.trim())out.push(s.trim());return out;
}
function twinSelector(sel     ){
 return split(sel).map(s=>/^:root(?![\w-])/.test(s)?'html.cv-night'+s.slice(5):/^html(?![\w-])/.test(s)?'html.cv-night'+s.slice(4):'html.cv-night '+s).join(',');
}
function dark(ambient     ){return typeof ambient==='number'&&ambient<NIGHT_BELOW;}
root.CinderNight={NIGHT_BELOW,recolour,twinSelector,dark,lab};
if(typeof document==='undefined')return;

/* ---- the pass -------------------------------------------------------------------------------------------------------- */

function twins(rules     ){
 let out='';
 for(const r of rules){
  if(r.selectorText!==undefined&&r.style){
   /* A rule that speaks for the night already (clear.css) is the night's own. */
   if(/cv-night/.test(r.selectorText))continue;
   let decl='';
   const st=r.style;
   for(let i=0;i<st.length;i++){
    const p=st[i];if(p.startsWith('--'))continue;
    const role=roleOf(p);if(!role)continue;
    const v=recolour(st.getPropertyValue(p),role);
    if(v)decl+=p+':'+v+(st.getPropertyPriority(p)?' !important':'')+';';
   }
   if(decl)out+=twinSelector(r.selectorText)+'{'+decl+'}\n';
  }else if(r instanceof CSSMediaRule||r instanceof CSSSupportsRule){
   const inner=twins(r.cssRules);
   if(inner)out+=(r instanceof CSSMediaRule?'@media ':'@supports ')+r.conditionText+'{\n'+inner+'}\n';
  }
 }
 return out;
}
const done=new WeakSet();
const out=document.createElement('style');out.id='cvNightPass';
let text='',passing=false;
function pass(){
 if(!passing)return;
 let grew=false;
 for(const sh of document.styleSheets){
  if(done.has(sh)||sh.ownerNode===out)continue;
  if(sh.href&&/\/clear\.css(\?|$)/.test(sh.href)){done.add(sh);continue;}
  let rules;try{rules=sh.cssRules;}catch(e){continue;}   // not loaded yet: the next pass
  done.add(sh);
  const t=twins(rules);if(t){text+=t;grew=true;}
 }
 if(grew)out.textContent=text;
 if(!out.isConnected||out.nextElementSibling)document.head.append(out);
}
/* Run only once the night is first wanted: a player who never sees it pays nothing. After that, what arrives later. */
function begin(){
 if(passing)return;passing=true;pass();
 const watch=new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeName==='STYLE'||n.nodeName==='LINK'){setTimeout(pass,0);return;}});
 watch.observe(document.head,{childList:true});watch.observe(document.body,{childList:true});
 addEventListener('load',(e     )=>{if(e.target&&e.target.nodeName==='LINK')pass();},true);
}

/* ---- the setting ----------------------------------------------------------------------------------------------------- */

const KEY='cinderline.theme';
const SAY     ={auto:'AUTO',night:'NIGHT',day:'DAY'},GLYPH     ={auto:'◐',night:'☾',day:'☀'};
let pref=(()=>{try{const v=localStorage.getItem(KEY);return v==='day'||v==='night'?v:'auto';}catch(e){return'auto';}})();
function ambient(){try{const s=root.sim;return s&&typeof s.ambientLight==='function'?s.ambientLight():1;}catch(e){return 1;}}
function wanted(){return pref==='night'||(pref==='auto'&&dark(ambient()));}
const button=document.createElement('button');button.type='button';button.id='cvTheme';
function apply(){
 const on=wanted();
 if(on)begin();
 document.documentElement.classList.toggle('cv-night',on);
 if(button.dataset.pref!==pref){button.dataset.pref=pref;button.innerHTML=GLYPH[pref]+'<span class="cv-word"> '+SAY[pref]+'</span>';}
 button.classList.toggle('on',pref!=='auto');
 button.title=pref==='auto'?'The interface follows the battle\'s light: dark at dusk and at night (now '+(on?'night':'day')+'). Click for NIGHT.':
  pref==='night'?'The interface is dark whatever the light. Click for DAY.':'The interface is light whatever the light. Click for AUTO.';
}
button.onclick=()=>{pref=pref==='auto'?'night':pref==='night'?'day':'auto';try{localStorage.setItem(KEY,pref);}catch(e){}apply();};
const globals=document.querySelector('#uiTop .ui-globals');if(globals)globals.prepend(button);
apply();
setInterval(apply,1000);
Object.assign(root.CinderNight,{apply,set(v     ){if(SAY[v]){pref=v;try{localStorage.setItem(KEY,v);}catch(e){}apply();}},get:()=>pref,on:wanted});
})(typeof globalThis!=='undefined'?globalThis:this);
