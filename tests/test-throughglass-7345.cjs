/* Through the glass 7.345: binoculars for vehicle crews. One battle (the random skirmish's draw for seed 23: Meridian's
   contractors against the Whistle, two Mules a side), a few frames.
   - binoculars are in the sight catalogue with their figures, and go on no weapon
   - a crew is issued them by station and army, the same pair every time: Meridian's Mule commanders all carry one
   - a man on foot searches through his pair and aims through his sight
   - from a seat, a man looks through his pair while the hull is halted and his hands are off his gun
   - a Mule plans by its crew's binoculars, no further than its gunner takes on a man (1,100 m); without them, 384 m
   node tests/test-throughglass-7345.cjs */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const GAME=process.env.TREE?path.resolve(process.env.TREE):path.join(__dirname,'..','game');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
require(path.join(GAME,'random-start.js'));
const S=CinderSim.Simulation,R=globalThis.CinderRandomSkirmish,AT=S.attachModel;
const d=R.roll(23);
S.settings={aiProfile:'tactical',timeOfDay:d.timeOfDay,weather:'CLEAR',lighting:'natural',environment:'barren',biome:'auto',fires:'off',
 mode:d.mode,scenario:d.scenario,compactLayout:d.compactLayout,squads:d.squads,mapSize:d.mapSize,armour:d.armour,transport:d.transport,
 obstacles:d.obstacles,fireSupport:d.fireSupport,vehicleLoadout:d.vehicleLoadout,airborneHeld:0,factions:[d.factionBlue,d.factionRed],drones:d.drones,draw:d.draw};
if(d.squadsBlue!=='')S.settings.squadsBlue=+d.squadsBlue;
if(d.squadsRed!=='')S.settings.squadsRed=+d.squadsRed;
assert(AT&&AT.binoculars,'no binoculars switch (attach.ts)');
const sim=new S(23);sim.setAutoplay&&sim.setAutoplay(true);
for(let i=0;i<15;i++)sim.step(1/30);
const mule=sim.vehicles.find(v=>v.team===0&&v.vehicleClass==='utility');
assert(mule,'the draw has no Mule for blue');
const crewAt=(v,st)=>{const c=(v.crew||[]).find(x=>x.station===st&&!x.passenger);return c&&c.unitId!=null?sim.unitById(c.unitId):null;};
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};

test('binoculars are in the catalogue with their figures, and go on no weapon',()=>{
 const m22=AT.optics.m22,bpc=AT.optics.bpc8;
 assert(m22&&m22.kind==='binocular'&&m22.mag[0]===7&&Math.abs(m22.field[0]*180/Math.PI-7.5)<.01,'the M22 is not a 7-power pair with a 7.5 degree field');
 assert(bpc&&bpc.mag[0]===8&&bpc.field[0]>m22.field[0],'the BPC 8x30 is not an 8-power pair wider than the M22');
 assert(!AT.fits('m4a1','m22')&&!AT.choices('m4a1').optic.includes('m22'),'a pair of binoculars goes on a carbine');
});

test('a crew is issued them by station and army, the same pair every time',()=>{
 const cmd=crewAt(mule,'Commander'),drv=crewAt(mule,'Driver');
 assert(cmd&&drv,'the Mule has no seated commander and driver');
 assert(cmd.binos&&AT.optics[cmd.binos],'a Meridian Mule\'s commander carries no binoculars');
 assert.equal(sim.issueBinos(cmd,'Commander'),cmd.binos,'his pair is not the same when drawn again');
 assert.equal(drv.binos,null,'the driver was issued binoculars');
 const rifle=sim.units.find(u=>u.alive&&u.team===0&&!u.crewOf&&!u.vehicle);
 assert(rifle&&sim.binosOf(rifle)===null,'a rifleman on foot was issued binoculars');
});

test('a man on foot searches through his pair and aims through his sight',()=>{
 const cmd=crewAt(mule,'Commander');
 const was={alive:cmd.alive,path:cmd.path,aim:cmd.aimTarget,er:cmd.editorRemoved};
 cmd.path=[];cmd.aimTarget=null;
 const g=sim.glassOf(cmd);
 assert(g&&g.binos&&g.Ms===AT.optics[cmd.binos].mag[0],'searching, he does not look through his binoculars');
 assert(g.search>0&&g.search<.5,'his pair\'s searching share is not a narrow field\'s: '+g.search);
 cmd.aimTarget=12345;
 const a=sim.glassOf(cmd);
 assert(!(a&&a.binos),'laid on a man, he still looks through his binoculars');
 cmd.path=was.path;cmd.aimTarget=was.aim;
});

test('from a seat, a man looks through his pair while the hull is halted and his hands are off his gun',()=>{
 const L=sim.visionPoints(mule)||[],ring=L.find(p=>p.kind==='ring');
 assert(ring,'the Mule has no ring point (its gunner at his gun)');
 const gun=crewAt(mule,'Gunner');
 assert(gun,'the Mule has no seated gunner');
 if(!gun.binos)gun.binos='m22';
 const keep={chd:mule.chd&&mule.chd.kmh,path:mule.path,shot:(mule.mounts||[])[0]&&mule.mounts[0].shotAt};
 if(mule.chd)mule.chd.kmh=0;mule.path=[];
 if(mule.mounts&&mule.mounts[0])mule.mounts[0].shotAt=-99;
 const g=sim.seatGlass(mule,ring);
 assert(g&&g.binos,'halted with his hands free, the ring gunner does not look through his binoculars');
 assert(sim.mountGlass(mule.mounts[0])===g,'the gun\'s own look is not through its gunner\'s pair');
 mule.mounts[0].shotAt=sim.time;
 assert.equal(sim.seatGlass(mule,ring),null,'with his gun just fired, he still has his binoculars up');
 mule.mounts[0].shotAt=-99;
 if(mule.chd)mule.chd.kmh=40;else mule.path=[{x:mule.x+50,y:mule.y}];
 assert.equal(sim.seatGlass(mule,ring),null,'on the move, he still searches through his binoculars');
 if(mule.chd)mule.chd.kmh=keep.chd;mule.path=keep.path;if(mule.mounts[0])mule.mounts[0].shotAt=keep.shot;
});

test('a Mule plans by its crew\'s binoculars, no further than its gunner takes on a man',()=>{
 const t=sim.time+1;sim.time=t;
 const r=sim.vehicleReach(mule);
 assert(Math.abs(r-S.mountModel.maxRange)<1,'with binoculars the Mule reckons its reach at '+Math.round(r)+' m, not its gun\'s '+S.mountModel.maxRange);
 AT.binoculars.on=false;sim.time=t+1;
 const b=sim.vehicleReach(mule);
 AT.binoculars.on=true;
 assert(b>250&&b<500,'without binoculars the Mule reckons its reach at '+Math.round(b)+' m');
});

console.log(n+' passed');
