/* Living 1b — the integration's own checks (UPDATE-LIVING-1.md §8): what the merge of W, F and S was found to need.

   Shape and direction, never golden numbers:
   - what is beyond it (line-of-fire.js S.backstopModel): a man does not fire at one of the infected with one of the
     people standing behind it inside his cone, nor with one of them on his feet and hurt in front of it (the old cone
     skipped everybody down); a person lying down in front is under his line and does not stop him; at arm's reach he
     fires to live; off, he fires as before;
   - a district with backup driving into it is not lost (mission-firstnight.js S.backupInboundModel): the first
     officer down while the second car is on its way does not end the night; off, it does;
   - "officer needs assistance" from his own job sends the free units of the shift (dispatch.js): off, the job already
     had its two and nobody else came;
   - the way out is waiting (withdraw.js S.boardModel): with the aircraft down at the landing site a team 40 m off goes
     to it, at a run, past one of them coming, instead of lying up or peeling away; off, it does not; the evacuation's
     perimeter is not sent to the people's aircraft;
   - a withdrawal the infected have found is not a slip away unseen (withdraw.js S.withdrawFoundModel): the
     evacuation's sections walk back; a quiet team that has not fired and has none coming still slips away; off, every
     one of them slips away "low and slow";
   - the switches are living switches, on by default.
   A few seconds. node tests/test-living-1b-int.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
/* Hands 6.4: these checks are of the shot itself (what is beyond the mark, where a round is laid). With the contact
   engine on (S.meleeModel) a man may rather take one by hand and fire nothing, which test-melee-m1a-m.cjs checks; so
   here it is off, and the shot is asked of as it was written. */
if(S.meleeModel)S.meleeModel.on=false;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const BS=S.backstopModel,BI=S.backupInboundModel,BM=S.boardModel,WF=S.withdrawFoundModel;
function withSwitch(sw,on,f){const was=sw.on;sw.on=on;try{return f();}finally{sw.on=was;}}

test('The switches are living switches, on by default',()=>{
 for(const k of ['backstopModel','backupInboundModel','boardModel','withdrawFoundModel']){
  assert(S.livingSwitches.includes(k),k+' is listed');
  assert(S[k]&&S[k].on===true,k+' is on');
 }
});

/* ---- what is beyond it ---- */
function range(seed){
 const M=S.outbreakModel.missions.rescue;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8,stage:'early'},squads:3,mapSize:M.map,timeOfDay:'day',weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);
 /* A straight run of open, level ground, 40 m, clear of walls (level, so heights along it are a man's own). */
 let lane=null;
 for(let k=0;k<400&&!lane;k++){
  const x=20+((k*37)%Math.max(1,s.map.w-80)),y=20+((k*53)%Math.max(1,s.map.h-40));
  let ok=true;const h0=s.heightAt(x,y)||0;for(let d=0;d<=40&&ok;d+=1)if(s.blocked(x+d,y,.6)||Math.abs((s.heightAt(x+d,y)||0)-h0)>.2)ok=false;
  if(ok&&!s.ray({x,y,z:(s.heightAt(x,y)||0)+1.5},{x:x+40,y,z:(s.heightAt(x+40,y)||0)+1.5}))lane={x,y};
 }
 assert(lane,'a clear lane on the map');
 const soldier=s.units.find(u=>u.team===0&&!u.civilian&&!u.zombie&&u.alive&&!u.editorRemoved);
 const person=s.units[s.outbreak.civilians[0]];
 /* Nobody else anywhere near. */
 for(const u of [...s.units.filter(u=>!u.zombie),...s.infectedAll()])if(u!==soldier&&u!==person&&(u.zombie||u.team===0)&&Math.hypot(u.x-lane.x,u.y-lane.y)<120){u.x=lane.x>s.map.w/2?5:s.map.w-5;u.y=lane.y>s.map.h/2?5:s.map.h-5;}
 soldier.x=lane.x;soldier.y=lane.y;soldier.posture='stand';soldier.angle=0;soldier.path=[];
 const z=s.spawnInfected({x:lane.x+8,y:lane.y},'walker','IDLE');z.posture='stand';
 return{s,soldier,person,z,lane};
}
function place(s,u,x,y,how){u.x=x;u.y=y;u.path=[];
 if(how==='stand'){u.alive=true;u.incapacitated=false;u.posture='stand';}
 else if(how==='hurt'){u.alive=false;u.incapacitated=true;u.dead=false;u.posture='stand';}
 else if(how==='lying'){u.alive=false;u.incapacitated=true;u.dead=false;u.posture='prone';}}
