/* Senses 2.7 — what a man sees, hears and fights with, and the light and noise he does it in.

   What these check: a man faces what he shoots and turns at a rate a body turns; his eyes see what his
   head is pointed at, well in the middle and only movement at the edge, and not behind him; he hears
   boots in the dark and less of them in a storm; the town has a power network that lights it, fails
   like a network and is shot out a lamp at a time; light reaches perception and men act on it; flares
   are candles of the size they are and light both sides; a room hides a man by day and shows him at
   night, and a section holding ground takes the windows; and the new sounds render. Shape and
   direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const G=require('../game/gunaudio.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',...extra};
 const s=new S(seed);s.setAutoplay&&s.setAutoplay(false);
 /* Staged man by man: the player's sections do not re-site them (Field Kit 3.1 harbour). */
 s.sectionInitiative=false;
 return s;
}
/* Bare ground, two men and nobody else. */
function pair(seed,extra){
 const s=field(seed,extra);
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial&&s.rebuildSpatial();
 const a=s.units.find(u=>u.team===0&&u.weapon==='RIFLE'),b=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 for(const u of s.units)if(u!==a&&u!==b){u.alive=false;u.editorRemoved=true;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 for(const u of [a,b]){u.path=[];u.slot=null;u.memory=null;u.seen=[];u.spotted={};u.suppression=0;}
 return{s,a,b};
}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const run=(s,sec)=>{for(let i=0;i<sec*30&&!s.result;i++)s.step(1/30);};

/* ---- the body --------------------------------------------------------------------------------- */

test('A man turns at the rate a body turns, and does not fire at a man behind him until he has',()=>{
 const {s,a,b}=pair(4242);
 Object.assign(a,{x:60,y:60,posture:'stand',roe:'free'});Object.assign(b,{x:30,y:60,posture:'stand',roe:'hold'});
 s.faceNow(a,0);                                         // facing east; the target is due west
 const shots=s.stats.shots;
 s.shoot(a,b);
 assert.equal(s.stats.shots,shots,'fired behind himself');
 let turned=null;
 for(let i=0;i<90;i++){s.step(1/30);if(Math.abs(wrap(a.facing-Math.PI))<.2&&turned==null)turned=i/30;}
 assert(turned!=null,'never turned onto a target he had been told to shoot');
 assert(turned>.35,'turned half a circle in '+turned.toFixed(2)+' s — no body does that');
 assert(turned<2,'took '+turned.toFixed(2)+' s to turn round standing');
 /* Lying down he turns far slower: he has to shuffle round on his elbows. */
 const p=pair(4242);p.a.posture='prone';Object.assign(p.a,{x:60,y:60});Object.assign(p.b,{x:30,y:60,roe:'hold',posture:'stand'});
 p.s.faceNow(p.a,0);p.a._turnTo=Math.PI;p.a._turnUntil=p.s.time+10;
 const f0=p.a.facing;for(let i=0;i<15;i++)p.s.step(1/30);
 assert(Math.abs(wrap(p.a.facing-f0))<1,'a prone man spun round like a standing one');
});

test('Every round an infantryman fires leaves along his trunk',()=>{
 const s=field(777,{squads:3});s.setAutoplay(true);
 let bad=0,count=0;const shoot=s.shoot;
 s.shoot=function(u,t){const b=this.stats.shots,r=shoot.call(this,u,t);
  if(this.stats.shots>b&&!u.vehicle&&this.hasBody(u)){count++;if(Math.abs(wrap(Math.atan2(t.y-u.y,t.x-u.x)-u.facing))>.45)bad++;}return r;};
 run(s,120);
 assert(count>20,'only '+count+' rounds in two minutes');
 assert.equal(bad,0,bad+' of '+count+' rounds fired well off the line the man was facing');
});

test('Walking with a target off to the side: a trained man keeps his weapon on it and side-steps; an untrained one faces his route',()=>{
 /* (Breaking trail 7.82) this field lies under its winter district's own snow, in which a man walks slowly and his route
    bends round the deeper drifts (trail.ts): the target is then no longer square to his way, which is what this asks of.
    The walk in snow is test-trail's; here he walks the ground as it was. */
 const TR=S.trailModel,trailWas=TR?TR.on:false;if(TR)TR.on=false;
 try{
 for(const skill of [.85,.1]){
  const {s,a,b}=pair(99);
  Object.assign(a,{x:40,y:60,posture:'stand',roe:'hold',pace:'walk'});Object.assign(b,{x:40,y:20,posture:'stand',roe:'hold'});
  s.glideSkill=()=>skill;
  a.path=s.pathTo(a,{x:100,y:60});a.aimTarget=b.id;a.seen=[b.id];
  const x0=a.x;
  for(let i=0;i<60;i++){a.aimTarget=b.id;a.seen=[b.id];s.step(1/30);}
  const onTarget=Math.abs(wrap(a.facing-Math.atan2(b.y-a.y,b.x-a.x)))<.3,onRoute=Math.abs(wrap(a.facing-0))<.3;
  if(skill>.5){assert(onTarget,'trained, he walked with his weapon pointed down the route');}
  else assert(onRoute,'untrained, he walked sideways with his weapon on the target');
  assert(a.x>x0+1,'he did not walk');
 }
 }finally{if(TR)TR.on=trailWas;}
});

test('A head turns further and faster than the trunk, as far as the neck lets it',()=>{
 const {s,a}=pair(5);
 Object.assign(a,{x:60,y:60,posture:'stand'});s.faceNow(a,0);
 a._look=2.5;a._lookKind='test';s.thinkUnit=function(){};  // hold his attention where we put it
 for(let i=0;i<20;i++)s.step(1/30);
 const rel=Math.abs(wrap(a.head-a.facing));
 assert(rel>1.1&&rel<=S.senseModel.neck+1e-6,'head '+rel.toFixed(2)+' rad off the trunk');
});

/* ---- the eye ---------------------------------------------------------------------------------- */

test('The eye: a man straight ahead is found, a still man behind him is not, and the edge sees movement before stillness',()=>{
 const {s,a,b}=pair(12);
 Object.assign(a,{x:60,y:60,posture:'stand'});s.faceNow(a,0);
 const ahead=s.eyeWeight(a,{x:100,y:60,path:[],posture:'stand'},40).rate,behind=s.eyeWeight(a,{x:20,y:60,path:[],posture:'stand'},40).rate;
 assert.equal(ahead,1);assert.equal(behind,0,'saw behind his head');
 const edgeStill=s.eyeWeight(a,{x:60,y:100,path:[],posture:'stand'},40).rate;
 const edgeMoving=s.eyeWeight(a,{x:60,y:100,path:[{x:61,y:100}],_speed:1.5,posture:'stand'},40).rate;
 assert(edgeMoving>edgeStill,'movement at the edge of the eye is no easier to catch than stillness');
 /* In the flesh: a man lying still behind him is not found in ten seconds; turn round and he is. */
 Object.assign(b,{x:30,y:60,posture:'crouch',path:[]});
 for(let t=0;t<10;t+=.4){s.time+=.4;s.perceive(a);}
 assert(!(a.seen||[]).includes(b.id),'saw a still man behind him');
 s.faceNow(a,Math.PI);
 let found=false;for(let t=0;t<10&&!found;t+=.4){s.time+=.4;s.perceive(a);found=(a.seen||[]).includes(b.id);}
 assert(found,'did not see him once he turned round');
});

test('Fear narrows the field; at night the middle of the eye is no better than just off it',()=>{
 const {s,a}=pair(13);
 Object.assign(a,{x:60,y:60});s.faceNow(a,0);
 const side={x:80,y:78,path:[{x:81,y:78}],_speed:1.5,posture:'stand'};
 a.suppression=0;const calm=s.eyeWeight(a,side,27).rate;a.suppression=1;const scared=s.eyeWeight(a,side,27).rate;
 assert(scared<calm*.7,'suppression did not narrow the field');
 const n=pair(13,{timeOfDay:'night'});n.s.faceNow(n.a,0);Object.assign(n.a,{x:60,y:60,suppression:0});
 const centre=n.s.eyeWeight(n.a,{x:100,y:60,path:[],posture:'stand'},40).rate,off=n.s.eyeWeight(n.a,{x:95,y:75,path:[],posture:'stand'},38).rate;
 assert(centre<1,'at night the centre of the eye is as good as by day');
 assert(off>=centre*.6,'at night looking a little to the side of a thing is much worse than straight at it');
});

/* ---- the ear ---------------------------------------------------------------------------------- */

test('Boots are heard in the dark behind a man, and much less in a storm',()=>{
 const heard=weather=>{
  let count=0;
  for(const seed of [1,2,3,4,5,6]){
   const {s,a,b}=pair(seed,{timeOfDay:'night',weather});
   Object.assign(a,{x:60,y:60,posture:'crouch'});s.faceNow(a,0);
   Object.assign(b,{x:48,y:60,posture:'stand',pace:'walk'});
   b.path=s.pathTo(b,{x:48,y:90});b._speed=1.5;
   for(let t=0;t<6&&!(a.memory&&a.memory.heard==='movement');t+=.4){s.time+=.4;b._speed=1.5;s.hearMovement(a);}
   if(a.memory&&a.memory.heard==='movement')count++;
  }
  return count;
 };
 const quiet=heard('CLEAR'),storm=heard('STORM');
 assert(quiet>=4,'a man walking twelve metres behind a sentry at night was heard '+quiet+' times in 6');
 assert(storm<quiet,'the storm masked nothing ('+storm+' against '+quiet+')');
});

/* ---- the network -------------------------------------------------------------------------------- */

test('The town has a network the settings shape: none, sparse and dense; and a grid that is down has no mains',()=>{
 const poles=p=>{const s=field(4242,{timeOfDay:'night',power:p,grid:'intact'});s.step(1/30);return s.powerReport();};
 const none=poles(0),sparse=poles(1),dense=poles(3);
 assert.equal(none.poles,0);assert.equal(none.lamps,0);
 assert(sparse.poles>5,'sparse has '+sparse.poles+' poles');
 assert(dense.poles>sparse.poles&&dense.lamps>sparse.lamps,'dense is not denser than sparse');
 assert(dense.lit>dense.lamps*.6,'an intact grid at night has '+dense.lit+' of '+dense.lamps+' lamps lit');
 const down=(()=>{const s=field(4242,{timeOfDay:'night',power:2,grid:'down'});s.step(1/30);return s.powerReport();})();
 assert.equal(down.mains,false);
 assert.equal(down.lit,0,'street lamps lit with the grid down');
 const day=(()=>{const s=field(4242,{timeOfDay:'day',power:3,grid:'intact'});s.step(1/30);return s.powerReport();})();
 assert.equal(day.lit,0,'street lamps burning at noon');
});

function litTown(seed,extra){
 const s=field(seed,{timeOfDay:'night',power:3,grid:'intact',...(extra||{})});
 for(const u of s.units){u.alive=false;u.editorRemoved=true;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 return s;
}
test('A lamp lights the street under it and the wall stops it; a lit room lights its floor and throws light out of its window',()=>{
 const s=litTown(4242);
 const lamp=s.power.lights.find(l=>l.kind==='street'&&l.lit);
 assert(lamp,'no lit street lamp');
 const under=s.staticLux({x:lamp.x,y:lamp.y});
 assert(under>20&&under<200,'under a street lamp: '+under.toFixed(1)+' lux');
 /* sixty metres off a lamp, at the point there furthest from every other lamp (a lit town is lit street after street:
    seed 4242's 41 lamps on 180 m by 132 leave none 25 m clear since Live wires 7.305 laid its network from the same
    draw the page makes; the clearest is 20.7 m off) */
 const litL=s.power.lights.filter(l=>l.kind==='street'&&l.lit);let farAt=null,clear=0;
 for(const L of litL)for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p={x:L.x+Math.cos(a)*60,y:L.y+Math.sin(a)*60};
  if(!(p.x>2&&p.y>2&&p.x<s.map.w-2&&p.y<s.map.h-2))continue;
  const c=Math.min(...litL.map(o=>Math.hypot(o.x-p.x,o.y-p.y)));if(c>clear){clear=c;farAt={L,p};}}
 assert(farAt&&clear>15,'nowhere sixty metres off a lamp is 15 m clear of the others: '+clear.toFixed(1)+' m');
 const far=s.staticLux(farAt.p),underL=s.staticLux({x:farAt.L.x,y:farAt.L.y});
 assert(far<underL/10,'sixty metres off is as bright as under the lamp');
 assert(s.lightLevelAt({x:lamp.x,y:lamp.y})>s.ambientLight()+.25,'the level under the lamp is hardly above the night');
 /* Behind a building from a lamp: dark. A point inside a building is not behind it: a lit room lights its own floor
    (seed 4242 put two of the twelve lamps' points in lit rooms, 36 and 39 lux from the room's bulb a metre off, none
    from the lamp, and the check read them as light through the wall). */
 let shadowed=0,open=0;
 for(const l of s.power.lights.filter(x=>x.lit&&x.kind==='street').slice(0,12)){
  for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p={x:l.x+Math.cos(a)*12,y:l.y+Math.sin(a)*12};
   if(s.buildingAt&&s.buildingAt(p.x,p.y))continue;
   const clear=s.lightClear({x:l.x,y:l.y,z:l.z},{x:p.x,y:p.y,z:(s.heightAt?.(p.x,p.y)||0)+1});
   if(clear)open++;else{shadowed++;assert(s.staticLux(p)<s.staticLux({x:l.x,y:l.y})*.5,'a point in a wall\'s shadow is lit');}}
 }
 assert(shadowed>0&&open>0,'no shadows anywhere round twelve lamps');
 const room=s.power.lights.find(l=>l.kind==='room'&&l.lit&&!l.storey);
 if(room){
  /* the light a man in it stands in: the room's own bulb, baked inside storey by storey (interior-light.js, since Glass
     and windows); the street's map keeps what a bulb throws outside its walls */
  assert(s.luxAt({x:room.x,y:room.y,z:1})>10,'a lit room is dark inside');
  const b=s.buildings[room.building],w=(b.windows||[]).find(x=>x.room===room.room);
  if(w){const out={x:w.x+(w.x-room.x)/Math.max(1,Math.hypot(w.x-room.x,w.y-room.y))*2,y:w.y+(w.y-room.y)/Math.max(1,Math.hypot(w.x-room.x,w.y-room.y))*2};
   assert(s.staticLux(out)>.2,'no light out of a lit room\'s window');}
 }
});

