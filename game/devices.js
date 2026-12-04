/* GENERATED from src/devices.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2 — devices: the grenade as a thing a man judges, throws, expects, and gets away from
   (design/CQB2.md §6.1; Stage 1, DEVICES-1).

   The study of 6.3.2 found our own grenades the most damaging single thing in a room fight: 41 of 54 friendly hits in
   the assaults were from them, an empty room "briefed" as the objective got a blast grenade that broke a stack-mate's
   leg, five grenades lobbed at windows from nine metres came back off the wall into the men below them, and after
   every one of our own bursts the stack lay flat "under the shellfire" for seconds it did not have. Enemy grenades
   caused 32 of our 60 casualties, and in the seconds between one landing and its burst nobody did anything.

   What a soldier knows about a grenade is most of what decides those outcomes, so this file is that knowledge, held in
   each man's proportion (FORCES' tenets `device`, `cover`, `cook`, `calls`, read through P.cqbAvail), and the physics
   it is judged against:

     THE CATALOGUE (S.deviceCatalogue): the real devices, their fuzes, years and issuers. KINDS (grenades.js) stay the
       physics classes; a man's FRAG is an M67 or a Mk II or an F-1 by his army and year, with that device's fuze.
     GATES AND ISSUE: no stun device before 1977; townspeople carry none; militias fragmentation only; a modern
       section that expects to clear buildings carries enough for the job (2 FLASH, 1 HE and 2 FRAG a rifleman).
     THE ECONOMY (P.deviceFor): what is believed of the room, not what is in it. A room the brief names but nobody
       has seen or heard anything in is a prior, not a hot room: no blast grenade into it.
     TECHNIQUE: posted round the frame from beside the doorway, bowled along the floor, or lobbed. A trained man posts;
       a lob at a window from nine metres misses about half the time, and the miss comes back off the wall.
     THE SAFETY PICTURE (P.burstSafety): his own miss as he believes it, the rebound, where each friend will be, and
       what is between them as he believes it — with the `cover` tenet drywall is not cover; without it every wall is.
       General: any explosive, any man (AI2 reads it for launchers and rifle grenades).
     FRAGMENTS BY MATERIAL (P.burstResistanceLine, read by explosions.js): a fragment with more energy than the wall's
       resistance goes through with what is left; frame partitions pass most, brick stops them. For every burst.
     EXPECTED BURSTS: a man who heard "FRAG OUT!" or saw the throw expects the burst; for him it is not a barrage to
       lie under (explosions.js's stay-down) and not a startle to the ground (blast-throw.js) but a brace.
     HOLDING OUT OF THE DANGER (u.deviceHold, P.deviceDanger), for FLOW's slots.
     PLASTER DUST: an indoor blast fills the room for a few seconds, for both sides.
     THE LANDED GRENADE, FOR EVERYBODY: seeing it (a small thing, easily missed in the dark or behind him), hearing it
       land, hearing "GRENADE!"; then a race between what he knows to do — dive behind what he believes stops
       fragments, get round the corner, kick it away, throw it back, drop where he stands — or a race that does not
       finish, and he is still standing when it goes. What happens next is the burst's physics, never a roll.

   Determinism (§10.2): no Math.random; the battle's stream is drawn only where the throw already drew it; everything
   else that varies is a hash of (man, grenade, moment); transcendentals through CinderDMath.
   Switch: S.deviceModel (the contract's table, @cqb2), parts issue, economy, technique, safety, materials, expected,
   dust, landed. Off, grenades.js and explosions.js are 6.3.4's to the bit. Figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,dist,clamp,segmentBox}=CinderSim,P=S.prototype;
const DM=S.deviceModel;
if(!DM||!S.grenadeKinds)return;
const KINDS=S.grenadeKinds,HANDLING=S.grenadeHandling;
const part=(p     )=>S.cqb2Part('deviceModel',p);
const EXm=()=>S.explosionModel,TH=()=>S.blastThrowModel;

Object.assign(DM,{
 /* What a room is believed to hold with nothing else known [E]: seen or heard in it within `hotAge` seconds; named by
    the brief (the enemy holds the building, not this room); nothing at all (an enemy-held house, one room in six). */
 prior:{hot:.92,hotAge:30,briefed:.35,unknown:.15},
 /* A lethal device needs the room believed occupied (high-intensity rules); a stun needs p_occ over p*, which rises
    from .15 to .6 as the team's stock falls from the rooms left to a third of them (DOORS §3.7) [E]. */
 pLethal:.6,pStun:[.15,.6],
 /* A stun takes a whole small room and in a hall only the men facing it (DOORS §3.9): its worth falls from 16 m² to
    nothing much at 76 m² [E]. */
 stunArea:[16,60],
 /* Doctrine's tolerance for own men is nil; a desperate man's is higher [E]. */
 tolerance:{base:.02,fear:.25},
 safeFor:.5,            // s an answer to grenadeSafe stands for one man, kind and target
 /* The untrained underestimate their own miss (× 0.6, DOORS §3.8) [E]. */
 believedScatter:.6,
 /* The post: from beside the frame, the hand round it, released at the opening (σ .10-.25 m by practice); the arm out
    for about half a second. The bowl: rolled or skipped along the floor (σ .3 m along, .15 across) [E]. */
 post:{sigma:[.10,.25],reach:1.6,deep:4,exposed:.5},
 bowl:{along:.3,across:.15,exposed:.6},
 /* Cooking off (1944, never universal doctrine): count two, then throw — so it cannot be thrown back. */
 cook:{seconds:1.6,before:1950},
 /* The call: "FRAG OUT!" shouted (S.cqbCallLevels.shouted at a metre), heard over the background by this margin;
    a mate this close sees the throw [E]. */
 call:{margin:0,see:8},
 expectPad:.6,          // s past the latest burst he expects
 brace:.35,             // s: braced, mouth open, crouched, as it goes [E]
 jolt:.25,              // the share of a burst's suppression a man takes who expected it [E]
 /* Plaster and brick dust after an indoor blast: a short cloud through the battle's smoke check [E density, decay]. */
 dustCloud:{min:.2,r0:1,r1:[2.2,3.4],grow:.5,life:[2.5,5]},
 /* The landed grenade (§6.1, CC2). Sight: simple reaction to a seen thing about a quarter of a second, slower for a
    small thing further off and off his line of sight, faster for one that moves [E; doctrine §17 for the RT]. Hearing
    it land: a steel body on a hard floor about 78 dB at a metre, on grass or soil about 55 [E]. */
 landing:{seeT:.28,seeD:5,fov:[[.52,1],[1.05,.55],[1.75,.25]],motion:1.8,night:.35,dusk:.7,busy:.6,expecting:2,
  clatter:{hard:78,soft:55},hearRT:.3,callRT:[.2,.5],callAir:.5,
  t0:.25,bit:[.02,.18],drop:.6,rise:.3,kick:{reach:1.2,go:4.2,time:.5},back:{reach:1.5,pick:.5,throw:.6},run:3.6,
  cost:{hold:0,drop:.01,away:.02,cover:.015,kick:.03,back:.04},notice:.01,
  flight:.6,fuzeBelief:3.8,untrainedLeft:1.5,fire:.12},
 stats:{refused:0,thrown:0,expected:0,held:0,stayDownAside:0,braced:0,posts:0,bowls:0,lobs:0,cooked:0,
  safetyRefused:0,landed:0,seen:0,heard:0,called:0,froze:0,stayed:0,dropped:0,dived:0,moved:0,kicked:0,thrownBack:0,dust:0,
  resisted:0}
});

/* The fields a man comes to carry here (soldier-shape.js: declared, so his layout does not change mid-battle). */
if(S.soldierShape)S.soldierShape.fields.push('_burstExpectedUntil','deviceHold','_lastBurstExpected','_bracedUntil','_gr');

/* ---- small things ------------------------------------------------------------------------------------------------ */
function mix(a     ,b     ){let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x165667b1,0xc2b2ae35);h=Math.imul(h^(h>>>15),0x2c1b3c6d);h=Math.imul(h^(h>>>12),0x297a2d39);return(h^(h>>>15))>>>0;}
/* Variation by who and what, never by the battle's stream: a hash of (man, item, salt) in [0, 1). */
const hash01=(a     ,b     ,c     )=>mix(mix(a|0,b|0),c|0)/4294967296;
const SALT={post:11,cook:12,call:13,see:14,race:15,callRT:16};
const log2=(x     )=>CinderDMath.ln(x)/Math.LN2;
const inRoom=(r     ,p     ,m     )=>{m=m??.15;return p.x>r.x0+m&&p.x<r.x1-m&&p.y>r.y0+m&&p.y<r.y1-m;};
const ground=(sim     ,x     ,y     )=>sim.heightAt?.(x,y)||0;
const torso=(post     )=>post==='prone'?.28:post==='crouch'?.85:1.15;
/* a man's eye: the battle's one (operations.js eyeAt; lying, at his head) */
const eyeOf=(sim     ,u     )=>sim.eyeAt(u,{x:0,y:0,z:0});
const avail=(sim     ,u     ,t     )=>{const a=sim.cqbAvail?sim.cqbAvail(u,t):1;return clamp(a==null?1:+a,0,1);};
const stress=(sim     ,u     )=>{const s=sim.cqbStress?sim.cqbStress(u):0;return clamp(+s||0,0,1);};
const emit=(sim     ,kind     ,a     ,b     )=>{if(sim.cqbEmit)sim.cqbEmit(kind,a,b);};
/* Each battle numbers its own grenades, so its hashes are the same in the page after another battle as headless. */
const serial=(sim     )=>(sim._deviceSerial=(sim._deviceSerial||0)+1);
const baseSetup=P.setup;
P.setup=function(){const r=baseSetup.apply(this,arguments);this._deviceSerial=0;this._safeCache=null;this._lastTech=null;return r;};

/* ---- 1. the catalogue ---------------------------------------------------------------------------------------------
   Fuzes from doctrine §12 and §17 and DOORS §3.7 [S where the manual gives it]; masses approximate [S approx.]; the
   years are first issue to withdrawal [verify ends]. `kind` is the physics class in grenades.js. */
