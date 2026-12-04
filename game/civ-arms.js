/* GENERATED from src/civ-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* civ-arms.js — the townspeople's guns as Americans keep, carry, fetch and use them (Neighbourhood 6.3, FIRST NIGHT; the
   user: "some civs should have weapons ... as realistic as irl. america").

   What was there: the register gives households their guns and rounds (town-register.js: Pew 2023, 42 % of adults live
   with one, 32 % own one), and group-plan.js lets an owner who is at home, indoors and frightened fetch "a" gun (20-60 s)
   and fire as anybody fires. So in a night almost nobody was ever seen armed, and nobody had one on him in the street.

   1. CARRIED OUT OF THE HOUSE. In 2019 about 16 million US adult handgun owners carried a loaded handgun in the past
      month and about 6 million daily (Rowhani-Rahbar, Gallagher, Azrael & Miller, Am J Public Health 2022, the 2019
      National Firearms Survey); past-month carrying was 33.1 % of handgun owners in shall-issue states, 29.7 % in
      permitless-carry states and 19.7 % in may-issue states, about 31 % over all, so about 52 million owned a handgun and
      11.5 % carried daily. On a given evening a handgun owner has his gun on him with p = daily + (monthly - daily) x one
      evening in four (EST) = 0.164: S.livingParams.civCarryShare, the town's one carry figure (a may-issue town: about
      0.10). A handgun owner is one whose own gun is a handgun (the register's), or who keeps one besides (Pew 2017: 72 %
      of owners have one; 0.48 of those whose own gun is something else, EST arithmetic from the register's 46 %). About
      3.8 % of adults out of doors then have a gun on them. Carrying is 21 and over; in a bar half as often (EST: most
      states forbid carrying while drinking). A sworn officer who lives in the town and is off duty has his pistol on him
      with p 0.6 (EST: department policy; many encourage or require it). A driver who keeps one in the car or truck
      (EST 10 % of owners who drive; a long gun behind the seat one time in three, EST) has it with him when he gets out
      in the middle of this. Concealed, a carried pistol is not seen until it is drawn; a long gun always is.
   2. GETTING THE GUN AT HOME. How it is kept sets the time (Miller & Azrael, JAMA Netw Open 2022, the 2021 National
      Firearms Survey, owners with children: 44.1 % keep all their guns locked and unloaded, 15 % at least one loaded and
      unlocked; without children EST 35 % and 30 %): loaded and unlocked (the nightstand, the closet) 5-15 s; one unlocked
      or loaded but not both (a lockbox, the rounds in a drawer) 15-40 s; locked and unloaded (a safe, the rounds kept
      apart) 40-120 s (all EST: the survey gives no times). A habitual carrier's pistol at home is on the nightstand,
      loaded. Besides group-plan's fright at home, he gets it when one of the infected is at his door or in the house ("someone's
      breaking into my house"), before he goes out to fetch his family, to help, to look, or to leave, and when his
      household holds its house (holdout.js). When one of a household arms, the others at home who know a gun (know-how:
      owners, hunters, veterans, officers; never a child) take the next gun the house has, if it has another.
   3. USING IT. His own shooting: most owners are not good shots (marksmanship 0.25, handling 0.35, EST), hunters better
      with a rifle, veterans and officers better again (EST; even police hit with a fraction of their shots in a gunfight:
      18 % in NYPD gunfights, RAND 2008); composure from his own nerve. He holds his fire unless: it is attacking somebody;
      it is on him (2.5 m); or he has called out to it ("Stop! Stay back! I've got a gun!") and it keeps coming without a
      word, inside the distance he can stand (7 m, longer the more frightened he is: some fire too early) or inside what
      his gun and his hands can hit when he reads it as one of them (S.knowRead: by distance and light, as he believes).
      A person who is called to answers ("Don't shoot! It's me!", 0.9 of the calm, 0.45 of those running in a panic, EST);
      one who does not, coming at him in the dark, may be taken for one of them by a frightened man: that is the
      misreading that kills people. At his first chance to fire some freeze (up to half of the shakiest, 1-5 s, EST).
      One of them that was his wife or his son he may not be able to shoot (0.3 + 0.4 x nerve, more when it is attacking
      somebody, EST): decided once, and said in the log either way. He has the rounds he took from the house's stock
      (hh.rounds), not a soldier's belt. Two things had kept group-plan.js's armed townspeople from ever firing a
      round: outbreak.js's shoot refused every civilian ("the people do not fight"), and a man made by newInfantry
      waits 2 s + 0.17 s for every id before his (sim.js's staggered opening volley: a minute and more for a
      townsman). With this model on, a townsman with his own gun in his hands fires, and his wait is his draw.
   4. POLICE AND ARMED CITIZENS. An officer who sees a man with a gun (a long gun at 35 m, a pistol in a hand at 22 m in
      the light and 10 m in the dark, EST; anybody firing) and has nothing on top of him gives commands: "POLICE! DROP THE
      GUN!", then "Show me your hands!" (police-know.js's commands, a shout every 3.2 s). Deadly force only when the man
      points it at him (aiming, firing, or turned to him with it; a gun held at his side is not pointed), fires at a
      person, or comes at him with it inside 7 m after commands (police-know.js's closing rule), as the law allows
      (Graham v. Connor), after his reaction (0.3-0.6 s, EST). The citizen hears it and decides: with one of them on him
      he cannot put it down; otherwise he complies by his trust and against his fear (0.55 + 0.35 x trust - 0.4 x his
      fear past his nerve, an off-duty officer saying who he is 0.4 more, EST); the first command from behind may turn
      him to the voice with the gun in his hand (0.1 + 0.25 x fear past nerve, EST), and that is a gun pointed at an
      officer. When he has put it down the officer
      comes up, talks to him (6-12 s; an off-duty officer 2-4 s) and lets him pick it up ("Keep it pointed at the
      ground"); that officer then leaves him be, and an armed citizen fires at one of them attacking anybody, an officer
      among them, as he would for anyone.
   5. SEEN. A gun in his hands is drawn in them (gl-world.js reads u.routine.unarmed); a carried pistol only when drawn.
      The person's card (ties.js's S.townPersonCard) says what the house has, how it is kept, what he owns and carries,
      and what he has in his hands; the log says when he arms ("Ray Kowalski takes the shotgun from the hall closet.").

   DICE. Pure hashes of the town's seed and the person (S.livingDice, 0x39000000 + pid, a counter of the model's own), the
   household (0x39800000 + h) or the officer (0x3a000000 + unit id): the person's own dice counter is never drawn.

   S.civArmsModel.on is the switch (S.livingSwitches). It needs group-plan.js's S.groupPlanModel and a town's register;
   off, nothing here runs and every battle is as before, to the bit. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const PARAM=(v     ,unit     ,src     ,tag     )=>({v,unit,src,tag:tag||'SOURCED'});
Object.assign(S.livingParams,{
 civCarryShare:PARAM(.164,'share of handgun owners with a loaded handgun on them when out, on a given evening',
  'Rowhani-Rahbar, Gallagher, Azrael & Miller, Am J Public Health 2022 (2019 National Firearms Survey): about 6 million US adult handgun owners carried daily and 16 million in the past month, about 31 % of handgun owners (33.1 % shall-issue, 29.7 % permitless, 19.7 % may-issue states); daily 0.115 + (0.31 - 0.115) x one evening in four (EST). A may-issue town: about 0.10','EST')
});

const CA=Object.assign(S.civArmsModel||(S.civArmsModel={}),{
 on:true,
 kinds:{handgun:.72,rifle:.62,shotgun:.54},       // Pew 2017: of gun owners, the share owning each
 extraHandgun:.48,                                // (0.72 - 0.46) / (1 - 0.46): the register's own gun is a handgun for 46 % (EST)
 carryAge:21,bar:.5,offDuty:.6,
 car:{share:.10,long:.35},
 storage:{children:{locked:.441,loaded:.15},none:{locked:.35,loaded:.30}},
 fetch:{loaded:[5,15],partial:[15,40],locked:[40,120],second:[5,15]},
 draw:[1.2,2.2],holster:30,quiet:25,
 load:{glock17:[17,1],r870:[5,10],ar15p:[28,1],hunting308:[4,16]},   // in the gun, and spares (magazines; shells for the pump; EST)
 carryRounds:15,
 skill:{none:{m:.15,h:.25},owner:{m:.25,h:.35},hunter:{m:.38,h:.45,rifle:.14},exmil:{m:.52,h:.55,c:.15},police:{m:.58,h:.6,c:.2}},
 freeze:{p:.5,t:[1,5]},
 fight:{base:.35,nerve:.5,train:.3,fear:.3},
 fire:{close:2.5,stand:7,early:15,eff:{handgun:[6,14],shotgun:[14,6],rifle:[15,60]}},
 call:{r:20,person:8,wait:1.5,every:6},
 answer:{calm:.9,panic:.45},
 misread:{r:12,dark:.35,near:4,early:8,p:[.15,.6],max:.7},
 kin:{tie:.7,base:.3,nerve:.4,attacking:.3},
 police:{long:35,hand:{lit:22,dark:10},firing:35,every:3.2,hear:22,point:.35,react:[.3,.6],talk:[6,12],job:[2,4],near:8,approach:5.5,
  comply:{base:.55,trust:.35,fear:.4,job:.4},forget:20},
 turn:{base:.1,fear:.25},
 help:25,
 goOut:['GOTO_KIN','HELP','LOOK','LEAVE','GOTO_POLICE','JOIN'],goAlarm:.3,
 door:{pad:3,heard:6},
 stats:{}
});
S.civArmsModel=CA;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('civArmsModel'))L.push('civArmsModel');}
const regOf=(sim     )=>{const T=sim.town,PP=T&&T.reg&&T.reg.persons;return PP&&!Array.isArray(PP)&&PP.gun&&PP.age?PP:null;};
const on=(sim     )=>CA.on===true&&S.groupPlanModel&&S.groupPlanModel.on===true&&!!sim.town&&!!regOf(sim);
const live=(u     )=>u&&u.alive&&!u.dead&&!u.editorRemoved&&!u.lifted;
const KIND     =[null,'handgun','shotgun','rifle'];
const WEAPON     ={handgun:'PISTOL',shotgun:'SHOTGUN',rifle:'RIFLE'};
const WORD     ={handgun:'pistol',shotgun:'shotgun',rifle:'rifle'};
/* 6.3.2 — the handguns are real ones (pistols.js). His own is S.civHandgunOf's (the town's mix; an off-duty officer's
   duty pistol); one the house has that is nobody's, the town's mix by the house's own die. Each is loaded as it is built:
   a magazine and a spare, or a revolver's cylinder and a few loose rounds (EST). With S.pistolsModel off, the Glock 17
   everybody had. */
