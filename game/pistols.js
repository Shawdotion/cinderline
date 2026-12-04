/* GENERATED from src/pistols.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 2 (pistols) — the handguns: real pistols and revolvers, each from its maker's figures, and what follows from
   them in a man's hands.

   Until now every army issued one 'M9 service pistol' (combat-options.js) and the police one 'Glock 17 duty pistol'
   (police-arms.js), with handling written in as numbers. A 1944 American officer carried the same pistol as a
   Zarechye conscript, a .357 sounded like a 9 mm and quick pairs never came quick (weapons.js lays the next pull on
   the gun's pause, so a pistol's "pair" was two shots 0.4 s apart). Here each gun is a load and a piece of metal:

   THE CATALOGUE. Mass is empty with an empty magazine; the load is what the gun is issued or sold with; the velocity
   is the load's from this gun's barrel (the load's published figure moved by (barrel / test barrel)^0.25, EST: about
   25 ft/s an inch for a 9 mm, which is the band chronograph tables give). "As quoted" is the figure as the usual
   references give it; EST is ours.

     id        gun                          load (bullet, m/s here)          cap  kg     barrel  sight r.  trigger
     beretta92 Beretta 92FS (M9)            M882 ball 7.26 g, 381            15   .945   125 mm  155 EST   DA 55 N / SA 24 N
     m1911a1   Colt M1911A1                 M1911 ball 14.9 g, 253           7    1.105  127     165 EST   SA 27 N, thumb safety
     colt1911  Colt Government (modern)     M1911 ball 14.9 g, 253           8    1.077  127     165 EST   SA 22 N, thumb safety
     g17       Glock 17                     124 gr JHP 8.04 g, 361           17   .705   114     165       striker 26 N
     g19       Glock 19                     124 gr JHP 8.04 g, 351           15   .670   102     153       striker 26 N
     g22       Glock 22                     .40 180 gr 11.66 g, 314          15   .725E  114     165       striker 26 N
     m17       SIG Sauer M17 (P320)         M882 ball 7.26 g, 376            17   .833   119     168 EST   striker 29 N, thumb
     m18       SIG Sauer M18                M882 ball 7.26 g, 359            17   .740E   99     150 EST   striker 29 N, thumb
     p320      SIG Sauer P320               124 gr JHP 8.04 g, 365           17   .833   119     168 EST   striker 29 N
     mp9       Smith & Wesson M&P9 2.0      124 gr JHP 8.04 g, 356           17   .700   108     163 EST   striker 25 N
     sw10      S&W Model 10 (4 in)          .38 Spl 158 gr 10.2 g, 230       6    .870E  102     150 EST   DA 53 N (revolver)
     sw686     S&W 686 (4 in)               .357 125 gr 8.1 g, 442           6    1.090E 102     152 EST   DA 49 N (revolver)
     lcp       Ruger LCP                    .380 90 gr 5.83 g, 274           6    .266    70      90 EST   DAO 31 N, long
     p38       Walther P38                  Pistolenpatrone 08 8.0 g, 368    8    .800   125     160 EST   DA 58 N / SA 22 N
     p08       Luger P08                    Pistolenpatrone 08 8.0 g, 350    8    .871   102     200 EST   SA 31 N, creep
     webley6   Webley Mk VI (6 in)          .455 Mk II 17.2 g, 189           6    1.090  152     195 EST   DA 62 N (revolver)
     enfield2  Enfield No. 2 Mk I*          .38/200 Mk IIz 11.5 g, 183       6    .765   127     170 EST   DAO 58 N (revolver)
     tt33      Tokarev TT-33                7.62x25 Type P 5.5 g, 420        8    .854   116     156 EST   SA 27 N
     makarov   Makarov PM                   9x18 57-N-181S 6.1 g, 315        8    .730    93.5   130 EST   DA 53 N / SA 27 N
     hipower   Browning Hi-Power (L9A1)     M882 ball 7.26 g, 376            13   .990   118     159 EST   SA 31 N (mag. safety)
     p365      SIG Sauer P365               124 gr JHP 8.04 g, 329           10   .505    79     125 EST   striker 27 N
     g2c       Taurus G2C                   124 gr JHP 8.04 g, 331           12   .620    81     135 EST   striker 29 N, thumb
     mk4       Ruger Mark IV 22/45          .22 LR 40 gr 2.6 g, 305          10   .710E  112     170 EST   SA 22 N, thumb

   Sources: Beretta (92FS: 945 g, 217 mm, 125 mm, 15; DA 12.3 lb, SA 5.5 lb as quoted); the M1911A1 as quoted from
   TM 9-1005-211 and FM 23-35 (2.43 lb, 5 in, 7; trigger 5.5-6.5 lb); Colt (Government Model, 38 oz, 8 rounds); Glock
   (G17 Gen5 705 g with an empty magazine, 202 mm, 114 mm, sight radius 165 mm, trigger 26 N; G19 670 g, 185 mm,
   102 mm, 153 mm; G22 15 rounds of .40); SIG Sauer (M17 4.7 in, 29.4 oz; M18 3.9 in; P365 3.1 in, 17.8 oz, 10);
   Smith & Wesson (M&P9 2.0 24.7 oz, 4.25 in, 17); Ruger (LCP 9.4 oz, 2.75 in, 5.16 in, 6+1); Taurus (G2C 22 oz,
   3.2 in, 12); the Walther P38 (800 g), Luger P08 (871 g, 4 in), Webley Mk VI (2.4 lb, 6 in), Enfield No. 2 (1.7 lb),
   TT-33 (854 g), Makarov PM (730 g, 93.5 mm) and Hi-Power (990 g) as quoted. Loads: M882 112 gr at 1,250 ft/s from
   the M9 (TM 43-0001-27 as quoted); M1911 ball 230 gr at 830 ft/s (as quoted); Speer Gold Dot 124 gr 1,150 ft/s from
   4 in (maker); Remington .38 Special 158 gr LRN 755 ft/s and .357 Magnum 125 gr SJHP 1,450 ft/s, 4 in vented (maker);
   .380 90 gr about 900 ft/s from 2.75 in (EST; 1,000 ft/s from 3.75 in, Hornady); .40 S&W 180 gr 1,000 ft/s (EST,
   makers list 985-1,025); .455 Mk II 265 gr about 620 ft/s, .38/200 178 gr about 600 ft/s, 7.62x25 5.5 g at 420 m/s,
   9x18 6.1 g at 315 m/s (as quoted); .22 LR 40 gr about 1,000 ft/s from 4.4 in (EST). Chamber pressures are SAAMI's
   and CIP's maxima (9x19 235 MPa, .45 ACP 21,000 psi, .38 Spl 17,000, .357 and .40 35,000, .380 21,500, .22 LR
   24,000); the .455's, .38/200's, Tokarev's and Makarov's are EST. Sight radii marked EST are measured off drawings.

   WHAT FOLLOWS, each from the figures above (the derivation is P below, `derive`):
     - the round: its energy is half its mass times its speed squared, and that is what the wound model deposits and
       the penetration and armour models spend (wounds.js, ballistics.js, body-armour.js); its drag from its bore and
       mass, k = rho Cd A / 2m with Cd 0.3 (EST, a round-nosed pistol bullet near the speed of sound).
     - the push: the recoil impulse is the bullet's momentum and the powder gas's (leaving at about 1.5 times the
       bullet's speed, EST; Hatcher takes 4,700 ft/s for rifles); against the gun's mass loaded it is a recoil speed
       (the snap) and a free recoil energy (the shove); times the height of the bore over the hand it is the flip.
       The time to come back onto the sights is 0.10 s plus 0.02 s a joule of shove, 0.6 s a newton-second-metre of
       flip and 0.02 s per metre-a-second of snap, all over the share of a full hand the grip takes (three fingers
       full, two on a pocket gun) (EST, set so an average trained man's 9 mm split sits at the 0.3 s practical
       shooters publish and a .357's at half a second). The split is that plus the trigger's reset and press (striker
       0.06 s, single action 0.05, a pocket gun's long pull 0.09, a revolver's double action 0.13, EST); his own
       hands scale it (handlingFactor: training, skill, stress, heart). A pair is two rounds a split apart, then a look.
     - the hold: dispersion against the reference (a Glock 17 with its duty load, which keeps the game's pistol figure,
       2.1) as 0.4 of it the sights (shorter radius, larger angular error), 0.35 the hold (a lighter gun wobbles more,
       by the root of the mass) and 0.25 the trigger (the work of the press, force times travel, over the gun's mass,
       by its root); a DA/SA gun's first pull after a lull (decocked, 5 s EST) is double action and wider.
     - the draw: a thumb safety to sweep off adds 0.1 s, a slide safety or a decocker's lever 0.15 s (EST).
     - the reload by the system: a magazine with a button 2.1 s (the game's figure), at the heel 2.9 s, a Luger's toggle
       2.4 s; a swing-out revolver with a speedloader 4.0 s, or opened (1.4 s; a top-break 0.9 s, it throws the empties
       out itself) and loaded a round at a time at 1.1 s a round (EST, trained men).
     - the report from the load (gunaudio.js pistolReport) and its level from the published peaks at the shooter's ear
       (ASHA's table of recreational firearm noise: .380 157.7, 9 mm 159.8, .38 Special 156.3, .357 Magnum 164.3,
       .45 ACP 157.0 dB; .38 S&W 153.5 for the .38/200) put on the game's scale (its 9 mm is 154, so each less 5.8 dB),
       with 0.6 dB an inch for a barrel shorter than the one measured (EST); the .40, the Tokarev, the Makarov, the .455
       and the .22 are EST. The infected hear each at its own level (sound-level.js), and the men's ears reach it
       10^(dL/20) as far as a rifle's 157 dB (ai-picture.js hearShot reads it as `quiet`): a 9 mm about 0.68 of
       the way, a .357 from 4 in 1.19, a .22 0.29.
     - the flash and the case: a muzzle flash by the gas left at the muzzle, a .357 from 4 in the brightest; a case of
       the cartridge's length, and none from a revolver.

   WHO CARRIES WHAT (S.pistolIssueFor): the US the M1911A1 from 1911, the M9 from 1985, the M17 and (one in five, EST)
   the M18 from 2017 (the Modular Handgun System); Germany the P08 from 1908 and from 1940 the P38 beside it (half and
   half, EST); Britain the Enfield No. 2 and the Webley from 1932 (seven in ten Enfields, EST), the Hi-Power (L9A1) from
   1957 (EST) and the Glock 17 (L131A1) from 2013; the USSR the TT-33 from 1930 and the Makarov from 1951 (eight in ten
   until 1965, EST). The game's own armies are nobody's (factions.js), so each carries what its like carries, EST: the
   Compact the Glock 17 the North Sea armies issue (Britain's L131A1, Norway's P80), Zarechye the Makarov, the Fifth
   the Hi-Power of the battle-rifle armies, the Whistle the Makarov from the police stations and the Tokarev from the
   stores (two in three Makarovs), the Establishment the median, the Beretta. A landing in 1944 or the 1960s puts the
   period's sides in their period's pistols (seaborne.js: the Americans and the Germans, the Americans and the Soviets).
   The police: the department's one duty pistol, drawn once for the town — a Glock 17 (half), a Glock 22 or a SIG P320
   (a quarter each) (EST: Glock's share of American departments, and the move from .40 back to 9 mm since 2015). The
   town's own guns: S.civHandgunMix(seed, pid), the American mix in the table below (EST from ATF's manufacturing
   reports by maker and what is kept rather than what is sold: revolvers and Berettas stay in drawers).

   S.pistolsModel.on is the switch (S.livingSwitches). Off, every army issues the M9 and the police the Glock 17 duty
   pistol, as before, to the bit: the catalogue's profiles, levels and presets are data nobody's kit names. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const W=S.weaponProfiles,DM=CinderDMath;
const pw=(x     ,y     )=>DM.exp(y*DM.ln(x));

const PM     ={
 on:true,
 year:2026,                       // the game's present, for an army with no period of its own
 gas:1.5,                         // powder gas speed over the bullet's (EST; Hatcher's 4,700 ft/s is for rifles)
 cd:.3,                           // drag coefficient of a pistol bullet near Mach 1 (EST)
 air:1.225,                       // kg/m3
 recover:{base:.10,push:.02,flip:.6,snap:.02},
 trigger:{striker:.06,SA:.05,'DA/SA':.05,DAO:.09,revolver:.13},
 reassess:.12,                    // s after a pair or an aimed round before the next pull is begun (EST)
 spread:{ref:2.1,sight:.4,hold:.35,trigger:.25},
 aim:{base:.2,perKg:.04,sights:{dot:0,target:0,fixed:.02,small:.05,pocket:.08}},
 draw:{thumb:.1,slide:.15,decocker:.15,lever:.1,none:0},
 reload:{button:2.1,heel:2.9,toggle:2.4,speedloader:4,swing:1.4,'break':.9,perRound:1.1},
 decockAfter:5,                   // s without a shot after which a DA/SA gun's next pull is double action again (EST)
 range:{full:50,compact:45,pocket:25},
 dbPerInch:.6,
 rifleDb:157,                     // the report the men's hearing radius was set for (sound-level.js: a carbine's peak)
 police:[['g17',.5],['g22',.25],['p320',.25]],
 /* The town's handguns (EST, above): by maker Glock .22, Smith & Wesson .26, Ruger .20, SIG .12, Taurus .09, 1911s .07,
    Beretta .04; by calibre 9 mm .48, .38/.357 .16, .22 .11, .380 .09, .45 .07, .40 .05. */
 civil:[['g19',.12],['g17',.05],['g22',.05],['mp9',.10],['sw10',.10],['sw686',.06],['lcp',.09],['p365',.08],
  ['p320',.04],['g2c',.09],['colt1911',.07],['beretta92',.04],['mk4',.11]],
 stats:{issued:0,pairs:0,revolverReloads:0}
};
S.pistolsModel=PM;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('pistolsModel'))L.push('pistolsModel');}

