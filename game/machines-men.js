/* GENERATED from src/machines-men.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — the men's answer: what gets through a frame without a rocket, where to put it, and the guns men
   take off the dead ones.

   WHAT WAS MISSING. A frame's chest stops a rifle round (machines.js), and the men had their rifles, their rockets and
   their own eyes. Over the years of the war (design sheet 3; machines-era.js settles the year and anything set by hand)
   the men's side found four answers, and this file gives each to the men who would have had it.

   A BIGGER ROUND. The M107, a 12.7×99 rifle on a bipod: fifteen kilojoules, through any frame's chest. None in the
   first year; one a platoon by the fourth, to a marksman or a sniper; one a section by the ninth. Which man carries it
   is settled by the battle's seed and his number, as the treaty works settled a frame's series.

   A HARDER ROUND. A ball round is lead in a copper jacket: on a hard plate it flattens and spends itself on the face. A
   hard core (tungsten carbide, in a 7.62 or .338 AP) does not flatten, so it meets the plate at a share of its rating
   (`p.ap`, .6). The 12.7's SLAP is a tungsten dart in a plastic sabot at 1,200 m/s (`p.slap`, .4); its API carries an
   incendiary behind the core that lights what the core reaches (`p.api`). machines.js reads the flags on a frame's
   plates; a man's plates are not changed by them. AP goes first to the guns and rifles that fire at range (the
   gunners, the marksmen, the snipers), then to every 7.62 and .338; API and SLAP for the 12.7 last. 5.56 and 5.45 AP are
   left as ball on purpose: a 5.56 AP core reaching an S3's chest with 1.7 kJ meets 2,160 J of it and is still stopped,
   and what it can get through (a joint housing, an optic) it gets through as ball. Issuing it changes nothing that
   matters against these plates.

   KNOWING WHERE TO SHOOT. A man shown where a frame is weak aims where his round will do something: the knee, the
   optics, the elbow, a hound's turret or its legs. A man never shown aims at the chest, as he was taught to aim at a
   man, where a ball round sparks off. The choice is a sum, not a rule: for each place, the share of his rounds that
   would land in it from his own spread at that range, times whether his round gets through there, times what a hole
   there does. So a man with AP at an S3 finds its chest best; the same man with ball, its knee; a poor shot at three
   hundred metres finds nothing small worth his rounds and aims at the chest after all. Who was shown is the year's
   share, reached first by the trained men (the drill went to them first), by each man's number.

   THEIR OWN GUNS. A dead frame's gun lands beside it as a man's does (kit.js), and its cells and boxes stay in its
   pouches as magazines of that gun. A man whose rounds have been sparking off frames, or whose mates' have from the
   same rifle, weighs it against a Lance or a Spike he knows is lying there, and puts his own down for it; a man shown
   how it works picks it up faster. How far he will go for it is the danger he knows of: a few metres under fire, a
   few more with a frame in sight, Kit's thirty while his section is in the fight, and a minute's walk in a lull or
   once the fight is over, which is when men went out to the wrecks. The
   cells he takes off the wreck knelt beside it, one by one, as a casualty's magazines (kit.js); the boxes in the rear
   hold none. A Lance is fired braced (9 kg, the cell under it: steady kneeling or lying, not standing) and aimed more
   slowly; a Spike has no bipod and kicks, so a man fires it badly and slowly. Nobody takes up an M-6 (below).

   Every choice here reads what the man knows and carries; none of it is dice. In a battle without the Foundry every
   wrapper hands straight on, and nothing is written, so every other battle is the battle it was. Figures are design
   values (EST) unless said. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,clamp,dist}=Sim,P=S.prototype,W=S.weaponProfiles,DM=root.CinderDMath;
if(!W||!DM)return;

/* ---- the M107 -------------------------------------------------------------------------------------------------------- */
/* The rifle the sheet issues: 12.7×99 off a bipod, semi-automatic, a ten-round box. M33 ball's figures: 42 g at 853 m/s
   is 15.3 kJ at the muzzle, and the M2's drag (weapons.js m2hb). Thirteen kilograms and the length of a man: it is fired
   lying, off its bipod, and its aim and its next shot are slow (the recoil throws it off the mark). The page's sound and
   model are rounds.js's and gl-world.js's. */
W.m107={name:'M107 12.7 mm rifle',caliber:'12.7×99 mm',mass:.042,drag:.00058,speed:853,range:1500,
 cyclic:null,magazine:10,reserve:50,reload:4,spread:.35,aim:1.6,burst:1,pause:1.6,move:.9,sound:'m2hb_127',
 penetration:.022,bipod:true,posture:'prone',
 note:'A 12.7 mm rifle on a bipod, fired lying: through any frame\'s chest.'};
if(S.mishapModel&&S.mishapModel.mrbs&&S.mishapModel.mrbs.m107==null)S.mishapModel.mrbs.m107=2500;

