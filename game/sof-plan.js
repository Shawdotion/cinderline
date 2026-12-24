/* GENERATED from src/sof-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the special operations planner: insertion, route, breach, blocks, exfil and actions on, read from what our
   side believes (S.pristanMissions; sim.sof).

   A raid's plan in Three trades was numbers in a mission's table: the landing here, the hide in this box, the boat at that
   point. Here the plan is read off the ground from what our side believes of the other side's night (the mission's starting
   picture, each thing in it with its age; later what our own men see and hear), never from where anybody really is. Each
   choice goes into the plan as a sentence with its reason, so that the panel, the debrief and a reader of the code can see
   why the raid went in where it did:

     THE EYES       every post we believe in is a man looking out, a craft of theirs at its mooring is its crew, the target's
                    own doors and windows are somebody in the house awake, a billet's doors its orderly, a light we know of
                    lights whoever is in it; and each is read by the men's own rules (perception's arithmetic: the hour's
                    light, how much of a man or a boat shows, the goggles or the thermal sight it is believed to have, the
                    battle's own line, the leaves thinning it), so that what the plan calls unseen is unseen. A believed
                    dog is a nose and a pair of ears: a man upwind of it is smelt at 40-80 m, downwind at 15-25, and his feet
                    are heard at 30-45 (EST, as Life's own dogs). Ground none of them reaches is dead ground. (river-plan.js's
                    tools, generalised: seenBy, airSeen, insideWay; the line is the battle's own.)
     INSERTION      by trade. Rangers and Delta by helicopter: on the ground where a rotor is clear within 50 m of the
                    breach, else the fast rope into the street or the yard by the house; the blocks put down by their own
                    aircraft near their junctions. SEALs by water: the SOC-R to a drop-off upstream, out of earshot of every
                    eye we believe in, then the drift with the current (on the side of the channel the eyes see least of)
                    and the paddles to the landing the fewest of them look onto and no believed dog can hear (craft.js
                    rcLandings); or, for a hull, the swimmers over the side upstream of her river side, for the current to
                    bring them down onto her, and the boats waiting below her.
     THE ROUTE      from where they are put down to the door, through the ground the eyes see least of: a search over a
                    four-metre lattice in which a cell costs what the eyes, the dogs and the sleeping houses beside it cost,
                    set against the shortest way so that the plan can say what the dead ground bought. The men walk it a
                    turning point at a time, each leg by the battle's own routes (Ways, which reads the same believed posts
                    through briefedEnemy).
     THE BREACH     the target's outer door with the least seen place beside it to form up in, the shortest way inside to
                    the rooms we believe he sleeps in, and not the front door if another will do; a believed lock gets the
                    trade's breaching kit (breach.js chooses the blow from the kit the breacher carries).
     SUPPORT        a fire position that sees the breach (ai-company.js sbfPosition), the less seen of the two flanks.
     BLOCKS         the ways help would come by (from the billets, the vehicle park, the battalion's road in), each read by
                    road; the fewest places on them that between them stand across every one (a stretch two ways share is
                    one block), nearest the house with room to fight from, never on top of a believed post.
     EXFIL          the landing zone the fewest eyes look onto, weighed by the walk to it, marked by the controller, the
                    transports holding beyond our own edge until called; or the boats called back to the landing they judge
                    safe; with no aircraft left to lift them, out on foot to our edge. The way out is read again at the
                    time, with where men of theirs have been seen in the last minute counted as eyes.
     THE CCP        dead ground on the way out.
     ONE ACT        for each trade: Delta's reconnaissance pair in first to an observation post sited as NIGHTWATCH sites its
                    hide (mode-trades.js tradesChooseHide); the Rangers' cordon and call-out before a hard knock (the
                    household answers through choose.js); the SEALs' water; the controller's landing zone and his fires;
                    the pararescueman's hoist.
     ACTIONS ON     compromise (in now if the assault is within 150 m of the breach, else back to the landing or the zone; a
                    call-out comes by helicopter and is heard by the town, so for it only fire at the house's cordon counts);
                    contact (by the trade's doctrine, trades.js); a witness (hold him or let him go, as NIGHTWATCH's leader
                    decides over the pump man: let go, he tells; held, he is missed); a casualty (the CCP); the objective
                    empty (search, question the household through the interpreter, a second objective if there is time,
                    else out); identification as a belief built from a photograph by the light there was, papers and
                    answers, so that a team can take the wrong man or doubt the right one; an aircraft down (the nearest
                    element secures it and the CSAR is called); on a swim, compromised short of the swimmers' entry, the
                    boats break off back up the river; news (a post we did not know of, found: into the eyes, and the ways
                    in read again round it; a patrol or their launch moving near: down and still until it has gone by).

   THE RUN (P.sofRun, every half second from the mission's engine system). Each element is given its task over the command
   net as Three trades gives one (tradesOrder), and goes on to the next by what it knows: there, set, heard, answered,
   compromised; never by the truth. What our side hears, sees and says is written in sim.sof.traffic, each line with who said
   it and how old the news is, for the panel.

   Figures are EST unless a source is named. Nothing here draws the battle's dice: a choice that needs chance (a witness's
   answer, a photograph's match) is a hash of the battle's seed and the people in it. Everything is gated on a Pristan battle
   with sim.sof set and S.pristanMissions on; anywhere else the wraps hand straight through. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const RT=S.riverPlanTools;if(!RT)return;
/* The missions' switch (mode-pristan.js adds to it, never replaces it), read at run time so that proof.cjs can turn it off. */
if(!S.pristanMissions)S.pristanMissions={on:true};
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('pristanMissions'))L.push('pristanMissions');}

const SOF=S.sofPlanModel={
 /* The eyes the planners reckon with, and what one counts for: a sentry at a post we believe in, the target's own openings
    (somebody in the house may be awake), a billet's doors (its orderly), a light we know of (whoever stands in it is lit),
    a man our side has seen lately. What each makes out, and how far, is read by `look` below. */
 eye:{post:{w:1},opening:{z:1.6,w:.3},billet:{w:.25},light:{r:25,z:3,w:.5},seen:{w:1,fresh:60}},
 /* An eye read by the men's own rules, so that what the plan calls unseen is unseen (weapons.js perceive for a man,
    craft.js lookAtCraft for a boat). A rifleman makes out a man upright in daylight and clear air at 500 m, times the
    hour's visibility (a clear night .28: 140 m); a low shape in the dark without a night sight shows less again (its
    profile to the power of 2 less the light's rate: a man crouching .8, a rubber boat low on the water .5); the light on
    it multiplies the range (inside a light we know of, EST .7 of daylight's level), goggles in the dark 2.2, a thermal
    imager at the centre of the eye 1.6 (mode-trades.js optics); leaves between thin it, they do not stop it (trees.js
    foliageSee; a boat has no leaves reckoned, as craft.js has none); a man standing in a grove is seen half as far
    (weapons.js groveAt). An eye has what our side believes it has: a post's goggles and thermal sight as the picture says
    (each a chance), else what we believe of their issue, three in ten (factions.js nvg); the planner reckons with a
    thing whose chance is a quarter or more (EST: a man who stakes his men on a post's lacking goggles it is as likely as
    that to have is wrong one night in four); a householder at a window or a billet's orderly at his desk has none. A
    post's eye stands where a man standing at it has his (1.65 m), and he looks out of his post's own works (its sandbags,
    its roof: whatever stands within 4.5 m of its point that is not a building or a tree, and whatever he stands inside),
    and a post is a few metres of ground, not a point: its men stand where they can, shift, step out to look (EST 2.5 m
    either way: what one place of it sees is what the post sees). A craft of theirs we know of is a post on the water at
    its mooring, its crew's eye at its own height and its sight a crew's (craft.js crewLook: 600 m in daylight; any man of
    the crew with goggles is the crew's goggles). The line itself is the battle's (the ground and everything standing, a tree's trunk among them), with every door open
    (which leaves are shut the raid cannot know) and no boat, aircraft or dog in the way (the sight workers know none). */
 look:{rifle:500,crew:600,goggles:2.2,thermal:1.6,down:.45,grove:.5,lit:.7,reckon:.25,issue:.3,eye:1.65,works:4.5,beat:2.5,
  man:{profile:1,z:1.4,leaf:true,grove:true,key:'man'},prone:{profile:.55,z:.4,leaf:true,grove:true,key:'prone'}},
 dog:{down:70,up:22,ears:40,w:4},       // m a believed dog smells a man upwind of it, downwind of it, hears his feet; its cost
 house:{near:9,w:.12},                  // a sleeping house this near the way: a witness waiting to happen
 grid:{cell:4,pad:90,cap:40000,k:8,cellMax:8,step:48,bend:.5},  // the route's lattice, the margin round it, its most
                                        // cells, what a watcher costs against a metre walked; a turning point every so many
                                        // metres on a straight, and where the way bends by more than this (radians): each is
                                        // a new order, and a section halts to read the ground on each
 line:10,                               // m between the stations a way is read at
 inside:[7,1.5],craft:.75,              // m inside an opening its watcher is reckoned to stand (river-plan.js); the planners
                                        // read as old hands
 stage:{out:3,along:[4,6,9,12]},        // a forming-up place: out from the wall, along it from its door
 rope:{rings:[10,70,6],gap:8,height:15,wire:3.5},
 land:{near:50},                        // m: a rotor clear this near the breach lands; further out, the ropes
 air:{approach:[420,180],step:40,h:22,perMetre:.05,holdOut:700,post:420},  // the last stretch in; m beyond our edge the
                                        // transports hold; m a post's guns reach an aircraft (river-plan.js)
 lz:{perMetre:.3,seen:1000,way:20,walkMax:900,cabin:3},
 landing:{walkMax:1500,dog:80,seen:1000,way:20,perMetre:.25,walks:6},
 dropoff:{min:450,max:1100,quiet:400,step:30},
 block:{near:[70,420],merge:60,detour:1.35,post:60},  // m by road from the house; one block for two this near; m
                                        // a believed post this near makes a block a fight with the post
 ccp:{rings:[20,80,10],gap:10},
 op:{reach:[120,420],ring:30,gap:14,eye:1.1},
 callout:{L1:112,wait:[100,150],again:40,out:9},  // a loudspeaker at a metre (EST 110-120 dB); how long the household is
                                        // given (EST: "time to understand and comply", r9 §4.2); a call again; m outside the
                                        // door they are called to
 compromise:{assault:150,heard:70,shot:10,house:100,swim:150},  // m of the breach the assault goes in from; ... ; m of the
                                        // swimmers' entry a swim goes on from (else the boats break off)
 witness:{near:40,look:.85,men:4,caution:.7,missed:{resident:900,docker:300,default:600}},
 search:[150,300],                      // s to search a house for him, his papers and his book (EST)
 clearing:{held:60,most:300},          // s held up in the house before the leader calls it; the most a small house takes (EST)
 /* The swimmers' way to a hull (EST, A5's two 4 kg charges): where they are looked for to go in (m above her middle: from,
    to, step) and the boats to wait (below it), and how far out from her side (m); a charge's kg; how deep it goes on her
    side: on the flat above the turn of her bilge (this much above her keel), never shallower than this, nor deeper than a
    swimmer works (m); s on the fuse, to be clear of her; the water a boat lies in (m deep, and this clear of any deck's
    edge); the boats go past her this far off her side, at stations this far apart; a swimmer at his point when he is this
    near it (m: an arm and a charge's length). The way out across the far bank, when the boats cannot wait below her unseen:
    a swimmer's pace with fins and no charge, cold and tired (m/s, EST: cold.js's fins at a cold man's fitness); the water
    he stands up in (m); what the boats lying in sight below her for the minutes the swimmers take counts for, against the
    stations of a walk (EST); a man this near the map's edge beyond the bank is out (m: our own craft wait in the main
    channel off it) */
 swim:{up:[90,240,30],down:[120,300,30],off:[8,15,25,40,60],kg:4,turn:.4,shallow:.3,depth:1.5,delay:900,deep:1.5,clear:8,stand:30,step:30,reach:2.5,
  back:.7,wade:1.1,wait:10,edge:6},
 ident:{photo:{dark:.45,lit:.8,day:.85,false:.1},papers:{hit:.8,false:.02},answers:{hit:.55,false:.08},prior:.3,sure:.8,likely:.5,searchAt:30,house:{hit:.6,false:.08}},
                                        // a photograph's match by the light (EST), his papers (an officer carries his
                                        // identity card: EST), his answers; the belief before any; him; likely him; s to search him
 question:{tell:[.3,.7],lie:.15,gesture:.15},
 run:{formed:{near:10,wait:50,far:40},leg:15,board:{reach:5.5,wait:90,far:420,most:600,edge:30,fire:45,returns:12},report:[4,9]},
                                        // board: s it stays under fire before it lifts; times the aircraft come back for men
                                        // left (EST: as often as the men need, an H-60's fuel is hours; twice left men behind)
 traffic:{max:400},
 /* What our men find on the night (news): a man of theirs at one place this long (s) and this still (m) is a post, unless one
    we know of stands this near (m); men of theirs or their launch moving within this of an element on its way in (m) put it
    down and still, until they have not been seen for this long (s) or are this far off (m), or this long has gone (s) */
 news:{still:60,move:12,known:30,near:200,gone:45,clear:250,most:480},
 stats:{plans:0,cells:0,lines:0,runs:0,witnesses:0,held:0,released:0,compromises:0,captives:0,calls:0}
};
const on=(sim     )=>{const M=S.pristanMissions;return!!M&&M.on!==false&&!!sim&&sim.scenario==='pristan';};
const live=(sim     )=>on(sim)&&!!sim.sof;
S.sofOn=live;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const ground=(sim     ,p     )=>sim.heightAt?sim.heightAt(clamp(p.x,0,sim.map.w),clamp(p.y,0,sim.map.h)):0;
const lerp=(a     ,b     ,t     )=>a+(b-a)*t;
const inB=(B     ,p     ,m     )=>Math.abs(p.x-B.x)<B.w/2+m&&Math.abs(p.y-B.y)<B.d/2+m;
const inBuilding=(sim     ,p     ,m     )=>sim.buildings.some((B     )=>inB(B,p,m));
const outer=(B     ,o     )=>Math.abs(Math.abs(o.x-B.x)-B.w/2)<.6||Math.abs(Math.abs(o.y-B.y)-B.d/2)<.6;
const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});
const r1=(x     )=>Math.round(x*10)/10;
const pt=(p     )=>p?{x:Math.round(p.x),y:Math.round(p.y)}:null;
function segDist(x     ,y     ,w     ){const dx=w.x1-w.x0,dy=w.y1-w.y0,l2=dx*dx+dy*dy||1,t=clamp(((x-w.x0)*dx+(y-w.y0)*dy)/l2,0,1);return Math.hypot(w.x0+dx*t-x,w.y0+dy*t-y);}
const WORDS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const compass=(a     ,b     )=>{let d=DM.atan2(b.x-a.x,-(b.y-a.y))*180/Math.PI;if(d<0)d+=360;return WORDS[Math.round(d/45)%8];};
/* The hour of the night (seconds after midnight): Life's clock, else the plan's own hour. */
function tod(sim     ,plan     ){
 const c=sim.life&&sim.life.clock;
 if(c&&typeof c.start==='number')return(c.start+sim.time)%86400;
 const h=plan&&plan.hour!=null?plan.hour*3600:3*3600;
 return((h+sim.time-(plan?plan.made:0))%86400+86400)%86400;
}
function stamp(sim     ,plan     ){const s=Math.floor(tod(sim,plan));return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0');}
const isDark=(sim     )=>sim.isDark?!!sim.isDark():sim.timeOfDay!=='day';
const twilight=()=>(S.lifeModel&&S.lifeModel.twilight&&S.lifeModel.twilight.nautical)||4*3600+25*60;

/* ---- the eyes -------------------------------------------------------------------------------------------------------- */

/* The hour's light as the plan reads it: the battle's own ambient light and visibility (night, dusk or day: flares.js,
   environment.js), whether goggles are down in it (flares.js gogglesOn), how fast a shape is made out in it (flares.js
   darkRate: its level over 0.9 to the power 1.6, never under an eighth), and inside a light we know of, that light. */
function lightsOf(sim     ,B     ){
 const K=SOF.look,amb=sim.ambientLight?sim.ambientLight():isDark(sim)?.28:1,dark=amb<.9;
 const rate=(lv     )=>clamp(Math.pow(lv/.9,1.6),.12,1),lit=Math.max(amb,K.lit),GD=S.gogglesDuskModel;
 /* (As dark as it is 7.421) by the one law of sight (eyesight.ts), as the battle's eyes are: the shares the light leaves a bare
    eye and a tube, under the sky and inside a light we know of */
 const EY=(globalThis       ).CinderEyesight;
 if(dark&&EY&&S.nightLit&&S.nightLit()&&sim.skyShare){
  const E=sim.openLux(),El=S.luxOfLevel(lit),s=Math.max(1e-4,sim.skyShare()),sl=EY.share(El);
  return{amb,dark,vis:sim.visibility||1,nv:!GD||GD.on!==true||amb<(GD.down??K.down),
   plain:{lf:1,dr:EY.quick(s),tf:EY.tubeShare(E)/s},litAt:{lf:sl/s,dr:EY.quick(sl),tf:EY.tubeShare(El)/s},
   lights:(B&&B.lights||[]).map((l     )=>({x:l.x,y:l.y,r:l.r||SOF.eye.light.r}))};
 }
 return{amb,dark,vis:sim.visibility||1,nv:dark&&(!GD||GD.on!==true||amb<(GD.down??K.down)),
  plain:{lf:1,dr:dark?rate(amb):1},litAt:{lf:dark?lit/amb:1,dr:dark?rate(lit):1},
  lights:dark?(B&&B.lights||[]).map((l     )=>({x:l.x,y:l.y,r:l.r||SOF.eye.light.r})):[]};
}
/* the range goggles give by a light, against the bare eye under the sky */
const tubeOf=(G     )=>G.tf!=null?G.tf:G.lf*SOF.look.goggles;
const lightAt=(L     ,p     )=>{if(L.dark)for(const l of L.lights)if(Math.hypot(p.x-l.x,p.y-l.y)<l.r)return L.litAt;return L.plain;};
/* What a believed eye is reckoned to have: a thing whose believed chance is a quarter or more (SOF.look.reckon). */
const kitOf=(p     ,k     ,dflt     )=>((p&&p.kit&&p.kit[k]!=null?p.kit[k]:dflt)>=SOF.look.reckon);
/* A man as an eye: a rifleman's sight in the hour's visibility, his goggles and his thermal sight as believed; his reach the
   furthest he makes out anything (a man upright in a lit patch). */
function manEye(L     ,e     ,goggles     ,thermal     ,sight      ){
 e.sr=(sight||SOF.look.rifle)*L.vis;e.nv=!!goggles;e.th=thermal?SOF.look.thermal:1;
 e.reach=e.sr*(L.nv&&e.nv?tubeOf(L.litAt):L.litAt.lf)*e.th;
 return e;
}
/* What a man at a post looks out of: whatever stands within reach of its point that is not a building's wall or a tree
   (his sandbags, his dugout's roof, a sentry box, the stack he leans on), and whatever his eye is inside. The planner's
   eye for the island's post stood inside its dugout's roof, and every line from it was blocked where it began: the plan
   read "0 of 14 stations seen" while the post's own men saw the boats at 120-150 m. */
function worksOf(sim     ,eye     ){
 const r=SOF.look.works,out=new Set();
 for(const o of sim.objects){
  if(!o)continue;
  const w=sim.worldBox?sim.worldBox(o):o;
  const ex=Math.max(0,Math.abs(eye.x-w.x)-w.w/2),ey=Math.max(0,Math.abs(eye.y-w.y)-w.d/2);
  if(ex>r||ey>r)continue;
  const inside=ex===0&&ey===0&&eye.z>=(w.z||0)&&eye.z<=(w.z||0)+w.h;
  if(inside||ex*ex+ey*ey<r*r&&o.building==null&&o.treeId==null)out.add(o);
 }
 return out.size?out:null;
}
/* An opening as an eye: its watcher `depth` inside it in the room it opens into, with the opening in sight (lift-plan.js
   opening, river-plan.js eyesOf). */
function opening(sim     ,b     ,d     ,kind     ,depth     ,F     ,label     ){
 const n=d.axis==='h'?{x:0,y:Math.sign(b.y-d.y)||1}:{x:Math.sign(b.x-d.x)||1,y:0};
 const rid=kind==='door'?RT.innerRoom(d):d.room;
 const q=(b.rooms||[]).find((r     )=>r.id===rid),z=ground(sim,d)+F.z;
 const room=q?(d.axis==='h'?q.y1-q.y0:q.x1-q.x0):depth+.5;
 let k=Math.min(depth,room-.5);
 while(k>.6&&!RT.clear(sim,{x:d.x+n.x*k,y:d.y+n.y*k,z},{x:d.x-n.x*.3,y:d.y-n.y*.3,z}))k-=.5;
 return{kind,d,n,x:d.x+n.x*k,y:d.y+n.y*k,z,reach:0,weight:F.w,depth:k,mouth:{x:d.x-n.x*2,y:d.y-n.y*2},label,b:b.id};
}
/* A post as an eye: a man standing at its point, on its beat, looking out of its works, with the kit we believe it has. */
function postEye(sim     ,L     ,p     ){
 const K=SOF.look,eye={x:p.x,y:p.y,z:ground(sim,p)+K.eye};
 const beat=[[1,0],[0,1],[-1,0],[0,-1]].map(([i,j])=>{const q={x:p.x+i*K.beat,y:p.y+j*K.beat};return{...q,z:ground(sim,q)+K.eye};})
  .filter(q=>!(sim.waterDepth&&sim.waterDepth(q.x,q.y)>.45));
 return manEye(L,{kind:'post',...eye,weight:SOF.eye.post.w,label:p.name||('the post at '+(p.key||Math.round(p.x)+', '+Math.round(p.y))),
  age:p.age||0,post:p,works:worksOf(sim,eye),beat},kitOf(p,'goggles',K.issue),kitOf(p,'thermal',0));
}
/* What our side believes looks onto the ground: the posts, the house's own openings, the billets' doors, the lights we know
   of, and men seen there lately (each with the age of what we know of it), in the light L. */
function eyesOf(sim     ,B     ,objB     ,L     ,seen     ){
 const out=[],E=SOF.eye,K=SOF.look,depth=lerp(SOF.inside[0],SOF.inside[1],SOF.craft);
 for(const p of B.posts||[])out.push(postEye(sim,L,p));
 if(objB){
  const F={z:E.opening.z,w:E.opening.w};
  for(const d of objB.doors||[])if(d.exterior)out.push(manEye(L,opening(sim,objB,d,'door',depth,F,(d.label&&d.label!=='a door'?d.label:'a door')+' of the house'),false,false));
  for(const w of objB.windows||[])if(outer(objB,w))out.push(manEye(L,opening(sim,objB,w,'window',depth,F,'a window of the house'),false,false));
 }
 for(const bl of B.billets||[]){
  const b=bl.b!=null?sim.buildings[bl.b]:null;if(!b)continue;
  const F={z:E.opening.z,w:E.billet.w};
  for(const d of b.doors||[])if(d.exterior)out.push(manEye(L,opening(sim,b,d,'door',depth,F,'a door of '+(bl.label||b.label||'the billet')),false,false));
 }
 /* a craft of theirs we know of, at its mooring: its crew watching from its own height (its type's eye: craft.js) */
 for(const c of B.craft||[]){
  if(c.x==null)continue;const Ty=S.riverCraftModel&&S.riverCraftModel.types&&S.riverCraftModel.types[c.kind];
  const z=ground(sim,c)+(sim.waterDepth?sim.waterDepth(c.x,c.y):0)+(Ty?Ty.eye:2);
  out.push(manEye(L,{kind:'craft',x:c.x,y:c.y,z,weight:E.post.w,label:c.name||'their '+(Ty?Ty.label:'craft')+' at its mooring',age:c.age||0,craft:c},
   kitOf(c,'goggles',1-Math.pow(1-K.issue,c.crew||4)),kitOf(c,'thermal',0),K.crew));
 }
 if(L.dark)for(const l of B.lights||[])out.push({kind:'light',x:l.x,y:l.y,z:ground(sim,l)+E.light.z,reach:l.r||E.light.r,weight:E.light.w,label:l.label||'a light'});
 for(const r of seen||[])out.push(manEye(L,{kind:'seen',x:r.x,y:r.y,z:ground(sim,r)+K.eye,weight:E.seen.w,label:r.label||'a man seen there',age:r.age||0},K.issue>=K.reckon,false));
 return out;
}
/* The plan's eyes as they stand: what was believed at the start, about the objective it has now, with the posts found
   since (R.found), in the light of now. */
function eyesFor(sim     ,R     ,seen     ){return eyesOf(sim,R.B,R.objB,R.L,seen).concat((R.found||[]).map((f     )=>f.eye));}
/* A line as the men's own sight draws it (operations.js sight; sim-fastpath.js losBlocked): the ground and everything that
   stands on it, a tree's trunk among them; but every door open (which leaves are shut the raid cannot know), no boat,
   aircraft or dog in the way (the sight workers know none, so the battle's own lines do not: craft.js), and not the works
   the eye's own man looks out of. */
function lineClear(sim     ,a     ,b     ,skip     ){
 SOF.stats.lines++;
 const was=sim._rcLook;sim._rcLook=true;
 let cands;try{cands=sim.collisionCandidates?sim.collisionCandidates(a,b):sim.solids();}finally{sim._rcLook=was;}
 for(const o of cands){
  if(o.rotorMark||o.leaf||o.lifeDog)continue;
  if(skip&&skip.has(o))continue;
  if(CinderSim.segmentBox(a,b,sim.worldBox?sim.worldBox(o):o))return false;
 }
 if(sim.groundHit){const g=sim.groundHit(a,b);if(g&&g.t<1-1e-6)return false;}
 return true;
}
/* Whether a man stands in a grove at p (weapons.js groveAt), from the groves sorted once into 32 m squares. */
function groveAt(sim     ,R     ,p     ){
 let G=R.groves;
 if(!G){G=R.groves=new Map();
  for(const z of sim.zones||[]){if(z.type!=='grove')continue;
   for(let i=Math.floor((z.x-z.r)/32);i<=Math.floor((z.x+z.r)/32);i++)for(let j=Math.floor((z.y-z.r)/32);j<=Math.floor((z.y+z.r)/32);j++){const k=i*4096+j;(G.get(k)||G.set(k,[]).get(k)).push(z);}}}
 const l=G.get(Math.floor(p.x/32)*4096+Math.floor(p.y/32));if(!l)return false;
 for(const z of l)if(Math.hypot(p.x-z.x,p.y-z.y)<z.r)return true;
 return false;
}
const HIDE=()=>(S.treeModel&&S.treeModel.hide)||1.15;
/* Whether eye e makes out a thing of kind K at p (its point `at`), as the men's own perception would: within the reach the
   light there and his kit give him on a thing that shows that much, a doorway only out beyond its own wall, the line clear,
   and enough of it left through the leaves between. A light we know of lights whoever is in it, to its own radius. */
const d2Of=(q     ,p     )=>(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y);
function eyeSees(sim     ,R     ,e     ,p     ,K     ,at     ){
 /* a post's nearest place to it first (its beat) */
 let d2=d2Of(e,p);
 if(e.beat)for(const q of e.beat){const d=d2Of(q,p);if(d<d2)d2=d;}
 if(d2>e.reach*e.reach)return false;
 if(e.n&&(p.x-e.d.x)*e.n.x+(p.y-e.d.y)*e.n.y>-.3)return false;
 let r=e.reach;
 if(e.kind!=='light'){
  const L=R.L,G=lightAt(L,p),nv=L.nv&&e.nv,low=L.dark&&!nv&&K.profile<1?Math.pow(K.profile,2-G.dr):K.profile;
  r=e.sr*low*(nv?tubeOf(G):G.lf)*e.th;
  if(K.grove&&groveAt(sim,R,p))r*=SOF.look.grove;
  if(d2>=r*r)return false;
 }
 /* from any place of it in reach with a clear line, and enough of the thing left through the leaves on that line */
 const leafy=K.leaf&&e.kind!=='light'&&sim.foliageAlong&&sim.foliage&&sim.foliage.length;
 for(const q of e.beat?[e].concat(e.beat):[e]){
  const dq=q===e?d2Of(e,p):d2Of(q,p);if(dq>=r*r)continue;
  if(!lineClear(sim,q,at,e.works))continue;
  if(leafy){const leaf=DM.exp(-HIDE()*sim.foliageAlong(q,at,.8));if(dq>=r*r*leaf*leaf)continue;}
  return true;
 }
 return false;
}
/* The eyes that make out a thing of kind K at p (by default a man on his feet), kept by the 2 m square and the kind. */
function seenBy(sim     ,R     ,p     ,K      ){
 K=K||SOF.look.man;
 const C=R.cache||(R.cache=new Map());let c=C.get(K.key);if(!c){c=new Map();C.set(K.key,c);}
 const k=(p.x>>1)*2048+(p.y>>1);
 let v=c.get(k);if(v)return v;
 const base=ground(sim,p)+(K.water&&sim.waterDepth?sim.waterDepth(p.x,p.y):0),at={x:p.x,y:p.y,z:base+K.z};
 v=[];for(const e of R.E)if(eyeSees(sim,R,e,p,K,at))v.push(e);
 c.set(k,v);
 return v;
}
const weightOf=(v     )=>{let w=0;for(const e of v)w+=e.weight;return w;};
/* The eyes on an aircraft low over p, h metres up (river-plan.js airSeen, drawn by the lines above): a post out to its guns'
   reach on an aircraft, any other eye out to its own, a doorway out beyond its own wall. Kept by the square and the height. */
function airSeen(sim     ,R     ,p     ,h     ){
 const C=R.air||(R.air=new Map()),k=((p.x>>1)*2048+(p.y>>1))*64+Math.round(h);
 let v=C.get(k);if(v)return v;
 v=[];const at={x:p.x,y:p.y,z:ground(sim,p)+h};
 for(const e of R.E){
  const reach=e.kind==='post'?SOF.air.post:e.reach,dx=p.x-e.x,dy=p.y-e.y;
  if(dx*dx+dy*dy>reach*reach)continue;
  if(e.n&&(p.x-e.d.x)*e.n.x+(p.y-e.d.y)*e.n.y>-.3)continue;
  if(lineClear(sim,e,at,e.works))v.push(e);
 }
 C.set(k,v);
 return v;
}
/* How many believed dogs would have a man at p: upwind of a dog he is smelt far, downwind near; his feet are heard either
   way (the wind as Life's dogs read it: sim.wind points where it blows). */
function nose(sim     ,D     ,p     ){
 if(!D.length)return 0;
 const W=sim.wind||{x:0,y:0},ws=Math.hypot(W.x||0,W.y||0);
 let n=0;
 for(const d of D){
  const dx=d.x-p.x,dy=d.y-p.y,r=Math.hypot(dx,dy);if(r>SOF.dog.down)continue;
  const down=ws>.4?(dx*W.x+dy*W.y)/(Math.max(.01,r)*ws):0;
  const reach=Math.max(SOF.dog.ears,down>.3?SOF.dog.down:down<-.3?SOF.dog.up:(SOF.dog.down+SOF.dog.up)/2);
  if(r<reach)n++;
 }
 return n;
}
/* Houses asleep beside a point (not the target's, not a billet's: those are eyes). */
function housesNear(sim     ,R     ,p     ){
 /* the buildings sorted once into 32 m squares (a route's search asks this of a hundred thousand cells) */
 let G=R.houses;
 if(!G){G=R.houses=new Map();const m=SOF.house.near;
  for(const B of sim.buildings){if(!B)continue;
   for(let i=Math.floor((B.x-B.w/2-m)/32);i<=Math.floor((B.x+B.w/2+m)/32);i++)for(let j=Math.floor((B.y-B.d/2-m)/32);j<=Math.floor((B.y+B.d/2+m)/32);j++){const k=i*4096+j;(G.get(k)||G.set(k,[]).get(k)).push(B);}}}
 const l=G.get(Math.floor(p.x/32)*4096+Math.floor(p.y/32));if(!l)return 0;
 let n=0;for(const B of l){if(R.skipB.has(B.id))continue;if(inB(B,p,SOF.house.near))n++;}return n;
}
const seenW=(sim     ,R     ,p     ,K      )=>weightOf(seenBy(sim,R,p,K));
/* A boat as the eyes on the bank see it (craft.js lookAtCraft): low on the water, its profile its type's, the line drawn to
   four-fifths of its men's eye height over the water, and no leaves reckoned. */
const boatKind=(T     )=>({profile:T?T.profile:.5,z:(T?T.eye:1.15)*.8,water:true,leaf:false,grove:false,key:'boat:'+(T&&T.label||'CRRC')});
const crrcType=()=>{const T=S.riverCraftModel&&S.riverCraftModel.types;return T&&T.crrc||null;};
const boatSeen=(sim     ,R     ,p     )=>weightOf(seenBy(sim,R,p,R.boat||(R.boat=boatKind(crrcType()))));
/* Who goes in which boat: an element already in a boat (a raid that drives its own boats sits in them from the start) is in
   that boat; the rest each to the boat with the most room left, counting every seat a raider can take. Loaded by passenger
   seats alone, the first boat of THE BARGE (eight of them) took both fours and the second went empty. */
function loadBoats(sim     ,plan     ,list     ){
 const room=(B     )=>{const c=sim.rcById(B.craft);return(c?c.seats.length:0)-B.load;};
 for(const e of list){
  const n=new Map();for(const id of e.men){const u=sim.unitById(id);if(u&&u.rcCraft!=null&&u.aboardHost)n.set(u.rcCraft,(n.get(u.rcCraft)||0)+1);}
  let B=null;
  if(n.size){const id=[...n.entries()].sort((a,b)=>b[1]-a[1])[0][0];B=plan.boats.find((x     )=>x.craft===id)||null;}
  if(!B)B=plan.boats.filter((x     )=>room(x)>=e.men.length).sort((a     ,b     )=>room(b)-room(a))[0]||plan.boats.slice().sort((a     ,b     )=>room(b)-room(a))[0]||null;
  if(B){B.elements.push(e.key);B.load+=e.men.length;e.carrier={kind:'water',id:B.craft};}
 }
}

/* ---- the route: dead ground on a lattice ----------------------------------------------------------------------------- */

const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];
/* The way from `from` to `to` over a lattice of cells, each costing 1 + k x the eyes on it + the dogs + the sleeping houses;
   k 0 is the shortest way. A cell is open where a man can stand (the metre grid) and the water is no deeper than his knees,
   and a move between two cells where every metre of it is. Returns turning points every so many metres (the men walk each
   leg by the battle's own routes), the cost and the length. */
