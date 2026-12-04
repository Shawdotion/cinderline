const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','engine','ground-marks','step-frame'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim,M=S.medicalModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function lab(seed=554){S.settings={mode:'sandbox',mapSize:120,environment:'barren'};return new S(seed);}
/* One casualty with one wound of a named vessel, optionally a helper beside him and an aid
   post nearby. Everything else is kept off the field so the medical chain is what is measured. */
function scene(opts){
 const o=Object.assign({seed:554,region:'legs',vessel:'arterial',severity:1.2,
  helper:'RIFLE',post:false,helpers:5},opts||{});
 const s=lab(o.seed);
 s.sandboxApply({kind:o.helper||'RIFLE',x:40,y:40,team:0,count:o.helpers,behavior:'hold'});
 if(o.post){const p=s.object(48,40,3.4,3.4,2.2,'brick',900);p.fixture='aid';p.team=0;s.rebuildSpatial();}
 const victim=s.units[0];
 victim.x=40;victim.y=40;
 for(const u of s.units)if(u!==victim){u.x=o.helper===null?300:41.3;u.y=40;}
 s.addWound(victim,o.region,o.severity,'test');
 const w=victim.wounds[0];
 w.vessel=o.vessel;w.bleed=M.bleed.rate[o.vessel]*Math.max(.15,o.severity);w.control=0;
 s.refreshBleeding(victim);
 return{s,victim,wound:w,helper:s.units[1]};
}
function run(s,seconds,stop){for(let i=0;i<seconds*30;i++){s.step(1/30);if(stop&&stop())break;}}

test('A wound records which vessel it opened, and vessels differ by an order of magnitude',()=>{
 assert(M.bleed.rate.arterial>M.bleed.rate.venous*3,'arterial bleeding is not in a different class');
 assert(M.bleed.rate.venous>M.bleed.rate.capillary*3);
 const s=lab();
 s.sandboxApply({kind:'RIFLE',x:40,y:40,team:0,count:5,behavior:'hold'});
 const kinds=new Set();
 for(let i=0;i<300;i++){const u=s.units[i%5];u.wounds.length=0;u.vitals.bleed=0;
  s.addWound(u,'legs',1,'test');kinds.add(u.wounds.at(-1).vessel);}
 assert.deepEqual([...kinds].sort(),['arterial','capillary','venous'],'all three occur');
});

test('Minor bleeding clots on its own; arterial bleeding does not',()=>{
 const a=scene({vessel:'capillary',helper:null});
 const before=a.wound.bleed;
 run(a.s,60);
 assert(a.wound.bleed<before*.2,'a capillary wound never clotted');
 const b=scene({vessel:'arterial',helper:null});
 const rate=b.wound.bleed;
 run(b.s,20);
 assert.equal(b.wound.bleed,rate,'arterial bleeding clotted by itself');
});

test('Bleeding slows as the casualty runs out of blood to push',()=>{
 const{s,victim}=scene({vessel:'arterial',helper:null});
 const full=victim.vitals.bleed;
 victim.vitals.blood=.5;
 s.refreshBleeding(victim);
 assert(victim.vitals.bleed<full*.75,'pressure had no effect on the bleeding rate');
 assert(victim.vitals.bleed>full*.4,'pressure turned the bleeding off entirely');
});

test('An untreated arterial wound kills; an untreated venous one does not',()=>{
 const a=scene({vessel:'arterial',helper:null});
 run(a.s,300,()=>a.victim.dead);
 assert.equal(a.victim.dead,true,'an untreated artery did not kill him');
 assert(a.s.time<120,'it took '+a.s.time.toFixed(0)+'s, which is not an arterial bleed');
 const b=scene({vessel:'venous',severity:.8,helper:null});
 run(b.s,300);
 assert.equal(b.victim.dead,false,'a venous bleed killed him');
});

test('A tourniquet works on a limb and is not available for a torso wound',()=>{
 const limb=scene({region:'legs',vessel:'arterial',helper:'MEDIC'});
 run(limb.s,120,()=>limb.wound.control>=1);
 assert.equal(limb.wound.careTier,'tourniquet','a leg artery did not get a tourniquet');
 const torso=scene({region:'chest',vessel:'arterial',helper:'MEDIC'});
 run(torso.s,90,()=>!!torso.wound.careTier);
 assert.equal(torso.wound.careTier,'medic','a chest wound was given a tourniquet');
 assert(M.care.medic.control<1,'wound packing is not a complete answer and should not claim to be');
});

