/* GENERATED from src/cold.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — cold: a man's core temperature in the water and the wind, cold shock, swim failure, hypothermia and its
   care, and men swimming (S.coldModel).

   THE IDEA. The Vir at the thaw is a degree or two above freezing, with floes in it. A man who goes into it is not
   killed by hypothermia first; he is killed in the first minute by the cold shock (a gasp he cannot stop and breathing
   he cannot hold, so the water he goes under with goes into him), in the next ten or twenty by his arms (the muscles
   cool, he cannot swim, and a man who cannot swim and has nothing to float him goes under), and only after that, in
   the hour, by his core: shivering, then confusion, then unconsciousness, then the heart (Golden and Tipton's four
   stages; Giesbrecht's "one minute, ten minutes, one hour"). What saves him is what he is wearing and what he knows:
   a drysuit keeps his core for hours and blunts the shock, a life vest keeps his face up when he cannot, men who train
   in cold water gasp less, and a man who has been taught keeps still in the heat-escape posture, or huddles with his
   crew, instead of swimming for a bank he cannot reach. And it does not stop when he is out: wet clothes in the night
   wind go on taking heat, his core goes on falling for a while as the cold blood comes back from his limbs, and a man
   who has been in the water half an hour can die as he is lifted out of it, standing up on the hoist's strop, when the
   water's pressure on his legs is gone (circum-rescue collapse) — the reason a pararescueman lifts him lying down.

   THE HEAT. His core in degrees, a single store (his mass at 3.47 kJ/kg K, as wing-course.js). What he makes: about
   90 W at rest, shivering up to 350 W more (wing-course.js's figures), driven at once by cold on his skin and by his
   core, and failing between 34 and 30.5 °C, less of both when he has lost blood; more when he walks. What he loses:
   a conductance from his core to the water or the air times the difference. In water it is about 25 W/K for a lightly
   clothed man of 78 kg (his tissue's insulation, vasoconstricted, against water that takes all the skin offers), which
   with the shivering above gives the survival curves' times (Hayward, Eckerson and Collis 1975; the Coast Guard's table:
   core to 30 °C in about 1.2 h at 0 °C, 1.7 at 5, 2.7 at 10, holding still in a life jacket); swimming takes 35% more,
   the heat-escape posture or a huddle 30% less (the same work). A wetsuit lets through about four-tenths of it and a
   drysuit with its undergarment a fifth (EST). In air the clothing is in series with the tissue: about 5.4 W/K dry and
   7.6 wet (wing-course.js's clothing, EST), more in wind. He is larger or leaner than the reference: more surface for his
   mass, or less fat over his muscle, cools him faster (physique.js's mass and fat, EST).
   COLD SHOCK in the first one to three minutes in water under 15 °C, by how cold, blunted by a suit and by training in
   cold water (EST: habituation takes about two-fifths off it): no breath held, no swimming worth the name, panic in a
   man of little nerve; the water he went under with, aspirated, by the same.
   SWIM FAILURE as his arms cool: about ten minutes at 0 °C, twenty at 5, forty at 10 (EST from Tipton's trials),
   longer in a suit and keeping still; his hands go first, and with them the radio's buttons and the hoist's clip.
   HYPOTHERMIA: shivering spoils his hands below 35.5 °C, his decisions slow below 34, he gives up swimming below 32, is
   unconscious below 30, and below 28 his heart may stop each minute (EST, the clinical bands). Clotting slows below
   35 and with acid blood (the lethal triad, capped: trades.js's clotting reads u.coldClot).
   AFLOAT, AND THE AIRWAY. Whether his mouth is out of the water is a sum in kilograms (weight in water). For him: his
   body, by its fat and the air in his lungs (Siri's densities, fat 0.90 and the rest 1.10 kg/l, EST 3.5 l of air: a
   lean man a little short of floating, a fat one a little over); the air in his wet clothes for the first minute or two
   (EST 2 kg, gone in about a minute and a half); a drysuit's air (EST 6 kg); a vest inflated (an aircrew's under the
   arms EST 13 kg, a collar vest EST 15 kg: the 150 N class). Against him: his kit by its weight in water (EST, each by
   its weight and what it is made of): plates 3.5 kg (ceramic on polyethylene, half their 7 kg), the carrier and its
   soft armour 1 kg (aramid, soaked), a round two and a half times its bullet (brass and lead: 10 g a 5.56 mm round), a
   grenade 0.27 kg, his gun by its kind (a carbine 2.2 kg: steel and aluminium at four times water's density), his helmet
   0.3 kg, his boots 0.4 kg; and, upright, his head held clear (EST 2 kg). What that leaves he holds up by treading:
   EST 6 kg for a man of middling fitness (a quarter less for the least fit, a third more for the fittest), a quarter
   less in boots, half again with fins; less in panic (thrashing, x0.6; the cold shock's own danger is in his breath,
   below); less as his arms cool, from the first minute, to a quarter of it when they fail. Holding a
   share of his best tires him (EST: all of it for two minutes, as the fourth power of the share: two-thirds for about
   ten minutes, half for half an hour); more than he can hold he fights for, up to twice it, until he is spent (about
   half a minute); spent he holds half. When he cannot, his mouth is under: a conscious man holds his breath (EST 25 s,
   10 s in the cold shock: Tipton's breath-holding in cold water; half again for men habituated to it) and then breathes
   water. An unconscious man holds nothing: his mouth is where his flotation puts it (a collar vest turns him face up
   with it EST 12 cm clear, SOLAS's 120 mm; a vest under the arms keeps him up but lets his head fall where it will,
   forward into the water or back, EST -3 to +5 cm by how he lies; a drysuit's air in its legs tips him face down; a mate
   holding his chin EST 10 cm; sinking, under), against the waves: the backwater's wind sea (JONSWAP's fetch-limited
   height, Hs = 0.0016 U sqrt(F/g), EST fetch 1 km), the water standing over his mouth for the share of the time a
   Gaussian sea of that height stands over it. Water breathed is not given back: EST 40 s of it drowns a man.
   SHEDDING. A man his kit holds under, or at his limit, gets out of it, the heaviest first: the carrier on its quick
   release (plates, soft armour, the magazines and grenades in its pouches, the breaching charges), then his gun, then
   his helmet; his boots stay (EST: laced boots take minutes to get off in the water, and he will need them ashore).
   Drilled men (the special operations trades and aircrew: the Army's combat water survival test ends with an
   equipment ditch under water, aircrew train in the dunker) take EST 8 s for the carrier and 3 s for the others,
   anyone else three times as long, cold hands longer (handlingFactor's rule), and while his hands are at it he only
   kicks (half his lift); a man in panic does nothing until it passes. A drilled man gets out of his carrier anyway as
   soon as he can, as nobody swims in plates. What he lets go stays in the river: a man who let his rifle go comes
   ashore without one.
   CARE (injuries.js's tier, given in MARCH order after the bleeding, the airway, the breath and the circulation): out of
   the water, wet clothes cut off, the hypothermia kit by a man of tactical combat casualty care and up, an insulated
   litter round it by a pararescueman or a special operations medic; their blood runs through a warmer (trades.js).

   SWIMMERS. A man of a Pristan battle in water too deep to stand in swims: not by moveMan (his movementFactor is 0, as a
   man in the air is) but by the system below, towards his goal at his own pace, with the current, tiring; seen as a
   head (eyeWeight), hit only in it (bodyVolumes), his eyes and that head at the surface (bodyK); a combat swimmer under
   on a rebreather leaves no bubbles and is not seen at all. Out of the water only where the bank shelves or by a ladder
   (sim.ladders: he climbs the one he made for, or one he is swept against), never up a quay wall. The battle's ground
   over the water is the top of whatever deck stands there; a deck on piles or a span (a jetty, a gangway) is not ground
   to a man in the water under it, who swims beneath it in the channel's water, while a hull's deck and a pontoon are
   solid to the water. Pressed against something solid by the current he works along it, his hands on it, rather than
   stopping dead. A man of no orders decides by his nerve and his training (SERE for aircrew): for a
   bank he can reach before his arms go, his evasion plan's place (u.evasion), a floating thing to cling to (sim.floats),
   a huddle with his crew, or still in the heat-escape posture; he keeps a hurt mate's face up; he calls on his survival
   radio while his hands still work.

   Gated: a Pristan battle (sim.scenario==='pristan') looks for men in deep water; sim.coldWater set as well for the
   cold. In any other battle the men keep out of deep water by their routes and nobody is looked for in it, but a man
   something puts into it (a jumper come down in a lake: paratroopers.ts hands him over by coldEnter) is the water's
   while he is in it: what floats him against his kit, what he gets out of, where he swims, whether he comes up. Only this
   file gives a man u.coreT. S.coldModel.on is the switch. Every figure is EST unless its source is named, and this is a
   gameplay model ordered by the sources, not a medical one. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
const DM=root.CinderDMath;

const COLD=S.coldModel||(S.coldModel={on:true});
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('coldModel'))L.push('coldModel');}
Object.assign(COLD,{
 deep:1.25,                 // m: water a man cannot stand in (waters.js WATER.stand)
 footing:1.1,               // m: ...and where a swimmer finds his feet again (a little shallower, so the edge does not flicker)
 wade:.3,                   // m: shallower than this he is wet only to the boots
 air:{indoor:12},           // °C in a house's rooms at night in April, unheated (EST); the night air is the mission's
 /* (Marching order 7.386) ashore, outside Pristan: every man's core followed once the battle's air is colder than this (°C,
    EST: at 12 °C a man sitting in issue clothes loses 5.4 x 25 = 135 W against the 90 he makes, the first air in which
    sitting still cools him), how often the air is looked at again (s), and the air in a vehicle's cab or hull (°C, EST) */
 land:{below:12,look:10,cab:12},
 heat:{
  cap:3470,                 // J/kg K (wing-course.js)
  met:90,walk:250,          // W at rest; W more walking or working (EST)
  shiver:{max:350,core:250,from:36.6,full:34,stop:30.5},
  g:{water:25,wetAir:7.6,dryAir:5.4,kit:1.5,litter:1},
  wind:.05,                 // more of the air's share for each m/s of wind (wing-course.js)
  kitHeat:40,               // W from the chemical blanket (EST)
  rewarmMax:2.5,            // °C an hour at most, a shivering man in a bag (EST)
  suit:{none:1,flight:1,wetsuit:.4,drysuit:.2},
  dryInSuit:.8,             // a drysuit out of the water: dry under it, a little warmer than a uniform (EST)
  act:{float:1,swim:1.35,tow:1.35,tread:1.35,thrash:1.35,hold:1.35,help:.7,huddle:.7,cling:1},
  ref:{mass:78,fat:.18}
 },
 afterdrop:{base:.3,perMin:.015,max:1,tau:600},
 shock:{from:15,span:12,secs:[60,180],full:.25,suit:{none:1,flight:1,wetsuit:.45,drysuit:.12},inured:.6,gasp:.2,vest:.3,panic:1.2},
 arms:{base:10,perC:7.5,suit:{none:1,flight:1,wetsuit:2.5,drysuit:4},still:.6,warm:600,hands:1.6},
 hypo:{shiverHands:35.5,confused:34,apathy:32,out:30,wake:30.5,arrest:28,arrestPerMin:.05,arrestScale:1.5},
 triad:{from:35,perC:.12,floor:.5,acid:{from:.7,k:1.2,floor:.6},cap:.45},
 afloat:{
  body:{fat:.9,lean:1.1,lungs:3.5},          // kg/l (Siri); l of air in his lungs, half a breath (EST)
  clothes:{kg:2,tau:90},                     // kg of air in wet clothes at first; s it takes to go
  drysuit:6,vest:{lpu:13,vest:15},           // kg
  head:2,                                    // kg to hold his mouth clear, upright
  kit:{plates:3.5,soft:1,grenade:.27,helmet:.3,boots:.4,round:2.5,roundDefault:.01,breach:.3,
   gun:{RIFLE:2.2,MEDIC:2.2,SCOUT:2.2,ENGINEER:2.2,INTERP:2.2,HELM:2.2,MARKSMAN:3.5,SNIPER:4,MG:6,AT:4,ANTIMAT:9,PISTOL:.6,default:2.2}},
  lift:{base:6,fit:[.75,1.33],boots:.75,fins:1.5,panic:.6,armsLeft:.25,spent:.5,hands:.5},
  endure:{all:120,exp:4},                    // s he holds all he can; the share's power
  surge:{times:2,spent:30},                  // more than he can hold: up to twice it, spent in s
  breath:{hold:25,shock:10,inured:1.5,lethal:40},
  mouth:{vest:.12,lpu:[-.03,.05],drysuit:-.12,none:-.3,held:.1},   // m of the mouth over the still water, unconscious
  sea:{k:.0016,fetch:1000,                   // JONSWAP's growth; m of open water the wind has (EST)
   /* a boat's wake as it goes by, added to the wind's sea (EST: 5 cm of wave for each m/s it makes over 2, by the root of
      its length over 5 m, falling off as the root of the distance past 10 m, felt to 60 m) */
   wake:{per:.05,from:2,near:10,reach:60}},
  shed:{carrier:8,gun:3,helmet:3,untrained:3,strain:.7}
 },
 under:.6,                  // m: the least a deck's top stands over the water for a swimmer to pass beneath it (EST)
 climbHands:.2,             // his hands' share left that still holds a ladder's rungs (EST)
 lift:{after:30,base:.08,perMin:.004,perC:.05,max:.5,horizontal:.15,boat:.5,wade:.3,ladder:.8},
 swim:{fins:.75,light:.6,boots:.45,heavy:.25,charge:.4,tow:.55,spent:.2,tire:2400,rest:600},
 see:{rate:.5,range:.3},
 radio:{every:120,hands:.35,strobeAt:1500},
 huddle:{r:20,close:1.8},
 kitSecs:{pj:60,socm:70,medic:75,tccc:90},
 trained:{seal:true,pj:true,swcc:true},        // cold water is their work: the shock blunted
 sere:{aircrew:true,pj:true,seal:true,swcc:true,delta:true,ranger:true,cct:true},
 drilled:{aircrew:true,pj:true,seal:true,swcc:true,delta:true,ranger:true,cct:true},  // an equipment ditch under water
 stats:{entered:0,left:0,shocked:0,aspirated:0,drowned:0,failed:0,arrests:0,collapses:0,calls:0,shed:0}
});
const H=COLD.heat;
const swimOn=(sim     )=>COLD.on===true&&!!sim&&(sim.scenario==='pristan'||!!(sim.cold&&sim.cold.swimmers&&sim.cold.swimmers.length));
const coldOn=(sim     )=>swimOn(sim)&&!!sim.coldWater;
const nameOf=(sim     ,u     )=>sim.ensurePerson?.(u)?.name||(u&&u.squad)||'a man';
function dice(sim     ,...a       ){let h=((sim.operationSeed||sim.seed||1)^0x2c1b3c6d)>>>0;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const tempOf=(sim     )=>{const W=sim.coldWater||{};return{w:W.tempC??1.5,a:W.airC??((W.tempC??1.5)+1),wind:W.wind??2};};
/* (Marching order 7.386) THE COLD ASHORE. Outside Pristan, once the battle's own air (footing.ts airTempC) is colder than
   COLD.land.below, every man's core is followed as Pristan's are: the same heat (coldHeat, in the battle's air and wind,
   through what he wears, with the work he is doing as the heat he makes), and the same slow thinking and cold hands when it
   falls. The air is looked at again every COLD.land.look seconds (a battle's air moves with its hours, not its steps). */
const landOn=(sim     )=>{
 if(COLD.on!==true||!sim||sim.scenario==='pristan'||!sim.airTempC)return false;
 const L=sim._coldLand||(sim._coldLand={at:-1e9,on:false,a:15,wind:0});
 if(sim.time-L.at>=COLD.land.look||sim.time<L.at){L.at=sim.time;L.a=sim.airTempC();L.on=L.a<COLD.land.below;L.wind=sim.wind&&sim.wind.speed>0?sim.wind.speed:0;}
 return L.on;
};
const coldHere=(sim     )=>coldOn(sim)||landOn(sim);
S.coldLandOn=landOn;
/* his heat balance in the air as he is dressed (W: what he makes less what he loses; below nought his core falls): made his
   heat (W), kit the share of the uniform's conductance his dress lets through (1 the uniform alone, loads.ts S.layerShare) */
S.coldAirBalance=function(u     ,sim     ,made        ,kit        ){
 const L=sim&&sim._coldLand,Ta=L?L.a:sim&&sim.airTempC?sim.airTempC():15,wind=1+H.wind*(L?L.wind:0);
 const body=sim&&sim.bodyOf?sim.bodyOf(u):null,mass=body&&body.mass>0?body.mass:H.ref.mass,fat=body&&body.fat>0?body.fat:H.ref.fat;
 const bK=Math.pow(mass/H.ref.mass,2/3)*clamp(Math.sqrt(H.ref.fat/Math.max(.05,fat)),.7,1.5);
 const G=H.g.dryAir*wind*bK*(kit>0?kit:1),core=u&&u.coreT!==undefined?u.coreT:37;
 return made-G*(core-Ta);
};
S.coldHeatModel=H;
if(S.soldierShape&&S.soldierShape.fields&&!S.soldierShape.fields.includes('coreT'))S.soldierShape.fields.push('coreT');

/* ---- the record ---------------------------------------------------------------------------------------------------- */

/* A man's cold record, and his core from now on (only in a cold battle). */
P.coldOf=function(u     ){
 if(!u.cold)u.cold={in:false,since:null,minutes:0,entries:0,out:null,how:null,shockUntil:0,shockS:0,panic:false,
  arms:0,armsFailed:false,hands:1,wet:0,debt:0,care:null,minT:37,last:{x:u.x,y:u.y},lastDepth:0,thinkAt:0,lifted:null,
  water:0,shed:[]};
 if(u.coreT===undefined&&coldOn(this)){u.coreT=37;u.cold.minT=37;}
 return u.cold;
};
/* What floats him: a vest that rights a man (a collar), an aircrew's vest under the arms, a drysuit's trapped air. */
P.coldFloat=function(u     ){return u.lpu==='vest'||u.lpu==='lpu'?u.lpu:u.immersion==='drysuit'?'drysuit':null;};
P.coldHeavy=function(u     ){return!!(u.armour&&u.armour.plate)&&!(u.swimmer&&u.swimmer.ditched);};
const STAT=(k     )=>{COLD.stats[k]=(COLD.stats[k]||0)+1;};

/* Into the water. `fell`: he went in head and all (off a quay, out of a boat that went over, a ditched aircraft's
   cabin) rather than walked or let himself down; when the caller does not say, he fell unless he was wading a moment
   ago. Called by the system below when it finds a man in deep water, or by a mission putting a swimmer in. */
P.coldEnter=function(u     ,opts     ){
 if(!u||u.swimmer)return u&&u.swimmer;
 opts=opts||{};
 const C=this.coldOf(u),first=!C.entries;
 /* back in within a couple of minutes of getting out: the shock is spent, and he did not fall */
 const again=C.out!=null&&this.time-C.out<120;
 C.in=true;C.since=this.time;C.entries++;C.out=null;C.how=null;STAT('entered');
 const fell=again?false:opts.fell!=null?!!opts.fell:!(C.lastDepth>COLD.wade&&Math.hypot(u.x-C.last.x,u.y-C.last.y)<3);
 u.swimmer={since:this.time,goal:null,why:null,by:'self',mode:'float',hold:null,heldBy:null,cling:null,under:false,
  charge:opts.charge||0,tire:0,shed:null,ditched:false,arrived:null,think:0,depth:0,surface:0,k:1,
  breath:COLD.afloat.breath.hold,strain:0,up:true};
 u.swimmer.roe=u.roe;u.path=[];u.goal=null;u.roe='hold';u.aimTarget=null;
 const trained=!!(u.trade&&(COLD.trained[u.trade]||u.fins));
 /* (his plates and kit are the second's sum: what floats him against what pulls him down, coldAfloat; he gets out of
    what he must, coldWaterRisks) */
 /* the survival radio wetted */
 const R=u.survivalRadio;if(R&&R.ok&&first&&dice(this,u.id,1301)<(R.wetFail||0))R.ok=false;
 if(coldOn(this)&&!again){
  const T=tempOf(this),K=COLD.shock;
  const s=clamp((K.from-T.w)/K.span,0,1)*(K.suit[u.immersion||'none']??1)*(trained?K.inured:1);
  C.shockS=s;
  if(s>.02){
   STAT('shocked');
   /* how long it holds him goes with how hard it hits: from a quarter of a bare man's shock up it runs its minute to three,
      a slighter one (a drysuit and hood leave only the face; a trained man is inured) is over sooner, in proportion (EST),
      not a minute whatever its size */
   C.shockUntil=this.time+(K.secs[0]+(K.secs[1]-K.secs[0])*s*(.7+.6*dice(this,u.id,C.entries,1303)))*Math.min(1,s/K.full);
   const p=this.ensurePerson?.(u),nerve=p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5;
   C.panic=dice(this,u.id,C.entries,1305)<s*(1-nerve)*K.panic;
   /* the gasp, under water */
   if(fell&&dice(this,u.id,C.entries,1307)<K.gasp*s*(this.coldFloat(u)?K.vest:1)){
    C.aspirated=this.time;STAT('aspirated');
    if(!this.coldFloat(u)&&dice(this,u.id,1309)<.5&&!u.dead){this.coldDrown(u,'drowned: the cold took his breath as he went in');return null;}
    C.shockUntil+=60;
   }
  }
 }
 this.coldEvent(u,(fell?'is in the water':'goes into the water')+(C.panic?', gasping and panicking':C.shockS>.3?', gasping':''));
 const st=this.coldState();if(!st.swimmers.includes(u))st.swimmers.push(u);
 return u.swimmer;
};
/* Out of the water: by `how` ('wade', 'ladder', 'boat', 'vertical' on a strop or a penetrator, 'horizontal' in a litter).
   A man who has been in long, or is cold, may collapse as the water lets go of him (circum-rescue collapse). */
P.coldLeave=function(u     ,how     ){
 const Sw=u&&u.swimmer;if(!Sw)return;
 const C=this.coldOf(u),mins=(this.time-(C.since??this.time))/60;
 u.swimmer=null;STAT('left');
 C.in=false;C.out=this.time;C.how=how||'wade';C.minutes+=mins;
 if(Sw.hold!=null){const h=this.unitById(Sw.hold);if(h&&h.swimmer&&h.swimmer.heldBy===u.id)h.swimmer.heldBy=null;}
 if(Sw.heldBy!=null){const h=this.unitById(Sw.heldBy);if(h&&h.swimmer&&h.swimmer.hold===u.id){h.swimmer.hold=null;h.swimmer.mode='float';}}
 if(coldOn(this)&&u.coreT!==undefined){
  const A=COLD.afterdrop;
  C.debt=Math.min(A.max,C.debt+(A.base+A.perMin*mins)*clamp((37-u.coreT)/3+.3,0,1));
  C.wet=u.immersion==='drysuit'?0:1;
  this.coldLiftCheck(u,C.how,mins);
 }
 if(u.roe==='hold'&&Sw.roe!==undefined)u.roe=Sw.roe;
 /* on his own feet again (in a boat or on a cable he is the craft's or the aircraft's to place) */
 if(u.alive&&(C.how==='wade'||C.how==='ladder')){u.posture='crouch';if(Sw.goal&&Sw.by==='order'&&dist(u,Sw.goal)>2&&this.pathTo)u.path=this.pathTo(u,Sw.goal);}
 this.coldEvent(u,'is out of the water ('+(({wade:'waded out',ladder:'up a ladder',boat:'into a boat',vertical:'lifted on a strop',horizontal:'lifted in a litter'}       )[C.how]||C.how)+') after '+Math.round(mins)+' min');
};
/* What the lift risks, for whoever lifts him (rotors' hoist: a litter after about half an hour in the water). */
P.coldLiftAdvice=function(u     ){
 const C=u&&u.cold,mins=C&&C.in?(this.time-(C.since??this.time))/60:C?C.minutes:0,T=u&&u.coreT!==undefined?u.coreT:37;
 const L=COLD.lift,v=mins<L.after&&T>=33?0:clamp(L.base+L.perMin*Math.max(0,mins-L.after)+L.perC*Math.max(0,35-T),0,L.max);
 return{minutes:Math.round(mins*10)/10,coreT:Math.round(T*10)/10,horizontal:mins>=L.after||T<33,risk:{vertical:v,horizontal:v*L.horizontal,boat:v*L.boat}};
};
P.coldLiftCheck=function(u     ,how     ,mins     ){
 const A=this.coldLiftAdvice(u),L=COLD.lift;
 const r=A.risk.vertical*(how==='vertical'?1:how==='horizontal'?L.horizontal:how==='boat'?L.boat:how==='ladder'?L.ladder:L.wade);
 /* (once for a time in the water: a man who finds his feet at the edge and slips back is not lifted twice) */
 if(u.cold.lifted&&this.time-u.cold.lifted.t<300)return;
 u.cold.lifted={how,risk:r,minutes:Math.round(mins),t:this.time};
 if(r>0&&!u.dead&&dice(this,u.id,u.cold.entries,1311)<r){
  STAT('collapses');
  this.coldEvent(u,'collapses as he comes out of the water ('+how+', '+Math.round(mins)+' min in it): his heart has stopped');
  this.incapacitate(u,true,'collapsed coming out of the water');
 }
};
P.coldDrown=function(u     ,why     ){STAT('drowned');this.coldEvent(u,why.replace(/^drowned: /,'has drowned: '));this.incapacitate(u,true,why);};
/* ---- afloat: what holds him up and what pulls him down (the header's sum, in kg of weight in water) ---------------- */

/* What his kit weighs in the water now, as he has it. */
P.coldKitKg=function(u     ){
 const K=COLD.afloat.kit,A=u.armour;
 let kg=0;
 if(A&&A.plate)kg+=K.plates;
 if(A&&A.soft)kg+=K.soft;
 if(A&&A.helmet)kg+=K.helmet;
 if(!u.noFirearm){
  const W=S.weaponProfiles&&u.weaponId?S.weaponProfiles[u.weaponId]:null;
  kg+=((u.rounds||0)+(u.reserveRounds||0))*(W&&W.mass>0?W.mass*K.round:K.roundDefault);
  kg+=K.gun[u.weapon]??K.gun.default;
 }
 kg+=(u.grenades||0)*K.grenade;
 /* (A mate's hands 7.251) a breacher's charges are his charges (u.charges) */
 if(u.breach&&u.breach.charge&&(u.charges|0)>0)kg+=(u.charges|0)*K.breach;
 if(u.immersion!=='drysuit')kg+=K.boots;
 return kg;
};
/* His sum: up (his body, the air in his clothes or his suit, his vest), down (his kit), net (over nought, he floats). */
P.coldAfloat=function(u     ){
 const F=COLD.afloat,Sw=u.swimmer;
 const body=this.bodyOf?this.bodyOf(u):null,mass=body&&body.mass>0?body.mass:H.ref.mass,fat=body&&body.fat>0?body.fat:H.ref.fat;
 const own=mass*(fat/F.body.fat+(1-fat)/F.body.lean)+F.body.lungs-mass;
 const air=u.immersion==='drysuit'?F.drysuit:F.clothes.kg*DM.exp(-(Sw?this.time-Sw.since:0)/F.clothes.tau);
 const vest=u.lpu==='lpu'?F.vest.lpu:u.lpu==='vest'?F.vest.vest:0;
 const down=this.coldKitKg(u),up=own+air+vest;
 return{up,down,net:up-down};
};
/* What he can hold up by treading, kg (the header's figures), as he is now. */
P.coldLift=function(u     ){
 const F=COLD.afloat.lift,C=u.cold,Sw=u.swimmer;
 const fit=this.heartOf?this.heartOf(u).fitness:.6;
 let L=F.base*(F.fit[0]+(F.fit[1]-F.fit[0])*clamp(fit,0,1))*(u.fins?F.fins:F.boots);
 if(C&&C.panic&&this.time<C.shockUntil)L*=F.panic;
 /* his arms weaken as they cool, from the first minute, to a quarter of their lift when they fail: swim failure is the end
    of that weakening, not a cliff at the end of it (held full until three-quarters of the way there, a man without a vest
    wore out treading at the same minute in water at 1.5 and at 5 °C, whatever the cold was doing to his arms) */
 L*=1-(1-F.armsLeft)*(C?clamp(C.arms,0,1):0);
 if(Sw&&Sw.tire>=1)L*=F.spent;
 if(Sw&&Sw.shed)L*=F.hands;
 return L;
};
/* How far the water stands over an unconscious man's mouth, m below nought: his flotation's doing (the header). */
P.coldMouth=function(u     ){
 const M=COLD.afloat.mouth;
 if(u.swimmer&&u.swimmer.heldBy!=null)return M.held;
 if(u.lpu==='vest')return M.vest;
 /* a vest under the arms leaves his head where it falls: forward into the water or back, by how he lies */
 if(u.lpu==='lpu')return M.lpu[0]+(M.lpu[1]-M.lpu[0])*dice(this,u.id,u.cold?u.cold.entries:0,1331);
 if(u.immersion==='drysuit')return M.drysuit;
 return M.none;
};
/* The share of the time the water stands over a mouth at `mouth` metres (the wind sea on the backwater: the header). */
function erfc(x     ){const z=Math.abs(x),t=1/(1+.3275911*z),y=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*DM.exp(-z*z);return x>=0?y:2-y;}
P.coldWash=function(mouth     ,x     ,y     ){
 const F=COLD.afloat.sea,T=tempOf(this);
 let sd=F.k*Math.max(0,T.wind)*Math.sqrt(F.fetch/9.81)/4;
 /* a boat going by near him: its wake's waves on the wind's (the launch at speed past a man in a collar vest) */
 if(x!=null){
  const V=F.wake;let h=0;
  for(const c of this.riverCraft||[]){
   if(c.state==='SUNK'||c.state==='GONE')continue;
   const v=Math.hypot(c.vx||0,c.vy||0),d=Math.hypot(c.x-x,c.y-y);
   if(v>V.from&&d<=V.reach)h=Math.max(h,V.per*(v-V.from)*Math.sqrt(((c.T&&c.T.len)||5)/5)*Math.sqrt(V.near/Math.max(V.near,d)));
  }
  if(h>0)sd=Math.hypot(sd,h/4);
 }
 if(!(sd>1e-6))return mouth<0?1:0;
 return .5*erfc(mouth/(sd*Math.SQRT2));
};
/* What he gets out of next, if anything, and how long it takes him (the header's SHEDDING). */
const SHED=['carrier','gun','helmet'];
/* (a jumper's harness is the first thing he gets out of in the water: paratroopers.ts sets him to it) */
const SHED_WORDS     ={carrier:'his carrier and its plates',gun:'his weapon',helmet:'his helmet',harness:'his parachute harness'};
P.coldHas=function(u     ,item     ){
 const A=u.armour;
 if(item==='carrier')return!!(A&&(A.plate||A.soft))||(u.reserveRounds||0)>0||(u.grenades||0)>0||!!(u.breach&&u.breach.charge&&(u.charges|0)>0);
 if(item==='gun')return!u.noFirearm;
 if(item==='helmet')return!!(A&&A.helmet);
 return false;
};
P.coldDrilled=function(u     ){return!!(u.trade&&COLD.drilled[u.trade]);};
P.coldShedSecs=function(u     ,item     ){
 const F=COLD.afloat.shed,C=u.cold;
 return(F[item]||5)*(this.coldDrilled(u)?1:F.untrained)*(1+1.2*(1-(C?C.hands:1)));
};
/* It comes off: the carrier with what is in its pouches, the weapon with the rounds in it, the helmet. */
P.coldShed=function(u     ,item     ){
 const C=this.coldOf(u);
 if(item==='carrier'){
  /* (Carriers 7.179) the carrier itself goes, not only what is in it (body-armour.ts u.armour.carrier) */
  if(u.armour)u.armour={...u.armour,plate:null,soft:null,carrier:false};
  u.magazines=[];u.reserveRounds=0;u.spareMagazines=[];u.grenades=0;
  if(u.grenadeLoad)for(const k in u.grenadeLoad)u.grenadeLoad[k]=0;
  if(u.breach&&u.breach.charge&&(u.charges|0)>0)u.charges=0;
  if(u.swimmer)u.swimmer.ditched=true;
  this.syncReserve?.(u);
 }else if(item==='gun'){u.noFirearm=true;u.rounds=0;u.reserveRounds=0;u.magazines=[];u.aimTarget=null;u.meleeArm='hands';this.syncReserve?.(u);}
 /* (the goggles are on the helmet, and go with it) */
 else if(item==='helmet'){if(u.armour)u.armour={...u.armour,helmet:null};if(u.headgear==='helmet')u.headgear='bare';u.nightSight=false;}
 C.shed.push(item);STAT('shed');
 this.coldEvent(u,'gets out of '+SHED_WORDS[item]+' in the water');
};
/* (kept for a caller of A8's: out of his carrier at once) */
P.coldDitch=function(u     ){if(this.coldHas(u,'carrier'))this.coldShed(u,'carrier');};
P.coldState=function(){return this.cold||(this.cold={swimmers:[],tracked:[],events:[]});};
P.coldEvent=function(u     ,text     ){
 const st=this.coldState();st.events.push({t:Math.round(this.time),by:u.id,team:u.team,text:nameOf(this,u)+' '+text});
 if(st.events.length>400)st.events.splice(0,st.events.length-400);
 this.log?.('COLD',nameOf(this,u)+' '+text+'.');
};
/* A mission's order: swim to a point (a hull's side, a boat, a landing). `opts`: {charge (kg carried), under (on a
   rebreather, submerged), why}. A man not yet in the water goes in feet first where he stands (over a boat's side: the
   craft's code lets him off first). */
P.coldSwimTo=function(u     ,at     ,opts     ){
 if(!u||!at||u.dead||u.aboardHost||!swimOn(this))return false;
 opts=opts||{};
 if(!u.swimmer)this.coldEnter(u,{fell:false,charge:opts.charge});
 const Sw=u.swimmer;if(!Sw)return false;
 /* sent to a ladder's foot he makes for the ladder, and is not there until he is on it (coldMind, coldSwimStep) */
 const L=(this.ladders||[]).find((l     )=>Math.hypot(l.x-at.x,l.y-at.y)<1);
 Sw.goal=L?{x:at.x,y:at.y,ladder:L}:{x:at.x,y:at.y};Sw.by='order';Sw.why=opts.why||null;Sw.arrived=null;
 if(opts.charge!=null)Sw.charge=opts.charge;
 Sw.under=!!(opts.under&&u.rebreather);
 return true;
};
/* The current where he is, m/s: along the nearest course of the river, faster in the middle (waters.js's channels and
   their flow; EST: half the flow at the edge, 1.2 times it mid-stream). */
function courseAt(sim     ,x     ,y     ){
 let best=null,bd=Infinity;
 for(const ch of sim.channels||[]){
  if(!ch.segs||!ch.bbox||x<ch.bbox.x0||x>ch.bbox.x1||y<ch.bbox.y0||y>ch.bbox.y1)continue;
  for(const s of ch.segs){
   const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(s.len*s.len),0,1);
   const d=Math.hypot(x-(s.ax+dx*t),y-(s.ay+dy*t));
   if(d<bd){bd=d;best={ch,ux:dx/s.len,uy:dy/s.len,d};}
  }
 }
 return best;
}
P.coldCurrentAt=function(x     ,y     ){
 const c=courseAt(this,x,y);
 if(!c||!c.ch.flow||c.d>=c.ch.width/2)return{x:0,y:0};
 const F=c.ch.flow,speed=Math.hypot(F.x,F.y),sign=c.ux*F.x+c.uy*F.y>=0?1:-1,q=clamp(c.d/(c.ch.width/2),0,1);
 const v=speed*(1.2-.7*q*q);
 return{x:c.ux*sign*v,y:c.uy*sign*v};
};
/* The water as a man in it finds it at (x, y): {d, g, s}, its depth, the ground under it and its surface (one shared
   record: read it at once). The battle's ground over the river is the top of whatever deck stands there (duel-arenas.js:
   men walk on decks); under a deck on piles or a span (a jetty, a gangway) standing clear of the water there is the
   channel's water over its bed (the ground as it lies without the decks: waters.js's terrainHeightAt on the prototype,
   which the battle's own ground of tops stands in front of). A hull's deck and a pontoon are solid to the water. */
