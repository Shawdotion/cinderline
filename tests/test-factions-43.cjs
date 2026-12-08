/* Factions 4.3: five armies, armour that stops rounds, drones, and the fixes that came with them — the special
   operations freeze, the command post's lost hunt, calmer deaths, birds where birds sit. Shape and direction, not
   golden numbers, and every check is set up small enough to be quick. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,{dist,clamp}=CinderSim,RD=CinderRagdoll,J=RD.J;
const C=globalThis.CinderCampaign,W=globalThis.CinderWar;
let n=0;function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;f();console.log('PASS '+name);n++;}
const run=(s,seconds,dt=1/30)=>{for(let i=0;i<seconds/dt&&!s.result;i++)s.step(dt);};
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:3,
  scenario:'none',compactLayout:'',mapSize:140,armour:'none',fireSupport:'none',district:'classic',...extra};
 return new S(seed);
}

test('The command post hunts their command post again; the hunters are ordered by orderHunt',()=>{
 S.settings={mode:'hq',mapSize:200,squads:3,fireSupport:'none',armour:'none'};
 const s=new S(14);run(s,4);
 assert.equal(typeof s.orderHunt,'function','the hunters have no order');
 const t=s.huntTarget(0);
 assert(t===null||Number.isFinite(t.x)&&Number.isFinite(t.err),'huntTarget is not the command post\'s: '+JSON.stringify(t));
 assert(!(t&&'ok' in t),'huntTarget is still the hunters\' order');
});

/* A recovery by air, a grenade among the team while they carry him, an enemy in plain view the whole time. */
function recovery(phase,slot,seed,method){
 /* 3132, not 3131 (The Wing 4.8): the fight round the carry is the battle's own, and on 3131 a machine gun the
    rest of the field brought into line now kills the casualty on the carry — the grenade under test is beside
    the point there. Over six seeds the carry comes home as often as it did. */
 const s=field(seed||3132);run(s,2);
 const edge=s.extractionEdge();
 const man=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie)[0];
 man.x=clamp(edge.x+(s.map.w/2-edge.x)*.7,6,s.map.w-6);man.y=s.map.h*.5;
 s.addWound(man,'legs',.5,'fragment',null);man.incapacitated=true;man.alive=false;man.vitals.blood=.8;man.vitals.bleed=.0002;
 const task=s.beginExtraction(man,s.extractionDetachments()[0],method||'air');man.starred=true;
 let victim=null,movedAfter=0,pos=null,cas=null,carried=0;
 for(let i=0;i<500*30&&(task.open||task.aircraft&&task.aircraft.state!=='GONE');i++){
  s.step(1/30);
  if(!victim&&task.state===phase&&s.time-task.raisedAt>(phase==='MOVING'?20:1)){
   const ops=task.team.map(id=>s.entity(id)).filter(u=>u.alive&&!u.mounted);
   victim=ops[Math.min(slot,ops.length-1)];
   const enemy=s.units.find(u=>u.team===1&&u.alive);
   s.blast({x:victim.x+2.6,y:victim.y+.3,z:.12,owner:enemy.id,team:1,grenade:true,kind:'grenade',blastScale:.45,fragments:40});
   if(!victim.incapacitated&&!victim.dead){victim.incapacitated=true;victim.alive=false;s.addWound(victim,'legs',.35,'fragment',null);}
   Object.assign(enemy,{x:victim.x+25,y:victim.y,path:[],manual:true,static:true,hp:1e6});
   pos=s.entity(task.medicId);pos=pos&&{x:pos.x,y:pos.y,id:pos.id};cas={x:man.x,y:man.y};
  }
  if(cas&&dist(man,cas)>carried)carried=dist(man,cas);
  if(pos&&s.time-(task.raisedAt)>0){const b=s.entity(pos.id);if(b&&dist(b,pos)>movedAfter)movedAfter=dist(b,pos);}
 }
 return{s,task,victim,movedAfter,carried};
}
test('A grenade on the recovery team does not stop the carry, and the man it put down comes out with the casualty',()=>{
 /* 6.3.2: the scene it was written for, with bodies (physique.js) off. With them every man's boxes and eyes are his own
    and the fight round the carry is another one: on 3132 all four of the team are down before the grenade goes in.
    6.3.3: and with Traverse (traverse.js) off, for the same reason: with it the team goes through a window on the way in
    and is bunched at the grenade, three of the four go down to it and the fourth, dragging, is shot later. */
 const BSM=CinderSim.Simulation.bodySizeModel,bw=BSM&&BSM.on;if(BSM)BSM.on=false;
 const TVM=CinderSim.Simulation.traverseModel,tw=TVM&&TVM.on;if(TVM)TVM.on=false;
 /* One rotor 7.108: what is under test is the carry under a grenade; with the aircraft of parts the enemy in plain view
    hits it on its way in from a kilometre out, it lands on the nearest flat ground 79 m off, the team gets out under fire
    and loses half its number before it reaches him, and there is no carry (a real outcome of a hot landing site, not
    this check's). Until 7.194 the check switched the mission's own aircraft back on (S.oneRotorModel off); that aircraft
    is gone, and the team goes in on foot, the carry and the grenade the same. */
 const M='foot';
 try{
 const {s,task,victim,movedAfter,carried}=recovery('CARRYING',1,undefined,M);
 assert(victim,'no grenade went in');
 assert(!task.open,'the task never ended: '+task.state);
 assert(['RECOVERED','BROUGHT HOME'].includes(task.result),'the casualty was not brought out: '+task.result);
 /* The carry goes on: the casualty moves on after the grenade. Which of the team carries him on is the battle's own
    business: the bearer himself may be the man the grenade kills (Footing 6.0.1 moved this seed's men a little, and
    he is; another man picked the casualty up and he was lifted out 12.8 m on). */
 assert(carried>5,'the carry stopped at the grenade: the casualty moved '+carried.toFixed(1)+' m after it (the bearer '+movedAfter.toFixed(1)+' m)');
 /* Nobody is left while there is a man to carry him. With the body and the footing (Weight 6.1) the grenade on this
    seed leaves him alive, the aircraft is engaged from seven positions, and the other two of the four go down as
    well: the medic is with the casualty, nobody else is on his feet, and one of the two is lifted in. */
 const free=task.team.map(id=>s.entity(id)).filter(u=>u&&u!==victim&&u.id!==task.medicId&&!u.incapacitated&&!u.dead);
 assert(victim.dead||victim.aboardHost||victim.extractedOff||victim.lifted||victim.bodyRecovered||!free.length,'the operator who was hit was left on the field with '+free.length+' of the team on their feet');
 assert(task.narrative.some(x=>/is down|has been killed/.test(x.line)),'nobody said one of their own was down');
 /* His bleeding stopped, or he died: over three seeds by majority (M5). Whether the medic gets a hand on him is the
    fight's own business: with Stage 2's pictures as views (K4) on, on 3132 he is still untreated when it ends, on 3134
    and 3135 he is treated. */
 const stopped=r=>{const q=r.task.ownDown&&r.task.ownDown[r.victim.id];return q&&(q.treated||r.victim.dead)?1:0;};
 let ok=stopped({task,victim});
 for(const sd of [3134,3135]){const r=recovery('CARRYING',1,sd,M);if(r.victim)ok+=stopped(r);}
 assert(ok>=2,'his bleeding was never stopped ('+ok+' of 3 seeds)');
 }finally{if(BSM)BSM.on=bw;if(TVM)TVM.on=tw;}
});

