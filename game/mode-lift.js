/* GENERATED from src/mode-lift.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lift after lift 7.5 — the battle: Zarechye's air assault brigade against the treaty frames that came over the water.

   THE IDEA. In the first year of the war with the Foundry its treaty frames came over the Vir in the night and took the
   airfield on the west bank (the ground of Over the river: airfield.js), and the mall across the road from it. A few
   cells of them: S3s mostly, the old pattern with its brain in its skull, now and then an S5, carrying the men's rifles,
   machine guns and rockets they were built to use. Zarechye cannot leave the works a foothold on its bank of the river
   and sends its air assault brigade to take the airfield back, lift after lift, for as long as it takes. Ball sparks off
   a frame's chest; what stops one is a 7.62 in an S3's skull, a rocket, a gunship's cannon, or a round that finds a
   joint's motor. So the brigade's answer is numbers, and men are spent on it as rounds are. Nothing is scripted after
   the first aircraft takes off:

     THE CELLS        each holds one part of the airfield as a section of frames holds ground: the tower and the fuel farm
                      at the river end, the terminal and its posts on the apron's edge, the mall, the hangars at the
                      west end; with more of them, a reserve among the parked aircraft that goes for whatever lands near
                      it, and the blocks of flats on the road to the town. Every frame knows what any frame sees.
     THE LIFTS        the transports bring the brigade in two sections to an aircraft. The planners read the airfield
                      before each lift as the raid's commander read the mall (lift-plan.js): what the cells' doors,
                      windows and posts look onto and what they do not, landings in dead ground near what each section
                      is to take, the ways in from the river that the cells see least of. Empty, the transports go home
                      over the river, load the next battalion and come back: about five minutes.
     THE CALL         the brigade's commander sends the next lift while he reckons he needs it: the frames he believes
                      are still standing, at so many men to a frame (the year's lesson: nine in the first year), against
                      the men he has standing on the ground. He holds it while he has enough, and sends it the moment he
                      has not. He has as many lifts as the brigade has battalions.
     THE SECTIONS     each aircraft carries an assault section and a support section. The assault forms up in dead
                      ground by a way in and clears the building (the clearing drill: cqc.js) or goes for the post; the
                      support takes a fire position on the objective and puts its rockets and its marksmen's rounds into
                      the windows. A section whose objective is taken goes on to the next the brigade has not.
     THE ESCORTS      the gunships work over each lift's objectives before it lands, run in on what they can see and on
                      what the sections call them onto, and go home to rearm when they are empty.
     THE END          the airfield is the brigade's when the last frame is down: the works never breaks off. It is lost
                      when the brigade has nothing left to send and nobody standing, or at an hour.

   The tally (sim.lift.tally) says what it cost: lifts flown, men sent and lost, frames destroyed, aircraft down.

   S.liftModel.on is the switch; nothing outside a battle with S.settings.scenario 'lift' is touched. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const LF=S.liftModel||(S.liftModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('liftModel'))L.push('liftModel');}
const on=(sim     )=>LF.on===true&&sim&&sim.scenario==='lift'&&!!sim.lift;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}

Object.assign(LF,{
 /* an hour and a half: six lifts at the pace the aircraft can turn round, and the fighting after the last */
 limit:5400,
 /* An air assault section is ten men. Fighting frames, the brigade gives each section a second launcher and a marksman
    (a Dragunov's round in an S3's skull ends it); the support section carries two machine guns, two launchers and two
    marksmen to work the windows while the assault goes in. */
 roles:{
  assault:['RIFLE','MG','AT','RIFLE','AT','MEDIC','RIFLE','MARKSMAN','RIFLE','RIFLE'],
  support:['MG','MG','AT','MARKSMAN','AT','RIFLE','MEDIC','RIFLE','MARKSMAN','RIFLE']
 },
 /* A cell of the works is a section of frames (operations.js makes them six to eight). */
 cellRoles:['RIFLE','MG','RIFLE','AT','RIFLE','MARKSMAN','RIFLE'],
 /* The flights' callsigns, four aircraft to a flight. */
 flights:['BERKUT','SOKOL','ORLAN'],gunships:'ALLIGATOR',
 /* Where the aircraft come from and go back to: off the map to the east, over the far bank. */
 start:{x:3050,gunshipsX:2700,y0:420,y1:1120,gap:36},
 /* The pickup zone is four kilometres back over the river: there and back at the transports' cruise, the next battalion
    aboard, fuel (EST); the gunships' turn home takes longer, the rockets and the cannon's belts to load. (Six kilometres
    and five minutes at first: four lifts then took most of an hour to fly, and the tower alone cost the first of them.) */
 turnaround:200,rearm:420,
 /* the gunships go ahead of each lift by this much, to work over its objectives before the transports come in */
 prep:40,
 /* Where the gunships stand off: over the far bank, beyond the reach of the frames' machine guns at the river end. */
 orbit:{x:2480,y:760,r:200,h:50},
 /* The brigade's reckoning: men it needs to a frame, by the year it is (the men's answer gets better and the frames
    harder; the figures are the planners' rule of thumb, not a measure: the Foundry edition's cards make it ten to
    twelve to one in the first year on open ground); a section whose men are fewer than this is spent. */
 perFrame:{one:9,four:12,nine:16},
 /* An objective is taken once every part of it is cleared or stood on and nothing has been seen in it for this long. */
 quiet:25,
 /* the commander's look at the battle, every so often (s) */
 every:1,
 /* a room larger than this many half-metre cells (1,000 m²) is a hall, cleared by the drill's own look (coverage.js) */
 hallCells:4000,
 stats:{battles:0,lifts:0,results:{}}
});

/* The Foundry's cells, in the order a battle fields them: three, four, five or six of them. */
const CELLS=[
 {key:'tower',name:'the tower',label:'THE TOWER',kinds:['tower'],posts:['tower','fuel'],perPost:2},
 {key:'terminal',name:'the terminal',label:'THE TERMINAL',kinds:['terminal'],posts:['terminal','apron west'],perPost:1},
 {key:'mall',name:'the mall',label:'THE MALL',kinds:['mall'],posts:[],perPost:0},
 {key:'hangars',name:'the hangars',label:'THE HANGARS',kinds:['hangar'],posts:[],perPost:0},
 {key:'apron',name:'the apron',label:'THE APRON',kinds:[],posts:[],perPost:0,apron:true,reserve:true},
 {key:'flats',name:'the flats',label:'THE FLATS',kinds:['flats'],posts:[],perPost:0,near:{x:445,y:1006,r:200}}
];
LF.cells=CELLS;

