/* GENERATED from src/war-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the air arm.

   Each side has an airfield behind its headquarters — a runway, its taxiways, the shelters, a tower, the
   fuel and the bombs — and Blue may have a carrier group out at sea beyond the western edge of the map.
   On them, aircraft with names and pilots:

     FIGHTER-BOMBERS   fast, all-weather, day and night: close support, strikes, air patrols, a look.
     ATTACK JETS       slow, armoured, a big gun: close support in daylight.
     ATTACK HELICOPTERS  close support from close behind the line, by day and night.
     TRANSPORT HELICOPTERS  put teams in and get them out; bring out a pilot who has been shot down.
     RECONNAISSANCE    a long look over the other side's ground.

   An aircraft is never a button. Every sortie is flown: twenty minutes of preparation and checks on
   the ground, a taxi, the take-off, the transit at the aircraft's own speed, time over the target for as
   long as its fuel lasts, the flight home, the landing, and three quarters of an hour to turn it round —
   fuel and bombs out of the airfield's own store, which the lorries have to keep full. It does not fly in
   a storm or in fog; an attack jet does not fly at night. Over the target it is shot at: by the
   anti-aircraft guns the other side has dug in, by any unit near enough with a missile on its shoulder
   — helicopters by the rifles too. Shot down, the pilot may get out; on the other side's ground he
   has to be fetched (war-special.js), or he is taken.

   What it does when it gets there:

     CLOSE SUPPORT   over a fight its side is in, it adds its weight to that fight every minute it is
                     there — and kills vehicles a rifle cannot — until its bombs and its fuel are gone.
     A STRIKE        one pass at a bridge, a dump, a works, an airfield, or the lorries on a road.
     AN AIR PATROL   over its own ground, it meets the other side's aircraft when they come.
     A LOOK          everything within two kilometres of its track goes on its side's picture, fresh.

   Every aircraft can be watched — the preparation, the engines, the take-off, the landing — in the air
   viewer (air-view.js); this file is what happens, the viewer is what it looks like. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp,h2=W.hash2;

const TYPES     ={
 fighter:{label:'Fighter-bomber',calls:[['Viper','Lancer','Saber'],['Talon','Kestrel','Spear']],model:[ 'viper','flanker'],speed:13000,climb:6,endurance:140,
  roles:['cas','strike','cap','recon'],night:true,passes:4,fire:2.6,antiArmour:.7,air:1,turn:45,crew:1,fuel:3,mun:2},
 navy:{label:'Carrier fighter',calls:[['Raptor','Hornet','Ranger'],['Raptor','Hornet','Ranger']],model:['hornet','hornet'],speed:12500,climb:6,endurance:120,
  roles:['cas','strike','cap','recon'],night:true,passes:4,fire:2.6,antiArmour:.7,air:1,turn:40,crew:1,carrier:true,fuel:3,mun:2},
 attack:{label:'Attack jet',calls:[['Hog','Tusk'],['Rook','Frog']],model:['hog','rook'],speed:7000,climb:3,endurance:220,
  roles:['cas','strike'],night:false,passes:7,fire:3.4,antiArmour:1,air:.15,turn:45,crew:1,armoured:true,fuel:3,mun:3},
 helo:{label:'Attack helicopter',calls:[['Reaper','Viking'],['Hind','Mamba']],model:['apache','hind'],speed:4200,climb:1,endurance:140,
  roles:['cas'],night:true,passes:5,fire:2.2,antiArmour:1,air:.05,turn:25,crew:2,rotor:true,fuel:2,mun:2},
 lift:{label:'Transport helicopter',calls:[['Dustoff','Hawk'],['Hip','Halo']],model:['hawk','hip'],speed:4000,climb:1,endurance:170,
  roles:['lift','csar','medevac'],night:true,passes:0,fire:.2,antiArmour:0,air:0,turn:20,crew:3,rotor:true,fuel:2,mun:0},
 recon:{label:'Reconnaissance aircraft',calls:[['Shadow','Overlook'],['Owl','Watcher']],model:['shadow','owl'],speed:6500,climb:4,endurance:320,
  roles:['recon'],night:true,passes:0,fire:0,antiArmour:0,air:0,turn:30,crew:2,fuel:2,mun:0}
};
W.AIR_TYPES=TYPES;
const AIR     ={
 /* Minutes on the ground for each part of a sortie. */
 preflight:18,taxi:8,takeoff:2,landing:6,turnaround:45,
 fleet:{light:{fighter:2,attack:1,helo:1,lift:1,recon:1},standard:{fighter:4,attack:2,helo:2,lift:1,recon:1},heavy:{fighter:6,attack:3,helo:3,lift:2,recon:1}},
 carrierFleet:{light:2,standard:4,heavy:6},
 /* How far out Blue's carrier group is: beyond the western edge, metres. */
 carrierOffset:38000,
 stationRange:3500,             // a support aircraft over a fight is within this of it
 aaGun:.09,manpads:.025,smallArms:.03,
 eject:.72,
 weatherGround:['STORM','FOG']
};
W.AIR=AIR;
W.AIR_ITEMS={airmun:{label:'Aircraft munitions',group:'supply',short:'AIR',perCrate:1,unit:'loads',note:'Bombs, rockets and cannon belts: about one aircraft\'s load a crate.'}};
Object.assign(W.ITEMS,W.AIR_ITEMS);
if(!W.ITEM_KEYS.includes('airmun'))W.ITEM_KEYS.push('airmun');
/* The arms works make aircraft munitions too, for the side that has aircraft. */
{const K=W.FACILITIES.arms;if(K&&!K.recipes.some((r     )=>r.key==='airmun'))K.recipes.splice(K.recipes.length-1,0,{key:'airmun',in:{steel:3,explosive:3},out:{airmun:2},mins:110});}
/* The anti-aircraft gun: a work the engineers dig and the guns are brought to. */
W.STRUCTS.aa={label:'Anti-aircraft guns',labour:8,cost:{steel:4,concrete:2},upkeep:.3,decay:.03,hp:220,cover:.5,
 note:'Guns pointing up. Aircraft over them are hit; helicopters near them are hit often.'};

