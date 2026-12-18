/* GENERATED from src/melee-steel.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Steel (Steel 6.6; melee.md §7 "M2 Steel", the medieval brief MEDIEVAL.md §3). Under S.meleeSteelModel with
   S.meleeModel: off, every wrapper here hands straight to what it wraps and nothing is chosen.

   THE OBJECTS. The swords, daggers, polearms and shields of c. 1350-1450 and the tools a village fights with, laid out in
   melee-arms.js's table (S.meleeObjectBuild: parts along the length, so the balance, the inertia about the hands and the
   centre of percussion are worked out, never given a "damage"). The figures are as surviving pieces are commonly measured
   (Oakeshott's types, the Royal Armouries' and the Met's, as recalled: EST, and marked so in each row's src).

   WAYS OF HOLDING. A weapon is not one thing. A longsword can be held by its grip and cut, held with the left hand on the
   middle of the blade and thrust like a short spear (half-swording), or turned round and held by the blade to strike with
   the cross like a hammer (the murder stroke); a poleaxe has an axe, a hammer and a spike; a spear can be choked up for a
   press. Each way is its own row in the table (the same parts, the hands somewhere else, a different face striking), so
   everything downstream (the time a blow takes, its speed, its reach, the arc it needs, the wound it makes, the drawing)
   follows from where the hands are. Changing grip takes time, and a man changing it is not striking.

   CHOOSING. A man who knows more than one way weighs them as he goes: he imagines each blow against what he can see the
   other wearing (melee-contact.js's own wound mechanism, run on the object and the cover he believes in, drawing no dice),
   times his chance of putting it where he means to (his own aim's spread against the size of the gap he aims for), times
   the room he has to make it (the arc check), and takes the most harm he expects, with an error his skill narrows. What
   should come out of that, none of it written here: against plate a cut does nothing, so a man taught to fight in
   harness shortens his grip and thrusts for the armpit, the groin and the eye-slit, or turns his sword round and hammers;
   a man never taught keeps cutting. Against the infected in a crowd he thrusts for the eye where there is no room to
   swing. Who knows what is the record (p.cqc.harness: armoured fencing; stick and bayonet for the staff weapons).

   ROOM TO SWING (6.5.1's open note). A man whose swing has no room (a wall, a ceiling, a friend at his shoulder) asked
   again every step and did nothing else. Now he reads it: a point is thrust; with no point, a trained man takes half a
   pace back out of the press (melee-men.js's step), and an untrained one goes on trying, as untrained men do.

   THE CONTRACT
   S.meleeSteelModel = {on, n, stats}; S.meleeRoomModel = {on} (the room read, which touches battles)
   S.meleeWays[key] = [way keys]   the first is the plain grip; each way is an S.meleeObjects key ('longsword~half')
   S.meleeWayOf[way] = {base, how ('grip'|'half'|'murder'|'hammer'|'spike'|'short'), tech, change (s), know {comp, at}}
   P.msWayFor(u, v) -> way key | null    his choice now (and the change under way); P.meleeObjOf answers with it
   S.meleeRungs 'tech' (u, {key, target, d, fear}) -> tech | null   (melee-contact.js techFor asks it first)
   u._msWay {base, key, ready (t)}; u._aimAt {part, lat, dz} the aim mcStrike lays on the part (a gap; Harness 6.8: and
   plan {f, s} on a man lying). The cover he imagines is harness.js's stack (S.harnessStackOf: the plate's steel and what
   is under it, the pieces he can see hanging or gone) and the gaps their size as harness.js gives it */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true});
const ST=S.meleeSteelModel||(S.meleeSteelModel={on:true});
const RM=S.meleeRoomModel||(S.meleeRoomModel={on:true});
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])
 for(const n of ['meleeSteelModel','meleeRoomModel'])if(!L.includes(n))L.push(n);
const on=()=>MM.on===true&&ST.on===true;
const roomOn=()=>MM.on===true&&RM.on===true;
const OBJ=S.meleeObjects||(S.meleeObjects={});
const SALT=0x53544c36;

