/* GENERATED from src/ammunition.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ammunition as objects, and what a man does when he runs out.

   `reserveRounds` was a number that went down. That is wrong in a way that changes behaviour,
   not just bookkeeping: a soldier does not carry rounds, he carries MAGAZINES, and the
   difference is the whole of the problem.

   - A magazine change does not top up the one in the weapon. It stows a part-used magazine and
     fits another, so a man who has fought a long engagement is carrying seven magazines with
     eleven rounds in each and is, practically, nearly out.
   - Running out is not a state, it is a decision tree. He asks the man next to him first,
     because that is faster than anything else. Then he looks for a casualty, because a dead
     man's pouches are right there. Then he goes back for a resupply, which takes him out of
     the fight for a minute or more, which is the actual cost of running out.
   - Somebody has to bring it forward. A resupply point does not walk. So the section's
     ammunition bearer does, and if he is hit, the section's reserve is wherever he fell.

   What follows is that a firefight has a shape: heavy at first, thinner as magazines empty,
   and then either somebody resupplies or the position stops being held. That shape is the
   point of the file. Nothing here makes a man more or less lethal per round.

   Loads are per-role basic loads in the band real ones occupy; they are scenario parameters. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,spawn=P.newInfantry,reload=P.reloadWeapon,think=P.thinkUnit,step=P.step,
      equip=P.equipWeapon,incap=P.incapacitate;

/* Basic loads: how many magazines or belts a man of this role steps off with. */
const LOAD     ={
 RIFLE:{carried:7},MG:{carried:4},MARKSMAN:{carried:6},AT:{carried:3},
 SCOUT:{carried:6},MEDIC:{carried:4},ENGINEER:{carried:5},PISTOL:{carried:3},
 SUPPLY:{carried:8,spare:10}
};
/* Where a man can go and fill his pouches. */
const POINTS=['depot','hq','ammo','aid'];
/* From a man to the nearest side of a thing with a footprint: a building is reached at its wall. */
function edgeDist(u     ,o     ){
 const dx=Math.max(0,Math.abs(u.x-o.x)-(o.w||0)/2),dy=Math.max(0,Math.abs(u.y-o.y)-(o.d||0)/2);
 return Math.hypot(dx,dy);
}
S.ammunitionLoads=LOAD;
/* Square 7.69, the stock (S.stockModel). A round is in one place at a time: a box, a pouch, a magazine. Before it, the
   walk-up fill (resupplyAt) gave a man his whole load whatever the box held, and the caller then took a whole load off
   the box whatever he had taken: a cache of 5 rounds filled an empty man with 210, and a man one magazine short was
   charged 210 for the 50 he got. Economy's shared pool topped up part-used magazines free. Now a fill is one transfer:
   it moves what the box has or what he has room for, the lesser, and the box loses exactly that. A hand-across checks
   the round, not only the magazine's size (an M4's thirty is not an AK-103's thirty). Off, as 7.68. */
const STOCK=S.stockModel||(S.stockModel={on:true});
/* Fill his pouch from `avail` rounds, round for round: the part-used magazines topped up first (he thumbs rounds into
   what he has before he takes a fresh one), then a magazine at a time while there is room in his pouches and rounds in
   the box, the last one with what is left. Returns the rounds moved. */
function fillFrom(u     ,avail     ,size     ,carried     ){
 let used=0;
 for(const m of u.magazines){const add=Math.min(Math.max(0,size-m.rounds),avail-used);if(add>0){m.rounds+=add;used+=add;}}
 while(u.magazines.length<carried&&avail-used>0){const r=Math.min(size,avail-used);u.magazines.push({rounds:r,size});used+=r;}
 return used;
}

P.magazineSize=function(u     ){const w=this.ensureWeapon?this.ensureWeapon(u):null;return(w&&w.magazine)||30;};

P.initAmmunition=function(u     ){
 if(!u||u.vehicle||u.zombie||u.magazines)return;
 const size=this.magazineSize(u),load=LOAD[u.weapon]||LOAD.RIFLE;
 u.magazines=Array.from({length:load.carried},()=>({rounds:size,size}));
 u.spareMagazines=load.spare?Array.from({length:load.spare},()=>({rounds:size,size})):[];
 u.rounds=size;                                 // the one in the weapon
 u.ammoState='GREEN';
 this.syncReserve(u);
};
/* `reserveRounds` survives as a readout for the panels; it is the sum of what is in the
   pouches, not an independent budget. */
