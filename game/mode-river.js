/* GENERATED from src/mode-river.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4 — the raid: Zarechye's air assault comes over the Vir for the post in the mall.

   THE IDEA. The other side keeps a post in the mall across the road from the airfield, in the centre's security office:
   its officer, two signallers, and a case with the sector's codes and its map in it. Zarechye wants the case. Four
   Mi-8s with forty men of the air assault come low over the river and the fields with two Ka-52s ahead of them, put down
   on the apron among the parked aircraft, and the men rush the mall. Nothing is scripted after the aircraft take off:

     THE ESCORTS      run in on what they were briefed on (the guard's posts) and on whatever they can see, with rockets
                      and the cannon, and the rockets go where unguided rockets go: into the parked aircraft, the bowsers,
                      the tanks of the fuel farm. What burns, burns: kerosene, black, for half an hour (rotors.ts,
                      fire.js, the smoke field), and the smoke blinds whoever is downwind of it.
     THE LANDING      four aircraft put down where their rotors are clear (rotors.ts): men out of the door and the
                      clamshell, a section from each, and the aircraft go to hold in the fields until they are called.
                      Every man on the airfield with a weapon and a line to one fires at it, leading it as well as he can.
     THE GROUPS       two assault sections for the mall and the post in it (the clearing drill, to the room the case
                      is in: cqc.js, way-in.js), a support section on the car park's edge on the mall's north face, a
                      blocking section at the junction west of the mall on the road the quick reaction force comes by.
     THE POST         its officer chooses, from what he knows and who he is: HOLD the office, BURN the codes (thermite:
                      fifteen seconds to set, a minute to burn, and once lit nobody gets them), or CARRY the case out by
                      the back of house to the loading docks and away to the quick reaction force.
     THE QRF          the town's barracks are called when the airfield hears the helicopters; how soon they come is
                      their own: the report, the time to turn out (by the army: the Compact's are quick, the Whistle's
                      are not), and the road. Two lorries. A gunship that sees them on the road runs in on them.
     THE WAY OUT      when the case is theirs, or burned, or gone, or the raid is spent, its commander calls the
                      aircraft to the pickup: the men come back, the wounded are carried there, and the aircraft wait
                      while they board and lift when they are full or have waited long enough — or are hit.

   THE END. The battle ends when the last aircraft is out (or down) with whoever got aboard, or when the raid has nobody
   standing, or at forty minutes. The tally (sim.river.tally) says what became of the case, the aircraft and the men.

   S.riverModel.on is the switch; nothing outside a battle with S.settings.scenario 'river' is touched. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const RV=S.riverModel||(S.riverModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('riverModel'))L.push('riverModel');}
const on=(sim     )=>RV.on===true&&sim&&sim.scenario==='river'&&!!sim.river;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}

Object.assign(RV,{
 limit:2400,
 /* The raid: what each section carries, which aircraft it flies in. A section of the air assault is ten men. */
 raid:[
  {key:'ASSAULT 1',name:'First assault',job:'assault',heli:0,roles:['RIFLE','RIFLE','MG','AT','RIFLE','MEDIC','RIFLE','RIFLE','RIFLE','RIFLE']},
  {key:'ASSAULT 2',name:'Second assault',job:'assault',heli:1,roles:['RIFLE','RIFLE','MG','AT','RIFLE','MEDIC','RIFLE','RIFLE','RIFLE','RIFLE']},
  {key:'SUPPORT',name:'Support',job:'support',heli:2,roles:['MG','MG','MARKSMAN','AT','RIFLE','RIFLE','MEDIC','RIFLE','RIFLE','RIFLE']},
  {key:'BLOCK',name:'Block',job:'block',heli:3,roles:['MG','AT','AT','RIFLE','RIFLE','RIFLE','MEDIC','RIFLE','RIFLE','RIFLE']}
 ],
 callsigns:{transport:['BERKUT 1','BERKUT 2','BERKUT 3','BERKUT 4'],gunship:['ALLIGATOR 1','ALLIGATOR 2']},
 /* Where the aircraft come from: off the map to the east, over the far bank, low; the escorts ahead of them. */
 start:{x:3050,gunshipsX:2650,lane:[600,650,700,750],gap:40},
 /* the gunships go first, by this many seconds, to work over the posts before the transports come in (an escort's
    preparation of the landing zone); then they check their fire while the transports are down */
 transportsAt:40,
 /* Where they mean to put down (each moved to the nearest spot its rotor is clear at), where they hold, where the
    gunships circle. */
 /* the two assault aircraft in the field east of the mall, a hundred metres from its east doors and on its quiet side;
    support up the apron behind the parked aircraft, from the posts the raid knows of (a landing 40 m from the terminal's
    machine gun lost half the men in their seats); the block on the ground south of the mall. On the apron, every landing
    put the assault 300 m of open ground from a garrisoned building, and every raid was spent crossing it. */
 lz:[{x:1222,y:928},{x:1238,y:992},{x:1115,y:612},{x:1010,y:1100}],
 /* where the empty transports wait: down in the fields south-east, out of the reach of the airfield's guns, and the way
    there, south of the airfield */
 hold:{x:1830,y:1170},holdVia:{x:1260,y:960},
 /* the gunships stand off over the river, east of the fight and beyond the reach of the rifles on the airfield (circling
    over the fuel farm's machine gun, both were shot down in every trial), and run in from there */
 orbit:{x:2260,y:860,r:240,h:50},
 /* Where each group goes once it is out: the assault along the service road to the mall's east doors (`lee`, then `fup`); support in the terminal, its windows on the mall's north face; the block on the ground south of
    the mall, where the road from the town and the way out of the loading docks both are. */
 lee:{x:1150,y:950},
 fup:{x:1118,y:958},
 support:{x:1120,y:769,face:{x:1008,y:900}},
 block:{x:968,y:1068,face:{x:760,y:1150}},
 /* The guard, the garrison, the post, the quick reaction force: by the army that holds the place. Turn-out time (s)
    is from the call to the lorries rolling; the report from the first man who hears the aircraft to the call. */
 armies:{
  militia:{turnout:[260,420],report:[35,70],garrison:2,guard:true,qrf:2,aa:{kind:'old',teams:[{post:'tower',tubes:2}]}},
  coalition:{turnout:[120,200],report:[15,35],garrison:2,guard:true,qrf:2,aa:{kind:'new',teams:[{post:'tower',tubes:2},{post:'apron west',tubes:2}]}},
  legion:{turnout:[150,260],report:[20,45],garrison:2,guard:true,qrf:2,aa:{kind:'old',teams:[{post:'fuel',tubes:2}]}},
  federation:{turnout:[180,300],report:[25,55],garrison:2,guard:true,qrf:2,aa:{kind:'new',teams:[{post:'tower',tubes:2}]}},
  baseline:{turnout:[180,300],report:[25,55],garrison:2,guard:true,qrf:2,aa:{kind:'old',teams:[{post:'tower',tubes:2}]}}
 },
 /* Heat 7.4.2: where the guard believes an air assault would come from (the river, to the east), which is where a trained
    gunner faces with his back clear; it is not where the raid's routes go. */
 aaThreat:{x:2400,y:860},
 garrisonRoles:['RIFLE','MG','RIFLE','AT','RIFLE','MEDIC','RIFLE','RIFLE'],
 qrfRoles:['RIFLE','MG','RIFLE','AT','RIFLE','MEDIC','RIFLE','RIFLE'],
 postRoles:{terminal:['MG','RIFLE','AT'],tower:['MG','RIFLE','RIFLE'],fuel:['RIFLE','MG','RIFLE'],'apron west':['RIFLE','RIFLE']},
 /* The rotor noise: a man hears it this far off (m), and takes a few seconds to know what it is. (7.38: the distance only
    with S.soundAirModel off; on, by the level that reaches him through the air, sound-air.ts.) */
 hear:2600,hearReact:[2,6],
 /* The case: seconds to take it off the desk and into a pack; to set the thermite; for it to burn. */
 caseGrab:4,burnSet:15,burnTime:65,
 /* The pickup: how long an aircraft waits on the ground for men who are coming (s), how close a man must be to its door
    to get in (m). */
 pickupWait:110,boardReach:4.2,
 stats:{raids:0,cases:{}}
});

/* aa: the guard's launchers (the army's own, or none); flares: the crews' (thrown in pairs while committed and on a
   warning, on a warning only, or not at all) */
const DEF={defenders:'militia',helis:4,escorts:2,timeOfDay:'day',weather:'CLEAR',intel:'office',aa:'army',flares:'pass',seed:null};
S.riverDefaults=DEF;
S.riverSettings=function(spec     ){
 const s={...DEF,...(spec||{})};
 return{mode:'skirmish',scenario:'river',compactLayout:'river',squads:2,mapSize:'small',timeOfDay:s.timeOfDay,weather:s.weather,
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'thaw',country:'off',landingPrep:{},
  factions:['federation',s.defenders],river:s};
};

/* ---- setting it up --------------------------------------------------------------------------------------------------- */