/* ---- the model ------------------------------------------------------------------------------------------------------- */
const MEN     ={
 on:true,
 /* The years, as sheet 3 gives them, for when machines-era.js has not said (its S.foundryEra is the contract): the
    men's side of each. A side that is the Foundry, or is not fighting it, gets none of this. */
 years:{one:{ap:'none',amr:'none',taught:0,apHeavy:false},four:{ap:'support',amr:'platoon',taught:.5,apHeavy:false},
  nine:{ap:'all',amr:'section',taught:.9,apHeavy:true}},
 year:'four',
 /* Who fires AP when only "support" has it: the guns and rifles that fire at range. */
 support:{MG:1,MARKSMAN:1,SNIPER:1,ANTIMAT:1},
 /* A round's class by its muzzle energy (J): what a man calls it. Under 2 kJ a 5.56 or 5.45, left as ball (above). */
 cls:{small:2000,rifle:4500,mag:10000},
 /* What a man is taught each round does to a frame's plate: its share of the rating (the phase-2 contract). */
 share:{ap:.6,api:.6,slap:.4,plasma:.45},
 /* The SLAP: M903's tungsten dart, 1,200 m/s, the dart and its sabot about 23.5 g (EST), and a long thin dart keeps its
    speed far better than a 12.7 slug (drag EST). Its flight is its own: the rifle is laid for the dart. */
 slap:{speed:1200,mass:.0235,drag:.00035},
 /* Who was shown: the year's share times this by his training (from `base` untrained to base+per at 1), so the drill
    reaches the trained men first and the poorest last. */
 taught:{base:.4,per:1.2},
 /* What a hole in each place does, against what the man was told (a share of a frame taken out of the fight, for one
    round through; EST). The S3's skull is the end of it; an S5's or S7's only blinds it (the net still sees for it); a
    knee puts a frame on its belly; an elbow costs it an arm; through the chest a third of the rounds meet the core.
    A hound's turret is its only weapon; its hull is its chest; a leg is one of four; a lens one of six. */
 worth:{head3:1,head:.4,knee:.4,elbow:.3,chest:.3,turret:.45,hull:.25,leg:.15,sensor:.06},
 /* The places, as a man sees them on a frame standing 1.85 m (wide, high, m): the head, a knee's housing, an elbow's,
    the chest plate; a hound's turret, a leg, a lens. */
 size:{head:[.23,.29],knee:[.16,.1],elbow:[.15,.08],chest:[.39,.57],turret:[.5,.25],leg:[.14,.45],sensor:[.07,.07]},
 ramp:[.9,.2],                    // a plate as it is now lies within ±10% of what he was told: through from .9 to 1.1
 /* Taking up a frame's gun. A man weighs his rifle against one once he has a reason to: `stops` rounds from his gun,
    his own or his section's mates' with the same gun, seen stopped by frames this battle (what he has seen his rifle do
    to a frame he does not forget in two minutes), or the drill, if he was shown how a frame is built. His rifle is
    worth what he believes of it: the share of its rounds that get through, from an even start. What he was told counts
    as `taughtAs` rounds' worth of it (his round's energy at `range` m against the chest of each series, in the year's
    mix, as the aim above reads it), and every round his section has seen land moves it from there: a man told his
    5.56 ball sparks off a chest believes it before he has fired, and one whose AP has been going in believes that. A
    Lance or a Spike is worth what he believes it does to a frame: shown, he knows; not shown, he has only seen what the
    bolts do to his own side. He goes for it when it is worth `margin` more than his rifle, less `walk` for each reach's
    worth of ground between him and it. How far he goes is the danger he knows of, as kit.js's reach is: 3 m under
    fire, 12 with an enemy in sight, 30 while his section has seen the enemy or been shot at in the last `quiet` s; after
    that, the lull, `lull` m (about a minute's walk: the fight has moved off or is over). He goes only for a gun he knows
    is there: one he can see, or one his section saw fall (or saw its frame go down, where the gun fell later). On his
    way he gives it up when the danger he knows of shrinks his reach below the walk left, or when `stuck` s have passed
    without his getting any nearer. He looks every `every` s. `know` how well he knows its controls (hands.js's pickup
    check); `heavy` what a man carrying a 12.7 believes of it at the least. */
 pick:{stops:2,taughtAs:4,range:100,margin:.2,walk:.2,every:2,near:1.6,heavy:.8,quiet:30,lull:100,stuck:20,
  worth:{p9lance:[.6,.85],spike127:[.55,.75]},know:{shown:.85,base:.1,per:.4}},
 /* In a man's hands. The Lance: 9 kg with its cell under the receiver, steady braced on a knee or the ground, not off
    the shoulder standing (spread, standing), and slower onto each new mark (aim). The Spike: no bipod, a frame's rifle
    fired off the arm, with nothing in it made for a man's shoulder; lying it is still wild (spread ×2), off the ground
    worse, and he has to get back on the mark after every shot (pause). The M107 off its bipod. */
 hand:{lance:{stand:1.3,aim:1.4},spike:{spread:2,up:1.5,pause:1.5},m107:{offBipod:1.6}},
 stats:null
};
S.foundryMenModel=MEN;
/* The guns of the works a man may take up. Never the M-6: sixteen kilograms of gun, a 25 kg drum it feeds from and its
   motor's battery, and fifty rounds a second push back with about 400 N, which a 175 kg frame leans into and a man is
   thrown off his feet by. Nobody picks one up to use it (kit.js's own rule, no long gun fed from more than 40, says so
   too). */
const FRAME_GUN     ={p9lance:1,spike127:1};
const NONE=Object.freeze({ap:'none',amr:'none',taught:0,apHeavy:false});
const ROLES     ={RIFLE:1,MG:1,MARKSMAN:1,SCOUT:1,MEDIC:1,ENGINEER:1,SUPPLY:1,BREACHER:1,SNIPER:1,ANTIMAT:1};

/* ---- the battle's year, and who is on which side -------------------------------------------------------------------- */
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function hash01(sim     ,tag     ,id     ){return(hash((sim.operationSeed||sim.seed||1)+':'+tag+':'+id)%100000)/100000;}
/* One side is the Foundry and the other is men: the only battle anything here does anything in. */
function menBattle(sim     ){const K=sim.factionKeys;return !!K&&(K[0]==='machines')!==(K[1]==='machines');}
function clean(h     ,into     ){
 if(!h||typeof h!=='object')return into;
 if(h.ap==='none'||h.ap==='support'||h.ap==='all')into.ap=h.ap;
 if(h.amr==='none'||h.amr==='platoon'||h.amr==='section')into.amr=h.amr;
 if(typeof h.taught==='number'&&isFinite(h.taught))into.taught=clamp(h.taught,0,1);
 if(typeof h.apHeavy==='boolean')into.apHeavy=h.apHeavy;
 return into;
}
/* Should machines-era.js not be loaded (a page or a test without it), the year from the settings (`foundryYear`, 'four'
   when unset) and the men's own (`menKit[team]`, `taught` in percent), as that file reads them. */
function localEra(sim     ){
 const St=S.settings||{},y=MEN.years[St.foundryYear]?St.foundryYear:MEN.year,hand=St.menKit||{},men     ={};
 for(const t of [0,1]){
  const h=hand[t]&&typeof hand[t]==='object'?{...hand[t]}:{};
  if(h.taught!=null)h.taught=Number(h.taught)/100;
  men[t]=clean(h,{...MEN.years[y]});
 }
 return{year:y,men,local:true};
}
function eraOf(sim     ){
 if(sim._menEra)return sim._menEra;
 let e=null;
 if(typeof S.foundryEra==='function'){try{e=S.foundryEra(sim);}catch(err){e=null;}}
 if(!e||!e.men)e=localEra(sim);
 const K=sim.factionKeys||[],men     ={};
 for(const t of [0,1])men[t]=K[t]==='machines'||K[1-t]!=='machines'?NONE:clean(e.men[t],{...NONE});
 return sim._menEra={year:e.year||MEN.year,men,local:!!e.local};
}
function menOf(sim     ,team     ){const e=eraOf(sim);return e.men[team]||NONE;}
P.foundryMenEra=function(){return this._menOn?eraOf(this):null;};

