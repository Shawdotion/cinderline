/* GENERATED from src/colours-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Colours 4.4 — the armies of the Vir, in the interface.

   An army was a colour in the corner of a panel and a word on a button: BLUE, RED. It is now itself wherever you
   look at it:

     YOUR ARMY        the army you fight as, chosen once (the Play screen asks) and kept: it is the side every
                      quick start, every new campaign and every new war puts you on until you choose another, and
                      its flag is in the top bar beside the flag of whoever you are fighting.
     THE ARMY BOOK    each army's own pages — who they are and where they came from, how they fight and what to
                      expect, what they are called, their rule for a man with his hands up; their men, named as
                      their people name men, with their faces; their kit; their dress, its pattern and its tape;
                      their ranks and how they are worn; their flag, motto, units and callsigns — and THE VIR, the
                      river they all fight on, as a map and three hundred years of what happened along it.
     OPPOSING FORCES  before a battle, the two armies side by side: who you are, who they are, and what to expect
                      of them.
     LABELS           everything that said BLUE or RED says the army's name (sideLabel), but for exercises, where
                      Blue Force and Red Force is what the umpires call them.

   The map's own colours stay what military maps use — friendly blue, hostile red — because that is a convention
   for reading a map, not a description of an army. Everything is drawn here from colours.js's armies: the flags
   as SVG, the patterns on a canvas by the same rule the renderer's shader uses, so the swatch in the book is the
   cloth on the man. Read-only on the battle. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const SIM=()=>window.CinderSim&&CinderSim.Simulation;
const ARMIES=()=>(SIM()&&SIM().armies)||{};
const FACTIONS=()=>(SIM()&&SIM().factions)||{};
const ORDER=()=>(SIM()&&SIM().armyOrder)||['coalition','federation','legion','militia','baseline'];
const live=()=>window.sim||null;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const esc=(t     )=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])       );
const html=(tag     ,cls     ,inner     )=>{const n=el(tag,cls);n.innerHTML=inner;return n;};

/* ---- your army ------------------------------------------------------------------------------------------- */
const PREF='cinderline.army',OPFOR='cinderline.opfor';
function mine(){try{const k=localStorage.getItem(PREF);if(k&&ARMIES()[k])return k;}catch(e){}return'coalition';}
function chosen(){try{return !!localStorage.getItem(PREF);}catch(e){return false;}}
function rival(k     ){return k==='federation'?'coalition':'federation';}
function setMine(k     ){
 if(!ARMIES()[k])return;
 try{localStorage.setItem(PREF,k);}catch(e){}
 const b     =document.querySelector('#factionBlue'),r     =document.querySelector('#factionRed');
 if(b){b.value=k;b.dispatchEvent(new Event('change',{bubbles:true}));}
 if(r&&r.value===k){r.value=rival(k);r.dispatchEvent(new Event('change',{bubbles:true}));}
 refreshTop(true);
 for(const f of listeners)try{f(k);}catch(e){}
}
const listeners       =[];

/* ---- painters ------------------------------------------------------------------------------------------- */
function starPath(cx     ,cy     ,r     ){
 let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;d+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(2)+' '+(cy+Math.sin(a)*rr).toFixed(2);}
 return d+'Z';
}
function wheelSVG(cx     ,cy     ,r     ,c     ,bg     ){
 let s='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+(r*.24).toFixed(2)+'"/>';
 for(let i=0;i<6;i++){const a=i*Math.PI/3;s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(a)*r).toFixed(2)+'" y2="'+(cy+Math.sin(a)*r).toFixed(2)+'" stroke="'+c+'" stroke-width="'+(r*.13).toFixed(2)+'"/>';}
 s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.24).toFixed(2)+'" fill="'+c+'"/>';
 for(let i=0;i<12;i++){const a=i*Math.PI/6+Math.PI/12;s+='<circle cx="'+(cx+Math.cos(a)*r*1.12).toFixed(2)+'" cy="'+(cy+Math.sin(a)*r*1.12).toFixed(2)+'" r="'+(r*.07).toFixed(2)+'" fill="'+c+'"/>';}
 return s;
}
function flagBody(G     ){
 switch(G.kind){
  case'compact':return'<rect width="60" height="40" fill="'+G.field+'"/><rect y="27" width="60" height="13" fill="'+G.sand+'"/>'+
   '<path d="M0 27.6 Q7.5 24.2 15 27.6 T30 27.6 T45 27.6 T60 27.6" fill="none" stroke="'+G.white+'" stroke-width="2"/>'+
   '<circle cx="21" cy="13.5" r="7.4" fill="none" stroke="'+G.white+'" stroke-width="2.6"/>';
  case'zarechye':return'<rect width="60" height="40" fill="'+G.field+'"/>'+
   '<path d="M11.5 -1 Q15.5 4 11.5 9 T11.5 19 T11.5 29 T11.5 41" fill="none" stroke="'+G.river+'" stroke-width="6.5"/>'+
   '<path d="'+starPath(38,20,9.5)+'" fill="'+G.star+'" stroke="'+G.rim+'" stroke-width="1.3" stroke-linejoin="round"/>';
  case'fifth':{
   let s='<rect width="60" height="40" fill="'+G.field+'"/><path d="M0 40 L6 27 L12 40 L18 25 L24 40 L30 26 L36 40 L42 27 L48 40 Z" fill="'+G.peaks+'"/>';
   for(const [x,y] of [[6,27],[18,25],[30,26],[42,27]])s+='<path d="M'+(x-1.9)+' '+(y+4)+' L'+x+' '+y+' L'+(x+1.9)+' '+(y+4)+' Z" fill="'+G.snow+'"/>';
   return s+'<path d="M48 40 L54 27 L60 40" fill="none" stroke="'+G.peaks+'" stroke-width="1.7" stroke-dasharray="2.2 1.6"/>';
  }
  case'meridian':return'<rect width="60" height="40" fill="'+G.field+'"/><path d="M22 10H15V30H22 M38 10H45V30H38 M30 5V35" fill="none" stroke="'+G.mark+'" stroke-width="2.8"/><path d="M25 20H35" stroke="'+G.brass+'" stroke-width="2"/>';
  case'whistle':return'<rect width="60" height="40" fill="'+G.field+'"/><rect y="35" width="60" height="5" fill="'+G.band+'"/>'+wheelSVG(30,17.5,9.6,G.wheel,G.field);
  default:return'<rect width="60" height="40" fill="'+(G.field||'#8a918c')+'"/><rect x="21" y="11" width="18" height="18" fill="none" stroke="'+(G.mark||'#fff')+'" stroke-width="3"/>';
 }
}
/* An army's flag, w by h. */
function flagSVG(key     ,w     ,h     ,cls      ){
 const A=ARMIES()[key];const G=A?A.flag:{kind:'square',field:'#8a918c',mark:'#f4f4f0'};
 w=w||60;h=h||Math.round(w*2/3);
 return'<svg class="'+(cls||'vir-flag')+'" viewBox="0 0 60 40" width="'+w+'" height="'+h+'" preserveAspectRatio="none" aria-hidden="true">'+flagBody(G)+
  '<rect x=".5" y=".5" width="59" height="39" fill="none" stroke="#00000026"/></svg>';
}
/* A round badge: the flag's device on the army's field. */
function emblemSVG(key     ,size     ){
 const A=ARMIES()[key];const G=A?A.flag:{kind:'square',field:'#8a918c',mark:'#fff'};size=size||28;
 let dev='';
 switch(G.kind){
  case'compact':dev='<circle cx="16" cy="13" r="6.2" fill="none" stroke="'+G.white+'" stroke-width="2.3"/><path d="M5 22 Q8.7 19.4 12.4 22 T19.8 22 T27.2 22" fill="none" stroke="'+G.sand+'" stroke-width="2.2"/>';break;
  case'zarechye':dev='<path d="M8.5 4 Q11 9 8.5 14 T8.5 24 T8.5 30" fill="none" stroke="'+G.river+'" stroke-width="3.6"/><path d="'+starPath(19.5,16,7.2)+'" fill="'+G.star+'" stroke="'+G.rim+'" stroke-width="1"/>';break;
  case'fifth':dev='<path d="M4 23 L8 15.5 L12 23 L16 12 L20 23 L24 15.5 L27 21" fill="'+G.peaks+'"/><path d="M24 15.5 L28 23" fill="none" stroke="'+G.peaks+'" stroke-width="1.2" stroke-dasharray="1.6 1.2"/><path d="M14.4 15 L16 12 L17.6 15 Z" fill="'+G.snow+'"/>';break;
  case'meridian':dev='<path d="M12 9H7V23H12 M20 9H25V23H20 M16 5V27" fill="none" stroke="'+G.mark+'" stroke-width="1.8"/><path d="M12 16H20" stroke="'+G.brass+'" stroke-width="1.6"/>';break;
  case'whistle':dev=wheelSVG(16,16,7.6,G.wheel,G.field);break;
  default:dev='<rect x="10" y="10" width="12" height="12" fill="none" stroke="'+(G.mark||'#fff')+'" stroke-width="2.4"/>';
 }
 return'<svg class="vir-emblem" viewBox="0 0 32 32" width="'+size+'" height="'+size+'" aria-hidden="true"><circle cx="16" cy="16" r="15.2" fill="'+G.field+'" stroke="#00000030"/>'+dev+'</svg>';
}
/* How a rank is worn: chevrons and pips, shoulder-board stripes and stars, bars, or — in the Whistle — nothing but
   the hazard tape on his arm. */
