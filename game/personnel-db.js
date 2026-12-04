/* GENERATED from src/personnel-db.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Personnel database 6.3.3 — every person the game knows, one plain record each, and a small query language over them.

   The men are kept in a dozen places, each in the shape its own work needs: the company's roll (campaign.js), the
   depot's courses (academy.js), the detachments (selection.js), the order of battle and the bonds (campaign-people.js),
   the officers (campaign-officers.js), the honours (campaign-honours.js), a battle's units and their people (people.js,
   experience.js, talent.js, physique.js), and a town's register, in typed columns (town-register.js). Personnel 2.9
   (personnel.js) put the formation into one list for the screen. This puts every person into one list as DATA: one
   record a person, the same fields for everybody, each field a plain number, word, true/false or list, so that the men
   can be searched, sorted, counted, compared, charted and exported — from the Personnel screen's query bar, or from the
   browser's console (window.CinderDB), where the records are ordinary arrays of ordinary objects for filter, map, sort
   and reduce. The guide, with exercises on your own men, is PERSONNEL-DB.md.

   READ-ONLY. It never writes the campaign or the battle, so it needs no switch. The campaign's own readers settle the
   order of battle while they read it (C.sectionOf and C.bondsOf top up sections and appoint commanders through ensure),
   so this reads c.orbat, c.bonds and c.officers as they stand and asks campaign-officers.js for C.rankRead, which
   appoints nobody. In a battle it reads each unit's person as the battle made it (people.js makes one for every unit at
   setup; this never makes one), and asks the battle for a man's talent and body (sim.talentOf, sim.bodyOf), which the
   battle works out from who he is the first time anybody asks and keeps: the same record whoever asks first, so the
   battle goes on exactly as it would have. test-personnel-db.cjs steps a battle with the database read in the middle of
   it and without, and compares every man at the end.

   ONE FUNCTION PER SOURCE (SOURCES): roll, depot, detachments, gone, town, battle. Each reads its own store and makes
   records of ONE SHAPE (blank(), FIELDS). men() takes them in that order and keeps one record per id: a man of the
   company who is on the field now is the battle's record of him, which starts from the roll's and adds the field (where
   he is, his state, this battle's kills, the body the battle drew); a townsperson on the map likewise starts from his
   row in the register.

   THE QUERY LANGUAGE (parse, query), the same on the screen and in the console:
     word                  a word of his name starts with it, in any case            hale
     field:value           a word of the text starts with it (with a space or a stop in it, the text contains
                           it); a number equals it; a list has an entry that matches  role:MG  quirks:cool  kills:0
     field:a,b             any of them                                               role:MG,AT
     field=value           text is exactly it (any case)                             rank=LT
     field!=value          not field:value                                           state!=DEAD
     field>n >=n <n <=n    numbers (a list: how many it holds)                       nerve>80  age<=21  quirks>=3
     has:field             the field has a value (a list: is not empty)              has:style
     bonded:Name           has a bond with a man whose name matches it               bonded:Hale
     sort:field sort:-field  (several: sort:-kills,name)   limit:n
   Terms separated by spaces must all hold (AND); | separates alternatives (OR): role:MG nerve>70 | role:AT
   "Quotes" keep spaces in one value: section:"UNPOSTED" name:"Tom Hale". A mistake comes back as a plain sentence:
   "no field 'nerv' — did you mean nerve?". */
