/* GENERATED from src/fighter.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fighter.ts: how a fighting man stands, and where his feet are.

   WHAT THE BATTLE HAS (body.ts): a fighting man's hands, planned and timed by his strength and by what he holds, and
   under them a body made for the picture (poseInto). His feet there were two places under his body: they went where
   he went and turned as he turned, so a foot on the ground slid over it (measured in the yard, fists, a trained man
   against a trained man: 10 to 13 cm a second, 30 against a brawler), and in a step back the two feet changed places
   from one picture to the next (an ankle 49 cm away a sixtieth of a second later). Walking, his legs ran at twice his
   steps (the battle's stride is a step; it was drawn as a pair). And no man who struck ever stood as a fighter: the
   balance model has a fighting stance (men-balance.ts), and nothing put a man in it.

   WHAT THIS IS
   1 HOW HE STANDS. A fighting stance is one foot forward, the hips turned to carry the other side back, the head
     forward. The length of it and its turn come from a recorded fighter (fighter-data.ts: seven takes of a man about
     to strike); its width and how far he sinks are the battle's own (men-balance.ts's base, body.ts's drop, which the
     contact already reads), and the turn follows from the two: the recorded man keeps the line of his hips 18 degrees
     short of square to the line through his feet, and so does this one, which on the battle's wider feet is a turn
     of about 38 degrees where the recorded man, his feet nearly in line, turns 60. The leading foot is the man's, by
     what he holds; it does not change with the hand that strikes.
   2 HIS FEET. A foot is a place on the ground. It stays there while his body moves over it and turns above it, and it
     leaves only in a step: lifted, carried and set down. Three things make it step.
       His footwork (melee-men.ts's step back or aside): the foot on the side he goes toward first, the other after it,
         when the first is two thirds of the way through its flight (the recorded side steps: 0.23 to 0.33 s after).
       His stride, for a man walking in or running (locomotion.ts's own steps and their rate, step-voice.ts's shares of
         a stride on the ground): each foot leaves and lands on the battle's own footfalls.
       His place moving off it, for a man in a fighting stance who shifts, turns or is pushed: when a foot's place under
         him is further from it than a hand's breadth and getting further, it goes, the foot on the side he is going
         toward first, so his feet never cross.
     A flight takes the time the recorded man's took, 0.297 + 0.388 L - 0.160 v seconds (L metres, v his body's speed:
     65 flights of his footwork, off by 0.06 s in the mean), goes along its way as his went (slow off the ground, fast
     in the middle, slow down), and rises as his rose (4 to 6 cm). It lands where his foot's place will be when it
     lands, and ahead of that by his speed over the root of g over his height (the balance model's own rate): where
     his weight is going.

   3 HIS BODY UNDER A STRAIGHT BLOW. The battle's hand is where the battle has it (a punch, a thrust, a stab: body.ts's
     line, its time and its speed from his strength). Under it the body was turned by the hand's bearing off his front,
     which in a straight blow hardly changes: measured, hips 6 degrees and shoulders 11 where a recorded fighter's cross
     turns them 55 and 90, the hips first. Now the body is the recorded man's (fighter-data.ts: his pelvis, the turn of his
     hips and of his shoulders, his lean, his head, his rear heel, thirty times a second from half a second before the
     hand is fastest to nine tenths after), laid so that his hand's fastest moment is the battle's contact, at the
     recorded pace. The leading hand's blow is his jab, the rear hand's his cross, low ones the body blows. How much of
     it: by his skill (body.ts's own share, .55 for a man who never fought to all of it), by how far his stance turns
     him (the turn of it brings the striking shoulder square at contact, as the recorded man's does from his), and by
     the room there is: his body goes in only as far as leaves his arm as far out at contact as the recorded arm was
     (.73 of its length in the cross). Nothing of it shows before he chose the blow; a blow stopped (it landed, it was
     turned aside) or given up is brought back from where it was.

   WHAT IT WRITES: nothing in the battle. The feet's places are the drawing's memory of him (a WeakMap here, as the
   breath is body.ts's), moved on once a step by body.ts's export and read at any drawn moment.
   S.fighter (the numbers, the switches, the counts); S.fighterStance, S.fighterStep, S.fighterFeetAt, S.fighterBlowStep,
   S.fighterBlowAt (body.ts). */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim;
