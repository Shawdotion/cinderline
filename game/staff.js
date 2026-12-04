/* GENERATED from src/staff.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — the staff: who works in the headquarters, what they do with their week, and what it does.

   The base of operations was a readout. headquarters.js put figures in rooms because the campaign was doing
   things — men were in hospital, a vehicle was being repaired, stores were coming up — but the figures did
   none of it. The workshop made a knocked-out vehicle good every other week whoever was in it, the hospital
   took a week off everybody's wound however many there were, a lorry came back from the fitters every week,
   and the depot's best clerk went to a rifle section because there was nowhere else for him to go.

   Now the headquarters is people doing work, and the work is what happens.

     WHO       Each cell has posts. Men the depot streamed to the rear (the orderly room and stores; technical
               and analytical) are posted to the cell they are best at, and the rest of the posts are filled by
               staff attached from battalion: named, with talent of their own (talent.js), drawn once and kept.
               A man posted to the staff is off the fighting strength: he is not fielded.
     HOURS     A man on the staff is on duty about nine hours a day, every day. When the cell's work is more
               than that will do, its chief keeps them on — up to twelve — and men kept on get tired: a tired
               man works slower, and it takes weeks at ordinary hours to come back from it.
     RATE      What an hour of his is worth is the trade's work and what he is built for: a fitter's hands and
               head, an analyst's wits, a storeman's back and application. The depot's written assessment counts
               where the trade is paper.
     THE WORK  Each week each cell has a list of jobs, taken from what the campaign is actually doing, and works
               down it in the order the job is done in a real headquarters:

     OPERATIONS ROOM   The log, the map and the returns; a casualty return and a letter for each man killed or
                       hurt; the orders for the week's operation; a deception plan when there is one; and the
                       postings — every man coming forward from the depot is documented, kitted and found a
                       section by the orderly room, and a room drowning in casualty returns posts fewer of them.
                       A deception plan worked properly is harder to see through.
     INTELLIGENCE      Every report that comes in — the battle's contact reports, a patrol's, each prisoner
                       questioned, the scouts', what the sabotage told us — is read, collated and put on the
                       picture. What is not got to waits a week and then is not worth having. The picture is as
                       good as the share of it that was worked and the men who worked it.
     SIGNALS           Keeping the net up for the week's operation and the watch on it, and with the hours left
                       over, the work that keeps the other side from reading it: changing the codes, checking the
                       procedure, keeping the traffic down. A signals cell with no time to spare leaks.
     QUARTERMASTER     Every tonne that comes forward is received, broken down and issued: what the storemen
                       cannot handle this week stays at the railhead, whatever the lorries could have carried.
     MEDICAL SECTION   With a field hospital, a wounded man is out for half as long — if he is nursed. Care is
                       hours: a light wound a few a week, a bad one most of a day. A ward with more beds than
                       hands gives each man less, and men recover slower when they get less. The worst are seen
                       first.
     WORKSHOP          Maintenance first, on every lorry and vehicle the company runs — and a fleet that is not
                       maintained breaks down more. Then, with a workshop built, the lorries waiting for a fitter,
                       and then the hull on the blocks: a knocked-out vehicle is weeks of work, and it comes back
                       when the hours have been put into it.

   THE CYBER CELL. A room for it is built and wired; nobody is in it and nothing is run from it. By decision,
   not by omission.

   Calibration (UPDATE-HEADQUARTERS-49.md): the reference standard of each piece of work — hours a repair
   takes, care a wound needs, the hours of security work a week — is set so that a headquarters of ordinary
   men reproduces, on average, what the old fixed rates gave. The outcome for a given headquarters is what
   its men do with their week.

   Figures are plausible for a company's rear echelon, not taken from any real establishment table. Nothing
   here draws on the campaign's random stream: who is attached is drawn from the campaign seed. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>{const k=Math.pow(10,n||0);return Math.round(v*k)/k;};
function hash(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

const STAFF     ={
 /* A week of duty: nine hours a day, seven days; kept on, up to twelve. */
 duty:{hours:63,max:84},
 /* Of the hours on duty, the share that is the work: the rest is handovers, meals, being sent for. */
 productive:.72,
 /* What an hour is worth: .55 + .9 × how well he is built for it (a man in the middle, 1). */
 rate:{base:.55,per:.9},
 /* Tiredness, 0..1: what each hour over the ordinary week adds; what a week at ordinary hours takes off; how
    much of his rate it costs him at its worst. */
 fatigue:{per:.016,recover:.2,cost:.35},
 cells:{
  ops:{label:'Operations room',trade:'Clerk',room:'ops',posts:()=>3,
   apt:{wits:.4,drive:.3,presence:.15,hands:.15},written:.5,streams:['STAFF','RESEARCH']},
  intel:{label:'Intelligence cell',trade:'Analyst',room:'intel',posts:()=>2,
   apt:{wits:.5,drive:.25,ears:.15,eyes:.1},written:.5,streams:['RESEARCH','STAFF']},
  signals:{label:'Signals',trade:'Signaller',room:'signals',posts:()=>3,
   apt:{hands:.3,ears:.3,wits:.2,drive:.2},written:.2,streams:['RESEARCH','STAFF']},
  quarter:{label:'Quartermaster',trade:'Storeman',room:'quarter',posts:()=>3,
   apt:{drive:.35,strength:.25,wits:.25,hands:.15},written:.3,streams:['STAFF']},
  medical:{label:'Medical section',trade:'Orderly',room:'medical',posts:(c     )=>has(c,'hospital')?3:2,
   apt:{hands:.35,wits:.25,drive:.25,nerve:.15},written:.2,streams:[]},
  workshop:{label:'Workshop',trade:'Fitter',room:'workshop',posts:(c     )=>has(c,'workshop')?5:2,
   apt:{hands:.45,wits:.25,strength:.15,drive:.15},written:0,streams:[]}
 },
 /* People with no work model: they are where the base needs them (places.js draws them). */
 support:{cook:{trade:'Cook',room:'cookhouse',n:2},sentry:{trade:'Sentry',room:'gate',n:3}},
 /* ---- the work, in hours ---- */
 ops:{watch:52,perCasualty:2.5,orders:{attack:34,defend:24,raid:22,recon:18,deceive:12,hold:6},
  deception:30,perPosting:3.2},
 intel:{routine:18,battle:14,patrol:16,perInterrogation:9,perScout:1.6,perSabotage:5,
  /* A report not worked in the week it came in is worth half the next, and nothing after that. */
  stale:.5},
 signals:{watch:58,operation:44,deceive:26,security:44},
 quarter:{count:10,issue:12,perTonne:2.4},
 medical:{care:{light:5,serious:12,critical:22,invalided:3}},
 workshop:{perLorry:3.5,perVehicle:6,lorryRepair:26,vehicleRepair:240,
  /* A fleet not maintained breaks down more: at no maintenance, this many times as often. */
  neglect:1.6},
 /* ---- what it does, against the old fixed rates ---- */
 effect:{
  /* Signals: their picture of us moves by this much a week for each unit of security short of (or over)
     the reference. */
  signals:.026,signalsRef:1.05,
  /* Intelligence: our accuracy, times this factor, between these bounds. */
  intelFloor:.8,intelCeil:1.08,intelRef:1,
  /* Deception: how much harder a well-worked plan is to see through. */
  deceptionRef:1,deceptionSpan:.3
 },
 /* Who goes where: rear-streamed men to the staff, or to the line. */
 order:'staff'
};
C.staffModel=STAFF;