const CAT     ={
 MILLS36:{label:'Mills No. 36',kind:'FRAG',fuze:[4,4],mass:.765,years:[1915,1972],by:['britain']},
 MK2:{label:'Mk II',kind:'FRAG',fuze:[4,5],mass:.595,years:[1918,1969],by:['us']},
 MK3:{label:'Mk IIIA1 offensive',kind:'HE',fuze:[4,5],mass:.44,years:[1943,1968],by:['us']},
 M24:{label:'Stielhandgranate 24',kind:'HE',fuze:[4.5,4.5],mass:.595,years:[1916,1945],by:['germany']},
 M39:{label:'Eihandgranate 39',kind:'FRAG',fuze:[4,5],mass:.34,years:[1939,1945],by:['germany'],light:true},
 RGD33:{label:'RGD-33',kind:'HE',fuze:[3.2,3.8],mass:.5,years:[1933,1954],by:['ussr']},
 F1:{label:'F-1',kind:'FRAG',fuze:[3.2,4.2],mass:.6,years:[1941,9999],by:['ussr','russia','militia']},
 RGD5:{label:'RGD-5',kind:'FRAG',fuze:[3.2,4.2],mass:.31,years:[1954,9999],by:['ussr','russia','militia'],light:true},
 /* The Soviet and Russian offensive grenade: impact-fuzed with a self-destruct of 3.2-4.2 s [verify]; carried here as a
    timed one, since an impact fuze that arms after flight is not yet in the physics. */
 RGN:{label:'RGN offensive',kind:'HE',fuze:[3.2,4.2],mass:.29,years:[1980,9999],by:['ussr','russia']},
 NO69:{label:'No. 69',kind:'HE',fuze:null,impact:true,mass:.38,years:[1940,1945],by:['britain']},
 MK3A2:{label:'Mk3A2 offensive',kind:'HE',fuze:[4,5],mass:.44,years:[1968,9999],by:['us','nato']},
 M26:{label:'M26/M61',kind:'FRAG',fuze:[4,5],mass:.454,years:[1952,1975],by:['us']},
 M67:{label:'M67',kind:'FRAG',fuze:[4,5.5],mass:.4,years:[1968,9999],by:['us','nato']},
 G60:{label:'G60 stun',kind:'FLASH',fuze:[1.5,1.5],mass:.3,years:[1977,9999],by:['britain','special']},
 M84:{label:'M84 stun',kind:'FLASH',fuze:[1,2.3],mass:.236,years:[1995,9999],by:['us','nato','police']},
 ZARYA2:{label:'Zarya-2 stun',kind:'FLASH',fuze:[2.8,4.2],mass:.3,years:[1995,9999],by:['russia']}
};
S.deviceCatalogue=CAT;
/* Which of them an army issued, by year: [[from, id], ...] (the last row whose year has come). */
const BY     ={
 us:{FRAG:[[1918,'MK2'],[1952,'M26'],[1968,'M67']],HE:[[1943,'MK3'],[1968,'MK3A2']],FLASH:[[1995,'M84']]},
 germany:{FRAG:[[1939,'M39']],HE:[[1916,'M24']]},
 britain:{FRAG:[[1915,'MILLS36'],[1972,'M67']],HE:[[1940,'NO69']],FLASH:[[1977,'G60']]},
 ussr:{FRAG:[[1941,'F1'],[1954,'RGD5']],HE:[[1933,'RGD33'],[1980,'RGN']]},
 russia:{FRAG:[[1954,'RGD5']],HE:[[1980,'RGN']],FLASH:[[1995,'ZARYA2']]},
 nato:{FRAG:[[1968,'M67']],HE:[[1968,'MK3A2']],FLASH:[[1995,'M84']]},
 militia:{FRAG:[[1954,'RGD5']]}
};
S.deviceIssueBy=BY;
const ERAS     ={'1944':{year:1944,sides:['us','germany']},cold:{year:1965,sides:['us','ussr']}};
const COUNTRY     ={coalition:'nato',federation:'russia',legion:'nato',militia:'militia',baseline:'nato'};

/* Who he is, for what he carries: police, a townsman, a militiaman or an army's soldier; his army and his year.
   The year is FORCES' P.kitYear when it answers (null: no era known), else the landing doctrine's era, else the
   game's present (pistols.js: 2026). */
P.deviceForce=function(u     ){
 const F=this.factionOf?this.factionOf(u.team):null,fk=F?F.key:null;
 const D=this.landingDoctrine?this.landingDoctrine():null,E=D&&ERAS[D.era]?ERAS[D.era]:null;
 const ky=this.kitYear?this.kitYear(u):null;
 const year=ky!=null&&isFinite(ky)?+ky:E?E.year:2026;
 const kind=u.police||fk==='police'?'police':(u.civ||u.civilian)?'town':fk==='militia'?'militia':'army';
 let country=E?E.sides[u.team?1:0]:COUNTRY[fk]||'nato';
 /* A man of an earlier year than his faction's army (FORCES' kitYear: an I44 man in today's shoot house) carries what
    that army's forebears carried: the coalition's the United States', the federation's the Soviet Union's. */
 if(country==='nato'&&year<1968)country='us';else if(country==='russia'&&year<1992)country='ussr';
 return{kind,country,year,special:!!(u.operator||u.weapon==='BREACHER'),swat:!!u.swat};
};
/* The real device behind a man's kind, or null if his army had none that year. */
P.deviceOf=function(u     ,kind     ){
 const f=this.deviceForce(u),rows=(BY[f.country]||BY.nato)[kind];
 if(!rows||!rows.length)return null;
 let id=null;for(const [from,d] of rows)if(f.year>=from)id=d;
 const c=id?CAT[id]:null;
 return c&&f.year<=c.years[1]?c:null;
};

/* ---- 2. gates (DOORS §3.7, decision D5) ---------------------------------------------------------------------------
   No stun device before 1977, and only specialists before general issue (the M84, mid-1990s); police SWAT from the
   1980s, patrol police none, and police never a lethal one; militias fragmentation only; townspeople none; the
   armies of 1944 and 1965 their nation's FRAG and HE. */
P.deviceGate=function(u     ,kind     ){
 if(!part('issue'))return true;
 if(kind!=='FRAG'&&kind!=='HE'&&kind!=='FLASH')return true;
 /* The shoot house is a live-fire range: its rules allow distraction devices and no fragmentation or blast grenades
    among boards and men (range safety; the merge found HE "killing" boards the drill only lowers when shot, and the
    house then called clear over them). */
 if(kind!=='FLASH'&&this.drill&&this.drill.kind==='house')return false;
 const f=this.deviceForce(u);
 if(f.kind==='town')return false;
 if(f.kind==='police')return kind==='FLASH'&&f.swat&&f.year>=1980;
 if(f.kind==='militia')return kind==='FRAG';
 if(kind==='FLASH'){if(f.year<1977)return false;if(f.year<1995)return f.special;}
 return !!this.deviceOf(u,kind)||kind==='FLASH'&&f.special;
};

/* ---- 3. issue: enough for the job -----------------------------------------------------------------------------------
   "Clearing expected" keeps grenades.js's own test (a house or a hall mode, a compact map, or two buildings of three
   rooms and more). Then the mission's table (DOORS §3.7) [E]: a modern rifleman 2 FLASH, 1 HE, 2 FRAG and a breacher
   4 FLASH and 2 HE; a 1944 rifleman 3-4 of his army's grenades ("a grenade into every room", FM 31-50), a Soviet one
   "by the bag". The quartermaster's fraction is applied after this (grenades.js initGrenades). */
const baseIssue=P.grenadeIssue;
P.grenadeIssue=function(u     ){
 const load=baseIssue.call(this,u);
 if(!part('issue'))return load;
 const ctx=this.grenadeContext();
 if(ctx.survival&&u.team===0)return load;          // what survivors made and found (grenades.js)
 const f=this.deviceForce(u),role=u.weapon||u.role||'RIFLE';
 if(ctx.cqc&&!ctx.trench&&f.kind==='army'){
  const rifle=role==='RIFLE'||role==='SCOUT';
  if(f.year>=1990){
   if(rifle){load.FLASH=Math.max(load.FLASH||0,2);load.HE=Math.max(load.HE||0,1);load.FRAG=Math.max(load.FRAG||0,2);}
   else if(role==='BREACHER'){load.FLASH=Math.max(load.FLASH||0,4);load.HE=Math.max(load.HE||0,2);}
  }else if(rifle){
   load.FRAG=Math.max(load.FRAG||0,f.country==='ussr'?6:f.year<1950?3:2);
   load.HE=this.deviceOf(u,'HE')?Math.max(load.HE||0,1):0;
  }
 }
 for(const k of ['FRAG','HE','FLASH'])if(load[k]&&!this.deviceGate(u,k))load[k]=0;
 return load;
};

/* ---- 4. rules and belief ----------------------------------------------------------------------------------------- */
/* The rules a man throws under: police never lethal; precision where his book says so (FORCES' P.cqbPlaybook) or
   where civilians may be (a battle with townspeople in it); otherwise high-intensity. */
const bookOf=(sim     ,u     )=>{const pb=u&&sim.cqbPlaybook?sim.cqbPlaybook(u):null;return pb&&typeof pb==='object'?pb:null;};
P.deviceRules=function(u     ){
 if(u&&u.police)return'police';
 const f=u?this.deviceForce(u):null;
 if(f&&f.kind==='police')return'police';
 const pb=bookOf(this,u),roe=pb&&pb.book?pb.book.roe:null;
 if(roe==='precision')return'precision';
 if(this._civRulesAt!==this.tick){this._civRulesAt=this.tick;this._civRules=this.units.some((v     )=>v.alive&&(v.civ||v.civilian)&&!v.zombie);}
 return this._civRules?'precision':'high';
};
/* Civilians believed near a point: one his side has seen within the danger, or in the same building. */
P.civiliansNear=function(u     ,at     ,r     ){
 const b=this.buildingAt(at.x,at.y);
 for(const v of this.units){
  if(!v.alive||!(v.civ||v.civilian)||v.zombie)continue;
  if(dist(v,at)>r&&!(b&&Math.abs(v.x-b.x)<b.w/2&&Math.abs(v.y-b.y)<b.d/2))continue;
  if((u.seen||[]).includes(v.id))return true;
  if(this.sectionPicture&&u.squad&&this.sectionPicture(u.squad).some((rep     )=>rep.id===v.id&&this.time-rep.time<60))return true;
  if(b&&Math.abs(v.x-b.x)<b.w/2&&Math.abs(v.y-b.y)<b.d/2)return true;     // a town's house may have its people in it
 }
 return false;
};
/* What the team believes of a room: p_occ and why. Reports of somebody in it (the section's picture, a man's own
   memory) make it hot; the brief makes it a prior; what has been seen of it from outside empty lowers the prior
   (SEE's P.roomCover when it answers: a room sliced to 85 % with nobody seen needs no device). */
P.roomBelief=function(men     ,b     ,r     ,opts     ){
 opts=opts||{};
 const PR=DM.prior;let hot     =null;
 const squads=new Set();for(const u of men)if(u&&u.squad)squads.add(u.squad);
 const take     =(rep     )=>{if(!rep||rep.time==null)return;const age=this.time-rep.time;if(age<0||age>PR.hotAge||!inRoom(r,rep,-.3))return;
  if(!hot||rep.time>hot.time)hot=rep;};
 for(const k of squads)if(this.sectionPicture)for(const rep of this.sectionPicture(k))take(rep);
 for(const u of men)if(u&&u.memory)take(u.memory);
 const briefed=!!opts.briefed;
 let p,why;
 if(hot){p=PR.hot*(1-.4*(this.time-hot.time)/PR.hotAge);why='hot';}
 else{
  p=briefed?PR.briefed:PR.unknown;why=briefed?'briefed':'unknown';
  const rc=this.roomCover&&opts.team?this.roomCover(opts.team,b,r):null;
  const seen=rc&&rc.seen!=null?clamp(+rc.seen,0,.99):0;
  if(seen>0)p=p*(1-seen)/(1-p*seen);
 }
 let civSeen=false;
 for(const u of men)for(const id of (u&&u.seen)||[]){const v=this.entity(id);if(v&&(v.civ||v.civilian)&&v.alive&&inRoom(r,v,-.2))civSeen=true;}
 const area=Math.max(1,(r.x1-r.x0)*(r.y1-r.y0));
 return{p,why,hot:!!hot,briefed,civSeen,area};
};
/* p*: the occupancy belief a stun has to clear, from the stock against the rooms left. */
function pStar(stock     ,left     ){
 const [lo,hi]=DM.pStun;if(!(left>0))return lo;
 const ratio=stock/left;
 return ratio>=1?lo:ratio<=1/3?hi:hi-(hi-lo)*(ratio-1/3)/(2/3);
}
/* Is a device of this kind worth spending on this room, by the economy (not a roll): the rules, the belief, the
   room's size, the stock, the year's playbook, the bang drawing the infected, harm known in advance. */