/* One pull of the trigger at it, his sight picture taken (weapons.js gives him his aim time first): does a round leave? */
function fires(s,u,z){u.cooldown=0;u.burstRemaining=0;u.reload=0;s.shoot(u,z);u.aimReady=s.time-1;u.cooldown=0;const b=s.stats.shots;s.shoot(u,z);return s.stats.shots>b;}

test('What is beyond it: a person behind the mark inside his cone stops him; off, he fires through',()=>{
 const r=range(3);const {s,soldier,person,z,lane}=r;
 place(s,person,lane.x+18,lane.y+.2,'stand');
 assert(s.ownBeyond(soldier,z)===person,'the person 10 m behind the mark, 8 m off, is seen');
 assert(!s.ownInLine(soldier,z),'the old cone, ending at the mark, does not see him');
 const held=!fires(s,soldier,z);
 assert(held,'with the person behind his mark he holds');
 assert(/Check fire/.test(soldier.intent||''),'and says why ('+soldier.intent+')');
 const r2=range(3);place(r2.s,r2.person,r2.lane.x+18,r2.lane.y+.2,'stand');
 const offFires=withSwitch(BS,false,()=>fires(r2.s,r2.soldier,r2.z));
 assert(offFires,'off, he fires as before ('+r2.soldier.intent+')');
 /* Well out to the side of the cone, he fires. */
 const r3=range(3);place(r3.s,r3.person,r3.lane.x+18,r3.lane.y+6,'stand');
 assert(!r3.s.ownBeyond(r3.soldier,r3.z),'a person 6 m off the line 10 m behind it is clear of the cone');
});

test('Hurt and on his feet in front of the mark he is in the way; lying down he is under the line; at arm\'s reach he fires',()=>{
 const a=range(4);place(a.s,a.person,a.lane.x+5,a.lane.y+.1,'hurt');
 assert(!a.s.ownInLine(a.soldier,a.z),'the old cone skipped him: he is not "alive"');
 assert(a.s.ownBeyond(a.soldier,a.z)===a.person,'walking himself back hurt in front of the mark, he is seen');
 assert(!fires(a.s,a.soldier,a.z),'and he holds');
 const b=range(4);place(b.s,b.person,b.lane.x+5,b.lane.y+.1,'lying');
 assert(!b.s.ownBeyond(b.soldier,b.z),'a person lying down 5 m out is under his line');
 const c=range(4);c.z.x=c.lane.x+3;place(c.s,c.person,c.lane.x+12,c.lane.y+.1,'stand');
 assert(!c.s.ownBeyond(c.soldier,c.z),'with it at arm\'s reach he fires to live');
 /* Against men the check is the old one (left for its own measurement). */
 const d=range(4);place(d.s,d.person,d.lane.x+18,d.lane.y+.2,'stand');d.z.zombie=null;d.z.team=1;
 assert(!d.s.ownBeyond(d.soldier,d.z),'not against armed men');
});

/* ---- the way out ---- */
function demolition(seed){
 const M=S.outbreakModel.missions.demolish;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'demolish',men:4,stage:'early'},squads:3,mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