function search(sim     ,R     ,from     ,to     ,k     ,opt      ){
 opt=opt||{};
 let C=SOF.grid.cell;
 const pad=opt.pad!=null?opt.pad:SOF.grid.pad;
 /* the lattice on the map's own squares of the cell's size: every search of a plan prices the same points, so what the eyes
    make of each is read once (seenBy keeps it), whichever search asks first */
 const x0=Math.max(C,Math.floor((Math.min(from.x,to.x)-pad)/C)*C),x1=Math.min(sim.map.w-1,Math.max(from.x,to.x)+pad);
 const y0=Math.max(C,Math.floor((Math.min(from.y,to.y)-pad)/C)*C),y1=Math.min(sim.map.h-1,Math.max(from.y,to.y)+pad);
 while(((x1-x0)/C+1)*((y1-y0)/C+1)>SOF.grid.cap&&C<SOF.grid.cellMax)C*=2;
 const nx=Math.floor((x1-x0)/C)+1,ny=Math.floor((y1-y0)/C)+1,N=nx*ny;
 const px=(c     )=>x0+(c%nx)*C,py=(c     )=>y0+Math.floor(c/nx)*C;
 const shut=new Uint8Array(N);   // 0 not asked, 1 open, 2 shut
 const wet=(x     ,y     )=>!!(sim.waterDepth&&sim.waterDepth(x,y)>.45);
 const pass=(c     )=>{let v=shut[c];if(!v){const x=px(c),y=py(c);v=sim.blocked(x,y,.4)||wet(x,y)?2:1;shut[c]=v;}return v===1;};
 const move=(a     ,b     )=>{const ax=px(a),ay=py(a),bx=px(b),by=py(b),n=Math.ceil(Math.hypot(bx-ax,by-ay));
  for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(sim.blocked(x,y,.3)||wet(x,y))return false;}return true;};
 const price=new Float32Array(N).fill(-1);
 const priceOf=(c     )=>{let v=price[c];if(v<0){const p={x:px(c),y:py(c)};
  v=1+(k>0?k*seenW(sim,R,p)+SOF.dog.w*nose(sim,R.D,p)+SOF.house.w*housesNear(sim,R,p):0);price[c]=v;SOF.stats.cells++;}return v;};
 const cellOf=(p     )=>clamp(Math.round((p.y-y0)/C),0,ny-1)*nx+clamp(Math.round((p.x-x0)/C),0,nx-1);
 const snap=(p     )=>{const c=cellOf(p);if(pass(c))return c;const ci=c%nx,cj=(c-ci)/nx;let best=-1,bd=1e9;
  for(let r=1;r<=3;r++){for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=nx||j>=ny)continue;const q=j*nx+i;if(!pass(q))continue;
   const d=Math.hypot(px(q)-p.x,py(q)-p.y);if(d<bd){bd=d;best=q;}}if(best>=0)break;}return best;};
 const s=snap(from),g=snap(to);if(s<0||g<0)return null;
 const G=new Float64Array(N).fill(Infinity),par=new Int32Array(N).fill(-1),done=new Uint8Array(N);
 const gi=g%nx,gj=(g-gi)/nx,h=(c     )=>{const i=c%nx,j=(c-i)/nx;return Math.hypot(i-gi,j-gj)*C;};
 let hk=new Int32Array(1024),hf=new Float64Array(1024),hn=0;
 const push=(c     ,f     )=>{if(hn>=hk.length){const a=new Int32Array(hk.length*2),b=new Float64Array(hk.length*2);a.set(hk);b.set(hf);hk=a;hf=b;}
  let i=hn++;while(i){const q=(i-1)>>1;if(hf[q]<=f)break;hk[i]=hk[q];hf[i]=hf[q];i=q;}hk[i]=c;hf[i]=f;};
 const pop=()=>{const c=hk[0];hn--;if(hn){const lc=hk[hn],lf=hf[hn];let i=0;while(i*2+1<hn){let j=i*2+1;if(j+1<hn&&hf[j+1]<hf[j])j++;if(hf[j]>=lf)break;hk[i]=hk[j];hf[i]=hf[j];i=j;}hk[i]=lc;hf[i]=lf;}return c;};
 G[s]=0;push(s,h(s));
 let found=s===g,pops=0;
 while(hn&&!found&&pops<N*2){
  const c=pop();if(done[c])continue;done[c]=1;pops++;
  if(c===g){found=true;break;}
  const i=c%nx,j=(c-i)/nx,pc=priceOf(c);
  for(const [di,dj,len] of DIRS){
   const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=ny)continue;
   const q=b*nx+a;if(done[q]||!pass(q))continue;
   if(di&&dj&&(!pass(j*nx+a)||!pass(b*nx+i)))continue;
   if(!move(c,q))continue;
   const cost=G[c]+C*len*(pc+priceOf(q))/2;
   if(cost<G[q]){G[q]=cost;par[q]=c;push(q,cost+h(q));}
  }
 }
 if(!found)return null;
 const cells       =[];for(let c=g,n=0;c>=0&&n<=N;c=par[c],n++){cells.push(c);if(c===s)break;}
 cells.reverse();
 /* turning points: where the way bends (its heading over the last few cells against the next few), and every so many metres
    along a straight; the men's own routes walk each leg round what is in the way */
 const points=[];let acc=0,last=s;
 const head     =(i     ,j     )=>DM.atan2(py(cells[j])-py(cells[i]),px(cells[j])-px(cells[i]));
 for(let n=1;n<cells.length-1;n++){
  acc+=Math.hypot(px(cells[n])-px(cells[n-1]),py(cells[n])-py(cells[n-1]));
  const i0=Math.max(0,n-3),i1=Math.min(cells.length-1,n+3);
  let turn=Math.abs(head(i0,n)-head(n,i1));if(turn>Math.PI)turn=2*Math.PI-turn;
  if(acc>=SOF.grid.step||turn>SOF.grid.bend&&acc>=C*3){points.push({x:px(cells[n]),y:py(cells[n])});acc=0;last=cells[n];}
 }
 points.push({x:to.x,y:to.y});
 let len=0,a=from;for(const p of points){len+=dist(a,p);a=p;}
 return{points,len:Math.round(len),cost:Math.round(G[g]),cell:C,cells:cells.length};
}
/* A way read every SOF.line metres: how many stations an eye looks onto, how many a dog would have, its length, and the
   eye that looks onto most of it. */
function wayCount(sim     ,R     ,from     ,points     ){
 let n=0,seen=0,dog=0,len=0,a=from,carry=0;const by=new Map();
 for(const b of points){
  const l=Math.hypot(b.x-a.x,b.y-a.y);
  for(let s=SOF.line-carry;s<l;s+=SOF.line){
   const t=s/l,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};n++;
   const v=seenBy(sim,R,p);
   if(v.length){seen++;for(const e of v)by.set(e,(by.get(e)||0)+1);}
   if(nose(sim,R.D,p))dog++;
  }
  carry=(carry+l)%SOF.line;len+=l;a=b;
 }
 const worst=[...by.entries()].sort((x,y)=>y[1]-x[1])[0];
 return{n,seen,dog,len:Math.round(len),worst:worst?worst[0].label:null};
}
/* The reading of a way, with what the dead ground bought against the shortest. */
function wayRead(sim     ,R     ,from     ,to     ){
 const w=search(sim,R,from,to,SOF.grid.k),s     =search(sim,R,from,to,0);
 if(!w)return null;
 const c=wayCount(sim,R,from,w.points),cs=s?wayCount(sim,R,from,s.points):null;
 return{from:pt(from),to:pt(to),points:w.points.map(pt),len:c.len,n:c.n,seen:c.seen,dog:c.dog,worst:c.worst,
  short:cs?{len:cs.len,n:cs.n,seen:cs.seen,dog:cs.dog,worst:cs.worst,points:s.points.map(pt)}:null};
}

/* ---- the breach ------------------------------------------------------------------------------------------------------- */

/* Places to form up beside a door: against the wall, along it from the door either side (river-plan.js stagesBy), each
   with the eyes and the dogs on it. */
function stagesBy(sim     ,R     ,b     ,e     ){
 const along=e.d.axis==='h'?{x:1,y:0}:{x:0,y:1},out=[];
 for(const a of SOF.stage.along)for(const s of [1,-1]){
  const p={x:e.d.x-e.n.x*SOF.stage.out+along.x*a*s,y:e.d.y-e.n.y*SOF.stage.out+along.y*a*s};
  if(Math.abs(p.x-b.x)>b.w/2+SOF.stage.out+.5||Math.abs(p.y-b.y)>b.d/2+SOF.stage.out+.5)continue;
  const q=sim.standable(p);if(!q||dist(q,p)>2)continue;
  out.push({x:q.x,y:q.y,seen:seenW(sim,R,q),dog:nose(sim,R.D,q)});
 }
 return out;
}
/* The rooms he is believed to sleep in: room ids, points in them, or else the house's bedrooms by their use. */
function goalRooms(b     ,O     ){
 const rooms=b.rooms||[],out=[];
 for(const r of O.rooms||[]){
  if(typeof r==='number'){const q=rooms.find((x     )=>x.id===r);if(q)out.push(q);}
  else if(r&&r.x!=null){const q=rooms.find((x     )=>r.x>=x.x0&&r.x<=x.x1&&r.y>=x.y0&&r.y<=x.y1);if(q)out.push(q);}
 }
 if(!out.length)for(const q of rooms)if(q.use==='bedroom'||q.use==='bed'||/bed/.test(q.label||''))out.push(q);
 return out;
}
function breachRead(sim     ,R     ,b     ,O     ,trade     ,kit     ){
 const doors=R.E.filter((e     )=>e.kind==='door'&&e.b===b.id),goals=goalRooms(b,O),cands=[];
 for(const e of doors){
  const st=stagesBy(sim,R,b,e);if(!st.length)continue;
  st.sort((a,c)=>a.seen-c.seen||a.dog-c.dog);
  const inside=goals.length?Math.min(...goals.map(q=>RT.insideWay(b,e.d,q.id))):0;
  const front=e.d.side===b.front||/front|main|street/.test(e.d.label||'');
  const s=st[0].seen*1000+st[0].dog*200+(isFinite(inside)?inside*2:60)+(front?25:0);
  cands.push({e,stage:st[0],inside,front,s});
 }
 if(!cands.length)return null;
 cands.sort((a,c)=>a.s-c.s);
 const c=cands[0],K=kit||{};
 /* our side's belief of the lock: a house's outer doors are locked at night (EST .85, the kit's own figure for a home) */
 const locked=O.locked!=null?!!O.locked:true;
 const how=!locked?'opened by hand':K.charge>0?'a charge on it':K.ram?'the ram':K.shotgun?'breaching rounds':'kicked in';
 const inside=isFinite(c.inside)?Math.round(c.inside):null;
 return{door:{x:r1(c.e.d.x),y:r1(c.e.d.y),label:c.e.label,side:c.e.d.side||null,front:c.front},stage:pt(c.stage),seen:r1(c.stage.seen),
  inside,locked,how,doors:cands.length,mouth:pt(c.e.mouth),
  why:(c.front?'the front door: no other has a place beside it as little seen':'not the front door')+(c.stage.seen>0?'; '+c.stage.seen.toFixed(1)+' of a believed eye on the place to form up':', its place to form up in dead ground')+
   (inside!=null&&goals.length?', '+inside+' m inside to the room we believe he sleeps in':'')+(locked?'; believed locked: '+how:'')};
}

/* ---- insertion by air ------------------------------------------------------------------------------------------------- */

function wiresOf(sim     ){
 const out=[],Pw=sim.power;
 if(Pw&&Pw.spans&&Pw.nodes)for(const s of Pw.spans){if(s.underground)continue;const a=Pw.nodes[s.a],b=Pw.nodes[s.b];if(!a||!b||a.dead||b.dead)continue;out.push({x0:a.x,y0:a.y,x1:b.x,y1:b.y});}
 const pl=sim.pristanPlace;if(pl&&pl.wires)for(const w of pl.wires)out.push({x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1});
 return out;
}
const rotorR=(T     )=>T.rotorR+((S.rotorModel&&S.rotorModel.lzMargin)||3.5);
/* Where an aircraft puts a section down for a point T: on the ground if its rotor is clear within SOF.land.near of T, else
   on the ropes over the open ground nearest T the eyes see least of (never over the target's own roof: the downwash and the
   noise in his bedroom; clear of wires). */
function putDown(sim     ,R     ,T     ,type     ,taken     ,objB     ,near     ){
 const RR=rotorR(type),wires=wiresOf(sim),[r0,rMax,dr]=SOF.rope.rings;
 let land=null,rope=null;
 for(let r=r0;r<=(near||rMax);r+=dr){
  const n=Math.max(8,Math.round(2*Math.PI*r/SOF.rope.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:T.x+DM.cos(a)*r,y:T.y+DM.sin(a)*r};
   if(p.x<RR||p.y<RR||p.x>sim.map.w-RR||p.y>sim.map.h-RR)continue;
   if(taken.some((q     )=>dist(q,p)<RR*2))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   if(inBuilding(sim,p,1.5))continue;
   const q=sim.standable(p);if(!q||dist(q,p)>1.5)continue;
   if(wires.some(w=>segDist(p.x,p.y,w)<RR+SOF.rope.wire))continue;
   if(objB&&inB(objB,p,RR*.6))continue;
   const seen=seenW(sim,R,p),top=sim.rotorTopNear?sim.rotorTopNear(p.x,p.y,RR):0;
   const s=seen*1000+r+top*2;
   if(r<=SOF.land.near&&sim.rotorClear&&sim.rotorClear(p.x,p.y,RR)&&(!land||s<land.s))land={x:q.x,y:q.y,s,seen,r:Math.round(r),top:r1(top),mode:'land'};
   if(!rope||s<rope.s)rope={x:q.x,y:q.y,s,seen,r:Math.round(r),top:r1(top),mode:'rope'};
  }
 }
 return land||rope;
}
const BEARINGS=[0,-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2,-3*Math.PI/4,3*Math.PI/4,Math.PI];
const segBox=(p     ,q     ,B     ,m     )=>CinderSim.segmentBox({x:p.x,y:p.y,z:1},{x:q.x,y:q.y,z:1},{x:B.x,y:B.y,z:0,w:B.w+m*2,d:B.d+m*2,h:3});
/* An aircraft's way in from our edge to where it puts down: onto one of eight bearings for the last stretch, slowing twice,
   the one the believed eyes see least of, its last stretch never over the house (river-plan.js routeFor, from any edge). */
function routeIn(sim     ,R     ,entry     ,to     ,objB     ){
 /* the last stretch as long as the map allows: 420 m and 180 m where there is room, shorter on a small map */
 for(const k of [1,.6,.35]){const r=routeInAt(sim,R,entry,to,objB,SOF.air.approach.map(x=>x*k));if(r)return r;}
 return null;
}
function routeInAt(sim     ,R     ,entry     ,to     ,objB     ,A     ){
 const bad=(x     ,y     )=>x<10||y<10||x>sim.map.w-10||y>sim.map.h-10;
 let best=null,bs=Infinity;
 for(const a of BEARINGS){
  const dx=DM.cos(a),dy=DM.sin(a),far={x:to.x+dx*A[0],y:to.y+dy*A[0],v:40},near={x:to.x+dx*A[1],y:to.y+dy*A[1],v:26};
  if(bad(far.x,far.y)||bad(near.x,near.y))continue;
  if(objB&&(segBox(near,to,objB,10)||segBox(far,near,objB,30)))continue;
  const route=[far,near];
  let s=0,len=0,p=entry;
  for(const q of route.concat([to])){
   const l=Math.hypot(q.x-p.x,q.y-p.y);len+=l;
   for(let t=SOF.air.step;t<l;t+=SOF.air.step){const x=p.x+(q.x-p.x)*t/l,y=p.y+(q.y-p.y)*t/l;s+=weightOf(airSeen(sim,R,{x:Math.round(x/8)*8,y:Math.round(y/8)*8},SOF.air.h))*30;}
   p=q;if(s+len*SOF.air.perMetre>=bs)break;
  }
  s+=len*SOF.air.perMetre;
  if(s<bs){bs=s;best={bearing:Math.round(a*180/Math.PI),route:route.map(q=>({x:Math.round(q.x),y:Math.round(q.y),v:q.v})),len:Math.round(len),cost:Math.round(s)};}
 }
 return best;
}
/* The exfil's zone: of the map's zones (or the nearest clear ground), the one the fewest eyes look onto, weighed by the walk
   to it from the house. */
function lzRead(sim     ,R     ,from     ,lzs     ,type     ,avoid     ){
 const cands=[];
 for(const z of lzs){
  const spot=sim.rotorSpot?sim.rotorSpot(z,type,Math.min(z.r||40,40),avoid):{x:z.x,y:z.y};
  if(!spot)continue;
  const v=new Set(seenBy(sim,R,spot));for(const e of airSeen(sim,R,spot,SOF.lz.cabin))v.add(e);
  cands.push({z,spot,seen:weightOf([...v]),d:dist(from,spot)});
 }
 if(!cands.length&&sim.rotorSpot){const spot=sim.rotorSpot(from,type,400,avoid);if(spot)cands.push({z:{key:'clear ground',x:spot.x,y:spot.y,r:30},spot,seen:seenW(sim,R,spot),d:dist(from,spot)});}
 cands.sort((a,b)=>a.seen-b.seen||a.d-b.d);
 let best=null,bs=Infinity;
 for(const c of cands.slice(0,5)){
  if(c.d>SOF.lz.walkMax&&best)continue;
  const w=search(sim,R,from,c.spot,SOF.grid.k);
  const wc=w?wayCount(sim,R,from,w.points):{seen:99,len:Math.round(c.d*1.5),dog:0};
  const score=c.seen*SOF.lz.seen+wc.seen*SOF.lz.way+wc.dog*100+wc.len*SOF.lz.perMetre;
  if(score<bs){bs=score;best={key:c.z.key||'the zone',x:Math.round(c.spot.x),y:Math.round(c.spot.y),r:c.z.r||40,seen:r1(c.seen),way:wc.seen,walk:wc.len,route:w?w.points.map(pt):null,of:cands.length};}
 }
 return best;
}

/* ---- insertion by water ----------------------------------------------------------------------------------------------- */

function nearestOn(ch     ,p     ){let bd=Infinity,at=0,seg=null;for(const s of ch.segs){const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((p.x-s.ax)*dx+(p.y-s.ay)*dy)/(s.len*s.len),0,1),d=Math.hypot(p.x-(s.ax+dx*t),p.y-(s.ay+dy*t));if(d<bd){bd=d;at=s.along+t*s.len;seg=s;}}return{d:bd,at,seg};}
/* The landing: of the banks, decks, ladders and beaches a boat can put men ashore at (craft.js rcLandings), the one the
   fewest believed eyes look onto (the men on the bank, and the boat low on the water), no believed dog within earshot, and
   the least seen walk from it to the door. */
function landingRead(sim     ,R     ,to     ){
 const all=sim.rcLandings?sim.rcLandings():[];
 const cands=[];
 for(const L of all){
  const d=dist(L,to);if(d>SOF.landing.walkMax)continue;
  const dog=R.D.some((g     )=>dist(g,L)<SOF.landing.dog);
  const s1=seenW(sim,R,L),s2=boatSeen(sim,R,{x:L.wx,y:L.wy});
  cands.push({L,seen:Math.max(s1,s2),dog,d});
 }
 cands.sort((a,b)=>(a.dog-b.dog)||a.seen-b.seen||a.d-b.d);
 let best=null,bs=Infinity,walked=0;
 for(const c of cands){
  if(walked>=SOF.landing.walks)break;
  if(c.dog&&best)break;
  if(best&&c.seen*SOF.landing.seen>=bs)break;
  const w=search(sim,R,c.L,to,SOF.grid.k);
  if(!w)continue;
  walked++;
  const wc=wayCount(sim,R,c.L,w.points);
  const score=(c.dog?1e6:0)+c.seen*SOF.landing.seen+wc.seen*SOF.landing.way+wc.dog*200+wc.len*SOF.landing.perMetre;
  if(score<bs){bs=score;best={key:c.L.key,kind:c.L.kind,x:r1(c.L.x),y:r1(c.L.y),wx:r1(c.L.wx),wy:r1(c.L.wy),seen:r1(c.seen),dog:c.dog,
   way:wc.seen,walk:wc.len,route:w.points.map(pt),of:cands.length,L:c.L};}
 }
 return best;
}
/* The drop-off: up the channel from the landing, the first point far enough above it (EST 450 m) with no believed eye
   within earshot of the SOC-R's engines (EST 400 m), or as far up as 1,100 m, or the edge of the river we have. */
