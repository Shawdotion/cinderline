/* Living 1 — the integration's own: how a man fires at the infected (a decision of time), what lights a building, and
   a quiet team getting off the spot it fired from (UPDATE-LIVING-1.md, "Three things settled").

   Shape and direction, never golden numbers:
   - the time decision (fire-modes.js zFirePlan): a steady man with one walker coming lets it come and takes it with one
     aimed round at the head; into a dense close mass with the time running out, bursts; two on him, the magazine; a
     frightened man goes to bursts with fewer of them coming than a steady one; one that is down is no hurry;
   - a grenade or a launcher at one of them alone is not worth its noise; into a crowd with no time, it is;
   - ignition (fire.js, S.kitFixModel.charge): a hand grenade's charge, however tight the room, lights nothing; the
     same burst judged on its confined blast did (the old rule), and a shell still can;
   - breaking contact (outbreak.js): a quiet team's man who has fired, with nothing on him, goes off the spot, away from
     it; a man who does not believe they come to noise stays;
   - the switches, and every one of these off gives the old answers.
   About a minute on one core. node tests/test-living-1-fire.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype,ZF=S.zFireModel,BC=S.breakContactModel,KIT=S.kitFixModel;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function outbreak(mission,seed,tod){
 const M=S.outbreakModel.missions[mission];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men:M.men[2]},squads:Math.max(3,Math.ceil(M.men[2]/6)),mapSize:M.map,timeOfDay:tod||M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed||1);s.setAutoplay(true);return s;
}
/* A field with one of ours on open road and nobody else near him. */
function field(seed){
 const s=outbreak('hold',seed||2,'day');
 s.forInfected(u=>{u.alive=false;u.editorRemoved=true;});for(const u of s.units)if(u.civilian){u.alive=false;u.editorRemoved=true;}
 const men=s.units.filter(u=>u.team===0&&u.alive&&!u.vehicle&&!u.zombie&&u.weaponId==='m4a1');
 const u=men[0];for(const v of men.slice(1)){v.alive=false;v.editorRemoved=true;}
 const p=s.roadPointNear?s.roadPointNear({x:s.map.w/2,y:s.map.h/2}):{x:s.map.w/2,y:s.map.h/2};
 u.x=p.x;u.y=p.y;u.path=[];u.posture='stand';u.suppression=0;u.fatigue=0;u.seen=[];
 const pr=s.ensurePerson(u);pr.traits.composure=.8;pr.skills.discipline=.8;pr.stress=0;
 return{s,u};
}
/* One of them at (dx, dy) from him, walking at him. */
function walker(s,u,dx,dy,kind){
 const z=s.spawnInfected({x:u.x+dx,y:u.y+dy},kind||'walker','ALERT');
 z.posture='stand';z._speed=1.2;z._travel=Math.atan2(u.y-z.y,u.x-z.x);z.angle=z._travel;z.path=[{x:u.x,y:u.y}];
 u.seen.push(z.id);
 /* The infected are found by the horde's 4 m squares, made once a step (zombies.js hordeCrowd): made again here. */
 if(s.hordeCrowd)s.hordeCrowd();
 return z;
}

test('One walker coming: a steady man lets it come, then one aimed round at the head',()=>{
 const {s,u}=field(2);
 const z=walker(s,u,30,0);
 const far=s.zFirePlan(u,z);
 assert.equal(far.why,'inHand');assert.equal(far.mode,'single');
 assert(far.hold,'at thirty metres his head shot is a long chance and he has time: he waits ('+JSON.stringify(far)+')');
 z.x=u.x+3;z.y=u.y;s.hordeCrowd();s.time+=.01;
 const near=s.zFirePlan(u,z);
 assert.equal(near.hold,false,'close in he fires');assert.equal(near.mode,'single');assert.equal(near.aim,'head','at the head');
 assert.equal(s.fireModeFor(u,z),'single');assert.equal(s.headShotBetter(u,z),true);
});

