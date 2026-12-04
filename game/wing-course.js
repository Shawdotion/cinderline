/* GENERATED from src/wing-course.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Wing 4.8 — the course itself: the hills, test week and the long drag, the woods by night, the run and
   the questioning, walked rather than rolled.

   Selection was four draws: a weighted sum of what a man was, a little noise, a mark. What it measured was
   right and the way it measured it was not — nobody on a hill is a weighted sum, and nothing that happened to
   one man on it had anything to do with what happened to the next. Here a man does each leg as himself, and
   what comes out of it — his time, where he lost it, his feet, the night he went off his bearing, the
   checkpoint at which he handed in his number — comes out of what he is and what the day was.

   THE BODY. From his talent (talent.js) and what the depot measured or the line has left of him: his aerobic
   ceiling (VO2max, 40–68 ml/kg/min), his mass, how much of that ceiling he can hold for an hour and for
   twenty — the endurance curve, which is what separates the man who is strong for a morning from the man
   who is strong for a week — how strong he is under a load, and his feet.

   THE GROUND. A leg is stages between checkpoints: up, across the top, down, each on its own ground — track,
   moor, tussock, bog, heather, scree, forest, snow — with a way over the top and a longer one round. What it
   costs to walk is the load-carriage equation armies use for this (Pandolf: body mass, load, speed,
   gradient, the ground's terrain factor; downhill in a simplified form of the usual correction). He walks as
   fast as the effort he can hold will carry him, and no faster than the ground and the dark allow.

   THE WEATHER. One day for the whole course, from the season: temperature, wind, rain, cloud on the tops,
   and when it is dark. His core temperature is a heat balance — what the work makes, what the air, the wet
   and the wind take, what sweat can shed, what shivering adds — so the slow, wet, lost man on the tops in
   winter gets cold, and the strong man driving himself up a climb in July gets hot. The staff take either
   off the hill.

   THE MAP. At each checkpoint he is given the next, and chooses his way to it from what he thinks of the
   ground and of himself; in cloud, in the dark, tired, a man goes off his bearing, and how far he goes
   before he knows is his eyes and his head.

   FEET AND LEGS. Blisters from the miles, wet ground and the pace; the strain of a heavy load on a steep
   descent, and what two weeks of it do to bone. An injury is a chance, but it is one he made: tired, heavy,
   fast, downhill, in the dark.

   HIS WILL. At every checkpoint the staff ask whether he is carrying on. What the day has done to him — the
   cold, his feet, the dark, being lost, being spent — weighs against his drive and his nerve, and on the day
   it weighs more he hands in his number.

   THE CLOCK. Every leg has its time, set the way staff set times: what a man who meets the standard does
   over that ground on a fair day. The long drag's is twenty hours, as it always is. The time does not care
   about the weather.

   THE WOODS are eight checkpoints by night in close country inside a window, each found or not by a search in
   the dark, and the patrol, which the staff mark on what he does. THE RUN is three nights in front of a
   hunter force, and THE QUESTIONING thirty-six hours, hour by hour, against how much of him the run left.
   Being caught is not failing; talking is.

   Pure: no rendering, no DOM, and nothing it does is drawn — it returns figures and a trace. selection.js
   runs a course week by week with it; wing-ui.js draws the traces. Nothing here is a claim about any real
   selection course, its routes or its standards. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>{const p=Math.pow(10,n||0);return Math.round(v*p)/p;};
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function gauss(r     ){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*CinderDMath.ln(u))*CinderDMath.cos(2*Math.PI*v);}
const hm=(min     )=>{const m=Math.max(0,Math.round(min));return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};
const clock=(hours     )=>{const h=((hours%24)+24)%24;return String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0');};
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];

const COURSE     ={
 /* The body. Aerobic ceiling and build from his fitness and his talent; how much of the ceiling he holds
    for `h` hours is f0 − k·ln(1+h), both better in a man with more endurance; how near that he drives
    himself is his drive. */
 body:{vo2:[40,28],mass:[62,26],hold:{f0:[.72,.1],k:[.1,-.035]},effort:[.9,.12]},
 kit:{rifle:4.5},
 /* The ground: Pandolf's terrain factor (η), the fastest it can be crossed as a share of a fast walk
    (`foot`), how hard it is on ankles and knees (`rough`), how wet it keeps his feet (`wet`), how hard a
    bearing is to hold over it (`nav`). */
 ground:{
  road:{label:'road',eta:1.0,foot:1.05,rough:.05,wet:0,nav:.1},
  track:{label:'track',eta:1.1,foot:1,rough:.15,wet:.1,nav:.3},
  moor:{label:'open moor',eta:1.6,foot:.8,rough:.5,wet:.5,nav:1},
  tussock:{label:'tussock grass',eta:1.9,foot:.7,rough:.7,wet:.6,nav:1},
  bog:{label:'bog',eta:2.1,foot:.62,rough:.6,wet:1,nav:.9},
  heather:{label:'heather',eta:1.7,foot:.75,rough:.5,wet:.3,nav:.8},
  scree:{label:'scree',eta:1.8,foot:.6,rough:1,wet:.1,nav:.5},
  forest:{label:'forest',eta:1.4,foot:.8,rough:.4,wet:.3,nav:1.2},
  snow:{label:'snow',eta:2.2,foot:.65,rough:.6,wet:.7,nav:1.1}
 },
 /* Walking: the fastest a man will move over open ground with a bergen on — a fast walk, a jog on the flat
    and the descents — is his own legs, 1.75 m/s and up to .7 more in a quick man; what a descent takes off
    it per percent; the dark, the cloud, and a gale in his face on the tops. */
 walk:{fast:1.75,quick:.7,run:.35,downhill:.03,night:.72,nightTrack:.9,mist:.9,gale:6,galeLoss:.02,floor:.3},
 /* Heat. Conductance of his clothing (W/K) dressed up and stripped off, what wind (per m/s, his own pace
    included) and wet do to it, how far his skin sits from his core towards the air — less when he is
    working warm and the blood is at the skin, more when he is cold and it is not — the most sweat can shed
    (W) in dry air, and the core temperatures at which the staff take a man off. */
 heat:{dressed:7,stripped:26,wind:.05,wet:.6,skinWarm:.3,skinCold:.55,sweat:1000,humid:.65,shiver:250,shiverMax:350,hot:40,cold:35,
  /* ...and where a man starts easing off because he is too hot: 38.6°, later in a driven man. */
  ease:38.6,easeDrive:.7},
 /* Feet, legs and bone. Per kilometre. */
 feet:{rate:.0035,heal:.75},
 injury:{acute:.0006,descent:2.5,night:1.6,overuse:.0004,strainFrom:1.2,strain:.009},
 /* Navigation: errors per kilometre on difficult ground in clear daylight, and what cloud and dark do to it. */
 nav:{rate:.012,mist:3,night:2.5,detour:[.4,1.6]},
 /* Will: what he has against what the day has done to him. */
 will:{base:.5,drive:.5,nerve:.25,decorated:.05,mood:.06,
  /* How bad it is, which is how bad it has been lately: what the day does to him per hour, fading over
     `fade` hours once it stops — a man who was frozen on the tops and is warm in the valley feels better.
     Working harder than about half his ceiling; cold (per degree under 36.5°); heat (per degree over 38.5°);
     his feet, once the blisters are more than a nuisance; wet and wind together; the dark; being lost; being
     so far behind the time that he can feel it (per tenth behind); and the shock of finding he has been
     walking the wrong way. Overnight, sleep and food take most of what is left away. */
  work:.15,easy:.55,cold:.4,hot:.2,feet:.12,feetFrom:.35,wet:.025,dark:.025,lost:.15,behind:.06,shock:.06,fade:5,night:.4},
 /* The weeks in order, for setting the times: the man the standard describes walks them as the men do,
    tired from the day before, with the weekend between. */
 sequence:[['H1','H2','H3','H4'],['T1','T2','T3','DRAG']],weekend:2,
 /* Overnight: how much of today's work is still in his legs tomorrow. */
 recovery:{keep:[.45,-.15],add:[.5,-.2]},
 /* Daylight, by season: sunrise and sunset. */
 daylight:{deepwinter:[8.2,16.2],thaw:[6.6,18.6],summer:[4.9,21.4],burning:[6.4,19.6],earlywinter:[7.4,17.2]},
 /* The weather, by season: temperature (mean, spread), wind, the chance of rain, of cloud on the tops, and
    whether the tops are under snow. */
 weather:{
  deepwinter:{t:[-1,4],wind:[9,5],rain:.45,mist:.45,snow:.6},
  thaw:{t:[6,3],wind:[8,4],rain:.6,mist:.4,snow:.05},
  summer:{t:[19,6],wind:[5,3],rain:.2,mist:.15,snow:0},
  burning:{t:[14,5],wind:[6,3],rain:.3,mist:.25,snow:0},
  earlywinter:{t:[3,4],wind:[9,4],rain:.45,mist:.4,snow:.3}
 },
 /* The man the times are set by: what the standard asks, on a fair day. */
 reference:{physical:.46,fieldcraft:.52,observation:.5,composure:.5,discipline:.5,drive:.55,nerve:.55,wits:.55,mass:76},
 fair:{t:10,wind:4,rain:0,mist:0,snow:0,humid:.6},
 /* The legs. Distance (km), checkpoints, climb per stage (m), the bergen (kg), when it starts (hour), and the
    ground the tops, the slopes and the way round are made of. `std` fixes a time; otherwise it is the
    reference man's. `cut` is how far behind his time a man may be at a checkpoint before the staff stop
    him. */
 legs:{
  H1:{label:'The ridge',km:24,stages:4,climb:300,bergen:20,start:7.5,tops:['moor','heather'],round:'track',note:'Up the ridge, along it, down the far side and back the same way.'},
  H2:{label:'Point to point',km:22,stages:5,climb:220,bergen:20,start:15.5,tops:['moor','tussock','bog'],round:'track',note:'Starting in the afternoon and finishing in the dark, checkpoint to checkpoint across the open moor.'},
  H3:{label:'The horseshoe',km:26,stages:5,climb:260,bergen:22,start:7,tops:['heather','scree','moor'],round:'track',note:'Round the head of the valley over every top on it.'},
  H4:{label:'The long valley',km:28,stages:5,climb:240,bergen:22,start:6.5,tops:['tussock','moor','bog'],round:'track',note:'The length of the valley and out over the watershed at the end.'},
  T1:{label:'Test week, the first day',km:30,stages:6,climb:240,bergen:23,start:6,tops:['moor','tussock'],round:'track',note:'Thirty kilometres, and the weight going up.'},
  T2:{label:'Test week, the second day',km:32,stages:6,climb:250,bergen:25,start:6,tops:['heather','bog','moor'],round:'track',note:'Thirty-two, with the full bergen.'},
  T3:{label:'Test week, the third day',km:28,stages:6,climb:270,bergen:25,start:6,tops:['scree','moor','heather'],round:'track',note:'Shorter, steeper, and on legs that have done the two before.'},
  DRAG:{label:'The long drag',km:64,stages:9,climb:260,bergen:25,start:19,std:20*60,tops:['moor','tussock','bog','heather'],round:'track',
   note:'Sixty-four kilometres with twenty-five kilos, starting at night, inside twenty hours.'}
 },
 slack:1.0,cut:1.35,
 /* The woods: eight checkpoints by night in close country, a window, and how long a man searches for one
    before he gives it up. Found six, in the window, and marked sound on the patrol, he has passed it. */
 woods:{checkpoints:8,km:[1,2],window:1.15,search:35,need:6,sight:[14,22],error:[20,70],sweep:40,patrol:.47,start:21},
 /* The run: three nights, a rendezvous each, the hunter force thicker each night. */
 run:{nights:3,km:[11,15],detect:.022,thicker:.35,rain:.7,road:3,escape:.45},
 /* The questioning: thirty-six hours; a session every two and a half; what each asks of him. */
 /* What he holds at the start (more with composure and nerve, less for the sleep the run took and the course
    still in his legs), what each hour of it wears away, and how hard a session bites: on how little is left
    of him, cubed — a man holds until suddenly he does not — and on how far short he is of what that session
    tests, squared. Most men who reach it hold. */
 questioning:{hours:36,every:2.5,hold:[.6,.4],sleep:.15,tired:.1,wear:.006,debt:.006,bite:.45,
  kinds:{hard:{label:'shouted at, threatened',pressure:.55,by:'composure'},soft:{label:'a friendly one, with tea',pressure:.45,by:'discipline'},
   trick:{label:'a form to sign, a casual question',pressure:.6,by:'wits'},games:{label:'told his mates have talked',pressure:.5,by:'nerve'}}},
 version:1
};
C.wingCourseModel=COURSE;

