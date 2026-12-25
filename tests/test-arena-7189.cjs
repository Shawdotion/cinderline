/* The arena 7.189 (arena.ts): shape and direction, not outcomes.
   - the three floors and every problem on every floor it is laid on: built of the battle's own structures, nobody set
     down inside one, everybody on the floor, the floor flat, and the two starts joined by ground a man can walk;
   - a grade moves a man's skills and leaves him his own spread;
   - a round runs to its end on its own (the aftermath and the break-off stand aside), and its record reads the battle:
     the first sight, a round's owner on the wound it made, first round less first sight never negative;
   - the maze is the seed's: the same seed the same maze, another seed another;
   - the launch asks the loop to repeat it.
   About a minute. node tests/test-arena-7189.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const round=(spec,seed)=>{S.settings=Object.assign({},S.arenaLaunch(spec),{aiProfile:'tactical'});const s=new S(seed);s.setAutoplay(true);return s;};
const run=(s,t)=>{while(s.time<t&&!s.result)s.step(1/30);return s;};
/* can a man walk from one start to the other: a flood over half-metre cells the battle calls free */
function joined(s){
 const L=s.arena.L,h=.5,n=Math.ceil(L/h),seen=new Uint8Array(n*n),[a,b]=s.arena.starts,q=[];
 const cell=(x,y)=>[Math.floor(x/h),Math.floor(y/h)],free=(i,j)=>i>=0&&j>=0&&i<n&&j<n&&!s.blocked((i+.5)*h,(j+.5)*h,.3);
 const at=(B)=>{for(let x=B[0];x<=B[2];x+=h)for(let y=B[1];y<=B[3];y+=h){const [i,j]=cell(x,y);if(free(i,j))return[i,j];}return null;};
 const s0=at(a),s1=at(b);if(!s0||!s1)return false;
 seen[s0[1]*n+s0[0]]=1;q.push(s0);
 while(q.length){const [i,j]=q.pop();if(i===s1[0]&&j===s1[1])return true;
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+di,y=j+dj;if(free(x,y)&&!seen[y*n+x]){seen[y*n+x]=1;q.push([x,y]);}}}
 return false;
}

test('The switch is on; three floors, 50, 100 and 250 m; every problem says what it asks and where it is laid',()=>{
 assert.equal(S.arenaModel.on,true);
 assert.deepEqual(Object.values(S.arenaFloors).map(f=>f.L),[50,100,250]);
 for(const p of Object.values(S.arenaProblems)){assert(p.asks&&p.asks.length>20,p.key+' asks');assert(p.sizes.length&&p.sizes.every(k=>S.arenaFloors[k]),p.key+' sizes');}
 assert(Object.keys(S.arenaProblems).length>=10);
});

test('Every problem on every floor: battle structures, nobody inside one, everybody on the floor, a flat floor, the starts joined',()=>{
 for(const p of Object.values(S.arenaProblems))for(const floor of p.sizes){
  const s=round({floor,problem:p.key,match:'3:3'},11),L=s.arena.L,tag=p.key+' on the '+floor;
  assert.equal(s.map.w,L,tag);assert.equal(s.arena.problem,p.key,tag);
  /* (Quarters 7.424) or a thing of the battle's own set down on the floor: a run of sandbags, a tree's stem */
  assert(s.objects.length>=4&&s.objects.every(o=>o.look||o.fixture==='sandbags'||o.fixture==='tree'),tag+': every structure is the arena\'s, with its look');
  assert.equal(s.units.length,6,tag);
  for(const u of s.units){assert(u.x>0&&u.y>0&&u.x<L&&u.y<L,tag+': on the floor');assert(!s.blocked(u.x,u.y,.3),tag+': '+u.id+' set down in a structure');}
  for(const [x,y] of [[L*.3,L*.7],[L*.5,L*.5],[L*.9,L*.1]])assert.equal(s.heightAt(x,y),0,tag+': flat');
  assert(joined(s),tag+': the two starts are joined');
  assert(s.scenery&&s.scenery.length>20,tag+': the hall round it');
 }
});

test('A grade moves a man\'s skills and leaves him his own spread',()=>{
 const s=round({floor:'cell',problem:'open',match:'3:3',tiers:['elite','untrained']},5);
 const mean=t=>{const P=s.units.filter(u=>u.team===t).map(u=>s.ensurePerson(u));return P.reduce((a,p)=>a+p.training,0)/P.length;};
 assert(mean(0)>mean(1)+.55,'elite '+mean(0).toFixed(2)+' against untrained '+mean(1).toFixed(2));
 const [a,b]=s.units.filter(u=>u.team===0).map(u=>s.ensurePerson(u));
 assert.notDeepEqual(a.skills,b.skills,'two elites are two men');
 assert.equal(a.experience,'Elite');
});