const OVER     ={d:0,g:0,s:0};
const spanTop=(t     )=>!t.hull&&(t.kind==='jetty'||t.kind==='gangway'||t.piles===true);
function waterAt(sim     ,x     ,y     ){
 const d=sim.waterDepth?sim.waterDepth(x,y):0,g=sim.heightAt?sim.heightAt(x,y)||0:0;
 OVER.d=d;OVER.g=g;OVER.s=g+d;OVER.c=false;
 const G=sim.duelGround;
 if(d>0||!G||!G.tops||!P.terrainHeightAt)return OVER;
 let t=null;
 for(const q of G.tops)if(x>=q.x0&&x<q.x1&&y>=q.y0&&y<q.y1){t=q;break;}
 if(!t||!spanTop(t))return OVER;
 const c=courseAt(sim,x,y);
 if(!c||c.d>=c.ch.width/2||c.ch.level==null)return OVER;
 const lv=c.ch.level,bed=P.terrainHeightAt.call(sim,x,y);
 if(!(bed<lv)||t.z<lv+COLD.under)return OVER;
 OVER.d=lv-bed;OVER.g=bed;OVER.s=lv;OVER.c=true;
 return OVER;
}
P.coldWaterAt=function(x     ,y     ){const W=waterAt(this,x,y);return{d:W.d,g:W.g,s:W.s};};