const DEF={year:'one',cells:4,helis:8,escorts:4,lifts:6,timeOfDay:'day',weather:'CLEAR',seed:null};
S.liftDefaults=DEF;
S.liftSettings=function(spec     ){
 const s={...DEF,...(spec||{})};
 return{mode:'skirmish',scenario:'lift',compactLayout:'river',squads:2,mapSize:'small',timeOfDay:s.timeOfDay,weather:s.weather,
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'thaw',country:'off',landingPrep:{},
  factions:['federation','machines'],foundryYear:s.year,lift:s};
};

/* ---- the ground, read as objectives ---------------------------------------------------------------------------------- */

/* Each cell's ground as the brigade's planners know it: its buildings, its posts, and the parts of it a section is sent to
   take one at a time (a building cleared, a post stood on, the apron walked through). */
function objectiveOf(sim     ,C     ){
 const Pl=sim.riverPlace;
 let bs=sim.buildings.filter((b     )=>C.kinds.includes(b.kind));
 if(C.near)bs=bs.filter((b     )=>Math.hypot(b.x-C.near.x,b.y-C.near.y)<C.near.r&&Math.abs(b.y-C.near.y)<20);
 const posts=C.posts.map((k     )=>Pl.posts.find((p     )=>p.key===k)).filter(Boolean);
 const parts=[...bs.map((b     )=>({kind:'building',id:b.id,x:b.x,y:b.y,label:(b.label||'a building').replace(/^an? /,'the ')})),
  ...posts.map((p     )=>({kind:'post',x:p.x,y:p.y,key:p.key,label:'the post at the '+p.key}))];
 let box;
 if(C.apron){
  const A=S.riverPlace.apron,ac=Pl.aircraft;
  box={x0:ac.reduce((m     ,a     )=>Math.min(m,a.x-a.span/2),1e9)-10,x1:ac.reduce((m     ,a     )=>Math.max(m,a.x+a.span/2),-1e9)+10,y0:A.y0+20,y1:A.y0+150};
  parts.push({kind:'area',x:(box.x0+box.x1)/2,y:(box.y0+box.y1)/2,label:'the parked aircraft'});
 }else{
  box={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};
  for(const b of bs){box.x0=Math.min(box.x0,b.x-b.w/2);box.x1=Math.max(box.x1,b.x+b.w/2);box.y0=Math.min(box.y0,b.y-b.d/2);box.y1=Math.max(box.y1,b.y+b.d/2);}
  for(const p of posts){box.x0=Math.min(box.x0,p.x-4);box.x1=Math.max(box.x1,p.x+4);box.y0=Math.min(box.y0,p.y-4);box.y1=Math.max(box.y1,p.y+4);}
  box={x0:box.x0-25,x1:box.x1+25,y0:box.y0-25,y1:box.y1+25};
 }
 return{key:C.key,name:C.name,label:C.label,cell:C,buildings:bs.map((b     )=>b.id),posts,parts,box,
  at:{x:(box.x0+box.x1)/2,y:(box.y0+box.y1)/2},state:'HELD',intel:0,believed:0,downs:0,takenAt:null,quietSince:null,assaultedAt:null};
}
const inBox=(B     ,p     ,m     )=>p.x>B.x0-(m||0)&&p.x<B.x1+(m||0)&&p.y>B.y0-(m||0)&&p.y<B.y1+(m||0);
const outer=(B     ,o     )=>Math.abs(Math.abs(o.x-B.x)-B.w/2)<.6||Math.abs(Math.abs(o.y-B.y)-B.d/2)<.6;

/* Where a cell's frames stand: in its posts first (a frame to a ring, two where the cell keeps two), then a pace inside
   the doorways and windows of its buildings, spread round them, never two within eight metres. Which openings is the
   battle's seed; that they are openings is what a defence of a building is: it sees out only through them. */
function cellSpots(sim     ,o     ,n     ){
 const out       =[],near     =(p     ,m     )=>out.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<m);
 for(const p of o.posts)for(let k=0;k<o.cell.perPost&&out.length<n;k++){
  const a=k*Math.PI+.6,q=sim.standable({x:p.x+DM.cos(a)*.9,y:p.y+DM.sin(a)*.9});out.push({x:q.x,y:q.y,post:p.key});
 }
 if(o.cell.apron){
  /* beside the fuselages and under the high wings: cover from the apron's open ground in every direction */
  const cands=[];
  for(const a of sim.riverPlace.aircraft)for(const s of [-1,1]){
   cands.push({x:a.x+s*(a.fw/2+1.6),y:a.y+a.len*.18});
   if(a.wingZ>2)cands.push({x:a.x+s*a.span*.3,y:a.y-a.len*.08+2.5});
  }
  cands.sort((p,q)=>hash(sim.seed,p.x|0,p.y|0,3)-hash(sim.seed,q.x|0,q.y|0,3));
  for(const c of cands){if(out.length>=n)break;const q=sim.standable(c);if(q&&!near(q,8))out.push({x:q.x,y:q.y,area:true});}
 }
 const cands=[];
 for(const id of o.buildings){
  const b=sim.buildings[id];
  const ways=(b.doors||[]).filter((d     )=>d.exterior).concat((b.windows||[]).filter((w     )=>outer(b,w)));
  for(const d of ways){
   const n2=d.axis==='h'?{x:0,y:Math.sign(b.y-d.y)||1}:{x:Math.sign(b.x-d.x)||1,y:0};
   const p={x:d.x+n2.x*1.3,y:d.y+n2.y*1.3};
   if(Math.abs(p.x-b.x)>b.w/2-.4||Math.abs(p.y-b.y)>b.d/2-.4)continue;
   cands.push({p,k:hash(sim.seed,id,d.x|0,d.y|0,5),b:id,door:!d.sill});
  }
 }
 /* round the buildings in turn, so that a cell of three hangars is in all three */
 cands.sort((a,c)=>a.k-c.k);
 const byB=new Map();for(const c of cands){if(!byB.has(c.b))byB.set(c.b,[]);byB.get(c.b).push(c);}
 const queues=[...byB.values()];
 for(let guard=0;out.length<n&&queues.some(q=>q.length)&&guard<400;guard++){
  for(const Q of queues){
   if(out.length>=n)break;
   while(Q.length){const c=Q.shift(),q=sim.standable(c.p);if(q&&Math.hypot(q.x-c.p.x,q.y-c.p.y)<1.2&&!near(q,8)){out.push({x:q.x,y:q.y,b:c.b});break;}}
  }
 }
 /* a cell short of places (a small building): the rest inside it, by the middle */
 for(let k=0;out.length<n&&k<40;k++){
  const id=o.buildings[k%Math.max(1,o.buildings.length)],b=id!=null?sim.buildings[id]:null;
  const p=b?{x:b.x+(hash(sim.seed,k,7)-.5)*b.w*.6,y:b.y+(hash(sim.seed,k,9)-.5)*b.d*.6}:{x:o.at.x+(hash(sim.seed,k,7)-.5)*40,y:o.at.y+(hash(sim.seed,k,9)-.5)*20};
  const q=sim.standable(p);if(q&&!near(q,4))out.push({x:q.x,y:q.y,b:id});
 }
 return out.slice(0,n);
}

