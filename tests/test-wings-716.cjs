/* Wings 7.16, the first flight: shapes and directions, piece by piece. W1: the air to 200 km and the battle's wind in it; the weight
   on a flat map; the rigid body and its step (energy and angular momentum held, the attitude exact for a held rate); the
   frame turned only at the edge; a glider flown by its parts (its phugoid and its short period); the parts, effects and
   marks; the same bits twice. W2: a panel through 360 degrees (its curve, its C_Lmax, its hysteresis, a thin section's
   break against a thick one's, a pitch down that keeps its flow on, the plate's own drag); the stall speed, clean and with
   flaps, and full flap with no jump through its negative stall; full aileron's roll and its adverse yaw, the ailerons
   against Prandtl's lifting line; the derivatives from the panels against the rules of thumb; the spin, its drill and no
   drill, the surfaces past the stall, the fin's shadow across 90 degrees of sideslip, the departure criteria against the
   flight, the ailerons in the steep spin (open, measured); the float near the ground, and the downwash's ground factor the
   wing's own; the same bits twice with every state, a command that is no number, every transcendental the kit's. W2.1:
   the flat spin, launched as NACA launched its models and held in its NACA twins' band of alpha and rate (its descent
   printed against theirs, open), recovered by NACA's simultaneous reversal, the stick forward raising its rate, the
   ailerons giving NACA's outcomes for a fuselage-loaded fighter (by a mechanism that is not NACA's, open), found from the
   pilot's own entry at 7 km, and flown against the first build's larger pitch inertia, which spins flatter. W3.1: a
   piston engine's power by its charge, ram lifting its full-throttle heights, a two-speed blower's aneroid, and a stand-in
   Spitfire's speeds and sawtooth against BS 543. W3.2: a propeller built from its blades against NACA's full-scale one,
   its rpm a state, governed, fixed and windmilling, the same bits twice; W3.2.1: its round shanks, by their own Reynolds
   number at NACA's own propeller speeds. A figure that is no number refused as a type or mark is registered. Each check
   prints what it measured. A few seconds.
   W3.3c to W4a: the slipstream's swing and the rudder it lends; the wheels on the brakes and a careful take-off; an
   airship's lift to its pressure height, its valves and ballast, the air it carries (Kirchhoff, Lamb), its condensers
   keeping its water; crashes found where they happen.
   node tests/test-wings-716.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const A=CinderAir,W=CinderWings,FL=CinderFlight,DM=CinderDMath,S=CinderSim.Simulation;
const PI=Math.PI,DEG=PI/180;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const g4=v=>Math.abs(v)>=1e5||(Math.abs(v)<1e-3&&v!==0)?v.toExponential(4):v.toPrecision(6);
const say=(...a)=>console.log('     '+a.join(' '));
const off=(got,want)=>Math.abs(got/want-1);

/* bodies with no parts: nothing but weight acts on them */
W.type({name:'test-mass',about:'a mass with no parts, for the checks',mass:1000,span:10,length:10,cg:[0,0,0],inertia:{Ixx:2000,Iyy:3000,Izz:4500,Ixz:0},parts:[]});
W.type({name:'test-f16-mass',about:'an F-16\'s mass and inertia (Stevens and Lewis) with no parts',mass:9299,span:9.45,length:15.03,cg:[0,0,0],
 inertia:{Ixx:12875,Iyy:75674,Izz:85552,Ixz:1331},parts:[]});
/* the glider trimmed at a height and nudged nose up, flown for secs: the record of every step */
function glide(name,H,nudge,secs,world){
 const tr=W.trimGlide(name,H),wd=world||{datum:0};
 const b=W.body(name,{n:0,e:0,d:-H,psi:0,theta:tr.theta+nudge,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});
 const rec=[];for(let i=0;i<Math.round(secs*30);i++){W.step(b,wd,1/30);rec.push({t:b.t,V:b.tas,h:-b.d,alpha:b.alpha});}
 return {tr,b,rec};
}
/* the airframe's own derivatives at its trim, from its parts: the lift's slope with alpha (N/rad), and the pitching
   moment's with alpha (N m/rad) and with the pitch rate (N m s) */
function derivs(name,H){
 const tr=W.trimGlide(name,H),b=W.body(name,{psi:0}),world={datum:H};
 const at=(al,q)=>{b.vn=tr.V*DM.cos(al);b.ve=0;b.vd=tr.V*DM.sin(al);b.q=q;const F=W.wrench(b,world);return{L:F.fx*DM.sin(al)-F.fz*DM.cos(al),M:F.my};};
 const e=1e-4,ap=at(tr.alpha+e,0),am=at(tr.alpha-e,0),qp=at(tr.alpha,e),qm=at(tr.alpha,-e);
 const La=(ap.L-am.L)/(2*e),Ma=(ap.M-am.M)/(2*e),Mq=(qp.M-qm.M)/(2*e);
 return{tr,La,Ma,Mq,R:La/(tr.m*tr.V)*(Mq/Ma)};
}
/* the times of a signal's peaks after t0, each placed by a parabola through its three samples */
function peaks(rec,key,t0){const out=[];for(let i=1;i<rec.length-1;i++){if(rec[i].t<t0)continue;const a=rec[i-1][key],c=rec[i][key],d=rec[i+1][key];
 if(c>a&&c>=d){const k=(a-d)/(2*(a-2*c+d));out.push({t:rec[i].t+k/30,v:c});}}return out;}
const period=p=>(p.at(-1).t-p[0].t)/(p.length-1);
/* half the change from each peak or trough to the next, after t0: the oscillation's size, whatever the slow drift */
function swings(rec,key,t0){const ext=[];for(let i=1;i<rec.length-1;i++){if(rec[i].t<t0)continue;const a=rec[i-1][key],c=rec[i][key],d=rec[i+1][key];if((c>a&&c>=d)||(c<a&&c<=d))ext.push(rec[i]);}
 const out=[];for(let i=1;i<ext.length;i++)out.push({t:(ext[i].t+ext[i-1].t)/2,a:Math.abs(ext[i][key]-ext[i-1][key])/2});return out;}

test('the air: the 1976 standard to 86 km and its table above, a hot day thinner',()=>{
 const rows=[['density at sea level (kg/m^3)',A.at(0).rho,1.225],['density at 11 km',A.at(11000).rho,0.3639],
  ['density at the tropopause (11 km geopotential, 11,019 m)',A.at(11019).rho,0.3639],['density at 20 km',A.at(20000).rho,0.0889],
  ['temperature at 11 km (K)',A.at(11000).T,216.65],['temperature at the tropopause',A.at(11019).T,216.65],
  ['speed of sound at sea level (m/s)',A.at(0).a,340.3],['density at 100 km',A.at(100000).rho,5.6e-7]];
 for(const [n,got,want] of rows){say(n.padEnd(58),g4(got).padStart(11),'against',String(want).padStart(7),'  '+(off(got,want)*100).toFixed(2)+' %');assert.ok(off(got,want)<.01,n);}
 /* no step where one layer meets the next, nor where the table takes over at 86 km */
 let worst=0;
 for(const H of [11000,20000,32000,47000,51000,71000]){const h=A.R_GEO*H/(A.R_GEO-H),a=A.at(h-.01),b=A.at(h+.01);worst=Math.max(worst,Math.abs(b.rho/a.rho-1),Math.abs(b.T/a.T-1));}
 {const a=A.at(A.TOP-.01),b=A.at(A.TOP+.01);worst=Math.max(worst,Math.abs(b.rho/a.rho-1),Math.abs(b.T/a.T-1));}
 say('the largest step at a layer\'s edge or at 86 km, over 2 cm:',g4(worst));assert.ok(worst<1e-5);
 let prev=Infinity;for(let h=-2000;h<=250000;h+=250){const r=A.at(h).rho;assert.ok(r<prev,'the air thins all the way up ('+h+' m)');prev=r;}
 /* a hot day: the same pressure, thinner air; the offset gone by 20 km */
 const hot=A.at(0,20),std=A.at(0);
 say('20 K hotter at sea level: density',g4(hot.rho),'against',g4(std.rho),'(ratio',(hot.rho/std.rho).toFixed(5)+', 288.15/308.15 =',(288.15/308.15).toFixed(5)+')');
 assert.equal(hot.p,std.p);assert.ok(Math.abs(hot.rho/std.rho-288.15/308.15)<1e-12);assert.equal(A.at(25000,20).T,A.at(25000).T);
});

test('the wind: the battle\'s own field low down, a plain profile above, one air with no step between',()=>{
 S.settings={mapSize:180,squads:2,mode:'skirmish',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0};
 const s=new S(4242);s.setAutoplay(true);
 const u10=Math.hypot(s.wind.x,s.wind.y),t=12.5;
 say('the battle\'s 10 m wind',u10.toFixed(2),'m/s, gust factor',s.wind.gust.toFixed(2)+'; the gust model',S.gustModel&&S.gustModel.on?'on':'off');
 /* below 100 m over the ground: the field itself, to the bit */
 for(const [x,y,agl] of [[40,60,2],[90,30,10],[150,170,60],[20,100,99]]){const z=agl+A.groundAt(s,x,y),w=A.wind(s,x,y,z,t),f=s.windAt(x,y,agl,t);
  assert.ok(w.x===f.x&&w.y===f.y&&w.z===f.z,'the field at '+agl+' m');}
 /* from 150 m over the ground: the profile, the same everywhere (no gusts aloft yet), turning clockwise as it rises, held
    above 1 km */
 const p1=A.wind(s,40,60,400+A.groundAt(s,40,60),t),p2=A.wind(s,160,20,400+A.groundAt(s,160,20),t+30),hi=A.wind(s,40,60,2000,t),top=A.wind(s,40,60,30000,t);
 assert.ok(p1.x===p2.x&&p1.y===p2.y&&p1.z===0,'one wind 400 m over the ground everywhere');
 assert.ok(hi.x===top.x&&hi.y===top.y,'held above 1 km');
 const turn=v=>DM.atan2(v.y,v.x)-DM.atan2(s.wind.y,s.wind.x);
 say('at 400 m',Math.hypot(p1.x,p1.y).toFixed(2),'m/s turned',(turn(p1)/DEG).toFixed(1),'deg; above 1 km',Math.hypot(hi.x,hi.y).toFixed(2),'m/s turned',(turn(hi)/DEG).toFixed(1),'deg (clockwise seen from above)');
 assert.ok(Math.abs(turn(hi)-A.VEER)<1e-9&&turn(p1)>0&&turn(p1)<A.VEER);
 /* climbing through the mixing from 90 to 160 m, a metre at a time: no jump */
 let jump=0,last=null;for(let agl=90;agl<=160;agl++){const w=A.wind(s,70,70,agl+A.groundAt(s,70,70),t);if(last)jump=Math.max(jump,Math.hypot(w.x-last.x,w.y-last.y,w.z-last.z));last=w;}
 say('the largest change a metre makes between 90 and 160 m:',jump.toFixed(4),'m/s');assert.ok(jump<.05*u10);
 const none=A.wind(null,0,0,10,0);assert.ok(none.x===0&&none.y===0&&none.z===0,'still air with no battle');
 /* the glider in that steady wind aloft drifts with the air: its track over the ground is its track in still air plus
    the wind's run (the wind's sign and frame, end to end; all that differs is the round Earth's lift, which goes with
    the speed over the ground) */
 /* (each starts trimmed in the air it meets: the blown one's velocity over the ground has the wind's in it) */
 const fly=world=>{const tr=W.trimGlide('glider',1300),wx=world?hi.x:0,wy=world?hi.y:0;
  const b=W.body('glider',{x:60,y:60,z:1300,angle:.7,pitch:tr.theta,roll:0,vx:tr.V*DM.cos(tr.gamma)*DM.cos(.7)+wx,vy:tr.V*DM.cos(tr.gamma)*DM.sin(.7)+wy,vz:tr.V*DM.sin(tr.gamma)});
  for(let i=0;i<1800;i++)W.step(b,world&&Object.assign(world,{t:t+i/30}),1/30);return b;};
 const calm=fly(null),blown=fly({sim:s}),dx=(blown.e-calm.e)-hi.x*60,dy=(-blown.n+calm.n)-hi.y*60;
 say('a minute at 1.3 km in that wind: carried',Math.hypot(blown.e-calm.e,blown.n-calm.n).toFixed(2),'m, the wind\'s run',(Math.hypot(hi.x,hi.y)*60).toFixed(2),'m, apart by',g4(Math.hypot(dx,dy)),'m');
 assert.ok(Math.hypot(dx,dy)<.5);
});

test('the weight: gravity falls with height, and at orbital speed a body weighs nothing',()=>{
 const h=200000,v=A.orbital(h),g=A.gravity(h),ge=A.gEff(h,v);
 say('at 200 km: g',g.toFixed(4),'m/s^2, circular speed',v.toFixed(1),'m/s (the draft: 7,790), g_eff',g4(ge),'=',(Math.abs(ge)/g*100).toFixed(2),'% of g');
 assert.ok(Math.abs(ge)/g<.01);assert.ok(off(v,7790)<.01);
 say('at 30 km and 1,800 m/s: g_eff',A.gEff(30000,1800).toFixed(3),'(the draft: 9.715 - 0.506 = 9.21)');assert.ok(Math.abs(A.gEff(30000,1800)-9.21)<.01);
 /* flown a minute at 200 km: at the circular speed it holds its height; at 1,000 m/s it falls */
 const fly=sp=>{const b=W.body('test-mass',{n:0,e:0,d:-h,psi:PI/2,vn:0,ve:sp,vd:0});for(let i=0;i<1800;i++)W.step(b,{datum:0},1/30);return h+b.d;};
 const drop=fly(v),fall=fly(1000);
 say('a minute at 200 km heading east: at',v.toFixed(0),'m/s it drops',g4(drop),'m; at 1,000 m/s it falls',(fall/1000).toFixed(2),'km');
 assert.ok(Math.abs(drop)<.01&&fall>15000);
});

test('the body: weight alone keeps its energy; a tumble keeps its spin; a held rate is turned exactly',()=>{
 /* thrown straight up above the air, spinning: the energy per kilogram, speed's and height's (against a gravity that
    falls with height), over a minute, and the quaternion's length */
 const toss=(h0,v0)=>{const b=W.body('test-mass',{n:0,e:0,d:-h0,psi:0.3,theta:0.2,phi:-0.1,vn:0,ve:0,vd:-v0,p:.7,q:-.4,r:.25});
  const E0=W.energyOf(b,0),vu0=-b.vd;let qn=0;
  for(let i=0;i<1800;i++){W.step(b,{datum:0},1/30);qn=Math.max(qn,Math.abs(Math.hypot(b.q0,b.q1,b.q2,b.q3)-1));}
  return{dE:W.energyOf(b,0)-E0,E0,dvu:-b.vd-vu0,qn,h:-b.d};};
 const hi=toss(30000,1000),lo=toss(1000,300),h=1/W.SUB;
 say('up at 1,000 m/s from 30 km (above the air): energy',(hi.E0/1000).toFixed(1),'kJ/kg, after a minute off by',g4(hi.dE/hi.E0),'(held to 1e-4); the quaternion\'s length off by at most',g4(hi.qn));
 assert.ok(Math.abs(hi.dE/hi.E0)<1e-4);assert.ok(hi.qn<1e-9);
 /* low and slow the same step's error is a larger share of a smaller energy: the semi-implicit step's position runs
    g h t / 2 behind a free fall, so its energy is off by (h/2) g dv, dv the change of the upward speed */
 const want=h/2*A.gravity(lo.h/2+500)*lo.dvu;
 say('up at 300 m/s from 1 km: off by',g4(lo.dE/lo.E0),'of',(lo.E0/1000).toFixed(1),'kJ/kg, which is',lo.dE.toFixed(2),'J/kg; (h/2) g dv predicts',want.toFixed(2),'J/kg: the step\'s own lag, not a drift');
 assert.ok(off(lo.dE,want)<.05);
 /* an F-16's inertia tumbling with no air: rotational energy, the angular momentum's size, and its direction in the sky */
 const tumble=passes=>{const keep=W.model.spinPasses;W.model.spinPasses=passes;
  const b=W.body('test-f16-mass',{n:0,e:0,d:-20000,psi:0,theta:.1,phi:0,vn:200,ve:0,vd:0,p:2,q:.5,r:.3});
  const s0=W.spinOf(b);for(let i=0;i<1800;i++)W.step(b,{datum:0},1/30);const s1=W.spinOf(b);W.model.spinPasses=keep;
  const n=v=>Math.hypot(v[0],v[1],v[2]);
  return{dE:s1.E/s0.E-1,dL:n(s1.L)/n(s0.L)-1,dLdir:n([s1.L[0]-s0.L[0],s1.L[1]-s0.L[1],s1.L[2]-s0.L[2]])/n(s0.L),q:b.q};};
 const mid=tumble(4),plain=tumble(1);
 say('an F-16\'s inertia tumbling a minute (2, 0.5, 0.3 rad/s; Ixz 1,331): energy off by',g4(mid.dE)+', angular momentum by',g4(mid.dL)+', its direction in the sky by',g4(mid.dLdir));
 say('   the same with the spin coupling stepped plainly from the substep\'s start: energy',(plain.dE*100).toFixed(1)+' %, angular momentum',(plain.dL*100).toFixed(1)+' %');
 assert.ok(Math.abs(mid.dE)<1e-3&&Math.abs(mid.dL)<1e-3&&mid.dLdir<1e-3);assert.ok(Math.abs(plain.dE)>10*Math.abs(mid.dE),'the midpoint is what holds it');
 /* the engine's gyroscope, signed as the books sign it (the frame trap: one sign wrong and a Camel turns left fast). The
    Camel's rotary, H 2,490 N m s turning clockwise seen from the cockpit: a pull of 0.65 rad/s yaws it right by H q, and a
    yaw to the right noses it down by H r (the draft: 1,630 and 575 N m) */
 const gy=(q,r)=>{const b=W.body('test-mass',{n:0,e:0,d:-20000,vn:0,ve:0,vd:0,q,r});b.H=2490;W.substep(b,{datum:0},1/W.SUB,0);return b;};
 const pull=gy(.65,0),yaw=gy(0,.23),Nyaw=pull.r*4500*W.SUB,Mpit=(yaw.q)*3000*W.SUB;
 say('the Camel\'s gyroscope: a pull of 0.65 rad/s yaws it',Nyaw>0?'right':'left','by',Nyaw.toFixed(0),'N m; a yaw of 0.23 rad/s to the right pitches it',Mpit<0?'down':'up','by',Math.abs(Mpit).toFixed(0),'N m');
 assert.ok(off(Nyaw,2490*.65)<.01&&off(-Mpit,2490*.23)<.01);
 /* a rate held about a principal axis, 3 rad/s for a minute (7,200 substeps, 180 rad): the exponential map is exact */
 const b=W.body('test-mass',{n:0,e:0,d:-20000,psi:0,theta:0,phi:0,vn:0,ve:0,vd:0,p:3});for(let i=0;i<1800;i++)W.step(b,{datum:0},1/30);
 const err=Math.max(Math.abs(b.q0-DM.cos(90)),Math.abs(b.q1-DM.sin(90)),Math.abs(b.q2),Math.abs(b.q3));
 say('3 rad/s held about x for a minute: the attitude off the exact 180 rad turn by',g4(err));assert.ok(err<1e-9);
});

test('the frame: the books\' axes inside, the battle\'s at the edge, and the battle\'s own axes from the attitude',()=>{
 const east=W.body('glider',{angle:0,speed:30}),south=W.body('glider',{angle:PI/2,speed:30});
 say('heading east in the battle: psi',(W.eulerOf(east).psi/DEG).toFixed(6),'deg inside; heading south:',(W.eulerOf(south).psi/DEG).toFixed(6));
 assert.ok(Math.abs(W.eulerOf(east).psi-PI/2)<1e-12&&Math.abs(W.eulerOf(south).psi-PI)<1e-12);
 const bank=W.body('glider',{angle:0.4,pitch:0.1,roll:0.3,speed:30}),wf=W.write(bank,{}),ax=W.axesOf(bank);
 say('banked right wing down by 0.3 rad: phi inside',W.eulerOf(bank).phi.toFixed(12)+', the battle\'s roll',wf.roll.toFixed(12)+', the right wing\'s z in the battle',ax.R[2].toFixed(4),'(down)');
 assert.ok(Math.abs(W.eulerOf(bank).phi-.3)<1e-12&&Math.abs(wf.roll-.3)<1e-12&&ax.R[2]<0);
 /* points: battle to NED and back; a point of the airframe out to the battle and back through the attitude */
 const C=W.dcm(bank,new Float64Array(9));let worst=0,worstAx=0,worstAng=0;
 let k=7;const rnd=()=>{k=(Math.imul(k,1103515245)+12345)>>>0;return k/4294967296;};
 for(let i=0;i<200;i++){
  const p=[rnd()*4000-2000,rnd()*4000-2000,rnd()*3000],q=W.toBattle(...W.toNED(...p));worst=Math.max(worst,...p.map((v,j)=>Math.abs(v-q[j])));
  const rb=[rnd()*10-5,rnd()*10-5,rnd()*4-2],nd=[0,1,2].map(r=>C[3*r]*rb[0]+C[3*r+1]*rb[1]+C[3*r+2]*rb[2]),bt=W.toBattle(...nd),back=W.toNED(...bt);
  const rb2=[0,1,2].map(c=>C[c]*back[0]+C[3+c]*back[1]+C[6+c]*back[2]);worst=Math.max(worst,...rb.map((v,j)=>Math.abs(v-rb2[j])));
  /* the battle's axes (flight.ts axes(), the eye's own) against the attitude's, and the angles written back */
  const a=rnd()*2*PI-PI,pt=(rnd()*170-85)*DEG,rl=rnd()*2*PI-PI,b=W.body('glider',{angle:a,pitch:pt,roll:rl,speed:50}),X=W.axesOf(b),F=FL.axes(a,pt,rl),o=W.write(b,{});
  for(const key of ['F','R','U'])for(let j=0;j<3;j++)worstAx=Math.max(worstAx,Math.abs(X[key][j]-F[key][j]));
  worstAng=Math.max(worstAng,Math.abs(FL.wrap(o.angle-a)),Math.abs(o.pitch-pt),Math.abs(FL.wrap(o.roll-rl)));
  for(let j=0;j<3;j++)worstAx=Math.max(worstAx,Math.abs([o.vx,o.vy,o.vz][j]/50-F.F[j]));
 }
 say('200 points there and back, off by at most',g4(worst),'m; the nose, wing and top against flight.ts axes():',g4(worstAx)+'; the angles written back:',g4(worstAng),'rad');
 assert.ok(worst<1e-9&&worstAx<1e-12&&worstAng<1e-9);
});

test('the glider: trimmed near 30 m/s, nudged nose up; the short period dies in a few seconds, the phugoid trades height for speed',()=>{
 const tr=W.trimGlide('glider',1000);
 say('trimmed at 1 km: ',tr.V.toFixed(2),'m/s, alpha',(tr.alpha/DEG).toFixed(2),'deg, the path',(tr.gamma/DEG).toFixed(2),'deg, L/D',tr.LD.toFixed(1)+', sinking',(-tr.V*DM.sin(tr.gamma)).toFixed(3),'m/s');
 assert.ok(tr.V>25&&tr.V<35&&tr.LD>25);
 const still=glide('glider',1000,0,30);
 say('left alone 30 s it flies',still.rec.at(-1).V.toFixed(3),'m/s (the air thickening as it sinks); its bank',g4(W.eulerOf(still.b).phi));
 assert.ok(off(still.rec.at(-1).V,tr.V)<.005&&Math.abs(W.eulerOf(still.b).phi)<1e-12);
 /* nudged 2 degrees nose up */
 const run=glide('glider',1000,2*DEG,240),rec=run.rec;
 let settle=0;for(const r of rec)if(Math.abs(r.alpha-tr.alpha)>.1*2*DEG)settle=r.t;
 const dip=Math.min(...rec.filter(r=>r.t<3).map(r=>r.alpha));
 say('the short period: alpha jumps 2 deg, swings',((dip-tr.alpha)/DEG).toFixed(2),'deg past its trim, and stays within a tenth of the nudge from',settle.toFixed(2),'s');
 assert.ok(settle<3);
 /* the phugoid, from the speed's peaks after the short period has gone */
 const pk=peaks(rec,'V',5),T=period(pk),D=derivs('glider',1000),g=A.gEff(1000,tr.V);
 const TL=PI*Math.SQRT2*tr.V/g,TR=TL*Math.sqrt(1+D.R);
 say('the phugoid:',pk.length,'peaks, period',T.toFixed(2),'s. Lanchester\'s pi root2 V/g:',TL.toFixed(2),'s ('+((T/TL-1)*100).toFixed(1)+' % longer)');
 say('   the tail\'s pitch damping makes the path harder to bend: R = (L_alpha / m V)(M_q / M_alpha) =',D.R.toFixed(3)+'; pi root2 V/g root(1 + R) =',TR.toFixed(2),'s ('+((T/TR-1)*100).toFixed(2)+' %)');
 assert.ok(off(T,TR)<.05);
 /* height for speed: with the slow descent taken out of both (a straight line through each), the glider is high when
    slow and low when fast */
 const s5=rec.filter(r=>r.t>5),flat=k=>{const n=s5.length,mt=s5.reduce((s,r)=>s+r.t,0)/n,mk=s5.reduce((s,r)=>s+r[k],0)/n;
  const sl=s5.reduce((s,r)=>s+(r.t-mt)*(r[k]-mk),0)/s5.reduce((s,r)=>s+(r.t-mt)*(r.t-mt),0);return s5.map(r=>r[k]-mk-sl*(r.t-mt));};
 const hd=flat('h'),vd=flat('V'),cor=hd.reduce((s,v,i)=>s+v*vd[i],0)/Math.sqrt(hd.reduce((s,v)=>s+v*v,0)*vd.reduce((s,v)=>s+v*v,0));
 /* and its decay, from the swings between one peak or trough and the next */
 const sw=swings(rec,'V',5),sig=Math.log(sw.at(-1).a/sw[0].a)/(sw.at(-1).t-sw[0].t);
 say('height against speed, the descent taken out: correlation',cor.toFixed(3)+'; the swing',sw[0].a.toFixed(3),'m/s at',sw[0].t.toFixed(0),'s,',sw.at(-1).a.toFixed(3),'at',sw.at(-1).t.toFixed(0)+':',
  'damping ratio',(-sig*T/(2*PI)).toFixed(4),'(Lanchester\'s 1/(root2 L/D):',(1/(Math.SQRT2*tr.LD)).toFixed(4)+'; the pitch coupling takes most of it, and W2\'s downwash lag gives a little back: W1 had 0.0030)');
 assert.ok(cor<-.97);assert.ok(sig<0,'damped, lightly');
 /* where Lanchester's assumption holds (R small: thin air), his period does */
 const run10=glide('glider',10000,2*DEG,240),T10=period(peaks(run10.rec,'V',5)),tr10=run10.tr,D10=derivs('glider',10000);
 const TL10=PI*Math.SQRT2*tr10.V/A.gEff(10000,tr10.V);
 say('at 10 km (wave soaring):',tr10.V.toFixed(1),'m/s true, R',D10.R.toFixed(3)+', period',T10.toFixed(2),'s against Lanchester\'s',TL10.toFixed(2),'s ('+((T10/TL10-1)*100).toFixed(1)+' %)');
 assert.ok(off(T10,TL10)<.10);
});

