/* GENERATED from src/bodies-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing a man who is going down, and a man who is lying where he went.

   `bodies.js` decided the physics: which way, how far, how long, which way up he finishes. This
   draws it, and it draws it out of the same parts the living figure in winter.js is made of —
   a hip, a spine, a head, two legs and two arms — so that a man falling is recognisably the
   same man who was standing a second ago rather than a different sprite.

   The whole pose is one number, `fall`, running 0 to 1 over the duration of the collapse. The
   spine rotates from vertical to horizontal through it; everything else hangs off the spine.
   What differs between a man who was dropped and a man who crumpled is not the path the spine
   takes but what the limbs do on the way:

     limp      arms and legs trail the body, entirely passive, and the head leads
     braced    an arm goes out ahead of him, because that is what a conscious person does, and
               the legs fold under rather than trailing
     folded    he goes down through a kneel, so the spine pauses around two-thirds

   And when it is over he stays in that pose. That is the part that matters for the battlefield
   as a picture: twenty men lying in twenty different attitudes, each one of them the attitude
   the way he died put him in, instead of twenty identical grey lines. */
(function(){
'use strict';
if(typeof document==='undefined')return;

/* The living figure is a function declaration in winter.js and game.js. What is being replaced
   is one branch at the very top of them — the `if(!u.alive)` line that drew a grey line on the
   ground — so rather than wrapping `soldier` and returning early for a casualty, which would
   also skip everything the overlay files draw over him (the medic's cross, the KIA marker, his
   name), this file publishes `drawSoldierBody` and those two renderers call it. The wrapper
   below is only for the living, and only for the flinch. */
const baseSoldier=typeof soldier==='function'?soldier:null;
if(!baseSoldier)return;

/* Where a collapse starts from, which is the posture he was in. `z` is the hip, `angle` is how
   far over the spine already was, and `spread` is how far his limbs were already arranged along
   the ground — a man on his feet has them under him, a man already prone has them out. */
const START     ={
 stand :{z:.95,angle:0,spread:0},
 crouch:{z:.62,angle:.52,spread:.35},
 prone :{z:.24,angle:Math.PI/2*.94,spread:.85}
};

/* A body with no limb draw recorded — one that was already down when this file loaded — gets
   the middle of every band rather than a crash. */
const DEFAULT_LIMBS={armFwd:[.5,.5],armOut:[.5,.5],legTrail:[.5,.5],legOut:[.5,.5],
 knee:[.5,.5],head:0,curl:.5};

/* How a body is arranged depends on which way up it finished, and the limbs are placed by ANGLE
   AND LENGTH rather than by offsets. That is not a stylistic choice: the offset version let a
   thigh reach 0.72 m and an arm 0.82 m, so every corpse had limbs about twice the length of a
   man's and read as a spider. A femur is 0.44 m, a shin 0.42, and shoulder to hand is 0.58.
   Placing them polar-wise makes that impossible to get wrong again.

   Angles are radians. A leg's angle is measured from straight back along the body; an arm's is
   measured from straight forward. Each is a band that the per-body draw picks within, so two
   men in the same attitude still do not match.

     face   legs trailing almost straight, one arm thrown forward, the other folded under him
     back   legs splayed, both arms out near square to the body: an X
     side   knees drawn up and flexed hard, both arms on the same side: a short curl */
const LIMB={thigh:.44,shin:.42,arm:.58};
const LIE     ={
 face:{leg:[[.10,.26],[-.26,-.10]],knee:[.15,.45],
       arm:[[.55,1.05],[2.45,2.9]],armLen:[1,.52],lateral:0,trunk:1,headOut:.5},
 back:{leg:[[.28,.5],[-.5,-.28]],knee:[.05,.25],
       arm:[[1.25,1.6],[-1.6,-1.25]],armLen:[1,1],lateral:0,trunk:1,headOut:.3},
 side:{leg:[[.34,.6],[.14,.4]],knee:[1.3,2],
       arm:[[.5,.9],[1.9,2.4]],armLen:[.86,.72],lateral:.12,trunk:.86,headOut:1.1}
};
const band=([a,z]     ,t     )=>a+(z-a)*t;
/* Shoulders and hips are a body's width apart. Hanging every limb off one point on the spine
   was most of why a body read as a dart: four lines radiating from a centre is an arrow, and
   four lines from two pairs of joints is a person. */
const SHOULDER=.17,HIP=.1;

const DEAD={
 /* Colours. A body is not the colour a living soldier is: it is the colour of cloth on the
    ground in bad light, and the two forces stay distinguishable but only just. */
 blue:'#4a564d',red:'#6a6357',
 kit:'#39423c',
 skin:'#6f6459',
 /* How long after he settles before the body stops being drawn in the "just fell" tone. */
 fresh:12
};

/* ---- the pose ---------------------------------------------------------------------------------

   Returns everything the drawing needs in world coordinates: five points and a couple of flags.
   `fall` is the only input that changes over time. */
function pose(u     ){
 const b=u.body;
 const fall=b?Math.min(1,b.fall??1):1;
 /* The spine's angle from vertical. A collapse is not linear — the first third is the knees
    going and the last third is the shoulders arriving — so it is eased at both ends. */
 const ease=fall<.5?2*fall*fall:1-Math.pow(-2*fall+2,2)/2;
 const mode=b?b.mode:'slumped';
 const from=START[(b&&b.startPosture)||'stand']||START.stand;
 const FLAT=Math.PI/2;
 /* A folded man goes down through a kneel: the spine stops at about fifty degrees for a
    moment before the rest of it happens. Everything starts from where his spine already was. */
 const swing=mode==='folded'
  ? (ease<.55?ease/.55*.6:.6+(ease-.55)/.45*.4)
  : ease;
 const angle=from.angle+(FLAT-from.angle)*swing;
 /* The heading the body lies along, which bodies.js decides separately from the direction it
    travelled — see the note there. Older saves have no `lie`, so the travel direction is the
    fallback. */
 const heading=(b&&b.lie!==undefined?b.lie
   :b?Math.atan2(b.dir.y,b.dir.x):(u.angle||0))+(b?.twist||0)*(1-fall*.5);
 const settle=b?b.settle:'side';
 const limp=b?!b.braced:true;
 /* Length of the trunk, and how high the hip is. A man on his feet has his hip at about 0.95 m
    and lying down it is at about 0.2; the knees give first, so the hip drops faster than the
    spine rotates. */
 const hipZ=from.z-(from.z-.18)*Math.min(1,ease*1.15);
 /* How far the limbs have got from where they started toward where they finish. */
 const spread=from.spread+(1-from.spread)*swing;
 /* A man curled on his side is shorter in plan than one stretched out face down, and no two
    are quite the same length anyway. */
 const arrangement=LIE[(b&&b.settle)||'face']||LIE.face;
 const trunk=.62*arrangement.trunk*(b&&b.limbs?.92+b.limbs.curl*.16:1);
 const c=Math.cos(heading),s=Math.sin(heading);
 const lean=Math.sin(angle);
 const hip={x:u.x,y:u.y,z:Math.max(.12,hipZ)};
 const shoulder={
  x:hip.x+c*trunk*lean,
  y:hip.y+s*trunk*lean,
  z:hip.z+trunk*Math.cos(angle)
 };
 /* The head leads a limp fall and lags a braced one, which is most of what tells the two
    apart at a glance. */
 const headLead=limp?.34:.16;
 const head={
  x:shoulder.x+c*headLead*lean,
  y:shoulder.y+s*headLead*lean,
  z:shoulder.z+.24*Math.cos(angle)*(limp?.7:1)
 };
 return{fall,spread,angle,heading,settle,limp,mode,hip,shoulder,head,c,s,trunk,
  side:b?b.side:1,disrupted:!!(b&&b.disrupted),
  limbs:(b&&b.limbs)||DEFAULT_LIMBS};
}

/* ---- drawing ----------------------------------------------------------------------------------

   Uses the page's own project()/line()/ctx, exactly as winter.js does, so it inherits the
   camera, the rotation and the scale without knowing anything about them. */
function drawBody(u     ){
 const p=pose(u);
 const k=scale();
 const team=u.team===0?DEAD.blue:DEAD.red;
 const w=Math.max(1.2,k*.1);

 /* The shadow first, flattened as he goes down, because a body on the ground has almost none. */
 if(typeof winterShadow==='function')
  winterShadow(u.x,u.y,.5+p.spread*.5,.4,Math.max(.08,.9*(1-p.fall)));

 const perp={x:-p.s,y:p.c};
 const at=(o     ,dz=0)=>project(o.x,o.y,Math.max(0,o.z+dz));

 /* Legs, one at a time and not as a mirrored pair. Each is placed by the angle it makes with
    the body and the length of the bone, so it cannot come out longer than a leg. `spread` is
    how far it has got from where it started — under him if he was standing, already out along
    the ground if he was lying down — so a man shot while prone settles rather than falls. */
 const L=LIE[p.settle]||LIE.face;
 const back=p.heading+Math.PI;
 const legs=[];
 for(const i of [0,1]){
  const sign=i?1:-1;
  const out=band(L.leg[i],p.limbs.legOut[i]);
  const flex=band(L.knee,p.limbs.knee[i])*(i?1:-1)*(p.settle==='side'?1:sign);
  const root={x:p.hip.x+perp.x*HIP*sign,y:p.hip.y+perp.y*HIP*sign,z:p.hip.z};
  const a=back+out;
  const knee={
   x:root.x+Math.cos(a)*LIMB.thigh*p.spread,
   y:root.y+Math.sin(a)*LIMB.thigh*p.spread,
   z:Math.max(.11,root.z-LIMB.thigh*(1-p.spread)*.95)
  };
  const b2=a+flex;
  const foot={
   x:knee.x+Math.cos(b2)*LIMB.shin*p.spread,
   y:knee.y+Math.sin(b2)*LIMB.shin*p.spread,
   z:Math.max(.06,knee.z-LIMB.shin*(1-p.spread)*.95)
  };
  legs.push([root,knee,foot]);
 }
 for(const [root,knee,foot] of legs){
  line(at(root),at(knee),team,w);
  line(at(knee),at(foot),DEAD.kit,w*.88);
 }

 /* The trunk, as a MASS rather than a line. Four lines radiating from a spine is a gingerbread
    man at any zoom; a filled body with limbs coming off it is a body. The outline is built in
    world coordinates and projected, so it works upright halfway through a fall as well as flat
    at the end of one, and it takes the camera's rotation for free. */
 const half=.16,cap=.1,lat=L.lateral*p.side*p.spread;
 const edge=(p0     ,o     ,l     )=>({x:p0.x+perp.x*(o+lat)+p.c*l,y:p0.y+perp.y*(o+lat)+p.s*l,z:p0.z});
 polygon([
  at(edge(p.hip,half*.55,-cap*.7)),
  at(edge(p.hip,half,0)),
  at(edge(p.shoulder,half*.98,0)),
  at(edge(p.shoulder,half*.5,cap)),
  at(edge(p.shoulder,-half*.5,cap)),
  at(edge(p.shoulder,-half*.98,0)),
  at(edge(p.hip,-half,0)),
  at(edge(p.hip,-half*.55,-cap*.7))
 ],team,'#00000018');
 /* Webbing across the small of the back, which is what stops the mass reading as a lozenge. */
 const mid={x:(p.hip.x+p.shoulder.x)/2,y:(p.hip.y+p.shoulder.y)/2,z:(p.hip.z+p.shoulder.z)/2};
 polygon([
  at(edge(mid,half*.74,-.09)),at(edge(mid,half*.74,.11)),
  at(edge(mid,-half*.74,.11)),at(edge(mid,-half*.74,-.09))
 ],DEAD.kit,null);

 /* Arms, also one at a time, and also by angle and length. A braced fall throws the leading
    one further forward — that is the hand that tried to stop it. */
 for(const i of [0,1]){
  const sign=i?1:-1;
  const a=p.heading+band(L.arm[i],p.limbs.armFwd[i])*(p.settle==='side'?1:sign)
   -(!p.limp&&sign===p.side?.25:0);
  const len=LIMB.arm*L.armLen[i]*(.9+p.limbs.armOut[i]*.2);
  const root={x:p.shoulder.x+perp.x*SHOULDER*sign+perp.x*lat,
              y:p.shoulder.y+perp.y*SHOULDER*sign+perp.y*lat,z:p.shoulder.z};
  const hand={
   x:root.x+Math.cos(a)*len*p.spread,
   y:root.y+Math.sin(a)*len*p.spread,
   z:Math.max(.06,root.z-len*(1-p.spread)*.9)
  };
  line(at(root),at(hand),team,w*.9);
 }

 /* The head, which is over to one side rather than square on the spine. */
 const headOut=p.limbs.head*.16*(LIE[p.settle]||LIE.face).headOut*p.spread;
 const h=at({x:p.head.x+perp.x*headOut,y:p.head.y+perp.y*headOut,z:p.head.z});
 ctx.fillStyle=DEAD.skin;
 ctx.beginPath();
 ctx.ellipse(h.x,h.y,k*.088,k*.082,0,0,7);
 ctx.fill();
 /* Where the energy genuinely warranted it, the head is not a clean shape any more. This is
    two short marks and a darker tone — the restraint here is deliberate and is the same
    restraint as the ground blood: it has to read as an injury rather than as an effect. */
 if(p.disrupted){
  ctx.fillStyle='#5d2019cc';
  ctx.beginPath();
  ctx.ellipse(h.x+k*.04,h.y+k*.02,k*.062,k*.05,p.heading,0,7);
  ctx.fill();
 }

 /* The weapon, where it landed. A man who is dropped does not put his rifle down. */
 if(u.weapon&&u.weapon!=='PISTOL'&&p.fall>=1){
  const a=p.heading+(p.limp?1.1:.4)*p.side+p.limbs.curl*.8;
  const from=project(u.x+Math.cos(a)*.25,u.y+Math.sin(a)*.25,.07);
  const to=project(u.x+Math.cos(a)*.95,u.y+Math.sin(a)*.95,.07);
  line(from,to,'#2f3c42',1.3);
 }
}

/* ---- the living, flinching ---------------------------------------------------------------------

   A man who has been hit and is still on his feet is drawn a few centimetres off his stance and
   leaning the way the round was going. It is small on purpose: the displacement came out of the
   same arithmetic as everything else and the arithmetic says centimetres. */
function flinchOffset(u     ){
 if(!u.flinchUntil||sim.time>=u.flinchUntil||!u.flinchLean)return null;
 const left=u.flinchUntil-sim.time;
 /* A quick jolt and a slower recovery. */
 const t=Math.min(1,left/.5);
 const amount=u.flinchLean.amount*t*t;
 return{x:u.flinchLean.x*amount*.16,y:u.flinchLean.y*amount*.16,amount};
}

soldier=function(u     ){
 if(typeof visible==='function'&&!visible(u))return;
 const offset=u.alive?flinchOffset(u):null;
 if(!offset)return baseSoldier(u);
 /* Drawn from a displaced position rather than by transforming the canvas: the figure is built
    out of projected world points, so moving the man is the only way to move the drawing. */
 const x=u.x,y=u.y;
 u.x+=offset.x;u.y+=offset.y;
 try{baseSoldier(u);}finally{u.x=x;u.y=y;}
};

/* Published for winter.js and game.js, which call it in place of the line they used to draw.
   Returns false when there is nothing to draw, so the caller can fall back to its own mark for
   a casualty that has no fall recorded — a man who was already down when the file loaded, or
   one under a canopy, whose descent paratroopers.js owns. */
window.drawSoldierBody=function(u     ){
 if(!u||u.alive||!u.body||u.carried||u.inAir||u.pw||u.editorRemoved)return false;
 drawBody(u);
 return true;
};

/* ---- droplets ------------------------------------------------------------------------------- */
function drawDroplets(){
 if(window.CinderGL&&window.CinderGL.active)return;          // drawn by gl-world.js
 if(typeof sim==='undefined'||!sim.effects)return;
 const k=scale();
 if(k<1)return;
 for(const e of sim.effects){
  if(e.type!=='blood'||e.landed)continue;
  const p=project(e.x,e.y,e.z-(sim.heightAt?.(e.x,e.y)||0));
  if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;
  const f=Math.max(0,Math.min(1,e.life/e.max));
  ctx.globalAlpha=.55*f+.2;
  ctx.fillStyle='#7d1d16';
  ctx.beginPath();
  ctx.arc(p.x,p.y,Math.max(.7,e.r*k),0,7);
  ctx.fill();
 }
 ctx.globalAlpha=1;
}

const baseEffects=typeof effects==='function'?effects:null;
if(baseEffects)effects=function(){baseEffects();drawDroplets();};

/* Brass belongs on the ground rather than over the men, so it goes into the decal pass rather
   than the effects pass. */
const baseDecals=typeof decals==='function'?decals:null;
if(baseDecals)decals=function(){baseDecals();if(typeof drawCasings==='function')drawCasings();};
})();
