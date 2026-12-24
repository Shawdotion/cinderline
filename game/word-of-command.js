/* GENERATED from src/word-of-command.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Word of command 7.380 — orders said aloud by the man in your hands, acted on by the men who heard them.

   The keys of a man in first person (pov-control.ts T Y U J K N) gave his section its orders by the command bar's own
   channel (possess.ts playerSectionOrder): every man of it had them at once, wherever he was, deaf or not, and "on me"
   was the page telling the section where he was every five seconds. An order is a thing a man says. Here it is said
   like every other word in the battle (cqb-calls.ts P.cqbCall): a sound at the level of his effort, for its air time,
   heard or lost by each listener within thirty metres against the din where that listener is, his ears, his arousal and
   the reports that cover the words; and it is acted on by the men of his section who registered it.

     WHAT HE SAYS   by the order, in the register he talks in now (chatter.ts netRegister: book, easy, pressed,
                    frantic), British and plain: "Right, over to that wall", "Spread out a bit, lads", "Stack on that
                    door", "Debus! Debus!". The page voices it in his own voice (voices-out.ts), as it voices every call.
     HOW LOUD       the least effort (normal 62, raised 68, loud 75, shouted 82 dB at a metre) that is over the din where
                    he stands, by the drill's margin, at the furthest man of his section within earshot: a section in
                    close order hears a raised voice; one spread wide is shouted at, and a shout is heard by the enemy
                    too. Under fire he shouts (the call's own rule).
     WHO ACTS       the men of his section whose ears registered it; they listen for him as a stack listens for its
                    drill (the drill's margin, 0 dB, not the 6 for any other voice). Three in five of the section, him
                    included, and it is the section's task, as the command bar's order is (ai-orders.ts
                    sectionsInSelection, its share): the rest follow their mates. Fewer, and those few act each alone.
     PASSED ON      the first man who heard it and knows to pass it on (mates-word.ts's rule for a contact: his
                    `indicate`, drilled 0.8 against naive 0.1) and has a mate of the section near him and far from the
                    speaker says it again, once an order, after his moment to say it (0.5 s drilled to 2 s naive).
                    The men who hear him act then, and the section takes the task when three in five know it.
     THE ORDERS     move, rush, assault, flank, suppress, take cover, hold and break contact are the command bar's own
                    (ai-orders.ts groupOrder). "On me" is a move to him, kept up as he goes. "Watch that" is a defence
                    where they are facing it, each man's arc narrowed onto it (senses.ts arcOf) but the last man's,
                    who keeps his sector of the all-round watch. "Get behind that" is a defence behind the thing he
                    points at. Spacing and shape (close, normal, open, wide; single file, staggered, arrowhead,
                    extended line) are the section's own, read by its travelling drill (ai-section.ts travelSlots),
                    until it is told otherwise. "Clear that house" is a clearing task (cqc.ts); "stack on that door"
                    the same with the door he named taken first (cqb-team.ts cqbNextDoor); "round the back and in" with
                    the door furthest from him. "Into that house and hold it" is a defence of the building (cqc.ts
                    buildingDefence); "watch that door" a defence off it, facing it. "Mount up" is the battle's own
                    embarking (embark.ts mountUp); "debus" its debussing, heard inside the wagon from beside it.
                    From a seat in a wagon the men in it and the driver hear him; nobody outside does.
     WHO MAY        a man of a side the player holds (ai-orders.ts playerHolds): watching, his words are nobody's orders.
     IN WORDS       (the order line) the order typed as it is said, its parts in any order: who it is for (the
                    section, a fire team, the gunner, a man by name, the man looked at), what, where (what the look
                    ended on, here, a clock bearing, a side, a range), how (quietly, at the double, keep low, the
                    spacing in metres) and when (now, on his word, on his shot). P.readOrder below; the page only
                    shows what it reads. To a fire team or a man an order is theirs alone: each who hears it acts.
                    Hold fire and fire at will are each man's standing order (u.roeOrder, the fire gate's, sim.ts);
                    get down, keep low, on your feet his posture order (u.stanceOrder, ai-soldier.ts); lights out, lights
                    on, and lights as they need them his order about lamps (u.lightsOrder, lamp-kit.ts). An order on his
                    word waits in the men who heard it until a "Go!" reaches them, each by his own ears; on his shot,
                    until his report does (S.hearingModel's reach for a rifle or a gun).

   Switch: S.wordModel.on. Off, an order goes to every man of his section at once, as the command bar's does. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const DM=CinderDMath;

const W     =S.wordModel={on:true,
 /* times the drill's 4.5 m between men (ai-section.ts DRILL.spacing): close 2.5 m, normal 4.5, open 7.7, wide 10.8 */
 spread:{close:.55,normal:1,open:1.7,wide:2.4},
 shapes:['file','stagger','wedge','line'],
 follow:{every:2,moved:5,behind:4},   // s between his section's looks at him; m he must have gone; m behind him they form
 watch:{arc:.3,step:.14,wide:.45},     // rad: a watcher's arc either side, the step between men, the furthest set off it
 guardOff:8,                           // m out from a door the men watching it lie
 debusReach:8,                         // m: a man this close to a wagon is heard inside it
 keep:14,                              // s after it was said that an order still finds men who hear it passed on
 radio:true,                           // he keys his section's personal radio when one of his men is beyond his voice
 drill:4.5,                            // m between men in the drill's normal order: "eight metres" is 8/4.5 of it
 hold:180,                             // s an order on his word or his shot waits in the men who have it
 /* (Quick word) the order button read: a flick is the mouse moved `flick` counts or more while it is down; the ring
    shows once it has been held `still` s without one; let go before that, unmoved, it is a tap. What counts as trees
    to go through: n trunks within r of the point (EST: a copse 36 m across, about one tree to 170 m2; a man standing in
    the battle's stands still sees most of 30 m between the trunks, under the crowns and over the bushes, so it is the
    trunks, not the sight, that make a wood here); as houses: n buildings within r (EST: a street, not a farm) */
 quick:{flick:24,still:.22,woods:{r:18,n:6},town:{r:55,n:3}},
 /* (Quick word) the way told for one move. Through trees each man keeps the next in sight: the section closes to a share
    (keep) of the distance at which a man at the chest is still half seen (see) through the wood on its way, measured with
    the eye's own laws along eight bearings from three points of the way, out to far metres; under thick (m) it goes in
    single file, else staggered. Through houses: staggered, a file along the wall on each side, a body (off) short of it,
    out to reach metres (EST: drill books put men 3-5 m apart along the walls of a street). A street cleared house by
    house: the standing houses whose middles lie within street metres of the line, nearest first, at most houses. */
 via:{woods:{see:.5,keep:.6,thick:15,far:40,eye:1.6,chest:1.2},town:{spread:.8,reach:8,off:.8,street:12,houses:8},
  stats:{woods:0,town:0,streets:0,next:0,back:0}},
 /* (Quick word) shown: where he means, by his arm. It stays out `hold` s past his words (EST: a beat for a man who
    heard "there" to look round for it); a signal without words is held `quietHold` s (EST). It is seen with the
    battle's eye (senses.ts eyeWeight, the off-axis falling away, the night, the brim, tunnel vision; the line, the
    leaves and the smoke between), out to `range` m (EST: an arm 0.7 m long is 16 minutes of arc at 150 m, a plain shape
    by day), at the rate the eye finds a moving man (weapons.ts perceive: rate x dt / (0.45 + d/150)). A man who heard
    "there" and has not seen it looks to him for `look` s. His arm points from `z` m over the ground he points at. */
 /* (Quick word) reach: his hand from his shoulder, the arm straight out (EST: about 0.65 m for a grown man) */
 shown:{hold:.6,reach:.65,quietHold:1.4,range:150,look:2.5,z:1,n:0,
  /* he keeps his arm out while men who heard "there" are still looking round for it, to the end of their look; and
     the men of his own section glance at him every `every` s for `for` s, as men watch their leader for a signal
     (EST: a few seconds apart on the move; the drilled more often, by their `indicate`, from every x 1.5 to x 0.75) */
  glance:{every:6,for:.6},
  stats:{points:0,gun:0,busy:0,saw:0,looked:0,quiet:0,passed:0,held:0,glanced:0,asked:0}},
 stats:{said:0,heard:0,acted:0,whole:0,alone:0,relays:0,unheard:0,door:0,follows:0,refused:0,aboard:0,keyed:0,byRadio:0,
  waiting:0,released:0,lapsed:0,lines:0,taps:0,flicks:0}};
if(Array.isArray(S.battleShape))S.battleShape.push('_wordQ','_wordFollow','wordLast','_wordSay','_wordWays');
const REG=['book','easy','pressed','frantic'];
/* By register: book, easy, pressed, frantic. {th} is what he points at ("that wall", "the Mule"), {Th} the same capped. */
const BANK     ={
 follow:       ['On me. Keep it tight.','On me, lads.','On me! Move!','On me! Go! Go!'],
 hold:         ['Halt. Go firm here.','Hold it here, lads.','Hold here! Get down!','Stop! Get down!'],
 move:         ['Move to {th}.','Right, over to {th}.','Move! {Th}!','Go! {Th}! Go!'],
 rush:         ['Rush {th}. Don\'t stop.','Leg it over to {th}, don\'t stop!','Rush! {Th}! Go!','Run! {Th}! Now!'],
 assault:      ['Take {th}. Grenades first.','We\'re taking {th}, lads.','Assault! {Th}! Go!','Take it! Go! Go!'],
 flank:        ['Flanking. Round the side and take {th}.','Round the side, lads, and hit {th}.','Flanking! Round the side!','Round the side! Go!'],
 suppress:     ['Rapid fire, {th}.','Rounds down on {th}, lads.','Rapid fire! {Th}!','Fire! {Th}! Keep firing!'],
 cover:        ['Take cover. Watch {th}.','Get in cover, lads.','Take cover!','Cover! Get down!'],
 takecover:    ['Behind {th}, and watch your front.','Get behind {th}, lads.','Behind {th}! Move!','{Th}! Get behind it!'],
 watch:        ['Watch {th}. Eyes on it.','Eyes on {th}, lads.','Watch {th}!','{Th}! Watch it!'],
 withdraw:     ['Break contact. Back to the start line.','Pull back, lads. Steady.','Back! Pull back!','Get back! Back!'],
 spread_close: ['Close up. Two metres.','Close in a bit, lads.','Close up!','Close up! Tight!'],
 spread_normal:['Normal spacing. Five metres.','Five metres, lads.','Five metres!','Spread out!'],
 spread_open:  ['Spread out. Eight metres.','Spread out a bit, lads.','Spread out!','Spread out! Spread out!'],
 spread_wide:  ['Open right out. Ten metres and more.','Right out, lads, open order.','Open order! Right out!','Spread right out!'],
 shape_file:   ['Single file.','Single file, lads.','Single file!','File! One behind the other!'],
 shape_stagger:['Staggered file. Either side.','Stagger it, lads, either side.','Staggered file!','Either side! Stagger!'],
 shape_wedge:  ['Arrowhead.','Arrowhead, lads.','Arrowhead!','Arrowhead! Move!'],
 shape_line:   ['Extended line.','Get on line, lads.','Extended line!','On line! On line!'],
 clear:        ['Clear {th}. Room by room.','Right, we\'re clearing {th}.','Clear {th}! Go!','In! Clear it!'],
 stack:        ['Stack up on that door. We\'re going in.','Stack up on that door, lads.','Stack on the door!','Door! Stack up!'],
 flankin:      ['Round the back. In by the back door.','Round the back and in, lads.','Round the back! In!','Back door! Go!'],
 defend:       ['Into {th}. We hold it.','Get in {th}, we\'re holding it.','Get in {th}! Hold it!','Inside! Hold it!'],
 guard:        ['Watch that door. Nobody in or out.','Eyes on that door, lads.','Watch the door!','Door! Watch it!'],
 mount:        ['Mount up. Into {th}.','In {th}, lads.','Mount up! Move!','In! Get in!'],
 dismount:     ['Debus. Out both sides.','Everybody out, lads.','Debus! Debus!','Out! Out! Out!'],
 /* (the order line) */
 spread_gap:   ['{N} metres between men.','{N} metres apart, lads.','{N} metres!','{N} metres! Spread out!'],
 fire_hold:    ['Hold your fire.','Hold fire, lads.','Hold fire!','Stop! Hold your fire!'],
 fire_cease:   ['Cease fire.','Cease fire, lads.','Cease fire!','Cease fire! Cease fire!'],
 fire_free:    ['Fire at will.','Fire at will, lads.','Open fire!','Fire! Fire!'],
 posture_prone:['Get down.','Get down, lads.','Get down!','Down! Down!'],
 posture_crouch:['Keep low.','Keep low, lads.','Stay low!','Low! Keep low!'],
 posture_stand:['On your feet.','Up you get, lads.','On your feet!','Up! Up!'],
 posture_auto: ['Down or up as you need.','Your own call how you lie, lads.','As you need!','As you need!'],
 /* (By their own light 7.422) */
 lights_out:   ['Lights out. No lights.','Lights out, lads.','Kill the lights!','Lights out! Lights out!'],
 lights_on:    ['Lights on.','Get your lights on, lads.','Lights! Lights on!','Lights! Lights!'],
 lights_free:  ['Lights as you need them.','Use a light if you need one, lads.','Use your lights!','Use your lights!'],
 go:           ['Go.','Go on, lads.','Go! Go!','Go! Go! Go!'],
 cancel:       ['As you were. Belay that.','As you were, lads.','As you were!','Belay that! As you were!']
};
const KINDS=new Set(['follow','hold','move','rush','assault','flank','suppress','cover','takecover','watch','withdraw','spread','shape',
 'clear','stack','flankin','defend','guard','mount','dismount','fire','posture','lights','go','cancel']);
const BAR=new Set(['move','rush','assault','flank','suppress','cover','hold','withdraw']);   // the command bar's own orders
const bankKey=(o     )=>o.kind==='spread'?'spread_'+(o.spread||'normal'):o.kind==='shape'?'shape_'+(o.shape||'wedge'):
 o.kind==='fire'?'fire_'+(o.cease?'cease':o.roe==='free'?'free':'hold'):o.kind==='posture'?'posture_'+(o.stance||'auto'):o.kind==='lights'?'lights_'+(o.lights||'out'):o.kind;

/* The key his words go by while they are said: no drill of CQB2 is to answer "Clear that house" as a team's CLEAR, nor
   "Move! There!" as a stack's MOVE (mates-word.ts keeps its contacts out the same way). */
let SAYING     =null;
const baseKey=S.cqbCallKey;
if(baseKey)S.cqbCallKey=function(text     ){return SAYING||baseKey(text);};
function say(sim     ,u     ,text     ,kind     ,effort     ){
 SAYING='WORD:'+kind;let call=null;
 try{call=sim.cqbCall(u,text,{effort,priority:'priority'});}finally{SAYING=null;}
 return call;
}

/* ---- what he points at ---------------------------------------------------------------------------------------------- */
function houseWord(b     ){const k=String(b&&b.kind||'').toLowerCase();return/house|cottage|farm|villa|home|terrace|bungalow/.test(k)?'house':'building';}
function coverWord(o     ){
 const k=String(o&&(o.kind||o.type)||'').toLowerCase();
 const T       =[[/sandbag/,'those sandbags'],[/wall/,'that wall'],[/tree|trunk|log/,'that tree'],[/rock|boulder|stone/,'that rock'],
  [/car|truck|van|wreck|bus/,'that car'],[/crate|box/,'that crate'],[/hedge|bush/,'that hedge'],[/fence/,'that fence'],
  [/barrel|drum/,'those drums'],[/bank|berm|mound/,'that bank']];
 for(const [re,w] of T)if(re.test(k))return w;
 return'that cover';
}
const buildingById=(sim     ,id     )=>(sim.buildings||[]).find((b     )=>b&&b.id===id)||(sim.buildings||[])[id]||null;
function doorNear(sim     ,b     ,p     ){
 const plan=sim.planOf?sim.planOf(b):null;let best=null,bd=Infinity;
 for(const d of plan&&plan.doors||[])if(d.exterior){const k=Math.hypot(d.x-p.x,d.y-p.y);if(k<bd){bd=k;best=d;}}
 return best;
}
/* The door on the far side from him: the one whose way out of the middle of the building is most nearly his own way in. */
function doorBack(sim     ,b     ,u     ){
 const plan=sim.planOf?sim.planOf(b):null;let best=null,bs=-Infinity;
 const ax=b.x-u.x,ay=b.y-u.y,al=Math.hypot(ax,ay)||1;
 for(const d of plan&&plan.doors||[])if(d.exterior){const dx=d.x-b.x,dy=d.y-b.y,l=Math.hypot(dx,dy)||1,s=(dx*ax+dy*ay)/(l*al);if(s>bs){bs=s;best=d;}}
 return best;
}
/* A point a few metres out from a door, on the line from the middle of the building through it. */
function outside(sim     ,b     ,d     ,k     ){
 const dx=d.x-b.x,dy=d.y-b.y,l=Math.hypot(dx,dy)||1;
 return sim.standable?sim.standable({x:d.x+dx/l*k,y:d.y+dy/l*k}):{x:d.x+dx/l*k,y:d.y+dy/l*k};
}
/* The thing at the end of his look, as he would name it: a wagon, a house, a known enemy, a thing to get behind, or the
   ground. The same tests as the command bar's click (ai-orders.ts readClick): an enemy within reach of the point that
   his side has reported in the last 20 s, a solid under 1.8 m within 3.4 m of it. */
