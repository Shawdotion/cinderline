/* Tankers aloft (the edition's number at ship time): six shapes and directions, as the brief asks. The craft as Wings
   parts; the Breguet range against wind and load, and the runway against heat and height; the planner who refuels only
   when it pays; the hose's hang; the closure window, and a pilot who fills with every kilogram counted; a world that is
   the same world whoever asks.
   node tests/test-tanker-744.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
for(const f of ['rail','freight','sea','coast-radio','airlift'])require(path.join(GAME,f+'.js'));
const tests=[];const test=(n,f)=>tests.push([n,f]);
const say=(...a)=>console.log('     '+a.join(' '));
const W=CinderWings,L=CinderWingsLift,AL=CinderAirlift,AT=CinderAtlasTime,F=CinderFreight,HS=CinderHose,DEG=Math.PI/180;
const f0=(v,n)=>Number(v).toFixed(n==null?0:n),kt=v=>Math.round(v/0.514444);

/* ---- the craft (wings-lift.ts, wings.ts form 3, rotors.ts hh60, flight.ts ROTOR.hh60) -------------------------------- */
test('the craft: the Stork and its tanker are Wings parts; the take-off by mass, heat, height and flap agrees with the body flown on its wheels; the pods give from one store and every kilogram is counted',()=>{
 const S=L.figures('stork'),K=L.figures('stork-k2');
 assert.ok(S.empty>32000&&S.empty<38000&&S.fuelCap===20000&&S.mtow===70000&&S.engines.length===4,'a C-130-class transport\'s masses');
 assert.ok(K.hdu.length===2&&K.fuelCap>S.fuelCap&&K.payloadMax<S.payloadMax&&K.hdu[0].rvK>1&&K.hdu[0].rvFlap>0,'the tanker: two pods, more fuel, less cargo, its refuelling configuration its pod\'s');
 const H=CinderRotors.TYPES.hh60,R=L.rotorFigures('hh60');
 assert.ok(H.probe.tip[0]>H.rotorR&&R.probe&&R.sfc>0&&R.probeV>0&&CinderFlight.ROTOR.hh60.f>CinderFlight.ROTOR.h60.f,'the probed H-60: its probe clear of the disc, its drag more than the clean one\'s');
 const run=(m,h,dT,flap,wind)=>L.takeoff('stork',{mass:m,h,dT,flap,wind});
 const a=run(55000,0,0,.5),b=run(70000,0,0,.5),c=run(70000,1500,30,.5),d=run(70000,0,0,0),e=run(70000,0,0,.5,10);
 say('70 t, half flap:',f0(b.run),'m at sea level,',f0(c.run),'m at 1,500 m and ISA+30; 55 t',f0(a.run),'m; no flap',f0(d.run),'m; into 10 m/s',f0(e.run),'m');
 assert.ok(b.run>900&&b.run<1300&&a.run<b.run&&b.run<c.run&&b.run<d.run&&e.run<b.run);
 /* the whole body on its wheels: full throttle, brakes off, rotated at Vr at 3 degrees a second */
 const s=L.split('stork',70000),bd=L.body('stork',{n:0,e:0,d:-3.2,psi:0,fuel:s.fuel,payload:s.payload}),fl=18*DEG;
 bd.ctl[W.CH.gear]=bd.cmd[W.CH.gear]=1;bd.ctl[W.CH.flap]=bd.cmd[W.CH.flap]=fl;
 const world={datum:0,dT:0,ground:0,controls:{throttle:.05,wheelbrake:1,elevator:0,flap:fl,gear:1}};
 for(let i=0;i<90;i++)W.step(bd,world,1/30);
 const n0=bd.n;let thT=0,lof=null;Object.assign(world.controls,{throttle:1,wheelbrake:0});
 for(let i=0;i<3000&&!lof;i++){const th=W.eulerOf(bd).theta,V=Math.hypot(bd.vn,bd.ve);let de=-2*DEG;
  if(V>=b.Vr){thT=Math.min(b.theta,thT+3*DEG/30);de=Math.max(-15*DEG,Math.min(25*DEG,6*(thT-th)-2*(bd.q-(thT<b.theta?3*DEG:0))));}
  world.controls.elevator=de;W.step(bd,world,1/30);if(bd.gN<=0&&V>.8*b.Vr)lof=bd.n-n0;}
 say('flown on its wheels:',f0(lof),'m against the sum\'s',f0(b.run));
 assert.ok(lof&&Math.abs(lof/b.run-1)<.08);
 /* the pod: its rate, not the receiver's, from the one store, never below the floor */
 const bk=L.body('stork-k2',{n:0,e:0,d:-2000,psi:0,fuel:30000,payload:0}),tr=L.level('stork-k2',{mass:bk.m,h:2000,V:75});
 W.quat(0,tr.alpha,0,bk);bk.vn=75;bk.ctl[W.CH.elevator]=bk.cmd[W.CH.elevator]=tr.de;bk.ctl[W.CH.throttle]=bk.cmd[W.CH.throttle]=tr.throttle;
 L.hdu(bk,'podL',{trail:1,floor:20000});
 const g0=L.fuelOf(bk),w2={datum:0,controls:{}};
 for(let i=0;i<30*40;i++){if(i===30*20)L.hdu(bk,'podL',{ask:40});W.step(bk,w2,1/30);}
 let burnt=0;for(const P of bk.af.parts)for(const e of P.fx)if(e.def.name==='turboprop')burnt+=bk.s[e.off+1];
 const p=L.hdu(bk,'podL');
 assert.ok(Math.abs(p.flow-15)<1e-9&&Math.abs(g0-L.fuelOf(bk)-burnt-p.given)<1e-6,'the pod\'s 15 kg/s, every kilogram counted');
 L.hdu(bk,'podL',{floor:L.fuelOf(bk)-10});const gv=p.given;for(let i=0;i<30*5;i++)W.step(bk,w2,1/30);
 assert.ok(L.hdu(bk,'podL').given-gv<=10+1e-9,'nothing below the floor');
});