const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 if(RV.on!==true||!S.settings||S.settings.scenario!=='river'||!this.riverPlace)return;
 this.scenario='river';
 const st={...DEF,...(S.settings.river||{})},A=RV.armies[st.defenders]||RV.armies.coalition,Pl=this.riverPlace,PL=S.riverPlace;
 const b=Pl.mall,R=b.roomOf;
 RV.stats.raids++;
 const M     =this.river={st,army:A,b:b.id,phase:'INBOUND',events:[],tally:null,
  raid:[],defence:[],guard:[],garrison:[],post:[],qrf:{called:null,rolling:null,arrived:null,lorries:[],men:[]},
  alarm:{heard:null,at:null,why:null},landedAt:null,extractAt:null,extractWhy:null,pz:null,
  officer:{id:null,choice:null,at:null,why:null,knew:null},case:null,tasks:{},helis:[],escorts:[],burning:[]};
 this.units=[];this.squads=[];this.vehicles=[];this.transports=[];this.tank=null;this.rotors=[];
 this.operationLimit=RV.limit;this.pathBudget=Math.max(this.pathBudget||0,20000);
 const sq=(key     ,team     ,name     ,n     ,type      )=>{this.squads.push({key,team,type:type||'ASSAULT',initial:n,index:this.squads.filter((q     )=>q.team===team).length,aggression:team?.7:1,flankSign:1,campaignName:name});};

 /* ---- the aircraft and the men in them ---- */
 const S0=RV.start,nT=clamp(st.helis|0,1,4),nG=clamp(st.escorts|0,0,2);
 for(let i=0;i<nT;i++){
  const h=this.rotorMake('mi8',0,{x:S0.x+i*S0.gap+(i%2)*20,y:S0.lane[i],angle:Math.PI,h:22,speed:52,state:'WAITING',callsign:RV.callsigns.transport[i],skill:.72+hash(this.seed,i,7)*.2});
  M.helis.push(h.id);
 }
 for(let i=0;i<nG;i++){
  const g=this.rotorMake('ka52',0,{x:S0.gunshipsX+i*60,y:i?760:560,angle:Math.PI,h:35,speed:55,state:'WAITING',callsign:RV.callsigns.gunship[i],skill:.8});
  /* briefed: the posts the raid's intelligence found, one pass each */
  g.plan=Pl.posts.map((p     )=>({x:p.x,y:p.y,label:'the post at the '+p.key,passes:1}));
  if(i===1)g.plan.reverse();
  M.escorts.push(g.id);
 }
 const helis=M.helis.map((id     )=>this.rotorById(id));
 for(const [k,G] of RV.raid.entries()){
  const h=helis[G.heli%helis.length];
  sq(G.key,0,G.name,G.roles.length);
  for(const role of G.roles){
   const u=this.newInfantry(0,role,G.key,{x:clamp(h.x,2,this.map.w-2),y:h.y});
   u.role=role;u.riverJob=G.job;M.raid.push(u.id);
   this.rotorBoard(h,u);
  }
 }
 /* the raid's commander rides with the first assault */
 M.commander=M.raid[0];

 /* ---- the guard on the airfield: each post its own section ---- */
 for(const p of Pl.posts){
  const roles=RV.postRoles[p.key]||['RIFLE','RIFLE'],key='POST '+p.key.toUpperCase();
  sq(key,1,'the post at the '+p.key,roles.length,'SUPPORT');
  roles.forEach((role     ,j     )=>{
   const a=j/roles.length*Math.PI*2,at=this.standable({x:p.x+DM.cos(a)*.9,y:p.y+DM.sin(a)*.9});
   const u=this.newInfantry(1,role,key,at);u.role=role;u.riverJob='guard';u.angle=-Math.PI/2+(j-1)*.5;u.posture='crouch';
   M.guard.push(u.id);M.defence.push(u.id);
  });
 }
 /* ---- the guard's launchers: a gunner at each post the army has one at (Heat 7.4.2) ---- */
 if(A.aa&&st.aa!=='none')for(const tm of A.aa.teams){
  const p=Pl.posts.find((q     )=>q.key===tm.post);if(!p)continue;
  /* beside the ring, not in it: his post's men are in the sandbags, and the tube's back is a fire */
  const tx=RV.aaThreat.x-p.x,ty=RV.aaThreat.y-p.y,tl=Math.hypot(tx,ty)||1;
  const key='POST '+p.key.toUpperCase(),at=this.standable({x:p.x-ty/tl*4,y:p.y+tx/tl*4});
  const u=this.newInfantry(1,'RIFLE',key,at);u.role='RIFLE';u.riverJob='guard';u.posture='crouch';u.aaKind=A.aa.kind;u.aaTubes=tm.tubes;
  const q=this.squads.find((s     )=>s.key===key);if(q)q.initial++;
  M.guard.push(u.id);M.defence.push(u.id);
 }
 /* ---- the garrison in the mall ---- */
 const spots=[[R.passN,0,-8],[R.atrium,-8,-10],[R.atrium,8,10],[R.concW,6,0],[R.concE,-10,0],[R.hyper,10,-20],[R.elec,0,10],[R.passS,0,6]];
 for(let gq=0;gq<A.garrison;gq++){
  const key='GARRISON '+(gq+1);
  sq(key,1,'the mall\'s garrison',RV.garrisonRoles.length);
  RV.garrisonRoles.forEach((role     ,j     )=>{
   const [q,dx,dy]=spots[(gq*4+j)%spots.length],at=this.standable({x:q.cx+dx+(j%3-1)*1.5,y:q.cy+dy+Math.floor(j/3)});
   const u=this.newInfantry(1,role,key,at);u.role=role;u.riverJob='garrison';
   M.garrison.push(u.id);M.defence.push(u.id);
  });
 }
 /* ---- the post: its officer and two signallers, in the office and the camera room ---- */
 sq('THE POST',1,'the post',3,'SUPPORT');
 const postAt=[{x:R.office.cx,y:R.office.cy+2},{x:R.cctv.cx-1.5,y:R.cctv.cy},{x:R.office.cx-2,y:R.office.cy-4}];
 postAt.forEach((p,j)=>{
  const u=this.newInfantry(1,'RIFLE','THE POST',this.standable(p));u.role='RIFLE';u.riverJob=j?'signaller':'officer';
  u.manual=true;u.manualUntil=Infinity;u.path=[];u.angle=Math.PI/2;
  M.post.push(u.id);M.defence.push(u.id);
 });
 M.officer.id=M.post[0];
 /* the case, on the desk in the camera room */
 M.case={x:R.cctv.cx+1.6,y:R.cctv.cy+1,state:'POST',holder:null,set:null,burn:null,heli:null,log:[]};

 /* ---- the fires already burning: the dawn's strike on the apron ---- */
 const ac=Pl.aircraft.slice().sort((a     ,c     )=>hash(this.seed,a.id,3)-hash(this.seed,c.id,3));
 for(const a of ac.slice(0,2))this.riverIgnite(a.x+(hash(this.seed,a.id,5)-.5)*8,a.y-a.len*.08,{aircraft:a,why:'the dawn\'s strike'});

 this.units.forEach((u     ,i     )=>{u.id=i;});
 /* the ids changed with the renumbering: read them back from the men */
 const byJob=(j     )=>this.units.filter((u     )=>u.riverJob===j).map((u     )=>u.id);
 M.raid=this.units.filter((u     )=>u.team===0).map((u     )=>u.id);M.guard=byJob('guard');M.garrison=byJob('garrison');
 M.post=this.units.filter((u     )=>u.squad==='THE POST').map((u     )=>u.id);M.officer.id=M.post[0];
 M.defence=this.units.filter((u     )=>u.team===1).map((u     )=>u.id);
 /* the launchers' gunners, by their new ids; the raid's crews were told to expect missiles, whatever the guard has */
 if(this.heatOn&&(st.flares!=='none'||this.units.some((u     )=>u.aaKind))){
  this.heatOn({briefed:{0:st.flares==='pass'}});
  for(const u of this.units)if(u.aaKind&&this.manpadsArm)this.manpadsArm(u,u.aaKind,u.aaTubes,RV.aaThreat);
  if(st.flares==='none')for(const h of this.rotors)h.cm={stock:0,left:0,next:0,salvo:0,salvoNext:0,liftFrom:null};
 }
 /* the raid's appointments: the first man of each section leads it, and the raid's commander is the first assault's
    leader, with the men he means to lead into the mall; every leader carries a set */
 for(const G of RV.raid){const first=this.units.find((u     )=>u.team===0&&u.squad===G.key);if(first){first.isCommander=true;first.radio=true;first.radioBattery=1;}}
 M.commander=(this.units.find((u     )=>u.team===0&&u.squad===RV.raid[0].key)||{}).id??M.raid[0];
 for(const h of helis){h.men=[];h.seats.fill(null);}
 for(const u of this.units)if(u.team===0&&u.aboardHost){const h=u.aboardHost;const i=h.seats.indexOf(null);h.seats[i]=u.id;h.men.push(u.id);u.rotorSeat=i;}
 if(this.resetCommandNet)this.resetCommandNet();
 if(CinderSim.menMoved)CinderSim.menMoved();
 /* the plan, read off the ground before take-off, and each section's part in it (river-plan.js) */
 if(this.riverRead)this.riverRead();
 if(this.riverBriefIssue)this.riverBriefIssue();
 /* off they go: the gunships ahead, then the transports */
 this.riverLaunch();
 this.riverEvent('start','Over the river: '+nT+' Mi-8s with '+M.raid.length+' men and '+nG+' Ka-52s, inbound low from the east.');
};

/* The raid's kit: an air assault going for a building carries smoke for its crossings, a smoke grenade a man and two for
   each section's leader. The game's issue (grenades.js, on the battle's first step) gives smoke only to a man whose
   weapon is a medic's or a marksman's, and the raid's medics carry rifles: in the first trials nobody in it had any. */