const WP=S.weaponProfiles;
const handgunOf=(T     ,pid     )=>S.civHandgunOf?S.civHandgunOf(T,pid,sworn(T,pid)):'glock17';
const houseHandgun=(T     ,h     ,i     )=>S.pistolsModel&&S.pistolsModel.on&&S.pistolPick?S.pistolPick(S.pistolsModel.civil,hhDie(T,h,80+i)):'glock17';
const revolver=(gun     )=>!!(WP[gun]&&WP[gun].revolver);
const loadOf=(gun     )=>CA.load[gun]||(WP[gun]&&WP[gun].pistol?(WP[gun].revolver?[WP[gun].magazine,6]:[WP[gun].magazine,1]):null);
const spareIsRounds=(gun     )=>gun==='r870'||gun==='hunting308'||revolver(gun);   // shells, loose rounds: counted in rounds
/* What to call it in the log and on the cards: a handgun by its name, the rest by their kind. */
const gunWord=(rec     )=>rec.kind==='handgun'&&WP[rec.gun]&&WP[rec.gun].pistol?WP[rec.gun].name:WORD[rec.kind];
const ang=(a     ,b     )=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d);};

/* ---- the model's state: on the town (the card reads it) and the battle ---------------------------------------------- */
function town(sim     ){const T=sim.town;return T.civArms||(T.civArms={byPid:new Map(),hh:new Map(),dn:new Map()});}
P.civArmsStats=function(){return this._caStats||(this._caStats={carriersPromoted:0,drawn:0,holstered:0,fetched:{},armedPeak:0,
 shots:0,shotsAtPersons:0,hitsInfected:0,hitsPersons:0,challenges:0,answered:0,freezes:0,misreadFires:0,kinRefused:0,kinShot:0,
 encounters:0,noted:0,commands:0,complied:0,cannot:0,refused:0,turned:0,cleared:0,policeDeadly:0,citizensHitByPolice:0,helped:0,helpedOfficer:0,noGunLeft:0});};
function armedSet(sim     ){return sim._caArmed||(sim._caArmed=new Set());}
/* A person's own die for this model (never his register counter). */
function die(sim     ,pid     ,k      ){const T=sim.town;if(k!=null)return S.livingDice(T.seed,0x39000000+pid,k);const D=town(sim).dn,n=(D.get(pid)||100)+1;D.set(pid,n);return S.livingDice(T.seed,0x39000000+pid,n);}
const hhDie=(T     ,h     ,k     )=>S.livingDice(T.seed,0x39800000+h,k);
function offDie(sim     ,u     ){u._caN=(u._caN|0)+1;return S.livingDice(sim.town.seed,0x3a000000+u.id,u._caN);}
const span=(a     ,x     )=>a[0]+(a[1]-a[0])*x;
const name=(sim     ,pid     )=>S.townName?S.townName(sim.town,pid):'somebody';
const his=(sim     ,pid     )=>sim.town.reg.persons.sex[pid]?'his':'her';
const he=(sim     ,pid     )=>sim.town.reg.persons.sex[pid]?'he':'she';

/* ---- who has what (pure: the same answers whenever asked) ------------------------------------------------------------- */
const sworn=(T     ,pid     )=>!!(T.reg.persons.skills[pid]&S.townSkills.police);
function ownsHandgun(T     ,pid     ){
 const PP=T.reg.persons;
 if(sworn(T,pid))return true;
 if(PP.gun[pid]===1)return true;
 return PP.gun[pid]>0&&S.livingDice(T.seed,0x39000000+pid,2)<CA.extraHandgun;
}
/* Does he carry when he is out (the habit; where he is changes it: a bar halves it). */
S.civCarries=function(T     ,pid     ,atBar     ){
 const PP=T.reg.persons;
 if(!PP||PP.age[pid]<CA.carryAge||PP.state[pid]>1||!ownsHandgun(T,pid))return false;
 let p=sworn(T,pid)?CA.offDuty:S.livingParam('civCarryShare');
 if(atBar)p*=CA.bar;
 return S.livingDice(T.seed,0x39000000+pid,1)<p;
};
/* The household's guns and how they are kept. */
function house(sim     ,h     ){
 const T=sim.town,C=town(sim);let A=C.hh.get(h);if(A)return A;
 const H=T.reg.households[h],PP=T.reg.persons;
 const kids=H.members.some((j     )=>PP.age[j]<18),st=kids?CA.storage.children:CA.storage.none,d=hhDie(T,h,1);
 const storage=d<st.locked?'locked':d<st.locked+st.loaded?'loaded':'partial';
 const guns=[];
 for(const j of H.members)if(PP.gun[j]>0&&PP.age[j]>=18)guns.push({kind:KIND[PP.gun[j]],owner:j});
 for(const j of H.members)if(sworn(T,j)&&PP.age[j]>=18&&!guns.some(g=>g.owner===j))guns.push({kind:'handgun',owner:j,duty:true});
 for(const j of H.members)if(PP.gun[j]>0&&PP.gun[j]!==1&&PP.age[j]>=18&&ownsHandgun(T,j))guns.push({kind:'handgun',owner:j});
 const K=CA.kinds,tot=K.handgun+K.rifle+K.shotgun;let k=2;
 while(guns.length<Math.min(H.guns,12)){const x=hhDie(T,h,k++)*tot;guns.push({kind:x<K.handgun?'handgun':x<K.handgun+K.rifle?'rifle':'shotgun',owner:-1});}
 for(let i=0;i<guns.length;i++){const g     =guns[i];g.i=i;g.taken=-1;
  g.gun=g.kind==='handgun'?(g.owner>=0?handgunOf(T,g.owner):houseHandgun(T,h,i)):g.kind==='shotgun'?'r870':g.owner>=0&&PP.skills[g.owner]&S.townSkills.hunter||hhDie(T,h,40+i)<.45?'hunting308':'ar15p';}
 A={h,storage,guns,kids};C.hh.set(h,A);return A;
}
S.civArmsHouse=function(sim     ,h     ){return house(sim,h);};
/* The gun he would reach for at home: his own, else the house's next (the shotgun first: the house gun), or null. */
function pickGun(sim     ,A     ,pid     ){
 const free=A.guns.filter((g     )=>g.taken<0);
 return free.find((g     )=>g.owner===pid)||free.find((g     )=>g.owner<0&&g.kind==='shotgun')||free.find((g     )=>g.owner<0)||
  free.find((g     )=>{const PP=sim.town.reg.persons;return PP.tier[g.owner]!==0||PP.state[g.owner]>1;})||null;
}
/* He knows a gun (know-how: owners, hunters, veterans, officers); never a child. */
function knowsGun(T     ,pid     ){const PP=T.reg.persons;return PP.age[pid]>=18&&(PP.gun[pid]>0||sworn(T,pid)||(S.townHasKnowhow?S.townHasKnowhow(T,pid,'firearms'):false));}
/* Can he get a gun at home now: a household with one left he may take. */
function gunAtHome(sim     ,pid     ){
 const T=sim.town,PP=T.reg.persons,h=PP.hh[pid];
 if(h<0||!knowsGun(T,pid))return null;
 const H=T.reg.households[h];if(!H||!(H.guns>0)&&!H.members.some((j     )=>sworn(T,j)))return null;
 return pickGun(sim,house(sim,h),pid);
}

