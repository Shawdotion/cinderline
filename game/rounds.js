/* GENERATED from src/rounds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Tap 7.0.13 (lane F2) — what each gun fires and what it fires it from: the cartridge, the projectile, the barrel.

   The sound of a gun is made by its load. The report is the powder's gas leaving the muzzle (how much powder, at what
   pressure, out of how long a barrel, past what device on the end of it); the crack is the projectile's shock (how wide
   and how long the thing flying is, at what Mach); a ricochet's whine is the spin the rifling gave it (the muzzle speed
   over the twist); a case on the ground rings by its length and width. The battle's weapon table (weapons.js and the
   files that add to it) knows the projectile's mass and speed and nothing else of this, so it is written here once,
   for every edition of the sound that needs it, and read by the page only: no battle file loads this.

   One entry per weaponId, one per nature of a gun that fires several (`falconet30.ap`, `culverin120.he`), so a mount's
   gun and a vehicle class's gun are found by the weaponId they fire. Units are the ones the figures are published in:
     bore      mm, the land diameter            mass   g, the projectile          len    mm, the projectile
     twist     mm of barrel for one turn (0 for a smoothbore or a fin-stabilised body)
     caseLen   mm                               caseR  mm, the case's radius at its base
     charge    g of propellant                  mpa    chamber pressure, MPa    barrel mm
     action    how the gun works itself: bolt, pump, gas, gas-long, gas-open (fires from an open bolt), di-gas (direct
               impingement), roller-delayed, roller-recoil, short-recoil, blowback, blowback-open, chain, breech,
               revolver, toggle, tube (a launcher), recoilless, single
     device    what is on the muzzle: none, flash (a flash hider), brake, compensator, suppressor, booster, evacuator
               (a bore evacuator), venturi (a recoilless gun's open breech), open-tube (a launcher's back end)
     bodyD, bodyL   mm, the flying body when it is not the bullet: a dart without its sabot, a shell, a rocket
   Published bands, not the measurement of any one lot: the cartridges' service loads (CIP and SAAMI maxima where the
   pressure is concerned, which service loads run a little under), the guns' published barrels and twists, the shells'
   published masses. EST where no band was found and the figure is a reasoned one; a sim figure where the battle's own
   table sets it (a projectile's mass is the battle's, so the two never disagree). The 23 handguns are read from
   pistols.js's own loads and catalogue (S.pistolLoads, S.pistolCatalogue), with only a bullet's length and the
   rifling's twist added here. */