test('parts, effects and marks: a mark is its parent and a recorded change, resolved once, felt in the air',()=>{
 const gl=W.resolve('glider');
 say('the glider:',gl.m,'kg, CG',gl.cg.map(v=>v.toFixed(4)).join(' ')+' m, inertia',[gl.Ixx,gl.Iyy,gl.Izz,gl.Ixz].map(v=>v.toFixed(1)).join(' '),'kg m^2 (its own',gl.own.from+'), digest',gl.digest);
 assert.equal(gl.m,350);assert.ok(Math.abs(gl.Iyy-590)<5);assert.equal(W.resolve('glider'),gl,'resolved once and kept');
 /* Roskam's radii, where nothing is published: the F-16 from its mass, span and length, against Stevens and Lewis */
 W.type({name:'test-f16-roskam',about:'an F-16 by Roskam\'s jet radii',cls:'jet',tilt:1*DEG,mass:9299,span:9.45,length:15.03,cg:[0,0,0],parts:[]});
 const fr=W.resolve('test-f16-roskam'),SL=[12875,75674,85552,1331];
 say('F-16 by Roskam\'s radii:',[fr.Ixx,fr.Iyy,fr.Izz,fr.Ixz].map(v=>v.toFixed(0)).join(' / '),'against the draft\'s 10,980 / 75,830 / 94,180; Stevens and Lewis publish',SL.join(' / '));
 const raw=W.roskam(9299,9.45,15.03,W.RADII.jet,1*DEG);
 assert.ok(off(raw.Ixx,10980)<.001&&off(raw.Iyy,75830)<.001&&off(raw.Izz,94180)<.001,'the rule as the draft works it');
 /* (its Izz is more than Ixx and Iyy together, which no body has: capped at that limit, where an aircraft's mass, nearly in
    the plane of its wings, puts it) */
 say('resolved, the yaw capped at Ixx + Iyy:',fr.Izz.toFixed(0),'against Stevens and Lewis:',SL[2]);
 assert.ok(Math.abs(fr.Izz-(fr.Ixx+fr.Iyy))<1e-6&&off(fr.Izz,SL[2])<.03);
 assert.ok([fr.Ixx,fr.Iyy,fr.Izz].every((v,i)=>off(v,SL[i])<.15),'the rule within 15 %');
 /* a mark: water ballast in the wings, two tanks of 50 kg at the CG's station along the chord (where a sailplane's tanks
    go, so that filling them moves the trim no more than it must). The same angle, so the same glide ratio, but faster:
    the glide speed goes with the root of the weight */
 W.mark({name:'glider-ballast',parent:'glider',year:1970,why:'100 kg of water in the wings: a faster glide between thermals, dumped before landing',
  changes:[{op:'add',def:{id:'tankL',kind:'tank',at:[-.07,-2,-.07],mass:50}},{op:'add',def:{id:'tankR',kind:'tank',at:[-.07,2,-.07],mass:50}}]});
 const bl=W.resolve('glider-ballast'),tb=W.trimGlide('glider-ballast',1000),t0=W.trimGlide('glider',1000);
 say('glider-ballast:',bl.m,'kg, CG',bl.cg.map(v=>v.toFixed(4)).join(' '),'Ixx',bl.Ixx.toFixed(0)+'; trimmed',tb.V.toFixed(2),'m/s against',t0.V.toFixed(2),'(ratio',(tb.V/t0.V).toFixed(4)+', root(450/350) =',Math.sqrt(450/350).toFixed(4)+'), L/D',tb.LD.toFixed(2),'against',t0.LD.toFixed(2));
 assert.equal(bl.m,450);assert.equal(bl.cg[1],0);assert.ok(bl.Ixx>gl.Ixx+2*50*4-1);
 assert.ok(off(tb.V/t0.V,Math.sqrt(450/350))<.01&&off(tb.LD,t0.LD)<.01);
 /* a mark of a mark: the outer panels clipped (less span, more induced drag), the roll inertia with them */
 const k2=1/(PI*(13.7*13.7/9.0)*.9),clip=['wingL1','wingR1','wingL2','wingR2'].map(p=>({op:'set',part:p,path:'panel.k',to:k2}));
 W.mark({name:'glider-ballast-clipped',parent:'glider-ballast',why:'the tips cut to 13.7 m for a class with a shorter span',
  changes:[{op:'set',part:'wingL2',path:'panel.S',to:1.3},{op:'set',part:'wingR2',path:'panel.S',to:1.3},{op:'set',part:'wingL2',path:'at',to:[0,-4.9,-.171]},
   {op:'set',part:'wingR2',path:'at',to:[0,4.9,-.171]},...clip,{op:'airframe',path:'inertia',to:{Ixx:1450,Iyy:360,Izz:1800,Ixz:0}}]});
 const cl=W.resolve('glider-ballast-clipped');
 say('lineage:',cl.lineage.map(l=>l.name+(l.year?' ('+l.year+')':'')).join(' > '));
 assert.deepEqual(cl.lineage.map(l=>l.name),['glider','glider-ballast','glider-ballast-clipped']);
 /* felt in the air: the roll damping (the moment against a roll rate) from the panels themselves */
 const rollDamp=name=>{const b=W.body(name,{psi:0,theta:.05,phi:0,vn:30,ve:0,vd:1.5}),world={datum:1000};b.p=.1;const m1=W.wrench(b,world).mx;b.p=-.1;const m2=W.wrench(b,world).mx;return(m1-m2)/.2;};
 const Lp0=rollDamp('glider-ballast'),Lp1=rollDamp('glider-ballast-clipped');
 say('roll damping, N m per rad/s: ballasted',Lp0.toFixed(0)+', clipped',Lp1.toFixed(0),'(it rolls more readily; its roll inertia',cl.Ixx.toFixed(0),'against',bl.Ixx.toFixed(0)+')');
 assert.ok(Lp0<0&&Lp1<0&&Math.abs(Lp1)<Math.abs(Lp0));
 /* a new phenomenon is a new effect, written once, that any part can carry: a tow rope's pull at the nose */
 W.effect({name:'tow',about:'a tow rope\'s pull along the body\'s x axis at the hook',figures:{F:NaN},apply(ctx,part,f,prep,Wr){
  const b=ctx.b;W.addAt(Wr,part.at[0]-b.cgx,part.at[1]-b.cgy,part.at[2]-b.cgz,f.F,0,0);}});
 W.mark({name:'glider-towed',parent:'glider',why:'on the end of a tow rope',changes:[{op:'add',def:{id:'hook',kind:'hook',at:[2.4,0,.3],effects:{tow:{F:600}}}}]});
 const st={psi:0,theta:.03,phi:0,vn:30,ve:0,vd:.8},w0=Object.assign({},W.wrench(W.body('glider',st),{datum:1000})),w1=W.wrench(W.body('glider-towed',st),{datum:1000});
 say('glider-towed: the pull adds',(w1.fx-w0.fx).toFixed(6),'N forward and',(w1.my-w0.my).toFixed(3),'N m of pitch (a pull below the CG noses it up, as a winch launch does)');
 assert.ok(Math.abs(w1.fx-w0.fx-600)<1e-9&&w1.my>w0.my);
 /* and an effect taken away: without the fin's panel (and what changes it: its stall and its sidewash, which a panel
    taken away leaves nothing to change, and the record must say so) it no longer turns into a sideslip */
 W.mark({name:'test-bad-orphan',parent:'glider',why:'a stall and a sidewash left with no panel',changes:[{op:'removeEffect',part:'fin',effect:'panel'}]});
 assert.throws(()=>W.resolve('test-bad-orphan'),/wings:/,'a stall and a sidewash left with no panel');
 W.mark({name:'glider-nofin',parent:'glider',why:'the fin\'s surface taken away (its place kept)',changes:['panel','stall','sidewash'].map(effect=>({op:'removeEffect',part:'fin',effect}))});
 const yawStiff=name=>{const b=W.body(name,{psi:0,theta:.03,phi:0,vn:30,ve:1,vd:.8}),bb=W.body(name,{psi:0,theta:.03,phi:0,vn:30,ve:-1,vd:.8});return(W.wrench(b,{datum:1000}).mz-W.wrench(bb,{datum:1000}).mz)/2;};
 const Nv0=yawStiff('glider'),Nv1=yawStiff('glider-nofin');
 say('the nose\'s turn toward a sideslip (yaw moment per m/s of side velocity): with the fin',Nv0.toFixed(2)+', without',Nv1.toFixed(2),'N m');
 assert.ok(Nv0>0&&Nv1<.1*Nv0);
 /* and a part taken away: without the pilot's weight in front the CG goes behind the neutral point, and it is unstable */
 W.mark({name:'glider-nopilot',parent:'glider',why:'flown empty',changes:[{op:'remove',part:'pilot'}]});
 const pitchStiff=name=>{const b=W.body(name,{psi:0}),at=al=>{b.vn=30*DM.cos(al);b.ve=0;b.vd=30*DM.sin(al);return W.wrench(b,{datum:1000}).my;};return(at(.06)-at(.04))/.02;};
 const Ma0=pitchStiff('glider'),Ma1=pitchStiff('glider-nopilot');
 say('pitch stiffness, N m/rad: with the pilot',Ma0.toFixed(0)+', flown empty',Ma1.toFixed(0),'(CG at',W.resolve('glider-nopilot').cg[0].toFixed(3),'m: behind the neutral point; why sailplanes carry ballast for a light pilot)');
 assert.ok(Ma0<0&&Ma1>0);
 /* the record is checked: a change that does not fit stops the resolving */
 const bad=(changes,label)=>{const n='test-bad-'+label;W.mark({name:n,parent:'glider',why:label,changes});assert.throws(()=>W.resolve(n),/wings:/,label);};
 bad([{op:'set',part:'canard',path:'panel.S',to:1}],'no such part');
 bad([{op:'set',part:'fin',path:'panel.Sx',to:1}],'no such figure');
 bad([{op:'addEffect',part:'pilot',effect:'panel',figures:{S:1}}],'a needed figure missing');
 W.mark({name:'test-loop-a',parent:'test-loop-b',why:'',changes:[]});W.mark({name:'test-loop-b',parent:'test-loop-a',why:'',changes:[]});
 assert.throws(()=>W.resolve('test-loop-a'),/come back round/);
 /* a figure that is no number is refused as it is registered (JSON wrote it as null, a figure left out: a spread of NaN
    flew Roskam's yaw without a word); and a spread too narrow to hold its principal axis's tilt is no body's */
 assert.throws(()=>W.mark({name:'test-bad-nan',parent:'fighter',why:'',changes:[{op:'airframe',path:'zr',to:NaN}]}),/wings: test-bad-nan: to is NaN/,'a spread of NaN');
 W.mark({name:'test-bad-thin',parent:'fighter',why:'',changes:[{op:'airframe',path:'zr',to:0}]});
 assert.throws(()=>W.resolve('test-bad-thin'),/too little for its principal axis/,'no spread, its axis tilted');
 /* registering forgets what was resolved; resolving again gives the same airframe */
 W.forget();const again=W.resolve('glider');assert.notEqual(again,gl);assert.equal(again.digest,gl.digest);
});

test('the same bits twice, in still air and in the battle\'s gusts',()=>{
 S.settings={mapSize:180,squads:2,mode:'skirmish',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0};
 const s=new S(4242);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
 const digest=b=>{let h=0x811c9dc5;for(const k of Object.keys(b).sort()){const v=b[k];if(typeof v!=='number')continue;f64[0]=v;h=Math.imul(h^u32[0],16777619)>>>0;h=Math.imul(h^u32[1],16777619)>>>0;}return h.toString(16);};
 /* (trimmed in the air it meets at the start, so that what follows is the gusts' doing) */
 const run=world=>{const tr=W.trimGlide('glider',120),w0=A.wind(world&&world.sim,20,90,120,0);
  const b=W.body('glider',{x:20,y:90,z:120,angle:0,pitch:tr.theta,roll:0,vx:tr.V*DM.cos(tr.gamma)+w0.x,vy:w0.y,vz:tr.V*DM.sin(tr.gamma)+w0.z});
  for(let i=0;i<1800;i++)W.step(b,world&&Object.assign(world,{t:i/30}),1/30);return b;};
 const a=run(null),b=run(null),c=run({sim:s}),d=run({sim:s});
 say('still air:',digest(a),digest(b)+'; in the gusts:',digest(c),digest(d)+'; the gusts moved it',Math.hypot(a.n-c.n,a.e-c.e,a.d-c.d).toFixed(1),'m in a minute, and rolled it to',(W.eulerOf(c).phi/DEG).toFixed(1),'deg');
 assert.equal(digest(a),digest(b));assert.equal(digest(c),digest(d));assert.notEqual(digest(a),digest(c));
});

/* ======== W2: the panel through the stall, and the surfaces ======================================================== */
const KT=0.514444;
/* one panel alone, held in a wind tunnel at 40 m/s: a thin sharp section and a thick round one (EST: a NACA 0006's C_lmax
   of 0.9, a degree's round and a degree and a half's fall; a NACA 0018's 1.5, six and twelve), a 1 m chord, aspect ratio 6 */
const SECTIONS={thin:{CLmax:0.9,round:1*DEG,fall:1.5*DEG},thick:{CLmax:1.5,round:6*DEG,fall:12*DEG}};
for(const k of Object.keys(SECTIONS))W.type({name:'test-panel-'+k,about:'one panel, '+k,mass:100,span:6,length:1,cg:[0,0,0],inertia:{Ixx:100,Iyy:100,Izz:150,Ixz:0},
 parts:[{id:'p',kind:'test',at:[0,0,0],effects:{panel:{S:6,CLa:4.6,CD0:0.008,k:0.0663,c:1},stall:Object.assign({A:6},SECTIONS[k])}}]});
const TV=40,TQ=0.5*A.at(0).rho*TV*TV;
const coefAt=(b,al,world)=>{b.vn=TV*DM.cos(al);b.ve=0;b.vd=TV*DM.sin(al);const F=W.wrench(b,world);return{CL:(F.fx*DM.sin(al)-F.fz*DM.cos(al))/(TQ*6),CD:-(F.fx*DM.cos(al)+F.fz*DM.sin(al))/(TQ*6)};};
/* a pitch oscillation through the stall in the tunnel, alpha = mean + amp sin(w t) at a reduced frequency w c / 2V; the
   fourth cycle kept (stepped at the type's substep, or at h) */
function oscillate(name,mean,amp,kr,hh){const b=W.body(name,{psi:0}),w=2*kr*TV,T=2*PI/w,h=hh||1/W.SUB,loop=[];
 for(let i=0;i<Math.round(4*T/h);i++){const t=i*h,al=mean+amp*DM.sin(w*t);b.vn=TV*DM.cos(al);b.ve=0;b.vd=TV*DM.sin(al);
  const F=W.tunnel(b,{datum:0},h);if(t>=3*T)loop.push({t,al,CL:(F.fx*DM.sin(al)-F.fz*DM.cos(al))/(TQ*6),up:DM.cos(w*t)>0});}
 return loop;}

test('a panel through 360 degrees: continuous to 180, C_Lmax where its figures say, a loop through the stall, a thin section breaking sharper',()=>{
 const st={datum:0,steady:true},res={},CDmax=1.11+0.018*6;
 for(const k of Object.keys(SECTIONS)){const b=W.body('test-panel-'+k,{psi:0});
  let mx={CL:-1,a:0},j1=0,j2=0,p1=null,p2=null;
  for(let i=0;i<=3600;i++){const a=i*0.05*DEG,c=coefAt(b,a,st);if(c.CL>mx.CL)mx={CL:c.CL,a};
   if(p1)j1=Math.max(j1,Math.abs(c.CL-p1.CL),Math.abs(c.CD-p1.CD));p1=c;if(i%2===0){if(p2)j2=Math.max(j2,Math.abs(c.CL-p2.CL),Math.abs(c.CD-p2.CD));p2=c;}}
  let steep=0;for(let a=mx.a;a<mx.a+15*DEG;a+=0.05*DEG)steep=Math.max(steep,(coefAt(b,a,st).CL-coefAt(b,a+0.05*DEG,st).CL)/0.05);
  const c45=coefAt(b,45*DEG,st),c90=coefAt(b,90*DEG,st),c135=coefAt(b,135*DEG,st),c180=coefAt(b,PI,st);
  say(k.padEnd(5),'C_Lmax',mx.CL.toFixed(4),'at',(mx.a/DEG).toFixed(2),'deg (its figure',SECTIONS[k].CLmax+'); the largest step in C_L or C_D',j1.toFixed(4),'every 0.05 deg,',j2.toFixed(4),'every 0.1 (it halves: no jump); the steepest fall past the peak',steep.toFixed(3),'per deg');
  say('      the plate beyond: C_L',c45.CL.toFixed(3),'at 45 deg (Viterna\'s C_Dmax / 2 =',(CDmax/2).toFixed(3)+'), C_D',c90.CD.toFixed(3),'at 90 (C_Dmax + C_D0 =',(CDmax+0.008).toFixed(3)+'), C_L',c135.CL.toFixed(3),'at 135, and at 180 (tail first) C_L',c180.CL.toFixed(4),'C_D',c180.CD.toFixed(4));
  assert.ok(Math.abs(mx.CL/SECTIONS[k].CLmax-1)<0.001,k+': C_Lmax');assert.ok(j1<0.6*j2,k+': continuous');
  assert.ok(Math.abs(c45.CL-CDmax/2)<0.02&&Math.abs(c90.CD-CDmax-0.008)<0.01&&c135.CL<0&&Math.abs(c180.CL)<0.01,k+': the flat plate');
  /* pitched 8 degrees either side of the peak, at a reduced frequency of 0.05 */
  const loop=oscillate('test-panel-'+k,mx.a,8*DEG,0.05);let area=0;for(let i=1;i<loop.length;i++)area+=(loop[i].al-loop[i-1].al)*(loop[i].CL+loop[i-1].CL)/2;
  const near=up=>loop.filter(p=>p.up===up).reduce((a,p)=>Math.abs(p.al-mx.a)<Math.abs(a.al-mx.a)?p:a);
  const up=near(true),dn=near(false),dmax=Math.max(...loop.map(p=>p.CL));
  /* (the same loop stepped four times finer: the most lift hardly moves, so the state is stepped as the air moves) */
  const fine=Math.max(...oscillate('test-panel-'+k,mx.a,8*DEG,0.05,1/480).map(p=>p.CL));
  say('      pitched 8 deg either side of the peak at a reduced frequency of 0.05: at the peak\'s angle going up C_L',up.CL.toFixed(3)+', coming down',dn.CL.toFixed(3)+'; the loop\'s area',area.toFixed(4),'(positive: more lift going up); the most lift',dmax.toFixed(3),'against',mx.CL.toFixed(3),'settled, and',fine.toFixed(4),'stepped at 1/480 s (off by',(dmax-fine).toFixed(4)+')');
  assert.ok(up.CL>dn.CL&&area>0&&dmax>mx.CL,k+': the hysteresis loop');assert.ok(Math.abs(dmax-fine)<0.003,k+': the loop stepped finer');
  res[k]=steep;}
 say('past its peak the thin section loses lift',(res.thin/res.thick).toFixed(1),'times faster than the thick one');
 assert.ok(res.thin>3*res.thick);
 /* held below its peak and pitched down, the flow stays on and the lift on its settled curve: the delay reads the angle
    as it was, never one the panel has not flown (the delay's first term, alpha - tau2 dalpha/dt, read the curve above the
    angle it came from and separated it) */
 const down=(k,start,rate)=>{const b=W.body('test-panel-'+k,{psi:0}),s=W.body('test-panel-'+k,{psi:0}),h=1/W.SUB;let xmin=1,worst=0;
  for(let i=0;i<240;i++){const t=i*h,al=(t<1?start:start-rate*(t-1))*DEG;if(al<0)break;b.vn=TV*DM.cos(al);b.ve=0;b.vd=TV*DM.sin(al);
   const F=W.tunnel(b,{datum:0},h),CL=(F.fx*DM.sin(al)-F.fz*DM.cos(al))/(TQ*6);worst=Math.max(worst,coefAt(s,al,st).CL-CL);xmin=Math.min(xmin,b.s[0]);}
  return{k,start,rate,xmin,worst};};
 const downs=[down('thin',9,30),down('thin',9,60),down('thin',9,120),down('thick',15,120)];
 say('held a little below its peak, then pitched down:',downs.map(d=>d.k+' from '+d.start+' deg at '+d.rate+' deg/s, the separation point at least '+d.xmin.toFixed(4)+' and the lift at most '+d.worst.toFixed(4)+' under its curve').join('; '));
 for(const d of downs)assert.ok(d.xmin>0.999&&d.worst<0.002,d.k+' pitched down at '+d.rate+' deg/s');
 /* fully separated, the plate's own drag, C_Dmax sin^2 alpha + C_D0: none of the attached flow's induced drag */
 const pb=W.body('test-panel-thin',{psi:0}),pd=[30,45].map(a=>{const c=coefAt(pb,a*DEG,st),want=CDmax*DM.sin(a*DEG)**2+0.008;return{a,CD:c.CD,want};});
 say('the thin section fully separated: C_D',pd.map(p=>p.CD.toFixed(4)+' at '+p.a+' deg against the plate\'s '+p.want.toFixed(4)).join(', '));
 for(const p of pd)assert.ok(Math.abs(p.CD/p.want-1)<1e-3,'the plate\'s drag at '+p.a+' deg');
});

/* the fighter's trimmed C_Lmax in settled air: at each alpha, every 0.1 degree, the elevator that balances it and the lift
   on the wing's area, up to where the elevator can balance it no more */
function trimmedCLmax(H,ctl){const af=W.resolve('fighter'),b=W.body('fighter',{psi:0}),world={datum:H,steady:true};for(const k in ctl)b.ctl[W.CH[k]]=ctl[k];
 const q=0.5*A.at(H).rho*2500,at=(al,de)=>{b.ctl[0]=de;b.vn=50*DM.cos(al);b.ve=0;b.vd=50*DM.sin(al);return W.wrench(b,world);};
 let best={CL:0};
 for(let a=0;a<=25;a+=0.1){const al=a*DEG;let lo=-23*DEG,hi=28*DEG;const mlo=at(al,lo).my;if((mlo>0)===(at(al,hi).my>0))break;
  for(let i=0;i<40;i++){const m=(lo+hi)/2;if((at(al,m).my>0)===(mlo>0))lo=m;else hi=m;}
  const F=at(al,(lo+hi)/2),CL=(F.fx*DM.sin(al)-F.fz*DM.cos(al))/(q*af.S);if(CL>best.CL)best={CL,alpha:al,de:(lo+hi)/2};}
 return best;}
/* the stall as a test pilot flies it: from 60 m/s at 1 km, wings level, slowed about a knot a second by the attitude (an
   attitude loop under a slow loop on the speed's schedule), until the lift has broken 5 % below its best */
function stallRun(flap){const H=1000,V0=60,tr=W.trim('fighter',{h:H,V:V0,ctl:{flap}});
 const b=W.body('fighter',{n:0,e:0,d:-H,psi:0,theta:tr.theta,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});
 b.cmd[0]=b.ctl[0]=tr.de;b.cmd[3]=b.ctl[3]=flap;let I=0,best=null;const rec=[];
 for(let i=0;i<30*90;i++){const t=i/30,e=b.tas-(V0-KT*t),th=W.eulerOf(b).theta;I+=e/30;
  b.cmd[0]=Math.max(-23*DEG,Math.min(28*DEG,tr.de+1.5*(tr.theta+0.02*e+0.004*I-th)-0.4*b.q));
  W.step(b,{datum:0},1/30);const al=b.alpha,CL=(b.Fx*DM.sin(al)-b.Fz*DM.cos(al))/(0.5*b.rho*b.tas*b.tas*b.af.S);
  rec.push({t:b.t,V:b.tas,CL,nz:b.nz,rho:b.rho,h:b.hASL});
  if(!best||CL>best.CL)best=rec.at(-1);else if(CL<0.95*best.CL&&best.CL>1)break;}
 const r0=rec.find(r=>r.t>=best.t-10);
 return{best,rate:(best.V-r0.V)/(best.t-r0.t)/KT};}

