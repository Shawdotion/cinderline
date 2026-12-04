/* GENERATED from src/ai-nextgen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — an experiment: cover used harder and on purpose. OFF unless asked for.

   Asked for as a trial, not a replacement: take cover more aggressively and more purposefully — indoors as
   much as out — and see whether the fights it gives are more authentic, faster or slower, more or less
   brutal, and whether the side doing it wins more; keep it only if it is better. It changes general things
   a man does, for whichever side it is switched on for (the AI BEHAVIOR option "with the cover trial", the
   `nextGen` setting 'blue', 'red' or 'both', or `sim.nextGen=[blue,red]`); nothing here is a script.

   CONTACT. On the line of march, a section in contact goes to cover within eight metres or down where it
            is. Here each man looks twice as far — a room's firing positions count half as far again — and
            rushes for the one that gives him cover and a view of the enemy: the wall of the house beside the
            road rather than the verge in front of it.
   IN COVER. A man behind something comes back up to shoot sooner: the fight goes to the side that keeps its
            weapons in it.

   What was measured (UPDATE-FIELDKIT-31.md): each part alone and both together, per side, against the
   ordinary AI on the same seeds. In the open district both helped the side using them a little (a better
   exchange, fights over a little sooner); in the close urban district the same pair did the side using it
   slightly worse. Not better enough to replace what is there, so it stays a trial. A third part — a man
   pinned in the open crawling off the line of fire — made things plainly worse (a man crawling is twice as
   easy to see as one lying still) and was taken out.

   Deterministic: it draws on the simulation's own stream only where the ordinary drill already did. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseReact=P.reactSlots,basePeek=P.peekPosture;

const NEXTGEN={
 react:14,               // metres he looks for a position with cover and a view when a contact is called
 peekDown:.6             // share of his usual time down behind cover before he looks again
};
S.nextGenModel=NEXTGEN;

P.setup=function(){
 baseSetup.call(this);
 const want=S.settings&&(S.settings.nextGen||(S.settings.aiProfile==='trial'?'both':null));
 this.nextGen=[want==='blue'||want==='both',want==='red'||want==='both'];
 /* Which of the three, for trying them one at a time. */
 const parts=S.settings&&S.settings.nextGenParts;
 this.nextGenParts=parts?new Set(String(parts).split(',')):null;
};
P.nextGenFor=function(team     ,part     ){return !!(this.nextGen&&this.nextGen[team])&&(!part||!this.nextGenParts||this.nextGenParts.has(part));};

/* ---- contact ---------------------------------------------------------------------------------------- */

P.reactSlots=function(sec     ,men     ,contact     ){
 if(!this.nextGenFor(sec.team,'react'))return baseReact.call(this,sec,men,contact);
 const taken=[];
 const R=sec.react;
 const fresh=!R||!R.slots||dist(R.slotsFor||contact,contact)>10;
 if(R&&fresh){R.slots={};R.slotsFor={x:contact.x,y:contact.y};}
 for(const u of men){
  let cov=R&&!fresh?R.slots[u.id]:undefined;
  if(cov===undefined){
   /* Near cover first — a pace away is a pace less in the open — then anything with a view in reach. */
   cov=this.findCover(u,contact,u,{radius:6,taken,fire:true});
   if(!cov||!cov.view)cov=this.findCover(u,contact,u,{radius:NEXTGEN.react,taken,fire:true})||cov;
   if(R)R.slots[u.id]=cov;
  }
  const p=cov||{x:Math.round(u.x),y:Math.round(u.y)};taken.push(p);
  this.setSlot(u,{x:p.x,y:p.y,posture:cov?'fire':'low',pace:'sprint',fire:{mode:'area',at:{x:contact.x,y:contact.y}},face:contact,
   why:cov?'Contact: for the position with cover and a view of them':'Contact: down where he is and returning fire'});
 }
};

/* ---- in cover ------------------------------------------------------------------------------------------ */

P.peekPosture=function(u     ,threat     ,look     ,s     ){
 const was=u.peek&&u.peek.up;
 const out=basePeek.call(this,u,threat,look,s);
 if(this.nextGenFor(u.team,'peek')&&was&&u.peek&&!u.peek.up&&u.peek.until>this.time)
  u.peek.until=this.time+(u.peek.until-this.time)*NEXTGEN.peekDown;
 return out;
};
})();
