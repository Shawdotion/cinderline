/* Stage 2 (Neighbourhood), K — knowing and telling (STAGE2-PLAN §10, test-living-2-know; §5.5). Part K1: one store of
   lessons, messages with retelling and trust, reading and counting, needs as the terms of the choice.

   Shape and direction, several seeds, majorities; never golden numbers:
   - retelling: a claim relayed five times among frightened civilians keeps less of its detail, and grows more in its
     count, than the same claim relayed five times on the police net;
   - the gate: two sound-only reports of one group, heard from far apart, are sometimes held as two; more often among
     buildings (echoes) than in the open; a report seen twice close by is one thing;
   - trust: a source whose claim a look refuted is trusted less, and moves the next time less, than one confirmed;
   - lessons: those who saw a turn hold `bite` above those told of it; a stranger's warning moves fewer people than a
     uniform's or kin's, and more after a second source;
   - one store: an officer of a town unit is a person of the register: what he learns on the map is his row's, and his
     row decides by it after his unit has gone; a crew still in its car hears the net into the same row;
   - what he saw (the 6.2 arm's-length question): four body rounds at arm's length that did not stop one carry an
     officer past the line at which he says it; the same four at forty metres in the dark teach less; a round in the face
     that did not stop it teaches `people`, not the head;
   - counting: exact to four, compressed above twenty for the untrained and less for the trained, the error growing with
     the number and with stress and dark;
   - reading: one attacking a man is a man attacking people to one who does not believe in them, one of them to one who
     does; reading takes longer far off and in the dark;
   - needs: the kin need grows with time apart; one who does not know what to do follows a uniform more than a stranger;
     a second helper goes to a rescue more readily than the first;
   - a claim's chain: tellings off the map are in the log with the words used, each caused by the one before.
   Part K2: Tier 1 and the households indoors in full:
   - a walker nobody is near walks on in closed form, unseen; a man with a clear line to where his walk has him promotes
     him there at the next second, within 1 m; promotions are on a line of sight or an act only; conservation by tier
     and place holds every minute of a night;
   - a shot at one house's facade is heard by its household, not by one 100-200 m off.
   About a minute on one core. node tests/test-living-2-know.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation;
const PK=S.townPlaceKinds,ST=S.townStates,FR=S.townFrameCode,SK=S.townSkills;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.floor((b.length-1)/2)]:NaN;};
const report={};
assert(S.talkModel&&S.talkModel.on&&S.needsModel&&S.needsModel.on,'K1\'s models are on by default');

/* A town of the register, awake in the evening (no outbreak), for the constructed checks. */
const towns={};
const townOf=seed=>towns[seed]||(towns[seed]=S.townBuild({seed,population:3000}));
const adults=(town,pred)=>{const P=town.reg.persons,out=[];for(let i=0;i<town.reg.count;i++)if(P.age[i]>=18&&P.state[i]===ST.well&&(!pred||pred(i)))out.push(i);return out;};
const frighten=(town,pid,a)=>{const P=town.reg.persons;P.alarm[pid]=a;P.alarmAt[pid]=town.clock.t;P.asleep[pid]=0;};

test('Retelling: five hops among frightened civilians lose more detail, and grow the count more, than five on the police net',()=>{
 const civ={detail:[],n:[]},net={detail:[],n:[]};let wins=0,runs=0;
 for(let seed=1;seed<=12;seed++){
  const town=townOf(100+seed%4),P=town.reg.persons;
  const people=adults(town,i=>!(P.skills[i]&(SK.police|SK.nurse|SK.exmil))).filter((_,k)=>k%37===seed%37).slice(0,6);
  const cops=adults(town,i=>P.role[i]===S.townRoles.officer||(P.skills[i]&SK.police)).slice(0,6);
  if(people.length<6||cops.length<2)continue;
  for(const p of people)frighten(town,p,.85);
  const cell=town.plan.sites[0].cell;
  const c0={story:S.townNewStory(town),kind:'infected',cell,n:4,frame:FR.sick,conf:1,about:people[0],chain:[],detail:1,hops:0};
  let a=c0,b=c0;
  for(let h=0;h<5;h++){a=S.talkRetell(town,people[h],a,people[h+1],'voice');b=S.talkRetell(town,cops[h%cops.length],b,cops[(h+1)%cops.length],'radio');}
  civ.detail.push(a.detail);civ.n.push(a.n);net.detail.push(b.detail);net.n.push(b.n);
  runs++;if(a.detail<b.detail||a.detail===b.detail&&a.n>b.n)wins++;
 }
 report.retelling={runs,civilianDetail:+mean(civ.detail).toFixed(2),netDetail:+mean(net.detail).toFixed(2),civilianN:median(civ.n),netN:median(net.n)};
 assert(runs>=8,'enough chains');
 assert(mean(civ.detail)<mean(net.detail),'the street keeps less of the detail than the net: '+JSON.stringify(report.retelling));
 assert(median(civ.n)>median(net.n),'and its count grows: four becomes more on the street, stays about four on the net');
 assert(wins>runs/2,'by majority ('+wins+' of '+runs+')');
});

