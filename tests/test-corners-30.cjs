/* Combined Arms 3.0 — corners: leaning round cover, and firing blind over it (corners.js).

   What these check, on staged ground: a man at the end of a wall who cannot see round it leans out and
   then can; while he leans he is seen, and can be hit, only by what is out past the edge; a man who knows
   how leans out less far; nobody leans through the wall he is against; the lean ends when he moves. And a
   frightened, badly trained man pinned behind a wall with the enemy close fires blind over it, without
   seeing, hitting almost nothing but putting rounds close over the enemy's heads, while a trained one with
   the enemy well off does not; and nobody fires blind with nothing to fire over or round. Shape and
   direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
/* Bare ground, two riflemen, and whatever wall the test puts down. */
function pair(seed,walls){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off'};
 const s=new S(seed);s.setAutoplay&&s.setAutoplay(false);
 /* Staged man by man: the player's section does not re-site them (Field Kit 3.1 harbour). */
 s.sectionInitiative=false;
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];
 let id=9000;for(const w of walls||[])s.objects.push({id:id++,z:0,material:'brick',hp:900,maxHp:900,...w});
 s.rebuildSpatial&&s.rebuildSpatial();
 const a=s.units.find(u=>u.team===0&&u.weapon==='RIFLE'),b=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 for(const u of s.units)if(u!==a&&u!==b){u.alive=false;u.editorRemoved=true;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 for(const u of [a,b]){Object.assign(u,{path:[],slot:null,memory:null,seen:[],spotted:{},suppression:0,cooldown:0});}
 return{s,a,b};
}
const run=(s,sec,each)=>{for(let i=0;i<sec*30&&!s.result;i++){if(each)each(i);s.step(1/30);}};
/* The end of a tall wall running north–south: x 59.8–60.2, y 45–55. A man hugging its west face 0.3 m in
   from its south end; the enemy out to the east, round the corner from him. */
const WALL={x:60,y:50,w:.4,d:10,h:2.9};
const CORNER={x:59.35,y:54.7},ROUND={x:80,y:58};

/* ---- leaning ------------------------------------------------------------------------------------ */

test('At the end of a wall he cannot see round, he leans out past the edge and can',()=>{
 const {s,a,b}=pair(3101,[WALL]);
 Object.assign(a,CORNER,{posture:'crouch',roe:'hold'});Object.assign(b,ROUND,{posture:'stand',roe:'hold'});
 assert.equal(s.viewPosture(a,b),null,'the staging is wrong: he can see round the wall from where he stands');
 const plan=s.leanView(a,b,'crouch',0);
 assert(plan,'no lean from the end of the wall sees round it');
 s.setLean(a,plan,b);
 let saw=false;
 run(s,3,()=>{a.leanTo=plan.side*plan.reach;a.angle=Math.atan2(b.y-a.y,b.x-a.x);if((a.seen||[]).includes(b.id))saw=true;});
 assert(Math.abs(a.lean)>.3,'he never leaned out: lean '+a.lean);
 assert(saw,'leaning out round the corner, he still never saw the man out there');
 const gp=s.gunPoint(a);
 assert(gp&&Math.hypot(gp.x-a.x,gp.y-a.y)>.3,'his weapon is still behind the wall with his feet');
 /* A round fired from there goes past the corner, not into it. */
 /* (Raise 7.124) staged ready, as the rest of the shot is: his weapon up and his swing stopped (the battle is not stepped) */
 Object.assign(a,{aimTarget:b.id,aimReady:0,cooldown:0,raise:1,_yawV:0,aimPoint:{x:b.x,y:b.y,t:s.time}});
 const before=s.projectiles.length;s.shoot(a,b);
 assert(s.projectiles.length>before,'leaning out with a man in view, he could not fire');
 const p=s.projectiles.at(-1);
 assert(!s.ray({x:gp.x,y:gp.y,z:p.z},{x:b.x,y:b.y,z:p.z}),'the round leaves from behind the wall');
});

