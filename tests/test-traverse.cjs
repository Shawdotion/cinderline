/* Traverse — over, through and under (traverse.js, S.traverseModel). Shape and direction, not golden numbers: the survey
   finds the windows, walls, cars and logs of a battle; a soldier's route goes through a window when going round is
   further, he climbs through it on his own clock, raised, seen higher and not firing, and comes out the far side with
   the glass gone; what a crossing costs follows his body (a load, being tired or hurt makes it slower; vault < window <
   high wall; a wall above his reach is not for him); one man at a time goes through a window; the infected never get
   a crossing and tumble through a low broken window (FICTION); the player's key starts one; the drawn pose has hands
   on the top and hips over it; off, the routes and the man as before. A few seconds. node tests/test-traverse.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,TV=S.traverseModel,RD=globalThis.CinderRagdoll;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

/* A battle with a village: the men stand where the test puts them and only the mover is stepped. */
function village(seed){S.settings={mode:'battle',mapSize:240,environment:'winter'};const s=new S(seed||1);s.traverseSurvey();return s;}
const tick=(s,dt)=>{s.time+=dt;s.tick++;};
/* A window of a building with open ground 1.3 m out and a room 2.5 m in, and the room a long way round by the door. */
function windowScene(s){
 const R=s._tvS;
 for(const w of R.windows){
  const b=s.buildings[w.building];if(!b)continue;
  const thinX=w.w<=w.d,sg=thinX?Math.sign(b.x-w.x)||1:Math.sign(b.y-w.y)||1;
  const out=thinX?{x:w.x-sg*1.3,y:w.y}:{x:w.x,y:w.y-sg*1.3},inn=thinX?{x:w.x+sg*2.5,y:w.y}:{x:w.x,y:w.y+sg*2.5};
  if(s.blocked(out.x,out.y,.35)||s.blocked(inn.x,inn.y,.35))continue;
  if(s.indoors&&(s.indoors(out)||!s.indoors(inn)))continue;
  return{w,b,thinX,sg,out,inn};
 }
 return null;
}
function soldier(s,at){
 const u=s.units.find(m=>!m.zombie&&m.alive&&!m.vehicle&&m.weapon==='RIFLE');
 u.x=at.x;u.y=at.y;u.path=[];u.fatigue=0;u.suppression=0;u.memory=null;u._tv=null;u.hp=100;
 if(s.postureNow)s.postureNow(u,'stand');
 return u;
}
const through=(path,w)=>path.some(p=>Math.abs(p.x-w.x)<w.w/2+.3&&Math.abs(p.y-w.y)<w.d/2+.3);
const routeLen=(u,path)=>{let l=0,a=u;for(const p of path){l+=Math.hypot(p.x-a.x,p.y-a.y);a=p;}return l;};

test('The switch is a living switch, on; the survey finds windows, walls, logs and the glass in some of them',()=>{
 assert(S.livingSwitches.includes('traverseModel'));assert.equal(TV.on,true);
 const s=village(1),R=s._tvS;
 assert(R.links>50,'crossings '+R.links);assert(R.windows.length>10,'windows '+R.windows.length);
 const kinds=new Set(s.objects.filter(o=>o.trav).map(o=>o._tvk));
 assert(kinds.has('window')&&kinds.has('over'),[...kinds].join());
 for(const o of s.objects)if(o.trav&&o._tvk==='window')assert(o._tvOpen>=TV.open.min&&o._tvTop<1.3,'a window is a sill with room above it');
 /* nothing tall is a crossing: no tree, no house wall */
 assert(!s.objects.some(o=>o.trav&&o._tvk!=='under'&&(o.z||0)+o.h>TV.maxTop&&o.fixture!=='car'));
});