/* ---- setting it up ---------------------------------------------------------------------------------- */

W.setupAir=function(war     ,opts     ){
 opts=opts||{};
 const mode=opts.air||'airfields';
 if(mode==='none'){war.air={mode,bases:[],aircraft:[],downed:[],losses:[0,0],kills:[0,0],sorties:[0,0],strikesOn:[0,0],log:[]};return;}
 const map=W.mapOf(war);
 war.air={mode,bases:[],aircraft:[],downed:[],losses:[0,0],kills:[0,0],sorties:[0,0],strikesOn:[0,0],log:[]};
 for(const team of [0,1]){
  const H=war.hq&&war.hq[team];
  const city=map.towns.find((t     )=>t.capital===team);
  const dir=team?1:-1;
  /* The airfield: behind the headquarters, a runway into the wind of the country — along the front. */
  let at=null;
  for(let k=0;k<40&&!at;k++){
   const p={x:(H?H.x:city.x)+dir*(700+k*40),y:(H?H.y:city.y)+((k%7)-3)*300+1200};
   if(p.x<300||p.x>map.w-300||p.y<1200||p.y>map.h-1200)continue;
   const c=map.coverAt(p.x,p.y);if(c===W.COVER.WATER||c===W.COVER.MARSH)continue;
   at=p;
  }
  at=at||{x:(H?H.x:city.x)+dir*700,y:(H?H.y:city.y)+1200};
  const base={id:W.id(war,'A'),team,kind:'airfield',name:city.name+' airfield',x:Math.round(at.x),y:Math.round(at.y),angle:Math.PI/2,len:1800,
   hp:100,cratered:0,stock:{fuel:40,airmun:16},capacity:200,owner:team,region:map.regionAt(at.x,at.y)};
  war.air.bases.push(base);
  if(team===0&&mode==='carrier'){
   war.air.bases.push({id:W.id(war,'A'),team,kind:'carrier',name:'the carrier group',x:-AIR.carrierOffset,y:Math.round(map.h*.5),angle:0,len:330,hp:100,cratered:0,
    stock:{fuel:120,airmun:40},capacity:400,owner:team,offshore:true});
  }
  const fleet=AIR.fleet[war.scale]||AIR.fleet.standard;
  const r=W.rng(war.seed^(0xa1+team*977));
  const add=(type     ,baseId     ,n     )=>{const T=TYPES[type];for(let i=0;i<n;i++){
   const calls=T.calls[team];const call=calls[i%calls.length]+' '+(1+Math.floor(i/2))+'-'+(1+i%2);
   const pilot=W.newPerson(war,team,'PILOT',r,true);pilot.state='FIT';pilot.unit=null;pilot.aircrew=true;
   war.air.aircraft.push({id:W.id(war,'J'),team,type,name:call,base:baseId,state:'ready',since:war.time,until:war.time,hp:100,
    fuel:T.endurance,mun:T.mun,x:0,y:0,heading:0,pilot:pilot.id,mission:null,sorties:0,kills:0,log:[]});}};
  const field=base.id,carrier=war.air.bases.find((b     )=>b.team===team&&b.kind==='carrier');
  for(const type of ['fighter','attack','helo','lift','recon']){
   if(type==='fighter'&&carrier){add('navy',carrier.id,AIR.carrierFleet[war.scale]||4);add('fighter',field,Math.max(0,(fleet.fighter||0)-2));continue;}
   add(type,field,fleet[type]||0);
  }
 }
 for(const a of war.air.aircraft){const b=W.airBase(war,a.base);a.x=b.x;a.y=b.y;}
};
W.airBase=function(war     ,id     ){return war.air&&war.air.bases.find((b     )=>b.id===id)||null;};
W.MIGRATIONS.push((war     )=>{if(!war.air)W.setupAir(war,{air:'airfields'});});
const baseNewWar=W.newWar;
W.newWar=function(opts     ){const war=baseNewWar(opts);W.setupAir(war,opts);return war;};

/* ---- flying ------------------------------------------------------------------------------------------ */