test('The gate: two sound-only reports of one group from far apart are sometimes two; more among buildings; seen twice close by, one',()=>{
 const two={open:0,built:0},N=300;
 const dice=(k)=>{let i=0;return()=>S.livingDice(77,k,i++);};
 for(let k=0;k<N;k++){
  for(const where of ['open','built']){
   const r=dice(k*2+(where==='built'?1:0));
   const a=S.knowEarReport({x:0,y:0},{x:160,y:0},{built:where==='built',rand:r});
   const b=S.knowEarReport({x:0,y:0},{x:-150,y:20},{built:where==='built',rand:r});
   const things=[];
   S.knowMergeThing(things,{kind:'infected',x:a.x,y:a.y,spread:a.spread,n:5,conf:.5},0);
   S.knowMergeThing(things,{kind:'infected',x:b.x,y:b.y,spread:b.spread,n:5,conf:.5},1);
   if(things.length>1)two[where]++;
  }
 }
 report.gate={open:+(two.open/N).toFixed(2),built:+(two.built/N).toFixed(2)};
 assert(two.open>0&&two.open<N/2,'sometimes two in the open, not usually: '+JSON.stringify(report.gate));
 assert(two.built>two.open,'more often among buildings (echoes put a heard place further off than a man believes)');
 const things=[];
 S.knowMergeThing(things,{kind:'infected',x:10,y:10,spread:2,n:3,conf:.9},0);
 S.knowMergeThing(things,{kind:'group',x:13,y:11,spread:2,n:4,conf:.9},1);
 assert.equal(things.length,1,'seen twice a few metres apart: one group');
 assert.equal(things[0].n,4,'counted at the larger count');
});

test('Trust: a source a look refuted is trusted less and moves him less than a confirmed one',()=>{
 let less=0,runs=0;const f={ref:[],conf:[]};
 for(let seed=1;seed<=6;seed++){
  const town=townOf(200+seed),P=town.reg.persons,t=town.clock.t;
  const pool=adults(town).filter((_,k)=>k%53===seed);
  for(let k=0;k+3<pool.length&&k<24;k+=4){
   const [A,B,C,D]=pool.slice(k,k+4);
   for(const p of [A,B,C,D])frighten(town,p,.3);
   const cB=town.plan.sites[seed%town.plan.sites.length].cell,cC=town.plan.sites[(seed+1)%town.plan.sites.length].cell;
   if(cB===cC)continue;
   /* B tells A of a place; A goes and finds nothing. C tells D of another; D finds them there. */
   S.townLearn(town,A,{story:S.townNewStory(town),kind:'infected',cell:cB,n:3,frame:FR.sick,conf:.8,channel:'voice',from:B,alarm:.6},t);
   S.townLearn(town,A,{kind:'seen',cell:cB,n:0,frame:-1,conf:.8,channel:'eye',from:-1,alarm:.2},t+60);
   S.townLearn(town,D,{story:S.townNewStory(town),kind:'infected',cell:cC,n:3,frame:FR.sick,conf:.8,channel:'voice',from:C,alarm:.6},t);
   S.townLearn(town,D,{kind:'seen',cell:cC,n:2,frame:FR.sick,conf:1,channel:'eye',from:-1,alarm:.8},t+60);
   const fr=S.talkTrustFactor(town,A,{channel:'voice',from:B}),fc=S.talkTrustFactor(town,D,{channel:'voice',from:C});
   f.ref.push(fr);f.conf.push(fc);runs++;if(fr<fc)less++;
  }
 }
 report.trust={runs,refuted:+mean(f.ref).toFixed(2),confirmed:+mean(f.conf).toFixed(2),stats:{c:S.talkModel.stats.confirmed,r:S.talkModel.stats.refuted}};
 assert(runs>=6,'enough pairs');
 assert(less>runs/2&&mean(f.ref)<1&&mean(f.conf)>1,'refuted below an even record, confirmed above: '+JSON.stringify(report.trust));
});

test('Lessons: those who saw a turn hold bite above those told; a stranger moves fewer than a uniform or kin, more after a second source',()=>{
 let above=0,runs=0;
 for(let seed=1;seed<=6;seed++){
  const town=townOf(300+seed),t=town.clock.t;
  const pool=adults(town).filter((_,k)=>k%41===seed);
  for(let k=0;k+1<pool.length&&k<20;k+=2){
   const [X,Y]=pool.slice(k,k+2);frighten(town,X,.5);frighten(town,Y,.5);
   S.townLearn(town,X,{story:S.townNewStory(town),kind:'turn',cell:0,n:1,frame:FR.sick,conf:1,channel:'eye',from:-1,about:-1,alarm:1,bitten:true},t);
   const c={story:S.townNewStory(town),kind:'turn',cell:0,n:1,frame:FR.sick,conf:1,about:-1,alarm:1,bitten:true,lesson:{name:'bite',w:2}};
   S.talk.send(X,Y,[c],'voice',{town,t:t+5});
   runs++;if(S.townLesson(town,X,'bite')>S.townLesson(town,Y,'bite'))above++;
  }
 }
 report.biteSeenAboveTold={runs,above};
 assert(above>runs*.8,'seeing a turn teaches the bite more than being told of it ('+above+' of '+runs+')');
 /* Warnings: the share that turn from their evening's routine to something protective, by who said it. */
 const moved={stranger:0,uniform:0,kin:0,stranger2:0},N={stranger:0,uniform:0,kin:0,stranger2:0};
 for(let seed=1;seed<=4;seed++){
  const town=townOf(400+seed),P=town.reg.persons,t=town.clock.t;
  const homes=adults(town,i=>S.townPlaceKind(S.townPlaceOf(town,i))===PK.dwelling&&S.townPlaceOf(town,i)===S.townHomeKey(town,i)&&!P.asleep[i]);
  homes.forEach((pid,k)=>{
   const kind=['stranger','uniform','kin','stranger2'][k%4];
   const hh=S.townHousehold(town,pid);
   const kinPid=hh?hh.members.find(j=>j!==pid&&P.age[j]>=16):undefined;
   if(kind==='kin'&&kinPid==null)return;
   const cell=S.townPlaceCell(town,S.townPlaceOf(town,pid));
   const warn=from=>({story:S.townNewStory(town),kind:'infected',cell,n:3,frame:FR.sick,conf:.8,channel:'voice',from,alarm:.8});
   const stranger=homes[(k+7)%homes.length];
   if(kind==='uniform')S.townLearn(town,pid,{...warn(-1),uniform:true},t);
   else if(kind==='kin')S.townLearn(town,pid,warn(kinPid),t);
   else S.townLearn(town,pid,warn(stranger),t);
   if(kind==='stranger2')S.townLearn(town,pid,warn(homes[(k+11)%homes.length]),t+30);
   const r=S.townDecide(town,pid,t+60,[]);
   N[kind]++;if(r&&r.name!=='ROUTINE')moved[kind]++;
  });
 }
 const share=k=>moved[k]/Math.max(1,N[k]);
 report.warnings={stranger:+share('stranger').toFixed(2),uniform:+share('uniform').toFixed(2),kin:+share('kin').toFixed(2),secondSource:+share('stranger2').toFixed(2),N};
 assert(share('stranger')<share('uniform'),'a uniform moves more than a stranger: '+JSON.stringify(report.warnings));
 assert(share('stranger')<share('kin'),'kin move more than a stranger');
 assert(share('stranger2')>share('stranger'),'a second source moves more than one stranger');
});