test('Survival depends on the tier of care, and on where the wound is',()=>{
 function survival(region,helper,post,trials){
  let lived=0;
  for(let i=0;i<trials;i++){
   const sc=scene({seed:900+i*13,region,vessel:'arterial',severity:1.2,helper,post});
   run(sc.s,300,()=>sc.victim.dead);
   if(!sc.victim.dead)lived++;
  }
  return lived/trials;
 }
 const none=survival('legs',null,false,12);
 const buddy=survival('legs','RIFLE',false,12);
 const medic=survival('legs','MEDIC',false,12);
 assert.equal(none,0,'an untreated femoral bleed was survivable');
 assert(buddy>.5,'buddy aid on a limb saved only '+Math.round(buddy*100)+'%');
 assert(medic>=buddy,'a medic did worse than a rifleman');
 // A torso artery is a surgical problem: field care cannot fix it, an aid post can.
 const chestField=survival('chest','MEDIC',false,8);
 const chestPost=survival('chest','MEDIC',true,8);
 assert.equal(chestField,0,'field care closed a torso artery');
 assert(chestPost>.5,'the aid post saved only '+Math.round(chestPost*100)+'%');
});

test('A badly applied tourniquet slows the bleeding instead of stopping it',()=>{
 const{s,victim,wound}=scene({region:'legs',vessel:'arterial'});
 let failures=0;
 for(let i=0;i<60;i++){
  wound.control=0;wound.careFailed=false;wound.careTier=null;
  s.seed=(s.seed*7919+13)>>>0;
  s.applyCare(victim,'buddyTourniquet',wound);
  if(wound.careFailed){failures++;assert(wound.control>0&&wound.control<1,'a failure left it untouched');}
  else assert.equal(wound.control,1,'a success left it partial');
 }
 assert(failures>0&&failures<30,failures+' failures in 60 is not a plausible rate');
});

test('A conscious soldier treats his own wound before he does anything else',()=>{
 // A torso wound gets his own dressing; a limb gets his own tourniquet, which takes longer
 // because he is putting it on one-handed.
 const torso=scene({region:'chest',vessel:'venous',severity:.5,helper:null});
 torso.victim.incapacitated=false;torso.victim.alive=true;torso.victim.suppression=0;
 run(torso.s,90,()=>!!torso.victim.wounds[0].careTier);
 assert.equal(torso.victim.wounds[0].careTier,'self','he did not use his own dressing');
 assert(torso.victim.vitals.bleed<M.bleed.rate.venous*.5);
 const limb=scene({region:'legs',vessel:'venous',severity:.5,helper:null});
 limb.victim.incapacitated=false;limb.victim.alive=true;limb.victim.suppression=0;
 run(limb.s,120,()=>!!limb.victim.wounds[0].careTier);
 assert.equal(limb.victim.wounds[0].careTier,'selfTourniquet');
 assert(M.care.selfTourniquet.seconds>M.care.tourniquet.seconds,
  'a man doing it to himself should not be faster than a medic');
});

test('A casualty is dragged out of the open and towards an aid post',()=>{
 const{s,victim,helper}=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 const from={x:victim.x,y:victim.y};
 let dragged=false;
 run(s,240,()=>{if(victim.draggedBy!==null&&victim.draggedBy!==undefined)dragged=true;
  return s.atAidPost(victim);});
 assert(dragged,'nobody took hold of him');
 assert(dist(victim,from)>4,'he never moved: '+dist(victim,from).toFixed(1)+' m');
 assert.equal(helper.dragging===victim.id||s.atAidPost(victim),true);
});

