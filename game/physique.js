/* GENERATED from src/physique.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bodies — every person a body of his own: height, weight, build, the lengths of his limbs, his strength, his wind and his
   blood (S.bodySizeModel).

   Until now there was one man. Every soldier, officer, townsman and infected stood 1.75 m in boxes that reached 1.8 with
   the hair, weighed 80 kg under his kit (locomotion.js), bled from the same five litres and was drawn as the same figure
   give or take a few per cent of the drawing's own. The town register drew a stature and a mass for each of its people
   and almost nothing read them. Now each person has a body, drawn once, and the battle reads it where the physics is.

   THE API, for the melee builders and anybody else:

     S.bodyOf(u[, sim]) the record of a man, an officer, a townsman or an infected (the battle given, else the battle set
                        up last; sim.bodyOf(u) is the same from inside a battle or from the page, which reads its own sim).
                        Never null: a vehicle, a mount or a point gets the standard man.
     P.bodyK(u)         his stature over the standard man's (1.75 m): the factor every posture height is multiplied by.
     P.bodyBox(u)       {z, w, d, head}: how his hit boxes scale (heights, breadth, depth, the head's size).
     S.bodyDraw(pop, sex, age, rng)   a body drawn from a population (pure; the test reads the distributions with it).
     S.bodyTownDraw(age, sex, z1, z2) the register's stature and mass from its two normal deviates (town-register.js).
     S.bodyPopulations  the populations below, with their sources.
     S.bodyOfPerson(p, pop)  a soldier's record with no battle running, from his person record (the same body a battle
                        draws for him); S.bodyPopForFaction(f) his army's population (both 6.3.3, personnel-db.js).

   The record (all SI but where said):
     pop, popLabel      the population he was drawn from
     sex 'M'|'F', age   years
     stature            m (barefoot)            mass   kg (without kit)          bmi    kg/m^2
     fat                body fat, a fraction    lean   fat-free mass, kg
     seg                segment lengths, m: eye, shoulderH, hipH (= leg, to the greater trochanter), kneeH, upperArm,
                        forearm, hand, arm (shoulder to fingertip), reach (arm + half the shoulder breadth), thigh,
                        shank, foot, trunk, head, shoulderW, hipW; legRatio, armRatio (to stature)
     strength           {grip kgf (dominant hand), knee N·m (isometric extension), index (the standard man 1)}
     fitness            {vo2max mL/kg/min, index (the standard man 1)}
     blood              {volume L, ratio (the standard man's volume over his)}
     k                  stature / 1.75;  box {z, w, d, head}
     std                true for the standard man (a vehicle, a point, or the switch off)
   It is plain data: read it, never write it. A man's record is the same in every battle he fights (his name and his
   place on the roll, as his talent is: talent.js), a townsman's is his row's (town-register.js: the register's stature
   and mass ARE his, one store), and one of the infected keeps the body of the person it was (infection.js turnedFrom,
   the register's pid); one that was nobody on the map draws its own.

   THE POPULATIONS (by who he is, the era of the battle and his side; figures marked approx. are read from the sources
   from memory and good to about a centimetre and a kilogram; EST where there is none):
     us2012     US soldiers today: ANSUR II (Gordon et al. 2014, the 2012 survey): men 175.6 cm SD 6.9, 85.5 kg SD 14.2;
                women 162.9 SD 6.4, 66.9 SD 11.2. The armies of an Outbreak mission and of the town.
     us1944     US soldiers of 1944: WWII inductees (Karpinos 1958) and Army separatees (Newman & White 1951): 173.3 cm
                SD 6.6, 69.5 kg SD 9.5 (approx.); the induction limits 152-198 cm (approx.). Team 0 of a 1944 landing.
     us1966     US soldiers of the 1960s: the 1966 Army survey (White & Churchill 1971): 174.5 cm SD 6.6, about 71 kg
                (approx.). Team 0 of a Cold War landing.
     de1944     German soldiers of 1944: NCD-RisC (2016) height for men born about 1920, about 171.5 cm (EST, read off the
                cohort series), BMI about 22.5 (EST, wartime rations). Team 1 of a 1944 landing.
     su1966     Soviet conscripts of the 1960s: NCD-RisC men born about 1946, about 171 cm, BMI about 22.8 (EST). Team 1
                of a Cold War landing.
     northsea   the Compact (Scots, Northumbrians, Dutch, Frisians, Danes, Norwegians, Flemings, the German coast):
                NCD-RisC men born 1996, about 180.5 cm (the mean of NL 182.5, DK 181.4, NO 179.7, BE 181.7, DE 179.9,
                UK 177.5, approx.), SD 7.0; long-service volunteers, BMI 25.3 (EST).
     zarechye   Zarechye's Line Army: NCD-RisC Russia, men born 1996, about 176.5 cm; conscripts, BMI 23.8 (EST).
     valleys    the Four Valleys' militia: NCD-RisC Switzerland, about 178 cm; reservists, BMI 24.6 (EST).
     basin      the Basin's coal-town militia: NCD-RisC Ukraine, men born about 1975, about 176 cm; older men, BMI 26.8
                (EST).
     mixed      the Establishment (the exercise enemy): a man of any of the four above, by his own dice.
     police     US police officers: the US male population taller by selection, about 178 cm SD 6.8, BMI about 28.7
                (approx.: patrol officers in e.g. Dawes et al. 2016); hiring and fitness standards as training.
     usCiv      US adults (NHANES 2015-2018: Fryar et al. 2021, NHSR 160; CDC FastStats): men 175.3 cm and 90.6 kg
                (69.0 in, 199.8 lb), women 161.3 cm and 77.5 kg (63.5 in, 170.8 lb); by age below. Townspeople with no
                row, and the infected that were nobody on the map.
     town       the register's people (NHANES by sex and age; children by the CDC 2000 growth charts, height and BMI
                for age at the middle of the year; the old shrink: about 0.075 cm a year from 30 for men and 0.125 for
                women, faster after 70 (Sorkin, Muller & Andres 1999, Baltimore Longitudinal Study, approx.)).
   Selection: a force's limits are a band on his deviates (clamped, not redrawn), so a draw never takes more dice.

   WHAT FOLLOWS FROM IT (by mechanism; small where the science says small):
     - build: body fat from BMI, age and sex (Deurenberg, Weststrate & Seidell 1991), less for trained men (EST); lean
       mass the rest;
     - segments from stature by Drillis & Contini (1966) (Winter's tables): eye .936, shoulder .818, hip .530, knee .285,
       upper arm .186, forearm .146, hand .108, thigh .245, shank .246, foot .152, shoulder breadth .259, hip breadth .191,
       head .130 of stature; his own leg and arm proportions about them (SD 1.5 % and 2 %, EST from the spread of sitting
       height and span ratios); children's legs shorter (EST);
     - strength: grip by sex and age (Dodds et al. 2014, normative grip from 12 British studies: men about 51 kg at 30-39,
       women about 31, falling after 40; children EST), scaled by lean mass to the 0.67 (Jaric 2002, allometric scaling of
       strength), training +8 % (EST); knee torque about 3.6 N·m (men) and 3.2 (women) per kg of lean mass (EST from
       isokinetic norms); a soldier's spread is his talent's strength (talent.js), so the two agree;
     - fitness: VO2max by sex and age (the FRIEND registry: Kaminsky et al. 2015, approx.: men 48 mL/kg/min in their
       twenties, women 37.6, falling about a tenth a decade), corrected for his fat against the reference's (to the 0.6,
       EST), training +3 % (EST: US soldiers about 51, Sharp et al. 2002, approx.); a soldier's spread is his heart's fitness (heart.js), a townsman's his row's;
     - blood: Nadler, Hidalgo & Bloch (1962): men 0.3669 H^3 + 0.03219 W + 0.6041 L, women 0.3561 H^3 + 0.03308 W +
       0.1833; children about 75 mL/kg (EST, paediatric texts 70-80), blended over 12-16;
     and in the battle (each in its own file, behind this switch):
     - wounds.js: his boxes (hit and cover) scale with stature, breadth and girth; the head little; lying, along him;
     - operations.js, sight-lines.js, corners.js, sim.js: his eye, his muzzle and where he is aimed at, by his stature;
     - locomotion.js: his own mass under his kit (load as a share of HIS body), push-off and top speed from strength to
       mass, getting up from the power of his legs, cadence and stride from leg length (Froude);
     - heart.js: what moving costs him per kilogram against the standard man's (Pandolf, Givoni & Goldman 1977);
     - medical.js: a wound bleeds millilitres, so his share a second is the standard man's volume over his (the
       thresholds, shares of his own volume, then hold that much more or less blood); a casualty's mass and the helper's
       strength in dragging, carrying and lifting him;
     - this file: the depth of soft tissue over the organs of the trunk, from his fat (EST);
     - fire-modes.js: a burst's climb a little less for a heavier, stronger man (EST; his handling still dominates);
     - zbody.js, outbreak.js: an infected's mass, tissue and balance from the body it kept; a row's mass and reach;
     - gl-world.js, ragdoll.js: the figure drawn from the record — height, breadth, legs;
     - soldier-card.js, unit-info.js, inspect.js: height, weight and build on the cards.

   S.bodySizeModel.on is the switch (S.livingSwitches). Off, every man is the standard man in everything the battle reads
   (each reader multiplies by 1 or reads 80 kg as before), the register draws as it did, and nothing is drawn: the battle
   before this file, to the bit. Deterministic: no Math.random, CinderDMath for every transcendental, and a person's own
   dice (never the battle's). */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const D=CinderDMath;

