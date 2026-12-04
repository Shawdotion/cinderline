/* GENERATED from src/ways-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ways 7.8 — the ground as your side reads it, drawn. Page only; nothing here is read by the battle.

   With V (the debug view), or S.waysModel.show, the tactical map tints the ground side 0 believes is watched, red by how many known positions
   see it (ways.js `seen`), and the ground it has learnt is dangerous, amber (`danger`); the positions it believes it is
   watched from are ringed. Drawn as one image of the fields, a pixel a cell, laid onto the ground through the page's own
   projection (which is affine on the ground, so three projected points give the transform), and made again only when
   the fields have changed. Off the debug view, or with the model off, nothing is drawn. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderDrawLayers)return;
const img=document.createElement('canvas'),ictx     =img.getContext('2d');
let drawnFor='',data     =null;
function rebuild(F     ){
 const nx=F.nx,ny=F.ny;
 if(img.width!==nx||img.height!==ny){img.width=nx;img.height=ny;data=null;}
 if(!data||data.width!==nx)data=ictx.createImageData(nx,ny);
 const px=data.data,seen=F.seen,danger=F.danger;
 for(let k=0,o=0;k<nx*ny;k++,o+=4){
  const s=seen[k],d=danger[k];
  if(!(s>0)&&!(d>0)){px[o+3]=0;continue;}
  const ws=Math.min(1,s/2),wd=Math.min(1,d/1.5);
  /* watched red, learnt amber, both toward orange; alpha by the stronger */
  px[o]=Math.round(200*ws+230*wd)/Math.max(1,ws+wd)|0;px[o+1]=Math.round(40*ws+150*wd)/Math.max(1,ws+wd)|0;px[o+2]=30;
  px[o+3]=Math.round(255*Math.min(.42,.12+.3*Math.max(ws,wd)));
 }
 ictx.putImageData(data,0,0);
}
CinderDrawLayers.register('ways',{
 order:-20,
 map2d(ctx     ,sim     ,view     ){
  /* with V (debug), or S.waysModel.show for a player who wants the fields without the debug view's rest */
  if(!(typeof debug!=='undefined'&&debug)&&!(sim&&sim.waysOn&&CinderSim.Simulation.waysModel.show))return;
  if(!sim||!sim.waysOn||!sim.waysOn()||!sim.ways||!sim.map)return;
  const W=sim.ways(),co=W.holders.get('co:0'),side=W.side[0];
  if(!(co&&co.any)&&!side.any)return;
  /* made again when the company's eyes, the walls or the second have moved on */
  const key=(co?co.at+':'+co.eyes.map((e     )=>e.v?e.v.id+'/'+e.w:'-').join(','):'')+'|'+W.version+'|'+Math.floor(sim.time);
  let eyes=co?co.eyes:[];
  if(key!==drawnFor){drawnFor=key;const F=sim.waysField(0);eyes=F.eyes;rebuild(F);}
  const P=view.project,o=P(0,0,0),ax=P(1,0,0),ay=P(0,1,0);
  ctx.save();
  ctx.setTransform(ax.x-o.x,ax.y-o.y,ay.x-o.x,ay.y-o.y,o.x,o.y);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,-W.cell/2,-W.cell/2,W.nx*W.cell,W.ny*W.cell);
  ctx.restore();
  for(const e of eyes){
   const p=P(e.x,e.y,0);
   ctx.beginPath();ctx.arc(p.x,p.y,5+4*(e.w||1),0,Math.PI*2);
   ctx.strokeStyle=e.v?'#c0392b':'#c0392b66';ctx.lineWidth=1.5;ctx.stroke();
  }
 }
});
})();