/* ---- the loads ------------------------------------------------------------------------------------------------- */
/* g of bullet, m/s from the test barrel (mm), g of powder (EST), bore mm, chamber MPa, g a round (EST), the published peak
   on the game's scale and the barrel (in) it was measured with (EST), case length (m). */
const LOADS     ={
 m882:  {cal:'9×19 mm',name:'M882 ball',g:7.26,v:381,at:125,charge:.36,bore:9.02,mpa:235,round:11.5,db:154,dbAt:4.5,cs:.0192},
 p08:   {cal:'9×19 mm',name:'Pistolenpatrone 08',g:8.0,v:350,at:102,charge:.36,bore:9.02,mpa:235,round:12,db:154,dbAt:4.5,cs:.0192},
 jhp9:  {cal:'9×19 mm',name:'124 gr JHP',g:8.04,v:351,at:102,charge:.35,bore:9.02,mpa:235,round:12,db:154,dbAt:4.5,cs:.0192},
 acp45: {cal:'.45 ACP',name:'M1911 ball',g:14.9,v:253,at:127,charge:.32,bore:11.48,mpa:145,round:21.3,db:151.2,dbAt:5,cs:.0229},
 sw40:  {cal:'.40 S&W',name:'180 gr JHP',g:11.66,v:305,at:102,charge:.38,bore:10.17,mpa:241,round:16.4,db:155,dbAt:4.5,cs:.0216},
 spl38: {cal:'.38 Special',name:'158 gr LRN',g:10.2,v:230,at:102,charge:.23,bore:9.07,mpa:117,round:15.5,db:150.5,dbAt:4,cs:0},
 mag357:{cal:'.357 Magnum',name:'125 gr SJHP',g:8.1,v:442,at:102,charge:1,bore:9.07,mpa:241,round:13.4,db:158.5,dbAt:4,cs:0},
 acp380:{cal:'.380 ACP',name:'90 gr JHP',g:5.83,v:274,at:70,charge:.2,bore:9.02,mpa:148,round:9.5,db:151.9,dbAt:3,cs:.0172},
 w455:  {cal:'.455 Webley',name:'Mk II ball',g:17.2,v:189,at:152,charge:.46,bore:11.6,mpa:90,round:23.5,db:149,dbAt:6,cs:0},
 s38200:{cal:'.38/200',name:'Mk IIz ball',g:11.5,v:183,at:127,charge:.2,bore:9.1,mpa:90,round:15.4,db:147.7,dbAt:5,cs:0},
 tok762:{cal:'7.62×25 mm',name:'Type P',g:5.5,v:420,at:116,charge:.52,bore:7.85,mpa:235,round:10.4,db:156,dbAt:4.6,cs:.0251},
 mak918:{cal:'9×18 mm',name:'57-N-181S',g:6.1,v:315,at:93.5,charge:.25,bore:9.27,mpa:160,round:10,db:152.5,dbAt:3.7,cs:.0181},
 lr22:  {cal:'.22 LR',name:'40 gr',g:2.6,v:305,at:112,charge:.1,bore:5.7,mpa:165,round:3.4,db:146,dbAt:4.5,cs:.0151}
};
S.pistolLoads=LOADS;

