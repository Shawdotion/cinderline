/* GENERATED from src/campaign-opfor.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The other side, which has a staff.

   The opposition in this campaign was a number attached to a sector. It did not decide
   anything, it did not learn anything, it did not do anything between operations, and it never
   acted first. Every campaign therefore had the same shape: you attacked, they were there, you
   attacked again.

   This file gives them a command. It holds their own formation — a strength, a reserve, a
   doctrine and a morale that their losses actually move — and between every operation it makes
   four decisions in order:

     1. WHAT DO WE THINK THEY ARE DOING? They build a picture of us, and the picture has an
        ACCURACY, which is the whole of the intelligence model. A well-informed enemy reinforces
        the sector you are actually going to attack. A badly-informed one reinforces the wrong
        one, and you walk onto ground held by a platoon instead of a company. Their accuracy
        goes up when you are careless — attacking the same sector twice running, leaving men in
        their hands, holding a long exposed line — and down when you take prisoners off them,
        because a man in your cage is a man not reporting to them.

     2. WHERE DO WE PUT THE RESERVE? Against the picture, not against the truth. This is where
        their intelligence becomes your problem or your opportunity.

     3. DO WE ATTACK? A command that only ever defends is not a command. When they see a sector
        of yours that is weakly held, out of supply, or badly placed, they take it — between
        operations, without you being there, and you find out afterwards.

     4. WHAT CAN WE DO TO THEM THAT IS NOT A BATTLE? Sabotage. A fire in an ammunition dump, a
        convoy ambushed on the forward road, a bridge dropped behind your leading sector, a man
        in your depot who has been reporting your strength returns for six weeks, a raid that
        kills somebody by name. These are cheap, they are deniable, and they are the reason the
        economy in campaign-stores.js can be attacked without a battle being fought. Their
        chance and their severity come from the same accuracy figure: an enemy who knows where
        your dump is can burn it, and one who does not cannot.

   Your side of that exchange is SECURITY: scouts, the prisoners you take and question, and how
   predictable you have been. It is not a slider. It is the consequence of things you did.

   Everything here is a gameplay model of a staff making decisions under uncertainty. It is not
   a claim about any real formation, doctrine or intelligence service. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const DOCTRINES     ={
 methodical:{label:'Methodical',      attack:.22,fortify:1.25,sabotage:.8, reserveShift:.5,
  note:'They dig, they register their guns, and they do not move until they are ready.'},
 aggressive:{label:'Aggressive',      attack:.55,fortify:.8, sabotage:1,   reserveShift:1,
  note:'They counter-attack everything, immediately, with whatever is nearest.'},
 attritional:{label:'Attritional',    attack:.3, fortify:1,  sabotage:1.35,reserveShift:.75,
  note:'They will not fight you for ground. They will take your convoys apart.'},
 elastic:{label:'Elastic',            attack:.4, fortify:.7, sabotage:1.1, reserveShift:1.35,
  note:'They give ground cheaply and take it back the moment you are extended.'}
};

const SABOTAGE=[
 {key:'dump',    label:'Dump fire',        need:.38,cost:2,
  note:'A fire in the forward ammunition dump.'},
 {key:'convoy',  label:'Convoy ambush',    need:.3, cost:2,
  note:'The forward road was mined and the resupply did not get through.'},
 {key:'bridge',  label:'Demolition',       need:.55,cost:3,
  note:'A crossing behind the leading sector has been dropped.'},
 {key:'agent',   label:'An agent in the depot',need:.46,cost:3,
  note:'Somebody in the rear has been reporting our strength.'},
 {key:'raid',    label:'Fighting patrol',  need:.42,cost:3,
  note:'A patrol got into the harbour area during the night.'},
 {key:'leaflet', label:'Propaganda',       need:.12,cost:1,
  note:'Leaflets, and a loudspeaker two hundred metres out, all night.'},
 {key:'signals', label:'Signals intercept',need:.2, cost:1,
  note:'They have been reading our net.'}
];

const OPFOR={
 DOCTRINES,SABOTAGE,
 startingStrength:190,
 reserve:.22,                      // of their strength, held back and moved about
 replacementPool:.8,               // multiple of starting strength, for the whole campaign
 replacementsPerOperation:[4,11],
 /* Intelligence. `accuracy` is 0..1 and everything they do well depends on it. */
 intel:{
  start:.24,
  perRepeatedAxis:.16,             // attacking the same sector again tells them where you are
  perPrisonerHeld:.012,            // each of our men in their hands
  perExposedSector:.02,            // a long line is a line they can watch
  decayPerOperation:.07,
  perOurPrisoner:-.035,            // each of theirs in our cage, questioned
  perScout:-.012,
  cap:.94
 },
 // Their own morale. It is what makes them give ground without being pushed off it.
 morale:{start:.8,perDefeat:-.09,perVictory:.06,perSabotage:.03,floor:.2,ceiling:1},
 /* Initiative. A company that stops attacking is a company that has given the other side the
    war, and the campaign has to say so — otherwise resting is free and the correct play is to
    rebuild for ever behind a line nobody is pressing. Every week the company does not attack
    makes them more willing to attack it, more able to (they are reinforcing too), and better
    at finding it. */
 /* `cap` limits how bold a quiet week makes them, because willingness saturates. `press` does
    not saturate, because capability does not: every week they are left alone they put more
    men on the line, and a formation that rests indefinitely is eventually facing something
    simply larger than it. Without this, twenty weeks of rest produced twenty attacks that
    were all beaten off for a single wounded man, and the campaign had no forcing function
    at all — a player could sit at establishment forever. */
 passive:{attack:.3,press:.07,reinforce:3,intel:.035,cap:8}
};
C.opforModel=OPFOR;