W.canFly=function(war     ,a     ){
 const T=TYPES[a.type];
 if(AIR.weatherGround.includes(war.weather.kind))return'the weather';
 if(W.isNight(war)&&!T.night)return'the dark';
 const b=W.airBase(war,a.base);
 if(!b||b.hp<=0)return'the base';
 if(b.kind==='airfield'&&b.cratered>.6&&!T.rotor)return'the runway is cratered';
 if(b.kind==='airfield'&&war.regions[b.region]&&war.regions[b.region].owner!==a.team&&war.regions[b.region].owner>=0)return'the airfield is lost';
 return null;
};
/* Send an aircraft on a mission. `m` {kind, target:{x,y}, e (engagement id), ref, why}. */
W.task=function(war     ,a     ,m     ,by     ){
 if(!a||!['ready','transit','station','rtb'].includes(a.state)||!m?.target||!Number.isFinite(m.target.x)||!Number.isFinite(m.target.y))return false;
 const T=TYPES[a.type];
 if(!T.roles.includes(m.kind))return false;
 if(['cas','strike'].includes(m.kind)&&a.state!=='ready'&&a.mun<=0)return false;
 const why=W.canFly(war,a);
 if(why&&a.state==='ready')return false;
 m.since=war.time;m.by=by||'staff';
 a.mission={...m};a.done=false;
 if(a.state==='ready'){
  const b=W.airBase(war,a.base);
  if(W.stock(b,'fuel')<T.fuel||T.mun&&W.stock(b,'airmun')<T.mun){a.mission=null;return false;}
  W.take(b,'fuel',T.fuel);if(T.mun)W.take(b,'airmun',T.mun);
  a.fuel=T.endurance;a.mun=T.mun?T.passes:0;
  a.state='preflight';a.since=war.time;a.until=war.time+AIR.preflight*(W.tech(war,a.team,'aircraft')?.75:1);
  war.air.sorties[a.team]++;a.sorties++;
  W.airLog(war,a,'Tasked: '+describe(war,m)+'. Preparing to fly.');
 }else if(['transit','station','rtb'].includes(a.state)){
  /* Already flying: re-tasked in the air. */
  a.state='transit';a.since=war.time;
  W.airLog(war,a,'Re-tasked in the air: '+describe(war,m)+'.');
  a.retasked=war.time;
 }
 return true;
};
function describe(war     ,m     ){
 if(m.kind==='cas')return'close support over the fight at '+(m.place||W.placeName(war,m.target));
 if(m.kind==='strike')return'a strike on the '+(m.what||'target')+' at '+W.placeName(war,m.target);
 if(m.kind==='cap')return'an air patrol over '+W.placeName(war,m.target);
 if(m.kind==='recon')return'a look at '+W.placeName(war,m.target);
 if(m.kind==='lift')return'carrying a team to '+W.placeName(war,m.target);
 if(m.kind==='csar')return'fetching a downed pilot near '+W.placeName(war,m.target);
 return m.kind;
}
W.describeMission=describe;
W.airLog=function(war     ,a     ,text     ){a.log.unshift({t:war.time,text});if(a.log.length>16)a.log.length=16;a.intent=text;};
/* Actual sortie events, retained for the receiver and viewer. No viewer creates a combat clearance. */
W.airTransmit=function(war     ,a     ,line     ,priority     ){
 const A=war.air;A.radioSerial=(A.radioSerial||0)+1;A.radio??=[];
 const b=W.airBase(war,a.base),d=b?W.distance(a,b):0;
 const record={id:A.radioSerial,time:war.time,aircraft:a.id,team:a.team,fromCall:a.name,voiceId:a.pilot,
  net:'AIR:'+a.team,channel:'aviation',priority:priority||'priority',quality:clamp(.96-d/180000-(100-a.hp)/300,.3,.96),
  text:a.name+', '+line+' Over.'};
 A.radio.push(record);if(A.radio.length>180)A.radio.shift();return record;
};
W.recallAircraft=function(war     ,a     ){
 if(!a||!['preflight','taxi','transit','station'].includes(a.state))return false;
 if(['preflight','taxi'].includes(a.state)){a.state='turnaround';a.until=war.time+8;a.mission=null;W.airTransmit(war,a,'Mission cancelled. Shutting down.');}
 else{a.state='rtb';W.airTransmit(war,a,'Returning to base.');}
 a.since=war.time;a.done=false;return true;
};
/* Where an aircraft is, and its height, for the map and the viewer. */
function moveToward(a     ,p     ,metres     ){const d=Math.hypot(p.x-a.x,p.y-a.y);if(d<=metres){a.x=p.x;a.y=p.y;return true;}a.heading=CinderDMath.atan2(p.y-a.y,p.x-a.x);a.x+=(p.x-a.x)/d*metres;a.y+=(p.y-a.y)/d*metres;return false;}
/* One minute of the air war. */
W.airMinute=function(war     ){
 const A=war.air;if(!A||!A.aircraft.length)return;
 for(const a of A.aircraft){
  const T=TYPES[a.type];let b=W.airBase(war,a.base);const previous=a.state;
  const airborne=['transit','station','rtb','landing'].includes(a.state);
  if(airborne&&a.fuel<=0){W.shootDown(war,a,W.rng(war.seed^war.time),'fuel exhaustion');continue;}
  if(airborne&&(!b||b.hp<=0||b.kind==='airfield'&&(b.cratered>.6&&!T.rotor||war.regions[b.region]?.owner!==a.team))){
   const alternate=A.bases.filter((x     )=>x.team===a.team&&x.hp>0&&(x.offshore?!!T.carrier||!!T.rotor:war.regions[x.region]?.owner===a.team&&(T.rotor||x.cratered<=.6)))
    .sort((x     ,y     )=>W.distance(a,x)-W.distance(a,y))[0];
   if(alternate){b=alternate;a.base=b.id;a.state='rtb';W.airTransmit(war,a,'Request recovery. Returning to base.');}
   else{a.state='rtb';a.fuel--;continue;}
  }
  switch(a.state){
   case'ready':break;
   case'preflight':if(war.time>=a.until){if(W.canFly(war,a)){a.state='ready';W.airLog(war,a,'Scrubbed on the ground: '+W.canFly(war,a)+'.');a.mission=null;break;}a.state='taxi';a.since=war.time;a.until=war.time+(b.kind==='carrier'?4:AIR.taxi);}break;
   case'taxi':if(W.canFly(war,a)){W.recallAircraft(war,a);break;}if(war.time>=a.until){a.state='takeoff';a.since=war.time;a.until=war.time+AIR.takeoff;W.airLog(war,a,b.kind==='carrier'?'Off the catapult.':'Rolling.');}break;
   case'takeoff':if(war.time>=a.until){a.state='transit';a.since=war.time;W.news(war,a.team,'air',a.name+' ('+T.label.toLowerCase()+') is airborne from '+b.name+': '+describe(war,a.mission)+'.',b);}break;
   case'transit':{
    a.fuel-=1;
    const m=a.mission;if(!m){a.state='rtb';break;}
    const tgt=W.missionPoint(war,m,a);if(!tgt){a.state='rtb';W.airLog(war,a,'Nothing left to do there; coming home.');break;}
    if(moveToward(a,tgt,T.speed)){a.state='station';a.since=war.time;a.passes=0;W.airLog(war,a,'On station: '+describe(war,m)+'.');}
    if(a.fuel<=W.fuelHome(war,a))a.state='rtb';
    break;}
   case'station':{
    a.fuel-=1;W.onStation(war,a);
    if(a.state!=='station')break;
    if(a.fuel<=W.fuelHome(war,a)||a.done){a.state='rtb';a.since=war.time;W.airLog(war,a,(a.done?'Task done':'Fuel')+'; coming home.');a.done=false;}
    break;}
   case'rtb':{
    a.fuel-=1;
    if(moveToward(a,b,T.speed)){a.state='landing';a.since=war.time;a.until=war.time+AIR.landing;}
    break;}
   case'landing':a.fuel-=1;if(war.time>=a.until){
    for(const id of a.rescued||[]){const d=A.downed.find((x     )=>x.id===id);if(d){d.state='safe';const p=war.people[d.pilot];if(p)p.state='FIT';W.news(war,a.team,'air',d.name+' returned aboard '+a.name+'.',b);}}a.rescued=[];
    a.state='turnaround';a.since=war.time;a.until=war.time+AIR.turnaround*(W.tech(war,a.team,'aircraft')?.67:1)*(b.cratered>.2?1.5:1);a.mission=null;W.airLog(war,a,'Down at '+b.name+'; turning round.');}break;
   case'turnaround':if(war.time>=a.until){a.state=a.hp<60?'repair':'ready';a.since=war.time;if(a.state==='repair')a.until=war.time+(100-a.hp)*12;}break;
   case'repair':if(war.time>=a.until){a.hp=100;a.state='ready';a.since=war.time;}break;
   case'down':break;
  }
  /* Weather closing in: everybody in the air comes home. */
  if(['transit','station'].includes(a.state)&&AIR.weatherGround.includes(war.weather.kind)&&!TYPES[a.type].rotor){a.state='rtb';W.airLog(war,a,'Recalled: the weather is closing in.');}
  if(a.state!==previous){const line=({taxi:'Checks complete. Taxiing.',takeoff:'Cleared for departure.',transit:'Airborne.',station:'Checking in. On station.',rtb:a.fuel<=W.fuelHome(war,a)?'Bingo fuel. Returning to base.':'Returning to base.',landing:'On final. Gear down.',turnaround:'Landed. Shutting down.'}       )[a.state];if(line)W.airTransmit(war,a,line);}
 }
 W.airIntercepts(war);
 W.downedPilots(war);
};
W.fuelHome=function(war     ,a     ){const b=W.airBase(war,a.base),T=TYPES[a.type];return b?Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/T.speed)+AIR.landing+10:Infinity;};
W.missionPoint=function(war     ,m     ,a     ){
 if(m.kind==='cas'){
  /* Support for an attack not yet in: over the ground it will go in on, until the fight starts there. */
  if(!m.e&&m.op){
   const op=war.ops&&a&&war.ops[a.team];
   if(!op||op.id!==m.op)return null;
   const e=war.engagements.find((x     )=>!x.done&&Math.hypot(x.x-m.target.x,x.y-m.target.y)<3000&&a&&x.sides[a.team].units.length);
   if(e){m.e=e.id;m.place=e.place;return{x:e.x,y:e.y};}
   return m.target;
  }
  const e=war.engagements.find((x     )=>x.id===m.e);if(!e||e.done)return null;return{x:e.x,y:e.y};
 }
 if(m.kind==='strike'&&m.ref&&m.what==='bridge'){const b=war.bridges[m.ref];if(!b||b.hp<=0)return null;}
 return m.target;
};
/* Over the target. */
W.onStation=function(war     ,a     ){
 const T=TYPES[a.type],m=a.mission;if(!m)return;
 const r=W.rng(war.seed^(a.id.length*131+war.time));
 /* Shot at, every minute over the other side: their guns, their missiles, their rifles at a helicopter. */
 if(m.kind!=='cap'&&W.ownerAt(war,a)!==a.team){const hit=W.airDefence(war,a,a,r);if(hit||a.state!=='station')return;}
 if(m.kind==='cas'){
  if(!m.e&&m.op){W.missionPoint(war,m,a);if(!m.e){const op=war.ops&&war.ops[a.team];if(!op||op.id!==m.op)a.done=true;return;}}
  const e=war.engagements.find((x     )=>x.id===m.e);if(!e||e.done){a.done=true;return;}
  if(a.passes>=T.passes||a.mun<=0){a.done=true;return;}
  /* A pass every few minutes. */
  if((war.time-a.since)%3!==0)return;
  a.passes++;a.mun--;W.airTransmit(war,a,'In hot. Weapons away.');
  e.air=e.air||[0,0];e.air[a.team]+=T.fire;
  e.log.push({t:war.time,text:a.name+' makes a pass over '+e.place+'.'});
  /* Armour: what a rifle cannot stop. */
  const foes=e.sides[1-a.team].units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone&&W.KINDS[u.kind].vehicle);
  if(foes.length&&r()<T.antiArmour*.45){const v=foes[Math.floor(r()*foes.length)];v.vehicle.hp-=W.VEHICLE[W.KINDS[v.kind].vehicle].hp*(.6+r()*.6);
   if(v.vehicle.hp<=0){W.vehicleLost(war,e,v,r);a.kills++;W.news(war,null,'air',a.name+' destroyed '+v.name+' at '+e.place+'.',e);}}
  W.strikeCasualties(war,e,a,r);
 }else if(m.kind==='strike'){
  if(a.mun<=0){a.done=true;return;}
  a.mun--;a.passes++;W.airTransmit(war,a,'Weapons away. Off target.');
  W.strikeTarget(war,a,m,r);a.done=true;a.lastStrike={ref:m.ref,t:war.time};
 }else if(m.kind==='recon'){
  W.airLook(war,a,m);if(war.time-a.since>20)a.done=true;
 }else if(m.kind==='cap'){
  if(war.time-a.since>60)a.done=true;
 }else if(m.kind==='lift'||m.kind==='csar'){
  if(W.airLift)W.airLift(war,a,m,r);else a.done=true;
 }
};
W.airLift=function(war     ,a     ,m     ){
 // Rescue has a pickup dwell, an onboard phase, then recovery at the home base.
 if(m.kind!=='csar'){a.done=true;return;}
 const d=war.air.downed.find((x     )=>x.id===m.ref&&x.team===a.team&&x.state==='evading');
 if(!d){a.done=true;return;}
 if(war.time-a.since<3)return;
 d.state='aboard';d.carrier=a.id;a.rescued??=[];a.rescued.push(d.id);a.done=true;
 W.airTransmit(war,a,'Pilot aboard. Lifting. Returning to base.');
};
/* Bombs and rockets on a fight: men killed and wounded in the units under them. */
W.strikeCasualties=function(war     ,e     ,a     ,r     ){
 const pool=e.sides[1-a.team].units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone&&W.fit(war,u)>0);
 const n=1+Math.floor(r()*2.4);
 for(let k=0;k<n&&pool.length;k++){const u=pool[Math.floor(r()*pool.length)];W.casualty(war,e,u,r,'bombed from the air');}
 for(const u of pool)u.morale=clamp(u.morale-.04,.02,1);
};
/* One pass at a thing. */
W.strikeTarget=function(war     ,a     ,m     ,r     ){
 const T=TYPES[a.type],t=m.target,team=1-a.team;
 let text=null;
 war.air.strikesOn[team]++;
 if(m.what==='bridge'){const b=war.bridges[m.ref];if(b&&b.hp>0&&r()<.55){b.hp=0;b.blownBy=a.team;b.blownAt=war.time;war.routeStamp++;text=a.name+' dropped the bridge at '+W.placeName(war,t)+'.';}else text=a.name+' missed the bridge at '+W.placeName(war,t)+'.';}
 else if(m.what==='dump'){const s=war.structures.find((x     )=>x.id===m.ref);if(s){let burned=0;for(const k in s.stock){const n=s.stock[k]*(.3+r()*.4);W.take(s,k,n);burned+=n;}s.hp=Math.max(0,s.hp-150);text=a.name+' bombed the dump at '+W.placeName(war,s)+': '+Math.round(burned)+' crates burned.';}}
 else if(m.what==='works'){const f=war.facilities.find((x     )=>x.id===m.ref);if(f){f.hp=Math.max(0,f.hp-30-r()*25);f.progress=0;text=a.name+' bombed the '+f.label.toLowerCase()+' at '+W.townName(war,f.town)+'.';
  /* Bombs on a works fall on the town round it too. */
  if(war.towns[f.town]&&W.civilianBombing)W.civilianBombing(war,f.town,r);}}
 else if(m.what==='airfield'){const b=W.airBase(war,m.ref);if(b){b.cratered=clamp(b.cratered+.35+r()*.3,0,1);
  /* Aircraft in their shelters mostly survive; one caught in the open does not. */
  for(const x of war.air.aircraft)if(x.base===b.id&&['ready','turnaround','repair','preflight'].includes(x.state)&&r()<(x.state==='preflight'?.3:.08)){x.state='down';x.hp=0;x.since=war.time;war.air.losses[x.team]++;W.airLog(war,x,'Destroyed on the ground.');}
  text=a.name+' cratered the runway at '+b.name+'.';}}
 else if(m.what==='road'){
  const v=war.units.filter((u     )=>u.team===team&&!u.gone&&u.kind==='lorry'&&W.distance(u,t)<2500).sort((p     ,q     )=>W.distance(p,t)-W.distance(q,t))[0];
  if(v&&r()<.7){v.vehicle.hp=0;v.gone=true;war.stats.convoysLost[team]++;W.learnDanger&&W.learnDanger(war,team,v,.8);text=a.name+' caught '+v.name+' on the road near '+W.placeName(war,v)+'.';}
  else text=a.name+' found nothing on the road near '+W.placeName(war,t)+'.';}
 else if(m.what==='structure'){const s=war.structures.find((x     )=>x.id===m.ref);if(s){s.hp=Math.max(0,s.hp-s.maxHp*(.4+r()*.5));if(s.hp<=0)s.remove=true;W.sweep(war);text=a.name+' hit the '+W.STRUCTS[s.type].label.toLowerCase()+' at '+W.placeName(war,s)+'.';}}
 if(text){W.news(war,null,'air',text,t);W.airLog(war,a,text);}
};
/* Anti-aircraft fire on an aircraft at a place: guns dug in, missiles in the units, rifles at helicopters.
   Returns true if it is shot down. */
