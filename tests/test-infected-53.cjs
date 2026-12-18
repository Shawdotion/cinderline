/* Infected 5.3 — the head, aimed at by the men who can hit it, and legs that fail.

   Shape and direction, not golden numbers: that a round through the head puts any of them down if it has the
   energy to go through bone, and a body hit does only damage; that whether a man goes for the head is his own
   arithmetic — a steady man close in does, a frightened one, one far off or one with a weak round does not; that
   shooting legs away puts a walker on its belly and slows it; and that in a survival battle the infected now go
   down with fewer rounds each, more of them to the head. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function survival(seed){S.settings={mode:'survival',mapSize:180,environment:'winter'};const s=new S(seed);s.setAutoplay(true);return s;}
function run(sim,secs){const end=sim.time+secs;while(sim.time<end&&!sim.result)sim.step(sim.stepSeconds||1/30);}
/* One of the infected, made from a man, for the tests that need one standing still. */
function infected(sim,kind,at){
 const u=sim.newInfantry(1,'RIFLE','INFECTED',at);
 u.zombie=kind;u.roe='hold';u.stanceOrder='stand';u.cooldown=0;
 const t=sim.zombieHealth(u);u.zhp=t.hp;u.zhpMax=t.hp;u.hp=100;u.posture='stand';
 return u;
}
const round=(energy,at)=>({x:at.x,y:at.y,z:1,energy,owner:-1,team:0,kind:'bullet'});
/* Living 1 (zbody.js): the head is parts now — the brain, the eyes, the face, the jaw — and the 5.3 rule is the
   brain's. A round "through the head" in these checks is through the brain, and says so. */
const brain={hitPart:'brain'};
/* Flesh and bone (skull.ts, S.skullModel): the head is structures, and what ends one is the hindbrain or a burst skull
   (decided 2026-12-15); a round through the forebrain alone leaves it going. "Through the head" here is then a round
   with a line: from in front of the face, between the eyes and on through the hindbrain behind them. Off, no line is
   needed and the brain's rule stands. */
function stem(sim,z){
 if(!(S.skullModel&&S.skullModel.on&&sim.zHeadFrame))return{};
 const F=sim.zHeadFrame(z),at=k=>F.o[k]+F.f[k]*.3+F.u[k]*.005;
 return{x:at(0),y:at(1),z:at(2),vx:-F.f[0]*360,vy:-F.f[1]*360,vz:-F.f[2]*360};
}
const ZB=()=>S.zbodyModel&&S.zbodyModel.on;

test('A round through the head puts any of them down; a round in the body only does damage',()=>{
 const sim=survival(3);
 for(const kind of ['walker','runner','brute','bloater']){
  const z=infected(sim,kind,{x:60,y:60});
  sim.applyProjectileHit(z,{...round(450,z),hitRegion:'brain',...brain,...stem(sim,z)});  // a pistol round
  assert(z.dead,kind+' was not put down by a pistol round through the head');
  const b=infected(sim,kind,{x:62,y:60});
  sim.applyProjectileHit(b,{...round(1700,b),hitRegion:'chest'});          // a rifle round in the chest
  assert(!b.dead||kind==='runner','a '+kind+' went down to one rifle round in the chest');
 }
 const z=infected(sim,'walker',{x:64,y:60});
 sim.applyProjectileHit(z,{...round(90,z),hitRegion:'brain',...brain});     // a spent fragment
 assert(!z.dead,'a walker went down to ninety joules on the skull');
});

test('Whether a man goes for the head is his own arithmetic: steady and close yes; far, frightened or weak no',()=>{
 const sim=survival(4);
 const man=sim.units.find(u=>!u.zombie&&u.alive&&u.weapon!=='MG');
 const z=infected(sim,'walker',{x:man.x+15,y:man.y});
 man.suppression=0;man.fatigue=0;man.path=[];man.posture='crouch';
 assert(sim.headShotBetter(man,z),'a calm man fifteen metres from a walker kept to the body');
 const far=infected(sim,'walker',{x:man.x+140,y:man.y});
 /* Living 1 (S.zFireModel, fire-modes.js): a man who believes only the head works does not put rounds into the body at
    a hundred and forty metres either; he does not fire at one that far that is not coming at him (he holds), and one
    under heavy fire does not wait for anything. Off, the 5.3 sum as it was. */
 const ZFon=S.zFireModel&&S.zFireModel.on;
 if(ZFon)assert(sim.zFirePlan(man,far).hold,'a man fired at one a hundred and forty metres off that was not coming at him');
 else assert(!sim.headShotBetter(man,far),'a man went for the head at a hundred and forty metres');
 /* each check asks him afresh: a plan is held for his own thinking time (fire-pace.ts), and these change his state
    in a hundredth of a second */
 const fresh=()=>{sim.time+=.01;delete man._zfp;};
 man.suppression=1;fresh();
 if(ZFon)assert(!sim.zFirePlan(man,z).hold,'a man under heavy fire waited for the head shot');
 else assert(!sim.headShotBetter(man,z)||sim.expectedSpread(man,z)<.02,'a man under heavy fire still went for the head at fifteen metres');
 man.suppression=0;fresh();
 const spec=P.weaponSpec;
 P.weaponSpec=function(u){const w=spec.call(this,u);return u===man?{...w,energy:100}:w;};
 try{assert(!sim.headShotBetter(man,z),'a man with a round too weak for bone went for the head');}finally{P.weaponSpec=spec;fresh();}
 /* And the shot is laid for the head when he does (and not when he does not). */
 const aims=()=>sim.stats.zombieHeadAims||0;
 let was=aims();sim.aimPointFor(man,z);
 assert.equal(aims(),was+1,'the close shot was not laid for the head');
 was=aims();sim.aimPointFor(man,far);
 if(!ZFon)assert.equal(aims(),was,'the far shot was laid for the head');
});