(function(root){
'use strict';
const R     ={
 /* --- 5.56 and 5.45 ------------------------------------------------------------------------------------------- */
 m4a1:{cal:'5.56×45 mm M855',bore:5.56,mass:4.0,len:23,twist:178,caseLen:44.7,caseR:4.8,charge:1.62,mpa:380,barrel:368,action:'di-gas',device:'flash'},
 m249:{cal:'5.56×45 mm M855',bore:5.56,mass:4.0,len:23,twist:178,caseLen:44.7,caseR:4.8,charge:1.68,mpa:380,barrel:465,action:'gas-open',device:'flash'},
 ar15p:{cal:'5.56×45 mm',bore:5.56,mass:4.0,len:23,twist:178,caseLen:44.7,caseR:4.8,charge:1.62,mpa:380,barrel:406,action:'di-gas',device:'flash'},
 /* subsonic: a heavy bullet on a fraction of the powder (EST), through a can */
 carbineSuppressed:{cal:'5.56×45 mm subsonic',bore:5.56,mass:4.2,len:25,twist:178,caseLen:44.7,caseR:4.8,charge:.5,mpa:200,barrel:262,action:'di-gas',device:'suppressor',est:['charge','mpa']},
 /* Pristan 7.10 (marksmanship.js m4sd): the special forces' carbine as it is carried, the M4A1's 14.5-inch barrel firing
    full-power Mk 318 (62 grains, an open-tipped bullet of the M855's length, EST) through a can: the M4's load, so its
    report is the M4's made over by the can (gun-report.js canOf), and it still cracks downrange. */
 m4sd:{cal:'5.56×45 mm Mk 318',bore:5.56,mass:4.0,len:23,twist:178,caseLen:44.7,caseR:4.8,charge:1.62,mpa:380,barrel:368,action:'di-gas',device:'suppressor',est:['len','charge']},
 /* (marksmanship.js blk300) the quiet task's .300 Blackout: a 220-grain bullet (14.3 g, about 38 mm long) under the speed
    of sound out of a 9-inch barrel, rifled 1 in 8 (203 mm, SAAMI's twist for the cartridge); the case is the .223's cut
    to 34.7 mm on the same 9.6 mm base; about ten grains of a fast powder at well under the cartridge's 379 MPa maximum
    (EST, from published subsonic loads), through a can. */
 blk300:{cal:'.300 BLK 220 gr subsonic',bore:7.62,mass:14.3,len:38,twist:203,caseLen:34.7,caseR:4.8,charge:.65,mpa:250,barrel:229,action:'di-gas',device:'suppressor',est:['len','charge','mpa']},
 ak74:{cal:'5.45×39 mm 7N6',bore:5.45,mass:3.4,len:25.5,twist:200,caseLen:39.8,caseR:5.0,charge:1.45,mpa:355,barrel:415,action:'gas-long',device:'brake'},
 /* --- 7.62×39 ------------------------------------------------------------------------------------------------- */
 ak103:{cal:'7.62×39 mm M43',bore:7.62,mass:8.0,len:26.8,twist:240,caseLen:38.7,caseR:5.6,charge:1.6,mpa:355,barrel:415,action:'gas-long',device:'brake'},
 akm:{cal:'7.62×39 mm M43',bore:7.62,mass:8.0,len:26.8,twist:240,caseLen:38.7,caseR:5.6,charge:1.6,mpa:355,barrel:415,action:'gas-long',device:'compensator'},
 rpd:{cal:'7.62×39 mm M43',bore:7.62,mass:8.0,len:26.8,twist:240,caseLen:38.7,caseR:5.6,charge:1.6,mpa:355,barrel:520,action:'gas-long-open',device:'none'},
 /* --- 7.62×51 ------------------------------------------------------------------------------------------------- */
 m240b:{cal:'7.62×51 mm M80',bore:7.62,mass:9.5,len:28.5,twist:305,caseLen:51.2,caseR:6.0,charge:2.95,mpa:380,barrel:630,action:'gas-open',device:'flash'},
 m60:{cal:'7.62×51 mm M80',bore:7.62,mass:9.5,len:28.5,twist:305,caseLen:51.2,caseR:6.0,charge:2.95,mpa:380,barrel:560,action:'gas-open',device:'flash'},
 g3:{cal:'7.62×51 mm',bore:7.62,mass:9.5,len:28.5,twist:305,caseLen:51.2,caseR:6.0,charge:2.95,mpa:380,barrel:450,action:'roller-delayed',device:'flash'},
 m14:{cal:'7.62×51 mm M80',bore:7.62,mass:9.5,len:28.5,twist:305,caseLen:51.2,caseR:6.0,charge:2.95,mpa:380,barrel:559,action:'gas',device:'flash'},
 m110:{cal:'7.62×51 mm',bore:7.62,mass:9.5,len:28.5,twist:286,caseLen:51.2,caseR:6.0,charge:2.85,mpa:380,barrel:508,action:'gas',device:'flash'},
 dmr762:{cal:'7.62×51 mm',bore:7.62,mass:9.8,len:31,twist:305,caseLen:51.2,caseR:6.0,charge:2.85,mpa:380,barrel:457,action:'gas',device:'flash'},
 hunting308:{cal:'.308 Winchester',bore:7.62,mass:9.8,len:28,twist:254,caseLen:51.2,caseR:6.0,charge:2.85,mpa:415,barrel:560,action:'bolt',device:'none'},
 /* --- 7.62×54R, .30-06, 7.92×57, .338 ------------------------------------------------------------------------ */
 pkm:{cal:'7.62×54R 57-N-323S',bore:7.62,mass:9.7,len:28.2,twist:240,caseLen:53.6,caseR:6.2,charge:3.1,mpa:350,barrel:658,action:'gas-long-open',device:'flash'},
 svd:{cal:'7.62×54R 7N1',bore:7.62,mass:9.7,len:32,twist:240,caseLen:53.6,caseR:6.2,charge:3.1,mpa:350,barrel:620,action:'gas',device:'flash',est:['len']},
 garand:{cal:'.30-06 M2 ball',bore:7.62,mass:9.8,len:28,twist:254,caseLen:63.3,caseR:6.0,charge:3.2,mpa:345,barrel:610,action:'gas-long',device:'none'},
 bar:{cal:'.30-06 M2 ball',bore:7.62,mass:9.8,len:28,twist:254,caseLen:63.3,caseR:6.0,charge:3.2,mpa:345,barrel:610,action:'gas-long-open',device:'flash'},
 kar98:{cal:'7.92×57 mm sS',bore:7.92,mass:12.8,len:35,twist:240,caseLen:57,caseR:5.9,charge:2.85,mpa:340,barrel:600,action:'bolt',device:'none'},
 mg42:{cal:'7.92×57 mm sS',bore:7.92,mass:12.8,len:35,twist:240,caseLen:57,caseR:5.9,charge:2.85,mpa:340,barrel:533,action:'roller-recoil',device:'booster'},
 sniper338:{cal:'.338 Lapua Magnum',bore:8.6,mass:16.2,len:39.5,twist:254,caseLen:69.2,caseR:7.4,charge:5.9,mpa:420,barrel:686,action:'bolt',device:'brake',est:['charge']},
 /* --- 12.7 mm ------------------------------------------------------------------------------------------------- */
 m2hb:{cal:'12.7×99 mm M33',bore:12.7,mass:42,len:58,twist:381,caseLen:99.3,caseR:10.4,charge:15,mpa:370,barrel:1143,action:'short-recoil',device:'flash'},
 amr127:{cal:'12.7×108 mm',bore:12.7,mass:48,len:62,twist:420,caseLen:108,caseR:10.9,charge:17,mpa:360,barrel:1000,action:'bolt',device:'brake',est:['len','charge']},
 /* The M107 (7.0.20, machines-men.js: the men's answer to the frames): the .50's own cartridge out of a 737 mm barrel,
    the barrel recoiling in the receiver to work the action, a two-port brake on the end throwing the gas to the sides. */
 m107:{cal:'12.7×99 mm',bore:12.7,mass:42,len:58,twist:381,caseLen:99.3,caseR:10.4,charge:15,mpa:370,barrel:737,action:'short-recoil',device:'brake'},
 /* --- handgun calibres in long guns ---------------------------------------------------------------------------- */
 m9:{cal:'9×19 mm M882',bore:9.02,mass:8.0,len:15.5,twist:250,caseLen:19.15,caseR:4.95,charge:.36,mpa:235,barrel:125,action:'short-recoil',device:'none'},
 glock17:{cal:'9×19 mm',bore:9.02,mass:8.0,len:15.5,twist:250,caseLen:19.15,caseR:4.95,charge:.35,mpa:235,barrel:114,action:'short-recoil',device:'none'},
 mp5:{cal:'9×19 mm',bore:9.02,mass:8.0,len:15.5,twist:250,caseLen:19.15,caseR:4.95,charge:.36,mpa:235,barrel:225,action:'roller-delayed',device:'none'},
 thompson:{cal:'.45 ACP M1911 ball',bore:11.48,mass:14.9,len:17,twist:406,caseLen:22.8,caseR:6.0,charge:.32,mpa:145,barrel:267,action:'blowback-open',device:'none'},
 /* --- shotguns: one pellet of the nine is the projectile; the bore is the gauge's ------------------------------- */
 shotgun:{cal:'12 gauge 00 buckshot',bore:18.5,mass:3.5,len:8.4,twist:0,caseLen:70,caseR:10.3,charge:2.1,mpa:75,barrel:470,action:'gas',device:'none',pellets:9},
 r870:{cal:'12 gauge 00 buckshot',bore:18.5,mass:3.5,len:8.4,twist:0,caseLen:70,caseR:10.3,charge:2.1,mpa:75,barrel:470,action:'pump',device:'none',pellets:9},
 /* --- launchers: the booster's or the motor's powder is the charge (EST), the open back the device --------------- */
 launcher:{cal:'84 mm recoilless',bore:84,mass:1000,len:450,twist:0,caseLen:0,caseR:0,charge:450,mpa:75,barrel:1065,action:'recoilless',device:'venturi',bodyD:84,bodyL:450,est:['charge','mpa','bodyL']},
 rpg7:{cal:'PG-7V',bore:40,mass:2600,len:925,twist:0,caseLen:0,caseR:0,charge:60,mpa:30,barrel:950,action:'tube',device:'open-tube',bodyD:85,bodyL:925,est:['charge','mpa']},
 bazooka:{cal:'2.36 in M6A1',bore:60,mass:1600,len:548,twist:0,caseLen:0,caseR:0,charge:65,mpa:10,barrel:1370,action:'tube',device:'open-tube',bodyD:60,bodyL:548,est:['charge','mpa']},
 schreck:{cal:'88 mm RPzB Gr 4322',bore:88,mass:3300,len:650,twist:0,caseLen:0,caseR:0,charge:180,mpa:10,barrel:1640,action:'tube',device:'open-tube',bodyD:88,bodyL:650,est:['charge','mpa']},
 /* the 40 mm grenades: a high-low chamber, the low side's pressure given; a launcher's slow spin */
 gl40:{cal:'40×46 mm M406',bore:40,mass:230,len:99,twist:1219,caseLen:46,caseR:21.5,charge:.33,mpa:24,barrel:305,action:'single',device:'none',bodyD:40,bodyL:99,est:['charge']},
 mk19:{cal:'40×53 mm M430',bore:40,mass:240,len:85,twist:1219,caseLen:53,caseR:21,charge:5,mpa:160,barrel:413,action:'blowback-open',device:'none',bodyD:40,bodyL:85,est:['charge','mpa','len']},
 /* --- the vehicles' guns: one entry for the gun, one for each nature it fires ------------------------------------ */
 falconet30:{cal:'30×173 mm',bore:30,mass:235,len:100,twist:900,caseLen:173,caseR:22,charge:160,mpa:400,barrel:2410,action:'chain',device:'none',est:['twist','charge']},
 'falconet30.ap':{nature:'APFSDS-T',mass:235,len:100,twist:0,bodyD:14,bodyL:100,est:['bodyD','bodyL']},
 'falconet30.he':{nature:'HEI-T',mass:360,len:132,bodyD:30,bodyL:132},
 culverin120:{cal:'120×570 mm',bore:120,mass:4600,len:780,twist:0,caseLen:570,caseR:78,charge:8100,mpa:600,barrel:6600,action:'breech',device:'evacuator'},
 'culverin120.ap':{nature:'APFSDS',mass:4600,len:780,bodyD:27,bodyL:700},
 'culverin120.he':{nature:'HE-frag',mass:15000,len:800,bodyD:120,bodyL:800,est:['len','bodyL']},
 saker75:{cal:'75×350 mm R',bore:75,mass:6800,len:270,twist:1920,caseLen:350,caseR:45,charge:1000,mpa:260,barrel:2810,action:'breech',device:'none',est:['charge','mpa','caseR']},
 'saker75.ap':{nature:'APC M61',mass:6800,len:270,bodyD:75,bodyL:270,est:['len']},
 'saker75.he':{nature:'HE M48',mass:6600,len:330,bodyD:75,bodyL:330,est:['len']},
 snapper75:{cal:'75 mm pack howitzer',bore:75,mass:6200,len:330,twist:1500,caseLen:272,caseR:45,charge:350,mpa:180,barrel:1380,action:'breech',device:'none',est:['twist','charge','mpa','caseLen']},
 'snapper75.he':{nature:'HE M48',mass:6200,len:330,bodyD:75,bodyL:330,est:['len']},
 'snapper75.heat':{nature:'HEAT M66',mass:5800,len:300,bodyD:75,bodyL:300,est:['len']},
 /* --- the Foundry's guns (7.0.20, machines-arms.js; design sheet 1) ------------------------------------------------- */
 /* The M-6 Saw: the 7.62×51 out of six barrels turned by a motor. The rounds are a machine gun's; the action is not —
    nothing recoils to work it and no gas is tapped (gun-report.js has no action of that name, so it plays none: what is
    heard at the gun is the report, fifty a second, and the motor's whine is not yet made). The cases go down the chute. */
 m6saw:{cal:'7.62×51 mm',bore:7.62,mass:9.5,len:28.5,twist:305,caseLen:51.2,caseR:6.0,charge:2.95,mpa:380,barrel:559,action:'rotary',device:'none'},
 /* The Spike: a frame's 12.7×99 off the arm, semi-automatic, a brake on it (EST: the barrel, a frame's rifle's). */
 spike127:{cal:'12.7×99 mm',bore:12.7,mass:42,len:58,twist:381,caseLen:99.3,caseR:10.4,charge:15,mpa:370,barrel:900,action:'gas',device:'brake',est:['barrel']},
 /* The P-9 Lance. There is no powder and no case, and nothing to spin the bolt: a field of coils throws a body of hot
    gas at 2,400 m/s, so the twist is nought (no whine off a face) and the case is nought (nothing rings on the ground).
    What is heard at the muzzle is the coils' discharge — a hard, short crack, an electrical one, no blast of gas behind
    it and no boom — and then the bolt's own shock, which crack-field.js makes from its speed and its body. The report's
    numbers are therefore not a load: they are the powder a rifle would need to make a muzzle sound that short and that
    sharp (EST, a tenth of a 5.56's charge at twice its pressure out of a 30 cm coil), so the generator, which knows only
    powder, makes the right kind of sound. The body is the bolt's, about a finger thick and three long (EST); its mass
    the battle's. */
 p9lance:{cal:'plasma bolt, 9 kJ',bore:8,mass:3.125,len:30,twist:0,caseLen:0,caseR:0,charge:.16,mpa:760,barrel:300,action:'discharge',device:'none',
  bodyD:8,bodyL:30,plasma:true,est:['bore','len','charge','mpa','barrel','bodyD','bodyL']},
 /* (Sparks) The TR-1 Torus (plasma-gun.ts): a spindle of gas half a metre long and four centimetres thick, which is the body its
    shock comes off. Its report is made from its coils, not from a powder's figures (gunaudio.ts coilRun): the charge here only
    says how loud, the quiet side of a 9 mm. */
 torus1:{cal:'plasma bolt, 3.6 kJ',bore:40,mass:40.8,len:500,twist:0,caseLen:0,caseR:0,charge:.3,mpa:200,barrel:300,action:'discharge',device:'none',
  bodyD:40,bodyL:500,plasma:true,est:['bore','len','charge','mpa','barrel','bodyD','bodyL']}
};
/* The handguns, from their own loads: a bullet's length and the rifling's twist by load are the only figures added. */
const PISTOL_ADD     ={m882:[15.5,250],p08:[15.5,250],jhp9:[15.5,250],acp45:[17,406],sw40:[15,250],spl38:[17.5,476],mag357:[14.5,476],
 acp380:[12,406],w455:[21,508],s38200:[18.5,381],tok762:[13.8,240],mak918:[11.1,240],lr22:[10.3,406]};
/* Case radius at the base and, for the rimmed revolver cases the loads leave at 0, the case's length. */
const PISTOL_CASE     ={m882:[4.95],p08:[4.95],jhp9:[4.95],acp45:[6.0],sw40:[5.4],spl38:[4.8,29.3],mag357:[4.8,33.0],acp380:[4.75],
 w455:[6.1,19.3],s38200:[4.8,19.7],tok762:[4.9],mak918:[4.95],lr22:[2.8]};
function pistols(S     ){
 const L=S&&S.pistolLoads,G=S&&S.pistolCatalogue;if(!L||!G)return 0;
 let n=0;
 for(const id in G){
  const g=G[id],l=L[g.load];if(!l||R[id])continue;
  const add=PISTOL_ADD[g.load]||[15,250],cs=PISTOL_CASE[g.load]||[5];
  const rev=g.trig&&g.trig.kind==='revolver';
  R[id]={cal:l.cal+' '+l.name,bore:l.bore,mass:l.g,len:add[0],twist:add[1],caseLen:l.cs?l.cs*1000:cs[1]||0,caseR:cs[0],charge:l.charge,
   mpa:l.mpa,barrel:g.barrel,action:rev?'revolver':id==='p08'?'toggle':id==='makarov'||id==='mk4'?'blowback':'short-recoil',device:'none',pistol:true};
  n++;
 }
 return n;
}
const S=root.CinderSim&&root.CinderSim.Simulation;
const handguns=pistols(S);

/* A weapon's entry, with its nature's over it when it fires one (a falconet's dart is not its high-explosive shell). */
function of(weaponId     ,nature     ){
 const w=R[weaponId];if(!w)return null;
 const n=nature?R[weaponId+'.'+nature]:null;
 return n?Object.assign({},w,n):w;
}
/* The flying body: its diameter and length, metres. A bullet is its own body; a dart or a shell is given its own. */
function body(weaponId     ,nature     ){
 const e=of(weaponId,nature);if(!e)return null;
 return{d:(e.bodyD||e.bore)/1000,l:(e.bodyL||e.len)/1000};
}
/* The spin the rifling gives a round, turns a second: the muzzle speed over the twist (5.56 at 1:7 about 4.9 kHz). The
   speed is the battle's, of the nature when it has one. 0 for a smoothbore or a fin-stabilised body. */
function spin(weaponId     ,nature     ){
 const e=of(weaponId,nature);if(!e||!e.twist)return 0;
 const W=S&&S.weaponProfiles&&S.weaponProfiles[weaponId],nat=W&&W.natures&&nature?W.natures[nature]:null;
 const v=(nat&&nat.speed)||(W&&W.speed)||0;
 return v/(e.twist/1000);
}
/* The natures a gun fires, by the battle's table. */
function natures(weaponId     ){const W=S&&S.weaponProfiles&&S.weaponProfiles[weaponId];return W&&W.natures?Object.keys(W.natures):[];}
const API={table:R,of,body,spin,natures,handguns};
root.CinderRounds=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
