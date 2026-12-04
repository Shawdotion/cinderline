/* GENERATED from src/mode-stronghold.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Stronghold 7.0.3 — a squad against a squad, in one house, and people in it who are not fighting.

   Men are holding a house (house-plan.js draws it from the seed), and sometimes they are holding people in it. A team has
   come for the house: SWAT, special forces, an infantry section, the same in 1944, or two or three patrol officers who
   were nearest. Nothing in the fight is scripted. Each side is the game's own men, with their own knowledge of rooms
   (cqb-know.js, dressed by archetype), their own kit, their own nerve; the house is a real one with shut doors
   (breach.js); the fight is the clearing drill (cqc.js) against the building defence, with what this file adds:

   THE SIDES. The assault, by force: its men's archetype (from a rookie patrolman to an operator), weapons, armour, stun
   grenades, its breaching kit (ram, breaching shotgun, strip charges) and how it calls. The holders: armed robbers, a
   militant cell, a section of soldiers, or one or two desperate men; each with how far they will go (COMMITMENT) and
   how well they hold (their skills, as their kind has them). The spread is real: a cell will kill, a desperate man will
   usually give himself up, and between them is everybody.

   THE HOSTAGES (0-4), kept in one room by one of the holders, THE GUARD. A hostage here is what a prisoner is in this
   game (prisoners.js): not a combatant to anybody, never aimed at, but a body in the room that rounds and fragments
   find. He is held kneeling; he hears what happens and is frightened by it; he goes flat, freezes or runs by his own
   nerve; told "GET DOWN!" he mostly does; stunned, he does nothing for a while; and once the room he is in is cleared
   he is taken out by one of the assault and is safe.

   THE GUARD'S CHOICE. When the house knows (a door going in, a shot, a bang, a man seen at a window, a mate's shout)
   the guard has seconds, longer if he was stunned, and chooses from what he believes and who he is: to FIGHT the
   door from cover; to take a hostage as a SHIELD (more if he thinks the men coming are police, who will not shoot
   through a hostage); to HIDE; to give himself up (YIELD); and, only a man of very high commitment who believes it is
   over, to KILL them. Nothing is rolled: the same man in the same moment chooses the same, and a hash of him decides a
   tie. The assault's answer to a shield is a man's precision: a clear line to the guard's head past the hostage's, from
   a man good enough to take it, or nobody fires; nobody of the assault fires with a hostage in his line at all.

   THE MATCH. Ends when the house is held by the assault and the hostages are out (or there were none), when the assault
   is spent or has pulled out, or after fifteen minutes. The tally (sim.stronghold.tally) says what happened: hostages
   out, hurt, dead and by whom; holders dead, taken, still in; the assault's losses; the times of the breach, of the
   hostage room, of the house.

   S.strongholdModel.on is the switch; nothing outside a battle with S.settings.scenario 'stronghold' is touched. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
/* Where a man is told to keep his eyes, u.holdFace, is a bearing: cqc.js writes one, and senses.js, locomotion.js and
   sim.js read one. The house tells him a point (its door, the noise he heard, the hostage he holds or fires on), so he
   is given the bearing to it from where he stands. Until 7.3.1 he was given the point itself and every reader took it
   for an angle: his head went to NaN at his first look, and a NaN head sees nobody. */
const bearing=(u     ,p     )=>DM.atan2(p.y-u.y,p.x-u.x);
const SH=S.strongholdModel||(S.strongholdModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('strongholdModel'))L.push('strongholdModel');}
Object.assign(SH,{
 limit:900,
 margin:{x:13,y:11,street:7},
 /* The guard: seconds to choose once the house knows, by his nerve (a steady man decides at once, a frightened one
    later), and how long a stun takes from him. */
 decide:{fast:.55,slow:1.9},
 rethink:2.4,             // seconds between his choices while he holds a shield
 /* Hostages: seconds to react to a fright, the fear a noise brings by its level over the room's quiet. */
 react:[.3,1.1],
 quiet:38,                 // dB: the room's own noise
 heard:46,                 // dB at the ear for a noise to count
 /* The shield: how far ahead of him the hostage is held (m), and the margin a shot must clear the hostage's head by,
    from an untrained man to the best (m). */
 shield:{ahead:.34,margin:[.16,.03],range:9},
 escort:{reach:1.6,speed:1.3},
 stats:{matches:0,shields:0,kills:0,yields:0,fights:0,hides:0,heldFire:0,headShots:0}
});
const on=(sim     )=>SH.on===true&&sim&&sim.scenario==='stronghold';
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}

/* ---- the forces ---------------------------------------------------------------------------------------------------- */
const PLATES={plate:{limit:3600,front:.86,belly:.25,side:.15},soft:{limit:1450,cover:.6},helmet:{limit:900,cover:.55}};
const SOFT={soft:{limit:1416,cover:.55}};
S.strongholdForces={
 swat:{label:'SWAT team',n:6,max:8,arch:['swat8','swat1','swat1','swat8'],faction:'police',guns:['m4a1','m4a1','mp5','m4a1'],side:'g17',
  armour:PLATES,flash:2,frag:0,breach:['ram','shotgun'],light:true,calls:'police',shout:'POLICE! SEARCH WARRANT!',down:'POLICE! GET DOWN! GET DOWN!',
  note:'Plates, carbines with lights, two stun grenades a man, a ram and a breaching shotgun.'},
 sof:{label:'Special forces',n:4,max:8,arch:['sf'],faction:'coalition',guns:['carbineSuppressed','carbineSuppressed','m4a1'],side:'g19',
  armour:PLATES,flash:2,frag:1,breach:['charge','shotgun'],light:true,nvg:true,calls:'military',shout:null,down:'DOWN! GET DOWN!',
  note:'Suppressed carbines, goggles, stun grenades, strip charges; quiet until the door goes.'},
 infantry:{label:'Infantry section',n:6,max:8,arch:['infRegular','infRegular','infRecruit'],faction:'coalition',guns:['m4a1','m4a1','m4a1','m249'],side:null,
  armour:{plate:{limit:3300,front:.82,belly:.2,side:.1},helmet:{limit:900,cover:.55}},flash:1,frag:2,breach:['kick'],light:false,calls:'military',shout:null,down:'DOWN! DOWN!',
  note:'Rifles and a light machine gun, fragmentation grenades, one stun grenade a man; doors are kicked.'},
 inf1944:{label:'1944 infantry',n:6,max:8,arch:['i44vet','i44repl'],faction:'coalition',guns:['garand','garand','thompson','bar'],side:null,
  armour:{helmet:{limit:600,cover:.5}},flash:0,frag:2,breach:['kick'],light:false,calls:'military1944',shout:null,down:'GET DOWN!',
  note:'Garands, a Thompson and a BAR, two grenades a man and nothing that stuns.'},
 police:{label:'Patrol officers',n:3,max:4,arch:['pol12','polRookie','pol12'],faction:'police',guns:['g17','g17','r870'],side:null,pistolMen:true,
  armour:SOFT,flash:0,frag:0,breach:['kick','ram'],light:true,calls:'police',shout:'POLICE! COME OUT WITH YOUR HANDS UP!',down:'POLICE! GET ON THE GROUND!',
  note:'Duty pistols, a pump shotgun, soft armour, a ram from the car; no stun grenades.'}
};
S.strongholdHolders={
 gang:{label:'Armed robbers',n:3,max:6,faction:'militia',skill:[.32,.5],commit:[.15,.5],nerve:[.3,.62],guns:['g17','r870','akm','m1911a1','g19'],frag:0,
  note:'Pistols, a shotgun, a Kalashnikov. They want to get away, not to die here.'},
 cell:{label:'Militant cell',n:4,max:6,faction:'militia',skill:[.45,.66],commit:[.68,.96],nerve:[.5,.82],guns:['akm','akm','ak74','pkm'],frag:1,barricade:1,armour:{soft:{limit:1000,cover:.45}},
  note:'Kalashnikovs, a machine gun, a grenade each, the front door barricaded. They came to die, and some of them will take others.'},
 soldiers:{label:'Soldiers',n:5,max:8,faction:'federation',skill:[.52,.7],commit:[.4,.7],nerve:[.55,.8],guns:['ak74','ak74','ak74','pkm','svd'],frag:2,
  armour:{plate:{limit:2800,front:.8,belly:.2,side:.1},helmet:{limit:800,cover:.55}},
  note:'A section holding a house: rifles, a machine gun, grenades, and the training to post the windows.'},
 desperate:{label:'Desperate men',n:1,max:3,faction:'militia',skill:[.18,.36],commit:[.05,.35],nerve:[.1,.45],guns:['r870','g17','hunting308'],frag:0,
  note:'A shotgun, a pistol, a hunting rifle. Frightened, and more dangerous for it.'}
};
const LONG=new Set(['m4a1','carbineSuppressed','mp5','garand','thompson','akm','ak74','ak103','r870','shotgun','hunting308','svd','m14']);
const MG=new Set(['m249','pkm','bar','m60','mg42','rpd']);
const classOf=(id     )=>MG.has(id)?'MG':LONG.has(id)?'RIFLE':'PISTOL';

/* What the page and the harness launch: the settings of a match from its spec. */
const DEF={size:'house',assault:'swat',assaultN:null,holders:'gang',holdersN:null,hostages:2,timeOfDay:'day',power:'on',intel:'some',entry:'auto',weather:'CLEAR'};
S.strongholdDefaults=DEF;
S.strongholdSettings=function(spec     ){
 const s={...DEF,...(spec||{})};
 const A=S.strongholdForces[s.assault]||S.strongholdForces.swat,Hd=S.strongholdHolders[s.holders]||S.strongholdHolders.gang;
 s.assaultN=clamp(Math.round(s.assaultN||A.n),1,A.max);s.holdersN=clamp(Math.round(s.holdersN||Hd.n),1,Hd.max);s.hostages=clamp(Math.round(s.hostages??2),0,4);
 return{mode:'skirmish',scenario:'stronghold',compactLayout:'stronghold',squads:4,mapSize:'small',timeOfDay:s.timeOfDay,weather:s.weather,
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',landingPrep:{},
  factions:[A.faction,Hd.faction],power:0,stronghold:s};
};

/* ---- the ground: a compact layout of its own, drawn from the match's seed --------------------------------------- */
let planKey='',planNow     =null;
function plan(){
 const st=S.settings&&S.settings.stronghold||DEF,seed=(st.seed!=null?st.seed:S.settings&&S.settings.seed)||(S.settings&&S.settings.operationSeed)||7;
 const k=seed+':'+st.size;
 if(k!==planKey){planKey=k;planNow=S.strongholdPlan?S.strongholdPlan(seed,st.size):null;}
 return planNow;
}
if(S.compactLayouts)S.compactLayouts.stronghold={key:'stronghold',label:'The Stronghold',hidden:true,squads:2,men:8,vehicles:0,
 squadsFor:(team     )=>team?1:2,
 get w(){const p=plan();return Math.round((p?p.W:16)+SH.margin.x*2);},
 get h(){const p=plan();return Math.round((p?p.D:11)+SH.margin.y*2+SH.margin.street);},
 note:'One house, drawn for the match, with people in it.',
 build(sim     ){
  const p=plan(),x0=SH.margin.x,y0=SH.margin.y;
  const b=sim.buildStrongholdHouse(p,x0,y0);
  const yard=sim.buildStrongholdYard(b,sim.map);
  sim._shBuild={b:b.id,yard};
  /* the doors that are shut: every outer door locked (a cell's front door barricaded too); the hostages' room shut */
  const st=S.settings&&S.settings.stronghold||DEF,Hd=S.strongholdHolders[st.holders]||S.strongholdHolders.gang;
  const room=pickHostageRoom(b);sim._shBuild.room=room?room.id:null;
  if(sim.hangLeaf){
   sim.hangLeaf(b,b.front,{locked:true,solid:true,deadbolt:true,barricade:Hd.barricade||0});
   sim.hangLeaf(b,b.back,{locked:true,solid:true,deadbolt:false});
   if(b.side)sim.hangLeaf(b,b.side,{locked:true,solid:true,deadbolt:true});
   if(room&&st.hostages>0)for(const d of b.doors)if(!d.exterior&&d.rooms.includes(room.id))sim.hangLeaf(b,d,{locked:false,solid:false});
  }
  return{sectors:[{name:'THE HOUSE',x:b.x,y:b.y}],bases:[3,sim.map.w-3]};
 }};
/* Where people are kept: a room with few windows, off the corridor, as far from the outer doors as the house allows,
   big enough for them to sit along a wall. */
function pickHostageRoom(b     ){
 let best=null,score=-1e9;
 for(const q of b.rooms){
  if(q.kind==='corridor'||q.use==='lobby'||q.use==='kitchen'||q.use==='bath'||q.use==='utility')continue;
  const win=b.windows.filter((w     )=>w.room===q.id).length,far=Math.min(...b.doors.filter((d     )=>d.exterior).map((d     )=>Math.hypot(d.x-q.cx,d.y-q.cy)));
  const s=far*.6-win*1.4+Math.min(q.area,14)*.15+(q.y1<=b.y?0.8:0);
  if(s>score){score=s;best=q;}
 }
 return best;
}

