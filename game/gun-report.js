/* GENERATED from src/gun-report.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Report 7.0.16 — every gun's report from its load, carried by its level, aimed by its muzzle.

   The page had eleven reports for sixty-three guns. A gun was played by the report its profile named, and most named
   one made for another gun: the AK-103, the G3, the AKM and the BAR played the M240's, belt links ticking off a
   magazine rifle; the M1014 played the M9 pistol's; the 12.7 mm rifle the M110's; both 75 mm guns the 120 mm's; the
   RPG-7, the 84 mm recoilless, the 40 mm grenade launcher, the bazooka and the Panzerschreck one placeholder launcher.
   The breaching shotgun asked for a gun the table does not have (`m870`; the profile is `r870`), and the stronghold's
   stray shot asked for no gun at all, so both played the carbine. Every report carried the same eighteen metres before
   it was half as loud, a pistol's as far as a tank gun's, and every report was the same all round the muzzle.

   The battle knows what each gun fires (rounds.js: the powder, the pressure, the barrel, the action, what is on the
   muzzle), so each report is made from that:

     THE LOAD       gunReport(load) scales the report nearest to it in kind (an anchor) by the load's own figures, the
                    way pistolReport scales the M9's for every handgun: more powder, and a shorter barrel to burn it in,
                    leave more gas at the muzzle (the blast index, charge over the root of the barrel: a harder shock, more
                    spit, more saturation, a louder report); the shock lasts as the cube root of the charge; the blast's
                    band and its thump sit lower for a wider bore and higher for a higher pressure. Each anchor's own
                    load gives back its preset to the sample (test-report-716.cjs), so what was right stays as it was:
                    the M4, the M110, the M240, the .50, the 870, the 30 mm and the 120 mm, and three new ones for what
                    had none, the RPG-7's booster bang and its sustainer, the recoilless rifle's blast, the 40 mm
                    launcher's hollow pop.
     THE ACTION     what is heard after the shot is the gun working itself, by how it works: a long-stroke piston's
                    slam (the AK's), a roller-delayed bolt's early slap (the G3's), the MG 42's quick short recoil, the
                    Thompson's heavy open bolt, a gas shotgun's cycle. A bolt or a pump is worked by the man, a moment
                    later, and plays as that until the man's own hands are heard (Working parts); it never clacks at the
                    shot as a gas gun does. Belt links fall only from a disintegrating belt.
     THE NATURE     a gun that fires several rounds has a report for each, its powder scaled by that round's muzzle
                    energy: a 120 mm's high explosive is not its dart.
     THE CARRY      the report's level at a metre (soundscape.js's table, a handgun's own from pistols.js, else from the
                    load) sets how far it carries before it is half as loud: 18 m for a 157 dB carbine, 10^((L-157)/20)
                    times that for anything else, so a 120 mm still fills the ear a kilometre off and a pistol is a pop
                    at three hundred metres. What reaches the ear, the scale the voices are ranked on, is the gun's own.
     THE MUZZLE     a report is hardest and brightest in front of the gun: straight behind a rifle it is 10 dB down and
                    its top, the shock and the spit, 16 dB down, less through a suppressor; a muzzle brake throws a lobe
                    of blast back and to the sides, louder there than in front; a recoilless rifle and a rocket tube are
                    as loud behind as in front. What the place round the gun sends back is the same all round it. The
                    line is the shot's own (senses.js turns the man to it for the call), the turret's or the mount's, so
                    this holds in every view: it is the source's pattern, not the camera's.
     THE CAN        a suppressor is a report of its own: the shock and the spit 25 dB down, the blast band lower and
                    slower as the gas leaves the can, the can's own ring, the action as loud as it was, so it stands
                    well up beside the cough; a cold can's first round pops 4 dB louder (its air burns).
     THE MAN        a man's report is heard from where his muzzle is: low when he is prone (casings.js's heights).

   Page only: loaded after the tap, it reads what the battle said through the tap's record (the man, his gun, his round,
   his facing, his can) and plays it through the tap's override of the Player's shot and reload. It calls no battle
   method, writes nothing of the battle (the one write is the height on the page's own copy of the sound), and no
   weapon profile is changed. With nothing loaded the page plays as 7.0.13 did. */
(function(root){
'use strict';
const G=root.CinderGunAudio,RD=root.CinderRounds,SIM=root.CinderSim&&root.CinderSim.Simulation;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v)),pw=Math.pow;

/* ---- the three new anchors (EST: shaped from published descriptions of each, not from a measurement) --------------- */
/* An RPG-7: the booster's charge burns in the tube and throws the grenade out with a hard bang, the back of the tube
   open; about eleven metres out (a tenth of a second at 115 m/s) the sustainer lights and roars away. */
const ROCKET={label:'RPG-7 launch, booster and sustainer',caliber:'PG-7V',charge:60,barrel:37.4,dur:1.3,
 shock:{T:.0008,amp:1.15},hi:{f:3200,tau:.0028,amp:.42},body:{f:260,q:.65,tau:.018,amp:1},sub:{f:62,glide:3,tauF:.03,tau:.09,amp:.95},
 modes:[[540,.03,.12],[1120,.018,.07]],mech:null,links:null,tail:{amp:.48,tau:.16,f:850},sat:2.1,bright:.72,lpFloor:1000,
 motor:{delay:.1,attack:.015,tau:.32,amp:.55,f:1600,flutter:48}};
/* An 84 mm recoilless rifle: a heavy charge vented straight back through the venturi as the shell goes forward, so a
   very big, very deep blast (about 182 dB at the gunner, EST) with the venturi's jet hissing in it. */
