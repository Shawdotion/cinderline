/* GENERATED from src/mode-exercise.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — force on force at the depot.

   The course used to be a list of figures: a range score, a time on the march, a place in the stalk.
   All of it was measured and none of it was a fight, and the one thing a depot is for — finding out
   what a man does when somebody is trying to stop him — was a number drawn from his aptitude. This
   file is the fight.

   An EXERCISE is an ordinary battle with three differences. The men on both sides are the course,
   each one himself: his name, his skills as the depot's truth has them, his temperament. The ground
   is the depot's own — a shoot house, a village built of breeze-block for fighting in, and a
   training area with a copse, a hedge and a trench line on the hill — authored here as small maps
   like the ones in compact-maps.js, and offered to the skirmish setup as grounds as well. And the
   rounds are training rounds: a man hit is OUT — he sits down where he is, hands on his head, and
   takes no further part — and nobody is wounded, because nothing is fired that can wound. There
   are no grenades on the exercise and no contact: two men who meet round a corner shoot each other
   with marking rounds, they do not fight with their hands.

   Nobody is wounded, usually. Training kills people in every army that has ever trained, and the
   ways it does are the ways it does it here, and only those:

   - A marking round in the face from a couple of metres away. The rules say masks; the rules are
     not always kept. A round in the face inside three metres is sometimes an eye.
   - A live round where a training round should be. It is the thing every range safety officer is
     there to prevent, and it happens: one in some thousands of magazines, in the wrong hands. The
     round is a real round, fired by the same ballistics as any other, and what it does is what a
     round does.

   Either stops the exercise at once — STOP, STOP, STOP — and what happened to the man is decided by
   his wound, not by a table. Sprains, falls and heat injuries on the exercise are the academy's to
   roll (academy-exercises.js), because they are not decided in the fight.

   The same bout, from the same seed and the same men, is the same fight: that is what lets the
   depot's record of it be watched afterwards as a battle. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,resolve=P.resolveObjectives,shoot=P.shoot,hit=P.applyProjectileHit,
 melee=P.updateMelee,issue=P.grenadeIssue,surrender=P.resolveSurrender,aftermath=P.aftermathApplies,
 breakOff=P.checkBreakOff,culminate=P.checkCulmination;

const EXERCISE     ={
 /* The attack takes the objective when men of it are on it and nobody of the defence is near it,
    for long enough that the umpire is satisfied it is held. */
 hold:{r:6,guard:9,for:6},
 /* A marking round in the face inside three metres. */
 eye:{range:3,chance:.12},
 /* How long the umpire gives the attack. Honours 2.8: these were two, three and a half and five
    minutes, which is the time it takes men who go to ground under fire — as these do — to get
    half-way. Nine out of ten bouts ended "Time: still theirs" with the attack never within a
    hundred metres of the copse. A real exercise gives a section attack the best part of an hour;
    these are what the simulation can afford and what a determined attack actually needs. */
 limit:{shoothouse:240,fibua:420,trainingarea:540},
 /* An exercise attack is ORDERED. The company commander does not weigh whether an even fight is
    worth attacking — that is the point of the exercise — so the attacker's stance is pressed: he
    attacks at even odds, with his own fire teams if he has only one section. */
 press:{attackRatio:.55,ordered:true},
 /* Men to a section on the exercise: the course is split into sections of at most eight. */
 section:8,
 /* A marking round's energy: enough to fly, not enough to go through anything. */
 markingEnergy:6
};
S.exerciseModel=EXERCISE;

/* ---- the grounds ---------------------------------------------------------------------------------

   What a good depot builds for its students: a place to clear rooms, a place to fight through
   streets, and ground to fight across. Each is an authored map in the manner of compact-maps.js,
   built with its helpers, with its objective first among the sectors and an `approach` the attack
   comes from. They are also on the skirmish setup's list of grounds. */
