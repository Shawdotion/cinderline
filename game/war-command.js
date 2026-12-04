/* GENERATED from src/war-command.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — each side's command, and the clock.

   Nothing here is a script. There is no "turn three, attack the mill". Each side's command looks, every
   hour, at what it believes — its own units and stores, which it knows; the other side's, which it knows
   only as well as its patrols and its line have seen them — and works out, from general rules that would
   be the same on any ground, what it needs and what to do about it:

     THE FRONT      How much is believed to be opposite each piece of held ground that touches the other
                    side, and what it is worth; garrisons sized to that, posted to face it, in the works
                    if there are works; a reserve kept back; mortars in reach of where the threat is.
     ATTACKS        Ground next to its own that is worth taking and believed weakly held. A patrol first if
                    the picture is old. Then a force of what it believes is enough — so many times the
                    defence — formed up out of sight, sent in together, with the mortars on it. What it
                    cost against what was believed is remembered, and the next attack asks for more, or
                    less, accordingly.
     THE WORKS      What the side is short of, worked back through the recipes to the coal and the scrap,
                    decides where each works party goes: a party at the steelworks is not at the coal pit.
     BUILDING       Every garrison wants a dump or a bunker within reach to keep its works standing and to
                    draw from; ground under threat wants trench, then wire, then concrete, as much as the
                    threat and its worth say; blown bridges and broken roads want mending.
     HAULING        Every dump, works and building site says what it wants; every store says what it has;
                    every idle lorry takes the job worth most for the driving — and drives round the
                    ground where lorries have been lost, if it can.
     RAIDS          What the other side cannot do without and has not guarded: the bridge its lorries
                    cross, the dump behind its line, the road its convoys use.
     CARE           The wounded taken back; units that are worn out, hungry, out of rounds or half gone
                    pulled back to refit; new men formed into units when there are weapons for them.

   The player's own side runs on the same command for whatever the player leaves to it (`war.delegate`),
   and a unit the player has given an order to is left alone until it has done it. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

/* ---- what a side is short of ---------------------------------------------------------------------- */

/* For each item, how badly the side needs more of it, from nought: stock against a target made from
   what it has in the field, what it is building and what its works eat. */
W.needs=function(war     ,team     ){
 war._needs=war._needs||[{},{}];
 const C=war._needs[team];
 if(C.at===war.time)return C.need;
 const have     ={};
 for(const s of W.stores(war,team)){
  const K=s.kind&&W.FACILITIES[s.kind];
  for(const k in s.stock||{}){
   if(K&&s.kind!=='depot'&&K.recipes.some((rc     )=>rc.in[k]))continue;
   have[k]=(have[k]||0)+s.stock[k];
  }
 }
 for(const u of war.units)if(u.team===team&&u.cargo)for(const k in u.cargo)have[k]=(have[k]||0)+u.cargo[k];
 let men=0,combatMen=0,mortars=0,at=0,vehicles=0,upkeep=0;
 for(const u of war.units){if(u.team!==team||u.gone)continue;const n=W.fit(war,u);men+=n;if(W.combatant(u))combatMen+=n;if(u.kind==='mortar')mortars++;if(u.kind==='at')at++;if(u.vehicle)vehicles++;}
 for(const s of war.structures)if(s.team===team&&s.built>=1)upkeep+=W.STRUCTS[s.type].upkeep||0;
 const blue     ={};
 for(const s of war.structures)if(s.team===team&&s.built<1){const n=W.stillNeeds(s);for(const k in n)blue[k]=(blue[k]||0)+n[k];}
 const days=war.doctrine[team].stockDays;
 const target     ={
  rations:20+men*.25*days,medical:16+men*.04,garrison:15+upkeep*days*1.5,
  wire:12+(blue.wire||0),weapons:6+war.pool[team].length*.25,fuel:20+vehicles*2.5,
  steel:24+(blue.steel||0),concrete:12+(blue.concrete||0),timber:20+(blue.timber||0),explosive:10+(blue.explosive||0)+war.units.filter((u     )=>u.team===team&&u.kind==='raiders').length*2
 };
 /* Rounds, by the natures this side's weapons fire: what its units would need to fill up, and a few days
    of hard fighting behind that (war-arms.js). */
 const AD=W.natureDemand?W.natureDemand(war,team):{load:{},day:{}};
 /* Natures nobody on this side fires (no shotguns in its sections, no precision rifles) are not wanted. */
 for(const n of W.sideNatures?W.sideNatures(team):[])target[n]=AD.load[n]?2+AD.load[n]*.35+(AD.day[n]||0)*days:0;
 const need     ={};
 for(const k in target)need[k]=clamp((target[k]-(have[k]||0))/Math.max(1,target[k]),0,1.2);
 /* Raw needs follow from what the works must make. */
 const recipeNeed=(out     )=>need[out]||0;
 need.scrap=Math.max(recipeNeed('steel'),0)*clamp(1-(have.scrap||0)/40,0,1);
 need.coal=Math.max(recipeNeed('steel'),recipeNeed('concrete'),recipeNeed('explosive'))*clamp(1-(have.coal||0)/30,0,1);
 need.stone=recipeNeed('concrete')*clamp(1-(have.stone||0)/30,0,1);
 need.crude=recipeNeed('fuel')*clamp(1-(have.crude||0)/24,0,1);
 need.sulfur=Math.max(recipeNeed('explosive'),recipeNeed('medical')*.5)*clamp(1-(have.sulfur||0)/24,0,1);
 /* Steel and explosive are needed for what is made of them. */
 const ammoNeed=Math.max(0,...(W.sideNatures?W.sideNatures(team):[]).map((n     )=>need[n]||0));
 need.steel=Math.max(need.steel,.7*Math.max(ammoNeed,need.wire,need.garrison,need.weapons));
 need.explosive=Math.max(need.explosive,.7*ammoNeed);
 need.timber=Math.max(need.timber,.6*need.garrison);
 need.scrap=Math.max(need.scrap,.8*need.steel*clamp(1-(have.scrap||0)/40,0,1));
 need.coal=Math.max(need.coal,.6*Math.max(need.steel,need.explosive)*clamp(1-(have.coal||0)/30,0,1));
 need.sulfur=Math.max(need.sulfur,.8*need.explosive*clamp(1-(have.sulfur||0)/24,0,1));
 need.crude=Math.max(need.crude,.8*need.fuel*clamp(1-(have.crude||0)/24,0,1));
 C.at=war.time;C.need=need;C.have=have;C.target=target;
 return need;
};

/* ---- the picture of the front --------------------------------------------------------------------- */

W.assess=function(war     ,team     ){
 const map=W.mapOf(war);
 const A     ={team,front:[],threat:{},value:{},need:{},facing:{},post:{},enemyFront:[]};
 for(const R of war.regions){
  if(R.owner!==team)continue;
  const g=map.regions[R.id];
  const outs=g.links.filter((l     )=>war.regions[l].owner!==team);
  if(!outs.length)continue;
  A.front.push(R.id);
  /* Which way the trouble is: towards the ground it does not hold, weighted to the other side's. */
  let fx=0,fy=0;for(const l of outs){const o=map.regions[l],w=war.regions[l].owner===1-team?2:1;const d=Math.hypot(o.x-g.x,o.y-g.y)||1;fx+=(o.x-g.x)/d*w;fy+=(o.y-g.y)/d*w;}
  const fl=Math.hypot(fx,fy)||1;A.facing[R.id]={x:fx/fl,y:fy/fl};
  const b=W.believedNear(war,team,{x:g.x+fx/fl*1200,y:g.y+fy/fl*1200},2600);
  A.threat[R.id]=b.strength;
  let v=g.value;
  for(const f of war.facilities)if(f.owner===team&&map.regionAt(f.x,f.y)===R.id)v+=1.5;
  for(const s of war.sites)if(s.owner===team&&map.sites[s.id].region===R.id)v+=.6;
  for(const br of war.bridges)if(map.bridges[br.id].region===R.id)v+=.5;
  A.value[R.id]=v;
  A.need[R.id]=Math.max(.9+.25*v,war.doctrine[team].holdRatio*b.strength);
  A.post[R.id]=W.postFor(war,team,R.id,A.facing[R.id]);
  for(const l of outs)if(!A.enemyFront.includes(l))A.enemyFront.push(l);
 }
 return A;
};
/* Where a garrison stands in a region: in its works if it has any, otherwise out from the middle towards
   the trouble, on the highest ground near there. */
