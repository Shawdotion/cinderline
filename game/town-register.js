/* GENERATED from src/town-register.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the register: every resident of the town a row (LIVING-PLAN §2.1 town.reg, §2.3, §8.3 D;
   living-population.md §2). Owner: D.

   WHAT. The census of the town, made from its seed before anything happens: one row a person in typed arrays (a structure
   of arrays), and a record a household. Who (household, dwelling, age, sex, role, workplace and shift, body, traits,
   know-how), what he has (a phone, the household's cars, a gun of his own and the household's rounds), where he is (a
   place, a tier, a unit when on the map), his body's state (well, exposed, infected, dead, gone), his mind's Tier 2 view
   (know.js: alarm, frame, sources, the threat he believes in, his lessons, what he believes of his family), his plan
   (choose.js), his ties (household, kin households, friends, neighbours) and his own dice counter.

   Nobody is invented later and nobody is dropped: a person who comes onto the map is the same person, with his family,
   his knowledge and his bite, and goes back into his row when he leaves it (town-lod.js). Every person is in exactly one
   body state, one place and one tier at every moment; S.townCensus sums them (the conservation test).

   THE FIGURES (S.livingParams where shared; EST published here otherwise):
   - households of 2.5 (ACS); sizes one 28 %, two 34 %, three 15 %, four 13 %, five or more 10 % (EST, the ACS shape);
   - cars: 2.08 a household and 8 % with none (NRC; ACS via Pew), drawn 0:.08 1:.22 2:.36 3:.22 4:.12 (mean 2.08);
   - guns: 42 % of adults live with one and 32 % own one (Pew 2023): a household has guns with p .40 (adults in them come
     to about .42), an adult in it owns one with p .76 (.32/.42); guns an owner median 2, mean 4.8 (Azrael et al. 2017); the
     household's rounds median about 200 with a heavy tail (living-generator.md §11.3, EST);
   - phones: 97 % of adults, 70 % of those 11 to 17 (Pew mobile fact sheet; EST below 18);
   - ties: kin households in town 1-3 for most, friends 2-5, neighbours the 2-6 nearest households (living-population.md
     §2, EST); kin outside the town (a destination for leaving) for six households in ten (EST);
   - know-how (living-organized.md M1): veterans 6 %, hunters 5 %, nurses 1 % of adults and the hospital's staff, trades 5 %,
     sworn officers 2 a thousand people (living with their families, on duty or not) (EST, orders of magnitude).

   DICE. A person's own: S.livingDice(town seed, his id, his counter), the counter a column (dice). Nothing draws from a
   shared stream once the town is built, so tiers can be stepped in any order, or in a worker, and a counterfactual differs
   only where it touches somebody (living-population.md §2). The build has its own stream from the seed.

   COST. Build EST 20 ms at 5,000 and 0.2 s at 50,000 (the prototype's; measured on these files in UPDATE-LIVING-D.md);
   about 170 bytes a person in typed arrays.

   S.townRegister.on is the switch (in S.livingSwitches). Off, S.townRegisterBuild makes an empty register. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const REG     ={
 on:true,
 sizes:[[1,.28],[2,.34],[3,.15],[4,.13],[5,.06],[6,.04]],
 cars:[[0,.08],[1,.22],[2,.36],[3,.22],[4,.12]],
 gunHousehold:.40,ownerInGunHousehold:.76,
 /* Stage 2 (G's request k-1): on a grown plan a household takes the next dwelling in the shuffle it fits, two a bedroom
    (EST), looking at most this far ahead (EST). Exact on the filler: plan.grown is the grown town's (S.townGrowModel). */
 byBedrooms:{look:60},
 gunKinds:[[1,.46],[2,.30],[3,.24]],     // handgun, shotgun, rifle as the gun an owner would reach for (EST)
 roundsMedian:200,roundsSigma:1.0,
 phoneAdult:.97,phoneTeen:.70,
 kinAway:.6,
 skills:{exmil:.06,hunter:.05,nurse:.01,builder:.05,police:.002},
 /* Lessons each person starts with, as Beta(a, b) (EST priors, before any evidence): that only the head stops them is
    not believed (a man shot in the chest goes down, everybody knows that); that noise and light draw them, a little;
    that the bitten turn and the dead get up, not at all. beliefs.js (C) reads and writes these columns at Tier 2. */
 priors:{head:[1,5],noise:[1,3],bite:[.3,6],rise:[.2,8]},
 /* Stage 2, K1 (S.talkModel): agents M13's further lessons, with their priors for a resident (EST): that they are still
    people, sick and not dead (4,1); that they cannot run (2,1: the films' shambling dead); that they cannot open doors or
    climb (1,1) and that keeping still hides you from them (1,1), which nobody has a view on; that they smell you (1,4),
    inert until Stage 5's scent. A sworn officer's row starts where an officer of a police unit does (beliefs.js's police
    instance: people stop when they are shot, Beta(1,4); they are people, Beta(2,1)): an officer is a person, and his
    lessons are his row's (LIVING-PLAN §2.2). The model off, the register is the First Night release's to the byte. */
 priors2:{people:[4,1],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]},
 policePriors:{head:[1,4],noise:[1,4],bite:[1,6],rise:[1,6],people:[2,1],slow:[2,1],doors:[1,1],still:[1,1],wind:[1,4]},
 stats:{built:0,ms:0,persons:0}
};
S.townRegister=REG;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townRegister'))L.push('townRegister');}

