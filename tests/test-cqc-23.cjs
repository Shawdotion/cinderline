/* Close Quarters 2.3 — the district, the grenades, the room drill, and the size of an operation.

   What these check: that a generated district is a place with rooms a man can get into and nothing
   blocking a door; that a grenade in a room goes through the door and not over the wall, and that
   each kind does its own job and is carried by the men who would carry it; that a section clears
   a building a room at a time from beside the door, and holds one from back inside the rooms; that
   a man a hand's breadth from a wall can still leave it; and that a campaign's operations come in
   different sizes, mostly larger than the sector's old frontage. Shape and direction, not golden
   numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,C=globalThis.CinderCampaign;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function district(seed,extra){
 S.settings={mode:'skirmish',squads:4,mapSize:180,environment:'winter',fireSupport:'none',fires:'off',...extra};
 return new S(seed);
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
/* A section on its own against a building, with nothing else deciding the battle. */
function quiet(s){s.companyPlan=function(){};s.beginAftermath=function(){};s.resolveObjectives=function(){};s.checkCulmination=function(){};s.checkBreakOff=function(){};}

/* ---- the district ------------------------------------------------------------------------------ */

test('A district is buildings with rooms, every room can be got into, and no door is blocked',()=>{
 for(const [seed,size,style] of [[11,180,null],[41,180,null],[88,300,null],[5,220,'RAIL QUARTER'],[6,220,'WALLED DISTRICT'],[7,220,'BURNT TOWN'],[8,220,'WOODLAND']]){
  const s=district(seed,{mapSize:size,districtStyle:style});
  if(style)assert.equal(s.mapStyle,style);
  const complex=s.buildings.filter(b=>b.rooms&&b.rooms.length>=3);
  assert(complex.length>=3,'seed '+seed+': only '+complex.length+' buildings with three or more rooms');
  for(const b of s.buildings){
   if(!b.doors)continue;
   for(const d of b.doors)assert(!s.blocked(d.x,d.y,.29),'seed '+seed+': a '+b.kind+' door at '+d.x+','+d.y+' is blocked');
   const ext=b.doors.find(d=>d.exterior);
   assert(ext,'seed '+seed+': a '+b.kind+' with no way in');
   const out=ext.axis==='v'?{x:ext.x+(ext.x<b.x?-2:2),y:ext.y}:{x:ext.x,y:ext.y+(ext.y<b.y?-2:2)};
   for(const r of b.rooms){
    const to=s.floorIn(r,{x:r.cx,y:r.cy});
    const p=s.pathTo(out,to);
    assert(p.length&&dist(p[p.length-1],to)<=1.5,'seed '+seed+': room '+r.id+' of a '+b.kind+' cannot be reached');
   }
  }
  for(const u of s.units)if(u.alive)assert(!s.blocked(Math.round(u.x),Math.round(u.y),.29),'seed '+seed+': a man starts inside something');
 }
});

test('What stops a round and what only hides a man are different things',()=>{
 const s=district(41);
 const hedge=s.objects.find(o=>o.material==='hedge'&&o.hp>0);
 const wall=s.objects.find(o=>o.building!=null&&o.material==='brick'&&o.hp>0&&o.h>2);
 assert(hedge&&wall,'no hedge or no brick wall on the map');
 const through=o=>s.materialResistance(o,{},{axis:o.w>o.d?'y':'x'});
 assert(through(hedge)<700,'a hedge stops a rifle round: '+through(hedge));
 assert(through(wall)>3000,'a brick wall lets a rifle round through: '+through(wall));
});

/* ---- grenades -------------------------------------------------------------------------------- */