const baseIssue=P.issueGrenades;
if(baseIssue)P.issueGrenades=function(){
 const r=baseIssue.apply(this,arguments);
 if(on(this))for(const u of this.units){
  if(u.team!==0||!u.grenadeLoad)continue;
  u.grenadeLoad.SMOKE=Math.max(u.grenadeLoad.SMOKE||0,u.isCommander?2:1);u.smokeCharges=u.grenadeLoad.SMOKE;
 }
 return r;
};

/* ---- the flight plan ------------------------------------------------------------------------------------------------- */

P.riverLaunch=function(){
 const M=this.river,PL=S.riverPlace;
 const T=this.rotorById(M.helis[0]).type;
 const taken       =[];
 M.helis.forEach((id     ,i     )=>{
  const h=this.rotorById(id),R=M.read;
  /* where the plan puts it down (river-plan.js), in along the bearing it chose: out of the east, slowing twice on the
     last stretch */
  if(R&&R.lz[i]){
   const lz     =this.rotorSpot(R.lz[i],T,30,taken)||R.lz[i];taken.push(lz);h.lzPlan=lz;
   const route=R.app[i]?R.app[i].route.map((p     )=>({...p})):[{x:2400,y:RV.start.lane[i]},{x:lz.x+420,y:lz.y,v:40},{x:lz.x+190,y:lz.y,v:28}];
   this.rotorFly(h,route,'land',{lz,task:'insert',unload:true});
   h.state='WAITING';
   let len=Math.hypot(route[0].x-h.x,route[0].y-h.y),p=route[0];for(const q of route.slice(1).concat([lz])){len+=Math.hypot(q.x-p.x,q.y-p.y);p=q;}
   h.routeLen=len;
   return;
  }
  const want=RV.lz[i%RV.lz.length];
  const lz     =this.rotorSpot(want,T,90,taken)||want;taken.push(lz);
  h.lzPlan=lz;
  /* over the far bank, across the river, low over the fields, and in along the apron from the east */
  const lane=RV.start.lane[i];
  /* in over the river and the woods north of the runway, along it, and down onto the apron from the north: well clear of
     the posts the raid knows of at the tower and the fuel farm (in along the apron from the east, the transports flew over
     both at eighteen metres); the fourth comes in south of the airfield, low over the fields, for the ground behind the mall */
  const north=320+i*22;
  const route=i===3?[{x:2400,y:lane},{x:2080,y:lane+30},{x:1760,y:1020},{x:1320,y:lz.y}]:
   i<2?[{x:2400,y:lane+250},{x:2080,y:lane+280},{x:1760,y:lz.y+40},{x:lz.x+420,y:lz.y,v:40},{x:lz.x+190,y:lz.y,v:28}]:
   [{x:2400,y:north+80},{x:2080,y:north},{x:1700,y:north},{x:lz.x+330,y:north+40,v:40},{x:lz.x+80,y:lz.y-170,v:28}];
  /* (the last two of each slower: at 55 m/s an aircraft needs some 700 m to stop, and one that reached its last waypoint
     150 m short at that speed went past its spot and round again under the posts' fire) */
  this.rotorFly(h,route,'land',{lz,task:'insert',unload:true});
  /* the route is laid; it waits for its slot behind the gunships (the step lets it go at RV.transportsAt) */
  h.state='WAITING';
 });
 /* timed to put down in turn, a few seconds apart: the cut-off first (in place before anybody in the mall knows the raid
    is there), then the support, then the two assaults. Each leaves when its route, flown on a copy of it as it will be
    flown (rotors.ts rotorFlightTime), says it must: timed by its length at a flat speed, the cut-off came down nine
    seconds behind its turn in every trial. */
 if(M.read){
  const order=[2,3,1,0],trail=S.riverModel.plan.trail,hs=M.helis.map((id     )=>this.rotorById(id));
  const flown=new Map(hs.map((h     )=>[h,this.rotorFlightTime?this.rotorFlightTime(h):(h.routeLen||0)/48+12]));
  const time=(h     )     =>flown.get(h);
  const base=RV.transportsAt+Math.max(...hs.map((h     ,i     )=>time(h)-order[i]*trail));
  hs.forEach((h     ,i     )=>{h.launchAt=base+order[i]*trail-time(h);});
 }
 M.escorts.forEach((id     ,i     )=>{
  const g=this.rotorById(id),O=RV.orbit;
  this.rotorFly(g,[{x:2300,y:i?760:560,h:30},{x:1900,y:i?720:600,h:35}],'orbit',{orbit:{x:O.x,y:O.y,r:O.r,h:O.h,dir:i?-1:1,speed:40}});
 });
};

/* ---- the battle's hooks --------------------------------------------------------------------------------------------- */

P.riverEvent=function(kind     ,text     ){
 const M=this.river;if(!M)return;
 M.events.unshift({t:Math.round(this.time),kind,text});M.events.length=Math.min(M.events.length,40);
 this.log('OVER THE RIVER',text);
};
/* Wheels down: the section of each aircraft out of it; its job begins when it is out. */
P.rotorLanded=function(h     ){
 const M=this.river;if(!on(this))return;
 if(h.task==='insert'){if(M.landedAt==null){M.landedAt=this.time;M.phase='ON THE GROUND';this.riverEvent('landed',h.callsign+': wheels down.');}}
 else if(h.task==='pickup')this.riverEvent('pickup',h.callsign+' is down at the pickup.');
};
P.rotorEmpty=function(h     ){
 const M=this.river;if(!on(this))return;
 if(h.task==='insert'){
  /* to hold, in the fields east, down where it is clear: it waits there for the call */
  const spot=this.rotorSpot({x:RV.hold.x+(M.helis.indexOf(h.id)%2)*60,y:RV.hold.y+Math.floor(M.helis.indexOf(h.id)/2)*70},h.type,200,
   this.rotors.filter((x     )=>x!==h&&x.lz).map((x     )=>x.lz))||RV.hold;
  /* out the way it came in, when the plan chose that way for what it lets the mall and the posts see (river-plan.js) */
  const i=M.helis.indexOf(h.id),a=M.read&&M.read.app[i],lz=h.lzPlan||h;
  const out=a?[{x:lz.x+a.dx*200,y:lz.y+a.dy*200},{x:lz.x+a.dx*450,y:lz.y+a.dy*450}]:
   [{x:h.x+DM.cos(h.angle)*60,y:h.y+DM.sin(h.angle)*60},h.y>900?{x:h.x+120,y:h.y+40}:RV.holdVia];
  this.rotorLift(h,[...out,{x:spot.x-90,y:spot.y}],'land',{lz:spot,task:'hold'});
 }
};
P.rotorManOut=function(h     ,u     ){if(on(this))u.riverOut=this.time;};
P.rotorCrashed=function(h     ){
 const M=this.river;if(!on(this))return;
 this.riverEvent('down',h.callsign+' is down'+(h.men.length?'':'')+(h.fire>0?', burning':'')+'.');
 if(h.fire>0)this.rotorWreckFire(h);
};
P.rotorOut=function(h     ){
 const M=this.river;if(!on(this))return;
 if(M.case&&M.case.heli===h.id&&M.case.state==='ABOARD'){M.case.state='OUT';this.riverEvent('case','The case is out over the river.');}
};
/* Where the raid's wounded are carried: the pickup when there is one, the landing zone before. */
const baseCollect=P.collectionPoint;
if(baseCollect)P.collectionPoint=function(team     ,near     ){
 if(on(this)&&team===0){const M=this.river;const p=M.pz||(M.read?M.read.lz[0]:RV.fup);return this.standable({x:p.x,y:p.y});}
 return baseCollect.apply(this,arguments);
};
P.rallyFor=function(team     ,from     ){
 if(!on(this))return null;
 if(team===0){const M=this.river;return this.standable(M.pz||(M.read?M.read.lz[0]:RV.lz[0]));}
 return this.standable({x:600,y:1150});
};

/* The raid's commander keeps the company while he stands: the net's own rule (the senior platoon leader still standing)
   gave it to whichever section's leader was first out of an aircraft, who might be the block's, landed south of the mall
   and out of reach of the rest. */
const baseRefresh=P.refreshCommandStructure;
if(baseRefresh)P.refreshCommandStructure=function(){
 const r=baseRefresh.apply(this,arguments);
 if(on(this)&&this.commandNet){
  const M=this.river,c=this.units[M.commander],co=this.commandNet.company&&this.commandNet.company[0];
  if(co&&c&&c.alive&&!c.incapacitated&&!c.aboardHost&&co.commander!==c.id){co.commander=c.id;c.commandRole='Company commander';c.rank='CPT';c.radio=true;}
 }
 return r;
};

/* ---- the step ------------------------------------------------------------------------------------------------------- */

const baseStep=P.step;
P.step=function(dt     ){
 if(!on(this))return baseStep.call(this,dt);
 if(this.result)return;
 const M=this.river;
 /* the aircraft leave their start the moment the battle starts */
 if(!M.flying){M.flying=true;for(const h of this.rotors)if(h.state==='WAITING'&&h.type.role==='gunship')h.state='ENROUTE';}
 if(!M.transportsFlying&&this.time>=RV.transportsAt){M.transportsFlying=true;this.riverEvent('inbound','The transports are over the river.');}
 if(M.transportsFlying)for(const h of this.rotors)if(h.state==='WAITING'&&this.time>=(h.launchAt??RV.transportsAt))h.state='ENROUTE';
 baseStep.call(this,dt);
 if(this.result)return;
 if(this.time>=(M.nextThink||0)){M.nextThink=this.time+.5;
  this.riverAlarm();this.riverQrf();this.riverOfficer();this.riverExtract();
  /* the section commanders on their parts of the plan, their smoke, their calls to the escorts (river-plan.js) */
  if(this.riverBrief){this.riverBrief();this.riverScreen();this.riverCalls();}
 }
 this.riverCase(dt);
 this.riverBoard();
};