test('A man stopped just short of a door still gets in it',()=>{
 const s=field(3131);run(s,1);
 const u=s.newInfantry(0,'RIFLE','TEST',{x:40,y:40});u.manual=true;u.isOperator=true;
 const host={x:43,y:40,aircraftHost:true,state:'DOWN'};
 const door=s.boardingDoorFor?s.boardingDoorFor(host,u):{x:host.x,y:host.y};
 u.x=door.x-1.25;u.y=door.y;u.path=[];
 let inside=false;
 for(let i=0;i<20*30&&!inside;i++){inside=s.boardTeamMan(host,u,1/30,true);s.time+=1/30;}
 assert(inside,'a man 1.25 m from the door never got in ('+dist(u,door).toFixed(2)+' m away)');
});

test('An aircraft in for a pickup nobody has reached goes round when it is being shot at',()=>{
 const s=field(3131);run(s,1);
 const man=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie)[0];
 s.addWound(man,'legs',.5,'fragment',null);man.incapacitated=true;man.alive=false;
 const task=s.beginExtraction(man,s.extractionDetachments()[0],'air');
 const air=task.aircraft;
 /* (One rotor 7.108: the aircraft is an aircraft of parts, and the record reads it: it is the aircraft that is put down on
    the site, holed a moment ago) */
 const R=air.rotor!=null?s.rotorById(air.rotor):null;
 if(R){Object.assign(R,{state:'BOARDING',x:air.lz.x,y:air.lz.y,h:0,speed:0,shotAt:s.time,fm:null});Object.assign(air,{state:'DOWN',phase:'pickup',downSince:s.time-40,done:false});}
 else Object.assign(air,{state:'DOWN',phase:'pickup',x:air.lz.x,y:air.lz.y,z:1.6,downSince:s.time-40,lastHitAt:s.time,done:false});
 task.dismounting=true;
 /* (the team put down at the insertion, as it would have been: aboard what carries them since 7.108, they are not at its door) */
 for(const id of task.team){const u=s.entity(id);if(u&&u.mounted)s.letOff(u,air);}
 s.stepExtractionAircraft(task,1/30);
 assert.equal(air.state,'LIFTING','it sat in the hover under fire with nobody at its door');
 assert(air.comeBackAfter>s.time,'it will come straight back in');
});