/* ---- his hands: what a man of the register shoots like ------------------------------------------------------------- */
function train(T     ,pid     ){const PP=T.reg.persons,sk=PP.skills[pid],SK=S.townSkills;return sk&SK.police?1:sk&SK.exmil?.7:sk&SK.hunter?.35:PP.gun[pid]>0?.1:0;}
function setHands(sim     ,u     ,kind     ){
 const T=sim.town,PP=T.reg.persons,pid=u.pid,p=sim.ensurePerson?sim.ensurePerson(u):null;
 if(!p||u._caHands)return;u._caHands=true;
 const sk=PP.skills[pid],SK=S.townSkills,K=CA.skill;
 const s=sk&SK.police?K.police:sk&SK.exmil?K.exmil:sk&SK.hunter?K.hunter:PP.gun[pid]>0?K.owner:K.none;
 const j=(die(sim,pid,7)-.5)*.16,m=clamp(s.m+(kind==='rifle'&&s.rifle?s.rifle:0)+j,.05,.9),h=clamp(s.h+j*.5,.05,.9);
 p.skills=p.skills||{};p.skills.marksmanship=m;p.skills.handling=h;p.skills.composure=clamp(.15+.6*PP.nerve[pid]+(s.c||0),.05,.95);
 p.training=clamp((m+h)/2,.1,.9);if(p.skillsAtStart)p.skillsAtStart={...p.skills};
}

/* ---- the gun in his hands, or on him --------------------------------------------------------------------------------- */
/* A record: {pid, kind, gun, src ('carry' | 'car' | 'home'), state ('holstered' | 'drawn' | 'down'), mag, spares, g (the
   house's gun), at}. Put on him (equipped) when he first has it out. */
function rounds(sim     ,pid     ,want     ){
 const T=sim.town,h=T.reg.persons.hh[pid],H=h>=0?T.reg.households[h]:null;
 if(!H)return want;const n=Math.max(0,Math.min(want,H.rounds|0));H.rounds=(H.rounds|0)-n;return n;
}
function equip(sim     ,u     ,rec     ,visible     ){
 const W=S.weaponProfiles[rec.gun];if(!W)return false;
 if(!rec.equipped){
  const prev=u.weapon;u.weapon=WEAPON[rec.kind];u.cvGunList=[rec.gun];
  if(!sim.equipWeapon||!sim.equipWeapon(u,rec.gun)){u.weapon=prev;u.cvGunList=null;return false;}
  const size=rec.gun==='r870'?5:W.magazine;
  u.rounds=Math.min(rec.mag,size);
  u.magazines=[];let left=rec.spare;
  if(W.revolver){if(left>0)u.magazines.push({rounds:left,size:left,loose:true});}   // loose in his pocket (pistols.js loads a round at a time)
  else while(left>0){const n=Math.min(size,left);u.magazines.push({rounds:n,size});left-=n;}
  u.spareMagazines=[];sim.syncReserve?.(u);
  u.noFirearm=false;u.meleeArm=rec.kind==='handgun'?'hands':'butt';
  /* A man made by newInfantry starts with a soldier's staggered first-shot wait, 2 s + 0.17 s for every id before his
     (sim.js: it spreads a battle's opening volleys); a townsman's id runs to the hundreds, and his gun stayed silent for
     a minute or more after he had it in his hands. His wait is his own: the draw, below. */
  u.cooldown=Math.min(u.cooldown||0,.3);
  setHands(sim,u,rec.kind);
  rec.equipped=true;
 }
 u.cvArms=rec;armedSet(sim).add(u.id);
 if(visible){
  if(u.routine)u.routine.unarmed=false;
  u.townArmed={kind:rec.kind,gun:rec.gun,at:sim.time,src:rec.src};
  rec.state='drawn';
 }else{
  if(u.routine)u.routine.unarmed=true;
  u.townArmed=null;rec.state='holstered';
 }
 u.roe='hold';u.roeOrder='hold';
 const st=sim.civArmsStats(),n=armedSet(sim).size;if(n>st.armedPeak)st.armedPeak=n;
 return true;
}
/* Out, from where it was: the draw from concealment, or the gun from the house. */
function bringOut(sim     ,u     ,rec     ,why     ){
 const T=sim.town,pid=u.pid,st=sim.civArmsStats();
 if(!equip(sim,u,rec,true))return false;
 const G=WP[rec.gun],t=span(CA.draw,die(sim,pid))+(G&&G.pistol?G.pistol.drawExtra:0);   // and a safety to sweep off (pistols.js)
 rec.quietAt=sim.time;
 if(rec.src==='home')return true;
 u.cooldown=Math.max(u.cooldown||0,t);st.drawn++;
 if(!rec.drawnOnce){rec.drawnOnce=true;const gw=G&&G.pistol?gunWord(rec):'pistol';
  sim.log?.('TOWN',name(sim,pid)+(rec.src==='car'?' takes the '+gw+' from '+his(sim,pid)+' car':' draws the '+gw+' '+he(sim,pid)+' carries')+(why?': '+why:'')+'.');}
 return true;
}
function holster(sim     ,u     ,rec     ){if(!u.townArmed)return;equip(sim,u,rec,false);sim.civArmsStats().holstered++;}

/* ---- arming at home (group-plan.js's fetch ends here when this model is on) ------------------------------------------ */
const WHERE     ={
 loaded:{handgun:'from the nightstand',shotgun:'from behind the bedroom door',rifle:'from the bedroom closet'},
 partial:{handgun:'from the lockbox by the bed and loads it',shotgun:'from the hall closet and loads it',rifle:'from the closet and finds a magazine'},
 locked:{handgun:'from the safe, and the rounds from where they are kept apart',shotgun:'from the safe in the basement, and the shells from where they are kept apart',
  rifle:'from the gun safe, and a magazine from the shelf'}
};
/* How long his gun takes him, from how it is kept: what group-plan.js's fetch waits when this model is on (null: not here). */
P.civArmsFetchTime=function(u     ){
 if(!on(this)||!u||u.pid==null)return null;
 const rec=town(this).byPid.get(u.pid);
 if(rec&&rec.src!=='home')return span(CA.draw,die(this,u.pid));
 const g=gunAtHome(this,u.pid);if(!g)return span(CA.fetch.loaded,die(this,u.pid));
 const A=house(this,this.town.reg.persons.hh[u.pid]);
 const st=g.owner===u.pid&&S.civCarries(this.town,u.pid,false)&&g.kind==='handgun'?'loaded':A.storage;
 let t=span(CA.fetch[st],die(this,u.pid));
 if(A.guns.some((x     )=>x.taken>=0&&x.taken!==u.pid))t+=span(CA.fetch.second,die(this,u.pid));
 return t;
};
P.civArmsFromHome=function(u     ,why     ){
 const T=this.town,pid=u.pid,C=town(this),st=this.civArmsStats();
 let rec=C.byPid.get(pid);
 if(rec&&rec.src!=='home'){bringOut(this,u,rec,why);return true;}
 if(rec&&rec.equipped){equip(this,u,rec,true);return true;}
 const h=T.reg.persons.hh[pid],A=h>=0?house(this,h):null,g=A?pickGun(this,A,pid):null;
 /* A house with no gun at all is reached only by a scene's or an editor's own call (every fetch in play is for a gun
    the house has): he is handed one, as group-plan.js handed one, with the loads above. */
 if(!g&&(!A||!A.guns.length)){const K=CA.kinds,x=die(this,pid,8)*(K.handgun+K.rifle+K.shotgun);
  const rec2=this.civArmsArm(u,{kind:x<K.handgun?'handgun':x<K.handgun+K.rifle?'rifle':'shotgun',src:'home',visible:true});
  if(rec2){st.fetched.handed=(st.fetched.handed||0)+1;S.groupPlanModel.stats.fetched++;}return !!rec2;}
 if(!g){u.gpNoGun=true;st.noGunLeft++;this.log?.('TOWN',name(this,pid)+' goes for a gun, but there is none left in the house.');return false;}
 g.taken=pid;
 const L=loadOf(g.gun)||[10,0],W=S.weaponProfiles[g.gun],size=g.gun==='r870'?5:W.magazine;
 const carryGun=g.owner===pid&&g.kind==='handgun'&&S.civCarries(T,pid,false);
 const stg=carryGun?'loaded':A.storage;
 const mag=rounds(this,pid,L[0]),spare=rounds(this,pid,spareIsRounds(g.gun)?L[1]:L[1]*size);
 rec={pid,kind:g.kind,gun:g.gun,src:'home',state:'drawn',mag,spare,g:g.i,h,at:this.time,storage:stg};
 C.byPid.set(pid,rec);
 if(!equip(this,u,rec,true)){g.taken=-1;C.byPid.delete(pid);u.gpNoGun=true;return false;}
 st.fetched[why||'home']=(st.fetched[why||'home']||0)+1;
 const S2=S.groupPlanModel.stats;S2.fetched++;S2.armed[g.kind]=(S2.armed[g.kind]||0)+1;
 const whose=g.owner===pid?his(this,pid):g.owner<0?'the':S.townName(T,g.owner).split(' ')[0]+'\'s';
 this.log?.('TOWN',name(this,pid)+' takes '+whose+' '+gunWord(g)+' '+WHERE[stg][g.kind]+(mag+spare?'':' — there are no rounds for it')+(why==='door'?': one of them is at the door.':why==='out'?' before '+he(this,pid)+' goes out.':why==='house'?': the house is arming.':'.'));
 /* The others at home who know a gun take the next one the house has. */
 if(h>=0)for(const j of T.reg.households[h].members){
  if(j===pid||T.reg.persons.tier[j]!==0||!knowsGun(T,j)||C.byPid.has(j))continue;
  const v=this.unitById(T.reg.persons.unit[j]);
  if(!live(v)||!v.civilian||v.townArmed||v.gpFetch||v.hold||v.gpNoGun||!pickGun(this,A,j))continue;
  if(S.townPlaceOf(T,j)!==S.townHomeKey(T,j))continue;
  v.gpFetch={until:this.time+(this.civArmsFetchTime(v)||10),why:'house'};
 }
 return true;
};
/* A gun into his hands (the tests; an editor's spawn tools): kind 'handgun' | 'shotgun' | 'rifle', src 'carry' (on him,
   concealed unless opts.visible) or 'home' (in his hands), loaded as the model loads them. The record, or null. */
