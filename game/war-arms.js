/* GENERATED from src/war-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — what every man and every vehicle in the war is carrying, round by round.

   The War 4.0 counted "ammo" in crates of a thousand rounds that fitted any weapon: a section had "3.5",
   a tank fought on the same crates as a rifleman, and a mortar team's bombs were "shells". That is a
   score, not a war. Now a round is a round of something:

     A RIFLEMAN     carries his carbine and the magazines for it — an M4 and eight magazines of thirty
                    5.56 mm on one side, an AK-74 and eight of thirty 5.45 mm on the other — a pistol
                    with three magazines of fifteen 9 mm, and two hand grenades.
     THE GUNNER     a belt-fed gun and its belts: a thousand rounds of 5.56 for the M249, five hundred
                    of 7.62×54R for the PKM.
     THE MARKSMAN   seven magazines of twenty 7.62 NATO for the M110; seven of ten 7.62×54R for the SVD.
     THE GRENADIER  his 40 mm grenades. THE ANTI-TANK MAN his rockets: 84 mm, or PG-7 for the RPG.
     A MORTAR TEAM  its bombs, thirty to a tube as a first load.
     A CARRIER      three hundred rounds for its 30 mm (APFSDS and HEI) and twelve hundred of 7.62 for
                    its coaxial and cupola guns. A TANK forty-two rounds for its 120 mm — twenty-four
                    APFSDS, eighteen HE — and twelve hundred for its machine guns.

   Those loads are the battle simulation's own (arsenal.js, ammunition.js, weapons.js, vehicles.js): a man
   who goes from the war into a fight steps off with the magazines the war says he has, and what he
   fires comes back off the war's count, round for round.

   In the stores it is in crates, because crates are what lorries carry: about a hundred kilos each, which
   is five thousand rounds of 5.56, two thousand two hundred of linked 7.62, sixteen mortar bombs or four
   tank rounds. A side makes and uses its own natures; a dump taken from the other side may be full of
   rounds that fit none of its weapons. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

/* ---- the weapons each side carries, by role ------------------------------------------------------------- */

/* Each side's family (arsenal.js FAMILY): the weapon, the nature it fires, the magazine or belt it takes,
   and how many a man carries besides the one in the weapon (ammunition.js LOAD). Taken from the battle
   simulation when it is loaded, so the two always agree. */
const FALLBACK     ={
 m4a1:{n:'r556',mag:30,name:'M4A1 carbine'},m249:{n:'r556',mag:200,name:'M249 SAW'},m240b:{n:'r762n',mag:100,name:'M240B'},
 m110:{n:'r762n',mag:20,name:'M110 SASS'},launcher:{n:'rk84',mag:1,name:'84 mm launcher'},gl40:{n:'g40',mag:1,name:'40 mm grenade launcher'},
 shotgun:{n:'sh12',mag:7,name:'M1014 shotgun'},sniper338:{n:'r338',mag:5,name:'.338 rifle'},mp5:{n:'r9',mag:30,name:'MP5'},
 ak74:{n:'r545',mag:30,name:'AK-74M'},ak103:{n:'r762k',mag:30,name:'AK-103'},pkm:{n:'r762r',mag:100,name:'PKM'},svd:{n:'r762r',mag:10,name:'SVD'},
 rpg7:{n:'pg7',mag:1,name:'RPG-7'},m9:{n:'r9',mag:15,name:'M9 pistol'}
};
const FAMILY     =[
 {RIFLE:'m4a1',MG:'m249',MARKSMAN:'m110',AT:'launcher',SCOUT:'m4a1',MEDIC:'m4a1',ENGINEER:'m4a1',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'m4a1',SNIPER:'sniper338'},
 {RIFLE:'ak74',MG:'pkm',MARKSMAN:'svd',AT:'rpg7',SCOUT:'ak74',MEDIC:'ak74',ENGINEER:'ak103',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'ak74',SNIPER:'sniper338'}
];
const CARRIED     ={RIFLE:7,MG:4,MARKSMAN:6,AT:3,SCOUT:6,MEDIC:4,ENGINEER:5,PISTOL:3,SUPPLY:8,GRENADIER:7,BREACHER:7,SNIPER:7};
const SPARE     ={SUPPLY:10};
/* The nature each weapon fires, by the caliber the battle simulation gives it. */
const CALIBER_NATURE     ={'5.56×45 mm':'r556','5.45×39 mm':'r545','7.62×51 mm':'r762n','7.62×54R':'r762r','7.62×39 mm':'r762k','9×19 mm':'r9',
 '8.6×70 mm':'r338','12 gauge buckshot':'sh12','40×46 mm HE':'g40'};
