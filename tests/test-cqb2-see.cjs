/* Close Quarters 2, Stage 1 — SEE's checks (room-grid.js, coverage.js; design/CQB2.md §10.4, Stage 1 part).

   Shape and direction, a seed or two, in the depot's shoot house (rooms of 8.5 × 8 m off a corridor, a hall, furniture a
   metre high), with the house's own figures taken out except where a check puts one in:
   - the kernel: the binned rows are the plain slab test's, cell for cell, and the kernel agrees with the battle's own
     losBlocked on every interior pair asked (and on a grown town's houses);
   - a still man's room cleans in daylight, and the pocket behind the furniture stays;
   - contamination spreads from an unheld door at about a hider's walking pace when he looks away, and a door watched
     from outside does not contaminate;
   - a pocket blocks "clear" until somebody sees behind it;
   - dominated and clear both fire in an empty convex room with a pair on their points (the A3 fix: no ghost);
   - a frightened, undrilled man's belief outruns his eye; a drilled man's follows it;
   - a still unarmed figure, read and covered, does not block "clear";
   - a dark room with no light: sight cleans little in seconds, a slow walk through it cleans by touch;
   - with everything on, the same battle twice is the same battle; `measure` alone changes no battle.
   The battles themselves are proven by harness/proofall.cjs (SWITCHES_OFF=@cqb2 against 6.3.4, all the same).
   node tests/test-cqb2-see.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
for(const [,f] of fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(base,f));}
const S=CinderSim.Simulation,P=S.prototype,C=globalThis.CinderCampaign,K=S.coverKernel,M=S.coverageModel;
let n=0;const tests=[];
const test=(name,fn)=>{if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,fn]);};
const TH=.9;
const DEF={...M};
/* SEE's core is proven on the drilled, calm man: FORCES' record off (cqbKnowModel off is the contract's drilled man, A = 1,
   the drilled weights), as the checks below assume. With FORCES' file in (the Stage 1 merge), a dressed "Regular" draws his
   own record, and his tolerance, belief and torch are his; that spread is FORCES' and the battery's to show. The
   determinism check runs with everything on. */
const KM=S.cqbKnowModel,KON=KM?KM.on:null;
function reset(){for(const k in DEF)if(typeof DEF[k]!=='object')M[k]=DEF[k];if(KM)KM.on=false;}

/* The shoot house, its section told nothing, its figures gone. */
function house(opt){
 opt=opt||{};
 const skills={marksmanship:.6,fieldcraft:.6,discipline:.6,composure:.6,leadership:.6,fitness:.6,observation:.6};
 const spec={id:'T',kind:'house',practice:'house',label:'The shoot house',seed:opt.seed||4242,week:0,operation:0,night:!!opt.night,
  men:Array.from({length:2},(_,i)=>({id:'m'+i,name:'Pte '+'AB'[i],experience:'Regular',serviceMonths:14,skills}))};
 S.settings=C.drillSettings(spec);
 const s=new S(spec.seed);s.setAutoplay(true);
 s.step(1/30);
 if(!opt.live){
  s.drillSection=function(){};
  for(const u of s.units)if(u.drillTarget){u.alive=false;u.editorRemoved=true;u.x=1;u.y=1;}
 }
 return s;
}
const bld=s=>s.buildings.find(b=>b.rooms&&b.rooms.length);
const room=(s,id)=>bld(s).rooms.find(r=>r.id===id);
const men=s=>s.units.filter(u=>u.drillMan);
/* Hold a man where he is put, facing where he is told: before each step, his place, his trunk and his head. */
function hold(u,x,y,a){u.x=x;u.y=y;u.path=[];u.goal=null;u.slot=null;u.facing=a;u._wish=a;u.head=a;u._hx=Math.cos(a);u._hy=Math.sin(a);u._lookAt=null;u._look=a;}
function run(s,secs,each){for(let i=0;i<Math.round(secs*30);i++){if(each)each();s.step(1/30);}}
function teamPic(s,u,r){const ms=s.coverage.men.get(u.id);if(!ms||!ms.T)return null;return ms.T.pics.get(K.keyOf(bld(s),r));}
function manPic(s,u,r){const ms=s.coverage.men.get(u.id);return ms?ms.pics.get(K.keyOf(bld(s),r)):null;}

