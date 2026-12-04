/* Raise 7.124: the head on its neck (ragdoll.js neckHold) and the weapon up as the battle knows it (raise.ts). Shape and
   direction, headless.  node tests/test-raise-7124.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
globalThis.window=globalThis;
require(base+'gl-core.js');require(base+'ragdoll.js');require(base+'kit-draw.js');
const S=CinderSim.Simulation,RD=CinderRagdoll,J=RD.J;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* the neck, against the trunk, of a posed man; and his eye's distance from the sight line (cm) */
const A=new Float32Array(RD.JOINTS*3),v=j=>[A[j*3],A[j*3+1],A[j*3+2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a);
const nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function neckOf(args){
 RD.livingPose(A,args);
 const f=args.facing,P=v(J.pelvis),C=v(J.chest),H=v(J.head),u=nrm(sub(C,P)),F=[Math.cos(f),Math.sin(f),0];
 /* (Right-handed 7.234) his left is forward x up in this world (x east, y south): up x forward is his right */
 const fw=nrm(sub(F,u.map(x=>x*dot(F,u)))),lf=crs(fw,u),nk=sub(H,C),a=dot(nk,u),b=dot(nk,fw),c=dot(nk,lf);
 const nh=nrm(nk),hf=nrm(sub(fw,nh.map(x=>x*dot(fw,nh)))),hl=crs(hf,nh),E=[0,1,2].map(i=>H[i]+.1*hf[i]-.035*hl[i]-.02*nh[i]);
 const B=v(J.butt),M=v(J.muzzle),d=nrm(sub(M,B)),up=nrm(sub([0,0,1],d.map(x=>x*d[2]))),S0=B.map((x,i)=>x+up[i]*.065),w=sub(E,S0);
 return{fwd:Math.atan2(b,a)*180/Math.PI,side:Math.abs(Math.atan2(c,Math.hypot(a,b)))*180/Math.PI,len:len(nk),eye:len(sub(w,d.map(x=>x*dot(w,d))))*100};
}
const man=(o)=>Object.assign({x:20,y:20,g:0,facing:.7,posture:'stand',moving:false,pace:'walk',phase:0,aiming:true,weapon:'RIFLE',weaponId:'m4a1',
 build:null,gait:{p:.2},strideScale:0,life:{t:3,seed:2,rate:1.6,sway:0}},o);

test('On a rifle\'s sights the head stays on its neck: its length, a cheek weld\'s bend, the eye on the sight line',()=>{
 for(const posture of ['stand','crouch'])for(const moving of [false,true]){
  const rest=neckOf(man({posture,moving,aiming:false,strideScale:moving?1:0})),aim=neckOf(man({posture,moving,strideScale:moving?1:0}));
  assert(Math.abs(aim.len-rest.len)<.005,posture+': the neck keeps its length ('+aim.len.toFixed(3)+' against '+rest.len.toFixed(3)+')');
  assert(aim.fwd-rest.fwd<=35.5&&aim.fwd-rest.fwd>=5,posture+': bent forward '+(aim.fwd-rest.fwd).toFixed(1)+' degrees past its rest (7.69: about 60)');
  assert(aim.side<=25.5,posture+': to the side '+aim.side.toFixed(1)+' degrees');
  assert(aim.eye<3.5,posture+': the eye '+aim.eye.toFixed(1)+' cm off the sight line (7.69: about 11)');
 }
});
test('On a pistol the neck keeps its length and the head only nods',()=>{
 const rest=neckOf(man({aiming:false,weapon:'PISTOL',weaponId:'m9'})),aim=neckOf(man({weapon:'PISTOL',weaponId:'m9'}));
 assert(Math.abs(aim.len-rest.len)<.005,'length '+aim.len.toFixed(3)+' (7.69: 0.121)');
 assert(aim.fwd-rest.fwd<=13,'a nod: '+(aim.fwd-rest.fwd).toFixed(1)+' degrees');
});
test('The neck model is the drawing\'s, read from one place',()=>{
 const N=RD.neckModel;assert(N&&N.flex>0&&N.flex<=40*Math.PI/180&&N.side<=30*Math.PI/180&&N.comb>0&&N.comb<.08);
});

/* a rifleman and a figure 40 m off, in a quiet sandbox; stepped until his first round */
function range(who){
 S.settings={mode:'sandbox',mapSize:180,squads:0,environment:'temperate',timeOfDay:'day',weather:'CLEAR',fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none',trees:'none'};
 const s=new S(7);s.setAutoplay(true);
 for(let p=0;p<4;p++)for(const o of s.objects.slice())if(o.hp>0&&!o.editorRemoved&&o.y>40&&o.y<95&&o.x>10&&o.x<120)s.sandboxApply({kind:'erase',x:o.x,y:o.y});
 s.sandboxApply({kind:'RIFLE',x:30,y:66,team:0,rotation:0,behavior:'hold'});
 s.sandboxApply({kind:'RIFLE',x:70,y:66,team:1,rotation:180,behavior:'static'});
 const u=s.units.find(q=>q.team===0),e=s.units.find(q=>q.team===1);
 e.drillTarget=true;e.manual=true;e.roe='hold';
 if(who)Object.assign(u,who);
 return{s,u,e};
}
test('A man brings his weapon up before his first round, at his own speed, and it is up when the round leaves',()=>{
 const {s,u}=range();
 let marked=null,firstShot=null,raiseAt=null,shot0=u.shotAt;
 for(let i=0;i<60*20&&firstShot==null;i++){
  s.step(1/60);
  if(marked==null&&u.aimTarget!=null)marked=s.time;
  if(u.shotAt!=null&&u.shotAt!==shot0){firstShot=u.shotAt;raiseAt=u.raise;}
 }
 assert(firstShot!=null,'he fired');
 assert(raiseAt>=S.raiseModel.ready,'his weapon was on the sights when the round left ('+raiseAt.toFixed(3)+')');
 const need=S.raiseModel.up*(s.handlingFactor?s.handlingFactor(u)||1:1);
 assert(marked==null||firstShot-marked>=need-1/60-1e-9,'the first round '+(firstShot-(marked??0)).toFixed(2)+' s after he took the mark; the raise takes '+need.toFixed(2)+' s');
});
test('A shot asked for with the weapon down is refused, asks for it up, and goes once it is',()=>{
 /* (Rush 7.132) held standing: the sandbox's man goes down and gets up again within these two seconds, and his hands
    are busy while his body moves (raise.ts bodyBusy), which is not what this asks */
 const {s,u,e}=range({stanceOrder:'stand'});
 s.step(1/60);u.raise=0;u.aimTarget=null;u.shotAt=null;
 const b=s.stats.shots;s.shoot(u,e);
 assert.equal(s.stats.shots,b,'refused');
 assert(u.raiseAsk!=null,'and asked for the weapon up');
 let t=null,prev=u.raise,dvMax=0,dv1=null;for(let i=0;i<120&&t==null;i++){s.step(1/60);const dv=u.raise-prev;if(dv1==null&&dv>0)dv1=dv;dvMax=Math.max(dvMax,dv);prev=u.raise;if(u.raise>=S.raiseModel.ready)t=s.time;}
 assert(t!=null,'it came up ('+u.raise.toFixed(2)+')');
 assert(dv1<.5*dvMax,'it starts from rest, gathers and settles: its first step '+dv1.toFixed(3)+' of the way against its fastest '+dvMax.toFixed(3)+' (a straight ramp: the same)');
});
test('The trunk gathers speed and brakes into the mark; the aimed round waits for the swing to stop',()=>{
 const {s,u,e}=range();
 /* the figure put 90 degrees to his left, and the trunk stepped round onto it */
 s.step(1/60);e.x=u.x;e.y=u.y-30;s.rebuildSpatial&&s.rebuildSpatial();
 const want=Math.atan2(e.y-u.y,e.x-u.x);u.angle=want;
 let t0=s.time,arrive=null,vmax=0,firstV=null;
 for(let i=0;i<120&&arrive==null;i++){s.step(1/60);const v=Math.abs(u._yawV||0);if(firstV==null)firstV=v;vmax=Math.max(vmax,v);
  if(Math.abs(Math.atan2(Math.sin(u.facing-want),Math.cos(u.facing-want)))<1e-3&&v<1e-6)arrive=s.time;}
 assert(arrive!=null,'he came round onto it');
 const T=arrive-t0;
 assert(T>.4&&T<.8,'90 degrees in '+T.toFixed(2)+' s (7.69: 0.30, at 5.2 rad/s from the first step to the last)');
 assert(firstV<1,'it starts from rest: '+firstV.toFixed(2)+' rad/s after one step (7.69: 5.2)');
 assert(vmax<=5.2+1e-9,'never faster than his turn rate');
 /* the shot gate: on the mark but still swinging is no aimed round */
 u._yawV=2;const b=s.stats.shots;u.raise=1;u.cooldown=0;s.shoot(u,e);
 assert.equal(s.stats.shots,b,'not while the swing is still going');
 const SW=S.turnBodyModel;assert.equal(SW.on,true);assert(S.livingSwitches.includes('turnBodyModel'));
});
test('A man under the player\'s hand: on the sights when the player aims, at the ready otherwise; the trigger his',()=>{
 const {s,u,e}=range();s.step(1/60);
 s.possess(u);u.ctrl.ads=false;
 assert.equal(S.carryOf(s,u,s.time),'high');
 u.ctrl.ads=true;assert.equal(S.carryOf(s,u,s.time),'aim');
 assert.equal(s.raiseGate(u),false,'the player\'s trigger is not refused');
});
test('A man he sees and has no line to does not hold him: after a second and a half he goes on with the drill',()=>{
 const C=globalThis.CinderCampaign,skills={marksmanship:.6,fieldcraft:.6,discipline:.6,composure:.6,leadership:.6,fitness:.6,observation:.6};
 const spec={id:'T',kind:'house',practice:'house',label:'The shoot house',seed:4242,week:0,operation:0,night:false,
  men:[{id:'m0',name:'Pte A',experience:'Regular',serviceMonths:14,skills}]};
 S.settings=C.drillSettings(spec);const s=new S(spec.seed);
 const u=s.units.find(q=>q.drillMan),e=s.units.find(q=>q.team!==u.team&&q.alive);
 u.seen=[e.id];assert.equal(s.cqbContact(u),e,'a man he sees is a contact');
 /* the shot refused for want of a line is written down against that man (operations.js shoot) */
 const aim=s.aimPointFor;s.aimPointFor=()=>({z:null,why:'covered'});
 try{s.shoot(u,e);   // the mark taken: his aim clock starts
  /* his sights on, his weapon up, his trunk on the man and still: the one thing missing is a line */
  const b=Math.atan2(e.y-u.y,e.x-u.x);u.aimReady=s.time-1;u.cooldown=0;u.raise=1;u.raiseV=0;u.angle=b;if(u._body){u.facing=b;u._wish=b;u._yawV=0;}
  s.shoot(u,e);}finally{s.aimPointFor=aim;}
 assert(u.noShot&&u.noShot.id===e.id,'the refusal is kept: '+JSON.stringify(u.noShot)+" "+u.intent);
 assert.equal(s.cqbContact(u),e,'at once he still stops for him');
 u.noShot={id:e.id,t:s.time-1.6,last:s.time};
 assert.equal(s.cqbContact(u),null,'a second and a half with no line: he goes on');
 u.noShot={id:e.id,t:s.time-1.6,last:s.time-.6};
 assert.equal(s.cqbContact(u),e,'the record gone stale: a contact again');
});

test('The switch: off, no gate and nothing kept',()=>{
 const R=S.raiseModel;assert.equal(R.on,true,'on by default');assert(S.livingSwitches.includes('raiseModel'));
 R.on=false;try{const {s,u,e}=range();s.step(1/60);u.raise=0;assert.equal(s.raiseGate(u),false);assert.equal(s.raiseOf(u),1);}finally{R.on=true;}
});
console.log(n+' Raise 7.124 checks passed');