/* ---- the battle's own record, kept beside it ------------------------------------------------------------------------ */
function stateOf(sim     ){
 return sim._men||(sim._men={amr:new Set(),taught:new Map(),rec:new Map(),look:new Map(),took:new Set(),lists:new WeakMap(),
  sec:new Map(),known:new Map(),outSeen:new Map(),going:new Map()});
}
/* A section's own: when it last saw the enemy or was shot at, and what its rounds have been seen to do to frames, by
   gun (the men beside him with the same rifle see the same sparks). */
function secOf(M     ,key     ){let q=M.sec.get(key);if(!q)M.sec.set(key,q={seen:-1e9,rec:new Map()});return q;}
P.menStats=function(){
 const St=this.mechStats?this.mechStats():(this._menStatsAlone??={});
 return St.men??={year:null,m107:{issued:0,fired:0},fired:{ap:0,api:0,slap:0},taught:{shown:0,not:0},
  aim:{shown:{},not:{}},onFrames:{},pickups:{p9lance:0,spike127:0},pickShown:0,pickNot:0,goneFor:0,goneLull:0,gaveUp:0,
  discards:0,cells:0,cellWalks:0,bolts:0,boltHits:0,houndGunsKept:0};
};

/* ---- each man's round ------------------------------------------------------------------------------------------------ */
function energyOf(w     ){return .5*(w.mass||0)*(w.speed||0)*(w.speed||0);}
/* Which flag his rounds carry, from his side's issue and his gun: null for ball, 'ap', 'api', or 'apislap' (the M107's
   mixed magazine). Kept by gun, as it is asked every shot. */
function flagsOf(sim     ,u     ){
 const m=menOf(sim,u.team);if(m.ap==='none'&&!m.apHeavy)return null;
 const w=W[u.weaponId];
 if(!w||w.plasma||w.foundry||w.explosive||w.natures||w.pistol||u.weapon==='AT'||u.weapon==='GRENADIER')return null;
 const E=energyOf(w);
 if(E<MEN.cls.small)return null;
 const support=!!MEN.support[u.weapon]||u.weaponId==='m107';
 if(E>=MEN.cls.mag){
  /* The 12.7. With the heavy issue, API, and the M107's magazines loaded SLAP and API in turn: what is scarce goes where
     each round is aimed, and the dart's hole is where the next round's incendiary goes. Before it, AP (M2) to whoever
     has AP. */
  if(m.apHeavy)return u.weaponId==='m107'?'apislap':'api';
  return m.ap==='all'||m.ap==='support'&&support?'ap':null;
 }
 return m.ap==='all'||m.ap==='support'&&support?'ap':null;
}
/* Its share of a frame's plate, as he was told it. */
function shareOf(sim     ,u     ,w     ){
 if(w&&w.plasma)return MEN.share.plasma;
 const f=flagsOf(sim,u);
 return f==='ap'?MEN.share.ap:f==='api'||f==='apislap'?MEN.share.api:1;
}
/* A round's class and nature as the counts name them. */
function kindOf(p     ){
 if(p.kind==='fragment')return'fragment';
 if(p.kind==='rocket')return'rocket';
 if(p.plasma)return'bolt (men)';
 const E=.5*(p.mass||0)*(p.muzzle||0)*(p.muzzle||0);
 const c=E<MEN.cls.small?'5.56':E<MEN.cls.rifle?'7.62':E<MEN.cls.mag?'.338':'12.7';
 return c+' '+(p.slap?'SLAP':p.api?'API':p.ap?'AP':'ball');
}
P.menRoundShare=function(u     ){if(!this._menOn||!u||u.mech)return 1;return shareOf(this,u,W[u.weaponId]);};

/* ---- who was shown ---------------------------------------------------------------------------------------------------- */
function shown(sim     ,u     ){
 const M=stateOf(sim);let k=M.taught.get(u.id);if(k!==undefined)return k;
 const m=menOf(sim,u.team);
 if(m.taught>0){
  const p=sim.ensurePerson?sim.ensurePerson(u):null,tr=p&&p.training!=null?clamp(+p.training,0,1):.5;
  k=hash01(sim,'taught',u.id)<m.taught*(MEN.taught.base+MEN.taught.per*tr);
 }else k=false;
 M.taught.set(u.id,k);
 const St=sim.menStats();if(k)St.taught.shown++;else St.taught.not++;
 return k;
}
P.menShown=function(u     ){return !!(this._menOn&&u&&!u.mech&&shown(this,u));};

/* ---- the M107's issue ------------------------------------------------------------------------------------------------ */
/* Who carries it: in each platoon (three sections, as the command net counts them) or each section, its marksman or
   sniper with the lowest number by the battle's seed; with neither, a rifleman by the same rule. */
function rifleman(u     ){return !u.mech&&!u.vehicle&&!u.zombie&&!u.civilian&&!u.civ&&!u.police&&!u.noFirearm&&!u.editorRemoved&&u.squad!=='HORDE'&&!!ROLES[u.weapon];}
function loadM107(sim     ,u     ){
 const w=W.m107,n=Math.round(w.reserve/w.magazine);
 u.magazines=Array.from({length:n},()=>({rounds:w.magazine,size:w.magazine}));
 u.rounds=w.magazine;
 if(sim.syncReserve)sim.syncReserve(u);
}
function issueM107(sim     ,only      ){
 const M=stateOf(sim),St=sim.menStats();
 for(const t of [0,1]){
  const m=menOf(sim,t);if(m.amr==='none')continue;
  /* Only the sections: a drone crew (drone-crews.js), the staff and the headquarters are not a platoon's sections (the
     command net leaves the crews out of the company's too), and a 13 kg rifle at the crew site at the back is not
     where the sheet sends it. Counted in, a crew made a platoon of its own and drew a rifle the year does not issue. */
  /* `only`: the sections that came into the battle after it began (Lift after lift 7.5: a lift's), by the same rule */
  const keys       =[];
  for(const q of sim.squads||[])if(q&&q.team===t&&!q.droneCrew&&!q.staff&&!q.hq&&!keys.includes(q.key)&&(!only||only.has(q.key)))keys.push(q.key);
  if(!keys.length&&!only)for(const u of sim.units)if(u.team===t&&u.squad!=null&&!u.droneCrew&&!keys.includes(u.squad))keys.push(u.squad);
  const per=m.amr==='section'?1:3;
  for(let i=0;i<keys.length;i+=per){
   const g=new Set(keys.slice(i,i+per)),men=sim.units.filter((u     )=>u.team===t&&g.has(u.squad)&&!u.droneCrew&&rifleman(u));
   let pool=men.filter((u     )=>u.weapon==='MARKSMAN'||u.weapon==='SNIPER');
   if(!pool.length)pool=men.filter((u     )=>u.weapon==='RIFLE');
   if(!pool.length)continue;
   let best=pool[0],bh=hash01(sim,'m107',best.id);
   for(const u of pool){const h=hash01(sim,'m107',u.id);if(h<bh){bh=h;best=u;}}
   M.amr.add(best.id);
   if(sim.equipWeapon&&sim.equipWeapon(best,'m107')){loadM107(sim,best);St.m107.issued++;}
  }
 }
}
/* Sections that join the battle after it began draw theirs as the first did (Lift after lift 7.5: each lift's). */
P.menIssueM107=function(keys     ){if(this._menOn&&keys&&keys.length)issueM107(this,new Set(keys));};
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){
 const list=baseOptions.call(this,u);
 if(!this._menOn||!u||u.mech||u.vehicle||u.activeSlot==='secondary'||u.kit&&u.kit.gun)return list;
 const M=this._men;if(!M||!M.amr.has(u.id)||list[0]==='m107')return list;
 let out=M.lists.get(list);if(!out)M.lists.set(list,out=['m107'].concat(list.filter((x     )=>x!=='m107')));
 return out;
};