test('One store: an officer of a town unit is his row; what he learns on the map his row decides by, and the net reaches a crew in its car',()=>{
 let checked=0;
 for(const seed of [3,4,5]){
  S.settings=S.firstNightSettings('small');
  const s=new S(seed);s.setAutoplay(true);
  const T=s.town.police,P=s.town.reg.persons;
  /* Every crew member of the town's shift has a row of the register, a sworn officer. */
  s.lesson({lessonKind:'police',id:'probe'},'head');
  const crew=T.units.filter(r=>r.agency==='town').flatMap(r=>r.crew);
  assert(crew.length>0&&crew.every(c=>c.lessonPid>=0),'every officer of the shift is a person of the register');
  for(const c of crew)assert(P.role[c.lessonPid]===S.townRoles.officer||(P.skills[c.lessonPid]&SK.police),'and a sworn one');
  assert.equal(new Set(crew.map(c=>c.lessonPid)).size,crew.length,'each his own');
  /* A crew still in its car: what the net tells it is its rows'. */
  const inCar=crew.find(c=>!c.uid);
  if(inCar){const before=S.townLesson(s.town,inCar.lessonPid,'noise');s.lessonHeard(inCar,'noise',1,'test');assert(S.townLesson(s.town,inCar.lessonPid,'noise')>before,'the net reaches his row while he drives in');
   assert(Math.abs(inCar.lessons.noise.a/(inCar.lessons.noise.a+inCar.lessons.noise.b)-S.townLesson(s.town,inCar.lessonPid,'noise'))<1e-6,'and his car reads the same (dispatch.js comes in dark on it)');}
  /* The first officer on the map. */
  let u=null;for(let i=0;i<30*600&&!u;i++){s.step(1/30);u=s.units.find(v=>v.police&&v.alive&&v._lessonPid>=0)||null;}
  if(!u)continue;
  const pid=u._lessonPid;
  s.evidence(u,'head',2,{why:'test'});
  assert(Math.abs(s.lesson(u,'head')-S.townLesson(s.town,pid,'head'))<1e-6,'what he learns on the map is his row\'s');
  assert(Math.abs(s.lessonPeek(u,'head')-S.townView(s.town,pid).head)<1e-6,'and his row decides by it');
  const th=S.townLesson(s.town,pid,'head');
  u.alive=false;u.editorRemoved=true;s.step(1/30);
  assert(Math.abs(S.townView(s.town,pid).head-th)<1e-6,'after his unit has gone, his row still holds it');
  checked++;
 }
 assert(checked>=2,'officers on the map on most nights ('+checked+')');
});

