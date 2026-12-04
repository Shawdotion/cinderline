/* GENERATED from src/war-combat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — seeing, fighting, breaking things, and holding ground.

   SEEING. A unit sees as far as the light and its eyes let it — nine hundred metres by day, a couple of
   hundred at night, twice that for a patrol, further from an observation post — and what it sees is
   picked out by how it shows: moving or still, dug in or in the open, in the trees or the streets,
   creeping as a raiding party creeps. What one unit sees becomes its side's picture when the report
   gets back: at once within reach of a command post's radio, later by runner. The picture ages, and a
   command that has not looked at a place for a day is deciding about a guess.

   FIGHTING. Two sides in reach of each other with a reason to fight make an engagement, and units
   near it on either side join in. It is fought out a minute at a time: each side's fire is its men,
   their training, their heart and their rounds, plus pillboxes, armour and the mortars that have
   somebody to spot for them; what reaches the other side is cut by what it is behind — foxholes,
   trench, bunker, pillbox, each worth only what is left of it — and by the ground, and made worse for
   men crossing wire and mines in the open. Men are hit by name; some are killed, most are wounded and
   have to be carried. Rounds are spent by the crate. Heart goes with losses and with being outgunned,
   and a side that breaks goes back to its dumps, leaving what it held. Any engagement can instead be
   fought out man by man on the ground where it happened (war-battle.js).

   BREAKING THINGS. Raiding parties go behind the line in the dark, with explosive from their own
   depot, to drop bridges, burn dumps and lie up by the roads the other side's lorries use. A guarded
   bridge is a fight; an unguarded one is a bang and a long way round for everybody for a week.

   HOLDING GROUND. A region is held by being in it — men posted there and works built there — and
   changes hands when one side is there and the other is not. A region is in supply if held ground runs
   back from it to the side's railhead; the line is where the held ground meets. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp,h2=W.hash2;

/* (Night eyes 7.147.1) `night` is how far a unit sees in full dark, in metres. Until now the table named it twice,
   night:220 here and night:.65 after town:.65, and an object keeps the later of two, so a unit saw 0.65 m in the dark
   and nobody on the war map saw anybody from ten at night to four. The .65 looked like a darkness factor for
   conspicuity beside forest and town, but nothing ever read it as one; it is gone, and the night range is 220 m. */
const SEE={day:900,night:220,engageDay:520,engageNight:160,report:25,stale:12*60,
 still:.6,moving:1,dug:.35,vehicle:1.5,forest:.55,town:.65,checkEvery:2};
W.SEE=SEE;
const FIGHT={pursuit:3,disengage:90,lethal:.011,expose:{attacker:1.25,defender:.85,meeting:1,ambushed:1.9},killShare:.33,
 artyBombs:1.5,breakMorale:.24,breakLoss:.5,maxMinutes:240,join:750,
 arty:2.6,artyShells:.06,artyRange:2600,structDamage:2.2,armourVsNoAT:1.6,atKill:.012,
 mineLoss:.04,wireExpose:1.25,night:.5,quietEnd:12};
W.FIGHT=FIGHT;

const COMBAT_KINDS=new Set(['rifles','at','mortar','hq','raiders','recon','tank','carrier','engineers']);
const INITIATES=new Set(['rifles','at','hq','tank','carrier']);
W.combatant=(u     )=>COMBAT_KINDS.has(u.kind);

/* ---- seeing -------------------------------------------------------------------------------------- */