/* ---- setup -------------------------------------------------------------------------------------------------------- */
const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 if(SH.on!==true||!S.settings||S.settings.scenario!=='stronghold'||!this._shBuild)return;
 this.scenario='stronghold';
 const st={...DEF,...(S.settings.stronghold||{})};
 const A=S.strongholdForces[st.assault]||S.strongholdForces.swat,Hd=S.strongholdHolders[st.holders]||S.strongholdHolders.gang;
 const b=this.buildings[this._shBuild.b],yard=this._shBuild.yard,room=b.rooms.find((q     )=>q.id===this._shBuild.room)||null;
 SH.stats.matches++;
 const M     =this.stronghold={st,A,Hd,b:b.id,room:room?room.id:null,yard,phase:'SET',breachAt:null,roomAt:null,clearAt:null,compromisedAt:null,
  tasks:{},alarm:{at:null,why:null},sync:null,ccp:null,tally:null,events:[],guard:null,hostages:[],assault:[],holders:[]};
 this.units=[];this.squads=[];this.vehicles=[];this.transports=[];this.tank=null;
 const nA=st.assaultN||A.n,nH=st.holdersN||Hd.n,nX=st.hostages;
 /* the entry: one team, or two at two doors when there are men enough for both */
 const doors=b.doors.filter((d     )=>d.exterior);
 const near=(d     )=>room?Math.hypot(d.x-room.cx,d.y-room.cy):0;
 /* One entry team at the door nearest the hostages (when it knows where they are), and a pair outside the other door
    to contain the house: anybody who runs out of the back runs into them. Two teams going in at two doors at once is
    the other way, and is offered; inside, two teams meet in the same corridor, and a team that meets another is a team
    that stops (the stalls were all of that kind). */
 let entry=st.entry;
 /* The Way in 7.0.4 (way-in.js): left to the team, with the hostages' room known, the way in is its leader's, chosen
    once his men are made (below). */
 const planned=entry==='auto'&&!!(S.wayInOn&&S.wayInOn('choose'))&&!!room&&st.intel!=='none'&&!!this.wayInChoose;
 if(entry==='auto')entry=room&&st.intel!=='none'?(near(b.back)<near(b.front)-1.5?'back':'front'):'back';
 const first=entry==='front'?b.front:entry==='side'&&b.side?b.side:b.back;
 let other=first===b.front?b.back:b.front;
 const contain=entry!=='both'&&nA>=6?2:entry!=='both'&&nA>=5?1:0;
 const teams     =entry==='both'&&nA>=4?[{key:'ASSAULT',door:b.front,n:Math.ceil(nA/2)},{key:'ASSAULT-2',door:b.back,n:Math.floor(nA/2)}]:
  [{key:'ASSAULT',door:first,n:nA-contain}];
 M.entry=entry;M.teams=teams.map((t     )=>({key:t.key,door:doors.indexOf(t.door)}));
 for(const [i,t] of teams.entries())this.squads.push({key:t.key,team:0,type:'ASSAULT',initial:t.n,index:i,aggression:1,flankSign:i?-1:1,campaignName:i?'Second team':'Assault team'});
 if(contain){teams.push({key:'CONTAIN',door:other,n:contain,contain:true}       );this.squads.push({key:'CONTAIN',team:0,type:'ASSAULT',initial:contain,index:teams.length-1,aggression:.5,flankSign:1,campaignName:'Containment'});}
 this.squads.push({key:'HOLDERS',team:1,type:'ASSAULT',initial:nH,index:0,aggression:.6,flankSign:1,campaignName:Hd.label});
 /* the assault, at the last cover before its door */
 const taken       =[];
 for(const t of teams){
  const lcc=this.strongholdCover(b,t.door,yard);t.lcc=lcc;
  for(let i=0;i<t.n;i++){
   const k=this.units.length,p       =this.strongholdSpot({x:lcc.x+(i%3-1)*.9,y:lcc.y+Math.floor(i/3)*.9},taken,planned?lcc:null);
   const u=this.newInfantry(0,'RIFLE',t.key,p);
   this.strongholdDressAssault(u,A,i,t,k);
   u.angle=DM.atan2(t.door.y-u.y,t.door.x-u.x);
   M.assault.push(u.id);
  }
 }
 /* The leader's way in, from the street where the team formed up: the door or the window that gets them to the hostages'
    room soonest as he sees it (way-in.js); the team waits at the last cover before it, and the pair containing the house
    on the outer door furthest from it. */
 if(planned&&!teams[0].contain){
  const t0=teams[0],men=this.units.filter((u     )=>u.squad===t0.key);
  const list=this.wayInChoose({key:t0.key,team:0,cqc:{}},men,b,room,{leader:men[0],from:yard.street});
  const w=list[0];
  if(w){
   const say=(q     )=>(q.d.label||(q.d.window?'window':'door'))+' '+Math.round(q.price)+' s';
   M.wayIn={label:w.d.label||(w.d.window?'a window':'a door'),window:!!w.d.window,price:Math.round(w.price),others:list.slice(1,4).map(say)};
   const ct=teams.find((t     )=>t.contain);
   const far=doors.filter((d     )=>d!==w.d).sort((p     ,q     )=>Math.hypot(q.x-w.d.x,q.y-w.d.y)-Math.hypot(p.x-w.d.x,p.y-w.d.y))[0]||other;
   const moved     =[];
   if(w.d!==t0.door){t0.door=w.d;moved.push(t0);}
   if(ct&&far!==ct.door){ct.door=far;moved.push(ct);}
   const taken2       =this.units.filter((u     )=>u.team===0&&!moved.some((t     )=>t.key===u.squad)).map((u     )=>({x:u.x,y:u.y}));
   for(const t of moved){
    t.lcc=this.strongholdCover(b,t.door,yard);
    this.units.filter((u     )=>u.squad===t.key).forEach((u     ,i     )=>{const p=this.strongholdSpot({x:t.lcc.x+(i%3-1)*.9,y:t.lcc.y+Math.floor(i/3)*.9},taken2,t.lcc);
     u.x=p.x;u.y=p.y;u.angle=DM.atan2(t.door.y-u.y,t.door.x-u.x);});
   }
   M.teams=teams.filter((t     )=>!t.contain).map((t     )=>({key:t.key,door:doors.indexOf(t.door),window:!!t.door.window}));
   if(ct)other=ct.door;
  }
 }
 M.ccp=teams[0].lcc;
 M.contain=teams.find((t     )=>t.contain)?{key:'CONTAIN',at:(teams.find((t     )=>t.contain)       ) .lcc,door:doors.indexOf(other)}:null;
 /* the holders: the guard with the hostages, the rest about the house */
 const posts=this.strongholdPosts(b,room,nH,nX>0);
 for(let i=0;i<nH;i++){
  const q=posts[i]||posts[posts.length-1];
  const u=this.newInfantry(1,'RIFLE','HOLDERS',this.standable({x:q.x,y:q.y}));
  this.strongholdDressHolder(u,Hd,i,st);
  u.angle=q.face!=null?q.face:0;
  M.holders.push(u.id);
 }
 /* The one who keeps the hostages is the one who means it most: the most committed of them takes the guard's post (the
    first man made had it, and a militant cell's guard was its least committed man as often as not). */
 if(nX>0&&room&&M.holders.length){
  const hs=M.holders.map((id     )=>this.units[id]);
  const g=hs.reduce((a     ,c     )=>c.sh.commit>a.sh.commit?c:a,hs[0]),first=hs[0];
  if(g!==first){const t={x:g.x,y:g.y,a:g.angle};g.x=first.x;g.y=first.y;g.angle=first.angle;first.x=t.x;first.y=t.y;first.angle=t.a;}
  g.sh.role='guard';g.manual=true;g.manualUntil=Infinity;g.roe='free';M.guard=g.id;g.sh.post={x:g.x,y:g.y};
 }
 /* the hostages, kneeling along the wall of their room away from its door */
 if(nX>0&&room){
  const d=b.doors.find((x     )=>!x.exterior&&x.rooms.includes(room.id));
  const spots=this.strongholdSeats(room,d,nX);
  for(let i=0;i<nX;i++){
   const s=spots[i];
   /* at the seat itself: the spawn's own snap to the walking grid put one in the wall beside his room, where no room
      was his and nobody ever came for him */
   const u=this.newInfantry(0,'RIFLE','HOSTAGES',{x:s.x,y:s.y});
   u.x=s.x;u.y=s.y;
   this.strongholdMakeHostage(u,i,st);
   u.angle=s.face;
   M.hostages.push(u.id);
  }
 }
 this.units.forEach((u     ,i     )=>{u.id=i;});
 M.assault=this.units.filter((u     )=>u.team===0&&!u.hostage).map((u     )=>u.id);M.holders=this.units.filter((u     )=>u.team===1).map((u     )=>u.id);
 M.hostages=this.units.filter((u     )=>u.hostage).map((u     )=>u.id);
 const g=this.units.find((u     )=>u.sh&&u.sh.role==='guard');M.guard=g?g.id:null;
 this.squads.forEach((q     )=>{q.initial=this.units.filter((u     )=>u.squad===q.key).length;});
 this.bases=[teams[0].lcc.x,b.x];
 this.rebuildSpatial();
 this.resetCommandNet?.();
 this.operationLimit=SH.limit;
 /* the lights: by day nobody has a lamp on; at dusk and by night every room but the bathroom and the utility room is lit,
    unless the power is off (interior-light.js reads sim.interiorLamps). Cut, they go out when the assault goes. */
 if(st.power==='off')M.lightsOut=0;
 this.strongholdLights(st.power!=='off'&&st.timeOfDay!=='day');
 this.log('THE STRONGHOLD',A.label+', '+this.units.filter((u     )=>u.team===0&&!u.hostage).length+' men, against '+Hd.label.toLowerCase()+', '+nH+
  (nX?', holding '+nX+(nX>1?' hostages':' hostage')+' in the '+(room?room.label:'house'):'')+'. '+b.plan.label[0].toUpperCase()+b.plan.label.slice(1)+' of '+b.rooms.length+' rooms; '+
  (M.teams.length>1?'two teams, front and back.':'one team, at the '+(teams[0].door.label||'door')+'.'));
 if(M.wayIn)this.strongholdEvent('plan','The leader\'s way in: the '+M.wayIn.label+', about '+M.wayIn.price+' s to the hostages as he reckons it'+
  (M.wayIn.others.length?' (the '+M.wayIn.others.join(', the ')+')':'')+'.');
};

/* The house's lamps on or off (interior-light.js bakes them in with the daylight). */
P.strongholdLights=function(lit     ){
 const M=this.stronghold;if(!M)return;
 const b=this.buildings[M.b],set=new Set();
 if(lit)for(const q of b.rooms)if(q.use!=='bath'&&q.use!=='utility')set.add(b.id+':'+q.id);
 this.interiorLamps=set;M.lit=!!lit;
 if(this.interiorRelight&&this._ilBaked)this.interiorRelight();
};
/* A free place near `want`, not on anybody already placed. */
/* ...on the same side of any wall as `anchor` when one is given (the Way in 7.0.4, with its choice on): a man of a team at
   the front door was put on the far side of the garden wall, took twenty seconds to walk round it to the stack, and the
   team gave up on the door as one it could make no progress to. */
P.strongholdSpot=function(want     ,taken     ,anchor     ){
 let p=this.standable?this.standable(want,.3):want;
 const apart=(q     )=>!!anchor&&!this.clearLine(anchor,q);
 for(let k=0;(this.blocked(p.x,p.y,.3)||taken.some((q     )=>Math.hypot(q.x-p.x,q.y-p.y)<.8)||apart(p))&&k<40;k++){
  const a=k*2.39996,d=.6+k*.12;
  p={x:want.x+DM.cos(a)*d,y:want.y+DM.sin(a)*d};
 }
 taken.push(p);return p;
};
/* The last covered place before a door: round the house, out of the windows' sight, five to eleven metres from it. */
P.strongholdCover=function(b     ,door     ,yard     ){
 const cands=[];
 const out=door.axis==='h'?{x:0,y:door.y>b.y?1:-1}:{x:door.x>b.x?1:-1,y:0};
 for(let k=0;k<64;k++){
  const a=k*Math.PI/32,rr=5+(k%4)*2;
  const p={x:door.x+DM.cos(a)*rr,y:door.y+DM.sin(a)*rr};
  if(p.x<3||p.y<3||p.x>this.map.w-3||p.y>this.map.h-3)continue;
  if(Math.abs(p.x-b.x)<b.w/2+1.2&&Math.abs(p.y-b.y)<b.d/2+1.2)continue;
  if(this.blocked(p.x,p.y,.45))continue;
  cands.push(p);
 }
 for(const s of [yard.car,{x:yard.shed.x,y:yard.shed.y},yard.bins,yard.hedge])if(s){
  for(const [dx,dy] of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[1.4,1.4],[-1.4,1.4],[1.4,-1.4],[-1.4,-1.4]]){const p={x:s.x+dx,y:s.y+dy};if(!this.blocked(p.x,p.y,.45))cands.push(p);}
 }
 /* by the walk to the door, not the crow's line: a place beside the car on the drive was 6 m from the front door as the
    crow flies and 22 m by the street and the gate (the car and the garden wall in the way), and the team spent the
    first twenty seconds walking round */
 const approach=this.standable({x:door.x+out.x*1.4,y:door.y+out.y*1.4});
 const walk=(p     )=>{const path=this.pathTo?this.pathTo({x:Math.round(p.x),y:Math.round(p.y),team:0},approach):null;if(!path||!path.length)return null;
  let L=0,a=p;for(const q of path){L+=Math.hypot(q.x-a.x,q.y-a.y);a=q;}return L;};
 const scored=[];
 for(const p of cands){
  const dd=Math.hypot(p.x-door.x,p.y-door.y);if(dd<4||dd>13)continue;
  /* how many windows see it, from where a man would stand inside them */
  let seen=0;
  for(const w of b.windows){
   const q=b.rooms.find((r     )=>r.id===w.room);if(!q)continue;
   const inx=w.axis==='h'?w.x:w.x+(q.cx>w.x?1.2:-1.2),iny=w.axis==='h'?w.y+(q.cy>w.y?1.2:-1.2):w.y;
   if(!this.ray({x:inx,y:iny,z:1.5},{x:p.x,y:p.y,z:1.2}))seen++;
  }
  scored.push({p,seen,dd});
 }
 scored.sort((a,c)=>a.seen-c.seen||a.dd-c.dd);
 let best=null,score=Infinity;
 for(const c of scored.slice(0,14)){
  const L=walk(c.p);if(L==null||L>c.dd*1.6+3)continue;
  const s=c.seen*10+L*.5;
  if(s<score){score=s;best=c.p;}
 }
 return best||this.standable({x:door.x+out.x*7,y:door.y+out.y*7});
};
/* Posts inside: the guard in the hostages' room (set back, on its door); the rest by the house's own defence once the
   fight is on (cqc.js buildingDefence) — at the start, about the house as people in it are: one at the front, one at
   the back, the others in the rooms between. */