test('A dense mass with no time: bursts into it; on him: aimed pairs at the heads he cannot miss, the magazine when his nerve goes',()=>{
 const {s,u}=field(3);
 const zs=[];for(let i=0;i<24;i++)zs.push(walker(s,u,30+(i%4)*.9,(Math.floor(i/4)-2.5)*.9));
 s.time+=.01;
 const plan=s.zFirePlan(u,zs[9]);
 assert.equal(plan.why,'running','two dozen of them at thirty metres is more than he can take one at a time ('+JSON.stringify(plan.n)+')');
 assert.equal(plan.mode,'burst');assert.equal(plan.aim,'body','into the middle of them');
 for(const z of zs){z.alive=false;z.editorRemoved=true;}
 const a=walker(s,u,1.5,0);walker(s,u,0,1.8);walker(s,u,-1.6,.5);
 s.time+=.01;
 const d=s.zFirePlan(u,a);
 assert.equal(d.why,'desperate');
 assert.equal(d.mode,'pair','three on him: at arm\'s length a head shot is sure, and it is the quickest way down');assert.equal(d.aim,'head');
 const pr=s.ensurePerson(u);pr.traits.composure=.1;pr.skills.discipline=.1;u.suppression=.9;s.time+=.01;
 const g=s.zFirePlan(u,a);
 assert.equal(g.why,'desperate');assert.equal(g.mode,'auto','his nerve gone: the magazine');
});

test('A frightened man goes to bursts with fewer of them coming than a steady one',()=>{
 const {s,u}=field(4);
 const at=k=>{
  for(const v of s.infectedAll())if(v.zombie){v.alive=false;v.editorRemoved=true;}
  u.seen=[];const zs=[];for(let i=0;i<k;i++)zs.push(walker(s,u,16+(i%4)*1.1,(Math.floor(i/4)-1)*1.1));
  s.time+=.01;return s.zFirePlan(u,zs[0]).why;
 };
 const first=()=>{for(let k=1;k<=14;k++)if(at(k)!=='inHand')return k;return 15;};
 const steady=first();
 const pr=s.ensurePerson(u);pr.traits.composure=.15;pr.skills.discipline=.15;u.suppression=.75;
 const fright=first();
 console.log('  coming at sixteen metres before the time runs out: steady '+steady+', frightened '+fright);
 assert(fright<steady,'the frightened man feels the time go sooner: '+fright+' against '+steady);
});

test('One that is down is no hurry: he lets it come and takes it close',()=>{
 const {s,u}=field(5);
 const z=walker(s,u,9,0);z.posture='prone';z._speed=.4;
 s.time+=.01;
 assert.equal(s.zFirePlan(u,z).hold,true);
 z.x=u.x+2;s.hordeCrowd();s.time+=.01;
 assert.equal(s.zFirePlan(u,z).hold,false);
});

test('A grenade at one of them alone is not worth its noise; into a crowd with no time, it is',()=>{
 const {s,u}=field(6);
 s.initGrenades(u);u.grenadeLoad={FRAG:2};u.grenades=2;u.grenadeAt=0;u.roe='free';
 const z=walker(s,u,16,0);u.memory={x:z.x,y:z.y,time:s.time,id:z.id};
 const lone=s.planGrenade(u);
 assert.equal(lone,null,'one walker, time in hand: no grenade');
 for(let i=0;i<6;i++){const w=walker(s,u,14+(i%3)*.8,(Math.floor(i/3))*.8);u.memory={x:w.x,y:w.y,time:s.time,id:w.id};}
 for(const v of s.infectedAll())if(v.zombie&&v.alive){v.x=u.x+(v.x-u.x)*.6;v.y=u.y+(v.y-u.y)*.6;}
 s.hordeCrowd();
 s.time+=.01;
 const id=u.memory.id,e=s.entity(id);u.memory={x:e.x,y:e.y,time:s.time,id};
 const plan=s.zFirePlan(u,e);
 if(plan.why!=='inHand'){
  const g=s.planGrenade(u);
  assert(g,'a crowd at nine metres and no time: the grenade ('+JSON.stringify(plan)+')');
 }
 /* Off, the old rule: a covered one alone is a grenade target. */
 ZF.on=false;
 try{for(const v of s.infectedAll())if(v.zombie){v.alive=false;v.editorRemoved=true;}
  const w=walker(s,u,16,0);u.seen=[];u.memory={x:w.x,y:w.y,time:s.time,id:w.id};
  assert(s.planGrenade(u),'with the switch off, one out of sight is a grenade target as it was');}
 finally{ZF.on=true;}
});