function insigniaSVG(key     ,rank     ,size     ){
 const A=ARMIES()[key]||ARMIES().coalition;size=size||24;
 const R=A&&A.ranks&&A.ranks[rank],ins=R?R.ins:{kind:'none'},n=ins.n||0;
 const tab=A.theme.ink,gold='#d2b25c';
 let s='';
 switch(ins.kind){
  case'chevron':s='<rect x="2" y="1" width="20" height="22" rx="3" fill="'+tab+'"/>';for(let i=0;i<n;i++)s+='<path d="M5 '+(5+i*4.6)+' L12 '+(9.6+i*4.6)+' L19 '+(5+i*4.6)+'" fill="none" stroke="'+gold+'" stroke-width="2.3" stroke-linejoin="round"/>';break;
  case'pip':s='<rect x="2" y="1" width="20" height="22" rx="3" fill="'+tab+'"/>';for(let i=0;i<n;i++){const y=5.2+i*(n>2?6.4:8);s+='<path d="'+starPath(12,y+1.8,3.1)+'" fill="'+gold+'"/>';}break;
  case'board':s='<rect x="6" y="1" width="12" height="22" rx="2" fill="'+A.camo.colours[1]+'" stroke="#0000004a" stroke-width=".7"/>';for(let i=0;i<n;i++)s+='<rect x="6.4" y="'+(15-i*3.2)+'" width="11.2" height="1.8" fill="'+gold+'"/>';s+='<circle cx="12" cy="3.6" r="1.1" fill="'+gold+'"/>';break;
  case'stars':s='<rect x="6" y="1" width="12" height="22" rx="2" fill="'+A.camo.colours[1]+'" stroke="#0000004a" stroke-width=".7"/><rect x="11.4" y="1.6" width="1.2" height="20.8" fill="'+gold+'"/>';
   {const at=n===2?[[9,14],[15,14]]:[[9,15.5],[15,15.5],[12,11],[12,6.5]];for(const [x,y] of at.slice(0,n))s+='<path d="'+starPath(x,y,1.9)+'" fill="'+gold+'"/>';}
   s+='<circle cx="12" cy="3.6" r="1.1" fill="'+gold+'"/>';break;
  case'bar':s='<rect x="2" y="1" width="20" height="22" rx="3" fill="'+tab+'"/>';for(let i=0;i<n;i++)s+='<rect x="5" y="'+(8+i*5)+'" width="14" height="2.8" rx=".6" fill="'+(A.tape?A.tape.colour:gold)+'"/>';break;
  case'vbar':s='<rect x="2" y="1" width="20" height="22" rx="3" fill="'+tab+'"/>';for(let i=0;i<n;i++)s+='<rect x="'+(n===1?10.6:7.6+i*6)+'" y="5" width="2.8" height="14" rx=".6" fill="'+(A.tape?A.tape.colour:gold)+'"/>';break;
  default:
   if(A.key==='militia'){for(let i=0;i<6;i++)s+='<rect x="'+(3+i*3)+'" y="8" width="3" height="8" fill="'+(i%2?'#1f201d':'#d9a72b')+'" transform="skewX(-14)"/>';}
   else s='<rect x="2" y="1" width="20" height="22" rx="3" fill="'+tab+'" opacity=".45"/>';
 }
 return'<svg class="vir-ins" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" aria-hidden="true">'+s+'</svg>';
}
/* The pattern, on a canvas, by the shader's rule (gl-core.js CAMO_GLSL): the same noise, the same thresholds, the
   same four colours — so the swatch is the cloth. `metres` is how much cloth the tile shows. */