const RECOILLESS={label:'84 mm recoilless rifle',caliber:'84 mm',charge:450,barrel:41.9,dur:1.6,
 shock:{T:.0014,amp:1.5},hi:{f:2600,tau:.0045,amp:.4},body:{f:150,q:.6,tau:.04,amp:1},sub:{f:38,glide:3.3,tauF:.065,tau:.2,amp:1.1},
 modes:[[290,.05,.14],[600,.03,.08]],mech:null,links:null,tail:{amp:.6,tau:.28,f:600},sat:1.9,bright:.6,lpFloor:850,
 motor:{delay:0,attack:.002,tau:.05,amp:.3,f:3500,flutter:0}};
/* A 40 mm grenade launcher (M79, M203): a third of a gram of powder in a high-low chamber, 76 m/s. No crack in it and
   hardly a shock: the gas bleeds into the low-pressure side and the tube sounds it, a hollow pop, the bloop. */
const HIGHLOW={label:'40 mm grenade launcher',caliber:'40×46 mm',charge:.33,barrel:12,dur:.36,
 shock:{T:.0011,amp:.28},hi:{f:1600,tau:.0016,amp:.08},body:{f:300,q:1.8,tau:.016,amp:1},sub:{f:95,glide:1.5,tauF:.02,tau:.035,amp:.8},
 modes:[[480,.025,.3],[960,.014,.12]],mech:null,links:null,tail:{amp:.25,tau:.05,f:800},sat:1.35,bright:.42,lpFloor:450};

/* The anchors: the preset, the gun whose load it is, its family, what falls from it. The first seven are the presets
   the page always had; a gun of their own load comes out as them to the sample. Level at a metre in dB where the
   soundscape's table has none (EST: an RPG-7 175, a recoilless rifle 182, a 40 mm launcher 142). */
const ANCHOR     ={
 m4a1_556:{gun:'m4a1',fam:'rifle'},
 m110_762:{gun:'m110',fam:'rifle'},
 m240b_762:{gun:'m240b',fam:'rifle',feed:'links'},
 m2hb_127:{gun:'m2hb',fam:'rifle',feed:'links'},
 shotgun_12:{gun:'r870',fam:'shotgun'},
 falconet_30:{gun:'falconet30',fam:'cannon',feed:'links'},
 culverin_120:{gun:'culverin120',fam:'cannon',feed:'case'},
 g_rpg7:{gun:'rpg7',fam:'rocket',preset:ROCKET,L:175},
 g_launcher:{gun:'launcher',fam:'recoilless',preset:RECOILLESS,L:182},
 g_gl40:{gun:'gl40',fam:'highlow',preset:HIGHLOW,L:142}
};
/* Guns that already had a report of their own keep it (the M249's, the Mk 19's, the M9's, which pistolReport is
   anchored on, and every handgun of pistols.js); and the plasma carbine, which has no powder to be scaled by. */
const OWN     ={m249:'m249_556',mk19:'mk19_40',m9:'m9_9mm',torus1:'torus1'};
/* What falls from the gun as it fires: the links of a disintegrating belt (the M249's M27, the M240's and M60's M13,
   the .50's, the Mk 19's, the 30 mm's), or a big gun's case or stub on the floor. The PKM, the RPD and the MG 42 fire
   from belts that stay whole; the rest from magazines. */
const FEED     ={m249:'links',m240b:'links',m60:'links',m2hb:'links',mk19:'links',falconet30:'links',culverin120:'case',saker75:'case',snapper75:'case'};
/* The guns whose rocket has a booster that throws it before its motor lights (the RPG-7); a bazooka's and a
   Panzerschreck's motor burns out in the tube. */
const BOOSTER     ={rpg7:true};
/* A weaponId the battle sends that no profile has: the breach's shotgun (breach.js) is the 870 (police-arms.js). */
const ALIAS     ={m870:'r870'};

/* ---- the action: what is heard after the shot -------------------------------------------------------------------- */
/* Each at the load it was shaped on (c0, g of powder), scaled to a gun's own by the cube root's direction: bigger moving
   parts ring lower, last longer and come home a little later. The first seven are the anchors' own (so an anchor's
   action is its preset's); the rest EST, shaped by how each action works. */
const ACTION     ={
 'di-gas':{c0:1.62,t:.019,tau:.0055,amp:.14,f:[1420,2600,3950],q:11},
 gas:{c0:2.85,t:.022,tau:.0085,amp:.17,f:[1020,1960,3120],q:10},
 'gas-open':{c0:2.95,t:.024,tau:.009,amp:.21,f:[880,1740,2900],q:8},
 'short-recoil':{c0:15,t:.034,tau:.011,amp:.22,f:[640,1300,2250],q:7},
 chain:{c0:160,t:.05,tau:.016,amp:.2,f:[520,980,1700],q:7},
 breech:{c0:8100,t:.55,tau:.05,amp:.16,f:[380,760,1300],q:6},
 pump:{c0:2.1,t:.34,tau:.012,amp:.32,f:[900,1650,2700],q:7},
 /* the long-stroke piston rides with the carrier: a heavy mass slams back and home, lower, louder and later than a
    short-stroke's clack */
 'gas-long':{c0:1.6,t:.028,tau:.01,amp:.26,f:[820,1550,2600],q:7},
 /* the same firing from an open bolt (the BAR, the RPD, the PKM): a bigger carrier run back onto its buffer */
 'gas-long-open':{c0:3.1,t:.032,tau:.011,amp:.25,f:[700,1380,2350],q:6},
 /* no piston: the rollers let go at once and the bolt slaps back hard and early, bright */
 'roller-delayed':{c0:2.95,t:.011,tau:.005,amp:.26,f:[1250,2350,3700],q:9},
 /* the MG 42: barrel and bolt recoil together and the rollers cam the bolt off, a light quick cycle, 1,200 a minute */
 'roller-recoil':{c0:2.85,t:.013,tau:.006,amp:.2,f:[1150,2200,3400],q:8},
 /* a heavy bolt with nothing to hold it but its weight and its spring, run back from an open bolt */
 'blowback-open':{c0:.32,t:.022,tau:.012,amp:.3,f:[620,1180,2050],q:6},
 /* a bolt worked by hand, half a second after the shot by a man who knows his rifle (EST): baked until Working parts */
 bolt:{c0:2.85,t:.52,tau:.016,amp:.3,f:[980,1850,2950],q:8}
};
function mechAt(R     ,charge     ){
 const z=charge/R.c0;
 return{t:R.t*pw(z,.1),tau:R.tau*pw(z,.2),amp:R.amp*clamp(pw(z,.08),.8,1.25),f:R.f.map((f     )=>f*pw(z,-.15)),q:R.q};
}
/* the pistol family's own words for an action (gunaudio.js pistolReport) */
const PISTOL_ACTION     ={'short-recoil':'slide',blowback:'light',toggle:'toggle',revolver:'revolver'};