W.airDefence=function(war     ,a     ,p     ,r     ){
 const T=TYPES[a.type],foe=1-a.team;
 let ph=0;
 const radar=W.tech(war,foe,'aa')?1.5:1;
 for(const s of war.structures)if(s.team===foe&&s.type==='aa'&&s.built>=1&&W.distance(s,p)<3200)ph+=AIR.aaGun*W.worth(s)*radar;
 for(const u of war.units){if(u.team!==foe||u.gone||!W.combatant(u)||W.distance(u,p)>2000)continue;ph+=(W.KINDS[u.kind].vehicle?.012:AIR.manpads*.5)+(T.rotor?AIR.smallArms:0);}
 ph*=W.isNight(war)?.6:1;
 ph*=T.armoured?.55:1;
 ph=clamp(ph,0,.35);
 if(r()>=ph)return false;
 /* Hit: damage, or down. */
 a.hp-=40+r()*70;
 if(a.hp>0){W.airLog(war,a,'Hit by ground fire over '+W.placeName(war,p)+'; coming home damaged.');W.airTransmit(war,a,'Taking fire. Returning damaged.','flash');a.state='rtb';a.since=war.time;return false;}
 W.shootDown(war,a,r,'ground fire');
 return true;
};
W.shootDown=function(war     ,a     ,r     ,how     ){
 if(a.state==='down')return;
 const T=TYPES[a.type];
 W.airTransmit(war,a,how==='fuel exhaustion'?'Mayday. Fuel exhausted.':'Mayday. Taking fire.','flash');
 a.state='down';a.hp=0;a.since=war.time;
 war.air.losses[a.team]++;if(how!=='fuel exhaustion')war.air.kills[1-a.team]++;
 for(const id of a.rescued||[]){const d=war.air.downed.find((x     )=>x.id===id);if(d){d.state='evading';d.carrier=null;d.x=a.x;d.y=a.y;d.since=war.time;}}a.rescued=[];
 const out=r()<AIR.eject*(T.rotor?.7:1);
 const p=war.people[a.pilot];
 W.news(war,null,'air',W.TEAMS[a.team].name+'\'s '+a.name+' ('+T.label.toLowerCase()+') was shot down by '+how+' near '+W.placeName(war,a)+(out?'. A parachute was seen.':'. Nobody got out.'),a);
 W.airLog(war,a,'Shot down by '+how+'.');
 if(!out){if(p){p.state='DEAD';p.died=war.time;p.cause='shot down';war.stats.killed[a.team]++;}return;}
 const d={id:W.id(war,'D'),team:a.team,pilot:a.pilot,name:p?p.name:'the pilot',aircraft:a.name,x:Math.round(a.x+(r()-.5)*900),y:Math.round(a.y+(r()-.5)*900),since:war.time,state:'evading',hidden:.5+r()*.4};
 war.air.downed.push(d);
};
/* Pilots on the ground: on their own side's ground they are found and brought in; on the other side's
   they are hunted, and taken unless somebody fetches them first. */
