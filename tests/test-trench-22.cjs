/* Trench 2.2 — the ground, the lines and the fight for them.

   What these check is that a trench is a hole in the same ground the rounds and the eyes use —
   that a man on the fire step shows his head and a man on the floor shows nothing, that the
   traverse stops a man seeing along the trench, that the dugout is somewhere a shell does not
   reach — and that the fight is for ground: lengths of trench that change hands one at a time,
   attacks from both sides, and bombing along a trench bay by bay. Shape and direction, not golden
   numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,T=S.trenchModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function trench(seed=7,extra){
 S.settings={mode:'trench',environment:'winter',squads:4,fireSupport:'none',...extra};
 return new S(seed);
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
/* A bay of the given side's line, and a man put somewhere in it. */
function bayOf(s,team,line,k){return s.trench.lines[team][line][k];}
function place(u,p,posture){u.x=p.x;u.y=p.y;u.path=[];u.posture=posture;u.slot=null;}

test('A trench is a hole: the floor is below the ground and the fire step between',()=>{
 const s=trench();
 const b=bayOf(s,0,0,4);
 const floor=s.heightAt(b.floor[2].x,b.floor[2].y),step=s.heightAt(b.stepFront[2].x,b.stepFront[2].y);
 const outside=s.heightAt(b.centre.x,b.y-8);
 assert(floor<-1.6,'the floor of a fire bay is at '+floor.toFixed(2));
 assert(step<-.9&&step>floor+.5,'the fire step is at '+step.toFixed(2)+' over a floor at '+floor.toFixed(2));
 assert(Math.abs(outside)<1.2,'the ground in front of the trench is not ground level');
});

test('On the fire step a man shows his head; down on the floor he shows nothing',()=>{
 const s=trench();
 const b=bayOf(s,0,0,6);
 const blue=s.units.find(u=>u.team===0),red=s.units.find(u=>u.team===1);
 for(const u of s.units)if(u!==blue&&u!==red){u.alive=false;u.editorRemoved=true;}
 /* The observer in no man's land, forty metres out, standing. */
 place(red,{x:b.centre.x,y:b.y-40},'stand');
 place(blue,b.stepFront[2],'stand');
 assert(s.sight(red,blue),'a man standing on the fire step cannot be seen from no man\'s land');
 place(blue,b.stepFront[2],'crouch');
 assert(!s.sight(red,blue),'a man crouching on the fire step can be seen over the parapet');
 place(blue,b.floor[2],'stand');
 assert(!s.sight(red,blue),'a man standing on the floor of the trench can be seen');
 /* And he can see out when he is up, which is the whole point of the step. */
 place(blue,b.stepFront[2],'stand');
 assert(s.sight(blue,red),'a man on the fire step cannot see over his own parapet');
});

test('The traverse stops a man seeing or shooting along the trench',()=>{
 const s=trench();
 const a=bayOf(s,0,0,5),c=bayOf(s,0,0,7);
 const blue=s.units.find(u=>u.team===0),red=s.units.find(u=>u.team===1);
 for(const u of s.units)if(u!==blue&&u!==red){u.alive=false;u.editorRemoved=true;}
 place(blue,a.floor[3],'stand');place(red,c.floor[3],'stand');
 assert(!s.sight(blue,red),'two men two bays apart on the floor of a trench can see each other');
 const hz=(x,y)=>s.heightAt(x,y);
 const hit=s.ray({x:blue.x,y:blue.y,z:hz(blue.x,blue.y)+1.4},{x:red.x,y:red.y,z:hz(red.x,red.y)+1.2});
 assert(hit,'a round fired along the trench reached two bays down');
});

test('A shell that lands outside does not reach a man in the dugout the way it reaches a man in the open',()=>{
 const s=trench();
 const b=s.trench.bays.find(x=>x.team===0&&x.line===0&&x.dugout);
 const inside=s.units.find(u=>u.team===0),outside=s.units.filter(u=>u.team===0)[1];
 for(const u of s.units)if(u!==inside&&u!==outside){u.alive=false;u.editorRemoved=true;}
 const p=b.dugout.spots[0];
 /* A burst on the open ground behind the dugout, and a man lying in the open the same distance
    from it on the other side. */
 const burst={x:p.x+2.5,y:p.y+3.5};
 const q={x:burst.x+(burst.x-p.x),y:burst.y+(burst.y-p.y)};
 assert(!s.cutAt(burst.x,burst.y)&&!s.cutAt(q.x,q.y),'the test ground is not open ground');
 place(inside,p,'prone');place(outside,q,'prone');
 const hz=(x,y)=>s.heightAt(x,y),from={x:burst.x,y:burst.y,z:hz(burst.x,burst.y)+1};
 assert(s.ray(from,{x:p.x,y:p.y,z:hz(p.x,p.y)+1}),'nothing stands between a burst on the surface and a man in the dugout');
 assert(!s.ray(from,{x:q.x,y:q.y,z:hz(q.x,q.y)+1}),'the man in the open is somehow sheltered');
 let lostIn=0,lostOut=0;
 for(let k=0;k<3;k++){
  const a=inside.hp,b2=outside.hp;
  s.blast({x:burst.x,y:burst.y,z:hz(burst.x,burst.y)+.4,blastScale:1.2,owner:null,team:1,supportKind:'artillery'});
  for(let i=0;i<20;i++)s.step(1/30);
  lostIn+=a-(inside.alive?inside.hp:0);lostOut+=b2-(outside.alive?outside.hp:0);
  if(!outside.alive)break;
 }
 assert(lostIn<lostOut,'the man in the dugout was hurt as much ('+lostIn+') as the man in the open ('+lostOut+')');
});