test('The network fails like one: a round through a lamp puts out that lamp; a line brought down trips the feeder, which recloses onto the fault and locks out',()=>{
 const s=litTown(777);
 const lamps=s.power.lights.filter(l=>l.kind==='street'&&l.lit);
 const one=lamps[0],before=lamps.length;
 s.breakLight(one,'test');
 assert(!one.lit&&one.broken);
 assert.equal(s.power.lights.filter(l=>l.kind==='street'&&l.lit).length,before-1,'breaking one lamp put out others');
 /* A pole on the main line, down, with its conductors shorting to earth. */
 const pole=s.power.nodes.find(n=>n.kind==='pole'&&n.up>=0&&s.power.nodes[n.up].kind==='feed')||s.power.nodes.find(n=>n.kind==='pole');
 s.powerFault(pole.id,'test',true);s.energise();
 assert.equal(s.powerReport().lit,0,'the lights stayed on through a trip');
 for(let t=0;t<12;t+=.5){s.time+=.5;s.stepPower(.5);}
 const r=s.powerReport();
 assert(r.trips>=3,'the feeder tripped '+r.trips+' times');
 assert(r.lockout,'it did not lock out on a fault that stayed there');
 assert.equal(r.lit,0);
 /* A trip on a fault that clears itself comes back. */
 const t=litTown(777);const lit0=t.powerReport().lit;
 t.powerFault(t.power.nodes.find(n=>n.kind==='pole').id,'lightning on the line',false);t.energise();
 assert.equal(t.powerReport().lit,0);
 for(let i=0;i<8;i++){t.time+=.5;t.stepPower(.5);}
 assert.equal(t.powerReport().lit,lit0,'the lights did not come back after a passing fault');
});

