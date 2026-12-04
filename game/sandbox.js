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
 if(roles.includes(a.kind)||isVehicle){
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
  else if(vehicle){vehicle.alive=false;vehicle.hp=0;vehicle.editorRemoved=true;vehicle.path=[];}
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
const ADMIN={kinds:['walker','runner','bloater','pack','officer','sergeant','soldier','civilian','remove','gunshot','scream'],packMax:40,serial:0};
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
 if((kind==='walker'||kind==='runner'||kind==='bloater'||kind==='pack')&&!this.spawnInfected)return'No infected in this battle.';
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
 const e={what:what||r.said||'an edit',units:this.units.slice(mark.units),vehicles:(this.vehicles||[]).slice(mark.vehicles),
  squads:this.squads.slice(mark.squads),infected:(r.made||[]).filter((id     )=>Zb!=null&&typeof id==='number'&&id>=Zb),back:r.back||null,partial:!!r.partial};
 if(!e.units.length&&!e.vehicles.length&&!e.infected.length&&!e.back&&!e.partial)return;
 (this.adminUndos||(this.adminUndos=[])).push(e);
 if(this.adminUndos.length>200)this.adminUndos.shift();
};
P.adminUndo=function(){
 if(this.inStep)return{error:'Only between steps.'};
 const e=(this.adminUndos||[]).pop();
 if(!e)return{error:'Nothing to undo.'};
 /* Vehicles first, with no dismounting: their crews were made with them and go too. */
 for(const v of e.vehicles){if(v.police&&v.police.light)v.police.light.on=false;v.alive=false;v.hp=0;v.editorRemoved=true;v.path=[];}
 for(const u of e.units){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;u.path=[];u.mountTarget=null;}
 for(const id of e.infected){const z=this.zEntity?this.zEntity(id):null;if(z&&z.alive&&z.r!=null&&z.r>=0)this.Z.remove(z.r,'sandbox');}
 for(const q of e.squads)q.editorRemoved=true;
 const b=e.back;let lost='';
 if(b&&b.man){b.man.alive=b.alive;b.man.dead=b.dead;b.man.unmanned=b.unmanned;b.man.editorRemoved=false;}
 else if(b&&b.vehicle){b.vehicle.alive=b.alive;b.vehicle.hp=b.hp;b.vehicle.editorRemoved=false;}
 if(e.partial)lost=' (only what it made: the rest of what code changed stays)';
 if(CinderSim.menMoved)CinderSim.menMoved();
 this.resetCommandNet?.();
 (this.adminLog||(this.adminLog=[])).push({t:Math.round(this.time*10)/10,kind:'undo',what:e.what});
 return{ok:true,said:'Undone: '+e.what+lost,left:this.adminUndos.length};
};
P.adminSpawn=function(spec     ){
 const mark=this.adminMark(),r=this.adminSpawnNow(spec);
 if(r&&r.ok&&spec&&spec.kind!=='gunshot'&&spec.kind!=='scream')this.adminKeep(mark,r);
 return r;
};
P.adminSpawnNow=function(spec     ){
 spec=spec||{};
 const kind=spec.kind,x=+spec.x,y=+spec.y;
 if(this.inStep)return{error:'Only between steps.'};
 if(!ADMIN.kinds.includes(kind))return{error:'No such tool.'};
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
 if(kind==='walker'||kind==='runner'||kind==='bloater'||kind==='pack'){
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
