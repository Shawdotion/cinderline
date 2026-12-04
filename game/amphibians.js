/* GENERATED from src/amphibians.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — armour from the sea: the tanks, tractors and amphibious carriers of a landing.

   What the first beach did not have, and what every landing doctrine since 1943 was built round: something heavier than
   a rifle ashore with the first men. The defence of a beach is a line of machine guns in concrete; men with rifles on
   open sand in front of it die, and a tank at the water's edge putting its gun through the slit is the difference. The
   landings that went well had them there (Utah's swimming tanks landed whole; the Canadians' tanks at Juno came in on
   the same tide as the infantry); the ones that went badly did not (twenty-seven of the twenty-nine swimming tanks
   launched off Omaha's eastern half went down in the swell).

     SAKER, SWIMMING       (the DD tank) a medium tank with a canvas screen raised round its hull and two propellers:
                           it swims in at under two metres a second with a metre of canvas between its crew and the
                           sea, drops the screen in the shallows and is a tank. A rough sea comes over the canvas.
     SAKER, OFF A LIGHTER  the same tank, put onto the sand by a tank landing craft — slower to arrive, surer.
     TERRAPIN              (the amphibious tractor) a tracked box that swims and crawls: across the reef no boat can
                           cross, up the beach to the wall, a section in the back and two machine guns over the cab;
                           thin armour, open top.
     SNAPPER               (the amphibious tank) the tractor with a turret and a short gun on it: fire support from the
                           water and the beach for the tractors' men.
     CAIMAN                (the amphibious assault vehicle of the Cold War on) an armoured tracked carrier that swims
                           at three and a half metres a second, a section inside, a heavy machine gun and a grenade
                           launcher in its turret; it drives up the beach and puts its men out at the top of it.
     OTTER                 (today's amphibious combat vehicle) eight wheels, armour that stops what a machine gun
                           fires, a thirty-millimetre cannon; from over the horizon, firing as it comes.
     BASILISK BY HOVERCRAFT  a main battle tank put onto the dry sand above the water by an air cushion.

   On the beach, armour does what the tanks at the water's edge did: it stops where it can shoot, on the sand, and
   fires at whatever it sees firing, until there is a way off the beach it can take — a gap with the wire and the mines
   gone from it — and then it goes up it behind the infantry, and is ordinary armour again (ai-vehicles.js). The
   carriers drive to the top of the beach and put their men out in the lee of whatever is there.

   Figures are the real vehicles' where they matter (speeds afloat and ashore, what the armour stops) and scaled where
   the beach is; the names are this world's (vehicles.js names its guns for birds of prey and old guns). */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const BEACH=S.beachModel,CL=S.vehicleClasses,W=S.weaponProfiles;
if(!BEACH||!CL||!W||!S.landingDoctrines)return;

/* ---- the guns ---------------------------------------------------------------------------------------------- */
Object.assign(W,{
 saker75:{name:'Saker 75 mm',caliber:'75×350 mm R',vehicle:true,range:2200,cyclic:null,magazine:1,reserve:90,reload:5.5,
  spread:.32,aim:1.6,burst:1,pause:1,move:.9,sound:'culverin_120',cannon:true,mass:6.8,drag:.00012,speed:619,penetration:.085,
  natures:{ap:{label:'APC',round:'ap',mass:6.8,speed:619,drag:.00012,penetration:.085,rounds:30,note:'A full-calibre steel shot: about 80 mm of armour at a few hundred metres.'},
   he:{label:'HE',round:'he',mass:6.6,speed:463,drag:.00016,penetration:.02,explosive:true,blastScale:1.1,rounds:60,note:'The shell the tanks at the water\'s edge put through the slits.'}}},
 snapper75:{name:'Snapper 75 mm howitzer',caliber:'75 mm pack howitzer',vehicle:true,range:1600,cyclic:null,magazine:1,reserve:90,reload:6,
  spread:.45,aim:1.5,burst:1,pause:1,move:.9,sound:'culverin_120',cannon:true,mass:6.2,drag:.00018,speed:381,penetration:.02,
  natures:{he:{label:'HE',round:'he',mass:6.2,speed:381,drag:.00018,penetration:.02,explosive:true,blastScale:1,rounds:70,note:'A short howitzer shell for bunkers and men.'},
   heat:{label:'HEAT',round:'heat',mass:5.8,speed:300,drag:.0002,penetration:.09,explosive:true,blastScale:.5,rounds:20,note:'For a pillbox door or a tank.'}}}
});

/* ---- the vehicles ------------------------------------------------------------------------------------------- */
/* (Room aboard) A CARRIER'S BENCHES: its eight down the sides of its bay, four a side facing in across it, each man's back to
   the hull's side (padded: his hips 0.28 m out from its pad, so that sat back his back is on it) and his feet on the bay's
   floor, the bench's cushion 0.1 m under his hips (as a car's), his pack off and on the floor before his boots, as men ride
   a carrier's bay (stow 'feet': the bay's aisle has room for it beside the two files that walk it): seats
   [x, y, hips, facing, feet, recline, stow] (vehicles.ts seatAt), the even ones on the left. Rows along the bay from its
   bulkhead back toward the ramp; the hips `y` in from the centre line, as far as leaves his back on the wall's pad. They
   had sat a fifth of the hull's breadth out from its middle, in the bay's aisle, by the generic rule for any hull. */