test('A soldier goes in through a window rather than round by the door: raised, seen higher, not firing, glass out',()=>{
 const s=village(1),sc=windowScene(s);assert(sc,'a window to try');
 const u=soldier(s,sc.out);
 sc.w._tvGlass=1;
 const path=s.pathTo(u,sc.inn);
 assert(path.length&&through(path,sc.w),'his route goes through the window');
 /* (Ways 7.8 keeps a man's last route a second, ways.js LAST, whatever the switches: the off route asked as a search of its
    own, not the kept copy of the one just asked with crossings) */
 TV.on=false;const round=s.pathTo(u,sc.inn,false,{keep:true});TV.on=true;
 assert(!through(round,sc.w),'off, it does not');
 assert(!round.length||routeLen(u,round)>routeLen(u,path)+3,'and going round is further');
 u.path=path;
 const k0=s.bodyK(u),glass0=TV.stats.glass;let sawGo=false,maxLift=0,maxK=0,noShot=true;
 for(let i=0;i<30*25&&u.path.length;i++){
  tick(s,1/30);s.moveMan(u,1/30);
  const tv=u._tv;
  if(tv&&tv.go){sawGo=true;assert.equal(tv.kind,'window');maxLift=Math.max(maxLift,tv.lift);maxK=Math.max(maxK,s.bodyK(u));
   const r=u.rounds;try{s.shoot(u,{x:u.x+20,y:u.y,alive:true,team:1-u.team,posture:'stand',hp:100,id:-5});}catch(e){noShot=false;}
   if(u.rounds!==r)noShot=false;}
 }
 assert(sawGo,'he made the crossing');assert(maxLift>.2,'his body went up over the sill: '+maxLift);
 assert(maxK>k0+.12,'and he was seen as high as he was');assert(noShot,'no shot while his hands are on the sill');
 assert(!u._tv,'and it is over');
 const inside=sc.thinX?(u.x-sc.w.x)*sc.sg:(u.y-sc.w.y)*sc.sg;assert(inside>.3,'he is inside: '+inside);
 assert.equal(sc.w._tvGlass,0,'the pane is out');assert(TV.stats.glass>glass0);
});

test('What it costs follows his body: kit, tiredness and wounds slow him; a vault, a window, a high wall; too high is out',()=>{
 const s=village(2),u=soldier(s,{x:20,y:20});
 const t=(top,open,kind)=>S.traverseTime(s,u,kind||'over',top,open??Infinity,.4);
 const fresh={vault:t(1),window:t(.95,1.1,'window'),wall:t(2.2),high:t(2.9)};
 assert(fresh.vault<fresh.window&&fresh.window<fresh.wall,JSON.stringify(fresh));
 assert(fresh.vault>1.2&&fresh.vault<5,'a 1 m wall in fighting order: '+fresh.vault);
 assert.equal(fresh.high,Infinity,'2.9 m is beyond a man alone');
 assert.equal(t(.95,.35,'window'),Infinity,'an opening a hand high is not one he fits through');
 s.time+=2;u.fatigue=.8;assert(t(1)>fresh.vault*1.2,'tired');
 s.time+=2;u.fatigue=0;u.weapon='MG';assert(t(1)>fresh.vault,'heavier kit');
 s.time+=2;u.weapon='RIFLE';u.hp=30;assert(t(1)>fresh.vault*1.3,'hurt');
 s.time+=2;u.hp=100;
 assert(t(.5)<t(1),'a log is stepped over quicker than a wall is vaulted');
 assert(S.traverseTime(s,u,'under',0,.7,1)<Infinity&&S.traverseTime(s,u,'under',0,.3,1)===Infinity,'a gap under: room enough or not');
});

test('One man at a time through a window: the second waits his turn',()=>{
 const s=village(1),sc=windowScene(s);
 const a=soldier(s,sc.out);
 const b=s.units.find(m=>m!==a&&!m.zombie&&m.alive&&!m.vehicle&&m.weapon==='RIFLE');
 const off=sc.thinX?{x:sc.out.x-sc.sg*.6,y:sc.out.y}:{x:sc.out.x,y:sc.out.y-sc.sg*.6};
 b.x=off.x;b.y=off.y;b.path=[];b._tv=null;b.fatigue=0;b.suppression=0;b.memory=null;
 sc.w._tvGlass=0;
 a.path=s.pathTo(a,sc.inn);
 let waited=false,both=false;
 for(let i=0;i<30*30;i++){
  tick(s,1/30);s.moveMan(a,1/30);
  if(i===20)b.path=s.pathTo(b,{x:sc.inn.x+(sc.thinX?0:.6),y:sc.inn.y+(sc.thinX?.6:0)});
  if(i>20)s.moveMan(b,1/30);
  if(b._tv&&!b._tv.go&&a._tv&&a._tv.go)waited=true;
  if(a._tv&&a._tv.go&&b._tv&&b._tv.go)both=true;
  if(!a.path.length&&!b.path.length&&!a._tv&&!b._tv&&i>40)break;
 }
 assert(waited,'the second man waited');assert(!both,'never two in one window');
});

