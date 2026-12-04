/* Aboard 7.4.3: shapes and directions, and the proof that the cabin reads the battle and writes nothing.
   1. Two copies of the raid (seed 11) in lockstep, one with the cabin's step (cabin.ts sample) after every battle step
      through the tween, as the page has it, and one without; BERKUT 1 sent from its start to land on the far bank, so
      its flight, its approach, the unload and the lift all come in fifty seconds. The battle is the same to the bit
      every five seconds. In the same run: the touchdown read three seconds ahead is the battle's step, every let-off
      is the one the order out read ahead, the four men of the door line are at the sill at their turns and the six of
      the clamshell's are counted cuts, and the drawn attitude never turns faster than the aircraft does.
   2. The seat and the eye: every seat's eye inside the cabin and clear of its walls and ceiling, 0.80 m over the pan
      for a man of 1.75 m; a line across the cabin through the door leaves by the door and one at the wall behind by
      nothing; a steady right turn banks the aircraft to starboard, and in a coordinated turn the men hardly sway.
   And no call the page may not make to a battle in the two new files.
   node tests/test-aboard-743.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
globalThis.CinderTween=require(path.join(GAME,'draw-tween.js'));
const CC=require(path.join(GAME,'cabin.js'));
const S=CinderSim.Simulation,TW=CinderTween,RS=CinderRotors,C=RS.cabins.mi8;
const tests=[];const test=(n,f)=>tests.push([n,f]);

function raid(seed){S.settings=JSON.parse(JSON.stringify(S.riverSettings({seed})));const s=new S(seed);s.setAutoplay(true);return s;}
/* BERKUT 1 straight in from the east to a spot on the far bank, on both copies alike */
function early(s){const h=s.rotors[0],lz=s.rotorSpot({x:1960,y:620},h.type,120)||{x:1960,y:620};s.rotorFly(h,[{x:2400,y:640}],'land',{lz,task:'insert',unload:true});return h;}
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
/* test-frame-61's digest, with the aircraft's own fields */
function digest(s){
 let h=0x811c9dc5;const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const N=v=>{if(typeof v!=='number'){Sx(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};const Sx=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);Sx(u.alive);Sx(u.posture);Sx(u.intent);Sx(u.aimTarget);}
 for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp);}
 for(const o of s.objects)N(o.hp);N(s.projectiles.length);N(s.units.length);
 for(const r of s.rotors||[]){N(r.x);N(r.y);N(r.h);N(r.angle);N(r.speed);N(r.vz);N(r.pitch);N(r.roll);Sx(r.state);N(r.rotorPhase);N(r.hitsTaken);N(r.men.length);for(const g of r.guns)N(g.ammo);}
 return h.toString(16);
}