/* ---- setting the battle up ------------------------------------------------------------------------------------------- */
/* Its setup runs inside the seal (machines-setup.js): a layer over the setup, not a wrapper after it. */
S.machineSetupLayer((baseSetup     )=>function(           ...args       ){
 if(this._menOn){this._menOn=false;this._men=null;this._menEra=null;}
 const r=baseSetup.apply(this,args);
 if(MEN.on===true&&menBattle(this)){
  this._menOn=true;this._men=null;this._menEra=null;
  stateOf(this);this.menStats().year=eraOf(this).year+(eraOf(this).local?' (local)':'');
  issueM107(this);
 }
 return r;
});

/* ---- in his hands ------------------------------------------------------------------------------------------------------ */
const baseSpec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need);
 if(!this._menOn||!u||u.mech||u.vehicle||!w||w.unarmed)return w;
 /* A SLAP up the spout: the shot is laid, flown and struck as the dart (the shoot below says which round is next). */
 if(this._menSlap===u&&(S.specNeeds(need,'speed','mass','drag')||S.specNeeds(need,'energy'))){
  const D=MEN.slap;w.speed=D.speed;w.mass=D.mass;w.drag=D.drag;w.energy=.5*D.mass*D.speed*D.speed;
 }
 if(!S.specNeeds(need,'spread')||u.activeSlot==='secondary')return w;
 const id=u.weaponId,H=MEN.hand;let k=1;
 if(id==='p9lance'){if(u.posture==='stand')k=H.lance.stand;}
 else if(id==='spike127')k=H.spike.spread*(u.posture==='prone'?1:H.spike.up);
 else if(id==='m107'&&u.posture!=='prone')k=H.m107.offBipod;
 if(k!==1)w.spread=(w.spread||1)*k;
 return w;
};

/* ---- where he aims ------------------------------------------------------------------------------------------------------ */
/* The share of rounds aimed at the middle of a place w by h that land in it from d metres, his error spread evenly
   over ±s radians each way (as sim.js draws it; zombies.js's shareIn). */
function shareIn(w     ,h     ,s     ,d     ){const e=2*s*d;return Math.min(1,w/Math.max(e,1e-6))*Math.min(1,h/Math.max(e,1e-6));}
function through(E     ,R     ){if(!(R>0))return 1;const A=MEN.ramp;return clamp((E/R-A[0])/A[1],0,1);}
function nearestOf(list     ,m     ){let best=null,bd=Infinity;for(const b of list){const d=Math.hypot(b.x-m.x,b.y-m.y);if(d<bd){bd=d;best=b;}}return best;}
/* Whether a limb still works, as machines.js reads it (legWorks, armWorks): there, its pieces and its joints not broken,
   and its working not stopped. A limb whose loom or motor a round has cut, whose line has bled dry or whose fluid has
   burned hangs on the frame with nothing broken but `fn` (a loom cut down a shin's plating writes nothing else), and
   is already out of the fight: a round put into its knee is a round not put into the knee that still carries it. */
function limbWorks(lb     ){return !lb.lost&&!lb.fn&&lb.upper>0&&lb.lower>0&&lb.root>0&&lb.mid>0;}
/* The places on a frame a man could aim for, each with where it is, how big it looks, the plate in front of it as he
   was told it, and what a hole in it does. Only what still works is worth a round: a knee already broken is not. */
