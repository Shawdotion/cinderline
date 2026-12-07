/* GENERATED from src/war-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — the screen.

   One map of the whole front, and everything on it as it happens: the ground (hills shaded, woods,
   marsh, farmland, towns), the rivers and every bridge on them, the roads and the railway; whose ground is
   whose and the line where they meet; the works each side has built, fading as they decay; every unit,
   moving, with what it is doing; the lorries running between the works, the dumps and the line; the fights
   as they start. The other side is shown as your side knows it — where it was last seen, fading with age —
   unless you are only watching.

   What you do here is what a commander does: leave it to the staff, or take a part of it back. Each part
   of the command — the front, the hauling, the building, the works, the raids — can be left to the staff
   or taken; any unit can be given an order (it keeps it until it is done); a work can be laid out on the
   ground for the engineers to build; ground can be marked for the staff to take. And any fight, when it
   starts, can be fought out man by man on the ground where it is (war-battle.js), or watched, or left to
   run. Time goes at a minute a second up to six hours a second; it stops for big fights if you want it to.

   The war is saved in this browser as it goes (and can be exported). Presentation only: the war's own
   files decide everything; this draws them and passes on what the player asks for. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderWar)return;
const W=window.CinderWar;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const STORE='cinderline.war.v1';

/* ---- the look ---------------------------------------------------------------------------------------- */

const css=document.createElement('style');
css.textContent=`
#warScreen{position:fixed;inset:0;z-index:1900;display:flex;flex-direction:column;background:#1d2629;color:#e3e9ea;font:12px/1.35 var(--ui-font,system-ui)}
#warScreen.hidden{display:none}
#warScreen button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #4d5d62;background:#2b373b;color:#e3e9ea;cursor:pointer}
#warScreen button:hover{background:#344247}
#warScreen button.on,#warScreen button.go{background:#3c7fa0;border-color:#5b9cbd;color:#fff}
#warScreen button.warn{background:#7a4136;border-color:#a35a4a}
#warScreen button:disabled{opacity:.4;cursor:default}
.wr-top{display:flex;align-items:center;gap:10px;padding:6px 10px;border-bottom:1px solid #34444a;background:#222d31;flex:0 0 auto;flex-wrap:wrap}
.wr-brand{font:700 13px/1 var(--ui-font);letter-spacing:.16em}
.wr-brand small{display:block;font:500 9px/1.3 var(--ui-mono,monospace);letter-spacing:.08em;color:#8fa3a9;margin-top:2px}
.wr-clock{font:600 13px/1 var(--ui-mono,monospace);min-width:150px}
.wr-clock small{display:block;font-size:9px;color:#8fa3a9;margin-top:3px;letter-spacing:.06em}
.wr-speed{display:flex;gap:3px}
.wr-stocks{display:flex;gap:10px;flex-wrap:wrap;font:10px/1.2 var(--ui-mono,monospace);color:#b9c7cb}
.wr-stocks b{color:#fff;font-weight:600}
.wr-stocks .low b{color:#f0a070}
.wr-spacer{flex:1}
.wr-body{flex:1;display:flex;min-height:0}
.wr-map{flex:1;position:relative;min-width:0;background:#111}
.wr-map canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}
.wr-map canvas.placing{cursor:crosshair}
.wr-layers{position:absolute;left:8px;bottom:8px;display:flex;flex-wrap:wrap;gap:3px;max-width:60%}
.wr-layers button{padding:4px 6px!important;font-size:9px!important;background:#222d31cc!important}
.wr-layers button.on{background:#3c7fa0cc!important}
.wr-hint{position:absolute;left:8px;top:8px;padding:6px 9px;border-radius:4px;background:#111b1ecc;color:#cfe0e4;font-size:11px;max-width:60%;pointer-events:none}
.wr-toast{position:absolute;left:50%;top:10px;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;z-index:3}
.wr-toast .t{background:#3a2622f0;border:1px solid #a35a4a;border-radius:6px;padding:8px 10px;max-width:520px;display:flex;gap:8px;align-items:center;box-shadow:0 6px 20px #0008}
.wr-toast .t span{flex:1}
.wr-side{width:400px;max-width:46vw;flex:0 0 auto;display:flex;flex-direction:column;border-left:1px solid #34444a;background:#202a2e;min-height:0}
.wr-tabs{display:flex;flex-wrap:wrap;gap:2px;padding:6px 6px 0}
.wr-tabs button{border-bottom-left-radius:0!important;border-bottom-right-radius:0!important;padding:6px 8px!important}
.wr-pane{flex:1;overflow:auto;padding:8px 10px 14px;border-top:1px solid #34444a}
.wr-sel{border-bottom:1px solid #34444a;padding:8px 10px;max-height:46%;overflow:auto;background:#253237}
.wr-sel:empty{display:none}
.wr-h{font:700 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:#8fa3a9;margin:12px 0 6px}
.wr-h:first-child{margin-top:2px}
.wr-row{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-bottom:1px solid #2c393d}
.wr-row>:first-child{flex:1}
.wr-row{flex-wrap:wrap}
.wr-row select{flex:1 0 100%;margin:3px 0 2px;background:#1d2629;color:#e3e9ea;border:1px solid #4d5d62;border-radius:4px;padding:3px 5px;font:11px var(--ui-font)}
.wr-row small,.wr-mute{color:#8fa3a9}
.wr-feed div{padding:4px 0;border-bottom:1px solid #2c393d}
.wr-feed .k{font:600 9px/1 var(--ui-mono);letter-spacing:.08em;margin-right:6px;padding:1px 4px;border-radius:2px;background:#33444a;color:#cfe0e4}
.wr-feed .k.fight{background:#7a4136}.wr-feed .k.sabotage{background:#6b4f28}.wr-feed .k.ground{background:#3c5e7a}.wr-feed .k.learn{background:#3d6346}.wr-feed .k.loss{background:#7a4136}
.wr-bar{height:5px;background:#33444a;border-radius:3px;overflow:hidden;margin-top:3px}
.wr-bar i{display:block;height:100%;background:#5b9cbd}
.wr-bar.red i{background:#c06a55}.wr-bar.ok i{background:#6aa06a}
.wr-actions{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.wr-grid{display:grid;grid-template-columns:auto 1fr auto auto;gap:2px 8px;font:10px/1.5 var(--ui-mono,monospace)}
.wr-grid .hd{color:#8fa3a9}
.wr-check{display:flex;gap:6px;align-items:center;padding:3px 0}
.wr-ammo{font:10.5px/1.45 var(--ui-mono,monospace);color:#cfe0e4;padding:1px 0}
.wr-ammo.low{color:#f0a070}
.wr-new{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#111b1ee6;z-index:5}
.wr-new .box{width:min(560px,calc(100vw - 32px));background:#253237;border:1px solid #4d5d62;border-radius:8px;padding:16px 18px;box-shadow:0 10px 40px #000a}
.wr-new h2{margin:0 0 6px;font:700 17px/1.2 var(--ui-font)}
.wr-new p{margin:0 0 10px;color:#b9c7cb}
.wr-new label{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:6px 0}
.wr-new select,.wr-new input{background:#1d2629;color:#e3e9ea;border:1px solid #4d5d62;border-radius:4px;padding:4px 6px;font:11px var(--ui-font)}
#warReturn{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1500;display:none;gap:8px;align-items:center;padding:8px 10px;border-radius:6px;background:#222d31f2;border:1px solid #4d5d62;color:#e3e9ea;font:600 11px var(--ui-font);box-shadow:0 6px 20px #0006}
#warReturn.on{display:flex}
#warReturn button{font:600 10px/1 var(--ui-font);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #5b9cbd;background:#3c7fa0;color:#fff;cursor:pointer}
@media (max-width:760px){.wr-side{width:100%;max-width:none;height:48%;border-left:0;border-top:1px solid #34444a}.wr-body{flex-direction:column}}
`;
document.head.append(css);

/* ---- state --------------------------------------------------------------------------------------- */

let war     =null;
let open=false,paused=true,speed     =10;          // world minutes per real second
/* Air & Home Front 4.1: the other screens of the war — the towns and headquarters, the air arm, the special
   missions — draw on this map, add their tabs, answer clicks and fill the selection panel through these. */
const HOOKS     ={under:[],over:[],pick:[],select:{},tabs:[],frame:[],unit:[]};
let tab='overview',sel     =null,placing     =null,ordering     =null;
const layers     ={territory:true,roads:true,units:true,works:true,resources:true,flows:true,danger:false,intel:true,labels:true};
let stopForFights=true,lastAutosave=0,toasts=[];
const view={cx:0,cy:0,scale:.05};
let terrainImg     =null,terrainKey     =null,territoryImg     =null,territoryAt=-1,frontPath     =null;

const screen=el('div','hidden');screen.id='warScreen';
screen.innerHTML=`
<div class="wr-top">
 <div class="wr-brand">THE WAR<small id="wrName"></small></div>
 <div class="wr-clock" id="wrClock"></div>
 <div class="wr-speed" id="wrSpeed"></div>
 <div class="wr-stocks" id="wrStocks"></div>
 <div class="wr-spacer"></div>
 <button id="wrNew" title="Start a new war">NEW WAR</button>
 <button id="wrExport" title="Save this war to a file">EXPORT</button>
 <button id="wrImport" title="Load a war from a file">IMPORT</button>
 <button id="wrClose" title="Back to the battlefield">CLOSE</button>
</div>
<div class="wr-body">
 <div class="wr-map"><canvas id="wrCanvas"></canvas><div class="wr-hint" id="wrHint"></div><div class="wr-toast" id="wrToast"></div><div class="wr-layers" id="wrLayers"></div></div>
 <div class="wr-side"><div class="wr-sel" id="wrSel"></div><div class="wr-tabs" id="wrTabs"></div><div class="wr-pane" id="wrPane"></div></div>
</div>`;
document.body.append(screen);
const back=el('div');back.id='warReturn';back.innerHTML='<span id="warReturnText">A fight from The War.</span><button id="warReturnBtn">BACK TO THE WAR</button>';document.body.append(back);
const canvas=q('#wrCanvas'),ctx=canvas.getContext('2d');

/* ---- saving --------------------------------------------------------------------------------------- */