test('The way out is waiting: with the aircraft down, the team goes to it at a run past one coming; off, it does not',()=>{
 const one=on=>withSwitch(BM,on,()=>{
  const s=demolition(2),O=s.outbreak;
  const team=s.units.filter(u=>u.team===0&&!u.civilian&&!u.zombie&&u.alive&&!u.editorRemoved);
  for(const u of s.infectedAll())if(u.zombie&&u.alive){u.x=u.x<s.map.w/2?s.map.w-4:4;}
  /* The charges are set and the aircraft is down at the landing site; the team 40 m off, a walker coming at them. */
  O.phase='OUT';O.plantedAt=s.time;O.blownAt=null;
  const lz=O.lz,c={x:lz.x-40,y:lz.y};
  const p=s.standable?s.standable(c,.6)||c:c;
  team.forEach((u,i)=>{u.x=p.x+(i%2)*1.2;u.y=p.y+Math.floor(i/2)*1.2;u.path=[];u.errand=null;});
  const h=s.callHelicopter(null,{delay:0,wait:300});h.state='DOWN';h.x=lz.x;h.y=lz.y;h.z=0;h.downAt=s.time;
  const z=s.spawnInfected({x:p.x-12,y:p.y+3},'walker','HUNT');z.zs.target={x:p.x,y:p.y};z.zs.tT=s.time;
  const d0=team.reduce((a,u)=>a+Math.hypot(u.x-lz.x,u.y-lz.y),0)/team.length;
  const intents=new Set();
  for(let i=0;i<8*30&&!s.result;i++){s.step(1/30);if(i%15===0)for(const u of team)if(u.alive&&!u.lifted)intents.add((u.intent||'').split(':')[0]);}
  const left=team.filter(u=>u.alive&&!u.lifted&&!u.editorRemoved);
  const d1=left.length?left.reduce((a,u)=>a+Math.hypot(u.x-lz.x,u.y-lz.y),0)/left.length:0;
  return{d0:+d0.toFixed(1),d1:+d1.toFixed(1),lifted:team.filter(u=>u.lifted).length,to:intents.has('To the aircraft'),intents:[...intents].slice(0,6)};
 });
 const a=one(true),b=one(false);
 report.board={on:a,off:b};
 assert(a.to,'on: the men go to the aircraft ('+JSON.stringify(a.intents)+')');
 console.log('  board: '+JSON.stringify({on:a,off:b}));
 /* (6 m: with bodies, physique.js, the men and the infected are each their own weight, and the infected about the
    town's, heavier than the standard man the 8 m was set by; 7.2 m on seed 1. Off, about 2 m.) */
 assert(a.lifted>0||a.d1<a.d0-6,'on: they close on it, '+a.d0+' m to '+a.d1+' m, '+a.lifted+' aboard');
 assert(!b.to,'off: nobody is sent to it by this file');
 assert(a.lifted>b.lifted||a.d1<b.d1,'on, nearer the aircraft than off ('+JSON.stringify({on:a.d1,off:b.d1,liftedOn:a.lifted,liftedOff:b.lifted})+')');
 /* The evacuation's aircraft are for the people: its perimeter's work is the square, and nobody is sent. */
 const M=S.outbreakModel.missions.evacuate;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'evacuate',men:72,stage:'early'},squads:12,mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const e=new S(1);const h=e.callHelicopter(null,{delay:0});h.state='DOWN';h.x=e.outbreak.lz.x;h.y=e.outbreak.lz.y;h.z=0;h.downAt=e.time;
 assert.equal(e.wdWayOut(),null,'the evacuation\'s perimeter is not sent to the people\'s aircraft');
});

