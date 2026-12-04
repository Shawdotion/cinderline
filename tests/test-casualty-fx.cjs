/* Blood marks: the battle's (ground-marks.js, One way 7.247; they were casualty-fx.js's, the page's, whose name this file
   keeps). Its checks of the page's own cries went with those dice: a man's cry is the battle's (cry.js), and
   test-cry-7301.cjs and its successors hold it. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','engine','ground-marks','step-frame'])require('../game/'+f+'.js');
const S=globalThis.CinderSim.Simulation;
let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}

function battle(seed,seconds){
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);
 const heard=[];s.onSound=(type,p)=>{if(type==='scream')heard.push(p);};
 for(let i=0;i<seconds*30;i++)s.step(1/30);
 s.heard=heard;return s;
}

test('Visible external bleeding leaves restrained ground marks',()=>{
 const s=battle(404,150);
 assert(s.decals&&s.decals.length>0,'no blood anywhere after 150 s of fighting');
 const kinds=s.decals.reduce((a,d)=>{a[d.kind]=(a[d.kind]||0)+1;return a;},{});
 assert(kinds.spatter>0,'no wound spatter');
 assert(kinds.pool>0,'no external bleeding accumulated into a pool');
 // A smear is a streak left by a body in contact with the ground, so it is allowed to be
 // longer than a drip; the renderer stretches it along the drag rather than growing it.
 const cap={pool:.32,drip:.045,smear:.16};
 for(const d of s.decals)assert(d.r<=(cap[d.kind]??.075),'oversized blood mark: '+d.kind+' '+d.r.toFixed(3));
 for(const d of s.decals)assert(Number.isFinite(d.x+d.y+d.r)&&d.r>0,'malformed decal');});

test('Marks are bounded, and trails never crowd out the marks that matter',()=>{
 const s=battle(404,420);
 assert(s.decals.length<=700,'decal list grew unbounded: '+s.decals.length);
 const kinds=s.decals.reduce((a,d)=>{a[d.kind]=(a[d.kind]||0)+1;return a;},{});
 // Drips are evicted first, so wound and death marks survive a long engagement.
 assert((kinds.pool||0)+(kinds.spatter||0)>0,
  'real marks were evicted by trails: '+JSON.stringify(kinds));});

test('Blood is deterministic for a seed',()=>{
 const a=battle(404,100),b=battle(404,100);
 assert.equal(a.decals.length,b.decals.length);
 assert.equal(JSON.stringify(a.decals[0]),JSON.stringify(b.decals[0]));});

test('The horde does not use the human wound model for blood',()=>{
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(5);s.setAutoplay(true);
 const heard=[];s.onSound=(t,p)=>{if(t==='scream')heard.push(p);};
 for(let i=0;i<200*30;i++)s.step(1/30);
 const zombiesDown=s.infectedAll().filter(u=>u.zombie&&!u.alive).length;
 assert(zombiesDown>0,'no zombies were killed');
 // Zombie deaths must not paint human blood pools, or the map floods with them.
 /* (the marks are made with the first: a battle in which nobody of ours bled has none at all) */
 const pools=(s.decals||[]).filter(d=>d.kind==='pool').length;
 assert(pools<zombiesDown,
  'the horde is leaving human death pools: '+pools+' pools, '+zombiesDown+
  ' zombies down, '+s.units.filter(u=>!u.zombie&&!u.alive&&!u.editorRemoved).length+' of ours down');
});

console.log(n+' blood on the ground checks passed');