/* ---- setting it up --------------------------------------------------------------------------------------------------- */

const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 if(LF.on!==true||!S.settings||S.settings.scenario!=='lift'||!this.riverPlace)return;
 this.scenario='lift';
 const st={...DEF,...(S.settings.lift||{})};
 st.cells=clamp(st.cells|0,3,CELLS.length);st.helis=clamp(st.helis|0,2,10);st.escorts=clamp(st.escorts|0,0,4);st.lifts=clamp(st.lifts|0,1,8);
 const year=String(st.year||'one');
 LF.stats.battles++;
 const M     =this.lift={st,year,perFrame:LF.perFrame[year]||LF.perFrame.one,phase:'INBOUND',events:[],tally:null,
  objectives:[],cells:[],frames:[],raid:[],helis:[],escorts:[],lifts:[],sec:{},tasks:{},brief:{},
  confirmed:new Set(),seenDown:[],unaccounted:0,commander:null,nextThink:0,liftsCalled:0,reckon:null,landedAt:null};
 this.units=[];this.squads=[];this.vehicles=[];this.transports=[];this.tank=null;this.rotors=[];
 this.operationLimit=LF.limit;this.pathBudget=Math.max(this.pathBudget||0,20000);
 /* The airfield's halls (the terminal, the hangars, the tower's block, the mall's hypermarket) are cleared by the drill's
    own look, not cell by cell (coverage.js): built for a house's rooms, the coverage model took 1.26 s a step for one
    section clearing the terminal, and every battle slowed to a crawl once the halls were under assault. */
 this.coverHallCells=LF.hallCells;

 /* ---- the cells, where the works put them ---- */
 M.objectives=CELLS.slice(0,st.cells).map(C=>objectiveOf(this,C));
 M.objectives.forEach((o     ,ci     )=>{
  const key='CELL '+(ci+1),spots=cellSpots(this,o,LF.cellRoles.length);
  this.squads.push({key,team:1,type:'ASSAULT',initial:spots.length,index:ci,aggression:1,flankSign:1,campaignName:o.name});
  spots.forEach((p,j)=>{
   const u=this.newInfantry(1,LF.cellRoles[j%LF.cellRoles.length],key,p);
   u.liftCell=o.key;u.angle=DM.atan2(o.at.y-p.y,o.at.x-p.x)+Math.PI;
   M.frames.push(u.id);
  });
  o.spots=spots;o.cellKey=key;
  /* what the brigade's reconnaissance reported there: a cell, which is six to eight frames */
  o.intel=7;o.believed=7;
  M.cells.push({key,obj:o.key});
 });

 /* ---- the aircraft ---- */
 const S0=LF.start,nT=st.helis,nG=st.escorts;
 for(let i=0;i<nT;i++){
  const y=S0.y0+(S0.y1-S0.y0)*(nT>1?i/(nT-1):.5);
  const h=this.rotorMake('mi8',0,{x:S0.x+(i%2)*S0.gap,y,angle:Math.PI,h:22,speed:52,state:'WAITING',
   callsign:LF.flights[Math.floor(i/4)%LF.flights.length]+' '+(i%4+1),skill:.72+hash(this.seed,i,7)*.2});
  h.lane=y;h.lift={state:'READY',readyAt:0,n:0,flown:0};
  M.helis.push(h.id);
 }
 for(let i=0;i<nG;i++){
  const g=this.rotorMake('ka52',0,{x:S0.gunshipsX+i*60,y:560+i*140,angle:Math.PI,h:35,speed:55,state:'WAITING',callsign:LF.gunships+' '+(i+1),skill:.8});
  g.lift={state:'READY',readyAt:0,sorties:0};
  M.escorts.push(g.id);
 }

 /* ---- the first lift: planned before take-off, its men aboard ---- */
 const L=this.liftNew(M.helis.map((id     )=>this.rotorById(id)));
 this.liftLoad(L);

 /* ---- the fires the frames' crossing left: two aircraft on the apron alight ---- */
 const ac=this.riverPlace.aircraft.slice().sort((a     ,c     )=>hash(this.seed,a.id,3)-hash(this.seed,c.id,3));
 if(this.riverIgnite)for(const a of ac.slice(0,2))this.riverIgnite(a.x+(hash(this.seed,a.id,5)-.5)*8,a.y-a.len*.08,{aircraft:a,why:'the night\'s fighting'});

 /* every man by his place in the list (newInfantry numbers them so; kept as the raid keeps it) */
 this.units.forEach((u     ,i     )=>{u.id=i;});
 M.frames=this.units.filter((u     )=>u.team===1).map((u     )=>u.id);
 M.raid=this.units.filter((u     )=>u.team===0).map((u     )=>u.id);
 for(const id of M.helis){const h=this.rotorById(id);h.men=[];h.seats.fill(null);}
 for(const u of this.units)if(u.team===0&&u.aboardHost){const h=u.aboardHost,i=h.seats.indexOf(null);h.seats[i]=u.id;h.men.push(u.id);u.rotorSeat=i;}
 if(this.resetCommandNet)this.resetCommandNet();
 M.commander=(this.units.find((u     )=>u.team===0&&u.squad===L.sections[0])||{}).id??null;
 if(CinderSim.menMoved)CinderSim.menMoved();
 this.liftLaunch(L);
 this.liftEvent('start','Lift after lift: '+nT+' Mi-8s with '+L.men+' men and '+nG+' Ka-52s, inbound low over the Vir. '+M.objectives.length+' cells of frames hold the airfield; the brigade has '+st.lifts+' lifts.');
};