function dropRead(sim     ,R     ,landing     ){
 let best=null;
 for(const ch of sim.channels||[]){
  if(!ch.segs||!ch.segs.length)continue;
  const N=nearestOn(ch,{x:landing.wx,y:landing.wy});if(N.d>ch.width)continue;
  const sg=N.seg,f=ch.flow||{x:0,y:0},down=((sg.bx-sg.ax)*f.x+(sg.by-sg.ay)*f.y)>=0?1:-1;
  const inMap=(q     )=>q.x>8&&q.y>8&&q.x<sim.map.w-8&&q.y<sim.map.h-8;
  let pick     =null;
  for(let s=N.at-down*SOF.dropoff.min;s>=0&&s<=ch.length;s-=down*SOF.dropoff.step){
   const q=S.riverPointAlong(ch,s),off=Math.abs(s-N.at);if(!inMap(q))break;
   const quiet=!R.E.some((e     )=>(e.kind==='post'||e.kind==='seen')&&Math.hypot(e.x-q.x,e.y-q.y)<SOF.dropoff.quiet);
   pick={x:Math.round(q.x),y:Math.round(q.y),up:Math.round(off),quiet};
   if(quiet||off>=SOF.dropoff.max)break;
  }
  /* the river runs off the map before that: as far up it as the map goes */
  if(!pick)for(let s=N.at-down*SOF.dropoff.step;s>=0&&s<=ch.length;s-=down*SOF.dropoff.step){
   const q=S.riverPointAlong(ch,s);if(!inMap(q))break;
   const quiet=!R.E.some((e     )=>(e.kind==='post'||e.kind==='seen')&&Math.hypot(e.x-q.x,e.y-q.y)<SOF.dropoff.quiet);
   pick={x:Math.round(q.x),y:Math.round(q.y),up:Math.round(Math.abs(s-N.at)),quiet,edge:true};
  }
  if(!pick)continue;
  /* across the channel there, the place the eyes see least of a boat lying in (the boats wait there for H, and the SOC-R
     casts them off there): the middle of the channel at the island's point lies under the island's post, its far side
     does not */
  const q0=nearestOn(ch,pick),c0=S.riverPointAlong(ch,q0.at),nx=-DM.sin(c0.angle),ny=DM.cos(c0.angle);
  let side=null;
  for(const k of ACROSS){const p={x:Math.round(c0.x+nx*k*ch.width),y:Math.round(c0.y+ny*k*ch.width)};if(!inMap(p)||!(sim.waterDepth&&sim.waterDepth(p.x,p.y)>1))continue;
   const w=boatSeen(sim,R,p);if(!side||w<side.w-.01)side={x:p.x,y:p.y,w};}
  if(side){pick.x=side.x;pick.y=side.y;pick.seen=r1(side.w);}
  if(!best||pick.quiet&&!best.quiet)best={...pick,ch:ch.id};
 }
 return best;
}
/* The drift: down the channel from the drop-off to the landing, every 30 m the place across it the believed eyes see least
   of a boat on (the middle first, then out to either side by sixths of its width, to near its banks: past the island's
   post the one strip it does not see is under the far bank), each a turning point. The coxswain keeps to it with a stroke
   of the paddles now and then; the current does the rest. */
const ACROSS=[0,-.15,.15,-.3,.3,-.45,.45];
function driftRead(sim     ,R     ,drop     ,landing     ){
 const ch=(sim.channels||[]).find((c     )=>c.id===drop.ch);if(!ch)return null;
 const A=nearestOn(ch,drop),B=nearestOn(ch,{x:landing.wx,y:landing.wy}),dir=B.at>=A.at?1:-1;
 const pts=[];let seen=0,mid=0,n=0;
 for(let s=A.at+dir*30;dir>0?s<B.at-40:s>B.at+40;s+=dir*30){
  const q=S.riverPointAlong(ch,s),nx=-DM.sin(q.angle),ny=DM.cos(q.angle);
  let best=null;
  for(const k of ACROSS){
   const p={x:q.x+nx*k*ch.width,y:q.y+ny*k*ch.width};if(!(sim.waterDepth&&sim.waterDepth(p.x,p.y)>1))continue;
   const w=boatSeen(sim,R,p);if(!best||w<best.w-.01)best={x:p.x,y:p.y,w};
  }
  if(!best)continue;
  n++;if(best.w>0)seen++;if(boatSeen(sim,R,q)>0)mid++;
  pts.push({x:Math.round(best.x),y:Math.round(best.y)});
 }
 return{n,seen,mid,wps:pts};
}

/* ---- blocks, support, the CCP, the observation post ------------------------------------------------------------------- */

function roadNear(sim     ,p     ,r     ){
 let best=null,bd=r;
 for(const R0 of sim.roads||[]){const pts=R0.points||[];
  for(let i=0;i<pts.length-1;i++){const a={x:pts[i][0],y:pts[i][1]},b={x:pts[i+1][0],y:pts[i+1][1]},dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l2,0,1);
   const q={x:a.x+dx*t,y:a.y+dy*t},d=dist(q,p);if(d<bd){bd=d;best=q;}}}
 return best;
}
/* The roads as a graph: each road's line sampled every 10 m, its samples joined in order, and a sample joined to another
   road's within 7 m (a junction). Kept for the battle. */
function roadGraph(sim     ){
 const n=(sim.roads||[]).length;
 if(sim._sofRoads&&sim._sofRoads.n===n)return sim._sofRoads;
 const nodes       =[],edges       =[];
 const add=(x     ,y     ,r     )=>{nodes.push({x,y,r,j:false});edges.push([]);return nodes.length-1;};
 const link     =(a     ,b     )=>{const d     =Math.hypot(nodes[a].x-nodes[b].x,nodes[a].y-nodes[b].y);edges[a].push([b,d]);edges[b].push([a,d]);};
 (sim.roads||[]).forEach((R0     ,ri     )=>{
  const pts=R0.points||[];let prev=-1;
  for(let i=0;i<pts.length-1;i++){
   const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/10));
   for(let k=i?1:0;k<=m;k++){const t=k/m,id=add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ri);if(prev>=0)link(prev,id);prev=id;}
  }
 });
 const C=16,cells=new Map();
 nodes.forEach((p,i)=>{const k=Math.floor(p.x/C)*65536+Math.floor(p.y/C);(cells.get(k)||cells.set(k,[]).get(k)).push(i);});
 nodes.forEach((p,i)=>{const cx=Math.floor(p.x/C),cy=Math.floor(p.y/C);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of cells.get((cx+dx)*65536+cy+dy)||[])
   if(j>i&&nodes[j].r!==p.r&&Math.hypot(nodes[j].x-p.x,nodes[j].y-p.y)<7){link(i,j);p.j=true;nodes[j].j=true;}});
 return sim._sofRoads={n,nodes,edges};
}
/* The way by road from a to b (Dijkstra over the samples): the samples in order from a, or null where either is more than
   60 m from a road. */
function roadRoute(G     ,a     ,b     ){
 const near=(p     )=>{let best=-1,bd=60;for(let i=0;i<G.nodes.length;i++){const d=Math.hypot(G.nodes[i].x-p.x,G.nodes[i].y-p.y);if(d<bd){bd=d;best=i;}}return best;};
 const s=near(a),t=near(b);if(s<0||t<0)return null;
 const N=G.nodes.length,D=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
 D[s]=0;
 for(;;){let u=-1,bu=Infinity;for(let i=0;i<N;i++)if(!done[i]&&D[i]<bu){bu=D[i];u=i;}if(u<0||u===t)break;done[u]=1;for(const [v,w] of G.edges[u])if(D[u]+w<D[v]){D[v]=D[u]+w;prev[v]=u;}}
 if(!isFinite(D[t]))return null;
 const out=[];for(let v=t;v>=0;v=prev[v]){out.push(G.nodes[v]);if(v===s)break;}
 return out.reverse();
}
/* The blocks: the ways help would come by (from a billet, the vehicle park, the battalion's road in), each read by road; the
   blocks are the fewest places on those ways, between 70 and 420 m out from the house by road, that between them stand
   across every one: a junction two of them pass through is one block, not two. The map's own block points are taken before
   a bare junction (they are where a block can be held), and the nearer the house the better (help stopped close is help
   that has not got round). A way with no road to read is blocked on the straight line, a fifth of the way out. */
function blocksRead(sim     ,R     ,at     ,threats     ,place     ,want     ){
 const G=roadGraph(sim),out=[],K=SOF.block;
 const cands=(place.blocks||[]).map((b     )=>({x:b.x,y:b.y,key:b.key||null,road:b.road||null,map:true}));
 for(const p of G.nodes)if(p.j&&!cands.some((c     )=>dist(c,p)<15))cands.push({x:Math.round(p.x),y:Math.round(p.y),key:null,road:null,map:false});
 const ways=threats.map((T     )=>{
  const route=roadRoute(G,T,at);if(!route||route.length<2)return{T,route:null};
  const along=new Array(route.length);along[route.length-1]=0;
  for(let i=route.length-2;i>=0;i--)along[i]=along[i+1]+dist(route[i],route[i+1]);
  return{T,route,along};
 });
 /* and places on the ways themselves, every 40 m: a stretch of road two ways share is a block for both */
 for(const w of ways)if(w.route)for(let i=0;i<w.route.length;i+=4){const p=w.route[i];if(w.along[i]<K.near[0]||w.along[i]>K.near[1])continue;
  if(!cands.some((c     )=>dist(c,p)<25))cands.push({x:Math.round(p.x),y:Math.round(p.y),key:null,road:null,map:false,onWay:true});}
 const covers=cands.map((c     )=>{const by=new Map();ways.forEach((w     ,wi     )=>{if(!w.route)return;let k=-1,bd=20;
  for(let i=0;i<w.route.length;i++){const d=dist(c,w.route[i]);if(d<bd){bd=d;k=i;}}
  if(k>=0&&w.along[k]>=K.near[0]&&w.along[k]<=K.near[1])by.set(wi,{k,a:w.along[k]});});return by;});
 const left=new Set(ways.map((w     ,i     )=>w.route?i:-1).filter((i     )=>i>=0));
 /* a block a believed eye looks onto starts its night in a fight: worth a way less than one in dead ground */
 const posts=R.E.filter((e     )=>e.kind==='post');
 const seenOf=cands.map((c     )=>(covers.length?seenW(sim,R,c):0)+(posts.some((e     )=>dist(e,c)<K.post)?4:0));
 const chosen       =[];
 while(left.size){
  let best=-1,bs=-Infinity;
  covers.forEach((by     ,ci     )=>{if(chosen.includes(ci))return;let n=0,a=0;for(const [wi,v] of by)if(left.has(wi)){n++;a+=v.a;}if(!n)return;
   const s=n*1000+(cands[ci].map?200:0)-a/n-seenOf[ci]*600;if(s>bs){bs=s;best=ci;}});
  if(best<0)break;
  chosen.push(best);for(const wi of covers[best].keys())left.delete(wi);
 }
 /* more block elements than blocks: the next best places on the same ways, for depth */
 while(want&&chosen.length<want){
  let best=-1,bs=-Infinity;
  covers.forEach((by     ,ci     )=>{if(chosen.includes(ci)||!by.size||chosen.some(cj=>dist(cands[cj],cands[ci])<K.merge))return;let a=0;for(const v of by.values())a+=v.a;
   const s=by.size*1000+(cands[ci].map?200:0)-a/by.size-seenOf[ci]*600;if(s>bs){bs=s;best=ci;}});
  if(best<0)break;chosen.push(best);
 }
 for(const ci of chosen){
  const c=cands[ci],by=covers[ci],from=[...by.keys()].map(wi=>ways[wi].T.label);
  /* it faces back up the ways it stands across, forty metres on toward where the help would come from */
  let fx=0,fy=0;
  for(const [wi,v] of by){const w=ways[wi];let k=v.k;while(k>0&&w.along[k]-v.a<40)k--;const q=w.route[k];const l=dist(q,c)||1;fx+=(q.x-c.x)/l;fy+=(q.y-c.y)/l;}
  const fl=Math.hypot(fx,fy)||1,sp=sim.standable(c),a=Math.min(...[...by.values()].map(v=>v.a));
  out.push({key:c.key,x:Math.round(sp.x),y:Math.round(sp.y),road:c.road,made:!c.map,junction:!c.map&&!c.onWay,from,face:{x:Math.round(c.x+fx/fl*60),y:Math.round(c.y+fy/fl*60)},
   d:Math.round(a),threat:Math.round(Math.max(...[...by.keys()].map(wi=>ways[wi].along[0]))),seen:r1(seenW(sim,R,sp))});
 }
 /* the ways with no road read: the old reading, on the straight line */
 const rest=ways.filter((w     ,i     )=>!w.route).map((w     )=>w.T);
 for(const b of blocksStraight(sim,R,at,rest,place)){const same=out.find(o=>dist(o,b)<K.merge);if(same)same.from.push(...b.from);else out.push(b);}
 return out;
}
function blocksStraight(sim     ,R     ,at     ,threats     ,place     ){
 const out       =[],cands=(place.blocks||[]).map((b     )=>({x:b.x,y:b.y,key:b.key||null,road:b.road||null}));
 for(const T of threats){
  const d0=dist(T,at);if(d0<SOF.block.near[0])continue;
  let best=null,bs=Infinity;
  for(const c of cands){
   const a=dist(c,at),b=dist(c,T);
   if(a<SOF.block.near[0]||a>SOF.block.near[1])continue;
   const detour=(a+b)/Math.max(1,d0);if(detour>SOF.block.detour)continue;
   const s=a+detour*150;if(s<bs){bs=s;best=c;}
  }
  if(!best){
   const f=clamp(180/Math.max(1,d0),.2,.6),p={x:at.x+(T.x-at.x)*f,y:at.y+(T.y-at.y)*f},q=roadNear(sim,p,50)||p;
   best={x:Math.round(q.x),y:Math.round(q.y),key:null,road:null,made:true};
  }
  const same     =out.find(b=>dist(b,best)<SOF.block.merge);
  if(same){same.from.push(T.label);continue;}
  const sp=sim.standable(best);
  out.push({key:best.key,x:Math.round(sp.x),y:Math.round(sp.y),road:best.road,made:!!best.made,from:[T.label],face:{x:Math.round(T.x),y:Math.round(T.y)},d:Math.round(dist(best,at)),
   threat:Math.round(d0),seen:r1(seenW(sim,R,sp))});
 }
 return out;
}
/* The support's fire position: of the two flanks sbfPosition offers, the one the eyes see less of. */
function supportRead(sim     ,R     ,focal     ,from     ){
 if(!sim.sbfPosition)return null;
 const c=[1,-1].map(side=>{const p=sim.sbfPosition(0,focal,from,side);return p?{x:p.x,y:p.y,side,seen:seenW(sim,R,p),d:dist(p,focal)}:null;}).filter(Boolean);
 c.sort((a     ,b     )=>a.seen-b.seen||a.d-b.d);
 return c[0]?{x:Math.round(c[0].x),y:Math.round(c[0].y),seen:r1(c[0].seen),d:Math.round(c[0].d),face:pt(focal)}:null;
}
/* The CCP: dead ground near the house on the side the way out lies (lift-plan.js openStage's rings). */
function ccpRead(sim     ,R     ,at     ,toward     ){
 const [r0,rMax,dr]=SOF.ccp.rings;let best=null,bs=Infinity;
 const tl=dist(at,toward)||1,ux=(toward.x-at.x)/tl,uy=(toward.y-at.y)/tl;
 for(let r=r0;r<=rMax;r+=dr){
  const n=Math.max(8,Math.round(r*2*Math.PI/SOF.ccp.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:at.x+DM.cos(a)*r,y:at.y+DM.sin(a)*r};
   if(p.x<6||p.y<6||p.x>sim.map.w-6||p.y>sim.map.h-6||inBuilding(sim,p,2))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   const s=seenW(sim,R,p)*100-((p.x-at.x)*ux+(p.y-at.y)*uy)*.3+r*.05;
   if(s<bs){const q=sim.standable(p);if(q&&dist(q,p)<2){bs=s;best={x:Math.round(q.x),y:Math.round(q.y),seen:r1(seenW(sim,R,q))};}}
  }
 }
 return best;
}
/* Delta's observation post (mode-trades.js tradesChooseHide, round any house): on rings out from the house, in cover (a tree,
   a wall or a fence at his shoulder), each place scored by what it sees of the house's doors and of the ways to it, against
   the eyes that would see a man there and the dogs that would have him, weighed by the leader's fieldcraft: a novice takes
   the best view, an old hand gives some of it up to be out of the eyes. */
function opRead(sim     ,R     ,b     ,watch     ,craft     ){
 const [r0,rMax]=SOF.op.reach,targets=[];
 for(const d of b.doors||[])if(d.exterior)targets.push({x:d.x,y:d.y,w:1});
 for(const p of watch||[])targets.push({x:p.x,y:p.y,w:.5});
 let best=null;
 for(let r=r0;r<=rMax;r+=SOF.op.ring){
  const n=Math.max(12,Math.round(r*2*Math.PI/SOF.op.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:b.x+DM.cos(a)*r,y:b.y+DM.sin(a)*r};
   if(p.x<8||p.y<8||p.x>sim.map.w-8||p.y>sim.map.h-8||inBuilding(sim,p,1))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   if(sim.blocked(p.x,p.y,.4))continue;
   let cover=false;
   for(const t of sim.trees||[])if(!t.felled&&Math.hypot(t.x-p.x,t.y-p.y)<4){cover=true;break;}
   if(!cover)for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]])if(sim.blocked(p.x+dx,p.y+dy,.3)){cover=true;break;}
   if(!cover)continue;
   const eye={x:p.x,y:p.y,z:ground(sim,p)+SOF.op.eye};
   let view=0;
   for(const t of targets){const d=dist(p,t);if(d>rMax*1.2)continue;if(lineClear(sim,eye,{x:t.x,y:t.y,z:ground(sim,t)+1.4},null))view+=t.w*(1-d/(rMax*2));}
   if(view<=0)continue;
   const seen=seenW(sim,R,p,SOF.look.prone),dog=nose(sim,R.D,p);
   const score=view*10-craft*(seen*25+dog*15);
   if(!best||score>best.score)best={x:Math.round(p.x),y:Math.round(p.y),score:r1(score),view:r1(view),seen:r1(seen),dog,r:Math.round(r)};
  }
 }
 return best;
}
/* Open water a boat can lie in or pass through: deep enough, and no deck's edge near it (told to wait under the landing
   stage's deck, the boats waited jammed against it). */
function openWater(sim     ,p     ,m     ){
 if(!(sim.waterDepth&&sim.waterDepth(p.x,p.y)>SOF.swim.deep))return false;
 for(const t of (sim.duelGround&&sim.duelGround.tops)||[])if(p.x>t.x0-m&&p.x<t.x1+m&&p.y>t.y0-m&&p.y<t.y1+m)return false;
 return true;
}
const boxDist=(B     ,p     )=>Math.hypot(Math.max(0,B.x0-p.x,p.x-B.x1),Math.max(0,B.y0-p.y,p.y-B.y1));
/* Her draught as craft.js reads it (hullState): keel to deck, the map's record of her (else a laden river barge's two metres
   under her freeboard, an empty one's 0.8: craft.js's figures), less her freeboard over the water at her side p. Read here
   without making craft.js's record of her, which her first charge makes. */
function hullDraught(sim     ,hull     ,p     ){
 const F=S.riverCraftModel&&S.riverCraftModel.figures,dr=F&&F.draught||{laden:2,empty:.8};
 const deck=hull.deckZ??(typeof hull.deck==='number'?hull.deck:hull.deck&&hull.deck.z);
 if(deck==null)return dr.laden;
 const free=deck-(ground(sim,p)+(sim.waterDepth?sim.waterDepth(p.x,p.y):0));
 const laden=hull.laden??((hull.cargo||[]).length>0);
 const depth=hull.depth??(hull.keelZ!=null?deck-hull.keelZ:free+(laden?dr.laden:dr.empty));
 return depth-free;
}
/* The boats' way past her, from the swimmers' entry down to where they wait: every so many metres down it, the place
   across the stream the eyes see least of a boat in, in open water and never nearer her side than `stand`; a turning point
   at every second one. */
function waterWay(sim     ,R     ,from     ,to     ,box     ,stand     ){
 const L=dist(from,to)||1,ux=(to.x-from.x)/L,uy=(to.y-from.y)/L,nx=-uy,ny=ux,st=SOF.swim.step;
 const pts=[];let n=0,seen=0;
 for(let s=st;s<L-st/2;s+=st){
  const q={x:from.x+ux*s,y:from.y+uy*s};let best=null;
  for(const k of [0,-15,15,-30,30,-45,45,-60,60]){
   const p={x:Math.round(q.x+nx*k),y:Math.round(q.y+ny*k)};
   if(boxDist(box,p)<stand||!openWater(sim,p,SOF.swim.clear))continue;
   const w=boatSeen(sim,R,p),sc=w*1000+Math.abs(k);if(!best||sc<best.sc)best={...p,w,sc};
  }
  if(!best)continue;
  n++;if(best.w>0)seen++;pts.push({x:best.x,y:best.y});
 }
 return{n,seen,wps:pts.filter((p,i)=>i%2===1||i===pts.length-1)};
}
/* The far bank as the swimmers' way out: from her side a man swims on under the water straight across the stream at his
   pace with no charge, the current carrying him down as he goes, to where he can stand; from there he walks to the map's
   edge beyond the bank by the ground the eyes see least of. Returns the shore, the walk, and its score (the stations of the
   walk in sight of a believed eye, and the shore itself). */
function shoreRead(sim     ,R     ,from     ,n     ){
 const F=SOF.swim;let p={x:from.x,y:from.y},t=0;
 for(;t<900;t+=2){
  const f=sim.rcCurrent?sim.rcCurrent(p.x,p.y):{x:0,y:0};
  p={x:p.x+(n.x*F.back+f.x)*2,y:p.y+(n.y*F.back+f.y)*2};
  if(p.x<2||p.y<2||p.x>sim.map.w-2||p.y>sim.map.h-2)return null;
  if(!(sim.waterDepth&&sim.waterDepth(p.x,p.y)>F.wade))break;
 }
 const q=sim.standable?sim.standable(p):p;if(!q||dist(q,p)>8)return null;
 const shore={x:Math.round(q.x),y:Math.round(q.y)};
 /* the edge beyond: straight on the way he was swimming, to the map's edge */
 const e={x:n.x<0?3:n.x>0?sim.map.w-3:shore.x,y:n.y<0?3:n.y>0?sim.map.h-3:shore.y};
 const w=wayRead(sim,R,shore,e);if(!w)return null;
 const at=seenW(sim,R,shore,SOF.look.prone);
 return{shore,edge:e,swim:Math.round(dist(from,shore)),minutes:Math.round(t/60),walk:w.points,len:w.len,n:w.n,seen:w.seen,atShore:r1(at),score:w.seen+(at>0?1:0)};
}
/* The swimmers' way to a hull (THE BARGE): her river side (the long side with deep water off it, away from the quay); two
   charges at two holds (one hold flooded alone does not sink a laden barge, two do: craft.js's measure, A5), set on her side
   as deep as her draught lets a swimmer set them; the swimmers into the water upstream of her and out from her side where
   the eyes see least of a boat, near enough that the current brings a man with a charge onto her as he swims across to her
   (he cannot make way against it: A5); the boats waiting below her where the eyes see least of them, in open water; and
   the boats' own way down past her between the two, off her side. */
function swimRead(sim     ,R     ,hull     ){
 const x0=Math.min(hull.x0,hull.x1),x1=Math.max(hull.x0,hull.x1),y0=Math.min(hull.y0,hull.y1),y1=Math.max(hull.y0,hull.y1);
 const along=x1-x0>=y1-y0?'x':'y',cx=(x0+x1)/2,cy=(y0+y1)/2,F=SOF.swim;
 const sides=along==='x'?[{n:{x:0,y:-1},at:y0},{n:{x:0,y:1},at:y1}]:[{n:{x:-1,y:0},at:x0},{n:{x:1,y:0},at:x1}];
 let side=null,deep=-1;
 for(const s of sides){const p=along==='x'?{x:cx,y:s.at+s.n.y*5}:{x:s.at+s.n.x*5,y:cy};const d=sim.waterDepth?sim.waterDepth(p.x,p.y):0;if(d>deep){deep=d;side=s;}}
 if(!side||deep<1)return null;
 /* the current there: which way is down her length, and how fast */
 const f=sim.rcCurrent?sim.rcCurrent(along==='x'?cx:side.at+side.n.x*8,along==='x'?side.at+side.n.y*8:cy):{x:0,y:0};
 const fl=Math.hypot(f.x,f.y),dn=(along==='x'?Math.sign(f.x):Math.sign(f.y))||1;
 const onSide=(a     ,off     )=>along==='x'?{x:a,y:side.at+side.n.y*off}:{x:side.at+side.n.x*off,y:a};
 const holds=(hull.holds||[]).map((h     )=>({a:along==='x'?(h.x0+h.x1)/2:(h.y0+h.y1)/2})).sort((p     ,q     )=>p.a-q.a);
 const lo=along==='x'?x0:y0,hi=along==='x'?x1:y1,mid=along==='x'?cx:cy;
 const at=holds.length>=2?[holds[0].a,holds[holds.length-1].a]:[lo+(hi-lo)*.3,lo+(hi-lo)*.7];
 const charges=at.map(a=>({...onSide(a,1.2),a}));
 /* how deep: on the flat of her side above the turn of her bilge */
 const draught=hullDraught(sim,hull,onSide(mid,3)),depth=r1(clamp(draught-F.turn,F.shallow,F.depth));
 const inMap=(p     )=>p.x>10&&p.y>10&&p.x<sim.map.w-10&&p.y<sim.map.h-10;
 const pt2=(a     ,off     )=>{const q=onSide(a,off);return{x:Math.round(q.x),y:Math.round(q.y)};};
 /* the entry: far enough up that the current, carrying him while he swims across to her at a charge-towing pace, still
    brings him onto her above her near end, with a fifth again to spare */
 const pace=(S.coldModel&&S.coldModel.swim&&S.coldModel.swim.charge)||.4,near=dn>0?lo:hi;
 let entry=null,pickup=null;
 for(let u=F.up[0];u<=F.up[1];u+=F.up[2])for(const o of F.off){
  if(Math.abs(mid-near)+fl*o/pace*1.2>u)continue;
  const p=pt2(mid-dn*u,o);if(!inMap(p)||!openWater(sim,p,F.clear))continue;
  const w=boatSeen(sim,R,p),sc=w*1000+u+o*.5;if(!entry||sc<entry.sc)entry={...p,w,sc,up:u,off:o};
 }
 for(let d=F.down[0];d<=F.down[1];d+=F.down[2])for(const o of F.off){
  const p=pt2(mid+dn*d,o);if(!inMap(p)||!openWater(sim,p,F.clear))continue;
  const w=boatSeen(sim,R,p),sc=w*1000+d+o*.5;if(!pickup||sc<pickup.sc)pickup={...p,w,sc,down:d,off:o};
 }
 if(!entry||!pickup)return null;
 const way=waterWay(sim,R,entry,pickup,{x0,y0,x1,y1},F.stand);
 /* the boats waiting below her in sight of a believed eye, or seen going down past her: the swimmers go out the other way,
    on under the water across the stream to the far bank, and on foot across it to the map's edge beyond (where our own craft
    wait in the main channel), if that is less seen; the boats go back up the river once the swimmers are over the side */
 let exfil='boats',isle=null;
 if(pickup.w>0||way.seen>0){
  isle=shoreRead(sim,R,onSide(mid,2),side.n);
  if(isle&&isle.score<way.seen+(pickup.w>0?F.wait:0))exfil='island';
 }
 return{exfil,isle,side:along==='x'?(side.n.y<0?'north':'south'):(side.n.x<0?'west':'east'),charges:charges.map(c=>({x:r1(c.x),y:r1(c.y)})),
  entry:{x:entry.x,y:entry.y},pickup:{x:pickup.x,y:pickup.y},up:entry.up,down:pickup.down,out:entry.off,waitOut:pickup.off,
  kg:F.kg,depth,draught:r1(draught),delay:F.delay,seenEntry:r1(entry.w),seenPickup:r1(pickup.w),below:way.wps,belowN:way.n,belowSeen:way.seen,
  hull,why:holds.length>=2?'one at each end hold':'a third of her length in from each end'};
}
/* The Rangers' cordon: a man off each corner of the house, where he sees two of its walls. */
function cordonRead(sim     ,b     ){
 const out=[],o=8;
 for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const p={x:b.x+sx*(b.w/2+o),y:b.y+sy*(b.d/2+o)},q=sim.standable(p);
  if(q)out.push({x:Math.round(q.x),y:Math.round(q.y)});
 }
 return out;
}