function placesOf(sim     ,u     ,t     ,r     ,m     ){
 const MB=S.machineModel,b=sim.mechBody(t),out=[],Z=MEN.size,V=MEN.worth;
 const g=sim.heightAt?sim.heightAt(t.x,t.y)||0:0,a=t.angle||0,ca=DM.cos(a),sa=DM.sin(a);
 const chest={part:'chest',x:r.x!=null?r.x:t.x,y:r.y!=null?r.y:t.y,z:r.z};
 if(b.form==='hound'){
  const H=MB.hound,T=MB.series[7]||MB.series[b.series],bx=u.x-t.x,by=u.y-t.y,l=Math.hypot(bx,by)||1,c=(bx*ca+by*sa)/l,sn=Math.abs((by*ca-bx*sa)/l);
  const face=Math.abs(c)>=.707?(c>0?'front':'back'):'sideL';
  out.push({...chest,part:'hull',w:Math.abs(c)*H.wid+sn*H.len,h:H.z1-H.z0,R:b.plates[face].rating,V:V.hull});
  if(b.turret&&!b.turret.lost&&b.turret.hp>0)out.push({part:'turret',x:t.x+ca*H.turretAt,y:t.y+sa*H.turretAt,z:g+(H.z1+H.top)/2,
   w:Z.turret[0],h:Z.turret[1],R:b.plates.turret.rating,V:V.turret});
  const legs=[];
  for(const k of ['fl','fr','bl','br']){const lb=b.limbs[k];if(!limbWorks(lb))continue;
   const f=k[0]==='f'?H.legAt.f:-H.legAt.f,s=k[1]==='l'?H.legAt.l:-H.legAt.l;legs.push({x:t.x+ca*f-sa*s,y:t.y+sa*f+ca*s});}
  const lg=nearestOf(legs,m);
  if(lg)out.push({part:'leg',x:lg.x,y:lg.y,z:g+H.z0/2,w:Z.leg[0],h:Z.leg[1],R:T.limb,V:V.leg});
  const lens=[];
  for(let i=0;i<H.sensors.length;i++){if(b.eyes.out[i])continue;const q=H.sensors[i];
   if(q[2]*(bx*ca+by*sa)/l+q[3]*(by*ca-bx*sa)/l<.5)continue;   // a lens that does not look his way is not seen
   lens.push({x:t.x+ca*q[0]-sa*q[1],y:t.y+sa*q[0]+ca*q[1]});}
  const ln=nearestOf(lens,m);
  if(ln)out.push({part:'sensor',x:ln.x,y:ln.y,z:g+H.sensorZ,w:Z.sensor[0],h:Z.sensor[1],R:0,V:V.sensor});
  return out;
 }
 const T=MB.series[b.series],jk=T.jointK??MB.jointK,f=(t.posture==='crouch'?1.25:MB.frame.h)/1.8;
 const bx=u.x-t.x,by=u.y-t.y,l=Math.hypot(bx,by)||1,square=Math.abs((bx*ca+by*sa)/l)>MB.square;
 out.push({...chest,w:Z.chest[0],h:Z.chest[1]*f,R:square?T.plate:T.plate*MB.sideK,V:V.chest});
 if(!b.headOff){
  const hd=b.cpuAt==='skull'?V.head3:b.eyes.left>0?V.head:0;
  if(hd>0)out.push({part:'head',x:t.x,y:t.y,z:g+MB.optic.z*f,w:Z.head[0],h:Z.head[1]*f,R:T.skull,V:hd});
 }
 /* The knee and the elbow nearest him that still work, at their height on the figure (machines.js mechPart's bands). */
 const boxes=sim.bodyVolumes(t),lx=-sa,ly=ca;
 const side=(x     )=>(x.x-t.x)*lx+(x.y-t.y)*ly>=0?'l':'r';
 const working=(x     ,lim     )=>{const lb=b.limbs[side(x)+lim];return !!lb&&limbWorks(lb)&&(lim!=='a'||lb.hand>0);};
 const leg=nearestOf(boxes.filter((x     )=>x.region==='legs'&&working(x,'l')),m);
 if(leg)out.push({part:'knee',x:leg.x,y:leg.y,z:g+.5*f,w:Z.knee[0],h:Z.knee[1]*f,R:T.limb*jk,V:V.knee});
 const arm=nearestOf(boxes.filter((x     )=>x.region==='arms'&&working(x,'a')),m);
 if(arm)out.push({part:'elbow',x:arm.x,y:arm.y,z:g+1.18*f,w:Z.elbow[0],h:Z.elbow[1]*f,R:T.limb*jk,V:V.elbow});
 return out;
}
/* The best place for this man's next round, or null for the chest (the base's own aim). */
function bestPlace(sim     ,u     ,t     ,r     ){
 if(t.posture==='prone')return null;           // lying, a frame is struck by shares (machines.js): its middle it is
 const b=sim.mechBody(t);if(b.halved)return null;
 const w=sim.weaponSpec(u);if(!w||!(w.speed>0))return null;
 const E0=w.energy||energyOf(w),d=Math.max(1,dist(u,t)),E=E0*DM.exp(-2*(w.drag||0)*d)/shareOf(sim,u,w);
 const s=sim.expectedSpread?sim.expectedSpread(u,t):.01;
 const m=sim.muzzleAt?sim.muzzleAt(u):{x:u.x,y:u.y,z:1.5};
 const list     =placesOf(sim,u,t,r,m);
 for(const c of list)c.v=shareIn(c.w,c.h,s,d)*through(E,c.R)*c.V;
 list.sort((a     ,b     )=>b.v-a.v);
 for(const c of list){
  if(!(c.v>0))return null;
  if(c.part==='chest'||c.part==='hull')return null;
  /* he must see it: nothing between his muzzle and it but the frame */
  const hit=sim.ray?sim.ray(m,{x:c.x,y:c.y,z:c.z},null):null;
  if(!hit||hit.o===t)return c;
 }
 return null;
}
const baseAim=P.aimPointFor;
P.aimPointFor=function(u     ,target     ){
 const r=baseAim.call(this,u,target);
 if(!this._menOn||!r||r.z==null||!u||u.mech||u.vehicle||!target||!target.mech||target.dead)return r;
 const k=shown(this,u);
 this._menAim={u,part:r.part==='chest'&&target.form==='hound'?'hull':r.part,shown:k};
 if(!k||r.part!=='chest')return r;
 const c=bestPlace(this,u,target,r);
 if(!c)return r;
 this._menAim.part=c.part;
 return{z:c.z,part:c.part,x:c.x,y:c.y};
};

/* ---- the shot: which round, and what he does with a gun that is not his ---------------------------------------------- */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!this._menOn||!u||u.mech||u.vehicle||!target)return baseShoot.call(this,u,target);
 const id=u.activeSlot==='secondary'?null:u.weaponId,fl=id?flagsOf(this,u):null;
 /* The M107's mixed magazine: SLAP on top, API under it, in turn. */
 const slap=fl==='apislap'&&(u.rounds|0)%2===0&&(u.rounds|0)>0;
 const n0=this.projectiles.length,s0=this.stats.shots,a0=u.aimReady,t=this.time;
 this._menAim=null;
 if(slap)this._menSlap=u;
 try{baseShoot.call(this,u,target);}finally{if(slap)this._menSlap=null;}
 /* A Lance takes longer to settle on a new mark: weapons.js began the aim inside the call. */
 if(id==='p9lance'&&u.aimReady!==a0&&u.aimReady>t)u.aimReady=t+(u.aimReady-t)*MEN.hand.lance.aim;
 const fired=this.stats.shots-s0;
 if(!fired)return;
 const St=this.menStats();
 if(id==='spike127'&&u.cooldown>0)u.cooldown*=MEN.hand.spike.pause;
 if(id==='m107')St.m107.fired+=fired;
 for(let i=n0;i<this.projectiles.length;i++){
  const p=this.projectiles[i];if(p.owner!==u.id||p.kind!=='bullet')continue;
  if(p.plasma){St.bolts++;continue;}
  if(!fl)continue;
  if(fl==='ap'){p.ap=true;St.fired.ap++;}
  else if(fl==='api'||fl==='apislap'&&!slap){p.api=true;St.fired.api++;}
  else{p.slap=true;St.fired.slap++;}
 }
 const A=this._menAim;
 if(target.mech&&A&&A.u===u){const L=St.aim[A.shown?'shown':'not'];L[A.part]=(L[A.part]||0)+fired;}
};