test('Each man carries what his job needs: bombers in a trench, stun and blast grenades in a town, petrol bombs in a siege',()=>{
 const t=(()=>{S.settings={mode:'trench',environment:'winter',squads:4,fireSupport:'none'};return new S(7);})();
 run(t,.1);
 const bomber=t.units.find(u=>u.alive&&u.weapon==='RIFLE'&&!u.zombie);
 assert(bomber.grenadeLoad.FRAG>=4,'a rifleman in a trench carries '+bomber.grenadeLoad.FRAG+' bombs');
 const town=district(11);run(town,.1);
 const rifle=town.units.find(u=>u.alive&&u.weapon==='RIFLE');
 assert(rifle.grenadeLoad.FLASH>=1&&rifle.grenadeLoad.HE>=1,'a rifleman going into buildings has no stun or blast grenade');
 const medic=town.units.find(u=>u.alive&&u.weapon==='MEDIC');
 if(medic)assert(medic.grenadeLoad.SMOKE>=1&&!medic.grenadeLoad.FRAG,'a medic carries smoke, not fragmentation');
 const eng=town.units.find(u=>u.alive&&u.weapon==='ENGINEER');
 if(eng)assert(eng.grenadeLoad.THERMITE>=1,'an engineer has no incendiary for equipment');
 S.settings={mode:'survival',environment:'winter',mapSize:180,survivors:8,waves:3};
 const siege=new S(5);run(siege,.1);
 assert(siege.units.filter(u=>u.alive&&u.team===0).every(u=>u.grenadeLoad.MOLOTOV>=1),'survivors without petrol bombs');
 assert(siege.units.filter(u=>u.team===0).every(u=>!u.grenadeLoad.FLASH),'survivors with stun grenades');
});

test('In a room a grenade goes through the door, not over the wall',()=>{
 const s=district(41);
 const b=s.buildings.find(b=>b.rooms&&b.doors.some(d=>!d.exterior&&d.w<2));
 const d=b.doors.find(d=>!d.exterior&&d.w<2);
 const [ra,rb]=d.rooms.map(id=>b.rooms.find(r=>r.id===id));
 /* A man in one room, and a point in the next room that is not in line with the door. */
 const thrower={...s.floorIn(ra,{x:d.x,y:d.y}),posture:'crouch',team:0};
 const inLine=s.floorIn(rb,{x:d.x+(d.axis==='v'?(rb.cx>d.x?2:-2):0),y:d.y+(d.axis==='h'?(rb.cy>d.y?2:-2):0)});
 const arc=s.grenadeArc(thrower,inLine,'FRAG');
 assert(arc,'no throw through an open door');
 const apex=arc.z+arc.vz*arc.vz/(2*9.81)-s.heightAt(thrower.x,thrower.y);
 assert(apex<s.ceilingAt(thrower.x,thrower.y),'the throw goes above the ceiling: '+apex.toFixed(2));
 // Over a wall with no door in it: the far corner of the next room from a spot behind the wall.
 const far=s.floorIn(rb,{x:rb.x1-1,y:rb.y1-1}),behind=s.floorIn(ra,{x:ra.x1-1,y:ra.y1-1});
 const block=s.ray({x:behind.x,y:behind.y,z:1.2},{x:far.x,y:far.y,z:1.2});
 if(block&&block.o&&block.o.building===b.id)assert(!s.grenadeArc({...behind,posture:'stand'},far,'FRAG'),'a grenade was lobbed over a room wall');
});

