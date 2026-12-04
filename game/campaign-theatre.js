/* GENERATED from src/campaign-theatre.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The ground, and the fact that it is connected to other ground.

   The front was a chain and an index. `c.front` counted from 0 to 7; winning added one and
   losing subtracted one. That is a corridor, and a corridor has no decisions in it: there is
   only ever one place to attack, so the campaign never asks you where, only whether you can
   win there.

   A front is a NETWORK. Sectors touch other sectors; a road runs from the railhead forward and
   everything you hold hangs off it; and the two facts that make a map reactive are that
   holding ground costs something to hold and that ground can be cut off from behind.

   What that produces, without any of it being scripted:

     - A CHOICE OF AXIS. Several sectors are usually available. The cheap one is lightly held
       and worth nothing; the one that opens the map is the one they have reinforced.
     - FLANKS. Taking a sector puts you alongside things you were not next to before, and it
       puts the sector behind it at risk — including yours.
     - SUPPLY THAT CAN BE CUT. Every sector you hold is in supply only if a chain of sectors
       you hold runs back to the railhead. One sector lost in the wrong place and a third of
       the line is out of supply, which is not a penalty on a counter — campaign-stores.js
       reads it directly and the convoy simply does not arrive.
     - GROUND THAT GETS HARDER. A sector nobody has attacked for four operations has been dug
       in for four operations. Wire, trenches, ranges measured. The longer you leave it the
       worse it is, and that is a real reason to attack something before you are ready.
     - A SEASON. Weeks pass, the ground changes under everybody, and the biome each sector
       fights in follows the calendar rather than being a fixed property of the map.

   The enemy's decisions about all of this are not here — campaign-opfor.js owns those. This
   file owns the ground and what is true about it. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- the map ---------------------------------------------------------------------------------

   The eight sectors the campaign already had, plus the ground between and beside them, so the
   line has width as well as depth. `depth` is how far forward it is — 0 is our rear, 5 is
   theirs — and `links` is what it touches. Adjacency is symmetric and is completed below, so
   each pair only needs stating once. */
const EXTRA=[
 {key:'pumphouse',  name:'The pump house',      biome:'thaw',     size:140, note:'A brick shed, a weir, and the only dry crossing for a kilometre.'},
 {key:'sawmill',    name:'The sawmill',         biome:'woodland', size:170, note:'Stacked timber in rows, which is cover until it burns.'},
 {key:'orchards',   name:'The orchards',        biome:'summer',   size:200, note:'Regular trees on regular lines. Everything has a lane through it.'},
 {key:'cementworks',name:'The cement works',    biome:'ashen',    size:160, note:'Silos, hoppers and one very good observation post.'},
 {key:'signalhill', name:'Signal hill',         biome:'arid',     size:210, note:'Forty metres of height and everything for two kilometres under it.'},
 {key:'boneyard',   name:'The boneyard',        biome:'ashen',    size:150, note:'Where the last people to try this were left.'}
];

const LAYOUT={
 railhead   :{depth:0,value:3,depot:0,links:['millroad','watercross','pumphouse']},
 watercross :{depth:0,value:2,links:['pumphouse','millroad']},
 millroad   :{depth:1,value:2,links:['birchline','sawmill','pumphouse']},
 pumphouse  :{depth:1,value:2,links:['orchards','sawmill']},
 birchline  :{depth:2,value:2,links:['kilnworks','cementworks','sawmill']},
 sawmill    :{depth:2,value:1,links:['cementworks','orchards']},
 orchards   :{depth:2,value:2,links:['quarry','cementworks']},
 kilnworks  :{depth:3,value:3,links:['southsteppe','signalhill','cementworks']},
 cementworks:{depth:3,value:3,links:['signalhill','quarry']},
 quarry     :{depth:3,value:2,links:['signalhill','boneyard']},
 southsteppe:{depth:4,value:2,links:['citadel','signalhill']},
 signalhill :{depth:4,value:4,links:['citadel','boneyard']},
 boneyard   :{depth:4,value:1,links:['citadel']},
 citadel    :{depth:5,value:6,depot:1,links:[]}
};

/* The year. A campaign that runs twenty operations runs through a season, and the season is
   what everybody is actually fighting: the same wood in March and in August is two maps. */