test('What he saw: four body rounds at arm\'s length carry him past the line; at forty metres in the dark, less; the face teaches people',()=>{
 S.settings=S.firstNightSettings('small');
 const s=new S(9);s.setAutoplay(true);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 const mk=k=>s.makeOfficer({role:'PATROL',squad:'K1 '+k,callsign:'K1'},{x:at.x+k*3,y:at.y});
 const near=mk(1),far=mk(2);
 const zn=s.spawnInfected({x:near.x+1,y:near.y},'walker','IDLE'),zf=s.spawnInfected({x:far.x+40,y:far.y},'walker','IDLE');
 const pay=(u,z)=>{for(let i=0;i<4;i++)s.evidence(u,'head',S.lessonsModel.evidence.ownTrunk,{why:'his body hits did not stop it',from:z.id});};
 pay(near,zn);pay(far,zf);
 const tn=s.lesson(near,'head'),tf=s.lesson(far,'head');
 report.armsLength={nearHead:+tn.toFixed(2),farHead:+tf.toFixed(2),flatWas:+((1+2)/(1+2+4)).toFixed(2)};
 assert(tn>=.6&&s.lessonWorthTelling(near,'head'),'four rounds into it at a metre and it came on: past the line, and he says it ('+tn.toFixed(2)+')');
 assert(tf<tn,'the same four at forty metres in the dark teach less ('+tf.toFixed(2)+')');
 /* The face: a round in the jaw that did not stop it teaches `people`, not the head. */
 const h0=s.lesson(near,'head'),p0=s.lessonPeek(near,'people');
 const z2=s.spawnInfected({x:near.x+1.2,y:near.y+.5},'walker','IDLE');
 near.seen=[z2.id];
 s.applyProjectileHit(z2,{owner:near.id,x:z2.x,y:z2.y,z:1.7,vx:-300,vy:0,vz:0,energy:0,mass:.008,hitRegion:'brain'});
 for(let i=0;i<30*3.3;i++)s.step(1/30);
 if(z2.alive&&!z2.incapacitated){
  assert(s.lessonPeek(near,'people')<p0,'a round in the face it shrugged off: not a living man');
  assert(Math.abs(s.lesson(near,'head')-h0)<1e-9||s.lesson(near,'head')>=h0,'and nothing taken off the head');
 }
});

test('Counting: exact to four; compressed above twenty, less for the trained; error grows with the number, stress and dark',()=>{
 const est=(n,o,k)=>{const r=[];for(let i=0;i<400;i++)r.push(S.countEstimate(n,{...o,seed:k,id:i}));return r;};
 for(const v of [1,2,3,4])assert(est(v,{},1).every(x=>x===v),'subitized: '+v);
 const u200=est(200,{},2),t200=est(200,{trained:true},3),u34=est(34,{},4),u10=est(10,{},5);
 const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)*(x-m))));};
 report.counting={u34:median(u34),u200:median(u200),t200:median(t200),sd10:+sd(u10).toFixed(1),sd200:+sd(u200).toFixed(1)};
 assert(median(u200)<200&&median(t200)<200&&median(t200)>median(u200),'two hundred undercounted, the trained less: '+JSON.stringify(report.counting));
 assert(sd(u200)>sd(u10),'scalar variability: the spread grows with the number');
 const calm=est(30,{},6),bad=est(30,{stress:1,dark:1},7);
 assert(sd(bad)>sd(calm),'frightened in the dark, a wider spread');
});

test('Reading: an attacker is a man attacking people to one who does not believe, one of them to one who does; slower far and dark',()=>{
 const a=S.knowRead({d:6,light:.8,attacking:true,frame:FR.crime,bite:.05,rise:.02});
 const b=S.knowRead({d:6,light:.8,attacking:true,frame:FR.sick,bite:.7,rise:.1});
 assert.equal(a.as,'PERSON');assert.equal(a.frame,FR.crime);
 assert.equal(b.as,'INFECTED');assert(b.frame>=FR.sick);
 const near=S.knowRead({d:3,light:.9}),far=S.knowRead({d:35,light:.1});
 assert(far.time>near.time,'reading takes longer far off in the dark');
});

test('Needs: kin grows with time apart; a uniform is followed more than a stranger; a second helper goes more readily',()=>{
 const town=townOf(501),P=town.reg.persons,t=town.clock.t;
 /* Kin. */
 const parents=adults(town,i=>{const hh=S.townHousehold(town,i);return hh&&hh.members.some(j=>P.age[j]<14);});
 let grew=0,tried=0;
 for(const pid of parents.slice(0,30)){
  const hh=S.townHousehold(town,pid),kid=hh.members.find(j=>P.age[j]<14);
  const home=S.townPlaceOf(town,pid),away=S.townPlace(PK.cell,town.plan.sites[0].cell);
  if(S.townPlaceOf(town,kid)===away)continue;
  const was=S.townPlaceOf(town,kid);S.townMove(town,kid,away);
  frighten(town,pid,.6);P.kinWorry[pid]=1;
  P.kinOkAt[pid]=t-60;const k1=S.townCtx(town,pid,t).needs.kin;
  P.kinOkAt[pid]=t-1500;const k2=S.townCtx(town,pid,t).needs.kin;
  S.townMove(town,kid,was);tried++;if(k2>k1)grew++;
 }
 assert(tried>=5&&grew>tried*.7,'not knowing for longer weighs more ('+grew+' of '+tried+')');
 /* Following: in the street, one who saw a uniform go, against one who saw a stranger go. */
 const street=adults(town).slice(0,40),cell=town.plan.sites[1].cell,key=S.townPlace(PK.cell,cell),to=S.townPlace(PK.site,town.plan.sites[2].id);
 const cop=adults(town,i=>P.skills[i]&SK.police)[0]??-1,plain=adults(town,i=>!(P.skills[i]&SK.police)&&P.gun[i]===0)[3];
 const val=(pid,lead)=>{
  const was=S.townPlaceOf(town,pid);S.townMove(town,pid,key);frighten(town,pid,.5);
  town.needs=town.needs||{left:{}};town.needs.left[key]=null;
  S.needsLeft(town,[lead],key,to,0,t);
  const vs=S.townValueOptions(town,pid,S.townCtx(town,pid,t));
  S.townMove(town,pid,was);
  const f=vs.find(v=>v.name==='FOLLOW_LEAD');return f?f.V:null;
 };
 let more=0,cmp=0;
 if(cop>=0)for(const pid of street){if(pid===cop||pid===plain)continue;const a=val(pid,cop),b=val(pid,plain);if(a==null||b==null)continue;cmp++;if(a>b)more++;}
 report.follow={cmp,more};
 assert(cmp>=10&&more>cmp*.8,'a uniform is followed more than a stranger ('+more+' of '+cmp+')');
 /* Helping: the risk of going is less when somebody already went. */
 const hc=town.plan.sites[3].cell;let easier=0,h=0;
 for(const pid of street.slice(0,20)){
  const was=S.townPlaceOf(town,pid);S.townMove(town,pid,S.townPlace(PK.cell,hc));frighten(town,pid,.5);
  town.contact=town.contact||{};S.townContactState(town).callCtx[pid]={kind:'attack',about:-1,cell:hc,t};
  town.needs.help={};
  const v0=S.townValueOptions(town,pid,S.townCtx(town,pid,t)).find(v=>v.name==='HELP');
  S.needsHelped(town,hc,t,street[39]);
  const v1=S.townValueOptions(town,pid,S.townCtx(town,pid,t)).find(v=>v.name==='HELP');
  S.townMove(town,pid,was);
  if(v0&&v1){h++;if(v1.V>v0.V||v1.V===v0.V&&v0.terms.riskSelf===0)easier++;}
 }
 report.help={h,easier};
 assert(h>=5&&easier===h,'another pair of hands makes going no worse, and better where there is risk ('+easier+' of '+h+')');
});

