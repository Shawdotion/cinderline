/* GENERATED from src/men-balance.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Men's balance (melee.md §4.9, §15.3 B1, D1; S.menBalanceModel). Owner: B.

   zbody.js gave the infected a balance in Living 1; this gives men the same one, read from each man's own body
   (S.bodyOf), his stance, his footing, his legs and what he is doing, so that a man knocked about by a blow, a shove,
   the blast's wind, a comrade falling into him or the press of the infected sways, staggers, or goes down as a body
   does, and gets up at the power his legs have. Nothing is rolled for any of it.

   THE MODEL (Hof, Gazendam & Sinke 2005; Pratt et al. 2006; zbody.js's pattern):
   - The extrapolated centre of mass (XcoM). An impulse J at his centre of mass moves it by J/(M·ω0), ω0 = √(g/l), l
     his centre of mass's height: .56 of his stature standing (Winter 2009: .55-.57), lower crouching. So a short
     man and a crouching man are moved less by the same push (ω0 is larger), and a heavy man (body and load: what
     locomotion moves) less again.
   - The margin. Inside the base of support it is a sway (drawn, nothing else). Square stance: 10 cm forward, 5 back,
     12 to the side (zbody.js, Hof); the fighting stance (feet staggered, knees bent): 16 forward, 14 back (EST, §4.9);
     braced against a pull 18 and 16 (EST). By his foot (stature / 1.75 m). Walking, the next foot placement takes up
     3-8 cm by the phase of his stride (zbody.js); backing up, half that (§4.9: the smallest margin, so men pushed
     while backing go over, as Culpepper's 40% did). Lying flat there is nothing to knock over.
   - Beyond the margin, a stagger: one corrective step of 0.7 m (by stature, by his better leg, less tired), a second
     if the first is not enough, each about 0.3 s; while it lasts he cannot aim (his hands are catching him) and his own
     movement waits. A stagger into a standing comrade passes him what is left of the momentum (the comrade is moved
     in his turn, and catches him); a wall stops it and holds him up.
   - Beyond what two steps can take, or with no leg to step on, a leg held by a grip, or a body underfoot where the step
     lands, he falls toward the push: about 0.85 s to the ground, longer for a taller man (a pendulum: √l). Men in
     front of the fall within his height take a share of his momentum as he arrives (a falling comrade).
   - A sustained push (P.manForce: the crowd's bodies, a holder's pull) is held by his feet and his lean up to a share
     of μ·M·g (square .35, fighting .55, braced .7: EST; CCOHS's braced push of 500-680 N is about .7-.85 of a man's
     weight). Beyond it he is driven: he steps with it (the crowd kernel moves him); with no room to step (a wall in
     the way, a leg held), pushed straight back beyond 1.5 times his hold, or beyond 2.5 times it anywhere, he goes
     down. Two on one side and he goes; two on each side and they hold him up (the forces cancel): nothing is decided
     but the sum.
   - Getting up: down until his own downUntil (the fall and a moment to orient, EST 0.6 s), then he wants his feet again
     and locomotion's posture body lifts him at the power his legs have (post.upP: 1.1-1.6 s from prone); his own mind
     may choose to stay down. A man knocked down while rising goes back down.

   THE INPUTS: P.bodyImpulse (body.js: blows and shoves at a joint, by height), P.manImpulse (at his centre of mass),
   P.manForce (sustained), the blast's wind (blast-throw.js applyBlastBody, wrapped: a man it knocks down falls drawn
   along the wind, into whoever is downwind; it already puts him down at .35 m/s of imparted speed, which is this
   model's square margin: 0.35 / 3.2 = 11 cm), and the crowd kernel's contacts (z-store.js's zTouched hook: each
   row's push, k·overlap up to a third of its weight leaning in, EST).

   THE CONTRACT:
   P.manBalance(u) -> {mode: 'steady'|'sway'|'stagger'|'falling'|'down'|'rising', xcom: {x,y}, margin (m), stance, why}
                      | null (the model off, or he has never been disturbed nor given a stance: read as steady)
   P.manImpulse(u, J, at, why)   J {x,y} N·s at his centre of mass at absolute time `at` (a time more than a step
                      ahead is held until then); why 'blow'|'shove'|'pull'|'tackle'|'blast'|'comrade'|'crowd'|...
   P.manForce(u, F, why)   F {x,y} N held on him this step (summed; judged once, at the step's end)
   P.manStance(u, 'square'|'fighting'|'braced') -> the stance he is in now
   State: u.mbal (men's; the infected's u.bal is zbody.js's and is not touched). S.menBalanceModel.stats counts.
   Off (S.menBalanceModel.on false): every entry returns at once and every wrapper passes through. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MB=Object.assign(S.menBalanceModel||(S.menBalanceModel={on:true}),{owner:'B',file:'men-balance.js',
 g:9.81,
 comH:.56,                                   // centre of mass over stature, standing (Winter 2009)
 crouchL:.72,                                // crouching: its height over standing (EST)
 margin:{square:{fwd:.10,back:.05,side:.12},fighting:{fwd:.16,back:.14,side:.14},braced:{fwd:.18,back:.16,side:.13}},
 crouchBase:1.15,                            // a crouch spreads the feet (EST)
 walkTol:[.03,.08],backTol:.5,               // walking: what the next foot takes up, by stride phase; backing: half
 stepReach:.7,stepFor:.3,                    // one corrective step (m, by stature) and its time (zbody.js)
 fallFor:.85,lie:.6,                         // s to the ground for a man of 1.75 m; s down before he starts up (EST)
 hold:{square:.35,fighting:.55,braced:.7,walk:.3,back:.2},   // share of μ·M·g his feet and lean hold against (EST)
 backFall:1.5,driven:2.5,                    // a sustained push beyond these many holds puts him down (EST)
 crowd:{k:4000,lean:.33},                    // a row's push: N/m of overlap, up to this share of its weight (EST)
 comrade:{share:.5,fall:.35,vfall:1.6,across:.35},   // momentum passed on: a stagger, a fall (EST)
 underfoot:.35,                              // m: a body lying where the step lands trips him
 swayFor:.6,riseMax:8,
 /* (From life 7.336) a man on the ground, by his stature: felled, his feet stay about where he stood and he lies the way he
    went, his knees folded (measured on the drawn body after a blow put him out: 0.15 m behind his feet to 1.1 m
    beyond them); lying by choice, along his facing about his middle (melee-contact.ts's lying boxes: 1.2 m behind
    to 0.87 before); and half his breadth, more for a felled man, whose knees fall apart (0.48 m to a side as drawn) */
 ground:{feet:.1,head:.62,back:.69,front:.5,half:.17,felled:.27},
 stats:{impulses:0,forces:0,sways:0,staggers:0,driven:0,falls:0,rises:0,comrades:0,trips:0,walls:0,blasts:0,crowdFalls:0}
});
const ON=()=>!!MB.on;
const H     ={stand:1,crouch:.55,prone:.12};
function able(u     ){
 return !!u&&u.alive&&!u.dead&&!u.zombie&&!u.vehicle&&!u.isRow&&!(u.mounted!=null&&u.mounted!==false)&&!u.drillTarget;
}
function stateOf(u     ){
 return u.mbal||(u.mbal={mode:'steady',stance:'square',t0:0,until:0,why:null,J:null,F:null,later:null,ex:0,ey:0,
  dir:null,sway:null,was:null,margin:null,byFight:false,fightT:0,solid:false,jAt:-1});   // solid: his body carries this fall (flesh-men.ts); jAt: when ex, ey were last written   // byFight: body.ts put him in a fighting stance and gives it up; fightT: when his hands were last on a plan
}
function act(sim     ,u     ){(sim._mbActive||(sim._mbActive=new Set())).add(u);if(sim.bodyActive)sim.bodyActive(u);}