/* ---- loads ---------------------------------------------------------------------------------------------------------- */
/* A gun's load from rounds.js, with the nature's powder scaled by its muzzle energy against the gun's own (the profile's
   figures are its default round's, so the default nature is the gun as it was). */
function loadOf(id     ,nature     ){
 const e=RD&&RD.of(id,null);if(!e)return null;
 const W=SIM&&SIM.weaponProfiles&&SIM.weaponProfiles[id],n=nature&&W&&W.natures?W.natures[nature]:null;
 const L=Object.assign({},e,{id,label:W&&W.name||e.cal});
 if(n&&W.mass&&W.speed){const k=(n.mass*n.speed*n.speed)/(W.mass*W.speed*W.speed);L.nature=nature;L.label+=', '+(n.label||nature);
  /* the default round is the gun as it was: its powder stands, and an anchor's gun is the anchor */
  if(Number.isFinite(k)&&k>0&&k!==1){L.charge=e.charge*k;L.scaled=true;}}
 return L;
}
function famOf(L     ){
 if(L.pellets)return'shotgun';
 if(L.action==='tube')return'rocket';
 if(L.action==='recoilless')return'recoilless';
 if(L.bore>=35&&L.bore<=45&&L.charge<10)return'highlow';
 if(L.bore>=20)return'cannon';
 if(L.caseLen>0&&L.caseLen<34&&L.bore<12.5)return'pistol';
 return'rifle';
}
const blastIndex=(L     )=>L.charge/Math.sqrt(Math.max(1,L.barrel));
/* The anchor nearest a load in its family: by the logarithm of each ratio, the powder and the bore counted full and the
   barrel and pressure half; the same action and the same feed a little nearer. Among the big guns the action is the
   gun (a chain gun's clatter, a breech opened by hand and a case on the floor), so there it decides. A gun's natures
   share the anchor its own round chose: one gun, one voice, louder or softer by what it fires. */
function anchorFor(L     ){
 const fam=famOf(L);let best=null,bd=Infinity;
 for(const k in ANCHOR){const A=ANCHOR[k];if(A.fam!==fam)continue;const a=RD.of(A.gun,null);if(!a)continue;
  const d=Math.abs(Math.log(L.charge/a.charge))+Math.abs(Math.log(L.bore/a.bore))+.5*Math.abs(Math.log(L.barrel/a.barrel))+.5*Math.abs(Math.log(L.mpa/a.mpa))
   +(L.action===a.action?0:fam==='cannon'?10:.3)+((FEED[L.id]||null)===(A.feed||null)?0:.2);
  if(d<bd){bd=d;best=k;}}
 return best;
}
function anchorPreset(k     ){const A=ANCHOR[k];return A.preset||G.PRESETS[k];}

/* ---- the report from a load ----------------------------------------------------------------------------------------- */
/* An anchor's preset scaled by the load against the anchor's own. Every law is a ratio's power, so a ratio of one gives
   the anchor's own figure exactly (x·1 is x), and the anchor's load its preset to the sample. The directions are
   pistolReport's (gunaudio.js), carried up to the rifles, the guns and the launchers. */
function scaleFrom(P     ,A     ,L     ){
 const c=L.charge/A.charge,b=L.bore/A.bore,pr=L.mpa/A.mpa,bl=L.barrel/A.barrel,B=c/Math.sqrt(bl);
 const o     ={label:L.label||P.label,caliber:L.cal||P.caliber,charge:P.charge*c,barrel:P.barrel*bl,dur:P.dur*pw(c,.15),
  shock:{T:P.shock.T*pw(c,1/3)*Math.sqrt(b),amp:P.shock.amp*pw(B,.3)},
  hi:{f:P.hi.f*pw(pr,.15)*pw(b,-.3),tau:P.hi.tau*pw(c,.2),amp:P.hi.amp*pw(B,.35)},
  body:{f:P.body.f*pw(b,-.6)*pw(pr,.25)*pw(c,-.15),q:P.body.q,tau:P.body.tau*b*pw(c,.3),amp:P.body.amp},
  sub:{f:P.sub.f*pw(b,-.6)*pw(pr,.2),glide:P.sub.glide,tauF:P.sub.tauF*pw(c,.3),tau:P.sub.tau*pw(c,.35)*b,amp:P.sub.amp*clamp(Math.sqrt(c)*b,.5,2)},
  /* the receiver's and the barrel's own modes: a bigger gun rings lower and longer */
  modes:P.modes.map((m     )=>[m[0]*pw(b,-.5),m[1]*pw(b,.5),m[2]]),
  mech:P.mech,links:P.links,
  tail:{amp:P.tail.amp,tau:P.tail.tau*pw(c,.2),f:P.tail.f*pw(b,-.4)},
  sat:clamp(P.sat+.3*Math.log2(B),Math.min(1.6,P.sat),Math.max(2.6,P.sat)),
  bright:clamp(P.bright*pw(pr,.2)*pw(bl,-.2),Math.min(.35,P.bright),Math.max(1.5,P.bright))};
 if(P.lpFloor!=null)o.lpFloor=P.lpFloor*pw(b,-.3);
 if(P.motor)o.motor=Object.assign({},P.motor,{tau:P.motor.tau*pw(c,.3),f:P.motor.f*pw(b,-.3)});
 if(P.gap)o.gap=P.gap;
 return o;
}
/* The action and the feed: the anchor's own when the gun works and feeds as the anchor does (scaled to its powder),
   else the action's own; the take lengthened to hold a later action. */