function gunInfo(id     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,P=S&&S.weaponProfiles&&S.weaponProfiles[id],F=FALLBACK[id]||FALLBACK.m4a1;
 if(!P)return{...F,id};
 const n=CALIBER_NATURE[P.caliber]||F.n;
 return{id,n,mag:P.magazine||F.mag,name:P.name||F.name};
}
function carriedOf(role     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,L=S&&S.ammunitionLoads;
 const l=L&&(L[role]||L.RIFLE);
 return{carried:l?l.carried:CARRIED[role]||7,spare:l?l.spare||0:SPARE[role]||0};
}
/* The weapon a man of this role on this side carries, and what he steps off with for it. A vehicle's crew
   ('CREW') carry carbines and a few magazines: their fighting is done with the vehicle's guns. */
const ARM_CACHE=new Map(),LOAD_CACHE=new Map();
W.armOf=function(team     ,role     ){
 const key=(team?1:0)+':'+role;
 let a=ARM_CACHE.get(key);if(a)return a;
 const crew=role==='CREW';
 const id=FAMILY[team?1:0][crew?'RIFLE':role]||FAMILY[team?1:0].RIFLE;
 const g=gunInfo(id),c=crew?{carried:3,spare:0}:carriedOf(role);
 a={...g,role,mags:c.carried+1+c.spare,load:g.mag*(c.carried+1+c.spare)};
 ARM_CACHE.set(key,a);return a;
};
/* The role a man fights as: the crew of a vehicle or a lorry as crew, whatever their trade. */
W.fightRole=function(u     ,p     ){const K=W.KINDS[u.kind];return K&&K.vehicle?'CREW':p.role==='MORTAR'?'RIFLE':p.role;};
/* The nature a battle soldier's weapon fires, by its caliber (for reading a fight back). */
W.natureOfWeapon=function(id     ){return gunInfo(id).n;};
/* Everything a man of this role carries: his weapon's rounds, his pistol's, his grenades. */
const SIDEARM={n:'r9',mag:15,mags:3,name:'M9 pistol'};
W.SIDEARM=SIDEARM;
W.manLoad=function(team     ,role     ){
 const key=(team?1:0)+':'+role;
 let out=LOAD_CACHE.get(key);if(out)return out;
 const a=W.armOf(team,role);out={};
 out[a.n]=(out[a.n]||0)+a.load;
 out.r9=(out.r9||0)+SIDEARM.mag*SIDEARM.mags;
 out.hgren=(out.hgren||0)+(role==='RIFLE'||role==='SCOUT'||role==='ENGINEER'?2:1);
 LOAD_CACHE.set(key,out);return out;
};
/* What the vehicle itself carries, besides its crew's own weapons (vehicles.js, weapons.js). */
W.VEHICLE_ARMS={
 carrier:{main:{n:'c30',rounds:300,name:'30 mm cannon',natures:{ap:120,he:180}},coax:{rounds:1200,name:'coaxial and cupola 7.62'}},
 tank:{main:{n:'t120',rounds:42,name:'120 mm gun',natures:{ap:24,he:18}},coax:{rounds:1200,name:'coaxial and roof 7.62'}},
 lorry:null
};
W.coaxNature=(team     )=>team?'r762r':'r762n';
/* A unit's whole first-line load: its fit men's, its vehicle's, and what a mortar team or an anti-tank
   team carries for its tubes besides. */
