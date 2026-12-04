/* Heat 7.4.2: shapes and directions, on the range (one gunner and one Mi-8 on the river's map, everything else taken
   off). A trained man waits for the aircraft's tail and hits it; an untrained one fires sooner, at worse odds; a crew that
   sees a launch throws flares and the seeker goes to them; a burst high in the air lights nothing on the ground under
   it; and a battle without the heat runs none of it. When the raid's case is the raid's, the aircraft come to it.
   node tests/test-heat-742.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);

/* The range: a gunner of one skill (all seven), his launcher's kind, and a Mi-8 passing 300 m off him at 30 m and
   50 m/s; the crew's flares off or on a warning. Run until his missile is done (or the aircraft has passed). */
function range(kind,skill,flares){
 S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed:11,defenders:'militia',aa:'none',flares})));
 const s=new S(11);s.setAutoplay(true);s.scenario='range';
 const H=s.heatOn({briefed:{}});
 for(const u of s.units){u.alive=false;u.editorRemoved=true;u.aboardHost=null;}
 const G=s.standable({x:1100,y:520}),u=s.units.find(x=>x.team===1);
 Object.assign(u,{alive:true,editorRemoved:false,dead:false,incapacitated:false,x:G.x,y:G.y,posture:'stand',path:[],goal:null,manual:true,manualUntil:1e9,roe:'hold',squad:'RANGE',hp:100});
 const per=s.ensurePerson(u);for(const k of Object.keys(per.skills))per.skills[k]=skill;
 s.manpadsArm(u,kind,1,{x:2400,y:520});H.alert=true;u.aa.state='WATCH';
 const h=s.rotors[0];for(const x of s.rotors)if(x!==h)x.state='GONE';
 h.men=[];h.seats.fill(null);h.guns[0].ammo=0;
 if(flares==='none')h.cm={stock:0,left:0,next:0,salvo:0,salvoNext:0,liftFrom:null};
 Object.assign(h,{x:s.map.w+300,y:G.y+300,h:30,angle:Math.PI,speed:50,state:'ENROUTE',then:'pass',route:[{x:-600,y:G.y+300,h:30,v:50}]});
 let m=null;
 while(s.time<90){s.step(1/30);const A=u.aa;if(A.shots.length&&!m)m=H.missiles.find(x=>x.id===A.shots[0].id)||H.done.find(x=>x.id===A.shots[0].id);
  if(m&&m.end&&s.time-m.endAt>1)break;if(h.x<-300)break;}
 return{s,u,h,m,shot:u.aa.shots[0]||null};
}

test('a trained man waits for the tail and hits it; an untrained one fires sooner and worse',()=>{
 const t=range('old',.55,'none'),n=range('old',.15,'none');
 assert.ok(t.shot&&n.shot,'both fire');
 assert.ok(t.shot.aspect>.3,'the trained man fires at its tail (old launcher): aspect '+t.shot.aspect);
 assert.match(t.m.end,/^struck/,'and it strikes: '+t.m.end);
 assert.ok(n.shot.at<t.shot.at,'the untrained man fires sooner: '+n.shot.at.toFixed(1)+' s against '+t.shot.at.toFixed(1)+' s');
 assert.ok(n.shot.lift<t.shot.lift,'and lifts the tube less: '+n.shot.lift+' rad against '+t.shot.lift);
 assert.doesNotMatch(n.m.end,/^struck/,'and misses: '+n.m.end);
});

test('a crew that sees the launch throws flares, and the seeker goes to them',()=>{
 const w=range('new',.55,'warned');
 assert.ok(w.shot,'he fires');
 assert.ok(w.h.cm&&w.h.cm.stock-w.h.cm.left>=2,'the crew throws flares: '+(w.h.cm?w.h.cm.stock-w.h.cm.left:0));
 assert.ok(w.m.track.some(q=>q.on==='flare'),'the seeker holds a flare at some point: '+w.m.track.map(q=>q.on).join(' '));
 assert.doesNotMatch(w.m.end,/^struck/,'and the aircraft is not hit: '+w.m.end);
});

test('a burst high in the air lights nothing under it and frightens nobody on the ground',()=>{
 const t=range('old',.55,'none'),s=t.s,u=t.u;
 const fires=(s.fires||[]).length,supp=u.suppression||0;
 s.blast({x:u.x,y:u.y,z:(s.heightAt?s.heightAt(u.x,u.y):0)+150,blastScale:1,missile:t.m.id,kind:'rocket',team:1,owner:u.id});
 assert.equal((s.fires||[]).length,fires,'no fire lit');
 assert.equal(u.suppression||0,supp,'the man under it is not suppressed by a burst 150 m up');
});

test('a battle without the heat runs none of it',()=>{
 S.settings={mode:'skirmish',squads:2,mapSize:120,environment:'winter',armour:'none',transport:'none'};
 const s=new S(3);s.setAutoplay(true);
 for(let i=0;i<60;i++)s.step(1/30);
 assert.equal(s.heat,undefined,'no heat made');
 const E=root().CinderEngine.describe().filter(x=>x.name.startsWith('heat.')||x.name.startsWith('manpads.'));
 assert.equal(E.length,3,'its three systems are registered, and idle');
});
function root(){return globalThis;}

test('when the raid has the case, the pickup is where the case is',()=>{
 S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed:11,defenders:'militia',aa:'none'})));
 const s=new S(11);s.setAutoplay(true);
 for(let i=0;i<30*138;i++)s.step(1/30);
 const M=s.river;
 /* (the call waits for every aircraft to have put its men out: here the landing is set back, not fought out) */
 M.landedAt=s.time-100;
 const raid=M.raid.map(i=>s.units[i]).filter(u=>u&&u.alive&&!u.aboardHost);
 assert.ok(raid.length>4,'men on the ground');
 /* the case put in a man's hands far from the middle of the raid, and the call made */
 const mid={x:raid.reduce((t,u)=>t+u.x,0)/raid.length,y:raid.reduce((t,u)=>t+u.y,0)/raid.length};
 const far=raid.slice().sort((a,b)=>Math.hypot(b.x-mid.x,b.y-mid.y)-Math.hypot(a.x-mid.x,a.y-mid.y))[0];
 Object.assign(M.case,{state:'TAKEN',holder:far.id,x:far.x,y:far.y});
 s.riverExtract();
 assert.ok(M.extractAt!=null&&M.pz,'the call is made');
 const toHolder=Math.hypot(M.pz.x-far.x,M.pz.y-far.y),toMid=Math.hypot(M.pz.x-mid.x,M.pz.y-mid.y);
 assert.ok(toHolder<=toMid+1,'the pickup is nearer the case ('+Math.round(toHolder)+' m) than the middle of the raid ('+Math.round(toMid)+' m)');
 assert.ok(raid.every(u=>u.aidPostOverride),'the bearers carry the wounded to the aircraft');
});

let fail=0;
for(const [n,f] of tests){try{f();console.log('ok   '+n);}catch(e){fail++;console.log('FAIL '+n+'\n     '+e.message);}}
if(fail){console.log(fail+' failed');process.exit(1);}else console.log('all '+tests.length+' passed');