function benchSeats(rows          , y        , hip        , feet        , recline        )        {
 const out        = [];
 for (const x of rows) for (const s of [-1, 1]) out.push([x, s * y, hip, -s * Math.PI / 2, feet, recline, 'feet']);
 return out;
}
/* `swim`: metres a second afloat; `draft`: depth at which the tracks or wheels take the bottom; `freeboard`: what
   a swimming tank's screen keeps above the water; `bog`: how much less often than an ordinary vehicle it bogs in soft
   sand and surf (malfunctions.js) — what it was built to climb out of. Seats for a section where there are any. */
Object.assign(CL,{
 saker:{key:'saker',name:'Saker',role:'Medium tank (1944)',w:5.9,d:2.6,h:2.75,mass:31,navRadius:1.6,speed:2.4,
  /* (Head out 7.277) its driver's hatch in its deck behind the glacis's top edge (2.2 m forward: gl-vehicles.ts LOOK.saker),
     as a Sherman's is, its hood on the glacis before it: at the shared place (0.36 of its length, 2.12 m) its front edge
     was 17 cm out over the glacis and its hood was drawn on it, 14 cm into him with his head out */
  hatchAt:{Driver:{turret:0,x:.325,y:-.2}},
  guns:['saker75'],mounts:[{kind:'coax',gun:'m240b',station:'Gunner',label:'Coaxial .30',x:1.4,y:.35,z:2.2},{kind:'pintle',gun:'m2hb',station:'Commander',label:'Cupola .50',x:-.3,y:-.6,z:2.95}],
  stations:['Commander','Gunner','Loader','Driver'],armor:{front:.1,side:.038,rear:.038,top:.019,turret:.09,running:.02,exposed:.01},traverse:.42,
  muzzleZ:2.4,turretZ:2.05,turretW:2.4,turretD:2.2,turretH:.75,barrel:2.6,barrelWidth:4,hullColor:'#5f6a4c',turretColor:'#69744f',trackColor:'#2b302b',label:'◤ SAKER',
  swim:1.75,draft:1.15,era:'1944'},
 terrapin:{key:'terrapin',name:'Terrapin',role:'Amphibious tractor (1944)',w:8,d:3.25,h:2.5,mass:16,navRadius:1.8,speed:2.6,
  guns:[],mounts:[{kind:'pintle',gun:'m2hb',station:'Gunner',label:'Cab .50',x:2.6,y:-.7,z:2.6},{kind:'pintle',gun:'m240b',station:'Commander',label:'Cab .30',x:2.6,y:.7,z:2.6}],
  stations:['Driver','Gunner','Commander'],seats:8,armor:{front:.012,side:.0065,rear:.0065,top:0,turret:.006,running:.006,exposed:.002},traverse:2.4,
  muzzleZ:2.6,turretZ:1.9,turretW:1.2,turretD:1.2,turretH:.25,barrel:1.2,barrelWidth:2,hullColor:'#56654d',turretColor:'#5e6d52',trackColor:'#2d322b',label:'▭ TERRAPIN',
  /* (To scale 7.153) its hold: the floor its ramp lets down from and its men sit over on their benches, open above (the
     fields: vehicles.ts MULE_CAB; crew false, its crew are in its cab, not the hold). Its men had sat 0.31 m under it. */
  cab:{floor:1.15,hip:1.57,roof:null,crew:false,stow:'feet',recline:.1,
   /* (Room aboard) its hold's benches: cushions down each side against the hull's 0.14 m walls, 0.32 m over its floor */
   bay:{x:[-3.85,2.15],wall:1.48,bench:1.47,depth:.36}},
  seatAt:benchSeats([1.5,.5,-.5,-1.5],1.2,1.57,1.15,.1),
  /* (Room aboard) the spare belts of its two guns on the cab's roof behind them (stow.ts rack): they had been laid 0.84 m
     over the open hold's floor, on nothing */
  deck:{x:[2.25,2.6],y:[-1.4,1.4],z:2.4},
  swim:2.3,draft:.95,openTop:true,bog:.3,era:'1944'},
 snapper:{key:'snapper',name:'Snapper',role:'Amphibious tank (1944)',w:8,d:3.25,h:3.1,mass:18,navRadius:1.8,speed:2.5,
  /* (Head out 7.277) its driver's hatch in its deck, its vision hood before it to the deck's edge (3.0 m forward, where the
     bow falls away: gl-vehicles.ts amphiHull): at the shared place (2.88 m) its front edge was 13 cm out over the bow and
     its hood was drawn on it, 18 cm into him with his head out */
  hatchAt:{Driver:{turret:0,x:.31,y:-.2}},
  guns:['snapper75'],mounts:[{kind:'pintle',gun:'m2hb',station:'Commander',label:'Ring .50',x:-1,y:.5,z:3.1}],
  stations:['Commander','Gunner','Loader','Driver'],armor:{front:.013,side:.0065,rear:.0065,top:.006,turret:.025,running:.006,exposed:.003},traverse:.8,
  muzzleZ:2.6,turretZ:2.35,turretW:2.2,turretD:2,turretH:.65,barrel:1.4,barrelWidth:4,hullColor:'#56654d',turretColor:'#5e6d52',trackColor:'#2d322b',label:'◤ SNAPPER',
  swim:2.2,draft:1,bog:.3,era:'1944'},
 caiman:{key:'caiman',name:'Caiman',role:'Amphibious assault vehicle',w:8,d:3.3,h:3.3,mass:26,navRadius:1.85,speed:3.4,
  guns:['falconet30'],mounts:[{kind:'coax',gun:'m2hb',station:'Gunner',label:'Turret .50',x:.6,y:.3,z:3.1},{kind:'pintle',gun:'mk19',station:'Commander',label:'Turret 40 mm',x:.6,y:-.3,z:3.1}],
  stations:['Commander','Gunner','Driver'],seats:8,armor:{front:.03,side:.025,rear:.02,top:.012,turret:.03,running:.012,exposed:.006},traverse:1.4,
  muzzleZ:3,turretZ:2.7,turretW:1.4,turretD:1.4,turretH:.5,barrel:1.6,barrelWidth:3,hullColor:'#6a6f63',turretColor:'#757a6c',trackColor:'#2f3430',label:'▰ CAIMAN',
  /* (To scale 7.153) its troop bay: its ramp's floor, its men on benches over it, its roof under the deck (gl-vehicles.ts,
     2.8 m) behind the turret. Its men had sat with their hips 6 cm under its floor. */
  cab:{floor:.9,hip:1.32,roof:2.75,skin:.05,x:[-3.95,-.75],crew:false,stow:'feet',recline:.08,
   /* (Room aboard) its troop bay as walls (gl-vehicles.ts LOOK.caiman): from its ramp to the bulkhead behind the turret's
      basket (the turret on the hull's middle, 0.7 m round: its commander stood in his cupola with his legs through a bay roof
      run forward under it), its side plates' inner faces, its benches' cushion tops and depth from the wall's pad */
   bay:{x:[-3.92,-.75],wall:1.61,bench:1.22,depth:.4}},
  seatAt:benchSeats([-1.3,-2.05,-2.8,-3.55],1.33,1.32,.9,.08),
  swim:3.4,draft:1.1,bog:.3},
 otter:{key:'otter',name:'Otter',role:'Amphibious combat vehicle (8×8)',w:9,d:3.1,h:2.9,mass:33,navRadius:1.9,speed:4.2,wheeled:true,offRoad:.85,
  guns:['falconet30'],mounts:[{kind:'coax',gun:'m240b',station:'Gunner',label:'Coaxial 7.62',x:.9,y:.35,z:2.7}],
  stations:['Commander','Gunner','Driver'],seats:8,armor:{front:.05,side:.035,rear:.03,top:.015,turret:.045,running:.02,exposed:.008},traverse:1.3,
  muzzleZ:2.8,turretZ:2.35,turretW:2.3,turretD:1.9,turretH:.55,barrel:2.4,barrelWidth:3,hullColor:'#6c7166',turretColor:'#787d70',trackColor:'#2e312f',label:'▰ OTTER',
  /* (To scale 7.153) its troop bay, as the Caiman's (its deck 2.4 m up) */
  cab:{floor:.85,hip:1.27,roof:2.35,skin:.05,x:[-4.5,-1.2],crew:false,stow:'feet',recline:.1,
   /* (Room aboard) its bay as walls (LOOK.otter), from its ramp to the bulkhead behind its turret's basket (1.15 m round):
      its V-hull's sides slope in below 1.4 m, so its benches stand off them */
   bay:{x:[-4.47,-1.2],wall:1.5,bench:1.17,depth:.36}},
  seatAt:benchSeats([-1.75,-2.5,-3.25,-4.0],1.15,1.27,.85,.1),
  swim:3,draft:1.2,bog:.3}
});
/* In 1944 a tank lighter brought Sakers; today a hovercraft brings the battle tank. */
const CARGO     ={saker:'saker',tank:'tank'};

