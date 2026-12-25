/* GENERATED from src/sandbox.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Sandbox — place actors and ground, and run them against each other with the game's own AI.

   Sandbox 0.7 switched the whole command model off and ran the men on an old script of its own:
   everybody walked to the middle of the map and fought whatever they met, and a man set to "hold"
   was a stationary target that did nothing but shoot. Nothing a sandbox showed was how the game's men
   actually fight. Since Combined Arms 3.0 a sandbox runs the same AI as every other mode: each side has
   a company commander, a net, sections with drills, soldiers with senses and reflexes, and vehicles
   fought from the company's orders. What the experiment sets is each group's order:

     advance   attack: the side's commander plans an attack on where the other side was placed (the
               brief), with a base of fire and an assault where he has the sections for one, exactly
               as he would an objective in a battle;
     hold      defend: fighting positions where the group was placed, facing where the other side is;
     static    a figure for firing tests: stands where it was put, in the stance it was given, and
               shoots at what it sees. No AI, on purpose — it is a target.

   No economy, no waves and no automatic victory. */
(function(){
const {Simulation:S,dist}=CinderSim,P=S.prototype,setup=P.setup,resolve=P.resolveObjectives,think=P.thinkUnit,plan=P.planSquads;
const baseRoles=['RIFLE','MG','AT','MARKSMAN','SCOUT','MEDIC','ENGINEER'];
/* Later modules add roles (arsenal.js); anything they register is placeable here too, so this is a
   membership test rather than a fixed list. */
const roles={includes:(k     )=>baseRoles.includes(k)||!!(S.roleArsenal&&S.roleArsenal[k])};
/* Vehicle classes are registered by vehicles.js; listing two of them here meant three of the five
   could not be placed in the editor at all. */
S.sandboxKinds=[...baseRoles,'armor','tank','utility','guntruck','recce','sandbags','barricade','hedgehog','emplacement','wall','building','grove','mud','rubble','wire','hill','hollow','erase',
 /* Heavy things 7.60: loose things (things.ts), to take in a man's hands */
 'thing:sandbag','thing:crate','thing:chest','thing:drum',
 /* (How to carry anything 7.220) a shape made at random (things.ts shapeRandom), and the carry yard's mark (grasp.ts yardStart) */
 'thing:shape','yard'];
S.sandboxBehaviors=['advance','hold','static'];

P.setup=function(){
 setup.call(this);
 if(this.mode!=='sandbox')return;
 this.sandboxEnvironment=S.settings?.environment||'barren';
 this.units=[];this.squads=[];this.vehicles=[];this.hqs=[];this.sites=[];this.sectors=[];this.plans={};
 this.tank={id:'tank',vehicle:true,x:-100,y:-100,hp:0,alive:false,path:[],w:4.6,d:2.6};
 this.sandboxActions=[];this.editorSerial=0;this.autoplay=true;this.operationLimit=Infinity;
 if(this.sandboxEnvironment==='barren'){
  this.mapStyle='BARREN TEST GROUND';this.weather='CLEAR';this.visibility=1;
  this.objects=[];this.buildings=[];this.zones=[];this.roads=[];this.relief=[];
 }
 this.rebuildSpatial();
};
P.resolveObjectives=function(dt     ){if(this.mode==='sandbox')return;return resolve.call(this,dt);};

/* The old squad plans (tactics.js) are drawn from the map's sectors, and a sandbox has none. What they are
   still read for — where a section is going — is its task, so that is what they say. */
P.planSquads=function(){
 if(this.mode!=='sandbox')return plan.call(this);
 for(const squad of this.squads){
  const us=this.units.filter((u     )=>u.alive&&u.squad===squad.key);if(!us.length)continue;
  const center={x:us.reduce((a     ,u     )=>a+u.x,0)/us.length,y:us.reduce((a     ,u     )=>a+u.y,0)/us.length};
  const t=this.sectionAI?.[squad.key]?.task;
  const goal=t&&t.at?{x:t.at.x,y:t.at.y}:squad.placed||center;
  this.plans[squad.key]={state:t&&t.type==='DEFEND'?'DEFEND':'ADVANCE',goal,center,contact:us.find((u     )=>u.memory)?.memory,team:squad.team,since:this.time,
   reason:t?t.reason||t.type:'Sandbox: waiting for orders',options:[]};
 }
};
/* The static figure: the one thing in the sandbox that is deliberately not the AI. */
P.thinkUnit=function(u     ){
 if(this.mode==='sandbox'&&u.sandboxBehavior==='static'){
  this.perceive(u);u.path=[];
  u.posture=u.stanceOrder==='auto'?'crouch':u.stanceOrder;
  u.intent='Sandbox: static figure';
  return;
 }
 think.call(this,u);
};

/* What each side is told of the other: where it was placed. A brief, not a sighting — once the
   experiment runs, what each side knows of the other is what its men see and report. */
P.sandboxBrief=function(team     ){
 const pts=[];
 for(const q of this.squads||[])if(q.team!==team&&q.placed&&this.units.some((u     )=>u.alive&&u.squad===q.key))pts.push(q.placed);
 for(const v of this.vehicles||[])if(v.team!==team&&v.hp>0&&!v.editorRemoved&&v.placed)pts.push(v.placed);
 if(!pts.length)return null;
 return{x:pts.reduce((s,p)=>s+p.x,0)/pts.length,y:pts.reduce((s,p)=>s+p.y,0)/pts.length};
};
(S.missionHooks??=[]).push(function(           team     ){
 if(this.mode!=='sandbox')return null;
 return{type:'CUSTOM',reason:'Sandbox experiment',plan(           team     ,free     ,picture     ,tasks     ,why     ,stance     ){
  const squadOf=(k     )=>(this.squads||[]).find((q     )=>q.key===k)||{};
  const enemy=this.sandboxBrief(team);
  const holders=free.filter((q     )=>squadOf(q.key).behavior==='hold');
  const movers=free.filter((q     )=>squadOf(q.key).behavior==='advance'||!squadOf(q.key).behavior);
  for(const q of holders){
   const home=squadOf(q.key).placed||q.at;
   const face=this.faceFor?this.faceFor(team,home,picture):(enemy||{x:this.map.w/2,y:this.map.h/2});
   const at=this.positionNear?this.positionNear(team,home,face,{radius:8}):home;
   tasks[q.key]=S._newTask('DEFEND',at,{face,reason:'Holding where it was placed'});
  }
  if(holders.length)why.push(holders.length+' holding');
  if(!movers.length)return;
  const obj=enemy?{id:'sandbox-enemy',x:enemy.x,y:enemy.y,r:12,weight:1,owner:1-team,name:'the enemy position'}
   :{id:'sandbox-centre',x:this.map.w/2,y:this.map.h/2,r:12,weight:1,owner:-1,name:'the middle of the ground'};
  const men=movers.reduce((s     ,q     )=>s+q.men,0)||1;
  const centre={x:movers.reduce((s     ,q     )=>s+q.at.x*q.men,0)/men,y:movers.reduce((s     ,q     )=>s+q.at.y*q.men,0)/men};
  this.planSeize(team,{type:'SEIZE',objectives:[obj]},movers,picture,tasks,why,stance,true,centre,'NORMAL');
 }};
});

P.sandboxApply=function(input     ,record=true){
 if(this.mode!=='sandbox')return'Open Sandbox mode first.';
 const a={weaponId:input.weaponId||null,kind:input.kind,x:Number(input.x),y:Number(input.y),team:Number(input.team)||0,
  count:Number(input.count)||1,stance:input.stance||'auto',behavior:input.behavior||'advance',rotation:Number(input.rotation)||0};
 if(!S.sandboxKinds.includes(a.kind)||![a.x,a.y,a.rotation].every(Number.isFinite)||![0,1].includes(a.team)||![1,5,10].includes(a.count)||
  !(a.rotation>=0&&a.rotation<360&&a.rotation%15===0)||!['auto','stand','crouch','prone'].includes(a.stance)||!S.sandboxBehaviors.includes(a.behavior)||
  a.x<3||a.y<3||a.x>this.map.w-3||a.y>this.map.h-3)return'Invalid placement or outside map.';
 const CLASSES=S.vehicleClasses||{};
 const classOf=(k     )=>k==='armor'?'carrier':(CLASSES[k]?k:null);
 const isVehicle=!!classOf(a.kind);
 if(S.airDefence?.known(a.kind)){
  const kit=S.airDefence.parties[a.kind];
  if(this.units.filter((u     )=>u.alive).length+kit.roles.length>240||this.vehicles.filter((v     )=>v.alive).length>=16)return'Limit: 240 infantry and 16 vehicles.';
  const why=S.airDefence.room(this,a.kind,a);if(why)return why;
  const id=this.vehicles.length?'test-'+a.kind+'-'+this.editorSerial:'tank';
  const v=S.airDefence.place(this,a.kind,a.team,{x:a.x,y:a.y,angle:a.rotation*Math.PI/180},id,a.behavior);
  if(id==='tank')this.tank=v;
  this.resetCommandNet?.();
 }else if(roles.includes(a.kind)||isVehicle){
  if(a.weaponId&&(!this.weaponOptions||!this.weaponOptions({weapon:a.kind,vehicle:isVehicle,vehicleClass:classOf(a.kind)}).includes(a.weaponId)))return'Invalid weapon for this role.';
  if(this.units.filter((u     )=>u.alive).length+(isVehicle?0:a.count)>240||this.vehicles.filter((v     )=>v.alive).length+(isVehicle?1:0)>16)return'Limit: 240 infantry and 16 vehicles.';
  const points=Array.from({length:isVehicle?1:a.count},(_,i)=>({x:a.x+(i%3)*1.3,y:a.y+Math.floor(i/3)*1.3}));
  if(points.some(p=>this.blocked(p.x,p.y,isVehicle?((CLASSES[classOf(a.kind)]?.navRadius||1.6)+.9):.35,isVehicle)||this.units.some((u     )=>u.alive&&dist(u,p)<.7)||
   this.vehicles.some((v     )=>v.alive&&Math.abs(v.x-p.x)<v.w/2+2&&Math.abs(v.y-p.y)<v.d/2+2)))return'Actors need clear, unoccupied ground.';
  if(isVehicle){
   const cls=classOf(a.kind);
   const id=this.vehicles.length?'test-'+cls+'-'+this.editorSerial:'tank';
   const v=this.makeVehicle(a.team,cls,{...points[0],angle:a.rotation*Math.PI/180},id);
   v.placed={x:v.x,y:v.y};
   if(a.weaponId)this.equipWeapon(v,a.weaponId);
   if(v.id==='tank')this.tank=v;
  }else{
   const key=(a.team?'RED':'BLUE')+' TEST '+this.editorSerial;
   this.squads.push({key,team:a.team,type:a.kind==='ENGINEER'?'PIONEER':a.kind==='MG'?'SUPPORT':'ASSAULT',initial:a.count,index:this.squads.length,
    aggression:1,flankSign:1,placed:{x:a.x+(Math.min(a.count,3)-1)*.65,y:a.y+Math.floor((a.count-1)/3)*.65},behavior:a.behavior});
   for(const p of points){
    const u=this.newInfantry(a.team,a.kind,key,p);
    u.stanceOrder=a.stance;u.posture=a.stance==='auto'?'stand':a.stance;u.sandboxBehavior=a.behavior;
    u.angle=a.rotation*Math.PI/180;u.nextBuild=Infinity;
    if(a.weaponId)this.equipWeapon(u,a.weaponId);
   }
  }
  /* New men and new vehicles are on the net: a section nobody can report to or order is not a section. */
  this.resetCommandNet?.();
 }else if(a.kind==='erase'){
  const actor=this.units.filter((u     )=>!u.editorRemoved&&dist(u,a)<2).sort((u     ,v     )=>dist(u,a)-dist(v,a))[0];
  const vehicle=this.vehicles.find((v     )=>v.hp>0&&Math.abs(v.x-a.x)<v.w/2&&Math.abs(v.y-a.y)<v.d/2);
  const o=this.objects.find((o     )=>o.hp>0&&(o.yaw?CinderSim.boxNear(o,a.x,a.y,1):Math.abs(o.x-a.x)<o.w/2+1&&Math.abs(o.y-a.y)<o.d/2+1));   // (Walls at any angle) a turned piece by its own box
  if(actor){actor.alive=false;actor.dead=true;actor.editorRemoved=true;actor.path=[];}
  else if(vehicle){if(vehicle.airSection)S.airDefence.cancel(this,vehicle);vehicle.alive=false;vehicle.hp=0;vehicle.editorRemoved=true;vehicle.path=[];}
  else if(o){
   if(o.building!==undefined){this.objects.filter((v     )=>v.building===o.building).forEach((v     )=>{v.hp=0;v.editorRemoved=true;});this.buildings=this.buildings.filter((b     )=>b.id!==o.building);}
   else{o.hp=0;o.editorRemoved=true;}
  }else{
   const z=this.zones.find((z     )=>dist(z,a)<z.r);const r=this.relief.find((r     )=>dist(r,a)<r.r);
   if(z)this.zones=this.zones.filter((v     )=>v!==z);else if(r)this.relief=this.relief.filter((v     )=>v!==r);else return'Nothing at this point to erase.';
  }
  if(actor||vehicle)this.resetCommandNet?.();
 }else if(['grove','mud','rubble','wire'].includes(a.kind))this.zones.push({x:a.x,y:a.y,r:5,type:a.kind});
 else if(['hill','hollow'].includes(a.kind))this.relief.push({x:a.x,y:a.y,r:12,h:a.kind==='hill'?3:-2});
 /* Heavy things 7.60: a loose thing, the battle's own body (things.ts); five or ten in a row a metre apart across the way
    they face */
 else if(a.kind==='thing:shape'){
  /* (How to carry anything 7.220) a shape made at random, its seed the battle's own and the count of shapes placed: the same
     layout gives the same shapes */
  if(!this.thingAdd||!S.shapeRandom||!S.thingsModel||!S.thingsModel.on)return'Loose things are off in this battle.';
  const yaw=a.rotation*Math.PI/180,TD=S.thingsModel.density||{};
  for(let i=0;i<a.count;i++){
   this.shapesPlaced=(this.shapesPlaced||0)+1;
   const sh=S.shapeRandom(((this.operationSeed||1)*7919+this.shapesPlaced*104729)>>>0),o=(i-(a.count-1)/2)*2.5;
   if(!this.thingAdd('hull',{x:a.x-Math.sin(yaw)*o,y:a.y+Math.cos(yaw)*o,yaw},{parts:sh.parts,density:TD[sh.mat],mat:sh.mat,label:sh.label}))return'No room for it there.';
  }
 }
 else if(a.kind==='yard'){
  /* (How to carry anything 7.220) the carry yard: the blue men near the mark take the shapes near it 12 m the way it faces */
  if(!this.yardStart||!this.yardStart({x:a.x,y:a.y,rotation:a.rotation}))return'A yard wants blue infantry and shapes within 25 m of its mark.';
 }
 else if(a.kind.indexOf('thing:')===0){
  if(!this.thingAdd||!S.thingsModel||!S.thingsModel.on)return'Loose things are off in this battle.';
  const k=a.kind.slice(6),yaw=a.rotation*Math.PI/180,n=a.count;
  for(let i=0;i<n;i++){const o=(i-(n-1)/2),x=a.x-Math.sin(yaw)*o,y=a.y+Math.cos(yaw)*o;if(!this.thingAdd(k,{x,y,yaw}))return'No room for it there.';}
 }
 else{
  const f=a.kind==='building'?{w:12,d:12}:a.kind==='wall'?{w:5,d:.6,h:2.5,material:'concrete',hp:350}:S.fixtures[a.kind];
  /* (Walls at any angle 7.67) a quarter turn as before, its w and d swapped; any other multiple of 15 degrees its own box
     turned (sim.js: lines, rounds and men meet it as it lies), its yaw within a quarter turn either way of the map's axis
     (a box turned half a turn is the same box); a building by quarter turns only (its footprint is the town's) */
  const quarter=a.rotation%90===0;
  if(a.kind==='building'&&!quarter)return'Buildings turn by quarter turns only.';
  let yaw=quarter?0:a.rotation*Math.PI/180;if(yaw>Math.PI/2)yaw-=Math.PI;if(yaw>Math.PI/2)yaw-=Math.PI;
  const swapped=quarter&&a.rotation%180!==0,w=swapped?f.d:f.w,d=swapped?f.w:f.d;
  const hx=yaw?CinderSim.boxHalfX({w,d,yaw}):w/2,hy=yaw?CinderSim.boxHalfY({w,d,yaw}):d/2;
  const clash=(o     )=>!yaw&&!o.yaw?Math.abs(o.x-a.x)<(o.w+w)/2+.4&&Math.abs(o.y-a.y)<(o.d+d)/2+.4:Math.abs(o.x-a.x)<CinderSim.boxHalfX(o)+hx+.4&&Math.abs(o.y-a.y)<CinderSim.boxHalfY(o)+hy+.4;
  if(a.x-hx<2||a.y-hy<2||a.x+hx>this.map.w-2||a.y+hy>this.map.h-2||this.solids().some(clash)||
   this.units.some((u     )=>u.alive&&Math.abs(u.x-a.x)<hx+.5&&Math.abs(u.y-a.y)<hy+.5))return'Environment pieces need clear space.';
  if(a.kind==='building'){
   const start=this.objects.length,nextBuildingId=Math.max(-1,...this.buildings.map((b     )=>b.id))+1;
   this.makeBuilding(a.x,a.y,10,10,'brick');this.buildings.at(-1).id=nextBuildingId;
   for(const o of this.objects.slice(start))o.building=nextBuildingId;
   const angle=a.rotation*Math.PI/180;
   for(const o of this.objects.slice(start)){
    const x=o.x-a.x,y=o.y-a.y;o.x=a.x+x*CinderDMath.cos(angle)-y*CinderDMath.sin(angle);o.y=a.y+x*CinderDMath.sin(angle)+y*CinderDMath.cos(angle);
    if(swapped)[o.w,o.d]=[o.d,o.w];
   }
  }else{const o=this.object(a.x,a.y,w,d,f.h,f.material,f.hp);o.fixture=a.kind;if(yaw)o.yaw=yaw;}
 }
 this.editorSerial++;this.rebuildSpatial();this.planAt=0;
 if(record)this.sandboxActions.push(a);
 return null;
};
/* ---- 6.3.1: the field tools, in any battle (sandbox-ui.js's FIELD TOOLS panel) ----------------------------------------
   The Lab above builds a test ground from nothing. These put things into a battle that is being fought — FIRST NIGHT, a
   siege, a skirmish — at the point the player clicks, by the game's own ways of making them, so that what is put there
   is the real thing and behaves as it does anywhere else:
     THE INFECTED   a walker, a runner or a bloater, or a pack of N of a kind (spawnInfected: a row of the store when the
                    store is open, a unit otherwise), as they are when nothing has woken them;
     AN OFFICER     patrol or sergeant, with his car beside him or without (makeOfficer, makePatrolCar): in a police
                    battle, where there is a department for him to be part of; a callsign of his own on the 9th beat;
     A SOLDIER      a rifleman of either side, with his army's kit (newInfantry); on a police night the army's, not the
                    department's (kitArmy, factions.js), in a section of his own;
     A PERSON       one of the town's people (addCivilian: the outbreak's battles), in the building he is put in;
     TAKE OFF       the man, the one of them or the vehicle at the point (a car's officers get out first);
     A NOISE        a shot or a scream at the point (sound(): whatever hears, hears it — the infected, the horde, the men).
   They are the player's acts between steps, never inside one (step-frame.js's placement rule), and each draws its own
   dice, never the battle's. Each is kept in sim.adminLog, and sim.adminUsed says the battle had them. */
const ADMIN     ={kinds:['walker','runner','bloater','pack','officer','sergeant','soldier','civilian','remove','gunshot','scream',
 /* (At a word 7.373) the air by hand, a loose thing, a section, a vehicle and the wind: each said where it is made, below */
 'drop','jump','thing','wind','fire',
 /* the three of the infected's six kinds the tools had no button for (the pack already took any kind) */
 'brute','crawler','screamer',
 /* (By their own light 7.422) a searchlight with a man to work it (searchlight.ts) */
 'searchlight'],infected:['walker','runner','bloater','brute','crawler','screamer'],packMax:40,serial:0,
 /* A drop asked for by hand (P.adminDrop): the battle's own (paratroopers.ts requestDrop), by its kinds; how many go
    when nobody says, and the most a hand may ask for at once (a transport's seats: more go in aircraft in trail). */
 drops:{line:{say:'a stick on static lines',men:8,most:64},halo:{say:'a free-fall team',men:8,most:16},haho:{say:'a high-opening team',men:8,most:16},
  vehicle:{say:'a vehicle on its platform',men:1,most:1},bundle:{say:'a load',men:1,most:6}},
 /* Men let go in the air by hand, with no aircraft (P.adminJump): the height when nobody says (m over the ground under
    them), the least and the most, how far apart they are let go (m: two canopies' breadth and the room a man slips
    in), and the most at once. */
 jump:{height:{line:300,halo:1500,haho:3000},low:20,high:7600,apart:22,most:40},
 /* the field's own limit on men, as the Lab's and the line's */
 menMost:240};
S.adminModel=ADMIN;
const adminDice=(sim     ,k     ,i     )=>S.livingDice?S.livingDice(((sim.operationSeed||sim.seed||1)^0x5a4d)>>>0,7700+k,i):((k*7919+i*104729)%997)/997;
const clampA=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
/* Why a tool cannot be used in this battle, or null. */
P.adminCan=function(kind     ){
 if(kind==='officer'||kind==='sergeant'){
  if(!(S.policeModel&&S.policeModel.on)||!this.makeOfficer)return'The police are switched off.';
  if(!this.factionKey||this.factionKey(0)!=='police')return'Officers belong to the police battles (FIRST NIGHT): there is no department here.';
 }
 if(kind==='civilian'&&!(this.outbreak&&this.addCivilian))return'People of a town are in the outbreak battles.';
 if((ADMIN.infected.includes(kind)||kind==='pack')&&!this.spawnInfected)return'No infected in this battle.';
 if(ADMIN.infected.includes(kind)&&S.zombieTypes&&!S.zombieTypes[kind])return'No such kind among the infected in this edition.';
 /* (At a word 7.373) */
 if(kind==='drop'||kind==='jump'){
  const AM=S.airborneModel;
  if(!this.requestDrop||!this.jumpOne||!this.airborne||!(globalThis       ).CinderCanopies)return'Nothing in this battle drops men.';
  if(AM&&AM.on===false)return'The drop is switched off (airborneModel.on).';
  if(this.aftermath)return'The operation is over.';
 }
 if(kind==='thing'&&(!this.thingAdd||!S.thingsModel||!S.thingsModel.on))return'Loose things are off in this battle.';
 if(kind==='fire'&&!(this.support&&this.callForFire)&&!(this.illum&&this.requestIllumination))return'No fire support in this operation.';
 return null;
};
/* UNDO (Ctrl+Z): each hand edit, from the field tools or the line, kept as what it added and what it took off, so the
   last one can be taken back. What it added is read off the battle's own lists (men and vehicles are only ever
   appended, so a mark of their lengths before the edit finds them after it), not from each maker's own account, so a
   maker written later is undone for free. What cannot come back is said: a noise already heard, code's changes beyond
   what it made, one of the infected taken off (his row is gone). The stack is the battle's, so a headless run undoes
   the same way. */
P.adminMark=function(){return{units:this.units.length,vehicles:(this.vehicles||[]).length,squads:this.squads.length};};
P.adminKeep=function(mark     ,r     ,what     ){
 const Zb=S.Z_BASE;
 /* (At a word 7.373) `air`: the aircraft a hand's drop sent and what it held for them; `things`: loose things put
    down; `wind`: the wind as it was. Each is what its own maker says it made (r.air, r.things, r.wind): none of them is
    on the battle's lists of men and vehicles, which the marks read. */
 const e     ={what:what||r.said||'an edit',units:this.units.slice(mark.units),vehicles:(this.vehicles||[]).slice(mark.vehicles),
  squads:this.squads.slice(mark.squads),infected:(r.made||[]).filter((id     )=>Zb!=null&&typeof id==='number'&&id>=Zb),back:r.back||null,partial:!!r.partial,
  air:r.air||null,things:r.things||null,wind:r.wind||null,lamps:r.lamps||null};
 if(!e.units.length&&!e.vehicles.length&&!e.infected.length&&!e.back&&!e.partial&&!e.air&&!e.things&&!e.wind)return;
 (this.adminUndos||(this.adminUndos=[])).push(e);
 if(this.adminUndos.length>200)this.adminUndos.shift();
};
P.adminUndo=function(){
 if(this.inStep)return{error:'Only between steps.'};
 const e=(this.adminUndos||[]).pop();
 if(!e)return{error:'Nothing to undo.'};
 /* (At a word 7.373) what was in the air or on its way: before the men, who are found by their aircraft */
 let lost='';
 if(e.air)lost+=this.adminAirBack(e.air,e.units);
 /* (Small things in the hand) with what is left of a bottle that has broken since (hand-props.ts shatter) */
 if(e.things&&this.thingRemove)for(const t of e.things){this.thingRemove(t);for(const q of(this.glassDown||[]).filter((s     )=>s.geo.of===t.id))this.thingRemove(q);}
 else if(e.things)lost+=' (the loose things stay: this battle cannot take one up)';
 if(e.wind)this.wind=e.wind;
 if(e.lamps){for(const q of e.lamps){q.broken=q.gone=true;for(const id of [q.box,q.gen]){const o=id!=null?this.objects[id]:null;if(o){o.hp=0;o.editorRemoved=true;}}}this.rebuildSpatial?.();}
 /* Vehicles first, with no dismounting: their crews were made with them and go too. */
 for(const v of e.vehicles){if(v.police&&v.police.light)v.police.light.on=false;v.alive=false;v.hp=0;v.editorRemoved=true;v.path=[];}
 for(const u of e.units){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;u.path=[];u.mountTarget=null;}
 for(const v of e.vehicles)if(v.airSection)S.airDefence.cancel(this,v);
 for(const id of e.infected){const z=this.zEntity?this.zEntity(id):null;if(z&&z.alive&&z.r!=null&&z.r>=0)this.Z.remove(z.r,'sandbox');}
 /* (a section this edit made that another edit's men have since joined, as a second drop's men join the first's,
    stays for them) */
 for(const q of e.squads)if(!this.units.some((u     )=>u.squad===q.key&&!e.units.includes(u)&&!u.dead&&(u.alive||u.aboard!=null)))q.editorRemoved=true;
 const b=e.back;
 if(b&&b.man){b.man.alive=b.alive;b.man.dead=b.dead;b.man.unmanned=b.unmanned;b.man.editorRemoved=false;}
 else if(b&&b.vehicle){b.vehicle.alive=b.alive;b.vehicle.hp=b.hp;b.vehicle.editorRemoved=false;}
 if(e.partial)lost+=' (only what it made: the rest of what code changed stays)';
 if(CinderSim.menMoved)CinderSim.menMoved();
 this.resetCommandNet?.();
 (this.adminLog||(this.adminLog=[])).push({t:Math.round(this.time*10)/10,kind:'undo',what:e.what});
 return{ok:true,said:'Undone: '+e.what+lost,left:this.adminUndos.length};
};
P.adminSpawn=function(spec     ){
 const mark=this.adminMark(),r=this.adminSpawnNow(spec);
 /* (a fire mission is not kept either: its rounds are the battery's to fire, not the hand's to take back) */
 if(r&&r.ok&&spec&&spec.kind!=='gunshot'&&spec.kind!=='scream'&&spec.kind!=='fire')this.adminKeep(mark,r);
 return r;
};
P.adminSpawnNow=function(spec     ){
 spec=spec||{};
 const kind=spec.kind,x=+spec.x,y=+spec.y;
 if(this.inStep)return{error:'Only between steps.'};
 if(!ADMIN.kinds.includes(kind))return{error:'No such tool.'};
 /* (At a word 7.373) the air's tools, a loose thing and the wind: each its own maker below, which checks its own point
    (the wind has none) and says what it did */
 if(kind==='drop'||kind==='jump'||kind==='thing'||kind==='wind'||kind==='fire'){
  const r=kind==='drop'?this.adminDrop(spec):kind==='jump'?this.adminJump(spec):kind==='thing'?this.adminThing(spec):kind==='fire'?this.adminFire(spec):this.adminWind(spec);
  if(r&&r.ok&&(kind!=='wind'||r.wind)){
   (this.adminLog||(this.adminLog=[])).push({t:Math.round(this.time*10)/10,kind,x:Number.isFinite(x)?Math.round(x*10)/10:null,y:Number.isFinite(y)?Math.round(y*10)/10:null,what:r.said});
   this.adminUsed=true;
  }
  return r;
 }
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||y<2||x>this.map.w-2||y>this.map.h-2)return{error:'Outside the map.'};
 const cant=this.adminCan(kind);if(cant)return{error:cant};
 /* (The line 7.31) The battle's own count of its field edits, which seeds each one's dice and names its callsign: a
    count kept here, in the module, ran on from one battle to the next in one process, so the same edits on the same seed
    made a different battle the second time. */
 const k=this.adminSerial=(this.adminSerial||0)+1,at={x,y},made       =[];
 const log=(what     )=>{(this.adminLog||(this.adminLog=[])).push({t:Math.round(this.time*10)/10,kind,x:Math.round(x*10)/10,y:Math.round(y*10)/10,what});this.adminUsed=true;};
 let i=0;const dice=()=>adminDice(this,k,++i);
 if(kind==='gunshot'||kind==='scream'){
  this.sound(kind==='gunshot'?'rifle':'scream',{x,y,admin:true});
  log(kind);return{ok:true,made,said:kind==='gunshot'?'A shot, there.':'A scream, there.'};
 }
 if(kind==='remove')return this.adminRemove(at,log);
 /* (By their own light 7.422) it looks toward the nearest of the other side, or the middle of the map; its man is six metres off, out of its glare */
 if(kind==='searchlight'){
  if(!this.placeSearchlight||!S.searchlightModel.on)return{error:'The searchlights are switched off.'};
  if(this.blocked(x,y,1.3))return{error:'No room for it there.'};
  const team=+spec.team===1?1:0;let to     ={x:this.map.w/2,y:this.map.h/2},bd=Infinity;
  for(const u of this.units)if(u.alive&&!u.civ&&u.team!==team){const d=Math.hypot(u.x-x,u.y-y);if(d<bd&&d>5){bd=d;to=u;}}
  const face=Math.hypot(to.x-x,to.y-y)>1?CinderDMath.atan2(to.y-y,to.x-x):0,c=CinderDMath.cos(face),s=CinderDMath.sin(face),key='SANDBOX '+(team?'RED':'BLUE')+' LIGHT '+k;
  const p=this.standable({x:x-c*2+s*6,y:y-s*2-c*6}),q=this.placeSearchlight(at,face,{team,set:true});
  if(!q)return{error:'No room for it there.'};
  /* (Borrowed light 7.425) told to lay it on the cloud, or never to; else as he sees fit */
  if(spec.lay==='cloud'||spec.lay==='ground')q.order=spec.lay;
  this.squads.push({key,team,type:'ASSAULT',initial:1,index:this.squads.length,aggression:0,flankSign:1,placed:{x:p.x,y:p.y},behavior:'hold',sandbox:true,noMerge:true});
  const u=this.newInfantry(team,'RIFLE',key,p);u.sandboxBehavior='hold';u.angle=face;made.push(u.id);
  this.resetCommandNet?.();const said=(team?'A red':'A blue')+' searchlight, and a man to work it from six metres off. It burns when it is dark.';log(said);
  return{ok:true,made,said,lamps:[q]};
 }
 if(S.airDefence?.known(kind)){
  const error=S.airDefence.room(this,kind,at);if(error)return{error};
  const team=+spec.team===1?1:0,v=S.airDefence.place(this,kind,team,at,'party-'+k);
  const said=(team?'Red ':'Blue ')+v.airSection.name+' arriving by '+this.vehicleClass(v).name+'.';
  this.resetCommandNet?.();log(said);
  return{ok:true,made:[v.id,...v.airSection.crew,...v.airSection.members],said};
 }
 if(ADMIN.infected.includes(kind)||kind==='pack'){
  const type=kind==='pack'?(S.zombieTypes&&S.zombieTypes[spec.type]?spec.type:'walker'):kind;
  const n=kind==='pack'?clampA(Math.round(+spec.count||6),2,ADMIN.packMax):1;
  for(let j=0;j<n;j++){
   const a=dice()*Math.PI*2,r=n>1?1.2+Math.sqrt(j)*1.1:0;
   const p={x:clampA(x+CinderDMath.cos(a)*r,2.5,this.map.w-2.5),y:clampA(y+CinderDMath.sin(a)*r,2.5,this.map.h-2.5)};
   if(n>1&&this.blocked(p.x,p.y,.3))continue;
   const z=this.spawnInfected(p,type,'IDLE',{dice});
   if(z)made.push(z.id);
  }
  if(!made.length)return{error:'No room for them there.'};
  log(n>1?n+' '+type+'s':type);
  return{ok:true,made,said:n>1?made.length+' '+type+'s, there.':'One of them, there.'};
 }
 if(kind==='officer'||kind==='sergeant'){
  const callsign=S.policeCallsign?S.policeCallsign(9,1,70+k):'9-LINCOLN-'+(70+k);
  let car=null;
  if(spec.car&&this.makePatrolCar){
   /* His car on the road nearest the point, along it, where a car can stand; or where he is put. */
   const rp=this.roadPointNear?this.roadPointNear(at):null,cp=rp&&rp.d<30?{x:rp.x,y:rp.y}:at;
   let ang=null;
   for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])if(!this.carFits||this.carFits({w:5.05,d:2},cp,a)){ang=a;break;}
   if(ang==null)return{error:'No room for a car there.'};
   car=this.makePatrolCar({id:-k,callsign},cp,ang);
  }
  const p=car?{x:car.x-CinderDMath.sin(car.angle)*(car.d/2+.9),y:car.y+CinderDMath.cos(car.angle)*(car.d/2+.9)}:at;
  const u=this.makeOfficer({role:kind==='sergeant'?'SERGEANT':'PATROL',squad:callsign,callsign,car:car?car.id:null,agency:'town',unit:null},p);
  if(!u)return{error:'No officer could be made.'};
  if(car)u.angle=car.angle;
  made.push(u.id);if(car)made.push(car.id);
  this.resetCommandNet?.();
  log((kind==='sergeant'?'sergeant ':'officer ')+callsign+(car?' with his car':''));
  return{ok:true,made,said:callsign+(kind==='sergeant'?', a sergeant':', an officer')+(car?', with his car':'')+'.'};
 }
 if(kind==='soldier'){
  const team=+spec.team===1?1:0;
  if(this.blocked(x,y,.3))return{error:'No room for him there.'};
  const key='SANDBOX '+(team?'RED':'BLUE')+' '+k;
  this.squads.push({key,team,type:'ASSAULT',initial:1,index:this.squads.length,aggression:1,flankSign:1,placed:{x,y},sandbox:true});
  const u=this.newInfantry(team,'RIFLE',key,at);
  /* A soldier on a police night carries an army's kit, not the department's. */
  const side=this.factionKey?this.factionKey(team):null;
  if(side==='police'&&S.factions&&S.factions.coalition){
   u.kitArmy='coalition';u.kitIssued=false;this.issueKit(u);
   const w=this.weaponOptions(u)[0];if(w)this.equipWeapon(u,w);
   u.sidearm=this.sidearmIssue?this.sidearmIssue(u):u.sidearm;
  }
  made.push(u.id);
  this.resetCommandNet?.();
  log('soldier '+(team?'RED':'BLUE'));
  return{ok:true,made,said:'A rifleman of '+(team?'RED':'BLUE')+', there.'};
 }
 if(kind==='civilian'){
  if(this.blocked(x,y,.3))return{error:'No room for anyone there.'};
  const b=(this.buildings||[]).find((B     )=>Math.abs(x-B.x)<B.w/2&&Math.abs(y-B.y)<B.d/2)||null;
  const u=this.addCivilian(at,b,null);
  made.push(u.id);
  log('person');
  return{ok:true,made,said:'One of the town\'s people, there.'};
 }
 return{error:'No such tool.'};
};
/* The man, the one of them or the vehicle at a point, taken off the field. */
P.adminRemove=function(at     ,log     ){
 let best=null,bd=2.5;
 for(const u of this.units){if(u.editorRemoved||u.lifted)continue;const d=dist(u,at);if(d<bd){bd=d;best=u;}}
 if(this.Z&&this.forInfectedNear)this.forInfectedNear(at.x,at.y,2.5,(z     )=>{if(!z.alive)return;const d=dist(z,at);if(d<bd){bd=d;best=z;}});
 if(!best){
  const v=(this.vehicles||[]).find((v     )=>{if(!(v.hp>0)||v.editorRemoved)return false;const a=v.angle||0,c=CinderDMath.cos(a),s=CinderDMath.sin(a),dx=at.x-v.x,dy=at.y-v.y;return Math.abs(dx*c+dy*s)<(v.w||4)/2+.5&&Math.abs(-dx*s+dy*c)<(v.d||2)/2+.5;});
  if(!v)return{error:'Nobody there to take off.'};
  if((v.occupants||[]).some((o     )=>!o.dismounted&&o.unitId!=null))this.dismountOccupants(v,'Out: the vehicle is taken off');
  if(v.police&&v.police.light)v.police.light.on=false;
  const back={vehicle:v,alive:v.alive,hp:v.hp};
  v.alive=false;v.hp=0;v.editorRemoved=true;v.path=[];
  this.resetCommandNet?.();
  log&&log('vehicle '+v.id);
  return{ok:true,made:[],back,said:'The vehicle is taken off.'};
 }
 const Zb=S.Z_BASE;
 /* What undo needs to put him back. One of the infected leaves the store's rows for good, so he cannot come back. */
 let back=null;
 if(this.Z&&Zb!=null&&typeof best.id==='number'&&best.id>=Zb&&best.r!=null&&best.r>=0)this.Z.remove(best.r,'sandbox');
 else{back={man:best,alive:best.alive,dead:best.dead,unmanned:best.unmanned};best.alive=false;best.dead=false;best.editorRemoved=true;best.unmanned=true;best.path=[];best.mountTarget=null;}
 if(CinderSim.menMoved)CinderSim.menMoved();
 this.resetCommandNet?.();
 log&&log(best.zombie?'one of them':'a man');
 return{ok:true,made:[],back,said:best.zombie?'One of them is taken off.':'He is taken off.'};
};
/* ---- (At a word 7.373) THE AIR, BY HAND ------------------------------------------------------------------------------
   A DROP (P.adminDrop). The battle's own: a transport of the side run in on the point by its crew, through the battle's
   air, to its navigator's release point; the doors, the canopies, the landing and the rally (paratroopers.ts
   requestDrop, the call the AIRBORNE control and each commander make). A side has only the airborne element its setup
   gave it, so what the hand does is hold the men for this one drop, and take back whatever of them does not go.
   spec.men are men somebody has made and held back already (the line's: its elite, its odd kit, its named mix) and
   they are the stick; with none, the drop makes its jumpers as it always has. The height asked (m over the drop zone),
   the rig (canopies.ts RIGS), the way the run is flown (axis, rad) and a vehicle's class go through as asked.
     spec: { drop: 'line' | 'halo' | 'haho' | 'vehicle' | 'bundle', x, y, team, count, height, rig, axis, cls, men }

   A JUMP (P.adminJump). Men let go in the air over a point, with no aircraft: each a battle soldier put out by the
   battle's own jumpOne from a point that stands still, as from the cage of a tethered balloon, which is how the
   static line was taught for fifty years (no slipstream; a long straight fall before the canopy has him). The canopy,
   the air, the landing and the rally are the battle's. What is left out is the aeroplane, and the log says so. They
   are let go on a spiral about the point, far enough apart that no two canopies begin in each other's air.
     spec: { drop: 'line' | 'halo' | 'haho', x, y, team, count, height, rig, axis, men }

   Each answers { ok, made (the men's ids), said, air (what undo takes back) } or { error }. */