W.postFor=function(war     ,team     ,rid     ,facing     ){
 const map=W.mapOf(war),g=map.regions[rid];
 const want={x:g.x+facing.x*700,y:g.y+facing.y*700};
 if(map.regionAt(want.x,want.y)!==rid){want.x=g.x+facing.x*350;want.y=g.y+facing.y*350;}
 const works=war.structures.filter((s     )=>s.team===team&&s.built>=1&&W.STRUCTS[s.type].cover&&map.regionAt(s.x,s.y)===rid).sort((a     ,b     )=>W.distance(a,want)-W.distance(b,want));
 if(works.length&&W.distance(works[0],want)<900)return{x:works[0].x,y:works[0].y,works:works[0].id};
 /* Higher ground nearby, if there is any, and not in the water. */
 let best=want,bh=map.hAt(want.x,want.y);
 for(let k=0;k<10;k++){
  const a=k/10*Math.PI*2,p={x:want.x+CinderDMath.cos(a)*300,y:want.y+CinderDMath.sin(a)*300};
  if(map.regionAt(p.x,p.y)!==rid)continue;
  const c=map.coverAt(p.x,p.y);if(c===W.COVER.WATER||c===W.COVER.MARSH)continue;
  const h=map.hAt(p.x,p.y);if(h>bh+4){bh=h;best=p;}
 }
 return{x:Math.round(best.x),y:Math.round(best.y)};
};

/* ---- which units are free ------------------------------------------------------------------------- */

function free(war     ,u     ){
 if(u.gone||u.engaged||u.order)return false;
 if(!W.fit(war,u))return false;
 const t=u.task||{};
 if(t.type==='refit'||t.type==='raid'||t.type==='evac'||t.type==='haul')return false;
 if(t.op)return false;
 return true;
}
W.isFree=free;
function delegated(war     ,team     ,what     ){return war.player!==team||war.delegate[what];}

/* ---- the front -------------------------------------------------------------------------------------- */

W.commandFront=function(war     ,team     ,A     ){
 const map=W.mapOf(war);
 const fighters=war.units.filter((u     )=>u.team===team&&(u.kind==='rifles'||u.kind==='at'||u.kind==='hq'||u.kind==='tank'||u.kind==='carrier'));
 /* Who is holding what now. */
 const held     ={};for(const r of A.front)held[r]=0;
 const holders     ={};
 for(const u of fighters){
  if(u.task&&u.task.type==='garrison'&&A.front.includes(u.task.region)&&!u.task.op){held[u.task.region]+=W.strength(war,u);(holders[u.task.region]=holders[u.task.region]||[]).push(u);}
 }
 /* Garrisons no longer on the front (the line moved) are free again. */
 for(const u of fighters)if(free(war,u)&&u.task.type==='garrison'&&!A.front.includes(u.task.region))u.task={type:'idle'};
 const deficits=A.front.map((r     )=>({r,gap:A.need[r]-held[r],threat:A.threat[r]})).filter((d     )=>d.gap>.2).sort((a     ,b     )=>b.gap+b.threat-(a.gap+a.threat));
 const pool=fighters.filter((u     )=>free(war,u)&&(u.task.type==='idle'||u.task.type==='rest'||u.task.type==='move'));
 for(const d of deficits){
  const post=A.post[d.r];
  while(d.gap>.2&&pool.length){
   pool.sort((a     ,b     )=>W.distance(a,post)-W.distance(b,post));
   /* Armour does not hold ground by itself. */
   const i=pool.findIndex((u     )=>u.kind!=='tank'&&u.kind!=='carrier');
   if(i<0)break;
   const u=pool.splice(i,1)[0];
   const spread=(holders[d.r]||[]).length;
   const side={x:-A.facing[d.r].y,y:A.facing[d.r].x};
   const at={x:post.x+side.x*(spread%2?1:-1)*Math.ceil(spread/2)*160,y:post.y+side.y*(spread%2?1:-1)*Math.ceil(spread/2)*160};
   u.task={type:'garrison',region:d.r,at,face:CinderDMath.atan2(A.facing[d.r].y,A.facing[d.r].x)};
   (holders[d.r]=holders[d.r]||[]).push(u);
   d.gap-=W.strength(war,u);
   W.say(war,u,'Ordered to hold '+map.regions[d.r].name+'.');
  }
 }
 /* The reserve: whatever is left waits behind the middle of the front, near a dump. */
 if(A.front.length){
  let cx=0,cy=0;for(const r of A.front){cx+=map.regions[r].x;cy+=map.regions[r].y;}cx/=A.front.length;cy/=A.front.length;
  const city=map.towns.find((t     )=>t.capital===team);
  const back={x:cx+(city.x-cx)*.3,y:cy+(city.y-cy)*.3};
  for(const u of pool){if(u.task.type==='idle'||u.task.type==='move'&&!u.task.reserve){u.task={type:'rest',at:back,reserve:true};}}
 }
 /* Mortars: behind the most threatened ground, in reach of it. */
 const hot=A.front.slice().sort((a     ,b     )=>A.threat[b]-A.threat[a]);
 const mortars=war.units.filter((u     )=>u.team===team&&u.kind==='mortar'&&free(war,u));
 mortars.forEach((u     ,i     )=>{
  const r=hot[i%Math.max(1,hot.length)];if(r==null)return;
  const g=map.regions[r],f=A.facing[r];
  const at={x:g.x-f.x*900,y:g.y-f.y*900};
  if(!(u.task.type==='support'&&u.task.region===r))u.task={type:'support',region:r,at,name:g.name};
 });
};

/* ---- attacks ------------------------------------------------------------------------------------------ */

