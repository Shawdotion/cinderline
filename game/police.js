/* GENERATED from src/police.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — the police side: the department, its officers, what each carries by role, and the
   book its people are written in (LIVING-PLAN §8.3 C; precinct.md §2.6; research: design-work/precinct/police §1-5).

   A town's police are not an army. They are a few officers on a night shift, mostly one to a car, each with what a
   patrol officer carries on his belt and what his car carries in its trunk, trained to talk first, to use the least
   force that will do, to aim at the middle of a man and to wait for the others. None of that is a flag: it is kit as
   data (police-arms.js, police-cars.js), knowledge as evidence (beliefs.js, police-know.js) and procedure as tasks
   (police-ai.js), and what they do on the first night comes out of those against what the infected are.

   THE DEPARTMENT is fictional: the Cinder Falls Police Department, a town's department of the size the staffing ratios
   give (1.6-2.4 sworn per 1,000, about 60 % on patrol, a relief factor of about 4.8-5: police notes §4; LIVING-PLAN
   §14 D3). Nothing here describes a real department.

   WHAT AN OFFICER CARRIES (police notes §1-2; precinct.md §2.6), by role (`kit.byRole`, read in factions.js issueKit):
     PATROL     a 17-round 9 mm duty pistol, 17 + 1 chambered and two spare magazines: 52 rounds (SAPD-309; Madison
                SOP; St Paul GO 202.05); soft armour, NIJ IIIA (about 1,416 J at the face, NIJ 0101.06; HG2 in 0101.07),
                no helmet, no plates; a TASER (81 % of agencies, BJS LPD 2013), OC spray (94 %), an expandable baton
                (87 %); a radio; a tourniquet. The patrol rifle or the pump shotgun stays in the car (police-cars.js).
     SERGEANT   as patrol; a supervisor's car (police-cars.js).
   SWAT, the BearCat and the call-out are Stage 4 (LIVING-PLAN §8.9).

   SKILLS, each moved on its own (`people.skillShift`, applied in factions.js makePerson), EST against infantry of the
   same service: marksmanship -.10 (71 h of academy firearms and a yearly 70 % qualification on static targets,
   BJS-CLETA13), observation +.08 (patrol), discipline +.10 (shoot / no-shoot training), fieldcraft -.12, handling -.05.

   THE SWITCH: S.policeModel.on (listed in S.livingSwitches). Off, no officer is made, the department's kit lever and
   skill shifts are not read, and the shared edits (factions.js, combat-options.js, line-of-fire.js, malfunctions.js)
   take the 6.1 path: 6.1's battles to the bit. The faction and the book are data that nothing reads unless a battle
   names the police; neither is in the armies a player chooses from. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const POLICE     ={
 on:true,
 /* The shift by town (S.livingParams.onDutyShift); a car is single-crewed with this share (one-officer cars are the
    norm: NIJ one- vs two-officer cars; police notes §4). EST. */
 singleCrewed:.75,
 /* Rounds on the belt: the magazine in the pistol plus one chambered, and the spares (police notes §1). */
 belt:{spares:2,chambered:1},
 /* TASER cartridges on the officer (an X2 carries two; EST). */
 taserCartridges:2,
 roles:{
  PATROL:{rank:'PVT',title:'Officer',weapon:'PISTOL'},
  SENIOR:{rank:'CPL',title:'Senior Officer',weapon:'PISTOL'},
  SERGEANT:{rank:'SGT',title:'Sergeant',weapon:'PISTOL'}
 },
 stats:{officers:0}
};
S.policeModel=POLICE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('policeModel'))L.push('policeModel');}

