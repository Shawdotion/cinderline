/* GENERATED from src/sound-level.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (B) — one level function for hearing, with the housing taken from the ground (LIVING-PLAN §3.3).

   The infected heard by a radius per kind of sound: a rifle a hundred and eighty metres, a burst four hundred and
   twenty, boots running sixteen; the same by day as by night, the same for one shot as for a firefight, and the same
   for a pistol as for a machine gun once the man holding it was not a pistolman by role. A sound is a level that
   falls off with distance, and whether anything hears it is whether what is left of it stands out of the place's own
   noise. So here every sound is a level at a metre, and every hearer, on the map or off it, asks one function what
   reaches him:

       L(r) = L1 - 20 log10 r - 0.005 r - min(10, 0.1 B r) - 3

   spherical spreading; the air at 1 kHz, about 5 dB a kilometre (ISO 9613-1); the housing in the way, with B the
   share of the ground the buildings cover (ISO 9613-2 Annex A's density of buildings, its cap of 10 dB taken as an
   estimate); and 3 dB for the ground. Several reports in a second add 10 log10 n. Heard is L above the background by
   the margin: 55 dB by day, 48 at dusk, 40 at night (EST, until the town's din is worked out), and 20 dB to stand
   out clearly (FICTION, a tuning knob: S.livingParams.wakeMargin).

   B IS THE GROUND'S, not a constant. Both scripts behind the published reaches used 0.3 (LIVING-PLAN R6); the measured
   building coverage of the game's towns is 5-9 %. Here it is read per 100 m cell: from the town's plan where a town is
   attached (town.plan.cells.B), and otherwise from the battle's own buildings, cell by cell, with the window's mean
   for the ground beyond its edge (the county is more of the same town). A path takes the mean of the cells at its
   ends and its middle (Stage 1; the propagated field that goes round corners is Stage 2's sound-field.js).

   THE SOURCES, at a metre. A shot is its report's peak (the same table the page's soundscape plays, by the weapon's
   sound) less 13 dB for its tenth of a second (the 10 log(T/0.1 s) correction of 61-sound §2.1), less 24 dB through a
   suppressor (stealth.js): a carbine 144, a pistol 141, a 7.62 machine gun 147, a suppressed carbine 120. The rest:
   a grenade or a demolition charge 165 dB and more for a bigger one (EST), a launcher's burst 160, a rotor or a siren
   128 (EST: a UH-60 measured at 105 dB or more on the ground), an engine 97, a shout 90, a scream 105, a man running
   in boots and kit 80 (EST, soundscape's heel strike plus the run, the kit and his breath), and the infected's own
   groan 75 (FICTION, living-agents Q5). A source indoors loses 10 dB through the shell with its windows broken or open
   (S.livingParams.shellLoss), and so does a hearer indoors listening to the street.

   WHO HEARS. P.soundEvent(kind, x, y, {L1, indoor, by}) is the one place a sound goes: each hearer registered with
   S.soundHearers.add(name, fn) is given it (the infected on the map, infected-mind.js; the county's rows,
   horde-county.js; the town's households, through the 1 Hz exchange, P.townInput('sound', ...)). Reports from one
   16 m square within the same second are summed (10 log10 n) before they are handed on, so a firefight carries
   further than a shot (shots of every weapon together; anything else with its own kind only).

   S.soundLevelModel.on is the switch (S.livingSwitches). Off, the outbreak keeps its radius table. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const SND     ={
 on:true,
 /* Report peaks at a metre, dB, by the weapon's `sound` key (soundscape.js SHOT; that file is the page's). Police and
    town arms (police-arms.js) add theirs here by the same key. */
 peaks:{m9_9mm:154,m4a1_556:157,m249_556:157,m240b_762:160,m110_762:160,m2hb_127:166,mk19_40:150,
  falconet_30:176,culverin_120:188,launcher_placeholder:172,
  torus1:150},                // (Sparks) the plasma carbine: a pistol's energy let go in an arc, and no gas behind it (EST)
 /* By kind when the weapon is not known: the soundscape's own (LEVEL) for a rifle, a machine gun, a pistol. */
 peakByType:{rifle:157,mg:158,pistol:154,cannon:178},
 shortReport:13,           // dB: a report's tenth of a second against a second's average (61-sound §2.1)
 suppressor:24,            // dB a suppressor takes off a report (stealth.js; 61-sound)
 /* Levels at a metre, dB, of what is not a shot (sources above; EST unless said). */
 levels:{blast:165,rocket:160,cannon:165,rotor:128,siren:128,engine:97,shout:90,scream:105,run:80,groan:75,breach:140,
  /* A running generator (Stage 2, W2; power.js): a portable set is rated at 70-80 dB(A) at 7 m by its makers, about
     87-97 at a metre, taken as 90; a forces' tactical set at about 79 dB(A) at 7 m (a 10 kW MEP-803A), 96 (EST). */
  generator:90,fieldGenerator:96},
 /* (Engines heard 7.312) A running engine a metre off, by the vehicle's class: dB idling and working, and its firing
    strokes a turn of the crank (a four-stroke fires each cylinder every other turn, a two-stroke every turn, so a radial's
    odd count gives a half), which with its revs make its note, the pitch it is heard by (ears.ts). The levels were the
    player's ear's own (vehicle-voice.ts DT, EST; the soundscape's where it had one) and live here now, one table: the page
    plays them and the men hear by them. The strokes are vehicle-voice.ts's engines' cylinders and cycles. A road vehicle
    with no row of its own is given one as vehicle-voice.ts gives it a voice: wheeled as the gun truck, tracked over 40 t
    as the tank, else as the carrier (engineRow). */
 engines:{
  tank:{dB:[100,108],fire:6},carrier:{dB:[96,104],fire:6},recce:{dB:[94,101],fire:3},utility:{dB:[86,94],fire:4},
  guntruck:{dB:[86,94],fire:3},patrolcar:{dB:[78,92],fire:4},lorry:{dB:[90,98],fire:3},truck:{dB:[90,98],fire:3},
  lowloader:{dB:[94,102],fire:4},saker:{dB:[100,108],fire:4.5},terrapin:{dB:[98,106],fire:3.5},snapper:{dB:[98,106],fire:3.5},
  caiman:{dB:[98,106],fire:4},otter:{dB:[96,104],fire:3},sportbike:{dB:[86,106],fire:2},trailbike:{dB:[84,100],fire:.5},
  lcvp:{dB:[94,104],fire:6},lca:{dB:[90,100],fire:4},lct:{dB:[98,108],fire:6},rhib:{dB:[88,100],fire:6},usv:{dB:[86,98],fire:3}},
 /* revs where the battle runs no engine of its own for the vehicle (a landing craft, a class waiting for its running gear,
    the chassis off): from idle to governed by its speed over its top speed (EST: a diesel's band) */
 engineRpm:[650,2600],
 background:{day:55,dusk:48,night:40},
 /* The wheat 7.30.2: open country is quieter than a street. Rural background levels are commonly put at 35-45 dB(A)
    by day and 25-35 at night (EST, as recalled; the town's figures above are its own EST). Taken where the ground has
    no buildings; between that and a town's cover (`townB`, the game's towns measure 5-9 %) the two are mixed by the
    share of the ground that is built on round him: the mean over his cell and the eight about it, three hundred metres
    across, since a town's din is its streets' and not one square's (a farm's house and barn cover a twentieth of their
    own cell and none of the fields round it). Asked without a place, the background is the town's, as it always was. */
 backgroundCountry:{day:40,dusk:35,night:30},
 townB:.08,
 ground:3,                 // dB
 air:.005,                 // dB a metre (ISO 9613-1, 1 kHz, as tabled in 61-sound §2)
 housing:{k:.1,cap:10},    // 0.1 B r, at most 10 dB (ISO 9613-2 Annex A, the cap EST)
 cell:100,                 // m: the cells B is read in
 square:16,                // m: reports in one square within `window` seconds are summed
 window:1,
 /* What has been heard (the tests and the UPDATE). */
 stats:{events:0,delivered:0}
};
S.soundLevelModel=SND;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('soundLevelModel'))L.push('soundLevelModel');}
const param=(n     ,d     )=>{try{return S.livingParam?S.livingParam(n):d;}catch(e){return d;}};