/* ---- each second: who is in the water, their minds, and the heat ------------------------------------------------- */

P.coldSecond=function(dt     ){
 const st=this.coldState(),cold=coldOn(this),now=this.time;
 const swimmers=[];
 /* (outside a Pristan battle only the men already handed to the water are followed: the header) */
 for(const u of this.scenario==='pristan'?this.units:st.swimmers.slice()){
  if(u.vehicle||u.zombie||u.editorRemoved)continue;
  const free=!u.aboardHost&&!u.onCable&&!u.onRope&&!u.inAir&&!u.mounted&&u.carriedBy==null;
  let depth=free&&this.waterDepth?this.waterDepth(u.x,u.y):0;
  /* a man already in the water is in it under a jetty's deck too (a man on the deck is on it) */
  if(u.swimmer&&free)depth=waterAt(this,u.x,u.y).d;
  if(u.swimmer){
   if(!free)this.coldLeave(u,u.onCable?(u.onCable.litter?'horizontal':'vertical'):u.aboardHost?'boat':'wade');
   else if(depth<=COLD.footing)this.coldLeave(u,'wade');
  }else if(free&&depth>COLD.deep&&!u.dead)this.coldEnter(u,{});
  if(u.swimmer&&!(u.dead&&!this.coldFloat(u)))swimmers.push(u);
  if(u.cold){u.cold.last.x=u.x;u.cold.last.y=u.y;u.cold.lastDepth=depth;}
  else if(depth>COLD.wade&&!u.dead&&swimOn(this)){this.coldOf(u);u.cold.lastDepth=depth;}
  if(!cold||u.dead)continue;
  /* the cold: a man wet, a man in it, a casualty on the cold ground */
  if(u.coreT===undefined&&(depth>COLD.wade||u.incapacitated))this.coldOf(u);
  if(u.coreT!==undefined)this.coldHeat(u,dt,depth);
 }
 st.swimmers=swimmers;
 for(const u of swimmers)if(!u.dead){
  if(u.alive)this.coldMind(u,dt);
  if(!u.dead&&u.swimmer)this.coldWaterRisks(u,dt);
  /* the water's airway is the water's question, not the ground's: injuries.js's clock for a man out on his back is held */
  if(u.injury&&!this.conscious?.(u))u.injury.unattendedSince=now;
 }
};

