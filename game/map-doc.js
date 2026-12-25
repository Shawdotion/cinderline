/* GENERATED from src/map-doc.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The map document (The sand table 7.406): a battle's ground, and the situation on it, drawn by hand and kept as data.

   WHY. Every place the battle has is made by code: a district by its generator, a hall by its problem (arena.ts), a town
   by its grammar. To change one wall of the kill house was to change its source, and there was no way to say "this floor,
   but with a second door, and two of them on the roof side who wait until they hear a shot". Here a map is a plain
   record that a hand can draw (the sand table, sand-table.ts), a file can hold and a message can carry, and the battle
   makes itself from it (map-build.ts) with the makers it already has: a wall is the arena's wall, a house the
   district's, a river the waters', a section the company's. Nothing in here is a second model of anything.

   THE RECORD. {format, v, id, name, note, base, look, ground, items, sides, rule, style}
     base    what it stands on: {how:'floor', floor} an arena floor and its hall; {how:'open', w, h, edge} country of its
             own size; {how:'battle', settings, seed} any battle the game can make, changed on top
     look    {biome, time, weather, light, month}
     ground  {h: {s, nx, ny, d}} heights in centimetres on a grid of s metres (base64 of 16-bit numbers), {paint: [..]}
             the kinds of ground laid over it, in order (ground-kind.ts's names)
     items   what stands on it and who, in order, each {id, t, ...} (KIND below says what each kind keeps)
     sides   blue and red: {name, army, men, grade, arms, job}
     rule    how it is won: {how, side, at, need, secs, limit}

   It is JSON and nothing else, because the battle's settings are: the page, the battle's own thread and a run with no
   page at all are each handed the same settings and seed and must raise the same ground (ghost-thread.ts compares them).

   A MAP CAN COME FROM ANYWHERE (a file, a message), so S.mapClean makes a new record of what it knows and drops the
   rest: every number in its range, every name in its table, no list past its limit. The battle is only ever built from
   what that hands back.

   ROOMS ARE FOUND, NOT DRAWN (S.mapRooms). The battle's men clear a house by its plan: its rooms, which doors join
   which, where its windows are (cqc.ts). Asking a hand to draw the walls and then the plan of the same walls would be
   asking twice and getting two answers. So the walls are laid on a fine grid with every door taken as shut, the outside
   is flooded in from the edge, and whatever the flood cannot reach is a room; each opening then joins whatever lies on
   either side of it. */
