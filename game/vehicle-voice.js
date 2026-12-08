/* GENERATED from src/vehicle-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Engines 7.0.18 (stage 1) — each vehicle's engine driven by its drivetrain, each aircraft heard by its own voice, the
   police siren wailing for as long as it is on.

   What a vehicle sounded like was two buffers stretched to fit: a twelve-cylinder at 1500 rpm for the tank and an eight
   at 1900 for everything else (gunaudio.js loopBuffer), and one number for how hard it worked: whether it had a route
   (soundscape.js vehicles). So a tank standing with a route it could not take roared, and one pivoting on the spot to
   face the enemy idled; a patrol car at 47 km/h, a landing craft running in and an amphibian swimming all idled (they
   keep their routes elsewhere); a carrier's two-stroke six was the eight played at its rate; every engine loop jumped in
   phase each time it came round (renderEngine's loop is 91.5 firing periods long: the render adds 0.06 s, the join takes
   0.05 off). The landing's and the outbreak's helicopters made no sound at all, and the siren was a two-second take
   every two seconds.

   Now each vehicle has a drivetrain, from what it is (an engine of so many cylinders, two- or four-stroke, its idle and
   governed speed and power; its gears, behind a torque converter or a clutch; tracks or tyres; its mass), and it is
   driven by what the battle had the vehicle do, read from where it was and is, never asked of the battle:

     THE LOAD       The power it took: rolling on its ground (C_rr by tracks or tyres on road, grass, sand, mud), up the
                    slope under it, gathering speed, and turning a tracked hull, which slides its tracks sideways (the
                    skid-steer moment μ_t·m·g·L/4 times the rate of turn); pushing against a wall; rocking out of a bog.
                    P = (mg(C_rr cos φ + sin φ) + ma)v + P_steer.
     THE GEARS      An automatic changes up early at light throttle and late at full; its torque converter lets the
                    engine run ahead of the road as it pulls away; a lorry's or a 1944 tank's clutch is out for a moment
                    at each change, and the revs fall away in the gap. A tank pivoting on the spot is in neutral with the
                    engine run up to the power the steering takes.
     THE THROTTLE   The power asked over the power there is at those revs; a player's pedal where he is driving.
     THE STATE      A knocked-out engine runs down and stops, and a destroyed powerpack is silent; a derelict that stalled
                    is switched off, and when a crew climbs back in it cranks and catches; cylinders drop out as the
                    engine is damaged (which ones fixed by the vehicle's id), so a hit engine lopes.

   The sound of it is the engine at its revs: loops rendered at points from idle to governed speed, each an exact whole
   number of engine cycles (so it joins itself with nothing to jump), crossfaded between the two nearest points so no
   loop is ever played more than a fifth off the speed it was made at. Every voice is placed where the engine is (the
   deck, not the middle of the hull: from inside a vehicle his own engine is behind him, not in his head), heard by the
   state it was in when what is heard left it (the retarded time: a tank three hundred metres off is seen to move before
   it is heard to, and is heard to run down a second after it is hit; a time that only goes forward, so a jump of the
   camera never plays its revs backwards), and bent by the Tap's Doppler, a playback rate from the source's motion and
   a man's own (the camera's never). Aircraft are one voice each, whatever made them: the field helicopters, the
   landing's and the outbreak's, the paratroop transports (1944's piston radials, today's turboprops). Generators run at
   their governed speed, loaded by what they light. The siren is the car's own, on while it is on.

   Page only: loaded after portraits.js, so no headless run sees it, and it reads the battle without asking it anything
   but where the ground is (heightAt). The renders are made in the Tap's worker (this file is loaded into it); the voices
   are admitted to the Tap's ledger as engines. Its tracks and turret whine are the soundscape's own sounds, moved into
   this file's chain for the vehicles it owns (the soundscape skips an owned vehicle whole) and now driven by the tracks'
   real speed, so a tank pivoting clatters and one standing with a route does not. Running gear proper is a later
   edition's, fed through chain(id). */