P.wordContext=function(u     ,at     ){
 const out     ={kind:'ground',thing:'there',at:at?{x:at.x,y:at.y}:null,d:at&&u?Math.hypot(at.x-u.x,at.y-u.y):0};
 if(!at||!u)return out;
 let bv     =null,bd=4;
 for(const v of this.vehicles||[]){if(!(v.hp>0)||v.editorRemoved||v.destroyed)continue;const d=Math.hypot(v.x-at.x,v.y-at.y);if(d<bd){bd=d;bv=v;}}
 if(bv){
  const cls=this.vehicleClass?this.vehicleClass(bv):{};
  out.kind='vehicle';out.vehicle=bv.id;out.own=bv.team===u.team;out.seats=(cls.seats||0)>0;out.at={x:bv.x,y:bv.y};
  out.thing='the '+(cls.name||'wagon');
  out.ours=this.units.some((m     )=>m.mounted===bv.id&&m.squad===u.squad);
  return out;
 }
 const b=this.buildingWith?this.buildingWith(at,.6):null;
 if(b&&!b.ruined){const plan=this.planOf?this.planOf(b):null;if(plan&&plan.rooms&&plan.rooms.length){
  out.kind='building';out.building=b.id;out.thing='that '+houseWord(b);
  const dn=doorNear(this,b,at);if(dn){out.door={x:dn.x,y:dn.y};out.doorD=Math.hypot(dn.x-at.x,dn.y-at.y);}
  return out;}}
 let kn     =null,kd=6;
 for(const r of (this.picture?this.picture(u.team):[])||[]){if(this.time-r.time>20)continue;const d=Math.hypot(r.x-at.x,r.y-at.y);if(d<kd){kd=d;kn=r;}}
 if(kn){out.kind='enemy';out.at={x:kn.x,y:kn.y};out.thing='that position';return out;}
 /* (Quick word) among trees: a stand of them round the point. "There" in his words; the trees are the line's label */
 const cs=canopy(this,at,W.quick.woods.r);
 if(cs.n>=W.quick.woods.n){out.kind='woods';out.label=cs.n>=15?'the wood':'the trees';out.canopy=cs.share;out.trees=cs.n;return out;}
 let so     =null,sd=3.4;
 for(const o of this.objects||[]){
  if(!(o.hp>0)||o.vehicle||(o.z||0)>=1.8||o.carries!==undefined||Math.abs(o.x-at.x)>sd||Math.abs(o.y-at.y)>sd)continue;
  const d=Math.hypot(o.x-at.x,o.y-at.y);if(d<sd){sd=d;so=o;}
 }
 if(so){out.kind='cover';out.at={x:so.x,y:so.y};out.thing=coverWord(so);return out;}
 /* (Quick word) the ground among houses: a street, a yard between them */
 const hs=housesNear(this,at,W.quick.town.r);
 if(hs.length>=W.quick.town.n){out.kind='town';out.label='the houses';out.houses=hs.map((h     )=>h.id);}
 return out;
};
/* (Quick word) the share of the ground within r of p under the crowns of the trees standing there (each crown a disc,
   its part inside the circle taken as the share of its width inside it), and how many trunks stand inside it */
function canopy(sim     ,p     ,r     ){
 let A=0,n=0;
 for(const t of sim.trees||[]){
  if(!t||t.felled)continue;
  const d=Math.hypot(t.x-p.x,t.y-p.y),c=t.crownR||0;
  if(d<r)n++;
  if(c>0&&d<r+c)A+=Math.PI*c*c*clamp((r+c-d)/(2*c),0,1);
 }
 return{share:Math.min(1,A/(Math.PI*r*r)),n};
}
function housesNear(sim     ,p     ,r     ){
 const out       =[];
 for(const h of sim.buildings||[]){
  if(!h||h.ruined||Math.hypot(h.x-p.x,h.y-p.y)>=r)continue;
  const plan=sim.planOf?sim.planOf(h):null;if(plan&&plan.rooms&&plan.rooms.length)out.push(h);
 }
 return out;
}

/* ---- the words ------------------------------------------------------------------------------------------------------- */
P.wordText=function(u     ,o     ){
 if(o&&o.quiet)return signalText(o)||'';
 const B=BANK[bankKey(o)];if(!B)return'';
 const reg=this.netRegister?this.netRegister(u).level:'easy',ri=Math.max(0,REG.indexOf(reg));
 let line=B[ri],th=o.thing||'there';
 /* (the order line) round the side he named; and a fire control order with a range in it said in the drill's order of
    words, the range, where it is, the kind of fire ("Two hundred. Half right, that hedge. Rapid fire!"), bar frantic */
 if(o.kind==='flank'&&o.side)line=[cap(o.side)+' flanking. Round the '+o.side+' and take {th}.','Round the '+o.side+', lads, and hit {th}.',
  cap(o.side)+' flanking! Go!','Round the '+o.side+'! Go!'][ri];
 /* (Quick word) through the trees, through the houses: the way first, and how they keep to it */
 if((o.kind==='move'||o.kind==='rush')&&o.via)line=(o.via==='woods'?['Through the trees to {th}. Keep close.','Through the trees to {th}, lads. Keep close.',
  'Through the trees! {Th}!','Trees! {Th}! Go!']:['Through the houses to {th}. Along the walls.','Through the houses to {th}, lads, along the walls.',
  'Through the houses! {Th}!','Houses! {Th}! Go!'])[ri];
 if(o.kind==='clear'&&o.street)line=['Clear the houses up to there. House by house.','Right, lads, house by house, up to there.','House by house! Up to there!','Houses! Clear them!'][ri];
 if(o.kind==='suppress'&&o.range&&ri<3){const R=cap(rangeWords(o.range)),I=cap(o.ind||th);line=ri<2?R+'. '+I+'. Rapid fire!':R+'! '+I+'! Rapid fire!';}
 /* "Move to there" is nobody's English: on bare ground the word is "there", or "that ground" where a place is meant */
 if(th==='there'){line=line.replace(/ (to|on) \{th\}/,' {th}');if(!/^(move|rush|suppress|cover)$/.test(o.kind))th='that ground';}
 line=line.replace(/\{th\}/g,th).replace(/\{Th\}/g,cap(th)).replace(/\{N\}/g,cap(numWords(o.gap||0)));
 /* what goes with it in the same breath (spacing, shape, posture, fire) first, then the order; then when */
 {const said=(o.with||[]).filter((w     )=>!w.unsaid);   // "open fire on…": the fire free goes without saying
  if(said.length)line=said.map((w     )=>this.wordText(u,{...w,with:null,toWord:null,trigger:null})).join(' ')+' '+line;}
 /* "rush that hedge then go firm": the going firm at the end of it is the move's own, said with it */
 if(o.firm)line+=' '+['Go firm there.','Then go firm, lads.','Go firm there!','Then down!'][ri];
 if(o.trigger)line+=' '+(o.trigger==='shot'?['On my shot.','Wait for my shot, lads.','On my shot!','Wait for my shot!']:
  ['On my word.','Wait for my word, lads.','On my word!','Wait! On my word!'])[ri];
 /* to whom, first: "A team, rapid fire…", "Patel! Get down!" */
 if(o.toWord)line=o.toWord+(ri<2?', ':'! ')+(/^(I|A team|B team)\b/.test(line)?line:line.charAt(0).toLowerCase()+line.slice(1));
 return line;
};
const cap=(s     )=>{s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);};
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen',
 'fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWords(n     )        {
 n=Math.round(n);
 if(n<20)return ONES[n]||String(n);
 if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
 if(n<1000){const r=n%100;return ONES[Math.floor(n/100)]+' hundred'+(r?' and '+numWords(r):'');}
 return String(n);
}
/* A range as a fire controller gives it: to the nearest fifty past two hundred metres, twenty-five inside it, and fifty
   past a hundred said short ("one-fifty", "two-fifty"). */
function rangeWords(r     ){
 const m=r>200?Math.round(r/50)*50:Math.round(r/25)*25||Math.max(5,Math.round(r/5)*5);
 if(m>=100&&m<1000&&m%100===50)return ONES[Math.floor(m/100)]+'-fifty';
 return numWords(m);
}
/* Where a thing is from where he faces, as an indication gives it (rel: rad, + to his right) */
function dirWord(rel     ){
 rel=Math.atan2(Math.sin(rel),Math.cos(rel));
 const a=Math.abs(rel)*180/Math.PI,s=rel<0?'left':'right';
 return a<10?'straight ahead':a<32?'quarter '+s:a<62?'half '+s:a<125?s:a<165?'behind, '+s:'behind us';
}
/* The least effort over the din where he stands, by the drill's margin, at the furthest of them within earshot. */
function effortFor(sim     ,u     ,men     ){
 const C=S.cqbFlowParams&&S.cqbFlowParams.calls;if(!C)return undefined;
 if((u.suppression||0)>.3||sim.time-(u.nearMissAt??-99)<2)return'shouted';
 let far=0;for(const v of men){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<=C.range&&d>far)far=d;}
 if(!far)return'raised';
 const bg=sim.soundBackground?(C.byPlace?sim.soundBackground(u.x,u.y):sim.soundBackground()):55;
 const need=bg+C.margin.drill+20*DM.log10(Math.max(1,far));
 for(const e of ['normal','raised','loud'])if(S.cqbCallLevels[e]>=need)return e;
 return'shouted';
}

/* ---- saying it ------------------------------------------------------------------------------------------------------- */
/* What the order needs before it is worth saying. Returns the reason it is not, or null; fills in the door. */
function needs(sim     ,u     ,o     ){
 switch(o.kind){
  case'move':case'rush':case'assault':case'flank':case'suppress':case'watch':case'takecover':
   return o.at?null:'Look at where you mean first.';
  case'clear':case'stack':case'flankin':case'defend':case'guard':{
   const b=o.building!=null?buildingById(sim,o.building):null;
   if(!b)return'There is no building where you are looking.';
   if(o.kind==='flankin')o.door=doorBack(sim,b,u);
   else if(o.kind==='stack'||o.kind==='guard')o.door=o.door||doorNear(sim,b,o.at||u);
   if((o.kind==='stack'||o.kind==='flankin'||o.kind==='guard')&&!o.door)return'That building has no door to it.';
   if(o.door)o.door={x:o.door.x,y:o.door.y};
   return null;}
  case'mount':{
   const v=(sim.vehicles||[]).find((x     )=>x.id===o.vehicle);
   if(!v||!(v.hp>0)||v.team!==u.team)return'No wagon of ours there.';
   if(!((sim.vehicleClass(v).seats||0)>0))return'There are no seats in the '+(sim.vehicleClass(v).name||'wagon')+'.';
   return null;}
  case'dismount':{
   const v=wagonBeside(sim,u,o);
   if(!v)return'None of his men are in a wagon beside him.';
   o.vehicle=v.id;return null;}
 }
 return null;
}
/* The wagon his men are in, close enough beside him for them to hear him in it. */
function wagonBeside(sim     ,u     ,o     ){
 let best=null,bd=W.debusReach;
 for(const v of sim.vehicles||[]){
  if(!(v.hp>0)||v.team!==u.team)continue;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>bd)continue;
  if(v.id!==o.vehicle&&!sim.units.some((m     )=>m.mounted===v.id&&m.squad===u.squad))continue;
  bd=d;best=v;
 }
 return best;
}

P.sayOrder=function(u     ,o     ){
 o=o||{};
 if(!u||!u.possessed)return{error:'Only the man in your hands gives orders aloud.'};
 if(this.playerHolds&&!this.playerHolds(u.team)){W.stats.refused++;return{error:'Watching: his section fights under its own commander. Take a side (P) to give orders.'};}
 if(!KINDS.has(o.kind))return{error:'There is no such order.'};
 const key=u.squad;if(key==null)return{error:'He has no section to give orders to.'};
 const ctx=o.at?this.wordContext(u,o.at):{kind:'ground',thing:'there',at:null};
 /* at the thing he names: a reported enemy's place, the thing to get behind, the wagon; on a house or the ground, where he looks */
 const at=o.at?(ctx.at&&(ctx.kind==='enemy'||ctx.kind==='cover'||ctx.kind==='vehicle')?ctx.at:{x:o.at.x,y:o.at.y}):null;
 const ord     ={kind:o.kind,at,spread:o.spread||null,shape:o.shape||null,gap:o.gap||null,
  building:o.building??ctx.building??null,vehicle:o.vehicle??ctx.vehicle??null,door:o.door||ctx.door||null,
  thing:o.thing||ctx.thing,ctx:ctx.kind,by:u.id,team:u.team,sec:key,t:this.time,text:'',
  /* (the order line) its parts: fire and posture, the side, the range and indication, to whom, when */
  roe:o.roe||null,cease:!!o.cease,stance:o.stance||null,lights:o.lights||null,side:o.side||null,range:o.range||null,ind:o.ind||null,
  to:Array.isArray(o.to)&&o.to.length?o.to.slice():null,toWord:o.toWord||null,trigger:o.trigger||null,with:null,held:null,
  /* (Quick word) the way through (trees, houses), the going firm at the end, by hand alone, and what he points with
     (the line read them; the order said had dropped them, so "then go firm" was shown and never said) */
  via:o.via||null,street:!!o.street,houses:o.houses?o.houses.slice():null,firm:!!o.firm,quiet:!!o.quiet,point:o.point||null};
 if(ord.kind==='mount'&&ord.vehicle==null&&o.at)ord.vehicle=ctx.vehicle;
 if(ord.kind==='flank'&&ord.side&&ord.at)ord.at.side=ord.side;      // ai-orders.ts playerTaskFor: round the side he named
 ord.with=(o.with||[]).filter((w     )=>w&&KINDS.has(w.kind)&&!/^(go|cancel)$/.test(w.kind))
  .map((w     )=>({...w,at:w.at||at,by:u.id,team:u.team,sec:key,t:this.time,to:ord.to,with:null,trigger:null}));
 /* Seated in a wagon (embark.ts takeSeat: he is not on the ground): the men in it and its driver hear him. */
 const ride=u.mounted!=null?(this.vehicles||[]).find((v     )=>v.id===u.mounted):null;
 if(ride)return sayAboard(this,u,ord,ride);
 /* "Go!" and "As you were" are about orders of his that are waiting on his word: without one, there is nothing to say */
 if(ord.kind==='go'||ord.kind==='cancel'){
  ord.held=waitingOn(this,u,ord.kind==='go'?'word':null).map((q     )=>q.root);
  if(!ord.held.length)return{error:ord.kind==='go'?'Nothing of yours is waiting for the word.':'No order of yours is waiting to be belayed.'};
 }
 const need=needs(this,u,ord);if(need)return{error:need};
 ord.text=this.wordText(u,ord);
 const men=this.sectionMembers(key).filter((v     )=>v.id!==u.id&&!v.possessed);
 /* the men it is for: his section, or the team or men he named. He raises his voice for the furthest of them. */
 const mine=ord.to?men.filter((v     )=>ord.to.includes(v.id)):men;
 if(!mine.length)return{error:'None of them is left to hear it.'};
 if(!W.on){W.stats.said++;doIt(this,ord,u,mine,!ord.to);return{said:ord.text,heard:mine.length,of:mine.length,off:true};}
 if(ord.quiet)return signalOrder(this,u,ord,mine);
 const effort=o.effort&&S.cqbCallLevels&&S.cqbCallLevels[o.effort]!=null?o.effort:effortFor(this,u,mine);
 const call=say(this,u,ord.text,ord.kind,effort);
 if(!call)return{error:'He cannot say it now.'};
 call.order=ord;
 const q     ={o:ord,root:call.id,calls:[call],heard:new Set(),acted:new Set(),whole:false,relays:[],until:call.t1+(ord.trigger?W.hold:W.keep),
  of:mine.length,last:null,waiting:new Set(),gone:new Set(),go:false};
 (this._wordQ||(this._wordQ=[])).push(q);
 q.last=this.wordLast={t:this.time,by:u.id,sec:key,kind:ord.kind,text:ord.text,heard:0,of:mine.length,passed:0,whole:false,ids:[],effort:call.effort,
  at:ord.at,done:false,radio:null,held:ord.trigger,waiting:0,gone:0,to:ord.to?ord.to.length:0};
 q.radio=keyed(this,u,ord,mine,call);
 if(q.radio)q.last.radio={heard:0,done:false};
 /* (Quick word) where he means, shown as he says it: his arm out at it, or his rifle already on it */
 q.shows=[];showFrom(this,q,u,call.t1,false);
 W.stats.said++;
 return{said:ord.text,of:mine.length,effort:call.effort,radio:!!q.radio,t1:call.t1};
};
/* His orders waiting in his men (said on his word or his shot, and not yet gone): `on` the one or the other, or both */
function waitingOn(sim     ,u     ,on     ){
 return(sim._wordQ||[]).filter((q     )=>q.o.by===u.id&&q.o.trigger&&(!on||q.o.trigger===on)&&!q.go&&
  (q.waiting.size||q.calls.some((c     )=>!c.done)));
}
/* Several orders in one go ("A team, rapid fire; B team, round the right"): the first now, each of the rest when he has
   finished saying the one before (stepWords below), as a man says them, one after another. */