const BS     ={
 on:true,
 /* The standard man every reader was built round: 1.75 m (zbody.js, wounds.js), 80 kg without his kit (locomotion.js),
    a trained man of 28. His record is what the battle reads with the switch off. */
 std:{stature:1.75,mass:80,age:28,train:1},
 /* Drillis & Contini (1966), shares of stature. */
 seg:{eye:.936,shoulderH:.818,hipH:.530,kneeH:.285,upperArm:.186,forearm:.146,hand:.108,thigh:.245,shank:.246,foot:.152,
  shoulderW:.259,hipW:.191,head:.130},
 segSd:{leg:.015,arm:.02,shoulder:.04},               // his own proportions (EST)
 /* (Dressed) HOW THICK HIS LIMBS ARE: the flesh, as round segments between his joints, the standard man's, m across. From
    ANSUR II's men (Gordon et al. 2014, approx.: circumferences of the thigh 623 mm, above the knee 405, the calf 392, the
    ankle 230, the biceps flexed 358 (relaxed about 0.92 of it), the forearm flexed 300 (relaxed 0.95), the wrist 175, the
    neck 397), each over pi, and brought to the standard man (1.75 m, 80 kg) by the girth below: ANSUR's mean man is
    1.756 m and 85.5 kg, sqrt((85.5/1.756)/(80/1.75)) = 1.032 thicker. Two of them are held to his frame rather than taken
    straight: the drawn hips are 0.20 m apart, so a round thigh 0.19 m at its top (its girth's own) would put his hips
    0.39 wide where ANSUR's are 0.35, and the top of the thigh is the breadth's (a real one is deeper than wide, about 17
    by 21 cm); and the hips' bar across them (EST) fills the seat between the thighs. Each pair is [near joint, far
    joint]: the thigh hip to knee, the shank knee to ankle, the upper arm shoulder to elbow, the forearm elbow to wrist.
    A woman's are ANSUR II's women brought to the same man by her own girth (1.629 m, 66.9 kg: 0.948): her thigh 1.08 of
    his (621 mm over 0.948), her calf 1.03, her arms 0.92 (biceps flexed 302, forearm 254), her neck 0.90 (330), her
    hips 1.15 (ANSUR's hip breadth 375 mm, his 348). What he wears over them is kit.ts's (KM.clothes, S.limbsOf). */
 limbs:{
  M:{thigh:[.155,.12],shank:[.118,.07],upperArm:[.106,.085],forearm:[.088,.054],neck:.122,hips:.15},
  F:{thigh:[.167,.13],shank:[.122,.072],upperArm:[.098,.078],forearm:[.081,.05],neck:.11,hips:.172}},
 /* (Side on) HOW BROAD AND HOW DEEP HIS TRUNK IS, bare: [across, deep] in m at his chest (at the nipples), his waist (at
    the navel) and his seat (the buttocks' depth, the hips' breadth). ANSUR II's men at their 50th percentile (Gordon et al.
    2014, the percentile tables: chest 28.9 cm across and 25.3 deep, waist 32.5 by 23.4, buttocks 24.6 deep, hips 34.4
    across), brought to the standard man as his limbs are, the depths over his girth (ANSUR's mean man is 1.032 thicker)
    and the breadths over his box's breadth (sqrt(shoulders x girth), ANSUR's mean man 1.028: the hit boxes' own). A
    woman's are ANSUR II's women's by her own girth and breadth (0.948, 0.947): chest 26.8 by 24.5, waist 29.8 by 20.9,
    buttocks 23.1 deep, hips 35.3 across. What he wears over it is kit.ts's (KM.clothes, KM.carrier, S.trunkOf). The drawn
    trunk had been 0.30 m across and 0.22 deep for every man. */
 trunk:{
  M:{chest:[.281,.245],waist:[.316,.227],seat:[.335,.238]},
  F:{chest:[.283,.258],waist:[.315,.22],seat:[.373,.244]}},
 /* Grip, kgf, by age for men and women (Dodds et al. 2014, approx.; children EST): [age, men, women]. */
 grip:[[6,9,8],[8,13,12],[10,17,16],[12,22,21],[14,31,25],[16,39,27],[18,44,28],[20,46,29],[25,49,30],[30,51,31],[40,51,31],
  [50,48,29],[60,44,26],[70,38,22],[80,31,18],[90,24,14]],
 gripRefLean:{M:63,F:45},                             // kg: the lean mass of the norms' people (EST, BMI about 27)
 gripSd:.13,                                          // the spread lean mass leaves (EST: CV .17 in all)
 kneePerLean:{M:3.6,F:3.2},                           // N·m per kg of lean mass (EST)
 /* VO2max mL/kg/min (FRIEND, Kaminsky et al. 2015, approx.; children EST): [age, men, women]. */
 vo2:[[8,48,44],[14,50,42],[20,48,37.6],[30,42.4,30.9],[40,37.8,27.9],[50,32.6,24.2],[60,28.2,20.7],[70,24.4,18.3],[85,20,16]],
 vo2RefFat:{M:.25,F:.36},                             // the registry's people's body fat (EST)
 vo2Sd:.12,
 train:{strength:.08,vo2:.03,fat:.03},                // a trained man (EST)
 vo2FatExp:.6,                                        // VO2max per kg goes with the lean share, less than in proportion (EST)
 childBlood:.075,                                     // L/kg under 12 (EST)
 /* The trunk's soft tissue over the organs: about 1.2 cm and 0.11 cm more for each point of body fat (EST), and the
    energy a projectile spends in a metre of soft tissue (EST, a pistol round's 500 J in about 0.35 m). */
 depth:{base:.012,perFat:.0011,jPerM:1200},
 /* A burst's climb: (80 kg / his mass)^.2 × (1 / his strength)^.3, inside [.75, 1.35] (EST). */
 recoil:{mass:.2,strength:.3,lo:.75,hi:1.35},
 /* Moving a casualty: his speed by (the helper's strength × 80 kg / the casualty's mass)^a, inside [.55, 1.35] (EST);
    lifting him, the time by the inverse, inside [.6, 2]. */
 carry:{drag:.6,fireman:.6,pair:.35,support:.3,lo:.55,hi:1.35,liftLo:.6,liftHi:2},
 stats:{drawn:0,town:0,kept:0}
};
S.bodySizeModel=BS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('bodySizeModel'))L.push('bodySizeModel');}