P.civArmsArm=function(u     ,opts     ){
 if(!on(this)||!u||!u.civilian||u.pid==null||!(u.pid<this.town.reg.count))return null;
 opts=opts||{};const kind=opts.kind||'handgun',src=opts.src||'carry';
 const gun=kind==='handgun'?handgunOf(this.town,u.pid):kind==='shotgun'?'r870':'ar15p',L=loadOf(gun),size=gun==='r870'?5:S.weaponProfiles[gun].magazine;
 const rec={pid:u.pid,kind,gun,src,state:'holstered',mag:L[0],spare:spareIsRounds(gun)?L[1]:L[1]*size,at:this.time,quietAt:this.time};
 town(this).byPid.set(u.pid,rec);
 return equip(this,u,rec,opts.visible??src!=='carry')?rec:null;
};
const baseArm=P.groupArm;
if(baseArm)P.groupArm=function(u     ){
 if(!on(this)||!u||u.pid==null||!(u.pid<this.town.reg.count))return baseArm.call(this,u);
 return this.civArmsFromHome(u,u.gpFetch&&u.gpFetch.why||(u.hold?'hold':'fright'));
};
/* A household holding its house: the others who know a gun get one too (group-plan.js gives tasks to owners). */
const baseArmUp=P.groupArmUp;
if(baseArmUp)P.groupArmUp=function(H     ,men     ){
 baseArmUp.call(this,H,men);
 if(!on(this))return;
 const T=this.town,PP=T.reg.persons,G=S.groupPlanModel;
 const TG=H.full&&H.full.tg!=null?T.reg.groups[H.full.tg]:null;
 if(!TG||TG.kind!=='household'||H.full.from!=null)return;
 for(const u of men){
  if(u.townArmed||u.pid==null||PP.gun[u.pid]>0||!u.hold||u.hold.task||PP.hh[u.pid]!==TG.hh||!knowsGun(T,u.pid)||!gunAtHome(this,u.pid))continue;
  u.hold.task={kind:'fetch',at:{x:u.x,y:u.y},until:this.time+(this.civArmsFetchTime(u)||G.fetch[1]),phase:'fetch'};
 }
};
/* His gun's list is his gun (the factions' lists do not hold a deer rifle). */
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){if(u&&u.cvGunList&&CA.on===true)return u.cvGunList;return baseOptions.call(this,u);};

/* ---- promotion and demotion: who comes onto the map carrying, and what he takes back --------------------------------- */
const basePromote=P.promote;
if(basePromote)P.promote=function(pid     ,why     ,at     ,walker     ){
 if(!on(this))return basePromote.call(this,pid,why,at,walker);
 const T=this.town,PP=T.reg.persons;
 const trip=PP.tier[pid]===2&&PP.trip[pid]>=0?T.reg.trips[PP.trip[pid]]:null;
 const u=basePromote.call(this,pid,why,at,walker);
 if(!u||u.zombie||!u.civilian)return u;
 const C=town(this);let rec=C.byPid.get(pid);
 if(rec){rec.equipped=false;equip(this,u,rec,rec.state==='drawn'||rec.state==='down'||rec.kind!=='handgun');return u;}
 /* Out of the house: on him if he carries; from the car if he drove and keeps one in it. */
 const key=S.townPlaceOf(T,pid),k=S.townPlaceKind(key),PKS=S.townPlaceKinds;
 if(PP.age[pid]<18||PP.state[pid]>1||k===PKS.dwelling&&key===S.townHomeKey(T,pid))return u;
 const site=k===PKS.site?T.plan.sites[S.townPlaceId(key)]:null;
 const st=this.civArmsStats();
 if(S.civCarries(T,pid,!!(site&&site.kind==='bar'))){
  /* His own handgun, as loaded as he carries it: its magazine or cylinder (15 at most, EST), and three in ten a spare. */
  const gun=handgunOf(T,pid),cap=Math.min(CA.carryRounds,S.weaponProfiles[gun].magazine);
  rec={pid,kind:'handgun',gun,src:'carry',state:'holstered',mag:rounds(this,pid,cap),spare:die(this,pid,6)<.3?rounds(this,pid,cap):0,at:this.time};
  C.byPid.set(pid,rec);u.cvArms=rec;armedSet(this).add(u.id);st.carriersPromoted++;
 }else if(trip&&trip.car&&PP.gun[pid]>0&&die(this,pid,3)<CA.car.share){
  const long=die(this,pid,4)<CA.car.long,kind=long?(PP.gun[pid]===2?'shotgun':'rifle'):'handgun';
  const gun=kind==='handgun'?handgunOf(T,pid):kind==='shotgun'?'r870':PP.skills[pid]&S.townSkills.hunter?'hunting308':'ar15p',L=loadOf(gun);
  rec={pid,kind,gun,src:'car',state:long?'drawn':'holstered',mag:rounds(this,pid,L[0]),spare:0,at:this.time};
  C.byPid.set(pid,rec);
  if(long){equip(this,u,rec,true);this.log?.('TOWN',name(this,pid)+' gets out of '+his(this,pid)+' truck with the '+WORD[kind]+' from behind the seat.');}
  else{u.cvArms=rec;armedSet(this).add(u.id);}
  st.carriersPromoted++;
 }
 return u;
};
const baseDemote=P.demote;
if(baseDemote)P.demote=function(pid     ){
 if(!on(this))return baseDemote.call(this,pid);
 const T=this.town,u=this.unitById(T.reg.persons.unit[pid]),rec=town(this).byPid.get(pid);
 if(u&&rec&&rec.equipped){rec.mag=u.rounds|0;rec.spare=(u.magazines||[]).reduce((s     ,m     )=>s+(m.rounds|0),0);}
 if(u)armedSet(this).delete(u.id);
 return baseDemote.call(this,pid);
};