function cellKey(x     ,y     ){return Math.floor(x/1000)+','+Math.floor(y/1000);}
W.spatial=function(war     ){
 const grid=new Map();
 for(const u of war.units){if(u.gone)continue;const k=cellKey(u.x,u.y);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(u);}
 return grid;
};
W.near=function(grid     ,p     ,r     ){
 const out=[];const x0=Math.floor((p.x-r)/1000),x1=Math.floor((p.x+r)/1000),y0=Math.floor((p.y-r)/1000),y1=Math.floor((p.y+r)/1000);
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const a=grid.get(x+','+y);if(a)for(const u of a)if(Math.hypot(u.x-p.x,u.y-p.y)<=r)out.push(u);}
 return out;
};
/* How easily a unit is picked out, as a rate. */
W.conspicuity=function(war     ,u     ){
 const K=W.KINDS[u.kind],map=W.mapOf(war);
 let c=u.route?SEE.moving:SEE.still;
 if(!u.route&&(u.dug>=1||war.structures.some((s     )=>s.team===u.team&&s.built>=1&&W.STRUCTS[s.type].cover&&W.distance(s,u)<120)))c=SEE.dug;
 if(K.vehicle)c*=SEE.vehicle;
 if(K.stealth)c*=K.stealth;
 const cv=map.coverAt(u.x,u.y);
 if(cv===W.COVER.FOREST)c*=SEE.forest;else if(cv===W.COVER.TOWN)c*=SEE.town;
 return c;
};
W.sightRange=function(war     ,u     ){
 const K=W.KINDS[u.kind];
 const light=W.daylight(war),wx=/FOG/.test(war.weather.kind)?.45:/RAIN|STORM/.test(war.weather.kind)?.75:1;
 return(SEE.night+(SEE.day-SEE.night)*clamp((light-.15)/.85,0,1))*(K.sight||1)*wx;
};
/* Everybody looks; what they see goes on their side's picture (at once, or when the report gets back). */
W.observe=function(war     ,grid     ){
 const now=war.time;
 const hqs=[0,1].map(t=>war.structures.filter((s     )=>s.team===t&&s.type==='hq'&&s.built>=1).concat(war.units.filter((u     )=>u.team===t&&u.kind==='hq'&&!u.gone)));
 /* Radio relays (war-home.js research): command posts reach half as far again, runners are twice as quick. */
 const relay=[0,1].map(t=>W.tech&&W.tech(war,t,'radio'));
 const observers=war.units.filter((u     )=>!u.gone&&W.fit(war,u)>0);
 /* Observation posts look too. */
 const posts=war.structures.filter((s     )=>s.type==='watch'&&s.built>=1).map((s     )=>({id:s.id,team:s.team,x:s.x,y:s.y,kind:'post',post:true}));
 for(const o of observers.concat(posts)){
  const range=o.post?W.sightRange(war,{kind:'recon'})*1.1:W.sightRange(war,o);
  for(const v of W.near(grid,o,range)){
   if(v.team===o.team||v.gone)continue;
   const d=Math.hypot(v.x-o.x,v.y-o.y);
   const p=clamp(W.conspicuity(war,v)*(1-d/range)*1.6,0,1);
   if(h2(Math.floor(now/SEE.checkEvery),(String(o.id).length*7919+d|0),String(v.id).charCodeAt(1)*31+v.x|0)>=p)continue;
   const radio=hqs[o.team].some((h     )=>W.distance(h,o)<(relay[o.team]?7500:5000));
   const delay=radio?0:(SEE.report+d/100)*(relay[o.team]?.5:1);
   const P=war.picture[o.team];
   P.contacts[v.id]={id:v.id,kind:v.kind,x:Math.round(v.x),y:Math.round(v.y),men:W.fit(war,v),t:now,known:now+delay,by:o.id,moving:!!v.route,strength:+W.strength(war,v).toFixed(2)};
   v.seenBy=v.seenBy||[0,0];v.seenBy[o.team]=now;
  }
  /* Works in sight. */
  for(const s of war.structures){
   if(s.team===o.team||s.built<.2)continue;
   if(Math.abs(s.x-o.x)>range||Math.abs(s.y-o.y)>range)continue;
   if(Math.hypot(s.x-o.x,s.y-o.y)>range)continue;
   war.picture[o.team].structures[s.id]={id:s.id,type:s.type,x:s.x,y:s.y,t:now,team:s.team,built:s.built};
  }
 }
 /* What has been destroyed since it was seen is struck off when somebody looks at the place again. */
 for(const team of [0,1]){
  const P=war.picture[team];
  for(const id in P.contacts){const c=P.contacts[id];if(now-c.t>SEE.stale*2)delete P.contacts[id];}
  for(const id in P.structures){const s=P.structures[id];if(!war.structures.some((x     )=>x.id===s.id)&&observers.some((o     )=>o.team===team&&Math.hypot(o.x-s.x,o.y-s.y)<W.sightRange(war,o)))delete P.structures[id];}
 }
};
/* What a side believes is where, now: the contacts whose reports have got back, aged. */
W.known=function(war     ,team     ,maxAge     ){
 const out=[];const P=war.picture[team];
 for(const id in P.contacts){const c=P.contacts[id];if(c.known>war.time)continue;const age=war.time-c.t;if(age>(maxAge||SEE.stale))continue;out.push({...c,age});}
 return out;
};
/* The fighting strength a side believes the other has round a place: contacts there, aged, and works. */
W.believedNear=function(war     ,team     ,p     ,r     ){
 let s=0,seen=0,fresh=Infinity;
 for(const c of W.known(war,team,SEE.stale)){
  const d=Math.hypot(c.x-p.x,c.y-p.y);if(d>r)continue;
  if(!W.combatant({kind:c.kind}))continue;
  s+=c.strength*(1-c.age/SEE.stale*.5);seen++;fresh=Math.min(fresh,c.age);
 }
 for(const id in war.picture[team].structures){const k=war.picture[team].structures[id];if(Math.hypot(k.x-p.x,k.y-p.y)>r)continue;
  const v=({bunker:2.5,pillbox:2.2,trench:1,foxholes:.4,atpit:.6}       )[k.type]||0;s+=v*.6;}
 return{strength:s,seen,fresh};
};

/* ---- engagements -------------------------------------------------------------------------------- */

function sideOf(e     ,team     ){return e.sides[team];}
W.engagementOf=function(war     ,u     ){return u.engaged?war.engagements.find((e     )=>e.id===u.engaged):null;};
/* Should this unit open fire on that one? A fighting unit fights what comes into reach; a raiding party
   lying up for a convoy fights the convoy; nobody else starts one. */