const TILES     ={};
function hexRGB(h     ){const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
const fract=(x     )=>x-Math.floor(x);
const h2=(x     ,y     )=>fract(Math.sin(x*127.1+y*311.7)*43758.5453);
function vn(x     ,y     ){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return(a+(b-a)*fx)+((c+(d-c)*fx)-(a+(b-a)*fx))*fy;}
function camoTile(key     ,px     ,metres     ){
 px=px||120;metres=metres||.8;
 const id=key+':'+px+':'+metres;if(TILES[id])return TILES[id];
 const C=(ARMIES()[key]||{}).camo;const cv=document.createElement('canvas');cv.width=cv.height=px;
 const ctx     =cv.getContext('2d');
 if(!C){ctx.fillStyle='#5f6650';ctx.fillRect(0,0,px,px);return TILES[id]=cv;}
 const cols=C.colours.map(hexRGB),img=ctx.createImageData(px,px),kind=C.kind,sc=C.scale||.1;
 for(let y=0;y<px;y++)for(let x=0;x<px;x++){
  const qx=x/px*metres/sc+.37*17.3,qy=y/px*metres/sc+.37*5.1;
  let a=.5,b=.5;
  if(kind==='plain'){a=.45+vn(qx*3,qy*3)*.1;b=0;}
  else if(kind==='pixel'){const cx=Math.floor(qx),cy=Math.floor(qy);a=h2(cx,cy)*.55+h2(Math.floor(qx*.5)+7.3,Math.floor(qy*.5)+7.3)*.45;b=h2(cx+3.1,cy+3.1)*.5+h2(Math.floor(qx*.33)+1.9,Math.floor(qy*.33)+1.9)*.5;}
  else if(kind==='streak'){const sx=qx*.35,sy=qy*1.7;a=vn(sx,sy)*.7+vn(sx*2.3+1.7,sy*2.3+1.7)*.3;b=vn(sx*1.6+9.2,sy*1.6+9.2);}
  else{a=vn(qx,qy)*.65+vn(qx*2.1+3.7,qy*2.1+3.7)*.35;b=vn(qx*1.3+11.1,qy*1.3+11.1)*.6+vn(qx*2.7+5.3,qy*2.7+5.3)*.4;}
  let c=cols[0];
  if(cols.length>1){if(a>.6)c=cols[1];if(b>.67)c=cols[2]||c;if(a<.3)c=cols[3]||c;}
  const i=(y*px+x)*4;img.data[i]=c[0];img.data[i+1]=c[1];img.data[i+2]=c[2];img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);
 return TILES[id]=cv;
}
/* A flag as an image, for canvases (the minimap, the portraits). Loads on first use. */
const FLAGIMG     ={};
function flagImage(key     ){
 if(FLAGIMG[key])return FLAGIMG[key];
 const img=new Image();
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" width="60" height="40" preserveAspectRatio="none">'+flagBody((ARMIES()[key]||{}).flag||{kind:'square'})+'</svg>');
 return FLAGIMG[key]=img;
}

/* ---- sides, in words -------------------------------------------------------------------------------------- */
window.sideLabel=function(team     ){
 const s=live();
 if(s&&(s.exercise||s.drill))return team?'RED':'BLUE';
 return s&&s.sideName?s.sideName(team,'short').toUpperCase():(team?'RED':'BLUE');
};
function chipHTML(key     ,label     ,size      ){
 const w=size||18;
 return'<span class="vir-chip">'+flagSVG(key,w,Math.round(w*2/3))+'<b>'+esc(label)+'</b></span>';
}
function sideChip(team     ){
 const s=live();if(!s||!s.factionKey)return chipHTML(team?'federation':'coalition',team?'RED':'BLUE');
 return chipHTML(s.factionKey(team),s.sideName(team,'short'));
}

/* ---- the styles ------------------------------------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent=`
.vir-chip{display:inline-flex;align-items:center;gap:5px;vertical-align:middle}
.vir-chip svg{border-radius:2px;flex:0 0 auto;box-shadow:0 0 0 1px #0000001a}
.vir-chip b{font-weight:600;letter-spacing:.06em}
#uiTop .vir-top{display:flex;align-items:center;gap:7px;margin-left:4px}
#uiTop .vir-top button{display:inline-flex;align-items:center;gap:6px;padding:3px 8px 3px 4px;border:1px solid transparent;border-radius:5px;background:none;cursor:pointer;
 font:600 9.5px/1 var(--ui-font);letter-spacing:.1em;color:var(--ui-ink-2)}
#uiTop .vir-top button:hover{border-color:var(--ui-line);background:#fff9}
#uiTop .vir-top i{font:italic 10px/1 Georgia,serif;color:var(--ui-ink-4)}
#uiTop .vir-top svg{border-radius:2px;box-shadow:0 0 0 1px #00000022}
body.ui-rail-collapsed #uiTop .vir-top b{display:none}

#ccBook{position:fixed;inset:0;z-index:2200;display:flex;align-items:center;justify-content:center;background:#1c262a70;backdrop-filter:blur(3px)}
#ccBook.hidden{display:none}
#ccBook .vir-shell{width:min(1200px,calc(100vw - 28px));height:min(800px,calc(100vh - 28px));display:grid;grid-template-columns:236px minmax(0,1fr);
 background:var(--a-paper,#f5f3ee);border-radius:10px;overflow:hidden;box-shadow:0 22px 70px #0005;font-family:var(--ui-font)}
#ccBook .vir-nav{background:#ece8de;border-right:1px solid #dad3c4;display:flex;flex-direction:column;gap:3px;padding:18px 10px 12px;overflow:auto}
#ccBook .vir-nav h4{font:600 9.5px/1.4 var(--ui-font);letter-spacing:.17em;color:#7c7567;margin:0 8px 12px}
#ccBook .vir-nav button.vir-n{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px;text-align:left;padding:8px 9px;border:1px solid transparent;border-radius:8px;
 background:none;cursor:pointer;color:#38372f}
#ccBook .vir-nav button.vir-n:hover{background:#f6f3eb}
#ccBook .vir-nav button.vir-n.on{background:#fffdf8;border-color:#dcd5c6;box-shadow:0 2px 10px #00000012}
#ccBook .vir-nav b{display:block;font:600 13px/1.2 Georgia,'Iowan Old Style','Palatino Linotype',serif}
#ccBook .vir-nav small{display:block;font-size:10px;line-height:1.3;color:#857e6f;margin-top:2px}
#ccBook .vir-nav .vir-sep{height:1px;background:#dad3c4;margin:8px 6px}
#ccBook .vir-nav .vir-close{margin-top:auto;padding:9px;border:1px solid #d3ccbd;border-radius:6px;background:#f7f4ec;cursor:pointer;font:600 9.5px/1 var(--ui-font);letter-spacing:.12em;color:#5d584c}
#ccBook .vir-badge{display:inline-block;font:600 8px/1 var(--ui-font);letter-spacing:.13em;padding:3px 5px 2px;border-radius:3px;margin:4px 4px 0 0;background:#d8d1c1;color:#4a463c}
#ccBook .vir-badge.mine{background:var(--a-accent,#3b5566);color:#fff}
#ccBook .vir-page{overflow:auto;background:var(--a-paper,#f5f3ee);position:relative}
#ccBook .vir-hero{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:22px;align-items:center;padding:26px 30px 20px;
 background:linear-gradient(170deg,var(--a-soft,#e6e2d8),var(--a-paper,#f5f3ee) 85%);border-bottom:1px solid #0000000f}
#ccBook .vir-hero .vir-bigflag{border-radius:3px;box-shadow:0 6px 18px #0000002a,0 0 0 1px #00000014}
#ccBook .vir-hero h1{margin:0;font:600 31px/1.08 Georgia,'Iowan Old Style','Palatino Linotype',serif;color:var(--a-ink,#2f3f45)}
#ccBook .vir-native{margin:6px 0 0;font:15px/1.4 Georgia,serif;color:var(--a-ink);opacity:.86}
#ccBook .vir-native i{font-size:13px;opacity:.8}
#ccBook .vir-motto{margin:9px 0 0;font:italic 15px/1.4 Georgia,serif;color:var(--a-ink)}
#ccBook .vir-motto small{font:400 11px/1.4 var(--ui-font);font-style:normal;color:#6f6a5e;margin-left:8px}
#ccBook .vir-official{margin:9px 0 0;font:600 9.5px/1.3 var(--ui-font);letter-spacing:.15em;color:#7a7466;text-transform:uppercase}
#ccBook .vir-actions{display:flex;flex-direction:column;gap:6px;min-width:170px}
#ccBook .vir-actions button{padding:9px 12px;border:1px solid #cfc8b8;border-radius:6px;background:#fffdf8;cursor:pointer;font:600 9.5px/1 var(--ui-font);letter-spacing:.11em;color:#45423a}
#ccBook .vir-actions button:hover{border-color:var(--a-accent)}
#ccBook .vir-actions button.vir-primary{background:var(--a-accent,#3b5566);border-color:var(--a-accent);color:#fff}
@media(max-width:1000px){#ccBook .vir-hero{grid-template-columns:100px minmax(0,1fr);padding:20px;gap:16px}#ccBook .vir-hero .vir-bigflag{width:100px;height:auto}#ccBook .vir-hero h1{font-size:27px}#ccBook .vir-actions{grid-column:1/-1;flex-direction:row;min-width:0}#ccBook .vir-actions button{flex:1}}
#ccBook .vir-actions button.vir-done{background:#fffdf8;color:var(--a-ink);border-color:var(--a-accent);cursor:default}
#ccBook .vir-tabs{display:flex;gap:2px;padding:0 26px;border-bottom:1px solid #0000001a;background:var(--a-paper);position:sticky;top:0;z-index:3}
#ccBook .vir-tabs button{padding:12px 13px 11px;border:0;border-bottom:2px solid transparent;background:none;cursor:pointer;font:600 9.5px/1 var(--ui-font);letter-spacing:.14em;color:#857e6f}
#ccBook .vir-tabs button:hover{color:var(--a-ink)}
#ccBook .vir-tabs button.on{color:var(--a-ink);border-bottom-color:var(--a-accent)}
#ccBook .vir-body{padding:22px 30px 40px;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:28px;align-items:start}
#ccBook .vir-body.one{grid-template-columns:minmax(0,1fr)}
#ccBook h3{font:600 9.5px/1.3 var(--ui-font);letter-spacing:.17em;color:#7c7567;margin:0 0 9px;text-transform:uppercase}
#ccBook .vir-prose p{font:13.5px/1.66 Georgia,'Iowan Old Style','Palatino Linotype',serif;color:#2e2c26;margin:0 0 13px}
#ccBook .vir-prose p:first-of-type::first-letter{font-size:2.6em;float:left;line-height:.9;margin:4px 6px 0 0;color:var(--a-accent)}
#ccBook .vir-card{background:#fffdf8;border:1px solid #e4ddcf;border-radius:9px;padding:15px 17px;margin-bottom:15px;box-shadow:0 1px 0 #ffffffb0 inset}
#ccBook .vir-card ul{margin:0;padding-left:17px;font:12.5px/1.55 Georgia,serif;color:#2e2c26}
#ccBook .vir-card li{margin:0 0 5px}
#ccBook li,#ccOpfor li{font:inherit;color:inherit;letter-spacing:normal;text-transform:none;opacity:1}
#ccBook .vir-card p{font:12.5px/1.6 Georgia,serif;color:#2e2c26;margin:0 0 8px}
#ccBook .vir-code{border-left:3px solid var(--a-accent);padding-left:13px}
#ccBook .vir-code b{display:block;font:600 15px/1.3 Georgia,serif;color:var(--a-ink);margin-bottom:5px}
#ccBook .vir-called{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:12px;margin:0}
#ccBook .vir-called dt{font:600 9px/1.6 var(--ui-font);letter-spacing:.12em;color:#857e6f;text-transform:uppercase;white-space:nowrap}
#ccBook .vir-called dd{margin:0;font:12.5px/1.5 Georgia,serif;color:#2e2c26}
#ccBook .vir-called dd b{font-style:italic}
#ccBook .vir-levers{display:grid;grid-template-columns:auto 1fr auto;gap:7px 10px;align-items:center;font-size:10.5px;color:#4d4a40}
#ccBook .vir-bar{position:relative;height:7px;background:#ece7db;border-radius:4px}
#ccBook .vir-bar i{position:absolute;top:0;bottom:0;background:var(--a-accent);border-radius:4px}
#ccBook .vir-bar::after{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:#00000040}
#ccBook .vir-levers em{font-style:normal;font-family:var(--ui-mono);font-size:10px;color:#6f6a5e}
#ccBook .vir-men{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:11px}
#ccBook .vir-man{background:#fffdf8;border:1px solid #e4ddcf;border-radius:8px;padding:10px;display:grid;grid-template-columns:64px 1fr;gap:9px;align-items:start}
#ccBook .vir-man canvas{width:64px;height:78px;border-radius:5px;background:#3a433e}
#ccBook .vir-man b{display:block;font:600 12.5px/1.25 Georgia,serif;color:#2c2a24}
#ccBook .vir-man .vir-rank{display:flex;align-items:center;gap:5px;font:600 8.5px/1.2 var(--ui-font);letter-spacing:.1em;color:#7a7466;text-transform:uppercase;margin-bottom:4px}
#ccBook .vir-man small{display:block;font-size:10px;line-height:1.4;color:#6b665a;margin-top:4px}
#ccBook .vir-kit{width:100%;border-collapse:collapse;font-size:11.5px}
#ccBook .vir-kit td{padding:6px 4px;border-bottom:1px dotted #d9d2c3;vertical-align:top;color:#2e2c26}
#ccBook .vir-kit td:first-child{font:600 9px/1.6 var(--ui-font);letter-spacing:.12em;color:#857e6f;text-transform:uppercase;white-space:nowrap;width:1%}
#ccBook .vir-swatch{width:100%;height:150px;border-radius:7px;box-shadow:inset 0 0 0 1px #00000018;background-size:120px 120px}
#ccBook .vir-solids{display:flex;gap:5px;margin-top:8px}
#ccBook .vir-solids i{width:28px;height:20px;border-radius:3px;box-shadow:inset 0 0 0 1px #0000001a}
#ccBook .vir-ranks{display:grid;grid-template-columns:auto auto 1fr;gap:10px 14px;align-items:center}
#ccBook .vir-ranks b{font:600 14px/1.2 Georgia,serif;color:var(--a-ink)}
#ccBook .vir-ranks small{font:600 9px/1.2 var(--ui-font);letter-spacing:.1em;color:#857e6f;display:block;margin-top:2px}
#ccBook .vir-ranks p{margin:0;font:12px/1.5 Georgia,serif;color:#3a372f}
#ccBook .vir-units{margin:0;padding-left:17px;font:12.5px/1.65 Georgia,serif}
#ccBook .vir-map{width:100%;height:auto;border-radius:9px;box-shadow:0 0 0 1px #00000014;background:#efe9dc}
#ccBook .vir-map .vir-place{cursor:pointer}
#ccBook .vir-map .vir-place:hover text{text-decoration:underline}
#ccBook .vir-years{margin:0;padding:0;list-style:none;border-left:2px solid #d6cdb9}
#ccBook .vir-years li{position:relative;padding:0 0 13px 16px;font:12.5px/1.55 Georgia,serif;color:#2e2c26}
#ccBook .vir-years li::before{content:'';position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#efe9dc;border:2px solid #b9ab8c}
#ccBook .vir-years b{display:block;font:600 9.5px/1.4 var(--ui-font);letter-spacing:.14em;color:#7c7567;text-transform:uppercase}
#ccBook .vir-figure{display:block;margin:0 auto}

#ccOpfor{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:1800;width:min(760px,calc(100vw - 32px));font-family:var(--ui-font)}
#ccOpfor.hidden{display:none}
#ccOpfor .vir-of{background:#f8f6f0f7;border:1px solid #d9d2c3;border-radius:10px;box-shadow:0 14px 40px #00000030;overflow:hidden;backdrop-filter:blur(6px)}
#ccOpfor .vir-of-head{display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:1px solid #e3dccd;font:600 9.5px/1 var(--ui-font);letter-spacing:.17em;color:#7c7567}
#ccOpfor .vir-of-head span{flex:1}
#ccOpfor .vir-of-cols{display:grid;grid-template-columns:1fr auto 1fr}
#ccOpfor .vir-of-side{padding:14px 16px 12px}
#ccOpfor .vir-of-side h2{margin:8px 0 2px;font:600 19px/1.15 Georgia,serif}
#ccOpfor .vir-of-side .vir-of-what{font-size:10.5px;color:#6b665a;line-height:1.45}
#ccOpfor .vir-of-side ul{margin:8px 0 0;padding-left:15px;font:12px/1.5 Georgia,serif;color:#2e2c26}
#ccOpfor .vir-of-side .vir-of-code{margin-top:8px;font:italic 11.5px/1.45 Georgia,serif;color:#5d4a3a}
#ccOpfor .vir-of-vs{display:flex;align-items:center;font:italic 16px/1 Georgia,serif;color:#a49a85;padding:0 4px}
#ccOpfor .vir-of-draw{padding:9px 16px 10px;border-bottom:1px solid #e3dccd;background:#fbf9f4;font:12.5px/1.5 Georgia,serif;color:#2e2c26}
#ccOpfor .vir-of-draw b{display:block;margin-bottom:3px;font:600 9px/1.2 var(--ui-font);letter-spacing:.17em;color:#8a5a2c}
#ccOpfor .vir-of-side .vir-of-twist{margin-top:6px;font:600 10.5px/1.45 var(--ui-font);color:#8a5a2c}
#ccOpfor .vir-of-foot{display:flex;align-items:center;gap:12px;padding:9px 14px;border-top:1px solid #e3dccd;background:#f2eee5}
#ccOpfor .vir-of-foot label{font-size:10px;color:#6f6a5e;display:flex;align-items:center;gap:5px;flex:1}
#ccOpfor button{padding:8px 13px;border:1px solid #cfc8b8;border-radius:6px;background:#fffdf8;cursor:pointer;font:600 9.5px/1 var(--ui-font);letter-spacing:.11em;color:#45423a}
#ccOpfor button.vir-go{background:#3c5a4a;border-color:#3c5a4a;color:#fff}

.ph-army{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:2px 0 14px;padding:12px 14px;border:1px solid var(--ui-line,#c3cfc8);border-radius:9px;background:#fbfaf6}
.ph-army .ph-army-q{font:600 9.5px/1.3 var(--ui-font);letter-spacing:.15em;color:#7c7567;min-width:110px}
.ph-army button.ph-army-pick{display:flex;align-items:center;gap:8px;padding:6px 10px 6px 6px;border:1px solid #d9d2c3;border-radius:7px;background:#fff;cursor:pointer;
 font:600 12px/1.15 Georgia,serif;color:#38372f;text-align:left}
.ph-army button.ph-army-pick small{display:block;font:400 9.5px/1.2 var(--ui-font);color:#857e6f}
.ph-army button.ph-army-pick.on{border-color:#3c5a4a;box-shadow:0 0 0 2px #3c5a4a33}
.ph-army .ph-army-book{margin-left:auto;padding:7px 11px;border:1px solid #d9d2c3;border-radius:6px;background:#f6f3ec;cursor:pointer;font:600 9.5px/1 var(--ui-font);letter-spacing:.11em;color:#55503f}
`;
document.head.append(css);

/* ---- the top bar ------------------------------------------------------------------------------------------- */
let topKey='';
const top=document.createElement('div');top.className='vir-top';
function refreshTop(force     ){
 const bar=document.querySelector('#uiTop');if(!bar)return;
 if(!top.isConnected){const brand=bar.querySelector('.ui-brand');if(brand)brand.after(top);else bar.prepend(top);}
 const s=live();
 const us=s&&s.factionKey?s.factionKey(0):mine(),them=s&&s.factionKey?s.factionKey(1):rival(mine());
 const place=s&&s.place&&SIM()&&SIM().placeLayouts?(SIM().placeLayouts[s.place.key]||{}).label:null;
 const infected=!!(s&&s.outbreak),ride=!!(s&&s.ride);
 const key=us+'|'+them+'|'+(s&&s.isMirror?s.isMirror():'')+'|'+(place||'')+'|'+infected+'|'+ride;
 if(key===topKey&&!force)return;topKey=key;
 const A=ARMIES();
 top.replaceChildren();
 /* Among the infected (outbreak.js) there is no other army: our flag, against them. */
 if(infected){
  const b=html('button',null,flagSVG(us,21,14)+'<b>'+esc(s.sideName?s.sideName(0,'short').toUpperCase():(A[us]||{}).name)+'</b>');
  b.title=(A[us]?A[us].name:'')+' — your side in this battle. The army book.';b.onclick=()=>openBook(us);
  top.append(b,el('i',null,'against'),el('b','vir-top-them','THE INFECTED'));return;
 }
 /* (The ride 7.86) On a ride (ride.ts) there are no sides: the road. */
 if(ride){top.append(el('b',null,'THE RIDE · ON THE MOTORWAY'));return;}
 /* At the base, the depot or the Wing (places.js) there is nobody against: our flag over the place. */
 if(place){const b=html('button',null,flagSVG(us,21,14)+'<b>'+esc(place.toUpperCase())+'</b>');b.title=(A[us]?A[us].name:'')+'. The army book.';b.onclick=()=>openBook(us);top.append(b);return;}
 const b1=html('button',null,flagSVG(us,21,14)+'<b>'+esc(s&&s.sideName?s.sideName(0,'short').toUpperCase():(A[us]||{}).name)+'</b>');
 b1.title=(A[us]?A[us].name:'')+' — your side in this battle. The army book.';b1.onclick=()=>openBook(us);
 const b2=html('button',null,flagSVG(them,21,14)+'<b>'+esc(s&&s.sideName?s.sideName(1,'short').toUpperCase():(A[them]||{}).name)+'</b>');
 b2.title=(A[them]?A[them].name:'')+' — who you are fighting. The army book.';b2.onclick=()=>openBook(them);
 top.append(b1,el('i',null,'against'),b2);
}
setInterval(()=>refreshTop(false),1000);
addEventListener('load',()=>refreshTop(true));
setTimeout(()=>refreshTop(true),0);

/* ---- the book --------------------------------------------------------------------------------------------- */
const book=el('div','hidden');book.id='ccBook';document.body.append(book);
book.addEventListener('click',(e     )=>{if(e.target===book)closeBook();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!book.classList.contains('hidden')){e.preventDefault();closeBook();}},true);
let page={key:null,tab:'army'},wasPaused     =null;
const TABS=[['army','THE ARMY'],['men','THEIR MEN'],['kit','KIT'],['dress','DRESS'],['ranks','RANKS'],['colours','COLOURS']];
function openBook(key     ,tab      ){
 page={key:key||page.key||mine(),tab:tab||'army'};
 renderBook();
 if(book.classList.contains('hidden')&&typeof paused!=='undefined'){wasPaused=paused;paused=true;if(typeof sync==='function')sync();}
 book.classList.remove('hidden');
}
function closeBook(){
 if(book.classList.contains('hidden'))return;
 book.classList.add('hidden');
 if(wasPaused!==null&&typeof paused!=='undefined'){paused=wasPaused;wasPaused=null;if(typeof sync==='function')sync();}
}
function theme(key     ){
 const T=key==='vir'?{ink:'#33372f',accent:'#6f7b5c',soft:'#e8e3d6',paper:'#f5f2ea'}:(ARMIES()[key]||{}).theme||{};
 book.style.setProperty('--a-ink',T.ink||'#2f3f45');book.style.setProperty('--a-accent',T.accent||'#3b5566');
 book.style.setProperty('--a-soft',T.soft||'#e6e2d8');book.style.setProperty('--a-paper',T.paper||'#f5f3ee');
}
function renderBook(){
 const A=ARMIES(),FX=FACTIONS(),key=page.key,s=live();
 theme(key);
 const shell=el('div','vir-shell');
 /* The nav: the river, then the five armies. */
 const nav=el('nav','vir-nav');
 nav.append(el('h4',null,'THE ARMIES OF THE VIR'));
 const vir=html('button','vir-n'+(key==='vir'?' on':''),'<svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#e3dccb"/><path d="M26 19 C22 15 20 13 17 11 S10 7 4 2" fill="none" stroke="#6f93a8" stroke-width="2.4"/></svg><span><b>The Vir</b><small>the river, and what happened along it</small></span>');
 vir.onclick=()=>{page={key:'vir',tab:'army'}       ;renderBook();};
 nav.append(vir,el('div','vir-sep'));
 for(const k of ORDER()){
  const a=A[k];if(!a)continue;
  const b=html('button','vir-n'+(key===k?' on':''),flagSVG(k,30,20)+'<span><b>'+esc(a.name)+'</b><small>'+esc(a.native.latin||a.native.text)+'</small>'+
   (mine()===k?'<span class="vir-badge mine">YOUR ARMY</span>':'')+(s&&s.factionKey&&(s.factionKey(0)===k||s.factionKey(1)===k)?'<span class="vir-badge">IN THIS BATTLE</span>':'')+'</span>');
  b.onclick=()=>{page={key:k,tab:page.tab==='vir'?'army':page.tab};renderBook();};
  nav.append(b);
 }
 const x=el('button','vir-close','CLOSE');x.onclick=closeBook;nav.append(x);
 const main=el('div','vir-page');
 if(key==='vir')main.append(...virPage());
 else main.append(...armyPage(key));
 shell.append(nav,main);
 book.replaceChildren(shell);
}
function armyPage(key     ){
 const A=ARMIES()[key],F=FACTIONS()[key];
 if(!A||!F)return[el('p',null,'Unknown army.')];
 const hero=el('div','vir-hero');
 hero.append(html('div',null,flagSVG(key,168,112,'vir-bigflag')));
 const t=el('div');
 t.append(el('h1',null,A.name));
 t.append(html('p','vir-native',esc(A.native.text)+(A.native.latin?' <i>('+esc(A.native.latin)+')</i>':'')+' — '+esc(A.native.gloss)));
 t.append(html('p','vir-motto','“'+esc(A.motto.text)+'”<small>'+esc(A.motto.latin?A.motto.latin+' · ':'')+esc(A.motto.lang)+': '+esc(A.motto.gloss)+'</small>'));
 t.append(el('p','vir-official',A.official));
 hero.append(t);
 const acts=el('div','vir-actions');
 if(mine()===key){acts.append(el('button','vir-done','✓ YOUR ARMY'));}
 else{const m=el('button','vir-primary','MAKE IT MY ARMY');m.title='Fight as them from now on: every quick start, new campaign and new war puts you on their side.';m.onclick=()=>{setMine(key);renderBook();};acts.append(m);}
 const fa=el('button',null,'FIGHT AS THEM');fa.onclick=()=>fight(key,0);
 const ft=el('button',null,'FIGHT THEM');ft.onclick=()=>fight(key,1);
 acts.append(fa,ft);hero.append(acts);
 const tabs=el('div','vir-tabs');
 for(const [id,label] of TABS){const b=el('button',page.tab===id?'on':'',label);b.onclick=()=>{page.tab=id;renderBook();};tabs.append(b);}
 const body=el('div','vir-body');
 ({army:tabArmy,men:tabMen,kit:tabKit,dress:tabDress,ranks:tabRanks,colours:tabColours}[page.tab]||tabArmy)(key,A,F,body);
 return[hero,tabs,body];
}
function card(title     ,...kids       ){const c=el('div','vir-card');if(title)c.append(el('h3',null,title));c.append(...kids);return c;}
function ul(items     ){const u=el('ul');for(const i of items)u.append(el('li',null,i));return u;}
function prose(paras     ){const d=el('div','vir-prose');for(const p of paras)d.append(el('p',null,p));return d;}