const rigsFor=(cargo         )          =>{const R=(globalThis       ).CinderCanopies.RIGS;return Object.keys(R).filter(k=>!R[k].n&&k.indexOf(':')<0&&!!R[k].cargo===cargo);};
const rigWrong=(rig     ,cargo         )             =>!rig||rigsFor(cargo).includes(rig)?null:'No '+(cargo?'cargo canopy':'rig')+' "'+rig+'". The '+(cargo?'cargo canopies':'rigs')+': '+rigsFor(cargo).join(', ')+'.';
/* held men of this side that are not this drop's are passed over while it loads (the campaign's own reserve, another
   line's): the stick is the men it was asked for */
const holdOthers=(sim     ,team        ,held            )       =>{const o=held?sim.units.filter((v     )=>v.airborneReserve&&v.team===team&&!held.includes(v)):[];for(const v of o)v.airborneReserve=false;return o;};
P.adminDrop=function(spec     ){
 spec=spec||{};
 if(this.inStep)return{error:'Only between steps.'};
 const kind=String(spec.drop||'line'),D=ADMIN.drops[kind],x=+spec.x,y=+spec.y,team=+spec.team===1?1:0;
 if(!D)return{error:'No such drop. A stick on static lines (line), free fall (halo), a high opening (haho), a vehicle, or a load (bundle).'};
 const cant=this.adminCan('drop');if(cant)return{error:cant};
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<4||y<4||x>this.map.w-4||y>this.map.h-4)return{error:'That drop zone is off the map.'};
 const cargo=kind==='bundle',wrong=kind==='vehicle'?null:rigWrong(spec.rig,cargo);if(wrong)return{error:wrong};
 const state=this.airborne,held            =Array.isArray(spec.men)&&spec.men.length&&!cargo&&kind!=='vehicle'?spec.men.filter((u     )=>u&&u.team===team):null;
 const n=kind==='vehicle'?1:held?held.length:clampA(Math.round(+spec.count||D.men),1,D.most);
 if(!cargo&&!held&&this.units.filter((u     )=>u.alive&&!u.zombie).length+n>ADMIN.menMost)return{error:'The field is full: '+ADMIN.menMost+' men at most.'};
 /* held for it: the side's count of men (or loads, or vehicles) it may still drop, raised by this drop's own */
 const key=team?'availableB':'available',was=state[key]||0,wasB=(state.bundles||[0,0]).slice(),wasV=(state.vehicles||[0,0]).slice();
 if(cargo)(state.bundles||(state.bundles=[0,0]))[team]+=n;
 else if(kind==='vehicle')(state.vehicles||(state.vehicles=[0,0]))[team]+=1;
 else state[key]=was+n;
 const back=()=>{state[key]=was;state.bundles=wasB;state.vehicles=wasV;};
 const first=state.aircraft.length,u0=this.units.length,o     ={kind};
 if(spec.rig)o.rig=spec.rig;
 if(spec.axis!=null&&Number.isFinite(+spec.axis))o.axis=+spec.axis;
 if(+spec.height>0)o.height=+spec.height;
 if(spec.cls)o.cls=spec.cls;
 const others=holdOthers(this,team,held);
 let why     ;
 try{why=this.requestDrop(team,{x,y},n,o);}finally{for(const v of others)v.airborneReserve=true;}
 const sent=state.aircraft.slice(first);
 back();
 if(typeof why==='string'||!sent.length){
  /* (men held for a drop that never left are not left waiting off the field for one) */
  if(held)for(const u of held)if(u.aboard==null)u.airborneReserve=false;
  return{error:typeof why==='string'?why:'No aircraft could be sent.'};
 }
 const went=sent.reduce((s        ,a     )=>s+(a.men||0),0),ac=sent[0];
 /* (an aircraft with its stick aboard has taken who goes; anybody held for it and not aboard is not left waiting) */
 if(held&&ac.w)for(const u of held)if(u.aboard==null)u.airborneReserve=false;
 const eta=ac.green&&ac.speed>1?Math.hypot(ac.green.x-ac.x,ac.green.y-ac.y)/ac.speed:null;
 const what=cargo?(went>1?went+' loads':'A load'):kind==='vehicle'?'A vehicle on its platform, and its crew,':kind==='halo'?'A free-fall team of '+went:kind==='haho'?'A high-opening team of '+went:'A stick of '+went;
 const said=what+' of '+(team?'RED':'BLUE')+(sent.length>1?' in '+sent.length+' aircraft,':'')+' running in at '+Math.round(ac.height)+' m'+
  (kind==='haho'&&ac.reach?', to be let go '+(ac.reach/1000).toFixed(1)+' km out':'')+(eta!=null?': out in about '+Math.max(5,Math.round(eta/5)*5)+' s.':'.');
 return{ok:true,made:this.units.slice(u0).map((u     )=>u.id),said,sent:went,eta,aircraft:sent.map((a     )=>a.id),air:{aircraft:sent.map((a     )=>a.id),loads:cargo?went:0}};
};
P.adminJump=function(spec     ){
 spec=spec||{};
 if(this.inStep)return{error:'Only between steps.'};
 const kind=spec.drop==='halo'||spec.drop==='haho'?spec.drop:'line',J=ADMIN.jump,x=+spec.x,y=+spec.y,team=+spec.team===1?1:0;
 const cant=this.adminCan('jump');if(cant)return{error:cant};
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<4||y<4||x>this.map.w-4||y>this.map.h-4)return{error:'That point is off the map.'};
 const wrong=rigWrong(spec.rig,false);if(wrong)return{error:wrong};
 const state=this.airborne,held            =Array.isArray(spec.men)&&spec.men.length?spec.men.filter((u     )=>u&&u.team===team):null;
 const n=held?held.length:clampA(Math.round(+spec.count||ADMIN.drops[kind].men),1,J.most);
 if(!held&&this.units.filter((u     )=>u.alive&&!u.zombie).length+n>ADMIN.menMost)return{error:'The field is full: '+ADMIN.menMost+' men at most.'};
 const h=clampA(+spec.height>0?+spec.height:J.height[kind],J.low,J.high),g=this.heightAt?this.heightAt(x,y)||0:0;
 const k=this.adminSerial=(this.adminSerial||0)+1,face=spec.axis!=null&&Number.isFinite(+spec.axis)?+spec.axis:team?Math.PI:0;
 /* the point they leave: a record as an aircraft's is read by jumpOne (its place, its way, its speed: none), on no list */
 const rec     ={id:'hand-'+k,team,kind,rig:spec.rig||null,angle:face,speed:0,vx:0,vy:0,vz:0,x,y,z:g+h,dz:{x,y},men:n,stick:[],remaining:n,vests:false,leave:null,hand:true};
 const made       =[],others=holdOthers(this,team,held);
 try{
  for(let i=0;i<n;i++){
   /* a sunflower spiral: the i-th at apart x sqrt(i + 1/2) from the middle, turned the golden angle from the last */
   const r=n>1?J.apart*Math.sqrt(i+.5):0,a=i*2.39996;
   rec.x=clampA(x+CinderDMath.cos(a)*r,2,this.map.w-2);rec.y=clampA(y+CinderDMath.sin(a)*r,2,this.map.h-2);
   rec.leave={x:rec.x,y:rec.y,z:g+h};
   const u=this.jumpOne(rec,i);
   rec.remaining--;
   if(!u)continue;
   rec.stick.push(u.id);state.dropped++;made.push(u.id);
  }
 }finally{for(const v of others)v.airborneReserve=true;}
 if(held)for(const u of held)if(!u.jump)u.airborneReserve=false;
 if(!made.length)return{error:'Nobody could be let go there.'};
 const said=made.length+(made.length>1?' men':' man')+' of '+(team?'RED':'BLUE')+' let go at '+Math.round(h)+' m over the point, '+
  (kind==='line'?'on static lines':kind==='halo'?'in free fall':'to open high')+', with no aircraft: the hand\'s.';
 return{ok:true,made,said,height:h,air:{aircraft:[rec.id]}};
};
/* What a hand's drop or jump put in the air or on its way, taken back (undo): its aircraft off their runs; its loads
   still in the air, a vehicle under its canopies too; its men let go of where they hang or lie in their harnesses,
   and added to the edit's own men, who are then taken off as any edit's are. A load already down is the battle's:
   it stays, and that is said. */