/* ---- the department (a faction: factions.js reads it like any other) ----------------------------------------------- */
const SOFT_IIIA={wear:1,limit:1480,cover:.75};      // NIJ IIIA / HG2: the .44 Magnum test round at the face, about 1,416 J
if(S.factions&&!S.factions.police){
 S.factions.police={
  key:'police',name:'Cinder Falls Police Department',short:'Police',adj:'Police',men:'officers',color:'#26324a',
  line:'A town\'s night shift: a few officers, mostly one to a car, a pistol on the belt and a rifle in the trunk, trained to talk first.',
  about:'The police of a town of tens of thousands: about two sworn officers for every thousand people, six in ten of them on patrol, and on any night a handful on the street, most of them alone in a car. Each carries a 9 mm pistol with two spare magazines, a TASER, pepper spray and a baton, and wears a soft vest that stops a pistol round and no rifle round; the patrol rifle or the shotgun is locked in the car. They are trained to talk before anything else, to use the least force that will do, to shoot at the middle of a man and to wait for the others before they go in — except where people are being killed.',
  expect:['Commands first: noise.','A TASER at a few metres, then two rounds to the body, then the head.','A long gun only after a walk to the car.','A vest that stops pistols and teeth, and nothing above it.','Backup in minutes, the county in tens of minutes.'],
  culture:'western',
  people:{months:30,traits:{discipline:.08,composure:.02,caution:.06,empathy:.05},
   skillShift:{marksmanship:-.10,observation:.08,discipline:.10,fieldcraft:-.12,handling:-.05}},
  kit:{weapons:{PISTOL:'glock17',RIFLE:'ar15p',SHOTGUN:'r870'},
   soft:SOFT_IIIA,nvg:0,headgear:{cap:.45,bare:.55},sidearm:'glock17',
   byRole:{
    PATROL:{soft:SOFT_IIIA,headgear:{cap:.45,bare:.55}},
    SENIOR:{soft:SOFT_IIIA,headgear:{cap:.45,bare:.55}},
    SERGEANT:{soft:SOFT_IIIA,headgear:{cap:.6,bare:.4}}
   }},
  dress:{jacket:'#1f2a3d',trousers:'#1b2332',vest:'#222b3a',pouch:'#161b24',pack:'#1d232c',helmet:'#1d2330',rim:'#2b3342',glove:'#121316',pad:null,boot:'#101113',dark:'#13161b',gloves:.15,pads:0},
  portrait:{skin:[2,3,3,2,2,1,1],beard:.12,uniform:['#1f2a3d','#1a2333']},
  /* Contain: hold a perimeter, wait for the tactical team except where people are being attacked, never trade
     officers for ground (Madison SOP Barricaded Person; ALERRT for the exception). */
  doctrine:{levers:{attackRatio:1.4,push:.6,fire:.85,spacing:1,breakAt:1.1,cover:1.2,recover:1,supportUse:0},
   quarter:1,resolve:.05,keeps:'all',stance:'contain'},
  drones:{use:0,isr:0,drop:0,fpv:0,wing:0,ew:0,fiber:0,cd:{shotgun:0,detector:0,gun:0,poncho:0,cage:0,vew:0},stock:0,remote:0,commercial:0,df:0,idrx:false}
 };
}
/* The book (colours.js reads S.armies for ranks, callsigns and the drawing). Not in S.armyOrder: nobody fights The
   War as a town's police. */