const DATA=root.CinderFighterData||null;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const K=S.fighter=Object.assign(S.fighter||{},{
 on:true,
 stance:{on:true,
  into:.4,out:.6             // s: down into his stance, and up out of it (EST: no recording of either)
 },
 feet:{on:true,
  ankle:.07,                // m: his ankle over the ground, standing (body.ts's)
  tol:.08,                  // m, by stature: a foot's place may be this far off it before it steps (a hand's breadth)
  look:.12,                 // s: he steps for where he will be
  hard:.46,                 // m: no foot is left further from its place than this, whatever else
  reach:.5,                 // m: nor set down further ahead of it
  follow:.65,               // the second foot leaves when the first is this far through its flight (recorded)
  T:[.18,.6],               // s: no flight shorter or longer (the recorded: 0.20 to 0.53)
  w0:3.2,                   // 1/s: men-balance.ts's sqrt(g/l) for a standing man
  forget:.5,far:2,          // s, m: not posed for this long, or put down this far away: his feet are under him anew
  up:.7,                    // of his height: lower than this he is not on his feet
  heel:.08,                 // m: his heel comes off the ground this far before a stretched leg pulls his hips down
  duty:{walk:.62,run:.38},  // of a stride a foot is on the ground (step-voice.ts)
  runHz:2.6,                // steps a second: faster is a run (current.ts)
  toe:.19,clear:.1,near:2,  // m: (From life 7.336) a foot from the ankle as the figure draws it (melee-figure.ts: .72 of the
                            // foot); the room one keeps from another, two feet's half breadths and a little (EST); and
                            // how near a man's feet must be to be kept off (aim)
  clearMan:.18              // m: from the other man's foot, two knees' half breadths and a little: a leading knee stands
                            // forward over its foot as far as the toe, so his leg is kept clear of there, not only his foot
 },
 hands:{on:true},            // a hand goes between its rest and a plan as a reach (body.ts's reach)
 blow:{on:true,
  back:.35,                 // s: a blow stopped or given up, his body brought back over this (EST)
  least:.15,                // of the recorded body, the least a blow has room for
  low:.25,                  // m under his shoulder: a blow that lands lower is the recorded body blow
  twoTurn:.5                // of the turn, with two hands on what he thrusts: they tie his shoulders to it (EST: no recording)
 },
 guard:{on:true},            // his free hands held as the recorded man's, each from his head (fighterGuard)
 struck:{on:true},
 impact:{on:true},        // a landed blow's momentum goes into the part it met (melee-contact.ts), not into his middle           // the battle strikes him where his body is, not over his feet (body.ts bodyShift)
 stats:{flights:0,step:0,stride:0,place:0,reach:0,blows:0,cut:0}
});
const MEM=new WeakMap();
S.fighterMemory=(u     )=>MEM.get(u)||null;       // read by the tests and the gallery's tools
const mj=(x     )=>{x=clamp(x,0,1);return x*x*x*(10+x*(-15+6*x));};

/* ---- the recorded flight: how far along its way a foot is, and how high, at each share of its time ------------------ */
const WAY=DATA?DATA.feet.way.slice():[0,.03,.09,.19,.34,.51,.66,.8,.9,.97,1];
/* the recorded ankle is already off the floor when its flight is counted from and not yet down when it is counted to
   (a heel that has come up, a toe that lands first); this one's flight starts and ends on the ground, so the two ends
   are taken off along a straight line */
const UP=(()=>{const u=DATA?DATA.feet.up:[0,.3,.5,.65,.75,.8,.8,.75,.6,.35,0],n=u.length-1,m=Math.max(...u.map((x     ,i     )=>x-(u[0]+(u[n]-u[0])*i/n)));
 return u.map((x     ,i     )=>Math.max(0,x-(u[0]+(u[n]-u[0])*i/n))/m);})();
/* between the tenths, a curve through the four nearest (Catmull-Rom): the foot's speed has no corners */
function prof(A     ,s     ){
 const n=A.length-1,x=clamp(s,0,1)*n,i=Math.min(n-1,Math.floor(x)),u=x-i;
 const p0=A[Math.max(0,i-1)],p1=A[i],p2=A[i+1],p3=A[Math.min(n,i+2)];
 return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u);
}
const airTime=(L     ,v     )=>{const F=DATA?DATA.feet:{a:.297,b:.388,c:-.16};return clamp(F.a+F.b*L+F.c*v,K.feet.T[0],K.feet.T[1]);};
const liftOf=(L     )=>{const l=DATA?DATA.feet.lift:[.039,.023];return l[0]+l[1]*L;};