(function(root){
'use strict';
const inWorker=typeof importScripts==='function'&&typeof document==='undefined';
const A=()=>root.CinderGunAudio;
/* (One ear) a voice at A of the bus's full scale, as the player's ear's range plays it (gunaudio.js Player.ranged) */
const ranged=(pl     ,a     )=>pl&&pl.ranged?pl.ranged(a):a;
const TAU=Math.PI*2,G9=9.81,C=343,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),kmh=(a     )=>a.map((x     )=>x/3.6);

/* ---- the drivetrains ----------------------------------------------------------------------------------------------- */
/* Each class: its engine (kind, stroke, cylinders, idle and governed rpm, kW at governed, turbocharged, the exhaust's
   resonance in Hz); its gearbox ('auto' with a torque converter stalling at `stall` of governed, 'manual' with a clutch
   gap of `clutch` s at each change, 'marine' a propeller or jet, 'fixed' a constant-speed set); its gears as the road
   speed at governed revs (km/h here, m/s below); what it runs on; its level at a metre idling and working (dB: the
   soundscape's own where it had one; a vehicle's or a boat's is the battle's, sound-level.ts, read in below the table);
   where the engine sits along the hull (a share of the length, forward positive)
   and how high its exhaust is. The named analogues are the published bands of real engines of the type, not
   measurements; everything marked EST is a modelling choice in the band. A class the battle has and this table does not
   is given a drivetrain from its mass and its running gear. */
const ENG     ={
 v12diesel:{kind:'diesel',stroke:4,cyl:12,idle:650,gov:2600,kW:1100,turbo:1,pipe:150},   // MB 873 class: 65 Hz idling, 260 Hz governed
 v6two:{kind:'diesel',stroke:2,cyl:6,idle:600,gov:2800,kW:160,turbo:0,pipe:240},         // 6V53 class two-stroke: rpm·6/60, 280 Hz
 i6diesel:{kind:'diesel',stroke:4,cyl:6,idle:700,gov:2600,kW:142,turbo:1,pipe:210},      // a light tracked vehicle's six (EST)
 v8diesel:{kind:'diesel',stroke:4,cyl:8,idle:700,gov:3400,kW:142,turbo:0,pipe:230},      // 6.5 litre V8, a utility vehicle's
 i6truck:{kind:'diesel',stroke:4,cyl:6,idle:700,gov:2500,kW:136,turbo:1,pipe:200},       // a weapons carrier's six (EST)
 v8petrol:{kind:'petrol',stroke:4,cyl:8,idle:650,gov:5800,kW:280,turbo:0,pipe:320},      // a police interceptor's V8 (EST)
 i6lorry:{kind:'diesel',stroke:4,cyl:6,idle:600,gov:2600,kW:120,turbo:1,pipe:170},       // a 3-tonne lorry's six (EST)
 v8lorry:{kind:'diesel',stroke:4,cyl:8,idle:550,gov:2100,kW:300,turbo:1,pipe:140},       // a tank transporter's tractor (EST)
 r975:{kind:'radial',stroke:4,cyl:9,idle:800,gov:2400,kW:300,turbo:0,pipe:190},          // R975 class: 9 cylinders, 180 Hz governed
 w670:{kind:'radial',stroke:4,cyl:7,idle:700,gov:2400,kW:186,turbo:0,pipe:200},          // W-670 class: 7 cylinders, 140 Hz
 v8aav:{kind:'diesel',stroke:4,cyl:8,idle:650,gov:2800,kW:390,turbo:1,pipe:180},         // an assault amphibian's V8 (EST)
 i6acv:{kind:'diesel',stroke:4,cyl:6,idle:650,gov:2300,kW:520,turbo:1,pipe:170},         // an 8×8 amphibian's six (EST)
 gm671:{kind:'diesel',stroke:2,cyl:6,idle:600,gov:2100,kW:168,turbo:0,pipe:220},         // 6-71 class marine two-stroke (LCVP)
 v8marine:{kind:'petrol',stroke:4,cyl:8,idle:600,gov:3300,kW:96,turbo:0,pipe:260},       // two petrol V8s (LCA, EST)
 v12marine:{kind:'diesel',stroke:4,cyl:12,idle:500,gov:1500,kW:690,turbo:0,pipe:110},    // a tank landing craft's diesels (EST)
 outboard:{kind:'petrol',stroke:2,cyl:6,idle:700,gov:5500,kW:220,turbo:0,pipe:420},      // two-stroke V6 outboards (EST)
 i6marine:{kind:'diesel',stroke:4,cyl:6,idle:650,gov:2800,kW:300,turbo:1,pipe:230},      // an uncrewed boat's inboard (EST)
 r1830:{kind:'radial',stroke:4,cyl:14,idle:800,gov:2700,kW:900,turbo:0,pipe:160,prop:{g:9/16,blades:3,D:3.53}},   // twin-row 14, props at 9/16
 r1820:{kind:'radial',stroke:4,cyl:9,idle:800,gov:2500,kW:1000,turbo:0,pipe:170},        // a 1950s piston helicopter's radial (EST)
 genset4:{kind:'diesel',stroke:4,cyl:4,idle:1500,gov:1500,kW:30,turbo:0,pipe:180},       // a standby set governed at 1500 (50 Hz, 4-pole)
 genset2:{kind:'diesel',stroke:4,cyl:2,idle:3000,gov:3000,kW:10,turbo:0,pipe:260},       // a field set at 3000 (50 Hz, 2-pole, EST)
 /* (the bikes) the battle's own engines (bikes.ts): a 1,000 cc four firing twice a turn, 40 Hz idling and 467 Hz at its
    14,000; a single firing once in two turns, 11 Hz idling (each beat heard) and 63 Hz at its 7,500 (pipes EST) */
 i4sport:{kind:'petrol',stroke:4,cyl:4,idle:1200,gov:14000,kW:150,turbo:0,pipe:380},
 single:{kind:'petrol',stroke:4,cyl:1,idle:1300,gov:7500,kW:33,turbo:0,pipe:240},
 /* (Ears 7.161) the aeroplanes of Wings (planes.ts), flown by the battle: the 172RG's Lycoming O-360, a flat four on its
    two-bladed propeller (180 hp at 2,700; 90 Hz firing and blade pass together at full power; its short pipes EST) and
    the Spitfire's Merlin 66, a V12 through a 0.477 reduction to four blades (its ejector stacks EST); their revs, power
    and the propeller's tones are the battle's own (sound-air.ts gutin), not this table's */
 o360:{kind:'petrol',stroke:4,cyl:4,idle:600,gov:2700,kW:134,turbo:0,pipe:250,prop:{g:1,blades:2,D:1.93}},
 merlin66:{kind:'petrol',stroke:4,cyl:12,idle:600,gov:3000,kW:1170,turbo:1,pipe:300,prop:{g:.477,blades:4,D:3.28}}
};
const DT     ={
 tank:{eng:'v12diesel',box:'auto',stall:.7,gears:kmh([17,30,45,68]),rev:kmh([17,30]),run:'tracks',deck:-.34,z:1.7},
 carrier:{eng:'v6two',box:'auto',stall:.72,gears:kmh([22,40,64]),rev:kmh([16]),run:'tracks',deck:.3,z:1.6},
 recce:{eng:'i6diesel',box:'auto',stall:.7,gears:kmh([14,25,40,57,80]),rev:kmh([14]),run:'tracks',deck:.32,z:1.6},
 utility:{eng:'v8diesel',box:'auto',stall:.6,gears:kmh([46,78,115,153]),rev:kmh([40]),run:'tyres',deck:.36,z:1.1},
 guntruck:{eng:'i6truck',box:'auto',stall:.62,gears:kmh([22,38,59,85,113]),rev:kmh([20]),run:'tyres',deck:.34,z:1.1},
 patrolcar:{eng:'v8petrol',box:'auto',stall:.42,gears:kmh([57,102,157,210,274,346]),rev:kmh([45]),run:'tyres',deck:.36,z:.6},
 lorry:{eng:'i6lorry',box:'manual',clutch:.7,gears:kmh([13,21,33,53,85]),rev:kmh([12]),run:'tyres',deck:.4,z:2.6},
 truck:{eng:'i6lorry',box:'manual',clutch:.7,gears:kmh([13,21,33,53,85]),rev:kmh([12]),run:'tyres',deck:.4,z:2.6,mass:7},
 lowloader:{eng:'v8lorry',box:'manual',clutch:.8,gears:kmh([9,14,22,34,53,81]),rev:kmh([8]),run:'tyres',deck:.42,z:3,mass:20},
 saker:{eng:'r975',box:'manual',clutch:1,gears:kmh([7,13,21,31,40]),rev:kmh([6]),run:'tracks',deck:-.34,z:1.8},
 terrapin:{eng:'w670',box:'manual',clutch:1,gears:kmh([6,10.5,16.5,24,32]),rev:kmh([5]),run:'tracks',swim:'tracks',deck:.2,z:2},
 snapper:{eng:'w670',box:'manual',clutch:1,gears:kmh([6,10.5,16.5,24,32]),rev:kmh([5]),run:'tracks',swim:'tracks',deck:-.3,z:2},
 caiman:{eng:'v8aav',box:'auto',stall:.68,gears:kmh([18,33,50,73]),rev:kmh([15]),run:'tracks',swim:'jets',deck:.3,z:2.2},
 otter:{eng:'i6acv',box:'auto',stall:.65,gears:kmh([12,19,29,41,58,76,105]),rev:kmh([12]),run:'tyres',swim:'props',deck:.3,z:2},
 /* (the bikes) battle:1, its engine the battle's: what is heard is the chassis's revs, gear and throttle (v.chd); the gears
    here (road speed at its top revs: bikes.ts's ratios on a 0.3 m tyre) only for a battle that has none. Levels at a
    metre: a road-legal four idling and flat out, a single's thump (EST) */
 sportbike:{eng:'i4sport',box:'manual',clutch:.25,gears:kmh([141,179,215,250,283,306]),rev:kmh([12]),run:'tyres',deck:.05,z:.35,battle:1},
 trailbike:{eng:'single',box:'manual',clutch:.3,gears:kmh([67,98,128,159,189]),rev:kmh([10]),run:'tyres',deck:.08,z:.75,battle:1},
 /* the landing's craft (seaborne.js), by kind; the first beach's craft are LCVPs */
 lcvp:{eng:'gm671',box:'marine',vmax:4.6,deck:-.38,z:1.6},
 lca:{eng:'v8marine',box:'marine',vmax:3.8,twin:.007,deck:-.38,z:1.4},
 lct:{eng:'v12marine',box:'marine',vmax:3.4,twin:.005,deck:-.42,z:3},
 rhib:{eng:'outboard',box:'marine',vmax:11,twin:.009,deck:-.45,z:.8},
 usv:{eng:'i6marine',box:'marine',vmax:14,deck:-.4,z:.9},
 lcac:{turbine:{whine:3600,roar:900,bpf:64,idle:.58},box:'marine',vmax:17,dB:[112,122],deck:-.3,z:3.5},
 /* aircraft: one voice each. (The air aloft 7.38) rtype: the rotor's own figures for its spectrum (sound-air.ts), the
    battle's own types where rotors.ts flies them (an H-60's four blades at 258 rpm and its tail's four at 1190; a Mi-8's
    five at 192 and three at 1124; a Ka-52's two coaxial threes at 255) */
 heli:{rotor:{bpf:17.2},dB:[124,128],air:1,rtype:{blades:4,rpm:258,tail:{blades:4,rpm:1190},rotorZ:[3.35]}},  // four blades at 258 rpm (EST)
 mi8:{rotor:{bpf:16},dB:[125,131],air:1,rtype:{blades:5,rpm:192,tail:{blades:3,rpm:1124},rotorZ:[4.45]}},
 ka52:{rotor:{bpf:25.5},dB:[121,127],air:1,rtype:{blades:3,rpm:255,tail:null,rotorZ:[3.5,4.68]}},  // (The Ka-52, rebuilt 7.257) its rotors where rotors.ts has them
 tilt:{rotor:{bpf:20.6},dB:[126,130],air:1,rtype:{blades:3,rpm:412,tail:null,rotorZ:[0]}},     // three blades at 412 rpm, the proprotors in helicopter mode (EST)
 helip:{rotor:{bpf:14.7},eng:'r1820',dB:[122,127],air:1,rtype:{blades:4,rpm:221,tail:{blades:4,rpm:1210},rotorZ:[0]}},  // a 1950s piston helicopter: four blades at 221 rpm and a radial (EST)
 para44:{eng:'r1830',box:'fixed',twin:.006,dB:[124,130],air:1,prop:'para44'},
 paranow:{turbine:{whine:4200,roar:1200,bpf:68,idle:.62,props:1},twin:.004,dB:[126,132],air:1,prop:'paranow'},  // four props at 1020 rpm, four blades
 /* (7.38) a strike jet on its pass (passes.ts, fire-support.js) or the airbase's: a low-bypass turbofan with reheat, its
    figures sound-air.ts's (SRC.jet): the fan's 32 blades at 10,400 rpm (a 5.5 kHz whine at military power, 3.4 at
    idle), its tips' relative Mach past one from about 62 % N1, buzzing in earnest above 80 % at the shaft's orders
    (173 Hz apart at full speed), the
    compressor's first stage at 9 kHz, the jet's roar (a hump at 0.15 Uj / D, 120 Hz at military power) under it; its
    level at 1 m all round, A-weighted, idling and at military power (the spectrum's own: 130 and 150 dB) */
 jet:{turbine:{whine:5547,roar:520,bpf:0,idle:.62,buzz:173.3,mtip:1.41,second:2,hpc:8967},dB:[130,150],air:1,jet:1},
 /* generators */
 genset:{eng:'genset4',box:'fixed',dB:[86,92],droop:.04,z:1},
 teamgen:{eng:'genset2',box:'fixed',dB:[82,88],droop:.04,z:.8},
 /* (Ears 7.161) Wings' aeroplanes, keyed by their marks: loops made from idle to full revs, played at the battle's own
    revs; the level and the spectrum each moment from the propeller's own thrust and torque (dB: only a fallback) */
 c172rg:{eng:'o360',box:'prop',dB:[80,118],air:1,gutin:1},
 'spitfire-lf9-fly':{eng:'merlin66',box:'prop',dB:[95,135],air:1,gutin:1}
};
for(const k in DT){const d=DT[k];d.key=k;if(d.eng)d.E=ENG[d.eng];}
/* (Engines heard 7.312) the levels at a metre of the vehicles and boats are the battle's, one table that the men's ears
   hear by too (sound-level.ts SND.engines); the worker, which renders and sets no level, has none */
{const EL=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.soundLevelModel&&root.CinderSim.Simulation.soundLevelModel.engines;
 if(EL)for(const k in EL)if(DT[k])DT[k].dB=EL[k].dB;}
/* Rolling resistance by what it runs on and the ground (EST, in the published bands): tracks lose more on a road than
   tyres do and less in mud; μ_t is the share of the weight a track resists sliding sideways with. */
const CRR     ={tracks:{hard:.04,floor:.04,gravel:.05,dry:.06,grass:.07,rubble:.08,snow:.09,sand:.12,mud:.15,water:.15},
 tyres:{hard:.013,floor:.013,gravel:.02,dry:.04,grass:.06,rubble:.05,snow:.05,sand:.15,mud:.2,water:.2}};
const MUT     ={hard:.55,floor:.55,gravel:.5,dry:.5,grass:.5,rubble:.5,snow:.3,sand:.45,mud:.4,water:.3};
/* The model's figures (EST): driveline efficiency, the converter's torque ratio at stall, how long a run-down takes from
   governed, a starter's cranking speed, the shift maps (shares of the idle-to-governed span), how fast revs can change
   unloaded, the cooling fans' share; and the page's: how fast the time heard may run against the battle's and how far
   behind it may fall, and how little a parameter's target may move and be left to the ramp already set. */
const M     ={eta:{tracks:.82,tyres:.88},tr0:2.1,runDown:[.9,1.5],crank:180,upMap:[.3,.62],downMap:[.1,.3],shift:.35,dwell:1.5,
 revUp:.6,revDown:1.1,fans:.04,catchFlare:1.35,update:.1,history:4,point:1.32,band:[.8,1.2],heard:[.5,1.5],lag:1,still:1e-3,stillRate:2e-4,
 /* (7.38) an aircraft's past kept longer (s: a jet 20 km off is heard a minute late), and how often its path through the
    air is worked out again (s of the page's clock: a few times a second) */
 airHistory:90,airEvery:.25};

/* ---- the renders: loops that are a whole number of engine cycles ------------------------------------------------- */
/* A biquad run round a loop: twice through and the second pass kept, so the filter's state at the join is what it would
   be had the loop always been playing, and the filtered loop joins itself. */
function bqLoop(b     ,c     ,passes      ){
 const D=A().dsp,n=b.length,t=new Float32Array(2*n);
 for(let p=0;p<(passes||1);p++){t.set(b,0);t.set(b,n);D.filt(t,c);b.set(t.subarray(n));}
 return b;
}
/* A frequency moved to the nearest one with a whole number of cycles in the loop. */
const whole=(f     ,L     ,sr     )=>Math.max(1,Math.round(f*L/sr))*sr/L;
/* The loop's length for a piston engine at `rpm`: K whole cycles (two revolutions of a four-stroke, one of a
   two-stroke), about a third of a second, and the speed it is then exactly made at. Even K, so the half-order runs
   whole too; a geared propeller (9/16) wants K a multiple of eight. `L` given (a loop of a set length): the cycles that
   fit it. */
function geometry(E     ,rpm     ,sr     ,L      ){
 const rev=E.stroke===2?1:2,fc0=rpm/60/rev;let K;
 if(L){K=Math.max(1,Math.round(fc0*L/sr));}
 else{const unit=E.prop?8:2;K=Math.max(unit,Math.round(fc0*.32/unit)*unit);L=Math.round(K*sr/fc0);}
 const fc=K*sr/L;return{L,K,fc,rpm:fc*60*rev,fire:fc*E.cyl,sr};
}
/* One cylinder's firing as it reaches the pipe: a sharp rise and a quick fall (a gamma pulse, peak at tau). */
function addPulse(out     ,L     ,at     ,a     ,tau     ,sr     ){
 const n=Math.ceil(9*tau*sr),i0=Math.ceil(at);
 for(let i=i0;i<i0+n;i++){const t=(i-at)/sr/tau;out[((i%L)+L)%L]+=a*t*Math.exp(1-t);}
}
/* A piston engine's loop at one speed: each firing a pulse (a cylinder's own strength, fixed for the engine, so the
   cycle's lope repeats as an engine's does; a dead cylinder none: the misfire), through the exhaust's low pass and its
   pipe's resonance; the block's rumble at the half order and the firing order; a diesel's knock at each firing, the
   valve gear's ticking, a turbocharger's whine and hiss; a geared propeller's blade passes on top. `fire` false: the
   engine turning with no fuel, the compression alone (a run-down, a crank). `load` 0 to 1 brightens it as an engine
   working hard is brighter. Normalised by its RMS, so neighbouring speeds crossfade at one loudness. */
function renderPiston(o     ){
 const G=A(),D=G.dsp,sr=o.sampleRate||48000,E=o.E,g=geometry(E,o.rpm,sr,o.L),L=g.L,out=new Float32Array(L);
 const rnd=D.mulberry32((o.seed|0)+E.cyl*131+(E.stroke*7));
 const amp=[];for(let c=0;c<E.cyl;c++)amp.push(.78+.44*rnd());
 const dead=o.mask||0,load=clamp(o.load==null?.5:o.load,0,1),fire=o.fire!==false;
 const period=sr/g.fire,tau=clamp(.07/g.fire,.00035,.0016);
 const pulses=new Float32Array(L),clatter=new Float32Array(L);
 /* the order they fire in: a radial every other cylinder round the ring; an engine of two banks from each bank in turn */
 const order=[];for(let c=0;c<E.cyl;c++)order.push(E.cyl%2?(c*2)%E.cyl:(c%2?E.cyl/2:0)+Math.floor(c/2));
 const nf=g.K*E.cyl;
 for(let k=0;k<nf;k++){
  const c=order[k%E.cyl],on=fire&&!(dead&(1<<c));
  addPulse(pulses,L,k*period,on?amp[c]:.2+.05*amp[c],tau*(on?1:1.8),sr);
  if(on&&E.kind==='diesel'){const n=Math.round(.0016*sr),at=Math.round(k*period);for(let i=0;i<n;i++)clatter[(at+i)%L]+=(rnd()*2-1)*Math.exp(-i/sr/.00045)*amp[c];}
 }
 const ex=pulses.slice();bqLoop(ex,D.bq('lp',420+260*load,.8,sr));D.mix(out,D.norm(ex),0,.85);
 const pipe=pulses.slice();bqLoop(pipe,D.bq('bp',E.pipe,1.6,sr));D.mix(out,D.norm(pipe),0,.42);
 /* the block: the half order (a four-stroke's cycle rate times half its cylinders) and the firing order */
 const fh=g.fire*.5,ff=g.fire;
 const rum=new Float32Array(L);for(let i=0;i<L;i++){const t=i/sr;rum[i]=Math.sin(TAU*fh*t)*.6+Math.sin(TAU*ff*t+1.1)*.3;}
 bqLoop(rum,D.bq('lp',260,.7,sr));D.mix(out,rum,0,fire?.42:.25);
 if(E.kind==='diesel'&&fire){bqLoop(clatter,D.bq('bp',2400,1.2,sr));D.mix(out,D.norm(clatter),0,.16*(1-.55*load));}
 /* the valve gear and the rest of the mechanism: a band of noise breathing with the firings */
 const mech=D.noise(L,rnd);bqLoop(mech,D.bq('bp',1500,.7,sr));D.norm(mech);
 const env=pulses.slice();bqLoop(env,D.bq('lp',60,.7,sr));D.norm(env);
 for(let i=0;i<L;i++)out[i]+=mech[i]*(.04+.05*Math.abs(env[i]))*(fire?1:.6);
 if(E.turbo){
  const x=(g.rpm-E.idle)/Math.max(1,E.gov-E.idle),ft=whole(2200+2600*clamp(x,0,1),L,sr);
  for(let i=0;i<L;i++)out[i]+=Math.sin(TAU*ft*i/sr)*(.02+.04*load)*(fire?1:.3);
  const hiss=D.noise(L,rnd);bqLoop(hiss,D.bq('bp',2600+1600*load,1.4,sr),2);D.mix(out,D.norm(hiss),0,(.05+.08*load)*(fire?1:.4));
 }
 if(E.prop){
  /* the propellers: each blade's pass a low thump, at the engine's revolutions times the gear times the blades */
  const bpf=g.rpm/60*E.prop.g*E.prop.blades,n=Math.round(g.rpm/60*E.prop.g*E.prop.blades*L/sr),step=L/n;
  const pr=new Float32Array(L);
  for(let k=0;k<n;k++){const at=k*step;for(let i=0;i<Math.round(.03*sr);i++){const t=i/sr;pr[(Math.round(at)+i)%L]+=Math.sin(TAU*(70+90*Math.exp(-t/.006))*t)*Math.exp(-t/.011)*.55;}}
  for(let i=0;i<L;i++){const t=i/sr;pr[i]+=Math.sin(TAU*bpf*t)*.12+Math.sin(TAU*bpf*2*t+.6)*.06;}
  /* (Low pass) ...as its physics has them, where the battle's propeller model is to hand (sound-air.ts propTones: the
     loading's tones by Gutin and the blades' thickness's, in the disc's plane), at this loop's revolutions and the torque
     its load puts on the propeller: the same share of the loop as the thumps had, its harmonics as the tips' speed makes
     them. Slow tips, a thrum of the first few; fast ones, the thickness's harmonics holding up to a rasp. */
  const SAr=root.CinderSoundAir,Ep=E.prop;
  if(SAr&&SAr.propTones&&Ep.D){
   const rpmP=g.rpm*Ep.g,W=rpmP*Math.PI/30,Q=E.kW*1000*Math.max(.05,load)*Math.min(1,g.rpm/E.gov)/Math.max(1,W);
   const M=Math.max(1,Math.min(40,Math.floor(10000/Math.max(1,bpf)))),amp=SAr.propTones({B:Ep.blades,R:Ep.D/2,rpm:rpmP,Q,M});
   let e0=0;for(let i=0;i<L;i++)e0+=pr[i]*pr[i];
   pr.fill(0);for(let m=1;m<=M;m++){const f=whole(bpf*m,L,sr),a=amp[m-1],ph=rnd()*TAU;if(!(a>0))continue;for(let i=0;i<L;i++)pr[i]+=a*Math.sin(TAU*f*i/sr+ph);}
   let e1=0;for(let i=0;i<L;i++)e1+=pr[i]*pr[i];const k=e1>0?Math.sqrt(e0/e1):0;for(let i=0;i<L;i++)pr[i]*=k;
  }
  for(let i=0;i<L;i++)out[i]+=pr[i];
 }
 /* the last high pass round the loop too: run once from rest it left a step of most of the loop's RMS at the join, a
    faint tick every time round (the saturation after it has no memory, so the loop still joins itself) */
 bqLoop(out,D.bq('hp',22,.7,sr));
 D.saturate(out,fire?1.6:1.2);
 return rms(out,.16);
}
/* (Low pass) the running level every engine's and rotor's loop is made to (renderPiston, renderTurbine, the rotors') */
const LOOP_RMS=.16;
function rms(b     ,to     ){let s=0;for(let i=0;i<b.length;i++)s+=b[i]*b[i];const r=Math.sqrt(s/Math.max(1,b.length));if(r>1e-9){const k=to/r;for(let i=0;i<b.length;i++)b[i]=clamp(b[i]*k,-.98,.98);}return b;}
/* A gas turbine: the roar of its exhaust, the compressor's whine and its harmonic, and a propeller's or a ducted fan's
   blade passes where it drives one; `spool` the share of full speed it is made at. One second, everything whole in it. */
function renderTurbine(o     ){
 const D=A().dsp,sr=o.sampleRate||48000,T=o.T,L=sr,out=new Float32Array(L),rnd=D.mulberry32((o.seed|0)+977),sp=o.spool;
 const roar=D.noise(L,rnd);bqLoop(roar,D.bq('lp',T.roar*(.6+.4*sp),.7,sr),2);D.mix(out,D.norm(roar),0,.7);
 const low=D.noise(L,rnd);bqLoop(low,D.bq('bp',260,.8,sr));D.mix(out,D.norm(low),0,.45);
 const fw=whole(T.whine*sp,L,sr),f2=whole(T.whine*sp*(T.second||1.5),L,sr);
 for(let i=0;i<L;i++){const t=i/sr;out[i]+=Math.sin(TAU*fw*t)*.07+Math.sin(TAU*f2*t+.9)*.03;}
 /* (7.38) a fan whose tips run supersonic against the air coming in (their relative Mach, sqrt((Mtip sp)^2 + 0.5^2), past
    one) sheds a shock from each blade, every one a little different, so the tone comes at every order of the shaft's
    turning, not only at the blades' passes: the buzz-saw, orders 2 to 16 falling as 1/m, louder the more supersonic
    (sound-air.ts's own rule); and the compressor's first stage above the fan */
 if(T.buzz){const Mr=Math.sqrt(T.mtip*sp*T.mtip*sp+.25),k=Math.min(1,Math.max(0,(Mr-1)/.3));
  if(k>0){const ph=[];for(let m=2;m<=16;m++)ph.push(rnd()*TAU);
   for(let m=2;m<=16;m++){const f=whole(T.buzz*sp*m,L,sr),a=.06*k/m,p0=ph[m-2];for(let i=0;i<L;i++)out[i]+=Math.sin(TAU*f*i/sr+p0)*a;}}}
 if(T.hpc){const fh=whole(T.hpc*(.7+.3*sp),L,sr);for(let i=0;i<L;i++)out[i]+=Math.sin(TAU*fh*i/sr+.4)*.02;}
 if(T.bpf){
  const n=Math.round(T.bpf*sp*L/sr),step=L/n;
  for(let k=0;k<n;k++){const at=Math.round(k*step);for(let i=0;i<Math.round(.025*sr);i++){const t=i/sr;out[(at+i)%L]+=Math.sin(TAU*(80+70*Math.exp(-t/.005))*t)*Math.exp(-t/.009)*(T.props?.5:.3);}}
 }
 bqLoop(out,D.bq('hp',22,.7,sr));D.saturate(out,1.3);
 return rms(out,.16);
}
/* A rotor: gunaudio.js's own (blade slaps, the disc's swish, the tail rotor, the turbine), a whole number of blade
   passes long; with a piston engine under it, the engine at a speed whose cycles fill the same length. */
function renderRotorLoop(o     ){
 const G=A(),sr=o.sampleRate||48000,R=G.renderRotor({sampleRate:sr,seed:(o.seed|0)+223,bpf:o.rotor.bpf});
 if(o.E){const p=renderPiston({E:o.E,rpm:o.rpm||o.E.gov*.92,sampleRate:sr,seed:o.seed,load:.7,L:R.length});G.dsp.mix(R,p,0,.45);}
 return rms(R,.16);
}
/* The siren: a horn driver's buzzy note swept up and down, a wail (four seconds, 650 Hz to 1500 and back) or a yelp
   (a third of a second); both start and end on the low note with a whole number of cycles, so each joins itself. */
function renderSiren(o     ){
 const D=A().dsp,sr=o.sampleRate||48000,P=o.yelp?.32:4,L=Math.round(P*sr),out=new Float32Array(L);
 let ph=0;const k=(1075*P)/(L/sr*1075);
 for(let i=0;i<L;i++){const t=i/sr,f=(650+850*(.5-.5*Math.cos(TAU*t/P)))*k;ph+=TAU*f/sr;out[i]=Math.tanh(2.6*Math.sin(ph))+.18*Math.sin(3*ph+.4);}
 bqLoop(out,D.bq('lp',4200,.7,sr));bqLoop(out,D.bq('hp',300,.7,sr));
 return rms(out,.18);
}
/* A starter motor turning an engine over: its gear's whine and the motor's brushes. Half a second, whole cycles. */
function renderStarter(o     ){
 const D=A().dsp,sr=o.sampleRate||48000,L=Math.round(.5*sr),out=new Float32Array(L),rnd=D.mulberry32((o.seed|0)+61);
 const f=whole(540,L,sr);for(let i=0;i<L;i++){const t=i/sr;out[i]=Math.sin(TAU*f*t)*.5+Math.sin(TAU*f*2*t+.3)*.25+Math.sin(TAU*f*3*t+1.2)*.1;}
 const br=D.noise(L,rnd);bqLoop(br,D.bq('bp',3200,1,sr));D.mix(out,D.norm(br),0,.3);
 return rms(out,.12);
}

/* ---- the points each class is rendered at ----------------------------------------------------------------------- */
/* From idle to governed at a ratio of at most 1.32, so that crossfading between neighbours (only between `band`'s own
   limits: each loop within 0.8 to 1.2 of the speed it was made at) leaves no gap. A fixed-speed engine (a generator, a
   transport's constant-speed props) has its one point; a turbine is pitched by its spool, three points from idle. */
function pointsOf(D     ){
 if(D.rotor)return[{kind:'rotor',x:1}];
 if(D.turbine){const lo=D.turbine.idle,n=Math.max(1,Math.ceil(Math.log(1/lo)/Math.log(M.point)));const out=[];for(let k=0;k<=n;k++)out.push({kind:'turbine',x:lo*Math.pow(1/lo,k/n)});return out;}
 const E=D.E;
 if(D.box==='fixed'){
  if(D.air)return[{kind:'piston',rpm:2050},{kind:'piston',rpm:2400}];   // a transport running in and climbing away (EST)
  return[{kind:'piston',rpm:E.gov}];
 }
 const n=Math.max(1,Math.ceil(Math.log(E.gov/E.idle)/Math.log(M.point))),out=[];
 for(let k=0;k<=n;k++)out.push({kind:'piston',rpm:E.idle*Math.pow(E.gov/E.idle,k/n)});
 return out;
}
/* The speed a point is exactly made at (the page knows it without the render). */
function madeAt(D     ,p     ,sr     ){return p.kind==='piston'?geometry(D.E,p.rpm,sr||48000).rpm:p.kind==='turbine'?p.x:1;}
/* A take's key: the class, the point (or 'off', 'starter', 'wail', 'yelp'), the dead cylinders. */
const keyOf=(cls     ,pt     ,mask     )=>cls+'|'+pt+'|'+(mask||0);
/* job.spec: {cls, pt, mask, seed}; the takes for it (one each). */
function render(job     ){
 const sr=job.sampleRate||48000,s=job.spec,D=DT[s.cls]||null,seed=s.seed|0;
 if(s.pt==='wail'||s.pt==='yelp')return[renderSiren({sampleRate:sr,yelp:s.pt==='yelp'})];
 if(s.pt==='starter')return[renderStarter({sampleRate:sr,seed})];
 /* the soundscape's own track clatter and turret whine, as gunaudio.js's loopBuffer makes them (its seed and settings) */
 if(s.pt==='tracks'||s.pt==='traverse'){const G=A(),o={sampleRate:sr,seed:seed+41},heavy=s.mask===1;
  return[s.pt==='tracks'?G.renderTracks(Object.assign({rate:heavy?8:11},o)):G.renderTraverse(Object.assign({f:heavy?270:430},o))];}
 if(!D)return[];
 if(s.pt==='off')return[renderPiston({E:D.E,rpm:D.E.idle,sampleRate:sr,seed,fire:false,load:0})];
 const p     =pointsOf(D)[s.pt|0];if(!p)return[];
 if(p.kind==='rotor')return[renderRotorLoop({rotor:D.rotor,E:D.E,sampleRate:sr,seed})];
 if(p.kind==='turbine')return[renderTurbine({T:D.turbine,spool:p.x,sampleRate:sr,seed})];
 const n=pointsOf(D).length;
 return[renderPiston({E:D.E,rpm:p.rpm,sampleRate:sr,seed,mask:s.mask,load:n>1?(s.pt|0)/(n-1):.6})];
}

/* ---- the model: from what the vehicle did to revs, gear and throttle --------------------------------------------- */
/* Power there is at a share x of governed revs (a diesel's torque rising a third as revs fall; a petrol engine's less;
   EST), times the cylinders still firing. */
function pAvail(D     ,rpm     ,alive      ){const E=D.E,x=clamp(rpm/E.gov,.05,1.15),k=E.kind==='petrol'?.25:.35;return E.kW*1000*x*(1+k-k*x)*(alive==null?1:alive);}
/* The force a torque converter gives at the wheels at stall with the throttle open, in first. */
function convForce(D     ){const E=D.E,st=D.stall*E.gov,w=st/60*TAU,wg=E.gov/60*TAU;return M.tr0*pAvail(D,st)/w*wg/D.gears[0]*(M.eta[D.run]||.85);}
function model(D     ){return{rpm:D.E?D.E.idle:0,gear:1,th:0,thS:0,kW:0,mode:'run',shift:null,clutchUntil:-1,hist:[],t:NaN,vs:0,a:0,x:NaN,y:NaN,z:NaN,ang:NaN,vx:0,vy:0,vz:0,w:0,downT:0,downFrom:0,catchT:0,lvl:-Infinity};}
/* One step of the drivetrain. o: {v signed m/s along the hull, a the speed's rate of change, w yaw rate, slope sin φ
   along the travel, crr, mut, mass kg, len m, push, bog (0-1 rocking), water (vmax), hold (a craft held on the beach),
   off, crank, pedal (a player's throttle 0-1, or null), alive (share of cylinders firing)}, dt battle seconds. */
function drive(m     ,D     ,o     ,dt     ){
 const E=D.E;
 if(!E){
  /* a gas turbine (a hovercraft's): spooled by the speed asked of it, slowly, as a turbine spools (EST: a second or so) */
  const T=D.turbine;if(!T){m.th=0;return m;}
  const sp0=m.spool||T.idle;
  if(o.off){m.mode=m.mode==='off'?'off':'down';m.spool=Math.max(0,sp0-dt*.3);if(m.spool<=.08)m.mode='off';m.th=0;m.kW=0;return m;}
  let sp=T.idle+(1-T.idle)*clamp(Math.abs(o.v)/(D.vmax||10),0,1.05);if(o.hold)sp=Math.max(sp,.72);
  m.spool=sp0+(sp-sp0)*(1-Math.exp(-dt/1.2));m.th=clamp((m.spool-T.idle)/(1-T.idle),0,1);m.kW=0;m.mode='run';m.gear=0;return m;
 }
 const idle=E.idle,gov=E.gov,span=Math.max(1,gov-idle);
 /* stopped, stopping, turned over, catching */
 if(o.off){
  if(m.mode==='run'||m.mode==='catch'||m.mode==='crank'){m.mode='down';m.downFrom=Math.max(m.rpm,1);m.downT=0;}
  if(m.mode==='down'){m.downT+=dt;const T=M.runDown[0]+M.runDown[1]*clamp((m.downFrom-idle)/span,0,1),k=clamp(1-m.downT/T,0,1);
   m.rpm=m.downFrom*Math.pow(k,1.3);if(k<=0){m.mode='off';m.rpm=0;}}
  else{m.mode='off';m.rpm=0;}
  m.th=0;m.thS=0;m.kW=0;m.gear=0;return m;
 }
 if(o.crank){m.mode='crank';m.rpm=M.crank;m.th=0;m.kW=0;m.gear=0;return m;}
 if(m.mode==='crank'||m.mode==='off'||m.mode==='down'){m.mode='catch';m.catchT=0;m.rpm=Math.max(m.rpm,M.crank);}
 /* (the bikes) an engine the battle runs is heard as it runs (its revs, its gear, the rider's throttle), not worked out
    again from the road speed and a gearbox of the voice's own */
 if(o.eng&&Number.isFinite(o.eng.rpm)&&o.eng.rpm>0){
  const B=o.eng;m.rpm=Math.max(idle*.9,Math.min(gov*1.04,B.rpm));m.gear=B.gear==='R'?-1:B.gear==='N'?0:(+B.gear||0);
  m.th=clamp(B.throttle||0,0,1);m.thS+=(m.th-m.thS)*(1-Math.exp(-dt/.5));m.mode='run';
  m.kW=m.th*pAvail(D,m.rpm,o.alive==null?1:o.alive)/1000;return m;
 }
 const v=Math.abs(o.v),eta=M.eta[D.run]||.85,alive=o.alive==null?1:o.alive,Pmax=E.kW*1000*alive;
 let F=0,Pw=0,Ps=0;
 if(v>.05)F=o.mass*G9*(o.crr*Math.sqrt(Math.max(0,1-o.slope*o.slope))+o.slope)+o.mass*o.a;
 else if(o.a>0)F=o.mass*(o.a+G9*Math.max(0,o.slope));
 let vEff=v;
 if(o.push){F=Math.max(F,.5*o.mass*G9);vEff=Math.max(v,.6);}          // a hull against a wall: tracks slipping at the traction limit (EST)
 if(o.bog!=null){F=Math.max(F,.45*o.mass*G9*o.bog);vEff=Math.max(v,1.2*o.bog);}
 Pw=Math.max(0,F)*vEff;
 if(D.run==='tracks'){const Mr=o.mut*o.mass*G9*(o.len*.62)/4;Ps=Mr*Math.abs(o.w);}
 else if(D.run==='tyres')Ps=.05*o.mut*o.mass*G9*(o.len*.5)/4*Math.abs(o.w);
 const aux=(r     )=>M.fans*E.kW*1000*Math.pow(clamp(r/gov,0,1.1),3);
 let target,gear=m.gear,th;
 if(D.box==='fixed'){
  /* a generator held at its governed speed, drooping a little under load; a transport's constant-speed props */
  const load=clamp(o.load||0,0,1);target=o.rpm||gov*(1-(D.droop||0)*load);gear=0;th=clamp(.15+.85*load,0,1);m.kW=th*Pmax;
 }else if(D.box==='marine'||o.water){
  /* a fixed propeller (or a water jet, or tracks paddling): revs in proportion to speed through the water, power as
     their cube; holding a craft's bow on the sand, a third of its revs ahead (EST) */
  const vm=o.water||D.vmax||3;let x=clamp(v/vm,0,1.08);if(o.hold)x=Math.max(x,.36);
  target=Math.max(idle,gov*x);gear=x>.02?1:0;const P=Pmax*Math.pow(target/gov,3);th=clamp(P/pAvail(D,target,alive),0,1);m.kW=P/1000;
 }else if(D.run==='tracks'&&v<.15&&Math.abs(o.w)>.05){
  /* pivoting on the spot: in neutral, the engine run up to the power the steering takes */
  const P=Ps/eta+aux(gov*.6);target=idle+span*Math.sqrt(clamp(P/Pmax,0,1));gear=0;th=clamp(P/pAvail(D,target,alive),0,1);m.kW=P/1000;
 }else{
  /* in gear */
  const G=o.v<-.05?D.rev:D.gears,n=G.length;
  if(o.v<-.05&&m.gear>0)gear=1;
  gear=clamp(Math.abs(gear)||1,1,n);
  const rpmIn=(i     )=>gov*v/G[i-1];
  const thS=m.thS;
  const up=idle+span*(M.upMap[0]+M.upMap[1]*thS),down=idle+span*(M.downMap[0]+M.downMap[1]*thS);
  /* a gear is held a moment after a change (a gearbox's schedule does not hunt between two as the throttle wavers);
     only a kickdown, the power asked being more than the gear can give, comes sooner */
  const shifting=m.shift&&m.shift.until>o.t,held=m.shift&&o.t-m.shift.at<M.dwell;
  const short=gear>1&&Pw/eta>pAvail(D,rpmIn(gear),alive)*.98&&rpmIn(gear-1)<gov*.97;
  if(!shifting&&(!held||short)){
   if(!short&&gear<n&&rpmIn(gear)>=up&&rpmIn(gear+1)>=down+.04*span){m.shift={from:gear,to:gear+1,until:o.t+(D.box==='manual'?D.clutch:M.shift),at:o.t};gear++;}
   else if(gear>1&&(rpmIn(gear)<down||short)){m.shift={from:gear,to:gear-1,until:o.t+(D.box==='manual'?D.clutch*.8:M.shift),at:o.t};gear--;}
  }
  let r=rpmIn(gear);
  if(v<.15&&F<=0)r=idle;                                    // standing in gear (or in neutral) with nothing asked: idling
  if(D.box==='auto'){
   /* the converter slipping: the engine ahead of the road, as far as the torque asked of it (the force the battle's motion
      needs, or a player's pedal, which opens the throttle whatever the battle then lets the vehicle do) */
   const Fc=convForce(D),ask=Math.max(Math.max(0,F)/Fc,o.pedal!=null?clamp(o.pedal,0,1):0),rc=idle+(D.stall*gov-idle)*Math.sqrt(clamp(ask,0,1));
   if(rc>r)r=rc;
  }else if(D.box==='manual'&&gear===1&&F>0&&r<idle+span*(.18+.25*thS))r=idle+span*(.18+.25*thS);   // the clutch let in
  target=Math.max(idle,Math.min(gov*1.04,r));
  const vE=target/gov*G[gear-1];                              // the road speed the engine's revs would give in this gear
  const tr=D.box==='auto'&&target>rpmIn(gear)+1?M.tr0-(M.tr0-1)*clamp(rpmIn(gear)/target,0,1):1;
  const P=Math.max(0,F)*Math.max(vEff,vE)/tr/eta+Ps/eta+aux(target);
  th=clamp(P/pAvail(D,target,alive),0,1);m.kW=Math.min(P,pAvail(D,target,alive))/1000;
  if(F<0&&!o.push&&o.bog==null){th=0;m.kW=0;}              // on the overrun: the road turning the engine
  if(o.v<-.05)gear=-gear;
  /* a change: an automatic's torque dips and its revs move across; a clutch out, the revs falling away in the gap */
  if(m.shift&&m.shift.until>o.t){
   /* the clutch out: the revs fall away to meet the next gear's (a driver matching them), then it is let in */
   if(D.box==='manual'){th=0;const meet=Math.max(idle,rpmIn(Math.abs(gear)));target=m.rpm>meet?m.rpm-(m.rpm-meet)*(1-Math.exp(-dt/.3)):meet;m.kW=0;}
   else th*=.6;
  }
 }
 if(o.pedal!=null&&D.box!=='marine'&&D.box!=='fixed')th=Math.max(th,clamp(o.pedal,0,1)*(Math.abs(o.a)>.05||v<.15?1:.6));
 /* the revs: tied to the road in gear, free of it otherwise, never faster than an engine can change them */
 const coupled=D.box!=='marine'&&D.box!=='fixed'&&gear!==0&&!(m.shift&&m.shift.until>o.t&&D.box==='manual');
 const tau=coupled?.08:.18,step=(target-m.rpm)*(1-Math.exp(-dt/tau));
 const lim=dt*span/(step>0?M.revUp:M.revDown);
 m.rpm+=coupled?step:clamp(step,-lim,lim);
 if(m.mode==='catch'){m.catchT+=dt;const f=m.catchT<.35?M.catchFlare:1;m.rpm=Math.max(m.rpm,idle*(1+(f-1)*clamp(1-m.catchT/.9,0,1)));if(m.catchT>1.2)m.mode='run';}
 m.gear=gear;m.th=th;m.thS+=(th-m.thS)*(1-Math.exp(-dt/.5));
 /* what the engine gives, wherever it goes (the road, the steering, the converter's heat against a wall) */
 m.kW=th*pAvail(D,m.rpm,alive)/1000;
 return m;
}
/* What each piece of it is heard at: the level at a metre (idle to working by throttle and revs), the firing rate. */
function levelOf(D     ,m     ){
 const [a,b]=D.dB;
 if(m.mode==='off')return-Infinity;
 /* (Ears 7.161) an aeroplane of Wings: its propeller's and exhaust's own level, worked out from what they are doing */
 if(D.gutin&&m.L1!=null&&Number.isFinite(m.L1))return m.L1;
 if(D.air&&m.mode==='down')return a-6+20*Math.log10(Math.max(1e-3,m.rate||0));
 if(D.E&&(m.mode==='down'||m.mode==='crank')){const x=clamp(m.rpm/D.E.idle,0,1.5);return a-6+10*Math.log10(Math.max(1e-3,x));}
 const span=D.E?Math.max(1,D.E.gov-D.E.idle):1,x=D.E&&D.box!=='fixed'?clamp((m.rpm-D.E.idle)/span,0,1):clamp(m.th,0,1);
 return a+(b-a)*clamp(.55*m.th+.45*x,0,1);
}
const fireHz=(D     ,rpm     )=>D.E?rpm*D.E.cyl/60/(D.E.stroke===2?1:2):0;

/* ---- in the worker --------------------------------------------------------------------------------------------- */
const VV     ={DT,ENG,CRR,MUT,M,pointsOf,madeAt,geometry,keyOf,render,renderPiston,renderTurbine,renderSiren,renderStarter,renderRotorLoop,
 drive,model,levelOf,fireHz,pAvail,convForce,stats:{renders:0,renderMs:0,voices:0,refused:0,stolen:0,updates:0,standIns:0,missing:0,bytes:0},tracing:false,trace:[]};
if(inWorker){
 /* The Tap's worker (sound-worker.js) loads this file after its own: a job of ours is rendered here, any other is its. */
 const base=root.onmessage;
 root.onmessage=function(e){
  const d=e.data;
  if(d&&d.job&&d.job.kind==='vv'){const t0=Date.now();try{const out=render(d.job);root.postMessage({id:d.id,out,ms:Date.now()-t0},out.map(a=>a.buffer)       );}catch(err){root.postMessage({id:d.id,error:String(err)});}return;}
  return base?base.call(this,e):undefined;
 };
 root.CinderVehicleVoice=VV;
 return;
}

/* ---- in the page ----------------------------------------------------------------------------------------------- */
root.CinderVehicleVoice=VV;
if(typeof module!=='undefined'&&module.exports)module.exports=VV;
const TAP=()=>root.CinderTap||null,SS=()=>root.CinderSoundscape||null,SW=()=>root.CinderSoundWorker||null;

/* ---- reading the battle ----------------------------------------------------------------------------------------- */

/* What the battle is fought in: its own setting, else its landing's doctrine (read as the battle already memoised it),
   else today. */
function eraOf(s     ){const S=root.CinderSim&&CinderSim.Simulation,set=S&&S.settings||{};if(set.era)return set.era;const D=s&&s._doctrine;return D&&D.era||'modern';}
/* A class the table does not know: the drivetrain of the nearest kind (wheeled, a light or a heavy tracked hull); its
   own mass still loads it. */
function generic(cls     ){return cls.wheeled?DT.guntruck:DT[(cls.mass||10)>40?'tank':'carrier'];}
/* The siren at a metre: the battle's own figure (sound-level.js), as the Tap's stand-in had it. */
function SIREN_DB(){const S=root.CinderSim&&CinderSim.Simulation,L=S&&S.soundLevelModel&&S.soundLevelModel.levels;return L&&Number.isFinite(L.siren)?L.siren:128;}
const hash=(s     )=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
/* Which cylinders a damaged engine has lost: as many as the damage takes (EST: at half its condition, three in ten),
   which ones fixed for the vehicle by its id. */
function maskOf(id     ,E     ,cond     ){
 if(!(cond<1)||!E)return 0;
 const n=clamp(Math.round((1-cond)*E.cyl*.6),0,E.cyl-1);if(!n)return 0;
 let h=hash(id),m=0,k=0;const idx=[];for(let c=0;c<E.cyl;c++)idx.push(c);
 for(let i=idx.length-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822519)>>>0;const j=h%(i+1);const t     =idx[i];idx[i]=idx[j];idx[j]=t;}
 for(;k<n;k++)m|=1<<idx[k];return m;
}