if(S.armies&&!S.armies.police){
 S.armies.police={
  key:'police',name:'Cinder Falls Police Department',
  native:{text:'CFPD',gloss:'what it says on the doors of its cars'},
  official:'City of Cinder Falls Police Department',
  motto:{text:'To protect and to serve',lang:'English',gloss:'The words on the doors.'},
  self:'the department.',
  called:[['The town','the police','or the cops.']],
  from:'The town: officers who live in it or near it, on a shift of ten or twelve hours.',
  history:['A town\'s department, sized to the town by the ratios every department is sized by: about two sworn officers to a thousand people, six in ten on patrol, a relief factor of five for every post that is manned day and night.',
   'Its people are trained in an academy of about twenty weeks, seventy hours of it on firearms, and qualify once a year on a static target at seventy per cent. What they are trained for is people.'],
  fights:['Talks first, then the least force that will do.','Contact and cover: one acts, one watches.','Contains and waits for the tactical team, unless people are being killed.'],
  code:{name:'Use of force',text:'Objective reasonableness (Graham v. Connor): the force a reasonable officer would use, judged at the moment.'},
  naming:'Officers keep their own names; cars go by beat and unit: 2-ADAM-12 is the twelfth car of the second beat.',
  units:{regiments:['Patrol Division'],note:'By beat and unit.',battalion:(r     )=>r,company:(i     )=>'Shift '+'ABCD'[i%4],section:(i     )=>'Unit '+(i+1)},
  ranks:{PVT:{title:'Officer',short:'Ofc',gloss:'',ins:{kind:'none'}},CPL:{title:'Senior Officer',short:'SrOfc',gloss:'',ins:{kind:'chevron',n:1}},
   SGT:{title:'Sergeant',short:'Sgt',gloss:'',ins:{kind:'chevron',n:3}},LT:{title:'Lieutenant',short:'Lt',gloss:'',ins:{kind:'bar',n:1}},
   CPT:{title:'Captain',short:'Capt',gloss:'',ins:{kind:'bar',n:2}}},
  callsigns:{family:['ADAM','LINCOLN'],note:'Beat, letter, unit: 2-ADAM-12. ADAM is a two-officer car, LINCOLN one officer.'},
  flag:{kind:'square',field:'#26324a',mark:'#d9b44a'},
  emblem:'A gold seven-pointed star on navy.',
  camo:{name:'Navy',kind:'plain',colours:['#1f2a3d'],scale:.1,note:'Navy uniform.'},
  tape:null,tapeNote:'None.',
  helmet:{note:'None on patrol. A helmet and a plate carrier in some cars.'},
  vehicle:{hull:'#e8e8e6',turret:'#16191f',marking:'square',mark:'#26324a',note:'White doors and black wings, a lightbar on the roof.'},
  theme:{ink:'#1a2233',accent:'#26324a',soft:'#e3e6ec',paper:'#f4f5f7',mark:'#d9b44a'}
 };
}
const LETTER     ={2:'ADAM',1:'LINCOLN'};
/* A unit's callsign: its beat, ADAM for two officers and LINCOLN for one, and its number. */
S.policeCallsign=function(beat     ,crew     ,n     ){return beat+'-'+(LETTER[crew]||'ADAM')+'-'+n;};

/* ---- officers --------------------------------------------------------------------------------------------------------- */
/* An officer at a point: spec {role ('PATROL', 'SENIOR', 'SERGEANT'), squad (the car's callsign), callsign, car (the
   vehicle id), agency, unit (the police unit row's id), lessons (what he knows, carried from the row), name}. He is a
   man of team 0 of the police faction, issued the kit of his role. Returns the unit, or null with the switch off. */