/* ---- air cargo in THE WORLD (airlift.ts) ----------------------------------------------------------------------------- */
test('air cargo: the Breguet range falls with a headwind and a heavier load, a leg against the wind costs more, and a hot high runway lets less off',()=>{
 const Fs=AL.figures('stork'),R=(pay,w)=>AL.range('stork',{payload:pay,fuel:Math.min(Fs.fuelCap,Fs.mtow-Fs.empty-pay),h:6000,wind:w});
 const r0=R(10000,0),rh=R(10000,-30),rt=R(10000,30),rl=R(0,0),rf=R(19000,0);
 say('range at 6 km with 10 t:',f0(r0/1000),'km still,',f0(rh/1000),'against 30 m/s,',f0(rt/1000),'with it; empty',f0(rl/1000),', 19 t',f0(rf/1000),'km');
 assert.ok(rh<r0&&r0<rt&&rf<r0&&r0<rl);
 const B=L.breguet('stork',{m0:70000,m1:55000,h:6000});
 assert.ok(Math.abs(B.k/B.model-1)<.02,'Breguet\'s k is the model\'s own V m / ff');
 const FS=AL.fields(),t=AT.t(2028,3,20,9,0,2),m0=55000;
 const east=AL.legSums('stork',FS.by.frisian,FS.by.ustvir,{h:6000,m0,t0:t,tWx:t}),west=AL.legSums('stork',FS.by.ustvir,FS.by.frisian,{h:6000,m0,t0:t,tWx:t});
 say('Terpelan-Ust-Vir',f0(east.len/1000),'km: east',f0(east.burn),'kg in',f0(east.time/60),'min, wind',f0(east.wind,1),'m/s along; west',f0(west.burn),'kg in',f0(west.time/60),'min');
 assert.ok((east.wind>0)===(west.wind<0)&&Math.sign(west.time-east.time)===Math.sign(east.wind)&&Math.sign(west.burn-east.burn)===Math.sign(east.wind));
 const bed={key:'bed',name:'a test-bed strip',elev:1800,rwy:1100};
 const cool=AL.runwayLimit('stork',bed,{dT:-10},Fs.mtow),hot=AL.runwayLimit('stork',bed,{dT:25},Fs.mtow);
 say('a 1,100 m strip 1,800 m up lets off',f0(cool.m/1000,1),'t on a cold day,',f0(hot.m/1000,1),'t on a hot one');
 assert.ok(hot.m<cool.m&&hot.limited);
});
test('air cargo: the planner refuels only when it pays, and only where the two can fly together',()=>{
 const Wd=F.world(734),day=AT.t(2028,7,15,8,0,2);
 const s=AL.ferryChoice(Wd,'hh60','ustvir','airbase',day,2);
 const a=AL.ferryChoice(Wd,'hh60','english','airbase',day,2),tk=a.opts[2].tk;
 const b=AL.ferryChoice(Wd,'hh60','english','airbase',day,2,{closeStops:true});
 say('short:',s.reason,'| long:',a.reason,'| no stops:',b.reason);
 assert.equal(s.pick,'own');assert.equal(s.opts[2].why,'not needed');
 assert.equal(a.opts[0].ok,false);assert.equal(a.pick,'stops');assert.ok(tk&&tk.ok&&a.reason.includes('less than its own'));
 assert.equal(b.pick,'tanker');
 /* the contact where they can still reach an open field; the tanker's sums fit its tanks; its refuelling speed within
    what the receivers take fuel at, both indicated; after the contact the leg is summed at their mass then */
 const rv=tk.rvs[0],H=AL.heloFigures('hh60'),T=tk.tanker;
 say('contact',F.when(rv.t),f0(rv.lat,2)+'N',f0(rv.lon,2)+'E,',f0(rv.c.agl),'m up, EDR',f0(rv.c.edr,2)+', each with',f0(rv.fuel),'kg of',H.fuelCap,'; tanker',f0(T.fuel),'kg, at',kt(T.vminE),'kt indicated against the receivers\'',kt(T.vrecE));
 assert.ok(rv.fuel>0&&rv.fuel<H.fuelCap&&rv.c.ok&&rv.c.edr<0.15&&rv.c.agl>=600&&rv.c.agl<=3000);
 assert.ok(T.fuel<=AL.figures('stork-k2').fuelCap&&T.vminE<=T.vrecE&&T.vrecE<=H.vprobe&&T.alt&&Math.abs(tk.offload-2*(H.fuelCap-rv.fuel))<1);
 const sg=tk.leg.segs[rv.i];assert.ok(Math.abs(sg.m-(H.empty+H.fuelCap))<1e-6,'full after the contact');
});