/* His heat this second. */
P.coldHeat=function(u     ,dt     ,depth     ,air      ){
 const C=u.cold,T0=u.coreT,Tm=tempOf(this),v=u.vitals;
 /* (Long way down 7.358) the air somewhere other than the battle's ground (a man high under a canopy): its own
    temperature (°C), the wind he makes going through it (m/s), and what his dress lets through of it (a share) */
 const indoor=!air&&!u.swimmer&&this.indoors&&this.indoors(u);
 const Ta=air?air.a:indoor?COLD.air.indoor:Tm.a,wind=air?1+H.wind*air.wind:indoor?1:1+H.wind*Tm.wind;
 const body=this.bodyOf?this.bodyOf(u):null,mass=body&&body.mass>0?body.mass:H.ref.mass,fat=body&&body.fat>0?body.fat:H.ref.fat;
 const bK=Math.pow(mass/H.ref.mass,2/3)*clamp(Math.sqrt(H.ref.fat/Math.max(.05,fat)),.7,1.5);
 const frac=u.swimmer?1:depth>COLD.wade?clamp((depth-COLD.wade)/(COLD.deep-COLD.wade),0,1):0;
 const care=C.care&&!u.swimmer&&frac===0?C.care:null;
 let G,env;
 if(care){G=care.litter?H.g.litter:H.g.kit;env=Ta;}
 else{
  const air=(u.immersion==='drysuit'?H.g.dryAir*H.dryInSuit:H.g.dryAir+(H.g.wetAir-H.g.dryAir)*clamp(C.wet,0,1))*wind;
  const water=H.g.water*(H.suit[u.immersion||'none']??1);
  G=frac*water+(1-frac)*air;env=frac*Tm.w+(1-frac)*Ta;
 }
 G*=bK*(air&&air.kit>0?air.kit:1);
 const loss=G*(T0-env);
 /* (Marching order 7.386) ashore, the heat he makes is the work he is doing (effort.ts's Pandolf power, standing to
    marching under his load) in place of the rest-and-walk pair; and what chills his skin to shivering is the part of his
    loss his work does not cover: a man marching in the cold makes more than he loses and does not shiver, a man standing
    still in it does. In the water (no work given) the skin's drive is the loss itself, as it was. */
 const work=air&&air.made>0&&!u.swimmer;
 /* shivering: driven by the cold on his skin and by his core, failing as the core falls; less with blood lost */
 const Sh=H.shiver,skin=clamp((work?Math.max(0,loss-air.made):loss)/(H.g.water*30),0,1),core=T0<Sh.from?clamp((Sh.from-T0)*Sh.core/Sh.max,0,1):0;
 const fail=T0>=Sh.full?1:T0<=Sh.stop?0:(T0-Sh.stop)/(Sh.full-Sh.stop);
 const bloodK=v?clamp((v.blood-.45)/.4,.25,1):1;
 const walking=!u.swimmer&&u.alive&&u.path&&u.path.length&&u.posture!=='prone'?H.walk:0;
 const make=((work?air.made:H.met)+Sh.max*Math.max(skin,core)*fail)*bloodK+(work?0:walking)+(care?H.kitHeat:0);
 let net=make-loss;
 if(net<0&&u.swimmer)net*=H.act[u.swimmer.mode]??1;
 let dT=net*dt/(mass*H.cap);
 if(dT>0)dT=Math.min(dT,H.rewarmMax/3600*dt,Math.max(0,37-T0));
 /* the afterdrop: the cold blood of his limbs coming home */
 if(C.debt>0){const d=C.debt*(1-DM.exp(-dt/COLD.afterdrop.tau));dT-=d;C.debt-=d;if(C.debt<1e-4)C.debt=0;}
 u.coreT=T0+dT;
 if(u.coreT<C.minT)C.minT=u.coreT;
 /* wet clothes dry slowly in a night's air (EST: three hours), at once when they are cut off */
 if(!u.swimmer&&frac===0&&C.wet>0)C.wet=Math.max(0,C.wet-dt/10800);
 if(frac>0&&u.immersion!=='drysuit')C.wet=1;
 /* the arms: cooling in the water, warming out of it */
 if(u.swimmer){
  const A=COLD.arms,still=u.swimmer.mode==='float'||u.swimmer.mode==='help'||u.swimmer.mode==='huddle'||u.swimmer.mode==='cling';
  const fit=this.heartOf?this.heartOf(u).fitness:.6;
  const tFail=A.base*DM.exp(Tm.w/A.perC)*(A.suit[u.immersion||'none']??1)*(.8+.4*fit)*60;
  C.arms+=dt/tFail*(still?A.still:1);
  if(!C.armsFailed&&C.arms>=1){C.armsFailed=true;if(this.conscious?this.conscious(u):u.alive){STAT('failed');this.coldEvent(u,'can no longer swim: his arms have gone');}}
 }else if(C.arms>0){C.arms*=DM.exp(-dt/COLD.arms.warm);if(C.arms<.5)C.armsFailed=false;}
 C.hands=clamp(1-COLD.arms.hands*C.arms,0,1);
 this.coldHypo(u,dt);
};
/* What his core does to him: out below 30, his heart below 28; and to his clotting. */
P.coldHypo=function(u     ,dt     ){
 const T=u.coreT,Y=COLD.hypo,I=u.injury;
 if(I&&!u.dead){
  if(T<Y.out){
   const why='unconscious: hypothermia';
   if(!I.out||I.out.why!==why)I.out={until:this.time+2,why,hard:.3,from:this.time};else I.out.until=this.time+2;
   if(!u.incapacitated)this.incapacitate(u,false,why);
  }else if(I.out&&I.out.why==='unconscious: hypothermia'&&T<Y.wake)I.out.until=this.time+2;
 }
 if(T<Y.arrest&&!u.dead&&dice(this,u.id,Math.floor(this.time),1313)<Y.arrestPerMin*DM.exp((Y.arrest-T)/Y.arrestScale)*dt/60){
  STAT('arrests');this.coldEvent(u,'is dead of the cold: his heart stopped at '+T.toFixed(1)+' °C');
  this.incapacitate(u,true,'hypothermia: the heart stopped');return;
 }
 /* the lethal triad: cold slows clotting, and so does acid blood (blood lost); never below a cap */
 const R=COLD.triad,v=u.vitals;
 const kc=T<R.from?Math.max(R.floor,1-R.perC*(R.from-T)):1;
 const ka=v&&v.blood<R.acid.from?Math.max(R.acid.floor,1-(R.acid.from-v.blood)*R.acid.k):1;
 const k=Math.max(R.cap,kc*ka);
 if(k<1||u.coldClot!==undefined)u.coldClot=k;
};