test('Every length starts with its own side, and changes hands when one side is in it alone',()=>{
 const s=trench();
 const tr=s.trench;
 assert(tr.lengths.length>=40,'only '+tr.lengths.length+' lengths of trench');
 assert(tr.lengths.every(L=>L.owner===L.team),'a length started in the other side\'s hands');
 for(const team of [0,1])assert.equal(tr.lines[team].length,3,'side '+team+' does not have three lines');
 /* Put three of theirs in a length of our front line and take ours out of it — off the field,
    since men with standing orders to hold that length would walk straight back into it. */
 const L=tr.lengths.find(x=>x.team===0&&x.line===0&&x.bays.length===2);
 for(const u of s.units)if(u.team===0&&Math.abs(u.x-L.x)<40&&Math.abs(u.y-L.y)<10){u.alive=false;u.editorRemoved=true;}
 const reds=s.units.filter(u=>u.team===1).slice(0,3);
 reds.forEach((u,i)=>place(u,L.bays[0].floor[i],'crouch'));
 for(const u of s.units)if(u.team===1&&!reds.includes(u)){u.alive=false;u.editorRemoved=true;}
 for(const u of s.units)if(u.team===0){u.roe='hold';}
 for(const u of reds)u.roe='hold';
 for(let i=0;i<30*(T.take+3);i++){s.step(1/30);for(const u of reds){u.path=[];u.x=L.bays[0].floor[reds.indexOf(u)].x;u.y=L.bays[0].floor[reds.indexOf(u)].y;}}
 assert.equal(L.owner,1,'three men alone in a length for '+(T.take+3)+' s did not take it');
 assert.equal(tr.lengths.filter(x=>x.owner!==x.team).length,1,'taking one length changed the owner of others');
});

test('Both sides attack: barrages fall and men go over the top',()=>{
 /* A trench fight is chaotic seed by seed (The War 4.0, eight seeds: seven go over inside two minutes); the
    check is that it happens, over these seeds. Whether a side attacks at all is its own judgement of the odds by what
    its men have seen (mode-trench.js estimateNear), so a side may hold off in one seed: since the prone eye moved to
    the head (2026-11-17), side 1 holds off in seed 11 and attacks in seed 12. */
 let barrage=[false,false],over=[false,false],shelter=false;
 for(const seed of [11,12,13]){
 const s=trench(seed);
 s.setAutoplay(true);
 s.trench.nextAttack=[20,40];
 for(let i=0;i<30*140&&!s.result;i++){
  s.step(1/30);
  for(const t of [0,1])if(s.trench.barrage[t]&&s.time<s.trench.barrage[t].until)barrage[t]=true;
  for(const k in s.sectionAI){const q=s.sectionAI[k];if(q.status==='UNDER BOMBARDMENT')shelter=true;if(q.status==='CROSSING')over[q.team]=true;}
 }
 if(barrage[0]&&barrage[1]&&shelter&&(over[0]||over[1]))break;
 }
 assert(barrage[0]&&barrage[1],'a side never fired a barrage: '+barrage);
 assert(shelter,'nobody ever went to the dugouts under a barrage');
 assert(over[0]||over[1],'nobody ever went over the top');
});