/* ---- codes ---------------------------------------------------------------------------------------------------- */
const ROLE={child:0,pupil:1,worker:2,home:3,retired:4,careResident:5,hospitalStaff:6,careStaff:7,officer:8,patient:9};
const STATE={well:0,exposed:1,infected:2,dead:3,putDown:4,gone:5};
const PK={none:0,dwelling:1,site:2,cell:3,trip:4,gone:5};
const SKILL={exmil:1,hunter:2,nurse:4,builder:8,police:16,driver:32};
const LESSONS=['head','noise','bite','rise'];
/* K1's further lessons (S.talkModel), in a column of their own (P.lesson2) that only a register built with the model on
   has: S.townLessonNames(town) is the list a town's people hold. */
const LESSONS2=['people','slow','doors','still','wind'];
const FRAMES=['crime','riot','sick','chemical','dead'];
S.townRoles=ROLE;S.townStates=STATE;S.townPlaceKinds=PK;S.townSkills=SKILL;S.townLessons=LESSONS;S.townFrames=FRAMES;
S.townLessons2=LESSONS2;
const ZKIND=['walker','runner','brute','crawler','screamer','bloater'];
S.townInfectedKinds=ZKIND;

/* A place key: kind and id in one number (kind × 2^24 + id), plain and orderable. */
const PKM=16777216;
S.townPlace=(kind     ,id     )=>kind*PKM+id;
S.townPlaceKind=(key     )=>Math.floor(key/PKM);
S.townPlaceId=(key     )=>key%PKM;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function mixSeed(s     ){s=Math.imul(s^(s>>>16),2246822519)>>>0;s=Math.imul(s^(s>>>13),3266489917)>>>0;return(s^(s>>>16))>>>0;}
const pickW=(R     ,table     )=>{let x=R();for(const [v,p] of table){x-=p;if(x<=0)return v;}return table[table.length-1][0];};

/* The person columns. */
const COLS={
 hh:Int32Array,age:Uint8Array,sex:Uint8Array,role:Uint8Array,work:Int32Array,shift:Uint8Array,home:Int32Array,inst:Int32Array,
 stature:Float32Array,mass:Float32Array,fit:Float32Array,
 nerve:Float32Array,social:Float32Array,initiative:Float32Array,trust:Float32Array,presence:Float32Array,empathy:Float32Array,drive:Float32Array,
 skills:Uint8Array,phone:Uint8Array,gun:Uint8Array,
 placeK:Uint8Array,placeId:Int32Array,tier:Uint8Array,unit:Int32Array,trip:Int32Array,group:Int32Array,
 state:Uint8Array,expAt:Float64Array,turnAt:Float64Array,part:Uint8Array,bitBy:Int32Array,expLog:Int32Array,deadAt:Float64Array,
 infKind:Uint8Array,E:Float32Array,tgt:Int32Array,calmAt:Float64Array,hunt:Uint8Array,
 asleep:Uint8Array,sleepAt:Float64Array,wakeAt:Float64Array,
 alarm:Float32Array,alarmAt:Float64Array,srcs:Uint8Array,lastSrc:Int32Array,srcAt:Float64Array,official:Uint8Array,
 thrCell:Int32Array,thrAt:Float64Array,thrN:Uint16Array,
 kinOkAt:Float64Array,kinWorry:Uint8Array,kinHHWorry:Uint8Array,
 plan:Uint8Array,planTgt:Int32Array,planAt:Float64Array,decideAt:Float64Array,lastDecide:Float64Array,decideWhy:Uint8Array,
 dice:Uint32Array,
 attempts:Uint16Array,called:Uint8Array,fails:Uint8Array,conceal:Uint8Array,learnLog:Int32Array
};
const FILL     ={work:-1,home:-1,inst:-1,unit:-1,trip:-1,group:-1,bitBy:-1,expLog:-1,tgt:-1,lastSrc:-1,thrCell:-1,planTgt:-1,learnLog:-1,
 expAt:-1,turnAt:Infinity,deadAt:-1,calmAt:0,decideAt:Infinity,lastDecide:-1e9,srcAt:-1e9,alarmAt:-1e9,thrAt:-1e9,kinOkAt:-1e9,planAt:-1e9,tier:2};