test('A claim\'s chain: tellings off the map are in the log with his words, each caused by the telling before',()=>{
 const town=S.townBuild({seed:61,population:3000}),P=town.reg.persons,t=town.clock.t;
 /* Somebody at a bar sees an attack; the bar talks; they go home and tell their households. */
 const bar=town.plan.sites.find(s=>s.kind==='bar');
 let start=null;
 if(bar){const key=S.townPlace(PK.site,bar.id);const occ=S.townOcc(town,key).filter(j=>P.state[j]===ST.well);if(occ.length>=2)start=occ[0];}
 if(start==null)start=adults(town,i=>S.townOcc(town,S.townPlaceOf(town,i)).length>=3)[0];
 frighten(town,start,.9);
 S.townLearn(town,start,{story:S.townNewStory(town),kind:'attack',cell:S.townPlaceCell(town,S.townPlaceOf(town,start)),n:2,frame:FR.crime,conf:1,channel:'eye',from:-1,alarm:.95},t);
 S.townRun(town,t+900,5);
 const L=town.log,told=[];
 for(let i=0;i<L.n;i++)if(L.kind[i]===S.townLogCode.told)told.push(i);
 report.chain={told:told.length,withWords:told.filter(i=>L.text[i]).length,caused:told.filter(i=>L.cause[i]>=0&&L.kind[L.cause[i]]===S.townLogCode.told).length};
 assert(told.length>=2,'the news was told on');
 assert(told.every(i=>L.text[i]),'with the words each teller used');
 assert(report.chain.caused>=1,'and a retelling is caused by the telling it came from: '+JSON.stringify(report.chain));
});

/* ---- K2: Tier 1 and the households indoors ---- */
/* These scenes are K2's own machinery on rows at home and an empty street: FIRST NIGHT's opening (town-lod.js
   S.fnStartModel, merged at 6.3) has everybody of a small window on the map from the start, so it is off for them. */
const noOpening=f=>()=>{const F=S.fnStartModel,w=F&&F.on;if(F)F.on=false;try{return f();}finally{if(F)F.on=w;}};
const farPoint=s=>{let best=null,bd=0;
 for(let x=20;x<s.map.w-20;x+=20)for(let y=20;y<s.map.h-20;y+=20){const r=s.roadPointNear?s.roadPointNear({x,y}):{x,y};if(!r)continue;
  let m=1e9;for(const v of s.units)if(v.alive&&!v.editorRemoved&&!v.dead)m=Math.min(m,Math.hypot(v.x-r.x,v.y-r.y));if(m>bd){bd=m;best=r;}}
 return{p:best,clear:bd};};