W.unitLoad=function(war     ,u     ){
 const K=W.KINDS[u.kind];const out     ={};
 const add=(n     ,v     )=>{if(v>0)out[n]=(out[n]||0)+v;};
 for(const id of u.men){const p=war.people[id];if(!p||p.state==='DEAD')continue;const L=W.manLoad(u.team,W.fightRole(u,p));for(const k in L)add(k,L[k]);}
 const V=K&&K.vehicle?W.VEHICLE_ARMS[K.vehicle]:null;
 if(V){add(V.main.n,V.main.rounds);add(W.coaxNature(u.team),V.coax.rounds);}
 if(u.kind==='mortar')add('m81',30);
 return out;
};

/* ---- holding it ---------------------------------------------------------------------------------------- */

/* Rounds a unit holds of a nature. */
W.held=function(u     ,n     ){return u&&u.ammo?u.ammo[n]||0:0;};
W.giveRounds=function(u     ,n     ,r     ){if(!(r>0))return;u.ammo=u.ammo||{};u.ammo[n]=Math.round((u.ammo[n]||0)+r);};
W.useRounds=function(u     ,n     ,r     ){const have=W.held(u,n),got=Math.min(have,Math.max(0,r));if(got>0){u.ammo[n]=Math.round((have-got)*1000)/1000;if(u.ammo[n]<=.0001)delete u.ammo[n];}return got;};
/* A new unit steps off with its load (half of it if it was raised short). */
W.ensureAmmo=function(war     ,u     ,share     ){
 if(u.ammo)return u.ammo;
 u.ammo={};
 const L=W.unitLoad(war,u),f=share==null?1:share;
 for(const k in L)u.ammo[k]=Math.round(L[k]*f);
 return u.ammo;
};
/* How much of its load a unit has of a nature: 1 is a full load. */
W.ammoShare=function(war     ,u     ,n     ){const L=W.unitLoad(war,u);return L[n]?clamp(W.held(u,n)/L[n],0,1.5):1;};
/* How much of its fire a unit can put out for want of rounds: each fit man by his own weapon — the pistol
   for a man whose magazines are empty — and a vehicle by its main gun, its machine guns if that is out. */
W.fireFactor=function(war     ,u     ){
 const K=W.KINDS[u.kind];if(!K)return 1;
 if(K.vehicle){
  const V=W.VEHICLE_ARMS[K.vehicle];if(!V)return 1;
  const main=W.held(u,V.main.n)>0,mg=W.held(u,W.coaxNature(u.team))>0;
  return main?1:mg?.45:.1;
 }
 let n=0,f=0;
 const by     ={};for(const id of u.men){const p=war.people[id];if(!p||p.state!=='FIT')continue;const a=W.armOf(u.team,W.fightRole(u,p));by[a.n]=(by[a.n]||0)+1;n++;}
 if(!n)return 0;
 for(const k in by){
  /* The rounds of that nature are shared among the men who fire it. A rifleman with a magazine or two
     left is still a rifleman; one rocket is still an anti-tank man. */
  const per=W.held(u,k)/by[k],single=k==='rk84'||k==='pg7'||k==='g40'||k==='r338';
  const share=per>=(single?1:20)?1:per>0?.6:W.held(u,'r9')>0?.18:.05;
  f+=share*by[k];
 }
 return clamp(f/n,0,1);
};

/* ---- drawing from the stores ------------------------------------------------------------------------------ */

/* Up to a full load of every nature the unit fires, from the crates in any store within reach. */
W.drawAmmo=function(war     ,u     ,stores     ){
 const L=W.unitLoad(war,u);let got=false;
 for(const n in L){
  const per=W.ITEMS[n]&&W.ITEMS[n].perCrate||1000;
  let want=L[n]-W.held(u,n);
  if(want<per*.002)continue;
  for(const s of stores){
   if(want<=.5)break;
   const crates=W.take(s,n,want/per);
   if(crates>0){W.giveRounds(u,n,crates*per);want-=crates*per;got=true;}
  }
 }
 return got;
};