function save(){if(!war)return;try{localStorage.setItem(STORE,W.serialize(war));}catch(e){}}
function load(){try{const t=localStorage.getItem(STORE);if(t)return W.deserialize(t);}catch(e){}return null;}
function exportWar(){
 if(!war)return;
 const blob=new Blob([W.serialize(war)],{type:'application/json'});
 const a=el('a');a.href=URL.createObjectURL(blob);a.download='cinderline-war-'+war.seed+'-day'+W.day(war)+'.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function importWar(){
 const i=el('input');i.type='file';i.accept='.json,application/json';
 i.onchange=()=>{const f=i.files[0];if(!f)return;f.text().then((t     )=>{try{setWar(W.deserialize(t));}catch(e     ){alert('That file is not a saved war: '+e.message);}});};
 i.click();
}
function setWar(w     ){war=w;if(W.useWar)W.useWar(w);sel=null;placing=null;ordering=null;terrainImg=null;territoryAt=-1;fit();requestAnimationFrame(()=>requestAnimationFrame(fit));save();renderTop();renderSide(true);}

/* ---- the ground, drawn once ----------------------------------------------------------------------- */

const COVER_RGB=[[196,201,160],[78,102,68],[120,124,92],[150,148,140],[92,132,160],[150,138,116],[205,196,140]];
function buildTerrain(){
 const map     =W.mapOf(war);
 const key     =war.seed+':'+war.size;
 if(terrainKey===key&&terrainImg)return;
 terrainKey=key;
 const k=2,cw=map.gw*k,ch=map.gh*k;
 const c=document.createElement('canvas');c.width=cw;c.height=ch;
 const g     =c.getContext('2d'),img=g.createImageData(cw,ch);
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
  const gx=Math.min(map.gw-1,Math.floor(x/k)),gy=Math.min(map.gh-1,Math.floor(y/k));
  const i=map.idx(gx,gy),cov=map.cover[i];
  const hx=map.height[map.idx(Math.min(map.gw-1,gx+1),gy)]-map.height[map.idx(Math.max(0,gx-1),gy)];
  const hy=map.height[map.idx(gx,Math.min(map.gh-1,gy+1))]-map.height[map.idx(gx,Math.max(0,gy-1))];
  const shade=Math.max(.55,Math.min(1.25,1-(hx*.6+hy*.8)/40));
  const tint=.88+map.height[i]/map.maxH*.18;
  let [r,gr,b]=COVER_RGB[cov];
  if(cov===6&&(gx+gy)%3===0){r-=12;gr-=10;b-=8;}
  const o=(y*cw+x)*4;
  img.data[o]=Math.min(255,r*shade*tint);img.data[o+1]=Math.min(255,gr*shade*tint);img.data[o+2]=Math.min(255,b*shade*tint);img.data[o+3]=255;
 }
 g.putImageData(img,0,0);
 terrainImg={canvas:c,k};
}
function buildTerritory(){
 const map     =W.mapOf(war);
 const c     =territoryImg&&territoryImg.width===map.gw?territoryImg:Object.assign(document.createElement('canvas'),{width:map.gw,height:map.gh});
 const g=c.getContext('2d'),img=g.createImageData(map.gw,map.gh);
 const col=[[60,127,160],[176,72,62]];
 for(let i=0;i<map.regionOf.length;i++){
  const R     =war.regions[map.regionOf[i]];const o=i*4;
  if(R.owner<0){img.data[o+3]=R.contested?40:0;img.data[o]=200;img.data[o+1]=170;img.data[o+2]=90;continue;}
  const [r,gr,b]=col[R.owner];img.data[o]=r;img.data[o+1]=gr;img.data[o+2]=b;img.data[o+3]=R.contested?96:72;
 }
 g.putImageData(img,0,0);territoryImg=c;
 /* The edges of each side's ground, in its own colour: where they touch, that is the front line; where
    there is ground between them, it is nobody's. */
 const segs     =[[],[]];
 const edge=(a     ,b     ,seg     )=>{if(a===b)return;if(a>=0)segs[a].push(seg);if(b>=0)segs[b].push(seg);};
 for(let y=0;y<map.gh;y++)for(let x=0;x<map.gw;x++){
  const a     =war.regions[map.regionOf[map.idx(x,y)]].owner;
  if(x+1<map.gw)edge(a,war.regions[map.regionOf[map.idx(x+1,y)]].owner,[(x+1)*map.cell,y*map.cell,(x+1)*map.cell,(y+1)*map.cell]);
  if(y+1<map.gh)edge(a,war.regions[map.regionOf[map.idx(x,y+1)]].owner,[x*map.cell,(y+1)*map.cell,(x+1)*map.cell,(y+1)*map.cell]);
 }
 frontPath=segs;
 territoryAt=war.time;
}

/* ---- the view ------------------------------------------------------------------------------------- */

function size(){const r=canvas.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(r.width*d)||canvas.height!==Math.round(r.height*d)){canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);}return{w:r.width,h:r.height,d};}
function fit(){if(!war)return;const map=W.mapOf(war),s=size();view.cx=map.w/2;view.cy=map.h/2;view.scale=Math.min(s.w/map.w,s.h/map.h)*.96||.04;}
const toScreen=(x     ,y     ,s     )=>({x:(x-view.cx)*view.scale+s.w/2,y:(y-view.cy)*view.scale+s.h/2});
const toWorld=(sx     ,sy     ,s     )=>({x:(sx-s.w/2)/view.scale+view.cx,y:(sy-s.h/2)/view.scale+view.cy});

/* ---- drawing -------------------------------------------------------------------------------------- */