/* ---- the body ------------------------------------------------------------------------------------- */
const build={h:1,w:1,lean:.01,stride:1,stance:1,feet:0,rate:1.6,seed:1,steady:1,quick:1,tone:1,tone2:1};
function body(mode,opts){
 const pose=new Float32Array(RD.JOINTS*3);
 RD.livingPose(pose,{x:0,y:0,g:0,facing:0,posture:'stand',moving:false,pace:'walk',phase:1,aiming:true,weapon:'RIFLE',build});
 return new RD.Ragdoll(pose,{mode,duration:mode==='folded'?1.5:.75,facing:0,fall:{x:1,y:0},carry:{x:0,y:0},seed:opts.seed||7,settle:'face',side:1,
  heightAt:()=>0,anchor:{x:0,y:0},boxes:[],alive:opts.alive||0,woundJoint:J.chest});
}
test('A man killed where he stands folds down; he does not go over stiff',()=>{
 let worst=0;
 for(let seed=1;seed<25;seed++){
  const rd=body('dropped',{seed});
  const h0=[rd.p[J.head*3],rd.p[J.head*3+1]];
  rd.step(.3);
  const z=rd.p[J.head*3+2],moved=Math.hypot(rd.p[J.head*3]-h0[0],rd.p[J.head*3+1]-h0[1]);
  /* In the first third of a second the head has dropped more than it has gone sideways. */
  worst=Math.max(worst,moved);
  assert(z<1.62,'the head did not drop');
 }
 assert(worst<.3,'a dropped man\'s head went '+worst.toFixed(2)+' m sideways in 0.3 s: toppling like a plank');
});
test('A body put somewhere by the simulation is put there, not flung',()=>{
 const rd=body('dropped',{seed:3});rd.step(3);
 const before=Float32Array.from(rd.p);
 rd.moveAnchor(rd.anchor.x+.6,rd.anchor.y);
 const after=Float32Array.from(rd.p);rd.step(1/60);
 let v=0;for(let j=0;j<RD.JOINTS;j++)v=Math.max(v,Math.hypot(rd.p[j*3]-after[j*3],rd.p[j*3+1]-after[j*3+1])*60);
 assert(v<1.5,'a body moved 0.6 m was flung at '+v.toFixed(1)+' m/s');
 assert(Math.abs(after[0]-before[0]-.6)<.01,'the body was not moved with the man');
});
test('A wounded man moving on the ground moves slowly, without twitches',()=>{
 let worst=0;
 for(let seed=1;seed<16;seed++){
  const rd=body('folded',{seed,alive:1});
  for(let k=0;k<720;k++){const b=Float32Array.from(rd.p);rd.step(1/120);if(rd.t<rd.duration*1.9)continue;
   for(let j=0;j<RD.JOINTS;j++)worst=Math.max(worst,Math.hypot(rd.p[j*3]-b[j*3],rd.p[j*3+1]-b[j*3+1],rd.p[j*3+2]-b[j*3+2])*120);}
 }
 assert(worst<4.5,'a wounded man on the ground moved a limb at '+worst.toFixed(1)+' m/s');
});

/* ---- the birds ------------------------------------------------------------------------------------- */
test('Birds sit where birds of their kind sit',()=>{
 const grounds=[{environment:'urban'},{environment:'barren',country:'TREE BELTS'},{environment:'urban',scenario:'landing',compactLayout:'beach',mode:'skirmish'}];
 for(const g of grounds){
  S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',squads:4,mapSize:200,armour:'none',fireSupport:'none',...g};
  const s=new S(23);
  const K=S.birdModel.kinds;
  for(const f of s.birds){
   const p=f.home,k=K[f.kind];
   if(p.kind==='ground'){
    assert(!s.buildingAt(p.x,p.y),'a flock feeding indoors');
    assert(!(s.waterDepth&&s.waterDepth(p.x,p.y)>.02)&&!(s.seaDepth&&s.seaDepth(p.x,p.y)>.02),'a flock feeding on water');
    assert(!s.blocked(p.x,p.y,.4),'a flock feeding inside something');
    if(k.open)for(const t of s.trees||[])assert(t.felled||Math.hypot(t.x-p.x,t.y-p.y)>=18,f.kind+' feeding under trees');
   }
   if(p.kind==='roof'&&p.object!=null){
    const o=s.objects[p.object];
    if(o.building!=null){const b=s.buildings.find(x=>x.id===o.building);assert(b&&(b.roofless||b.ruined),'birds on a wall under a roof');}
   }
   assert(k.perch.includes(p.kind),f.kind+' on a '+p.kind);
  }
 }
});