/* ---- the guns ------------------------------------------------------------------------------------------------- */
/* name, load, capacity, kg (empty, empty magazine), length m, barrel mm, sight radius mm, trigger {kind, N, mm travel,
   and for DA/SA the double action's}, safety, magazine release (or revolver system), fingers on the grip, bore over the
   hand mm (EST), sights, spare magazines issued with it, mean rounds between stoppages (EST), drawn shape, size class.
   A revolver's `spares` is its speedloaders; `loose` its loose rounds instead (a soldier's pouch of twelve). */
const T=(kind     ,pull     ,travel     ,da      ,daTravel      )=>({kind,pull,travel,da,daTravel});
const GUNS     ={
 beretta92:{name:'Beretta 92FS (M9)',load:'m882',cap:15,kg:.945,len:.217,barrel:125,sight:155,trig:T('DA/SA',24,3,55,10),safety:'slide',release:'button',grip:3,bore:30,sights:'dot',spares:2,mrbs:3000,draw:'pistolFull',size:'full'},
 m1911a1:{name:'Colt M1911A1',load:'acp45',cap:7,kg:1.105,len:.216,barrel:127,sight:165,trig:T('SA',27,2),safety:'thumb',release:'button',grip:3,bore:22,sights:'small',spares:2,mrbs:1500,draw:'p1911',size:'full'},
 colt1911:{name:'Colt Government (1911)',load:'acp45',cap:8,kg:1.077,len:.216,barrel:127,sight:165,trig:T('SA',22,2),safety:'thumb',release:'button',grip:3,bore:22,sights:'dot',spares:2,mrbs:2500,draw:'p1911',size:'full'},
 g17:{name:'Glock 17',load:'jhp9',cap:17,kg:.705,len:.202,barrel:114,sight:165,trig:T('striker',26,5),safety:'none',release:'button',grip:3,bore:23,sights:'fixed',spares:2,mrbs:5000,draw:'pistolFull',size:'full'},
 g19:{name:'Glock 19',load:'jhp9',cap:15,kg:.67,len:.185,barrel:102,sight:153,trig:T('striker',26,5),safety:'none',release:'button',grip:3,bore:23,sights:'fixed',spares:2,mrbs:5000,draw:'pistolCompact',size:'compact'},
 g22:{name:'Glock 22',load:'sw40',cap:15,kg:.725,len:.202,barrel:114,sight:165,trig:T('striker',26,5),safety:'none',release:'button',grip:3,bore:23,sights:'fixed',spares:2,mrbs:4000,draw:'pistolFull',size:'full'},
 m17:{name:'SIG Sauer M17',load:'m882',cap:17,kg:.833,len:.203,barrel:119,sight:168,trig:T('striker',29,5),safety:'thumb',release:'button',grip:3,bore:27,sights:'dot',spares:2,mrbs:4000,draw:'pistolFull',size:'full'},
 m18:{name:'SIG Sauer M18',load:'m882',cap:17,kg:.74,len:.183,barrel:99,sight:150,trig:T('striker',29,5),safety:'thumb',release:'button',grip:3,bore:27,sights:'dot',spares:2,mrbs:4000,draw:'pistolCompact',size:'compact'},
 p320:{name:'SIG Sauer P320',load:'jhp9',cap:17,kg:.833,len:.203,barrel:119,sight:168,trig:T('striker',29,5),safety:'none',release:'button',grip:3,bore:27,sights:'dot',spares:2,mrbs:4000,draw:'pistolFull',size:'full'},
 mp9:{name:'Smith & Wesson M&P9',load:'jhp9',cap:17,kg:.7,len:.187,barrel:108,sight:163,trig:T('striker',25,5),safety:'none',release:'button',grip:3,bore:24,sights:'dot',spares:2,mrbs:4000,draw:'pistolFull',size:'full'},
 sw10:{name:'Smith & Wesson Model 10',load:'spl38',cap:6,kg:.87,len:.235,barrel:102,sight:150,trig:T('revolver',53,12),safety:'none',release:'swing',grip:3,bore:35,sights:'fixed',spares:2,mrbs:8000,draw:'revolverBlue',size:'full'},
 sw686:{name:'Smith & Wesson 686',load:'mag357',cap:6,kg:1.09,len:.243,barrel:102,sight:152,trig:T('revolver',49,12),safety:'none',release:'swing',grip:3,bore:36,sights:'target',spares:2,mrbs:8000,draw:'revolverSteel',size:'full'},
 lcp:{name:'Ruger LCP',load:'acp380',cap:6,kg:.266,len:.131,barrel:70,sight:90,trig:T('DAO',31,10),safety:'none',release:'button',grip:2,bore:20,sights:'pocket',spares:1,mrbs:900,draw:'pocket',size:'pocket'},
 p38:{name:'Walther P38',load:'p08',cap:8,kg:.8,len:.216,barrel:125,sight:160,trig:T('DA/SA',22,3,58,10),safety:'decocker',release:'heel',grip:3,bore:30,sights:'small',spares:1,mrbs:1500,draw:'pistolOld',size:'full'},
 p08:{name:'Luger P08',load:'p08',cap:8,kg:.871,len:.222,barrel:102,sight:200,trig:T('SA',31,4),safety:'lever',release:'toggle',grip:3,bore:18,sights:'small',spares:1,mrbs:900,draw:'luger',size:'full',action:'toggle'},
 webley6:{name:'Webley Mk VI',load:'w455',cap:6,kg:1.09,len:.286,barrel:152,sight:195,trig:T('revolver',62,12),safety:'none',release:'break',grip:3,bore:36,sights:'small',loose:12,mrbs:8000,draw:'topbreak',size:'full'},
 enfield2:{name:'Enfield No. 2 Mk I*',load:'s38200',cap:6,kg:.765,len:.26,barrel:127,sight:170,trig:T('revolver',58,12),safety:'none',release:'break',grip:3,bore:34,sights:'small',loose:12,mrbs:8000,draw:'topbreak',size:'full'},
 tt33:{name:'Tokarev TT-33',load:'tok762',cap:8,kg:.854,len:.196,barrel:116,sight:156,trig:T('SA',27,2.5),safety:'none',release:'button',grip:3,bore:22,sights:'small',spares:1,mrbs:2000,draw:'pistolOld',size:'full'},
 makarov:{name:'Makarov PM',load:'mak918',cap:8,kg:.73,len:.161,barrel:93.5,sight:130,trig:T('DA/SA',27,3,53,10),safety:'decocker',release:'heel',grip:2.5,bore:25,sights:'small',spares:1,mrbs:3500,draw:'pistolOld',size:'compact'},
 hipower:{name:'Browning Hi-Power (L9A1)',load:'m882',cap:13,kg:.99,len:.197,barrel:118,sight:159,trig:T('SA',31,3),safety:'thumb',release:'button',grip:3,bore:22,sights:'small',spares:2,mrbs:2000,draw:'pistolOld',size:'full'},
 p365:{name:'SIG Sauer P365',load:'jhp9',cap:10,kg:.505,len:.147,barrel:79,sight:125,trig:T('striker',27,5),safety:'none',release:'button',grip:2.5,bore:22,sights:'dot',spares:1,mrbs:3000,draw:'pistolCompact',size:'compact'},
 g2c:{name:'Taurus G2C',load:'jhp9',cap:12,kg:.62,len:.16,barrel:81,sight:135,trig:T('striker',29,6),safety:'thumb',release:'button',grip:2.5,bore:25,sights:'dot',spares:1,mrbs:1500,draw:'pistolCompact',size:'compact'},
 mk4:{name:'Ruger Mark IV 22/45',load:'lr22',cap:10,kg:.71,len:.216,barrel:112,sight:170,trig:T('SA',22,2),safety:'thumb',release:'button',grip:3,bore:20,sights:'target',spares:2,mrbs:1200,draw:'pistolFull',size:'full'}
};
S.pistolCatalogue=GUNS;