/* ---- the man ------------------------------------------------------------------------------------------- */

function talentFor(man     ){
 const T=root.CinderTalent;
 if(!T)return null;
 return T.make(man.portraitKey||man.key||man.name);
}
/* His body. `what` is selection's reading of him (selection.js whatOfSoldier, or the depot's aptitude):
   his physical is the level, his talent the shape of it. */
function bodyOf(man     ){
 const t=talentFor(man),a=t?t.attr:null;
 const w=man.what||{};
 const phys=w.physical??.5;
 const mean=a?(a.endurance+a.strength+a.speed)/3:.5;
 const B=COURSE.body;
 const aer=clamp(phys+(a?(a.endurance-mean)*.7:0),.02,.99);
 const str=clamp(phys+(a?(a.strength-mean)*.7:0),.02,.99);
 const spd=clamp(phys+(a?(a.speed-mean)*.7:0),.02,.99);
 const build=(hash((man.key||man.name)+':build')%1000)/1000;
 const feet=(hash((man.key||man.name)+':feet')%1000)/1000;
 return{
  aer,str,spd,feet,
  mass:man.mass||round(B.mass[0]+B.mass[1]*(.55*str+.45*build),1),
  vo2:round(B.vo2[0]+B.vo2[1]*aer,1),
  f0:B.hold.f0[0]+B.hold.f0[1]*aer,k:B.hold.k[0]+B.hold.k[1]*aer,
  drive:a?a.drive:.5,nerve:a?a.nerve:.5,wits:a?a.wits:.5,eyes:a?a.eyes:.5,
  fc:w.fieldcraft??.45,obs:w.observation??.45,comp:w.composure??.45,disc:w.discipline??.45
 };
}
function referenceBody(){
 const R=COURSE.reference,B=COURSE.body;
 return{aer:R.physical,str:R.physical,spd:R.physical,feet:.5,mass:R.mass,vo2:B.vo2[0]+B.vo2[1]*R.physical,
  f0:B.hold.f0[0]+B.hold.f0[1]*R.physical,k:B.hold.k[0]+B.hold.k[1]*R.physical,
  drive:R.drive,nerve:R.nerve,wits:R.wits,eyes:.55,fc:R.fieldcraft,obs:R.observation,comp:R.composure,disc:R.discipline};
}
C.wingBody=bodyOf;