test('the stall: slowed a knot a second it breaks at root(2 W / rho S C_Lmax), and its flaps lower that by their increment',()=>{
 const af=W.resolve('fighter'),out={};
 for(const [label,flap] of [['clean',0],['flaps 60',60*DEG]]){const cm=trimmedCLmax(1000,{flap}),run=stallRun(flap),r=run.best;
  const Vs=Math.sqrt(2*af.m*A.gEff(r.h,r.V)/(r.rho*af.S*cm.CL)),V1=r.V/Math.sqrt(r.nz);
  say(label.padEnd(9),'trimmed C_Lmax in settled air',cm.CL.toFixed(4),'at alpha',(cm.alpha/DEG).toFixed(1),'deg, the elevator',(cm.de/DEG).toFixed(1),'deg up; slowing',(-run.rate).toFixed(2),'kt/s it broke at',r.V.toFixed(2),'m/s and',r.nz.toFixed(3),'g, C_L',r.CL.toFixed(4)+':');
  say('          its 1 g stall speed',V1.toFixed(2),'m/s against root(2 W / rho S C_Lmax) =',Vs.toFixed(2),'m/s in the air it broke in ('+((V1/Vs-1)*100).toFixed(2)+' %)');
  assert.ok(Math.abs(V1/Vs-1)<0.05&&run.rate<-0.6&&run.rate>-1.4);out[label]={cm,V1};}
 /* Raymer's increment for split flaps: 0.9 x 0.9 x the share of the wing they cover */
 let Sf=0;for(const P of af.parts)for(const e of P.fx)if(e.def.name==='surface'&&e.fig.ch===3)Sf+=P.fx.find(x=>x.def.name==='panel').fig.S*e.fig.sf;
 const dC=0.9*0.9*Sf/af.S,pred=Math.sqrt(out.clean.cm.CL/(out.clean.cm.CL+dC)),got=out['flaps 60'].V1/out.clean.V1;
 say('the flaps cover',(Sf/af.S*100).toFixed(1),'% of the wing, so Raymer\'s dC_Lmax is 0.9 x 0.9 x',(Sf/af.S).toFixed(3),'=',dC.toFixed(3)+'; trimmed it comes to',(out['flaps 60'].cm.CL-out.clean.cm.CL).toFixed(3),
  '(the flaps nose it down, and the tail that holds it takes some back). The stall speed falls by',got.toFixed(4),'against root(C_Lmax / (C_Lmax + dC)) =',pred.toFixed(4),'('+((got/pred-1)*100).toFixed(2)+' %)');
 assert.ok(got<0.95&&Math.abs(got/pred-1)<0.05);
 /* full flap from -30 to 30 degrees, every 0.01: no jump where the flapped panels' negative stall meets the plate (a stall
    lifting less than the plate there has no curve to invert, and the panel jumped to the plate) */
 const fb=W.body('fighter',{psi:0}),fq=0.5*A.at(1000).rho*2500;fb.ctl[3]=60*DEG;
 const fat=al=>{fb.vn=50*DM.cos(al);fb.ve=0;fb.vd=50*DM.sin(al);const F=W.wrench(fb,{datum:1000,steady:true});return[(F.fx*DM.sin(al)-F.fz*DM.cos(al))/(fq*af.S),F.my/(fq*af.S*af.mac)];};
 const fscan=n=>{let j=0,p=null;for(let i=-3000;i<=3000;i+=n){const c=fat(i*0.01*DEG);if(p)j=Math.max(j,Math.abs(c[0]-p[0]),Math.abs(c[1]-p[1]));p=c;}return j;};
 const fj1=fscan(1),fj2=fscan(2);
 say('full flap from -30 to 30 deg: the largest step in C_L or C_m',fj1.toFixed(4),'every 0.01 deg,',fj2.toFixed(4),'every 0.02 (it halves: no jump)');
 assert.ok(fj1<0.6*fj2,'full flap: continuous');
});

test('roll: full aileron rolls it near -(C_l / C_lp)(2V/b), its pb/2V in the NACA fighters\' band, and yaws it the wrong way',()=>{
 const af=W.resolve('fighter'),bs=af.span,S=af.S,FULL=18.46*DEG;
 /* (the band asserted at 60 and 80 m/s is W2's, given as the NACA fighters' with no page; the physics draft gives 0.07 to
    0.09, Gilruth's 0.07 the floor (Report 755). Its source is W2's question, open; the room under its top is printed) */
 const PB=[0.06,0.10];
 for(const V of [60,80,120]){const H=1000,tr=W.trim('fighter',{h:H,V}),world={datum:H,steady:true},b=W.body('fighter',{psi:0});b.ctl[0]=tr.de;
  const set=()=>{b.vn=tr.V*DM.cos(tr.alpha);b.ve=0;b.vd=tr.V*DM.sin(tr.alpha);b.p=0;b.q=0;b.r=0;},k=0.5*A.at(H).rho*tr.V*tr.V*S*bs;
  set();b.p=0.01;const L1=W.wrench(b,world).mx;b.p=-0.01;const L2=W.wrench(b,world).mx;const Clp=(L1-L2)/0.02/k*2*tr.V/bs;
  set();b.ctl[1]=FULL;const F=W.wrench(b,world),Cl=F.mx/k,Cnb=F.mz/k;b.ctl[1]=0;
  /* (the yaw in the wind's axes, the drag's own: the body's yaw less the roll's share at alpha) */
  const Cns=Cnb*DM.cos(tr.alpha)-Cl*DM.sin(tr.alpha),pp=-(Cl/Clp)*(2*tr.V/bs),ppb=pp*bs/(2*tr.V);
  const B=W.body('fighter',{n:0,e:0,d:-H,psi:0,theta:tr.theta,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});B.cmd[0]=B.ctl[0]=tr.de;
  let best=0,pAt=0,rMin=0,bMax=0;
  for(let i=0;i<66;i++){if(i===15)B.cmd[1]=FULL;W.step(B,{datum:0},1/30);if(i<15)continue;
   const pb=B.p*bs/(2*B.tas);if(pb>best){best=pb;pAt=B.p;}if(B.t<1.5)rMin=Math.min(rMin,B.r);bMax=Math.max(bMax,B.beta);if(Math.abs(W.eulerOf(B).phi)>PI/2)break;}
  say(String(V).padStart(3),'m/s: C_lp',Clp.toFixed(4)+', full aileron\'s C_l',Cl.toFixed(5),'so p =',(pp/DEG).toFixed(1),'deg/s, pb/2V',ppb.toFixed(4)+'; flown',(pAt/DEG).toFixed(1),'deg/s, pb/2V',best.toFixed(4),'('+((best/ppb-1)*100).toFixed(1)+' %: the sideslip its adverse yaw raises, against the dihedral)'+(V<=80?'; the asserted band '+PB.map(v=>v.toFixed(2)).join(' to ')+': '+(PB[1]-best).toFixed(4)+' under its top':'')+(V>100?'; a rigid wing (the NACA\'s fighters lost a third to two thirds of their aileron to the wing\'s twist at 400 mph)':''));
  say('          adverse yaw: full aileron\'s C_n',Cns.toFixed(5),'in the wind\'s axes,',(Cns/Cl).toFixed(3),'C_l (the draft\'s -0.2 C_L C_l:',(-0.2*tr.CL).toFixed(3)+'): rolling right, the nose swung left at up to',(-rMin/DEG).toFixed(2),'deg/s and the sideslip grew to',(bMax/DEG).toFixed(1),'deg');
  assert.ok(Clp<0&&Cl>0&&Cns<0&&rMin<0&&bMax>0);assert.ok(Math.abs(best/ppb-1)<0.25);
  if(V<=80)assert.ok(best>PB[0]&&best<PB[1],'pb/2V in the band at '+V+' m/s');}
 /* the ailerons against Prandtl's lifting line on this wing (11.2 m, straight-tapered from 2.83 to 1.19 m, the ailerons
    from 0.495 to 0.87 of the semispan), its section slope the one that gives the panels' own 3D slope: their rolling
    moment for a small deflection (taking the roll's share for theirs left them 6 % short) */
 const lb=11.2,lr=2.83,lt=1.19,y1=0.495*lb/2,y2=0.87*lb/2;
 const CLline=a0=>liftLine(lb,lr,lt,[y1,y2],a0,[()=>1],200)[0].CL;
 let x0=5,x1=6,f0=CLline(x0)-4.3,f1=CLline(x1)-4.3;for(let i=0;i<8&&Math.abs(f1)>1e-12;i++){const x2=x1-f1*(x1-x0)/(f1-f0);x0=x1;f0=f1;x1=x2;f1=CLline(x1)-4.3;}
 const [LLp,LLa]=liftLine(lb,lr,lt,[y1,y2],x1,[y=>2*y/lb,y=>{const s=Math.abs(y);return s>y1&&s<y2?(y>0?-1:1):0;}],200);
 const H=1000,tr=W.trim('fighter',{h:H,V:80}),b=W.body('fighter',{psi:0}),world={datum:H,steady:true},kq=0.5*A.at(H).rho*tr.V*tr.V*S*bs;b.ctl[0]=tr.de;
 const mx=da=>{b.vn=tr.V*DM.cos(tr.alpha);b.ve=0;b.vd=tr.V*DM.sin(tr.alpha);b.p=b.q=b.r=0;b.ctl[1]=da;return W.wrench(b,world).mx;};
 const th=DM.acos(2*0.165-1),tau=1-(th-DM.sin(th))/PI,Clda=(mx(0.5*DEG)-mx(-0.5*DEG))/(1*DEG)/kq/tau;
 say('against lifting line (200 stations, section slope',x1.toFixed(3),'per rad): the ailerons\' C_l per rad of tau delta',Clda.toFixed(5),'against',LLa.Cl.toFixed(5),'('+((Clda/LLa.Cl-1)*100).toFixed(2)+' %); the wing\'s C_lp by lifting line',LLp.Cl.toFixed(4)+', so its steady roll',(-LLa.Cl/LLp.Cl).toFixed(4),'per rad of tau delta');
 assert.ok(Math.abs(Clda/LLa.Cl-1)<0.015,'the ailerons against lifting line');
});
/* Prandtl's lifting line in its discrete form for a straight-tapered wing (span b, root and tip chords cr and ct): a
   horseshoe vortex to each station, the stations closer together toward each tip and each break given (an aileron's ends,
   so that its step in angle falls between two), each station's lift its section's, Gamma = V c a0 (alpha - w / V) / 2,
   the downwash (1 / 4 pi) times each trailing leg's strength over its distance. For each angle alpha(y): the wing's C_L
   and its rolling moment C_l (right wing down +), on its area and span. */
function liftLine(b,cr,ct,breaks,a0,alphas,n){
 const S=b*(cr+ct)/2,chord=y=>cr-(cr-ct)*Math.abs(y)/(b/2),br=[-b/2,...breaks.map(y=>-y).reverse(),0,...breaks,b/2],e=[];
 for(let s=0;s<br.length-1;s++){const a=br[s],c=br[s+1],m=Math.max(4,Math.round(n*(c-a)/b));for(let i=0;i<m;i++)e.push(a+(c-a)*(1-Math.cos(PI*i/m))/2);}
 e.push(b/2);
 const M=e.length-1,R=alphas.length,y=[],dy=[],X=[];
 for(let i=0;i<M;i++){y.push((e[i]+e[i+1])/2);dy.push(e[i+1]-e[i]);}
 for(let i=0;i<M;i++){const row=new Float64Array(M+R),f=chord(y[i])*a0/2,g=f/(4*PI);row[i]+=1;
  for(let k=0;k<=M;k++){const d=g/(y[i]-e[k]);if(k<M)row[k]+=d;if(k>0)row[k-1]-=d;}
  for(let j=0;j<R;j++)row[M+j]=f*alphas[j](y[i]);X.push(row);}
 for(let k=0;k<M;k++){let p=k;for(let i=k+1;i<M;i++)if(Math.abs(X[i][k])>Math.abs(X[p][k]))p=i;[X[k],X[p]]=[X[p],X[k]];
  for(let i=k+1;i<M;i++){const f=X[i][k]/X[k][k];if(f)for(let j=k;j<M+R;j++)X[i][j]-=f*X[k][j];}}
 return alphas.map((_,j)=>{const G=new Float64Array(M);for(let k=M-1;k>=0;k--){let s=X[k][M+j];for(let i=k+1;i<M;i++)s-=X[k][i]*G[i];G[k]=s/X[k][k];}
  let CL=0,Cl=0;for(let i=0;i<M;i++){CL+=2*G[i]*dy[i]/S;Cl-=2*G[i]*y[i]*dy[i]/(S*b);}return{CL,Cl};});
}

/* the derivatives at a trim, in settled air: each by central differences on the panels, made non-dimensional on the wing's
   area, span and mean chord; C_m alpha-dot from the downwash's record filled as if alpha had been rising */
function derivsAt(name,H,tr){
 const af=W.resolve(name),b=W.body(name,{psi:0}),world={datum:H,steady:true};b.ctl[0]=tr.de||0;
 const V=tr.V,q=0.5*A.at(H).rho*V*V,qSc=q*af.S*af.mac,qSb=q*af.S*af.span,a0=tr.alpha,e=1e-4;
 const set=(al,be,p,qq,r)=>{b.vn=V*DM.cos(al)*DM.cos(be);b.ve=V*DM.sin(be);b.vd=V*DM.sin(al)*DM.cos(be);b.p=p;b.q=qq;b.r=r;return Object.assign({},W.wrench(b,world));};
 const d=f=>(f(e)-f(-e))/(2*e);
 const Mad=ad=>{const h=1/W.SUB;W.ringClear(b);for(let k=W.RING-1;k>=1;k--){set(a0-ad*k*h,0,0,0,0);W.ringPush(b,-k*h,W.wingCL(b,{datum:H}));}set(a0,0,0,0,0);return W.wrench(b,{datum:H},0).my;};
 return{Cma:d(x=>set(a0+x,0,0,0,0).my)/qSc,Cmq:d(x=>set(a0,0,0,x,0).my)/qSc*2*V/af.mac,Cmad:(Mad(0.05)-Mad(-0.05))/0.1/qSc*2*V/af.mac,
  Clb:d(x=>set(a0,x,0,0,0).mx)/qSb,Cnb:d(x=>set(a0,x,0,0,0).mz)/qSb,Clp:d(x=>set(a0,0,x,0,0).mx)/qSb*2*V/af.span,Cnr:d(x=>set(a0,0,0,0,x).mz)/qSb*2*V/af.span};}
/* the draft's rules (its section 3), from an airframe's figures: the neutral point by the tail volume and the downwash
   (and the wing's height over the centre of gravity, whose lift tips forward with alpha in the body's axes), the tail's
   pitch damping and its lag, the dihedral's roll (and the fin's, above the centre), the elliptic wing's roll damping, the
   fin's weathercock (less the fuselage's) and its yaw damping */
function rulesOf(o){const VH=o.St*o.lt/(o.S*o.c),VV=o.Sv*o.lv/(o.S*o.b),de=2*o.a/(PI*o.A),hn=0.25+o.eta*VH*(o.at/o.a)*(1-de);
 return{Cma:-o.a*(hn-o.h)-(o.zw/o.c)*(o.CL+o.a*o.alpha),Cmq:-2.2*o.eta*o.at*VH*o.lt/o.c,Cmad:-2*o.eta*o.at*VH*(o.lt/o.c)*de,
  Clb:-o.a*o.G*(1+2*o.lam)/(6*(1+o.lam))-o.eta*o.av*(o.Sv/o.S)*(o.zv/o.b)*(1+o.sw),Clp:-o.a*o.kp/8,
  Cnb:o.eta*VV*o.av*(1+o.sw)-1.3*o.Vol*o.Df/(o.S*o.b*o.Wf),Cnr:-2*o.eta*VV*o.av*o.lv/o.b};}

test('the derivatives from the panels at trim, against the draft\'s rules of thumb worked from each airframe\'s own figures',()=>{
 const f=W.trim('fighter',{h:1000,V:100}),g=W.trimGlide('glider',1000);
 g.CL=g.m*A.gEff(1000,g.V)*DM.cos(g.gamma)/(0.5*A.at(1000).rho*g.V*g.V*W.resolve('glider').S);
 W.mark({name:'fighter-nofuselage',parent:'fighter',why:'its fuselage\'s forces taken away, to see their share',changes:[{op:'removeEffect',part:'fuselage',effect:'fuselage'}]});
 const kp=A_=>(1+6/(PI*A_))/(1+12/(PI*A_));
 /* the fighter's sidewash by DATCOM from its own figures, (0.724 + 3.06 (S_v / S) / (1 + cos sweep) + 0.4 z_w / d + 0.009 A)
    / eta - 1, against the figure its fin carries (a misadded sum gave 0.08) */
 const fin=W.resolve('fighter').parts.find(P=>P.id==='fin'),swF=(0.724+3.06*(1.6/22.51)/2+0.4*0.35/1.45+0.009*5.573)/0.9-1,swG=fin.fx.find(e=>e.def.name==='sidewash').fig.k;
 say('the fighter\'s sidewash: DATCOM\'s from its figures',swF.toFixed(4)+', its fin\'s figure',swG);
 assert.ok(Math.abs(swG-swF)<0.001,'the sidewash by its derivation');
 const sets=[['fighter',derivsAt('fighter',1000,f),derivsAt('fighter-nofuselage',1000,f),rulesOf({S:22.51,b:11.2,c:2.12,A:5.573,a:4.3,h:0.28,St:3.6,lt:5.26,at:3.8,eta:0.9,Sv:1.6,lv:5.45,av:2.6,zv:1.03,G:6*DEG,lam:0.42,sw:swF,
    Vol:5.07,Df:1.45,Wf:1.0,kp:kp(5.573),zw:-0.096,CL:f.CL,alpha:f.alpha}),{Cma:[-0.6,-0.3],Cmq:[-15,-10],Clb:[-0.1,-0.05],Clp:[-0.45,-0.45],Cnb:[0.06,0.1],Cnr:[-0.2,-0.1]}],
  ['glider',derivsAt('glider',1000,g),null,rulesOf({S:10.5,b:15,c:0.7,A:21.43,a:5.46,h:0.35,St:1.0,lt:4.23,at:4.12,eta:0.9,Sv:0.9,lv:4.03,av:2.56,zv:0.55,G:2*DEG,lam:0.45,sw:0.05,
    Vol:0,Df:0,Wf:1,kp:kp(21.43),zw:0.315,CL:g.CL,alpha:g.alpha}),null]];
 /* (why this airframe falls outside the draft's band for WW2 fighters, where it does) */
 const why={Cmq:'its own tail volume (0.40) and arm (2.5 chords) give -7.4 by the rule itself; the model has the tail\'s part of that exactly, and the tenth the rule adds for the wing and fuselage is not here (the fuselage\'s crossflow goes with its square: nothing at small rates)',
  Clb:'six degrees of dihedral on a low wing, whose fuselage takes some back (not modelled): the rule itself gives this',
  Cnr:'the fin\'s own share is the rule\'s; its fin volume (0.035) is a small one'};
 for(const [name,D,Dn,R,range] of sets){const tr=name==='fighter'?f:g;say(name+' at its trim, alpha',(tr.alpha/DEG).toFixed(2),'deg, C_L',tr.CL.toFixed(3)+':');
  /* (a band's ends taken to the figures it is given in: within a twentieth of each) */
  for(const k of ['Cma','Cmq','Cmad','Clb','Clp','Cnb','Cnr']){const got=D[k],want=R[k],r=range&&range[k],lo=r&&Math.min(...r),hi=r&&Math.max(...r),inside=r&&got>=lo-0.05*Math.abs(lo)&&got<=hi+0.05*Math.abs(hi);
   let note='';if(Dn&&k==='Cma')note=' Without its fuselage '+Dn.Cma.toFixed(4)+': its Munk moment adds '+(D.Cma-Dn.Cma).toFixed(4)+'.';
   if(Dn&&k==='Cnb')note=' Without its fuselage '+Dn.Cnb.toFixed(4)+': the fuselage takes '+(Dn.Cnb-D.Cnb).toFixed(4)+' (the forebody\'s Munk moment, Allen and Perkins; the rule\'s whole-body term takes '+(1.3*5.07*1.45/(22.51*11.2)).toFixed(4)+').';
   const band=!r?'':' WW2 fighters '+(lo===hi?'about '+lo:lo+' to '+hi)+(inside?'.':', outside: '+(why[k]||'')+'.');
   say('   ',k.padEnd(5),got.toFixed(4).padStart(9),'against the rule\'s',want.toFixed(4).padStart(9),('('+((got/want-1)*100).toFixed(1)+' %).').padStart(10)+band+note);
   assert.ok(Math.sign(got)===Math.sign(want)&&Math.abs(got/want-1)<0.25,name+' '+k);}}
});

/* the spin: the fighter gliding at 50 m/s at 3 km, then full aft stick and full right rudder, ailerons neutral; after three
   turns about the vertical either the drill (rudder full against; half a second later the stick forward to neutral; the
   ailerons neutral throughout; the rudder central once the turning stops, then the elevator back to its trim to ease out
   of the dive) or nothing. o: another airframe (name), an aileron held through the drill until the turning stops (ail, rad),
   or only until alpha first falls under 15 degrees (centre); the rudder alone in place of the drill (rudder: reversed, the
   stick held back, the ailerons central, as NACA recovered its models; the run ends when the turning ceases, through
   nought or under 0.3 rad/s with alpha under 15 degrees); another height (H, m), and that height held (hold: the body put
   back there after every step, as a spin tunnel's rising air holds a model) */
function spinRun(drill,secs,o){
 const nm=(o&&o.name)||'fighter',H=(o&&o.H)||3000,tr=W.trim(nm,{h:H,V:50}),af=W.resolve(nm);
 const b=W.body(nm,{n:0,e:0,d:-H,psi:0,theta:tr.theta,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});
 b.cmd[0]=b.ctl[0]=tr.de;const C=new Float64Array(9),rec=[],marks=[];let turns=0,phase=0,tRec=-1,tStop=-1,centred=false;
 /* each wing's tip panels' separation points (the right is the spin's inner wing) */
 const sep=side=>af.parts.filter(P=>P.kind==='wing'&&Math.sign(P.at[1])===side).map(P=>P.fx.find(e=>e.def.name==='stall').off);
 const R=sep(1),L=sep(-1),mean=offs=>offs.reduce((s,o)=>s+b.s[o],0)/offs.length;
 for(let i=0;i<30*secs;i++){const t=i/30;
  if(phase===0&&t>=1){phase=1;marks.push({t,what:'STICK BACK, FULL RIGHT RUDDER'});}
  if(phase===1){b.cmd[0]=28*DEG;b.cmd[2]=28*DEG;b.cmd[1]=0;if(drill&&turns>=3){phase=2;tRec=t;marks.push({t,what:'RUDDER AGAINST'});}}
  if(phase===2){b.cmd[2]=-28*DEG;b.cmd[1]=o&&o.centre&&centred?0:(o&&o.ail)||0;
   if(o&&o.rudder){const w=rec.at(-1).wD;if(w<=0||(Math.abs(w)<0.3&&b.alpha<15*DEG)){tStop=t;marks.push({t,what:'TURNING STOPPED'});break;}}
   else{if(t>=tRec+0.5&&b.cmd[0]!==0){b.cmd[0]=0;marks.push({t,what:'STICK FORWARD'});}
    if(b.cmd[0]===0&&Math.abs(rec.at(-1).wD)<0.3&&b.alpha<15*DEG){phase=3;tStop=t;b.cmd[2]=0;b.cmd[1]=0;marks.push({t,what:'RUDDER CENTRAL'});}}}
  if(phase===3&&t>=tStop+1)b.cmd[0]=tr.de;
  W.step(b,{datum:0},1/30);if(o&&o.hold){b.d=-H;b.n=0;b.e=0;}W.dcm(b,C);const wD=C[6]*b.p+C[7]*b.q+C[8]*b.r;turns+=wD/30/(2*PI);
  if(phase===2&&b.alpha<15*DEG)centred=true;
  rec.push({t:b.t,phase,alpha:b.alpha,beta:b.beta,wD,V:b.tas,vd:b.vd,h:-b.d,turns,xR:mean(R),xL:mean(L),yDown:C[7]});
  if(-b.d<300)break;}
 return{rec,marks,tRec,tStop,b,tr};}

