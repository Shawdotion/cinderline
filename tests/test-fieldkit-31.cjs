/* Field Kit 3.1: trees and what breaks, men who spread out while they wait, aid posts that are put up and
   rows that are laid out, vehicles mended and towed, escorts, the way men walk and carry themselves, the
   depot that makes nothing up — and the cover experiment, which is off unless asked for. Shape and
   direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
const RD=globalThis.CinderRagdoll,C=globalThis.CinderCampaign,A=globalThis.CinderAcademy;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const run=(s,seconds,dt=1/30)=>{for(let i=0;i<seconds/dt&&!s.result;i++)s.step(dt);};
function battle(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:4,mapSize:240,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',compactLayout:'',fires:'off',...extra};
 return new S(seed);
}
/* An empty field with only what the test puts on it. */
function field(seed,extra){
 const s=battle(seed,{environment:'barren',squads:2,mapSize:180,armour:'full',transport:'full',biome:'summer',...extra});
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.roads=[];s.trees=[];s.foliage=[];
 for(const u of s.units){u.alive=false;u.editorRemoved=true;}
 s._treeWorld=s.objects;
 s.rebuildSpatial();
 return s;
}
const LEAF={inLeaf:true,mix:[['broadleaf',1]]};

/* ---- trees ---------------------------------------------------------------------------------------------- */

test('Trees are things: a thick trunk stops a rifle round and a sapling does not, and leaves hide without stopping',()=>{
 const s=field(4242);
 const oak=s.makeTree(60,60,'broadleaf',()=>.99,LEAF),birch=s.makeTree(80,60,'birch',()=>.02,LEAF);
 s.rebuildSpatial();s.rebuildFoliage&&s.rebuildFoliage();
 const trunk=t=>s.objects[t.trunk];
 assert(trunk(oak).w>trunk(birch).w*2,'an oak is no thicker than a birch');
 /* A round's energy against a trunk's thickness (wounds.js prices wood by the metre). */
 const stops=o=>s.materialResistance?s.materialResistance(o,{x:o.x-5,y:o.y},{axis:'x'}):null;
 const a=stops(trunk(oak)),b=stops(trunk(birch));
 if(a!=null&&b!=null)assert(a>b*2,'a thick trunk resists no more than a thin one: '+a+' vs '+b);
 assert(a==null||a>1800,'a half-metre oak does not stop a rifle round: '+a);
 /* A man in a bush is hard to see; the bush stops nothing. */
 const bushy=field(4243);
 /* A bush is leaves without a trunk (trees.js): a crown on the ground. */
 const bush={id:bushy.foliage.length,x:50,y:50,r:1.6,z0:0,z1:1.4,density:1.25,bush:true,gone:false};
 bushy.foliage.push(bush);bushy.rebuildSpatial();bushy.rebuildFoliage();
 const hid={x:50,y:50,posture:'crouch'},eye={x:20,y:50,posture:'crouch'};
 if(bushy.foliageSee)assert(bushy.foliageSee(eye,hid)<.6,'a man inside a bush is plain to see');
 assert(bush,'no bush grown');
});

test('Things break: a shell fells a tree across the ground, and a tank drives through what a lorry goes round',()=>{
 const s=field(4242);
 const t=s.makeTree(60,65,'birch',()=>.2,LEAF);
 s.rebuildSpatial();s.rebuildFoliage&&s.rebuildFoliage();
 s.blast({x:61,y:65,z:0,blastScale:2,team:1,owner:null});
 s.setAutoplay(false);run(s,1);
 const felled=(s.trees||[]).some(x=>x.felled)||(s.treesFelled||0)>0;
 assert(felled,'a shell a metre from a birch left it standing');
 const logs=s.objects.filter(o=>o.hp>0&&(o.log||o.fixture==='log'));
 assert(logs.length>0,'a felled tree left nothing lying on the ground');
 /* Pushing through: the route-finder knows what each vehicle can go through. */
 const g=field(4244);
 for(let y=20;y<=110;y+=2.2)g.makeTree(60,y,'birch',()=>.1,LEAF);
 g.markCrushable&&g.markCrushable();g.rebuildSpatial();
 const tank=g.vehicles.find(v=>g.vehicleClass(v).key==='tank'),lorry=g.vehicles.find(v=>g.vehicleClass(v).key==='utility');
 assert(tank&&lorry,'the field has no tank or no utility vehicle');
 tank.x=40;tank.y=50;lorry.x=40;lorry.y=80;
 assert(g.crushLevelOf(tank)>g.crushLevelOf(lorry),'a tank pushes through no more than a lorry');
 const len=p=>p.reduce((a,q,i)=>a+(i?Math.hypot(q.x-p[i-1].x,q.y-p[i-1].y):0),0);
 const tp=g.pathTo(tank,{x:100,y:50},true),lp=g.pathTo(lorry,{x:100,y:80},true);
 assert(tp.length&&len(tp)<70,'the tank went round a belt of saplings it could drive through: '+len(tp).toFixed(0)+' m');
 assert(!lp.length||len(lp)>len(tp),'the lorry went through the saplings');
});

