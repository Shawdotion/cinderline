/* GENERATED from src/surface-lighting-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Deferred surface light buffer, composited after ambient darkness.
   Reuses the scene's painter order and silhouettes so light cannot overlay a
   foreground soldier or spill across the edge of a wall. Static sprites stay cached. */
let surfaceLightLayer     =null;
const surfaceLightStats={lights:0,patches:0,milliseconds:0};
function prepareSurfaceLighting(entries     ){
 const started=performance.now(),L=CinderLighting,lights=L.sources(sim.effects,sim.lighting);
 surfaceLightStats.lights=lights.length;surfaceLightStats.patches=0;
 if(!lights.length||!(W>0&&H>0)){surfaceLightLayer=null;surfaceLightStats.milliseconds=0;return;}
 const layer=(prepareSurfaceLighting       ).layer||((prepareSurfaceLighting       ).layer=document.createElement('canvas'));
 if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H;}
 const lc=layer.getContext('2d');lc.clearRect(0,0,W,H);
 const texture=(prepareSurfaceLighting       ).texture||((prepareSurfaceLighting       ).texture=document.createElement('canvas'));
 const solids=sim.solids().filter((o     )=>!o.editorRemoved).map((o     )=>({...sim.worldBox(o),owner:o}));
 for(const light of lights)light.blockers=solids.filter((o     )=>L.inRange(light,o,light.radius));
 const c=Math.cos(rotation),s=Math.sin(rotation),view=L.normalize({x:c+s,y:c-s,z:.82});
 const wet=sim.weather==='RAIN',gain=sim.timeOfDay==='night'?1:sim.timeOfDay==='dusk'?.8:.42;
 const at=(p     )=>project(p.x,p.y,p.z-sim.heightAt(p.x,p.y));
 // Rasterize a lightmap in surface coordinates, then map it onto its actual plane.
 function patch(origin     ,u     ,v     ,normal     ,material     ,owner=null){
  const ul=Math.hypot(u.x,u.y,u.z),vl=Math.hypot(v.x,v.y,v.z);
  if(ul<.01||vl<.01)return;
  const middle={x:origin.x+u.x/2+v.x/2,y:origin.y+u.y/2+v.y/2,z:origin.z+u.z/2+v.z/2};
  const near=lights.filter((l     )=>Math.hypot(l.x-middle.x,l.y-middle.y,l.z-middle.z)<l.radius+(ul+vl)/2);
  if(!near.length)return;
  const a=at(origin),b=at({x:origin.x+u.x,y:origin.y+u.y,z:origin.z+u.z}),d=at({x:origin.x+v.x,y:origin.y+v.y,z:origin.z+v.z});
  if(Math.max(a.x,b.x,d.x,b.x+d.x-a.x)<0||Math.min(a.x,b.x,d.x,b.x+d.x-a.x)>W||Math.max(a.y,b.y,d.y,b.y+d.y-a.y)<0||Math.min(a.y,b.y,d.y,b.y+d.y-a.y)>H)return;
  const density=owner?3:2;
  const cw=Math.max(2,Math.min(62,Math.ceil(ul*density))),ch=Math.max(2,Math.min(62,Math.ceil(vl*density))),tw=cw+2,th=ch+2;
  texture.width=tw;texture.height=th;
  const tc=texture.getContext('2d'),pixels=tc.createImageData(tw,th);let lit=false;
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
   // One sampled border texel lets filtering agree across adjacent terrain patches.
   const f=(x-.5)/cw,g=(y-.5)/ch,k=(y*tw+x)*4;pixels.data[k+3]=255;
   const p={x:origin.x+u.x*f+v.x*g,y:origin.y+u.y*f+v.y*g,z:origin.z+u.z*f+v.z*g};
   const energy=L.sample(p,normal,material,near,view,wet,owner)*gain;
   if(energy<.004)continue;
   const brightness=1-Math.exp(-energy*1.5);
   pixels.data[k]=255*brightness;pixels.data[k+1]=183*brightness;pixels.data[k+2]=91*brightness;pixels.data[k+3]=255;lit=true;
  }
  if(!lit)return;
  tc.putImageData(pixels,0,0);lc.save();
  lc.transform((b.x-a.x)/cw,(b.y-a.y)/cw,(d.x-a.x)/ch,(d.y-a.y)/ch,a.x,a.y);
  const overlap=owner?0:.025;
  lc.beginPath();lc.rect(-overlap,-overlap,cw+overlap*2,ch+overlap*2);lc.clip();
  lc.drawImage(texture,-1,-1);
  lc.restore();surfaceLightStats.patches++;
 }
 // Small terrain patches follow relief rather than projecting a circular screen halo.
 const tiles     =new Set(),step=3;
 for(const l of lights)for(let y=Math.max(0,Math.floor((l.y-l.radius)/step));y*step<Math.min(sim.map.h,l.y+l.radius);y++)for(let x=Math.max(0,Math.floor((l.x-l.radius)/step));x*step<Math.min(sim.map.w,l.x+l.radius);x++)tiles.add(x+','+y);
 for(const key of tiles){
  const [ix,iy]=key.split(',').map(Number),x=ix*step,y=iy*step,w=Math.min(step,sim.map.w-x),d=Math.min(step,sim.map.h-y);
  const z=sim.heightAt(x,y)+.025,ux=sim.heightAt(x+w,y)+.025-z,vy=sim.heightAt(x,y+d)+.025-z;
  patch({x,y,z},{x:w,y:0,z:ux},{x:0,y:d,z:vy},L.normalize({x:-ux/w,y:-vy/d,z:1}),'snow');
 }
 const main=ctx;
 try{
  for(const entry of entries){
   // Erase ground light underneath each exact rendered silhouette first.
   ctx=lc;lc.save();lc.globalCompositeOperation='destination-out';entry.draw();lc.restore();ctx=main;
   const o=entry.surface;
   if(!o||o.hp<=0||o.editorRemoved||['hedgehog','boulder'].includes(o.fixture))continue;
   const z=sim.heightAt(o.x,o.y)+(o.z||0),x=o.x-o.w/2,y=o.y-o.d/2;
   // Back faces are not visible and must not contribute to the camera-facing side.
   if(view.x>0)patch({x:x+o.w,y,z},{x:0,y:o.d,z:0},{x:0,y:0,z:o.h},{x:1,y:0,z:0},o.material,o);
   else patch({x,y,z},{x:0,y:o.d,z:0},{x:0,y:0,z:o.h},{x:-1,y:0,z:0},o.material,o);
   if(view.y>0)patch({x,y:y+o.d,z},{x:o.w,y:0,z:0},{x:0,y:0,z:o.h},{x:0,y:1,z:0},o.material,o);
   else patch({x,y,z},{x:o.w,y:0,z:0},{x:0,y:0,z:o.h},{x:0,y:-1,z:0},o.material,o);
   patch({x,y,z:z+o.h+.13},{x:o.w,y:0,z:0},{x:0,y:o.d,z:0},{x:0,y:0,z:1},'snow',o);
  }
 }finally{ctx=main;}
 surfaceLightLayer=layer;surfaceLightStats.milliseconds=performance.now()-started;
}
function compositeSurfaceLighting(){
 if(!surfaceLightLayer)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(surfaceLightLayer,0,0);ctx.restore();
}