test('the spin: stick back and full rudder at the stall, one wing deeper stalled, the roll damping turned to drive; the drill stops it, no drill does not',()=>{
 /* the roll damping in settled air at alpha, full aft stick: negative while the wing holds, positive (autorotation) past
    its stall */
 const af=W.resolve('fighter'),b0=W.body('fighter',{psi:0}),world={datum:3000,steady:true};b0.ctl[0]=28*DEG;
 const Clp=al=>{b0.vn=50*DM.cos(al);b0.ve=0;b0.vd=50*DM.sin(al);b0.p=0.01;const a=W.wrench(b0,world).mx;b0.p=-0.01;const c=W.wrench(b0,world).mx;b0.p=0;
  return (a-c)/0.02/(0.5*A.at(3000).rho*2500*af.S*af.span)*100/af.span;};
 const lp=[5,10,15,20,25,30,40].map(a=>[a,Clp(a*DEG)]);
 say('the roll damping C_lp by alpha, full aft stick:',lp.map(([a,v])=>a+' deg '+v.toFixed(3)).join(', ')+': past the stall a roll drives itself');
 assert.ok(Clp(10*DEG)<0&&Clp(20*DEG)>0);
 const held=spinRun(false,40),dr=spinRun(true,40),r=dr.rec,tR=dr.tRec;
 /* the developed spin: from the end of its first turn to the drill */
 const dev=r.filter(x=>x.phase===1&&x.turns>1),avg=k=>dev.reduce((s,x)=>s+x[k],0)/dev.length;
 const sPerTurn=(dev.at(-1).t-dev[0].t)/(dev.at(-1).turns-dev[0].turns);
 const last=dev.filter(x=>x.turns>dev.at(-1).turns-1),first=dev.filter(x=>x.turns<2);
 /* (the words worked out from the numbers beside them: the mode by RM L8D28's split, flat from alpha 40, and the swing
    dying only if its last turn's is under its first's) */
 const mA=a=>a.reduce((s,x)=>s+x.alpha,0)/a.length/DEG,swg=a=>(Math.max(...a.map(x=>x.alpha))-Math.min(...a.map(x=>x.alpha)))/DEG;
 const how=(mA(last)>=40?'flat':'steep')+' at '+mA(last).toFixed(1)+', its swing '+(swg(last)<swg(first)?'dying':'not dying')+', '+swg(first).toFixed(1)+' deg in its first turn and '+swg(last).toFixed(1)+' in its last';
 say('it departs: alpha',(Math.max(...r.filter(x=>x.t<4).map(x=>x.alpha))/DEG).toFixed(1),'deg within 3 s; the developed spin to the right:',sPerTurn.toFixed(2),'s a turn ('+avg('wD').toFixed(2),'rad/s about the vertical), alpha',(avg('alpha')/DEG).toFixed(1),'deg (from',(Math.min(...dev.map(x=>x.alpha))/DEG).toFixed(0),'to',(Math.max(...dev.map(x=>x.alpha))/DEG).toFixed(0)+', and',(Math.min(...last.map(x=>x.alpha))/DEG).toFixed(0),'to',(Math.max(...last.map(x=>x.alpha))/DEG).toFixed(0),'in its last turn before the drill: '+how+'), airspeed',avg('V').toFixed(1),'m/s, descending',avg('vd').toFixed(1),'m/s,',(avg('vd')*sPerTurn).toFixed(0),'m a turn');
 say('   its inner (right) wing deeper stalled: the mean separation point of its panels',avg('xR').toFixed(3),'against the outer wing\'s',avg('xL').toFixed(3),'(1 attached, 0 separated at the leading edge)');
 assert.ok(sPerTurn>1&&sPerTurn<8&&avg('wD')>0.8&&avg('alpha')>15*DEG&&avg('xR')<avg('xL'));
 /* the drill */
 const iS=r.findIndex(x=>x.t>=dr.tStop),after=r.filter(x=>x.t>dr.tStop&&x.t<dr.tStop+6);
 const turnsToStop=r[iS].turns-r.find(x=>x.t>=tR).turns,turnsAfter=after.at(-1).turns-after[0].turns,aMax=Math.max(...after.map(x=>x.alpha));
 say('the drill at',tR.toFixed(1),'s ('+dr.marks.map(m=>m.what.toLowerCase()+' '+m.t.toFixed(1)+' s').join(', ')+'): the turning stopped',(dr.tStop-tR).toFixed(1),'s and',turnsToStop.toFixed(2),'turns after it began, at',r[iS].h.toFixed(0),'m; in the 6 s after (easing out of the dive),',turnsAfter.toFixed(2),'turns more and alpha never above',(aMax/DEG).toFixed(1),'deg');
 assert.ok(dr.tStop>0&&turnsToStop<3&&Math.abs(turnsAfter)<0.5&&aMax<16*DEG);
 /* no drill: the same 8 s after the drill's moment, still spinning */
 const hs=held.rec.filter(x=>x.t>=tR&&x.t<tR+8),htn=hs.at(-1).turns-hs[0].turns,hEnd=mA(held.rec.filter(x=>x.t>held.rec.at(-1).t-5));
 say('with no drill, in the same 8 s it turned',htn.toFixed(2),'more turns, at',(hs.reduce((s,x)=>s+x.wD,0)/hs.length).toFixed(2),'rad/s and alpha',(hs.reduce((s,x)=>s+x.alpha,0)/hs.length/DEG).toFixed(1),'deg: still spinning, down to',held.rec.at(-1).h.toFixed(0),'m after',held.rec.at(-1).turns.toFixed(1),'turns, at alpha',hEnd.toFixed(1),'over its last 5 s: '+(hEnd>=40?'flat':'steep'));
 assert.ok(htn>1.5);
 /* OPEN (design R5): the rudder alone, NACA's recovery, from the same spin after three turns: reversed, the stick held
    back, the ailerons central. The NACA fighters' steep spins at those controls recovered so: the P-36A's (alpha
    30, 9D) in 1 turn, RM L7E15 pp. 165-166, and the XF6F-3's (alpha about 25, over 324 fps) in 1 3/4, p. 128. Here the
    spin sits near 31 deg of sideslip with its fin stalled, where reversing the rudder changes the fin's force little;
    what bears on it and is not modelled (the fuselage blanketing the fin, the fin root in the crossflow's wake, the inner
    wing's wake over the fin) wants a source for its size before it is built. Printed, not asserted */
 const ru=spinRun(true,40,{rudder:true}),r3=ru.rec.find(x=>x.t>=ru.tRec),rps=a=>a.reduce((s,x)=>s+x.wD,0)/a.length/(2*PI);
 const roBefore=ru.rec.filter(x=>x.t<=ru.tRec&&x.turns>r3.turns-1),roEnd=ru.rec.filter(x=>x.t>ru.rec.at(-1).t-2);
 say('OPEN (R5): the rudder alone, reversed after 3 turns with the stick held back and the ailerons central (NACA\'s recovery):',
  ru.tStop>0?'its turning stopped after '+(ru.rec.at(-1).turns-r3.turns).toFixed(2)+' turns':'never: '+(ru.rec.at(-1).turns-r3.turns).toFixed(1)+' turns in '+(ru.rec.at(-1).t-ru.tRec).toFixed(1)+' s to '+ru.rec.at(-1).h.toFixed(0)+' m, its rate from '+rps(roBefore).toFixed(2)+' to '+rps(roEnd).toFixed(2)+' turns a second, its speed to '+(roEnd.reduce((s,x)=>s+x.V,0)/roEnd.length).toFixed(0)+' m/s',
  '(the NACA fighters\' steep spins at those controls: the P-36A 1 turn, the XF6F-3 1 3/4; RM L7E15 pp. 166, 128)');
 /* past the stall the surfaces still turn the plate, at 60 m/s in settled air: the whole elevator travel (up less down)
    noses it up, the whole aileron travel (right less left) rolls it right (on a separated panel they did nothing, and the
    elevator worked backwards from 25 degrees; just past the tail's stall it still does a little, where full up elevator
    unstalls the tail) */
 const sb=W.body('fighter',{psi:0}),sw={datum:3000,steady:true},q60=0.5*A.at(3000).rho*3600;
 const st=(al,de,da,be)=>{sb.ctl.fill(0);sb.ctl[0]=de||0;sb.ctl[1]=da||0;be=be||0;sb.vn=60*DM.cos(al)*DM.cos(be);sb.ve=60*DM.sin(be);sb.vd=60*DM.sin(al)*DM.cos(be);sb.p=sb.q=sb.r=0;return Object.assign({},W.wrench(sb,sw));};
 const bite=[25,30,40,50,60].map(a=>{const al=a*DEG;return{a,m:(st(al,28*DEG).my-st(al,-23*DEG).my)/(q60*af.S*af.mac),l:(st(al,0,18.46*DEG).mx-st(al,0,-18.46*DEG).mx)/(q60*af.S*af.span)};});
 say('past the stall, the whole travel of each surface:',bite.map(x=>x.a+' deg: elevator C_m '+x.m.toFixed(4)+', ailerons C_l '+x.l.toFixed(4)).join('; '));
 for(const x of bite){if(x.a>=40)assert.ok(x.m>0.05,'the elevator at '+x.a+' deg');if(x.a>=30)assert.ok(x.l>0.005,'the ailerons at '+x.a+' deg');}
 /* the fin's shadow across 90 degrees of sideslip at alpha 40: it fades with the flow in the plane of symmetry (it switched
    off there, and the side force jumped) */
 const s1=st(40*DEG,0,0,89.99*DEG),s2=st(40*DEG,0,0,90.01*DEG),kY=q60*af.S;
 say('at alpha 40 from 89.99 to 90.01 deg of sideslip: C_Y',(s1.fy/kY).toFixed(4),'to',(s2.fy/kY).toFixed(4)+', C_n',(s1.mz/(kY*af.span)).toFixed(4),'to',(s2.mz/(kY*af.span)).toFixed(4));
 assert.ok(Math.abs(s2.fy-s1.fy)/kY<0.001&&Math.abs(s2.mz-s1.mz)/(kY*af.span)<0.001,'the shadow across 90 degrees of sideslip');
 /* the departure criteria from the panels (the draft's section 6), at 50 m/s with the elevator that balances each alpha,
    and the flight: alpha held there by the elevator alone, feet and ailerons central, from 1 degree of sideslip. Where
    C_n beta,dyn = C_n beta cos alpha - (Izz / Ixx) C_l beta sin alpha is positive the sideslip dies away; where the
    stalled wing has turned the dihedral's roll round and made it negative, it grows: a departure */
 const dq=0.5*A.at(1000).rho*2500*af.S*af.span,dw={datum:1000,steady:true},db=W.body('fighter',{psi:0});
 const dat=(al,be,de,da)=>{db.ctl.fill(0);db.ctl[0]=de;db.ctl[1]=da||0;db.vn=50*DM.cos(al)*DM.cos(be);db.ve=50*DM.sin(be);db.vd=50*DM.sin(al)*DM.cos(be);db.p=db.q=db.r=0;return Object.assign({},W.wrench(db,dw));};
 const deOf=(al,at)=>{let lo=-23*DEG,hi=28*DEG;const mlo=at(al,0,lo).my;if((mlo>0)===(at(al,0,hi).my>0))return 28*DEG;for(let i=0;i<40;i++){const m=(lo+hi)/2;if((at(al,0,m).my>0)===(mlo>0))lo=m;else hi=m;}return(lo+hi)/2;};
 const crit=a=>{const al=a*DEG,de=deOf(al,dat),e=1e-3,bp=dat(al,e,de),bm=dat(al,-e,de),ap=dat(al,0,de,e),am=dat(al,0,de,-e);
  const Cnb=(bp.mz-bm.mz)/(2*e)/dq,Clb=(bp.mx-bm.mx)/(2*e)/dq,Clda=(ap.mx-am.mx)/(2*e)/dq,Cnda=(ap.mz-am.mz)/(2*e)/dq;
  return{a,Cnb,Clb,dyn:Cnb*DM.cos(al)-af.Izz/af.Ixx*Clb*DM.sin(al),lcdp:Cnb-Clb*Cnda/Clda};};
 const cr=[10,14,16,18,20,22,24].map(crit);
 say('the departure criteria by alpha:',cr.map(c=>c.a+' deg C_n beta,dyn '+c.dyn.toFixed(4)+' (C_l beta '+c.Clb.toFixed(4)+'), LCDP '+c.lcdp.toFixed(4)).join('; '));
 const hold=a=>{const al=a*DEG,de0=deOf(al,(x,be,de)=>st(x,de)),c=W.body('fighter',{psi:0});c.ctl[0]=de0;let V=60,gam=0;
  for(let i=0;i<6;i++){c.vn=V*DM.cos(al);c.ve=0;c.vd=V*DM.sin(al);const F=W.wrench(c,sw),L=F.fx*DM.sin(al)-F.fz*DM.cos(al),D=-(F.fx*DM.cos(al)+F.fz*DM.sin(al));gam=-DM.atan2(D,L);V*=Math.sqrt(af.m*A.G0*DM.cos(gam)/L);}
  const B=W.body('fighter',{n:0,e:0,d:-3000,psi:0,theta:gam+al,phi:0,vn:V*DM.cos(gam)*DM.cos(1*DEG),ve:V*DM.sin(1*DEG),vd:-V*DM.sin(gam)});B.cmd[0]=B.ctl[0]=de0;let I=0,bmax=0;
  for(let i=0;i<30*15;i++){const e=al-B.alpha;I+=e/30;B.cmd[0]=Math.max(-23*DEG,Math.min(28*DEG,de0+2*e+I-0.3*B.q));W.step(B,{datum:0},1/30);bmax=Math.max(bmax,Math.abs(B.beta));}
  return{a,bmax,r:B.r};};
 const h16=hold(16),h18=hold(18),c16=cr.find(c=>c.a===16),c18=cr.find(c=>c.a===18);
 say('   held at 16 deg (C_n beta,dyn',c16.dyn.toFixed(4)+') the sideslip stayed within',(h16.bmax/DEG).toFixed(1),'deg; held at 18 deg (',c18.dyn.toFixed(4)+') it grew to',(h18.bmax/DEG).toFixed(1),'deg, yawing at',h18.r.toFixed(2),'rad/s: departed');
 assert.ok(c16.dyn>0&&h16.bmax<2*DEG&&c18.dyn<0&&h18.bmax>5*DEG,'the criteria against the flight');assert.ok(cr.every(c=>c.lcdp>0),'LCDP');
 /* OPEN: the ailerons in the steep spin. The draft (section 6, after NASA's spin tunnel) has the mass's lie decide them: a
    fuselage-loaded type ((Ixx - Iyy) / m b^2 negative) recovers sooner with aileron with the spin, a wing-loaded one with
    aileron against. The NACA measured that in the developed spin, and the flat spin's check (next) asserts NACA's
    outcomes there; that the mass's lie decides them is not tested (the mechanism here is not NACA's: design R4).
    Measured here in this steep spin, the fighter and a mark of it with Ixx and Iyy swapped: full aileron held through the
    drill until alpha first falls under 15 degrees, then centred (held on in the dive it rolled the airframe about its
    vertical path, which the turning about the vertical counted as spin: never stopped). Not asserted: this is a fast
    autorotation led by the roll, its outer wing flying, and the rule's inertial yaw needs a developed spin to act in */
 const ro=W.resolve('fighter');if(!W.markOf('fighter-wingloaded'))W.mark({name:'fighter-wingloaded',parent:'fighter',why:'its mass out on its wings: Ixx and Iyy swapped, for the ailerons in the spin',
  changes:[{op:'airframe',path:'inertia',to:{Ixx:ro.Iyy,Iyy:ro.Ixx,Izz:ro.Izz,Ixz:ro.Ixz}}]});
 const stopIn=(name,ail)=>{const q=spinRun(true,40,{name,ail,centre:true}),r0=q.rec.find(x=>x.t>=q.tRec);if(q.tStop<0)return Infinity;return q.rec.find(x=>x.t>=q.tStop).turns-r0.turns;};
 const shown=v=>isFinite(v)?v.toFixed(2)+' turns':'never';
 for(const name of ['fighter','fighter-wingloaded']){const R=W.resolve(name),mb=(R.Ixx-R.Iyy)/(R.m*R.span*R.span),A0=stopIn(name,0),Aw=stopIn(name,18.46*DEG),Aa=stopIn(name,-18.46*DEG);
  /* (NACA read its turns to a quarter at best, RM L7E15 pp. 7-8: closer than that, the ailerons changed nothing) */
  const rule=mb<0?Aw<A0:Aa<A0,spread=Math.max(A0,Aw,Aa)-Math.min(A0,Aw,Aa);
  say('   ',name,'((Ixx - Iyy) / m b^2',mb.toFixed(4)+'): the drill stopped it in',shown(A0),'with the ailerons central,',shown(Aw),'with aileron with the spin,',shown(Aa),'against it:',
   spread<0.25?'all within a quarter turn, NACA\'s own reading, so the ailerons change nothing here':'the draft\'s rule '+(rule?'holds':'does not hold')+' here (open: the ailerons\' own yaw on the stalled panels, which no source read gives)');}
});

/* ======== W2.1: the flat spin ===================================================================================== */
/* the controls pro-spin for a spin of sign sg (right +): the stick full back (or the elevator at de, rad, nose up +), the
   rudder full with the spin, the ailerons at ail (rad, rolling right +), the rest neutral */
function proSpin(b,sg,ail,de){b.cmd[0]=b.ctl[0]=de==null?28*DEG:de;b.cmd[1]=b.ctl[1]=ail||0;b.cmd[2]=b.ctl[2]=28*DEG*sg;for(let i=3;i<7;i++)b.cmd[i]=b.ctl[i]=0;}
/* the descent at which the fighter's own force holds its weight, turning at Om (rad/s) about the relative wind at alpha al
   in settled air at H, pro-spin: the force against the motion set equal to m g, iterated, since the rotation's share of
   the air the panels meet (Om b / 2V) moves with V */
function vHold(al,Om,sg,H,ty){const b=W.body(ty||'fighter',{psi:0}),world={datum:H,steady:true},g=A.gEff(H,0),ca=DM.cos(al),sa=DM.sin(al);proSpin(b,sg,0);let V=60;
 for(let i=0;i<30;i++){b.vn=V*ca;b.ve=0;b.vd=V*sa;b.p=Om*ca;b.q=0;b.r=Om*sa;const F=W.wrench(b,world),Vn=V*Math.sqrt(b.m*g/-(F.fx*ca+F.fz*sa));if(Math.abs(Vn-V)<1e-9)return Vn;V=Vn;}
 return V;}
/* NACA's spin tunnel (RM L8D28 p. 5, RM L57F12 p. 13): a model launched by hand into the spin with its rotation, in air
   rising to hold it where it is. Here the fighter at alpha alDeg, its wings level and its nose 90 - alpha below the
   horizon, falling straight down at the speed its own force holds, turning at rps about the vertical (right +), the
   controls pro-spin with the ailerons at ail (and the elevator at de, if given); its height held at H, its position put
   back after every step as the tunnel's air holds a model, and nothing else touched. ty: another airframe; init(b), a
   change to its states before it is launched */
function launch(alDeg,rps,ail,H,secs,de,ty,init){const sg=rps>=0?1:-1,al=alDeg*DEG,Om=rps*2*PI,V0=vHold(al,Om,sg,H,ty);
 const b=W.body(ty||'fighter',{n:0,e:0,d:-H,psi:0,theta:al-PI/2,phi:0,vn:0,ve:0,vd:V0}),C=W.dcm(b,new Float64Array(9));
 b.p=Om*C[6];b.q=Om*C[7];b.r=Om*C[8];proSpin(b,sg,ail,de);if(init)init(b);const rec=[];let turns=0;
 for(let i=0;i<30*secs;i++){W.step(b,{datum:0},1/30);b.d=-H;b.n=0;b.e=0;W.dcm(b,C);const wD=C[6]*b.p+C[7]*b.q+C[8]*b.r;turns+=wD/30/(2*PI);
  rec.push({t:b.t,alpha:b.alpha,beta:b.beta,V:b.tas,vd:b.vd,wD,yDown:C[7],turns,pq:b.p*b.q});}
 return{b,rec,V0};}
/* what a run settled to over its last `last` seconds: the means (alpha and beta in degrees, the rate about the vertical in
   turns a second, p q), alpha's swing, how far its mean moved from the `last` seconds before (NACA tabled an oscillating
   spin by one value, read to 1 deg: RM L7E15 p. 7), and the right wing's tilt below the horizontal (deg; in a right spin
   the inner wing) */
function settled(rec,last){const tE=rec.at(-1).t,S=rec.filter(x=>x.t>tE-last),P=rec.filter(x=>x.t>tE-2*last&&x.t<=tE-last);
 const mean=(k,X)=>(X||S).reduce((s,x)=>s+x[k],0)/(X||S).length,y=mean('yDown');
 return{alpha:mean('alpha')/DEG,swing:(Math.max(...S.map(x=>x.alpha))-Math.min(...S.map(x=>x.alpha)))/DEG,drift:Math.abs(mean('alpha')-mean('alpha',P))/DEG,
  beta:mean('beta')/DEG,V:mean('V'),vd:mean('vd'),rps:mean('wD')/(2*PI),pq:mean('pq'),tilt:DM.atan2(y,Math.sqrt(1-y*y))/DEG};}
/* a recovery from a settled body, its height held: set(b, t) moves the controls from t = 0, and they are held there, the
   ailerons with them, as NACA held its models' (RM L7E15 p. 5). The spin is out, its rotation ceased as NACA counted it,
   at the first moment either the turning about the vertical falls under 0.3 rad/s with alpha under 15 degrees (the
   drill's own rule), or the turning passes through nought (the reversed rudder has stopped it, and held on would start
   one the other way: a pilot centres it there). centre: a pilot's variant, not NACA's, the ailerons centred once alpha
   first falls under 15 degrees. The turns counted from the first input; Infinity if it is not out in secs, with the least
   rate it fell to (turns a second, the spin's way +) and where it ended */
function recover(from,set,H,secs,centre){const b=Object.assign({},from);for(const k of ['cmd','ctl','s','ring'])b[k]=new Float64Array(from[k]);
 const C=W.dcm(b,new Float64Array(9)),sg=Math.sign(C[6]*b.p+C[7]*b.q+C[8]*b.r)||1;let turns=0,centred=false,least=Infinity,lAt=0;
 for(let i=0;i<30*secs;i++){const t=i/30;set(b,t);if(centre&&centred)b.cmd[1]=0;W.step(b,{datum:0},1/30);b.d=-H;b.n=0;b.e=0;W.dcm(b,C);
  const wD=C[6]*b.p+C[7]*b.q+C[8]*b.r;turns+=wD/30/(2*PI);if(b.alpha<15*DEG)centred=true;if(wD*sg<least){least=wD*sg;lAt=turns*sg;}
  if((Math.abs(wD)<0.3&&b.alpha<15*DEG)||wD*sg<0)return{turns:turns*sg,t,alpha:b.alpha/DEG,how:wD*sg<0?'its turning stopped':'out'};}
 return{turns:Infinity,spun:turns*sg,secs,least:least/(2*PI),lAt,alpha:b.alpha/DEG,beta:b.beta/DEG,V:b.tas};}
const told=r=>isFinite(r.turns)?'recovers in '+r.turns.toFixed(2)+' turns ('+r.t.toFixed(1)+' s, '+r.how+' at alpha '+r.alpha.toFixed(0)+')':'never recovers ('+r.spun.toFixed(1)+' turns in '+r.secs+' s)';
const toldAll=r=>isFinite(r.turns)?told(r):'its turning never ceases (at least '+r.least.toFixed(2)+' turns a second, after '+r.lAt.toFixed(2)+' turns; '+r.spun.toFixed(1)+' turns in '+r.secs+' s), ending '+(r.alpha<0?'inverted ':'')+'at alpha '+r.alpha.toFixed(0)+', beta '+r.beta.toFixed(0)+', '+r.V.toFixed(0)+' m/s';