P.strongholdPosts=function(b     ,room     ,n     ,guard     ){
 const out=[],plan=b,takeFloor=(q     ,p     )=>this.floorIn?this.floorIn(q,p):p;
 if(guard&&room){
  const d=b.doors.find((x     )=>!x.exterior&&x.rooms.includes(room.id));
  const F=d?(S.cqcHelpers&&S.cqcHelpers.frame?S.cqcHelpers.frame(d,room):{nx:0,ny:1,tx:1,ty:0}):{nx:0,ny:1,tx:1,ty:0};
  const p=d?takeFloor(room,{x:d.x+F.nx*2.4+F.tx*1.4,y:d.y+F.ny*2.4+F.ty*1.4}):{x:room.cx,y:room.cy};
  out.push({x:p.x,y:p.y,face:d?DM.atan2(d.y-p.y,d.x-p.x):0,room:room.id});
 }
 const front=b.rooms.find((q     )=>q.id===b.front.rooms[0]),back=b.rooms.find((q     )=>q.id===b.back.rooms[0]);
 const order=[front,back,...b.rooms.filter((q     )=>q.kind!=='corridor'&&q!==front&&q!==back&&q!==room&&q.use!=='bath')];
 for(let i=0;out.length<n;i++){
  const q=order[i%order.length];if(!q)break;
  const p=takeFloor(q,{x:q.cx+((i>>1)%2?.8:-.8),y:q.cy});
  out.push({x:p.x,y:p.y,face:DM.atan2(b.front.y-p.y,b.front.x-p.x),room:q.id});
 }
 return out;
};
/* Where the hostages kneel: along the wall of the room farthest from its door, spaced, facing the wall. */
P.strongholdSeats=function(room     ,d     ,n     ){
 const walls=[{x0:room.x0+.7,y0:room.y0+.55,x1:room.x1-.7,y1:room.y0+.55,face:-Math.PI/2},{x0:room.x0+.7,y0:room.y1-.55,x1:room.x1-.7,y1:room.y1-.55,face:Math.PI/2},
  {x0:room.x0+.55,y0:room.y0+.7,x1:room.x0+.55,y1:room.y1-.7,face:Math.PI},{x0:room.x1-.55,y0:room.y0+.7,x1:room.x1-.55,y1:room.y1-.7,face:0}];
 const mid=(w     )=>({x:(w.x0+w.x1)/2,y:(w.y0+w.y1)/2});
 walls.sort((a,c)=>(d?Math.hypot(mid(c).x-d.x,mid(c).y-d.y):0)-(d?Math.hypot(mid(a).x-d.x,mid(a).y-d.y):0));
 const out       =[];
 for(const w of walls){
  const L=Math.hypot(w.x1-w.x0,w.y1-w.y0),k=Math.max(1,Math.floor(L/.8)+1);
  for(let i=0;i<k&&out.length<n;i++){const t=k===1?.5:i/(k-1);const p={x:w.x0+(w.x1-w.x0)*t,y:w.y0+(w.y1-w.y0)*t};
   if(!this.blocked(p.x,p.y,.22)&&p.x>room.x0+.35&&p.x<room.x1-.35&&p.y>room.y0+.35&&p.y<room.y1-.35&&!out.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.7))out.push({x:p.x,y:p.y,face:w.face});}
  if(out.length>=n)break;
 }
 while(out.length<n)out.push({x:room.cx,y:room.cy,face:0});
 return out;
};

/* ---- the men ------------------------------------------------------------------------------------------------------ */
const SKILL_KEYS=['marksmanship','fieldcraft','discipline','composure','leadership','fitness','observation','acquisition','handling','tactics'];
function setSkills(p     ,level     ,spread     ,seed     ){
 p.skills=p.skills||{};
 for(const [i,k] of SKILL_KEYS.entries())p.skills[k]=clamp(level+(hash(seed,i)-.5)*spread,.05,.98);
 p.skillsAtStart={...p.skills};
}
P.strongholdGuns=function(u     ,list     ){
 u.shGuns=list.filter(Boolean);
 const id=u.shGuns[0];
 u.weapon=classOf(id);u.role=u.weapon;u.weaponId=null;
 if(this.equipWeapon&&this.equipWeapon(u,id)){}else this.ensureWeapon?.(u);
 if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
};
P.strongholdDressAssault=function(u     ,A     ,i     ,t     ,k     ){
 u.kitIssued=true;u.faction=A.faction;
 const arch=A.arch[i%A.arch.length];
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const level=({swat8:.86,swat1:.74,sf:.92,infRegular:.62,infRecruit:.5,i44vet:.6,i44repl:.46,pol12:.55,polRookie:.44}       )[arch]||.6;
 if(p){setSkills(p,level,.12,this.operationSeed*31+k);p.traits={...(p.traits||{}),composure:clamp(level+(hash(k,7)-.5)*.2,.1,.98),discipline:clamp(level+(hash(k,9)-.5)*.15,.1,.98)};
  p.experience=level>.8?'Veteran':level>.55?'Regular':'Recruit';p.serviceMonths=Math.round(level*140);p.training=level;p.quirks=[];}
 if(this.cqbDress)this.cqbDress(u,arch,'sh-a-'+(this.operationSeed||0)+'-'+k);
 const gun=A.pistolMen&&i>0&&i%3===2?A.guns[2]:A.guns[i%A.guns.length];
 this.strongholdGuns(u,[gun,A.side].filter(Boolean));
 u.armour=JSON.parse(JSON.stringify(A.armour));u.headgear=A.armour.helmet?'helmet':'cap';
 if(A.nvg)u.nightSight=true;
 u.shKit={flash:A.flash,frag:A.frag,light:!!A.light};
 /* the breacher's tools: the first man of each team carries the first of the force's methods, the second the next */
 const tools=A.breach||['kick'],me=i<tools.length?tools[i]:null;
 u.breach={skill:clamp(level+.05,.2,.98)};
 /* (A mate's hands 7.251) a charge breacher knows the charge (u.breach.charge) and carries two: his charges, where his outfit
    carries charges (in his pack, or on his back panel), weighed and drawn with the rest of his load, not a count of their own */
 if(me==='ram')u.breach.ram=true;else if(me==='shotgun')u.breach.shotgun=true;else if(me==='charge'){u.breach.charge=true;u.charges=2;}
 u.sh={side:'assault',team:t.key};
 u.roe='free';u.stanceOrder='auto';u.morale=1;u.suppression=0;u.path=[];u.goal=null;u.slot=null;
};
P.strongholdDressHolder=function(u     ,Hd     ,i     ,st     ){
 u.kitIssued=true;u.faction=Hd.faction;
 const k=1000+i,seed=(this.operationSeed||0)*17+k;
 const level=Hd.skill[0]+hash(seed,1)*(Hd.skill[1]-Hd.skill[0]);
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const nerve=Hd.nerve[0]+hash(seed,2)*(Hd.nerve[1]-Hd.nerve[0]),commit=Hd.commit[0]+hash(seed,3)*(Hd.commit[1]-Hd.commit[0]);
 if(p){setSkills(p,level,.14,seed);p.traits={...(p.traits||{}),composure:nerve,discipline:clamp(level,.1,.9)};p.experience=level>.6?'Regular':'Recruit';p.quirks=[];p.training=level;}
 const arch=st.holders==='soldiers'?'infRegular':st.holders==='cell'?'civVet':st.holders==='gang'?'civGun':'civ';
 if(this.cqbDress)this.cqbDress(u,arch,'sh-h-'+(this.operationSeed||0)+'-'+k);
 const gun=Hd.guns[i%Hd.guns.length];
 this.strongholdGuns(u,[gun]);
 u.armour=Hd.armour?JSON.parse(JSON.stringify(Hd.armour)):null;u.headgear=Hd.armour&&Hd.armour.helmet?'helmet':'bare';
 u.shKit={frag:Hd.frag||0,flash:0};
 u.sh={side:'holders',role:'holder',commit,nerve,mode:'WATCH',alarm:0,since:0,why:null};
 u.roe='free';u.stanceOrder='auto';u.morale=1;u.suppression=0;u.path=[];u.goal=null;u.slot=null;
};
P.strongholdMakeHostage=function(u     ,i     ,st     ){
 const seed=(this.operationSeed||0)*29+i;
 u.civilian=true;u.vip=true;u.hostage={i,state:'HELD',fear:.35,nerve:.15+hash(seed,1)*.65,bound:hash(seed,2)<.5,since:0,reactAt:null,leader:null,hurt:false,out:false,by:null};
 u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];u.sidearm=null;u.grenadeLoad=null;u.grenades=0;u.meleeArm='hands';
 u.noFirearm=true;u.weaponId=null;u.shGuns=null;
 u.routine={pose:'walk',unarmed:true,dress:'civilian',face:0};u.armour=null;u.headgear='bare';
 const p=this.ensurePerson?this.ensurePerson(u):null;if(p){p.experience='Civilian';p.skills=p.skills||{};}
 /* held: a captive of the holders, as a prisoner is (prisoners.js), kneeling */
 u.prisoner=true;u.custody=1;u.alive=false;u.path=[];u.seen=[];u.goal=null;u.holdFire=true;u.roe='hold';u.posture='crouch';
 u.pw={state:'HOSTAGE',since:0,how:'hostage',party:null,slot:0,worked:0,searched:true,processed:true,id:0,low:'knees',spoil:{weapon:null,rounds:0,magazines:0}};
 u.intent=u.hostage.bound?'Held: kneeling, hands tied':'Held: kneeling against the wall';
};
/* An assault man's kit and a holder's: the guns this match gave them, whatever their role would pick. */
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){if(u&&u.shGuns&&u.shGuns.length)return u.shGuns;return baseOptions?baseOptions.call(this,u):[];};
const baseIssue=P.grenadeIssue;
if(baseIssue)P.grenadeIssue=function(u     ){
 const load=baseIssue.call(this,u);
 if(on(this)&&u&&u.shKit){for(const k in load)load[k]=0;load.FLASH=u.shKit.flash||0;load.FRAG=u.shKit.frag||0;}
 return load;
};

/* The rules of engagement of a hostage rescue: nothing that kills everybody in a room goes into a house people are
   being held in. A section that clears houses grenade first (FM 31-50, Battle Drill 6's "grenade first into a room known
   occupied") is told there are hostages inside and keeps its fragmentation grenades on its belt until they are out;
   the stun grenade is what it has. Thrown anyway, in the battery, they came back out of the doorways into the stacks
   that threw them (79 rounds and fragments of ours into our own in five infantry matches). */
const baseThrow=P.throwGrenade;
if(baseThrow)P.throwGrenade=function(u     ,at     ,kind     ){
 /* a throw already in his hands (kit.js asked before it began, and asks again at the release) is not called back */
 if(u&&u.hands&&u.hands.act==='grenade')return baseThrow.call(this,u,at,kind);
 if(on(this)&&u&&u.team===0&&!u.hostage&&(kind==='FRAG'||kind==='HE'||kind==='MOLOTOV'||kind==='WP')){
  const M=this.stronghold,b=this.buildings[M.b];
  const inside=M.hostages.some((id     )=>{const h=this.units[id];return h&&!h.dead&&!h.hostage.out;});
  if(inside&&at&&Math.abs(at.x-b.x)<b.w/2+3&&Math.abs(at.y-b.y)<b.d/2+3){SH.stats.roeHeld=(SH.stats.roeHeld||0)+1;return false;}
 }
 /* ...and the holders' own: a grenade thrown inside a small house with stud partitions goes off among its own side. In
    the battery the soldiers holding a house put 334 fragments into each other in five matches, the men in the next
    room throwing through the doorway at the stack. A man in a house knows where his own are: no fragmentation grenade
    where one of them, or a hostage they mean to keep, is within eight metres of it with nothing but studding between
    (burstSafety, devices.js, prices the landing and the rebound, and in this house lets the throw go: its own fix is
    for its own study). */
 if(on(this)&&u&&u.team===1&&(kind==='FRAG'||kind==='HE')&&at&&!(u.sh&&u.sh.mode==='KILL')){
  const M=this.stronghold;
  const care=M.holders.map((id     )=>this.units[id]).filter((v     )=>v&&v!==u&&!v.dead&&!v.pw).concat(M.hostages.map((id     )=>this.units[id]).filter((h     )=>h&&!h.dead&&!h.hostage.out));
  /* brick between at the height of a man's legs and of his chest: under a sill alone is a window, and the fragments of a
     grenade dropped out of the front window onto the stack came back in through it (187 into their own in one match) */
  const at_=(a     ,c     ,h     )=>{for(const o of this.collisionCandidates?this.collisionCandidates({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h}):[]){
   if(o.hp<=0||!CinderMaterials.of(o).stopsFrags||(o.z||0)>h)continue;
   if(CinderSim.segmentBox({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h},o))return true;}return false;};
  const hard=(a     ,c     )=>at_(a,c,.8)&&at_(a,c,1.5);
  if(care.some((v     )=>Math.hypot(v.x-at.x,v.y-at.y)<8&&!hard(at,v))){SH.stats.ownGrenadeHeld=(SH.stats.ownGrenadeHeld||0)+1;return false;}
 }
 return baseThrow.call(this,u,at,kind);
};