P.adminAirBack=function(air     ,units       ){
 const state=this.airborne;if(!state||!air)return'';
 const ids=new Set(air.aircraft||[]),gone=new Set     (),hulls=new Set     ();
 /* loads: those it has still to put out go with it; those in the air, and one down that has not yet become an
    ammunition point, are taken up; one that has is the battle's crate and its rounds, and stays */
 let left=air.loads||0;
 for(const a of state.aircraft)if(ids.has(a.id)&&a.kind==='bundle')left-=a.remaining||0;
 state.aircraft=state.aircraft.filter((a     )=>!ids.has(a.id));
 if(state.loads)state.loads=state.loads.filter((r     )=>{
  if(!ids.has(r.from))return true;
  if(r.vehicle!=null)hulls.add(r.vehicle);
  else if(r.t&&this.thingRemove)this.thingRemove(r.t);
  if(!r.platform&&r.i!=null&&air.loads)left--;
  gone.add(r.id);
  return false;
 });
 for(const u of this.units)if((ids.has(u.aboard)||(u.jump&&ids.has(u.jump.from)))&&!units.includes(u))units.push(u);
 /* a vehicle it dropped: under its canopies, standing rigged, or driven off by the crew that came down after it */
 for(const v of this.vehicles||[]){
  if(v.editorRemoved||!(hulls.has(v.id)||(typeof v.id==='string'&&v.id.indexOf('drop-load-')===0&&units.some((u     )=>(v.rigged&&u.dropCrewFor===v.rigged.load)||(v.crew||[]).some((c     )=>c.unitId===u.id)))))continue;
  v.alive=false;v.hp=0;v.editorRemoved=true;v.path=[];
 }
 const down=air.loads?Math.max(0,left):0;
 for(const u of units){
  if(u.jump||u.inAir){u.inAir=false;u.jump=null;u.perchZ=0;u.z=0;u.rallyUntil=0;u.manual=false;}
  u.aboard=null;u.airborneReserve=false;gone.add(u.id);
 }
 /* (their places on the drop's own lists: the men still coming down, and the canopies left lying where they landed) */
 if(state.jumpers)state.jumpers=state.jumpers.filter((id     )=>!gone.has(id));
 if(state.cloth)state.cloth=state.cloth.filter((c     )=>!gone.has(c.id));
 return down?' ('+(down>1?down+' loads':'a load')+' already down: the crate and its rounds stay where they fell)':'';
};
/* A LOOSE THING, in any battle (the Lab's own tool, things.ts thingAdd): a sandbag, a crate, a heavy crate, a drum, or
   a shape made at random; `count` of them in a row a metre apart across the way they face; from `height` metres over
   the ground they are let fall. spec: { thing, x, y, count, rotation (degrees), height }
   (Each hand) and the shapes to be held at any point and thrown (solids.ts): a regular solid by name (tetra, cube, octa,
   dodeca, icosa) or one of the five ('solid'), a Kepler star (ssd, gsd, or 'star' for either), a stick or a branch. Each
   draws its size, wood and twigs from the battle's own seed and how many have been put down; spec.size (m, the farthest
   corner from its middle) and spec.mat ('wood', 'stone', 'steel') say them instead.
   (Small things in the hand) and what lies on a table (hand-props.ts): a ball, a bottle, a knife, a hatchet, and tables with
   a set laid out on them, by the words for them ('beer bottles', 'a table of knives') or 'table:<set>'. */