test('the flat spin: launched flat it settles in its NACA twins\' band of alpha and rate; the rudder and the stick reversed together stop it, sooner than the rudder alone; the stick forward raises its rate; ailerons with steepen it, against flatten it and slow its recovery; the flatter the slower; the pilot\'s own entry finds it high up; the first build\'s larger pitch inertia spins flatter',()=>{
 /* the inertia it spins with: in a steady spin only its differences act, NACA's three parameters, against ten WW2 fighters'
    worked from their own pages' weights, spans and inertias (RM L7E15; RM L8D28 table II, model 1: NACA printed the
    P-47D's as -27, -208 and +235, 6.8 % above its own page's -25, -195 and +220). Against the ten it was Roskam's pitch
    radius that was out (design R1), so the fighter takes theirs: the pitch inertia is printed against theirs too */
 const af=W.resolve('fighter'),mb=af.m*af.span*af.span,par=[af.Ixx-af.Iyy,af.Iyy-af.Izz,af.Izz-af.Ixx].map(v=>v/mb*1e4);
 const TEN=[[-155,-15],[-195,-63],[156,220]],TENIY=[0.0180,0.0237],sgn=v=>(v>0?'+':'')+v.toFixed(0);
 const where=(v,[lo,hi],f)=>v<lo?' (under the ten\'s '+f(lo)+')':v>hi?' (above the ten\'s '+f(hi)+')':'';
 say('its inertia',[af.Ixx,af.Iyy,af.Izz,af.Ixz].map(v=>v.toFixed(0)).join(' / '),'kg m^2 ('+af.own.from+'); (Ix - Iy), (Iy - Iz), (Iz - Ix) over m b^2:',par.map((v,k)=>sgn(v)+where(v,TEN[k],sgn)).join(', '),'x 1e-4 (ten NACA fighters:',TEN.map(([a,b])=>sgn(a)+' to '+sgn(b)).join(', ')+'); Iyy / m b^2',(af.Iyy/mb).toFixed(4)+(where(af.Iyy/mb,TENIY,v=>v.toFixed(4))||' (the ten\'s '+TENIY.map(v=>v.toFixed(4)).join(' to ')+')'));
 /* 1. NACA's launch at 3 km, the ailerons central: alpha 50 and 0.42 turns a second, settled over the last 15 s of 60.
    Its NACA twins' flat spins at normal controls, each taken to this airframe at 3 km at its own alpha, Omega b / 2V (on
    the descent, NACA's V) and C_V = 2 (W/S) / rho V^2, rho at its test height. A row: the name, (Ix - Iy) / m b^2 x 1e4
    as printed, W lb, S ft^2, b ft, the test height ft, alpha deg, Omega rps (null: not given), V fps, the inner wing's
    tilt (deg, down +; null: not given), the turns to recover by rudder reversal (null: not tried), and the page. RM
    L7E15 p. 13: more negative than -50 is fuselage-loaded, as this airframe is (-103); nearer nought the ailerons' and
    the elevator's effects reverse, as for the P-39D and the P-47D. The asserts widen alpha and the rate by NACA's own
    stated precision (L7E15 pp. 7-8: alpha +-1 deg, the rate +-2 %, the turns +-1/2 read by eye); the words printed are
    against the twins' own edges */
 const TWINS=[
  ['P-39D',-32,7406,213.22,34.00,6000,41,0.42,222,0,1.75,'RM L7E15 p. 179, wandering and oscillatory'],
  ['P-36A',-102,5531,236,37.28,12000,45,null,185,null,2,'p. 166'],
  ['P-40F right',-78,8488,236,37.29,12000,37,0.44,229,4,1,'p. 199, wandering and oscillatory'],
  ['P-40F left',-78,8488,236,37.29,12000,60,0.45,182,-3,4,'p. 199'],
  ['P-40E left',-67,8011,236,37.29,12000,45,0.40,197,-5,2,'p. 199, wandering'],
  ['XF4F-3',-103,5824,260,38.00,12000,49,0.44,176,0,1.75,'p. 122'],
  ['P-47D',-27,12692,300,40.78,10000,45,0.40,220,2,2.5,'p. 218 ff.'],
  ['L8D28 model 1',-87,8860,243,35.58,15000,44,0.42,224,null,null,'RM L8D28 table I']];
 const FT=0.3048,LBF=4.4482216152605,H=3000,FA=18.46*DEG,rho=A.at(H).rho,WS=af.m*A.gEff(H,0)/af.S;
 const within=(v,[lo,hi],add,mul)=>v>=(lo-add)*(1-mul)&&v<=(hi+add)*(1+mul);
 const tw=TWINS.map(([n,mp,Wlb,Sft,bft,hft,al,om,vf,tilt,turns])=>{const ra=A.at(hft*FT).rho,V=vf*FT,CV=2*Wlb*LBF/(Sft*FT*FT)/(ra*V*V),vd=Math.sqrt(2*WS/(rho*CV));
  const wh=om==null?null:om*2*PI*bft*FT/(2*V),rps=wh==null?null:wh*2*vd/af.span/(2*PI);return{n,mp,alpha:al,CV,CN:CV/DM.sin(al*DEG),vd,wh,rps,s:rps&&1/rps,m:rps&&vd/rps,tilt,turns};});
 const FUS=tw.filter(x=>x.mp<-50),edge=(set,k)=>{const h=set.filter(x=>x[k]!=null),lo=h.reduce((a,x)=>x[k]<a[k]?x:a),hi=h.reduce((a,x)=>x[k]>a[k]?x:a);return{v:[lo[k],hi[k]],lo:lo.n,hi:hi.n};};
 const B={},BF={};for(const k of ['alpha','rps','vd','wh','CV','CN','s','m','tilt','turns']){B[k]=edge(tw,k);BF[k]=edge(FUS,k);}
 const c=launch(50,0.42,0,H,60),s=settled(c.rec,15),whOf=x=>x.rps*2*PI*af.span/(2*x.vd),CVof=(x,h)=>2*af.m*A.gEff(h,0)/af.S/(A.at(h).rho*x.vd*x.vd);
 const CV=CVof(s,H),CN=CV/DM.sin(s.alpha*DEG);
 say('launched as NACA launched its models, at 3 km held: alpha 50, wings level, 0.42 turns a second, falling',c.V0.toFixed(1),'m/s (its own force\'s). It settles at alpha',s.alpha.toFixed(1),'deg (its last two 15 s means',s.drift.toFixed(2),'deg apart, swinging',s.swing.toFixed(2)+'), beta',s.beta.toFixed(1)+',',
  s.rps.toFixed(3),'turns a second, falling',s.vd.toFixed(1),'m/s, the inner wing',Math.abs(s.tilt).toFixed(1),'deg',s.tilt<0?'up':'down');
 say('   against its twins\' flat spins at normal controls, taken to it at 3 km ('+tw.length+' spins of '+new Set(tw.map(x=>x.n.split(' ')[0])).size+' fighters; the '+FUS.length+' fuselage-loaded among them, more negative than -50, leave out the '+tw.filter(x=>x.mp>=-50).map(x=>x.n+' ('+x.mp+')').join(' and ')+'):');
 const row=(lab,v,k,dp)=>{const b=B[k],f=BF[k],e=x=>x.toFixed(dp),w=v<b.v[0]?'under':v>b.v[1]?'over':'inside';
  say('     ',lab.padEnd(18),e(v).padStart(7),' twins',e(b.v[0]),'('+b.lo+') to',e(b.v[1]),'('+b.hi+'); fuselage-loaded',e(f.v[0]),'('+f.lo+') to',e(f.v[1]),'('+f.hi+'):',w+(w==='inside'&&(v<f.v[0]||v>f.v[1])?', but outside the fuselage-loaded':''));return w;};
 row('alpha, deg',s.alpha,'alpha',1);row('turns a second',s.rps,'rps',3);row('Omega b / 2V',whOf(s),'wh',3);row('C_V',CV,'CV',3);row('C_N = C_V / sin a',CN,'CN',3);
 row('s a turn',1/s.rps,'s',2);row('m a turn',s.vd/s.rps,'m',0);row('descent, m/s',s.vd,'vd',1);const wt=row('inner wing, down +',s.tilt,'tilt',1);
 /* the descent, open (design R3): the bands are NACA's model data, and below alpha 45 NACA found the airplane flatter and
    slower than its model (TN 2134 conclusions 2 and 4; RM L7E15 p. 7), so its +-5 % on V is the tunnel's precision, not
    agreement. The twins' top is the P-39D's alone, a near-neutral loading whose spin NACA marks wandering and
    oscillatory (p. 179); the fuselage-loaded twins spun higher, so part of the gap to them is the lower alpha: each
    twin's C_N carried to this alpha shows the rest */
 const atA=set=>Math.max(...set.map(x=>Math.sqrt(2*WS/(rho*x.CN*DM.sin(s.alpha*DEG))))),pc=(a,b)=>(a>=b?'over by ':'under by ')+Math.abs((a/b-1)*100).toFixed(1)+' %';
 say('   OPEN (R3), the descent:',s.vd.toFixed(1),'m/s, its normal force C_N',CN.toFixed(3),(CN<B.CN.v[0]?'under every twin\'s':CN<BF.CN.v[0]?'under every fuselage-loaded twin\'s':'among theirs'),'('+B.CN.lo,B.CN.v[0].toFixed(3)+'; the fuselage-loaded',BF.CN.v[0].toFixed(3),'to',BF.CN.v[1].toFixed(3)+').',
  'Against the twins\' top',B.vd.v[1].toFixed(1),'('+B.vd.hi+'),',pc(s.vd,B.vd.v[1])+'; the fuselage-loaded twins\'',BF.vd.v[1].toFixed(1),'('+BF.vd.hi+'),',pc(s.vd,BF.vd.v[1])+';',
  'at its own alpha, each twin\'s C_N held, against their tops',pc(s.vd,atA(tw)),'and',pc(s.vd,atA(FUS))+'. The bands are model data, and below alpha 45 an airplane spun flatter and slower than its model: NACA\'s +-5 % on V is the tunnel\'s precision, not agreement');
 if(wt!=='inside')say('   OPEN (R6): the inner wing',Math.abs(s.tilt).toFixed(1),'deg',(s.tilt<0?'up':'down')+', where the twins\' ran from',Math.abs(B.tilt.v[0]),'up to',B.tilt.v[1],'down, and models sideslip 5 to 10 deg more outward than their airplanes (RM L7E15 p. 7)');
 assert.ok(within(s.alpha,B.alpha.v,1,0),'alpha in the twins\' flat band');assert.ok(within(s.rps,B.rps.v,0,0.02),'the rate in their band');
 assert.ok(s.drift<=1,'settled: its last two 15 s means of alpha within NACA\'s 1 deg');
 /* 2. recovery NACA's two ways from the same spin, the ailerons held: the rudder and the elevator reversed together, the
    stick full forward (NACA's simultaneous reversal), and the rudder alone reversed fast and fully, the stick held back.
    For loadings as fuselage-heavy as this one TN 1045 (pp. 5-6) found the simultaneous reversal needing less of the
    tail's damping than the rudder alone, and the like-loaded twins came out of their flat spins that way in 1 1/2 to
    2 1/2 turns (RM L7E15: the XF4F-3 2 1/2 from alpha 49, p. 122; the P-39D 1 1/2 from 41, p. 178; the P-36A 2 from 44,
    p. 166). Asserted: the simultaneous reversal recovers it, and sooner than the rudder alone. The turns against the
    twins' are printed, open; so is the rudder alone, which takes it steep and leaves it turning there (the steep spin's
    rudder recovery, open since W2) */
 const naca=ail=>b=>{b.cmd[2]=-28*DEG;b.cmd[1]=ail;},simul=ail=>b=>{b.cmd[2]=-28*DEG;b.cmd[0]=-23*DEG;b.cmd[1]=ail;};
 const sim=recover(c.b,simul(0),H,40),rc=recover(c.b,naca(0),H,40);
 say('the rudder and the elevator reversed together, the stick full forward (NACA\'s simultaneous reversal): it',told(sim)+'; its twins 1 1/2 to 2 1/2'+(within(sim.turns,[1.5,2.5],0.5,0)?'':' (OPEN: outside theirs, NACA\'s half turn read by eye allowed)'));
 say((isFinite(rc.turns)?'':'OPEN: ')+'the rudder reversed alone, the stick held back:',toldAll(rc)+'; the twins took',B.turns.v[0],'to',B.turns.v[1],'turns, mostly 1 3/4 to 2 1/2 (the nearest, the P-40E\'s right spin at alpha 37, 1 1/2 with its elevator neutral, RM L7E15)');
 assert.ok(isFinite(sim.turns),'NACA\'s simultaneous reversal recovers it');assert.ok(sim.turns<rc.turns,'sooner than the rudder alone');
 /* 3. the stick full forward, the rudder held with, the ailerons central. In every like-for-like pair of its twins' spins
    (RM L7E15's charts; a row: the name, the rate rps and V fps with the stick back, then full forward) the rate rose, and
    Omega b / 2V with it. Asserted: the rate rises. How much is printed, open */
 const PAIRS=[['P-40E left',0.40,197,0.50,200],['P-40F left',0.45,182,0.50,176],['P-40F right',0.44,229,0.59,213],['P-39D',0.42,222,0.54,171],
  ['P-47D',0.40,220,0.50,192],['XF4U-1',0.47,173,0.59,161],['XF6F-3',0.44,210,0.56,196],['XF4F-3',0.44,176,0.60,135]];
 const up=(a,b)=>(a/b-1)*100,pr=PAIRS.map(([n,r0,v0,r1,v1])=>({n,r:up(r1,r0),w:up(r1/v1,r0/v0)})),rng=k=>Math.min(...pr.map(x=>x[k])).toFixed(0)+' to '+Math.max(...pr.map(x=>x[k])).toFixed(0);
 const kind=x=>(x.alpha>=40?'flat':'steep')+' at alpha '+x.alpha.toFixed(1)+', '+x.rps.toFixed(3)+' turns a second, '+x.vd.toFixed(1)+' m/s';
 const fw=launch(50,0.42,0,H,60,-23*DEG),sf=settled(fw.rec,15);
 say('the stick full forward, the rudder held with: it settles',kind(sf)+'; its rate up',up(sf.rps,s.rps).toFixed(1),'% and its Omega b / 2V up',up(whOf(sf),whOf(s)).toFixed(1),'%. OPEN, its size: the twins\'',pr.length,'like-for-like pairs rose',rng('r'),'% and',rng('w'),'%');
 assert.ok(sf.rps>s.rps,'the stick forward raises the rate');
 /* 4. the ailerons, against NACA's outcomes for fuselage-loaded fighters (RM L7E15 p. 13): with the spin they steepen it,
    against it they flatten it and slow its recovery. NACA's mechanism: the inner wing down with the ailerons with (up
    with them against), so that the spin's rotation turns partly into a pitch rate q, and (Ixx - Iyy) p q then yaws
    against the spin (WR L-168 p. 8; TN 2181 pp. 15-16). Here the inner wing rides up at every setting and that yaw is
    pro-spin in each: the outcomes come from the ailerons' own turn of the stalled panels' plate (design R4, open), so
    these asserts hold NACA's outcomes, not the mass's lie. The same launch with the ailerons full with, then full
    against; each recovered by the simultaneous reversal that recovers it central (step 2), and by the rudder alone, the
    ailerons held (never counts as more) */
 const wi=launch(50,0.42,FA,H,60),ag=launch(50,0.42,-FA,H,60),sw=settled(wi.rec,15),sa=settled(ag.rec,15),nt=r=>isFinite(r.turns)?r.turns.toFixed(2):'never';
 const rw=recover(wi.b,naca(FA),H,40),rwc=recover(wi.b,naca(FA),H,40,true),ra=recover(ag.b,naca(-FA),H,40),yawI=x=>(af.Ixx-af.Iyy)*x.pq;
 const sw2=recover(wi.b,simul(FA),H,40),sa2=recover(ag.b,simul(-FA),H,40);
 say('the ailerons full with the spin: it settles',kind(sw)+'; full against,',kind(sa)+'. With / central / against: alpha',[sw,s,sa].map(x=>x.alpha.toFixed(1)).join(' / '),'deg; recovered by the simultaneous reversal',[sw2,sim,sa2].map(nt).join(' / '),'turns, by the rudder alone',[rw,rc,ra].map(nt).join(' / '),
  '(RM L7E15: the P-36A with, steep and over 79 m/s; against, 53 deg and 3 1/2 turns. The XF4F-3 against, 73 to 79 deg and never)');
 say('   the inner wing',[sw,s,sa].map(x=>(x.tilt<0?'up ':'down ')+Math.abs(x.tilt).toFixed(1)).join(' / '),'deg (NACA: down with, up against); the inertia\'s yaw (Ixx - Iyy) p q',[sw,s,sa].map(x=>sgn(yawI(x))).join(' / '),'N m,',
  ([sw,s,sa].every(x=>yawI(x)>0)?'pro-spin in each':'not pro-spin in each')+' (NACA: against the spin with the ailerons with): '+(sw.tilt>0&&sa.tilt<0&&yawI(sw)<0?'NACA\'s way':sw.alpha<s.alpha&&s.alpha<sa.alpha&&sim.turns<sa2.turns?'NACA\'s outcomes, by another way (open, R4)':'not NACA\'s outcomes (open, R4)'));
 say('   OPEN: with the spin, the ailerons held as NACA held them, the simultaneous reversal:',toldAll(sw2)+'; the rudder alone:',toldAll(rw)+'; centred once alpha falls under 15 (a pilot\'s variant, not NACA\'s), the rudder alone',told(rwc)+'. NACA has no count for its twins\' aileron-with spins with the stick back but the P-40F\'s left (3 3/4 turns against 4 central, RM L7E15 p. 199), and expected the fast ones to recover in under 2 (p. 6)');
 assert.ok(sw.alpha<s.alpha&&s.alpha<sa.alpha,'ailerons with steepen it, against flatten it');assert.ok(sim.turns<sa2.turns,'ailerons against slow its recovery, or stop it');
 /* the flatter the slower: the four settled spins by alpha, their descents falling (TN 2134 p. 6: so in 23 of its 28
    pairs, model or airplane; the twins the same) */
 const byA=[sw,s,sf,sa].sort((x,y)=>x.alpha-y.alpha);
 say('the flatter, the slower: alpha',byA.map(x=>x.alpha.toFixed(1)).join(' / '),'deg, descending',byA.map(x=>x.vd.toFixed(1)).join(' / '),'m/s');
 assert.ok(byA.every((x,i)=>i===0||x.vd<byA[i-1].vd),'the flatter spin falls more slowly');
 /* 5. the pilot's own entry, the spin check's, at 7 km (well inside the heights where it ends flat held at the height,
    which begin near 5 km: the mode is chosen in the first turns, and at a basin's edge anything can tip it), held there
    90 s; alpha turn by turn (each the mean over the 1.5 s before the whole turn), so that a drift shows before it flips.
    Full scale (NASA TP-2644): alpha 25 to 35 at one turn, above 40 from six, developed after four or five */
 const en=spinRun(false,90,{H:7000,hold:true}),R=en.rec,se=settled(R,15),mu=af.m/(A.at(7000).rho*af.S*af.span),f4=tw.find(x=>x.n==='XF4F-3');
 const byTurn=[1,2,3,4,5,6].map(n=>{const i=R.findIndex(x=>x.turns>=n);if(i<0)return NaN;const S=R.slice(Math.max(0,i-45),i+1);return S.reduce((a,x)=>a+x.alpha,0)/S.length/DEG;});
 say('the pilot\'s entry at 7 km (mu',mu.toFixed(1)+'; from its slowest glide there,',en.tr.V.toFixed(1),'m/s), held there 90 s: alpha at turns 1 to 6:',byTurn.map(a=>a.toFixed(0)).join(', '),'deg; settled at alpha',se.alpha.toFixed(1),'deg (its last two 15 s means',se.drift.toFixed(2),'deg apart, swinging',se.swing.toFixed(2)+'),',
  se.rps.toFixed(2),'turns a second,',se.vd.toFixed(1),'m/s, C_V',CVof(se,7000).toFixed(3),'(its inertia twin the XF4F-3',f4.CV.toFixed(3),'at alpha',f4.alpha+'), after',R.at(-1).turns.toFixed(0),'turns: '+(se.alpha>=40?'flat':'steep'));
 assert.ok(se.alpha>=40,'the pilot\'s entry at 7 km settles flat');assert.ok(se.drift<=1,'and settles there');
 /* 6. the pitch inertia, against the baseline: W2.1 as first built (the mark fighter-roskam-pitch, Roskam's pitch radius
    kept, Iyy 11,077 kg m^2), launched the same way. Its Izz - Ixx, which is Iyy - 2 m zr^2 for one body, is larger, so the
    inertia's (Izz - Ixx) p r holds the nose up harder at a given rate. Asserted: it settles flatter by more than NACA's
    1 degree, and turns slower. Its recoveries printed: there the rudder alone recovers and the simultaneous reversal does
    not, the other way about. Between the two, with zr held (design-work/wings-712/w2-1/sweep), each way out has one sharp
    edge, the edge of a basin (the turns grow with the log of the distance to it): the rudder alone recovers above a pitch
    radius of 0.3602 (Iyy 9,951) and the simultaneous reversal below 0.3626 (10,086). Below its edge the rudder alone
    mostly fails, its outcome tangled at every scale looked at; the spin itself moves smoothly throughout */
 const bl='fighter-roskam-pitch',cb=launch(50,0.42,0,H,60,null,bl),sb=settled(cb.rec,15),afb=W.resolve(bl),rcb=recover(cb.b,naca(0),H,40),simb=recover(cb.b,simul(0),H,40);
 say('the baseline, W2.1 as first built (Iyy',afb.Iyy.toFixed(0)+', Izz',afb.Izz.toFixed(0),'kg m^2; Izz - Ixx',(afb.Izz-afb.Ixx).toFixed(0),'against',(af.Izz-af.Ixx).toFixed(0)+'): launched the same, it settles',kind(sb)+', against this one\'s alpha',s.alpha.toFixed(1)+'; the rudder alone',told(rcb)+'; the simultaneous reversal:',toldAll(simb));
 assert.ok(sb.alpha>s.alpha+1&&sb.rps<s.rps,'the larger pitch inertia spins flatter and slower');
});

/* ======== W3.1: the piston engine and the propeller =============================================================== */
/* the Spitfire IX BS 543 (Merlin 66, 7,450 lb; A&AEE, 4 Mar 1943, as compiled from Williams and Stirling at
   mnealon.eosc.edu/SpitfirePropSpeed.htm): level speeds (mph) and best climbs (ft/min) at heights (ft), with the heights
   where each gear was at full throttle, level and climbing */
const BS543={level:[[0,336],[10800,384],[22000,407],[30000,395]],climb:[[0,4620],[7000,4700],[18000,3860],[30000,2125]],fthLevel:[10800,22000],fthClimb:[7000,18000]};
test('the engine and the propeller: a piston\'s power by its charge\'s density, Gagg and Farrar\'s without a supercharger; ram lifting the full-throttle heights; the aneroid\'s two heights; the stand-in Spitfire flying BS 543\'s speeds and its supercharger\'s sawtooth',()=>{
 const N='spitfire-lf9-test',af=W.resolve(N),P=af.parts.find(p=>p.id==='merlin'),E=P.fx.find(e=>e.def.name==='piston'),FT=0.3048,MPH=0.44704,HP=745.69987;
 /* the engine on its bench, the throttle full, at a height and a true airspeed: its shaft's power and gear */
 const bench=(nm,part,h,V)=>{const a=W.resolve(nm),Q=a.parts.find(p=>p.id===part),e=Q.fx.find(x=>x.def.shaft),b=W.body(nm,{d:-h,psi:0}),o={},at=A.at(h);b.ctl[W.CH.throttle]=1;
  e.def.shaft({b,rho:at.rho,T:at.T,a:at.a,u:V,v:0,w:0,still:true,steady:true,wind:()=>[0,0,0]},Q,e.fig,e.prep,e.off,o);return o;};
 /* 1. the code's own identity: a naturally aspirated engine rated at sea level, its charge counted by density (tx 1), is
    Gagg and Farrar's at every height: P / P0 = 1.132 sigma - 0.132 */
 if(!W.markOf('test-natural'))W.mark({name:'test-natural',parent:'spitfire-lf9-test',why:'its engine without a supercharger',changes:[{op:'set',part:'merlin',path:'piston.boost',to:0},{op:'set',part:'merlin',path:'piston.h1',to:0},{op:'set',part:'merlin',path:'piston.P2',to:0},{op:'set',part:'merlin',path:'piston.tx',to:1}]});
 const gf=[0,3000,6000,9000].map(h=>bench('test-natural','merlin',h,0).P/(1720*HP)-(1.132*A.at(h).sigma-0.132));
 say('without a supercharger, against Gagg and Farrar\'s 1.132 sigma - 0.132 at 0, 3, 6 and 9 km:',gf.map(v=>v.toExponential(1)).join(', '));
 assert.ok(gf.every(v=>Math.abs(v)<1e-12),'Gagg and Farrar\'s, unsupercharged');
 /* 2. the Merlin 66 on its bench: its ratings where they were measured; below a full-throttle height its power rises only
    as the colder charge is denser; ram lifts that height with speed, level flight's above the climb's */
 const bp=(h,V)=>bench(N,'merlin',h*FT,V*MPH),r1=bp(5750,0),r2=bp(16000,0),sl=bp(0,0);
 say('the Merlin 66 on its bench:',(r1.P/HP).toFixed(0),'bhp at 5,750 ft (low gear) and',(r2.P/HP).toFixed(0),'at 16,000 (high), rated 1,720 and 1,595;',(sl.P/HP).toFixed(0),'at sea level, its charge',((A.at(5750*FT).T/A.at(0).T-1)*-100).toFixed(1),'% warmer');
 assert.ok(Math.abs(r1.P/HP-1720)<1e-6&&Math.abs(r2.P/HP-1595)<1e-6&&r1.gear===0&&r2.gear===1&&sl.P<r1.P,'the ratings, and less power below them');
 /* (the full-throttle height at a speed, as the engine itself reports it: the lowest height at which its rammed intake
    falls short of the boost, found by halving in each gear's heights) */
 const fthOf=(V,g)=>{let lo=g?14100:0,hi=g?34000:13900;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(bp(m,V).full)hi=m;else lo=m;}return(lo+hi)/2;};
 /* (the speeds BS 543 met them at: its fastest level speeds, and its climbs' (the stand-in's best climbing speeds below)) */
 const fl=[fthOf(384,0),fthOf(407,1)],fc=[fthOf(180,0),fthOf(200,1)];
 say('ram lifts the full-throttle heights: level at 384 and 407 mph',fl.map(v=>v.toFixed(0)).join(' and '),'ft (BS 543:',BS543.fthLevel.join(' and ')+'); climbing at 180 and 200 mph',fc.map(v=>v.toFixed(0)).join(' and '),'(',BS543.fthClimb.join(' and ')+')');
 assert.ok(fl[0]>fc[0]&&fl[1]>fc[1],'level flight\'s full-throttle heights above the climb\'s');
 assert.ok([...fl,...fc].every((v,i)=>Math.abs(v-[...BS543.fthLevel,...BS543.fthClimb][i])<1500),'each within 1,500 ft of BS 543\'s (without ram they would sit at 5,750 and 16,000)');
 /* 3. the aneroid: the high gear from 14,000 ft climbing, the low again only below 12,500, the gear kept between */
 const gearAt=(h,s0)=>{const b=W.body(N,{d:-h*FT,psi:0,vn:150});b.s[E.off]=s0;b.cmd[W.CH.throttle]=1;W.step(b,{datum:0},1/30);return b.s[E.off];};
 const gs=[gearAt(13000,0),gearAt(14100,0),gearAt(13000,1),gearAt(12400,1)];
 say('the aneroid: at 13,000 ft in low gear it keeps it, at 14,100 it changes up; at 13,000 in high it keeps it, at 12,400 it changes down:',gs.join(', '));
 assert.deepEqual(gs,[0,1,1,0],'the aneroid\'s two heights');
 /* 4. the propeller is built from its blades (W3.2): its own check, against NACA's full-scale propellers, follows */
 const pr=P.fx.find(e=>e.def.name==='propeller');
 /* 5. the stand-in flown: its level speed at full throttle (where the trimmed path is level) and its best climb, against
    BS 543's. Not independent at 22,000 ft: the fighter's drag (C_D0 about 0.020) was set in W2 to the draft's Spitfire
    IX's, which the draft solved from a top speed of 407 mph, BS 543's own. So what is asserted is the shape: fastest at
    its full-throttle heights, slower between them, and the climb's sawtooth, falling above the low gear's height and
    rising again once the aneroid changes up at 14,000 ft. The numbers are printed, each with what is left out and its
    sign: the exhausts' thrust (none credited: the model slow), the propeller's tips past Mach 0.85 (no loss: fast),
    the radiators open in the climb (no drag: fast), and TR 640's bare 1938 blade with no spinner or cuffs, its round
    shanks meeting the air at Mach 0.46-0.6 in level flight, past a bar's critical Mach, so with no drag crisis (slow). A&AEE's climbs were continuous at near a constant indicated
    speed, so their true speed rose and paid (V / g) dV/dh: the model's steady climb is taken down by that, at its own
    best speed held as an equivalent airspeed */
 const lvl=hft=>{const h=hft*FT,g=V=>W.trim(N,{h,V,ctl:{throttle:1}}).gamma;let lo=100,hi=220;for(let i=0;i<26;i++){const m=(lo+hi)/2;if(g(m)>0)lo=m;else hi=m;}return(lo+hi)/2/MPH;};
 const roc=hft=>{let best=0,bV=0;for(let V=60;V<=140;V+=4){const t=W.trim(N,{h:hft*FT,V,ctl:{throttle:1}}),r=t.V*Math.sin(t.gamma);if(r>best){best=r;bV=t.V;}}
  const h=hft*FT,dr=(A.at(h+50).rho-A.at(h-50).rho)/100,dVdh=-bV/(2*A.at(h).rho)*dr;return best/(1+bV/A.gEff(h,0)*dVdh)/FT*60;};
 const L=BS543.level.map(([h,v])=>[h,lvl(h),v]),C=BS543.climb.map(([h,v])=>[h,roc(h),v]),pc=(a,b)=>((a/b-1)>=0?'+':'')+((a/b-1)*100).toFixed(1)+' %';
 const tipM=(hft,v)=>{const a=A.at(hft*FT),om=3000*pr.fig.gear*PI/30*pr.fig.D/2,V=v*MPH;return Math.sqrt(om*om+V*V)/a.a;};
 say('level at full throttle:',L.map(([h,v,p])=>h+' ft '+v.toFixed(1)+' mph ('+p+', '+pc(v,p)+'; tip Mach '+tipM(h,v).toFixed(2)+')').join('; '));
 say('   between its heights: '+[[0,1],[1,2],[2,3]].map(([i,j])=>L[j][0]+' over '+L[i][0]+' ft '+(L[j][1]/L[i][1]).toFixed(3)+' (BS 543 '+(L[j][2]/L[i][2]).toFixed(3)+')').join(', '));
 say('best climb, continuous at a constant indicated speed:',C.map(([h,v,p])=>h+' ft '+v.toFixed(0)+' ft/min ('+p+', '+pc(v,p)+')').join('; ')+'. OPEN: the exhausts\' thrust is not credited (the model short), nor the radiators\' drag, open in BS 543\'s climbs (the model long)');
 const r13=roc(13000),r15=roc(15000),v14=lvl(13900);
 say('the sawtooth: the climb at 13,000 ft in low gear',r13.toFixed(0),'ft/min, at 15,000 in high',r15.toFixed(0)+'; level at 13,900',v14.toFixed(1),'mph');
 assert.ok(L[1][1]>L[0][1]&&L[1][1]>v14&&L[2][1]>v14&&L[2][1]>L[3][1],'fastest at the full-throttle heights, slower between');
 assert.ok(r13<C[1][1]&&r15>r13,'the climb\'s sawtooth');
});