/* ---- firing it ------------------------------------------------------------------------------------------------ */

/* Rounds a minute of fighting, by weapon: a long fight has lulls, and these are its average. */
const RATE={rifle:8,crew:2,mg:45,marksman:1.2,sniper:.4,gl:.25,at:.03,atArmour:.15,pistol:1,hand:.04,mortar:1.5,c30:2,t120:.35,t120Armour:1,coax:16,shotgun:2};
W.FIRE_RATE=RATE;
function rateOf(role     ){
 return role==='MG'?'mg':role==='MARKSMAN'?'marksman':role==='SNIPER'?'sniper':role==='GRENADIER'?'gl':role==='AT'?'at':role==='BREACHER'?'shotgun':'rifle';
}
/* One minute of a fight for one unit: what each man fires, from what the unit holds. `k` is how hard the
   fight is (an ambush's first minutes, an assault, a side that is breaking), `armour` whether the other
   side has vehicles worth a rocket. Returns the rounds fired, by nature. */
W.spendAmmo=function(war     ,u     ,k     ,armour     ,close     ){
 const out     ={};
 const fire=(n     ,r     )=>{const got=W.useRounds(u,n,r);if(got>0)out[n]=(out[n]||0)+got;return got;};
 const K=W.KINDS[u.kind];
 if(K&&K.vehicle){
  const V=W.VEHICLE_ARMS[K.vehicle];
  if(V){fire(V.main.n,(V.main.n==='t120'?(armour?RATE.t120Armour:RATE.t120):RATE.c30)*k);fire(W.coaxNature(u.team),RATE.coax*k);}
 }
 for(const id of u.men){
  const p=war.people[id];if(!p||p.state!=='FIT')continue;
  const role=W.fightRole(u,p),a=W.armOf(u.team,role),kind=role==='CREW'?'crew':rateOf(role);
  let r=kind==='at'?(armour?RATE.atArmour:RATE.at):RATE[kind]||RATE.rifle;
  const got=fire(a.n,r*k);
  /* His magazines are empty: his pistol. */
  if(got<r*k*.5&&kind!=='at'&&kind!=='gl')fire('r9',RATE.pistol*k);
  if(close)fire('hgren',RATE.hand*k);
 }
 return out;
};
W.roundsOf=(o     )=>{let n=0;for(const k in o||{})n+=o[k];return n;};

/* ---- the stores' side of it ---------------------------------------------------------------------------------- */

/* The natures a side's weapons fire. */
W.sideNatures=function(team     ){
 const s=new Set();
 for(const role of Object.keys(FAMILY[team?1:0]))s.add(W.armOf(team,role).n);
 s.add('r9');s.add('hgren');s.add('m81');s.add('c30');s.add('t120');s.add(W.coaxNature(team));
 return[...s];
};
W.usesNature=function(team     ,n     ){return W.sideNatures(team).includes(n);};
/* What a side's units would draw to fill up, in crates, by nature; and how many crates a day of hard
   fighting would cost them. The staff's targets are built from these. */
W.natureDemand=function(war     ,team     ){
 const load     ={},day     ={};
 for(const u of war.units){
  if(u.team!==team||u.gone)continue;
  const L=W.unitLoad(war,u);
  for(const n in L){const per=W.ITEMS[n]?W.ITEMS[n].perCrate:1000;load[n]=(load[n]||0)+L[n]/per;}
 }
 /* A day of hard fighting fires a third of a first-line load. */
 for(const n in load)day[n]=load[n]/3;
 return{load,day};
};

/* ---- describing it ----------------------------------------------------------------------------------------- */

