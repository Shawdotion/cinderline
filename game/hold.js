/* GENERATED from src/hold.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Hold (Steel 6.6; the medieval brief MEDIEVAL.md §2 "the dead"). Under S.holdModel with S.meleeModel. Built on the
   duel yard (duel-yard.js: the same fighters, bodies, skills, weapons and harness; mode-duel.js's yard and result; the
   film's light and camera where the page draws it), so nothing here fights: it sets the ground, brings the dead, gives the
   men their stations and keeps the tally.

   THE BAND. Townsfolk, militia, soldiers without rounds, men-at-arms or knights, unarmed to heavy (their own weapons and
   what armour they could have: S.holdPeople), any skill from never fought to master, one to sixty of them. They hold a
   place: a village green open on every side, a walled churchyard with two gates, a castle court with one gate, a bridge.
   Against them come the dead, wave after wave, or another band.

   THE DEAD FIND THEM by what the living give off (FICTION: the infected's senses; what senses, EST), never by being told
   where they are:
   - sight, as they always have (zombies.js hordeSees: their type's sense radius, the light);
   - smell: every living man leaves a scent the wind carries downwind of him, in a plume that widens as it goes; a
     bleeding man's carries much further. One that catches it works upwind along it, casting across the plume when it
     loses it, as a hound does;
   - hearing that tells the living from the rest: steel on steel, a blow landing, a shout, a scream (melee-sound.js's own
     levels, through the level function's reach) bring them; a thing that only falls makes them turn and look;
   - the pattern: one that sees others of its kind going somewhere with purpose goes with them, and one that has lost
     what it was after searches where it last had it before it gives up;
   - and the ground: a wall they cannot see over is gone round, by the gate (the route-finder), not torn at with hands.
   So the dead come first from downwind, and once steel rings, from everywhere that hears it.

   STATIONS. Nobody tells the men where to stand. Each, between blows, weighs a few places within a step of him by what
   they would cost him (expected harm, as the fight's other choices are weighed): how many of them could reach him at once
   from sides nobody covers (a mate at his shoulder or a wall at his back closes a side), whether he has room to swing what
   he holds without hitting the man beside him (his weapon's own sweep), whether he is left alone, whether a spear has a
   man in front of it to fight over, how spent and hurt he is. Skill is knowing what those cost: a trained man keeps the
   interval his weapon needs and closes the gap at his mate's side; an untrained one huddles against the others and fouls
   their swings, and a frightened one weighs only getting away from them. A spent man with a fresh one behind him gives
   way and the fresh man steps up: the rotation, not ordered.

   THE CONTRACT
   S.holdModel = {on, n, stats}; S.holdPeople, S.holdKits, S.holdPlaces
   S.holdBand({people, kit, skill, n}) -> [fighter]       duel-yard fighters (side, body, skill, weapon, nerve, harness, shield)
   S.holdSettings({band, foe ('dead'|band spec), place, seed, slow}) -> S.settings for a Hold
   sim.hold = {spec, place, wave, nextAt, born, killed, men {[id]: ledger}, log, over}
   P.holdTally() -> {time, wave, killed, standing, men: [...], tiers: {...}}
   u._hs = {t, x, y, why}: his station */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const MM=S.meleeModel||(S.meleeModel={on:true});
const HO=S.holdModel||(S.holdModel={on:true});
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('holdModel'))L.push('holdModel');
const on=()=>MM.on===true&&HO.on===true;
/* Reckoning 6.7.2 — the way out (holdAway, below). */
const HW=S.holdWayOutModel||(S.holdWayOutModel={on:true,judge:.45,lag:[3,12],half:.5,past:10,edge:1.5,ask:8,stats:{away:0,keep:0,out:0}});
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('holdWayOutModel'))L.push('holdWayOutModel');
const hwOn=()=>on()&&HW.on===true;
const SALT=0x484f4c44;
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;

/* ---- the numbers (EST unless cited) --------------------------------------------------------------------------------- */
const N=HO.n=Object.assign(HO.n||{},{
 waves:{first:1.4,grow:1.3,add:2,min:4,max:90,live:160,every:[40,70],lull:.25,clear:10,perStep:3,
  runners:[3,.18],brutes:[5,.07]},                       // first wave = 1.4 a man; then x1.3 + 2; runners from wave 3, brutes from 5
 sense:{
  smell:{walker:45,runner:65,brute:35,crawler:30,screamer:40,bloater:30},  // m downwind a living man's scent is caught (FICTION)
  blood:2.5,calm:.6,                                    // a bleeding man's plume reaches this much further; in still air (m/s)
  plume:.18,                                            // the plume's half-width grows this many metres a metre downwind
  steel:1,blow:.9,shout:.8,scream:1,fall:.2,            // what a sound is worth as a sign of the living (a fall: look, not come)
  heard:20,                                             // s a sound heard is kept as a lead
  follow:14,                                            // m within which one sees others of its kind going somewhere
  search:25,                                            // s it searches where it last had the living before it wanders
  route:2.5,                                            // s between route-findings toward a lead behind a wall
 /* the living are not silent (EST, dB at a metre): a man talking or calling 60, a frightened one shouting 72; breathing hard
    after a fight 50; plate on the move 62, mail 55 (the rattle of it). Each man makes his about every few seconds. */
 chatter:{every:[2.5,5],talk:60,shout:72,breath:50,plate:62,mail:55,worth:.7},
 wander:{speed:.4,turn:.6,every:4}                       // the dead with nothing sensed drift, a slow correlated walk
 },
 station:{every:.5,steps:[.6,1.2],range:12,guard:1.6,wall:1.2,alone:2.5,threat:6,home:.12,spent:.62},
 stats:{waves:0,born:0,scent:0,heard:0,followed:0,searched:0,routed:0,stations:0,moves:0,rotations:0}
});

/* ---- who they are, and what they carry ------------------------------------------------------------------------------ */
/* weapons cycle down the band; a harness and a shield where the kit gives one */
const PEOPLE     =S.holdPeople={
 townsfolk:{label:'Townsfolk',side:'civilian',skill:'untrained',bodies:['average','slight','wiry','heavy','big'],nerve:'shaky',
  kits:{unarmed:[{}],light:[{weapon:'kitchenknife'},{weapon:'hatchet'},{weapon:'staff'},{weapon:'pitchfork'}],
   armed:[{weapon:'pitchfork'},{weapon:'fellingaxe'},{weapon:'bill'},{weapon:'spear'},{weapon:'hatchet'}],
   heavy:[{weapon:'bill',harness:'jack'},{weapon:'spear',harness:'jack'},{weapon:'fellingaxe',harness:'jack'}]}},
 militia:{label:'Militia',side:'civilian',skill:'militia',bodies:['average','wiry','big','average'],nerve:'steady',
  kits:{unarmed:[{}],light:[{weapon:'spear'},{weapon:'staff'}],armed:[{weapon:'spear',harness:'jack'},{weapon:'bill',harness:'jack'},{weapon:'spear',harness:'jack',shield:'roundshield'}],
   heavy:[{weapon:'spear',harness:'mail',shield:'roundshield'},{weapon:'bill',harness:'mail'},{weapon:'armingsword',harness:'mail',shield:'heater'}]}},
 soldiers:{label:'Soldiers, out of rounds',side:'army',skill:'trained',bodies:['average','big','wiry'],nerve:'steady',
  kits:{unarmed:[{}],light:[{weapon:'combatknife'},{weapon:'etool'}],armed:[{weapon:'bayonet'},{weapon:'etool'},{weapon:'machete'}],
   heavy:[{weapon:'bayonet'},{weapon:'fireaxe'},{weapon:'halligan'}]}},
 menatarms:{label:'Men-at-arms',side:'army',skill:'manatarms',bodies:['average','big','heavy'],nerve:'steady',
  kits:{unarmed:[{}],light:[{weapon:'armingsword'},{weapon:'messer'}],armed:[{weapon:'armingsword',harness:'mail',shield:'heater'},{weapon:'poleaxe',harness:'mail'},{weapon:'spear',harness:'mail',shield:'roundshield'}],
   heavy:[{weapon:'poleaxe',harness:'transitional'},{weapon:'halberd',harness:'transitional'},{weapon:'armingsword',harness:'transitional',shield:'heater'}]}},
 knights:{label:'Knights',side:'army',skill:'knight',bodies:['big','average','heavy'],nerve:'cold',
  kits:{unarmed:[{}],light:[{weapon:'longsword'}],armed:[{weapon:'longsword',harness:'mail'},{weapon:'poleaxe',harness:'mail'}],
   heavy:[{weapon:'longsword',harness:'plate'},{weapon:'poleaxe',harness:'plate'},{weapon:'mace',harness:'plate',shield:'heater'}]}}
};
S.holdKits={unarmed:'Unarmed',light:'Lightly armed',armed:'Armed',heavy:'Heavy: the best they could have'};
/* the sidearm each people carry when they carry anything (EST): a rondel for men-at-arms and knights, a knife for the rest */
const SIDE     ={townsfolk:'kitchenknife',militia:'kitchenknife',soldiers:'combatknife',menatarms:'rondel',knights:'rondel'};
S.holdBand=function(spec     ){
 const p=PEOPLE[spec.people]||PEOPLE.townsfolk,kit=p.kits[spec.kit]||p.kits.armed,n=clamp(spec.n|0,1,60),out=[];
 for(let k=0;k<n;k++){const K=kit[k%kit.length];
  out.push(Object.assign({side:p.side,body:p.bodies[k%p.bodies.length],skill:spec.skill&&spec.skill!=='theirs'?spec.skill:p.skill,nerve:p.nerve,weapon:'fist'},K,
   spec.kit!=='unarmed'&&(spec.kit!=='light'||spec.people==='menatarms'||spec.people==='knights')?{sidearm:SIDE[spec.people]||'kitchenknife'}:{}));}
 return out;
};