/* ---- the armies ---------------------------------------------------------------------------------- */
function battle(pair,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:4,mapSize:180,armour:'none',fireSupport:'none',factions:pair,...extra};
 return new S(9);
}
test('Each army is its own men, names, weapons and kit',()=>{
 const P=S.factionPools;
 const s=battle(['legion','federation']);
 const men=t=>s.units.filter(u=>u.team===t&&!u.zombie&&!u.vehicle);
 for(const u of men(0)){
  /* Colours 4.4: the Fifth's men are named as the Four Valleys name men (peoples.js). 7.21: one given name or two, from
     the valleys' roll of them, and a house. */
  const parts=s.ensurePerson(u).name.split(' '),last=parts.pop(),given=P.valleys.FIRST.rank||P.valleys.FIRST;
  assert(parts.length>=1&&parts.length<=2&&parts.every(g=>given.includes(g)||(P.valleys.FIRST.lead||[]).includes(g))&&P.valleys.LAST.includes(last),'a man of the Fifth called '+s.ensurePerson(u).name);
  assert.equal(u.faction,'legion');
 }
 for(const u of men(1)){const [first]=s.ensurePerson(u).name.split(' ');assert((P.slavic.FIRST.rank||P.slavic.FIRST).includes(first),'a Federation soldier called '+s.ensurePerson(u).name);}
 const rifles=t=>men(t).filter(u=>u.weapon==='RIFLE').map(u=>u.weaponId);
 assert(rifles(0).every(id=>id==='g3'),'legion riflemen with '+rifles(0).join(','));
 assert(rifles(1).every(id=>id==='ak74'),'federation riflemen with '+rifles(1).join(','));
 const share=(t,f)=>men(t).filter(f).length/men(t).length;
 assert(share(0,u=>u.nightSight)>.8,'the Legion without goggles');
 assert(share(1,u=>u.nightSight)<.6,'the Federation all with goggles');
 const m=battle(['militia','coalition']);
 const mm=m.units.filter(u=>u.team===0&&!u.zombie&&!u.vehicle);
 assert(mm.filter(u=>u.armour&&u.armour.plate).length/mm.length<.4,'the militia in plates');
 assert(m.units.filter(u=>u.team===1&&!u.zombie&&!u.vehicle).every(u=>u.armour&&u.armour.plate),'a Coalition man without plates');
 assert(new Set(mm.filter(u=>u.weapon==='RIFLE').map(u=>u.weaponId)).size>1,'every militiaman with the same rifle');
});
test('Plates stop the rifle rounds that find them; a .338 goes through; fragments stop where his armour is; off is off',()=>{
 const s=battle(['coalition','federation']);
 const man=()=>{const u=s.newInfantry(0,'RIFLE','ARM',{x:60,y:60});u.angle=0;u.facing=0;return u;};
 /* (Carriers 7.179) a round meets what is where it went in (body-armour.ts layerAt), not a share of hits on the dice: these
    come square into the front of his chest's box, each at a point spread evenly over it (the test's own stream), or at its
    middle (mid), where his plate is. A fixed point 1.3 m up missed the box on this ground (0.48 m) and was drawn. A fragment
    is one its burst counted: explosions.ts puts only those through a man's patches, and his armour meets no other. */
 let q=11;const rnd=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
 const shoot=(u,energy,kind,region,mid)=>{const before=u.wounds.length,b=s.bodyVolumes(u).find(v=>v.region===(region||'chest'));
  const p={kind:kind||'bullet',counted:true,energy,mass:.004,vx:-900,vy:0,vz:0,hitRegion:region||'chest',owner:null,
   x:b.x+b.w/2,y:b.y+(mid?0:(rnd()-.5)*b.d),z:b.z+(mid?.6:rnd())*b.h};
  s.applyProjectileHit(u,p);return{stopped:!!p.stoppedBy,through:!p.stoppedBy&&u.wounds.length>before,p};};
 let rifle=0,heavy=0,frag=0,soft=0,softRifle=0,N=300;
 for(let i=0;i<N;i++){
  const r=shoot(man(),1500);if(r.stopped)rifle++;if(r.p.stoppedBy==='soft')softRifle++;
  if(shoot(man(),6700).stopped)heavy++;
  const f=shoot(man(),300,'fragment');if(f.stopped)frag++;if(f.p.stoppedBy==='soft')soft++;
 }
 /* the plate's outline is some 37% of the front of his chest's box (Carriers 7.179; the rest is his stomach under its foot,
    his collarbones over its top, his armpits beside it), and a 5.56 that finds it is stopped */
 assert(rifle/N>.25&&rifle/N<.5,'plates stopped '+(rifle/N*100).toFixed(0)+'% of frontal chest hits by a 5.56');
 assert.equal(heavy,0,'a .338 was stopped by a plate rated below it');
 /* fragments stop wherever his armour is: on the plate, and in the soft armour round it, which a rifle round at rifle speed
    goes through */
 assert(soft>N*.05&&softRifle===0,(frag/N*100).toFixed(0)+'% of fragments to the chest stopped, '+soft+' of them by the soft armour; '+softRifle+' rifle rounds stopped by it');
 /* (Helmets 7.265) the shell stops what strikes it over its rim, not a share on the dice (cover .55 was): from in front, the
    upper part of his head over his brow, some two fifths of the box's front (38 to 41% over two streams), and not his face */
 let helmet=0;for(let i=0;i<N;i++)if(shoot(man(),300,'fragment','brain').stopped)helmet++;
 assert(helmet/N>.2&&helmet/N<.65,'helmets stopped '+(helmet/N*100).toFixed(0)+'% of fragments to the head');
 S.settings.bodyArmour='off';
 let off=0;for(let i=0;i<60;i++)if(shoot(man(),1500).stopped)off++;
 delete S.settings.bodyArmour;
 assert.equal(off,0,'armour switched off still stopped rounds');
 /* A stopped round goes no further, and the man it hit is winded, not wounded, most of the time. (At his plate's middle: shot
    again and again until one found it, a man killed by those that missed it could stop none, and the loop would not end.) */
 const u=man(),r=shoot(u,1200,'bullet','chest',true);
 assert(r.stopped&&r.p.energy<1&&r.p.life<=0,'a round stopped by a plate went on');
 assert(u.armourStops>=1&&u.suppression>.4,'a man hit on his plate did not know it');
});
test('Each army\'s commanders pull the same levers their own way',()=>{
 const s=battle(['coalition','legion']);
 const c=s.stanceOf(0),l=s.stanceOf(1);
 assert(l.attackRatio<c.attackRatio,'the Legion wants better odds than the Coalition before it attacks');
 assert(l.breakAt<c.breakAt&&l.push>c.push,'the Legion breaks as easily and presses as little as the Coalition');
 /* At even odds and two-thirds strength the Legion goes in; the Coalition does not. */
 s.ownStrength=()=>9;s.believedStrength=()=>10;
 for(const u of s.units)if(!u.zombie&&u.squad&&s.units.filter(v=>v.squad===u.squad).indexOf(u)%3===0){u.alive=false;u.dead=true;}
 assert.equal(s.commanderStance(1).key,'aggressive','the Legion did not close at even odds');
 assert.notEqual(s.commanderStance(0).key,'aggressive','the Coalition attacked at even odds');
 const b=battle(['baseline','baseline']);
 const plain=S.stances.balanced,bb=b.stanceOf(0);
 for(const k of ['attackRatio','push','fire','breakAt','supportUse'])assert.equal(bb[k],plain[k],'Baseline bends '+k);
});
test('Nobody surrenders to the Legion: their hands are not taken, and men facing them fight on',()=>{
 let refused=0,taken=0;
 const q=battle(['coalition','legion']);
 const leader=u=>q.commandNet?.squads?.[u.squad]?.leader===u.id||u.rank==='SGT'||u.rank==='LT'||u.rank==='CPL';
 for(const u of q.units.filter(x=>x.team===0&&!x.zombie&&!x.vehicle&&x.alive&&!leader(x))){
  q.takePrisoner(u,1,'surrendered');
  if(u.noQuarter)refused++;else taken++;
 }
 assert(refused+taken>=10,'too few men to ask');
 assert(refused/(refused+taken)>.6,'the Legion took '+taken+' of '+(refused+taken)+' surrenders');
 /* The same man, cornered by the Legion or by the Federation. */
 const s=battle(['coalition','legion']),f=battle(['coalition','federation']);
 const u=s.units.find(x=>x.team===0&&!x.zombie),uf=f.units.find(x=>x.team===0&&!x.zombie);
 assert(s.surrenderResolve(u,1)-f.surrenderResolve(uf,1)>.2,'facing the Legion makes no difference to a man deciding whether to give up');
 const c=battle(['coalition','federation']);
 const w=c.units.find(x=>x.team===1&&!x.zombie&&!x.vehicle&&x.alive);
 c.takePrisoner(w,0,'surrendered');
 assert(w.pw&&!w.noQuarter,'the Coalition refused a surrender');
});