/* ---- what follows from them ------------------------------------------------------------------------------------ */
const work=(pull     ,travel     ,kg     )=>pull*travel/kg;
function physics(g     ){
 const L=LOADS[g.load];
 const v=L.v*pw(g.barrel/L.at,.25),mb=L.g/1000,mc=L.charge/1000;
 const M=g.kg+g.cap*L.round/1000;                                   // loaded
 const J=mb*v+mc*PM.gas*v,Vr=J/M,Er=J*J/(2*M),flip=J*g.bore/1000;
 const R=PM.recover,hand=g.grip/3;
 const recover=R.base+(R.push*Er+R.flip*flip+R.snap*Vr)/hand;
 return{v,mb,M,J,Vr,Er,flip,recover};
}
/* The reference hold: a Glock 17 with its duty load, the game's pistol figure. */
const REF=(()=>{const g=GUNS.g17,f=physics(g);return{sight:g.sight,M:f.M,work:work(g.trig.pull,g.trig.travel,f.M)};})();
function holdFactor(g     ,f     ,pull     ,travel     ){
 const C=PM.spread;
 return C.sight*REF.sight/g.sight+C.hold*Math.sqrt(REF.M/f.M)+C.trigger*Math.sqrt(work(pull,travel,f.M)/REF.work);
}
function derive(id     ,g     ){
 const L=LOADS[g.load],f=physics(g),t=g.trig,rev=t.kind==='revolver';
 const trigger=PM.trigger[t.kind]||.06,split=f.recover+trigger;
 const hold=holdFactor(g,f,t.pull,t.travel),daFactor=t.da?holdFactor(g,f,t.da,t.daTravel)/hold:1;
 const area=Math.PI*L.bore*L.bore/4e6,drag=PM.air*PM.cd*area/(2*f.mb);
 const barrelIn=g.barrel/25.4,blast=(L.charge/.36)/Math.sqrt(barrelIn/4.9);
 const RL     =PM.reload;
 const reload=rev?(g.loose?RL[g.release]+g.cap*RL.perRound:RL.speedloader):RL[g.release]||RL.button;
 const sound='p_'+id,db=Math.round((L.db+clamp(PM.dbPerInch*(L.dbAt-barrelIn),-3,3))*10)/10;
 return{
  name:g.name,caliber:L.cal,mass:f.mb,drag:Math.round(drag*1e6)/1e6,speed:Math.round(f.v),range:PM.range[g.size],cyclic:null,
  magazine:g.cap,reserve:rev&&g.loose?g.loose:g.cap*(g.spares||2),reload:Math.round(reload*100)/100,
  spread:Math.round(PM.spread.ref*hold*1000)/1000,
  aim:Math.round((PM.aim.base+PM.aim.perKg*f.M+(PM.aim.sights[g.sights]||0))*1000)/1000,
  burst:1,pause:Math.round((split+PM.reassess)*1000)/1000,move:1,sound,report:'pistol',
  /* The men's ears (ai-picture.js hearShot) reach a report by a radius set for a rifle's 157 dB: a level ΔL from it
     reaches 10^(ΔL/20) as far, spreading spherically. */
  quiet:Math.round(pw(10,(db-PM.rifleDb)/20)*1000)/1000,
  revolver:rev||undefined,caseLen:L.cs||undefined,length:g.len,draw:g.draw,
  flashScale:Math.round(clamp(pw(blast,.8),.4,2.6)*100)/100,muzzleFlash:Math.round(.09*clamp(pw(blast,.3),.8,1.4)*1000)/1000,
  pistol:{id,load:g.load,loadName:L.name,velocity:Math.round(f.v),energy:Math.round(.5*f.mb*f.v*f.v),loaded:Math.round(f.M*1000)/1000,
   impulse:Math.round(f.J*1000)/1000,recoilSpeed:Math.round(f.Vr*100)/100,recoilEnergy:Math.round(f.Er*100)/100,
   recover:Math.round(f.recover*1000)/1000,split:Math.round(split*1000)/1000,trigger:t.kind,daFactor:Math.round(daFactor*1000)/1000,
   drawExtra:PM.draw[g.safety]||0,release:g.release,spares:g.spares||0,loose:g.loose||0,
   openTime:rev?RL[g.release]:0,perRound:rev?RL.perRound:0,speedloader:rev&&!g.loose?RL.speedloader:0,
   db,blast:Math.round(blast*100)/100,size:g.size},
  note:L.name+', '+Math.round(f.v)+' m/s.'
 };
}
for(const id in GUNS)W[id]=derive(id,GUNS[id]);