function M_AVOID(war     ,team     ,rid     ){const a=war.memory[team].avoid;return !!(a&&a[rid]>war.time);}
W.commandAttack=function(war     ,team     ,A     ){
 const map=W.mapOf(war),D=war.doctrine[team];
 war.ops=war.ops||[null,null];
 let op=war.ops[team];
 if(op){W.runOp(war,team,op,A);return;}
 /* Not while the line itself is short. */
 const short=A.front.some((r     )=>{let h=0;for(const u of war.units)if(u.team===team&&u.task&&u.task.type==='garrison'&&u.task.region===r)h+=W.strength(war,u);return h<A.need[r]*.7;});
 const freeUnits=war.units.filter((u     )=>u.team===team&&(u.kind==='rifles'||u.kind==='tank'||u.kind==='carrier'||u.kind==='at')&&free(war,u)&&(u.task.type==='rest'||u.task.type==='idle'));
 let available=freeUnits.reduce((s     ,u     )=>s+W.strength(war,u),0);
 const total=war.units.filter((u     )=>u.team===team&&u.kind==='rifles').reduce((s     ,u     )=>s+W.strength(war,u),0);
 available-=total*D.reserve*(short?1.5:.6);
 if(available<1.2)return;
 /* What to take: worth over what holds it, and the player's mark first. */
 let best=null;
 for(const rid of A.enemyFront){
  if(M_AVOID(war,team,rid))continue;
  const g=map.regions[rid],R=war.regions[rid];
  const b=W.believedNear(war,team,g,1600);
  const stale=b.fresh>8*60||b.seen===0&&R.owner===1-team;
  let worth=g.value;
  for(const f of war.facilities)if(map.regionAt(f.x,f.y)===rid)worth+=2.5;
  for(const s of war.sites)if(map.sites[s.id].region===rid){
   const kind=map.sites[s.id].kind;
   const own=war.sites.filter((x     )=>x.owner===team&&map.sites[x.id].kind===kind).length;
   worth+=own?.8:3.5;
  }
  if(R.owner===-1)worth+=1;
  const mark=war.marks&&war.marks[team]&&war.marks[team].attack===rid;
  const def=b.strength*(stale&&R.owner===1-team?1.5:1)+(R.owner===1-team?.6:0);
  const score=worth/(def+.8)*(mark?6:1);
  if(!best||score>best.score)best={rid,score,def,stale,worth};
 }
 if(!best)return;
 const required=Math.max(1.2,D.attackRatio*best.def);
 if(best.stale&&war.regions[best.rid].owner===1-team&&D.recon>0){
  /* Look first. */
  const scouts=war.units.filter((u     )=>u.team===team&&u.kind==='recon'&&free(war,u));
  if(scouts.length){const g=map.regions[best.rid];scouts[0].task={type:'recon',at:{x:g.x,y:g.y},region:best.rid};W.say(war,scouts[0],'Sent to look at '+g.name+' before an attack.');return;}
 }
 /* The decision to go: the written rule, or an evolved commander's (brains.js) if one has been given this side. */
 let go=available>=required;
 if(root.CinderBrains&&root.CinderBrains.warGate){
  const M=war.memory[team],recent=M.attacks.slice(-4);
  const held=war.regions.filter((r     )=>r.owner===team).length/Math.max(1,war.regions.length);
  const lost=Object.values     (war.people).filter(p=>p.team===team&&p.state==='DEAD'&&war.time-(p.died||0)<1440).length;
  const inputs=[Math.min(3,available/Math.max(.3,required))/3,Math.min(10,best.def)/10,best.stale?1:0,Math.min(12,best.worth)/12,
   A.front.filter((r     )=>A.threat[r]>A.need[r]).length/Math.max(1,A.front.length),Math.min(40,lost)/40,W.isNight(war)?1:0,
   war.inSupply&&war.inSupply[team][best.rid]?1:0,recent.filter((a     )=>!a.ok).length/4,held,
   W.known(war,team).some((c     )=>c.kind==='tank'||c.kind==='carrier')?1:0,Math.min(60,W.day(war))/60];
  go=root.CinderBrains.warGate(war,team,'war.attack',inputs,go);
 }
 if(!go)return;
 /* The force: infantry take ground, so rifle sections first, nearest first, until there is enough and a
    margin; then what can support them — anti-tank, carriers, armour — up to a couple of each. Ground the
    other side holds is never attacked by fewer than two sections. */
 const g=map.regions[best.rid];
 freeUnits.sort((a     ,b     )=>W.distance(a,g)-W.distance(b,g));
 const units=[];let s=0;
 const minRifles=war.regions[best.rid].owner===1-team?2:1;
 for(const u of freeUnits){if(u.kind!=='rifles')continue;if(s>=required*1.15&&units.length>=minRifles)break;units.push(u);s+=W.strength(war,u);}
 if(units.length<minRifles)return;
 let support=0;
 for(const u of freeUnits){if(u.kind==='rifles'||support>=2)continue;if(war.regions[best.rid].owner===-1&&s>=required*1.15)break;units.push(u);s+=W.strength(war,u);support++;}
 if(s<required&&available>=required)return;
 if(!units.length)return;
 /* Formed up out of sight: on its own side of the line, a kilometre and more short. */
 const own=map.regions[best.rid].links.filter((l     )=>war.regions[l].owner===team).sort((a     ,b     )=>Math.hypot(map.regions[a].x-g.x,map.regions[a].y-g.y)-Math.hypot(map.regions[b].x-g.x,map.regions[b].y-g.y))[0];
 const from=own!=null?map.regions[own]:units[0];
 const dx=g.x-from.x,dy=g.y-from.y,dl=Math.hypot(dx,dy)||1;
 const stage={x:Math.round(g.x-dx/dl*Math.max(1300,dl*.6)),y:Math.round(g.y-dy/dl*Math.max(1300,dl*.6))};
 const t=map.towns.find((t     )=>t.region===best.rid);
 const target=t?{x:t.x,y:t.y}:{x:Math.round(g.x),y:Math.round(g.y)};
 op={id:W.id(war,'O'),team,target:best.rid,name:g.name,stage,assault:target,units:units.map(u=>u.id),phase:'stage',created:war.time,
  believed:+best.def.toFixed(2),strength:+s.toFixed(2),ratio:+(s/Math.max(.3,best.def)).toFixed(2),face:CinderDMath.atan2(dy,dx),start:null};
 war.ops[team]=op;
 units.forEach((u,i)=>{const side={x:-CinderDMath.sin(op.face),y:CinderDMath.cos(op.face)},k=(i%2?1:-1)*Math.ceil(i/2)*120;
  u.task={type:'attack',phase:'stage',stage:{x:Math.round(stage.x+side.x*k),y:Math.round(stage.y+side.y*k)},target:{x:Math.round(target.x+side.x*k*.6),y:Math.round(target.y+side.y*k*.6)},region:best.rid,name:g.name,op:op.id,face:op.face};W.say(war,u,'Detailed for the attack on '+g.name+'.');});
 W.news(war,team,'plan','The staff is forming '+units.length+' units for an attack on '+g.name+': '+s.toFixed(1)+' against an estimated '+best.def.toFixed(1)+(best.stale?' (an old estimate)':'')+'.',stage);
};
W.runOp=function(war     ,team     ,op     ,A     ){
 const map=W.mapOf(war);
 const units=op.units.map((id     )=>W.unit(war,id)).filter((u     )=>u&&!u.gone&&W.fit(war,u)>0);
 const on=units.filter((u     )=>u.task&&u.task.op===op.id);
 const R=war.regions[op.target];
 const finish=(ok     ,why      )=>{
  war.ops[team]=null;
  for(const u of on)if(u.task.type==='attack'){u.task=ok?{type:'garrison',region:op.target,at:op.assault,face:op.face}:{type:'idle'};}
  /* Never got there: nothing learned about attacking, but that ground is out of reach for a day. */
  const fought=op.start!=null&&op.menAtStart>0&&(ok||units.reduce((s     ,u     )=>s+W.fit(war,u),0)<op.menAtStart);
  if(!ok&&!fought){(war.memory[team].avoid=war.memory[team].avoid||{})[op.target]=war.time+1440;W.news(war,team,'plan','The attack on '+op.name+' never got there; the staff leaves that ground for a day.',op.assault);return;}
  W.learnFromOp(war,team,op,ok);
  W.news(war,team,'plan',(ok?'The attack on '+op.name+' has taken it. ':'The attack on '+op.name+' has failed. ')+(why||''),op.assault);
 };
 if(R.owner===team){finish(true);return;}
 if(!on.length){finish(false,'Nobody is left on it.');return;}
 if(op.phase==='stage'){
  const ready=on.filter((u     )=>u.task.ready).length;
  if(ready>=on.length*.75||war.time-op.created>6*60){
   /* At dawn if it is nearly dawn; otherwise now. */
   const m=war.time%1440;
   if(m>=2*60&&m<5*60&&war.time-op.created<7*60)return;
   op.phase='assault';op.start=war.time;op.menAtStart=on.reduce((s     ,u     )=>s+W.fit(war,u),0);
   for(const u of on){u.task.phase='assault';u.route=null;W.say(war,u,'Going in on '+op.name+'.');}
   W.news(war,team,'plan','The attack on '+op.name+' goes in.',op.assault);
   /* Mortars in reach put their fire on it. */
   for(const m2 of war.units)if(m2.team===team&&m2.kind==='mortar'&&free(war,m2)&&W.distance(m2,op.assault)<5000)m2.task={type:'support',region:op.target,at:{x:op.assault.x-CinderDMath.cos(op.face)*1500,y:op.assault.y-CinderDMath.sin(op.face)*1500},name:op.name};
  }
  return;
 }
 if(op.phase==='assault'){
  if(war.time-op.start>16*60){finish(false,'It ran out of time.');return;}
  const men=on.reduce((s     ,u     )=>s+W.fit(war,u),0);
  if(men<op.menAtStart*.45){finish(false,'Too many lost.');return;}
 }
};
/* What an attack taught the staff: the force it sent over what it believed was there, against what it
   cost. Lost attacks make it ask for more next time; cheap wins, for a little less. */
