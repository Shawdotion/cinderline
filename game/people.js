/* GENERATED from src/people.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* People retain identities across deterministic layout resets; traits are not damage modifiers. */
(function(){const {Simulation:S,clamp,dist}=CinderSim,P=S.prototype,setup=P.setup,spawn=P.newInfantry,think=P.thinkUnit,step=P.step,spec=P.weaponSpec;
/* Speed 7.3 — S.speedMinds, the minds' switch (this is the first file of it to load). The searches men and sections make
   over the whole field cost less, and every answer is the same to the bit: a casualty (medical.js, injuries.js,
   beachhead.js), a section's men (ai-section.js), a man's squad (here), the command net's sections (ai-net.js), the group
   at a grenade's mark (grenades.js). A man is a large object to read, and these searches asked several things of every
   man on the field before the one that turns nearly all of them away; now that one is asked first. Every test so moved
   is a plain reading with no effect, so the same men pass, and whatever is more than a reading (the aid post, a care
   check, the score) is asked of the same men in the same order as before. Where a list is read once instead of once per
   man or per section, nothing done in between can change it. Nobody thinks less often or weighs less. Off, every search
   takes the 7.2 path. */
const SM=S.speedMinds=S.speedMinds||{on:true};
const squadOf=(sim     ,u     )=>{const sq=u.squad,out=[];for(const v of sim.units)if(v.squad===sq&&v!==u&&!v.editorRemoved)out.push(v);return out;};
/* Speed 7.3, the upkeep lane: S.speedUpkeep. Its parts make the bookkeeping round the men cheaper and change nothing a man
   knows, sees or does: on or off, or switched every step, a battle is fought to the same bit as v7.2's. Each part either
   skips work whose answer is already known (a lookup that only reads and cannot change what follows), or gets the same
   answer by a shorter road (the men by x without a full sort, squares for a count); no die is drawn, added or moved. Off,
   every line takes the v7.2 path. Where: people.js and factions.js (a man's person handed straight back), trucks.js (a man
   by his id), melee.js (the hand-to-hand window and its lookups), melee-contact.js (the watch for what is coming),
   prisoners.js (who is round a beaten man). */
S.speedUpkeep=S.speedUpkeep||{on:true};
/* The battlefield draws from the same pool as everything else. It had twenty-four given names
   and twenty-four surnames of its own, so a generated operation of a hundred and sixty men
   produced the same handful of names over and over. */
const NAMES=globalThis.CinderNames||{FIRST:['Casey','Riley','Avery','Ellis'],LAST:['Foster','Ward','Singh','Hayes'],fullName(r     ){return this.FIRST[Math.floor(r()*this.FIRST.length)]+' '+this.LAST[Math.floor(r()*this.LAST.length)];}};
const first=NAMES.FIRST,last=NAMES.LAST;function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
P.makePerson=function(key     ){let seed=hash(this.operationSeed+':person:'+key);const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},name=first[Math.floor(rand()*first.length)]+' '+last[Math.floor(rand()*last.length)],months=Math.floor(rand()*85),traits={caution:.2+rand()*.65,composure:.2+rand()*.65,discipline:.2+rand()*.65,empathy:.2+rand()*.65},training=clamp(.3+months/130,.3,.9);const p     ={id:this.operationSeed+'-'+key,name,serviceMonths:months,experience:months<9?'Recruit':months<30?'Regular':months<60?'Experienced':'Veteran',training,traits,stress:0,combatSeconds:0,roundsFired:0,observedLosses:[],journal:[],state:'Settled',decision:'Awaiting orders',buddyId:null};
 /* (One layout 7.40.2) what the battle's files come to hang on a person (his place on the Old Coast and its people, the
    key his name was drawn by, his army, his close-quarters habits, the peak and the pressure of his stress, his rifle's
    zero), declared when he is made, so every person keeps one layout (sim.js and soldier-shape.js say why). */
 const L=S.speedMove;
 if(L&&L.on===true&&L.layout!==false){p.coast=undefined;p.people=undefined;p.nameKey=undefined;p.faction=undefined;p.cqb=undefined;
  p.peakStress=undefined;p.breakPressure=undefined;p.overSeconds=undefined;p.zero=undefined;}
 return p;};
P.ensurePerson=function(u     ){if(!u||u.id===undefined)return null;if(u.vehicle){u.crew??=(u.stations||['Commander','Gunner','Driver']).map((role     ,i     )=>({...this.makePerson(u.id+':crew:'+i),role}));return u.crew.find((c     )=>c.role==='Gunner')||u.crew[1];}u.person??=this.makePerson(u.id);return u.person;};
/* (Speed 7.3) For a man with an id who has his person, this hands it back and does nothing else: factions.js may do so itself. */
P.ensurePerson.handsPersonBack=true;
P.setup=function(){setup.call(this);for(const u of [...this.units,...this.vehicles])this.ensurePerson(u);};
P.newInfantry=function(...args       ){const u=spawn.apply(this,args);this.ensurePerson(u);return u;};
P.handlingFactor=function(u     ){const p=this.ensurePerson(u);return p?clamp(1.3-p.training*.4+p.stress*.35, .85,1.65):1;};
P.observationFactor=function(u     ){const p=this.ensurePerson(u);return p?clamp(.8+p.training*.4-p.stress*.2,.6,1.2):1;};
/* The spec is this call's own object (weapons.js), so the spread is written into it rather than copied.
   For a caller that reads some other field (`need`, weapons.js) the person is still made, but his arousal is not worked out. */
P.weaponSpec=function(u     ,need     ){const w=spec.call(this,u,need),p=this.ensurePerson(u);if(p&&!u.zombie&&S.specNeeds(need,'spread'))w.spread=w.spread*(1.2-p.training*.3+p.stress*.25)*this.arousal(u,p);return w;};
/* Arousal. A man in a firefight does not shoot the way he shoots on a range, and a man with rounds
   cracking past him shoots worse again: his heart rate is up, he fires sooner and holds it less
   steadily. It is why real engagements burn thousands of rounds for each man hit. Training blunts
   it; it never removes it. Vehicle gunners laying through a sight are not affected here. */
const AROUSAL={contact:.9,crack:1.1,contactFor:20,crackFor:8};
S.arousalModel=AROUSAL;
P.arousal=function(u     ,p     ){
 if(!u||u.vehicle||u.zombie)return 1;
 const contact=u.memory&&this.time-u.memory.time<AROUSAL.contactFor?AROUSAL.contact:0;
 const crack=this.time-(u.shotAtAt??-99)<AROUSAL.crackFor?AROUSAL.crack:0;
 return 1+(contact+crack)*(1-(p?p.training:0)*.35);
};
P.recordPersonal=function(u     ,message     ){const p=this.ensurePerson(u);if(!p)return;p.journal.push({time:Math.round(this.time),message});if(p.journal.length>12)p.journal.shift();};
P.thinkUnit=function(u     ){const p=this.ensurePerson(u);think.call(this,u);if(!p||!u.alive||u.zombie)return;const squadmates=SM.on===true?squadOf(this,u):this.units.filter((v     )=>v!==u&&v.squad===u.squad&&!v.editorRemoved);if(p.buddyId===null&&squadmates.length){p.buddyId=squadmates.sort((a     ,b     )=>dist(u,a)-dist(u,b))[0].id;}
 p.state=p.stress>.72?'Overwhelmed':p.stress>.4?'Strained':u.seen.length?'Alert':'Settled';p.decision=u.intent;
 // Witnessed losses require proximity and an unobstructed sightline; no global casualty knowledge.
 /* Where he FELL, not where the body finished moving. A man goes down along his own run and
    slides a metre or two after it, and that distance is drawn from the presentation stream in
    bodies.js — so testing against his settled position let a stream that exists precisely so
    that "which way he lands must not change where the next round goes" decide whether the man
    beside him witnessed it, which decides his stress, which decides his dispersion and whether
    he goes to ground instead of firing. Witnessing is an event at a place and a moment, and
    the place is where he was hit. */
 const fellAt=(v     )=>v.body&&v.body.from?v.body.from:v;
 for(const v of squadmates)if(!v.alive&&!p.observedLosses.includes(v.id)&&
  dist(u,fellAt(v))<18&&this.sight(u,v)){p.observedLosses.push(v.id);p.stress=clamp(p.stress+.12+p.traits.empathy*.12,0,1);this.recordPersonal(u,'Witnessed '+this.ensurePerson(v).name+' fall.');}
 // Anybody can be treating or dragging somebody now, not only a medic, and none of them
 // should be pulled off it by a personal decision to go and find cover.
 if(u.manual||u.buildSite||u.sandboxBehavior==='hold')return;
 if(u.treating!==null&&u.treating!==undefined)return;
 if(u.dragging!==null&&u.dragging!==undefined)return;
 /* A pinned man belongs to his reflex (ai-soldier.js): flat, crawling for a fold, or running under
    the smoke his section put down for him. This layer used to find him "protection" every six
    seconds and, finding none, cleared his route and laid him flat again — undoing the crawl and the
    run whatever they were, in the open under the gun. The same goes for a man running for the smoke
    or out of a fire, and one on an errand his section knows about. */
 if(u.pinned||u.smokeRun||u.errand||u.fireEscape&&this.time-u.fireEscape.at<4)return;
 const threshold=.62+(p.traits.composure-.5)*.2-(p.traits.caution-.5)*.15;
 if(u.memory&&p.stress>threshold&&this.time>(u.personCoverAt||0)){u.personCoverAt=this.time+6;const cover=this.safeCover(u,u.memory,u,true);if(cover){u.commitUntil=0;this.assignTactical(u,cover,'Seeking protection: personal stress threshold exceeded',cover);p.decision='Choosing nearby cover to regain composure';}else if(u.suppression>.4){u.path=[];u.posture='prone';p.decision='No reachable cover: keeping a low profile';}}
 else if(u.path.length&&u.seen.length&&p.traits.caution>.65&&u.suppression>.25&&this.time>(u.personPauseAt||0)){u.personPauseAt=this.time+8;u.path=[];u.commitUntil=this.time+1.5;p.decision='Pausing to assess before crossing exposed ground';u.intent=p.decision;}
};
P.step=function(dt     ){if(this.result)return;for(const u of this.units){const p=this.ensurePerson(u);if(!u.alive||u.zombie)continue;const threat=u.seen.length||u.suppression>.1;if(threat)p.combatSeconds+=dt;const incoming=u.suppression*(.04+(1-p.traits.composure)*.05),recover=(!threat?.035:.008)*(.6+p.training*.5+p.traits.discipline*.4);p.stress=clamp(p.stress+dt*(incoming-recover),0,1);}step.call(this,dt);};
})();
