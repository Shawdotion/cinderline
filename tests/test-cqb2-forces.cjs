/* Close Quarters 2, Stage 1 — FORCES' own checks (cqb-know.js, cqb-forces.js; design/CQB2.md §7, §10.4).

   Shape and direction, a few seconds:
   - the record is deterministic and plain JSON; teams order SOF > SWAT > INF > POL on the team tenets, and POL > INF on
     reading a room from outside, the hands and the light (the crossovers come from the tenets, not from a level);
   - fear takes the part he knows but has not drilled, and leaves the drilled part;
   - recency: rooms drilled fade with time since practice, what he knows much more slowly;
   - the races: the go cue (drilled on the man ahead's move, the calm untrained on his being through, the frightened
     clinging); the doorway decision; the one freeze, which ends on "MOVE!";
   - the switch off is the drilled, calm man;
   - the playbooks: I44 runs grenade-first, POL runs dynamic labelled out of mode; P.kitYear reads the man's era;
   - the building in contact has its own key and the attack's phase comes back after it;
   - the outbreak's halt spot is asked on both halt paths;
   - a defender's post goes towards the window frame by what he does not know of holding a room;
   - the House is read as rooms from its walls.
   node tests/test-cqb2-forces.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
for(const f of [...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(path.join(base,f));}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};
const make=(settings,seed)=>{S.settings=JSON.parse(JSON.stringify(settings));return new S(seed);};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const calm=u=>{u.bpm=70;u.bpmWork=0;u.fatigue=0;u._startleAt=undefined;u._surpriseAt=undefined;};
const fear=(u,bpm)=>{u.bpm=bpm;u.bpmWork=0;};
const tick=s=>{s.time+=.001;};

const sk=make({mode:'skirmish',squads:4,mapSize:180,environment:'winter',fireSupport:'none',fires:'off',timeOfDay:'day',aiProfile:'tactical',weather:'CLEAR',
 lighting:'natural',factions:['coalition','federation']},3);
const men=sk.units.filter(u=>!u.zombie&&!u.vehicle).slice(0,6);
men.forEach(calm);
const mean=(arch,key,k='cqbAvail')=>{let x=0;men.forEach((u,i)=>{sk.cqbDress(u,arch,'t-'+arch+'-'+i);x+=sk[k](u,key);});return x/men.length;};

test('the record: deterministic, plain JSON, the same man every run',()=>{
 const u=men[0];
 const a=JSON.stringify(sk.cqbDress(u,'INF','t-det-1')),b=JSON.stringify(sk.cqbDress(u,'INF','t-det-1'));
 assert.equal(a,b,'same key, same record');
 const r=u.person.cqb;
 assert(Array.isArray(r.t)&&Array.isArray(r.peak)&&r.t.length===26*4,'plain arrays');
 assert.deepEqual(JSON.parse(JSON.stringify(r)),r,'survives a campaign save (JSON round trip)');
 assert.notEqual(JSON.stringify(sk.cqbDress(u,'INF','t-det-2')),a,'another man is another record');
 assert(JSON.stringify(r).length<2000,'small');
 assert(sk.cqbDescribe(u).length>20,'described in words');
});

test('the spread: SOF > SWAT > INF > POL on team tenets; POL > INF on outside, hands and light',()=>{
 for(const k of ['heels','opposite','stack','sectors']){
  const sof=mean('sf',k),swat=mean('swat8',k),inf=mean('infRegular',k),pol=mean('pol12',k);
  assert(sof>swat&&swat>inf&&inf>pol,k+': '+[sof,swat,inf,pol].map(v=>v.toFixed(2)).join(' > '));
 }
 for(const k of ['outside','hands','light']){const pol=mean('pol12',k),inf=mean('infRegular',k);assert(pol>inf,k+': POL '+pol.toFixed(2)+' > INF '+inf.toFixed(2));}
 assert.equal(mean('civ','opposite'),0,'the townsman knows nothing of the team drill');
 assert(mean('civGun','muzzle')>.3,'the hunter\'s muzzle rule survives into a house');
});

test('fear takes the part he knows but has not drilled',()=>{
 const [d,u]=men;
 for(const [v,N] of [[d,5000],[u,0]]){
  const r=sk.cqbDress(v,'infRegular','t-fear');const i=S.cqbTenetIndex.funnel;
  r.t[i*4]=.8;r.t[i*4+2]=N;r.t[i*4+3]=0;r.ver++;
 }
 calm(d);calm(u);tick(sk);
 const d0=sk.cqbAvail(d,'funnel'),u0=sk.cqbAvail(u,'funnel');
 assert(Math.abs(d0-u0)<.01,'calm, both use what they know');
 fear(d,200);fear(u,200);tick(sk);
 assert(sk.cqbStress(d)>.95,'the heart says afraid');
 const d1=sk.cqbAvail(d,'funnel'),u1=sk.cqbAvail(u,'funnel');
 assert(d1/d0>.85,'the drilled man keeps it: '+d1.toFixed(2));
 assert(u1/u0<.1,'the man who only knows it loses it: '+u1.toFixed(2));
 calm(d);calm(u);tick(sk);
});

test('recency: rooms drilled fade over months, what he knows over years',()=>{
 const u=men[0],r=sk.cqbDress(u,'infRegular','t-rec'),i=S.cqbTenetIndex.heels;
 r.t[i*4]=.8;r.t[i*4+2]=300;r.t[i*4+3]=0;r.ver++;
 const a0=sk.cqbAuto(u,'heels'),k0=sk.cqbKnows(u,'heels');
 assert(Math.abs(a0-.62)<.01,'300 rooms, fresh: a .62 ('+a0.toFixed(3)+')');
 r.t[i*4+3]=365;r.ver++;
 const a1=sk.cqbAuto(u,'heels');
 assert(a1>.25&&a1<.35,'a year without a team room: a about .3 ('+a1.toFixed(3)+')');
 r.t[i*4+3]=1825;r.ver++;
 const k1=sk.cqbKnows(u,'heels');
 assert(Math.abs(k1/k0-(.5+.5*Math.exp(-1)))<.01,'five years: half kept, the rest down by e');
});

test('the races: the go cue, the doorway decision, and the freeze that ends on MOVE!',()=>{
 const [e,c]=men;
 sk.cqbDress(e,'swat8','t-race-e');sk.cqbDress(c,'civ','t-race-c');calm(e);calm(c);tick(sk);
 /* The man ahead moves at 1.0 s and is through and all right at 2.0 s. */
 const ge=sk.cqbGoAt(e,null,{moved:1,touch:true,through:2}),gc=sk.cqbGoAt(c,null,{moved:1,touch:true,through:2});
 assert(ge.by==='trained'&&ge.at<1.6,'the drilled man goes on the move: '+ge.at.toFixed(2));
 assert(gc.by==='calm'&&gc.at>2,'the calm townsman waits until he is through: '+gc.at.toFixed(2));
 fear(c,175);tick(sk);
 const gf=sk.cqbGoAt(c,null,{moved:1,touch:true,through:2});
 assert(gf.by==='cling'&&gf.at<gc.at,'frightened, he clings to the man ahead: '+gf.at.toFixed(2));
 calm(c);tick(sk);
 const de=sk.cqbDecide(e,4,3,0),dc=sk.cqbDecide(c,4,0,0);
 assert(de.T<dc.T&&de.stationary<.1&&dc.stationary>.9,'the elite read it from outside and decide on the move; the townsman stops in the door');
 /* The freeze: afraid as a man can be and nothing drilled; it does not finish; "MOVE!" ends it. */
 fear(c,200);tick(sk);
 const R=sk.cqbRaceBegin(c,'doorway',{n:5});
 for(let k=0;k<50;k++){tick(sk);sk.time+=.1;sk.cqbRaceStep(c,R,.1);}
 assert(!R.done&&R.frozen,'frozen in the doorway after five seconds');
 sk.cqbRaceCue(c,R,'command',{air:.4});
 let t=0;while(!R.done&&t<3){sk.time+=.1;t+=.1;sk.cqbRaceStep(c,R,.1);}
 assert(R.done&&t<1.5&&R.by==='command','MOVE! ends it inside a second and a half ('+t.toFixed(1)+' s)');
 calm(c);tick(sk);
});