function wantsFight(war     ,u     ,v     ){
 if(u.engaged)return false;
 const K=W.KINDS[u.kind];
 if(u.task&&u.task.type==='raid'){
  const tg=u.task.target;
  if(tg&&tg.kind==='convoy'&&(v.kind==='lorry'||v.kind==='works'))return true;
  /* Lying up near any target, a lorry coming past is a target of opportunity. */
  if((u.task.phase==='wait'||u.task.phase==='strike')&&v.kind==='lorry')return true;
  return false;                                      // raiders on the way in keep out of fights
 }
 if(u.kind==='recon')return v.kind==='lorry'&&false;
 if(!INITIATES.has(u.kind))return false;
 if(u.task&&(u.task.type==='refit'||u.task.type==='haul'))return false;
 if(W.strength(war,u)<.5)return false;
 return true;
}
W.startEngagements=function(war     ,grid     ){
 const night=W.isNight(war);
 const reach=night?SEE.engageNight:SEE.engageDay;
 for(const u of war.units){
  if(u.gone||u.engaged||!W.fit(war,u))continue;
  for(const v of W.near(grid,u,reach)){
   if(v.team===u.team||v.gone||!W.fit(war,v))continue;
   /* He has to have been seen first. */
   const c=war.picture[u.team].contacts[v.id];
   if(!c||war.time-c.t>6)continue;
   /* A beaten unit getting away is let go, unless this is an attack following it up. */
   if(v.disengaged>war.time&&!(u.task&&u.task.type==='attack'))continue;
   if(u.disengaged>war.time)continue;
   if(!wantsFight(war,u,v))continue;
   const e=v.engaged?war.engagements.find((x     )=>x.id===v.engaged):null;
   if(e){W.joinEngagement(war,e,u);continue;}
   W.newEngagement(war,u,v);
   break;
  }
 }
};
W.newEngagement=function(war     ,u     ,v     ){
 const attacking=(x     )=>x.task&&(x.task.type==='attack'||x.task.type==='raid');
 const holding=(x     )=>x.task&&(x.task.type==='garrison'||x.task.type==='support'||x.task.type==='rest');
 const attackerTeam=attacking(u)?u.team:attacking(v)?v.team:u.team;
 const raid=u.task&&u.task.type==='raid'&&(v.kind==='lorry'||v.kind==='works');
 /* Who is going in and who is holding, whoever fired first. */
 const kind=raid?'ambush':attacking(u)&&holding(v)||attacking(v)&&holding(u)?'assault':'meeting';
 const e     ={id:W.id(war,'E'),x:Math.round((u.x+v.x)/2),y:Math.round((u.y+v.y)/2),start:war.time,minutes:0,kind,attacker:attackerTeam,
  sides:[{team:0,units:[],initial:0,lost:0,killed:0,rounds:0,fired:{},broke:false},{team:1,units:[],initial:0,lost:0,killed:0,rounds:0,fired:{},broke:false}],
  log:[],done:false,result:null,quiet:0,tactical:null,place:W.placeName(war,{x:(u.x+v.x)/2,y:(u.y+v.y)/2})};
 war.engagements.push(e);
 W.joinEngagement(war,e,u);W.joinEngagement(war,e,v);
 war.stats.battles++;
 const what=kind==='ambush'?'An ambush':kind==='assault'?'An attack on a position':'A fight';
 e.log.push({t:war.time,text:what+' at '+e.place+': '+u.name+' ('+W.TEAMS[u.team].name+') and '+v.name+' ('+W.TEAMS[v.team].name+').'});
 W.news(war,null,'fight',what+' at '+e.place+'.',e);
 return e;
};
W.joinEngagement=function(war     ,e     ,u     ){
 if(u.engaged===e.id)return;
 if(u.engaged){const old=war.engagements.find((x     )=>x.id===u.engaged);if(old)old.sides[u.team].units=old.sides[u.team].units.filter((id     )=>id!==u.id);}
 u.engaged=e.id;u.route=null;
 const s=e.sides[u.team];s.units.push(u.id);s.initial+=W.fit(war,u);
 W.say(war,u,'In a fight at '+e.place+'.');
};
/* Units near a fight on either side that would fight join it: the garrison next door, the reserve. */
W.pullIn=function(war     ,e     ,grid     ){
 for(const u of W.near(grid,e,FIGHT.join)){
  if(u.engaged||u.gone||!W.fit(war,u))continue;
  if(!W.combatant(u)||u.kind==='recon'||u.kind==='mortar')continue;
  if(u.task&&(u.task.type==='haul'||u.task.type==='refit'||u.task.type==='raid'||u.task.type==='operate'||u.task.type==='harvest'))continue;
  if(u.kind==='engineers'&&W.distance(u,e)>300)continue;
  const other=e.sides[1-u.team];if(!other.units.length)continue;
  W.joinEngagement(war,e,u);
 }
};
/* The best protection a side's men at a fight have: the works they are in, at what is left of them. */
function protection(war     ,e     ,team     ,units     ){
 let best=0;
 const map=W.mapOf(war);
 for(const s of war.structures){
  if(s.team!==team||s.built<1||!W.STRUCTS[s.type].cover)continue;
  if(Math.abs(s.x-e.x)>500||Math.abs(s.y-e.y)>500)continue;
  if(!units.some((u     )=>W.distance(u,s)<160))continue;
  best=Math.max(best,W.STRUCTS[s.type].cover*W.worth(s));
 }
 const cv=map.coverAt(e.x,e.y);
 const ground=cv===W.COVER.TOWN?.32:cv===W.COVER.FOREST?.25:cv===W.COVER.ROUGH?.15:0;
 const dug=units.some((u     )=>u.dug>=1)?.22:0;
 return clamp(1-(1-best)*(1-ground)*(1-dug),0,.92);
}
function poisson(lambda     ,r     ){if(lambda<=0)return 0;let L=CinderDMath.exp(-Math.min(lambda,30)),k=0,p=1;do{k++;p*=r();}while(p>L&&k<60);return k-1;}
/* One minute of a fight. */
W.fightMinute=function(war     ,e     ,grid     ){
 if(e.done||e.tactical&&e.tactical.status==='fighting')return;
 e.minutes++;
 const r=W.rng((e.minutes*2654435761)^(war.seed>>>0)^String(e.id).length*977);
 const units=[0,1].map(t=>e.sides[t].units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone&&W.fit(war,u)>0));
 for(const t of [0,1])e.sides[t].units=units[t].map((u     )=>u.id);
 /* Somebody has gone, or broke and has had the pursuit: it is over. */
 if(!units[0].length||!units[1].length){W.endEngagement(war,e);return;}
 for(const t of [0,1])if(e.sides[t].broke&&e.minutes>=e.sides[t].broke+FIGHT.pursuit){W.endEngagement(war,e);return;}
 const night=W.isNight(war)?FIGHT.night:1;
 const fire=[0,0],prot=[0,0],armour=[0,0],at=[0,0];
 for(const t of [0,1]){
  for(const u of units[t]){
   const K=W.KINDS[u.kind];
   fire[t]+=W.strength(war,u);
   if(K.vehicle&&K.armour)armour[t]+=K.armour*W.fit(war,u);
   /* An anti-tank team is only that while it has rockets. */
   if(K.antiArmour){const n=W.armOf(t,'AT').n;at[t]+=W.fit(war,u)*(W.held(u,n)>0?1:.15);}
  }
  /* Pillboxes with men in them. */
  for(const s of war.structures)if(s.team===t&&s.type==='pillbox'&&s.built>=1&&W.distance(s,e)<400&&units[t].some((u     )=>W.distance(u,s)<160))fire[t]+=W.STRUCTS.pillbox.fire*W.worth(s);
  for(const s of war.structures)if(s.team===t&&s.type==='atpit'&&s.built>=1&&W.distance(s,e)<400&&units[t].some((u     )=>W.distance(u,s)<160))at[t]+=2*W.worth(s);
  prot[t]=protection(war,e,t,units[t]);
 }
 /* Mortars: in range, with shells, with somebody in the fight to see for them. */
 for(const u of war.units){
  if(u.gone||u.kind!=='mortar'||u.engaged)continue;
  if(W.distance(u,e)>FIGHT.artyRange||u.route)continue;
  const t=u.team;if(!units[t].length)continue;
  /* Bombs: a mortar team draws from a dump within reach, and fires a bomb and a half a minute. */
  if(W.held(u,'m81')<FIGHT.artyBombs){
   for(const s of W.stores(war,t))if(!s.site&&W.distance(s,u)<W.DRAW_REACH){const c=W.take(s,'m81',(30-W.held(u,'m81'))/16);W.giveRounds(u,'m81',c*16);}
   if(W.held(u,'m81')<FIGHT.artyBombs)continue;
  }
  const bombs=W.useRounds(u,'m81',FIGHT.artyBombs);
  e.sides[t].rounds+=bombs;e.sides[t].fired.m81=(e.sides[t].fired.m81||0)+bombs;
  fire[t]+=FIGHT.arty*W.fit(war,u)/4;
  /* Shells break works. */
  for(const s of war.structures)if(s.team!==t&&s.built>=1&&W.distance(s,e)<300&&r()<.15)s.hp=Math.max(0,s.hp-FIGHT.structDamage*8);
  u.firing=e.id;
 }
 /* Armour where the other side has nothing to stop it. */
 for(const t of [0,1])if(armour[t]>0&&at[1-t]<=.5)fire[t]*=FIGHT.armourVsNoAT;
 /* A side that has broken is getting away, not fighting: it fires little and is caught in the open. */
 for(const t of [0,1])if(e.sides[t].broke)fire[t]*=.25;
 /* An ambush is decided in its first minutes: everything the ambushers have, at once, at a range they chose. */
 if(e.kind==='ambush'&&e.minutes<=3)fire[e.attacker]*=3;
 /* Who is exposed: the side crossing the open, the side caught on the road. */
 const expose=[1,1];
 for(const t of [0,1]){
  if(e.kind==='assault'||e.kind==='ambush')expose[t]=t===e.attacker?FIGHT.expose.attacker:FIGHT.expose.defender;
  if(e.kind==='ambush'&&t!==e.attacker)expose[t]=FIGHT.expose.ambushed;
  /* Wire and mines in front of the defence. */
  if(e.kind==='assault'&&t===e.attacker){
   for(const s of war.structures){
    if(s.team===t||s.built<1||W.distance(s,e)>450)continue;
    if(s.type==='wire')expose[t]*=1+(FIGHT.wireExpose-1)*W.worth(s);
    if(s.type==='mines'&&e.minutes<6&&r()<.3*W.worth(s)){const v=units[t][Math.floor(r()*units[t].length)];if(v)W.casualty(war,e,v,r,'a mine');}
   }
  }
 }
 /* The exchange. */
 for(const t of [0,1]){
  const o=1-t;
  const lambda=FIGHT.lethal*fire[o]*night*(1-prot[t])*expose[t];
  const n=poisson(lambda,r);
  for(let k=0;k<n;k++){
   const pool=units[t].filter((u     )=>W.fit(war,u)>0);if(!pool.length)break;
   /* The exposed are hit most: men in the open, vehicles where there is no anti-tank weapon to fear. */
   const u=pool[Math.floor(r()*pool.length)];
   const K=W.KINDS[u.kind];
   if(K.vehicle&&u.vehicle){
    const atHit=at[o]>0?FIGHT.atKill*at[o]*60:0;
    const dmg=K.armour?(at[o]>0?atHit*10:2):e.kind==='ambush'?30:22;
    u.vehicle.hp-=dmg*(.5+r());
    if(u.vehicle.hp<=0){W.vehicleLost(war,e,u,r);continue;}
    if(K.armour&&r()<.8)continue;               // armour mostly shrugs it off
   }
   W.casualty(war,e,u,r);
  }
  /* Rounds: every man by his own weapon, every vehicle by its guns (war-arms.js). An ambush is fired
     all at once; a side that is breaking fires little; at close quarters the grenades go. */
  const hard=(e.kind==='ambush'&&e.minutes<=3&&t===e.attacker?3:e.kind==='assault'?1.3:1)*(e.sides[t].broke?.3:1)*(night<1?.7:1);
  const close=e.kind==='assault'&&e.minutes>4||e.kind==='ambush';
  for(const u of units[t]){
   const spent=W.spendAmmo(war,u,hard,armour[o]>0,close),S2=e.sides[t];
   for(const k in spent){S2.fired[k]=(S2.fired[k]||0)+spent[k];S2.rounds+=spent[k];}
  }
 }
 /* Heart. */
 for(const t of [0,1]){
  const o=1-t,ratio=fire[o]/Math.max(.1,fire[t]);
  const S=e.sides[t];
  const lostShare=S.lost/Math.max(1,S.initial);
  for(const u of units[t]){
   u.morale=clamp(u.morale-(ratio>1.6?.006:0)-(lostShare>.15?.004:0)+(ratio<.6?.003:0),.02,1);
   u.fatigue=clamp(u.fatigue+.002,0,1);
  }
  const avg=units[t].reduce((s     ,u     )=>s+u.morale,0)/units[t].length;
  const out=units[t].every((u     )=>W.fireFactor(war,u)<.3);
  if(!S.broke&&(avg<FIGHT.breakMorale||lostShare>FIGHT.breakLoss&&ratio>1||out)){
   S.broke=e.minutes;
   e.log.push({t:war.time,text:W.TEAMS[t].name+' '+(out?'is out of ammunition and pulls back':'breaks')+' at '+e.place+'.'});
  }
 }
 /* Shot to pieces: works near the losing side's men take damage. */
 for(const s of war.structures){
  if(s.built<1||W.distance(s,e)>250)continue;
  if(r()<.08)s.hp=Math.max(0,s.hp-FIGHT.structDamage*(fire[1-s.team]/4));
 }
 for(const s of war.structures)if(s.hp<=0&&s.built>=1&&!s.remove){s.remove=true;W.news(war,null,'fight','A '+W.STRUCTS[s.type].label.toLowerCase()+' at '+e.place+' was destroyed in the fighting.',s);}
 W.sweep(war);
 if(e.minutes>=FIGHT.maxMinutes&&!e.sides[e.attacker].broke){e.sides[e.attacker].broke=e.minutes;e.log.push({t:war.time,text:'The attack at '+e.place+' runs out of daylight and will; it is called off.'});}
};
/* A man hit: killed or wounded, by name. */
W.casualty=function(war     ,e     ,u     ,r     ,how     ){
 const fit=u.men.filter((id     )=>{const p=war.people[id];return p&&p.state==='FIT';});
 if(!fit.length)return null;
 const id=fit[Math.floor(r()*fit.length)],p=war.people[id];
 const S=e?e.sides[u.team]:null;
 (war.stats.weaponsLost=war.stats.weaponsLost||[0,0])[u.team]+=.25;
 if(r()<FIGHT.killShare){
  p.state='DEAD';p.died=war.time;p.cause=how||'killed in action';u.men=u.men.filter((x     )=>x!==id);
  war.stats.killed[u.team]++;if(S){S.lost++;S.killed++;}
 }else{
  p.state='WOUNDED';p.wounds.push({t:war.time,how:how||'gunshot'});u.wounded.push({id,severity:+(.15+r()*.85).toFixed(2),hours:0});
  war.stats.wounded[u.team]++;if(S)S.lost++;
 }
 return p;
};
W.vehicleLost=function(war     ,e     ,u     ,r     ){
 const K=W.KINDS[u.kind];
 e.log.push({t:war.time,text:u.name+' is knocked out.'});
 W.news(war,u.team,'loss',u.name+' was knocked out at '+e.place+(W.cargoOf(u)>0?', with '+Math.round(W.cargoOf(u))+' crates aboard':'')+'.',u);
 /* Cargo: burned, or taken by whoever did it if they were raiding. */
 if(e.kind==='ambush'&&W.cargoOf(u)>0){
  const raiders=e.sides[1-u.team].units.map((id     )=>W.unit(war,id)).filter(Boolean);
  const taker=raiders.find((v     )=>v.kind==='raiders');
  if(taker)for(const k in u.cargo){const n=u.cargo[k]*.3;W.add(taker,k,Math.min(n,3));}
 }
 u.cargo={};
 if(u.kind==='lorry'){war.stats.convoysLost[u.team]++;W.learnDanger&&W.learnDanger(war,u.team,u,1.2);}
 for(const id of u.men.slice()){if(r()<.5)W.casualty(war,e,u,r,'in his vehicle');}
 /* The crew who are left walk home as a party of their own. */
 u.vehicle.hp=0;u.gone=true;
 const left=u.men.filter((id     )=>war.people[id]?.state==='FIT');
 for(const id of left){const p=war.people[id];p.unit=null;war.pool[u.team].push(id);}
 for(const w of u.wounded){const p=war.people[w.id];if(p){p.state='DEAD';p.died=war.time;p.cause='left in a burning vehicle';war.stats.killed[u.team]++;}}
 u.men=[];u.wounded=[];
};
/* The end of a fight: who broke, who holds, what was taken. */
W.endEngagement=function(war     ,e     ){
 if(e.done)return;
 e.done=true;e.end=war.time;
 const alive=(t     )=>e.sides[t].units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone&&W.fit(war,u)>0);
 const a0=alive(0),a1=alive(1);
 let winner=null;
 if(e.sides[0].broke&&!e.sides[1].broke)winner=1;else if(e.sides[1].broke&&!e.sides[0].broke)winner=0;
 else if(!a0.length&&a1.length)winner=1;else if(!a1.length&&a0.length)winner=0;
 e.result=winner;
 for(const t of [0,1]){
  for(const id of e.sides[t].units.concat(e.sides[t].allUnits||[])){
   const u=W.unit(war,id);if(!u)continue;
   u.engaged=null;
   if(winner!=null&&t!==winner&&!u.gone){
    u.disengaged=war.time+FIGHT.disengage;
    /* Beaten: back to the nearest dump to lick its wounds, leaving the ground. */
    const store=W.nearestStore(war,u.team,u,true);
    u.task={type:'refit',at:store?store.id:null};u.route=null;
    u.morale=clamp(u.morale-.1,.05,1);
    W.say(war,u,'Beaten back at '+e.place+'; falling back to refit.');
   }else if(!u.gone)u.morale=clamp(u.morale+(t===winner?.08:0),.05,1);
  }
 }
 const S=e.sides;
 const text=(winner==null?'The fight at '+e.place+' dies away with nothing decided':W.TEAMS[winner].name+' holds the field at '+e.place)+
  '. '+W.TEAMS[0].name+' lost '+S[0].lost+' ('+S[0].killed+' killed), '+W.TEAMS[1].name+' '+S[1].lost+' ('+S[1].killed+' killed); '+
  Math.round(S[0].rounds+S[1].rounds).toLocaleString('en')+' rounds fired.';
 e.log.push({t:war.time,text});
 W.news(war,null,'fight',text,e);
 /* What it taught each side about attacking. */
 if(e.kind==='assault'&&W.learnAttack)W.learnAttack(war,e,winner);
};
W.nearestStore=function(war     ,team     ,p     ,withFood     ){
 let best=null,bd=Infinity;
 for(const s of W.stores(war,team)){if(s.site)continue;if(withFood&&W.stock(s,'rations')<1&&!W.sideNatures(team).some((n     )=>W.stock(s,n)>=.5)&&s.kind!=='depot')continue;const d=W.distance(s,p);if(d<bd){bd=d;best=s;}}
 return best||W.depotOf(war,team);
};