P.sayOrders=function(u     ,list     ){
 const out       =[];
 if(!list||!list.length)return out;
 W.stats.lines++;
 /* one mouth: while he is still saying the last thing, these wait their turn behind it */
 if(speaking(this,u)||this._wordSay&&this._wordSay.some((x     )=>x.by===u.id)){
  for(const o of list)(this._wordSay||(this._wordSay=[])).push({by:u.id,o});
  out.push({queued:true,said:this.wordText(u,list[0])});return out;
 }
 const r=this.sayOrder(u,list[0]);out.push(r);
 if(!r||r.error)return out;
 for(let i=1;i<list.length;i++)(this._wordSay||(this._wordSay=[])).push({by:u.id,o:list[i]});
 return out;
};
const speaking=(sim     ,u     )=>(sim._wordQ||[]).some((q     )=>q.calls.some((c     )=>c.by===u.id&&!c.done));
/* Over the set. He keys his section's personal radio as well when one of his men is beyond his voice: further than a
   call carries (cqb-calls.ts range), or where the din needs more than his loudest voice short of a shout, or he is
   under fire and shouting. The words go on the air as the battle's other traffic does (comms.ts transmit: air time by
   the words, a busy net waited for or given up), and each man's own set hears them or not from where he stands
   (radio-net.ts radioManHears: the link, the jamming, the ground between). A man with no set has only the voice. */
function keyed(sim     ,u     ,o     ,men     ,call     ){
 if(!W.radio||o.kind==='dismount'||!sim.transmit||!sim.radioManHears||!sim.radioManSet||!sim.radioManSet(u,'prr'))return null;
 const C=S.cqbFlowParams&&S.cqbFlowParams.calls;if(!C)return null;
 if(call.effort!=='shouted'&&!men.some((v     )=>Math.hypot(v.x-u.x,v.y-u.y)>C.range))return null;
 const rec=sim.transmit({from:u,net:'SQUAD:'+u.squad,text:o.text,type:'ORDER',priority:'priority'});
 if(!rec)return null;
 W.stats.keyed++;
 return{rec,at:rec.time+rec.seconds,done:false,heard:0};
}
/* From a seat: the cabin is one room, so everybody in it hears him; the driver takes "move", "rush" and "hold" as his. */
function sayAboard(sim     ,u     ,o     ,v     ){
 const name=sim.vehicleClass?sim.vehicleClass(v).name||'wagon':'wagon';
 let r     =null;
 if(o.kind==='dismount'){o.text=sim.wordText(u,o);r=sim.debus(v.id,'Ordered out');}
 else if(o.kind==='move'||o.kind==='rush'){
  if(!o.at)return{error:'Look at where you mean first.'};
  o.text='Driver, '+(o.kind==='rush'?'foot down, ':'')+'take us to '+(o.thing==='there'?'there':o.thing)+'.';
  r=sim.groupOrder([v.id],o.kind,o.at,{});
 }
 else if(o.kind==='hold'){o.text='Driver, stop here.';v.path=[];r={said:o.text};}
 else return{error:'Nobody outside the '+name+' hears you in it.'};
 W.stats.said++;W.stats.aboard++;
 sim.wordLast={t:sim.time,by:u.id,sec:u.squad,kind:o.kind,text:o.text,heard:0,of:0,passed:0,whole:true,ids:[],aboard:v.id,at:o.at,done:true};
 if(r&&r.error)return{error:r.error};
 return{said:o.text,aboard:v.id};
}

/* ---- hearing it, and acting ------------------------------------------------------------------------------------------ */
/* The men of his section listen for him as a stack listens for its drill: the drill's margin, not any other voice's. */
const baseThr=P.cqbCallThreshold;
if(baseThr)P.cqbCallThreshold=function(v     ,call     ){
 const T=baseThr.apply(this,arguments       );
 const o=call&&call.order;
 if(!W.on||!o||v.team!==o.team||v.squad!==o.sec)return T;
 const M=S.cqbFlowParams&&S.cqbFlowParams.calls&&S.cqbFlowParams.calls.margin||{drill:0,other:6};
 return T-(M.other-M.drill);
};
const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});
const ahead=(u     ,k     )=>({x:u.x+DM.cos(u.facing||0)*k,y:u.y+DM.sin(u.facing||0)*k});
function threatOf(sim     ,o     ,at     ){return sim.primaryContact&&sim.sectionPicture?sim.primaryContact(sim.sectionPicture(o.sec),at):null;}
/* The share of the section, him included, that knows it: three in five makes it the section's (ai-orders.ts). */
function share(){return S.movementModel&&S.movementModel.sectionShare||.6;}
function actOn(sim     ,q     ,fresh     ){
 const o=q.o;
 if(o.kind==='go'||o.kind==='cancel'){theWord(sim,q,fresh);return;}
 /* (the order line) to a team or to men by name: only they act on it; the rest heard an order that is not theirs */
 const mine=o.to?fresh.filter((v     )=>o.to.includes(v.id)):fresh;
 if(!mine.length)return;
 /* on his word or his shot: they have it, and wait for it */
 if(o.trigger&&!q.go){
  for(const v of mine){q.waiting.add(v.id);v.intent=o.trigger==='shot'?'Ready: waiting for his shot':'Ready: waiting for the word';}
  W.stats.waiting+=mine.length;return;
 }
 actNow(sim,q,mine);
}
/* "Go!" (or "As you were"): each man who hears it, and has an order of his waiting, goes now (or waits no longer); a man
   who did not hear it waits on, as a man does who missed the word. */
function theWord(sim     ,q     ,fresh     ){
 for(const h of sim._wordQ||[]){
  if(!q.o.held||!q.o.held.includes(h.root))continue;
  const men=fresh.filter((v     )=>h.waiting.has(v.id));
  if(!men.length)continue;
  for(const v of men)h.waiting.delete(v.id);
  if(q.o.kind==='cancel'){for(const v of men)v.intent='Stood down: the order belayed';h.belayed=(h.belayed||0)+men.length;continue;}
  for(const v of men)h.gone.add(v.id);
  h.go=true;h.until=Math.max(h.until,sim.time+W.keep);
  W.stats.released+=men.length;
  actNow(sim,h,men);
 }
}
function actNow(sim     ,q     ,fresh     ){
 if(q.whole)return;                       // the section has it already: whoever hears it now is in it
 const o=q.o,by=sim.entity(o.by);
 /* his fire, his posture and his lamp are each man's own: whoever has it does it, with no share of the section to wait for */
 if(o.kind==='fire'||o.kind==='posture'||o.kind==='lights'||o.to){
  const now=fresh.filter((v     )=>!q.acted.has(v.id));
  if(!now.length)return;
  for(const v of now)q.acted.add(v.id);
  W.stats.alone+=now.length;
  return doIt(sim,o,by,now,false);
 }
 const all=sim.sectionMembers(o.sec).filter((v     )=>v.id!==o.by&&!v.possessed);
 const knows=all.filter((v     )=>q.heard.has(v.id)&&(!o.trigger||q.gone.has(v.id))).length;
 if((knows+1)/(all.length+1)>=share()){
  q.whole=true;W.stats.whole++;
  for(const v of all)q.acted.add(v.id);
  doIt(sim,o,by,all,true);
  return;
 }
 const now=fresh.filter((v     )=>!q.acted.has(v.id));
 if(!now.length)return;
 for(const v of now)q.acted.add(v.id);
 W.stats.alone+=now.length;
 doIt(sim,o,by,now,false);
}
function doIt(sim     ,o     ,by     ,men     ,whole     ){
 if(!by)return;
 W.stats.acted+=men.length;
 /* what was said with it in the same breath first (the spacing, the shape, the posture, the fire), then the order */
 for(const w of o.with||[])doOne(sim,w,by,men,whole);
 return doOne(sim,o,by,men,whole);
}
function doOne(sim     ,o     ,by     ,men     ,whole     ){
 const ids=men.map((v     )=>v.id);
 if(BAR.has(o.kind)){
  /* him too, so that the command bar's own share reads it as his section's */
  if(whole)ids.push(by.id);
  const at=o.at||(o.kind==='cover'?ahead(by,30):null);
  const r=sim.groupOrder(ids,o.kind,at,{perMan:!whole,said:true});
  /* (Quick word) through trees or houses: the section's way for this move (a few who heard go as they are) */
  if(whole&&o.via&&at&&(o.kind==='move'||o.kind==='rush'))goVia(sim,o,men,at);
  if(at&&sim.orderMarks)sim.orderMarks.push({x:at.x,y:at.y,kind:o.kind,life:3});
  return r;
 }
 switch(o.kind){
  case'follow':return follow(sim,o,by,men,whole);
  case'watch':case'guard':case'takecover':case'defend':return defend(sim,o,by,men,whole);
  case'clear':case'stack':case'flankin':return clearIt(sim,o,by,men,whole);
  case'spread':case'shape':{
   /* a formation is the section's: it changes when most of them know */
   if(!whole)return;
   const sec=sim.sectionState(o.sec),w=sec.word||(sec.word={spread:1,shape:null,watch:null});
   if(o.kind==='spread')w.spread=o.spread==='gap'&&o.gap>0?clamp(o.gap/W.drill,.3,4):W.spread[o.spread]||1;else w.shape=o.shape==='wedge'?null:o.shape;
   return;}
  /* (the order line) hold fire, fire at will: his standing order, which the fire gate keeps (sim.ts: u.roe 'hold' fires
     nothing, ai-soldier.ts: nor throws); get down, keep low, on your feet: the posture he keeps (ai-soldier.ts) */
  case'fire':
   for(const v of men){v.roeOrder=o.roe==='free'?'free':'hold';v.roe=v.roeOrder;if(v.roe==='hold'){v.fireAt=null;v.aimTarget=null;}}
   return;
  case'posture':
   for(const v of men)v.stanceOrder=o.stance||'auto';
   return;
  /* (By their own light 7.422) out, and none is lit till he is told he may; on, whoever has one that throws light has it lit; or as he sees fit again */
  case'lights':
   for(const v of men){v.lightsOrder=o.lights==='free'?null:o.lights||'out';v.lightsTill=null;v._lampNext=0;}
   return;
  case'dismount':return sim.debus(o.vehicle,'Ordered out');
  case'mount':{
   const r=sim.mountUp(whole?sim.sectionMembers(o.sec).filter((v     )=>v.id!==by.id&&!v.possessed).map((v     )=>v.id):ids,o.vehicle,{by:'player'});
   return r;}
 }
}
/* "On me": a move to a point a few metres behind him, facing the way he faces, kept up as he goes (stepWords). */
function behind(sim     ,u     ){const k=W.follow.behind;const p={x:u.x-DM.cos(u.facing||0)*k,y:u.y-DM.sin(u.facing||0)*k};return sim.standable?sim.standable(p):p;}
function follow(sim     ,o     ,by     ,men     ,whole     ){
 const p=behind(sim,by);
 if(!whole)return sim.groupOrder(men.map((v     )=>v.id),'move',p,{perMan:true,said:true});
 const t=S._newTask('MOVE',p,{by:'player',face:ahead(by,30),label:'their commander',reason:'Ordered: '+o.text});
 if(sim.giveSectionTask(o.sec,t,true))(sim._wordFollow||(sim._wordFollow={}))[o.sec]={by:by.id,task:t.id,at:{x:by.x,y:by.y},next:sim.time+W.follow.every};
}
function defend(sim     ,o     ,by     ,men     ,whole     ){
 let at     =null,face     =null,watch     =null;
 switch(o.kind){
  case'watch':at=sim.standable(centroid(men.concat([by])));face={x:o.at.x,y:o.at.y};watch=face;break;
  case'guard':{const D=o.door,dx=by.x-D.x,dy=by.y-D.y,l=Math.hypot(dx,dy)||1;
   at=sim.standable({x:D.x+dx/l*W.guardOff,y:D.y+dy/l*W.guardOff});face={x:D.x,y:D.y};watch=face;break;}
  case'takecover':{
   /* behind it from the enemy the section knows of, else from the way he is looking past it */
   const c=o.at,th=threatOf(sim,o,c);
   const ax=th?th.x-c.x:c.x-by.x,ay=th?th.y-c.y:c.y-by.y,l=Math.hypot(ax,ay)||1;
   at=sim.standable({x:c.x-ax/l*1.6,y:c.y-ay/l*1.6});face={x:c.x+ax/l*30,y:c.y+ay/l*30};break;}
  case'defend':{const b=buildingById(sim,o.building);if(!b)return;at={x:b.x,y:b.y};const th=threatOf(sim,o,at);face=th?{x:th.x,y:th.y}:ahead(by,40);break;}
 }
 if(!at)return;
 if(!whole){
  const ids=men.map((v     )=>v.id);
  return o.kind==='watch'||o.kind==='guard'?sim.groupOrder(ids,'cover',face,{perMan:true,said:true}):sim.groupOrder(ids,'move',at,{perMan:true,said:true});
 }
 const t=S._newTask('DEFEND',at,{by:'player',face,reason:'Ordered: '+o.text});
 if(sim.giveSectionTask(o.sec,t,true)){
  const sec=sim.sectionState(o.sec),w=sec.word||(sec.word={spread:1,shape:null,watch:null});
  w.watch=watch?{x:watch.x,y:watch.y,task:t.id}:null;
 }
}
function clearIt(sim     ,o     ,by     ,men     ,whole     ){
 const b=buildingById(sim,o.building);if(!b)return;
 const door=o.kind==='clear'?null:o.door;
 if(!whole){
  /* the few who heard go to the door (the one he named, or the nearest) and wait there for the rest */
  const d=door||doorNear(sim,b,centroid(men));
  return sim.groupOrder(men.map((v     )=>v.id),'move',d?outside(sim,b,d,3):{x:b.x,y:b.y},{perMan:true,said:true});
 }
 const t=S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,by:'player',reason:'Ordered: '+o.text,wordDoor:door?{x:door.x,y:door.y}:null});
 const given=sim.giveSectionTask(o.sec,t,true);
 /* (Quick word) a street: the rest of the houses in turn, each when the last is clear (stepWays) */
 if(given&&o.street&&o.houses&&o.houses.length>1){
  const sec=sim.sectionState(o.sec),w=sec.word||(sec.word={spread:1,shape:null,watch:null});
  w.street={list:o.houses.slice(),i:0,task:t.id,phase:'clear',to:null,door:null,text:o.text||'house by house'};wayKept(sim,sec);W.via.stats.streets++;
 }
}
/* ---- the way (Quick word) -------------------------------------------------------------------------------------------- */
const wayKept=(sim     ,sec     )=>{const L=sim._wordWays||(sim._wordWays=[]);if(!L.includes(sec))L.push(sec);};
/* the task last given the section: given, it waits on the section's node until the section next thinks and takes it up
   (ai-orders.ts giveSectionTask, ai-section.ts: sec.task) */