/* The things that make an engine's sound this frame, each {id, D, obj, x, y, z (the engine's height over the datum),
   ang, len, kind, ...}: the battle's vehicles, its transports and landing craft, its aircraft, its generators. Read, not
   asked: plain fields of the battle's own records. */
const EXTERNAL=new Map();   // aircraft() callers' own (Incoming's support passes): id -> {kind,x,y,z,t}
function gather(s     ,out     ){
 out.length=0;const S=root.CinderSim&&CinderSim.Simulation,CL=S&&S.vehicleClasses||{},era=eraOf(s);
 const gh=(x     ,y     )=>s.heightAt?s.heightAt(x,y)||0:0;
 for(const v of s.vehicles||[]){
  if(v.editorRemoved||v.departed)continue;
  const cls=CL[v.vehicleClass]||CL.carrier||{},D=DT[v.vehicleClass]||generic(cls);
  out.push({id:'veh:'+v.id,D,obj:v,kind:'ground',cls,x:v.x,y:v.y,ground:gh(v.x,v.y),ang:v.angle||0,len:v.w||cls.w||5});
 }
 for(const t of s.transports||[]){
  if(t.departed||t.air)continue;
  let D;
  if(t.landingCraft)D=DT[t.spec&&t.spec.key]||DT.lcvp;
  else D=DT[t.truckClass]||(t.w>7?DT.lowloader:DT.truck);
  out.push({id:'truck:'+t.id,D,obj:t,kind:t.landingCraft?'craft':'truck',x:t.x,y:t.y,ground:gh(t.x,t.y),ang:t.angle||0,len:t.w||6});
 }
 const air=(id     ,h     ,D     ,z     ,state     )=>{if(Number.isFinite(h.x)&&Number.isFinite(h.y))out.push({id,D,obj:h,kind:'air',x:h.x,y:h.y,ground:gh(clamp(h.x,0,s.map?s.map.w:1e9),clamp(h.y,0,s.map?s.map.h:1e9)),z,ang:h.angle||0,len:12,state});};
 /* (One rotor, and from One fleet 7.194 always: a mission's record of an aircraft is voiced as the aircraft, below) */
 /* (Ears 7.161) Wings' aeroplanes (planes.ts): each heard from its propeller's hub, as the battle has it now */
 for(const r of s.planes||[]){
  const D=DT[r.mark];if(!D||r.gone||!r.p||!Number.isFinite(r.p.x))continue;
  const h=r._voice||(r._voice={plane:r}),a=r.p.angle||0,fw=r.mark==='c172rg'?2.6:2.2;
  h.x=r.p.x+Math.cos(a)*fw;h.y=r.p.y+Math.sin(a)*fw;h.z=(r.p.z||0)+.3;h.angle=a;h.vx=r.p.vx||0;h.vy=r.p.vy||0;h.vz=r.p.vz||0;
  air('plane:'+r.id,h,D,h.z,r.crashed?'HIT':'FLIGHT');
 }
 const AB=s.airborne;
 if(AB&&AB.aircraft)for(const a of AB.aircraft)air('para:'+a.id,a,era==='1944'?DT.para44:DT.paranow,a.z,a.state);
 /* (Low pass) one not told of for 0.6 s is gone, and so is one told of by another battle: a new battle's clock starts again,
    and an aircraft left from the last one (a support pass's jet) had never grown old enough to go, and flew on, heard where
    it was left, for as long as the new battle lasted */
 for(const [id,e] of EXTERNAL){if(s.time-e.t>.6||e.t>s.time+1e-6||e.s&&e.s!==s){EXTERNAL.delete(id);continue;}air('ext:'+id,e,DT[e.kind]||DT.heli,e.z,'FLIGHT');}
 /* (7.38) rotors.ts's aircraft (the river's, the lift's, the trades', Pristan's), one voice each by its type, heard as the
    rest are: where it was when what is heard left it, bent by the Tap's Doppler, through its own path's air (the
    soundscape played them as a loop at a fixed pitch, with the distance's curve for its air) */
 /* (One fleet 7.194) the tilt-rotor in the tilt-rotor's voice, which the landing's old lifts had */
 if(s.rotors&&s.rotorBase)for(const h of s.rotors){if(h.state==='GONE'||h.state==='WAITING'||h.state==='DOWN'&&s.time-(h.downAt||0)>12)continue;
  air('rotor:'+h.id,h,DT[h.kind==='mi8'?'mi8':h.kind==='ka52'?'ka52':h.kind==='v22'?'tilt':'heli'],s.rotorBase(h)+2,h.state);}
 const Pw=s.power;
 if(Pw&&Pw.nodes)for(const n of Pw.nodes){if((n.kind==='genset'||n.kind==='teamgen')&&n.live)out.push({id:'gen-'+n.id,D:DT[n.kind],obj:n,kind:'genset',x:n.x,y:n.y,ground:gh(n.x,n.y),ang:0,len:2});}
 return out;
}
/* A generator's load: the share of the lights it feeds that are lit (EST: a set sized for what is hung on it). */
function gensetLoad(s     ,n     ){
 const Pw=s.power;if(!Pw||!Pw.lights)return 0;let on=0,all=0;
 for(const l of Pw.lights){let k=Pw.nodes[l.node],g=0;while(k&&k.id!==n.id&&k.up>=0&&g++<60)k=Pw.nodes[k.up];if(k&&k.id===n.id){all++;if(l.lit)on++;}}
 return all?on/all:.3;
}