W.learnFromOp=function(war     ,team     ,op     ,ok     ){
 const D=war.doctrine[team],M=war.memory[team];
 const units=op.units.map((id     )=>W.unit(war,id)).filter(Boolean);
 const men=units.reduce((s     ,u     )=>s+W.fit(war,u),0);
 const lostShare=op.menAtStart?clamp(1-men/op.menAtStart,0,1):0;
 M.attacks.push({t:war.time,name:op.name,ratio:op.ratio,believed:op.believed,ok,lost:+lostShare.toFixed(2)});
 if(M.attacks.length>30)M.attacks.shift();
 const before=D.attackRatio;
 if(!ok)D.attackRatio=clamp(D.attackRatio*1.1,1.4,5);
 else if(lostShare<.15)D.attackRatio=clamp(D.attackRatio*.96,1.4,5);
 else if(lostShare>.35)D.attackRatio=clamp(D.attackRatio*1.04,1.4,5);
 if(Math.abs(D.attackRatio-before)>.01){
  const text='After '+(ok?'taking':'failing at')+' '+op.name+(op.menAtStart?' ('+Math.round(lostShare*100)+'% lost)':'')+', the staff now wants '+D.attackRatio.toFixed(1)+' to 1 before it attacks (was '+before.toFixed(1)+').';
  M.learned.unshift({t:war.time,text});if(M.learned.length>40)M.learned.length=40;
  W.news(war,team,'learn',text);
 }
};
W.learnAttack=function(war     ,e     ,winner     ){
 /* An assault that was not part of an operation still teaches the defence where it is attacked from:
    the ground in front of a position that held is remembered as ground the other side came over. */
 if(winner!=null&&winner!==e.attacker){
  W.learnDanger(war,e.attacker,e,.6);
 }
};
/* Ground that has cost a side: lorries lost on it, raids that came from it. Remembered on the routing
   grid, fading over days; convoys drive round it if they can. */
W.learnDanger=function(war     ,team     ,at     ,amount     ){
 const map=W.mapOf(war),R=map.route,M=war.memory[team];
 const cx=Math.floor(at.x/W.RCELL),cy=Math.floor(at.y/W.RCELL);
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=R.rw||y>=R.rh)continue;
  const i=y*R.rw+x,f=1-Math.hypot(dx,dy)/3.2;if(f<=0)continue;
  M.danger[i]=+clamp((M.danger[i]||0)+amount*f,0,4).toFixed(3);
 }
 war.routeStamp++;
 const text='Lorries now go round the ground near '+W.placeName(war,at)+' where '+W.TEAMS[team].name+' has lost men and vehicles.';
 /* One note for one stretch of ground, not one per lorry lost on it. */
 if(!M.learned.some((l     )=>l.at&&war.time-l.t<6*60&&Math.hypot(l.at.x-at.x,l.at.y-at.y)<1500)){M.learned.unshift({t:war.time,text,at:{x:Math.round(at.x),y:Math.round(at.y)}});if(M.learned.length>40)M.learned.length=40;}
};
W.forgetDanger=function(war     ){
 for(const M of war.memory){for(const k in M.danger){M.danger[k]=+(M.danger[k]*.86).toFixed(3);if(M.danger[k]<.05)delete M.danger[k];}}
 war.routeStamp++;
};
W.memoryConvoy=function(war     ,u     ,t     ,ok     ){const M=war.memory[u.team];M.convoys.sent++;if(!ok)M.convoys.lost++;};

/* ---- the works ---------------------------------------------------------------------------------------- */

W.commandWorks=function(war     ,team     ){
 const map=W.mapOf(war),need=W.needs(war,team);
 const jobs=[];
 for(const f of war.facilities){
  if(f.owner!==team||f.hp<=20)continue;
  const K=W.FACILITIES[f.kind];if(!K.recipes.length)continue;
  const rg=war.regions[map.regionAt(f.x,f.y)];
  let v=0;
  for(const rc of W.recipesFor(f)){
   let s=0;for(const k in rc.out)s+=need[k]||0;
   if(rc.vehicle)s=W.vehicleNeed(war,team,rc.vehicle)*.8;
   /* Inputs on hand or in the side's stores. */
   let have=1;for(const k in rc.in){const on=W.stock(f,k)+((W.needs(war,team)&&war._needs[team].have[k])||0)*.5;have=Math.min(have,clamp(on/(rc.in[k]*4),0,1));}
   v=Math.max(v,s*(.35+.65*have));
  }
  if(rg.contested)v*=.4;
  jobs.push({kind:'operate',ref:f.id,at:f,value:v,max:1});
 }
 for(const s of war.sites){
  if(s.owner!==team)continue;
  const site=map.sites[s.id],K=W.SITE_KINDS[site.kind];
  const rg=war.regions[site.region];
  if(rg.contested)continue;
  let v=(need[K.yields]||0)*site.rich;
  if(W.total(s)>=120)v*=.2;                       // the pile is waiting for lorries, not hands
  /* Ground at the front is dangerous work. */
  if(map.regions[site.region].links.some((l     )=>war.regions[l].owner===1-team))v*=.6;
  if(!war.inSupply||!war.inSupply[team][site.region])v*=.5;
  jobs.push({kind:'harvest',ref:s.id,at:site,value:v,max:2});
 }
 jobs.sort((a,b)=>b.value-a.value);
 const parties=war.units.filter((u     )=>u.team===team&&u.kind==='works'&&free(war,u));
 const taken     ={};
 /* Keep a party at its job unless something is much better. */
 const assigned=new Map();
 for(const u of parties){
  const t=u.task;
  if(t.type==='operate'||t.type==='harvest'){const key=t.type+':'+(t.facility??t.site);const j=jobs.find(j=>j.kind+':'+j.ref===key);if(j&&j.value>.05){assigned.set(u.id,j);taken[key]=(taken[key]||0)+1;}}
 }
 for(const u of parties){
  const cur=assigned.get(u.id);
  let best=null,bs=-Infinity;
  for(const j of jobs){
   const key=j.kind+':'+j.ref;
   if((taken[key]||0)>=j.max&&cur!==j)continue;
   const s=j.value/(1+W.distance(u,j.at)/8000);
   if(s>bs){bs=s;best=j;}
  }
  if(!best||best.value<.04)continue;
  if(cur&&cur!==best&&bs<cur.value/(1+W.distance(u,cur.at)/8000)*1.4)continue;
  if(cur===best)continue;
  if(cur){taken[cur.kind+':'+cur.ref]--;}
  taken[best.kind+':'+best.ref]=(taken[best.kind+':'+best.ref]||0)+1;
  u.task=best.kind==='operate'?{type:'operate',facility:best.ref}:{type:'harvest',site:best.ref};
  assigned.set(u.id,best);
 }
};

/* ---- building ---------------------------------------------------------------------------------------- */