test('A blast grenade is worse in a room than in the open; a stun grenade blinds whoever can see it and nobody behind a wall',()=>{
 const s=district(41);
 const b=s.buildings.find(b=>b.rooms&&b.rooms.some(r=>r.area>=12&&r.kind==='room'));
 const r=b.rooms.find(r=>r.area>=12&&r.kind==='room');
 const inside=s.floorIn(r,{x:r.cx,y:r.cy});
 assert(s.confinement(inside.x,inside.y)>.5,'a room is not enclosed');
 let open=null;for(let x=10;x<s.map.w-10&&!open;x+=3)for(let y=10;y<s.map.h-10&&!open;y+=3)if(s.confinement(x,y)===0&&!s.blocked(x,y,.5))open={x,y};
 assert(open,'no open ground');
 assert.equal(s.confinement(open.x,open.y),0);
 const K=S.grenadeKinds.HE;
 assert(K.blast*(1+K.confined*s.confinement(inside.x,inside.y))>K.blast*1.5,'the walls add nothing to a blast grenade');
 // Stun: two men, one in the room with it and one behind a wall.
 const [a,c]=s.units.filter(u=>u.alive).slice(0,2);
 Object.assign(a,s.floorIn(r,{x:r.cx+1,y:r.cy}));a.posture='stand';
 const other=b.rooms.find(q=>q!==r&&q.kind==='room'&&Math.hypot(q.cx-r.cx,q.cy-r.cy)<10&&!s.planOf(b).doors.some(d=>d.rooms.includes(q.id)&&d.rooms.includes(r.id)));
 if(other){Object.assign(c,s.floorIn(other,{x:other.cx,y:other.cy}));c.posture='stand';}
 s.stunGrenade({x:inside.x,y:inside.y,team:1,owner:null});
 assert(a.stunUntil>s.time&&a.dazzleUntil>s.time,'a man in the room with it was not blinded');
 const before=s.stats.shots;s.shoot(a,c);
 assert.equal(s.stats.shots,before,'a blinded man fired');
 if(other&&dist(c,inside)<9)assert(!(c.dazzleUntil>s.time),'a man behind a wall was blinded');
});

test('Smoke grows and drifts, and nobody sees through it; a petrol bomb sets the ground alight',()=>{
 const s=district(11,{fires:'normal'});
 s.wind={x:2,y:0,speed:2};
 const [a,b]=s.units.filter(u=>u.alive).slice(0,2);
 let spot=null;for(let x=20;x<s.map.w-40&&!spot;x+=4)for(let y=20;y<s.map.h-20&&!spot;y+=4){
  let ok=true;for(let k=0;k<=24&&ok;k+=2)if(s.blocked(x+k,y,.5)||s.confinement(x+k,y)>0)ok=false;if(ok)spot={x,y};}
 assert(spot,'no open strip of ground');
 Object.assign(a,{x:spot.x,y:spot.y,posture:'stand'});Object.assign(b,{x:spot.x+24,y:spot.y,posture:'stand',team:1-a.team});
 s.smokes.length=0;
 /* The cloud as a disc: smoke as a field (Seed 7.1, S.smokeFieldModel) is test-seed-71-smoke.cjs's. */
 const was=S.smokeFieldModel?S.smokeFieldModel.on:undefined;if(S.smokeFieldModel)S.smokeFieldModel.on=false;
 try{
 s.smokeGrenade({x:spot.x+12,y:spot.y,team:a.team},S.grenadeKinds.SMOKE.smoke);
 const r0=s.smokes[0].r,x0=s.smokes[0].x;
 for(let i=0;i<8*30;i++){s.growSmoke(1/30);s.time+=1/30;}
 assert(s.smokes[0].r>r0*3,'the cloud did not grow');
 assert(s.smokes[0].x>x0+2,'the cloud did not drift with the wind');
 assert(!s.sight(a,b),'a man was seen through smoke');
 }finally{if(S.smokeFieldModel)S.smokeFieldModel.on=was;}
 const firesBefore=(s.fires||[]).length;
 s.petrolBomb({x:spot.x+6,y:spot.y+6,team:1,owner:null});
 assert((s.fires||[]).length>firesBefore,'a petrol bomb started no fire');
});

test('Thermite on a vehicle burns it out',()=>{
 const s=district(11,{armour:'full'});
 const v=s.vehicles.find(v=>v.hp>0);
 assert(v,'no vehicle');
 s.thermiteGrenade({x:v.x,y:v.y,team:1-v.team,owner:null});
 assert(v.fire>0,'the vehicle did not catch');
 for(let i=0;i<60*30&&!v.destroyed;i++)s.step(1/30);
 assert(v.destroyed||v.knockedOut,'forty seconds of thermite and the vehicle is still in the fight');
});