test('Leaning, he is seen by his head and shoulder only — harder to pick out — and that is all that can be hit',()=>{
 const {s,a,b}=pair(3102,[WALL]);
 Object.assign(a,CORNER,{posture:'crouch',roe:'hold'});Object.assign(b,ROUND,{posture:'stand',roe:'hold'});
 assert(!s.sight(b,a),'the staging is wrong: he can be seen standing behind the wall');
 const plan=s.leanView(a,b,'crouch',0);
 run(s,1,()=>{a.leanTo=plan.side*plan.reach;a.angle=Math.atan2(b.y-a.y,b.x-a.x);});
 assert(s.sight(b,a),'leaning right out, nothing of him can be seen from round the corner');
 assert.equal(s._sightPart,a,'seen round the corner by his whole body, not by what shows past the edge');
 const full=s.conspicuity(b);                     // an unrelated sight test clears the flag
 s.sight(b,a);const part=s.conspicuity(a);
 a.lean=0;a.leanX=0;a.leanY=0;s.sight(b,b);const whole=s.conspicuity(a);
 assert(part<whole*.6,'a head at a corner is picked out as fast as a man: '+part.toFixed(2)+' against '+whole.toFixed(2));
 void full;
 /* His body stays behind the wall; his head is out past the end of it. */
 run(s,.5,()=>{a.leanTo=plan.side*plan.reach;a.angle=Math.atan2(b.y-a.y,b.x-a.x);});
 const boxes=s.bodyVolumes(a),head=boxes.find(x=>x.region==='brain'),legs=boxes.filter(x=>x.region==='legs');
 assert(Math.hypot(head.x-a.x,head.y-a.y)>.3,'his head did not go out with the lean');
 for(const l of legs)assert(Math.hypot(l.x-a.x,l.y-a.y)<.2,'his legs went out round the corner with his head');
 const aim=s.aimPointFor(b,a);
 assert(aim.z!=null&&aim.x!=null,'the man round the corner has no aim at the head showing past the edge');
 assert(Math.hypot(aim.x-a.x,aim.y-a.y)>.2,'he aims at where the man\'s feet are, inside the wall');
});

test('A man who knows how leans out no further than he has to; one who does not leans right out',()=>{
 const {s,a,b}=pair(3103,[WALL]);
 Object.assign(a,CORNER,{posture:'crouch'});Object.assign(b,ROUND,{posture:'stand'});
 const trained=s.leanView(a,b,'crouch',.85),green=s.leanView(a,b,'crouch',.2);
 assert(trained&&green,'no lean sees round the corner');
 assert(trained.reach<green.reach,'the trained man leaned out '+trained.reach+' m, as far as the green one ('+green.reach+')');
});

test('Nobody leans through the wall he is against, or round a wall with no end near him',()=>{
 const {s,a,b}=pair(3104,[WALL]);
 Object.assign(a,{x:59.35,y:50,posture:'crouch'});Object.assign(b,{x:80,y:50,posture:'stand'});
 assert.equal(s.leanView(a,b,'crouch',0),null,'leaning from the middle of a wall, he saw through it');
 assert.equal(s.leanView(a,b,'stand',0),null,'leaning from the middle of a wall, standing, he saw through it');
});

test('Leaning out is something he does standing still: it ends when he moves',()=>{
 const {s,a,b}=pair(3105,[WALL]);
 Object.assign(a,CORNER,{posture:'crouch'});Object.assign(b,ROUND,{posture:'stand',roe:'hold'});
 const plan=s.leanView(a,b,'crouch',0);
 run(s,1,()=>{a.leanTo=plan.side*plan.reach;});
 assert(a.lean,'he never leaned');
 a.path=s.pathTo(a,{x:50,y:54.7});
 run(s,.5,()=>{a.leanTo=plan.side*plan.reach;});
 assert.equal(a.lean,0,'he walked off still leaning out');
 /* (Muzzles 7.30) not leaning, his weapon is his own muzzle, in his hands (muzzles.ts), not out where the lean was */
 const gp=s.gunPoint(a),own=s.manMuzzle?s.manMuzzle(a,a.aimAngle??a.angle??0):null;
 if(own)assert(gp&&Math.hypot(gp.x-own.x,gp.y-own.y,gp.z-own.z)<1e-6,'walking, his weapon is still out where the lean was');
 else assert.equal(gp,null,'walking, his weapon is still out where the lean was');
});

test('Left to himself, a man put at the end of a wall watches round it',()=>{
 const {s,a,b}=pair(3106,[WALL]);
 Object.assign(a,CORNER,{posture:'crouch',roe:'free',stanceOrder:'auto'});Object.assign(b,ROUND,{posture:'stand',roe:'hold'});
 a.memory={x:b.x,y:b.y,time:s.time,id:b.id,source:'sight'};
 let leaned=0,saw=false;
 run(s,6,()=>{a.memory.time=s.time;if(a.lean)leaned++;if((a.seen||[]).includes(b.id))saw=true;});
 assert(leaned>30,'he never leaned out to look round the corner at the man he knew was there');
 assert(saw,'he leaned out and still never saw him');
});