/* ---- the function ----------------------------------------------------------------------------------------------- */
/* The level at r metres of a source of L1 dB at a metre, over ground whose buildings cover B of it. */
function receivedLevel(L1     ,r     ,B     ){
 r=Math.max(1,r);
 return L1-20*CinderDMath.log10(r)-SND.air*r-Math.min(SND.housing.cap,SND.housing.k*(B||0)*r)-SND.ground;
}
S.receivedLevel=receivedLevel;
P.receivedLevel=function(L1     ,r     ,B     ){return receivedLevel(L1,r,B);};
/* The background a hearer listens over, by the light of the battle (dB). With a place (x, y), the place's: the country's
   where nothing is built, the town's where a town is attached or the ground is built on as a town is (above). */
P.soundBackground=function(x     ,y     ){
 const tod=this.timeOfDay||(S.settings&&S.settings.timeOfDay)||'day';
 const town=SND.background[tod]??SND.background.day;
 if(x==null||y==null||this.town)return town;
 const country=SND.backgroundCountry[tod]??SND.backgroundCountry.day,c=SND.cell;
 let B=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)B+=this.soundBAt(x+i*c,y+j*c);
 return country+(town-country)*clamp(B/9/SND.townB,0,1);
};
/* What a sound must reach to be heard: the background and the margin. */
P.soundThreshold=function(){return this.soundBackground()+param('wakeMargin',20);};
/* How far a source of L1 is heard over ground of coverage B at threshold T (m; bisection, the level falls with r). */
const reachMemo=new Map();
function reachOf(L1     ,B     ,T     ){
 const key=Math.round(L1*4)+'|'+Math.round(B*1000)+'|'+Math.round(T*4);
 let r=reachMemo.get(key);if(r!==undefined)return r;
 if(receivedLevel(L1,1,B)<T)r=0;
 else{let lo=1,hi=20000;if(receivedLevel(L1,hi,B)>=T)r=hi;else{for(let i=0;i<48;i++){const m=(lo+hi)/2;if(receivedLevel(L1,m,B)>=T)lo=m;else hi=m;}r=lo;}}
 if(reachMemo.size>4096)reachMemo.clear();
 reachMemo.set(key,r);return r;
}
S.soundReach=reachOf;
P.soundReach=function(L1     ,B     ,T     ){return reachOf(L1,B==null?this.soundCoverage().mean:B,T==null?this.soundThreshold():T);};
/* Several sources' levels added (energies), dB. */
S.soundSum=function(levels     ){let e=0;for(const l of levels)e+=Math.pow(10,l/10);return e>0?10*CinderDMath.log10(e):-Infinity;};