/* ---- how he stands -------------------------------------------------------------------------------------------------
   o {fight, sk, longTwo, H, hw}: whether the battle has him in a fighting stance, his skill 0..1, a long thing in two
   hands, his height, half the width of his hips. Fills st, in his own frame as body.ts has it (x the way he faces, y to
   his LEFT): which foot leads (1 the left, -1 the right, 0 square), each foot's place, the turn of his hips and his
   shoulders (rad, positive to his left), his head forward (m). */
/* How far into his fighting stance he is, 0 to 1, at a moment. Taking a stance and leaving it are movements (his hips
   drop and turn, his head comes forward): he was drawn in it, or out of it, in the picture his balance changed. Kept
   by the export (adv); read at any drawn moment. */
const SH=new WeakMap();
function shareAt(m     ,t     ){const s=(t-m.t0)/m.T;return s>=1?m.to:s<=0?m.from:m.from+(m.to-m.from)*mj(s);}
S.fighterShare=function(u     ,t     ,fight     ,adv     ){
 const to=fight?1:0;
 if(!K.on||!K.stance.on)return to;
 let m=SH.get(u);
 if(!m){if(adv)SH.set(u,m={to,from:to,t0:-1e9,T:1,seen:t});return to;}
 if(adv){
  if(t-m.seen>K.feet.forget){m.to=m.from=to;m.t0=-1e9;}        // not drawn for a while: he is as he stands
  else if(m.to!==to){const now=shareAt(m,m.seen);m.from=now;m.to=to;m.t0=m.seen;m.T=Math.max(.05,(to?K.stance.into:K.stance.out)*Math.abs(to-now));}
  m.seen=t;
 }
 return shareAt(m,t);
};
S.fighterStance=function(o     ,st     ){
 const k=o.H/1.75,MS=S.bodyMotion&&S.bodyMotion.stance||{len:[.2,.34],two:1.15,wid:[1.1,1.25]};
 st.k=k;st.lead=0;st.yP=0;st.yC=0;st.hx=0;
 /* share: how far into his stance he is (fighterShare below): the turn of it and his head go with that; his feet step
    to where they belong at once (a man going out of his stance steps square while his body comes up) */
 const sh=o.share!=null?o.share:o.fight?1:0;
 if(!o.fight){const w=o.hw*1.15;st.lx=0;st.ly=w;st.rx=0;st.ry=-w;}
 if(!(o.fight||sh>0)||!DATA||!K.stance.on)return st;
 const R=DATA.stance,D=DM();
 /* the recorded man's is a trained man's; a man with less stands shorter (body.ts's range, EST), and longer and wider
    with a long thing in two hands */
 const len=(MS.len[0]+(MS.len[1]-MS.len[0])*o.sk)/MS.len[1]*(o.longTwo?MS.two:1);
 const fx=R.lead[0]*.001*k*len,bx=R.rear[0]*.001*k*len,w=o.hw*(MS.wid[0]+(MS.wid[1]-MS.wid[0])*o.sk);
 const lead=o.longTwo?-1:1;
 if(o.fight){
  st.lead=lead;
  if(lead>0){st.lx=fx;st.ly=w;st.rx=bx;st.ry=-w;}else{st.lx=bx;st.ly=w;st.rx=fx;st.ry=-w;}
 }
 /* the turn: the recorded hips are this far short of square to the line through his feet */
 const short=1.5707963267948966-D.atan2(R.rear[1]-R.lead[1],R.lead[0]-R.rear[0])-R.hips*.001;
 const turn=clamp(1.5707963267948966-D.atan2(2*w,fx-bx)-short,0,R.hips*.001);
 st.yP=-lead*turn*sh;st.yC=-lead*turn*sh*R.shoulders/R.hips;
 st.hx=R.head[0]*.001*k*len*sh;
 return st;
};

/* ---- his feet ------------------------------------------------------------------------------------------------------ */
/* where his body will be at a later moment, and whether he will have stopped by then: the battle's own step if he is on
   one (melee-men.ts: from where, how far, from when, how long), else his speed kept, and not past where he is going */