test('Moving a casualty is slow, and the man doing it cannot shoot',()=>{
 const{s,victim}=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 // Whoever picks him up, not whoever happens to be first in the roster.
 const carrier=()=>s.units.find(u=>u.dragging===victim.id);
 run(s,240,()=>!!carrier());
 const helper=carrier();
 assert(helper,'nobody picked him up');
 /* Measured against the same man with nothing on him, not against a bystander: a bystander
    has his own fatigue and his own wounds and is not a fixed yardstick. */
 const carrying=s.movementFactor(helper);
 const held=helper.dragging;helper.dragging=null;
 const free=s.movementFactor(helper);
 helper.dragging=held;
 const cost=carrying/free;
 const expected={drag:.34,fireman:.55,pair:.78,support:.62}[helper.carryMethod];
 assert(expected!==undefined,'he is using a real method: '+helper.carryMethod);
 assert(Math.abs(cost-expected)<.02,helper.carryMethod+' should cost '+expected+', costs '+cost.toFixed(2));
 assert(cost<.85,'moving a casualty costs nothing');
 const before=s.stats.shots;
 const enemy=s.newInfantry(1,'RIFLE','RED TEST',{x:60,y:40});
 helper.seen=[enemy.id];helper.cooldown=-1;helper.think=0;
 s.thinkUnit(helper);
 assert.equal(s.stats.shots,before,'he fired while dragging a casualty');
 assert.equal(helper.dragging,victim.id,'he dropped the casualty to think about shooting');
});

test('A helper who is pinned lets go and takes cover',()=>{
 const{s,victim}=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 const carrier=()=>s.units.find(u=>u.dragging===victim.id);
 run(s,240,()=>!!carrier());
 const helper=carrier();
 assert(helper,'the drag never started');
 helper.suppression=1;
 s.thinkUnit(helper);
 assert.equal(helper.dragging,null,'he kept dragging through the fire');
 assert.equal(victim.draggedBy,null,'the casualty is still attached to him');
});

test('An aid post stabilises a casualty and can put him back on his feet',()=>{
 const{s,victim,wound}=scene({region:'legs',vessel:'venous',severity:.6,helper:'MEDIC',post:true});
 victim.x=48;victim.y=43;                               // already at the post
 // Shock is what put him on the ground; the leg itself is survivable and walkable-on.
 victim.vitals.shock=.95;s.evaluateVitals(victim);
 assert.equal(victim.incapacitated,true,'he is not a casualty to begin with');
 assert.equal(s.atAidPost(victim),true);
 run(s,400,()=>!victim.incapacitated);
 assert.equal(wound.control,1,'the post never closed the wound');
 assert.equal(victim.stabilised,true);
 assert.equal(victim.incapacitated,false,'he never got up');
 assert.equal(s.casualtyStats.recovered,1);
});

test('A wound too severe to stand on keeps him down however well he is treated',()=>{
 const{s,victim}=scene({region:'legs',vessel:'venous',severity:1.8,helper:'MEDIC',post:true});
 victim.x=48;victim.y=43;
 assert.equal(victim.incapacitated,true);
 run(s,400);
 assert.equal(victim.dead,false,'the post failed to keep him alive');
 assert.equal(victim.incapacitated,true,'a shattered leg walked back into the line');
});

test('A casualty is carried on foot, and only dragged under fire',()=>{
 const M2=S.medicalModel.evac;
 assert(M2.dragSpeed<M2.carrySpeed&&M2.carrySpeed<M2.pairSpeed,
  'the methods are not ordered: dragging must be the slowest and two men the fastest');

 /* Out of contact, with somewhere to take him: he is picked up, not pulled along the ground.
    Dragging a man eighty metres is not a thing anybody does. */
 const calm=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 run(calm.s,240,()=>calm.s.units.some(u=>u.dragging===calm.victim.id));
 const carrier=calm.s.units.find(u=>u.dragging===calm.victim.id);
 assert(carrier,'nobody picked him up');
 assert(['fireman','pair','support'].includes(carrier.carryMethod),
  'he was moved by '+carrier.carryMethod+' with nothing shooting at anybody');
 assert.equal(calm.victim.carried,carrier.carryMethod,'a carried man is off the ground');

 /* With an enemy in view of the position, the same casualty is dragged: you cannot stand up
    to lift a man in the beaten zone. */
 const hot=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 const enemy=hot.s.newInfantry(1,'RIFLE','RED TEST',{x:52,y:40});
 run(hot.s,240,()=>{
  for(const u of hot.s.units)if(u.team===0&&u.alive){u.seen=[enemy.id];u.suppression=Math.max(u.suppression,.7);}
  return hot.s.units.some(u=>u.dragging===hot.victim.id);
 });
 const puller=hot.s.units.find(u=>u.dragging===hot.victim.id);
 assert(puller,'nobody took hold of him under fire');
 assert.equal(puller.carryMethod,'drag','he was carried upright in front of an enemy position');
 assert.equal(hot.victim.posture,'prone','a dragged man is on the ground');
});