(function(root){
'use strict';

/* ---- the shape: every field, its kind, and what it means --------------------------------------------------------- */
const TALENT_KEYS=['strength','endurance','speed','hands','eyes','ears','wits','nerve','drive','presence'];
const SKILL_KEYS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
const CQC_KEYS=['strikes','grappling','edged','stick','bayonet','reading'];
/* his close-combat record (p.cqc: the duel yard's, the register's; M1c's when it comes), 0..1 into 0–100 */
function setCqc(r     ,c     ){if(!c)return;for(const k of CQC_KEYS)if(c[k]!=null)r[k]=pct(c[k]);}
const FIELDS=[
 ['id','text','Unique key: r: the company roll, a: a candidate, w: waiting to be posted, op: an operator, u: a man on the map with no other record, t: a townsperson'],
 ['name','text','His name'],
 ['rank','text','CPT, LT or SGT for the company\'s officers and section commanders, PTE for the rest, RCT a candidate, OPR an operator; a battle\'s own ranks on the map'],
 ['role','text','His trade (RIFLE, MG, MARKSMAN, SCOUT, MEDIC, ENGINEER, AT...), a candidate\'s stream, a townsperson\'s part in the town'],
 ['side','text','ours, theirs, police, civilian or infected'],
 ['unit','text','The company, a course at the depot, a detachment, the army on the map, the town'],
 ['section','text','His section (ALPHA...), syndicate, squad on the map, or household'],
 ['place','text','company, hospital, wing, gone, depot, waiting, selection, operator, field (on the map now) or town'],
 ['where','text','Where he is, in words'],
 ['state','text','FIT, WOUNDED, DEAD, CAPTURED, INVALIDED, DETACHED, POSTED, TRAINING, DOWN, INFECTED, WELL...'],
 ['alive','bool','Alive (the infected count: they are sick, not dead)'],
 ['age','number','Years'],
 ['sex','text','M or F'],
 ['height','number','Height, cm (physique.js)'],
 ['weight','number','Weight without kit, kg'],
 ['bmi','number','Body mass index, kg/m²'],
 ['build','text','Build in a word: slight, lean, medium, muscular, solid, heavy...'],
 ['grip','number','Grip strength of his strong hand, kg'],
 ['vo2','number','VO₂max, mL/kg/min: his wind'],
 ['strength','number','Talent, 0–100 (a percentile against the men a nation puts in uniform): carrying, dragging, the gun\'s weight'],
 ['endurance','number','Talent, 0–100: how long before he is blown'],
 ['speed','number','Talent, 0–100: pace across open ground'],
 ['hands','number','Talent, 0–100: reloads, stoppages, the trigger'],
 ['eyes','number','Talent, 0–100: seeing the man at the edge of the trees'],
 ['ears','number','Talent, 0–100: hearing, and telling where it came from'],
 ['wits','number','Talent, 0–100: learning, judgement, the quick read'],
 ['nerve','number','Talent, 0–100: how much fear it takes to take his hands away'],
 ['drive','number','Talent, 0–100: application, he keeps at it'],
 ['presence','number','Talent, 0–100: men do what he says'],
 ['marksmanship','number','Skill, 0–100: dispersion of aimed fire'],
 ['handling','number','Skill, 0–100: reloads, stoppages, transitions'],
 ['acquisition','number','Skill, 0–100: time from seeing to a sight picture'],
 ['observation','number','Skill, 0–100: finding what is there to be found'],
 ['discipline','number','Skill, 0–100: burst length and when not to shoot'],
 ['fieldcraft','number','Skill, 0–100: use of ground, cover and exposure'],
 ['composure','number','Skill, 0–100: working while being shot at'],
 ['skill','number','The average of his seven skills, 0–100'],
 ['strikes','number','Close combat, 0–100: hitting with hands, feet and what he holds (melee-mind.js; where he has a record of it)'],
 ['grappling','number','Close combat, 0–100: holds, throws, the ground'],
 ['edged','number','Close combat, 0–100: knives, blades, swords'],
 ['stick','number','Close combat, 0–100: batons, clubs, tools'],
 ['bayonet','number','Close combat, 0–100: the rifle and bayonet'],
 ['reading','number','Close combat, 0–100: reading a blow before it comes'],
 ['skillsKnown','text','Whose figures the skills are: his own (fought), measured (the depot\'s reading), expected (never fielded: where his talent and service put him)'],
 ['quirks','list','His quirks (experience.js ids: flinch, cool, steady, cover-bound...)'],
 ['knowhow','list','A townsperson\'s know-how: veteran, hunter, nurse, builder, police officer, driver, owns a gun'],
 ['service','number','Months of service'],
 ['ops','number','Operations fought'],
 ['underFire','number','Times under fire: operations fought, and the battle under way once he has been under threat in it'],
 ['threatSecs','number','Seconds under threat in the battle under way'],
 ['kills','number','Enemy he has accounted for in operations (a depot exercise\'s are not counted)'],
 ['wounds','number','Wounds on his record'],
 ['honours','number','Awards and badges on his record'],
 ['honourList','list','Their names'],
 ['bonds','list','The men he is bonded to, strongest first: {id, name, strength 0–100}, 25 and over (a townsperson: his household)'],
 ['closeBonds','number','How many of his bonds are close (42 and over: where a bond changes what he does in a fight)'],
 ['grief','text','Who he is grieving, and how it took him'],
 ['style','text','An officer\'s command style: Deliberate, Impetuous, Cautious, Methodical, Inspiring, Cold'],
 ['history','list','His recent history, newest first'],
 ['postable','list','A man of the register: what the campaign can post him as (notables.js)'],
 ['lore','text','A man of the register: who he is, in brief (notables.js)'],
 ['source','text','Which source made the record: register, roll, depot, detachments, gone, town, battle']
];
const FIELD_INDEX=new Map(FIELDS.map(([name,type,meaning])=>[name.toLowerCase(),{name,type,meaning}]));
/* Short names the Personnel list already uses, and a few a hand types without thinking. */
const ALIASES     ={mks:'marksmanship',hnd:'handling',acq:'acquisition',obs:'observation',dsc:'discipline',fld:'fieldcraft',
 cmp:'composure',mass:'weight',stature:'height',kg:'weight',cm:'height',months:'service',
 operations:'ops',quirk:'quirks',honour:'honours',bond:'bonds',officerstyle:'style',command:'style'};
const SPECIAL=['sort','limit','has','bonded'];
const DEFAULT_COLUMNS=['name','rank','role','section','state','age','height','weight','nerve','marksmanship','skill','ops','kills'];

/* An empty record: every field present, nothing known. */
function blank(){const r     ={};for(const [name,type] of FIELDS)r[name]=type==='list'?[]:null;return r;}

/* ---- small helpers ------------------------------------------------------------------------------------------------- */
const pct=(v     )=>v==null||!isFinite(v)?null:Math.round(v*100);
const r1=(v     )=>v==null||!isFinite(v)?null:Math.round(v*10)/10;
function sim(){return root.CinderSim&&root.CinderSim.Simulation||null;}
function mmss(t     ){t=Math.max(0,Math.round(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function setTalent(r     ,t     ){if(!t||!t.attr)return;for(const k of TALENT_KEYS)r[k]=pct(t.attr[k]);}
function setSkills(r     ,skills     ,known     ){
 if(!skills)return;
 let sum=0,n=0;
 for(const k of SKILL_KEYS){const v=skills[k];if(v==null)continue;r[k]=pct(v);sum+=v;n++;}
 if(n){r.skill=pct(sum/n);r.skillsKnown=known;}
}
/* The body record (physique.js) into the record's few body fields; the standard man (the switch off, or nobody to
   draw) says nothing. */
function setBody(r     ,b     ){
 if(!b||b.std)return;
 const S=sim();
 r.height=Math.round(b.stature*100);r.weight=r1(b.mass);r.bmi=r1(b.bmi);
 r.build=S&&S.bodyBuildWord?S.bodyBuildWord(b):null;
 r.grip=b.strength?Math.round(b.strength.grip):null;
 r.vo2=b.fitness?r1(b.fitness.vo2max):null;
 if(r.age==null)r.age=b.age;
 if(r.sex==null)r.sex=b.sex;
}
function talentOf(key     ){const T=root.CinderTalent;return T&&key?T.make(key):null;}
function portraitKey(rec     ){const C=root.CinderCampaign;return C&&C.portraitKey?C.portraitKey(rec):null;}

/* ---- the context: what there is to read --------------------------------------------------------------------------- */
/* In the page: the campaign the console holds and the battle on the screen. Anywhere: {campaign, sim} given. */
function context(opts     ){
 opts=opts||{};
 let c=opts.campaign!==undefined?opts.campaign:null,s=opts.sim!==undefined?opts.sim:null;
 if(opts.campaign===undefined)c=root.CinderCampaignUI&&root.CinderCampaignUI.campaign?root.CinderCampaignUI.campaign():null;
 if(opts.sim===undefined)s=root.sim&&root.sim.units?root.sim:null;
 if(!c&&s&&s.campaign&&s.campaign.state)c=s.campaign.state;
 return{c:c||null,sim:s||null,index:null};
}

/* What the campaign knows about each man that is kept somewhere other than on him — his section, his bonds, the weeks'
   reports he is named in — gathered once, by reading (never through ensure). */
function campaignIndex(ctx     ){
 if(ctx.index)return ctx.index;
 const c=ctx.c,C=root.CinderCampaign,S=sim();
 const ix={sectionOf:new Map(),bonds:new Map(),events:new Map(),byId:new Map(),pop:'northsea',company:'The company'};
 ctx.index=ix;
 if(!c)return ix;
 for(const m of c.roster||[])ix.byId.set(m.id,m);
 for(const s of (c.orbat&&c.orbat.sections)||[])for(const id of s.members||[])if(!ix.sectionOf.has(id))ix.sectionOf.set(id,s);
 /* Bonds: a man's every pair of 25 or more, from both ends. */
 const floor=.25;
 for(const [key,v] of (Object.entries((c.bonds&&c.bonds.pairs)||{})       )){
  if(!(v>=floor))continue;
  const [a,b]=key.split('|');
  for(const [x,y] of [[a,b],[b,a]]){const o=ix.byId.get(y);if(!o)continue;
   if(!ix.bonds.has(x))ix.bonds.set(x,[]);ix.bonds.get(x).push({id:'r:'+y,name:o.name,strength:pct(v)});}
 }
 for(const list of ix.bonds.values())list.sort((p     ,q     )=>q.strength-p.strength||(p.name<q.name?-1:1));
 /* The weeks' reports name the men they are about: killed, wounded, taken, invalided, grieving, improved. */
 const ev=(name     ,op     ,text     )=>{if(!name)return;if(!ix.events.has(name))ix.events.set(name,[]);ix.events.get(name).push({op,text});};
 for(const rep of (c.history||[]).slice(-16)){
  const op=rep.operation;
  for(const n of rep.killed||[]){const died=/\(died of wounds\)$/.test(n);ev(n.replace(/ \(died of wounds\)$/,''),op,died?'died of wounds':'killed');}
  for(const n of rep.wounded||[])ev(n,op,'wounded');
  for(const n of rep.captured||[])ev(n,op,'taken prisoner');
  for(const n of rep.invalided||[])ev(n,op,'invalided out');
  for(const g of rep.grief||[])ev(g.name,op,'lost '+g.for+' ('+g.kind+(g.permanent?', for good':'')+')');
  const d=rep.debrief;
  for(const x of (d&&d.improved)||[]){
   const best=Object.entries     (x.gains||{}).sort((p,q)=>q[1]-p[1])[0];
   ev(x.name,op,'learned'+(best?': '+best[0]+' +'+Math.max(1,Math.round(best[1]*100)):''));
  }
 }
 const f=c.factions&&c.factions[0];
 if(S&&S.bodyPopForFaction&&f)ix.pop=S.bodyPopForFaction(f);
 return ix;
}

/* ---- SOURCE 1: the company's roll ---------------------------------------------------------------------------------- */
const STATE_WHERE     ={DEAD:'The roll of honour',CAPTURED:'A prisoner',WOUNDED:'The hospital'};
function rollRecord(ctx     ,m     ){
 const c=ctx.c,C=root.CinderCampaign,S=sim(),ix=campaignIndex(ctx);
 const r     =blank();
 r.id='r:'+m.id;r.source='roll';r.name=m.name;
 const rank=C&&C.rankRead?C.rankRead(c,m.id):null;
 r.rank=rank||'PTE';
 r.role=m.role||'RIFLE';r.side='ours';r.unit=ix.company;
 const sec=ix.sectionOf.get(m.id);
 r.section=m.hq?'HQ':sec?sec.name:null;
 const gone=m.state==='DEAD'||m.state==='CAPTURED'||m.invalided;
 r.place=gone?'gone':m.state==='DETACHED'||m.state==='POSTED'?'wing':m.state==='WOUNDED'?'hospital':'company';
 r.where=m.invalided?'Invalided out':STATE_WHERE[m.state]||
  (m.state==='POSTED'?'Special forces'+(m.posted&&m.posted.detachment?' — '+m.posted.detachment:''):
   m.state==='DETACHED'?(m.detached&&m.detached.to==='continuation'?'The Wing — continuation':'The Wing — selection'):
   m.hq?'Headquarters staff':sec&&sec.type!=='depot'?'Section '+sec.name:'Unposted');
 r.state=m.invalided?'INVALIDED':m.state||'FIT';
 r.alive=m.state!=='DEAD';
 r.service=m.serviceMonths??null;
 r.ops=m.operations||0;r.underFire=r.ops;r.kills=m.kills||0;r.wounds=(m.wounds||[]).length;
 const decs=m.decorations||[];
 r.honours=decs.length;r.honourList=decs.map((d     )=>d.label||d.kind||'award');
 const key=portraitKey(m),t=talentOf(key);
 setTalent(r,t);
 /* Never fielded: where his talent and his service put him, which is where the battle starts him (campaign-battle.js). */
 if(m.skills)setSkills(r,m.skills,'his own');
 else if(t&&root.CinderTalent)setSkills(r,root.CinderTalent.startSkills(t,m.training),'expected');
 r.quirks=(m.quirks||[]).map((q     )=>q&&q.id||q);
 /* His body as a battle draws it (physique.js S.bodyOfPerson): the person a battle makes of him carries his name, who
    he is and his skills, and no age (the roll keeps none), so the body's age is his. */
 if(S&&S.bodyOfPerson)setBody(r,S.bodyOfPerson({name:m.name,id:m.id,portraitKey:key,skills:m.skills||null},ix.pop));
 r.bonds=(ix.bonds.get(m.id)||[]).map((b     )=>({...b}));
 const close=Math.round(((C&&C.peopleModel&&C.peopleModel.closeAt)||.42)*100);
 r.closeBonds=r.bonds.filter((b     )=>b.strength>=close).length;
 const g=c.bonds&&c.bonds.grief&&c.bonds.grief[m.id];
 if(g)r.grief=g.for+' ('+g.kind+(g.permanent?', for good':'')+', since operation '+g.at+')';
 const off=c.officers&&c.officers[m.id],ST=C&&C.officerModel&&C.officerModel.STYLES;
 if(off&&ST&&ST[off.style])r.style=ST[off.style].label;
 r.history=rollHistory(ix,m);
 return r;
}
/* His last few entries, newest first: what the reports say of him, his awards, his injuries and his drills. */
function rollHistory(ix     ,m     ){
 const out=(ix.events.get(m.name)||[]).map((e     )=>({op:e.op,text:e.text}));
 for(const d of m.decorations||[])if(d.operation!=null)out.push({op:d.operation,text:(d.label||d.kind)+(d.kind==='star'&&d.clasps?' ('+d.clasps+' clasp'+(d.clasps===1?'':'s')+')':'')});
 for(const i of m.injuries||[])out.push({op:i.operation,text:'injured: '+[...(i.bones||[]).map((b     )=>(b.shattered?'shattered ':'broken ')+b.bone),i.tbi>.12?'head injury':null].filter(Boolean).join(', ')});
 for(const d of m.drills||[])out.push({op:d.operation||0,text:'drill: '+d.label+(d.score!=null?' '+pct(d.score)+'%':'')});
 out.sort((a     ,b     )=>(b.op||0)-(a.op||0));
 return out.slice(0,8).map((e     )=>(e.op?'Op '+e.op+': ':'')+e.text);
}
function fromRoll(ctx     ){
 const c=ctx.c;if(!c)return[];
 return(c.roster||[]).map((m     )=>rollRecord(ctx,m));
}

/* ---- SOURCE 2: the depot: its courses, the men waiting to be posted, the backsquad and selection ------------------- */
function candidateRecord(ctx     ,x     ,o     ){
 const S=sim(),ix=campaignIndex(ctx);
 const r     =blank();
 r.id='a:'+x.id;r.source=o.source||'depot';r.name=x.name;r.rank='RCT';
 r.role=x.stream||'CANDIDATE';r.side='ours';r.unit=o.unit||'The depot';r.section=x.syndicate||null;
 r.place=o.place;r.where=o.where;r.state=x.state||o.state||null;
 r.alive=x.state!=='KILLED';
 r.age=x.age??null;r.sex='M';r.service=x.serviceMonths??null;
 r.ops=0;r.underFire=0;r.kills=0;r.wounds=0;
 r.honours=(x.honours||[]).length;r.honourList=(x.honours||[]).map((h     )=>h.label||h.kind||'award');
 const key=portraitKey(x),t=talentOf(key);
 setTalent(r,t);
 setSkills(r,x.measured,'measured');
 /* A candidate keeps his age: his body is drawn with it (a man posted to the company is drawn as the battle draws him). */
 if(S&&S.bodyOfPerson)setBody(r,S.bodyOfPerson({name:x.name,id:x.id,portraitKey:key,age:x.age||undefined},ix.pop));
 r.history=(x.record||[]).slice(-8).reverse().map((e     )=>(e.week!=null?'Wk '+e.week+': ':'')+(e.event||'')+(e.line?' — '+e.line:''));
 return r;
}
function fromDepot(ctx     ){
 const c=ctx.c,C=root.CinderCampaign;if(!c)return[];
 const a=c.academy;if(!a)return[];          // read, never C.academyEnsure: that makes one
 const ix=campaignIndex(ctx),out=[];
 for(const intake of a.intakes||[])for(const x of intake.candidates||[]){
  const live=x.state==='TRAINING';
  out.push(candidateRecord(ctx,x,{unit:intake.name,place:live?'depot':x.state==='INJURED'?'hospital':'gone',
   where:intake.name+(x.syndicate?' · '+x.syndicate:'')+(live?', week '+intake.week:'')}));
 }
 /* Passed out and waiting: a soldier's record already (academy.js), not a candidate's. */
 for(const m of a.posting||[]){
  const r     =rollRecord(ctx,m);
  r.id='w:'+m.id;r.source='depot';r.rank='PTE';r.unit='The depot';r.section=null;r.place='waiting';
  r.where='Waiting to be posted';r.state='POSTING';r.skillsKnown=m.skills?'measured':r.skillsKnown;
  r.bonds=[];r.closeBonds=0;r.grief=null;r.style=null;
  out.push(r);
 }
 for(const x of a.backsquad||[])
  out.push(candidateRecord(ctx,x,{place:'depot',state:'BACKSQUAD',where:x.state==='INJURED'?'Injured, waiting for a later course':'Backsquadded, waiting for a later course'}));
 const run=a.cadre&&a.cadre.running;
 for(const x of (run&&run.candidates)||[]){
  if(x.rosterId&&ix.byId.has(x.rosterId))continue;   // a man of the line: the roll's record says he is at the Wing
  out.push(candidateRecord(ctx,x,{place:'selection',state:'ATTEMPTING',where:'On selection, week '+(run.week||0)}));
 }
 return out;
}

/* ---- SOURCE 3: the special-operations detachments ---------------------------------------------------------------- */
function fromDetachments(ctx     ){
 const c=ctx.c;if(!c||!c.academy||!c.academy.cadre)return[];
 const S=sim(),ix=campaignIndex(ctx),out=[];
 for(const d of c.academy.cadre.detachments||[])for(const op of d.operators||[]){
  if(op.rosterId&&ix.byId.has(op.rosterId))continue;  // posted from the line: he is on the roll, POSTED to this detachment
  const r     =blank();
  r.id='op:'+op.id;r.source='detachments';r.name=op.name;r.rank='OPR';r.role='OPERATOR';r.side='ours';
  r.unit=d.name+' detachment';r.place='operator';r.where=d.name+' detachment';r.state='OPERATOR';r.alive=true;r.sex='M';
  r.ops=op.tasks||0;r.underFire=r.ops;r.kills=0;r.wounds=0;r.honours=0;
  const key=op.portraitKey||portraitKey(op),t=talentOf(key);
  setTalent(r,t);setSkills(r,op.skills,'his own');
  if(S&&S.bodyOfPerson)setBody(r,S.bodyOfPerson({name:op.name,id:op.id,portraitKey:key,skills:op.skills||null},ix.pop));
  r.history=((op.selection&&op.selection.record)||[]).slice(-6).reverse().map((e     )=>(e.week!=null?'Wk '+e.week+': ':'')+(e.event||e.text||''));
  out.push(r);
 }
 return out;
}

/* ---- SOURCE 4: the men the depot let go (discharged, withdrawn, killed in training) ------------------------------- */
function fromGone(ctx     ){
 const c=ctx.c;if(!c||!c.academy)return[];
 const out=[],WORD     ={DISCHARGED:'Discharged',WITHDRAWN:'Withdrew',KILLED:'Killed in training'};
 for(const h of c.academy.history||[])for(const x of (h.board&&h.board.roll)||[]){
  if(!WORD[x.state])continue;
  out.push(candidateRecord(ctx,x,{source:'gone',unit:h.name||'A past course',place:'gone',where:WORD[x.state]+' — '+(h.name||'a past course')}));
 }
 return out;
}

/* ---- SOURCE 5: the town's register (a town in the battle on the screen) ------------------------------------------- */
const TOWN_ROLE=['child','pupil','worker','at home','retired','in care','hospital staff','care staff','police officer','patient'];
const TOWN_STATE=['WELL','EXPOSED','INFECTED','DEAD','PUT DOWN','LEFT TOWN'];
const TOWN_KNOW=[[1,'veteran'],[2,'hunter'],[4,'nurse'],[8,'builder'],[16,'police officer'],[32,'driver']];
/* The register's typed columns, or nothing: FIRST NIGHT's stand-in register is a list of rows with no names or ages
   (its people are on the map, and the battle source has them). */
function townOf(ctx     ){
 const t=ctx.sim&&ctx.sim.town,P=t&&t.reg&&t.reg.persons;
 return P&&!Array.isArray(P)&&P.age&&t.reg.count>0?t:null;
}
function townRecord(ctx     ,town     ,pid     ){
 const S=sim(),P=town.reg.persons;
 const r     =blank();
 r.id='t:'+pid;r.source='town';r.name=S.townName(town,pid);
 r.role=TOWN_ROLE[P.role[pid]]||null;
 r.side=P.state[pid]===2?'infected':P.role[pid]===8?'police':'civilian';
 r.rank=P.role[pid]===8?'OFC':null;
 r.unit='The town';
 r.section=P.hh[pid]>=0?'the '+S.townSurname(town,pid)+'s':null;
 r.place='town';
 r.where=S.townPlaceText?S.townPlaceText(town,S.townPlaceOf(town,pid)):null;
 const st=P.state[pid];
 r.state=TOWN_STATE[st]||null;r.alive=st!==3&&st!==4;
 r.age=P.age[pid];r.sex=P.sex[pid]?'M':'F';
 const h=P.stature[pid],w=P.mass[pid];
 if(h>0&&w>0){
  r.height=Math.round(h*100);r.weight=r1(w);r.bmi=r1(w/(h*h));
  const fat=S.bodyTownLean?1-S.bodyTownLean(w,h,r.age,P.sex[pid])/w:null;
  r.build=S.bodyBuildWord?S.bodyBuildWord({bmi:w/(h*h),fat,age:r.age}):null;
 }
 /* The register's own temperament, on the same 0–100 as a soldier's talent. */
 r.nerve=pct(P.nerve[pid]);r.presence=pct(P.presence[pid]);r.drive=pct(P.drive[pid]);
 const sk=P.skills[pid];
 r.knowhow=TOWN_KNOW.filter(([bit]     )=>sk&bit).map(([,w])=>w);
 if(P.gun&&P.gun[pid])r.knowhow.push('owns a gun');
 r.ops=0;r.underFire=0;r.kills=0;r.wounds=0;r.honours=0;
 const hh=P.hh[pid]>=0?town.reg.households[P.hh[pid]]:null;
 r.bonds=hh?(hh.members||[]).filter((j     )=>j!==pid).map((j     )=>({id:'t:'+j,name:S.townName(town,j),strength:100})):[];
 r.closeBonds=r.bonds.length;
 return r;
}
function fromTown(ctx     ){
 const town=townOf(ctx);if(!town)return[];
 const out=[];
 for(let pid=0;pid<town.reg.count;pid++)out.push(townRecord(ctx,town,pid));
 return out;
}

/* ---- SOURCE 6: the battle on the screen: every person on the map ------------------------------------------------- */
function unitState(u     ){
 if(u.zombie)return u.alive&&!u.dead?'INFECTED':'PUT DOWN';
 if(u.dead)return'DEAD';
 if(u.pw||u.prisoner||u.surrendered)return'CAPTURED';
 /* A man down is not alive in the battle's sense (u.alive is false while he is incapacitated): asked first, or every man
    down read "off the field" (6.3.4). */
 if(u.incapacitated)return'DOWN';
 if(!u.alive)return'OFF THE FIELD';
 if((u.wounds||[]).some((w     )=>!w.internal))return'WOUNDED';
 return'FIT';
}
function sideOf(u     ){return u.zombie?'infected':u.police?'police':u.civilian?'civilian':u.team?'theirs':'ours';}
function battleRecord(ctx     ,u     ){
 const s=ctx.sim,S=sim(),ix=campaignIndex(ctx);
 const p=u.person||null;                       // made by the battle at setup; never made here
 const town=townOf(ctx);
 const m=p&&p.campaignId!=null?ix.byId.get(p.campaignId):null;
 const pid=u.pid!=null&&town&&u.pid>=0&&u.pid<town.reg.count?u.pid:null;
 /* The same person as a record already made: start from it, and add the field. */
 const r     =m?rollRecord(ctx,m):pid!=null?townRecord(ctx,town,pid):blank();
 r.source='battle';setCqc(r,p&&p.cqc);
 const sq=s.squads&&s.squads.find((q     )=>q.key===u.squad);
 const section=sq&&sq.campaignName||(s.sectionLabel?s.sectionLabel(u.squad):u.squad)||null;
 if(!m&&pid==null){
  r.id='u:'+u.id;
  r.name=p&&p.name||(u.zombie?'One of the infected':'Unknown');
  r.side=sideOf(u);
  r.rank=u.rank||(u.isCommander?'SGT':r.side==='ours'||r.side==='theirs'?'PTE':null);
  r.role=u.role||u.weapon||null;
  r.unit=r.side==='police'?'The police':r.side==='civilian'||r.side==='infected'?null:s.army?s.army(u.team).name:null;
  r.section=r.side==='ours'||r.side==='theirs'||r.side==='police'?section:null;
  r.service=p&&p.serviceMonths!=null?p.serviceMonths:null;
  r.ops=0;r.underFire=0;r.kills=0;r.wounds=0;r.honours=0;
 }
 r.place='field';
 r.where=(u.zombie?'Loose on the map':r.side==='civilian'?'On the map':'On the field')+(section&&(r.side==='ours'||r.side==='theirs')?' — '+section:'');
 r.state=unitState(u);r.alive=!!u.alive||!!(u.zombie&&!u.dead);
 if(u.zombie)r.side='infected';
 /* What this battle adds: his kills, his wounds, whether he has been under threat yet, his skills as they are now. */
 r.kills=(r.kills||0)+(u.kills||0);
 r.wounds=(r.wounds||0)+(u.wounds||[]).filter((w     )=>!w.internal).length;
 if(p&&!u.zombie){
  const threat=p.combatSeconds||0;
  r.threatSecs=Math.round(threat);
  if(threat>0)r.underFire=(r.underFire||0)+1;
  if(p.skills)setSkills(r,p.skills,'his own');
  if(p.quirks)r.quirks=p.quirks.map((q     )=>q&&q.id||q);
  if(s.talentOf&&pid==null)setTalent(r,s.talentOf(u));
  const journal=(p.journal||[]).slice(-6).reverse().map((e     )=>'At '+mmss(e.time)+': '+e.message);
  r.history=journal.concat(r.history||[]).slice(0,8);
 }
 if(u.officerStyle&&u.officerStyle.label)r.style=u.officerStyle.label;
 if(!m&&pid==null&&u.bonds&&u.bonds.length){
  r.bonds=u.bonds.map((b     )=>{const v=s.units[b.id];return{id:'u:'+b.id,name:v&&v.person&&v.person.name||'a man in the section',strength:pct(b.strength)};})
   .sort((a     ,b     )=>b.strength-a.strength);
  r.closeBonds=r.bonds.filter((b     )=>b.strength>=42).length;
 }
 /* The body the battle drew for him (the switch off: the standard man, which says nothing). */
 if(s.bodyOf&&(p||u.zombie)){
  const keepAge=r.age;
  r.age=null;r.sex=pid!=null?r.sex:null;
  setBody(r,s.bodyOf(u));
  if(keepAge!=null&&(m||pid!=null))r.age=keepAge;
 }
 return r;
}
function fromBattle(ctx     ){
 const s=ctx.sim;if(!s||!s.units)return[];
 const out=[];
 for(const u of s.units){
  if(!u||u.vehicle||u.editorRemoved||u.unmanned)continue;
  out.push(battleRecord(ctx,u));
 }
 return out;
}

/* ---- SOURCE 0: the register (notables.js): people the game knows by name before any campaign or battle makes them --------
   One record each, from his own record: where he is now, on whose books, what he can be posted as, his story. A man of the
   register who is on the map now has his battle record as well (a different id): the battle's is the man as he fights. */
function fromRegister(ctx     ){
 const S=sim(),L=S&&S.notableList?S.notableList():[];
 const out=[];
 for(const N of L){
  const r     =blank();
  r.id='n:'+N.key;r.source='register';r.name=N.name;r.rank=N.rank||null;r.role=N.role||null;r.side='civilian';
  r.unit=N.unit||'The register';r.place='register';r.where=N.where||null;r.state=N.state||'AVAILABLE';r.alive=true;
  r.age=S.notableAge?S.notableAge(N):null;r.sex=N.sex||'M';
  const b=N.body||{};r.height=b.stature?Math.round(b.stature*100):null;r.weight=b.mass||null;
  r.bmi=b.stature&&b.mass?r1(b.mass/(b.stature*b.stature)):null;r.build=b.build||null;
  if(N.talent)for(const k of TALENT_KEYS)if(N.talent[k]!=null)r[k]=N.talent[k];
  setSkills(r,N.skills,'measured');setCqc(r,N.cqc);
  r.quirks=(N.quirks||[]).slice();r.service=N.serviceMonths??null;r.ops=0;r.underFire=0;r.kills=0;r.wounds=0;r.honours=0;
  r.history=(N.history||[]).slice();r.postable=(N.postable||[]).slice();
  r.lore=(N.lore||[]).join(' ');
  out.push(r);
 }
 return out;
}

const SOURCES={register:fromRegister,roll:fromRoll,depot:fromDepot,detachments:fromDetachments,gone:fromGone,town:fromTown,battle:fromBattle};

/* Every person, one record each: the sources in order, a later record of the same id taking the earlier one's place
   (in its place in the list). */
function men(opts      ){
 const ctx=context(opts),byId=new Map();
 for(const f of Object.values(SOURCES))for(const r of f(ctx))byId.set(r.id,r);
 return[...byId.values()];
}

/* ---- the query language -------------------------------------------------------------------------------------------- */
/* Words, field terms, and | between alternatives; "quotes" keep spaces (and a |) inside one value. */
function tokenize(q     ){
 const s=String(q||''),out=[];let i=0;
 while(i<s.length){
  const ch=s[i];
  if(/\s/.test(ch)){i++;continue;}
  if(ch==='|'){out.push({text:'|',bar:true,at:i});i++;continue;}
  let j=i,text='';const wholeQuote=ch==='"';
  while(j<s.length&&!/\s/.test(s[j])&&s[j]!=='|'){
   if(s[j]==='"'){
    const k=s.indexOf('"',j+1);
    if(k<0)throw new Error('a quote is not closed: '+s.slice(i));
    text+=s.slice(j+1,k);j=k+1;continue;
   }
   text+=s[j];j++;
  }
  out.push({text,wholeQuote,at:i});i=j;
 }
 return out;
}
/* Levenshtein's distance: how many letters to add, drop or change to turn one word into the other. */
function distance(a     ,b     ){
 const d=[];for(let i=0;i<=a.length;i++){d.push([i]);}
 for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 return d[a.length][b.length];
}
function suggest(name     ){
 const n=name.toLowerCase();
 let best=null,bestD=Infinity;
 for(const cand of [...FIELD_INDEX.keys(),...Object.keys(ALIASES),...SPECIAL]){
  const dd=cand.startsWith(n)||n.startsWith(cand)?Math.min(distance(n,cand),1):distance(n,cand);
  if(dd<bestD){bestD=dd;best=cand;}
 }
 if(best==null||bestD>Math.max(1,Math.floor(n.length/3)))return null;
 return ALIASES[best]||(FIELD_INDEX.get(best)||{name:best}).name;
}
function field(name     ){
 const n=name.toLowerCase();
 const f=FIELD_INDEX.get(ALIASES[n]||n);
 if(f)return f;
 const s=suggest(name);
 throw new Error("no field '"+name+"'"+(s?' — did you mean '+s+'?':' (CinderDB.fields() lists them)'));
}
function number(v     ,term     ){
 const x=Number(v);
 if(v===''||!isFinite(x))throw new Error(term+": '"+v+"' is not a number");
 return x;
}
/* Does a text match what was typed (lower case)? A plain word matches the start of any word in it: "hale" finds Tom
   Hale, "alph" ALPHA, "cover" both cover-bound and cover-shy, and "at" does not find CANDIDATE. Typed with a space or a
   stop in it ("the hospital", "r:"), it is looked for as it stands. */
const NOT_WORD=/[^\p{L}\p{N}]+/u;
function matches(text     ,typed     ){
 const s=String(text).toLowerCase();
 if(NOT_WORD.test(typed))return s.includes(typed);
 return s.split(NOT_WORD).some(w=>w.startsWith(typed));
}
/* One term into a test on a record. */
function parseTerm(tok     ,plan     ){
 const raw=tok.text;
 const m=tok.wholeQuote?null:/^([A-Za-z_][\w]*)(>=|<=|!=|:|=|>|<)([\s\S]*)$/.exec(raw);
 if(!m){
  if(!raw)return null;
  const w=raw.toLowerCase();
  return{text:raw,test:(r     )=>matches(r.name||'',w)};
 }
 const [,key,op,value]=m;
 const k=key.toLowerCase();
 if(k==='sort'){
  if(op!==':'&&op!=='=')throw new Error('sort takes sort:field or sort:-field');
  if(!value)throw new Error('sort: needs a field, as in sort:-kills');
  for(const part of value.split(',').filter(Boolean)){
   const desc=part.startsWith('-'),f=field(desc?part.slice(1):part);
   plan.sort.push({field:f.name,desc});
  }
  return null;
 }
 if(k==='limit'){
  const n=number(value,raw);
  if(!(n>=1)||Math.floor(n)!==n)throw new Error(raw+': limit takes a whole number of 1 or more');
  plan.limit=n;return null;
 }
 if(k==='has'){
  if(op!==':'||!value)throw new Error('has takes a field, as in has:style');
  const f=field(value);
  return{text:raw,test:(r     )=>{const v=r[f.name];return Array.isArray(v)?v.length>0:v!=null&&v!=='';}};
 }
 if(k==='bonded'){
  if(!value)throw new Error('bonded: needs a name, as in bonded:Hale');
  const w=value.toLowerCase(),yes=op!=='!=';
  return{text:raw,test:(r     )=>(r.bonds||[]).some((b     )=>matches(b.name,w))===yes};
 }
 const f=field(key);
 const name=f.name,vals=value.split(',').map(x=>x.trim()).filter(x=>x!=='');
 if(!vals.length)throw new Error(raw+' needs a value after '+op);
 const ordered=op==='>'||op==='>='||op==='<'||op==='<=';
 const cmp=(x     ,n     )=>op==='>'?x>n:op==='>='?x>=n:op==='<'?x<n:x<=n;
 if(f.type==='number'){
  const nums=vals.map(v=>number(v,raw));
  if(ordered){if(nums.length>1)throw new Error(raw+': compare with one number');const n=nums[0];return{text:raw,test:(r     )=>r[name]!=null&&cmp(r[name],n)};}
  if(op==='!=')return{text:raw,test:(r     )=>!(r[name]!=null&&nums.includes(r[name]))};
  return{text:raw,test:(r     )=>r[name]!=null&&nums.includes(r[name])};
 }
 if(f.type==='bool'){
  const word=vals[0].toLowerCase();
  const b=['yes','true','1','y'].includes(word)?true:['no','false','0','n'].includes(word)?false:null;
  if(b==null)throw new Error(raw+': '+name+' is yes or no');
  if(ordered)throw new Error(raw+': '+name+' is yes or no, not a number');
  if(op==='!=')return{text:raw,test:(r     )=>r[name]!==b};
  return{text:raw,test:(r     )=>r[name]===b};
 }
 if(f.type==='list'){
  if(ordered){const n=number(vals[0],raw);return{text:raw,test:(r     )=>cmp((r[name]||[]).length,n)};}
  const ws=vals.map(v=>v.toLowerCase()),yes=op!=='!=';
  const word=(x     )=>String(x&&typeof x==='object'?x.name:x).toLowerCase();
  return{text:raw,test:(r     )=>(r[name]||[]).some((x     )=>ws.some(w=>op==='='?word(x)===w:matches(word(x),w)))===yes};
 }
 /* text */
 if(ordered)throw new Error("'"+op+"' compares numbers; "+name+' is text — use '+name+':value');
 const ws=vals.map(v=>v.toLowerCase());
 if(op==='=')return{text:raw,test:(r     )=>r[name]!=null&&ws.includes(String(r[name]).toLowerCase())};
 const yes=op!=='!=';
 return{text:raw,test:(r     )=>(r[name]!=null&&ws.some(w=>matches(r[name],w)))===yes};
}
/* A query into its plan: alternatives (OR) of terms (AND), and the sort and the limit. Throws on a mistake. */
function parse(q     ){
 const plan     ={alternatives:[[]],sort:[],limit:null,text:String(q||'')};
 for(const tok of tokenize(q)){
  if(tok.bar){plan.alternatives.push([]);continue;}
  const term=parseTerm(tok,plan);
  if(term)plan.alternatives[plan.alternatives.length-1].push(term);
 }
 /* An empty side of a | (half typed) is left out; nothing at all is everybody. */
 plan.alternatives=plan.alternatives.filter((a     )=>a.length);
 if(!plan.alternatives.length)plan.alternatives=[[]];
 return plan;
}
/* Nulls last whichever way it goes; numbers as numbers, words as words, lists by their length. */
function compareBy(sort     ){
 return(a     ,b     )=>{
  for(const {field:f,desc} of sort){
   let x=a[f],y=b[f];
   if(Array.isArray(x))x=x.length;if(Array.isArray(y))y=y.length;
   const nx=x==null||x==='',ny=y==null||y==='';
   if(nx||ny){if(nx&&ny)continue;return nx?1:-1;}
   let c=typeof x==='number'&&typeof y==='number'?x-y:typeof x==='boolean'?(x===y?0:x?-1:1):String(x).localeCompare(String(y));
   if(c)return desc?-c:c;
  }
  return 0;
 };
}
/* Run a query over a list (all of men() if none is given): {rows, matched, total, plan, error}. Never throws. */
function query(q     ,list     ){
 const all=list||men();
 let plan;
 try{plan=parse(q);}catch(e     ){return{rows:[],matched:0,total:all.length,plan:null,error:e.message};}
 let rows=all.filter((r     )=>plan.alternatives.some((terms     )=>terms.every((t     )=>t.test(r))));
 if(plan.sort.length)rows=rows.slice().sort(compareBy(plan.sort));
 const matched=rows.length;
 if(plan.limit)rows=rows.slice(0,plan.limit);
 return{rows,matched,total:all.length,plan,error:null};
}
/* The console's: the matching records, or a plain error. */
function find(q     ,list     ){
 const res=query(q,list);
 if(res.error)throw new Error(res.error);
 return res.rows;
}

/* ---- reading one man, and putting men out ---------------------------------------------------------------------------- */
/* By id ('r:c12'), or by a name or part of one when only one man has it. */
function get(idOrName     ,list     ){
 const all=list||men(),k=String(idOrName||'');
 const exact=all.find((r     )=>r.id===k);if(exact)return exact;
 const w=k.toLowerCase();
 const same=all.filter((r     )=>String(r.name||'').toLowerCase()===w);if(same.length===1)return same[0];
 const some=all.filter((r     )=>String(r.name||'').toLowerCase().includes(w));
 if(some.length===1)return some[0];
 if(some.length>1&&typeof console!=='undefined')console.warn(some.length+" people match '"+k+"': "+some.slice(0,6).map((r     )=>r.id+' '+r.name).join(', ')+(some.length>6?'…':'')+' — use the id');
 return null;
}
function fields(){return FIELDS.map(([field,type,meaning])=>({field,type,meaning}));}
/* A value as it reads in a cell: a list joined, a bond as "Name (strength)". */
function show(v     ){
 if(v==null)return'';
 if(Array.isArray(v))return v.map(x=>x&&typeof x==='object'?x.name+(x.strength!=null?' ('+x.strength+')':''):String(x)).join('; ');
 if(typeof v==='boolean')return v?'yes':'no';
 return String(v);
}
function table(list     ,cols     ){
 cols=cols||DEFAULT_COLUMNS;
 const rows=(list||[]).map((r     )=>{const o     ={};for(const c of cols)o[c]=Array.isArray(r[c])?show(r[c]):r[c];return o;});
 if(typeof console!=='undefined'&&console.table)console.table(rows);
}
/* CSV (RFC 4180): a cell with a comma, a quote, a line break or an edge space goes in quotes, its quotes doubled. */
function csvCell(v     ){
 const s=show(v);
 return /[",\r\n]/.test(s)||/^\s|\s$/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function csv(list     ,cols     ){
 cols=cols||FIELDS.map(f=>f[0]);
 const lines=[cols.join(',')];
 for(const r of list||[])lines.push(cols.map((c     )=>csvCell(r[c])).join(','));
 return lines.join('\r\n')+'\r\n';
}
/* A file made in the page and saved by the browser: a Blob and an <a download>. Nothing is sent anywhere. */
function download(list     ,cols     ,name     ){
 if(typeof document==='undefined')throw new Error('download() needs the page; csv() gives the text anywhere');
 const text=csv(list,cols);
 const blob=new Blob(['﻿'+text],{type:'text/csv;charset=utf-8'});   // the mark tells a spreadsheet it is UTF-8
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=name||('cinderline-personnel-'+new Date().toISOString().slice(0,10)+'.csv');
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
 return text;
}
function help(){
 const lines=[
  'CinderDB — every person the game knows, as plain records. The guide: PERSONNEL-DB.md',
  '',
  '  const all = CinderDB.men()                 every record (an array of plain objects)',
  '  CinderDB.fields()                          the field list, with a line on each (try console.table on it)',
  "  CinderDB.find('role:MG sort:-marksmanship') the query bar's language; throws a plain error on a mistake",
  "  CinderDB.get('r:c12')  or  CinderDB.get('Hale')   one record",
  "  CinderDB.table(list, ['name','nerve','kills'])    print a list as a table",
  '  CinderDB.csv(list, cols)                   CSV text;  CinderDB.download(list, cols) saves it as a file',
  '',
  'The query language:',
  '  hale                     a word of his name starts with "hale"',
  '  role:MG                  a word starts with it; numbers equal; a list holds it    role:MG,AT  either',
  '  rank=LT   state!=DEAD    exactly / not',
  '  nerve>80  age<=21        numbers (a list: how many it holds: quirks>=3)',
  '  has:style  bonded:Hale   sort:-kills,name  limit:10',
  '  spaces are AND, | is OR: role:MG nerve>70 | role:AT',
  '',
  'With plain JavaScript:',
  "  all.filter(m => m.side === 'ours' && m.alive).length",
  "  all.filter(m => m.nerve != null).sort((a, b) => b.nerve - a.nerve).slice(0, 5).map(m => m.name)",
  "  all.reduce((sum, m) => sum + (m.kills || 0), 0)"
 ];
 if(typeof console!=='undefined')console.log(lines.join('\n'));
 return'The examples are printed above.';
}

const API={men,find,query,parse,get,fields,table,csv,download,help,show,
 sources:Object.fromEntries(Object.entries(SOURCES).map(([k,f])=>[k,(opts     )=>f(context(opts))])),
 FIELDS,DEFAULT_COLUMNS,SKILL_KEYS,TALENT_KEYS,blank,context};
root.CinderDB=API;
if(root.CinderCampaign)root.CinderCampaign.personnelDB=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
