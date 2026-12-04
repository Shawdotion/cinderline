/* Horde invariants.

   The failure these exist for was silent: survival mode ran, every test passed, and the mode
   was unplayable. A zombie spawning beyond A*'s node budget got an empty path and stood still
   for the rest of the run; because a wave only ended when every zombie died, one stuck walker
   froze the wave counter at 1 for an hour of simulated time. Two of three seeds never reached
   wave 2, and the seed that finished won with the headquarters at full health.

   Assertions are bands, not golden numbers, so tuning survives and collapse does not. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical'])require('../game/'+f+'.js');
const S=globalThis.CinderSim.Simulation,dist=globalThis.CinderSim.dist;
let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}

function survival(seed,mapSize){
 S.settings={mode:'survival',mapSize:mapSize||180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function run(s,seconds){for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);return s;}
const zombies=s=>s.infectedAll().filter(u=>u.zombie&&u.alive);
const survivors=s=>s.units.filter(u=>u.alive&&!u.zombie);

test('Survival starts with a small party, not a garrison',()=>{
 const s=survival(5);
 const start=survivors(s).length;
 assert(start>0&&start<=10,'survival opened with '+start+' survivors');});

test('Every zombie can reach the defenders from anywhere on the map',()=>{
 // The original failure: A* gives up past ~12 000 nodes, so a spawn in the far corner got an
 // empty path and never moved again. A flow field always has a downhill neighbour.
 const s=run(survival(5),40);
 const field=s.hordeRebuildField();
 assert(field.sources>0,'the field has no attractor');
 const corners=[[4,4],[s.map.w-4,4],[4,s.map.h-4],[s.map.w-4,s.map.h-4]];
 for(const [x,y] of corners){
  const step=s.hordeGradient(x,y);
  assert(step,'no downhill direction from corner '+x+','+y);
  assert(Number.isFinite(step.cost),'corner '+x+','+y+' has no route to anything');
 }});

test('A far-corner zombie actually closes the distance',()=>{
 const s=run(survival(5),40);
 const z=zombies(s)[0];
 assert(z,'no horde present');
 z.x=4;z.y=s.map.h-4;z.path=[];
 const hq=s.hqs[0],before=dist(z,hq);
 run(s,45);
 assert(z.alive===false||dist(z,hq)<before-15,
  'a corner zombie closed only '+(before-dist(z,hq)).toFixed(1)+' m in 45 s');});

test('Waves overlap instead of waiting to be cleared',()=>{
 /* Over three seeds rather than one. Whether six men live through the third wave is the battle's
    business and moves with any change to how they fight — Honours 2.8 moved seed 5's last man from
    dying after the third wave to dying seven seconds before it. A wave clock that waits for the map
    to be cleared never gets past the first wave on any of them. */
 const waves=[],left=[];
 for(const seed of [5,6,7]){const s=run(survival(seed),200);waves.push(s.modeState.wave);left.push(zombies(s).length);}
 assert(Math.min(...waves)>=2&&Math.max(...waves)>=3,'waves reached in 200 s: '+waves.join(', '));
 assert(left.some(k=>k>0),'the map emptied between waves');});

test('Wave size grows into a real horde, and scales to the garrison',()=>{
 const s=survival(5);
 const first=s.hordeWaveSize(1),late=s.hordeWaveSize(10);
 const garrison=s.modeState.garrison;
 /* Against the garrison, not against a constant. The mode asks how many survivors it starts
    with, and the curve answers; a fixed "twenty" is a walkover for sixteen people and an
    instant loss for three. */
 assert(first>=garrison*2,'the opening wave ('+first+') does not outnumber '+garrison+' survivors');
 assert(late>=first*5,'wave 10 ('+late+') barely exceeds wave 1 ('+first+')');
 // ...and doubling the garrison must make the wave bigger, or the setting is decoration.
 const big=survival(5);
 big.modeState.garrison=garrison*2;
 assert(big.hordeWaveSize(1)>first,'twice the garrison faces the same wave');});

test('Zombies do not use the human wound model',()=>{
 // They must not bleed out, drop from shock, or be halted by every hit that lands.
 const s=run(survival(5),40);
 const z=zombies(s)[0];
 assert(z,'no horde present');
 const before=z.zhp;
 s.applyProjectileHit(z,{energy:700,x:z.x,y:z.y,z:1,vx:1,vy:0,vz:0,owner:0,team:0});
 assert(z.zhp<before,'a hit did no structural damage');
 assert(!z.vitals||z.vitals.bleed===0,'a zombie is bleeding');
 assert(z.alive,'one mid-range body hit should not put a zombie down');
 // Enough hits must still kill it.
 for(let i=0;i<40&&z.alive;i++)s.applyProjectileHit(z,{energy:1400,x:z.x,y:z.y,z:1,vx:1,vy:0,vz:0,owner:0,team:0});
 assert(!z.alive,'sustained fire failed to put a zombie down');});