const SEASONS=[
 {key:'deepwinter',label:'Deep winter', weeks:6, biome:'winter',   supply:.78,note:'Frozen ground, short days, and nothing moves at night.'},
 {key:'thaw',      label:'The thaw',    weeks:5, biome:'thaw',     supply:.62,note:'Roads gone. Everything that is not a road is worse.'},
 {key:'summer',    label:'Summer',      weeks:9, biome:'summer',   supply:1.0,note:'Dry, open, and visible from a long way off.'},
 {key:'burning',   label:'The burning', weeks:4, biome:'ashen',    supply:.86,note:'Standing crops and standing buildings, both alight.'},
 {key:'earlywinter',label:'First frost',weeks:5, biome:'winter',   supply:.84,note:'Mud sets hard. Everything that was stuck moves again.'}
];

const THEATRE={
 LAYOUT,SEASONS,
 /* Digging in. A sector nobody has touched hardens at this rate per operation, to a ceiling. */
 fortifyPerOperation:.14,
 fortifyCap:.92,
 /* What being attacked does to it: an assault wrecks the position whether or not it succeeds. */
 fortifyLostOnAssault:.45,
 /* Out of supply. A sector with no chain of friendly ground back to the railhead loses this
    much of its garrison's effectiveness and this much of its fortification per operation. */
 isolationDecay:.22,
 weeksPerOperation:1
};
C.theatreModel=THEATRE;

/* Push the extra ground onto the campaign's sector list, once, so `sector(c)` and everything
   that indexes SECTORS keeps working unchanged. */
if(!C.SECTORS.some((s     )=>s.key==='sawmill'))for(const s of EXTRA)C.SECTORS.push(s);
const INDEX=new Map(C.SECTORS.map((s     ,i     )=>[s.key,i]));

/* Symmetric adjacency, completed from the one-way list above. */
const NEIGHBOURS=(()=>{
 const map=new Map(Object.keys(LAYOUT).map(k=>[k,new Set()]));
 for(const [key,node] of Object.entries(LAYOUT))
  for(const other of node.links){
   if(!map.has(other))continue;
   map.get(key) .add(other);map.get(other) .add(key);
  }
 return map;
})();
C.sectorNeighbours=(key     )=>[...(NEIGHBOURS.get(key)||[])];

/* ---- state ------------------------------------------------------------------------------------ */

function create(c     ,rng     ){
 const nodes     ={};
 for(const [key,node] of Object.entries(LAYOUT)){
  const sector=C.SECTORS[(INDEX.get(key)       )];
  nodes[key]={
   key,depth:node.depth,value:node.value,
   /* Who holds it at the start. Our rear is ours, their rear is theirs, and the middle is
      theirs because that is what a campaign that starts with an attack means. */
   held:node.depth===0?0:1,
   fortification:node.depth>=3?.28+rng()*.3:node.depth===0?.1:.14+rng()*.2,
   /* How many of them are on it. The number the operation generator is handed, and the number
      the opposing command moves around. */
   garrison:Math.round(18+node.depth*6+node.value*3+rng()*10),
   /* How hard you have leaned on it, which is what makes them reinforce it. */
   pressure:0,
   supplied:true,
   contested:false,
   fought:0,
   lastFought:-99,
   note:sector?sector.note:''
  };
 }
 c.theatre={
  nodes,
  objective:'millroad',                       // what the next operation is for
  week:0,season:0,
  mine:1,theirs:Object.keys(LAYOUT).length-2,
  supplyFactor:1,
  events:[]
 };
 recompute(c);
 return c.theatre;
}

function ensure(c     )     {
 if(!c.theatre)create(c,C.makeRng((c.seed^0x2f1b)>>>0));
 return c.theatre;
}
C.theatreOf=ensure;

/* ---- supply ------------------------------------------------------------------------------------

   A flood fill from the railhead through ground we hold. Everything it reaches is in supply;
   everything it does not is on what it is carrying. The same fill run from the citadel decides
   the same thing for them, which is why cutting the road behind a sector is worth more than
   taking the sector. */
function fill(nodes     ,from     ,team     ){
 const seen=new Set();
 if(!nodes[from]||nodes[from].held!==team)return seen;
 const queue=[from];seen.add(from);
 while(queue.length){
  const key=queue.shift();
  for(const next of NEIGHBOURS.get(key)||[]       ){
   if(seen.has(next)||!nodes[next]||nodes[next].held!==team)continue;
   seen.add(next);queue.push(next);
  }
 }
 return seen;
}