/* ---- helpers ------------------------------------------------------------------------------------------- */

function has(c     ,what     ){return!!(C.hasFacility&&C.hasFacility(c,what));}
function talentFor(key     ){
 const T=root.CinderTalent;
 if(T)return{...T.make(key).attr};
 const r=rng(hash(key));const out     ={};
 for(const k of ['strength','endurance','speed','hands','eyes','ears','wits','nerve','drive','presence'])out[k]=round(.2+r()*.6,3);
 return out;
}
/* How well he is built for the trade: the weighted attributes, and the depot's written mark where the trade
   is paper. */
function aptitude(p     ,cell     ){
 const def=STAFF.cells[cell];if(!def)return .5;
 let a=0,t=0;
 for(const [k,w] of (Object.entries(def.apt)       )){a+=(p.talent[k]??.5)*w;t+=w;}
 a/=t||1;
 if(def.written&&p.written!=null)a=a*(1-def.written)+p.written*def.written;
 return clamp(a,0,1);
}
function rateOf(p     ,cell     ){
 const R=STAFF.rate;
 return(R.base+R.per*aptitude(p,cell))*(1-STAFF.fatigue.cost*clamp(p.fatigue||0,0,1));
}
function cultureOf(c     ){const N=root.CinderNames;return N&&N.cultureOf?N.cultureOf(c):null;}
function nameFor(c     ,r     ,taken     ){
 const N=root.CinderNames,culture=cultureOf(c);
 if(N&&N.personFor&&culture){try{return N.personFor(culture,r,taken).name;}catch(e){}}
 if(N&&N.fullName)return N.fullName(r,taken);
 return'Staff '+Math.floor(r()*1000);
}