P.deviceWorth=function(u     ,kind     ,bel     ,ctx     ){
 ctx=ctx||{};
 const rules=this.deviceRules(u),f=this.deviceForce(u);
 if(kind==='HE'||kind==='FRAG'){
  if(rules!=='high')return{ok:false,why:rules+': no lethal device where civilians may be'};
  if(bel.civSeen)return{ok:false,why:'a civilian believed in the room'};
  /* 1944: "a grenade into every room" while stock lasts (FM 31-50): the prior is enough. The book's prior when FORCES
     answers (P.cqbPlaybook: {device, rooms:'every', until:'stock'}), else the year. */
  const pb=bookOf(this,u),pr=pb&&pb.prior;
  const every=pr?pr.rooms==='every'&&(!pr.device||pr.device===kind||kind==='FRAG'||kind==='HE'):f.year<DM.cook.before;
  const need=every?pStar(ctx.stock??9,ctx.left??1):DM.pLethal;
  return bel.p>=need?{ok:true,why:bel.why}:{ok:false,why:bel.why+' room, p_occ '+bel.p.toFixed(2)+' < '+need.toFixed(2)};
 }
 if(kind==='FLASH'){
  const [a0,a1]=DM.stunArea,eff=clamp(1-(bel.area-a0)/a1,.1,1);
  let need=pStar(ctx.stock??0,ctx.left??1);
  if(bel.civSeen&&rules!=='high')need=Math.min(.95,need*3);        // a child in the cot (Habersham County 2014)
  if(this.Z||this.units.some((v     )=>v.zombie&&v.alive))need=Math.min(.95,need+.2);   // the bang draws the infected (FICTION)
  return bel.p*eff>=need?{ok:true,why:bel.why}:{ok:false,why:bel.why+' room, p_occ '+bel.p.toFixed(2)+'×'+eff.toFixed(2)+' < '+need.toFixed(2)};
 }
 return{ok:true,why:null};
};
/* The room the section's drill (cqc.js) is about to enter, if this throw goes into it: the seam through which the
   economy reads a 6.3.4 drill's choices until FLOW's team calls P.deviceFor itself. */
P.entryRoomOf=function(u     ,at     ){
 const sec=this.sectionAI&&u.squad?this.sectionAI[u.squad]:null,Q=sec&&sec.cqc;
 if(!Q||Q.done||!Q.target||!Q.target.into||!(Q.entry||[]).includes(u.id))return null;
 const b=this.buildings[Q.b],r=Q.target.into;
 if(!b||!inRoom(r,at,-.1))return null;
 const t=sec.task;
 const men=this.sectionMembers?this.sectionMembers(sec.key):[u];
 return{sec,b,r,door:Q.target.door,men,briefed:!!(t&&t.at&&inRoom(r,t.at,-.3))};
};
/* The stock of a kind in a group against the rooms of the building not yet cleared. */
P.deviceStock=function(men     ,kind     ,b     ,team     ){
 let stock=0;for(const u of men)stock+=u&&u.grenadeLoad?u.grenadeLoad[kind]||0:0;
 let left=1;
 if(b&&b.rooms)left=Math.max(1,b.rooms.filter((r     )=>!(this.roomCleared&&this.roomCleared(team,b,r))).length);
 return{stock,left};
};

/* P.deviceFor(team, door, room): the decider's choice for one room, for FLOW's team. `team` is an array of men, or
   a record with `men` (men or ids); opts {b, briefed, stealth}. Returns {kind, by, at, technique, p, why} or
   {kind:null, why}. */
P.deviceFor=function(team     ,door     ,room     ,opts     ){
 if(!part('economy'))return null;
 opts=opts||{};
 const raw=Array.isArray(team)?team:team&&(team.men||team.members)||[];
 const men=raw.map((m     )=>typeof m==='number'?this.units[m]:m).filter((u     )=>u&&u.alive&&!u.incapacitated);
 if(!men.length||!room||!door)return{kind:null,why:'nobody to throw'};
 if(opts.stealth)return{kind:null,why:'a quiet entry'};
 const b=opts.b||this.buildingAt(room.cx??(room.x0+room.x1)/2,room.cy??(room.y0+room.y1)/2);
 const bel=this.roomBelief(men,b,room,{briefed:opts.briefed,team:Array.isArray(team)?null:team});
 const n=door.axis==='v'?{x:Math.sign(((room.x0+room.x1)/2)-door.x)||1,y:0}:{x:0,y:Math.sign(((room.y0+room.y1)/2)-door.y)||1};
 const depth=n.x?(n.x>0?room.x1-door.x:door.x-room.x0):(n.y>0?room.y1-door.y:door.y-room.y0);
 const reach=Math.min(Math.max(1,depth-1),2.6);
 const at=this.floorIn?this.floorIn(room,{x:door.x+n.x*reach,y:door.y+n.y*reach}):{x:door.x+n.x*reach,y:door.y+n.y*reach};
 let last=null;
 for(const kind of ['HE','FRAG','FLASH']){
  const {stock,left}=this.deviceStock(men,kind,b,men[0].team);
  if(!stock)continue;
  const w=this.deviceWorth(men[0],kind,bel,{stock,left});
  if(!w.ok){last=w.why;continue;}
  const by=men.filter((u     )=>(u.grenadeLoad?.[kind]||0)>0).sort((a     ,c     )=>dist(a,door)-dist(c,door))[0];
  if(!by||dist(by,door)>4.5){last='nobody with one at the door';continue;}
  const technique=this.techniqueFor(by,at,kind);
  const safe=this.burstSafety(by,kind,at,technique);
  if(!safe.ok){last=safe.why;continue;}
  return{kind,by,at,technique,p:bel.p,why:w.why};
 }
 return{kind:null,p:bel.p,why:last||bel.why};
};

/* ---- 5. technique -------------------------------------------------------------------------------------------------
   The opening a throw from `from` to `at` goes through: the door or window of the building `at` is in whose plane the
   line crosses inside its width, nearest `at`. */
P.throwOpening=function(from     ,at     ){
 const b=this.buildingAt(at.x,at.y)||this.buildingAt(from.x,from.y);
 if(!b)return null;
 let best=null,bd=Infinity;
 const dx=at.x-from.x,dy=at.y-from.y;
 const look=(o     ,w     ,win     )=>{
  const v=o.axis==='v';
  const den=v?dx:dy;if(Math.abs(den)<1e-6)return;
  const t=((v?o.x:o.y)-(v?from.x:from.y))/den;if(!(t>0&&t<1))return;
  const along=v?from.y+dy*t:from.x+dx*t;
  if(Math.abs(along-(v?o.y:o.x))>w/2-.08)return;
  const d=(1-t)*Math.hypot(dx,dy);
  if(d<bd){bd=d;best={o,b,t,win,w,n:v?{x:Math.sign(dx)||1,y:0}:{x:0,y:Math.sign(dy)||1}};}
 };
 for(const o of b.doors||[])look(o,o.w||1.2,false);
 for(const o of b.windows||[])look(o,1.3,true);
 return best;
};
/* The opening a man is beside, for a post: within his reach of it, its plane between him and `at` — he is off the line
   through it, against the wall beside the frame, and his hand goes round it. */
P.openingBeside=function(u     ,at     ,reach     ){
 const b=this.buildingAt(at.x,at.y)||this.buildingAt(u.x,u.y);
 if(!b)return null;
 let best=null,bd=Infinity;
 const look=(o     ,w     ,win     )=>{
  const v=o.axis==='v',c=v?o.x:o.y,su=(v?u.x:u.y)-c,sa=(v?at.x:at.y)-c;
  if(!(su*sa<0)||Math.abs(su)>reach)return;
  const lat=Math.abs((v?u.y:u.x)-(v?o.y:o.x));if(lat>reach+w/2)return;
  const d=Math.hypot(su,Math.max(0,lat-w/2));
  if(d<bd){bd=d;best={o,b,win,w,n:v?{x:Math.sign(sa)||1,y:0}:{x:0,y:Math.sign(sa)||1}};}
 };
 for(const o of b.doors||[])look(o,o.w||1.2,false);
 for(const o of b.windows||[])look(o,1.3,true);
 return best;
};
/* How he throws it, as he knows how to (`device` tenet, through his fear): posted round the frame of the opening he
   is beside, bowled along the floor to the far corner, or lobbed. A man who half knows it posts when what he knows
   holds, which is a matter of who he is (hashed), not of a die. */
P.techniqueFor=function(u     ,at     ,kind     ){
 const K=KINDS[kind]||KINDS.FRAG;
 const A=avail(this,u,'device');
 const knows=hash01(u.id,kind.length,SALT.post)<A;
 const near=knows&&!K.impact?this.openingBeside(u,at,DM.post.reach):null;
 const op=near||this.throwOpening(u,at);
 if(near){
  const o=op.o;
  {
   const deep=dist(o,at),from={x:o.x+op.n.x*.25,y:o.y+op.n.y*.25,posture:'crouch'};
   const ux=(at.x-from.x)/(deep||1),uy=(at.y-from.y)/(deep||1);
   if(deep<=DM.post.deep||op.win){
    const sg=DM.post.sigma[0]+(DM.post.sigma[1]-DM.post.sigma[0])*(1-A);
    return{how:'post',from,ux,uy,along:sg,across:sg,exposed:DM.post.exposed,op};
   }
   return{how:'bowl',from:{x:from.x,y:from.y,posture:'prone'},ux,uy,along:DM.bowl.along,across:DM.bowl.across,exposed:DM.bowl.exposed,op};
  }
 }
 return{how:'lob',from:u,ux:0,uy:0,along:null,across:null,exposed:HANDLING.throwTime,op};
};
/* His lob's scatter (grenades.js throwGrenade's own). */
function lobSigma(sim     ,u     ,at     ,kind     ){
 const K=KINDS[kind]||KINDS.FRAG,d=dist(u,at);
 const skill=sim.skill?sim.skill(u,'marksmanship')??.5:.5;
 return(.05*d+.35)*(1.25-skill*.5)*(1+(u.suppression||0)*.8)*(K.mass>.8?1.25:1);
}
/* The seam grenades.js's throw asks (null: the lob of 6.3.4): the release point, the scatter, the arc, how long his
   arm is out, and the fuze of the device he carries, cooked or not. */