/* ---- the water's dangers, each second ----------------------------------------------------------------------------- */

P.coldWaterRisks=function(u     ,dt     ){
 const Sw=u.swimmer,C=u.cold,F=COLD.afloat,B=F.breath,now=this.time;
 const conscious=this.conscious?this.conscious(u):u.alive,able=conscious&&u.alive,shock=now<(C.shockUntil||0),panic=C.panic&&shock;
 /* what his hands are at comes off when its time is up; a man out, or in panic, lets it be */
 if(Sw.shed&&(!able||panic))Sw.shed=null;
 if(Sw.shed&&now>=Sw.shed.until){this.coldShed(u,Sw.shed.item);Sw.shed=null;}
 const A=this.coldAfloat(u),need=F.head-A.net;
 /* what next: a drilled man out of his carrier at once (nobody swims in plates); anyone out of the next thing while
    it holds him at his limit or under */
 if(able&&!panic&&!Sw.shed){
  const next=SHED.find(it=>this.coldHas(u,it));
  if(next&&(next==='carrier'&&this.coldDrilled(u)||need>this.coldLift(u)*F.shed.strain))Sw.shed={item:next,until:now+this.coldShedSecs(u,next)};
 }
 /* his mouth: clear, or under */
 let up=true,wash=0;
 if(able){
  const L=this.coldLift(u);
  if(need<=0)Sw.strain=0;
  else if(need<=L){Sw.strain=need/L;Sw.tire=Math.min(1,Sw.tire+dt/(F.endure.all*Math.pow(Sw.strain,-F.endure.exp)));}
  else if(need<=L*F.surge.times&&Sw.tire<1){Sw.strain=need/L;Sw.tire=Math.min(1,Sw.tire+dt/F.surge.spent);}
  else{Sw.strain=L>0?need/L:9;up=false;}
 }else if(conscious){Sw.strain=0;up=need<=0;}       // hurt past moving a limb: as high as he floats, his head his own
 else{Sw.strain=0;wash=A.net<0?1:this.coldWash(this.coldMouth(u),u.x,u.y);up=wash<1e-6;}
 Sw.up=up;
 /* his breath: held under while he is awake, back as he breathes, water once it has gone; an unconscious man's water
    for as long as it stands over his mouth. Water breathed stays. */
 const cap=(shock?B.shock:B.hold)*(COLD.trained[u.trade]?B.inured:1);
 if(conscious){
  if(up)Sw.breath=Math.min(cap,(Sw.breath??cap)+dt);
  else{Sw.breath=Math.min(cap,Sw.breath??cap)-dt;if(Sw.breath<0){C.water+=-Sw.breath;Sw.breath=0;}}
 }else C.water+=dt*wash;
 if(C.water>=B.lethal)this.coldDrown(u,!conscious?'drowned: unconscious in the water':SHED.some(it=>this.coldHas(u,it))&&A.down>this.coldLift(u)?'drowned: pulled under by his kit':'drowned: he could not keep his head up');
};