/* ---- the objects ------------------------------------------------------------------------------------------------- */
const DEF=[
 {key:'armingsword',name:'Arming sword (one hand, c. 1350-1450)',kind:'blade',hands:1,L:.93,grip:.11,hitAt:.72,
  parts:[[.22,.02,0],[.08,.085,.11],[.12,.155,0],[.68,.45,.78]],
  edge:{sharp:.85,angle:30,len:.7,curve:0,bevel:'convex',back:0},point:{sharp:.85,angle:28,blade:.78,width:.035,thick:.006},
  blunt:{area:4,face:'round'},material:{kind:'hardened and tempered steel',hard:50,tang:'full',yield:450,brittle:.05},
  stiff:3000,forte:.3,guard:{cross:.1,hilt:'cross'},
  shape:{w0:.05,w1:.033,section:'diamond',edges:2,drop:.5,clip:.07,belly:.12,bow:0,fuller:[.02,.3],finish:'satin',grip:'leather',src:'EST: Oakeshott XIV-XVIII as commonly measured (as recalled): 5 cm at the cross tapering to a broad point, 3.5 cm wide a hand from its end (as the stab\'s width, point.width), a diamond section with a fuller in its first third; a leather-bound grip and a wheel pommel'},
  src:'EST: Oakeshott types XIV-XVIII as commonly measured (as recalled): 0.9-1.0 m, 1.0-1.2 kg, the balance 10-15 cm before the cross; the pommel strikes'},
 {key:'longsword',name:'Longsword (hand-and-a-half, c. 1400)',kind:'blade',hands:2,L:1.2,grip:.24,hitAt:.95,
  parts:[[.3,.025,0],[.12,.15,.24],[.16,.29,0],[.87,.66,.9]],grips:[{at:.04,len:.1},{at:.24,len:.1}],
  edge:{sharp:.85,angle:30,len:.85,curve:0,bevel:'convex',back:0},point:{sharp:.9,angle:22,blade:.9,width:.03,thick:.008},
  blunt:{area:5,face:'round'},material:{kind:'hardened and tempered steel',hard:52,tang:'full',yield:600,brittle:.05},
  stiff:4500,forte:.4,guard:{cross:.13,hilt:'cross'},
  shape:{w0:.045,w1:.029,section:'diamond',edges:2,drop:.5,clip:.08,belly:.1,bow:0,fuller:null,finish:'satin',grip:'leather',src:'EST: Oakeshott XV-XVIIIa as commonly measured (as recalled): 4.5 cm at the cross to 3 cm a hand from the point (point.width), a stiff diamond section'},
  src:'EST: Oakeshott XV-XVIIIa longswords as commonly measured (as recalled): 1.1-1.3 m, 1.3-1.6 kg, the balance a hand before the cross; a stiff diamond section for the thrust'},
 {key:'messer',name:'Langes Messer (single edge, c. 1450)',kind:'blade',hands:1,L:.95,grip:.12,hitAt:.74,
  parts:[[.12,.03,0],[.12,.08,.14],[.1,.16,0],[.86,.5,.78]],
  edge:{sharp:.8,angle:30,len:.7,curve:.02,bevel:'convex',back:1},point:{sharp:.7,angle:35,blade:.78,width:.04,thick:.006},
  blunt:{area:4,face:'round'},material:{kind:'hardened and tempered steel',hard:50,tang:'full',yield:450,brittle:.05},
  stiff:2800,forte:.28,guard:{cross:.09,hilt:'cross'},
  shape:{w0:.035,w1:.04,section:'flat',edges:1,drop:.3,clip:.2,belly:.2,bow:1,fuller:null,finish:'satin',grip:'wood',src:'EST: the long knife as commonly measured (as recalled): single-edged, widening toward its point, a false edge on its back near the point, a slight curve; wooden grip scales'},
  src:'EST: the long knife of the 15th century as commonly measured (as recalled): 0.9-1.1 m, 1.0-1.4 kg, single-edged and heavier toward the tip, a chopper'},
 {key:'rondel',name:'Rondel dagger',kind:'knife',hands:1,L:.42,grip:.07,hitAt:.38,
  parts:[[.2,.07,.14],[.18,.27,.28]],guard:{cross:.035,hilt:'rondel'},
  edge:null,point:{sharp:.9,angle:18,blade:.28,width:.018,thick:.012},
  blunt:{area:3,face:'round'},material:{kind:'hardened steel, a stiff triangular blade',hard:50,tang:'full',yield:120,brittle:.1},
  shape:{w0:.018,w1:.014,section:'diamond',edges:0,drop:.5,clip:.2,belly:.2,bow:0,fuller:null,finish:'satin',grip:'wood',src:'EST: a stiff square-sectioned spike with hardly an edge, drawn as its diamond'},
  src:'EST: 15th-century rondel daggers as commonly measured (as recalled): 35-50 cm, 0.3-0.5 kg; a stiff square or triangular blade made for mail and the gaps, hardly an edge'},
 {key:'spear',name:'Spear (2.4 m, ash)',kind:'polearm',hands:2,L:2.4,grip:1.3,hitAt:2.34,
  parts:[[1.55,1.1,2.15],[.3,2.27,.25]],grips:[{at:.6,len:.1},{at:1.3,len:.1}],
  edge:{sharp:.6,angle:35,len:.2,curve:0,bevel:'V',back:0},point:{sharp:.85,angle:30,blade:.25,width:.04,thick:.008},
  blunt:{area:6,face:'round'},material:{kind:'steel head socketed on ash',hard:40,tang:'socket',yield:300,brittle:.05},
  shape:{w0:.024,w1:.045,section:'diamond',edges:2,drop:.5,clip:.55,belly:.45,bow:0,fuller:null,finish:'satin',grip:'wood',src:'EST: a socketed leaf head as commonly found (as recalled): widest a little past its middle, a diamond section'},
  src:'EST: infantry spears c. 1300-1450 (as recalled): 2-2.5 m of ash, a socketed leaf head 20-30 cm, 1.5-2.2 kg; held a third of the way from the butt and at its middle'},
 {key:'poleaxe',name:'Poleaxe (axe, hammer and spike)',kind:'axe',hands:2,L:1.75,grip:1.05,hitAt:1.62,
  parts:[[1.3,.85,1.6],[1.2,1.6,0]],grips:[{at:.45,len:.1},{at:1.05,len:.1}],
  edge:{sharp:.55,angle:35,len:.1,curve:.01,bevel:'convex',back:0},point:{sharp:.6,angle:35,blade:.12,width:.025,thick:.015},
  blunt:{area:3,face:'flat'},material:{kind:'forged steel head on ash, with langets',hard:45,tang:'socket',yield:700,brittle:.03},
  src:'EST: 15th-century poleaxes (Royal Armouries, as recalled): 1.5-2 m, 2-3 kg; an axe blade or a hammer each side of the head, a spike on top, steel langets down the haft'},
 {key:'halberd',name:'Halberd (2 m)',kind:'axe',hands:2,L:2.0,grip:1.2,hitAt:1.85,
  parts:[[1.6,.95,1.85],[1.2,1.85,0]],grips:[{at:.5,len:.1},{at:1.2,len:.1}],
  edge:{sharp:.55,angle:35,len:.2,curve:.02,bevel:'convex',back:0},point:{sharp:.65,angle:30,blade:.2,width:.03,thick:.01},
  blunt:{area:1.5,face:'pick'},material:{kind:'forged steel head on ash',hard:45,tang:'socket',yield:650,brittle:.03},
  src:'EST: Swiss halberds c. 1450-1500 (as recalled): 1.8-2.1 m, 2.5-3.2 kg; the axe, a top spike, a hook behind'},
 {key:'mace',name:'Flanged mace',kind:'hammer',hands:1,L:.6,grip:.1,hitAt:.55,
  parts:[[.45,.25,.5],[.8,.55,0]],edge:null,point:null,blunt:{area:2.5,face:'edge'},
  material:{kind:'steel, a flanged head',hard:40,tang:'one-piece',yield:800,brittle:.02},
  src:'EST: flanged maces c. 1450 (as recalled): 0.5-0.7 m, 1.0-1.6 kg; the flanges put the blow on a few square centimetres, to bite into plate'},
 {key:'warhammer',name:'War hammer (hammer and beak)',kind:'hammer',hands:1,L:.6,grip:.1,hitAt:.56,
  parts:[[.4,.27,.5],[.55,.56,0]],edge:null,point:null,blunt:{area:4,face:'flat'},
  material:{kind:'forged steel head on a steel-strapped haft',hard:45,tang:'eye',yield:700,brittle:.02},
  src:'EST: the horseman\'s hammer (15th century, as recalled): 0.5-0.7 m, 0.8-1.2 kg; a toothed face and a beak'},
 {key:'staff',name:'Quarterstaff (ash, 2.1 m)',kind:'club',hands:2,L:2.1,grip:1.05,hitAt:2.0,
  parts:[[1.6,1.05,2.1]],grips:[{at:.5,len:.1},{at:1.05,len:.1}],edge:null,point:null,blunt:{area:6,face:'round'},
  material:{kind:'ash',hard:null,tang:'one-piece',yield:300,brittle:.15},
  src:'EST: a staff of 2-2.4 m and 1.4-1.8 kg (Silver, 1599: as long as a man can reach with his arm up and a little more, as recalled)'},
 {key:'pitchfork',name:'Pitchfork (two tines)',kind:'polearm',hands:2,L:1.7,grip:.9,hitAt:1.68,
  parts:[[1.0,.75,1.45],[.6,1.55,.3]],grips:[{at:.3,len:.1},{at:.9,len:.1}],
  edge:null,point:{sharp:.6,angle:25,blade:.25,width:.012,thick:.008},blunt:{area:6,face:'round'},
  material:{kind:'forged iron tines on ash',hard:30,tang:'socket',yield:150,brittle:.05},
  src:'EST: a hay fork, 1.5-1.8 m, 1.3-1.8 kg (as recalled); the tines bend before they break'},
 {key:'bill',name:'Bill (hedging bill on a 2 m pole)',kind:'axe',hands:2,L:2.0,grip:1.2,hitAt:1.88,
  parts:[[1.5,.95,1.8],[.9,1.88,0]],grips:[{at:.5,len:.1},{at:1.2,len:.1}],
  edge:{sharp:.6,angle:32,len:.22,curve:.04,bevel:'V',back:0},point:{sharp:.5,angle:40,blade:.12,width:.03,thick:.01},
  blunt:null,material:{kind:'forged iron blade on ash',hard:35,tang:'socket',yield:450,brittle:.05},
  src:'EST: the English bill (15th century, as recalled): a hedging blade on a 1.8-2.1 m pole, 2-2.6 kg; the countryman\'s weapon'},
 /* training: a waster (oak) and a blunt steel feder; no edge, a broad tip; they still break bones */
 {key:'waster',name:'Waster (oak longsword)',kind:'blade',hands:2,L:1.2,grip:.24,hitAt:.95,
  parts:[[.3,.1,.26],[.75,.66,.9]],grips:[{at:.04,len:.1},{at:.24,len:.1}],edge:null,
  point:{sharp:.05,angle:90,blade:.01,width:.03,thick:.025},blunt:{area:6,face:'edge'},
  material:{kind:'oak',hard:null,tang:'one-piece',yield:200,brittle:.45},stiff:6000,forte:.4,guard:{cross:.1,hilt:'cross'},
  shape:{len:.92,w0:.035,w1:.03,section:'lens',edges:2,drop:.5,clip:.03,belly:.05,bow:0,fuller:null,finish:'wood',grip:'leather',src:'EST: an oak blade the length of a longsword, its edges 2.5 cm thick and rounded'},
  src:'EST: a period waster of oak (as recalled: Meyer 1570 fences with them), about 1.0-1.2 kg; an edge 2.5 cm across'},
 {key:'feder',name:'Feder (blunt steel longsword)',kind:'blade',hands:2,L:1.22,grip:.24,hitAt:.95,
  parts:[[.3,.025,0],[.12,.15,.24],[.16,.29,0],[.75,.62,.92]],grips:[{at:.04,len:.1},{at:.24,len:.1}],edge:null,
  point:{sharp:.05,angle:90,blade:.01,width:.02,thick:.006},blunt:{area:2.5,face:'edge'},
  material:{kind:'spring steel, blunted',hard:48,tang:'full',yield:500,brittle:.03},stiff:1500,forte:.42,guard:{cross:.14,hilt:'cross'},
  shape:{len:.92,w0:.04,w1:.02,section:'flat',edges:2,drop:.5,clip:.03,belly:.04,bow:0,fuller:null,finish:'satin',grip:'leather',src:'EST: a federschwert as commonly made: a wide shoulder at the cross narrowing to 2 cm, thin and flat, a rolled point'},
  src:'EST: a blunt training longsword (the 16th-century Federschwert and modern ones): 1.2-1.4 kg, a rolled tip and a 2-3 mm edge'},
 /* shields: held on the other arm (u.meleeShield); the boss and the rim strike as blunt */
 {key:'buckler',name:'Buckler (steel, 33 cm)',kind:'shield',hands:1,L:.33,grip:0,hitAt:.06,parts:[[1.0,0,0]],
  edge:null,point:null,blunt:{area:8,face:'round'},material:{kind:'steel, a boss',hard:30,tang:'one-piece',yield:500,brittle:.02},
  shield:{w:.33,h:.33,round:true,face:'steel',boss:true,strap:'centre-grip',hp:4000},
  src:'EST: the buckler of I.33 and the English sword-and-buckler men (as recalled): 25-40 cm, about 1 kg, held in the fist'},
 {key:'roundshield',name:'Round shield (wood, 80 cm)',kind:'shield',hands:1,L:.8,grip:0,hitAt:.1,parts:[[4.5,0,0]],
  edge:null,point:null,blunt:{area:12,face:'round'},material:{kind:'lime planks, rawhide rim, an iron boss',hard:null,tang:'one-piece',yield:500,brittle:.2},
  shield:{w:.8,h:.8,round:true,face:'wood',boss:true,strap:'centre-grip',hp:1400},
  src:'EST: round shields of planks with a boss (as recalled from surviving and reconstructed ones): 75-90 cm, 3.5-5.5 kg'},
 {key:'heater',name:'Heater shield (wood and leather)',kind:'shield',hands:1,L:.78,grip:0,hitAt:.1,parts:[[3.2,0,0]],
  edge:null,point:null,blunt:{area:15,face:'flat'},material:{kind:'limewood faced with leather',hard:null,tang:'one-piece',yield:500,brittle:.2},
  shield:{w:.6,h:.78,round:false,face:'wood',boss:false,strap:'enarmes',hp:1600},
  src:'EST: the heater of c. 1250-1400 (as recalled): 60-75 by 75-90 cm, 3-4.5 kg, strapped to the forearm (enarmes)'}
];
/* The ways of holding: a variant of the base row, the same parts with the hands and the striking face elsewhere. */
function mirror(d     ){return d.parts.map(([k,at,len]     )=>[k,+(d.L-at).toFixed(4),len]);}
const WAYS     =[
 {base:'longsword',how:'half',name:'Longsword, half-swording (the left hand on the blade)',grip:.72,grips:[{at:.24,len:.1},{at:.72,len:.1}],hitAt:1.2,edge:null,tech:'thrust',change:.5,know:{comp:'harness',at:.3}},
 {base:'longsword',how:'murder',name:'Longsword, the murder stroke (held by the blade, the cross strikes)',flip:true,grip:.45,grips:[{at:.15,len:.1},{at:.45,len:.1}],hitAt:.91,edge:null,point:null,blunt:{area:1.5,face:'pick'},tech:'swing',change:.6,know:{comp:'harness',at:.45}},
 {base:'armingsword',how:'half',name:'Arming sword, half-swording',hands:2,grip:.5,grips:[{at:.11,len:.1},{at:.5,len:.1}],hitAt:.93,edge:null,tech:'thrust',change:.45,know:{comp:'harness',at:.3}},
 {base:'poleaxe',how:'hammer',name:'Poleaxe, the hammer face',edge:null,point:null,blunt:{area:3,face:'flat'},tech:'swing',change:.3,know:{comp:'stick',at:.25}},
 {base:'poleaxe',how:'spike',name:'Poleaxe, the top spike',hitAt:1.75,edge:null,blunt:null,tech:'thrust',change:.2,know:{comp:'stick',at:.2}},
 {base:'halberd',how:'spike',name:'Halberd, the top spike',hitAt:2.0,edge:null,blunt:null,tech:'thrust',change:.2,know:{comp:'stick',at:.2}},
 {base:'warhammer',how:'beak',name:'War hammer, the beak',blunt:{area:1.2,face:'pick'},tech:'swing',change:.15,know:{comp:'stick',at:.2}},
 {base:'spear',how:'short',name:'Spear, choked up for the press',grip:1.75,grips:[{at:1.15,len:.1},{at:1.75,len:.1}],tech:'thrust',change:.4,know:{comp:'bayonet',at:.2}}
];
const build=S.meleeObjectBuild;
const WAYOF=S.meleeWayOf||(S.meleeWayOf={}),WAYSOF=S.meleeWays||(S.meleeWays={});
if(build){
 for(const d of DEF)if(!OBJ[d.key]){const r=build(d);if(d.shield)r.phys.shield=d.shield;OBJ[d.key]=r;}
 const byKey     ={};for(const d of DEF)byKey[d.key]=d;
 for(const w of WAYS){
  const b=byKey[w.base];if(!b)continue;const key=w.base+'~'+w.how;
  const d=Object.assign({},b,{key,name:w.name,parts:w.flip?mirror(b):b.parts,src:b.src+'; held '+w.how+' (EST)'});
  for(const f of ['hands','grip','grips','hitAt','edge','point','blunt'])if(w[f]!==undefined)d[f]=w[f];
  if(!OBJ[key])OBJ[key]=build(d);
  WAYOF[key]={base:w.base,how:w.how,tech:w.tech,change:w.change,know:w.know};
  (WAYSOF[w.base]||(WAYSOF[w.base]=[w.base])).push(key);
 }
 /* the blades with no other grip still choose between the cut and the thrust (their own grip only) */
 for(const k of ['messer','armingsword','longsword'])if(OBJ[k]&&!WAYSOF[k])WAYSOF[k]=[k];
 for(const k in WAYSOF)WAYOF[k]=WAYOF[k]||{base:k,how:'grip',tech:null,change:0,know:null};
 WAYOF.spear.tech='thrust';WAYOF.pitchfork={base:'pitchfork',how:'grip',tech:'thrust',change:0,know:null};
}
S.meleeSteelKeys=DEF.map(d=>d.key);
/* the weapon a way of holding is (review: the losses compared a way's key with the weapon's) */
S.meleeBaseKey=(k     )=>k&&WAYOF[k]?WAYOF[k].base:k;