function actionOf(o     ,P     ,A     ,L     ,anchorKey     ){
 const same=L.action===A.action,feed=FEED[L.id]||null,afeed=ANCHOR[anchorKey]&&ANCHOR[anchorKey].feed||null,changed=!same||feed!==afeed;
 if(same){if(P.mech){const z=L.charge/A.charge;o.mech={t:P.mech.t*pw(z,.1),tau:P.mech.tau*pw(z,.2),amp:P.mech.amp*clamp(pw(z,.08),.8,1.25),f:P.mech.f.map((f     )=>f*pw(z,-.15)),q:P.mech.q};}}
 else o.mech=ACTION[L.action]?mechAt(ACTION[L.action],L.charge):null;
 /* the take is made as loud as its blast, so a gun with less blast (a subsonic load, a long barrel) lets its action be
    heard over it, and a big blast drowns its own (EST, by the blast index against the anchor's) */
 if(o.mech){const B=(L.charge/A.charge)/Math.sqrt(L.barrel/A.barrel);if(B!==1)o.mech=Object.assign({},o.mech,{amp:o.mech.amp*clamp(pw(B,-.35),.5,2.5)});}
 if(!feed)o.links=null;
 else if(feed===afeed&&P.links){const z=L.charge/A.charge,b=L.bore/A.bore;o.links=Object.assign({},P.links,{t:P.links.t*pw(z,.1),f:P.links.f.map((f     )=>f*pw(b,-.3))});}
 else{const T=feed==='case'?G.PRESETS.culverin_120:G.PRESETS.m240b_762,ta=RD.of(feed==='case'?'culverin120':'m240b',null),z=L.charge/ta.charge,b=L.bore/ta.bore;
  o.links=Object.assign({},T.links,{t:T.links.t*pw(z,.1),f:T.links.f.map((f     )=>f*pw(b,-.3))});}
 /* a launcher with no booster: its motor burns out in the tube, a short roar at the shot, not a sustainer lit later */
 if(L.action==='tube'&&!BOOSTER[L.id]&&o.motor)o.motor=Object.assign({},o.motor,{delay:.003,attack:.004,tau:.06*pw(L.charge/A.charge,.3)});
 if(changed){let end=o.dur;if(o.mech)end=Math.max(end,o.mech.t+7*o.mech.tau+.03);if(o.links)end=Math.max(end,o.links.t+o.links.spread+.06);o.dur=end;}
 return o;
}
/* What is on the muzzle, where it differs from the anchor's: a brake throws the spit out of its ports (harsher at the
   gun, EST); a compensator a little of the same; the MG 42's booster a little more shock. The suppressor is its own
   report (canOf). */
function deviceOf(o     ,L     ,A     ){
 if(L.device===A.device)return o;
 if(L.device==='brake'){o.hi=Object.assign({},o.hi,{amp:o.hi.amp*1.25});o.shock=Object.assign({},o.shock,{amp:o.shock.amp*1.1});}
 else if(L.device==='compensator')o.hi=Object.assign({},o.hi,{amp:o.hi.amp*1.1});
 else if(L.device==='booster')o.shock=Object.assign({},o.shock,{amp:o.shock.amp*1.05});
 return o;
}
/* A suppressor. The gas is let out of a can of baffles instead of all at once at the muzzle: the shock and the spit are
   25 dB down (EST, the band published for a rifle can), the blast's band lower and slower, the thump less; the can's
   own tube rings. The action is as loud as it ever was, beside a blast that is not: the take is made as loud as its
   blast, so the action is raised in it (3.2 times, EST) to stand well up beside the cough (its share is measured in
   the UPDATE). The level is the soundscape's: 24 dB off the report (stealth.js). */