/* ---- the citizen's own think --------------------------------------------------------------------------------------- */
/* The building he is in (kept on him while he stays in it: buildingWith walks every building of the window). */
function buildingOf(sim     ,u     ){
 const b=u._caB,inB=b&&Math.abs(u.x-b.x)<b.w/2&&Math.abs(u.y-b.y)<b.d/2;
 if(inB)return b;
 return u._caB=sim.buildingWith?sim.buildingWith(u):null;
}
function nearestInfected(sim     ,u     ,r     ,fn      ){
 let best=null,bd=r;
 const look=(z     )=>{if(!z||!z.zombie||!z.alive||z.dead||Math.abs(z.x-u.x)>bd||Math.abs(z.y-u.y)>bd)return;const d=dist(u,z);if(d<bd&&(!fn||fn(z,d))){bd=d;best=z;}};
 if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,r,look);else for(const z of sim.units)look(z);
 return best?{z:best,d:bd}:null;
}
function attackNear(sim     ,u     ,r     ){
 let best=null,bd=r;
 const look=(z     )=>{if(!z||!z.zombie||!z.alive||z.dead||Math.abs(z.x-u.x)>bd||Math.abs(z.y-u.y)>bd)return;const d=dist(u,z);if(d>=bd)return;
  const v=sim.figureAttacking?sim.figureAttacking(z):null;if(!v||v===u)return;if(!(sim.sight&&sim.sight(u,z)))return;best={z,v};bd=d;};
 if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,r,look);else for(const z of sim.units)look(z);
 return best;
}
/* What he makes of a figure, and whether it is coming at him: his memo of it. */
function memo(rec     ,f     ,d     ,t     ){
 const M=rec.fig||(rec.fig=new Map());let m=M.get(f.id);
 if(!m){if(M.size>40){const old=[...M.keys()].slice(0,10);for(const k of old)M.delete(k);}m={d,t,v:0,cmdAt:null,answered:null,fire:null,kin:null};M.set(f.id,m);}
 if(t-m.t>=.3){m.v=(m.d-d)/(t-m.t);m.d=d;m.t=t;}
 return m;
}
function fearOf(u     ){return u.civ?clamp(u.civ.fear||0,0,1):0;}
function nerveOf(sim     ,u     ){return u.civ?clamp(u.civ.nerve??.5,0,1):.5;}
/* A person called to answers, if he can (his own die). */
function answers(sim     ,v     ){
 if(!live(v)||v.incapacitated||v.zombie)return false;
 if(v.police)return true;
 const panic=v.civ&&sim.time<(v.civ.panicUntil||0);
 const p=panic?CA.answer.panic:CA.answer.calm;
 return(v.pid!=null&&sim.town&&v.pid<sim.town.reg.count?die(sim,v.pid):offDie(sim,v))<p;
}
/* The kin decision: one of them that was his own. */
function kinCan(sim     ,u     ,rec     ,z     ,m     ,attacking     ){
 const T=sim.town;if(z.pid==null||!(z.pid<T.reg.count)||!S.townTie)return true;
 const tie=S.townTie(T,u.pid,z.pid);if(tie<CA.kin.tie)return true;
 if(m.kin===null||(attacking&&m.kin===false&&!m.kinAgain)){
  if(attacking&&m.kin===false)m.kinAgain=true;
  const p=CA.kin.base+CA.kin.nerve*nerveOf(sim,u)+(attacking?CA.kin.attacking:0);
  m.kin=die(sim,u.pid)<p;
  const st=sim.civArmsStats(),word=S.townKinWord?S.townKinWord(T,u.pid,z.pid):'family',first=S.townName(T,z.pid).split(' ')[0];
  if(m.kin){st.kinShot++;sim.log?.('TOWN',name(sim,u.pid)+' raises the '+WORD[rec.kind]+' at what was '+his(sim,u.pid)+' '+word+' '+first+'.');}
  else{st.kinRefused++;sim.log?.('TOWN',name(sim,u.pid)+' cannot shoot '+his(sim,u.pid)+' '+word+' '+first+'.');u.intent='Cannot shoot '+his(sim,u.pid)+' '+word;}
 }
 return m.kin;
}
/* His fire distance: what he can stand, longer the more frightened (some fire too early), and what his gun and his hands
   can hit when he reads it as one of them. */
function fireDist(sim     ,u     ,rec     ,asInfected     ){
 const f=fearOf(u),n=nerveOf(sim,u),stand=CA.fire.stand+CA.fire.early*Math.max(0,f-n);
 if(!asInfected)return stand;
 const p=sim.ensurePerson?sim.ensurePerson(u):null,m=p&&p.skills?p.skills.marksmanship??.25:.25,E=CA.fire.eff[rec.kind]||CA.fire.eff.handgun;
 return Math.max(stand,E[0]+E[1]*m);
}
/* Which of the infected he sees he may fire at now (selectTarget's filter for an armed citizen). */
P.civArmsAllowed=function(u     ,visible     ){
 const rec=u.cvArms,T=this.town,now=this.time;
 if(now<(rec.frozenUntil||0))return[];
 const out=[];let view=null,lt=null;
 for(const f of visible){
  if(!f||!f.zombie||!f.alive)continue;
  const d=dist(u,f),m=memo(rec,f,d,now),victim=this.figureAttacking?this.figureAttacking(f):null;
  let ok=false;
  if(victim||d<=CA.fire.close)ok=true;
  else{
   /* Coming at him: closing, or hunting this close (groaning, lunging at whatever is between them). */
   const closing=m.v>.3||f.zs&&f.zs.mode==='HUNT'&&(d<6||f.zs.target&&Math.hypot(f.zs.target.x-u.x,f.zs.target.y-u.y)<4);
   if(closing){
    view=view||S.townView(T,u.pid,T.clock.at0+now);
    const light=this.knowLight?this.knowLight(f):1;
    const rd=S.knowRead?S.knowRead({d,light,attacking:false,groan:!!(f.zs&&f.zs.mode==='HUNT'&&d<12),wounds:!!(f.impactHistory&&f.impactHistory.length||f.lastHit),
     frame:view.frame,bite:view.bite,rise:view.rise}):{as:'UNKNOWN'};
    const asInf=rd.as==='INFECTED';
    const unanswered=m.cmdAt!=null&&now-m.cmdAt>=CA.call.wait;
    if(d<=fireDist(this,u,rec,asInf)&&(asInf||unanswered))ok=true;
   }
  }
  if(ok&&!kinCan(this,u,rec,f,m,!!victim))ok=false;
  if(ok)out.push(f);
 }
 if(out.length&&now-(rec.firedAt??-99)>20&&now-(rec.freezeAt??-99)>20){
  /* His first chance to fire in this fight: some freeze. */
  rec.freezeAt=now;
  const PP=T.reg.persons,tr=train(T,u.pid),p=CA.freeze.p*(1-nerveOf(this,u))*(1-tr);
  if(die(this,u.pid)<p){rec.frozenUntil=now+span(CA.freeze.t,die(this,u.pid))*(1.2-nerveOf(this,u));this.civArmsStats().freezes++;
   u.intent='Frozen, the '+WORD[rec.kind]+' in '+his(this,u.pid)+' hands';return[];}
 }
 return out;
};
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,visible     ){
 if(!u||!u.cvArms||!u.civilian||CA.on!==true||!this.town)return baseSelect?baseSelect.call(this,u,visible):visible[0];
 const ok=this.civArmsAllowed(u,visible||[]);
 if(!ok.length){u.aimTarget=null;return null;}
 return baseSelect?baseSelect.call(this,u,ok):ok[0];
};

/* Before his own think: the fetch triggers, the officer's commands, a man who has put his gun down. True: done. */
P.civArmsPre=function(u     ){
 const T=this.town,PP=T.reg.persons,pid=u.pid,now=this.time,rec=u.cvArms,st=this.civArmsStats();
 /* Called to by somebody with a gun ("Who's there?"): he stops and answers (civArmsPost decides that he does). */
 if(u.civ&&now<(u.civ.caStopUntil||0)){u.path=[];u.posture='stand';u.intent=u.civ.caSay||'"Don\'t shoot! It\'s me!"';return true;}
 if(rec&&rec.state==='down'){
  const cop=rec.cmdBy!=null?this.unitById(rec.cmdBy):null,cmdLive=cop&&live(cop)&&!cop.incapacitated&&now-(rec.cmdAt||-99)<CA.police.forget;
  const z=nearestInfected(this,u,8);
  if(rec.cleared||!cmdLive||z&&z.d<6){
   rec.cleared=false;rec.cmdBy=null;equip(this,u,rec,true);
   u.intent=z?'Picks the '+WORD[rec.kind]+' up: one of them is coming':'Picks the '+WORD[rec.kind]+' back up';
  }else{u.path=[];u.posture='stand';u.roe='hold';u.roeOrder='hold';
   if(cop)u.angle=CinderDMath.atan2(cop.y-u.y,cop.x-u.x);
   u.intent=sworn(T,pid)?'Hands up: "I\'m on the job! Off duty!"':'Hands up: "Don\'t shoot! I live here!"';return true;}
 }
 /* An officer's command, heard. */
 if(rec&&rec.state==='drawn'&&rec.cmd&&rec.cmd.n!==rec.cmdHeard){
  const cop=this.unitById(rec.cmd.by);
  if(live(cop)&&dist(u,cop)<=CA.police.hear){
   const first=rec.cmdHeard==null;rec.cmdHeard=rec.cmd.n;rec.cmdBy=cop.id;rec.cmdAt=now;
   const toCop=CinderDMath.atan2(cop.y-u.y,cop.x-u.x),fear=fearOf(u),over=Math.max(0,fear-nerveOf(this,u));
   const z=nearestInfected(this,u,6,(zz     ,d     )=>d<3||zz.zs&&zz.zs.mode==='HUNT');
   if(first&&ang(u.angle,toCop)>1.75&&die(this,pid)<CA.turn.base+CA.turn.fear*over){
    rec.turnUntil=now+1;u.angle=toCop;u.path=[];u.cooldown=Math.max(u.cooldown||0,1);st.turned++;
    u.intent='Turns to the voice, the '+WORD[rec.kind]+' in '+his(this,pid)+' hand';return true;
   }
   if(z){st.cannot++;u.intent='"I can\'t — it\'s right there!"';}
   else{
    const C=CA.police.comply,p=clamp(C.base+C.trust*PP.trust[pid]-C.fear*over+(sworn(T,pid)?C.job:0),.05,.98);
    if(die(this,pid)<p){
     st.complied++;rec.state='down';u.townArmed=null;if(u.routine)u.routine.unarmed=true;u.roe='hold';u.roeOrder='hold';u.fireAt=null;u.path=[];
     this.log?.('TOWN',name(this,pid)+' puts the '+WORD[rec.kind]+' down: '+(sworn(T,pid)?'"I\'m on the job! Off duty!"':'"Okay! Okay! Don\'t shoot!"'));
     u.intent='Puts the '+WORD[rec.kind]+' down, hands up';return true;
    }
    st.refused++;u.intent='Keeps the '+WORD[rec.kind]+': "They\'re out there!"';
   }
  }
 }
 if(rec&&now<(rec.turnUntil||0)){const cop=this.unitById(rec.cmdBy);if(cop)u.angle=CinderDMath.atan2(cop.y-u.y,cop.x-u.x);u.path=[];return true;}
 /* The triggers at home: one of them at the door or in the house; going out; the house arming (group-plan.js's fetch). */
 if(!rec&&!u.townArmed&&!u.gpFetch&&!u.gpNoGun&&!u.hold&&PP.age[pid]>=18&&now>=(u._caLook||0)){
  u._caLook=now+1;
  const home=S.townHomeKey(T,pid);
  if(home>=0&&S.townPlaceOf(T,pid)===home&&this.indoors&&this.indoors(u)&&gunAtHome(this,pid)){
   const plan=S.townOptionName?S.townOptionName(PP.plan[pid]):'';
   let why=null;
   const b=buildingOf(this,u);
   if(b){const pad=CA.door.pad,z=nearestInfected(this,u,Math.max(b.w,b.d)/2+pad+4,(zz     ,d     )=>Math.abs(zz.x-b.x)<b.w/2+pad&&Math.abs(zz.y-b.y)<b.d/2+pad&&(d<CA.door.heard||zz.zs&&(zz.zs.mode==='HUNT'||zz.zs.mode==='ALERT')));
    if(z&&z.d>4)why='door';}
   if(!why&&CA.goOut.includes(plan)&&S.townView(T,pid,T.clock.at0+now).alarm>CA.goAlarm)why='out';
   if(why){const t=this.civArmsFetchTime(u);if(t!=null){u.gpFetch={until:now+t,why};u.path=[];u.intent=why==='door'?'Somebody is at the door: getting the gun':'Getting the gun before going out';return true;}}
  }
 }
 /* A carried pistol: drawn when he decides to fight; put away when it is quiet. */
 if(rec&&(rec.state==='holstered')&&now>=(rec.lookAt||0)){
  rec.lookAt=now+.5;
  const z=nearestInfected(this,u,15,(zz     ,d     )=>d<CA.fire.close+.5||this.sight&&this.sight(u,zz));
  const a     =z?null:attackNear(this,u,20);
  if(z||a){
   const zz=z?z.z:a.z,m=memo(rec,zz,dist(u,zz),now);
   if(m.fight==null){const F=CA.fight,p=clamp(F.base+F.nerve*nerveOf(this,u)+F.train*train(T,pid)-F.fear*fearOf(u),.1,.95);m.fight=die(this,pid)<p;}
   if(m.fight||z&&z.d<CA.fire.close+.5){bringOut(this,u,rec,a?'one of them is on '+(a.v.civilian?'somebody':'an officer'):'one of them is coming at '+(PP.sex[pid]?'him':'her'));rec.stand=!!m.fight;}
  }
 }
 return false;
};
/* After his own think: hold his ground, help, call out to what is coming, fire at a figure he takes for one of them,
   put the pistol away when it is quiet. */