P.makeOfficer=function(spec     ,at     ){
 if(!POLICE.on)return null;
 spec=spec||{};
 const role=POLICE.roles[spec.role]?spec.role:'PATROL',R=POLICE.roles[role];
 const squad=spec.squad||spec.callsign||'POLICE';
 if(!this.squads.some((q     )=>q.key===squad))
  this.squads.push({key:squad,team:0,type:'PATROL',initial:0,index:this.squads.length,aggression:1,flankSign:this.squads.length%2?1:-1,police:true});
 const u=this.newInfantry(0,R.weapon,squad,this.standable?this.standable(at,.3):at);
 u.kitRole=role;u.kitIssued=false;this.issueKit(u);
 u.police={role,unit:spec.unit??null,callsign:spec.callsign||squad,car:spec.car??null,agency:spec.agency||'town',
  rank:R.rank,title:R.title,taser:{cartridges:POLICE.taserCartridges},oc:1,tourniquets:1,
  task:null,read:{},arrivedAt:this.time,lessons:null};
 u.rank=R.rank;
 /* What he has on his belt: the magazine in the pistol, one chambered, and the spares (ammunition.js keeps them). */
 /* The department's duty pistol (pistols.js: one for the town; the Glock 17 duty pistol with that switch off). */
 const duty=this.policeDutyPistol?this.policeDutyPistol():'glock17';
 this.equipWeapon(u,duty);
 const w=S.weaponProfiles[duty];
 u.rounds=w.magazine+POLICE.belt.chambered;
 u.magazines=Array.from({length:POLICE.belt.spares},()=>({rounds:w.magazine,size:w.magazine}));u.spareMagazines=[];
 this.syncReserve?.(u);
 /* No second pistol: the duty pistol is the gun in his hands until he fetches the long gun, and then it is his
    sidearm (police-arms.js). No grenades, no charges, no smoke. A baton for hands-on. */
 u.sidearm=false;
 u.noGrenades=true;u.grenadeLoad={};u.grenades=0;u.charges=0;u.smokeCharges=0;
 u.meleeArm=S.meleeArms&&S.meleeArms.baton?'baton':undefined;
 u.radio=true;u.radioBattery=1;
 u.roe='free';u.roeOrder='free';u.stanceOrder='auto';u.paceOrder='auto';u.posture='stand';
 /* Who he is, made now (a reader of the battle never makes him: LIVING-PLAN §2.7). */
 {const p=this.ensurePerson?.(u);if(p&&spec.name)p.name=spec.name;}
 if(spec.lessons)u.lessons=JSON.parse(JSON.stringify(spec.lessons));
 /* His own section is his own to fight (the watch commander takes the reins when he wants them). */
 (this.reins??={})[squad]='auto';
 const q=this.squads.find((s     )=>s.key===squad);if(q)q.initial=this.units.filter((v     )=>v.squad===squad&&v.alive).length;
 POLICE.stats.officers++;this._policeBattle=true;this.policeKnowLane?.();
 /* What he believed when he got here (the radio may have told him something on the way). */
 u.police.headAtArrival=this.lesson?this.lesson(u,'head'):null;
 return u;
};
/* A sound the police make (a siren, a shout, a word): a level at a metre to sound-level.js when its model is on (area B;
   the source table there: a siren 128 dB, a shout 90; a word spoken about 30 dB below a shout, EST), and otherwise
   outbreak.js's noise with the reach it would carry at night (LIVING-PLAN Appendix A). */
P.policeSound=function(kind     ,x     ,y     ,reach     ,by     ,quiet     ){
 if(S.soundLevelModel&&S.soundLevelModel.on&&this.soundEvent&&this.soundSourceLevel){
  const s=this.soundSourceLevel(kind,{x,y,indoor:false});
  if(s){if(quiet)s.L1-=30;s.by=by??null;this.soundEvent(s.kind,x,y,s);return;}
 }
 if(this.outbreakNoise)this.outbreakNoise(x,y,reach,kind);
};
P.isOfficer=function(u     ){return !!(u&&u.police&&!u.zombie);};
P.officers=function(){return this.units.filter((u     )=>u.police&&u.alive&&!u.zombie&&!u.editorRemoved);};

/* His callsign on the net is his car's, and his rank is the department's (ai-net.js makes every section leader a
   sergeant; an officer alone in his car is not one). */
const baseCallsign=P.callsign;
if(baseCallsign)P.callsign=function(u     ){
 if(POLICE.on&&u&&u.police&&!u.vehicle){
  const crew=this.units.filter((v     )=>v.police&&v.squad===u.squad&&!v.editorRemoved).sort((a     ,b     )=>a.id-b.id);
  const i=crew.indexOf(u);
  return u.police.callsign+(i>0?' '+'BCDE'[i-1]:'');
 }
 return baseCallsign.call(this,u);
};
const baseRank=P.rankTitle;
if(baseRank)P.rankTitle=function(u     ,form     ){
 if(POLICE.on&&u&&u.police){const R=(S.armies.police.ranks||{})[u.police.rank];if(R)return form==='short'?R.short:R.title;}
 return baseRank.call(this,u,form);
};
/* The department's commander: hold, and never trade officers for ground. */
const baseCmd=P.commanderStance;
if(baseCmd)P.commanderStance=function(team     ){
 const want=baseCmd.call(this,team);
 if(!POLICE.on||!want||!this.factionOf||this.factionOf(team).doctrine.stance!=='contain')return want;
 if(want.key==='aggressive'||want.key==='concentrate')return{key:'hold',why:'containing: the perimeter, not the ground'};
 return want;
};
})();