function tabArmy(key     ,A     ,F     ,body     ){
 const left=el('div');
 left.append(el('h3',null,'Who they are'),prose([A.from,...A.history]));
 left.append(card('How they fight',ul(A.fights),levers(F)));
 const right=el('div');
 right.append(card('What to expect',ul(F.expect||[])));
 const code=el('div','vir-code');code.append(el('b',null,A.code.name),el('p',null,A.code.text));
 const q=F.doctrine.quarter;
 code.append(el('p',null,'Surrenders accepted: '+(q>=.98?'all of them':q>=.85?'nearly all':q>=.6?'most':'about one in '+Math.round(1/Math.max(.01,q)))+'.'));
 right.append(card('A man with his hands up',code));
 const dl=el('dl','vir-called');
 dl.append(el('dt',null,'Themselves'),el('dd',null,A.self));
 for(const [who,name,why] of A.called){const dd=el('dd');dd.append(el('b',null,name));if(why)dd.append(document.createTextNode(' — '+why));dl.append(el('dt',null,who),dd);}
 right.append(card('What they are called',dl));
 if(F.dossier){const a=el('a',null,'Open the field dossier, screenshot gallery and measured study ↗');a.href=F.dossier;a.target='_blank';a.rel='noopener';a.style.color='var(--a-ink)';right.append(card('Company field dossier',a));}
 body.append(left,right);
}
/* The commander's levers against the Establishment's, which are all one. */
function levers(F     ){
 const L=F.doctrine.levers,box=el('div','vir-levers');
 const rows     =[['Odds wanted before attacking','attackRatio',(x     )=>(1.3*x).toFixed(1)+' : 1',true],['How hard it presses','push',(x     )=>'×'+x.toFixed(2)],
  ['How much it fires','fire',(x     )=>'×'+x.toFixed(2)],['How long it holds','breakAt',(x     )=>'×'+(1/x).toFixed(2),true],['How much it leans on its guns','supportUse',(x     )=>'×'+x.toFixed(2)],
  ['How it gets its wounded out','recover',(x     )=>'×'+x.toFixed(2)]];
 for(const [label,k,fmt,invert] of rows){
  const v=L[k]??1,rel=invert?1/v:v,bar=el('div','vir-bar'),i=el('i');
  const d=Math.max(-.48,Math.min(.48,(rel-1)*.9));
  i.style.left=(50+Math.min(0,d)*100)+'%';i.style.width=Math.abs(d)*100+'%';
  bar.append(i);box.append(el('span',null,label),bar,el('em',null,fmt(v)));
 }
 const wrap=el('div');wrap.style.marginTop='12px';
 wrap.append(el('h3',null,'Against the Establishment, which bends nothing'),box);
 return wrap;
}
/* Eight of their men: named as their people name men, with their faces. Always the same eight, so the page is a
   page and not a lottery. */