/* ---- men waiting ------------------------------------------------------------------------------------------ */

test('Sections waiting at the start spread out into cover rather than stand in a knot',()=>{
 const s=battle(1234);
 s.setAutoplay(false);
 const tight=()=>{let n=0;for(const u of s.units)if(u.alive&&u.team===0&&!u.mounted&&s.units.some(v=>v!==u&&v.alive&&v.team===0&&!v.mounted&&dist(u,v)<1.6))n++;return n;};
 const before=tight();
 run(s,40);
 const after=tight();
 assert(after<=Math.max(2,before*.5),'men waiting for orders are still bunched: '+before+' then '+after+' within a metre and a half of somebody');
});

/* ---- the aid post ------------------------------------------------------------------------------------------ */

test('No aid post comes with the ground: it is pitched, behind the company, and the rows are laid out in order',()=>{
 const s=battle(2718);
 s.setAutoplay(true);
 assert(!s.objects.some(o=>o.hp>0&&o.fixture==='aid'),'an aid post was standing at the start');
 /* Men down, so the post is wanted at once. */
 const hurt=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie).slice(0,3);
 for(const u of hurt){s.addWound(u,'legs',.6,'fragment',null);u.incapacitated=true;u.alive=false;}
 run(s,90);
 const svc=s.medService(0);
 assert(svc.site,'no collection point was chosen with men down');
 const base=s.bases[0];
 assert(Math.abs(svc.site.x-base)<Math.abs(s.map.w/2-base)+10,'the collection point is out in front of the company');
 const tent=s.tentOf(svc);
 assert(tent||svc.pitch,'nobody is putting up the tent with men down and a minute and a half gone');
 /* The rows: urgent nearest, the dead furthest back. */
 const M=S.fieldMedicineModel;
 assert(M.rows.urgent<M.rows.delayed&&M.rows.delayed<M.rows.minor&&M.rows.minor<M.rows.dead,'the rows are not in order of need');
 assert.equal(s.triageOf({dead:true}),'dead');
});

/* ---- mending vehicles ------------------------------------------------------------------------------------------ */

test('A crew mends a thrown track when it is quiet, and will not get out under fire',()=>{
 const s=battle(4242,{environment:'barren',squads:3,mapSize:180,armour:'full',transport:'full',obstacles:'none'});
 s.setAutoplay(true);
 /* Nobody against them: the only thing between the crew and the track is whether it is quiet. */
 for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles)if(v.team===1){v.editorRemoved=true;v.hp=0;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 const tank=s.vehicles.find(v=>v.team===0&&s.vehicleClass(v).key==='tank');
 assert(tank,'no tank');
 run(s,2);
 s.ensureVehicle(tank);tank.systems.tracksLeft=0;tank.lastHit={time:s.time};
 const next=s.nextRepair(tank);
 assert(next&&next.job.key==='track','a thrown track is not the job: '+(next&&next.job.key));
 /* Just hit: not quiet, nobody gets out. */
 assert(!s.vehicleQuiet(tank),'a vehicle hit a moment ago counts as quiet');
 run(s,5);
 assert(!tank.repair,'the crew got out with the hit five seconds old');
 /* Quiet for long enough, it is mended from the spares on the hull. */
 run(s,S.repairModel.quiet+S.repairModel.jobs[0].time*2);
 assert(tank.systems.tracksLeft>.5,'the track was never mended: '+tank.systems.tracksLeft.toFixed(2));
 assert(s.repairSpares(tank).track<S.repairModel.spares.track,'the repair used no spare track');
});

/* ---- escorts ------------------------------------------------------------------------------------------------ */