/* ---- what the people in the house hear ----------------------------------------------------------------------------- */
/* A noise at a place: its level at a metre less spreading, and less what is between it and each person (a stud wall
   about nine decibels, a door twelve, brick eighteen: EST, plausible transmission losses for impulsive sound). */
P.strongholdHeard=function(p     ,L1     ,v     ){
 const a={x:p.x,y:p.y,z:1.4},c={x:v.x,y:v.y,z:1.4};
 const d=Math.max(1,Math.hypot(a.x-c.x,a.y-c.y));
 let loss=0;
 if(this.collisionCandidates&&CinderSim.segmentBox){
  for(const o of this.collisionCandidates(a,c)){
   if(o.hp<=0||o.furniture||o.yard||(o.z||0)>1.6||(o.h||0)<1.5)continue;
   if(!CinderSim.segmentBox(a,c,o))continue;
   loss+=o.leaf?12:o.material==='brick'||o.material==='concrete'?18:o.material==='wood'?9:12;
   if(loss>40)break;
  }
 }
 return L1-20*Math.log10(d)-loss;
};
P.strongholdNoise=function(n     ){
 if(!on(this))return;
 const M=this.stronghold;
 for(const id of M.holders.concat(M.hostages)){
  const v=this.units[id];if(!v||v.dead||(v.team===1&&!v.alive))continue;
  if(n.by!=null&&this.units[n.by]&&this.units[n.by].team===v.team&&!v.hostage)continue;
  const got=this.strongholdHeard(n,n.L||110,v);
  if(got<SH.heard)continue;
  const s=clamp((got-SH.heard)/40,0,1);
  if(v.hostage)this.strongholdFright(v,s,n);
  else this.strongholdAlarm(v,s,n.kind,n);
 }
 if((n.kind==='breach'||n.kind==='bang'||n.kind==='shot')&&M.breachAt==null&&n.by!=null&&this.units[n.by]&&this.units[n.by].team===0){
  M.breachAt=this.time;M.phase='BREACH';this.strongholdEvent('breach',n.kind==='breach'?(n.glass?'A window goes in':'The door goes in'):'The house knows');}
};
P.strongholdEvent=function(kind     ,text     ){const M=this.stronghold;M.events.push({t:Math.round(this.time*10)/10,kind,text});this.log('STRONGHOLD',text);};
/* A holder who knows they are coming: he turns to it, and tells the others; the guard begins to choose. */
P.strongholdAlarm=function(u     ,s     ,kind     ,at     ){
 const m=u.sh;if(!m||!u.alive)return;
 const was=m.alarm;m.alarm=Math.max(m.alarm,s);m.alarmAt??=this.time;
 if(at&&m.role!=='guard'&&s>.3&&!(u.seen&&u.seen.length)){const a=bearing(u,at);u.holdFace=a;u.angle=a;}
 if(was<.3&&m.alarm>=.3){
  const M=this.stronghold;
  if(M.alarm.at==null){M.alarm={at:this.time,why:kind};if(M.breachAt==null){M.compromisedAt=this.time;this.strongholdEvent('compromised','The house is alerted ('+(kind==='seen'?'a man seen at a window':kind)+')');}}
  if(m.role!=='guard'&&this.time-(m.calledAt||-9)>6){m.calledAt=this.time;
   const words=this.stronghold.Hd===S.strongholdHolders.soldiers?'CONTACT! THE DOOR!':this.stronghold.A.calls==='police'?'COPS! THEY\'RE HERE!':'THEY\'RE COMING IN!';
   this.shout?.(this.sectionAI&&this.sectionAI.HOLDERS,u,words,'flash');
   for(const id of this.stronghold.holders){const v=this.units[id];if(v&&v!==u&&v.alive&&dist(u,v)<14)this.strongholdAlarm(v,.6,'shout',null);}}
 }
};
/* A hostage's fright: fear rises with what reached him, steadied by his own nerve. */
P.strongholdFright=function(u     ,s     ,n     ){
 const h=u.hostage;if(!h||u.dead||h.out)return;
 h.fear=clamp(h.fear+s*.7*(1-.5*h.nerve),0,1);
 if(h.state==='HELD'&&h.reactAt==null)h.reactAt=this.time+SH.react[0]+(SH.react[1]-SH.react[0])*(1-h.nerve)*.9;
 if(n&&n.kind==='down'&&(h.state==='HELD'||h.state==='FROZEN'||h.state==='FLEE'))h.told=this.time;
};

/* ---- the guard ----------------------------------------------------------------------------------------------------- */
P.strongholdGuard=function(u     ){
 const M=this.stronghold,m=u.sh,b=this.buildings[M.b],room=b.rooms.find((q     )=>q.id===M.room);
 if(!m||!u.alive||u.incapacitated)return;
 /* he sees them himself */
 const seen=(u.seen||[]).map((id     )=>this.unitById(id)).filter((v     )=>v&&v.alive&&v.team===0&&!v.hostage);
 if(seen.length)this.strongholdAlarm(u,1,'seen',seen[0]);
 const hostages=M.hostages.map((id     )=>this.units[id]).filter((h     )=>h&&!h.dead&&!h.hostage.out);
 const door=room?b.doors.find((x     )=>!x.exterior&&x.rooms.includes(room.id)):null;
 if(m.mode==='WATCH'){
  if(m.alarm>=.3){m.mode='ALERT';const stun=Math.max(0,(u.stunUntil||0)-this.time);
   m.decideAt=this.time+SH.decide.fast+(SH.decide.slow-SH.decide.fast)*(1-m.nerve)+stun;m.why='Something is happening';}
  else{this.strongholdPin(u,m.post,door?{x:door.x,y:door.y}:null,'crouch','Guarding the hostages');return;}
 }
 if(m.mode==='ALERT'){
  this.strongholdPin(u,m.post,door?{x:door.x,y:door.y}:null,'crouch','Something is happening: on the door');
  if(this.time<m.decideAt||(u.stunUntil||0)>this.time)return;
  this.strongholdChoose(u,hostages,door,seen);
 }
 /* He chooses again when the fight in front of him changes: one of his own down, or them at his door. A committed man
    who sees it is over may turn on the hostages then; a frightened one may give himself up; a steady one fights on. */
 if((m.mode==='FIGHT'||m.mode==='HIDE')&&this.time>=(m.rethinkAt||0)){
  m.rethinkAt=this.time+SH.rethink;
  const M2=this.stronghold,mates=M2.holders.map((id     )=>this.units[id]).filter((v     )=>v&&v!==u),downN=mates.filter((v     )=>!v.alive||v.incapacitated||v.pw).length;
  const atDoor=seen.some((v     )=>dist(v,u)<6)||door&&M2.assault.some((id     )=>{const v=this.units[id];return v&&v.alive&&dist(v,door)<2.2;});
  if(downN>(m.downSeen||0)||atDoor&&!m.atDoorSeen){m.downSeen=downN;m.atDoorSeen=m.atDoorSeen||atDoor;
   const was=m.mode;this.strongholdChoose(u,hostages,door,seen);
   if(m.mode===was){m.spot=m.spot||null;}}
 }
 const act=m.mode;
 if(act==='FIGHT'){
  if(!m.spot){
   /* the corner of the room farthest from the door with something in front of it, or simply the far corner */
   const cs=room?[[room.x0+.7,room.y0+.7],[room.x1-.7,room.y0+.7],[room.x0+.7,room.y1-.7],[room.x1-.7,room.y1-.7]].map(([x,y])=>({x,y})):[{x:u.x,y:u.y}];
   cs.sort((a,c)=>door?Math.hypot(c.x-door.x,c.y-door.y)-Math.hypot(a.x-door.x,a.y-door.y):0);
   m.spot=cs.find(p=>!this.blocked(p.x,p.y,.3))||cs[0];
  }
  u.roe='free';this.strongholdPin(u,m.spot,door?{x:door.x,y:door.y}:null,'crouch','Fighting the door from the back of the room');
 }else if(act==='HIDE'){
  if(!m.spot){
   const fs=this.objects.filter((o     )=>o.furniture&&o.hp>0&&o.room===M.room&&o.h>=.5);
   let best=null,bd=-1;for(const f of fs){const away=door?Math.hypot(f.x-door.x,f.y-door.y):0;if(away>bd){bd=away;best=f;}}
   if(best&&door){const ax=best.x-door.x,ay=best.y-door.y,l=Math.hypot(ax,ay)||1,r=Math.max(best.w,best.d)/2+.5;
    m.spot=this.standable({x:best.x+ax/l*r,y:best.y+ay/l*r},.3);}else m.spot={x:u.x,y:u.y};
  }
  /* he holds his fire until he is found */
  const close=seen.some((v     )=>dist(u,v)<3.5);
  u.roe=close?'free':'hold';
  this.strongholdPin(u,m.spot,door?{x:door.x,y:door.y}:null,'prone','Hiding behind the '+((this.objects.find((o     )=>o.furniture&&Math.hypot(o.x-m.spot.x,o.y-m.spot.y)<1.6)||{}).furniture||'furniture'));
 }else if(act==='SHIELD')this.strongholdShield(u,hostages,door,seen);
 else if(act==='KILL')this.strongholdKill(u,hostages,door);
};
/* Keep him where his mind put him: his own slot, the section never moving him (he is manual). */
P.strongholdPin=function(u     ,at     ,face     ,posture     ,why     ){
 if(!at)return;
 if(dist(u,at)>.45){if(!u.path||!u.path.length||!u.goal||Math.hypot(u.goal.x-at.x,u.goal.y-at.y)>.4){u.goal={x:at.x,y:at.y};u.path=this.pathTo?this.pathTo(u,at):[];}}
 else{u.path=[];if(face&&!(u.seen&&u.seen.length))u.holdFace=bearing(u,face);}
 u.stanceOrder=posture||'auto';
 u.intent=why;
};
/* His choice, from what he believes: the men coming, his own side, the hostages within his reach, who he is. */
P.strongholdChoose=function(u     ,hostages     ,door     ,seen     ){
 const M=this.stronghold,m=u.sh;
 const police=M.A.calls==='police';
 const mates=M.holders.map((id     )=>this.units[id]).filter((v     )=>v&&v!==u);
 const down=mates.filter((v     )=>!v.alive||v.incapacitated||v.pw).length,up=mates.length-down;
 /* what he believes is coming: the men he has seen, the doors he has heard go, more if the breach was loud */
 const heardDoors=(this.leaves||[]).filter((l     )=>l.state!=='shut'&&l.door.exterior).length;
 const threat=clamp(seen.length*.35+heardDoors*.45+(M.breachAt!=null?.3:0)-up*.2,0,2);
 const near=hostages.filter((h     )=>dist(h,u)<4.5).sort((a     ,c     )=>dist(a,u)-dist(c,u));
 const n=m.nerve,c=m.commit;
 const U     ={
  FIGHT:.32+.45*n+.25*c-.22*threat+(u.weapon!=='PISTOL'?.08:0),
  SHIELD:near.length?.18+.32*(1-n)+.28*c*(police?1:.55)+(police?.22:0)-(seen.some((v     )=>dist(v,u)<2.5)?.3:0):-9,
  /* only a man who came prepared to die (commitment over .8) and believes it is over: his mates falling, or them at his
     door. The Iranian Embassy's gunmen began shooting the hostages as the assault came in (1980); most hostage-takers,
     cornered, fight or give up, and the hostages who die die in the crossfire. */
  KILL:near.length&&c>.8&&(down>=Math.max(1,mates.length/2)||threat>1.1||m.atDoorSeen)?(c-.75)*4.2+(1-n)*.25+(m.atDoorSeen?.2:0):-9,
  YIELD:(1-c)*(.3+.7*(1-n))*threat*1.35+(police?.12:-.12)-.18,
  HIDE:(1-n)*.42-c*.22+.05
 };
 let best='FIGHT',bv=-Infinity;
 for(const k of ['FIGHT','SHIELD','HIDE','YIELD','KILL']){const v=U[k]+hash(u.id,k.length,this.operationSeed|0)*.02;if(v>bv){bv=v;best=k;}}
 const same=m.mode===best;m.mode=best;m.since=same?m.since:this.time;if(!same)m.spot=null;m.U=U;m.target=best==='SHIELD'||best==='KILL'?(near[0]?near[0].id:null):null;
 m.why={FIGHT:'He will fight them at the door',SHIELD:'He takes a hostage in front of him',HIDE:'He hides',YIELD:'He gives himself up',KILL:'He turns on the hostages'}[best];
 if(same)return;
 SH.stats[({FIGHT:'fights',SHIELD:'shields',HIDE:'hides',YIELD:'yields',KILL:'kills'}       )[best]]++;
 this.strongholdEvent('guard',(this.ensurePerson?.(u)?.name||'The guard')+': '+m.why.toLowerCase()+' (nerve '+n.toFixed(2)+', commitment '+c.toFixed(2)+').');
 if(best==='YIELD')this.strongholdYield(u);
};
P.strongholdYield=function(u     ){
 if(!u.alive||u.pw)return;
 u.manual=false;
 if(this.takePrisoner)this.takePrisoner(u,0,'surrendered');else{u.alive=false;u.surrendered=true;}
 u.intent='Gives himself up: weapon down, on his knees';
 this.shout?.(this.sectionAI&&this.sectionAI.HOLDERS,u,'DON\'T SHOOT! I GIVE UP!','flash');
};
/* The shield: he goes to the nearest hostage, pulls him up in front of himself, and holds him between himself and the
   door; every few seconds he chooses again from what is in front of him. */