function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function tabMen(key     ,A     ,F     ,body     ){
 const pools=SIM().factionPools||{},pool=pools[F.culture];
 const r=rngOf(key.length*7919+101);
 const left=el('div');
 left.append(el('h3',null,'How their men are named'),prose([A.naming]));
 const pe=F.people||{};
 const service=Math.max(2,Math.round(14+(pe.months||0)));
 left.append(card('Their men',el('p',null,'Typical service: about '+service+' months. '+temper(pe.traits||{}))));
 const men=el('div','vir-men');
 const ranks=['CPT','SGT','CPL','PVT','PVT','LT','SGT','PVT'];
 const roles=['RIFLE','MG','RIFLE','MEDIC','AT','RIFLE','MARKSMAN','RIFLE'];
 const taken=new Set();
 for(let i=0;i<8;i++){
  const who=pool&&pool.make?pool.make(r,{taken}):{name:'—'};
  const m=el('div','vir-man');
  const cv=document.createElement('canvas');cv.width=128;cv.height=156;
  try{const P=window.CinderPortraits;if(P){const f=P.features('book:'+key+':'+i,{faction:key,team:0,role:roles[i],headgear:key==='militia'?['cap','beanie','helmet','bare'][i%4]:'helmet'});P.drawFace(cv.getContext('2d'),128,156,f,{});}}catch(e){}
  const info=el('div');
  const R=A.ranks[ranks[i]];
  info.append(html('div','vir-rank',insigniaSVG(key,ranks[i],16)+esc(R?R.title:ranks[i])),el('b',null,who.name+(who.alias?' — “'+who.alias+'”':'')));
  const extra=who.alias?'callsign '+who.alias+': '+who.aliasMeaning:who.house?(who.houseMeaning.charAt(0).toUpperCase()+who.houseMeaning.slice(1))+(who.houseLost?', in the Low Valley, across the line':''):
   who.patronymic?who.name.split(' ')[0]+' '+who.patronymic+' · from '+who.hometown:who.coast?'from '+who.coast:who.postedFrom?'posted in from '+(({northsea:'the Compact',slavic:'Zarechye',valleys:'the Fifth',basin:'the Whistle'}       )[who.postedFrom]||'elsewhere'):'';
  if(extra)info.append(el('small',null,extra));
  m.append(cv,info);men.append(m);
 }
 const right=el('div');
 right.append(card('Eight of them',men));
 body.className='vir-body one';
 body.append(left,right);
}
function temper(T     ){
 const bits=[];
 if((T.discipline||0)>.1)bits.push('very disciplined');else if((T.discipline||0)<-.08)bits.push('loosely disciplined');
 if((T.composure||0)>.08)bits.push('cool under fire');else if((T.composure||0)<-.03)bits.push('quicker to rattle');
 if((T.caution||0)>.03)bits.push('careful');else if((T.caution||0)<-.05)bits.push('bold');
 return bits.length?'As men they are '+bits.join(', ')+'.':'As men they are the median of every army.';
}
function weaponName(id     ){const W=SIM().weaponProfiles;return W&&W[id]?W[id].name:id;}
function tabKit(key     ,A     ,F     ,body     ){
 const K=F.kit,pct=(x     )=>Math.round((x||0)*100)+'%';
 const t=el('table','vir-kit');
 const row=(a     ,b     )=>{const tr=el('tr');tr.append(el('td',null,a),el('td',null,b));t.append(tr);};
 for(const [role,label] of [['RIFLE','Rifleman'],['MG','Machine gunner'],['MARKSMAN','Marksman'],['AT','Anti-armour'],['SCOUT','Scout'],['ENGINEER','Engineer'],['MEDIC','Medic']])
  row(label,weaponName(K.weapons[role])+(K.mix&&K.mix[role]?' — or '+K.mix[role].filter(([id]     )=>id!==K.weapons[role]).map(([id]     )=>weaponName(id)).join(', '):'')+(K.loads?.[role]?' · '+K.loads[role].toFixed(1)+' kg fighting order':''));
 const left=el('div');left.append(card('What they carry',t));
 if(F.equipment){const issue=el('table','vir-kit');for(const [name,description] of F.equipment){const r=el('tr');r.append(el('td',null,name),el('td',null,description));issue.append(r);}left.append(card('Company equipment standard',issue));}
 const a=el('table','vir-kit');
 const arow=(x     ,y     )=>{const tr=el('tr');tr.append(el('td',null,x),el('td',null,y));a.append(tr);};
 arow('Plates',K.plate?pct(K.plate.wear)+' of the men, rated to '+K.plate.limit+' J'+(K.plate.side?', with side plates':', no side plates'):'none');
 arow('Soft armour',K.soft?pct(K.soft.wear)+' of the men':'none');
 arow('Helmets',K.helmet?pct(K.helmet.wear)+' of the men':'none');
 arow('Goggles',pct(K.nvg)+' of the men');
 const D=F.drones||{};
 arow('Drones',(D.use>=1?'a full share':'fewer than most')+'; '+(D.ew>=.6?'many jammers':D.ew>=.35?'some jammers':'few jammers')+(D.fiber>=.2?'; fibre-optic FPVs':''));
 /* What it carries against drones (Air Guard 4.5). */
 const CD=D.cd;
 if(CD)arow('Against drones',[CD.shotgun>=.9?'a shotgun with every air guard':CD.shotgun>=.5?'shotguns in most sections':'few shotguns',
  CD.detector>=.8?'a detector in nearly every section':CD.detector>=.5?'detectors in half the sections':'few detectors',
  CD.gun>=.4?'drone guns':CD.gun>0?'a few drone guns':'no drone guns',
  CD.poncho>=.8?'thermal ponchos for nearly all':CD.poncho>=.5?'thermal ponchos for half':'few thermal ponchos',
  CD.cage>=.9?'every vehicle caged':CD.cage>=.5?'most vehicles caged':'few cages',
  CD.vew>=.6?'jammers on most vehicles':CD.vew>=.3?'jammers on some vehicles':'few vehicle jammers'].join('; '));
 const right=el('div');right.append(card('What stops a round',a));
 body.append(left,right);
}
function tabDress(key     ,A     ,F     ,body     ){
 const C=A.camo;
 const left=el('div');
 const sw=el('div','vir-swatch');const tile=camoTile(key,120,.8);sw.style.backgroundImage='url('+tile.toDataURL()+')';
 const c1=card(C.name.toUpperCase(),sw,el('p',null,C.note));c1.querySelector('p').style.marginTop='10px';
 if(C.solids){const so=el('div','vir-solids');for(const h of C.solids){const i=el('i');i.style.background=h;so.append(i);}c1.append(el('p',null,'…or a jacket of his own:'),so);}
 left.append(c1);
 left.append(card('Telling them apart',ul([A.tapeNote,A.helmet.note])));
 const right=el('div');
 right.append(card('A man of theirs',figure(key,A)));
 right.append(card('Their vehicles',vehicleSVG(key,A),el('p',null,A.vehicle.note)));
 body.append(left,right);
}
/* A figure in their dress: the pattern on him, his tape, his helmet. */
function figure(key     ,A     ){
 const id='ccpat'+key,tile=camoTile(key,120,.8).toDataURL(),T=A.tape,ink=A.theme.ink;
 const plain=A.camo.kind==='plain'?A.camo.colours[0]:null;
 const fill=plain||'url(#'+id+')';
 const tape=T?T.colour:null,stripe=T&&T.stripe;
 const band=(x     ,y     ,w     ,h     )=>tape?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+tape+'"/>'+(stripe?'<rect x="'+x+'" y="'+(y+h*.35)+'" width="'+w+'" height="'+(h*.3)+'" fill="'+stripe+'"/>':''):'';
 const armL=T&&(T.arm==='L'||T.arm==='B'),armR=T&&(T.arm==='R'||T.arm==='B');
 const svg='<svg class="vir-figure" viewBox="0 0 120 210" width="150" height="262" aria-hidden="true"><defs><pattern id="'+id+'" patternUnits="userSpaceOnUse" width="60" height="60"><image href="'+tile+'" width="60" height="60"/></pattern></defs>'+
  '<ellipse cx="60" cy="204" rx="34" ry="5" fill="#00000018"/>'+
  /* legs */'<path d="M44 112 L40 192 L54 192 L59 120 L64 192 L78 192 L74 112 Z" fill="'+fill+'"/>'+
  '<rect x="38" y="188" width="18" height="10" rx="2" fill="#2d2a25"/><rect x="62" y="188" width="18" height="10" rx="2" fill="#2d2a25"/>'+
  (T&&T.leg==='R'?band(66,138,12,7):'')+(T&&T.leg==='L'?band(41,138,12,7):'')+
  /* body and arms */'<path d="M40 52 Q60 44 80 52 L84 116 L36 116 Z" fill="'+fill+'"/>'+
  '<path d="M40 54 L26 104 L34 108 L46 66 Z" fill="'+fill+'"/><path d="M80 54 L94 104 L86 108 L74 66 Z" fill="'+fill+'"/>'+
  (armR?band(28,74,12,8).replace(/<rect /g,'<rect transform="rotate(16 34 78)" '):'')+(armL?band(80,74,12,8).replace(/<rect /g,'<rect transform="rotate(-16 86 78)" '):'')+
  /* the carrier, unless he has none */(key==='militia'?'<path d="M46 60 L74 60 L72 92 L48 92 Z" fill="#4a4636" opacity=".55"/>':'<path d="M44 58 L76 58 L76 100 L44 100 Z" fill="'+(key==='coalition'?'#7d6c50':key==='federation'?'#55604b':key==='legion'?'#3f3d36':'#5a605a')+'"/><rect x="47" y="80" width="7" height="12" rx="1" fill="#00000030"/><rect x="56.5" y="80" width="7" height="12" rx="1" fill="#00000030"/><rect x="66" y="80" width="7" height="12" rx="1" fill="#00000030"/>')+
  '<circle cx="31" cy="108" r="5" fill="#9a8270"/><circle cx="89" cy="108" r="5" fill="#9a8270"/>'+
  /* head and helmet */'<rect x="54" y="40" width="12" height="10" fill="#9a8270"/><ellipse cx="60" cy="33" rx="13" ry="14" fill="#a88d78"/>'+
  (key==='militia'?'<path d="M46 30 Q60 14 74 30 L74 26 Q60 10 46 26 Z" fill="#2c2c2a"/><path d="M44 30 L76 30 L74 25 L46 25 Z" fill="#2c2c2a"/>':
   (T&&T.helmet?'<path d="M44.5 31 Q60 11 75.5 31 Z" fill="'+tape+'"/>':'')+'<path d="M46 29 Q60 12 74 29 Z" fill="'+fill+'"/>'+
   (key==='coalition'?'<rect x="56" y="17" width="8" height="5" rx="1" fill="#2a2d2c"/>':''))+
  '</svg>';
 return html('div',null,svg);
}
function vehicleSVG(key     ,A     ){
 const V=A.vehicle,hull=V.hull,tur=V.turret||V.hull,mk=V.mark||'#eee';
 let mark='';
 switch(V.marking){
  case'meridian':mark='<path d="M58 41H53V54H58 M68 41H73V54H68 M63 38V57" fill="none" stroke="'+mk+'" stroke-width="1.7"/>';break;
  case'ring':mark='<circle cx="62" cy="47" r="7" fill="none" stroke="'+mk+'" stroke-width="2.6"/><path d="M53 55 Q57.5 52 62 55 T71 55" fill="none" stroke="'+mk+'" stroke-width="1.6"/>';break;
  case'triangle':mark='<path d="M54 54 L62 40 L70 54 Z" fill="none" stroke="'+mk+'" stroke-width="2.6"/>';break;
  case'peaks':mark='<path d="M50 55 L55 45 L60 55 L65 43 L70 55 L75 46 L80 55" fill="none" stroke="'+mk+'" stroke-width="2.4"/>';break;
  case'wheel':mark=wheelSVG(62,48,6.5,mk,hull);break;
  case'square':mark='<rect x="56" y="42" width="12" height="12" fill="none" stroke="'+mk+'" stroke-width="2.4"/>';break;
 }
 const svg='<svg viewBox="0 0 160 82" width="100%" height="110" aria-hidden="true"><rect x="12" y="34" width="132" height="30" rx="5" fill="'+hull+'"/>'+
  '<rect x="44" y="20" width="58" height="16" rx="4" fill="'+tur+'"/><rect x="100" y="25" width="50" height="4" rx="2" fill="#3b443f"/>'+
  (V.band?'<rect x="44" y="26" width="58" height="4" fill="'+V.band+'"/>':'')+(V.panel?'<rect x="20" y="31" width="20" height="4" fill="'+V.panel+'"/>':'')+
  mark+'<g fill="#2f3532">'+[24,44,64,84,104,124].map(x=>'<circle cx="'+x+'" cy="66" r="9"/>').join('')+'</g>'+
  '<g fill="#5d655f">'+[24,44,64,84,104,124].map(x=>'<circle cx="'+x+'" cy="66" r="3.5"/>').join('')+'</g></svg>';
 return html('div',null,svg);
}
function tabRanks(key     ,A     ,F     ,body     ){
 const g=el('div','vir-ranks');
 const job     ={PVT:'',CPL:'second in a section',SGT:'commands a section',LT:'commands a platoon',CPT:'commands a company'};
 for(const k of ['PVT','CPL','SGT','LT','CPT']){
  const R=A.ranks[k];
  const n=el('div');n.append(el('b',null,R.title),el('small',null,R.short+(job[k]?' · '+job[k]:'')));
  g.append(html('div',null,insigniaSVG(key,k,34)),n,el('p',null,R.gloss?R.gloss.charAt(0).toUpperCase()+R.gloss.slice(1)+'.':''));
 }
 body.className='vir-body one';
 body.append(card('How their ranks are called and worn',g));
}
function tabColours(key     ,A     ,F     ,body     ){
 const left=el('div');
 const f=card('Their flag',html('div',null,flagSVG(key,240,160,'vir-bigflag')),el('p',null,A.emblem));
 f.querySelector('p').style.marginTop='10px';
 left.append(f);
 const right=el('div');
 right.append(card('Their units',el('p',null,A.units.note),ul(A.units.regiments)));
 right.append(card('On their net',el('p',null,A.callsigns.note),el('p',null,'This army\'s families: '+A.callsigns.family.join(' and ')+' (the second for the East, when both sides are this army).')));
 const s=live();
 if(s&&s.factionKey&&(s.factionKey(0)===key||s.factionKey(1)===key)){
  const t=s.factionKey(0)===key?0:1,fm=s.formationOf(t);
  right.append(card('In this battle',el('p',null,fm.battalion+', '+fm.company+' — on the '+s.callFamily(t)+' net.')));
 }
 body.append(left,right);
}