function newPersons(n     ){
 const P     ={n};
 for(const [k,T] of Object.entries(COLS)){P[k]=new T(n);if(FILL[k]!=null)P[k].fill(FILL[k]);}
 P.frame=new Uint8Array(n*FRAMES.length);        // counts over the frames: what he thinks it is
 P.lesson=new Float32Array(n*LESSONS.length*2);  // Beta(a, b) for each lesson
 return P;
}
S.townPersonColumns=Object.keys(COLS);

/* ---- the build ---------------------------------------------------------------------------------------------------- */
S.townRegisterBuild=function(town     ){
 const t0=Date.now();
 const plan=town.plan,N=town.population;
 const reg=town.reg;
 reg.households=[];reg.groups=reg.groups||[];reg.count=0;
 reg.occ={d:[],s:[],c:[]};reg.trips=[];reg.keyDice={};
 if(!REG.on||!plan.cells){reg.persons=newPersons(0);return reg;}
 const R=stream(mixSeed((town.seed|0)^0x0be0b)),gauss=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*CinderDMath.ln(u))*CinderDMath.cos(2*Math.PI*v);};
 const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v;
 const sites=plan.sites,care=sites.filter((s     )=>s.kind==='care'),hosp=sites.find((s     )=>s.kind==='hospital');
 const careRes=care.reduce((s     ,c     )=>s+c.beds,0),patients=hosp?Math.round(hosp.beds*.63):0;
 const cap=N+16;
 const P     =reg.persons=newPersons(cap);
 let np=0;
 const H=reg.households;
 const nameSeed=mixSeed(town.seed|0);
 const newPerson=(age     ,sex     ,hh     )=>{
  const i=np++;
  P.age[i]=age;P.sex[i]=sex;P.hh[i]=hh;
  const adult=age>=18;
  /* Bodies (physique.js, S.bodySizeModel): the same deviates — one for stature, one for an adult's BMI, so the town's
     stream is where it was — read through NHANES 2015-2018 by sex and age (the old shrinking), and a child's through
     the CDC growth charts (his BMI's deviate his own dice). These are his body: S.bodyOf reads them. Off, as before. */
  const BSM=S.bodySizeModel;
  if(BSM&&BSM.on&&S.bodyTownDraw){
   const z1=gauss(),z2=adult?gauss():S.bodyTownDeviate(town.seed,i);
   const b=S.bodyTownDraw(age,sex,z1,z2);P.stature[i]=b.stature;P.mass[i]=b.mass;
  }else{
  const st=adult?(sex?1.76:1.62)+gauss()*(sex?.07:.065):clamp(.75+age*.055,.75,1.7)+gauss()*.05;
  P.stature[i]=st;P.mass[i]=clamp((adult?26.5+gauss()*4.5:17+age*.3)*st*st,12,180);
  }
  P.fit[i]=clamp((age<10?.55:age<35?.82:age<55?.7:age<70?.5:.32)+gauss()*.14,.12,1.2);
  P.nerve[i]=clamp(.5+gauss()*.18,0,1);P.social[i]=clamp(.5+gauss()*.2,0,1);P.initiative[i]=clamp(.45+gauss()*.2,0,1);
  P.trust[i]=clamp(.55+gauss()*.2,0,1);P.presence[i]=clamp(.5+gauss()*.18,0,1);P.empathy[i]=clamp(.55+gauss()*.18,0,1);P.drive[i]=clamp(.5+gauss()*.18,0,1);
  P.phone[i]=age>=18?(R()<REG.phoneAdult?1:0):age>=11?(R()<REG.phoneTeen?1:0):0;
  const s=(adult?22.9:age<11?20.5:21.8)+gauss()*(adult?.9:.5),w=6.7+gauss()*.6;
  P.sleepAt[i]=s*3600;P.wakeAt[i]=(w+24)*3600;
  for(let k=0;k<LESSONS.length;k++){const pr=REG.priors[LESSONS[k]];P.lesson[(i*LESSONS.length+k)*2]=pr[0];P.lesson[(i*LESSONS.length+k)*2+1]=pr[1];}
  return i;
 };
 /* Households into dwellings: the dwellings in a fixed shuffle, so the vacant ones are spread through the town. */
 const order=plan.dwellings.map((d     )=>d.id);
 for(let k=order.length-1;k>0;k--){const j=Math.floor(R()*(k+1));const t=order[k];order[k]=order[j];order[j]=t;}
 let di=0;
 const residents=N-careRes-patients;
 while(np<residents&&di<order.length){
  const n=Math.min(pickW(R,REG.sizes),residents-np);
  if(plan.grown&&REG.byBedrooms)for(let j=di,lim=Math.min(order.length,di+REG.byBedrooms.look);j<lim;j++)
   if(n<=2*Math.max(1,plan.dwellings[order[j]].bedrooms)){const t=order[di];order[di]=order[j];order[j]=t;break;}
  const dwId=order[di++],dw=plan.dwellings[dwId],h=H.length;
  const gunHH=R()<REG.gunHousehold;
  const hh     ={id:h,dwelling:dwId,members:[],cars:pickW(R,REG.cars),guns:0,rounds:0,kin:[],nb:[],away:R()<REG.kinAway,group:-1,barred:0,
   lit:1,dark:0,openings:null};
  dw.household=h;H.push(hh);
  for(let k=0;k<n;k++){
   let age;if(k<2)age=R()<.2?65+Math.floor(R()*25):18+Math.floor(R()*47);else age=R()<.85?Math.floor(R()*18):18+Math.floor(R()*30);
   const sex=k===0?(R()<.5?1:0):k===1?(P.sex[hh.members[0]]?0:1):(R()<.5?1:0);
   const i=newPerson(age,sex,h);hh.members.push(i);
   P.home[i]=dwId;
   P.role[i]=age<5?ROLE.child:age<18?ROLE.pupil:age>=65?ROLE.retired:(R()<.72?ROLE.worker:ROLE.home);
   if(age>=18){
    if(gunHH&&R()<REG.ownerInGunHousehold){P.gun[i]=pickW(R,REG.gunKinds);hh.guns+=Math.max(1,Math.round(CinderDMath.exp(CinderDMath.ln(2)+gauss()*1.0)));}
    let sk=0;const sh=REG.skills;
    if(R()<sh.exmil*(sex?1.7:.3))sk|=SKILL.exmil;if(R()<sh.hunter*(sex?1.6:.4)||P.gun[i]===3&&R()<.5)sk|=SKILL.hunter;
    if(R()<sh.nurse*(sex?.4:1.6))sk|=SKILL.nurse;if(R()<sh.builder*(sex?1.7:.3))sk|=SKILL.builder;
    if(age<60&&R()<sh.police/.75)sk|=SKILL.police;
    if(hh.cars>0)sk|=SKILL.driver;
    P.skills[i]=sk;
   }
  }
  if(gunHH&&!hh.guns){const a=hh.members.find((i     )=>P.age[i]>=18);if(a!=null){P.gun[a]=pickW(R,REG.gunKinds);hh.guns=1;}}
  if(hh.guns)hh.rounds=Math.round(REG.roundsMedian*CinderDMath.exp(gauss()*REG.roundsSigma));
 }
 /* The care homes' residents and the hospital's patients: residents of the town with no household here. */
 for(const c of care)for(let k=0;k<c.beds&&np<N;k++){const i=newPerson(70+Math.floor(R()*28),R()<.65?0:1,-1);P.role[i]=ROLE.careResident;P.fit[i]=.15+R()*.2;P.home[i]=-1;P.inst[i]=c.id;}
 if(hosp)for(let k=0;k<patients&&np<N;k++){const i=newPerson(30+Math.floor(R()*60),R()<.5?0:1,-1);P.role[i]=ROLE.patient;P.fit[i]=.12+R()*.25;P.home[i]=-1;P.inst[i]=hosp.id;}
 P.n=np;reg.count=np;
 /* Work: workers to workplaces by their staff, by shift; a quarter work out of town (home by evening). Night staff of
    the hospital and the care homes are the hospital's and the care homes' own roles. */
 const WP=plan.workplaces,shifts=['day','evening','night'];
 const seats=[];for(const w of WP)for(let s=0;s<3;s++)for(let k=0;k<w.staff[shifts[s]];k++)seats.push(w.id*4+s);
 for(let k=seats.length-1;k>0;k--){const j=Math.floor(R()*(k+1));const t     =seats[k];seats[k]=seats[j];seats[j]=t;}
 let si=0;
 for(let i=0;i<np;i++){
  if(P.role[i]!==ROLE.worker)continue;
  if(R()<S.townPlanModel.outOfTown||si>=seats.length){P.work[i]=-1;continue;}
  const s=seats[si++],w=WP[Math.floor(s/4)],sh=s%4;P.work[i]=w.id;P.shift[i]=sh;
  const kind=w.kind;
  if(kind==='hospital'){P.role[i]=ROLE.hospitalStaff;if(R()<.3)P.skills[i]|=SKILL.nurse;}
  else if(kind==='care')P.role[i]=ROLE.careStaff;
  if(kind==='police'){P.role[i]=ROLE.officer;P.skills[i]|=SKILL.police;}
 }
 /* Ties. Kin households: one to three for most (the prototype's rule); friends two to five; neighbours the nearest few
    households, found cell by cell. */
 const NH=H.length;
 for(let h=0;h<NH;h++){const k=Math.floor(R()*3)+(R()<.7?1:0);for(let j=0;j<k;j++){const o=Math.floor(R()*NH);if(o!==h&&!H[h].kin.includes(o)){H[h].kin.push(o);H[o].kin.push(h);}}}
 const byCell=new Map();
 for(const hh of H){const d=plan.dwellings[hh.dwelling],c=plan.buildings[d.building].cell;(byCell.get(c)||byCell.set(c,[]).get(c)).push(hh.id);}
 const G=plan.cw;
 for(const hh of H){
  const d=plan.dwellings[hh.dwelling],c=plan.buildings[d.building].cell,want=2+Math.floor(R()*5),cand=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=c%G+dx,y=Math.floor(c/G)+dy;if(x<0||y<0||x>=G||y>=plan.ch)continue;for(const o of byCell.get(y*G+x)||[])if(o!==hh.id){const od=plan.dwellings[H[o].dwelling];cand.push([Math.hypot(od.entrance[0]-d.entrance[0],od.entrance[1]-d.entrance[1]),o]);}}
  cand.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(let k=0;k<cand.length&&hh.nb.length<want;k++)hh.nb.push(cand[k][1]);
 }
 /* Friends: a compressed list (start offsets, then the ids). */
 const fs=new Int32Array(np+1),fl=[];
 for(let i=0;i<np;i++){fs[i]=fl.length;if(P.age[i]<12)continue;const k=2+Math.floor(R()*4);for(let j=0;j<k;j++){const o=Math.floor(R()*np);if(o!==i&&P.hh[o]!==P.hh[i])fl.push(o);}}
 fs[np]=fl.length;reg.friendStart=fs;reg.friends=Int32Array.from(fl);
 /* The plan's people per cell, and the contents' seed of guns and rounds (the ledger's, Stage 2). */
 for(const hh of H){const d=plan.dwellings[hh.dwelling],c=plan.buildings[d.building].cell;plan.cells.pop[c]+=hh.members.length;
  if(hh.guns)plan.contents.push({building:d.building,dwelling:d.id,stock:{guns:hh.guns,rounds:hh.rounds}});}
 reg.names=nameSeed;
 /* K1 (S.talkModel): every person's further lessons, and a sworn officer's row with the police instance's priors. No draw
    is taken, so the rest of the town is the same town. */
 if(S.talkModel&&S.talkModel.on){
  const L2=P.lesson2=new Float32Array(cap*LESSONS2.length*2),pr2     =REG.priors2,pp     =REG.policePriors;
  for(let i=0;i<np;i++){
   const sworn=P.role[i]===ROLE.officer||(P.skills[i]&SKILL.police);
   for(let k=0;k<LESSONS2.length;k++){const pr=sworn?pp[LESSONS2[k]]:pr2[LESSONS2[k]];L2[(i*LESSONS2.length+k)*2]=pr[0];L2[(i*LESSONS2.length+k)*2+1]=pr[1];}
   if(sworn)for(let k=0;k<LESSONS.length;k++){const pr=pp[LESSONS[k]];P.lesson[(i*LESSONS.length+k)*2]=pr[0];P.lesson[(i*LESSONS.length+k)*2+1]=pr[1];}
  }
 }
 REG.stats.built++;REG.stats.persons+=np;REG.stats.ms+=Date.now()-t0;
 reg.ms=Date.now()-t0;
 return reg;
};