test('Bombing along a trench goes a bay at a time, with grenades over the traverse',()=>{
 /* 6.3.2: the fight it was written for, with bodies (physique.js) off. With them, on seed 5 the party kills the three
    and is broken doing it (four down, one running), and nobody goes on round the traverse. */
 const BSM=S.bodySizeModel,bw=BSM&&BSM.on;if(BSM)BSM.on=false;
 try{
 const s=trench(5);
 /* A blue section in one bay of red's front line, red men in the bays beyond it. */
 const line=s.trench.lines[1][0];
 const key=s.squads.find(q=>q.team===0).key;
 const bombers=s.sectionMembers(key);
 for(const u of s.units)if(u.team===0&&u.squad!==key){u.alive=false;u.editorRemoved=true;}
 bombers.forEach((u,i)=>place(u,line[3].floor[i%line[3].floor.length],'crouch'));
 line[3].length.owner=0;line[3].length.control=1;
 const reds=s.units.filter(u=>u.team===1);
 reds.forEach((u,i)=>{if(i<3)place(u,line[5].floor[i],'crouch');else{u.alive=false;u.editorRemoved=true;}});
 const target=line[5].length;
 s.giveSectionTask(key,S._newTask('CLEAR',{x:target.x,y:target.y},{by:'player',lengthId:target.id,line:0,trenchTeam:1,dir:1,from:{x:line[3].centre.x,y:line[3].y}}));
 const before=s.stats.grenades||0;let reachedNext=false;
 for(let i=0;i<30*70;i++){
  s.step(1/30);
  if(s.sectionAI[key]?.clear&&s.sectionAI[key].clear.k>3)reachedNext=true;
 }
 assert((s.stats.grenades||0)>before,'the bombing party threw no grenades');
 assert(reachedNext,'the bombing party never got round the first traverse');
 }finally{if(BSM)BSM.on=bw;}
});

test('Our sections start with standing orders to hold their own stretch, and man its fire step',()=>{
 const s=trench(7);
 const ours=s.squads.filter(q=>q.team===0);
 for(const q of ours){
  const t=s.commandNet.squads[q.key]?.order?.task;
  assert(t&&t.type==='DEFEND'&&t.by==='player'&&t.trench&&t.positions.length,q.key+' has no standing order to hold its trench');
 }
 /* Fifteen seconds: before the first shells of the opening barrage, which arrive from about twenty seconds in and
    send a section under them to its dugout, as they should (Theatre 5.0's wounds moved that by a second or two on
    this seed, and the old twenty-five was on the edge of it). */
 run(s,15);
 const men=s.units.filter(u=>u.alive&&u.team===0);
 const onStep=men.filter(u=>{const t=s.commandNet.squads[u.squad].order.task;return t.positions.some(p=>dist(u,p)<1.6);}).length;
 assert(onStep>=men.length*.7,'only '+onStep+' of '+men.length+' are on their fire step after 15 s');
});

test('An order is read from the ground: along the trench from inside it, over the top from across',()=>{
 const s=trench(5);
 const key=s.squads.find(q=>q.team===0).key;
 const men=s.sectionMembers(key);
 const red=s.trench.lines[1][0];
 /* From our own front line, an assault on their front line opposite is over the top. */
 const target=red[6].length;
 const over=s.playerTask(key,'assault',{x:target.x,y:target.y});
 assert.equal(over.type,'ATTACK');assert(over.trench&&over.lengthId===target.id&&over.assemble,'not an attack over the top');
 /* From inside their trench, the next length along is bombed along the trench. */
 men.forEach((u,i)=>place(u,red[3].floor[i%red[3].floor.length],'crouch'));
 const along=s.playerTask(key,'assault',{x:red[6].length.x,y:red[6].length.y});
 assert.equal(along.type,'CLEAR');assert.equal(along.trenchTeam,1);assert.equal(along.dir,red[6].centre.x>red[3].centre.x?1:-1);
 /* ...and a hold in a length taken from them mans the step that faces back towards them. */
 const hold=s.playerTask(key,'hold',null);
 assert.equal(hold.type,'DEFEND');assert(hold.trench&&hold.positions.length);
 const faceY=hold.positions[0].y-red[3].y;
 assert(faceY<0,'the section holding their trench faces the wrong way (step at '+faceY.toFixed(1)+' m)');
 /* Anywhere else, the ordinary order. */
 const open=s.playerTask(key,'assault',{x:110,y:130});
 assert.equal(open.type,'ATTACK');assert(!open.trench);
});

test('A trench battle stays finite and ends with a reason',()=>{
 const s=trench(3);
 s.setAutoplay(true);
 run(s,240);
 for(const u of s.units)assert([u.x,u.y,u.hp].every(Number.isFinite),'a man has a non-finite state');
 const st=s.trenchStatus();
 assert(st&&st.lengths.length&&st.lines.length===2,'the status readout is incomplete');
 assert(s.stats.shots>0,'nobody fired');
});

test('Zombie Siege starts with no vehicles on either side',()=>{
 for(const armour of ['auto','full','carriers'])for(const seed of [1,2,554]){
  S.settings={mode:'survival',armour,transport:'full',survivors:6,mapSize:180,squads:3};
  const s=new S(seed);
  assert.equal(s.vehicles.length,0,armour+'/'+seed+': the survivors have '+s.vehicles.length+' vehicles');
  assert.equal(s.tank,null);
 }
});

console.log(n+' trench checks passed');
