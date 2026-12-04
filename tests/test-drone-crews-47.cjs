/* Drone Crews 4.7 — the men who fly them, on the field.

   What these check: that a side's crews follow the DRONES setting and its army's habits, sit at the back of its own
   ground apart from each other, and are the men their jobs say; that every quad and FPV is put up by a crew, from its
   site — only the brigade's fixed-wing still comes from off the map — and that a crew flies what it brought and no
   more; that the pilot is the link — hit, and a quad flies itself home and an FPV flies on into the ground — and that
   a quad landing is a quad back in the case, a bomber loaded again from the crew's grenades; that a crew transmitting
   is fixed by an army with direction-finders after a while, on its antenna if it has one on a cable, never if its FPV
   is on a fibre, and at once by its broadcast if it flies a commercial quad against an army with the receiver; that a
   fix is fired on and is a target for the other side's drones; that shells on a crew move it and a rocket at somebody
   else does not; that the crews are not the company's to task, and are called as their army calls them; and that in a
   saturated fight both sides' crews fly.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,P=S.prototype,{dist}=CinderSim,CR=S.droneCrewModel,DR=S.droneModel;
let n=0;const only=process.env.ONLY?new RegExp(process.env.ONLY):null;
function test(name,f){if(only&&!only.test(name))return;f();console.log('PASS '+name);n++;}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
function sky(level,extra,seed){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:4,mapSize:200,armour:'none',fireSupport:'mortars',
  drones:level,factions:['coalition','federation'],...extra};
 const s=new S(seed||5);s.setAutoplay(true);return s;
}
const kinds=c=>c.map(x=>x.kind).sort().join(',');

test('Crews by the setting and the army: none without drones, eyes first, and what each army flies',()=>{
 assert.equal(sky(0).droneCrews.length,0,'crews with no drones');
 const one=sky(1);
 for(const t of [0,1])assert.equal(kinds(one.crewsOf(t)),'isr','a few drones are not a reconnaissance crew: '+kinds(one.crewsOf(t)));
 const two=sky(2);
 assert.equal(kinds(two.crewsOf(0)),'drop,fpv,isr','the Compact\'s crews at many: '+kinds(two.crewsOf(0)));
 /* The Whistle leans on FPVs: a second FPV crew a level sooner. */
 const w=sky(2,{factions:['militia','coalition']});
 assert(w.crewsOf(0).filter(c=>c.kind==='fpv').length>=2,'the Whistle with one FPV crew');
 /* Their jobs. */
 for(const c of two.droneCrews){
  const jobs=two.crewMen(c).map(u=>u.droneCrew.job).sort().join(',');
  assert.equal(jobs,CR.jobs[c.kind].slice().sort().join(','),'a '+c.kind+' crew of '+jobs);
 }
});

test('At the back of their own ground, apart, and clear of their own sections',()=>{
 const s=sky(3);
 for(const c of s.droneCrews){
  const left=s.bases[c.team]<s.map.w/2,fromEdge=left?c.site.x:s.map.w-c.site.x;
  assert(fromEdge<=CR.site.from[1]+1,c.id+' is '+fromEdge.toFixed(0)+' m in from its edge');
  for(const o of s.crewsOf(c.team))if(o!==c)assert(dist(o.site,c.site)>8,c.id+' and '+o.id+' on top of each other');
 }
 /* Under a roof or a crown where there is one at the back, and under a net where there is not: hidden from above. */
 for(const c of s.droneCrews){
  const pilot=s.crewPilot(c);
  Object.assign(pilot,{x:c.site.x,y:c.site.y});
  assert(s.droneCover(pilot)>=.7,c.id+' sits in the open with nothing over it');
 }
});

test('Every quad and FPV is put up by a crew from its site; only the brigade\'s fixed-wing comes from off the map',()=>{
 const s=sky(3);
 const launched=[];const base=s.launchDrone;
 s.launchDrone=function(team,kind,task){const d=base.call(this,team,kind,task);launched.push({d,kind,at:this.time});return d;};
 const atLaunch=[];const baseL=s.crewLaunch;
 s.crewLaunch=function(c,pilot){const d=baseL.call(this,c,pilot);atLaunch.push({d,c,x:d.x,y:d.y,lx:c.launch.x,ly:c.launch.y});return d;};
 run(s,150);
 assert(atLaunch.length>=2,'the crews put up '+atLaunch.length);
 for(const {x,y,lx,ly} of atLaunch)assert(Math.hypot(x-lx,y-ly)<.5,'a drone put up away from its crew');
 for(const {d,kind} of launched)if(kind!=='wing')assert(d.crew,'a '+kind+' with no crew');
});