/* ---- somewhere else next time ------------------------------------------------------------------------ */

test('A watcher holds his aim on the spot a head went down: far off a metre or two is still on it, close it is not',()=>{
 const aimFor=(range,moved)=>{
  const {s,a,b}=pair(3301,[]);
  Object.assign(a,{x:40,y:60,posture:'prone',roe:'free'});Object.assign(b,{x:40+range,y:60,posture:'crouch',roe:'hold'});
  s.faceNow&&s.faceNow(a,0);
  /* He had his sights on the man, who went down (and out of his sight picture); now he is up again,
     `moved` metres along. */
  Object.assign(a,{aimTarget:null,aimReady:0,cooldown:0,aimPoint:{x:b.x,y:b.y,t:s.time,id:b.id}});
  b.y+=moved;
  s.shoot(a,b);
  return Math.max(0,a.aimReady-s.time);
 };
 const w=aimFor(200,0);
 assert.equal(aimFor(200,2),w,'at 200 m, two metres along the parapet cost the watcher his sight picture');
 assert(aimFor(20,2)>0,'at 20 m he was on a head that came up two metres from where it went down, with no swing at all');
 assert(aimFor(20,3.5)>aimFor(20,1.6),'three and a half metres along cost him no more than a metre and a half');
});

test('Close to, a man who knows his business comes up somewhere else each time; a green one comes up where he went down',()=>{
 const spots=skill=>{
  const {s,a,b}=pair(3302,[{x:60.7,y:60,w:.4,d:8,h:1.15}]);
  Object.assign(a,{x:60,y:60,posture:'crouch',roe:'free',stanceOrder:'auto'});Object.assign(b,{x:95,y:60,posture:'stand',roe:'hold'});
  const base=s.skill;s.skill=function(u,name){return u===a?skill:base.call(this,u,name);};
  /* His section's place for him: behind the wall, facing the enemy, watching and holding his fire (so the
     man he is watching lives long enough to be watched). */
  a.slot={x:60,y:60,posture:'fire',pace:'walk',fire:{mode:'hold'},face:{x:b.x,y:b.y}};
  /* ...and the man he is watching does not shoot back: this is about where he comes up, not who wins. */
  const sh=s.shoot,tg=s.throwGrenade;s.shoot=function(u,t){if(u!==b)return sh.call(this,u,t);};s.throwGrenade=function(u,t){return u===b?false:tg.call(this,u,t);};
  const ups=[];let was=false;
  run(s,40,()=>{a.memory={x:b.x,y:b.y,time:s.time,id:b.id,source:'sight'};a.suppression=Math.min(a.suppression,.3);
   const up=!!(a.peek&&a.peek.up);if(up&&!was)ups.push({x:a.x,y:a.y});was=up;});
  let moved=0;for(let i=1;i<ups.length;i++)if(Math.hypot(ups[i].x-ups[i-1].x,ups[i].y-ups[i-1].y)>.6)moved++;
  return{ups:ups.length,moved,shifts:s.stats.peekShifts||0};
 };
 const good=spots(.85),green=spots(.2);
 assert(good.ups>=3,'the trained man only came up '+good.ups+' times in forty seconds');
 assert(good.moved>=Math.floor((good.ups-1)/2),'he came up somewhere else '+good.moved+' times in '+good.ups);
 assert.equal(green.shifts,0,'the green man moved along his cover between looks');
});

/* ---- firing blind ---------------------------------------------------------------------------------- */