/* ---- launching ------------------------------------------------------------------------------------------ */

/* A vehicle at sea, ready to swim: on the battle's list (so it can be seen, hit and drawn), its crew aboard, its section
   in its seats, and nothing driving it but this file until it has its tracks on the bottom. */
P.landingVehicle=function(cls     ,x     ,y     ,o     ){
 const v=this.makeVehicle(0,cls,{x,y,angle:0},'lv-'+cls+'-'+((this._lvSerial=(this._lvSerial||0)+1)));
 v.landingVehicle=true;v.squad=o&&o.squad||'ARMOUR';
 v.home={x:this.beachCover(y)-6,y};
 /* Its seats are for the section that boards it at sea, not filled with passengers of their own (occupants.js fills a
    new vehicle's seats; a carrier filled so had no seat for the men it was carrying, and they never left the ship). */
 this.clearSeats?.(v);
 return v;
};
P.launchSwimmers=function(){
 const Lg=this.landing;
 let sunk=0;
 for(const s of Lg.vehicleSerials||[]){
  if(s.launched||!Lg.waves[s.wave]||!Lg.waves[s.wave].launched)continue;
  s.launched=true;
  const cls=CL[s.cls];if(!cls)continue;
  /* Swamped on the part of the run before the battle opened (seaborne.js: the timetable). */
  if(s.sunkBefore){Lg.swamped=(Lg.swamped||0)+1;sunk++;continue;}
  const v=this.landingVehicle(s.cls,s.from||-280,clamp(s.y,8,this.map.h-8),{squad:s.squad});
  v.swim={speed:cls.swim||2,dd:!!s.dd,since:this.time,sector:s.sector,line:!!s.lineCharge};
  if(s.dd){v.ddScreen=true;v.label=(cls.name||'Tank')+' DD';}
  v.angle=0;v.path=[];
  for(const id of s.men||[]){
   const u=this.unitById(id);if(!u)continue;
   u.mounted=null;
   if(!this.takeSeat){u.mounted=v.id;u.embarkedUnit=true;continue;}
   if(this.takeSeat(v,u))continue;
   /* No seat for him (a section bigger than the vehicle): he goes in with the next boat to his stretch. */
   const c=Lg.craft.find((c     )=>c.beachSector===s.sector&&c.state==='WAITING'&&c.spec&&!c.spec.uncrewed&&!c.cargoClass);
   if(c)this.boardCraft(u,c);else u.mounted=true;
  }
  if(!Lg.swimSaid){Lg.swimSaid=true;this.log('LANDING',(s.dd?'Swimming tanks launched':'The amphibians are in the water')+' and running in.');}
 }
 if(sunk)this.log('LANDING',sunk+(sunk>1?' swimming tanks have':' swimming tank has')+' gone down on the long run in, before the beach was in sight.');
};