/* ---- the populations ---------------------------------------------------------------------------------------------
   h [mean cm, SD cm] (for townspeople the young adult's, set so that with the shrinking all adults come out at NHANES's
   175.3 and 161.3 cm); bmi [mean, SD of its log]; hBand/bmiBand the force's limits (cm, kg/m^2); age [lo, hi] for one
   drawn with no age of his own; train 1 a soldier, .5 an officer, 0 nobody; female the share of women (only a person
   whose record says so: soldiers and officers are men here, as the game's are). */
const POP     ={
 us2012:{label:'US soldier (ANSUR II, 2012)',M:{h:[175.6,6.9],bmi:[27.6,.135]},F:{h:[162.9,6.4],bmi:[25.1,.14]},hBand:[147,203],bmiBand:[17.5,38],age:[18,45],train:1},
 us1944:{label:'US soldier, 1944 (Karpinos; Newman & White)',M:{h:[173.3,6.6],bmi:[23.1,.115]},hBand:[152,198],bmiBand:[17,32],age:[18,38],train:1},
 us1966:{label:'US soldier, 1966 (White & Churchill)',M:{h:[174.5,6.6],bmi:[23.3,.12]},hBand:[152,198],bmiBand:[17,33],age:[18,38],train:1},
 de1944:{label:'German soldier, 1944 (NCD-RisC cohort, EST)',M:{h:[171.5,6.5],bmi:[22.5,.11]},hBand:[150,198],bmiBand:[17,31],age:[18,40],train:1},
 su1966:{label:'Soviet conscript, 1966 (NCD-RisC cohort, EST)',M:{h:[171,6.5],bmi:[22.8,.11]},hBand:[150,198],bmiBand:[17,31],age:[18,30],train:1},
 northsea:{label:'the Compact (NCD-RisC, North Sea coasts)',M:{h:[180.5,7],bmi:[25.3,.12]},hBand:[158,205],bmiBand:[18,35],age:[19,42],train:1},
 zarechye:{label:'Zarechye (NCD-RisC, Russia)',M:{h:[176.5,6.6],bmi:[23.8,.12]},hBand:[155,203],bmiBand:[17.5,34],age:[18,38],train:1},
 valleys:{label:'the Four Valleys (NCD-RisC, Switzerland)',M:{h:[178,6.8],bmi:[24.6,.12]},hBand:[155,203],bmiBand:[18,35],age:[19,45],train:1},
 basin:{label:'the Basin (NCD-RisC, Ukraine)',M:{h:[176,6.8],bmi:[26.8,.15]},hBand:[152,203],bmiBand:[18,40],age:[22,55],train:1},
 police:{label:'US police officer (approx.)',M:{h:[178,6.8],bmi:[28.7,.14]},F:{h:[165,6.5],bmi:[26.5,.15]},hBand:[155,205],bmiBand:[19,42],age:[22,55],train:.5},
 usCiv:{label:'US adult (NHANES 2015-2018)',M:{h:[176.9,7.4],bmi:[29.4,.19]},F:{h:[163.6,6.9],bmi:[29.6,.23]},hBand:[135,215],bmiBand:[14,65],age:[18,80],train:0,female:.5,civ:true}
};
POP.mixed={label:'the Establishment (any of the four)',mix:['northsea','zarechye','valleys','basin']};
S.bodyPopulations=POP;

/* NHANES 2015-2018 BMI by sex and age (Fryar et al. 2021, approx.; 80 and over EST): [age from, men, women]. */
const NH_BMI=[[18,28.5,28.9],[40,29.8,30.2],[60,29.6,29.8],[80,27.5,27]];
/* CDC 2000 growth charts, medians at the middle of each year (approx.): stature cm and BMI, boys then girls. */
const CDC_H={M:[67.6,82.4,91.9,99.9,106.9,113,119,124.9,130.5,135.7,140.8,146.2,152.4,159.5,166.2,171,174,175.6],
 F:[65.7,80.7,90.7,98.6,105.8,112,118.1,124,129.8,135.5,141.7,148.3,154.3,158.4,160.7,161.9,162.6,163]};