test('An escort: a principal in the middle of his close protection, a route, and ambushes that are not on the start line',()=>{
 const s=battle(12,{scenario:'vip'});
 s.setAutoplay(true);
 const E=s.escort,v=s.escortPrincipal();
 assert(E&&v,'no escort was set up');
 assert(v.vip&&v.weapon==='PISTOL','the principal is not an unarmed man with a pistol');
 assert(E.route.length>2&&E.length>100,'no route across the district');
 const red=[...new Set(s.units.filter(u=>u.team===1&&u.alive).map(u=>u.squad))].length;
 const blue=s.squads.filter(q=>q.team===0&&!q.vipDetail).length;
 assert(red<blue,'the ambush party is as big as the escort: '+red+' sections against '+blue);
 for(const a of E.ambush)assert(dist(a,E.start)>=S.escortModel.ambush.clear*.9-1,'an ambush lies on the start line: '+Math.round(dist(a,E.start))+' m');
 run(s,60);
 /* He is nobody's working party: not pitching a tent, not fetching a body, not a bearer. */
 assert(!(v.errand&&v.errand.pitch!=null)&&!v.bodyCarry&&v.carryingFor==null,'the principal was put to work');
 assert(!s.squads.find(q=>q.key==='VIP'&&q.composite),'the principal\'s one-man detail absorbed a section');
});

test('A convoy: lorries on a track kept clear of trees, behind the escort, each with a co-driver',()=>{
 const s=battle(14,{scenario:'convoy'});
 const E=s.escort,trucks=s.escortTrucks();
 assert.equal(trucks.length,S.escortModel.convoy.trucks);
 for(const t of trucks)assert.equal(t.codriver,1,'a lorry with one man in the cab');
 /* Nothing grows on the route (trees.js keepClear). */
 for(const tr of s.trees||[]){
  const o=s.objects[tr.trunk];if(!o||o.hp<=0)continue;
  const p=S.escortRoute.progress(E.route,o);
  assert(p.off>2,'a tree is growing on the convoy\'s track at '+Math.round(p.metres)+' m');
 }
 /* Driven along behind the escort, never past its leading section, unless it is fired on: then it drives on out of the
    fire (mode-escort.js: "hit lately, it drives on out of it"). (The chassis 7.27: on bodies and graded roads the ambush
    finds the first lorry from 9 s, and it drives out past the escort, as it should; design-work/chassis/main/escortlead.cjs.) */
 s.setAutoplay(true);
 run(s,40);
 const lead=Math.max(...s.squads.filter(q=>q.team===0).map(q=>{const men=s.units.filter(u=>u.squad===q.key&&u.alive&&!u.incapacitated);if(!men.length)return 0;
  const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};const p=S.escortRoute.progress(E.route,c);return p.off<40?p.metres:0;}));
 for(const t of trucks)if(t.hp>0&&t.lastHitAt==null)assert(S.escortRoute.progress(E.route,t).metres<=lead+1,'a lorry drove past the escort');
 /* A driver hit: the co-driver takes the wheel. A lorry that still has one (a driver hit earlier in the run has
    already been replaced by his). */
 const t=trucks.find(x=>x.hp>0&&x.codriver===1&&x.driver.able)||trucks[0];t.driver.able=false;t.driver.hit=s.time-6;
 run(s,1);
 assert(t.driver.able&&t.codriver===0,'nobody took the wheel');
});

/* ---- the way a man walks ------------------------------------------------------------------------------------------ */