/* ---- raids ---------------------------------------------------------------------------------------- */

/* A raiding party: draw explosive, go in by night to a lying-up place short of the target, go in the
   last of the way in the dark, do it, and come home. */
W.doRaid=function(war     ,u     ,t     ,minutes     ){
 const tg=t.target;
 const home=W.depotOf(war,u.team);
 const go=(at     ,r     )=>{if(W.arrived(u,at,r||100))return true;if(!u.route||!u.dest||W.distance(u.dest,at)>40)W.sendTo(war,u,at);return false;};
 if(t.phase==='arm'){
  /* Explosive is wherever it is: usually only at the depot. With none anywhere, a demolition raid becomes
     an ambush on the road nearest its target. */
  const needs=tg.kind!=='convoy'&&W.stock(u,'explosive')<1;
  let store=null;
  if(needs){let bd=Infinity;for(const s of W.stores(war,u.team)){if(s.site||W.stock(s,'explosive')<1)continue;const d=W.distance(s,u);if(d<bd){bd=d;store=s;}}}
  if(needs&&!store){t.target={kind:'convoy',id:null,x:tg.x,y:tg.y};t.why='there is no explosive to be had, so the road instead';W.say(war,u,'No explosive anywhere; going to lie up by the road near the target instead.');return;}
  store=store||W.nearestStore(war,u.team,u);
  if(go(store,200)){
   if(tg.kind!=='convoy'){const got=W.take(store,'explosive',2-W.stock(u,'explosive'));if(got>0)W.add(u,'explosive',got);}
   W.resupply(war,u);
   if(tg.kind!=='convoy'&&W.stock(u,'explosive')<1){W.say(war,u,'No explosive at the dump; the raid is off.');u.task={type:'idle'};return;}
   t.phase='infiltrate';
   W.say(war,u,'Setting out for '+W.placeName(war,tg)+' ('+t.why+').');
  }
  return;
 }
 if(t.phase==='infiltrate'){
  if(go(t.lie,150)){t.phase='wait';t.waited=0;}
  return;
 }
 if(t.phase==='wait'){
  t.waited+=minutes;
  if(tg.kind==='convoy'){
   /* Lying up by the road: whatever comes along is the target (war-combat startEngagements). */
   if(t.waited>16*60){t.phase='exfil';W.say(war,u,'Nothing came down the road; going home.');}
   if(!u.intent||!u.intent.startsWith('Lying'))W.say(war,u,'Lying up by the road at '+W.placeName(war,u)+'.');
   return;
  }
  if(W.isNight(war)||t.waited>18*60){t.phase='strike';}
  else if(!u.intent||!u.intent.startsWith('Lying'))W.say(war,u,'Lying up until dark '+(W.distance(u,tg)/1000).toFixed(1)+' km from the target.');
  return;
 }
 if(t.phase==='strike'){
  if(!go(tg,90))return;
  war.memory[u.team].sabotage.tried++;
  /* Guarded? Then it is a fight, or it is off. */
  const guards=war.units.filter((v     )=>v.team!==u.team&&!v.gone&&W.combatant(v)&&W.distance(v,tg)<320&&W.fit(war,v)>0);
  const r=W.rng(war.time^0xbadd);
  if(guards.length&&r()<.65){
   W.say(war,u,'The '+tg.kind+' is guarded; pulling out.');
   W.newEngagement(war,guards[0],u);
   t.phase='exfil';return;
  }
  if(tg.kind==='bridge'){
   const b=war.bridges[tg.id];
   if(b&&b.hp>0&&W.take(u,'explosive',1)>0){
    b.hp=0;b.blownBy=u.team;b.blownAt=war.time;war.routeStamp++;
    war.stats.sabotage[u.team]++;war.memory[u.team].sabotage.done++;
    W.news(war,null,'sabotage','The bridge at '+W.placeName(war,tg)+' has been blown by '+W.TEAMS[u.team].name+' raiders.',tg);
    W.learnDanger&&W.learnDanger(war,1-u.team,tg,1.5);
   }
  }else if(tg.kind==='dump'){
   const s=war.structures.find((x     )=>x.id===tg.id);
   if(s&&s.team!==u.team&&W.take(u,'explosive',1)>0){
    let burned=0;for(const k in s.stock){const n=s.stock[k]*(.45+r()*.35);W.take(s,k,n);burned+=n;}
    s.hp=Math.max(1,s.hp*.5);
    war.stats.sabotage[u.team]++;war.memory[u.team].sabotage.done++;
    W.news(war,null,'sabotage',W.TEAMS[u.team].name+' raiders fired the dump at '+W.placeName(war,s)+': '+Math.round(burned)+' crates burned.',s);
   }
  }else if(tg.kind==='works'){
   const f=war.facilities.find((x     )=>x.id===tg.id);
   if(f&&f.owner!==u.team&&W.take(u,'explosive',1)>0){
    f.hp=Math.max(0,f.hp-45);f.progress=0;
    war.stats.sabotage[u.team]++;war.memory[u.team].sabotage.done++;
    W.news(war,null,'sabotage',W.TEAMS[u.team].name+' raiders damaged the '+f.label.toLowerCase()+' at '+W.townName(war,f.town)+'.',f);
   }
  }
  t.phase='exfil';
  return;
 }
 if(t.phase==='exfil'){
  if(go(home,300)){W.say(war,u,'Home from the raid.');u.task={type:'refit',at:home.id};}
 }
};

