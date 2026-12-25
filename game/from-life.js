/* GENERATED from src/from-life.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* from-life.ts (From life 7.336): a man's change of posture, drawn as a man makes it.

   WHAT WAS WRONG. Going down onto a knee, down flat, and up again, a man was drawn as a mix of two fixed poses: every
   joint on the straight line from where it is in the one to where it is in the other, as far along as the battle has
   his body down (gl-world.ts poseLiving, mixPose). No man moves like that. His left foot slid 30 cm forward along the
   ground while his right slid 46 cm back, his trunk stayed as upright as the two poses average, and his hips went down
   at one speed from the first moment to the last.

   WHAT IT IS NOW. The change follows a recording of a man making it (from-life-data.ts: four movements, a man going
   from standing down onto one knee, up from it, from the knee down onto his front, and up to the knee again). The
   battle still says how far he has got (his body height, locomotion.ts) and the two ends are still the game's own
   poses. The way between them is the man's: he leans forward as his hips go back, one foot stays where it stood while
   the other is lifted and put down behind him, the knee comes down after that foot has landed, and his hips sink
   slowly, then quickly, then slowly.

   HOW THE RECORDING IS FITTED. The actor is not the game's man: he kneels lower, his step back is shorter and he holds
   no weapon. So each joint's recorded path is moved to begin at the game's first pose and end at its second (motion
   warping: Witkin and Popovic, SIGGRAPH 1995):

        p(u) = r(u) + (1 - s) (A - r(0)) + s (B - r(1))

   u is how far through the movement he is (0 to 1), r the recorded joint, A and B that joint in the game's two poses,
   and s how far the joint has got ALONG ITS OWN PATH at u: the length it has travelled so far over the length of all
   its travel. That choice is what keeps the movement a man's. What differs between the actor and the game's man is fed
   in only while the joint is itself moving, so a foot the actor keeps on the ground stays on the ground, and a longer
   step is a longer step, not a slide after it. (Fed in by the clock, a planted foot creeps for the whole movement.) A
   foot counts as moving only in its flight, faster than a fifth of its greatest speed, so the roll of a foot onto its
   toes does not carry it along the ground.

   Then the body is put back together as a body: the chest at the trunk's own length from the hips, the head at the
   neck's from the chest, each knee bent to its foot with the thigh and shin their own lengths (the lengths the game's
   two poses give them, which are not quite the same), bowed the way the recording bows it. His arms and his weapon are
   where the game's two poses hold them ON HIS TRUNK, so the weapon rides the trunk as it leans and turns.

   WHERE THE KNEEL IS. The game's kneeling pose has the left foot 30 cm ahead of where the standing feet are and the
   right foot 46 cm behind: reached from standing, both feet would have to move at once. A man steps one foot back and
   kneels behind the other (the actor's way, and it is the way that leads on to lying down: he then goes forward onto
   his hands and ends lying about where he stood). So a man kneeling still is drawn with his left foot where his
   standing left foot was (place, below), which is the same pose 30 cm further back, his head over where the battle
   has his eye. Striding, he is where he was drawn before.

   HIS WEAPON. The actor holds none, so his arms are not the recording's: his hands are where the game's two poses hold
   them on his trunk. The weapon itself does not ride his trunk: carried so, it pitched with him as he went forward
   onto his hand and its muzzle went 20 cm into the ground. It is in his right hand, and points where the two poses
   point it, turned from the one to the other in his own level frame (gun, below); kept out of the ground; his left
   hand where it holds it; and each arm its own length to its hand.

   WHAT IT IS NOT. Not his hands making a recorded movement of their own; not a change of posture on the move (a man
   still walking as he goes down is the gait's, as before: the recorded movement is drawn as far as he is standing
   still).

   THE PACE is the battle's (locomotion.ts post.ease, u._pq). A man with nothing pressing him takes the recorded man's
   own time, and the recording is played as it was made. A man who must be down now has about a quarter of that, and a
   man does not then do the same things four times as fast one after another (played so, the recorded step back was a
   foot at 9 m/s and 259 m/s2): he does them at once. The recorded man steps back and then sinks; hurried, a man's foot
   is going back as he sinks. So each foot, and his trunk, keeps a clock of its own, which runs at its full rate while
   that part is moving (faster than K.flight of its greatest speed) and at K.keep of it while the part waits; hurried
   (q, 0 to 1), the part is where the recording has it when its own clock reads the moment. The waits are cut, and each
   movement is the recorded one played over nearly the whole of the time: the way, and its timing (slow away, fastest
   in the middle, slow home, slower round a turn), are the recorded man's. What is not his is that the parts overlap.
   A recorded quick drop would take the place of this.

   Pure: no battle, no page. tests/test-from-life-7333.cjs and tools/moves/ run it under node. */