/* ---- the river ------------------------------------------------------------------------------------------- */
function virPage(){
 const W=SIM().theVir,A=ARMIES();
 const hero=el('div','vir-hero');
 hero.style.gridTemplateColumns='minmax(0,1fr)';
 const t=el('div');t.append(el('h1',null,W.name),el('p','vir-motto',W.line));hero.append(t);
 const top=el('div','vir-body one');
 top.append(card(null,riverMap()));
 top.style.paddingBottom='0';
 const body=el('div','vir-body');
 const left=el('div');
 left.append(prose([W.about]));
 const armies=el('div','vir-card');armies.append(el('h3',null,'The armies on the river'));
 for(const k of ORDER()){const a=A[k];if(!a)continue;const b=html('button','vir-n',flagSVG(k,30,20)+'<span><b>'+esc(a.name)+'</b><small>'+esc(a.official)+'</small></span>');
  b.style.cssText='display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;width:100%;text-align:left;padding:7px;border:0;border-radius:6px;background:none;cursor:pointer';
  b.onclick=()=>{page={key:k,tab:'army'};renderBook();};armies.append(b);}
 left.append(armies);
 const right=el('div');
 const years=el('ol','vir-years');
 for(const [when,what] of W.years){const li=el('li');li.append(el('b',null,when),document.createTextNode(what));years.append(li);}
 right.append(card('What happened along it',years));
 body.append(left,right);
 return[hero,top,body];
}
function riverMap(){
 const A=ARMIES();
 const place=(key     ,x     ,y     ,label     ,sub     ,anchor      )=>'<g class="vir-place" data-army="'+key+'"><text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'start')+'" font-family="Georgia,serif" font-size="13" font-weight="600" fill="'+A[key].theme.ink+'">'+esc(label)+'</text>'+
  '<text x="'+x+'" y="'+(y+14)+'" text-anchor="'+(anchor||'start')+'" font-family="Georgia,serif" font-size="10.5" font-style="italic" fill="#6b665a">'+esc(sub)+'</text></g>';
 let peaks='';for(const [x,y,s] of [[430,300,26],[470,322,30],[510,296,24],[548,318,28],[392,322,22],[585,292,22]])peaks+='<path d="M'+(x-s)+' '+(y+s*.8)+' L'+x+' '+(y-s*.5)+' L'+(x+s)+' '+(y+s*.8)+' Z" fill="#b9b2a2"/><path d="M'+(x-s*.36)+' '+(y-s*.05)+' L'+x+' '+(y-s*.5)+' L'+(x+s*.36)+' '+(y-s*.05)+' Z" fill="#f6f4ee"/>';
 let heaps='';for(const [x,y] of [[300,196],[322,184],[276,214],[342,206],[306,226]])heaps+='<path d="M'+(x-9)+' '+(y+6)+' L'+x+' '+(y-7)+' L'+(x+9)+' '+(y+6)+' Z" fill="#4a4740"/>';
 let forts='';for(const [x,y] of [[262,132],[226,108],[192,86],[352,180],[402,224]])forts+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="none" stroke="'+A.federation.theme.accent+'" stroke-width="2"/>';
 const svg='<svg class="vir-map" viewBox="0 0 640 380" aria-label="A map of the Vir">'+
  '<rect width="640" height="380" fill="#efe9dc"/>'+
  /* the sea */'<path d="M0 0 L250 0 C210 30 160 46 120 70 C80 92 40 118 0 140 Z" fill="#c7d5db"/>'+
  '<path d="M250 0 C210 30 160 46 120 70 C80 92 40 118 0 140" fill="none" stroke="#d8cba6" stroke-width="7"/>'+
  /* Zarechye, beyond the river */'<path d="M250 0 L640 0 L640 250 C590 236 520 250 470 268 C430 240 390 214 350 190 C300 160 250 120 200 90 C160 60 230 20 250 0 Z" fill="'+A.federation.theme.soft+'" opacity=".85"/>'+
  /* the Low Valley, lost */'<path d="M430 268 C420 250 410 238 396 226 L420 214 C436 228 448 244 458 262 Z" fill="none" stroke="'+A.legion.theme.accent+'" stroke-width="1.6" stroke-dasharray="4 3"/>'+
  peaks+heaps+forts+
  /* the river */'<path d="M480 372 C470 330 450 290 430 262 S 380 214 340 190 S 260 130 210 98 S 140 52 96 30" fill="none" stroke="#6f93a8" stroke-width="5" stroke-linecap="round"/>'+
  '<text x="236" y="98" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#4f7184" transform="rotate(33 236 98)">the Vir</text>'+
  '<path d="M60 82 l10 -6 l4 8 l-10 6 Z" fill="'+A.coalition.theme.accent+'"/>'+
  place('coalition',18,108,'The Compact landed here','the river\'s mouth, under the Corridor Guarantee')+
  place('federation',470,70,'ZARECHYE','the land beyond the river, and its Line','middle')+
  place('militia',214,248,'The Basin','the Whistle\'s coal towns, among the slag heaps')+
  place('legion',508,360,'THE FOUR VALLEYS','five, until the War of the Passes','middle')+
  place('legion',470,206,'The Low Valley','Zarechye\'s for twenty-three years','start')+
  place('baseline',18,350,'The exercise grounds','every depot\'s, and the Establishment\'s')+
  '</svg>';
 const box=html('div',null,svg);
 box.querySelectorAll('.vir-place').forEach((g     )=>g.addEventListener('click',()=>{page={key:g.dataset.army,tab:'army'};renderBook();}));
 return box;
}
function fight(key     ,side     ){
 const b     =document.querySelector('#factionBlue'),r     =document.querySelector('#factionRed');
 if(side===0&&b){b.value=key;b.dispatchEvent(new Event('change',{bubbles:true}));if(r&&r.value===key){r.value=rival(key);r.dispatchEvent(new Event('change',{bubbles:true}));}}
 if(side===1&&r){r.value=key;r.dispatchEvent(new Event('change',{bubbles:true}));if(b&&b.value===key){b.value=mine()===key?rival(key):mine();b.dispatchEvent(new Event('change',{bubbles:true}));}}
 closeBook();
 (document.querySelector('#newOperation')       )?.click();
}