/* ---- the state ---------------------------------------------------------------------------------------- */

function ensure(c     ){
 if(!c.staff)c.staff={version:1,people:[],serial:0,order:STAFF.order,repair:null,care:{},backlog:[],week:null,log:[],history:[]};
 const st=c.staff;
 st.care??={};st.backlog??=[];st.log??=[];st.history??=[];st.order??=STAFF.order;
 return st;
}
C.staffOf=ensure;

function makeAttached(c     ,st     ,cell     ,trade     ,room     ){
 const r=rng(hash('staff:'+c.seed+':'+(++st.serial)));
 const taken=new Set(c.roster.map((m     )=>m.name).concat(st.people.map((p     )=>p.name)));
 const name=nameFor(c,r,taken);
 const id='st'+st.serial;
 const p     ={id,name,cell,trade,room:room||cell,source:'attached',campaignId:null,
  talent:talentFor('staff:'+c.seed+':'+id+':'+name),written:null,
  serviceMonths:6+Math.floor(r()*90),fatigue:0,hours:0,since:c.operation||0,task:null};
 /* An attached clerk has a clerk's hand: a written mark from his talent. */
 p.written=round(clamp(.5*p.talent.wits+.3*p.talent.drive+.2*r(),0,1),3);
 st.people.push(p);
 return p;
}
function rosterPerson(c     ,st     ,man     ,cell     ){
 const key=C.portraitKey?C.portraitKey(man):'man:'+man.id;
 const a=man.academy||{};
 const p={id:'r:'+man.id,name:man.name,cell,trade:STAFF.cells[cell].trade,room:STAFF.cells[cell].room,source:'roster',
  campaignId:man.id,talent:talentFor(key),written:a.assessed&&a.assessed.written!=null?a.assessed.written:null,
  serviceMonths:man.serviceMonths||0,fatigue:0,hours:0,since:c.operation||0,task:null,stream:a.stream||null};
 st.people.push(p);
 return p;
}

/* Who is in the headquarters, from the establishment, the roster and the standing order. */
function sync(c     ){
 const st=ensure(c);
 const byId=new Map(c.roster.map((m     )=>[m.id,m]));
 /* Our own men: still ours, still fit, still posted here. */
 st.people=st.people.filter((p     )=>{
  if(p.source!=='roster')return true;
  const man     =byId.get(p.campaignId);
  if(!man||man.state!=='FIT'||man.hq!==p.cell){if(man&&man.hq===p.cell)man.hq=null;return false;}
  return true;
 });
 /* Rear-streamed men posted to the cell they are best at, in place of a man attached from battalion. */
 if(st.order==='staff'){
  for(const man of c.roster){
   if(man.state!=='FIT'||man.hq||man.staffHeld||!man.academy||!man.academy.rear)continue;
   const stream=man.academy.stream;
   const probe={talent:talentFor(C.portraitKey?C.portraitKey(man):'man:'+man.id),written:man.academy.assessed?.written??null};
   const cells=Object.keys(STAFF.cells).filter(k=>STAFF.cells[k].streams.includes(stream));
   const ranked=cells.map(k=>({k,a:aptitude(probe,k)})).sort((x,y)=>y.a-x.a);
   for(const {k} of ranked){
    const posts=STAFF.cells[k].posts(c);
    const inCell=st.people.filter((p     )=>p.cell===k);
    const ours=inCell.filter((p     )=>p.source==='roster').length;
    if(ours>=posts)continue;
    man.hq=k;
    rosterPerson(c,st,man,k);
    st.log.unshift({op:c.operation||0,text:man.name+' posted to the '+STAFF.cells[k].label.toLowerCase()+'.'});
    break;
   }
  }
 }
 /* The rest of each establishment attached from battalion; attached men over it go back. */
 for(const [k,def] of (Object.entries(STAFF.cells)       )){
  const posts=def.posts(c);
  let inCell=st.people.filter((p     )=>p.cell===k);
  while(inCell.length<posts){makeAttached(c,st,k,def.trade,def.room);inCell=st.people.filter((p     )=>p.cell===k);}
  let over=inCell.length-posts;
  for(const p of inCell.slice().reverse()){
   if(over<=0)break;
   if(p.source!=='attached')continue;
   st.people=st.people.filter((x     )=>x!==p);over--;
  }
 }
 for(const [k,def] of (Object.entries(STAFF.support)       )){
  let n=st.people.filter((p     )=>p.cell===k).length;
  while(n<def.n){makeAttached(c,st,k,def.trade,def.room);n++;}
 }
 st.log=st.log.slice(0,30);
 return st;
}
C.staffSync=sync;