test('A campaign is raised as an army and fights as it',()=>{
 const c=C.newCampaign({seed:77,strength:24,own:'legion',enemy:'militia'});
 assert.deepEqual(c.factions,['legion','militia']);
 const P=S.factionPools.valleys;
 assert(c.roster.every(m=>(P.FIRST.rank||P.FIRST).includes(m.name.split(' ')[0])||(P.FIRST.lead||[]).includes(m.name.split(' ')[0])),'a legion company with men called '+c.roster.slice(0,3).map(m=>m.name).join(', '));
 const st=C.operationSettings(c);
 assert.deepEqual(st.factions,['legion','militia']);
 assert(st.drones>=0,'no drones setting in the operation');
 const old=C.newCampaign({seed:78,strength:24});
 assert.deepEqual(old.factions,['coalition','federation'],'a company raised without a choice is not the Coalition against the Federation');
});
test('The War is two armies, called by their names',()=>{
 const war=W.newWar({seed:5,size:'small',scale:'light',factions:['federation','legion'],drones:2});
 assert.deepEqual(war.factions,['federation','legion']);
 assert.equal(W.TEAMS[0].name,'Zarechye');assert.equal(W.TEAMS[1].name,'Fifth');
 const e={id:'x',x:war.units[0].x,y:war.units[0].y,attacker:1,sides:[{units:[war.units.find(u=>u.team===0).id]},{units:[war.units.find(u=>u.team===1).id]}],place:'here',minutes:0};
 const st=W.battleSettings(war,e);
 assert.deepEqual(st.factions,['federation','legion']);assert.equal(st.drones,2);
 const back=W.deserialize(W.serialize(war));
 assert.deepEqual(back.factions,['federation','legion'],'the armies were lost in the save');
 W.newWar({seed:6,size:'small',scale:'light'});
 assert.equal(W.TEAMS[0].name,'Compact','a war without a choice is not the Compact against Zarechye');
});