/* ---- what his rounds did ------------------------------------------------------------------------------------------------ */
/* machines.js calls this once a round has met a frame's plate: stopped or through. A man's own record, for what he
   believes of his rifle; and the battle's count by round. */
const baseStruck=P.mechPlateStruck;
P.mechPlateStruck=function(u     ,p     ,hp     ,E     ,stopped     ){
 if(this._menOn&&p){
  const H=this._menHit;if(H&&H.p===p){H.stopped=!!stopped;H.part=hp&&hp.part;}
  const o=typeof p.owner==='number'?this.entity(p.owner):null;
  if(o&&!o.mech&&o.team!==u.team&&p.kind!=='fragment'){
   const M=stateOf(this);let rc=M.rec.get(o.id);if(!rc)M.rec.set(o.id,rc={stopped:0,through:0,last:-1e9});
   if(stopped)rc.stopped++;else rc.through++;
   rc.last=this.time;
   /* ...and his section's, by his gun: the men beside him saw it too. */
   const Q=secOf(M,o.squad??'#'+o.id).rec;let sr=Q.get(o.weaponId);if(!sr)Q.set(o.weaponId,sr={stopped:0,through:0});
   if(stopped)sr.stopped++;else sr.through++;
  }
 }
 return baseStruck.apply(this,arguments);
};
function frameState(sim     ,u     ,b     ){
 return{dead:!!u.dead,lost:b.lost.length,legs:sim.mechLegs(u),arms:sim.mechArms(u),eyes:b.eyes.left,cell:!!b.cell.breached,cpu:!!b.cpu,
  turret:b.turret?b.turret.hp:0};
}
function whatItDid(a     ,z     ){
 if(z.dead)return'destroyed';
 if(z.lost>a.lost)return'limb off';
 if(z.cell&&!a.cell)return'cell breached';
 if(z.legs<a.legs)return'leg stopped';
 if(z.arms<a.arms)return z.arms===0&&a.arms>0&&a.turret>0&&z.turret<=0?'turret out':'arm stopped';
 if(z.eyes<a.eyes)return z.eyes===0?'blinded':'optic out';
 if(z.turret<a.turret)return'turret struck';
 return'into the structure';
}
const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!this._menOn||!u||!u.mech||!p||u.dead||p.stoppedBy||p.training)return baseHit.call(this,u,p);
 const o=typeof p.owner==='number'?this.entity(p.owner):null;
 if(!o||o.mech||o.team===u.team)return baseHit.call(this,u,p);
 const b=this.mechBody(u),before=frameState(this,u,b),was=this._menHit,H={p,stopped:null,part:null};
 this._menHit=H;
 let r;try{r=baseHit.call(this,u,p);}finally{this._menHit=was;}
 if(H.stopped==null)return r;
 const St=this.menStats(),k=kindOf(p),K=St.onFrames[k]||(St.onFrames[k]={hits:0,stopped:0,through:0,did:{}});
 K.hits++;
 if(p.plasma)St.boltHits++;
 if(H.stopped)K.stopped++;
 else{K.through++;const w=whatItDid(before,frameState(this,u,b));K.did[w]=(K.did[w]||0)+1;}
 return r;
};

/* ---- a hound's gun stays on its turret ---------------------------------------------------------------------------------- */
/* kit.js lays a dead man's long gun beside him; a hound's is on its turret, fed from its hull, with no stock or grip for
   a man's hands, and it goes nowhere. Its cells are still in the hull (its pouches), for a man with a Lance to take. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=!!(u&&u.dead),down0=u&&u.kit?u.kit.longDown:null,up=!!(u&&u.alive);
 const r=baseIncap.apply(this,arguments);
 /* Who saw a frame go out of the fight: a frame put out lies where it went down, and when it dies later (its cell
    vented) and its gun falls, nobody has it in sight any more, since a man watches only what is still up. */
 const seers=this._menOn&&u&&u.mech&&up&&!u.alive?new Set():null;
 if(seers){for(const v of this.units)if(v.alive&&!v.mech&&v.team!==u.team&&v.seen&&v.seen.includes(u.id))seers.add(v.squad??'#'+v.id);
  if(seers.size)stateOf(this).outSeen.set(u.id,seers);}
 if(this._menOn&&u&&u.mech&&u.form==='hound'&&!was&&u.dead&&u.kit&&u.kit.longDown!=null){
  const L=this.groundItems,i=L?L.findIndex((x     )=>x.id===u.kit.longDown):-1;
  if(i>=0){L.splice(i,1);const KS=S.kitModel&&S.kitModel.stats;if(KS&&KS.dropped&&KS.dropped.fall>0)KS.dropped.fall--;}
  u.kit.longDown=null;
  this.menStats().houndGunsKept++;
 }
 /* A frame's gun that has just gone to the ground: every section with a man who saw the frame go down knows where it
    lies, whether or not he can see the spot from where he is now. */
 else if(this._menOn&&u&&u.mech&&u.kit&&u.kit.longDown!=null&&u.kit.longDown!==down0){
  const M=stateOf(this),K=new Set(M.outSeen.get(u.id)||[]);
  if(K.size)M.known.set(u.kit.longDown,K);
 }
 return r;
};

/* ---- taking up a frame's gun ----------------------------------------------------------------------------------------------- */
/* As far as kit.js would send him for a gun: the less he sees of the enemy and the less he is shot at, the further. */
function reachFor(u     ){
 const KM=S.kitModel||{look:30,lookSeen:12,lookFire:3};
 if((u.suppression||0)>.5)return KM.lookFire;
 return u.seen&&u.seen.length?KM.lookSeen:KM.look;
}
/* ...and for a frame's gun, further in a lull. Kit's reach is for a man in the fight, and a Lance a section saw fall
   sixty metres off was never gone for: it lay there through the quiet after the fight, when going was safe, because
   the man who wanted it was out of reach whenever the fight was near and still out of reach when it had gone. What he
   knows of the danger is his own eyes and ears and his section's: nobody of theirs has seen the enemy or been shot at
   for `quiet` s, and nothing is coming over him now. */
function pickReach(sim     ,M     ,u     ){
 const P=MEN.pick,R=reachFor(u);
 if(R!==(S.kitModel?S.kitModel.look:30)||(u.suppression||0)>.1)return R;
 const q=M.sec.get(u.squad??'#'+u.id),last=Math.max(q?q.seen:-1e9,u.shotAtAt??-1e9);
 return sim.time-last>=P.quiet?Math.max(R,P.lull):R;
}
/* What a man was shown his gun's round does to a frame's chest at a fighting range: the share of the year's frames
   (by series, in the year's mix) whose chest it gets through, the plates as he was told them. Kept by gun and issue. */