P.syncReserve=function(u     ){
 if(!u.magazines)return;
 u.reserveRounds=u.magazines.reduce((n     ,m     )=>n+m.rounds,0)+
  (u.spareMagazines||[]).reduce((n     ,m     )=>n+m.rounds,0);
 const size=this.magazineSize(u);
 const full=(LOAD[u.weapon]||LOAD.RIFLE).carried*size;
 u.ammoState=u.reserveRounds+u.rounds<=0?'BLACK':
  (u.reserveRounds+u.rounds)/full<.25?'RED':(u.reserveRounds+u.rounds)/full<.55?'AMBER':'GREEN';
};

P.setup=function(){setup.call(this);for(const u of this.units)this.initAmmunition(u);this.ammoCaches=[];};
P.newInfantry=function(...args       ){const u=spawn.apply(this,args);this.initAmmunition(u);return u;};
/* A different weapon takes a different magazine. Changing weapon changes the load. */
P.equipWeapon=function(u     ,id     ){
 const ok=equip.call(this,u,id);
 if(ok&&u&&!u.vehicle&&!u.zombie){u.magazines=null;this.initAmmunition(u);}
 return ok;
};

/* The magazine change itself. The part-used magazine goes back in the pouch — it is not
   thrown away and it is not merged with anything. */
P.reloadWeapon=function(u     ){
 /* A man who carries no gun has nothing to reload (Combined Arms 3.0: the duel's knife fighter). */
 if(u&&u.noFirearm){u.cooldown=Math.max(u.cooldown||0,1);return;}
 if(!u||u.vehicle||u.zombie||!u.magazines)return reload.call(this,u);
 const w=this.ensureWeapon(u);
 if(w.natures)return reload.call(this,u);        // vehicle guns draw from natures, not pouches
 /* A revolver is loaded by its cylinder, not a magazine (pistols.js; false with that switch off). */
 if(this.revolverReload&&this.revolverReload(u,w))return;
 const pooled=['economy','survival'].includes(this.mode);
 if(u.rounds>0)u.magazines.push({rounds:u.rounds,size:this.magazineSize(u)});
 u.rounds=0;
 // The fullest magazine first: nobody fits the one with three rounds in it by choice.
 u.magazines.sort((a     ,b     )=>b.rounds-a.rounds);
 /* (Using it 7.233) out of a pouch: a magazine in his pack (kit-use.ts marks it, m.inPack) is not in his hand's reach until
    his hands have it out (the top-up). Pouches empty and magazines in his pack: he is not out of ammunition, and he says so */
 const next=u.magazines.find((m     )=>m.rounds>0&&!m.inPack);
 if(!next&&u.magazines.some((m     )=>m.rounds>0&&m.inPack)){
  this.syncReserve(u);u.cooldown=Math.max(u.cooldown||0,.5);u.intent='Pouches empty: his magazines are in his pack';u.magsWanted=this.time;
  return;
 }
 if(!next){
  u.magazines=u.magazines.filter((m     )=>m.rounds>0);
  this.syncReserve(u);
  u.cooldown=1.2;
  if(!(this.scatter&&u.armsLook))u.intent='Out of ammunition';   // (Quarters 7.424: he is looking for a magazine, and says that)
  this.reportAmmunition(u);
  return;
 }
 u.magazines.splice(u.magazines.indexOf(next),1);
 u.rounds=next.rounds;
 if(pooled&&this.modeState.ammo[u.team]>0)this.modeState.ammo[u.team]=Math.max(0,this.modeState.ammo[u.team]-next.rounds);
 u.cooldown=w.reload*(this.handlingFactor?.(u)||1);
 u.reloadUntil=this.time+u.cooldown;
 u.burstRemaining=0;u.aimTarget=null;
 u.intent='Changing magazine';
 this.sound('reload',u);
 this.syncReserve(u);
 if(u.ammoState==='RED'||u.ammoState==='BLACK')this.reportAmmunition(u);
};