/* ---- the drones ---------------------------------------------------------------------------------- */
function sky(level,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:4,mapSize:200,armour:'none',fireSupport:'none',
  drones:level,factions:['coalition','federation'],...extra};
 const s=new S(5);s.setAutoplay(true);return s;
}
test('Drones: none when off; when on they go up, find men, and the commander has what they find',()=>{
 const off=sky(0);run(off,80);
 assert.equal(off.drones.list.length,0,'drones up when they are off');
 const s=sky(2);
 let inPicture=false;
 for(let i=0;i<150*30&&!s.result;i++){s.step(1/30);if(i%90===0&&s.picture(0).some(r=>r.source==='drone'))inPicture=true;}
 const R=s.dronesReport();
 assert(R.stats[0].launched>0&&R.stats[1].launched>0,'nobody sent a drone up');
 assert(R.stats[0].spotted+R.stats[1].spotted>5,'the drones found nobody');
 assert(inPicture,'what the drones found never reached the company commander');
});
test('Drones: an FPV goes into a man in the open; a jammer near him takes many of them out of the air',()=>{
 const s=sky(2);run(s,1);
 /* Nothing jamming them: no trench jammers, and since Air Guard 4.5 no drone guns and no jammers on the vehicles
    either — the FPV is launched beside their parked lorries. */
 for(const u of s.units)if(u.team===1){u.jammer=false;u.droneGun=false;}
 for(const v of s.vehicles||[])if(v.team===1)v.droneEW=false;
 let hit=0,lost=0;const used=new Set();
 for(let k=0;k<12;k++){
  /* A fresh man each time: the one before may be down. */
  const target=s.units.find(u=>u.team===1&&u.alive&&!u.vehicle&&!used.has(u.id));used.add(target.id);
  Object.assign(target,{manual:true,path:[],posture:'stand',x:120,y:80});
  const d=s.launchDrone(0,'fpv');d.fiber=false;d.x=40;d.y=80;d.z=20;
  d.target={id:target.id,x:target.x,y:target.y};d.targetId=target.id;d.state='STRIKE';
  const jam=k>=6;target.jammer=jam;
  for(let i=0;i<20*30&&d.state!=='DOWN';i++){s.stepDrone(d,1/30);s.time+=1/30;}
  if(jam&&s.drones.stats[0].lost.jammed>lost)lost=s.drones.stats[0].lost.jammed;
  if(!jam&&s.drones.stats[0].strikes>hit)hit=s.drones.stats[0].strikes;
 }
 assert(hit>=5,'only '+hit+' of 6 FPVs reached the man with nothing jamming them');
 assert(lost>=2,'a jammer beside him lost only '+lost+' of 6');
});
test('Drones: rain keeps the small ones on the ground',()=>{
 const s=sky(3,{weather:'RAIN'});run(s,120);
 assert(s.dronesGrounded(),'rain did not ground them');
 assert(s.drones.list.every(d=>d.kind==='wing'),'a quadcopter flew in the rain');
});
test('Drones: a drone over the fall of shot makes it an observed mission',()=>{
 const s=sky(2,{fireSupport:'mortars'});run(s,2);
 const d=s.launchDrone(0,'isr');d.state='STATION';d.x=120;d.y=60;d.z=100;
 const res=s.callForFire(0,'mortar',{x:125,y:62},s.units.find(u=>u.team===0&&u.alive&&u.radio)||null,{force:true});
 assert.equal(res,null,'the mission was refused: '+res);
 const m=s.support[0].missions[s.support[0].missions.length-1];
 m.state='SHOT';m.impactAt=s.time;m.observed=null;
 s.drones.lastImpact=[{x:128,y:61,t:s.time},null];
 s.droneAdjust();
 assert(m.observed&&m.droneObserved,'a drone watching the fall of shot did not observe it');
});