/* ---- a swimmer's own mind, each second -------------------------------------------------------------------------- */

P.coldMind=function(u     ,dt     ){
 const Sw=u.swimmer,C=u.cold;
 const fl=this.coldFloat(u),still=fl?(this.coldSere(u)?'help':'float'):'tread';
 if(Sw.shed){Sw.mode='tread';u.intent='In the water: getting out of '+SHED_WORDS[Sw.shed.item];return;}
 if(C&&this.time<C.shockUntil){Sw.mode=C.panic?'thrash':fl?'float':'tread';u.intent=C.panic?'In the water: gasping, thrashing':'In the water: gasping, getting his breath back';return;}
 if(u.coreT!==undefined&&u.coreT<COLD.hypo.apathy){Sw.mode=fl?'float':'tread';Sw.hold=null;u.intent='In the water: too cold to swim';return;}
 /* holding a mate's face up */
 if(Sw.hold!=null){
  const h=this.unitById(Sw.hold);
  if(!h||h.dead||!h.swimmer||C.armsFailed){if(h&&h.swimmer&&h.swimmer.heldBy===u.id)h.swimmer.heldBy=null;Sw.hold=null;}
  else if(dist(u,h)>1.2){Sw.goal={x:h.x,y:h.y};Sw.mode='swim';u.intent='Swimming to '+nameOf(this,h);return;}
  else{h.swimmer.heldBy=u.id;Sw.mode='hold';u.intent='In the water: holding '+nameOf(this,h)+'\'s face up';
   if(Sw.by!=='order'&&this.time>=(Sw.think||0)){Sw.think=this.time+5;Sw.goal=this.coldBankNear(u,this.coldReach(u)*.6);}return;}
 }
 /* a mission's order */
 if(Sw.by==='order'&&Sw.goal){
  /* (a ladder he can still climb is no place to stop short of: within a metre and a half of its foot he swims on until
     his hands are on it, or the current takes him off it again) */
  if(dist(u,Sw.goal)<1.5&&!(Sw.goal.ladder&&C.hands>COLD.climbHands)){Sw.arrived??=this.time;Sw.mode=still;u.intent='In the water: at '+(Sw.why||'his mark');}
  else{Sw.mode=C.armsFailed?still:'swim';u.intent=(Sw.under?'Swimming under':'Swimming')+(Sw.why?' to '+Sw.why:'');}
  return;
 }
 if(this.time<(Sw.think||0)){this.coldSignals(u);return;}
 Sw.think=this.time+3+dice(this,u.id,Math.floor(this.time),1319)*2;
 /* a hurt mate whose face nobody is keeping up */
 if(!C.armsFailed&&!(Sw.tire>=.9)){
  const m=this.coldMateToHold(u);
  if(m){Sw.hold=m.id;Sw.goal={x:m.x,y:m.y};Sw.mode='swim';u.intent='Swimming to '+nameOf(this,m);return;}
 }
 /* how far he can swim before his arms go, and where to */
 const reach=this.coldReach(u),ev=u.evasion,R=Math.min(reach,450);
 let goal=null,why=null;
 if(ev&&dist(u,ev)<=R&&!this.coldHostileNear(u,ev)){goal={x:ev.x,y:ev.y};why=ev.label||'the evasion point';}
 else{const b=this.coldBankNear(u,R);if(b){goal=b;why=b.ladder?'a ladder':'the bank';}}
 if(goal&&!C.armsFailed){Sw.goal=goal;Sw.why=why;Sw.mode='swim';Sw.cling=null;u.intent='Swimming for '+why;this.coldSignals(u);return;}
 /* nothing he can reach: hold on to something, huddle with his crew, or keep still */
 Sw.goal=null;
 const f=this.coldFloatNear(u,30);
 if(f){if(Math.hypot(f.x-u.x,f.y-u.y)<1.5){Sw.cling=f;Sw.mode='cling';u.intent='In the water: holding on to wreckage';}else{Sw.goal={x:f.x,y:f.y};Sw.why='wreckage';Sw.mode='swim';u.intent='Swimming for the wreckage';}this.coldSignals(u);return;}
 const crew=this.coldCrewNear(u);
 if(crew.length>=2&&fl){
  let cx=u.x,cy=u.y;for(const m of crew){cx+=m.x;cy+=m.y;}cx/=crew.length+1;cy/=crew.length+1;
  if(Math.hypot(cx-u.x,cy-u.y)>COLD.huddle.close){Sw.goal={x:cx,y:cy};Sw.why='the others';Sw.mode='swim';u.intent='Swimming to the others to huddle';}
  else{Sw.mode='huddle';u.intent='In the water: huddled with the others';}
  this.coldSignals(u);return;
 }
 Sw.mode=still;u.intent=still==='help'?'In the water: still, knees up, waiting':still==='float'?'In the water: floating':'In the water: treading water';
 this.coldSignals(u);
};
/* How far he believes he can swim before his arms fail (his own sense of it, with a margin: EST three-fifths). */
P.coldReach=function(u     ){
 const C=u.cold;if(!C||!u.swimmer)return 0;
 if(!coldOn(this))return 2000;
 const Tm=tempOf(this),A=COLD.arms,fit=this.heartOf?this.heartOf(u).fitness:.6;
 const tFail=A.base*DM.exp(Tm.w/A.perC)*(A.suit[u.immersion||'none']??1)*(.8+.4*fit)*60;
 return Math.max(0,(1-C.arms)*tFail*this.coldPace(u,true)*.6);
};
P.coldSere=function(u     ){return!!(u.trade&&COLD.sere[u.trade]);};
/* The nearest place he can get out: a ladder (sim.ladders: [{x, y, top}]), or a bank that shelves, not a quay wall; not
   by an enemy he has seen. Looked for along rays across the river's course from him (and round him where there is none). */
P.coldBankNear=function(u     ,R     ){
 let best=null,bd=R;
 /* a ladder as far as his stroke makes it against the current along the bank: one upstream of him in a current he cannot
    swim against is no way out (a crewman made for the ladder above him, the current carried him past its foot, and he swam
    at the quay wall under it for the rest of his strength) */
 const v=this.coldPace(u,true);
 for(const L of this.ladders||[]){
  const dx=L.x-u.x,dy=L.y-u.y,d=Math.hypot(dx,dy);if(d>=bd||this.coldHostileNear(u,L))continue;
  let far=d;
  if(v>0&&d>1){const cu=this.coldCurrentAt(L.x,L.y),made=v+(cu.x*dx+cu.y*dy)/d;if(made<=.05)continue;far=d*v/made;}
  if(far<bd){bd=far;best={x:L.x,y:L.y,ladder:L};}
 }
 const c=courseAt(this,u.x,u.y),angles=[];
 /* the water's surface he would come out of */
 const lv=u.swimmer&&u.swimmer.depth>0?u.swimmer.surface:c&&c.ch.level!=null?c.ch.level:Infinity;
 if(c){for(const s of [1,-1]){const a=DM.atan2(c.ux*s,-c.uy*s);angles.push(a,a+.45,a-.45,a+.9,a-.9);}}
 else for(let i=0;i<16;i++)angles.push(i/16*Math.PI*2);
 for(const a of angles){
  const ca=DM.cos(a),sa=DM.sin(a);
  for(let r=2;r<=bd;r+=2){
   const x=u.x+ca*r,y=u.y+sa*r;
   if(x<1||y<1||x>this.map.w-1||y>this.map.h-1)break;
   if(waterAt(this,x,y).d>.9)continue;
   /* the first ground on this ray (a jetty's deck is none: he swims under it): a bank he can wade out on, if it shelves
      and is free, or nothing this way */
   /* ...and it shelves only if where he would find his feet coming in is no more than half a metre over the water: a
      quay's face is three and a half, and its foot can be shallow enough to pass for a bank by the depth alone (a crewman
      swam to the quay wall and stayed against it, "swimming for the bank") */
   let fx=x,fy=y;
   for(let q=r-1.75;q<r;q+=.25){const qx=u.x+ca*q,qy=u.y+sa*q;if(waterAt(this,qx,qy).d<=COLD.footing){fx=qx;fy=qy;break;}}
   const wadeable=(this.heightAt?this.heightAt(fx,fy):0)<=lv+.5;
   if(wadeable&&!(this.blocked&&this.blocked(x,y,.3))&&waterAt(this,x-ca*2.5,y-sa*2.5).d<=COLD.deep+.9&&!this.coldHostileNear(u,{x,y})&&r<bd){bd=r;best={x,y};}
   break;
  }
 }
 return best;
};
/* An enemy he has seen lately near that place. */
P.coldHostileNear=function(u     ,p     ){
 const m=u.memory;if(m&&this.time-m.time<120&&Math.hypot(m.x-p.x,m.y-p.y)<60)return true;
 for(const id of u.seen||[]){const e=this.entity?this.entity(id):this.unitById(id);if(e&&Math.hypot(e.x-p.x,e.y-p.y)<60)return true;}
 return false;
};
/* Floating things (sim.floats: wreckage, a capsized boat): [{x, y, moored?, sunk?}]. */
P.coldFloatNear=function(u     ,R     ){
 let best=null,bd=R;
 for(const f of this.floats||[]){if(f.sunk)continue;const d=Math.hypot(f.x-u.x,f.y-u.y);if(d<bd){bd=d;best=f;}}
 return best;
};
/* His own side in the water near him, awake. */
P.coldCrewNear=function(u     ){
 const out=[];
 for(const v of this.coldState().swimmers)if(v!==u&&v.alive&&v.team===u.team&&!v.dead&&dist(u,v)<COLD.huddle.r)out.push(v);
 return out;
};
/* A mate in the water who cannot keep his own face up (out, or hurt and without a vest that rights him), whom nobody holds. */
P.coldMateToHold=function(u     ){
 let best=null,bd=25;
 for(const v of this.coldState().swimmers){
  if(v===u||v.dead||v.team!==u.team||!v.swimmer||v.swimmer.heldBy!=null&&v.swimmer.heldBy!==u.id)continue;
  if(this.conscious?.(v)&&v.alive)continue;
  if(v.lpu==='vest')continue;
  const d=dist(u,v);if(d<bd){bd=d;best=v;}
 }
 return best;
};
/* The aircrew's signals, while his hands still work: the radio every two minutes, the strobe when a friendly aircraft is
   near enough to look for it (SERE: show nothing until the rescuers are close). */
