/* GENERATED from src/knowhow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Neighbourhood 6.3 (Stage 2), O1 — know-how: what each person knows how to do, from what he did for a living
   (STAGE2-PLAN.md §5.6 O1; living-organized.md M1). Owner: O.

   WHAT. A person brings methods, not a cap on what he can do: an owner knows his gun, a veteran the order of work and how
   to count what he cannot see, an officer contact and cover and the radio, a nurse the tourniquet and a quick look at a
   bite, a tradesman how to brace a door, a mechanic how to start a car without its keys, a pastor or a caretaker the keys
   to a public building, a prepared household its stored water, a resident the town itself. Each is a bit, read from the
   register as it was made (town-register.js: the guns, the veterans, hunters, nurses, tradesmen and sworn officers, the
   workplaces and their kinds), never drawn again: nothing here uses up a die (S.livingDice as a pure hash, for the few
   shares the register does not hold), so the town is the same town whether anyone asks or not.

   | know-how     | who (share of adults; source)                                               | domains it is credited in |
   |--------------|-----------------------------------------------------------------------------|---------------------------|
   | firearms     | his own gun (32 % own one: Pew 2023), a hunter, a veteran, an officer         | fight                     |
   | soldier      | veterans (EST 6 %, the register's)                                            | fight, fortify, move, people, medical |
   | police       | sworn officers, on duty or not (EST 0.2 %, the register's)                    | fight, people, move, fortify, medical |
   | medical      | nurses (EST 1 %, and three in ten of the hospital's staff: the register's)    | medical                   |
   | building     | the trades (EST 5 %, the register's)                                          | fortify                   |
   | mechanic     | half the filling station's staff, one in seven of the works' (EST)            | move, fortify             |
   | driver       | the bus station's staff, one in five of the works' (lorries) (EST)            | move                      |
   | keys         | the plan's keyholders; else one in four staff of a keyed public building (EST)| move, people              |
   | preparedness | one household in ten (EST, organized M1)                                       | fortify, people           |
   | local        | everyone who lives in the town                                                | move                      |

   COMPETENCE (organized M3) is what the others credit him with in a domain once they know what he is: the largest of
   his know-how's figures below (EST, published in S.knowhowModel.competence), never a sum. Family know it from the
   start; strangers after the talk that comes before a merge (groups.js). What he is SEEN to do moves it afterwards.

   COST. 2 bytes a person, filled the first time anybody asks (S.townKnowhow), then read.

   Read only by Stage 2's group models (S.strangersModel, S.groupMindModel): with both off nothing here is asked, and
   nothing in a battle changes. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const KH     ={
 bits:{firearms:1,soldier:2,police:4,medical:8,building:16,mechanic:32,driver:64,keys:128,preparedness:256,local:512},
 /* EST shares of what the register does not hold (organized M1's orders of magnitude). */
 shares:{preparedness:.10,mechanic:{fuel:.5,factory:.15},driver:{bus:1,factory:.2},keys:.25},
 keyed:['church','school','shop','bar','pharmacy','office','factory','fire','fuel'],
 /* What the others credit him with, by domain, once they know (EST; organized M3 and Stage 1's groups.js figures). */
 competence:{
  firearms:{fight:.15},hunter:{fight:.3},
  soldier:{fight:.5,fortify:.3,medical:.15,move:.3,people:.2},
  police:{fight:.6,fortify:.2,medical:.2,move:.3,people:.4},
  medical:{medical:.6,people:.1},
  building:{fortify:.5},
  mechanic:{move:.3,fortify:.1},
  driver:{move:.3},
  keys:{move:.1,people:.1},
  preparedness:{fortify:.1,people:.1},
  local:{move:.15}
 },
 domains:['fight','fortify','medical','move','people'],
 stats:{filled:0}
};
S.knowhowModel=KH;
const B     =KH.bits,DONE=0x8000;

function state(town     ){return town.groupsState||(town.groupsState={spots:{},knows:{}});}
function column(town     ){
 const gs=state(town),n=town.reg.count;
 if(!gs.kh||gs.kh.length<n)gs.kh=new Uint16Array(Math.max(n,1));
 return gs.kh;
}
/* A pure die for a share the register does not hold: the town's seed, the person, the question. */
const die=(town     ,pid     ,q     )=>S.livingDice(town.seed,0x31000000+pid,q);