function toldOf(sim     ,u     ){
 const w=W[u.weaponId];if(!w||!(w.speed>0))return 0;
 const M=stateOf(sim),k=u.weaponId+':'+(flagsOf(sim,u)||'ball');
 const T=M.told||(M.told=new Map());let v=T.get(k);if(v!=null)return v;
 const MB=S.machineModel,e=typeof S.foundryEra==='function'?S.foundryEra(sim):null;
 const mix=e&&e.mix||{3:.5,5:.45,7:.05};
 const E=energyOf(w)*DM.exp(-2*(w.drag||0)*MEN.pick.range)/shareOf(sim,u,w);
 v=0;for(const s of [3,5,7])if(mix[s]>0&&MB&&MB.series[s])v+=mix[s]*through(E,MB.series[s].plate);
 T.set(k,v);
 return v;
}
/* What he believes his own gun does to a frame: his section's record with it (his own rounds among them), from what he
   was told if he was shown; null while he has neither `stops` stopped to go on nor the drill, and no reason to put it
   down. */
function beliefOf(sim     ,M     ,u     ){
 const q=M.sec.get(u.squad??'#'+u.id),r=q&&q.rec.get(u.weaponId),sh=shown(sim,u);
 if(!sh&&(!r||r.stopped<MEN.pick.stops))return null;
 let th=r?r.through:0,st=r?r.stopped:0;
 if(sh){const n=MEN.pick.taughtAs,t=toldOf(sim,u);th+=t*n;st+=(1-t)*n;}
 let own=(th+1)/(th+st+2);
 const mine=W[u.weaponId];
 /* a 12.7 everybody knows stops a frame, whatever his own rounds have done so far (a marksman whose first M107 rounds
    missed the plate does not put it down for a Spike) */
 if(mine&&energyOf(mine)>=MEN.cls.mag)own=Math.max(own,MEN.pick.heavy);
 return own;
}
function seesIt(sim     ,u     ,it     ){
 if(!sim.ray)return true;
 return !sim.ray(sim.eyeAt(u,{x:0,y:0,z:0}),{x:it.x,y:it.y,z:(it.z||0)+.15});   // from his eye (operations.js eyeAt)
}
/* Rounds he would have with it: in it, and the cells or boxes still on the wreck beside it. */
function roundsWith(sim     ,it     ){
 let n=it.n|0;
 const o=it.from!=null?sim.entity(it.from):null,w=W[it.weaponId];
 if(o&&!o.alive&&o.magazines&&Math.hypot(o.x-it.x,o.y-it.y)<3&&W[o.weaponId]&&w&&W[o.weaponId].caliber===w.caliber)
  for(const m of o.magazines)n+=m.rounds||0;
 return n;
}
function knowOf(sim     ,u     ){
 const K=MEN.pick.know;if(shown(sim,u))return K.shown;
 const k=sim.skill?sim.skill(u,'handling'):.5;
 return clamp(K.base+K.per*k,0,K.shown);
}
/* The sections that saw a frame's gun fall, for a gun nobody has asked about yet: those watching its frame now, if it
   is still up (a frame whose arm has gone lets its gun fall and fights on), and those who saw it go out of the fight.
   Asked by the first man to look after it lands, within a look's interval of its fall. */