/* ---- the alarm ------------------------------------------------------------------------------------------------------ */

/* The guard hears the aircraft (or the first shot) and reports it; the report goes up and the quick reaction force is
   called. A man hears rotor noise when it reaches him over his place's background (7.38, sound-air.ts: through the air,
   from where the aircraft was), and takes a few seconds to know what it is. */
P.riverAlarm=function(){
 const M=this.river;
 if(M.alarm.at!=null)return;
 const air=this.rotors.filter((h     )=>h.state!=='WAITING'&&h.state!=='GONE');
 let heard=null;
 for(const id of M.defence){
  const u=this.units[id];if(!u||!u.alive)continue;
  for(const h of air){const d=Math.hypot(h.x-u.x,h.y-u.y),H=this.rotorHeardBy?this.rotorHeardBy(u,h):null;if(H==null?d<RV.hear:H){heard={u,h,d};break;}}
  if(heard)break;
 }
 const shot=M.defence.some((id     )=>{const u=this.units[id];return u&&((u.wounds||[]).length||this.time-(u.shotAt||-1e9)<1);});
 if(heard||shot){
  const react=RV.hearReact[0]+hash(this.seed,11)*(RV.hearReact[1]-RV.hearReact[0]);
  if(M.alarm.heard==null){M.alarm.heard=this.time;M.alarm.why=heard?'helicopters, low, from the river':'shooting';}
  if(this.time-M.alarm.heard>=react){
   M.alarm.at=this.time;
   this.riverEvent('alarm','The guard hears '+M.alarm.why+' and gives the alarm.');
   /* the report up to the barracks */
   const r=M.army.report;M.qrf.called=this.time+r[0]+hash(this.seed,12)*(r[1]-r[0]);
   /* (Suite trust 7.133) a man stood is put in a crouch, asked of the posture he is going to (locomotion.js postureWant):
      written back from the one he was passing through, it cancelled a man's drop on its way down (test-move-61's audit) */
   for(const id of M.defence){const u=this.units[id];if(u&&u.alive){u.alert=Math.max(u.alert||0,.8);if(!u.manual&&(this.postureWant?this.postureWant(u):u.posture)==='stand')u.posture='crouch';}}
  }
 }
};

/* ---- the quick reaction force ------------------------------------------------------------------------------------------ */

/* Called, it turns out (the army's own time to get men into lorries), and comes by the road: two lorries, a section in
   each, one to the mall's loading docks round the back, one up the road past the mall's west side. */
P.riverQrf=function(){
 const M=this.river,Q=M.qrf,PL=S.riverPlace;
 if(Q.called==null||this.time<Q.called)return;
 if(Q.rolling==null){
  if(!Q.callSaid){Q.callSaid=true;this.riverEvent('qrf','The barracks get the call.');}
  const t=M.army.turnout,turn=t[0]+hash(this.seed,13)*(t[1]-t[0]);
  if(this.time<Q.called+turn)return;
  Q.rolling=this.time;
  const gate={x:PL.barracks.gate,y:PL.barracks.y0-6};
  const routes=[
   [{x:250,y:1312},{x:250,y:1150},{x:870,y:1150},{x:870,y:1045},{x:930,y:1045}],
   [{x:250,y:1312},{x:250,y:1150},{x:870,y:1150},{x:870,y:930}]
  ];
  for(let i=0;i<(M.army.qrf||2);i++){
   const key='QRF '+(i+1),route=routes[i%routes.length];
   this.squads.push({key,team:1,type:'ASSAULT',initial:RV.qrfRoles.length,index:this.squads.filter((q     )=>q.team===1).length,aggression:.9,flankSign:i?-1:1,campaignName:'the quick reaction force'});
   const truck={id:'transport-qrf-'+i,team:1,x:route[0].x,y:route[0].y+i*14,z:0,w:7.5,d:2.5,h:2.9,material:'steel',hp:260,maxHp:260,transport:true,angle:-Math.PI/2,
    navRadius:1.35,roles:RV.qrfRoles.slice(),cargoVehicle:null,cargoKey:null,key:'support',state:'ARRIVING',path:route.slice(1).map(p=>({x:p.x,y:p.y})),
    entry:{x:route[0].x,y:route[0].y},drop:route[route.length-1],unloadAt:this.time+2,departed:false,squad:key,speed:9,riverQrf:true};
   this.transports.push(truck);Q.lorries.push(truck.id);
  }
  this.riverEvent('qrf','The quick reaction force is on the road: two lorries.');
 }
 /* a lorry hit on the road, with whoever was in it */
 for(const id of Q.lorries){const t=this.transports.find((x     )=>x.id===id);if(t&&t.hp<=0&&!t.riverSaid){t.riverSaid=true;this.riverEvent('qrf','A lorry of the quick reaction force is hit on the road'+(t.roles&&t.roles.length?' with '+t.roles.length+' men still in it':'')+'.');}}
 /* arrived: the first man of it off a lorry */
 if(Q.arrived==null&&this.units.some((u     )=>u.team===1&&/^QRF/.test(u.squad))){Q.arrived=this.time;this.riverEvent('qrf','The quick reaction force is at the mall.');}
};

/* A lorry hit with men still in it: they come out of it, as men do out of a lorry that has been hit — some killed in it,
   some hurt, some untouched and shaken — rather than going with it (the convoy rule, reinforcements.js, writes off a
   destroyed lorry's load). Who is which is by where he sat: the cab end and the middle take the worst of a burst. */
const baseConvoys=P.updateConvoys;
if(baseConvoys)P.updateConvoys=function(dt     ){
 if(on(this))for(const t of this.transports){
  if(!t.riverQrf||t.hp>0||t.state==='DESTROYED'||!t.roles||!t.roles.length)continue;
  if(!this.squads.some((s     )=>s.key===t.squad))this.squads.push({key:t.squad,team:t.team,type:'ASSAULT',initial:t.roles.length,index:this.squads.filter((s     )=>s.team===t.team).length,aggression:.9,flankSign:1,campaignName:'the quick reaction force'});
  const n=t.roles.length;
  t.roles.forEach((role     ,i     )=>{
   const a=(i/n)*Math.PI*2,p=this.standable({x:t.x+DM.cos(a)*3.2,y:t.y+DM.sin(a)*3.2});
   const u=this.newInfantry(t.team,role,t.squad,p);u.role=role;u.riverJob='qrf';
   const k=hash(this.seed,i,u.id,29),middle=1-Math.abs(i-(n-1)/2)/((n-1)/2||1);
   const hurt=k*.7+middle*.45;
   if(hurt>.95&&this.incapacitate)this.incapacitate(u,true,'killed when the lorry was hit');
   else if(hurt>.55&&this.addWound)this.addWound(u,k<.5?'legs':'chest',.3+(hurt-.55)*1.4,'blast',0,null);
   else u.suppression=Math.max(u.suppression||0,.85);
   u.intent='Out of the burning lorry';
  });
  this.riverEvent('qrf','A lorry of the quick reaction force is hit on the road with '+n+' men in it: they come out of it.');
  t.roles=[];t.riverSaid=true;
 }
 return baseConvoys.call(this,dt);
};

/* ---- the post's officer ------------------------------------------------------------------------------------------------- */

/* What he believes: the raiders his own men have seen (each man's picture), how near the nearest of them is to the post,
   how many of his own are still standing in the mall, whether the quick reaction force is near. Who he is: his composure
   and his army's resolve. What he chooses, he chooses at once and the same way every time (a hash of him breaks a tie). */