/* A lift: the transports that will fly it, the plan the planners read for it (lift-plan.js), its sections. */
P.liftNew=function(helis     ){
 const M=this.lift,n=M.lifts.length+1;
 const L={n,calledAt:this.time,launchAt:null,landedAt:null,aircraft:helis.map((h     )=>h.id),sections:[],men:0,plan:null,why:null,assign:{}};
 M.lifts.push(L);M.liftsCalled=n;LF.stats.lifts++;
 L.plan=this.liftRead?this.liftRead(L):null;
 return L;
};
/* Its men, two sections to an aircraft, aboard at the pickup zone: the assault first, then the support. */
P.liftLoad=function(L     ){
 const M=this.lift,plan=L.plan;
 for(const [k,id] of L.aircraft.entries()){
  const h=this.rotorById(id);
  h.men=[];h.seats.fill(null);
  const A=plan&&plan.aircraft[k];
  for(const job of ['assault','support']){
   const key='L'+L.n+'-'+(L.sections.length+1);
   L.sections.push(key);
   const obj=A?A.obj:(M.objectives.find((o     )=>o.state!=='TAKEN')||M.objectives[0]).key;
   this.squads.push({key,team:0,type:job==='support'?'SUPPORT':'ASSAULT',initial:LF.roles[job].length,index:this.squads.filter((q     )=>q.team===0).length,
    aggression:1,flankSign:k%2?-1:1,campaignName:'lift '+L.n+', '+(job==='support'?'support':'assault')});
   for(const role of LF.roles[job]){
    const u=this.newInfantry(0,role,key,{x:clamp(h.x,2,this.map.w-2),y:clamp(h.y,2,this.map.h-2)});
    u.role=role;u.liftJob=job;u.liftN=L.n;
    this.rotorBoard(h,u);M.raid.push(u.id);L.men++;
    /* smoke for the crossings: one a man, two for the leader (the game's issue gives it to medics and marksmen only) */
    if(this.time>0&&u.grenadeLoad){u.grenadeLoad.SMOKE=Math.max(u.grenadeLoad.SMOKE||0,1);u.smokeCharges=u.grenadeLoad.SMOKE;}
   }
   const first=this.units.find((u     )=>u.squad===key);
   if(first){first.isCommander=true;first.radio=true;first.radioBattery=1;if(this.time>0&&first.grenadeLoad){first.grenadeLoad.SMOKE=2;first.smokeCharges=2;}}
   M.sec[key]={key,lift:L.n,heli:id,job,obj,part:A?A.part[job]:0,stage:A&&job==='assault'?A.stage:null,door:A?A.door:null,doorKey:A?A.doorKey:null,
    phase:'AIR',since:null,formedAt:null,task:null,sbf:null,moves:0};
  }
 }
 if(this.time>0){
  if(this.refreshCommandStructure)this.refreshCommandStructure();
  if(CinderSim.menMoved)CinderSim.menMoved();
  /* the year's 12.7 mm rifles for the new sections, by the rule the first lift's drew theirs (machines-men.js) */
  if(this.menIssueM107)this.menIssueM107(L.sections);
 }
};
/* Off they go: each transport along the way the plan chose, timed to put down in turn a few seconds apart; the gunships
   ahead of them by LF.prep, briefed on the doors, windows and posts of the lift's objectives. */
P.liftLaunch=function(L     ){
 const M=this.lift,plan=L.plan,hs=L.aircraft.map((id     )=>this.rotorById(id)),T=hs[0].type,taken       =[];
 hs.forEach((h     ,i     )=>{
  const A=plan&&plan.aircraft[i];
  const want=A?A.lz:{x:1300,y:1000};
  const lz     =this.rotorSpot(want,T,30,taken)||want;taken.push(lz);h.lzPlan=lz;
  const route=A&&A.route?A.route.route.map((p     )=>({...p})):[{x:2400,y:h.lane},{x:lz.x+420,y:lz.y,v:40},{x:lz.x+190,y:lz.y,v:28}];
  h.x=LF.start.x+(i%2)*LF.start.gap;h.y=h.lane;h.angle=Math.PI;h.h=22;h.speed=52;h.vz=0;h.evade=null;
  /* the door gun's belts filled again at the pickup zone */
  h.guns.forEach((G     ,k     )=>{G.ammo=h.type.guns[k].ammo;G.until=0;G.next=0;G.target=null;});
  this.rotorFly(h,route,'land',{lz,task:'insert',unload:true});
  h.state='WAITING';h.lift.state='INBOUND';h.lift.n=L.n;h.lift.out=A&&A.route?{dx:A.route.dx,dy:A.route.dy}:null;
  /* its length, for the crew's clock (cabin.ts: a minute out, thirty seconds) */
  let len=Math.hypot(route[0].x-h.x,route[0].y-h.y),p=route[0];for(const q of route.slice(1).concat([lz])){len+=Math.hypot(q.x-p.x,q.y-p.y);p=q;}
  h.routeLen=len;
 });
 /* timed on copies of the aircraft, flown as they will be (rotors.ts rotorFlightTime) */
 const flown=hs.map((h     )=>this.rotorFlightTime?this.rotorFlightTime(h):60);
 const trail=(S.liftModel.plan&&S.liftModel.plan.trail)||5,slowest=Math.max(...flown);
 const base=this.time+(this.liftEscortsUp()?LF.prep:0);
 hs.forEach((h     ,i     )=>{h.launchAt=base+(slowest-flown[i])+i*trail;});
 L.launchAt=base;L.due=base+slowest+(hs.length-1)*trail;
 this.liftEscortsBrief(L);
};
/* The gunships for a lift: those home and rearmed go out ahead of it; any on station take its briefed targets. True when
   any are flying it. */