/* ---- the numbers (EST unless cited) --------------------------------------------------------------------------------- */
const N=ST.n=Object.assign(ST.n||{},{
 every:.5,                 // s between his weighings of the ways
 keep:.12,                 // of the expected harm a new way must gain over the one in his hands (he does not fidget)
 est:.3,                   // sd of his estimate as a share of it, for a man who never fought (times 1 - skill)
 gap:{armpit:.03,groin:.04,elbow:.03,visor:.008,neck:.025,palm:.03},  // m: half the size of each gap (EST)
 room:{none:.6,full:1.6},  // rad of clear wind-up: none at all, and all a swing wants
 back:.45,                 // m: the half pace a trained man takes out of a press with nothing to thrust with
 stats:{weighed:0,changed:{},thrustNoRoom:0,stepNoRoom:0,jammed:0,gapAims:{}}
});

/* ---- dice, and helpers ---------------------------------------------------------------------------------------------- */
P.msRand=function(u     ){u._msN=(u._msN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,typeof u.id==='number'?u.id:0,u._msN);};
P.msGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.msRand(u)),b=this.msRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const skillOf=(sim     ,u     ,comp     )=>sim.meleeSkillOf?sim.meleeSkillOf(u,comp):sim.cqcSkillOf(u);
const knows=(sim     ,u     ,w     )=>{const k=WAYOF[w]&&WAYOF[w].know;if(!k)return true;const p=u.person;
 const v=p&&p.cqc&&p.cqc[k.comp]!=null?+p.cqc[k.comp]:k.comp==='harness'?0:skillOf(sim,u,k.comp);return v>=k.at;};