const CAN={blast:pw(10,-25/20),body:.72,bodyTau:1.4,q:1.2,sub:.7,subF:.85,ring:[[1350,.006,.16],[2900,.004,.08]],tail:.6,sat:.7,bright:.55,mech:3.2};
function canOf(P     ,L     ){
 const b=L?L.bore/5.56:1,o=Object.assign({},P);
 o.label=(P.label||'')+', suppressed';
 o.shock={T:P.shock.T,amp:P.shock.amp*CAN.blast};
 o.hi={f:P.hi.f,tau:P.hi.tau,amp:P.hi.amp*CAN.blast};
 o.body={f:P.body.f*CAN.body,q:P.body.q*CAN.q,tau:P.body.tau*CAN.bodyTau,amp:P.body.amp};
 o.sub=Object.assign({},P.sub,{f:P.sub.f*CAN.subF,amp:P.sub.amp*CAN.sub});
 o.modes=P.modes.concat(CAN.ring.map(m=>[m[0]*pw(b,-.3),m[1],m[2]]));
 o.tail=Object.assign({},P.tail,{amp:P.tail.amp*CAN.tail});
 o.sat=Math.max(1.3,P.sat-CAN.sat);o.bright=P.bright*CAN.bright;o.gap=null;
 if(P.mech)o.mech=Object.assign({},P.mech,{amp:P.mech.amp*CAN.mech});
 return o;
}
/* The report of a load: {preset, anchor, fam, L (dB at a metre), dir (its pattern)}. `anchorKey` to force an anchor. */
function gunReport(load     ,anchorKey      ){
 if(!load)return null;
 const fam=famOf(load);
 if(fam==='pistol'){
  const A=RD.of('m9',null),act=PISTOL_ACTION[load.action]||(load.mass>=14?'heavy':'slide');
  let o=G.pistolReport({label:load.label||load.cal,caliber:load.cal,charge:load.charge,barrel:load.barrel/25.4,bore:load.bore,mpa:load.mpa,action:act});
  /* a submachine gun's own bolt, not a slide: the MP5's rollers, the Thompson's heavy open bolt */
  if(!PISTOL_ACTION[load.action]&&ACTION[load.action]){o.mech=mechAt(ACTION[load.action],load.charge);o.dur=Math.max(o.dur,o.mech.t+7*o.mech.tau+.03);}
  if(load.device==='suppressor')o=canOf(o,load);
  return{preset:o,anchor:'m9_9mm',fam,L:levelFrom(154,blastIndex(load)/blastIndex(A))-(load.device==='suppressor'?24:0),dir:dirOf(load)};
 }
 const k=anchorKey||anchorFor(load);if(!k)return null;
 const A=RD.of(ANCHOR[k].gun,null),P=anchorPreset(k);
 let o=scaleFrom(P,A,load);
 o=actionOf(o,P,A,load,k);
 o=deviceOf(o,load,A);
 if(load.device==='suppressor')o=canOf(o,load);
 return{preset:o,anchor:k,fam,L:levelFrom(anchorLevel(k),blastIndex(load)/blastIndex(A))-(load.device==='suppressor'?24:0),dir:dirOf(load)};
}
/* ---- the level, and how far it carries -------------------------------------------------------------------------- */
const peaks=()=>SIM&&SIM.soundLevelModel&&SIM.soundLevelModel.peaks||{};
/* An anchor's level: the soundscape's own figure (the same table as sound-level.js's peaks), else its own EST, else from
   its load by the fit through the soundscape's figures (168 + 10·log10 of the blast index: within 2 dB of each). */
function anchorLevel(k     ){const v=peaks()[k];if(Number.isFinite(v))return v;if(ANCHOR[k]&&ANCHOR[k].L)return ANCHOR[k].L;const a=RD.of(ANCHOR[k].gun,null);return 168+10*Math.log10(blastIndex(a));}
/* The blast's energy goes as the blast index: ten decibels a decade of it, from the anchor's level. */
function levelFrom(LA     ,ratio     ){return LA+10*Math.log10(Math.max(1e-6,ratio));}
/* 18 m for a 157 dB carbine, the curve gunaudio.js's propagation draws (ref/(ref+d)), scaled by the level. */
const reference=(L     )=>18*pw(10,(L-157)/20);

/* ---- the muzzle's pattern ----------------------------------------------------------------------------------------- */
/* θ between the shot's line and the line to the ear (0 in front). A rifle's blast is thrown forward: −10 dB straight
   behind (EST, the band published for small arms' muzzle blast), as (1 − cos θ)/2, and the air's cutoff halved there.
   That cutoff sits at 13 kHz at fifty metres, over nearly all of a report, so by itself it is not heard; what the
   muzzle beams forward is the shock and the spit, the band above 2 kHz, and behind the gun that band is a further 6 dB
   down (`shelf`, EST): in front the report is harder and brighter. A suppressor's is rounder (−4 dB, a quarter off the
   cutoff, 2 dB off the top). A brake's ports throw a lobe back and to the sides, at 120-150°, 3 dB over the front at
   135° and as bright (EST). A recoilless rifle's venturi and a rocket's open tube blow as hard behind as in front,
   least at the side (−6 dB at 90°, EST). Returns {dL, cut, shelf}. */
const PATTERN     ={
 rifle:{k:10,cut:.5,shelf:6},can:{k:4,cut:.25,shelf:2},
 brake:{k:10,cut:.5,shelf:6,lobe:{at:135*Math.PI/180,w:22*Math.PI/180,top:3}},
 rear:{side:6}
};
function dirOf(L     ){return L.device==='suppressor'?'can':L.device==='brake'?'brake':L.device==='venturi'||L.device==='open-tube'?'rear':'rifle';}
function pattern(theta     ,kind     ){
 const c=Math.cos(theta),back=(1-c)/2;
 if(kind==='rear'){return{dL:-PATTERN.rear.side*(1-c*c),cut:1,shelf:0};}
 const K=PATTERN[kind]||PATTERN.rifle;let dL=-K.k*back,cut=1-K.cut*back,shelf=-K.shelf*back;
 if(K.lobe){const g=Math.exp(-pw((theta-K.lobe.at)/K.lobe.w,2)),top=K.lobe.top+K.k*(1-Math.cos(K.lobe.at))/2;dL+=top*g;cut=1-K.cut*back*(1-g);shelf*=1-g;}
 return{dL,cut,shelf};
}

/* ---- the keys ------------------------------------------------------------------------------------------------------- */
/* One key a gun, one a nature of a gun that fires several, and its suppressed one when somebody carries it so: the
   anchors' and the guns' own keep their names (m4a1_556 ...), the rest are g_<weaponId>[.<nature>][~can], registered
   into the presets as pistols.js's handguns are, so they go to the worker with each request. */