const W3=[0,0,0];
function bodyAt(u     ,m     ,t     ,tau     ){
 const s=u._mmStep;
 if(s&&t<s.t0+s.T){const f=mj((tau-s.t0)/s.T);W3[0]=s.x0+s.dx*f;W3[1]=s.y0+s.dy*f;W3[2]=tau>=s.t0+s.T?1:0;return W3;}
 let dx=m.vx*(tau-t),dy=m.vy*(tau-t),stop=0;
 const p=u.path&&u.path.length?u.path[u.path.length-1]:null;
 if(p&&p.x!=null){const gx=p.x-u.x,gy=p.y-u.y;if(dx*dx+dy*dy>gx*gx+gy*gy){dx=gx;dy=gy;stop=1;}}
 W3[0]=u.x+dx;W3[1]=u.y+dy;W3[2]=stop;return W3;
}
/* a foot's flight aimed: where its place will be when it lands, and ahead of that by where his weight is going */
/* the least distance between two pieces of line on the ground, and the way from the second to the first */
const N2     ={x:0,y:0,d:0};
function seg2(p0x     ,p0y     ,p1x     ,p1y     ,q0x     ,q0y     ,q1x     ,q1y     ,o     ){
 const d1x=p1x-p0x,d1y=p1y-p0y,d2x=q1x-q0x,d2y=q1y-q0y,rx=p0x-q0x,ry=p0y-q0y,a=d1x*d1x+d1y*d1y,e=d2x*d2x+d2y*d2y,f=d2x*rx+d2y*ry;
 let p=0,q=0;
 if(a<=1e-9&&e<=1e-9){}
 else if(a<=1e-9)q=clamp(f/e,0,1);
 else{
  const cc=d1x*rx+d1y*ry;
  if(e<=1e-9)p=clamp(-cc/a,0,1);
  else{const bb=d1x*d2x+d1y*d2y,den=a*e-bb*bb;p=den>1e-12?clamp((bb*f-cc*e)/den,0,1):0;q=(bb*p+f)/e;if(q<0){q=0;p=clamp(-cc/a,0,1);}else if(q>1){q=1;p=clamp((bb-cc)/a,0,1);}}
 }
 o.x=rx+d1x*p-d2x*q;o.y=ry+d1y*p-d2y*q;o.d=Math.sqrt(o.x*o.x+o.y*o.y);return o;
}
/* the feet of the man nearest him (fighterStep finds him), and which way he faces */
let NF     =null,NFa=0;
function aim(u     ,m     ,i     ,t     ,st     ,c     ,s     ){
 const F=m.f[i],Fe=K.feet,hx=i?st.rx:st.lx,hy=i?st.ry:st.ly;
 const b=bodyAt(u,m,t,F.t0+F.T);
 let x=b[0]+hx*c+hy*s,y=b[1]+hx*s-hy*c;
 const sp=Math.sqrt(m.vx*m.vx+m.vy*m.vy);
 if(!b[2]&&sp>.2){
  const hz=u._strideHz||0,d=Math.min(Fe.reach*st.k,m.walk&&hz>0?sp*(hz>Fe.runHz?Fe.duty.run:Fe.duty.walk)/hz:sp/Fe.w0);
  x+=m.vx/sp*d;y+=m.vy/sp*d;
 }
 /* (From life 7.336) not down on a foot: the other man's, or his own other one. A foot is a line from the ankle the way its
    man faces, as long as the figure draws it (Fe.toe); where this one would lie nearer his own other foot than Fe.clear,
    or the other man's than Fe.clearMan (his knee stands over it), its place moves off by what it lacks, along the way
    between them (right through: out to its own side). Two men squaring up set their leading feet down through each
    other, 4 cm or more in a picture in seventy, their leading knees met between them, and a man stepping round crossed
    his own feet. */
 const L=Fe.toe*st.k;
 for(let pass=0;pass<2;pass++){
  let moved=false;
  for(let j=0;j<3;j++){
   const G=j<2?(NF?NF.f[j]:null):m.f[1-i];
   if(!G)continue;
   const ga=j<2?NFa:(u.angle||0),cg=DM().cos(ga),sg=DM().sin(ga);
   seg2(x,y,x+c*L,y+s*L,G.x1,G.y1,G.x1+cg*L,G.y1+sg*L,N2);
   const lack=(j<2?Fe.clearMan*st.k:Fe.clear)-N2.d;
   if(!(lack>0))continue;
   let nx=N2.x,ny=N2.y;
   if(N2.d>1e-6){nx/=N2.d;ny/=N2.d;}else{nx=i?-s:s;ny=i?c:-c;}
   x+=nx*lack;y+=ny*lack;moved=true;
  }
  if(!moved)break;
 }
 F.x1=x;F.y1=y;
 F.h=liftOf(Math.sqrt((x-F.x0)*(x-F.x0)+(y-F.y0)*(y-F.y0)))*st.k;
}
function launch(u     ,m     ,i     ,t     ,st     ,c     ,s     ,T     ,why     ){
 const F=m.f[i],Fe=K.feet;
 F.x0=F.x1;F.y0=F.y1;F.t0=t;
 if(T>0)F.T=T;
 else{
  /* the recorded time for its length and his speed; the length depends on the time, so twice round */
  const sp=Math.sqrt(m.vx*m.vx+m.vy*m.vy);
  F.T=.33;
  for(let n=0;n<2;n++){aim(u,m,i,t,st,c,s);F.T=airTime(Math.sqrt((F.x1-F.x0)*(F.x1-F.x0)+(F.y1-F.y0)*(F.y1-F.y0)),sp);}
 }
 F.T=clamp(F.T,Fe.T[0],Fe.T[1]);
 aim(u,m,i,t,st,c,s);
 F.why=why;m.last=i;
 K.stats.flights++;K.stats[why]++;
}
/* One battle step for his feet (body.ts's export, each step he is posed): st is how he stands now (S.fighterStance). */
S.fighterStep=function(sim     ,u     ,t     ,st     ){
 const Fe=K.feet;
 if(!K.on||!Fe.on)return;
 const mb=u.mbal,mode=mb&&mb.mode,ph=u._ph!=null?u._ph:1;
 /* off his feet: they are found under him again when he stands */
 if(mode==='falling'||mode==='down'||mode==='rising'||ph<Fe.up){if(MEM.has(u))MEM.delete(u);return;}
 const D=DM(),a=u.angle||0,c=D.cos(a),s=D.sin(a),k=st.k;
 let m=MEM.get(u);
 if(!m||t-m.t>Fe.forget||t<m.t||Math.hypot(u.x-m.px,u.y-m.py)>Fe.far){
  m={t,px:u.x,py:u.y,vx:0,vy:0,ph:u._stride||0,next:0,last:1,walk:false,step:null,second:-1,f:[null,null]};
  for(let i=0;i<2;i++){const hx=i?st.rx:st.lx,hy=i?st.ry:st.ly,x=u.x+hx*c+hy*s,y=u.y+hx*s-hy*c;m.f[i]={x0:x,y0:y,x1:x,y1:y,t0:t-1,T:0,h:0,why:''};}
  MEM.set(u,m);return;
 }
 const dt=t-m.t;if(!(dt>0))return;
 /* his body's speed is the battle's own where the battle has one: his walk's (locomotion.ts) and a stagger's (men-balance.ts:
    its way and its speed). Not measured from where he is: a push that moves him a hand's breadth in one step (the crowd's,
    operations.ts) is not a speed, and a foot aimed by it lands a stride away. */
 let vx=0,vy=0;
 if((u._strideHz||0)>0&&u._vx!=null){vx=u._vx;vy=u._vy||0;}
 else if(mode==='stagger'&&mb.dir&&mb.vSt>0&&t<mb.until){vx=mb.dir.x*mb.vSt;vy=mb.dir.y*mb.vSt;}
 m.vx=vx;m.vy=vy;m.px=u.x;m.py=u.y;m.t=t;
 const sp=Math.sqrt(m.vx*m.vx+m.vy*m.vy),f=m.f;
 const fly=[t<f[0].t0+f[0].T,t<f[1].t0+f[1].T];
 const through=(i     )=>f[i].T>0?clamp((t-f[i].t0)/f[i].T,0,1):1;
 /* one foot at a time, the second not before the first is well on its way */
 const free=(i     )=>!fly[i]&&(!fly[1-i]||through(1-i)>=Fe.follow);
 /* (From life 7.336) the man nearest him with feet of the same kind, whose feet his own keep off (aim) */
 NF=null;
 {const A=sim._bodyActive;if(A&&A.size>1){let bd=Fe.near*Fe.near;for(const v of A){if(v===u)continue;const mv=MEM.get(v);if(!mv)continue;const dx=v.x-u.x,dy=v.y-u.y,d=dx*dx+dy*dy;if(d<bd){bd=d;NF=mv;NFa=v.angle||0;}}}}
 for(let i=0;i<2;i++)if(fly[i])aim(u,m,i,t,st,c,s);
 const hz=u._strideHz||0,stp=u._mmStep&&t<u._mmStep.t0+u._mmStep.T?u._mmStep:null;
 /* each foot's place under him now, and how far the foot is off it */
 const HX=[u.x+st.lx*c+st.ly*s,u.x+st.rx*c+st.ry*s],HY=[u.y+st.lx*s-st.ly*c,u.y+st.rx*s-st.ry*c];
 const off=(i     )=>Math.hypot(HX[i]-f[i].x1,HY[i]-f[i].y1);
 const striding=!stp&&hz>0&&sp>.2&&(!st.lead||hz>Fe.runHz);
 if(stp){
  /* his footwork: the foot on the side he goes toward first, the other after it */
  if(m.step!==stp){
   m.step=stp;m.walk=false;
   const first=(HX[0]-u.x)*stp.dx+(HY[0]-u.y)*stp.dy>=(HX[1]-u.x)*stp.dx+(HY[1]-u.y)*stp.dy?0:1;
   if(!fly[first]&&!fly[1-first]){launch(u,m,first,t,st,c,s,0,'step');m.second=1-first;}
   else m.second=fly[first]?1-first:first;
  }
 }else if(striding){
  /* his stride: a foot is in the air for the share of a stride it is not on the ground, and lands on the footfall */
  if(!m.walk){m.walk=true;m.second=-1;m.next=off(0)>=off(1)?0:1;if(sp>.2&&Math.abs(off(0)-off(1))<.02)m.next=(HX[0]-u.x)*m.vx+(HY[0]-u.y)*m.vy<=(HX[1]-u.x)*m.vx+(HY[1]-u.y)*m.vy?0:1;}
  else if((u._stride||0)<m.ph)m.next=1-m.next;
  const phs=u._stride||0,run=hz>Fe.runHz,swing=(1-(run?Fe.duty.run:Fe.duty.walk))*2/hz;
  for(let i=0;i<2;i++){
   if(fly[i])continue;
   const rem=((i===m.next?1:2)-phs)/hz;
   if(rem<=swing&&(run||free(i))){launch(u,m,i,t,st,c,s,Math.max(rem,Fe.T[0]),'stride');fly[i]=true;}
  }
 }else m.walk=false;
 m.ph=u._stride||0;
 /* the second foot of a pair */
 if(m.second>=0&&!fly[m.second]&&free(m.second)){
  if(off(m.second)>.03||stp){launch(u,m,m.second,t,st,c,s,0,stp?'step':'place');fly[m.second]=true;}
  m.second=-1;
 }
 if(!stp&&!striding&&m.second<0){
  /* his place moving off a foot: where it will be in a moment, further than a hand's breadth and getting further */
  const b=bodyAt(u,m,t,t+Fe.look),bx=b[0],by=b[1];
  let pick=-1,far=0;
  for(let i=0;i<2;i++){
   if(fly[i])continue;
   const hx=i?st.rx:st.lx,hy=i?st.ry:st.ly,e=Math.hypot(bx+hx*c+hy*s-f[i].x1,by+hx*s-hy*c-f[i].y1);
   if(e<=Fe.tol*k||e<off(i)-1e-6)continue;
   /* both off: the one on the side he is going toward; at a stand (a turn), the further, else the one that did not go last */
   let better=pick<0||e>far+.01;
   if(pick>=0&&Math.abs(e-far)<=.01)better=sp>.05?(HX[i]-u.x)*m.vx+(HY[i]-u.y)*m.vy>(HX[pick]-u.x)*m.vx+(HY[pick]-u.y)*m.vy:i!==m.last;
   if(better){pick=i;far=e;}
  }
  if(pick>=0&&free(pick)){
   launch(u,m,pick,t,st,c,s,0,'place');fly[pick]=true;
   /* a man going somewhere brings the other after it; a man who only turned moves the one foot */
   if(sp>.15&&!fly[1-pick])m.second=1-pick;
  }
 }
 /* whatever else: no foot is left behind */
 for(let i=0;i<2;i++)if(!fly[i]&&off(i)>Fe.hard*k&&(!fly[1-i]||through(1-i)>=.5)){launch(u,m,i,t,st,c,s,0,'reach');fly[i]=true;}
};
/* His ankles at a moment, in his own frame as he is drawn then (at x, y, facing f): lAn and rAn filled, and true; false
   if his feet are not kept (the switch off, or he has not been posed on his feet yet). */