test('Tier 1: a walker goes unseen in closed form; promoted on a line of sight where his walk had him, within 1 m; conservation every minute',noOpening(()=>{
 const T1=S.tier1Model;assert(T1&&T1.on,'tier1Model on by default');
 const R={unseen:0,promoted:0,within:[],faults:0,made:0};
 for(const seed of [3,4,5]){
  S.settings=S.firstNightSettings('small');
  const s=new S(seed);s.setAutoplay(true);
  for(let i=0;i<30*10;i++)s.step(1/30);
  const town=s.town,P=town.reg.persons;
  const {p,clear}=farPoint(s);if(!p||clear<60)continue;
  let pid=-1;for(let i=0;i<town.reg.count;i++)if(P.tier[i]===2&&P.state[i]===ST.well&&P.age[i]>=18&&P.age[i]<60&&!P.asleep[i]&&P.trip[i]<0&&!S.townKeyInWindow(town,S.townPlaceOf(town,i))){pid=i;break;}
  assert(pid>=0);
  assert(s.tier1Enter(pid,p,S.townHomeKey(town,pid),'edge'),'a row comes onto the window as a walker');
  assert.equal(P.tier[pid],1);
  /* Nobody within reach: he walks on, unseen, as a function of the time. */
  const a=S.tier1Pos(s._tier1.get(pid),s.time);
  let alone=true;
  for(let k=0;k<3;k++){for(let i=0;i<30;i++)s.step(1/30);
   const rec=s._tier1.get(pid);if(!rec)break;const q=S.tier1Pos(rec,s.time);
   for(const v of s.units)if(v.alive&&!v.editorRemoved&&Math.hypot(v.x-q.x,v.y-q.y)<50)alone=false;}
  if(alone){assert.equal(P.tier[pid],1,'nobody near him, nobody sees him: still a walker');R.unseen++;
   const b=S.tier1Pos(s._tier1.get(pid),s.time);assert(Math.hypot(b.x-a.x,b.y-a.y)>1,'and he has walked on');}
  if(P.tier[pid]!==1)continue;
  /* A man with a clear line to where his walk has him: promoted there at the next second. */
  const q=S.tier1Pos(s._tier1.get(pid),s.time);
  let o=null;for(const [dx,dy] of [[8,0],[-8,0],[0,8],[0,-8],[6,6],[-6,-6]]){const at={x:q.x+dx,y:q.y+dy};if(s.ray&&s.ray({x:at.x,y:at.y,z:1.6},{x:q.x,y:q.y,z:1.4}))continue;o=s.makeOfficer({role:'PATROL',squad:'K2 '+seed,callsign:'K2'},at);break;}
  if(!o)continue;
  for(let i=0;i<40&&P.tier[pid]===1;i++)s.step(1/30);
  assert.equal(P.tier[pid],0,'seen, he is a man on the map');
  const L=T1.stats.last;assert.equal(L.why,'sight');assert.equal(L.pid,pid);
  R.promoted++;R.within.push(+Math.hypot(L.unit.x-L.walk.x,L.unit.y-L.walk.y).toFixed(2));
  assert(Math.hypot(L.unit.x-L.walk.x,L.unit.y-L.walk.y)<=1,'where his walk had him');
  /* The night goes on: walkers come and go; nobody is in two tiers or none, and every walker is where his walk is. */
  for(let i=0;i<30*130;i++)s.step(1/30);
  R.faults+=S.tier1Audit(s);
 }
 R.faults+=T1.stats.faults;R.made=T1.stats.made;R.byWhy=T1.stats.byWhy;report.tier1=R;
 assert(R.promoted>=2&&R.unseen>=2,'checked on most nights: '+JSON.stringify(R));
 assert.equal(R.faults,0,'conservation by tier and place holds');
 assert(R.made>R.promoted,'the nights themselves make walkers');
 for(const w in R.byWhy)assert(w==='sight'||w==='act','promoted only on a line of sight or an act ('+w+')');
}));
test('Households indoors: a shot at one house\'s facade is heard there, and not by a household 100-200 m off (the town\'s 100 m ring heard both alike)',noOpening(()=>{
 const R={near:0,far:0,runs:0};
 for(const seed of [3,4,5]){
  S.settings=S.firstNightSettings('small');
  const s=new S(seed);s.setAutoplay(true);
  for(let i=0;i<30*3;i++)s.step(1/30);
  const town=s.town,P=town.reg.persons,bind=town.plan.window.bind;
  const awake=b=>{const out=[];for(const d of bind.buildings[b]||[])for(const j of S.townOcc(town,S.townPlace(PK.dwelling,d)))if(P.tier[j]===2&&P.state[j]===ST.well&&!P.asleep[j]&&P.age[j]>=12)out.push(j);return out;};
  const bs=Object.keys(bind.buildings).filter(b=>awake(b).length>=2&&s.buildings[b]);
  let A=null,B=null;
  for(const a of bs){for(const b of bs){const d=Math.hypot(s.buildings[a].x-s.buildings[b].x,s.buildings[a].y-s.buildings[b].y);if(d>100&&d<200){A=a;B=b;break;}}if(A)break;}
  if(!A)continue;
  const BA=s.buildings[A],ma=awake(A),mb=awake(B);
  const n0=town.log.n;
  /* A suppressed shot two metres off its front wall (120 dB at a metre): through brick, plain there; 100 m on, below notice. */
  const fx=BA.x,fy=BA.y-BA.d/2-2;
  s.soundEvent('suppressed',fx,fy,{L1:120});
  for(let i=0;i<30*2.2;i++)s.step(1/30);
  const L=town.log,ear=S.townChannels.ear,heard=ids=>{const set=new Set(ids);let n=0;for(let i=n0;i<L.n;i++)if(L.kind[i]===S.townLogCode.learned&&L.item[i]===ear&&set.has(L.pid[i]))n++;return n;};
  R.near+=heard(ma)>0?1:0;R.far+=heard(mb)>0?1:0;R.runs++;
 }
 report.facade=R;
 assert(R.runs>=2,'two households to compare on most nights');
 assert(R.near>R.far,'the household it was at heard it more often than the one 100 m off: '+JSON.stringify(R));
}));

