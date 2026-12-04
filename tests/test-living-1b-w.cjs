/* Living 1b (W) — the fighting withdrawal, breaking contact and going quietly (withdraw.js; UPDATE-LIVING-1B-W.md).

   Shape and direction, never golden numbers:
   - the man in contact: with the time in hand he stands and fires; with it running out he backs away from slow ones
     facing them; from walkers as quick as his backing he stands and takes them, alone or with his mate beside him (a
     man does not peel back on his own), and covers his mate while he moves (one moves, one fires); one he cannot
     outrun he does not turn his back on; the line he takes goes away from them and not into the others he has seen;
   - the leader's call: more coming at the section than it is putting down, held for his deliberation, is a fall-back
     forty to sixty metres off, further from them, on ground a man can stand on; the section peels back by fire teams,
     one moving while the other covers, and the teams change over; a man going down does not make the rounds look spent;
   - a quiet team that has fired with nothing on it moves off the spot together; with one of them close it does not; at
     the point, with nothing coming, it lies up low and goes on when nothing has moved near it for a while;
   - on the move: a walker in his way he goes round, one at his elbow he shoots; he walks, and runs while one close
     behind is keeping up;
   - nerve: what is coming at him close is his stress, more when his time has run out;
   - going quietly: their eyes face forward; he freezes for one that faces him and could see him, not for one looking
     away;
   - the switches, and every one of these off gives the old answers.
   Under a minute on one core. node tests/test-living-1b-w.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype,WD=S.withdrawModel,QM=S.quietModel;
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
/* `k` men of one section on open ground in the middle of the map, a metre and a half apart, nobody else on the field:
   no infected, no people, no other section. Their section is on its way somewhere (a MOVE), so the leader may move it. */
function field(k,mission,seed){
 const s=outbreak(mission||'hold',seed||2,'day');
 s.forInfected(u=>{u.alive=false;u.editorRemoved=true;});for(const u of s.units)if(u.civilian){u.alive=false;u.editorRemoved=true;}
 const all=s.units.filter(u=>u.team===0&&u.alive&&!u.vehicle&&!u.zombie&&!u.civilian);
 const by={};for(const u of all)(by[u.squad]=by[u.squad]||[]).push(u);
 const key=Object.keys(by).sort((a,b)=>by[b].length-by[a].length)[0];
 const men=by[key].filter(u=>u.weapon!=='AT'&&u.weapon!=='MG').slice(0,k);
 for(const u of all)if(!men.includes(u)){u.alive=false;u.editorRemoved=true;}
 const c=s.standable({x:s.map.w/2,y:s.map.h/2},.6);
 men.forEach((u,i)=>{const p=s.standable({x:c.x,y:c.y+(i-(k-1)/2)*1.6},.35);u.x=p.x;u.y=p.y;u.path=[];u.posture='stand';u.suppression=0;u.fatigue=0;u.seen=[];u.errand=null;
  const pr=s.ensurePerson(u);pr.traits.composure=.8;if(pr.skills)pr.skills.discipline=.8;pr.stress=0;});
 const sec=s.sectionState(key);sec.task={type:'MOVE',at:{x:c.x,y:c.y-60},id:'test-move'};
 return{s,men,sec,c};
}
/* One of them at (dx, dy) from `u`, coming at him at `sp` m/s (or standing, sp 0), seen by every man in `seers`. */
function walker(s,u,dx,dy,sp,kind,seers){
 const z=s.spawnInfected(s.standable({x:u.x+dx,y:u.y+dy},.3),kind||'walker','HUNT');
 z.posture='stand';z._speed=sp==null?1:sp;z._travel=Math.atan2(u.y-z.y,u.x-z.x);z.angle=z._travel;z.facing=z._travel;z.path=sp?[{x:u.x,y:u.y}]:[];
 for(const v of seers||[u])v.seen.push(z.id);
 if(s.hordeCrowd)s.hordeCrowd();
 return z;
}
const tick=(s,dt)=>{s.time+=dt;};

/* Walkers coming at him from three and a half metres out at `sp` m/s, one more at a time, until his own sum says the time
   is running out (a steady man takes three or four at that range one by one, fire-modes.js). */