const GROUNDS     ={
 shoothouse:{
  key:'shoothouse',label:'Depot shoot house',w:44,h:30,squads:4,men:8,vehicles:0,academy:true,
  /* The pair forms up beside the building, off the line of the door (Honours 2.8): from the far room
     a man can see straight down the corridor and out of the west door, and a start line in front of
     that door was a start line in his sights. */
  approach:{x:5,y:7},rear:{x:40,y:15},
  note:'Four rooms, a corridor and a far room, in ballistic block. Taken room by room or not at all.',
  build(sim     ,a     ){
   const x0=14,x1=38,y0=5,y1=25;
   const b=a.building((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0),id=b.id;
   const block={building:id,material:'concrete',h:2.8,hp:900};
   const inner={building:id,material:'concrete',h:2.7,hp:700,t:.3};
   /* The shell: a west door onto the corridor, a south door into the far room, windows on the
      west face either side of the door. */
   a.wall(x0,y0,x1,y0,block);
   a.wall(x0,y1,x1,y1,{...block,gaps:[[34,1.3]]});
   a.wall(x0,y0,x0,y1,{...block,gaps:[[15,1.3]]});
   a.wall(x1,y0,x1,y1,block);
   a.window(x0,y0+2,x0,y0+6,{building:id});
   /* The corridor, rooms either side of it, a door into each. */
   a.wall(x0,13,31,13,{...inner,gaps:[[18,1.1],[27,1.1]]});
   a.wall(x0,17,31,17,{...inner,gaps:[[19,1.1],[26,1.1]]});
   a.wall(22.5,y0,22.5,13,inner);
   a.wall(22.5,17,22.5,y1,inner);
   /* The far room across the end, entered from the corridor or from outside. */
   a.wall(31,y0,31,y1,{...inner,gaps:[[15,1.2]]});
   /* A baffle across the corridor, with the way through at one side (Honours 2.8). Without it the far
      room looked straight down the corridor and out of the front door, and every entry was a man in
      the doorway of a lit tunnel with two rifles at the end of it: a lesson, once. A shoot house is
      built to make each room its own problem. */
   a.wall(24.5,14.35,24.5,17,{...inner});
   /* ...and a screen just inside the far room's door, as a real house has a hall: from the back of the
      far room nobody can see down the corridor, and the man holding it has to come up to the corner to
      cover the door — where the stun grenade goes. */
   a.wall(32.6,12.8,32.6,17.2,{...inner});
   /* Its plan, so it is cleared the way it was built to be — room by room (cqc.js). Without one the
      whole house was a single room, "cleared" the moment the corridor was, and the section
      consolidated in the corridor in front of the far room's door. */
   const R=(id     ,x0     ,y0     ,x1     ,y1     ,kind      )=>({id,x0,y0,x1,y1,kind:kind||'room',roof:true,cx:(x0+x1)/2,cy:(y0+y1)/2,area:(x1-x0-1)*(y1-y0-1)});
   b.rooms=[R(0,x0,y0,22.5,13),R(1,22.5,y0,31,13),R(2,x0,17,22.5,y1),R(3,22.5,17,31,y1),R(4,x0,13,31,17,'corridor'),R(5,31,y0,x1,y1,'hall')];
   b.doors=[{axis:'v',x:x0,y:15,w:1.3,rooms:[4,-1],exterior:true},{axis:'h',x:18,y:13,w:1.1,rooms:[0,4]},{axis:'h',x:27,y:13,w:1.1,rooms:[1,4]},
    {axis:'h',x:19,y:17,w:1.1,rooms:[2,4]},{axis:'h',x:26,y:17,w:1.1,rooms:[3,4]},{axis:'v',x:31,y:15,w:1.2,rooms:[5,4]},
    {axis:'h',x:34,y:y1,w:1.3,rooms:[5,-1],exterior:true}];
   b.windows=[];b.kind='shoot house';
   /* Furniture: something to be behind in every room. */
   for(const [px,py,pw,pd,ph] of [[18,8,1.8,.8,1],[27,10,1.2,1.2,1.1],[17,22,1.6,1,1],[27,21,.9,1.8,1.1],
    [34,9,2.2,.9,1.05],[35.5,19,1.2,1.2,1.2],[33,14,1,1,1]])a.prop(px,py,pw,pd,ph,'wood',120);
   /* The approach: a start line and a few blocks to get behind on the way in. */
   for(const [px,py] of [[9,8],[10,21],[7,15]])a.prop(px,py,1.6,1.1,1.1,'concrete',400);
   /* The second position is a room off the corridor (Honours 2.8): the depot puts its enemy in different
      rooms, so a pair clearing the house meets them one room at a time, as a real house is held. */
   return{sectors:[{name:'FAR ROOM',x:34.5,y:15},{name:'NORTH-EAST ROOM',x:27,y:9}],bases:[4,40]};
  }
 },
 fibua:{
  key:'fibua',label:'Depot FIBUA village',w:104,h:72,squads:4,men:8,vehicles:0,academy:true,
  approach:{x:5,y:36},rear:{x:99,y:36},
  note:'Six breeze-block houses on a street and a chapel at the end of it. Built to be fought through.',
  build(sim     ,a     ){
   /* A two-room house with a door on the street and a back door, windows on the ends. */
   const house=(cx     ,cy     ,street     )=>{
    const w=11,d=8,b=a.building(cx,cy,w,d),id=b.id,wall={building:id,material:'brick',h:2.8,hp:320};
    const front=street>0?cy+d/2:cy-d/2,back=street>0?cy-d/2:cy+d/2;
    a.wall(cx-w/2,front,cx+w/2,front,{...wall,gaps:[[cx-2,1.2]]});
    a.wall(cx-w/2,back,cx+w/2,back,{...wall,gaps:[[cx+3,1.1]]});
    a.window(cx-w/2,cy-d/2,cx-w/2,cy+d/2,{building:id});
    a.window(cx+w/2,cy-d/2,cx+w/2,cy+d/2,{building:id});
    a.wall(cx+1,cy-d/2,cx+1,cy+d/2,{building:id,material:'wood',h:2.6,hp:70,t:.25,gaps:[[cy,1.1]]});
    a.prop(cx-3.5,cy+(street>0?-2:2),1.6,.9,1);a.prop(cx+3.5,cy,1.1,1.1,1.1);
    /* Two rooms and three doors, for clearing room by room (Honours 2.8). */
    const x0=cx-w/2,x1=cx+w/2,y0=cy-d/2,y1=cy+d/2,room=(rid     ,a0     ,a1     )=>({id:rid,x0:a0,y0,x1:a1,y1,kind:'room',roof:true,cx:(a0+a1)/2,cy,area:(a1-a0-1)*(d-1)});
    b.rooms=[room(0,x0,cx+1),room(1,cx+1,x1)];
    b.doors=[{axis:'h',x:cx-2,y:front,w:1.2,rooms:[0,-1],exterior:true},{axis:'h',x:cx+3,y:back,w:1.1,rooms:[1,-1],exterior:true},
     {axis:'v',x:cx+1,y:cy,w:1.1,rooms:[0,1]}];
    b.windows=[];b.kind='house';
   };
   for(const x of [30,48,66])house(x,22,1);
   for(const x of [36,54,72])house(x,50,-1);
   /* The chapel at the east end of the street: one big room with a porch and a vestry. */
   const ch=a.building(88,36,16,12),cid=ch.id,cw={building:cid,material:'brick',h:4,hp:520};
   a.wall(80,30,96,30,{...cw,gaps:[[92,1.2]]});
   a.wall(80,42,96,42,cw);
   a.wall(80,30,80,42,{...cw,gaps:[[36,1.6]]});
   a.wall(96,30,96,42,cw);
   a.wall(92,34,96,34,{building:cid,material:'wood',h:2.6,hp:70,t:.25,gaps:[[93.5,1.1]]});
   for(const [px,py] of [[84,33],[84,39],[88,33],[88,39]])a.prop(px,py,2.4,.7,.9,'wood',90);
   /* Garden walls and the rubbish of a street: what a section moves from and between. */
   for(const [x1,y1,x2,y2] of [[22,14,22,30],[40,15,40,28],[58,15,58,28],[28,44,28,58],[46,44,46,57],[62,44,62,57],[76,26,76,32],[76,40,76,46]])
    a.wall(x1,y1,x2,y2,{material:'brick',h:1.2,hp:180,t:.35});
   for(const [px,py,pw,pd] of [[20,36,4.2,1.9],[58,37,4.2,1.9],[44,34,2.2,1.2],[70,38,2.2,1.2]])a.prop(px,py,pw,pd,1.4,'steel',600);
   /* The start line: the end wall of a gutted house across the top of the street (Honours 2.8), so
      the attack forms up out of the chapel's view instead of in the middle of the road it looks down. */
   a.wall(12,29,12,43,{material:'brick',h:2.6,hp:400,t:.4});
   return{sectors:[{name:'CHAPEL',x:88,y:36},{name:'NORTH ROW',x:66,y:22},{name:'SOUTH ROW',x:72,y:50}],bases:[5,99]};
  }
 },
 trainingarea:{
  key:'trainingarea',label:'Depot training area',w:176,h:112,squads:4,men:8,vehicles:0,academy:true,
  /* One position, the copse and its trench: a section attack is practised against a position, and a
     garrisoned outpost on the hedge in the middle of the field made the lane — the covered way the
     ground was built with — a lane past two rifles at twenty metres. */
  depth:false,
  approach:{x:6,y:56},rear:{x:170,y:56},
  note:'A copse on a rise with a trench line in front of it, a hedge, a ruined farm and a sunken lane. Ground to fight across.',
  build(sim     ,a     ){
   const zone=(x     ,y     ,r     )=>sim.zones.push({id:sim.zones.length,x,y,r,type:'grove'});
   /* The objective: a copse with a fire trench across its front and two sandbagged positions. */
   zone(146,56,15);
   for(let k=-2;k<=2;k++){const o=sim.object(132,56+k*4.6,1.1,4.2,.95,'sand',420);o.fixture='trench';}
   for(const [px,py] of [[138,44],[138,68]]){const o=sim.object(px,py,1.1,3.2,1.15,'sand',380);o.fixture='fieldwork';}
   /* A hedge across the middle of the ground, with gaps: the first place anybody can go to ground. */
   for(const [y1,y2] of [[6,30],[36,52],[60,80],[86,106]])a.wall(84,y1,84,y2,{material:'wood',h:1.3,hp:60,t:.8});
   a.wall(112,30,112,48,{material:'wood',h:1.3,hp:60,t:.8});a.wall(112,66,112,84,{material:'wood',h:1.3,hp:60,t:.8});
   /* The ruined farm: walls that stop a round and roofs that do not exist. */
   const farm=a.building(58,28,12,9);
   a.wall(52,23.5,64,23.5,{building:farm.id,material:'brick',h:2.2,hp:260,gaps:[[57,2]]});
   a.wall(52,32.5,60,32.5,{building:farm.id,material:'brick',h:1.4,hp:200});
   a.wall(52,23.5,52,32.5,{building:farm.id,material:'brick',h:2.4,hp:260,gaps:[[28,1.2]]});
   a.wall(64,23.5,64,29,{building:farm.id,material:'brick',h:1.6,hp:200});
   /* The sunken lane: two banks a man can move between unseen if he keeps his head down. Honours 2.8:
      cut back through the ridge to the start line, as a hollow way is, and deep enough (1.6 m) that
      the copse on its rise cannot see down into it — at 0.95 m it hid nobody from there. */
   a.wall(16,72,122,72,{material:'sand',h:1.6,hp:500,t:1.2,gaps:[[70,3]]});
   a.wall(16,78,122,78,{material:'sand',h:1.6,hp:500,t:1.2});
   /* Copses about the ground. */
   zone(42,86,9);zone(96,18,8);zone(102,92,10);zone(20,30,7);
   /* The lie of the ground (Honours 2.8). The copse is on a rise, as the note always said it was,
      and the start line is in dead ground behind a low ridge: where a section forms up for an
      attack is somewhere the enemy cannot see it. The first version was flat, the start line in
      full view of the trench at a hundred and forty metres, and the defence opened fire three
      seconds after the whistle. */
   sim.relief.push({x:150,y:56,r:30,h:2.2});
   for(let y=12;y<=100;y+=8)sim.relief.push({x:21,y,r:10,h:2});
   /* ...and the sunken lane is sunk: a trough two metres and more deep between its banks, cut through
      the ridge. Banks alone hid nobody from the copse, which looks almost straight down the lane. */
   for(let x=12;x<=122;x+=4)sim.relief.push({x,y:75,r:4.5,h:x<=34?-3.2:-2.2});
   return{sectors:[{name:'COPSE',x:144,y:56},{name:'HEDGE',x:86,y:56},{name:'FARM',x:58,y:28}],bases:[6,170]};
  }
 }
};
S.exerciseGrounds=GROUNDS;
if(S.compactLayouts)Object.assign(S.compactLayouts,GROUNDS);

/* ---- the exercise --------------------------------------------------------------------------------- */

const blank=()=>({shots:0,hits:0,fratricide:0,out:null});
/* How many of a defence of `n` hold the objective; the rest hold the next position. */
const onObjective=(n     )=>n<=1?n:n===2?1:Math.min(EXERCISE.section,Math.ceil(n*.66));

P.setup=function(){
 setup.call(this);
 this.exercise=null;
 const ex=S.settings&&S.settings.exercise;
 if(!ex||(S.settings.scenario)!=='exercise'||this.mode!=='skirmish')return;
 if(!this.compactLayout)this.applyCompactLayout?.(GROUNDS[ex.ground]||GROUNDS.fibua);
 this.applyExercise(ex);
};

/* The course onto the ground: a man to a unit, in sections of eight at most, the attack at its start
   line and the defence in its position, everybody himself. */
P.applyExercise=function(ex     ){
 const g=GROUNDS[ex.ground]||GROUNDS[this.compactLayout]||GROUNDS.fibua;
 const att=ex.attacker?1:0,def=1-att;
 this.scenario='exercise';
 this.exercise={id:ex.id||null,kind:ex.kind||'bout',ground:g.key,attacker:att,stats:{},accidents:[],endex:null,
  holdSince:null,winner:undefined,reason:null,duration:0,names:{}};
 const used       =[],squadsUsed=new Set();
 for(const t of [0,1]){
  const side=(ex.sides&&ex.sides[t])||[];
  const pool=this.units.filter((u     )=>u.team===t&&!u.vehicle&&!u.zombie&&!u.editorRemoved);
  const squads=this.squads.filter((q     )=>q.team===t);
  const sections=Math.max(1,Math.ceil(side.length/EXERCISE.section));
  const per=Math.ceil(side.length/sections);
  /* The defence holds two positions with two sections — the objective and the next position — so
     that the second position is actually held (Honours 2.8). As one section, the drill brought
     everybody back onto the objective within a minute, whatever the start said. */
  const split=t===def&&g.depth!==false&&this.sectors.length>1&&side.length>=2?onObjective(side.length):0;
  side.forEach((cand     ,i     )=>{
   const u=pool[i];const q=split?squads[i<split?0:1]:squads[Math.floor(i/per)];
   if(!u||!q)return;
   u.squad=q.key;squadsUsed.add(q.key);
   used.push({u,cand,lead:i%per===0});
  });
 }
 this.units=used.map(x=>x.u);
 this.squads=this.squads.filter((q     )=>squadsUsed.has(q.key));
 this.units.forEach((u     ,i     )=>{u.id=i;});
 this.vehicles=[];this.transports=[];
 for(const {u,cand,lead} of used){
  u.academyId=cand.id;u.isCommander=!!(cand.lead??lead);
  const role=cand.role||'RIFLE';
  if(u.weapon!==role){u.weapon=role;u.role=role;u.weaponId=null;this.ensureWeapon?.(u);}
  if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
  u.grenadeLoad=null;u.grenades=undefined;u.flareKit={};
  u.person=null;
  const p=this.ensurePerson(u);
  if(p){
   p.name=cand.name;p.experience='Recruit';p.serviceMonths=cand.serviceMonths||0;
   /* The same face on the course as on the roll afterwards (campaign.js portraitKey). */
   const CC=globalThis.CinderCampaign;if(CC&&CC.portraitKey)p.portraitKey=CC.portraitKey(cand);
   if(cand.skills)p.skills={...p.skills,...cand.skills};
   p.skillsAtStart=p.skills?{...p.skills}:null;
   if(cand.traits)p.traits={...p.traits,...cand.traits};
   p.quirks=[];
   p.training=this.skillAverage?this.skillAverage(p):(p.training||.5);
  }
  this.exercise.names[u.id]=cand.name;
  u.morale=1;u.suppression=0;u.path=[];u.goal=null;u.slot=null;u.manual=false;u.stanceOrder='auto';
  if(cand.live)u.liveRound=1;
 }
 this.squads.forEach((q     ,i     )=>{q.initial=this.units.filter((u     )=>u.squad===q.key).length;q.index=i;
  const lead=this.units.find((u     )=>u.squad===q.key&&u.isCommander);
  q.campaignName=(q.team===att?'Attack':'Defence')+(lead?' — '+this.exercise.names[lead.id]:'');});

 /* The attack at its start line, the defence in its position facing it. */
 this.bases=[0,0];
 this.bases[att]=g.approach.x;this.bases[def]=g.rear.x;
 const obj=this.sectors[0],toward={x:g.approach.x,y:g.approach.y};
 const taken       =[];
 const spot     =(want     ,r      )=>{
  let p=this.standable?this.standable(want):want;
  for(let k=0;(this.blocked(p.x,p.y,.35)||taken.some(q=>dist(q,p)<1.1))&&k<60;k++){
   const a=k*2.4,d=.8+k*.18*(r||1);
   p=this.standable?this.standable({x:want.x+CinderDMath.cos(a)*d,y:want.y+CinderDMath.sin(a)*d}):{x:want.x+CinderDMath.cos(a)*d,y:want.y+CinderDMath.sin(a)*d};
  }
  taken.push(p);return p;
 };
 const attackers=this.units.filter((u     )=>u.team===att),defenders=this.units.filter((u     )=>u.team===def);
 attackers.forEach((u     ,i     )=>{
  const p=spot({x:clamp(g.approach.x+(i%3)*1.4,2,this.map.w-2),y:clamp(g.approach.y+(Math.floor(i/3)-(attackers.length/6))*1.6,3,this.map.h-3)});
  Object.assign(u,{x:p.x,y:p.y,angle:CinderDMath.atan2(obj.y-p.y,obj.x-p.x)});
 });
 /* Two thirds on the objective and the rest in the next position back along the way in, in the
    best cover there is facing the approach — a pair too, one man in each (Honours 2.8: a pair in one
    room held its one door against anything). */
 const onObj=g.depth!==false&&this.sectors.length>1?onObjective(defenders.length):defenders.length;
 defenders.forEach((u     ,i     )=>{
  const at=i<onObj?obj:(this.sectors[1]||obj);
  const want=spot({x:at.x+((i%3)-1)*1.6,y:at.y+(Math.floor(i/3)%3-1)*1.8});
  const cov     =this.findCover?this.findCover(u,toward,want,{radius:5,taken}):null;
  const p=cov&&!this.blocked(cov.x,cov.y,.3)?cov:want;
  if(cov)taken.push(p);
  Object.assign(u,{x:p.x,y:p.y,angle:CinderDMath.atan2(toward.y-p.y,toward.x-p.x)});
 });
 this.operationLimit=ex.limit||EXERCISE.limit[g.key]||240;
 this.rebuildSpatial();
 this.resetCommandNet?.();
 this.log('EXERCISE',(ex.label||'Force on force')+' on the '+g.label.toLowerCase()+': '+attackers.length+' attacking, '+
  defenders.length+' defending the '+obj.name.toLowerCase()+'. Training rounds; a man hit is out.');
};

/* Training kit: nothing that bursts on the exercise — but training smoke, which is what a section
   crossing open ground under a gun uses, and what gets a man pinned in the open out from under it
   (Honours 2.8: with no smoke at all, a pinned man on the training area lay there until he was put
   out). One a man, two for whoever leads. And on the two grounds with rooms, a training stun
   grenade each: it is what goes into a room before the entry, it hurts nobody, and without it every
   entry was two men walking through a door at two who were waiting for them. */
if(issue)P.grenadeIssue=function(u     ){
 const load=issue.call(this,u);
 if(this.exercise){for(const k in load)load[k]=0;load.SMOKE=u.isCommander?2:1;
  load.FLASH=this.exercise.ground==='shoothouse'||this.exercise.ground==='fibua'?1:0;}
 return load;
};
/* No contact. */
if(melee)P.updateMelee=function(dt     ){if(this.exercise)return;return melee.call(this,dt);};
/* Nobody surrenders on an exercise, and there is nothing after it but the debrief. */
if(surrender)P.resolveSurrender=function(){if(this.exercise)return;return surrender.call(this);};
if(aftermath)P.aftermathApplies=function(){return this.exercise?false:aftermath.call(this);};
if(breakOff)P.checkBreakOff=function(){if(this.exercise)return;return breakOff.call(this);};
if(culminate)P.checkCulmination=function(){if(this.exercise)return;return culminate.call(this);};

/* Every round fired on the exercise is a marking round — except, very rarely, one. */
P.shoot=function(u     ,target     ){
 const ex=this.exercise;
 if(!ex)return shoot.call(this,u,target);
 const n=this.projectiles.length;
 shoot.call(this,u,target);
 const fired=this.projectiles.length-n;
 if(fired<=0)return;
 for(let i=n;i<this.projectiles.length;i++){
  const p=this.projectiles[i];
  /* A live round is known for what it is the moment it is fired — a full report and a crack downrange
     where every other round has been a pop — whether or not it finds anybody. */
  if(u.liveRound>0){u.liveRound--;p.live=true;ex.liveFired={by:u.id,at:this.time};
   p.liveAccident={kind:'live',unit:null,by:u.id,at:this.time,region:null};ex.accidents.push(p.liveAccident);}
  /* The marking round flies like a round and cracks like one — men still go to ground under it —
     but carries nothing: it goes through no wall and stops in the first man it finds, the way the
     laser of an engagement system does. */
  else{p.training=true;p.energy=EXERCISE.markingEnergy;}
 }
 (ex.stats[u.id]??=blank()).shots+=fired;
};

/* A man hit by a marking round is out. A live round is a round. */
P.applyProjectileHit=function(u     ,p     ){
 const ex=this.exercise;
 if(!ex||!p)return hit.call(this,u,p);
 if(p.live){
  hit.call(this,u,p);
  if(!ex.endex)ex.endex={kind:'live',victim:u.id,by:p.owner,at:this.time,region:p.hitRegion||null};
  if(p.liveAccident&&p.liveAccident.unit==null)Object.assign(p.liveAccident,{unit:u.id,at:this.time,region:p.hitRegion||null});
  else ex.accidents.push({kind:'live',unit:u.id,by:p.owner,at:this.time,region:p.hitRegion||null});
  this.log('STOP, STOP, STOP',(ex.names[p.owner]||'A candidate')+'’s rifle fired a live round. '+(ex.names[u.id]||'A man')+' is hit.');
  return;
 }
 /* Anything that is not a live round is a marking round on an exercise. */
 p.energy=Math.min(p.energy,1);
 if(!u.alive||u.exOut)return;
 const by=this.unitById(p.owner);
 const s=ex.stats[u.id]??=blank();
 s.out={by:p.owner,at:this.time,own:!!(by&&by.team===u.team),region:p.hitRegion||null};
 if(by){const b=ex.stats[by.id]??=blank();b.hits++;if(by.team===u.team)b.fratricide++;}
 if(by&&p.hitRegion==='brain'&&dist(by,u)<EXERCISE.eye.range&&this.random()<EXERCISE.eye.chance){
  ex.accidents.push({kind:'eye',unit:u.id,by:by.id,at:this.time});
  if(!ex.endex)ex.endex={kind:'eye',victim:u.id,by:by.id,at:this.time};
  this.log('STOP, STOP, STOP',(ex.names[u.id]||'A man')+' has taken a marking round in the eye from '+Math.round(dist(by,u)*10)/10+' m.');
 }
 this.trainingOut(u,by);
};
P.trainingOut=function(u     ,by     ){
 u.alive=false;u.exOut={at:this.time,by:by?by.id:null};
 u.path=[];u.goal=null;u.slot=null;u.seen=[];u.posture='sit';u.errand=null;
 u.intent='Out: hit, sitting it out with his hands on his head';
 const ex=this.exercise;
 this.log('EXERCISE',(ex.names[u.id]||'A candidate')+' is out'+(by?' — '+(ex.names[by.id]||'')+(by.team===u.team?', his own side':''):'')+'.');
};

/* Umpiring. */
P.resolveObjectives=function(dt     ){
 const ex=this.exercise;
 if(!ex)return resolve.call(this,dt);
 if(this.result)return;
 /* The safety staff stop it on the report, a second or two after, whatever the round did. */
 if(!ex.endex&&ex.liveFired&&this.time-ex.liveFired.at>1.5)ex.endex={kind:'live',victim:null,by:ex.liveFired.by,at:this.time,region:null};
 if(ex.endex)return this.finishExercise(null,'STOP, STOP, STOP — '+(ex.endex.kind==='live'?'a live round has been fired':'a man is hurt')+'. The exercise is stopped.');
 const att=ex.attacker,def=1-att;
 const up=(t     )=>this.units.filter((u     )=>u.team===t&&u.alive&&!u.editorRemoved&&!u.incapacitated);
 const A=up(att),D=up(def);
 if(!A.length)return this.finishExercise(D.length?def:null,D.length?'Every man of the attack is out.':'Both sides are out to a man.');
 if(!D.length)return this.finishExercise(att,'Every man of the defence is out: the position is cleared.');
 /* The attack has broken off: every section of it still standing is going back (a pair with one man
    left is a broken section, and so is a section that has lost most of itself). The umpire does not
    make the survivors sit at the start line until time runs out; he calls it (Honours 2.8). */
 const attacking=[...new Set(A.map((u     )=>u.squad))].map((k     )=>this.sectionAI?.[k]).filter(Boolean);
 if(attacking.length&&attacking.every(s=>s.task&&s.task.type==='WITHDRAW')){
  ex.brokeSince??=this.time;
  if(this.time-ex.brokeSince>=8)return this.finishExercise(def,'The attack has broken off: the '+this.sectors[0].name.toLowerCase()+' is still theirs.');
 }else ex.brokeSince=null;
 const obj=this.sectors[0],H=EXERCISE.hold;
 const on=A.some((u     )=>dist(u,obj)<H.r),guard=D.some((u     )=>dist(u,obj)<H.guard);
 if(on&&!guard){ex.holdSince??=this.time;if(this.time-ex.holdSince>=H.for)return this.finishExercise(att,'The '+obj.name.toLowerCase()+' is taken and held.');}
 else ex.holdSince=null;
 if(this.time>=this.operationLimit)return this.finishExercise(def,'Time: the '+obj.name.toLowerCase()+' is still theirs.');
};
P.finishExercise=function(winner     ,why     ){
 const ex=this.exercise;
 ex.winner=winner;ex.reason=why;ex.duration=this.time;
 this.result=winner==null?'ENDEX':winner===0?'VICTORY':'DEFEAT';
 this.endReason=why;
 this.log('ENDEX',why);
};

/* The attack seizes the objective; the defence holds its positions. */
(S.missionHooks??=[]).push(function(           team     ){
 const ex=this.exercise;
 if(!ex||this.aftermath||this.decided||this.result)return null;
 const obj=this.sectors[0];
 if(team===ex.attacker)return{type:'SEIZE',press:EXERCISE.press,objectives:[{id:obj.id,x:obj.x,y:obj.y,r:EXERCISE.hold.r,weight:1,owner:1-team,name:obj.name}]};
 return{type:'DEFEND',reserve:false,positions:this.sectors.map((p     )=>({id:p.id,x:p.x,y:p.y,owner:team,weight:p.weight||1,
  name:p.name,face:{x:this.bases[1-team],y:p.y}}))};
});

/* The brief. The attack is told where the enemy is — that is what makes it an attack on a position
   rather than an advance to contact — so the ground it reads (ground-sense.js) is the ground the
   objective can see before anybody has fired a shot. The depth position is not in the brief. */
const briefed=P.briefedEnemy;
P.briefedEnemy=function(team     ){
 const ex=this.exercise;
 if(!ex||team!==ex.attacker||!this.sectors[0])return briefed?briefed.call(this,team):[];
 return this.positionEyes?this.positionEyes(this.sectors[0]):[{x:this.sectors[0].x,y:this.sectors[0].y}];
};

/* What the umpires write down: who won and how, and every man's line. */
P.exerciseOutcome=function(){
 const ex=this.exercise;if(!ex)return null;
 const men=this.units.map((u     )=>{
  const s=ex.stats[u.id]||blank();
  const real=(u.wounds||[]).length;
  return{academyId:u.academyId,unit:u.id,team:u.team,name:ex.names[u.id],lead:!!u.isCommander,
   shots:s.shots,hits:s.hits,fratricide:s.fratricide,
   out:s.out?{at:Math.round(s.out.at),by:this.unitById(s.out.by)?.academyId??null,own:s.out.own}:null,
   survived:!s.out&&!real,
   hurt:real?{dead:!!u.dead,down:!!u.incapacitated,worst:Math.max(...u.wounds.map((w     )=>w.severity||0)),regions:u.wounds.map((w     )=>w.region)}:null};
 });
 return{winner:ex.winner,reason:ex.reason,duration:Math.round(ex.duration||this.time),attacker:ex.attacker,
  accidents:ex.accidents.map((a     )=>({...a,unit:this.unitById(a.unit)?.academyId??null,by:this.unitById(a.by)?.academyId??null})),men};
};
})(typeof globalThis!=='undefined'?globalThis:this);