(function(root     ){
'use strict';
const S=root.CinderSim&&root.CinderSim.Simulation;if(!S||!S.arenaApi)return;
const PAL=S.arenaPalette;
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;

/* ---- what a wall can be made of ------------------------------------------------------------------------------------
   Each with the battle's own material and strength for it: the arena's panels and barriers (arena.ts), a house's walls
   (district-gen.ts), the fixtures of the field (battlefield.ts S.fixtures). `look` is the arena's surface; a stuff
   without one is drawn by its material, as a district's walls are, in its own brick (`bond`, metres along and up) and
   colour (`tint`, over the country's masonry) where it says them. hp is a wall's; one that a round comes through keeps
   the figure its own maker gives it. */
const STUFF     ={
 panel:{label:'Hall panel',material:'concrete',hp:9000,h:2.6,th:.2,look:'panel',tint:PAL.wall,note:'The arena\'s own. Nothing comes through it.'},
 barrier:{label:'Low barrier',material:'concrete',hp:9000,h:1.05,th:.35,look:'barrier',tint:PAL.barrier,note:'Waist high: fire over it, go over it.'},
 steel:{label:'Steel plate',material:'steel',hp:9000,h:1.15,th:.12,look:'steel',tint:PAL.steel,note:'Bonded steel. Stops a round, takes a stroke.'},
 brick:{label:'Brick',material:'brick',hp:300,h:2.8,th:.4,tint:'#d68079',bond:[.24,.11],note:'A house\'s outer wall. A cannon opens it.'},
 block:{label:'Concrete',material:'concrete',hp:420,h:2.8,th:.35,note:'Poured. Harder than brick.'},
 timber:{label:'Timber',material:'wood',hp:60,h:2.4,th:.16,note:'Hides a man; does not save him.'},
 stud:{label:'Plasterboard',material:'frame',hp:50,h:2.6,th:.14,partition:true,note:'A partition. Rounds go straight through.'},
 low:{label:'Garden wall',material:'brick',hp:200,h:1.1,th:.35,fixture:'lowwall',tint:'#d68079',bond:[.24,.11],note:'Brick, to kneel behind.'},
 stone:{label:'Drystone',material:'stone',hp:260,h:1.2,th:.55,fixture:'drystone',note:'A field wall.'},
 sandbags:{label:'Sandbags',material:'sand',hp:220,h:1,th:.7,fixture:'sandbags',note:'Stops rifle fire, and goes up in minutes.'},
 bund:{label:'Earth bank',material:'sand',hp:900,h:1.3,th:2.2,fixture:'bund',note:'Pushed-up earth.'},
 fence:{label:'Board fence',material:'wood',hp:40,h:1.8,th:.1,fixture:'fence',shape:'boards',note:'Hides, and no more.'},
 hedge:{label:'Hedge',material:'hedge',hp:60,h:1.7,th:.9,fixture:'hedge',note:'Hides, and a vehicle drives through it.'}
};
S.mapStuff=STUFF;

/* ---- what stands on the ground on its own -------------------------------------------------------------------------
   Sizes, material and strength are what the battle's generators give the same thing (measured off their own battles:
   containers, boulders, hay, logs, crates, sheds), and S.fixtures for the field's. `cap` as S.fixtures' own rows. */
const PROPS     ={
 crates:{label:'Crates',w:1.6,d:1.6,h:1.3,material:'wood',hp:90,fixture:'crates',of:'cover'},
 barrier:{label:'Road barrier',w:3,d:.6,h:.85,material:'concrete',hp:700,fixture:'barrier',of:'cover'},
 sandbags:{label:'Sandbags',w:3,d:.7,h:1,material:'sand',hp:220,fixture:'sandbags',of:'cover'},
 barricade:{label:'Barricade',w:3,d:.6,h:1.5,material:'wood',hp:100,fixture:'barricade',of:'cover'},
 hedgehog:{label:'Hedgehog',w:2,d:2,h:1.7,material:'steel',hp:300,fixture:'hedgehog',of:'cover'},
 container:{label:'Container',w:6,d:2.4,h:2.6,material:'steel',hp:600,fixture:'container',of:'cover'},
 rubble:{label:'Rubble heap',w:2.9,d:2.4,h:1.1,material:'concrete',hp:400,fixture:'rubble',of:'cover'},
 boulder:{label:'Boulder',w:2,d:1.8,h:1.7,material:'concrete',hp:900,fixture:'boulder',of:'country'},
 log:{label:'Log',w:4,d:.7,h:.6,material:'wood',hp:120,fixture:'log',of:'country'},
 hay:{label:'Hay',w:2.2,d:1.6,h:1.5,material:'wood',hp:40,fixture:'hay',of:'country'},
 woodpile:{label:'Woodpile',w:2.6,d:.9,h:1.4,material:'wood',hp:160,fixture:'woodpile',of:'country'},
 well:{label:'Well',w:1.6,d:1.6,h:1,material:'concrete',hp:400,fixture:'well',of:'country'},
 cart:{label:'Cart',w:2.6,d:1.4,h:1.2,material:'wood',hp:80,fixture:'cart',of:'country'},
 shed:{label:'Shed',w:2.6,d:2.2,h:2.4,material:'wood',hp:90,fixture:'shed',of:'country'},
 bench:{label:'Bench',w:1.8,d:.6,h:.85,material:'wood',hp:30,fixture:'bench',of:'street'},
 bin:{label:'Bin',w:.6,d:.6,h:.9,material:'steel',hp:40,fixture:'bin',of:'street'},
 bollard:{label:'Bollard',w:.3,d:.3,h:.9,material:'steel',hp:300,fixture:'bollard',of:'street'},
 kiosk:{label:'Kiosk',w:2.2,d:1.8,h:2.5,material:'wood',hp:80,fixture:'kiosk',of:'street'},
 stall:{label:'Market stall',w:2.6,d:1.4,h:2.3,material:'wood',hp:50,fixture:'stall',of:'street'},
 monument:{label:'Monument',w:2.4,d:2.4,h:4.2,material:'concrete',hp:2000,fixture:'monument',of:'street'},
 garage:{label:'Garage',w:3.2,d:5.8,h:2.6,material:'concrete',hp:420,fixture:'garage',of:'street'},
 tank:{label:'Fuel tank',w:4.6,d:2.2,h:2.4,material:'steel',hp:260,fixture:'fuel tank',of:'works'},
 silo:{label:'Silo',w:4,d:4,h:9,material:'steel',hp:700,fixture:'silo',of:'works'},
 wagon:{label:'Rail wagon',w:12,d:2.9,h:3.4,material:'steel',hp:700,fixture:'wagon',of:'works'},
 machine:{label:'Machine',w:2.2,d:1.4,h:1.6,material:'steel',hp:320,furniture:'machine',of:'works'},
 pallet:{label:'Pallet load',w:1.2,d:1.2,h:.9,material:'wood',hp:60,furniture:'pallet',of:'works'},
 barrel:{label:'Barrel',w:.6,d:.6,h:.9,material:'steel',hp:60,furniture:'barrel',of:'works'},
 emplacement:{label:'Gun position',w:4,d:.8,h:1.1,material:'sand',hp:320,fixture:'emplacement',of:'war'},
 searchlight:{label:'Searchlight',w:1.1,d:.9,h:1.75,material:'steel',hp:9,fixture:'searchlight',of:'war'},
 aidpost:{label:'Aid post',w:2.5,d:2.5,h:2,material:'wood',hp:140,fixture:'aidpost',of:'war'},
 table:{label:'Table',w:1.6,d:.9,h:.78,material:'wood',hp:60,furniture:'table',of:'room'},
 desk:{label:'Desk',w:1.6,d:.8,h:.76,material:'wood',hp:60,furniture:'desk',of:'room'},
 cabinet:{label:'Cabinet',w:1,d:.5,h:1.9,material:'wood',hp:70,furniture:'cabinet',of:'room'},
 sofa:{label:'Sofa',w:2,d:.9,h:.85,material:'wood',hp:50,furniture:'sofa',of:'room'},
 bunk:{label:'Bunk',w:2,d:.9,h:1.7,material:'steel',hp:80,furniture:'bunk',of:'room'},
 stove:{label:'Stove',w:.8,d:.7,h:.9,material:'steel',hp:160,furniture:'stove',of:'room'},
 rack:{label:'Rack',w:2,d:.6,h:2,material:'steel',hp:140,furniture:'rack',of:'room'},
 counter:{label:'Counter',w:2.4,d:.7,h:1.05,material:'wood',hp:80,furniture:'counter',of:'room'},
 safe:{label:'Safe',w:.8,d:.8,h:1.4,material:'steel',hp:2000,furniture:'safe',of:'room'}
};
S.mapProps=PROPS;

/* ---- who a group is ------------------------------------------------------------------------------------------------
   By the roles the battle makes men of (modes.ts newInfantry; arsenal.js's rows), in the order they are made. A group
   of more men than its list goes round it again after the first (a section has one gunner to every four or five). */
/* `lead`: which of them leads it, where that is not the senior man. The leader has the radio, and its handset takes both his
   hands for the nine seconds of a report: in a team about one weapon it is not the man on the weapon who has it. */
const WHO     ={
 rifles:{label:'Riflemen',roles:['RIFLE'],n:4},
 section:{label:'A section',roles:['RIFLE','MG','RIFLE','RIFLE','MEDIC','RIFLE','AT','RIFLE'],n:8},
 fireteam:{label:'A fire team',roles:['RIFLE','MG','RIFLE','GRENADIER'],n:4},
 gun:{label:'Machine gun team',roles:['MG','RIFLE'],n:2,lead:1},
 antitank:{label:'Anti-tank team',roles:['AT','RIFLE'],n:2,lead:1},
 sniper:{label:'Sniper pair',roles:['SNIPER','SCOUT'],n:2,lead:1},
 marksman:{label:'Marksman',roles:['MARKSMAN'],n:1},
 breachers:{label:'Breachers',roles:['BREACHER','ENGINEER','RIFLE','RIFLE'],n:4},
 scouts:{label:'Scouts',roles:['SCOUT'],n:2},
 sappers:{label:'Sappers',roles:['ENGINEER'],n:3},
 pistols:{label:'Pistols only',roles:['PISTOL'],n:2},
 medics:{label:'Medics',roles:['MEDIC'],n:2}
};
S.mapWho=WHO;
const ROLES=()=>new Set(['RIFLE','MG','AT','MARKSMAN','SCOUT','MEDIC','ENGINEER',...Object.keys(S.roleArsenal||{})]);

/* what a side, or a group on its own, is told to do (map-build.ts gives each its task from the battle's own list) */
const JOBS     ={
 seek:{label:'Find them and fight',at:null},
 hold:{label:'Hold where they stand',at:null},
 clear:{label:'Clear a building',at:'plan'},
 take:{label:'Take a place and keep it',at:'goal'},
 cross:{label:'Get to a place',at:'goal'},
 patrol:{label:'Walk a route',at:'path'},
 still:{label:'Stand still (a target)',at:null}
};
S.mapJobs=JOBS;
/* how it is won. `side` is whose it is; `at` the goal or the building it is read at */
const RULES     ={
 last:{label:'Last side standing',at:false,note:'The side with nobody left able to fight has lost. Time up is a draw.'},
 hold:{label:'Hold it until time',at:true,note:'One side wins if any of it still stands in the place when time is up.'},
 take:{label:'Take it',at:true,note:'One side wins once it stands in the place, with none of the other in it, for so long.'},
 cross:{label:'Get across',at:true,note:'One side wins once every man it has on his feet is in the place.'},
 last_out:{label:'Outlast',at:false,note:'One side wins if any of it still stands when time is up.'},
 none:{label:'No end',at:false,note:'It runs until you stop it.'}
};
S.mapRules=RULES;
/* what sets off a group that waits, and what brings on one that is not there yet */
const WAKES     ={
 time:{label:'after so many seconds'},
 shot:{label:'at the first shot'},
 seen:{label:'once their side has seen one of the others'},
 near:{label:'once one of the others comes near'},
 zone:{label:'once one of the others is in a place'},
 down:{label:'once their side has lost so many'}
};
S.mapWakes=WAKES;

/* ---- a map's limits ------------------------------------------------------------------------------------------------ */
const LIM=S.mapLimits={items:6000,men:400,vehicles:24,points:400,open:60,paint:2000,min:24,max:2000,floor:-30,top:120,text:240};

/* ---- cleaning ---------------------------------------------------------------------------------------------------------
   Each maker below takes what it was given and hands back a new record with only what it knows, or null where there is
   nothing to keep. Numbers are held in their ranges and not rounded: a map taken from an arena problem is built to the
   same figures as the problem itself. */
const isO=(v     )=>!!v&&typeof v==='object'&&!Array.isArray(v);
const num=(v     ,a        ,b        ,d        )=>{const n=typeof v==='number'?v:typeof v==='string'&&v.trim()!==''?Number(v):NaN;return Number.isFinite(n)?clamp(n,a,b):d;};
const int=(v     ,a        ,b        ,d        )=>Math.round(num(v,a,b,d));
const str=(v     ,n        )=>typeof v==='string'?v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').slice(0,n):'';
const idOf=(v     )=>typeof v==='string'&&/^[\w.-]{1,32}$/.test(v)?v:null;
const col=(v     )=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;
const has=(T     ,k     )=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(T,k);
const pts=(v     ,least        )=>{if(!Array.isArray(v))return null;const out            =[];
 for(const q of v.slice(0,LIM.points)){const x=Array.isArray(q)?q[0]:q&&q.x,y=Array.isArray(q)?q[1]:q&&q.y;if(typeof x==='number'&&typeof y==='number'&&Number.isFinite(x)&&Number.isFinite(y))out.push([clamp(x,-50,LIM.max+50),clamp(y,-50,LIM.max+50)]);}
 return out.length>=least?out:null;};
const at=(i     )=>({x:num(i.x,-50,LIM.max+50,0),y:num(i.y,-50,LIM.max+50,0)});
const side=(v     )=>+v===1?1:0;
const put=(o     ,k        ,v     )=>{if(v!==null&&v!==undefined&&v!==false)o[k]=v;};

const HOWS     ={door:1,gap:1,window:1,port:1};
function opening(q     ,L        ){
 if(!isO(q))return null;
 const how=has(HOWS,q.how)?q.how:'door',w=num(q.w,.3,40,how==='window'?1.6:how==='port'?.8:1.2),s=num(q.s,0,L,L/2),o     ={s,w,how};
 if(how==='window'||how==='port'){o.sill=num(q.sill,0,6,how==='port'?1.1:.95);o.head=num(q.head,.2,8,how==='port'?1.5:2.05);if(o.head<=o.sill)o.head=o.sill+.3;if(q.glass===true)o.glass=true;}
 else if(q.top!=null)o.top=num(q.top,1.9,8,2.15);
 return o;
}
/* The line a road, a river or a trench is really laid along: its points as they are, or a curve through them (Catmull and
   Rom's), a point every few metres, so that a road drawn with four clicks bends as a road does. */
S.mapLine=(it     )=>{
 const p=it.p;if(!it.curve||p.length<3)return p;
 const out            =[],step=clamp((it.w||4)*.8,2.5,8),at=(i        )=>p[i<0?0:i>=p.length?p.length-1:i];
 for(let i=0;i+1<p.length;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let k=0;k<n;k++){const t=k/n,f=(q        )=>b[q]+.5*t*(c[q]-a[q]+t*(2*a[q]-5*b[q]+4*c[q]-d[q]+t*(3*(b[q]-c[q])+d[q]-a[q])));out.push([Math.round(f(0)*100)/100,Math.round(f(1)*100)/100]);}}
 out.push([p[p.length-1][0],p[p.length-1][1]]);return out;};
S.mapLen=(p            ,closed          )=>{let L=0;for(let i=0;i+1<p.length;i++)L+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(closed)L+=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1]);return L;};
function jobOf(q     ){
 if(!isO(q))return null;
 const how=has(JOBS,q.how)?q.how:'seek',o     ={how};
 put(o,'at',idOf(q.at));put(o,'path',pts(q.path,1));if(q.loop===true)o.loop=true;
 if(q.pace==='walk'||q.pace==='run'||q.pace==='sneak')o.pace=q.pace;
 if(isO(q.wake)&&has(WAKES,q.wake.how)){const w     ={how:q.wake.how,n:num(q.wake.n,0,36000,q.wake.how==='near'?20:q.wake.how==='down'?1:10)};put(w,'at',idOf(q.wake.at));o.wake=w;}
 return o;
}
/* a plan's rooms and doors as drawn by whoever made it: an arena problem's own, or a house's drawn on the table */
const RK=/^[a-z][a-z ]{0,23}$/;
function roomsOf(v     ){if(!Array.isArray(v))return null;const out       =[];
 for(const r of v.slice(0,200)){if(!isO(r))continue;const x0=num(r.x0,-50,LIM.max+50,NaN),y0=num(r.y0,-50,LIM.max+50,NaN),x1=num(r.x1,-50,LIM.max+50,NaN),y1=num(r.y1,-50,LIM.max+50,NaN);
  if(!(x1-x0>.8&&y1-y0>.8))continue;const o     ={x0,y0,x1,y1};if(typeof r.kind==='string'&&RK.test(r.kind))o.kind=r.kind;out.push(o);}
 return out.length?out:null;}
