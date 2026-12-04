/* GENERATED from src/fixtures.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 (frame) — the fixtures registry: the objects of a kind, without walking every object on the map.

   An object's `fixture` (a radio mast, a headquarters, an aid post, a parapet) is set when it is made, straight after
   `object()` puts it in this.objects, and objects are only ever added to the end of that list (never taken out of
   the middle: a destroyed object stays, at hp 0). So the objects of a kind, in the order they were made, can be
   gathered once and kept: when the list is another list (a mode that builds its own ground, the sandbox, a campaign
   fielding) they are gathered again, and when it has grown only the new ones are looked at. Whether each one is
   standing, whose it is and how it is serviced are read live by whoever asks, as they were. medical.js keeps the
   aid posts the same way (`aidCandidates`).

   Two passes used it from the start: the radios charged at relays (ai-net.js `chargeRadios`) and the relay sets
   worn out of service (fieldcraft.js `serviceRadios`), which walked all 47,600 objects of a 2 km map every step
   each. 6.2 (62-sim A) adds its other kinds here. FIXTURES.check (the tests) gathers afresh on every call as well
   and stops on any difference. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
/* relayKinds: the kinds `relayOnline` can say yes to (ai-net.js, fieldcraft.js). A wrapper of relayOnline that
   admits another kind of object adds it here, or its relays are not looked at. */
const FIXTURES={relayKinds:'hq|radio',check:false,built:0,grown:0,checked:0};S.fixtureModel=FIXTURES;
/* The objects whose fixture is one of `kinds` ('radio', or several joined by '|'), in this.objects order. */
P.fixtureList=function(kinds     ){
 const objs=this.objects;let R=this._fixtures;
 if(!R||R.objs!==objs||R.n>objs.length){R=this._fixtures={objs,n:0,lists:new Map()};FIXTURES.built++;}
 const n=objs.length;
 if(R.n<n){/* new objects at the end: each list takes the ones of its kinds */
  for(const [,kept] of R.lists){const want=kept.want;for(let i=R.n;i<n;i++){const o=objs[i];if(o&&want.has(o.fixture))kept.push(o);}}
  if(R.n)FIXTURES.grown++;
  R.n=n;
 }
 let l=R.lists.get(kinds);
 if(!l){l=[];l.want=new Set(kinds.split('|'));for(let i=0;i<n;i++){const o=objs[i];if(o&&l.want.has(o.fixture))l.push(o);}R.lists.set(kinds,l);}
 if(FIXTURES.check){
  FIXTURES.checked++;
  const fresh=objs.filter((o     )=>o&&l.want.has(o.fixture));
  if(fresh.length!==l.length||fresh.some((o     ,i     )=>o!==l[i]))throw new Error('fixtures registry differs from the objects for '+kinds+': '+l.length+' kept, '+fresh.length+' on the field');
 }
 return l;
};
})();