P.riverOfficer=function(){
 const M=this.river,O=M.officer,C=M.case,b=this.buildings[M.b];
 if(!C||C.state!=='POST'||O.choice&&O.choice!=='HOLD')return;
 const u=this.units[O.id];
 if(!u||!u.alive||u.incapacitated)return;
 if(M.alarm.at==null)return;
 /* who has been seen, near the mall, by any of his side */
 const seen=new Set();
 for(const id of M.defence){const v=this.units[id];if(!v||!v.alive)continue;for(const s of v.seen||[]){const e=this.units[s];if(e&&e.team===0&&e.alive&&Math.hypot(e.x-b.x,e.y-b.y)<220)seen.add(s);}}
 const raiders=[...seen].map((i     )=>this.units[i]);
 const near=raiders.reduce((m,e)=>Math.min(m,Math.hypot(e.x-C.x,e.y-C.y)),1e9);
 const own=M.garrison.concat(M.post).map((i     )=>this.units[i]).filter((v     )=>v&&v.alive&&!v.incapacitated&&Math.abs(v.x-b.x)<b.w/2+10&&Math.abs(v.y-b.y)<b.d/2+10).length;
  const heard=this.rotors.filter((h     )=>h.team===0&&h.type.role==='transport'&&h.state!=='GONE'&&h.state!=='WAITING').length;
 /* a transport helicopter's load, as a soldier reckons it: a dozen men */
 const believed=Math.max(raiders.length,raiders.length?heard*12:0);
 if(!raiders.length&&near>1e8){O.knew=null;return;}
 if(O.knew==null){O.knew=this.time;}
 /* he needs a moment to take it in: less if he is steady */
 const comp=this.skill?this.skill(u,'composure'):.5;
 if(this.time-O.knew<1.5+(1-comp)*6)return;
 if(this.time<(O.next||0))return;O.next=this.time+2.5;
 const qrfNear=M.qrf.arrived!=null||M.qrf.rolling!=null&&this.time-M.qrf.rolling>60;
 /* the back of house is clear if nobody of theirs has been seen near the loading docks or the corridor door to it */
 const X=b.x-b.w/2,Y=b.y-b.d/2,docks={x:X+18,y:Y+124},door={x:X+56,y:Y+2};
 const backClear=!raiders.concat(this.units.filter((e     )=>e.team===0&&e.alive&&M.defence.some((id     )=>{const v=this.units[id];return v&&v.alive&&(v.seen||[]).includes(e.id);})))
  .some(e=>Math.hypot(e.x-docks.x,e.y-docks.y)<90||Math.hypot(e.x-door.x,e.y-door.y)<45);
 let choice='HOLD',why='';
 if(near<26){choice='BURN';why='they are at the door of the post';}
 else if(believed>own*1.6&&backClear&&near>45){choice='CARRY';why='more of them than of us, and the back of the mall still clear: the case goes out to the quick reaction force';}
 else if(believed>own*2.2){choice='BURN';why='too many of them to hold, and no way out with it';}
 else if(own>=believed||qrfNear){choice='HOLD';why=qrfNear?'the quick reaction force is coming':'enough of us to hold';}
 else{choice=hash(this.seed,u.id,17)<.5?'HOLD':'BURN';why='it could go either way';}
 if(choice===O.choice)return;
 O.choice=choice;O.at=this.time;O.why=why;
 this.riverEvent('officer','The post\'s officer: '+choice+' — '+why+'.');
 if(choice==='BURN')this.riverBurnStart(u);
 if(choice==='CARRY')this.riverCarryStart(u);
};
P.riverBurnStart=function(u     ){
 const M=this.river,C=M.case;
 if(C.state!=='POST'&&C.state!=='DEF')return;
 C.state='SETTING';C.set=this.time;C.setter=u.id;
 u.manual=true;u.manualUntil=Infinity;u.path=this.pathTo(u,{x:C.x-1,y:C.y});u.intent='Setting the thermite on the case';
};
P.riverCarryStart=function(u     ){
 const M=this.river,C=M.case,b=this.buildings[M.b],X=b.x-b.w/2,Y=b.y-b.d/2;
 C.state='DEF';C.holder=u.id;
 /* the back of house: the camera room's back door, along the north service corridor to the hypermarket, through its
    stockroom to the loading docks, and out to where the lorries come */
 C.route=[{x:X+119,y:Y+2},{x:X+60,y:Y+2},{x:X+50,y:Y+6},{x:X+46,y:Y+92},{x:X+44,y:Y+100},{x:X+26,y:Y+116},{x:X+26,y:Y+128},{x:X+10,y:Y+150}];
 for(const id of M.post){const v=this.units[id];if(v&&v.alive&&!v.incapacitated){v.manual=true;v.manualUntil=Infinity;v.intent=v.id===u.id?'Carrying the case out the back':'Covering the case out the back';}}
};

/* ---- the case ----------------------------------------------------------------------------------------------------- */

/* Where it is and who has it; taken by a raider who reaches it with nobody of theirs on him; burned once the thermite is
   set; carried by whoever has it; dropped where its carrier falls; aboard when its carrier gets aboard. */
P.riverCase=function(dt     ){
 const M=this.river,C=M.case;if(!C)return;
 const holder=C.holder!=null?this.units[C.holder]:null;
 if(holder&&(C.state==='DEF'||C.state==='TAKEN')){
  if(!holder.alive||holder.incapacitated||holder.pw){
   C.x=holder.x;C.y=holder.y;C.state='DROPPED';C.holder=null;C.by=holder.team;C.droppedAt=this.time;
   /* the raid knows where it is if it was one of its own who fell, or one of its men had the carrier in sight as he went
      down */
   const saw=holder.team===0?holder:this.units.find((u     )=>u.team===0&&u.alive&&!u.aboardHost&&(u.seen||[]).includes(holder.id));
   if(saw){C.seenBy=saw.id;C.seenAt=this.time;}
   this.riverEvent('case','The case is down where '+(holder.team?'its carrier':'the raider carrying it')+' fell.');
  }else if(holder.aboardHost){
   C.state='ABOARD';C.heli=holder.aboardHost.id;C.holder=null;this.riverEvent('case','The case is aboard '+holder.aboardHost.callsign+'.');
  }else{
   C.x=holder.x;C.y=holder.y;
   /* a man of the raid who has the post's carrier in sight knows where the case is going */
   if(holder.team===1&&this.time>=(C.lookAt||0)){C.lookAt=this.time+.5;
    const saw=this.units.find((u     )=>u.team===0&&u.alive&&!u.aboardHost&&(u.seen||[]).includes(holder.id));if(saw){C.seenBy=saw.id;C.seenAt=this.time;}}
  }
 }
 if(C.state==='DEF')this.riverCarry();
 if(C.state==='SETTING'){
  const s=this.units[C.setter];
  if(!s||!s.alive||s.incapacitated){
   /* the next man of the post in the room takes it over, if there is one */
   const next=M.post.map((i     )=>this.units[i]).find((v     )=>v&&v.alive&&!v.incapacitated&&Math.hypot(v.x-C.x,v.y-C.y)<6);
   if(next){C.setter=next.id;C.set=this.time-RV.burnSet*.4;next.manual=true;next.manualUntil=Infinity;next.path=[];next.intent='Setting the thermite on the case';}
   else{C.state='POST';C.set=null;this.riverEvent('case','The man setting the thermite is down: the case is still on the desk.');}
  }else if(Math.hypot(s.x-C.x,s.y-C.y)<2.2){
   s.path=[];s.posture='crouch';
   if(this.time-C.set>=RV.burnSet){C.state='BURNING';C.burn=this.time;this.riverEvent('case','The thermite is lit: the codes are burning.');
    s.manual=false;s.manualUntil=0;s.intent='Holding the post';}
  }
 }
 if(C.state==='BURNING'&&this.time-C.burn>=RV.burnTime){C.state='ASH';this.riverEvent('case','The case is ash.');}
 /* taken: a raider at it with nobody of theirs on him, a few seconds to get it into his pack */
 if(C.state==='POST'||C.state==='DROPPED'||C.state==='SETTING'){
  const r=this.units.filter((u     )=>u.team===0&&u.alive&&!u.incapacitated&&!u.pw&&!u.aboardHost&&Math.hypot(u.x-C.x,u.y-C.y)<1.8)
   .sort((a     ,c     )=>Math.hypot(a.x-C.x,a.y-C.y)-Math.hypot(c.x-C.x,c.y-C.y))[0];
  if(r&&!(r.seen||[]).some((id     )=>{const e=this.units[id];return e&&e.alive&&Math.hypot(e.x-r.x,e.y-r.y)<10;})){
   if(C.grabBy!==r.id){C.grabBy=r.id;C.grabAt=this.time;}
   r.path=[];r.posture='crouch';r.intent='Taking the case';
   if(this.time-C.grabAt>=RV.caseGrab){C.state='TAKEN';C.holder=r.id;C.grabBy=null;this.riverEvent('case','The case is the raid\'s: '+(r.name||'a raider')+' has it.');
    if(M.extractAt!=null)this.riverRecall();}
  }else C.grabBy=null;
  /* or picked up again by the side that had it */
  if(C.state==='DROPPED'){
   const d=this.units.find((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw&&Math.hypot(u.x-C.x,u.y-C.y)<1.6);
   if(d){C.state='DEF';C.holder=d.id;d.manual=true;d.manualUntil=Infinity;if(!C.route)this.riverCarryStart(d);this.riverEvent('case','They have the case back.');}
  }
 }
};
/* The post going out by the back of house with the case: the carrier along the route, the others with him; at the end,
   away. If raiders get onto them, the officer burns it where he stands, if he still can. */
P.riverCarry=function(){
 const M=this.river,C=M.case,u=this.units[C.holder];if(!u)return;
 if(this.time<(C.stepAt||0))return;C.stepAt=this.time+.5;
 const close=this.units.some((e     )=>e.team===0&&e.alive&&!e.incapacitated&&Math.hypot(e.x-u.x,e.y-u.y)<14&&(e.seen||[]).includes(u.id));
 if(close&&u.id===M.officer.id){C.state='POST';C.x=u.x;C.y=u.y;C.holder=null;this.riverEvent('officer','Caught on the way out: the officer burns the case where he stands.');this.riverBurnStart(u);return;}
 const route=C.route||[];
 while(route.length&&Math.hypot(route[0].x-u.x,route[0].y-u.y)<2)route.shift();
 if(!route.length){C.state='AWAY';C.holder=null;this.riverEvent('case','The case is away, out of the back of the mall.');u.manual=false;u.manualUntil=0;return;}
 if(!u.path||!u.path.length||this.time>(C.routeAt||0)){C.routeAt=this.time+3;u.path=this.pathTo(u,route[0]);u.paceOrder='run';}
 for(const id of M.post){const v=this.units[id];if(!v||v===u||!v.alive||v.incapacitated||!v.manual)continue;
  if(Math.hypot(v.x-u.x,v.y-u.y)>3&&(!v.path||!v.path.length||this.time>(v.riverRouteAt||0))){v.riverRouteAt=this.time+2;v.path=this.pathTo(v,{x:u.x,y:u.y});v.paceOrder='run';}}
};

/* ---- the way out ------------------------------------------------------------------------------------------------ */

/* The commander's call: when the case is theirs, or there is nothing left to take, or the raid is spent, or the time has
   gone; the pickup is the landing zone, or, if they are fighting on it, the nearest clear ground behind the raid. */
P.riverExtract=function(){
 const M=this.river,C=M.case;
 if(M.landedAt==null||M.extractAt!=null)return;
 const raid=M.raid.map((i     )=>this.units[i]).filter(Boolean);
 /* the raid's strength: every man on his feet, on the ground or still in his seat */
 const standing=raid.filter((u     )=>!u.dead&&!u.incapacitated&&!u.pw&&(u.alive||u.aboardHost)).length;
 /* not before every aircraft that is coming down has put its men out */
 if(M.helis.some((id     )=>{const h=this.rotorById(id);return h&&h.task==='insert'&&(h.state==='ENROUTE'||h.state==='APPROACH'||h.state==='UNLOADING')&&h.men.length;})&&this.time-M.landedAt<90)return;
 let why=null;
 if(C.state==='TAKEN')why='the case is ours';
 else if(C.state==='ASH')why='the codes are burned: nothing left to take';
 else if(C.state==='AWAY'&&this.time-M.landedAt>240)why='the case got away';
 else if(standing<raid.length*.45)why='too many down';
 else if(this.time-M.landedAt>RV.limit*.55)why='out of time: the aircraft are short of fuel';
 if(!why)return;
 M.extractAt=this.time;M.extractWhy=why;M.phase='EXTRACT';
 /* the pickup: where the case is, when the raid has it (the man carrying it is the one man the aircraft must not leave
    without, and a section carrying its wounded moves at the pace of the carry: a pickup set by the middle of the raid
    was 290 m from the block that had the case, and the aircraft left without it); else the middle of the raid */
 const live=raid.filter((u     )=>u.alive&&!u.aboardHost);
 const holder=C.state==='TAKEN'&&C.holder!=null?this.units[C.holder]:null;
 const c=holder&&holder.alive&&!holder.aboardHost?{x:holder.x,y:holder.y}:
  live.length?{x:live.reduce((s     ,u     )=>s+u.x,0)/live.length,y:live.reduce((s     ,u     )=>s+u.y,0)/live.length}:(M.read?M.read.lz[0]:RV.lz[0]);
 const T=this.rotorById(M.helis[0]).type;
 if(M.read){
  /* the pickup: one of the plan's own landings, in dead ground and with room for the rotors, the nearest to the raid of
     those the raid knows no enemy near (the old rule, written for landings on the apron, sent it north of the terminal,
     beside the guard's post there) */
  const pic=this.picture?this.picture(0):[];
  const threat=(p     )=>(pic||[]).some((r     )=>this.time-r.time<60&&Math.hypot(r.x-p.x,r.y-p.y)<140);
  const near=M.read.lz.slice().sort((a     ,b     )=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));
  const pick=near.find((p     )=>!threat(p))||near[0];
  M.pz=this.rotorSpot(pick,T,40)||pick;
 }else{
  const lzA=RV.lz[0],hot=this.units.some((e     )=>e.team===1&&e.alive&&Math.hypot(e.x-lzA.x,e.y-lzA.y)<140);
  const want=hot?{x:(c.x+lzA.x)/2,y:Math.min(c.y,720)}:lzA;
  M.pz=this.rotorSpot(want,T,160)||lzA;
 }
 this.riverEvent('extract','The raid\'s commander calls the aircraft: '+why+'.');
 /* the wounded go to the aircraft: the bearers carry them to the pickup, not to the nearest cover from the enemy, which
    took the block's wounded, and the block with them, away from it */
 const pz=this.standable({x:M.pz.x,y:M.pz.y});
 for(const u of raid)if(!u.dead)u.aidPostOverride=pz;
 const taken=[];
 for(const id of M.helis){
  const h=this.rotorById(id);if(!h||h.state==='DOWN'||h.state==='GONE'||h.state==='FALLING')continue;
  const spot     =this.rotorSpot(M.pz,h.type,120,taken)||M.pz;taken.push(spot);
  h.pickupAt=null;h.seats.length=Math.max(h.seats.length,24);for(let i=0;i<24;i++)if(h.seats[i]===undefined)h.seats[i]=null;
  this.rotorLift(h,[{x:spot.x+160,y:spot.y}],'land',{lz:spot,task:'pickup'});
 }
 for(const id of M.escorts){const g=this.rotorById(id);if(g&&g.orbit){g.orbit.x=M.pz.x;g.orbit.y=M.pz.y+80;g.orbit.r=420;}}
};
/* The case taken after the call: the pickup was set by the middle of the raid, and can be far from the man who has it now.
   The commander calls the aircraft again, to a landing near him: those still in the air go there, those already down stay
   for the men who are on their way to them, and every section is told the new place. */