function doorsOf(v     ,n        ,glass          ){if(!Array.isArray(v))return[];const out       =[];
 for(const d of v.slice(0,400)){if(!isO(d))continue;const axis=d.axis==='v'?'v':'h',o     ={axis,x:num(d.x,-50,LIM.max+50,0),y:num(d.y,-50,LIM.max+50,0),w:num(d.w,.5,12,1.2)};
  if(glass){o.room=int(d.room,-1,n-1,0);put(o,'sill',d.sill!=null?num(d.sill,0,6,.95):null);put(o,'head',d.head!=null?num(d.head,.2,8,2.05):null);}
  else{const r=Array.isArray(d.rooms)?d.rooms:[0,-1];o.rooms=[int(r[0],-1,n-1,0),int(r[1],-1,n-1,-1)];if(o.rooms[1]<0||d.exterior===true)o.exterior=true;}
  out.push(o);}
 return out;}

const HOUSES=['house','apartment','office','school','factory','warehouse','station','church','courtyard'];
S.mapHouses=HOUSES;
const HMAT     ={brick:1,concrete:1,wood:1,frame:1,steel:1};
const TREES=()=>S.treeModel&&S.treeModel.kinds?Object.keys(S.treeModel.kinds):['broadleaf'];
const SURF     ={asphalt:1,setts:1,gravel:1,concrete:1,dirt:1};
const PATCH     ={mud:'Mud',rubble:'Rubble',grove:'Undergrowth'};
S.mapPatches=PATCH;
/* the loose things a man can take up (things.ts), and the lamps (power.ts) */
const THINGS     =S.mapThings={chest:'Chest',crate:'Crate',stores:'Stores box',ammo:'Ammunition box',jerrycan:'Jerrycan',sandbag:'Filled sandbag',drum:'Drum',carton:'Carton',pack:'Pack',chair:'Chair',stick:'Stick'};
const LAMPS     =S.mapLamps={work:'Work lamp',flood:'Floodlight',street:'Street lamp',room:'Room lamp'};