/* ---- the places ------------------------------------------------------------------------------------------------------
   Each builds its ground on the battle (objects as the yard's are: battlefield.js object(x, y, w, d, h, material, hp)) and
   says where the band stands, which way it first faces, and where the dead come in. */
const PLACES     =S.holdPlaces={
 green:{label:'The village green',note:'An open green between four houses and a well. They can come from anywhere.',w:46,h:38,
  build(s     ){const w=46,h=38;for(const [x,y] of [[6,6],[w-6,6],[6,h-6],[w-6,h-6]])s.object(x,y,7,6,4.5,'wood',600);s.object(w/2+5,h/2+3,1.6,1.6,1,'brick',900);
   return{anchor:{x:w/2,y:h/2},front:{x:1,y:0},gates:[{x:2,y:h/2},{x:w-2,y:h/2},{x:w/2,y:2},{x:w/2,y:h-2},{x:3,y:3},{x:w-3,y:h-3},{x:w-3,y:3},{x:3,y:h-3}]};}},
 churchyard:{label:'The churchyard',note:'A low stone wall with a gate east and west, the church at your back and graves between. The dead come over the fields to the gates.',w:54,h:32,
  build(s     ){const o=7,w=40,h=32,t=.8,H=1.5,X=(x     )=>o+x;
   s.object(X(w/2),1,w,t,H,'brick',4000);s.object(X(w/2),h-1,w,t,H,'brick',4000);           // the south and north walls
   /* the west wall with its gate at y 7.5..10.5, the east with its gate at y 21.5..24.5 (3 m each, EST) */
   s.object(X(1),4.25,t,6.5,H,'brick',4000);s.object(X(1),20.75,t,20.5,H,'brick',4000);
   s.object(X(w-1),11.25,t,20.5,H,'brick',4000);s.object(X(w-1),27.75,t,6.5,H,'brick',4000);
   s.object(X(w/2),h-6.5,16,8,9,'brick',9000);                                               // the church
   for(const [x,y] of [[9,8],[12,12],[28,9],[31,13],[10,20],[30,19],[15,6],[26,6]])s.object(X(x),y,.5,1.8,.5,'brick',600);
   return{anchor:{x:X(w/2),y:h-12.5},front:{x:0,y:-1},gates:[{x:2.5,y:9},{x:o+w+4.5,y:23}],outside:true};}},
 court:{label:'The castle court',note:'High walls and one gate at the head of an approach. Whatever comes, comes up it and through the gate.',w:34,h:44,
  build(s     ){const w=34,o=14,h=30,t=1.5,H=7,Y=(y     )=>o+y;
   s.object(w/2,Y(h-1),w,t,H,'brick',20000);s.object(1,Y(h/2),t,h,H,'brick',20000);s.object(w-1,Y(h/2),t,h,H,'brick',20000);
   s.object(w/4-1,Y(1),w/2-2,t,H,'brick',20000);s.object(w*.75+1,Y(1),w/2-2,t,H,'brick',20000);   // the gate between them, 4 m
   s.object(w/2,Y(h-6),12,8,12,'brick',20000);                                                       // the keep
   s.object(w*.3,Y(h*.45),1.6,1.6,1,'brick',900);                                                    // the well
   return{anchor:{x:w/2,y:Y(h-12)},front:{x:0,y:-1},gates:[{x:w/2-6,y:3},{x:w/2,y:2.5},{x:w/2+6,y:3}],outside:true,
    choke:{x:w/2,y:Y(4.6),front:{x:0,y:-1},width:4,label:'the gate'}};}},
 bridge:{label:'The causeway',note:'A stone causeway four metres wide over a marsh that will not bear a man. They come from the far end.',w:70,h:16,
  build(s     ){const w=70,h=16;
   s.object(w/2,h/2-2.6,w,.6,1.2,'brick',20000);s.object(w/2,h/2+2.6,w,.6,1.2,'brick',20000);   // the parapets
   s.object(w/2,2.6,w,5.2,.25,'concrete',1e6);s.object(w/2,h-2.6,w,5.2,.25,'concrete',1e6);       // the marsh either side: it will not bear a man (EST)
   return{anchor:{x:16,y:h/2},front:{x:1,y:0},gates:[{x:w-2,y:h/2}]};}}
};
S.holdSettings=function(spec     ){
 const band=S.holdBand(spec.band||{people:'townsfolk',kit:'armed',n:8});
 const foe=spec.foe==='dead'||!spec.foe?null:S.holdBand(spec.foe);
 const first=foe||Array.from({length:Math.max(N.waves.min,Math.round(band.length*N.waves.first))},()=>({side:'walker',body:'average'}));
 return{duelYardCap:Math.max(8,band.length,first.length),mode:'skirmish',scenario:'duel',duelArms:'yard',squads:Math.max(3,Math.ceil(Math.max(band.length,first.length)/8)+1),mapSize:'small',
  timeOfDay:spec.timeOfDay||'day',weather:spec.weather||'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',
  biome:spec.biome||'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation'],
  duelYard:{a:band,b:first,slow:spec.slow||1},hold:{band:spec.band,foe:spec.foe||'dead',place:spec.place||'churchyard',
   /* (Outfix 6.7.6, S.holdAskModel: who decides when their best man wants out; only a spec that says so carries it) */
   ...(spec.decides&&S.holdAskModel&&S.holdAskModel.on===true?{decides:spec.decides}:{})}};
};

/* ---- dice ----------------------------------------------------------------------------------------------------------- */
P.hoRand=function(k     ){this._hoN=(this._hoN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,k|0,this._hoN);};