/* ---- state -------------------------------------------------------------------------------- */

function create(c     ,rng     ){
 const doctrineKeys=Object.keys(DOCTRINES);
 c.opfor={
  doctrine:doctrineKeys[Math.floor(rng()*doctrineKeys.length)],
  strength:OPFOR.startingStrength,
  losses:0,
  draft:Math.round(OPFOR.startingStrength*OPFOR.replacementPool),
  reserve:Math.round(OPFOR.startingStrength*OPFOR.reserve),
  morale:OPFOR.morale.start,
  intel:OPFOR.intel.start,
  /* Where they think we are going to go next. A key, and a confidence. */
  expects:null,expectsAt:0,
  lastSeenAxis:null,
  operations:[],                  // what they did between our operations
  sabotage:[],                    // what landed on us, most recent first
  known:{},                       // what we have worked out about them
  /* Armour on this front. One vehicle at the start of it: they are no better off for it than we
     are, and a formation's vehicles come up the road one at a time. */
  vehicles:1
 };
 return c.opfor;
}
function ensure(c     ){if(!c.opfor)create(c,C.makeRng((c.seed^0x77a3)>>>0));c.opfor.vehicles??=Math.min(4,1+Math.floor((c.operation||0)/5));return c.opfor;}
C.opforOf=ensure;

/* ---- their picture of us -------------------------------------------------------------------- */