/* what each kind of item keeps; the order of a map's items is the order they are built in */
const KIND     ={
 wall(i     ){const p=pts(i.p,2);if(!p)return null;const k=has(STUFF,i.stuff)?i.stuff:'panel',D=STUFF[k],closed=i.closed===true&&p.length>2;
  const o     ={t:'wall',p,stuff:k,h:num(i.h,.15,14,D.h),th:num(i.th,.03,6,D.th)};if(closed)o.closed=true;
  put(o,'z',i.z?num(i.z,0,14,0):null);put(o,'tint',col(i.tint));put(o,'look',i.look==='panelBlue'||i.look==='panelRed'?i.look:null);put(o,'hp',i.hp!=null?num(i.hp,5,1e7,D.hp):null);
  put(o,'b',idOf(i.b));if(i.nc===true)o.nc=true;
  const L=S.mapLen(p,closed),open=Array.isArray(i.open)?i.open.slice(0,LIM.open).map((q     )=>opening(q,L)).filter(Boolean).sort((a     ,b     )=>a.s-b.s):[];
  if(open.length)o.open=open;return o;},
 block(i     ){const k=has(STUFF,i.stuff)?i.stuff:'barrier',D=STUFF[k],o     ={t:'block',...at(i),w:num(i.w,.05,80,2),d:num(i.d,.05,80,.6),h:num(i.h,.1,30,1.1),yaw:num(i.yaw,-1e3,1e3,0),stuff:k};
  put(o,'z',i.z?num(i.z,0,20,0):null);put(o,'tint',col(i.tint));put(o,'hp',i.hp!=null?num(i.hp,5,1e7,D.hp):null);put(o,'b',idOf(i.b));return o;},
 prop(i     ){if(!has(PROPS,i.k))return null;const D=PROPS[i.k],o     ={t:'prop',k:i.k,...at(i),yaw:num(i.yaw,-1e3,1e3,0)};
  if(i.s!=null&&num(i.s,.4,3,1)!==1)o.s=num(i.s,.4,3,1);put(o,'z',i.z?num(i.z,0,20,0):null);put(o,'tint',col(i.tint));if(i.hp!=null)o.hp=num(i.hp,5,1e7,D.hp);return o;},
 car(i     ){const o     ={t:'car',...at(i),yaw:num(i.yaw,-1e3,1e3,0)};put(o,'tint',col(i.tint));return o;},
 house(i     ){const kind=HOUSES.includes(i.kind)?i.kind:'house',o     ={t:'house',...at(i),w:int(i.w,4,80,10),d:int(i.d,4,80,8),kind,stuff:has(HMAT,i.stuff)?i.stuff:'brick',storeys:int(i.storeys,1,5,1),seed:int(i.seed,0,1e9,1),front:'nsew'.includes(i.front)&&String(i.front).length===1?i.front:'s'};
  if(i.ruin===true)o.ruin=true;const r=roomsOf(i.rooms);if(r){o.rooms=r;o.doors=doorsOf(i.doors,r.length);o.windows=doorsOf(i.windows,r.length,true);}return o;},
 /* a building's plan over walls drawn on the table: its kind, whether it has a roof, and the plan where one is given */
 plan(i     ){const o     ={t:'plan',...at(i),w:num(i.w,1,200,8),d:num(i.d,1,200,8),kind:typeof i.kind==='string'&&RK.test(i.kind)?i.kind:'house'};if(i.roof===true)o.roof=true;
  if(i.raw===true){o.raw=true;put(o,'of',i.of!=null?int(i.of,0,4294967295,0):null);const r=roomsOf(i.rooms);if(r){o.rooms=r;o.doors=doorsOf(i.doors,r.length);}}return o;},
 tree(i     ){const T=TREES();return{t:'tree',...at(i),k:T.includes(i.k)?i.k:T[0],seed:int(i.seed,0,1e9,1)};},
 wood(i     ){const T=TREES(),o     ={t:'wood',...at(i),r:num(i.r,2,200,12),seed:int(i.seed,0,1e9,1),dens:num(i.dens,.1,3,1)};if(T.includes(i.k))o.k=i.k;return o;},
 bush(i     ){return{t:'bush',...at(i),r:num(i.r,.3,6,1.2),h:num(i.h,.3,4,1.6)};},
 road(i     ){const p=pts(i.p,2);if(!p)return null;const o     ={t:'road',p,w:num(i.w,1.5,30,6)};if(i.track===true)o.track=true;else o.surface=has(SURF,i.surface)?i.surface:'asphalt';if(i.pave>0)o.pave=num(i.pave,.5,8,2);if(i.curve===true)o.curve=true;return o;},
 river(i     ){const p=pts(i.p,2);if(!p)return null;const o     ={t:'river',p,w:num(i.w,3,120,14),depth:num(i.depth,.3,8,2)};
  const f=(v     )=>Array.isArray(v)?v.slice(0,12):[];
  const fords=f(i.fords).map((q     )=>num(isO(q)?q.s:q,0,1,NaN)).filter((n        )=>n===n);if(fords.length)o.fords=fords;
  const br=f(i.bridges).filter(isO).map((q     )=>({s:num(q.s,0,1,.5),w:num(q.w,1.5,20,6)}));if(br.length)o.bridges=br;if(i.curve===true)o.curve=true;return o;},
 trench(i     ){const p=pts(i.p,2);if(!p)return null;return{t:'trench',p,w:num(i.w,.8,8,1.4),depth:num(i.depth,.4,4,1.7),...(i.parapet===false?{parapet:false}:null),...(i.curve===true?{curve:true}:null)};},
 crater(i     ){return{t:'crater',...at(i),r:num(i.r,.8,20,3),h:num(i.h,.2,6,1)};},
 hill(i     ){return{t:'hill',...at(i),r:num(i.r,2,900,30),h:num(i.h,-30,120,3)};},
 patch(i     ){return{t:'patch',...at(i),r:num(i.r,1,120,6),k:has(PATCH,i.k)?i.k:'mud'};},
 thing(i     ){return has(THINGS,i.k)?{t:'thing',...at(i),k:i.k,yaw:num(i.yaw,-1e3,1e3,0)}:null;},
 lamp(i     ){const o     ={t:'lamp',...at(i),k:has(LAMPS,i.k)?i.k:'work',yaw:num(i.yaw,-1e3,1e3,0)};if(i.z!=null)o.z=num(i.z,.3,30,3);put(o,'colour',col(i.colour));if(i.on===false)o.on=false;return o;},
 wire(i     ){const p=pts(i.p,2);if(!p)return null;const o     ={t:'wire',p,side:i.side==null||i.side===-1?-1:side(i.side)};
  const g=Array.isArray(i.gaps)?i.gaps.slice(0,12).map((q     )=>num(q,0,1,NaN)).filter((n        )=>n===n):[];if(g.length)o.gaps=g;return o;},
 mines(i     ){return{t:'mines',...at(i),yaw:num(i.yaw,-1e3,1e3,0),w:num(i.w,3,200,24),d:num(i.d,2,80,8),n:int(i.n,1,400,20),side:i.side==null||i.side===-1?-1:side(i.side),marked:i.marked===true,tank:num(i.tank,0,1,0)};},
 men(i     ){const who=has(WHO,i.who)?i.who:'rifles',R=ROLES(),o     ={t:'men',...at(i),yaw:num(i.yaw,-1e3,1e3,0),side:side(i.side),who,n:int(i.n,1,60,WHO[who].n)};
  const roles=Array.isArray(i.roles)?i.roles.filter((r     )=>R.has(r)).slice(0,60):[];if(roles.length)o.roles=roles;
  o.form=i.form==='file'||i.form==='loose'||i.form==='ring'?i.form:'line';o.gap=num(i.gap,.8,20,2);
  if(has(S.arenaGrades,i.grade))o.grade=i.grade;if(has(S.arenaArms,i.arms))o.arms=i.arms;
  if(i.stance==='stand'||i.stance==='crouch'||i.stance==='prone')o.stance=i.stance;if(i.roe==='hold'||i.roe==='free')o.roe=i.roe;
  put(o,'job',jobOf(i.job));
  if(isO(i.late)&&has(WAKES,i.late.how)){const w     ={how:i.late.how,n:num(i.late.n,0,36000,10)};put(w,'at',idOf(i.late.at));o.late=w;}
  return o;},
 vehicle(i     ){const T=S.vehicleClasses||{};if(!has(T,i.k))return null;const o     ={t:'vehicle',...at(i),yaw:num(i.yaw,-1e3,1e3,0),side:side(i.side),k:i.k};put(o,'job',jobOf(i.job));if(i.empty===true)o.empty=true;return o;},
 start(i     ){return{t:'start',...at(i),w:num(i.w,1.5,300,6),d:num(i.d,1.5,300,8),side:side(i.side)};},
 goal(i     ){const o     ={t:'goal',...at(i),w:num(i.w,1,300,8),d:num(i.d,1,300,8)};put(o,'tint',col(i.tint));return o;},
 text(i     ){const s=str(i.s,LIM.text);return s?{t:'text',...at(i),s}:null;},
 /* on a battle's own ground: something of that battle's taken away, named by where it stands and how big it is */
 gone(i     ){const k=['object','tree','building','man','vehicle','bush'].includes(i.k)?i.k:null;return k?{t:'gone',k,...at(i),...(i.w!=null?{w:num(i.w,0,2000,1),d:num(i.d,0,2000,1)}:null)}:null;}
};
S.mapKinds=Object.keys(KIND);
const FALLS=new Set(['wall','block','prop','tree']);
/* one item made good, with what every kind may carry: its name, the group it is of, how often it is there, its lock */
const whole=(i     ,id        )=>{
 if(!isO(i)||!has(KIND,i.t))return null;const q=KIND[i.t](i);if(!q)return null;
 const r     ={id,...q};put(r,'g',idOf(i.g));if(typeof i.n==='string'&&q.t!=='men'&&q.t!=='mines')put(r,'n',str(i.n,40)||null);if((q.t==='men'||q.t==='mines')&&typeof i.name==='string')put(r,'name',str(i.name,40)||null);
 if(typeof i.odds==='number'&&i.odds<1&&i.odds>=0)r.odds=i.odds;if(i.lock===true)r.lock=true;
 if(FALLS.has(q.t)&&typeof i.falls==='number'&&i.falls>0)r.falls=num(i.falls,.1,14400,0);   // (falling-covers.ts: when it goes down through the floor, s)
 return r;};
S.mapItem=(i     )=>whole(i,idOf(i&&i.id)||'i0');

/* heights: 16-bit centimetres, base64. Read once a map; the same bytes on every side of the battle. */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
S.mapPackHeights=(a                   )=>{let out='';const n=a.length*2,by=(i        )=>{const v=(a[i>>1]|0)&0xffff;return i&1?v>>8:v&255;};
 for(let i=0;i<n;i+=3){const x=by(i),y=i+1<n?by(i+1):0,z=i+2<n?by(i+2):0;out+=B64[x>>2]+B64[(x&3)<<4|y>>4]+(i+1<n?B64[(y&15)<<2|z>>6]:'=')+(i+2<n?B64[z&63]:'=');}
 return out;};
S.mapReadHeights=(s        ,n        )=>{const out=new Int16Array(n),b=new Uint8Array(n*2);let k=0,acc=0,bits=0;
 for(let i=0;i<s.length&&k<b.length;i++){const v=B64.indexOf(s[i]);if(v<0)continue;acc=acc<<6|v;bits+=6;if(bits>=8){bits-=8;b[k++]=acc>>bits&255;}}
 for(let i=0;i<n;i++)out[i]=(b[2*i]|b[2*i+1]<<8)<<16>>16;return out;};

const PAINT=()=>S.groundKinds||{};
const cleanBase=(b     )=>{
 if(isO(b)&&b.how==='open')return{how:'open',w:int(b.w,LIM.min,LIM.max,120),h:int(b.h,LIM.min,LIM.max,120),edge:b.edge==='walls'?'walls':'open'};
 if(isO(b)&&b.how==='battle'&&isO(b.settings)){const st     ={};
  /* the settings as the setup screen makes them: plain values one or two deep, and never a map inside a map */
  for(const k of Object.keys(b.settings).slice(0,120)){const v=b.settings[k];if(k==='map'||k==='__proto__'||typeof v==='function')continue;try{const j=JSON.stringify(v);if(j!==undefined&&j.length<20000)st[k]=JSON.parse(j);}catch(e){}}
  return{how:'battle',settings:st,seed:int(b.seed,0,4294967295,1),label:str(b.label,60),men:b.men==='mine'?'mine':'theirs'};}
 const F=S.arenaFloors,o     ={how:'floor',floor:isO(b)&&has(F,b.floor)?b.floor:'cell'},dp=isO(b)?num(b.deep,.3,1,1):1;if(dp!==1)o.deep=dp;return o;};   // (deep: how deep it is as a part of its width, arena.ts)
