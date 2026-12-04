/* GENERATED from src/aftermath-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Display the evacuation and custody state produced by aftermath.js. Rendering is read-only. */
(function(){
'use strict';
const previous=appendTacticalEntries;
appendTacticalEntries=function(entries     ){
 previous(entries);
 /* (One rotor) the casualty helicopter as an aircraft of parts: its landing site and what it says, where that aircraft is
    (river-fx.js draws the aircraft itself, in both views); gone or down, nothing here */
 const rec=sim.aftermath?.helicopter,R=rec&&rec.rotor!=null&&sim.rotorById?sim.rotorById(rec.rotor):null;
 const h=R&&R.state!=='GONE'&&R.state!=='DOWN'?{x:R.x,y:R.y,z:R.h,lz:rec.lz,state:rec.state,loaded:rec.loaded}:null;
 if(h){
  entries.push({depth:project(h.x,h.y,h.z).y+100,draw:()=>{
   const altitude=h.z||0;
   ring(h.lz.x,h.lz.y,5,'#668b7880');
   label(h.lz.x,h.lz.y-6,'CASEVAC LZ','#587366',8);
   ctx.save();
   try{
    /* (One fleet 7.194) river-fx.js draws the aircraft itself in both views; on the map a box helicopter stood here over
       it, a second aircraft on the one the battle has */
    const at=project(h.x,h.y,altitude+3);
    ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillStyle='#36564d';
    ctx.fillText('CASEVAC · '+h.state+' · '+h.loaded+'/6',at.x,at.y);
   }finally{ctx.restore();}
  }});
 }
 for(const u of sim.units){
  /* Prisoners are drawn by prisoners-fx.js, which knows which stage of the chain each man is
     at and labels him accordingly; a second IN CUSTODY over the top of that is noise. What is
     left here is the man who decided not to be taken. */
  if(u.editorRemoved||u.dead||!u.lastStand||u.pw||!visible(u))continue;
  entries.push({depth:project(u.x,u.y).y+3,draw:()=>label(u.x,u.y-2,'LAST POSITION','#ac754c',8)});
 }
};
})();