function updateIntel(c     ,report     ,rng     ){
 const o=ensure(c);
 const t=c.theatre;
 const I=OPFOR.intel;
 let delta=-I.decayPerOperation;

 /* Predictability. Coming at the same sector twice in a row is the single loudest thing a
    formation can do, and it is exactly what a campaign with one axis forces you into — which
    is one of the reasons campaign-theatre.js gives you several. */
 if(o.lastSeenAxis&&t&&o.lastSeenAxis===t.objective)delta+=I.perRepeatedAxis;
 if(t)o.lastSeenAxis=t.objective;

 // Our people in their hands. Each one is questioned the way we question theirs.
 const captured=c.roster.filter((s     )=>s.state==='CAPTURED').length;
 delta+=captured*I.perPrisonerHeld;

 // A long line with sectors hanging off it is a line that can be watched.
 if(t)delta+=Object.values(t.nodes).filter((n     )=>n.held===0&&n.contested).length*I.perExposedSector;

 /* Our counter-intelligence, and it is not an abstraction: it is the prisoners the battle
    physically took and the scouts still on the roll. prisoners.js produced the first of those
    on the ground, one man at a time, at the cost of an escort each. */
 const tookPrisoners=(report&&report.prisonersTaken)||0;
 delta+=tookPrisoners*I.perOurPrisoner;
 delta+=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='SCOUT').length*I.perScout;
 /* Our net (staff.js): a signals cell with the hours to change the codes and keep the traffic down
    gives them less; one with none to spare leaks. */
 if(C.staffSignalsDelta)delta+=C.staffSignalsDelta(c);

 o.intel=clamp(o.intel+delta,.05,I.cap);

 /* What they expect. With a good picture they name the sector we have actually chosen; with a
    poor one they name a plausible wrong one, which is the whole value of deceiving them. */
 if(t){
  const choices=C.theatreObjectives(c);
  if(choices.length){
   const right=rng()<o.intel;
   o.expects=right?t.objective:choices[Math.floor(rng()*choices.length)].key;
   o.expectsAt=c.operation;
   o.expectsRight=right;
  }
 }
 /* A week spent deceiving them (campaign-weeks.js). A staff with a good picture sees through it,
    and what they see through is where we are really going; one working half blind believes what
    it is shown, and looks the wrong way. */
 const d=c.deception;
 if(d&&d.pending){
  d.pending=false;
  const W=C.weeksModel?.deceive||{seenThrough:.62,theirGain:.08,theirLoss:.05};
  /* A plan the operations room worked properly is harder to see through (staff.js). */
  d.seenThrough=rng()<o.intel*W.seenThrough*(C.staffDeceptionFactor?C.staffDeceptionFactor(c):1);
  if(d.seenThrough){
   o.intel=clamp(o.intel+W.theirGain,.05,I.cap);
   o.expects=d.real;o.expectsRight=true;
  }else{
   o.intel=clamp(o.intel-W.theirLoss,.05,I.cap);
   o.expects=d.decoy;o.expectsRight=d.decoy===d.real;
  }
  o.expectsAt=c.operation;
  if(report)report.deception={decoy:d.decoy,seenThrough:d.seenThrough};
 }
 return o.intel;
}

/* ---- what they do with it --------------------------------------------------------------------- */

/* Men moved between sectors this week, out of what their road will carry (Build-up 4.8, buildup.js). The
   reserve onto the threatened sector, men taken off a quiet one and the line thickened while we rest were
   each a share of everything they had, moved for nothing: a hundred and eighty men ended up on the sector
   in front of a company that held for sixteen weeks. Now each draws on one week's movement. */
function moveBudget(c     ,o     ){if(o.moveBudget==null)o.moveBudget=C.redMoveCap?C.redMoveCap(c):Infinity;return o.moveBudget;}
function spend(o     ,n     ){const k=Math.max(0,Math.min(n,o.moveBudget??n));if(o.moveBudget!=null)o.moveBudget-=k;return k;}

function moveReserves(c     ,rng     ){
 const o=ensure(c),t=c.theatre;
 if(!t)return null;
 const doctrine=DOCTRINES[o.doctrine];
 const target=t.nodes[o.expects]||t.nodes[t.objective];
 if(!target||target.held!==1)return null;
 moveBudget(c,o);
 const moving=spend(o,Math.round(o.reserve*clamp(doctrine.reserveShift*(.35+o.intel*.7),0,1)));
 if(moving>0){
  target.garrison+=moving;
  o.reserve=Math.max(0,o.reserve-moving);
 }
 /* And they thin out what they are confident about, because a reserve that is everywhere is a
    reserve that is nowhere — down to the garrison a quiet sector keeps, and no further: a sector stripped
    to nothing is a sector given away. */
 const keep=C.redSectorKeep||(()=>14);
 const quiet=Object.values(t.nodes).filter((n     )=>n.held===1&&n.key!==target.key&&n.garrison>keep(n)&&
  !n.contested);
 for(const node of (quiet.slice(0,2)       )){
  const taken=spend(o,Math.min(Math.round(node.garrison*.12),node.garrison-keep(node)));
  node.garrison-=taken;o.reserve+=taken;
 }
 return moving>0?{sector:target.key,moved:moving}:null;
}

/* Their attacks form up. A command that decides to take a sector of ours does not take it the same
   night: men, stores and guns come up for a week, and that is visible — which is what gives the
   company the chance to go and be there. Deciding is here; what happens is `resolvePending` if the
   company was not there, and the battle itself if it was. */