/* ---- the plug (hose.ts): the hose, the basket, the contact, the receiver's pilot -------------------------------------- */
const DUSK={lat:54.5,lon:18.5,t0:AT.t(2028,9,13,18,30,2),z:2000,fuel:11000};
const STILL={still:true,gusts:false,wake:false,bow:false};
test('the plug: the hose hangs as a towed cable, its tension rising toward the pod, the basket below and behind by its drag and weight',()=>{
 const S=HS.make(Object.assign({receiver:false},DUSK,STILL));HS.run(S,20);
 const H=S.hoses[0],g=HS.hang(S,H),T=g.tension;
 say('the tanker at its refuelling speed,',f0(S.tanker.V,1),'m/s true ('+kt(S.tanker.eas)+' kt indicated) with',f0(S.tanker.flapShare*100),'% flap: the basket',f0(g.trail,1),'m behind and',f0(g.depth,1),'m below the pod; tension',f0(g.endT),'N at the basket to',f0(g.rootT),'N at the pod (the towed cable:',f0(g.staticEnd),'to',f0(g.staticRoot)+'); within',f0(g.dmax,2),'m of it');
 for(let j=1;j<T.length;j++)assert.ok(T[j-1]>T[j],'the tension rises toward the pod');
 assert.ok(g.trail>20&&g.depth>3&&g.depth<g.trail,'the basket trails behind and below');
 assert.ok(Math.abs(g.lastAngle-Math.atan2(g.wd,g.Dd))<4*DEG,'the end lies at atan(W/D)');
 assert.ok(g.dmax<0.3&&Math.abs(g.rootT/g.staticRoot-1)<0.03,'the chain agrees with the towed cable');
 assert.ok(g.catPts[H.N][2]>g.depth,'the hose\'s drag sweeps it back from the catenary');
});
test('the plug: a probe inside the closure window seats and one too fast does not; a pilot fills, drops back and lets go, every kilogram counted, the same bits each run',()=>{
 const run=v=>{const S=HS.make(Object.assign({skill:1,seed:3,rfuel:600,fill:2100,probeLine:v},DUSK,STILL));HS.run(S,8);return S;};
 const a=run(1.0),b=run(4.0),Ha=a.receiver.hose,Hb=b.receiver.hose;
 say('at 1.0 m/s:',a.log.map(l=>l.what).join(', '),'; the hose pushed in',f0(Ha.f.L-Ha.L,2),'m. At 4.0 m/s:',b.log.map(l=>l.what).join(', '));
 assert.equal(Ha.seat,1,'seated within the window');
 assert.ok(Ha.f.L-Ha.L>=Ha.f.push&&a.receiver.h.fuel>620,'the drum took the hose into its range, and fuel flows');
 assert.equal(Hb.seat,0,'too fast it does not stay seated');
 /* a pilot in the dusk's air: in, filled, out; what the pod gave is what he took, his engines' burn aside */
 const go=()=>{let top=0;const S=HS.make(Object.assign({skill:1,seed:2,rfuel:600,fill:800},DUSK));HS.run(S,150,S=>{top=Math.max(top,S.receiver.h.fuel);return S.receiver.pil.phase==='done'&&S.t>S.receiver.pil.since+3;});S.top=top;return S;};
 const S=go(),R=S.receiver,H=R.hose,K=CinderWingsLift.hdu(S.tanker.b,H.id);
 say('an elite pilot:',S.attempts.map(q=>q.out).join(', '),'; filled to',f0(S.top),'kg (the pod gave',f0(K.given,1),'kg, his engines burnt',f0(R.burnt,1),'); disconnected at',f0(S.t,1),'s');
 assert.ok(S.attempts.some(q=>q.out==='seated')&&S.top>=799,'he gets in and fills');
 assert.ok(Math.abs(K.given-(R.h.fuel-600+R.burnt))<1e-6,'every kilogram the pod gave is in his tanks or burnt by his engines');
 assert.ok(S.log.some(l=>l.what==='disconnected')&&H.seat===0&&H.L>H.f.L-0.05,'he drops back, the latches open, the hose pays out');
 const S2=go();
 assert.equal(JSON.stringify([S2.t,Array.from(S2.receiver.hose.x),S2.receiver.h.fuel]),JSON.stringify([S.t,Array.from(H.x),R.h.fuel]),'deterministic');
});