const SMALL=['ball','bottle','knife','hatchet'];
const CALLED=new Map([['balls','ball'],['juggling ball','ball'],['juggling balls','ball'],['bottles','bottle'],['beer bottle','bottle'],['beer bottles','bottle'],['knives','knife'],['hatchets','hatchet'],['tables','table']]);
const thingName=(w     )=>{
 const s=String(w||'crate').toLowerCase().trim().replace(/^(?:an?|the) /,''),T=/^(?:(juggling|mixed) tables?|tables? (?:of|with) (?:beer |regular )?(solids|bottles|knives))$/.exec(s);
 if(T)return'table:'+(T[1]==='juggling'?'juggle':T[1]||T[2]);
 return CALLED.get(s)||s;
};
/* Where n of them go, their middle at (x, y): in a row across the way they face, as far apart as they want (m). Tables stand side by side
   as stalls do, 0.8 m between them, a long side to whoever plays a man within 15 m, or else to the south. The line's ghost asks here
   too (spawn-line.ts), so it shows what will be made. -> [{x, y, yaw}] */
P.thingRow=function(k        ,n        ,x        ,y        ,yaw      ){
 const M=CinderDMath,tab=k.slice(0,5)==='table',gap=tab?2:k==='shape'?2.5:k==='branch'?2:SMALL.includes(k)?.4:1,L       =[];
 if(yaw==null){
  yaw=0;let u     =null,b=225;
  if(tab)for(const q of this.units)if(q.possessed&&q.alive){const d=(q.x-x)**2+(q.y-y)**2;if(d<b&&d>.04){b=d;u=q;}}
  if(u)yaw=M.atan2(x-u.x,u.y-y);
 }
 const dx=tab?M.cos(yaw):-M.sin(yaw),dy=tab?M.sin(yaw):M.cos(yaw);
 for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap;L.push({x:x+dx*o,y:y+dy*o,yaw});}
 return L;
};
P.adminThing=function(spec     ){
 spec=spec||{};
 if(this.inStep)return{error:'Only between steps.'};
 const cant=this.adminCan('thing');if(cant)return{error:cant};
 const k=thingName(spec.thing),x=+spec.x,y=+spec.y,n=clampA(Math.round(+spec.count||1),1,20),h=Math.max(0,+spec.height||0);
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||y<2||x>this.map.w-2||y>this.map.h-2)return{error:'Outside the map.'};
 const SOL=['tetra','cube','octa','dodeca','icosa'],STAR=['ssd','gsd'],shaped=k==='solid'||k==='star'||k==='stick'||k==='branch'||SOL.includes(k)||STAR.includes(k);
 const SM=S.propsModel,set=k.slice(0,6)==='table:'?k.slice(6):null,small=set!=null||SMALL.includes(k);
 if(k!=='shape'&&!shaped&&!['sandbag','crate','chest','drum','table'].includes(k)&&!(small&&(set==null||!SM||Object.keys(SM.sets).includes(set))))return{error:'No such loose thing. A sandbag, a crate, a chest, a drum, a shape, a regular solid (a tetrahedron, cube, octahedron, dodecahedron or icosahedron), a Kepler star, a stick, a branch, a ball, a beer bottle, a knife, a hatchet, a table, a juggling table, or a table of solids, bottles or knives.'};
 if(small&&(!this.propAdd||!SM||!SM.on))return{error:'No small things to hold in this battle.'};
 if(shaped&&(!this.solidAdd||!S.solidsModel||!S.solidsModel.on))return{error:'No shapes to hold in this battle.'};
 const things       =[],tables       =[],TD=S.thingsModel.density||{};
 for(const at of this.thingRow(k,n,x,y,spec.rotation!=null?(+spec.rotation||0)*Math.PI/180:null)){
  if(h>0)at.z=(this.heightAt?this.heightAt(at.x,at.y)||0:0)+h;
  let t     =null;
  if(set!=null){const r=this.propTable(at,set);if(r){tables.push(r);things.push(r.table,...r.things);}}
  else if(small)t=this.propAdd(k,at);
  else if(k==='shape'){
   if(!S.shapeRandom)return{error:'No shapes in this battle.'};
   this.shapesPlaced=(this.shapesPlaced||0)+1;
   const sh=S.shapeRandom(((this.operationSeed||1)*7919+this.shapesPlaced*104729)>>>0);
   t=this.thingAdd('hull',at,{parts:sh.parts,density:TD[sh.mat],mat:sh.mat,label:sh.label});
  }else if(shaped){
   /* each its own draw from the battle's seed and how many shapes have been put down before it (a hash, not the battle's
      dice: what is put down by hand takes nothing from the battle's own sequence) */
   this.heldShapesPlaced=(this.heldShapesPlaced||0)+1;
   const seed=((this.operationSeed||1)*7919+this.heldShapesPlaced*104729)>>>0;
   const rnd=(j        )=>{let q=(seed^Math.imul(j+1,0x9E3779B1))>>>0;q=Math.imul(q^(q>>>16),0x85ebca6b)>>>0;q=Math.imul(q^(q>>>13),0xc2b2ae35)>>>0;return((q^(q>>>16))>>>0)/4294967296;};
   if(k==='stick')t=this.stickAdd(seed,at,{len:.4+rnd(2)*.8,r:.01+rnd(3)*.015,twigs:rnd(4)<.4?1:0,green:rnd(5)<.3});
   else if(k==='branch')t=this.stickAdd(seed,at,{len:1.2+rnd(2)*1.4,r:.02+rnd(3)*.02,twigs:2+Math.floor(rnd(4)*3),green:rnd(5)<.6});
   else{
    const nm=k==='solid'?SOL[Math.floor(rnd(1)*5)]:k==='star'?STAR[Math.floor(rnd(1)*2)]:k,m=rnd(3);
    const size=+spec.size>0?clampA(+spec.size,.02,.5):STAR.includes(nm)?.07+rnd(2)*.08:.05+rnd(2)*.1;
    t=this.solidAdd(nm,at,{size,mat:spec.mat||(m<.7?'wood':m<.9?'stone':'steel')});
   }
  }else t=this.thingAdd(k,at);
  if(t)things.push(t);
 }
 if(!things.length)return{error:'No room for it there.'};
 const WORD     ={tetra:['tetrahedron','tetrahedra'],cube:['cube','cubes'],octa:['octahedron','octahedra'],dodeca:['dodecahedron','dodecahedra'],icosa:['icosahedron','icosahedra'],
  ssd:['small stellated dodecahedron','small stellated dodecahedra'],gsd:['great stellated dodecahedron','great stellated dodecahedra'],solid:['regular solid','regular solids'],
  star:['Kepler star','Kepler stars'],stick:['stick','sticks'],branch:['branch','branches'],chest:['heavy crate','heavy crates'],bottle:['beer bottle','beer bottles'],
  knife:['knife','knives'],hatchet:['hatchet','hatchets'],'table:juggle':['juggling table','juggling tables'],'table:mixed':['mixed table','mixed tables']};
 const w=WORD[k]||(set?['table of '+set,'tables of '+set]:[k,k+'s']),one=w[0],an=/^[aeiou]/i.test(one)?'An ':'A ',many=set!=null?tables.length:things.length;
 return{ok:true,made:[],things,tables,said:(many>1?many+' '+w[1]:an+one)+(h>0?', let fall from '+Math.round(h)+' m.':', there.')};
};
/* (At a word 7.373) A FIRE MISSION, by hand: the battle's own call for fire (fire-support.ts callForFire) on the point
   said, with its battery and its ranges, its observer and his radio, its ranging rounds and its time of flight; or one
   illumination round (flares.ts requestIllumination). It is the side's own mission, counted as any of its missions;
   the hand only lends one to a side that has none left (or has no such asset at all), and waives the wait between
   two. Everything else is the battle's and is refused in the battle's own words: no station able to observe, inside
   minimum range, a mission already running, the tubes busy. The side's own men inside the asset's danger distance
   refuse it too, unless the hand says danger close. It is not undone: its rounds are the battery's to fire.
   spec: { asset: 'mortar' | 'gun' | 'air' | 'illum', x, y, team, close } */