/* ---- the plan ---------------------------------------------------------------------------------------------------------- */

const ACT     ={delta:'op',ranger:'callout',seal:'water',cct:'lz',pj:'cold'};
const KIT_OF=(t     )=>S.sofBreachKit?S.sofBreachKit(t):null;
/* sim.sof: our side's raid record (the plans, the traffic, the people in our hands). */
function record(sim     ){
 return sim.sof||(sim.sof={plans:[],plan:null,traffic:[],tasks:{},captives:[],witnesses:[],lead:[],heardAt:-1e9,jtacN:0,seenIds:{},serial:0,believed:[]});
}
const buildingAt=(sim     ,p     )=>sim.buildings.find((B     )=>inB(B,p,.5))||null;
/* P.sofPlan(spec): the reading. spec = {team, trade, objective:{kind, at, b, rooms, target:{key, name, photo}, locked, second},
   believed:{posts, dogs, billets, vehicles, craft, guns, lights, obstacles}, assets:{aircraft, craft, csar}, elements:[{key,
   men, role, name}], place (sim.pristanPlace), places:[{x,y,b,label}] (where else he might be), hour, H, edge, insertion}.
   Returns the plan; every choice in plan.says with its reason. */
P.sofPlan=function(spec     ){
 spec=spec||{};
 const sim=this,X=record(sim);
 const team=spec.team||0,trade=spec.trade||'infantry',O=spec.objective||{},BEL=spec.believed||{},A=spec.assets||{},place=spec.place||sim.pristanPlace||{};
 const objB=O.b!=null?sim.buildings[O.b]:O.at?buildingAt(sim,O.at):null;
 const at=O.at?{x:O.at.x,y:O.at.y}:objB?{x:objB.x,y:objB.y}:{x:sim.map.w/2,y:sim.map.h/2};
 const D=(BEL.dogs||[]).map((d     )=>({x:d.x,y:d.y,label:d.label||'a dog',age:d.age||0}));
 const skipB=new Set();if(objB)skipB.add(objB.id);for(const bl of BEL.billets||[])if(bl.b!=null)skipB.add(bl.b);
 /* the plan's reading of the ground: what we believe (B), the light of the hour (L), the eyes, the dogs; the posts our men
    find on the night (found) are added to it as they are reported */
 const R     ={B:BEL,objB,L:lightsOf(sim,BEL),E:null,D,cache:new Map(),air:new Map(),skipB,found:[]};
 const E=R.E=eyesFor(sim,R,[]);
 const plan     ={id:'sof'+(++X.serial),team,trade,made:sim.time,hour:spec.hour!=null?spec.hour:tod(sim,null)/3600,kind:O.kind||'capture',
  objective:{at:pt(at),b:objB?objB.id:null,label:O.label||(objB&&objB.label)||'the house',target:O.target||null,second:O.second||null},
  places:(spec.places||[]).map((q     )=>({x:q.x,y:q.y,b:q.b!=null?q.b:null,label:q.label||'a place'})),
  billets:(BEL.billets||[]).map((q     )=>q.b).filter((x     )=>x!=null),
  believed:{posts:(BEL.posts||[]).length,dogs:D.length,billets:(BEL.billets||[]).length},
  /* each eye for the panel: how far it makes out a man upright in the hour's own light (or a light's own radius) */
  eyes:E.map(e=>({kind:e.kind,label:e.label,x:Math.round(e.x),y:Math.round(e.y),reach:Math.round(e.kind==='light'?e.reach:e.sr*(R.L.nv&&e.nv?tubeOf(R.L.plain):1)*e.th),nv:!!e.nv,w:e.weight,age:e.age||0})),
  dogs:D,says:[],el:{},lifts:[],boats:[],blocks:[],act:ACT[trade]||null,actions:[],phase:'PLANNED',run:null,R};
 const say=(k     ,text     )=>plan.says.push({k,text});
 /* the elements */
 for(const el of spec.elements||[]){
  const men=(el.men||[]).map((x     )=>typeof x==='object'?x.id:x);
  plan.el[el.key]={key:el.key,role:el.role||'assault',name:el.name||el.key,men,carrier:null,phase:'WAIT',task:null,leg:0,since:sim.time};
 }
 const els=(role     )     =>Object.values     (plan.el).filter(e=>e.role===role);
 const assault     =els('assault'),blocksEl     =els('block').concat(els('security'));
 const kit=KIT_OF(trade);
 /* THE BREACH */
 if(objB){
  plan.breach=breachRead(sim,R,objB,O,trade,kit);
  if(plan.breach)say('breach','In by '+plan.breach.door.label+': '+plan.breach.why+'.');
 }
 const stage=plan.breach?plan.breach.stage:sim.standable(at);
 /* INSERTION */
 const aircraft=(A.aircraft||[]).map((id     )=>sim.rotorById?sim.rotorById(id):null).filter((h     )=>h&&h.type);
 const transports=aircraft.filter((h     )=>h.type.role==='transport'),gunships=aircraft.filter((h     )=>h.type.role==='gunship');
 const craft=(A.craft||[]).map((id     )=>sim.rcById?sim.rcById(id):null).filter(Boolean);
 {const c=craft.find((q     )=>q.kind==='crrc');if(c&&c.T)R.boat=boatKind(c.T);}
 const edge=spec.edge||place.edge||(sim.bases&&sim.bases[team]!=null?{x:sim.bases[team],y:at.y}:{x:4,y:at.y});
 plan.edge=pt(edge);
 const water=(spec.insertion==='water'||trade==='seal'&&spec.insertion!=='air')&&craft.some((c     )=>c.kind==='crrc')&&(sim.channels||[]).length>0;
 let from=null;
 /* a hull to sink: the swimmers' way to her, read from the water (no door, no walk) */
 const hull=O.hull!=null?(typeof O.hull==='object'?O.hull:(sim.kitHulls||[])[O.hull]):null;
 if(water&&hull&&plan.kind==='destroy'){
  const W     =swimRead(sim,R,hull);
  if(W){
   plan.insertion='water';plan.swim=W;
   plan.landing={key:'the swimmers\' entry',kind:'water',x:W.entry.x,y:W.entry.y,wx:W.entry.x,wy:W.entry.y,seen:W.seenEntry};
   say('insert','By water to the barge\'s river side: the swimmers go in '+W.up+' m above her and '+W.out+' m out from her side, '+(W.seenEntry>0?W.seenEntry+' of an eye on a boat there':'where no believed eye makes out a boat')+', and the current brings them down onto her: a swimmer with a charge cannot make way against it.');
   say('act','Two charges of '+W.kg+' kg, at two holds on her river side, '+W.depth+' m down (her draught '+W.draught+' m; '+W.why+'); '+Math.round(W.delay/60)+' minutes on the fuse; the boats go down past her '+SOF.swim.stand+' m or more off her side ('+W.belowSeen+' of '+W.belowN+' stations in sight of a believed eye) and wait '+W.down+' m below her, '+W.waitOut+' m out'+(W.seenPickup>0?' ('+W.seenPickup+' of an eye on them)':', where no believed eye makes them out')+', for the current to bring the swimmers back.');
   if(W.exfil==='island'){const I     =W.isle;
    say('exfil','Below her the boats would be seen ('+(W.seenPickup>0?W.seenPickup+' of an eye on the waiting point, ':'')+W.belowSeen+' of '+W.belowN+' stations of their way down past her): the swimmers do not come back to them. From her they swim on under the water across the stream to the far bank at '+I.shore.x+', '+I.shore.y+' ('+I.swim+' m, about '+I.minutes+' min with the current), and walk out across it to the main channel, '+I.len+' m ('+I.seen+' of its '+I.n+' stations in sight of a believed eye'+(I.atShore>0?'; '+I.atShore+' of an eye on the shore':'')+'), where our own craft wait off the map. The boats go back up the river once the swimmers are over the side.');}
   /* both ways out in sight of a believed eye: the plan says so, and takes the less seen (it does not pretend either is
      unseen: whether to go on such a night is the commander's, and the debrief's) */
   else if(W.isle)say('exfil','Every way out is in sight of a believed eye: the boats below her ('+(W.seenPickup>0?W.seenPickup+' of an eye on the waiting point, ':'')+W.belowSeen+' of '+W.belowN+' stations of the way down past her), and the far bank no better ('+W.isle.seen+' of the '+W.isle.n+' stations of the walk out across it'+(W.isle.atShore>0?', the shore itself seen':'')+'); the boats it is.');
   const drop=dropRead(sim,R,{wx:W.entry.x,wy:W.entry.y});
   if(drop){plan.dropoff=drop;plan.drift=driftRead(sim,R,drop,{wx:W.entry.x,wy:W.entry.y});
    say('insert','The boats are dropped '+drop.up+' m above the entry'+(drop.quiet?', beyond earshot of every eye we believe in':', as far up as the river goes')+', and drift down'+(plan.drift&&plan.drift.n?' ('+plan.drift.seen+' of '+plan.drift.n+' stations in sight of a believed eye)':'')+'.');}
   plan.boats=craft.filter((c     )=>c.kind==='crrc').map((c     )=>({craft:c.id,callsign:c.callsign,elements:[],load:0}));plan.socr=(craft.find((c     )=>c.kind==='socr')||{}).id||null;
   loadBoats(sim,plan,assault.concat(els('support'),els('medic')));
   plan.exfil=W.exfil==='island'?{by:'foot',key:'across the far bank',x:W.isle .edge.x,y:W.isle .edge.y}:{by:'water',key:'below the barge',x:W.pickup.x,y:W.pickup.y};
   /* the swimmers: the men kitted to swim (fins and a rebreather, trades.js sofKit), else two of the assault */
   const wet=assault.concat(els('support')).flatMap((e     )=>e.men).map((id     )=>sim.unitById(id)).filter((u     )=>u&&!u.dead);
   const fins=wet.filter((u     )=>u.fins);W.men=(fins.length?fins:wet.slice(0,2)).map((u     )=>u.id);
   /* what they breathe from, as they are kitted: a rebreather leaves no bubbles, an open-circuit set does */
   const reb=W.men.filter((id     )=>{const u=sim.unitById(id);return u&&u.rebreather;}).length,open=fins.length?W.men.length-reb:0;
   say('act',W.men.length+' swimmers'+(fins.length?' in drysuits'+(reb?', '+(open?reb+' ':'')+'on rebreathers (no bubbles)':'')+(open?', '+(reb?open+' ':'')+'on open-circuit sets (their bubbles show)':''):'')+'; the rest stay in the boats.');
   from=W.entry;
  }
 }
 if(water&&!plan.swim){
  const L=landingRead(sim,R,stage);
  if(L){
   plan.insertion='water';
   plan.landing={key:L.key,kind:L.kind,x:L.x,y:L.y,wx:L.wx,wy:L.wy,seen:L.seen,dog:L.dog,walk:L.walk,way:L.way,of:L.of};plan._landing=L.L;
   from={x:L.x,y:L.y};
   say('insert','By water, to the '+L.kind+' at '+Math.round(L.x)+', '+Math.round(L.y)+': of '+L.of+' landings within reach, the one '+(L.seen>0?'with the fewest eyes on it ('+L.seen+')':'no believed eye looks onto')+
    (L.dog?'':' and no believed dog can hear')+', '+L.walk+' m to walk to the door.');
   const drop=dropRead(sim,R,L);
   if(drop){plan.dropoff=drop;say('insert','The boats are dropped '+drop.up+' m upstream'+(drop.quiet?', beyond earshot of every eye we believe in':', as far up as the river goes')+'; from there they drift with the current, engines off, and paddle the last 150 m.');
    plan.drift=driftRead(sim,R,drop,L);
    if(plan.drift&&plan.drift.n)say('insert','The drift: '+plan.drift.seen+' of its '+plan.drift.n+' stations in sight of a believed eye, keeping to the side of the channel they see least of ('+plan.drift.mid+' down the middle).');}
   const crrcs=craft.filter((c     )=>c.kind==='crrc'),socr=craft.find((c     )=>c.kind==='socr')||null;
   plan.boats=crrcs.map((c     )=>({craft:c.id,callsign:c.callsign,elements:[],load:0}));plan.socr=socr?socr.id:null;
   /* loading: the assault first, then the support, the rest */
   loadBoats(sim,plan,assault.concat(els('support'),els('control'),els('medic'),blocksEl,els('recce')));
  }else say('insert','No landing within reach of the door: by air instead.');
 }
 if(!from&&transports.length){
  plan.insertion='air';
  const taken       =[];let k=0;
  const lift=(e     ,to     ,near     ,why     )=>{
   const h=transports[Math.min(k,transports.length-1)];k++;
   const pd     =putDown(sim,R,to,h.type,taken,objB,near);if(!pd)return null;
   taken.push(pd);
   const route=routeIn(sim,R,edge,pd,objB);
   const L={aircraft:h.id,callsign:h.callsign,elements:[e.key],mode:pd.mode,x:Math.round(pd.x),y:Math.round(pd.y),seen:r1(pd.seen),r:pd.r,top:pd.top,
    route:route?route.route:[{x:Math.round(pd.x),y:Math.round(pd.y)}],bearing:route?route.bearing:null,why};
   plan.lifts.push(L);e.carrier={kind:'air',id:h.id};
   return L;
  };
  /* the assault onto its door, its support, controller and medic with it where the aircraft has the seats */
  for(const e of assault){
   const L=lift(e,stage,SOF.rope.rings[1],'the assault');
   if(!L)continue;
   if(!from)from={x:L.x,y:L.y};
   const h=sim.rotorById(L.aircraft);let seats=h.type.seats-e.men.length;
   for(const x of (els('support').concat(els('control'),els('medic'))       ))if(!x.carrier&&x.men.length<=seats){L.elements.push(x.key);x.carrier={kind:'air',id:h.id};seats-=x.men.length;}
   say('insert','By air: '+L.callsign+' '+(L.mode==='land'?'puts '+e.name+' down':'fast-ropes '+e.name)+' '+L.r+' m from the breach, '+(L.seen>0?L.seen+' of an eye on it':'in ground no believed eye looks onto')+
    (L.mode==='rope'?' (no rotor is clear nearer; the tallest thing under the disc is '+L.top+' m)':'')+', in from the '+(L.bearing!=null?WORDS[((Math.round((L.bearing+90)/45)%8)+8)%8]:'edge')+', the way the posts see least of.');
  }
  for(const e of (els('support').concat(els('control'),els('medic'))       ))if(!e.carrier&&transports.length>k){const L=lift(e,stage,120,'the '+e.role);if(L)say('insert',L.callsign+' puts '+e.name+' down '+L.r+' m out.');}
 }
 if(!from){plan.insertion=plan.insertion||'foot';from=spec.start||stage;}
 plan.from=pt(from);
 /* THE ROUTE in, from where they are put down to the place they form up */
 plan.route=plan.swim?null:wayRead(sim,R,from,stage);
 if(plan.route){
  const W=plan.route,S0=W.short;
  say('route','The way in: '+W.len+' m, '+W.seen+' of its '+W.n+' stations in sight of a believed eye'+(W.dog?', '+W.dog+' near a dog':'')+
   (S0?' (the shortest, '+S0.len+' m, has '+S0.seen+(S0.dog?' and '+S0.dog+' near a dog':'')+(S0.worst?', most of them seen from '+S0.worst:'')+')':'')+'.');
 }
 /* SUPPORT */
 if(els('support').length&&plan.breach){
  /* the support watches the way out the assault is not using: the man we want leaves by the front while the back is being
     broken in (the assault has the breach under its own eyes) */
  const other=(objB.doors||[]).filter((d     )=>d.exterior&&Math.hypot(d.x-plan.breach.door.x,d.y-plan.breach.door.y)>2).sort((a     ,c     )=>(c.side===objB.front?1:0)-(a.side===objB.front?1:0))[0];
  const focal=other?{x:r1(other.x),y:r1(other.y)}:plan.breach.door;
  /* read from outside that door: the ground it opens onto, not the side the raid comes from */
  const ox=focal.x-objB.x,oy=focal.y-objB.y,ol=Math.hypot(ox,oy)||1;
  plan.support=supportRead(sim,R,focal,other?{x:focal.x+ox/ol*80,y:focal.y+oy/ol*80}:from);
  if(plan.support){plan.support.watch=other?(other.side===objB.front?'the front door':'the other door'):'the breach';
   say('support','The support at '+plan.support.x+', '+plan.support.y+', '+plan.support.d+' m off '+plan.support.watch+', which it sees: the way out he would take while the assault breaks in'+(plan.support.seen>0?'; '+plan.support.seen+' of an eye on it':', in dead ground')+'.');}
 }
 /* BLOCKS */
 const threats=[];
 for(const bl of BEL.billets||[]){const b=bl.b!=null?sim.buildings[bl.b]:null;const p=bl.x!=null?bl:b;if(p)threats.push({x:p.x,y:p.y,label:bl.label||(b&&b.label)||'the billet'});}
 for(const v of BEL.vehicles||[])threats.push({x:v.x,y:v.y,label:v.label||'the vehicle park'});
 const edges=place.edges||{};for(const k in edges){const e=edges[k];if(e&&e.x!=null&&k!=='friendly')threats.push({x:e.x,y:e.y,label:e.label||'the '+k+' road in'});}
 plan.blocks=plan.swim?[]:blocksRead(sim,R,at,threats,place,blocksEl.length);
 blocksEl.forEach((e     ,i     )=>{if(plan.blocks.length)e.block=i%plan.blocks.length;});
 for(const b of plan.blocks)say('blocks','A block at '+(b.key||(b.junction?'the junction at ':'')+b.x+', '+b.y)+', '+b.d+' m '+(b.made&&!b.junction?compass(at,b)+' of the house':'by road from the house')+': the way'+(b.from.length>1?'s':'')+' from '+b.from.join(' and ')+' come'+(b.from.length>1?'':'s')+' through it.');
 /* the blocks' own aircraft: put down near their junctions, where they are least seen */
 if(plan.insertion==='air')for(const e of blocksEl){
  if(e.carrier)continue;const b=plan.blocks[e.block||0];if(!b)continue;
  const h=transports.find((x     )=>!plan.lifts.some((L     )=>L.aircraft===x.id))||null;if(!h)continue;
  const pd=putDown(sim,R,b,h.type,plan.lifts,null,110);if(!pd)continue;
  const route=routeIn(sim,R,edge,pd,objB);
  plan.lifts.push({aircraft:h.id,callsign:h.callsign,elements:[e.key],mode:pd.mode,x:Math.round(pd.x),y:Math.round(pd.y),seen:r1(pd.seen),r:pd.r,top:pd.top,
   route:route?route.route:[{x:Math.round(pd.x),y:Math.round(pd.y)}],bearing:route?route.bearing:null,why:'the block'});
  e.carrier={kind:'air',id:h.id};
  say('insert',h.callsign+' '+(pd.mode==='land'?'puts '+e.name+' down':'ropes '+e.name)+' '+pd.r+' m from its block.');
 }
 /* EXFIL */
 if(plan.swim){/* the boats below the barge (above) */}
 else if(plan.insertion==='water'){
  plan.exfil={by:'water',key:plan.landing.key,x:plan.landing.x,y:plan.landing.y};
  say('exfil','Out by the boats: called back to the landing nearest the team that their coxswains judge safe; the one we came in by unless something has been seen near it.');
 }else if(transports.length){
  const z=lzRead(sim,R,stage,place.lzs||[],transports[0].type,[]);
  if(z){plan.exfil={by:'air',...z};say('exfil','Out from '+z.key+': of '+z.of+' zones, '+(z.seen>0?'the fewest eyes on it ('+z.seen+')':'no believed eye on it')+', '+z.walk+' m from the house, '+z.way+' stations of the walk seen.');}
 }
 if(!plan.exfil)plan.exfil={by:'foot',key:'the way we came',x:plan.from.x,y:plan.from.y};
 /* THE CONTROLLER'S PLACE AND THE CCP */
 const ctl=els('control')[0];
 if(ctl){plan.controller={with:plan.support?'support':'assault',at:plan.support?{x:plan.support.x,y:plan.support.y}:stage,lz:plan.exfil.by==='air'?{x:plan.exfil.x,y:plan.exfil.y}:null};
  say('control','The controller with the '+plan.controller.with+', where he sees the house and the roads; he opens '+(plan.exfil.key||'the zone')+' when we go out, and calls the armed helicopters onto what threatens the blocks.');}
 plan.ccp=plan.swim?null:ccpRead(sim,R,stage,plan.exfil);
 if(plan.ccp)say('ccp','The CCP at '+plan.ccp.x+', '+plan.ccp.y+', on the way out'+(plan.ccp.seen>0?' ('+plan.ccp.seen+' of an eye on it)':', in dead ground')+'.');
 /* THE TRADE'S OWN ACT */
 if(plan.act==='op'&&objB){
  plan.op=opRead(sim,R,objB,[stage].concat(threats.slice(0,2)),.85);
  if(plan.op)say('act','Delta\'s reconnaissance pair goes in first, to an observation post '+plan.op.r+' m '+compass(at,plan.op)+' of the house, in cover, seeing its doors'+(plan.op.seen>0?' (an eye on it: '+plan.op.seen+')':', in ground no believed eye looks onto')+'; what it sees reaches the plan with its age.');
  for(const e of els('recce'))if(!e.carrier)e.carrier={kind:'foot'};
 }else if(plan.act==='callout'&&objB){
  plan.callout={cordon:cordonRead(sim,objB),L1:SOF.callout.L1,wait:SOF.callout.wait,at:plan.breach?plan.breach.mouth:pt(objB)};
  say('act','The Rangers cordon the house, a man off each corner, and the interpreter calls the household out on the loudspeaker; whoever comes out is taken at the door; if nobody we want comes out in '+SOF.callout.wait[0]+'-'+SOF.callout.wait[1]+' s, or a man runs, the hard knock.');
 }else if(plan.act==='water'&&!plan.swim){
  say('act',plan.insertion==='water'?'The SEALs come by water and go back to it: compromised short of the door, they break for the boats.':plan.insertion==='air'?'The SEALs go in by air this time: no landing serves the door.':'The SEALs go in on foot this time.');
 }
 /* each other element's own way to its place, read as the assault's was */
 for(const e of Object.values     (plan.el)){
  if(e.role==='assault')continue;
  const dest=e.role==='support'?plan.support:e.role==='block'||e.role==='security'?plan.blocks[e.block||0]:e.role==='recce'?plan.op:e.role==='control'?(plan.support||stage):null;
  if(!dest)continue;
  const L     =plan.lifts.find((x     )=>x.elements.includes(e.key));
  const men=e.men.map((id     )=>sim.unitById(id)).filter((u     )=>u&&!u.aboardHost&&!u.dead);
  const start=L?{x:L.x,y:L.y}:e.carrier&&e.carrier.kind==='water'?from:men.length?centroid(men):null;
  if(!start||dist(start,dest)<25)continue;
  const w=wayRead(sim,R,start,dest);
  if(w){e.way=w.points;e.wayRead={len:w.len,seen:w.seen,n:w.n,short:w.short?w.short.seen:null};}
 }
 /* H-HOUR */
 const H=spec.H!=null?spec.H:sim.time;
 plan.H=H;
 const left=((twilight()-tod(sim,null)-(H-sim.time))%86400+86400)%86400;
 plan.dark=Math.round(left);
 say('h','H at '+stamp(sim,null)+(H>sim.time?' + '+Math.round(H-sim.time)+' s':'')+': '+Math.round(left/60)+' min of dark before nautical twilight.');
 /* ACTIONS ON */
 plan.actions=[
  {on:'compromise',do:'in now within '+SOF.compromise.assault+' m of the breach, else back to the '+(plan.insertion==='water'?'landing':'zone')},
  {on:'contact',do:'by the trade\'s doctrine ('+((S.trades&&S.trades[trade]&&S.trades[trade].contact)||'the section\'s drill')+')'},
  {on:'witness',do:'hold him if there are men to spare and more of the job left than he would be missed for; else let him go'},
  {on:'casualty',do:'to the CCP; the medic; out with the first lift'},
  {on:'empty',do:'search, question the household through the interpreter, a second objective if there is time, else out'},
  {on:'identify',do:'a belief from his face against the photograph, his papers and his answers: '+SOF.ident.sure+' is him'},
  {on:'aircraft',do:'the nearest element secures the crash; the CSAR is called'},
  {on:'warning',do:'the blocks told; the controller calls the armed helicopters onto what comes'}
 ];
 plan.dap=gunships.map((g     )=>g.id);
 plan.csar=(A.csar||[]).slice();
 /* where the transports wait while the raid is on the ground: out beyond our own edge, past the reach of every gun we believe
    in (a hold inside the map circles over somebody's post: two were shot down so on a small place) */
 const hd=dist(edge,at)||1,ox=(edge.x-at.x)/hd,oy=(edge.y-at.y)/hd;
 plan.hold={x:Math.round(edge.x+ox*SOF.air.holdOut),y:Math.round(edge.y+oy*SOF.air.holdOut),r:220};
 /* believed eyes for our men's own routes (Ways and ground-sense read them through briefedEnemy) */
 X.believed=(BEL.posts||[]).map((p     )=>({x:p.x,y:p.y}));
 X.plans.push(plan);
 SOF.stats.plans++;
 return plan;
};
/* The plan in words, for the briefing, the panel and the tests. */
P.sofSays=function(plan     ){return plan?plan.says.map((s     )=>s.text):[];};

/* ---- the run ------------------------------------------------------------------------------------------------------------ */

/* A line of our side's traffic: who said it, what, and how old the news in it is. */
function tell(sim     ,src     ,what     ,age     ,kind     ){
 const X=sim.sof;if(!X)return null;
 const line={t:Math.round(sim.time*10)/10,at:stamp(sim,X.plan),source:src,what,age:Math.max(0,Math.round(age||0)),kind:kind||'report'};
 X.traffic.push(line);
 if(X.traffic.length>SOF.traffic.max)X.traffic.splice(0,X.traffic.length-SOF.traffic.max);
 if(sim.log)sim.log('RAID',line.at+' · '+src+' · '+what+(line.age?' · '+line.age+' s':''));
 return line;
}
P.sofTell=function(src     ,what     ,age     ,kind     ){return tell(this,src,what,age,kind);};
/* An element's order, written straight into its node as Three trades writes one (mode-trades.js tradesOrder), and kept for
   the company planner to hand it the same (the mission hook below). */
function order(sim     ,key     ,t     ){
 const X=sim.sof;X.tasks[key]=t;
 const node=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[key];
 if(node)node.order={squad:key,intent:t.type,task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:sim.time,commander:null,received:sim.time,brief:true};
 const co=sim.companyNode&&sim.companyNode(0);if(co)(co.issued??={})[key]=t;
 return t;
}
function task(sim     ,E     ,type     ,at     ,extra     ,same      ){
 const c=E.task;
 if(c&&c.type===type&&dist(c.at,at)<(same||4)&&(!extra||!extra.building||c.building===extra.building))return c;
 const p=type==='CLEAR'?{x:at.x,y:at.y}:sim.standable?sim.standable(at):at;
 E.task=order(sim,E.key,S._newTask(type,p,extra||{}));
 return E.task;
}
const menOf=(sim     ,E     )=>E.men.map((id     )=>sim.unitById(id)).filter(Boolean);
const upOf=(sim     ,E     )=>menOf(sim,E).filter((u     )=>u.alive&&!u.incapacitated&&!u.pw&&!u.aboardHost&&!u.mounted);
const aboard=(sim     ,E     )=>menOf(sim,E).some((u     )=>!u.dead&&!u.pw&&u.aboardHost);
const leaderOf=(sim     ,E     )=>{const L=sim.sectionLeader?sim.sectionLeader(E.key):null;return L&&L.alive&&E.men.includes(L.id)?L:upOf(sim,E)[0]||null;};
const nameOf=(sim     ,u     )=>{const p=u&&sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name?p.name:'a man';};
/* Formed up where it was sent: the able men's middle within 10 m, or 50 s on and within 40 (river-plan.js riverBrief). */
function reached(sim     ,E     ,at     ){
 const men=upOf(sim,E).filter((u     )=>u.treating==null&&u.dragging==null);if(!men.length)return false;
 const d=dist(centroid(men),at),F=SOF.run.formed;
 if(E.goingSince==null)E.goingSince=sim.time;
 return d<F.near||sim.time-E.goingSince>F.wait&&d<F.far;
}
/* Along a way read for it, a turning point at a time (each leg walked by the battle's own routes); true once it is formed up
   at the end. */
