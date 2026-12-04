/* GENERATED from src/listener.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The listener — a man with an HF set and a small loop, who finds a discharge he cannot see by its radio click.

   WHAT IT IS. Every pulse of a stroke is a fast current along a wire of plasma, a small spark transmitter: a set tuned to
   HF hears it as a crash (stroke.ts strokeIntercept: when, how many, how fast, how strong, which way). A small loop
   antenna hears nothing when its plane is square to the wave, and that null is narrow, so a man turning his loop to the
   silence has a bearing. Its error is his ear against the noise: a couple of degrees with a loud signal, tens of degrees
   at the edge of hearing (EST: sigma = 2 + 60 / sqrt(SNR) degrees). And the steel round him: a conductor near a loop
   takes up the wave and sends it on again from where it stands, so the field the loop reads is the sum of the wave from
   the burst and the waves from the steel near him, and its null points between them (EST: each piece of steel within
   25 m sends on a share of its height over its distance). A listener among the Lab's steel barriers is misled by them.
   The range he gives is by strength (a carbine's usual pulse would be that far), so a weak bank reads as further off.

   WHAT HE DOES WITH IT. He passes it to his own section as the battle passes a heard shot: a place on that line at that
   range in each man's memory (ai-picture.ts's `memory`, source 'radio'), which is a place to look and to point the
   section at, not a man to shoot. Two listeners of a side who logged the same burst give a fix where their lines cross,
   and that is the place passed on. Lightning he logs and passes to nobody; his own side's bursts he knows by their time.

   WHO. One man of each side in the arena's plasma rounds carries the G90 and the loop (the side's radio man); in any
   battle the headquarters' men (radio-net.ts gives them the HF set) listen as well. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const LS     ={
 on:true,
 every:.5,                          // s between his looks at the set
 fMHz:7.1,bwHz:2700,Fa:42,          // the 40 m band, an SSB filter, a quiet evening's noise (as the intern's, observatory.ts)
 sigma:{base:2,snr:60},             // degrees: his null's error, base + snr / sqrt(SNR as a power ratio) (EST)
 steel:{reach:25,k:.6},             // m within which steel sends the wave on; its share, k times its height over its distance (EST)
 fixWithin:5,                       // s: two listeners' logs of one burst make a fix
 memory:{fresh:3}                   // s: a man who saw the enemy that recently keeps his own picture
};
S.listenerModel=LS;
if(S.soldierShape)S.soldierShape.fields.push('listener');
if(Array.isArray(S.battleShape))S.battleShape.push('_listenLog');
P.listenLog=function(){return this._listenLog||(this._listenLog=[]);};

const metal=(o     )=>{const M     =(globalThis       ).CinderMaterials,r     =M&&M.of?M.of(o):null;return!!(r&&r.elec&&r.elec[2]>=1e6);};
const gauss=(sim     )=>Math.sqrt(-2*DM.ln(Math.max(1e-9,sim.random())))*DM.cos(2*Math.PI*sim.random());
/* the direction (battle radians) of a bearing in degrees from north, the battle's y running south */
const dirOf=(deg        )=>{const r=deg*Math.PI/180;return{x:Math.sin(r),y:-Math.cos(r)};};
const bearingOf=(x        ,y        )=>((Math.atan2(x,-y)*180/Math.PI)%360+360)%360;

/* What his loop reads for a wave from `deg`: the wave and the steel round him sending it on. */
function measured(sim     ,u     ,deg        ,snr        ){
 const d0=dirOf(deg);let fx=d0.x,fy=d0.y;
 if(sim.collisionCandidates){
  const R=LS.steel.reach,seen=new Set();
  for(let y=u.y-R;y<=u.y+R;y+=4)for(const o of sim.collisionCandidates({x:u.x-R,y},{x:u.x+R,y})){
   if(seen.has(o)||o.hp<=0||o.editorRemoved||!metal(o))continue;seen.add(o);
   const dx=o.x-u.x,dy=o.y-u.y,d=Math.hypot(dx,dy);if(d<.5||d>R)continue;
   const a=LS.steel.k*Math.min(1,(o.h||1)/d)*.5;
   fx+=a*dx/d;fy+=a*dy/d;
  }
 }
 const sigma=LS.sigma.base+LS.sigma.snr/Math.sqrt(Math.max(1,Math.pow(10,snr/10)));
 return(bearingOf(fx,fy)+sigma*gauss(sim)+360)%360;
}
/* Two lines (from a, bearing ba; from b, bearing bb): where they cross, or null if they hardly do. */
function cross(a     ,ba        ,b     ,bb        ){
 const da=dirOf(ba),db=dirOf(bb),den=da.x*db.y-da.y*db.x;
 if(Math.abs(den)<.1)return null;
 const t=((b.x-a.x)*db.y-(b.y-a.y)*db.x)/den;
 return t>0?{x:a.x+da.x*t,y:a.y+da.y*t}:null;
}
function passOn(sim     ,u     ,at     ,what        ){
 const W=sim.map?sim.map.w:1e4,H=sim.map?sim.map.h:1e4,x=clamp(at.x,1,W-1),y=clamp(at.y,1,H-1);
 for(const v of sim.units){
  if(v.dead||!v.alive||v.team!==u.team||v.squad!==u.squad||v.zombie)continue;
  if(v.memory&&v.memory.source==='sight'&&sim.time-v.memory.time<LS.memory.fresh)continue;
  v.memory={x,y,time:sim.time,id:null,source:'radio',heard:what};
 }
}
const listens=(u     )=>!!(u.listener||u.hqRole)&&!u.dead&&u.alive&&!u.vehicle&&!u.zombie&&(!u.incapacitated);