const REG=new Map();             // key -> {L, dir, anchor, fam, preset}
const KEY=new Map();             // weaponId|nature|can -> key
function register(key     ,r     ){REG.set(key,r);if(G&&r.preset&&!G.PRESETS[key])G.PRESETS[key]=r.preset;return key;}
/* The gun's own key, unsuppressed: an anchor's or a gun's own preset where it has one, else its report from its load. */
function baseKey(id     ,nature     ,W     ,L     ){
 const own=OWN[id]||(W.pistol&&W.sound&&G.PRESETS[W.sound]?W.sound:null);
 if(own){if(!REG.has(own))register(own,{L:Number.isFinite(peaks()[own])?peaks()[own]:L?gunReport(L) .L:154,dir:L?dirOf(L):'rifle',anchor:own,fam:L?famOf(L):'pistol',preset:null});return own;}
 if(!L)return null;
 /* the gun whose load an anchor is, firing its default round, is the anchor */
 for(const k in ANCHOR)if(ANCHOR[k].gun===id&&!ANCHOR[k].preset&&!L.scaled&&G.PRESETS[k]){
  if(!REG.has(k))register(k,{L:anchorLevel(k),dir:dirOf(L),anchor:k,fam:famOf(L),preset:null});return k;}
 const key='g_'+id+(nature?'.'+nature:'');
 if(!REG.has(key)){const r=gunReport(L,L.scaled?anchorFor(loadOf(id,null)):null);if(!r)return null;register(key,r);}
 return key;
}
function keyFor(id     ,nature     ,can     ){
 id=ALIAS[id]||id;
 const W=SIM&&SIM.weaponProfiles&&SIM.weaponProfiles[id];if(!W||!G)return null;
 /* a gun with natures fires one: the one called for, else the one it falls back to (weapons.js defaultNature) */
 if(W.natures&&!(nature&&W.natures[nature]))nature=W.natures.he?'he':Object.keys(W.natures)[0];
 if(!W.natures)nature=null;
 const tag=id+'|'+(nature||'')+'|'+(can?1:0);
 if(KEY.has(tag))return KEY.get(tag);
 const L=loadOf(id,nature);
 let key=baseKey(id,nature,W,L);
 /* the same gun through a can: the gun's own report made over (canOf), its level 24 dB down */
 if(key&&can&&!(L&&L.device==='suppressor')){
  const ck='g_'+id+(nature?'.'+nature:'')+'~can',b=REG.get(key);
  if(!REG.has(ck))register(ck,{preset:canOf(G.PRESETS[key],L),L:(b?b.L:157)-24,dir:'can',anchor:b?b.anchor:key,fam:b?b.fam:'rifle'});
  key=ck;
 }
 /* (The blast) what its reload is made of (gunaudio.js renderReload): how the battle says it works (guns.ts S.gunAction),
    what it feeds from, and its own reload time, on its preset, so the worker that renders it has them too */
 if(key&&G.PRESETS[key]&&!G.PRESETS[key].reload){const A=SIM.gunAction?SIM.gunAction(id):null;
  if(A||FEED[id]==='links')G.PRESETS[key].reload={kind:A?A.kind:null,feed:FEED[id]||null,T:W.reload||null};}
 KEY.set(tag,key);
 return key;
}
/* A key's level: the soundscape's table or the handgun's own (pistols.js puts it there), else the load's. */
function levelOfKey(key     ,L     ){const v=peaks()[key];if(Number.isFinite(v))return v;const r=REG.get(key);if(r)return r.L;return L?gunReport(L) .L:157;}
/* Every gun, and every nature, now, so the first shot of each finds its preset made (its takes are the worker's). */
function registerAll(){
 const W=SIM&&SIM.weaponProfiles||{};let n=0;
 for(const id in W){if(keyFor(id,null,false))n++;const N=W[id].natures;if(N)for(const k in N)if(keyFor(id,k,false))n++;}
 return n;
}

/* ---- in the page: the record, the override, the shapers ------------------------------------------------------ */
const ST={shots:0,mapped:0,kept:0,dropped:0,pops:0,reloads:0,cans:0,shaped:0};
const API     ={gunReport,loadOf,keyFor,levelOfKey,reference,pattern,dirOf,famOf,anchorFor,canOf,registerAll,ANCHOR,ACTION,FEED,ALIAS,OWN,REG,KEY,stats:ST,
 presets:{ROCKET,RECOILLESS,HIGHLOW},PATTERN,CAN};
root.CinderReport=API;
if(G&&RD&&SIM)registerAll();