/* What it runs on: the soundscape's own reading of the ground (a road, a floor, sand, mud, snow, the water's edge), or
   without the page (the tests) the battle's zones and its biome. */
function groundOf(s     ,x     ,y     ){
 const S=SS();if(S&&S.surfaceAt)return S.surfaceAt(x,y);
 for(const z of s.zones||[])if(Math.hypot(z.x-x,z.y-y)<z.r&&(z.type==='mud'||z.type==='rubble'||z.type==='sand'))return z.type;
 const b=s.biome&&s.biome.key;return b==='winter'?'snow':b==='arid'?'sand':b==='summer'?'dry':b==='ashen'?'rubble':'grass';
}
/* What the drivetrain is told about a source, from where it was and is. */
function observe(s     ,src     ,m     ,dt     ){
 const o=src.obj,D=src.D,t=s.time;
 const z=src.z!=null?src.z:src.kind==='air'?src.ground+(o.z||0)+2:src.ground;
 if(!Number.isFinite(m.x)){m.x=src.x;m.y=src.y;m.z=z;m.ang=src.ang;}
 /* its motion over the last third of a second, not the last update: a mover that is set on its next waypoint each step
    (a patrol car, a lorry) jumps a few tenths of a metre at each one, and over a tenth of a second that read as a
    lurch of several metres a second squared, enough to kick a gearbox down */
 const H=m.ph||(m.ph=[]);if(dt>0||!H.length)H.push(t,src.x,src.y,z,src.ang);while(H.length>5&&H[5]<=t-.3)H.splice(0,5);
 const span=t-H[0];
 let vx=span>1e-6?(src.x-H[1])/span:0,vy=span>1e-6?(src.y-H[2])/span:0,vz=span>1e-6?(z-H[3])/span:0;
 /* (7.38) an aircraft whose caller gives its velocity (a jet's pass, told a few times a second where it is): that, not
    its places differenced, which jump at each telling */
 if(src.kind==='air'&&o&&Number.isFinite(o.vx)&&Number.isFinite(o.vy)){vx=o.vx;vy=o.vy;if(Number.isFinite(o.vz))vz=o.vz;}
 const w=span>1e-6?Math.atan2(Math.sin(src.ang-H[4]),Math.cos(src.ang-H[4]))/span:0;
 m.vx=vx;m.vy=vy;m.vz=vz;m.w=w;
 const fx=Math.cos(src.ang),fy=Math.sin(src.ang),along=m.vx*fx+m.vy*fy,sp=Math.hypot(m.vx,m.vy)*(along<-.02?-1:1);
 const a=dt>0?clamp((Math.abs(sp)-Math.abs(m.vs))/dt,-4,3):0;m.a+=(a-m.a)*(dt>0?1-Math.exp(-dt/.25):0);m.vs=sp;
 m.x=src.x;m.y=src.y;m.z=z;m.ang=src.ang;
 const ob     ={v:sp,a:m.a,w:m.w,slope:0,crr:.05,mut:.5,mass:1000*(D.mass||src.cls&&src.cls.mass||10),len:src.len,t,off:false,crank:false,pedal:null,alive:1};
 if(src.kind==='ground'||src.kind==='truck'){
  /* the slope under it along its travel, and the ground it runs on */
  if(s.heightAt&&Math.abs(sp)>.05){const d=src.len/2,dir=sp<0?-1:1,h1=s.heightAt(src.x+fx*d*dir,src.y+fy*d*dir)||0,h0=s.heightAt(src.x-fx*d*dir,src.y-fy*d*dir)||0;ob.slope=clamp((h1-h0)/src.len,-.6,.6);}
  /* the ground under it, asked again only when it has moved a couple of metres */
  if(!(Math.abs(src.x-(m.sfX||1e9))<2&&Math.abs(src.y-(m.sfY||1e9))<2)){m.sf=groundOf(s,src.x,src.y);m.sfX=src.x;m.sfY=src.y;}
  const sf=m.sf,T=CRR[D.run]||CRR.tyres;ob.crr=T[sf]!=null?T[sf]:.06;ob.mut=MUT[sf]!=null?MUT[sf]:.5;m.surface=sf;
 }
 if(src.kind==='ground'){
  const v=o,sy=v.systems;
  /* (the bikes) an engine the battle runs: its revs, gear and throttle as the chassis has them */
  if(src.D.battle&&v.chd)ob.eng=v.chd;
  ob.off=!!(v.knockedOut||v.destroyed||v.hp<=0||v.alive===false||sy&&sy.engine<=0||v.derelict&&v.derelict.mode==='stalled'||v.sunk);
  ob.crank=!ob.off&&v.restartUntil>t;
  ob.push=(v.pushing||0)>.05;
  if(v.bogged&&t<v.bogged.until){const ph=(hash(v.id)%1000)/1000;ob.bog=.5+.5*Math.max(0,Math.sin(TAU*(t/2.8+ph)));}
  if(v.handDriven&&v.hand)ob.pedal=Math.max(0,v.hand.throttle||0);
  if(v.swim)ob.water=Math.max(.5,(v.swim.speed||src.cls.swim||2)*1.05);
  ob.alive=sy&&sy.engine<1&&D.E?1-popcount(maskOf(src.id,D.E,sy.engine))/D.E.cyl:1;
  ob.mask=sy&&D.E?maskOf(src.id,D.E,sy.engine):0;
 }else if(src.kind==='truck'){
  ob.off=o.hp<=0||!!o.burnedOut;
  const cargo=o.cargoVehicle==='tank'?62:o.cargoVehicle==='carrier'?14.5:o.cargoKey?3:0;ob.mass=1000*((D.mass||7)+cargo+(o.roles?o.roles.length*.1:0));
 }else if(src.kind==='craft'){
  ob.off=o.state==='SUNK'||o.hp<=0;ob.water=D.vmax;
  ob.hold=o.state==='RAMP'||o.state==='UNLOADING';
  if(o.state==='WAITING'){ob.v=0;ob.a=0;}
 }else if(src.kind==='genset'){ob.load=gensetLoad(s,o);}
 else if(src.kind==='air'){
  const st=String(src.state||'');
  ob.ground=/DOWN|GROUND|LANDED/.test(st)&&!(src.id.startsWith('lheli:')&&st==='DOWN');
  ob.off=src.id.startsWith('lheli:')&&st==='DOWN'||st==='HIT'&&(z-src.ground)<.6;
  ob.climb=st==='AWAY'||st==='DEPARTING'||st==='OUTBOUND'||st==='LIFT'||st==='HIT';
  /* (7.38) a jet's power as its caller gave it (0 idle to 1 military) */
  if(o&&Number.isFinite(o.power))ob.power=clamp(o.power,0,1);
  /* (Ears 7.161) an aeroplane of Wings: its revs, its engine firing or not, the starter, and what its propeller is doing */
  if(o&&o.plane)planeOb(o.plane,ob);
 }
 return ob;
}
function popcount(x     ){let n=0;while(x){x&=x-1;n++;}return n;}
/* An aircraft's state: the rotor's speed (held near its governed speed; a touch lower on the ground with no load), the
   power it takes (EST), the transport's prop speed. */