/* ---- B from the ground ------------------------------------------------------------------------------------------ */
/* The battle's own ground, cell by cell: the share of each 100 m cell its buildings' footprints cover. Made once a
   battle (footprints do not move; a ruin still stands in the way of a sound). */
P.soundCoverage=function(){
 const W=this.map?+this.map.w||0:0,H=this.map?+this.map.h||0:0,bs=this.buildings||[];
 let C=this._soundB;
 if(C&&C.W===W&&C.H===H&&C.n===bs.length)return C;
 const c=SND.cell,cw=Math.max(1,Math.ceil(W/c)),ch=Math.max(1,Math.ceil(H/c)),area=new Float64Array(cw*ch),B=new Float32Array(cw*ch);
 let built=0;
 for(const b of bs){
  const w=+b.w||0,d=+b.d||0;if(!(w>0&&d>0))continue;
  built+=w*d;
  /* A footprint across a cell edge is shared out by its corners' cells, near enough for 100 m cells. */
  const i=clamp(Math.floor(b.x/c),0,cw-1),j=clamp(Math.floor(b.y/c),0,ch-1);
  area[j*cw+i]+=w*d;
 }
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
  const cellW=Math.min(c,W-i*c),cellH=Math.min(c,H-j*c),a=Math.max(1,cellW*cellH);
  B[j*cw+i]=clamp(area[j*cw+i]/a,0,1);
 }
 const mean=W*H>0?clamp(built/(W*H),0,1):0;
 return this._soundB={W,H,n:bs.length,cw,ch,B,mean};
};
/* B at a point of the battle's coordinates; off the map, the town's plan if there is one, else the window's mean. */
P.soundBAt=function(x     ,y     ){
 const C=this.soundCoverage();
 if(x>=0&&y>=0&&x<C.W&&y<C.H)return C.B[Math.floor(y/SND.cell)*C.cw+Math.floor(x/SND.cell)];
 const T=this.town,pl=T&&T.plan;
 if(pl&&pl.cells&&pl.cells.B&&pl.cw){
  const ox=(pl.window?pl.window.x:0)-(pl.origin?pl.origin.x:0),oy=(pl.window?pl.window.y:0)-(pl.origin?pl.origin.y:0);
  const i=Math.floor((x+ox)/(pl.cell||100)),j=Math.floor((y+oy)/(pl.cell||100));
  if(i>=0&&j>=0&&i<pl.cw&&j<pl.ch)return pl.cells.B[j*pl.cw+i];
 }
 return C.mean;
};
/* B along a path: the mean of its ends and its middle. */
P.soundBAlong=function(x0     ,y0     ,x1     ,y1     ){
 return(this.soundBAt(x0,y0)+this.soundBAt((x0+x1)/2,(y0+y1)/2)+this.soundBAt(x1,y1))/3;
};
/* (Lined 7.253) What a surface takes of a sound striking it, at 500 Hz to 1 kHz: the mean absorption coefficient of
   the material (approximate published figures; the absorber EST, a lining of mineral wool behind perforated steel, as
   indoor ranges are lined, 0.8 to 0.95 in that band). */