const givenTask=(sim     ,key     )=>{const n=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[key];return n&&n.order&&n.order.task||null;};
/* Through trees: the shape and the spacing by how far a man is seen in this wood; through houses: a file along each
   wall. Kept for the task this move gave the section (sec.word.via), put back as it was after (stepWays). */
function goVia(sim     ,o     ,men     ,at     ){
 const sec=sim.sectionState(o.sec);if(!sec)return;
 const w=sec.word||(sec.word={spread:1,shape:null,watch:null}),was=w.via?w.via.was:{spread:w.spread||1,shape:w.shape||null,walls:!!w.walls};
 const t=givenTask(sim,o.sec),V=W.via;
 if(o.via==='woods'){
  const D=seeingDistance(sim,centroid(men),at);
  w.shape=D<V.woods.thick?'file':'stagger';w.walls=false;
  w.spread=clamp(Math.min(was.spread||1,D*V.woods.keep/W.drill),.3,4);
  w.via={kind:'woods',task:t&&t.id,was,see:D};V.stats.woods++;
 }else{
  w.shape='stagger';w.spread=V.town.spread;w.walls=true;
  w.via={kind:'town',task:t&&t.id,was};V.stats.town++;
 }
 wayKept(sim,sec);
}
/* How far a man is still half seen at the chest through the wood on the way, by the eye's own laws (the leaves, the
   grass, a trunk or a wall on the line): the median, over eight bearings from three points along the way, of the last
   4 m step at which more than V.see of him shows; out to far metres, less as the light goes (sim.visibility). */
const SE_A     ={x:0,y:0,z:0},SE_B     ={x:0,y:0,z:0};
function seeingDistance(sim     ,from     ,to     ){
 const V=W.via.woods,TM=S.treeModel,hide=TM?TM.hide:1.15,SW=S.swardModel,grass=!!(sim.swardLeafAlong&&SW&&SW.on!==false&&SW.n);
 const far=V.far*clamp(sim.visibility||1,.2,1),hAt=(x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0,out       =[];
 for(const f of [.25,.5,.75]){
  const px=from.x+(to.x-from.x)*f,py=from.y+(to.y-from.y)*f,gz=hAt(px,py);
  for(let k=0;k<8;k++){
   const cx=DM.cos(k*Math.PI/4),cy=DM.sin(k*Math.PI/4);let seen=far;
   for(let d=4;d<=far;d+=4){
    SE_A.x=px;SE_A.y=py;SE_A.z=gz+V.eye;SE_B.x=px+cx*d;SE_B.y=py+cy*d;SE_B.z=hAt(SE_B.x,SE_B.y)+V.chest;
    if(sim.losBlocked&&sim.losBlocked(SE_A,SE_B,null,null)){seen=d-4;break;}
    const L=(sim.foliageAlong?sim.foliageAlong(SE_A,SE_B,.8):0)+(grass?sim.swardLeafAlong(SE_A,SE_B,SW.n.skip,null)||0:0);
    if(DM.exp(-hide*L)<V.see){seen=d-4;break;}
   }
   out.push(Math.max(seen,2));
  }
 }
 out.sort((p     ,q     )=>p-q);
 return out[out.length>>1];
}
/* The houses along the way from him to a place: planned and standing, their middles within a street's width of the line,
   from beside him to just past it, nearest first. */
function housesAlong(sim     ,u     ,to     ){
 const V=W.via.town,dx=to.x-u.x,dy=to.y-u.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,out       =[];
 for(const h of sim.buildings||[]){
  if(!h||h.ruined)continue;const plan=sim.planOf?sim.planOf(h):null;if(!(plan&&plan.rooms&&plan.rooms.length))continue;
  const ax=h.x-u.x,ay=h.y-u.y,a=ax*ux+ay*uy,lat=Math.abs(-ax*uy+ay*ux),half=Math.max(h.w||0,h.d||0)/2;
  if(a<-half||a>L+half||lat>V.street+half)continue;
  out.push({h,a});
 }
 out.sort((p     ,q     )=>p.a-q.a);
 return out.slice(0,V.houses).map((p     )=>p.h);
}
/* How far out to its side a file going through houses walks (ai-section.ts travelSlots, staggered): to the first wall on
   that side within reach, a body short of it; where there is none, the staggered file's own r0. */
P.wallOut=function(x     ,y     ,dx     ,dy     ,r0     ){
 const V=W.via.town;
 for(let k=.5;k<=V.reach;k+=.5)if(this.blocked(x+dx*k,y+dy*k,.3))return Math.max(.3,k-V.off);
 return r0;
};
/* The way told, kept while the task it came with is the section's and put back after; a street's next house given when
   the last is clear, and the street given up if a house could not be cleared or another order came. */
function stepWays(sim     ){
 const L=sim._wordWays;if(!L||!L.length)return;
 for(let i=L.length-1;i>=0;i--){
  const sec=L[i],w=sec.word,t=sec.task,g=givenTask(sim,sec.key);
  if(!w){L.splice(i,1);continue;}
  /* kept while the task it came with is the one given, until the section has done it */
  if(w.via&&(!g||g.id!==w.via.task||t&&t.id===w.via.task&&sec.done)){const was=w.via.was;w.spread=was.spread;w.shape=was.shape;w.walls=!!was.walls;w.via=null;W.via.stats.back++;}
  const st=w.street;
  if(st){
   /* the status is this house's only once the section's clearing is this task's (cqc.ts beginClearing): until then it
      still says how the last house went */
   const mine=t&&t.id===st.task&&(st.phase==='move'||sec.cqc&&sec.cqc.task===st.task);
   if(!g||g.id!==st.task||mine&&st.phase!=='move'&&sec.status==='CLEARING FAILED')w.street=null;
   /* between houses, out and across to the next one's door: a clearing begins from where the men are, and from inside
      the last house (held, cqc.ts buildingDefence) the drill finds no way into the next and calls it clear unentered */
   else if(mine&&st.phase!=='move'&&sec.status==='BUILDING CLEAR'){
    st.i++;const b=st.i<st.list.length?buildingById(sim,st.list[st.i]):null;
    if(!b||b.ruined)w.street=null;
    else{
     const men=sim.sectionMembers(sec.key).filter((v     )=>v.alive&&!v.possessed);
     const door=doorNear(sim,b,men.length?centroid(men):b),to=sim.standable(door?outside(sim,b,door,3):{x:b.x,y:b.y});
     const mt=S._newTask('MOVE',to,{by:'player',pace:'walk',bound:'auto',label:'the next house',reason:'Ordered: '+st.text+' (to house '+(st.i+1)+' of '+st.list.length+')'});
     if(sim.giveSectionTask(sec.key,mt,true)){st.task=mt.id;st.phase='move';st.to=to;st.door=door?{x:door.x,y:door.y}:null;W.via.stats.next++;}else w.street=null;
    }
   }
   else if(mine&&st.phase==='move'){
    const men=sim.sectionMembers(sec.key).filter((v     )=>v.alive&&!v.possessed);
    /* there when the first pair is at the door: the stack forms on them (the clearing drill brings the rest), and the
       section's places laid round a point beside a house fall partly in it, so its middle may never come within 6 m */
    const at=men.filter((v     )=>Math.hypot(v.x-st.to.x,v.y-st.to.y)<6).length;
    if(sec.done||men.length&&at>=Math.min(2,men.length)){
     const b=buildingById(sim,st.list[st.i]);
     const ct=b&&S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,by:'player',reason:'Ordered: '+st.text+' (house '+(st.i+1)+' of '+st.list.length+')',wordDoor:st.door});
     if(ct&&sim.giveSectionTask(sec.key,ct,true)){st.task=ct.id;st.phase='clear';}else w.street=null;
    }
   }
  }
  if(!w.via&&!w.street)L.splice(i,1);
 }
}

/* A man who heard it and knows to pass it on says it again: mates-word.ts's choice (by his `indicate`, relay scored
   0.8 drilled and 0.1 naive against not 0.2 and 0.4), its distances and its moment to say it. */
function relayFrom(sim     ,q     ,c     ,fresh     ){
 const MW=S.mateModel&&S.mateModel.word;
 if(!MW||!sim.mateKeyA||!fresh.length||q.relays.length||q.o.kind==='go'||q.o.kind==='cancel')return;
 const by=sim.entity(c.by);if(!by)return;
 const all=sim.sectionMembers(q.o.sec);
 for(const v of fresh){
  const A=sim.mateKeyA(v,'indicate');
  if(A*.8+(1-A)*.1<=A*.2+(1-A)*.4)continue;
  if(!all.some((w     )=>w!==v&&w.id!==q.o.by&&!w.possessed&&dist(w,by)>MW.relayFar&&dist(w,v)<MW.relayNear))continue;
  q.relays.push({by:v.id,at:sim.time+sim.mateKeyTau(v,'indicate',MW.relayTau),done:false});
  return;
 }
}

/* ---- (Quick word) shown: where he means, by his arm, seen by the men who look ------------------------------------------
   An order's place goes by ear when his words carry it: a range and where it is ("seventy-five, straight ahead"), a
   thing they can find (that house, that door, the wagon, the position they know of). "There" carries nothing: it is
   where his arm points as he says it, and a man has it when he has seen that, with the battle's own eye. So in a wood,
   behind a wall or with his back to his leader, a man can hear "move there!" and not know where, and he looks round
   for it while the arm is still out. By hand alone (his quiet), the signal is the order and nothing is heard. */
function deictic(o     ){
 if(!o||!o.at||o.quiet||o.range||o.kind==='suppress'||!PLACED.has(o.kind)||o.ctx==='enemy')return false;
 /* "there", "that wall", "that house", "that door": words that point, with no range or bearing said with them. A known
    enemy's place is the section's already (its picture); a fire control order says its range and where. */
 const th=String(o.thing||'there');
 return th==='there'||/^(that|those)\b/.test(th);
}
/* What his hands say for an order given without words: the signals a section is drilled in (EST: the drill books' arm
   and hand signals; the hand's shape is not drawn, only the arm). An order with no signal needs words. */
function signalText(o     ){
 const k=o.kind,way=o.via==='woods'?'into the trees':o.via==='town'?'along the houses':'';
 if(k==='move'||k==='rush')return'He points'+(way?' '+way:'')+(k==='rush'?', his fist pumping: double time, there.':': move there.');
 if(k==='hold')return'His hand up, flat: halt.';
 if(k==='takecover')return'His palm pressed down: take cover.';
 if(k==='posture')return o.stance==='prone'?'His palm pressed down, twice: get down.':o.stance==='crouch'?'His palm pressed down: keep low.':'His palm turned up and lifted: up.';
 if(k==='lights')return o.lights==='out'?'His hand drawn across his throat, then laid over his lamp: lights out.':'His thumb clicked at his lamp: lights.';
 if(k==='follow')return'His hand on his helmet: on me.';
 if(k==='watch')return'Two fingers to his eyes, then he points: watch there.';
 if(k==='flank')return o.side?'He points, then sweeps his arm round the '+o.side+': '+o.side+' flanking.':'He points, then sweeps his arm round: flank it.';
 if(k==='suppress')return'He points, then punches his fist at it: fire there.';
 if(k==='cover')return'He points, then holds up his fist: cover there.';
 if(k==='stack')return'He points at the door, then pats his shoulder: stack on it.';
 if(k==='withdraw')return'His arm swung back over his shoulder: back.';
 if(k==='fire')return o.roe==='hold'||o.cease?'His palm waved across his face: hold fire.':'He punches his fist out: fire.';
 if(k==='spread')return o.spread==='close'?'His hands drawn in together: close up.':'His arms out wide: spread out.';
 if(k==='shape')return({line:'His arms out level: extended line.',file:'His arm up and down over his head: single file.',
  wedge:'His arms out and down, a wedge: arrowhead.',stagger:'His arm up, swung to either side: staggered file.'}       )[o.shape]||null;
 if(k==='go')return'His arm drops forward: go.';
 if(k==='cancel')return'His flat hand waved across: as you were.';
 return null;
}
/* v shows it: his arm out at the place (or straight up, for a signal with no place) until `until` and a beat after, or,
   the order his own and he on his sights, his rifle already on it. Nothing from a seat, nor with his hands busy. */
function showFrom(sim     ,q     ,v     ,until     ,up     ){
 const o=q.o,SH=W.shown;
 if(!v||!v.alive||v.mounted!=null)return null;
 const placed=!!o.at&&PLACED.has(o.kind);
 if(!placed&&!up)return null;
 let t0=sim.time,t1=Math.max(until,sim.time)+SH.hold,how='arm';
 /* on his sights he shows it with his rifle; so too an order he starts with his own shot: his hand stays on the gun */
 if(placed&&(o.point==='gun'||o.trigger==='shot')&&v.id===o.by){how='gun';SH.stats.gun++;}
 else{
  const at=placed?o.at:{x:v.x,y:v.y},z=placed?null:(sim.heightAt?sim.heightAt(v.x,v.y):0)+2.6;
  const T=sim.handsStart?sim.handsStart(v,'point',{at,z,hold:Math.max(.2,t1-sim.time-.45)}):0;
  if(!T){SH.stats.busy++;return null;}
  /* seen from part way out (the arm moving is what catches an eye) to part way back */
  const st=v.hands&&v.hands.act==='point'?v.hands.steps:null;
  if(st&&st.length===3){t0=st[0].t0+st[0].T*.5;t1=st[1].t1+st[2].T*.3;}
 }
 const S0={by:v.id,t0,t1,how,up:!placed};
 q.shows.push(S0);SH.stats.points++;
 return S0;
}
/* A man who has the words of a "there" and has not seen where: kept apart (q.ears) until he does, looking to his
   leader for it meanwhile. True when he is kept apart. */
function unseen(sim     ,q     ,v     ){
 if(!deictic(q.o)||!q.shows||!q.shows.length||q.saw&&q.saw.has(v.id))return false;
 if(!(q.ears||(q.ears=new Set())).has(v.id)){
  q.ears.add(v.id);v._wordLook={by:q.o.by,until:sim.time+W.shown.look};W.shown.stats.looked++;
  q.lookUntil=Math.max(q.lookUntil||0,sim.time+W.shown.look);
 }
 return true;
}
/* "Where?": the nearest of the men who heard "there" and never saw where asks it, loud enough for him (one asks for
   them all). They wait on, without the order, for him to show them or say it in words. */
function askWhere(sim     ,q     ){
 q.asked=true;
 const by=sim.entity(q.o.by);if(!by)return;
 let best     =null,bd=Infinity;
 for(const id of q.ears){const v=sim.entity(id);if(!v||!v.alive||v.incapacitated)continue;const d=Math.hypot(v.x-by.x,v.y-by.y);if(d<bd){bd=d;best=v;}}
 if(!best)return;
 for(const id of q.ears){const v=sim.entity(id);if(v&&v.alive)v.intent='Did not see where he meant';}
 const call=say(sim,best,'Where?','ask',effortFor(sim,best,[by]));
 if(call){W.shown.stats.asked++;q.whereBy=best.id;if(q.last)q.last.where=best.id;}
}
/* His arm kept out a step longer (the act's holding step lengthened, and the gates with it), to `until` at most */
function holdOn(sim     ,s     ,dt     ,until     ){
 const v=sim.entity(s.by),h=v&&v.hands;
 if(!h||h.act!=='point'||(h.i|0)>1||!h.steps||h.steps.length!==3)return false;
 const k=Math.min(dt,Math.max(0,until-s.t1));if(!(k>0))return false;
 const st=h.steps;st[1].T+=k;st[1].t1+=k;st[2].t0+=k;st[2].t1+=k;h.T1+=k;
 v.switchUntil=Math.max(v.switchUntil||0,h.T1);v.cooldown=Math.max(v.cooldown||0,h.T1-sim.time);
 s.t1+=k;W.shown.stats.held+=k;
 return true;
}
/* The line from v's eye to w's arm, not to his middle: a signal is given above the cover a man is in (EST: the arm out
   at a standing man's shoulder, 1.45 m; 1.0 kneeling, 0.35 lying; a hand straight up 0.7 m higher). 0 where a wall, the
   ground or smoke is on it; else what the leaves and the grass on it let through (trees.ts foliageAlong and sward.ts
   swardLeafAlong, the eye's own laws: in a summer meadow the grass that hides a man's middle is below his arm). */