const sideOf=(q     ,t        )=>{q=isO(q)?q:{};const o     ={name:str(q.name,24)||(t?'Red':'Blue'),army:S.factions&&has(S.factions,q.army)?q.army:'baseline',men:int(q.men,0,40,3),
 grade:has(S.arenaGrades,q.grade)?q.grade:'regular',arms:has(S.arenaArms,q.arms)?q.arms:'rifles',job:jobOf(q.job)||{how:'seek'}};return o;};

S.mapBlank=function(base      ,name         ){
 return S.mapClean({format:'cinderline-map',v:1,name:name||'A new map',base:base||{how:'floor',floor:'cell'},look:{},ground:{},items:[],sides:[{},{}],rule:{}});
};
/* A map's record made good: what is known and in range, in a new record; `lost` counts what was dropped, for a hand that
   wrote it in the code tab and wants to know. */
S.mapClean=function(d     ){
 d=isO(d)?d:{};
 const o     ={format:'cinderline-map',v:1,id:idOf(d.id)||'map',name:str(d.name,60)||'A map',note:str(d.note,1200),base:cleanBase(d.base)};
 const L=isO(d.look)?d.look:{},E=S.environmentOptions||{timeOfDay:{day:1},weather:{CLEAR:1}},B=root.CinderBiomes||S.biomes||{};
 o.look={biome:has(B,L.biome)?L.biome:'summer',time:has(E.timeOfDay,L.time)?L.time:'day',weather:has(E.weather,L.weather)?L.weather:'CLEAR'};
 if(L.month>=1&&L.month<=12)o.look.month=int(L.month,1,12,7);
 if(L.lights==='dim'||L.lights==='off')o.look.lights=L.lights;
 const G=isO(d.ground)?d.ground:{};o.ground={};
 if(isO(G.h)&&typeof G.h.d==='string'){const s=num(G.h.s,.5,16,2),nx=int(G.h.nx,2,1100,2),ny=int(G.h.ny,2,1100,2);if(nx*ny<=1300000&&G.h.d.length<=nx*ny*3)o.ground.h={s,nx,ny,d:G.h.d.replace(/[^A-Za-z0-9+/=]/g,'')};}
 const K=PAINT();
 if(Array.isArray(G.paint)){const P2       =[];for(const q of G.paint.slice(0,LIM.paint)){if(!isO(q)||!has(K,q.kind))continue;const line=pts(q.line,1),poly=line?null:pts(q.poly,3);if(line)P2.push({kind:q.kind,line,width:num(q.width,.3,120,4)});else if(poly)P2.push({kind:q.kind,poly});}if(P2.length)o.ground.paint=P2;}
 o.items=[];const seen=new Set        ();let lost=0,men=0,veh=0,k=0;
 for(const i of Array.isArray(d.items)?d.items.slice(0,LIM.items):[]){
  const q=whole(i,'i0');if(!q){lost++;continue;}
  if(q.t==='men'){if(men+q.n>LIM.men){lost++;continue;}men+=q.n;}
  if(q.t==='vehicle'){if(veh>=LIM.vehicles){lost++;continue;}veh++;}
  let id=idOf(i.id);if(!id||seen.has(id))do{id='i'+(k++);}while(seen.has(id));
  seen.add(id);
  q.id=id;o.items.push(q);
 }
 o.sides=[0,1].map(t=>sideOf(Array.isArray(d.sides)?d.sides[t]:null,t));
 const R=isO(d.rule)?d.rule:{};
 o.rule={how:has(RULES,R.how)?R.how:'last',side:side(R.side),need:num(R.need,.05,1,.5),secs:num(R.secs,0,3600,10),limit:int(R.limit,0,14400,0)};put(o.rule,'at',idOf(R.at));
 o.style=d.style==='battle'?'battle':'arena';
 const FA=S.floorArmsModel,sc=FA&&isO(d.scatter)?FA.spec({per:+d.scatter.per,kinds:isO(d.scatter.kinds)?d.scatter.kinds:{},mags:d.scatter.mags}):null;if(sc)o.scatter=sc;   // (Quarters 7.424: weapons on the floor, floor-arms.ts)
 if(lost)o.lost=lost;
 return o;
};

/* ---- the rooms in the walls -------------------------------------------------------------------------------------------
   legs: [{x0, y0, x1, y1, th, h, open: [{s, w, how, sill, head}]}] with s along the leg. Hands back buildings:
   [{x, y, w, d, rooms: [{id, x0, y0, x1, y1, area, ..}], doors, windows}] in the shape house-plan.ts lays one and cqc.ts
   reads one. A wall under a man's height closes nothing: he sees and steps over it. */
const RM=S.mapRoomModel={cell:.25,wallH:1.7,least:2.4,most:420,side:.9,open:.3,cells:4000000,long:120};
/* Only walls that touch can close a room between them. So the walls are sorted into the knots that touch, and each knot is
   looked at on a sheet of its own: a village costs what its houses cost, however far apart they lie, and a house at the far
   end of two kilometres is seen as finely as one alone. A yard with a hut standing free in it is one knot (the yard may be
   a room round the hut); a wall longer than any room's (a base's, a street's) ties nothing together, and is given to each
   knot it passes as the piece of it that passes there. */