const TEAM=['#5fa8cf','#e0715c'],TEAM_DARK=['#1f4f68','#6b2a20'];
const UNIT_GLYPH     ={rifles:'X',mortar:'o',at:'^',engineers:'E',works:'W',lorry:'L',recon:'/',raiders:'R',medics:'+',hq:'HQ',carrier:'C',tank:'T'};
const SITE_GLYPH     ={salvage:'SCR',quarry:'STN',coal:'COL',oil:'OIL',sulfur:'SUL',timber:'TMB',farm:'FRM'};
function draw(){
 if(!open||!war)return;
 const s=size(),map=W.mapOf(war);
 ctx.setTransform(s.d,0,0,s.d,0,0);
 ctx.fillStyle='#0d1416';ctx.fillRect(0,0,s.w,s.h);
 buildTerrain();
 const o=toScreen(0,0,s);
 ctx.imageSmoothingEnabled=view.scale*map.cell/terrainImg.k<6;
 ctx.drawImage(terrainImg.canvas,o.x,o.y,map.w*view.scale,map.h*view.scale);
 if(layers.territory){
  if(war.time-territoryAt>=30||territoryAt<0)buildTerritory();
  ctx.imageSmoothingEnabled=true;ctx.drawImage(territoryImg,o.x,o.y,map.w*view.scale,map.h*view.scale);
 }
 /* Rivers. */
 for(const rv of map.rivers){
  ctx.strokeStyle='#4e86ad';ctx.lineWidth=Math.max(1.5,rv.width*view.scale);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();rv.points.forEach((p     ,i     )=>{const a=toScreen(p.x,p.y,s);i?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y);});ctx.stroke();
 }
 /* Roads, then the railway. */
 if(layers.roads){
  for(const rd of map.roads){
   const wpx=rd.cls==='highway'?3:rd.cls==='road'?2:1.2;
   ctx.strokeStyle=rd.cls==='track'?'#8b7a5acc':'#e9dfc4';ctx.lineWidth=Math.max(wpx,(rd.cls==='highway'?10:rd.cls==='road'?7:4)*view.scale);
   ctx.setLineDash(rd.cls==='track'?[4,3]:[]);
   ctx.beginPath();rd.cells.forEach((c     ,i     )=>{const p=toScreen((c%map.gw)*map.cell+50,Math.floor(c/map.gw)*map.cell+50,s);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});ctx.stroke();
  }
  ctx.setLineDash([]);
  /* Wear: cut-up road in brown. */
  const R=map.route;
  ctx.fillStyle='#7a4b2a';
  for(const k in war.roadWear){if(war.roadWear[k]<.15)continue;const i=+k,p=toScreen((i%R.rw)*W.RCELL+W.RCELL/2,Math.floor(i/R.rw)*W.RCELL+W.RCELL/2,s);ctx.globalAlpha=Math.min(.8,war.roadWear[k]);ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,60*view.scale),0,7);ctx.fill();}
  ctx.globalAlpha=1;
  for(const rl of map.rails){
   ctx.strokeStyle='#2d2d2d';ctx.lineWidth=Math.max(1.6,5*view.scale);ctx.setLineDash([6,4]);
   ctx.beginPath();rl.cells.forEach((c     ,i     )=>{const p=toScreen((c%map.gw)*map.cell+50,Math.floor(c/map.gw)*map.cell+50,s);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});ctx.stroke();
  }
  ctx.setLineDash([]);
 }
 /* Bridges and fords. */
 for(const b of map.bridges){
  const p=toScreen(b.x,b.y,s),st=war.bridges[b.id],r=Math.max(4,40*view.scale);
  ctx.fillStyle=st.hp>0?'#d9cfae':'#8a2f22';ctx.strokeStyle='#222';ctx.lineWidth=1.2;
  ctx.fillRect(p.x-r,p.y-r*.45,r*2,r*.9);ctx.strokeRect(p.x-r,p.y-r*.45,r*2,r*.9);
  if(st.hp<=0){ctx.strokeStyle='#ff9a80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-r,p.y-r);ctx.lineTo(p.x+r,p.y+r);ctx.moveTo(p.x+r,p.y-r);ctx.lineTo(p.x-r,p.y+r);ctx.stroke();}
 }
 for(const f of map.fords){const p=toScreen(f.x,f.y,s);ctx.fillStyle='#bcd6e6';ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill();}
 /* The front. */
 if(layers.territory&&frontPath){
  for(const t of [0,1]){
   ctx.strokeStyle=TEAM[t];ctx.lineWidth=2.6;ctx.globalAlpha=.9;ctx.beginPath();
   for(const [x1,y1,x2,y2] of frontPath[t]){const a=toScreen(x1,y1,s),b=toScreen(x2,y2,s);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
   ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 /* Learned danger: the ground that has cost the player's side. */
 if(layers.danger){
  const team=war.player!=null?war.player:0,M=war.memory[team],R=map.route;
  for(const k in M.danger){const i=+k,p=toScreen((i%R.rw)*W.RCELL,Math.floor(i/R.rw)*W.RCELL,s);ctx.fillStyle='rgba(220,60,40,'+Math.min(.55,M.danger[k]*.25)+')';ctx.fillRect(p.x,p.y,W.RCELL*view.scale,W.RCELL*view.scale);}
 }
 /* Towns. */
 for(const t of map.towns){
  const p=toScreen(t.x,t.y,s),st=war.towns[t.id];
  const r=Math.max(3,t.radius*view.scale);
  ctx.strokeStyle=st.owner>=0?TEAM[st.owner]:'#ccc';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.stroke();
  if(layers.labels&&(t.size>=2||view.scale>.045)){
   ctx.font=(t.kind==='city'?'bold 13px ':t.size>=2?'bold 11px ':'10px ')+'Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='center';
   ctx.fillStyle='#000a';ctx.fillText(t.name,p.x+1,p.y-r-4+1);ctx.fillStyle='#fff';ctx.fillText(t.name,p.x,p.y-r-4);
  }
 }
 const team=war.player;
 const showAll=team==null;
 /* Sites and works. */
 if(layers.resources){
  for(const s2 of war.sites){
   const ms=map.sites[s2.id],p=toScreen(ms.x,ms.y,s);
   ctx.fillStyle=s2.owner>=0?TEAM_DARK[s2.owner]:'#444';ctx.strokeStyle='#e8d9a0';ctx.lineWidth=1;
   const w=view.scale>.06?26:20;ctx.fillRect(p.x-w/2,p.y-6,w,12);ctx.strokeRect(p.x-w/2,p.y-6,w,12);
   ctx.font='bold 8px var(--ui-mono,monospace)';ctx.textAlign='center';ctx.fillStyle='#f0e6c0';ctx.fillText(SITE_GLYPH[ms.kind],p.x,p.y+3);
   const crew=W.crewAt(war,s2);if(crew>0){ctx.fillStyle='#9ee08a';ctx.fillRect(p.x-w/2,p.y+7,w*Math.min(1,crew),2);}
  }
  for(const f of war.facilities){
   const p=toScreen(f.x,f.y,s);
   ctx.fillStyle=f.owner>=0?TEAM_DARK[f.owner]:'#444';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(p.x-7,p.y+6);ctx.lineTo(p.x-7,p.y-2);ctx.lineTo(p.x-2,p.y-6);ctx.lineTo(p.x+2,p.y-2);ctx.lineTo(p.x+7,p.y-6);ctx.lineTo(p.x+7,p.y+6);ctx.closePath();ctx.fill();ctx.stroke();
   if(view.scale>.08&&layers.labels){ctx.font='9px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(f.label,p.x,p.y+16);}
   const crew=W.crewAt(war,f);if(crew>0){ctx.fillStyle='#9ee08a';ctx.fillRect(p.x-7,p.y+8,14*Math.min(1,crew),2);}
  }
 }
 if(layers.works){
  const known=team!=null?war.picture[team].structures:null;
  for(const st of war.structures){
   if(!showAll&&st.team!==team&&!(known&&known[st.id]))continue;
   drawWork(st,s,st.team!==team&&!showAll);
  }
 }
 /* Flows: each lorry to where it is going. */
 if(layers.flows){
  for(const u of war.units){
   if(u.gone||u.kind!=='lorry'||!u.task||u.task.type!=='haul')continue;
   if(!showAll&&u.team!==team)continue;
   const to=W.storeById(war,u.task.phase==='load'?u.task.from:u.task.to);if(!to)continue;
   const a=toScreen(u.x,u.y,s),b=toScreen(to.x,to.y,s);
   ctx.strokeStyle=u.team?'#e0715c55':'#5fa8cf55';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
  }
 }
 for(const f of HOOKS.under)try{f(ctx,s,war,toScreen,view);}catch(e){console.warn('war layer',e);}
 /* Units: your own as they are; the other side as you last saw them. */
 if(layers.units){
  for(const u of war.units){
   if(u.gone)continue;
   if(!showAll&&u.team!==team)continue;
   drawUnit(u,u.x,u.y,s,1,u===sel?.o);
  }
  if(!showAll&&layers.intel){
   for(const c of W.known(war,team,W.SEE.stale)){
    const alpha=Math.max(.15,1-c.age/W.SEE.stale);
    drawUnit({team:1-team,kind:c.kind,id:c.id,ghost:true},c.x,c.y,s,alpha,false,c.age);
   }
  }
 }
 /* Fights. */
 const now=performance.now();
 for(const e of war.engagements){
  if(e.done&&war.time-e.end>30)continue;
  if(!showAll&&!e.sides[team].units.length&&!(e.sides[1-team].units.length&&e.done))continue;
  const p=toScreen(e.x,e.y,s),pulse=e.done?0:(Math.sin(now/180)+1)/2;
  ctx.strokeStyle=e.done?'#ffffff66':'#ff5a3c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,10+pulse*6,0,7);ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(p.x-5,p.y-5);ctx.lineTo(p.x+5,p.y+5);ctx.moveTo(p.x+5,p.y-5);ctx.lineTo(p.x-5,p.y+5);ctx.stroke();
 }
 for(const f of HOOKS.over)try{f(ctx,s,war,toScreen,view);}catch(e){console.warn('war layer',e);}
 /* The selected thing's route. */
 if(sel&&sel.kind==='unit'&&sel.o.route){
  const R=sel.o.route;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();
  let a=toScreen(sel.o.x,sel.o.y,s);ctx.moveTo(a.x,a.y);for(let i=R.i;i<R.points.length;i++){a=toScreen(R.points[i].x,R.points[i].y,s);ctx.lineTo(a.x,a.y);}ctx.stroke();ctx.setLineDash([]);
 }
 if(sel){const p=toScreen(sel.o.x??sel.at?.x,sel.o.y??sel.at?.y,s);ctx.strokeStyle='#ffe28a';ctx.lineWidth=2;ctx.strokeRect(p.x-12,p.y-12,24,24);}
 /* Hint. */
 const hint=q('#wrHint');
 hint.textContent=placing?'Click the map to lay out a '+W.STRUCTS[placing].label.toLowerCase()+' for the engineers. It faces the nearest enemy ground. Right-click or Esc to stop.':
  ordering?ordering.text:paused?'Paused. Space to run; drag to pan, wheel to zoom, click anything to see it.':'';
 hint.style.display=hint.textContent?'block':'none';
}
function drawWork(st     ,s     ,ghost     ){
 const p=toScreen(st.x,st.y,s),K=W.STRUCTS[st.type];
 const col=TEAM[st.team],wst=W.worth(st);
 ctx.globalAlpha=(ghost?.6:1)*(st.built<1?.55:1);
 ctx.strokeStyle=st.built<1?'#fff':col;ctx.fillStyle=col;ctx.lineWidth=2;
 const len=Math.max(6,(K.len||40)*view.scale),a=(st.angle||0)+Math.PI/2;
 const dx=Math.cos(a)*len/2,dy=Math.sin(a)*len/2;
 if(st.built<1)ctx.setLineDash([3,3]);
 switch(st.type){
  case'trench':case'foxholes':ctx.lineWidth=st.type==='trench'?3:2;ctx.beginPath();ctx.moveTo(p.x-dx,p.y-dy);ctx.lineTo(p.x+dx,p.y+dy);ctx.stroke();break;
  case'wire':ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<=8;i++){const t=i/8-.5,z=(i%2?3:-3);ctx.lineTo(p.x+dx*t*2+Math.cos(a+Math.PI/2)*z,p.y+dy*t*2+Math.sin(a+Math.PI/2)*z);}ctx.stroke();break;
  case'mines':ctx.fillStyle=col;for(let i=0;i<6;i++){const t=i/5-.5;ctx.beginPath();ctx.arc(p.x+dx*t*2,p.y+dy*t*2,1.6,0,7);ctx.fill();}break;
  case'tanktrap':ctx.lineWidth=1.4;for(let i=0;i<5;i++){const t=i/4-.5,x=p.x+dx*t*2,y=p.y+dy*t*2;ctx.beginPath();ctx.moveTo(x-3,y-3);ctx.lineTo(x+3,y+3);ctx.moveTo(x+3,y-3);ctx.lineTo(x-3,y+3);ctx.stroke();}break;
  case'bunker':ctx.fillRect(p.x-6,p.y-6,12,12);ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.strokeRect(p.x-6,p.y-6,12,12);break;
  case'pillbox':ctx.beginPath();ctx.arc(p.x,p.y,5.5,0,7);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.stroke();break;
  case'atpit':ctx.beginPath();ctx.arc(p.x,p.y,5,0,7);ctx.stroke();break;
  case'dump':ctx.fillRect(p.x-5,p.y-5,10,10);ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-5,p.y-5);ctx.lineTo(p.x+5,p.y+5);ctx.moveTo(p.x+5,p.y-5);ctx.lineTo(p.x-5,p.y+5);ctx.stroke();break;
  case'hospital':ctx.fillStyle='#fff';ctx.fillRect(p.x-5,p.y-5,10,10);ctx.fillStyle='#c33';ctx.fillRect(p.x-1.5,p.y-4,3,8);ctx.fillRect(p.x-4,p.y-1.5,8,3);break;
  case'hq':ctx.beginPath();ctx.moveTo(p.x-4,p.y+6);ctx.lineTo(p.x-4,p.y-6);ctx.lineTo(p.x+6,p.y-3);ctx.lineTo(p.x-4,p.y);ctx.stroke();break;
  case'watch':ctx.beginPath();ctx.moveTo(p.x,p.y-7);ctx.lineTo(p.x+6,p.y+5);ctx.lineTo(p.x-6,p.y+5);ctx.closePath();ctx.stroke();break;
  case'bridge':case'roadwork':ctx.strokeStyle='#ffd27a';ctx.beginPath();ctx.arc(p.x,p.y,7,0,7);ctx.stroke();break;
 }
 ctx.setLineDash([]);
 /* Condition: a bar under anything decaying; a progress ring on anything being built. */
 if(st.built<1){ctx.strokeStyle='#ffe28a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,9,-Math.PI/2,-Math.PI/2+st.built*Math.PI*2);ctx.stroke();}
 else if(wst<.75&&view.scale>.03){ctx.fillStyle='#000a';ctx.fillRect(p.x-7,p.y+8,14,3);ctx.fillStyle=wst<.35?'#e05a40':'#e0b040';ctx.fillRect(p.x-7,p.y+8,14*wst,3);}
 ctx.globalAlpha=1;
}
function drawUnit(u     ,x     ,y     ,s     ,alpha     ,selected     ,age      ){
 const p=toScreen(x,y,s);
 const w=view.scale>.07?24:18,h=view.scale>.07?15:12;
 ctx.globalAlpha=alpha;
 ctx.fillStyle=u.ghost?'#00000055':TEAM_DARK[u.team];ctx.strokeStyle=TEAM[u.team];ctx.lineWidth=selected?2.4:1.4;
 if(u.kind==='tank'||u.kind==='carrier'){ctx.beginPath();ctx.ellipse(p.x,p.y,w/2,h/2,0,0,7);ctx.fill();ctx.stroke();}
 else{ctx.fillRect(p.x-w/2,p.y-h/2,w,h);ctx.strokeRect(p.x-w/2,p.y-h/2,w,h);}
 ctx.font='bold '+(view.scale>.07?9:8)+'px var(--ui-mono,monospace)';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(UNIT_GLYPH[u.kind]||'?',p.x,p.y+3);
 if(!u.ghost&&war){
  const K=W.KINDS[u.kind],n=W.fit(war,u);
  ctx.fillStyle='#000a';ctx.fillRect(p.x-w/2,p.y+h/2+1,w,3);ctx.fillStyle=n/K.men>.6?'#9ee08a':n/K.men>.3?'#e0c050':'#e05a40';ctx.fillRect(p.x-w/2,p.y+h/2+1,w*Math.min(1,n/K.men),3);
  if(u.engaged){ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.arc(p.x+w/2,p.y-h/2,3,0,7);ctx.fill();}
  if(u.kind==='lorry'&&W.cargoOf(u)>0){ctx.fillStyle='#e8d9a0';ctx.fillRect(p.x-w/2,p.y-h/2-4,w*Math.min(1,W.cargoOf(u)/30),3);}
  if(u.order){ctx.fillStyle='#ffe28a';ctx.fillRect(p.x-w/2-3,p.y-h/2,2,h);}
 }
 if(u.ghost&&age!=null&&view.scale>.05){ctx.font='8px var(--ui-mono)';ctx.fillStyle='#fff';ctx.fillText(Math.round(age/60)+'h',p.x,p.y+h/2+9);}
 ctx.globalAlpha=1;
}

/* ---- picking things ------------------------------------------------------------------------------- */

function pick(sx     ,sy     ){
 const s=size(),map     =W.mapOf(war),team     =war.player,showAll=team==null;
 let best=null,bd=14;
 const consider=(o     ,x     ,y     ,kind     ,extra      )=>{const p=toScreen(x,y,s),d=Math.hypot(p.x-sx,p.y-sy);if(d<bd){bd=d;best={kind,o,...(extra||{})};}};
 for(const e of war.engagements)if(!e.done||war.time-e.end<30)consider(e,e.x,e.y,'fight');
 for(const u of war.units)if(!u.gone&&(showAll||u.team===team))consider(u,u.x,u.y,'unit');
 if(!showAll)for(const c of W.known(war,team,W.SEE.stale))consider(c,c.x,c.y,'contact');
 for(const st of war.structures)if(showAll||st.team===team||war.picture[team].structures[st.id])consider(st,st.x,st.y,'work');
 for(const f of war.facilities)consider(f,f.x,f.y,'facility');
 for(const s2 of war.sites)consider(s2,s2.x,s2.y,'site');
 for(const b of map.bridges)consider(war.bridges[b.id],b.x,b.y,'bridge',{at:b});
 for(const t of map.towns)consider(war.towns[t.id],t.x,t.y,'town',{at:t});
 for(const f of HOOKS.pick){const p     =f(sx,sy,s,war,toScreen,bd);if(p&&p.d<bd){bd=p.d;best=p;}}
 if(best)return best;
 const w=toWorld(sx,sy,s);
 if(w.x<0||w.y<0||w.x>map.w||w.y>map.h)return null;
 const rid=map.regionAt(w.x,w.y);
 return{kind:'region',o:{x:map.regions[rid].x,y:map.regions[rid].y,id:rid},at:map.regions[rid]};
}

/* ---- input ---------------------------------------------------------------------------------------- */

let drag     =null;
canvas.addEventListener('pointerdown',(e     )=>{
 if(!war)return;
 if(e.button===2){placing=null;ordering=null;return;}
 drag={x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy,moved:false};
 try{canvas.setPointerCapture(e.pointerId);}catch(_){}
});
canvas.addEventListener('pointermove',(e     )=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 if(drag.moved){view.cx=drag.cx-dx/view.scale;view.cy=drag.cy-dy/view.scale;}
});
canvas.addEventListener('pointerup',(e     )=>{
 if(!drag)return;
 const moved=drag.moved;drag=null;
 if(moved||!war)return;
 const r=canvas.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,s=size(),w=toWorld(sx,sy,s);
 if(placing){layOut(placing,w);return;}
 if(ordering){ordering.click(w,pick(sx,sy));ordering=null;renderSide(true);return;}
 sel=pick(sx,sy);renderSide(true);
});
canvas.addEventListener('contextmenu',(e     )=>{e.preventDefault();placing=null;ordering=null;});
canvas.addEventListener('wheel',(e     )=>{
 e.preventDefault();if(!war)return;
 const r=canvas.getBoundingClientRect(),s=size(),sx=e.clientX-r.left,sy=e.clientY-r.top;
 const before=toWorld(sx,sy,s);
 view.scale=Math.max(.012,Math.min(1.2,view.scale*Math.exp(-e.deltaY*.0015)));
 const after=toWorld(sx,sy,s);view.cx+=before.x-after.x;view.cy+=before.y-after.y;
},{passive:false});
addEventListener('keydown',(e     )=>{
 if(!open)return;
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();paused=!paused;renderTop();}
 else if(e.code==='Escape'){e.stopImmediatePropagation();if(placing||ordering){placing=null;ordering=null;}else if(sel){sel=null;renderSide(true);}}
 else if(e.code==='KeyF'){fit();}
 else if(/^Digit[1-5]$/.test(e.code)){const sp=[1,10,60,180,360][+e.code.slice(5)-1];speed=sp;paused=false;renderTop();}
},true);

/* ---- what the player can do ----------------------------------------------------------------------- */

function mine(o     ){return war.player!=null&&(o.team===war.player||o.owner===war.player);}
function layOut(type     ,at     ){
 const team     =war.player;if(team==null)return;
 const map     =W.mapOf(war);
 if(W.ownerAt(war,at)!==team){toast('Works can only be laid out on ground '+W.TEAMS[team].name+' holds.');return;}
 /* Facing the nearest ground the other side holds. */
 let best=null,bd=Infinity;for(const R of map.regions){if(war.regions[R.id].owner===team)continue;const d=Math.hypot(R.x-at.x,R.y-at.y);if(d<bd){bd=d;best=R;}}
 const angle=best?Math.atan2(best.y-at.y,best.x-at.x):team?Math.PI:0;
 const s     =W.placeStructure(war,team,type,at,{angle,why:'laid out by the commander',urgent:true});
 if(s){s.urgent=true;W.news(war,team,'build','A '+W.STRUCTS[type].label.toLowerCase()+' has been laid out at '+W.placeName(war,s)+' for the engineers.',s);sel={kind:'work',o:s};}
 renderSide(true);
}
function giveOrder(u     ,task     ,text     ){
 u.task=task;u.order=true;u.orderAt=war.time;u.route=null;
 W.say(war,u,text);renderSide(true);
}
function orderButtons(u     ,box     ){
 const add=(label     ,title     ,fn     )=>{const b=el('button',null,label);b.title=title;b.onclick=fn;box.append(b);};
 add('MOVE','Click the map: go there and wait',()=>{ordering={text:'Click where '+u.name+' is to go.',click:(w     )=>giveOrder(u,{type:'move',to:{x:Math.round(w.x),y:Math.round(w.y)}},'Ordered to move to '+W.placeName(war,w)+'.')};});
 if(W.combatant(u))add('HOLD','Click the map: hold a position there, dig in',()=>{ordering={text:'Click the position '+u.name+' is to hold.',click:(w     )=>{const map     =W.mapOf(war);giveOrder(u,{type:'garrison',region:map.regionAt(w.x,w.y),at:{x:Math.round(w.x),y:Math.round(w.y)},face:u.team?Math.PI:0},'Ordered to hold at '+W.placeName(war,w)+'.');}};});
 if(W.combatant(u)&&u.kind!=='engineers')add('ATTACK','Click the map: attack there',()=>{ordering={text:'Click what '+u.name+' is to attack.',click:(w     )=>{const map     =W.mapOf(war);const rid=map.regionAt(w.x,w.y);giveOrder(u,{type:'attack',phase:'assault',target:{x:Math.round(w.x),y:Math.round(w.y)},region:rid,name:map.regions[rid].name,face:Math.atan2(w.y-u.y,w.x-u.x)},'Ordered to attack '+W.placeName(war,w)+'.');}};});
 if(u.kind==='recon')add('LOOK','Click the map: go and look',()=>{ordering={text:'Click where the patrol is to look.',click:(w     )=>giveOrder(u,{type:'recon',at:{x:Math.round(w.x),y:Math.round(w.y)}},'Ordered to look at '+W.placeName(war,w)+'.')};});
 if(u.kind==='raiders')add('RAID','Click a bridge, dump or road behind their line',()=>{ordering={text:'Click the target for the raid: a bridge, a dump, a works or a road.',click:(w     ,p     )=>{
  let tg={kind:'convoy',id:null,x:Math.round(w.x),y:Math.round(w.y)};
  if(p&&p.kind==='bridge')tg={kind:'bridge',id:p.o.id,x:p.at.x,y:p.at.y};
  else if(p&&p.kind==='work'&&p.o.type==='dump')tg={kind:'dump',id:p.o.id,x:p.o.x,y:p.o.y};
  else if(p&&p.kind==='facility')tg={kind:'works',id:p.o.id,x:p.o.x,y:p.o.y};
  const dx=tg.x-u.x,dy=tg.y-u.y,dl=Math.hypot(dx,dy)||1;
  giveOrder(u,{type:'raid',target:tg,lie:{x:Math.round(tg.x-dx/dl*900),y:Math.round(tg.y-dy/dl*900)},phase:'arm',why:'the commander ordered it'},'Ordered to raid the '+tg.kind+' at '+W.placeName(war,tg)+'.');}};});
 if(u.kind==='engineers')add('BUILD','Click a site that is laid out',()=>{ordering={text:'Click a laid-out work for the engineers to build.',click:(w     ,p     )=>{if(p&&p.kind==='work'&&p.o.built<1)giveOrder(u,{type:'build',structure:p.o.id},'Ordered to build the '+W.STRUCTS[p.o.type].label.toLowerCase()+'.');else toast('That is not a work waiting to be built.');}};});
 if(u.kind==='works')add('WORK','Click a works or a site to work it',()=>{ordering={text:'Click a works or a site.',click:(w     ,p     )=>{if(p&&p.kind==='facility'&&p.o.owner===u.team)giveOrder(u,{type:'operate',facility:p.o.id},'Ordered to work the '+p.o.label.toLowerCase()+'.');else if(p&&p.kind==='site'&&p.o.owner===u.team)giveOrder(u,{type:'harvest',site:p.o.id},'Ordered to work the site.');else toast('Click one of your own works or sites.');}};});
 add('REFIT','Back to the nearest dump to refit',()=>{const s     =W.nearestStore(war,u.team,u,true);giveOrder(u,{type:'refit',at:s?s.id:null},'Ordered back to refit.');});
 if(u.order)add('TO THE STAFF','Release this unit back to the staff\'s plans',()=>{u.order=null;u.task={type:'idle'};W.say(war,u,'Back under the staff\'s orders.');renderSide(true);});
}

/* ---- the fights: fight it, watch it, or let it run ------------------------------------------------ */

let tactical     =null;
function fight(e     ,watch     ){
 if(typeof launchOperation!=='function'){toast('The battlefield is not loaded.');return;}
 if(e.done){toast('That fight is over.');return;}
 const settings     =W.battleSettings(war,e);
 e.tactical={status:'fighting',watch:!!watch,at:war.time};
 tactical={e,war};
 paused=true;
 close();
 launchOperation((war.seed^(e.minutes*7919)^Date.now())>>>0,!!watch,settings);
 q('#warReturnText').textContent=(watch?'Watching':'Fighting')+' the fight at '+e.place+' ('+W.when(war)+'). When it is over, or whenever you like:';
 back.classList.add('on');
}
function finishTactical(){
 if(!tactical)return;
 const {e,war:w}=tactical;tactical=null;back.classList.remove('on');
 if(w!==war){openWar();return;}
 const s=window.sim;
 let out=null;
 if(s&&s.warLocale&&s.warLink&&W.readBattle){
  /* Leaving before it is decided: what was decided stands, and the war's own arithmetic finishes it. */
  out=W.readBattle(war,e,s);
  if(!s.result&&out&&out.winner==null){e.done=false;e.tactical=null;e.sides[0].broke=false;e.sides[1].broke=false;e.result=null;e.end=null;
   e.log.push({t:war.time,text:'Left before it was decided; the fight goes on.'});}
 }else{e.tactical=null;}
 save();openWar();
 if(out)toast('The fight at '+e.place+': '+(out.winner==null?'nothing decided':W.TEAMS[out.winner].name+' won')+'. Blue lost '+(out.dead[0]+out.wounded[0])+', Red '+(out.dead[1]+out.wounded[1])+'.');
}
q('#warReturnBtn').onclick=finishTactical;
/* The battle ending puts the button in the result panel too. */
setInterval(()=>{
 if(!tactical)return;
 const s=window.sim;
 if(s&&s.result&&!q('#warResultBtn')){
  const btn=el('button','primary','BACK TO THE WAR →');btn.id='warResultBtn';btn.onclick=()=>{btn.remove();finishTactical();};
  const r=q('#result .brief');if(r)r.append(btn);
 }
},700);

function toast(text     ,actions      ){
 const box=q('#wrToast');
 const t=el('div','t');t.append(el('span',null,text));
 for(const [label,fn,cls] of actions||[]){const b=el('button',cls||null,label);b.onclick=()=>{t.remove();fn();};t.append(b);}
 const x=el('button',null,'×');x.onclick=()=>t.remove();t.append(x);
 box.append(t);
 while(box.children.length>3)box.firstChild.remove();
 if(!actions)setTimeout(()=>t.remove(),6000);
}
const announced=new Set();
function watchFights(){
 const team     =war.player;
 for(const e of war.engagements){
  if(e.done||announced.has(e.id))continue;
  const mineIn=team==null||e.sides[team].units.length>0;
  if(!mineIn)continue;
  announced.add(e.id);
  const big=e.sides[0].units.length+e.sides[1].units.length>=3||e.kind==='assault';
  if(!big)continue;
  if(stopForFights)paused=true;
  toast((e.kind==='assault'?'An attack':e.kind==='ambush'?'An ambush':'A fight')+' at '+e.place+': '+e.sides[0].units.length+' Blue, '+e.sides[1].units.length+' Red unit'+(e.sides[1].units.length===1?'':'s')+'.',
   [['FIGHT IT',()=>fight(e,false),'go'],['WATCH',()=>fight(e,true)],['LET IT RUN',()=>{paused=false;renderTop();}]]);
  renderTop();
 }
}

/* ---- the panels ---------------------------------------------------------------------------------- */

const TABS=[['overview','OVERVIEW'],['economy','ECONOMY'],['logistics','HAULING'],['forces','FORCES'],['works','WORKS'],['intel','INTEL']];
function renderTop(){
 if(!war)return;
 q('#wrName').textContent='seed '+war.seed+' · '+(W.SIZES[war.size]||{}).label+(war.player!=null?' · you command '+W.TEAMS[war.player].name:' · watching');
 q('#wrClock').innerHTML=W.when(war)+'<small>'+(W.isNight(war)?'NIGHT':'DAY')+' · '+war.weather.kind+(war.result?' · OVER':'')+'</small>';
 const sp=q('#wrSpeed');sp.innerHTML='';
 const b=el('button',paused?'go':null,paused?'▶ RUN':'❚❚ PAUSE');b.title='Space';b.onclick=()=>{paused=!paused;renderTop();};sp.append(b);
 for(const [v,label,title] of [[1,'1×','a minute a second'],[10,'10×','ten minutes a second'],[60,'60×','an hour a second'],[180,'3H','three hours a second'],[360,'6H','six hours a second']]){
  const x=el('button',speed===v?'on':null,label);x.title=title+' (keys 1–5)';x.onclick=()=>{speed=v;paused=false;renderTop();};sp.append(x);
 }
 const team=war.player!=null?war.player:0;
 W.needs(war,team);const have=war._needs[team].have,target=war._needs[team].target;
 const st=q('#wrStocks');st.innerHTML='';
 const men=Object.values     (war.people).filter(p=>p.team===team&&p.state==='FIT').length;
 /* The rounds this side's rifles and guns fire, then what keeps it going. Crates; the title says rounds. */
 const rifle=W.armOf?W.armOf(team,'RIFLE').n:'r556',mg=W.armOf?W.armOf(team,'MG').n:'r762n';
 for(const [k,label] of [[rifle,null],[mg,null],['m81',null],['rations','RAT'],['fuel','FUL'],['garrison','GAR'],['steel','STL'],['concrete','CON']]){
  const I=W.ITEMS[k];if(!I)continue;
  const v=have[k]||0,low=target[k]&&v<target[k]*.4;
  const s=el('span',low?'low':null);s.innerHTML=(label||I.short)+' <b>'+(v<10?v.toFixed(1):Math.round(v))+'</b>';
  s.title=I.label+' held by '+W.TEAMS[team].name+': '+(I.perCrate?W.crateText(k,v):Math.round(v)+' crates')+(target[k]?' (the staff wants about '+Math.round(target[k])+' crates)':'');st.append(s);
 }
 const m=el('span');m.innerHTML='MEN <b>'+men+'</b>';m.title='Fit men on the roll of '+W.TEAMS[team].name+'; '+war.pool[team].length+' waiting at the railhead';st.append(m);
 const tabs=q('#wrTabs');tabs.innerHTML='';
 for(const [k,label] of TABS.concat(HOOKS.tabs.map((t     )=>[t[0],t[1]]))){const x=el('button',tab===k?'on':null,label);x.onclick=()=>{tab=k;renderTop();renderSide(true);};tabs.append(x);}
 const lay=q('#wrLayers');lay.innerHTML='';
 for(const [k,label] of [['territory','GROUND'],['roads','ROADS'],['units','UNITS'],['works','WORKS'],['resources','RESOURCES'],['flows','LORRIES'],['intel','ENEMY SEEN'],['danger','DANGER'],['labels','NAMES']]){
  const x=el('button',layers[k]?'on':null,label);x.onclick=()=>{layers[k]=!layers[k];renderTop();};lay.append(x);
 }
 const f=el('button',stopForFights?'on':null,'STOP FOR FIGHTS');f.title='Pause when a big fight involving your side begins';f.onclick=()=>{stopForFights=!stopForFights;renderTop();};lay.append(f);
}
let sideAt=0;
function renderSide(force     ){
 if(!war)return;
 const now=performance.now();if(!force&&now-sideAt<600)return;sideAt=now;
 renderSelected();
 const pane=q('#wrPane');const scroll=pane.scrollTop;pane.innerHTML='';
 const extra     =HOOKS.tabs.find((t     )=>t[0]===tab);
 if(extra)extra[2](pane,war,ctxApi);
 else ({overview:paneOverview,economy:paneEconomy,logistics:paneLogistics,forces:paneForces,works:paneWorks,intel:paneIntel}[tab]||paneOverview)(pane);
 pane.scrollTop=scroll;
}
const h=(box     ,text     )=>box.append(el('div','wr-h',text));
const row=(box     ,left     ,right     ,small      )=>{const r=el('div','wr-row');const a=el('span',null,left);if(small){a.append(el('br'));a.append(el('small',null,small));}r.append(a);if(right!=null)r.append(el('span',null,right));box.append(r);return r;};
const bar=(box     ,v     ,cls     )=>{const b=el('div','wr-bar'+(cls?' '+cls:''));const i=el('i');i.style.width=Math.round(Math.max(0,Math.min(1,v))*100)+'%';b.append(i);box.append(b);};
function paneOverview(box     ){
 const team     =war.player;
 if(war.result){h(box,'THE WAR IS OVER');box.append(el('p',null,war.result.why+' ('+W.when({time:war.result.t})+')'));}
 h(box,'THE GROUND');
 for(const t of [0,1]){
  const n     =war.regions.filter((r     )=>r.owner===t).length,tot     =war.regions.length;
  row(box,W.TEAMS[t].name+' holds '+n+' of '+tot+' regions',Math.round(n/tot*100)+'%');bar(box,n/tot,t?'red':null);
 }
 h(box,'LOSSES');
 for(const t of [0,1])row(box,W.TEAMS[t].name,war.stats.killed[t]+' killed · '+war.stats.wounded[t]+' wounded',war.stats.convoysLost[t]+' lorries lost · '+war.stats.sabotage[t]+' raids that came off · '+war.stats.built[t]+' works built');
 if(team!=null){
  h(box,'WHAT THE STAFF DECIDES FOR YOU');
  for(const [k,label,title] of [['front','The front: garrisons, attacks, mortars','Untick to place every combat unit yourself'],['logistics','Hauling: every lorry','Untick to send the lorries yourself'],['works','Building: engineers and what they build','Untick to lay out and assign every work yourself'],['production','The works: who works what','Untick to put the works parties to work yourself'],['raids','Raids and patrols','Untick to send raiders and patrols yourself']]){
   const c=el('label','wr-check');const i=el('input');i.type='checkbox';i.checked=!!war.delegate[k];i.onchange=()=>{war.delegate[k]=i.checked;save();};c.title=title;c.append(i,el('span',null,label));box.append(c);
  }
  const op     =war.ops&&war.ops[team];
  h(box,'THE STAFF\'S PLAN');
  if(op)row(box,'Attack on '+op.name+': '+op.phase,op.units.length+' units',op.strength+' against an estimated '+op.believed);
  else box.append(el('div','wr-mute','No attack being prepared. Mark ground in the selection panel to ask for one.'));
 }
 h(box,'FIGHTS NOW');
 const live     =war.engagements.filter((e     )=>!e.done);
 if(!live.length)box.append(el('div','wr-mute','Quiet.'));
 for(const e of live){
  const r=row(box,(e.kind==='assault'?'Attack':e.kind==='ambush'?'Ambush':'Fight')+' at '+e.place,e.minutes+' min',e.sides[0].units.length+' Blue v '+e.sides[1].units.length+' Red · lost '+e.sides[0].lost+' / '+e.sides[1].lost);
  r.style.cursor='pointer';r.onclick=()=>{sel={kind:'fight',o:e};view.cx=e.x;view.cy=e.y;renderSide(true);};
 }
 h(box,'NEWS');
 const feed=el('div','wr-feed');
 for(const ev of war.events.filter((ev     )=>team==null||ev.team==null||ev.team===team).slice(0,60)){
  const d=el('div');d.append(el('span','k '+ev.kind,ev.kind.toUpperCase()));d.append(document.createTextNode(W.when({time:ev.t}).replace('Day ','D')+' — '+ev.text));
  if(ev.at){d.style.cursor='pointer';d.onclick=()=>{view.cx=ev.at.x;view.cy=ev.at.y;if(view.scale<.06)view.scale=.08;};}
  feed.append(d);
 }
 box.append(feed);
}
function paneEconomy(box     ){
 const team     =war.player!=null?war.player:0;
 const need     =W.needs(war,team),have     =war._needs[team].have,target     =war._needs[team].target;
 h(box,'WHAT '+W.TEAMS[team].name.toUpperCase()+' HAS, AND WANTS');
 const g=el('div','wr-grid');
 for(const x of ['ITEM','','HELD','MADE'])g.append(el('span','hd',x));
 for(const k of W.ITEM_KEYS){
  const it=W.ITEMS[k];
  /* Rounds the other side's weapons fire are not this side's concern, unless it holds some. */
  if(it.group==='ammo'&&W.usesNature&&!W.usesNature(team,k)&&!(have[k]>.05))continue;
  const made     =war.stats.produced[k]?war.stats.produced[k][team]:0;
  const name=el('span',null,it.label);if(it.perCrate)name.title=it.perCrate.toLocaleString('en')+' '+(it.unit||'rounds')+' a crate'+(it.note?'. '+it.note:'');
  g.append(name);
  const b=el('span');const n=need[k]||0;bar(b,1-Math.min(1,n),n>.6?'red':n<.15?'ok':null);g.append(b);
  const h=have[k]||0;
  g.append(el('span',null,(h<10&&h%1?h.toFixed(1):String(Math.round(h)))+(target[k]?'/'+Math.round(target[k]):'')+(it.perCrate&&h>0?' · '+Math.round(h*it.perCrate).toLocaleString('en'):'')));
  g.append(el('span',null,made?(made<10?made.toFixed(1):String(Math.round(made))):'·'));
 }
 box.append(g);
 box.append(el('div','wr-mute','Crates held / the staff\'s target · and for rounds, how many that is. A crate is about 100 kg: 5,000 rounds of 5.56, 2,200 of linked 7.62, 16 mortar bombs, 4 tank rounds.'));
 h(box,'THE WORKS');
 for(const f of war.facilities.filter((f     )=>f.owner===team)){
  const K=W.FACILITIES[f.kind];if(!K.recipes.length)continue;
  const crew     =W.crewAt(war,f);
  const r     =row(box,f.label+' · '+W.townName(war,f.town),crew>0?'MAKING '+(f.recipe||'').toUpperCase():'NO CREW',(f.starved?'Short of what it needs for '+f.starved+'. ':'')+'Made '+f.made+'. Yard: '+(Object.entries     (f.stock).filter(([k,v])=>v>=1).map(([k,v])=>Math.round(v       )+' '+k).join(', ')||'empty'));
  if(K.recipes.length>1&&war.player===team){
   const sel2=el('select');for(const rc of [{key:''},...W.recipesFor(f)]){const o=el('option',null,rc.key?'make '+rc.key:'as the staff decides');o.value=rc.key;if((f.priority||'')===rc.key)o.selected=true;sel2.append(o);}
   sel2.onchange=()=>{f.priority=sel2.value||null;save();};r.append(sel2);
  }
  r.style.cursor='pointer';r.onclick=(e     )=>{if(e.target.tagName==='SELECT'||e.target.tagName==='OPTION')return;sel={kind:'facility',o:f};view.cx=f.x;view.cy=f.y;renderSide(true);};
 }
 h(box,'THE SITES');
 const map     =W.mapOf(war);
 for(const s of war.sites.filter((s     )=>s.owner===team)){
  const ms=map.sites[s.id],K=W.SITE_KINDS[ms.kind];const crew     =W.crewAt(war,s);
  const r=row(box,ms.name,crew>0?'WORKED':'idle',K.label+' · '+Math.round(W.total(s))+' crates waiting · yields '+K.yields+' ×'+ms.rich);
  r.style.cursor='pointer';r.onclick=()=>{sel={kind:'site',o:s};view.cx=s.x;view.cy=s.y;renderSide(true);};
 }
}
function paneLogistics(box     ){
 const team     =war.player!=null?war.player:0;
 const lorries     =war.units.filter((u     )=>u.team===team&&u.kind==='lorry'&&!u.gone);
 h(box,'LORRIES ('+lorries.length+')');
 const M     =war.memory[team];
 row(box,'Delivered so far',Math.round(war.stats.delivered[team])+' crates');
 row(box,'Lost on the roads',war.stats.convoysLost[team]+' lorries');
 for(const u of lorries){
  const t=u.task||{};
  const what=t.type==='haul'?(t.phase==='load'?'to load ':'delivering ')+Object.entries(t.items||{}).map(([k,v])=>Math.round(v       )+' '+(W.ITEMS[k]?W.ITEMS[k].short||k:k)).join(', '):t.type;
  const r=row(box,u.name,what,(u.intent||'')+' · fuel '+(u.vehicle?u.vehicle.fuel.toFixed(1):'-'));
  r.style.cursor='pointer';r.onclick=()=>{sel={kind:'unit',o:u};view.cx=u.x;view.cy=u.y;renderSide(true);};
 }
 h(box,'WHAT IS WANTED, WHERE');
 const reqs     =W.requests(war,team).sort((a     ,b     )=>b.priority-a.priority).slice(0,30);
 for(const r2 of reqs)row(box,Math.round(r2.qty)+' '+W.ITEMS[r2.item].label.toLowerCase(),'×'+r2.priority.toFixed(1),'to '+(r2.to.type?W.STRUCTS[r2.to.type].label:r2.to.label)+' at '+W.placeName(war,r2.to));
 h(box,'GROUND THAT HAS COST LORRIES');
 const n=Object.keys(M.danger).length;
 box.append(el('div','wr-mute',n?n+' stretches of road are being driven round (the DANGER layer shows them).':'None yet.'));
}
function paneForces(box     ){
 const team     =war.player!=null?war.player:0;
 const kinds=Object.keys(W.KINDS);
 for(const k of kinds){
  const us     =war.units.filter((u     )=>u.team===team&&u.kind===k&&!u.gone);if(!us.length)continue;
  h(box,W.KINDS[k].label.toUpperCase()+'S ('+us.length+')');
  for(const u of us){
   const n     =W.fit(war,u);
   const r=row(box,u.name+(u.order?' ★':''),n+'/'+W.KINDS[k].men,(u.engaged?'IN A FIGHT · ':'')+(u.intent||u.task.type)+' · heart '+Math.round(u.morale*100)+'% · tired '+Math.round(u.fatigue*100)+'%'+(u.hunger>12?' · HUNGRY':'')+(u.wounded.length?' · '+u.wounded.length+' wounded with it':''));
   r.style.cursor='pointer';r.onclick=()=>{sel={kind:'unit',o:u};view.cx=u.x;view.cy=u.y;if(view.scale<.06)view.scale=.08;renderSide(true);};
  }
 }
 h(box,'THE RAILHEAD');
 row(box,'Men waiting for a unit',String(war.pool[team].length),'Drafted '+war.draft[team].arrived+' of '+war.draft[team].limit+'; new units are formed when there are weapons for them.');
 row(box,'In hospital',String((war.hospital||[[],[]])[team].length));
}
function paneWorks(box     ){
 const team     =war.player;
 if(team!=null){
  h(box,'LAY OUT A WORK');
  box.append(el('div','wr-mute','Choose, then click your own ground. Engineers build it when the stores arrive; garrisons beside it dig trenches and wire themselves.'));
  const acts=el('div','wr-actions');
  for(const k of ['trench','wire','bunker','pillbox','mines','atpit','tanktrap','aa','dump','hq','hospital','watch']){
   const K=W.STRUCTS[k];const b     =el('button',placing===k?'on':null,K.label.toUpperCase());
   b.title=K.note+' Needs '+(Object.entries(K.cost).map(([i,n])=>n+' '+i).join(', ')||'nothing but labour')+'; '+K.labour+' engineer-hours; upkeep '+K.upkeep+' garrison a day.';
   b.onclick=()=>{placing=placing===k?null:k;renderSide(true);};acts.append(b);
  }
  box.append(acts);
 }
 const t=team!=null?team:0;
 h(box,'BEING BUILT');
 for(const s of war.structures.filter((s     )=>s.team===t&&s.built<1)){
  const needs=W.stillNeeds(s);
  const r     =row(box,W.STRUCTS[s.type].label+' at '+W.placeName(war,s),Math.round(s.built*100)+'%',Object.keys(needs).length?'waiting for '+Object.entries(needs).map(([k,v])=>Math.round(v       )+' '+k).join(', '):'stores here; needs engineers');
  r.style.cursor='pointer';r.onclick=()=>{sel={kind:'work',o:s};view.cx=s.x;view.cy=s.y;renderSide(true);};
 }
 h(box,'STANDING');
 const upkeep     =war.structures.filter((s     )=>s.team===t&&s.built>=1).reduce((a     ,s     )=>a+(W.STRUCTS[s.type].upkeep||0),0);
 row(box,'Upkeep',upkeep.toFixed(1)+' garrison a day','Paid each night out of the dumps and bunkers in reach; what is not paid for decays.');
 for(const s of war.structures.filter((s     )=>s.team===t&&s.built>=1).sort((a     ,b     )=>W.worth(a)-W.worth(b)).slice(0,40)){
  const r     =row(box,W.STRUCTS[s.type].label+' at '+W.placeName(war,s),Math.round(W.worth(s)*100)+'%',(s.unpaid?'unpaid '+s.unpaid+' day'+(s.unpaid>1?'s':'')+' · ':'')+(W.STRUCTS[s.type].storage?Math.round(W.total(s))+' crates held':''));
  r.style.cursor='pointer';r.onclick=()=>{sel={kind:'work',o:s};view.cx=s.x;view.cy=s.y;renderSide(true);};
 }
}
function paneIntel(box     ){
 const team     =war.player!=null?war.player:0;
 h(box,'WHAT '+W.TEAMS[team].name.toUpperCase()+' KNOWS OF THE OTHER SIDE');
 const k     =W.known(war,team,W.SEE.stale);
 const by     ={};for(const c of k)by[c.kind]=(by[c.kind]||0)+1;
 row(box,'Units seen in the last 12 hours',String(k.length),Object.entries(by).map(([a,b])=>b+' '+a).join(', '));
 row(box,'Their works known',String(Object.keys(war.picture[team].structures).length));
 h(box,'WHAT THE STAFF HAS LEARNED');
 const M     =war.memory[team];
 if(!M.learned.length)box.append(el('div','wr-mute','Nothing yet: it learns from what its attacks cost and where it loses lorries.'));
 for(const l of M.learned.slice(0,20))row(box,l.text,null,W.when({time:l.t}));
 h(box,'HOW IT FIGHTS NOW');
 const D     =war.doctrine[team];
 row(box,'Attacks when it believes it has',D.attackRatio.toFixed(1)+' : 1');
 row(box,'Holds with',D.holdRatio.toFixed(1)+' : 1 against the threat');
 row(box,'Its attacks',M.attacks.length+' made',M.attacks.slice(-5).map((a     )=>a.name+(a.ok?' taken':' failed')+' ('+Math.round(a.lost*100)+'% lost)').join('; '));
 row(box,'Raids',M.sabotage.done+' came off of '+M.sabotage.tried+' tried');
}
function renderSelected(){
 const box=q('#wrSel');box.innerHTML='';
 if(!sel||!war)return;
 const o=sel.o;
 const title=el('div','wr-h');box.append(title);
 const actions=el('div','wr-actions');
 if(sel.kind==='unit'){
  const u=o,K=W.KINDS[u.kind];
  title.textContent=(u.team!=null?W.TEAMS[u.team].name.toUpperCase()+' · ':'')+K.label.toUpperCase();
  row(box,u.name,W.fit(war,u)+'/'+K.men+' fit',u.intent||u.task.type);
  row(box,'Heart · tired · hungry',Math.round(u.morale*100)+'% · '+Math.round(u.fatigue*100)+'% · '+Math.round(u.hunger)+'h');
  row(box,'Carrying',Object.entries     (u.stock).filter(([k,v])=>v>=.05).map(([k,v])=>v.toFixed(1)+' '+(W.ITEMS[k]?W.ITEMS[k].label.toLowerCase():k)).join(', ')+(W.cargoOf(u)?' · cargo '+Object.entries     (u.cargo).filter(([k,v])=>v>=.05).map(([k,v])=>W.crateText(k,v)).join(', '):''));
  if(u.vehicle)row(box,'Vehicle',Math.round(u.vehicle.hp)+' hp · fuel '+u.vehicle.fuel.toFixed(1));
  /* What every weapon in it has left: magazines, belts, rounds in the racks. */
  if(W.ammoReport){
   const rep=W.ammoReport(war,u);
   if(rep.length){const hd=el('div','wr-h','AMMUNITION');box.append(hd);
    for(const r of rep){const line=el('div','wr-ammo');line.textContent=r.text;if(r.full&&r.rounds<r.full*.35)line.classList.add('low');box.append(line);}}
  }
  const men=el('div','wr-mute');men.style.marginTop='5px';
  men.textContent=W.men(war,u).map((p     )=>p.name+' ('+p.role.toLowerCase()+(p.state!=='FIT'?', '+p.state.toLowerCase():W.manAmmo?' — '+W.manAmmo(war,u,p).text:'')+')').join(' · ');box.append(men);
  if(u.log&&u.log.length){const l=el('div','wr-mute');l.style.marginTop='4px';l.textContent=u.log.slice(0,4).map((x     )=>W.clock({time:x.t})+' '+x.text).join(' — ');box.append(l);}
  if(mine(u))orderButtons(u,actions);
  /* What other screens add to a unit's panel (war-visit-ui.js: SEE THEM). */
  for(const f of HOOKS.unit)try{f(u,actions,war,ctxApi);}catch(e){console.warn('Cinderline war: unit hook',e);}
 }else if(sel.kind==='contact'){
  title.textContent='SEEN: '+W.TEAMS[1-war.player].name.toUpperCase()+' '+(W.KINDS[o.kind]?.label||o.kind).toUpperCase();
  row(box,'Last seen',Math.round(o.age/60)+' h '+Math.round(o.age%60)+' min ago',W.placeName(war,o)+' · about '+o.men+' men'+(o.moving?', moving':''));
 }else if(sel.kind==='work'){
  const K=W.STRUCTS[o.type];
  title.textContent=W.TEAMS[o.team].name.toUpperCase()+' · '+K.label.toUpperCase();
  row(box,W.placeName(war,o),o.built<1?Math.round(o.built*100)+'% built':Math.round(W.worth(o)*100)+'% sound');
  box.append(el('div','wr-mute',K.note));
  if(K.storage)row(box,'Holds',Object.entries     (o.stock).filter(([k,v])=>v>=.05).map(([k,v])=>W.crateText(k,v)).join(', ')||'nothing');
  if(o.casualties&&o.casualties.length)row(box,'Wounded waiting here',String(o.casualties.length));
  if(o.built<1)row(box,'Still wants',Object.entries(W.stillNeeds(o)).map(([k,v])=>Math.round(v       )+' '+k).join(', ')||'engineers');
  if(o.why)box.append(el('div','wr-mute','Why: '+o.why));
  if(mine(o)&&o.built<1){const b=el('button','warn','CANCEL');b.onclick=()=>{o.remove=true;W.sweep(war);sel=null;renderSide(true);};actions.append(b);}
 }else if(sel.kind==='facility'){
  title.textContent=(o.owner>=0?W.TEAMS[o.owner].name.toUpperCase()+' · ':'')+o.label.toUpperCase();
  row(box,W.townName(war,o.town),W.crewAt(war,o)>0?'working':'no crew');
  const K=W.FACILITIES[o.kind];
  for(const rc of W.recipesFor(o))row(box,'Makes '+(W.ITEMS[rc.key]?W.ITEMS[rc.key].label:rc.key),Object.entries     (rc.in).map(([k,v])=>v+' '+k).join(' + ')+' → '+(rc.vehicle?'a '+rc.vehicle:Object.entries     (rc.out).map(([k,v])=>W.ITEMS[k]&&W.ITEMS[k].perCrate?v+' crates ('+(v*W.ITEMS[k].perCrate).toLocaleString('en')+' '+(W.ITEMS[k].unit||'rds')+')':v+' '+k).join(', ')));
  row(box,'Yard',Object.entries     (o.stock).filter(([k,v])=>v>=.05).map(([k,v])=>W.crateText(k,v)).join(', ')||'empty');
 }else if(sel.kind==='site'){
  const ms=W.mapOf(war).sites[o.id],K=W.SITE_KINDS[ms.kind];
  title.textContent=(o.owner>=0?W.TEAMS[o.owner].name.toUpperCase()+' · ':'')+K.label.toUpperCase();
  row(box,ms.name,'×'+ms.rich,'A full works party gets '+(K.rate*ms.rich).toFixed(1)+' crates of '+K.yields+' an hour out of it.');
  row(box,'Waiting to be hauled',Math.round(W.total(o))+' crates');
 }else if(sel.kind==='bridge'){
  title.textContent='BRIDGE';
  row(box,W.placeName(war,sel.at),o.hp>0?'standing':'BLOWN',(W.mapOf(war).bridges[o.id].rail?'Road and rail. ':'')+(o.blownBy!=null?'Blown by '+W.TEAMS[o.blownBy].name+' on '+W.when({time:o.blownAt})+'.':''));
 }else if(sel.kind==='town'){
  const t=sel.at;
  title.textContent=(t.kind==='city'?'CITY':t.kind==='works'?'WORKS TOWN':t.kind.toUpperCase())+' · '+t.name.toUpperCase();
  row(box,o.owner>=0?'Held by '+W.TEAMS[o.owner].name:'Held by nobody',null,t.capital!=null?'The railhead of '+W.TEAMS[t.capital].name+': lose it and the war is lost.':'');
 }else if(sel.kind==='fight'){
  const e=o;
  title.textContent=(e.kind==='assault'?'AN ATTACK':e.kind==='ambush'?'AN AMBUSH':'A FIGHT')+' · '+e.place.toUpperCase();
  for(const t of [0,1]){const f=e.sides[t].fired||{};row(box,W.TEAMS[t].name+': '+e.sides[t].units.map((id     )=>W.unit(war,id)?.name).filter(Boolean).join(', '),'lost '+e.sides[t].lost,
   Object.keys(f).length?'Fired '+Object.entries     (f).filter(([k,v])=>v>=1).sort((a,b)=>b[1]-a[1]).map(([k,v])=>Math.round(v       ).toLocaleString('en')+' '+(W.ITEMS[k]?W.ITEMS[k].label:k)).join(', '):'');}
  const l=el('div','wr-mute');l.textContent=e.log.slice(-4).map((x     )=>W.clock({time:x.t})+' '+x.text).join(' — ');box.append(l);
  if(!e.done){
   const f=el('button','go','FIGHT IT');f.title='Fight it out on this ground, commanding '+(war.player!=null?W.TEAMS[war.player].name:'Blue');f.onclick=()=>fight(e,false);actions.append(f);
   const w=el('button',null,'WATCH');w.onclick=()=>fight(e,true);actions.append(w);
  }
 }else if(HOOKS.select[sel.kind]){
  HOOKS.select[sel.kind](box,sel,actions,war,ctxApi,title);
 }else if(sel.kind==='region'){
  const R=war.regions[o.id],g=W.mapOf(war).regions[o.id];
  title.textContent='GROUND · '+g.name.toUpperCase();
  row(box,R.owner>=0?'Held by '+W.TEAMS[R.owner].name:'Held by nobody',R.contested?'CONTESTED':'',war.inSupply&&war.player!=null&&R.owner===war.player?(war.inSupply[war.player][o.id]?'In supply':'CUT OFF from the railhead'):'');
  if(war.player!=null&&R.owner!==war.player){
   const b=el('button',war.marks&&war.marks[war.player]&&war.marks[war.player].attack===o.id?'on':null,'ASK THE STAFF TO TAKE IT');
   b.onclick=()=>{war.marks=war.marks||[{},{}];war.marks[war.player].attack=war.marks[war.player].attack===o.id?null:o.id;W.news(war,war.player,'plan','The commander wants '+g.name+' taken.');renderSide(true);};actions.append(b);
  }
 }
 const close2=el('button',null,'×');close2.title='Esc';close2.onclick=()=>{sel=null;renderSide(true);};actions.append(close2);
 box.append(actions);
}

/* ---- the new-war box ----------------------------------------------------------------------------- */

function newWarBox(){
 const host=q('.wr-map');
 const wrap=el('div','wr-new');
 const b=el('div','box');wrap.append(b);
 b.append(el('h2',null,'A new war'));
 b.append(el('p',null,'Two armies on a front of their own: towns, rivers and bridges, roads and a railway, the places things come out of the ground and the works that make them into a war. Every unit is doing something: holding, building, hauling, digging, working the steelworks, raiding behind the line. Leave the command to the staff and watch, or take any of it yourself — and fight any engagement out on the ground where it happens.'));
 const field=(label     ,node     )=>{const l=el('label');l.append(el('span',null,label),node);b.append(l);return node;};
 const mk=(opts     )=>{const s=el('select');for(const [v,t] of opts){const o=el('option',null,t);o.value=v;s.append(o);}return s;};
 const size=field('The front',mk(Object.entries     (W.SIZES).map(([k,v])=>[k,v.label])));size.value='standard';
 const scale=field('The armies',mk([['light','Light: about 150 men a side'],['standard','Standard: about 250 a side'],['heavy','Heavy: about 400 a side']]));scale.value='standard';
 /* The two armies (Factions 4.3). */
 /* The armies a war can carry (The Foundry 7.0.20: held out of The War; machines-mind.js). */
 const SF=window.CinderSim&&CinderSim.Simulation,FL=SF&&SF.factionListFor?SF.factionListFor('war'):SF&&SF.factionList?SF.factionList():[];
 const west=FL.length?field('The west',mk(FL.map((f     )=>[f.key,f.name+' — '+f.line]))):null;if(west)west.value=window.CinderColours?CinderColours.mine():'coalition';
 const east=FL.length?field('The east',mk(FL.map((f     )=>[f.key,f.name+' — '+f.line]))):null;if(east)east.value=window.CinderColours?CinderColours.rival(CinderColours.mine()):'federation';
 const side=field('You',mk([['0','Command the west'],['1','Command the east'],['none','Watch: both sides run by their staffs']]));
 const air=field('Air support',mk([['airfields','Airfields on both sides'],['carrier','Blue carrier group and airfields'],['none','No aircraft']]));
 const drones=field('Drones in its fights',mk([['1','A few: reconnaissance'],['2','Many: reconnaissance, bombers and FPVs'],['3','Saturated'],['0','None']]));
 const seed=field('Seed',el('input'));seed.placeholder='random';seed.size=10;
 const acts=el('div','wr-actions');
 const go=el('button','go','BEGIN THE WAR');
 go.onclick=()=>{
  const opts     ={size:size.value,scale:scale.value,air:air.value,player:side.value==='none'?null:+side.value,
   factions:west&&east?[west.value,east.value]:undefined,drones:+drones.value};
  if(seed.value.trim())opts.seed=Number(seed.value)>>>0;
  go.disabled=true;go.textContent='MAKING THE GROUND…';
  setTimeout(()=>{setWar(W.newWar(opts));wrap.remove();paused=true;renderTop();toast('Day one, dawn. Press RUN (or Space) when you are ready; the staff has its orders.');},30);
 };
 acts.append(go);
 if(war){const c=el('button',null,'CANCEL');c.onclick=()=>wrap.remove();acts.append(c);}
 b.append(acts);
 host.append(wrap);
}

/* ---- running ------------------------------------------------------------------------------------- */

let last=performance.now(),acc=0;
function frame(now     ){
 const dt=Math.min(.25,(now-last)/1000);last=now;
 if(open&&war){
  if(!paused&&!war.result&&!(window.CinderAirView&&CinderAirView.holding&&CinderAirView.holding())){
   acc+=dt*speed;
   const n=Math.min(Math.floor(acc),Math.max(30,speed/10));
   if(n>=1){W.step(war,n);acc-=n;watchFights();renderTop();}
   if(Date.now()-lastAutosave>15000){lastAutosave=Date.now();save();}
  }
  draw();renderSide(false);
  for(const f of HOOKS.frame)try{f(war,dt,paused,speed);}catch(e){console.warn('war frame',e);}
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function openWar(){
 open=true;screen.classList.remove('hidden');
 if(typeof window.paused!=='undefined')try{window.paused=true;}catch(e){}
 if(!war)war=load();
 if(war){fit();requestAnimationFrame(()=>requestAnimationFrame(fit));renderTop();renderSide(true);}
 else{renderTop();newWarBox();}
}
function close(){open=false;screen.classList.add('hidden');save();}
q('#wrClose').onclick=close;
q('#wrNew').onclick=newWarBox;
q('#wrExport').onclick=exportWar;
q('#wrImport').onclick=importWar;
addEventListener('resize',()=>{if(open)draw();});

/* What the other screens of the war may use: the panel helpers, the selection, the clock. */
const ctxApi     ={el,h,row,bar,toast,save,
 select(o     ,kind     ,at     ){sel={kind:kind||'unit',o,at};renderSide(true);},
 center(p     ,scale     ){view.cx=p.x;view.cy=p.y;if(scale)view.scale=Math.max(view.scale,scale);},
 order:(u     ,task     ,text     )=>giveOrder(u,task,text),
 ordering(text     ,click     ){ordering={text,click};},
 get paused(){return paused;},set paused(v){paused=!!v;renderTop();},
 get speed(){return speed;},set speed(v){speed=v;renderTop();},
 get view(){return view;},get tab(){return tab;},set tab(v){tab=v;renderTop();renderSide(true);},
 refresh(){renderTop();renderSide(true);},mine:(o     )=>mine(o),
 /* Move the war on by `n` minutes from outside the screen's own clock (the air viewer sets the pace while
    it is watched): the fights that start are announced as they would be. */
 advance(n     ){if(!war||war.result)return;W.step(war,n);watchFights();renderTop();}};
window.CinderWarUI={isOpen:()=>open,open:openWar,close,war:()=>war,setWar,fight,finishTactical,hooks:HOOKS,api:ctxApi,
 /* Show something in the selection panel (and put the map on it): for the other screens that point at the
    war — the city view, the air arm, the special missions — and for tests. */
 select(o     ,kind     ,at     ){sel={kind:kind||'unit',o,at};if(o&&o.x!=null){view.cx=o.x;view.cy=o.y;}renderSide(true);},
 redraw(){draw();renderTop();renderSide(true);},view:()=>view,toast:(t     ,a     )=>toast(t,a)};
})();