/* ---- walking --------------------------------------------------------------------------------------------- */

/* Metabolic power (W) to carry load L at speed V (m/s) up grade G (%) over ground η, for a man of mass W. */
function pandolf(W     ,L     ,V     ,G     ,eta     ){
 const base=1.5*W+2*(W+L)*(L/W)*(L/W);
 const down=G<0?clamp(1-.045*(-G)+.0015*G*G,.6,1):1;
 return base+eta*(W+L)*(1.5*V*V*down+.35*V*Math.max(0,G));
}
/* The speed a power will carry him at, from the same equation. */
function speedFor(P     ,W     ,L     ,G     ,eta     ){
 const base=1.5*W+2*(W+L)*(L/W)*(L/W);
 const down=G<0?clamp(1-.045*(-G)+.0015*G*G,.6,1):1;
 const a=1.5*eta*(W+L)*down,b=.35*eta*(W+L)*Math.max(0,G),c=base-P;
 if(c>=0)return 0;
 return(-b+Math.sqrt(b*b-4*a*c))/(2*a);
}
/* The fastest the ground lets him go, whatever he has in him. */
function capFor(ground     ,G     ,dark     ,mist     ,b     ,wind     ){
 const K=COURSE.walk;
 const fast=K.fast+K.quick*(b?b.spd:.5);
 const flat=ground.eta<=1.1&&Math.abs(G)<=3;
 let v=(flat?fast+K.run:fast)*ground.foot;
 if(G<0)v=Math.min(v,(fast-K.downhill*(-G))*ground.foot);
 if(dark)v*=ground.eta<=1.1?K.nightTrack:K.night;
 if(mist)v*=K.mist;
 if(wind)v*=clamp(1-K.galeLoss*Math.max(0,wind-K.gale),.6,1);
 return Math.max(K.floor,v);
}
function darkAt(season     ,hour     ){
 const d=COURSE.daylight[season]||[6,18];
 const h=((hour%24)+24)%24;
 return h<d[0]||h>d[1];
}