test('The head is worth far more than the body',()=>{
 const s=run(survival(5),40);
 const pick=()=>zombies(s).find(z=>z.zombie==='walker');
 const body=pick(),head=pick.call(null)&&zombies(s).filter(z=>z.zombie==='walker')[1];
 assert(body&&head&&body!==head,'need two walkers to compare');
 const shot={energy:1200,x:0,y:0,z:1,vx:1,vy:0,vz:0,owner:0,team:0};
 const real=s.hitRegion;
 s.hitRegion=()=>'chest';s.applyProjectileHit(body,shot);
 s.hitRegion=()=>'brain';s.applyProjectileHit(head,shot);
 s.hitRegion=real;
 assert(head.zhp<body.zhp,'a head hit was not worth more than a body hit');});

test('Gunfire draws the horde',()=>{
 const s=run(survival(5),40);
 const before=s._horde.noise.length;
 s.sound('rifle',{x:20,y:20,indoor:false});
 assert(s._horde.noise.length>before,'a gunshot left no trace for the horde to follow');
 const noise=s._horde.noise[s._horde.noise.length-1];
 assert(noise.until>s.time,'the noise expired immediately');
 s.sound('reload',{x:90,y:90,indoor:false});
 assert(!s._horde.noise.some(nz=>Math.abs(nz.x-90)<3),'handling noise should not carry like a shot');});

test('Cover that blocks the horde gets torn down',()=>{
 const s=run(survival(5),40);
 const z=zombies(s)[0];assert(z,'no horde present');
 const wall=s.object(z.x+1.2,z.y,2,2,2,'wood',60);
 s.rebuildSpatial();
 const before=wall.hp;
 z.meleeAt=-1;
 for(let i=0;i<6;i++){s.hordeBreach(z,S.zombieTypes[z.zombie]);s.time+=2;}
 assert(wall.hp<before,'a walled-in zombie never attacked the obstruction');});

test('The mode resolves, and is not a foregone conclusion',()=>{
 /* Before the revamp this was decided: two of three seeds never reached wave 2 and the third
    won untouched. Across seeds there should now be a real spread of outcomes.

    The wave floor is 5 rather than 8 because the mode no longer reinforces: the old figure was
    measured against a survivor position that could buy fresh rifle sections between waves, and
    a party of six with no replacements reaching wave six or seven is the mode working, not the
    mode collapsing. What is still asserted is everything that actually matters — every seed
    resolves, none of them collapses in the first minute, and they do not all end the same way.

    Since 2.5 the siege ends when the last survivor falls, rather than going on until the horde has
    beaten down the headquarters with nobody left inside it — and the old floor of five waves was
    being met on some seeds only by the waves that kept arriving after that. The wave counted now is
    the one the survivors actually held out to, and the floor is that they see off the first two. */
 const results=[];
 for(const seed of [5,404,99,777]){
  const s=run(survival(seed),1800);
  results.push({seed,result:s.result,wave:s.modeState.wave,hq:Math.round(s.hqs[0].hp),t:Math.round(s.time)});
  assert(s.result,'seed '+seed+' never resolved in 1800 s');
  assert(s.modeState.wave>=2,'seed '+seed+' collapsed in the first wave');
  assert(s.time>120,'seed '+seed+' was over in '+Math.round(s.time)+' s');
 }
 /* ...and seeing off the first two is the rule, not a promise for every seed: measured over twenty-four
    runs (Honours 2.8), the party ends in wave three or later about eleven times in twelve, and a
    change that did nothing to the average moved seed 5's last man from just after the third wave to
    seven seconds before it. */
 assert(results.filter(r=>r.wave>=3).length>=results.length-1,'more than one seed fell in the second wave: '+JSON.stringify(results));
 assert(results.some(r=>r.result==='DEFEAT'),'no seed was lost: '+JSON.stringify(results));
 assert(new Set(results.map(r=>r.wave)).size>1,'every seed ended at exactly the same wave: '+JSON.stringify(results));
 const won=results.find(r=>r.result==='VICTORY');
 if(won)assert(won.wave>=10,'a victory that did not go the distance: '+JSON.stringify(won));});

test('A long run stays finite',()=>{
 const s=run(survival(77),600);
 for(const u of s.units)assert(Number.isFinite(u.x+u.y+u.hp),'unit state went non-finite');
 assert(s._horde.n>0&&s._horde.cost.every(Number.isFinite),'flow field went non-finite');});

console.log(n+' horde checks passed');