/* ---- opposing forces --------------------------------------------------------------------------------------- */
const opfor=el('div','hidden');opfor.id='ccOpfor';document.body.append(opfor);
function opforWanted(){try{return localStorage.getItem(OPFOR)!=='off';}catch(e){return true;}}
function showOpfor(force     ){
 const s=live();
 if(!s||!s.factionKey||!s.army)return;
 /* (The world 7.20: nor on a visit to the war's ground, or a walk across it: nobody is opposed there) */
 if(!force&&(!opforWanted()||s.place||s.warVisit||s.worldWalk||s.exercise||s.drill||s.mode==='survival'||s.mode==='sandbox'||s.scenario==='house'||s.scenario==='duel'||s.scenario==='outbreak'||
  (s.autoplay&&typeof loopRounds!=='undefined'&&loopRounds)))return;
 const F=FACTIONS();
 const side=(t     )=>{
  /* Men still aboard their craft, helicopters or carriers are men (a landing force was "0 men" before it touched). */
  const k=s.factionKey(t),A=s.army(t),fm=s.formationOf(t),men=s.units.filter((u     )=>u.team===t&&!u.vehicle&&!u.zombie&&(!u.editorRemoved||s.embarked&&s.embarked(u))).length;
  const secs=s.squads.filter((q     )=>q.team===t).length,veh=s.vehicles.filter((v     )=>v.team===t&&!v.editorRemoved).length;
  const d=el('div','vir-of-side');
  d.append(html('div',null,flagSVG(k,66,44,'vir-bigflag')),el('h2',null,s.sideName(t)));
  d.querySelector('h2').style.color=A.theme.ink;
  d.append(el('div','vir-of-what',fm.battalion+', '+fm.company+' · '+men+' men in '+secs+' sections'+(veh?' · '+veh+(veh===1?' vehicle':' vehicles'):'')));
  /* What the draw gave this side alone (The draw 7.11, random-start.js): its own arms, its sky, its service. */
  const own=drawnFor(s,t);if(own)d.append(el('div','vir-of-twist',own));
  if(t===1){d.append(ul((F[k].expect||[]).slice(0,3)));d.append(el('div','vir-of-code',A.code.name+': '+(F[k].doctrine.quarter<.5?'they rarely take prisoners, and your men know it.':'they take prisoners.')));}
  else d.append(el('div','vir-of-code','“'+A.motto.text+'” — '+A.motto.gloss));
  return d;
 };
 const of=el('div','vir-of');
 const head=el('div','vir-of-head');head.append(el('span',null,'OPPOSING FORCES'));
 /* The draw's headline, when the battle was drawn: an even fight or which uneven one, and what it is. */
 const D=SIM()&&SIM().settings&&SIM().settings.draw;
 let drawn=null;
 if(D&&D.title&&s.mode==='skirmish'){drawn=el('div','vir-of-draw');drawn.append(el('b',null,'THE DRAW · '+(D.half==='uneven'?'AN UNEVEN FIGHT: ':D.half==='encounter'?'INTO CONTACT: ':'')+D.title.toUpperCase()),document.createTextNode(D.line||''));}
 const bk=el('button',null,'THE ARMY BOOK');bk.onclick=()=>{hideOpfor();openBook(s.factionKey(1));};head.append(bk);
 const cols=el('div','vir-of-cols');cols.append(side(0),el('div','vir-of-vs','against'),side(1));
 const foot=el('div','vir-of-foot');
 const lab=el('label');const cb=el('input');cb.type='checkbox';cb.checked=!opforWanted();
 cb.onchange=()=>{try{localStorage.setItem(OPFOR,cb.checked?'off':'on');}catch(e){}};
 lab.append(cb,document.createTextNode('Do not show this before every battle (it is under THE ARMIES in the rail)'));
 const go=el('button','vir-go','TO YOUR POSITIONS');go.onclick=hideOpfor;
 foot.append(lab,go);
 of.append(...(drawn?[head,drawn]:[head]),cols,foot);
 opfor.replaceChildren(of);opfor.classList.remove('hidden');
}
function hideOpfor(){opfor.classList.add('hidden');}
/* A side's own arms from the draw, in a line: what it has that the other side does not. */
function drawnFor(s     ,t     ){
 const sides=s.sideSettings||SIM()&&SIM().settings&&SIM().settings.sides,o=sides&&sides[t];
 if(!o)return'';
 const out=[];
 const sup=s.support&&s.support[t],kinds=sup?Object.keys(sup.available):[];
 if(o.fireSupport==='none')out.push('no fire support');
 else if(o.batteries){
  const b=o.batteries;
  if(typeof b==='number'&&b>1)out.push(b===2?'two of every battery':b+' of every battery');
  else if(typeof b==='object'&&b.air>1)out.push(b.air*2+' ground-attack passes');
 }
 else if(o.fireSupport&&!kinds.includes('air'))out.push('nothing in the air');
 const L=s.droneLevel?s.droneLevel(t):null;
 if(o.drones!=null)out.push(['no drones','a few drones','many drones','the sky full of drones','a swarm of drones'][L??o.drones]||'');
 if(o.armour==='full')out.push('a carrier and a tank');else if(o.armour==='none'&&!(s.factionKey&&s.factionKey(t)==='machines'))out.push('nothing on tracks');
 if(o.service)out.push(o.service[0]>=24?'long-service men, '+Math.round(o.service[0]/12)+' to '+Math.round(o.service[1]/12)+' years':'a levy, called up '+o.service[0]+' to '+o.service[1]+' months ago');
 if(o.gunships)out.push(o.gunships===2?'a gunship pair on station':'a gunship on station');
 return out.filter(Boolean).join(' · ');
}
/* After every new operation; the card goes when the battle starts moving. */
function hookLaunch(){
 if(typeof window.launchOperation!=='function'||window.launchOperation._cc)return;
 const base=window.launchOperation;
 window.launchOperation=function(...args       ){const r=base.apply(this,args);setTimeout(()=>showOpfor(false),60);return r;};
 window.launchOperation._cc=true;
}
hookLaunch();addEventListener('load',hookLaunch);
let lastT=-1;
setInterval(()=>{const s=live();if(!s)return;if(!opfor.classList.contains('hidden')&&lastT>=0&&s.time>lastT+4)hideOpfor();if(opfor.classList.contains('hidden'))lastT=s.time;},700);