/* ---- the man now ---------------------------------------------------------------------------------------------- */
function frameOf(sim     ,u     ){
 const b=sim.bodyOf?sim.bodyOf(u):S.bodyOf(u),k=b.stature/1.75;
 const ph=u._ph!=null?u._ph:H[u.posture]!=null?H[u.posture]:1;
 const crouch=ph<.78,prone=ph<.34;
 const l=MB.comH*b.stature*(crouch?MB.crouchL:1);
 const c=u._lcap,M=c&&c.mass>0?c.mass:sim.locoMass?sim.locoMass(u):b.mass;
 const I=sim.injuryOf?sim.injuryOf(u):null,L=I&&I.limbs;
 const wl=u.vitals?clamp(1-(u.vitals.legs||0)*.65,0,1):1;
 const cl=(L?clamp(1-L.lLeg,0,1):1)*wl,cr=(L?clamp(1-L.rLeg,0,1):1)*wl;
 const legs=(cl>.1?1:0)+(cr>.1?1:0),fat=clamp(u.fatigue||0,0,1);
 return{b,k,ph,crouch,prone,l,w0:Math.sqrt(MB.g/l),M,legs,
  reach:MB.stepReach*k*Math.max(cl,cr)*(1-.3*fat)*(crouch?.8:1),mu:c&&c.mu?c.mu:.8};
}
/* The margin in the direction pushed (his frame: forward along u.angle), and whether he is backing up. */
function marginToward(u     ,b     ,f     ,sx     ,sy     ){
 const D=DM(),a=u.angle||0,fx=D.cos(a),fy=D.sin(a);
 const df=sx*fx+sy*fy,ds=Math.abs(-sx*fy+sy*fx),sh=Math.sqrt(sx*sx+sy*sy);
 const walking=u._vx!=null&&(u._vx*u._vx+u._vy*u._vy)>.09;
 if(walking){
  const st=u._stride||0,kph=.5+.5*D.cos(12.566370614359172*st);
  let tol=(MB.walkTol[0]+(MB.walkTol[1]-MB.walkTol[0])*kph)*f.k;
  if(u._gait===2)tol*=MB.backTol;
  return tol;
 }
 const m=MB.margin[b.stance]||MB.margin.square,base=f.k*(f.crouch?MB.crouchBase:1);
 /* the edge of the base along the push: an ellipse through fwd/back and side, a fair stand-in for the polygon */
 const along=df>=0?m.fwd:m.back,cf=sh>1e-9?df/sh:0,cs=sh>1e-9?ds/sh:0;
 const r=1/Math.sqrt((cf*cf)/(along*along)+(cs*cs)/(m.side*m.side));
 return r*base;
}
function holdOf(u     ,b     ,f     ){
 const walking=u._vx!=null&&(u._vx*u._vx+u._vy*u._vy)>.09;
 const h=walking?(u._gait===2?MB.hold.back:MB.hold.walk):MB.hold[b.stance]||MB.hold.square;
 return h*f.mu*f.M*MB.g*(f.crouch?1.1:1);
}
function legHeld(sim     ,u     ){
 if(!sim.gripsOn)return false;
 const G=sim.gripsOn(u);
 for(let i=0;i<G.length;i++){const g=G[i];if(g&&g.held===u.id&&(g.part==='lAn'||g.part==='rAn'||g.part==='lKn'||g.part==='rKn'||g.part==='leg'))return true;}
 return false;
}
let NEAR       =[];
function standingNear(sim     ,u     ,x     ,y     ,r     ){
 const out       =[];
 if(!sim.menNear)return out;
 NEAR=sim.menNear(x,y,r,NEAR);
 for(let i=0;i<NEAR.length;i++){const v=sim.units[NEAR[i]];
  if(!v||v===u||!v.alive||v.dead||v.zombie||v.vehicle)continue;
  const dx=v.x-x,dy=v.y-y;if(dx*dx+dy*dy>r*r)continue;out.push(v);}
 return out;
}
/* A body lying where the step lands: a man down or dead (the infected's fallen are the kernel's: a man steps over them). */
function underfoot(sim     ,u     ,x     ,y     ){
 if(!sim.menNear)return false;
 NEAR=sim.menNear(x,y,MB.underfoot,NEAR);
 for(let i=0;i<NEAR.length;i++){const v=sim.units[NEAR[i]];
  if(!v||v===u||v.vehicle||v.zombie)continue;
  const down=v.dead||!v.alive||v.incapacitated||(v._ph!=null?v._ph<.34:v.posture==='prone');
  if(!down)continue;
  const dx=v.x-x,dy=v.y-y;if(dx*dx+dy*dy<=MB.underfoot*MB.underfoot)return true;}
 return false;
}