/* ---- setup: the place, the band, the first wave -------------------------------------------------------------------- */
const baseSetup=P.setup;
P.setup=function(){
 const r=baseSetup.apply(this,arguments);
 const st=S.settings||{};
 if(on()&&this.scenario==='duel'&&st.hold&&this.duelYard)this.holdSetup(st.hold);
 return r;
};
P.holdSetup=function(spec     ){
 /* (The Old Coast 7.0, K: S.coastRaiseModel, coast-raise.js) the place kind 'coast' is a window raised from the parish's
    plan: its size is the window's, and its build is the raise. Any other place, and every place with the switch off, as before. */
 const CO=spec.place==='coast'&&PLACES.coast&&PLACES.coast.of?PLACES.coast.of(this,spec):null;
 const PL=CO||spec.place!=='coast'&&PLACES[spec.place]||PLACES.churchyard;
 this.map={w:PL.w,h:PL.h};this.objects=[];this.buildings=[];this.zones=[];
 const G=PL.build(this);
 /* the ground the band takes: a band that knows its business (its mean skill trained or better) holds a choke point if the
    place has one (a gateway: as few can reach them at once as fill its width); the untrained gather where they stand */
 {const A0=this.units.filter((u     )=>u.team===0),ms=A0.reduce((a     ,u     )=>a+this.cqcSkillOf(u),0)/Math.max(1,A0.length);
  if(G.choke&&ms>=.4){G.anchor={x:G.choke.x,y:G.choke.y};G.front=G.choke.front;G.held=G.choke.label;}}
 this.objects.forEach((o     ,i     )=>o.id=i);this._indoorsIx=null;
 this.sectors=[{name:'THE HOLD',x:G.anchor.x,y:G.anchor.y,id:0,control:0,owner:-1,weight:1,contested:false}];
 /* (The Old Coast 7.0, K) a raised window keeps its own eye for the film (G.cinema); every other place, none */
 this.duelArena=null;this.duelCinema=G.cinema||null;this.duelGround=null;
 const A=this.units.filter((u     )=>u.team===0),B=this.units.filter((u     )=>u.team===1);
 /* the band in a loose block at its place, facing its front; each keeps that spot as home until he finds a better */
 const cols=Math.max(1,Math.ceil(Math.sqrt(A.length*1.6))),fx=G.front.x,fy=G.front.y,lx=-fy,ly=fx;
 A.forEach((u     ,k     )=>{const c=k%cols,r=Math.floor(k/cols),s=(c-(cols-1)/2)*1.4,b=-r*1.4;
  let x=clamp(G.anchor.x+lx*s+fx*b,2,PL.w-2),y=clamp(G.anchor.y+ly*s+fy*b,2,PL.h-2);
  const taken=(qx     ,qy     )=>A.some((o     )=>o!==u&&o._hs&&o._hs.t===-1&&Math.hypot(o.x-qx,o.y-qy)<.6);
  if(this.blocked&&this.blocked(x,y,.35)||taken(x,y)){let f=null;for(let rr=.5;rr<9&&!f;rr+=.5)for(let a=0;a<12&&!f;a++){const qx=clamp(x+DM().cos(a*.5236)*rr,1.5,PL.w-1.5),qy=clamp(y+DM().sin(a*.5236)*rr,1.5,PL.h-1.5);
   if(!(this.blocked&&this.blocked(qx,qy,.35))&&!taken(qx,qy))f={x:qx,y:qy};}if(f){x=f.x;y=f.y;}}
  u.x=x;u.y=y;u.angle=DM().atan2(fy,fx);u.path=[];u.goal=null;
  u._hs={t:-1,home:{x:u.x,y:u.y},x:u.x,y:u.y,why:null};});
 const foeBand=spec.foe&&spec.foe!=='dead';
 this.hold={spec,place:spec.place||'churchyard',G,wave:foeBand?0:1,nextAt:foeBand?Infinity:N.waves.every[0],born:B.length,killed:0,queue:[],
  men:{},log:[],over:null,foeBand,start:this.time,waveAt:[0],sensed:{scent:new Set(),heard:new Set(),followed:new Set()}};
 for(const u of A)this.hold.men[u.id]=ledger(this,u);
 /* the first wave (or the other band) at the gates: a band in a block at the far gate; the dead spread over them */
 const ahead=G.gates.reduce((b     ,g     )=>((g.x-G.anchor.x)*G.front.x+(g.y-G.anchor.y)*G.front.y)>((b.x-G.anchor.x)*G.front.x+(b.y-G.anchor.y)*G.front.y)?g:b,G.gates[0]);
 B.forEach((u     ,k     )=>{const g=foeBand?ahead:G.gates[k%G.gates.length],q=this.holdPlaceAt(g,k);u.x=q.x;u.y=q.y;u.path=[];u.goal=null;
  u.angle=DM().atan2(G.anchor.y-u.y,G.anchor.x-u.x);if(u.zombie)hz(u).lead={x:G.anchor.x,y:G.anchor.y,t:-99,w:0};});
 if(this.rebuildSpatial)this.rebuildSpatial();
 N.stats.waves++;
 if(G.held)this.log('THE HOLD','They take '+G.held+': '+G.choke.width+' m wide, as many of them as fill it can reach them at once.');
 this.log('THE HOLD',PL.label+'. '+A.length+' '+(PEOPLE[spec.band&&spec.band.people]||PEOPLE.townsfolk).label.toLowerCase()+' hold it'+(foeBand?' against '+B.length+' men.':' against the dead. The first of them: '+B.length+'.'));
};
/* a free spot about a gate, not inside a wall nor on the band */
P.holdPlaceAt=function(g     ,k     ){
 for(let i=0;i<24;i++){const a=this.hoRand(k+i)*6.283,r=1+this.hoRand(k*3+i)*(3+i*.25);
  const x=clamp(g.x+DM().cos(a)*r,1,this.map.w-1),y=clamp(g.y+DM().sin(a)*r,1,this.map.h-1);
  if(!(this.blocked&&this.blocked(x,y,.35)))return{x,y};}
 return{x:clamp(g.x,1,this.map.w-1),y:clamp(g.y,1,this.map.h-1)};
};

/* ---- the waves ------------------------------------------------------------------------------------------------------- */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 /* the battle's own ends (a side's strength gone, breaking) do not end a hold while the band stands: more are coming */
 const H=this.hold;
 if(H&&H.over)return r;
 if(H&&on()&&this.result&&!H.over&&!H.foeBand&&this.units.some((u     )=>u.team===0&&up(u))){this.result=null;this.endReason=null;}
 if(H&&on()&&!this.result)this.holdStep();
 return r;
};
P.holdStep=function(){
 const H=this.hold,t=this.time;
 if(H.foeBand)return;
 const dead=this.units.filter((u     )=>u.team===1&&u.zombie&&alive(u));
 /* the next wave: when this one is mostly down (a lull), or its time is up */
 if(t>=H.nextAt||dead.length+H.queue.length<=Math.max(1,Math.round(H.lastSize*N.waves.lull))&&t-H.waveAt[H.waveAt.length-1]>N.waves.clear){
  H.wave++;H.waveAt.push(t);
  const n=Math.min(N.waves.max,Math.round(Math.max(N.waves.min,(H.lastSize||this.units.filter((u     )=>u.team===0).length*N.waves.first)*N.waves.grow+N.waves.add)));
  H.lastSize=n;
  for(let i=0;i<n;i++){const k=H.born+i,rr=this.hoRand(k);
   const bOn=H.wave>=N.waves.brutes[0],kind=bOn&&rr<N.waves.brutes[1]?'brute':H.wave>=N.waves.runners[0]&&rr<(bOn?N.waves.brutes[1]:0)+N.waves.runners[1]?'runner':'walker';
   H.queue.push({kind,gate:H.G.gates[Math.floor(this.hoRand(k+7)*H.G.gates.length)],k});}
  H.born+=n;H.nextAt=t+N.waves.every[0]+this.hoRand(H.wave)*(N.waves.every[1]-N.waves.every[0]);
  if(hwOn())(H.wl||(H.wl={}))[H.wave]={n,at:t};
  this.log('WAVE '+H.wave,n+' of them'+(H.wave>=N.waves.runners[0]?', runners among them':'')+(H.wave>=N.waves.brutes[0]?', and big ones':'')+'.');
 }
 if(!H.lastSize)H.lastSize=dead.length;
 if(hwOn())this.holdReckon(dead);
 this.holdChatter();
 /* in a few at a time, at the gates, never on top of the band */
 let made=0;const band=this.units.filter((u     )=>u.team===0&&up(u));
 while(H.queue.length&&made<N.waves.perStep&&dead.length+made<N.waves.live){
  const q=H.queue[0],p=this.holdPlaceAt(q.gate,q.k);
  if(band.some((m     )=>Math.hypot(m.x-p.x,m.y-p.y)<8)){H.queue.push(H.queue.shift());break;}
  H.queue.shift();
  const sq=this.squads&&this.squads.find((s     )=>s.team===1),u=this.newInfantry(1,'RIFLE',sq?sq.key:'RED SIDE',p);
  if(S.duelYardArm)S.duelYardArm(this,u,{side:q.kind,body:['average','big','slight','heavy'][q.k%4]},1000+q.k);
  u.angle=DM().atan2(H.G.anchor.y-u.y,H.G.anchor.x-u.x);u.wave=H.wave;made++;N.stats.born++;
  hz(u).lead=null;
 }
 if(made&&this.rebuildSpatial)this.rebuildSpatial();
};
/* what the living give away without meaning to: talk and shouting (the untrained and the frightened more), breath after
   a fight, the rattle of armour as a man moves; kept as leads for the dead by their reach (sound-level.js), as a fight's are */