/* (Ears 7.161) What an aeroplane of Wings tells its voice: the propeller's revs, the engine's firing and the starter
   (planes-engine.ts), the power the propeller takes (its torque times its speed), and its spectrum and level at 1 m all
   round, from the blades' own thrust and torque by Gutin's law with the exhaust under it (sound-air.ts 'gutin'). */
function planeOb(r     ,ob     ){
 const W=root.CinderWings,SAr=root.CinderSoundAir,b=r.b;
 if(!W||!b||!b.af)return;
 let P     =null;
 for(const Pt of b.af.parts)for(const e of Pt.fx)if(e.def.name==='propeller'&&!P)P={e,Pt};
 if(!P)return;
 const e=P.e,f=e.fig,w=Math.max(0,b.s[e.off]),rpmE=w*30/Math.PI,rpmP=rpmE*(f.gear||1),T=b.s[e.off+2]||0,Q=Math.abs(b.s[e.off+3]||0);
 const E=r.eng;
 ob.rpm=rpmE;ob.fire=E?!!E.firing:rpmE>300;ob.crank=!!(E&&E.starter);ob.off=rpmE<20&&!ob.crank;
 const Pe=Q*w*(f.gear||1),D=DT[r.mark];ob.power=D&&D.E?clamp(Pe/(D.E.kW*1000),0,1.2):0;
 if(SAr&&SAr.spectrum&&rpmP>30){
  const cyl=D&&D.E?D.E.cyl:4,fire=ob.fire?rpmE/60*cyl/2:0;
  ob.comps=SAr.spectrum('gutin',{B:f.B||2,R:(f.D||2)/2,rpm:rpmP,T,Q,Pe:ob.fire?Pe:0,fire});
  ob.L1=SAr.levelA(SAr.emitted(ob.comps,-1,new Float64Array(SAr.NB)));
 }else{ob.comps=null;ob.L1=null;}
}
function airState(D     ,m     ,ob     ,dt     ){
 /* (Ears 7.161) an aeroplane of Wings is as the battle has it: its revs, its mode (firing, cranking, running down,
    still), its power, and its level and spectrum from its own propeller */
 if(ob.rpm!=null){
  m.rpm=ob.rpm;m.th=clamp(ob.power||0,0,1);m.kW=D.E?m.th*D.E.kW:0;m.gear=0;m.rate=1;m.downT=0;
  m.mode=ob.off?'off':ob.crank&&!ob.fire?'crank':ob.fire?'run':'down';
  m.L1=Number.isFinite(ob.L1)?ob.L1:null;m.comps=ob.comps||null;
  return m;
 }
 /* brought down: the rotor or the props run down over three seconds (EST) and are silent */
 if(ob.off){if(m.mode!=='off'){m.mode='down';m.downT=(m.downT||0)+dt;if(m.downT>3)m.mode='off';}m.th=0;m.rate=Math.max(0,1-(m.downT||0)/3);return m;}
 m.mode='run';m.downT=0;
 const th=ob.power!=null?ob.power:ob.ground?.25:ob.climb?.9:.65;m.th+=(th-m.th)*(1-Math.exp(-dt/.6));
 m.rate=D.rotor?(ob.ground?.97:1):1;
 if(D.E&&D.box==='fixed')m.rpm=ob.climb?2400:2050;else if(D.E)m.rpm=D.E.gov*.92;
 if(D.turbine)m.spool=ob.power!=null?D.turbine.idle+(1-D.turbine.idle)*ob.power:ob.ground?D.turbine.idle:ob.climb?1:.9;
 m.kW=D.E?m.th*D.E.kW:0;m.gear=0;
 return m;
}

/* (7.38) An aircraft voice's spectrum by what makes it (sound-air.ts): a jet's at the spool heard (P[4]), a transport's
   propellers, a rotor's own blades and tail. */
function compsFor(SAr     ,D     ,P     ,m      ){
 /* (Ears 7.161) an aeroplane of Wings: the spectrum its own propeller makes now */
 if(D.gutin&&m&&m.comps)return m.comps;
 if(D.jet)return SAr.spectrum('jet',{power:clamp(((P&&P[4])||D.turbine.idle)-D.turbine.idle,0,1)/(1-D.turbine.idle)});
 if(D.prop)return SAr.spectrum('prop',{key:D.prop});
 return SAr.spectrum('rotor',{type:D.rtype||null});
}
Object.assign(VV,{gather,observe,airState,maskOf,eraOf,compsFor});
/* An aircraft another file flies (Incoming's support passes): told each frame where it is; heard as one voice by its id.
   (7.38) power: a jet's, 0 idle to 1 military. (Low pass: kept with the battle's half of this file, the table gather reads.) */
VV.aircraft=function(id     ,kind     ,x     ,y     ,z     ,power     ,vx     ,vy     ,vz     ){const s=typeof sim!=='undefined'?sim:null;
 EXTERNAL.set(id,{kind:DT[kind]?kind:'heli',x,y,z,power:Number.isFinite(power)?power:undefined,vx,vy,vz,t:s?s.time:0,s});};

/* ---- (In the hull 7.286) the noise inside it, where its crew talk ---------------------------------------------- */
/* What a crewman's microphone hears inside the hull, as a place of the radio chain (radio-chain.js PLACES: tones [Hz,
   dB SPL], a rush [dB, low Hz, high Hz], the tracks' clatter [links a second, dB, Hz, s]), from this vehicle's own
   engine and running gear as they are now:
     THE ENGINE   its firing rate at the revs this file's drivetrain has it running at (fireHz: rpm x cylinders / 60, a
                  four-stroke firing each cylinder every other turn) and three harmonics over it, each 4 dB under the last
                  (EST), at the level the engine makes a metre off now (levelOf) less what lies between its bay and the
                  crew (HULL, EST: a tank's bulkhead 10 dB; a carrier's engine beside its driver under a cover, 4)
     THE TRACKS   each link striking a wheel and the sprocket: a strike at the speed over the link's pitch (PITCH, EST 0.15
                  to 0.2 m), ringing the hull's plates (EST: 400 Hz, dying over 12 ms), at the battle's own level for its
                  tracks at that speed (the soundscape's figure, 6 dB under it at a crawl, as the world hears them above),
                  which a hull riding on them passes in whole (EST)
     THE RUSH     fans, gearbox and the rattle of what is stowed: broadband, 6 dB under the engine inside (EST)
   With no voice running for it (the tests, a vehicle nobody hears) its engine idles; its tracks go at the battle's speed
   either way. Null for a vehicle with no engine of its own here (an aircraft is its own place). */