SND.absorb={concrete:.02,brick:.03,block:.05,plaster:.03,steel:.05,wood:.1,glass:.04,rubber:.05,absorber:.85};
/* A building that says what its inside is lined with (b.lining: {walls, ceiling, floor}, and anything in it with its own
   o.lining, a range's baffles) is heard as one room, the box inside its walls under its ceiling: its surfaces' mean
   absorption a = sum S_i a_i / S, its room constant R = S a / (1 - a), and its reverberation time by Eyring,
   T = 0.161 V / (-S ln(1 - a)); each face's share of a sound it gives back, sqrt(1 - a) of the pressure. A building that
   says nothing is null here: its rooms keep the battle's one mean (room.absorption), as before. */
P.roomAcoustics=function(b     ){
 if(!b||!b.lining)return null;
 if(b._acoustics&&b._acoustics.n===(this.objects||[]).length)return b._acoustics;
 const Lg=b.lining,A=SND.absorb,a=(m     )=>A[m]!=null?A[m]:.05,t=b.wallT||0;
 const w=Math.max(1,b.w-2*t),d=Math.max(1,b.d-2*t),h=b.ceiling||3;
 const Sf=w*d,Sc=w*d,Sw=2*(w+d)*h;
 let S=Sf+Sc+Sw,E=Sf*a(Lg.floor||'concrete')+Sc*a(Lg.ceiling||'concrete')+Sw*a(Lg.walls||'concrete');
 for(const o of this.objects||[]){if(o.building!==b.id||!o.lining)continue;const f=2*Math.max(o.w||0,o.d||0)*(o.h||1);S+=f;E+=f*a(o.lining);}
 const al=clamp(E/S,.01,.98),V=w*d*h;
 b._acoustics={alpha:al,S,V,R:S*al/(1-al),rt:.161*V/(-S*Math.log(1-al)),w,d,h,x0:b.x-w/2,x1:b.x+w/2,y0:b.y-d/2,y1:b.y+d/2,
  refl:{walls:Math.sqrt(1-a(Lg.walls||'concrete')),ceiling:Math.sqrt(1-a(Lg.ceiling||'concrete')),floor:Math.sqrt(1-a(Lg.floor||'concrete'))},n:(this.objects||[]).length};
 return b._acoustics;
};
/* The level reaching (hx, hy) from a source of L1 at (x, y). */
P.soundLevelAt=function(L1     ,x     ,y     ,hx     ,hy     ){
 const r=Math.hypot(hx-x,hy-y);
 return receivedLevel(L1,r,this.soundBAlong(x,y,hx,hy));
};

/* ---- what a sound is -------------------------------------------------------------------------------------------- */
/* A sound() of the battle as a level at a metre: {kind, L1, indoor}, or null for what does not carry (a reload, a
   footstep the men's own ears deal with). */
/* (Engines heard 7.312) The row of the table above that a vehicle's engine is: a landing craft's by its type, a convoy's
   lorry's by its class or its length, a battle vehicle's by its class; null for what has no engine heard here yet (a
   trailer has none; a rail car and a ship have engines of their own, not yet in this table). */
P.engineRow=function(v     ){
 const E=SND.engines;
 if(!v)return null;
 if(v.landingCraft)return E[v.spec&&v.spec.key]||E.lcvp;
 if(!v.vehicle)return E[v.truckClass]||(v.w>7?E.lowloader:E.truck);
 const k=v.vehicleClass,c=(S.vehicleClasses||{})[k];
 if(E[k])return E[k];
 if(!c||c.trailer||c.rail||c.ship)return null;
 return c.wheeled?E.guntruck:E[(c.mass||10)>40?'tank':'carrier'];
};
/* A vehicle's engine as it runs now: {L1, f, row}, L1 its level a metre off (dB) and f its note (Hz: its revs a second
   times its strokes a turn), or null when it is not running. The battle's own engine where the vehicle is a body
   (chassis.ts v.chd: its revs and throttle; none for a body with no engine, nor while nobody is at its controls);
   otherwise running while it is whole and, if a battle vehicle, driven, its revs and throttle by its speed (EST). From
   idle to working as the player's ear has it (vehicle-voice.ts levelOf):

       L1 = a + (b - a) clamp(0.55 throttle + 0.45 x, 0, 1),   x = (rpm - idle) / (governed - idle)   */
