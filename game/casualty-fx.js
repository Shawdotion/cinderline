/* GENERATED from src/casualty-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Blood on the ground, drawn.

   Until One way 7.247 this file also made it: it wrapped the battle's wounds, falls and step to lay a wounded man's
   blood where he bled, and threw its own dice for the noise he made. Both were the page's, so a battle fought headless
   had no blood on its ground and a man's cry was the page's to decide. The blood is the battle's now (ground-marks.js:
   the same rules, laid in every battle, on sim.decals), and the cry has been the battle's since The wheat 7.30.2 (cry.js:
   his pain, his mask and his breath decide it, his mates hear it, and the page plays it); the dice that stood down for it
   are gone. What is left here is the drawing: called from render() after the ground and before anything standing on
   it, from the battle's marks. Nothing here touches a battle. */

/* ------------------------------------------------------------------ drawing
   Called from render() after the ground and before anything standing on it. Uses the page's
   project()/ctx, so it must load after game.js. */
function decals(){
 if(typeof sim==='undefined'||!sim.decals||!sim.decals.length)return;
 const cl=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
 const k=scale();
 if(k<1.2)return;                                            // not legible when zoomed right out
 const view=ctx;
 view.save();
 for(let i=0;i<sim.decals.length;i++){
  const d=sim.decals[i];
  const p=project(d.x,d.y,.02);
  if(p.x<-60||p.y<-60||p.x>W+60||p.y>H+60)continue;
  const age=sim.time-d.born;
  // Fresh blood is bright and wet; it dulls and browns but does not disappear.
  const fade=cl(1-age/240,.45,1);
  const rx=d.r*k*(d.kind==='pool'?1:d.kind==='smear'?1.9:.8),ry=d.kind==='smear'?d.r*k*.33:rx*.51;
  view.globalAlpha=(d.kind==='drip'?.32:d.kind==='pool'?.5:d.kind==='smear'?.34:.38)*fade;
  view.fillStyle=d.kind==='pool'?'#5f1210':d.kind==='drip'?'#6d1c16':d.kind==='smear'?'#6a1613':'#7a1b17';
  if(d.kind==='smear'){
   view.beginPath();
   view.ellipse(p.x,p.y,rx,ry,d.angle,0,7);
   view.fill();
   continue;
  }
  let s=d.seed;
  const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  for(let b=0;b<d.blobs;b++){
   const a=d.angle+b*2.1,off=b?(rnd()*.3+.1):0;
   const bx=p.x+Math.cos(a)*off*rx,by=p.y+Math.sin(a)*off*ry;
   const br=rx*(b?.2+rnd()*.2:1);
   view.beginPath();
   view.ellipse(bx,by,br,br*.51,d.angle,0,7);
   view.fill();
  }
 }
 view.globalAlpha=1;
 view.restore();
}
               