/* The levels the infected and the men hear them by (sound-level.js), the reports the page plays (gunaudio.js), how
   often each jams (malfunctions.js). Keys nobody's gun names when the switch is off. */
{
 const SND=S.soundLevelModel,G=typeof CinderGunAudio!=='undefined'?CinderGunAudio:null,MI=S.mishapModel;
 for(const id in GUNS){
  const w=W[id],g=GUNS[id],L=LOADS[g.load];
  if(SND&&SND.peaks)SND.peaks[w.sound]=w.pistol.db;
  if(G&&G.pistolReport&&!G.PRESETS[w.sound])G.PRESETS[w.sound]=G.pistolReport({label:g.name,caliber:L.cal,charge:L.charge,
   barrel:g.barrel/25.4,bore:L.bore,mpa:L.mpa,action:w.revolver?'revolver':g.action||(L.g>=14?'heavy':g.kg<.6?'light':'slide')});
  if(MI){MI.mrbs[id]=g.mrbs;if(!w.revolver&&!MI.user.weapons.includes(id))MI.user.weapons.push(id);}
 }
 /* A revolver has no feed and no extractor to fail: a round that does not fire is pulled past (EST). */
 if(MI&&MI.kinds&&!MI.kinds.revolver)MI.kinds.revolver=[['a misfire: he pulls again',.8,.3,.7],['a high primer binding the cylinder',.17,4,8],['a broken part',.03,0,0,true]];
}