P.throwTechnique=function(u     ,at     ,kind     ){
 if(!DM.on||!(part('technique')||part('issue')))return null;
 const K=KINDS[kind];if(!K)return null;
 const dev=part('issue')?this.deviceOf(u,kind):null;
 const tech=part('technique')?this.techniqueFor(u,at,kind):null;
 const cook=part('technique')?this.cookFor(u,at,kind):0;
 if(!tech&&!(dev&&dev.fuze))return null;
 const sim=this,T=tech||{how:'lob',from:u,exposed:HANDLING.throwTime};
 const sa=T.along,sc=T.across;
 if(T.how==='post')DM.stats.posts++;else if(T.how==='bowl')DM.stats.bowls++;else DM.stats.lobs++;
 if(cook)DM.stats.cooked++;
 const out={how:T.how,from:T.from,exposed:T.exposed+cook,cook,
  aim(gauss     ,sigma     ){
   if(T.how==='lob')return{x:clamp(at.x+gauss()*sigma,2,sim.map.w-2),y:clamp(at.y+gauss()*sigma,2,sim.map.h-2)};
   const a=gauss()*sa*(1+(u.suppression||0)*.8),c=gauss()*sc*(1+(u.suppression||0)*.8);
   return{x:clamp(at.x+T.ux*a-T.uy*c,2,sim.map.w-2),y:clamp(at.y+T.uy*a+T.ux*c,2,sim.map.h-2)};
  },
  arc(aim     ){
   if(T.how==='lob')return sim.grenadeArc(u,aim,kind)||sim.grenadeArc(u,at,kind);
   return sim.grenadeArc(T.from,aim,kind)||sim.grenadeArc(T.from,at,kind)||sim.grenadeArc(u,aim,kind)||sim.grenadeArc(u,at,kind);
  },
  fuse(x     ){
   const F=dev&&dev.fuze?dev.fuze:K.fuse;
   return F[0]+x*(F[1]-F[0])-cook;
  }};
 this._lastTech=out;
 return out;
};
/* Cooking off: a man of 1944 who knows it (`cook`) counts two before he throws into a room or at a man close
   enough to throw it back. It is what defeats a throw-back, and with a fuze that varies it is what kills throwers. */
P.cookFor=function(u     ,at     ,kind     ){
 const K=KINDS[kind];if(!K||!K.lethal||K.impact)return 0;
 const f=this.deviceForce(u);if(f.year>=DM.cook.before)return 0;
 const A=avail(this,u,'cook');
 if(!(hash01(u.id,(this.grenadeCount?this.grenadeCount(u,kind):0)+7,SALT.cook)<A))return 0;
 if(!this.buildingAt(at.x,at.y)&&dist(u,at)>25)return 0;
 return DM.cook.seconds;
};

/* ---- 6. fragments by material, and what a man believes of it --------------------------------------------------------
   Everything a fragment meets from the burst to a point, priced as a round is (wounds.js materialResistance and the
   frame walls of town-raise.js), each wall by the length the line runs through it. Infinity through a vehicle's hull.
   Read by explosions.js for every burst (deviceModel.materials) and by the safety picture below. */
P.burstResistanceLine=function(a     ,b     ,owner     ){
 if(!this.materialResistance||!segmentBox)return 0;
 const len=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)||1,dir     ={x:(b.x-a.x)/len,y:(b.y-a.y)/len,z:(b.z-a.z)/len};
 let R=0;
 for(const o of this.collisionCandidates?this.collisionCandidates(a,b):this.solids()){
  if(o.editorRemoved||!(o.hp>0))continue;
  const hit=segmentBox(a,b,this.worldBox?this.worldBox(o):o);
  if(!hit)continue;
  if(o.vehicle)return Infinity;
  R+=this.materialResistance(o,{energy:3000,vx:dir.x,vy:dir.y,owner:owner|0},hit)/Math.max(.15,Math.abs(hit.nx!==undefined?dir.x*hit.nx+dir.y*hit.ny:(dir[hit.axis]??1)));   // (Boxes that turn) a turned face's own normal
 }
 return R;
};
/* The band of energies a burst's fragments arrive at range d3 with (EX.energy at the burst, slowed with distance). */
function band(k     ,d3     ){
 const EX=EXm(),s=CinderDMath.cbrt(clamp(k,.15,6))*CinderDMath.exp(-2*EX.slow*d3);
 return[EX.energy[0]*s,EX.energy[1]*s];
}
/* The share of them with more energy than R joules of wall: these go through, with what is left; the rest stop in it. */
P.burstPass=function(R     ,k     ,d3     ){
 if(!EXm())return R>0?.08:1;
 if(!(R>0))return 1;if(R===Infinity)return 0;
 const [E0,E1]=band(k,d3);
 return clamp((E1-R)/Math.max(1e-6,E1-E0),0,1);
};
/* The share that gets through R and still wounds (EX.wounds, about 80 J): what a man judging it cares about. */
P.burstWoundShare=function(R     ,k     ,d3     ){
 const EX=EXm();if(!EX)return R>0?.08:1;if(R===Infinity)return 0;
 const [E0,E1]=band(k,d3);
 return clamp((E1-(R||0)-EX.wounds)/Math.max(1e-6,E1-E0),0,1);
};
/* A fragment's energy arriving through R joules: drawn from the share that gets through, less what the wall took. */
P.burstFragmentEnergy=function(r     ,k     ,d3     ,R     ){
 const [E0,E1]=band(k,d3),lo=Math.max(E0,Math.min(E1,R||0));
 return lo+r()*(E1-lo)-(R||0);
};
P.fragmentsByMaterial=function(){return part('materials');};
/* explosions.js's per-patch question: how much gets through what is between the burst and this patch of him. */
P.burstPatchPass=function(p     ,u     ,z     ,k     ,d3     ){
 const gz=ground(this,p.x,p.y);
 const a={x:p.x,y:p.y,z:Math.max(p.z??gz+.3,gz+.15)},b={x:u.x,y:u.y,z:ground(this,u.x,u.y)+z};
 const R=this.burstResistanceLine(a,b,p.owner);
 if(R>0)DM.stats.resisted++;
 return{R,f:R===Infinity?0:R>0?this.burstPass(R,k,d3):1};
};

/* A burst's physics in brief, for judging: its blastScale, the fragments it throws, how far to look. `kind` is a
   grenade kind or a burst's own spec {blastScale, fragments?} (a launcher's round, a rifle grenade: AI2). */
function burstSpec(sim     ,kind     ,at     ){
 const EX=EXm();if(!EX)return null;
 if(kind&&typeof kind==='object'){
  const k=clamp(+kind.blastScale||1,.15,6);
  return{k,N:kind.fragments!=null?kind.fragments*EX.sampled:EX.fragments(k),lethal:kind.lethal!==false,reach:25+15*k};
 }
 const K=KINDS[kind];if(!K)return null;
 if(K.blast==null)return K.stun?{k:0,N:0,lethal:false,flash:true,reach:1}:null;
 const conf=sim.confinement(at.x,at.y);
 const k=clamp(K.blast*(1+K.confined*conf),.15,6);
 return{k,N:K.fragments!=null?K.fragments*EX.sampled:EX.fragments(k),lethal:!!K.lethal,reach:25};
}
S.deviceBurstSpec=burstSpec;
/* A man's chance of being wounded by a burst at c, standing at pos in this posture, as somebody judges it who knows
   `Acov` of what stops fragments (1: the truth, wall by wall; 0: every wall is cover). Fragments by explosions.js's
   own count, through the walls by material; the wave by blast-throw.js's overpressure. */
P.burstExposure=function(c     ,spec     ,pos     ,posture     ,Acov     ,owner     ){
 const EX=EXm(),T=TH();if(!EX||!spec||spec.flash){return spec&&spec.flash&&Math.hypot(pos.x-c.x,pos.y-c.y)<.5?.05:0;}
 const d=Math.hypot(pos.x-c.x,pos.y-c.y);if(d>spec.reach)return 0;
 const gz=ground(this,c.x,c.y),bz=c.z!=null?Math.max(c.z,gz+.12):gz+.12;
 const ug=ground(this,pos.x,pos.y),uz=ug+torso(posture);
 const d3=Math.max(.6,Math.hypot(d,uz-bz));
 const per=spec.N/(EX.omega*d3*d3)*CinderDMath.exp(-d3/EX.reach(spec.k));
 const a={x:c.x,y:c.y,z:Math.max(bz,gz+.15)},b={x:pos.x,y:pos.y,z:uz};
 let pass,walled=false;
 if(this.groundHit&&this.groundHit(a,b,.97)){pass=EX.shielded.ground;walled=true;}
 else{
  const R=this.burstResistanceLine(a,b,owner);
  walled=R>0;
  pass=walled?clamp(Acov,0,1)*this.burstWoundShare(R,spec.k,d3):this.burstWoundShare(0,spec.k,d3);
 }
 let area=0;for(const q of EX.patches[posture==='prone'?'prone':posture==='crouch'?'crouch':'stand'])area+=q.a;
 const lam=per*area*pass;
 let pb=0;
 if(T&&this.blastEffectOn){
  /* The wave, as blast-throw.js has it: a wall between takes most of it, partition or brick. */
  const e=this.blastEffectOn({x:pos.x,y:pos.y,z:0,posture},{x:c.x,y:c.y,z:bz,blastScale:spec.k},walled);
  const Ps=e.overpressure*(EX.reflect[posture]||1);
  pb=Ps>=T.lethal?1:Ps>=T.lung?.5+.5*(Ps-T.lung)/(T.lethal-T.lung):Ps>=EX.primary.shock?.3*(Ps-EX.primary.shock)/(T.lung-EX.primary.shock):0;
 }
 return 1-CinderDMath.exp(-lam)*(1-clamp(pb,0,1));
};

/* Where a lob at c ends when its arc meets a face first (the wall beside the opening it was meant for, the wall it was
   lobbed at): grenades.js's own arc to c (or, as the throw does, to the point aimed at when there is none to c), traced
   as grenadeArc traces it, which lets the last steps meet a face; at the first face met, the bounce by grenades.js's own
   restitution (the part into the face reversed and kept at .3, all of it kept at .6) and the fall from the height it
   struck at: about 0.3-1 m back off the face for a lob of 3-15 m. Null when nothing is met first, or there is no throw.
   The review of the merge: a FRAG lobbed at a point 3.7 m along the wall from the only door met the wall, came back
   outside and put nine fragments into a mate standing at its foot, judged safe at risk 0. A line from his hand to a
   metre over the point is looked along first: a lob is above it everywhere but its last metre. */