P.liftEscortsUp=function(){
 const M=this.lift;
 return M.escorts.some((id     )=>{const g=this.rotorById(id);return g&&g.state!=='DOWN'&&g.state!=='FALLING'&&(g.lift.state==='READY'&&this.time>=g.lift.readyAt||g.state==='ORBIT'||g.state==='ATTACK');});
};
P.liftEscortsBrief=function(L     ){
 const M=this.lift,O=LF.orbit,plan=L.plan;
 const marks=plan?plan.brief:[],nG=Math.max(1,M.escorts.length);
 M.escorts.forEach((id     ,i     )=>{
  const g=this.rotorById(id);if(!g||g.state==='DOWN'||g.state==='FALLING')return;
  /* the marks shared out among them, every gunship all of them when there are fewer marks than gunships */
  g.plan=(marks.length<=nG?marks:marks.filter((m     ,k     )=>k%nG===i)).map((m     )=>({...m,passes:1,struck:0}));
  if(g.lift.state==='READY'&&this.time>=g.lift.readyAt){
   /* out from the far bank again, full: the cannon's belts, the rockets, the flares */
   const T=g.type;
   g.guns.forEach((G     ,k     )=>{G.ammo=T.guns[k].ammo;G.until=0;G.next=0;G.target=null;G.salvoLeft=0;});
   g.x=LF.start.gunshipsX+i*60;g.y=560+i*140;g.angle=Math.PI;g.h=35;g.speed=55;g.attack=null;
   g.lift.state='OUT';g.lift.sorties++;
   this.rotorFly(g,[{x:2350,y:g.y,h:30},{x:2000,y:g.y-40,h:35}],'orbit',{orbit:{x:O.x,y:O.y+(i%2?140:-140),r:O.r,h:O.h,dir:i%2?-1:1,speed:40}});
   g.state='ENROUTE';
  }
 });
};

/* ---- the aircraft's hooks ------------------------------------------------------------------------------------------- */

P.liftEvent=function(kind     ,text     ){
 const M=this.lift;if(!M)return;
 M.events.unshift({t:Math.round(this.time),kind,text});M.events.length=Math.min(M.events.length,60);
 this.log('LIFT AFTER LIFT',text);
};
const baseLanded=P.rotorLanded;
P.rotorLanded=function(h     ){
 if(!on(this))return baseLanded?baseLanded.apply(this,arguments):undefined;
 const M=this.lift;
 /* put down by its damage wherever it could be: its men get out there, and it will not fly another lift (left counted as
    on its way, the next battalion would have waited for it for ever) */
 if(h.task==='forced'&&h.lift&&h.lift.state!=='LOST'){h.lift.state='GROUNDED';this.liftEvent('air',h.callsign+' is down where it could put down: it will not fly another lift today.');return;}
 if(h.task==='insert'){
  const L=M.lifts[(h.lift&&h.lift.n||1)-1];
  if(L&&L.landedAt==null){L.landedAt=this.time;this.liftEvent('landed','Lift '+L.n+': '+h.callsign+', wheels down.');}
  if(M.landedAt==null){M.landedAt=this.time;M.phase='ON THE GROUND';}
 }
};
const baseEmpty=P.rotorEmpty;
P.rotorEmpty=function(h     ){
 if(!on(this))return baseEmpty?baseEmpty.apply(this,arguments):undefined;
 if(h.task!=='insert')return;
 /* home over the river the way it came in (the plan chose that way for what the cells see of it), for the next battalion */
 const lz=h.lzPlan||h,o=h.lift&&h.lift.out,away=o?[{x:lz.x+o.dx*200,y:lz.y+o.dy*200},{x:lz.x+o.dx*450,y:lz.y+o.dy*450}]:[{x:h.x+DM.cos(h.angle)*80,y:h.y+DM.sin(h.angle)*80}];
 this.rotorLift(h,[...away,{x:2350,y:h.lane},{x:3300,y:h.lane}],'out',{task:'home'});
 h.lift.state='HOME';
};
const baseOut=P.rotorOut;
P.rotorOut=function(h     ){
 if(!on(this))return baseOut?baseOut.apply(this,arguments):undefined;
 if(!h.lift)return;
 /* over the far bank: back at the pickup zone after its turn, unless something it needs was shot away on the way */
 const hurt=h.damaged||Object.values(h.parts).some((p     )=>p&&p.lost)||h.fire>0||h.crew.some((c     )=>c.out);
 if(h.type.role==='gunship'){h.lift.state=hurt?'GROUNDED':'READY';h.lift.readyAt=this.time+LF.rearm;}
 else{h.lift.state=hurt?'GROUNDED':'READY';h.lift.readyAt=this.time+LF.turnaround;h.lift.flown++;
  if(hurt)this.liftEvent('air',h.callsign+' is home with damage: it will not fly another lift today.');}
};
const baseCrashed=P.rotorCrashed;
P.rotorCrashed=function(h     ){
 if(!on(this))return baseCrashed?baseCrashed.apply(this,arguments):undefined;
 this.liftEvent('down',h.callsign+' is down'+(h.task==='insert'&&h.lift&&h.lift.state==='INBOUND'?' with its men aboard':'')+(h.fire>0?', burning':'')+'.');
 if(h.lift)h.lift.state='LOST';
 if(h.fire>0&&this.rotorWreckFire)this.rotorWreckFire(h);
};
const baseManOut=P.rotorManOut;
P.rotorManOut=function(h     ,u     ){if(!on(this))return baseManOut?baseManOut.apply(this,arguments):undefined;u.liftOut=this.time;};

/* Where the brigade's wounded are carried: the nearest landing in dead ground (the aid post is where the next lift's
   aircraft come in, and the planners chose those places for what the cells cannot see of them). */
const baseCollect=P.collectionPoint;
if(baseCollect)P.collectionPoint=function(team     ,near     ){
 if(on(this)&&team===0){const p=this.liftCasualtyPoint(near);if(p)return p;}
 return baseCollect.apply(this,arguments);
};
P.liftCasualtyPoint=function(near     ){
 const M=this.lift,pts=[];
 for(const L of M.lifts)for(const A of (L.plan&&L.plan.aircraft)||[])if(A&&A.lz)pts.push(A.lz);
 if(!pts.length)return null;
 const c=near||pts[0];
 const p=pts.slice().sort((a,b)=>dist(a,c)-dist(b,c))[0];
 return this.standable({x:p.x,y:p.y});
};
const baseRally=P.rallyFor;
P.rallyFor=function(team     ,from     ){
 if(!on(this))return baseRally?baseRally.apply(this,arguments):null;
 if(team===0)return this.liftCasualtyPoint(from);
 const o=this.lift.objectives.find((o     )=>o.state!=='TAKEN');return o?this.standable(o.at):null;
};

