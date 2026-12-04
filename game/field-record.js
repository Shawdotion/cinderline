/* GENERATED from src/field-record.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the record the field keeps.

   After a fight the ground itself is the record: the cases lying in drifts where the men who fired them lay,
   the pocks in the walls and the furrows in the earth where their rounds went, and the men who did not get
   up. Walking it afterwards (inspect.js) a man can read most of what happened there. This keeps what the
   ground would show, as it happens, so that it can be read:

     WHO HIT HIM     each wound, with the man whose round or burst it was, where he was and how far off, and
                     with what — the wound model counted the round and credited the kill, and forgot whose
                     it was.
     WHEN            when each man went down, and when he died, if he died — not the same moment for a man
                     who bled for a quarter of an hour.
     THE ROUNDS      where they were fired from, side by side, in four-metre squares (the brass), and where
                     they struck (the strike marks): counts, nothing more.

   Recording only: nothing here changes what happens. */
(function(){
'use strict';
const {Simulation:S,dist}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseWound=P.addWound,baseSound=P.sound,baseStep=P.step,baseIncap=P.incapacitate;
const CELL=4;
S.fieldRecordModel={cell:CELL};

P.setup=function(){
 baseSetup.call(this);
 this.fieldRecord={cell:CELL,fired:[new Map(),new Map()],struck:new Map(),shots:[0,0],down:[]};
};
const key=(x     ,y     )=>Math.floor(x/CELL)+':'+Math.floor(y/CELL);
const bump=(m     ,k     )=>m.set(k,(m.get(k)||0)+1);

P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const n=u&&u.wounds?u.wounds.length:0;
 const r=baseWound.apply(this,arguments);
 /* Every wound the one hit made — the track and, since Theatre 5.0, what it did inside (injuries.js: the bleeding
    from a bone it broke) — carries whose it was. */
 if(u&&u.wounds&&u.wounds.length>n){
  const by=owner!=null?this.entity(owner):null;
  for(let i=n;i<u.wounds.length;i++){
   const w=u.wounds[i];
   if(by){
    w.by=by.id;w.byTeam=by.team;w.byName=by.vehicle?(this.vehicleClass?.(by)?.name||'a vehicle'):(this.ensurePerson?.(by)?.name||null);
    w.byWeapon=by.vehicle?null:(this.ensureWeapon?.(by)?.name||by.weapon||null);
    w.from={x:Math.round(by.x*10)/10,y:Math.round(by.y*10)/10};w.range=Math.round(dist(by,u));
   }
   w.at={x:Math.round(u.x*10)/10,y:Math.round(u.y*10)/10};
  }
 }
 return r;
};
if(baseIncap)P.incapacitate=function(u     ,dead     ,reason     ){
 const was=u&&u.alive&&!u.incapacitated;
 const r=baseIncap.apply(this,arguments);
 if(u&&was&&!u.alive){u.downAt=this.time;u.downReason=reason||null;u.downAtPlace={x:u.x,y:u.y};(this.fieldRecord?.down||[]).push(u.id);}
 return r;
};
P.sound=function(type     ,p     ){
 const R=this.fieldRecord;
 if(R&&p){
  if((type==='rifle'||type==='mg'||type==='cannon')&&p.team!=null&&!p.vehicle){bump(R.fired[p.team]||R.fired[0],key(p.x,p.y));R.shots[p.team]=(R.shots[p.team]||0)+1;}
  else if(type==='impact'||type==='ricochet')bump(R.struck,key(p.x,p.y));
 }
 return baseSound.apply(this,arguments);
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 /* The moment a man dies is the moment his heart stops, which is often well after he went down. */
 if(this.tick%30)return;
 for(const u of this.units)if(u.dead&&u.diedAt==null)u.diedAt=this.time;
};
/* The record of a cell, for the inspection's overlay: [x, y, count] per cell. */
P.fieldCells=function(which     ,team     ){
 const R=this.fieldRecord;if(!R)return[];
 const m=which==='struck'?R.struck:R.fired[team]||new Map();
 const out=[];
 for(const [k,n] of m){const [cx,cy]=k.split(':').map(Number);out.push([(cx+.5)*CELL,(cy+.5)*CELL,n]);}
 return out;
};
})();