const HULL     ={tank:10,saker:8,carrier:4,recce:6,caiman:6,otter:6,terrapin:4,snapper:4},HULL0=6;
const PITCH     ={tank:.18,saker:.15,carrier:.15,recce:.15,caiman:.15,terrapin:.2,snapper:.2},PITCH0=.16;
VV.HULL=HULL;VV.PITCH=PITCH;
VV.inside=function(s     ,v     ){
 const S=root.CinderSim&&CinderSim.Simulation,CL=S&&S.vehicleClasses||{},cls=CL[v.vehicleClass]||{},D=DT[v.vehicleClass]||generic(cls);
 if(!D||!D.E||D.air)return null;
 const pl=typeof audio!=='undefined'&&audio&&audio.player,st=pl&&pl.__vv,m=st&&st.models?st.models.get('veh:'+v.id)||null:null;
 const now=m||{mode:v.destroyed?'off':'run',rpm:D.E.idle,th:0},L=levelOf(D,now),loss=HULL[D.key]??HULL0;
 const tones       =[];
 if(Number.isFinite(L)&&now.rpm>0){const f=fireHz(D,now.rpm);for(let k=1;k<=4;k++)tones.push([+(f*k).toFixed(2),+(L-loss-4*(k-1)).toFixed(1)]);}
 const sp=Math.abs(v.speedNow||0);let clatter=null;
 if(D.run==='tracks'&&sp>.05){
  const SC=SS(),LV=SC&&SC.levels||{},kind=LV.tracks&&LV.tracks[cls.key]?cls.key:'carrier',load=clamp(sp/(cls.speed||2.4),0,1.2);
  clatter=[+(sp/(PITCH[D.key]??PITCH0)).toFixed(2),+((LV.tracks&&LV.tracks[kind]||100)-(1-Math.min(1,load))*6).toFixed(1),400,.012];
 }
 return{tones,rush:[Number.isFinite(L)?+(L-loss-6).toFixed(1):0,60,2000],beat:0,clatter,
  of:{cls:D.key,rpm:Math.round(now.rpm),fire:+fireHz(D,now.rpm).toFixed(1),speed:+sp.toFixed(2),engine:Number.isFinite(L)?+L.toFixed(1):null,modelled:!!m}};
};

/* The rest is the page's: the voices themselves. */
if(typeof document==='undefined'||!root.CinderTap||!root.CinderGunAudio||!root.CinderSoundscape)return;

/* ---- the clock and the ramps ------------------------------------------------------------------------------------ */
/* The audio time battle time t is heard at, without moving the Tap's line (mapTime keeps the last event it placed;
   this is a continuous voice, not an event). Offline: the microphone's mapping. */
function audioAt(t     ,now     ){
 const T=TAP(),O=T&&T.offline;if(O)return Math.max(now,(t-O.t0)/O.speed+O.lead);
 const K=T&&T.clock;if(!K||!K.ok)return now;
 return clamp(K.A+(t-K.T)/K.r,now,now+1);
}
function battleRate(){const T=TAP(),O=T&&T.offline;if(O)return O.speed||1;const K=T&&T.clock;return K&&K.ok&&K.r>0?K.r:(typeof simRate==='number'&&simRate>0?simRate:1);}
/* A parameter moved in a straight line from where it is now (known exactly: the last ramp's own line) to v at t1. A
   target within `tol` of the one already set (a thousandth; a playback rate's a five-thousandth, a third of a cent) is
   left to that ramp: most of a voice's parameters stand still from one update to the next (a still engine's pan, its
   air, its send, its idling rate), and each ramp is three calls into the audio graph, most of the update's cost. */
const valueAt=(P     ,now     )=>P.t1>now&&P.t1>P.t0?P.v0+(P.v1-P.v0)*clamp((now-P.t0)/(P.t1-P.t0),0,1):P.v1;
function ramp(P     ,param     ,v     ,now     ,t1     ,tol      ){
 if(Number.isFinite(P.v1)&&Math.abs(v-P.v1)<=(tol==null?M.still:tol)*Math.abs(P.v1))return;
 let cur=valueAt(P,now);
 if(!Number.isFinite(cur))cur=v;
 try{param.cancelScheduledValues(now);param.setValueAtTime(cur,now);param.linearRampToValueAtTime(v,Math.max(t1,now+.005));}catch(e){try{param.value=v;}catch(_){} }
 P.v0=cur;P.t0=now;P.v1=v;P.t1=Math.max(t1,now+.005);
}
const R0=()=>({v0:NaN,t0:0,v1:NaN,t1:0}),Z0=()=>({v0:0,t0:0,v1:0,t1:0});   // Z0: a gain, which comes in from silence over its first ramp

/* ---- the voices ------------------------------------------------------------------------------------------------- */
/* Each voice: its sources (the two points of the engine's revs it lies between, a twin's second set, the run-down's
   compression loop, the starter, the tracks, the turret drive, the siren), each through its own gain into the voice's
   input; then the distance (the air's low pass and the distance's gain), any shapers the Tap has, the pan, the bus; and
   a send to the space it is in. chain(id) hands out the input, the rate and the gain, so a later edition's running gear
   goes through the same pan, Doppler and level. */
function per(pl     ){
 if(pl.__vv)return pl.__vv;
 const st=pl.__vv={voices:new Map(),models:new Map(),bufs:new Map(),pending:new Set(),sim:null,last:-Infinity,primed:new Set(),Lv:{x:NaN,y:NaN,z:NaN,t:NaN,vx:0,vy:0,vz:0}};
 /* The Tap's ledger counts this file's voices with the soundscape's loops: it is told which keys are ours, and a voice
    it takes back for a louder one is stopped here. */
 const H=pl.hooks;
 if(H&&H.admitLoop&&pl.__ledger){const led=pl.__ledger;
  const proxy={loops:{has:(k     )=>!!(pl.loops&&pl.loops.has(k))||st.voices.has(k.slice(0,k.lastIndexOf(':')))},
   stopLoop:(id     ,kind     )=>{const v=st.voices.get(id);if(v){stopVoice(pl,st,v,'stolen');VV.stats.stolen++;}else pl.stopLoop(id,kind);}};
  H.admitLoop=(key     ,kind     ,opt     ,isNew     )=>led.admitLoop(key,kind,opt,isNew,proxy);
 }
 return st;
}
function bufferFor(pl     ,st     ,cls     ,pt     ,mask     ){
 const k=keyOf(cls,pt,mask);let b=st.bufs.get(k);if(b)return b;
 want(pl,st,cls,pt,mask);
 return null;
}
/* A take not made yet: asked of the worker (or made here, offline or with no worker), and none meanwhile; the voice
   plays its nearest point that is made. */
function want(pl     ,st     ,cls     ,pt     ,mask     ){
 const k=keyOf(cls,pt,mask);if(st.bufs.has(k)||st.pending.has(k))return;
 const job={kind:'vv',sampleRate:pl.sr,spec:{cls,pt,mask:mask||0,seed:pl.seed||1}},W=SW();
 const put=(out     )=>{const d=out&&out[0];if(!d||!d.length)return;const b=pl.ctx.createBuffer(1,d.length,pl.sr);b.copyToChannel(d,0);st.bufs.set(k,b);VV.stats.bytes+=d.length*4;};
 if(!W||W.sync||!W.start()){const t0=perfNow();put(render(job));VV.stats.renders++;VV.stats.renderMs+=perfNow()-t0;return;}
 st.pending.add(k);
 W.request(job).then((out     )=>{st.pending.delete(k);put(out);VV.stats.renders++;},()=>{st.pending.delete(k);const t0=perfNow();put(render(job));VV.stats.renderMs+=perfNow()-t0;});
}
const perfNow=()=>typeof performance!=='undefined'?performance.now():Date.now();
/* Everything a battle's engines will want, asked for when the battle is first heard. */
function prime(pl     ,st     ,s     ){
 const list       =[];gather(s,list);const seen=new Set();
 for(const src of list){const D=src.D;if(seen.has(D.key))continue;seen.add(D.key);
  pointsOf(D).forEach((p,i)=>want(pl,st,D.key,i,0));if(D.E&&D.box!=='fixed'&&!D.air)want(pl,st,D.key,'off',0);}
 /* (Sounders aboard) the siren is the battle's sounder now (sounders.ts), voiced by the soundscape (heldHeard) */
 want(pl,st,'starter','starter',0);
 /* the soundscape's own tracks and turret drive, made in the worker too (the soundscape made them on the page's thread,
    3 to 7 ms each, the first time one was heard) */
 const CL=root.CinderSim&&CinderSim.Simulation.vehicleClasses||{};
 for(const v of s.vehicles||[]){const c=CL[v.vehicleClass];if(c&&!c.wheeled){const h=c.key==='tank'?1:0;want(pl,st,'run','tracks',h);want(pl,st,'run','traverse',h);}}
}
function makeSource(pl     ,v     ,buf     ,rate     ){
 const ctx=pl.ctx,src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
 const g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(v.input);
 src.playbackRate.value=rate||1;
 /* a loop started at a point of its own (the vehicle's id): two engines of a class are not in step */
 try{src.start(ctx.currentTime,(hash(v.id)%997)/997*buf.duration);}catch(e){try{src.start();}catch(_){}}
 return{src,g,G:Z0(),Rt:R0(),buf};
}
function newVoice(pl     ,st     ,id     ,D     ,kind     ){
 const ctx=pl.ctx,v     ={id,D,kind,pts:new Map(),twin:new Map(),extra:{},input:ctx.createGain(),air:ctx.createBiquadFilter(),dist:ctx.createGain(),pan:ctx.createStereoPanner(),send:null,shaped:[],
  P:{air:R0(),dist:Z0(),pan:R0(),send:Z0()},doppler:1,heard:false,born:ctx.currentTime};
 v.air.type='lowpass';v.air.frequency.value=18000;v.air.Q.value=.7;v.dist.gain.value=0;
 v.input.connect(v.air);v.air.connect(v.dist);
 let tail=v.dist;
 for(const sh of pl.shapers||[]){try{const n=sh(ctx,{},{},tail,null);if(n&&n!==tail){v.shaped.push(n);tail=n;}}catch(e){}}
 tail.connect(v.pan);v.pan.connect(pl.bus);
 st.voices.set(id,v);VV.stats.voices++;
 return v;
}
function stopSrc(pl     ,s     ,at     ){try{const g0=s.G?valueAt(s.G,at):s.g.gain.value;s.g.gain.cancelScheduledValues(at);s.g.gain.setValueAtTime(Number.isFinite(g0)?g0:0,at);s.g.gain.linearRampToValueAtTime(0,at+.06);s.src.stop(at+.1);s.src.onended=()=>{try{s.src.disconnect();s.g.disconnect();}catch(e){}};}catch(e){}}
function stopVoice(pl     ,st     ,v     ,why     ){
 const now=pl.ctx.currentTime;
 for(const s of v.pts.values())stopSrc(pl,s,now);for(const s of v.twin.values())stopSrc(pl,s,now);for(const k in v.extra)if(v.extra[k])stopSrc(pl,v.extra[k],now);
 const nodes=[v.input,v.steep,v.air,v.dist,v.pan,v.send,...v.shaped];
 setTimeout(()=>{for(const n of nodes)try{n&&n.disconnect();}catch(e){}},400);
 st.voices.delete(v.id);
}
/* The two points of a class's loops the revs lie between and how much of each, every loop within the band of its own
   speed: below the crossfade's start only the lower plays, above its end only the upper. */
function blend(D     ,rpm     ,made     ){
 const n=made.length;if(n===1)return[[0,1]];
 const r=Math.max(1,rpm);
 let i=0;while(i<n-2&&r>made[i+1])i++;
 if(r<=made[0])return[[0,1]];if(r>=made[n-1])return[[n-1,1]];
 const lo=made[i],hi=made[i+1],f=Math.log(r/lo)/Math.log(hi/lo),q=hi/lo;
 const f0=1+Math.log(M.band[0])/Math.log(q),f1=Math.log(M.band[1])/Math.log(q);
 const u=clamp((f-f0)/Math.max(1e-6,f1-f0),0,1);
 return[[i,Math.cos(u*Math.PI/2)],[i+1,Math.sin(u*Math.PI/2)]].filter(x=>x[1]>1e-4);
}

/* ---- once a frame ----------------------------------------------------------------------------------------------- */
const LIST       =[];
let lastPl     =null;
function frame(s     ,now     ){
 const pl=typeof audio!=='undefined'&&audio&&audio.player?audio.player:null;if(!pl||!s)return;
 const st=per(pl);
 if(typeof audioOn!=='undefined'&&!audioOn){for(const v of [...st.voices.values()])stopVoice(pl,st,v,'off');return;}
 if(st.sim!==s){for(const v of [...st.voices.values()])stopVoice(pl,st,v,'battle');st.models.clear();st.sim=s;st.last=-Infinity;prime(pl,st,s);}
 if(now-st.last<M.update*.98&&pl===lastPl)return;
 lastPl=pl;const U=Math.min(.25,Number.isFinite(st.last)?Math.max(.016,now-st.last):M.update);st.last=now;
 update(pl,st,s,now,U);
}
VV.frame=frame;
function update(pl     ,st     ,s     ,now     ,U     ){
 const S=SS(),T=TAP(),G=A();VV.stats.updates++;
 const L=S.listener(),floor=S.noiseFloor(),t=s.time,w=audioAt(t,now),t1=Math.max(w,now+U),ext=(t1-w)*battleRate();
 /* the listener's own motion: a man's, through his eyes; the camera's is never in it */
 const pov=root.CinderGL&&CinderGL.pov&&CinderGL.pov.on&&CinderGL.pov.eye,Lv=st.Lv;
 if(pov){const dtl=t-Lv.t;if(dtl>1e-4&&Number.isFinite(Lv.x)){const k=1-Math.exp(-dtl/.2);Lv.vx+=((L.x-Lv.x)/dtl-Lv.vx)*k;Lv.vy+=((L.y-Lv.y)/dtl-Lv.vy)*k;Lv.vz+=((L.z-Lv.z)/dtl-Lv.vz)*k;}if(dtl!==0){Lv.x=L.x;Lv.y=L.y;Lv.z=L.z;Lv.t=t;}}
 else{Lv.vx=Lv.vy=Lv.vz=0;Lv.x=NaN;Lv.t=NaN;}
 const lis={x:L.x,y:L.y,z:L.z,vx:Lv.vx,vy:Lv.vy,vz:Lv.vz};
 gather(s,LIST);
 const seen=new Set();
 for(const src of LIST){
  seen.add(src.id);
  const D=src.D;let m=st.models.get(src.id);
  if(!m){m=model(D);m.D=D;st.models.set(src.id,m);m.t=t;m.first=true;}
  const dt=Math.max(0,t-m.t);
  const ob=observe(s,src,m,dt);
  if(m.first){m.first=false;if(ob.off){m.mode='off';m.rpm=0;}}
  if(dt>0||m.hist.length===0){
   if(src.kind==='air')airState(D,m,ob,dt);else drive(m,D,ob,dt);
   m.t=t;m.ob=ob;
   const lvl=levelOf(D,m);m.lvl=lvl;
   /* (and where the engine was: an aircraft is heard from where it was when what is heard left it) */
   const keep=src.kind==='air'?M.airHistory:M.history;
   m.hist.push(t,m.rpm,m.th,lvl,m.spool||0,m.rate||1,MODE[m.mode]||0,m.x,m.y,m.z);while(m.hist.length>HN&&m.hist[0]<t-keep)m.hist.splice(0,HN);
  }
  /* one the ledger has just turned away is asked again in half a second, not every update */
  m.src=src;m.goneAt=undefined;
  if(!(m.retryAt>now))hear(pl,st,s,src,m,L,lis,floor,now,t1,ext);
 }
 /* (7.38) an aircraft the battle no longer flies (off the map, landed and shut down, gone home) is still heard until the
    last of what it made has arrived: its travel time after it went, from where it was, as it was */
 for(const [id,m] of st.models){
  if(seen.has(id)||!m.src||m.src.kind!=='air'||!(m.tau>0))continue;
  if(m.goneAt==null)m.goneAt=s.time;
  if(s.time-m.goneAt>m.tau+.5)continue;
  seen.add(id);if(!(m.retryAt>now))hear(pl,st,s,m.src,m,L,lis,floor,now,t1,ext);
 }
 for(const [id,v] of [...st.voices])if(!seen.has(id))stopVoice(pl,st,v,'gone');
 for(const id of [...st.models.keys()])if(!seen.has(id))st.models.delete(id);
}
/* The model's state as it was at battle time tb (what is heard now left the engine then): its time, revs, throttle,
   level, spool, rotor rate and mode (MODE: firing, running down, cranking, off), all of it from the one moment, so the
   loop chosen is the one for the revs and the level heard. Between two updates the figures are drawn between them, but
   a mode is the earlier one's until the later's (an engine changes state at an update, not between), and so is a level
   of nothing. */