/* ---- places and occupancy --------------------------------------------------------------------------------------- */
function occList(town     ,key     ,make     ){
 const O=town.reg.occ,k=S.townPlaceKind(key),id=S.townPlaceId(key);
 const arr=k===PK.dwelling?O.d:k===PK.site?O.s:k===PK.cell?O.c:null;
 if(!arr)return null;
 let a=arr[id];if(!a&&make)a=arr[id]=[];
 return a||null;
}
/* Who is at a place now (an array; do not keep it). */
S.townOcc=function(town     ,key     ){return occList(town,key,false)||[];};
/* Move a person to a place (a key), keeping the occupancy lists. A trip or out of town is a place with no list. */
S.townMove=function(town     ,pid     ,key     ){
 const P=town.reg.persons;
 const old=S.townPlace(P.placeK[pid],P.placeId[pid]);
 /* Stage 2, K1 (S.talkModel): moved to where he already is, the lists stay as they were. Stage 1 took him out and put him
    at the end of his own place's list, so a person promoted and demoted with nothing happening came back last in his
    house's order: who is told first, who goes with whom and who helps were then drawn in another order, and his next
    choice came at another time (R2; one person in eight of test-living-1-town's round trips, design-work/stage2/k/r2b.cjs).
    The one store's round trip is exact with it. */
 if(S.talkModel&&S.talkModel.on&&P.placeK[pid]&&old===key){const a=occList(town,key,false);if(!a||a.includes(pid))return;}
 if(P.placeK[pid]){const a=occList(town,old,false);if(a){const j=a.indexOf(pid);if(j>=0){a[j]=a[a.length-1];a.pop();}}}
 const k=S.townPlaceKind(key),id=S.townPlaceId(key);
 P.placeK[pid]=k;P.placeId[pid]=id;
 const a=occList(town,key,true);if(a)a.push(pid);
};
S.townPlaceOf=function(town     ,pid     ){const P=town.reg.persons;return S.townPlace(P.placeK[pid],P.placeId[pid]);};
S.townHomeKey=function(town     ,pid     ){const h=town.reg.persons.home[pid];return h>=0?S.townPlace(PK.dwelling,h):-1;};
/* Where a place is, in town metres, and its cell. */
S.townPlaceXY=function(town     ,key     ){
 const plan=town.plan,k=S.townPlaceKind(key),id=S.townPlaceId(key);
 if(k===PK.dwelling){const d=plan.dwellings[id];return{x:d.entrance[0],y:d.entrance[1]};}
 if(k===PK.site){const s=plan.sites[id];return{x:s.x,y:s.y};}
 if(k===PK.cell)return S.townCellXY(plan,id);
 if(k===PK.trip){const T=town.reg.trips[id];return T?S.townCellXY(plan,T.path[Math.max(0,Math.min(T.path.length-1,T.i-1))]??T.fromCell):{x:0,y:0};}
 return{x:-1,y:-1};
};
/* Where a person is, in town metres (phones.js asks it for a caller's sector): his place's point. */
/* Where a call says it is, in town metres: the caller's own place, or his home, when what he reports is in that place's
   cell (he is there, or it is his house); otherwise the middle of the 100 m cell he believes it is in. */