test('switch off: every man is the drilled, calm man',()=>{
 const u=men[0];sk.cqbDress(u,'civ','t-off');fear(u,200);tick(sk);
 S.cqbKnowModel.on=false;
 try{
  assert.equal(sk.cqbAvail(u,'funnel'),1);assert.equal(sk.cqbStress(u),0);
  assert.equal(sk.cqbWeights(u),S.cqbDrilledWeights);
  const d=sk.cqbDecide(u,5,0,0);assert.equal(d.stationary,0);
  assert.equal(sk.cqbTau(u,'heels'),.2);
  assert.equal(sk.cqbDress(u,'INF','t-off2'),null,'no dressing either');
 }finally{S.cqbKnowModel.on=true;calm(u);tick(sk);}
 const w=sk.cqbWeights(u);
 assert(w.danger.centre>.7&&w.danger.hardCorner<.3,'on: the townsman looks at the middle, not the hard corner');
 assert(w.tolerance>.2,'and calls clear with a lot unseen');
});

test('playbooks and eras: I44 grenade-first, POL out of mode, kit by the man\'s era',()=>{
 const u=men[0];
 sk.cqbDress(u,'I44','t-pb1');let pb=sk.cqbPlaybook(u);
 assert.equal(pb.mode,'GRENADE-FIRST');assert.equal(pb.outOfMode,false);assert.equal(pb.prior.device,'FRAG');
 assert.equal(sk.kitYear(u),1944,'a 1944 man carries 1944\'s kit');
 sk.cqbDress(u,'POL','t-pb2-0');pb=sk.cqbPlaybook(u);
 assert.equal(pb.default,'CALLOUT');assert.equal(pb.mode,'DYNAMIC');assert.equal(pb.outOfMode,true);
 assert.deepEqual(pb.book.devices,[],'police never carry grenades');
 sk.cqbDress(u,'INF','t-pb3');pb=sk.cqbPlaybook(u);
 assert.equal(pb.mode,'DYNAMIC');assert.equal(pb.prefer,'DELIBERATE','the Compact is careful');
 assert.equal(sk.kitYear(u),S.pistolsModel.year);
 const r=sk.cqbDoorRead(u,null,null,{n:3});assert(r.T>0&&r.due>sk.time,'the read at a door takes thinking time');
 sk.cqbDress(u,'CIV','t-pb4');assert(sk.cqbDoorRead(u,null,null,{n:3}).T>r.T,'an untrained leader reads it slower');
 S.cqbForcesModel.era=false;try{assert.equal(sk.kitYear(u),null);}finally{S.cqbForcesModel.era=true;}
});