/* ======== W3.2: the propeller from its blades, its rpm a state ===================================================== */
/* NACA TR 640's four-bladed Clark Y propeller 5868-9 (Hartman and Biermann, 1938, figs. 13, 15 and 16, read by eye to
   about +-0.005 in C_T, +-0.01 in C_P and the efficiency, +-0.02 in J): by its blade angle at 0.75 R (deg), C_T and C_P
   standing (NACA's own extrapolations, dashed), the J at which its thrust is none, its peak efficiency and that J */
const TR640=[[15,0.158,0.075,0.80,0.82,0.68],[20,0.186,0.12,1.03,0.85,0.91],[25,0.196,0.175,1.27,0.86,1.06],[30,0.205,0.265,1.54,0.87,1.27],
 [35,0.210,0.33,1.82,0.85,1.51],[40,0.216,0.385,2.17,0.84,1.75],[45,0.222,0.485,2.63,0.83,2.05]];
test('the propeller from its blades: NACA\'s four-bladed Clark Y propeller\'s charts from its blade form alone; its governor holding the rpm in a dive, a fixed pitch over-revving; shut, it windmills',()=>{
 /* 1. the blade form alone, against the propeller NACA measured whole: the blades by the charts, their round shanks
    (W3.2.1) by their own Reynolds and Mach numbers at TR 640's propeller speeds (its p. 3: for 5868-9's four blades 1,000
    rpm at 15 and 20 deg, 900, 800, 700, 700 and 600 to 45 deg, and 1,000 / J above them, the tunnel at about 115 mph) in
    standard air. There the shanks' Reynolds number is 4 to 5 x 10^5, inside a round bar's drag crisis, whose place for a
    shank beside a hub nobody knows; so each row is worked out again with the bars' C_D held at the crisis's floor (0.27)
    and below it (1.2), the band the model may lie anywhere in. Asserted is only what holds across that band; the gaps to
    NACA are printed and open. NACA's efficiency is net of its nacelle's drag in the slipstream (T - dD, p. 3): by its own
    slipstream law dD is at most 1.27 f / D^2 = 0.029 of the thrust, the whole nacelle in the full slipstream, about 0.025
    of the efficiency at every angle; printed, not taken off */
 const SCHED={15:1000,20:1000,25:900,30:800,35:700,40:700,45:600},DT=10*0.3048,nu0=A.mu(288.15)/A.RHO0,a0=A.at(0).a,nOf=(J,b)=>Math.min(SCHED[b],J>0?1000/J:Infinity)/60;
 const ch=(J,b,cd)=>{const c=W.propChart(1,4,J,b*DEG),n=nOf(J,b),s=W.shankCoef(1,4,J,n*DT*DT/nu0,n*DT/a0,cd);return[c[0]+s[0],c[1]+s[1]];};
 const j0Of=(b,cd)=>{let lo=0.05,hi=3.5;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(ch(m,b,cd)[0]>0)lo=m;else hi=m;}return(lo+hi)/2;};
 const peak=(b,cd,j0)=>{let best=0,bJ=0;for(let J=0.05;J<j0;J+=0.01){const c=ch(J,b,cd),e=J*c[0]/c[1];if(e>best){best=e;bJ=J;}}return[best,bJ];};
 const rows=TR640.map(([b,CT0,CP0,J0,eta,Jeta])=>{const s=ch(0,b),j0=j0Of(b),[best,bJ]=peak(b,undefined,j0),end=cd=>{const j=j0Of(b,cd),[e,je]=peak(b,cd,j);return{J0:j,eta:e,Jeta:je};};
  return{b,CT0:[s[0],CT0],CP0:[s[1],CP0],J0:[j0,J0],eta:[best,eta],Jeta:[bJ,Jeta],bare:end(0),floor:end(0.27),sub:end(1.2)};});
 const f2=(a,d)=>a[0].toFixed(d)+' ('+a[1].toFixed(d)+')',sg=v=>(v>=0?'+':'')+v.toFixed(3);
 for(const r of rows)say('TR 640 at',r.b+' deg, the model\'s (NACA\'s): standing C_T',f2(r.CT0,3)+', C_P',f2(r.CP0,3)+'; no thrust at J',f2(r.J0,2)+', '+sg(r.J0[0]-r.J0[1]),'(floor',sg(r.floor.J0-r.J0[1])+', subcritical',sg(r.sub.J0-r.J0[1])+'); peak efficiency',f2(r.eta,3),'at J',f2(r.Jeta,2)+',',sg(r.eta[0]-r.eta[1]),'(floor',sg(r.floor.eta-r.eta[1])+', subcritical',sg(r.sub.eta-r.eta[1])+'; blades alone',sg(r.bare.eta-r.eta[1])+')');
 say('   OPEN: across the whole band the model\'s peak efficiency is under NACA\'s at 15 deg ('+sg(rows[0].floor.eta-rows[0].eta[1])+' at the floor) and its no-thrust J short at every angle; the efficiency rises with the blade angle faster than NACA\'s ('+sg(rows[0].eta[0]-rows[0].eta[1]),'to',sg(rows[6].eta[0]-rows[6].eta[1])+'). NACA\'s nacelle (about 0.025 at every angle) does not bend that. Candidates: Prandtl\'s tip loss at large advance ratios; the hub and ferrules NACA\'s shaft carried and the model leaves to the body (a drag going with V^2 costs more the coarser the blades); the nacelle\'s blockage at the root; the blades twisting under load. Standing at 30 deg and over, its C_T and C_P under NACA\'s extrapolations');
 const rising=k=>rows.every((r,i)=>!i||(k?r[k].J0>rows[i-1][k].J0&&r[k].Jeta>rows[i-1][k].Jeta:r.J0[0]>rows[i-1].J0[0]&&r.Jeta[0]>rows[i-1].Jeta[0]));
 assert.ok(rising()&&rising('floor')&&rising('sub'),'across the crisis band, no thrust and the best efficiency both later the coarser the blades, as NACA found');
 assert.ok(rows.every(r=>r.eta[0]<=r.bare.eta&&r.sub.eta<=r.eta[0]&&r.floor.eta>=r.sub.eta),'(sign check) a bar\'s drag never adds efficiency, and more drag takes more');
 assert.ok(rows.filter(r=>r.b<=25).every(r=>Math.abs(r.CT0[0]-r.CT0[1])<0.025),'its standing thrust within 0.025 to 25 deg (standing, the bars cost no thrust)');
 /* 2. the stand-in trimmed level at full throttle at 10,000 ft, then put into a 30-degree dive for 20 s, governed; and
    again with its blades held where the governor had them at the start (a fixed-pitch twin): the governed one holds near
    its 3,000 rpm as its blades coarsen, the fixed one over-revs as the dive speeds it. The pilot lowers the nose 5
    degrees a second to the dive's pitch and holds it on the elevator, the wings level on the ailerons against the
    propeller's torque (W3.3). (W3.2's dive held the stick 3 degrees forward instead, which steepened past the vertical
    and onto its back; with no torque to roll it, that went unseen) */
 const N='spitfire-lf9-test',FT=0.3048,MPH=0.44704,h=10000*FT,af=W.resolve(N),pe=af.parts.find(p=>p.id==='merlin').fx.find(e=>e.def.name==='propeller'),RPM=30/PI;
 const lvlV=(()=>{const g=V=>W.trim(N,{h,V,ctl:{throttle:1}}).gamma;let lo=100,hi=220;for(let i=0;i<26;i++){const m=(lo+hi)/2;if(g(m)>0)lo=m;else hi=m;}return(lo+hi)/2;})();
 /* (the pilot: the pitch held to a dive angle, or the trim's own; the wings held level) */
 const fly=(b,th0,de0)=>{const e=W.eulerOf(b);b.cmd[0]=Math.max(-23*DEG,Math.min(28*DEG,de0+1.5*(th0-e.theta)-0.4*b.q));b.cmd[1]=Math.max(-18*DEG,Math.min(18*DEG,-(1.5*e.phi+0.4*b.p)));};
 const dive=(nm,secs,dip,thr)=>{const tr=W.trim(nm,{h,V:lvlV,ctl:{throttle:1}}),b=W.body(nm,{d:-h,psi:0,theta:tr.theta,vn:tr.V*DM.cos(tr.gamma),vd:-tr.V*DM.sin(tr.gamma)});
  b.cmd[0]=b.ctl[0]=tr.de;b.cmd[W.CH.throttle]=b.ctl[W.CH.throttle]=thr;const off=W.resolve(nm).parts.find(p=>p.id==='merlin').fx.find(e=>e.def.name==='propeller').off,rec=[],th0=dip?-dip:tr.theta;
  for(let i=0;i<30*secs;i++){const th=Math.max(th0,tr.theta-5*DEG*i/30);fly(b,dip?th:th0,tr.de);W.step(b,{datum:0},1/30);if(i>0)rec.push({V:b.tas,rpm:b.s[off]*RPM,beta:b.s[off+1]/DEG,nz:b.nz});}return{b,rec,off};};
 const g=dive(N,20,30*DEG,1),start=g.rec[0],gmax=Math.max(...g.rec.map(x=>Math.abs(x.rpm-3000))),end=g.rec.at(-1);
 if(!W.markOf('test-fixed-pitch'))W.mark({name:'test-fixed-pitch',parent:N,why:'its blades held at its governed angle at 10,000 ft, no governor',changes:[{op:'set',part:'merlin',path:'propeller.rpm',to:0},{op:'set',part:'merlin',path:'propeller.b75',to:start.beta*DEG}]});
 const fx=dive('test-fixed-pitch',20,30*DEG,1),fend=fx.rec.at(-1);
 say('level at full throttle at 10,000 ft,',(lvlV/MPH).toFixed(0),'mph, its blades at',start.beta.toFixed(1),'deg; eased into a 30-degree dive (its load factor at least '+Math.min(...g.rec.map(x=>x.nz)).toFixed(1)+' g) for 20 s to',(end.V/MPH).toFixed(0),'mph: governed, its rpm within',gmax.toFixed(0),'of 3,000, its blades to',end.beta.toFixed(1),'deg; held fixed, to',(fend.V/MPH).toFixed(0),'mph at',fend.rpm.toFixed(0),'rpm');
 assert.ok(gmax<90&&end.beta>start.beta+1,'the governor holds it within 3 % as its blades coarsen');
 assert.ok(fend.rpm>3000*1.05,'a fixed pitch over-revs in the dive');
 const g2=dive(N,20,30*DEG,1),same=['n','e','d','vn','ve','vd','p','q','r'].every(k=>Object.is(g.b[k],g2.b[k]))&&g.b.s.every((v,i)=>Object.is(v,g2.b.s[i]));
 assert.ok(same,'the governed dive the same bits twice');
 /* 3. shut: the throttle closed at the same speed, the engine's friction (Gagg and Farrar's share of its rating, its
    speed's) is all it has, and the airflow drives it: the governor fines the blades to keep its speed, which the airflow
    can do at a fighter's speed short of the fine stop, and the propeller's thrust turns to drag */
 const sh=dive(N,6,0,0),send=sh.rec.at(-1),wd=(nm,thr)=>{const b=W.body(nm,{d:-h,psi:0,vn:lvlV});b.ctl[W.CH.throttle]=thr;return W.wrench(b,{datum:0,steady:true}).fx;};
 const drag=wd(N,0)-wd('fighter',0),airframe=-wd('fighter',0);
 say('shut at',(lvlV/MPH).toFixed(0),'mph: after 6 s its blades at',send.beta.toFixed(1),'deg and',send.rpm.toFixed(0),'rpm; settled, the windmill\'s drag',(-drag).toFixed(0),'N, a',(-drag/airframe*100).toFixed(0),'% of the airframe\'s own at that speed');
 assert.ok(send.beta<start.beta-5&&Math.abs(send.rpm-3000)<90&&drag<0,'shut, it windmills at its governed speed, its blades fined, and drags');
 /* 4. standing at full throttle, the brakes on: the static thrust, and the speed its fine stop lets the engine reach */
 const st=W.body(N,{d:0,psi:0});st.cmd[W.CH.throttle]=st.ctl[W.CH.throttle]=1;for(let i=0;i<90;i++){W.step(st,{datum:0},1/30);st.vn=st.ve=st.vd=0;st.d=0;st.p=st.q=st.r=0;}
 const sb=W.body(N,{d:0,psi:0});sb.ctl[W.CH.throttle]=1;const T0=W.wrench(sb,{datum:0,steady:true}).fx;
 say('standing at full throttle: its thrust',(T0/1000).toFixed(1),'kN,',(T0/(af.m*A.G0)*100).toFixed(0),'% of its weight, the engine at',(st.s[pe.off]*RPM).toFixed(0),'rpm with its blades at',(st.s[pe.off+1]/DEG).toFixed(1),'deg (the fine stop 25). OPEN: a stalled blade\'s standing thrust and power under NACA\'s by up to half, so the governor coarsens it to absorb the power and the take-off thrust is low');
});

/* ======== W3.3: the swing ========================================================================================== */
/* the pilot of the swing's checks: the pitch held at th0 about the elevator de0, the wings held level on the ailerons */
const holdLevel=(b,th0,de0)=>{const e=W.eulerOf(b);b.cmd[0]=Math.max(-23*DEG,Math.min(28*DEG,de0+1.5*(th0-e.theta)-0.4*b.q));b.cmd[1]=Math.max(-18*DEG,Math.min(18*DEG,-(1.5*e.phi+0.4*b.p)));};
test('the swing\'s torque and gyroscope (W3.3a): the propeller\'s inertia from its blades; the air\'s torque on them rolls the whole aircraft against their turning; held level that takes the ailerons, more the slower; pulling up yaws it the propeller\'s way; with a flywheel turning clockwise from the cockpit its right spins quicker and its left slower (Bowman, TN 3480); spun with its propeller turning, the right spin keeps it windmilling and the left does not',()=>{
 const N='spitfire-lf9-test',L='test-left-hand',FT=0.3048,MPH=0.44704,RPM=30/PI,FULL=18.46*DEG;
 if(!W.markOf(L))W.mark({name:L,parent:N,why:'its propeller turning the other way',changes:[{op:'set',part:'merlin',path:'propeller.hand',to:-1}]});
 const af=W.resolve(N),P=af.parts.find(p=>p.id==='merlin'),pe=P.fx.find(e=>e.def.name==='propeller'),G=pe.prep,wr=3000/RPM,Hal=G.Hk*wr;
 /* 1. what turns: the propeller's inertia worked from its blades' sections in TR 640's alloy, and the angular momentum at
    3,000 rpm, the crankshaft's own against it through the spur gear. Beside it the same blade in compressed wood (about
    1,360 kg/m^3, EST), as most Spitfire IX Rotols were, and the impellers' share left out (its sense not known) */
 const Iw=G.Ip*1360/2790,Hw=(Iw*pe.fig.gear-pe.fig.He)*wr,Himp=[(8-0.4)/7.1*wr,(8-0.4)/5.8*wr];
 say('its four alloy blades:',G.Ip.toFixed(1),'kg m^2 about the shaft (W3.2 had taken 20, unsourced); at 3,000 rpm H =',Hal.toFixed(0),'N m s, the propeller\'s',(G.Ip*pe.fig.gear*wr).toFixed(0),'less the crankshaft\'s',(pe.fig.He*wr).toFixed(0)+'; in wood',Iw.toFixed(1),'kg m^2 and',Hw.toFixed(0),'N m s; the impellers\' left out, either way:',Himp.map(v=>v.toFixed(0)).join('-'),'N m s');
 assert.ok(G.Ip>10&&G.Ip<200&&G.Hk>0,'(a sanity band) a propeller\'s inertia from its blades, a right hand\'s H along the nose');
 /* 2. the torque, level at full throttle at 10,000 ft: the moment about the nose of the right hand less the left's is twice
    the air's torque on the blades, and that torque at the propeller's speed is the engine's shaft power there (a check
    that the parts are joined: settle balances the two torques, so this holds by construction) */
 const h=10000*FT,lvl=(()=>{const g=V=>W.trim(N,{h,V,ctl:{throttle:1}}).gamma;let lo=100,hi=220;for(let i=0;i<26;i++){const m=(lo+hi)/2;if(g(m)>0)lo=m;else hi=m;}return(lo+hi)/2;})();
 const at=(nm,V,H)=>{const tr=W.trim(nm,{h:H,V,ctl:{throttle:1}}),b=W.body(nm,{d:-H,psi:0,theta:tr.theta,vn:V*DM.cos(tr.gamma),vd:-V*DM.sin(tr.gamma)});b.ctl[W.CH.throttle]=1;return{tr,b};};
 const mxOf=(nm,V,H)=>{const {b}=at(nm,V,H);return Object.assign({},W.wrench(b,{datum:0,steady:true}));};
 const tr=W.trim(N,{h,V:lvl,ctl:{throttle:1}}),u=lvl*DM.cos(tr.theta-tr.gamma),air=A.at(h),o={},bb=W.body(N,{d:-h,psi:0});bb.ctl[W.CH.throttle]=1;
 const E=P.fx.find(x=>x.def.shaft);E.def.shaft({b:bb,rho:air.rho,T:air.T,a:air.a,u,v:0,w:0,still:true,steady:true,wind:()=>[0,0,0]},P,E.fig,E.prep,E.off,o);
 const Qp=-(mxOf(N,lvl,h).mx-mxOf(L,lvl,h).mx)/2,wp=wr*pe.fig.gear;
 say('level at full throttle at 10,000 ft,',(lvl/MPH).toFixed(0),'mph: the air\'s torque on the blades',(Qp/1000).toFixed(2),'kN m, rolling it left; at the propeller\'s',(wp*30/PI).toFixed(0),'rpm that is',(Qp*wp/745.7).toFixed(0),'hp, the engine\'s shaft',(o.P/745.7).toFixed(0));
 assert.ok(Qp>0&&Math.abs(Qp*wp/o.P-1)<1e-6,'(the parts joined) the torque rolls it against the propeller, the engine\'s power at the propeller\'s speed');
 /* 3. held level on the ailerons at full throttle, the pitch held at its trim: climbing at 80 m/s near the ground and at its
    top speed at 10,000 ft; the right hand needs right aileron, the left hand left, the slower the more. Before the
    slipstream: its swirl over the wing's root and the fin (W3.3c) will take some of it */
 const hold=(nm,V,H)=>{const {tr,b}=at(nm,V,H);b.cmd[W.CH.throttle]=1;let s=0,n=0,ph=0;for(let i=0;i<30*12;i++){holdLevel(b,tr.theta,tr.de);W.step(b,{datum:0},1/30);if(i>=30*8){s+=b.ctl[1];ph+=W.eulerOf(b).phi;n++;}}return{a:s/n,phi:ph/n};};
 const hC=hold(N,80,300),hT=hold(N,lvl,h),hL=hold(L,80,300),aC=hC.a,aT=hT.a,aL=hL.a;
 say('held level at full throttle, before the slipstream: climbing at 80 m/s near the ground',(aC/DEG).toFixed(2),'deg of aileron (',(aC/FULL*100).toFixed(0),'% of full; its pilot leaves',(hC.phi/DEG).toFixed(1),'deg of bank); at',(lvl/MPH).toFixed(0),'mph at 10,000 ft',(aT/DEG).toFixed(2),'deg; the left-hand twin climbing',(aL/DEG).toFixed(2),'deg');
 assert.ok(aC>0&&aT>0&&aL<0&&aC>aT,'the torque held on the ailerons: right aileron for a right hand, left for a left, more the slower');
 /* 4. the gyroscope: from level at 10,000 ft and 300 mph, the stick pulled 4 degrees for 1.5 s with the wings held level:
    H q yaws the right hand right and the left hand left */
 const pull=nm=>{const V=300*MPH,{tr,b}=at(nm,V,h);let r=0;for(let i=0;i<45;i++){holdLevel(b,tr.theta,tr.de);b.cmd[0]=tr.de+4*DEG;W.step(b,{datum:0},1/30);if(i===29)r=b.r;}return{r,q:b.q,H:b.H};};
 const pr=pull(N),pl=pull(L);
 say('pulled up at 300 mph: after 1 s yawing',(pr.r/DEG).toFixed(2),'deg/s with the right hand,',(pl.r/DEG).toFixed(2),'with the left (H',pr.H.toFixed(0),'N m s, H q about',(pr.H*pr.q/1000).toFixed(1),'kN m)');
 assert.ok(pr.r>pl.r&&pr.r>0,'pulling up yaws it the propeller\'s way');
 /* 5. Bowman's test (TN 3480, 1955): a model carrying a flywheel turning clockwise from the cockpit spun "at a decreased
    angle of attack and an increased rate of rotation in right spins, and at an increased angle of attack and a decreased
    rate of rotation in left spins", against the flywheel not turning. Here the fighter with a flywheel, nothing else
    changed, NACA's launch at 3 km, at two strengths: the alloy stand-in's H and the wooden blade's. (TN 3480's table II
    gives its engine's 33 slug ft^2 against I_z - I_x 26,991, not its speed: at 3,000 rpm its H / (I_z - I_x) would be
    0.38 s, near the wooden blade's here; the alloy's is twice it.) The rate is the sturdier measure: a right spin's
    angle of attack wanders */
 if(!W.markOf('test-flywheel-alloy'))W.effect({name:'test-flywheel',about:'a flywheel at a fixed angular momentum along the nose, as Bowman\'s spin models carried',figures:{H:0},spin:(b,part,f)=>f.H});
 const fly=(nm,H)=>{if(!W.markOf(nm))W.mark({name:nm,parent:'fighter',why:'Bowman\'s flywheel, right hand',changes:[{op:'add',def:{id:'flywheel',kind:'engine',at:[2,0,0],effects:{'test-flywheel':{H}}}}]});return nm;};
 const spun=(ty,rps,init)=>{const r=launch(50,rps,0,3000,60,null,ty,init);return Object.assign(settled(r.rec,15),{rpm:r.b.s[pe.off]*RPM});};
 const tell=s=>'alpha '+s.alpha.toFixed(1)+' deg (swinging '+s.swing.toFixed(0)+') at '+Math.abs(s.rps).toFixed(3)+' turns a second';
 const f0=spun('fighter',0.42),ends=[];
 for(const [nm,H] of [['test-flywheel-alloy',Hal],['test-flywheel-wood',Hw]]){const fR=spun(fly(nm,H),0.42),fL=spun(nm,-0.42);ends.push([fR,fL]);
  say('Bowman\'s flywheel, H',H.toFixed(0),'N m s (H / (I_z - I_x)',(H/(af.Izz-af.Ixx)).toFixed(2),'s): right',tell(fR)+'; left',tell(fL)+'; none',tell(f0));}
 assert.ok(ends.every(([fR,fL])=>Math.abs(fR.rps)>Math.abs(f0.rps)&&Math.abs(f0.rps)>Math.abs(fL.rps)&&fL.alpha>f0.alpha),'with a flywheel turning clockwise from the cockpit, right spins quicker and left slower and flatter, at both strengths (Bowman)');
 /* 6. the stand-in itself, spun with its throttle shut. Its engine then has no idle and its friction holds at standing
    (both open), so the spin's outcome turns on how it began. Launched with its propeller at rest, the air through the
    disc at the spin's speed cannot break it free. Launched turning at 3,000 rpm, as when the throttle has just been shut,
    the gyroscope steepens a right spin, which brings more air through the disc and keeps the propeller windmilling, and
    flattens a left spin, which starves it */
 const turning=b=>{b.s[pe.off]=wr;b.s[pe.off+1]=pe.fig.fine;};
 const sR=spun(N,0.42),sL=spun(N,-0.42),tR=spun(N,0.42,turning),tL=spun(N,-0.42,turning);
 say('the stand-in spun at 3 km, its throttle shut: launched at rest, right',tell(sR),'at',sR.rpm.toFixed(0),'rpm; left',tell(sL),'at',sL.rpm.toFixed(0),'rpm');
 say('   launched turning: right',tell(tR),'its propeller at',tR.rpm.toFixed(0),'rpm at the end; left',tell(tL),'at',tL.rpm.toFixed(0),'rpm. OPEN: an idle, and the shut engine\'s friction at low speed');
 assert.ok(tR.rpm>tL.rpm+300,'launched turning, the right spin keeps its propeller windmilling more than the left');
});

