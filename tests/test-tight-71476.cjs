/* Tight shots 7.147.6: a man's shot past his own men is decided once, by the measure that knows heights and his
   weapon's spread (line-of-fire.js ownInLine), and not cancelled again by sim.ts's flat 40 mrad field; the player's
   own man is not held at all.

   Shape and direction, not golden numbers.
   node tests/test-tight-71476.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function stage(mateAt,posture){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',country:'off'};
 const s=new S(4);
 const [u,mate]=s.units.filter(x=>x.team===0&&x.alive);
 const target=s.units.find(x=>x.team===1&&x.alive);
 for(const x of s.units)if(x!==u&&x!==mate&&x!==target){x.alive=false;x.editorRemoved=true;}
 /* a row where he has a shot at the mark with nobody near (the barren ground rolls a metre or two), and the mate
    placed on it as asked: mateAt is [x, metres off the row] */
 let Y=null;mate.x=5;mate.y=5;
 for(let y=20;y<160&&Y==null;y+=3){
  Object.assign(u,{x:40,y,posture:'stand',path:[],manual:true,cooldown:0,rounds:30,possessed:false,static:true});
  Object.assign(target,{x:100,y,posture:'stand'});s.rebuildSpatial();
  if(s.aimPointFor(u,target).z!=null)Y=y;}
 assert(Y!=null,'no row with a shot on it');
 Object.assign(mate,{x:mateAt[0],y:Y+mateAt[1],posture});
 s.rebuildSpatial();
 return{s,u,mate,target};
}
/* one pull of the trigger, his sight picture taken first: does a round leave? */
function fires(s,u,t){u.cooldown=0;u.burstRemaining=0;u.reload=0;s.shoot(u,t);u.aimReady=s.time-1;u.cooldown=0;const b=s.stats.shots;s.shoot(u,t);return s.stats.shots>b;}

test('A mate lying twelve metres ahead, under the line: the shot goes over him (the flat field held it)',()=>{
 const {s,u,mate,target}=stage([52,.2],'prone');
 assert.equal(s.ownInLine(u,target),null,'the measure with heights sees him under the line');
 assert(s.friendlyInLine(u,Math.atan2(target.y-u.y,target.x-u.x),Math.hypot(target.x-u.x,target.y-u.y)),'the flat cone, asked alone, still holds');
 assert(fires(s,u,target),'he did not fire over his mate ('+u.intent+')');
});

test('A mate standing in the line: he still holds and says check fire',()=>{
 const {s,u,target}=stage([52,.2],'stand');
 assert(!fires(s,u,target),'he fired through his mate');
 assert(/Check fire/.test(u.intent||''),'no check fire: '+u.intent);
});

test('A mate 1.8 m off a long line: inside the old 40 mrad field, outside a rifle\'s spread, and he fires',()=>{
 const {s,u,target}=stage([80,1.8],'stand');
 const laid=Math.atan2(target.y-u.y,target.x-u.x),d=Math.hypot(target.x-u.x,target.y-u.y);
 assert(s.friendlyInLine(u,laid,d),'the flat field takes in a man 1.8 m off at 40 m');
 assert(fires(s,u,target),'he held a shot 1.8 m clear of his mate ('+u.intent+')');
});

test('The player\'s own man is not held by a mate in the cone',()=>{
 const {s,u,target}=stage([52,.2],'stand');
 u.possessed=true;u.aimReady=s.time-1;u.cooldown=0;
 const b=s.stats.shots;CinderSim.fire.call(s,u,target);
 assert(s.stats.shots>b,'the trigger did nothing');
});
console.log(n+' passed');