/* What a unit is carrying, weapon by weapon, in the words a quartermaster would use: so many carbines
   with so many magazines, a gun with so many belts, a tank with so many rounds of each nature. */
W.ammoReport=function(war     ,u     ){
 const K=W.KINDS[u.kind],rows=[];
 const men=u.men.map((id     )=>war.people[id]).filter((p     )=>p&&p.state==='FIT');
 const byGun     ={};
 for(const p of men){const a=W.armOf(u.team,W.fightRole(u,p));const k=a.id+':'+a.role;(byGun[k]=byGun[k]||{a,men:0}).men++;}
 /* Each nature's rounds are shared among the weapons that fire it by what each would carry: the gunner's
    belts are not the riflemen's magazines. */
 const natLoad     ={};for(const g in byGun){const {a,men:m}=byGun[g];natLoad[a.n]=(natLoad[a.n]||0)+a.load*m;}
 const merged     ={};
 for(const g in byGun){const {a,men:m}=byGun[g];const k=a.id;if(!merged[k])merged[k]={a,men:0,load:0};merged[k].men+=m;merged[k].load+=a.load*m;}
 for(const g in merged){
  const {a,men:m,load}=merged[g];
  const rounds=Math.floor(W.held(u,a.n)*load/Math.max(1,natLoad[a.n]));
  const full=load;
  const belt=a.mag>=100?'belt':a.mag===1?(a.n==='g40'?'grenade':a.n==='m81'?'bomb':'rocket'):'magazine';
  const mags=a.mag>1?Math.floor(rounds/a.mag):rounds;
  rows.push({weapon:a.name,count:m,nature:a.n,rounds,full,mags,per:a.mag,unit:belt,
   text:m+' × '+a.name+': '+rounds.toLocaleString('en')+(a.mag>1?' rds — '+mags+' '+belt+(mags===1?'':'s')+' of '+a.mag+(rounds%a.mag?' and part of another':''):' '+belt+(rounds===1?'':'s'))+' (full load '+full.toLocaleString('en')+')'});
 }
 if(men.length){
  const r9=Math.floor(W.held(u,'r9')),full=SIDEARM.mag*SIDEARM.mags*men.length;
  rows.push({weapon:SIDEARM.name,count:men.length,nature:'r9',rounds:r9,full,mags:Math.floor(r9/SIDEARM.mag),per:SIDEARM.mag,unit:'magazine',
   text:men.length+' × '+SIDEARM.name+': '+r9+' rds — '+Math.floor(r9/SIDEARM.mag)+' magazines of 15 (full load '+full+')'});
  const hg=Math.floor(W.held(u,'hgren'));rows.push({weapon:'Hand grenades',count:men.length,nature:'hgren',rounds:hg,text:'Hand grenades: '+hg});
 }
 const V=K&&K.vehicle?W.VEHICLE_ARMS[K.vehicle]:null;
 if(V){
  const m=Math.floor(W.held(u,V.main.n)),c=Math.floor(W.held(u,W.coaxNature(u.team)));
  const nat=V.main.natures,tot=V.main.rounds;
  const ap=Math.round(m*nat.ap/tot),he=m-ap;
  rows.unshift({weapon:V.main.name,count:1,nature:V.main.n,rounds:m,full:tot,text:V.main.name+': '+m+' rds — '+ap+' APFSDS, '+he+(V.main.n==='t120'?' HE':' HEI')+' (full load '+tot+')'});
  rows.splice(1,0,{weapon:V.coax.name,count:1,nature:W.coaxNature(u.team),rounds:c,full:V.coax.rounds,text:V.coax.name+': '+c+' rds — '+Math.floor(c/100)+' belts of 100 (full load '+V.coax.rounds+')'});
 }
 if(u.kind==='mortar'){const b=Math.floor(W.held(u,'m81'));rows.push({weapon:'Mortar',count:1,nature:'m81',rounds:b,full:30,text:'Mortar bombs: '+b+' (first load 30)'});}
 return rows;
};
/* A man's own share, for the roll of a unit: his weapon and his magazines. */
W.manAmmo=function(war     ,u     ,p     ){
 const a=W.armOf(u.team,W.fightRole(u,p));
 let natLoad=0;for(const id of u.men){const q=war.people[id];if(q&&q.state==='FIT'){const b=W.armOf(u.team,W.fightRole(u,q));if(b.n===a.n)natLoad+=b.load;}}
 const rounds=Math.floor(W.held(u,a.n)*a.load/Math.max(1,natLoad));
 const fit=u.men.filter((id     )=>war.people[id]&&war.people[id].state==='FIT').length||1;
 const pistol=Math.floor(W.held(u,'r9')/fit);
 return{weapon:a.name,rounds,mags:a.mag>1?Math.floor(rounds/a.mag):rounds,per:a.mag,pistol,pistolMags:Math.floor(pistol/SIDEARM.mag),
  text:a.name+' '+(a.mag>1?Math.floor(rounds/a.mag)+'×'+a.mag+(rounds%a.mag?'+'+(rounds%a.mag):''):rounds+' rds')+' · pistol '+Math.floor(pistol/SIDEARM.mag)+'×15'};
};
/* Crates and what is in them, for a store's line. */
W.crateText=function(n     ,crates     ){
 const I=W.ITEMS[n];if(!I||!I.perCrate)return Math.round(crates)+' '+(I?I.label.toLowerCase():n);
 const r=Math.round(crates*I.perCrate);
 return (crates>=1?Math.round(crates)+' crates of ':'')+I.label+' ('+r.toLocaleString('en')+' '+(I.unit||'rds')+')';
};