const FORT_ORDER=['trench','wire','bunker','pillbox','mines','atpit','tanktrap'];
const FORT_POINTS     ={foxholes:.5,trench:1,wire:.6,bunker:3,pillbox:2.2,mines:1,atpit:.7,tanktrap:.6};
/* A spot near a road, if there is one within `r` of where it was wanted: lorries have to get to a dump. */
W.nearRoad=function(war     ,p     ,r     ){
 const map=W.mapOf(war),RG=map.route;
 const cx=Math.floor(p.x/W.RCELL),cy=Math.floor(p.y/W.RCELL),k=Math.ceil(r/W.RCELL);
 let best=null,bd=Infinity;
 for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=RG.rw||y>=RG.rh)continue;const i=y*RG.rw+x;if(!RG.road[i]||RG.water[i])continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best={x:x*W.RCELL+W.RCELL/2+40,y:y*W.RCELL+W.RCELL/2+40};}}
 return best||p;
};
W.commandBuild=function(war     ,team     ,A     ){
 const map=W.mapOf(war),D=war.doctrine[team];
 const open=war.structures.filter((s     )=>s.team===team&&s.built<1);
 const engineers=war.units.filter((u     )=>u.team===team&&u.kind==='engineers');
 const cap=3+engineers.length;
 const plan=(type     ,at     ,why     ,extra      )=>{
  if(open.length>=cap&&!(extra&&extra.urgent))return null;
  if(war.structures.some((s     )=>s.team===team&&s.type===type&&W.distance(s,at)<(type==='dump'?500:120)))return null;
  const s=W.placeStructure(war,team,type,at,{why,...(extra||{})});
  if(s){open.push(s);s.urgent=!!(extra&&extra.urgent);}
  return s;
 };
 /* Blown bridges on our ground: first, always. */
 for(const b of war.bridges){
  if(b.hp>0)continue;
  const mb=map.bridges[b.id];
  if(war.regions[mb.region].owner!==team)continue;
  if(war.structures.some((s     )=>s.type==='bridge'&&s.bridge===b.id))continue;
  plan('bridge',mb,'the bridge was blown',{bridge:b.id,urgent:true});
 }
 /* Every garrisoned front region: a hub in reach, then works by threat. */
 for(const r of A.front){
  const post=A.post[r],f=A.facing[r];
  const holders=war.units.filter((u     )=>u.team===team&&u.task&&u.task.type==='garrison'&&u.task.region===r);
  if(!holders.length)continue;
  const hub=war.structures.some((s     )=>s.team===team&&W.STRUCTS[s.type].hub&&W.distance(s,post)<W.HUB_REACH);
  if(!hub)plan('dump',W.nearRoad(war,{x:post.x-f.x*450,y:post.y-f.y*450},600),'the garrison at '+map.regions[r].name+' has nothing to draw from',{urgent:true});
  const want=clamp((A.threat[r]*.8+A.value[r]*.35)*D.fortify,1,9);
  let have=0;
  for(const s of war.structures)if(s.team===team&&W.distance(s,post)<600)have+=(FORT_POINTS[s.type]||0)*(s.built>=1?W.worth(s):.8);
  if(have>=want)continue;
  const armourSeen=W.known(war,team).some((c     )=>c.kind==='tank'||c.kind==='carrier');
  for(const type of FORT_ORDER){
   if(type==='bunker'&&want<3.5)continue;
   if(type==='pillbox'&&want<5)continue;
   if(type==='mines'&&want<5.5)continue;
   if((type==='atpit'||type==='tanktrap')&&!armourSeen)continue;
   const count=war.structures.filter((s     )=>s.team===team&&s.type===type&&W.distance(s,post)<600).length;
   const limit=type==='trench'?2:type==='wire'?2:1;
   if(count>=limit)continue;
   const side={x:-f.y,y:f.x},k=count?(count%2?1:-1)*180:0;
   const fwd=type==='wire'?160:type==='mines'?300:type==='tanktrap'?220:0;
   const at={x:post.x+f.x*fwd+side.x*k,y:post.y+f.y*fwd+side.y*k};
   const c=map.coverAt(at.x,at.y);if(c===W.COVER.WATER)continue;
   if(plan(type,at,'the threat opposite '+map.regions[r].name,{angle:CinderDMath.atan2(f.y,f.x)}))break;
  }
 }
 /* A command post and a field hospital behind the middle of the front, and an observation post on high ground. */
 if(A.front.length){
  let cx=0,cy=0;for(const r of A.front){cx+=map.regions[r].x;cy+=map.regions[r].y;}cx/=A.front.length;cy/=A.front.length;
  const city=map.towns.find((t     )=>t.capital===team);
  const dx=city.x-cx,dy=city.y-cy,dl=Math.hypot(dx,dy)||1;
  if(!war.structures.some((s     )=>s.team===team&&s.type==='hq'))plan('hq',{x:cx+dx/dl*1600,y:cy+dy/dl*1600},'the front wants a command post');
  if(!war.structures.some((s     )=>s.team===team&&s.type==='hospital'))plan('hospital',{x:cx+dx/dl*2600,y:cy+dy/dl*2600},'the wounded have a long way to go');
  const hot=A.front.slice().sort((a     ,b     )=>A.threat[b]-A.threat[a])[0];
  if(hot!=null&&!war.structures.some((s     )=>s.team===team&&s.type==='watch'&&W.distance(s,map.regions[hot])<2500)){
   let best=null,bh=-1;const g=map.regions[hot];
   for(let k=0;k<16;k++){const a=k/16*Math.PI*2,p={x:g.x+CinderDMath.cos(a)*700,y:g.y+CinderDMath.sin(a)*700};if(map.regionAt(p.x,p.y)!==hot)continue;const h=map.hAt(p.x,p.y);if(h>bh){bh=h;best=p;}}
   if(best)plan('watch',best,'to see across the line');
  }
 }
 /* Roads cut up on our side. */
 const R=map.route;let roads=0;
 for(const k in war.roadWear){
  if(roads>=2)break;
  if(war.roadWear[k]<.45)continue;
  const i=+k,p={x:(i%R.rw)*W.RCELL+W.RCELL/2,y:Math.floor(i/R.rw)*W.RCELL+W.RCELL/2};
  if(W.ownerAt(war,p)!==team)continue;
  if(plan('roadwork',p,'the road is cut up'))roads++;
 }
 /* Engineers to the sites: the urgent first, then where the stores have arrived, then the nearest. */
 const sites=war.structures.filter((s     )=>s.team===team&&s.built<1);
 const busy=new Set(engineers.filter((u     )=>u.task&&u.task.type==='build').map((u     )=>u.task.structure));
 const shareOf=(s     )=>{const K=W.STRUCTS[s.type];let share=1;for(const k in K.cost)share=Math.min(share,((s.delivered[k]||0)+W.stock(s,k))/K.cost[k]);return share;};
 const count     ={};for(const u of engineers)if(u.task&&u.task.type==='build')count[u.task.structure]=(count[u.task.structure]||0)+1;
 for(const u of engineers){
  if(!free(war,u))continue;
  if(u.task.type==='build'){
   const cur=sites.find((s     )=>s.id===u.task.structure);
   /* Stay, unless it is waiting on stores and something else is not. */
   if(cur&&!(cur.labour>=W.STRUCTS[cur.type].labour*shareOf(cur)-1e-6&&sites.some((s     )=>s!==cur&&shareOf(s)>=.99&&(count[s.id]||0)<1)))continue;
   if(cur)count[cur.id]--;
  }
  let best=null,bs=-Infinity;
  for(const s of sites){
   if((count[s.id]||0)>=(s.urgent?2:1))continue;
   const K=W.STRUCTS[s.type];
   let share=1;for(const k in K.cost)share=Math.min(share,((s.delivered[k]||0)+W.stock(s,k))/K.cost[k]);
   const sc=(s.urgent?3:1)*(.3+share)/(1+W.distance(u,s)/3000);
   if(sc>bs){bs=sc;best=s;}
  }
  if(best){u.task={type:'build',structure:best.id};busy.add(best.id);count[best.id]=(count[best.id]||0)+1;W.say(war,u,'Sent to build a '+W.STRUCTS[best.type].label.toLowerCase()+' at '+W.placeName(war,best)+'.');}
 }
};

/* ---- hauling -------------------------------------------------------------------------------------------- */