function follow(sim     ,E     ,pts     ,dest     ,extra     ,why     ){
 /* halted for a patrol going by (news): down and still where it is, watching it, until it has gone */
 if(E.halt&&extra&&extra.covert){const men=upOf(sim,E);if(men.length)task(sim,E,'DEFEND',centroid(men),{face:E.halt.at,reason:'Down and still: '+E.halt.what+' going by'},6);E.goingSince=null;return false;}
 const P_=pts&&pts.length?pts:[dest],n=P_.length,to=P_[Math.min(E.leg,n-1)];
 /* a covert move is a stalk, not fire and movement: it does not bound on a bark or a half-heard noise (ai-section.js turns a
    move into bounds when it has a contact near; bound 'never' keeps it walking, and a real contact is still fought). A move
    away from the enemy is a withdrawal (extra.as 'WITHDRAW'): the section's own drill breaks contact by teams and runs the
    last of it, where a move bounds forward as if into an attack. */
 const {as,...rest}=extra||{};
 task(sim,E,as||'MOVE',to,{...rest,...(rest.covert?{bound:'never'}:null),reason:why+(n>1?': '+(Math.min(E.leg,n-1)+1)+' of '+n:'')});
 const men=upOf(sim,E);
 if(men.length&&E.leg<n-1&&dist(centroid(men),to)<SOF.run.leg){E.leg++;E.goingSince=null;}
 return E.leg>=n-1&&reached(sim,E,P_[n-1]);
}
/* Covert: hold fire, the concealment model on (extraction.js), and on contact break it off rather than be drawn into a fight
   off the line of march (trades.js reads sim.trades.contact); out of it, an ordinary section of its trade, free to fire. */
function setCovert(sim     ,E     ,covert     ){
 for(const u of menOf(sim,E)){
  if(covert){u.covert=true;u.exposed=false;u.roeOrder='hold';u.roe='hold';}
  else{u.exposed=true;u.roeOrder='free';u.roe='free';}
 }
 if(sim.trades){const C=sim.trades.contact||(sim.trades.contact={});if(covert)C[E.key]='break';else delete C[E.key];}
}

/* The household answers the call-out through choose.js's valuation (S.townValue, S.townPick), each person on his own dice:
   come OUT (his hands up; how safe that is is what he believes of his captors, the mission's captorBelief), STAY (hide where
   he is) or RUN (out of the back, away from the voice). A man of the garrison weighs a fight's hope against it. The columns
   are Life's people's, in the shape life.js gives its own (nerve, empathy, alarm, dice). */
function townOf(sim     ){
 const L=sim.life,X=sim.sof;
 if(X.town&&X.town.n===L.people.length)return X.town;
 const n=L.people.length,cols={nerve:new Float32Array(n),empathy:new Float32Array(n),social:new Float32Array(n),trust:new Float32Array(n),skills:new Uint8Array(n),alarm:new Float32Array(n),dice:new Uint32Array(n)};
 for(const p of L.people){cols.nerve[p.id]=p.nerve;cols.empathy[p.id]=p.person&&p.person.traits?p.person.traits.empathy:.5;cols.social[p.id]=.5;cols.trust[p.id]=.55;}
 X.town={n,seed:(L.seed^0x50f7)|0,reg:{persons:cols}};
 return X.town;
}
function answerCall(sim     ,plan     ,p     ){
 if(!S.townValue||!S.townPick||!sim.life)return'STAY';
 const T=townOf(sim);T.reg.persons.alarm[p.id]=Math.max(p.alarm||0,.6);
 const belief=S.settings&&S.settings.pristan&&S.settings.pristan.captorBelief;
 const trust=belief==='harsh'?.25:belief==='fair'?.75:.5;
 const mil=!p.civ,officer=p.role==='officer';
 const ctx={town:T,pid:p.id,t:sim.time,view:{alarm:.8},stay:.5};
 const vals       =[];
 const add=(name     ,terms     )=>vals.push({name,code:-1,V:S.townValue(ctx,terms,{name}),terms});
 /* the house is surrounded and they have said so: staying is not safe, running less so, coming out as safe as he believes the
    men outside are */
 add('OUT',{riskSelf:.5*(1-trust)+(mil?.25:0),relief:.4+.3*trust,effort:.05});
 add('STAY',{riskSelf:.55,relief:.1,hope:mil?.25:.1});
 add('RUN',{riskSelf:.7,hope:officer?.45:.2,effort:.4});
 const c     =S.townPick(T,p.id,vals);
 return c?c.name:'STAY';
}

/* Identification as a belief: each cue's outcome comes from the man himself (his face does or does not match the
   photograph; he has his papers or not; he answers or lies), drawn on a hash; what the team believes is built from the
   outcomes by their likelihoods, so a poor photograph by goggles in the dark can make the wrong man likely, and the right
   one doubtful. */
function isTarget(sim     ,plan     ,u     ){
 const T=plan.objective.target;if(!T||!u)return false;
 const L=sim.life;
 if(T.key&&L&&u.lifeState){const p=L.people[u.lifeState.pid];return!!p&&p.key===T.key;}
 if(T.id!=null)return u.id===T.id;
 return false;
}
function cue(sim     ,plan     ,C     ,kind     ,hit     ,falseP     ,salt     ){
 const right=isTarget(sim,plan,C.u);
 const yes=hash(sim.seed|0,C.u.id,plan.id.length*31+salt,kind.length*7)<(right?hit:falseP);
 const lr=yes?hit/falseP:(1-hit)/(1-falseP);
 C.odds*=lr;C.belief=C.odds/(1+C.odds);
 C.cues.push({kind,yes,after:Math.round(C.belief*100)/100});
 return yes;
}
/* His face against the photograph, by the light there is: daylight; a room (a weapon light in his face, or the room's own
   lamp); or, out of doors at night, the goggles' green, which is a poor likeness of anybody. */
function photo(sim     ,plan     ,C     ,by     ){
 const inside=C.b!=null||sim.indoors&&sim.indoors(C.u);
 const lit=!isDark(sim)?SOF.ident.photo.day:inside?SOF.ident.photo.lit:SOF.ident.photo.dark;
 const q=plan.objective.target&&plan.objective.target.photo!=null?plan.objective.target.photo:.8;
 const d=by?dist(by,C.u):3,hit=clamp(lit*q*(d<4?1:d<10?.8:.6),.2,.95);
 return cue(sim,plan,C,'photo',hit,SOF.ident.photo.false,1);
}
/* Each man in our hands, on his own clock: looked at against the photograph as he is secured, searched for his papers in the
   half minute after, and asked his name once a man who speaks his language is with him (without one, only what a gesture
   and a tone carry: nothing to identify a man by). */
function identify(sim     ,plan     ){
 const X=sim.sof,now=sim.time;
 for(const C of X.captives){
  if(C.u.dead||C.witness)continue;
  const E=plan.el[C.el],men=E?upOf(sim,E):[];
  if(!C.cues.some((c     )=>c.kind==='photo')&&now-C.at>=3){photo(sim,plan,C,men.slice().sort((a     ,b     )=>dist(a,C.u)-dist(b,C.u))[0]||null);}
  if(!C.searched&&now-C.at>=SOF.ident.searchAt){C.searched=true;cue(sim,plan,C,'papers',SOF.ident.papers.hit,SOF.ident.papers.false,2);}
  if(!C.asked&&now-C.at>=20){
   const interp=sim.units.find((u     )=>u.team===0&&u.alive&&(u.interpreter||sim.sofSpeaks&&sim.sofSpeaks(u,'ru')>=.7)&&dist(u,C.u)<30)||null;
   if(interp){C.asked=true;C.askedBy=interp.id;const comp=(sim.ensurePerson&&sim.ensurePerson(C.u)?.traits?.composure)??.5;
    cue(sim,plan,C,'answers',SOF.ident.answers.hit*(1-.5*comp),SOF.ident.answers.false,3);}
  }
 }
 /* the dead in the house: his face against the photograph and his pockets searched, as for a man taken alive; nobody to ask */
 for(const C of X.dead||[]){
  if(!C.cues.some((c     )=>c.kind==='photo')&&now-C.at>=3)photo(sim,plan,C,null);
  if(!C.searched&&now-C.at>=SOF.ident.searchAt){C.searched=true;cue(sim,plan,C,'papers',SOF.ident.papers.hit,SOF.ident.papers.false,2);}
 }
 /* the man: the likeliest of them, once likely enough, and taken out (led by the nearest man of his element who is not its
    leader); a likelier one found later takes his place, and one that later cues make doubtful is still taken if nobody is
    likelier (a doubtful man is taken for the people at home to be sure of, not left) */
 const Rn=plan.run;if(Rn.exfilAt!=null&&Rn.captive!=null)return;
 const best=X.captives.filter((C     )=>!C.u.dead&&!C.witness).sort((a     ,c     )=>c.belief-a.belief)[0];
 const cur=Rn.captive!=null?X.captives.find((C     )=>C.id===Rn.captive):null;
 if(cur&&cur.belief<SOF.ident.likely&&!cur.doubted){cur.doubted=true;tell(sim,plan.el[cur.el]?plan.el[cur.el].name:'the assault','we doubt him now: '+Math.round(cur.belief*100)+'% ('+cur.cues.map((c     )=>c.kind+(c.yes?' yes':' no')).join(', ')+')',0,'ident');}
 if(best&&best.belief>=SOF.ident.likely&&best!==cur&&(!cur||best.belief>cur.belief+.15)){
  if(cur){cur.him=false;cur.leave=true;cur.lead=null;X.lead=X.lead.filter((id     )=>id!==cur.id);cur.u.intent='Left flex-cuffed: not the man, we think';}
  const E=plan.el[best.el],men=E?upOf(sim,E):[];
  const esc=men.filter((u     )=>!u.interpreter&&u!==leaderOf(sim,E)).sort((a     ,c     )=>dist(a,best.u)-dist(c,best.u))[0]||men[0];
  Rn.captive=best.id;best.him=true;leadBy(sim,best,esc);
  tell(sim,E?E.name:'the assault',(cur?'not him: this one. ':'')+'we have him: '+Math.round(best.belief*100)+'% sure ('+best.cues.map((c     )=>c.kind+(c.yes?' yes':' no')).join(', ')+')'+(best.u.incapacitated?'; he is hurt: carried':''),0,'ident');
 }
}

/* A man taken into our hands: his hands tied (flex-cuffs from whoever has them), out of the prisoners' column (prisoners.js
   would march him to its cage) and kept by the element; one of the plan's captives. */
function claim(sim     ,plan     ,E     ,u     ,how     ){
 const X=sim.sof;
 if(!u||u.dead||u.sofCaptive)return null;
 if(!u.pw&&sim.takePrisoner)sim.takePrisoner(u,0,how||'held');
 if(!u.pw)return null;
 if(u.pw.party){const party=(sim.prisonerState&&sim.prisonerState.parties||[]).find((q     )=>q.id===u.pw.party);if(party)party.members=party.members.filter((id     )=>id!==u.id);u.pw.party=null;}
 u.pw.state='HUNTED';u.bound=true;u.path=[];u.goal=null;
 const men=upOf(sim,E),cuffer=men.filter((v     )=>(v.cuffs||0)>0).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
 if(cuffer)cuffer.cuffs--;
 const b=sim.buildings.find((B     )=>inB(B,u,.3));
 const C={id:u.id,u,el:E.key,at:sim.time,how:how||'held',b:b?b.id:null,cuffed:!!cuffer,odds:SOF.ident.prior/(1-SOF.ident.prior),belief:SOF.ident.prior,cues:[],lead:null,leave:true,asked:false,searched:false};
 u.sofCaptive=C;X.captives.push(C);SOF.stats.captives++;
 u.intent='In our hands: flex-cuffed';
 return C;
}
/* Whose hands he is in now: the escort leads him, a pace in front (hunters.js huntOut), and into the aircraft with him. */
function leadBy(sim     ,C     ,v     ){C.lead=v?v.id:null;C.leave=false;C.u.hooded=true;C.u.intent='Bound and hooded, led by '+(v?nameOf(sim,v):'nobody');if(!sim.sof.lead.includes(C.id))sim.sof.lead.push(C.id);}

/* What our men heard, saw and said since the last run, into the traffic (Life's sound memories of our men, our men's first
   sight of a man, the controller's sentences). */
function intake(sim     ,plan     ){
 const X=sim.sof,now=sim.time,Rn=plan.run;
 const elOf=(u     )=>Object.values     (plan.el).find(E=>E.men.includes(u.id))||null;
 if(sim.lifeHeard){
  const heard=sim.lifeHeard(null,X.heardAt+.001);
  const seen=new Set();
  for(const h of heard){
   const u=sim.unitById(h.by);if(!u)continue;const E     =elOf(u);if(!E)continue;
   const d=dist(u,h);
   Rn.heard.push({el:E.key,kind:h.kind,x:h.x,y:h.y,t:h.t,d});
   if(h.kind==='siren'||h.kind==='bell')Rn.alarmHeard=Rn.alarmHeard||Math.round(h.t);
   /* said once a minute an element, a kind and a direction (a near one, once whichever way); a dog only when it is close
      (they bark at nothing all night); not our own charge on the door */
   if(h.kind==='bark'&&d>40)continue;
   /* a burst from one of our own aircraft's door guns is ours, whoever else hears it */
   if((h.kind==='mg'||h.kind==='rifle')&&(sim.rotors||[]).some((r     )=>r.team===0&&r.state!=='GONE'&&Math.hypot(r.x-h.x,r.y-h.y)<45))continue;
   /* our own charge on the door and our own grenades in the house are ours, whatever the town makes of them */
   if(Rn.actionAt!=null&&(h.kind==='blast'||h.kind==='breach'||h.kind==='door'||h.kind==='glass')&&plan.objective.b!=null&&inB(sim.buildings[plan.objective.b],h,25))continue;
   const k=E.key+':'+h.kind+':'+(d<60?'near':compass(u,h));if(seen.has(k)||Rn.heardKeys[k]>now-(h.kind==='bark'?90:60))continue;seen.add(k);Rn.heardKeys[k]=now;
   tell(sim,E.name+'\'s '+nameOf(sim,u),h.what+' heard to the '+compass(u,h)+', about '+Math.round(dist(u,h))+' m',now-h.t,'heard');
  }
  if(Rn.heard.length>200)Rn.heard.splice(0,Rn.heard.length-200);
  X.heardAt=now;
 }
 /* first sight of a man, an element's in one line a turn: "three soldiers, the nearest 236 m north-east" */
 const N=['','a','two','three','four','five','six','seven','eight','nine'];
 for(const E of Object.values     (plan.el)){
  const got=new Map();let by=null;
  for(const u of upOf(sim,E))for(const id of sees(u)){
   if(X.seenIds[id])continue;const v=sim.unitById(id);if(!v||v.team===u.team)continue;
   X.seenIds[id]=now;by=by||u;
   const what=v.civilian?'townsman':v.weapon==='MG'?'machine-gunner':'soldier',d=dist(u,v),g=got.get(what);
   if(!g)got.set(what,{n:1,d,dir:compass(u,v),asleep:!!(v.lifeState&&v.lifeState.sleep)});
   else{g.n++;if(d<g.d){g.d=d;g.dir=compass(u,v);}}
  }
  for(const [what,g] of got)tell(sim,E.name+'\'s '+nameOf(sim,by),(g.n===1?'a '+what+' ':(N[g.n]||g.n)+' '+(what==='townsman'?'townsmen':what+'s')+', the nearest ')+Math.round(g.d)+' m '+g.dir+(g.asleep?', asleep':''),0,'seen');
 }
 const J=sim.jtac;
 /* the controller's sentences since the last turn, by their numbers (jtac.js keeps the last 400: read by their places in the
    list, every sentence after the 400th was missed, the list shifting under the place last read) */
 if(J&&J.events&&J.events.length){
  let i=J.events.length;while(i>0&&(J.events[i-1].n??0)>X.jtacN)i--;
  for(;i<J.events.length;i++){const e=J.events[i];if(e.side==='ours')tell(sim,'the controller',String(e.text).replace(/\.$/,''),now-e.t,'air');}
  X.jtacN=J.said??0;
 }
}

/* ---- the run's pieces ---- */
function startRun(sim     ,plan     ){
 const X=sim.sof;X.plan=plan;
 const Rn={phase:'H-',since:sim.time,heard:[],heardKeys:{},compromised:null,callout:null,second:null,exfilAt:null,doneAt:null,
  captive:null,lifted:{},calledIn:false,lz:null,pickup:[],airDown:{},warned:{}};
 plan.run=Rn;
 /* covert from the start: hold fire, the concealment model on (extraction.js covertUnits counts covertWork) */
 sim.covertWork=(sim.covertWork||0)+1;
 for(const E of Object.values(plan.el))setCovert(sim,E,true);
 /* the CCP is where our casualties are carried */
 if(plan.ccp)for(const E of Object.values(plan.el))for(const u of menOf(sim,E))u.aidPostOverride={x:plan.ccp.x,y:plan.ccp.y};
 /* the controller: his set and strobe, and the armed helicopters' fire on what threatens the blocks and the assault */
 for(const E of Object.values     (plan.el))if(E.role==='control'&&sim.jtacTake){const c=leaderOf(sim,E)||menOf(sim,E)[0];
  if(c){E.ctl=c.id;sim.jtacTake(c,plan.dap.length?{auto:{protect:plan.blocks.map((b     )=>({x:b.x,y:b.y})).concat(plan.breach?[plan.breach.stage]:[]),reach:400,every:4}}:null);}}
 for(const id of plan.dap){const g=sim.rotorById(id);if(g){if(sim.jtacTight)sim.jtacTight(g);const at=plan.objective.at,r=Math.min(480,at.x-40,sim.map.w-at.x-40,at.y-40,sim.map.h-at.y-40);if(r>150&&sim.rotorOrbit)sim.rotorOrbit(g,at,r,90,1);}}
 tell(sim,'the commander','the plan: by '+plan.insertion+'; '+(plan.breach?'in by '+plan.breach.door.label:'no door read')+'; out from '+(plan.exfil.key||'where we came in'),0,'plan');
 return Rn;
}
/* The insertion: the aircraft fly their ways in to land or rope; the boats drift to the landing (dropped first by the SOC-R
   if it has them in tow). */
function insert(sim     ,plan     ){
 const Rn=plan.run;
 const after={route:[{x:plan.hold.x,y:plan.hold.y}],then:'hold',opts:{hold:{x:plan.hold.x,y:plan.hold.y,r:plan.hold.r}}};
 for(const L of plan.lifts){
  const h=sim.rotorById(L.aircraft);if(!h||Rn.lifted[L.aircraft])continue;
  Rn.lifted[L.aircraft]='in';L.after=after;
  /* rotorFly refuses an aircraft that is down, falling or gone (rotors.ts): it carries nobody in */
  const ok=L.mode==='land'?sim.rotorFly(h,L.route.slice(),'land',{lz:{x:L.x,y:L.y},unload:true,task:'insert'}):sim.rotorFly(h,L.route.slice(),'hold',{hold:{x:L.x,y:L.y,r:60},task:'insert'});
  if(L.mode!=='land')L.ropeAt=null;
  if(ok===false){Rn.lifted[L.aircraft]='lost';tell(sim,'the commander',L.callsign+' cannot fly the insertion: it is '+String(h.state).toLowerCase(),0,'air');}
 }
 if(plan.insertion==='water'){
  const soc=plan.socr?sim.rcById(plan.socr):null;
  for(const B of plan.boats){
   const c=sim.rcById(B.craft);if(!c||Rn.lifted[B.craft])continue;
   Rn.lifted[B.craft]='in';
   if(soc&&c.towedBy===soc.id){B.leg='tow';continue;}
   /* an empty boat waits at the drop-off, for the way out */
   if(!B.elements.length){spare(sim,plan,B,c);continue;}
   drift(sim,plan,B,c);
  }
  if(soc&&!Rn.lifted[soc.id]){Rn.lifted[soc.id]='in';if(plan.dropoff)sim.rcTo(soc,plan.dropoff,{throttle:'half'});}
 }
}
function airStep(sim     ,plan     ){
 const Rn=plan.run;
 for(const L of plan.lifts){
  const h=sim.rotorById(L.aircraft);if(!h||Rn.lifted[L.aircraft]!=='in')continue;
  /* the ropes when it comes to its point */
  if(L.mode==='rope'&&L.ropeAt==null&&(h.state==='HOLDING'||h.state==='ENROUTE'&&dist(h,L)<260)&&h.men.length){
   if(sim.rotorRope&&sim.rotorRope(h,{at:{x:L.x,y:L.y},height:SOF.rope.height,after:L.after})){L.ropeAt=sim.time;tell(sim,L.callsign,h.rope&&h.rope.method==='rappel'?'in the hover: too high for the ropes, rappel lines out':'in the hover: ropes out',0,'air');}
   else{const sp=sim.rotorSpot?sim.rotorSpot({x:L.x,y:L.y},h.type,150):null;
    if(sp&&sim.rotorFly(h,[{x:sp.x,y:sp.y}],'land',{lz:sp,unload:true,task:'insert'})!==false){L.mode='land';L.x=Math.round(sp.x);L.y=Math.round(sp.y);tell(sim,L.callsign,'the ropes will not reach: landing at '+L.x+', '+L.y,0,'air');}}
  }
  if(L.mode==='rope'&&L.ropeAt!=null&&!h.men.length&&(!h.rope||h.rope.state==='DONE'||h.rope.state==='CLEAR'))Rn.lifted[L.aircraft]='out';
  /* landed and empty: away to the hold */
  if(L.mode==='land'&&h.state==='LANDED'&&!h.men.length){
   Rn.lifted[L.aircraft]='out';sim.rotorLift(h,L.after.route,'hold',L.after.opts);tell(sim,L.callsign,'empty, lifting to the hold',0,'air');
  }
 }
}
/* A boat with nobody to put ashore waits for the way out with her bow on the bank by the drop-off: held off in the stream
   she would want her engine against the current, and the engine is heard. */
function spare(sim     ,plan     ,B     ,c     ){
 B.leg='spare';if(!plan.dropoff)return;
 const near=(sim.rcLandings?sim.rcLandings({x0:plan.dropoff.x-120,y0:plan.dropoff.y-120,x1:plan.dropoff.x+120,y1:plan.dropoff.y+120}):[])
  .filter((L     )=>L.kind==='bank'||L.kind==='beach').sort((a     ,b     )=>dist(a,plan.dropoff)-dist(b,plan.dropoff))[0];
 if(near)sim.rcLand(c,near,{throttle:'paddle'});else sim.rcHold(c,plan.dropoff,{throttle:'idle'});
}
/* A boat down its drift: each waypoint with the current, engines off, a stroke of the paddles to hold the line; the last,
   off the landing, paddled. */
function drift(sim     ,plan     ,B     ,c     ){
 B.wps=(plan.drift&&plan.drift.wps||[]).concat([plan.swim?plan.swim.entry:{x:plan.landing.wx,y:plan.landing.wy}]);B.wi=0;B.leg='drift';
 sim.rcTo(c,B.wps[0],{drift:true,paddleAt:B.wps.length>1?25:150});
}
function waterStep(sim     ,plan     ){
 const soc=plan.socr?sim.rcById(plan.socr):null;
 if(soc&&plan.dropoff&&soc.tows.length&&dist(soc,plan.dropoff)<45){
  for(const id of soc.tows.slice()){const c=sim.rcById(id);if(!c)continue;sim.rcCastOff(soc,c,{throttle:'drift'});
   const B=plan.boats.find((x     )=>x.craft===c.id);if(B&&B.elements.length)drift(sim,plan,B,c);else if(B)spare(sim,plan,B,c);}
  sim.rcHold(soc,plan.dropoff,{throttle:'idle'});
  tell(sim,soc.callsign,'boats cast off at the drop-off, '+plan.dropoff.up+' m above the landing',0,'boat');
 }
 for(const B of plan.boats){
  const c=sim.rcById(B.craft);if(!c||c.state==='SUNK')continue;
  if(B.leg==='drift'&&c.task&&c.task.kind==='to'&&c.task.done){
   B.wi++;
   if(B.wi<B.wps.length)sim.rcTo(c,B.wps[B.wi],{drift:true,paddleAt:B.wi===B.wps.length-1?150:25});
   else if(plan.swim){B.leg='swim';const n=sim.rcLandMen(c,{who:plan.swim.men.filter((id     )=>c.seats.some((q     )=>q.id===id)),into:'water',reason:'Over the side for the barge'});tell(sim,c.callsign+'\'s coxswain',n+' swimmers over the side, '+plan.swim.up+' m above her',0,'boat');}
   else{B.leg='land';sim.rcLand(c,plan._landing,{unload:true,throttle:'paddle'});tell(sim,c.callsign+'\'s coxswain','paddling in to the '+plan.landing.kind,0,'boat');}
  }
  /* the swimmers away: down past her by the plan's way off her side (straight down to the pickup the current took them
     along her side eight metres off it, under her watchman and the quay's post), drifting, a stroke of the paddles to hold
     the line; at the pickup the paddles hold them against the current until the swimmers are in */
  if(B.leg==='swim'&&!c.unload&&!c.seats.some((s     )=>s.id!=null&&plan.swim.men.includes(s.id))&&plan.swim.exfil==='island'){
   B.leg='away';c.sofAway=sim.time;sim.rcTo(c,plan.dropoff||{x:c.x,y:6},{throttle:'slow'});tell(sim,c.callsign+'\'s coxswain','swimmers away: back up the river; they go out across the far bank',0,'boat');}
  if(B.leg==='swim'&&!c.unload&&!c.seats.some((s     )=>s.id!=null&&plan.swim.men.includes(s.id))){
   B.leg='below';B.wps=(plan.swim.below||[]).concat([plan.swim.pickup]);B.wi=0;sim.rcTo(c,B.wps[0],{drift:true,paddleAt:25});}
  if(B.leg==='below'&&c.task&&c.task.kind==='to'&&c.task.done){
   B.wi++;
   if(B.wi<B.wps.length)sim.rcTo(c,B.wps[B.wi],{drift:true,paddleAt:B.wi===B.wps.length-1?60:25});
   else{B.leg='wait';sim.rcHold(c,plan.swim.pickup,{throttle:'paddle'});tell(sim,c.callsign+'\'s coxswain','waiting below her for the swimmers, the paddles holding us',0,'boat');}
  }
  if(B.leg==='land'&&(c.state==='BEACHED'||c.state==='ALONGSIDE')&&!c.unload&&!c.seats.some((s     )=>s.id!=null&&s.role==='pax')){
   /* the boat keeper holds her bow on the bank: lying off in this current would take the engine, and the engine is heard */
   B.leg='wait';tell(sim,c.callsign+'\'s coxswain','men ashore; the boat kept on the bank',0,'boat');}
 }
}

/* Compromise, as the elements know it: one of them shot at or hit; shots, a challenge or the alarm heard close; a man of
   theirs seen with his rifle on one of ours. */