/* ---- the entries ---------------------------------------------------------------------------------------------- */
P.manBalance=function(u     ){
 if(!ON()||!u||!u.mbal)return null;
 const b=u.mbal;
 return{mode:b.mode,xcom:{x:u.x+(b.ex||0),y:u.y+(b.ey||0)},margin:b.margin,stance:b.stance,why:b.why};
};
P.manStance=function(u     ,stance     ){
 if(!ON()||!able(u))return null;
 const b=stateOf(u);if(MB.margin[stance])b.stance=stance;
 return b.stance;
};
/* (From life 7.336) a man the blow itself put out, still on his feet: he goes down the way it sent him. The record keeps the
   way (dir), for the drawing of his fall and for the men who must go round him. */
function felled(sim     ,u     ,J     ,t     ,why     ){
 const FI=S.fighter;
 if(!(FI&&FI.on&&FI.impact&&FI.impact.on)||why!=='blow')return;
 if(!u||u.alive||u.zombie||u.vehicle||u.isRow||u.drillTarget||(u.mounted!=null&&u.mounted!==false))return;
 const b=stateOf(u);if(b.mode==='falling'||b.mode==='down')return;
 const jx=+J.x||0,jy=+J.y||0,m=Math.sqrt(jx*jx+jy*jy);if(!(m>1e-6))return;
 b.mode='down';b.why='out';b.t0=t;b.landed=t;b.dir={x:jx/m,y:jy/m};b.J=null;b.F=null;b.later=null;
 MB.stats.falls++;
}
/* Where a man on the ground lies: a line on the ground (x0,y0 to x1,y1) and his half-breadth r, or null for a man on
   his feet. Read by the men who walk (locomotion.ts: they go round him). */