/* ---- the week's work --------------------------------------------------------------------------------------

   `outcome` is the week's, when the week is being applied; without it this is a look at what the staff would
   do with a quiet week, for the screens, and nothing is kept. */
function kindOf(outcome     ){
 if(!outcome)return'hold';
 if(outcome.kind==='deceive')return'deceive';
 if(outcome.kind==='defend')return'defend';
 if(outcome.kind==='raid'||outcome.kind==='recon')return outcome.kind;
 return outcome.result==='HOLD'?'hold':'attack';
}
function plan(c     ,outcome     ,report     ){
 const st=sync(c);
 const kind=kindOf(outcome);
 const soldiers=(outcome&&outcome.soldiers)||[];
 const casualties=soldiers.filter((s     )=>s.state==='DEAD'||s.state==='WOUNDED'||s.state==='CAPTURED').length;
 const W     ={op:c.operation||0,kind,cells:{},jobs:{}};
 const people=st.people;
 const inCell=(k     )=>people.filter((p     )=>p.cell===k);

 /* ---- demand, by cell, as jobs in the order they are done ---- */
 const jobs     ={};
 const O     =STAFF.ops;
 const posting=Math.min((C.RULES&&C.RULES.postingPerOperation)||8,heldAtDepot(c));
 jobs.ops=[
  {key:'watch',label:'the log, the map and the returns',hours:O.watch},
  ...(casualties?[{key:'returns',label:'the casualty return'+(casualties>1?'s':'')+' and the letters ('+casualties+')',hours:casualties*O.perCasualty}]:[]),
  ...(O.orders[kind]?[{key:'orders',label:kind==='hold'?'the week\'s routine orders':'the orders for the '+(({attack:'attack',defend:'defence',raid:'raid',recon:'patrol',deceive:'deception'}       )[kind]),hours:O.orders[kind]}]:[]),
  ...(kind==='deceive'?[{key:'deception',label:'the deception plan',hours:O.deception}]:[]),
  ...(posting?[{key:'postings',label:'documenting and posting '+posting+' men from the depot',hours:posting*O.perPosting,per:O.perPosting,count:posting}]:[])
 ];
 const I=STAFF.intel;
 const fresh=[{key:'routine',label:'keeping the picture',hours:I.routine}];
 if(kind==='attack'||kind==='defend'||kind==='raid')fresh.push({key:'battle',label:'the contact reports from the '+(kind==='defend'?'defence':kind),hours:I.battle,collect:1}       );
 if(kind==='recon')fresh.push({key:'patrol',label:'the patrol\'s report',hours:I.patrol,collect:1.2}       );
 const questioned=(outcome&&outcome.interrogations)||0;
 if(questioned)fresh.push({key:'prisoners',label:questioned+' prisoner'+(questioned>1?'s':'')+' questioned',hours:questioned*I.perInterrogation,collect:questioned*.6}       );
 const scouts=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='SCOUT'&&!s.hq).length;
 if(scouts)fresh.push({key:'scouts',label:'the scouts\' reports ('+scouts+')',hours:scouts*I.perScout,collect:scouts*.08}       );
 const sabot=(c.opfor&&c.opfor.sabotage||[]).filter((e     )=>e.operation===(c.operation||0)-1).length;
 if(sabot)fresh.push({key:'sabotage',label:'what last week\'s sabotage tells us',hours:sabot*I.perSabotage,collect:sabot*.3}       );
 const carried=outcome?st.backlog.map((b     )=>({...b,hours:b.hours,label:b.label+' (from last week)',stale:true})):[];
 jobs.intel=fresh.concat(carried);
 const G=STAFF.signals;
 jobs.signals=[{key:'watch',label:'the watch on the net',hours:G.watch},
  ...(kind!=='hold'&&kind!=='deceive'?[{key:'operation',label:'the net for the '+kind,hours:G.operation}]:[]),
  ...(kind==='deceive'?[{key:'deceive',label:'the dummy traffic for the deception',hours:G.deceive}]:[]),
  {key:'security',label:'codes, procedure and keeping the traffic down',hours:G.security,security:true}];
 const Q=STAFF.quarter;
 const cap=C.transportCapacity?C.transportCapacity(c):{tonnes:0};
 /* What the lorries will bring forward if there is anything at the railhead for them, which there usually is. */
 const tonnes=cap.tonnes||0;
 jobs.quarter=[{key:'count',label:'the count',hours:Q.count},
  ...(kind!=='hold'&&kind!=='deceive'?[{key:'issue',label:'issuing the basic load',hours:Q.issue}]:[]),
  {key:'handle',label:'receiving and issuing what comes up ('+round(tonnes,1)+' t)',hours:tonnes*Q.perTonne,tonnes,perTonne:Q.perTonne}];
 /* The ward: everybody who is not fit and is still ours, and the men this week brings in. */
 const M=STAFF.medical.care;
 const ward=[];
 const coming=new Map(soldiers.filter((s     )=>s.state==='WOUNDED').map((s     )=>[s.id,s.severity]));
 for(const man of c.roster){
  if(man.state!=='WOUNDED'&&!coming.has(man.id))continue;
  const sev=coming.has(man.id)?(coming.get(man.id)==='critical'?'critical':coming.get(man.id)==='serious'?'serious':'light')
   :man.invalided?'invalided':man.outFor>5?'critical':man.outFor>2?'serious':'light';
  ward.push({id:man.id,name:man.name,sev,need:M[sev]});
 }
 const order     ={critical:0,serious:1,light:2,invalided:3};
 ward.sort((a,b)=>order[a.sev]-order[b.sev]);
 jobs.medical=ward.length?ward.map(w=>({key:'care',label:(w.sev==='invalided'?'looking after ':'nursing ')+w.name,hours:w.need,patient:w.id,sev:w.sev})):[];
 const hospital=has(c,'hospital');
 const K=STAFF.workshop;
 const fleet     =c.transport?Object.values(c.transport.fleet).reduce((a     ,b     )=>a+b,0):0;
 const broken     =c.transport?Object.values(c.transport.broken).reduce((a     ,b     )=>a+b,0):0;
 const workshop=has(c,'workshop');
 const maintain=fleet*K.perLorry+(c.vehicles||0)*K.perVehicle;
 jobs.workshop=[{key:'maintain',label:'maintenance on '+fleet+' lorr'+(fleet===1?'y':'ies')+' and '+(c.vehicles||0)+' vehicle'+(c.vehicles===1?'':'s'),hours:maintain,maintain:true}];
 if(workshop){
  for(let i=0;i<broken;i++)jobs.workshop.push({key:'lorry',label:'a lorry that broke down',hours:K.lorryRepair,lorry:true});
  /* A vehicle knocked out this week is recovered to the workshop in it, and the fitters start on it. */
  const wrecks=(c.vehicleWrecks||0)+((outcome&&outcome.vehiclesLost)||0);
  if(wrecks>0&&(c.vehicles||0)<C.RULES.vehicleCap){
   const done=st.repair&&st.repair.progress||0;
   jobs.workshop.push({key:'hull',label:'the vehicle on the blocks ('+Math.round(done/K.vehicleRepair*100)+'%)',hours:Math.max(0,K.vehicleRepair-done),hull:true});
  }
 }

 /* ---- hours: each man's week, and the cell's ---- */
 for(const k of Object.keys(STAFF.cells)){
  const men=inCell(k);
  const demand=jobs[k].reduce((a     ,j     )=>a+j.hours,0);
  /* What the cell does at ordinary hours, and whether its chief keeps them on. */
  const at=men.reduce((a     ,p     )=>a+STAFF.duty.hours*STAFF.productive*rateOf(p,k),0);
  const short=Math.max(0,demand-at);
  const perMan=men.length?short/men.length:0;
  let capacity=0;
  for(const p of men){
   const r=rateOf(p,k);
   const extra=clamp(perMan/(STAFF.productive*r||1),0,STAFF.duty.max-STAFF.duty.hours);
   p.plannedHours=STAFF.duty.hours+extra;
   capacity+=p.plannedHours*STAFF.productive*r;
  }
  /* Down the list. */
  let left=capacity;
  const done=[];
  for(const j of jobs[k]){
   const give=Math.min(left,j.hours);
   left-=give;
   done.push({...j,given:give,share:j.hours>0?give/j.hours:1});
  }
  W.cells[k]={label:STAFF.cells[k].label,men:men.length,posts:STAFF.cells[k].posts(c),demand:round(demand,1),
   ordinary:round(at,1),capacity:round(capacity,1),spare:round(Math.max(0,left),1),
   load:demand>0?round(demand/Math.max(1,at),2):0,
   aptitude:men.length?round(men.reduce((a     ,p     )=>a+aptitude(p,k),0)/men.length,3):0,
   hours:men.length?round(men.reduce((a     ,p     )=>a+p.plannedHours,0)/men.length,1):0,
   jobs:done.map(j=>({key:j.key,label:j.label,hours:round(j.hours,1),given:round(j.given,1),share:round(j.share,2)}))};
  W.jobs[k]=done;
 }
 /* Who is on which job, for the screens and the base. The first men to the first jobs. */
 for(const k of Object.keys(STAFF.cells)){
  const men=inCell(k),done=W.jobs[k].filter((j     )=>j.given>0);
  men.forEach((p     ,i     )=>{const j=done.length?done[i%done.length]:null;p.task=j?j.label:'nothing this week';});
 }
 for(const p of people)if(STAFF.support[p.cell])p.task=p.cell==='cook'?'feeding the headquarters':'on the gate and the wire';

 /* ---- what it comes to ---- */
 const E=STAFF.effect;
 const share=(k     ,key     )=>{const j=W.jobs[k].filter((x     )=>x.key===key);if(!j.length)return 1;const h=j.reduce((a     ,x     )=>a+x.hours,0),g=j.reduce((a     ,x     )=>a+x.given,0);return h>0?g/h:1;};
 /* Postings: the men the orderly room got through. */
 const pj=W.jobs.ops.find((j     )=>j.key==='postings');
 W.postingCap=pj?Math.floor(pj.given/pj.per+1e-6):posting;
 /* Deception: how well the plan was worked, by men how good at it. */
 const dj=W.jobs.ops.find((j     )=>j.key==='deception');
 W.deceptionQuality=dj?round(dj.share*(.6+.8*W.cells.ops.aptitude),3):null;
 /* Signals security: the spare hours, worked by men how good at it, against the reference. */
 const sj=W.jobs.signals.find((j     )=>j.security);
 W.security=round(sj.share*(.6+.8*W.cells.signals.aptitude)*(1+Math.max(0,W.cells.signals.spare)/G.security*.5),3);
 /* Intelligence: the share of what came in that was worked, weighted by what it was worth. */
 let worth=0,got=0;
 for(const j of W.jobs.intel){const w=j.collect||0;if(!w)continue;const v=w*(j.stale?I.stale:1);worth+=v;got+=v*j.share;}
 const routine=share('intel','routine');
 W.processed=round(worth>0?(got/worth)*.75+routine*.25:routine,3);
 W.intelQuality=round(W.processed*(.6+.8*W.cells.intel.aptitude),3);
 /* What was not got to carries a week, once. */
 W.backlog=W.jobs.intel.filter((j     )=>!j.stale&&j.collect&&j.share<1).map((j     )=>({key:j.key,label:j.label,hours:round(j.hours*(1-j.share),1),collect:j.collect*(1-j.share)}));
 /* Quartermaster: the tonnes the storemen can handle this week. */
 const hj=W.jobs.quarter.find((j     )=>j.key==='handle');
 const before=W.jobs.quarter.filter((j     )=>j.key!=='handle').reduce((a     ,j     )=>a+j.given,0);
 W.handleTonnes=round(Math.max(0,W.cells.quarter.capacity-before)/STAFF.quarter.perTonne,2);
 W.handled=hj?round(hj.given/STAFF.quarter.perTonne,2):0;
 /* Workshop: maintenance cover, lorries back, and hours into the hull. */
 const mj=W.jobs.workshop.find((j     )=>j.maintain);
 W.maintenance=round(mj?mj.share:1,3);
 W.breakdownFactor=round(K.neglect-(K.neglect-1)*W.maintenance,3);
 W.lorryRepairs=W.jobs.workshop.filter((j     )=>j.lorry&&j.share>=1).length;
 const hull=W.jobs.workshop.find((j     )=>j.hull);
 W.hullHours=hull?round(hull.given,1):0;
 /* Medical: care given, man by man. */
 W.care=W.jobs.medical.map((j     )=>({id:j.patient,sev:j.sev,share:round(j.share,3)}));
 W.hospital=hospital;
 W.outcome=!!outcome;
 return W;
}
/* Men trained and waiting at the depot to be posted, which is what the orderly room has to get through. */
function heldAtDepot(c     ){
 return c.academy&&Array.isArray(c.academy.posting)?c.academy.posting.length:0;
}