P.engineNow=function(v     ){
 if(!v||v.editorRemoved||v.departed||v.destroyed||v.knockedOut||v.sunk||v.alive===false||v.hp<=0)return null;
 if(v.systems&&v.systems.engine<=0||v.derelict&&v.derelict.mode==='stalled')return null;
 const row=this.engineRow(v);if(!row)return null;
 const a=row.dB[0],b=row.dB[1],B=S.chassisModel&&S.chassisModel.on===true?v._ch:null;
 let rpm=0,th=0,x=0;
 if(B){
  const D=v.chd;if(!D||!(D.rpm>0))return null;
  rpm=D.rpm;th=clamp(D.throttle||0,0,1);x=D.max>D.idle?clamp((rpm-D.idle)/(D.max-D.idle),0,1):0;
 }else{
  if(v.vehicle&&this.vehicleDriven&&!this.vehicleDriven(v))return null;
  const c=v.vehicle?(S.vehicleClasses||{})[v.vehicleClass]:null,top=c&&c.speed>0?c.speed:4;
  x=th=clamp(Math.abs(v.speedNow||0)/top,0,1);rpm=SND.engineRpm[0]+(SND.engineRpm[1]-SND.engineRpm[0])*x;
 }
 return{L1:a+(b-a)*clamp(.55*th+.45*x,0,1),f:rpm*row.fire/60,row};
};
P.soundSourceLevel=function(type     ,p     ){
 if(!p)return null;
 const indoor=!!(p.indoor!=null?p.indoor:this.indoors&&this.indoors(p));
 let L1=null,kind=type;
 if(type==='rifle'||type==='mg'){
  const shooter=p.weapon!==undefined?p:null;
  let spec=null;try{spec=shooter&&this.weaponSpec?this.weaponSpec(shooter):null;}catch(e){spec=null;}
  const pistol=!!(shooter&&(shooter.activeSlot==='secondary'||shooter.weapon==='PISTOL'));
  const peak=spec&&spec.sound&&SND.peaks[spec.sound]!=null?SND.peaks[spec.sound]:SND.peakByType[pistol?'pistol':type]||SND.peakByType.rifle;
  L1=peak-SND.shortReport-(shooter&&shooter.suppressor?SND.suppressor:0);
  kind=shooter&&shooter.suppressor?'suppressed':pistol?'pistol':type;
 }else if(type==='blast')L1=SND.levels.blast+10*CinderDMath.log10(clamp(p.blastScale||1,.2,8));
 else if(type==='rocket')L1=SND.levels.rocket;
 else if(type==='cannon')L1=SND.levels.cannon;
 else if(type==='scream')L1=SND.levels.scream;
 else if(type==='heli'||type==='rotor')L1=SND.levels.rotor;
 else if(type==='siren')L1=SND.levels.siren;
 else if(type==='shout')L1=SND.levels.shout;
 else if(type==='breach')L1=SND.levels.breach;
 if(L1==null)return null;
 return{kind,L1,indoor};
};

/* ---- the one way a sound goes ---------------------------------------------------------------------------------- */
const HEARERS       =[];
/* Reports summed together within a square and a second: shots of every kind (a firefight is rifles and a machine gun
   at once); anything else only with its own kind (boots running are not added to the gunfire beside them). */
const SHOTS=new Set(['rifle','mg','pistol','suppressed','cannon']);
S.soundHearers={
 add(name     ,fn     ){const i     =HEARERS.findIndex(h=>h.name===name);if(!fn){if(i>=0)HEARERS.splice(i       ,1);return;}if(i>=0)HEARERS[i]={name,fn};else HEARERS.push({name,fn});},
 list(){return HEARERS.map(h=>h.name);}
};
/* A sound at (x, y): summed with the reports of its square in the last second, then given to every hearer as
   ev = {kind, x, y, L1 (summed), single (this report's own), indoor, t, by, n}. */