/* ---- the ground and the day ------------------------------------------------------------------------- */

/* One leg, as it is on this course: the same for every man on it. The checkpoints are on the tops; each
   stage is the straight line to the next — up, across, down, over whatever is in the way — or the longer way
   by the paths and the track, which climbs nearly as much and is better going. Which is quicker depends on
   the ground and on the man. */
function legOf(key     ,seed     ,season     ){
 const L=COURSE.legs[key];
 const r=rngFrom(hash(seed+':leg:'+key));
 const wx=COURSE.weather[season]||COURSE.weather.summer;
 const snowTops=r()<wx.snow;
 const per=L.km/L.stages;
 const stages=[];
 for(let i=0;i<L.stages;i++){
  const km=per*(.8+r()*.4);
  const climb=Math.round(L.climb*(.6+r()*.8));
  const up=km*(.35+r()*.15),down=km*(.25+r()*.15),top=Math.max(.3,km-up-down);
  const topGround=snowTops?'snow':L.tops[Math.floor(r()*L.tops.length)];
  const slope=L.tops[Math.floor(r()*L.tops.length)];
  const long=1.3+r()*.4,rClimb=climb*(.85+r()*.1);
  stages.push({
   d:[{km:round(up,2),g:round(climb/(up*10),1),ground:slope,top:false},{km:round(top,2),g:round((r()-.5)*4,1),ground:topGround,top:true},
      {km:round(down,2),g:round(-climb/(down*10),1),ground:slope==='scree'?'scree':slope,top:false}],
   r:[{km:round(up*long,2),g:round(rClimb/(up*long*10),1),ground:L.round,top:false},{km:round(top,2),g:0,ground:topGround,top:true},
      {km:round(down*long,2),g:round(-rClimb/(down*long*10),1),ground:L.round,top:false}]
  });
 }
 return{key,label:L.label,note:L.note,bergen:L.bergen,start:L.start,km:L.km,stages,std:L.std||null,seed,season};
}
/* The day's weather: one for the whole course, as a day on the hill is one day. */
function weatherOf(seed     ,key     ,season     ){
 const W=COURSE.weather[season]||COURSE.weather.summer;
 const r=rngFrom(hash(seed+':wx:'+key));
 const t=round(W.t[0]+gauss(r)*W.t[1],1);
 const wind=round(clamp(W.wind[0]+gauss(r)*W.wind[1],0,26),1);
 const rain=r()<W.rain?round(.4+r()*.6,2):0;
 const mist=r()<W.mist?1:0;
 const humid=round(clamp(.55+(rain?.3:0)+(r()-.5)*.2,.3,.98),2);
 return{t,wind,rain,mist,humid,season};
}
function describeWeather(wx     ){
 const bits=[];
 bits.push(wx.t<=0?'freezing, '+wx.t+'°':wx.t>=24?'hot, '+wx.t+'°':wx.t+'°');
 if(wx.wind>=14)bits.push('a gale on the tops');else if(wx.wind>=9)bits.push('a strong wind');
 if(wx.rain)bits.push(wx.rain>.75?'heavy rain':'rain');
 if(wx.mist)bits.push('cloud down on the tops');
 return bits.join(', ');
}

/* ---- one man, one leg ------------------------------------------------------------------------------- */

/* What he thinks each way to the next checkpoint will cost him: worked out the way he would, from his own
   pace, and as well as his head for ground allows. */
function guessStage(b     ,stage     ,L     ,wx     ,R     ,r     ,ideal     ){
 const out     ={};
 for(const k of['d','r']){
  let s=0;
  for(const seg of stage[k]){
   const g=COURSE.ground[seg.ground]||COURSE.ground.moor;
   const P=b.vo2*b.mass/1000*348*(b.f0-b.k*.7)*(1-.3*R);
   const v=Math.min(Math.max(speedFor(P,b.mass,L,seg.g,g.eta),COURSE.walk.floor),capFor(g,seg.g,false,seg.top&&wx.mist,b,seg.top?wx.wind:0));
   s+=seg.km*1000/v;
  }
  out[k]=ideal?s:s*CinderDMath.exp(gauss(r)*.3*(1.1-b.fc));
 }
 return out;
}

/* The whole of one leg for one man. `st` is what the course has left in him so far (residual tiredness,
   feet, strain, misery); it is updated. Returns his time, his figures, and the trace wing-ui draws. */