function recompute(c     ){
 const t     =ensure(c);
 const ours=fill(t.nodes,'railhead',0);
 const theirs=fill(t.nodes,'citadel',1);
 let mine=0,them=0,supplied=0;
 for(const node of (Object.values(t.nodes)       )){
  if(node.held===0){mine++;node.supplied=ours.has(node.key);if(node.supplied)supplied++;}
  else{them++;node.supplied=theirs.has(node.key);}
  node.contested=[...(NEIGHBOURS.get(node.key)||[])].some((k     )=>t.nodes[k].held!==node.held);
 }
 t.mine=mine;t.theirs=them;
 /* The pipe. Everything the theatre sends forward is scaled by this, and it is two things: how
    much of what we hold is actually connected to the railhead, and the season. */
 const connected=mine?supplied/mine:0;
 const season=SEASONS[t.season%SEASONS.length];
 const reach=clamp(1-(frontDepth(t)*.06),.55,1);
 t.supplyFactor=clamp(connected*season.supply*reach,0,1.3);
 t.season=t.season%SEASONS.length;
 return t;
}
C.theatreRecompute=recompute;

function frontDepth(t     ){
 let deepest=0;
 for(const node of (Object.values(t.nodes)       ))if(node.held===0)deepest=Math.max(deepest,node.depth);
 return deepest;
}

/* Where we may attack: anything of theirs that touches something of ours. That list is the
   campaign's actual decision, and its length is the difference between a corridor and a map. */
function objectives(c     ){
 const t=ensure(c);
 const out=[];
 for(const node of (Object.values(t.nodes)       )){
  if(node.held===0)continue;
  const from=[...(NEIGHBOURS.get(node.key)||[])].filter((k     )=>t.nodes[k].held===0);
  if(!from.length)continue;
  const sector=C.SECTORS[(INDEX.get(node.key)       )];
  out.push({
   key:node.key,name:sector.name,note:node.note,biome:sector.biome,size:sector.size,
   from,depth:node.depth,value:node.value,
   garrison:node.garrison,fortification:node.fortification,
   supplied:node.supplied,
   /* How many sides of it we are already on. Attacking something from two directions is the
      whole reason to take the cheap sector beside it first. */
   axes:from.length,
   /* What taking it opens: their ground that would then touch ours. */
   opens:[...(NEIGHBOURS.get(node.key)||[])].filter((k     )=>t.nodes[k].held===1).length,
   /* Whether taking it cuts anything of theirs off from the citadel. */
   cuts:wouldCut(t,node.key)
  });
 }
 out.sort((a,b)=>a.depth-b.depth||b.value-a.value);
 return out;
}
C.theatreObjectives=objectives;

/* Would taking this sector leave any of their ground unable to trace back to the citadel?
   Answered by running the fill with it already taken. */
function wouldCut(t     ,key     ){
 const copy     ={};
 for(const [k,node] of Object.entries     (t.nodes))copy[k]={...node};
 copy[key].held=0;
 const reach=fill(copy,'citadel',1);
 let cut=0;
 for(const node of (Object.values(copy)       ))if(node.held===1&&!reach.has(node.key))cut++;
 return cut;
}

/* Ours that they can reach. The mirror of `objectives`, and what the opposing command chooses
   from. */
function exposed(c     ){
 const t=ensure(c);
 const out=[];
 for(const node of (Object.values(t.nodes)       )){
  if(node.held!==0)continue;
  const from=[...(NEIGHBOURS.get(node.key)||[])].filter((k     )=>t.nodes[k].held===1);
  if(!from.length)continue;
  out.push({key:node.key,from,depth:node.depth,value:node.value,
   fortification:node.fortification,supplied:node.supplied,
   /* Losing this would cut off this much of ours. */
   cuts:(()=>{
    const copy     ={};for(const [k,n] of Object.entries     (t.nodes))copy[k]={...n};
    copy[node.key].held=1;
    const reach=fill(copy,'railhead',0);
    let cut=0;for(const n of (Object.values(copy)       ))if(n.held===0&&!reach.has(n.key))cut++;
    return cut;
   })()});
 }
 return out;
}
C.theatreExposed=exposed;

/* ---- choosing where to go ---------------------------------------------------------------------- */

function setObjective(c     ,key     ){
 const t=ensure(c);
 if(!t.nodes[key]||t.nodes[key].held!==1)return'That sector is not in front of us.';
 if(!objectives(c).some(o=>o.key===key))return'Nothing we hold touches it.';
 t.objective=key;
 c.front=INDEX.get(key);
 return null;
}
C.setObjective=setObjective;

/* ---- what happens to the ground ------------------------------------------------------------------ */

/* How fast a sector digs in this week, of the ordinary rate. Ours at four-fifths, as it always was; theirs at
   what the stores coming up their road allow (Build-up 4.8, buildup.js): a sector on a cut road, or behind
   a burned dump, digs in slower or not at all. */
function works(c     ,node     ){return node.held===1?(C.redWorksFactor?C.redWorksFactor(c,node):1):.8;}