/* ==== K3: the town's word; phones complete; arrivals that keep coming ==== */
test('K3 phones: a text gets through where a call is blocked; a dead site sends no alert',()=>{
 const R={blocked:0,delivered:0,read:0,dead:-1,live:-1};
 for(const seed of [301,302]){
  const town=S.townBuild({seed,population:3000}),P=town.reg.persons;S.phonesBuild(town);const N=town.works.phones;
  const A=adults(town,i=>P.phone[i]&&P.tier[i]===2&&S.townPersonAt(town,i)),a=A[0],b=A.find(j=>P.hh[j]!==P.hh[a]);
  const q=S.townPersonAt(town,a),sec=S.phonesSectorAt(N,q.x,q.y);sec.busy=sec.cap+50;   // every voice channel of his sector taken
  const t=town.clock.t;frighten(town,a,.8);P.asleep[b]=0;
  const c1=S.phonesPlace(town,t,a,b,{}),c2=S.phonesText(town,t,a,b,[{kind:'phone',cell:5,n:3,frame:FR.crime,conf:.7,alarm:.6}]);
  const n0=town.log.n;S.townRun(town,t+90,5);
  if((town.phoneEvents||[]).some(e=>e.kind==='call:blocked'&&e.call.id===c1))R.blocked++;
  if(N.calls[c2].state==='delivered')R.delivered++;
  for(let i=n0;i<town.log.n;i++)if(town.log.kind[i]===S.townLogCode.read&&town.log.pid[i]===b&&town.log.other[i]===a)R.read++;
  if(seed===301){
   for(const s of N.sites)S.phonesSiteDown(town,s.id,true);
   S.townOfficialMessage(town,t+100,{order:'shelter',words:'a test'});S.townRun(town,t+110,5);
   let k=0;for(let i=0;i<town.reg.count;i++)k+=P.official[i];R.dead=k;
   for(const s of N.sites)S.phonesSiteDown(town,s.id,false);
   S.townOfficialMessage(town,t+120,{order:'shelter',words:'a test'});S.townRun(town,t+130,5);
   k=0;for(let i=0;i<town.reg.count;i++)k+=P.official[i];R.live=k;
  }
 }
 report.phones=R;
 assert.equal(R.blocked,2,'the call was blocked on a full sector');
 assert.equal(R.delivered,2,'the text queued and was delivered');
 assert(R.read>=2,'and the one it was sent to read it');
 assert.equal(R.dead,0,'with every site dead nobody had the alert');
 assert(R.live>100,'with the sites up, hundreds had it: '+R.live);
});
test('K3 the newsroom: a stricter editor breaks in later on the same feed',()=>{
 const at={};
 for(const k of [2,4]){
  const town=S.townBuild({seed:311,population:3000}),W=S.townWordState(town),t=town.clock.t;W.news.standard=k;
  const A=town.works.answered=[];
  for(let i=0;i<7;i++)A.push({id:i,from:-1,t:t+120*i,attend:true,cell:40+i*3,place:-1});
  S.townRun(town,t+1500,5);at[k]=W.news.brokeAt;
 }
 report.editor=at;
 assert(at[2]!=null&&at[4]!=null,'both broke in');
 assert(at[2]<at[4],'the loose editor first: '+JSON.stringify(at));
});
test('K3 the sirens: when they sound, the infected rows within reach turn to the mast',()=>{
 const town=S.townBuild({seed:321,population:3000}),P=town.reg.persons,plan=town.plan,t=town.clock.t;
 const mast=S.townWordSirens(town)[0],G=plan.cw,rows=[];
 for(const i of adults(town).filter((_,k)=>k%97===0).slice(0,20)){
  const c=Math.floor(S.livingDice(321,i,1)*G*plan.ch);S.townMove(town,i,S.townPlace(PK.cell,c));P.state[i]=ST.infected;P.hunt[i]=0;rows.push(i);
 }
 S.townAt(town,t+1,'word:siren',0,mast);S.townRun(town,t+40,5);
 const near=rows.filter(i=>P.tgt[i]>=0&&S.townCellDist(plan,P.tgt[i],mast.cell)<=3);
 report.sirens={rows:rows.length,hunting:rows.filter(i=>P.hunt[i]).length,toMast:near.length};
 assert(rows.filter(i=>P.hunt[i]).length>=rows.length*.8,'most woke: '+JSON.stringify(report.sirens));
 assert(near.length>=rows.length*.6,'and most turned to the mast: '+JSON.stringify(report.sirens));
});
test('K3 arrivals: at a rate of 0 the night is Living 1b-S\'s; at the default each comes in at a real arrival point',()=>{
 const keep=S.livingParams.tier3Rate.v,offs=['townWordModel','phonesFullModel'].filter(n=>S[n].on);
 for(const n of offs)S[n].on=false;
 const run=(on,rate,seed,secs)=>{S.arrivalsModel.on=on;if(rate)S.livingParams.tier3Rate.v=rate;
  try{const R=S.townPreroll({seed,size:'small'},{maxHours:5,tries:6,seedOpts:{arrivals:true}});S.townRun(R.town,R.town.clock.t+secs,5);return R.town;}
  finally{S.arrivalsModel.on=true;S.livingParams.tier3Rate.v=keep;}};
 try{
  const a=run(false,null,7,1200),b=run(true,{arterialPerHour:0,hospitalEveryH:0},7,1200);
  assert.equal(S.townLogDigest(b),S.townLogDigest(a),'rate 0 is the release\'s night');
  const R={arrived:0,real:0};
  for(const seed of [7,8]){
   const town=run(true,null,seed,7200),plan=town.plan,G=plan.cw,cx=Math.round((G-1)/2),cy=Math.round((plan.ch-1)/2);
   const ends=new Set([cy*G,cy*G+G-1,cx,(plan.ch-1)*G+cx]),L=town.log;
   for(const x of (town.arrivals3||[]).filter(x=>!x.due)){
    R.arrived++;
    let ok=false;for(let i=0;i<L.n;i++)if(L.kind[i]===S.townLogCode.arrival&&L.pid[i]===x.pid){const k=S.townPlaceKind(L.place[i]),id=S.townPlaceId(L.place[i]);
     ok=k===PK.cell?ends.has(id):k===PK.site&&['bus','hospital','care'].includes(plan.sites[id].kind);}
    if(ok)R.real++;
   }
   if(R.arrived)break;
  }
  report.arrivals=R;
  assert(R.arrived>0,'some came in the first two hours');
  assert.equal(R.real,R.arrived,'each at the bus station, an arterial\'s end, the hospital or the care home');
 }finally{for(const n of offs)S[n].on=true;}
});
/* ==== K4: the worker, pictures as views, the beliefs panel ==== */
test('K4 the worker: the pre-roll made on another thread is the inline one, to the digest, and runs on the same',async()=>{
 const {Worker}=require('node:worker_threads');
 const spec={seed:5,size:'small'},opts={maxHours:5,tries:6,seedOpts:{arrivals:true}};
 const inline=S.townPreroll(spec,opts);
 const code="const {parentPort}=require('node:worker_threads');const fs=require('node:fs');const base="+JSON.stringify(base)+";"+
  "globalThis.self=globalThis;globalThis.importScripts=(...l)=>{for(const f of l)require(base+f);};"+
  "globalThis.XMLHttpRequest=class{open(m,u){this.u=u;}send(){this.responseText=fs.readFileSync(base+this.u,'utf8');}};"+
  "globalThis.postMessage=m=>parentPort.postMessage(m);require(base+'town-worker.js');parentPort.on('message',m=>globalThis.onmessage({data:m}));";
 const w=new Worker(code,{eval:true});
 let M;try{M=await new Promise((res,rej)=>{w.once('message',res);w.once('error',rej);w.postMessage({id:1,spec,opts});});}finally{await w.terminate();}
 assert.equal(M.type,'done',M.message);
 const town=S.townRevive(M.result.town);
 report.worker={ms:M.ms,tries:M.result.tries};
 assert.equal(S.townLogDigest(town),S.townLogDigest(inline.town),'the same night to the first call');
 assert.equal(JSON.stringify(S.townCensus(town)),JSON.stringify(S.townCensus(inline.town)),'the same census');
 S.townRun(town,town.clock.t+900,5);S.townRun(inline.town,inline.town.clock.t+900,5);
 assert.equal(S.townLogDigest(town),S.townLogDigest(inline.town),'and the same quarter-hour after it');
});
test('K4 pictures as views: men bunched and reported by two are one to the sergeant; a far report is placed less exactly',()=>{
 const U={1:{id:1,x:100,y:100},2:{id:2,x:110,y:100},3:{id:3,x:120,y:110}};
 const sim={time:100,map:{w:2000,h:2000},seed:9,unitById:id=>U[id],knowLight:()=>1};
 const rep=(by,id,x,y)=>({id,x,y,time:99,source:'sight',confidence:.9,kind:'infantry',vehicle:false,by,team:0});
 const two=S.pictureView(sim,U[1],[rep(2,50,130,150),rep(3,51,134,150)],'a');
 const one=S.pictureView(sim,U[1],[rep(2,50,130,150),rep(2,51,134,150)],'b');
 const own=S.pictureView(sim,U[1],[rep(1,52,140,160)],'c');
 assert.equal(two.length,1,'two men 4 m apart, each reported by a different man, are one to him');
 assert.equal(one.length,2,'reported by one man who saw both, two');
 assert(own[0].x===140&&own[0].y===160,'what he saw himself is where he saw it');
 const err=r=>{let s=0;for(let k=0;k<60;k++){const v=S.pictureView({...sim,time:100+k},U[1],[rep(2,60+k,110+r,100)],'e'+r+k)[0];s+=Math.hypot(v.x-110-r,v.y-100);}return s/60;};
 const near=err(30),far=err(400);report.picture={near:+near.toFixed(2),far:+far.toFixed(2)};
 assert(far>near*5,'placed less exactly at 400 m than at 30 m: '+JSON.stringify(report.picture));
});
test('K4 the beliefs panel: each line says where it came from and how long ago',()=>{
 const town=S.townBuild({seed:331,population:2000}),P=town.reg.persons,t=town.clock.t;
 const pid=adults(town,i=>{const hh=S.townHousehold(town,i);return hh&&hh.kin.length>0;})[0],kin=town.reg.households[S.townHousehold(town,pid).kin[0]].members[0];
 P.tier[pid]=0;S.knowPromote(town,pid,t-200);
 S.townLearn(town,pid,{kind:'attack',cell:12,n:20,frame:FR.crime,conf:.8,channel:'phone',from:kin,alarm:.6,words:'a crowd at the bus station'},t-180);
 const lines=S.talkBeliefLines({town,time:t-town.clock.at0,personOf:()=>pid},{});
 P.tier[pid]=2;delete town.stores[pid];
 report.beliefs=lines.slice(0,2);
 assert(lines.some(l=>/told by phone, by .*\(kin\)/.test(l)&&/3 min ago/.test(l)&&/bus station/.test(l)),'a line with its teller and its age: '+JSON.stringify(lines));
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){const a=Date.now();try{await f();n++;console.log('ok',name,'('+(Date.now()-a)+' ms)');}catch(e){console.error('FAIL',name);console.error(e);process.exitCode=1;}}
 console.log(JSON.stringify(report));
 console.log(n+'/'+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
})();