/* ---- the world -------------------------------------------------------------------------------------------------------- */
test('the world: the same world whoever asks and however it is worked, its trains and ships untouched by the air, a pallet\'s papers to its depot',()=>{
 const digest=(Wd,t)=>{Wd.air.runTo(Wd.air.dayOf(t));return JSON.stringify(Wd.air.flights.map(f=>[f.id,f.state,f.waited,f.sorties.map(s=>Array.from(s.track).map(v=>Math.round(v*1e3))),f.pallets.map(p=>[p.k,p.p.id,p.p.gross,p.p.lines.length])]));};
 const tE=AT.WAR.now+86400;
 const W1=F.world(734);W1.ensure(tE);const d1=digest(W1,tE);
 const W2=F.world(734);const d2=digest(W2,tE);W2.ensure(tE);
 const trains=Wd=>JSON.stringify(Wd.trains.map(tr=>[tr.id,tr.tDep,tr.run.tEnd,tr.run.events.length])),ships=Wd=>JSON.stringify(Wd.sea.voyages.map(v=>[v.id,v.tSail,v.tRoads,v.tAlong]));
 /* (worked a slice at a time from empty charts as the map works it, the flight put back for each reading not in hand) */
 AL.forgetCharts();L.forget();const W3=F.world(734);let slices=0;while(!W3.air.work(tE,2))slices++;const d3=digest(W3,tE);
 say(W1.air.flights.length,'flights,',W1.trains.length,'trains,',W1.sea.voyages.length,'voyages; the same worked in',slices,'slices');
 assert.ok(W1.air.flights.length>10);assert.equal(d1,d2);assert.equal(d1,d3);assert.equal(trains(W1),trains(W2));assert.equal(ships(W1),ships(W2));
 const fl=W1.air.flights.find(f=>f.kind==='cargo'&&f.tLanded<tE-7200&&f.pallets.some(q=>!q.p.men)),p=fl.pallets.find(q=>!q.p.men).p,P=W1.air.papers(p,tE);
 assert.ok(P.lines.some(l=>/built up/.test(l.what))&&P.lines.some(l=>/loaded at (position|the ramp)/.test(l.what))&&P.lines.some(l=>/delivered to/.test(l.what)));
});

/* ---- the runner (keep last) ------------------------------------------------------------------------------------------ */
let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