S.fighterFeetAt=function(u     ,t     ,x     ,y     ,fc     ,lAn     ,rAn     ){
 if(!K.on||!K.feet.on)return false;
 const m=MEM.get(u);if(!m)return false;
 const D=DM(),c=D.cos(fc),s=D.sin(fc);
 for(let i=0;i<2;i++){
  const F=m.f[i],q=i?rAn:lAn,p=F.T>0?clamp((t-F.t0)/F.T,0,1):1,w=p>=1?1:prof(WAY,p);
  const dx=F.x0+(F.x1-F.x0)*w-x,dy=F.y0+(F.y1-F.y0)*w-y;
  q[0]=dx*c+dy*s;q[1]=dx*s-dy*c;q[2]=K.feet.ankle+(p>=1?0:F.h*Math.max(0,prof(UP,p)));
 }
 return true;
};

/* ---- his body under a straight blow -------------------------------------------------------------------------------- */
const BL=new WeakMap(),NC=DATA?DATA.channels.length:13;
S.fighterBlows=(u     )=>BL.get(u)||null;          // read by the tests and the gallery's tools
const CH     ={};if(DATA)DATA.channels.forEach((c     ,i     )=>{CH[c]=i;});
/* a recorded course at a moment (s from the hand's fastest), every channel into out: between its rows a curve through
   the four nearest, as the foot's flight */