test('P-factor (W3.3b): the propeller met by a cross-flow, from its blades going round, against Lesley\'s propeller A yawed in NACA Report 597, and the stand-in at a take-off attitude',()=>{
 /* 1. Report 597 table I, propeller A at its 16.6 degree setting, 20 and 30 degrees of yaw (design-work: w3/pfactor/).
    Its forces and moments are in the tunnel's axes (its figs. 29, 31 and 32 show it: the rolling moment there is the
    torque's cos psi and the couple's sin psi): the thrust along the wind, the cross-wind force across it, and the
    pitching moment about the tunnel's cross axis, which takes the shaft torque's share -Q sin(psi) beside the couple */
 /* (the table as read from the report, carried here so the check runs wherever the game is: design-work/wings-712/w3/pfactor/r597-16.6.json) */
 const R597={"0":{"J":[0.124,0.254,0.335,0.419,0.484,0.546,0.592,0.648,0.703,0.743,0.786,0.822],"CP":[0.0402,0.0389,0.0387,0.0369,0.0361,0.0331,0.031,0.0283,0.0244,0.02,0.0153,0.009],"CT":[0.0873,0.0804,0.0731,0.065,0.0573,0.0489,0.0437,0.0349,0.0274,0.0196,0.011,0.0036]},"10":{"J":[0.081,0.203,0.297,0.381,0.441,0.501,0.551,0.602,0.656,0.7,0.736,0.773,0.84],"CP":[0.0382,0.0385,0.0387,0.0376,0.0371,0.0349,0.033,0.0319,0.0276,0.0247,0.0217,0.0169,0.0098],"CT":[0.0884,0.0828,0.076,0.0679,0.0619,0.0549,0.0487,0.0434,0.0342,0.0276,0.0216,0.0149,0.0014],"CFy":[0.0155,0.015,0.014,0.013,0.0121,0.0112,0.0103,0.0097,0.0084,0.0076,0.0068,0.0061,0.0044],"Cm":[-0.00023,-0.00004,0.00026,0.00012,0.00012,0.00007,0.00036,-0.0004,0.0001,0.0003,0.00032,0.00111,0.00148],"Cn":[-0.0003,-0.0002,-0.00008,0.00006,0.00008,-0.00006,0.0001,0.00008,0.00032,0.0004,0.0005,0.00054,0.00078]},"20":{"J":[0.075,0.224,0.283,0.381,0.46,0.506,0.558,0.613,0.674,0.716,0.744,0.78,0.82,0.854,0.883],"CP":[0.0411,0.0398,0.0395,0.0393,0.0389,0.0376,0.0357,0.0334,0.0304,0.0279,0.0252,0.0228,0.0178,0.0147,0.0115],"CT":[0.0841,0.0784,0.0758,0.0682,0.0599,0.0549,0.0491,0.0428,0.0349,0.0291,0.0247,0.019,0.0122,0.0067,0.0017],"CFy":[0.0308,0.03,0.0291,0.0273,0.0248,0.0234,0.0218,0.02,0.0179,0.0164,0.0154,0.0139,0.0122,0.0109,0.0096],"Cm":[-0.002,-0.00037,0.00022,0.00067,0.00021,0.00059,0.00071,0.00098,0.00128,0.00151,0.0022,0.00194,0.0029,0.00307,0.00332],"Cn":[0.00023,0.00012,0.00026,0.00047,0.00053,0.00057,0.00057,0.00069,0.00083,0.00106,0.00108,0.00124,0.00136,0.0014,0.00146]},"30":{"J":[0.095,0.255,0.35,0.419,0.484,0.536,0.603,0.654,0.703,0.751,0.792,0.834,0.882,0.93],"CP":[0.0394,0.0403,0.0396,0.0393,0.0391,0.0376,0.0367,0.0345,0.0318,0.0291,0.0254,0.0227,0.0201,0.015],"CT":[0.076,0.0704,0.0651,0.0593,0.0545,0.0496,0.0434,0.0381,0.0325,0.0272,0.0217,0.016,0.01,0.0034],"CFy":[0.0448,0.0434,0.0413,0.0388,0.0367,0.0345,0.032,0.0298,0.0276,0.0255,0.0235,0.0211,0.0188,0.0162],"Cm":[-0.0019,-0.00113,-0.00029,-0.00031,-0.00012,0.00037,0.00072,0.00109,0.00148,0.00206,0.00256,0.00306,0.0037,0.00415],"Cn":[-0.00021,0.00035,0.00056,0.0007,0.00088,0.00111,0.00111,0.00117,0.00136,0.00159,0.00155,0.00175,0.00192,0.00185]},"source":"NACA Report 597 (Lesley, Worley and Moy 1937), Table I, 16.6 deg setting; read from sources/r597/pages/p17.jpg 2026-11-09. C_T measured along the tunnel (wind) axis; C_Fy the cross-wind force; C_m pitching, C_n yawing moment, coefficients over rho n^2 D^4 and rho n^2 D^5. Propeller A, right-hand, 3 ft, 2 blades, ~1800 rpm."},b16=16.6*DEG;
 const yawed=(J,psi)=>{const c=W.propChart(2,2,J*Math.cos(psi),b16),sg=1/(1+c[2]/(2*c[4])),Vc=J*Math.sin(psi),N=c[2]*sg*Vc;
  return{T:c[0],CP:c[1],N,Fy:c[0]*Math.sin(psi)+N*Math.cos(psi),Tw:c[0]*Math.cos(psi)-N*Math.sin(psi),Ts:c[0]*Math.sin(psi),M:c[3]*sg*Vc,Cm:c[3]*sg*Vc*Math.cos(psi)-c[1]/(2*PI)*Math.sin(psi),Cn:c[5]*sg*Vc,sg};};
 let more=true;const rows=[];
 for(const y of ['20','30']){const d=R597[y],psi=+y*DEG,m=d.J.map(J=>yawed(J,psi));
  more=more&&m.every(o=>o.Fy>o.Ts);
  const rms=Math.sqrt(m.reduce((s,o,i)=>s+(o.Cm-d.Cm[i])**2,0)/m.length),meas=d.J.map((J,i)=>[d.CT[i]*Math.cos(psi)+d.CFy[i]*Math.sin(psi),d.CFy[i]*Math.cos(psi)-d.CT[i]*Math.sin(psi)]);
  const k=d.J.findIndex(J=>J>0.48),e=d.J.length-1,couple=d.Cm[k]+d.CP[k]/(2*PI)*Math.sin(psi);rows.push({m,d,rms});
  say(y,'deg of yaw: at J',d.J[k].toFixed(3),'the in-plane force',meas[k][1].toFixed(5),'measured,',m[k].N.toFixed(5),'here (sidewash',m[k].sg.toFixed(3)+'), over the thrust',(meas[k][1]/meas[k][0]).toFixed(3),'and',(m[k].N/m[k].T).toFixed(3)+'; the pitching moment in the tunnel\'s axes from',d.Cm[0].toFixed(5),'to',d.Cm[e].toFixed(5),'measured,',m[0].Cm.toFixed(5),'to',m[e].Cm.toFixed(5),'here, rms',rms.toFixed(5),'(the balance read up to 0.0008 either way unyawed)');
  say('   the couple alone, the measured torque\'s share taken off:',(couple*Math.cos(psi)).toFixed(5),'measured,',(m[k].M*Math.cos(psi)).toFixed(5),'here; its yawing moment (the wake\'s skew)',d.Cn[k].toFixed(5),'measured,',m[k].Cn.toFixed(5),'here, at J',d.J[e].toFixed(3),d.Cn[e].toFixed(5),'and',m[e].Cn.toFixed(5));}
 say('OPEN: the in-plane force reads 16-47 % low, the couple up to 46 % low once the measured torque is taken off (the model\'s own C_P is 27 % low and hid it in the tunnel\'s sum); the measured yawing moment rises with J where the skew\'s falls, and was not zero unyawed (about -0.0005); propeller A\'s sections are flat-faced, not Clark Y, at a Reynolds number near 2.6 x 10^5: unyawed its C_T reads 0.004-0.011 low and its C_P 0.006-0.011 low at the same J');
 assert.ok(more,'the cross-wind force exceeds the cross-wind share of the thrust at every J (Lesley\'s second conclusion)');
 assert.ok(rows.every(r=>{const e=r.d.J.length-1;return r.m[0].Cm<0&&r.m[e].Cm>0&&r.d.Cm[0]<0&&r.d.Cm[e]>0&&r.rms<0.001;}),'in the tunnel\'s axes the pitching moment runs from below nothing at low J to above it at high J, as measured, within 0.001 rms');
 /* Lesley's rule for the best efficiency yawed (fig. 26): eta_max falls as 0.6 (sec psi - 1) */
 const etaMax=psi=>{let b=0;for(let J=0.3;J<=1.1;J+=0.005){const o=yawed(J,psi);if(o.CP>1e-4)b=Math.max(b,o.Tw*J/o.CP);}return b;};
 const e0=etaMax(0),e20=etaMax(20*DEG),e30=etaMax(30*DEG),rule=p=>0.6*(1/Math.cos(p)-1);
 say('the best efficiency: unyawed',e0.toFixed(3)+', at 20 deg',e20.toFixed(3),'(down',(e0-e20).toFixed(3)+'; Lesley\'s rule',rule(20*DEG).toFixed(3)+'), at 30 deg',e30.toFixed(3),'(down',(e0-e30).toFixed(3)+'; the rule',rule(30*DEG).toFixed(3)+')');
 assert.ok(e0>e20&&e20>e30,'the best efficiency falls with yaw, more at 30 deg than at 20');
 /* 2. the forces through the aircraft's own sums: the stand-in with its propeller meeting the cross-flow, less its twin
    with it held off (cross 0), at the same state. Climbing at 80 m/s at full throttle near the ground, its blades
    working unstalled: tilted 8 degrees nose up, the in-plane force lifts it, P-factor yaws a right hand left and a left
    hand right, and that force (ahead of the centre of gravity) and the skew lift the nose; sideslipping 6 degrees from
    the right, the force pushes it left, P-factor pitches a right hand's nose down and a left hand's up, and the force
    and the skew yaw the nose away from the wind */
 const N='spitfire-lf9-test',L='test-left-hand',th=12*DEG;
 if(!W.markOf(L))W.mark({name:L,parent:N,why:'its propeller turning the other way',changes:[{op:'set',part:'merlin',path:'propeller.hand',to:-1}]});
 for(const [nm,par] of [['test-no-cross',N],['test-no-cross-left',L]])if(!W.markOf(nm))W.mark({name:nm,parent:par,why:'its propeller held off the cross-flow, the checks\' baseline',changes:[{op:'set',part:'merlin',path:'propeller.cross',to:0}]});
 const wr=(nm,V,al,be,dr)=>{const b=W.body(nm,{d:-30,psi:0,theta:al,vn:V*Math.cos(be),ve:V*Math.sin(be),vd:0});b.ctl[W.CH.throttle]=1;b.ctl[W.CH.rudder]=dr||0;return Object.assign({},W.wrench(b,{datum:0,steady:true}));};
 const dif=(a,b)=>({fy:a.fy-b.fy,fz:a.fz-b.fz,my:a.my-b.my,mz:a.mz-b.mz});
 const aR=dif(wr(N,80,8*DEG,0),wr('test-no-cross',80,8*DEG,0)),aL=dif(wr(L,80,8*DEG,0),wr('test-no-cross-left',80,8*DEG,0));
 const bR=dif(wr(N,80,0,6*DEG),wr('test-no-cross',80,0,6*DEG)),bL=dif(wr(L,80,0,6*DEG),wr('test-no-cross-left',80,0,6*DEG));
 const f0=v=>v.toFixed(0);
 say('climbing at 80 m/s, 8 deg nose up: the cross-flow\'s own force up',f0(-aR.fz),'N, yaw',f0(aR.mz),'N m right hand and',f0(aL.mz),'left, pitch',f0(aR.my),'and',f0(aL.my),'N m; sideslipping 6 deg from the right: the force',f0(bR.fy),'N, pitch',f0(bR.my),'right hand and',f0(bL.my),'left, yaw',f0(bR.mz),'and',f0(bL.mz),'N m');
 assert.ok(aR.fz<0&&aL.fz<0,'tilted nose up, the in-plane force lifts');
 assert.ok(aR.mz<0&&aL.mz>0,'tilted nose up, P-factor yaws a right hand left and a left hand right');
 assert.ok((aR.my+aL.my)/2>0,'tilted nose up, the in-plane force ahead of the centre of gravity and the skew lift the nose, both hands alike: the propeller destabilises in pitch');
 assert.ok(bR.fy<0&&bL.fy<0,'sideslipping from the right, the in-plane force pushes it left');
 assert.ok(bR.my<0&&bL.my>0,'sideslipping from the right, P-factor pitches a right hand nose down and a left hand nose up');
 assert.ok((bR.mz+bL.mz)/2<0,'sideslipping from the right, the in-plane force ahead of the centre of gravity and the skew yaw it away from the wind, both hands alike');
 /* 3. tail down at a take-off attitude: 12 degrees nose up, 35 m/s, full throttle at sea level. Here the blades meet the
    air near their stall, where the section's law has a corner, and the slopes taken from it are open: printed, with the
    stand-in at 2,000 m slowing through the corner */
 const yawAt=(nm,dr)=>{const b=W.body(nm,{d:-2,psi:0,theta:th,vn:35,vd:0});b.ctl[W.CH.throttle]=1;b.ctl[W.CH.rudder]=dr||0;return W.wrench(b,{datum:0,steady:true}).mz;};
 const nR=yawAt(N)-yawAt('test-no-cross'),nL=yawAt(L)-yawAt('test-no-cross-left'),per=(yawAt(N,5*DEG)-yawAt(N))/5;
 const slow=[60,65,70,75].map(V=>{const at=nm=>{const b=W.body(nm,{d:-2000,psi:0,theta:10*DEG,vn:V,vd:0});b.ctl[W.CH.throttle]=1;return W.wrench(b,{datum:0,steady:true}).mz;};return V+' m/s '+(at(N)-at('test-no-cross')).toFixed(0);});
 say('the stand-in at 12 deg tail down, 35 m/s, full throttle: the cross-flow yaws it',nR.toFixed(0),'N m with its right hand (the draft\'s estimate -1,130, EST), the left hand',nL.toFixed(0)+'; its rudder gives',per.toFixed(0),'N m a degree there, so',Math.abs(nR/per).toFixed(1),'deg of its 28 holds it, before the slipstream adds its own');
 say('OPEN: the blades near their stall. The section\'s law has a corner at its C_L max, its slopes jump between the chart\'s points (C_N\' twelvefold), the skew turns round where the blades are stalled, and the take-off case sits there; at 2,000 m, 10 deg nose up, full throttle:',slow.join(', '),'N m of yaw');
 assert.ok(nR<0&&nL>0,'tail down at take-off a right hand yaws left and a left hand right');
});

test('steam (W3.6a): water on its saturation curve; Maxim\'s 1894 engine on the brake by its indicator card; a boiler that sags, holds and blows off',()=>{
 const H2O=W.water,psi=6894.757,HP=745.69987,LB=0.45359237,IN2=6.4516e-4;
 /* 1. the water: IAPWS-IF97's curve at its own points, Watson's latent heat and Clapeyron's steam against the steam tables
    (at 220 C: 2.3196 MPa, h_fg 1,858.5 kJ/kg, v_g 0.08604 m^3/kg) */
 const T220=493.15,p100=H2O.psat(373.124),p220=H2O.psat(T220),back=H2O.tsat(p220);
 say('the curve: at 99.974 C',(p100/1000).toFixed(3),'kPa (the standard atmosphere 101.325), at 220 C',(p220/1e6).toFixed(4),'MPa (the tables 2.3196), and back',(back-273.15).toFixed(4),'C; at 220 C the latent heat',(H2O.hfg(T220)/1000).toFixed(1),'kJ/kg (the tables 1,858.5), the steam',H2O.vg(T220).toFixed(5),'m^3/kg (0.08604)');
 assert.ok(Math.abs(p100/101325-1)<1e-3&&Math.abs(p220/2.3196e6-1)<1e-3&&Math.abs(back-T220)<1e-6,'the saturation curve and its inverse');
 assert.ok(Math.abs(H2O.hfg(T220)/1858.5e3-1)<0.03&&Math.abs(H2O.vg(T220)/0.08604-1)<0.03,'the latent heat and the steam\'s volume within 3 % of the tables');
 /* 2. Maxim's engine (Maxim, Artificial and Natural Flight, 1908: high-pressure piston 20 in^2, low 50.26, a common
    stroke of 1 ft, 362 hp the pair at 320 lb/in^2; 375 rpm, Vickers; feed water at 250 F) on a brake at 375 rpm, its
    regulator open, the boiler at 320 lb/in^2 gauge, exhausting to the air (no condenser) */
 const pset=320*psi+101325;
 const fig={Ahp:20*IN2,Alp:50.26*IN2,L:0.3048,n:1,cut:0.5,etam:1,pset,mw:150,Mm:450,Qmax:1e6,auto:0,tank:300*LB,Tfeed:(250-32)/1.8+273.15,cond:0,Tcond:333,fuel:0,LHV:44e6,etab:0.7,rpm:375,brake:375*PI/30};
 const G=W.effectOf('steam').prepare(fig,{id:'test'});
 const card=(cut,rpm,T)=>{const f=Object.assign({},fig,{cut}),c=H2O.steamCard(f,Object.assign({},G),T??H2O.tsat(pset),1,101325,rpm*PI/30);return{P:c[0]*rpm*PI/30,Q:c[0],ms:c[1]};};
 const cuts=[0.3,0.4,0.5,0.6,0.7,0.8].map(c=>Object.assign({c},card(c,375)));
 let lo=0.05,hi=1;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(card(m,375).P<181*HP)lo=m;else hi=m;}
 const c181=(lo+hi)/2,at=card(c181,375),rate=at.ms*3600/LB/(at.P/HP);
 say('Maxim\'s engine on the brake, the card alone (no clearance, wire-drawing or wall condensation):',cuts.map(o=>'cut-off '+o.c+' '+(o.P/HP).toFixed(0)+' hp').join(', '));
 say('   his 181 hp an engine wants the high-pressure cylinder cut off at',(c181*100).toFixed(1)+'% of its stroke: the whole expansion',(G.ratio/c181).toFixed(2),'times, steam',at.ms.toFixed(3),'kg/s, a water rate of',rate.toFixed(1),'lb/hp-h; both engines empty his 600 lb of water in',(600*LB/(2*at.ms)/60).toFixed(1),'min');
 say('   OPEN: the card takes no clearance, wire-drawing or cylinder condensation; the engines of its day took a fifth to a half more steam than their cards');
 assert.ok(cuts.every((o,i)=>i===0||o.P>cuts[i-1].P),'more steam let in, more power');
 assert.ok(cuts.every((o,i)=>i===0||o.ms/o.P>cuts[i-1].ms/cuts[i-1].P),'a later cut-off spends more steam for each horsepower: expansion is the economy');
 assert.ok(c181>0.2&&c181<0.9,'the card makes Maxim\'s 181 hp at a cut-off an engine could run');
 /* 3. the steam signature: at a given pressure and cut-off the torque is the same at every speed */
 const q150=card(c181,150).Q,q375=card(c181,375).Q;
 say('its torque at 150 rpm',q150.toFixed(0),'N m, at 375 rpm',q375.toFixed(0),'N m: the same; the power goes with the speed');
 assert.ok(Math.abs(q150-q375)<1e-9*q375,'steam\'s torque does not fall at low revolutions');
 /* 4. the boiler, on the brake: an engine body with the steam effect only, stepped by its own advance */
 const mk=(nm,ch)=>{if(!W.typeOf(nm))W.type({name:nm,about:'a test bed: Maxim\'s engine on a brake',mass:300,span:1,length:1,cg:[0,0,0],inertia:{Ixx:100,Iyy:100,Izz:100,Ixz:0},parts:[{id:'engine',kind:'engine',at:[0,0,0],mass:145,effects:{steam:Object.assign({},fig,{cut:c181},ch)}}]});return nm;};
 const run=(nm,secs,thr)=>{const af=W.resolve(nm),b=W.body(nm,{d:-10,psi:0}),E=af.parts[0].fx.find(e=>e.def.name==='steam'),rec=[];b.ctl[W.CH.throttle]=thr??1;W.wrench(b,{datum:0});
  for(let i=0;i<secs*20;i++){E.def.advance(b,af.parts[0],E.fig,E.prep,E.off,1/20);if(i%20===0)rec.push({t:i/20,p:H2O.psat(b.s[E.off]),mw:b.s[E.off+1],tank:b.s[E.off+2]});}return{rec,b,E};};
 const demand=at.ms*(H2O.hfg(H2O.tsat(pset))+4400*(H2O.tsat(pset)-fig.Tfeed));
 const sag=run(mk('test-steam-short',{Qmax:0.8*demand,tank:1e9}),240),held=run(mk('test-steam-stat',{Qmax:1.5*demand,auto:1,tank:1e9}),240),shut=run(mk('test-steam-shut',{Qmax:0.5*demand,tank:1e9}),240,0);
 const pe=sag.rec[sag.rec.length-1].p,ms_end=card(c181,375,sag.b.s[sag.E.off]).ms,made=0.8*demand/(H2O.hfg(sag.b.s[sag.E.off])+4400*(sag.b.s[sag.E.off]-fig.Tfeed));
 const half=sag.rec.find(r=>r.p<pset-(pset-pe)/2);
 say('a fire four-fifths of the draw: from',(pset/psi-14.7).toFixed(0),'lb/in^2 the boiler falls to',(pe/psi-14.7).toFixed(0),'(half way in',half?half.t+' s':'-','), where it makes',(made).toFixed(3),'kg/s of steam and the engine takes',ms_end.toFixed(3),'- at',(card(c181,375,sag.b.s[sag.E.off]).P/HP).toFixed(0),'hp');
 const ph=held.rec.map(r=>r.p),hmin=Math.min(...ph.slice(20)),hmax=Math.max(...ph.slice(20));
 say('the pressure-stat with a fire half again the draw holds it between',(hmin/psi-14.7).toFixed(1),'and',(hmax/psi-14.7).toFixed(1),'lb/in^2; the regulator shut and the fire at half the draw, it rises to',(shut.rec[shut.rec.length-1].p/psi-14.7).toFixed(1),'and blows off',(fig.mw-shut.rec[shut.rec.length-1].mw).toFixed(1),'kg of water in four minutes');
 assert.ok(pe<pset*0.9&&Math.abs(ms_end/made-1)<0.03,'a fire short of the draw: the pressure sags until the steam used is the steam made');
 /* (a proportional stat settles under its set point by the share of its band the fire needs: here two-thirds of five
    per cent; a fire held full would ride on the safety valve at 1.03 of it instead) */
 assert.ok(hmin>pset*0.94&&hmax<pset,'the pressure-stat holds the boiler under its working pressure, off the safety valve');
 assert.ok(Math.abs(shut.rec[shut.rec.length-1].p/(pset*1.03)-1)<0.002&&shut.rec[shut.rec.length-1].mw<fig.mw,'with nothing drawn the safety valve lifts and the water blows off');
 /* 5. no condenser: the tank runs dry at full power, the boiler's own water goes, and the low-water cut-off puts the fire out */
 const dry=run(mk('test-steam-dry',{Qmax:1.2*demand,auto:1,tank:600*LB/2}),1200),empty=dry.rec.find(r=>r.tank<=0),cut=dry.rec.find(r=>r.mw<0.1*fig.mw+0.5);
 say('without a condenser, at full power: the tank (his 300 lb an engine) dry at',empty?empty.t+' s':'-',', the boiler down to its last tenth at',cut?cut.t+' s':'-',', then the pressure',(dry.rec[dry.rec.length-1].p/psi-14.7).toFixed(0),'lb/in^2 at twenty minutes');
 assert.ok(empty&&cut&&cut.t>empty.t&&dry.rec[dry.rec.length-1].p<pset*0.5,'the water runs out, the fire is cut, the pressure goes');
 /* 6. the edges the review found. A boiler left to its own water (no tank) gives no more steam than it held, and then
    no power; steam under the exhaust's pressure does not go in; a geared propeller's state is the crankshaft's speed,
    so the steam follows the engine's turns; a condenser lowers the exhaust's pressure and keeps the water */
 const own=run(mk('test-steam-own',{Qmax:1.2*demand,auto:1,tank:0,mw:20}),600),oe=own.rec[own.rec.length-1],B=own.b,EE=own.E;
 const ctxP=W.effectOf('steam').shaft,sh={P:0,n:0,gear:0,full:0};ctxP({b:B,rho:1.225,T:288.15,a:340},null,EE.fig,EE.prep,EE.off,sh);
 say('a boiler of 20 kg with no tank: after ten minutes',oe.mw.toFixed(6),'kg of water left, the shaft giving',sh.P.toFixed(1),'W, the pressure',(oe.p/psi-14.7).toFixed(1),'lb/in^2 gauge');
 assert.ok(oe.mw===0&&sh.P===0,'a dry boiler gives no steam and no power');
 const low=H2O.steamCard(Object.assign({},fig,{cut:c181}),G,H2O.tsat(pset),0.04,101325,fig.brake);
 assert.ok(low[0]===0&&low[1]===0,'the regulator opened to under the exhaust\'s pressure lets nothing in');
 if(!W.typeOf('test-steam-geared'))W.type({name:'test-steam-geared',about:'a test bed: Maxim\'s engine geared to a propeller',mass:300,span:1,length:1,cg:[0,0,0],inertia:{Ixx:100,Iyy:100,Izz:100,Ixz:0},
  parts:[{id:'engine',kind:'engine',at:[0,0,0],mass:145,effects:{steam:Object.assign({},fig,{cut:c181,brake:0,tank:100}),propeller:{D:5.436,B:2,form:1,gear:0.5,b75:20*DEG,Ip:30,hand:1}}}]});
 const gaf=W.resolve('test-steam-geared'),gb=W.body('test-steam-geared',{d:-10,psi:0}),gE=gaf.parts[0].fx.find(e=>e.def.name==='steam'),gP=gaf.parts[0].fx.find(e=>e.def.name==='propeller');
 gb.ctl[W.CH.throttle]=1;W.wrench(gb,{datum:0});gb.s[gP.off]=fig.brake;const t0=gb.s[gE.off+2];gE.def.advance(gb,gaf.parts[0],gE.fig,gE.prep,gE.off,0.01);
 const took=(t0-gb.s[gE.off+2])/0.01;
 say('geared 2 to 1 to its propeller, the crankshaft at 375 rpm: the engine takes',took.toFixed(4),'kg/s, its card at 375 rpm',at.ms.toFixed(4));
 assert.ok(Math.abs(took/at.ms-1)<1e-6,'the steam follows the crankshaft\'s speed, not the propeller\'s');
 const cnd=Object.assign({},fig,{cut:c181,cond:1,Tcond:333}),pc=H2O.steamCard(cnd,G,H2O.tsat(pset),1,H2O.psat(333),fig.brake)[0]*fig.brake;
 const keepw=run(mk('test-steam-cond',{Qmax:1.5*demand,auto:1,tank:100,cond:1,Tcond:333}),120);
 say('with a condenser at 60 C (its exhaust at',(H2O.psat(333)/1000).toFixed(1),'kPa):',(pc/HP).toFixed(0),'hp against',(at.P/HP).toFixed(0),'to the air, and its tank of 100 kg',keepw.rec[keepw.rec.length-1].tank.toFixed(1),'kg after two minutes');
 assert.ok(pc>at.P&&keepw.rec[keepw.rec.length-1].tank===100,'a condenser gives more power for the same steam and keeps the water');
});

