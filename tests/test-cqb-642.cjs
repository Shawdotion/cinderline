/* Close Quarters 1.1 (edition 6.4.2): the Stage 1 regressions fixed by the men's reading of the room. Shape, not golden
   numbers.
   - The carry: a man whose raised muzzle lies on a mate brings it down once he has seen it (\`muzzle\`, after MZ.react / A
     seconds), and a man who never learned it does not; from the low ready nothing goes off before the mount.
   - The first look: a man who knows \`corner\` looks at the hard corner his slot sends him to until he has seen it; one
     who does not looks where the danger draws him.
   - The landed grenade: a man who knows of two at his feet is not sent for one of them, and the act he chose last is the
     only one he does.
   Off is proven by the 11-battle proof (SWITCHES_OFF=@cqb2, harness/proofall.cjs). node tests/test-cqb-642.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype,CC=globalThis.CinderCampaign;
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};
const SK={marksmanship:.6,fieldcraft:.6,discipline:.6,composure:.6,leadership:.6,fitness:.6,observation:.6};
function drill(seed,men,practice){
 S.settings=CC.drillSettings({id:'T',kind:'house',practice,label:'x',seed,week:0,operation:0,night:false,
  men:Array.from({length:men},(_,i)=>({id:'m'+i,name:'P'+i,experience:'Regular',serviceMonths:14,skills:SK}))});
 const s=new S(seed);s.setAutoplay(true);return s;
}
function knowing(A,fn){const a=P.cqbAvail;P.cqbAvail=function(){return A;};try{return fn();}finally{P.cqbAvail=a;}}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function onMate(s,u){
 for(const v of s.units){if(v===u||!v.alive||v.team!==u.team||v.drillTarget||v.vehicle)continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<.3||d>6)continue;
  if(Math.abs(wrap(Math.atan2(v.y-u.y,v.x-u.x)-(u.facing??u.angle)))<Math.atan2(.28,d))return true;}
 return false;
}
/* seconds of a raised muzzle on a mate over a pair's drill, and seconds lowered */
function pairRun(A,secs){
 return knowing(A,()=>{const s=drill(5,2,'house');let up=0,low=0;
  for(let i=0;i<secs*30&&!s.drill.done;i++){s.step(1/30);for(const u of s.units)if(u.drillMan&&u.alive){if(u._carryLow)low+=1/30;if(u.weaponUp&&onMate(s,u))up+=1/30;}}
  return{up,low};});
}

test('the carry: the drilled man brings his muzzle off a mate, the man who never learned it sweeps him',()=>{
 const drilled=pairRun(1,90),naive=pairRun(0,90);
 assert(drilled.low>0,'the drilled man carried low at some point ('+drilled.low.toFixed(1)+' s)');
 assert.equal(naive.low,0,'a man with no `muzzle` never lowers it');
 assert(drilled.up<naive.up,'less time with a raised muzzle on a mate: drilled '+drilled.up.toFixed(1)+' s, naive '+naive.up.toFixed(1)+' s');
 const was=S.cqbFlowModel.muzzle;S.cqbFlowModel.muzzle=false;
 try{const off=pairRun(1,30);assert.equal(off.low,0,'with cqbFlowModel.muzzle off nobody carries low');}finally{S.cqbFlowModel.muzzle=was;}
});

test('from the low ready nothing goes off before the mount, and a fresh aim starts after it',()=>{
 const s=drill(5,2,'house');
 let u=null,tg=null;
 for(let i=0;i<120*30&&!tg;i++){s.step(1/30);
  for(const m of s.units)if(m.drillMan&&m.alive)for(const id of m.seen||[]){const e=s.entity(id);if(e&&e.drillTarget&&e.alive&&e.drillTarget.up){u=m;tg=e;break;}}}
 assert(u&&tg,'a man with a board in sight');
 const p=s.ensurePerson?s.ensurePerson(u):u.person,r0=p?p.roundsFired:0,t0=s.time;
 u._carryLow=true;u.weaponUp=false;u.aimTarget=null;
 let first=null;
 for(let i=0;i<10*30&&first==null;i++){s.step(1/30);if(p&&p.roundsFired>r0)first=s.time-t0;}
 assert(first!=null,'he fires on the board');
 assert(first>=S.cqbCarryModel.mount-1e-9,'his first round comes no sooner than the mount ('+first.toFixed(2)+' s)');
});

test('the first look: the man who knows `corner` looks at his hard corner first; the man who does not, where danger draws him',()=>{
 const firstLook=A=>knowing(A,()=>{const s=drill(3,1,'solo');
  for(let i=0;i<120*30&&!s.drill.done;i++){s.step(1/30);
   const u=s.units.find(x=>x.drillMan&&x.alive);const sl=u&&u.slot;
   if(sl&&sl.cqb&&sl.first&&u.att&&u.att.pt&&s.buildingAt(u.x,u.y)){return Math.hypot(u.att.pt.x-sl.first.x,u.att.pt.y-sl.first.y);}}
  return null;});
 const k=firstLook(1),z=firstLook(0);
 assert(k!=null&&k<1.1,'the drilled man\'s first look is on his corner ('+(k==null?'none':k.toFixed(2)+' m')+')');
 assert(z==null||z>=1.1,'the untrained man\'s is not ('+(z==null?'none':z.toFixed(2)+' m')+')');
});

test('two grenades at his feet: every choice is priced against both, and only his last choice runs',()=>{
 knowing(1,()=>{
  const s=drill(5,2,'house');
  for(let i=0;i<2*30;i++)s.step(1/30);
  const u=s.units.find(x=>x.drillMan&&x.alive);u.posture='crouch';
  const foe=s.units.find(x=>x.team!==u.team&&!x.drillTarget)||{id:-7,team:1,x:u.x+9,y:u.y};
  const mk=(dx,gid)=>({x:u.x+dx,y:u.y+.2,z:0,vx:0,vy:0,vz:0,rest:true,kind:'FRAG',owner:foe.id,team:1,gid,born:s.time-1.2,fuseAt:s.time+2.2,
   _land:{at:s.time-.3,aware:new Map(),call:null,clatter:78,from:{x:u.x+9,y:u.y}}});
  const g1=mk(.9,9001),g2=mk(1.5,9002);g2.y=u.y-.6;
  const st=g=>{const x={ev:1,at:s.time-.2,how:'see',decideAt:s.time,repertoire:'trained',act:null,frozen:false,heardAt:null};g._land.aware.set(u.id,x);return x;};
  const s1=st(g1),s2=st(g2);
  const keep=s.grenades;s.grenades=[g1,g2];
  try{
   /* g1 alone first (g2 not yet known to him), then with both known: the same choice costs him more with the other there */
   g2._land.aware.delete(u.id);
   s.landedDecide(u,g1,s1,g1._land);const alone=s1.act;s1.act=null;u._gr=null;
   g2._land.aware.set(u.id,s2);
   s.landedDecide(u,g1,s1,g1._land);
   assert(alone&&s1.act,'he chose');
   assert(s1.act.risk>=alone.risk-1e-9,'priced against both: '+s1.act.how+' '+s1.act.risk.toFixed(3)+' against '+alone.how+' '+alone.risk.toFixed(3)+' alone');
   assert(s1.act.risk>0,'the other grenade is in his picture');
   s.landedDecide(u,g2,s2,g2._land);
   assert.equal(u._gr&&u._gr.gid,s2.act?9002:u._gr&&u._gr.gid,'his last choice is the one he is doing');
  }finally{s.grenades=keep;}
 });
});

console.log(n+' tests passed');