function applyResult(c     ,outcome     ,report     ,rng     ){
 const t=ensure(c);
 /* A defence is fought on a sector of ours, not on the objective. */
 const defence=outcome.kind==='defend'&&outcome.sector&&t.nodes[outcome.sector]?outcome.sector:null;
 const key=defence||t.objective;
 const node=t.nodes[key];
 if(!node)return;
 /* A week in which the company did not attack. Nothing happens to the objective — nobody went
    near it — and everything below it still happens: the whole map digs in, the season turns,
    and campaign-opfor.js still gets its turn. Resting is a decision with a cost, not a pause. */
 if(outcome.result==='HOLD'){
  for(const other of (Object.values(t.nodes)       )){
   other.fortification=clamp(other.fortification+THEATRE.fortifyPerOperation*
    works(c,other),0,THEATRE.fortifyCap);
   other.pressure=clamp(other.pressure-.34,0,6);
  }
  recompute(c);
  t.week+=THEATRE.weeksPerOperation;
  let weeks=t.week,index=0;
  while(weeks>=SEASONS[index%SEASONS.length].weeks){weeks-=SEASONS[index%SEASONS.length].weeks;index++;}
  t.season=index%SEASONS.length;
  report.held=true;
  return;
 }
 node.fought++;
 node.lastFought=c.operation;
 if(defence){
  /* Their attack, met by the company on its own works. The works take a beating either way. */
  node.fortification=clamp(node.fortification-THEATRE.fortifyLostOnAssault*.5,0,1);
  const name=C.SECTORS[(INDEX.get(key)       )].name;
  if(outcome.result==='DEFEAT'){
   node.held=1;
   node.garrison=Math.round(12+rng()*12);
   node.pressure=0;
   report.lostGround=key;
   t.events.unshift({operation:c.operation,text:'Lost '+name+' to their attack.'});
  }else{
   report.heldGround=key;
   t.events.unshift({operation:c.operation,text:'Held '+name+' against their attack.'});
  }
 }else{
 node.pressure=clamp(node.pressure+1,0,6);
 node.fortification=clamp(node.fortification-THEATRE.fortifyLostOnAssault,0,1);

 if(outcome.result==='VICTORY'){
  node.held=0;
  node.garrison=Math.max(0,Math.round(node.garrison*.3));
  node.pressure=0;
  report.took=key;
  t.events.unshift({operation:c.operation,text:'Took '+C.SECTORS[(INDEX.get(key)       )].name+'.'});
 }else if(outcome.result==='DEFEAT'){
  /* A failed assault does not give ground away — you were not on it — but it does cost the
     sector you came from, if they follow up and you are in no state to stop them. */
  node.garrison=Math.max(4,Math.round(node.garrison*.78));
  /* ...but not the railhead. Losing it ends the campaign, and that has to be a battle the company
     can see coming and fight — their attacks form up for a week and can be met (campaign-ops.js) —
     not a roll after a failed attack: the railhead is next to the first objective, so one bad first
     operation ended about a third of campaigns at operation 1. */
  const held=[...(NEIGHBOURS.get(key)||[])].filter((k     )=>t.nodes[k].held===0&&k!=='railhead');
  const fit=c.roster.filter((s     )=>s.state==='FIT').length;
  if(held.length&&fit<24&&rng()<.35){
   const lost     =held.sort((a     ,b     )=>t.nodes[a].fortification-t.nodes[b].fortification)[0];
   t.nodes[lost].held=1;
   t.nodes[lost].garrison=Math.round(12+rng()*10);
   report.lostGround=lost;
   t.events.unshift({operation:c.operation,
    text:'Counter-attacked off '+C.SECTORS[(INDEX.get(lost)       )].name+'.'});
  }
 }else{
  node.garrison=Math.max(4,Math.round(node.garrison*.9));
 }
 }

 /* Everything that was not fought over got a week to work. */
 for(const other of (Object.values(t.nodes)       )){
  if(other.key===key)continue;
  const quiet=c.operation-other.lastFought;
  if(quiet>0)other.fortification=clamp(other.fortification+THEATRE.fortifyPerOperation*
   works(c,other)*clamp(quiet/3,.3,1),0,THEATRE.fortifyCap);
  other.pressure=clamp(other.pressure-.34,0,6);
 }

 recompute(c);

 // Ground that cannot be reached from anybody's depot goes to pieces on its own.
 for(const node2 of (Object.values(t.nodes)       )){
  if(node2.supplied)continue;
  node2.garrison=Math.max(2,Math.round(node2.garrison*(1-THEATRE.isolationDecay)));
  node2.fortification=clamp(node2.fortification-THEATRE.isolationDecay*.5,0,1);
 }

 // The calendar.
 t.week+=THEATRE.weeksPerOperation;
 let weeks=t.week,index=0;
 while(weeks>=SEASONS[index%SEASONS.length].weeks){weeks-=SEASONS[index%SEASONS.length].weeks;index++;}
 t.season=index%SEASONS.length;

 judge(c,report);

 // Pick the next objective if the old one has been taken, so the campaign always has one.
 if(t.nodes[t.objective].held===0){
  const next=objectives(c)[0];
  if(next){t.objective=next.key;c.front=INDEX.get(next.key);}
 }else c.front=INDEX.get(t.objective);
}