const EYE_A     ={x:0,y:0,z:0},ARM_A     ={x:0,y:0,z:0};
function armLine(sim     ,v     ,w     ,up     ,at      ){
 if(sim.eyeAt){sim.eyeAt(v,EYE_A);EYE_A.z+=(v.z||0);}
 else{EYE_A.x=v.x;EYE_A.y=v.y;EYE_A.z=(sim.zBase?sim.zBase(v):0)+1.6+(v.z||0);}
 const base=w.posture==='prone'?.35:w.posture==='crouch'?1:1.45;
 /* to his hand, held out toward the place (a trunk in front of his chest does not hide an arm out to the side) */
 ARM_A.x=w.x;ARM_A.y=w.y;
 if(!up&&at){const dx=at.x-w.x,dy=at.y-w.y,l=Math.hypot(dx,dy);if(l>.5){ARM_A.x+=dx/l*W.shown.reach;ARM_A.y+=dy/l*W.shown.reach;}}
 ARM_A.z=(sim.zBase?sim.zBase(w):0)+base+(up?.7:0)+(w.z||0);
 if(sim.losBlocked&&sim.losBlocked(EYE_A,ARM_A,null,w))return 0;
 if(sim.smokeClear&&!sim.smokeClear(v,w))return 0;
 const SW=S.swardModel,grass=sim.swardLeafAlong&&SW&&SW.on!==false&&SW.n?sim.swardLeafAlong(EYE_A,ARM_A,SW.n.skip,null)||0:0;
 const L=(sim.foliageAlong?sim.foliageAlong(EYE_A,ARM_A,.8):0)+grass,TM=S.treeModel;
 return L>0?DM.exp(-(TM?TM.hide:1.15)*L):1;
}
/* The eye on it: each man of the section, not yet sure of it, gathers it as he gathers a moving man (perceive), from
   every arm out now; sure, he has what it shows. */
const PROBE     ={x:0,y:0,path:[0],_speed:1,posture:'stand',team:0,id:-1,_llT:-1,_ll:1,_lxT:-1,_lxE:0,_lxF:0,_lxX:0,_lxY:0,_lxP:'stand'};
function seeShown(sim     ,q     ){
 const now=sim.time,dt=Math.max(0,now-(q._seenT??now)),SH=W.shown;q._seenT=now;
 if(!(dt>0))return;
 /* men who heard "there" and are still looking round for it: his arm stays out for them */
 if(q.ears&&q.ears.size&&q.lookUntil>now)for(const s of q.shows)if(s.by===q.o.by&&s.how==='arm'&&now<=s.t1&&s.t1-now<.25)holdOn(sim,s,dt,q.lookUntil);
 const live=q.shows.filter((s     )=>now>=s.t0&&now<=s.t1);if(!live.length)return;
 q.saw=q.saw||new Set();q.look=q.look||new Map();
 const fresh       =[];
 for(const v of sim.sectionMembers(q.o.sec)){
  if(!v.alive||v.possessed||v.incapacitated||v.id===q.o.by||q.saw.has(v.id))continue;
  let g=0;
  for(const s of live){
   const w=s.by===v.id?null:sim.entity(s.by);if(!w||!w.alive)continue;
   const d=Math.hypot(w.x-v.x,w.y-v.y);if(d>SH.range)continue;
   /* an arm going out is a man moving, to the corner of an eye; a rifle held still on it is a man still */
   PROBE.x=w.x;PROBE.y=w.y;PROBE.posture=w.posture;PROBE.team=w.team;PROBE.id=w.id;PROBE._llT=w._llT;PROBE._ll=w._ll;PROBE._lxT=w._lxT;PROBE._lxE=w._lxE;PROBE._lxF=w._lxF;PROBE._lxX=w._lxX;PROBE._lxY=w._lxY;PROBE._lxP=w._lxP;
   PROBE.path=s.how==='arm'?[0]:[];PROBE._speed=s.how==='arm'?1:0;PROBE.shotAt=w.shotAt;PROBE.torch=w.torch;
   const e=sim.eyeWeight?sim.eyeWeight(v,PROBE,d):{rate:1,range:1};
   if(!(e.rate>0)||d>SH.range*e.range)continue;
   const leaf=armLine(sim,v,w,s.up,q.o.at);if(!(leaf>0))continue;
   const smoke=sim.smokeSee?sim.smokeSee(v,w):1;
   const ob=sim.observationFactor?sim.observationFactor(v)||1:1;
   g+=leaf*smoke*e.rate*ob*dt/(.45+d/150);
  }
  if(!(g>0))continue;
  const k=(q.look.get(v.id)||0)+g;q.look.set(v.id,k);
  if(k>=1){q.saw.add(v.id);fresh.push(v);}
 }
 if(!fresh.length)return;
 SH.stats.saw+=fresh.length;
 /* by hand alone the signal is the order: he has it, and passes it on by hand to the men who can see him */
 if(q.o.quiet){
  const now2=fresh.filter((v     )=>!q.heard.has(v.id));
  for(const v of now2)q.heard.add(v.id);
  W.stats.heard+=now2.length;
  if(now2.length){actOn(sim,q,now2);passByHand(sim,q,now2);}
  return;
 }
 /* the words heard, and now where: he has it */
 const know=fresh.filter((v     )=>q.ears&&q.ears.has(v.id));
 for(const v of know){q.ears.delete(v.id);q.heard.add(v.id);v._wordLook=null;}
 W.stats.heard+=know.length;
 if(know.length)actOn(sim,q,know);
}
/* A man with a signal passes it on to the men behind who have not had it, if he is one who passes things on (mates-word:
   his `indicate`, as a word is passed on) and one of them is near enough to see it; after his own moment to do it. */
function passByHand(sim     ,q     ,men     ){
 const MW=S.mateModel&&S.mateModel.word,all=sim.sectionMembers(q.o.sec);
 for(const v of men){
  if(q.relays.some((R     )=>R.by===v.id))continue;
  const A=sim.mateKeyA?sim.mateKeyA(v,'indicate'):.5;
  if(A*.8+(1-A)*.1<=A*.2+(1-A)*.4)continue;
  if(!all.some((w     )=>w!==v&&w.id!==q.o.by&&!w.possessed&&w.alive&&!q.heard.has(w.id)&&Math.hypot(w.x-v.x,w.y-v.y)<W.shown.range))continue;
  q.relays.push({by:v.id,at:sim.time+(sim.mateKeyTau&&MW?sim.mateKeyTau(v,'indicate',MW.relayTau):.8),done:false,sig:true});
 }
}
/* An order by hand alone: nothing said, his signal held up for the men who look his way */
function signalOrder(sim     ,u     ,ord     ,mine     ){
 ord.text=signalText(ord);
 if(!ord.text)return{error:'There is no signal for that: it needs words.'};
 const q     ={o:ord,root:'signal'+(++W.shown.n),calls:[],heard:new Set(),acted:new Set(),whole:false,relays:[],
  until:sim.time+(ord.trigger?W.hold:W.keep),of:mine.length,last:null,waiting:new Set(),gone:new Set(),go:false,shows:[]};
 if(!showFrom(sim,q,u,sim.time+W.shown.quietHold,true))return{error:'His hands are busy: he cannot signal now.'};
 (sim._wordQ||(sim._wordQ=[])).push(q);
 q.last=sim.wordLast={t:sim.time,by:u.id,sec:ord.sec,kind:ord.kind,text:ord.text,heard:0,of:mine.length,passed:0,whole:false,ids:[],
  effort:'signal',at:ord.at,done:false,radio:null,held:ord.trigger,waiting:0,gone:0,to:ord.to?ord.to.length:0,quiet:true};
 W.stats.said++;W.shown.stats.quiet++;
 return{said:ord.text,of:mine.length,effort:'signal',quiet:true};
}
/* The man in your hands in u's section, if there is one: he gives its orders (found once a step, by section) */
function leaderInHand(sim     ,u     ){
 let H=sim._wordHand;
 if(!H||H.t!==sim.time){H=sim._wordHand={t:sim.time,by:new Map()};for(const v of sim.units)if(v.possessed&&v.alive&&v.squad!=null)H.by.set(v.squad,v);}
 const v=H.by.get(u.squad);
 return v&&v.team===u.team?v:null;
}
/* His arm out at a place (the hands' act 'point', hands.ts): the support hand off the gun and out on the line to it,
   held, and back; the firing hand keeps the gun. For a signal with no place, out straight up over his head. */
const HMW=S.handlingModel;
if(HMW&&HMW.registerAct)HMW.registerAct('point',function(sim     ,u     ,m     ,arg     ,A     ){
 const at=arg&&arg.at;if(!at)return null;
 const sec=u.activeSlot==='secondary',H=A.held(u),gun=sec?'hand':H.long==='hand'?'hold':H.long;
 const r0=sec?'compress':H.long==='hand'?'grip':'side',l0=sec||H.long!=='hand'?'side':'grip',lN=l0==='side'?'sideL':l0;
 const z=arg.z!=null?arg.z:(sim.heightAt?sim.heightAt(at.x,at.y):0)+W.shown.z;
 const site='at:'+(+at.x).toFixed(2)+','+(+at.y).toFixed(2)+','+(+z).toFixed(2);
 const a=A.motor(m,lN,'reachOut'),g=[gun,gun];
 return[A.kstep('reach',a.T,[r0,r0],[lN,site],g),
  A.kstep('point',Math.max(.2,arg.hold||W.shown.hold),[r0,r0],[site,site],g),
  A.kstep('back',a.T,[r0,r0],[site,lN],g)];
},'Pointing');
/* A man who heard "there" and has not seen where looks to his leader for it, unless he is shooting or startled; and a
   man whose leader is the one in your hands glances at him now and then, as men watch their leader for a signal, when
   nothing nearer is holding his eyes (a known threat, his aim, a startle, a mate's word) */
const baseAttendW=P.attend;
const h01w=(n     )=>(((n|0)*2654435761)>>>0)/4294967296;
if(baseAttendW)P.attend=function(u     ){
 const r=baseAttendW.apply(this,arguments);
 const L=u&&u._wordLook;
 if(!L){
  if(!u||!u.alive||u.possessed||u.squad==null||u.vehicle||u.zombie)return r;
  const k=u._lookKind;if(k==='aim'||k==='startle'||k==='threat'||k==='told')return r;
  const by=leaderInHand(this,u);if(!by||by===u)return r;
  const G=W.shown.glance,A=this.mateKeyA?this.mateKeyA(u,'indicate'):.5,every=G.every*(1.5-.75*clamp(A,0,1));
  if((this.time+h01w(u.id)*every)%every>=G.for)return r;
  const d=Math.hypot(by.x-u.x,by.y-u.y);if(d>W.shown.range||d<1)return r;
  u._lookAt={x:by.x,y:by.y};u._lookRel=false;u._look=null;u._lookOff=0;u._lookKind='leader';W.shown.stats.glanced++;
  return r;
 }
 if(this.time>L.until||!u.alive){u._wordLook=null;return r;}
 const k=u._lookKind;if(k==='aim'||k==='startle')return r;
 const by=this.entity(L.by);if(!by){u._wordLook=null;return r;}
 u._lookAt={x:by.x,y:by.y};u._lookRel=false;u._look=null;u._lookOff=0;
 if(!(u._speed>.3&&u.path&&u.path.length))u._bodyLook=DM.atan2(by.y-u.y,by.x-u.x);
 u._lookKind='leader';
 return r;
};

/* ---- the step -------------------------------------------------------------------------------------------------------- */
P.stepWords=function(){
 stepWays(this);
 const Q=this._wordQ;
 if(Q&&Q.length){
  for(const q of Q){
   for(const c of q.calls){
    if(!c.done||c._wordSeen)continue;
    c._wordSeen=true;
    const fresh       =[];
    for(const id of c.heard){
     const v=this.entity(id);
     if(!v||v.team!==q.o.team||v.squad!==q.o.sec||v.possessed||v.id===q.o.by||q.heard.has(id))continue;
     /* (Quick word) "there" is where his arm is: a man who heard it and has not seen where looks to him for it, and
        has the order when he sees it (seeShown) */
     if(unseen(this,q,v))continue;
     q.heard.add(id);fresh.push(v);
    }
    W.stats.heard+=fresh.length;
    /* why the rest did not, for his screen: too far, under the din where they are (and their own arousal), or the
       words covered by firing (the call's own tests, by elimination: over the threshold and still not heard) */
    if(q.last&&!c.relay){
     const C=S.cqbFlowParams&&S.cqbFlowParams.calls;q.why=new Map();
     for(const v of this.sectionMembers(q.o.sec)){
      if(v.id===q.o.by||v.possessed||q.heard.has(v.id))continue;
      q.why.set(v.id,q.ears&&q.ears.has(v.id)?'unseen':!C||Math.hypot(v.x-c.x,v.y-c.y)>C.range?'far':this.cqbCallLevelAt(c,v)<this.cqbCallThreshold(v,c)?'din':'fire');
     }
    }
    if(q.o.kind==='dismount'){if(!q.debussed){q.debussed=true;const by=this.entity(q.o.by),v=(this.vehicles||[]).find((x     )=>x.id===q.o.vehicle);
     if(by&&v&&Math.hypot(v.x-by.x,v.y-by.y)<=W.debusReach)this.debus(v.id,'Ordered out');}}
    else if(fresh.length)actOn(this,q,fresh);
    relayFrom(this,q,c,fresh);
   }
   /* (Quick word) what his arm shows, seen by the men looking his way; and "Where?" from the men who heard "there" and
      never saw where, once their look round for it is over */
   if(q.shows&&q.shows.length)seeShown(this,q);
   if(q.ears&&q.ears.size&&!q.asked&&q.lookUntil&&this.time>q.lookUntil)askWhere(this,q);
   for(const R of q.relays){
    if(R.done||this.time<R.at)continue;
    R.done=true;
    const v=this.entity(R.by);
    if(!v||!v.alive||v.incapacitated)continue;
    /* (Quick word) passed on by hand: his own signal, for the men who can see him */
    if(R.sig){if(showFrom(this,q,v,this.time+W.shown.quietHold,true)){R.said=true;W.shown.stats.passed++;}continue;}
    /* he heard it go out on his own set as well: the net has it, and there is nothing to pass on */
    const onAir=q.radio&&q.radio.done?this.radioManHears(q.radio.rec,v):null;
    if(onAir&&onAir.heard)continue;
    const deaf=this.sectionMembers(q.o.sec).filter((w     )=>!q.heard.has(w.id)&&w.id!==q.o.by);
    const text=this.wordText(v,q.o).replace(/[.!]+$/,'')+', pass it on!';
    const call=say(this,v,text,q.o.kind,effortFor(this,v,deaf));
    if(call){call.order=q.o;call.relay=1;q.calls.push(call);W.stats.relays++;R.said=true;
     /* "there", passed on: he points where he saw it pointed */
     if(deictic(q.o)&&q.shows)showFrom(this,q,v,call.t1,false);}
   }
   /* the words on the air, said out: whoever's own set heard them has the order as if he had heard the voice */
   const RQ=q.radio;
   if(RQ&&!RQ.done&&this.time>=RQ.at){
    RQ.done=true;
    const fresh       =[];
    for(const v of this.sectionMembers(q.o.sec)){
     if(v.id===q.o.by||v.possessed||!v.alive||q.heard.has(v.id))continue;
     const h=this.radioManHears(RQ.rec,v);
     /* "there" on the air is nowhere: he has it when he sees where (if he can) */
     if(h&&h.heard&&!unseen(this,q,v)){q.heard.add(v.id);fresh.push(v);}
    }
    RQ.heard=fresh.length;W.stats.heard+=fresh.length;W.stats.byRadio+=fresh.length;
    if(fresh.length)actOn(this,q,fresh);
   }
   /* (the order line) on his shot: his report, heard by each man who waits on it as any report is, out to where a rifle
      (or his gun) is heard (ai-picture.ts S.hearingModel, by the air's carry): the men inside it go, the rest wait on */
   if(q.o.trigger==='shot'&&!q.go&&q.waiting.size){
    const by=this.entity(q.o.by);
    /* a shot after the order was out of his mouth: one before it is not the signal they were told to wait for */
    if(by&&(by.shotAt??-1e9)>((q.calls[0]&&q.calls[0].t1)??q.o.t)){
     const H=S.hearingModel,R=(H?(by.weapon==='MG'?H.mg:H.rifle):320)*(this.soundCarry?this.soundCarry():1);
     const men=[...q.waiting].map((id     )=>this.entity(id)).filter((v     )=>v&&v.alive&&dist(v,by)<=R);
     if(men.length){
      for(const v of men){q.waiting.delete(v.id);q.gone.add(v.id);}
      q.go=true;q.until=Math.max(q.until,this.time+W.keep);W.stats.released+=men.length;
      actNow(this,q,men);
     }
    }
   }
   const L=q.last;
   /* passed on: the relays a man said, not those he let go because his own set had already given it to the net (his
      screen said "passed on" for a word nobody passed on) */
   if(L){L.heard=q.heard.size;L.ids=[...q.heard];L.passed=q.relays.filter((R     )=>R.said).length;L.whole=q.whole;
    if(q.o.trigger){L.waiting=q.waiting.size;L.gone=q.gone.size;L.go=q.go;}
    /* why the rest have not: the voice's reason for each, while he has not heard it by any way since */
    if(q.why){const lost     ={far:0,din:0,fire:0,unseen:0};for(const [id,w] of q.why)if(!q.heard.has(id))lost[w]++;L.lost=lost;}
    if(q.shows){L.saw=q.saw?q.saw.size:0;L.ears=q.ears?q.ears.size:0;L.shown=q.shows.length;}
    if(RQ)L.radio={heard:RQ.heard,done:RQ.done};}
  }
  const keep=[];
  for(const q of Q){
   if(this.time<q.until||q.calls.some((c     )=>!c.done)||q.relays.some((R     )=>!R.done)||q.radio&&!q.radio.done||
    q.shows&&q.shows.some((s     )=>this.time<=s.t1)){keep.push(q);
    /* a man waiting on the word, with nothing else to do, says so (his own think writes "No task" every step; this runs
       after it). One fighting meanwhile keeps saying what he is doing. */
    if(q.waiting&&q.waiting.size)for(const id of q.waiting){const v=this.entity(id);
     if(v&&v.alive&&/^No task/.test(v.intent||''))v.intent=q.o.trigger==='shot'?'Ready: waiting for his shot':'Ready: waiting for the word';}
    continue;}
   W.stats.unheard+=Math.max(0,q.of-q.heard.size);
   /* the word that never came: the men waiting on it go back to what they were doing */
   if(q.waiting&&q.waiting.size){for(const id of q.waiting){const v=this.entity(id);if(v&&v.alive)v.intent='The word never came';}W.stats.lapsed+=q.waiting.size;q.waiting.clear();}
   if(q.last)q.last.done=true;
  }
  this._wordQ=keep;
 }
 /* the next of several orders, when he has finished saying the last */
 const SQ=this._wordSay;
 if(SQ&&SQ.length){
  const s=SQ[0],u=this.entity(s.by);
  if(!u||!u.alive||!u.possessed)this._wordSay=[];
  else if(!(this._wordQ||[]).some((q     )=>q.o.by===u.id&&q.calls.some((c     )=>c.by===u.id&&!c.done))){SQ.shift();s.result=this.sayOrder(u,s.o);}
 }
 /* "On me", kept up: the section looks to him every two seconds, and if he has gone on it goes on after him. */
 const F=this._wordFollow;
 if(F)for(const key in F){
  const f=F[key],sec=this.sectionAI&&this.sectionAI[key],t=sec&&sec.task,u=this.entity(f.by);
  if(!t||t.id!==f.task||!u||!u.alive||!u.possessed||u.squad!==key){delete F[key];continue;}
  if(this.time<f.next)continue;
  f.next=this.time+W.follow.every;
  if(Math.hypot(u.x-f.at.x,u.y-f.at.y)<W.follow.moved)continue;
  f.at={x:u.x,y:u.y};
  const p=behind(this,u);
  t.at={x:p.x,y:p.y};t.face=ahead(u,30);
  sec.done=false;sec.route=null;
  W.stats.follows++;
 }
};