function considerAttack(c     ,rng     ,report     ){
 const o=ensure(c),t=c.theatre;
 if(!t)return null;
 const doctrine=DOCTRINES[o.doctrine];
 /* Not the depot. A counter-attack between operations takes a forward sector that is thinly
    held; it does not reach four sectors back and take the railhead, and letting it meant the
    company could lose its entire line of communication while it was resting. */
 const targets=C.theatreExposed(c).filter((n     )=>n.key!=='railhead');
 if(!targets.length)return null;
 /* What they go for: something of ours that is weak, out of supply, or whose loss cuts a piece
    of our line off. They weigh it the way anybody would. */
 const scored=targets.map((node     )=>({
  node,
  score:(node.supplied?0:2.4)+node.cuts*1.8+(1-node.fortification)*1.6+node.value*.3+
   node.from.length*.5
 })).sort((a     ,b     )=>b.score-a.score);
 const best=scored[0];
 /* Every quiet week makes them bolder. This is the whole of what pressure means: the side
    that is not attacking is being attacked. */
 const idle=Math.min(OPFOR.passive.cap,c.passiveWeeks||0);
 const willing=doctrine.attack*(o.morale)*(.6+o.intel*.8)*(1+best.score*.12)*
  (1+idle*OPFOR.passive.attack);
 if(rng()>clamp(willing,0,.92))return null;
 const ours=c.roster.filter((s     )=>s.state==='FIT').length;
 /* What they can actually bring to bear, rather than how much they want to. The strength
    ratio is theirs against ours at about three of them to one of us on a sector — a company
    is not holding the line on its own — and it bites both ways: a company that has been worn
    down defends worse, which is the death spiral a losing formation is supposed to be in. */
 const attack=(o.morale+o.intel*.5+best.score*.1)*
  (1+idle*OPFOR.passive.press)*
  clamp(o.strength/Math.max(ours*3.2,1),.55,2.1);
 /* The men they commit to it: the number the company would face if it went to meet it. */
 const men=Math.round(clamp(10+attack*16,12,60));
 o.pending={sector:best.node.key,attack,men,since:c.operation};
 if(report)report.threat=best.node.key;
 return{sector:best.node.key,pending:true,men};
}

/* An attack the company did not go and meet. The sector is defended by whoever is on it, and this
   is resolved as a proportion rather than as a battle, because it is a battle we were not at — and
   a company that was off attacking something else is not close behind the men who are. */
function resolvePending(c     ,rng     ,report     ,away     ){
 const o=ensure(c),t=c.theatre,p=o.pending;
 o.pending=null;
 if(!p||!t)return null;
 const target=t.nodes[p.sector];
 if(!target||target.held!==0)return null;
 const best={node:target};
 const attack=p.attack;
 const ours=c.roster.filter((s     )=>s.state==='FIT').length;
 const defence=(best.node.fortification*1.5+ (best.node.supplied?.7:0)+clamp(ours/60,0,1)*(away?.4:1))*1.1;
 if(attack<defence){
  /* Held — but a repelled attack is still an attack, and it was costing the company nothing
     whatever. Fourteen quiet weeks in a row produced fourteen enemy attacks, every one of
     them beaten off without a scratch, which is what made resting free. Men who are shot at
     while holding a sector get hurt whether or not the sector falls. */
  const near=clamp(attack/Math.max(defence,.001),0,1);
  const standing=c.roster.filter((s     )=>s.state==='FIT');
  /* At least one. Men were being shot at for a whole week and coming away untouched. */
  const hurt=Math.min(standing.length,Math.max(1,Math.floor(near*(1+rng()*4))));
  const held=[];
  for(let i=0;i<hurt;i++){
   const man=standing[Math.floor(rng()*standing.length)];
   if(!man||man.state!=='FIT')continue;
   /* Fewer of them die than when the position is overrun: the stretcher party gets out. */
   if(rng()<.22){man.state='DEAD';held.push(man.name+' (killed holding the sector)');}
   else{man.state='WOUNDED';man.outFor=C.RULES.recovery[rng()<.55?'light':'serious'];
    held.push(man.name+' (wounded holding the sector)');}
  }
  o.strength=Math.max(20,o.strength-Math.round(3+rng()*7));
  /* And it costs them their nerve. Their morale was climbing through twenty consecutive
     failed attacks, because only a fought operation moved it — so being beaten off made
     them keener. A force that keeps losing men on the same sector stops trying so hard. */
  o.morale=clamp(o.morale-.018,OPFOR.morale.floor,OPFOR.morale.ceiling);
  if(report){if(held.length)(report.lostBetween??=[]).push(...held);report.heldGround=best.node.key;}
  return{sector:best.node.key,held:true,cost:held.length};
 }
 const node=t.nodes[best.node.key];
 node.held=1;
 node.garrison=Math.round(12+rng()*14);
 o.strength=Math.max(20,o.strength-Math.round(6+rng()*10));
 o.morale=clamp(o.morale+.03,OPFOR.morale.floor,OPFOR.morale.ceiling);
 C.theatreRecompute(c);
 /* And it costs us the men who were on it. Losing ground between operations is the campaign
    hurting you when you are not there, which is the thing it has never done. */
 const garrisonLost=[];
 const fit=c.roster.filter((s     )=>s.state==='FIT');
 const toll=Math.min(fit.length,2+Math.floor(rng()*4));
 for(let i=0;i<toll;i++){
  const man=fit[Math.floor(rng()*fit.length)];
  if(!man||man.state!=='FIT')continue;
  if(rng()<.45){man.state='DEAD';garrisonLost.push(man.name+' (killed holding the sector)');}
  else{man.state='WOUNDED';man.outFor=C.RULES.recovery.serious;garrisonLost.push(man.name+' (wounded)');}
 }
 if(report){
  (report.lostBetween??=[]).push(...garrisonLost);
  report.lostGround=best.node.key;
 }
 return{sector:best.node.key,held:false,toll:garrisonLost.length};
}