P.groundBody=function(v     ,out      ){
 if(!v||v.vehicle||v.isRow||v.zombie||v.editorRemoved||(v.mounted!=null&&v.mounted!==false))return null;
 /* (From life 7.336) carried, he is off the ground (on a man's shoulders, between two men or on an arm; medical.ts sets
    `carried`); only a dragged man lies on it. Counted as lying there, he was gone round by the man carrying his legs,
    who fell six metres behind the man at his shoulders, the casualty stretched between them. */
 if(v.lifted||v.carried&&v.carried!=='drag')return null;
 const b=v.mbal,low=!!(b&&(b.mode==='down'||b.mode==='falling'));
 if(!(low||v.posture==='prone'||!v.alive))return null;
 const G=MB.ground,o=out||{},st=(this.bodyOf?this.bodyOf(v).stature:0)||1.75;
 /* (Flesh and bone) his body says where he lies (flesh-men.ts): from his feet to his head, wherever the fall left him */
 if(v._solid===2&&this.fleshLine&&this.fleshLine(v,o)){o.r=G.felled*st;return o;}
 if(low&&b.dir){o.x0=v.x-b.dir.x*G.feet*st;o.y0=v.y-b.dir.y*G.feet*st;o.x1=v.x+b.dir.x*G.head*st;o.y1=v.y+b.dir.y*G.head*st;}
 else{const D=DM(),c=D.cos(v.angle||0),s=D.sin(v.angle||0);o.x0=v.x-c*G.back*st;o.y0=v.y-s*G.back*st;o.x1=v.x+c*G.front*st;o.y1=v.y+s*G.front*st;}
 o.r=(low&&b.dir?G.felled:G.half)*st;return o;
};
P.manImpulse=function(u     ,J     ,at     ,why     ){
 if(!ON()||!J)return;
 if(!able(u)){felled(this,u,J,at!=null?at:this.time,why||'blow');return;}
 const jx=+J.x||0,jy=+J.y||0;if(jx===0&&jy===0)return;
 const b=stateOf(u);
 MB.stats.impulses++;
 if(at!=null&&at>this.time+.05){(b.later||(b.later=[])).push({t:at,x:jx,y:jy,why:why||'blow'});act(this,u);return;}
 const p=b.J||(b.J={x:0,y:0,big:0,why:null});
 p.x+=jx;p.y+=jy;const m=jx*jx+jy*jy;if(m>=p.big){p.big=m;p.why=why||'blow';}
 act(this,u);
};
P.manForce=function(u     ,F     ,why     ){
 if(!ON()||!able(u)||!F)return;
 const fx=+F.x||0,fy=+F.y||0;if(fx===0&&fy===0)return;
 const b=stateOf(u),p=b.F||(b.F={x:0,y:0,big:0,why:null,n:0});
 p.x+=fx;p.y+=fy;p.n++;const m=fx*fx+fy*fy;if(m>=p.big){p.big=m;p.why=why||'push';}
 MB.stats.forces++;
 act(this,u);
};