/* ---- the setup form: your army by default ------------------------------------------------------------------ */
function formDefaults(){
 const b     =document.querySelector('#factionBlue'),r     =document.querySelector('#factionRed');
 if(!b||!r||b.dataset.ccDefaulted)return;
 b.dataset.ccDefaulted='1';
 const m=mine();
 if(b.value!==m){b.value=m;b.dispatchEvent(new Event('change',{bubbles:true}));}
 if(r.value===m){r.value=rival(m);r.dispatchEvent(new Event('change',{bubbles:true}));}
}
formDefaults();addEventListener('load',formDefaults);

/* ---- the minimap: flags over the ground ------------------------------------------------------------------- */
function hookMini(){
 if(typeof window.drawMini!=='function'||window.drawMini._cc)return;
 const base=window.drawMini;
 window.drawMini=function(){
  base.apply(this,arguments);
  const s=live(),mc=(document.querySelector('#minimap')       )?.getContext('2d');
  if(!s||!mc||!s.flagsReport)return;
  const sx=230/s.map.w,sy=164/s.map.h;
  for(const f of s.flagsReport()){
   if(f.team<0||!f.faction)continue;
   const img=flagImage(f.faction);if(!img.complete)continue;
   const x=f.x*sx,y=f.y*sy,h=f.state==='up'?7:4;
   mc.fillStyle='#4b5254';mc.fillRect(x-.5,y-10,1.2,10);
   mc.drawImage(img,x+.6,y-10,h*1.5,h);
  }
 };
 window.drawMini._cc=true;
}
hookMini();addEventListener('load',hookMini);

window.CinderColours={mine,chosen,setMine,rival,onMine:(f     )=>listeners.push(f),flagSVG,emblemSVG,insigniaSVG,camoTile,flagImage,chipHTML,sideChip,
 openBook,closeBook,showOpfor,hideOpfor,refreshTop};
})();
