/* Quick 7.47: shapes and directions. The quick fire plan (src/fire-pace.ts, S.firePaceModel; the setup's FIRE PLAN) times
   a man's aim by Fitts' law (the mark's angular width and the swing to it), counts the turn onto a mark as part of the
   aim, fires a pull as fire-modes.js chose it, brings the sights back by the same law, and drops the opening ripple; the
   classic plan is the battle as it was, to the bit.
   node tests/test-quick-747.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype,W=S.weaponProfiles,FP=S.firePaceModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* the Stronghold: infantry against soldiers in one house, no hostages */
function house(seed,plan){S.settings=S.strongholdSettings({assault:'infantry',holders:'soldiers',hostages:0,seed});if(plan)S.settings.firePlan=plan;
 const s=new S(seed);s.setAutoplay(true);return s;}
const run=(s,secs)=>{const end=s.time+secs;while(s.time<end&&!s.result)s.step(s.stepSeconds||1/30);return s;};
const digest=s=>{const dv=new DataView(new ArrayBuffer(8));let h=0x811c9dc5;const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)h=Math.imul(h^dv.getUint8(i),16777619)>>>0;};
 for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);mix(u.suppression);mix(u.morale);mix(u.hp);mix(u.cooldown);mix(u.aimReady);}
 mix(s.stats.shots);mix(s.stats.hits);return h.toString(16)+' shots '+s.stats.shots;};
/* a man, standing at the origin facing east, with a carbine, in a battle on the plan asked */
function man(plan){const s=house(1,plan);const u=s.units.find(v=>!v.vehicle&&!v.civilian&&v.weaponId==='m4a1')||s.units.find(v=>!v.vehicle&&!v.civilian);
 u.weaponId='m4a1';u.x=0;u.y=0;u.facing=0;u.angle=0;u._paceTurn=null;return{s,u,w:W.m4a1};}
const at=(x,y)=>({id:9999,x,y,posture:'stand'});

test('the classic plan is the battle as it was: the same with the quick plan\'s seams taken out',()=>{
 const a=digest(run(house(3,'classic'),40));
 const keep={aimSpan:P.aimSpan,aimTime:P.aimTime,pacePull:P.pacePull,pacePause:P.pacePause};
 for(const k in keep)delete P[k];
 let b;try{b=digest(run(house(3,'classic'),40));}finally{Object.assign(P,keep);}
 assert.equal(a,b);
});

test('aimed by the mark: quicker close, the weapon\'s own time at its reference, slower far',()=>{
 const {s,u,w}=man('quick');
 const t4=s.aimTime(u,at(4,0),w,4),dRef=FP.share*w.range,tRef=s.aimTime(u,at(dRef*Math.cos(FP.off),dRef*Math.sin(FP.off)),w,dRef),t400=s.aimTime(u,at(400,0),w,400);
 assert.ok(t4<.25,'4 m dead ahead '+t4.toFixed(3)+' s');
 assert.ok(Math.abs(tRef-w.aim)<1e-9,'at its reference '+tRef+' against '+w.aim);
 assert.ok(t400>w.aim,'400 m '+t400.toFixed(3)+' s');
 const c=man('classic');
 assert.equal(c.s.aimTime(c.u,at(4,0),c.w,4),c.w.aim);
});

test('the turn is part of the aim: swung onto, sooner than turned and then aimed',()=>{
 const {s,u,w}=man('quick');const tgt=at(0,4);
 const turn=(Math.PI/2-.2)/5.2;   // senses.js: the trunk to within the arc at a standing rifleman's rate
 u._paceTurn={id:tgt.id,t0:s.time-turn,A:Math.PI/2};
 const left=s.aimTime(u,tgt,w,4);
 assert.ok(turn+left<turn+w.aim,'swung onto '+(turn+left).toFixed(2)+' s against '+(turn+w.aim).toFixed(2));
 assert.ok(turn+left<.6,'within 0.6 s ('+(turn+left).toFixed(2)+')');
});

test('the rounds after: a pull as chosen, and the look back quicker close than far',()=>{
 const {s,u,w}=man('quick');
 u.fireBurst=2;u.aimPoint={x:4,y:0,t:s.time,id:9999};assert.equal(s.pacePull(u,w),2);
 const p4=s.pacePause(u,at(4,0),w,4,1),pRef=s.pacePause(u,at(FP.share*w.range,0),w,FP.share*w.range,1);
 assert.ok(p4<.3,'4 m '+p4.toFixed(3)+' s');
 assert.ok(Math.abs(pRef-w.pause)<1e-9,'at its reference '+pRef);
 /* fire at a place is laid fire: the classic pace, single rounds */
 const window={id:'area:ALPHA:4:0',x:4,y:0};u.aimPoint={x:4,y:0,t:s.time,id:window.id};
 assert.equal(s.pacePull(u,w),1);assert.equal(s.pacePause(u,window,w,4,1),w.pause);assert.equal(s.aimTime(u,window,w,4),w.aim);
 const c=man('classic');c.u.fireBurst=2;c.u.aimPoint={x:4,y:0,t:c.s.time,id:9999};
 assert.equal(c.s.pacePull(c.u,c.w),1);assert.equal(c.s.pacePause(c.u,at(4,0),c.w,4,1),c.w.pause);
});

test('no opening ripple on the quick plan; the classic plan keeps its own',()=>{
 const q=house(2,'quick'),c=house(2,'classic');
 const men=s=>s.units.filter(u=>!u.vehicle&&!u.civilian);
 assert.ok(men(q).every(u=>u.cooldown===0),'quick: every man free to fire');
 assert.ok(men(c).every(u=>Math.abs(u.cooldown-(2+u.id*.17))<1e-9),'classic: 2 s and 0.17 s a man');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok   '+n);}catch(e){failed++;console.log('FAIL '+n+'\n     '+(e&&e.message||e));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
