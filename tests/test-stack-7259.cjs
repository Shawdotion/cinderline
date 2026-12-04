/* The stack 7.259: men waiting their turn at a window wait in a stack along the wall beside it, each in a place of his own
   (traverse.ts stackPlace, wayToPlace, S.traverseModel.stack). Shape and direction:
   - A TEST BED no player sees: the Stronghold's cottage (seed 1) with its holders taken out and the match's end switched
     off, the assault section 3 m outside the wall it comes to, ordered a metre into the kitchen behind it. The doors are locked, so they
     go in at the windows, one man at a time in each.
   - shape: every man gets in; two men waiting their turn are closer than 0.6 m (where two bodies of the battle's 0.3 m
     radius touch) for under 2 pair-seconds; the places the stack gives are along the wall, a man's breadth apart
   - direction: the stack switched off, as before 7.259, the same section waits on one point in front of the window
     (several pair-seconds inside one another, two men within 0.3 m)
   node tests/test-stack-7259.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,TV=S.traverseModel;
let pass=0,fail=0;
const t=(name,fn)=>{try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
const resolve=S.prototype.resolveObjectives;
function run(on){
 TV.stack.on=on;S.prototype.resolveObjectives=function(){};
 try{
  const set=S.strongholdSettings({size:'cottage',assault:'infantry',assaultN:8,holders:'soldiers',holdersN:5,hostages:0,intel:'none'});
  set.stronghold.seed=1;S.settings=JSON.parse(JSON.stringify(set));
  const s=new S(1);s.setAutoplay(false);
  for(const u of s.units)if(u.team===1){u.alive=false;u.dead=true;u.hp=0;u.x=1;u.y=1;}
  const b=s.buildings[s.stronghold.b],men=s.units.filter(u=>u.team===0&&u.squad==='ASSAULT'&&u.alive);
  const c0y=men.reduce((a,u)=>a+u.y,0)/men.length,north=c0y<b.y,sg=north?-1:1,wallY=north?b.y-b.d/2:b.y+b.d/2;
  const room=b.rooms.find(r=>r.use==='kitchen'&&(north?r.y0:r.y1)===wallY),click={x:(room.x0+room.x1)/2,y:wallY-sg};
  men.forEach((u,i)=>{u.x=click.x+(i-(men.length-1)/2)*1.6;u.y=wallY+sg*(3+(i%2)*.8);u.path=[];});
  s.command(men.map(u=>u.id),'move',click);
  const inside=u=>Math.abs(u.x-b.x)<b.w/2&&Math.abs(u.y-b.y)<b.d/2;
  let close=0,least=Infinity,lastIn=null;const places=new Map(),dt=1/30;
  for(let i=0;i<45/dt&&lastIn==null;i++){
   s.step(dt);
   const W=men.filter(u=>u.alive&&u._tv&&!u._tv.go);
   for(const u of W)if(u._tv.stack)places.set(u.id+':'+u._tv.stack.x.toFixed(2),u._tv.stack);
   for(let a=0;a<W.length;a++)for(let c=a+1;c<W.length;c++){const d=Math.hypot(W[a].x-W[c].x,W[a].y-W[c].y);least=Math.min(least,d);if(d<.6)close+=dt;}
   if(men.every(inside))lastIn=i*dt;
  }
  return{close,least,lastIn,places:[...places.values()],wallY};
 }finally{TV.stack.on=true;S.prototype.resolveObjectives=resolve;}
}
const now=run(true),before=run(false);
console.log('stack on: in by',now.lastIn&&now.lastIn.toFixed(1),'s, waiting pairs inside one another',now.close.toFixed(1),'pair-s, closest',now.least.toFixed(2),'m');
console.log('stack off (before 7.259): in by',before.lastIn&&before.lastIn.toFixed(1),'s,',before.close.toFixed(1),'pair-s, closest',before.least.toFixed(2),'m');
t('every man of the section gets in at the windows',()=>assert.ok(now.lastIn!=null,'all in within 45 s'));
t('men waiting their turn stand clear of one another',()=>{assert.ok(now.close<2,'pair-seconds closer than 0.6 m: '+now.close.toFixed(2));assert.ok(now.least>.15,'closest '+now.least.toFixed(2));});
t('the stack\'s places are along the wall, a man\'s breadth apart',()=>{
 assert.ok(now.places.length>=2,'places given: '+now.places.length);
 for(const p of now.places)assert.ok(Math.abs(Math.abs(p.y-now.wallY)-(.15+TV.stack.face))<.2,'off the wall\'s face by its figure: '+p.y.toFixed(2));
 const xs=[...new Set(now.places.map(p=>Math.round(p.x*100)))].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)assert.ok(xs[i]-xs[i-1]>=TV.stack.gap*100-2,'apart along it: '+xs.map(x=>x/100).join(', '));
});
t('direction: without the stack they wait on one point, inside one another',()=>{assert.ok(before.close>now.close+3,'before '+before.close.toFixed(1)+' pair-s, now '+now.close.toFixed(1));assert.ok(before.least<.3,'closest before '+before.least.toFixed(2));});
console.log(pass+' passed, '+fail+' failed');
process.exitCode=fail?1:0;