(function(root     ){
const DATA     =root.CinderFromLifeData||(typeof require==='function'?require('./from-life-data.js'):null);
const JN=17,N3=51,BJ=15,B3=45;
const P_=0,C_=1,H_=2,LS=3,LE=4,LH=5,RS=6,RE=7,RH=8,LI=9,LK=10,LF=11,RI=12,RK=13,RF=14,BU=15,MU=16;
/* the joints the recording moves, and the ones the game's hold carries on the trunk */
const BODY=[P_,C_,H_,LS,RS,LI,LK,LF,RI,RK,RF],HELD=[LE,LH,RE,RH,BU,MU],LEGS=[[LI,LK,LF],[RI,RK,RF]];
const K     ={on:true,
 foot:[0,-.13],     // m: the standing man's left foot, forward of him and to his right (ragdoll.ts, the standing pose)
 knee:[.3,-.16],    // m: the kneeling man's left foot, the one in front, the same way (ragdoll.ts, the kneeling pose)
 held:.08,          // m: a joint that travels less than this in a whole recording is one the actor holds still
 flight:.2,         // a foot is in flight while it moves faster than this share of its greatest speed
 rest:.02,          // how near an end of the movement counts as being there
 bow:.06,           // m: a knee this far out to its own side of the leg's line is bent the way the recorded man's is
 ends:.15,          // the share of a movement, at each end, over which a knee goes to where its own pose has it
 soft:.015,         // m: within this of its full length a leg takes up what is asked of it more and more slowly (bend)
 onGun:.16,         // m: a hand this near the weapon's line in a pose is holding it
 clear:.05,         // m: the least his weapon's muzzle and butt are kept over the ground under him
 /* HIS HANDS (hands, below) */
 hands:{on:true,
  a:90,             // m/s2: a hand asked to go harder than this in one step has been given another place to be (twice the battle's brisk reach, body.ts reach.amax)
  least:.005,       // m: ...or, in a step in which what he does with them changed, further than this
  v:4.5,amax:45,    // m/s, m/s2: the battle's brisk reach (body.ts reach), where the caller gives no time
  easy:[.9,.5,.2],  // s, m, power: the recorded man's own reaches, 0.9 s for half a metre and little more or less for any other (tools/moves: 11 cm in 0.61 s, 44 in 0.88, 112 in 0.91, 139 in 0.98)
  span:[.1,1.5],    // s: the least and the most a reach takes
  grip:.3,          // of its length from the butt: the point his weapon is carried by
  near:.2,          // m: a hand comes no nearer its own shoulder than this: an arm folded as far as an elbow folds
  gap:.25,          // s: not drawn for longer than this, he starts again as he is
  stats:{reaches:0,switched:0}},
 fine:8,            // a part's own clock: its path measured in this many pieces between two kept poses (THE PACE)
 keep:.1,           // the rate a part's own clock runs at while the part waits, of its rate while the part moves
 /* which recording, between which stances (0 standing, 1 on a knee, 2 flat): [going down, coming up] */
 moves:[['standKneel','kneelStand'],['kneelProne','proneKneel']],
 stats:{fits:0,drawn:0,most:0}};

/* ---- a recording, made ready ------------------------------------------------------------------------------------
   R: the poses in metres. S: for every pose and joint, how far along its own path the joint is (0 to 1). */
const CLIPS     ={};
function clipOf(name        ){
 let c=CLIPS[name];if(c!==undefined)return c;
 const d=DATA&&DATA.clips&&DATA.clips[name];
 if(!d)return CLIPS[name]=null;
 /* the data is one run of whole millimetres: pose after pose, fifteen joints each */
 const n=Math.floor(d.P.length/B3),R=new Float32Array(n*B3),S=new Float32Array(n*BJ),len=new Float32Array(BJ);
 for(let i=0;i<n*B3;i++)R[i]=d.P[i]/1000;
 const step=new Float32Array(n);
 for(let j=0;j<BJ;j++){
  let all=0,top=0;
  for(let k=1;k<n;k++){const a=(k-1)*B3+j*3,b=k*B3+j*3;step[k]=Math.hypot(R[b]-R[a],R[b+1]-R[a+1],R[b+2]-R[a+2]);all+=step[k];if(step[k]>top)top=step[k];}
  len[j]=all;
  /* a foot's travel is its flight; any other joint's is all of it */
  const foot=j===LF||j===RF,least=foot?top*K.flight:0;
  let L=0;S[j]=0;
  for(let k=1;k<n;k++){if(step[k]>least)L+=step[k];S[k*BJ+j]=L;}
  for(let k=0;k<n;k++)S[k*BJ+j]=all>K.held&&L>0?S[k*BJ+j]/L:-1;
 }
 /* a joint the actor holds still takes what little it is owed as his hips go */
 for(let j=0;j<BJ;j++)if(S[j]<0||S[(n-1)*BJ+j]<0)for(let k=0;k<n;k++)S[k*BJ+j]=S[k*BJ+P_];
 /* the feet he stands on from first to last (they travel less than a held joint may) */
 const stands=[len[LF]<=K.held,len[RF]<=K.held];
 /* Each part's own clock (THE PACE): how much of its own time has gone by each moment of the recording, where its time
    runs at full rate while it moves faster than K.flight of its greatest speed, at K.keep of that at rest, and in
    proportion between. Measured along its path as it is drawn (the curve through the kept poses, K.fine pieces between
    two of them). Read backwards (clock): a moment of its own time, to where in the recording that is. A joint the
    actor holds still keeps his hips' clock. */
 const NF=(n-1)*K.fine+1,ACT=new Float32Array(BJ*NF),POS=new Float32Array(NF*B3),one=new Float32Array(B3),raw     ={n,R},stp=new Float32Array(NF);
 for(let i=0;i<NF;i++){sample(raw,i/(NF-1),one,null);POS.set(one,i*B3);}
 for(let j=0;j<BJ;j++){
  let top=0;
  for(let i=1;i<NF;i++){const a=(i-1)*B3+j*3,b=i*B3+j*3;stp[i]=Math.hypot(POS[b]-POS[a],POS[b+1]-POS[a+1],POS[b+2]-POS[a+2]);if(stp[i]>top)top=stp[i];}
  const least=top*K.flight,o=j*NF;
  for(let i=1;i<NF;i++)ACT[o+i]=ACT[o+i-1]+K.keep+(1-K.keep)*(least>0?Math.min(1,stp[i]/least):0);
  const all=ACT[o+NF-1];for(let i=0;i<NF;i++)ACT[o+i]/=all;
 }
 for(let j=0;j<BJ;j++)if(len[j]<=K.held)for(let i=0;i<NF;i++)ACT[j*NF+i]=ACT[P_*NF+i];
 return CLIPS[name]={name,n,R,S,len,stands,ACT,NF,seconds:d.seconds,what:d.what};
}
/* The recorded pose u of the way through (into r, metres on the standard man), and each joint's own progress (into s).
   Between the kept poses the path is a curve through them (Catmull-Rom), so nothing turns a corner at a kept pose. */
const RP=new Float32Array(B3),SP=new Float32Array(BJ);
function sample(c     ,u        ,r     ,s     ){
 const n=c.n,f=Math.max(0,Math.min(1,u))*(n-1),i1=Math.min(n-2,Math.floor(f)),t=f-i1,t2=t*t,t3=t2*t;
 const i0=Math.max(0,i1-1),i2=i1+1,i3=Math.min(n-1,i1+2),R=c.R;
 const w0=(-t+2*t2-t3)*.5,w1=(2-5*t2+3*t3)*.5,w2=(t+4*t2-3*t3)*.5,w3=(-t2+t3)*.5;
 for(let i=0;i<B3;i++)r[i]=R[i0*B3+i]*w0+R[i1*B3+i]*w1+R[i2*B3+i]*w2+R[i3*B3+i]*w3;
 if(s){const S=c.S;for(let j=0;j<BJ;j++)s[j]=S[i1*BJ+j]+(S[i2*BJ+j]-S[i1*BJ+j])*t;}
}

/* Where in recording c joint j is when its own clock reads g (THE PACE). Found by search: a clock only goes forward. */
function clock(c     ,j        ,g        ){
 if(!(g>0))return 0;
 if(g>=1)return 1;
 const N=c.NF,A=c.ACT,o=j*N;
 let lo=0,hi=N-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(A[o+mid]<=g)lo=mid;else hi=mid;}
 const d=A[o+hi]-A[o+lo];
 return(lo+(d>0?(g-A[o+lo])/d:0))/(N-1);
}
/* One joint of the recorded pose u of the way through (into r), and its own progress there (into s): sample, for a
   joint on a clock of its own. */
function sample1(c     ,u        ,j        ,r     ,s     ){
 const n=c.n,f=Math.max(0,Math.min(1,u))*(n-1),i1=Math.min(n-2,Math.floor(f)),t=f-i1,t2=t*t,t3=t2*t;
 const i0=Math.max(0,i1-1),i2=i1+1,i3=Math.min(n-1,i1+2),R=c.R,o=j*3;
 const w0=(-t+2*t2-t3)*.5,w1=(2-5*t2+3*t3)*.5,w2=(t+4*t2-3*t3)*.5,w3=(-t2+t3)*.5;
 for(let i=0;i<3;i++)r[o+i]=R[i0*B3+o+i]*w0+R[i1*B3+o+i]*w1+R[i2*B3+o+i]*w2+R[i3*B3+o+i]*w3;
 const S=c.S;s[j]=S[i1*BJ+j]+(S[i2*BJ+j]-S[i1*BJ+j])*t;
}

const dist=(p     ,a        ,b        )=>Math.hypot(p[b*3]-p[a*3],p[b*3+1]-p[a*3+1],p[b*3+2]-p[a*3+2]);
/* joint b at length L from joint a, along the way it already lies; the joints in `with_` go with it */
function stick(p     ,a        ,b        ,L        ,with_     ){
 const i=a*3,k=b*3,dx=p[k]-p[i],dy=p[k+1]-p[i+1],dz=p[k+2]-p[i+2],l=Math.hypot(dx,dy,dz);
 if(l<1e-6)return;
 const q=L/l-1,mx=dx*q,my=dy*q,mz=dz*q;
 p[k]+=mx;p[k+1]+=my;p[k+2]+=mz;
 if(with_)for(let n=0;n<with_.length;n++){const w=with_[n]*3;p[w]+=mx;p[w+1]+=my;p[w+2]+=mz;}
}
/* joints a and b at L apart, about the point half way between them, along the line they already lie on */
function span(p     ,a        ,b        ,L        ){
 const i=a*3,k=b*3,dx=p[k]-p[i],dy=p[k+1]-p[i+1],dz=p[k+2]-p[i+2],l=Math.hypot(dx,dy,dz);
 if(l<1e-6)return;
 const q=(L/l-1)*.5;
 p[i]-=dx*q;p[i+1]-=dy*q;p[i+2]-=dz*q;p[k]+=dx*q;p[k+1]+=dy*q;p[k+2]+=dz*q;
}
/* The knee, between a hip and a foot: thigh a, shin b, out to the side a knee bends to. That side is square to the line
   of his hips (l, from the left hip to the right) and to the leg: forward of a standing leg, down from a lying one.
   Well bent, the knee points where the recorded man's does (turned out as he kneels, splayed as he lies down). Nearly
   straight, the fitted knee lies within a centimetre or two of the leg's line and may be on either side of it, and a
   knee put where it lay then bent backwards for a picture and forwards for the next, 9 cm apart: so as the fitted
   knee comes within K.bow of the line (by how far off it is, whichever way: a knee turned well out to the side is
   bent, not straight) the side is more and more the side knees bend to. What of it lies behind the line is not
   counted: no knee bends backwards. At an end of the movement the knee is where its own pose has it, whichever side of
   the line that is (`own`, 1 at the end: the game's lying legs have their knees a centimetre behind it, and a knee
   solved to the bending side to the last picture jumped 1.7 cm as he arrived). A leg cannot be longer than it
   is: where the fitted foot is further from the hip than the leg reaches (the game's kneel is a longer stride than the
   actor's, so his hips can be up before his back foot has come in), the foot comes along the ground towards him until
   it does, as a man's trailing foot is drawn after him. It is lifted only where the hip is higher over it than the leg
   is long. Counted (K.stats.drawn, and the furthest in K.stats.most).
   AND A LEG DOES NOT SNAP STRAIGHT. A knee stands off its leg's line by about the square root of (the thigh x what the
   leg has left to reach): 2 cm off with 1 mm left, 6.6 cm with 1 cm. So a hip rising at a steady pace onto a leg that
   runs out threw the knee 6 cm back in the last sixtieth of a second (247 m/s2), where a man's hip slows as his knee
   comes straight. Within K.soft of its full length, then, the leg is drawn as if asked for a little less than it is:

        drawn at = (most - soft) + soft (1 - e^(-(asked - (most - soft)) / soft))

   never quite all of it, so the knee comes in to the line as his hip goes and not all at the end; and his thigh and
   shin are drawn longer by the difference, so that hip and foot stay where they were put: 3 mm each at most (the
   game's own two poses give the thigh lengths 10 cm apart). A leg asked to its whole length keeps 5.5 mm, which is
   the half centimetre his planted feet keep for the knee anyway (ragdoll.ts plantFeet); asked for more than it has
   (its foot being drawn after him) it goes on to dead straight. */
function bend(p     ,hi        ,kn        ,fo        ,a        ,b        ,lx        ,ly        ,lz        ,own        ){
 const h=hi*3,k=kn*3,f=fo*3,k0=p[k],k1=p[k+1],k2=p[k+2];
 let nx=p[f]-p[h],ny=p[f+1]-p[h+1],nz=p[f+2]-p[h+2];
 let d=Math.hypot(nx,ny,nz);
 if(d<1e-6)return;
 const most=a+b,asked=d;
 if(d>most+1e-4){
  const over=Math.hypot(nx,ny),up=-nz;
  if(up<most&&over>1e-6){const q=Math.sqrt(most*most-up*up)/over;p[f]=p[h]+nx*q;p[f+1]=p[h+1]+ny*q;}
  else{const q=most/d;p[f]=p[h]+nx*q;p[f+1]=p[h+1]+ny*q;p[f+2]=p[h+2]+nz*q;}
  if(d-most>.005){K.stats.drawn++;if(d-most>K.stats.most)K.stats.most=d-most;}
  nx=p[f]-p[h];ny=p[f+1]-p[h+1];nz=p[f+2]-p[h+2];d=Math.hypot(nx,ny,nz);
 }
 nx/=d;ny/=d;nz/=d;
 const soft=K.soft,da=most-soft,de=soft>0&&asked>da?Math.min(d,da+soft*(1-Math.exp(-(asked-da)/soft))):d,longer=d/de;
 const al=(a*a-b*b+de*de)/(2*de),along=al*longer,out=Math.sqrt(Math.max(0,a*a-al*al))*longer;
 /* the side a knee bends to... */
 let kx=ny*lz-nz*ly,ky=nz*lx-nx*lz,kz=nx*ly-ny*lx;
 const kl=Math.hypot(kx,ky,kz);
 /* ...and which way the fitted knee is out from the line of the leg */
 let ex=p[k]-p[h],ey=p[k+1]-p[h+1],ez=p[k+2]-p[h+2];
 const t=ex*nx+ey*ny+ez*nz;ex-=nx*t;ey-=ny*t;ez-=nz*t;
 let el=Math.hypot(ex,ey,ez);
 if(kl>1e-6){
  kx/=kl;ky/=kl;kz/=kl;
  const back=ex*kx+ey*ky+ez*kz;
  if(back<0){ex-=kx*back;ey-=ky*back;ez-=kz*back;el=Math.hypot(ex,ey,ez);}
  const w=Math.min(1,el/K.bow),q=el>1e-6?w/el:0;
  ex=ex*q+kx*(1-w);ey=ey*q+ky*(1-w);ez=ez*q+kz*(1-w);el=Math.hypot(ex,ey,ez)||1;
 }else if(el<1e-5){ex=1-nx*nx;ey=-nx*ny;ez=-nx*nz;el=Math.hypot(ex,ey,ez)||1;}   // a leg along his hip line, dead straight: forward
 p[k]=p[h]+nx*along+ex/el*out;p[k+1]=p[h+1]+ny*along+ey/el*out;p[k+2]=p[h+2]+nz*along+ez/el*out;
 if(own>0){p[k]+=(k0-p[k])*own;p[k+1]+=(k1-p[k+1])*own;p[k+2]+=(k2-p[k+2])*own;}
}
/* His trunk as a frame: the chest, across his shoulders, up his spine, and the third square to both. */
function frame(p     ,o     ){
 let ax=p[RS*3]-p[LS*3],ay=p[RS*3+1]-p[LS*3+1],az=p[RS*3+2]-p[LS*3+2];
 const al=Math.hypot(ax,ay,az)||1;ax/=al;ay/=al;az/=al;
 let ux=p[C_*3]-p[P_*3],uy=p[C_*3+1]-p[P_*3+1],uz=p[C_*3+2]-p[P_*3+2];
 const t=ux*ax+uy*ay+uz*az;ux-=ax*t;uy-=ay*t;uz-=az*t;
 const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
 o[0]=ax;o[1]=ay;o[2]=az;o[3]=uy*az-uz*ay;o[4]=uz*ax-ux*az;o[5]=ux*ay-uy*ax;o[6]=ux;o[7]=uy;o[8]=uz;
}
const FRA=new Float32Array(9),FRB=new Float32Array(9),FRO=new Float32Array(9);
/* An arm: the elbow between a shoulder and a hand, upper arm a and forearm b, on the side of their line it lies on. A
   hand further off than the arm reaches comes in along that line, and one nearer than its two bones fold to goes out
   along it (asked for 2 mm from the shoulder, an elbow was put 8 m off). */
function reach(p     ,sh        ,el        ,ha        ,a        ,b        ){
 const s=sh*3,e=el*3,h=ha*3;
 let nx=p[h]-p[s],ny=p[h+1]-p[s+1],nz=p[h+2]-p[s+2],d=Math.hypot(nx,ny,nz);
 if(d<1e-6)return;
 nx/=d;ny/=d;nz/=d;
 const most=a+b-.004;
 if(d>most){d=most;p[h]=p[s]+nx*d;p[h+1]=p[s+1]+ny*d;p[h+2]=p[s+2]+nz*d;}
 else{const least=Math.abs(a-b)+.004;if(d<least){d=least;p[h]=p[s]+nx*d;p[h+1]=p[s+1]+ny*d;p[h+2]=p[s+2]+nz*d;}}
 const al=(a*a-b*b+d*d)/(2*d),o=Math.sqrt(Math.max(0,a*a-al*al));
 let ex=p[e]-p[s],ey=p[e+1]-p[s+1],ez=p[e+2]-p[s+2];
 const t=ex*nx+ey*ny+ez*nz;ex-=nx*t;ey-=ny*t;ez-=nz*t;
 let l=Math.hypot(ex,ey,ez);
 if(l<1e-5){ex=-nx*nz;ey=-ny*nz;ez=nz*nz-1;l=Math.hypot(ex,ey,ez)||1;}   // dead on the line: down
 p[e]=p[s]+nx*al+ex/l*o;p[e+1]=p[s+1]+ny*al+ey/l*o;p[e+2]=p[s+2]+nz*al+ez/l*o;
}
/* HIS WEAPON, between the game's pose A and its pose B, w of the way (all three in his own level frame). It is in his
   right hand (out's, already placed): the same place on it as the two poses have his hand, its butt and muzzle either
   way from there along the way it points, which is turned from A's to B's. Tipped about his hand as far as keeps its
   muzzle, then its butt, K.clear over the ground. His left hand where it holds it. Left as it was where his right hand
   does not hold it at both ends (slung, or put down). */
function gun(out     ,A     ,B     ,w        ){
 const r=RH*3,bu=BU*3,mu=MU*3,l=LH*3;
 let ax=A[mu]-A[bu],ay=A[mu+1]-A[bu+1],az=A[mu+2]-A[bu+2],bx=B[mu]-B[bu],by=B[mu+1]-B[bu+1],bz=B[mu+2]-B[bu+2];
 const la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);
 if(la<.05||lb<.05)return;
 ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;
 /* where his right hand is on it: how far from the butt along it, and how far off its line */
 const ra0=A[r]-A[bu],ra1=A[r+1]-A[bu+1],ra2=A[r+2]-A[bu+2],ta=ra0*ax+ra1*ay+ra2*az;
 const rb0=B[r]-B[bu],rb1=B[r+1]-B[bu+1],rb2=B[r+2]-B[bu+2],tb=rb0*bx+rb1*by+rb2*bz;
 const oa0=ra0-ax*ta,oa1=ra1-ay*ta,oa2=ra2-az*ta,ob0=rb0-bx*tb,ob1=rb1-by*tb,ob2=rb2-bz*tb;
 if(Math.hypot(oa0,oa1,oa2)>K.onGun||Math.hypot(ob0,ob1,ob2)>K.onGun)return;
 /* the way it points: along the arc from the one to the other */
 const th=Math.acos(Math.max(-1,Math.min(1,ax*bx+ay*by+az*bz)));
 let dx,dy,dz;
 if(th<1e-3){dx=ax+(bx-ax)*w;dy=ay+(by-ay)*w;dz=az+(bz-az)*w;}
 else{const sn=Math.sin(th),sa=Math.sin((1-w)*th)/sn,sb=Math.sin(w*th)/sn;dx=ax*sa+bx*sb;dy=ay*sa+by*sb;dz=az*sa+bz*sb;}
 const dl=Math.hypot(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;
 const t=ta+(tb-ta)*w,len=la+(lb-la)*w,o0=oa0+(ob0-oa0)*w,o1=oa1+(ob1-oa1)*w,o2=oa2+(ob2-oa2)*w;
 /* out of the ground */
 const hz=out[r+2]-o2,fore=len-t,was=dz;
 if(fore>.05&&hz+dz*fore<K.clear)dz=Math.min(.95,(K.clear-hz)/fore);
 if(t>.05&&hz-dz*t<K.clear)dz=Math.max(-.95,Math.min(dz,(hz-K.clear)/t));
 if(dz!==was){const hl=Math.hypot(dx,dy),q=Math.sqrt(Math.max(0,1-dz*dz));if(hl>1e-6){dx*=q/hl;dy*=q/hl;}else{dx=q;dy=0;}}
 out[bu]=out[r]-o0-dx*t;out[bu+1]=out[r+1]-o1-dy*t;out[bu+2]=out[r+2]-o2-dz*t;
 out[mu]=out[bu]+dx*len;out[mu+1]=out[bu+1]+dy*len;out[mu+2]=out[bu+2]+dz*len;
 /* his left hand on it, if it is at both ends */
 const sa0=A[l]-A[bu],sa1=A[l+1]-A[bu+1],sa2=A[l+2]-A[bu+2],ua=sa0*ax+sa1*ay+sa2*az;
 const sb0=B[l]-B[bu],sb1=B[l+1]-B[bu+1],sb2=B[l+2]-B[bu+2],ub=sb0*bx+sb1*by+sb2*bz;
 const pa0=sa0-ax*ua,pa1=sa1-ay*ua,pa2=sa2-az*ua,pb0=sb0-bx*ub,pb1=sb1-by*ub,pb2=sb2-bz*ub;
 if(Math.hypot(pa0,pa1,pa2)<=K.onGun&&Math.hypot(pb0,pb1,pb2)<=K.onGun){
  const u=ua+(ub-ua)*w;
  out[l]=out[bu]+dx*u+pa0+(pb0-pa0)*w;out[l+1]=out[bu+1]+dy*u+pa1+(pb1-pa1)*w;out[l+2]=out[bu+2]+dz*u+pa2+(pb2-pa2)*w;
 }
}

/* ---- the fit ----------------------------------------------------------------------------------------------------
   out: the pose u of the way through recording c, from the game's pose A to its pose B. All three in his own frame
   (forward, to his right, up, from the ground under him); sc his height over the standard man's; q how hurried he is
   (0, or left out: the recording as it was made; 1: his feet and his trunk each on its own clock, THE PACE above). */
function fit(out     ,A     ,B     ,c     ,u        ,sc        ,q         ){
 const r=RP,s=SP,R=c.R,e=(c.n-1)*B3;
 if(q!=null&&q>0){
  /* hurried: his trunk (and his knees, which only say which way they bend) on his hips' clock, each foot on its own */
  const w=Math.min(1,q);
  sample(c,u+(clock(c,P_,u)-u)*w,r,s);
  for(let n=0;n<2;n++)if(!c.stands[n]){const j=LEGS[n][2];sample1(c,u+(clock(c,j,u)-u)*w,j,r,s);}
 }else sample(c,u,r,s);
 for(let n=0;n<BODY.length;n++){
  const j=BODY[n],i=j*3,sj=s[j];
  for(let k=0;k<3;k++){const a=A[i+k]-R[i+k]*sc,b=B[i+k]-R[e+i+k]*sc;out[i+k]=r[i+k]*sc+a+(b-a)*sj;}
 }
 const sp=s[P_],L=(a        ,b        ,w        )=>{const la=dist(A,a,b);return la+(dist(B,a,b)-la)*w;};
 stick(out,P_,C_,L(P_,C_,sp),TRUNK_UP);
 stick(out,C_,H_,L(C_,H_,s[C_]),null);
 /* his hips and his shoulders their own width (two ends fed in apart would narrow or widen him as he turns) */
 span(out,LI,RI,L(LI,RI,sp));span(out,LS,RS,L(LS,RS,s[C_]));
 /* A foot he stands on throughout cannot come to him, so his hips come down to it: everything above his knees lowered
    by what that leg is short (the actor's standing legs have a little slack in them and the game's are dead straight,
    so without this the foot he stands on was pulled 3 cm along the ground). */
 let sink=0;
 for(let n=0;n<2;n++){
  if(!c.stands[n])continue;
  const g=LEGS[n],h=g[0]*3,f=g[2]*3,most=L(g[0],g[1],sp)+L(g[1],g[2],sp),over=Math.hypot(out[f]-out[h],out[f+1]-out[h+1]);
  if(over<most){const need=out[h+2]-out[f+2]-Math.sqrt(most*most-over*over);if(need>sink)sink=need;}
 }
 if(sink>0)for(let n=0;n<ABOVE.length;n++)out[ABOVE[n]*3+2]-=sink;
 const lx=out[RI*3]-out[LI*3],ly=out[RI*3+1]-out[LI*3+1],lz=out[RI*3+2]-out[LI*3+2];
 const en=Math.min(u,1-u)/K.ends,own=en>=1?0:1-en*en*(3-2*en);
 for(let n=0;n<2;n++){const g=LEGS[n];bend(out,g[0],g[1],g[2],L(g[0],g[1],sp),L(g[1],g[2],sp),lx,ly,lz,own);}
 /* his arms and his weapon, where the game's two poses hold them on his trunk */
 frame(A,FRA);frame(B,FRB);frame(out,FRO);
 const w=s[C_],oa=C_*3;
 for(let n=0;n<HELD.length;n++){
  const i=HELD[n]*3;
  const ax=A[i]-A[oa],ay=A[i+1]-A[oa+1],az=A[i+2]-A[oa+2],bx=B[i]-B[oa],by=B[i+1]-B[oa+1],bz=B[i+2]-B[oa+2];
  const a0=ax*FRA[0]+ay*FRA[1]+az*FRA[2],a1=ax*FRA[3]+ay*FRA[4]+az*FRA[5],a2=ax*FRA[6]+ay*FRA[7]+az*FRA[8];
  const b0=bx*FRB[0]+by*FRB[1]+bz*FRB[2],b1=bx*FRB[3]+by*FRB[4]+bz*FRB[5],b2=bx*FRB[6]+by*FRB[7]+bz*FRB[8];
  const l0=a0+(b0-a0)*w,l1=a1+(b1-a1)*w,l2=a2+(b2-a2)*w;
  out[i]=out[oa]+l0*FRO[0]+l1*FRO[3]+l2*FRO[6];out[i+1]=out[oa+1]+l0*FRO[1]+l1*FRO[4]+l2*FRO[7];out[i+2]=out[oa+2]+l0*FRO[2]+l1*FRO[5]+l2*FRO[8];
 }
 /* his right arm its own length, his weapon in that hand (HIS WEAPON), his left hand on it and that arm its length */
 reach(out,RS,RE,RH,L(RS,RE,w),L(RE,RH,w));
 gun(out,A,B,w);
 reach(out,LS,LE,LH,L(LS,LE,w),L(LE,LH,w));
 K.stats.fits++;
 return out;
}
const TRUNK_UP=[H_,LS,RS],ABOVE=[P_,C_,H_,LS,RS,LI,RI];

/* ---- HIS HANDS: a change of hold is a reach ------------------------------------------------------------------------

   The game's poses say where his hands and his weapon are for each thing he may be doing with them (each carry, his
   hands on a slope, a hand on the ground), and what he is doing with them changes in one step: his rifle was at the
   low ready in one picture and at the port in the next, 30 cm away. A man's hands cannot do that. They take the rifle
   from the one place to the other, and that is a reach: the hand goes straight there, sets off from rest, is fastest
   about the middle and stops where it is going (Morasso 1981; Flash and Hogan 1985). It is the stroke the battle
   already gives every act of his hands (hands.ts By hand 7.37.9): of the way x it has to go, after q of its time T
   it has
       x (1 - 10 q3 + 15 q4 - 6 q5)
   left, which is all of it at the start and none at the end, with no speed and no acceleration at either.

   WHAT IS DRAWN is where the pose has him, and with it what is left of every reach he has not finished. When the
   pose puts a hand somewhere it could not have got to, the way from where the pose had it going to where the pose
   has it now is a new reach, and it is added to those still running. A hand sent somewhere else in the middle of a
   reach does just that (Flash and Henis 1991: the first reach runs on to its end and a second, from that end to the
   new place, is laid over it), so it turns toward the new place without stopping, and nothing here needs to know how
   fast anything was drawn moving. Begun again each time from where the hand was, as this was first built, a man
   whose elbow the clearance moved from one side to the other every tenth of a second (ragdoll.ts elbowClear) never
   got his right hand back to his rifle: it hung 40 cm above the grip for two seconds.

   WHEN. A place asked for that it could not have reached: further from where it was going than K.hands.a would take
   it in the step; or anything over half a centimetre in a step in which the caller says what he is doing with his
   hands has changed (opt.switched). A shot's kick and a blow come from outside him and are let through (opt.quiet).
   While a movement that has its own time is under way (opt.moving: an act of his hands, a startle's reflex) only a
   change of what he is doing begins one; while it is his weapon's own (opt.raising: the battle's raise), that holds
   for his weapon and for the hands that hold it, and a hand that is off it is judged as at any other time. Where the
   caller says where he stands (opt.x, y, g), a place is also where
   it was going if it is so over the ground: a hand planted there goes against his chest by all his chest does, and a
   man throwing himself flat moves his chest at 100 m/s2. In the step after a reach begins there is no saying yet how
   fast the pose he is now going to moves, so there a place is also where it was going if it has kept its place
   against his chest, or over the ground. His weapon, his left arm and his right are judged each by itself.

   HOW. Three things, each with its own reaches: his left arm, his right, his weapon.
   A hand goes straight, as a man's does. Where the straight way would bring it nearer its own shoulder than a folded
   arm lets a hand come (K.hands.near), it goes round the shoulder instead, as far from it at each moment as the two
   ends make it: a man on a steep slope putting his right hand from his rifle to the ground behind him had it pass
   10 cm from that shoulder, and his elbow went over the top of it at 600 m/s2. (Every such hand turned at the shoulder
   with its whole arm, as this was built for a day, a lying man moving his left hand half a metre along the ground
   swung it 87 cm into the air on the way.)
   His elbow is where his two bones put it between shoulder and hand, on the side the pose has it, and it swings about
   that line from the side it lay on to the side it is to lie on.
   His weapon is one rigid thing in the hand that carries it (his right where that holds it, else his left): it goes
   where that hand goes and turns about it from where it pointed to where it is to point. Taken by a straight way of
   its own, a rifle coming down to the port from a running man's carry at his shoulder took his right hand within
   11 cm of that shoulder: the arm folded shut, and its elbow went from in front of him to behind him and back. In
   neither hand (slung, on his back) it goes straight by the point it is carried by (K.hands.grip of its length from
   the butt), as a thing hung on him.
   His other hand, where it holds the weapon too, is where it holds it on the weapon as drawn.
   What that leaves a hand, or the weapon, from where it would have been drawn (a grip shifted along the weapon; a
   hand taking the weapon or letting it go while something is still moving) is a straight way of its own, laid over.
   Each bone is the length the pose has it. That is one length for a man on level ground; lying on a slope the pose
   lays each joint on the ground under it (gl-world.ts drapeOnGround) and a forearm drawn 30 cm long with his hand on
   his rifle is 39 with it planted beside him, so the length too goes from the one to the other over the reach.

   HOW LONG is the caller's (opt.time, seconds for a reach of so many metres: gl-world.ts handsTime), one time for all
   that begins in a step, by the furthest any of it has to go; given none, the battle's brisk reach.

   THE SAME MOMENT ASKED FOR AGAIN (a step of the battle is drawn on more than one picture, pose-carry.ts) is drawn
   from what the first asking was given: a step is one pose.

   All in the level frame of his chest (from his chest, turned to his trunk's facing yaw), so his walking and turning
   are not movements of his hands. st is his record (handsState), t the moment. Answers true while a reach is under
   way. Not his hands making a recorded movement: the recorded man held nothing. His own reaches say how long an
   unhurried one takes, and are the stroke's shape but for where the top speed falls (a third of the way through,
   where the stroke has it half way). */
const HN=6,H3=18,HJ=[BU,MU,LH,RH,LE,RE],HSJ=[LS,RS];
const HM=6;        // the most reaches one part of him has under way at once: the oldest is folded into a seventh
const GV=6;        // a reach of his weapon: a straight way of its own (3), the turn it has to make (3: its axis times its angle)
const AV=10;       // a reach of an arm: its hand's turn round the shoulder (3) and how much nearer or further (1), its elbow's swing (1), its two bones' lengths (2), its hand's straight way (3)
function reachesOf(n        ){return{n:0,t0:new Float64Array(HM),T:new Float32Array(HM),v:new Float32Array(HM*n)};}
function handsState(){
 return{t:-1,on:[false,false],
  loose:[true,true],                                  // each hand: not holding his weapon (off it, or on its way back to it)
  drv:-1,                                             // the hand his weapon goes with: 0 his left, 1 his right, -1 neither
  fresh:[false,false,false],                          // a reach began last step: of his weapon, his left arm, his right
  gun:reachesOf(GV),arm:[reachesOf(AV),reachesOf(AV)],
  Cp:new Float32Array(3),Cv:new Float32Array(3),      // his chest in his own frame last time, and how fast it was moving
  Sp:new Float32Array(6),                             // his shoulders against his chest last time
  Tp:new Float32Array(H3),Vp:new Float32Array(H3),    // where the pose had each last time, and how fast that was moving
  /* the caller's own, kept here with the rest: what he was doing with his hands last time (gl-world.ts handsLiving: his
     carry, the carry his weapon comes up from, his hands on a slope, a hand to the ground, the act in them and when
     it began, the hold his pace gives him, his weapon in his shoulder or not, which hands are his own), when he was last hit, how far up his
     weapon was */
  kc:null       ,kl:null       ,ks:false,kg:false,ka:null       ,kt:-1,kp:0,kb:false,kw:0,kh:-2,ku:null       };
}
/* how long a reach of so many metres takes: the caller's, or the battle's brisk reach; within K.hands.span */
function reachTime(far        ,opt     ){
 const HK=K.hands;
 return Math.max(HK.span[0],Math.min(HK.span[1],opt&&opt.time?opt.time(far):Math.max(1.875*far/HK.v,Math.sqrt(5.774*far/HK.amax))));
}
const HT=new Float32Array(H3),HQ=new Float32Array(H3),HX=new Float32Array(H3),HD=new Float32Array(H3),HO=new Float32Array(H3);
const HS=new Float32Array(6),HE=new Float32Array(4),HL=new Float32Array(4),FOLD=new Float32Array(AV),JA=[-1,-1];
const HR=new Float32Array(3),HA=new Float32Array(3),HB=new Float32Array(3),HC=new Float32Array(3),W1=new Float32Array(3),PT=new Float32Array(3),PX=new Float32Array(3);
const H1=new Float32Array(3),NX=new Float32Array(3);
/* (v0, v1, v2) turned about the unit axis k by the angle of cosine c and sine s, into o */
function turned(v0        ,v1        ,v2        ,k     ,c        ,s        ,o     ){
 const d=(k[0]*v0+k[1]*v1+k[2]*v2)*(1-c);
 o[0]=v0*c+(k[1]*v2-k[2]*v1)*s+k[0]*d;o[1]=v1*c+(k[2]*v0-k[0]*v2)*s+k[1]*d;o[2]=v2*c+(k[0]*v1-k[1]*v0)*s+k[2]*d;
}
/* ...and by the turn r (its axis times its angle) */
function turnedBy(v0        ,v1        ,v2        ,r     ,o     ){
 const a=Math.hypot(r[0],r[1],r[2]);
 if(a<1e-9){o[0]=v0;o[1]=v1;o[2]=v2;return;}
 HA[0]=r[0]/a;HA[1]=r[1]/a;HA[2]=r[2]/a;
 turned(v0,v1,v2,HA,Math.cos(a),Math.sin(a),o);
}
/* THE LEAST TURN that takes the unit way a onto the unit way b, as its axis times its angle (rad), into o. Half a turn
   has no least: it goes by the front of him (by over his head, for a way that points to his front or his back). */
function turnTo(a0        ,a1        ,a2        ,b0        ,b1        ,b2        ,o     ){
 const kx=a1*b2-a2*b1,ky=a2*b0-a0*b2,kz=a0*b1-a1*b0,sn=Math.hypot(kx,ky,kz),cs=a0*b0+a1*b1+a2*b2;
 if(sn>1e-6){const an=Math.atan2(sn,cs)/sn;o[0]=kx*an;o[1]=ky*an;o[2]=kz*an;return;}
 if(cs>0){o[0]=o[1]=o[2]=0;return;}
 let x=0,y=a2,z=-a1,l=Math.hypot(y,z);
 if(l<1e-3){x=a1;y=-a0;z=0;l=Math.hypot(x,y)||1;}
 o[0]=x/l*Math.PI;o[1]=y/l*Math.PI;o[2]=z/l*Math.PI;
}
/* whether point n of T is on his weapon (its butt at 0, its muzzle at 1): within K.onGun of its line */
function holds(T     ,n        ){
 const ax=T[3]-T[0],ay=T[4]-T[1],az=T[5]-T[2],l2=ax*ax+ay*ay+az*az;
 if(l2<.0025)return false;
 const i=n*3,px=T[i]-T[0],py=T[i+1]-T[1],pz=T[i+2]-T[2];
 let u=(px*ax+py*ay+pz*az)/l2;u=u<0?0:u>1?1:u;
 return Math.hypot(px-ax*u,py-ay*u,pz-az*u)<=K.onGun;
}
const far3=(A     ,B     ,i        )=>Math.hypot(A[i]-B[i],A[i+1]-B[i+1],A[i+2]-B[i+2]);
/* THE STROKE: how much of a reach is left q of the way through its time */
const strokeLeft=(q        )=>q<=0?1:q>=1?0:1-q*q*q*(10-15*q+6*q*q);
/* a part's reaches (R: n of them, each begun at t0 to take T, v its numbers, n to a reach): the finished ones dropped */
function finished(R     ,t        ,n        ){
 let m=0;
 for(let i=0;i<R.n;i++){
  if(t-R.t0[i]>=R.T[i])continue;
  if(m!==i){R.t0[m]=R.t0[i];R.T[m]=R.T[i];for(let k=0;k<n;k++)R.v[m*n+k]=R.v[i*n+k];}
  m++;
 }
 R.n=m;
}
/* ...a new one begun at t to take T, its numbers nought: answers where its numbers start. With no room, what is left
   of the oldest goes on in the new one. */
function begin(R     ,t        ,T        ,n        ){
 let i=R.n;
 if(i>=HM){
  const f=strokeLeft((t-R.t0[0])/R.T[0]);
  for(let k=0;k<n;k++)FOLD[k]=R.v[k]*f;
  for(let j=1;j<HM;j++){R.t0[j-1]=R.t0[j];R.T[j-1]=R.T[j];for(let k=0;k<n;k++)R.v[(j-1)*n+k]=R.v[j*n+k];}
  i=HM-1;
  for(let k=0;k<n;k++)R.v[i*n+k]=FOLD[k];
 }else{for(let k=0;k<n;k++)R.v[i*n+k]=0;R.n=i+1;}
 R.t0[i]=t;R.T[i]=T;
 return i*n;
}
/* ...what is left of them at t: one number of each (the k-th) added; three (k to k+2) added into o; and (v0, v1, v2)
   turned by what is left of each one's turn (k to k+2), the newest first, into o */
function left1(R     ,t        ,n        ,k        ){
 let x=0;
 for(let i=0;i<R.n;i++)x+=R.v[i*n+k]*strokeLeft((t-R.t0[i])/R.T[i]);
 return x;
}
function left3(R     ,t        ,n        ,k        ,o     ){
 let x=0,y=0,z=0;
 for(let i=0;i<R.n;i++){const f=strokeLeft((t-R.t0[i])/R.T[i]),j=i*n+k;x+=R.v[j]*f;y+=R.v[j+1]*f;z+=R.v[j+2]*f;}
 o[0]=x;o[1]=y;o[2]=z;
}
function leftTurn(R     ,t        ,n        ,k        ,v0        ,v1        ,v2        ,o     ){
 o[0]=v0;o[1]=v1;o[2]=v2;
 for(let i=R.n-1;i>=0;i--){
  const f=strokeLeft((t-R.t0[i])/R.T[i]),j=i*n+k;
  HB[0]=R.v[j]*f;HB[1]=R.v[j+1]*f;HB[2]=R.v[j+2]*f;
  turnedBy(o[0],o[1],o[2],HB,o);
 }
}
/* HIS HAND where arm k's own reaches have it at t, for the pose's points P: round his shoulder by what is left of
   its turns, nearer or further by what is left of those, and on by what is left of its straight ways. Into o. With
   nothing left it is the pose's own hand. */
function handOwn(st     ,k        ,t        ,P     ,o     ){
 const R=st.arm[k],s=k*3,h=6+s;
 if(!R.n){o[0]=P[h];o[1]=P[h+1];o[2]=P[h+2];return;}
 const d0=P[h]-HS[s],d1=P[h+1]-HS[s+1],d2=P[h+2]-HS[s+2],rho=Math.hypot(d0,d1,d2);
 left3(R,t,AV,7,HC);
 if(rho<1e-4){o[0]=P[h]+HC[0];o[1]=P[h+1]+HC[1];o[2]=P[h+2]+HC[2];return;}
 leftTurn(R,t,AV,0,d0/rho,d1/rho,d2/rho,PT);
 const rr=Math.max(Math.min(K.hands.near,rho),rho+left1(R,t,AV,3));   // no nearer than a folded arm lets it, or than the pose has it
 o[0]=HS[s]+PT[0]*rr+HC[0];o[1]=HS[s+1]+PT[1]*rr+HC[1];o[2]=HS[s+2]+PT[2]*rr+HC[2];
}
/* HIS ELBOW'S SIDE for arm k as drawn: the pose's elbow (P), carried round with his hand by the least turn that
   takes the way from his shoulder to the pose's hand onto the way to his hand as drawn (D), then swung about that
   line by what is left of its swings. Into D's elbow, for reach() to put its bones' lengths from both on that side. */
function elbowSide(st     ,k        ,t        ,P     ,D     ){
 const s=k*3,e=12+s,h=6+s;
 let a0=P[h]-HS[s],a1=P[h+1]-HS[s+1],a2=P[h+2]-HS[s+2],b0=D[h]-HS[s],b1=D[h+1]-HS[s+1],b2=D[h+2]-HS[s+2];
 const al=Math.hypot(a0,a1,a2),bl=Math.hypot(b0,b1,b2);
 let ex=P[e]-HS[s],ey=P[e+1]-HS[s+1],ez=P[e+2]-HS[s+2];
 if(al>1e-4&&bl>1e-4){
  a0/=al;a1/=al;a2/=al;b0/=bl;b1/=bl;b2/=bl;
  turnTo(a0,a1,a2,b0,b1,b2,W1);turnedBy(ex,ey,ez,W1,PX);
  const ph=left1(st.arm[k],t,AV,4);
  if(ph){NX[0]=b0;NX[1]=b1;NX[2]=b2;turned(PX[0],PX[1],PX[2],NX,Math.cos(ph),Math.sin(ph),PX);}
  ex=PX[0];ey=PX[1];ez=PX[2];
 }
 D[e]=HS[s]+ex;D[e+1]=HS[s+1]+ey;D[e+2]=HS[s+2]+ez;
}
/* HIS HANDS AND HIS WEAPON AS DRAWN at t, into HD, for the pose's points P, with what is left of every reach: his
   left hand loose or not (l0), his right (l1), his weapon going with hand d (-1: with neither). Answers which arms
   have still to have their elbows put (reach()): 1 his left, 2 his right. */
function drawnAt(st     ,t        ,P     ,l0         ,l1         ,d        ){
 const G=st.gun,AA=st.arm;
 let solve=0;
 HD.set(P);
 if(!(G.n>0||AA[0].n>0||AA[1].n>0))return 0;
 /* a hand that is its own arm's (loose, or the one his weapon goes with) */
 for(let k=0;k<2;k++){
  if(!(k?l1:l0)&&k!==d||!AA[k].n)continue;
  const i=6+k*3;
  handOwn(st,k,t,P,H1);
  HD[i]=H1[0];HD[i+1]=H1[1];HD[i+2]=H1[2];solve|=1<<k;
 }
 /* his weapon: turned about the hand it goes with, or about the point it is carried by */
 const ax=P[3]-P[0],ay=P[4]-P[1],az=P[5]-P[2];
 if(ax*ax+ay*ay+az*az>=.0025){
  let p0=0,p1=0,p2=0,q0=0,q1=0,q2=0;
  if(d>=0){const i=6+d*3;p0=P[i];p1=P[i+1];p2=P[i+2];q0=HD[i];q1=HD[i+1];q2=HD[i+2];}
  else{const g=K.hands.grip;p0=P[0]+ax*g;p1=P[1]+ay*g;p2=P[2]+az*g;q0=p0;q1=p1;q2=p2;}
  const moved=G.n>0||d>=0&&AA[d].n>0;
  if(moved){
   left3(G,t,GV,0,HR);
   q0+=HR[0];q1+=HR[1];q2+=HR[2];
   for(let n=0;n<2;n++){const i=n*3;leftTurn(G,t,GV,3,P[i]-p0,P[i+1]-p1,P[i+2]-p2,PX);HD[i]=q0+PX[0];HD[i+1]=q1+PX[1];HD[i+2]=q2+PX[2];}
  }
  /* a hand that holds it and is not the one it goes with: where it holds it */
  for(let k=0;k<2;k++){
   if((k?l1:l0)||k===d||!(moved||AA[k].n>0))continue;
   const i=6+k*3;
   leftTurn(G,t,GV,3,P[i]-p0,P[i+1]-p1,P[i+2]-p2,PX);
   left3(AA[k],t,AV,7,HC);
   HD[i]=q0+PX[0]+HC[0];HD[i+1]=q1+PX[1]+HC[1];HD[i+2]=q2+PX[2]+HC[2];solve|=1<<k;
  }
 }
 for(let k=0;k<2;k++)if(solve&1<<k)elbowSide(st,k,t,P,HD);
 return solve;
}
function hands(out     ,st     ,t        ,yaw        ,opt      ){
 const HK=K.hands,c=Math.cos(yaw),s=Math.sin(yaw),cx=out[C_*3],cy=out[C_*3+1],cz=out[C_*3+2];
 for(let n=0;n<HN;n++){const i=HJ[n]*3,dx=out[i]-cx,dy=out[i+1]-cy;HT[n*3]=dx*c+dy*s;HT[n*3+1]=dy*c-dx*s;HT[n*3+2]=out[i+2]-cz;}
 for(let k=0;k<2;k++){const i=HSJ[k]*3,dx=out[i]-cx,dy=out[i+1]-cy;HS[k*3]=dx*c+dy*s;HS[k*3+1]=dy*c-dx*s;HS[k*3+2]=out[i+2]-cz;}
 const dt=t-st.t,man=!!(opt&&opt.x!=null),G=st.gun,AA=st.arm;
 /* his chest in his own frame (from where he stands, turned the same way) */
 let c0=0,c1=0,c2=0;
 if(man){const dx=cx-opt.x,dy=cy-opt.y;c0=dx*c+dy*s;c1=dy*c-dx*s;c2=cz-(opt.g||0);}
 if(st.t<0||dt>HK.gap||dt<-1e-6){   // first seen, or seen again after a while: as he is
  st.Tp.set(HT);st.Vp.fill(0);st.Sp.set(HS);G.n=AA[0].n=AA[1].n=0;st.t=t;
  st.on[0]=holds(HT,2);st.on[1]=holds(HT,3);st.loose[0]=!st.on[0];st.loose[1]=!st.on[1];st.drv=st.on[1]?1:st.on[0]?0:-1;
  st.fresh[0]=st.fresh[1]=st.fresh[2]=false;
  st.Cp[0]=c0;st.Cp[1]=c1;st.Cp[2]=c2;st.Cv.fill(0);
  return false;
 }
 const again=dt<=1e-6;
 if(again)HT.set(st.Tp);   // the same moment asked for again: what the first asking was given
 finished(G,t,GV);finished(AA[0],t,AV);finished(AA[1],t,AV);
 /* each bone's length as the pose has it now (HE: his left upper arm and forearm, his right) */
 for(let k=0;k<2;k++){const sh=k*3,i=6+sh,e=12+sh;HE[k*2]=Math.hypot(HT[e]-HS[sh],HT[e+1]-HS[sh+1],HT[e+2]-HS[sh+2]);HE[k*2+1]=Math.hypot(HT[i]-HT[e],HT[i+1]-HT[e+1],HT[i+2]-HT[e+2]);}
 if(!again){
  for(let i=0;i<H3;i++)HQ[i]=st.Tp[i]+st.Vp[i]*dt;   // where the pose he had was going
  /* how far each is from where it was going: against his chest, or over the ground (his chest's own way from where it
     was going added), whichever is less; and in the step after a reach of its part began, from where it was */
  const d0=man?c0-st.Cp[0]:0,d1=man?c1-st.Cp[1]:0,d2=man?c2-st.Cp[2]:0,e0=d0-st.Cv[0]*dt,e1=d1-st.Cv[1]*dt,e2=d2-st.Cv[2]*dt;
  let eg=0,el=0,er=0;
  for(let n=0;n<HN;n++){
   const i=n*3,part=n<2?0:1+(n&1);
   const m0=HT[i]-st.Tp[i],m1=HT[i+1]-st.Tp[i+1],m2=HT[i+2]-st.Tp[i+2],a0=HT[i]-HQ[i],a1=HT[i+1]-HQ[i+1],a2=HT[i+2]-HQ[i+2];
   let e=Math.min(Math.hypot(a0,a1,a2),Math.hypot(a0+e0,a1+e1,a2+e2));
   if(st.fresh[part])e=Math.min(e,Math.hypot(m0,m1,m2),Math.hypot(m0+d0,m1+d1,m2+d2));
   if(part===0){if(e>eg)eg=e;}else if(part===1){if(e>el)el=e;}else if(e>er)er=e;
  }
  const quiet=!!(opt&&opt.quiet),sw=!!(opt&&opt.switched),mv=!!(opt&&opt.moving),rz=mv||!!(opt&&opt.raising),far0=HK.a*dt*dt;
  const ax=HT[3]-HT[0],ay=HT[4]-HT[1],az=HT[5]-HT[2],L=Math.hypot(ax,ay,az),bx=HQ[3]-HQ[0],by=HQ[4]-HQ[1],bz=HQ[5]-HQ[2],Lq=Math.hypot(bx,by,bz);
  const gunOn=L>.05&&Lq>.05;
  const onL=gunOn&&holds(HT,2),onR=gunOn&&holds(HT,3);
  /* his weapon coming up or going down (opt.raising) takes with it the hands that hold it, and held it before, and
     no other: a man on a steep bank whose weapon was coming down as he set off had his right hand, on the bank,
     sent 74 cm in one step and 40 cm back two steps later, and drawn so */
  const ml=mv||rz&&onL&&st.on[0],mr=mv||rz&&onR&&st.on[1];
  const tg=gunOn&&!quiet&&(sw&&eg>HK.least||!rz&&eg>far0),tl=!quiet&&(sw&&el>HK.least||!ml&&el>far0),tr=!quiet&&(sw&&er>HK.least||!mr&&er>far0);
  /* a hand off his weapon is loose; one that has come back to it holds it once it has no more of its way to go; and
     his weapon goes with his right hand where that holds it, else with his left */
  const l0=!onL?true:st.loose[0]&&(AA[0].n>0||tl),l1=!onR?true:st.loose[1]&&(AA[1].n>0||tr),dn=!l1?1:!l0?0:-1;
  if(tg||tl||tr||l0!==st.loose[0]||l1!==st.loose[1]||dn!==st.drv){
   /* WHERE EACH WOULD HAVE BEEN DRAWN had nothing changed (HO): a part that has jumped as the pose he had was going,
      the rest as the pose has them */
   HX.set(HT);HL.set(HE);
   if(tg)for(let i=0;i<6;i++)HX[i]=HQ[i];
   for(let k=0;k<2;k++){
    if(!(k?tr:tl))continue;
    const sh=k*3,i=6+sh,e=12+sh;
    for(let n=0;n<3;n++){HX[i+n]=HQ[i+n];HX[e+n]=HQ[e+n];}
    HL[k*2]=Math.hypot(st.Tp[e]-st.Sp[sh],st.Tp[e+1]-st.Sp[sh+1],st.Tp[e+2]-st.Sp[sh+2]);
    HL[k*2+1]=Math.hypot(st.Tp[i]-st.Tp[e],st.Tp[i+1]-st.Tp[e+1],st.Tp[i+2]-st.Tp[e+2]);
   }
   drawnAt(st,t,HX,st.loose[0],st.loose[1],st.drv);HO.set(HD);
   /* one time for all that begins in this step: by the furthest any of it has to go */
   let far=0;
   if(tg)far=Math.max(far,far3(HQ,HT,0),far3(HQ,HT,3));
   if(tl)far=Math.max(far,far3(HQ,HT,6),far3(HQ,HT,12));
   if(tr)far=Math.max(far,far3(HQ,HT,9),far3(HQ,HT,15));
   const T=far>0?reachTime(far,opt):HK.span[0];
   let jg=-1;
   if(tg){
    /* his weapon's turn, from where it is to point back to where it was going to */
    turnTo(ax/L,ay/L,az/L,bx/Lq,by/Lq,bz/Lq,W1);
    jg=begin(G,t,T,GV);
    G.v[jg+3]+=W1[0];G.v[jg+4]+=W1[1];G.v[jg+5]+=W1[2];
    HK.stats.reaches++;if(sw)HK.stats.switched++;
   }
   JA[0]=JA[1]=-1;
   for(let k=0;k<2;k++){
    if(!(k?tr:tl))continue;
    const R=AA[k],sh=k*3,i=6+sh,e=12+sh,j=begin(R,t,T,AV);
    JA[k]=j;
    let a0=HT[i]-HS[sh],a1=HT[i+1]-HS[sh+1],a2=HT[i+2]-HS[sh+2],b0=HQ[i]-HS[sh],b1=HQ[i+1]-HS[sh+1],b2=HQ[i+2]-HS[sh+2];
    const ra=Math.hypot(a0,a1,a2),rb=Math.hypot(b0,b1,b2);
    if(ra>1e-3&&rb>1e-3){
     /* a hand of its own arm: round his shoulder, where the straight way from where it was going (b) to where it is
        to be (a) would bring it nearer that shoulder than a folded arm lets it come (or than either end is) */
     if((k?l1:l0)||k===dn){
      const s0=a0-b0,s1=a1-b1,s2=a2-b2,ss=s0*s0+s1*s1+s2*s2;
      let u=ss>1e-9?-(b0*s0+b1*s1+b2*s2)/ss:0;u=u<0?0:u>1?1:u;
      if(Math.hypot(b0+s0*u,b1+s1*u,b2+s2*u)<Math.min(HK.near,ra,rb)-.001){
       turnTo(a0/ra,a1/ra,a2/ra,b0/rb,b1/rb,b2/rb,W1);
       R.v[j]+=W1[0];R.v[j+1]+=W1[1];R.v[j+2]+=W1[2];R.v[j+3]+=rb-ra;
      }
     }
     /* his elbow's swing: from the side it is to lie on, carried round to where his hand was going, to the side it
        was going to lie on there */
     a0/=ra;a1/=ra;a2/=ra;b0/=rb;b1/=rb;b2/=rb;
     turnTo(a0,a1,a2,b0,b1,b2,W1);
     turnedBy(HT[e]-HS[sh],HT[e+1]-HS[sh+1],HT[e+2]-HS[sh+2],W1,PX);
     let p0=PX[0],p1=PX[1],p2=PX[2],q0=HQ[e]-HS[sh],q1=HQ[e+1]-HS[sh+1],q2=HQ[e+2]-HS[sh+2];
     const pd=p0*b0+p1*b1+p2*b2,qd=q0*b0+q1*b1+q2*b2;
     p0-=b0*pd;p1-=b1*pd;p2-=b2*pd;q0-=b0*qd;q1-=b1*qd;q2-=b2*qd;
     if(Math.hypot(p0,p1,p2)>.02&&Math.hypot(q0,q1,q2)>.02)
      R.v[j+4]+=Math.atan2(b0*(p1*q2-p2*q1)+b1*(p2*q0-p0*q2)+b2*(p0*q1-p1*q0),p0*q0+p1*q1+p2*q2);
    }
    R.v[j+5]+=HL[k*2]-HE[k*2];R.v[j+6]+=HL[k*2+1]-HE[k*2+1];
    HK.stats.reaches++;if(sw)HK.stats.switched++;
   }
   st.loose[0]=l0;st.loose[1]=l1;st.drv=dn;
   /* what that leaves each from where it would have been drawn is a straight way of its own: first the hands that are
      their own arms', then his weapon, which goes with one of them, then a hand that holds it */
   for(let pass=0;pass<3;pass++){
    drawnAt(st,t,HT,l0,l1,dn);
    if(pass===1){
     if(!gunOn)continue;
     const g=HK.grip;
     const q0=HO[0]+(HO[3]-HO[0])*g-HD[0]-(HD[3]-HD[0])*g,q1=HO[1]+(HO[4]-HO[1])*g-HD[1]-(HD[4]-HD[1])*g,q2=HO[2]+(HO[5]-HO[2])*g-HD[2]-(HD[5]-HD[2])*g,ql=Math.hypot(q0,q1,q2);
     if(ql>.002){
      if(jg<0){jg=begin(G,t,reachTime(ql,opt),GV);HK.stats.reaches++;}
      G.v[jg]+=q0;G.v[jg+1]+=q1;G.v[jg+2]+=q2;
     }
     continue;
    }
    for(let k=0;k<2;k++){
     const own=(k?l1:l0)||k===dn;
     if(own!==(pass===0))continue;
     const i=6+k*3,q0=HO[i]-HD[i],q1=HO[i+1]-HD[i+1],q2=HO[i+2]-HD[i+2],ql=Math.hypot(q0,q1,q2);
     if(ql<=.002)continue;
     const R=AA[k];
     if(JA[k]<0){JA[k]=begin(R,t,reachTime(ql,opt),AV);HK.stats.reaches++;}
     const j=JA[k];R.v[j+7]+=q0;R.v[j+8]+=q1;R.v[j+9]+=q2;
    }
   }
  }
  /* how fast the pose moves each: measured, but for a part that has just begun a reach (taken to be what it was until
     the next step measures it) */
  for(let n=0;n<HN;n++){
   const i=n*3,part=n<2?0:1+(n&1);
   if(part===0?tg:part===1?tl:tr)continue;
   st.Vp[i]=(HT[i]-st.Tp[i])/dt;st.Vp[i+1]=(HT[i+1]-st.Tp[i+1])/dt;st.Vp[i+2]=(HT[i+2]-st.Tp[i+2])/dt;
  }
  st.fresh[0]=tg;st.fresh[1]=tl;st.fresh[2]=tr;
  st.on[0]=onL;st.on[1]=onR;
  if(man){st.Cv[0]=d0/dt;st.Cv[1]=d1/dt;st.Cv[2]=d2/dt;st.Cp[0]=c0;st.Cp[1]=c1;st.Cp[2]=c2;}
 }
 const run=G.n>0||AA[0].n>0||AA[1].n>0;
 if(run||again){
  const solve=drawnAt(st,t,HT,st.loose[0],st.loose[1],st.drv);
  for(let n=0;n<HN;n++){const i=HJ[n]*3,lx=HD[n*3],ly=HD[n*3+1];out[i]=cx+lx*c-ly*s;out[i+1]=cy+lx*s+ly*c;out[i+2]=cz+HD[n*3+2];}
  if(solve&1)reach(out,LS,LE,LH,HE[0]+left1(AA[0],t,AV,5),HE[1]+left1(AA[0],t,AV,6));
  if(solve&2)reach(out,RS,RE,RH,HE[2]+left1(AA[1],t,AV,5),HE[3]+left1(AA[1],t,AV,6));
 }
 if(!again){st.Tp.set(HT);st.Sp.set(HS);st.t=t;}
 return run;
}

/* ---- in the battle's world ----------------------------------------------------------------------------------------
   A pose there is 17 joints as places (x, y the map's, z up); a man at (x, y) on ground g facing a. */
function toLocal(W     ,x        ,y        ,g        ,a        ,L     ){
 const c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<N3;i+=3){const dx=W[i]-x,dy=W[i+1]-y;L[i]=dx*c+dy*s;L[i+1]=dy*c-dx*s;L[i+2]=W[i+2]-g;}
}
function toWorld(B     ,x        ,y        ,g        ,a        ,W     ){
 const c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<N3;i+=3){const bx=B[i],by=B[i+1];W[i]=x+bx*c-by*s;W[i+1]=y+bx*s+by*c;W[i+2]=g+B[i+2];}
}
const FA=new Float32Array(N3),FB=new Float32Array(N3),FO=new Float32Array(N3);
/* The pose between two stances. U and L: the game's pose at the upper stance and at the lower (seg 0: standing and
   kneeling; 1: kneeling and flat), in the world; fs how far down from the one to the other he is. m keeps which of
   the two he last rested at (m.life), which says whether this is the way down or the way up: a man who turns back
   half way goes back the way he came. q: how hurried he is (fit). Answers false, having written nothing, where there
   is no recording. */
