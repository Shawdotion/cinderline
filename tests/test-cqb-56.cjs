/* Close Quarters 5.6 — a building cleared the way it is done, read from whatever building it is.

   Shape and direction, not golden numbers: that the men stand at the start line rather than lie in the sand; that
   the stack is read from the wall at the door — beside it, out of the doorway, on the side the team comes from and
   not on a side with no wall — and the room from the door, each man to his own side of it along the wall; that they
   go through one behind the other; that a man's muzzle stays on his part of the room while his feet go along the
   wall; that "clear" is followed at once by the next door; that nobody walks past doors onto uncleared rooms to look
   behind a baffle; that a man who meets somebody outside the room stops and fights him; and that a pair and a man
   alone both get through the depot's house. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,C=globalThis.CinderCampaign;
/* Close Quarters 2 (Stage 1 merge, CQB2.md §10.5): these checks are of drilled teams, so with FORCES' record in they run on
   the contract's drilled, calm man (cqbKnowModel off); a dressed 14-month Regular's own spread is the battery's. A room is
   now clear when SEE's predicate says so (everything seen, the pocket searched), not on a look timer, so a run is given
   240 s. With @cqb2 off these are the 6.3.4 checks unchanged. */
if(S.cqbKnowModel)S.cqbKnowModel.on=false;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function drill(men,seed){
 const skills={marksmanship:.6,fieldcraft:.6,discipline:.6,composure:.6,leadership:.6,fitness:.6,observation:.6};
 const spec={id:'T',kind:'house',practice:'house',label:'The shoot house',seed:seed||4242,week:0,operation:0,night:false,
  men:Array.from({length:men},(_,i)=>({id:'m'+i,name:'Pte '+'AB'[i],experience:'Regular',serviceMonths:14,skills}))};
 S.settings=C.drillSettings(spec);const s=new S(spec.seed);s.setAutoplay(true);return s;
}
const house=s=>s.buildings.find(b=>b.rooms&&b.rooms.length);
const sec=s=>Object.values(s.sectionAI||{}).find(x=>x.cqc)||Object.values(s.sectionAI||{})[0];
function frameOf(d,r){if(d.axis==='v')return{nx:Math.abs(r.x0-d.x)<.6?1:-1,ny:0,tx:0,ty:1};return{nx:0,ny:Math.abs(r.y0-d.y)<.6?1:-1,tx:1,ty:0};}

test('At the start line the men stand until the clearing begins',()=>{
 const s=drill(2);
 for(let i=0;i<36;i++){s.step(1/30);for(const u of s.units)if(u.drillMan)assert.notEqual(u.posture,'prone','lying in the sand at '+s.time.toFixed(2)+' s');}
});

test('The stack is read from the wall: beside the door, out of the doorway, and never on a side with no wall',()=>{
 const s=drill(2),b=house(s),plan=s.planOf(b);
 for(const d of plan.doors){
  for(const [into,from] of [[d.rooms[0],d.rooms[1]],[d.rooms[1],d.rooms[0]]]){
   const r=plan.rooms.find(x=>x.id===into);if(!r)continue;
   const fr=from>=0?plan.rooms.find(x=>x.id===from):null,F=frameOf(d,r);
   const st=s.stackFor(d,fr,F,2,{x:d.x-F.nx*4+F.tx,y:d.y-F.ny*4+F.ty});
   for(const p of st.pos){
    const along=Math.abs((p.x-d.x)*F.tx+(p.y-d.y)*F.ty),deep=(p.x-d.x)*F.nx+(p.y-d.y)*F.ny;
    assert(deep<0,'a stack place on the far side of door '+d.x+','+d.y);
    assert(along>=(d.w||1.2)/2-.05||deep<-1,'a stack place in the doorway of '+d.x+','+d.y+': '+p.x.toFixed(2)+','+p.y.toFixed(2));
    assert(!s.blocked(p.x,p.y,.2),'a stack place inside a wall at door '+d.x+','+d.y);
   }
   if(fr&&st.layout!=='split'){const w=st.wall[st.layout];const other=st.wall[-st.layout];
    assert(w>=.7||w>=other,'stacked on the side with '+w.toFixed(2)+' m of wall, the other had '+other.toFixed(2));}
  }
 }
});

test('Each man goes to his own side of the room, along the wall it was entered by, out of the doorway',()=>{
 const s=drill(2),b=house(s),plan=s.planOf(b);
 const d=plan.doors.find(x=>x.x===18&&x.y===13),r=plan.rooms.find(x=>x.id===0),fr=plan.rooms.find(x=>x.id===4),F=frameOf(d,r);
 const st=s.stackFor(d,fr,F,2,{x:20,y:15});
 const rd=s.roomRead(b,d,r,F,st,2,0);
 const along=rd.pods.map(p=>(p.x-d.x)*F.tx+(p.y-d.y)*F.ty),deep=rd.pods.map(p=>(p.x-d.x)*F.nx+(p.y-d.y)*F.ny);
 assert(along[0]*along[1]<0,'both men went the same way in a room open both ways: '+along.map(x=>x.toFixed(1)).join(' '));
 for(let i=0;i<2;i++){
  assert(deep[i]<2.2,'man '+i+' went '+deep[i].toFixed(1)+' m out into the room');
  assert(Math.abs(along[i])>(d.w||1.2)/2+.3,'man '+i+' stands in front of the door');
 }
 /* Crossing: the man who stacked on one side goes to the other. */
 assert(Math.sign(along[0])!==Math.sign((st.pos[0].x-d.x)*F.tx+(st.pos[0].y-d.y)*F.ty),'the first man did not cross the doorway');
});