S.mapRooms=function(legs       ){
 const W=legs.filter(l=>l.h>=RM.wallH&&Math.hypot(l.x1-l.x0,l.y1-l.y0)>.05),far=W.filter(l=>Math.hypot(l.x1-l.x0,l.y1-l.y0)>RM.long),A=far.length?W.filter(l=>!far.includes(l)):W;
 const B=A.map(l=>{const g=l.th/2+.3;return[Math.min(l.x0,l.x1)-g,Math.min(l.y0,l.y1)-g,Math.max(l.x0,l.x1)+g,Math.max(l.y0,l.y1)+g];}),P=A.map((_,i)=>i),find=(i        )=>{while(P[i]!==i)i=P[i]=P[P[i]];return i;};
 let live          =[];for(const i of [...A.keys()].sort((a,b)=>B[a][0]-B[b][0])){const b=B[i];live=live.filter(j=>B[j][2]>=b[0]);for(const j of live)if(B[j][1]<=b[3]&&B[j][3]>=b[1])P[find(i)]=find(j);live.push(i);}
 const by=new Map            ();A.forEach((l,i)=>{const r=find(i),b=B[i],k=by.get(r);if(!k)by.set(r,{b:b.slice(),l:[l]});else{k.l.push(l);k.b=[Math.min(k.b[0],b[0]),Math.min(k.b[1],b[1]),Math.max(k.b[2],b[2]),Math.max(k.b[3],b[3])];}});
 let K=[...by.values()];const size=(k     )=>(k.b[2]-k.b[0])*(k.b[3]-k.b[1]);
 for(let more=true;more;){more=false;K.sort((p,q)=>p.b[0]-q.b[0]);
  for(let i=0;i<K.length;i++){const p=K[i];if(p)for(let j=i+1;j<K.length;j++){const q=K[j];if(!q)continue;if(q.b[0]>p.b[2])break;
   if(q.b[1]<=p.b[3]&&q.b[3]>=p.b[1]&&Math.max(size(p),size(q))<=RM.most*4){p.l.push(...q.l);p.b=[Math.min(p.b[0],q.b[0]),Math.min(p.b[1],q.b[1]),Math.max(p.b[2],q.b[2]),Math.max(p.b[3],q.b[3])];K[j]=null;more=true;}}}
  K=K.filter(Boolean);}
 for(const k of K)for(const l of far){const L=Math.hypot(l.x1-l.x0,l.y1-l.y0),ux=(l.x1-l.x0)/L,uy=(l.y1-l.y0)/L;let a=0,e=L;
  for(const [o,u,lo,hi] of [[l.x0,ux,k.b[0]-1,k.b[2]+1],[l.y0,uy,k.b[1]-1,k.b[3]+1]]){if(Math.abs(u)<1e-9){if(o<lo||o>hi)e=-1;continue;}const s=(lo-o)/u,t=(hi-o)/u;a=Math.max(a,Math.min(s,t));e=Math.min(e,Math.max(s,t));}
  if(e-a>.1)k.l.push({...l,x0:l.x0+ux*a,y0:l.y0+uy*a,x1:l.x0+ux*e,y1:l.y0+uy*e,open:(l.open||[]).filter((q     )=>q.s>a&&q.s<e).map((q     )=>({...q,s:q.s-a}))});}
 return K.sort((p,q)=>p.b[1]-q.b[1]||p.b[0]-q.b[0]).flatMap(k=>knot(k.l));
};
function knot(W       )       {
 if(W.length<2)return[];
 let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const l of W){bx0=Math.min(bx0,l.x0,l.x1);by0=Math.min(by0,l.y0,l.y1);bx1=Math.max(bx1,l.x0,l.x1);by1=Math.max(by1,l.y0,l.y1);}
 bx0=Math.floor(bx0)-1;by0=Math.floor(by0)-1;bx1=Math.ceil(bx1)+1;by1=Math.ceil(by1)+1;
 let c=RM.cell;while((bx1-bx0)/c*((by1-by0)/c)>RM.cells)c*=2;
 const nx=Math.ceil((bx1-bx0)/c),ny=Math.ceil((by1-by0)/c),g=new Int32Array(nx*ny);   // 0 not reached, -1 wall, -2 outside, n a room's cells
 /* the walls, their doors shut: every cell whose middle lies within half a wall and a hair of the run */
 for(const l of W){const dx=l.x1-l.x0,dy=l.y1-l.y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,r=Math.max(l.th/2,c*.5)+c*.25;
  const i0=Math.max(0,Math.floor((Math.min(l.x0,l.x1)-r-bx0)/c)),i1=Math.min(nx-1,Math.ceil((Math.max(l.x0,l.x1)+r-bx0)/c)),j0=Math.max(0,Math.floor((Math.min(l.y0,l.y1)-r-by0)/c)),j1=Math.min(ny-1,Math.ceil((Math.max(l.y0,l.y1)+r-by0)/c));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=bx0+(i+.5)*c-l.x0,py=by0+(j+.5)*c-l.y0,s=px*ux+py*uy,o=Math.abs(px*uy-py*ux);if(o<=r&&s>=-r&&s<=L+r)g[j*nx+i]=-1;}}
 const flood=(start        ,mark        )=>{const st=[start];g[start]=mark;let n=0;while(st.length){const k=st.pop()          ;n++;const i=k%nx;
  if(i>0&&g[k-1]===0){g[k-1]=mark;st.push(k-1);}if(i<nx-1&&g[k+1]===0){g[k+1]=mark;st.push(k+1);}if(k>=nx&&g[k-nx]===0){g[k-nx]=mark;st.push(k-nx);}if(k<nx*(ny-1)&&g[k+nx]===0){g[k+nx]=mark;st.push(k+nx);}}return n;};
 for(let i=0;i<nx;i++){if(g[i]===0)flood(i,-2);const k=(ny-1)*nx+i;if(g[k]===0)flood(k,-2);}
 for(let j=0;j<ny;j++){if(g[j*nx]===0)flood(j*nx,-2);const k=j*nx+nx-1;if(g[k]===0)flood(k,-2);}
 const space       =[null];   // each closed space: its cells, and the rectangles it is cut into
 for(let k=0;k<nx*ny;k++)if(g[k]===0){const n=space.length,cells=flood(k,n);space.push({n,cells,area:cells*c*c,rects:[]});}
 /* a space into rectangles, the largest first, until what is left is a corner: a plain room is one, an L two */
 const mine=(k        ,n        )=>g[k]===n;
 for(let n=1;n<space.length;n++){const q=space[n];if(q.area<RM.least||q.area>RM.most)continue;
  let i0=nx,j0=ny,i1=-1,j1=-1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(mine(j*nx+i,n)){if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j;}
  const w=i1-i0+1,h=j1-j0+1,free=new Uint8Array(w*h);let left=0,other=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=g[(j+j0)*nx+i+i0];if(v===n){free[j*w+i]=1;left++;}else if(v!==-1)other++;}
  /* A stub of wall that juts into a space, or stands in the middle of it, hides a man and does not make two rooms: where
     nothing but walls is in the way of its being square, and none of them all but shuts it across, it is one room. A
     partition with a gap left in it is two. */
  let thin=1;for(let i=0;i<w;i++){let k=0;for(let j=0;j<h;j++)k+=free[j*w+i];thin=Math.min(thin,k/h);}for(let j=0;j<h;j++){let k=0;for(let i=0;i<w;i++)k+=free[j*w+i];thin=Math.min(thin,k/w);}
  if(left>=w*h*.6&&other<=w*h*.02&&thin>=RM.open&&w*c>=RM.side&&h*c>=RM.side){q.rects.push({x0:bx0+i0*c,y0:by0+j0*c,x1:bx0+(i1+1)*c,y1:by0+(j1+1)*c,n});continue;}
  for(let pass=0;pass<5&&left*c*c>RM.least&&left>q.cells*.08;pass++){
   /* the largest rectangle of free cells, by the heights over each row (a stack of rising heights) */
   const H=new Int32Array(w+1);let best=0,B=[0,0,0,0];
   for(let j=0;j<h;j++){for(let i=0;i<w;i++)H[i]=free[j*w+i]?H[i]+1:0;
    const st          =[];for(let i=0;i<=w;i++){while(st.length&&H[st[st.length-1]]>=H[i]){const t=st.pop()          ,wd=st.length?i-st[st.length-1]-1:i,a=wd*H[t];if(a>best){best=a;B=[i-wd,j-H[t]+1,i,j+1];}}st.push(i);}}
   if(!best||(B[2]-B[0])*c<RM.side||(B[3]-B[1])*c<RM.side)break;
   for(let j=B[1];j<B[3];j++)for(let i=B[0];i<B[2];i++)free[j*w+i]=0;left-=best;
   q.rects.push({x0:bx0+(B[0]+i0)*c,y0:by0+(B[1]+j0)*c,x1:bx0+(B[2]+i0)*c,y1:by0+(B[3]+j0)*c,n});
  }
 }
 /* each room out to the middle of its walls, as a plan's rooms run (house-plan.ts; the inside is half a metre less a side) */
 const rooms       =[];
 const wallAt=(x        ,y        )=>{const i=Math.floor((x-bx0)/c),j=Math.floor((y-by0)/c);return i>=0&&j>=0&&i<nx&&j<ny&&g[j*nx+i]===-1;};
 for(const q of space)if(q)for(const r of q.rects){const mx=(r.x0+r.x1)/2,my=(r.y0+r.y1)/2;
  const out=(x        ,y        ,dx        ,dy        )=>{let t=0;while(t<1.2&&wallAt(x+dx*(t+c/2),y+dy*(t+c/2)))t+=c;return t/2;};
  const o     ={id:rooms.length,space:q.n,part:(r.x1-r.x0)*(r.y1-r.y0)/q.area,ix0:r.x0,iy0:r.y0,ix1:r.x1,iy1:r.y1,x0:r.x0-out(r.x0,my,-1,0),x1:r.x1+out(r.x1,my,1,0),y0:r.y0-out(mx,r.y0,0,-1),y1:r.y1+out(mx,r.y1,0,1)};
  o.cx=(o.x0+o.x1)/2;o.cy=(o.y0+o.y1)/2;rooms.push(o);}
 if(!rooms.length)return[];
 const inR=(x        ,y        )=>rooms.find(r=>x>r.ix0-.05&&x<r.ix1+.05&&y>r.iy0-.05&&y<r.iy1+.05);
 const parent=rooms.map((_,i)=>i),find=(i        )        =>parent[i]===i?i:(parent[i]=find(parent[i])),join=(a        ,b        )=>{parent[find(a)]=find(b);};
 const doors       =[],windows       =[];
 for(const l of W){const L=Math.hypot(l.x1-l.x0,l.y1-l.y0),ux=(l.x1-l.x0)/L,uy=(l.y1-l.y0)/L,nxn=-uy,nyn=ux,axis=Math.abs(ux)>=Math.abs(uy)?'h':'v';
  for(const q of l.open||[]){const x=l.x0+ux*q.s,y=l.y0+uy*q.s;let a     =null,b     =null;
   for(let e=l.th/2+c*.75;e<1.3&&!(a&&b);e+=c/2){a=a||inR(x+nxn*e,y+nyn*e);b=b||inR(x-nxn*e,y-nyn*e);}
   if(!a&&!b||a===b)continue;
   if(q.how==='window'||q.how==='port'){const r=a||b;windows.push({axis,x,y,w:q.w,room:r.id,sill:q.sill,head:q.head,c:axis==='h'?y:x,at:axis==='h'?x:y});if(a&&b)join(a.id,b.id);}
   else{doors.push(a&&b?{axis,x,y,w:q.w,rooms:[a.id,b.id]}:{axis,x,y,w:q.w,rooms:[(a||b).id,-1],exterior:true});if(a&&b)join(a.id,b.id);}}}
 /* Rectangles of one space are open to each other. Every cell of the space that is in none of them goes to the one it is
    nearest by floor, and where two meet along the floor for the width of a man is an opening, one for each run of it: so
    whatever could be walked through is a way in the plan too, and never a place where a stub of wall stands. */
 for(const q of space)if(q&&q.rects.length>1){
  const own=rooms.filter(r=>r.space===q.n),lab=new Map               (),st          =[];
  for(const r of own)for(let j=Math.round((r.iy0-by0)/c);j<Math.round((r.iy1-by0)/c);j++)for(let i=Math.round((r.ix0-bx0)/c);i<Math.round((r.ix1-bx0)/c);i++){const k=j*nx+i;if(g[k]===q.n&&!lab.has(k)){lab.set(k,r.id);st.push(k);}}
  for(let s=0;s<st.length;s++){const k=st[s];for(const e of [k-1,k+1,k-nx,k+nx])if(g[e]===q.n&&!lab.has(e)){lab.set(e,lab.get(k)          );st.push(e);}}
  const met=new Map                 ();for(const [k,a] of lab)for(const [e,v] of [[k+1,1],[k+nx,0]]){const b=lab.get(e);if(b!=null&&b!==a){const w=Math.min(a,b)+' '+Math.max(a,b)+' '+v+' '+(v?k%nx:Math.floor(k/nx));(met.get(w)||met.set(w,[]).get(w)            ).push(v?Math.floor(k/nx):k%nx);}}
  for(const [w,l] of met){const [a,b,v,at]=w.split(' ').map(Number);l.sort((m,n)=>m-n);
   for(let s=0;s<l.length;){let e=s;while(e+1<l.length&&l[e+1]===l[e]+1)e++;const len=(e-s+1)*c;
    if(len>.7){const m=(l[s]+l[e]+1)/2*c,o=(at+1)*c;doors.push(v?{axis:'v',x:bx0+o,y:by0+m,w:Math.min(len,4),rooms:[a,b],wide:true}:{axis:'h',x:bx0+m,y:by0+o,w:Math.min(len,4),rooms:[a,b],wide:true});}s=e+1;}}}
 for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){const a=rooms[i],b=rooms[j];
  const ox=Math.min(a.ix1,b.ix1)-Math.max(a.ix0,b.ix0),oy=Math.min(a.iy1,b.iy1)-Math.max(a.iy0,b.iy0);
  if(a.space===b.space)join(a.id,b.id);
  /* rooms either side of one wall are of one building, door or no door */
  else if((ox>.6&&oy>-1&&oy<=0)||(oy>.6&&ox>-1&&ox<=0))join(a.id,b.id);}
 const by=new Map              ();for(const r of rooms){const k=find(r.id);(by.get(k)||by.set(k,[]).get(k)         ).push(r);}
 const out       =[];
 for(const list of by.values()){
  const ix=new Map(list.map((r,i)=>[r.id,i])),x0=Math.min(...list.map(r=>r.x0)),y0=Math.min(...list.map(r=>r.y0)),x1=Math.max(...list.map(r=>r.x1)),y1=Math.max(...list.map(r=>r.y1));
  const rd=(v        )=>Math.round(v*100)/100;
  /* what a room is by its shape, for the men who clear it (cqb-team.ts goes along a corridor first): a corridor by the rule
     they go by in a building with no plan (cqb-forces.ts), a hall as the arena's and the works' are; a sliver left over
     of a space cut in pieces is neither */
  const kind=(r     )=>{const w=r.x1-r.x0,d=r.y1-r.y0,a=Math.min(w,d),b=Math.max(w,d);return b>=2.5*a&&a<6&&r.part>=.2?'corridor':a>=6.5&&w*d>=110?'hall':'room';};
  out.push({x:rd((x0+x1)/2),y:rd((y0+y1)/2),w:rd(x1-x0),d:rd(y1-y0),
   rooms:list.map((r,i)=>({id:i,x0:rd(r.x0),y0:rd(r.y0),x1:rd(r.x1),y1:rd(r.y1),kind:kind(r),roof:false,cx:rd(r.cx),cy:rd(r.cy),area:Math.max(1,rd((r.x1-r.x0-1)*(r.y1-r.y0-1)))})),
   doors:doors.filter(d=>ix.has(d.rooms[0])).map(d=>({...d,x:rd(d.x),y:rd(d.y),rooms:[ix.get(d.rooms[0]),d.rooms[1]<0?-1:ix.get(d.rooms[1])]})),
   windows:windows.filter(w=>ix.has(w.room)).map(w=>({...w,x:rd(w.x),y:rd(w.y),c:rd(w.c),at:rd(w.at),room:ix.get(w.room)}))});
 }
 return out;
};