/* The week, worked once, when it begins (campaign.js fires onWeekBegins with the outcome in hand); every
   hook that reads a cell's work reads this. Outside a week, the last one worked. */
function week(c     ){
 const st=ensure(c);
 if(st.week&&st.week.op===(c.operation||0))return st.week;
 return st.week||plan(c,null,null);
}
C.staffWeek=week;
/* A look at what the staff would do with a quiet week now: for the screens, nothing kept. */
C.staffPreview=(c     )=>plan(c,null,null);

/* ---- what the rest of the campaign reads ------------------------------------------------------------------ */

/* The postings the orderly room can get through this week (campaign.js). */
C.staffPostingCap=function(c     ){const W=week(c);return W&&W.outcome&&W.op===(c.operation||0)?Math.max(0,W.postingCap):((C.RULES&&C.RULES.postingPerOperation)||8);};
/* How much more often an unmaintained fleet breaks down (campaign-transport.js). */
C.staffBreakdownFactor=function(c     ){const W=week(c);return W?W.breakdownFactor:1;};
/* Lorries back from the fitters this week (campaign-transport.js). */
C.staffLorryRepairs=function(c     ){const W=week(c);return W&&W.op===(c.operation||0)?W.lorryRepairs:0;};
/* Tonnes the storemen can receive and issue this week (campaign-transport.js). */
C.staffHandling=function(c     ){const W=week(c);return W&&W.op===(c.operation||0)?W.handleTonnes:Infinity;};
/* The hull on the blocks: hours into it, and a vehicle made good when they add up (campaign-infrastructure.js). */
C.staffRepairVehicle=function(c     ,report     ){
 const st=ensure(c),W=week(c);
 if(!W||W.op!==(c.operation||0)||!W.hullHours)return 0;
 if(!((c.vehicleWrecks||0)>0&&(c.vehicles||0)<C.RULES.vehicleCap))return 0;
 st.repair??={progress:0,since:c.operation};
 st.repair.progress+=W.hullHours;
 if(st.repair.progress>=STAFF.workshop.vehicleRepair-1e-6){
  st.repair=null;
  c.vehicles++;c.vehicleWrecks--;
  if(report){report.workshopRepair=true;report.staffVehicleRepaired=1;}
  st.log.unshift({op:c.operation,text:'The workshop made a knocked-out vehicle good.'});
  return 1;
 }
 if(report)report.workshopProgress=Math.round(st.repair.progress/STAFF.workshop.vehicleRepair*100);
 return 0;
};
/* The ward with a hospital: a week off each man who got the care a week off needs. A man given part of it
   carries what he got to the next week (campaign-infrastructure.js). */