/* ---- what the pushes do ---------------------------------------------------------------------------------------- */
function fall(sim     ,u     ,b     ,f     ,dir     ,why     ,t     ,placed      ){
 if(b.mode!=='rising')b.was=u._pw&&H[u._pw]!=null&&u._pw!=='prone'?u._pw:u.posture&&u.posture!=='prone'&&H[u.posture]!=null?u.posture:'stand';
 b.mode='falling';b.why=why||'pushed';b.t0=t;b.dir={x:dir.x,y:dir.y};
 b.fallFor=MB.fallFor*Math.sqrt(f.l/(MB.comH*1.75));
 /* (Flesh and bone) his body takes the fall from here (flesh-men.ts): it says when he has landed and which way he lies,
    and his height is his body's, step by step. Lying was written here at once, a whole fall before he lay. */
 b.solid=!placed&&!!(sim.fleshFall&&sim.fleshFall(u,dir,why,f));
 b.until=b.solid?Infinity:t+b.fallFor;b.driven=false;
 if(b.solid){u.path=[];u.posture='prone';u.intent='Down: knocked off his feet';}
 else if(!placed){
  /* down until he has landed and taken a moment (knocked down, his posture is what is written, at once: the fall
     itself is drawn from u.cqc over fallFor), as blast-throw.js puts a man down */
  u.downUntil=Math.max(u.downUntil||0,t+b.fallFor+MB.lie);
  u.path=[];u.posture='prone';
  u.intent='Down: knocked off his feet';
 }
 MB.stats.falls++;
 /* the men in front of the fall, within his height and his shoulders' width of its line, take a share of his
    momentum as he arrives */
 const reach=.9*f.b.stature;
 for(const v of standingNear(sim,u,u.x,u.y,reach)){
  if(v._ph!=null&&v._ph<.34)continue;
  const dx=v.x-u.x,dy=v.y-u.y,along=dx*dir.x+dy*dir.y,across=Math.abs(-dx*dir.y+dy*dir.x);
  if(along<.15||along>reach||across>MB.comrade.across)continue;
  const J=f.M*MB.comrade.vfall*MB.comrade.fall;
  sim.manImpulse(v,{x:dir.x*J,y:dir.y*J},t+b.fallFor*Math.sqrt(along/reach),'comrade');
  MB.stats.comrades++;
 }
 act(sim,u);
}
function stagger(b     ,f     ,dx     ,dy     ,need     ,steps     ,t     ,why     ){
 b.mode='stagger';b.why=why||'pushed';b.t0=t;b.steps=steps;b.dir={x:dx,y:dy};b.driven=false;
 b.dist=Math.min(need+.05,f.reach*steps);b.moved=0;b.until=t+steps*MB.stepFor;
 b.reachLeft=f.reach*steps-need;b.needLeft=0;b.vSt=b.dist/(steps*MB.stepFor);
 MB.stats.staggers++;
}
function resolve(sim     ,u     ,b     ,t     ){
 const J=b.J,F=b.F;b.J=null;b.F=null;
 /* (Flesh and bone) what pushes him pushes his body, on his feet or off them (flesh-men.ts); a body already off its
    feet is not knocked over a second time by the balance: the push moves it */
 if(sim.fleshPushed&&(J||F))sim.fleshPushed(u,J,F);
 if(b.mode==='falling'||b.mode==='down'||u.thrown||u._solid===2)return;
 /* (From life 7.336) knocked senseless on his feet he has no legs under him: he goes down the way the blow sent him. He was
    passed over here, so the blow that put him out moved him nowhere; he then knelt and lay down forward, toward
    the man who had hit him and across that man's feet. */
 if(u.incapacitated){
  const q=J||F,m=q?Math.sqrt(q.x*q.x+q.y*q.y):0,f0=frameOf(sim,u),FI=S.fighter;
  if(m>1e-6&&!f0.prone&&FI&&FI.on&&FI.impact&&FI.impact.on)fall(sim,u,b,f0,{x:q.x/m,y:q.y/m},'out',t);
  return;
 }
 const f=frameOf(sim,u);
 if(f.prone&&b.mode!=='rising')return;                     // lying flat: nothing to knock over
 let lean=0;
 if(F){
  const Fm=Math.sqrt(F.x*F.x+F.y*F.y),hold=holdOf(u,b,f);
  b.push={x:F.x,y:F.y,hold,at:t};
  if(Fm>hold){
   const ux=F.x/Fm,uy=F.y/Fm,D=DM(),a=u.angle||0;
   const back=-(ux*D.cos(a)+uy*D.sin(a))>.7;
   const sx=u.x+ux*.35*f.k,sy=u.y+uy*.35*f.k;
   /* a wall, or a standing body where the step must land (grapple.js's P.stepBodyBlocked; request B-c1, landed at 6.4) */
   const blockedStep=(sim.blocked?sim.blocked(sx,sy,.23):false)||(sim.stepBodyBlocked?sim.stepBodyBlocked(u,sx,sy):false);
   if(f.legs===0||blockedStep||legHeld(sim,u)||Fm>MB.driven*hold||back&&Fm>MB.backFall*hold){
    if(F.why==='crowd')MB.stats.crowdFalls++;
    fall(sim,u,b,f,{x:ux,y:uy},F.why,t);return;
   }
   /* driven: he steps with it (whoever pushes moves him); a stumble, not a loss of his hands */
   if(b.mode!=='stagger'){b.mode='stagger';b.why=F.why;b.t0=t;b.steps=1;b.dir={x:ux,y:uy};b.dist=0;b.moved=0;
    b.until=t+MB.stepFor;b.reachLeft=f.reach;b.needLeft=0;b.vSt=0;b.driven=true;MB.stats.driven++;}
   else if(b.driven)b.until=t+MB.stepFor;
   lean=1;
  }else lean=Fm/hold;
 }
 if(!J)return;
 const sx=J.x/(f.M*f.w0),sy=J.y/(f.M*f.w0),shift=Math.sqrt(sx*sx+sy*sy);
 if(shift<1e-6)return;
 b.ex=sx;b.ey=sy;b.jAt=t;
 const mg=marginToward(u,b,f,sx,sy)*(1-.6*lean);
 b.margin=mg;
 const excess=shift-mg;
 if(excess<=0){
  b.sway={x:sx,y:sy,at:t};MB.stats.sways++;
  if(b.mode==='steady'||b.mode==='sway'){b.mode='sway';b.why=J.why;b.until=t+MB.swayFor;}
  return;
 }
 const dir={x:sx/shift,y:sy/shift};
 if(b.mode==='rising'){fall(sim,u,b,f,dir,J.why,t);return;}
 const inStag=b.mode==='stagger'&&!b.driven;
 const need=excess+(inStag?b.needLeft||0:0),left=inStag?Math.max(0,b.reachLeft||0):f.legs?f.reach*2:0;
 /* (Off his feet 7.78) swept: his feet are not under him, so no step can save him (contact.ts P.sweepLegs) */
 if(!f.legs||need>left||legHeld(sim,u)||J.why==='sweep'){fall(sim,u,b,f,dir,J.why,t);return;}
 const first=Math.min(need,f.reach);
 if(underfoot(sim,u,u.x+dir.x*first,u.y+dir.y*first)){MB.stats.trips++;fall(sim,u,b,f,dir,'trip',t);return;}
 stagger(b,f,dir.x,dir.y,need,need>f.reach?2:1,t,J.why);
}
function advance(sim     ,u     ,b     ,t     ){
 switch(b.mode){
  case'sway':if(t>=b.until){b.mode='steady';b.why=null;}break;
  case'stagger':{
   if(!b.driven)u.path=[];
   const k=clamp((t-b.t0)/(b.steps*MB.stepFor),0,1),want=b.dist*k,mv=want-b.moved;
   if(mv>1e-6){
    const nx=u.x+b.dir.x*mv,ny=u.y+b.dir.y*mv;
    const who=standingNear(sim,u,nx,ny,.45);
    let ahead=null;for(const v of who){const d=(v.x-u.x)*b.dir.x+(v.y-u.y)*b.dir.y;if(d>0&&(!ahead||d<ahead.d))ahead={v,d};}
    if(ahead){
     /* into a comrade: he takes what is left of the momentum and catches him */
     const J=frameOf(sim,u).M*b.vSt*MB.comrade.share*(1-k);
     sim.manImpulse(ahead.v,{x:b.dir.x*J,y:b.dir.y*J},t,'comrade');
     b.dist=b.moved;MB.stats.comrades++;
    }else if(sim.blocked&&sim.blocked(nx,ny,.23)){b.dist=b.moved;MB.stats.walls++;   // the wall holds him up
     /* (Contact 7.74) and he meets it at the stagger's speed: the wall takes him, and he it (contact.ts) */
     const CM=S.contactModel;if(CM&&CM.on&&!u._bump)u._bump={vx:b.dir.x*b.vSt,vy:b.dir.y*b.vSt,x:u.x,y:u.y,r:.23};}
    else{u.x=nx;u.y=ny;b.moved=want;if(sim.menMoved)sim.menMoved(u);}
   }
   if(t>=b.until){b.mode='steady';b.why=null;b.driven=false;}
   break;}
  case'falling':if(t>=b.until){b.mode='down';b.landed=t;}break;
  case'down':
   if(u.incapacitated||!(t>=(u.downUntil||0)))break;
   if(b.solid&&sim.fleshCanRise&&!sim.fleshCanRise(u))break;   // (Flesh and bone) weight on him, or no limb to do it with
   /* he wants his feet again: a wish, which locomotion's posture body carries out at the power of his legs */
   if(b.was&&(sim.postureWant?sim.postureWant(u):u.posture)==='prone')u.posture=b.was;     // asked of where he is going (6.1's rule)
   b.mode='rising';b.t0=t;MB.stats.rises++;
   break;
  case'rising':{
   if(u._solid===2)break;                                  // (Flesh and bone) still getting up: his body says when he is
   const want=H[u._pw]!=null?H[u._pw]:1,ph=u._ph!=null?u._ph:want;
   if(ph>=want-1e-6||u._pw==='prone'||t-b.t0>MB.riseMax){b.mode='steady';b.why=null;b.was=null;b.solid=false;}
   break;}
 }
}
P.manStepBalance=function(){
 const A=this._mbActive;if(!A||!A.size)return;
 const t=this.time;
 for(const u of A){
  const b=u.mbal;
  if(!b||!able(u)){if(b){b.J=null;b.F=null;b.later=null;if(b.mode!=='steady'&&!u.alive)b.mode='down';}A.delete(u);continue;}
  if(b.later){
   let w=0;const L=b.later;
   for(let i=0;i<L.length;i++){const e=L[i];
    if(e.t<=t+1e-9){const p=b.J||(b.J={x:0,y:0,big:0,why:null});p.x+=e.x;p.y+=e.y;const m=e.x*e.x+e.y*e.y;if(m>=p.big){p.big=m;p.why=e.why;}}
    else L[w++]=e;}
   L.length=w;if(!w)b.later=null;
  }
  if(b.J||b.F)resolve(this,u,b,t);
  advance(this,u,b,t);
  if(b.mode==='steady'&&!b.J&&!b.F&&!b.later)A.delete(u);
 }
};