/* ---- an older war --------------------------------------------------------------------------------------------- */

/* A war saved before the rounds were counted: its generic crates are shared out into the natures its side
   fires, by weight, and every unit's "ammo" becomes the same share of its real load. */
W.migrateAmmo=function(war     ){
 if(war.version>=2)return war;
 const split=(team     )=>{const A=W.armOf(team,'RIFLE').n,M=W.armOf(team,'MG').n,T=W.armOf(team,'AT').n;return{ammo:[[A,.62],[M,.28],['r9',.05],['hgren',.05]],shells:[['m81',1]],rockets:[[T,1]]};};
 const convert=(o     ,team     )=>{
  if(!o||!o.stock)return;
  const S     =split(team);
  for(const old of ['ammo','shells','rockets']){
   const c=o.stock[old];if(!(c>0))continue;delete o.stock[old];
   for(const [n,f] of S[old])W.add(o,n,c*f);
  }
 };
 for(const f of war.facilities)convert(f,f.owner<0?0:f.owner);
 for(const s of war.structures)convert(s,s.team);
 for(const s of war.sites)if(s.stock){delete s.stock.ammo;delete s.stock.shells;delete s.stock.rockets;}
 for(const u of war.units){
  if(u.cargo){const fake={stock:u.cargo};convert(fake,u.team);u.cargo=fake.stock;}
  const old=u.stock||{};
  const share=old.ammo!=null?clamp(old.ammo/Math.max(.01,.45*Math.max(1,u.men.length)),0,1.2):1;
  u.ammo=null;W.ensureAmmo(war,u,share);
  if(old.shells!=null&&u.kind==='mortar')u.ammo.m81=Math.round(clamp(old.shells,0,3)*16);
  if(old.rockets!=null&&W.KINDS[u.kind]&&W.KINDS[u.kind].antiArmour){const T=W.armOf(u.team,'AT').n;u.ammo[T]=Math.round(Math.min(u.ammo[T]||0,4*u.men.length)*clamp(old.rockets/.5,0,1));}
  delete old.ammo;delete old.shells;delete old.rockets;
 }
 for(const e of war.engagements)for(const s of e.sides)s.rounds=s.rounds||Math.round((s.ammo||0)*1000);
 war.version=2;
 return war;
};
})(typeof globalThis!=='undefined'?globalThis:this);