test('A round through a lamp head breaks it',()=>{
 const s=field(4242,{timeOfDay:'night',power:3,grid:'intact'});
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 const lamp=s.power.lights.find(l=>l.kind==='street'&&l.lit);
 const u=s.units.find(v=>v.team===0&&v.weapon==='RIFLE');
 for(const v of s.units)if(v!==u){v.alive=false;v.editorRemoved=true;}
 const spot=s.standable({x:lamp.x+12,y:lamp.y+4});Object.assign(u,{x:spot.x,y:spot.y,path:[],slot:null,posture:'stand',suppression:0,roe:'free'});
 s.faceNow(u,Math.atan2(lamp.y-u.y,lamp.x-u.x));
 let broke=false;
 for(let k=0;k<30&&!broke;k++){
  u.cooldown=0;u.aimTarget='lamp:'+lamp.id;u.aimReady=0;u.reloadUntil=0;u.rounds=Math.max(u.rounds,5);
  s.shoot(u,{x:lamp.x,y:lamp.y,aimZ:lamp.z,id:'lamp:'+lamp.id,lamp:lamp.id});
  for(let i=0;i<10;i++)s.step(1/30);
  broke=lamp.broken;
 }
 assert(broke,'thirty aimed rounds at a lamp twelve metres off and it still burns');
});