P.strongholdShield=function(u     ,hostages     ,door     ,seen     ){
 const m=u.sh,h=hostages.find((x     )=>x.id===m.target)||hostages.sort((a     ,c     )=>dist(a,u)-dist(c,u))[0];
 if(!h){m.mode='FIGHT';return;}
 m.target=h.id;
 const face=seen[0]||(door?{x:door.x,y:door.y}:{x:u.x+1,y:u.y});
 if(h.hostage.state!=='SHIELD'){
  /* to him */
  if(dist(u,h)>.9){this.strongholdPin(u,{x:h.x,y:h.y},face,'stand','Going for a hostage');return;}
  h.hostage.state='SHIELD';h.hostage.by=u.id;h.posture='stand';h.pw.low=null;h.intent='Held in front of him, a gun at the head';
  m.heldAt=this.time;m.rethinkAt=this.time+SH.rethink;
  this.shout?.(this.sectionAI&&this.sectionAI.HOLDERS,u,'STAY BACK! I\'LL KILL THEM! STAY BACK!','flash');
 }
 /* held: he faces the door or the man he can see, the hostage a step in front of him on that line */
 const a=DM.atan2(face.y-u.y,face.x-u.x);
 u.path=[];u.stanceOrder='stand';u.holdFace=a;u.angle=a;u.roe='hold';u.shShield=h.id;
 h.x=u.x+DM.cos(a)*SH.shield.ahead;h.y=u.y+DM.sin(a)*SH.shield.ahead;h.angle=a;h.posture='stand';
 u.intent='Holding a hostage in front of him';
 if(this.time<m.rethinkAt)return;
 m.rethinkAt=this.time+SH.rethink;
 /* what is in front of him now */
 const close=seen.filter((v     )=>dist(v,u)<SH.shield.range);
 if(!close.length)return;
 const M=this.stronghold,mates=M.holders.map((id     )=>this.units[id]).filter((v     )=>v&&v!==u);
 const allDown=mates.every((v     )=>!v.alive||v.incapacitated||v.pw);
 const n=m.nerve,c=m.commit,t=this.time-m.heldAt;
 const U     ={HOLD:.4+.3*n-.04*t,YIELD:(1-c)*(.25+.6*(1-n))+(allDown?.25:0)+.03*t-.2,KILL:c>.82&&allDown?(c-.8)*3:-9,FIGHT:n*.4+c*.25-.25*close.length};
 let best='HOLD',bv=-Infinity;for(const k of ['HOLD','YIELD','FIGHT','KILL']){const v=U[k]+hash(u.id,k.length,7)*.02;if(v>bv){bv=v;best=k;}}
 if(best==='HOLD')return;
 this.strongholdRelease(u,h);
 if(best==='YIELD'){m.mode='YIELD';this.strongholdEvent('guard','The guard lets the hostage go and gives himself up.');this.strongholdYield(u);}
 else if(best==='KILL'){m.mode='KILL';m.target=h.id;this.strongholdEvent('guard','The guard turns his gun on the hostage.');}
 else{m.mode='FIGHT';u.roe='free';this.strongholdEvent('guard','The guard pushes the hostage away and fires at them.');}
};
P.strongholdRelease=function(u     ,h     ){
 if(u)u.shShield=null;
 if(h&&h.hostage&&h.hostage.state==='SHIELD'){h.hostage.state='DOWN';h.posture='prone';h.pw.low='prone';h.hostage.by=null;h.intent='Thrown down, flat on the floor';}
};
/* The worst of it: he fires at them, the nearest first, while nobody stops him. */
P.strongholdKill=function(u     ,hostages     ,door     ){
 const m=u.sh;
 const live=hostages.filter((h     )=>!h.dead&&!h.hostage.hitBy);
 const h=live.find((x     )=>x.id===m.target)||live.sort((a     ,c     )=>dist(a,u)-dist(c,u))[0];
 if(!h){m.mode='FIGHT';u.roe='free';return;}
 m.target=h.id;
 u.path=[];const a=bearing(u,h);u.holdFace=a;u.angle=a;u.intent='Firing on the hostages';
 if(this.time<(m.nextShot||0)||(u.reloadUntil||0)>this.time||(u.stunUntil||0)>this.time)return;
 m.nextShot=this.time+.55+(1-m.nerve)*.4;
 this.strongholdFire(u,h,1.0);
 m.shots=(m.shots||0)+1;
 if(m.shots%2===0)m.target=null;
};
/* A shot at a man the shooting code does not aim at (a hostage is not a target to anybody): a round of his own weapon
   along the line to the point, with the battle's own ballistics, sound and flash. */
P.strongholdFire=function(u     ,t     ,zUp     ){
 const spec=this.weaponSpec?this.weaponSpec(u):null;if(!spec||(u.rounds||0)<=0){if(this.reloadWeapon)this.reloadWeapon(u);return false;}
 const m=this.muzzleAt?this.muzzleAt(u):{x:u.x,y:u.y,z:1.5},g=this.heightAt?this.heightAt(t.x,t.y)||0:0,to={x:t.x,y:t.y,z:g+(t.posture==='prone'?.25:t.posture==='crouch'?.75:1.1)*zUp};
 const L=Math.hypot(to.x-m.x,to.y-m.y,to.z-m.z)||1,speed=spec.speed||360,k=speed/L;
 const sk=this.skill?this.skill(u,'marksmanship'):.5,wob=(1-sk)*.04;
 const ex=(hash(u.id,this.tick|0,1)-.5)*wob,ey=(hash(u.id,this.tick|0,2)-.5)*wob;
 this.projectiles.push({x:m.x,y:m.y,z:m.z,px:m.x,py:m.y,pz:m.z,vx:(to.x-m.x)*k+ex*speed,vy:(to.y-m.y)*k+ey*speed,vz:(to.z-m.z)*k,team:u.team,owner:u.id,
  kind:'bullet',energy:spec.energy||500,mass:spec.mass||.008,drag:spec.drag||.0012,penetration:spec.penetration||0,round:null,blastScale:1,muzzle:speed,life:3,ignored:new Set(),bounces:0,
  bodyIgnored:new Set([u.id]),weaponId:u.weaponId,shStray:true});
 u.rounds--;u.shotAt=this.time;u.cooldown=Math.max(u.cooldown||0,.3);
 this.effects?.push({x:m.x,y:m.y,z:m.z,type:'muzzle',life:.06,max:.06,scale:u.weapon==='PISTOL'?.6:1,owner:u.id,angle:DM.atan2(to.y-m.y,to.x-m.x)});
 this.sound?.(u.weapon==='PISTOL'?'rifle':'rifle',{x:u.x,y:u.y,weaponId:u.weaponId,angle:DM.atan2(to.y-m.y,to.x-m.x),team:u.team});
 this.strongholdNoise({x:u.x,y:u.y,kind:'shot',L:150,by:u.id});
 return true;
};

/* ---- the assault's fire, and the shield -------------------------------------------------------------------------- */
/* Nobody of the assault fires with a hostage in his line; at a man holding one, only a man good enough for the head
   past the hostage's, at a range he can make it, fires, and he aims at the head. */
const baseAim=P.aimPointFor;
if(baseAim)P.aimPointFor=function(u     ,target     ){
 const r=baseAim.call(this,u,target);
 if(!on(this)||!u||u.team!==0||u.hostage||!target||target.team!==1||!r||r.z==null)return r;
 const M=this.stronghold,hs=M.hostages.map((id     )=>this.units[id]).filter((h     )=>h&&!h.dead&&!h.hostage.out);
 if(!hs.length)return r;
 const m=this.muzzleAt?this.muzzleAt(u):{x:u.x,y:u.y,z:1.5};
 const sk=this.skill?(this.skill(u,'marksmanship')*.6+this.skill(u,'composure')*.4):.5;
 const margin=SH.shield.margin[0]+(SH.shield.margin[1]-SH.shield.margin[0])*sk;
 const clear=(to     ,pad     )=>!hs.some((h     )=>this.bodyVolumes(h).some((bx     )=>{const e={x:bx.x,y:bx.y,z:bx.z,w:bx.w+pad*2,d:bx.d+pad*2,h:bx.h+pad*2,yaw:bx.yaw||0,yc:bx.yc,ys:bx.ys};
  e.z-=pad;return!!CinderSim.segmentBox(m,to,e);}));
 const g=this.heightAt?this.heightAt(target.x,target.y)||0:0;
 if(target.shShield!=null){
  /* the shot that ends a hostage-taking: his head past the hostage's, close enough, by a man good enough for it */
  const head={x:target.x,y:target.y,z:g+1.62*(this.bodyK?this.bodyK(target):1)};
  const d=dist(u,target);
  if(d<=SH.shield.range&&sk>=.6&&!((u.stunUntil||0)>this.time)&&clear(head,margin)){SH.stats.headShots++;return{z:head.z,part:'head',x:head.x,y:head.y};}
  SH.stats.heldFire++;u.intent='Holding fire: a hostage in front of him';
  if(this.time-(u._shDownAt||-9)>3){u._shDownAt=this.time;this.shout?.(this.sectionAI&&this.sectionAI[u.squad],u,'DROP THE GUN! DROP IT!','flash');}
  return{z:null,why:'hostage'};
 }
 const to={x:r.x!=null?r.x:target.x,y:r.y!=null?r.y:target.y,z:r.z};
 if(!clear(to,.05)){SH.stats.heldFire++;u.intent='Check fire: a hostage in his line';return{z:null,why:'hostage'};}
 return r;
};
/* A man holding a house knows where his own are in it, and where the people he is keeping are: he does not fire through
   the wall of the room they are in, nor past the man he is aiming at into it (line-of-fire.js checks only the men in
   front of the mark, and a holder hosing the hall through the partition killed his own guard on two seeds in four).
   The hostages are worth something to them alive; only a man who has turned on them does not care. */
const aimH=P.aimPointFor;
P.aimPointFor=function(u     ,target     ){
 const r=aimH.call(this,u,target);
 if(!on(this)||!u||u.team!==1||!r||r.z==null||u.sh&&u.sh.mode==='KILL')return r;
 const M=this.stronghold,m=this.muzzleAt?this.muzzleAt(u):{x:u.x,y:u.y,z:1.5};
 const to={x:r.x!=null?r.x:target.x,y:r.y!=null?r.y:target.y,z:r.z};
 const L=Math.hypot(to.x-m.x,to.y-m.y)||1,far={x:m.x+(to.x-m.x)/L*(L+4),y:m.y+(to.y-m.y)/L*(L+4),z:to.z};
 const care=M.holders.map((id     )=>this.units[id]).filter((v     )=>v&&v!==u&&v.alive&&!v.pw).concat(u.sh&&u.sh.commit>.8?[]:M.hostages.map((id     )=>this.units[id]).filter((h     )=>h&&!h.dead&&!h.hostage.out));
 for(const v of care){
  if(Math.hypot(v.x-u.x,v.y-u.y)>L+4.5)continue;
  if(this.bodyVolumes(v).some((bx     )=>!!CinderSim.segmentBox(m,far,{x:bx.x,y:bx.y,z:bx.z-.2,w:bx.w+.4,d:bx.d+.4,h:bx.h+.4,yaw:bx.yaw||0,yc:bx.yc,ys:bx.ys}))){
   u.intent=v.hostage?'Not firing through the hostages':'Not firing: one of his own beyond';return{z:null,why:'own'};}
 }
 return r;
};