function untilOut(s,u,sp,seers){
 const zs=[];let plan=null;
 for(let i=0;i<14;i++){
  const a=(i%2?1:-1)*Math.ceil(i/2)*.45;zs.push(walker(s,u,Math.cos(a)*(3.5+i*.3),Math.sin(a)*(3.5+i*.3),sp,'walker',seers));
  tick(s,.01);plan=s.zFirePlan(u,zs[0]);if(plan.why!=='inHand')break;
 }
 return{zs,plan};
}

test('The man in contact: time in hand, he stands and fires; out of time, he backs away from slow ones facing them',()=>{
 const {s,men}=field(1);const u=men[0];
 const far=walker(s,u,26,0,.9);
 tick(s,.01);
 assert.equal(s.wdMan(u),false,'one walker at twenty-six metres: he stands and fires');
 assert(!u.wdLeg);
 far.alive=false;far.editorRemoved=true;u.seen=[];
 /* Slow ones (a shuffle, a crawl: half a metre a second), more than he can take before they are on him. */
 const {zs,plan}=untilOut(s,u,.5);
 assert.notEqual(plan.why,'inHand',zs.length+' on him: his time is running out ('+JSON.stringify(plan)+')');
 console.log('  his time runs out with '+zs.length+' coming slowly at three and a half to '+(3.5+(zs.length-1)*.3).toFixed(1)+' metres');
 assert.equal(s.wdMan(u),true,'he gives ground');
 assert(u.wdLeg&&u.wdLeg.mode==='back','backing away, not turning his back: '+JSON.stringify(u.wdLeg));
 const first=s.wdRead(u).near.v;
 assert(dist(u.wdLeg.to,first)>dist(u,first)+1,'away from the nearest');
 for(const z of zs)assert(dist(u.wdLeg.to,z)>=Math.min(dist(u,z),WD.line.into)-.01,'and into none of the others');
 const face=Math.atan2(first.y-u.y,first.x-u.x);
 assert(Math.abs(Math.atan2(Math.sin(u.angle-face),Math.cos(u.angle-face)))<.05,'facing it');
 assert.equal(u.wdBack,true);
});

test('Walkers quicker than he backs: he stands and takes them, alone or with his mate; with his mate on a leg, he covers him',()=>{
 const {s,men}=field(1,'hold',8);const u=men[0];
 const {plan}=untilOut(s,u,1.2);
 assert.notEqual(plan.why,'inHand');
 const r=s.wdMan(u);
 console.log('  alone, his time '+plan.why+': '+(u.wdLeg?'a leg '+u.wdLeg.mode:'he stands'));
 if(plan.why!=='desperate')assert(!r&&!u.wdLeg,'his time running out, not yet on him: he stands and fires ('+JSON.stringify(u.wdLeg)+')');
 else assert(!u.wdLeg||u.wdLeg.mode==='away','on him: a leg only to a corner, never backing from a walker as quick as his backing');
 /* A pair: his mate beside him is no reason to go back on his own while his section goes on. */
 const p=field(2,'hold',9),[a,b]=p.men;
 const o=untilOut(p.s,a,1.2,[a,b]);
 assert.notEqual(o.plan.why,'inHand');
 if(o.plan.why!=='desperate'){p.s.wdMan(a);assert(!a.wdLeg,'with his mate beside him, not yet on him: he stands ('+JSON.stringify(a.wdLeg)+')');}
 /* His mate on a leg: he covers him, unless one is too close to wait. */
 b.wdLeg={mode:'away',pace:'run',to:{x:b.x-9,y:b.y},at:p.s.time,until:p.s.time+6};
 const mate=WD.stats.held.mate,near=p.s.wdRead(a).near;
 p.s.wdMan(a);
 if(near.d>WD.backWithin)assert(WD.stats.held.mate>mate&&!a.wdLeg,'one moves, one fires');
 else assert(!a.wdLeg||a.wdLeg.mode==='back','too close to wait: he deals with it');
});

test('One he cannot outrun he does not turn his back on',()=>{
 const {s,men}=field(1);const u=men[0];
 const rs=[walker(s,u,7,0,4.5,'runner'),walker(s,u,8,2,4.5,'runner'),walker(s,u,9,-2,4.5,'runner')];
 tick(s,.01);
 const held=WD.stats.held.fast,plan=s.zFirePlan(u,rs[0]);
 s.wdMan(u);
 assert(!u.wdLeg,'runners at seven to nine metres: he stands and shoots ('+JSON.stringify(u.wdLeg)+')');
 if(plan.why!=='inHand')assert(WD.stats.held.fast>held,'out of time, and still not turning his back on them');
});