/* Every place that wants something says so. */
W.requests=function(war     ,team     ){
 const out=[];
 const map=W.mapOf(war);
 const D=war.doctrine[team];
 /* Dumps and bunkers: for the men and the works round them. */
 const hubs=war.structures.filter((s     )=>s.team===team&&s.built>=1&&W.STRUCTS[s.type].storage);
 const units=war.units.filter((u     )=>u.team===team&&!u.gone);
 for(const h of hubs){
  let men=0,mortars=0,at=0;
  for(const u of units){if(W.distance(u,h)>1800)continue;if(u.kind==='lorry')continue;men+=u.men.length;if(u.kind==='mortar')mortars++;if(u.kind==='at')at++;}
  let upkeep=0;for(const s of war.structures)if(s.team===team&&s.built>=1&&W.distance(s,h)<W.HUB_REACH)upkeep+=W.STRUCTS[s.type].upkeep||0;
  const front=A_FRONT(war,team,h);
  const days=D.stockDays*(front?1:.5);
  const want     ={rations:men*.25*days,medical:men*.03+2,garrison:upkeep*days+(W.STRUCTS[h.type].hub?4:0),fuel:2};
  /* The rounds the units round it fire, nature by nature: enough to fill them up once and more at the front. */
  for(const n in hubAmmo(war,team,h))want[n]=hubAmmo(war,team,h)[n]*(front?1.4:.7);
  h._want=want;h._wantAt=war.time;
  for(const k in want){const gap=want[k]-W.stock(h,k);const ammo=W.ITEMS[k]&&W.ITEMS[k].group==='ammo';if(gap>(ammo?.4:1.5))out.push({to:h,item:k,qty:gap,priority:(front?1.4:1)*(ammo||k==='rations'?1.3:k==='garrison'?1.1:.9)*clamp(gap/Math.max(1,want[k]),.2,1)});}
 }
 /* Building sites. */
 for(const s of war.structures){
  if(s.team!==team||s.built>=1)continue;
  const n=W.stillNeeds(s);
  for(const k in n){const gap=n[k]-W.stock(s,k);if(gap>.5)out.push({to:s,item:k,qty:gap,priority:s.urgent?1.6:1});}
 }
 /* The works: inputs for a few hours of work, for works that have a crew or are about to. */
 const need=W.needs(war,team);
 for(const f of war.facilities){
  if(f.owner!==team)continue;
  const K=W.FACILITIES[f.kind];
  if(!K.recipes.length)continue;
  const crewed=war.units.some((u     )=>u.team===team&&u.kind==='works'&&u.task&&u.task.type==='operate'&&u.task.facility===f.id);
  if(!crewed)continue;
  const rc=K.recipes.find((r     )=>r.key===(f.recipe||W.chooseRecipe(war,f)))||K.recipes[0];
  for(const k in rc.in){const gap=rc.in[k]*6-W.stock(f,k);if(gap>1)out.push({to:f,item:k,qty:gap,priority:.9+(need[Object.keys(rc.out)[0]]||0)*.5});}
 }
 /* The depot takes in what the works make, and what the sites have dug, unless it is wanted by a works. */
 const depot=W.depotOf(war,team);
 if(depot){
  for(const f of war.facilities){
   if(f.owner!==team||f===depot)continue;
   const K=W.FACILITIES[f.kind];
   const outs     =new Set();for(const rc of K.recipes)for(const k in rc.out)outs.add(k);
   for(const k of outs){const n=W.stock(f,k);if(n>=8)out.push({to:depot,from:f,item:k,qty:n,priority:.7+(need[k]||0)*.6});}
  }
 }
 return out;
};
/* What the units within reach of a hub would draw to fill up, in crates by nature. */
function hubAmmo(war     ,team     ,h     ){
 h._ammoWant=h._ammoAt===war.time?h._ammoWant:null;
 if(h._ammoWant)return h._ammoWant;
 const out     ={};
 for(const u of war.units){
  if(u.team!==team||u.gone||u.kind==='lorry'||W.distance(u,h)>1800)continue;
  const L=W.unitLoad(war,u);
  for(const n in L){const per=W.ITEMS[n]?W.ITEMS[n].perCrate:1000;out[n]=(out[n]||0)+L[n]/per;}
 }
 h._ammoWant=out;h._ammoAt=war.time;
 Object.defineProperty(h,'_ammoWant',{value:out,enumerable:false,writable:true,configurable:true});
 Object.defineProperty(h,'_ammoAt',{value:war.time,enumerable:false,writable:true,configurable:true});
 return out;
}
function A_FRONT(war     ,team     ,p     ){
 const map=W.mapOf(war),r=map.regionAt(p.x,p.y);
 return map.regions[r].links.some((l     )=>war.regions[l].owner!==team)||war.regions[r].owner!==team;
}
/* Who has it: the depot, the works' yards (what they make), the sites' piles, the dumps that hold more
   than they need. */
W.sources=function(war     ,team     ,item     ){
 const out=[];
 for(const f of war.facilities){
  if(f.owner!==team||W.stock(f,item)<1)continue;
  const K=W.FACILITIES[f.kind];
  const isInput=K.recipes.some((rc     )=>rc.in[item]);
  if(isInput&&f.kind!=='depot')continue;
  out.push({o:f,have:W.stock(f,item)-(f.kind==='depot'?(item==='rations'?20:W.ITEMS[item]&&W.ITEMS[item].group==='ammo'?2:2):0)});
 }
 for(const s of war.sites)if(s.owner===team&&W.stock(s,item)>=2)out.push({o:s,have:W.stock(s,item)});
 for(const s of war.structures)if(s.team===team&&s.built>=1&&s.type==='dump'&&W.stock(s,item)>=6){
  /* A dump — the one at the railhead stub above all — is a source for the dumps forward of it, of what it
     holds over what it wants itself. Without the second half, two dumps passed the same crates back and forth. */
  const own=s._want&&war.time-(s._wantAt||-1e9)<120?(s._want[item]||0)*1.2:0;
  const spare=W.stock(s,item)-own;
  if(spare>=4)out.push({o:s,have:spare,dump:true});
 }
 return out.filter(x=>x.have>=1);
};
/* Every idle lorry takes the job worth most for the driving. */
W.dispatch=function(war     ,team     ){
 const lorries=war.units.filter((u     )=>u.team===team&&u.kind==='lorry'&&!u.gone&&!u.engaged&&!u.order&&u.vehicle&&u.vehicle.hp>0&&(!u.task||u.task.type==='idle'));
 if(!lorries.length)return;
 /* Low on fuel: to the depot first. Wounded aboard: to a hospital first. */
 for(const u of lorries){
  if(u.wounded.length){u.task={type:'evac',carrying:true};continue;}
  if(u.vehicle.fuel<.6){const d=W.depotOf(war,team);if(d){u.task={type:'refit',at:d.id};}}
 }
 const reqs=W.requests(war,team);
 if(!reqs.length)return;
 /* What is already on its way, and already promised. */
 const incoming     ={},promised     ={};
 for(const u of war.units){if(u.team!==team||!u.task||u.task.type!=='haul')continue;const t=u.task;
  for(const k in t.items){incoming[t.to+':'+k]=(incoming[t.to+':'+k]||0)+t.items[k];if(t.phase==='load')promised[t.from+':'+k]=(promised[t.from+':'+k]||0)+t.items[k];}}
 const M=war.memory[team],RG=W.mapOf(war).route;
 const danger=(p     )=>M.danger[Math.floor(p.y/W.RCELL)*RG.rw+Math.floor(p.x/W.RCELL)]||0;
 const srcCache     ={};
 /* How far a place is from its own side's city: forward means further from it. */
 const city=W.mapOf(war).towns.find((t     )=>t.capital===team);
 const back=(p     )=>Math.hypot(p.x-city.x,p.y-city.y);
 for(const u of lorries){
  if(u.task&&u.task.type!=='idle')continue;
  let best=null,bs=0;
  const NR=war._noRoute&&war._noRoute[team]||{};
  for(const q of reqs){
   if(NR[q.to.id]>war.time)continue;
   const key=q.to.id+':'+q.item;
   const left=q.qty-(incoming[key]||0);if(left<1.5)continue;
   const srcs=q.from?[{o:q.from,have:W.stock(q.from,q.item)}]:(srcCache[q.item]||(srcCache[q.item]=W.sources(war,team,q.item)));
   for(const s of srcs){
    if(s.o===q.to||s.dump&&q.to.kind==='depot')continue;
    const avail=s.have-(promised[s.o.id+':'+q.item]||0);if(avail<1)continue;
    if(s.dump&&W.distance(s.o,q.to)<800)continue;
    if(s.dump&&back(q.to)<=back(s.o)+300)continue;
    const n=Math.min(avail,left,30);
    const km=(W.distance(u,s.o)+W.distance(s.o,q.to))/1000;
    const risk=Math.max(danger(s.o),danger(q.to),danger({x:(s.o.x+q.to.x)/2,y:(s.o.y+q.to.y)/2}));
    const sc=q.priority*n/(km*2+6)*(1/(1+risk*war.doctrine[team].dangerAvoid*.4));
    if(sc>bs){bs=sc;best={q,s,n};}
   }
  }
  if(!best)continue;
  const items={[best.q.item]:best.n};
  let room=30-best.n;
  /* Fill the rest of the lorry with whatever else that place wants from the same source. */
  for(const q of reqs){
   if(room<1)break;
   if(q.to!==best.q.to||q.item===best.q.item)continue;
   const src=best.s.o,FK=src.kind&&W.FACILITIES[src.kind];
   if(FK&&src.kind!=='depot'&&FK.recipes.some((rc     )=>rc.in[q.item]))continue;
   if(src.type==='dump'&&src._want&&W.stock(src,q.item)-(src._want[q.item]||0)*1.2<1)continue;
   const avail=W.stock(best.s.o,q.item)-(promised[best.s.o.id+':'+q.item]||0)-(best.s.o.kind==='depot'?5:0);
   const left=q.qty-(incoming[q.to.id+':'+q.item]||0);
   const n=Math.min(avail,left,room);if(n<1)continue;
   items[q.item]=(items[q.item]||0)+n;room-=n;
  }
  if(!W.reachable(war,best.s.o,best.q.to,'wheeled')||!W.reachable(war,u,best.s.o,'wheeled')){(war._noRoute=war._noRoute||[{},{}])[team][best.q.to.id]=war.time+6*60;continue;}
  for(const k in items){incoming[best.q.to.id+':'+k]=(incoming[best.q.to.id+':'+k]||0)+items[k];promised[best.s.o.id+':'+k]=(promised[best.s.o.id+':'+k]||0)+items[k];}
  u.task={type:'haul',from:W.storeRef(best.s.o),to:W.storeRef(best.q.to),items,phase:'load',since:war.time};
  u.route=null;
  /* Ground that has cost lorries: an escort if there is one to spare. */
  const risk=Math.max(danger(best.s.o),danger(best.q.to));
  if(risk>war.doctrine[team].convoyEscortDanger){
   const esc=war.units.find((v     )=>v.team===team&&(v.kind==='carrier'||v.kind==='rifles')&&free(war,v)&&(v.task.type==='rest'||v.task.type==='idle')&&W.distance(v,u)<3000);
   if(esc){esc.task={type:'escort',convoy:u.id};W.say(war,esc,'Escorting '+u.name+' past '+W.placeName(war,best.q.to)+'.');}
  }
 }
};