/* What a blow does, as the wound model has it, read as harm (melee-contact.js meleeWoundMan's severity; for one of them,
   whether its brain is reached). No dice: the man imagines it. */
function harmOf(res     ,zombie     ){
 if(!res)return 0;
 if(zombie)return res.brain?1:res.severed?.25:res.tendon?.08:res.bone?.05:.01;
 if(res.coverStopped)return .02;
 if(res.mech==='blunt'){
  const part=res.part;
  if(part==='brain'||part==='eye'||part==='face'||part==='jaw')return clamp((res.E-(res.absorbed||0))/300,.03,1.4)+(res.bone?.4:0);
  if(part==='trunk'||part==='pelvis')return clamp(res.F/60000,0,1)+(res.bone?.1:0);
  return clamp(res.F/20000,.02,.4)+(res.bone?.35:0);
 }
 let s=res.depth<.005?.05:.1+clamp(res.depth,0,.03)*8;
 if(res.tendon)s+=.1;if(res.vessel==='venous')s+=.25;if(res.vessel==='arterial')s+=.7;
 if(res.organ)s+=res.organ==='heart'?1.2:res.organ==='great vessel'?1:.6;if(res.bone)s+=.3;if(res.brain)s+=1.5;if(res.severed)s+=.6;
 return s;
}
const TECH_OF=(key     ,o     )=>{const w=WAYOF[key];if(w&&w.tech)return w.tech;if(!o)return'punch';const ph=o.phys;
 if(o.kind==='knife')return'thrust';if(o.kind==='shield')return'swing';return ph.point&&!ph.edge&&!ph.blunt?'thrust':'swing';};
/* The cover he believes on a part of the other man (harness.js's, from what can be seen; else a sleeve), and the gaps. */
const believedCover=(sim     ,v     ,part     ,gap     )=>S.harnessCoverOf?S.harnessCoverOf(v,part,gap):v.zombie?'sleeve':'sleeve';
const gapsOf=(v     ,sim     )=>S.harnessGapsOf?S.harnessGapsOf(v,sim):[];

/* One way, imagined: {harm, part, gap, lat, dz} */
P.msImagine=function(u     ,v     ,way     ,tech     ){
 const C=MM.contact;if(!C||!this.meleeWound)return null;
 const der=this.meleeDerive(u,way,tech);if(!der)return null;
 const skill=this.cqcSkillOf(u),fear=this.meleeFear(u);
 /* what the other's shield covers in its guard, as he sees it (EST shares by part; a buckler about half as much) */
 const SC=!v.zombie&&v.meleeShield&&OBJ[v.meleeShield]?OBJ[v.meleeShield].phys.shield:null,sk=SC?(SC.w<.4?.5:1):0;
 const SCOV     ={brain:.4,eye:.5,face:.6,jaw:.6,neck:.6,trunk:.85,forearm:.5,humerus:.6,femur:.25,knee:.1,tibia:.05};
 /* (Harness 6.8) and the layers he believes are there (harness.js: the plate's thickness and steel, what is under it, a
    piece he can see hanging or gone), so the blow he imagines meets them as the real one would */
 const one=(part     ,cover     ,gap      )=>{const mt=(C.mass[part]||5),mu=der.me*mt/(der.me+mt),open=1-sk*(SCOV[part]||0),harn=!v.zombie&&S.harnessStackOf?S.harnessStackOf(v,part,gap||null):null;
  this._msImag=true;let res;try{res=this.meleeWound(way,tech,{E:.5*mu*der.v*der.v,v:der.v,mu,cosT:.9,edgeErr:0},part,cover,{region:part==='trunk'?'chest':null,harn});}finally{this._msImag=false;}
  return harmOf(res,!!v.zombie)*open;};
 /* the reach it leaves him against the other's (a shorter way of holding gives up the distance: worth it only for what it buys) */
 let room=1;
 {const ok=this.meleeObjOf?this.meleeObjOf(v):null,oo=ok&&OBJ[ok],ot=!oo?'punch':oo.phys.point&&!oo.phys.edge?'thrust':'swing',od=v.zombie?null:this.meleeDerive(v,ok,ot);
  if(od&&od.reach>0)room*=clamp(der.reach/od.reach,.55,1.1);}
 if(tech!=='thrust'&&tech!=='punch'){const a=this.meleeArc(u,way,tech,'diag',this.time,v.id);
  if(a!=null)room*=clamp((a-N.room.none)/(N.room.full-N.room.none),0,1);}
 if(v.zombie){const part=tech==='thrust'?(skill>=.35?'eye':'face'):'brain';return{harm:room*one(part,'sleeve'),part,gap:null};}
 /* against a man: the plain target, or the gaps he knows of */
 const head=tech==='thrust'?'eye':'brain';
 let best={harm:room*one(head,believedCover(this,v,head,null)),part:head,gap:null};
 for(const t2 of ['trunk','neck','forearm','femur','knee']){const h=room*one(t2,believedCover(this,v,t2,null));if(h>best.harm)best={harm:h,part:t2,gap:null};}
 if(tech==='thrust'&&knows(this,u,'longsword~half')){
  const sd=C.err.base+C.err.v*der.v*(1.15-skill)*(1+C.err.fear*fear*.5);
  for(const g of gapsOf(v,this)){
   /* (6.8) a gap's size as he sees it (the armpit as the arm is raised, a harness that gapes on a man it was not made for,
      a hanging piece) where harness.js gives it */
   const half=g.half||N.gap[g.name]||.03,p=1-DM().exp(-(half*half)/(2*sd*sd));
   const h=p*one(g.part,g.cover,g.name)+(1-p)*one(g.part,believedCover(this,v,g.part,null));
   if(h>best.harm)best={harm:h,part:g.part,gap:g.name,lat:g.lat,dz:g.dz,plan:g.plan||null}       ;
  }
 }
 return best;
};
/* His choice of way now (null: nothing to choose) */
P.msWayFor=function(u     ,v     ){
 if(!on()||!u||u.zombie||!v)return null;
 const base=u.meleeObj&&WAYOF[u.meleeObj]?WAYOF[u.meleeObj].base:u.meleeObj;
 const ways=base&&WAYSOF[base];if(!ways)return null;
 const W=u._msWay&&u._msWay.base===base?u._msWay:(u._msWay={base,key:base,ready:0,when:-1,aim:null});
 if(this.time<W.when+N.every)return W.key;
 W.when=this.time;N.stats.weighed++;
 const skill=this.cqcSkillOf(u),noise=N.est*(1-skill);
 /* how readily his school thrusts (household.js: a teacher's habit); nothing for a man without */
 const TH=u.person&&u.person.habits?u.person.habits.thrust||0:0;
 let best=null,cur=null;
 for(const w of ways){
  if(w!==base&&!knows(this,u,w))continue;
  /* a blade with a point and an edge in its own grip is cut or thrust: a trained man weighs both, an untrained one cuts */
  const o=OBJ[w],t0=TECH_OF(w,o),techs=t0==='swing'&&o&&o.phys.point&&o.phys.edge&&o.phys.point.sharp>.5&&skill>=.3?['swing','thrust']:[t0];
  for(const tech of techs){const r=this.msImagine(u,v,w,tech);if(!r)continue;r.tech=tech;
   const h=r.harm*(1+noise*this.msGauss(u))*(tech==='thrust'&&TH?1+TH:1);
   if(w===W.key&&(!cur||h>cur.h))cur={w,h,r};
   if(!best||h>best.h)best={w,h,r};}
 }
 if(!best)return W.key;
 if(cur&&best.w!==W.key&&best.h<cur.h+N.keep*Math.max(.1,cur.h))best=cur;
 W.aim=best.r.part&&!v.zombie?{part:best.r.part,gap:best.r.gap||null,lat:best.r.lat||0,dz:best.r.dz||0,tech:best.r.tech||null,plan:best.r.plan||null}:null;
 W.tech=best.r.tech||null;
 if(best.w!==W.key){
  const ch=Math.max(WAYOF[best.w]?WAYOF[best.w].change:0,WAYOF[W.key]?WAYOF[W.key].change:0);
  W.key=best.w;W.ready=this.time+ch;N.stats.changed[WAYOF[best.w].how]=(N.stats.changed[WAYOF[best.w].how]||0)+1;
  const f=this.meleeFight?this.meleeFight(u):null;if(f)f.busyUntil=Math.max(f.busyUntil||0,W.ready);
  if(u._bp){u._bp.objKey=best.w;}
  if(this.meleeEvent)this.meleeEvent({kind:'tech',t:this.time,a:u.id,b:v.id,tech:'grip',how:WAYOF[best.w].how,obj:best.w,out:null,x:u.x,y:u.y});
 }
 return W.key;
};