P.riverRecall=function(){
 const M=this.river,C=M.case,u=C.holder!=null?this.units[C.holder]:null;
 if(!u||!u.alive||u.aboardHost||!M.pz||Math.hypot(u.x-M.pz.x,u.y-M.pz.y)<150)return;
 const T=this.rotorById(M.helis[0]).type;
 let spot;
 if(M.read){
  const pic=this.picture?this.picture(0):[];
  const threat=(p     )=>(pic||[]).some((r     )=>this.time-r.time<60&&Math.hypot(r.x-p.x,r.y-p.y)<140);
  const near=M.read.lz.slice().sort((a     ,b     )=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y));
  const pick=near.find((p     )=>!threat(p))||near[0];
  spot=this.rotorSpot(pick,T,40)||pick;
 }else spot=this.rotorSpot({x:u.x,y:u.y},T,160)||{x:u.x,y:u.y};
 if(Math.hypot(spot.x-M.pz.x,spot.y-M.pz.y)<60)return;
 M.pz=spot;M.recalledAt=this.time;
 this.riverEvent('extract','The raid\'s commander calls the aircraft again, to the case.');
 const taken=[];
 for(const id of M.helis){
  const h=this.rotorById(id);if(!h||h.task!=='pickup')continue;
  if(h.state!=='ENROUTE'&&h.state!=='APPROACH'&&h.state!=='LIFTING')continue;
  const at     =this.rotorSpot(M.pz,h.type,120,taken)||M.pz;taken.push(at);
  h.route=[{x:at.x+160,y:at.y}];h.then='land';h.lz=at;h.pickupAt=null;if(h.state==='APPROACH')h.state='ENROUTE';
 }
 const pz=this.standable({x:M.pz.x,y:M.pz.y});
 for(const i of M.raid){const v=this.units[i];if(v&&!v.dead)v.aidPostOverride=pz;}
 for(const k of Object.keys(M.tasks))if(M.tasks[k]&&M.tasks[k].pickup)delete M.tasks[k];
 for(const g of M.escorts){const e=this.rotorById(g);if(e&&e.orbit){e.orbit.x=M.pz.x;e.orbit.y=M.pz.y+80;}}
};
/* Men within reach of a door at the pickup get in; an aircraft lifts when everybody it is waiting for is aboard, or it
   has waited long enough, or it has been hit hard. */
P.riverBoard=function(){
 const M=this.river;if(M.extractAt==null)return;
 for(const id of M.helis){
  const h=this.rotorById(id);if(!h||h.task!=='pickup')continue;
  if(h.state!=='LANDED'&&h.state!=='BOARDING')continue;
  if(h.pickupAt==null){h.pickupAt=this.time;h.state='BOARDING';}
  /* every man of the raid within reach of the pickup runs for the door of the nearest aircraft down there with seats */
  const door=this.rotorDoorPoint?this.rotorDoorPoint(h,[3.8,3.2,0]):this.rotorToWorld(h,[3.8,3.2,0]);
  for(const u of this.units){
   if(u.team!==0||!u.alive||u.aboardHost||u.pw||u.incapacitated||u.dragging!=null)continue;
   if(this.time<(u.riverBoardAt||0))continue;
   const d=Math.hypot(u.x-h.x,u.y-h.y);if(d>220)continue;
   const better=this.rotors.some((w     )=>w!==h&&w.task==='pickup'&&(w.state==='LANDED'||w.state==='BOARDING')&&w.seats.some((x     )=>x==null)&&Math.hypot(u.x-w.x,u.y-w.y)<d-8);
   if(better||!h.seats.some((x     )=>x==null))continue;
   u.riverBoardAt=this.time+3;
   const goal=this.standable(door);
   if(this.assignTactical)this.assignTactical(u,goal,'To the aircraft');else{u.goal=goal;u.path=this.pathTo(u,goal);}
   u.paceOrder='sprint';u.commitUntil=this.time+3;
  }
  for(const u of this.units){
   if(u.team!==0||u.dead||u.aboardHost||u.pw)continue;
   if(!u.alive&&!u.incapacitated)continue;
   if(Math.hypot(u.x-h.x,u.y-h.y)>RV.boardReach+h.type.hull.w/2)continue;
   /* a wounded man is put in by whoever brought him; a man on his feet gets in */
   if(!u.alive&&u.draggedBy==null&&!this.units.some((m     )=>m.team===0&&m.alive&&Math.hypot(m.x-u.x,m.y-u.y)<2.5))continue;
   /* (Every man aboard: in at its door in his own time) */
   const inside=this.rotorBoardAtDoor?this.rotorBoardAtDoor(h,u,{go:false})==='aboard':(u.draggedBy!=null&&this.units[u.draggedBy]&&(this.units[u.draggedBy].dragging=null,u.draggedBy=null),this.rotorBoard(h,u));
   if(inside&&M.case&&M.case.holder===u.id){M.case.state='ABOARD';M.case.heli=h.id;M.case.holder=null;this.riverEvent('case','The case is aboard '+h.callsign+'.');}
  }
  /* it waits while men are coming in to it, longer the nearer they are; not when it is full, not for nobody, not for ever,
     and not when it is being hit hard on the ground */
  const coming=this.units.filter((u     )=>u.team===0&&u.alive&&!u.aboardHost&&!u.pw&&Math.hypot(u.x-h.x,u.y-h.y)<400);
  const waited=this.time-h.pickupAt,full=h.seats.every((s     )=>s!=null),hammered=(h.recent||[]).length>=4;
  const others=this.rotors.filter((w     )=>w!==h&&w.task==='pickup'&&(w.state==='LANDED'||w.state==='BOARDING')).length;
  /* and longer for the case: the raid came for it */
  const K=M.case,bearer=K&&K.state==='TAKEN'&&K.holder!=null?this.units[K.holder]:null;
  const caseComing=!!bearer&&bearer.alive&&!bearer.aboardHost&&Math.hypot(bearer.x-h.x,bearer.y-h.y)<500;
  const wait=RV.pickupWait*(caseComing?4:coming.length?2.2:1);
  if(full||!coming.length&&waited>8||waited>wait&&(!others||waited>Math.max(wait,RV.pickupWait*3))||h.damaged&&waited>30||hammered&&waited>45){
   this.rotorLift(h,[{x:h.x+120,y:h.y-40},{x:2300,y:h.y-60},{x:3200,y:h.y-60}],'out',{task:'out'});
  }
 }
 /* the gunships leave with the last of them */
 if(M.helis.every((id     )=>{const h=this.rotorById(id);return!h||h.task==='out'||h.state==='DOWN'||h.state==='GONE';})){
  for(const id of M.escorts){const g=this.rotorById(id);if(g&&g.state!=='GONE'&&g.state!=='DOWN'&&g.then!=='out'){g.state='ENROUTE';g.route=[{x:2300,y:g.y},{x:3200,y:g.y}];g.then='out';g.attack=null;}}
 }
};

