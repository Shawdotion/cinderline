/* Living 2 Scope — magnified optics as optics: the checks.

   THE FIGURES     every optic the game issues (the M110's and the Mk 14's Mark 4, the .338's PM II, the anti-materiel
                   rifle's fixed ten-power, the SVD's PSO-1) and the three a carbine can be given (M150 RCO, ACOG TA31F,
                   SpecterDR) has sane figures: its power, an exit pupil no bigger than the objective over the power, an
                   eye relief and an apparent field of a real eyepiece; its true field at the ends of its range is the
                   one quoted; a bullet-drop reticle's marks fall further the further the range, each a man's shoulders
                   wide at its range.
   THE PICTURE     the scope picture's own camera looks through the optic's true field at the power it is on (and the
                   wheel's power within its range), from the objective along the weapon; the drawing uses that field.
   THE EYEBOX      a raw man's eye finds a 25-power's exit pupil less well than a practised one's, and an ACOG's 8 mm
                   forgives the same man more than the 25-power's 2.3.
   NOTHING WRITTEN watching a man through each optic, into the sights and out again, changes nothing in the battle.

   Shapes, not golden numbers. Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const order=[...fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* The page, as much of it as the first person needs: no canvas, no GL, a POV for the controller to drive. */
const POV={target:null,mode:'eyes',on:false,eye:{x:0,y:0,z:0},control:false,ctrl:null,auto:false,hud:null,zoom:1,yawOff:0,pitchOff:0};
const store=new Map();
Object.assign(globalThis,{window:globalThis,addEventListener(){},requestAnimationFrame(){},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 document:{readyState:'complete',head:{append(){}},body:{classList:{add(){},remove(){}}},createElement:()=>({}),querySelector:()=>null,addEventListener(){},pointerLockElement:null},
 CinderGL:{pov:POV},CinderPOV:{active:()=>!!POV.target}});
for(const f of ['pov-optics.js','pov-weapons.js','pov-control.js'])require('../game/'+f);
const O=CinderOptics,V=CinderViewmodels,PC=CinderPOVControl;
const DEG=Math.PI/180;