function course(B     ,tau     ,out     ){
 const n=B.P.length/NC-1,x=clamp((tau-B.t0)*DATA.hz,0,n),i=Math.min(n-1,Math.floor(x)),u=x-i;
 const a=Math.max(0,i-1)*NC,b=i*NC,c=(i+1)*NC,d=Math.min(n,i+2)*NC,P=B.P;
 for(let k=0;k<NC;k++){const p0=P[a+k],p1=P[b+k],p2=P[c+k],p3=P[d+k];out[k]=.0005*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u);}
 return out;
}
const C0=new Float64Array(16),C1=new Float64Array(16);
/* Each step, from body.ts's export: what his hands are on (plan), the part of it they are in (ph), when it was made, and
   for a straight blow where its hand is at contact in his frame (info {hx, hy, hz, L: his arm to the middle of his hand,
   sw: half his shoulders' width, hs: his shoulders over his hips, shz, two, sk}). A new one gets its recorded body; one stopped or given up is marked. */
S.fighterBlowStep=function(u     ,t     ,plan     ,ph     ,made     ,info     ,st     ){
 if(!K.on||!K.blow.on||!DATA)return;
 let L=BL.get(u);
 if(plan&&info&&st.lead&&(!L||!L.length||L[L.length-1].plan!==plan)&&t<plan.tContact+.05){
  const R=DATA.stance,D=DM(),MO=S.bodyMotion,sk=MO&&MO.skill?MO.skill[0]+(MO.skill[1]-MO.skill[0])*info.sk:1;
  const hand=(plan.side==='L')===(st.lead>0)?'lead':'rear',low=info.hz<info.shz-K.blow.low*st.k;
  const name=(hand==='lead'?'jab':'cross')+(low?'Low':''),B=DATA.blows[name];
  if(B){
   /* the turn: by how far his stance turns him against the recorded man's */
   const psi=Math.abs(st.yC),r=Math.abs(st.yP)/(R.hips*.001)*(info.two?K.blow.twoTurn:1);
   /* the room: how far the whole of it would carry his striking shoulder toward the blow by contact, against how far
      it may come and leave his arm as far out as the recorded arm was */
   const c=course(B,0,C0),turned=psi+c[CH.yc]*r*sk;        // his shoulders' turn to the side of his rear foot, at contact
   const fr=hand==='rear'?-1:1,xs0=fr*info.sw*D.sin(psi),xs1=fr*info.sw*D.sin(turned);
   const full=c[CH.px]*st.k*sk+info.hs*D.sin(c[CH.lf]*sk)+(xs1-xs0);
   /* his arm as far out as the recorded arm: the hand is across from the shoulder and above or below it as well */
   const lat=info.hy-fr*st.lead*info.sw*D.cos(turned),up=info.hz-info.shz,A=B.arm*info.L;
   const may=info.hx-Math.sqrt(Math.max(0,A*A-lat*lat-up*up))-xs0;
   const room=full>1e-3?clamp(may/full,K.blow.least,1):1;
   if(!L)BL.set(u,L=[]);
   L.push({plan,name,tC:plan.tContact,made:made!=null?Math.min(made,t):t,g:sk*room,r,cut:null,room,sk,free:hand==='lead'?'rear':'lead'});
   K.stats.blows++;
  }
 }
 if(!L)return;
 for(const e of L){
  if(e.cut!=null)continue;
  /* given up before it landed, or stopped where it met something (body.ts holds the hand there) */
  if(e.plan!==plan?t<e.tC:ph==='hold'&&t>=e.tC-.06){e.cut=t;K.stats.cut++;}
 }
 while(L.length&&t>(L[0].cut!=null?L[0].cut+K.blow.back:L[0].tC+DATA.blows[L[0].name].t0+DATA.blows[L[0].name].P.length/NC/DATA.hz)+.1)L.shift();
};
/* What his blows add to his body at a moment, into out {yP, yC (rad, positive to his left), lf, ls (his lean toward the
   blow, to his left), px, py, pz (his pelvis: forward, to his left, up), hx, hy, hz (his head), bx, by, bz (his rear
   ankle)}; true if anything. */