/* ---- raids and patrols ------------------------------------------------------------------------------- */

W.commandRaids=function(war     ,team     ,A     ){
 const map=W.mapOf(war),D=war.doctrine[team];
 const raiders=war.units.filter((u     )=>u.team===team&&u.kind==='raiders'&&free(war,u)&&u.fatigue<.5);
 if(!raiders.length)return;
 const targets=[];
 const lorrySeen=W.known(war,team,36*60).filter((c     )=>c.kind==='lorry');
 const traffic=(p     )=>lorrySeen.filter((c     )=>Math.hypot(c.x-p.x,c.y-p.y)<1600).length;
 for(const b of war.bridges){
  if(b.hp<=0)continue;
  const mb=map.bridges[b.id];
  if(war.regions[mb.region].owner!==1-team)continue;
  const tr=traffic(mb);
  const value=1+tr*.8+(mb.rail?2:0);
  targets.push({kind:'bridge',id:b.id,x:mb.x,y:mb.y,value,why:'their lorries cross it'+(mb.rail?' and so do their trains':'')});
 }
 const P=war.picture[team];
 for(const id in P.structures){const s=P.structures[id];if(s.type!=='dump'||s.team!==1-team)continue;targets.push({kind:'dump',id:s.id,x:s.x,y:s.y,value:2.6,why:'it feeds their line'});}
 for(const f of war.facilities)if(f.owner===1-team&&!map.towns[f.town].capital&&f.kind!=='depot')targets.push({kind:'works',id:f.id,x:f.x,y:f.y,value:2,why:'it is their '+f.label.toLowerCase()});
 /* A road their lorries use, behind their line. */
 for(const c of lorrySeen){if(W.ownerAt(war,c)!==1-team)continue;targets.push({kind:'convoy',id:null,x:c.x,y:c.y,value:1.6,why:'their lorries use this road'});}
 if(!targets.length)return;
 const taken=new Set(war.units.filter((u     )=>u.team===team&&u.task&&u.task.type==='raid').map((u     )=>u.task.target.kind+':'+(u.task.target.id??Math.round(u.task.target.x/500))));
 for(const u of raiders){
  let best=null,bs=0;
  for(const t of targets){
   const key=t.kind+':'+(t.id??Math.round(t.x/500));
   if(taken.has(key))continue;
   const guard=W.believedNear(war,team,t,600).strength;
   const depth=W.distance(t,u)/1000;
   const sc=t.value*D.raidAppetite/(1+guard*1.5+depth*.12);
   if(sc>bs){bs=sc;best=t;}
  }
  if(!best||bs<.45)continue;
  taken.add(best.kind+':'+(best.id??Math.round(best.x/500)));
  /* A lying-up place short of it, on its own side if it can, in cover if there is any. */
  const dx=best.x-u.x,dy=best.y-u.y,dl=Math.hypot(dx,dy)||1;
  let lie={x:best.x-dx/dl*900,y:best.y-dy/dl*900};
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2,p={x:lie.x+CinderDMath.cos(a)*300,y:lie.y+CinderDMath.sin(a)*300};if(map.coverAt(p.x,p.y)===W.COVER.FOREST){lie=p;break;}}
  if(best.kind==='convoy')lie={x:best.x+(-dy/dl)*150,y:best.y+(dx/dl)*150};
  u.task={type:'raid',target:{kind:best.kind,id:best.id,x:Math.round(best.x),y:Math.round(best.y)},lie:{x:Math.round(lie.x),y:Math.round(lie.y)},phase:'arm',why:best.why};
  W.say(war,u,'Detailed to raid the '+best.kind+' at '+W.placeName(war,best)+'.');
 }
};
W.commandRecon=function(war     ,team     ,A     ){
 const map=W.mapOf(war);
 const scouts=war.units.filter((u     )=>u.team===team&&u.kind==='recon'&&free(war,u)&&u.task.type!=='recon'&&u.fatigue<.6);
 if(!scouts.length)return;
 /* Where the picture is oldest along the line. */
 const cands=A.enemyFront.map((rid     )=>{const g=map.regions[rid];const b=W.believedNear(war,team,g,1500);return{rid,g,age:b.seen?b.fresh:9999};}).sort((a     ,b     )=>b.age-a.age);
 for(const u of scouts){
  const c=cands.shift();if(!c||c.age<4*60)break;
  u.task={type:'recon',at:{x:Math.round(c.g.x),y:Math.round(c.g.y)},region:c.rid};
  W.say(war,u,'Out to look at '+c.g.name+'.');
 }
};

/* ---- care ---------------------------------------------------------------------------------------------- */