P.adminFire=function(spec     ){
 const team=+spec.team===1?1:0,x=+spec.x,y=+spec.y,kind=String(spec.asset||'mortar'),side=team?'RED':'BLUE';
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<1||y<1||x>this.map.w-1||y>this.map.h-1)return{error:'Outside the map.'};
 const at={x,y},grid=Math.round(x)+','+Math.round(y);
 if(kind==='illum'){
  const I=this.illum&&this.illum[team];
  if(!I||!this.requestIllumination)return{error:'No illumination in this battle.'};
  /* (the battle's own rule, said before it is asked: a round goes up over dark ground) */
  if(this.illuminationAt&&S.flareModel&&this.illuminationAt(at)>S.flareModel.lit)return{error:'That ground is lit already: an illumination round goes up over dark ground.'};
  const rounds=I.rounds,readyAt=I.readyAt;
  if(!(I.rounds>0))I.rounds=1;
  if(!(this.time>=I.readyAt))I.readyAt=this.time;
  const f=this.requestIllumination(team,at,'THE HAND');
  if(!f){I.rounds=rounds;I.readyAt=readyAt;return{error:'No illumination round went up: no tube is free to fire one.'};}
  return{ok:true,made:[],said:'One round of illumination for '+side+' over '+grid+'.'};
 }
 const A=S.supportAssets&&S.supportAssets[kind],s=this.support&&this.support[team];
 if(!s||!this.callForFire)return{error:'No fire support in this operation.'};
 if(!A)return{error:'No such asset: mortars, guns or air.'};
 const had=s.available[kind],readyAt=s.readyAt[kind];
 if(!(had>0))s.available[kind]=1;
 if(!(this.time>=readyAt))s.readyAt[kind]=this.time;
 const near=this.dangerClose?this.dangerClose(team,at,kind):null;
 const why=this.callForFire(team,kind,at,null,{force:!!spec.close,player:true});
 if(typeof why==='string'){
  /* refused: the side is as it was (an asset it never had is not left behind as a key) */
  if(had===undefined)delete s.available[kind];else s.available[kind]=had;
  if(readyAt===undefined)delete s.readyAt[kind];else s.readyAt[kind]=readyAt;
  return{error:why+(near&&!spec.close?' With "danger close" it is fired all the same.':'')};
 }
 const m=s.missions[s.missions.length-1],ob=m?this.unitById(m.observer):null;
 return{ok:true,made:[],said:A.label+' for '+side+' on '+grid+(ob?', observed by '+(ob.person&&ob.person.name||ob.name||'a man with a radio'):'')+
  (m?': the first of it in about '+Math.max(1,Math.round(m.nextAt-this.time))+' s':'')+(near&&spec.close?'. DANGER CLOSE: the side\'s own men are within '+A.danger+' m':'')+'.'};
};
/* THE WIND, by hand: the battle's one wind near the ground (sim.wind, which the grass, the smoke, the fires, the rounds
   and a canopy's last hundred and fifty metres read), set to a speed (m/s) and the way it blows FROM (a unit vector on
   the map: north is up, [0, -1]). Above that the air is still the battle's: the plain profile over this wind where the
   battle has no place on the atlas, the sky's own winds where it has, and that is said.
   spec: { speed, from: [dx, dy], gust } */