function walkLeg(b     ,leg     ,wx     ,st     ,r     ,opts     ){
 opts=opts||{};
 const K     =COURSE,H=K.heat,J=K.injury,V=K.will;
 const ideal=!!opts.ideal;
 const L=leg.bergen+K.kit.rifle,W=b.mass;
 const Pmax=b.vo2*W/1000*348;
 const effort=K.body.effort[0]+K.body.effort[1]*b.drive;
 const will=V.base+V.drive*b.drive+V.nerve*b.nerve+(opts.decorated?V.decorated:0)+(ideal?0:gauss(r)*V.mood);
 const std=opts.std||null;
 let t=0,km=0,Tc=37,M=st.M||0,B=st.B||0,Sm=st.Sm||0,R=st.R||0,work=0,lostKm=0;
 let peakT=37,lowT=37;
 const splits=[[0,0,0,370]],choices       =[],lost       =[],notes=[];
 const end     =(left     ,line     )=>({t,km,left,line,splits,choices,lost,peakT,lowT,work,lostKm});
 for(let si=0;si<leg.stages.length;si++){
  const stage=leg.stages[si];
  const guess     =guessStage(b,stage,L,wx,R,r,ideal);
  const way=guess.r<guess.d?'r':'d';
  const stageKm=stage[way].reduce((n     ,x     )=>n+x.km,0);let stageDone=0;
  choices.push(way);
  for(const seg of stage[way]){
   const g=K.ground[seg.ground]||K.ground.moor;
   let left=seg.km;
   while(left>1e-6){
    const dk=Math.min(.5,left);left-=dk;stageDone+=dk;
    const hour=leg.start+t/3600;
    const dark=darkAt(wx.season,hour),mist=seg.top&&wx.mist;
    const tiredNow=1-(b.f0-b.k*CinderDMath.ln(1+t/3600))/b.f0+R;
    /* Off his bearing: on the tops in cloud, in the dark, on ground with nothing to hold a bearing on. */
    let extra=0;
    const lam=K.nav.rate*g.nav*(mist?K.nav.mist:1)*(dark?K.nav.night:1)*(1.25-b.fc)*(1.15-.3*b.obs)*(1+.8*tiredNow);
    /* The man the times are set by makes the mistakes an ordinary man makes, on average: the time allows for
       the dark and the cloud. */
    if(opts.reference)extra=lam*dk*(K.nav.detour[0]+K.nav.detour[1]/2)*(1.3-.5*b.obs-.3*b.wits)*(mist||dark?1.5:1);
    else if(!ideal){
     if(r()<1-CinderDMath.exp(-lam*dk)){
      extra=round((K.nav.detour[0]+r()*K.nav.detour[1])*(1.3-.5*b.obs-.3*b.wits)*(mist||dark?1.5:1),2);
      lost.push([si,extra,dark?1:0,mist?1:0]);lostKm+=extra;
      M+=V.shock;
     }
    }
    const pieceKm=dk+extra;
    /* How hard he goes: what he can hold at this hour, what is left of him, his feet, and whether he is too hot. */
    const hold=Math.max(.2,b.f0-b.k*CinderDMath.ln(1+t/3600));
    const tol=H.ease+H.easeDrive*b.drive;
    const ease=Tc>tol?clamp(1-(Tc-tol)*1.5,.5,1):1;
    const P=Pmax*hold*effort*(1-.3*clamp(R,0,1))*(1-.12*B)*ease;
    const G=extra?seg.g*dk/pieceKm:seg.g;
    let v=speedFor(P,W,L,G,g.eta);
    v=clamp(v,K.walk.floor,capFor(g,G,dark,mist,b,seg.top?wx.wind:0));
    const dt=pieceKm*1000/v;
    const Mw=pandolf(W,L,v,G,g.eta);
    work+=Mw*dt;
    /* Heat. He dresses for it at the checkpoints and on the move, between all his layers and his shirt. */
    const wet=Math.max(wx.rain,g.wet*.5);
    const air=wx.t-(seg.top?2:0),wind=seg.top?wx.wind:wx.wind*.55;
    const Hp=Mw*.78;
    const Tskin=Tc-(Tc-air)*(Tc>=37.2?H.skinWarm:H.skinCold);
    const kMul=(1+H.wind*(wind+v))*(1+H.wet*wet);
    const lo=H.dressed*kMul,hi=H.stripped*kMul;
    const gap=Math.max(.5,Tskin-air);
    const K_=clamp((Hp-100)/gap,lo,hi);
    const dry=gap*K_;
    const shiver=Tc<36.6?Math.min(H.shiverMax,(36.6-Tc)*H.shiver):0;
    const sweatMax=H.sweat*(1-H.humid*wx.humid);
    const sweat=Tc>=37?clamp(Hp+shiver-dry,0,sweatMax):0;
    Tc+=(Hp+shiver-dry-sweat)*dt/(W*3470);
    Tc=clamp(Tc,30,42.5);
    peakT=Math.max(peakT,Tc);lowT=Math.min(lowT,Tc);
    /* Feet. */
    B=clamp(B+pieceKm*K.feet.rate*(1+wet)*Math.pow(v/1.4,1.5)*(1.3-.6*b.feet),0,1);
    /* Legs and bone: the strain of the weeks, and the chance of a bad step now. */
    const load=(W+L)/W;
    Sm+=pieceKm*load*load*J.strain*(1.3-b.str);
    t+=dt;km+=dk;
    const hours=dt/3600;
    const frac=(si+stageDone/stageKm)/leg.stages.length;
    const behind=std&&frac>.05?Math.max(0,t/60/(std*frac)-1):0;
    const rate=V.work*Math.max(0,Mw/Pmax-V.easy)+V.cold*Math.max(0,36.5-Tc)+V.hot*Math.max(0,Tc-38.5)+V.feet*Math.max(0,B-V.feetFrom)
     +V.wet*wet*(1+wind/10)+V.dark*(dark?1:0)+V.lost*(extra?1:0)+V.behind*behind*10;
    M=M*CinderDMath.exp(-hours/V.fade)+rate*V.fade*(1-CinderDMath.exp(-hours/V.fade));
    if(!ideal){
     const desc=G<0?-G/15:0;
     const lamA=J.acute*g.rough*(1+J.descent*desc)*load*load*(1.5-b.str)*(1+1.2*tiredNow)*(dark?J.night:1)*(v/1.3);
     const lamO=J.overuse*Math.max(0,Sm-J.strainFrom)*(1.4-b.str);
     if(r()<1-CinderDMath.exp(-(lamA+lamO)*pieceKm)){
      const where=G<-4?'on the descent':seg.ground==='scree'?'on the scree':seg.top?'on the tops':'on the climb';
      const acute=r()<lamA/(lamA+lamO);
      const line=acute?(G<-4?(r()<.5?'Turned an ankle '+where:'His knee went '+where):seg.ground==='scree'?'Fell '+where+' and broke a wrist':'Went over on '+(K.ground[seg.ground]||{label:'the ground'}).label+' '+where+' and could not go on')
       :(L>=27&&b.str<.5?'His back went under the bergen':r()<.6?'A stress fracture of the shin, '+round(km,0)+' km in':'His hip, which had been going for a week');
      st.M=M;st.B=B;st.Sm=Sm;
      return end('INJURED',line+(dark?', in the dark':'')+'.');
     }
     if(Tc>=H.hot){st.M=M;st.B=B;st.Sm=Sm;return end('INJURED','Collapsed with heat '+where2(seg,G)+', core '+round(Tc,1)+'°, '+round(km,1)+' km in. The staff had him off the hill in minutes.');}
     if(Tc<=H.cold){st.M=M;st.B=B;st.Sm=Sm;return end('INJURED','Hypothermic '+where2(seg,G)+' at '+clock(leg.start+t/3600)+', core '+round(Tc,1)+'°: the staff took him off.');}
    }
   }
  }
  /* The checkpoint. */
  const at=Math.round(t/60);
  splits.push([si+1,at,round(km,2),Math.round(Tc*10)]);
  if(!ideal){
   /* The staff stop a man so far behind the time he cannot make it. */
   if(std&&si<leg.stages.length-1&&t/60>std*((si+1)/leg.stages.length)*K.cut){
    st.M=M;st.B=B;st.Sm=Sm;
    return end('OUT OF TIME','Stopped at the '+ORD[si]+' checkpoint at '+hm(t/60)+', '+round(km,1)+' km in: too far behind the time to make it.');
   }
   if(si<leg.stages.length-1&&M>will){
    st.M=M;st.B=B;st.Sm=Sm;
    const why=[];
    if(lowT<36.2)why.push('cold to the bone');
    if(B>.55)why.push('his feet in ribbons');
    if(wx.rain)why.push('soaked');
    if(darkAt(wx.season,leg.start+t/3600))why.push('in the dark');
    if(lost.length)why.push('after a bad night with the map');
    return end('WITHDREW','Handed in his number at the '+ORD[si]+' checkpoint, '+round(km,1)+' km in, at '+clock(leg.start+t/3600)+(why.length?' — '+why.slice(0,2).join(', '):'')+'.');
   }
  }
 }
 st.M=M;st.B=B;st.Sm=Sm;
 return end(null,null);
}
function where2(seg     ,G     ){return G<-4?'on the descent':seg.top?'on the tops':'on the climb';}