W.commandCare=function(war     ,team     ,A     ){
 /* The wounded. */
 const medics=war.units.filter((u     )=>u.team===team&&u.kind==='medics'&&free(war,u));
 const hosp=war.facilities.filter((f     )=>f.kind==='hospital'&&f.owner===team).concat(war.structures.filter((s     )=>s.team===team&&s.type==='hospital'&&s.built>=1));
 const hurt=war.units.filter((u     )=>u.team===team&&!u.gone&&u.wounded.length>=1&&!u.engaged&&!hosp.some((h     )=>W.distance(h,u)<600))
  .map((u     )=>({o:u,n:u.wounded.length,unit:u.id}))
  .concat(war.structures.filter((s     )=>s.team===team&&s.built>=1&&(s.casualties||[]).length&&s.type!=='hospital').map((s     )=>({o:s,n:s.casualties.length,hub:s.id})))
  .sort((a     ,b     )=>b.n-a.n);
 for(const v of hurt){
  if(war.units.some((m     )=>m.task&&m.task.type==='evac'&&(m.task.unit&&m.task.unit===v.unit||m.task.hub&&m.task.hub===v.hub)))continue;
  const m=medics.sort((a     ,b     )=>W.distance(a,v.o)-W.distance(b,v.o)).shift();if(!m)break;
  m.task=v.hub?{type:'evac',hub:v.hub}:{type:'evac',unit:v.unit};W.say(war,m,'Going for '+v.n+' wounded at '+W.placeName(war,v.o)+'.');
 }
 /* Worn out, hungry, empty, half gone: back to refit. */
 for(const u of war.units){
  if(u.team!==team||u.gone||!free(war,u))continue;
  const K=W.KINDS[u.kind];
  const n=W.fit(war,u),full=K.men;
  const empty=W.combatant(u)&&W.fireFactor(war,u)<.45;
  const reasons=[];
  if(n<full*.55)reasons.push('under strength');
  if(u.hunger>20)reasons.push('hungry');
  if(empty)reasons.push('short of rounds');
  if(u.fatigue>.88)reasons.push('worn out');
  if(u.wounded.length>=3)reasons.push('carrying wounded');
  if(!reasons.length)continue;
  /* Not if it is the only thing holding a threatened piece of the line and it still has rounds. */
  if(u.task.type==='garrison'&&!empty&&A.threat[u.task.region]>1&&!war.units.some((v     )=>v!==u&&v.team===team&&v.task&&v.task.type==='garrison'&&v.task.region===u.task.region))continue;
  const store=n<full*.55?W.depotOf(war,team):W.nearestStore(war,team,u,true);
  if(!store)continue;
  u.task={type:'refit',at:store.id};
  W.say(war,u,'Pulled back to refit at '+W.placeName(war,store)+': '+reasons.join(', ')+'.');
 }
 /* New men into new units, when there are weapons. */
 const count=(k     )=>war.units.filter((u     )=>u.team===team&&u.kind===k&&!u.gone).length;
 const S=W.SCALES[war.scale]||W.SCALES.standard;
 for(let i=0;i<3;i++){
  const kind=count('rifles')<S.rifles*1.3?'rifles':count('engineers')<S.engineers?'engineers':count('works')<S.works+1?'works':null;
  if(!kind||!W.raise(war,team,kind))break;
 }
 /* Vehicles finished with nobody to crew them. */
 if(war.waitingVehicles&&war.waitingVehicles.length){
  const keep=[];for(const v of war.waitingVehicles){if(v.team===team&&war.pool[team].length>=W.KINDS[v.kind].men){const d=W.depotOf(war,team);W.newVehicle(war,team,v.kind,d);}else keep.push(v);}war.waitingVehicles=keep;
 }
};

/* ---- the clock --------------------------------------------------------------------------------------- */

W.command=function(war     ,team     ){
 const A=W.assess(war,team);
 war._assess=war._assess||[null,null];war._assess[team]=A;
 if(delegated(war,team,'front')){W.commandFront(war,team,A);W.commandAttack(war,team,A);}
 if(delegated(war,team,'production'))W.commandWorks(war,team);
 if(delegated(war,team,'works'))W.commandBuild(war,team,A);
 if(delegated(war,team,'raids')){W.commandRaids(war,team,A);W.commandRecon(war,team,A);}
 W.commandCare(war,team,A);
};
const WEATHER=['CLEAR','CLEAR','OVERCAST','OVERCAST','RAIN','FOG','STORM'];
W.weatherStep=function(war     ){
 const r=W.rng(war.seed^Math.floor(war.time/360)*977);
 const cur=war.weather.kind;
 if(r()<.55)return;
 const next=WEATHER[Math.floor(r()*WEATHER.length)];
 if(next!==cur){war.weather.kind=next;W.news(war,null,'weather',{CLEAR:'The weather clears.',OVERCAST:'Cloud comes over.',RAIN:'It is raining: the trenches will suffer.',FOG:'Fog: nobody sees much.',STORM:'A storm: rain, wind and roads turning to mud.'}[next]);}
};
/* One minute of the war. */
W.tick=function(war     ){
 if(war.result)return;
 war.time+=1;
 const m=war.time;
 for(const u of war.units)if(!u.gone&&!u.engaged)W.moveUnit(war,u,1);
 let grid=null;
 if(m%2===0){grid=W.spatial(war);W.observe(war,grid);W.startEngagements(war,grid);}
 const active=war.engagements.filter((e     )=>!e.done);
 if(active.length){grid=grid||W.spatial(war);for(const e of active){if(m%5===0)W.pullIn(war,e,grid);W.fightMinute(war,e,grid);}}
 if(war.engagements.length>60)war.engagements=war.engagements.filter((e     )=>!e.done||war.time-e.end<12*60);
 if(m%5===0){for(const u of war.units)if(!u.gone)W.doTask(war,u,5);
  /* Player orders: done when the unit is idle again. */
  for(const u of war.units)if(u.order&&u.task&&u.task.type==='idle'&&war.time-(u.orderAt||0)>10)u.order=null;}
 if(m%15===0){for(const team of [0,1])if(delegated(war,team,'logistics'))W.dispatch(war,team);}
 if(m%60===0){
  for(const u of war.units)if(!u.gone){W.liveUnit(war,u,1);if(!u.engaged&&(u.task.type!=='haul'))W.resupply(war,u);}
  for(const u of war.units)if(u.gone&&!u.goneAt)u.goneAt=war.time;
  W.produce(war,1);
  W.updateTerritory(war);
  W.mendWounded(war);
  W.casualtyChain(war);
  W.command(war,(m/60)%2);
 }
 if(m%60===30)W.command(war,((m-30)/60+1)%2);
 if(m%360===0)W.weatherStep(war);
 const tod=m%1440;
 if(tod===0){W.upkeep(war);W.forgetDanger(war);}
 if(tod===6*60){W.imports(war);W.drafts(war);}
 if(tod===8*60||tod===18*60)W.runTrains(war);
 if(m%60===0)W.checkEnd(war);
};
W.step=function(war     ,minutes     ){
 const n=Math.max(0,Math.floor(minutes));
 for(let i=0;i<n&&!war.result;i++){
  /* (The world 7.22: a fight being fought in the window of somebody walking the war's ground is the battle's, and the war
     goes on round it; one being fought from the war's own screen stops the war, as it did) */
  if(war.engagements.some((e     )=>e.tactical&&e.tactical.status==='fighting'&&!e.tactical.live))break;
  W.tick(war);
 }
};
/* The war ends when a side loses its city, or has nothing left to fight with. */
W.checkEnd=function(war     ){
 const map=W.mapOf(war);
 for(const team of [0,1]){
  const city=map.towns.find((t     )=>t.capital===team);
  if(war.regions[city.region].owner===1-team){war.result={winner:1-team,why:W.TEAMS[1-team].name+' has taken '+city.name+', the railhead of '+W.TEAMS[team].name+'.',t:war.time};}
  const fighting=war.units.filter((u     )=>u.team===team&&!u.gone&&W.combatant(u)&&W.fit(war,u)>0).length;
  if(!fighting&&war.pool[team].length<8)war.result={winner:1-team,why:W.TEAMS[team].name+' has nobody left to fight with.',t:war.time};
 }
 if(war.result)W.news(war,null,'end','The war is over: '+war.result.why);
};
})(typeof globalThis!=='undefined'?globalThis:this);
