/* GENERATED from src/surface-lighting.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* World-space point lights. Pure math, shared by the canvas renderer and tests. */
(function(root){
 'use strict';
 const materials     ={snow:1,concrete:.78,brick:.68,sand:.65,wood:.5,steel:.48,earth:.42};
 const normalize=(v     )=>{const d=Math.hypot(v.x,v.y,v.z)||1;return{x:v.x/d,y:v.y/d,z:v.z/d};};
 function sources(effects     ,style='natural'){
  return effects.filter((e     )=>(e.type==='muzzle'||e.type==='blast')&&e.life>0&&e.max>0&&Number.isFinite(e.x+e.y+e.z))
   .map((e     )=>{const blast=e.type==='blast',size=Math.min(2.5,Math.sqrt(e.scale||1)),fade=Math.min(1,e.life/e.max);
    return{x:e.x,y:e.y,z:e.z,radius:(blast?10:6)*size,power:(blast?5.2:2.2)*fade*(style==='cinematic'?1.3:1)};})
   .sort((a     ,b     )=>b.power-a.power).slice(0,8);
 }
 function inRange(p     ,box     ,r     ){
  return Math.hypot(Math.max(0,Math.abs(p.x-box.x)-box.w/2),Math.max(0,Math.abs(p.y-box.y)-box.d/2),Math.max(0,(box.z||0)-p.z,p.z-(box.z||0)-box.h))<r;
 }
 function sample(p     ,normal     ,material     ,lights     ,view     ,wet=false,ignore=null){
  let total=0;const reflectance=materials[material]||.65,specularSurface=wet||material==='steel';
  for(const light of lights){
   const dx=light.x-p.x,dy=light.y-p.y,dz=light.z-p.z,d2=dx*dx+dy*dy+dz*dz;
   if(d2>=light.radius*light.radius)continue;
   const d=Math.sqrt(d2)||.001,lx=dx/d,ly=dy/d,lz=dz/d;
   const cosine=normal.x*lx+normal.y*ly+normal.z*lz;
   if(cosine<=0)continue;
   const start={x:p.x+normal.x*.035,y:p.y+normal.y*.035,z:p.z+normal.z*.035};
   let shadow=false;
   for(const blocker of light.blockers||[]){
    if(blocker.owner===ignore)continue;
    const hit=root.CinderSim.segmentBox(start,light,blocker);
    if(hit&&hit.t<.995){shadow=true;break;}
   }
   if(shadow)continue;
   const edge=(1-d2/(light.radius*light.radius))**2;
   const diffuse=reflectance*cosine;
   let specular=0;
   if(specularSurface){const hx=lx+view.x,hy=ly+view.y,hz=lz+view.z,hl=Math.hypot(hx,hy,hz)||1;
    specular=Math.max(0,(normal.x*hx+normal.y*hy+normal.z*hz)/hl)**(wet?48:24)*(wet?1.5:.6);}
   total+=light.power*edge/(1+d2*.13)*(diffuse+specular);
  }
  return total;
 }
 root.CinderLighting={sources,sample,inRange,normalize,materials};
})(globalThis);