/* ---- light in perception, and what men do about it ---------------------------------------------- */

test('At night a man under a lamp is seen where a man in the dark is not, and a man standing in the light sees little in the dark',()=>{
 const s=litTown(4242);
 const lamp=s.power.lights.find(l=>l.kind==='street'&&l.lit);
 const lit={x:lamp.x,y:lamp.y},dark=(()=>{for(let r=40;r<120;r+=5)for(let a=0;a<6.3;a+=.4){const p={x:lamp.x+Math.cos(a)*r,y:lamp.y+Math.sin(a)*r};if(p.x>3&&p.y>3&&p.x<s.map.w-3&&p.y<s.map.h-3&&s.staticLux(p)<.05)return p;}return null;})();
 assert(dark,'nowhere dark in a dense lit town');
 assert(s.lightFactor(lit)>s.lightFactor(dark)*1.5,'the lamp gives a man in its light no more outline than the dark');
 assert(s.darkRate(lit)>s.darkRate(dark)*2,'a man under the lamp is made out no faster than a man in the dark');
 /* His eyes: an hour in the dark, then under the lamp. */
 const u=s.units[0];u.alive=true;u.editorRemoved=false;Object.assign(u,{x:lamp.x,y:lamp.y,nightSight:false});   // his own eyes, not goggles (Factions 4.3)
 /* (As dark as it is) asked as what is left of how far he sees a man in the dark, whichever model of the eye is on */
 const v=s.units.find(w=>w!==u);v.alive=true;v.editorRemoved=false;Object.assign(v,dark);
 const wait=(secs)=>{for(let i=0;i<secs/.4;i++){s.time+=.4;s.tick++;s.stepAdaptation(u);}},left=()=>s.adapted(u,v,1,1,true).range;
 Object.assign(u,dark);u._adapt=1;u._adaptAt=s.time;u._eyN=undefined;wait(4);
 const used=left();Object.assign(u,{x:lamp.x,y:lamp.y});wait(4);
 const lost=left();assert(lost<used*.8,'four seconds under a street lamp and his eyes are still dark-adapted: '+lost.toFixed(2)+' of '+used.toFixed(2));
 Object.assign(u,dark);const back=[1,4,10,45].map((t,i,a)=>{wait(t-(a[i-1]||0));return left();});
 console.log('  how far he sees in the dark: used to it '+used.toFixed(2)+', from under a lamp '+lost.toFixed(2)+', then after 1, 4, 10 and 45 s of dark '+back.map(b=>b.toFixed(2)).join(', '));
 assert(back[0]<used*.9&&back[3]>lost&&back[3]>back[0],'night vision came back at once, or not at all: '+back.map(b=>b.toFixed(2)));
});