/* ---- where the section's eyes go, and the door it goes in by ---------------------------------------------------------- */
/* "Watch that": the arc of each man of a section on its defence is laid onto the point, a little apart man from man;
   the last man of four or more keeps his own sector of the all-round watch. An enemy seen since takes the eyes, as ever. */
const baseArc=P.arcOf;
if(baseArc)P.arcOf=function(u     ,threat     ){
 const a=baseArc.call(this,u,threat);
 if(!a||!W.on)return a;
 const sec=this.sectionAI&&this.sectionAI[u.squad],w=sec&&sec.word&&sec.word.watch;
 if(!w||!sec.task||sec.task.id!==w.task||threat&&this.time-threat.time<30)return a;
 const n=this.arcRank?this.arcRank(u):0,R=this._arcRanks&&this._arcRanks[u.squad],N=R?R.n:0;
 if(N>=4&&n===N-1)return a;
 const off=n===0?0:(n%2?1:-1)*Math.ceil(n/2)*W.watch.step;
 return{centre:DM.atan2(w.y-u.y,w.x-u.x)+clamp(off,-W.watch.wide,W.watch.wide),width:W.watch.arc};
};
/* "Stack on that door", "round the back and in": the first way in is the door he named, until its room is cleared or
   the team has found no way to it; then the drill's own choice (cqb-team.ts cqbNextDoor, cqc.ts nextEntry). */
function told(sim     ,sec     ,men     ,b     ){
 const t=sec.task,D=t&&t.wordDoor,Q=sec.cqc;
 if(!W.on||!D||t.building!==b.id)return null;
 const plan=sim.planOf(b);
 const d=(plan.doors||[]).find((e     )=>e.exterior&&Math.abs(e.x-D.x)<.6&&Math.abs(e.y-D.y)<.6);
 if(!d)return null;
 const id=d.rooms[0]>=0?d.rooms[0]:d.rooms[1];
 const into=plan.rooms.find((r     )=>r.id===id);
 if(!into||sim.roomCleared(sec.team,b,into))return null;
 const key=d.x+':'+d.y+':'+into.id;
 if(Q&&(Q.fails||[]).some((f     )=>f.key===key||f.why==='room'&&f.room===into.id))return null;
 if(Q&&Q.bad&&Q.bad.has(key))return null;
 if(Q)Q.commit={key,at:sim.time};
 W.stats.door++;
 const lead=men[0]||b;
 return{door:d,into,from:null,score:0,route:Math.hypot(d.x-lead.x,d.y-lead.y),why:'the door he was told'};
}
const baseNext=P.cqbNextDoor;
if(baseNext)P.cqbNextDoor=function(sec     ,men     ,b     ){return told(this,sec,men,b)||baseNext.call(this,sec,men,b);};
const baseEntry=P.nextEntry;
if(baseEntry)P.nextEntry=function(sec     ,men     ,b     ){return told(this,sec,men,b)||baseEntry.call(this,sec,men,b);};

/* ---- (the order line) reading his words ---------------------------------------------------------------------------
   A line of his words read into the battle's orders: who, what, where, how and when, in any order, several orders to a
   line (split at ; . ! ? "then" and an "and" that starts a new order). Each part is read by the first phrase that takes
   it, the most particular first, so that "take cover" is not "take", "hold fire" not "hold", "rounds down on" not "get
   down". What is left over is shown to him as not understood; nothing is guessed. */
const NW     ={zero:0,a:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,
 thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,
 fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000};
