/* The country's name 7.302: shapes and directions. A skirmish of a kilometre and more is laid as country, and the battle
   now calls its ground what it is, "THE COUNTRY ROUND <PLACE>", in itself and in its first log line, where it had kept
   the district style drawn for a 120 x 88 m plan it never laid. That draw is still made, so the battle's random stream
   is as it was. The power grid is laid for the window's own places: its density is the mean size of the places its
   buildings belong to (a village 1, a town 2, a city 3), its state follows how many of them are ruined, and the
   settings still win when they name either.
   node tests/test-countryname-7302.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
const S=CinderSim.Simulation;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const raise=(seed,size,more)=>{S.settings={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',environment:'summer',squads:2,mapSize:size,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,...more};const s=new S(seed);s.step(.05);return s;};

/* seed 6 at 1000 m is a window of the city of Préern (856 buildings); seed 23's is the town of Quenbrück (384) */
const city=raise(6,1000),town=raise(23,1000);

ok('the country is named as country, in the battle and in its first log line',()=>{
 for(const s of [city,town]){
  assert.equal(s.compactLayout,'country');
  assert.equal(s.mapStyle,'THE COUNTRY ROUND '+s.countryWorld.place.toUpperCase());
  const first=s.events.find(e=>e.title==='NEW OPERATION');
  assert.ok(first&&first.body.startsWith(s.mapStyle+' · Seed '),first&&first.body);
  for(const old of ['FACTORY BELT','SHATTERED VILLAGE','RAIL QUARTER','WALLED DISTRICT'])
   assert.ok(!s.events.some(e=>String(e.body).includes(old)),'a district never laid: '+old);
 }
 console.log('     '+city.mapStyle+' · '+town.mapStyle);
});

ok('the district style is still drawn, so the battle after it is drawn as before',()=>{
 /* the style is the setup's first draw and the weather's chance its second: a 120 m district of the same seed, which
    keeps its style, draws the same style and then the same snow or none */
 const plain=raise(6,120,{weather:'seeded'}),wide=raise(6,1000,{weather:'seeded'});
 assert.ok(['FACTORY BELT','SHATTERED VILLAGE','RAIL QUARTER','WALLED DISTRICT'].includes(plain.mapStyle),plain.mapStyle);
 assert.equal(wide.weather,plain.weather,'the weather drawn after the style');
});

ok('the grid is laid for the window\'s places: a city lit as a city, a town as a town',()=>{
 for(const [s,want] of [[city,3],[town,2]]){
  const P=s.countryWorld.places,n=P.reduce((a,p)=>a+p.buildings,0);
  assert.ok(n>100,'the window\'s buildings: '+n);
  assert.equal(s.power.density,want,s.mapStyle+': '+JSON.stringify(P));
  assert.equal(s.power.condition==='intact'||s.power.condition==='patchy'||s.power.condition==='failing',true,'an unruined place\'s table');
 }
 assert.ok(city.power.poles>town.power.poles,'a city window has more poles than a town one: '+city.power.poles+' to '+town.power.poles);
});

ok('the settings still win',()=>{
 const s=raise(23,1000,{power:1,grid:'down'});
 assert.equal(s.power.density,1);assert.equal(s.power.condition,'down');
});

console.log(pass+' checks passed');