const ISSUED={m110:'mk4lrt',dmr762:'mk4lrt',sniper338:'pmii525',amr127:'mk4m3',svd:'pso1'};
test('Every optic has the figures of a real one: power, exit pupil, eye relief, apparent and true field, its reticle',()=>{
 for(const [w,id] of Object.entries(ISSUED))assert.equal(V.optic(w).id,id,w+' is issued its own optic');
 for(const f of O.FITS)assert.equal(V.optic(V.fit('m4a1',f)).id,f,'a carbine takes the '+f);
 /* (On the rail 7.37.19: a rail takes one, the M249's feed cover too; an AK-74M's side rail does not) */assert.equal(V.fit('ak74','m150'),'ak74','no rail, no RCO');
 /* (On the rail 7.37.19: the catalogue holds red dots, rings and a magnifier too; these are the telescopes' checks) */
 for(const [id,o] of Object.entries(O.OPTICS)){if(o.kind!=='scope'&&o.kind!=='prism')continue;
  for(const M of o.steps||o.mag){
   const a=O.apparent(o,M)/DEG,t=O.trueField(o,M),x=O.exitPupil(o,M),er=O.relief(o,M);
   assert(M>=1&&M<=25,id+' power '+M);
   assert(a>12&&a<40,/* (7.37.19: the 1P78's 13° at 2.8x is a 35° eyepiece) */id+' apparent field '+a.toFixed(1)+'° at '+M+'x');
   assert(x<=o.obj/M+1e-9&&x>=1.5,id+' exit pupil '+x+' mm at '+M+'x');
   assert(er>=30&&er<=130,id+' eye relief '+er+' mm');
   /* The tangent condition: the apparent field is the true field magnified. */
   assert(Math.abs(Math.tan(O.apparent(o,M)/2)-M*Math.tan(t/2))<1e-9,id+' tan a = M tan t');
  }
  /* At the ends of its range the true field is the quoted one. */
  for(const k of [0,1])assert(Math.abs(O.trueField(o,o.mag[k])-o.field[k])<1e-9,id+' quoted field at '+o.mag[k]+'x');
  assert(['bdc','mildot','mil','pso1','specter','duplex','post','kashtan'].includes(o.reticle),id+' reticle');
  assert(['first','second','fixed'].includes(o.plane),id+' focal plane');
  /* A second-plane reticle's mils are true at its calibration power only; a first-plane one's at every power. */
  if(o.plane==='second'){assert(Math.abs(O.retScale(o,o.cal)-1)<1e-9);assert(O.retScale(o,o.mag[0])>1,id+' at its low power its mils are wider');}
  if(o.plane==='first')for(const M of o.mag)assert(Math.abs(O.retScale(o,M)-1)<1e-9);
 }
 /* The PSO-1 reads in thousandths: 2 pi / 6000 rad. */
 assert(Math.abs(O.retScale(O.OPTICS.pso1,4)-2*Math.PI/6)<1e-9);
 /* The quoted figures, as listed: the ACOG's 7° and 1.5 in, the Mark 4's 29.9 ft to 11 ft at 100 yd, the PM II's 5.3 m
    to 1.5 m at 100 m, the SpecterDR's 24° and 6°. */
 const near=(a,b,e)=>Math.abs(a-b)<e;
 assert(near(O.trueField(O.OPTICS.m150,4)/DEG,7,1e-9)&&O.relief(O.OPTICS.m150,4)===38);
 assert(near(2*100*.9144*Math.tan(O.trueField(O.OPTICS.mk4lrt,3.5)/2)/.3048,29.9,1e-6));
 assert(near(2*100*Math.tan(O.trueField(O.OPTICS.pmii525,25)/2),1.5,1e-9));
 assert(near(O.trueField(O.OPTICS.specter,1)/DEG,24,1e-9)&&near(O.trueField(O.OPTICS.specter,4)/DEG,6,1e-9));
});

test('A bullet-drop reticle: the marks fall further the further the range, each a man\'s shoulders wide there',()=>{
 for(const id of ['m150','ta31','specter']){
  const o=O.OPTICS[id],B=O.bdcMarks(o);
  assert(B&&B.marks.length===o.bdc.marks.length,id+' marks');
  let last=B.post.drop;assert(last>0,id+': the post below the chevron');
  for(const m of B.marks){assert(m.drop>last,id+' '+m.R+' m lower than the one before');last=m.drop;
   assert(Math.abs(m.half*2-o.bdc.shoulders/m.R*1000)<1e-9,id+' '+m.R+' m: 19 in wide there');}
  /* The 800 m hold for M855 from a 100 m zero is in the order of ten mils (the real reticle's last line is about there). */
  assert(last>6&&last<14,id+' 800 m hold '+last.toFixed(2)+' mil');
 }
 /* The TA31F is calibrated for the M16's longer barrel: its marks sit higher than the M4's RCO's. */
 assert(O.bdcMarks(O.OPTICS.ta31).marks[4].drop<O.bdcMarks(O.OPTICS.m150).marks[4].drop);
});

/* A battle, and a man to look through. */
S.settings={mode:'battle',squads:4,mapSize:240,environment:'winter'};
const sim=new S(7);sim.setAutoplay&&sim.setAutoplay(true);
for(let i=0;i<60;i++)sim.step(1/30);
globalThis.sim=sim;
const men=sim.units.filter(u=>u.alive&&!u.vehicle&&u.team===0);
const man=men[0],foe=sim.units.find(u=>u.alive&&!u.vehicle&&u.team===1);
man.path=[];man.aimTarget=foe.id;man.reloadUntil=0;
const digest=()=>{
 const pick=u=>[u.x,u.y,u.hp,u.facing,u.head,u.angle,u.fatigue,u.suppression,u.rounds,u.aimTarget,u.posture,u.alive,u.possessed,u.weaponId,u.intent,u.lean];
 return JSON.stringify([sim.time,sim.tick,sim.seed,sim._dice&&sim._dice.s,sim.projectiles.length,sim.stats,sim.units.map(pick)]);
};
let now=1000;
function frames(k){for(let i=0;i<k;i++){now+=1000/60;PC.tick(now);}}