test('A crew flies what it brought: its last FPV gone, it has nothing left to fly',()=>{
 const s=sky(2);
 const c=s.droneCrews.find(x=>x.kind==='fpv'&&x.team===0);
 c.stock.airframes=1;c.ready=true;
 const pilot=s.crewPilot(c);
 s.crewLaunch(c,pilot);
 assert.equal(c.stock.airframes,0);
 assert.equal(s.crewCanFly(c),false,'flying with nothing left');
 const d=s.drones.list.find(x=>x.id===c.drone);
 s.droneDetonate(d,{x:d.x,y:d.y,z:0},null);
 assert.equal(c.drone,null);
 s.time+=1;s.stepDroneCrews(.5);
 assert.equal(c.ready,false,'got another ready out of nothing');
});

test('The pilot is the link: hit, a quad flies itself home and an FPV flies on into the ground',()=>{
 const s=sky(2);
 const q=s.droneCrews.find(x=>x.kind==='isr'&&x.team===0),f=s.droneCrews.find(x=>x.kind==='fpv'&&x.team===0);
 const qd=s.crewLaunch(q,s.crewPilot(q)),fd=s.crewLaunch(f,s.crewPilot(f));
 for(const d of [qd,fd]){d.state=d.kind==='fpv'?'STRIKE':'STATION';d.target=null;d.watch={x:100,y:70};d.x=100;d.y=70;d.z=60;}
 fd.state='HUNT';
 s.incapacitate(s.units[qd.pilot],true,'test');
 s.incapacitate(s.units[fd.pilot],true,'test');
 s.stepDrone(qd,1/30);s.stepDrone(fd,1/30);
 /* With the pilot gone the crew's next man takes the controls next time — this one is already on its way. */
 assert.equal(qd.state,'RTB','the quad did not head home without its pilot');
 assert.equal(fd.state,'LOST','the FPV kept flying without its pilot');
});

test('Home and down: a quad is back in its case, a bomber loaded again from the crew\'s grenades',()=>{
 const s=sky(2);
 const q=s.droneCrews.find(x=>x.kind==='isr'&&x.team===0);
 const d=s.crewLaunch(q,s.crewPilot(q));
 const had=q.stock.airframes;
 d.state='RTB';d.x=d.home.x+2;d.y=d.home.y;d.z=10;
 for(let i=0;i<60&&d.state==='RTB';i++)s.stepDrone(d,1/30);
 assert.equal(d.state,'GONE','it did not come down');
 assert.equal(q.stock.airframes,had+1,'the quad that landed is not back with its crew');
 const b=s.droneCrews.find(x=>x.kind==='drop'&&x.team===0);
 const bd=s.crewLaunch(b,s.crewPilot(b));
 const grenades=b.stock.munitions;
 bd.bombs=0;bd.state='RTB';bd.x=bd.home.x+2;bd.y=bd.home.y;bd.z=10;
 for(let i=0;i<60&&bd.state==='RTB';i++)s.stepDrone(bd,1/30);
 /* A bomber with nothing left comes down for good — or is loaded and goes again. */
 if(bd.state==='RELOAD')assert(bd.bombs>0&&b.stock.munitions<grenades,'reloaded from nothing');
 else assert.equal(bd.state,'GONE');
});

test('Found: by direction-finding after a while, on the antenna if it is on a cable; never by a fibre; a commercial quad at once',()=>{
 const s=sky(2);
 /* Zarechye's direction-finders on one of the Compact's crews. */
 const c=s.droneCrews.find(x=>x.team===0&&x.kind==='isr');
 const d=s.crewLaunch(c,s.crewPilot(c));d.fiber=false;
 c.flying=1;c.onAir=c.fixAt+1;
 s.stepCrewDetection();
 const fix=s.crewFixesFor(1).find(f=>f.crew===c.id);
 assert(fix,'no fix on a crew that has been transmitting');
 /* On the antenna, give or take the finders' error — on a cable run out from the crew, not on the men. */
 assert(dist(fix,c.antenna)<=CR.df.error[1]+.5,'the fix is '+dist(fix,c.antenna).toFixed(1)+' m from the antenna');
 /* A fibre-optic FPV transmits nothing. */
 const f=s.droneCrews.find(x=>x.team===0&&x.kind==='fpv');
 const fd=s.crewLaunch(f,s.crewPilot(f));fd.fiber=true;f.flying=1;f.onAir=1e6;
 s.stepCrewDetection();
 assert(!s.crewFixesFor(1).some(x=>x.crew===f.id),'a fix on a fibre-optic FPV');
 /* The Whistle's commercial quad, against the Compact's receiver: the pilot, where he stands, within seconds. */
 const w=sky(2,{factions:['coalition','militia']},7);
 const wc=w.crewsOf(1).find(x=>x.kind==='isr')||w.crewsOf(1)[0];
 wc.commercial=true;wc.kind==='fpv'&&(wc.kind='isr');
 w.crewLaunch(wc,w.crewPilot(wc));
 w.time+=CR.broadcast[1]+1;wc.flying=1;
 w.stepCrewDetection();
 const b=w.crewFixesFor(0).find(x=>x.crew===wc.id&&x.how==='broadcast');
 assert(b,'a commercial quad\'s broadcast was not read');
 assert(dist(b,w.crewPilot(wc))<4,'the broadcast was not where the pilot stood');
});