W.downedPilots=function(war     ){
 for(const d of war.air.downed){
  if(d.state!=='evading')continue;
  const own=W.ownerAt(war,d)===d.team;
  if(own&&war.time-d.since>120){d.state='safe';const p=war.people[d.pilot];if(p)p.state='FIT';W.news(war,d.team,'air',d.name+' has walked in to friendly lines.',d);continue;}
  if(war.time%30!==0)continue;
  const hunters=war.units.filter((u     )=>u.team!==d.team&&!u.gone&&W.combatant(u)&&W.distance(u,d)<1800).length;
  const chance=clamp(.02+hunters*.035-d.hidden*.02,0,.4)*(W.isNight(war)?.5:1);
  if(h2(d.id.length,war.time,0xd0)<chance){
   d.state='captured';const p=war.people[d.pilot];if(p){p.state='CAPTURED';p.cause='captured after being shot down';}
   W.news(war,null,'air',W.TEAMS[1-d.team].name+' has captured '+d.name+', shot down near '+W.placeName(war,d)+'.',d);
  }
 }
 war.air.downed=war.air.downed.filter((d     )=>d.state==='evading'||war.time-d.since<3*1440);
};
/* What a reconnaissance aircraft sees: everything near its track, fresh, on its side's picture. */
W.airLook=function(war     ,a     ,m     ){
 const P=war.picture[a.team],R=2000*(W.isNight(war)?.6:1)*(/RAIN/.test(war.weather.kind)?.7:1);
 for(const u of war.units){if(u.team===a.team||u.gone||W.distance(u,a)>R)continue;
  P.contacts[u.id]={id:u.id,kind:u.kind,x:Math.round(u.x),y:Math.round(u.y),men:W.fit(war,u),t:war.time,known:war.time+10,by:a.id,moving:!!u.route,strength:+W.strength(war,u).toFixed(2)};}
 for(const s of war.structures){if(s.team===a.team||s.built<.2||W.distance(s,a)>R)continue;P.structures[s.id]={id:s.id,type:s.type,x:s.x,y:s.y,t:war.time,team:s.team,built:s.built};}
 /* It flies on along the line it was given. */
 if(m.to){const d=Math.hypot(m.to.x-a.x,m.to.y-a.y);if(d>200){a.x+=(m.to.x-a.x)/d*Math.min(d,TYPES[a.type].speed*.8);a.y+=(m.to.y-a.y)/d*Math.min(d,TYPES[a.type].speed*.8);}}
};
/* Aircraft of both sides near each other: fighters on patrol go for the other side's aircraft. */
W.airIntercepts=function(war     ){
 const air=war.air.aircraft.filter((a     )=>['transit','station','rtb'].includes(a.state));
 for(const f of air){
  const T=TYPES[f.type];if(!(T.air>.5))continue;
  if(!(f.mission&&f.mission.kind==='cap'||f.state==='transit'&&f.mission&&f.mission.kind!=='recon'))continue;
  const foe=air.find((x     )=>x.team!==f.team&&x.state!=='down'&&Math.hypot(x.x-f.x,x.y-f.y)<(f.mission&&f.mission.kind==='cap'?9000:3000));
  if(!foe)continue;
  const r=W.rng(war.seed^(f.id.length*31+foe.id.length*17+war.time));
  const TF=TYPES[foe.type];
  const pf=.18*T.air/(1+TF.air);
  if(r()<pf){f.kills++;W.shootDown(war,foe,r,f.name);}
  else if(TF.air>.5&&r()<.12*TF.air/(1+T.air)){foe.kills++;W.shootDown(war,f,r,foe.name);}
 }
};
/* Air support over a fight adds to its side's fire (war-combat.js reads e.air). */
const baseFight=W.fightMinute;
W.fightMinute=function(war     ,e     ,grid     ){
 if(e.air&&!e.done&&!(e.tactical&&e.tactical.status==='fighting')){
  /* The weight of a pass is spent over the next minutes: it is folded in as extra fire for one minute. */
  const bonus=e.air.slice();e.air=[0,0];
  e._airBonus=bonus;
 }
 try{return baseFight(war,e,grid);}finally{if(e._airBonus)e._airBonus=null;}
};
/* Bombs that miss a works fall on the streets round it. */
W.civilianBombing=function(war     ,t     ,r     ){
 const T=war.towns[t];if(!T||!T.pop)return;
 T.damage=clamp((T.damage||0)+.03+r()*.04,0,.95);
 const n=Math.max(1,Math.round(T.pop*(.002+r()*.003)));
 T.dead=(T.dead||0)+Math.round(n*.4);T.wounded=(T.wounded||0)+Math.round(n*.6);T.pop=Math.max(0,T.pop-Math.round(n*.4));
 T.morale=clamp((T.morale||.6)-.06,0,1);
 if(W.townNews)W.townNews(war,t,'Bombs fell on the streets round the works: '+n+' people killed or hurt.');
 if(W.flee)W.flee(war,t,.05,'the bombing');
};
const baseStrength=W.strength;