/* ---- a prepared defence ---------------------------------------------------------------------------- */
function landing(seed,prep,scale,squads){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:squads||6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:prep||{},
  landingScale:scale||'company'};
 const s=new S(seed);s.setAutoplay(true);return s;
}
test('A prepared defence has its fire registered: called, it comes in seconds, along a line, with no ranging round',()=>{
 const s=landing(3);
 const list=s.registered[1];
 assert(list.length>=3,'the beach defence registered '+list.length+' targets');
 assert(list[0].fpf,'no final protective fire');
 assert(!s.registered[0].length,'the landing registered fire on a beach it has never fired on');
 const t=list[0];
 assert.equal(s.callRegistered(1,t),null,'the call was refused');
 const m=s.support[1].missions[s.support[1].missions.length-1];
 assert(m.registered&&m.sheaf,'not a registered mission');
 const called=s.time;
 for(let i=0;i<30*14&&m.state==='REQUESTED';i++)s.step(1/30);
 assert.equal(m.state,'EFFECT','no fire for effect');
 assert(s.time-called<11,'laid tubes took '+(s.time-called).toFixed(0)+' s to fire');
 const pts=[];for(let i=0;i<30*40&&pts.length<m.effectRounds;i++){s.step(1/30);for(const sh of s.incoming)if(sh.mission===m.id&&!pts.includes(sh))pts.push(sh);}
 const along=pts.map(p=>(p.x-t.x)*t.axis.x+(p.y-t.y)*t.axis.y);
 assert(Math.max(...along)-Math.min(...along)>40,'the rounds fell on a point, not along the line');
 assert(m.effectRounds>S.supportAssets.mortar.effect,'a final protective fire no heavier than any mission');
});
test('The ends of the beach are swept from the flanks; reconnaissance finds them and smoke blinds them',()=>{
 const blind=landing(3),seen=landing(3,{recon:true});
 const F=blind.beachFeatures;
 assert(F.flanks&&F.flanks.length===2,'no flanking emplacements');
 for(const f of F.flanks)assert(blind.units.some(u=>u.team===1&&u.alive&&u.weapon==='MG'&&Math.abs(u.x-f.x)<3&&Math.abs(u.y-f.y)<3),'an emplacement with no gun in it');
 for(const s of [blind,seen])for(let i=0;i<30*14;i++)s.step(1/30);
 /* screens as discs, or with smoke as a field (Seed 7.1) as the craft's sources burning in it */
 const screens=s=>(s.smokes||[]).filter(x=>x.screen).length+(typeof CinderSmoke!=='undefined'?CinderSmoke.emitters(s).filter(e=>e.kind==='landing').length:0);
 assert(screens(seen)>=2,'a reconnoitred landing did not screen the flanks');
 assert.equal(screens(blind),0,'smoke on emplacements nobody knew were there');
});

/* ---- landings in strength ---------------------------------------------------------------------------- */
test('A company landing is the beach it always was',()=>{
 const s=landing(5);
 assert.equal(s.map.h,160,'the company beach is '+s.map.h+' m long');
 assert.deepEqual(s.sectors.map(x=>x.name),['THE SEAWALL','THE DRAW','THE VILLAGE']);
 assert.equal(s.beachFeatures.boxes.length,3);assert.equal(s.beachFeatures.flanks.length,2);
 assert.equal(s.squads.filter(q=>q.team===0).length,6);
 assert.equal(s.squads.filter(q=>q.team===1).length,S.beachModel.garrison(6));
});
test('A battalion lands three companies side by side, each into its own sector against its own defence',()=>{
 const s=landing(5,{},'battalion',8);
 assert.equal(s.map.h,480,'a battalion beach '+s.map.h+' m long');
 assert.equal(s.sectors.filter(x=>/^THE DRAW/.test(x.name)).length,3,'not three draws');
 assert.equal(s.beachFeatures.boxes.length,9,'not three pillboxes to a sector');
 assert.equal(s.beachFeatures.flanks.length,6,'not a flanking emplacement at every end and boundary');
 const blue=s.squads.filter(q=>q.team===0),red=s.squads.filter(q=>q.team===1);
 assert.equal(blue.length,24,'not three companies of eight sections');
 /* A thin line — three sections to a stretch — and the rest of the garrison held back as a reserve. */
 assert.equal(red.length,3*S.beachModel.lineOf(8),'the line not three sections to a stretch');
 assert(s.units.filter(u=>u.team===0&&!u.vehicle).length>=140,'fewer than 140 men landing');
 /* Every sector has its craft, and its defence. */
 for(let k=0;k<3;k++){
  const y0=k*160,y1=y0+160;
  assert(s.landing.craft.filter(c=>c.y>=y0&&c.y<y1).length>=6,'sector '+k+' has '+s.landing.craft.filter(c=>c.y>=y0&&c.y<y1).length+' craft');
  assert(s.landing.posts.filter(p=>p.y>=y0&&p.y<y1).length>=3,'sector '+k+' is not defended');
 }
 for(const f of s.beachFeatures.flanks)assert(s.units.some(u=>u.team===1&&u.alive&&u.weapon==='MG'&&Math.abs(u.x-f.x)<3&&Math.abs(u.y-f.y)<3),'an emplacement with no gun in it at y '+f.y);
 /* More of everything behind them: three mortar sections' missions and targets, a final protective fire for each company's front. */
 assert.equal(s.support[0].available.mortar,3*S.supportAssets.mortar.missions,'the landing mortars not scaled');
 assert(s.registered[1].length>=9,'the defence registered '+s.registered[1].length+' targets');
 assert(s.registered[1].filter(t=>t.fpf).length===3,'not a final protective fire to each sector');
 /* The waves go into every sector, and men get ashore along the whole beach. */
 run(s,75);
 const ashore=s.units.filter(u=>u.team===0&&u.landedAt!=null);
 for(let k=0;k<3;k++)assert(ashore.some(u=>u.y>=k*160&&u.y<(k+1)*160),'nobody landed in sector '+k);
});
test('A longer beach is won with a way off it and the whole of the sea wall',()=>{
 const s=landing(5,{},'two',4);
 const own=(re,k)=>{const x=s.sectors.find(z=>re.test(z.name)&&z.beachSector===k);x.owner=0;x.control=1;x.contested=false;};
 const hold=()=>{for(const p of s.sectors)p.contested=false;s.landing.heldSince=null;
  /* resolveObjectives recounts ownership from who is there; keep everybody away so it stands as set. */
  for(const u of s.units)if(u.team===1&&u.alive){u.x=230;u.y=5;}
  s.resolveObjectives(0);return s.landing.heldSince;};
 for(const p of s.sectors){p.owner=1;p.control=-1;}
 own(/^THE DRAW/,0);own(/^THE VILLAGE/,0);own(/^THE SEAWALL/,0);
 assert.equal(hold(),null,'one company through its draw, with the other still in front of the wall, counted as the landing');
 own(/^THE SEAWALL/,1);
 assert.notEqual(hold(),null,'a draw and the whole sea wall did not count');
});