function fellSeen(sim     ,M     ,it     ){
 const K=new Set(it.from!=null&&M.outSeen.get(it.from)||[]),f=it.from!=null?sim.entity(it.from):null;
 if(f&&f.alive)for(const v of sim.units)if(v.alive&&!v.mech&&v.team!==f.team&&v.seen&&v.seen.includes(f.id))K.add(v.squad??'#'+v.id);
 return K;
}
/* He gives up a walk for a frame's gun: back to his section's drill. */
function giveUp(sim     ,M     ,u     ,why     ){
 const g=M.going.get(u.id),id=g?g.id:null;M.going.delete(u.id);
 const it=id!=null&&sim.groundItems?sim.groundItems.find((x     )=>x.id===id):null;
 if(it&&it.claim===u.id)it.claimUntil=0;
 if(u.errand&&u.errand.frameGun===id){u.errand=null;u.slotMoved=true;}
 const St=sim.menStats();St.gaveUp++;(St.gaveUpWhy??={})[why]=(St.gaveUpWhy[why]||0)+1;
}
function menLook(sim     ,u     ){
 const M=stateOf(sim),t=sim.time,g=M.going.get(u.id);
 /* On his way he looks every time he thinks: the moment he is there he takes it up, and the moment the danger he knows
    of shrinks his reach below the walk left he turns back. A walk that has stopped getting him any nearer (no way to
    it, or something keeping him where he is) he gives up, and does not try again at once. */
 if(g&&t-g.at>MEN.pick.stuck){giveUp(sim,M,u,'no nearer');M.look.set(u.id,t+MEN.pick.quiet);return;}
 const going=g?g.id:null;
 if(going==null&&t<(M.look.get(u.id)||0))return;
 M.look.set(u.id,t+MEN.pick.every);
 const Kt=u.kit,A=sim.aftermath;
 /* Not while anything else has him: another errand (a casualty, ammunition, a drone overhead), his hands, a side
    breaking contact. */
 if(!rifleman(u)||u.activeSlot==='secondary'||u.broken||u.dragging!=null||u.carryingFor!=null||u.treating!=null||
  Kt&&(Kt.gun&&FRAME_GUN[Kt.gun]||Kt.hand)||u.errand&&u.errand.frameGun==null||A&&!A.done&&A.loser===u.team){
  if(going!=null)giveUp(sim,M,u,'called away');return;}
 const own=beliefOf(sim,M,u);
 const L=sim.groundItems;
 if(own==null||!L||!L.length){if(going!=null)giveUp(sim,M,u,'gone');return;}
 const R=pickReach(sim,M,u),sh=shown(sim,u)?1:0,key=u.squad??'#'+u.id;
 let best=null,bg=MEN.pick.margin,bd=0;
 for(const it of L){
  if(it.kind!=='long'||!FRAME_GUN[it.weaponId]||it.state==='broken')continue;
  if(it.claim!=null&&it.claim!==u.id&&t<(it.claimUntil||0))continue;
  const d=Math.hypot(it.x-u.x,it.y-u.y);if(d>R)continue;
  const gain=MEN.pick.worth[it.weaponId][sh]-own-MEN.pick.walk*d/Math.max(R,1);
  if(gain<=bg||roundsWith(sim,it)<=0)continue;
  /* he goes only for a gun he knows is there: his section saw it fall, or he sees it now (and then they all know) */
  let K=M.known.get(it.id);
  if(!K)M.known.set(it.id,K=fellSeen(sim,M,it));      // (the scan below has it within a second of its fall)
  if(!K.has(key)){if(!seesIt(sim,u,it))continue;K.add(key);}
  bg=gain;best=it;bd=d;
 }
 if(!best){if(going!=null)giveUp(sim,M,u,'not worth it now');return;}
 if(going!=null&&going!==best.id)giveUp(sim,M,u,'another');
 const St=sim.menStats();
 if(bd<=MEN.pick.near){
  M.going.delete(u.id);
  const H=S.handsHeld?S.handsHeld(u):{long:'hand'},hasLong=!!u.weaponId&&!(Kt&&Kt.longDown!=null)&&H.long!=='none';
  const T=sim.handsStart?sim.handsStart(u,'pickup',{item:best,discard:hasLong,know:knowOf(sim,u),kneel:true,why:'frame'}):0;
  if(T>0){u.path=[];u.errand=null;u.intent='Putting his rifle down for the frame\'s gun';if(hasLong)St.discards++;}
  return;
 }
 /* The walk there is held for as long as it keeps getting him nearer, `stuck` s at a time: kit.js's eight seconds
    were a few metres' worth, and a man sent sixty metres was back in his slot before he was halfway; a fixed time for
    the distance timed out a man who had stopped and gone flat on the way, four metres short. */
 const until=t+MEN.pick.stuck;
 best.claim=u.id;best.claimUntil=until;
 const on=going===best.id?g:null;
 if(on&&bd<on.best-.5){on.best=bd;on.at=t;}
 /* In a lull he walks out upright: crouched, the walk to a wreck sixty metres off took a minute and a half, and the
    fight's end came first. Within kit.js's reach (the fight near) he goes as his drill has him. */
 const lull=R>reachFor(u);
 if(lull&&(!u.stanceOrder||u.stanceOrder==='auto')&&(sim.postureWant?sim.postureWant(u):u.posture)==='crouch')u.posture='stand';
 if(on&&u.path&&u.path.length&&u.errand&&u.errand.frameGun===best.id){u.errand.until=until;return;}
 u.commitUntil=0;
 if(sim.assignTactical)sim.assignTactical(u,{x:best.x,y:best.y},'Going for the frame\'s gun');
 if(u.path&&u.path.length){
  u.errand={until,at:{x:best.x,y:best.y},why:u.intent,frameGun:best.id};
  if(!on){St.goneFor++;if(lull)St.goneLull++;M.going.set(u.id,{id:best.id,best:bd,at:t});}
 }else if(going!=null)giveUp(sim,M,u,'no way');
}
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 baseThink.call(this,u);
 if(!this._menOn||MEN.on!==true||!u||u.mech||!u.alive||u.vehicle||u.zombie)return;
 const Kt=u.kit,M=stateOf(this);
 if(Kt&&Kt.gun&&FRAME_GUN[Kt.gun]){
  if(!M.took.has(u.id)){M.took.add(u.id);const St=this.menStats();St.pickups[Kt.gun]++;if(shown(this,u))St.pickShown++;else St.pickNot++;}
 }
 /* A frame's gun new on the ground: who saw it fall, while they still have its frame in sight (once a second). */
 if(this.time>=(M.scanAt||0)){
  M.scanAt=this.time+1;
  for(const it of this.groundItems||[])if(it.kind==='long'&&FRAME_GUN[it.weaponId]&&!M.known.has(it.id))M.known.set(it.id,fellSeen(this,M,it));
 }
 /* What his section knows of the danger: the last time one of them saw the enemy or was shot at. */
 const q=secOf(M,u.squad??'#'+u.id);
 if(u.seen&&u.seen.length)q.seen=this.time;
 else if(u.shotAtAt!=null&&u.shotAtAt>q.seen)q.seen=u.shotAtAt;
 if(u.incapacitated||u.manual||u.hands){if(M.going.has(u.id)&&!u.hands)giveUp(this,M,u,'called away');return;}
 menLook(this,u);
};

/* ---- its cells, off the wrecks -------------------------------------------------------------------------------------------- */
/* A man with a frame's gun runs low: the man beside him has none of its cells, the boxes in the rear none either. The
   wrecks have them, in their pouches: the nearest within his reach, knelt beside it (kit.js's casualty strip). */
const baseSeek=P.seekAmmunition;
P.seekAmmunition=function(u     ){
 if(!this._menOn||!u||u.mech||!u.kit||!FRAME_GUN[u.kit.gun]||u.activeSlot==='secondary')return baseSeek.call(this,u);
 if(!u.magazines||u.ammoState==='GREEN'||u.manual)return false;
 if(u.treating!=null||u.dragging!=null||u.buildSite||u.hands)return false;
 if(this.time<(u.ammoSeekAt||0))return false;
 u.ammoSeekAt=this.time+4;
 const w=W[u.weaponId],R=reachFor(u);if(!w)return false;
 let body=null,bd=Infinity;
 /* A wreck is a frame that was on the field and is out: dead, or put out (no arm, no turret) with its pouches still on
    it. A frame the battle's size stood down (machines-era.js) was never on the field: not alive, not dead, and not a
    wreck with cells on it for anybody to walk to. */
 for(const v of this.units){
  if(!v.mech||v.alive||v.editorRemoved||!v.magazines||!v.magazines.some((m     )=>m.rounds>0))continue;
  const vw=W[v.weaponId];if(!vw||vw.caliber!==w.caliber||vw.magazine!==w.magazine)continue;
  const d=dist(u,v);if(d<bd&&d<=R){bd=d;body=v;}
 }
 if(!body)return false;
 if(bd<1.4){
  if(this.kitStripStart&&this.kitStripStart(u,body)>0){u.intent='Taking the cells off a wreck';return true;}
  return false;
 }
 u.commitUntil=0;
 if(this.assignTactical)this.assignTactical(u,{x:body.x,y:body.y},'Going to a wreck for its cells');
 this.menStats().cellWalks++;
 return true;
};
const baseStrip=P.stripCasualty;
if(baseStrip)P.stripCasualty=function(taker     ,body     ,limit     ,how     ){
 const n=baseStrip.apply(this,arguments);
 if(this._menOn&&n>0&&body&&body.mech&&taker&&!taker.mech)this.menStats().cells+=n;
 return n;
};
})(typeof globalThis!=='undefined'?globalThis:this);