/* ---- sabotage ------------------------------------------------------------------------------------ */

function runSabotage(c     ,rng     ,report     ){
 const o=ensure(c);
 const doctrine=DOCTRINES[o.doctrine];
 const available=SABOTAGE.filter(s=>o.intel>=s.need);
 if(!available.length)return null;
 const chance=clamp(.18+o.intel*.55,0,.8)*doctrine.sabotage;
 if(rng()>chance)return null;
 const pick=available[Math.floor(rng()*available.length)];
 const severity=clamp(.3+o.intel*.9*rng()*1.4,.1,1.4);
 const event={key:pick.key,label:pick.label,note:pick.note,operation:c.operation,
  severity:Math.round(severity*100)/100,effect:''};

 const st=c.stores;
 const t=c.theatre;
 switch(pick.key){
  case'dump':{
   if(!st){event.effect='Nothing burned that we had.';break;}
   const burnable=['r556','link762','gren40','mort81','rocket','r762'].filter(k=>st.held[k]>0);
   if(!burnable.length){event.effect='The dump was already empty.';break;}
   const losses=[];
   for(const key of burnable.slice(0,3)){
    const gone=Math.round(st.held[key]*clamp(.16*severity,0,.55));
    if(gone<=0)continue;
    st.held[key]-=gone;st.spent[key]+=gone;
    losses.push(gone+' '+C.stores.ITEMS[key].label.toLowerCase());
   }
   event.effect=losses.length?'Lost '+losses.join(', ')+'.':'Small loss.';
   break;
  }
  case'convoy':{
   if(!st){event.effect='No convoy was running.';break;}
   o.interdict=clamp((o.interdict||0)+severity*.5,0,.8);
   st.credit=Math.max(0,st.credit-Math.round(140*severity));
   event.effect='The next resupply will be cut by '+Math.round(o.interdict*100)+'%.';
   break;
  }
  case'bridge':{
   if(!t){event.effect='Nothing to drop.';break;}
   /* A demolition behind the leading sector. It does not take ground; it makes the ground we
      hold stop being connected to the railhead, which campaign-stores.js reads directly. */
   const deep     =Object.values(t.nodes).filter((n     )=>n.held===0&&n.depth>0)
    .sort((a     ,b     )=>b.depth-a.depth)[0];
   if(!deep){event.effect='Nothing forward to cut.';break;}
   deep.cutUntil=c.operation+Math.max(1,Math.round(severity*2));
   deep.supplied=false;
   event.effect=C.SECTORS.find((s     )=>s.key===deep.key).name+' is out of supply.';
   break;
  }
  case'agent':{
   o.intel=clamp(o.intel+.16*severity,0,OPFOR.intel.cap);
   if(st)st.credit=Math.max(0,st.credit-Math.round(220*severity));
   event.effect='Their picture of us has improved.';
   break;
  }
  case'raid':{
   const fit=c.roster.filter((s     )=>s.state==='FIT'&&s.operations>0)
    .sort((a     ,b     )=>(b.kills+b.operations)-(a.kills+a.operations));
   const victim=fit[Math.floor(rng()*Math.min(6,fit.length))];
   if(!victim){event.effect='The harbour area was empty.';break;}
   if(rng()<.45*severity){victim.state='DEAD';event.effect=victim.name+' was killed.';
    (report.killed??=[]).push(victim.name+' (night raid)');}
   else{victim.state='WOUNDED';victim.outFor=C.RULES.recovery.serious;
    event.effect=victim.name+' was wounded.';}
   break;
  }
  case'leaflet':{
   o.morale=clamp(o.morale+.02,OPFOR.morale.floor,OPFOR.morale.ceiling);
   c.pressure=clamp((c.pressure||0)+.08*severity,0,1);
   event.effect='Nobody says anything about it, which is the point.';
   break;
  }
  case'signals':{
   o.intel=clamp(o.intel+.1*severity,0,OPFOR.intel.cap);
   event.effect='Assume the net is compromised until the codes change.';
   break;
  }
 }
 o.sabotage.unshift(event);
 o.sabotage=o.sabotage.slice(0,16);
 (report.sabotage??=[]).push(event);
 return event;
}