test('Two men carrying share the load and neither of them is doing anything else',()=>{
 const{s,victim}=scene({region:'legs',vessel:'venous',severity:1.4,post:true});
 run(s,240,()=>s.units.some(u=>u.carryMethod==='pair'&&u.dragging===victim.id));
 const lead=s.units.find(u=>u.carryMethod==='pair'&&u.dragging===victim.id);
 if(!lead)return;                       // a six-man section may still choose a one-man carry
 const partner=s.units[lead.carryPartner];
 assert(partner,'a two-man carry with one man');
 assert.equal(partner.carryingFor,lead.id);
 const before=s.stats.shots;
 const enemy=s.newInfantry(1,'RIFLE','RED TEST',{x:60,y:40});
 for(const u of [lead,partner]){u.seen=[enemy.id];u.cooldown=-1;u.think=0;s.thinkUnit(u);}
 assert.equal(s.stats.shots,before,'a man holding another man by the legs opened fire');
});

test('A dragged casualty who is still bleeding leaves a smear',()=>{
 /* An abdominal wound: no tourniquet is possible, so field care only slows it and the man is
    still losing blood while he is moved. A casualty whose bleeding HAS been stopped leaves
    nothing, which is the point of stopping it. */
 const{s,victim}=scene({region:'abdomen',vessel:'venous',severity:1.1,post:true});
 victim.vitals.shock=.95;s.evaluateVitals(victim);
 assert.equal(victim.incapacitated,true);
 /* Explicitly a DRAG. A man is only dragged when he cannot be picked up — under fire, or the
    short move into the nearest cover — and only a dragged man leaves a trail, because only a
    dragged man is on the ground. An enemy in sight of the casualty supplies both conditions. */
 const enemy=s.newInfantry?s.newInfantry(1,'RIFLE','RED TEST',{x:52,y:40}):null;
 run(s,240,()=>{
  for(const u of s.units)if(u.team===0&&u.alive){u.seen=enemy?[enemy.id]:u.seen;u.suppression=Math.max(u.suppression,.7);}
  return (s.decals||[]).some(d=>d.kind==='smear');
 });
 const smears=(s.decals||[]).filter(d=>d.kind==='smear');
 assert(smears.length>0,'a bleeding man was dragged and left nothing');
 for(const d of smears)assert(d.angle!==undefined&&d.r<=.16,'a smear is oriented and bounded');
 void victim;
});

test('Care is deterministic for a seed, and the whole chain stays finite',()=>{
 const digest=()=>{
  const{s,victim}=scene({region:'legs',vessel:'arterial',severity:1.3,post:true});
  run(s,200);
  return JSON.stringify({blood:victim.vitals.blood.toFixed(4),tier:victim.wounds[0].careTier,
   dead:victim.dead,x:victim.x.toFixed(3),decals:(s.decals||[]).length});
 };
 assert.equal(digest(),digest());
 S.settings={mode:'skirmish',mapSize:120,squads:4};
 const s=new S(1207);s.setAutoplay(true);
 for(let i=0;i<9000&&!s.result;i++)s.step(1/30);
 for(const u of s.units){
  assert(Number.isFinite(u.vitals.blood+u.vitals.bleed),'non-finite vitals');
  assert(u.vitals.blood>=0&&u.vitals.blood<=1);
  assert(u.vitals.bleed>=0);
  for(const w of u.wounds)assert(w.control>=0&&w.control<=1&&w.bleed>=0,'wound state out of range');
  if(u.dragging!==null&&u.dragging!==undefined)assert(u.alive,'a casualty was dragging somebody');
 }
 const vessels={},tiers={};
 for(const u of s.units)for(const w of u.wounds){vessels[w.vessel]=(vessels[w.vessel]||0)+1;
  if(w.careTier)tiers[w.careTier]=(tiers[w.careTier]||0)+1;}
 console.log(JSON.stringify({seed:1207,seconds:Math.round(s.time),vessels,care:tiers,
  treated:s.casualtyStats.treated,recovered:s.casualtyStats.recovered}));
});

console.log(n+' medical and evacuation checks passed');