/* WHOSE PLAN IT IS. An arena floor brings its own plan (its rooms and doors, as its problem wrote them), and an unchanged
   copy of it is fought by that one, to the bit. It is true of the walls it was written for and no others: a door cut in
   one of them is in the wall and not in the plan, and the men who clear the house would never be told of it. So a plan
   given whole keeps the number of the walls it was taken with, every wall of its building or on its ground, and is only
   used while they still come to that number (map-build.ts planned); otherwise the rooms are found from the walls. */
S.mapWallSign=function(items       ,b     ){
 let h=2166136261;const put=(v        )=>{h=Math.imul(h^(v|0),16777619)>>>0;h=(h^h>>>13)>>>0;},mm=(v     )=>put(Math.round((+v||0)*1000));
 const x0=b.x-b.w/2-.6,x1=b.x+b.w/2+.6,y0=b.y-b.d/2-.6,y1=b.y+b.d/2+.6;
 for(const i of items){if(i.t!=='wall')continue;
  if(i.b!==b.id&&!i.p.some((q     ,k        )=>{const r=i.p[k+1]||q;return Math.max(q[0],r[0])>x0&&Math.min(q[0],r[0])<x1&&Math.max(q[1],r[1])>y0&&Math.min(q[1],r[1])<y1;}))continue;
  for(const q of i.p){mm(q[0]);mm(q[1]);}mm(i.h);mm(i.th);mm(i.z);put(i.closed?1:0);
  for(const o of i.open||[]){mm(o.s);mm(o.w);mm(o.sill);mm(o.head);mm(o.top);for(const c of String(o.how))put(c.charCodeAt(0));}}
 return h;
};
/* a wall's legs, each with the openings that lie on it, along itself */
S.mapLegs=function(w     ){
 const out       =[],p=w.p,n=w.closed?p.length:p.length-1;let s0=0;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05){s0+=L;continue;}
  const open       =[];for(const q of w.open||[]){const s=q.s-s0;if(s>=-1e-9&&(s<L||i===n-1&&s<=L+1e-9)){const e=clamp(s,0,L),hw=Math.min(q.w/2,e,L-e);open.push(hw>.1&&(e-q.w/2<-1e-9||e+q.w/2>L+1e-9)?{...q,s:e,w:hw*2}:{...q,s:e});}}
  out.push({x0:a[0],y0:a[1],x1:b[0],y1:b[1],L,s0,th:w.th,h:w.h+(w.z||0),z:w.z||0,open});s0+=L;}
 return out;
};

/* ---- a map made from an arena problem -----------------------------------------------------------------------------------
   The problem's own build is run with a pen in its hand instead of a trowel: the same calls (A.wall, A.window, A.block)
   write items down instead of laying walls, so every one of the arena's floors is a drawing to start from, laid from the
   seed as the round is. What a problem says of itself (its house held, its box, its line to cross) becomes the map's own
   orders and rule. */