/* The time for a leg: what the man the standard describes does over it on a fair day, at that point in the
   course — the fourth day of the hills on legs that have done three. Worked out for the whole of a course's
   ground at once and kept. */
const STD=new Map();
function standardFor(leg     ){
 if(leg.std)return leg.std;
 const id=leg.seed+':'+leg.season;
 let row=STD.get(id);
 if(!row){
  row={};
  const b=referenceBody(),st={R:0,B:0,Sm:0,M:0};
  COURSE.sequence.forEach((keys     ,w     )=>{
   if(w)for(let n=0;n<COURSE.weekend;n++)overnight(b,st,0,0);
   for(const key of keys){
    const l=legOf(key,leg.seed,leg.season);
    const out=walkLeg(b,l,{...COURSE.fair,season:leg.season},st,rngFrom(1),{ideal:true,reference:true});
    overnight(b,st,out.work,out.t/3600);
    row[key]=Math.ceil(out.t/60*COURSE.slack/5)*5;
   }
  });
  if(STD.size>64)STD.delete(STD.keys().next().value);
  STD.set(id,row);
 }
 return row[leg.key];
}
/* Days off: the weekend between the weeks. */
function rest(man     ,nights     ){
 const b=man.body||(man.body=bodyOf(man));
 const st=man.sim||(man.sim={R:clamp((man.fatigue||0)*.6,0,.6),B:0,Sm:0,M:0});
 for(let n=0;n<nights;n++)overnight(b,st,0,0);
}

/* Overnight: what is still in his legs in the morning, his feet, his misery. */
function overnight(b     ,st     ,work     ,hours     ){
 const R=COURSE.recovery;
 const load=clamp(work/(b.vo2*b.mass/1000*348*3600*8),0,2);
 st.R=clamp((st.R||0)*(R.keep[0]+R.keep[1]*b.aer)+load*(R.add[0]+R.add[1]*b.aer),0,1);
 st.B=clamp((st.B||0)*COURSE.feet.heal,0,1);
 st.M=(st.M||0)*COURSE.will.night;
}