/* ---- their own losses and reinforcement --------------------------------------------------------- */

function absorbLosses(c     ,outcome     ,rng     ){
 const o=ensure(c);
 const killed=(outcome.enemyKilled||0)+(outcome.enemyCaptured||0);
 o.strength=Math.max(12,o.strength-killed);
 o.losses+=killed;
 const M=OPFOR.morale;
 o.morale=clamp(o.morale+(outcome.result==='VICTORY'?M.perDefeat:
  outcome.result==='DEFEAT'?M.perVictory:0),M.floor,M.ceiling);
 // Their draft is finite too, which is what gives a long campaign an end.
 const want=OPFOR.replacementsPerOperation[0]+
  Math.floor(rng()*(OPFOR.replacementsPerOperation[1]-OPFOR.replacementsPerOperation[0]+1));
 /* ...and it comes up a road (buildup.js): what reaches the front in a week is what the road will carry. The
    rest is still in their draft, not lost — a cut road delays men, it does not kill them. */
 const road=C.roadFactor?C.roadFactor(c):1;
 const taking=Math.min(Math.round(want*road),o.draft);
 o.lastReplacements={want,taking,road:Math.round(road*100)/100};
 o.draft-=taking;
 o.strength+=taking;
 o.reserve+=Math.round(taking*.5);
 if(o.strength<40&&o.draft<=0)o.exhausted=true;
 return taking;
}

/* ---- our picture of them ---------------------------------------------------------------------------

   The mirror. We do not see their strength; we see an estimate, and the error on it is our own
   intelligence, which comes from the prisoners we have taken and questioned, the scouts we
   still have, and how recently we fought them. An estimate with no error on it is a cheat, and
   an intelligence system whose only output is a true number is not an intelligence system. */
function ourAccuracy(c     ){
 const o=ensure(c);
 const scouts=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='SCOUT').length;
 const questioned=c.interrogations||0;
 const recent=c.history.slice(-3).length;
 /* What was collected, as far as the intelligence cell worked it (staff.js). */
 const worked=C.staffIntelFactor?C.staffIntelFactor(c):1;
 return clamp((.18+scouts*.045+Math.min(.34,questioned*.03)+recent*.05)*worked,.1,.92);
}
C.ourIntelligence=ourAccuracy;