/* What is in his hands is the way he holds it */
const baseObjOf=P.meleeObjOf;
P.meleeObjOf=function(u     ){
 const k=baseObjOf.apply(this,arguments);
 if(!on()||!k||!u||!u._msWay||u._msWay.base!==k)return k;
 return OBJ[u._msWay.key]?u._msWay.key:k;
};

/* ---- the strike: weighing the ways, room to swing ------------------------------------------------------------------- */
const baseConsider=P.mcConsiderStrike;
P.mcConsiderStrike=function(u     ,v     ,p     ,d     ){
 if(!MM.on||!u||u.zombie||!v)return baseConsider.apply(this,arguments);
 if(on()&&u.meleeObj){this.msWayFor(u,v);
  if(u._msWay&&this.time<u._msWay.ready)return;                // changing his grip
  if(u._msWay&&u._msWay.aim)u._msAimFor={v:v.id,aim:u._msWay.aim};else u._msAimFor=null;}
 if(roomOn()&&this.time>=(this.meleeFight?this.meleeFight(u).busyUntil||0:0)&&this.msNoRoom(u,v,this.meleeObjOf(u)))return;
 return baseConsider.apply(this,arguments);
};

/* the room he has to swing what he holds at this one (the best of three lines; read again every quarter second) */
function roomOf(sim     ,u     ,key     ,v     ){
 const o=OBJ[key];if(!o||!(o.phys.L>.3)||o.kind==='knife'||o.kind==='long gun'||o.kind==='shield')return null;
 const R=u._msRoom||(u._msRoom={t:-1,arc:null,key:null,other:null});
 if(sim.time-R.t>.25||R.key!==key||R.other!==v.id){
  R.t=sim.time;R.key=key;R.other=v.id;
  const a=sim.meleeArc(u,key,'swing','diag',sim.time,v.id);
  if(a!=null&&a<N.room.none){const f=sim.meleeArc(u,key,'swing','flat',sim.time,v.id),w=sim.meleeArc(u,key,'swing','down',sim.time,v.id);
   R.arc=Math.max(a,f==null?0:f,w==null?0:w);}else R.arc=a;
 }
 return R.arc;
}
const hasPoint=(key     )=>{const o=OBJ[key];return!!(o&&o.phys.point&&o.phys.point.blade>.05&&o.phys.point.sharp>.2);};
/* (Cold steel 7.392) room for the point on him (body.ts bodyPointFits): a point longer than he is near, even with the hand
   drawn back to the chest, is no thrust; it starts in him */
const pointFits=(sim     ,u     ,key     ,v     )=>!sim.bodyPointFits||sim.bodyPointFits(u,key,v);
/* No room to swing, nothing to thrust with: a trained man takes half a pace back out of the press; the untrained try again.
   (Cold steel 7.392) A point is something to thrust with only where it has room on him: held to thrust, its room is all
   there is; otherwise no room for the swing nor for the point is no room. */
P.msNoRoom=function(u     ,v     ,key     ){
 if(!roomOn()||!u||u.zombie||!v||!key)return false;
 const way=!!(WAYOF[key]&&WAYOF[key].tech==='thrust');
 if((hasPoint(key)||way)&&pointFits(this,u,key,v))return false;
 if(this.gripsOn&&this.gripsOn(u).some((g     )=>g.held===u.id)||u.downUntil>this.time||u._mmParry||this.meleeFight&&this.meleeFight(u).stuck)return false;
 const arc=way?0:roomOf(this,u,key,v);if(arc==null||arc>=N.room.none)return false;
 const MEN=S.meleeMenModel;
 if(this.cqcSkillOf(u)>=.3&&this.mmStep&&MEN&&MEN.on&&!u._mmStep){
  const dx=u.x-v.x,dy=u.y-v.y,dl=Math.hypot(dx,dy)||1;
  if(!(this.blocked&&this.blocked(u.x+dx/dl*N.back,u.y+dy/dl*N.back,.25))){this.mmStep(u,dx/dl*N.back,dy/dl*N.back,.35,'room');N.stats.stepNoRoom++;return true;}
 }
 N.stats.jammed++;return false;
};
/* the tech: the way's own, or a thrust where there is no room to swing (pure: nothing is moved or drawn here) */
const prevTech=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('tech'):null;
function techRung(           u     ,c     ){
 const key=c&&c.key;
 if(on()&&key&&WAYOF[key]&&WAYOF[key].tech)return WAYOF[key].tech;
 if(roomOn()&&key&&c.target&&!u.zombie&&hasPoint(key)){
  const arc=roomOf(this,u,key,c.target);
  if(arc!=null&&arc<N.room.none&&pointFits(this,u,key,c.target)){N.stats.thrustNoRoom++;return'thrust';}
 }
 if(on()&&key&&u._msWay&&u._msWay.key===key&&u._msWay.tech)return u._msWay.tech;
 return prevTech?prevTech.call(this,u,c):null;
}
if(S.meleeRungs)S.meleeRungs.register('tech',techRung);