S.townCallPoint=function(town     ,call     ){
 for(const key of [call.place,call.from!=null?S.townHomeKey(town,call.from):-1]){
  if(key==null||key<0)continue;
  const q=S.townPlaceXY(town,key);if(q.x<0&&q.y<0)continue;
  if(call.cell==null||call.cell<0||S.townPlaceCell(town,key)===call.cell)return q;
 }
 return call.cell!=null&&call.cell>=0?S.townCellXY(town.plan,call.cell):null;
};
/* The dwelling a call is about, by the same rule (his place or his home, when what he reports is in its cell); -1 when
   it is about the street. */
S.townCallDwelling=function(town     ,call     ){
 for(const key of [call.place,call.from!=null?S.townHomeKey(town,call.from):-1]){
  if(key==null||key<0||S.townPlaceKind(key)!==PK.dwelling)continue;
  if(call.cell==null||call.cell<0||S.townPlaceCell(town,key)===call.cell)return S.townPlaceId(key);
 }
 return -1;
};
S.townPersonAt=function(town     ,pid     ){const R=town&&town.reg;if(!R||!R.persons||Array.isArray(R.persons)||!(pid>=0&&pid<R.count))return null;const q=S.townPlaceXY(town,S.townPlaceOf(town,pid));return q.x<0&&q.y<0?null:q;};
S.townPlaceCell=function(town     ,key     ){
 const plan=town.plan,k=S.townPlaceKind(key),id=S.townPlaceId(key);
 if(k===PK.dwelling)return plan.buildings[plan.dwellings[id].building].cell;
 if(k===PK.site)return plan.sites[id].cell;
 if(k===PK.cell)return id;
 if(k===PK.trip){const T=town.reg.trips[id];return T?(T.path[Math.max(0,Math.min(T.path.length-1,T.i-1))]??T.fromCell):-1;}
 return-1;
};
S.townPos=function(town     ,pid     ){const P=town.reg.persons;return S.townPlaceXY(town,S.townPlace(P.placeK[pid],P.placeId[pid]));};
S.townPlaceText=function(town     ,key     ){
 const plan=town.plan,k=S.townPlaceKind(key),id=S.townPlaceId(key);
 if(k===PK.dwelling){const d=plan.dwellings[id],b=plan.buildings[d.building],c=b.cell;const hh=d.household>=0?town.reg.households[d.household]:null;
  return(hh&&hh.members.length?'the '+S.townSurname(town,hh.members[0])+"s' "+(b.kind==='apartment'?'flat':'house'):'a '+(b.kind==='apartment'?'flat':'house'))+' on '+S.townCellName(plan,c);}
 if(k===PK.site){const s=plan.sites[id];return(s.label||s.kind)+(s.kind==='bar'?' on '+S.townCellName(plan,s.cell):'');}
 if(k===PK.cell)return S.townCellName(plan,id);
 if(k===PK.trip)return'the street';
 if(k===PK.gone)return'out of town';
 return'';
};