P.soundEvent=function(kind     ,x     ,y     ,opts     ){
 opts=opts||{};
 const L1=+opts.L1;if(!(L1>0)||!(x>-1e9&&x<1e9&&y>-1e9&&y<1e9))return null;
 const q=SND.square,key=Math.floor(x/q)+':'+Math.floor(y/q)+':'+(opts.indoor?1:0)+':'+(SHOTS.has(kind)?'shot':kind);
 const acc=this._soundAcc||(this._soundAcc=new Map());
 let a=acc.get(key);const now=this.time;
 if(!a||now-a.t>SND.window){a={e:0,t:now,n:0,from:now};acc.set(key,a);}
 /* Within the second: the energies add; a report a second ago has left the sum (a decaying window). */
 const keep=Math.pow(.5,(now-a.t)/(SND.window/2));
 a.e=a.e*keep+Math.pow(10,L1/10);a.n=a.n*keep+1;a.t=now;
 if(acc.size>512)for(const [k,v] of acc)if(now-v.t>SND.window)acc.delete(k);
 const ev={kind,x,y,L1:10*CinderDMath.log10(a.e),single:L1,indoor:!!opts.indoor,t:now,by:opts.by??null,n:a.n};
 SND.stats.events++;
 for(let i=0;i<HEARERS.length;i++)HEARERS[i].fn.call(this,ev);
 /* The town hears each report once, as itself: it sums a second's reports in its own squares (town-lod.js), so the
    battle's running sum here would count every earlier report of the second again (the integration of B and D). */
 if(this.town&&this.townInput)this.townInput('sound',{kind,x,y,L1:ev.single,indoor:ev.indoor});
 return ev;
};
/* The level an event reaches a hearer at (hx, hy) with, his being indoors or not counted. With Stage 2's sound field
   on (sound-field.js, S.soundFieldModel) it is the field's: the sound round the buildings, not through them; on what the
   field does not cover (off the map), and with it off, the level function below. */
P.eventLevelAt=function(ev     ,hx     ,hy     ,hearerIndoor     ){
 const SF=S.soundFieldModel;
 if(SF&&SF.on&&this.soundFieldFor){const F=this.soundFieldFor(ev);if(F)return this.fieldLevelAt(F,hx,hy,hearerIndoor);}
 return this.eventLevelPlain(ev,hx,hy,hearerIndoor);
};
P.eventLevelPlain=function(ev     ,hx     ,hy     ,hearerIndoor     ){
 const shell=param('shellLoss',{windowsOpen:10}).windowsOpen||10;
 let L=this.soundLevelAt(ev.L1,ev.x,ev.y,hx,hy);
 const r=Math.hypot(hx-ev.x,hy-ev.y);
 /* Through a shell: out of the building it was made in, into the one he is in; one building's rooms share it. */
 if(ev.indoor&&!(hearerIndoor&&r<15))L-=shell;
 if(hearerIndoor&&!(ev.indoor&&r<15))L-=shell;
 return L;
};

/* ---- indoors: rooms, doorways and walls (Close Quarters 2; FLOW-1 as the Sound owner, design/CQB2.md §5.10) ------------

   Between two rooms a sound loses what the way between them takes off it, read from the building's plan, never from rays:
   through an open doorway about 6 dB, through a stud-and-drywall partition 33, a plank wall 30, a brick veneer 40, brick
   45, concrete 50 (sound transmission class figures for such walls, approximate [S approx., STC]; the doorway's 6 dB EST);
   through an open or broken window the shell's own 10 (S.livingParams.shellLoss). The way that loses least is the one the
   sound takes: room to room through the doorways, or straight through the walls between. Every listener of every side
   uses the same function, and so do bangs, doors, blows and footsteps when their owners come to it.
   P.indoorLoss(a, b): dB between points a and b (0 when both are outside, or in one room). Off (cqbFlowModel.calls), 0, the
   contract's answer. */