test('Men with an enemy about keep out of the light: lit ground costs the route-finder, and the cover search prefers the dark',()=>{
 const s=litTown(4242);
 const lamp=s.power.lights.find(l=>l.kind==='street'&&l.lit);
 const u=s.units.find(v=>v.team===0);u.alive=true;u.editorRemoved=false;Object.assign(u,{x:lamp.x+30,y:lamp.y+30});
 u.memory=null;s.tick++;
 const calm=s.routeCost(u,{x:Math.round(lamp.x),y:Math.round(lamp.y)},{x:Math.round(lamp.x)+1,y:Math.round(lamp.y)},false);
 u.memory={x:lamp.x+100,y:lamp.y,time:s.time,id:null,source:'sound'};s.tick++;
 const wary=s.routeCost(u,{x:Math.round(lamp.x),y:Math.round(lamp.y)},{x:Math.round(lamp.x)+1,y:Math.round(lamp.y)},false);
 assert(wary>calm+.3,'crossing the lamp\'s pool costs a wary man nothing extra ('+calm.toFixed(2)+' against '+wary.toFixed(2)+')');
 assert(s.lightCost({x:lamp.x,y:lamp.y},u)>s.lightCost({x:lamp.x+45,y:lamp.y+45},u),'the cover search does not mind the light');
 const d=field(4242,{timeOfDay:'day',power:3,grid:'intact'});d.step(1/30);
 const v=d.units[0];v.memory={x:0,y:0,time:d.time,source:'sound'};d.tick++;
 assert.equal(d.lightCost({x:10,y:10},v),0,'light costs something by day');
});