P.civArmsPost=function(u     ){
 const rec=u.cvArms;if(!rec||rec.state!=='drawn'||!live(u)||u.incapacitated)return;
 const T=this.town,pid=u.pid,now=this.time,st=this.civArmsStats();
 const z     =nearestInfected(this,u,CA.quiet);
 if(z)rec.quietAt=now;
 if(rec.src==='carry'&&now-(rec.quietAt??now)>CA.holster&&!rec.cmdBy){holster(this,u,rec);return;}
 /* Help: one of them attacking somebody he can see. */
 if(u.roe==='hold'&&(u.rounds||0)+(u.reserveRounds||0)>0){
  const a     =attackNear(this,u,CA.help);
  if(a){if(this.perceive)this.perceive(u);u.roe='free';u.roeOrder='free';if(!rec.helping||rec.helping!==a.z.id){rec.helping=a.z.id;st.helped++;if(a.v.police)st.helpedOfficer++;}}
 }
 /* Fight or flight, once for each of them that comes into his sight within 15 m with the gun in his hands: his nerve, his
    training and his fear (the carried pistol's draw asks the same). */
 if(z&&z.d<15&&!u.hold&&!u.gpWd){
  const m=memo(rec,z.z,z.d,now);
  if(m.fight==null&&this.sight&&this.sight(u,z.z)){const F=CA.fight,p=clamp(F.base+F.nerve*nerveOf(this,u)+F.train*train(T,pid)-F.fear*fearOf(u),.1,.95);m.fight=die(this,pid)<p;}
  if(m.fight!=null)rec.stand=m.fight;
 }
 /* Holding his ground with it out, until it is on him. */
 if(rec.stand&&z&&z.d>3&&!u.hold&&!u.gpWd){u.path=[];u.posture='stand';u.angle=CinderDMath.atan2(z.z.y-u.y,z.z.x-u.x);u.intent='Stands '+his(this,pid)+' ground with the '+WORD[rec.kind];}
 /* Figures coming at him: he calls out once to each; a person answers; one that does not, in the dark, may be taken for
    one of them. */
 if(now<(rec.callAt||0))return this.civArmsFireAt(u,rec);
 rec.callAt=now+.5;
 const R=CA.call.r;let best     =null,bd=R,bm=null;
 const fear=fearOf(u),over=Math.max(0,fear-nerveOf(this,u));
 const PP=T.reg.persons,myG=PP.group[pid];
 /* Indoors, what he calls out to is somebody in the house with him or at his door, not people in the street. */
 const myB=this.indoors&&this.indoors(u)?buildingOf(this,u):null;
 const consider=(v     )=>{
  if(!v||v===u||!live(v)||v.vehicle||v.police||v.team!==u.team&&!v.zombie)return;
  if(Math.abs(v.x-u.x)>bd||Math.abs(v.y-u.y)>bd)return;
  /* Those he is with (his household, his group) he knows: nobody calls out to his wife coming into the room. */
  if(!v.zombie&&v.pid!=null&&v.pid<T.reg.count&&(PP.hh[v.pid]>=0&&PP.hh[v.pid]===PP.hh[pid]||myG>=0&&PP.group[v.pid]===myG))return;
  const d=dist(u,v);if(d>=bd)return;
  if(myB&&d>4&&!(Math.abs(v.x-myB.x)<myB.w/2&&Math.abs(v.y-myB.y)<myB.d/2))return;
  /* A stranger is called to when he is coming at him and close (not a street walking the same way); one of them further. */
  if(!v.zombie&&d>CA.call.person)return;
  /* In the light a man walking up is plainly a man; it is a shape in the dark, or one hurt and staggering, he calls to. */
  if(!v.zombie&&!((v.hp??100)<60||v.injury)&&(this.knowLight?this.knowLight(v):1)>=CA.misread.dark)return;
  const m=memo(rec,v,d,now);if(m.answered||m.v<=(v.zombie?.4:.6)&&!(v.zombie&&v.zs&&v.zs.mode==='HUNT'&&d<8))return;
  if(!(this.sight&&this.sight(u,v)))return;
  best=v;bd=d;bm=m;
 };
 if(this.menNear){const idx=this.menNear(u.x,u.y,R,this._caNear||(this._caNear=[]));for(let i=0;i<idx.length;i++)consider(this.unitById(idx[i]));}
 else for(const v of this.units)consider(v);
 if(z&&z.d<R)consider(z.z);
 if(best){
  const m     =bm;
  if(m.cmdAt==null||now-m.cmdAt>CA.call.every){
   m.cmdAt=now;st.challenges++;
   this.policeSound?.('shout',u.x,u.y,22,u.id,false);
   if(!rec.calledOnce){rec.calledOnce=true;this.log?.('TOWN',name(this,pid)+': "Stop! Stay back — I\'ve got a gun!"');}
   u.intent='"Stop right there! I\'ve got a gun!"';
   if(!best.zombie&&answers(this,best)){m.answered=now;st.answered++;
    if(best.civ){best.civ.caStopUntil=now+2.5;best.civ.caSay='"Don\'t shoot! It\'s me!"';}best.path=[];}
  }else if(!best.zombie&&!m.answered&&m.fire==null&&now-m.cmdAt>=CA.call.wait){
   /* No answer, still coming, in the dark: does he take it for one of them? */
   const light=this.knowLight?this.knowLight(best):1,d=dist(u,best);
   const view=S.townView(T,pid,T.clock.at0+now);
   const hurt=(best.hp??100)<60||!!best.injury;
   const rd=S.knowRead?S.knowRead({d,light,attacking:false,groan:false,wounds:hurt&&light>.3,staggering:hurt,frame:view.frame,bite:view.bite,rise:view.rise}):{as:'UNKNOWN'};
   const dark=light<CA.misread.dark;
   if((rd.as==='INFECTED'||dark&&rd.as==='UNKNOWN')&&d<=CA.misread.near+CA.misread.early*over){
    const M=CA.misread,p=clamp(M.p[0]+M.p[1]*over,0,M.max)*(1-.7*train(T,pid));
    m.fire=die(this,pid)<p;
    if(m.fire){rec.fireAt=best.id;rec.fireUntil=now+3;st.misreadFires++;
     this.log?.('TOWN',name(this,pid)+' fires at a figure coming at '+(T.reg.persons.sex[pid]?'him':'her')+' in the dark'+(best.pid!=null&&best.pid<T.reg.count?': it was '+S.townName(T,best.pid)+'.':'.'));}
   }
  }
 }
 return this.civArmsFireAt(u,rec);
};
P.civArmsFireAt=function(u     ,rec     ){
 const now=this.time;
 if(rec.fireAt==null)return;
 const v=this.unitById(rec.fireAt);
 if(!live(v)||v.incapacitated||now>rec.fireUntil||dist(u,v)>CA.misread.r+4||!(this.sight&&this.sight(u,v))){rec.fireAt=null;if(u.fireAt===v)u.fireAt=null;return;}
 u.fireAt=v;u.roe='free';u.roeOrder='free';u.angle=CinderDMath.atan2(v.y-u.y,v.x-u.x);
};