/* ---- afloat ---------------------------------------------------------------------------------------------- */

/* Swimming: straight in at its speed, the hull at the surface, its guns firing at what they see. A swimming tank's
   screen is a metre of canvas: in a moderate sea one wave in a while comes over it, in a rough sea many do, and it goes
   down where it is. Where the water under its bow is shallower than it draws its tracks or wheels bite, and it climbs —
   at its crawl, over a reef's edge or up a bar — until it is out of the deep water altogether; then it is a vehicle on
   the bottom, and drives. (It stopped where its bow first touched: on a reef's edge that left the hull over the deep
   water off it, where nothing can drive, and there it sat.) */
P.stepSwimmer=function(v     ,dt     ){
 const sw=v.swim,cls=this.vehicleClass(v),Lg=this.landing;
 const sea=S.landingSeas[Lg.sea]||S.landingSeas.moderate,draft=cls.draft||1;
 /* (the chassis 7.26) a swimmer on a body: the water holds it up and its water drive pushes it (chassis-ground.ts), and
    whether its wheels have the bottom is the water's and the ground's to say, not a draft figure's */
 const body=this.chassisBody?this.chassisBody(v):null;
 if(body){const g=body.gnd;sw.grounded=!!(g&&g.wl===g.wl&&!g.afloat);}
 else if(!sw.grounded&&this.seaDepth&&this.seaDepth(v.x+cls.w*.35,v.y)<draft)sw.grounded=true;
 if(sw.dd&&!sw.grounded&&this.time>=(sw.nextWave||0)){
  sw.nextWave=this.time+10;
  if(this.random()<sea.swamp*(v.hp<v.maxHp*.8?2:1)){this.swampVehicle(v,'a wave over the screen');return;}
 }
 const target=this.shoreLine(v.y)+4;
 if(body)return swimOnChassis(this,v,sw,cls,body,target,dt);
 v.x=Math.min(target,v.x+(sw.grounded?Math.min(sw.speed,cls.speed||2.4):sw.speed)*dt);v.angle=0;
 const ground=this.heightAt?this.heightAt(v.x,v.y):0;
 v.z=sw.grounded?0:Math.max(0,(this.shore?this.shore.level:0)-ground-draft*.9);
 v.floatZ=v.z;
 const under=this.seaDepth?this.seaDepth(v.x,v.y):0;
 const clear=!this.shoreDeep||v.x-(cls.navRadius||1.6)-.5>this.shoreDeep(v.y);
 if(sw.grounded&&under<draft&&clear||v.x>=target-.05){
  v.swim=null;v.z=0;v.floatZ=0;v.ddScreen=false;v.landedAt=this.time;v.beach={phase:'climb',since:this.time};
  if(sw.line){v.beach.lineCharge=true;}
  this.log('LANDING',(cls.name||'A vehicle')+(sw.dd?' (swimming tank)':'')+' is ashore'+((v.occupants||[]).some((o     )=>!o.dismounted&&o.unitId!=null)?' with its section aboard':'')+'.');
 }
};
/* (the chassis 7.26) Swimming on its body. Afloat, the hull is held up by what it displaces and pushed by its water drive
   (chassis-ground.ts: the thrust is the hull's drag at its swimming speed, at the stern, turned by the controls), so its
   driver only works the throttle and the wheel: full ahead, as a vehicle coming in under fire is driven, and the wheel to
   hold its lane in (the line it was launched on, its bow on a point 30 m ahead in it; EST gains on the heading's error
   and the rate of turn). As the bottom shoals its wheels take it, on the same throttle (an amphibian in the surf drives
   on its wheels and its water drive together), and it climbs out on them. Ashore when it has been out of the deep water
   (not afloat, its wheels on the bottom) for a second, or at the old mark past the water's edge: then it is a vehicle on
   the bottom, and drives (the beach's rules, driveVehicle). The hull's height is the body's: floatZ is its datum, for
   the drawing. */