/* A wall that hides a kneeling man, and the enemy standing in the open beyond it. */
const LOW={x:60.7,y:60,w:.4,d:6,h:1.3};
function blindField(seed,skill,range,team){
 const {s,a,b}=pair(seed,[LOW]);
 const [me,them]=team===1?[b,a]:[a,b];
 Object.assign(me,{x:60,y:60,posture:'crouch',roe:'free',stanceOrder:'auto'});
 Object.assign(them,{x:60+range,y:60,posture:'stand',roe:'hold'});
 /* ...and he holds his fire, as `roe:'hold'` says, which his own section would free: this is about the blind fire, not
    who wins. (Until Move 6.1 the grenade he decided to throw as he got down always failed, because he was flat in the
    same step and a prone man's throw does not reach 28 m; with a body under him he is still on his feet when he throws,
    and the blast by the pinned man puts him down under the shellfire with his own fire held, explosions.js, after
    which he never fires blind again.) */
 const sh=s.shoot,tg=s.throwGrenade;s.shoot=function(u,t){if(u!==them)return sh.call(this,u,t);};s.throwGrenade=function(u,...r){return u===them?false:tg.call(this,u,...r);};
 const base=s.skill;s.skill=function(u,name){return u===me?skill:base.call(this,u,name);};
 s.faceNow&&s.faceNow(me,0);
 return{s,me,them};
}
function pinnedFor(s,me,them,sec){
 let maxSupp=0,sawHim=false;const hp=them.hp;
 run(s,sec,()=>{me.suppression=.8;me.memory={x:them.x,y:them.y,time:s.time,id:them.id,source:'sight'};
  them.suppression=Math.max(0,them.suppression);maxSupp=Math.max(maxSupp,them.suppression);
  if(s.stats.blindShots&&(me.seen||[]).includes(them.id))sawHim=true;});
 return{shots:s.stats.blindShots||0,bursts:s.stats.blindBursts||0,hits:s.stats.blindHits||0,maxSupp,sawHim,hurt:them.hp<hp};
}

test('Pinned behind a wall with the enemy close, a frightened green man puts his rifle over it and fires blind',()=>{
 const {s,me,them}=blindField(3201,.2,28);
 assert(s.protectedAt(me,them,'crouch'),'the staging is wrong: the wall does not cover him');
 const r=pinnedFor(s,me,them,20);
 assert(r.bursts>=3,'twenty seconds pinned with the enemy at 28 m: '+r.bursts+' bursts of blind fire');
 assert(r.shots>=r.bursts*2,'blind bursts of '+(r.shots/r.bursts).toFixed(1)+' rounds: he is working the trigger, not aiming');
 assert(!r.sawHim,'firing "blind" he could see the man he was firing at: his head was over the wall');
 assert(r.maxSupp>.1,'blind rounds never came close enough over the enemy to put him down (max suppression '+r.maxSupp.toFixed(2)+')');
 assert(r.hits<=Math.ceil(r.shots*.15),r.hits+' hits from '+r.shots+' rounds fired blind');
});

test('The same for a man of the other side, under his own section rather than the player',()=>{
 const {s,me,them}=blindField(3202,.2,28,1);
 const r=pinnedFor(s,me,them,20);
 assert(r.bursts>=2,'pinned, green, enemy at 28 m, AI side: '+r.bursts+' bursts');
});

/* Close to, a trained man's answer to an enemy he cannot see over a wall is a grenade (ai-soldier.js). */
test('A trained man keeps his head down: with the enemy well off he never fires blind, and close to far less than a green man',()=>{
 const far=blindField(3203,.9,80),rf=pinnedFor(far.s,far.me,far.them,25);
 assert.equal(rf.bursts,0,'a disciplined man fired blind at 80 m');
 /* Over three stagings: every man has his own hands, eyes and nerve (talent.js), and one pair on its own
    is a few bursts either way. */
 let rn={bursts:0},rg={bursts:0};
 for(const seed of [3204,3206,3208]){
  const near=blindField(seed,.9,15),green=blindField(seed,.2,15);
  rn.bursts+=pinnedFor(near.s,near.me,near.them,25).bursts;rg.bursts+=pinnedFor(green.s,green.me,green.them,25).bursts;
 }
 assert(rg.bursts>rn.bursts,'at 15 m the trained man fired blind as often as the green one ('+rn.bursts+' against '+rg.bursts+')');
});

test('With nothing to fire over or round, nobody fires blind',()=>{
 const {s,a,b}=pair(3205,[]);
 Object.assign(a,{x:60,y:60,posture:'prone',roe:'free',stanceOrder:'auto'});Object.assign(b,{x:85,y:60,posture:'stand',roe:'hold'});
 const base=s.skill;s.skill=function(u,name){return u===a?.1:base.call(this,u,name);};
 run(s,15,()=>{a.suppression=.8;a.memory={x:b.x,y:b.y,time:s.time,id:b.id,source:'sight'};});
 assert.equal(s.stats.blindShots||0,0,'lying in the open, he "fired blind over" nothing');
});

console.log(n+' corners checks passed');