test('The line he takes: away from what is coming, not into the others he has seen',()=>{
 const {s,men}=field(1);const u=men[0];
 const zs=[walker(s,u,5,0,1),walker(s,u,5.5,2,1)];
 /* One standing still, seen, to the west: not coming, but not to be walked into either. */
 const other=walker(s,u,-9,0,0);other.zs.mode='IDLE';
 tick(s,.01);
 const R=s.wdRead(u);
 assert.equal(R.n,2,'two coming (the one standing to the west is not coming at him)');
 const p=s.wdLine(u,R,9,{});
 assert(p,'a line');
 assert(dist(p,zs[0])>dist(u,zs[0])+4,'well away from the nearest');
 assert(dist(p,other)>WD.line.into,'and not into the one to the west ('+dist(p,other).toFixed(1)+' m)');
});

test('The leader\'s call: more coming than going down, held for his deliberation, is a fall-back forty to sixty metres off',()=>{
 const {s,men,sec}=field(4,'hold',4);
 const lead=men[0];
 for(let i=0;i<7;i++)walker(s,lead,19+(i%3)*2,(i-3)*2.4,1,'walker',men);
 const mass={x:men[0].x+21,y:men[0].y};
 let at=null;
 for(let t=0;t<30&&!sec.wdFall;t++){tick(s,1);s.wdLeader(sec);if(!at&&sec.wdF&&sec.wdF.bad!=null)at=s.time;}
 assert(sec.wdFall,'he calls it ('+JSON.stringify(sec.wdPic)+')');
 const W=sec.wdFall,c={x:men.reduce((a,u)=>a+u.x,0)/4,y:men.reduce((a,u)=>a+u.y,0)/4};
 assert(!W.displace,'a fighting withdrawal, not a move off the spot');
 assert(/more coming|out of time|not the rounds/.test(W.why),W.why);
 assert(s.time-at>=WD.picture.lag[0]-.01,'not before he has taken it in ('+(s.time-at)+' s)');
 const d=dist(c,W.to);
 assert(d>=25&&d<=WD.fall.rooms+2,'forty to sixty metres off, or a room within sixty: '+d.toFixed(1));
 assert(dist(W.to,mass)>dist(c,mass)+10,'further from them');
 assert(!s.blocked(W.to.x,W.to.y,.3),'on ground a man can stand on');
 const plan=s.withdrawPlan(sec);
 assert(plan&&plan.halves.length===2&&plan.halves[0].length&&plan.halves[1].length,'Stage 2\'s seam: the point and the two halves');
});

test('The peel: one team moves while the other covers, and they change over',()=>{
 const {s,men,sec}=field(4,'hold',5);
 for(let i=0;i<7;i++)walker(s,men[0],19+(i%3)*2,(i-3)*2.4,1,'walker',men);
 for(let t=0;t<30&&!sec.wdFall;t++){tick(s,1);s.wdLeader(sec);}
 assert(sec.wdFall,'called');
 sec.wdFall.displace=false;
 s.wdFallDrill(sec);
 const moving=men.filter(u=>u.slot&&u.slot.posture==='move'),cover=men.filter(u=>u.slot&&u.slot.posture==='fire');
 assert(moving.length&&cover.length,'one team moving, one covering: '+men.map(u=>u.slot&&u.slot.posture).join(','));
 assert(moving.every(u=>u.slot.wdFall)&&cover.every(u=>u.slot.fire.mode==='free'),'the cover fires at what it sees');
 const first=sec.wdFall.peel.moving;
 /* The movers get to their places: the other team goes. */
 for(const u of moving){u.x=u.slot.x;u.y=u.slot.y;}
 tick(s,1);s.wdFallDrill(sec);
 assert.notEqual(sec.wdFall.peel.moving,first,'the teams change over');
 assert(cover.every(u=>u.slot.posture==='move'),'the team that covered now moves');
 assert.equal(sec.drill,'WITHDRAW');
});