test('the kernel: binned rows are the plain slab test\'s, and both agree with the battle\'s losBlocked',()=>{
 const s=house(),b=bld(s);
 let pairs=0,agree=0,cells=0,same=0;
 for(const r of s.planOf(b).rooms){
  const G=K.gridOf(s,b,r);
  const eyes=[];for(let k=0;k<5;k++){const x=r.x0+.8+(r.x1-r.x0-1.6)*((k*37%11)/10),y=r.y0+.8+(r.y1-r.y0-1.6)*((k*53%7)/6);if(!s.blocked(x,y,.25))eyes.push([x,y,(s.heightAt(x,y)||0)+1.65]);}
  const A=new Uint8Array(G.n),B=new Uint8Array(G.n);
  for(const [x,y,z] of eyes){
   K.computeRow(G,G.F,x,y,z,1,.45,A,true);K.computeRow(G,G.F,x,y,z,1,.45,B,false);
   for(let c=0;c<G.n;c++){if(!G.floor[c])continue;cells++;if(A[c]===B[c])same++;
    for(const [bit,h] of [[1,1],[2,.45]]){pairs++;const los=!s.losBlocked({x,y,z},{x:G.gx[c],y:G.gy[c],z:G.gz[c]+h},null,null);if(los===!!(B[c]&bit))agree++;}}
  }
 }
 assert(cells>1500,'cells asked '+cells);
 assert.equal(same,cells,'binned and plain rows differ on '+(cells-same)+' cells');
 assert.equal(agree,pairs,'the kernel disagrees with losBlocked on '+(pairs-agree)+' of '+pairs+' lines');
 console.log('   '+pairs+' lines, all agree; '+cells+' binned cells, all the plain test\'s');
});

test('a still man\'s room cleans in daylight, and the pocket behind the furniture stays',()=>{
 reset();
 const s=house(),[a,b2]=men(s),r=room(s,1);
 hold(b2,8,4,0);
 a.cqbt={team:'solo'};
 run(s,8,()=>{hold(a,24,6,Math.PI*.25);hold(b2,8,4,0);});
 const tp=teamPic(s,a,r),G=tp.G;
 let floor=0,clean=0;for(let c=0;c<G.n;c++){if(!G.floor[c])continue;floor++;if(tp.clean[c])clean++;}
 assert(clean/floor>.5,'most of the room he faces is clean: '+clean+'/'+floor);
 /* Behind the furniture at (27, 10), seen from (24, 6): the cells just beyond it. */
 const c=K.cellAt(G,27.9,11.1);
 assert(G.floor[c],'a floor cell behind the furniture');
 assert.equal(tp.clean[c],0,'the cell behind the furniture is not clean');
 assert(tp.pockets.length>0,'a pocket is kept');
 assert.equal(tp.clear,false,'and the room is not clear');
});

