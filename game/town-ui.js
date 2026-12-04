/* GENERATED from src/town-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-ui.js — G's (STAGE2-PLAN.md §5.4; living-generator.md §15): the grown town read on the map. Browser only.

   The overlay (Y turns it on and off, on a grown town's window): every raised building tinted by the era it was built in
   (before 1900, the gridiron to 1919, the twenties and thirties, the post-war ranches, the cul-de-sacs, the 2000s), and
   each neighbourhood's ways in at its gates: red where a pocket has one or two (a court the police can close with two
   cars), amber where it has more (the old grid, which cannot be closed). The same tints on the minimap. The inspect card
   of a man indoors names the house he is in: its address, when and what it was built as, its walls, its storeys and the
   room. Drawn through draw-layers.js; it reads the battle and never writes it. */
(function(){
'use strict';
const S=typeof window!=='undefined'&&window.CinderSim&&CinderSim.Simulation;
if(!S)return;
const UI={on:false};
S.townUi=UI;
const ERA=[[1900,'#b65a36','before 1900'],[1920,'#cf8f3c','1900-19'],[1946,'#cdb94a','1920-45'],[1970,'#76a85a','1946-69'],[2000,'#4b90b2','1970-99'],[1e9,'#8d6fc4','2000 on']];
const eraCol=(y     )=>{for(const [t,c] of ERA)if(y<t)return c;return'#999';};
const grown=(sim     )=>sim&&sim.mapStyle==='GROWN';
addEventListener('keydown',e=>{
 if(e.code!=='KeyY'||e.ctrlKey||e.metaKey||e.altKey)return;
 const t     =e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
 UI.on=!UI.on;
});
const pt=(view     ,x     ,y     )=>{const p=view.project(x,y,0);return Array.isArray(p)?{x:p[0],y:p[1]}:p;};
/* draw-layers.js loads after this file (index.html): register once every script is in. */
const register=()=>{if(!S.drawLayers||S.drawLayers.names().includes('town'))return;S.drawLayers.register('town',{order:-5,
 map2d(ctx     ,sim     ,view     ){
  if(!UI.on||!grown(sim))return;
  ctx.globalAlpha=.38;
  for(const b of sim.buildings){
   if(b.era==null)continue;
   const a=pt(view,b.x-b.w/2,b.y-b.d/2),c=pt(view,b.x+b.w/2,b.y+b.d/2);
   ctx.fillStyle=eraCol(b.era);ctx.fillRect(Math.min(a.x,c.x),Math.min(a.y,c.y),Math.abs(c.x-a.x),Math.abs(c.y-a.y));
  }
  const W=sim._townWindow,plan=W&&W.plan;
  if(plan&&plan.pockets){
   ctx.globalAlpha=.9;
   for(const p of plan.pockets){
    const few=(p.entrances||[]).length<=2;
    for(const g of p.entrances||[]){
     const x=g[0]-W.rect.x,y=g[1]-W.rect.y;if(x<0||y<0||x>sim.map.w||y>sim.map.h)continue;
     const q=pt(view,x,y);ctx.fillStyle=few?'#e04848':'#f0c850';ctx.beginPath();ctx.arc(q.x,q.y,few?5:3.5,0,Math.PI*2);ctx.fill();
    }
   }
  }
  /* the key */
  ctx.globalAlpha=.85;ctx.font='11px sans-serif';ctx.textBaseline='middle';
  let y=14;for(const [,c,label] of ERA){ctx.fillStyle=c;ctx.fillRect(10,y-5,10,10);ctx.fillStyle='#e8e4da';ctx.fillText(label,24,y);y+=14;}
  ctx.fillStyle='#e04848';ctx.beginPath();ctx.arc(15,y,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e8e4da';ctx.fillText('a pocket with one or two ways in',24,y);y+=14;
  ctx.fillStyle='#f0c850';ctx.beginPath();ctx.arc(15,y,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e8e4da';ctx.fillText('a way into a pocket with more (Y hides this)',24,y);
 },
 minimap(mc     ,sim     ,view     ){
  if(!UI.on||!grown(sim)||!view)return;
  mc.globalAlpha=.6;
  for(const b of sim.buildings){if(b.era==null)continue;mc.fillStyle=eraCol(b.era);mc.fillRect((b.x-b.w/2)*view.sx,(b.y-b.d/2)*view.sy,Math.max(1,b.w*view.sx),Math.max(1,b.d*view.sy));}
 },
 card(sim     ,id     ){
  if(!grown(sim))return null;
  const u=sim.unitById?sim.unitById(id):null;if(!u)return null;
  const q=sim.roomAt?sim.roomAt(u):null,b=q&&q.b;if(!b||b.planId==null)return null;
  const what=(b.era?'built '+b.era+', ':'')+(b.type||b.kind)+', '+(b.walls||b.material)+' walls'+(b.storeys>1?', '+b.storeys+' storeys':'');
  return[(b.address?'At '+b.address:'In a building of the town')+(q.room&&q.room.label?' (the '+q.room.label+')':''),what];
 }
});};
if(S.drawLayers)register();else if(typeof document!=='undefined'&&document.readyState==='loading')addEventListener('DOMContentLoaded',register);else setTimeout(register,0);
})();