test('the cabin reads the battle and writes nothing; it reads the touchdown and the order out as the battle has them',()=>{
 const a=raid(11),b=raid(11),ha=early(a);early(b);
 const dt=a.stepSeconds||1/60;
 CC.focus(ha);
 const st0={...CC.stats};
 let read3=null,landed=null,men=ha.men.slice(),lets=[],plan=null,planAt=null,maxRoll=0,maxPitch=0,over=0;const last=new Map();
 for(let i=1;a.time<50&&!a.result;i++){
  TW.before(a);a.step(dt);TW.after(a);CC.sample(a);
  b.step(dt);
  /* the drawn attitude's rates, every aircraft */
  for(const h of a.rotors){const R=CC.record(h);if(!R)continue;const p=last.get(h);
   /* (In hot 7.12: a gunship flown by the forces on it is drawn at its own attitude, which turns at its own rates, flight.ts ROTOR) */
   /* (Rigid rotors 7.200, checked from 7.204: one turned by the moments on it is drawn at exactly its own attitude; its
      crew's hands keep to its rates, and the air may take it a little past them, which is the aircraft's, not the
      cabin's) */
   if(p&&h.state!=='WAITING'&&h.state!=='FALLING'&&h.state!=='DOWN'){const F=R.real&&globalThis.CinderFlight&&CinderFlight.ROTOR[h.kind],lr=F?F.rateR:25*Math.PI/180,lp=F?F.rateP:20*Math.PI/180,RG=S.rigidRotorModel;if(R.real&&RG&&RG.on===true)over=Math.max(over,R.roll===h.roll&&R.pitch===h.pitch?0:2);else over=Math.max(over,Math.abs(R.roll-p[0])/dt/lr,Math.abs(R.pitch-p[1])/dt/lp);maxRoll=Math.max(maxRoll,Math.abs(R.roll-p[0])/dt);maxPitch=Math.max(maxPitch,Math.abs(R.pitch-p[1])/dt);}last.set(h,[R.roll,R.pitch]);}
  const R=CC.record(ha);
  if(R.plan&&ha.state==='APPROACH'&&read3==null&&R.plan.touchdown-a.time<3)read3=R.plan.touchdown;
  if(R.plan&&R.plan.exact&&!plan){plan=R.plan.men.map(m=>({...m}));planAt=a.time;}
  if(ha.state==='LANDED'&&landed==null)landed=a.time;
  for(const id of men)if(!ha.men.includes(id))lets.push({id,t:a.time});
  men=ha.men.slice();
  if(i%300===0)assert.equal(digest(a),digest(b),'the battle the same to the bit at '+a.time.toFixed(1)+' s');
 }
 assert.ok(landed!=null&&lets.length===10,'BERKUT 1 put down ('+landed+') and its ten got out ('+lets.length+')');
 assert.ok(read3!=null&&Math.abs(read3-landed)<=dt*1.01,'the touchdown read 3 s ahead ('+read3+') is the battle\'s step ('+landed+')');
 /* once unloading has begun every let-off is the one read ahead, to the step */
 for(const m of plan){const l=lets.find(q=>q.id===m.id);if(l.t<planAt)continue;assert.ok(Math.abs(l.t-m.t)<1e-6,'man '+m.id+' let off at '+l.t.toFixed(4)+', read '+m.t.toFixed(4));}
 const door=CC.stats.doorLine-st0.doorLine,cut=CC.stats.cuts-st0.cuts;
 /* (The remodel 7.237) the Mi-8's men out by the nearest of its three ways (a sliding door each side, the clamshell): the
    door lines as many as the order out sends by its doors, the clamshell's the rest; it had been four by the door and six by
    the clamshell, written here as numbers */
 const byDoor=plan.filter(m=>ha.type.doors[m.door].key!=='clamshell').length;
 assert.ok(byDoor>0&&byDoor<10,'some out by the doors and some by the clamshell: '+byDoor+' by the doors');
 assert.equal(door,byDoor,'the door lines: every man the order out sends by a door out from his place at its sill');
 assert.equal(cut,10-byDoor,'the clamshell\'s: counted cuts');
 assert.ok(over<=1+1e-6,'the drawn attitude turns no faster than the aircraft does (a transport at most 25 and 20 degrees a second, a flown gunship at its own rates): '+(maxRoll*180/Math.PI).toFixed(1)+', '+(maxPitch*180/Math.PI).toFixed(1));
 /* and the page's two files call nothing that draws on the battle's dice or builds its caches */
 for(const f of ['cabin.js','river-cabin.js']){const src=fs.readFileSync(path.join(GAME,f),'utf8');
  for(const bad of [/sim\.random\s*\(/,/Math\.random\s*\(/,/\.skill\s*\(/,/ensurePerson\s*\(/,/rotorTopNear\s*\(/,/standable\s*\(/,/\bblocked\s*\(/,/pathTo\s*\(/])assert.ok(!bad.test(src),f+' makes no call '+bad);}
});

test('the seat and the eye: in the cabin, 0.80 m over the pan; out of the door across it; banked to starboard in a right turn, nobody swayed by the page',()=>{
 /* every seat's eye, a man of 1.75 m looking in */
 for(let i=0;i<20;i++){
  const st=CC.seatOf(i),e=CC.seatEye(C,st,1.75,0,0).at;
  assert.ok(e[0]>C.aft+.15&&e[0]<C.fore-.15&&Math.abs(e[1])<C.wall-.15&&e[2]<C.ceil-.15,'seat '+i+'\'s eye clear of the walls and the ceiling: '+e.map(v=>v.toFixed(2)));
  assert.ok(Math.abs(e[2]-(C.floor+C.seat.pan)-.8)<=.02,'seat '+i+'\'s eye 0.80 m over the pan: '+(e[2]-C.floor-C.seat.pan).toFixed(3));
 }
 /* seat 0's eye: through the door's middle, out by the door; at the port wall behind him, out by nothing */
 /* (The remodel 7.237) the door's middle from the cabin's own door (it was written as 7.4's, 3.775 m ahead of the mast) */
 const D0=C.holes.find(q=>q.key==='door'),e0=CC.seatEye(C,CC.seatOf(0),1.75,0,0).at,mid=[(D0.x[0]+D0.x[1])/2,C.wall,(D0.z[0]+D0.z[1])/2];
 const out=RS.cabinView(C,e0,[mid[0]-e0[0],mid[1]-e0[1],mid[2]-e0[2]]);
 assert.ok(out&&out.hole==='door','across the cabin through the door: '+JSON.stringify(out));
 assert.equal(RS.cabinView(C,e0,[0,-1,0]),null,'the port wall behind him');
 /* a steady right turn, coordinated (40 m/s at 0.1 rad/s: 22 degrees of bank), with a section aboard */
 const h={id:'rotor-t',kind:'mi8',type:RS.TYPES.mi8,state:'ENROUTE',x:500,y:500,h:18,angle:0,speed:40,pitch:0,roll:0,men:[],seats:new Array(20).fill(null),
  guns:[{key:'gshg',ammo:100,until:0,next:0,target:null,fired:0}],parts:Object.fromEntries(RS.TYPES.mi8.parts.map(p=>[p.name,{hp:p.hp,lost:false,hits:0}])),crew:[{},{},{}],route:[]};
 const men=[];for(let i=0;i<10;i++){const u={id:i,hp:100,team:0,squad:'T'};men.push(u);h.seats[i]=i;h.men.push(i);}
 const fake={rotors:[h],time:0,stepSeconds:1/60,rotorBase:q=>q.h,unitById:id=>men[id]||null,heightAt:()=>0};
 CC.focus(h);
 let sway=0;
 for(let k=0;k<60*12;k++){
  fake.time+=1/60;h.angle+=.1/60;h.x+=CinderDMath.cos(h.angle)*40/60;h.y+=CinderDMath.sin(h.angle)*40/60;
  CC.sample(fake);
  /* (Riders 7.113: the cabin keeps no trunk of its own; the battle rides its men, test-riders-7113, and a stand-in with no battle rides nobody) */
  if(fake.time>6)for(const u of men){const m=CC.manAt(h,u);sway=Math.max(sway,Math.hypot(m.sway.ds,m.sway.du,m.sway.dz)+(m.sway.ride?1:0));}
 }
 const P=CC.pose(h),stbd=CC.toWorld(P,[0,1,2])[2],port=CC.toWorld(P,[0,-1,2])[2];
 assert.ok(P.roll>.3&&stbd<port,'banked to starboard: roll '+P.roll.toFixed(3)+', the starboard side '+(port-stbd).toFixed(2)+' m lower');
 assert.ok(sway===0,'the cabin sways nobody of its own: '+(sway*100).toFixed(2)+' cm');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
