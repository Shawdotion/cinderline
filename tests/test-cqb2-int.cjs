/* Close Quarters 2, Stage 1 — the merge review's must-fix items (design/CQB2.md D3, §4.5, §5.11, §6.1). Shape, not golden
   numbers.
   - No clock decides a clear: in the shoot house, alone and in pairs, every "ROOM CLEAR" is SEE's predicate or the
     leader's own reading, never with an armed figure standing in the room; a room left held is never counted clear, is
     in SEE's building picture as held, and is cleared later by sight; the building is called clear only when every board
     is down or every room is.
   - The search goes on over every pocket (searchSpot {all}), never standing on one already searched.
   - The burst contract sees a lob that meets a wall: the rebound lands back on the thrower's side off the face; a man who
     knows will not throw it; one who does not, believing it goes through, does. A mate is judged where he stands unless
     he is on his way to his slot.
   Off is proven by the 11-battle proof (SWITCHES_OFF=@cqb2, harness/proofall.cjs). node tests/test-cqb2-int.cjs */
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
function knowing(A,stressS,fn){
 const a=P.cqbAvail,st=P.cqbStress;
 P.cqbAvail=function(){return A;};P.cqbStress=function(){return stressS;};
 try{return fn();}finally{P.cqbAvail=a;P.cqbStress=st;}
}

test('no clock calls a room: the lone man and a pair through the shoot house, called by sight or his reading, held rooms never counted',()=>{
 for(const [seed,men,practice] of [[6,1,'solo'],[11,2,'house']]){
  const s=drill(seed,men,practice);
  const calls=[],stalls=[],bad=[],held=[];
  S.cqbOn('*',function(e){
   if(e.kind==='cqb:stall'&&e.b&&e.b.why)stalls.push(e.b.why);
   if(e.kind==='cqb:room-clear'&&e.b&&e.b.on)calls.push(e.b);
  });
  const mark=s.markCleared;
  s.markCleared=function(team,b,r,on){
   const r0=mark.call(this,team,b,r,on);
   if(on){
    const boards=this.units.filter(u=>u.drillTarget&&u.drillTarget.kind==='threat'&&u.drillTarget.up&&u.x>r.x0&&u.x<r.x1&&u.y>r.y0&&u.y<r.y1);
    if(boards.length)bad.push('room '+r.id+' cleared with '+boards.length+' armed figure(s) standing');
   }
   return r0;
  };
  for(let i=0;i<240*30&&!s.drill.done;i++){
   s.step(1/30);
   const sec=Object.values(s.sectionAI||{}).find(x=>x.cqc),Q=sec&&sec.cqc;
   if(Q&&Q.held)for(const rid of Q.held.keys()){
    const b=s.buildings.find(x=>x.id===s.drill.house),r=b.rooms.find(x=>x.id===rid);
    assert.equal(s.roomCleared(sec.team,b,r),false,'a held room is never counted clear');
    if(!held.includes(rid)){held.push(rid);const T=s.cqbTeamFor(sec,s.sectionMembers(sec.key),b),H=s.coverHouse(T,b);
     assert.equal(H&&H.rooms[rid]&&H.rooms[rid].state,'held','SEE\'s building picture has the room held');}
   }
  }
  assert.deepEqual(bad,[],'seed '+seed);
  assert(!stalls.some(w=>/room called/.test(w)),'no backstop calls a room: '+stalls.join('; '));
  assert(calls.length>=2&&calls.every(c=>c.on==='sight'||c.on==='his reading'),'calls by sight or his reading: '+JSON.stringify(calls));
  assert(held.length>=1,'the corridor, past uncleared doorways, is held, not called');
  assert.equal(s.drill.endex,'House clear.','seed '+seed+': '+s.drill.endex);
  if(men===2)assert(calls.some(c=>c.held&&held.includes(c.r)),'the held corridor is cleared by sight once the rooms off it are taken');
  console.log('  seed',seed,'men',men,'calls',calls.map(c=>c.r+':'+c.on+(c.held?'(held)':'')+'@'+c.t).join(' '),'held',held.join(','),'end',s.drill.duration);
 }
});