const inner=P.thinkUnit;
P.thinkUnit=function(u     ){
 /* An officer's deadly force on a man with a gun: his soldier's mind clears fireAt on every think (ai-soldier.js
    firePlan), so it is laid again after it, while it holds. */
 if(u&&u.police&&u.caFire!=null&&CA.on===true){inner.call(this,u);const c=this.unitById(u.caFire);if(live(c)&&!c.incapacitated&&on(this))u.fireAt=c;else u.caFire=null;return;}
 if(CA.on!==true||!u||!u.civilian||u.pid==null||!this.town||!on(this)||!live(u)||u.incapacitated||u.zombie||!(u.pid<this.town.reg.count))return inner.call(this,u);
 if(this.civArmsPre(u))return;
 inner.call(this,u);
 this.civArmsPost(u);
};

/* ---- the officer and the man with a gun ---------------------------------------------------------------------------- */
function gunSeen(sim     ,o     ,c     ,d     ){
 const rec=c.cvArms;if(!rec)return false;
 if(sim.time-(c.shotAt??-99)<1.2&&d<=CA.police.firing)return true;
 if(rec.state==='down')return d<=CA.police.hand.lit;
 if(rec.state!=='drawn'||!c.townArmed)return false;
 if(rec.kind!=='handgun')return d<=CA.police.long;
 const light=sim.knowLight?sim.knowLight(c):1;
 return d<=(light<.35?CA.police.hand.dark:CA.police.hand.lit);
}
/* Is he pointing it at the officer (aiming, firing, or turned to him with it), has he fired at a person, or is he coming
   at him with it after commands (police-know.js's closing rule: 7 m)? One of them on the line short of the officer is what
   he is shooting at, and the officer sees that. A man walking with a gun at his side is not pointing it. */
function threatOf(sim     ,o     ,c     ,g     ){
 const rec=c.cvArms;if(!rec||rec.state!=='drawn')return null;
 if(rec.fireAt!=null&&sim.time-(c.shotAt??-99)<1.2)return'he fired at a person';
 const toO=CinderDMath.atan2(o.y-c.y,o.x-c.x),d=dist(o,c);
 const k=g&&g.prevD!=null&&sim.time-g.prevT>.3?(g.prevD-d)/(sim.time-g.prevT):0;
 if(g&&(g.prevD==null||sim.time-g.prevT>.3)){g.prevD=d;g.prevT=sim.time;}
 if(g&&g.n>=2&&d<=7&&k>.8&&sim.time-g.cmdAt>=1)return'he came at him with the '+WORD[rec.kind]+' after commands';
 const aiming=sim.time<(rec.turnUntil||0)||c.aimTarget!=null||sim.time-(c.shotAt??-99)<1.5;
 if(!aiming||d>25||ang(c.angle,toO)>CA.police.point)return null;
 let between=false;
 const look=(z     )=>{if(between||!z.zombie||!z.alive)return;const dz=dist(c,z);if(dz<d&&ang(CinderDMath.atan2(z.y-c.y,z.x-c.x),toO)<.3)between=true;};
 if(sim.forInfectedNear)sim.forInfectedNear((c.x+o.x)/2,(c.y+o.y)/2,d/2+2,look);
 return between?null:'he pointed the '+WORD[rec.kind]+' at the officer';
}
/* (6.3.3, S.enRouteModel, police-cars.js) On his way to a priority call: one on the board at code 3 that he is not yet
   at, or his car he is going back to or riding in to get there. */
function enRoute(sim     ,o     ){
 const E=S.enRouteModel;if(!E||E.on!==true)return false;
 const sc=sim.sceneOf?sim.sceneOf(o):null,D=sim.dispatch;if(!sc||!D)return false;
 const b=D.board.find((x     )=>x.id===sc.call);if(!b||b.priority==null||b.priority>E.priority||b.state==='CLEARED')return false;
 return o.mountTarget!=null||!!(sim.embarked&&sim.embarked(o))||dist(o,sc.place)>E.arrived;
}
/* ...and a man in his way: on top of him, or beside the next stretch of his route (his car's, riding). */
function inHisWay(sim     ,o     ,c     ){
 const E=S.enRouteModel;if(dist(o,c)<E.close)return true;
 const car=sim.embarked&&sim.embarked(o)&&sim.carOf?sim.carOf(o):null,R=car&&car.police&&car.police.route&&car.police.route.length?car.police.route:o.path||[];
 let px=car?car.x:o.x,py=car?car.y:o.y,gone=0;
 for(let i=0;i<R.length&&gone<E.ahead;i++){const p=R[i];gone+=Math.hypot(p.x-px,p.y-py);px=p.x;py=p.y;if(Math.hypot(c.x-p.x,c.y-p.y)<E.lane)return true;}
 return false;
}
P.civArmsOfficer=function(o     ){
 const st=this.civArmsStats(),K=CA.police,now=this.time;
 const G=o.police.caGun;
 const drop=()=>{if(o.caFire!=null){if(o.fireAt&&o.fireAt.id===o.caFire)o.fireAt=null;o.caFire=null;}o.police.caGun=null;return false;};
 if(o.melee&&o.melee.grappledBy!=null)return drop();
 /* One of them close in front of him comes first (police-know.js's ladder). */
 for(const id of o.seen||[]){const f=this.entity(id);if(f&&f.zombie&&f.alive&&Math.abs(f.x-o.x)<K.near&&Math.abs(f.y-o.y)<K.near&&dist(f,o)<K.near)return drop();}
 const set=armedSet(this);if(!set.size)return drop();
 let c=null,cd=K.long+1;
 const cleared=o.police.caCleared||(o.police.caCleared=new Set());
 /* (6.3.3) On his way to a priority call he deals only with a man who is a threat or in his way; the rest he notes (once
    each, in his log) and goes on. */
 const hurry=enRoute(this,o);
 const matters=(v     ,d     )=>{
  if(!hurry||threatOf(this,o,v,null)||inHisWay(this,o,v))return true;
  const N=o.police.caNoted||(o.police.caNoted=new Set());
  if(!N.has(v.id)){N.add(v.id);st.noted++;S.enRouteModel.stats.noted++;
   this.policeLog?.('GUN',o,'a man with a '+WORD[v.cvArms.kind]+' at '+Math.round(d)+' m, no threat: noted, on to the call',8);}
  return false;
 };
 /* The man he is dealing with he keeps track of through a moment out of sight (a car between them as he comes up). */
 if(G){const v=this.unitById(G.id);
  if(live(v)&&!v.incapacitated&&v.cvArms&&set.has(v.id)&&!cleared.has(v.id)&&dist(o,v)<=K.long+5&&matters(v,dist(o,v))){
   if(this.sight&&this.sight(o,v))G.seenAt=now;
   if(now-(G.seenAt??G.at)<6){c=v;cd=dist(o,v);}
  }}
 let found=false;
 if(!c)for(const id of set){
  const v=this.unitById(id);if(!live(v)||!v.civilian||v.incapacitated||cleared.has(v.id))continue;
  if(Math.abs(v.x-o.x)>cd||Math.abs(v.y-o.y)>cd)continue;
  const d=dist(o,v);if(d>=cd||!gunSeen(this,o,v,d)||!(this.sight&&this.sight(o,v))||!matters(v,d))continue;
  c=v;cd=d;found=true;
 }
 if(!c)return drop();
 let g=G&&G.id===c.id?G:null;
 if(!g){g=o.police.caGun={id:c.id,at:now,seenAt:now,cmdAt:-99,n:0,threatAt:null,talkAt:null};st.encounters++;if(hurry)S.enRouteModel.stats.stopped++;}
 if(found)g.seenAt=now;
 const rec=c.cvArms,d=cd,toC=CinderDMath.atan2(c.y-o.y,c.x-o.x);
 o.angle=toC;
 /* Deadly force, as the law allows it: pointed at him or at somebody, or a shot at a person; after his reaction. */
 const why=threatOf(this,o,c,g);
 if(why){
  if(g.threatAt==null)g.threatAt=now+span(K.react,offDie(this,o));
  if(now>=g.threatAt){
   if(o.caFire==null){st.policeDeadly++;this.policeLog?.('DEADLY',o,'deadly force: '+why+' at '+d.toFixed(1)+' m',6);}
   o.caFire=c.id;o.fireAt=c;
   this.policeErrand?.(o,null,'Engaging: '+why,{for:1});return true;
  }
 }else{g.threatAt=null;if(o.caFire!=null){if(o.fireAt&&o.fireAt.id===o.caFire)o.fireAt=null;o.caFire=null;}}
 /* Commands: a shout every few seconds, which the infected hear too. */
 if(now-g.cmdAt>=K.every&&rec.state!=='down'){
  g.cmdAt=now;g.n++;st.commands++;
  rec.cmd={by:o.id,at:now,n:this._caCmd=(this._caCmd|0)+1};
  this.policeShout?.(o,22,'command');
  this.policeLog?.('GUN',o,g.n<=1?'"POLICE! DROP THE GUN! DROP IT!"':'"DROP THE GUN! SHOW ME YOUR HANDS!"',3);
  this.policeErrand?.(o,null,'Man with a gun: "Police! Drop the gun!"',{for:1.2,posture:'stand'});return true;
 }
 if(rec.state==='down'){
  /* He has put it down: up to him, hands where he can see them, then a word, and he lets him have it back. The man waits
     for him while he is dealing with him. */
  rec.cmdAt=now;rec.cmdBy=o.id;
  /* (6.3.2) Close enough to talk is where his errand lets him stop: police-ai.js's errand is done within 1.4 m of its
     point, so an officer who came to rest 6.6 m off a point 5.5 m short of the man (the old 6.0 m test) stood there
     "approaching" for good, and the man was never let have his gun back. */
  if(d>K.approach+1.5){const k=(d-K.approach)/d;this.policeErrand?.(o,{x:o.x+(c.x-o.x)*k,y:o.y+(c.y-o.y)*k},'Approaching the man: "Keep your hands where I can see them"',{for:1.5});return true;}
  if(g.talkAt==null){g.talkAt=now+span(sworn(this.town,c.pid)?K.job:K.talk,offDie(this,o));this.policeLog?.('TALK',o,'"Who are you? Do you live here?"',8);}
  if(now>=g.talkAt){rec.cleared=true;cleared.add(c.id);st.cleared++;o.police.caGun=null;
   this.policeLog?.('CLEAR',o,'"Okay. Keep it pointed at the ground and stay behind me."',8);return false;}
  this.policeErrand?.(o,null,'Talking to the man with the gun',{for:1.2});return true;
 }
 this.policeErrand?.(o,null,'Man with a gun: covering him, "Drop it!"',{for:1.2,posture:'stand'});
 return true;
};
const basePT=P.policeThink;
if(basePT)P.policeThink=function(u     ){
 if(!on(this)||!u||!u.police)return basePT.call(this,u);
 if(this.civArmsOfficer(u))return;
 return basePT.call(this,u);
};