/* His guard: where a wrist is held from his head (his frame: forward, to his left, up), the recorded man's at his size.
   lead: the hand of his leading side (out before him); the other is beside his jaw. */
S.fighterGuard=function(st     ,lead     ,out     ){
 const g=lead?DATA.stance.guard.lead:DATA.stance.guard.rear,k=st.k*.001;
 out[0]=g[0]*k;out[1]=-st.lead*g[1]*k;out[2]=g[2]*k;return out;
};
/* out, besides his body: fl*, fr* the hand that does not strike (his leading hand, his rear hand), from his head: what
   the recorded man's did (in a cross the leading hand comes back to his cheek as that shoulder goes back) */
S.fighterBlowAt=function(u     ,t     ,st     ,out     ){
 out.yP=out.yC=out.lf=out.ls=out.px=out.py=out.pz=out.hx=out.hy=out.hz=out.bx=out.by=out.bz=0;
 out.flx=out.fly=out.flz=out.frx=out.fry=out.frz=0;
 if(!K.on||!K.blow.on||!DATA)return false;
 const L=BL.get(u);if(!L||!L.length)return false;
 let any=false;
 for(const e of L){
  const B=DATA.blows[e.name],tau0=e.made-e.tC;
  let tau=t-e.tC,w=e.g;
  if(tau<=tau0)continue;
  if(e.cut!=null&&t>e.cut){tau=e.cut-e.tC;w*=1-mj((t-e.cut)/K.blow.back);if(w<=0)continue;}
  const c=course(B,tau,C1);
  /* nothing of it before he chose it: what the recorded man had already done by then is taken off, less and less to
     the contact, where the body is where the recorded body was */
  if(tau0>B.t0&&tau<0){const c0=course(B,tau0,C0),s=1-mj((tau-tau0)/(0-tau0));for(let k=0;k<NC;k++)c[k]-=c0[k]*s;}
  const m=-st.lead,k=st.k*w,wr=w*e.r;       // the recorded man leads with his left; y to his right there, to his left here
  out.yP+=m*c[CH.yh]*wr;out.yC+=m*c[CH.yc]*wr;out.lf+=c[CH.lf]*w;out.ls+=m*c[CH.ls]*w;
  out.px+=c[CH.px]*k;out.py+=m*c[CH.py]*k;out.pz+=c[CH.pz]*k;
  out.hx+=c[CH.hx]*k;out.hy+=m*c[CH.hy]*k;out.hz+=c[CH.hz]*k;
  out.bx+=c[CH.bx]*k;out.by+=m*c[CH.by]*k;out.bz+=c[CH.bz]*k;
  if(CH.gx!=null){const gx=c[CH.gx]*k,gy=m*c[CH.gy]*k,gz=c[CH.gz]*k;
   if(e.free==='lead'){out.flx+=gx;out.fly+=gy;out.flz+=gz;}else{out.frx+=gx;out.fry+=gy;out.frz+=gz;}}
  any=true;
 }
 return any;
};
})(typeof globalThis!=='undefined'?globalThis:this);