test('contamination creeps from an unheld side door at a hider\'s walk; a door held from the far side does not',()=>{
 reset();M.attention=false;
 const out=[];
 for(const held of [false,true]){
  const s=house(),[a,b2]=men(s),r=room(s,4),door={x:19,y:17};
  a.cqbt={team:'solo'};
  /* In the corridor, in by its west door, he looks east along it for 6 s (the side doors into rooms 0 and 2 in his eyes);
     then turns back to the west door. The door into room 2 is held, or not, by a man inside room 2 looking at it. */
  const at=[15.4,15],keep=()=>{if(held)hold(b2,19,19.3,-Math.PI/2);else hold(b2,8,4,0);};
  run(s,6,()=>{hold(a,at[0],at[1],0);keep();});
  const tp=teamPic(s,a,r),G=tp.G;
  const inner=K.cellAt(G,19.25,16.75);
  assert.equal(tp.clean[inner],1,'the cell inside the door is clean while he watches it');
  /* What was contaminated when he turned (the corridor beyond the partition) spreads too, and so does the other side
     door: the door's own share is east of it along the south wall, nearer it than anything else contaminated. */
  const S0=[];for(let c=0;c<G.n;c++)if(G.floor[c]&&!tp.clean[c])S0.push(c);
  const reach=[];
  for(let k=1;k<=3;k++){
   run(s,.5,()=>{hold(a,at[0],at[1],Math.PI);keep();});
   let far=0;
   for(let c=0;c<G.n;c++){if(!G.floor[c]||tp.clean[c]||S0.includes(c)||G.gy[c]<15.5||G.gx[c]<19.2)continue;
    const d=Math.hypot(G.gx[c]-door.x,G.gy[c]-door.y),dn=Math.hypot(G.gx[c]-18,G.gy[c]-13);let d0=Infinity;for(const q of S0)d0=Math.min(d0,Math.hypot(G.gx[c]-G.gx[q],G.gy[c]-G.gy[q]));
    if(d<d0&&d<dn&&G.gx[c]-door.x>far)far=G.gx[c]-door.x;}
   reach.push(far);
  }
  out.push(reach);
  if(!held){
   assert(reach[0]>0,'amber by the door half a second after he looks away');
   assert(reach[2]>reach[0],'and further a second later: '+reach.map(x=>x.toFixed(2)).join(', '));
   const speed=(reach[2]-reach[0])/1;
   assert(speed>.8&&speed<3.2,'it creeps at about a walk: '+speed.toFixed(2)+' m/s');
  }else assert(reach[2]<.01,'held from the far side, nothing creeps in from it: '+reach.map(x=>x.toFixed(2)).join(', '));
 }
 M.attention=true;
 console.log('   east of the door along the wall at 0.5, 1.0, 1.5 s: unheld '+out[0].map(x=>x.toFixed(2)).join(', ')+' m; held '+out[1].map(x=>x.toFixed(2)).join(', ')+' m');
});