const HN=10,MODE     ={run:0,catch:0,down:1,crank:2,off:3};
function past(m     ,tb     ){
 const H=m.hist,n=H.length/HN;if(!n)return null;
 if(tb>=H[(n-1)*HN])return H.slice((n-1)*HN,n*HN);
 if(tb<=H[0])return H.slice(0,HN);
 for(let i=n-2;i>=0;i--){const a=H[i*HN];if(a<=tb){const b=H[(i+1)*HN],f=b>a?(tb-a)/(b-a):1;if(f>=1)return H.slice((i+1)*HN,(i+2)*HN);
  const o=H.slice(i*HN,(i+1)*HN);o[0]=tb;
  for(let k=1;k<HN;k++){if(k===6)continue;const x=H[i*HN+k],y=H[(i+1)*HN+k];if(Number.isFinite(x)&&Number.isFinite(y))o[k]=x+(y-x)*f;}
  return o;}}
 return H.slice(0,HN);
}
/* the speed of sound (m/s) at height z over the datum in battle s's own air, 343 where it is not loaded or switched off */
function airC(s     ,z     ){const SAr=root.CinderSoundAir;if(!s||!SAr||!SAr.cAir||SAr.SA.on===false)return C;const c=SAr.cAir(s,z);return Number.isFinite(c)&&c>200?c:C;}
function hear(pl     ,st     ,s     ,src     ,m     ,L     ,lis     ,floor     ,now     ,t1     ,ext     ){
 const S=SS(),T=TAP(),G=A(),D=src.D,o=src.obj;
 /* where the engine is: on its deck, and where it will be when this ramp ends */
 const dk=(D.deck||0)*src.len,fx=Math.cos(src.ang),fy=Math.sin(src.ang);
 const ex=src.x+fx*dk+m.vx*ext,ey=src.y+fy*dk+m.vy*ext,ez=(m.z||src.ground)+(src.kind==='air'?0:D.z||1.2)+m.vz*ext;
 /* the retarded time: when what is heard then left it */
 let tau=Math.hypot(lis.x-ex,lis.y-ey,lis.z-ez)/C;
 if(src.kind==='air'){
  /* (7.38) an aircraft at its present velocity v, solved outright: |D + v tau| = c tau, D from it to the hearer, so
     (c^2 - v^2) tau^2 - 2 (D.v) tau - D^2 = 0. Two passes of tau = r(t - tau) / c close a lorry's error to nothing, but
     a jet closing at Mach 0.73 keeps 0.73 of it each pass: what is heard from it 8.7 km out left it 94 s before, when
     it was 32 km off, not the 44 s two passes gave */
  /* (held under Mach 0.95, EST: past the speed of sound what is heard left it at two times, the boom's business) */
  /* (the speed of sound the battle's own air's, between the aircraft's height and the ears' (sound-air.ts cAir): a fixed
     343 m/s put a jet closing at 250 m/s on a -10 C day 5 km from where it was heard from, and its Doppler 1.4
     semitones low, the fixer's measure, round two) */
  const Ca=airC(s,(ez+lis.z)/2);
  const v2=m.vx*m.vx+m.vy*m.vy+m.vz*m.vz,kv=v2>.9025*Ca*Ca?.95*Ca/Math.sqrt(v2):1,vx=m.vx*kv,vy=m.vy*kv,vz=m.vz*kv;
  const dx=lis.x-ex,dy=lis.y-ey,dz=lis.z-ez,a=Ca*Ca-(vx*vx+vy*vy+vz*vz),Dv=dx*vx+dy*vy+dz*vz,D2=dx*dx+dy*dy+dz*dz;
  tau=(Dv+Math.sqrt(Math.max(0,Dv*Dv+a*D2)))/a;m.cAir=Ca;
 }else for(let k=0;k<2;k++)tau=Math.hypot(lis.x-(ex-m.vx*tau),lis.y-(ey-m.vy*tau),lis.z-(ez-m.vz*tau))/C;
 let rx=ex-m.vx*tau,ry=ey-m.vy*tau,rz=ez-m.vz*tau;
 /* the battle time heard: the retarded time, but never going back. From above, the ears are the camera's, and the
    camera jumps (a zoom is set at once, a click on the map moves it): taken as it stands, a zoom out to 400 m puts the
    time heard back by a second, and an engine running up is heard to run down and up again. So it only goes forward,
    at between half and one and a half times the battle's pace, and falls no more than a second behind. Real motion,
    a source's or a man's through his eyes, under a third of the speed of sound, never asks more than that, so a pass-by
    is still exact; only a jump of the ears (the camera's, or into a man's head) is taken up slowly */
 m.tau=tau;
 const tNow=s.time+ext,tRet=tNow-tau;let tb=tRet;
 if(Number.isFinite(m.tb)&&tNow>=m.tbAt-1e-6&&tNow-m.tbAt<1){const d=Math.max(0,tNow-m.tbAt);tb=Math.max(tRet-M.lag,clamp(tRet,m.tb+M.heard[0]*d,m.tb+M.heard[1]*d));}
 m.tb=tb;m.tbAt=tNow;
 const P=past(m,tb)||[s.time,m.rpm,m.th,m.lvl,m.spool||0,m.rate||1,MODE[m.mode]||0,m.x,m.y,m.z];
 const rpm=P[1],lvl=P[3],pm=P[6];
 let dop=T&&T.doppler?T.doppler({x:ex,y:ey,z:ez,vx:m.vx,vy:m.vy,vz:m.vz},lis):1;
 /* (an aircraft's by the Tap's own rule, (c - vL.u) / (c - vS.u), with u from where it was at the retarded time solved
    above: the Tap's two passes leave a fast jet's direction short of converged off its line) */
 if(src.kind==='air'){const ux=lis.x-ex+m.vx*tau,uy=lis.y-ey+m.vy*tau,uz=lis.z-ez+m.vz*tau,d=Math.hypot(ux,uy,uz)||1,Ca=m.cAir||C;
  dop=clamp((Ca-((lis.vx||0)*ux+(lis.vy||0)*uy+(lis.vz||0)*uz)/d)/(Ca-(m.vx*ux+m.vy*uy+m.vz*uz)/d),.25,4);}
 /* (The air aloft 7.38) An aircraft through the air: heard from where it was at the time heard (its kept places, not its
    present velocity run back, so a jet that has turned since is heard from where it turned), and through its own path's
    air (sound-air.ts): the gain the path's loss at 250 Hz and the directivity's toward him, the low pass where the air
    has taken 3 dB more, its A-weighted level arriving for whether and how plainly it is heard, worked out a few times
    a second. The Doppler stays the Tap's, above, applied once. */
 const SAr=root.CinderSoundAir,airOn=src.kind==='air'&&!!SAr&&!!SAr.voice&&SAr.SA.on!==false;
 if(airOn&&Number.isFinite(P[7])){rx=P[7];ry=P[8];rz=P[9];
  /* (heard from before its first kept place: it was flying in, at the velocity it came with) */
  if(P[0]>tb+1e-6){const k=P[0]-tb;rx-=m.vx*k;ry-=m.vy*k;rz-=m.vz*k;}}
 let A0=null;
 if(airOn&&lvl>-Infinity){
  if(!m.air||!(m.airAt>now-M.airEvery)){
   const sp=Math.hypot(m.vx,m.vy,m.vz);let psi=-1;
   if(sp>1){const dx=L.x-rx,dy=L.y-ry,dz=L.z-rz,d=Math.hypot(dx,dy,dz)||1;psi=Math.acos(clamp((m.vx*dx+m.vy*dy+m.vz*dz)/(sp*d),-1,1))*180/Math.PI;}
   m.air=SAr.voice(s,rx,ry,rz,L.x,L.y,L.z,{comps:compsFor(SAr,D,P,m),L1:lvl,psi});m.airAt=now;
  }
  A0=m.air&&Number.isFinite(m.air.LA)?m.air:null;
 }
 /* heard at all: the engine, and the parts of it that are louder than it (the siren) */
 /* (Sounders aboard) the siren is no part of the car's voice now: it is the battle's sounder (sounders.ts S.beepModel
    'siren'), an amplifier, a driver and a horn, heard by the soundscape where the car is, at its Doppler, from its face */
 const sirenOn=false,sirenDb=-Infinity;
 const loud=Math.max(lvl,sirenDb);
 const v0=st.voices.get(src.id),key=src.id+':'+(D.rotor?'rotor':'engine');
 const alpha=D.rotor?.0015:.002;
 if(!(loud>-Infinity)){if(v0&&pm===3)stopVoice(pl,st,v0,'off');return;}
 const r=Math.hypot(rx-L.x,ry-L.y,rz-L.z);
 if(T&&T.audibleCheap&&!(A0?T.audibleCheap(A0.LA,0,1,floor,null,L):T.audibleCheap(loud,alpha,r,floor,null,L))){if(v0)stopVoice(pl,st,v0,'quiet');return;}
 const pl0=S.place({x:rx,y:ry},rz,L),loss=S.lossOf?S.lossOf(pl0,'loop'):(pl0.occluded?14:0)+(pl0.muffled?12:0);
 const aE=A0?S.audibility(A0.LA,1,0,pl0.floor,loss):S.audibility(lvl,pl0.distance,alpha,pl0.floor,loss),aS=sirenOn?S.audibility(sirenDb,pl0.distance,.004,pl0.floor,loss):0,a=Math.max(aE,aS);
 if(a<(v0?.02:.08)){if(v0)stopVoice(pl,st,v0,'quiet');return;}
 const db=A0?A0.LA-loss:loud-20*Math.log10(Math.max(1,pl0.distance))-alpha*pl0.distance-loss;
 const H=pl.hooks;
 if(H&&H.admitLoop&&!H.admitLoop(key,D.rotor?'rotor':'engine',{db},!v0)&&!v0){VV.stats.refused++;m.retryAt=now+.5;return;}
 const v=v0||newVoice(pl,st,src.id,D,src.kind);
 v.doppler=dop;v.db=db;
 const env=src.kind!=='air'&&S.envAt?S.envAt({x:src.x,y:src.y}).env:null;
 const prop=G.propagation(pl0.distance,{occluded:pl0.occluded,muffled:pl0.muffled,reference:D.rotor||D.air?40:src.kind==='genset'?25:undefined,env:env||pl.environment,room:pl0.room,inside:pl0.inside});
 /* the distance's gain shared between the engine heard straight and its place's answer (gunaudio.js dryShare, Reverb 7.33) */
 const te=env?prop.tail*.45:0;
 /* (Low pass) an aircraft at its own decibels at the ear (its path's unweighted level, sound-air.ts LZ, less what stands
    between): on the bus by the one law the shots are heard by (gunaudio.js earAmp), or at its true pressure for a camera
    (CAM), its loop's RMS (LOOP_RMS) brought to it. Before, every aircraft had the one reach (40 m) and its own loudest
    played as loud as any other's, so a helicopter at its loudest and a jet at military power were the same at the same
    range, and a jet 60 m overhead came out 18 dB under a rifle two metres off. */
 /* (One ear) on the ear's range (gunaudio.js RANGE), as every voice the ear hears is */
 const law=src.kind==='air'&&A0&&Number.isFinite(A0.LZ)&&G.earAmp?(pl.cam&&G.CAM?Math.pow(10,(A0.LZ-loss-G.CAM.aop)/20):ranged(pl,G.earAmp(A0.LZ-loss))):null;
 /* (One ear) And every other voice at its own decibels too: each loop of it (the engine's, its tracks', its turret's, its
    siren's) at the level the battle gives that part at a metre, A-weighted (the class's dB, the battle's levels), less the
    way to the ear, on the one law by its own buffer's A-weighted running level (gunaudio.js lawGain, rmsAOf); the place's
    share on the voice (dryShare), its answer beside. Before: the distance's gain (half by 18 m, by 25 for a generator) on
    a share of the loop's own loudness, so a tank idling 20 m off played some 25 dB over its decibels against a rifle. */
 const at=(L1     ,al     )=>{const Le=L1-20*Math.log10(Math.max(1,pl0.distance))-al*pl0.distance-loss;
  return pl.cam&&G.CAM?Math.pow(10,(Le-G.CAM.aop)/20):ranged(pl,G.earAmp(Le));};
 const perA=(buf     )=>{const r=buf&&G.rmsAOf?G.rmsAOf(buf):0;return r>0?1/r:0;};
 const own=law==null&&!!G.earAmp&&!!G.rmsAOf;
 ramp(v.P.dist,v.dist.gain,law!=null?law/LOOP_RMS:own?(G.dryShare?G.dryShare(te):1):prop.gain*(G.dryShare?G.dryShare(te):1)*(A0?A0.gain:1),now,t1);
 ramp(v.P.air,v.air.frequency,clamp(A0?Math.min(A0.cutoff,pl0.occluded||pl0.muffled?prop.cutoff:20000):prop.cutoff,200,20000),now,t1);
 ramp(v.P.pan,v.pan.pan,clamp(pl0.pan||0,-1,1),now,t1);
 /* the space it is in answers it (a tank in a street rings off the faces), as a report does, more quietly */
 if(src.kind!=='air'){
  if(!v.send&&env){v.send=pl.ctx.createGain();v.send.gain.value=0;v.pan.connect(v.send);v.send.connect(pl.envBus(env));v.env=env;}
  /* its place's ratio (gunaudio.js reverberant), the send being after the distance's gain already (Reverb 7.33) */
  if(v.send)ramp(v.P.send,v.send.gain,te,now,t1);
 }
 /* working hard as loud as the old loop; idling quieter, by its level. (Low pass) An aircraft on the one law has its level in
    the law, and a twin's two loops (its second engine, below) share it, each at 1/sqrt 2 of it, the two not in step */
 const V=law!=null?aE*(D.twin?Math.SQRT1_2:1):own?at(lvl,alpha)*aE*(D.twin?Math.SQRT1_2:1):10**((lvl-D.dB[1])/20)*.55*aE;
 /* (One ear) a loop brought to its level by its own A-weighted running level (a voice on the law of its own) */
 const per=(buf     )=>own?perA(buf):1;
 /* (Low pass) an aircraft's waveform steepening on its way to the ear by its own loudness (gunaudio.js Steepener): its
    pressure at a metre toward him (sound-air.ts LZ1) over its loop's running level, the path's length; a jet's roar
    crackles, a helicopter's barely moves. Between its loops and the air's low pass, so the air takes the shocks' tops. */
 /* (Low pass) and what it does to the ear that hears it, by its dose (gunaudio.js exposeSteady): a jet going over close */
 /* (One ear) any engine's: a tank's at full power a metre or two off is a dose too */
 if((law!=null||own)&&pl.exposeSteady&&db>100){const dtE=Math.min(1,Math.max(0,now-(v.exAt||now)));if(dtE>0)pl.exposeSteady(db,dtE,now);}
 v.exAt=now;
 if(law!=null&&Number.isFinite(A0.LZ1)&&A0.path&&G.steepK){
  if(!v.steep&&!v.noSteep&&pl.steepener){const nd=pl.steepener();if(nd){try{v.input.disconnect(v.air);v.input.connect(nd);nd.connect(v.air);v.steep=nd;}catch(e){v.noSteep=true;}}}
  if(v.steep){const kk=G.steepK(2e-5*Math.pow(10,A0.LZ1/20),LOOP_RMS*Math.max(.02,aE),A0.path.R,pl.sr);try{v.steep.parameters.get('k').setTargetAtTime(kk,now,.05);}catch(e){}v.k=kk;}
 }
 const made=pointsOf(D).map(p=>madeAt(D,p,pl.sr));
 const mask=m.ob&&m.ob.mask||0;
 const sources     =[];
 if(D.rotor){
  sources.push([0,1,P[5]*dop]);
 }else if(D.turbine){
  const sp=P[4]||D.turbine.idle;for(const [i,wt] of blend(D,sp,made))sources.push([i,wt,sp/made[i]*dop]);
 }else if(pm===1||pm===2){
  /* turning with no fire, as heard: the compression loop at the revs (a run-down from governed slows through the band
     to nothing: the one place a loop is played far off its speed, as an engine stopping is) */
  sources.push(['off',1,Math.max(.02,rpm/D.E.idle)*dop]);
 }else if(pm!==3)for(const [i,wt] of blend(D,rpm,made))sources.push([i,wt,rpm/made[i]*dop]);
 const want=new Set();
 for(const [pt,wt,rate] of sources){
  const k=String(pt)+'|'+mask;want.add(k);
  let sv=v.pts.get(k);
  /* a stand-in whose own take has come since: it gives way to it */
  if(sv&&sv.stand&&st.bufs.get(keyOf(D.key,pt,pt==='off'?0:mask))){stopSrc(pl,sv,now);const tw=v.twin.get(k);if(tw){stopSrc(pl,tw,now);v.twin.delete(k);}v.pts.delete(k);sv=null;}
  if(!sv){
   let buf=bufferFor(pl,st,D.key,pt,pt==='off'?0:mask),useRate     =rate,stand=false;
   if(!buf&&mask){buf=bufferFor(pl,st,D.key,pt,0);stand=!!buf;}
   if(!buf){/* the nearest point already made stands in, until its own comes */
    for(let d=1;d<made.length&&!buf;d++)for(const j of [pt-d,pt+d]){const b=Number.isInteger(j)&&j>=0&&j<made.length?st.bufs.get(keyOf(D.key,j,0)):null;if(b){buf=b;useRate=rate*made[pt|0]/made[j];stand=true;VV.stats.standIns++;break;}}
    if(!buf){VV.stats.missing++;continue;}
   }
   sv=makeSource(pl,v,buf,useRate);sv.std=useRate/rate;sv.stand=stand;v.pts.set(k,sv);
  }
  ramp(sv.Rt,sv.src.playbackRate,rate*(sv.std||1),now,t1,M.stillRate);
  ramp(sv.G,sv.g.gain,V*wt*per(sv.buf),now,t1);
  /* a twin's second engine, a few tenths of a per cent off the first: the two beat as twins do */
  if(D.twin){let tw=v.twin.get(k);if(!tw&&sv.buf){tw=makeSource(pl,v,sv.buf,rate);v.twin.set(k,tw);}if(tw){const d=D.twin*(.6+.8*((hash(src.id)%100)/100));ramp(tw.Rt,tw.src.playbackRate,rate*(sv.std||1)*(1+d),now,t1,M.stillRate);ramp(tw.G,tw.g.gain,V*wt*.85*per(tw.buf),now,t1);}}
 }
 /* a point no longer wanted fades out over the ramp, and is stopped once it is silent */
 for(const [k,sv] of [...v.pts])if(!want.has(k)){ramp(sv.G,sv.g.gain,0,now,t1);const tw=v.twin.get(k);if(tw)ramp(tw.G,tw.g.gain,0,now,t1);
  if(valueAt(sv.G,now)<1e-4){stopSrc(pl,sv,t1);v.pts.delete(k);if(tw){stopSrc(pl,tw,t1);v.twin.delete(k);}}}
 for(const [k,tw] of [...v.twin])if(!v.pts.has(k)){stopSrc(pl,tw,now);v.twin.delete(k);}
 /* the starter while it is heard to crank */
 /* (One ear) its own level: a starter's whine and the cranking 6 dB under the engine's idle (EST) */
 const bS=pm===2?bufferFor(pl,st,'starter','starter',0):null;
 extra(pl,st,v,'starter',bS,1,pm===2?(own?at(D.dB[0]-6,alpha)*aE*perA(bS):.4*aE):0,now,t1);
 /* the tracks, at the tracks' own speed (a hull turning on the spot runs them too; a knocked-out one rolling to a stop
    still clatters), and the turret drive: the soundscape's sounds, now in this chain */
 if(src.kind==='ground'&&src.cls&&!src.cls.wheeled){
  const LV=S.levels||{},kind=LV.tracks&&LV.tracks[src.cls.key]?src.cls.key:'carrier',top=src.cls.speed||2.4;
  const ts=Math.abs(m.vs)+Math.abs(m.w)*(o.d||3)/2,load=clamp(ts/top,0,1.2);
  const lvT=(LV.tracks&&LV.tracks[kind]||100)-(1-Math.min(1,load))*6,aT=load>.03?S.audibility(lvT,pl0.distance,.002,pl0.floor,loss):0;
  /* (One ear) the tracks at their level (the battle's, 6 dB under it at a crawl) and a share by the speed, the links'
     slap growing as the speed does (EST) */
  const bT=aT>0?bufferFor(pl,st,'run','tracks',src.cls.key==='tank'?1:0):null;
  extra(pl,st,v,'tracks',bT,(.78+.5*load)*dop,(own?at(lvT,.002)*perA(bT):.5)*Math.min(1,load)*aT,now,t1);
  const slew=(o.turretSlew||0)>.05,aV=slew?S.audibility(LV.traverse||80,pl0.distance,.004,pl0.floor,loss):0;
  const bV=aV>0?bufferFor(pl,st,'run','traverse',src.cls.key==='tank'?1:0):null;
  extra(pl,st,v,'traverse',bV,dop,(own?at(LV.traverse||80,.004)*perA(bV):.34)*aV,now,t1);
 }
 /* the siren: a wail on the run, a yelp on the last stretch in (EST: how crews use the two) */
 if(o&&o.police){
  const yelp=sirenOn&&Math.abs(m.vs)<8;
  const bW=sirenOn&&!yelp?bufferFor(pl,st,'siren','wail',0):null,bY=yelp?bufferFor(pl,st,'siren','yelp',0):null,aSi=own?at(sirenDb,.004):.8;
  extra(pl,st,v,'wail',bW,dop,aSi*aS*(own?perA(bW):1),now,t1);
  extra(pl,st,v,'yelp',bY,dop,aSi*aS*(own?perA(bY):1),now,t1);
 }
 v.heard=true;v.rpm=rpm;
 if(VV.tracing)VV.trace.push([+t1.toFixed(4),src.id,+s.time.toFixed(3),Math.round(rpm),m.gear,+m.th.toFixed(3),+dop.toFixed(5),sources.map((x     )=>[x[0],+x[1].toFixed(3),+x[2].toFixed(4)]),+(m.kW||0).toFixed(1),+lvl.toFixed(1),m.mode,+(Math.hypot(m.vx,m.vy)).toFixed(3),+ext.toFixed(4),+ex.toFixed(2),+ey.toFixed(2),+ez.toFixed(2),+m.vx.toFixed(3),+m.vy.toFixed(3),['run','down','crank','off'][pm]||'run',+tb.toFixed(4)]);
}
/* One of a voice's other sources: started when it has a buffer and something to play, faded when it has not. */
function extra(pl     ,st     ,v     ,name     ,buf     ,rate     ,gain     ,now     ,t1     ){
 let e=v.extra[name];
 if(!e){if(!buf||!(gain>1e-4))return;e=v.extra[name]=makeSource(pl,v,buf,rate);}
 ramp(e.Rt,e.src.playbackRate,clamp(rate,.05,4),now,t1,M.stillRate);ramp(e.G,e.g.gain,buf?gain:0,now,t1);
 if(!buf||!(gain>1e-4)){if(valueAt(e.G,now)<1e-4){stopSrc(pl,e,t1);v.extra[name]=null;}}
}