test('the building in contact: its own key, and the attack picks up where it was',()=>{
 const s=make({mode:'skirmish',squads:4,mapSize:180,environment:'winter',fireSupport:'none',fires:'off',timeOfDay:'day',aiProfile:'tactical',weather:'CLEAR',
  lighting:'natural',factions:['coalition','federation']},41);
 s.companyPlan=function(){};
 const b=s.buildings.filter(q=>q.rooms&&q.rooms.length>=3&&!q.ruined&&q.doors.some(d=>d.exterior))[0];
 const blue=s.squads.find(q=>q.team===0).key;
 const ext=b.doors.find(d=>d.exterior);
 const dx=ext.x-b.x,dy=ext.y-b.y,l=Math.hypot(dx,dy)||1;
 const at=s.standable({x:b.x+dx/l*(Math.max(b.w,b.d)/2+12),y:b.y+dy/l*(Math.max(b.w,b.d)/2+12)});
 const ms=s.units.filter(u=>u.squad===blue&&u.alive);
 ms.forEach((u,i)=>{Object.assign(u,s.standable({x:at.x+(i%3),y:at.y+Math.floor(i/3)}));u.path=[];u.slot=null;});
 s.rebuildSpatial();
 const obj={x:b.x-dx/l*80,y:b.y-dy/l*80};
 const t=S._newTask('ATTACK',obj,{by:'player',reason:'test'});
 const sec=s.sectionState(blue);
 sec.task=t;sec.phase='approach';sec.assemblyPoint=obj;
 const was=s.sectionPicture;
 s.sectionPicture=function(key){return key===blue?[{x:b.rooms[0].cx,y:b.rooms[0].cy,time:this.time}]:was.call(this,key);};
 const men=s.sectionMembers(blue),teams=s.fireTeams(sec,men);
 s.attackDrill(sec,men,teams,null,t);
 const key=t.id+':'+b.id+':contact';
 assert(sec.cqbContact&&sec.cqbContact.key===key,'its own key');
 assert(sec.cqc&&sec.cqc.task===key&&sec.cqc.b===b.id,'clearing that house');
 assert.equal(sec.cqbContact.phase,'approach');
 /* The house is cleared: the attack goes on in the phase it was in, and the objective's clearing is still free to start. */
 for(const r of b.rooms)s.markCleared(sec.team,b,r,true);
 sec.cqc.done=true;sec.phase='whatever the clearing left';
 s.time+=1;s.attackDrill(sec,men,teams,null,t);
 assert.equal(sec.cqbContact,null);
 assert(sec.cqbContactDone.includes(b.id),'not cleared twice');
 assert(sec.phase==='approach'||sec.phase==='assemble','the phase came back ('+sec.phase+')');
 assert(sec.cqc.task!==t.id,'the assault\'s own key is untouched');
 s.sectionPicture=was;
 /* Off: as 6.3.4 (no contact clearing). */
 S.cqbForcesModel.town=false;
 try{sec.cqbContactDone=[];sec.cqc=null;sec.phase='approach';for(const r of b.rooms)s.markCleared(sec.team,b,r,false);
  s.sectionPicture=function(key){return key===blue?[{x:b.rooms[0].cx,y:b.rooms[0].cy,time:this.time}]:was.call(this,key);};
  s.time+=2;s.attackDrill(sec,men,teams,null,t);assert(!sec.cqbContact&&!sec.cqc,'town off: no contact clearing');}
 finally{S.cqbForcesModel.town=true;s.sectionPicture=was;}
 /* A defender's post: towards the frame by what he does not know of holding a room. */
 /* A window whose room lets the post stand well back from it (buildingDefence's 1.4 m), with open floor up to it. */
 const postAt=(B,w)=>{const r=B.rooms.find(q=>q.id===w.room);if(!r)return null;const nx=w.axis==='v'?(r.cx>w.x?1:-1):0,ny=w.axis==='v'?0:(r.cy>w.y?1:-1);
  return{r,nx,ny,p:s.floorIn(r,{x:w.x+nx*1.4,y:w.y+ny*1.4})};};
 let W=null;
 for(const B of s.buildings){if(W||!B.rooms||!B.windows||B.ruined)continue;for(const q of B.windows){const a=postAt(B,q);if(a&&dist(a.p,q)>=.95&&[.6,.9].every(k=>!s.blocked(q.x+a.nx*k+1e-6,q.y+a.ny*k+1e-6,.3))){W={B,w:q,...a};break;}}}
 assert(W,'a window with a room deep enough to stand back from it');
 {
  const {B,w,r,nx,ny,p}=W,b=B;
  const post={p,face:{x:w.x-nx*40,y:w.y-ny*40},kind:'window',room:r.id};
  const [d,c]=men;d.bpm=c.bpm=70;d.bpmWork=c.bpmWork=0;
  s.cqbDress(d,'sf','t-post-d');s.cqbDress(c,'civ','t-post-c');s.time+=.1;
  const pd=s.cqbDefPost(d,post,b,b),pc=s.cqbDefPost(c,post,b,b);
  assert(dist(pd.p,post.p)<.3,'the trained man stays back from the window');
  assert(dist(pc.p,w)<dist(post.p,w)-.3,'the untrained man goes up to the frame to see out');
  S.cqbForcesModel.defend=false;try{assert.equal(s.cqbDefPost(c,post,b,b),post);}finally{S.cqbForcesModel.defend=true;}
 }
});