S.mapFromArena=function(spec     ,seed         ){
 const F=S.arenaFloors[spec&&spec.floor]||S.arenaFloors.cell,Q=S.arenaProblems[spec&&spec.problem],Pb=Q&&Q.sizes.includes(F.key)?Q:S.arenaProblems.open;
 const [nA,nB]=S.arenaMatch(spec&&spec.match),items       =[],bs       =[];let k=0;
 const plan=(b     )=>b==null?undefined:'b'+b;
 const stuff=(o     )=>o.material==='steel'||o.look==='steel'?'steel':o.look==='barrier'?'barrier':'panel';
 const wall=(x0        ,y0        ,x1        ,y1        ,o     ,open        )=>{const st=o.stuff||stuff(o),D=STUFF[st],h=o.h??2.6,th=o.t??.2;
  const it     ={id:'w'+(k++),t:'wall',p:[[x0,y0],[x1,y1]],stuff:st,h,th};if(o.falls>0)it.falls=o.falls;if(o.tint&&o.tint!==D.tint)it.tint=o.tint;if(o.building!=null)it.b=plan(o.building);if(o.noCross)it.nc=true;if(open&&open.length)it.open=open;items.push(it);return[];};
 const A     ={
  wall:(x0        ,y0        ,x1        ,y1        ,o      )=>{o=o||{};if(Math.hypot(x1-x0,y1-y0)<.05)return[];return wall(x0,y0,x1,y1,o,(o.gaps||[]).map((g     )=>({s:g[0],w:g[1],how:'door'})));},
  window:(x0        ,y0        ,x1        ,y1        ,o      )=>{o=o||{};const L=Math.hypot(x1-x0,y1-y0),sill=o.sill??.95,head=o.head??2.05;return wall(x0,y0,x1,y1,o,[{s:L/2,w:L,how:head-sill<.6?'port':'window',sill,head}]);},
  block:(x        ,y        ,w        ,d        ,h        ,o      )=>{o={look:'barrier',tint:PAL.barrier,...(o||{})};const st=stuff(o),it     ={id:'k'+(k++),t:'block',x,y,w,d,h,yaw:o.yaw||0,stuff:st};if(o.tint!==STUFF[st].tint)it.tint=o.tint;if(o.building!=null)it.b=plan(o.building);if(o.falls>0)it.falls=o.falls;items.push(it);return it;},
  /* (Quarters 7.424) */
  bags:(x0        ,y0        ,x1        ,y1        ,o      )=>wall(x0,y0,x1,y1,{h:STUFF.sandbags.h,t:STUFF.sandbags.th,...(o||{}),stuff:'sandbags'}),
  tree:(x        ,y        ,kind        ,seed        ,o      )=>{const it     ={id:'t'+(k++),t:'tree',x,y,k:kind,seed};if(o&&o.falls>0)it.falls=o.falls;items.push(it);return it;},
  building:(x        ,y        ,w        ,d        ,kind         ,roofed          )=>{const b     ={id:bs.length,x,y,w,d,arenaRoom:true,roofless:!roofed,kind};bs.push(b);const it     ={id:'b'+b.id,t:'plan',x,y,w,d,kind:kind||'house',raw:true};if(roofed)it.roof=true;items.push(it);b.item=it;return b;},
  room:(id        ,x0        ,y0        ,x1        ,y1        ,kind         )=>({id,x0,y0,x1,y1,kind}),
  paint(){},box(){}
 };
 const sim     ={operationSeed:(seed==null?11:seed)>>>0,buildings:bs,dressing:[],arena:{match:[nA,nB],L:F.L}};
 const made=Pb.build(sim,A,F,spec||{})||{};
 for(const b of bs){if(b.rooms)b.item.rooms=b.rooms.map((r     )=>({x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,...(r.kind?{kind:r.kind}:null)}));if(b.doors)b.item.doors=b.doors;}
 (made.starts||[]).forEach((b     ,t        )=>{if(b)items.push({id:'s'+t,t:'start',side:t,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,w:b[2]-b[0],d:b[3]-b[1]});});
 const tiers=spec&&spec.tiers||[],arms=spec&&spec.arms,d     ={format:'cinderline-map',v:1,name:Pb.label+', '+F.label.toLowerCase(),note:Pb.asks,base:{how:'floor',floor:F.key,deep:Pb.deep},look:{biome:'summer',time:spec&&spec.lights==='off'?'night':spec&&spec.lights==='dim'?'dusk':'day',lights:spec&&spec.lights},
  ground:{},items,sides:[{men:nA,grade:tiers[0],arms},{men:nB,grade:tiers[1],arms}],rule:{how:'last',limit:Math.round(F.limit*(Pb.time||1))},scatter:spec&&spec.scatter};
 const z=(made.zones||[])[0];
 if(z){items.push({id:'z0',t:'goal',n:z.exit?'The green line':z.house!=null?'The house':'The box',x:(z.x0+z.x1)/2,y:(z.y0+z.y1)/2,w:z.x1-z.x0,d:z.y1-z.y0,tint:z.paint});
  if(z.exit){d.rule={...d.rule,how:'cross',side:0,at:'z0'};d.sides[0].job={how:'cross',at:'z0'};d.sides[1].job={how:'hold'};}
  else{const inside=z.house!=null?1:0,b=z.house!=null?z.house:z.box;d.rule={...d.rule,how:'hold',side:inside,at:'z0'};d.sides[inside].job={how:'hold',at:'b'+b};d.sides[1-inside].job={how:'clear',at:'b'+b};}}
 const m=S.mapClean(d);for(const i of m.items)if(i.t==='plan'&&i.raw)i.of=S.mapWallSign(m.items,i);return m;
};
/* The pieces a problem lays one after another along a line (a wall, a window, a wall) made one wall with its openings, as
   a hand would have drawn it: the same runs to within a rounding. */
S.mapTidy=function(d     ){
 const out       =[],same=(a     ,b     )=>a.stuff===b.stuff&&a.h===b.h&&a.th===b.th&&a.tint===b.tint&&a.b===b.b&&a.nc===b.nc&&a.look===b.look&&(a.z||0)===(b.z||0)&&a.p.length===2&&b.p.length===2;
 for(const i of d.items){
  const l=out[out.length-1];
  if(i.t==='wall'&&l&&l.t==='wall'&&same(l,i)){
   const [a,b]=l.p,[c,e]=i.p,L=Math.hypot(b[0]-a[0],b[1]-a[1]),M=Math.hypot(e[0]-c[0],e[1]-c[1]);
   if(Math.hypot(b[0]-c[0],b[1]-c[1])<1e-6&&Math.abs((b[0]-a[0])*(e[1]-c[1])-(b[1]-a[1])*(e[0]-c[0]))<1e-6*L*M&&(b[0]-a[0])*(e[0]-c[0])+(b[1]-a[1])*(e[1]-c[1])>0){
    l.p=[a,e];l.open=(l.open||[]).concat((i.open||[]).map((q     )=>({...q,s:q.s+L})));if(!l.open.length)delete l.open;continue;}
   /* laid the other way round, end to end (a gap between two windows is a door left as nothing) */
   const g=Math.hypot(b[0]-c[0],b[1]-c[1]);
   if(g>.5&&g<2.6&&l.b!=null&&Math.abs((b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]))<1e-6*L*(L+M+g)&&(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])>0){
    l.p=[a,e];l.open=(l.open||[]).concat([{s:L+g/2,w:g,how:'door'}],(i.open||[]).map((q     )=>({...q,s:q.s+L+g})));continue;}
  }
  /* a wall that fills the opening left in another (a run of windows the arena stands in a doorway): the opening takes its place */
  const host=i.t==='wall'&&i.p.length===2&&out.find((w     )=>{if(w.t!=='wall'||!w.open||!same(w,i)||w.p.length!==2)return false;const [a,b]=w.p,L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,at=(q          )=>(q[0]-a[0])*ux+(q[1]-a[1])*uy,off=(q          )=>Math.abs((q[0]-a[0])*uy-(q[1]-a[1])*ux);
   if(off(i.p[0])>.01||off(i.p[1])>.01)return false;const s0=at(i.p[0]),s1=at(i.p[1]),lo=Math.min(s0,s1),hi=Math.max(s0,s1),k=w.open.findIndex((q     )=>(q.how==='door'||q.how==='gap')&&Math.abs(q.s-q.w/2-lo)<.02&&Math.abs(q.s+q.w/2-hi)<.02);if(k<0)return false;
   w.open.splice(k,1,...(i.open||[]).map((q     )=>({...q,s:s0<s1?lo+q.s:hi-q.s})));if(!w.open.length)delete w.open;return true;});
  if(host)continue;
  out.push(i.t==='wall'?{...i,p:i.p.slice(),...(i.open?{open:i.open.slice()}:null)}:i);
 }
 const m=S.mapClean({...d,items:out});for(const i of m.items)if(i.t==='plan'&&i.raw&&i.of===S.mapWallSign(d.items,i))i.of=S.mapWallSign(m.items,i);   // (the same walls, said in fewer words)
 return m;
};
})(typeof globalThis!=='undefined'?globalThis:this);