/* ---- dice ------------------------------------------------------------------------------------------------------- */
/* A person's next draw: his own, whatever else is happening in the town. */
S.townRand=function(town     ,pid     ){const P=town.reg.persons;return S.livingDice(town.seed,pid,P.dice[pid]++);};
/* Draws for what is not one person (a household's choice of who bars which door): keyed by a stable name. */
S.townRandKey=function(town     ,key     ){const D=town.reg.keyDice;const n=D[key]=(D[key]||0)+1;let h=0x9e3779b9;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),0x01000193);return S.livingDice(town.seed,(h>>>1)|0x40000000,n);};
S.townGauss=function(town     ,pid     ){const a=Math.max(1e-9,S.townRand(town,pid)),b=S.townRand(town,pid);return Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);};
S.townLognormal=function(town     ,pid     ,median     ,sigma     ){return median*CinderDMath.exp(sigma*S.townGauss(town,pid));};

/* ---- who ---------------------------------------------------------------------------------------------------------- */
const FIRST_M=['James','John','Robert','Michael','David','William','Richard','Joseph','Thomas','Charles','Daniel','Matthew','Anthony','Mark',
 'Steven','Paul','Andrew','Joshua','Kevin','Brian','George','Edward','Ronald','Timothy','Jason','Ryan','Jacob','Gary','Luis','Dale','Marcus','Ray'];