C.staffHospital=function(c     ,report     ){
 const st=ensure(c),W=week(c);
 const care=W&&W.op===(c.operation||0)?new Map(W.care.map((x     )=>[x.id,x.share])):null;
 let nursed=0,short=0;
 for(const man of c.roster){
  if(man.state!=='WOUNDED'||man.invalided||!(man.outFor>0))continue;
  const got=care?(care.get(man.id)??1):1;
  const credit=(st.care[man.id]||0)+got;
  if(credit>=1-1e-6){man.outFor=Math.max(0,man.outFor-1);st.care[man.id]=credit-1;nursed++;}
  else{st.care[man.id]=credit;short++;}
 }
 for(const id of Object.keys(st.care)){const m=c.roster.find((s     )=>s.id===id);if(!m||m.state!=='WOUNDED')delete st.care[id];}
 if(report){report.hospital=true;if(short)report.hospitalShort=short;}
 return{nursed,short};
};
/* Signals: what their picture of us gains (or loses) this week for the state of our net (campaign-opfor.js). */
C.staffSignalsDelta=function(c     ){
 const W=week(c);if(!W||W.op!==(c.operation||0))return 0;
 const E=STAFF.effect;
 return round(E.signals*(E.signalsRef-clamp(W.security,0,2)),4);
};
/* Intelligence: our accuracy is the collection, as far as it was worked (campaign-opfor.js). */
C.staffIntelFactor=function(c     ){
 const st=ensure(c),W=st.week;
 if(!W||!W.outcome)return 1;
 const E=STAFF.effect;
 return clamp(1+(W.intelQuality-E.intelRef)*.4,E.intelFloor,E.intelCeil);
};
/* Deception: how much less likely their staff are to see through it (campaign-opfor.js). */
C.staffDeceptionFactor=function(c     ){
 const W=week(c);if(!W||W.op!==(c.operation||0)||W.deceptionQuality==null)return 1;
 const E=STAFF.effect;
 return clamp(1+E.deceptionSpan*(E.deceptionRef-W.deceptionQuality),.6,1.4);
};