test('Soldiers put out the light in a room they move into',()=>{
 const s=litTown(4242);
 const room=s.power.lights.find(l=>l.kind==='room'&&l.lit);
 assert(room,'no lit room in an intact dense town at night');
 const u=s.units.find(v=>v.team===0);u.alive=true;u.editorRemoved=false;
 Object.assign(u,{x:(room.rx0+room.rx1)/2,y:(room.ry0+room.ry1)/2,path:[],slot:null});
 for(let i=0;i<30*12;i++)s.step(1/30);
 assert(!room.on&&!room.lit,'twelve seconds in a lit room and the light is still on');
});

test('A side\'s aid post lights itself at night on its own generator, and puts the light out when the enemy is near',()=>{
 const s=field(4242,{timeOfDay:'night',power:0});
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 const aid=s.objects.find(o=>o.fixture==='aid'&&o.team===0);
 if(!aid){console.log('  (no aid post on this ground: skipped)');return;}
 const l=s.power.lights.find(x=>x.site==='o'+aid.id);
 assert(l&&l.lit,'the aid post is dark at night');
 const gen=s.power.nodes[l.node];assert(gen&&gen.kind==='teamgen'&&gen.live,'no generator running it');
 const u=s.units.find(v=>v.team===0&&v.alive);u.memory={x:aid.x+40,y:aid.y,time:s.time,id:null,source:'sight'};
 s.teamLights();s.energise();
 assert(!l.lit,'lights still on with the enemy forty metres off');
});

test('Rifles shoot out a lamp lighting their section at night when the enemy is about',()=>{
 let shotOut=0;
 for(const seed of [4242,777,1234]){
  const s=field(seed,{timeOfDay:'night',power:3,grid:'intact',squads:4});s.setAutoplay(true);
  run(s,150);
  shotOut+=s.stats.lampsShot||0;
 }
 assert(shotOut>0,'not one lamp shot out in three night battles in a lit town');
});

/* ---- flares ----------------------------------------------------------------------------------- */

test('Flares are candles of the size they are: a lux or two on the ground, dimmer than dusk, and they light both sides',()=>{
 const s=field(4242,{timeOfDay:'night',power:0,mapSize:360});
 s.objects=[];s.buildings=[];s.rebuildSpatial();s.step(1/30);
 for(const kind of ['HAND','GL40','MORTAR']){
  const f=s.fireFlare(null,{x:100,y:100},kind);
  for(let t=0;t<40&&!f.burning;t+=.5){s.time+=.5;s.stepFlares(.5);}
  for(let t=0;t<3;t+=.5){s.time+=.5;s.stepFlares(.5);}
  const E=s.flareLux({x:f.x,y:f.y});
  assert(E>.4&&E<5,kind+' puts '+E.toFixed(2)+' lux under itself');
  s.flares=[];
 }
 const f=s.fireFlare(null,{x:100,y:100},'MORTAR');
 for(let t=0;t<40&&!f.burning;t+=.5){s.time+=.5;s.stepFlares(.5);}
 for(let t=0;t<3;t+=.5){s.time+=.5;s.stepFlares(.5);}
 assert(s.illuminationAt({x:f.x,y:f.y})<.65,'a flare is brighter than dusk');
 assert(s.illuminationAt({x:f.x,y:f.y})>.45,'a flare lights nothing');
 /* Whoever fired it: a man of either side under it is lit. */
 const u=s.units.find(v=>v.team===f.team||v.team===0);Object.assign(u,{x:f.x+10,y:f.y});
 assert(s.flareLightOn(u)>=S.flareModel.lit,'a man under his own side\'s flare is not lit by it');
});

