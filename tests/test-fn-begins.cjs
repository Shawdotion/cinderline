/* FIRST NIGHT's "How it begins" (mission-firstnight.js S.firstNightBeginsModel, 6.3.2): the player's starting condition.

   Shape, never golden numbers (the small town, seed 1):
   - QUIET is the night as it was: the settings carry nothing, and the night's digest (every man as bits, the town's log
     and its register's census, proof-fn.cjs's) is the same with QUIET asked for, with nothing asked for, and with the
     switch off; given FN_OLD=<an older tree>, the same as that tree's night too;
   - FROM THE EDGE brings about the chosen count in along the chosen side, spread along it and over the first minutes,
     none in a wall or a building; the far side is the side away from the call;
   - ALREADY AMONG THEM turns about the chosen share of the window's people, where they are (at home inside their
     dwelling's building, in the street), and some of those with them are bitten;
   - LATER IN THE NIGHT opens on the Nth call the police attend, and at the hour asked for.
   About two minutes. node tests/test-fn-begins.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const base=process.argv[2]==='--digest'?path.resolve(process.argv[3])+path.sep:GAME+path.sep;
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;

/* A night's digest (proof-fn.cjs's, shortened): every man every 150 steps as exact bits, then the town's log and census. */
function digest(settings,seed,secs){
 S.settings=settings;
 const s=new S(seed);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
 const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const mixS=v=>{const str=String(v);for(let i=0;i<str.length;i++)mixU(str.charCodeAt(i));mixU(0x7f);};
 const mixN=v=>{if(typeof v!=='number'){mixS(v);return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 const out=[];
 for(let i=0;i<secs*30&&!s.result;i++){
  s.step(1/30);
  if(i%150===149){
   for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixS(u.alive);mixS(u.posture);mixS(u.intent);}
   for(const z of s.infectedAll())if(z.alive){mixN(z.x);mixN(z.y);}
   out.push(Math.round(s.time)+':'+h.toString(16));
  }
 }
 const T=s.town,P=T&&T.reg&&T.reg.persons;let c=0x811c9dc5;
 if(P&&!Array.isArray(P)){const names=[...(S.townPersonColumns||[])].filter(k=>P[k]&&P[k].buffer).sort();
  for(const k of names){const B=new Uint8Array(P[k].buffer,P[k].byteOffset,P[k].byteLength);for(let j=0;j<B.length;j++){c^=B[j];c=Math.imul(c,16777619)>>>0;}}}
 out.push('log:'+(T&&S.townLogDigest?S.townLogDigest(T):'-'),'census:'+c.toString(16));
 return out.join(' ');
}
if(process.argv[2]==='--digest'){process.stdout.write(digest(S.firstNightSettings('small'),1,+process.argv[4]||45));return;}

const tests=[];const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const B=S.firstNightBeginsModel;
const night=(begins,seed,extra)=>{S.settings=S.firstNightSettings('small',null,{...(extra||{}),begins});const s=new S(seed||1);s.setAutoplay(true);return s;};
const run=(s,secs)=>{while(s.time<secs&&!s.result)s.step(1/30);return s;};

test('The switch is a living switch, on; QUIET puts nothing in the settings',()=>{
 assert(S.livingSwitches.includes('firstNightBeginsModel'));assert.equal(B.on,true);
 assert.deepEqual(S.firstNightSettings('small',null,{begins:{how:'quiet'}}),S.firstNightSettings('small'));
 assert.equal(S.firstNightBegins(S.firstNightSettings('small')),null);
 assert.deepEqual(S.firstNightLater(S.firstNightSettings('small',null,{begins:{how:'later',at:'01:00'}})),{at:25*3600,cap:B.later.cap});
 assert.equal(S.firstNightBegins(S.firstNightSettings('small',null,{begins:{how:'edge',count:9999}})).count,B.edge.count[1],'the count kept within its range');
});

test('QUIET: the same night as nothing asked for, as the switch off, and (FN_OLD) as the older tree',()=>{
 const secs=45;
 const a=digest(S.firstNightSettings('small'),1,secs);
 const b=digest(S.firstNightSettings('small',null,{begins:{how:'quiet'}}),1,secs);
 B.on=false;let c;try{c=digest(S.firstNightSettings('small',null,{begins:{how:'edge',side:'east',count:60}}),1,secs);}finally{B.on=true;}
 assert.equal(b,a,'QUIET asked for');assert.equal(c,a,'the switch off');
 if(process.env.FN_OLD){
  /* (6.3.3) With the models that came after the older trees and change a night off: Traverse, the officer on his way,
     the stuck walk, and one name (whose names are in the men's intents). Measured: on, the 45 s checkpoint differs. */
  const NEW=['traverseModel','enRouteModel','walkStuckModel','oneNameModel'].filter(k=>S[k]),was=NEW.map(k=>S[k].on);
  for(const k of NEW)S[k].on=false;
  let a0;try{a0=digest(S.firstNightSettings('small'),1,secs);}finally{NEW.forEach((k,i)=>{S[k].on=was[i];});}
  const old=execFileSync(process.execPath,[__filename,'--digest',process.env.FN_OLD,String(secs)],{encoding:'utf8',maxBuffer:1<<26});
  assert.equal(a0,old,'the older tree\'s night');report.quietVsOld='same';
 }
 report.quiet=a.slice(-60);
});

test('FROM THE EDGE: about the count, along the side, spread, over the first minutes, none in a wall or a house',()=>{
 const s=night({how:'edge',side:'east',count:60},1),F=s.outbreak._fn,G=F.edge;
 assert.equal(G.side,'east');
 assert(s.events.some(e=>/The night began with sixty of them coming in from the east/.test(e.body)),'the log says so');
 while((G.queue.length||s.time<5)&&s.time<420&&!s.result)s.step(1/30);
 const W=s.map.w,H=s.map.h,pts=G.points;
 assert.equal(G.entered+G.blocked+G.queue.length,60,'every one accounted for');
 assert(G.entered>=57,'about the count came in ('+G.entered+', '+G.blocked+' found no way in)');
 for(const p of pts){
  assert(p.x>=W-B.edge.inset-1,'in along the east edge ('+p.x+')');
  assert(!s.blocked(p.x,p.y,.4)&&!s.indoors(p),'not in a wall or a building ('+p.x+', '+p.y+')');
 }
 const ys=pts.map(p=>p.y).sort((a,b)=>a-b),q=k=>ys[Math.floor(k*(ys.length-1))];
 const quarters=[0,0,0,0];for(const y of ys)quarters[Math.min(3,Math.floor(y/H*4))]++;
 assert(quarters.every(n=>n>=60*.1),'in every quarter of the side ('+quarters+')');
 assert(q(.9)-q(.1)>H*.45,'spread along the side ('+q(.1)+' to '+q(.9)+' of '+H+')');
 const ts=pts.map(p=>p.t).sort((a,b)=>a-b);
 assert(ts[0]<10&&ts[Math.floor(ts.length*.5)]<120&&ts[ts.length-1]>30,'staggered over the first minutes ('+ts[0]+', '+ts[Math.floor(ts.length*.5)]+', '+ts[ts.length-1]+' s)');
 report.edge={entered:G.entered,blocked:G.blocked,first:ts[0],median:ts[Math.floor(ts.length*.5)],last:ts[ts.length-1],spread:[q(.1),q(.9)],quarters};
 /* The far side from the call. */
 const f=night({how:'edge',side:'far',count:20},1),c=f.firstNightCallPoint(),side=f.outbreak._fn.edge.side;
 const d={north:c.y,south:f.map.h-c.y,west:c.x,east:f.map.w-c.x};
 assert.equal(d[side],Math.max(...Object.values(d)),'the far side is the one furthest from the call ('+side+')');
});

test('ALREADY AMONG THEM: about the share turned, where they are, and some of those with them bitten',()=>{
 const s=night({how:'among',share:.12},1),F=s.outbreak._fn,A=F.among,T=s.town,P=T.reg.persons,ST=S.townStates;
 assert(A&&A.pool>=50,'the window\'s people ('+(A&&A.pool)+')');
 assert.equal(A.turned,Math.round(.12*A.pool),'the share turned');
 for(const j of A.pids)assert.equal(P.state[j],ST.infected,'pid '+j+' turned');
 run(s,2);
 const bind=T.plan.window.bind;let home=0,onMap=0;
 for(const j of A.pids){
  const z=s.unitById(P.unit[j]);if(!z)continue;onMap++;
  assert(z.zombie&&z.pid===j,'pid '+j+' is one of them on the map');
  const key=S.townPlaceOf(T,j);
  if(S.townPlaceKind(key)===S.townPlaceKinds.dwelling&&bind.dwellings[S.townPlaceId(key)]){
   const Bd=s.buildings[bind.dwellings[S.townPlaceId(key)].b];
   assert(Math.abs(z.x-Bd.x)<Bd.w/2+.5&&Math.abs(z.y-Bd.y)<Bd.d/2+.5,'pid '+j+' rises in his house');home++;
  }
 }
 assert(onMap>=A.turned*.9,'on the map where they were ('+onMap+' of '+A.turned+')');
 assert(A.bitten>=1,'some of those with them bitten ('+A.bitten+')');
 assert(s.events.some(e=>/already turned where they were/.test(e.body)),'the log says so');
 report.among={pool:A.pool,turned:A.turned,home,onMap,bitten:A.bitten,by:A.by};
});

test('LATER IN THE NIGHT: on the Nth call the police attend; at the hour asked for',()=>{
 const s=night({how:'later',calls:5},1),T=s.town,L=T.laterRun;
 assert(L&&L.attended>=5,'run on to the fifth attended call ('+(L&&L.attended)+')');
 const A=T.works.answered.filter(a=>a.attend);
 assert.equal(T.preroll.call.id,A[4].id,'the window is on the fifth');
 assert(s.dispatch.board.some(b=>(b.calls||[b.id]).includes('d'+A[4].id)),'it is on the board');
 /* The hour (an hour after the first call, so it is quick): the town's clock is there when the window opens. */
 const first=S.firstNightPreroll({seed:1,size:'small',map:{w:240,h:240},seedOpts:{arrivals:true}});
 const at=first.firstAttended.t+1800;
 const t2=S.firstNightPreroll({seed:1,size:'small',map:{w:240,h:240},seedOpts:{arrivals:true},later:{at,cap:B.later.cap}});
 assert(t2.clock.t>=at&&t2.clock.t<at+5,'the clock at the hour ('+t2.clock.t+' for '+at+')');
 assert(t2.preroll.call.t<=at&&t2.preroll.call.t>=first.firstAttended.t,'the window on the last call by then');
 report.later={attended:L.attended,at:L.at,hourCalls:t2.laterRun.attended};
});

(async()=>{
 let fail=0;
 for(const [name,f] of tests){const t0=Date.now();try{await f();console.log('ok   '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.stack||e).toString().split('\n').slice(0,3).join('\n     '));}}
 console.log(JSON.stringify(report));
 console.log(fail?fail+' failed':'all '+tests.length+' passed');
 process.exitCode=fail?1:0;
})();