/* ---- who carries what ------------------------------------------------------------------------------------------ */
const ISSUE     ={
 us:[[1911,'m1911a1'],[1985,'beretta92'],[2017,[['m17',.8],['m18',.2]]]],
 germany:[[1908,'p08'],[1940,[['p38',.5],['p08',.5]]]],
 britain:[[1932,[['enfield2',.7],['webley6',.3]]],[1957,'hipower'],[2013,'g17']],
 ussr:[[1930,'tt33'],[1951,[['makarov',.8],['tt33',.2]]],[1965,'makarov']],
 northsea:[[0,'g17']],zarechye:[[0,'makarov']],fifth:[[0,'hipower']],whistle:[[0,[['makarov',.65],['tt33',.35]]]],baseline:[[0,'beretta92']]
};
const ERA_SIDES     ={'1944':{year:1944,sides:['us','germany']},cold:{year:1965,sides:['us','ussr']}};
const FACTION_ISSUE     ={coalition:'northsea',federation:'zarechye',legion:'fifth',militia:'whistle',baseline:'baseline'};
PM.issue=ISSUE;PM.eraSides=ERA_SIDES;PM.factionIssue=FACTION_ISSUE;
/* The mixture a country issued in a year: [[id, share], ...]. */
S.pistolIssueFor=function(country     ,year     ){
 const rows=ISSUE[country]||ISSUE.baseline;let pick=rows[0][1];
 for(const [from,mix] of rows)if(year>=from)pick=mix;
 return typeof pick==='string'?[[pick,1]]:pick;
};
function pickShare(mix     ,x     ){
 let total=0;for(const [,s] of mix)total+=s;
 x*=total;for(const [id,s] of mix){x-=s;if(x<0)return id;}
 return mix[mix.length-1][0];
}
S.pistolPick=pickShare;
/* A town's handgun for person `pid` (another file arms the town's people from it). */
S.civHandgunMix=function(seed     ,pid     ){return pickShare(PM.civil,S.livingDice(seed|0,0x3C000000+(pid|0),1));};
/* The department's duty pistol, one for every officer of the town. Off, the Glock 17 duty pistol as before.
   S.pistolDutyFor(seed) is the same answer for a town's seed without a battle (civ-arms.js: an off-duty officer's). */