/* ---- the sections' tasks -------------------------------------------------------------------------------------------- */

(S.missionHooks??=[]).push(function(           team     ){
 if(!on(this))return null;
 const M=this.river,b=this.buildings[M.b];
 if(team===0)return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
  /* The case on the ground where a carrier fell, and a man of the raid who has seen it there: the nearest section goes
     and gets it (an attack onto the spot), whatever it was doing. Seen means seen: a man within a hundred metres of it
     with nothing between. */
  const C0=M.case;let fetcher=null;
  if(C0&&C0.state==='DROPPED'&&M.extractAt==null){
   const spot={x:C0.x,y:C0.y,z:(this.heightAt?this.heightAt(C0.x,C0.y):0)+.3};
   const spotter=this.units.find((u     )=>u.team===0&&u.alive&&!u.aboardHost&&Math.hypot(u.x-C0.x,u.y-C0.y)<100&&this.rotorLine({x:u.x,y:u.y,z:(this.heightAt?this.heightAt(u.x,u.y):0)+1.5},spot));
   if(spotter){C0.seenBy=spotter.id;C0.seenAt=this.time;}
   /* known since it went down or was last seen lying there: a man who saw the carrier fall knows where it is, as long as
      nobody has moved it (seen, or fallen in sight, since it was dropped) */
   if(C0.seenAt!=null&&C0.seenAt>=(C0.droppedAt||0)){
    const near=free.map((q     )=>({q,men:this.sectionMembers(q.key).filter((u     )=>u.alive&&!u.aboardHost)})).filter((o     )=>o.men.length)
     .map((o     )=>({q:o.q,d:Math.min(...o.men.map((u     )=>Math.hypot(u.x-C0.x,u.y-C0.y)))})).sort((a     ,c     )=>a.d-c.d)[0];
    if(near&&near.d<220)fetcher=near.q.key;
   }
  }
  for(const q of free){
   const G=RV.raid.find((g     )=>g.key===q.key),job=G?G.job:'assault';
   const men=this.sectionMembers(q.key).filter((u     )=>!u.aboardHost);
   if(!men.length)continue;
   let cached=M.tasks[q.key];
   if(q.key===fetcher){
    /* in to it: into the mall it is clearing for the room it lies in (an attack onto a spot inside cleared the whole mall,
       with no room to make for); then, a man close and in sight of it, onto it to pick it up */
    const gz=(x     )=>this.heightAt?this.heightAt(x.x,x.y):0,inMall=Math.abs(C0.x-b.x)<b.w/2&&Math.abs(C0.y-b.y)<b.d/2;
    const close=men.some((u     )=>u.alive&&Math.hypot(u.x-C0.x,u.y-C0.y)<8&&this.rotorLine({x:u.x,y:u.y,z:gz(u)+1.2},{x:C0.x,y:C0.y,z:gz(C0)+.3}));
    const kind=close?'pick':'go',same=cached&&cached.fetch===kind&&Math.hypot(cached.at.x-C0.x,cached.at.y-C0.y)<3;
    tasks[q.key]=same?cached:(M.tasks[q.key]=close?
     S._newTask('MOVE',this.standable({x:C0.x,y:C0.y}),{fetch:'pick',arrive:1.2,pace:'run',label:'the case',reason:'The case is there: pick it up'}):
     S._newTask('ATTACK',this.standable({x:C0.x,y:C0.y}),{fetch:'go',...(inMall?{building:b.id,goal:{x:C0.x,y:C0.y}}:{}),label:'the case',reason:'The case is on the ground: get it'}));
    continue;
   }
   /* back to its own job once the case is no longer on the ground for it */
   if(cached&&cached.fetch){delete M.tasks[q.key];cached=null;}
   if(M.extractAt!=null){
    tasks[q.key]=cached&&cached.pickup?cached:(M.tasks[q.key]=S._newTask('WITHDRAW',this.standable(M.pz),{pace:'run',pickup:true,label:'the pickup',reason:'To the aircraft: '+M.extractWhy}));
    continue;
   }
   const B=M.brief&&M.brief[q.key];
   if(B&&job==='assault'){
    /* on its way to its forming-up place, its part of the plan (river-plan.js); in, the clearing for the case where the
       raid last knew it to be */
    if(B.i===0){tasks[q.key]=(M.tasks[q.key]=B.task);continue;}
    const W=this.riverClearTask(),same=cached&&cached.type==='CLEAR'&&cached.goal&&Math.hypot(cached.goal.x-W.goal.x,cached.goal.y-W.goal.y)<6;
    tasks[q.key]=B.task=same?cached:(M.tasks[q.key]=W.make());
   }else if(B){
    tasks[q.key]=(M.tasks[q.key]=B.task);
   }else if(job==='assault'){
    const C=M.case,R=b.roomOf;
    const goal=C&&(C.state==='POST'||C.state==='SETTING'||C.state==='DROPPED')?{x:C.x,y:C.y}:C&&C.state==='DEF'&&C.seenAt&&this.time-C.seenAt<20?{x:C.x,y:C.y}:{x:R.cctv.cx,y:R.cctv.cy};
    /* by bounds: behind the terminal, then the cars, then in */
    const st=(M.stage??={})[q.key]||'LEE',cx=men.reduce((s     ,u     )=>s+u.x,0)/men.length,cy=men.reduce((s     ,u     )=>s+u.y,0)/men.length;
    const inMall=men.some((u     )=>Math.abs(u.x-b.x)<b.w/2&&Math.abs(u.y-b.y)<b.d/2);
    /* a bound is done when the section is there, or near it and held there for forty seconds by fire: it goes on */
    const since=(M.stageAt??={})[q.key]??(M.stageAt[q.key]=this.time),stuck=this.time-since>40;
    if(st==='LEE'&&(Math.hypot(cx-RV.lee.x,cy-RV.lee.y)<22||inMall||stuck&&Math.hypot(cx-RV.lee.x,cy-RV.lee.y)<60)){M.stage[q.key]='FUP';M.stageAt[q.key]=this.time;}
    if(M.stage[q.key]==='FUP'&&(Math.hypot(cx-RV.fup.x,cy-RV.fup.y)<24||inMall||stuck&&Math.hypot(cx-RV.fup.x,cy-RV.fup.y)<60)){M.stage[q.key]='IN';M.stageAt[q.key]=this.time;}
    const stage=M.stage[q.key]||'LEE';
    if(stage==='LEE'){
     const p=this.standable({x:RV.lee.x+(q.key==='ASSAULT 2'?0:-8),y:RV.lee.y+(q.key==='ASSAULT 2'?6:0)});
     tasks[q.key]=cached&&cached.type==='MOVE'&&cached.stage==='LEE'?cached:(M.tasks[q.key]=S._newTask('MOVE',p,{pace:'run',bound:'auto',stage:'LEE',label:'the service road',reason:'Out of the field to the service road'}));
    }else if(stage==='FUP'){
     const p=this.standable({x:RV.fup.x+(q.key==='ASSAULT 2'?14:0),y:RV.fup.y});
     tasks[q.key]=cached&&cached.type==='MOVE'&&cached.stage==='FUP'?cached:(M.tasks[q.key]=S._newTask('MOVE',p,{pace:'sprint',bound:'auto',stage:'FUP',label:'the east doors',reason:'Up to the east doors of the mall'}));
    }else{
     const same=cached&&cached.type==='CLEAR'&&cached.goal&&Math.hypot(cached.goal.x-goal.x,cached.goal.y-goal.y)<6;
     tasks[q.key]=same?cached:(M.tasks[q.key]=S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,goal,reason:'For the post and the case'}));
    }
   }else if(job==='support'){
    tasks[q.key]=cached||(M.tasks[q.key]=S._newTask('DEFEND',this.standable(RV.support),{face:RV.support.face,reason:'The car park\'s edge: the mall\'s north face under our guns'}));
   }else{
    tasks[q.key]=cached||(M.tasks[q.key]=S._newTask('DEFEND',this.standable(RV.block),{face:RV.block.face,reason:'The junction: the road the quick reaction force comes by'}));
   }
  }
  why.push(M.extractAt!=null?'To the aircraft':'The post in the mall');
 }};
 /* the other side: each post holds its ground, the garrison the mall, the quick reaction force goes for the post */
 return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
  const PL=S.riverPlace,R=b.roomOf;
  for(const q of free){
   const cached=M.tasks[q.key];
   if(q.key==='THE POST')continue;
   if(/^POST /.test(q.key)){
    const p=PL.posts.find((p     )=>'POST '+p.key.toUpperCase()===q.key);
    tasks[q.key]=cached||(M.tasks[q.key]=S._newTask('DEFEND',this.standable(p),{face:{x:p.x+400,y:p.y-150},reason:'The post at the '+p.key}));
   }else if(/^GARRISON/.test(q.key)){
    tasks[q.key]=cached||(M.tasks[q.key]=S._newTask('DEFEND',{x:b.x,y:b.y},{face:{x:b.front.x,y:b.front.y-60},reason:'Hold the mall'}));
   }else if(/^QRF/.test(q.key)){
    const C=M.case,goal={x:R.cctv.cx,y:R.cctv.cy};
    tasks[q.key]=cached||(M.tasks[q.key]=C&&(C.state==='AWAY'||C.state==='DEF')?S._newTask('DEFEND',this.standable({x:b.x-b.w/2-20,y:b.y+b.d/2+30}),{face:{x:b.x,y:b.y},reason:'Cover the case away'}):
     S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,goal,reason:'To the post'}));
   }else tasks[q.key]=cached||(M.tasks[q.key]=S._newTask('DEFEND',q.at,{reason:'Holding'}));
  }
  why.push('Hold the airfield and the mall');
 }};
});