test('dominated and clear fire in an empty convex room with a pair on their points; a pocket blocks clear until seen behind',()=>{
 reset();
 const s=house(),[a,b2]=men(s),r=room(s,3),bd=bld(s);
 /* Room 3 emptied of its furniture: convex and bare. */
 for(const o of s.objects)if(o.hp>0&&Math.abs(o.x-27)<.01&&Math.abs(o.y-21)<.01){o.hp=0;}
 s.rebuildSpatial();
 for(const u of [a,b2])u.cqbt={team:'pair'};
 /* Through the door at (26, 17) to opposite corners, weapons up, each on the far half. */
 const pa=[23.6,18.2],pb=[29.9,18.2];
 a.slot=S.cqbSlot({x:pa[0],y:pa[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:30,y:24},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,30-23.6),1.0)});
 b2.slot=S.cqbSlot({x:pb[0],y:pb[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:23,y:24},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,23-29.9),1.0)});
 a.x=pa[0];a.y=pa[1];b2.x=pb[0];b2.y=pb[1];
 let tp=null,dom=null,clr=null;
 for(let i=0;i<30*8;i++){s.step(1/30);tp=teamPic(s,a,r);if(tp&&tp.dominated&&dom==null)dom=s.time;if(tp&&tp.clear&&clr==null)clr=s.time;}
 assert(dom!=null,'dominated never fired: '+(tp&&tp.why));
 assert(clr!=null,'clear never fired: '+(tp&&tp.why));
 const ev=s.coverEvents(a).map(e=>e.kind);
 assert(ev.includes('dominated')&&ev.includes('room-clear'),'events: '+ev.join(','));
 console.log('   dominated at '+dom.toFixed(1)+' s, clear at '+clr.toFixed(1)+' s (both on their points from the start)');
 /* The same room with a box in the far corner from the start: the cells behind it are a pocket nobody has seen, and the
    room is not clear until one of them steps round to see behind it. */
 const s2=house(),[a2,c2]=men(s2);
 for(const o of s2.objects)if(o.hp>0&&Math.abs(o.x-27)<.01&&Math.abs(o.y-21)<.01)o.hp=0;
 s2.objects.push({id:99999,x:29.0,y:23.2,w:1.1,d:1.1,z:0,h:1.2,hp:100,material:'wood'});s2.rebuildSpatial();
 for(const u of [a2,c2])u.cqbt={team:'pair'};
 a2.slot=S.cqbSlot({x:pa[0],y:pa[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:30,y:24},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,30-23.6),1.0)});
 c2.slot=S.cqbSlot({x:pb[0],y:pb[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:23,y:24},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,23-29.9),1.0)});
 a2.x=pa[0];a2.y=pa[1];c2.x=pb[0];c2.y=pb[1];
 run(s2,6);
 tp=teamPic(s2,a2,r);
 const G=tp.G,c=K.cellAt(G,29.25,24.25);
 assert(G.floor[c]&&!tp.clean[c],'the corner behind the box is not clean');
 assert(tp.pockets.length>0,'it is a pocket');
 assert.equal(tp.clear,false,'not clear with the pocket: left '+(100*tp.leftShare).toFixed(1)+'% of the danger, pockets '+tp.pockets.map(p=>p.size+' cells '+p.danger.toFixed(2)+(p.contained?' held':' open')).join('; ')+
  ', danger at the corner '+tp.danger[c].toFixed(2)+', '+[...tp.danger].filter((x,i)=>G.floor[i]).length+' floor cells, mean '+([...tp.danger].reduce((a,b)=>a+b,0)/G.nFloor).toFixed(2));
 c2.slot=S.cqbSlot({x:30.4,y:23.9,posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:29.25,y:24.25},arc:1.0,sector:S.cqbSector(Math.PI*.85,1.2)});
 run(s2,6);
 /* He has seen behind it; 9 m from the man deciding, out of touch, so the team knows it when he calls it. */
 tp=teamPic(s2,a2,r);
 assert.equal(tp.clean[c],0,'his seeing is not the team\'s until it is known to the man deciding');
 s2.coverHeard(a2,c2,'CLEAR');
 run(s2,.3);
 tp=teamPic(s2,a2,r);
 assert.equal(tp.clean[c],1,'seen behind the box');
 assert.equal(tp.clear,true,'clear once the pocket is seen: '+tp.why);
});

test('a frightened undrilled man\'s belief outruns his eye; a drilled man\'s follows it',()=>{
 reset();
 const gaps=[];
 for(const fear of [false,true]){
  const s=house(),[a,b2]=men(s),r=room(s,1);
  a.cqbt={team:'solo'};hold(b2,8,4,0);
  if(fear){s.cqbAvail=function(u,t){return t==='deadspace'?.15:.5;};}
  run(s,1.5,()=>{if(fear)a.bpm=205;hold(b2,8,4,0);a.x=24;a.y=6;a.path=[];});
  const p=manPic(s,a,r);let gap=0,bel=0,cert=0;
  for(let c=0;c<p.n;c++){if(p.bel[c]>=TH)bel++;if(p.cert[c]>=TH)cert++;if(p.bel[c]>=TH&&p.cert[c]<TH)gap++;}
  gaps.push({gap,bel,cert});
 }
 assert.equal(gaps[0].gap,0,'a drilled man believes only what he saw');
 assert(gaps[1].gap>=3,'a frightened undrilled man believes cells his eye has not taken in: '+gaps[1].gap);
 assert(gaps[1].bel>gaps[1].cert*1.05,'he believes he has seen more of the room than his eye took in: '+gaps[1].bel+' vs '+gaps[1].cert);
 console.log('   believed-not-seen cells: drilled '+gaps[0].gap+', frightened undrilled '+gaps[1].gap);
});