/* the hold-off: the glider held level with its wing at a height over a flat ground, the elevator holding its angle of
   attack and the angle set by the height's error, from its trim speed until it has bled to 0.8 of it */
function floatRun(hw,ground){
 const tr=W.trimGlide('glider',1000),zw=0.33,ht=hw-zw,b=W.body('glider',{n:0,e:0,d:-ht,psi:0,theta:tr.alpha,phi:0,vn:tr.V,ve:0,vd:0});
 const world=ground?{datum:1000,ground:0}:{datum:1000};let Ia=0,Ih=0,emax=0;
 for(let i=0;i<30*90;i++){const e=ht+b.d;Ih+=e/30;emax=Math.max(emax,Math.abs(e));
  const ea=tr.alpha+0.02*e+0.01*Ih+0.03*b.vd-b.alpha;Ia+=ea/30;b.cmd[0]=5*ea+10*Ia-0.5*b.q;
  W.step(b,world,1/30);if(b.tas<0.8*tr.V)break;}
 return{x:b.n,t:b.t,de:b.ctl[0],emax};}

test('ground effect: the glide over the ground needs more up elevator and its hold-off floats further; left alone, the nose drops',()=>{
 /* settled, at the trim's alpha: its L/D, and the elevator that balances it, by the wing's height */
 const tr=W.trimGlide('glider',1000),b=W.body('glider',{psi:0}),zw=0.33,rows=[];
 for(const hw of [Infinity,15/4,15/8,15/16]){const world=isFinite(hw)?{datum:1000,ground:0,steady:true}:{datum:1000,steady:true};b.d=isFinite(hw)?-(hw-zw):-500;
  const set=de=>{b.ctl[0]=de;b.vn=30*DM.cos(tr.alpha);b.ve=0;b.vd=30*DM.sin(tr.alpha);return W.wrench(b,world);};
  let lo=-0.2,hi=0.2;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(set(m).my>0)hi=m;else lo=m;}
  const F=set((lo+hi)/2),al=tr.alpha;rows.push({hw,de:(lo+hi)/2,LD:(F.fx*DM.sin(al)-F.fz*DM.cos(al))/-(F.fx*DM.cos(al)+F.fz*DM.sin(al)),phi:isFinite(hw)?W.mcCormick(hw,15):1});}
 say('settled at alpha',(tr.alpha/DEG).toFixed(2),'deg, by the wing\'s height:',rows.map(r=>(isFinite(r.hw)?r.hw.toFixed(2)+' m (McCormick '+r.phi.toFixed(3)+')':'free air')+': L/D '+r.LD.toFixed(2)+', elevator '+(r.de/DEG).toFixed(2)+' deg up').join('; '));
 assert.ok(rows[1].LD>rows[0].LD&&rows[2].LD>rows[1].LD&&rows[3].LD>rows[2].LD&&rows[3].de>rows[2].de&&rows[2].de>rows[1].de&&rows[1].de>rows[0].de);
 /* the ground's share of the tail's downwash is the wing's own: its panels' McCormick factors at their own heights, by
    their share of its area (read at the centre of gravity's height, below the wing, it took far too much away). A probe
    after the tailplane's downwash reads what the tail meets; the wing's lift is the same at both heights */
 let eps=NaN;W.effect({name:'test-eps',about:'reads the downwash its part meets, for the checks',figures:{},mod(ctx,part,f,G,M){eps=M.eps;}});
 W.mark({name:'glider-probed',parent:'glider',why:'a probe on its tailplane',changes:[{op:'addEffect',part:'tailplane',effect:'test-eps',figures:{}}]});
 const gp=W.body('glider-probed',{psi:0}),gr=W.resolve('glider-probed'),hc=15/16-zw;
 const epsAt=ground=>{gp.d=ground?-hc:-500;gp.vn=30*DM.cos(tr.alpha);gp.ve=0;gp.vd=30*DM.sin(tr.alpha);W.wrench(gp,ground?{datum:1000,ground:0,steady:true}:{datum:1000,steady:true});return eps;};
 const e0=epsAt(false),e1=epsAt(true);let sS=0,sF=0;
 for(const P of gr.parts)if(P.kind==='wing'){const Sp=P.fx.find(e=>e.def.name==='panel').fig.S;sS+=Sp;sF+=Sp*W.mcCormick(hc-(P.at[2]-gr.cg[2]),15);}
 say('its wing a sixteenth of its span up: the tail meets',(e1/e0).toFixed(4),'of its free-air downwash, the wing panels\' own factor',(sF/sS).toFixed(4)+'; at the centre of gravity\'s height (',hc.toFixed(3),'m) it would be',W.mcCormick(hc,15).toFixed(4));
 assert.ok(Math.abs(e1/e0-sF/sS)<1e-9,'the downwash\'s ground factor');
 for(const hw of [15/4,15/8]){const a=floatRun(hw,true),c=floatRun(hw,false);
  say('held off',hw.toFixed(2),'m up ('+(hw===15/4?'a quarter':'an eighth')+' of its span) until its speed bled to 0.8 of its trim: over the ground it floated',a.x.toFixed(1),'m in',a.t.toFixed(2),'s, in free air',c.x.toFixed(1),'m in',c.t.toFixed(2),'s: further by',((a.x/c.x-1)*100).toFixed(1),'% (its height held to within',Math.max(a.emax,c.emax).toFixed(2),'m)');
  assert.ok(a.x>c.x);}
 /* and with its controls left alone, from a quarter span: the tail meets less downwash, lifts, and the nose drops */
 const fixed=ground=>{const b2=W.body('glider',{n:0,e:0,d:-(15/4-zw),psi:0,theta:tr.theta,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});
  for(let i=0;i<30*20;i++){W.step(b2,ground?{datum:1000,ground:0}:{datum:1000},1/30);if(-b2.d+zw<15/16)break;}return{x:b2.n,th:W.eulerOf(b2).theta};};
 const fa=fixed(true),fc=fixed(false);
 say('controls left alone from a quarter span: the nose',((fa.th-tr.theta)/DEG).toFixed(2),'deg over the ground against',((fc.th-tr.theta)/DEG).toFixed(2),'in free air, and it reached a sixteenth of its span',fa.x.toFixed(1),'m on against',fc.x.toFixed(1),': the nose drop costs more than the float gives, unless the pilot holds the attitude');
 assert.ok(fa.th<fc.th-0.5*DEG);
});

test('the same bits twice with every state: the spin and its drill, the separation points, the controls and the wing\'s record',()=>{
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
 const digest=b=>{let h=0x811c9dc5;const N=v=>{f64[0]=v;h=Math.imul(h^u32[0],16777619)>>>0;h=Math.imul(h^u32[1],16777619)>>>0;};
  for(const k of Object.keys(b).sort()){const v=b[k];if(typeof v==='number')N(v);else if(v instanceof Float64Array)for(const x of v)N(x);}return h.toString(16);};
 const a=spinRun(true,25).b,c=spinRun(true,25).b;
 say('two spins and drills of 25 s: ',digest(a),digest(c)+',',a.s.length,'state slots,',a.ringN,'entries of the wing\'s record');
 assert.equal(digest(a),digest(c));
 /* a command that is no number leaves the last one (one step of {aileron: NaN} left the aileron, the speed and the bank
    NaN for good); written straight to a command it holds that surface where it is */
 const tr=W.trim('fighter',{h:1000,V:80}),nb=W.body('fighter',{n:0,e:0,d:-1000,psi:0,theta:tr.theta,phi:0,vn:tr.V*DM.cos(tr.gamma),ve:0,vd:-tr.V*DM.sin(tr.gamma)});
 nb.cmd[0]=nb.ctl[0]=tr.de;W.step(nb,{datum:0,controls:{aileron:0.1}},1/30);W.step(nb,{datum:0,controls:{aileron:NaN,rudder:Infinity}},1/30);for(let i=0;i<60;i++)W.step(nb,{datum:0},1/30);
 const g=W.body('glider',{n:0,e:0,d:-1000,psi:0,speed:30});g.cmd[0]=NaN;for(let i=0;i<30;i++)W.step(g,{datum:0},1/30);
 say('one step of {aileron: NaN, rudder: Infinity} after 0.1: the aileron at',nb.ctl[1].toFixed(4),'(asked',nb.cmd[1]+'), the rudder at',nb.ctl[2],'; two seconds on',nb.tas.toFixed(2),'m/s, banked',(W.eulerOf(nb).phi/DEG).toFixed(1),'deg; the glider\'s elevator asked NaN stays at',g.ctl[0]);
 assert.ok(nb.cmd[1]===0.1&&Math.abs(nb.ctl[1]-0.1)<1e-6&&nb.ctl[2]===0&&Number.isFinite(nb.tas)&&Number.isFinite(nb.q0)&&g.ctl[0]===0&&Number.isFinite(g.tas),'a command that is no number');
 /* every transcendental air.js and wings.js take is the kit's (Chrome and Node differ in the last bit of Math's; a battle
    must be one set of bits in both): the code read with its comments and strings left out */
 for(const f of ['air.js','wings.js','wings-fly.js']){const code=fs.readFileSync(path.join(GAME,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/'(?:[^'\\\n]|\\.)*'/g,"''");
  const hits=[...code.matchAll(/Math\.(exp|log|log10|sin|cos|tan|atan|atan2|acos|asin|cbrt|tanh|expm1|sinh|cosh|log2|log1p|acosh|asinh|atanh)\s*\(/g)].map(m=>m[0]);
  say(f+': Math\'s transcendentals in its code:',hits.length?hits.join(' '):'none');assert.deepEqual(hits,[],f);}
});

test('in his hands (W3.3c, W3.6b, W4a): the slipstream\'s swing and the rudder it lends; wheels that hold under the brakes and roll off them; the stand-in Spitfire flown off the runway; an airship\'s lift held to its pressure height and lost above it, weighed off, valved and ballasted, the air it drags, its steam\'s water kept by the condenser',()=>{
 const FY=CinderWingsFly;
 /* 1. Lamb's coefficients for a prolate spheroid against his table (Hydrodynamics art. 373): fineness 4, 6 and 10 */
 const L4=W.lamb(4),L6=W.lamb(6),L10=W.lamb(10);
 say('Lamb, k1 k2 k\': fineness 4',L4.map(v=>v.toFixed(4)).join(' '),'(0.082 0.860 0.608); 6',L6.map(v=>v.toFixed(4)).join(' '),'(0.045 0.918 0.764); 10',L10.map(v=>v.toFixed(4)).join(' '),'(0.021 0.960 0.883)');
 for(const [k,want] of [[L4,[.082,.860,.608]],[L6,[.045,.918,.764]],[L10,[.021,.960,.883]]])k.forEach((v,i)=>assert.ok(Math.abs(v-want[i])<0.0025,'Lamb'));
 /* 2. the slipstream at a standstill, held on the brakes: its swirl swings the nose left (a right-hand propeller), more
    with more power, and the rudder in the stream turns the fin more than the same rudder at idle */
 const held=(thr,rud)=>{const b=W.body('spitfire-lf9-fly',{n:0,e:0,d:-1.72,psi:0,theta:11.5*DEG});b.ctl[W.CH.gear]=b.cmd[W.CH.gear]=1;
  /* (held still in the tunnel while the propeller comes up: on the brakes, stick central, it noses over near 70 %) */
  b.cmd[W.CH.throttle]=thr;const world={datum:0,ground:0};for(let i=0;i<600;i++)W.tunnel(b,world,1/120);
  b.ctl[W.CH.rudder]=b.cmd[W.CH.rudder]=rud;const fin=b.af.parts.find(p=>p.id==='fin'),w={fx:0,fy:0,fz:0,mx:0,my:0,mz:0},ctx=W.look(b,{datum:0,ground:0},b.t);
  for(const e of fin.fx)if(e.def.apply)e.def.apply(ctx,fin,e.fig,e.prep,w,e.off);return{N:w.mz,b};};
 const full0=held(1,0),fullR=held(1,28*DEG),idle0=held(0.15,0),idleR=held(0.15,28*DEG),pr=full0.b.af.parts.find(p=>p.id==='merlin').fx.find(e=>e.def.name==='propeller').off,s=full0.b.s;
 say('at a standstill on the brakes, full power: thrust',s[pr+2].toFixed(0),'N, torque',s[pr+3].toFixed(0),'N m,',s[pr+4].toFixed(0),'kg/s through the disc: the stream',(s[pr+2]/s[pr+4]).toFixed(1),'m/s faster, turning',(s[pr+3]/(s[pr+4]*1.03)).toFixed(1),'m/s at the fin');
 say('   the fin\'s yaw:',full0.N.toFixed(0),'N m (the nose pushed left), full right rudder',fullR.N.toFixed(0),'; at idle',idle0.N.toFixed(0),'and',idleR.N.toFixed(0));
 say('   OPEN: the stand-in\'s narrow NACA blades go to',(s[pr+1]/DEG).toFixed(0),'deg at a standstill to take the power, deep in their stall: the swirl is that stall\'s, and the swing at full power outruns the rudder; the Rotol\'s broad blades would not');
 assert.ok(full0.N<0&&idle0.N>full0.N,'the swing is to the left, and grows with power');
 assert.ok(fullR.N-full0.N>idleR.N-idle0.N,'the stream lends the rudder its grip');
 /* 3. the wheels: idling on the brakes it stands; and a careful take-off (the throttle opened over twelve seconds to
    take-off power, the brakes and rudder holding the swing, the tail raised, eased off) flies */
 const F=FY.start('spitfire',{e:0,n:0,psi:0,ground:()=>0});const b0={n:F.b.n,e:F.b.e,psi:W.eulerOf(F.b).psi};
 for(let i=0;i<300;i++)FY.stepOnce(F);
 const crept=Math.hypot(F.b.n-b0.n,F.b.e-b0.e),turned=(W.eulerOf(F.b).psi-b0.psi)/DEG;
 const h=F.hands,b=F.b,cl=(v,a,c)=>Math.max(a,Math.min(c,v));let off=null,maxErr=0;F.t=0;
 for(let i=0;i<60*60&&!F.crashed;i++){const E=W.eulerOf(b),V=b.tas,t=F.t,e=E.psi;
  h.throttle=cl((0.3+0.45*t/12-0.15)/0.85,0,0.706);h.brake=V<20?cl(Math.abs(e)*8+Math.abs(b.r)*4-0.05,0,1):0;h.yaw=cl(-e*14-b.r*7,-1,1);h.roll=cl(-E.phi*3-b.p*.6,-1,1);
  h.pitch=off?cl((8*DEG-E.theta)*4-b.q*1.5,-1,1):V<18?0:V<46?cl((2*DEG-E.theta)*5-b.q*1.5,-1,1):cl((7*DEG-E.theta)*4-b.q*1.5,-1,1);
  FY.stepOnce(F);if(b.gN===0&&!off&&-b.d>3)off={x:Math.hypot(b.n-b0.n,b.e-b0.e),V:b.tas,t:F.t};if(!off)maxErr=Math.max(maxErr,Math.abs(E.psi));if(off&&-b.d>100)break;}
 say('idling on the brakes for 5 s it moved',crept.toFixed(3),'m and turned',turned.toFixed(2),'deg (the tyres\' give); flown off: airborne after',off?off.x.toFixed(0)+' m at '+(off.V*3.6).toFixed(0)+' km/h in '+off.t.toFixed(1)+' s':'-',', the swing held within',(maxErr/DEG).toFixed(1),'deg; at 100 m',F.crashed||'flying');
 assert.ok(crept<0.2&&Math.abs(turned)<3,'the brakes hold it at idle');
 assert.ok(off&&off.x<800&&maxErr<8*DEG&&!F.crashed&&-b.d>100,'a careful take-off flies');
 /* 4. the airship's static lift: weighed off 50 kg heavy; balanced on the ground, the same at 300 m (the cells 95 % full,
    their gas swelling as the air thins), less at 1,000 m, above its pressure height */
 const ship=FY.start('airship',{e:0,n:0,psi:0,ground:()=>0}),sb=ship.b,st0=W.staticLift(sb,{datum:0});
 const at=hh=>{const x=W.body('airship-steam-test',{n:0,e:0,d:-11,psi:0});W.weighOff(x,{datum:0},0);x.d=-hh;return W.staticLift(x,{datum:0});};
 const g0=at(11),g300=at(300),g1000=at(1000),ph=FY.pressureHeight(ship,st0.full);
 say('the ship weighed off:',st0.net.toFixed(2),'kg (50 heavy asked), the cells',(st0.full*100).toFixed(1)+'% full, pressure height',ph.toFixed(0),'m; balanced on the ground, at 300 m',g300.net.toFixed(2),'kg, at 1,000 m',g1000.net.toFixed(0),'kg (',(g1000.full*100).toFixed(0)+'% of the cells)');
 assert.ok(Math.abs(st0.net+50)<0.01&&Math.abs(g0.net)<0.01&&Math.abs(g300.net)<0.5&&g1000.net<-300,'lift held below the pressure height, lost above');
 /* (and the force the cells put on the body is that lift: held still at 300 m in still air, the reckoning's push up is
    the air the gas puts aside, rho g V, and nothing else) */
 const xs=W.body('airship-steam-test',{n:0,e:0,d:-11,psi:0});W.weighOff(xs,{datum:0},0);xs.d=-300;const sl=W.staticLift(xs,{datum:0}),wu=-W.wrench(xs,{datum:0}).fz,gg=A.gEff(300,0);
 say('   held at 300 m: the cells push up',(wu/gg).toFixed(1),'kg-force against the',sl.lift.toFixed(1),'kg of air their gas puts aside');
 assert.ok(Math.abs(wu/(sl.lift*gg)-1)<1e-6,'the buoyancy the body feels is the static lift');
 /* 5. ballast and valves: let go 300 kg and it rises past its pressure height, venting; valved, it grows heavy */
 ship.hands.ballast=1;for(let i=0;i<360;i++)FY.stepOnce(ship);ship.hands.ballast=0;for(let i=0;i<60*400;i++)FY.stepOnce(ship);
 const up=FY.gauges(ship);
 ship.hands.valve=1;for(let i=0;i<60*20;i++)FY.stepOnce(ship);ship.hands.valve=0;const v=FY.gauges(ship);
 say('300 kg let go: after',(up.t/60).toFixed(1),'min at',up.alt.toFixed(0),'m (its pressure height',ph.toFixed(0)+'), the cells',(up.full*100).toFixed(1)+'%,',up.net.toFixed(0),'kg light; the valves open 20 s:',(v.net-up.net).toFixed(0),'kg of lift gone');
 assert.ok(up.alt>ph&&up.full>0.999&&v.net<up.net-100,'ballast up; past its pressure height it vents; valved, it grows heavy');
 /* 6. the air it carries: Kirchhoff's (m + A) across, so a push across moves it at m / (m + A) of a lone body's rate;
    the air shut in the envelope round the cells counted every way (its weight its own displacement's) */
 const fa=new Float64Array(5),hull=sb.af.parts.find(p=>p.id==='hull'),he=hull.fx.find(e=>e.def.name==='hull'),cx=W.look(sb,{datum:0},0);he.def.fluid(cx,hull,he.fig,he.prep,he.off,fa);
 const shut=fa[0]-he.prep.k[0]*cx.rho*he.prep.Vol,cells=W.staticLift(sb,{datum:0}).Vg;
 say('the hull\'s air: along',fa[0].toFixed(0),'kg (of it',shut.toFixed(0),'kg shut in the envelope round',cells.toFixed(0),'m^3 of gas), across',fa[1].toFixed(0),'kg, in pitch',fa[3].toExponential(2),'kg m^2, beside the ship\'s',sb.m.toFixed(0),'kg: pushed across it answers at',(sb.m/(sb.m+fa[1])).toFixed(2),'of its own mass\'s rate');
 assert.ok(fa[1]>sb.m&&fa[0]<0.2*fa[1]&&Math.abs(shut/(cx.rho*(he.prep.Vol-cells))-1)<1e-9,'an airship\'s air outweighs it across, less along, and the air shut in it counted');
 /* (Kirchhoff's equations themselves: a hull alone, its own turning held by a huge inertia, turned at 0.2 rad/s while it
    moves at 10 m/s, in still air and in a 6 m/s wind: with no force on it, the impulse of it and its air, (m + A) v_r
    in the earth's axes, is kept) */
 if(!W.typeOf('test-hull-only'))W.type({name:'test-hull-only',about:'a hull alone, for Kirchhoff',mass:20000,span:20,length:120,cg:[0,0,0],inertia:{Ixx:1e12,Iyy:1e12,Izz:1e12,Ixz:0},parts:[{id:'hull',kind:'hull',at:[0,0,0],effects:{hull:{L:120,D:20}}}]});
 for(const wind of [0,6]){
  const sim=wind?{wind:{x:wind,y:0},windAt:()=>({x:wind,y:0,z:0}),datumASL:0}:null,wd=sim?{sim}:{datum:0};
  const kb=W.body('test-hull-only',{n:0,e:0,d:-90,psi:0,vn:10,ve:0,vd:0,r:0.2}),kp=kb.af.parts[0],ke=kp.fx[0],ka=new Float64Array(5);
  const imp=()=>{const C=W.dcm(kb,new Float64Array(9)),cx2=W.look(kb,wd,kb.t);ke.def.fluid(cx2,kp,ke.fig,ke.prep,ke.off,ka.fill(0));
   const u=C[0]*kb.vn+C[3]*kb.ve+C[6]*kb.vd,v=C[1]*kb.vn+C[4]*kb.ve+C[7]*kb.vd,ux=C[3]*wind,vy=C[4]*wind;
   const Pu=(kb.m+ka[0])*(u-ux),Pv=(kb.m+ka[1])*(v-vy);return[C[0]*Pu+C[1]*Pv,C[3]*Pu+C[4]*Pv];};
  const P0=imp();let worst=0;
  for(let i=0;i<180;i++){W.step(kb,sim?{sim,t:kb.t}:{datum:0},1/60);const P=imp();worst=Math.max(worst,Math.hypot(P[0]-P0[0],P[1]-P0[1]));}
  say('   a hull alone turned at 0.2 rad/s, wind',wind,'m/s: its and its air\'s impulse drifts',(worst/Math.hypot(P0[0],P0[1])*100).toFixed(3)+'% in 3 s');
  /* (the step turns the momentum at the substep's starting rate, first order in omega h: some 0.05 to 0.1 % in 3 s at
     0.2 rad/s; a sign or a term wrong is tens of per cent) */
  assert.ok(worst<2.5e-3*Math.hypot(P0[0],P0[1]),'Kirchhoff keeps the impulse');
 }
 /* 7. the steam's water: without a condenser the boilers' water goes up the stack and the ship grows light; with one it
    stays aboard and the ship keeps its weight but for the fuel it burns */
 if(!W.markOf('test-airship-stack'))W.mark({name:'test-airship-stack',parent:'airship-steam-test',why:'the condensers taken off: the exhaust up the stack',changes:[{op:'set',part:'engL',path:'steam.cond',to:0},{op:'set',part:'engR',path:'steam.cond',to:0},{op:'set',part:'engL',path:'steam.tank',to:600},{op:'set',part:'engR',path:'steam.tank',to:600}]});
 /* (the steam's own loads, read from the engines' states: water in the boilers and tanks, and the naphtha; the ship
    weighed off where it flies, so no gas is vented to muddle it) */
 const loads=x=>{let w=0,f=0;for(const P of x.af.parts)for(const e of P.fx)if(e.def.name==='steam'){w+=x.s[e.off+1]+x.s[e.off+2];f+=x.s[e.off+3];}return{w,f};};
 const burn=mk=>{const x=W.body(mk,{n:0,e:0,d:-400,psi:0,vn:20});W.weighOff(x,{datum:0},0);x.ctl[W.CH.throttle]=x.cmd[W.CH.throttle]=1;const l0=loads(x);for(let i=0;i<60*600;i++)W.step(x,{datum:0},1/60);const l1=loads(x);return{water:l0.w-l1.w,fuel:l0.f-l1.f,lost:l0.w+l0.f-l1.w-l1.f};};
 const kept=burn('airship-steam-test'),stack=burn('test-airship-stack');
 say('ten minutes on full regulators: with the condensers',kept.water.toFixed(1),'kg of water and',kept.fuel.toFixed(1),'of naphtha gone; without them',stack.water.toFixed(1),'of water and',stack.fuel.toFixed(1),'of naphtha: ballast that must be valved for');
 assert.ok(Math.abs(kept.water)<1e-6&&kept.fuel>0&&stack.water>4*kept.fuel&&stack.lost>4*kept.lost,'the condenser keeps its water');
 /* 8. a crash is found where it happens: a wing tip on the ground; and the airship's lower fin, pitched up 12 degrees
    over its engine cars' wheels */
 const wb=W.body('spitfire-lf9-fly',{n:0,e:0,d:-2,psi:0,theta:0,phi:40*DEG});const CF={craft:FY.CRAFT.spitfire,b:wb,world:{ground:0},hard:FY.hardPoints(wb.af)};
 const ab=W.body('airship-steam-test',{n:0,e:0,d:-11,psi:0,theta:12*DEG}),CA={craft:FY.CRAFT.airship,b:ab,world:{ground:0},hard:FY.hardPoints(ab.af)};
 const fins=CA.hard.pts.filter(h=>h.name==='fin').length;
 say('banked 40 degrees two metres up:',FY.contact(CF)+'; the airship pitched up 12 degrees with its centre 11 m up:',FY.contact(CA),'(',fins,'fin tips among its hard points)');
 assert.ok(/right wing tip/.test(FY.contact(CF)||''),'a wing tip in the ground is a crash');
 assert.ok(FY.contact(CA)&&fins===4,'the airship\'s tail meets the ground pitched up');
});

let failed=0;
for(const [n,f] of tests){const t0=Date.now();try{console.log('     ----');f();console.log('ok  ',n,'('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){failed++;console.log('FAIL',n,'\n  ',e.stack||e.message);}}
console.log(tests.length-failed+' of '+tests.length);
process.exitCode=failed?1:0;