/* ---- fire: what a burst sets alight ------------------------------------------------------------------------------- */

/* A rocket, a 30 mm round or a grenade bursting by a parked aircraft, a bowser or a tank of the fuel farm: kerosene, which
   a burst that size sets going nearly every time it gets into it (a burst's fragments through a wing tank are what the
   blast lab calls a fuel strike). It burns until the fuel is gone. */
P.riverIgnite=function(x     ,y     ,o     ){
 const M=this.river;if(!this.startFire)return null;
 const f=this.startFire(x,y,null,o.why||'a burst in the fuel');
 if(!f)return null;
 const kg=o.aircraft?o.aircraft.fuel:o.kg||8000;
 f.fuel=clamp(kg/4,600,2400);f.intensity=.45;f.r=o.aircraft?6:o.r||4;f.smokeKind='fuelFire';
 if(o.aircraft)o.aircraft.burning=true;
 if(M){M.burning.push({x,y,what:o.aircraft?o.aircraft.label:o.what||'fuel',at:this.time,why:o.why});
  if(this.time>1)this.riverEvent('fire',(o.aircraft?'A '+o.aircraft.label:o.what||'Fuel')+' is burning'+(o.why?' ('+o.why+')':'')+'.');}
 return f;
};
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(on(this)&&p&&p.x!=null&&(p.blastScale||1)>=.25){
  const Pl=this.riverPlace,reach=1.5+2.5*(p.blastScale||1);
  for(const a of Pl.aircraft){
   if(a.burning)continue;
   if(Math.abs(p.x-a.x)<a.span/2+reach&&Math.abs(p.y-(a.y-a.len*.08))<2.5+reach&&(p.z==null||p.z<a.wingZ+3)){this.riverIgnite(p.x,p.y,{aircraft:a,why:'a burst in its wing tanks'});}
  }
  for(const o of this.objects){
   if(!o.fuelKg||o.burning||o.hp<=0)continue;
   if(Math.abs(p.x-o.x)<o.w/2+reach&&Math.abs(p.y-o.y)<o.d/2+reach){o.burning=true;this.riverIgnite(o.x,o.y,{kg:o.fuelKg,what:o.fixture==='fuel tank'?'A fuel tank':'A bowser',r:o.fixture==='fuel tank'?8:4,why:'hit'});}
  }
 }
 return r;
};

/* ---- the end ------------------------------------------------------------------------------------------------------- */

for(const k of ['checkBreakOff','checkCulmination']){const b0=P[k];if(b0)P[k]=function(...a       ){if(on(this))return;return b0.apply(this,a);};}
{const b0=P.aftermathApplies;if(b0)P.aftermathApplies=function(){return on(this)?false:b0.call(this);};}
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!on(this))return baseResolve.call(this,dt);
 if(this.result)return;
 const M=this.river,C=M.case;
 const raid=M.raid.map((i     )=>this.units[i]).filter(Boolean);
 const onGround=raid.filter((u     )=>u.alive&&!u.incapacitated&&!u.pw&&!u.aboardHost);
 const transports=M.helis.map((id     )=>this.rotorById(id)).filter(Boolean);
 const flying=transports.filter((h     )=>h.state!=='GONE'&&h.state!=='DOWN');
 const out=transports.filter((h     )=>h.state==='GONE');
 let res=null,why=null;
 if(M.landedAt!=null&&!flying.length){
  /* every transport is out or down: the raid is over, whoever is still on the ground */
  if(C.state==='OUT'){res='VICTORY';why='The case is over the river';}
  else if(C.state==='ASH'){res='DEFEAT';why='The codes were burned before the raid could take them';}
  else if(C.state==='AWAY'){res='DEFEAT';why='The case got away out of the back of the mall';}
  else{res='DEFEAT';why='The aircraft are gone without the case';}
 }else if(!onGround.length&&!raid.some((u     )=>u.aboardHost)&&M.landedAt!=null){res='DEFEAT';why='The raid has nobody left standing';}
 else if(this.time>=this.operationLimit){res='DEFEAT';why='Forty minutes, and the raid is still on the ground';}
 if(!res)return;
 this.result=res;this.endReason=why;
 M.tally=this.riverTally(why);
 RV.stats.cases[C.state]=(RV.stats.cases[C.state]||0)+1;
 this.log('OVER THE RIVER',why+'. '+M.tally.line);
};
P.riverTally=function(why     ){
 const M=this.river,u=(i     )=>this.units[i];
 const raid=M.raid.map(u).filter(Boolean),def=M.defence.concat(this.units.filter((v     )=>v.team===1&&/^QRF/.test(v.squad)).map((v     )=>v.id)).map(u).filter(Boolean);
 const helis=M.helis.map((id     )=>this.rotorById(id)).filter(Boolean),esc=M.escorts.map((id     )=>this.rotorById(id)).filter(Boolean);
 const outMen=helis.filter((h     )=>h.state==='GONE').reduce((n     ,h     )=>n+h.men.length,0);
 const T     ={why,time:Math.round(this.time),case:M.case.state,officer:M.officer.choice,officerWhy:M.officer.why,officerAt:M.officer.at!=null?Math.round(M.officer.at):null,
  landed:M.landedAt!=null?Math.round(M.landedAt):null,alarm:M.alarm.at!=null?Math.round(M.alarm.at):null,
  qrf:{called:M.qrf.called!=null?Math.round(M.qrf.called):null,rolling:M.qrf.rolling!=null?Math.round(M.qrf.rolling):null,arrived:M.qrf.arrived!=null?Math.round(M.qrf.arrived):null},
  extract:M.extractAt!=null?Math.round(M.extractAt):null,extractWhy:M.extractWhy,
  helis:{n:helis.length,out:helis.filter((h     )=>h.state==='GONE').length,down:helis.filter((h     )=>h.state==='DOWN').length,hits:helis.reduce((n     ,h     )=>n+h.hitsTaken,0)},
  escorts:{n:esc.length,down:esc.filter((h     )=>h.state==='DOWN').length,hits:esc.reduce((n     ,h     )=>n+h.hitsTaken,0)},
  raid:{n:raid.length,out:outMen,dead:raid.filter((v     )=>v.dead).length,hurt:raid.filter((v     )=>!v.dead&&(v.wounds||[]).length).length,
   left:raid.filter((v     )=>!v.dead&&!v.aboardHost).length,taken:raid.filter((v     )=>v.pw).length},
  defence:{n:def.length,dead:def.filter((v     )=>v.dead).length,hurt:def.filter((v     )=>!v.dead&&(v.wounds||[]).length).length,taken:def.filter((v     )=>v.pw).length},
  fires:M.burning.length};
 T.line='case '+T.case.toLowerCase()+'; '+T.helis.out+' of '+T.helis.n+' transports out'+(T.helis.down?', '+T.helis.down+' down':'')+'; raid '+T.raid.out+' out, '+T.raid.dead+' dead, '+T.raid.left+' left behind; defence '+T.defence.dead+' dead'+
  (T.qrf.arrived!=null?'; quick reaction force at '+T.qrf.arrived+' s':'');
 return T;
};
})();