P.holdChatter=function(){
 const H=this.hold,C=N.sense.chatter,t=this.time;
 for(const u of this.units){
  if(u.team!==0||!up(u)||u.zombie)continue;
  const Z=u._hs||(u._hs={t:-1,home:{x:u.x,y:u.y},x:u.x,y:u.y,why:null});
  if(t<(Z.noiseAt||0))continue;
  Z.noiseAt=t+C.every[0]+this.hoRand(u.id*31+(Z.nN=(Z.nN|0)+1))*(C.every[1]-C.every[0]);
  const skill=this.cqcSkillOf(u),fear=this.meleeFear?this.meleeFear(u):0,moving=!!(u.path&&u.path.length),k=u.harness&&u.harness.key;
  /* the loudest of what he gives off now: a trained man keeps his voice down, a frightened one does not */
  let L=Math.max(fear>.4||skill<.2&&fear>.15?C.shout:skill<.35?C.talk:0,(u.fatigue||0)>.4?C.breath:0,moving&&(k==='plate'||k==='transitional')?C.plate:moving&&k==='mail'?C.mail:0);
  if(!(L>0))continue;
  const reach=this.soundReach?this.soundReach(L):20;
  (H.sounds||(H.sounds=[])).push({x:u.x,y:u.y,t,reach,worth:C.worth,kind:'living'});
  if(H.sounds.length>60)H.sounds.shift();
 }
};
/* the end: the band down; the dead never run out */
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 const H=this.hold;
 if(!H||!on()||H.foeBand)return baseResolve.apply(this,arguments);
 if(H.over)return;
 const band=this.units.filter((u     )=>u.team===0);
 if(!band.some(up)){
  this.holdSample();const T=this.holdTally(),sec=Math.round(T.time);
  /* Reckoning 6.7.2: away, with some of them out, is not a hold that fell */
  if(H.away&&!H.away.keep&&T.away>0){this.result='DRAW';
   this.endReason='Got away after wave '+H.away.wave+' with '+T.away+' of '+T.of+'; they put down '+T.killed+' of them.';}
  else{this.result='DEFEAT';
  this.endReason='The hold fell in wave '+H.wave+', after '+Math.floor(sec/60)+' min '+(sec%60)+' s. They put down '+T.killed+' of them.'+(H.away&&H.away.keep?' They had fallen back to the keep in wave '+H.away.wave+'.':'');}
  H.over={t:this.time,wave:H.wave};
 }
};

/* ---- the infected's senses (FICTION; what they sense and how far, EST) --------------------------------------------- */
function hz(u     ){return u._hz||(u._hz={lead:null,scentAt:-99,cast:1,routeAt:-99,route:null,since:0});}
/* what this one can smell of the living from here: the strongest plume it stands in, and where its source is */
P.hzSmell=function(u     ){
 const T=S.zombieTypes&&S.zombieTypes[u.zombie]||{},R0=N.sense.smell[u.zombie]||40,W=this.wind||{x:0,y:0,speed:0};
 const ws=Math.hypot(W.x||0,W.y||0),wx=ws>.05?W.x/ws:0,wy=ws>.05?W.y/ws:0,still=ws<N.sense.calm;
 let best=null,bw=0;
 for(const m of this.units){
  if(m.team!==0||!up(m)||m.zombie)continue;
  const bleed=m.vitals&&m.vitals.bleed>.0015,R=R0*(bleed?N.sense.blood:1);
  const dx=u.x-m.x,dy=u.y-m.y,d=Math.hypot(dx,dy);if(d>R||d<.5)continue;
  let w;
  if(still)w=d<R*.25?1-d/(R*.25):0;                       // still air: a scent pools round him, a few metres
  else{const along=dx*wx+dy*wy;if(along<=0)continue;      // upwind of him: nothing reaches it
   const across=Math.abs(dx*wy-dy*wx),half=1+along*N.sense.plume;
   w=across<half?(1-along/R)*(1-across/half):0;}
  if(w>bw){bw=w;best=m;}
 }
 void T;
 return best?{m:best,w:bw}:null;
};
/* what the living sound like, as the dead hear it: kept as leads, by what it was and how loud */
const baseSoundEvent=P.soundEvent;
if(baseSoundEvent)P.soundEvent=function(kind     ,x     ,y     ,opts     ){
 const r=baseSoundEvent.apply(this,arguments);
 if(this.hold&&on()&&opts&&opts.L1>0){
  const k=kind;
  const worth=N.sense[k]!=null?N.sense[k]:kind==='weapon'?N.sense.steel:.3;
  const reach=this.soundReach?this.soundReach(opts.L1):60;
  (this.hold.sounds||(this.hold.sounds=[])).push({x,y,t:this.time,reach,worth,kind});
  if(this.hold.sounds.length>40)this.hold.sounds.shift();
 }
 return r;
};
/* the strongest lead it has: a sound of the living it heard, others of its kind going somewhere, where it last had them */
P.hzLead=function(u     ){
 const Z=hz(u),t=this.time,Hs=this.hold.sounds||[];
 let best=Z.lead&&t-Z.lead.t<N.sense.search?{x:Z.lead.x,y:Z.lead.y,w:Z.lead.w*(1-(t-Z.lead.t)/N.sense.search),why:Z.lead.why||'search'}:null;
 for(const s of Hs){if(t-s.t>N.sense.heard)continue;const d=Math.hypot(s.x-u.x,s.y-u.y);if(d>s.reach)continue;
  const w=s.worth*(1-(t-s.t)/N.sense.heard)*(1-d/s.reach*.5);
  if(s.worth>=.5&&(!best||w>best.w)){best={x:s.x,y:s.y,w,why:'heard'};}}
 /* others of its kind going somewhere with purpose, within sight of it */
 let fx=0,fy=0,fn=0;
 for(const o of this.units){if(o===u||!o.zombie||!alive(o)||o.team!==u.team)continue;const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>N.sense.follow)continue;
  const oz=o._hz;if(!(o.intent==='Hunting survivor'||oz&&oz.purpose&&t-oz.purpose<3))continue;
  const p=o.path&&o.path[0];if(p){fx+=p.x-o.x;fy+=p.y-o.y;fn++;}}
 if(fn&&(!best||best.w<.35)){const l=Math.hypot(fx,fy)||1;best={x:u.x+fx/l*6,y:u.y+fy/l*6,w:.35,why:'follow'};N.stats.followed++;}
 return best;
};
/* where it goes when it cannot see them */
P.hzSense=function(u     ){
 const Z=hz(u),t=this.time;
 const s=this.hzSmell(u);
 let goal=null,why=null;
 if(s){
  /* upwind along the plume to its source, casting across it when the scent is faint, as a hound works a line */
  const W=this.wind||{x:0,y:0},ws=Math.hypot(W.x||0,W.y||0);
  if(ws>=N.sense.calm){const wx=-W.x/ws,wy=-W.y/ws;if(s.w<.35&&t-Z.scentAt>1.2){Z.cast=-Z.cast;Z.scentAt=t;}
   const cx=-wy*Z.cast*(s.w<.35?.8:.15),cy=wx*Z.cast*(s.w<.35?.8:.15);goal={x:u.x+(wx+cx)*4,y:u.y+(wy+cy)*4};}
  else goal={x:s.m.x,y:s.m.y};
  why='On the scent of the living';Z.lead={x:s.m.x,y:s.m.y,t,w:.8,why:'search'};N.stats.scent++;
 }else{
  const L=this.hzLead(u);
  if(L){goal={x:L.x,y:L.y};why=L.why==='heard'?'Drawn by the sound of a fight':L.why==='follow'?'Going with the others':'Searching where it had them';
   if(L.why==='heard'){N.stats.heard++;Z.lead={x:L.x,y:L.y,t,w:L.w,why:'search'};}else if(L.why==='search')N.stats.searched++;}
 }
 if(!goal){
  /* nothing to go on: it drifts, a slow walk whose heading wanders, now and then standing still (EST) */
  const W=N.sense.wander;if(t-(Z.wAt||-99)>W.every){Z.wAt=t;Z.wa=(Z.wa==null?this.hoRand(u.id*7)*6.283:Z.wa)+(this.hoRand(u.id*13+Math.floor(t))-.5)*2*W.turn;}
  const a=Z.wa||0,x=clamp(u.x+DM().cos(a)*2,1.5,this.map.w-1.5),y=clamp(u.y+DM().sin(a)*2,1.5,this.map.h-1.5);
  if(this.blocked&&this.blocked(x,y,.4)){Z.wa=(Z.wa||0)+Math.PI*.6;u.path=[];u.intent='Standing, listening';return;}
  u.intent='Wandering';this.hordeSteer(u,x,y,.4);return;}
 if(why!=='Going with the others')Z.purpose=t;          // only one onto something leads the others
 if(why==='On the scent of the living')this.hold.sensed.scent.add(u.id);else if(why==='Drawn by the sound of a fight')this.hold.sensed.heard.add(u.id);else if(why==='Going with the others')this.hold.sensed.followed.add(u.id);
 /* round a wall it cannot see over: by the route-finder, every few seconds, not by tearing at stone with its hands */
 const blocked=this.ray?!!this.ray({x:u.x,y:u.y,z:1.2},{x:goal.x,y:goal.y,z:1.2}):false;
 if(blocked&&this.pathTo){
  if(t-Z.routeAt>N.sense.route||!Z.route||!Z.route.length){Z.routeAt=t;Z.route=this.pathTo(u,{x:goal.x,y:goal.y})||null;N.stats.routed++;}
  if(Z.route&&Z.route.length){while(Z.route.length>1&&Math.hypot(Z.route[0].x-u.x,Z.route[0].y-u.y)<1)Z.route.shift();
   u.intent=why;this.hordeSteer(u,Z.route[0].x,Z.route[0].y,.3);return;}
 }
 u.intent=why;this.hordeSteer(u,goal.x,goal.y,.6);
};
const baseHordeThink=P.hordeThink;
if(baseHordeThink)P.hordeThink=function(u     ){
 if(!this.hold||!on()||!u||!u.zombie)return baseHordeThink.apply(this,arguments);
 u.intent=null;
 const was=this.hqs;this.hqs=null;           // no lure: they find the living by their senses
 try{baseHordeThink.apply(this,arguments);}finally{this.hqs=was;}
 if(!alive(u)||u.intent==='Hunting survivor'||u.intent==='Attacking survivor'||this.time<(u.staggerUntil||0))return;
 this.hzSense(u);
};

