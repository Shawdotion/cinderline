/* The world 7.22 — the men stay where they are when the window moves, you stay what you were, and a unit on the march
   keeps up with the war.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,W=CinderWar;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const seedFor=(war,L)=>((war.seed^0x77^Math.imul(L.x0,73856093)^Math.imul(L.y0,19349663))>>>0);
const raise=(war,st)=>{S.settings=st;const s=new S(seedFor(war,st.warLocale));return s;};
const newWar=()=>{const w=W.newWar({seed:4046,size:'small',scale:'light'});for(let m=0;m<60*12;m++)W.step(w,1);return w;};

test('When the window moves, every man who is in both windows is where he was and as he was, and the clock has not gone back',()=>{
 const war=newWar();W.walkStart(war);W.walking=war;
 let s=raise(war,W.walkSettings(war)),K=s.worldWalk,u=s.unitById(K.you),moves=0;
 const men=()=>{const m=new Map();for(const l of s.warLink||[]){const v=s.unitById(l.unit);if(v&&!v.editorRemoved)m.set(l.pid,{x:K.x0+v.x,y:K.y0+v.y,posture:v.posture});}return m;};
 assert(men().size>=4,'nobody of the war\'s is with you at the start');
 let tMove=0;
 for(let i=0;i<30*400&&moves<1;i++){
  if(i%30===0){u.path=[{x:Math.max(4,u.x-40),y:u.y}];u.pace='walk';}
  s.step(1/30);
  if(!K.shift)continue;
  const a=men(),t=s.time;
  s=raise(war,W.walkShift(war,s));K=s.worldWalk;u=s.unitById(K.you);moves++;tMove=s.time;
  const b=men();let both=0;
  for(const [pid,p] of a){const q=b.get(pid);if(!q)continue;both++;
   assert(Math.hypot(p.x-q.x,p.y-q.y)<1,'a man was moved '+Math.hypot(p.x-q.x,p.y-q.y).toFixed(1)+' m by the window moving');
   assert.equal(q.posture,p.posture,'a man changed how he stood');}
  assert(both>=4,'hardly anybody is in both windows: '+both);
  assert(Math.abs(s.time-t)<1e-6,'the clock went from '+t.toFixed(1)+' to '+s.time.toFixed(1));
 }
 assert(moves>=1,'the window never moved');
 for(let i=0;i<120;i++)s.step(1/30);
 /* (The country at scale) the clock goes on from the move: when it comes depends on the ground he walks */
 assert(s.time>tMove+3.9,'the battle does not go on after the move');
 W.walking=null;
});

test('You are what you were: a wound and a part-used magazine go with you through the window\'s move',()=>{
 const war=newWar();W.walkStart(war);W.walking=war;
 let s=raise(war,W.walkSettings(war)),K=s.worldWalk,u=s.unitById(K.you);
 const full=u.rounds;
 u.rounds=Math.max(1,full-7);s.addWound(u,'arms',.3,'projectile',0,null);
 assert(u.wounds.length===1,'the wound did not take');
 for(let i=0;i<30;i++)s.step(1/30);
 const was={rounds:u.rounds,wounds:u.wounds.length,region:u.wounds[0].region};
 s=raise(war,W.walkShift(war,s));K=s.worldWalk;u=s.unitById(K.you);
 assert.equal(u.rounds,was.rounds,'your magazine was filled for you');
 assert.equal(u.wounds.length,was.wounds,'your wound was left behind');
 assert.equal(u.wounds[0].region,was.region);
 assert.deepEqual(W.WALK_KEEP.lost,{},'something of a man would not copy: '+JSON.stringify(W.WALK_KEEP.lost));
 W.walking=null;
});