test('The infected never cross; at a low broken window they lean in and tumble through (FICTION)',()=>{
 const s=village(1),sc=windowScene(s);
 const m=s.units.find(x=>!x.zombie&&x.alive&&!x.vehicle);
 assert.equal(s.travSearch({...m,zombie:'walker'}),null,'no crossing for one of them');
 sc.w._tvGlass=0;sc.w._tvTop=Math.min(sc.w._tvTop,1);
 const z={...m,id:s.units.length,zombie:'walker',alive:true,dead:false,posture:'stand',x:sc.out.x+(sc.thinX?sc.sg*.55:0),y:sc.out.y+(sc.thinX?0:sc.sg*.55),
  goal:{x:sc.inn.x,y:sc.inn.y},memory:null,zs:null,bal:null,path:[]};
 s.units.push(z);s._zlist=null;
 const t0=TV.stats.tumbles;
 for(let i=0;i<20&&TV.stats.tumbles===t0;i++){s.time+=.5;s.tick++;s.traverseTumbles();}
 assert(TV.stats.tumbles>t0,'it fell through');
 const side=sc.thinX?(z.x-sc.w.x)*sc.sg:(z.y-sc.w.y)*sc.sg;assert(side>0,'and is on the far side');
});

test('The player\'s key takes him over what is in front of him, and says so',()=>{
 const s=village(1),sc=windowScene(s),u=soldier(s,sc.out);
 sc.w._tvGlass=0;
 assert(s.possess(u));
 const yaw=sc.thinX?(sc.sg>0?0:Math.PI):(sc.sg>0?Math.PI/2:-Math.PI/2);
 const said=s.playerTraverse(u,yaw);
 assert(u._tv&&u._tv.go,'he is going: '+said);assert(/window/i.test(said),said);
 for(let i=0;i<30*20&&u._tv;i++){tick(s,1/30);s.moveMan(u,1/30);}
 assert(!u._tv);const inside=sc.thinX?(u.x-sc.w.x)*sc.sg:(u.y-sc.w.y)*sc.sg;assert(inside>.3);
 const away=s.playerTraverse(u,yaw+Math.PI);assert(typeof away==='string');
});

test('The pose: hands on the top, then the hips over it; nothing undrawable',()=>{
 const o=new Float32Array(RD.JOINTS*3),J=RD.J;
 for(const kind of ['vault','window','mantle','under','push','step'])for(let p=0;p<=1;p+=.05){
  RD.traversePose(o,{x:0,y:0,g:0,dir:0,cx:0,cy:0,kind,p,top:kind==='mantle'?2.1:.95,open:kind==='window'?1.1:Infinity,depth:.4,weapon:'RIFLE',build:{h:1,w:1,leg:1}});
  assert(o.every(Number.isFinite),kind+' '+p);
 }
 RD.traversePose(o,{x:0,y:0,g:0,dir:0,cx:0,cy:0,kind:'vault',p:.3,top:1,open:Infinity,depth:.4,weapon:'RIFLE'});
 assert(Math.abs(o[J.lHa*3+2]-1)<.12,'hands on the top');
 RD.traversePose(o,{x:0,y:0,g:0,dir:0,cx:0,cy:0,kind:'vault',p:.52,top:1,open:Infinity,depth:.4,weapon:'RIFLE'});
 assert(o[J.pelvis*3+2]>1.1,'hips over it');
 RD.traversePose(o,{x:0,y:0,g:0,dir:0,cx:0,cy:0,kind:'window',p:.45,top:.95,open:1.1,depth:.5,weapon:'RIFLE'});
 assert(o[J.head*3+2]<2.05,'his head under the window head');
});

test('Off: no crossing, the route goes round, nothing is surveyed or wrapped into the battle',()=>{
 TV.on=false;
 try{
  S.settings={mode:'battle',mapSize:240,environment:'winter'};const s=new S(1);
  assert.equal(s.traverseSurvey(),null);
  const u=s.units.find(m=>!m.zombie&&m.alive&&!m.vehicle);
  assert.equal(s.travSearch(u),null);
  for(let i=0;i<300;i++)s.step(1/30);
  assert(!s.units.some(m=>m._tv),'nobody crossing');assert(!s.objects.some(o=>o.trav),'nothing surveyed');
 }finally{TV.on=true;}
});

(async()=>{
 for(const [name,f] of tests){
  try{await f();n++;console.log('ok   '+name);}
  catch(e){console.log('FAIL '+name+'\n     '+(e&&e.stack||e).split('\n').slice(0,3).join('\n     '));process.exitCode=1;}
 }
 console.log(n+'/'+tests.length+' passed');
})();