function between(out     ,U     ,L     ,seg        ,fs        ,m     ,x        ,y        ,g        ,a        ,sc        ,q         ){
 if(fs<=K.rest)m.life=seg;else if(fs>=1-K.rest)m.life=seg+1;
 const up=m.life===seg+1,names=K.moves[seg],c=names?clipOf(names[up?1:0]):null;
 if(!c)return false;
 toLocal(up?L:U,x,y,g,a,FA);toLocal(up?U:L,x,y,g,a,FB);
 fit(FO,FA,FB,c,up?1-fs:fs,sc||1,q);
 toWorld(FO,x,y,g,a,out);
 return true;
}
/* A kneeling pose put where its left foot is over the standing man's left foot, w of the way (1 still, 0 striding);
   a his heading, hs and ws his height and breadth over the standard man's. It is moved by the distance between the two
   poses' left feet as the poses are made, never by where a foot happens to be: a man striding in a crouch swings that
   foot, and a pose held to it slid his other foot over the ground at walking pace. Answers how far back it went, in
   metres. */
function place(P     ,a        ,w        ,hs        ,ws        ){
 if(!(w>0))return 0;
 const c=Math.cos(a),s=Math.sin(a);
 const mx=(K.foot[0]-K.knee[0])*hs*w,my=(K.foot[1]-K.knee[1])*hs*ws*w,wx=mx*c-my*s,wy=mx*s+my*c;
 for(let j=0;j<JN;j++){P[j*3]+=wx;P[j*3+1]+=wy;}
 return -mx;
}
/* The recorded man himself u of the way through a movement, 15 joints in his own frame (for the tools and the tests). */
function at(name        ,u        ,out     ){const c=clipOf(name);if(!c)return null;sample(c,u,out,null);return out;}