/* ---- posting a man ------------------------------------------------------------------------------------------ */

/* To the staff (a cell) or back to the line (null). Returns null when done, a sentence when not. */
C.staffPost=function(c     ,manId     ,cell     ){
 const st=ensure(c);
 const man=c.roster.find((s     )=>s.id===manId);
 if(!man)return'He is not on the roll.';
 if(cell&&!STAFF.cells[cell])return'There is no such cell.';
 if(cell&&man.state!=='FIT')return man.name+' is not fit for duty.';
 st.people=st.people.filter((p     )=>p.campaignId!==manId);
 if(!cell){man.hq=null;man.staffHeld=true;st.log.unshift({op:c.operation||0,text:man.name+' back to the line.'});sync(c);return null;}
 man.hq=cell;man.staffHeld=false;
 rosterPerson(c,st,man,cell);
 st.log.unshift({op:c.operation||0,text:man.name+' posted to the '+STAFF.cells[cell].label.toLowerCase()+'.'});
 sync(c);
 return null;
};
C.staffOrder=function(c     ,order     ){
 const st=ensure(c);
 if(order!=='staff'&&order!=='line')return'No such order.';
 st.order=order;
 if(order==='line'){for(const p of st.people.filter((x     )=>x.source==='roster')){const m=c.roster.find((s     )=>s.id===p.campaignId);if(m)m.hq=null;}
  st.people=st.people.filter((p     )=>p.source!=='roster');}
 sync(c);
 return null;
};