/* ---- the world's pushes ----------------------------------------------------------------------------------------- */
/* The blast's wind (blast-throw.js): a man it knocks off his feet falls along the wind, into whoever is downwind. It has
   already put him down (posture and downUntil, its own numbers), so the fall is placed, not made again. */
const baseBlastBody=P.applyBlastBody;
if(baseBlastBody)P.applyBlastBody=function(u     ,p     ,e     ,wasDead     ){
 const was=u&&u.posture,r=baseBlastBody.apply(this,arguments);
 const T=S.blastThrowModel;
 if(ON()&&T&&e&&!wasDead&&able(u)&&!u.thrown&&!u.incapacitated&&was!=='prone'&&e.velocity>=T.stagger){
  const dx=u.x-p.x,dy=u.y-p.y,d=Math.sqrt(dx*dx+dy*dy)||1,b=stateOf(u);
  if(b.mode!=='falling'&&b.mode!=='down'){
   fall(this,u,b,frameOf(this,u),{x:dx/d,y:dy/d},'blast',this.time,true);
   b.was=H[was]!=null?was:'stand';MB.stats.blasts++;
  }
 }
 return r;
};
/* The crowd kernel's contacts (z-store.js): each row touching him pushes, its overlap on a soft body up to a third of
   its weight leaning in (EST); the pushes add, and his feet are asked to hold the sum. */