test('A man going down does not make the rounds look spent; the reckoning is the rounds fired',()=>{
 const {s,men,sec}=field(4,'hold',6);
 for(let i=0;i<5;i++)walker(s,men[0],16+i,(i-2)*2,1,'walker',men);
 tick(s,1);s.wdLeader(sec);
 const F=sec.wdF;assert(F&&F.since!=null,'the fight has begun');
 F.fired=10;F.killed=2;
 tick(s,1);s.wdLeader(sec);
 const before=sec.wdPic.rpd;
 s.incapacitate(men[3],true,'test');
 tick(s,1);s.wdLeader(sec);
 assert.equal(sec.wdPic.rpd,before,'the same cost a put-down after a man is down ('+before+' / '+sec.wdPic.rpd+')');
 assert(Math.abs(before-(10+WD.picture.rpd)/3)<.11,'ten rounds for two put-downs, from three for one');
});

test('A quiet team that has fired with nothing on it moves off the spot together; with one close it does not; then it lies up',()=>{
 const {s,men,sec}=field(4,'demolish',2);
 assert(s.outbreak.stealth,'a quiet team');
 const u=men[1];
 /* One of them close: no move. */
 const z=walker(s,u,6,0,1,'walker',men);
 u.lastShotAt=s.time;u.lastShotPos={x:u.x,y:u.y};
 for(let t=0;t<4;t++){tick(s,.5);s.wdLeader(sec);}
 assert(!sec.wdFall,'one of them six metres off: they deal with it first');
 z.alive=false;z.editorRemoved=true;for(const v of men)v.seen=[];
 u.lastShotAt=s.time;u.lastShotPos={x:u.x,y:u.y};
 for(let t=0;t<12&&!sec.wdFall;t++){tick(s,.5);s.wdLeader(sec);}
 assert(sec.wdFall&&sec.wdFall.displace,'nothing on them: off the spot ('+JSON.stringify(sec.wdPic)+')');
 const W=sec.wdFall;
 assert(dist(W.to,u.lastShotPos)>25,'well off it: '+dist(W.to,u.lastShotPos).toFixed(1));
 s.wdFallDrill(sec);
 assert(men.every(v=>v.slot&&v.slot.posture==='move'),'together');
 /* There, with nothing coming: contact broken, lying up low. */
 for(const v of men){const p=s.standable({x:W.to.x+(v.id%3-1),y:W.to.y+(v.id%2)},.35);v.x=p.x;v.y=p.y;}
 for(let t=0;t<12&&sec.wdFall;t++){tick(s,1);s.wdLeader(sec);}
 assert(!sec.wdFall&&sec.wdLie,'lying up');
 s.wdLieDrill(sec);
 assert(men.every(v=>v.slot.posture==='low'&&v.slot.hold),'each man low and still');
 assert(men.every(v=>dist(v.slot,W.to)<WD.lie.search+1.5),'near the point');
 assert.equal(sec.status,'LYING UP');
 for(let t=0;t<60&&sec.wdLie;t++){tick(s,1);s.wdLeader(sec);}
 assert(!sec.wdLie,'nothing moving near it: on again');
});

test('On the move: a walker in his way he goes round, one at his elbow he shoots; he walks, and runs while one behind keeps up',()=>{
 const {s,men,sec}=field(1,'demolish',3);const u=men[0];
 const to={x:u.x+40,y:u.y};
 sec.wdFall={to,at:s.time,from:{x:u.x-30,y:u.y},why:'test',lastContact:s.time,arrived:false};
 s.setSlot(u,{x:u.x+8,y:u.y,posture:'move',pace:'run',fire:{mode:'free'},stealth:true,wdFall:true,why:'test'});
 u.path=[{x:u.x+8,y:u.y},{x:to.x,y:to.y}];
 const z=walker(s,u,4,.3,.6);
 tick(s,.01);
 assert.equal(s.wdMan(u),true);
 assert(u.wdLeg&&u.wdLeg.mode==='side','round it: '+JSON.stringify(u.wdLeg)+' '+u.intent);
 assert(dist(u.wdLeg.to,z)>=WD.way.clear,'out of its reach');
 u.wdLeg=null;u.path=[{x:u.x+8,y:u.y}];z.x=u.x+2.2;z.y=u.y+.2;s.hordeCrowd();tick(s,.01);
 const stood=WD.stats.stood;
 s.wdMan(u);
 assert(WD.stats.stood>stood&&!u.path.length,'at his elbow: he stops and shoots it');
 z.alive=false;z.editorRemoved=true;u.seen=[];
 /* The pace. */
 u.path=[{x:u.x+8,y:u.y}];u.wdLeg=null;
 const behind=walker(s,u,-6,0,1.1);
 tick(s,.01);s.wdRead(u);s.choosePace(u);
 assert.equal(u.pace,'run','one keeping up six metres behind: he runs');
 behind.alive=false;behind.editorRemoved=true;u.seen=[];
 tick(s,.01);s.wdRead(u);s.choosePace(u);
 assert.equal(u.pace,'walk','nothing close: he walks, which is quiet');
});