function picture(c     ){
 const o=ensure(c);
 const accuracy=ourAccuracy(c);
 const rng=C.makeRng((c.seed^0x1a35^(c.operation*7919))>>>0);
 const fuzz=(value     ,scale     )=>{
  const error=(1-accuracy)*scale;
  return Math.max(0,Math.round(value*(1+(rng()-.5)*2*error)));
 };
 const t=c.theatre;
 return{
  accuracy,
  strength:fuzz(o.strength,.55),
  reserve:accuracy>.45?fuzz(o.reserve,.7):null,
  doctrine:accuracy>.55?DOCTRINES[o.doctrine].label:'Not established',
  doctrineNote:accuracy>.68?DOCTRINES[o.doctrine].note:'',
  morale:accuracy>.6?(o.morale>.75?'Steady':o.morale>.5?'Worn':'Brittle'):'Unknown',
  expects:accuracy>.72&&o.expects?o.expects:null,
  theirIntel:accuracy>.5?(o.intel>.7?'They appear to know our dispositions':
   o.intel>.45?'They have a partial picture':'They are working blind'):'Unknown',
  /* A patrol's report on a sector (campaign-weeks.js) is what the staff plan on for the two
     operations after it: its count, extrapolated, and the works if it saw them. After that it is
     an old report and the ordinary picture has it. */
  sectors:t?Object.values(t.nodes).filter((n     )=>n.held===1).map((n     )=>{
   const rec=o.known&&o.known[n.key],fresh=rec&&rec.by==='patrol'&&(c.operation||0)-rec.op<=2;
   return{
    key:n.key,
    garrison:fresh&&rec.garrison!=null?rec.garrison:n.contested||accuracy>.6?fuzz(n.garrison,.6):null,
    fortification:fresh&&rec.fortification!=null?Math.round(rec.fortification*100)/100:
     n.contested||accuracy>.5?Math.round(n.fortification*100)/100:null,
    patrol:fresh?{op:rec.op,seen:rec.seen,mines:rec.mines}:null
   };
  }):[]
 };
}
C.opforPicture=picture;

/* What the staff believe about one sector of theirs, from the picture and nothing else. The brief
   used to put two different numbers on one screen for the same garrison — the attack card's and the
   orders panel's — and both fell back on the true figure: the card whenever intelligence was too
   poor to have an estimate at all, so the worse our intelligence the more exactly we knew. With no
   estimate of a sector, the staff spread what they believe the enemy has over the ground he holds,
   and say so. */
function sectorEstimate(c     ,key     ){
 const t=c.theatre,node=t&&t.nodes[key];if(!node)return null;
 const p=picture(c);
 const s=p.sectors.find(x=>x.key===key);
 const held=Math.max(1,p.sectors.length);
 const known=!!(s&&s.garrison!=null);
 return{key,accuracy:p.accuracy,known,
  garrison:known?s.garrison:Math.max(4,Math.round((p.strength||0)/held)),
  fortification:s&&s.fortification!=null?s.fortification:null};
}
C.sectorEstimate=sectorEstimate;

function summary(c     ){
 const o=ensure(c);
 return{doctrine:DOCTRINES[o.doctrine].label,intel:o.intel,morale:o.morale,
  strength:o.strength,draft:o.draft,exhausted:!!o.exhausted,
  lastSabotage:o.sabotage[0]||null};
}
C.opforSummary=summary;

/* ---- the hook ------------------------------------------------------------------------------------- */