/* ---- for the gallery, the tests and the later editions ------------------------------------------------------- */
/* The state of every engine the battle has now (for an overlay): revs, gear, throttle, firing rate, power. */
VV.states=function(){
 const pl=typeof audio!=='undefined'&&audio&&audio.player,st=pl&&pl.__vv;if(!st)return[];const out=[];
 for(const [id,m] of st.models){const v=st.voices.get(id),D=m.D||(v?v.D:null);out.push({id,x:m.x,y:m.y,rpm:Math.round(m.rpm),gear:m.gear,th:+(m.th||0).toFixed(2),kW:Math.round(m.kW||0),
  fire:D?+fireHz(D,m.rpm).toFixed(1):null,mode:m.mode,heard:!!v,doppler:v?+v.doppler.toFixed(4):1,cls:D?D.key:null,speed:+Math.abs(m.vs||0).toFixed(2),surface:m.surface||null});}
 return out;
};
/* A voice's chain, for running gear that should go through the same pan, Doppler and level: {input, rate, gain}. */
VV.chain=function(id     ){const pl=typeof audio!=='undefined'&&audio&&audio.player,st=pl&&pl.__vv,v=st&&st.voices.get(id);return v?{input:v.input,rate:v.doppler,gain:v.dist}:null;};

/* ---- wired into the Tap ---------------------------------------------------------------------------------------- */
const T=root.CinderTap;
/* The vehicles, transports, field aircraft and generators the soundscape played are this file's now: it skips them. */
const OWNED=/^(veh:|truck:|air:|rotor:|casevac$|gen-)/;
const ownsBefore=T.ownsLoop;
T.ownsLoop=(key     )=>OWNED.test(key)||!!(ownsBefore&&ownsBefore(key));
T.onFrame(frame);
/* The siren's event every two seconds is the car's own voice now, playing while the siren is on: the event plays
   nothing more. */
T.claim('siren','engines',function(){});
/* The paratroop transports sent the support aircraft's jet one-shot every twelve steps; their own voice is here now. Any
   other aircraft of the support fire is the soundscape's, as before. */
T.claim('support-aircraft','engines',function(type     ,p     ,raw     ,s     ){
 const AB=s&&s.airborne;if(AB&&AB.aircraft&&p&&AB.aircraft.some((a     )=>a.x===p.x&&a.y===p.y))return;
 /* (7.38) a jet the battle flies by its id (a strike pass, the airbase's): one voice of its own here, heard from where it
    was when what is heard left it, through its path's air, at its power (the caller's volume: a pass's 1 is military
    power; the airbase's taxiing quarter idle), its Doppler the Tap's. The payload the battle hands the page keeps no
    height and no id (sim.js sound), so they are read from the raw record the call was made with. One-shots with no id
    (the extraction's, the casualty helicopter's) are the soundscape's, as before. */
 const SAr=root.CinderSoundAir;
 if(raw&&raw.id!=null&&Number.isFinite(raw.z)&&SAr&&SAr.SA.on!==false){
  const sp=Number.isFinite(raw.speed)?raw.speed:null,an=Number.isFinite(raw.angle)?raw.angle:null;
  /* (its power the engine's own where the battle flies it by a throttle (raw.thr: a strike pass's, the airbase's jets'),
     as the battle's hearing takes it (sound-air.ts sources): read from the loudness the caller asked for, a pass diving
     at idle was voiced at military power, 150 dBA and its whine at 5.5 kHz, against 130 dBA and 3.4 kHz, the fixer's
     measure, round two. The loudness stays the one-shots'.) */
  const pw=Number.isFinite(raw.thr)?clamp(raw.thr,0,1):raw.volume==null?.9:clamp((raw.volume-.25)/.75,0,1);
  VV.aircraft('jet:'+raw.id,'jet',raw.x,raw.y,raw.z,pw,sp!=null&&an!=null?Math.cos(an)*sp:undefined,sp!=null&&an!=null?Math.sin(an)*sp:undefined);return;
 }
 const base=T.soundscapePlay&&T.soundscapePlay();if(base)base(type,p);
});
/* (Low pass) the battle's propeller model with it (sound-air.ts propTones, and the maths kit it stands on), loaded first */
if(root.CinderSoundWorker){CinderSoundWorker.register('dmath.js');CinderSoundWorker.register('sound-air.js');CinderSoundWorker.register('vehicle-voice.js');}
})(typeof self!=='undefined'&&typeof window==='undefined'?self:typeof window!=='undefined'?window:globalThis);