const T=root.CinderTap;
const SHOTS=new Set(['rifle','mg','cannon','rocket']);
const LAST=new Map();let lastSim     =null;          // a man's last shot, battle seconds (the cold can's first round)
const POP={after:20,dB:4};
/* The sound in hand: what the tap's record says of it, for the Player's shot or reload that follows in the same call. */
const NOW     ={type:null,p:null,key:null,L:157,dir:'rifle',b:null,zs:null,pop:0,can:false,newCan:false};
/* the man behind a sound sent with no man in it (the stronghold's stray shot: his place and his gun) */
function holderOf(raw     ,s     ){
 if(!raw)return null;
 if(raw.id!=null)return raw;                   // a man, a vehicle or a mount: the thing itself
 const U=s&&s.units;if(!U)return null;
 for(let i=0;i<U.length;i++){const u=U[i];if(u.x===raw.x&&u.y===raw.y&&u.weaponId===raw.weaponId)return u;}
 return null;
}
/* Where the muzzle is: a mount's or a vehicle's gun at its own height, a man's by how he lies or kneels (casings.js). */
function muzzleZ(u     ){return!u?1.15:u.mountShooter?(u.muzzleZ||2.4):u.vehicle?(u.muzzleZ||2):u.posture==='prone'?.3:u.posture==='crouch'?.85:1.15;}
/* The shot's line: a mount's bearing, a turret's, a man's facing in the call (the shot's own line), the payload's. */
function lineOf(p     ,raw     ,u     ){
 const a=u&&u.mountShooter?u.bearing:u&&u.vehicle?(u.turretAngle??u.angle):p.angle!=null?p.angle:raw&&raw.angle!=null?raw.angle:null;
 return Number.isFinite(a)?a:null;
}
function hearIt(type     ,p     ,raw     ,t     ,s     ){
 NOW.p=null;
 if(!p||(!SHOTS.has(type)&&type!=='reload'))return;
 const id=p.weaponId||raw&&raw.weaponId;if(!id)return;
 if(s!==lastSim){lastSim=s;LAST.clear();}
 const u=holderOf(raw,s),can=!!(p.suppressed||u&&u.suppressor);
 const W=SIM.weaponProfiles[ALIAS[id]||id],key=keyFor(id,u&&u.vehicle&&W&&W.natures?u.nature:null,can);if(!key)return;
 const r=REG.get(key)||{};
 NOW.type=type;NOW.p=p;NOW.key=key;NOW.L=levelOfKey(key,null);NOW.dir=r.dir||'rifle';NOW.can=can||r.dir==='can';NOW.newCan=NOW.can&&!p.suppressed;NOW.pop=0;NOW.b=null;NOW.zs=null;
 if(type==='reload')return;
 /* the height the report is heard from: on the page's own copy of the sound, which soundscape.js places by */
 const ground=s&&s.heightAt?s.heightAt(p.x,p.y)||0:0;
 p.z=NOW.zs=ground+muzzleZ(u);
 NOW.b=lineOf(p,raw,u);
 /* a can that has stood cold more than twenty seconds: the first round burns the air in it (EST +4 dB) */
 if(NOW.can&&u&&u.id!=null){const was=LAST.get(u.id);if(!(t-was<=POP.after)){NOW.pop=POP.dB;ST.pops++;}LAST.set(u.id,t);}
 else if(u&&u.id!=null)LAST.set(u.id,t);
}
/* Whether the Player's call is for the sound in hand: soundscape.js places it from the same payload (dx is the
   listener's x less the sound's, the same subtraction), so a call from anywhere else is let through as it was. */
function inHand(opt     ,type     ){
 const p     =NOW.p;if(!p||!opt||!opt.listener)return false;
 if((type==='reload')!==(NOW.type==='reload'))return false;
 return opt.dx===opt.listener.x-p.x&&opt.dy===opt.listener.y-p.y;
}
const smooth=(v     )=>{const t=clamp(v,0,1);return t*t*(3-2*t);};
/* soundscape.js's hush for a can it knows of: the voice at 0.8 and its room at half (its shot branch, inside and out).
   In 7.0.13 that was the whole of a can on playback; now the can's 24 dB is in its level, its carry and its own take,
   so the hush is taken back off and the can is heard once. wet2, the second space's send, it never hushed. */
const HUSH={volume:.8,wet:.5};
/* The shot as the soundscape placed it, made the gun's own: its key, its level at the ear (the soundscape placed it by
   the level of the report it used to play), how far it carries, its pattern towards the ear, a cold can's pop. */
function shotOver(           args     ,next     ){
 const key=args[0];let opt=args[1];ST.shots++;
 if(!inHand(opt,'shot')){ST.kept++;return next(key,opt);}
 addShapers(this);
 const SS=root.CinderSoundscape,LV=SS&&SS.levels||{},LI=SS&&SS.listening||{fadeFrom:-3,fadeTo:9};
 /* the level soundscape.js placed it by (its table by the old key, else the kind's), and the gun's own, a can's 24 dB
    already off it */
 const hushed=!!NOW.p .suppressed;
 if(hushed)opt=Object.assign({},opt,{volume:(opt.volume==null?1:opt.volume)/HUSH.volume,wet:(opt.wet==null?1:opt.wet)/HUSH.wet});
 const Lold=(Number.isFinite(peaks()[key])?peaks()[key]:LV[NOW.type]||157)-(hushed?24:0);
 const Lnew=NOW.L,dL=Lnew+NOW.pop-Lold,o=Object.assign({},opt);
 if(Number.isFinite(opt.db)){
  o.db=opt.db+dL;
  const a=smooth((o.db-opt.floor-LI.fadeFrom)/(LI.fadeTo-LI.fadeFrom));
  if(a<.02){ST.dropped++;return null;}
  if(opt.audible>0)o.volume=(opt.volume==null?1:opt.volume)*a/opt.audible;o.audible=a;
 }
 if(NOW.pop)o.volume=(o.volume==null?1:o.volume)*pw(10,NOW.pop/20);
 o.reference=reference(Lnew);
 if(NOW.b!=null){
  const L=opt.listener,dx=opt.dx,dy=opt.dy,dz=(L.z||0)-(NOW.zs||0),h=Math.hypot(dx,dy),d=Math.hypot(h,dz)||1;
  const cos=h>1e-6?(Math.cos(NOW.b)*dx+Math.sin(NOW.b)*dy)/d:0,theta=Math.acos(clamp(cos,-1,1));
  o.report=pattern(theta,NOW.dir);o.report.theta=theta;
 }
 /* gunaudio.js feeds a voice's reverberation from after the voice's own gain and its shapers (play: pan into send), so
    the room answers the gun's level and carry once, as they are set here. Its pattern towards the ear is not the room's,
    though: what a room returns is the power the gun sends every way, not the line to the ear, so the pattern is given
    back to the send. (Before Reverb 7.33 the send was scaled by the distance's gain and the volume again, and this
    gave those back as well.) */
 const back=o.report?pw(10,-o.report.dL/20):1;
 o.wet=(opt.wet==null?1:opt.wet)*back;if(opt.wet2!=null)o.wet2=opt.wet2*back;
 /* a can the battle did not tell the soundscape of (the stronghold's holder): its 24 dB is in its level, its carry and
    its take, as every other can's now is, so nothing more is taken off */
 if(NOW.newCan)ST.cans++;
 ST.mapped++;
 return next(NOW.key,o);
}
/* A reload was made from two things alone, whether the gun feeds from a belt and whether it is a revolver, with a seed
   that is not the key's (gunaudio.js renderReload): every gun's own key would have made the same takes over again, to
   the bit, so a reload played one key a kind: a revolver its own, a belt (or a big gun's case) the M240's, anything else
   the carbine's. (The blast) a gun the battle says how it works (its action, its feed, its reload time: `reload` on its
   preset, keyFor) is made from those and its own receiver, and plays its own; the rest as before. A can changes the
   shot, not the magazine. */