function wallLanding(sim     ,from     ,c     ,at     ,kind     ){
 if(!sim.grenadeArc||!sim.ray)return null;
 const g=9.81,H=HANDLING||{restitution:.3};
 const h0=ground(sim,from.x,from.y)+(from.posture==='prone'?.5:from.posture==='crouch'?1.25:1.75);
 if(!sim.ray({x:from.x,y:from.y,z:h0},{x:c.x,y:c.y,z:ground(sim,c.x,c.y)+1}))return null;
 let to=c,arc=sim.grenadeArc(from,c,kind);
 if(!arc&&at&&at!==c){to=at;arc=sim.grenadeArc(from,at,kind);}
 if(!arc)return null;
 const steps=Math.max(8,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/2)),T=arc.flight;
 let prev={x:from.x,y:from.y,z:arc.z};
 for(let i=1;i<=steps;i++){
  const t=T*i/steps,p={x:from.x+arc.vx*t,y:from.y+arc.vy*t,z:arc.z+arc.vz*t-.5*g*t*t};
  const hit=sim.ray(prev,p);
  if(hit){
   if(!hit.axis||hit.axis==='z'||hit.o&&hit.o.terrain)return null;      // it came down on the floor first
   const tt=T*(i-1+Math.max(0,hit.t-.02))/steps;
   const hx=from.x+arc.vx*tt,hy=from.y+arc.vy*tt,hz=arc.z+arc.vz*tt-.5*g*tt*tt,vz=arc.vz-g*tt;
   let vx=arc.vx,vy=arc.vy;
   if(hit.nx!==undefined){const q=(1+H.restitution)*(vx*hit.nx+vy*hit.ny);vx-=q*hit.nx;vy-=q*hit.ny;}   // (Boxes that turn) off a turned face along its own normal
   else if(hit.axis==='x')vx=-vx*H.restitution;else vy=-vy*H.restitution;
   vx*=.6;vy*=.6;
   const dz=Math.max(0,hz-ground(sim,hx,hy)-.05),tf=(vz+Math.sqrt(vz*vz+2*g*dz))/g;
   return{x:hx+vx*tf,y:hy+vy*tf,face:{x:hx,y:hy}};
  }
  prev=p;
 }
 return null;
}

/* For tests, and for AI2's own throws: where a lob that meets a face first ends. */
S.deviceWallLanding=wallLanding;

/* ---- 7. the thrower's safety picture (DOORS §3.8) -----------------------------------------------------------------
   P.burstSafety(u, kind, at, technique) → {ok, risk, tol, why, worst}. Judged as he judges it: his own miss as he
   believes it; the points it could land, with the rebound off a frame or a wall he knows about; each friend where he
   will be when it goes (a man holding for it, a man on his way to his slot); what is between them as he believes it.
   Risk is the sum of each landing's share times each friend's chance of a wound; under his tolerance he throws.
   General: any explosive (a grenade kind, or {blastScale, fragments}), any man; `technique` may be a technique, a
   believed scatter in metres (a launcher's round), or null (a hand throw, worked out here). */
P.burstSafety=function(u     ,kind     ,at     ,technique     ){
 if(!part('safety')||!u||!at)return{ok:true,risk:0,why:null};
 const spec=burstSpec(this,kind,at);
 if(!spec)return{ok:true,risk:0,why:null};
 const rules=this.deviceRules(u);
 if(spec.lethal&&rules==='police')return{ok:false,risk:1,why:'police: never a lethal device'};
 if(spec.lethal&&rules==='precision'&&this.civiliansNear(u,at,spec.reach*.5))return{ok:false,risk:1,why:'precision: civilians may be there'};
 const A=avail(this,u,'device'),Ac=avail(this,u,'cover'),Acall=avail(this,u,'calls'),s=stress(this,u);
 const hand=typeof kind==='string';
 const T=technique&&typeof technique==='object'?technique:hand&&typeof technique!=='number'?this.techniqueFor(u,at,kind):null;
 let sa,sc;
 if(typeof technique==='number'){sa=sc=technique;}
 else if(T&&T.how!=='lob'){sa=T.along;sc=T.across;}
 else if(hand){sa=sc=lobSigma(this,u,at,kind);}
 else sa=sc=.5;
 const believe=DM.believedScatter+(1-DM.believedScatter)*A;sa*=believe;sc*=believe;
 const from=T&&T.from?T.from:u;
 const L=Math.hypot(at.x-from.x,at.y-from.y)||1,ux=(at.x-from.x)/L,uy=(at.y-from.y)/L;
 const cands=[{x:at.x,y:at.y,w:.36},{x:at.x+ux*sa,y:at.y+uy*sa,w:.16},{x:at.x-ux*sa,y:at.y-uy*sa,w:.16},
  {x:at.x-uy*sc,y:at.y+ux*sc,w:.16},{x:at.x+uy*sc,y:at.y-ux*sc,w:.16}];
 /* The rebound: a lob that meets a face short of the point (the wall beside the opening, the wall it was lobbed at),
    by grenades.js's own arc and restitution (wallLanding, above), whether or not an opening lies on the line. A man who
    knows (`device`) weighs it; one who does not thinks it lands where he threw it. */
 const lob=hand&&(!T||T.how==='lob');
 const tol=DM.tolerance.base+DM.tolerance.fear*s;
 const landing     =[];let atWall=null;
 for(const c of cands){
  const reb=lob?wallLanding(this,from,c,at,kind):null;
  if(c===cands[0])atWall=reb;
  if(reb){landing.push({x:reb.x,y:reb.y,w:c.w*A,reb:true});if(A<1)landing.push({x:c.x,y:c.y,w:c.w*(1-A)});}
  else landing.push(c);
 }
 /* ...and a man who knows (by who he is: the technique's own hash, not a die) sees no way through to a point his own
    throw would meet a face short of: he does not throw it (beside the opening he would post it, and the drill's chooser
    gives it to the man there). */
 if(atWall&&hash01(u.id,kind.length,SALT.post)<A){DM.stats.safetyRefused++;return{ok:false,risk:1,tol,why:'no way through to it (it would meet the wall)',worst:null,cands:landing.length,friends:0};}
 /* Friends at the burst: his own side and men in his custody; each where he will be. A man holding for it is where he
    holds; a man on his way to his slot (moving, his path ending by it) is judged there; anyone else at the worse of where
    he stands and his slot, for he may yet go or may not (the review of the merge: a mate judged at his stack place 3.9 m
    off while he stood at the wall foot the throw came back to). */
 const friends=[];
 for(const v of this.units){
  if(!v.alive||v.dead||v.zombie||v.vehicle||v.mounted||v.editorRemoved)continue;
  if(v.team!==u.team&&!(v.pw&&v.custody===u.team))continue;
  if(v.pw&&v.team===u.team)continue;
  let poss=[v];
  if(v!==u){
   if(v.deviceHold&&v.deviceHold.at&&this.time<v.deviceHold.until)poss=[v.deviceHold.at];
   else if(v.slot&&v.slot.x!=null&&Math.hypot(v.slot.x-v.x,v.slot.y-v.y)<6){
    const sl={x:v.slot.x,y:v.slot.y},pe=v.path&&v.path.length?v.path[v.path.length-1]:null;
    const going=!!pe&&Math.hypot(pe.x-sl.x,pe.y-sl.y)<.8&&(Math.hypot(v._vx||0,v._vy||0)||v._speed||0)>.3;
    poss=going?[sl]:Math.hypot(sl.x-v.x,sl.y-v.y)<.5?[v]:[v,sl];
   }
  }
  if(poss.every(p=>Math.hypot(p.x-at.x,p.y-at.y)>spec.reach+2*Math.max(sa,sc)))continue;
  const posture=v===u&&T&&T.how==='lob'&&!this.buildingAt(u.x,u.y)?'prone':v.posture==='prone'?'prone':v.posture==='crouch'||v.slot&&v.slot.cqcPosture==='crouch'?'crouch':'stand';
  /* "FRAG OUT!": a man who knows the drill counts on his mates in earshot getting down at his call (the `calls` he
     knows), as they do (the landed grenade, below); the rest of him judges them as they stand. */
  const drop=v!==u&&posture!=='prone'&&dist(u,v)<40&&!(v.deafUntil>this.time)?Acall:0;
  friends.push({v,poss,posture,drop});
 }
 let risk=0,worst=null,wr=0;
 for(const c of landing){
  if(!(c.w>0))continue;
  for(const f of friends){
   let e=0;
   for(const pos of f.poss){
    const ex=(p     )=>this.burstExposure({x:c.x,y:c.y},spec,pos,p,Ac,u.id);
    const e1=f.drop>=1?ex('prone'):f.drop>0?f.drop*ex('prone')+(1-f.drop)*ex(f.posture):ex(f.posture);
    if(e1>e)e=e1;
   }
   e*=c.w;
   risk+=e;
   if(e>wr){wr=e;worst={id:f.v.id,reb:!!c.reb};}
  }
 }
 const ok=risk<=tol;
 if(!ok)DM.stats.safetyRefused++;
 return{ok,risk,tol,why:ok?null:(worst&&worst.id===u.id?'himself':'a friend')+' in the danger'+(worst&&worst.reb?' (the rebound)':''),worst,cands:landing.length,friends:friends.length};
};
/* grenades.js asks grenadeSafe before every throw (the drill's and the arbiter's); with `safety` on it is the picture
   above. */
const baseSafe=P.grenadeSafe;
P.grenadeSafe=function(u     ,at     ,kind     ){
 if(!part('safety'))return baseSafe.call(this,u,at,kind);
 /* The arbiter asks this of every man in contact on every think: one answer per man, kind and half-metre of target
    for half a second (a picture does not change faster than he thinks). Keyed on the battle's time, so the same
    battle gives the same answers. */
 const C=this._safeCache||(this._safeCache=new Map());
 /* ...and only while he and his side near it are where they were: who stands in which metre, and how. */
 let sig=0;
 for(const v of this.units)if(v.alive&&v.team===u.team&&Math.abs(v.x-at.x)<30&&Math.abs(v.y-at.y)<30)
  sig=(Math.imul(sig,31)+(Math.imul(Math.round(v.x),73856093)^Math.imul(Math.round(v.y),19349663)^(v.id|0)^(v.posture==='prone'?1<<29:v.posture==='crouch'?1<<28:0)))|0;
 const key=u.id+':'+kind+':'+Math.round(at.x*2)+':'+Math.round(at.y*2)+':'+Math.round(u.x)+':'+Math.round(u.y)+':'+sig;
 const hit=C.get(key);
 if(hit&&this.time-hit.t<DM.safeFor&&this.time>=hit.t)return hit.ok;
 if(C.size>256)C.clear();
 const ok=this.burstSafety(u,kind,at,null).ok;
 C.set(key,{t:this.time,ok});
 return ok;
};

/* ---- 8. the throw: the economy's veto, and who expects it ----------------------------------------------------------- */
/* Can he hear a call from `from` at a shouted level? Spreading and the air (sound-level.js), the walls between
   (FLOW's P.indoorLoss: 0 until it answers), over the background by the margin; a deafened man hears nothing. */