/* One leg for one man: walked, judged against the clock, and written up in figures. */
function runLeg(man     ,leg     ,wx     ,r     ,opts     ){
 const b=man.body||(man.body=bodyOf(man));
 const st=man.sim||(man.sim={R:clamp((man.fatigue||0)*.6,0,.6),B:0,Sm:0,M:0});
 const std=standardFor(leg);
 const out=walkLeg(b,leg,wx,st,r,{std,decorated:opts&&opts.decorated});
 overnight(b,st,out.work,out.t/3600);
 const min=out.t/60;
 const trace={leg:leg.key,std,time:out.left?null:Math.round(min),km:round(out.km,1),splits:out.splits,choices:out.choices.join(''),
  lost:out.lost,peak:round(out.peakT,1),low:round(out.lowT,1),feet:round(st.B,2),tired:round(st.R,2)};
 if(out.left)return{ok:false,left:out.left,line:out.line,trace};
 const ok=min<=std;
 const round_=out.choices.filter((x     )=>x==='r').length;
 const bits=[];
 bits.push(leg.km+' km with '+leg.bergen+' kg in '+hm(min)+' against '+hm(std));
 if(out.lost.length){const k=out.lost.reduce((n     ,x     )=>n+x[1],0);bits.push(out.lost.length===1?'went off his bearing once and walked '+round(k,1)+' km for it':'off his bearing '+out.lost.length+' times, '+round(k,1)+' km for it');}
 if(round_)bits.push(round_===out.choices.length?'round by the track every time':'round by the track '+round_+' of '+out.choices.length+' times');
 if(out.peakT>=39.2)bits.push('core '+round(out.peakT,1)+'° on the climbs');
 if(out.lowT<=36)bits.push('cold, '+round(out.lowT,1)+'° at the worst');
 if(st.B>.5)bits.push('feet badly blistered');
 const line=(ok?'Inside the time: ':'Outside the time: ')+bits.join('; ')+(ok?'.':' — returned to unit.');
 return{ok,left:ok?null:'FAILED',line,trace,margin:round((std-min)/std,3)};
}

/* ---- the woods ------------------------------------------------------------------------------------------ */

/* Eight checkpoints by night in close country. He walks each on a bearing and a pace count, arrives where he
   thinks it is, and searches; how far out he is depends on his fieldcraft and how tired he is, how long it
   takes to find from there on his eyes. A checkpoint he cannot find in his search time he gives up, and he
   has a window for the lot. Then the patrol, marked by the staff on what he does. */
function woodsFor(seed     ,season     ){
 const r=rngFrom(hash(seed+':woods'));
 const W=COURSE.woods,legs=[];
 for(let i=0;i<W.checkpoints;i++)legs.push({km:round(W.km[0]+r()*(W.km[1]-W.km[0]),2),g:round((r()-.5)*8,1)});
 return{legs,start:W.start,season};
}
function nightNav(b     ,woods     ,wx     ,st     ,r     ,ideal     ){
 const W=COURSE.woods,g=COURSE.ground.forest;
 const L=12,Wm=b.mass,Pmax=b.vo2*Wm/1000*348;
 let t=0,found=0;
 const marks=[];
 for(const leg of woods.legs){
  const tired=clamp((st.R||0)+t/3600*.04,0,1);
  const P=Pmax*.55*(1-.3*tired);
  const v=clamp(speedFor(P,Wm,L,leg.g,g.eta),COURSE.walk.floor,capFor(g,leg.g,true,false,b,0));
  t+=leg.km*1000/v;
  /* Where he arrives against where it is: a bearing and a pace count in the dark, as good as his fieldcraft
     and worse as he tires. Within sight of it he has it; further out he searches, and the further out the
     longer it takes, much longer — a man three hundred metres out is not searching, he is lost. */
  const sigma=(W.error[0]+W.error[1]*(1.1-b.fc))*(1+.4*tired);
  const err=ideal?sigma*1.2533:sigma*Math.sqrt(-2*CinderDMath.ln(Math.max(1e-6,r())));
  const sight=W.sight[0]+(W.sight[1]-W.sight[0])*b.obs;
  const search=err<=sight?0:Math.pow((err-sight)/W.sweep,2)*6;
  if(search<=W.search){found++;t+=search*60;marks.push([Math.round(err),Math.round(search),1]);}
  else{t+=W.search*60;marks.push([Math.round(err),W.search,0]);}
 }
 return{t,found,marks};
}
function runWoods(man     ,woods     ,wx     ,r     ){
 const b=man.body||(man.body=bodyOf(man));
 const st=man.sim||(man.sim={R:clamp((man.fatigue||0)*.6,0,.6),B:0,Sm:0,M:0});
 const W=COURSE.woods;
 if(woods.std==null){const ref=nightNav(referenceBody(),woods,COURSE.fair,{R:0},rngFrom(2),true);woods.std=Math.ceil(ref.t/60*W.window/5)*5;}
 const nav=nightNav(b,woods,wx,st,r,false);
 const min=nav.t/60;
 /* The patrol: what the staff see him do over the week — his drills, his alertness on stag, his admin, how he
    moves — each his own skill, read with the staff's eye. */
 const marks={drills:clamp(.5*(man.what.handling??.45)+.5*b.disc+gauss(r)*.05,0,1),stag:clamp(.6*b.obs+.4*b.disc+gauss(r)*.05,0,1),
  admin:clamp(.7*b.disc+.3*(1-(st.R||0))+gauss(r)*.05,0,1),moving:clamp(.7*b.fc+.3*b.obs+gauss(r)*.05,0,1)};
 const patrol=(marks.drills+marks.stag+marks.admin+marks.moving)/4;
 const worst=Object.entries(marks).sort((x,y)=>x[1]-y[1])[0][0];
 const words     ={drills:'slow on his drills',stag:'not alert on stag',admin:'his admin let him down',moving:'noisy moving'};
 const navOk=nav.found>=W.need&&min<=woods.std;
 const ok=navOk&&patrol>=W.patrol;
 st.R=clamp((st.R||0)*.8+.05,0,1);st.M=(st.M||0)*.6;
 const line=('Night navigation: '+nav.found+' of '+W.checkpoints+' checkpoints in '+hm(min)+' against '+hm(woods.std)+
  (navOk?'':nav.found<W.need?' — not enough found':' — outside the window')+
  '; the patrol, marked '+Math.round(patrol*10)+' of 10'+(patrol<W.patrol?' — '+words[worst]:'')+'.')+(ok?'':' Returned to unit.');
 return{ok,left:ok?null:'FAILED',line,trace:{leg:'WOODS',std:woods.std,time:Math.round(min),found:nav.found,marks:nav.marks,patrol:round(patrol,2)},margin:round(patrol-W.patrol,3)};
}