function compromised(sim     ,plan     ){
 const Rn=plan.run,now=sim.time,C=SOF.compromise;
 for(const E of Object.values     (plan.el)){
  /* a call-out's blocks fight whatever comes up the road: that is their job, not the house knowing */
  if(plan.act==='callout'&&E.role!=='assault'&&E.role!=='support'&&E.role!=='security')continue;
  for(const u of menOf(sim,E))if(u.lastHit&&now-u.lastHit.time<C.shot&&u.lastHit.time>=plan.H)return{by:E,why:nameOf(sim,u)+' is hit'};
  for(const u of upOf(sim,E)){
   if((u.suppression||0)>.35)return{by:E,why:'rounds cracking past '+nameOf(sim,u)};
   for(const id of u.seen||[]){const v=sim.unitById(id);if(v&&v.alive&&!v.civilian&&v.aimTarget!=null&&E.men.includes(v.aimTarget)&&dist(u,v)<200)return{by:E,why:'a man of theirs has his rifle on '+nameOf(sim,sim.unitById(v.aimTarget))};}
  }
 }
 /* a call-out comes by helicopter and is heard by the whole town: the alarm is no news to it; what changes it is fire at the
    house's cordon or from the house */
 const callout=plan.act==='callout',house=plan.objective.at;
 for(const h of Rn.heard){
  if(now-h.t>3)continue;
  if(callout&&dist(h,house)>SOF.compromise.house)continue;
  if((h.kind==='rifle'||h.kind==='mg'||h.kind==='pistol')&&h.d<C.heard*3)return{by:plan.el[h.el],why:'shots close'};
  if(callout)continue;
  if(h.kind==='shout'&&h.d<C.heard)return{by:plan.el[h.el],why:'a shout close by'};
  if(h.kind==='siren'||h.kind==='bell')return{by:plan.el[h.el],why:'the alarm'};
 }
 return null;
}
/* A witness: a townsman one of our men can see, near, facing him. The leader holds him if he has men to spare (four left to
   do the job, and two to take him) and more of the job left than the man would be missed for, and is not a cautious man;
   otherwise he lets him go (mode-trades.js tradesKeeperSeen, generalised: let go, he tells; held, he is missed). */
function witnesses(sim     ,plan     ){
 const X=sim.sof,W     =SOF.witness;
 for(const E of Object.values     (plan.el)){
  if(!['MOVE','STAGE','CORDON','CALLOUT','SET','WATCH'].includes(E.phase))continue;
  const men=upOf(sim,E);if(!men.length)continue;
  /* only while the element is still unseen: once it has gone loud, nobody stops to hold a townsman */
  if(!men.some((u     )=>u.covert&&!u.exposed))continue;
  for(const u of men)for(const id of sees(u)){
   const v=sim.unitById(id);if(!v||!v.alive||!v.civilian||v.pw||v.sofCaptive||X.witnesses.some((w     )=>w.id===v.id))continue;
   const d=dist(u,v);if(d>W.near)continue;
   const face=v.angle!=null?v.angle:v.facing||0,to=DM.atan2(u.y-v.y,u.x-v.x),off=Math.abs(DM.atan2(DM.sin(to-face),DM.cos(to-face)));
   if(off>W.look*Math.PI/2)continue;
   const lead=leaderOf(sim,E),caution=(sim.ensurePerson&&lead?sim.ensurePerson(lead)?.traits?.caution:null)??.5;
   const role=v.lifeState&&v.lifeState.role,missed=W.missed[role]||W.missed.default;
   const left=Math.max(0,(plan.dark||1800)-(sim.time-plan.H));
   const spare=men.length-W.men>=2,enough=left>missed*.5;
   const hold=spare&&enough&&caution<W.caution;
   const rec     ={id:v.id,el:E.key,at:Math.round(sim.time),d:Math.round(d),choice:hold?'hold':'release',caution:r1(caution),men:men.length,missed,left:Math.round(left),
    why:hold?'men to spare, '+Math.round(left/60)+' min of the job left against '+Math.round(missed/60)+' before he is missed':
     !spare?'too few men to watch him and do the job':!enough?'he would be missed before the job is done':'a cautious leader'};
   X.witnesses.push(rec);SOF.stats.witnesses++;
   if(hold){
    SOF.stats.held++;
    const takers=men.filter((m     )=>m!==lead).sort((a     ,b     )=>dist(a,v)-dist(b,v)).slice(0,2);
    rec.takers=takers.map((m     )=>m.id);
    for(const m of takers){m.sofTaking=v.id;if(sim.assignTactical)sim.assignTactical(m,{x:v.x,y:v.y},'Taking the townsman: hands on, quietly');}
    tell(sim,E.name+'\'s '+nameOf(sim,lead),'a townsman has seen us at '+Math.round(d)+' m: we hold him ('+rec.why+')',0,'witness');
   }else{
    SOF.stats.released++;
    tell(sim,E.name+'\'s '+nameOf(sim,lead),'a townsman has seen us at '+Math.round(d)+' m: we let him go ('+rec.why+')',0,'witness');
   }
  }
 }
 /* the takers on him: within arm's reach, he is held */
 for(const w of X.witnesses){
  if(w.choice!=='hold'||w.taken!=null)continue;
  const v=sim.unitById(w.id),E=plan.el[w.el];if(!v||!E||v.dead){w.taken='gone';continue;}
  const takers=(w.takers||[]).map((id     )=>sim.unitById(id)).filter((m     )=>m&&m.alive);
  if(!takers.length){w.taken='nobody';continue;}
  if(takers.some((m     )=>dist(m,v)<1.8)){
   const C     =claim(sim,plan,E,v,'held');w.taken=C?Math.round(sim.time):'failed';
   if(C){C.witness=true;leadBy(sim,C,takers[0]);for(const m of takers)m.sofTaking=null;tell(sim,E.name,'the townsman is held, flex-cuffed and gagged; he will be missed in about '+Math.round(w.missed/60)+' min',0,'witness');}
  }else for(const m of takers)if(sim.assignTactical&&!(m.path&&m.path.length))sim.assignTactical(m,{x:v.x,y:v.y},'Taking the townsman');
 }
}

/* The household of the house: the people Life keeps in it, made men at their beds once the assault is inside (Life makes a
   townsman a man only at his door; a house we clear is a house whose people we meet). */
function meetHousehold(sim     ,plan     ,b     ){
 const L=sim.life;if(!L||!sim.lifeSend||b==null)return;
 const B=sim.buildings[b];if(!B)return;
 for(const p of L.people){
  if(p.b!==b)continue;
  const u=p.u!=null?sim.unitById(p.u):null;
  if(u&&!(u.lifeState&&u.lifeState.parked))continue;
  if(p.state!=='asleep'&&p.state!=='awake'&&p.state!=='asleep-unit')continue;
  sim.lifeSend(p,p.bed||{x:B.x,y:B.y},'strangers in the house','walk');
 }
}

/* ---- the assault through its phases ---- */
function assaultStep(sim     ,plan     ,E     ){
 const Rn=plan.run,men=upOf(sim,E),B=plan.breach,b=plan.objective.b!=null?sim.buildings[plan.objective.b]:null;
 switch(E.phase){
  case 'MOVE':{
   if(follow(sim,E,plan.route&&plan.route.points,B?B.stage:plan.objective.at,{pace:'walk',label:'the way in',covert:true},'In by the dead ground')){
    E.phase=plan.act==='callout'?'CORDON':'STAGE';E.since=sim.time;E.goingSince=null;
    tell(sim,E.name,'formed up by '+(B?B.door.label:'the house'),0,'report');
   }
   break;
  }
  case 'STAGE':{
   task(sim,E,'DEFEND',B?B.stage:plan.objective.at,{face:B?B.door:plan.objective.at,reason:'Formed up by '+(B?B.door.label:'the house')+': waiting on the support'});
   const sup=Object.values     (plan.el).filter(x=>x.role==='support'&&upOf(sim,x).length);
   if(!sup.length||sup.every((x     )=>x.phase==='SET')||sim.time-E.since>60)go(sim,plan,E,sup.length?'the support set':'formed up');
   break;
  }
  case 'CORDON':{
   task(sim,E,'DEFEND',B?B.stage:plan.objective.at,{face:B?B.door:plan.objective.at,reason:'On the door while the cordon goes round'});
   const cor=Object.values     (plan.el).filter(x=>(x.role==='support'||x.role==='security')&&upOf(sim,x).length);
   if(!cor.length||cor.every((x     )=>x.phase==='SET')||sim.time-E.since>90){
    E.phase='CALLOUT';E.since=sim.time;
    Rn.callout={at:sim.time,calls:0,next:sim.time,answered:{},out:[],ran:[],wait:lerp(SOF.callout.wait[0],SOF.callout.wait[1],hash(sim.seed|0,plan.id.length,77))};
    tell(sim,E.name,'cordon set: calling them out',0,'report');
   }
   break;
  }
  case 'CALLOUT':callout(sim,plan,E);break;
  case 'ASSAULT':{
   if(b)task(sim,E,'CLEAR',{x:b.x,y:b.y},{building:b.id,objectiveId:'sof:'+plan.id+':'+b.id,reason:'Clearing the house for '+(plan.objective.target&&plan.objective.target.name||'the man')});
   else task(sim,E,'ATTACK',plan.objective.at,{reason:'For the man'});
   if(b&&men.some((u     )=>inB(b,u,.2)))meetHousehold(sim,plan,b.id);
   takeHousehold(sim,plan,E,b);
   const sec=sim.sectionAI&&sim.sectionAI[E.key],Q=sec&&sec.cqc;
   const clear=Q?(Q.done&&!Q.failed):sec&&E.task&&sec.task&&sec.task.id===E.task.id&&/CLEAR|ON OBJECTIVE/.test(sec.status||'')&&sim.time-E.since>20;
   /* held up in the house (a room there is no way into from what is held: cqc.js's stall), or as long as a house this size
      takes (EST five minutes), the leader calls it: the search of what is held */
   if(sec&&/HELD UP/.test(sec.status||'')){if(E.heldSince==null)E.heldSince=sim.time;}else E.heldSince=null;
   const stuck=E.heldSince!=null&&sim.time-E.heldSince>SOF.clearing.held||sim.time-E.since>SOF.clearing.most;
   /* the man in our hands, and sure of him: the clearing is done with; the search for his book is short */
   const him=Rn.captive!=null&&(()=>{const u=sim.unitById(Rn.captive);return u&&u.sofCaptive&&u.sofCaptive.el===E.key&&u.sofCaptive.belief>=SOF.ident.sure;})();
   if(clear||stuck||him){E.phase='SECURE';E.since=sim.time;
    E.searchFor=him?SOF.search[0]*.5:lerp(SOF.search[0],SOF.search[1],hash(sim.seed|0,E.key.length,91));
    tell(sim,E.name,(clear?'building clear':him?'we have him':'held up in the house: holding what we have')+': searching',0,'report');}
   else if(Q&&Q.failed&&!E.failedAt){E.failedAt=sim.time;tell(sim,E.name,'the clearing has failed: holding at the door',0,'report');}
   break;
  }
  case 'SECURE':secure(sim,plan,E);break;
 }
}
/* The swimmers (THE BARGE): each to his charge point on her river side under water on his rebreather, the charge on, then down
   with the current to the boats below her, which take them in; the boats away once every swimmer is in. */
function swimStep(sim     ,plan     ){
 const Rn=plan.run,W=plan.swim,K=Rn.swim||(Rn.swim={placed:[],in:0});
 const swimmers=W.men.map((id     )=>sim.unitById(id)).filter((u     )=>u&&!u.dead);
 for(const u of swimmers){
  if(u.aboardHost||!u.swimmer)continue;
  /* his charge point is his for the night, by his place in the plan's list: counted over the men in the water, the second
     man was given the first man's point once the first was back aboard */
  const Sw=u.swimmer,mine=W.charges[W.men.indexOf(u.id)%W.charges.length];
  if(u.sofSwim==null){u.sofSwim='to';sim.coldSwimTo(u,mine,{charge:W.kg,under:true,why:'to the barge'});continue;}
  /* at his point when he is at it: cold.js's `arrived` is his arriving wherever he was last sent (a boat's side, the
     SOC-R's), and taken for this it would have put his charge on her from four hundred metres */
  if(u.sofSwim==='to'&&dist(u,mine)<SOF.swim.reach){
   const ch=sim.hullCharge?sim.hullCharge(W.hull,mine,W.delay,W.kg,{by:u,depth:W.depth}):null;
   Sw.charge=0;u.sofSwim='back';K.placed.push({by:u.id,t:Math.round(sim.time),at:{x:mine.x,y:mine.y},charge:ch?ch.id:null,depth:ch?r1(ch.depth):null});
   tell(sim,'a swimmer',(ch?'charge on, '+W.kg+' kg, '+r1(ch.depth)+' m down, '+Math.round(W.delay/60)+' minutes':'cannot get the charge on')+(W.exfil==='island'?': on to the far bank':': back to the boats'),0,'swim');
   /* back under, as he came (a man on a rebreather; cold.js keeps an open-circuit man at the surface): to the boats below
      her, or on across the stream to the far bank */
   if(W.exfil==='island'){u.sofSwim='isle';sim.coldSwimTo(u,W.isle.shore,{why:'the far bank',under:true});}
   else sim.coldSwimTo(u,W.pickup,{why:'back to the boats',under:true});
  }
 }
 if(W.exfil==='island')islandWalk(sim,plan,swimmers);
 /* the boats below her take in whoever reaches them */
 for(const B of plan.boats){
  const c=sim.rcById(B.craft);if(!c||c.state==='SUNK'||B.leg!=='below'&&B.leg!=='wait')continue;
  const near=swimmers.filter((u     )=>!u.aboardHost&&u.sofSwim==='back'&&!u.rcBoard&&dist(u,c)<40);
  if(near.length)sim.rcEmbark(c,near);
  const out=swimmers.filter((u     )=>!u.aboardHost&&!u.incapacitated);
  if(!out.length&&!c.sofAway&&(K.placed.length||Rn.exfilAt!=null)){c.sofAway=sim.time;B.leg='away';sim.rcTo(c,plan.dropoff||{x:c.x,y:6},{throttle:'slow'});tell(sim,c.callsign+'\'s coxswain','every swimmer in: away up the river',0,'boat');}
 }
 if(Rn.exfilAt==null&&K.placed.length>=Math.min(W.charges.length,swimmers.length)&&swimmers.length){Rn.exfilAt=sim.time;Rn.phase='EXFIL';tell(sim,'the commander','charges on: out',0,'order');}
}
/* Compromised on a swim (THE BARGE): the SEALs' break for the water is a break off up the river in their boats. With a
   swimmer in the water, or the boats near enough to put them in, the job goes on (a swimmer under is not seen, and she does
   not move); further out the boats turn back up the river at half throttle, and the swimmers stand down in them (the swim
   sends a swimmer in the water to his point whatever has happened since). */
function swimCompromised(sim     ,plan     ){
 const W=plan.swim,Rn=plan.run,C=Rn.compromised;
 const wet=W.men.some((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&!u.aboardHost&&u.swimmer;});
 const boats=plan.boats.map((B     )=>({B,c:sim.rcById(B.craft)})).filter((x     )=>x.c&&x.c.state!=='SUNK'&&x.c.state!=='GONE');
 const d=boats.length?Math.min(...boats.map((x     )=>dist(x.c,W.entry))):Infinity;
 if(wet||d<SOF.compromise.swim){C.go=true;tell(sim,'the commander','compromised '+(wet?'with the swimmers in':Math.round(d)+' m from the swimmers\' entry')+': we carry on',0,'order');return;}
 C.go=false;Rn.aborted=Math.round(sim.time);Rn.exfilAt=sim.time;Rn.phase='EXFIL';
 for(const {B,c} of boats){B.leg='abort';B.goOut='half';c.sofAway=sim.time;sim.rcTo(c,plan.dropoff||{x:c.x,y:6},{throttle:'half'});}
 for(const id of W.men){const u=sim.unitById(id);if(u&&u.sofSwim==null)u.sofSwim='stood down';}
 tell(sim,'the commander','compromised '+Math.round(d)+' m short of the swimmers\' entry: back up the river',0,'order');
}
/* The swimmers ashore on the far bank walk out across it, each his own way (they come ashore apart), turning point by
   turning point of the plan's walk, to the map's edge beyond, where our own craft wait off it: out. The walk is theirs, not
   their boats' section's (the rest of it is in the boats, away up the river), so each is walked as an operator is, his path
   given him (manual). */
function islandWalk(sim     ,plan     ,swimmers     ){
 const W=plan.swim,I=W.isle,pts=I.walk.concat([I.edge]);
 for(const u of swimmers){
  if(u.dead||u.aboardHost||u.extractedOff)continue;
  if(u.sofSwim==='isle'&&!u.swimmer&&u.alive){u.sofSwim='walk';u.sofLeg=0;u.manual=true;u.manualUntil=Infinity;u.covert=true;u.roe='hold';u.roeOrder='hold';
   tell(sim,'a swimmer','ashore on the far bank: walking out to the main channel',0,'swim');}
  if(u.sofSwim!=='walk'||!u.alive)continue;
  if(dist(u,I.edge)<SOF.swim.edge){u.extractedOff=true;u.editorRemoved=true;u.alive=false;u.sofSwim='out';tell(sim,'a swimmer','at the main channel: out',0,'swim');continue;}
  while(u.sofLeg<pts.length-1&&dist(u,pts[u.sofLeg])<4)u.sofLeg++;
  const to=pts[u.sofLeg];
  if(!u.path||!u.path.length||!u.goal||dist(u.goal,to)>2){const g=sim.standable?sim.standable(to):to;u.goal=g;u.path=sim.pathTo?sim.pathTo(u,g)||[]:[g];u.paceOrder='walk';u.intent='Out across the far bank to the main channel';}
 }
}
/* In: loud now (the breach is the moment the house knows); free to fire; the clearing. */
function go(sim     ,plan     ,E     ,why     ){
 E.phase='ASSAULT';E.since=sim.time;
 for(const x of Object.values(plan.el))setCovert(sim,x,false);
 if(plan.run.phase!=='ACTION'){plan.run.phase='ACTION';plan.run.actionAt=sim.time;}
 tell(sim,E.name,'going in'+(why?': '+why:''),0,'order');
}
function callout(sim     ,plan     ,E     ){
 const Rn=plan.run,K=Rn.callout,B=plan.breach,b=plan.objective.b!=null?sim.buildings[plan.objective.b]:null,now=sim.time;
 if(!K||!b)return go(sim,plan,E,'no house to call out');
 task(sim,E,'DEFEND',B?B.stage:plan.objective.at,{face:B?B.door:plan.objective.at,reason:'Calling them out'});
 const men=upOf(sim,E);
 const speaker=men.find((u     )=>u.interpreter)||men.find((u     )=>sim.sofSpeaks&&sim.sofSpeaks(u,'ru')>=.7)||leaderOf(sim,E);
 const lang=speaker&&(speaker.interpreter||sim.sofSpeaks&&sim.sofSpeaks(speaker,'ru')>=.7)?1:SOF.question.gesture;
 if(speaker&&now>=K.next&&K.calls<4){
  K.calls++;K.next=now+SOF.callout.again;
  if(sim.soundEvent)sim.soundEvent('shout',speaker.x,speaker.y,{L1:SOF.callout.L1,by:speaker.id});
  tell(sim,E.name+'\'s '+(speaker.interpreter?'interpreter':nameOf(sim,speaker)),lang>=1?'"Come out, the house is surrounded" on the loudspeaker, in Russian':'"Come out!" on the loudspeaker, in English and by gesture',0,'callout');
 }
 /* the household: woken by now (a loudspeaker at its walls), each answers in his own time, understood only as well as he was
    told (without the language, a voice in the night means less) */
 const L=sim.life;
 if(L)for(const p of L.people){
  if(p.b!==b.id||K.answered[p.id])continue;
  if(now-K.at<(p.civ?8:5)+hash(sim.seed|0,p.id,79)*20)continue;
  const c=lang>=1||hash(sim.seed|0,p.id,81)<.5?answerCall(sim,plan,p):'STAY';
  K.answered[p.id]={c,t:Math.round(now)};
  if(c==='OUT'){
   const door=B?B.door:{x:b.x,y:b.y},F=B?{x:B.mouth.x-door.x,y:B.mouth.y-door.y}:{x:0,y:1},l=Math.hypot(F.x,F.y)||1;
   const to={x:door.x+F.x/l*SOF.callout.out,y:door.y+F.y/l*SOF.callout.out};
   /* he opens his own door to come out */
   const d=(b.doors||[]).find((q     )=>Math.abs(q.x-door.x)<.6&&Math.abs(q.y-door.y)<.6);
   const rec=d&&sim.leafOn?sim.leafOn(d):null;if(rec&&sim.openLeaf){if(sim.leafNoise)sim.leafNoise(rec,'open');sim.openLeaf(rec,'open',null);}
   const u=sim.lifeSend?sim.lifeSend(p,to,'called out: hands up','walk'):null;
   if(u){K.out.push(u.id);u.sofCalledOut=true;}
  }else if(c==='RUN'){
   const away={x:clamp(b.x+(b.x-(B?B.door.x:b.x))*4,4,sim.map.w-4),y:clamp(b.y+(b.y-(B?B.door.y:b.y))*4,4,sim.map.h-4)};
   const u=sim.lifeSend?sim.lifeSend(p,away,'running from the house','run'):null;
   if(u)K.ran.push(u.id);
  }
 }
 /* whoever comes out to the men at the door is taken there */
 for(const id of K.out){
  const u=sim.unitById(id);if(!u||u.sofCaptive||u.dead)continue;
  const by=men.find((m     )=>dist(m,u)<5);
  if(by){const C=claim(sim,plan,E,u,'called out');if(C)tell(sim,E.name,'one out with his hands up: flex-cuffed at the door',0,'callout');}
 }
 /* a man seen running from it, the commander perhaps: the hard knock, now */
 const ran=K.ran.some((id     )=>{const u=sim.unitById(id);return u&&u.alive&&Object.values(plan.el).some(x=>upOf(sim,x).some((m     )=>(m.seen||[]).includes(id)));});
 const have=sim.sof.captives.some((C     )=>C.el===E.key&&C.belief>=SOF.ident.sure);
 if(have){E.phase='SECURE';E.since=now;E.searchFor=SOF.search[0];tell(sim,E.name,'we have him from the call-out: searching the house',0,'report');return;}
 if(ran)return go(sim,plan,E,'a man is running from the house: the hard knock');
 if(now-K.at>K.wait)return go(sim,plan,E,'nobody we want has come out: the hard knock');
}
/* Everybody in the house is taken: hands tied, sat down where he is (the household is left so at the end, to be found in the
   morning); the man we came for is taken out. A man of theirs on his feet with a rifle is the clearing's, not ours to cuff. */
function takeHousehold(sim     ,plan     ,E     ,b     ){
 if(!b)return;
 const men=upOf(sim,E);
 for(const v of sim.units){
  if(v.team===E.team||v.dead||v.sofCaptive||v.editorRemoved)continue;
  const hands=!!(v.pw&&v.custody===0);
  if(!(inB(b,v,.2)||hands&&inB(b,v,25)))continue;
  if(!hands&&!(v.civilian||v.incapacitated))continue;
  const by=men.find((m     )=>dist(m,v)<4);if(!by&&!hands)continue;
  claim(sim,plan,E,v,hands?v.pw.how:'taken in the house');
 }
 /* a man down in the yard (shot going out of a window or a back door) is the house's too: found by whoever can see him
    from close by; and the dead, as they are found: a raid that has killed in the house must still say whom, and how sure */
 const X=sim.sof,eye=(v     )=>men.some((m     )=>dist(m,v)<4||dist(m,v)<15&&RT.clear(sim,{x:m.x,y:m.y,z:(m.z||0)+1.5},{x:v.x,y:v.y,z:(v.z||0)+.3}));
 for(const v of sim.units){
  if(v.team===E.team||v.dead||!v.incapacitated||v.sofCaptive||v.pw||v.editorRemoved||inB(b,v,.2)||!inB(b,v,10)||!eye(v))continue;
  claim(sim,plan,E,v,'down by the house');
 }
 for(const v of sim.units){
  if(v.team===E.team||!v.dead||v.sofDead||v.sofCaptive||v.editorRemoved||!inB(b,v,10)||!eye(v))continue;
  const C={id:v.id,u:v,el:E.key,at:sim.time,how:'dead in the house',b:b.id,odds:SOF.ident.prior/(1-SOF.ident.prior),belief:SOF.ident.prior,cues:[],dead:true,searched:false};
  v.sofDead=C;(X.dead||(X.dead=[])).push(C);
 }
}
/* The house cleared: the search (his papers, the book), each man in our hands identified as well as we can, the household
   asked where he is; then out, or a second objective. */