SND.indoor={doorway:6,window:10,tl:{frame:33,wood:30,veneer:40,brick:45,concrete:50,steel:50,sand:50,canvas:3},fallbackTL:40,maxHops:8,sample:.25};
const roomAtMemo=new WeakMap();
function placeOf(sim     ,p     ){
 const b=sim.buildingWith?sim.buildingWith(p,.3):null;
 if(!b)return null;
 const plan=sim.planOf(b);if(!plan)return null;
 let r=null;
 for(const q of plan.rooms)if(p.x>q.x0-.3&&p.x<q.x1+.3&&p.y>q.y0-.3&&p.y<q.y1+.3){
  if(!r)r=q;
  else{const c=(z     )=>Math.min(p.x-z.x0,z.x1-p.x,p.y-z.y0,z.y1-p.y);if(c(q)>c(r))r=q;}
 }
 return r?{b,plan,r}:{b,plan,r:null};
}
/* The walls of a building, by material: interior and exterior, read once from its standing structures. */
function wallsOf(sim     ,b     ){
 let W=roomAtMemo.get(b);
 if(W&&W.v===sim.gridVersion)return W;
 const count     ={int:{},ext:{}};
 for(const o of sim.objects||[]){
  if(o.building!==b.id||o.furniture||!(o.hp>0)||!o.material)continue;
  const edge=Math.abs(Math.abs(o.x-b.x)-b.w/2)<.6||Math.abs(Math.abs(o.y-b.y)-b.d/2)<.6;
  const k=edge?'ext':'int';count[k][o.material]=(count[k][o.material]||0)+Math.max(o.w,o.d);
 }
 const top=(c     )=>{let m=null,v=0;for(const k in c)if(c[k]>v){v=c[k];m=k;}return m;};
 const tl=(m     )=>m&&SND.indoor.tl[m]!=null?SND.indoor.tl[m]:SND.indoor.fallbackTL;
 W={v:sim.gridVersion,int:tl(top(count.int)||top(count.ext)),ext:tl(top(count.ext)||top(count.int))};
 roomAtMemo.set(b,W);
 return W;
}
/* Room to room through the openings: Dijkstra over the plan's rooms and the outside (-1), 6 dB a doorway, 10 a window. */
function openingLoss(plan     ,from     ,to     ){
 const key=from+'>'+to;
 const M=plan._cqbLoss||(plan._cqbLoss=new Map());
 if(M.has(key))return M.get(key);
 const I=SND.indoor,best=new Map([[from,0]]),open=[[0,from]];
 while(open.length){
  let k=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[k][0])k=i;
  const [L,r]=open.splice(k,1)[0];
  if(r===to)break;
  if(L>(best.get(r)??Infinity))continue;
  const step=(o     ,loss     )=>{const n=L+loss;if(n<(best.get(o)??Infinity)){best.set(o,n);open.push([n,o]);}};
  for(const d of plan.doors){if(!d.rooms.includes(r))continue;const o=d.rooms[0]===r?d.rooms[1]:d.rooms[0];step(o,I.doorway);}
  if(r>=0){for(const w of plan.windows||[])if(w.room===r)step(-1,I.window);}
  else for(const w of plan.windows||[])step(w.room,I.window);
 }
 const out=best.get(to)??Infinity;
 M.set(key,out);
 return out;
}
/* Straight through: the walls the line between the points crosses, each at its transmission loss. */
function wallLoss(sim     ,A     ,B     ,a     ,b     ){
 const I=SND.indoor,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/I.sample));
 let loss=0,cb=A?A.b:null,cr=A&&A.r?A.r.id:-1;
 const blds=[A&&A.b,B&&B.b];
 for(let k=1;k<=n;k++){
  const p={x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n};
  let here=-1,hb=null;
  for(const bb of blds){if(!bb||hb)continue;if(Math.abs(p.x-bb.x)<bb.w/2&&Math.abs(p.y-bb.y)<bb.d/2){hb=bb;const plan=sim.planOf(bb);for(const q of plan.rooms)if(p.x>q.x0&&p.x<q.x1&&p.y>q.y0&&p.y<q.y1){here=q.id;break;}}}
  /* Within one building: a change of room is an interior wall; the gap no room record covers is the wall itself, and a
     room reached from it after coming in through the shell is not another wall. In or out of a building: the shell. */
  if(hb===cb){
   if(!hb||here<0||here===cr)continue;
   if(cr>=0)loss+=wallsOf(sim,hb).int;
   cr=here;continue;
  }
  if(cb)loss+=wallsOf(sim,cb).ext;
  if(hb)loss+=wallsOf(sim,hb).ext;
  cb=hb;cr=here;
 }
 return loss;
}
P.indoorLoss=function(a     ,b     ){
 if(!(S.cqb2Part&&S.cqb2Part('cqbFlowModel','calls'))||!a||!b)return 0;
 const A=placeOf(this,a),B=placeOf(this,b);
 if(!A&&!B)return 0;
 if(A&&B&&A.b===B.b&&A.r&&B.r&&A.r===B.r)return 0;
 /* Through the openings: within one building room to room; between buildings, out of one and into the other. */
 let open;
 const ra=A&&A.r?A.r.id:-1,rb=B&&B.r?B.r.id:-1;
 if(A&&B&&A.b===B.b)open=openingLoss(A.plan,ra,rb);
 else open=(A?openingLoss(A.plan,ra,-1):0)+(B?openingLoss(B.plan,-1,rb):0);
 const through=wallLoss(this,A,B,a,b);
 return Math.min(open,through);
};
/* How a level spreads inside one room: the direct sound and the room's reverberant field, Lp = L1 + 11 + 10 log10(1/(4 pi
   r^2) + 4/R), R the room constant S a/(1 - a), with the room's surfaces S (floor, ceiling, walls at 2.6 m) and an
   absorption a of 0.25 for a furnished room [E]. Nearly flat beyond the critical distance: a shout in a small room is loud
   in every corner of it. Outside a room, the free field. */