P.coldSignals=function(u     ){
 const R=u.survivalRadio,C=u.cold,K=COLD.radio;
 if(!R)return;
 if(R.ok&&C.hands>=K.hands&&(R.lastCall==null||this.time-R.lastCall>=K.every)&&this.time>=(C.shockUntil||0))this.survivalCall(u);
 if(u.irStrobe===false&&R.calls>0&&C.hands>.1){
  for(const h of this.rotors||[]){if(h.team===u.team&&(!this.rotorLive||this.rotorLive(h))&&Math.hypot(h.x-u.x,h.y-u.y)<K.strobeAt){u.irStrobe=true;this.coldEvent(u,'switches on his strobe');break;}}
 }
};
/* A call on the survival radio: where he is (to the radio's error), whether he can answer the questions that prove who
   he is (a confused man may not), and his state in his own words. Read by the mission (sim.survivalCalls). */
P.survivalCall=function(u     ){
 const R=u.survivalRadio;if(!R||!R.ok)return null;
 const C=this.coldOf(u),T=u.coreT,e=R.err||15;
 const confused=T!==undefined&&T<COLD.hypo.confused&&dice(this,u.id,R.calls,1321)<(COLD.hypo.confused-T)*.25||!!(u.injury&&u.injury.tbi>.3);
 const call={t:Math.round(this.time),by:u.id,name:nameOf(this,u),team:u.team,err:e,
  x:u.x+(dice(this,u.id,R.calls,1323)-.5)*2*e,y:u.y+(dice(this,u.id,R.calls,1325)-.5)*2*e,
  inWater:!!u.swimmer,hurt:!!(u.wounds&&u.wounds.length),auth:!confused,
  text:(u.swimmer?'in the water'+(u.swimmer.mode==='cling'?', holding on to wreckage':u.swimmer.mode==='huddle'?', with the others':''):'ashore')+(confused?', confused':'')};
 (this.survivalCalls||(this.survivalCalls=[])).push(call);
 R.calls++;R.lastCall=this.time;STAT('calls');
 this.coldEvent(u,'calls on his survival radio ('+call.text+(call.auth?'':'; he cannot answer the authentication')+')');
 return call;
};

/* ---- each step: the swimmers move ---------------------------------------------------------------------------------- */

P.coldSwimStep=function(dt     ){
 const st=this.coldState();
 for(const f of this.floats||[]){if(f.moored||f.sunk)continue;const c=this.coldCurrentAt(f.x,f.y);f.x+=c.x*dt;f.y+=c.y*dt;}
 for(const u of st.swimmers){
  const Sw=u.swimmer;if(!Sw)continue;
  const c=this.coldCurrentAt(u.x,u.y);
  let vx=c.x,vy=c.y;
  if(Sw.cling&&!Sw.cling.sunk){u.x=Sw.cling.x+DM.cos(u.id)*.8;u.y=Sw.cling.y+DM.sin(u.id)*.8;this.coldSurface(u);continue;}
  if(Sw.heldBy!=null){const h=this.unitById(Sw.heldBy);if(h&&h.swimmer&&h.swimmer.hold===u.id&&dist(u,h)<2){u.x=h.x-DM.cos(h.angle||0)*.7;u.y=h.y-DM.sin(h.angle||0)*.7;this.coldSurface(u);continue;}}
  /* at the foot of the ladder he made for (or was sent to), he climbs it, if his hands still hold its rungs: a ladder is
     climbed from the water beside it, and nothing there pushes him into the wall */
  if(u.alive&&Sw.goal&&u.cold.hands>COLD.climbHands){
   const L=Sw.goal.ladder||(Sw.by==='order'?(this.ladders||[]).find((l     )=>Math.hypot(l.x-Sw.goal.x,l.y-Sw.goal.y)<1):null);
   if(L&&Math.hypot(L.x-u.x,L.y-u.y)<1.2){this.coldClimb(u,L);continue;}
  }
  if(u.alive&&Sw.goal&&(Sw.mode==='swim'||Sw.mode==='hold')){
   const d=dist(u,Sw.goal);
   /* for a mark fixed to the ground (a ladder, a mission's mark) he heads up into the current by as much as it would set
      him off his line, and puts the rest of his stroke along it (a ferry glide: aimed straight at a ladder's foot across
      the stream, he was set two metres below it and held there against the current). Where no heading holds the line
      and makes way along it, he swims straight at it, and the water has him where it will. For the bank anywhere along
      it he swims straight across and lets the current carry him (he chooses it again as he goes); a mate or wreckage
      drifts with him */
   if(d>.3){const p=this.coldPace(u),gx=(Sw.goal.x-u.x)/d,gy=(Sw.goal.y-u.y)/d,on=c.x*gx+c.y*gy,sx=c.x-on*gx,sy=c.y-on*gy,side=Math.hypot(sx,sy),fwd=side<p?Math.sqrt(p*p-side*side):0;
    if((Sw.goal.ladder||Sw.by==='order'&&Sw.hold==null)&&side<p&&on+fwd>0){const k=Math.min(fwd,d/dt-on),wx=gx*k-sx,wy=gy*k-sy;vx+=wx;vy+=wy;if(Math.hypot(wx,wy)>1e-6)u.angle=DM.atan2(wy,wx);}
    else{const a=DM.atan2(Sw.goal.y-u.y,Sw.goal.x-u.x),v=Math.min(p,d/dt);vx+=DM.cos(a)*v;vy+=DM.sin(a)*v;u.angle=a;}
    Sw.tire=Math.min(1,Sw.tire+dt/(COLD.swim.tire*(.6+.8*(this.heartOf?this.heartOf(u).fitness:.6))));}
  }else if(Sw.tire>0&&!(Sw.strain>0))Sw.tire=Math.max(0,Sw.tire-dt/COLD.swim.rest);
  if(u.alive&&Sw.mode==='thrash')u.angle=(u.angle||0)+dt*2;
  const nx=clamp(u.x+vx*dt,.5,this.map.w-.5),ny=clamp(u.y+vy*dt,.5,this.map.h-.5);
  let tx=nx,ty=ny;
  /* never up a wall: a step onto ground higher than the water is no step */
  if(this.coldWall(u,nx,ny)){
   /* swept against a ladder he climbs it, if his hands still hold */
   const L=(this.ladders||[]).find((l     )=>Math.hypot(l.x-u.x,l.y-u.y)<2);
   if(L&&u.alive&&u.cold.hands>COLD.climbHands){this.coldClimb(u,L);continue;}
   /* otherwise along it: the part of his way that does not go into it (pressed against a hull or a quay by the current,
      a man works along it with his hands on it; he does not stop dead) */
   if(!this.coldWall(u,nx,u.y))ty=u.y;else if(!this.coldWall(u,u.x,ny))tx=u.x;else continue;
  }
  u.x=tx;u.y=ty;
  this.coldSurface(u);
 }
};
/* The water's surface where he is, and how high his head and eyes stand over the ground (bodyK). bodyK scales a height
   over the battle's ground, which under a jetty is the deck's top: there his head is put as low as the seam can put it
   (his hit box, bodyVolumes, is at the water's surface itself). */
P.coldSurface=function(u     ){
 const Sw=u.swimmer;if(!Sw)return;
 const W     =waterAt(this,u.x,u.y),d=W.d,g=W.g;
 Sw.depth=d;Sw.surface=W.s;
 /* under the planks no eye finds him and no round reaches him (the battle's ground over him is the deck), and he sees
    nothing: eyeWeight, bodyVolumes and thinkUnit below read this */
 Sw.covered=W.c;
 const t=u.posture==='prone'?.4:u.posture==='crouch'?.95:1.4;   // where the battle aims at a man by his posture (operations.js)
 const h=this.heightAt?this.heightAt(u.x,u.y)||0:0;
 Sw.k=Math.max(.05,((h===g?d:W.s-h)+(Sw.under?-.8:.1))/t);
};
/* Whether (x, y) is a wall to him: no water a swimmer is in there, and the ground stands over the water he is in. */
P.coldWall=function(u     ,x     ,y     ){const W=waterAt(this,x,y);return W.d<=COLD.wade&&W.g>u.swimmer.surface+.5;};
/* Up a ladder (sim.ladders: the foot in the water, the top ashore). */
P.coldClimb=function(u     ,L     ){
 /* on its top first, so that what coldLeave sets him on (a mission's way on) starts there; the men's index told */
 const top=L.top||L;u.x=top.x;u.y=top.y;
 this.coldLeave(u,'ladder');
 if(root.CinderSim.menMoved)root.CinderSim.menMoved();
};
/* His pace through the water (EST): with fins a combat swimmer's 0.75 m/s, lightly dressed 0.6, in boots and an inflated
   vest 0.45, still in his plates 0.25; a charge to tow 0.4; towing a man a little over half; his fitness, how tired he is,
   the cold shock and his arms. */