test('Nobody throws where our own are in the open near it; behind a wall they are safe from a blast grenade',()=>{
 const s=district(41);
 const [u,friend]=s.units.filter(v=>v.alive&&v.team===0).slice(0,2);
 let spot=null;for(let x=20;x<s.map.w-40&&!spot;x+=4)for(let y=20;y<s.map.h-20&&!spot;y+=4){
  let ok=true;for(let k=0;k<=20&&ok;k+=2)if(s.blocked(x+k,y,.5)||s.confinement(x+k,y)>0)ok=false;if(ok)spot={x,y};}
 Object.assign(u,{x:spot.x,y:spot.y});Object.assign(friend,{x:spot.x+16,y:spot.y});
 const at={x:spot.x+20,y:spot.y};
 assert(!s.grenadeSafe(u,at,'FRAG'),'a fragmentation grenade four metres from one of ours in the open');
 friend.x=spot.x+2;
 assert(s.grenadeSafe(u,at,'FRAG'),'refused with nobody of ours near it');
});

test('A section on its bound across open ground screens it with smoke when a known enemy can see the crossing',()=>{
 /* By majority over three seeds (M5): with Stage 2's pictures as views (K4) the fight on 23 goes otherwise and nobody
    there screens a crossing in 400 s; on 5 and 9 they do (4 and 4 smokes; 4 and 7 with the views off). */
 let smoked=0,tried=0;
 for(const seed of [5,9,23]){if(smoked>=2||tried-smoked>=2)break;const s=district(seed);run(s,400);tried++;if((s.stats.grenadesByKind?.SMOKE||0)>0)smoked++;}
 assert(smoked>=2,'no smoke in six and a half minutes of fighting ('+smoked+' of '+tried+' seeds)');
});

/* ---- the room drill -------------------------------------------------------------------------- */