/* The brigade's ground commander keeps the company while he stands; after him the net's own rule. */
const baseRefresh=P.refreshCommandStructure;
if(baseRefresh)P.refreshCommandStructure=function(){
 const r=baseRefresh.apply(this,arguments);
 if(on(this)&&this.commandNet&&this.lift.commander!=null){
  const c=this.units[this.lift.commander],co=this.commandNet.company&&this.commandNet.company[0];
  if(co&&c&&c.alive&&!c.incapacitated&&!c.aboardHost&&co.commander!==c.id){co.commander=c.id;c.commandRole='Company commander';c.rank='CPT';c.radio=true;}
 }
 return r;
};

/* The game issues smoke on the battle's first step to medics and marksmen; the first lift's men carry their own. */
const baseIssue=P.issueGrenades;
if(baseIssue)P.issueGrenades=function(){
 const r=baseIssue.apply(this,arguments);
 if(on(this))for(const u of this.units){
  if(u.team!==0||!u.grenadeLoad)continue;
  u.grenadeLoad.SMOKE=Math.max(u.grenadeLoad.SMOKE||0,u.isCommander?2:1);u.smokeCharges=u.grenadeLoad.SMOKE;
 }
 return r;
};

/* ---- the step ------------------------------------------------------------------------------------------------------- */

const baseStep=P.step;
P.step=function(dt     ){
 if(!on(this))return baseStep.call(this,dt);
 if(this.result)return;
 const M=this.lift;
 /* each aircraft leaves when its turn comes */
 for(const h of this.rotors)if(h.state==='WAITING'&&h.launchAt!=null&&this.time>=h.launchAt)h.state='ENROUTE';
 baseStep.call(this,dt);
 if(this.result)return;
 if(this.time>=M.nextThink){M.nextThink=this.time+LF.every;
  this.liftKnow();this.liftObjectives();this.liftCommander();this.liftEscorts();
  if(this.liftBrief){this.liftBrief();this.liftScreen();this.liftCalls();}
 }
};

/* ---- what the brigade knows ------------------------------------------------------------------------------------------ */

/* A frame counted down: one a man of the brigade saw go down, or has seen lying since (a line to the wreck within forty
   metres), or one a gunship's crew had in sight when it went. Not a claim: a man who did not see it does not count it. */
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=u&&u.dead;
 const r=baseIncap.apply(this,arguments);
 if(on(this)&&u&&u.mech&&u.dead&&!was){
  const M=this.lift;
  M.seenDown.push({id:u.id,x:u.x,y:u.y,t:this.time});
  const saw=this.units.some((v     )=>v.team===0&&v.alive&&!v.aboardHost&&(v.seen||[]).includes(u.id))||
   this.rotors.some((h     )=>h.team===0&&this.rotorLive(h)&&Math.hypot(h.x-u.x,h.y-u.y)<1600&&this.rotorSees(h,{...u,alive:true}));
  if(saw)this.liftConfirm(u,'seen to go down');
 }
 return r;
};
P.liftConfirm=function(u     ,how     ){
 const M=this.lift;if(M.confirmed.has(u.id))return;
 M.confirmed.add(u.id);
 const o=M.objectives.find((o     )=>inBox(o.box,u,20))||M.objectives.slice().sort((a     ,b     )=>dist(a.at,u)-dist(b.at,u))[0];
 if(o){o.downs++;o.believed=Math.max(0,o.believed-1);}
 else if(M.unaccounted>0)M.unaccounted--;
 this.liftEvent('frame','A frame of '+(o?o.name:'the works')+' is down ('+how+'): '+M.objectives.reduce((s     ,q     )=>s+q.believed,0)+' believed standing.');
};
P.liftKnow=function(){
 const M=this.lift;
 /* wrecks seen since */
 if(this.time>=(M.wreckLook||0)){M.wreckLook=this.time+3;
  for(const id of M.frames){
   const f=this.units[id];if(!f||!f.dead||M.confirmed.has(id))continue;
   const z=(this.heightAt?this.heightAt(f.x,f.y):0)+.4;
   const v=this.units.find((v     )=>v.team===0&&v.alive&&!v.aboardHost&&Math.hypot(v.x-f.x,v.y-f.y)<40&&
    this.rotorLine({x:v.x,y:v.y,z:(this.heightAt?this.heightAt(v.x,v.y):0)+1.5},{x:f.x,y:f.y,z}));
   if(v)this.liftConfirm(f,'its wreck seen');
  }
 }
};

/* ---- the objectives -------------------------------------------------------------------------------------------------- */

/* A part done: a building every room of which the brigade has cleared; a post a man of ours stands at with nothing seen
   at it; the apron walked through. An objective is taken when every part is done and nothing has been seen in it for
   LF.quiet seconds. A taken objective's frames that nobody saw go down are unaccounted for: somewhere on the airfield. */
P.liftPartDone=function(o     ,p     ){
 const pic=this.liftPicture(),fresh=(r     )=>this.time-r.time<LF.quiet;
 if(p.kind==='building'){
  const b=this.buildings[p.id];if(!b)return true;
  return (b.rooms||[]).every((r     )=>this.roomCleared(0,b,r));
 }
 const R=p.kind==='post'?12:60;
 const here=this.units.some((u     )=>u.team===0&&u.alive&&!u.incapacitated&&!u.aboardHost&&Math.hypot(u.x-p.x,u.y-p.y)<R);
 return here&&!pic.some((r     )=>fresh(r)&&Math.hypot(r.x-p.x,r.y-p.y)<R+20);
};
P.liftPicture=function(){
 const M=this.lift;
 if(M.picAt!==this.time){M.picAt=this.time;M.pic=(this.picture?this.picture(0):[]).filter((r     )=>r.kind!=='vehicle');}
 return M.pic;
};
/* On it: inside one of its buildings, at one of its posts, among the parked aircraft; not walking past it along the road
   (counted by the objective's box, men on their way to the terminal "were on the mall" as they went by it). */