P.adminWind=function(spec     ){
 spec=spec||{};
 if(this.inStep)return{error:'Only between steps.'};
 const old=this.wind?{...this.wind}:null;
 if(spec.speed==null&&!spec.from){
  const w=old||{x:0,y:0,speed:0},sp=Math.hypot(w.x||0,w.y||0);
  return{ok:true,made:[],said:sp<.05?'The air is still.':'The wind is '+sp.toFixed(1)+' m/s from the '+windFrom(w.x,w.y)+'.'};
 }
 const sp=clampA(+spec.speed>=0?+spec.speed:old?Math.hypot(old.x||0,old.y||0):0,0,40);
 /* the way it blows from, as asked or as it was; with neither, from the west */
 let fx=-1,fy=0;
 if(Array.isArray(spec.from)&&(spec.from[0]||spec.from[1])){const l=Math.hypot(spec.from[0],spec.from[1]);fx=spec.from[0]/l;fy=spec.from[1]/l;}
 else if(old&&(old.x||old.y)){const l=Math.hypot(old.x,old.y);fx=-old.x/l;fy=-old.y/l;}
 const wx=-fx*sp,wy=-fy*sp;
 this.wind={dir:CinderDMath.atan2(wy,wx),speed:sp,x:wx,y:wy,gust:spec.gust!=null&&+spec.gust>=1?Math.min(2.5,+spec.gust):(old&&old.gust)||1.3};
 const placed=!!(this.atlas&&this.atlas.where);
 return{ok:true,made:[],wind:old||{dir:0,speed:0,x:0,y:0,gust:1.3},said:(sp<.05?'The air is still':'The wind is '+sp.toFixed(1)+' m/s from the '+windFrom(wx,wy))+
  (placed?' near the ground. Above 150 m this battle keeps its own sky\'s winds.':'.')};
};
/* the way a wind blows from, in words: the map's north is up (-y) */
const windFrom=(wx        ,wy        )        =>{
 const a=Math.atan2(-wx,wy)*180/Math.PI,names=['north','north east','east','south east','south','south west','west','north west'];
 return names[((Math.round(a/45)%8)+8)%8];
};
/* (6.3.1) Who a card is about, on this field: a man (or his id), a roster man by his campaign id, a person of the town
   by his register id; the man standing for him on the map (the vehicle, when he is riding in one), or why there is none.
   Read by the cards' INSPECT buttons (tactical-ui.js). */