/* ---- counting: the citizens' shots, and whom they hit; the officers' at citizens ------------------------------------ */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(!u||!u.cvArms||!this.town||CA.on!==true)return baseShoot.call(this,u,target);
 const n0=this.stats.shots,r=baseShoot.call(this,u,target);
 if(this.stats.shots>n0){const st=this.civArmsStats();st.shots+=this.stats.shots-n0;u.cvArms.firedAt=this.time;if(target&&!target.zombie)st.shotsAtPersons+=this.stats.shots-n0;}
 return r;
};
const baseHit=P.applyProjectileHit;
if(baseHit)P.applyProjectileHit=function(v     ,p     ){
 if(!p||p.owner==null||!this.town||CA.on!==true||!v)return baseHit.call(this,v,p);
 const o=this.unitById(p.owner);
 if(!o||!(o.cvArms||o.caFire!=null))return baseHit.call(this,v,p);
 const r=baseHit.call(this,v,p),st=this.civArmsStats();
 if(o.cvArms&&o.civilian){if(v.zombie)st.hitsInfected++;else{st.hitsPersons++;
  if(!v._caHitLogged&&v.pid!=null&&v.pid<this.town.reg.count){v._caHitLogged=true;this.log?.('TOWN',name(this,o.pid)+'\'s round hits '+S.townName(this.town,v.pid)+'.');}}}
 if(o.police&&o.caFire===v.id&&v.civilian){st.citizensHitByPolice++;
  if(!v._caPoliceLogged){v._caPoliceLogged=true;this.log?.('POLICE',(o.police.callsign||'An officer')+' has shot '+(v.pid!=null&&v.pid<this.town.reg.count?S.townName(this.town,v.pid):'a man')+', an armed resident.');}}
 return r;
};

/* ---- the Field Inspector: his guns, through the lines it already asks of a person (talk.js S.talkBeliefLines), first;
   inspect.js itself is not edited here ---- */
const baseBelief=S.talkBeliefLines;
if(baseBelief)S.talkBeliefLines=function(sim     ,u     ){
 const lines=baseBelief.call(this,sim,u);
 if(CA.on!==true||!sim||!u||!u.civilian||u.pid==null||!sim.town||!regOf(sim)||!(u.pid<sim.town.reg.count))return lines;
 const T=sim.town,PP=T.reg.persons,pid=u.pid,rec=T.civArms&&T.civArms.byPid.get(pid),w=(s     )=>PP.sex[pid]?s:s.replace(/\bhis\b/g,'her');
 const out=[];
 if(rec)out.push(w('Gun: the '+gunWord(rec)+(rec.state==='drawn'?' in his hands':rec.state==='down'?' on the ground, hands up':', concealed')+', '+
  (rec.equipped?(u.rounds|0)+(u.reserveRounds|0):rec.mag+rec.spare)+' rounds ('+(rec.src==='carry'?'carried':rec.src==='car'?'from the car':'from the house')+')'));
 else{const g=PP.hh[pid]>=0&&knowsGun(T,pid)?gunAtHome(sim,pid):null;
  if(S.civCarries(T,pid,false))out.push(w('Carries a pistol when out; none on him now'));
  else if(g)out.push(w('A '+WORD[g.kind]+' at home he can get to'));}
 return out.concat(lines);
};

/* ---- the person's card: what the house has, what he owns and carries, what is in his hands ------------------------- */
const baseCard=S.townPersonCard;
if(baseCard)S.townPersonCard=function(T     ,pid     ){
 const lines=baseCard.call(this,T,pid);
 if(CA.on!==true||!T||!T.reg||!T.reg.persons||Array.isArray(T.reg.persons)||!(pid>=0&&pid<T.reg.count))return lines;
 const PP=T.reg.persons,h=PP.hh[pid],H=h>=0?T.reg.households[h]:null;
 if(H&&(H.guns>0||H.members.some((j     )=>sworn(T,j)))){
  const fake={town:T};const A=house(fake,h);
  const kinds     ={};for(const g of A.guns)kinds[g.kind]=(kinds[g.kind]||0)+1;
  const list=Object.entries     (kinds).map(([k,n])=>n>1?n+' '+WORD[k]+'s':'a '+WORD[k]).join(', ');
  lines.push('Guns in the house: '+A.guns.length+' ('+list+'), '+Math.max(0,H.rounds|0)+' rounds; '+
   (A.storage==='locked'?'kept locked and unloaded':A.storage==='loaded'?'one kept loaded and unlocked':'unlocked or loaded, not both'));
 }
 const mine=[],own=[];
 const hg=WP[handgunOf(T,pid)],hn=hg&&hg.pistol?' ('+hg.name+')':'';   // which handgun (pistols.js)
 if(PP.gun[pid]>0)own.push('his own '+WORD[KIND[PP.gun[pid]]]+(PP.gun[pid]===1?hn:''));
 if(PP.age[pid]>=18&&ownsHandgun(T,pid)&&PP.gun[pid]!==1)own.push((sworn(T,pid)?'his duty pistol':'a pistol')+hn);
 const carries=S.civCarries(T,pid,false);
 if(own.length||carries)mine.push((own.length?'Owns '+own.join(' and '):'')+(carries?(own.length?'; ':'')+'carries a pistol when out (concealed)':''));
 const rec=T.civArms&&T.civArms.byPid.get(pid);
 if(rec)mine.push('Armed: '+(rec.state==='drawn'?'the '+gunWord(rec)+' in his hands':rec.state==='down'?'the '+gunWord(rec)+' on the ground, hands up':'a '+gunWord(rec)+', concealed')+
  ' ('+(rec.src==='carry'?'carried':rec.src==='car'?'from the car':'from the house')+')');
 return lines.concat(mine.map(s=>PP.sex[pid]?s:s.replace(/\bhis\b/g,'her')));
};
})();