P.liftOnIt=function(o     ,u     ){
 if(o.cell.apron)return inBox(o.box,u,0);
 for(const id of o.buildings){const b=this.buildings[id];if(Math.abs(u.x-b.x)<b.w/2&&Math.abs(u.y-b.y)<b.d/2)return true;}
 for(const p of o.posts)if(Math.hypot(u.x-p.x,u.y-p.y)<15)return true;
 return false;
};
P.liftObjectives=function(){
 const M=this.lift,pic=this.liftPicture();
 for(const o of M.objectives){
  if(o.state==='TAKEN')continue;
  const ours=this.units.some((u     )=>u.team===0&&u.alive&&!u.aboardHost&&this.liftOnIt(o,u));
  if(ours&&o.assaultedAt==null){o.assaultedAt=this.time;o.state='ASSAULT';this.liftEvent('assault','The brigade is on '+o.name+'.');}
  const all=o.parts.every((p     )=>this.liftPartDone(o,p));
  const seen=pic.some((r     )=>this.time-r.time<LF.quiet&&inBox(o.box,r,10));
  if(all&&ours&&!seen){
   if(o.quietSince==null)o.quietSince=this.time;
   if(this.time-o.quietSince>=LF.quiet){
    o.state='TAKEN';o.takenAt=this.time;
    if(o.believed>0){M.unaccounted=(M.unaccounted||0)+o.believed;}
    this.liftEvent('taken',o.label+' is taken'+(o.believed>0?': '+o.believed+' of its frames unaccounted for':'')+'.');
    o.believed=0;
   }
  }else o.quietSince=null;
 }
};

/* ---- the commander and the next lift ------------------------------------------------------------------------------- */

/* What he reckons: the frames he believes standing (each objective's report less those seen down, and those unaccounted
   for), at the year's men to a frame, against the men he has standing on the ground or on their way in. */
P.liftReckon=function(){
 const M=this.lift;
 const believed=M.objectives.reduce((s     ,o     )=>s+o.believed,0)+(M.unaccounted||0);
 let standing=0,inbound=0;
 for(const id of M.raid){const u=this.units[id];if(!u||u.dead||u.pw)continue;
  if(u.aboardHost){if(u.aboardHost.lift&&u.aboardHost.lift.state==='INBOUND')inbound++;continue;}
  if(u.alive&&!u.incapacitated)standing++;}
 const need=Math.ceil(believed*M.perFrame);
 return M.reckon={believed,standing,inbound,need,short:need-standing-inbound};
};
P.liftCommander=function(){
 const M=this.lift,R=this.liftReckon();
 if(M.lifts.length>=M.st.lifts)return;
 if(R.believed<=0)return;
 const fleet=M.helis.map((id     )=>this.rotorById(id)).filter(Boolean);
 const ready=fleet.filter((h     )=>h.lift.state==='READY'&&this.time>=h.lift.readyAt);
 const away=fleet.filter((h     )=>h.lift.state==='HOME'||h.lift.state==='INBOUND'||h.lift.state==='READY'&&this.time<h.lift.readyAt);
 if(!ready.length)return;
 /* A battalion goes in together: the next lift waits for every aircraft that will fly it to be back and loaded. Sent as
    they came back, the second and third lifts went in at four aircraft and three, a few minutes apart, and the brigade
    had spent two of its lifts on half a battalion. Only a commander whose men on the ground are a quarter of what he
    reckons he needs sends what he has. */
 const desperate=R.standing<R.need*.25&&ready.length>=Math.min(2,fleet.length);
 if(away.length&&!desperate)return;
 /* Men standing are not men to spare: an objective with frames believed in it and fewer than half the men it needs on it
    is a front for the next lift, wherever the rest of the brigade is. Counted only in the sum, the men tied up at the tower
    and the terminal held the third lift at the pickup zone for ten minutes while the mall and the hangars, fourteen frames
    between them, had nobody on them at all. */
 const menOn=S.liftPlanTools&&S.liftPlanTools.menOn;
 const bare=menOn?M.objectives.filter((o     )=>o.state!=='TAKEN'&&o.believed>0&&menOn(this,o)<o.believed*M.perFrame*.5):[];
 if(R.short<=0&&!bare.length){
  if(!M.holding||M.holding.n!==M.lifts.length+1){M.holding={n:M.lifts.length+1,at:this.time};
   this.liftEvent('hold','Lift '+(M.lifts.length+1)+' is ready at the pickup zone and held: '+R.standing+' men standing against '+R.believed+' frames believed, '+M.perFrame+' to a frame is '+R.need+'.');}
  return;
 }
 const L=this.liftNew(ready);
 L.why=(R.short>0?R.standing+' men standing'+(R.inbound?' and '+R.inbound+' on the way':'')+' against '+R.believed+' frames believed: '+M.perFrame+' to a frame is '+R.need:
  bare.map((o     )=>o.name).join(' and ')+' with frames in '+(bare.length>1?'them':'it')+' and too few men on '+(bare.length>1?'them':'it'))+
  (away.length?'; sent as the aircraft come back, '+away.length+' still away':'');
 this.liftLoad(L);this.liftLaunch(L);
 this.liftEvent('lift','Lift '+L.n+' is called: '+L.why+'. '+ready.length+' aircraft, '+L.men+' men'+(L.plan&&L.plan.targets?', for '+L.plan.targets:'')+'.');
};

/* The gunships: home to rearm when they are empty or hurt, and out again when they are full. */
P.liftEscorts=function(){
 const M=this.lift,O=LF.orbit;
 for(const id of M.escorts){
  const g=this.rotorById(id);if(!g||g.state==='DOWN'||g.state==='FALLING')continue;
  if(g.state==='GONE'||g.state==='WAITING'){
   if(g.lift.state==='READY'&&this.time>=g.lift.readyAt&&M.lifts.length&&!this.result)this.liftEscortsBrief(M.lifts[M.lifts.length-1]);
   continue;
  }
  const empty=g.guns.every((G     )=>G.ammo<=0),hurt=g.damaged||Object.values(g.parts).some((p     )=>p&&p.lost);
  if((empty||hurt)&&g.then!=='out'){
   g.attack=null;
   this.rotorFly(g,[{x:2350,y:g.y},{x:3300,y:g.y}],'out',{task:'home'});
   g.lift.state='HOME';
   this.liftEvent('escort',g.callsign+(hurt?' is hit and going home.':' is out of rockets and shells: going home to rearm.'));
  }
 }
};

/* ---- the end ------------------------------------------------------------------------------------------------------- */