/* ---- the staff's use of it --------------------------------------------------------------------------- */

W.commandAir=function(war     ,team     ){
 const A=war.air;if(!A||!A.aircraft.length)return;
 const mine=A.aircraft.filter((a     )=>a.team===team);
 const ready=(type     )=>mine.filter((a     )=>a.state==='ready'&&!W.canFly(war,a)&&(!type||TYPES[a.type].roles.includes(type)));
 const covering=(e     )=>mine.some((a     )=>a.mission&&a.mission.kind==='cas'&&a.mission.e===e.id&&a.state!=='ready');
 /* Close support: the fights that matter to us — our attacks, our positions under assault. */
 const fights=war.engagements.filter((e     )=>!e.done&&e.sides[team].units.length&&(e.kind==='assault'||e.sides[0].units.length+e.sides[1].units.length>=3))
  .sort((a     ,b     )=>(b.sides[0].units.length+b.sides[1].units.length)-(a.sides[0].units.length+a.sides[1].units.length));
 for(const e of fights){
  if(covering(e))continue;
  const r=ready('cas').sort((a     ,b     )=>(TYPES[b.type].fire-TYPES[a.type].fire)+(Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))/20000)[0];
  if(!r)break;
  W.task(war,r,{kind:'cas',e:e.id,target:{x:e.x,y:e.y},place:e.place},'staff');
 }
 /* An attack about to go in: support on station when it does. */
 const op=war.ops&&war.ops[team];
 if(op&&op.phase==='stage'&&!mine.some((a     )=>a.mission&&a.mission.op===op.id)){
  const r=ready('cas')[0];
  if(r)W.task(war,r,{kind:'cas',op:op.id,target:{x:op.assault.x,y:op.assault.y},place:op.name,e:null,wait:true},'staff');
 }
 /* A look, when the picture of the other side is old. */
 const P=W.known(war,team,8*60);
 if(P.length<4&&!mine.some((a     )=>a.mission&&a.mission.kind==='recon')){
  const r=ready('recon')[0]||(W.day(war)%2===0?ready('recon').concat(ready('cap'))[0]:null);
  const A2=war._assess&&war._assess[team];
  if(r&&A2&&A2.enemyFront.length){const map=W.mapOf(war),g=map.regions[A2.enemyFront[Math.floor(war.time/60)%A2.enemyFront.length]];
   const city=map.towns.find((t     )=>t.capital===1-team);
   W.task(war,r,{kind:'recon',target:{x:g.x,y:g.y},to:{x:(g.x+city.x)/2,y:(g.y+city.y)/2}},'staff');}
 }
 /* Strikes: their bridges, dumps and airfield, when there is an aircraft to spare. */
 const spare=ready('strike').filter((a     )=>a.type!=='helo');
 if(spare.length>1||spare.length&&!fights.length){
  const map=W.mapOf(war),cands=[];
  for(const b of war.bridges){if(b.hp<=0)continue;const mb=map.bridges[b.id];if(war.regions[mb.region].owner!==1-team)continue;cands.push({what:'bridge',ref:b.id,target:{x:mb.x,y:mb.y},v:1.5+(mb.rail?2:0)});}
  for(const id in war.picture[team].structures){const s=war.picture[team].structures[id];if(s.team!==1-team)continue;if(s.type==='dump')cands.push({what:'dump',ref:s.id,target:{x:s.x,y:s.y},v:2.4});if(s.type==='aa')cands.push({what:'structure',ref:s.id,target:{x:s.x,y:s.y},v:1.2});}
  for(const b of A.bases)if(b.team!==team&&!b.offshore)cands.push({what:'airfield',ref:b.id,target:{x:b.x,y:b.y},v:mine.some((a     )=>a.state==='down')||A.aircraft.some((x     )=>x.team!==team&&x.state==='station')?2.6:.8});
  /* A works already wrecked, a dump already burned out, is not worth another sortie. */
  for(const f of war.facilities)if(f.owner===1-team&&!map.towns[f.town].capital&&f.hp>45)cands.push({what:'works',ref:f.id,target:{x:f.x,y:f.y},v:1.6*f.hp/100});
  for(const c of cands)if(c.what==='dump'){const s=war.structures.find((x     )=>x.id===c.ref);if(!s||W.total(s)<20)c.v=0;}
  /* What was hit in the last day is left for a day: the damage has to be seen before it is hit again. */
  const recent=new Set(mine.filter((a     )=>a.lastStrike&&war.time-a.lastStrike.t<1440).map((a     )=>a.lastStrike.ref));
  for(const c of cands)if(recent.has(c.ref))c.v*=.15;
  const aa=(c     )=>{let n=0;for(const s of war.structures)if(s.team===1-team&&s.type==='aa'&&W.distance(s,c.target)<3200)n++;return n;};
  cands.sort((a,b)=>b.v/(1+aa(b))-a.v/(1+aa(a)));
  const c=cands[0];
  if(c&&!mine.some((a     )=>a.mission&&a.mission.ref===c.ref&&a.mission.kind==='strike'))W.task(war,spare[0],{kind:'strike',...c},'staff');
 }
 /* An air patrol by day when theirs have been seen. */
 const theirs=A.aircraft.some((x     )=>x.team!==team&&['transit','station'].includes(x.state));
 if(theirs&&!mine.some((a     )=>a.mission&&a.mission.kind==='cap')){
  const r=ready('cap')[0];const H=war.hq[team];
  if(r&&H)W.task(war,r,{kind:'cap',target:{x:(H.x+W.mapOf(war).w/2)/2,y:H.y}},'staff');
 }
 /* Guns against aircraft: once the other side's aircraft have been at work, round the airfield, the
    headquarters and the dumps that feed the line — as many as the threat. */
 const struck=A.strikesOn[team]+A.aircraft.filter((x     )=>x.team!==team&&x.state==='station').length;
 if(struck>0&&W.placeStructure){
  const have=war.structures.filter((s     )=>s.team===team&&s.type==='aa').length;
  const want=Math.min(6,1+Math.ceil(struck/2));
  if(have<want){
   const H=war.hq&&war.hq[team],field=A.bases.find((b     )=>b.team===team&&!b.offshore);
   const spots=[field,H,...war.structures.filter((s     )=>s.team===team&&s.type==='dump'&&s.built>=1)].filter(Boolean);
   const at=spots[have%spots.length];
   if(at&&!war.structures.some((s     )=>s.team===team&&s.type==='aa'&&W.distance(s,at)<500)){
    const s=W.placeStructure(war,team,'aa',{x:at.x+180,y:at.y-160},{why:'the other side\'s aircraft',urgent:true});
    if(s){s.urgent=true;W.news(war,team,'build','Anti-aircraft guns are to be dug in at '+W.placeName(war,s)+'.',s);}
   }
  }
 }
};
/* Hooks into the clock and the staff. */
const baseTick=W.tick;
W.tick=function(war     ){
 baseTick(war);
 if(war.result||!war.air)return;
 W.airMinute(war);
 if(war.time%60===15)for(const team of [0,1])if(war.player!==team||war.delegate.air!==false)W.commandAir(war,team);
 /* The fleet sends its carrier what it needs; the runway is mended a little every day; and every third
    morning one aircraft lost is replaced from home, with a new pilot, if there is a base to fly it to. */
 if(war.time%1440===6*60){
  for(const b of war.air.bases){if(b.offshore){W.add(b,'fuel',30);W.add(b,'airmun',10);}if(b.cratered>0)b.cratered=Math.max(0,b.cratered-.25);}
  if(W.day(war)%3===0)for(const team of [0,1]){
   const lost=war.air.aircraft.find((a     )=>a.team===team&&a.state==='down'&&!a.replaced);
   const base=lost&&W.airBase(war,lost.base);
   if(!lost||!base||base.hp<=0||W.canFly(war,{...lost,state:'ready'})==='the airfield is lost')continue;
   lost.replaced=true;
   const r=W.rng(war.seed^war.time^team);
   const pilot=W.newPerson(war,team,'PILOT',r,true);pilot.unit=null;pilot.aircrew=true;
   const T=TYPES[lost.type];
   const a={id:W.id(war,'J'),team,type:lost.type,name:lost.name.replace(/(\d+)-(\d+)$/,(m     ,x     ,y     )=>(+x+2)+'-'+y),base:lost.base,state:'ready',since:war.time,until:war.time,hp:100,fuel:T.endurance,mun:T.mun,x:base.x,y:base.y,heading:0,pilot:pilot.id,mission:null,sorties:0,kills:0,log:[]};
   war.air.aircraft.push(a);
   W.news(war,team,'air','A replacement '+T.label.toLowerCase()+' has flown in to '+base.name+': '+a.name+'.',base);
  }
 }
};
/* Airfields want fuel and munitions like any store: the hauling (war-command.js) finds them. */
const baseRequests=W.requests;
W.requests=function(war     ,team     ){
 const out=baseRequests(war,team);
 if(!war.air)return out;
 for(const b of war.air.bases){
  if(b.team!==team||b.offshore||b.hp<=0)continue;
  if(war.regions[b.region]&&war.regions[b.region].owner!==team)continue;
  const want     ={fuel:40,airmun:20};
  for(const k in want){const gap=want[k]-W.stock(b,k);if(gap>2)out.push({to:b,item:k,qty:gap,priority:1.15});}
 }
 return out;
};
/* An airfield is a store the lorries deliver to. */
const baseStoreById=W.storeById;
W.storeById=function(war     ,id     ){return baseStoreById(war,id)||(war.air&&war.air.bases.find((b     )=>b.id===id))||null;};
const baseNeeds=W.needs;
W.needs=function(war     ,team     ){
 const need=baseNeeds(war,team);
 if(war.air&&war.air.aircraft.some((a     )=>a.team===team&&TYPES[a.type].mun)){
  let have=0;for(const s of W.stores(war,team))have+=W.stock(s,'airmun');
  for(const b of war.air.bases)if(b.team===team)have+=W.stock(b,'airmun');
  need.airmun=clamp((30-have)/30,0,1.2);
  need.steel=Math.max(need.steel,need.airmun*.6);need.explosive=Math.max(need.explosive,need.airmun*.6);
 }else need.airmun=0;
 return need;
};
/* Air support over a fight, folded into the fire (war-combat.js's `fire[t]` is local: the bonus is added
   to the side's strength for the minute through the units' fire factor). */
W.strength=function(war     ,u     ){
 const s=baseStrength(war,u);
 if(!u.engaged)return s;
 const e=war.engagements.find((x     )=>x.id===u.engaged);
 if(!e||!e._airBonus||!e._airBonus[u.team])return s;
 const n=e.sides[u.team].units.length||1;
 return s+e._airBonus[u.team]/n;
};
})(typeof globalThis!=='undefined'?globalThis:this);