test('A flare is aimed upwind of where it is wanted, and a section closing on the enemy does not light its own way',()=>{
 const s=field(4242,{timeOfDay:'night',power:0});s.step(1/30);
 s.wind={x:5,y:0,speed:5,dir:0,gust:1};
 const at=s.flareAimPoint({x:40,y:60},{x:120,y:60},'GL40');
 assert(at.y===60||Math.abs(at.y-60)<1e-6);
 const still=s.flareAimPoint.call(Object.assign(Object.create(s),{wind:{x:0,y:0}}),{x:40,y:60},{x:120,y:60},'GL40');
 assert(at.x<still.x-20,'no allowance for the wind: '+at.x.toFixed(0)+' against '+still.x.toFixed(0));
 const q=s.squads.find(x=>x.team===0);const sec=s.sectionState(q.key);
 sec.threat={x:150,y:60,time:s.time,id:null,source:'sound'};sec.flareAt=0;sec.drill='ASSAULT';sec.contactAt=-99;
 const before=(s.flares||[]).length;s.sectionFlare(sec);
 assert.equal((s.flares||[]).length,before,'an assault lit the ground it was crossing');
});

/* ---- buildings -------------------------------------------------------------------------------- */

function roomWithWindow(s){
 for(const b of s.buildings||[]){
  if(b.roofless||b.ruined||!b.rooms)continue;
  for(const r of b.rooms){
   const o=s.roomOpenings(b,r).find(x=>x.kind==='window');
   if(!o)continue;
   const back={x:o.x+o.n.x*2.3,y:o.y+o.n.y*2.3},out={x:o.x-o.n.x*40,y:o.y-o.n.y*40};
   if(back.x<=r.x0+.3||back.x>=r.x1-.3||back.y<=r.y0+.3||back.y>=r.y1-.3)continue;
   if(out.x<3||out.y<3||out.x>s.map.w-3||out.y>s.map.h-3)continue;
   return{b,r,o,back,out};
  }
 }
 return null;
}
test('A room hides a man set back from its window by day, and shows him when it is lit at night',()=>{
 const s=field(4242,{timeOfDay:'day'});s.step(1/30);
 const R=roomWithWindow(s);assert(R,'no room with a window on this ground');
 const u=s.units.find(v=>v.team===0),v=s.units.find(x=>x.team===1);
 Object.assign(u,{x:R.out.x,y:R.out.y});s.faceNow(u,Math.atan2(R.back.y-u.y,R.back.x-u.x));
 Object.assign(v,{x:R.back.x,y:R.back.y,path:[],posture:'stand',shotAt:-99});
 const inside=s.eyeWeight(u,v,40).rate;
 const open={x:R.out.x+Math.cos(u.facing)*20,y:R.out.y+Math.sin(u.facing)*20,path:[],posture:'stand',shotAt:-99};
 const outside=s.eyeWeight(u,open,20).rate;
 assert(inside<outside*.5,'a man back in a dark room is as easy to pick out as one in the street ('+inside.toFixed(2)+' against '+outside.toFixed(2)+')');
 /* At night it turns round: the same man in the same room, with its light on and with it off. */
 const t=field(4242,{timeOfDay:'night',power:3,grid:'intact'});t.step(1/30);
 const lit=t.power.lights.find(l=>l.kind==='room'&&l.lit&&t.roomOpenings(t.buildings[l.building],t.buildings[l.building].rooms.find(r=>r.id===l.room)).some(o=>o.kind==='window'));
 assert(lit,'no lit room with a window at night');
 const b=t.buildings[lit.building],r=b.rooms.find(x=>x.id===lit.room),o=t.roomOpenings(b,r).find(x=>x.kind==='window');
 const obs=t.units.find(x=>x.team===0),man=t.units.find(x=>x.team===1);
 Object.assign(obs,{x:o.x-o.n.x*25,y:o.y-o.n.y*25});t.faceNow(obs,Math.atan2(o.y-obs.y,o.x-obs.x));
 Object.assign(man,{x:r.cx,y:r.cy,path:[],posture:'stand',shotAt:-99});
 obs._adapt=1;t.tick++;
 const on=t.eyeWeight(obs,man,25).rate;
 lit.on=false;t.energise();t.tick++;
 const off=t.eyeWeight(obs,man,25).rate;
 assert(on>off,'a man in a lit room at night is no easier to see than in a dark one ('+on.toFixed(2)+' against '+off.toFixed(2)+')');
});