/* Said once per state change, not once per magazine. */
P.reportAmmunition=function(u     ){
 if(!this.transmit||u.ammoReported===u.ammoState||this.time<(u.ammoReportAt||0))return;
 u.ammoReported=u.ammoState;u.ammoReportAt=this.time+20;
 const node=this.commandNet&&this.commandNet.squads[u.squad];
 const leader=node&&this.unitById(node.leader);
 if(!leader||!leader.alive||leader===u)return;
 this.transmit({from:u,to:leader,type:'AMMUNITION',priority:u.ammoState==='BLACK'?'flash':'priority',
  text:`${this.callsign(leader)}, THIS IS ${this.callsign(u)}, AMMUNITION ${u.ammoState}, REQUEST RESUPPLY. OVER.`});
};

/* ---- getting more ----------------------------------------------------------------------- */

/* Hand magazines across. Returns how many changed hands. A man will not strip himself bare
   for somebody else; he keeps enough to fight with. Kit 6.7.3: an act hands them one at a time (how 'act'), and says
   so once, at its end. */
P.crossLevel=function(giver     ,taker     ,limit     ,how     ){
 if(!giver||!taker||!giver.magazines||!taker.magazines)return 0;
 if(this.magazineSize(giver)!==this.magazineSize(taker))return 0;   // different weapon, different magazine
 if(STOCK.on===true&&this.kitFits&&!this.kitFits(giver,taker))return 0;   // the same size, another round (Square 7.69)
 const keep=giver.weapon==='SUPPLY'?0:2;
 const pool=(giver.spareMagazines&&giver.spareMagazines.length?giver.spareMagazines:giver.magazines);
 const spare=pool.filter((m     )=>m.rounds>0);
 const can=Math.max(0,spare.length-(pool===giver.magazines?keep:0));
 const n=Math.min(can,limit===undefined?3:limit);
 for(let i=0;i<n;i++){
  const m=pool.splice(pool.indexOf(spare[i]),1)[0];
  taker.magazines.push(m);
 }
 if(n){this.syncReserve(giver);this.syncReserve(taker);
  taker.ammoReported=null;
  if(how!=='act')this.log('AMMUNITION',(this.ensurePerson?.(giver)?.name||giver.squad)+' passes '+n+' magazines to '+
   (this.ensurePerson?.(taker)?.name||taker.squad));}
 return n;
};

/* How many crossLevel would hand across now, nothing moved (Kit 6.7.3: the act is planned for that many). */
P.crossCount=function(giver     ,taker     ,limit     ){
 if(!giver||!taker||!giver.magazines||!taker.magazines)return 0;
 if(this.magazineSize(giver)!==this.magazineSize(taker))return 0;
 if(STOCK.on===true&&this.kitFits&&!this.kitFits(giver,taker))return 0;
 const keep=giver.weapon==='SUPPLY'?0:2;
 const pool=(giver.spareMagazines&&giver.spareMagazines.length?giver.spareMagazines:giver.magazines);
 const spare=pool.filter((m     )=>m.rounds>0);
 return Math.min(Math.max(0,spare.length-(pool===giver.magazines?keep:0)),limit===undefined?3:limit);
};

/* A casualty's pouches. Grim, immediate, and the first thing anybody actually does. Kit 6.7.3: knelt at him, one
   magazine at a time (limit 1, how 'act'). */
P.stripCasualty=function(taker     ,body     ,limit     ,how     ){
 if(!body||body.alive||!body.magazines||!body.magazines.length)return 0;
 if(this.magazineSize(taker)!==this.magazineSize(body))return 0;
 /* Stage 2 (G1b, the contents' calibres): a magazine is his only if it holds his round, whatever its size says (a
    pistol's seventeen is not a rifle's, and a Kalashnikov's thirty is not an AR's). With the grown town's contents off,
    as before. */
 if(S.townGrowModel&&S.townGrowModel.on&&S.townModel&&S.townModel.contents!==false&&this.ensureWeapon){
  const a=this.ensureWeapon(taker),b=this.ensureWeapon(body);
  if(a&&b&&a.caliber&&b.caliber&&a.caliber!==b.caliber)return 0;
 }
 if(STOCK.on===true&&this.kitFits&&!this.kitFits(taker,body))return 0;   // his round, not only his size (Square 7.69)
 let got=body.magazines.filter((m     )=>m.rounds>0);
 if(limit===undefined)body.magazines=[];
 else{got=got.slice(0,limit);body.magazines=body.magazines.filter((m     )=>!got.includes(m));}
 for(const m of got)taker.magazines.push(m);
 this.syncReserve(taker);this.syncReserve(body);
 if(got.length&&how!=='act')this.log('AMMUNITION',(this.ensurePerson?.(taker)?.name||taker.squad)+' takes '+got.length+
  ' magazines from a casualty');
 return got.length;
};