/* ---- readouts -------------------------------------------------------------------------------------------- */

function personView(c     ,p     ){
 const cell=STAFF.cells[p.cell];
 return{id:p.id,name:p.name,trade:p.trade,cell:p.cell,cellLabel:cell?cell.label:(p.cell==='cook'?'Cookhouse':'The gate'),
  source:p.source,campaignId:p.campaignId,aptitude:cell?round(aptitude(p,p.cell),2):null,
  fatigue:round(p.fatigue||0,2),hours:Math.round(p.hours||p.plannedHours||STAFF.duty.hours),task:p.task||'',
  talent:p.talent,written:p.written,stream:p.stream||null,portraitKey:p.campaignId?null:'staff:'+p.id+':'+p.name};
}
C.staffPerson=(c     ,id     )=>{const st=ensure(c);const p=st.people.find((x     )=>x.id===id);return p?personView(c,p):null;};
function summary(c     ){
 const st=sync(c);
 const W=week(c);
 return{order:st.order,people:st.people.map((p     )=>personView(c,p)),week:W,
  repair:st.repair?{progress:Math.round(st.repair.progress/STAFF.workshop.vehicleRepair*100)}:null,
  ours:st.people.filter((p     )=>p.source==='roster').length,
  attached:st.people.filter((p     )=>p.source==='attached').length,
  log:st.log.slice(0,12),history:st.history.slice(-12),
  cyber:{room:true,staffed:false,note:'The room is built and wired. Nobody is posted to it.'}};
}
C.staffSummary=summary;

/* ---- the hooks ------------------------------------------------------------------------------------------- */

C.extend({
 onCreate(c     ){ensure(c);sync(c);},
 onLoad(c     ){ensure(c);for(const p of c.staff.people)p.fatigue??=0;},
 /* The week's work is decided with the week's outcome in hand, before anything reads it. */
 onWeekBegins(c     ,outcome     ,report     ){
  const st=ensure(c);
  st.week=plan(c,outcome,report);
 },
 onOutcome(c     ,outcome     ,report     ){
  const st=ensure(c);
  const W=st.week&&st.week.op===c.operation?st.week:(st.week=plan(c,outcome,report));
  /* What the week did to them. */
  const F=STAFF.fatigue;
  for(const p of st.people){
   const h=p.plannedHours||STAFF.duty.hours;
   p.hours=Math.round(h);
   if(h>STAFF.duty.hours+.5)p.fatigue=clamp((p.fatigue||0)+(h-STAFF.duty.hours)*F.per,0,1);
   else p.fatigue=clamp((p.fatigue||0)-F.recover,0,1);
  }
  st.backlog=W.backlog||[];
  report.staff={postings:W.postingCap,security:W.security,intel:W.intelQuality,maintenance:W.maintenance,
   lorries:W.lorryRepairs,handled:W.handled,
   tired:st.people.filter((p     )=>p.fatigue>.4).length,
   busiest:Object.entries     (W.cells).sort((a,b)=>b[1].load-a[1].load)[0]?.[0]||null};
  st.history.push({op:c.operation,loads:Object.fromEntries(Object.entries(W.cells).map(([k,v]     )=>[k,v.load])),security:W.security,intel:W.intelQuality});
  st.history=st.history.slice(-30);
 }
});

if(typeof module!=='undefined'&&module.exports)module.exports=STAFF;
})(typeof globalThis!=='undefined'?globalThis:this);