test('A section holding ground beside a building takes its windows',()=>{
 let taken=0,tried=0;
 for(const seed of [4242,777,1234,99,31]){
  const s=field(seed,{timeOfDay:'day'});s.step(1/30);
  for(const b of s.buildings||[]){
   if(b.roofless||b.ruined||!b.rooms)continue;
   const q=s.squads.find(x=>x.team===0),sec=s.sectionState(q.key),men=s.sectionMembers(q.key).filter(u=>u.alive);
   const at={x:b.x+b.w/2+6,y:b.y},target={x:b.x+b.w/2+60,y:b.y};
   if(target.x>s.map.w-3)continue;
   tried++;
   s.lineSlots(sec,men,at,target,{task:'defend-test',fire:{mode:'free'}});
   if(men.some(u=>u.slot&&u.slot.building!=null))taken++;
   break;
  }
 }
 assert(tried>=3,'not enough buildings to try');
 assert(taken>=1,'no section took a window in '+tried+' tries');
});

/* ---- the sounds -------------------------------------------------------------------------------- */

test('The world\'s sounds render: thunder near is a rip and far is a roll; rain is drops; rooms are short and halls ring',()=>{
 const band=(b,sr,f0,f1)=>{const c=b.slice();G.dsp.filt(c,G.dsp.bq('hp',f0,.7,sr));G.dsp.filt(c,G.dsp.bq('lp',f1,.7,sr));let e=0;for(const v of c)e+=v*v;return Math.sqrt(e/c.length);};
 const near=G.renderThunder({distance:250,seed:3}),far=G.renderThunder({distance:6000,seed:3});
 for(const T of [near,far])assert(T.data.every(Number.isFinite)&&G.dsp.peak(T.data)>.5);
 const hiNear=band(near.data,near.sampleRate,1200,6000)/band(near.data,near.sampleRate,30,200);
 const hiFar=band(far.data,far.sampleRate,1200,6000)/band(far.data,far.sampleRate,30,200);
 assert(hiNear>hiFar*2,'near thunder has no more top than far thunder');
 const light=G.renderRain({intensity:.3,seconds:3,seed:1}),heavy=G.renderRain({intensity:1.3,seconds:3,seed:1});
 const rms=b=>{let e=0;for(const v of b)e+=v*v;return Math.sqrt(e/b.length);};
 assert(light.L.length===3*48000&&heavy.R.length===3*48000,'rain loops are not their length');
 assert(rms(heavy.L)>rms(light.L)*.9,'heavy rain is quieter than light');
 const room=G.renderIR('room',{}),hall=G.renderIR('hall',{});
 assert(room.length<hall.length*.5,'a small room rings as long as a hall');
 for(const s of Object.keys(G.SURFACES)){const b=G.renderFootstep(s,{});assert(b.every(Number.isFinite)&&G.dsp.peak(b)>.3,'no footstep on '+s);}
 for(const f of ['renderGlass','renderArc','renderHum','renderFire','renderCasing','renderSlap']){const b=G[f]({});assert(b.every(Number.isFinite)&&G.dsp.peak(b)>.2,f+' renders nothing');}
 for(const m of ['glass','metal','mud','snow','water'])assert(G.MATERIALS[m]&&G.renderImpact(m,{}).every(Number.isFinite),'no impact for '+m);
});

console.log(n+' senses checks passed');