S.pistolDutyFor=function(seed     ){return PM.on?pickShare(PM.police,S.livingDice(seed|0,0x3C800000,1)):'glock17';};
const DUTY=new WeakMap();
P.policeDutyPistol=function(){
 if(!PM.on)return'glock17';
 const seed=(this.town&&this.town.seed!=null?this.town.seed:(this.operationSeed||this.seed||1))|0;
 let d=DUTY.get(this);
 if(!d||d.seed!==seed)DUTY.set(this,d={seed,id:S.pistolDutyFor(seed)});
 return d.id;
};
/* 6.3.2 — a person of the town's own handgun, by the same rule wherever it is asked (civ-arms.js for what he carries
   and keeps, group-plan.js for what he fetches, town-live.js for the rounds his house holds): a sworn officer whose own
   gun is not a handgun has his department's; anybody else the town's mix. Off, the Glock 17 everybody had. */
S.civHandgunOf=function(town     ,pid     ,sworn     ){
 if(!PM.on||!town)return'glock17';
 const PP=town.reg&&town.reg.persons;
 if(sworn&&!(PP&&PP.gun&&PP.gun[pid]===1))return S.pistolDutyFor(town.seed);
 return S.civHandgunMix(town.seed,pid);
};
/* His own: his army's (or his period's) pistol, his share of a mixture drawn by his own id. */
const ISSUED=new WeakMap();
P.pistolIssue=function(u     ){
 const F=this.factionOf?this.factionOf(u.team):null,fk=F?F.key:null;
 if(fk==='police')return this.policeDutyPistol();
 const D=this.landingDoctrine?this.landingDoctrine():null,era=D&&ERA_SIDES[D.era]?D.era:null;
 const seed=(this.operationSeed||this.seed||1)|0;
 let c=ISSUED.get(u);
 if(c&&c.sim===this&&c.seed===seed&&c.team===u.team&&c.fk===fk&&c.era===era&&c.uid===u.id)return c.id;
 const E=era?ERA_SIDES[era]:null,country=E?E.sides[u.team?1:0]:FACTION_ISSUE[fk]||'baseline',year=E?E.year:PM.year;
 const mix=S.pistolIssueFor(country,year),id=mix.length>1?pickShare(mix,S.livingDice(seed,(u.id|0)+0x3C400000,1)):mix[0][0];
 ISSUED.set(u,{sim:this,seed,team:u.team,fk,era,uid:u.id,id});
 return id;
};
/* What he carries for it besides the load in the gun: magazines, or a revolver's speedloaders or loose rounds. */
P.pistolPouch=function(w     ){
 const T=w.pistol,n=w.magazine;
 if(w.revolver)return T.loose?[{rounds:T.loose,size:T.loose,loose:true}]:Array.from({length:T.spares||2},()=>({rounds:n,size:n,speedloader:true}));
 return Array.from({length:T.spares||2},()=>({rounds:n,size:n}));
};

/* The sidearm: his army's, with its own pouch. (A townsman keeps what he was given; another file arms the town.) */
const baseIssue=P.sidearmIssue;
P.sidearmIssue=function(u     ){
 if(!PM.on||!u||u.civilian)return baseIssue.call(this,u);
 const id=this.pistolIssue(u),w=W[id];
 if(!w||!w.pistol)return baseIssue.call(this,u);
 const mags=this.pistolPouch(w);PM.stats.issued++;
 return{weapon:'PISTOL',weaponId:id,rounds:w.magazine,reserveRounds:mags.reduce((s     ,m     )=>s+m.rounds,0),reloadUntil:0,cooldown:0,stowedAt:this.time,
  magazines:mags,spareMagazines:[]};
};
/* A man whose weapon is a pistol is offered his army's first; a catalogue pistol already in his hand stays on the list. */
const baseOptions=P.weaponOptions,OPT=new WeakMap();
P.weaponOptions=function(u     ){
 const list=baseOptions.call(this,u);
 if(!PM.on||!u||u.weapon!=='PISTOL'||u.vehicle||u.zombie||u.mountShooter||u.team==null)return list;
 /* A person of the town is offered his own handgun (u.ownPistol, group-plan.js; civ-arms.js gives its own list), never
    an army's. */
 if(u.civilian){
  const own=u.ownPistol&&W[u.ownPistol]?u.ownPistol:null;
  if(!own||list[0]===own)return list;
  let o=OPT.get(u);
  if(!o||o.list!==list||o.want!==own||o.mine!==null){const out=[own];for(const x of list)if(x!==own)out.push(x);OPT.set(u,o={list,want:own,mine:null,out});}
  return o.out;
 }
 const want=this.pistolIssue(u),cur=u.weaponId,mine=cur&&cur!==want&&W[cur]&&W[cur].pistol&&!list.includes(cur)?cur:null;
 let o=OPT.get(u);
 if(!o||o.list!==list||o.want!==want||o.mine!==mine){
  const out=[want];if(mine)out.push(mine);for(const x of list)if(x!==want)out.push(x);
  OPT.set(u,o={list,want,mine,out});
 }
 return o.out;
};
/* A revolver carried as a man's weapon (not his sidearm) goes with speedloaders and a box's worth loose. */
const baseInit=P.initAmmunition;
if(baseInit)P.initAmmunition=function(u     ){
 const had=!!(u&&u.magazines);
 baseInit.call(this,u);
 if(!PM.on||had||!u||!u.magazines||!u.weaponId)return;
 const w=W[u.weaponId];if(!w||!w.revolver)return;
 const n=w.magazine,k=u.magazines.length;
 u.magazines=u.magazines.map((m     ,i     )=>i<k-1?{rounds:n,size:n,speedloader:true}:{rounds:n,size:n,loose:true});
 this.syncReserve(u);
};