/* ---- the hostages -------------------------------------------------------------------------------------------------- */
P.strongholdHostages=function(dt     ){
 const M=this.stronghold,b=this.buildings[M.b];
 for(const id of M.hostages){
  const u=this.units[id];if(!u||!u.hostage)continue;
  const h=u.hostage;
  if(u.dead){if(!h.deadAt){h.deadAt=this.time;h.state='DEAD';this.strongholdEvent('hostage','A hostage is dead'+(u.lastHitBy!=null?' (shot by '+(this.units[u.lastHitBy]&&this.units[u.lastHitBy].team===0?'the assault':'a holder')+')':'')+'.');}continue;}
  if((u.wounds||[]).length&&!h.hurt){h.hurt=true;}
  if(h.out)continue;
  /* stunned: nothing until it passes, then flat */
  if((u.stunUntil||0)>this.time){if(h.state!=='SHIELD'&&h.state!=='FOLLOW'){h.state='DOWN';u.posture='prone';u.pw.low='prone';u.intent='Stunned, on the floor';}continue;}
  /* Wounded past walking: out of the file he was being led in (the man behind him followed him, and both stayed in the
     house), down where he lies until a man of the assault carries him out (strongholdCarry), and out once he is set down
     at their casualty point, where the team formed up, or anywhere outside the house (7.3.3). */
  if(u.incapacitated){
   u.posture='prone';u.pw.low='prone';
   if(h.state==='FOLLOW'||h.state==='SECURED')h.state='DOWN';
   if(u.draggedBy==null&&(Math.abs(u.x-b.x)>b.w/2+1.5||Math.abs(u.y-b.y)>b.d/2+1.5||M.ccp&&dist(u,M.ccp)<3.5)){
    h.out=true;h.carried=true;h.state='OUT';h.outAt=this.time;u.intent='Carried out of the house';
    const a=h.bearer!=null?this.units[h.bearer]:null;if(a&&a.sh&&a.sh.bearer===u.id)a.sh.bearer=null;
    this.strongholdEvent('hostage','A wounded hostage is carried out.');
   }else this.strongholdCarry(u,h);
   continue;
  }
  if(h.state==='SHIELD'){const g=this.units[h.by];if(!g||!g.alive||g.incapacitated||g.pw){this.strongholdRelease(g,u);}continue;}
  /* told to get down by the assault in his room: most do, the terrified freeze */
  if(h.told!=null&&h.state!=='DOWN'&&h.state!=='FOLLOW'&&h.state!=='SECURED'){
   if(h.fear>.85&&h.nerve<.3&&h.state!=='FROZEN'){h.state='FROZEN';u.intent='Frozen where he is';}
   else{h.state='DOWN';u.posture='prone';u.pw.low='prone';u.path=[];u.intent='Flat on the floor, as he was told';}
   h.told=null;
  }
  if(h.state==='HELD'&&h.reactAt!=null&&this.time>=h.reactAt&&h.state!=='SECURED'){
   h.reactAt=null;
   const room=b.rooms.find((q     )=>q.id===M.room);
   const exit=room&&b.doors.find((d     )=>d.rooms.includes(room.id)&&!this.leafOn(d)&&!d.exterior);
   if(h.fear>.55&&h.nerve<.22&&!h.bound&&exit&&!(this.units[M.guard]&&this.units[M.guard].alive&&dist(this.units[M.guard],u)<2.5)){h.state='FLEE';u.intent='Running for the door';h.fleeTo={x:exit.x,y:exit.y};}
   else if(h.fear>.45){h.state='DOWN';u.posture='prone';u.pw.low='prone';u.intent='Flat on the floor';}
   else u.intent='Kneeling, frightened';
  }
  if(h.state==='FLEE'&&h.fleeTo){
   /* out of the room and down the corridor toward the nearest open way out, as fast as he can */
   if(this.strongholdWalk(u,h.fleeTo,1.9,dt)){
    const out=b.doors.filter((d     )=>d.exterior&&!this.leafOn(d)).sort((a     ,c     )=>dist(a,u)-dist(c,u))[0];
    if(out&&dist(u,out)>1){h.fleeTo={x:out.x,y:out.y};}else{h.state='DOWN';u.posture='prone';u.pw.low='prone';u.intent='Down in the corridor';h.fleeTo=null;}
   }
  }
  /* rescued: once the room he is in is the assault's, a man of it takes him out */
  this.strongholdEscort(u,h,dt);
 }
};
/* A step of a walk for somebody the battle does not walk (a hostage): along the route-finder's path, at his pace. */
P.strongholdWalk=function(u     ,to     ,speed     ,dt     ){
 if(!u._shPath||!u._shGoal||Math.hypot(u._shGoal.x-to.x,u._shGoal.y-to.y)>.3){u._shGoal={x:to.x,y:to.y};u._shPath=this.pathTo?this.pathTo(u,to):[to];if(!u._shPath||!u._shPath.length)u._shPath=[to];}
 let left=speed*dt;
 while(left>0&&u._shPath.length){
  const w=u._shPath[0],dx=w.x-u.x,dy=w.y-u.y,d=Math.hypot(dx,dy);
  if(d<=left){u.x=w.x;u.y=w.y;left-=d;u._shPath.shift();}
  else{u.x+=dx/d*left;u.y+=dy/d*left;u.angle=DM.atan2(dy,dx);left=0;}
 }
 u.posture='stand';u.pw.low=null;
 return!u._shPath.length||dist(u,to)<.5;
};
/* Rescued. When the room he is in is the assault's, the man of the team nearest the hostages stays with them — not the
   breacher, and a man the entry can spare if there is one — on the room's door, while the rest go on. They stay down.
   When the way out is the assault's (every room between them and a door out cleared, nobody of the holders standing
   in it) he takes them out together, in a file behind him, to where the team formed up; there they are safe. One man
   to a hostage, sent only once the whole house was clear, left half of them in the house at the end of the match. */
P.strongholdEscort=function(u     ,h     ,dt     ){
 const M=this.stronghold,b=this.buildings[M.b];
 /* in a doorway or against a wall he is in the room nearest him; out of the house altogether, he got out himself */
 const roomAt=(p     )=>{let best=null,bd=.7;for(const q of b.rooms){const dx=Math.max(q.x0-p.x,0,p.x-q.x1),dy=Math.max(q.y0-p.y,0,p.y-q.y1),d=Math.hypot(dx,dy);if(d<bd){bd=d;best=q;}}return best;};
 if(h.state!=='FOLLOW'&&(Math.abs(u.x-b.x)>b.w/2+1.5||Math.abs(u.y-b.y)>b.d/2+1.5)){h.out=true;h.state='OUT';h.outAt=this.time;u.posture='crouch';u.pw.low='knees';u.intent='Out of the house: got out himself';this.strongholdEvent('hostage','A hostage has got out of the house himself.');return;}
 const holdersIn=(q     )=>this.units.some((v     )=>v.team===1&&v.alive&&!v.incapacitated&&!v.pw&&q&&v.x>q.x0&&v.x<q.x1&&v.y>q.y0&&v.y<q.y1);
 let e=M.handler!=null?this.units[M.handler]:null;
 if(e&&(!e.alive||e.incapacitated||e.pw)){M.handler=null;e=null;for(const id of M.hostages){const x=this.units[id];if(x&&x.hostage&&x.hostage.state==='FOLLOW'){x.hostage.state='DOWN';x.posture='prone';x.pw.low='prone';}}}
 if(h.state!=='SECURED'&&h.state!=='FOLLOW'){
  const room=roomAt(u);
  if(!room||!this.roomCleared||!this.roomCleared(0,b,room)||holdersIn(room))return;
  if(!e){
   const busy=new Set();
   for(const t of M.teams){const q=this.sectionAI&&this.sectionAI[t.key],Q=q&&q.cqc;if(Q&&Q.breach)busy.add(Q.breach.by);}
   const men=M.assault.map((id     )=>this.units[id]).filter((v     )=>v&&v.alive&&!v.incapacitated&&!v.pw&&!busy.has(v.id)&&dist(v,u)<8);
   const entryOf=(v     )=>M.teams.some((t     )=>{const q=this.sectionAI&&this.sectionAI[t.key],Q=q&&q.cqc;return Q&&(Q.entry||[]).includes(v.id);});
   men.sort((a     ,c     )=>(entryOf(a)-entryOf(c))||dist(a,u)-dist(c,u));
   e=men[0];if(!e)return;
   M.handler=e.id;e.sh.handler=true;e.manual=true;e.manualUntil=Infinity;
   if(M.firstOutAt==null){M.firstOutAt=this.time;this.strongholdEvent('hostage',(this.ensurePerson?.(e)?.name||'One of the team')+' stays with the hostages.');}
  }
  h.state='SECURED';h.leader=e.id;u.posture='prone';u.pw.low='prone';u.intent='Down, a man of the team with him';
 }
 if(!e)return;
 const room0=b.rooms.find((q     )=>q.id===M.room)||roomAt(u);
 /* the way out: by the house's doors from the hostages' room to outside, through rooms the assault has */
 if(!M.wayOutAt&&this.time>=(M.wayCheck||0)){
  M.wayCheck=this.time+1;
  const start=room0?room0.id:-1,prev=new Map([[start,null]]),q=[start];let found=false;
  while(q.length){const r=q.shift();if(r===-1){found=true;break;}
   for(const d of b.doors){if(!d.rooms.includes(r)||this.leafOn&&this.leafOn(d))continue;const o=d.rooms[0]===r?d.rooms[1]:d.rooms[0];if(prev.has(o))continue;
    const ro=o>=0?b.rooms.find((x     )=>x.id===o):null;if(ro&&(!this.roomCleared(0,b,ro)||holdersIn(ro)))continue;prev.set(o,r);q.push(o);}}
  if(found||!this.units.some((v     )=>v.team===1&&v.alive&&!v.incapacitated&&!v.pw)){M.wayOutAt=this.time;this.strongholdEvent('hostage','The way out is clear: the hostages are taken out.');}
 }
 const X=M.hostages.map((id     )=>this.units[id]).filter((x     )=>x&&!x.dead&&x.hostage&&(x.hostage.state==='SECURED'||x.hostage.state==='FOLLOW'));
 const idx=X.indexOf(u);
 if(!M.wayOutAt){
  /* with them, on their door */
  const door=room0?b.doors.find((d     )=>d.rooms.includes(room0.id)&&!d.exterior):null;
  const spot=door&&room0?this.floorIn(room0,{x:door.x+(room0.cx-door.x)*.45,y:door.y+(room0.cy-door.y)*.45}):{x:u.x,y:u.y};
  if(dist(e,spot)>.6){if(!e.goal||Math.hypot(e.goal.x-spot.x,e.goal.y-spot.y)>.5){e.goal={x:spot.x,y:spot.y};e.path=this.pathTo?this.pathTo(e,spot):[];}}
  else{e.path=[];if(door)e.holdFace=bearing(e,door);}
  e.intent='With the hostages, on their door';
  return;
 }
 /* out, in a file behind him */
 h.state='FOLLOW';
 const to=M.ccp;
 if(dist(e,to)>1.2){if(!e.goal||Math.hypot(e.goal.x-to.x,e.goal.y-to.y)>.5||!e.path||!e.path.length){e.goal={x:to.x,y:to.y};e.path=this.pathTo?this.pathTo(e,to):[];}}
 e.intent='Taking the hostages out';
 const ahead=idx<=0?e:X[idx-1];
 if(dist(u,ahead)>.95)this.strongholdWalk(u,{x:ahead.x,y:ahead.y},SH.escort.speed*(dist(u,ahead)>2.5?1.5:1),dt);
 else{u.posture='stand';u.pw.low=null;}
 u.intent='Following him out, a hand on the man in front';
 /* safe at the place the team formed up, or out of the house with him at all: outside, the cordon has them */
 const outOf=(v     )=>Math.abs(v.x-b.x)>b.w/2+2||Math.abs(v.y-b.y)>b.d/2+2;
 if(dist(e,to)<2.5&&dist(u,to)<3.5||outOf(u)&&outOf(e)&&dist(u,e)<4){
  h.out=true;h.state='OUT';h.outAt=this.time;u.posture='crouch';u.pw.low='knees';u.intent='Out of the house, safe';
  this.strongholdEvent('hostage','A hostage is out and safe.');
  if(!M.hostages.some((id     )=>{const x=this.units[id];return x&&!x.dead&&x.hostage&&!x.hostage.out;})){e.manual=false;e.manualUntil=0;e.sh.handler=false;M.handler=null;}
 }
};

/* A hostage who cannot walk, once the way out is the assault's: the nearest man of it with his hands free goes to him
   and carries him to the casualty point by medical.js's carry, the method his wounds and the fire allow (dragged,
   across the shoulders, or by two). The hostages are what the assault came for, so this is the rescue's work and not
   the casualty care's, which in an attack fetches nobody from more than a few metres off who is not bleeding badly
   (ai-company.js): a hostage with a sealed chest lay seventeen metres from the nearest of them until the match ended.
   The handler stays with the hostages who can walk while there are any to lead. */