/* "three hundred", "two fifty", "a hundred and twenty" made figures; "you two" and "a team" stay words */
function figures(s     ){
 const t=s.split(' '),out       =[];
 for(let i=0;i<t.length;i++){
  const w=t[i];
  if(!(w in NW)||w==='a'&&t[i+1]!=='hundred'&&t[i+1]!=='thousand'||t[i-1]==='you'&&NW[w]<6){out.push(w);continue;}
  let total=0,cur=0,j=i,last='';
  for(;j<t.length;j++){
   const x=t[j];
   if(x==='and'&&j>i&&(t[j+1] in NW)&&t[j+1]!=='a')continue;
   if(!(x in NW)||x==='a'&&j>i)break;
   const v=NW[x];
   if(v===100)cur=(cur||1)*100;
   else if(v===1000){total+=(cur||1)*1000;cur=0;}
   else if(last&&NW[last]<10&&v>=20&&cur<10)cur=cur*100+v;      // "two fifty": 250
   else cur+=v;
   last=x;
  }
  out.push(String(total+cur));i=j-1;
 }
 return out.join(' ');
}
const plain=(s     )=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'');   // "Lemaître" read as "lemaitre"
const norm=(s     )=>figures(plain(s).toLowerCase().replace(/[’']/g,'').replace(/o ?clock/g,'oclock')
 .replace(/(\d)(m|metres|meters)\b/g,'$1 m').replace(/[^a-z0-9;.!?\n, ]+/g,' ').replace(/\s*,\s*/g,' , ').replace(/\s+/g,' ').trim());
const SIDE     ={left:-Math.PI/2,right:Math.PI/2,rear:Math.PI,front:0};
const PARTS       =[
 [/\b(say again|same again|repeat( that| it)?)\b/,{again:true}],
 [/\b(belay that|disregard( that)?|scratch that|as you were|cancel( that| it)?|forget (that|it))\b/,{kind:'cancel'}],
 [/\b(on|at) my (first )?(shot|fire)\b|\bwait for my (first )?shot\b|\bwhen i (fire|shoot|open fire)\b/,{when:'shot'}],
 [/\bon my (word|command|mark|signal|go|order)\b|\bwait for (it|my word|the word|my signal|my command|my go|my order)\b|\bwhen i say( go| so)?\b|\bon the word\b|\bstand ?by\b/,{when:'word'}],
 /* (Quick word) the way to go: through the trees, through the houses */
 [/\bthrough (the )?(trees|woods?|forest|copse|wood ?line|undergrowth|scrub)\b/,{via:'woods',kind:'move'}],
 [/\bthrough (the )?(houses|streets?|town|village|buildings|gardens|yards)\b/,{via:'town',kind:'move'}],
 /* (By their own light 7.422) */
 [/\b(lights?|torch(es)?) (out|off)\b|\b(kill|douse|cut) (the |that |your |those |all )*(lights?|torch(es)?)\b|\b(put|get) (that|the|your|those) (lights?|torch(es)?) (out|off)\b|\bno (white )?lights?\b|\blight discipline\b/,{lights:'out'}],
 [/\blights? (free|at will|(as|if|when) (you|they) need( them| one| it)?)\b|\buse (your|a) (lights?|torch(es)?)( (as|if|when) (you|they) need( them| one| it)?)?\b/,{lights:'free'}],
 [/\b(lights?|torch(es)?) on\b|\b(put|get) (your|the) (lights?|torch(es)?) on\b/,{lights:'on'}],
 [/\bcease ?fire\b/,{kind:'fire',roe:'hold',cease:true}],
 [/\bhold (your )?fire\b|\bweapons (tight|hold)\b|\b(dont|do not) (shoot|fire)\b|\bstop (firing|shooting)\b|\bcheck (your )?fire\b/,{kind:'fire',roe:'hold'}],
 [/\bfire at will\b|\bweapons free\b|\bfree to fire\b|\b(engage|shoot) at will\b|\bfire when ready\b/,{kind:'fire',roe:'free'}],
 [/\bopen fire\b/,{open:true}],
 [/\b(quietly|quiet|whisper(ed)?|softly|silently)\b/,{effort:'quiet'}],
 [/\b(shout(ed)?|loud(ly)?)\b/,{effort:'shouted'}],
 [/\b(behind us|our rear|our six|to the rear|our back)\b/,{side:'rear'}],
 [/\b(rounds( down)? on|keep (their )?heads down|pin (them|it) down|lay down fire|covering fire|light (it|them|that) up|suppress(ing)?( fire)?|rapid fire|slow fire|deliberate fire)\b/,{kind:'suppress'}],
 [/\b(spacing|interval|spread( out)?( to)?|space( out)?( to)?|open( up)?( to)?|close( up)?( to)?)( of)? \d+( m| metres?| meters?)?\b|\b\d+( m| metres?| meters?)? (apart|between( you| men| each)?|spacing|interval)\b/,
  (m     ,s     )=>{s.spread='gap';s.gap=+(/\d+/.exec(m[0])       )[0];}],
 [/\b(close up|tighten up|bunch up|keep it tight|close in|tight)\b/,{spread:'close'}],
 [/\bnormal (spacing|interval)\b/,{spread:'normal'}],
 [/\b(spread|open) (right|well) out\b|\bopen order\b|\bwide\b/,{spread:'wide'}],
 [/\b(spread out|space out|open up|spread)\b/,{spread:'open'}],
 [/\b(single file|in file|file)\b/,{shape:'file'}],
 [/\b(staggered( file)?|stagger)\b/,{shape:'stagger'}],
 [/\b(arrow ?head|wedge|vee)\b/,{shape:'wedge'}],
 [/\b(extended line|line abreast|skirmish line|(get )?on line|in line)\b/,{shape:'line'}],
 [/\b(crawl(ing)?|on your bell(y|ies))\b/,{stance:'prone',crawl:true}],
 [/\b(get down|go prone|hit the (dirt|deck)|lie down|go to ground|prone)\b/,{stance:'prone'}],
 [/\b(crouch(ed)?|kneel|stay low|keep low|get low|on (1|a) knee)\b/,{stance:'crouch'}],
 [/\b(stand up|on your feet|get up|stand)\b/,{stance:'stand'}],
 [/\b(your (own )?(call|posture)|as you need|own posture)\b/,{stance:'auto'}],
 [/\b(left|right) flank(ing)?\b|\bflank (to the )?(left|right)\b|\b(go|get|hook|swing|work) (round|around) (the |to the )?(left|right)\b|\bhook (left|right)\b|\bround the (left|right)\b/,
  (m     ,s     )=>{s.kind=s.kind||'flank';s.flank=/left/.test(m[0])?'left':'right';}],
 [/\bround the back( and in)?\b|\bin (by|through) the back( door)?\b|\bback door\b|\bfrom the back\b|\bthe back way\b/,{kind:'flankin',noun:'building'}],
 [/\b(out ?flank|flank)\b|\b(go|get) (round|around)( the side| them| it)?\b/,{kind:'flank'}],
 [/\bstack( up)?( on)?\b|\bline up on\b|\bprep the door\b|\bbreach\b/,{kind:'stack',noun:'door'}],
 [/\b(watch|guard|cover|hold|mind) (the |that )?(door|doorway|entrance)\b|\bguard\b|\bnobody in or out\b/,{kind:'guard',noun:'door'}],
 /* (Quick word) a street, house by house: every house along the way to where he looks, in turn */
 [/\bhouse by house\b/,{kind:'clear',street:true}],
 [/\b(clear|search|sweep) (the |that |this )?(street|road|lane|row|block)\b/,{kind:'clear',street:true}],
 [/\b(clear|search|sweep) (the |those |these )?(houses|buildings)\b/,{kind:'clear',street:true}],
 [/\b(clear|search|sweep)\b/,{kind:'clear',noun:'building'}],
 [/\b(defend|occupy|garrison|dig in|man the windows|hold in)\b|\b(get |go )?in(to|side)? (that|the|this) (building|house|place)( and hold( it)?)?\b|\b(hold|defend) (it|that|the|this) (building|house|place)\b/,{kind:'defend',noun:'building'}],
 [/\b(mount( up)?|embus|board|load up|climb (in|aboard))\b|\bget (in|on|aboard|into)( the| that)? (vehicle|wagon|truck|mule|jeep|car|it)\b/,{kind:'mount',noun:'vehicle'}],
 [/\b(dismount|debus|(everybody|everyone|all) out|get out|bail out|out out)\b/,{kind:'dismount'}],
 [/\b(take cover|get (down )?(in|into) cover|find cover|into cover|get to cover)\b/,{kind:'cover'}],
 [/\b(get|go|move) behind\b|\bbehind (that|the|it|those|this)\b/,{kind:'takecover'}],
 [/\b(watch|observe|overwatch|scan|eyes on|keep (an |your )?eyes? on|look (at|out)|cover me|cover|mind|hold) (that |the |this |our |your )?(angle|corner|window|arc|sector|road|street|track|lane|gap)\b|\b(overwatch|observe|scan|eyes on|watch|keep (an |your )?eyes? on|look out( for)?|cover me)\b/,{kind:'watch'}],
 [/\b(engage|fire on|fire at|shoot at|fire|shoot)\b/,{kind:'suppress'}],
 [/\b(assault|attack|charge|storm|close with|take|kill|destroy|hit)\b/,{kind:'assault'}],
 [/\b(fall back|pull back|withdraw|retreat|back off|get back|break contact|bug out|move back|go back)\b/,{kind:'withdraw'}],
 [/\b(on me|follow me|with me|form on me|rally( on me)?|to me|come (here|to me|on)|regroup|follow)\b/,{kind:'follow'}],
 [/\b(halt|stop|go firm|freeze|hold (here|there|position|up|on|it)|hold|wait( here)?|stay( here| put)?)\b/,{kind:'hold'}],
 [/\b(rush|run|sprint|double|dash|leg it|bound|quickly|fast|at the run|hurry)\b/,{pace:'rush'}],
 [/\b(slowly|steady|carefully|at the walk|walk)\b/,{pace:'walk'}],
 [/\b(move( up| on| forward| out| over)?|go( up| forward| over| on)?|advance|push( up| on| forward)?|get (over )?to|head (to|for)|proceed)\b/,{kind:'move'}],
 [/\b(\d{1,2}) ?oclock\b/,(m     ,s     )=>{s.clock=+m[1];}],
 [/\b(half|quarter) (left|right)\b/,(m     ,s     )=>{s.rel=(m[1]==='half'?45:22.5)*(m[2]==='left'?-1:1);}],
 [/\b(to the |on the |our |the |your )?(left|right|front|ahead|forward)\b/,(m     ,s     )=>{s.side=s.side||(/left|right/.test(m[2])?m[2]:'front');}],
 [/\b(range |at |out to )?(\d{1,4})( m| metres?| meters?| yards?| yds)?\b/,(m     ,s     )=>{s.range=+m[2];}],
 [/\b(here|where i am|my position)\b/,{here:true}],
 [/\b(building|house|cottage|barn|farmhouse|church|shed|hut|block|shop)\b/,(m     ,s     )=>{s.noun=s.noun||'building';}],
 [/\b(door|doorway|entrance)\b/,(m     ,s     )=>{s.noun=s.noun||'door';}],
 [/\b(vehicle|wagon|truck|mule|jeep|car|apc|ifv|tank|lorry|van|technical)\b/,(m     ,s     )=>{s.noun=s.noun||'vehicle';s.word=s.word||m[1];}],
 [/\b(wall|hedge|hedgerow|treeline|tree line|tree|trees|wood|woods|rock|rocks|boulder|bank|berm|ditch|crate|crates|sandbags?|fence|log|mound|rubble|bush|bushes|corner|window|road|track|bridge|gate|ridge|crest|hill|field|gap)\b/,
  (m     ,s     )=>{s.word=s.word||m[1];s.noun=s.noun||'thing';}],
 [/\b(position|enemy|contact|them|bunker|trench|sniper|gunner)\b/,(m     ,s     )=>{s.noun=s.noun||'enemy';s.word=s.word||(m[1]==='them'?null:m[1]);}],
 [/\b(there|that|this|it|those|yonder)\b/,{there:true}]
];
const FILLER=/\b(the|a|an|to|on|at|of|in|into|onto|over|lads|guys|boys|and|please|now|right|ok|okay|then|with|for|from|up|out|that|me|us|you|your|our|by|there|it|is|are|get|go|be|all|round|quick|let|lets|we|i|im|ill)\b/g;
function readClause(txt     ){
 const s     ={kind:null},w=txt.replace(/,/g,' ').replace(/\s+/g,' ').trim();
 if(/^(down( down)*)$/.test(w)){s.stance='prone';return s;}
 if(/^(up( up)*)$/.test(w)){s.stance='stand';return s;}
 if(/^(go|now|go now|go go( go)*|execute)$/.test(w)){s.kind='go';return s;}
 if(w==='cover'){s.kind='cover';return s;}
 let t=' '+w+' ';
 for(const [re,v] of PARTS){
  const m=re.exec(t);if(!m)continue;
  if(typeof v==='function')v(m,s);
  else for(const k in v){if((k==='kind'||k==='noun')&&s[k])continue;s[k]=v[k];}
  t=t.slice(0,m.index)+' '+t.slice(m.index+m[0].length);
 }
 s.rest=t.replace(FILLER,' ').replace(/\s+/g,' ').trim();
 return s;
}
const surname=(v     )=>{const n=String(v&&v.person&&v.person.name||v&&v.name||'').trim().split(/\s+/);return(n[n.length-1]||'').replace(/[^\p{L}'’-]/gu,'');};
/* who it is for, from the head of the clause: "A team,", "Patel and Hughes", "you two", "gunner", "everyone" */
function readWho(sim     ,u     ,t     ,men     ,view     ){
 const sec=String(u.squad||'').toLowerCase().replace(/[^a-z0-9 ]/g,'');let who     =null;
 const key=(s     )=>plain(s).toLowerCase().replace(/[’']/g,'');   // as the line reads what he types
 const named=men.map((v     )=>({v,a:key(surname(v)),b:key(String(v.person&&v.person.name||'').trim().split(/\s+/)[0])}));
 const put=(w     )=>{if(w.kind==='ids'&&who&&who.kind==='ids')who.ids.push(...w.ids);else who=w;};
 for(let k=0;k<8;k++){
  let m     ;t=t.replace(/^\s+/,'').replace(/^(,|and)\s*/,'');
  if((m=/^(right|ok|okay|alright)\s*,\s*/.exec(t))||(m=/^(listen (up|in)|oi|hey)\b\s*,?\s*/.exec(t))){t=t.slice(m[0].length);continue;}
  if((m=/^(a|alpha|1|first) (fire ?)?team\b|^(fire ?)?team (a|alpha|1)\b/.exec(t))){t=t.slice(m[0].length);put(/alpha/.test(m[0])&&sec==='alpha'?{kind:'all'}:{kind:'team',team:'A'});continue;}
  if((m=/^(b|bravo|2|second) (fire ?)?team\b|^(fire ?)?team (b|bravo|2)\b/.exec(t))){t=t.slice(m[0].length);put(/bravo/.test(m[0])&&sec==='bravo'?{kind:'all'}:{kind:'team',team:'B'});continue;}
  if((m=/^(the )?(machine )?gunner\b|^(the )?(lmg|mg|gun group)\b/.exec(t))){t=t.slice(m[0].length);put({kind:'gunner'});continue;}
  if((m=/^(you (two|three|four|2|3|4)|both of you|you pair|those two)\b/.exec(t))){t=t.slice(m[0].length);const n=/three|3/.test(m[0])?3:/four|4/.test(m[0])?4:2;put({kind:'look',n});continue;}
  if((m=/^(everyone|everybody|all of you|you lot|section|squad|lads|guys|boys|men|team)\b|^all\b(?! out)/.exec(t))){t=t.slice(m[0].length);put({kind:'all'});continue;}
  if(sec&&(m=new RegExp('^'+sec+'( section| squad)?\\b').exec(t))){t=t.slice(m[0].length);put({kind:'all'});continue;}
  if((m=/^you\b(?! lot)/.exec(t))){t=t.slice(m[0].length);put({kind:'look',n:1});continue;}
  if((m=/^driver\b/.exec(t))){t=t.slice(m[0].length);put({kind:'driver'});continue;}
  const hit=named.find((n     )=>n.a&&t.startsWith(n.a)&&!/[a-z]/.test(t.charAt(n.a.length)||' ')||n.b&&n.b.length>2&&t.startsWith(n.b)&&!/[a-z]/.test(t.charAt(n.b.length)||' '));
  if(hit){t=t.slice(t.startsWith(hit.a)?hit.a.length:hit.b.length);put({kind:'ids',ids:[hit.v.id]});continue;}
  break;
 }
 return{who,rest:t.trim()};
}
/* the men he means by it, and the words he calls them by */
function whoMen(sim     ,u     ,who     ,men     ,view     ){
 if(!who||who.kind==='all')return{to:null,word:null,label:'the section ('+men.length+')',men};
 const names=(L     )=>L.map(surname).join(', ');
 if(who.kind==='team'){const L=men.filter((v     )=>v.fireteam===who.team);
  return L.length?{to:L.map((v     )=>v.id),word:who.team+' team',label:who.team+' team: '+names(L),men:L}:{error:'There is no '+who.team+' team in his section.'};}
 if(who.kind==='gunner'){const v=men.find((x     )=>x.weapon==='MG');return v?{to:[v.id],word:'Gunner',label:'the gunner, '+surname(v),men:[v]}:{error:'His section has no gunner.'};}
 if(who.kind==='ids'){const L=men.filter((v     )=>who.ids.includes(v.id));return L.length?{to:L.map((v     )=>v.id),word:L.map(surname).join(', '),label:names(L),men:L}:{error:'None of them is in his section.'};}
 if(who.kind==='look'){
  const Y=view.yaw??u.facing??0,c=DM.cos(Y),sn=DM.sin(Y);
  const L=men.map((v     )=>{const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1,a=Math.acos(clamp((dx*c+dy*sn)/d,-1,1));return{v,a,d};})
   .filter((r     )=>r.a<.35&&r.d<150).sort((p     ,q     )=>p.a-q.a).slice(0,who.n).map((r     )=>r.v);
  if(!L.length)return{error:'None of his men is where he is looking.'};
  return{to:L.map((v     )=>v.id),word:who.n===1?surname(L[0]):who.n===2?'You two':'You '+numWords(who.n),label:'him he looks at: '+names(L),men:L};
 }
 if(who.kind==='driver')return{to:null,word:null,label:'the driver',men};
 return{to:null,word:null,label:'the section ('+men.length+')',men};
}
const PLACED=new Set(['move','rush','assault','flank','suppress','cover','takecover','watch','clear','stack','flankin','defend','guard','mount']);
/* where: here; a clock bearing, a side or a range from where he faces; or what his look ended on, or the thing he names
   near it (a house within 30 m, a wagon within 15, a thing to get behind within 8, an enemy his side knows of within 40) */
function placeOf(sim     ,u     ,s     ,kind     ,view     ){
 const Y=view.yaw??u.facing??0;
 if(s.here)return{at:{x:u.x,y:u.y},thing:'here',d:0};
 let b     =null;
 if(s.clock!=null)b=Y+(s.clock%12)*Math.PI/6;else if(s.rel!=null)b=Y+s.rel*Math.PI/180;else if(s.side)b=Y+SIDE[s.side];
 if(b!=null||s.range&&!view.at){
  const B=b??Y,r=s.range||(kind==='suppress'||kind==='watch'?120:40);
  const at={x:u.x+DM.cos(B)*r,y:u.y+DM.sin(B)*r};
  const where=s.clock!=null?numWords(s.clock)+' o\'clock':s.rel!=null?dirWord(B-Y):s.side==='rear'?'our rear':s.side==='front'?'our front':s.side?'our '+s.side:numWords(r)+' metres out';
  return{at,thing:where+(s.word?', that '+s.word:''),ind:where+(s.word?', that '+s.word:''),range:s.range||null,d:r};
 }
 if(!view.at)return{error:'Look at where you mean first.'};
 const P0=view.at,c=sim.wordContext(u,P0);let x     ={...c};
 /* "that building" is the one he is looking towards: near where his look ended (a bush in front of it, the grass at his
    face when he lies down), or else the nearest one across his line of sight, out to 200 m */
 const across=(p     ,r     )=>{const dx=p.x-u.x,dy=p.y-u.y,a=dx*DM.cos(Y)+dy*DM.sin(Y);if(a<0||a>200)return Infinity;
  const lat=Math.abs(-dx*DM.sin(Y)+dy*DM.cos(Y));return lat<=r?a:Infinity;};
 if((s.noun==='building'||s.noun==='door'||kind==='clear'||kind==='defend'||kind==='stack'||kind==='flankin')&&c.kind!=='building'){
  let bb     =null,bd=30,ba=Infinity,bx     =null;
  for(const h of sim.buildings||[]){if(!h||h.ruined)continue;const plan=sim.planOf?sim.planOf(h):null;if(!(plan&&plan.rooms&&plan.rooms.length))continue;
   const d=Math.hypot(h.x-P0.x,h.y-P0.y);if(d<bd){bd=d;bb=h;}
   const a=across(h,Math.max(10,(Math.max(h.w||0,h.d||0,h.h||0)/2)+4));if(a<ba){ba=a;bx=h;}}
  bb=bb||bx;
  if(bb){const ref=bb===bx&&!(Math.hypot(bb.x-P0.x,bb.y-P0.y)<30)?{x:bb.x,y:bb.y}:P0;
   x={kind:'building',building:bb.id,thing:'that '+houseWord(bb),at:{x:ref.x,y:ref.y},d:Math.hypot(ref.x-u.x,ref.y-u.y)};
   const dn=doorNear(sim,bb,u);if(dn)x.door={x:dn.x,y:dn.y};}
 }
 if((s.noun==='vehicle'||kind==='mount')&&c.kind!=='vehicle'){
  let bv     =null,bd=kind==='mount'?60:15,ba=Infinity,bx     =null;const from=kind==='mount'?u:P0;
  for(const v of sim.vehicles||[]){if(!(v.hp>0)||v.editorRemoved||v.destroyed)continue;if(kind==='mount'&&(v.team!==u.team||!((sim.vehicleClass(v).seats||0)>0)))continue;
   const d=Math.hypot(v.x-from.x,v.y-from.y);if(d<bd){bd=d;bv=v;}
   const a=across(v,6);if(a<ba){ba=a;bx=v;}}
  bv=bv||bx;
  if(bv){const cls=sim.vehicleClass?sim.vehicleClass(bv):{};x={kind:'vehicle',vehicle:bv.id,own:bv.team===u.team,thing:'the '+(cls.name||'wagon'),at:{x:bv.x,y:bv.y},d:Math.hypot(bv.x-u.x,bv.y-u.y)};}
 }
 if(s.noun==='enemy'&&c.kind!=='enemy'){
  let kn     =null,kd=40;
  for(const r of (sim.picture?sim.picture(u.team):[])||[]){if(sim.time-r.time>20)continue;const d=Math.hypot(r.x-P0.x,r.y-P0.y);if(d<kd){kd=d;kn=r;}}
  if(kn)x={kind:'enemy',at:{x:kn.x,y:kn.y},thing:'that position',d:Math.hypot(kn.x-u.x,kn.y-u.y)};
 }
 /* the thing by his own word for it, where the battle's is only the ground, a thing to get behind or a position */
 if(s.word&&x.kind!=='building'&&x.kind!=='vehicle')x.thing='that '+s.word;
 const at=x.at||P0,d=Math.hypot(at.x-u.x,at.y-u.y);
 return{...x,at,d,range:s.range||null,ind:dirWord(DM.atan2(at.y-u.y,at.x-u.x)-Y)+(x.thing==='there'?'':', '+x.thing)};
}
const WHAT     ={follow:'form on him',hold:'halt and go firm',move:'move',rush:'rush',assault:'assault',flank:'flank',suppress:'rapid fire',
 cover:'take cover',takecover:'get behind it',watch:'watch',withdraw:'break contact and fall back',clear:'clear the building',
 stack:'stack on the door',flankin:'round the back and in',defend:'hold the building',guard:'watch the door',mount:'mount up',
 dismount:'debus',go:'go now',cancel:'as you were'};
const STANCE     ={prone:'get down',crouch:'keep low',stand:'on your feet',auto:'down or up as they need'};
const LIGHTS     ={out:'lights out',on:'lights on',free:'lights as they need them'};
const kindWords=(o     )=>o.kind==='lights'?LIGHTS[o.lights]:o.kind==='fire'?(o.cease?'cease fire':o.roe==='free'?'fire at will':'hold fire'):o.kind==='posture'?STANCE[o.stance]:
 o.kind==='spread'?(o.spread==='gap'?o.gap+' m between men':o.spread+' spacing'):o.kind==='shape'?(o.shape==='file'?'single file':o.shape==='stagger'?'staggered file':o.shape==='line'?'extended line':'arrowhead'):
 (o.kind==='clear'&&o.street?'clear the houses, house by house':(WHAT[o.kind]||o.kind))+(o.kind==='flank'&&o.side?' by the '+o.side:'')+(o.via?' through the '+(o.via==='woods'?'trees':'houses'):'');
/* view: {at: the point his look ended on when he began, yaw: the way he faced}. Returns {orders:[{o, who, what, where,
   how, when, said, error}], again, rest: the words not understood}. Nothing is said. */
P.readOrder=function(u     ,text     ,view     ){
 view=view||{};
 const out     ={orders:[],again:false,rest:[]};
 if(!u)return out;
 const men=this.sectionMembers&&u.squad!=null?this.sectionMembers(u.squad).filter((v     )=>v.id!==u.id&&!v.possessed&&v.alive):[];
 const raw=norm(text);
 if(!raw)return out;
 /* the orders in it: at ; . ! ? "then", a comma before a team or the gunner, and an "and" between two things to do (not
    the "and" of "Patel and Hughes", "round the back and in", "get in that house and hold it") */
 const parts       =[];
 const does=(x     )=>{const c=readClause(readWho(this,u,x,men,view).rest);return!!(c.kind||c.stance||c.spread||c.shape);};
 for(const a of raw.split(/[;.!?\n]+|\bthen\b|,\s*(?=(?:a|b|alpha|bravo|1|2) (?:fire ?)?team\b|(?:the )?gunner\b)/)){
  if(!a||!a.trim())continue;
  let acc='';
  for(const b0 of a.split(/\band\b/)){
   const b=b0.trim();if(!b)continue;
   if(!acc){acc=b;continue;}
   if(does(acc)&&does(b)&&!/^(hold( it)?|in)$/.test(b))parts.push(acc),acc=b;else acc+=' and '+b;
  }
  if(acc)parts.push(acc);
 }
 let who     =null,pending     =null;
 for(const p of parts){
  const W0=readWho(this,u,p,men,view);
  if(W0.who)who=W0.who;
  const s=readClause(W0.rest);
  if(s.again){out.again=true;continue;}
  if(s.rest)out.rest.push(s.rest);
  const comp       =[];
  if(s.spread)comp.push({kind:'spread',spread:s.spread,gap:s.gap||null});
  if(s.shape)comp.push({kind:'shape',shape:s.shape});
  if(s.stance)comp.push({kind:'posture',stance:s.stance});
  if(s.lights)comp.push({kind:'lights',lights:s.lights});
  let kind=s.kind;
  if(s.open){if(!kind&&(s.there||s.noun||s.clock!=null||s.rel!=null||s.side||s.range))kind='suppress';if(kind)comp.push({kind:'fire',roe:'free',unsaid:true});else kind='fire';}
  /* to a place at a pace or crawling, with no other verb: a move ("rush that wall", "crawl to the ditch") */
  const placed=s.there||s.noun||s.clock!=null||s.rel!=null||s.side||s.here;
  if(!kind&&(s.pace||s.crawl)&&placed)kind=s.pace==='rush'?'rush':'move';
  if(kind==='move'&&s.pace==='rush')kind='rush';else if(kind==='rush'&&s.pace==='walk')kind='move';
  if(kind==='cover'&&(s.noun==='thing'||s.noun==='vehicle'))kind='takecover';
  if(kind==='watch'&&s.noun==='door')kind='guard';
  /* a clause of nothing but when, or how, belongs to the order before it ("…, on my shot"); a halt after a move is the
     move's own end ("rush that hedge then go firm"), not a second order that would stop them where they stand */
  const last=out.orders[out.orders.length-1];
  if(kind==='hold'&&!comp.length&&last&&last.s&&(last.kind==='move'||last.kind==='rush')&&!W0.who){last.s.firm=true;continue;}
  if(!kind&&!comp.length){
   if(last&&last.s&&(s.when||s.effort)){if(s.when)last.s.when=s.when;if(s.effort)last.s.effort=s.effort;continue;}
   if(W0.who&&!s.rest){pending=who;continue;}
   if(s.rest||W0.rest)out.orders.push({error:'What are they to do? ('+(s.rest||W0.rest)+')'});
   continue;
  }
  out.orders.push({s,kind,comp,who:who||pending});
  pending=null;
 }
 /* each clause to an order the battle can say: its men, its place, its words */
 for(const r of out.orders){
  if(r.error||r.o)continue;
  const {s,comp}=r;let kind=r.kind;
  if(!kind){const c=comp.shift();Object.assign(r,{o:{...c}});kind=c.kind;}
  const M=whoMen(this,u,r.who,men,view);
  if(M.error){r.error=M.error;continue;}
  const o     =r.o||{kind};
  o.kind=kind;o.to=M.to;o.toWord=M.word;o.trigger=o.trigger||s.when||null;o.effort=s.effort||null;o.firm=!!s.firm;
  /* (Quick word) given by hand alone (his quiet), and pointed with his arm or, on his sights, his rifle */
  o.quiet=!!(view&&view.quiet);o.point=view&&view.sights?'gun':'arm';
  if(kind==='flank'&&s.flank)o.side=s.flank;
  if(s.via&&(kind==='move'||kind==='rush'))o.via=s.via;
  if(kind==='fire'){o.roe=s.roe||'free';o.cease=!!s.cease;}
  if((kind==='spread'||kind==='shape')&&M.to){o.to=null;o.toWord=null;r.note='spacing and shape are the section\'s: said to them all';}
  let where='';
  if(PLACED.has(kind)){
   const p=placeOf(this,u,s,kind,view);
   if(p.error){r.error=p.error;continue;}
   o.at=p.at;o.thing=p.thing;o.building=p.building??null;o.vehicle=p.vehicle??null;o.door=p.door||null;o.ind=p.ind;
   o.range=kind==='suppress'?(p.range||(p.d>=60?p.d:null)):p.range;
   where=(p.thing==='there'?'there':p.thing)+(p.d?' · '+Math.round(p.d)+' m':'')+(p.ind&&s.clock==null&&!s.side&&s.rel==null&&p.d>3?' · '+p.ind.split(',')[0]:'');
  }
  /* (Quick word) a street: the houses from him to where he looks, nearest first; the first is the one they go to */
  if(kind==='clear'&&s.street){
   const to=view.at||o.at,list=to?housesAlong(this,u,to):[];
   if(!list.length){r.error='There are no houses that way to clear.';continue;}
   o.street=true;o.houses=list.map((h     )=>h.id);o.building=list[0].id;o.at={x:to.x,y:to.y};o.thing='there';o.door=null;
   const dd=Math.hypot(to.x-u.x,to.y-u.y);o.ind=dirWord(DM.atan2(to.y-u.y,to.x-u.x)-(view.yaw??u.facing??0));
   where=list.length+(list.length>1?' houses':' house')+' to there · '+Math.round(dd)+' m';
  }
  o.with=comp.filter((c     )=>c.kind!==kind||c.kind==='fire').map((c     )=>({...c}));
  if(o.with.length&&o.to)for(const c of o.with)if(c.kind==='spread'||c.kind==='shape')r.note='spacing and shape are the section\'s: said, but they keep the section\'s';
  const need=needs(this,u,{...o,door:o.door});
  if(need)r.error=need;
  if((kind==='go'||kind==='cancel')&&!waitingOn(this,u,kind==='go'?'word':null).length)
   r.error=kind==='go'?'Nothing of his is waiting for the word.':'No order of his is waiting to be belayed.';
  r.o=o;r.who=M.label;r.men=M.men.length;r.what=kindWords(o);r.where=where;
  r.how=[s.effort==='quiet'?'quietly':s.effort==='shouted'?'shouted':'',...o.with.map(kindWords)].filter(Boolean).join(', ');
  r.when=o.trigger==='shot'?'on your shot':o.trigger==='word'?'on your word: then say "go"':'now';
  if(o.quiet&&!r.error&&!signalText(o))r.error='There is no signal for that: it needs words.';
  r.said=r.error?'':this.wordText(u,o);
  delete r.s;delete r.comp;delete r.kind;
 }
 return out;
};
/* What fits the thing at the end of his look, in words, for a line he has not begun (the TAB key's first offers). */
P.orderHints=function(u     ,at     ){
 const c=at&&this.wordContext?this.wordContext(u,at):{kind:'ground',own:false};
 const H     ={
  building:['clear that building','stack on that door','round the back and in','watch the door','get in that building and hold it'],
  enemy:['rapid fire on that position','A team rapid fire there; B team left flanking','take it','take cover','watch it'],
  cover:['get behind that','move there','rush there','rapid fire there','watch there'],
  ours:['mount up','debus','get behind the vehicle','watch there'],
  theirs:['rapid fire on that vehicle','take it','flank right','watch it'],
  ground:['move there','rush there','watch there','take cover','rapid fire there'],
  ride:['driver, take us there','driver, foot down, there','driver, stop here','everybody out']};
 const k=u&&u.mounted!=null?'ride':c.kind==='vehicle'?(c.own?'ours':'theirs'):c.kind;
 return(H[k]||H.ground).concat(['on me','halt','hold fire','get down','spread out','single file'],this.isDark&&this.isDark()?['lights out']:[]);
};
/* ---- (Quick word) the order button: a tap, a flick, or the ring ------------------------------------------------------
   Orders at the speed a fight needs, as sentences the line understands, so they are said, heard, passed on and keyed
   as every other order is. A tap says the one order that fits what he looks at; a flick, one of eight by the way the
   mouse went, each way the same kind of order whatever he looks at (up: go to it; up-right: fire on it; right and left:
   round that side; down-right: watch it; down: halt; down-left: take cover; up-left: on me); held still, the ring shows
   the eight in his words. Among trees or houses the tap and up go through them (up among houses clears them to there,
   house by house). Looking at his own men, the eight are their spacing and shape. "That" and "there" are where
   his look ended as he pressed; who is the section, or the team or man he names with it. */
const QUICK     ={
 ground:  {tap:0,ring:['move there','rapid fire there','right flanking, there','watch there','halt','take cover','left flanking, there','on me']},
 woods:   {tap:0,ring:['through the trees, there','rapid fire there','right flanking, there','watch there','halt','take cover','left flanking, there','on me']},
 town:    {tap:'through the houses, there',ring:['clear the houses to there','rapid fire there','right flanking, there','watch there','halt','take cover','left flanking, there','on me']},
 building:{tap:0,ring:['clear that house','rapid fire on that house','round the back and in','watch the door','get in that house and hold it','take cover','stack on that door','on me']},
 enemy:   {tap:1,ring:['take it','rapid fire on that position','right flanking','watch it','halt','take cover','left flanking','on me']},
 cover:   {tap:0,ring:['get behind that','rapid fire there','right flanking, there','watch there','halt','take cover','left flanking, there','on me']},
 ours:    {tap:0,ring:['mount up','rapid fire there','right flanking, there','watch there','halt','get behind the vehicle','debus','on me']},
 theirs:  {tap:1,ring:['take it','rapid fire on that vehicle','right flanking','watch it','halt','take cover','left flanking','on me']},
 men:     {tap:'on me',ring:['spread out','open right out','extended line','arrowhead','close up','get down','single file','staggered file']},
 ride:    {tap:0,ring:['driver, take us there','driver, foot down, there',null,null,'driver, stop here','everybody out',null,null]}
};
W.quick.rings=QUICK;
/* the eighth of a turn the mouse went, clockwise from straight up (the screen's y is down), or -1 short of a flick */
S.quickSlot=function(dx     ,dy     ,min      ){
 if(!(Math.hypot(dx,dy)>=(min??W.quick.flick)))return -1;
 return((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;
};
/* the man of his section he is looking at: on his line of look (half a man's width either side, a little more far off),
   nearer than where the look ended */
function manLooked(sim     ,u     ,view     ){
 const Y=view.yaw??u.facing??0,cx=DM.cos(Y),cy=DM.sin(Y),far=view.at?Math.hypot(view.at.x-u.x,view.at.y-u.y)+1.5:60;
 let best     =null,bl=Infinity;
 for(const v of u.squad!=null&&sim.sectionMembers?sim.sectionMembers(u.squad):[]){
  if(v===u||!v.alive||v.possessed)continue;
  const dx=v.x-u.x,dy=v.y-u.y,a=dx*cx+dy*cy;if(a<1||a>far)continue;
  const lat=Math.abs(-dx*cy+dy*cx);if(lat<.45+a*.012&&lat<bl){bl=lat;best=v;}
 }
 return best;
}
/* What the tap and the eight would say, for what he looks at now and to whom: {kind, thing, d, door, tap, tapSaid,
   tapError, ring: [{text, said, error} or null]}. Nothing is said. */
P.quickOrders=function(u     ,view     ,who      ){
 view=view||{};
 const out     ={kind:'ground',thing:'there',d:0,door:null,who:who||null,tap:null,tapSaid:'',tapError:null,ring:[]};
 if(!u)return out;
 let k='ground',c     =null;
 if(u.mounted!=null)k='ride';
 else{
  const m=manLooked(this,u,view);
  if(m){k='men';out.thing=surname(m)||'his men';out.man=m.id;}
  else if(view.at){c=this.wordContext(u,view.at);k=c.kind==='vehicle'?(c.own?'ours':'theirs'):c.kind;out.thing=c.label||c.thing;out.d=c.d;out.door=c.door||null;}
 }
 const Q=QUICK[k]||QUICK.ground,pre=who?who+', ':'';
 out.kind=k;
 const read=(t     )=>{const R=this.readOrder(u,t,view),ok=R.orders.filter((r     )=>!r.error);
  return{said:ok.map((r     )=>r.said).join(' '),error:ok.length?null:(R.orders[0]&&R.orders[0].error)||'Not understood.'};};
 for(const t of Q.ring)out.ring.push(t?{text:t,...read(pre+t)}:null);
 out.tap=typeof Q.tap==='string'?Q.tap:Q.ring[Q.tap];
 /* at a house's door, its door; with an order of his waiting on his word, the word */
 if(k==='building'&&c&&c.door&&c.doorD!=null&&c.doorD<3)out.tap='stack on that door';
 if(waitingOn(this,u,'word').length)out.tap='go';
 const T=read((out.tap==='go'?'':pre)+out.tap);out.tapSaid=T.said;out.tapError=T.error;
 return out;
};
/* He says it: pick 'tap', or the eighth (0 straight up, clockwise). Returns {text, said: sayOrders' answers} or {error}. */
P.sayQuick=function(u     ,view     ,pick     ,who      ){
 if(!u)return{error:'Nobody to say it.'};
 const Q=this.quickOrders(u,view,who);
 const t=pick==='tap'?Q.tap:Q.ring[pick]&&Q.ring[pick].text;
 if(!t)return{error:'Nothing that way.'};
 const R=this.readOrder(u,(who&&t!=='go'?who+', ':'')+t,view),ok=R.orders.filter((r     )=>!r.error);
 if(!ok.length)return{error:(R.orders[0]&&R.orders[0].error)||'Not understood.',text:t};
 W.stats[pick==='tap'?'taps':'flicks']++;
 return{text:t,kind:Q.kind,said:this.sayOrders(u,ok.map((r     )=>r.o))};
};
/* The words the line knows, for finishing a word (TAB): its phrases and the names of his men. */
P.orderWords=function(u     ){
 const L=['on me','halt','go firm','move to','rush','assault','left flanking','right flanking','rapid fire','hold fire','fire at will',
  'cease fire','open fire','take cover','get behind','watch','hold that angle','fall back','break contact','clear','stack on the door',
  'round the back','defend','guard the door','mount up','debus','close up','spread out','normal spacing','open right out','single file',
  'staggered file','arrowhead','extended line','get down','keep low','on your feet','crawl','lights out','lights on','lights as you need them','on my word','on my shot','go','quietly',
  'say again','as you were','A team','B team','gunner','you two','everyone','half right','half left','o\'clock','metres apart','here'];
 const men=this.sectionMembers&&u&&u.squad!=null?this.sectionMembers(u.squad).filter((v     )=>v.id!==u.id&&v.alive):[];
 return L.concat(men.map(surname).filter(Boolean));
};

const E=typeof CinderEngine!=='undefined'?CinderEngine:null;
if(E)E.system({name:'word.orders',reads:['calls.heard','sections','units.pose'],writes:['sections.task','sections.word','units.orders'],
 /* (Quick word) and while a way told is kept: a move through trees or houses, a street (stepWays) */
 phase:'end',when:(sim     )=>!!(sim._wordQ&&sim._wordQ.length||sim._wordFollow&&Object.keys(sim._wordFollow).length||sim._wordSay&&sim._wordSay.length||sim._wordWays&&sim._wordWays.length),
 run(sim     ){sim.stepWords();}});
})();