test('A hand grenade\'s charge lights nothing however tight the room; judged on its confined blast it did; a shell still can',()=>{
 const s=outbreak('hold',7,'day');
 S.settings.fires='normal';
 const woods=s.objects.filter(o=>o.material==='wood'&&o.hp>0&&!o.vehicle&&o.w*o.d>1);
 assert(woods.length>=10,'timber to try ('+woods.length+')');
 /* What the burst offers the fire as a source of ignition (fire.js P.ignite's strength), one burst at each piece. */
 const offered=(scale,charge)=>{const got=[];const was=P.ignite;P.ignite=function(x,y,st){got.push(st);return null;};
  try{for(const o of woods.slice(0,20))s.blast({x:o.x,y:o.y,z:(s.heightAt?s.heightAt(o.x,o.y):0)+.3,blastScale:scale,charge,team:0,owner:null,kind:'grenade',grenade:charge!=null});}
  finally{P.ignite=was;}return got;};
 const grenade=offered(.92,.42);
 KIT.charge=false;let old;try{old=offered(.92,.42);}finally{KIT.charge=true;}
 const shell=offered(1.6,null);
 console.log('  bursts offered as a source of ignition: a confined blast grenade '+grenade.length+', on the old rule '+old.length+', a shell '+shell.length);
 assert.equal(grenade.length,0,'a hand grenade lights nothing');
 assert(old.length>0,'judged on its confined blast it was a source');
 assert(shell.length>0&&shell[0]>old[0],'a shell still is, a stronger one');
 /* And what is offered is lit as the fire model always lit it: timber now and then, not always. */
 let lit=0;for(let i=0;i<200;i++){const o=woods[i%woods.length];o.burning=null;s.fires=[];if(s.ignite(o.x,o.y,.88,'test',o))lit++;o.burning=null;}s.fires=[];
 assert(lit>0&&lit<200*.5,'a shell on timber lights it sometimes: '+lit+' of 200');
});

test('A quiet team\'s man who has fired gets off the spot; one who does not believe they come to noise stays',()=>{
 const s=outbreak('lone',3);
 const u=s.units.find(v=>v.team===0&&v.alive&&!v.zombie&&!v.vehicle&&!v.civilian);
 for(const z of s.infectedAll())if(z.zombie&&dist(z,u)<60){z.alive=false;z.editorRemoved=true;}
 assert(u.roeOrder==='hold','a quiet team');
 u.lastShotAt=s.time;u.lastShotPos={x:u.x,y:u.y};u.errand=null;u.path=[{x:u.x+1,y:u.y}];
 s.quietTeamReads(.5);
 assert(u.errand&&u.errand.why==='displace','he goes off the spot he fired from: '+JSON.stringify(u.errand));
 assert(dist(u.errand.at,u.lastShotPos)>=BC.dist*.5,'and away from it');
 /* Not believing it: he stays. */
 const v=s.units.find(w=>w.team===0&&w.alive&&!w.zombie&&!w.vehicle&&!w.civilian);
 v.errand=null;v.lastShotAt=s.time+1;s.time+=1;v.lastShotPos={x:v.x,y:v.y};v.displacedFor=null;
 v.lessons={noise:{a:1,b:9,own:0,ownW:0,told:0}};
 s.quietTeamReads(.5);
 assert(!(v.errand&&v.errand.why==='displace'),'a man who does not believe it stays');
 BC.on=false;
 try{v.lessons=null;v.lastShotAt=s.time+2;s.time+=2;v.errand=null;s.quietTeamReads(.5);assert(!(v.errand&&v.errand.why==='displace'),'switch off: nothing');}
 finally{BC.on=true;}
});

test('Switches: each is a table with .on, listed once, on by default',()=>{
 for(const k of ['zFireModel','breakContactModel']){assert(S[k]&&S[k].on===true,k);assert.equal(S.livingSwitches.filter(x=>x===k).length,1,k);}
 assert.equal(KIT.charge,true);
});

(async()=>{
 const t0=Date.now();let failed=0;
 for(const [name,f] of tests){
  const t=Date.now();
  try{await f();n++;console.log('PASS '+name+' ('+((Date.now()-t)/1000).toFixed(1)+' s)');}
  catch(e){failed++;console.log('FAIL '+name);console.log('  '+(e&&e.stack||e).split('\n').slice(0,4).join('\n  '));}
 }
 console.log(n+'/'+tests.length+' passed in '+Math.round((Date.now()-t0)/1000)+'s');
 if(failed)process.exit(1);
})();
