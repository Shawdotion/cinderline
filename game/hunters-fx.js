/* GENERATED from src/hunters-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — drawing a hunt. Read-only: nothing here changes any state.

   The man being hunted carries a ring and a mark while the hunt is on, so he can be found on a full
   screen; the hide is a faint dotted ring on the ground; a man who has been taken is drawn hooded — a dark
   sack over his head — and, until he is off the field, led by the man ahead of him. A darted man going under
   sways a little where he stands. The operators themselves are drawn by extraction-fx.js. */
(function(){
'use strict';
if(typeof appendTacticalEntries!=='function')return;
const previous=appendTacticalEntries;
const MARK='#6f8a7c',HOT='#a5634f';
function reticle(x     ,y     ,z     ,r     ,colour     ){
 const p=project(x,y,z);
 ctx.save();
 try{
  ctx.strokeStyle=colour;ctx.lineWidth=1.4;ctx.globalAlpha=.85;
  ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r*.55,p.y+Math.sin(a)*r*.55);ctx.lineTo(p.x+Math.cos(a)*r*1.35,p.y+Math.sin(a)*r*1.35);ctx.stroke();}
 }finally{ctx.restore();}
}
appendTacticalEntries=function(entries     ){
 previous(entries);
 const H=sim&&sim.hunt;
 if(!H)return;
 const marks=!window.CinderDisplay||CinderDisplay.on('recovery');
 const A=window.CinderGL&&CinderGL.active&&CinderGL.api;
 for(const t of H.tasks){
  const u=sim.entity?sim.entity(t.targetId):null;
  if(!u||u.editorRemoved)continue;
  const ground=sim.heightAt?.(u.x,u.y)||0;
  /* The hood, on a man taken. */
  if(u.hooded&&A){
   const top=ground+(u.posture==='prone'||u.sedated?.32:1.62);
   entries.push({depth:project(u.x,u.y).y+2,draw:()=>A.disc(u.x,u.y,top,.15,1.6,A.col('#2c2a24'),1,4)});
  }
  if(!t.open||!marks)continue;
  entries.push({depth:project(u.x,u.y,ground).y+150,draw:()=>{
   reticle(u.x,u.y,ground+2.1,Math.max(5,scale()*.5),t.compromised?HOT:MARK);
   if(typeof label==='function')label(u.x,u.y-2.6,'◎ '+t.detachment+' · '+t.state,t.compromised?HOT:MARK,8);
  }});
  if(t.hide&&(t.state==='STALKING'||t.state==='WATCHING')){
   const h=t.hide;
   entries.push({depth:-9e5,draw:()=>{
    ctx.save();try{ctx.setLineDash([2,4]);ring(h.x,h.y,3.2,MARK+'88');ctx.setLineDash([]);if(typeof label==='function')label(h.x,h.y-3.6,'HIDE','#587366',7);}finally{ctx.restore();}
   }});
  }
 }
};
})();