test('Legs shot away put a walker on its belly, and it comes on slower',()=>{
 const sim=survival(5);
 const z=infected(sim,'walker',{x:80,y:80});
 const before=sim.movementFactor(z);
 if(ZB()){
  /* With the infected's bodies (zbody.js): a leg that cannot bear puts it down; with both gone it crawls on its belly,
     with one it gets up and drags the other. Either way it comes on slower. */
  z.think=1e9;z.angle=0;sim.modeState.nextWave=1e9;
  for(const u of sim.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';}
  for(let i=0;i<4;i++)sim.applyProjectileHit(z,{...round(1700,{x:z.x,y:z.y+(i%2?.1:-.1)}),hitRegion:'legs',hitPart:'tibia'});
  let down=false;
  for(let i=0;i<30*20;i++){sim.step(1/30);if(z.posture==='prone')down=true;if(z.bal&&(z.bal.mode==='crawl'||z.bal.mode==='up'&&down))break;}
  assert(down,'four rifle rounds through the shins left it standing');
  assert(!z.dead,'and it should still be coming');
  if(z.bal.mode==='crawl')assert.equal(z.posture,'prone');
  /* Its pace over the ground: a man's prone pace (sim.js .45 m/s) or standing (1.7), times the factor. */
  const pace=()=>(z.posture==='prone'?.45:1.7)*sim.movementFactor(z);
  assert(pace()<before*1.7*.7,'on its belly, or dragging a leg, it was not much slower ('+pace().toFixed(2)+' m/s against '+(before*1.7).toFixed(2)+')');
  return;
 }
 for(let i=0;i<3&&!z.zcrawl;i++)sim.applyProjectileHit(z,{...round(1700,z),hitRegion:'legs'});
 assert(z.zcrawl,'three rifle rounds in the legs left it walking');
 assert(!z.dead,'and it should still be coming');
 assert.equal(z.posture,'prone');
 assert(sim.movementFactor(z)<before*.7,'on its belly it was not much slower');
});

test('In a survival battle the infected go down with fewer rounds each, more of them to the head',()=>{
 let rounds=0,down=0,head=0,aims=0;
 for(const seed of [1,2]){
  const sim=survival(seed);let at=0;
  const shoot=sim.shoot;
  sim.shoot=function(u,t,...r){const b=this.stats.shots;const o=shoot.call(this,u,t,...r);if(t&&t.zombie)at+=this.stats.shots-b;return o;};
  /* Stage 2 (Z4, request i-z7): the siege's herds come as the countryside hears them, not in waves: five minutes for the sample */
  run(sim,S.siegeHerdModel&&S.siegeHerdModel.on?300:240);
  const d=sim.infectedAll().filter(u=>u.zombie&&u.dead);
  rounds+=at;down+=d.length;head+=d.filter(u=>u.lastHit&&u.lastHit.region==='brain').length;aims+=sim.stats.zombieHeadAims||0;
 }
 /* (Flesh and bone) a round in the head ends one only through its hindbrain or a burst skull (skull.ts): in these two
    sieges 44 put down with 174 rounds (4.0 each) with the old head, 24 with 350 (14.6 each) with the skull's
    structures, 93 and 75% of them to the head (2026-12-17) */
 const skull=S.skullModel&&S.skullModel.on;
 assert(down>(skull?15:40),'only '+down+' put down in '+(S.siegeHerdModel&&S.siegeHerdModel.on?10:8)+' minutes');
 assert(aims>0,'nobody went for the head');
 assert(head/down>.3,'only '+Math.round(100*head/down)+'% went down to the head');
 console.log('  '+down+' put down with '+rounds+' rounds ('+(rounds/down).toFixed(1)+' each), '+Math.round(100*head/down)+'% to the head');
});

test('One man in the house still has it decided at arm\'s length, most of the time, now he goes for the head',()=>{
 /* The house (mode-house.js) is hand-to-hand by design: they come in through the windows, faster the deeper he goes.
    Measured over twelve seeds in the whole game, eight came to hands before men went for the head and eight after;
    test-scenarios.cjs asks the same of a short stack of files, where it no longer holds (see there).
    Living 1b: twenty-four seeds, not twelve. Over 72 seeds the house is won about one time in four (17 of 72 with all
    of Living 1b, 18 with Stage 1); twelve seeds then hold no win about one time in twenty-five, and the merged tree's
    twelve were such a draw (0 of 12, while each builder's tree alone had 2 to 4). The check is what it was.
    6.3.3: seventy-two seeds, not twenty-four. With Traverse he vaults the furniture, and over these 72 he came to hands
    in 42 (45 with S.traverseModel off), won 34 (37), lost 38 (35); the first 24 were a draw of 10, under half. */
 let melee=0,runs=0,won=0,lost=0;
 for(const seed of [741,9001,3312,5150,271,88,...Array.from({length:66},(_,i)=>i+1)]){
  S.settings={squads:3,mapSize:120,mode:'survival',scenario:'house'};
  const s=new S(seed);s.setAutoplay(true);
  for(let i=0;i<950*30&&!s.result;i++)s.step(1/30);
  runs++;if(s.result==='VICTORY')won++;else if(s.result==='DEFEAT')lost++;
  if((s.units[0].wounds||[]).some(w=>w.cause==='blade'||w.cause==='blunt'))melee++;
 }
 assert(melee>=runs/2,'most runs should come to close combat: '+melee+'/'+runs);
 assert(won&&lost,'the house has to be both winnable and losable: '+won+' won, '+lost+' lost');
 console.log('  hand-to-hand in '+melee+' of '+runs+'; '+won+' won, '+lost+' lost');
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Infected 5.3 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