test('Nerve: what is coming at him close is his stress, more when his time has run out',()=>{
 const {s,men}=field(1);const u=men[0];
 walker(s,u,8,0,1);
 tick(s,.01);
 const one=s.wdFear(u);
 for(const z of s.infectedAll())if(z.zombie){z.alive=false;z.editorRemoved=true;}u.seen=[];
 const zs=[walker(s,u,1.6,0,1),walker(s,u,0,1.8,1),walker(s,u,-1.7,.4,1)];
 tick(s,.01);s.zFirePlan(u,zs[0]);
 const three=s.wdFear(u);
 assert(three>one*3,'three at arm\'s length is far worse than one at eight metres: '+one.toFixed(2)+' / '+three.toFixed(2));
 const p=s.ensurePerson(u),was=p.stress;
 for(let i=0;i<20;i++)s.step(1/30);
 assert(p.stress>was,'and his stress rises');
});

test('Going quietly: their eyes face forward; he freezes for one facing him that could see him, not for one looking away',()=>{
 const {s,men}=field(1,'lone',2);const u=men[0];
 const z=walker(s,u,8,0,0);z.zs.mode='IDLE';
 const toward=Math.atan2(u.y-z.y,u.x-z.x);
 z.facing=toward;z.angle=toward;
 assert.equal(s.qmField(z,u),1,'straight ahead: all of it');
 z.facing=toward+Math.PI;z.angle=z.facing;
 assert.equal(s.qmField(z,u),0,'behind it: nothing');
 z.facing=toward+Math.PI/2;z.angle=z.facing;
 const side=s.qmField(z,{x:u.x,y:u.y,_speed:0});
 assert(side>0&&side<1,'to the side: some of it ('+side.toFixed(2)+')');
 /* Through the light, for the one looking: behind it he is not there; close enough to touch, he is. */
 s._qmViewer=z;z.facing=toward+Math.PI;z.angle=z.facing;
 const l=s.infectedLight(u);
 assert.equal(l,0,'the light it sees him by, behind it');
 const v={x:z.x+1.2,y:z.y,team:0};assert(s.infectedLight(v)>0,'at arm\'s length it knows');
 s._qmViewer=null;
 /* The freeze. */
 u.posture='crouch';u.roeOrder='hold';
 z.facing=toward;z.angle=toward;
 assert.equal(s.qmWatcher(u),z,'facing him at eight metres: he freezes for it');
 z.facing=toward+Math.PI;z.angle=z.facing;
 assert.equal(s.qmWatcher(u),null,'looking away: he moves');
});

test('Switches: listed once, on by default; off, none of it acts',()=>{
 for(const k of ['withdrawModel','quietModel']){assert(S[k]&&S[k].on===true,k);assert.equal(S.livingSwitches.filter(x=>x===k).length,1,k);}
 const {s,men,sec}=field(4,'hold',7);
 for(let i=0;i<7;i++)walker(s,men[0],19+(i%3)*2,(i-3)*2.4,1,'walker',men);
 WD.on=false;QM.on=false;
 try{
  for(let t=0;t<30;t++){tick(s,1);s.drillSection(sec);}
  assert(!sec.wdFall&&!sec.wdLie,'no fall-back');
  assert.equal(s.withdrawPlan(sec),null);
  const z=s.infectedAll().find(v=>v.zombie&&v.alive);s._qmViewer=z;z.facing=Math.atan2(z.y-men[0].y,z.x-men[0].x);
  assert(s.infectedLight(men[0])>0,'their eyes see all round, as before');s._qmViewer=null;
 }finally{WD.on=true;QM.on=true;}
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
