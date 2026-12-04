/* 6.3.3 job A: the officer on his way to a priority call (police-cars.js S.enRouteModel, civ-arms.js), and the
   townsperson's one name (town-register.js S.oneNameModel, outbreak.js addCivilian).

   - THE FAR CALL WITH THE TOWN ARMED: test-63-fixes's "call across the district" (seed 1 of the standard town, at
     200 s), asked with the townspeople's guns ON, as it is played: he notes the armed residents who are no threat and
     drives to the call, the people round his car stepping out of its way (with the switch off he is held there, no
     drive in 90 s, as 6.3.2 was: UPDATE-632.md §5);
   - ONE NAME: a person of the town on the map is called on his card (people.js) what the register calls him, and
     keeps the talent the battle dealt him under the name it drew for him.
   About a minute. node tests/test-633-enroute.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,E=S.enRouteModel,CF=S.carFixModel;
const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const run=(s,t)=>{const h=s.stepSeconds||1/30;while(s.time<t&&!s.result)s.step(h);};
const report={};

test('The switch is a living switch, on by default',()=>{
 assert(S.livingSwitches.includes('enRouteModel')&&S.living2Switches.includes('enRouteModel'));assert.equal(E.on,true);
 assert.equal(S.civArmsModel.on,true,'the townspeople\'s guns are on');
});

/* The far call: he goes back to his car, it drives by the roads, he gets out at the call. */
function farCall(){
 S.settings=S.firstNightSettings('standard');const s=new S(1);s.setAutoplay(true);run(s,200);
 const u=s.officers().find(o=>o.police.car==='car 2-SAM-1'),car=s.carOf(u);
 const armed=s.units.filter(v=>v.alive&&v.civilian&&v.townArmed).length;
 const b=s.boardCall({id:'t-far',pid:null,answeredAt:0,content:{words:"someone's breaking into my house",priority:1,violent:true,place:s.mapToTown({x:320,y:240})}});
 const old=s.sceneOf(u);if(old){if(old.contact===u.id)old.contact=null;if(old.cover===u.id)old.cover=null;}
 u.police.scene=null;
 const sc=s.policeScene(b,[u]);
 const before={rides:CF.stats.rides,noted:E.stats.noted,stepped:E.stats.stepped,stopped:E.stats.stopped};
 let rode=false,t0=s.time;const h=s.stepSeconds||1/30,end=s.time+90;
 while(s.time<end){s.step(h);if(s.embarked(u))rode=true;if(rode&&u.alive&&Math.hypot(u.x-sc.place.x,u.y-sc.place.y)<40)break;}
 return{s,u,car,sc,rode,armed,took:s.time-t0,rides:CF.stats.rides-before.rides,noted:E.stats.noted-before.noted,stepped:E.stats.stepped-before.stepped,
  stopped:E.stats.stopped-before.stopped,at:Math.round(Math.hypot(u.x-sc.place.x,u.y-sc.place.y))};
}
test('The far call with the town armed: he notes the armed residents, drives, and gets out at the call',()=>{
 const r=farCall();
 report.on={armed:r.armed,took:Math.round(r.took),noted:r.noted,stopped:r.stopped,stepped:r.stepped,at:r.at};
 assert(r.armed>0,'armed townspeople about');
 assert(r.noted>=1,'he noted an armed resident and went on ('+r.noted+')');
 assert(r.rode&&r.rides>=1,'he got in and the car drove');
 assert(r.u.alive&&!r.u.mounted,'he got out');
 assert(Math.hypot(r.car.x-r.sc.place.x,r.car.y-r.sc.place.y)<45,'the car parked by the call');
 assert(r.at<40,'he is at the call ('+r.at+' m)');
});
test('One name: a person of the town on the map is called what the register calls him',()=>{
 S.settings=S.firstNightSettings('small');const s=new S(1);s.setAutoplay(true);run(s,5);
 const us=s.units.filter(u=>u.townPerson&&u.pid!=null&&!u.zombie);
 assert(us.length>=5,'people of the town on the map ('+us.length+')');
 assert(S.livingSwitches.includes('oneNameModel')&&S.oneNameModel.on===true,'a living switch, on');
 for(const u of us){
  const p=s.ensurePerson(u);
  assert.equal(p.name,S.townName(s.town,u.pid),'unit '+u.id);
  /* What the battle dealt him under its own name stays his. */
  assert(p.nameKey&&p.nameKey!==p.name&&s.talentOf(u).key===p.nameKey+':'+p.id,'his talent from the name it was dealt under');
 }
 report.names=us.slice(0,3).map(u=>s.ensurePerson(u).name);
});

(async()=>{
 let fail=0;
 for(const [name,f] of tests){const t0=Date.now();try{await f();console.log('ok   '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.stack||e).toString().split('\n').slice(0,3).join('\n     '));}}
 console.log(JSON.stringify(report));
 console.log(fail?fail+' failed':'all '+tests.length+' passed');
 process.exitCode=fail?1:0;
})();