function fill(town     ,pid     ){
 const P=town.reg.persons,SK=S.townSkills,R=S.townRoles,plan=town.plan;
 let b=0;
 const sk=P.skills[pid];
 if(P.gun[pid]>0||sk&(SK.hunter|SK.exmil|SK.police))b|=B.firearms;
 if(sk&SK.exmil)b|=B.soldier;
 if(sk&SK.police)b|=B.police;
 if(sk&SK.nurse)b|=B.medical;
 if(sk&SK.builder)b|=B.building;
 if(P.age[pid]>=18&&P.work[pid]>=0&&plan.workplaces&&plan.workplaces[P.work[pid]]){
  const w=plan.workplaces[P.work[pid]],k=w.kind;
  const m=KH.shares.mechanic[k];if(m&&die(town,pid,1)<m)b|=B.mechanic;
  const d=KH.shares.driver[k];if(d&&die(town,pid,2)<d)b|=B.driver;
  if(w.keyholders&&w.keyholders.length?w.keyholders.includes(pid):KH.keyed.includes(k)&&die(town,pid,3)<KH.shares.keys)b|=B.keys;
 }
 if(P.hh[pid]>=0&&S.livingDice(town.seed,0x31800000+P.hh[pid],1)<KH.shares.preparedness&&P.age[pid]>=18)b|=B.preparedness;
 if(P.home[pid]>=0&&P.role[pid]!==R.careResident&&P.role[pid]!==R.patient)b|=B.local;
 return b;
}
/* His know-how bits (filled the first time he is asked about). */
S.townKnowhow=function(town     ,pid     ){
 if(!town||!town.reg||!town.reg.persons||!(pid>=0&&pid<town.reg.count))return 0;
 const K=column(town);
 if(!(K[pid]&DONE)){K[pid]=fill(town,pid)|DONE;KH.stats.filled++;}
 return K[pid]&~DONE;
};
S.townHasKnowhow=function(town     ,pid     ,name     ){return!!(S.townKnowhow(town,pid)&(B[name]||0));};
S.knowhowNames=function(bits     ){const out=[];for(const k in B)if(bits&B[k])out.push(k);return out;};
/* What the others credit him with once they know what he is: {fight, fortify, medical, move, people}, each the largest
   of his know-how's figures (and the register's hunter, which is a way with a gun). */
S.townCompetence=function(town     ,pid     ){
 const bits=S.townKnowhow(town,pid),C     =KH.competence,out     ={fight:0,fortify:0,medical:0,move:0,people:0};
 const add=(t     )=>{for(const d in t)if(t[d]>out[d])out[d]=t[d];};
 for(const k in B)if(bits&B[k]&&C[k])add(C[k]);
 if(town.reg.persons.skills[pid]&S.townSkills.hunter)add(C.hunter);
 return out;
};
/* What he is, in a word or two, for the card and the log ("nurse", "police officer", "former soldier"). */
S.townOccupation=function(town     ,pid     ){
 const P=town.reg.persons,R=S.townRoles,bits=S.townKnowhow(town,pid),plan=town.plan;
 const w=P.work[pid]>=0&&plan.workplaces?plan.workplaces[P.work[pid]]:null;
 if(P.role[pid]===R.officer||bits&B.police)return P.role[pid]===R.officer?'police officer':'police officer, off duty';
 if(bits&B.medical)return'nurse';
 if(bits&B.soldier)return'former soldier';
 if(w){const k=w.kind;
  if(k==='church')return'the pastor';if(k==='school')return'teacher';if(k==='hospital')return'hospital worker';if(k==='care')return'care worker';
  if(k==='fire')return'firefighter';if(bits&B.mechanic)return'mechanic';if(bits&B.driver)return k==='bus'?'bus driver':'lorry driver';
  if(k==='bar')return'bar staff';if(k==='shop'||k==='pharmacy'||k==='fuel')return'works at '+(k==='fuel'?'the filling station':k==='pharmacy'?'the pharmacy':'a shop');
  if(k==='factory')return'works at the works';if(k==='office')return'office worker';}
 if(bits&B.building)return'tradesman';
 if(P.skills[pid]&S.townSkills.hunter)return'hunter';
 if(P.role[pid]===R.retired)return'retired';if(P.role[pid]===R.pupil)return P.age[pid]>=11?'at school':'a child';if(P.role[pid]===R.child)return'a small child';
 if(P.role[pid]===R.careResident)return'care-home resident';if(P.role[pid]===R.patient)return'in hospital';
 return P.role[pid]===R.home?'at home':'works out of town';
};
})();