test('halts out of doorways: P.cqbHaltSpot is asked on both halt paths',()=>{
 const M=S.outbreakModel.missions.rescue;
 const s=make({mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8},squads:3,mapSize:M.map,timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',
  fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,factions:['coalition','federation'],aiProfile:'tactical'},7);
 assert(s.outbreak&&s.outbreak.stealth,'a quiet mission');
 const stub=P.cqbHaltSpot,asked=[];
 P.cqbHaltSpot=function(u,at,b){asked.push(u.id);return{x:at.x+1,y:at.y};};
 const IM=S.infectedMindModel,wasOn=IM&&IM.on;
 try{
  for(const minds of [true,false]){
   if(IM)IM.on=minds;
   const team=s.soldiersNow();
   for(const u of team){u.errand=null;u.roeOrder='hold';u.quietAt=0;u.dashing=false;u.manual=false;u.possessed=false;u.slot=null;u.path=[{x:u.x+5,y:u.y}];u.fatigue=.9;}
   s.time=Math.floor(s.time)+10;asked.length=0;
   s.stepOutbreak(.1);
   const halted=team.filter(u=>u.errand&&u.errand.why==='halt');
   assert(halted.length>0,'a halt (minds '+minds+')');
   assert(asked.length>=halted.length,'every halt asked where to stand (minds '+minds+')');
   assert(halted.every(u=>Math.abs(u.errand.at.x-(u.x+1))<1e-6),'and stands there (minds '+minds+')');
  }
  /* A man in a clearing slot is not halted on a doorway. */
  const team=s.soldiersNow();
  for(const u of team){u.errand=null;u.roeOrder='hold';u.quietAt=0;u.path=[{x:u.x+5,y:u.y}];u.fatigue=.9;u.slot=S.cqbSlot({x:u.x,y:u.y});}
  s.time+=10;s.stepOutbreak(.1);
  assert(team.every(u=>!(u.errand&&u.errand.why==='halt')),'no halts mid-room');
 }finally{P.cqbHaltSpot=stub;if(IM)IM.on=wasOn;}
});

test('the House: read as rooms from its walls',()=>{
 const s=make({squads:3,mapSize:120,mode:'survival',scenario:'house'},1);
 const b=s.buildings[0];
 assert(!b.rooms,'the House has no plan of its own');
 const plan=S.cqbPlanFromWalls(s,b);
 assert(plan&&plan.rooms.length>=7,'its rooms: '+(plan&&plan.rooms.length));
 assert.equal(plan.doors.filter(d=>d.exterior).length,2,'the south door and the north door');
 assert(plan.windows.length>=4,'its windows');
 /* Every room can be reached from the south door through the plan's doors. */
 const south=plan.doors.find(d=>d.exterior&&d.y>b.y);
 const seen=new Set([south.rooms[0]]),todo=[south.rooms[0]];
 while(todo.length){const r=todo.pop();for(const d of plan.doors)if(d.rooms.includes(r))for(const o of d.rooms)if(o>=0&&!seen.has(o)){seen.add(o);todo.push(o);}}
 assert.equal(seen.size,plan.rooms.length,'all joined up');
 assert.equal(b.rooms,undefined,'reading it changes nothing until the House mode asks');
});

console.log(n+' passed');