/* Fill up at a point. Instant once he is standing at it, because the time cost was the walk. */
P.resupplyAt=function(u     ,point     ){
 const size=this.magazineSize(u),load=LOAD[u.weapon]||LOAD.RIFLE;
 const pooled=['economy','survival'].includes(this.mode);
 /* Living 1 (S.kitFixModel.pool, the siege's): the boxes give what goes into the magazines, round for round. The part-used
    ones in his pouch were filled free and only the new full ones charged, so every round fired from a magazine that
    came back to the pouch at a change (above) never left the pool (the 6.2 review). Now he tops up what he has first,
    then takes full ones, as far as the boxes go; and a man whose magazines are all there and all near empty fills them
    (he could not before: his pouch was "full"). */
 const K=S.kitFixModel;
 if(this.mode==='survival'&&K&&K.on&&K.pool&&this.modeState&&this.modeState.ammo){
  const M=this.modeState;let avail=Math.max(0,M.ammo[u.team]||0),topped=0;
  for(const m of u.magazines){const add=Math.min(Math.max(0,size-m.rounds),avail);m.rounds+=add;avail-=add;topped+=add;}
  const n=Math.max(0,Math.min(load.carried-u.magazines.length,Math.floor(avail/size)));
  for(let i=0;i<n;i++)u.magazines.push({rounds:size,size});
  avail-=n*size;M.ammo[u.team]=avail;
  if(!topped&&!n)return 0;
  u.ammoReported=null;
  this.syncReserve(u);
  this.log('AMMUNITION',(this.ensurePerson?.(u)?.name||u.squad)+' resupplied at '+(point.fixture||'a cache'));
  return n||1;
 }
 /* Square 7.69: the box's own count (a cache, a crate), or the side's pool, or, at a fixture with no count, as much as
    he has room for. The callers take nothing more off. */
 if(STOCK.on===true){
  const pool=pooled&&this.modeState&&this.modeState.ammo?this.modeState.ammo:null;
  const counted=!pool&&point&&point.rounds!==undefined;
  const avail=pool?Math.max(0,pool[u.team]||0):counted?Math.max(0,point.rounds):Infinity;
  const used=fillFrom(u,avail,size,load.carried);
  if(used<=0)return 0;
  if(pool)pool[u.team]-=used;else if(counted)point.rounds-=used;
  u.ammoReported=null;
  this.syncReserve(u);
  this.log('AMMUNITION',(this.ensurePerson?.(u)?.name||u.squad)+' resupplied at '+(point.fixture||'a cache'));
  return used;
 }
 let want=load.carried-u.magazines.length;
 if(want<=0)return 0;
 if(pooled){
  const have=Math.floor((this.modeState.ammo[u.team]||0)/size);
  want=Math.min(want,have);
  if(want<=0)return 0;
  this.modeState.ammo[u.team]-=want*size;
 }
 for(const m of u.magazines)m.rounds=size;
 for(let i=0;i<want;i++)u.magazines.push({rounds:size,size});
 u.ammoReported=null;
 this.syncReserve(u);
 this.log('AMMUNITION',(this.ensurePerson?.(u)?.name||u.squad)+' resupplied at '+(point.fixture||'a cache'));
 return want;
};

P.ammunitionPoints=function(team     ){
 const fixtures=this.objects.filter((o     )=>o.hp>0&&o.team===team&&POINTS.includes(o.fixture));
 const caches=(this.ammoCaches||[]).filter((c     )=>c.team===team&&c.rounds>0);
 return fixtures.concat(caches);
};

/* A truck that has delivered ammunition leaves a cache where it dropped it, so the resupply
   is somewhere on the ground rather than being an abstraction at the map edge. */