const baseTouched=P.zTouched;
P.zTouched=function(r     ,u     ,q     ){
 if(baseTouched)baseTouched.call(this,r,u,q);
 if(!ON()||!able(u))return;
 const c=this.Z&&this.Z.c;if(!c||!c.cov)return;
 const o=c.cov[q];if(!(o>0))return;
 const m=c.mass&&c.mass[r]>0?c.mass[r]:70,Fm=Math.min(MB.crowd.k*o,MB.crowd.lean*m*MB.g);
 this.manForce(u,{x:-c.cnx[q]*Fm,y:-c.cny[q]*Fm},'crowd');
};
/* A man staggering or falling does not shoot: his hands are catching him (a man being driven by a press still can). */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 const b=u&&u.mbal;
 if(b&&ON()&&(b.mode==='falling'||b.mode==='stagger'&&!b.driven))return;
 return baseShoot.call(this,u,target);
};
/* The step's end: balance first, then the body's export (body.js), so a fall is drawn from the step it starts. */
if(S.onStepEnd)S.onStepEnd('menBalance',function(           dt     ){
 if(!(dt>0))return;
 if(this._mbActive&&this._mbActive.size)this.manStepBalance();
 /* a duel's fighters are exported every step (body.js, Motion 6.4.9), so it is asked for there even before anyone acts */
 if((this._bodyActive&&this._bodyActive.size||this.scenario==='duel')&&this.bodyExport)this.bodyExport();
});
})(typeof globalThis!=='undefined'?globalThis:this);