/* Whose war it is now. Called after the company's own operation AND after the opposing staff
   has had its turn, because they move ground between operations: an enemy counter-attack that
   took the railhead while the company was resting left the campaign in a state where every
   sector it held was out of supply for ever and nothing ever noticed. */
function judge(c     ,report     ){
 const t=ensure(c);
 report=report||{};
 if(c.over)return c.over;
 if(t.nodes.citadel.held===0){c.over='WON';report.note='The citadel road is taken.';}
 else if(t.nodes.railhead.held===1){c.over='LOST';report.note='The railhead is gone. There is nothing behind us.';}
 else if(!objectives(c).length&&t.mine<2){c.over='LOST';report.note='There is nowhere left to go forward from.';}
 return c.over;
}
C.theatreJudge=judge;

function seasonOf(c     ){return SEASONS[ensure(c).season%SEASONS.length];}
C.theatreSeason=seasonOf;

function summary(c     ){
 const t=ensure(c);
 const season=seasonOf(c);
 const target=t.nodes[t.objective];
 return{
  mine:t.mine,theirs:t.theirs,
  supply:t.supplyFactor,
  isolated:Object.values(t.nodes).filter((n     )=>n.held===0&&!n.supplied).length,
  season:season.label,seasonNote:season.note,week:t.week,
  objective:t.objective,
  objectiveName:C.SECTORS[(INDEX.get(t.objective)       )].name,
  garrison:target?target.garrison:0,
  fortification:target?target.fortification:0,
  choices:objectives(c).length
 };
}
C.theatreSummary=summary;

/* ---- the hook ------------------------------------------------------------------------------------ */

C.extend({
 onCreate(c     ,rng     ){create(c,rng);c.front=INDEX.get(c.theatre.objective);},
 onLoad(c     ){
  ensure(c);recompute(c);
  /* A campaign saved before the theatre existed carries a `front` index into the original
     eight-sector chain and no map at all. It gets a map here, and its front is moved onto
     whatever that map says it is contesting, so an old save does not open on a sector nothing
     of ours touches. */
  const at=INDEX.get(c.theatre.objective);
  if(at!==undefined)c.front=at;
 },
 onSettings(c     ,settings     ){
  const t=ensure(c);
  const node=t.nodes[t.objective];
  if(!node)return null;
  const sector=C.SECTORS[(INDEX.get(t.objective)       )];
  const season=seasonOf(c);
  /* How many of them are there, in sections. Their garrison is a headcount; the operation
     generator works in sections of about six. */
  const opposing=clamp(Math.round(node.garrison/6),2,12);
  return{
   mapSize:sector.size,
   /* The season decides the ground, not the sector's nameplate. A wood is a different wood in
      the thaw, and this is the single change that stops the map feeling like eight fixed
      levels played in order. */
   biome:season.biome==='ashen'&&sector.biome!=='woodland'?sector.biome:season.biome,season:season.key,   // (Living ground) the day, season.js
   /* The generator builds both sides to the same number of sections and campaign-battle.js
      then trims theirs to `opposing`, so the count has to be at least theirs. Ours is what
      campaign-people.js worked out we can actually man. */
   squads:Math.max(settings.squads,opposing),
   odds:{ours:settings.campaign?.fielded||0,theirs:node.garrison,
    ratio:node.garrison?(settings.campaign?.fielded||0)/node.garrison:0},
   campaign:{...settings.campaign,
    sector:t.objective,sectorName:sector.name,
    opposing,
    fortification:node.fortification,
    axes:[...(NEIGHBOURS.get(t.objective)||[])].filter((k     )=>t.nodes[k].held===0).length,
    supplied:node.supplied,
    season:season.key}
  };
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){applyResult(c,outcome,report,rng);}
});

if(typeof module!=='undefined'&&module.exports)module.exports=THEATRE;
})(typeof globalThis!=='undefined'?globalThis:this);