const SWIM={ahead:30,kErr:1.6,kRate:.9,ashore:1};
S.swimDriveModel=SWIM;
function swimOnChassis(sim     ,v     ,sw     ,cls     ,b     ,target     ,dt     ){
 if(sw.lane==null)sw.lane=v.y;
 const g=b.gnd,afloat=!!(g&&g.wl===g.wl&&g.afloat);
 const aim={x:v.x+SWIM.ahead,y:sw.lane};
 const bearing=CinderDMath.atan2(aim.y-v.y,aim.x-v.x),err=CinderDMath.atan2(CinderDMath.sin(bearing-(v.angle||0)),CinderDMath.cos(bearing-(v.angle||0)));
 const C=v.ctl||(v.ctl={throttle:0,brake:0,steer:0,dir:1,handbrake:false});
 C.throttle=1;C.brake=0;C.dir=1;C.handbrake=false;C.wake=true;
 C.steer=clamp(SWIM.kErr*err-SWIM.kRate*(b.wz||0),-1,1);
 v.floatZ=v.z;v.speedNow=Math.abs(v.chd?v.chd.kmh/3.6:0);
 /* out of the deep water: its wheels on the bottom a second together */
 const on=b.wheels.filter((W     )=>W.on).length;
 if(!afloat&&on>=b.wheels.length/2)sw.ashoreFor=(sw.ashoreFor||0)+dt;else sw.ashoreFor=0;
 const clear=!sim.shoreDeep||v.x-(cls.navRadius||1.6)-.5>sim.shoreDeep(v.y);
 if(sw.ashoreFor>=SWIM.ashore&&clear||v.x>=target-.05){
  v.swim=null;v.floatZ=0;v.ddScreen=false;v.landedAt=sim.time;v.beach={phase:'climb',since:sim.time};
  if(sw.line){v.beach.lineCharge=true;}
  sim.log('LANDING',(cls.name||'A vehicle')+(sw.dd?' (swimming tank)':'')+' is ashore'+((v.occupants||[]).some((o     )=>!o.dismounted&&o.unitId!=null)?' with its section aboard':'')+'.');
 }
}
P.swampVehicle=function(v     ,why     ){
 v.sunk=true;v.hp=0;v.destroyed=true;v.knockedOut=true;v.swim=null;v.editorRemoved=true;v.alive=false;
 const Lg=this.landing;Lg.swamped=(Lg.swamped||0)+1;
 /* Its crew: some pulled out of the water by the boats behind, some not. Its section, if it had one, the same. */
 let lost=0;
 for(const o of v.occupants||[]){
  if(o.dismounted||o.unitId==null)continue;
  const u=this.unitById(o.unitId);if(!u)continue;o.dismounted=true;
  u.mounted=null;u.embarkedUnit=false;u.aboardHost=null;
  if(this.random()<.55){if(this.incapacitate){u.alive=false;u.editorRemoved=false;u.x=v.x;u.y=v.y;this.incapacitate(u,true,'drowned when his vehicle went down');}lost++;}
  else{u.editorRemoved=true;u.alive=false;u.pickedUp=true;}
 }
 this.log('LANDING',(this.vehicleClass(v).name||'A vehicle')+' has gone down at sea: '+why+(lost?'; '+lost+' of its men drowned':'')+'.');
};
/* Nothing drives a swimming vehicle but the sea: the vehicle code waits until it is ashore. */
const baseDrive=P.driveVehicle;
if(baseDrive)P.driveVehicle=function(v     ,dt     ){
 if(v&&v.swim){this.stepSwimmer(v,dt);v._driven=true;return;}
 return baseDrive.apply(this,arguments);
};
const basePlan=P.planVehicle;
if(basePlan)P.planVehicle=function(v     ){
 if(v&&v.swim)return;
 if(v&&v.beach&&this.landing&&!v.beach.done&&v.hp>0)return this.planBeachVehicle(v);
 return basePlan.call(this,v);
};

/* ---- off a lighter, off a hovercraft ---------------------------------------------------------------------- */

/* A tank down the ramp: into the water at the foot of it if the craft grounded short, onto the sand if it is a
   hovercraft. Then the beach's rules. */