/* (Eyes down with him) Where a man's eye goes while he makes the change: from A at stance seg to B at the next one down
   (both [forward, height] in metres), fs of the way down, along the recorded head's path, fitted to its ends as every
   joint is (fit). up: he is on his way up, which is another movement and not the same one backwards. q: how hurried
   (his trunk's clock, as his body is drawn). Without a recording, the straight line. */
const EYE_R=new Float32Array(B3),EYE_S=new Float32Array(BJ);
function headAt(out     ,seg        ,up         ,fs        ,A     ,B     ,sc        ,q         ){
 const names=K.moves[seg],c=K.on&&names?clipOf(names[up?1:0]):null;
 if(!c){out[0]=A[0]+(B[0]-A[0])*fs;out[1]=A[1]+(B[1]-A[1])*fs;return out;}
 const from=up?B:A,to=up?A:B,h=H_*3,R=c.R,e=(c.n-1)*B3+h;
 let u=up?1-fs:fs;
 if(q!=null&&q>0)u+=(clock(c,P_,u)-u)*Math.min(1,q);
 sample1(c,u,H_,EYE_R,EYE_S);
 for(let k=0;k<2;k++){const j=k*2,a=from[k]-R[h+j]*sc,b=to[k]-R[e+j]*sc;out[k]=EYE_R[h+j]*sc+a+(b-a)*EYE_S[H_];}
 return out;
}

const API     ={K,headAt,clipOf,sample,sample1,clock,fit,between,place,at,toLocal,toWorld,frame,bend,stick,span,reach,gun,hands,handsState};
root.CinderFromLife=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