function secure(sim     ,plan     ,E     ){
 const Rn=plan.run,now=sim.time,X=sim.sof,b=plan.objective.b!=null?sim.buildings[plan.objective.b]:null;
 task(sim,E,'DEFEND',b?{x:b.x,y:b.y}:plan.objective.at,{reason:'Searching the house',allRound:true});
 takeHousehold(sim,plan,E,b);
 const mine=X.captives.filter((C     )=>C.el===E.key&&!C.u.dead&&!C.witness);
 const men=upOf(sim,E),interp=men.find((u     )=>u.interpreter)||men.find((u     )=>sim.sofSpeaks&&sim.sofSpeaks(u,'ru')>=.7)||null;
 /* the house searched: halfway through, his room gives up what it has (his uniform, his identity card, the book), which
    speaks for the man taken in it */
 const dead=(X.dead||[]).filter((C     )=>C.el===E.key);
 if(!E.housed&&now-E.since>E.searchFor*.5){E.housed=true;for(const C of mine.concat(dead))if(C.b!=null&&C.b===plan.objective.b)cue(sim,plan,C,'documents in the house',SOF.ident.house.hit,SOF.ident.house.false,4);}
 /* everyone in our hands looked at, searched and asked (identify) before we decide anything: the household and the men
    taken or killed in the house while it is searched. A man of theirs killed or taken by the house after that, in the
    fight round it, is searched if there is time and never holds the raid there (each one began the wait again, so with
    the garrison coming at the house the search need never end) */
 const due=(C     )=>!C.searched&&C.at<=E.since+E.searchFor;
 if(now-E.since<E.searchFor||mine.some(due)||dead.some(due))return;
 if(Rn.captive!=null){exfil(sim,plan,'the man in our hands');return;}
 /* killed in the house: who, as sure as the photograph, his pockets and his room make us; his face and his papers come with us */
 const k=dead.filter((C     )=>C.belief>=SOF.ident.sure).sort((a     ,c     )=>c.belief-a.belief)[0];
 if(k){
  Rn.killed={id:k.id,belief:Math.round(k.belief*100)/100,cues:k.cues.map((c     )=>c.kind+(c.yes?' yes':' no')).join(', ')};
  tell(sim,E.name,'he is dead in the house: '+Math.round(k.belief*100)+'% sure ('+Rn.killed.cues+'); his photograph and his papers come with us',0,'ident');
  exfil(sim,plan,'the man dead in the house');return;
 }
 /* the objective empty: ask the household where he is */
 if(!E.asked){
  E.asked=true;
  const L=sim.life,T=plan.objective.target,tp=L&&T&&T.key?L.people.find((p     )=>p.key===T.key):null;
  const places=plan.places.concat(plan.objective.second?[plan.objective.second]:[]);
  let said=null;
  for(const C of mine){
   const p=L&&C.u.lifeState?L.people[C.u.lifeState.pid]:null;
   const nerve=p?p.nerve:.5,tellP=lerp(SOF.question.tell[1],SOF.question.tell[0],nerve)*(interp?1:SOF.question.gesture);
   if(hash(sim.seed|0,C.u.id,plan.id.length*13,5)>=tellP)continue;
   /* what he knows: where the man went, as near as he can name a place */
   const tu=tp&&tp.u!=null?sim.unitById(tp.u):null;
   const truth=tu&&!tu.dead&&!(b&&inB(b,tu,1))&&places.length?places.slice().sort((a     ,c     )=>dist(a,tu)-dist(c,tu))[0]:null;
   const lie=truth&&places.length>1&&hash(sim.seed|0,C.u.id,plan.id.length*17,6)<SOF.question.lie;
   said={by:C.u.id,where:truth?(lie?places.find((q     )=>q!==truth):truth):null,lie:!!lie,with:interp?'the interpreter':'gesture'};
   break;
  }
  E.told=said;
  if(said&&said.where)tell(sim,E.name+'\'s '+(interp?'interpreter':'leader'),'the household says he went to '+said.where.label,0,'question');
  else tell(sim,E.name,'he is not here'+(interp?'; nobody will say where he is':'; without the language, nothing more'),0,'question');
 }
 const S2=E.told&&E.told.where;
 const timeLeft=(plan.dark||0)-(now-plan.H);
 const need=S2?dist(S2,b||plan.objective.at)/1.2+600:Infinity;
 /* a second objective only while the night is still quiet as we know it (no alarm heard, not compromised), never a billet
    (a garrison is not a raid's second house), and with the dark to do it in */
 const loud=!!(Rn.compromised||Rn.alarmHeard),garrison=!!(S2&&S2.b!=null&&plan.billets.includes(S2.b));
 if(S2&&!Rn.second&&!loud&&!garrison&&timeLeft>need+600&&['delta','seal','ranger'].includes(plan.trade)){
  Rn.second={at:{x:S2.x,y:S2.y},b:S2.b,label:S2.label,from:Math.round(now),why:Math.round(timeLeft/60)+' min of dark left, the walk and the job '+Math.round(need/60)};
  second(sim,plan,E);
  return;
 }
 const why=!S2?'nowhere to go on to':garrison?S2.label+' is a garrison, not a second house':loud?'the alarm is up':'no time for '+S2.label;
 Rn.decided={empty:true,second:S2?S2.label:null,why};
 exfil(sim,plan,'the objective empty: '+why);
}
/* A second objective: read as the first was (the breach, the route), from where the assault stands. */
function second(sim     ,plan     ,E     ){
 const Rn=plan.run,S2=Rn.second,b=S2.b!=null?sim.buildings[S2.b]:buildingAt(sim,S2.at);
 const men=upOf(sim,E);
 tell(sim,'the commander','on to '+S2.label+': '+Math.round(dist(men.length?centroid(men):plan.objective.at,S2.at))+' m; '+S2.why,0,'order');
 const R=plan.R;
 if(b){R.objB=b;R.L=lightsOf(sim,R.B);R.E=eyesFor(sim,R,[]);R.cache=new Map();R.air=new Map();R.skipB.add(b.id);
  plan.breach=breachRead(sim,R,b,{},plan.trade,KIT_OF(plan.trade));plan.objective={...plan.objective,at:{x:Math.round(b.x),y:Math.round(b.y)},b:b.id,label:S2.label};}
 else{plan.breach=null;plan.objective={...plan.objective,at:pt(S2.at),b:null,label:S2.label};}
 const from=men.length?centroid(men):plan.objective.at;
 plan.route=wayRead(sim,freshEyes(sim,plan),from,plan.breach?plan.breach.stage:S2.at);
 E.phase='MOVE';E.leg=0;E.since=sim.time;E.goingSince=null;E.asked=false;E.told=null;
 setCovert(sim,E,true);
}
/* Out: everybody to the zone (the assault with the man first, the blocks last), the controller opens it; or the boats called
   back. */
function exfil(sim     ,plan     ,why     ){
 const Rn=plan.run;if(Rn.exfilAt!=null)return;
 Rn.exfilAt=sim.time;Rn.phase='EXFIL';
 tell(sim,'the commander','exfil: '+why,0,'order');
 const Z=plan.exfil,R=freshEyes(sim,plan);
 for(const E of Object.values     (plan.el)){E.phase='EXFIL';E.since=sim.time;E.leg=0;E.goingSince=null;E.way=null;
  for(const u of menOf(sim,E))u.aidPostOverride={x:Z.x,y:Z.y};
  /* the way out read again, against what we have seen since: where men of theirs have been seen in the last minute is
     looked onto as a post is */
  const men=upOf(sim,E),to=E.exitAt=exitFor(sim,Z,E,men.length?centroid(men):plan.objective.at);
  if(men.length&&dist(centroid(men),to)>40){const w=wayRead(sim,R,centroid(men),to);if(w){E.way=w.points;E.wayOut={len:w.len,seen:w.seen,n:w.n};}}}
 /* the people left in the house stay cuffed where they sit: found in the morning */
 for(const C of sim.sof.captives)if(C.leave&&C.u&&C.u.pw)C.u.intent='Left flex-cuffed: he will be found in the morning';
 if(Z.by==='air'){
  const ids=plan.lifts.map((L     )=>L.aircraft).filter((id     ,i     ,a     )=>a.indexOf(id)===i).filter((id     )=>{const h=sim.rotorById(id);return h&&h.state!=='DOWN'&&h.state!=='GONE';});
  const ctl     =Object.values     (plan.el).find(E=>E.role==='control'&&E.ctl!=null),c=ctl?sim.unitById(ctl.ctl):null;
  /* room on the zone for every aircraft coming to it (the controller finds a touchdown point for each, 25 m apart) */
  if(c&&c.alive&&sim.jtacLz){Rn.lz=sim.jtacLz(c,{key:Z.key,x:Z.x,y:Z.y,r:Math.max(Z.r||40,25*ids.length+15)},{aircraft:ids,go:false,callIn:true});tell(sim,'the controller','opening '+Z.key+' for the lift out',0,'air');}
  Rn.pickup=ids;
 }
}
/* Where an element waits for the lift: at the edge of the zone on the side it comes from, clear of the rotors (a man on the
   touchdown point fouls it: the controller sends the aircraft round), the elements a few metres apart; at the landing itself
   for the boats. */
function exitFor(sim     ,Z     ,E     ,from     ){
 if(Z.by!=='air')return{x:Z.x,y:Z.y};
 const d=dist(from,Z)||1,ux=(from.x-Z.x)/d,uy=(from.y-Z.y)/d,k=['assault','support','control','medic','recce','block','security'].indexOf(E.role),s=(k<0?0:k)%3-1;
 const p={x:Z.x+ux*SOF.run.board.edge-uy*s*8,y:Z.y+uy*SOF.run.board.edge+ux*s*8};
 return sim.standable?sim.standable(p):p;
}
/* The plan's reading of the ground with what our side has seen in the last minute added as eyes. */
function freshEyes(sim     ,plan     ){
 const pic=sim.picture?sim.picture(0):[],R=plan.R;
 const seen=pic.filter((r     )=>sim.time-r.time<SOF.eye.seen.fresh).map((r     )=>({x:r.x,y:r.y,age:Math.round(sim.time-r.time),label:'a man seen there '+Math.round(sim.time-r.time)+' s ago'}));
 const F={...R,L:lightsOf(sim,R.B),cache:new Map(),air:new Map()};F.E=eyesFor(sim,F,seen);
 return F;
}
function exfilStep(sim     ,plan     ){
 const Rn=plan.run,Z=plan.exfil,now=sim.time,els     =Object.values(plan.el);
 const first=els.filter((E     )=>E.role==='assault');
 /* Every order out presses on (pressOn): a section on a move halts at close contact and waits on its company (ai-section.js),
    and a raid's company is this plan, whose order is to go; the way out is fought along by bounds, not waited on. */
 /* a man of ours down with nobody able by him (a block cut down where it stood): the nearest element with men to spare goes
    back for him; medical.js's bearers carry him once they are there (to the zone, his aid post now), and the lift waits */
 const fetch=Rn.fetch||(Rn.fetch={}),withMan=Rn.captive!=null?(sim.sof.captives.find((C     )=>C.id===Rn.captive)||{}).el:null;
 for(const E of els)for(const u of menOf(sim,E)){
  if(u.dead||!u.incapacitated||u.aboardHost||u.pw||u.extractedOff||u.draggedBy!=null||fetch[u.id]!=null||dist(u,Z)<25)continue;
  if(els.some((F     )=>upOf(sim,F).some((m     )=>dist(m,u)<20)))continue;
  const by     =els.filter((F     )=>F.phase==='EXFIL'&&F.fetch==null&&F.key!==withMan&&upOf(sim,F).length>=2).sort((a     ,b     )=>dist(centroid(upOf(sim,a)),u)-dist(centroid(upOf(sim,b)),u))[0];
  if(!by)continue;
  by.fetch=u.id;by.fetchAt=now;fetch[u.id]=by.key;
  const c=centroid(upOf(sim,by));
  tell(sim,by.name,'going back for '+nameOf(sim,u)+', down '+Math.round(dist(c,u))+' m '+compass(c,u),0,'casualty');
 }
 for(const E of els){
  if(E.phase!=='EXFIL')continue;
  const men=upOf(sim,E);E.holding=false;if(!men.length)continue;
  if(E.fetch!=null){
   const c=sim.unitById(E.fetch);
   if(!c||c.dead||c.aboardHost||c.draggedBy!=null||!c.incapacitated){if(c)delete fetch[c.id];E.fetch=null;}
   else{
    /* there and nobody has taken him up in a minute: the nearest of them does */
    const m=men.slice().sort((a     ,b     )=>dist(a,c)-dist(b,c))[0];
    if(dist(m,c)<6&&now-E.fetchAt>60&&m.dragging==null&&sim.beginDrag)sim.beginDrag(m,c);
    task(sim,E,'MOVE',c,{pace:'run',pressOn:true,reason:'Going back for a man down'},6);continue;
   }
  }
  /* the blocks hold until the assault is on its way out and nearer the zone than they are */
  const assaultNear=first.every((A     )=>{const m=upOf(sim,A);return!m.length||dist(centroid(m),Z)<120;});
  E.holding=(E.role==='block'||E.role==='security')&&!assaultNear&&now-Rn.exfilAt<240;
  if(E.holding){task(sim,E,'DEFEND',centroid(men),{reason:'Holding the block until the assault is out'},30);continue;}
  /* Over land the way out is a withdrawal: the section breaks contact by its own drill (ai-section.js withdrawDrill: a team
     covers while the other goes back a leg, smoke between, the last of it at a run; unseen, it goes low and slow while it is
     close). Given as a move, it bounded forward as into an attack: THE BOOK's assault, 185 m from the zone at the order,
     was 189 m from it two minutes later. Boats keep their own way (boatsBack). */
  const out=Z.by!=='water'?'WITHDRAW':'MOVE';
  /* an aircraft down at the zone with room: the element's order is its door (the men's own run to it, pickup below, and the
     section's order then agree; an order to wait at the edge would call them back from it) */
  const h=Z.by==='air'?(Rn.pickup||[]).map((id     )=>sim.rotorById(id)).filter((h     )=>h&&h.pickupAt!=null&&(h.state==='LANDED'||h.state==='BOARDING')&&h.seats.some((s     )=>s==null))
   .sort((a     ,b     )=>dist(a,centroid(men))-dist(b,centroid(men)))[0]:null;
  /* (along: in file on the route itself, ai-section.js travelSlots; a wedge round a point ahead put men's places inside
     the houses the route turned round) */
  const along=out==='WITHDRAW';
  if(h){task(sim,E,out,boardDoor(sim,h),{pace:'run',pressOn:true,along,reason:'Out: to '+h.callsign},3);continue;}
  follow(sim,E,E.way,E.exitAt||exitFor(sim,Z,E,centroid(men)),{as:out,along,pace:'run',pressOn:true,label:'the way out'},'Out: to '+(Z.key||'the landing'));
 }
 if(Z.by==='air')pickup(sim,plan);else if(Z.by==='water')boatsBack(sim,plan);
 else{
  /* on foot: a man at our edge is off the field, with the man in our hands if he brought him (extraction.js: off the map is
     home) */
  for(const E of Object.values(plan.el))for(const u of menOf(sim,E)){
   if(u.dead||u.aboardHost||u.extractedOff||dist(u,Z)>12)continue;
   u.extractedOff=true;u.editorRemoved=true;u.alive=false;
   for(const C of sim.sof.captives)if(C.lead===u.id&&!C.u.dead){C.u.extractedOff=true;C.u.editorRemoved=true;}
  }
 }
}
/* The aircraft down at the zone: men within reach get in, the man in our hands with his escort; it lifts when everyone coming
   is aboard, or it has waited long enough (mode-river.js riverBoard). It does not go home while men of ours are still on the
   ground: it lifts to the hold beyond our edge, whoever is in it out of the fight, and comes back for them once they are at
   the zone. */
const flying=(h     )=>!!h&&h.state!=='DOWN'&&h.state!=='GONE'&&h.state!=='FALLING';
const boardDoor=(sim     ,h     )=>sim.standable(sim.rotorDoorPoint?sim.rotorDoorPoint(h,[3.8,3.2,0]):sim.rotorToWorld?sim.rotorToWorld(h,[3.8,3.2,0]):{x:h.x,y:h.y});
/* Called in to the zone: each to a point of its own on it; returns how many are coming (rotorFly refuses one that is down,
   falling or gone, whatever the caller thought of it). */
function callIn(sim     ,plan     ,list     ){
 const Z=plan.exfil,taken=[];let n=0;
 for(const h of list){
  const at     =(sim.rotorSpot&&sim.rotorSpot(Z,h.type,120,taken))||Z;
  if(sim.rotorFly(h,[{x:at.x+(plan.edge.x>at.x?160:-160),y:at.y}],'land',{lz:at,task:'pickup'})===false)continue;
  taken.push(at);h.pickupAt=null;h.sofAway=null;n++;
 }
 return n;
}
function pickup(sim     ,plan     ){
 const Rn=plan.run,Z=plan.exfil,now=sim.time,K=SOF.run.board;
 const ours=Object.values(plan.el).flatMap(E=>menOf(sim,E)).filter(u=>!u.dead&&!u.pw&&!u.extractedOff&&(u.alive||u.incapacitated));
 const atZone=ours.some(u=>!u.aboardHost&&u.alive&&!u.incapacitated&&dist(u,Z)<60);
 if(atZone&&Rn.zoneAt==null)Rn.zoneAt=now;
 /* the controller not at the zone a minute and a half after the first of us (down, carrying a man, held up): the commander
    calls them in himself to an unmarked zone, and the controller's job is closed as jtac.js closes one (its endLz) */
 const z=Rn.lz;
 if(!Rn.calledIn&&z&&(z.state==='go'||z.state==='check')&&Rn.zoneAt!=null&&now-Rn.zoneAt>90){
  if(sim.jtacEndLz)sim.jtacEndLz(z,'the controller is not at the zone','failed');
  else{z.state='failed';z.why='the controller is not at the zone';z.times.failed=now;if(sim.jtac)sim.jtac.busy--;const c=sim.unitById(z.ctl);if(c)c.jtacWalk=null;}
  tell(sim,'the commander','the controller is not at '+(Z.key||'the zone')+': we call the aircraft in ourselves',0,'air');
 }
 /* no controller to open the zone: the commander calls them in himself once the first men are there */
 if(!Rn.calledIn&&atZone&&(!Rn.lz||Rn.lz.state==='failed'||Rn.lz.state==='refused')){
  Rn.calledIn=true;const n=callIn(sim,plan,Rn.pickup.map((id     )=>sim.rotorById(id)).filter(flying));
  tell(sim,'the commander',n?'calling the aircraft in to '+(Z.key||'the zone'):'no aircraft can come to '+(Z.key||'the zone'),0,'air');
 }
 /* men left at the zone, more of them than the seats down there or coming in: the one at the hold with the most room comes
    back, and another the next half second if they are still too many (it was one at a time, twice in all, and the men left
    after that stayed on the ground) */
 const seats=(h     )=>h.seats.filter((s     )=>s==null).length;
 const inbound=Rn.pickup.map((id     )=>sim.rotorById(id)).filter((h     )=>flying(h)&&(h.state==='LANDED'||h.state==='BOARDING'||h.then==='land'));
 const left=ours.filter(u=>!u.aboardHost&&dist(u,Z)<(Z.r||40)+40).length;
 if(atZone&&Rn.lifts>0&&left>inbound.reduce((n     ,h     )=>n+seats(h),0)&&(Rn.returns||0)<K.returns){
  const h=Rn.pickup.map((id     )=>sim.rotorById(id)).filter((h     )=>flying(h)&&h.then==='hold').sort((a     ,b     )=>seats(b)-seats(a))[0];
  if(h&&callIn(sim,plan,[h])){Rn.returns=(Rn.returns||0)+1;tell(sim,h.callsign,'coming back to '+(Z.key||'the zone')+' for the men still there',0,'air');}
 }
 for(const id of Rn.pickup){
  const h=sim.rotorById(id);if(!h||!(h.state==='LANDED'||h.state==='BOARDING'))continue;
  if(dist(h,Z)>(Z.r||40)+60)continue;
  if(h.pickupAt==null){h.pickupAt=now;h.state='BOARDING';h.sofAway=null;tell(sim,h.callsign,'down at '+(Z.key||'the zone'),0,'air');}
  const door=boardDoor(sim,h);
  for(const E of Object.values     (plan.el))for(const u of upOf(sim,E)){
   /* not a man going back for one of ours, carrying one, or dressing his wounds: he comes when that is done */
   if(E.fetch!=null||u.dragging!=null||u.carryingFor!=null||u.treating!=null)continue;
   if(dist(u,h)>K.far||!h.seats.some((s     )=>s==null))continue;
   if(now>=(u.sofBoardAt||0)){u.sofBoardAt=now+3;if(sim.assignTactical)sim.assignTactical(u,door,'To the aircraft');u.paceOrder='sprint';u.commitUntil=now+3;}
  }
  for(const E of Object.values(plan.el))for(const u of menOf(sim,E)){
   if(u.dead||u.aboardHost||u.pw)continue;
   if(!u.alive&&!u.incapacitated)continue;
   if(dist(u,h)>K.reach+h.type.hull.w/2)continue;
   if(!u.alive&&!sim.units.some((m     )=>m.team===0&&m.alive&&dist(m,u)<2.5))continue;
   /* (Every man aboard: in at its door in his own time, a casualty lifted in by the men with him) */
   if(sim.rotorBoardAtDoor)sim.rotorBoardAtDoor(h,u,{go:false});
   else{if(u.draggedBy!=null){const d=sim.unitById(u.draggedBy);if(d)d.dragging=null;u.draggedBy=null;}if(h.seats.some((s     )=>s==null))sim.rotorBoard(h,u);}
  }
  /* (a block still holding its road is not coming yet: the aircraft goes with what it has, and one comes back for it) */
  const coming=Object.values     (plan.el).filter(E=>!E.holding).flatMap(E=>menOf(sim,E)).filter(u=>!u.dead&&!u.aboardHost&&!u.pw&&(u.alive||u.incapacitated)&&dist(u,h)<K.far);
  const man=Rn.captive!=null?sim.unitById(Rn.captive):null,manComing=!!man&&!man.dead&&!man.aboardHost&&dist(man,h)<K.far;
  /* it waits for everyone of ours coming to it, the wounded carried in included, as long as it is not being hit hard: a
     raid does not leave its men (EST: ten minutes at the most). Hit hard is hit now: two hits in four seconds (rotors.ts
     keeps the times of its hits), in the last ten; a hit on the way in long ago is not a reason to leave. */
  if((h.recent||[]).filter((t     )=>now-t<4).length>=2)h.sofHotAt=now;
  const waited=now-h.pickupAt,full=h.seats.every((s     )=>s!=null),hot=h.sofHotAt!=null&&now-h.sofHotAt<10;
  if(full||!coming.length&&!manComing&&waited>6||hot&&waited>K.fire||waited>K.most){
   h.pickupAt=null;Rn.lifts=(Rn.lifts||0)+1;
   const still=ours.filter(u=>!u.aboardHost).length;
   const out={x:plan.edge.x,y:plan.edge.y},with_='lifting with '+h.men.length+' aboard'+(man&&man.aboardHost===h?', and him':'');
   if(still&&(Rn.returns||0)<K.returns){
    /* men of ours still on the ground: to the hold, whoever is in it out of the fight, to come back for them */
    sim.rotorLift(h,[{x:(h.x+out.x)/2,y:(h.y+out.y)/2},{x:plan.hold.x,y:plan.hold.y}],'hold',{hold:{x:plan.hold.x,y:plan.hold.y,r:plan.hold.r},task:'hold'});
    if(h.men.length)h.sofAway=now;
    tell(sim,h.callsign,with_+'; '+still+' of ours still on the ground: to the hold, to come back for them',0,'air');
   }else{
    const away={x:clamp(out.x+(out.x-h.x)*.3,-250,sim.map.w+250),y:clamp(out.y+(out.y-h.y)*.3,-250,sim.map.h+250)};
    sim.rotorLift(h,[{x:(h.x+out.x)/2,y:(h.y+out.y)/2},out,away],'out',{task:'out'});
    tell(sim,h.callsign,with_,0,'air');
   }
  }
 }
 /* nobody of ours left on the ground: whatever waits at the hold goes home */
 if(Rn.lifts>0&&!ours.some(u=>!u.aboardHost))for(const id of Rn.pickup){
  const h=sim.rotorById(id);if(!flying(h)||h.then!=='hold'||h.sofHome)continue;h.sofHome=now;
  sim.rotorFly(h,[{x:plan.hold.x+(plan.hold.x-plan.edge.x)*.5,y:plan.hold.y+(plan.hold.y-plan.edge.y)*.5}],'out',{task:'out'});
 }
}
function boatsBack(sim     ,plan     ){
 const Rn=plan.run,Z=plan.exfil,now=sim.time;
 const near=Object.values     (plan.el).filter(E=>upOf(sim,E).some((u     )=>dist(u,Z)<80));
 for(const B of plan.boats){
  const c=sim.rcById(B.craft);if(!c||c.state==='SUNK'||c.state==='GONE')continue;
  const there=(c.state==='BEACHED'||c.state==='ALONGSIDE')&&dist(c,Z)<30;
  if(near.length&&!B.called&&!there){B.called=now;const by=leaderOf(sim,near[0]);sim.rcCall(c,Z,{by,throttle:plan.run.compromised||sim.life&&sim.life.alarm?'half':'slow'});
   tell(sim,near[0].name+'\'s '+(by?nameOf(sim,by):'leader'),c.callsign+', come in: we are at the '+(plan.landing?plan.landing.kind:'landing'),0,'boat');}
  if(c.state==='BEACHED'||c.state==='ALONGSIDE'){
   const want=[];
   for(const k of B.elements){const E=plan.el[k];if(E)for(const u of menOf(sim,E))if(!u.dead&&!u.aboardHost&&!u.pw&&(u.alive||u.incapacitated)&&dist(u,c)<120&&!u.rcBoard)want.push(u);}
   if(want.length)sim.rcEmbark(c,want);
   /* a man who cannot climb in is lifted in by whoever brought him to the bank */
   for(const k of B.elements){const E=plan.el[k];if(E)for(const u of menOf(sim,E))
    if(u.incapacitated&&!u.dead&&!u.aboardHost&&dist(u,c)<6&&sim.units.some((m     )=>m.team===0&&m.alive&&dist(m,u)<2.5))sim.rcSeat(c,u,'pax');}
   const man=Rn.captive!=null?sim.unitById(Rn.captive):null,mine=!!man&&B.elements.includes(man.sofCaptive&&man.sofCaptive.el);
   /* she waits for every man of hers still on his feet or being carried, wherever he is: a boat does not leave its men */
   const left=B.elements.some((k     )=>{const E=plan.el[k];return E&&menOf(sim,E).some((u     )=>!u.dead&&!u.aboardHost&&!u.pw&&!u.extractedOff&&(u.alive||u.incapacitated));});
   if(!left&&!c.sofAway&&(!mine||man.aboardHost||man.dead)){
    c.sofAway=now;sim.rcTo(c,plan.dropoff||{x:c.x,y:4},{throttle:'half'});
    tell(sim,c.callsign+'\'s coxswain','everybody in: off the bank',0,'boat');
   }
  }
 }
}

/* The other elements through their parts. */
function otherStep(sim     ,plan     ,E     ){
 const B=plan.breach,men=upOf(sim,E);
 switch(E.role){
  case 'support':{
   const at=plan.support||(B?B.stage:plan.objective.at);
   if(E.phase==='MOVE'){if(follow(sim,E,E.way,at,{pace:'walk',label:'the fire position',covert:true},'To the fire position')){E.phase='SET';tell(sim,E.name,'set, on the door',(SOF.run.report[0]+SOF.run.report[1])/2,'report');}}
   else if(E.phase==='SET'){
    if(plan.act==='callout'&&plan.callout&&plan.callout.cordon.length)task(sim,E,'DEFEND',plan.callout.cordon[0],{positions:plan.callout.cordon,face:plan.objective.at,reason:'The cordon round the house'});
    else task(sim,E,'DEFEND',at,{face:plan.support&&plan.support.face||(B?B.door:plan.objective.at),reason:'The fire position: on '+(plan.support&&plan.support.watch||'the house')});
   }
   break;
  }
  case 'block':case 'security':{
   const b=plan.blocks[E.block||0];if(!b){task(sim,E,'DEFEND',men.length?centroid(men):plan.objective.at,{reason:'Holding'},30);break;}
   if(E.phase==='MOVE'){if(follow(sim,E,E.way,b,{pace:'run',label:'the block',covert:true},'To the block at '+(b.key||'the road'))){E.phase='SET';tell(sim,E.name,'block set at '+(b.key||'the road'),(SOF.run.report[0]+SOF.run.report[1])/2,'report');}}
   else if(E.phase==='SET')task(sim,E,'DEFEND',b,{face:b.face,reason:'The block: the road from '+b.from.join(' and ')});
   break;
  }
  case 'control':case 'medic':{
   /* with the support (the controller sees the house and the roads from there), else behind the assault */
   const sup=Object.values     (plan.el).some(x=>x.role==='support');
   const at=E.role==='control'&&plan.support?plan.support:B?B.stage:plan.objective.at;
   if(E.phase==='MOVE'){if(follow(sim,E,E.way,at,{pace:'walk',label:'with the '+(sup?'support':'assault'),covert:true},'With the '+(sup?'support':'assault')))E.phase='SET';}
   else if(E.phase==='SET')task(sim,E,'DEFEND',at,{face:plan.objective.at,reason:E.role==='control'?'The controller: the house, the roads, the air':'The medic, by the assault'});
   break;
  }
  case 'recce':{
   const O=plan.op;if(!O){task(sim,E,'DEFEND',men.length?centroid(men):plan.objective.at,{reason:'Holding'},30);break;}
   if(E.phase==='MOVE'){if(follow(sim,E,E.way,O,{pace:'walk',label:'the observation post',covert:true},'To the observation post, unseen')){E.phase='WATCH';tell(sim,E.name,'in the observation post: eyes on the house',0,'report');}}
   else if(E.phase==='WATCH'){task(sim,E,'DEFEND',O,{face:plan.objective.at,positions:[{x:O.x,y:O.y},{x:O.x+1.5,y:O.y+1}],reason:'The observation post: watching the house'});
    for(const u of men){u.posture='prone';u.stanceOrder='prone';}}
   break;
  }
 }
}