P.unloadCargo=function(c     ,cls     ){
 const key=CARGO[cls]||cls;if(!CL[key])return;
 /* (Boats away: off her ramp where her bow is now) */
 const side=(c.cargoOut=(c.cargoOut||0)+1)%2?-2:2,at=this.craftBowAt?this.craftBowAt(c,(CL[key].w||6)/2+1,side):{x:c.x+c.w/2+(CL[key].w||6)/2+1,y:c.y+side};
 const p=this.standable(at,1.6);
 const v=this.landingVehicle(key,p.x,p.y,{});
 v.angle=0;v.landedAt=this.time;v.beach={phase:'climb',since:this.time};
 this.log('LANDING','A '+(CL[key].name||'tank')+' off the '+c.spec.name+'.');
};

/* ---- on the beach ------------------------------------------------------------------------------------------- */

/* On the beach there is nowhere to stand off to: the sea is behind it. A tractor with a section in its back does not turn
   round for an anti-tank team reported sixty metres up the beach — it was turning round, driving thirty metres back
   towards the water to put something between them, and coming up again, for a minute with its men still in it — and a
   tank at the water's edge fights from there (ai-vehicles.js keeps its conduct for everywhere else). */
const baseStandoff=P.vehicleStandoff;
if(baseStandoff)P.vehicleStandoff=function(v     ){
 if(v&&v.beach&&!v.beach.done&&this.landing)return null;
 return baseStandoff.apply(this,arguments);
};
/* Nor does it jink sixteen metres off the line of every rocket fired at it, back towards the sea, and plan its way up the
   beach again from there (a tractor under a bazooka team did that for a minute and a half): it keeps going, smoke out. */
const baseRocket=P.incomingRocket;
if(baseRocket)P.incomingRocket=function(v     ){
 const r=baseRocket.apply(this,arguments);
 if(r&&v&&v.beach&&!v.beach.done&&this.landing){this.vehicleSmoke?.(v,r);return null;}
 return r;
};

/* A way off the beach a vehicle can take: one of the exits, with no known mine in it and the wire across it gone —
   its own gap, a lane blown or cleared through it, or crushed. */
P.vehicleExitOpen=function(v     ){
 const F=this.beachFeatures,G=S.mineGeometry,k=Math.max(0,Math.min((this.beachSectors||1)-1,Math.floor(v.y/(this.beachSectorH||BEACH.h))));
 const exits=(F.exits[k]||[]).filter((e     )=>e.w>=(this.vehicleClass(v).d||3)+.5);
 let best=null;
 for(const e of exits){
  const c=this.beachCover(e.y);
  const mined=(this.mines||[]).some((m     )=>!m.gone&&m.found&&m.found[0]&&Math.abs(m.y-e.y)<e.w/2+1&&m.x>c-12&&m.x<c+14)||
   (this.minefields||[]).some((f     )=>f.known&&f.known[0]&&G&&(G.inField(f,{x:c-4,y:e.y})||G.inField(f,{x:c+6,y:e.y})));
  if(mined)continue;
  /* Our men through it already: somebody has walked it. */
  const through=this.units.some((u     )=>u.team===0&&u.alive&&u.landedAt!=null&&u.x>c+8&&Math.abs(u.y-e.y)<25);
  if(!through)continue;
  const d=Math.abs(e.y-v.y);
  if(!best||d<best.d)best={e,d,c};
 }
 return best;
};
/* (soak fix, the chassis) Where the craft will put down. A craft running in has its landing point fixed (seaborne.js
   craftStop: where it grounds, or for a hovercraft the dry sand above the water), and one standing on the beach is
   there; the beach party keeps those places clear, and a crew on the sand knows the boat lanes from its orders. A
   vehicle choosing a place on the sand keeps out of them, and one standing in a place a craft has begun to run in for
   moves off along the beach (at most every `every` s), as does one held `held` s inside one (EST: long enough to see it is not
   getting there). Before, an Otter stood on the sand at the hovercraft's landing
   point for forty seconds and the hovercraft put down on top of it (the soak's S10; with the chassis on, the two bodies
   then met as steel walls, S9). The box is the craft's own, `clear` metres more all round (EST: its skirt and spray, and
   room to walk round it) and `ahead` more off its bow, where its ramp goes down and what it carries comes off. Only with
   the chassis on (switched off, the beach is as it was, bit for bit); the craft's own look ahead for what is on the
   sand is the landing's (landing.js, seaborne.js: requests/chassis.md). */