P.dropCache=function(team     ,p     ,rounds     ){
 (this.ammoCaches??=[]).push({x:p.x,y:p.y,team,rounds:rounds||900,fixture:'ammo',
  w:1.4,d:1.4,h:.7,hp:60,maxHp:60});
 this.log('LOGISTICS','Ammunition dumped at grid '+(this.gridOf?this.gridOf(p):Math.round(p.x)+'/'+Math.round(p.y)));
};

/* ---- behaviour --------------------------------------------------------------------------

   The order matters and it is the order a section actually uses: the man beside you, then the
   man on the ground, then the walk. Each step is tried only when the one before it failed. */
P.seekAmmunition=function(u     ){
 if(!u.magazines||u.ammoState==='GREEN'||u.manual)return false;
 if(u.treating!=null||u.dragging!=null||u.buildSite)return false;
 if(this.time<(u.ammoSeekAt||0))return false;
 /* (Quarters 7.424) only for a gun he has: one who came in with nothing went to his mate, and to the dead, for magazines */
 if(this.scatter&&this.armsOf&&this.armsOf(u)!=='gun'&&this.armsOf(u)!=='empty')return false;
 /* Kit 6.7.3: his hands on it already (a casualty's magazines, a hand-across, the boxes) finish it first. Asked mid-strip,
    the tree fell through to the walk and took him off with the act still at the body. */
 if(u.hands&&this.kitOn&&this.kitOn())return false;
 u.ammoSeekAt=this.time+4;
 const dry=u.rounds<=0&&!u.magazines.some((m     )=>m.rounds>0);
 /* Kit 6.7.3 (kit.js): each of these is done by hands, in time, and only with magazines of his own round. */
 const kit=this.kitOn&&this.kitOn();

 // 1. The man next to him.
 const mate=this.units.filter((v     )=>v.alive&&v!==u&&v.team===u.team&&v.squad===u.squad&&
  dist(u,v)<4.5&&v.reserveRounds>this.magazineSize(u)*2&&this.magazineSize(v)===this.magazineSize(u))
  .sort((a     ,b     )=>b.reserveRounds-a.reserveRounds)[0];
 if(mate&&kit&&this.kitFits(mate,u)&&this.kitTakeFrom(u,mate,dry?3:2,'mate'))return true;
 if(mate&&!kit&&this.crossLevel(mate,u,dry?3:2)){u.intent='Taking magazines from the man beside him';return true;}

 // 2. A casualty within a few steps.
 const body=this.units.filter((v     )=>!v.alive&&v.team===u.team&&dist(u,v)<9&&v.magazines&&
  v.magazines.some((m     )=>m.rounds>0)&&this.magazineSize(v)===this.magazineSize(u)&&(!kit||this.kitFits(v,u)))
  .sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
 if(body){
  if(dist(u,body)<1.4){
   if(kit){if(this.kitStripStart(u,body)>0){u.intent='Stripping a casualty for ammunition';return true;}}
   else if(this.stripCasualty(u,body)){u.intent='Stripping a casualty for ammunition';return true;}}
  else{u.commitUntil=0;this.assignTactical(u,{x:body.x,y:body.y},'Going to a casualty for ammunition');return true;}
 }

 // 3. A bearer who is carrying the section's reserve.
 const bearer=this.units.filter((v     )=>v.alive&&v.team===u.team&&v.weapon==='SUPPLY'&&
  (v.spareMagazines||[]).length&&dist(u,v)<60).sort((a     ,b     )=>dist(u,a)-dist(u,b))[0];
 if(bearer&&dist(u,bearer)<3){
  if(kit){if(this.kitFits(bearer,u)&&this.kitTakeFrom(u,bearer,3,'bearer'))return true;}
  else if(this.crossLevel(bearer,u,3)){u.intent='Drawing from the ammunition bearer';return true;}}

 /* 3b. Kit 6.7.3: a weapon lying near, with rounds in it or by it, before the long walk. */
 if(kit&&dry&&this.kitSeekGun(u,'dry'))return true;

 // 4. The walk. Only when he is genuinely out, because it costs him the fight.
 if(!dry&&u.ammoState!=='RED')return false;
 const point=this.ammunitionPoints(u.team).sort((a     ,b     )=>edgeDist(u,a)-edgeDist(u,b))[0];
 if(!point)return false;
 /* Measured to the side of the building, not its middle: a headquarters is five metres across, and a
    man could never stand within two and a half metres of the centre of it — so a man who ran dry walked
    to its wall and stood there empty. */
 if(edgeDist(u,point)<1.6){
  /* Kit 6.7.3: filling his pouches from the boxes takes his hands a while (kit.js; the fill is at its end). */
  if(kit){if(this.kitCrateStart(u,point)>0){u.intent='Filling his magazines at the resupply point';return true;}if(u.hands)return false;}
  if(this.resupplyAt(u,point)){
   if(point.rounds!==undefined&&STOCK.on!==true)point.rounds=Math.max(0,point.rounds-((LOAD[u.weapon]||LOAD.RIFLE).carried*this.magazineSize(u)));
   u.intent='Replenishing at the resupply point';
   return true;
  }
  return false;
 }
 if(dist(u,point)>320)return false;
 u.commitUntil=0;
 /* To the near side of it, where a man can stand. */
 const d=dist(u,point)||1,half=Math.max(point.w||0,point.d||0)/2;
 const beside=this.standable?this.standable({x:point.x+(u.x-point.x)/d*(half+1),y:point.y+(u.y-point.y)/d*(half+1)}):{x:point.x,y:point.y};
 this.assignTactical(u,beside,'Out of ammunition: falling back to resupply');
 u.ammoSeekAt=this.time+10;
 return true;
};