/* Our aircraft down: the nearest element on its feet secures the crash, the CSAR is called. */
function aircraftDown(sim     ,plan     ){
 const Rn=plan.run;
 for(const id of plan.lifts.map((L     )=>L.aircraft).concat(plan.dap)){
  const h=sim.rotorById(id);if(!h||Rn.airDown[id]||!(h.state==='DOWN'||h.state==='FALLING'))continue;
  Rn.airDown[id]={t:Math.round(sim.time),x:Math.round(h.x),y:Math.round(h.y)};
  tell(sim,'the commander',h.callsign+' is down '+compass(plan.objective.at,h)+' of the house',0,'air');
  const near=Object.values     (plan.el).filter(E=>E.role!=='assault'||E.phase==='SECURE').map(E=>({E,m:upOf(sim,E)})).filter(x=>x.m.length).sort((a,b)=>dist(centroid(a.m),h)-dist(centroid(b.m),h))[0];
  if(near){near.E.phase='CRASH';near.E.crash={x:h.x,y:h.y};task(sim,near.E,'DEFEND',{x:h.x,y:h.y},{allRound:true,reason:'Securing '+h.callsign+'\'s crash'});tell(sim,near.E.name,'moving to secure the crash',0,'order');}
  for(const cid of plan.csar){const c=sim.rotorById(cid);if(!flying(c)||c.csarFor)continue;
   const wet=sim.waterDepth&&sim.waterDepth(h.x,h.y)>1.2;
   const at=wet?{x:h.x,y:h.y}:(sim.rotorSpot&&sim.rotorSpot(h,c.type,150))||{x:h.x,y:h.y};
   if(sim.rotorFly(c,[{x:at.x+(plan.edge.x>at.x?200:-200),y:at.y}],wet?'hold':'land',wet?{hold:{x:at.x,y:at.y,r:80},task:'csar'}:{lz:at,unload:true,task:'csar'})===false)continue;
   c.csarFor=id;
   tell(sim,c.callsign,'launching for '+h.callsign+(wet?': a hoist over the water':''),0,'air');
   SOF.stats.calls++;break;}
 }
 /* no aircraft left that could lift us: out on foot, to our own edge */
 if(plan.exfil.by==='air'&&plan.lifts.length&&plan.lifts.every((L     )=>{const h=sim.rotorById(L.aircraft);return!h||h.state==='DOWN'||h.state==='FALLING'||h.state==='GONE'&&!h.men.length;})){
  const e=plan.edge,o={x:clamp(e.x,3,sim.map.w-3),y:clamp(e.y,3,sim.map.h-3)};
  plan.exfil={by:'foot',key:'our edge',x:o.x,y:o.y,was:plan.exfil.key};
  tell(sim,'the commander','no aircraft left for the lift: out on foot to our edge',0,'order');
  if(Rn.exfilAt!=null){Rn.exfilAt=null;exfil(sim,plan,'on foot to our edge');}
 }
}
/* The observation post's watch on the house: a man of theirs it sees come out of it or go into it, reported with what it
   could make of him at that range by goggles (a figure, not a face). */
function opWatch(sim     ,plan     ){
 const Rn=plan.run,b=plan.objective.b!=null?sim.buildings[plan.objective.b]:null;if(!b)return;
 const seen=Rn.opSeen||(Rn.opSeen={});
 for(const E of Object.values     (plan.el)){
  if(E.role!=='recce'||E.phase!=='WATCH')continue;
  for(const u of upOf(sim,E))for(const id of u.seen||[]){
   const v=sim.unitById(id);if(!v||v.team===u.team||!v.alive)continue;
   const near=inB(b,v,8),inside=inB(b,v,.3),was=seen[id];
   if(!near){if(was&&!was.gone){was.gone=sim.time;tell(sim,E.name,'the man from the house goes off '+compass(b,v),0,'watch');(Rn.opSaw||(Rn.opSaw=[])).push({t:Math.round(sim.time),what:'gone '+compass(b,v),id});}continue;}
   if(!was){seen[id]={t:sim.time,inside};
    tell(sim,E.name,(inside?'a man moving in the house':'a man at the house, '+(v.civilian?'unarmed':'armed'))+', '+Math.round(dist(u,v))+' m',0,'watch');
    (Rn.opSaw||(Rn.opSaw=[])).push({t:Math.round(sim.time),what:inside?'in':'out',id});}
   else if(was.inside&&!inside&&!was.out){was.out=sim.time;tell(sim,E.name,'a man comes out of the house'+(v.civilian?'':', armed'),0,'watch');(Rn.opSaw||(Rn.opSaw=[])).push({t:Math.round(sim.time),what:'came out',id});}
  }
 }
}
/* What our men see coming on the roads to the blocks (the company's picture), with its age. */
function warnings(sim     ,plan     ){
 const Rn=plan.run,pic=sim.picture?sim.picture(0):[];
 for(const [i,b] of plan.blocks.entries()){
  if(!Object.values     (plan.el).some(E=>(E.role==='block'||E.role==='security')&&(E.block||0)===i&&E.phase==='SET'))continue;
  for(const r of pic){
   if(sim.time-r.time>30||dist(r,b)>220||dist(r,plan.objective.at)<40)continue;
   /* only what comes up the block's own roads (ahead of it, not between it and the house), and not a townsman seen to be
      without a rifle: the block watches for the garrison */
   if(b.face&&(r.x-b.x)*(b.face.x-b.x)+(r.y-b.y)*(b.face.y-b.y)<=0)continue;
   const v=r.id!=null&&r.id>=0?sim.unitById(r.id):null;if(v&&v.civilian&&v.noFirearm)continue;
   const k=b.x+':'+b.y+':'+Math.round(r.x/50)+':'+Math.round(r.y/50);if(Rn.warned[k])continue;Rn.warned[k]=sim.time;
   tell(sim,'the block at '+(b.key||(b.x+', '+b.y)),(r.vehicle?'a vehicle':'men')+' '+Math.round(dist(r,b))+' m '+compass(b,r)+' of the block',sim.time-r.time,'warning');
  }
 }
}

/* What our men find on the night that the plan did not know, and what the leader does about it (an observation post's
   reports reached the traffic and changed nothing):
     A NEW POST   a man of theirs seen standing at one place a minute and more, nowhere near a post we believed in: a post we
                  did not know of. It goes into the plan's eyes, and every element still on its way in has its way read again
                  round it from where it is; the boats still on their drift, theirs.
     A PATROL     men of theirs, or their launch, seen moving within reach of an element on its way in: the element goes down
                  and still where it is, the boats into the nearest bank, until it has not been seen for a while or is well
                  off; and then on (not for ever: the night does not wait).
   Each is said in the traffic with how old the news is. */
function news(sim     ,plan     ){
 const Rn=plan.run,R=plan.R,now=sim.time,F=SOF.news,N=Rn.news||(Rn.news={men:{},craft:{},found:0,halts:0});
 const els     =Object.values(plan.el);
 /* who of theirs is in sight now, and by whom: our men on their feet, and the boats' crews */
 const seen=new Map(),add=(v     ,by     ,E     ,c     )=>{if(v&&!seen.has(v.id))seen.set(v.id,{v,by,E,c});};
 for(const E of els)for(const u of upOf(sim,E))for(const id of sees(u)){const v=sim.unitById(id);if(v&&v.team!==u.team&&v.alive&&!v.civilian)add(v,u,E,null);}
 for(const B of plan.boats||[]){const c=sim.rcById(B.craft);if(!c||c.state==='SUNK'||c.state==='GONE')continue;const E=plan.el[B.elements[0]]||null;
  for(const id of c.sees||[]){const v=sim.unitById(id);if(v&&v.team!==c.team&&v.alive&&!v.civilian)add(v,null,E,c);}
  for(const id of c.seesCraft||[]){const o=sim.rcById(id);if(!o||o.team===c.team||o.state==='SUNK')continue;
   const r=N.craft[id]||(N.craft[id]={last:null,moving:null}),p=r.last;r.last={x:o.x,y:o.y,t:now,by:c.id};
   if(p&&now-p.t<5&&dist(p,r.last)>.5||!p&&Math.hypot(o.vx||0,o.vy||0)>.5)r.moving=now;}}
 for(const [id,{v,by,E,c}] of seen){
  const r=N.men[id]||(N.men[id]={first:{x:v.x,y:v.y,t:now},last:null,post:false,moving:null});
  r.last={x:v.x,y:v.y,t:now};
  if(dist(r.first,r.last)>F.move){r.first={x:v.x,y:v.y,t:now};r.moving=now;continue;}
  if(r.post||now-r.first.t<F.still)continue;
  r.post=true;
  if((R.B.posts||[]).concat((R.found||[]).map((x     )=>x.eye)).some((p     )=>dist(p,r.first)<F.known))continue;
  /* a post we did not know of: into the eyes, and the ways in read again round it */
  const p={x:Math.round(r.first.x),y:Math.round(r.first.y),name:'the post found at '+Math.round(r.first.x)+', '+Math.round(r.first.y),age:0};
  (R.found||(R.found=[])).push({x:p.x,y:p.y,t:Math.round(now),eye:postEye(sim,R.L,p)});N.found++;
  R.E=eyesFor(sim,R,[]);R.cache=new Map();R.air=new Map();
  const who=by?(E?E.name+'\'s '+nameOf(sim,by):nameOf(sim,by)):c?c.callsign+'\'s crew':'our men',from=by||c||p,again=reread(sim,plan);
  tell(sim,who,'a man standing at '+p.x+', '+p.y+' a minute and more, '+Math.round(dist(from,p))+' m '+compass(from,p)+': a post we did not know of'+(again?'; '+again:''),now-r.first.t,'news');
 }
 /* a patrol near an element still on its way in: down and still until it has gone by */
 const movers=Object.entries     (N.men).filter(([,r])=>r.moving!=null&&now-r.last.t<2).map(([id,r])=>({id,at:r.last,what:'a patrol'}))
  .concat(Object.entries     (N.craft).filter(([,r])=>r.moving!=null&&now-r.last.t<2&&now-r.moving<10).map(([id,r])=>({id,at:r.last,what:'their launch',craft:true})));
 for(const E of els){
  if(E.phase!=='MOVE'||Rn.exfilAt!=null){E.halt=null;continue;}
  const men=upOf(sim,E);if(!men.length)continue;const at=centroid(men);
  if(E.halt){haltOver(sim,plan,E,E.halt,at,N,null);continue;}
  const m     =movers.find(x=>dist(x.at,at)<F.near);if(!m)continue;
  E.halt={id:m.id,at:{x:Math.round(m.at.x),y:Math.round(m.at.y)},what:m.what,since:now,craft:!!m.craft};N.halts++;
  tell(sim,E.name,m.what+' '+Math.round(dist(m.at,at))+' m '+compass(at,m.at)+': down and still until it has gone by',0,'news');
 }
 for(const B of plan.boats||[]){
  const c=sim.rcById(B.craft);if(!c||c.state==='SUNK'||c.state==='GONE')continue;
  if(B.halt){haltOver(sim,plan,B,B.halt,c,N,c);continue;}
  /* on the drift in, on the way down past her, or waiting below her for the swimmers */
  if(B.leg!=='drift'&&B.leg!=='below'&&B.leg!=='wait')continue;
  const m     =movers.find(x=>dist(x.at,c)<F.near);if(!m)continue;
  B.halt={id:m.id,at:{x:Math.round(m.at.x),y:Math.round(m.at.y)},what:m.what,since:now,craft:!!m.craft};N.halts++;
  /* into the nearest bank on the far side from it, bow on, still; or held where she is by the paddles */
  const near=(sim.rcLandings?sim.rcLandings({x0:c.x-80,y0:c.y-80,x1:c.x+80,y1:c.y+80}):[]).filter((L     )=>(L.kind==='bank'||L.kind==='beach')&&dist(L,m.at)>dist(c,m.at))
   .sort((a     ,b     )=>dist(a,c)-dist(b,c))[0];
  if(near)sim.rcLand(c,near,{throttle:'paddle'});else sim.rcHold(c,{x:c.x,y:c.y},{throttle:'paddle'});
  tell(sim,c.callsign+'\'s coxswain',m.what+' '+Math.round(dist(m.at,c))+' m '+compass(c,m.at)+': '+(near?'into the bank':'holding')+' until it has gone by',0,'news');
 }
}
/* A halt over: what it waited on not seen for a while, or well off, or waited on long enough; the element (or the boat, back on
   its drift) goes on. */
function haltOver(sim     ,plan     ,X     ,H     ,at     ,N     ,c     ){
 const F=SOF.news,now=sim.time,r=H.craft?N.craft[H.id]:N.men[H.id];
 const gone=!r||now-r.last.t>F.gone,far=!!r&&dist(r.last,at)>F.clear,long=now-H.since>F.most;
 if(!(gone||far||long))return;
 X.halt=null;
 /* back on her way from where the bank has her: the turning points the current has carried her past are behind her (a boat
    drifting cannot go back up to one: sent to it, she was carried down the whole backwater instead) */
 if(c&&(X.leg==='drift'||X.leg==='below')&&X.wps){
  const f=sim.rcCurrent?sim.rcCurrent(c.x,c.y):{x:0,y:1};
  const up=(p     )=>(p.x-c.x)*f.x+(p.y-c.y)*f.y<0;
  while(X.wi<X.wps.length-1&&up(X.wps[X.wi]))X.wi++;
  /* (the last of them, the entry or the waiting point, she paddles back up to if she has been carried past it) */
  if(X.wi<X.wps.length)sim.rcTo(c,X.wps[X.wi],up(X.wps[X.wi])?{throttle:'paddle'}:{drift:true,paddleAt:X.wi===X.wps.length-1?(X.leg==='below'?60:150):25});
 }
 else if(c&&X.leg==='wait'&&plan.swim)sim.rcHold(c,plan.swim.pickup,{throttle:'paddle'});
 tell(sim,c?c.callsign+'\'s coxswain':X.name,(gone?H.what+' out of sight':far?H.what+' well off':'waited '+Math.round((now-H.since)/60)+' min on '+H.what)+': on again',0,'news');
}
/* The ways in read again with the plan's eyes as they now stand, from where each element (and each boat on its drift) is;
   returns what was read, for the traffic. */
function reread(sim     ,plan     ){
 const R=plan.R,said=[];
 for(const E of Object.values     (plan.el)){
  if(E.phase!=='MOVE')continue;
  const men=upOf(sim,E);if(!men.length)continue;
  const dest=E.role==='assault'?(plan.breach?plan.breach.stage:plan.objective.at):E.role==='support'?plan.support:E.role==='block'||E.role==='security'?plan.blocks[E.block||0]:E.role==='recce'?plan.op:null;
  if(!dest)continue;
  const w=wayRead(sim,R,centroid(men),dest);if(!w)continue;
  if(E.role==='assault')plan.route=w;else E.way=w.points;
  E.leg=0;E.goingSince=null;said.push(E.name+'\'s way '+w.seen+' of '+w.n+' stations seen');
 }
 for(const B of plan.boats||[]){
  const c=sim.rcById(B.craft);if(!c||B.leg!=='drift'||!plan.dropoff)continue;
  const end=plan.swim?plan.swim.entry:{x:plan.landing.wx,y:plan.landing.wy};
  const d=driftRead(sim,R,{x:c.x,y:c.y,ch:plan.dropoff.ch},{wx:end.x,wy:end.y});if(!d)continue;
  B.wps=d.wps.concat([end]);B.wi=0;if(!B.halt)sim.rcTo(c,B.wps[0],{drift:true,paddleAt:B.wps.length>1?25:150});
  said.push(c.callsign+'\'s drift '+d.seen+' of '+d.n+' stations seen');
 }
 return said.length?'read again: '+said.join(', '):'';
}
/* P.sofRun(plan): one turn of the raid, every half second from the mission's engine system. Returns the run's record. */
P.sofRun=function(plan     ){
 if(!plan||!live(this))return null;
 const sim=this;
 if(!plan.run)startRun(sim,plan);
 const Rn=plan.run,now=sim.time;SOF.stats.runs++;
 if(Rn.phase==='DONE')return Rn;
 intake(sim,plan);
 news(sim,plan);
 /* H: the reconnaissance pair is already on its way */
 if(Rn.phase==='H-'){
  for(const E of Object.values     (plan.el))if(E.role==='recce'){if(E.phase==='WAIT'&&!aboard(sim,E)){E.phase='MOVE';E.since=now;}otherStep(sim,plan,E);}
  opWatch(sim,plan);
  if(now<plan.H){plan.phase=Rn.phase;return Rn;}
  Rn.phase='INSERT';Rn.since=now;insert(sim,plan);tell(sim,'the commander','H: '+(plan.insertion==='water'?'the boats away':plan.insertion==='air'?'the aircraft away':'moving'),0,'order');
 }
 if(plan.insertion==='air')airStep(sim,plan);else if(plan.insertion==='water')waterStep(sim,plan);
 /* each element, out of its carrier, goes to its part */
 for(const E of Object.values     (plan.el)){
  if(E.phase!=='WAIT'&&E.phase!=='IN')continue;
  const men=menOf(sim,E).filter((u     )=>!u.dead);
  if(men.length&&men.every((u     )=>!u.aboardHost)){E.phase=plan.swim?'SWIM':'MOVE';E.since=now;E.goingSince=null;const n=upOf(sim,E).length;tell(sim,E.name,plan.swim?'in the water: '+men.length+' swimmers':'on the ground: '+n+(n===1?' man':' men'),0,'report');}
  else E.phase='IN';
 }
 if(Rn.phase==='INSERT'&&Object.values     (plan.el).every(E=>E.phase!=='IN'))Rn.phase='APPROACH';
 /* actions on: compromise */
 if(!Rn.compromised&&Rn.exfilAt==null&&Rn.phase!=='ACTION'){
  const c=compromised(sim,plan);
  if(c){
   Rn.compromised={t:Math.round(now),by:c.by?c.by.key:null,why:c.why};SOF.stats.compromises++;
   const A     =Object.values     (plan.el).filter(E=>E.role==='assault');
   const near=A.some((E     )=>{const m=upOf(sim,E);return m.length&&plan.breach&&dist(centroid(m),plan.breach.door)<SOF.compromise.assault;});
   Rn.compromised.near=near;
   tell(sim,c.by?c.by.name:'the raid','compromised: '+c.why,0,'compromise');
   for(const E of Object.values(plan.el))setCovert(sim,E,false);
   /* found: the aircraft's door guns no longer hold for the quiet (rotors.ts h.gunsHold); townsmen stay out of their arcs */
   if(sim.rotorGuns)for(const h of sim.rotors||[])if(h.team===plan.team&&h.gunsHold)sim.rotorGuns(h,false,'the raid is compromised');
   if(plan.swim)swimCompromised(sim,plan);
   else if(near){for(const E of A)if(E.phase!=='ASSAULT'&&E.phase!=='SECURE')go(sim,plan,E,'compromised within '+SOF.compromise.assault+' m: going now');}
   else exfil(sim,plan,'compromised short of the house: back to the '+(plan.insertion==='water'?'landing':'zone'));
  }
 }
 witnesses(sim,plan);
 identify(sim,plan);
 if(plan.swim)swimStep(sim,plan);
 else if(Rn.exfilAt==null){
  for(const E of Object.values     (plan.el)){
   if(E.phase==='IN'||E.phase==='WAIT')continue;
   if(E.phase==='CRASH'){task(sim,E,'DEFEND',E.crash,{allRound:true,reason:'Securing the crash'});continue;}
   if(E.role==='assault')assaultStep(sim,plan,E);else otherStep(sim,plan,E);
  }
 }else exfilStep(sim,plan);
 /* where our wounded are carried: the CCP while the raid is on, the zone once it is going out (said again every turn: a carry
    that has delivered one man forgets where it was told, and the next would go to the battle's own collection point at the
    map's edge, medical.js) */
 {let to=Rn.exfilAt==null?plan.ccp:plan.exfil;
  /* an aircraft down at the zone: to its door, where he is lifted in */
  if(Rn.exfilAt!=null&&plan.exfil.by==='air'){const h=(Rn.pickup||[]).map((id     )=>sim.rotorById(id)).find((h     )=>h&&h.pickupAt!=null&&(h.state==='LANDED'||h.state==='BOARDING')&&h.seats.some((s     )=>s==null));if(h)to=boardDoor(sim,h);}
  if(to)for(const E of Object.values(plan.el))for(const u of menOf(sim,E))if(!u.dead&&!u.aboardHost)u.aidPostOverride={x:to.x,y:to.y};}
 /* a casualty: to the CCP while the raid is on, carried to the zone once it is going out */
 for(const E of Object.values     (plan.el))for(const u of menOf(sim,E)){
  if(!u.incapacitated||u.dead||u.sofHurt)continue;u.sofHurt=now;
  tell(sim,E.name,nameOf(sim,u)+' is down: '+(Rn.exfilAt==null?'to the CCP':'carried to the zone'),0,'casualty');
 }
 aircraftDown(sim,plan);
 opWatch(sim,plan);
 warnings(sim,plan);
 /* out: every man of ours, the wounded too, aboard something on its way out, or off the map */
 const all=Object.values(plan.el).flatMap(E=>menOf(sim,E)).filter(u=>!u.dead&&!u.pw);
 const away=(h     )=>!!h&&(h.state==='GONE'||h.sofAway!=null||h.then==='out'&&(h.state==='LIFTING'||h.state==='ENROUTE'));
 if(Rn.exfilAt!=null&&all.length&&all.every(u=>u.extractedOff||away(u.aboardHost))&&Rn.phase!=='OUT'){Rn.phase='OUT';Rn.doneAt=Math.round(now);tell(sim,'the commander','everybody out',0,'order');}
 if(Rn.phase==='OUT'&&all.every(u=>u.extractedOff||u.aboardHost&&(u.aboardHost.state==='GONE'||u.aboardHost.sofAway!=null)))Rn.phase='DONE';
 plan.phase=Rn.phase;
 return Rn;
};
/* Men into the carriers the plan put them in, for a mission that has not boarded them itself. */
P.sofLoad=function(plan     ){
 if(!plan||!live(this))return 0;
 let n=0;
 for(const E of Object.values     (plan.el)){
  const C=E.carrier;if(!C||C.kind==='foot')continue;
  for(const u of menOf(this,E)){
   if(u.dead||u.aboardHost)continue;
   if(C.kind==='air'){const h=this.rotorById(C.id);if(h&&this.rotorBoard(h,u))n++;}
   else if(C.kind==='water'){const c=this.rcById(C.id);if(c&&this.rcSeat(c,u,'pax'))n++;}
  }
 }
 return n;
};
/* The raid as it stands, for the panel and the debrief: what our side believes, and (for the debrief only) whether the man
   in our hands is the man. */
P.sofTally=function(plan     ){
 const X=this.sof;plan=plan||X&&X.plan;if(!plan)return null;
 const Rn=plan.run||{},man=Rn.captive!=null?this.unitById(Rn.captive):null;
 return{phase:plan.phase,trade:plan.trade,insertion:plan.insertion,compromised:Rn.compromised||null,captives:X.captives.length,
  man:man?{id:man.id,belief:man.sofCaptive?Math.round(man.sofCaptive.belief*100)/100:null,cues:man.sofCaptive?man.sofCaptive.cues:null,right:isTarget(this,plan,man),aboard:!!man.aboardHost,dead:!!man.dead}:null,
  killed:Rn.killed?{...Rn.killed,right:isTarget(this,plan,this.unitById(Rn.killed.id))}:null,
  second:Rn.second||null,decided:Rn.decided||null,returns:Rn.returns||0,
  witnesses:X.witnesses.map((w     )=>({choice:w.choice,why:w.why,taken:w.taken!=null&&typeof w.taken==='number'})),traffic:X.traffic.length,exfilAt:Rn.exfilAt??null,doneAt:Rn.doneAt??null};
};

/* ---- the seams --------------------------------------------------------------------------------------------------------- */

/* Our company's plan in a raid is the raid's: each element the task the run gave it (mode-trades.js's hook, for Pristan). */
(S.missionHooks??=[]).push(function(           team     ){
 if(team!==0||!live(this)||!this.sof.plan||!this.sof.plan.run)return null;
 const X=this.sof;
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free)tasks[q.key]=X.tasks[q.key]||(X.tasks[q.key]=S._newTask('DEFEND',q.at,{reason:'Holding'}));
  why.push('The raid: '+String(X.plan.phase||'').toLowerCase());
 }};
});
/* A covert man sees an unarmed townsman as a townsman: somebody to watch and, close, to decide about (the witness), not a
   contact for his section to bound against (a SEAL team that saw a man standing in a garden 200 m off went to ground and
   crawled for four minutes). He is kept apart, in u.sofCiv, for the witness and the traffic; once the man has gone loud
   (exposed) everyone he sees is in his picture again. */
const basePerceive=P.perceive;
P.perceive=function(u     ){
 const r=basePerceive.apply(this,arguments);
 if(u&&u.team===0&&u.covert&&!u.exposed&&u.seen&&u.seen.length&&live(this)){
  let civ=null;
  for(let i=u.seen.length-1;i>=0;i--){const v=this.unitById(u.seen[i]);if(v&&v.civilian&&v.noFirearm){(civ||(civ=[])).push(v.id);u.seen.splice(i,1);}}
  u.sofCiv=civ;
 }else if(u&&u.sofCiv)u.sofCiv=null;
 return r;
};
const sees=(u     )=>u.sofCiv?(u.seen||[]).concat(u.sofCiv):(u.seen||[]);
/* What our men's own routes reckon with (Ways' company fields, ground-sense's eyes): the posts we believe in. */
const baseBriefed=P.briefedEnemy;
P.briefedEnemy=function(team     ){
 const base=baseBriefed?baseBriefed.call(this,team):[];
 if(team!==0||!live(this)||!this.sof.believed||!this.sof.believed.length)return base;
 return(base||[]).concat(this.sof.believed);
};
/* The man in our hands goes where his escort goes, a pace behind (hunters.js huntOut), and into the aircraft or the boat with
   him; one whose escort is down waits for the next man of the element. */
if(typeof CinderEngine!=='undefined'&&CinderEngine.system)CinderEngine.system({
 name:'sof.lead',reads:['units'],writes:['units.position'],
 /* after every other mover of men: a captive follows his escort where the step has put him */
 after:['rc.move','rotors.fly','rotors.rope','body.swim','body.cold','trades.move'],
 when:(sim     )=>live(sim)&&sim.sof.lead.length>0,
 run(sim     ,dt     ){
  const X=sim.sof;
  for(const id of X.lead){
   const u=sim.unitById(id),C=u&&u.sofCaptive;if(!C||u.dead||u.aboardHost||C.lead==null)continue;
   let v=sim.unitById(C.lead);
   if(!v||v.dead||v.incapacitated){
    const E=X.plan&&X.plan.el[C.el],men=E?upOf(sim,E):[];
    v=men.sort((a     ,b     )=>dist(a,u)-dist(b,u))[0]||null;C.lead=v?v.id:null;if(!v)continue;
   }
   if(v.aboardHost){
    const h=v.aboardHost;
    if(dist(u,h)<12){if(h.seats&&h.type&&sim.rotorBoardAtDoor)sim.rotorBoardAtDoor(h,u);else if(h.seats&&h.type&&sim.rotorBoard)sim.rotorBoard(h,u);else if(h.T&&sim.rcSeat)sim.rcSeat(h,u,'pax');}
    continue;
   }
   const a=v.angle||0;
   /* a man who cannot walk is carried over the shoulder (hunters.js: a darted man is carried) */
   if(u.incapacitated){u.x=v.x-DM.cos(a)*.3;u.y=v.y-DM.sin(a)*.3;u.posture='prone';u.carriedBy=v.id;continue;}
   const to={x:v.x-DM.cos(a)*1.15,y:v.y-DM.sin(a)*1.15};
   if(dist(u,to)>3&&sim.stepPrisonerToward)sim.stepPrisonerToward(u,to,dt||1/30);
   else if(!sim.blocked(to.x,to.y,.25)){u.x=to.x;u.y=to.y;}
   u.posture='stand';u.angle=a;
  }
 }
});

S.sofPlanTools={eyesOf,eyesFor,lightsOf,seenBy,boatSeen,boatKind,airSeen,lineClear,eyeSees,nose,search,wayCount,wayRead,breachRead,putDown,routeIn,lzRead,landingRead,dropRead,blocksRead,supportRead,ccpRead,opRead,cordonRead,answerCall};
})();
