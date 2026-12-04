/* GENERATED from src/support-reserve.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Support reserve 1.0 — the player's guns are the player's.

   Fire support is a finite allocation: a mortar section gets six missions in an operation, the
   battery four, the aircraft two. That scarcity is the whole design — a battery is not a button
   — and it works exactly as intended for the enemy, who has a director spending his allocation
   on the best cluster of contacts he can see.

   The player's side has the same director, and it runs whenever autoplay is on. So a player
   watching his company advance, saving the air mission for the moment the assault goes in, would
   find the aircraft already gone: the director had spent it forty seconds earlier on a hedgerow
   with four men in it. There was no way to stop that short of turning autoplay off entirely and
   commanding every squad by hand.

   A RESERVED asset is one the director may not touch. It is still there, it still counts down
   its readiness, the player can still call it at any moment — the automatic spender simply
   cannot. Reserving costs nothing and can be undone at any time, because withholding your own
   artillery is a decision, not a resource.

   The enemy director is not affected. Reserving is a thing a commander does to his own guns. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,director=P.supportDirector;

/* Assets the player can hold back. Everything the support layer knows about, plus the two
   non-lethal ones that are most often wasted by an automatic spender because it cannot know
   what the player is about to do with them. */
P.reservableAssets=function(team     ){
 const s=this.support&&this.support[team];
 if(!s)return[];
 return Object.keys(s.available);
};

P.reserveSupport=function(team     ,kind     ,on     ){
 const s=this.support&&this.support[team];
 if(!s)return'There is no support allocation for that side.';
 if(!(kind in s.available))return'Nothing of that kind is allocated.';
 s.reserved??={};
 const want=on===undefined?!s.reserved[kind]:!!on;
 s.reserved[kind]=want;
 this.log('SUPPORT / '+(want?'RESERVED':'RELEASED'),
  (S.supportAssets?.[kind]?.label||kind)+
  (want?' is held for your call. The staff will not spend it.'
       :' is released back to the staff.'));
 return null;
};

P.supportReserved=function(team     ,kind     ){
 const s=this.support&&this.support[team];
 return !!(s&&s.reserved&&s.reserved[kind]);
};

/* Hold everything at once, which is what a player who wants his own fire plan actually wants
   and which is one click rather than five. */
P.reserveAllSupport=function(team     ,on     ){
 const s=this.support&&this.support[team];
 if(!s)return'There is no support allocation for that side.';
 s.reserved??={};
 const want=on===undefined?!Object.keys(s.available).every(k=>s.reserved[k]):!!on;
 for(const kind of Object.keys(s.available))s.reserved[kind]=want;
 this.log('SUPPORT / '+(want?'ALL RESERVED':'ALL RELEASED'),
  want?'Every mission is held for your call.':'The staff may spend the allocation again.');
 return null;
};

/* The director, with the reservation honoured. Everything else about how it chooses is
   untouched: this only removes reserved kinds from the list it is allowed to choose from. */
P.supportDirector=function(){
 if(!this.support){return director?.call(this);}
 /* Temporarily hide the reserved kinds from the director by zeroing their availability for the
    duration of the call. That is deliberately crude and deliberately local: it means the
    director's own logic — which is the tested part — does not have to know reservations exist,
    and there is exactly one line that can get this wrong. */
 const stash=[];
 for(const team of [0,1]){
  const s=this.support[team];
  if(!s||!s.reserved)continue;
  for(const kind of Object.keys(s.available)){
   if(!s.reserved[kind])continue;
   stash.push([s,kind,s.available[kind]]);
   s.available[kind]=0;
  }
 }
 try{return director?.call(this);}
 finally{for(const [s,kind,n] of stash)s.available[kind]=n;}
};

/* A readout for the interface: what is allocated, what is left, what is ready and what is being
   held — the four things a player needs to decide whether to spend one. */
P.supportState=function(team     ){
 const s=this.support&&this.support[team];
 if(!s)return[];
 return Object.keys(s.available).map(kind=>{
  const asset=S.supportAssets?.[kind]||{};
  return{
   kind,
   label:asset.label||kind,
   left:s.available[kind],
   ready:this.time>=(s.readyAt[kind]||0),
   readyIn:Math.max(0,Math.round((s.readyAt[kind]||0)-this.time)),
   reserved:this.supportReserved(team,kind),
   running:s.missions.some((m     )=>m.kind===kind&&m.state!=='COMPLETE')
  };
 });
};

P.setup=function(){
 setup.call(this);
 for(const team of [0,1])if(this.support&&this.support[team])this.support[team].reserved={};
 /* A player who has said once that he wants his own fire plan should not have to say it again
    every operation. The setting carries it. */
 const want=(S.settings||{}).reserveSupport;
 if(want&&this.support&&this.support[0])
  for(const kind of Object.keys(this.support[0].available))
   this.support[0].reserved[kind]=true;
};
})();