test('a still unarmed figure, read and covered, does not block clear',()=>{
 reset();
 const s=house({live:true}),[a,b2]=men(s),r=room(s,3);
 s.drillSection=function(){};
 const figs=s.units.filter(u=>u.drillTarget);
 for(const f of figs)if(f.drillTarget.kind!=='noshoot'){f.alive=false;f.editorRemoved=true;f.x=1;f.y=1;}
 for(const o of s.objects)if(o.hp>0&&Math.abs(o.x-27)<.01&&Math.abs(o.y-21)<.01)o.hp=0;
 s.rebuildSpatial();
 let f=figs.find(u=>u.drillTarget.kind==='noshoot');
 assert(f,'the house has an unarmed figure');
 f.x=27;f.y=23.5;f.drillTarget.room=3;if(!f.drillTarget.up)s.raiseTarget(f);
 for(const u of [a,b2])u.cqbt={team:'pair'};
 const pa=[23.6,18.2],pb=[29.9,18.2];
 a.slot=S.cqbSlot({x:pa[0],y:pa[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:f.x,y:f.y},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,30-23.6),1.0)});
 b2.slot=S.cqbSlot({x:pb[0],y:pb[1],posture:'fire',cqcPosture:'stand',pace:'cqb',ready:true,face:{x:23,y:24},arc:1.0,sector:S.cqbSector(Math.atan2(24-18.2,23-29.9),1.0)});
 a.x=pa[0];a.y=pa[1];b2.x=pb[0];b2.y=pb[1];
 let tp=null,clr=null;
 for(let i=0;i<30*12;i++){s.step(1/30);tp=teamPic(s,a,r);if(tp&&tp.clear&&clr==null)clr=s.time;}
 assert(tp.figs.has(f.id),'the team has seen him');
 assert(clr!=null,'clear with the unarmed figure covered: '+(tp&&tp.why));
 assert(!f.hits||!f.drillTarget.hits.length,'nobody shot him');
});

test('a dark room with no light: sight cleans little in seconds; a slow walk through it cleans by touch',()=>{
 reset();
 const s=house({night:true}),[a,b2]=men(s),r=room(s,1);
 assert(s.isDark(),'night');
 a.cqbt={team:'solo'};
 run(s,3,()=>{hold(a,24,6,0);hold(b2,8,4,0);});
 let tp=teamPic(s,a,r);const G=tp.G,far=K.cellAt(G,29.6,6.2);
 assert(G.floor[far],'a floor cell in the far corner');
 assert(tp.known[far]<TH,'the far corner is not seen in the dark in 3 s');
 /* He walks slowly along the north wall to the corner (0.5 m/s). */
 for(let i=0;i<30*12;i++){const x=Math.min(29,24+i/30*.5);a._speed=.5;hold(a,x,6.2,0);a._speed=.5;s.step(1/30);}
 tp=teamPic(s,a,r);
 assert(tp.known[far]>=TH,'known once he has been beside it');
});

test('determinism with everything on, and measure alone is an exact instrument',()=>{
 reset();if(KM)KM.on=KON;
 const dig=s=>s.units.map(u=>[u.id,u.x.toFixed(6),u.y.toFixed(6),u.alive?1:0,(u.facing??0).toFixed(6),u.hp]).join(';')+'|'+s.stats.shots;
 const go=(cfg)=>{Object.assign(M,cfg);if(KM)KM.on=KON;const s=house({live:true,seed:5150});run(s,25);const d=dig(s);reset();return{d,s};};
 const A=go({}),B=go({});
 assert.equal(A.d,B.d,'two runs with everything on are not the same battle');
 assert(A.s.coverage&&A.s.coverage.ticks>50,'coverage ran');
 const off=go({on:false}),meas=go({measure:true,attention:false,drive:false});
 assert.equal(meas.d,off.d,'measure alone changed the battle');
 assert(meas.s.coverage&&meas.s.coverage.ticks>50&&meas.s.cqbMeasureSnapshot().length>=0,'and measured it');
 assert.notEqual(A.d,off.d,'attention moves eyes: the battle with it on is another battle');
});

(async()=>{
 const t0=Date.now();
 for(const [name,fn] of tests){const t=Date.now();try{fn();n++;console.log('PASS '+name+' ('+((Date.now()-t)/1000).toFixed(1)+' s)');}catch(e){console.log('FAIL '+name);console.log(e&&e.stack||e);process.exitCode=1;}}
 console.log(n+'/'+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
})();