/* A frame still in the fight: on its feet or crawling, with a gun arm (a hound's turret) that works. */
P.liftFighting=function(u     ){
 if(!u||!u.alive||u.dead||u.incapacitated||u.editorRemoved)return false;
 return this.mechArms?this.mechArms(u)>0:true;
};
for(const k of ['checkBreakOff','checkCulmination']){const b0=P[k];if(b0)P[k]=function(...a       ){if(on(this))return;return b0.apply(this,a);};}
{const b0=P.aftermathApplies;if(b0)P.aftermathApplies=function(){return on(this)?false:b0.call(this);};}
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!on(this))return baseResolve.call(this,dt);
 if(this.result)return;
 const M=this.lift;
 if(this.time<(M.resolveAt||0))return;M.resolveAt=this.time+.5;
 const frames=M.frames.map((i     )=>this.units[i]).filter(Boolean),up=frames.filter((u     )=>this.liftFighting(u));
 const raid=M.raid.map((i     )=>this.units[i]).filter(Boolean);
 const ground=raid.filter((u     )=>u.alive&&!u.incapacitated&&!u.pw&&!u.aboardHost);
 const inbound=raid.some((u     )=>!u.dead&&u.aboardHost&&u.aboardHost.lift&&u.aboardHost.lift.state==='INBOUND');
 const fleet=M.helis.map((id     )=>this.rotorById(id)).filter(Boolean);
 const canFly=fleet.some((h     )=>h.lift.state!=='LOST'&&h.lift.state!=='GROUNDED');
 let res=null,why=null;
 if(!up.length){res='VICTORY';why='The airfield is the brigade\'s: the last frame is down';}
 else if(!ground.length&&!inbound&&M.landedAt!=null&&(M.lifts.length>=M.st.lifts||!canFly)){res='DEFEAT';why=canFly?'Every lift is spent and nobody of the brigade is standing':'No aircraft left to fly another lift, and nobody standing';}
 else if(this.time>=this.operationLimit){res='DEFEAT';why='An hour and a half, and the works still holds part of the airfield';}
 if(!res)return;
 this.result=res;this.endReason=why;
 M.phase=res==='VICTORY'?'TAKEN':'FAILED';
 M.tally=this.liftTally(why);
 LF.stats.results[res]=(LF.stats.results[res]||0)+1;
 this.log('LIFT AFTER LIFT',why+'. '+M.tally.line);
};
P.liftTally=function(why     ){
 const M=this.lift,u=(i     )=>this.units[i];
 const raid=M.raid.map(u).filter(Boolean),frames=M.frames.map(u).filter(Boolean);
 const helis=M.helis.map((id     )=>this.rotorById(id)).filter(Boolean),esc=M.escorts.map((id     )=>this.rotorById(id)).filter(Boolean);
 const series     ={};for(const f of frames){const k='S'+(f.series||3);(series[k]??={n:0,down:0}).n++;if(!this.liftFighting(f))series[k].down++;}
 const T     ={why,time:Math.round(this.time),lifts:M.lifts.length,liftsAllowed:M.st.lifts,
  sent:raid.length,dead:raid.filter((v     )=>v.dead).length,hurt:raid.filter((v     )=>!v.dead&&(v.wounds||[]).length).length,
  standing:raid.filter((v     )=>!v.dead&&v.alive&&!v.incapacitated&&!v.aboardHost).length,
  frames:{n:frames.length,down:frames.filter((f     )=>!this.liftFighting(f)).length,destroyed:frames.filter((f     )=>f.dead).length,series},
  helis:{n:helis.length,lost:helis.filter((h     )=>h.state==='DOWN'||h.state==='FALLING').length,grounded:helis.filter((h     )=>h.lift.state==='GROUNDED').length,hits:helis.reduce((n     ,h     )=>n+h.hitsTaken,0)},
  escorts:{n:esc.length,lost:esc.filter((h     )=>h.state==='DOWN'||h.state==='FALLING').length,sorties:esc.reduce((n     ,h     )=>n+(h.lift?h.lift.sorties:0),0)},
  objectives:M.objectives.map((o     )=>({key:o.key,state:o.state,taken:o.takenAt!=null?Math.round(o.takenAt):null})),
  liftTimes:M.lifts.map((L     )=>({n:L.n,called:Math.round(L.calledAt),landed:L.landedAt!=null?Math.round(L.landedAt):null,men:L.men}))};
 T.perFrame=T.frames.destroyed?+(T.dead/T.frames.destroyed).toFixed(1):null;
 T.line=T.lifts+' lift'+(T.lifts>1?'s':'')+', '+T.sent+' men sent, '+T.dead+' dead, '+T.hurt+' wounded; '+T.frames.down+' of '+T.frames.n+' frames down; '+
  T.helis.lost+' of '+T.helis.n+' transports'+(T.escorts.lost?' and '+T.escorts.lost+' gunships':'')+' lost';
 return T;
};

/* ---- fire on the apron: what a burst sets alight (Over the river's rule, for this battle too) ----------------------- */
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(on(this)&&this.riverIgnite&&p&&p.x!=null&&(p.blastScale||1)>=.25){
  const reach=1.5+2.5*(p.blastScale||1);
  for(const a of this.riverPlace.aircraft){
   if(a.burning)continue;
   if(Math.abs(p.x-a.x)<a.span/2+reach&&Math.abs(p.y-(a.y-a.len*.08))<2.5+reach&&(p.z==null||p.z<a.wingZ+3)){this.riverIgnite(p.x,p.y,{aircraft:a,why:'a burst in its wing tanks'});this.liftEvent('fire','A '+a.label+' is burning.');}
  }
  for(const o of this.objects){
   if(!o.fuelKg||o.burning||o.hp<=0)continue;
   if(Math.abs(p.x-o.x)<o.w/2+reach&&Math.abs(p.y-o.y)<o.d/2+reach){o.burning=true;this.riverIgnite(o.x,o.y,{kg:o.fuelKg,what:o.fixture==='fuel tank'?'A fuel tank':'A bowser',r:o.fixture==='fuel tank'?8:4,why:'hit'});this.liftEvent('fire',(o.fixture==='fuel tank'?'A fuel tank':'A bowser')+' is burning.');}
  }
 }
 return r;
};

S.liftObjectiveOf=objectiveOf;S.liftCellSpots=cellSpots;
})();