/* ---- the walk back, found ---- */
function walkBack(mission,seed){
 const M=S.outbreakModel.missions[mission],size=M.men[2];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men:size,stage:'early'},squads:Math.max(3,Math.ceil(size/6)),mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);
 const key=Object.keys(s.sectionAI||{}).find(k=>s.sectionAI[k].team===0&&s.sectionMembers(k).some(u=>u.alive&&!u.civilian));
 const sec=s.sectionAI[key],men=s.sectionMembers(key).filter(u=>u.alive&&!u.civilian);
 for(const u of men){u.lastShotAt=null;u.seen=[];}
 const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};
 const to={x:c.x<s.map.w/2?c.x+80:c.x-80,y:c.y};
 /* Seen 60 m off a few seconds ago, the other way from where it is going. */
 const contact={x:c.x+(c.x-to.x)*.75,y:c.y,time:s.time-2};
 s.withdrawDrill(sec,men,[],contact,{type:'WITHDRAW',id:'test',at:to});
 return{why:men.map(u=>u.slot&&u.slot.why)[0],pace:men.map(u=>u.slot&&u.slot.pace)[0]};
}
test('A withdrawal the infected have found walks back; a quiet team not found still slips away; off, all slip away',()=>{
 const loud=walkBack('evacuate',1),loudOff=withSwitch(WF,false,()=>walkBack('evacuate',1));
 const quiet=walkBack('rescue',1);
 assert(/they know where we are/.test(loud.why)&&loud.pace==='walk','on: the evacuation\'s section walks back ('+JSON.stringify(loud)+')');
 assert(/Slipping away/.test(loudOff.why)&&loudOff.pace==='slow','off: it slips away low and slow, as before ('+JSON.stringify(loudOff)+')');
 assert(/Slipping away/.test(quiet.why),'a quiet team that has not fired and has none coming still slips away ('+JSON.stringify(quiet)+')');
});

/* ---- the district with backup coming, and the officer who needs assistance ---- */
function night(seed){S.settings=S.firstNightSettings('small');const s=new S(seed);s.setAutoplay(true);return s;}
function toFirstOfficer(s,limit){const end=s.time+(limit||240);while(s.time<end&&!s.result){s.step(1/30);if(s.units.some(u=>u.police&&!u.zombie&&u.alive))return s.units.find(u=>u.police&&!u.zombie&&u.alive);}return null;}
const report={};

test('A district with backup driving into it is not lost when its first officer goes down; off, it is',()=>{
 const one=on=>withSwitch(BI,on,()=>{
  const s=night(1);const o=toFirstOfficer(s);
  assert(o,'an officer came');
  const inbound=s.policeInbound();
  for(const u of s.units)if(u.police&&!u.zombie&&u.alive)s.incapacitate(u,false,'test');
  for(let i=0;i<60&&!s.result;i++)s.step(1/30);
  return{inbound,result:s.result||null,why:s.endReason||''};
 });
 const a=one(true),b=one(false);
 report.backup={on:a,off:b};
 assert(a.inbound>0,'the second car was on its way ('+a.inbound+' inbound)');
 assert.equal(a.result,null,'on: the night goes on while backup drives in ('+a.why+')');
 assert.equal(b.result,'DEFEAT','off: the district is lost the moment he goes down');
});

test('"Officer needs assistance" from his own job sends the free units of the shift; off, the job had its two',()=>{
 const one=on=>withSwitch(BI,on,()=>{
  const s=night(1);const o=toFirstOfficer(s);
  const T=s.town.police,free=T.units.filter(r=>!r.onMap&&!r.out&&r.agency==='town'&&(r.state==='PATROL'||r.state==='BUSY'&&r.call==='ordinary'));
  const before=free.map(r=>r.state);
  s.officerNeedsAssistance(o,'officer being attacked');
  return{free:free.length,sent:free.filter(r=>r.state==='ASSIGNED').length,before};
 });
 const a=one(true),b=one(false);
 report.p0={on:a,off:b};
 assert(a.free>0,'the shift had a unit free or on an ordinary call');
 assert(a.sent>0,'on: it was sent ('+JSON.stringify(a)+')');
 assert.equal(b.sent,0,'off: nobody more came, as before');
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' Living 1b integration checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