/* ---- stations ------------------------------------------------------------------------------------------------------- */
function reachOf(sim     ,u     ){const k=sim.meleeObjOf?sim.meleeObjOf(u):null,o=k&&S.meleeObjects[k];
 const tech=!o?'punch':o.phys.point&&(!o.phys.edge||o.kind==='polearm'||o.kind==='knife')?'thrust':'swing',d=sim.meleeDerive?sim.meleeDerive(u,k,tech):null;return d?d.reach:.8;}
/* the room his weapon's sweep needs across his front (m): a swing the object and his arm, a thrust little */
function sweepOf(sim     ,u     ){const k=sim.meleeObjOf?sim.meleeObjOf(u):null,o=k&&S.meleeObjects[k];if(!o)return .7;
 const W=S.meleeWayOf&&S.meleeWayOf[k];if(W&&W.tech==='thrust'||o.kind==='polearm'||o.kind==='knife')return .65;return Math.min(2.2,.55+o.phys.L*.9);}
P.holdStation=function(u     ){
 const H=this.hold,SN=N.station,t=this.time,Z=u._hs||(u._hs={t:-1,home:{x:u.x,y:u.y},x:u.x,y:u.y,why:null});
 if(t-Z.t<SN.every&&Z.why)return Z;
 Z.t=t;N.stats.stations++;
 const D=DM(),mates       =[],foes       =[];
 for(const v of this.units){if(v===u||!up(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>SN.range)continue;(v.team===u.team?mates:foes).push(v);}
 const skill=this.cqcSkillOf(u),fear=this.meleeFear?this.meleeFear(u):0,R=sweepOf(this,u),reach=reachOf(this,u);
 const spent=clamp(u.fatigue||0,0,1),hurt=u.vitals?clamp((u.vitals.arms||0)+(u.vitals.legs||0)+(u.vitals.chest||0),0,1):0;
 const long=(()=>{const k=this.meleeObjOf?this.meleeObjOf(u):null,o=k&&S.meleeObjects[k];return!!(o&&o.phys.L>1.6);})();
 const free=(x     ,y     )=>!(this.blocked&&this.blocked(x,y,.3));
 const cost     =(x     ,y     )=>{
  let c=0;
  /* the sides open to them: eight sectors, each closed by a mate at his shoulder or a wall at his back */
  const sec=new Float64Array(8),shut=new Uint8Array(8);
  for(const f of foes){const dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy);if(d>SN.threat)continue;const k=((Math.round(D.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;sec[k]+=1/(.5+d);}
  for(const m of mates){const dx=m.x-x,dy=m.y-y,d=Math.hypot(dx,dy);if(d>SN.guard||d<.2)continue;shut[((Math.round(D.atan2(dy,dx)/(Math.PI/4))%8)+8)%8]=1;}
  for(let k=0;k<8;k++){if(shut[k])continue;const a=k*Math.PI/4;if(!free(x+D.cos(a)*SN.wall,y+D.sin(a)*SN.wall))shut[k]=1;}
  let open=0;for(let k=0;k<8;k++)if(!shut[k])open+=sec[k];
  /* open sides cost every man the same (they are as dangerous to a master as to anyone); fear makes them feel worse */
  c+=open*(1.5+fear);
  /* room to swing: his weapon's sweep against the men beside him (a trained man knows the interval; the untrained hardly) */
  /* the interval: knowing it is skill, and it never outweighs a covered flank (review of the spread: masters had spread
     themselves thin for elbow room and were surrounded) */
  for(const m of mates){const d=Math.hypot(m.x-x,m.y-y);if(d<R)c+=(R-d)/R*(.2+1.0*skill);}
  /* left alone (the untrained and the frightened feel it most) */
  let nm=Infinity;for(const m of mates)nm=Math.min(nm,Math.hypot(m.x-x,m.y-y));
  if(mates.length&&nm>SN.alone)c+=(nm-SN.alone)*(.3+.6*(1-skill)+fear);
  /* the nearest of them: a spear wants a man in front of it to fight over; spent or hurt, he wants one between them */
  let nf=null,nd=Infinity;for(const f of foes){const d=Math.hypot(f.x-x,f.y-y);if(d<nd){nd=d;nf=f;}}
  if(nf){
   const screened     =mates.some(m=>{const a=Math.hypot(m.x-x,m.y-y),b=Math.hypot(nf.x-m.x,nf.y-m.y);return a<1.6&&b<nd-.3;});
   if(long&&skill>=.25)c+=screened?-.6:(nd<reach*.6?.8:0);
   if(spent>SN.spent||hurt>.3)c+=screened?-(spent+hurt):(spent+hurt)*1.5;
   if(nd<.6)c+=1;
  }
  /* home: where he stood when it began (the place the band chose) */
  c+=SN.home*Math.hypot(x-Z.home.x,y-Z.home.y);
  return c;
 };
 let best={x:u.x,y:u.y,c:cost(u.x,u.y)};
 for(const s of SN.steps)for(let k=0;k<8;k++){const a=k*Math.PI/4+(s>.9?Math.PI/8:0),x=u.x+D.cos(a)*s,y=u.y+D.sin(a)*s;
  if(x<1||y<1||x>this.map.w-1||y>this.map.h-1||!free(x,y))continue;const c=cost(x,y);if(c<best.c-.05)best={x,y,c};}
 const moved=Math.hypot(best.x-u.x,best.y-u.y)>.2;
 Z.x=best.x;Z.y=best.y;
 Z.why=!foes.length?'Holding his place':!moved?'Holding his ground':spent>SN.spent?'Spent: giving way to a fresh man':long?'His spear over a mate\'s shoulder':'Closing up, his flank covered';
 if(moved){N.stats.moves++;if(spent>SN.spent)N.stats.rotations++;}
 return Z;
};
const baseHands=P.handToHand;
P.handToHand=function(u     ){
 const H=this.hold;
 if(!H||!on()||!u||u.zombie||u.team!==0||!up(u))return baseHands.apply(this,arguments);
 /* what is within a pace or two of him he fights (the contact engine's blows, the men's footwork) */
 let nf=null,nd=Infinity;for(const v of this.units){if(v.team===u.team||!up(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<nd){nd=d;nf=v;}}
 const reach=reachOf(this,u);
 if(nf&&nd<=reach+.6){
  if(u._mmStep)return baseHands.apply(this,arguments);
  u.angle=DM().atan2(nf.y-u.y,nf.x-u.x);u.posture='stand';u.path=[];u.intent='Fighting where he stands';
  if(H.foeBand&&!nf.zombie)return baseHands.apply(this,arguments);
  return true;
 }
 /* Reckoning 6.7.2: breaking away, the rearguard at the gap and the rest out by the way out */
 if(H.away&&!H.away.keep&&hwOn()&&this.holdAwayMan(u,nf,nd))return true;
 /* else his station */
 const Z=this.holdStation(u);
 if(nf&&nd<8)u.angle=DM().atan2(nf.y-u.y,nf.x-u.x);
 if(Math.hypot(Z.x-u.x,Z.y-u.y)>.2){u.path=[{x:Z.x,y:Z.y}];u.goal={x:Z.x,y:Z.y};u.slotPace='walk';}else u.path=[];
 u.intent=Z.why;u.posture='stand';
 return true;
};

/* ---- the way out (Reckoning 6.7.2, S.holdWayOutModel) -----------------------------------------------------------------
   The Hold was endless by design and its tally the time held: a band fought on its spot until the last man went down,
   however plainly the next wave would finish it. A band has a man it looks to, and he reads the waves: how many came in
   the last and how many of his went down to it, the growth he has seen (the next = this one x what it grew by), and so
   how many he will have standing after what is in front of them and the next one. When that is under half of those standing now, and there is a way
   out, they break away. Reading waves is judgement, not swordsmanship: the man is the one with the most training,
   discipline and composure (the outbreak leader's measure), and below 0.45 of it he reads only the wave in front of him
   and no growth, waits for nothing (he goes mid-wave) and takes longer to make up his mind (3 + 12 (1 - q) s; the
   experienced man waits for the lull unless there will be nobody left).
   The ways out are the places' own: the near end of the causeway; the churchyard gate with the fewest of them at it,
   and the fields beyond; the gap at the edge of the green with the fewest; the castle court has none, and the band falls
   back to the face of the keep. The freshest good men hold the gap (as many as its width takes swings to fill), the rest
   go, fighting what reaches them and running when one behind gains, and the rearguard follows once the others are ten
   metres past it. At the edge a man is away. The end is a draw: they got away, so many of so many, after wave N. */
const hq=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;if(!p)return .3;const sk=p.skills||{},tr=p.traits||{};
 return clamp(((p.training??.3)+(sk.discipline??tr.discipline??.3)+(sk.composure??tr.composure??.3))/3,0,1);};
S.holdQuality=hq;
P.holdReckon=function(dead     ){
 const H=this.hold,t=this.time;
 if(H.foeBand||H.over||t-(H.rkAt??-9)<1)return;
 H.rkAt=t;
 if(H.away){if(!H.away.keep)this.holdAwayStep();return;}
 const band=this.units.filter((u     )=>u.team===0&&up(u));if(!band.length)return;
 let lead=null,q=-1;for(const u of band){const v=hq(this,u);if(v>q+1e-9||v>q-1e-9&&lead&&u.id<lead.id){q=v;lead=u;}}
 const wl=H.wl||(H.wl={});if(!wl[1])wl[1]={n:H.born,at:H.start};
 const w=H.wave,cur=wl[w];if(!cur)return;
 const downIn=(k     )=>{let n=0;for(const L of Object.values     (H.men))if(L.downAt!=null&&L.wave===k)n++;return n;};
 const prev=H.wl[w-1],wise=q>=HW.judge;
 /* his losses: the men down in the waves he reads, and the men he can see in their hands now */
 let held=0;if(this.gripsOn)for(const u of band)if(this.gripsOn(u).some((g     )=>g&&g.held===u.id))held++;
 const n=cur.n+(wise&&prev?prev.n:0),down=downIn(w)+(wise&&prev?downIn(w-1):0)+held;
 /* what is in front of them now (on the ground and still coming in), and the next wave as he reckons it */
 const rem=dead.length+H.queue.length;
 const l=down/Math.max(1,n),g=wise&&prev?cur.n/Math.max(1,prev.n):1,K=band.length,Kp=K-l*(rem+cur.n*g);
 H.rk={q:Math.round(q*100)/100,K,Kp:Math.round(Kp*10)/10,l:Math.round(l*100)/100,g:Math.round(g*100)/100,by:lead.id};
 /* (Fixes 6.7.6 review, holdAskModel: what he read, as he read it: the second wave only when there was one, and his own
    judgement, not one taken again from the rounded q) */
 if(HA.on===true){H.rk.wise=wise;H.rk.two=!!(wise&&prev);}
 /* (S.holdAskModel, Fixes 6.7.6 review) The ask is his deliberation said aloud: it shows from the moment he starts to
    make up his mind and runs out when he would have gone unasked, so a watcher who does not answer loses nothing to it
    (an ask of its own eight seconds after his deliberation had them break away late, and two to four more men down in
    most of the holds tried). HOLD ON or BREAK AWAY before then decides it; things getting better withdraws it. */
 const asks=HA.on===true&&!!(H.spec&&H.spec.decides==='player');
 if(H.ask&&!asks){if(t>=H.ask.actAt){H.ask=null;this.holdAwayStart(lead,'he');}return;}
 const way=H.place!=='court'||!H.keepDone;
 const want=way&&Kp<HW.half*K&&(H.pressedKp==null||Kp<H.pressedKp-1);
 if(!want){H.awayBad=null;if(asks&&H.ask){H.ask=null;this.log('THE HOLD','They hold: it looks better.');}return;}
 /* the experienced man waits for the lull, unless there will be nobody to wait for it */
 const lull=dead.length+H.queue.length<=Math.max(1,Math.round(H.lastSize*N.waves.lull));
 if(wise&&!lull&&Kp>=1)return;
 const lag=HW.lag[0]+HW.lag[1]*(1-q);
 if(H.awayBad==null){H.awayBad=t;
  if(asks){const p=this.ensurePerson?this.ensurePerson(lead):null;H.ask={at:t,actAt:t+lag,by:lead.id};HW.stats.asks=(HW.stats.asks||0)+1;
   this.log('THE HOLD',(p&&p.name||'Their best man')+' wants to break away: about '+Math.max(0,Math.round(Kp))+' of '+K+' left after the next wave. (BREAK AWAY in '+Math.round(lag)+' s unless HOLD ON.)');}
  return;}
 if(asks&&H.ask){H.ask.actAt=H.awayBad+lag;H.ask.by=lead.id;}
 if(t-H.awayBad<lag)return;
 H.awayBad=null;
 if(asks){H.ask=null;this.holdAwayStart(lead,'he');return;}
 const p=this.ensurePerson?this.ensurePerson(lead):null;
 if(H.spec&&H.spec.decides==='player'){H.ask={at:t,actAt:t+HW.ask,by:lead.id};
  this.log('THE HOLD',(p&&p.name||'Their best man')+' wants to break away: about '+Math.max(0,Math.round(Kp))+' of '+K+' left after the next wave. (BREAK AWAY in '+HW.ask+' s unless HOLD ON.)');return;}
 this.holdAwayStart(lead,'he');
};
/* HOLD ON, BREAK AWAY: the player's answers (hold-ui.js). */
P.holdAnswer=function(kind     ){
 const H=this.hold;if(!H||!hwOn()||H.foeBand||H.over||H.away&&!H.away.keep)return false;
 /* (holdAskModel: HOLD ON ends his deliberation too, so it starts again from nothing if it gets worse) */
 if(kind==='hold'){H.pressedKp=H.rk?H.rk.Kp:null;H.ask=null;if(S.holdAskModel&&S.holdAskModel.on===true)H.awayBad=null;this.log('THE HOLD','They hold on.');return true;}
 if(kind==='away'&&!H.away){H.ask=null;const lead=H.rk?this.entity(H.rk.by):null;this.holdAwayStart(lead,'player');return true;}
 return false;
};
P.holdAwayStart=function(lead     ,by     ){
 const H=this.hold,t=this.time,G=H.G,W=this.map.w;
 const band=this.units.filter((u     )=>u.team===0&&up(u));if(!band.length)return;
 const who=lead&&this.ensurePerson?this.ensurePerson(lead).name:'They';
 HW.stats.away++;
 if(H.place==='court'){
  /* no postern: back to the face of the keep, and fight there */
  H.away={at:t,wave:H.wave,keep:true,by};H.keepDone=true;HW.stats.keep++;
  const face=G.anchor.y+5.5;
  band.forEach((u     ,i     )=>{if(u._hs){u._hs.home={x:clamp(W/2-5+(i%8)*1.4,2,W-2),y:face+Math.floor(i/8)*1.3};u._hs.t=-1;}});
  this.log('THE HOLD',(by==='player'?'They':who+': they')+' fall back to the keep.');
  return;
 }
 const {to,gap,via,label,rear}=this.holdWayPlan(band);
 H.away={at:t,wave:H.wave,to,gap,via,label,rear,rearGo:rear.size===0,passed:new Set(),by};
 this.log('THE HOLD',(by==='player'?'Break away':who+': we cannot hold the next one. Break away')+' by '+label+(rear.size?'; '+rear.size+' hold the gap behind them':'')+'.');
};
/* The way out a place has and the men who would hold it behind the rest, as things stand (pure: holdAwayStart takes it
   when they go, and the leader's ask, below, says it before they do). Not for the court, which has none. */
P.holdWayPlan=function(band     ){
 const H=this.hold,G=H.G,W=this.map.w,Hh=this.map.h;
 const deadAt=(p     ,r     )=>{let n=0;for(const z of this.units)if(z.team!==0&&alive(z)&&Math.hypot(z.x-p.x,z.y-p.y)<r)n++;return n;};
 let to,gap,via=null,width,label;
 if(H.place==='bridge'){to={x:HW.edge+.2,y:Hh/2};gap={x:G.anchor.x,y:G.anchor.y};width=5.2;label='the near end of the causeway';}
 else if(H.place==='churchyard'){
  const gates=[{x:8,y:9,out:{x:HW.edge+.2,y:9},label:'the west gate'},{x:46,y:23,out:{x:W-HW.edge-.2,y:23},label:'the east gate'}];
  gates.sort((a,b)=>deadAt(a,15)-deadAt(b,15)||Math.hypot(a.x-G.anchor.x,a.y-G.anchor.y)-Math.hypot(b.x-G.anchor.x,b.y-G.anchor.y));
  const g=gates[0];via={x:g.x,y:g.y};gap=via;to=g.out;width=3;label=g.label;
 }else if(G.exits&&G.exits.length){
  /* (The Old Coast 7.0, K) a raised window's ways out are where its roads leave it: the one with the fewest of them
     about it, then the nearest; the rearguard holds the band's ground behind the rest */
  const ex=G.exits.map((e     )=>({x:clamp(e.x,HW.edge+.2,W-HW.edge-.2),y:clamp(e.y,HW.edge+.2,Hh-HW.edge-.2),label:e.label||'the road',width:e.width||4}));
  ex.sort((a     ,b     )=>deadAt(a,15)-deadAt(b,15)||Math.hypot(a.x-G.anchor.x,a.y-G.anchor.y)-Math.hypot(b.x-G.anchor.x,b.y-G.anchor.y));
  to={x:ex[0].x,y:ex[0].y};gap={x:G.anchor.x,y:G.anchor.y};width=ex[0].width;label=ex[0].label;
 }else{
  const gaps=[{x:W/2,y:HW.edge+.2},{x:W/2,y:Hh-HW.edge-.2},{x:HW.edge+.2,y:Hh/2},{x:W-HW.edge-.2,y:Hh/2}];
  gaps.sort((a,b)=>deadAt(a,15)-deadAt(b,15)||Math.hypot(a.x-G.anchor.x,a.y-G.anchor.y)-Math.hypot(b.x-G.anchor.x,b.y-G.anchor.y));
  to=gaps[0];gap={x:G.anchor.x,y:G.anchor.y};width=4;label='the gap between the houses';
 }
 /* the rearguard: as many of the freshest good men as the gap's width takes swings to fill, never half the band */
 const ranked=band.slice().sort((a     ,b     )=>this.cqcSkillOf(b)*(1-(b.fatigue||0))-this.cqcSkillOf(a)*(1-(a.fatigue||0))||a.id-b.id);
 const nR=clamp(Math.ceil(width/Math.max(.6,sweepOf(this,ranked[0]))),1,Math.max(1,Math.floor(band.length/2)));
 const rear=band.length>1?new Set(ranked.slice(0,nR).map((u     )=>u.id)):new Set();
 return{to,gap,via,width,label,rear};
};

/* ---- the leader asks (Outfix 6.7.6, S.holdAskModel) --------------------------------------------------------------------
   6.7.2 gave the Hold BREAK AWAY and HOLD ON and the line "HE WANTS TO BREAK AWAY · N S", and the ask itself only for a
   hold whose spec says the player decides (spec.decides 'player'), which nothing set: in the page their best man broke
   away on his own and HOLD ON never showed. With this on, the Hold's screen launches its holds with the player deciding
   (hold-ui.js), so he asks, as the outbreak's leader does under the player's reins (reckon.js; outbreak-ui.js), and the
   screen shows the ask: who he is and why they look to him, what he reckons in his own numbers (as he believes them, not
   the truth: the wave he reads, the growth he has seen, his losses a head of them), how many he expects to have after
   the next one, the way out and who he would leave holding it, the countdown, and the two answers. A hold without the
   spec, headless or a test, is as before; the step is unchanged (holdAskWords reads, it writes nothing). Under HOLD ON he
   asks again only when it is clearly worse (holdReckon's pressedKp, as before). */
const HA=S.holdAskModel||(S.holdAskModel={on:true});
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('holdAskModel'))L.push('holdAskModel');}
const nameOf=(sim     ,u     )=>{const p=u&&sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name||'Their best man';};
const lastName=(n     )=>String(n||'').split(' ').slice(-1)[0];
/* his three, in a word each, from the same measures holdQuality takes */
function judgeWords(sim     ,u     ){
 const p=sim.ensurePerson?sim.ensurePerson(u):null;if(!p)return[];
 const sk=p.skills||{},tr=p.traits||{},T=p.training??.3,Dc=sk.discipline??tr.discipline??.3,Cm=sk.composure??tr.composure??.3;
 return[T>=.75?'well trained':T>=.5?'trained':T>=.3?'a little drill':'never trained',Dc>=.65?'disciplined':Dc>=.4?'steady in his orders':'loose',
  Cm>=.65?'cool':Cm>=.4?'steady':'shaken easily'];
}
const NUM=['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const say=(n     )=>{n=Math.max(0,Math.round(n));return n<NUM.length?NUM[n]:String(n);};
P.holdAskWords=function(){
 const H=this.hold;if(!H||!H.ask||!H.rk||HA.on!==true)return null;
 const R=H.rk,lead=this.entity?this.entity(H.ask.by):null,band=this.units.filter((u     )=>u.team===0&&up(u));
 const spent=band.filter((u     )=>(u.fatigue||0)>=N.station.spent).length,hurt=band.filter((u     )=>u.wounds&&u.wounds.length).length;
 const dead=this.units.filter((u     )=>u.team===1&&u.zombie&&alive(u)).length,front=dead+H.queue.length;
 /* his judgement as he made it (holdReckon's own flag; R.q is rounded), and two waves only when he had two to read */
 const cur=H.wl&&H.wl[H.wave],wise=R.wise!=null?R.wise:R.q>=HW.judge,two=R.two!=null?R.two:wise,next=cur?cur.n*(wise?R.g:1):0;
 const fast=H.wave+1>=N.waves.brutes[0]?', runners and big ones among them':H.wave+1>=N.waves.runners[0]?', runners among them':'';
 const per=R.l>0?Math.round(1/R.l):null;
 const way=H.place==='court'?{label:'the face of the keep',rear:new Set()}:this.holdWayPlan(band);
 const me=lead&&way.rear.has(lead.id),rear=[...way.rear].filter(id=>!lead||id!==lead.id).map(id=>lastName(nameOf(this,this.entity(id)))).concat(me?['I']:[]);
 const lines=[
  say(R.K).replace(/^./,c=>c.toUpperCase())+' of us on our feet'+(spent?', '+say(spent)+' spent':'')+(hurt?', '+say(hurt)+' hurt':'')+'.',
  'About '+say(front)+' of them still in front of us'+(next?', and the next lot I make about '+say(next)+(wise&&R.g>1.05?' (they come bigger each time)':'')+fast:'')+'.',
  (per?'We have lost a man for every '+say(per)+' of them'+(two?' these two waves':' this wave'):'We have lost nobody to them yet')+': after the next one I reckon '+(R.Kp<.5?'none of us left standing':'about '+say(R.Kp)+' of us left')+'.',
  H.place==='court'?'There is no way out of the court: we fall back to the face of the keep and fight there.':
   'We go by '+way.label+(rear.length?'; '+rear.join(', ').replace(/, ([^,]*)$/,' and $1')+(rear.length===1&&rear[0]!=='I'?' holds':' hold')+' it behind the rest.':'.')
 ];
 return{who:nameOf(this,lead),why:judgeWords(this,lead),q:R.q,wise,lines,left:Math.max(0,Math.ceil(H.ask.actAt-this.time)),keep:H.place==='court'};
};
P.holdAwayStep=function(){
 const H=this.hold,A=H.away;if(A.rearGo)return;
 const others=this.units.filter((u     )=>u.team===0&&up(u)&&!A.rear.has(u.id));
 const dg=Math.hypot(A.gap.x-A.to.x,A.gap.y-A.to.y);
 if(others.every((u     )=>Math.hypot(u.x-A.gap.x,u.y-A.gap.y)>=HW.past&&Math.hypot(u.x-A.to.x,u.y-A.to.y)<dg)){A.rearGo=true;this.log('THE HOLD','The rearguard comes away.');}
};
/* One man of a band breaking away (handToHand, after what is in his reach). */
P.holdAwayMan=function(u     ,nf     ,nd     ){
 const A=this.hold.away;
 if(A.rear.has(u.id)&&!A.rearGo){
  const k=[...A.rear].indexOf(u.id),side=(k-(A.rear.size-1)/2)*1.2,fx=-(A.to.x-A.gap.x),fy=-(A.to.y-A.gap.y),fl=Math.hypot(fx,fy)||1;
  const p={x:clamp(A.gap.x-fy/fl*side,1.5,this.map.w-1.5),y:clamp(A.gap.y+fx/fl*side,1.5,this.map.h-1.5)};
  u.path=Math.hypot(p.x-u.x,p.y-u.y)>.4?[p]:[];u.goal=p;u.slotPace='walk';u.posture='stand';
  if(nf&&nd<10)u.angle=DM().atan2(nf.y-u.y,nf.x-u.x);
  u.intent='The rearguard: holding '+A.label;
  return true;
 }
 if(Math.hypot(u.x-A.to.x,u.y-A.to.y)<HW.edge){
  u.lifted=true;u.editorRemoved=true;u.alive=false;u.path=[];u.goal=null;u.intent='Away';HW.stats.out++;
  return true;
 }
 if(A.via&&!A.passed.has(u.id)&&Math.hypot(u.x-A.via.x,u.y-A.via.y)<1.6)A.passed.add(u.id);
 const goal=A.via&&!A.passed.has(u.id)?A.via:A.to;
 /* one behind him and gaining: he runs */
 const run=!!(nf&&nd<5&&(nf._speed||0)>.6);
 u.path=[{x:goal.x,y:goal.y}];u.goal={x:goal.x,y:goal.y};u.slotPace=run?'run':'walk';u.posture='stand';
 u.intent=run?'Getting away: one of them close behind':'Breaking away by '+A.label;
 return true;
};

/* ---- no breaking off (reorganisation's check reads the dead as a beaten side) ---------------------------------------- */
const baseBreakOff=P.checkBreakOff;
if(baseBreakOff)P.checkBreakOff=function(){if(this.hold&&on()&&!this.hold.foeBand)return;return baseBreakOff.apply(this,arguments);};

/* ---- the tally ------------------------------------------------------------------------------------------------------ */
function ledger(sim     ,u     ){
 const p=u.person||{};
 return{id:u.id,name:p.name||'a man',skill:sim.cqcSkillOf(u),weapon:u.meleeObj||'fist',harness:u.harness?u.harness.key:null,shield:u.meleeShield||null,
  blows:0,landed:0,killed:0,parried:0,turned:0,armourStopped:0,hitsTaken:0,bitten:0,downAt:null,wave:null,maxFatigue:0,walked:0,lx:u.x,ly:u.y};
}
const baseWound=P.meleeWound;
P.meleeWound=function(){const r=baseWound.apply(this,arguments);if(this.hold&&!this._msImag)this._hoLastWound=r;return r;};
const baseEvent=P.meleeEvent;
P.meleeEvent=function(ev     ){
 const H=this.hold;
 if(H&&ev){
  const A=H.men[ev.a],B=H.men[ev.b];
  if(ev.kind==='contact'){
   if(A&&ev.tech){A.blows++;if(ev.out==='landed'||ev.out==='killed'||ev.out==='stuck')A.landed++;if(ev.out==='killed'){A.killed++;}}
   if(ev.out==='killed'&&ev.b!=null){const v=this.entity?this.entity(ev.b):this.units[ev.b];if(v&&(v.zombie||H.foeBand&&v.team!==0))H.killed++;}
   if(B&&(ev.out==='landed'||ev.out==='killed'||ev.out==='glanced'))B.hitsTaken++;
   if(B&&ev.out==='parried')B.parried++;
   const W=this._hoLastWound;this._hoLastWound=null;if(B&&W&&W.coverStopped&&ev.out!=='miss')B.armourStopped++;
  }
  if(ev.kind==='bite'&&B)B.bitten++;
 }
 return baseEvent?baseEvent.apply(this,arguments):undefined;
};
/* each second (and at the end): who went down when, how far each walked, his worst breath */
P.holdSample=function(){
 const H=this.hold;if(!H)return;
 for(const u of this.units){const L=H.men[u.id];if(!L||u.lifted&&H.away)continue;L.maxFatigue=Math.max(L.maxFatigue,u.fatigue||0);
  L.walked+=Math.hypot(u.x-L.lx,u.y-L.ly);L.lx=u.x;L.ly=u.y;if(!up(u)&&L.downAt==null){L.downAt=+this.time.toFixed(1);L.wave=H.wave;}}
};
/* the tally as it stands (reads only) */
P.holdTally=function(){
 const H=this.hold;if(!H)return null;
 const men     =Object.values(H.men),tiers     ={};
 for(const L of men){const k=L.skill<.2?'untrained':L.skill<.45?'trained':L.skill<.7?'skilled':'elite',T=tiers[k]||(tiers[k]={n:0,killed:0,blows:0,landed:0,down:0,alive:0});
  T.n++;T.killed+=L.killed;T.blows+=L.blows;T.landed+=L.landed;if(L.downAt!=null)T.down++;else T.alive++;}
 const sz=(k     )=>H.sensed&&H.sensed[k]?H.sensed[k].size:0;
 const away=H.away?this.units.filter((u     )=>u.team===0&&u.lifted&&H.men[u.id]).length:0;
 return{time:(H.over?H.over.t:this.time)-H.start,wave:H.wave,killed:H.killed,standing:men.filter((L     )=>L.downAt==null).length-away,of:men.length,men,tiers,
  ...(H.away?{away,awayWave:H.away.wave,keep:!!H.away.keep}:{}),
  sensed:{scent:sz('scent'),heard:sz('heard'),followed:sz('followed')}};
};
/* the tally as men fall: sampled each second (the ledger's walked and fatigue, who went down when) */
const baseStep2=P.step;
P.step=function(dt     ){const r=baseStep2.apply(this,arguments);if(this.hold&&on()&&Math.floor(this.time)!==Math.floor(this.time-dt)&&!this.hold.over)this.holdSample();return r;};
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- the press (the Hold; FICTION's numbers, the mechanism real: compression asphyxia) -------------------------------
   A man down with three or more of them on him cannot fill his lungs: the weight on his chest and the bodies over his
   face. Crush deaths in a press (Agincourt by the accounts; crowd crushes today) are this, not wounds. EST: out after
   about 60 s under three, sooner under more, and the breath he had left counts; dead some minutes after. Plate does not
   help: it is the weight, not the teeth. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const HO=S.holdModel,MM=S.meleeModel;
const PR=HO.press=Object.assign(HO.press||{},{on:3,out:60,stats:{out:0}});
const base=P.step;
P.step=function(dt     ){
 const r=base.apply(this,arguments);
 if(this.hold&&MM.on===true&&HO.on===true&&!this.result){
  for(const u of this.units){
   if(u.team!==0||!u.alive||u.incapacitated||u.zombie)continue;
   const down=u.posture==='prone'||u.bal&&(u.bal.mode==='down'||u.bal.mode==='falling')||u.mbal&&u.mbal.mode==='down';
   const on=down&&this.gripsOn?this.gripsOn(u).filter((g     )=>g.held===u.id).length:0;
   if(on>=PR.on){u._press=(u._press||0)+dt*(on/PR.on)*(1+(u.fatigue||0));
    if(u._press>=PR.out){PR.stats.out++;u._press=0;if(this.incapacitate)this.incapacitate(u,false,'crushed under them: he cannot breathe');
     if(this.log)this.log('THE PRESS',(this.ensurePerson?this.ensurePerson(u).name:'A man')+' goes under them and cannot breathe.');}}
   else if(u._press)u._press=Math.max(0,u._press-dt*2);
  }
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