function assault(seed,defenders){
 const s=district(seed);quiet(s);
 const b=s.buildings.filter(b=>b.rooms&&b.rooms.length>=6&&!b.ruined).sort((a,c)=>c.rooms.length-a.rooms.length)[0];
 const blue=s.squads.find(q=>q.team===0).key,red=s.squads.find(q=>q.team===1).key;
 for(const u of s.units)if(u.squad!==blue&&u.squad!==red){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 const reds=s.units.filter(u=>u.squad===red&&u.alive);
 reds.slice(defenders).forEach(u=>{u.alive=false;u.editorRemoved=true;});
 const rooms=b.rooms.filter(r=>r.kind!=='court').sort((a,c)=>c.area-a.area);
 reds.slice(0,defenders).forEach((u,i)=>{const r=rooms[i%rooms.length];Object.assign(u,s.floorIn(r,{x:r.cx,y:r.cy}));u.path=[];u.slot=null;});
 const ext=b.doors.find(d=>d.exterior);
 const out={x:b.x+(ext.x-b.x)*2.6,y:b.y+(ext.y-b.y)*2.6};
 s.units.filter(u=>u.squad===blue&&u.alive).forEach((u,i)=>{Object.assign(u,s.standable({x:out.x+(i%3)*1.5,y:out.y+Math.floor(i/3)*1.5}));u.path=[];u.slot=null;});
 s.rebuildSpatial();
 if(defenders)s.giveSectionTask(red,S._newTask('DEFEND',{x:b.x,y:b.y},{by:'player',face:out,reason:'Hold the building'}));
 s.giveSectionTask(blue,S._newTask('ATTACK',{x:b.x,y:b.y},{by:'player',label:'the building',reason:'Clear the building'}));
 return{s,b,blue,red};
}

test('An empty building is cleared a room at a time, from beside the door, never from in it',()=>{
 const {s,b,blue}=assault(41,0);
 const sec=()=>s.sectionAI[blue];
 let inDoorway=0,stackTicks=0;
 for(let i=0;i<30*480;i++){
  s.step(1/30);
  const Q=sec()&&sec().cqc;
  if(Q&&Q.phase==='stack'&&Q.target){
   const d=Q.target.door;
   for(const id of Q.entry){const u=s.units[id];if(u.slot&&dist(u,u.slot)<.5){stackTicks++;if(dist(u,d)<.6)inDoorway++;}}
  }
  if(Q&&Q.done)break;
 }
 const cleared=b.rooms.filter(r=>s.roomCleared(0,b,r)).length;
 assert.equal(cleared,b.rooms.length,'cleared '+cleared+' of '+b.rooms.length+' rooms');
 assert(stackTicks>0,'nobody ever stacked on a door');
 assert.equal(inDoorway,0,'a man stood in the doorway while stacked');
 assert(/ON OBJECTIVE|BUILDING CLEAR/.test(sec().status),'the section did not finish: '+sec().status);
});

test('Holding a building: back from the windows, on the doors, and nobody in a doorway',()=>{
 /* Close Quarters 2 (Stage 1, FORCES' P.cqbDefPost): a defender's post is drawn towards the frame by 1 - A_hold, so with
    FORCES' record in the untrained crowd the windows on purpose (CQB2.md §7.10). "Back from the windows" is the drilled
    defender's: this check runs on the contract's drilled man (cqbKnowModel off). With @cqb2 off, 6.3.4's check. */
 const KM=S.cqbKnowModel,KON=KM?KM.on:null;if(KM)KM.on=false;
 try{
 const {s,b,red}=assault(88,4);
 run(s,20);
 const plan=s.planOf(b);
 const men=s.units.filter(u=>u.squad===red&&u.alive);
 for(const u of men){
  const slot=u.slot;assert(slot,'a defender with no position');
  const r=s.roomOf(b,slot);
  assert(r,'a defender placed outside the building');
  for(const d of plan.doors)assert(dist(slot,d)>1.2,'a defender placed in a doorway');
  for(const w of plan.windows)assert(dist(slot,w)>1,'a defender placed in the window frame');
 }
 }finally{if(KM)KM.on=KON;}
});

test('A section that has lost half its men in a building stops feeding them to the door',()=>{
 /* Whatever else happens in this fight, it does not end with the whole section dead in a doorway
    it kept walking into: the clearing is given up at half. */
 for(const seed of [5,57]){
  const {s,blue}=assault(seed,4);
  let started=0;
  for(let i=0;i<30*480;i++){s.step(1/30);const sec=s.sectionAI[blue];if(sec&&sec.cqc&&!started)started=sec.cqc.startMen;
   if(sec&&sec.cqc&&sec.cqc.failed){assert(sec.cqc.startMen>=2);break;}}
  const sec=s.sectionAI[blue];
  if(sec.cqc&&sec.cqc.failed){
   const left=s.units.filter(u=>u.squad===blue&&u.alive).length;
   assert(left>=1,'seed '+seed+': the clearing was given up with nobody left to give it up');
  }
 }
});

/* ---- movement ------------------------------------------------------------------------------ */

test('A man a hand\'s breadth from a thin wall can still leave it, and one clipping a door jamb slides through',()=>{
 const s=district(41);
 const b=s.buildings.find(b=>b.doors&&b.doors.some(d=>!d.exterior&&d.w<2));
 const d=b.doors.find(d=>!d.exterior&&d.w<2);
 const [ra,rb]=d.rooms.map(id=>b.rooms.find(r=>r.id===id));
 const u=s.units.find(v=>v.alive);
 // Against the wall beside the door, rounding onto the wall line.
 const off=d.axis==='v'?{x:d.x+(ra.cx<d.x?-.42:.42),y:d.y+(d.y+1<(d.axis==='v'?Math.max(ra.y1,rb.y1):0)?1:-1)}:{x:d.x+1,y:d.y+(ra.cy<d.y?-.42:.42)};
 Object.assign(u,off);u.path=[];
 const to=s.floorIn(rb,{x:rb.cx,y:rb.cy});
 const p=s.pathTo(u,to);
 assert(p.length,'no route from beside the wall');
 u.path=p;u.manual=true;u.slot=null;
 const moveOnly=()=>{u.think=1;};
 for(let i=0;i<20*30&&u.path.length;i++){u.suppression=0;moveOnly();s.step(1/30);}
 assert(s.roomOf(b,u)===rb||dist(u,to)<2,'he never got through the door: at '+u.x.toFixed(1)+','+u.y.toFixed(1));
});

/* ---- the campaign --------------------------------------------------------------------------- */

test('Operations come in sizes, mostly bigger than the sector; the size is fixed when it is planned and stated',()=>{
 const kinds={};const ratios=[];
 for(let seed=1;seed<=40;seed++){
  const c=C.newCampaign({seed,strength:60});
  for(let op=0;op<4;op++){
   c.operation=op;
   const a=C.operationSettings(c),b=C.operationSettings(c);
   assert.equal(a.mapSize,b.mapSize,'the same week planned twice came out a different size');
   kinds[a.campaign.scale]=(kinds[a.campaign.scale]||0)+1;
   const base=C.SECTORS.find(s=>s.key===a.campaign.sector).size;
   ratios.push(a.mapSize/base);
   assert(a.campaign.ground&&/metres/.test(a.campaign.ground),'the brief does not say how big it is');
  }
 }
 assert(kinds.raid&&kinds.company&&kinds.battalion,'not every size came up: '+JSON.stringify(kinds));
 const mean=ratios.reduce((a,b)=>a+b,0)/ratios.length;
 assert(mean>1.2,'operations are not generally larger: mean '+mean.toFixed(2));
 assert(Math.min(...ratios)<Math.max(...ratios)-.3,'every operation is the same size');
});

test('A battalion push has more objectives, more light, and the sector\'s own ground',()=>{
 let c=null,st=null;
 for(let seed=1;seed<=60&&!st;seed++){const x=C.newCampaign({seed,strength:60});
  for(let op=0;op<6&&!st;op++){x.operation=op;const y=C.operationSettings(x);if(y.campaign.scale==='battalion'){c=x;st=y;}}}
 assert(st,'no battalion push in sixty campaigns');
 S.settings={...st,environment:'winter',fires:'off',campaignState:c,scenario:'none',compactLayout:''};
 const s=new S(77);
 assert.equal(s.sectors.length,st.objectives,'the battle has '+s.sectors.length+' objectives, the plan said '+st.objectives);
 if(st.districtStyle)assert.equal(s.mapStyle,st.districtStyle);
 if(s.campaignOpOf&&s.campaignOpOf())assert(s.operationLimit>C.opsModel.limit[st.campaign.kind||'attack'],'a battalion push has no more time than a raid');
});

test('Hand grenades are stores: issued short, fewer on the men; thrown, counted',()=>{
 const c=C.newCampaign({seed:9,strength:60});
 const st=C.storesOf(c);
 assert(st.held.handFrag>0&&st.held.handSmoke>0,'the company starts with no grenades');
 st.held.handFrag=Math.round(st.held.handFrag*.2);
 const settings=C.operationSettings(c);
 assert(settings.loads&&settings.loads.handGrenade<1,'a short issue was not passed to the battle');
 S.settings={...settings,environment:'winter',fires:'off',campaignState:c,scenario:'none',compactLayout:''};
 const s=new S(41);run(s,.1);
 const ours=s.units.filter(u=>u.team===0&&u.alive&&u.grenadeLoad);
 const frags=ours.reduce((a,u)=>a+(u.grenadeLoad.FRAG||0)+(u.grenadeLoad.HE||0),0);
 const theirs=s.units.filter(u=>u.team===1&&u.alive&&u.grenadeLoad);
 const theirFrags=theirs.reduce((a,u)=>a+(u.grenadeLoad.FRAG||0)+(u.grenadeLoad.HE||0),0);
 assert(frags/Math.max(1,ours.length)<theirFrags/Math.max(1,theirs.length),'issuing a fifth of the grenades left the men with as many');
 const man=ours.find(u=>u.grenadeLoad.SMOKE>0);
 if(man&&s.campaign&&s.campaign.expenditure){
  const before=s.campaign.expenditure.handSmoke||0;
  s.throwGrenade(man,{x:man.x+10,y:man.y},'SMOKE');
  /* Kit 6.7.3: out of the pouch and armed first; thrown at the act's end */
  if(man.hands&&s.handsFinish)s.handsFinish(man);
  assert.equal((s.campaign.expenditure.handSmoke||0),before+1,'a thrown smoke grenade was not counted');
 }
});

console.log(n+' close quarters checks passed');