test('A unit on the march keeps up with where the war has it, and is gone from the window when it has marched out of reach',()=>{
 const war=W.newWar({seed:4046,size:'small',scale:'light'});
 let wu=null;
 for(let m=0;m<60*30&&!wu;m++){W.step(war,1);if(m>360)wu=war.units.find(v=>v.team===0&&!v.gone&&!v.engaged&&W.fit(war,v)>3&&W.activityOf(war,v).kind==='march'&&v.dest&&W.distance(v,v.dest)>900)||null;}
 assert(wu,'no unit of yours is on a long march');
 W.walkStart(war,{x:wu.x+14,y:wu.y+10});W.walking=war;
 let s=raise(war,W.walkSettings(war)),K=s.worldWalk;
 const menOf=()=>(s.warLink||[]).filter(l=>l.wid===wu.id).map(l=>s.unitById(l.unit)).filter(v=>v&&v.alive&&!v.editorRemoved);
 const at0={x:wu.x,y:wu.y};
 assert(menOf().length>=3,'its men are not in the window');
 let worst=0,gone=false,why='';
 for(let i=0;i<30*60*7&&!gone;i++){
  s.step(1/30);
  if(K.shift){why=K.why;s=raise(war,W.walkShift(war,s));K=s.worldWalk;if(!menOf().length)gone=true;continue;}
  if(i>30*90&&i%60===0){const men=menOf();if(!men.length)continue;
   const mx=men.reduce((a,v)=>a+v.x,0)/men.length+K.x0,my=men.reduce((a,v)=>a+v.y,0)/men.length+K.y0;
   /* (their head is up to a minute's march ahead of where the war last put the unit, and the file is 40 m long) */
   if(Math.hypot(wu.x-K.wx,wu.y-K.wy)<180)worst=Math.max(worst,Math.hypot(mx-wu.x,my-wu.y));}
 }
 assert(Math.hypot(wu.x-at0.x,wu.y-at0.y)>150,'the war did not march the unit');
 assert(worst<110,'its men were '+worst.toFixed(0)+' m from where the war had the unit');
 assert(gone,'the unit marched out of reach and its men are still in the window');
 assert.equal(why,'a unit has gone');
 W.walking=null;
});

test('A fight of the war near you is fought in your window by both sides, the war going on round it, and its result goes to the war when it is over',()=>{
 const war=W.newWar({seed:4046,size:'small',scale:'light'});
 let e=null;
 for(let m=0;m<60*72&&!e;m++){W.step(war,1);e=war.engagements.find(x=>!x.done&&x.sides[0].units.length&&x.sides[1].units.length&&x.minutes<3)||null;}
 assert(e,'no fight in the first three days of the war');
 const mine=W.unit(war,e.sides[0].units[0]);
 W.walkStart(war,{x:mine.x-30,y:mine.y+20},0);W.walking=war;
 assert(W.walkFightNear(war)===e,'the fight beside you is not found');
 let s=raise(war,W.walkSettings(war)),K=s.worldWalk;if(s.setAutoplay)s.setAutoplay(true);
 const able=t=>s.units.filter(v=>v.team===t&&v.alive&&!v.editorRemoved&&!v.you).length;
 assert.equal(K.fight,e.id,'the window is not the fight');
 assert(able(0)>0&&able(1)>0,'both sides are not in the window: '+able(0)+' v '+able(1));
 assert(e.tactical&&e.tactical.status==='fighting'&&e.tactical.live,'the war does not know the fight is being fought here');
 assert(!s.warVisit,'the men of a fight are posed as on a visit');
 const t0=war.time;let why=null;
 for(let i=0;i<30*60*40&&!why;i++){s.step(1/30);if(K.shift){why=K.why;s=raise(war,W.walkShift(war,s));K=s.worldWalk;}}
 assert(why==='the fight is over'||why==='the edge','the fight never ended: '+why);
 assert(war.time>t0,'the war stood still while the fight was fought');
 assert(e.done||!e.tactical,'the war was not given the fight back');
 assert(war.you.lastFight&&war.you.lastFight.id===e.id,'what became of the fight is not kept');
 assert(!K.fight,'the window after the fight is still a fight');
 W.walking=null;
});

console.log(n+' checks passed');