test('A round runs to its end on its own, and its record reads the battle',()=>{
 const s=run(round({floor:'cell',problem:'pillars',match:'2:2',tiers:['veteran','regular']},4),400);
 assert(s.result,'decided');assert.equal(s.aftermathApplies(),false,'no aftermath in the hall');
 assert(!/breaking off/.test(s.endReason),'not broken off: '+s.endReason);
 const R=s.arena.rec,men=Object.values(R.men);
 assert(R.first.sight&&/saw first/.test(s.endReason),'the first sight named');
 for(const m of men)assert(m.reactAt==null||m.reactAt>=m.sightAt,'his first round after his first sight is never before it: '+m.name);
 const f=R.first.sight,fm=f&&R.men[f.by];if(fm&&/held his fire/.test(s.endReason))assert.equal(fm.shots,0,'held his fire only if he never fired');
 /* every hit the record credits is a round's wound on the other side that remembers its owner (a blow is counted apart) */
 let credited=0,owned=0;for(const m of men)credited+=m.hits;
 for(const u of s.units)for(const w of u.wounds||[])if(!w.internal&&S.arenaWoundKind(w)==='round'&&w.by!=null&&R.men[w.by]&&R.men[w.by].team!==u.team)owned++;
 assert.equal(credited,owned,'hits credited are wounds owned');
 assert(men.some(m=>m.downAt!=null),'somebody went down');
});

test('The maze is the seed\'s: the same seed the same maze, another seed another',()=>{
 const walls=seed=>round({floor:'cell',problem:'maze',match:'1:1'},seed).objects.map(o=>[o.x,o.y,o.w,o.d].map(v=>v.toFixed(2)).join(',')).join(';');
 assert.equal(walls(21),walls(21));assert.notEqual(walls(21),walls(22));
});

test('The launch asks for itself again: an arena round, the exercise army both sides, the loop repeats it',()=>{
 const L=S.arenaLaunch({floor:'yard',problem:'village',match:'1:20'});
 assert.equal(L.scenario,'arena');assert.equal(L.loopSame,true);assert.equal(L.factionBlue,'baseline');assert.equal(L.factionRed,'baseline');
 assert(L.squads*7>=20,'enough men made for twenty');
 const s=round({floor:'hall',problem:'lanes',match:'1:20',tiers:['elite','recruit']},3);
 assert.equal(s.units.filter(u=>u.team===1).length,20);assert(s.squads.filter(q=>q.team===1).length>=3,'twenty split into squads');
});

/* the review's: a man's posture his own; a broken section kept in the round; the plans' windows and doors usable; the
   floor hard; a building held only by men in it */
test('Each man\'s posture is his own, and a side down to its last man is not sent home',()=>{
 const s=round({floor:'cell',problem:'pillars',match:'3:3'},2);
 assert(s.units.every(u=>u.stanceOrder==='auto'),'no posture pinned');
 /* two of red's three down: the company would call the section broken and send it to its wall */
 for(const u of s.units.filter(v=>v.team===1).slice(0,2))s.damage(u,999,0);
 run(s,s.time+12);
 const red=s.squads.find(q=>q.team===1),t=s.sectionAI&&s.sectionAI[red.key]&&s.sectionAI[red.key].task;
 assert(!s.result||s.units.some(u=>u.team===1&&S.arenaUp(u)),'red still has its man');
 assert(!t||t.type!=='WITHDRAW','the last man is not withdrawn: '+(t&&t.type+' '+t.reason));
});

test('The buildings\' windows are in their plans, every door can be walked through, and the floor is hard',()=>{
 for(const [floor,problem] of [['cell','house'],['cell','ring'],['hall','box'],['hall','village']]){
  const s=round({floor,problem,match:'2:2'},5),B=s.buildings.filter(b=>b.rooms&&b.rooms.length),u=s.units[0];
  assert(B.length&&B.every(b=>(b.windows||[]).length&&b.windows.every(w=>b.rooms.some(r=>r.id===w.room))),problem+': windows with their rooms');
  for(const b of B)for(const d of b.doors){
   const nx=d.axis==='v'?1:0,ny=d.axis==='h'?1:0,a={x:d.x-nx*1.6,y:d.y-ny*1.6},c={x:d.x+nx*1.6,y:d.y+ny*1.6};
   if(s.blocked(a.x,a.y,.3)||s.blocked(c.x,c.y,.3))continue;
   u.x=a.x;u.y=a.y;const p=s.pathTo(u,c);let L=0,q0=a;for(const q of p||[]){L+=Math.hypot(q.x-q0.x,q.y-q0.y);q0=q;}
   assert(p&&p.length&&L<6,problem+' on the '+floor+': the door at '+d.x+','+d.y+' is not walked through ('+L.toFixed(1)+' m)');
  }
  assert.equal(s.groundKindAt(s.map.w/2,s.map.h/2),'road',problem+': the floor is hard');
 }
});

test('At time a building is held only by men in it',()=>{
 const s=round({floor:'cell',problem:'box',match:'1:1'},3),b=s.units.find(u=>u.team===0);
 b.x=3;b.y=3;s.time=s.operationLimit;s.resolveObjectives(1/30);
 assert.equal(s.result,'DRAW','the holder outside the box does not hold it: '+s.endReason);
});

let failed=0;
for(const [name,f] of tests){const t0=Date.now();try{f();console.log('PASS',name,'('+(Date.now()-t0)+' ms)');}catch(e){failed++;console.log('FAIL',name,'\n ',e.message);}}
console.log(failed?failed+' failed':'all passed');process.exitCode=failed?1:0;