P.personOnMap=function(ref     ){
 if(ref==null)return{why:'Nobody to find.'};
 let u=null,why='Not on this field.';
 const isMan=(o     )=>o&&typeof o==='object'&&!o.station&&o.x!=null&&(o.vitals||o.zombie||o.person||o.weapon!==undefined);
 if(isMan(ref))u=ref;
 else if(typeof ref==='number'||typeof ref==='string')u=this.entity(ref)||null;
 else if(typeof ref==='object'){
  if(ref.unitId!=null)u=this.entity(ref.unitId)||null;
  if(!u&&ref.campaignId!=null){
   const all=this.units.filter((x     )=>x.person&&x.person.campaignId===ref.campaignId);
   u=all.find((x     )=>!x.editorRemoved||x.mounted)||all[0]||null;
   if(!u)why='Not on this field: in the depot, or with another part of the formation.';
  }
  if(!u&&ref.pid!=null){
   u=this.units.find((x     )=>x.pid===ref.pid&&!x.editorRemoved)||null;
   if(!u&&this.infectedAll)for(const z of this.infectedAll())if(z.pid===ref.pid&&z.alive){u=z;break;}
   if(!u)why='Not on the map: a person of the town, at home or elsewhere in it (a row of its register).';
  }
 }
 if(!u)return{why};
 if(u.mounted&&u.embarkedUnit){
  const v=(this.vehicles||[]).find((x     )=>x.id===u.mounted);
  if(v&&!v.editorRemoved)return{unit:v,aboard:u,note:'He is in the '+(this.vehicleClass?this.vehicleClass(v).name:'vehicle')+': the vehicle is inspected.'};
  return{why:'Aboard something that is not on the map.'};
 }
 if(u.lifted)return{why:'Lifted off the field.'};
 if(u.editorRemoved)return{why:u.withdrawnOff?'Withdrawn off the field.':'No longer on the field.'};
 return{unit:u};
};
P.sandboxBlueprint=function(){return{version:1,seed:this.operationSeed,mapSize:this.map.w,environment:this.sandboxEnvironment,actions:this.sandboxActions};};
S.fromSandboxBlueprint=function(b     ){
 if(!b||b.version!==1||![120,180,240].includes(b.mapSize)||!Number.isInteger(b.seed)||b.seed<1||b.seed>99999999||!['barren','generated'].includes(b.environment)||
  !Array.isArray(b.actions)||b.actions.length>1500)throw Error('Invalid sandbox layout.');
 const old=S.settings;let s;
 try{
  S.settings={mode:'sandbox',mapSize:b.mapSize,environment:b.environment,squads:3};
  s=new S(b.seed);
  for(const a of b.actions){const error=s.sandboxApply(a);if(error)throw Error(error);}
 }finally{S.settings=old;}
 return s;
};
})();