test("Through the door one behind the other, the muzzle on his part of the room while his feet go along the wall",()=>{
 const s=drill(2);
 let entries=0,first=null,gaps=[],onSector=0,moving=0,twoInDoor=0;
 const seenEntry=new Set();
 while(s.time<70&&!s.result){
  s.step(1/60);
  const Q=sec(s)&&sec(s).cqc;
  if(!Q||!Q.target)continue;
  const d=Q.target.door;
  if(Q.phase==='entry'){
   const key=d.x+':'+d.y+':'+Q.target.into.id;
   if(!seenEntry.has(key)){seenEntry.add(key);first={t:s.time,crossed:{}};entries++;}
   for(const id of Q.entry){const u=s.units[id];const F=frameOf(d,Q.target.into);const deep=(u.x-d.x)*F.nx+(u.y-d.y)*F.ny;
    if(deep>0&&first.crossed[id]==null)first.crossed[id]=s.time;}
   const crossed=Object.values(first.crossed).sort((a,b)=>a-b);
   if(crossed.length===2&&!first.done){first.done=true;gaps.push(crossed[1]-crossed[0]);}
   /* Two in the doorway: with Close Quarters 2's chain No. 2 is on No. 1's heels (0.4 s for a drilled stack), so both
      can be within 0.55 m of the door's centre for a step or two, one going in and one stepping up; what must never
      happen is two abreast in it, closer than two bodies (0.45 m, FLOW's own check). With @cqb2 off, 6.3.4's check. */
   const atDoor=Q.entry.map(id=>s.units[id]).filter(u=>dist(u,d)<.55);
   if(atDoor.length>1&&(!(S.cqb2Part&&S.cqb2Part('cqbFlowModel','chain'))||dist(atDoor[0],atDoor[1])<.45))twoInDoor++;
  }
  for(const id of Q.entry){const u=s.units[id];
   if(u.holdFace!=null&&u.path&&u.path.length&&(u._speed||0)>.5){moving++;if(Math.abs(wrap(u.facing-u.holdFace))<.7)onSector++;}}
 }
 assert(entries>=3,'only '+entries+' rooms entered in seventy seconds');
 assert(gaps.length>=2&&gaps.every(g=>g>.15),'two men through a door together: '+gaps.map(g=>g.toFixed(2)).join(' '));
 assert.equal(twoInDoor,0,'two men in one doorway');
 assert(moving>50&&onSector/moving>.6,'his muzzle followed his feet: '+onSector+' of '+moving+' moving steps on his sector');
});

test('"Clear" is followed at once by the next door, and nobody walks past uncleared doors to look behind a baffle',()=>{
 const s=drill(2);
 let lastClear=null,waits=[],deadInCorridor=false,phase=null;
 while(s.time<240&&!s.result){
  s.step(1/60);
  const Q=sec(s)&&sec(s).cqc;if(!Q)continue;
  if(Q.phase!==phase){
   if(phase==='clear'&&Q.phase==='pick')lastClear=s.time;
   if(lastClear!=null&&Q.phase==='stack'){waits.push(s.time-lastClear);lastClear=null;}
   phase=Q.phase;
  }
  if(Q.phase==='clear'&&Q.target&&Q.target.into.kind==='corridor'&&Q.deadSpot){
   const b=house(s),plan=s.planOf(b);
   const open=plan.rooms.filter(r=>r.kind!=='corridor'&&r.kind!=='hall'&&!s.roomCleared(0,b,r));
   if(open.length)deadInCorridor=true;
  }
 }
 assert(waits.length>=3&&Math.max(...waits)<.6,'a long wait between "clear" and the next door: '+waits.map(w=>w.toFixed(2)).join(' '));
 assert(!deadInCorridor,'a man was sent down the corridor past doors onto uncleared rooms');
});

test('A man who meets somebody on his way to the door stops and fights him',()=>{
 const s=drill(2);
 let Q=null;
 while(s.time<60){s.step(1/60);Q=sec(s)&&sec(s).cqc;if(Q&&Q.phase==='stack'&&Q.target&&Q.target.from)break;}
 assert(Q&&Q.phase==='stack','never stacked on an inside door');
 const u=s.units[Q.entry.find(id=>dist(s.units[id],s.units[id].slot)>1)??Q.entry[0]];
 const foe=s.newInfantry(1,'RIFLE','TARGETS',{x:u.x+4,y:u.y});
 foe.alive=true;foe.editorRemoved=false;foe.drillTarget=null;
 u.seen=[foe.id];u.slot={...u.slot,x:u.x+6,y:u.y+.1,forced:false};
 s.executeCqbSlot(u);
 assert.equal(u.path.length,0,'he walked on past him');
 assert(/Contact/.test(u.intent),'he did not turn on him: '+u.intent);
});

test('A pair, and a man alone, both get through the whole house and put every armed figure down',()=>{
 assert(C.personnelModel.practices.solo&&C.personnelModel.practices.solo.men===1,'there is no shoot house alone');
 for(const men of [2,1]){
  const s=drill(men);
  while(s.time<240&&!s.result)s.step(1/60);
  assert(s.result,'the run with '+men+' never finished');
  /* Finished because every armed figure is down — not on the clock, and not by calling it clear past one. */
  assert.equal(s.drill.endex,'House clear.',(men===2?'the pair':'one man')+': '+s.drill.endex);
  console.log('  '+(men===2?'the pair':'one man')+': '+s.time.toFixed(0)+' s');
 }
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Close Quarters 5.6 checks passed');