const ZONE={clear:2,ahead:8,every:6,held:4};
S.landingZoneModel=ZONE;
function landingZones(sim     ){
 if(!(S.drivesOnChassis&&S.drivesOnChassis(sim)))return null;
 const Lg=sim.landing;if(!Lg||!Lg.craft)return null;
 let out=null;
 for(const c of Lg.craft){
  const K=c.spec||{};let x,y=c.y,from;
  if(c.state==='RUN_IN'&&c.stopX!=null){x=c.stopX;from=Math.min(c.x,x);if(c.steerY!=null)y=c.steerY;}
  else if(c.state==='RAMP'||c.state==='UNLOADING')from=x=c.x;
  else continue;
  const L=c.w||K.length||10,Bm=c.d||K.beam||4;
  /* (running in: the lane it will cross as well, from where it is to where it stops) */
  (out||(out=[])).push({x0:from-L/2,x1:x+L/2+ZONE.ahead,y0:y-Bm/2,y1:y+Bm/2});
 }
 return out;
}
P.planBeachVehicle=function(v     ){
 const B=v.beach,cls=this.vehicleClass(v);
 if(this.time<(v.nextPlan||0))return;
 v.nextPlan=this.time+2;
 const cover=this.beachCover(v.y),aboard=(v.occupants||[]).filter((o     )=>!o.dismounted&&o.unitId!=null);
 /* A line charge, fired from the water's edge up the beach (the first carrier of a stretch carries one). */
 if(B.lineCharge&&this.fireLineCharge){B.lineCharge=false;this.fireLineCharge({x:v.x+cls.w/2,y:v.y},{x:cover+30,y:v.y},'an amphibian');}
 /* Smoke from its dischargers as it comes up the beach, where the doctrine has it. */
 const D=this.landingDoctrine&&this.landingDoctrine();
 if(D&&D.fires.smoke==='vehicles'&&!B.smoked&&this.smokes){B.smoked=true;for(let i=0;i<2;i++){
  const disc={x:v.x+14,y:v.y+(i?-6:6),cx:v.x+14,cy:v.y+(i?-6:6),r:3,r0:3,r1:11,grow:5,born:this.time,life:55,thrown:true,team:0,screen:true};
  this.smokeAdd('landing',disc.cx,disc.cy,{disc,team:0});}}
 /* Carriers: up the beach to its top, the men out in its lee, and then fire support from there. Hung up — on the reef,
    on an obstacle, against another hull, with no way up it can find — and the section goes over the side where it is
    and wades in, as the men of the tractors that stuck on Betio's reef did. */
 if(aboard.length){
  const to=this.standable({x:cover-cls.w/2-2.5,y:v.y},1.6);
  if(!B.prog||dist(v,B.prog)>2)B.prog={x:v.x,y:v.y,t:this.time};
  const far=dist(v,to)>3;
  if(far&&this.time-B.prog.t<14){
   if(!v.path||!v.path.length)v.path=this.pathTo(v,to,true);
   if(v.path.length||(B.noPath=(B.noPath||0)+1)<3){v.intent='Up the beach with the section aboard';return;}
  }
  v.path=[];
  const out=this.dismountOccupants?.(v,far?'Over the side where it stuck, and wading in':'Out at the top of the beach')||[];
  this.landing.carried=(this.landing.carried||0)+out.length;
  v.intent=far?'Stuck: covering its section in from where it is':'Section out: covering them from the top of the beach';
  return;
 }
 /* A way off the beach that is open: up it behind the infantry, and the vehicle is the company's again. */
 const open=this.vehicleExitOpen(v);
 if(open&&!cls.openTop){
  B.done=true;B.exit=open.e;
  v.path=this.pathTo(v,{x:open.c+18,y:open.e.y},true);
  v.intent='Off the beach by the '+(this.beachExitWord?this.beachExitWord():'exit');
  return;
 }
 /* Otherwise a place on the sand to shoot from: out of the wet, short of the wall, opposite where it landed, not on top
    of another vehicle — and it stays there firing at what it can see. */
 const zones=landingZones(this),zh=Math.max(cls.w||6,cls.d||3)/2+ZONE.clear;
 const inZone     =(x     ,y     )=>zones&&zones.find((z     )=>x>z.x0-zh&&x<z.x1+zh&&y>z.y0-zh&&y<z.y1+zh);
 /* ((soak fix) its place now in a craft's way; or it is itself in one and has not got anywhere for `held` s, stopped
    short of its place by another vehicle on it (vehicle-drive.js: 'Short of the position'): it chooses again) */
 let held=false;
 if(zones&&inZone(v.x,v.y)){if(!B.zp||dist(v,B.zp)>1)B.zp={x:v.x,y:v.y,t:this.time};held=this.time-B.zp.t>ZONE.held;}else if(B.zp)B.zp=null;
 const moveOff=!!(B.spot&&zones&&this.time-(B.zoned??-99)>ZONE.every&&(inZone(B.spot.x,B.spot.y)||held));
 if(!B.spot||this.time-B.since>45&&(this.time-(v.shotAt??-99))>25||moveOff){
  B.since=this.time;
  const edge=this.shoreLine(v.y),x=clamp(edge+(cover-edge)*.45,edge+cls.w/2+1,cover-cls.w/2-4);
  let y=v.y;
  for(const o of this.vehicles||[])if(o!==v&&o.team===0&&o.hp>0&&Math.abs(o.y-y)<7&&Math.abs(o.x-x)<9)y+=o.y<y?7:-7;
  /* ((soak fix) and out of where a craft will put down: along the beach to the first place clear of every such place,
     a metre at a time, whichever way costs the driver less: the metres there and the turn to face that way, an arc of
     his turning circle (the angle times his radius: a wheeled hull's full-lock radius, a tracked one pivots, EST 2 m a
     radian). An Otter facing along the beach was sent the short way behind it, and spent half a minute turning round
     on the sand while the hovercraft came in (beach.cjs horizon 1); and not by another vehicle, as above (put beside
     one, it stopped short 'the Otter is on it', in the lane, and was run down: horizon 3); none within 60 m, it stays) */
  if(zones){B.zoned=this.time;if(inZone(x,y)){
   const b=S.drivableBody&&S.drivableBody(this,v),D=globalThis.CinderDriver,car=b&&D&&D.carOf?D.carOf(b):null;
   const R=car?(car.pivots?2:1/Math.max(.02,car.kmax)):6,a=v.angle||0;
   let best=null;
   const taken=(yy     )=>(this.vehicles||[]).some((o     )=>o!==v&&o.team===0&&o.hp>0&&Math.abs(o.y-yy)<7&&Math.abs(o.x-x)<9);
   for(const sg of [1,-1])for(let d=1;d<=60;d++){
    const yy=y+sg*d;if(yy>this.map.h-8||yy<8)break;
    if(inZone(x,yy)||taken(yy))continue;
    const turn=Math.abs(CinderDMath.atan2(CinderDMath.sin(sg*Math.PI/2-a),CinderDMath.cos(sg*Math.PI/2-a))),cost=d+turn*R;
    if(!best||cost<best.cost)best={yy,cost};
    break;
   }
   if(best)y=best.yy;
  }}
  B.spot=this.standable({x,y:clamp(y,8,this.map.h-8)},1.6);
  /* (its way there planned again: the one it had led into the craft's place) */
  if(moveOff)v.path=[];
 }
 if(dist(v,B.spot)>3){if(!v.path||!v.path.length)v.path=this.pathTo(v,B.spot,true);v.intent='On the sand: to a place to shoot from';}
 else{v.path=[];v.intent=(this.time-(v.shotAt??-99))<6?'On the sand: firing on the positions':'On the sand: watching the dunes for anything firing';
  const look=(this.picture?this.picture(0):[]).filter((p     )=>this.time-p.time<40&&p.x>cover).sort((a     ,b     )=>dist(a,v)-dist(b,v))[0];
  if(look)v.watch={a:CinderDMath.atan2(look.y-v.y,look.x-v.x),until:this.time+6,cue:true};}
};
/* A gun on a hull afloat is fired from something that pitches and rolls with the sea: between one round and the next its
   aim is thrown off by as much as the sea throws the hull, and its gunner hits the beach rather than a man on it. (It
   fired as steadily from a tractor wallowing in the swell as from one standing on the sand.) */