/* The bearer's own job: carry the reserve to whoever is thinnest. */
P.supplyRun=function(u     ){
 if(u.weapon!=='SUPPLY'||!(u.spareMagazines||[]).length||u.manual)return false;
 if(this.time<(u.supplyAt||0))return false;
 u.supplyAt=this.time+6;
 const needy=this.units.filter((v     )=>v.alive&&v.team===u.team&&v!==u&&
  ['RED','BLACK'].includes(v.ammoState)&&this.magazineSize(v)===this.magazineSize(u))
  .sort((a     ,b     )=>(a.reserveRounds-b.reserveRounds)||dist(u,a)-dist(u,b))[0];
 if(!needy)return false;
 if(dist(u,needy)<3){
  if(this.kitOn&&this.kitOn()){if(this.kitFits(u,needy)&&this.kitGiveTo(u,needy,3))return true;}
  else{this.crossLevel(u,needy,3);u.intent='Issuing ammunition forward';return true;}}
 u.commitUntil=0;
 this.assignTactical(u,{x:needy.x,y:needy.y},'Carrying ammunition forward to '+
  (this.ensurePerson?.(needy)?.name||needy.squad));
 return true;
};

P.thinkUnit=function(u     ){
 think.call(this,u);
 if(!u||!u.alive||u.zombie||u.vehicle)return;
 if(this.supplyRun(u)){if(u.path.length)u.errand={until:this.time+10,at:u.path.at(-1),why:'Carrying ammunition forward'};return;}
 if(this.seekAmmunition(u)){if(u.path.length)u.errand={until:this.time+10,at:u.path.at(-1),why:'Fetching ammunition'};return;}
 /* A man who is nearly out stops firing like a man who is not. Conserving is a decision, and
    it is visible: no suppressive fire, single shots, and he lets the range close. */
 if(u.ammoState==='RED'||u.ammoState==='BLACK'){
  u.conserving=true;
  if(u.order==='suppress')u.order='hold';
 }else u.conserving=false;
};

/* Conserving fire: the burst gets shorter and the pause gets longer. Dispersion is untouched —
   a short magazine does not make a man shoot better or worse. */
const spec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=spec.call(this,u,need);
 if(!S.specNeeds(need,'burst','pause')||!u||!u.conserving||u.vehicle)return w;
 w.burst=Math.min(w.burst,2);w.pause=w.pause*1.8;// this call's own spec (weapons.js)
 return w;
};

/* A man who goes down keeps whatever was in his pouches, and it stays there to be found. */
P.incapacitate=function(u     ,dead     ,reason     ){
 incap.call(this,u,dead,reason);
 if(u&&u.magazines)this.syncReserve(u);
};

P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 for(const u of this.units)if(u.magazines&&u.alive&&this.tick%30===0)this.syncReserve(u);
};
})(typeof globalThis!=='undefined'?globalThis:this);