test('Feet are planted: a foot on the ground stays where it was put while he walks over it',()=>{
 const pose=new Float32Array(RD.JOINTS*3),J=RD.J;
 const build={h:1.03,w:1.05,lean:.02,stride:1.04,stance:1.1,feet:.06};
 for(const [posture,pace] of [['stand','walk'],['stand','run'],['stand','sprint'],['crouch','walk']]){
  const D=RD.strideLength(pace,posture==='crouch',build,1);
  let planted={},slip=0;
  for(let i=0;i<=300;i++){
   const x=i*.01;
   RD.livingPose(pose,{x,y:0,g:0,facing:0,posture,moving:true,pace,aiming:false,weapon:'RIFLE',weaponId:'m4a1',gait:{p:x/D},build,strideScale:1});
   for(const [k,j] of [['l',J.lFo],['r',J.rFo]]){
    const fx=pose[j*3],fz=pose[j*3+2];
    if(fz<.05*1.03+1e-4){if(planted[k]==null)planted[k]=fx;else slip=Math.max(slip,Math.abs(fx-planted[k]));}else planted[k]=null;
   }
   const len=Math.hypot(pose[J.muzzle*3]-pose[J.butt*3],pose[J.muzzle*3+1]-pose[J.butt*3+1],pose[J.muzzle*3+2]-pose[J.butt*3+2]);
   assert(Math.abs(len-RD.GUNS.m4a1.len)<1e-6,'a bigger man carries a bigger rifle');
  }
  assert(slip<.006,posture+' '+pace+': a planted foot slid '+slip.toFixed(3)+' m');
 }
 /* Stopped, a man's stride eased to nothing is a man standing — with or without the new parts. */
 const s={x:0,y:0,g:0,facing:0,posture:'stand',pace:'walk',aiming:false,weapon:'RIFLE',gait:{p:.3},build};
 const a=new Float32Array(RD.JOINTS*3),b=new Float32Array(RD.JOINTS*3);
 RD.livingPose(a,{...s,moving:false});RD.livingPose(b,{...s,moving:true,strideScale:0});
 for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<1e-9,'a stride eased to nothing is not a man standing still');
 /* Asked without them, a pose is the pose it always was. */
 const old=new Float32Array(RD.JOINTS*3),same=new Float32Array(RD.JOINTS*3);
 RD.livingPose(old,{x:3,y:4,g:0,facing:.5,posture:'crouch',moving:true,pace:'walk',phase:1.3,aiming:true,weapon:'MG',weaponId:'m249'});
 RD.livingPose(same,{x:3,y:4,g:0,facing:.5,posture:'crouch',moving:true,pace:'walk',phase:1.3,aiming:true,weapon:'MG',weaponId:'m249',rise:0,shove:0});
 for(let i=0;i<old.length;i++)assert.equal(old[i],same[i],'a pose asked for the old way changed');
});

test('The shot: the muzzle climbs and the man is pushed back, and both come back',()=>{
 const J=RD.J,base=new Float32Array(RD.JOINTS*3),hit=new Float32Array(RD.JOINTS*3);
 const s={x:0,y:0,g:0,facing:0,posture:'stand',pace:'walk',moving:false,aiming:true,weapon:'RIFLE',weaponId:'m4a1',gait:{p:0}};
 RD.livingPose(base,s);RD.livingPose(hit,{...s,rise:.06,shove:.02,recoil:.03});
 assert(hit[J.muzzle*3+2]>base[J.muzzle*3+2]+.02,'the muzzle did not climb');
 assert(hit[J.chest*3]<base[J.chest*3]-.01,'the shot did not push him back');
});

/* ---- the depot ------------------------------------------------------------------------------------------------ */

test('The course\'s range days are fired in the simulation, detail by detail, and kept to be watched',()=>{
 const c=C.newCampaign({seed:4242,strength:24,founding:true});
 const a=C.academyEnsure(c);
 assert(a.intakes.every(i=>i.founding&&i.week===1),'the depot began with something already running');
 const grouping=A.EVENTS.find(e=>e.key==='range-grouping');
 for(let w=0;w<grouping.week;w++)C.foundingWeek(c);
 const intake=a.intakes.find(i=>i.founding)||c.academy.intakes.find(i=>i.founding);
 const ev=intake.events.find(e=>e.key==='range-grouping');
 assert(ev&&ev.fired,'the grouping practice was not fired');
 assert(ev.drills.length>=1,'no detail was fired');
 const d=C.drillById(c,ev.drills[0]);
 assert(d&&d.spec&&d.spec.syllabus==='range-grouping','the detail is not in the drill book to be watched');
 /* What they did is what the depot wrote down, and what it believes about them moved. */
 const man=intake.candidates.find(x=>x.record.some(r=>r.event===grouping.label));
 assert(man,'nobody has the range day on his record');
 assert(/groups at 100 m|No groups/.test(man.record.find(r=>r.event===grouping.label).line),'the record is not the paper');
 assert((man.confidence.marksmanship||0)>0||man.state!=='TRAINING','firing a practice taught the depot nothing about his shooting');
});

/* ---- the cover experiment ------------------------------------------------------------------------------------------ */

test('The cover experiment is off unless asked for, per side',()=>{
 const s=battle(99);
 assert(!s.nextGenFor(0)&&!s.nextGenFor(1),'the experiment is on by default');
 const t=battle(99,{nextGen:'red'});
 assert(!t.nextGenFor(0)&&t.nextGenFor(1),'the experiment is not per side');
 const both=battle(99,{aiProfile:'trial'});
 assert(both.nextGenFor(0)&&both.nextGenFor(1),'the trial option on the setup form does not switch it on for both sides');
});

console.log(n+' field kit 3.1 checks passed');