test('searchSpot {all}: a spot for every pocket, the worst first, none within a metre of a place already searched from',()=>{
 const s=drill(11,1,'solo');
 const u=s.units.find(x=>x.drillMan);
 let got=null;
 for(let i=0;i<60*30&&!got;i++){
  s.step(1/30);
  const ms=s.coverage&&s.coverage.men.get(u.id);if(!ms||!ms.T)continue;
  for(const tp of ms.T.pics.values()){
   if(tp.pockets.length<2||!tp.inside)continue;
   const b=tp.G.b,r=tp.G.r,all=s.searchSpot(ms.T.key,b,r,{all:true});
   if(!Array.isArray(all)||all.length<2)continue;
   got={b,r,all,tp};break;
  }
 }
 assert(got,'a room with two pockets');
 const {b,r,all}=got;
 for(let i=1;i<all.length;i++)assert(all[i-1].pocket.danger>=all[i].pocket.danger,'ranked by danger');
 assert(all.every(q=>q.spot&&q.man),'each with a place and a man');
 const ex=s.searchSpot(ms0(s,u).T.key,b,r,{all:true,exclude:[all[0].spot]});
 assert(ex.every(q=>Math.hypot(q.spot.x-all[0].spot.x,q.spot.y-all[0].spot.y)>=1),'never within a metre of a place searched from');
 assert(ex.length>=all.length-1,'the next best is offered, not nothing');
});
function ms0(s,u){return s.coverage.men.get(u.id);}

test('the burst contract sees a lob meet a wall; a man who knows will not throw it; a mate is judged where he stands',()=>{
 const s=drill(5,2,'house');
 const b=s.buildings.find(x=>x.rooms&&x.rooms.length&&(x.doors||[]).some(d=>d.exterior));
 const d=b.doors.find(x=>x.exterior&&x.axis==='v');
 const inX=b.rooms.some(r=>Math.abs(r.x0-d.x)<.6&&d.rooms.includes(r.id))?1:-1;
 const from={x:d.x-inX*2.5,y:d.y+2.2},at={x:d.x+inX*.3,y:d.y-4.5};
 const [t,mate]=s.units.filter(u=>u.team===0&&u.alive&&!u.vehicle&&u.drillMan);
 for(const u of s.units)if(u.team===0&&u!==t&&u!==mate)u.x+=500;
 Object.assign(t,{x:from.x,y:from.y,slot:null,path:[],grenadeLoad:{FRAG:2},posture:'stand'});
 const cross=from.y+(at.y-from.y)*(d.x-from.x)/(at.x-from.x);
 Object.assign(mate,{x:d.x-inX*.6,y:cross-.2,slot:null,path:[],posture:'stand'});
 const L=S.deviceWallLanding(s,t,at,at,'FRAG');
 assert(L,'the lob meets the wall '+Math.abs(cross-d.y).toFixed(1)+' m from the door');
 const off=(L.x-d.x)*-inX;
 assert(off>.1&&off<1.3,'it comes back off the face on his side, 0.1-1.3 m: '+off.toFixed(2));
 const tr=knowing(1,0,()=>s.burstSafety(t,'FRAG',at,null));
 assert.equal(tr.ok,false,'a man who knows does not lob into the wall: '+JSON.stringify(tr));
 const un=knowing(0,0,()=>s.burstSafety(t,'FRAG',at,null));
 assert.equal(un.ok,true,'one who does not believes it goes through');
 /* A mate standing still 5 m short of his slot is judged where he stands, not at the slot; on his way there, at it. */
 const at2={x:b.x-35,y:b.y},m={x:b.x-31.8,y:b.y+1},slot={x:b.x-26.8,y:b.y+1};
 Object.assign(t,{x:b.x-47,y:b.y});Object.assign(mate,{x:m.x,y:m.y,slot:null,path:[],_vx:0,_vy:0,_speed:0});
 const r0=knowing(.5,0,()=>s.burstSafety(t,'FRAG',at2,null)).risk;
 mate.slot={x:slot.x,y:slot.y};
 const rStill=knowing(.5,0,()=>s.burstSafety(t,'FRAG',at2,null)).risk;
 Object.assign(mate,{path:[{x:slot.x,y:slot.y}],_vx:1.3,_speed:1.3});
 const rGoing=knowing(.5,0,()=>s.burstSafety(t,'FRAG',at2,null)).risk;
 assert(r0>0,'a mate 3 m from the burst is at risk: '+r0);
 assert(Math.abs(rStill-r0)<1e-12,'standing still short of his slot: judged where he stands ('+rStill+' vs '+r0+')');
 assert(rGoing<rStill,'on his way to his slot: judged there ('+rGoing+' < '+rStill+')');
});
console.log(n+' passed');