const FIRST_F=['Mary','Patricia','Jennifer','Linda','Elizabeth','Barbara','Susan','Jessica','Sarah','Karen','Lisa','Nancy','Betty','Sandra',
 'Margaret','Ashley','Kimberly','Emily','Donna','Michelle','Carol','Amanda','Melissa','Deborah','Laura','Rebecca','Maria','Ruth','Marta','Ana','Grace','Rosa'];
const SURN=['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson',
 'Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson',
 'Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell',
 'Mitchell','Carter','Roberts','Okafor','Varga','Kowalski','Ortiz','Novak','Reyes','Murphy','Kelly','Price','Ward'];
const h32=(a     ,b     )=>{let h=Math.imul(a^0x27d4eb2d,0x165667b1)^b;h=Math.imul(h^(h>>>15),0x85ebca6b);return(h^(h>>>13))>>>0;};
S.townSurname=function(town     ,pid     ){const P=town.reg.persons,h=P.hh[pid];return SURN[h32(town.reg.names|0,h>=0?h:100000+pid)%SURN.length];};
S.townName=function(town     ,pid     ){
 if(pid==null||pid<0||!town.reg.persons||pid>=town.reg.count)return'somebody';
 const P=town.reg.persons,f=(P.sex[pid]?FIRST_M:FIRST_F)[h32((town.reg.names|0)^0x5bd1e995,pid)%(P.sex[pid]?FIRST_M.length:FIRST_F.length)];
 return f+' '+S.townSurname(town,pid);
};
/* (6.3.3) ONE NAME (S.oneNameModel): a person of the town on the map is called by this name on his card in the battle too
   (outbreak.js addCivilian), not by a soldier's name the battle drew for him (people.js), which the Field Inspector showed
   while the town's log and cards said this one. What the battle dealt him under its name (his talent, his heart, his
   body's dice) stays his (p.nameKey). Off, as 6.3.2. */