function listen(sim     ,u     ){
 const L=u.listener||(u.listener={auto:true});
 const since=L.at!=null?L.at:sim.time-LS.every;L.at=sim.time;
 const got=sim.strokeIntercept?sim.strokeIntercept({x:u.x,y:u.y},LS.fMHz,since,{Fa:LS.Fa,bwHz:LS.bwHz}):[];
 const log=sim.listenLog();
 for(const g of got){
  if(log.some((e     )=>e.by===u.id&&e.owner===g.owner&&Math.abs(e.start-g.start)<.01))continue;
  const brg=measured(sim,u,g.bearing,g.snr);
  const e     ={by:u.id,team:u.team,t:+sim.time.toFixed(2),start:+g.start.toFixed(3),owner:g.owner,as:g.as,rate:g.rate,pulses:g.pulses,snr:g.snr,
   bearing:Math.round(brg),trueBearing:g.bearing,range:g.rangeEst,trueRange:g.rangeTrue,x:u.x,y:u.y};
  log.push(e);if(log.length>400)log.shift();
  if(g.as==='lightning'||g.team===u.team){u.intent='On his set: '+(g.as==='lightning'?'lightning, bearing '+e.bearing:'our own '+g.as);continue;}
  /* a fix with a mate's line on the same burst, else his own line at his own range */
  const mate=log.find((m     )=>m.team===u.team&&m.by!==u.id&&m.owner===g.owner&&Math.abs(m.start-g.start)<.2&&sim.time-m.t<LS.fixWithin);
  const fix=mate?cross({x:u.x,y:u.y},brg,{x:mate.x,y:mate.y},mate.bearing):null;
  const d=dirOf(brg),at=fix||{x:u.x+d.x*e.range,y:u.y+d.y*e.range};
  e.fix=!!fix;e.ex=+at.x.toFixed(1);e.ey=+at.y.toFixed(1);
  passOn(sim,u,at,fix?'a fix from two loops':'a loop\'s bearing');
  if(fix&&mate){const m2=sim.unitById?sim.unitById(mate.by):null;if(m2)passOn(sim,m2,at,'a fix from two loops');}
  u.intent='On his set: '+g.pulses+' crashes at '+g.rate+' a second ('+g.as+'), bearing '+e.bearing+(fix?', a fix with '+(sim.ensurePerson?.(sim.unitById(mate.by))?.name||'the other loop'):', about '+e.range+' m')+': passing it on';
 }
}
if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'listener.loop',
 reads:['strokes','units.position'],writes:['units.memory','units.intent'],
 phase:'end',every:LS.every,
 when:(sim     )=>LS.on===true&&!!(sim.strokes&&sim.strokes.length),
 run(sim     ){for(const u of sim.units)if(listens(u))listen(sim,u);}
});

/* The arena's plasma rounds: each side's second man carries the G90 and the loop (the side's radio man). */
const baseArm=P.arenaArm;
if(baseArm)P.arenaArm=function(u     ,arms        ){
 const r=baseArm.call(this,u,arms);
 if(arms==='plasma'&&LS.on===true){const k=this._lsArm||(this._lsArm={});k[u.team]=(k[u.team]||0)+1;if(k[u.team]===2)u.listener={at:null,set:'g90',loop:true};}
 return r;
};
if(Array.isArray(S.battleShape))S.battleShape.push('_lsArm');
})();