/* ---- the run and the questioning -------------------------------------------------------------------- */

/* Three nights in front of a hunter force, a rendezvous each. Each kilometre is a chance of being seen: less
   in a man who moves well and sees them first, more in a tired one, less in rain; a man without the
   discipline to stay off the tracks when he is tired goes faster and is seen more. Seen, his legs and his
   head may still get him away. */
function runEvasion(man     ,wx     ,r     ){
 const b=man.body||(man.body=bodyOf(man));
 const st=man.sim||(man.sim={R:0,B:0,Sm:0,M:0});
 const E=COURSE.run;
 let caught=0,km=0,roads=0;
 for(let n=1;n<=E.nights&&!caught;n++){
  const legKm=E.km[0]+r()*(E.km[1]-E.km[0]);
  const tired=clamp((st.R||0)+.12*n,0,1);
  const road=clamp(.6-b.disc+tired*.4,0,.8);
  for(let k=0;k<legKm;k++){
   const onRoad=r()<road;if(onRoad)roads++;
   const lam=E.detect*(1+E.thicker*(n-1))*(1.25-b.fc)*(1.2-.4*b.obs)*(1+tired)*(wx.rain?E.rain:1)*(onRoad?E.road:1);
   km++;
   if(r()<lam){
    if(r()<E.escape*(.5*b.spd+.5*b.fc)*(1-.5*tired))continue;
    caught=n;break;
   }
  }
 }
 const debt=caught?.35+.2*caught:.95;
 return{caught,km,roads,debt,line:caught?'Caught on the '+ORD[caught-1]+' night, '+km+' km out'+(roads>3?', on a track he should not have been on':'')+'.':'Three nights, '+km+' km, and every rendezvous made without the hunter force laying a hand on him.'};
}
/* Thirty-six hours. Between sessions, hooded, in stress positions, the noise: it wears him down, faster the
   less sleep the run left him. Each session asks something, and how well he holds depends on what it asks
   and what is left of him. He passes if, at the end, they have had his number, rank, name and date of birth
   and nothing else. */
function runQuestioning(man     ,evasion     ,r     ){
 const b=man.body||(man.body=bodyOf(man));
 const st=man.sim||(man.sim={R:0,B:0,Sm:0,M:0});
 const Q     =COURSE.questioning;
 const kinds=Object.keys(Q.kinds);
 let res=clamp(Q.hold[0]+Q.hold[1]*(.6*b.comp+.4*b.nerve)-Q.sleep*evasion.debt-Q.tired*(st.R||0),.1,1);
 const trace=[];
 for(let h=1;h<=Q.hours;h++){
  res-=(Q.wear+Q.debt*evasion.debt)*(1.2-b.comp);
  if(h%Q.every<1){
   const kind=kinds[Math.floor(r()*kinds.length)],K=Q.kinds[kind];
   const skill=K.by==='composure'?b.comp:K.by==='discipline'?b.disc:K.by==='wits'?.5*b.wits+.5*b.disc:b.nerve;
   const p=clamp(Q.bite*K.pressure*Math.pow(1-clamp(res,0,1),3)*Math.pow(Math.max(0,1.15-skill),2),0,.6);
   trace.push([h,kind,round(res,2)]);
   if(r()<p){
    return{ok:false,hour:h,kind,line:'At the '+ordinalHour(h)+' hour of the questioning — '+K.label+' — he gave them more than the big four.',trace};
   }
  }
 }
 return{ok:true,hour:Q.hours,line:'Thirty-six hours of questioning: the big four and nothing else'+(res<.4?', at the end with very little left.':'.'),trace};
}
function ordinalHour(h     ){const s=['th','st','nd','rd'],v=h%100;return h+(s[(v-20)%10]||s[v]||s[0]);}
function runFinal(man     ,wx     ,r     ){
 const ev=runEvasion(man,wx,r);
 const q=runQuestioning(man,ev,r);
 return{ok:q.ok,left:q.ok?null:'FAILED',line:ev.line+' '+q.line+(q.ok?'':' Returned to unit.'),trace:{leg:'RUN',caught:ev.caught,km:ev.km,hour:q.hour,kind:q.kind||null,sessions:q.trace}};
}

C.wingCourse={rest,legOf,weatherOf,describeWeather,runLeg,woodsFor,runWoods,runFinal,standardFor,bodyOf,pandolf,speedFor,referenceBody,walkLeg};

if(typeof module!=='undefined'&&module.exports)module.exports=COURSE;
})(typeof globalThis!=='undefined'?globalThis:this);