test('The picture is the optic\'s: its camera looks through the true field at the power it is on, from the objective along the weapon',()=>{
 const before=digest();
 POV.target=man;POV.mode='eyes';
 const W=[...Object.keys(ISSUED),...O.FITS.map(f=>'m4a1@'+f)];
 for(const w of W){
  PC.preview(w);frames(150);
  const C=POV.ctrl,sc=C&&C.scope,o=V.optic(w);
  assert(POV.auto&&sc&&sc.on,w+': in the sights');
  assert.equal(sc.def,o.def,w+': the optic on the weapon');
  for(const M of o.def.steps||[o.min,(o.min+o.max)/2,o.max]){
   C.mag=M;frames(2);
   assert(Math.abs(C.scope.fov-O.trueField(o.def,M))<1e-12,w+' at '+M+'x: the picture\'s field is the optic\'s true field');
   assert(Math.abs(Math.tan(C.scope.afov/2)-M*Math.tan(C.scope.fov/2))<1e-9,w+': and fills its apparent field');
  }
  /* From the objective, along the weapon. */
  const fr=C.wf,e=C.scope.eye,along=(e[0]-fr.O[0])*fr.F[0]+(e[1]-fr.O[1])*fr.F[1]+(e[2]-fr.O[2])*fr.F[2];
  assert(Math.abs(along-o.objX)<1e-9&&Math.abs(C.scope.yaw-C.w.yaw)<1e-12&&Math.abs(C.scope.pitch-C.w.pitch)<1e-12,w+': from the objective');
 }
 /* The drawing takes the scope's own field and its own eye for the picture (gl-world.js). */
 const G=fs.readFileSync(GAME+'/gl-world.js','utf8');
 assert(/povMatrix\(MVP,\{x:sc\.eye\[0\],y:sc\.eye\[1\],z:sc\.eye\[2\]\},sc\.yaw,sc\.pitch,sc\.fov,1,/.test(G),'the scope pass draws through sc.fov');
 /* (On the glass 7.147.7) on the drawn eyepiece, the apparent direction read in the picture camera's own frame */
 assert(/ts\/uMag\/uTanT/.test(G),'the eyepiece shows the picture at 1/M of the apparent angle');
 PC.preview(null);
 man.aimTarget=null;frames(60);man.aimTarget=foe.id;
 assert.equal(digest(),before,'watching through the optics wrote nothing to the battle');
});

test('The eyebox: a raw man finds a 25-power\'s small exit pupil less well than a practised one, and an ACOG forgives him more',()=>{
 const before=digest();
 const skill0=sim.skill;
 const light=(w,M,skill)=>{
  sim.skill=()=>skill;PC.preview(w);
  let sum=0;const N=40;
  for(let i=0;i<N;i++){
   man.aimTarget=null;frames(50);man.aimTarget=foe.id;frames(5);
   const C=POV.ctrl;C.mag=M;frames(170);
   sum+=O.shade(C.scope.def,M,C.scope.eyeOff,[0,0],C.scope.pupil);
  }
  return sum/N;
 };
 try{
  const raw25=light('sniper338',25,.1),good25=light('sniper338',25,.9),raw4=light('m4a1@m150',4,.1);
  console.log('  centre of the picture lit: 25x raw '+raw25.toFixed(2)+', 25x practised '+good25.toFixed(2)+', ACOG raw '+raw4.toFixed(2));
  assert(raw25<good25,'the practised man is better behind a 25-power');
  assert(raw4>raw25,'the ACOG\'s 8 mm exit pupil forgives the raw man more');
 }finally{sim.skill=skill0;PC.preview(null);}
 man.aimTarget=foe.id;
 assert.equal(digest(),before,'nothing written');
});

console.log(n+' checks passed');
