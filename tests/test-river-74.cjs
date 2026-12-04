/* Over the river 7.4: shapes and directions. The map is the size it says, with a mall a man can get through to the post;
   a round through a helicopter's tail boom strikes the boom and one over its rotor strikes nothing; a recruit's lead on
   a helicopter crossing at speed is further out than a marksman's; and the raid puts down and gets its men out.
   node tests/test-river-74.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function raid(seed){S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed})));const s=new S(seed);s.setAutoplay(true);return s;}

test('the map is two point two by one and a half kilometres, and the mall has a way in to the post',()=>{
 const s=raid(11),b=s.buildings[s.river.b];
 assert.equal(s.map.w,2200);assert.equal(s.map.h,1500);
 assert.ok(b.rooms.length>=40,'the mall has its rooms: '+b.rooms.length);
 assert.equal(s.riverPlace.aircraft.length,6,'six aircraft parked on the apron');
 const R=b.roomOf,route=s.pathTo({x:b.front.x,y:b.front.y-3},{x:R.cctv.cx-1,y:R.cctv.cy});
 assert.ok(route.length>10,'a route from the north doors to the camera room');
});

test('a round through the tail boom strikes the boom; one over the rotor strikes nothing',()=>{
 const s=raid(11),h=s.rotors[0];
 Object.assign(h,{x:1200,y:900,h:20,angle:0,speed:0,state:'ORBIT',orbit:null});
 const gz=s.rotorBase(h);
 const fire=(from,to)=>{const d=Math.hypot(to.x-from.x,to.y-from.y,to.z-from.z),v=850;
  s.projectiles.push({x:from.x,y:from.y,z:from.z,px:from.x,py:from.y,pz:from.z,vx:(to.x-from.x)/d*v,vy:(to.y-from.y)/d*v,vz:(to.z-from.z)/d*v,
   team:1,owner:null,kind:'bullet',energy:2500,mass:.008,drag:0,penetration:0,round:null,blastScale:1,muzzle:v,life:2,ignored:new Set(),bounces:0});
  for(let i=0;i<20;i++)s.updateProjectiles(1/60);};
 const before=h.parts.tailBoom.hits;
 fire({x:1194,y:880,z:gz+2.1},{x:1194,y:920,z:gz+2.1});      // across the boom, six metres aft of the mast
 assert.ok(h.parts.tailBoom.hits>before,'the boom is struck');
 const all=h.hitsTaken;
 fire({x:1200,y:880,z:gz+9},{x:1200,y:920,z:gz+9});          // four and a half metres over the disc
 assert.equal(h.hitsTaken,all,'nothing over the rotor is struck');
});

test('a recruit leads a crossing helicopter worse than a marksman does',()=>{
 const s=raid(12),h=s.rotors[0];
 Object.assign(h,{x:1100,y:700,h:25,angle:0,speed:50,state:'ENROUTE'});
 const men=s.units.filter(u=>u.team===1&&u.alive).slice(0,2),[a,c]=men;
 const P=s.ensurePerson?[s.ensurePerson(a),s.ensurePerson(c)]:[a.person,c.person];
 P[0].skills.marksmanship=.15;P[1].skills.marksmanship=.92;
 const err=u=>{let sum=0,n=0;const shoot=s.shoot;s.shoot=function(v,aim){const tof=Math.hypot(aim.x-v.x,aim.y-v.y)/850,ideal=h.x+50*tof;sum+=Math.abs(aim.x-ideal);n++;};
  for(let k=0;k<200;k++){s.time+=.5;u.x=1100;u.y=1000;s.rotorShootAt(u,h);}s.shoot=shoot;return sum/n;};
 const recruit=err(a),marksman=err(c);
 assert.ok(recruit>marksman*1.5,'the recruit\'s lead is further out ('+recruit.toFixed(1)+' m) than the marksman\'s ('+marksman.toFixed(1)+' m)');
});

test('the raid puts down and its men get out',()=>{
 const s=raid(11);
 /* (7.4.1: the plan's routes come round by the south and the landings are timed in turn, the first at about 125 s;
    Flown in 7.107: flown down by their pilots, the first at about 160 s) */
 while(s.time<200&&!s.result)s.step(1/30);
 const M=s.river;
 assert.ok(M.landedAt!=null,'an aircraft put down');
 assert.ok(M.alarm.at!=null,'the guard heard them and gave the alarm');
 const out=s.units.filter(u=>u.team===0&&u.alive&&!u.aboardHost).length;
 assert.ok(out>=10,'men of the raid are out on the ground: '+out);
 assert.ok(s.rotors.filter(h=>h.type.role==='transport').every(h=>h.state!=='WAITING'),'every transport flew');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