S.oneNameModel={on:true};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('oneNameModel'))L.push('oneNameModel');}
S.townIsAdult=(town     ,pid     )=>town.reg.persons.age[pid]>=18;
S.townAble=(town     ,pid     )=>{const P=town.reg.persons;return P.age[pid]>=14&&P.state[pid]<=1&&P.fit[pid]>.2;};
S.townHousehold=(town     ,pid     )=>{const h=town.reg.persons.hh[pid];return h>=0?town.reg.households[h]:null;};
S.townFriends=function(town     ,pid     ){const s=town.reg.friendStart;return s?town.reg.friends.subarray(s[pid],s[pid+1]):[];};
/* Lesson columns: Beta(a, b) of a lesson for a person at Tier 2 (beliefs.js, C's engine, reads and writes them). */
S.townLessonIndex=(name     )=>LESSONS.indexOf(name);
S.townLessonAB=function(town     ,pid     ,name     ){
 const k=LESSONS.indexOf(name);
 if(k<0){const sl=S.townLessonSlot(town,pid,name);if(sl)return[sl[0][sl[1]],sl[0][sl[1]+1]];const pr=REG.priors2[name]||[1,1];return[pr[0],pr[1]];}
 const L=town.reg.persons.lesson,j=(pid*LESSONS.length+k)*2;return[L[j],L[j+1]];
};
/* The lessons a town's people hold (K1: nine when its register was built with S.talkModel on, else Stage 1's four), and
   where one of a person's is kept: [column, index of a] (b follows), or null for a lesson his register has no room for. */
S.townLessonNames=function(town     ){const P=town&&town.reg&&town.reg.persons;return P&&P.lesson2?LESSONS.concat(LESSONS2):LESSONS;};
S.townLessonSlot=function(town     ,pid     ,name     ){
 const P=town.reg.persons;let k=LESSONS.indexOf(name);
 if(k>=0)return[P.lesson,(pid*LESSONS.length+k)*2];
 k=LESSONS2.indexOf(name);
 return k>=0&&P.lesson2?[P.lesson2,(pid*LESSONS2.length+k)*2]:null;
};

/* ---- conservation (the test sums these every minute) ---------------------------------------------------------- */
S.townCensus=function(town     ){
 const P=town.reg.persons,n=town.reg.count;
 const byState=[0,0,0,0,0,0],byTier     ={0:0,1:0,2:0},byPlace=[0,0,0,0,0,0];let bad=0;
 for(let i=0;i<n;i++){byState[P.state[i]]++;byTier[P.tier[i]]=(byTier[P.tier[i]]||0)+1;byPlace[P.placeK[i]]++;}
 /* Each occupancy list holds only people whose place it is, once. */
 let listed=0;const O=town.reg.occ;
 for(const [k,arr] of [[PK.dwelling,O.d],[PK.site,O.s],[PK.cell,O.c]])arr.forEach((a     ,id     )=>{if(!a)return;for(const p of a){listed++;if(P.placeK[p]!==k||P.placeId[p]!==id)bad++;}});
 const placed=byPlace[PK.dwelling]+byPlace[PK.site]+byPlace[PK.cell];
 const sum=(a     )=>a.reduce((s     ,v     )=>s+v,0);
 return{count:n,byState,byTier,byPlace,listed,placed,bad,
  ok:sum(byState)===n&&(byTier[0]+byTier[1]+byTier[2])===n&&sum(byPlace)===n&&listed===placed&&bad===0&&byPlace[PK.none]===0};
};
})();