C.extend({
 onCreate(c     ,rng     ){create(c,rng);},
 onLoad(c     ){ensure(c);},
 onSettings(c     ,settings     ){
  const o=ensure(c);
  const t=c.theatre;
  const node=t&&t.nodes[t.objective];
  return{campaign:{...settings.campaign,
   opposingDoctrine:o.doctrine,
   opposingMorale:Math.round(o.morale*100)/100,
   /* Whether they were expecting us here. A force that has been reinforced against exactly
      this attack fights a different battle from one that was looking the other way, and the
      operation is told which. */
   expected:o.expects===t?.objective,
   readiness:node?clamp(node.fortification*.6+(o.expects===t?.objective?.4:0),0,1):0}};
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){
  const o=ensure(c);
  /* This week's movement along their road, spent by everything below that moves men between sectors. */
  o.moveBudget=C.redMoveCap?C.redMoveCap(c):null;
  /* Weeks in which the company did not attack anything. Reset the moment it does. */
  if(outcome.result==='HOLD'){
   c.passiveWeeks=(c.passiveWeeks||0)+1;
   /* They spend the week the same way: putting men onto the line and looking for us. */
   const t=c.theatre;
   if(t){
    const front     =Object.values(t.nodes).filter((n     )=>n.held===1&&n.contested);
    /* Out of their reserve, not out of nothing. Garrisons grew by a flat number every quiet
       week from no source at all, so the front thickened faster than any amount of patrolling
       could thin it and a company that had been beaten once could never get the odds back —
       the one thing it could do to a sector was undone by a number that cost them nothing.
       Now it comes off men they actually have, and a patrol that kills five of a garrison has
       taken five men the other side has to find again. */
    /* Along the whole of the front that touches ours, not three men onto each of the first two sectors in
       the list (Build-up 4.8): a defence does not know which of its sectors the attack is coming at — that is
       what its reserve and its picture of us are for (moveReserves) — so the line is thickened everywhere a
       little. The week's men off the reserve, as far as the road will carry them. */
    const share=front.length?Math.max(1,Math.floor(OPFOR.passive.reinforce/front.length)):0;
    let left=Math.min(OPFOR.passive.reinforce,o.reserve);
    for(const node of front){
     if(left<=0)break;
     const send=spend(o,Math.min(share,left));
     if(send<=0)break;
     node.garrison+=send;
     o.reserve-=send;left-=send;
    }
   }
   o.intel=clamp(o.intel+OPFOR.passive.intel,0,OPFOR.intel.cap);
   report.passive=c.passiveWeeks;
  }else c.passiveWeeks=0;
  /* Prisoners we took are counter-intelligence, and we know how many because the battle
     physically counted them walking into the cage. */
  report.prisonersTaken=outcome.prisonersTaken||0;
  c.interrogations=(c.interrogations||0)+(outcome.interrogations||0);
  absorbLosses(c,outcome,rng);
  /* Their vehicles: what we knocked out is gone, and every few weeks another comes up. */
  o.vehicles=Math.max(0,(o.vehicles??1)-(outcome.enemyVehiclesLost||0));
  if(c.operation%4===0)o.vehicles=Math.min(4,o.vehicles+1);
  updateIntel(c,report,rng);
  const moved=moveReserves(c,rng);
  if(moved)o.operations.unshift({operation:c.operation,
   text:'Reserves moved onto '+(C.SECTORS.find((s     )=>s.key===moved.sector)?.name||moved.sector)+'.'});
  /* Last week's attack, if one was forming up: met on the ground, in which case the battle has
     already decided it, or not, in which case it goes in against whoever was there. */
  const name=(key     )=>C.SECTORS.find((s     )=>s.key===key)?.name||key;
  if(o.pending){
   if(outcome.kind==='defend'&&outcome.sector===o.pending.sector){
    o.operations.unshift({operation:c.operation,text:(outcome.result==='VICTORY'?'Attacked '+name(o.pending.sector)+' and were beaten off by the company.':
     outcome.result==='DEFEAT'?'Took '+name(o.pending.sector)+' off the company.':'Fought the company for '+name(o.pending.sector)+'.')});
    o.pending=null;
   }else{
    const attacked=resolvePending(c,rng,report,outcome.result!=='HOLD');
    if(attacked)o.operations.unshift({operation:c.operation,
     text:attacked.held
      ?'Attacked '+name(attacked.sector)+' and were held'+(attacked.cost?', at a cost of '+attacked.cost+' of ours.':'.')
      :'Took '+name(attacked.sector)+' off us.'});
   }
  }
  const forming=considerAttack(c,rng,report);
  if(forming)o.operations.unshift({operation:c.operation,text:'Forming up against '+name(forming.sector)+'.'});
  runSabotage(c,rng,report);
  o.operations=o.operations.slice(0,20);
  // A theatre-wide convoy interdiction expires.
  if(o.interdict)o.interdict=clamp(o.interdict-.25,0,1);
  if(c.theatre){C.theatreRecompute(c);C.theatreJudge(c,report);}
  if(o.exhausted&&!c.over){c.over='WON';report.note='Their formation is spent; the sector is abandoned.';}
 }
});

if(typeof module!=='undefined'&&module.exports)module.exports=OPFOR;
})(typeof globalThis!=='undefined'?globalThis:this);