/* ---- the sand, the ships ------------------------------------------------------------------------------- */
const ashore=(s,u,at)=>{const c=s.landing.craft.find(c=>c.men.includes(u.id));if(c){c.men=c.men.filter(i=>i!==u.id);s.leaveCraft(u,c);}
 u.x=at.x;u.y=at.y;u.landedAt=s.time;u.path=[];return u;};
test('Pinned on the sand a man goes flat, then rushes for the wall; the wounded are dragged forward, not into the sea',()=>{
 const s=landing(5),B=S.beachModel;
 const u=ashore(s,s.units.find(v=>v.team===0&&v.weapon==='RIFLE'),{x:58,y:79});
 u.suppression=.95;
 assert.equal(s.reflex(u),true,'the sand did not take him');
 assert.equal(u.posture,'prone','pinned, he did not go flat');
 s.time+=12;u.suppression=.95;
 s.reflex(u);
 assert(u.path.length&&/running for the wall/.test(u.intent),'he did not get up and run: '+u.intent);
 const end=u.path[u.path.length-1];
 assert(end.x>u.x+4,'his rush went '+(end.x-u.x).toFixed(1)+' m towards the wall');
 /* A casualty on the sand goes to the wall. */
 const hurt=ashore(s,s.units.find(v=>v.team===0&&v.weapon==='RIFLE'&&v!==u&&v.mounted),{x:50,y:60});
 const to=s.dragDestination(u,hurt);
 assert(to&&to.x>B.wall-4&&to.x<B.wall,'a casualty on the sand dragged to '+JSON.stringify(to));
 /* Care under fire: no dressing on the sand. */
 const self=ashore(s,s.units.find(v=>v.team===0&&v.mounted),{x:60,y:100});
 self.suppression=0;s.addWound(self,'chest',.12,'test',0,null);
 self.vitals.bleed=Math.max(self.vitals.bleed,.002);
 s.casualtyCare(self);
 assert(self.treating==null,'he stopped to dress a chest wound on the open sand');
});
test('After the lift the ships fire on what they see firing, and not near our own men',()=>{
 const s=landing(5,{recon:true});
 for(const w of s.landing.waves)w.at=1e9;
 s.landing.bombard.done=true;
 run(s,110);
 assert((s.landing.shipRounds||0)>0,'no ship fired');
 const T=s.landing.targets;
 assert(T.filter(t=>t.known).length>=T.length-1,'the plotted positions were not known to the ships');
 /* Our men at a position: the ship checks fire on it. */
 const t=T.find(t=>t.manned&&t.kind==='box')||T.find(t=>t.manned);
 const near=ashore(s,s.units.find(v=>v.team===0&&v.mounted),{x:t.x-20,y:t.y});
 for(const sh of s.landing.ships)sh.mission=null;
 for(const x of T)if(x!==t)x.known=false;
 s.landing.shipLook=0;s.stepShips();
 assert(!s.landing.ships.some(sh=>sh.mission&&sh.mission.t===t),'a ship took on a position '+Math.round(dist(near,t))+' m from our own men');
});
test('A partial reconnaissance plots what faces the sea and misses the guns covering the beach',()=>{
 const s=landing(5,{partial:true});
 s.landing.bombard.done=true;s.stepShips();
 const T=s.landing.targets;
 assert(T.filter(t=>t.kind==='box').every(t=>t.known),'the pillboxes were not plotted');
 assert(T.filter(t=>t.kind==='flank').every(t=>!t.known),'the flanking emplacements were plotted by swimmers');
 run(s,14);
 assert.equal((s.smokes||[]).filter(x=>x.screen).length+(typeof CinderSmoke!=='undefined'?CinderSmoke.emitters(s).filter(e=>e.kind==='landing').length:0),0,'smoke on emplacements nobody knew were there');
});

console.log(n+' passed');