P.deviceHears=function(from     ,v     ,L1     ){
 if(v.deafUntil&&this.time<v.deafUntil)return false;
 const r=Math.max(1,dist(from,v));
 const Lr=(this.receivedLevel?this.receivedLevel(L1,r,0):L1-20*CinderDMath.log10(r)-3)-(this.indoorLoss?+this.indoorLoss(from,v)||0:0);
 const B=this.soundBackground?this.soundBackground():55;
 return Lr>=B+DM.call.margin;
};
const baseThrow=P.throwGrenade;
P.throwGrenade=function(u     ,at     ,kind     ){
 if(!DM.on)return baseThrow.call(this,u,at,kind);
 /* The economy reads the drill's choice: a lethal device into a room the brief names but nobody has seen or heard
    anybody in is refused (the same-day fix: an empty briefed room got a blast grenade, and a stack-mate's leg); a stun
    into a room the stock cannot spare it for, the same. The drill then tries its next kind, or goes in on the
    squeeze. */
 if(part('economy')&&u&&at&&kind&&(kind==='HE'||kind==='FRAG'||kind==='FLASH')){
  const q=this.entryRoomOf(u,at);
  if(q){
   const bel=this.roomBelief(q.men,q.b,q.r,{briefed:q.briefed});
   const {stock,left}=this.deviceStock(q.men,kind,q.b,u.team);
   const w=this.deviceWorth(u,kind,bel,{stock,left});
   if(!w.ok){DM.stats.refused++;emit(this,'device:refuse',u.id,kind);
    if(this.recordDevice)this.recordDevice('refuse',u,kind,w.why);
    return false;}
  }
 }
 const before=this.grenades?this.grenades.length:0;
 this._lastTech=null;
 const ok=baseThrow.call(this,u,at,kind);
 const T=this._lastTech;this._lastTech=null;
 if(!ok)return ok;
 const g=this.grenades&&this.grenades.length>before?this.grenades[this.grenades.length-1]:null;
 if(g&&g.owner===u.id){g.gid=serial(this);g.at={x:at.x,y:at.y};g.from={x:u.x,y:u.y};g._cook=T&&T.cook||0;g._how=T?T.how:'lob';this.deviceThrown(u,g,at,kind);}
 return ok;
};
/* Who expects this burst: the thrower; every man of his side who heard him call it ("FRAG OUT!", "BANG OUT!" — a man
   who knows the drill calls it: the `calls` tenet) or saw him throw it. Each expects it from the shortest fuze he
   knows to the longest and a little after; each inside its danger holds out of it until it has gone. */
P.deviceThrown=function(u     ,g     ,at     ,kind     ){
 DM.stats.thrown++;
 emit(this,'device:throw',u.id,kind);
 if(!part('expected'))return;
 const K=KINDS[kind];if(!K||K.impact||g.fuseAt==null)return;
 const dev=part('issue')?this.deviceOf(u,kind):null,F=dev&&dev.fuze?dev.fuze:K.fuse;
 const cook=g._cook||0;
 const lo=this.time+F[0]-cook,hi=this.time+F[1]-cook+DM.expectPad;
 const called=hash01(u.id,g.gid,SALT.call)<avail(this,u,'calls');
 const L1=(S.cqbCallLevels&&S.cqbCallLevels.shouted)||82;
 const zoneR=K.lethal?Math.max(K.danger||6,6):K.danger||3;
 const mark=(v     )=>{
  v._burstExpectedUntil=Math.max(v._burstExpectedUntil||0,hi);
  if(dist(v,at)<zoneR+4){v.deviceHold={id:g.gid,until:hi-DM.expectPad+.2,from:lo,at:{x:v.x,y:v.y},zone:{x:at.x,y:at.y,r:zoneR}};DM.stats.held++;
   emit(this,'device:hold',v.id,g.gid);}
  DM.stats.expected++;
 };
 mark(u);
 for(const v of this.units){
  if(v===u||!v.alive||v.incapacitated||v.zombie||v.team!==u.team||v.vehicle)continue;
  const d=dist(v,u);if(d>60)continue;
  const heard=called&&this.deviceHears(u,v,L1);
  const saw=!heard&&d<DM.call.see&&!this.ray(eyeOf(this,v),{x:u.x,y:u.y,z:ground(this,u.x,u.y)+1.3});
  if(heard||saw)mark(v);
 }
};
/* The danger of the devices in the air or on the floor at p by time t (0..1): FLOW's slots keep men out of it. */
P.deviceDanger=function(p     ,t     ){
 if(!DM.on||!p)return 0;
 let worst=0;
 for(const g of this.grenades||[]){
  const K=KINDS[g.kind];if(!K||!K.lethal||g.fuseAt==null)continue;
  if(t!=null&&t>g.fuseAt+.3)continue;
  const at=g.rest||!g.at?g:g.at;
  const e=this.burstExposure({x:at.x,y:at.y},burstSpec(this,g.kind,at),p,'crouch',1,g.owner);
  if(e>worst)worst=e;
 }
 return worst;
};

/* ---- 9. expected bursts: the stay-down and the brace ---------------------------------------------------------------- */
/* Was this burst one he expected: a grenade of his own side, inside the window he heard or saw it thrown in? */
P.burstExpected=function(u     ,p     ){
 if(!part('expected')||!u||!p||!p.grenade)return false;
 if(!(u._burstExpectedUntil>=this.time))return false;
 return p.team===u.team;
};
P.burstExpectedOn=function(){return part('expected');};
/* explosions.js, where it writes lastBurstNear: whether that burst was expected, and how much of the burst's
   suppression he takes (null: all of it, as before). Expected, a jolt: a quarter [E]. */
P.burstExpectedMark=function(u     ,p     ){
 if(!part('expected'))return null;
 u._lastBurstExpected=this.burstExpected(u,p);
 return u._lastBurstExpected?DM.jolt:1;
};
/* explosions.js's stay-down, beside the infected's: a burst he expected is not shellfire to wait out lying down. */
P.expectedBurstAside=function(u     ){
 if(!part('expected')||!u._lastBurstExpected)return false;
 DM.stats.stayDownAside++;
 return true;
};
/* blast-throw.js's startle to the ground: for a man who expected it, a brace — crouched, mouth open, turned from it,
   as it goes — and then on with what he was doing. What the wave itself does (his ears, a knock-down) still happens. */
P.burstBrace=function(u     ,p     ,e     ){
 if(!this.burstExpected(u,p))return false;
 DM.stats.braced++;
 u._bracedUntil=this.time+DM.brace;
 if(u.cqbt)u.cqbt.bracedUntil=u._bracedUntil;
 if((this.postureWant?this.postureWant(u):u.posture)==='stand')u.posture='crouch';
 u.suppression=clamp((u.suppression||0)+.1,0,1);
 u.intent='Braced: our own grenade';
 return true;
};

/* ---- 10. plaster dust ------------------------------------------------------------------------------------------------
   An indoor blast leaves the room full of plaster and brick dust for a few seconds, through the battle's own smoke
   check: it hides both sides ("through the dust", 1944; critique-real S13) [E]. */
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.call(this,p);
 if(part('dust')&&p&&!p.cosmetic&&!p.mine&&(p.blastScale||0)>=DM.dustCloud.min&&this.smokes&&this.buildingAt(p.x,p.y)){
  const k=clamp(p.blastScale||1,.2,2),D=DM.dustCloud;
  const r1=Math.min(D.r1[1],D.r1[0]+.8*k),life=D.life[0]+(D.life[1]-D.life[0])*clamp(k-.2,0,1);
  this.smokeAdd('plaster',p.x,p.y,{disc:{x:p.x,y:p.y,cx:p.x,cy:p.y,r:D.r0,r0:D.r0,r1,grow:D.grow,born:this.time,life,thrown:true,team:null,dust:true},team:null,scale:k});
  DM.stats.dust++;emit(this,'device:dust',Math.round(p.x),Math.round(p.y));
 }
 if(DM.on&&p&&p.grenade)emit(this,'device:burst',p.owner??null,p.grenadeKind||null);
 return r;
};

/* ---- 11. the landed grenade, for everybody (§6.1, CC2) -----------------------------------------------------------
   grenades.js's stepGrenades asks this for each grenade in each step (deviceModel.landed): it returns true when it has
   dealt with it, and the old reflex (see it within seven metres, get flat) does not run. */