SND.room={height:2.6,absorption:.25};
P.roomLevel=function(L1     ,r     ,room     ){
 r=Math.max(.5,r);
 if(!room)return L1-20*CinderDMath.log10(r);
 const w=Math.max(1,room.x1-room.x0),d=Math.max(1,room.y1-room.y0),h=SND.room.height,a=SND.room.absorption;
 const Sx=2*w*d+2*(w+d)*h,R=Sx*a/(1-a);
 return L1+11+10*CinderDMath.log10(1/(4*Math.PI*r*r)+4/R);
};
P.placeOfSound=function(p     ){return placeOf(this,p);};

/* ---- what a noise brings (§5.16, CC9): the arrivals currency, one owner -------------------------------------------
   P.expectedArrivals(at, level, horizon, opts): who is expected to come to a noise of `level` dB at a metre made at
   `at`, within `horizon` seconds. Each listener believed to be about (opts.who: an array of points with {speed}; else the
   side opts.by's picture of the enemy and the infected it has seen; else every enemy and infected the battle has) hears
   it if the level reaching him through the ground and the walls stands out of the background by his margin, and comes at
   his speed by the way (the crow's line and a third, EST). Returns {n, within, first, list:[{x,y,t}]}; melee's go-quiet
   calculus and FORCES' mode price read it, so both price noise the same way. Off, null (the contract's answer). */
SND.arrivals={margin:10,detour:1.33,walk:1.4,infected:1.2,keep:12};
P.expectedArrivals=function(at     ,level     ,horizon     ,opts     ){
 if(!(S.cqb2Part&&S.cqb2Part('cqbFlowModel','calls'))||!at||!(level>0))return null;
 opts=opts||{};horizon=horizon??60;
 const A=SND.arrivals,T=this.soundBackground()+A.margin;
 const who=[];
 if(Array.isArray(opts.who))for(const w of opts.who)who.push(w);
 else{
  const by=opts.by;
  for(const u of this.units||[]){
   if(!u.alive||u.incapacitated||u.vehicle||u.pw||u.civilian)continue;
   if(by!=null&&u.team===by)continue;
   if(by!=null&&!u.zombie){
    /* The side's picture: a man is believed about if one of the side's sections has a report of him in the last minute. */
    let known=false;for(const key in this.sectionAI||{}){const sec=this.sectionAI[key];if(sec.team!==by)continue;
     for(const r of this.sectionPicture(key))if(this.time-r.time<60&&Math.hypot(r.x-u.x,r.y-u.y)<8){known=true;break;}if(known)break;}
    if(!known)continue;
   }
   who.push({x:u.x,y:u.y,speed:u.zombie?A.infected:A.walk});
  }
  if(this.Z&&this.Z.open&&this.forInfectedNear)this.forInfectedNear(at.x,at.y,600,(v     )=>{if(v.alive&&!v.editorRemoved)who.push({x:v.x,y:v.y,speed:A.infected});});
 }
 const list=[];
 for(const w of who){
  const r=Math.hypot(w.x-at.x,w.y-at.y);
  const L=this.soundLevelAt(level,at.x,at.y,w.x,w.y)-this.indoorLoss(at,w);
  if(L<T)continue;
  const t=r*A.detour/Math.max(.2,w.speed||A.walk);
  if(t<=horizon)list.push({x:w.x,y:w.y,t});
 }
 list.sort((p,q)=>p.t-q.t);
 return{n:who.length,within:list.length,first:list.length?list[0].t:null,list:list.slice(0,A.keep)};
};
})();