/* ---- in his hands ----------------------------------------------------------------------------------------------- */
/* Each gun keeps its own pouch when he changes between them (police-arms.js does it for an officer), and a safety to
   sweep off costs its moment on the draw. */
const baseSwitch=P.switchWeapon;
P.switchWeapon=function(u     ,slot     ){
 if(!PM.on||!u)return baseSwitch.call(this,u,slot);
 const own=!u.police,mags=u.magazines,spare=u.spareMagazines,from=u.activeSlot;
 const next=slot==='primary'?u.primaryWeapon:u.sidearm,nextMags=next&&next.magazines,nextSpare=next&&next.spareMagazines;
 const ok=baseSwitch.call(this,u,slot);
 if(!ok)return ok;
 if(own&&nextMags){
  const stowed=from==='primary'?u.primaryWeapon:u.sidearm;
  if(stowed){stowed.magazines=mags;stowed.spareMagazines=spare||[];}
  u.magazines=nextMags;u.spareMagazines=nextSpare||[];
  this.syncReserve?.(u);
 }
 const w=slot==='secondary'?W[u.weaponId]:null,extra=w&&w.pistol?w.pistol.drawExtra:0;
 if(extra){u.switchUntil=(u.switchUntil||this.time)+extra;u.cooldown=(u.cooldown||0)+extra;}
 return ok;
};
/* The first pull of a double-action-then-single gun after a lull is the long one. */
const baseSpec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need);
 if(!PM.on||!w||!w.pistol||!u||u.vehicle)return w;
 if(w.pistol.daFactor>1&&S.specNeeds(need,'spread')&&this.time-(u.shotAt??-99)>PM.decockAfter)w.spread*=w.pistol.daFactor;
 if(u.fireMode==='pair'&&S.specNeeds(need,'interval'))w.interval=w.pistol.split;
 return w;
};
/* The cadence: a pair two rounds a split apart, his hands' split; then, or after an aimed round, the look before the next
   pull. weapons.js has laid the next pull on the gun's pause with its own draw on it, which is kept (no die is drawn
   here); this puts the gun's own times under it. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 const id=PM.on&&u&&!u.zombie&&!u.vehicle?u.weaponId:null,w=id?W[id]:null;
 if(!w||!w.pistol)return baseShoot.call(this,u,target);
 const second=u.burstRemaining>0,before=this.stats.shots;
 const out=baseShoot.call(this,u,target);
 if(this.stats.shots<=before||u.weaponId!==id||this.time<(u.reloadUntil||0))return out;
 /* His hands (handlingFactor) scale the gun's times. His body is not counted here: how a heavier, stronger man holds a
    gun down is the climb (fire-modes.js, physique.js bodyRecoilK), which a pair's second round already pays, so it is
    counted once. */
 const hf=this.handlingFactor?this.handlingFactor(u):1,jit=w.pause>0&&u.cooldown>0?u.cooldown/w.pause:1;
 if(!second&&u.fireMode==='pair'&&u.rounds>0){u.burstRemaining=1;u.cooldown=w.pistol.split*hf*jit;PM.stats.pairs++;}
 else{u.burstRemaining=0;u.cooldown=w.pause*hf*jit;}
 return out;
};
/* A revolver is loaded by its cylinder (ammunition.js asks): a full speedloader if he has one, or opened, emptied and
   loaded a round at a time from what he has loose. The rounds still live in it go back into his pocket. */
P.revolverReload=function(u     ,w     ){
 if(!PM.on||!w||!w.revolver||!u||!u.magazines)return false;
 const T=w.pistol,cap=w.magazine;
 if(u.rounds>0){const L=u.magazines.find((m     )=>m.loose);if(L){L.rounds+=u.rounds;L.size=Math.max(L.size,L.rounds);}else u.magazines.push({rounds:u.rounds,size:u.rounds,loose:true});u.rounds=0;}
 const sl=u.magazines.find((m     )=>m.speedloader&&m.rounds>=cap);
 let n=0,t=0;
 if(sl){n=cap;sl.rounds=0;t=T.speedloader||PM.reload.speedloader;u.intent='Reloading: a speedloader into the cylinder';}
 else{
  for(const m of u.magazines){if(n>=cap)break;const k=Math.min(cap-n,m.rounds);m.rounds-=k;n+=k;}
  t=(T.openTime||PM.reload.swing)+n*(T.perRound||PM.reload.perRound);u.intent='Loading his revolver a round at a time';
 }
 u.magazines=u.magazines.filter((m     )=>m.rounds>0);
 if(n<=0){this.syncReserve(u);u.cooldown=1.2;u.intent='Out of ammunition';this.reportAmmunition?.(u);return true;}
 if(['economy','survival'].includes(this.mode)&&this.modeState&&this.modeState.ammo&&this.modeState.ammo[u.team]>0)this.modeState.ammo[u.team]=Math.max(0,this.modeState.ammo[u.team]-n);
 u.rounds=n;u.cooldown=t*(this.handlingFactor?.(u)||1);u.reloadUntil=this.time+u.cooldown;u.burstRemaining=0;u.aimTarget=null;
 PM.stats.revolverReloads++;
 this.sound('reload',u);this.syncReserve(u);
 if(u.ammoState==='RED'||u.ammoState==='BLACK')this.reportAmmunition?.(u);
 return true;
};
})();
