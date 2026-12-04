/* GENERATED from src/side-gunships.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* side-gunships.js (The draw 7.11): an attack-helicopter pair over one side of a skirmish.

   Until now a helicopter flew only in the modes that were written round one: the raid over the river, the lift, the
   rescue, Pristan. The opening's draw can give one side a pair of gunships (`settings.sides[team].gunships`, 1 or 2),
   and this file is all that takes, because rotors.ts already flies them and fights them: a gunship on station circles
   a stand-off point and runs in on what its crew can see, nose on, the cannon at a man or a gun and the rockets at a
   knot of men or a vehicle, never inside its own danger distance of its own side's men, and breaks away to circle
   again (rotorGunship). Every man on the ground who can see it and has it in range shoots at it, leading it as well as
   his eye allows; what his rounds find is the aircraft's own parts.

   What this file adds is the station and the turnaround. The pair comes in from behind its own side and circles off
   the edge of the field behind its own line, far enough out that the fight is beyond the gunships' least range for a
   run (430 m) and inside the cannon's reach (1.5 km and more). One that has fired everything, or is hurt, goes home;
   it comes back rearmed, refuelled and looked over when a turnaround has passed. Its army decides the type: the
   armed H-60 for the Compact, the Fifth and the Establishment, the Ka-52 for Zarechye.

   Figures marked EST are plausible values, not measurements. Nothing runs in a battle whose settings give no side a
   gunship: the system's `when` asks the settings at the start and the battle's own list after, so a battle without
   one draws nothing and keeps nothing. The battle's own sides are the ones it was built with (factions.js keeps them as
   `sideSettings`), not whatever the page's settings say by its first step. */
(function(root){
'use strict';
const Sim=root.CinderSim,E=root.CinderEngine;
if(!Sim||!E)return;
const S=Sim.Simulation;

const SG     ={
 type:{coalition:'dap',federation:'ka52',legion:'dap',baseline:'dap'},
 callsigns:{coalition:'BLACKJACK',federation:'ALLIGATOR',legion:'BELLHOP',baseline:'FOLIO AIR'},
 /* the stand-off: this far behind its own edge of the field (m), circled at this radius and height (m) */
 standOff:620,radius:220,height:55,
 /* where it starts: this far behind the stand-off (m), so it is a minute or so out when the fight begins */
 from:2600,
 /* home and back: a forward arming point some ten kilometres back, a few minutes each way and the rearm (EST) */
 turnaround:1500
};
S.sideGunshipModel=SG;

function want(s     ){
 if(!s)return null;
 const n=[0,1].map(t=>Math.max(0,Math.min(2,Math.round(Number(s[t]&&s[t].gunships)||0))));
 return n[0]||n[1]?n:null;
}
/* Behind its own side: the side's base is the edge of the field it starts on. */
function station(sim     ,team     ,i     ){
 const left=sim.bases?sim.bases[team]<sim.map.w/2:team===0,sign=left?-1:1;
 const x=left?-SG.standOff:sim.map.w+SG.standOff;
 return{x,y:sim.map.h*(i?.68:.32),r:SG.radius,h:SG.height,dir:i?-1:1,speed:40,sign};
}
function sendOut(sim     ,h     ,O     ){
 h.x=O.x+O.sign*SG.from;h.y=O.y;h.angle=O.sign<0?0:Math.PI;h.h=40;h.speed=h.type.cruise;h.attack=null;
 h.guns.forEach((G     ,k     )=>{G.ammo=h.type.guns[k].ammo;G.until=0;G.next=0;G.target=null;G.salvoLeft=0;});
 sim.rotorFly(h,[{x:O.x+O.sign*SG.radius*1.5,y:O.y,h:45}],'orbit',{orbit:{x:O.x,y:O.y,r:O.r,h:O.h,dir:O.dir,speed:O.speed}});
}

function raise(sim     ,n     ){
 const A     =sim.sideAir={pairs:[],n};
 for(const team of [0,1]){
  if(!n[team])continue;
  const key=sim.factionKey?sim.factionKey(team):'baseline',kind=SG.type[key]||'dap',call=SG.callsigns[key]||'GUNSHIP';
  for(let i=0;i<n[team];i++){
   const O=station(sim,team,i);
   const h=sim.rotorMake(kind,team,{x:O.x+O.sign*SG.from,y:O.y,angle:O.sign<0?0:Math.PI,h:40,speed:0,state:'WAITING',callsign:call+' '+(i+1),skill:.8});
   if(!h)continue;
   h.sideAir={team,i,station:O,sorties:1,backAt:null};
   sendOut(sim,h,O);
   A.pairs.push(h.id);
   sim.log?.('AIR / '+h.callsign,(team?'Their':'Our')+' '+h.type.label+' is on its way to its station behind '+(team?'their':'our')+' line.');
  }
 }
}

/* Home when it is empty or hurt; out again when the turnaround is over. */
function tend(sim     ){
 const A=sim.sideAir;
 for(const id of A.pairs){
  const h=sim.rotorById(id);if(!h||!h.sideAir)continue;
  const W=h.sideAir;
  if(h.state==='DOWN'||h.state==='FALLING')continue;
  if(h.state==='GONE'){
   if(W.backAt==null)W.backAt=sim.time+SG.turnaround;
   if(sim.time>=W.backAt&&!sim.result&&!h.damaged){W.backAt=null;W.sorties++;sendOut(sim,h,W.station);sim.rotorSay?.(h,'Rearmed: back on station.');}
   continue;
  }
  if(h.then==='out')continue;
  const empty=h.guns.every((G     )=>G.ammo<=0),hurt=h.damaged||Object.values(h.parts).some((p     )=>p&&p.lost);
  if(empty||hurt){
   h.attack=null;
   const O=W.station;
   sim.rotorFly(h,[{x:O.x+O.sign*SG.from,y:h.y}],'out',{task:'home'});
   sim.rotorSay?.(h,hurt?'Hit: going home.':'Winchester: going home to rearm.');
  }
 }
}

E.system({
 name:'sideGunships.station',
 reads:['settings','rotors'],writes:['rotors'],
 phase:'start',every:.5,
 when:(sim     )=>!!sim.sideAir||(sim.time<1&&!!want(sim.sideSettings)),
 run(sim     ){
  if(!sim.sideAir){const n=want(sim.sideSettings);if(n)raise(sim,n);return;}
  tend(sim);
 }
});
})(typeof globalThis!=='undefined'?globalThis:this);