P.coldPace=function(u     ,fresh     ){
 const Sw=u.swimmer,K=COLD.swim,C=u.cold;if(!Sw)return 0;
 let v=u.fins?K.fins:this.coldHeavy(u)?K.heavy:u.lpu?K.boots:K.light;
 if(Sw.charge>0)v=Math.min(v,K.charge);
 const fit=this.heartOf?this.heartOf(u).fitness:.6;
 v*=.75+.5*fit;
 if(fresh)return v;
 v*=1-.6*clamp(Sw.tire,0,1);
 if(C&&C.armsFailed)v=Math.min(v,K.spent);
 if(C&&this.time<C.shockUntil)v*=1-.7*C.shockS;
 if(Sw.hold!=null&&Sw.mode==='hold')v*=K.tow;
 return v;
};

/* ---- the seams: how a man in the water moves, thinks, shoots, is seen and is hit ------------------------------------ */

/* (These seams are asked many times a step in every battle: a man who is not in the water is passed straight on.) */
const baseMove=P.movementFactor;
P.movementFactor=function(u     ){
 if(u&&u.swimmer&&swimOn(this))return 0;
 return baseMove?baseMove.call(this,u):1;
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(u&&u.swimmer&&u.alive&&swimOn(this)){if(!u.swimmer.under&&!u.swimmer.covered)this.perceive?.(u);u.path=[];u.goal=null;u.roe='hold';u.aimTarget=null;return;}
 /* cold: his decisions come slowly (below 34 °C) */
 if(u&&u.coreT!==undefined&&u.coreT<COLD.hypo.confused&&u.alive&&coldHere(this)){
  if(this.time<(u.cold.thinkAt||0)){this.perceive?.(u);return;}
  u.cold.thinkAt=this.time+.4*(1+1.5*(COLD.hypo.confused-u.coreT));
 }
 return baseThink.apply(this,arguments);
};
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(u&&u.swimmer&&swimOn(this))return;
 return baseShoot.apply(this,arguments);
};
const baseK=P.bodyK;
P.bodyK=function(u     ){
 if(u&&u.swimmer&&swimOn(this))return u.swimmer.k;
 return baseK?baseK.call(this,u):1;
};
const baseVol=P.bodyVolumes;
if(baseVol)P.bodyVolumes=function(u     ){
 const boxes=baseVol.apply(this,arguments);
 const Sw=u&&u.swimmer;if(!Sw||!swimOn(this))return boxes;
 if(Sw.under||Sw.covered)return[];
 /* what shows is his head: water stops a round within a metre, and he is under it to the chin */
 const head=boxes.find((b     )=>b.region==='brain');if(!head)return boxes;
 return[{...head,x:u.x,y:u.y,z:Sw.surface-.06}];
};
const baseEye=P.eyeWeight;
if(baseEye)P.eyeWeight=function(u     ,v     ,distance     ){
 const Sw=v&&v.swimmer;
 if(!Sw)return baseEye.call(this,u,v,distance);
 const e=baseEye.call(this,u,v,distance);
 if(!e||!swimOn(this))return e;
 if(Sw.under||Sw.covered)return{rate:0,range:0};
 return{rate:e.rate*COLD.see.rate,range:e.range*COLD.see.range};
};
/* Cold hands and shivering: everything done with the hands slower (below 35.5 °C, and with hands numbed in the water). */
const baseHands=P.handlingFactor;
if(baseHands)P.handlingFactor=function(u     ){
 if(!u||u.coreT===undefined)return baseHands.call(this,u);
 const f=baseHands.call(this,u);
 if(!coldHere(this))return f;
 const T=u.coreT,C=u.cold;
 const k=(1+.2*clamp(COLD.hypo.shiverHands-T,0,3))*(1+1.2*(1-(C?C.hands:1)));
 return k===1?f:clamp(f*k,.6,4);
};
const baseSpec=P.weaponSpec;
P.weaponSpec=function(u     ,need     ){
 const w=baseSpec.call(this,u,need);
 if(!S.specNeeds(need,'spread')||!w||!u||u.coreT===undefined||u.vehicle||!coldHere(this))return w;
 const T=u.coreT,C=u.cold;
 const k=(1+.25*clamp(COLD.hypo.shiverHands-T,0,3))*(1+.6*(1-(C?C.hands:1)));
 if(k!==1)w.spread=(w.spread||1)*k;// this call's own spec (weapons.js)
 return w;
};

/* ---- care: the hypothermia kit (injuries.js's tier), after the bleeding, the airway, the breath and the circulation -- */

const HPMK_LV=new Set(['tccc','medic','socm','pj']);
const baseNeed=P.careNeed,baseStart=P.startSpecialCare,baseFinish=P.finishSpecialCare;
if(baseNeed)P.careNeed=function(c     ,p     ){
 /* nothing a man ashore can do for a man in the water but get him out of it */
 if(p&&p.swimmer&&swimOn(this))return null;
 const need=baseNeed.apply(this,arguments);
 if(!c||!p||p.dead||p.coreT===undefined||!coldOn(this))return need;
 if(need&&need!=='morphine'&&need!=='carry')return need;
 const C=p.cold;if(!C||C.care||!HPMK_LV.has(c.tradeMed))return need;
 if(!(p.incapacitated||p.coreT<35))return need;
 return'hpmk';
};
if(baseStart)P.startSpecialCare=function(u     ,p     ,need     ){
 const ok=baseStart.apply(this,arguments);
 if(ok&&need==='hpmk'&&coldOn(this))u.treatUntil=this.time+(COLD.kitSecs[u.tradeMed]||90)*((this.handlingFactor?.(u)||1)/.9);
 return ok;
};
if(baseFinish)P.finishSpecialCare=function(u     ,p     ,need     ){
 if(need!=='hpmk'||!coldOn(this)||!p)return baseFinish.apply(this,arguments);
 const C=this.coldOf(p),lv=u.tradeMed;
 C.care={kit:true,litter:lv==='pj'||lv==='socm',at:this.time,by:u.id};C.wet=0;
 if(u.weapon==='MEDIC')u.medical=Math.max(0,(u.medical||0)-.5);
 this.coldEvent(p,'is out of his wet clothes and in the hypothermia kit'+(C.care.litter?', wrapped in an insulated litter':'')+' ('+nameOf(this,u)+')');
};

/* What happened in the water and the cold to every man it touched, for the debrief. */
P.coldTally=function(){
 const out=[];
 for(const u of this.units){
  const C=u.cold;if(!C)continue;
  const mins=C.minutes+(u.swimmer&&C.since!=null?(this.time-C.since)/60:0);
  out.push({id:u.id,name:nameOf(this,u),team:u.team,trade:u.trade||null,inWater:!!u.swimmer,minutes:Math.round(mins*10)/10,
   coreT:u.coreT!==undefined?Math.round(u.coreT*100)/100:null,minT:u.coreT!==undefined?Math.round(C.minT*100)/100:null,
   blood:u.vitals?Math.round(u.vitals.blood*100)/100:null,how:C.how,lifted:C.lifted,shock:C.shockS?Math.round(C.shockS*100)/100:0,
   armsFailed:C.armsFailed,care:!!C.care,dead:!!u.dead,why:u.dead?u.intent:null,shed:C.shed?C.shed.slice():[],water:Math.round((C.water||0)*10)/10});
 }
 return out;
};

/* (Marching order 7.386) a second ashore in the cold: every man on his feet, in a seat or in a house, not in the water (the
   water's men are coldSecond's) */
P.coldLandSecond=function(dt     ){
 const L=this._coldLand;if(!L)return;
 const st=this.cold,wet=st&&st.swimmers&&st.swimmers.length?new Set(st.swimmers):null;
 for(const u of this.units){
  /* (a man in the air under his canopy is the drop's: paratroopers.ts gives him the air at his height) */
  if(u.vehicle||u.zombie||u.mech||u.editorRemoved||u.dead||u.swimmer||u.inAir||(wet&&wet.has(u)))continue;
  const C=u.cold||this.coldOf(u);
  if(u.coreT===undefined){u.coreT=37;C.minT=37;}
  const inside=u.mounted!=null||!!u.aboard||!!u.inVehicle||!!(this.indoors&&this.indoors(u));
  const made=u.alive&&!u.incapacitated&&u._effortW>0?u._effortW:H.met;
  this.coldHeat(u,dt,0,{a:inside?Math.max(L.a,COLD.land.cab):L.a,wind:inside?0:L.wind,kit:S.layerShare?S.layerShare(u):1,made});
 }
};

/* ---- the engine: each second, the water and the cold; each step, the swimmers' strokes ------------------------------ */

if(root.CinderEngine){
 root.CinderEngine.system({
  name:'body.cold',
  reads:['units.position','units.vitals','units.injury','water.depth'],writes:['units.coreT','units.swimmer','units.alive','units.intent'],
  every:1,
  when:(sim     )=>swimOn(sim),
  run(sim     ,dt     ){sim.coldSecond(dt);}
 });
 root.CinderEngine.system({
  name:'body.coldAir',
  reads:['units.position','units.vitals','units.kit','weather.air'],writes:['units.coreT'],
  every:1,
  when:(sim     )=>landOn(sim),
  run(sim     ,dt     ){sim.coldLandSecond(dt);}
 });
 root.CinderEngine.system({
  name:'body.swim',
  reads:['units.swimmer','water.flow'],writes:['units.position'],after:['body.cold'],
  when:(sim     )=>swimOn(sim)&&!!sim.cold&&(sim.cold.swimmers.length>0||!!(sim.floats&&sim.floats.length)),
  run(sim     ,dt     ){sim.coldSwimStep(dt);}
 });
}
})(typeof globalThis!=='undefined'?globalThis:this);