const CDC_BMI={M:[17.3,16.4,16,15.7,15.4,15.3,15.4,15.6,16,16.5,17,17.6,18.2,18.9,19.5,20.1,20.7,21.3],
 F:[17,16.2,15.8,15.5,15.3,15.3,15.4,15.7,16.1,16.7,17.3,17.9,18.5,19.1,19.6,20,20.4,20.7]};
const CHILD={hCv:.04,hCvPuberty:.05,bmiSd:.13};
const SHRINK     ={from:30,M:[.075,.2],F:[.125,.3],at:70};     // cm a year from 30, and from 70 (Sorkin et al. 1999, approx.)

/* ---- small helpers ---------------------------------------------------------------------------------------------- */
function hash(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/* A normal deviate from two of his own uniforms (Box-Muller, CinderDMath). */
function gauss(r     ){let u=r(),v=r();if(u<1e-12)u=1e-12;return Math.sqrt(-2*D.ln(u))*D.cos(2*Math.PI*v);}
/* Interpolated in a table of [x, a, b] rows: column c (1 or 2). */
function table(T     ,x     ,c     ){
 if(x<=T[0][0])return T[0][c];
 for(let i=1;i<T.length;i++)if(x<T[i][0]){const a=T[i-1],b=T[i],t=(x-a[0])/(b[0]-a[0]);return a[c]+(b[c]-a[c])*t;}
 return T[T.length-1][c];
}
function nhBmi(age     ,sex     ){const c=sex==='M'?1:2;for(let i=NH_BMI.length-1;i>=0;i--)if(age>=NH_BMI[i][0])return NH_BMI[i][c];return NH_BMI[0][c];}
function shrinkCm(age     ,sex     ){
 if(age<=SHRINK.from)return 0;
 const [a,b]=SHRINK[sex];
 return age<=SHRINK.at?(age-SHRINK.from)*a:(SHRINK.at-SHRINK.from)*a+(age-SHRINK.at)*b;
}
/* Body fat (Deurenberg, Weststrate & Seidell 1991): adults 1.2 BMI + .23 age - 10.8 S - 5.4; under 16 1.51 BMI - .7 age -
   3.6 S + 1.4 (S 1 for a man); a trained man a little less at the same BMI (his BMI is more muscle). */
function fatOf(bmi     ,age     ,sex     ,train     ){
 const s=sex==='M'?1:0;
 const f=age>=16?1.2*bmi+.23*age-10.8*s-5.4:1.51*bmi-.7*age-3.6*s+1.4;
 return clamp(f/100-BS.train.fat*train,.04,.6);
}
function nadler(h     ,w     ,sex     ){return sex==='M'?.3669*h*h*h+.03219*w+.6041:.3561*h*h*h+.03308*w+.1833;}
const logit=(p     )=>{p=clamp(p,.001,.999);return D.ln(p/(1-p))/1.702;};   // talent.js's percentile back to a deviate

/* ---- the record from what he is ----------------------------------------------------------------------------------
   spec {pop, label, sex, age, stature, mass, train, zLeg, zArm, zSh, zGrip, zFit} -> the record. */
let STD     =null;
function build(sp     ){
 const sex=sp.sex==='F'?'F':'M',age=sp.age,H=sp.stature,W=sp.mass,train=sp.train||0;
 const bmi=W/(H*H),fat=fatOf(bmi,age,sex,train),lean=W*(1-fat);
 const G=BS.seg,sd=BS.segSd;
 const childLeg=age<12?.010*(12-Math.max(0,age))/1:0;               // children's legs are shorter for their height (EST)
 const legRatio=(G.hipH-childLeg)*(1+sd.leg*clamp(sp.zLeg||0,-3,3));
 const armRatio=(G.upperArm+G.forearm+G.hand)*(1+sd.arm*clamp(sp.zArm||0,-3,3));
 const hipH=legRatio*H,armK=armRatio/(G.upperArm+G.forearm+G.hand),legK=legRatio/G.hipH;
 const refLean=BS.gripRefLean[sex]*(H*H/(sex==='M'?1.76*1.76:1.625*1.625));   // a man of his height, average build
 const shoulderW=G.shoulderW*H*CinderDMath.pow(clamp(lean/refLean,.5,2),.25)*(1+sd.shoulder*clamp(sp.zSh||0,-3,3));
 const seg     ={eye:G.eye*H,shoulderH:G.shoulderH*H,hipH,kneeH:G.kneeH*H*legK,upperArm:G.upperArm*H*armK,forearm:G.forearm*H*armK,
  hand:G.hand*H*armK,thigh:G.thigh*H*legK,shank:G.shank*H*legK,foot:G.foot*H,trunk:G.shoulderH*H-hipH,head:G.head*H,
  shoulderW,hipW:G.hipW*H*CinderDMath.pow(clamp(W/(22*H*H),.6,2),.3),legRatio,armRatio};
 seg.arm=seg.upperArm+seg.forearm+seg.hand;seg.reach=seg.arm+shoulderW/2;
 /* strength */
 const gAge=table(BS.grip,age,sex==='M'?1:2);
 const leanK=age<16?1:CinderDMath.pow(clamp(lean/BS.gripRefLean[sex],.4,2.2),.67);
 const sz=CinderDMath.exp(BS.gripSd*clamp(sp.zGrip||0,-3,3));
 const grip=gAge*leanK*(1+BS.train.strength*train)*sz;
 const kneeAge=gAge/table(BS.grip,30,sex==='M'?1:2);
 const knee=BS.kneePerLean[sex]*lean*kneeAge*(1+BS.train.strength*train)*sz;
 /* fitness */
 const vAge=table(BS.vo2,age,sex==='M'?1:2),refFat=age<16?(sex==='M'?.18:.25):BS.vo2RefFat[sex];
 const vo2=vAge*CinderDMath.pow((1-fat)/(1-refFat),BS.vo2FatExp)*(1+BS.train.vo2*train)*CinderDMath.exp(BS.vo2Sd*clamp(sp.zFit||0,-3,3));
 /* blood */
 const adultBV=nadler(H,W,sex),childBV=BS.childBlood*W;
 const bv=age>=16?adultBV:age<=12?childBV:childBV+(adultBV-childBV)*(age-12)/4;
 const s0     =STD;
 const k=H/BS.std.stature;
 /* boxes: heights by stature; depth by girth (a cross-section of mass per metre); breadth half his shoulders' share and
    half his girth; the head a third of the way with stature (a head's size varies little) */
 const girth=Math.sqrt((W/H)/(BS.std.mass/BS.std.stature));
 const shK=shoulderW/(G.shoulderW*BS.std.stature);
 const rec={pop:sp.pop,popLabel:sp.label||(POP[sp.pop]&&POP[sp.pop].label)||sp.pop,sex,age,stature:H,mass:W,bmi,fat,lean,seg,
  strength:{grip,knee,index:s0?grip/s0.strength.grip:1},
  fitness:{vo2max:vo2,index:s0?vo2/s0.fitness.vo2max:1},
  blood:{volume:bv,ratio:s0?s0.blood.volume/bv:1},
  k,girth,box:{z:k,w:Math.sqrt(shK*girth),d:girth,head:1+(k-1)*.3},std:false};
 return rec;
}
STD=build({pop:'standard',label:'the standard man',sex:'M',age:BS.std.age,stature:BS.std.stature,mass:BS.std.mass,train:BS.std.train});
STD.std=true;STD.k=1;STD.girth=1;STD.box={z:1,w:1,d:1,head:1};STD.strength.index=1;STD.fitness.index=1;STD.blood.ratio=1;
Object.freeze(STD.box);
BS.standard=STD;

/* ---- a body that was built, not drawn (Iron 7.72: the Foundry's frames, machines.js P.frameBody) -------------------
   A frame is a body in the same record as a man's, so everything that reads a body reads what it is: the legs
   (locomotion.js), the hands (handle.ts: what it lifts, how hard it throws), the balance (men-balance.js), the blows
   (body.js), a door forced (breach.js), a burst's climb (S.bodyRecoilK), its hit boxes and its eye. Until now a frame was
   handed a North Sea man's body, about 1.80 m and 82 kg with a man's grip, under its plates. Its proportions are a man's
   (it was built to his pattern: his doors, his stairs, his rifles), so its segments are the same shares of its height
   (Drillis & Contini); it has no fat, so all of it is lean; its strength is its actuators', given as the index (the
   standard man 1), his grip and knee scaled by it; and its legs' force-velocity line is its own (`legs`: the push-off at
   a standstill, N per kg of its own mass, and the speed at which the push falls to nothing), where a man's is worked from
   his fitness and his talent. Its wind and its blood are the standard man's, which no reader of a frame asks: it never
   tires and it never bleeds (machines.js, machines-mind.js). Its boxes are given: plate is denser than a man, so its
   girth is not his mass over his height.
   sp {pop, label, stature (m), mass (kg), strength (index), legs {f0 N/kg, v0 m/s}, box {w, d, head}}. */
S.bodyBuilt=function(sp     ){
 const H=sp.stature,W=sp.mass,G=BS.seg,k=H/BS.std.stature,str=sp.strength>0?sp.strength:1,bx=sp.box||{};
 const seg     ={eye:G.eye*H,shoulderH:G.shoulderH*H,hipH:G.hipH*H,kneeH:G.kneeH*H,upperArm:G.upperArm*H,forearm:G.forearm*H,
  hand:G.hand*H,thigh:G.thigh*H,shank:G.shank*H,foot:G.foot*H,trunk:(G.shoulderH-G.hipH)*H,head:G.head*H,
  shoulderW:G.shoulderW*H,hipW:G.hipW*H,legRatio:G.hipH,armRatio:G.upperArm+G.forearm+G.hand};
 seg.arm=seg.upperArm+seg.forearm+seg.hand;seg.reach=seg.arm+seg.shoulderW/2;
 return{pop:sp.pop||'works',popLabel:sp.label||'built',sex:'M',age:BS.std.age,stature:H,mass:W,bmi:W/(H*H),fat:0,lean:W,seg,
  strength:{grip:STD.strength.grip*str,knee:STD.strength.knee*str,index:str},
  fitness:{vo2max:STD.fitness.vo2max,index:1},blood:{volume:STD.blood.volume,ratio:1},
  k,girth:bx.d||1,box:{z:k,w:bx.w||1,d:bx.d||1,head:bx.head||1},std:false,built:true,
  legs:sp.legs?{f0:sp.legs.f0,v0:sp.legs.v0}:null,
  /* (Blows 7.80) how fast its limbs move against a man's: its actuators' top speed over a man's muscles' (the legs'
     line's v0 against the standard man's), read by the melee's strikes (melee-arms.js meleeDerive) */
  limbs:sp.limbs&&sp.limbs.k>0?{k:sp.limbs.k}:null};
};

/* ---- drawing a body from a population ----------------------------------------------------------------------------
   rng: his own uniforms. The deviates are taken in a fixed order whatever is used, so a body is the same body however
   much of it a reader asks for: stature, BMI, leg, arm, shoulders, grip, fitness, sex, age, which of a mix. */
function devs(r     ){
 const z={h:gauss(r),b:gauss(r),leg:gauss(r),arm:gauss(r),sh:gauss(r),grip:gauss(r),fit:gauss(r),sexU:r(),ageU:r(),mixU:r()};
 return z;
}
function drawFrom(popKey     ,sex     ,age     ,z     ,extra      ){
 let key=popKey,Pp=POP[key];
 if(Pp&&Pp.mix){key=Pp.mix[Math.min(Pp.mix.length-1,Math.floor(z.mixU*Pp.mix.length))];Pp=POP[key];}
 if(!Pp){key='usCiv';Pp=POP.usCiv;}
 if(sex==null)sex=Pp.female&&z.sexU<Pp.female?'F':'M';
 const T=Pp[sex]||Pp.M;
 if(age==null)age=Math.round(Pp.age[0]+z.ageU*(Pp.age[1]-Pp.age[0]));
 const hb=Pp.hBand,bb=Pp.bmiBand;
 let hcm=T.h[0]+T.h[1]*z.h;
 if(Pp.civ)hcm-=shrinkCm(age,sex);
 hcm=clamp(hcm,hb[0],hb[1]);
 const bMean=Pp.civ?nhBmi(age,sex)*(T.bmi[0]/(sex==='M'?29.4:29.6)):T.bmi[0],s=T.bmi[1];
 const bmi=clamp(CinderDMath.exp(D.ln(bMean)-s*s/2+s*z.b),bb[0],bb[1]);
 const H=hcm/100;
 const ex=extra||{};
 BS.stats.drawn++;
 return build({pop:popKey,label:(POP[popKey]||Pp).label+(key!==popKey&&POP[popKey]?': '+POP[key].label:''),sex,age,stature:H,mass:bmi*H*H,train:ex.train!=null?ex.train:Pp.train||0,
  zLeg:z.leg,zArm:z.arm,zSh:z.sh,zGrip:ex.zGrip!=null?ex.zGrip:z.grip,zFit:ex.zFit!=null?ex.zFit:z.fit});
}
S.bodyDraw=function(popKey     ,sex     ,age     ,rng     ){return drawFrom(popKey,sex,age,devs(rng||lcg(1)));};

/* ---- the town register's draw (town-register.js, switch on) ------------------------------------------------------
   z1 and z2 are the register's own two deviates for stature and mass (a child's second one is his own dice there),
   so the register takes the dice it took before and the rest of the town is the same town. */
S.bodyTownDraw=function(age     ,sex01     ,z1     ,z2     ){
 const sex=sex01?'M':'F';
 let H,bmi;
 if(age>=18){
  const T=POP.usCiv[sex];
  H=(T.h[0]+T.h[1]*clamp(z1,-4,4)-shrinkCm(age,sex))/100;
  const m=nhBmi(age,sex),s=T.bmi[1];
  bmi=CinderDMath.exp(D.ln(m)-s*s/2+s*clamp(z2,-4,4));
 }else{
  const i=clamp(age|0,0,17),cv=age>=11&&age<=15?CHILD.hCvPuberty:CHILD.hCv;
  H=CDC_H[sex][i]/100*(1+cv*clamp(z1,-3.5,3.5));
  const s=CHILD.bmiSd;
  bmi=CinderDMath.exp(D.ln(CDC_BMI[sex][i])-s*s/2+s*clamp(z2,-3.5,3.5));
 }
 return{stature:H,mass:clamp(bmi*H*H,3,220)};
};
/* A townsman's lean mass, kg (Deurenberg): what makes one of the infected a brute is that he was big and STRONG
   (town-contact.js). With NHANES's weights a brute by mass alone (over 105 kg) was about one man in five; by lean mass
   of 80 kg or more (a man of 1.88 m and 103 kg at 22 % fat) about one in twenty, as the old register's men over 105 kg
   were (EST). */
S.bodyTownLean=function(m     ,h     ,age     ,sex01     ){return m*(1-fatOf(m/(h*h),age,sex01?'M':'F',0));};
/* A child's second deviate, from his own dice (not the register's stream). */
S.bodyTownDeviate=function(seed     ,i     ){
 const a=S.livingDice((seed|0)^0x0b0d75e1,i,0),b=S.livingDice((seed|0)^0x0b0d75e1,i,1);
 return Math.sqrt(-2*D.ln(Math.max(1e-12,a)))*D.cos(2*Math.PI*b);
};

/* ---- whose body: the person behind a unit ------------------------------------------------------------------------ */
/* The register's row, for a townsman or one of the infected that has one (the row's stature and mass are his). */
function rowBody(sim     ,pid     ){
 const town=sim.town,Pp=town&&town.reg&&town.reg.persons;
 /* (6.3.2) FIRST NIGHT's stand-in register (mission-firstnight.js) is a list of rows with no bodies: its people draw
    their own, as anybody who is nobody's row does. */
 if(!Pp||Array.isArray(Pp)||!Pp.age||!Pp.stature||!(pid>=0)||pid>=Pp.n)return null;
 const r=(k     )=>S.livingDice((town.seed|0)^0x51a7e0b5,pid,k);
 const g=(k     )=>{const a=Math.max(1e-12,r(k)),b=r(k+1);return Math.sqrt(-2*D.ln(a))*D.cos(2*Math.PI*b);};
 const age=Pp.age[pid],sex=Pp.sex[pid]?'M':'F',fit=Pp.fit[pid];
 const fitMean=age<10?.55:age<35?.82:age<55?.7:age<70?.5:.32;   // the register's own means (town-register.js)
 const sk=Pp.skills?Pp.skills[pid]:0,trained=(sk&16)?.5:(sk&1)?.3:0;   // a sworn officer, a veteran (EST)
 BS.stats.town++;
 return build({pop:'town',label:'the town ('+(age>=18?'NHANES 2015-2018':'CDC growth charts')+')',sex,age,stature:Pp.stature[pid],mass:Pp.mass[pid],train:trained,
  zLeg:g(0),zArm:g(2),zSh:g(4),zGrip:g(6),zFit:(fit-fitMean)/.14});
}
/* The heart's age and fitness for a man (heart.js heartOf), worked out the same way and not kept: the record does not
   make his heart before the heart does. */
function heartAgeFit(sim     ,u     ,p     ){
 if(u._heart)return u._heart;
 const H=S.heartModel||{age:[19,38]};
 const h=hash((p&&(p.nameKey??p.name)?p.nameKey??p.name:'#'+u.id)+':heart');   // (6.3.3: the name his dice were dealt under)
 const r1=(h&0xffff)/0xffff,r2=((h>>>16)&0xffff)/0xffff;
 const training=p&&p.training!=null?p.training:.5;
 const t=sim.talentOf?sim.talentOf(u):null;
 const measured=p&&p.physical!=null?p.physical:p&&p.skills&&p.skills.fitness!=null?p.skills.fitness:t?t.attr.endurance*.7+t.attr.strength*.1+t.attr.speed*.2:null;
 const age=p&&p.age?p.age:Math.round(H.age[0]+r1*(H.age[1]-H.age[0]));
 return{age,fitness:clamp(measured!=null?measured:.35+r2*.4+training*.22,.25,.98)};
}
/* Which population a man is from: his era's armies on a landing of another time, the US armies of the town and the
   Outbreak, otherwise his side's people. */
P.bodyPopOf=function(u     ){
 if(u.police)return'police';
 if(u.civilian||u.vip&&u.routine&&u.routine.unarmed)return'usCiv';
 const D_=this.landingDoctrine?this.landingDoctrine():null,era=D_&&D_.era;
 if(era==='1944')return u.team?'de1944':'us1944';
 if(era==='cold')return u.team?'su1966':'us1966';
 if(this.outbreak||this.town)return'us2012';
 /* (The trial) a man of an army of his own (kitArmy: the field tools' soldier, the spawn line's drawn army, the trial's
    man of another army) is of that army's people, as his kit and his name are */
 const f=u.kitArmy&&S.factions&&S.factions[u.kitArmy]?u.kitArmy:this.factionKey?this.factionKey(u.team):'coalition';
 return S.bodyPopForFaction(f);
};
/* (6.3.3) An army's people by its faction key: what a battle of no particular era or town draws its men from, and what
   the personnel database (personnel-db.js) draws a man of the roll from when there is no battle. */
S.bodyPopForFaction=function(f     ){
 return f==='federation'?'zarechye':f==='legion'?'valleys':f==='militia'?'basin':f==='baseline'?'mixed':'northsea';
};
function personBody(sim     ,u     ){
 const p=sim.ensurePerson?sim.ensurePerson(u):u.person;
 const key=p?(p.portraitKey||((p.nameKey??p.name??'')+':'+p.id)):'#'+u.id;
 const r=lcg(hash('body:'+key));
 const z=devs(r);
 const pop=sim.bodyPopOf(u);
 /* a townsman with no row: his sex and age from the population, his wind from his own fitness (outbreak.js) */
 if(POP[pop]&&POP[pop].civ){
  const f=u.civ&&u.civ.fit!=null?u.civ.fit:null;
  return drawFrom(pop,null,null,z,{zFit:f!=null?(f-.75)/.2:null});
 }
 /* a soldier or an officer: the heart's age and fitness, the talent's strength (talent.js percentiles, mean .5) */
 const hf=heartAgeFit(sim,u,p);
 const t=sim.talentOf?sim.talentOf(u):null;
 const sex=p&&(p.sex==='F'||p.sex==='female')?'F':'M';
 return drawFrom(pop,sex,hf.age,z,{zGrip:t&&t.attr&&t.attr.strength!=null?logit(t.attr.strength):null,zFit:(hf.fitness-.5)/.23});
}
/* (6.3.3) A soldier's body with no battle running: the record personBody draws for him in one, from his person alone —
   his name, who he is (p.portraitKey, campaign.js), his age if the person carries one, his measured fitness or skills —
   and his army's population. The personnel database (personnel-db.js) reads the roll, the depot and the detachments
   between operations with it. Pure: no battle is asked, nothing is kept, and the draw counter is put back as it was. */
S.bodyOfPerson=function(p     ,pop     ){
 if(!BS.on||!p)return STD;
 const key=p.portraitKey||((p.nameKey??p.name??'')+':'+p.id);   // as personBody keys it (6.3.3: the name his dice were dealt under)
 const z=devs(lcg(hash('body:'+key)));
 const TL=typeof globalThis!=='undefined'?globalThis.CinderTalent:null;
 const t=TL&&TL.make?TL.make(key):null;            // what sim.talentOf gives him in a battle: the same key, the same man
 const hf=heartAgeFit({talentOf:()=>t},{},p);
 const sex=p.sex==='F'||p.sex==='female'?'F':'M';
 const drawn=BS.stats.drawn;
 const rec=drawFrom(POP[pop]&&!POP[pop].civ?pop:'northsea',sex,hf.age,z,
  {zGrip:t&&t.attr&&t.attr.strength!=null?logit(t.attr.strength):null,zFit:(hf.fitness-.5)/.23});
 BS.stats.drawn=drawn;
 return rec;
};
/* One that was nobody on the map: his own dice from the battle's seed and his id. */
function anonBody(sim     ,u     ,pop     ){
 const id=typeof u.id==='number'?u.id:hash(u.id);
 let n=0;const r=()=>S.livingDice((sim.diceSeed|0)^0x0b0d1e5a,id,n++);
 return drawFrom(pop||'usCiv',null,null,devs(r));
}

/* ---- P.bodyOf: the record, made once and kept -------------------------------------------------------------------- */
const ROWS=new WeakMap();
/* One of the infected: the body of the man it was (infection.js turnedFrom), else its row's in the register, else its
   own. Kept with who it was, and made again if that is written after it was first asked (a turned man's turnedFrom and
   pid are written onto it after it is made). */
function infectedBody(sim     ,u     ,tf     ,pid     ){
 if(tf!=null){
  const was=sim.units[tf];
  if(was&&was!==u&&!was.zombie){BS.stats.kept++;return Object.assign({},sim.bodyOf(was));}
 }
 return(pid!=null&&rowBody(sim,pid))||anonBody(sim,u,'usCiv');
}
P.bodyOf=function(u     ){
 if(!BS.on||!u||u.vehicle)return STD;
 if(u.isRow){
  const tf=u.turnedFrom,pid=u.pid;
  let b=ROWS.get(u);if(b!==undefined&&b._tf===tf&&b._pid===pid)return b;
  b=infectedBody(this,u,tf,pid);b._tf=tf;b._pid=pid;
  ROWS.set(u,b);return b;
 }
 if(typeof u.id!=='number'||this.units[u.id]!==u)return STD;   // a mount, a point, a man not yet on the roll
 let b=u.physique;
 /* (Iron 7.72) a frame of the Foundry: the body it was built with (machines.js P.frameBody), made once for its series and
    form, and again if it is asked before its series is known (a man's body is drawn for it until then, as before) */
 if(u.mech&&this.frameBody){
  const fk=u.form+':'+u.series;
  if(b!==undefined&&b&&b._frame===fk)return b;
  const r=this.frameBody(u);
  if(r){r._frame=fk;u.physique=r;return r;}
 }
 if(u.zombie){
  const tf=u.turnedFrom,pid=u.pid;
  if(b!==undefined&&b._tf===tf&&b._pid===pid)return b;     // a man who turned where he stood keeps his own
  b=infectedBody(this,u,tf,pid);b._tf=tf;b._pid=pid;
  u.physique=b;return b;
 }
 if(b!==undefined){
  if(u.pid!=null){if(b._pid===u.pid)return b;}
  else{const p=u.person;if(b._pid===undefined&&b._p===p&&(p===undefined||b._nm===p.name&&b._pk===p.portraitKey))return b;}
 }
 let rec     =u.pid!=null?rowBody(this,u.pid):null;
 if(rec)rec._pid=u.pid;
 else{rec=personBody(this,u);const p=u.person;rec._p=p;rec._nm=p?p.name:undefined;rec._pk=p?p.portraitKey:undefined;}
 /* the fields a zombie's check reads, so that a man who turns where he stands keeps this body */
 rec._tf=u.turnedFrom;if(rec._pid===undefined)rec._pid=u.pid;
 u.physique=rec;
 return rec;
};
/* A row of the store: its mass and contact radius from the body it kept (z-store.js's own rule for the radius). */
P.bodyRowMass=function(u     ){
 if(!BS.on||!u||!u.isRow||!(u.r>=0)||!u.Z)return;
 const b=this.bodyOf(u),c=u.Z.c,r=u.r,ZM=S.zStoreModel,R=ZM&&ZM.rad,km=ZM&&ZM.mass;
 const kind=u.zombie,f=km&&km[kind]&&km.walker?km[kind]/km.walker:1;    // a brute is a big man made bigger
 const m=b.mass*f;
 c.mass[r]=m;
 if(R)c.rad[r]=clamp(R.at*Math.sqrt(m/R.ref),R.min,R.max);
};
P.bodyK=function(u     ){return BS.on&&u&&!u.vehicle?this.bodyOf(u).k:1;};
P.bodyBox=function(u     ){return BS.on&&u&&!u.vehicle?this.bodyOf(u).box:STD.box;};

/* The one API: the current battle's record of him. */
let current     =null;
const baseSetup=P.setup;
P.setup=function(){current=this;return baseSetup.apply(this,arguments);};
S.bodyOf=function(u     ,sim     ){
 const s     =sim||current;
 if(!s||!BS.on)return STD;
 return s.bodyOf(u);
};

/* ---- the readers' arithmetic, kept here so each reader is one line ------------------------------------------------ */
/* Pandolf, Givoni & Goldman (1977): M = 1.5W + 2(W+L)(L/W)^2 + eta(W+L)(1.5V^2 + .35VG), W his mass, L the load, V m/s.
   What moving costs him per kilogram over what it costs the standard man (80 kg) with the same load at the same speed;
   running (from 2.2 m/s) costs about the same per kilogram moved, so there the ratio is (1 + L/W) over (1 + L/80). */
S.bodyEffortRatio=function(W     ,L     ,V     ){
 const W0=BS.std.mass;
 const walk=(w     )=>{const r=L/w;return 1.5+2*(1+r)*r*r+(1+r)*1.5*V*V;};
 const pw=walk(W)/walk(W0),pr=(1+L/W)/(1+L/W0);
 if(V<=1.9)return pw;
 if(V>=2.2)return pr;
 const t=(V-1.9)/.3;return pw+(pr-pw)*t;
};
/* The soft tissue over the organs of his trunk, m (EST). */
S.bodyTrunkDepth=function(b     ){return BS.depth.base+BS.depth.perFat*b.fat*100;};
/* A burst's climb, as a factor on the standard man's. */
S.bodyRecoilK=function(b     ){
 if(!b||b.std)return 1;
 const R=BS.recoil;
 return clamp(CinderDMath.pow(BS.std.mass/b.mass,R.mass)*CinderDMath.pow(1/Math.max(.2,b.strength.index),R.strength),R.lo,R.hi);
};
/* Moving a casualty: the factor on the pace of each way of moving him, and on the time to lift him. */
S.bodyCarryK=function(helper     ,casualty     ,method     ){
 if(!helper||!casualty||helper.std&&casualty.std)return 1;
 const C     =BS.carry,a=C[method]??C.drag;
 const f=helper.strength.index*BS.std.mass/casualty.mass;
 return clamp(CinderDMath.pow(Math.max(.05,f),a),C.lo,C.hi);
};
S.bodyLiftK=function(helper     ,casualty     ){
 if(!helper||!casualty||helper.std&&casualty.std)return 1;
 const C=BS.carry;
 return clamp(casualty.mass/BS.std.mass/Math.max(.2,helper.strength.index),C.liftLo,C.liftHi);
};

/* A burst's climb (fire-modes.js). */
P.bodyRecoilK=function(u     ){return BS.on&&u?S.bodyRecoilK(this.bodyOf(u)):1;};

/* The medical model's readers (medical.js): his blood's share, and a casualty's weight against a helper's strength. */
P.bodyBloodK=function(u     ){return BS.on&&u?this.bodyOf(u).blood.ratio:1;};
P.bodyCarryPace=function(u     ){
 if(!BS.on||!u||u.dragging==null)return 1;
 const v=this.unitById?this.unitById(u.dragging):this.units[u.dragging];
 return v?S.bodyCarryK(this.bodyOf(u),this.bodyOf(v),u.carryMethod||'drag'):1;
};
P.bodyLiftK=function(u     ,patient     ){return BS.on&&u&&patient?S.bodyLiftK(this.bodyOf(u),this.bodyOf(patient)):1;};

/* What moving costs him over the standard man (heart.js, on whatever tires him): his load (locomotion.js), his speed. */
P.bodyEffortK=function(u     ){
 if(!BS.on)return 1;
 const b=this.bodyOf(u);if(b.std)return 1;
 const L=this.locoLoad?this.locoLoad(u):24;
 const V=u._vx!==undefined?Math.sqrt((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0)):(u.groundSpeed||0);
 return S.bodyEffortRatio(b.mass,L,V);
};

/* ---- the trunk's depth: what a round or a fragment spends before the organs ---------------------------------------
   A deeper trunk takes a little of a projectile's energy before the chest or the belly: about a kilojoule and a fifth
   a metre of soft tissue (EST), so two more centimetres take 24 J — a twentieth of a pistol round's, under a hundredth
   of a rifle round's, a large share of a small fragment's. The standard man's depth spends nothing: the wound model's
   figures are his. The infected's tissue is its own (zbody.js). */
const baseHit=P.applyProjectileHit;
if(baseHit)P.applyProjectileHit=function(u     ,p     ){
 /* (Iron 7.72) a frame has no soft tissue over anything: its plates are machines.js's */
 if(!BS.on||!u||u.zombie||u.mech||!p||!(p.energy>0))return baseHit.call(this,u,p);
 const b=this.bodyOf(u);
 if(b.std)return baseHit.call(this,u,p);
 const region=this.hitRegion(u,p);
 if(region!=='chest'&&region!=='abdomen')return baseHit.call(this,u,p);
 const extra=S.bodyTrunkDepth(b)-S.bodyTrunkDepth(STD);
 if(extra===0)return baseHit.call(this,u,p);
 const e=p.energy;
 p.energy=Math.max(0,e-extra*BS.depth.jPerM);
 try{return baseHit.call(this,u,p);}finally{p.energy=e;}
};

/* ---- for the cards ------------------------------------------------------------------------------------------------ */
S.bodyBuildWord=function(b     ){
 if(!b)return'';
 const m=b.bmi;
 return b.age<18?'a child':m<18.5?'slight':m<22?'lean':m<25?'medium':m<27.5?(b.fat<.2?'muscular':'solid'):m<30?(b.fat<.22?'heavily built':'heavy'):m<35?'stout':'very heavy';
};
S.bodyLine=function(b     ){
 if(!b||b.std)return'';
 const cm=Math.round(b.stature*100),ft=Math.floor(b.stature/0.3048),inch=Math.round((b.stature/0.0254)-ft*12);
 return cm+' cm ('+(inch===12?ft+1+'′0″':ft+'′'+inch+'″')+') · '+Math.round(b.mass)+' kg · '+S.bodyBuildWord(b)+' (BMI '+b.bmi.toFixed(1)+', '+Math.round(b.fat*100)+'% fat)';
};
S.bodyDetail=function(b     ){
 if(!b||b.std)return[];
 return[['Height · weight',S.bodyLine(b)],
  ['Build','legs '+Math.round(b.seg.hipH*100)+' cm, arms '+Math.round(b.seg.arm*100)+' cm, shoulders '+Math.round(b.seg.shoulderW*100)+' cm'],
  ['Strength','grip '+Math.round(b.strength.grip)+' kg ('+Math.round(b.strength.index*100)+'% of the standard man)'],
  ['Wind','VO₂max '+Math.round(b.fitness.vo2max)+' mL/kg/min'],
  ['Blood','about '+b.blood.volume.toFixed(1)+' L'],
  ['Drawn from',b.popLabel]];
};
})();