P.landedGrenade=function(g     ,K     ,dt     ){
 if(!part('landed')||!K||!K.lethal||K.impact||g.fuseAt==null)return false;
 if(!g.gid)g.gid=serial(this);
 const now=this.time,gz=ground(this,g.x,g.y),low=g.rest||g.z<gz+.5;
 const L=g._land||(g._land={at:null,aware:new Map(),call:null,clatter:null,from:g.from||null});
 if(!low)return true;
 if(L.at==null){L.at=now;DM.stats.landed++;emit(this,'device:land',g.gid,g.kind);
  const thrower=this.entity?this.entity(g.owner):null;
  if(!L.from&&thrower)L.from={x:thrower.x,y:thrower.y};
  /* The clatter: a steel body on a hard floor, or a soft thud in grass. */
  const hard=!!this.buildingAt(g.x,g.y)||(this.roads||[]).some((r     )=>r.points&&r.points.some(([x,y]     )=>Math.hypot(x-g.x,y-g.y)<(r.width||4)));
  L.clatter=hard?DM.landing.clatter.hard:DM.landing.clatter.soft;
 }
 const R=Math.max(10,(K.danger||8)*1.3+3),D=DM.landing;
 for(const v of this.units){
  if(!v.alive||v.dead||v.incapacitated||v.zombie||v.vehicle||v.mounted||v.editorRemoved||v.pw)continue;
  const d=dist(v,g);if(d>R)continue;
  let st=L.aware.get(v.id);
  if(!st){st={ev:0,at:null,how:null,decideAt:null,repertoire:null,act:null,frozen:false,heardAt:null};L.aware.set(v.id,st);
   /* Hearing it land: once, at the landing, over the background. It tells him something landed near, not where. */
   if(this.deviceHears(g,v,L.clatter)&&now-L.at<.5)st.heardAt=L.at+D.hearRT;
  }
  if(st.at==null){
   /* Seeing it: evidence at a rate that falls with distance, with the angle off his line of sight, in the dark; that
      rises for a thing that moves, and for a man who heard it land or expects it. */
   const rate=this.grenadeSpotRate(v,g,d,st,L);
   st.ev+=rate*dt;
   if(st.ev>=1){st.at=now;st.how='see';DM.stats.seen++;emit(this,'device:seen',v.id,g.gid);}
   else if(L.call&&L.call.heard&&L.call.heard.has(v.id)&&now>=L.call.heard.get(v.id)){st.at=now;st.how='call';}
   else if(st.heardAt!=null&&now>=st.heardAt+.4){st.at=now;st.how='hear';DM.stats.heard++;}
   if(st.at!=null){
    /* Where it cannot hurt him as he judges it (behind brick, our own in the next room), he carries on. */
    const e=this.burstExposure(g,burstSpec(this,g.kind,g),v,v.posture==='prone'?'prone':v.posture==='crouch'?'crouch':'stand',avail(this,v,'cover'),g.owner);
    if(e<D.notice){st.held=true;DM.stats.stayed++;}
    else{
     /* Fear, for a grenade nobody told him was coming; our own, called, is what he was waiting for. */
     if(!(g.team===v.team&&v._burstExpectedUntil>=now))v.suppression=clamp((v.suppression||0)+.4,0,1);
     this.landedRace(v,g,st);
    }
   }
  }
  if(st.at!=null&&!st.act&&!st.held&&!st.frozen&&st.decideAt!=null&&now>=st.decideAt)this.landedDecide(v,g,st,L);
  if(st.act&&(!v._gr||v._gr.gid===g.gid))this.landedAct(v,g,st,L);
  else if(st.frozen&&st.at!=null){v.path=[];v.intent='Frozen: the grenade at his feet';}
  /* The call: the first who knows and can speak calls it, after his `calls` latency — whether or not it can reach him;
     not our own going where it was thrown, which everybody was told of. */
  if(st.at!=null&&!(st.held&&g.team===v.team&&v._burstExpectedUntil>=now)&&!L.call&&!(v.stunUntil>now)&&st.how!=='call'){
   const A=avail(this,v,'calls');
   const at=st.at+D.callRT[0]+D.callRT[1]*(1-A)*(.8+.4*hash01(v.id,g.gid,SALT.callRT));
   if(!st.callAt)st.callAt=at;
  }
  if(st.callAt&&!L.call&&now>=st.callAt)this.landedCall(v,g,L);
 }
 return true;
};
P.grenadeSpotRate=function(v     ,g     ,d     ,st     ,L     ){
 const D=DM.landing;
 if(this.ray(eyeOf(this,v),{x:g.x,y:g.y,z:Math.max(g.z,ground(this,g.x,g.y)+.08)}))return 0;
 const off=Math.abs(CinderDMath.atan2(CinderDMath.sin(CinderDMath.atan2(g.y-v.y,g.x-v.x)-(v.angle||0)),CinderDMath.cos(CinderDMath.atan2(g.y-v.y,g.x-v.x)-(v.angle||0))));
 let fov=0;for(const [lim,f] of D.fov)if(off<=lim){fov=f;break;}
 /* Heard it land: he turns his head to it (the orienting look), and then it is in front of him. */
 if(st.heardAt!=null&&this.time>=st.heardAt)fov=Math.max(fov,.8);
 if(!fov)return 0;
 const tod=this.timeOfDay||(S.settings&&S.settings.timeOfDay)||'day';
 const dark=this.darkAt?this.darkAt(g):null;
 const light=dark!=null?clamp(1-dark,.15,1):tod==='night'?D.night:tod==='dusk'?D.dusk:1;
 const moving=!g.rest?D.motion:1;
 const expecting=v._burstExpectedUntil>=this.time&&g.team===v.team?D.expecting:1;
 const busy=(v.seen&&v.seen.length&&v.aimTarget!=null)?D.busy:1;
 const vary=.8+.4*hash01(v.id,g.gid,SALT.see);
 return fov*light*moving*expecting*busy/(D.seeT*vary*(1+(d/D.seeD)*(d/D.seeD)));
};
/* "GRENADE!": shouted, heard by his own side over the noise, and passed on the section net as before. */
P.landedCall=function(v     ,g     ,L     ){
 const now=this.time,D=DM.landing;
 L.call={by:v.id,at:now,heard:new Map()};
 DM.stats.called++;
 if(v.squad&&this.shout&&this.sectionState)this.shout(this.sectionState(v.squad),v,'GRENADE!','flash');
 const L1=(S.cqbCallLevels&&S.cqbCallLevels.shouted)||82;
 for(const w of this.units){
  if(w===v||!w.alive||w.incapacitated||w.zombie||w.team!==v.team)continue;
  if(dist(w,g)>Math.max(12,(KINDS[g.kind].danger||8)*1.3+3))continue;
  if(this.deviceHears(v,w,L1))L.call.heard.set(w.id,now+D.callAir+D.hearRT);
 }
};
/* The race (§7.3): what he knows to do (the trained repertoire, weight A for `device`) against what anybody does
   (drop, run: weight 1 - A, slowed by fear). Hick-Hyman over the options he has; stress enters once, through A and
   the naive lane's (1 - s). A race that cannot finish before it goes is a freeze. */
P.landedRace=function(v     ,g     ,st     ){
 const D=DM.landing,A=avail(this,v,'device'),s=stress(this,v);
 /* Practice flattens the slope (FORCES' automaticity when it answers; A stands in for it until then). */
 const a=this.cqbAuto?clamp(+this.cqbAuto(v,'device')||0,0,1):A;
 const close=dist(v,g)<=D.back.reach&&st.how==='see';
 const nTr=3+(close?2:0),nNv=2;
 const Ttr=D.t0+(D.bit[0]+D.bit[1]*(1-a))*log2(nTr+1);
 const Tnv=D.t0+(D.bit[0]+D.bit[1])*log2(nNv+1);
 const vary=.8+.4*hash01(v.id,g.gid,SALT.race);
 const dTr=A/Ttr,dNv=(1-A)*(1-s)/Tnv;
 const tTr=dTr>1e-6?vary/dTr:Infinity,tNv=dNv>1e-6?vary/dNv:Infinity;
 const t=Math.min(tTr,tNv);
 if(!isFinite(t)||st.at+t>=g.fuseAt){st.frozen=true;DM.stats.froze++;emit(this,'device:reaction',v.id,'freeze');return;}
 st.decideAt=st.at+t;st.repertoire=tTr<=tNv?'trained':'naive';
};
/* The choice, priced by his own safety picture turned round: each option's end state, if he believes there is time
   to reach it, else where he will be standing when it goes. */