test('A fix is fired on, and is a target for the other side\'s drones',()=>{
 const s=sky(2);
 run(s,1);
 const c=s.droneCrews.find(x=>x.team===1);
 const fix=s.crewFix(c,0,'df');
 s.stepCrewCounterFire();
 assert(fix.fired,'nothing fired on the fix');
 const t=s.droneTargets(0).find(x=>x.point&&x.fix===fix.id);
 assert(t&&t.score>=10,'the fix is not a target for our drones');
 const d=s.launchDrone(0,'fpv');d.target={...t};d.state='STRIKE';
 const tr=s.droneTrack(d);
 assert(tr&&Math.hypot(tr.x-fix.x,tr.y-fix.y)<.1,'an FPV sent at the fix does not know where it is');
});

test('Shells on a crew move it; a rocket at somebody else twenty metres off does not',()=>{
 const s=sky(2);
 run(s,1);
 const c=s.droneCrews.find(x=>x.team===0&&x.kind==='isr');
 s.blast({x:c.site.x+18,y:c.site.y,z:0,team:1,blastScale:.34,fragments:4,kind:'rocket'});
 assert(!c.alarm,'a rocket aimed elsewhere moved the crew');
 s.blast({x:c.site.x+8,y:c.site.y,z:0,team:1,blastScale:1,fragments:20,supportKind:'artillery'});
 assert.equal(c.alarm,'shelled','shells on the crew and it stays');
 s.time+=1;s.stepDroneCrews(.5);
 assert.equal(c.state,'MOVING','it did not move');
 /* A hit on the mast brings it down. */
 const o=s.droneCrews.find(x=>x.team===0&&x!==c);
 s.blast({x:o.antenna.x+.5,y:o.antenna.y,z:0,team:1,blastScale:1,fragments:20,supportKind:'mortar'});
 assert.equal(o.mastUp,false,'the mast stood a round at its foot');
});

test('Not the company\'s to send anywhere, and called as their army calls them',()=>{
 const s=sky(2);
 for(const t of [0,1])assert(!s.companySections(t).some(q=>q.squad&&q.squad.droneCrew),'a crew among the sections the company tasks');
 assert(/^FORTIES /.test(s.squadCallsign(s.crewsOf(0)[0].key)),'the Compact\'s crew is '+s.squadCallsign(s.crewsOf(0)[0].key));
 assert(/^OSA /.test(s.squadCallsign(s.crewsOf(1)[0].key)),'Zarechye\'s crew is '+s.squadCallsign(s.crewsOf(1)[0].key));
});

test('A landing force flies from the ships; the defence\'s crews are ashore',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:{recon:true},drones:2};
 const s=new S(3);s.setAutoplay(true);
 assert.equal(s.crewsOf(0).length,0,'the landing force has crews on a beach it has not landed on');
 assert(s.crewsOf(1).length>0,'the defence has no crews');
});

test('In a saturated fight both sides\' crews fly',()=>{
 const s=sky(3,{},9);
 /* The fight is kept going for the four minutes: what is measured is the crews' cycle, not who wins. (Since Theatre
    5.0's wounds put more men down early, this seed's red company breaks off at a minute and a half, and a crew
    packing up to go with it is not a crew that does not fly.) */
 s.checkBreakOff=()=>{};
 run(s,240);
 /* Both fly. (Not "two each": since Theatre 5.0 a mortar round on a crew's site puts men down who used to be left
    standing, and on this seed the other side's counter-fire finds two of red's crews in the first minute and a
    half — which is the drone war working, not a crew that does not fly.) */
 for(const t of [0,1]){
  const C=s.crewsOf(t);
  assert(C.reduce((a,c)=>a+c.sorties,0)>=1,'side '+t+'\'s crews flew '+C.reduce((a,c)=>a+c.sorties,0)+' sorties');
 }
 assert(s.drones.list.every(d=>d.kind==='wing'||d.crew),'a drone with no crew');
});

console.log(n+' passed');