/* the aim: a gap he chose, laid on the part (mcStrike reads u._aimAt) */
const prevAim=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('aim'):null;
function aimRung(           u     ,c     ){
 if(on()&&u&&u._msAimFor&&c&&c.target&&u._msAimFor.v===c.target.id&&(!u._msAimFor.aim.tech||u._msAimFor.aim.tech===c.tech)){
  const A=u._msAimFor.aim;if(A.gap)u._aimAt={part:A.part,lat:A.lat,dz:A.dz,gap:A.gap,plan:A.plan||null};
  if(A.gap)N.stats.gapAims[A.gap]=(N.stats.gapAims[A.gap]||0)+1;else N.stats.gapAims[A.part]=(N.stats.gapAims[A.part]||0)+1;
  return A.part;
 }
 return prevAim?prevAim.call(this,u,c):null;
}
if(S.meleeRungs)S.meleeRungs.register('aim',aimRung);

/* ---- the narrator --------------------------------------------------------------------------------------------------- */
const baseNarrate=S.meleeNarrate;
if(baseNarrate)S.meleeNarrate=function(ev     ,sim     ){
 if(on()&&ev&&ev.kind==='tech'&&ev.tech==='grip'){
  const u=sim&&(sim.entity?sim.entity(ev.a):sim.units[ev.a]),p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person),nm=p&&p.name?p.name.split(' ').slice(-1)[0]:'He';
  const say     ={half:' shortens his grip, a hand on the blade, for the gaps',murder:' turns his sword round and takes it by the blade, to hammer with the cross',
   hammer:' turns the haft to the hammer face',spike:' brings the spike to bear',beak:' turns the beak forward',short:' chokes up on the shaft for the press',grip:' takes his weapon by the grip again'};
  return nm+(say[ev.how]||' changes his grip')+'.';
 }
 return baseNarrate.apply(this,arguments);
};
Object.assign(ST,{owner:'Steel 6.6',objects:S.meleeSteelKeys});
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- breath for blows (Steel 6.6; melee.md §4.14 "W' for the arms and the body"; S.meleeBreathModel) --------------
   A blow costs what it takes: the work at its striking point (½·m·v², the plan's own) over muscle's efficiency (about a
   fifth to a quarter: the standard figure for whole-body work, EST for swinging), drawn from his anaerobic reserve, W'
   (15-25 kJ in trained men in the cycling literature, EST here by his fitness), and a harness makes every blow cost its
   own effort again (harness.js bodyEffortK: Askew 2012). So thirty hard blows leave a fit man blown, sooner in plate, and
   a blown man is slower and weaker in everything the body model reads from his fatigue. Off, a blow costs nothing, as
   before. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const MM=S.meleeModel,BR=S.meleeBreathModel||(S.meleeBreathModel={on:true});
for(const L of [S.meleeSwitches||(S.meleeSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('meleeBreathModel'))L.push('meleeBreathModel');
const N=BR.n=Object.assign(BR.n||{},{eff:.22,W:[14000,24000],min:60,stats:{blows:0,J:0}});
const base=P.mcStrike;
P.mcStrike=function(u     ,v     ,p     ,key     ,tech     ,part     ,at     ){
 const plan=base.apply(this,arguments);
 if(plan&&MM.on===true&&BR.on===true&&u&&!u.zombie){
  /* his fitness and his harness's effort are heart.js's: it scales every rise in fatigue by both (review: they were counted
     twice), so the cost here is against a middling reserve */
  const Wc=(N.W[0]+N.W[1])/2;
  const J=Math.max(N.min,(plan.E||0)/N.eff);
  const add=Math.min(1-(u.fatigue||0),J/Wc);if(add>0)u.fatigue=(u.fatigue||0)+add;N.stats.blows++;N.stats.J+=J;
 }
 return plan;
};
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- shields (Steel 6.6; melee.md §7 M2 "cover as geometry") ------------------------------------------------------
   A shield is a thing on his arm, and whatever comes at him through the place it is meets it: never a roll.
   WHERE IT IS: on his left forearm (a heater's straps) or in his left fist (a buckler's, a round shield's centre grip), its
   face out to his left front at his chest; raised toward a blow or a reach he has seen coming (his answer), it comes across
   to meet it within his arm's reach.
   A MAN'S BLOW: the blade's path is followed through its last moments (body.js bodyPointAt, as the parry follows it); if
   it passes through the shield's face, the shield takes it. Wood takes a cut's energy (and a heavy edge can stick in it);
   a buckler's steel turns it; a blow that passes outside the face goes on to the parry and the body as before. The shield
   has so much in it (its hp, EST): enough chopping splits it, and it is gone from his arm.
   ONE OF THEM REACHING: if it comes from the side the shield is on (its angle, as he faces), its hands meet wood; a man
   with any skill shoves it back off the shield (an impulse on its body: bodyImpulse). From the other side, or behind him,
   the shield does nothing. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const MM=S.meleeModel,ST=S.meleeSteelModel,OBJ=S.meleeObjects,H=S.meleeEventKinds||(S.meleeEventKinds={});
const on=()=>MM.on===true&&ST.on===true;
const D=()=>root.CinderDMath;
const SH=ST.shield=Object.assign(ST.shield||{},{fwd:.38,left:.2,z:1.15,raise:.42,raisedZ:1.35,shove:55,cone:{wide:[-.25,1.25],buckler:[-.35,.35],raised:.6},
 stats:{blows:0,stuck:0,split:0,reaches:0,shoved:0}});
const physOf=(u     )=>u&&u.meleeShield&&OBJ[u.meleeShield]?OBJ[u.meleeShield].phys:null;
const ent=(sim     ,id     )=>id==null?null:sim.entity?sim.entity(id):sim.units[id];
/* the shield's face now: centre, normal, right and up in the world, half-sizes */
P.msShieldFace=function(v     ,toward     ,zAt     ){
 const sp=physOf(v);if(!sp||!sp.shield)return null;
 const s=sp.shield,a=v.angle||0,c=D().cos(a),n=D().sin(a),lx=n,ly=-c,gz=this.heightAt?this.heightAt(v.x,v.y)||0:0;
 let cx,cy,cz,nx,ny;
 if(toward){const dx=toward.x-v.x,dy=toward.y-v.y,d=Math.hypot(dx,dy)||1;nx=dx/d;ny=dy/d;cx=v.x+nx*SH.raise;cy=v.y+ny*SH.raise;cz=gz+(zAt!=null?zAt:SH.raisedZ);}
 /* in his guard a shield is held high, its top at his eyes so he looks over the rim (a buckler out in the fist) */
 else{const buck=s.w<.4;cx=v.x+c*(buck?.5:SH.fwd)+lx*(buck?.1:SH.left);cy=v.y+n*(buck?.5:SH.fwd)+ly*(buck?.1:SH.left);cz=gz+(buck?1.1:Math.max(1,1.6-s.h/2));
  /* (Right-handed) his left (lx, ly) is (sin a, -cos a) in this world, and turned toward it is the negative turn */
  const k=buck?0:.35;nx=c*Math.cos(k)+n*Math.sin(k);ny=n*Math.cos(k)-c*Math.sin(k);}
 return{c:[cx,cy,cz],n:[nx,ny,0],r:[-ny,nx,0],u:[0,0,1],hw:s.w/2,hh:s.h/2,round:!!s.round,face:s.face,hp:s.hp};
};
function crosses(F     ,p0     ,p1     ){
 const s0=(p0[0]-F.c[0])*F.n[0]+(p0[1]-F.c[1])*F.n[1]+(p0[2]-F.c[2])*F.n[2],s1=(p1[0]-F.c[0])*F.n[0]+(p1[1]-F.c[1])*F.n[1]+(p1[2]-F.c[2])*F.n[2];
 if(s0*s1>0)return null;const k=Math.abs(s0-s1)<1e-9?0:s0/(s0-s1);
 const q=[p0[0]+(p1[0]-p0[0])*k,p0[1]+(p1[1]-p0[1])*k,p0[2]+(p1[2]-p0[2])*k],d=[q[0]-F.c[0],q[1]-F.c[1],q[2]-F.c[2]];
 const x=d[0]*F.r[0]+d[1]*F.r[1],y=d[2];
 const inside=F.round?x*x/(F.hw*F.hw)+y*y/(F.hh*F.hh)<=1:Math.abs(x)<=F.hw&&y<=F.hh&&y>=-F.hh*(1-.5*Math.max(0,x*x/(F.hw*F.hw)));
 return inside?q:null;
}
/* a man's blow, met by the other's shield before anything else */
const baseContact=H.contact;
H.contact=function(e     ){
 const B=e.b,u=B&&ent(this,B.by),v=B&&ent(this,B.on);
 if(!on()||!u||!v||u.zombie||v.zombie||!v.meleeShield||!this.bodyPointAt||!u._bp)return baseContact.apply(this,arguments);
 const s=this._mc,p=s&&s.pairs.get(e.a),plan=p&&p.plans[u.id],f=this.meleeFight(u);
 if(!plan||f.n!==B.n||u._bp.plan!==plan)return baseContact.apply(this,arguments);
 if(!u.alive||u.dead||!v.alive||v.dead||v.incapacitated||v.posture==='prone'||v.bal&&(v.bal.mode==='down'||v.bal.mode==='falling')||plan._mmEarly!=null||plan._mmHeld)return baseContact.apply(this,arguments);
 /* raised toward him if v read it (an answer of his against u), else where it hangs */
 const SU=v._msShieldUp,raised=!!(SU&&SU.against===u.id&&SU.n===B.n&&e.t>=SU.at||v._mmParry&&v._mmParry.against===u.id&&v._mmParry.n===B.n||v._mf&&v._mf.answer&&v._mf.answer.to===u.id);
 const F=this.msShieldFace(v,raised?u:null,SU&&SU.against===u.id?SU.z:null);if(!F)return baseContact.apply(this,arguments);
 /* the blade's points are over the striker's own ground (body.js bodyPointAt): the face in the same frame */
 F.c[2]-=this.heightAt?this.heightAt(u.x,u.y)||0:0;
 let met=null;
 for(let tt=e.t-.12;tt<=e.t+1e-9;tt+=.004){const g=this.bodyPointAt(u,tt,0),t=this.bodyPointAt(u,tt);if(!g||!t)continue;const q=crosses(F,g.p,t.p);if(q){met={q,tt,vel:t.v};break;}}
 if(!met)return baseContact.apply(this,arguments);
 SH.stats.blows++;
 if(v._mmParry&&v._mmParry.against===u.id&&v._mmParry.n===B.n)v._mmParry=null;   // met by the shield: the parry for it is over
 const o=B.key&&OBJ[B.key]?OBJ[B.key].phys:null,E=plan.E||0,heavy=!!(o&&o.edge&&(o.head||0)>=.4);
 v._msShieldHp=(v._msShieldHp==null?F.hp:v._msShieldHp)-E;
 const ev={kind:'contact',t:met.tt,a:u.id,b:v.id,tech:B.tech,obj:B.key,part:null,side:null,mech:null,out:'parried',x:met.q[0],y:met.q[1],z:met.q[2],why:'shield',E:Math.round(E),F:null,depth:null,objB:v.meleeShield};
 if(this.meleeEvent)this.meleeEvent(ev);
 /* an axe's wedge into the wood: held there while he wrenches it out */
 if(heavy&&F.face==='wood'&&B.tech!=='thrust'){SH.stats.stuck++;const until=met.tt+.6;f.stuck={key:B.key,in:v.id,until};f.busyUntil=Math.max(f.busyUntil||0,until);if(this.bodyHold)this.bodyHold(u,until);this.mcPush(until,'free',p.id,{by:u.id,in:v.id,key:B.key});}
 else if(this.bodyStop)this.bodyStop(u,met.tt,met.tt+.08);
 if(this.bodyImpulse){const vl=Math.hypot(met.vel[0],met.vel[1])||1,J=Math.min(80,(plan.me||1)*(plan.v||5)*.5);this.bodyImpulse(v,'com',{x:met.vel[0]/vl*J,y:met.vel[1]/vl*J,why:'shield'},met.tt);}
 if(v._msShieldHp<=0){SH.stats.split++;const k=v.meleeShield;v.meleeShield=null;if(this.meleeEvent)this.meleeEvent({kind:'weapon',a:v.id,b:u.id,obj:k,out:'snapped',why:'split',t:met.tt});}
 u._mmLast={line:plan._mmLine||null,side:plan.side||'R',out:'parried',t:met.tt};
};
/* a blow he reads, he lifts his shield across to it first (a tenth of a second: the arm only, EST), whatever his weapon does */
const baseAnswer=P.mmAnswer;
if(baseAnswer)P.mmAnswer=function(u     ,v     ,p     ,plan     ,b     ,t     ){
 /* to the height of what the blow is aimed at (his reading of it), as far down as his arm takes it */
 const ZA     ={brain:1.6,eye:1.6,face:1.55,jaw:1.5,neck:1.45,trunk:1.25,humerus:1.3,forearm:1.15,hand:1.1,femur:.75,knee:.55,tibia:.4};
 if(on()&&v&&v.meleeShield&&plan&&plan.tContact-t>=.1)v._msShieldUp={against:u.id,n:b.n,at:t+.1,z:Math.max(.55,Math.min(1.45,ZA[b.part]!=null?ZA[b.part]:1.3))};
 return baseAnswer.apply(this,arguments);
};
/* one of them reaching for him: its hands on his shield, if it comes from the shield's side */
const baseReach=H.reach;
if(baseReach)H.reach=function(e     ){
 const b=e.b,h=b&&ent(this,b.by),man=b&&ent(this,b.on);
 if(!on()||!h||!man||man.zombie||!man.meleeShield||!man.alive||man.incapacitated)return baseReach.apply(this,arguments);
 const sp=physOf(man);if(!sp)return baseReach.apply(this,arguments);
 /* the base's own: a dead one, one that cannot grip, one too far to reach (its arm and its lurch) */
 if(!h.alive||h.dead||this.zCanGrip&&!this.zCanGrip(h))return baseReach.apply(this,arguments);
 {const GR=MM.grapple||{},k=this.bodyK?this.bodyK(h):1;if(Math.hypot(man.x-h.x,man.y-h.y)>((GR.armReach||.75)+(GR.lurch||.5))*k)return baseReach.apply(this,arguments);}
 /* (Right-handed) off his facing toward his left, his shield's side, as the cones are laid out: a world angle grows to his
    right (x east, y south), so his facing less the bearing. The bearing less his facing had put the cover on his right */
 const a=(man.angle||0)-D().atan2(h.y-man.y,h.x-man.x),rel=D().atan2(D().sin(a),D().cos(a));
 const A=man._mf&&man._mf.answer&&man._mf.answer.to===h.id&&man._mf.answer.at<=e.t+1e-9?man._mf.answer:null;
 const C=sp.shield.w<.4?SH.cone.buckler:SH.cone.wide;
 const covered=A?Math.abs(rel)<(SH.cone.raised+(sp.shield.w<.4?0:.25)):rel>=C[0]&&rel<=C[1];
 if(!covered)return baseReach.apply(this,arguments);
 SH.stats.reaches++;
 if(this.meleeEvent)this.meleeEvent({kind:'grip',t:e.t,a:h.id,b:man.id,tech:'grab',mech:'grip',out:'blocked',why:'shield',x:man.x,y:man.y});
 /* he shoves it back off the shield (any skill, and his strength): it staggers back a step */
 if(this.cqcSkillOf(man)>=.15&&this.bodyImpulse){const dx=h.x-man.x,dy=h.y-man.y,d=Math.hypot(dx,dy)||1,bd=this.bodyOf?this.bodyOf(man):S.bodyOf(man),J=SH.shove*((bd.strength&&bd.strength.index)||1);
  this.bodyImpulse(h,'com',{x:dx/d*J,y:dy/d*J,why:'shove'},e.t);SH.stats.shoved++;}
};
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- the struggle costs breath (Steel 6.6, with S.meleeBreathModel) ------------------------------------------------
   Held, a man pulls, twists and shoves to get free with everything he has: wrestling at full effort spends a man's
   reserve in a minute or two (EST: a fit man's W' in about 90 s of all-out struggle), and a harness makes it dearer
   (bodyEffortK). One held by several is struggling once, not once for each. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const MM=S.meleeModel,BR=S.meleeBreathModel;
BR.n.struggle=BR.n.struggle||90;   /* (his harness and fitness on it: heart.js scales every rise in fatigue by both) */
/* no rest in a fight: the body model gives a man standing still his breath back (sim.js effortStep, 0.025 a second); a man
   in a fight hand to hand (an open pair, a blow on its way, a grip on him) is not resting, however still his feet are */
const baseEffort=P.effortStep;
if(baseEffort)P.effortStep=function(u     ,dt     ,moving     ){
 if(!moving&&MM.on===true&&BR.on===true&&this._mc&&u&&!u.zombie&&this.inMelee&&this.inMelee(u))return;
 return baseEffort.apply(this,arguments);
};
/* (it comes back as the body model's fatigue does: sim.js effortStep while he stands, heart.js scaling it by his fitness) */
const base=P.step;
P.step=function(dt     ){
 const r=base.apply(this,arguments);
 const G=this._gr;
 if(MM.on===true&&BR.on===true&&G&&G.grips.size){
  const seen=new Set();
  for(const g of G.grips.values()){const id=g.held;if(seen.has(id))continue;seen.add(id);
   const u=this.entity?this.entity(id):this.units[id];if(!u||u.zombie||!u.alive||u.incapacitated)continue;
   const add=Math.min(1-(u.fatigue||0),dt/BR.n.struggle);if(add>0)u.fatigue=(u.fatigue||0)+add;}
 }
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);

/* ---- the dagger (Steel 6.6) -----------------------------------------------------------------------------------------
   A long weapon is no use to a man held, or pressed so close he cannot work it. A man who carries a dagger
   (u.meleeSidearm) draws it then (EST: 0.6 s to clear it and turn it point down) and stabs the one on him; when he is free
   and has room for some seconds he puts it back and takes up his weapon again. The untrained hardly think of it: below a
   little skill he goes on wrestling. */
(function(root){
'use strict';
const {Simulation:S}=root.CinderSim,P=S.prototype;
const MM=S.meleeModel,ST=S.meleeSteelModel,OBJ=S.meleeObjects;
const on=()=>MM.on===true&&ST.on===true;
const DG=ST.dagger=Object.assign(ST.dagger||{},{draw:.6,back:6,long:.9,know:.2,stats:{drawn:0,sheathed:0}});
const DH=()=>!!(S.handlingDaggerModel&&S.handlingDaggerModel.on===true&&S.handlingModel&&S.handlingModel.on===true&&P.handsStart);
/* The dagger in his hand (at once, or at the commit of the act that drew it). */
P.msDaggerCommit=function(u     ,v     ,until     ){
 const t=this.time,cur=u.meleeObj;
 u._msLong=cur;u.meleeObj=u.meleeSidearm;u._msWay=null;DG.stats.drawn++;u._msFree=null;
 const f=this.meleeFight(u);f.busyUntil=Math.max(f.busyUntil||0,until);
 if(u._bp)u._bp.objKey=u.meleeSidearm;
 if(this.meleeEvent)this.meleeEvent({kind:'tech',t,a:u.id,b:v?v.id:null,tech:'grip',how:'dagger',obj:u.meleeSidearm,out:null,x:u.x,y:u.y});
 return true;
};
P.msDagger=function(u     ,v     ){
 if(!on()||!u||u.zombie||!u.meleeSidearm||!OBJ[u.meleeSidearm])return false;
 const t=this.time,held=!!(this.gripsOn&&this.gripsOn(u).some((g     )=>g.held===u.id)),cur=u.meleeObj,co=cur&&OBJ[cur];
 const close=v&&Math.hypot(v.x-u.x,v.y-u.y)<.75;
 if(cur!==u.meleeSidearm){
  if(!(held||close)||co&&co.phys.L<DG.long||this.cqcSkillOf(u)<DG.know)return false;
  /* Hands 6.7.2 (S.handlingDaggerModel, hands.js): the draw is an act of his right hand, off the weapon to the hilt at
     his hip, found (a frightened man fumbles for it, looking), drawn and turned point down. The dagger is his at the end
     of the clearing step, and he strikes with nothing until it is in his guard. */
  if(DH()){
   if(u.hands)return u.hands.act==='take';
   if(this.handsStart(u,'take',v)>0){const f=this.meleeFight(u);f.busyUntil=Math.max(f.busyUntil||0,u.hands.T1);return true;}
  }
  return this.msDaggerCommit(u,v,t+DG.draw);
 }
 /* back to his weapon once free and with room again */
 if(!held&&!close){if(u._msFree==null)u._msFree=t;
  const lost=u._msLong&&(u._mfLost&&S.meleeBaseKey(u._mfLost.key)===u._msLong||u._mfBroken&&u._mfBroken[u._msLong]);if(lost)u._msLong=null;
  if(t-u._msFree>DG.back&&u._msLong){u.meleeObj=u._msLong;u._msLong=null;DG.stats.sheathed++;const f=this.meleeFight(u);f.busyUntil=Math.max(f.busyUntil||0,t+DG.draw);if(u._bp)u._bp.objKey=u.meleeObj;}}
 else u._msFree=null;
 return false;
};
const base=P.mcConsiderStrike;
P.mcConsiderStrike=function(u     ,v     ,p     ,d     ){
 if(on()&&u&&!u.zombie&&u.meleeSidearm&&this.msDagger(u,v))return;
 return base.apply(this,arguments);
};
/* held, he reaches for it even before he would strike (the struggle's think: grapple.js has him fight to get free) */
const baseThink=P.handToHand;
P.handToHand=function(u     ){
 if(on()&&u&&!u.zombie&&u.meleeSidearm&&this.gripsOn&&this.gripsOn(u).some((g     )=>g.held===u.id)){
  const g=this.gripsOn(u).find((g     )=>g.held===u.id),h=g&&(this.entity?this.entity(g.holder):this.units[g.holder]);
  this.msDagger(u,h);
  if(h&&this.meleeEngage){const pr=this.meleeEngage(u,h,'engage');if(pr)pr.want[u.id]=true;}
 }
 return baseThink.apply(this,arguments);
};
const baseNarr=S.meleeNarrate;
if(baseNarr)S.meleeNarrate=function(ev     ,sim     ){
 if(ev&&ev.kind==='tech'&&ev.tech==='grip'&&ev.how==='dagger'){const u=sim&&sim.units[ev.a],p=u&&(sim.ensurePerson?sim.ensurePerson(u):u.person);return (p&&p.name?p.name.split(' ').slice(-1)[0]:'He')+' lets his weapon go and draws his dagger.';}
 return baseNarr.apply(this,arguments);
};
})(typeof globalThis!=='undefined'?globalThis:this);