P.landedDecide=function(v     ,g     ,st     ,L     ){
 const D=DM.landing,now=this.time,A=avail(this,v,'device'),Ac=avail(this,v,'cover'),Ak=avail(this,v,'cook');
 const spec     =burstSpec(this,g.kind,g);
 const speed=D.run*clamp(this.movementFactor?+this.movementFactor(v)||0:1,.15,1.2);
 /* What he believes is left: a drilled man knows a fuze of three and a half to five seconds and that it was thrown a
    little before it landed (less if he knows it may have been cooked, which a 1944 enemy did); an untrained one thinks
    it is about to go [E]. */
 const known=g.team===v.team&&v._burstExpectedUntil>=now;
 /* ...and how long it was in the air: a man who knows grenades reckons it from where it came, as long as a throw from there
    takes (grenades.js's own arc); one who does not counts the flat 0.6 s. (A lob of 1.1 s counted as 0.6 left drilled men
    half a second optimistic about every enemy fuze, and one threw it back with a tenth of a second to go.) */
 let flight=D.flight;
 if(!known&&L.from&&this.grenadeArc&&A>0){const arc=this.grenadeArc(L.from,{x:g.x,y:g.y},g.kind);if(arc&&arc.flight>0)flight=A*arc.flight+(1-A)*D.flight;}
 const elapsed=known?now-g.born:flight+(now-(L.at||now));
 const thrower=this.entity?this.entity(g.owner):null,old=thrower&&this.deviceForce(thrower).year<DM.cook.before;
 const fz=D.fuzeBelief-(g.team===v.team?0:Ak*DM.cook.seconds*(old?1:.25));
 const B=Math.max(.3,A*(fz-elapsed)+(1-A)*D.untrainedLeft);
 const here=v.posture==='prone'?'prone':v.posture==='crouch'?'crouch':'stand';
 const now0=this.burstExposure(g,spec,v,here,Ac,g.owner);
 /* Every other live grenade he knows of is still there whatever he does with this one, so each choice is priced against
    all of them: a man with two at his feet does not go for one while the other goes beside him. (6.4.1 with Close
    Quarters 2: two FRAGs on the stack; one man chose "back" for one and "down" for the other, both ran a step each, and
    the one he went for burst as it left his hand among his mates lying round him.) */
 const others       =[];
 for(const h of this.grenades||[]){
  if(h===g||!h._land||h.fuseAt==null||h.fuseAt<=now)continue;
  const s2=h._land.aware.get(v.id);if(!s2||s2.at==null)continue;
  const K2=KINDS[h.kind];if(!K2||!K2.lethal)continue;
  others.push({h,spec:burstSpec(this,h.kind,h)});
 }
 const withOthers     =(e     ,pos     ,posture     )=>{let keep=1-e;for(const o of others)if(o.spec)keep*=1-this.burstExposure(o.h,o.spec,pos,posture,Ac,o.h.owner);return 1-keep;};
 /* The fuze as he believes it: not an instant but a window, as wide as the kind's own spread and his doubt about how
    long it was in the air; a man who knows grenades knows that window, an untrained one only that it is "about to go".
    Picking it up or kicking it is priced by the share of that window that ends before he has done it: in his hand, or
    at his feet. (A point belief sent drilled men for grenades that went 0.3 s after they let go.) */
 const F=(KINDS[g.kind]&&KINDS[g.kind].fuse)||[4,5];
 const wHalf=A*((F[1]-F[0])/2+D.flight*.5)+(1-A)*D.untrainedLeft*.5;
 const early=(T     )=>wHalf>1e-6?clamp((T-(B-wHalf))/(2*wHalf),0,1):(T>B?1:0);
 /* His mates as they are (lying, if they have gone down), for what moving it does to them: thrown back it bursts far
    from them, or in his hand above them; left alone it bursts on the floor where it is, the same whatever else he does.
    How much he weighs it is what he knows of what a grenade does to men round it (`device`). */
 const mates       =[];
 for(const w of this.units){if(w===v||!w.alive||w.incapacitated||w.zombie||w.vehicle||w.team!==v.team)continue;if(dist(w,g)>spec.reach)continue;mates.push(w);}
 const atMates     =(c     )=>{let sum=0;for(const w of mates)sum+=this.burstExposure(c,spec,w,w.posture==='prone'?'prone':w.posture==='crouch'?'crouch':'stand',Ac,g.owner);return sum;};
 const matesLeft=mates.length?atMates(g):0;
 const opts       =[];
 /* Each option also costs what it takes him out of (his corner, the stack, the fight): small against a wound, enough
    that a man safe behind a brick wall from our own grenade stays where he is, braced [E]. */
 /* And the rifles: a spot a man he knows of can see into is a spot he will be shot in, grenade or not — running from
    it into a defender's line of fire was what killed men in the study's seed 57 [E: a share of a wound per enemy who
    sees the spot, less for a man lying down]. */
 const foes       =[];
 const addFoe     =(e     )=>{if(e&&e.alive!==false&&!e.dead&&e.team!==v.team&&!e.vehicle&&foes.length<4&&!foes.includes(e)&&dist(e,v)<60)foes.push(e);};
 for(const id of v.seen||[])addFoe(this.entity(id));
 if(v.memory&&v.memory.id!=null&&now-v.memory.time<10)addFoe(this.entity(v.memory.id));
 const fire     =(pos     ,posture     )=>{
  let c=0;
  for(const e of foes){
   const pz=ground(this,pos.x,pos.y)+torso(posture);
   if(!this.ray(eyeOf(this,e),{x:pos.x,y:pos.y,z:pz}))c+=D.fire*(posture==='prone'?.3:posture==='crouch'?.7:1);
  }
  return Math.min(D.fire*2.5,c);
 };
 const price=(how     ,T     ,pos     ,posture     ,extra      )=>{
  const e=withOthers(T<=B?this.burstExposure(extra&&extra.from||g,spec,pos,posture,Ac,g.owner):now0,pos,posture);
  opts.push({how,T,x:pos.x,y:pos.y,pose:posture,risk:e,score:e+(D.cost[how]||0)+(foes.length?fire(pos,posture):0),...extra});
 };
 /* Moving it (back, kick): where it goes if he is in time, where he is if he is not, and his mates either way. */
 const priceMove=(how     ,T     ,pos     ,posture     ,extra     )=>{
  const pE=early(T),gz=ground(this,g.x,g.y);
  const hand={x:g.x,y:g.y,z:gz+(how==='back'?1:.1)},at={x:g.x,y:g.y},pose=how==='back'?'crouch':'stand';
  const e=withOthers((1-pE)*this.burstExposure(extra.from,spec,pos,posture,Ac,g.owner)+pE*this.burstExposure(hand,spec,at,pose,Ac,g.owner),at,pose);
  const team=mates.length?A*((1-pE)*atMates(extra.from)+pE*atMates(hand)-matesLeft):0;
  opts.push({how,T,x:pos.x,y:pos.y,pose:posture,risk:e,early:pE,team,score:e+team+(D.cost[how]||0)+(foes.length?fire(pos,posture):0),...extra});
 };
 price('hold',0,v,here);
 price('drop',D.drop,v,'prone');
 /* Away from it: straight away (anybody), as far as the time he thinks he has allows — timed by the way his feet
    would have to go, not as the crow flies (a room's wall is between him and most of "away"). */
 /* ...away from all of them he knows of, not from this one into the next. */
 {let cx=g.x,cy=g.y;if(others.length){for(const o of others){cx+=o.h.x;cy+=o.h.y;}cx/=others.length+1;cy/=others.length+1;if(Math.hypot(v.x-cx,v.y-cy)<.3){cx=g.x;cy=g.y;}}
  const l=Math.max(.01,Math.hypot(v.x-cx,v.y-cy)),r=clamp((B-D.rise)*speed,1,6);
  let p=null;for(let f=1;f>=.3&&!p;f-=.35){const q={x:v.x+(v.x-cx)/l*r*f,y:v.y+(v.y-cy)/l*r*f};if(!this.blocked(Math.round(q.x),Math.round(q.y),.3))p=q;}
  const way=p?this.routeLength(v,p):null;
  if(way)price('away',D.rise+way.len/speed,p,'crouch',{route:way.path});}
 if(st.repertoire==='trained'){
  /* Round the corner, out of the door, behind what he believes stops fragments; flat there, feet towards it. */
  const reach=clamp((B-D.rise-D.drop)*speed,1.5,4);
  const c=this.cornerFrom?this.cornerFrom(v,g,reach):null;
  const way=c?this.routeLength(v,c):null;
  if(way)price('cover',D.rise+way.len/speed+D.drop,c,'prone',{route:way.path});
  /* Kick it: within a metre of his foot, on the floor, along the floor out the way it came. */
  const d=dist(v,g);
  if(st.how==='see'&&g.rest&&d<=D.kick.reach){
   const from=L.from||{x:v.x,y:v.y},l=Math.max(.01,dist(from,g)),dir={x:(from.x-g.x)/l,y:(from.y-g.y)/l};
   const to={x:g.x+dir.x*D.kick.go,y:g.y+dir.y*D.kick.go};
   priceMove('kick',D.kick.time+Math.max(0,d-.6)/speed,v,'crouch',{from:to,dir});
  }
  /* Throw it back: within reach, knowing grenades (`device`) and what a cooked one does (`cook`) well enough to judge
     the time; to where it came from if a throw gets there, else anywhere a throw does get that is away from his mates. */
  if(st.how==='see'&&d<=D.back.reach&&Ak*A>.05){
   const to=this.backTarget(v,g,L);
   if(to){const T=D.back.pick+D.back.throw+Math.max(0,d-.6)/speed;
    priceMove('back',T+D.drop*.5,v,'crouch',{from:to,target:to,need:T});}
  }
 }
 let best     =opts[0];for(const o of opts)if(o.score<best.score-1e-9)best=o;
 st.act={...best,start:now,doneAt:now+best.T,pathed:false,done:false};
 const S2     ={hold:'stayed',drop:'dropped',cover:'dived',away:'moved',kick:'kicked',back:'thrownBack'};
 DM.stats[S2[best.how]]=(DM.stats[S2[best.how]]||0)+1;
 if(best.how==='hold'){st.act=null;st.held=true;return;}
 v._gr={gid:g.gid,until:now+8};
 emit(this,'device:reaction',v.id,best.how);
};
/* Doing it, step by step, until it goes. */
P.landedAct=function(v     ,g     ,st     ,L     ){
 const a=st.act,now=this.time;
 if(a.how==='drop'){v.path=[];v.posture='prone';v.intent='GRENADE! Down!';return;}
 if(a.how==='away'||a.how==='cover'){
  const there=Math.hypot(v.x-a.x,v.y-a.y)<.6;
  if(!there&&now<a.doneAt+1.5){
   const end=v.path&&v.path.length?v.path[v.path.length-1]:null;
   if(!a.pathed||!end||Math.hypot(end.x-a.x,end.y-a.y)>.9){v.path=!a.pathed&&a.route?a.route.slice():this.pathTo?this.pathTo(v,{x:a.x,y:a.y}):[{x:a.x,y:a.y}];a.pathed=true;}
   v.pace='sprint';v.posture='crouch';v.intent=a.how==='cover'?'GRENADE! Into cover':'GRENADE! Getting away from it';
  }else{v.path=[];if(a.pose==='prone')v.posture='prone';v.intent='GRENADE! Down, waiting for it';}
  return;
 }
 if(a.how==='kick'){
  if(!a.done){
   if(dist(v,g)>.7&&now<a.doneAt){v.path=[{x:g.x,y:g.y}];v.posture='stand';v.intent='GRENADE! Kicking it away';return;}
   if(now>=a.doneAt){
    a.done=true;
    if(dist(v,g)<=DM.landing.kick.reach+.2){
     /* A kick along the floor: about four metres' worth, and whatever it meets on the way it bounces off. */
     const sp=DM.landing.kick.go*1.15;
     if(!g._dudKey)g._dudKey={owner:g.owner,k:Math.floor((g.x||0)*10+(g.y||0)*7)};
     g.rest=false;g.vx=a.dir.x*sp;g.vy=a.dir.y*sp;g.vz=.4;g.bounces=0;g.z=ground(this,g.x,g.y)+.1;
     emit(this,'device:reaction',v.id,'kicked');
    }
   }
   return;
  }
  v.path=[];v.posture='prone';v.intent='GRENADE! Kicked it, down';return;
 }
 if(a.how==='back'){
  if(!a.done){
   if(dist(v,g)>.8&&now<a.doneAt){v.path=[{x:g.x,y:g.y}];v.posture='crouch';v.intent='GRENADE! Going for it';return;}
   v.path=[];v.posture='crouch';v.intent='GRENADE! Throwing it back';
   if(now>=a.doneAt){
    a.done=true;
    if(dist(v,g)<=DM.landing.back.reach+.3)this.throwBack(v,g,a.target);
   }
   return;
  }
  v.path=[];v.posture='prone';v.intent='GRENADE! Threw it back, down';
 }
};
/* The way his feet would go to a spot, and how long it is (null if there is no way there). */
P.routeLength=function(v     ,p     ){
 if(dist(v,p)<.5)return{len:dist(v,p),path:[]};
 const path=this.pathTo?this.pathTo(v,p):[{x:p.x,y:p.y}];
 if(!path||!path.length)return null;
 const end=path[path.length-1];if(Math.hypot(end.x-p.x,end.y-p.y)>1.2)return null;
 let len=0,a=v;for(const q of path){len+=Math.hypot(q.x-a.x,q.y-a.y);a=q;}
 return{len,path};
};
/* Where a grenade in his hand can be thrown to: back where it came from if an arc gets there; else the farthest of eight
   bearings an arc reaches, the one that lands it furthest from his own side. Null: nowhere (a small room, the door
   blocked) — and then throwing it back is not an option he has. */
P.backTarget=function(v     ,g     ,L     ){
 const ok=(p     )=>{p={x:clamp(p.x,2,this.map.w-2),y:clamp(p.y,2,this.map.h-2)};return this.grenadeArc(v,p,g.kind)?p:null;};
 if(L.from&&dist(v,L.from)>4&&dist(v,L.from)<25){const p=ok(L.from);if(p)return p;}
 let best=null,bs=-Infinity;
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4,p={x:v.x+CinderDMath.cos(t)*8,y:v.y+CinderDMath.sin(t)*8};
  let near=Infinity;for(const w of this.units)if(w.alive&&w.team===v.team&&w!==v&&!w.vehicle)near=Math.min(near,dist(w,p));
  if(near<=bs)continue;
  const q=ok(p);if(q){bs=near;best=q;}
 }
 return best;
};
/* The throw back, by grenades.js's own arc, with the grenade's own fuze still running: he does not know how long it
   has, and it may go in his hand or in the air. It is his grenade now, and its landing is a new landing. */
P.throwBack=function(v     ,g     ,to     ){
 let aim={x:clamp(to.x,2,this.map.w-2),y:clamp(to.y,2,this.map.h-2)};
 let arc=this.grenadeArc(v,aim,g.kind);
 if(!arc){const t2=this.backTarget(v,g,g._land||{from:null});if(t2){aim=t2;arc=this.grenadeArc(v,aim,g.kind);}}
 if(!arc)return false;
 if(!g._dudKey)g._dudKey={owner:g.owner,k:Math.floor((g.x||0)*10+(g.y||0)*7)};
 g.x=v.x;g.y=v.y;g.z=arc.z;g.vx=arc.vx;g.vy=arc.vy;g.vz=arc.vz;g.rest=false;g.bounces=0;
 g.owner=v.id;g.team=v.team;g._land=null;g.from={x:v.x,y:v.y};g.at=aim;g.warned=false;
 v.throwUntil=this.time+DM.landing.back.throw;
 if(v.squad&&this.shout&&this.sectionState)this.shout(this.sectionState(v.squad),v,'GRENADE! GOING BACK!','flash');
 emit(this,'device:reaction',v.id,'thrown-back');
 return true;
};
/* What he does while he does it: nothing else. Another file's think would walk him back into it. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const G=u&&u._gr;
 if(G){
  if(DM.on&&this.time<G.until&&u.alive&&!u.incapacitated&&(this.grenades||[]).some((g     )=>g.gid===G.gid))return;
  u._gr=null;
 }
 return baseThink.call(this,u);
};
/* The contract's query: what he is doing about this grenade. */
P.landedReaction=function(u     ,g     ){
 if(!u||!g||!g._land)return null;
 const st=g._land.aware.get(u.id);
 if(!st)return null;
 return{how:st.act?st.act.how:st.frozen?'freeze':null,aware:st.how,at:st.at,decideAt:st.decideAt,risk:st.act?st.act.risk:null};
};
})();
