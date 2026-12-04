/* Weight of Fire 5.7 — single aimed rounds, quick pairs, short bursts, or the magazine: each man's choice as he starts
   to fire, and the weapon answering as weapons do.

   Shape and direction, not golden numbers: that a man far off gets aimed single rounds and a man close in quick
   pairs; that two together get bursts and three bunched close, or a swarm, the magazine; that weapons without a
   selector never go to automatic and machine guns keep their own bursts; that a man short of magazines keeps to
   aimed rounds; that a steady man takes one of the infected coming on its own in the head rather than spray it, and a
   man whose nerve has gone empties his magazine; that each round of a burst climbs off the aim, less for a good hand;
   and that in a survival battle the party does go to bursts and to automatic. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function field(seed){
 S.settings={mode:'skirmish',squads:3,mapSize:180,timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',
  drones:0,obstacles:'none',biome:'summer',country:'off',factions:['coalition','federation']};
 const s=new S(seed||7);s.setAutoplay(true);
 for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}
 return s;
}
/* A rifleman of ours with a full load, standing in the open. */
function rifleman(s){
 const u=s.units.find(v=>v.team===0&&v.alive&&!v.vehicle&&v.weapon==='RIFLE');
 Object.assign(u,{x:40,y:40,suppression:0,posture:'stand',path:[]});
 const w=s.weaponSpec(u);u.rounds=w.magazine;u.reserveRounds=w.magazine*5;
 return u;
}
function enemy(s,x,y,extra){
 const v=s.units.find(e=>e.team===1&&!e.used);v.used=true;
 Object.assign(v,{x,y,alive:true,editorRemoved:false,incapacitated:false,pw:false,path:[],_speed:0},extra||{});
 return v;
}

test('A man far off gets aimed single rounds; a man close in, quick pairs',()=>{
 const s=field(7),u=rifleman(s);
 assert.equal(s.fireModeFor(u,enemy(s,240,40)),'single');
 assert.equal(s.fireModeFor(u,enemy(s,55,40)),'pair');
});

test('Two together get bursts; three bunched close, or a swarm, get the magazine',()=>{
 const s=field(7),u=rifleman(s);
 const a=enemy(s,70,40);enemy(s,71.5,41);
 assert.equal(s.fireModeFor(u,a),'burst','two together at thirty metres');
 const s2=field(7),u2=rifleman(s2);
 const b=enemy(s2,50,40);enemy(s2,51,40.8);enemy(s2,50.5,39);
 assert.equal(s2.fireModeFor(u2,b),'auto','three bunched at ten metres');
});

test('Weapons without a selector never go to automatic, and machine guns keep their own bursts',()=>{
 const s=field(7);
 const t=enemy(s,50,40);enemy(s,51,40.8);enemy(s,50.5,39);
 for(const weapon of ['MARKSMAN','MG','AT']){
  const u=s.units.find(v=>v.team===0&&v.alive&&!v.vehicle&&v.weapon===weapon);if(!u)continue;
  Object.assign(u,{x:40,y:40,suppression:0});
  assert.equal(s.fireModeFor(u,t),'single',weapon+' went to '+s.fireModeFor(u,t));
 }
 const mg=s.units.find(v=>v.team===0&&v.weapon==='MG');
 if(mg){mg.fireMode=null;assert(s.weaponSpec(mg).burst>1,'the machine gun lost its bursts');}
});

test('Short of magazines, a man keeps to aimed rounds',()=>{
 const s=field(7),u=rifleman(s);
 u.rounds=12;u.reserveRounds=0;
 const t=enemy(s,50,40);enemy(s,51,40.8);enemy(s,50.5,39);
 assert.notEqual(s.fireModeFor(u,t),'auto','a man with twelve rounds left emptied them at a crowd');
 assert.notEqual(s.fireModeFor(u,t),'burst');
});

test('A steady man takes one of the infected coming on its own in the head; a man whose nerve has gone empties his magazine',()=>{
 const s=field(7),u=rifleman(s);
 const z=enemy(s,46,40,{zombie:'walker',zs:{mode:'HUNT',target:{x:40,y:40}},posture:'stand'});
 z.zhp=z.zhpMax=s.zombieHealth?s.zombieHealth(z).hp:100;
 const p=s.ensurePerson(u);p.traits={...(p.traits||{}),composure:.8};p.skills={...(p.skills||{}),discipline:.8,marksmanship:.8};
 if(s.headShotBetter&&s.headShotBetter(u,z))assert.notEqual(s.fireModeFor(u,z),'auto','a steady man sprayed one walker at six metres');
 const v=enemy(s,52,40);
 p.traits.composure=.15;p.skills.discipline=.15;u.suppression=.85;
 assert.equal(s.fireModeFor(u,v),'auto','his nerve gone and a man at twelve metres, and he fired aimed rounds');
});

test('Each round of a burst climbs further off the aim, and less for a man who handles his weapon well',()=>{
 const s=field(7),u=rifleman(s);
 const t=enemy(s,60,40);u.seen=[t.id];
 u.fireMode='auto';u.burstShot=0;const first=s.baseSpread(u,t,0);
 u.burstShot=6;const sixth=s.baseSpread(u,t,0);
 assert(sixth>first*1.5,'the sixth round of a burst as close as the first: '+first.toFixed(4)+' '+sixth.toFixed(4));
 const p=s.ensurePerson(u);p.skills={...(p.skills||{}),handling:.95};const good=s.baseSpread(u,t,0);
 p.skills.handling=.1;const poor=s.baseSpread(u,t,0);
 assert(poor>good,'a poor hand holds a burst as well as a good one');
 u.fireMode='single';u.burstShot=0;
});

test('In a survival battle the party goes to bursts and to automatic when the infected close',()=>{
 let modes={single:0,pair:0,burst:0,auto:0};
 /* With Z4's siege herds (S.siegeHerdModel) there are no waves: by day the countryside comes strung out and six men
    pick it off with aimed rounds (two seeds, ten minutes: 242 single, 0 bursts; M5); at night the noise carries
    further over a quieter background and it comes as a mass, which is what this asks about. */
 const tod=S.siegeHerdModel&&S.siegeHerdModel.on?'night':'day';
 for(const seed of [3,4]){
  S.settings={mode:'survival',survivors:6,waves:10,mapSize:180,environment:'winter',timeOfDay:tod};
  const s=new S(seed);s.setAutoplay(true);
  while(s.time<360&&!s.result)s.step(s.stepSeconds||1/30);
  for(const k in modes)modes[k]+=(s.stats.fireModes||{})[k]||0;
 }
 assert(modes.burst+modes.auto>0,'six minutes of the infected and nobody fired a burst: '+JSON.stringify(modes));
 assert(modes.single>0,'nobody fired an aimed round: '+JSON.stringify(modes));
 console.log('  rounds by how they were fired: '+JSON.stringify(modes));
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Weight of Fire 5.7 checks passed');