const STAND_KEY='m4a1_556';      // sound-worker.js's stand-in, made on the page before anything else
/* (The blast) a gun whose reload its own action makes (renderReload, `reload` on its preset) plays its own; the rest one
   a kind, as before */
function reloadKey(key     ){const P=G&&G.PRESETS[key];return!P?key:P.revolver||P.reload?key:P.links?'m240b_762':STAND_KEY;}
function reloadOver(args     ,next     ){
 const key=args[0],opt=args[1];
 if(!inHand(opt,'reload'))return next(key,opt);
 ST.reloads++;
 return next(reloadKey(NOW.key),opt);
}
/* The pattern on the voice: the air's cutoff lowered behind (a second lowpass after the distance's own, at its cutoff
   times the pattern's), the top shelved down, and the level. Three shapers of one node each, so the Player disconnects
   all of them when the voice ends; none is made where the pattern asks for nothing. */
function cutShaper(ctx     ,opt     ,prop     ){
 const R=opt.report;if(!R||!(R.cut<.98))return null;
 const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(200,prop.cutoff*R.cut);f.Q.value=.7;
 return f;
}
function shelfShaper(ctx     ,opt     ){
 const R=opt.report;if(!R||!(R.shelf<-.1))return null;
 const f=ctx.createBiquadFilter();f.type='highshelf';f.frequency.value=2000;f.gain.value=R.shelf;
 return f;
}
function levelShaper(ctx     ,opt     ){
 const R=opt.report;if(!R||!(Math.abs(R.dL)>.05))return null;
 const g=ctx.createGain();g.gain.value=pw(10,R.dL/20);ST.shaped++;
 return g;
}
/* gunaudio.js connects the chain to what a shaper hands back only through the shaper (tail.connect is its own): each
   takes the chain's last node and connects it in */
function wrapShaper(fn     ){return function(ctx     ,opt     ,prop     ,tail     ,at     ){const n=fn(ctx,opt,prop);if(n){tail.connect(n);return n;}return null;};}
const SHAPERS=[wrapShaper(cutShaper),wrapShaper(shelfShaper),wrapShaper(levelShaper)];
function addShapers(pl     ){if(!pl||pl.__report||!pl.shapers)return;pl.__report=true;for(const s of SHAPERS)pl.shapers.push(s);}
API.addShapers=addShapers;API.now=NOW;API.hearIt=hearIt;API.shotOver=shotOver;

/* What a battle fields: the stand-in and each gun's own key (and its can's when the man carries one), so the worker
   makes them when the battle is made. Not the keys the profiles name: those are borrowed reports nothing plays now. A
   gun with no report of its own is played by its profile's, as before. */
function fieldedKeys(s     ){
 const W=SIM.weaponProfiles||{},C=SIM.vehicleClasses||{},keys=new Set([STAND_KEY]);
 const add=(id     ,nature     ,can     )=>{const k=keyFor(id,nature,can);if(k)keys.add(k);else if(W[id]&&W[id].sound)keys.add(W[id].sound);};
 for(const u of s&&s.units||[]){if(u.weaponId)add(u.weaponId,null,!!u.suppressor);if(u.sidearm&&u.sidearm.weaponId)add(u.sidearm.weaponId,null,false);}
 for(const v of s&&s.vehicles||[]){const c=C[v.vehicleClass];if(!c)continue;
  for(const g of c.guns||[]){const N=W[g]&&W[g].natures;if(N)for(const n in N)add(g,n,false);else add(g,null,false);}
  for(const m of c.mounts||[])add(m.gun,null,false);}
 return keys;
}
/* the reloads those shots are heard with, one a kind */
const reloadKeys=(shots     )=>new Set([...shots].map(reloadKey));
API.fieldedKeys=fieldedKeys;API.reloadKey=reloadKey;API.reloadKeys=reloadKeys;

if(T&&T.onSound&&T.override&&G&&SIM&&RD){
 T.onSound(hearIt);
 T.override('shot','report',shotOver,50);
 T.override('reload','report',reloadOver,50);
 const SW=root.CinderSoundWorker;
 if(SW&&typeof SW.fielded==='function'&&typeof SW.primeBattle==='function'&&typeof SW.want==='function'){
  SW.fielded=fieldedKeys;
  /* sound-worker.js's priming asks a shot and a reload of every key fielded names; here the shots are asked a key
     and the reloads a kind, and the rest of its priming (the impact, the blast, the slap, the stand-ins, the places)
     is its own, run with nothing fielded */
  const basePrime=SW.primeBattle;
  SW.primeBattle=function(pl     ,s     ){
   if(!pl||SW.sync||!SW.start())return basePrime.call(this,pl,s);
   const shots=fieldedKeys(s),F=SW.fielded;let n,m=0;
   SW.fielded=()=>[];
   try{n=basePrime.call(this,pl,s);}finally{SW.fielded=F;}
   const ask=(k     ,kind     )=>{if(!pl.cache.has(kind+':'+k+':')){SW.want(pl,k,kind);m++;}};
   for(const k of shots)ask(k,'shot');
   for(const k of reloadKeys(shots))ask(k,'reload');
   if(SW.stats)SW.stats.primed+=m;
   return n+m;
  };
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