const baseSpread=P.baseSpread;
if(baseSpread)P.baseSpread=function(u     ){
 const s=baseSpread.apply(this,arguments);
 if(!u||!this.landing||!(u.mountShooter||u.vehicle))return s;
 const v=u.vehicle?u:(this.vehicles||[]).find((x     )=>x.id===u.host);
 if(!v||!v.swim)return s;
 /* (Open water) on a body afloat, the hull's own motion: what it turns through in the third of a second between his lay
    and the round's going (EST), rolling and pitching in the battle's waves; the sea's table only for a hull without one */
 const b=v._ch;
 if(b&&b.gnd&&b.gnd.afloat)return s+Math.hypot(b.wx,b.wy)*.35;
 const sea=S.landingSeas[this.landing.sea]||S.landingSeas.moderate;
 return s+(sea.pitch||.04);
};
/* A man out of a landing vehicle — put out at the top of the beach, over the side where it stuck, or bailing out of it
   hit — has landed: the beach's drills and its count take him as they take a man off a ramp. */
/* And, as a man off a ramp does, he makes for his own stretch of the wall, spread along it from the others: six men out of
   one hull went down together in a knot at its foot, and a single mortar bomb or rocket took half of them. */
const baseRestore=P.restoreRider;
if(baseRestore)P.restoreRider=function(v     ,o     ,i     ){
 const u=baseRestore.apply(this,arguments);
 if(u&&v&&v.landingVehicle)u.aboardHost=null;
 if(u&&v&&v.landingVehicle&&this.landing&&u.landedAt==null){
  u.landedAt=this.time;this.landing.landed++;
  if(u.alive&&!u.incapacitated&&S.beachWallFoot&&this.beachWallPoint){
   const wp=this.beachWallPoint(u.y),to=S.beachWallFoot(this,wp.y+(((i||0)%5)-2)*4);
   u.path=this.pathTo(u,to);u.goal=to;u.slotMoved=true;u.slotPace='sprint';
  }
 }
 return u;
};
/* Every step: vehicles waiting to swim are launched with their waves. */
const baseStepLanding=P.stepLanding;
P.stepLanding=function(dt     ){
 baseStepLanding.call(this,dt);
 if(this.landing&&this.landing.vehicleSerials&&this.landing.vehicleSerials.length)this.launchSwimmers();
};
/* The drawing reads where the hull floats (gl-world.js: floatZ); a vehicle at sea is not standing on the sea bed. */
})();