/* ---- ground --------------------------------------------------------------------------------------- */

const HOLD_VALUE     ={bunker:3,pillbox:2.2,trench:1,foxholes:.5,dump:1,hq:1.5,atpit:.6,watch:.3,hospital:.5};
/* Hourly. Presence moves control; a town follows its region; works and sites follow theirs. */
W.updateTerritory=function(war     ,first     ){
 const map=W.mapOf(war);
 const pres=[new Float32Array(map.regions.length),new Float32Array(map.regions.length)];
 for(const u of war.units){
  if(u.gone||!W.combatant(u)||u.kind==='raiders'||u.kind==='recon')continue;
  if(u.task&&(u.task.type==='haul'||u.task.type==='refit'))continue;
  const rg=map.regionAt(u.x,u.y);pres[u.team][rg]+=W.strength(war,u);
 }
 for(const s of war.structures){if(s.built<1)continue;const v=HOLD_VALUE[s.type]||0;if(v)pres[s.team][map.regionAt(s.x,s.y)]+=v*W.worth(s);}
 for(const R of war.regions){
  const b=pres[0][R.id],r=pres[1][R.id];
  R.contested=b>.3&&r>.3;
  if(!first){
   if(b>.3&&r<=.3)R.control=clamp(R.control+.25*Math.min(1,b/2),-1,1);
   else if(r>.3&&b<=.3)R.control=clamp(R.control-.25*Math.min(1,r/2),-1,1);
  }
  const owner=R.control>=.5?0:R.control<=-.5?1:-1;
  if(owner!==R.owner&&!first){
   const was=R.owner;R.owner=owner;R.since=war.time;
   const name=map.regions[R.id].name;
   if(owner>=0)W.news(war,null,'ground',W.TEAMS[owner].name+' now holds '+name+(was>=0?', taken from '+W.TEAMS[was].name:'')+'.',map.regions[R.id]);
   else W.news(war,null,'ground',name+' is no longer held by '+W.TEAMS[was].name+'.',map.regions[R.id]);
  }else R.owner=owner;
 }
 /* Towns, works, sites, bridges belong to whoever holds the ground. A works taken is taken with what is
    in its yard. */
 for(const t of war.towns){const o=war.regions[map.towns[t.id].region].owner;if(o!==t.owner&&o>=0){t.owner=o;}}
 for(const f of war.facilities){
  const o=war.regions[map.regionAt(f.x,f.y)].owner;
  if(o>=0&&o!==f.owner){
   const was=f.owner;f.owner=o;f.crewUnit=null;f.priority=null;
   if(!first)W.news(war,null,'ground',W.TEAMS[o].name+' has taken the '+f.label.toLowerCase()+' at '+W.townName(war,f.town)+(W.total(f)>1?' with '+Math.round(W.total(f))+' crates in its yard':'')+'.',f);
   if(was>=0)war.stats.captured[o]=(war.stats.captured[o]||0)+1;
  }
 }
 for(const s of war.sites){const o=war.regions[map.sites[s.id].region].owner;if(o>=0)s.owner=o;}
 for(const b of war.bridges){const o=war.regions[map.bridges[b.id].region].owner;if(o>=0)b.owner=o;}
 /* Works left in ground the other side now holds are theirs to use or to break. */
 for(const s of war.structures){
  const o=war.regions[map.regionAt(s.x,s.y)].owner;
  if(o>=0&&o!==s.team&&!war.units.some((u     )=>u.team===s.team&&!u.gone&&W.distance(u,s)<400)){
   if(s.built<1){s.remove=true;continue;}
   s.team=o;s.condition=Math.min(s.condition,.6);
  }
 }
 W.sweep(war);
 W.supplyLines(war);
};
/* Which regions each side can reach from its railhead over ground it holds. */
W.supplyLines=function(war     ){
 const map=W.mapOf(war);
 war.inSupply=[new Uint8Array(map.regions.length),new Uint8Array(map.regions.length)];
 for(const team of [0,1]){
  const city=map.towns.find((t     )=>t.capital===team);
  const start=city.region;
  if(war.regions[start].owner!==team)continue;
  const q=[start];war.inSupply[team][start]=1;
  while(q.length){const r=q.shift();for(const l of map.regions[r].links){if(war.inSupply[team][l]||war.regions[l].owner!==team)continue;war.inSupply[team][l]=1;q.push(l);}}
 }
};
/* Where the two sides' ground meets: pairs of neighbouring regions held by different sides. */
W.frontline=function(war     ){
 const map=W.mapOf(war),out=[];
 for(const R of map.regions)for(const l of R.links){if(l<R.id)continue;const a=war.regions[R.id].owner,b=war.regions[l].owner;if(a!==b)out.push([R.id,l,a,b]);}
 return out;
};
})(typeof globalThis!=='undefined'?globalThis:this);