P.strongholdCarry=function(u     ,h     ){
 const M=this.stronghold;
 if(!M.wayOutAt||!M.ccp||u.draggedBy!=null||!this.beginDrag)return;
 let a=h.bearer!=null?this.units[h.bearer]:null;
 if(a&&(!a.alive||a.incapacitated||a.pw||a.escortDuty||a.dragging!=null&&a.dragging!==u.id||a.carryingFor!=null)){if(a.sh&&a.sh.bearer===u.id)a.sh.bearer=null;a=null;}
 if(!a){
  const leading=M.hostages.some((id     )=>{const x=this.units[id];return x&&!x.dead&&x.hostage&&!x.hostage.out&&!x.incapacitated&&(x.hostage.state==='SECURED'||x.hostage.state==='FOLLOW');});
  /* hands free: not carrying or holding the other end of somebody, not treating somebody else, not walking prisoners back
     (prisoners.js: a man taking prisoners to their collection point took the hostage with him there, on his back) */
  const free=M.assault.map((id     )=>this.units[id]).filter((v     )=>v&&v.alive&&!v.incapacitated&&!v.pw&&v.dragging==null&&v.carryingFor==null&&!v.escortDuty&&!(v.treating!=null&&v.treating!==u.id&&v.treating!==v.id)&&!(leading&&v.sh&&v.sh.handler));
  free.sort((p     ,q     )=>dist(p,u)-dist(q,u));
  a=free[0];if(!a)return;
  h.bearer=a.id;if(a.sh)a.sh.bearer=u.id;
  this.strongholdEvent('hostage',(this.ensurePerson?.(a)?.name||'One of the team')+' goes back for a wounded hostage.');
 }
 /* he goes to where a man can stand beside him: one down against a bed lies where nobody can stand, and the way to him
    ended 1.7 m short of him for the rest of the match; he takes hold at medical.js's reach (1.6 m) */
 if(!h.reachAt||Math.hypot(h.reachAt.ox-u.x,h.reachAt.oy-u.y)>.3){const p=this.standable?this.standable({x:u.x,y:u.y},.3):{x:u.x,y:u.y};h.reachAt={x:p.x,y:p.y,ox:u.x,oy:u.y};}
 const at=h.reachAt;
 if(dist(a,u)>1.6&&dist(a,at)>.6){
  a.manual=true;a.manualUntil=this.time+1.5;
  /* his way to him is his own until he has him: the casualty care sending him to another man, the prisoners' cages and
     the stuck-man check each wrote him a route of their own, and he walked back and forth eight metres off for a minute
     (medical.js keeps a carry's route the same way, dragRoute) */
  if(!a.goal||Math.hypot(a.goal.x-at.x,a.goal.y-at.y)>.3||!a.path||!a.path.length||a.path!==a._shCarryRoute){a.goal={x:at.x,y:at.y};a.path=this.pathTo?this.pathTo(a,{x:at.x,y:at.y}):[];a._shCarryRoute=a.path;}
  a.intent='Going back for the wounded hostage';
  return;
 }
 /* what would kill him on the way is seen to before he is moved (injuries.js: the airway, the breath, the splint), and
    starting the carry starts that care instead: the lift waits for it, or asked again every step it began the care
    again every step, and he was never lifted */
 if(a.treating===u.id)return;
 a.aidPostOverride={x:M.ccp.x,y:M.ccp.y};
 if(this.beginDrag(a,u)&&a.dragging===u.id){a.manual=false;a.manualUntil=0;a.intent=(a.carryMethod==='drag'?'Dragging':'Carrying')+' the wounded hostage out of the house';}
 else if(a.dragging!==u.id)a.aidPostOverride=null;
};

/* ---- the flow of the match ----------------------------------------------------------------------------------------- */
/* The assault's casualty point is where its team formed up (M.ccp), outside the house. The battle's own (medical.js
   collectionPoint) is worked out from the sides' base lines, which suits a field and here falls in or beside the
   house: a man carried a wounded hostage "back to the casualty point" and set him down in a room (7.3.3). */
const baseCollection=P.collectionPoint;
P.collectionPoint=function(team     ,near     ){
 const M=on(this)?this.stronghold:null;
 if(M&&M.ccp&&team===0)return{x:M.ccp.x,y:M.ccp.y};
 return baseCollection?baseCollection.call(this,team,near):null;
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 /* The guard's place and eyes are the Stronghold's, not the section's. The house defence no longer posts him (cqc.js,
    7.3.2), but other drills still gave him slots (the hold while the section's leader is down, a withdrawal), and a
    slot's arc takes a man's eyes before his door does: let go before he looks round, which is in this think
    (senses.js). */
 if(u&&u.sh&&u.sh.role==='guard'&&u.slot&&on(this))u.slot=null;
 baseThink.call(this,u);
 if(!on(this)||!u||!u.sh||!u.alive)return;
 if(u.sh.role==='guard')this.strongholdGuard(u);
 else if(u.team===1){
  /* a holder who sees one of them at a window or a door before it starts: the house knows */
  if(u.seen&&u.seen.some((id     )=>{const v=this.unitById(id);return v&&v.team===0&&!v.hostage;}))this.strongholdAlarm(u,1,'seen',null);
 }else if(u.team===0&&!u.hostage){
  /* in a room with hostages in it: "GET DOWN!" */
  const M=this.stronghold,b=this.buildings[M.b];
  if(this.time-(u._shDownCall||-9)>2.5){
   const hs=M.hostages.map((id     )=>this.units[id]).filter((h     )=>h&&!h.dead&&!h.hostage.out&&h.hostage.state!=='DOWN'&&h.hostage.state!=='FOLLOW'&&dist(h,u)<7&&!this.ray({x:u.x,y:u.y,z:1.5},{x:h.x,y:h.y,z:1.1}));
   if(hs.length){u._shDownCall=this.time;this.shout?.(this.sectionAI&&this.sectionAI[u.squad],u,M.A.down||'GET DOWN!','flash');
    for(const h of hs)this.strongholdFright(h,.3,{kind:'down'});}
  }
 }
};
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!on(this)||this.result)return;
 const M=this.stronghold;
 this.strongholdHostages(dt);
 /* a shot anywhere is heard in the house (the shooting code is not wrapped: the rounds fired this step are) */
 for(const p of this.projectiles){if(p._shHeard||p.shStray)continue;p._shHeard=true;const o=this.units[p.owner];if(!o||p.kind!=='bullet')continue;
  if(Math.hypot(p.x-o.x,p.y-o.y)<3)this.strongholdNoise({x:o.x,y:o.y,kind:'shot',L:o.suppressor?126:150,by:o.id});}
 for(const g of this.grenades||[]){if(g._shHeard||!g.detonated&&!g.exploded&&!(g.fuse<=0))continue;g._shHeard=true;this.strongholdNoise({x:g.x,y:g.y,kind:'bang',L:g.kind==='FLASH'?172:178,by:g.owner});}
 /* A holder down on the floor is not done until he is controlled: the nearest man of the assault in the room goes to
    him, turns him over, takes his weapon and cuffs him (a second and a half with a hand on him), and then he is a
    prisoner and the room can be called. Left to the clearing drill alone, a downed man in a corridor two teams had
    both come into held it open for good: six men stood in it for two minutes. */
 const b=this.buildings[M.b],room=b.rooms.find((q     )=>q.id===M.room);
 for(const id of M.holders){
  const v=this.units[id];if(!v||v.dead||v.pw||!v.incapacitated)continue;
  const q=b.rooms.find((r     )=>v.x>r.x0&&v.x<r.x1&&v.y>r.y0&&v.y<r.y1);
  const men=M.assault.map((i     )=>this.units[i]).filter((a     )=>a&&a.alive&&!a.incapacitated&&!a.pw&&(!q||a.x>q.x0-.3&&a.x<q.x1+.3&&a.y>q.y0-.3&&a.y<q.y1+.3)&&dist(a,v)<7);
  if(!men.length){v._shCuff=null;continue;}
  men.sort((a     ,c     )=>dist(a,v)-dist(c,v));const a=men[0];
  if(dist(a,v)>1.1){if(!(a.seen&&a.seen.length)){a.manual=true;a.manualUntil=this.time+1.5;if(!a.goal||Math.hypot(a.goal.x-v.x,a.goal.y-v.y)>.6){a.goal={x:v.x,y:v.y};a.path=this.pathTo?this.pathTo(a,{x:v.x,y:v.y}):[];}a.intent='Going to the man on the floor';}v._shCuff=null;continue;}
  a.path=[];a.intent='Controlling the man on the floor';
  v._shCuff??=this.time;
  if(this.time-v._shCuff>=1.5){if(this.takePrisoner)this.takePrisoner(v,0,'collected');v._shCuff=null;a.manual=false;a.manualUntil=0;
   this.strongholdEvent('cuffed','A holder down on the floor is controlled and cuffed.');}
 }
 /* A team whose clearing failed goes in again once nobody is holding the house any more. The operators lost two men at
    the door, called it off at "lost half", and the hostages sat in a house with every holder down and nobody coming for
    them until the fifteen minutes ran out: a new order would not have reached them, with their leader dead. */
 if(M.hostages.length&&M.holders.every((id     )=>{const v=this.units[id];return!v||!v.alive||v.incapacitated||v.pw;}))
  for(const t of M.teams){const sec=this.sectionAI&&this.sectionAI[t.key],Q=sec&&sec.cqc;
   if(!Q||!Q.failed||Q.b!==b.id)continue;
   const men=this.sectionMembers(t.key).filter((u     )=>!(this.cqbPoolLost&&this.cqbPoolLost(u)));if(!men.length)continue;
   const goal=Q.goal;this.beginClearing(sec,men,b,Q.task);if(goal)sec.cqc.goal=goal;
   this.strongholdEvent('again','Nobody is holding the house now: the '+men.length+' left go in again.');}
 /* In by a window (the Way in 7.0.4): the breach is the pane's crash if it had one (below), else the first man in. */
 if(M.breachAt==null&&M.assault.some((id     )=>{const u=this.units[id];return u&&u.alive&&b.rooms.some((q     )=>u.x>q.x0+.2&&u.x<q.x1-.2&&u.y>q.y0+.2&&u.y<q.y1-.2);})){
  M.breachAt=this.time;M.phase='BREACH';this.strongholdEvent('breach','In through a window');}
 /* A hallway on the way to the hostages is passed through, not cleared like a room: once a man of the team is in it
    and nobody can be seen down it for a second, it is the team's and they go on to the next door, its side doors
    posted (clearingSupportNow). Taken as a room, the corridor was a stack, an entry and a look over every metre of it,
    a fifth of the time between the door going in and the hostages' room. Any team's hall since the Way in 7.0.4
    (way-in.js): with that on, this steps aside. */
 if(!(S.wayInOn&&S.wayInOn('halls')))for(const t of M.teams){
  const sec=this.sectionAI&&this.sectionAI[t.key],Q=sec&&sec.cqc;
  if(!Q||!Q.goal||M.roomAt!=null||!Q.target||Q.target.into.kind!=='corridor'||(Q.phase!=='entry'&&Q.phase!=='clear'))continue;
  const r=Q.target.into,men=this.sectionMembers(t.key),inside=men.filter((u     )=>u.x>r.x0+.2&&u.x<r.x1-.2&&u.y>r.y0+.2&&u.y<r.y1-.2);
  if(!inside.length||this.enemySeenIn&&this.enemySeenIn(men,r)){Q._shHallAt=null;continue;}
  Q._shHallAt??=this.time;
  if(this.time-Q._shHallAt>=1){this.markCleared(0,b,r,true);this.shout?.(sec,inside[0],'HALL CLEAR!','routine');
   Q.phase='pick';Q.since=this.time;Q.deadChecked=false;Q.deadSpot=null;Q.deadMan=null;Q.read=null;Q._shHallAt=null;M.halls=(M.halls||0)+1;}
 }
 /* A team stood in a room it has entered for half a minute with nobody seen in it is in it: the leader calls it. */
 for(const t of M.teams){
  const sec=this.sectionAI&&this.sectionAI[t.key],Q=sec&&sec.cqc;
  if(!Q||Q.phase!=='clear'||!Q.target){if(Q)Q._shClearAt=null;continue;}
  Q._shClearAt??=this.time;
  const r=Q.target.into,seen=this.enemySeenIn?this.enemySeenIn(this.sectionMembers(t.key),r):null;
  if(seen){Q._shClearAt=this.time;continue;}
  if(this.time-Q._shClearAt>25){
   this.markCleared(0,b,r,true);Q.phase='pick';Q.since=this.time;Q.deadChecked=false;Q.deadSpot=null;Q.deadMan=null;Q.read=null;Q._shClearAt=null;
   M.stalls=(M.stalls||0)+1;this.strongholdEvent('stall','The '+(r.label||'room')+' called clear by the leader after half a minute in it.');
  }
 }
 /* the times the tally keeps */
 if(room&&M.roomAt==null&&this.roomCleared&&this.roomCleared(0,b,room)){M.roomAt=this.time;this.strongholdEvent('room','The hostages\' room is the assault\'s.');}
 const said=M.teams.length&&M.teams.every((t     )=>{const q=this.sectionAI&&this.sectionAI[t.key];return q&&q.cqc&&q.cqc.done&&!q.cqc.failed||q&&q.status==='BUILDING CLEAR';});
 if(M.clearAt==null&&(said||this.roomCleared&&b.rooms.every((q     )=>this.roomCleared(0,b,q)))){M.clearAt=this.time;this.strongholdEvent('clear','The house is clear.');}
};

/* The assault's mission: clear the house, the hostages' room first when it knows which it is. The same task object is
   handed back at every plan, so a team that is half-way through a room is not started again. */
(S.missionHooks??=[]).push(function(           team     ){
 if(!on(this))return null;
 const M=this.stronghold,b=this.buildings[M.b];
 if(team===1)return{type:'DEFEND',reserve:false,positions:[{id:'house',x:b.x,y:b.y,owner:1,weight:1,name:'the house',face:{x:b.front.x,y:b.front.y+30}}]};
 const room=b.rooms.find((q     )=>q.id===M.room);
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free){
   if(q.key==='HOSTAGES')continue;
   if(q.key==='CONTAIN'&&M.contain){
    /* the pair on the back: in cover outside the other door, facing it, far enough out not to be holding the house */
    const d=b.doors.filter((x     )=>x.exterior)[M.contain.door];
    tasks[q.key]=M.tasks[q.key]||(M.tasks[q.key]=S._newTask('DEFEND',M.contain.at,{face:d?{x:d.x,y:d.y}:{x:b.x,y:b.y},reason:'Containing the back of the house'}));
    continue;
   }
   const known=room&&M.st.intel!=='none'&&M.hostages.length;
   const was=M.tasks[q.key];
   if(was&&!(M.roomAt!=null&&was.goal)){tasks[q.key]=was;continue;}
   const tk=S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,reason:known&&M.roomAt==null?'To the hostages':'Clear the house',
    ...(known&&M.roomAt==null?{goal:{x:room.cx,y:room.cy}}:{})});
   M.tasks[q.key]=tk;tasks[q.key]=tk;
  }
  why.push(room&&M.roomAt==null&&M.st.intel!=='none'?'To the hostages\' room first':'The house, room by room');
 }};
});

/* To the hostages. A team that knows where they are does not clear the house room by room on its way, taking the dead
   end off every room as the clearing drill does (cqb-team.js cqbNextDoor): it goes room to room by the shortest way
   through the house to them, and the rooms off that way are posted, not entered (clearingSupportNow's door posts).
   Hostage rescue is a race against the guard's choice, and every room cleared on the way is seconds of it. */
/* ...for any team with an aim in a building, and the way in with it, since the Way in 7.0.4 (way-in.js): with that on,
   this steps aside. */
const baseNext=P.cqbNextDoor;
if(baseNext)P.cqbNextDoor=function(sec     ,men     ,b     ){
 const Q=sec.cqc,M=on(this)?this.stronghold:null;
 if(!M||!Q||!Q.goal||M.roomAt!=null||b.id!==M.b||S.wayInOn&&S.wayInOn('way'))return baseNext.call(this,sec,men,b);
 const goal=b.rooms.find((q     )=>q.id===M.room);if(!goal||this.roomCleared(0,b,goal))return baseNext.call(this,sec,men,b);
 const lead=men.length?men[0]:null;if(!lead)return baseNext.call(this,sec,men,b);
 const roomAt=(p     )=>b.rooms.find((q     )=>p.x>q.x0&&p.x<q.x1&&p.y>q.y0&&p.y<q.y1)||null;
 const here=roomAt(lead);
 /* the way by the house's own doors, in metres from where the lead is: outside is room -1, a door costs the walk to it
    from where the team came into the room, and a shut door the time it takes (a locked one a breach). By the count of
    rooms instead, both teams were sent to the same front door and the second queued behind the first. */
 const start=here?here.id:-1,best=new Map([[start,{cost:0,at:{x:lead.x,y:lead.y},via:null}]]),open=[start],done=new Set();
 while(open.length){
  open.sort((a,c)=>best.get(a) .cost-best.get(c) .cost);
  const r=open.shift();if(done.has(r))continue;done.add(r);if(r===goal.id)break;
  const cur     =best.get(r);
  for(const d of b.doors){
   if(!d.rooms.includes(r))continue;
   const o=d.rooms[0]===r?d.rooms[1]:d.rooms[0];if(done.has(o))continue;
   const lf=this.leafOn?this.leafOn(d):null;
   const c=cur.cost+Math.hypot(d.x-cur.at.x,d.y-cur.at.y)+(lf?(lf.locked||lf.barricade?6+lf.barricade*6:1.5):0);
   const was=best.get(o);
   if(!was||c<was.cost){best.set(o,{cost:c,at:{x:d.x,y:d.y},via:{d,from:r}}       );open.push(o);}
  }
 }
 if(!best.has(goal.id))return baseNext.call(this,sec,men,b);
 const steps=[];for(let r=goal.id;best.get(r) .via;r=(best.get(r)       ) .via .from)steps.unshift({d:(best.get(r)       ) .via .d,from:(best.get(r)       ) .via .from,into:r});
 /* the first room on the way that is not ours yet */
 const byId=(id     )=>id>=0?b.rooms.find((q     )=>q.id===id):null;
 const step=steps.find(st=>!this.roomCleared(0,b,byId(st.into)));
 if(!step)return baseNext.call(this,sec,men,b);
 const into=byId(step.into),from=byId(step.from);
 const route=Math.hypot(step.d.x-lead.x,step.d.y-lead.y)+1;
 return{door:step.d,into,from,score:0,route,why:'the way to the hostages'};
};
/* Until the hostages are reached the assault is a forced job: a man does not stop for a mate who is down, and the
   wounded are for whoever comes behind (medical.js reads forcedMan; injuries.js findCasualty is asked as well). The
   breacher went to a mate shot at the door, put him in the recovery position and carried him out of the house, and the
   door to the hostages' room waited half a minute for him. After the room, the team sees to its own; but the handler,
   and the man going back for a wounded hostage, each have their one job (7.3.3). */
const forcedNow=(sim     ,u     )=>{const M=on(sim)?sim.stronghold:null;return!!(M&&u&&u.team===0&&!u.hostage&&M.hostages.length&&M.breachAt!=null&&(M.roomAt==null&&u.squad!=='CONTAIN'||u.sh&&(u.sh.handler||u.sh.bearer!=null)));};
{const b0=P.forcedMan;P.forcedMan=function(u     ){if(forcedNow(this,u))return true;return b0?b0.call(this,u):false;};}
/* ...nor to walk a prisoner back: a holder cuffed on the floor stays cuffed where he is until the hostages are reached.
   Detailed as an escort, the operator was lost to the clearing (cqb-team.js counts an escort as gone), and a team of four
   that had lost one man at the door was at its "lost half" and called the rescue off. */
{const b0=P.detailEscort;if(b0)P.detailEscort=function(team     ,near     ){
 const M=on(this)?this.stronghold:null;
 if(M&&team===0&&M.hostages.length&&M.breachAt!=null&&M.roomAt==null)return null;
 return b0.call(this,team,near);};}
{const b0=P.findCasualty;if(b0)P.findCasualty=function(u     ){if(forcedNow(this,u))return null;return b0.call(this,u);};}
/* No aid tent in the middle of a two-minute fight for a house: the man it would take is in the entry team. */
const basePitch=P.pitchParty;
if(basePitch)P.pitchParty=function(svc     ){return on(this)?[]:basePitch.call(this,svc);};

/* Two teams go on one word: each holds at its door, stacked, until the other is too (or the house is alerted, or it
   has waited half a minute), then the leader's "EXECUTE". */
const baseBreach=P.breachStep;
if(baseBreach)P.breachStep=function(sec     ,men     ,Q     ,rec     ){
 if(!on(this))return baseBreach.call(this,sec,men,Q,rec);
 const M=this.stronghold;
 if(M.teams.length>1&&M.go==null&&rec.door.exterior){
  M.ready=M.ready||{};M.ready[sec.key]??=this.time;
  const all=M.teams.every((t     )=>M.ready[t.key]!=null),first=Math.min(...Object.values(M.ready)       );
  if(!all&&M.alarm.at==null&&this.time-first<30){sec.status='CLEARING: STANDING BY FOR THE OTHER TEAM';return false;}
  M.go=this.time;
  const L=men[0];this.shout?.(sec,L,M.alarm.at!=null?'COMPROMISED! GO NOW!':'STANDBY... STANDBY... EXECUTE!','flash');
  this.strongholdEvent('go',M.alarm.at!=null?'Compromised: both teams go now.':'Both teams on the word: execute.');
 }
 if(M.st.power==='cut'&&M.lightsOut==null){M.lightsOut=this.time;this.strongholdEvent('power','The power is cut: the house goes dark.');if(this.strongholdLights)this.strongholdLights(false);}
 return baseBreach.call(this,sec,men,Q,rec);
};

/* A pane smashed out of a window frame is a crash the house hears (traverse.js), as a door going in is. */
{const b0=P.soundEvent;if(b0)P.soundEvent=function(kind     ,x     ,y     ,opts     ){const r=b0.call(this,kind,x,y,opts);
 if(kind==='glass'&&on(this)&&this.strongholdNoise)this.strongholdNoise({x,y,kind:'breach',L:opts&&opts.L1||105,by:opts&&opts.by!=null?opts.by:null,glass:true});return r;};}

/* ---- the end ------------------------------------------------------------------------------------------------------- */
/* A match is decided by the house, not by the battle's rule that a side which has lost most of itself is breaking off:
   that rule handed the field to the aftermath (aftermath.js) at "Red has lost 100% of its strength" with a hostage still
   being walked out, and the match never said how it had gone. As the depot's exercise does (mode-exercise.js). */
for(const k of ['checkBreakOff','checkCulmination']){const b0=P[k];if(b0)P[k]=function(...a       ){if(on(this))return;return b0.apply(this,a);};}
{const b0=P.aftermathApplies;if(b0)P.aftermathApplies=function(){return on(this)?false:b0.call(this);};}
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!on(this))return baseResolve.call(this,dt);
 if(this.result)return;
 const M=this.stronghold,b=this.buildings[M.b];
 const A=M.assault.map((id     )=>this.units[id]).filter(Boolean),Hh=M.holders.map((id     )=>this.units[id]).filter(Boolean),X=M.hostages.map((id     )=>this.units[id]).filter(Boolean);
 const standing=A.filter((u     )=>u.alive&&!u.incapacitated&&!u.pw);
 const holding=Hh.filter((u     )=>u.alive&&!u.incapacitated&&!u.pw);
 const inHouse=(u     )=>Math.abs(u.x-b.x)<b.w/2+.5&&Math.abs(u.y-b.y)<b.d/2+.5;
 const left=X.filter((u     )=>!u.dead&&!u.hostage.out);
 this.capture=holding.length?0:left.length?.6:1;
 let res=null,why=null;
 if(!standing.length){res='DEFEAT';why='The assault is down to the last man';}
 else if(!holding.length&&!left.length){res='VICTORY';why=X.length?'The house is taken and the hostages are out':'The house is taken';}
 else if(!holding.length&&left.length&&M.clearAt!=null&&this.time-M.clearAt>120){res='VICTORY';why='The house is taken; hostages still inside';}
 else if(this.sectionAI&&M.teams.every((t     )=>{const s=this.sectionAI[t.key];return!s||s.cqc&&s.cqc.failed||s.task&&s.task.type==='WITHDRAW';})&&this.time>30&&holding.length){
  M.failSince??=this.time;if(this.time-M.failSince>20){res='DEFEAT';why='The assault has pulled out of the house';}}
 else M.failSince=null;
 if(!res&&this.time>=this.operationLimit){res='DEFEAT';why='Fifteen minutes and the house is still theirs';}
 if(!res)return;
 this.result=res;this.endReason=why;
 M.tally=this.strongholdTally(why);
 this.log('THE STRONGHOLD',why+'. '+M.tally.line);
};
P.strongholdTally=function(why     ){
 const M=this.stronghold,u=(id     )=>this.units[id];
 const X=M.hostages.map(u).filter(Boolean),A=M.assault.map(u).filter(Boolean),Hh=M.holders.map(u).filter(Boolean);
 const by=(v     )=>{const w=(v.wounds||[]).slice(-1)[0];const o=w&&w.by!=null?this.units[w.by]:null;return o?(o.team===0?'assault':'holders'):'unknown';};
 const T     ={why,time:Math.round(this.time),breach:M.breachAt!=null?Math.round(M.breachAt):null,room:M.roomAt!=null?Math.round(M.roomAt):null,clear:M.clearAt!=null?Math.round(M.clearAt):null,
  hostages:{n:X.length,out:X.filter((v     )=>v.hostage.out&&!v.dead).length,carried:X.filter((v     )=>v.hostage.out&&v.hostage.carried&&!v.dead).length,hurt:X.filter((v     )=>!v.dead&&(v.wounds||[]).length).length,dead:X.filter((v     )=>v.dead).length,
   deadBy:X.filter((v     )=>v.dead).map(by),inside:X.filter((v     )=>!v.dead&&!v.hostage.out).length},
  holders:{n:Hh.length,dead:Hh.filter((v     )=>v.dead).length,down:Hh.filter((v     )=>!v.dead&&v.incapacitated&&!v.pw).length,taken:Hh.filter((v     )=>v.pw).length,
   standing:Hh.filter((v     )=>v.alive&&!v.incapacitated&&!v.pw).length},
  assault:{n:A.length,dead:A.filter((v     )=>v.dead).length,hurt:A.filter((v     )=>!v.dead&&(v.wounds||[]).length).length,standing:A.filter((v     )=>v.alive&&!v.incapacitated).length},
  guard:(()=>{const g=M.guard!=null?this.units[M.guard]:null;return g&&g.sh?{mode:g.sh.mode,nerve:+g.sh.nerve.toFixed(2),commit:+g.sh.commit.toFixed(2),why:g.sh.why}:null;})(),
  compromised:M.compromisedAt!=null?Math.round(M.compromisedAt):null};
 T.toRoom=T.breach!=null&&T.room!=null?T.room-T.breach:null;
 T.line=(T.hostages.n?T.hostages.out+' of '+T.hostages.n+' hostages out'+(T.hostages.carried?' ('+T.hostages.carried+' carried)':'')+(T.hostages.dead?', '+T.hostages.dead+' dead':'')+'; ':'')+
  'holders '+T.holders.dead+' dead, '+T.holders.taken+' taken'+(T.holders.standing?', '+T.holders.standing+' still holding':'')+'; assault '+T.assault.dead+' dead, '+T.assault.hurt+' hurt'+
  (T.toRoom!=null?'; breach to the hostages\' room '+T.toRoom+' s':'');
 return T;
};
})();
