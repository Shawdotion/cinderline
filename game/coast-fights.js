/* GENERATED from src/coast-fights.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast's fights (The Parish 7.0, builder F; HOUSEHOLD-ROGUE.md §5.3, §9.2, §11.2, §16.3). Under S.coastFightModel
   (the sides' plans, no company break-off, the way out for each man, the bell and the hue and cry) and S.coastYieldModel (the
   yield by belief of quarter, the yield as a shout, taking faith), both in S.coastSwitches. The field after is coast-after.js.
   Nothing here fights: the duel yard and the Hold do (hold.js, mode-duel.js, wrestle.js and the rest), with the same men.
   Every wrapper asks sim.coast, which only S.coastFightSettings's fights carry, and hands straight to what it wraps
   otherwise: a battle never reaches anything below.

   WHY. Measured on 6.8 (the design's §9.2, and this builder's probes P2 and P6 on the same village): the yard's company
   break-off (reorganisation.js, lost 40 % after a minute) ended every band fight it was given at 96-145 s, so nothing measured
   with it says how men end a fight. Off, the mêlées ended by men and the raids stalled: the last villagers stood within 15 m of
   the band neither closing nor leaving, and six of ten ran to the limit. Men-at-arms gave themselves up to villagers (13 of 21
   yields in the village runs), because prisoners.js's surrender reads a man's traits and the numbers round him, not whether the
   other side takes prisoners, and the yield was a state that no one had to hear. A crude way out (a frightened man walks to
   the nearest gate) made it worse: men-at-arms in mail running into a crowd were "frightened" by their own hearts (meleeFear
   counts four tenths of the beat that is effort) and seven of eight left in every raid they made. So each part below weighs.

   THE WAY OUT. Every half second (EST) a man on his feet and not at grips weighs staying against going, in the currency the
   Hold's stations use (expected harm): staying, the share of the fighting weight round him that is theirs (each man within
   15 m counted by his skill and how near he is, his own side's the same with himself in it), worse for his wounds and his
   spent breath, and felt worse by his fear; going, the blow in the back from the nearest of them (near certain at arm's length,
   little at ten metres) and the men in the way of the exit he would take; and what going costs him, his stake (his house and
   his family in the church, his place and his name in a household, his lord's eye on him at the causeway), borne by his nerve.
   He goes when staying, as he feels it, outweighs going and his stake; once turned he keeps going until it is clearly better to
   turn back. So a lone man five metres from eight goes even calm, a frightened villager with mates beside him may, a man-at-arms
   in a crowd of bills does not (his skill weighs), and a man on the ground or held cannot. At the window's edge he is gone:
   alive, out of the fight, and carrying what he saw (u.coastLeave). Nothing about a side's losses decides it.

   THE END. A side is out when none of its men is up and in the window. The yard's 240 s limit becomes a safety cap (EST 30 min,
   a safety, not a rule). Then the field after (coast-after.js) holds the result while it steps.

   THE SIDES' PLANS, by situation: the side that comes on attacks unforced (the duel forced it, mode-duel.js:178, so a man at an
   attack skipped casualty care, medical.js:286), the side that holds holds its place, and with the Hold's stations its men find
   their own ground.

   THE BELL AND THE HUE AND CRY. A bell rung (from the ride's warning, R's: fight.bell.at) is a sound (EST 112 dB at a metre,
   the level function's arithmetic for its reach). A man of the register at home hears it when it reaches his house above the
   day's background by a margin, sets out after a while that his nerve sets (a bold man at once, a timid one later, the most
   timid not at all: he hides), and walks in with what his house holds at a walk (EST 1.5 m/s) by the road from his house. He
   enters the window at its exit on that road. So the hamlets' men arrive by distance and nerve, never by a wave timer.

   THE YIELD (S.coastYieldModel). A man yields when three things hold together: he reckons he dies if he fights on (down with a
   man astride him working a point at him, wrestle.js's ground; down with one of them standing over him; held and spent; alone
   against three); he believes these men take prisoners (the English garrison's livery takes ransoms, unless its men killed
   men who had yielded in this parish; villagers take nobody; the manor's men take a gentleman when one of their gentlemen is
   there to take him); and he believes himself worth a ransom (what he could raise, S.coastRaise: a cottager knows he is worth
   nothing alive to soldiers). A man of the household yields only under YIELD WHEN BEATEN. The yield is a SHOUT (EST 72-88 dB at
   a metre, by his breath; a closed visor takes 6 dB, EST), heard by each of them in reach when it stands out of the din round
   him: the yard's blows, falls and struggles as melee-sound.js voices them, the clatter of harness on the move near him, the
   bell, all summed by sound-level.js's level function. A yield nobody hears is not taken; he shouts again after a breath.
   TAKING FAITH is an act (his right gauntlet given, EST 1.5 s, the taker standing to it); then he is prisoners.js's
   (P.takePrisoner). Without TAKE FAITH a household man goes on to the next man and the prisoner is whoever's comes.
   Refusing quarter is not built (an open question, §19 Q1); nothing here harms a prisoner.

   BELIEVED WORTH (S.coastWorth) is the captor's: what he can see priced (the pieces of harness on the man, their layer, mass and
   quality; a good sword), times the share of a year's income a man goes armed at (EST 4: a harness and a sword about a quarter of
   a year's income), or the income of his lands when the captor knows them; what the prisoner claims is the least he believes
   the captor will accept from what the captor can see and know, never more than the truth; the truth is S.coastRaise.

   THE CONTRACT (§16.4)
   S.coastFightModel {on, parts {plan, break, leave, bell}, n, stats}; S.coastYieldModel {on, parts {belief, sound, faith}, n}
   S.coastFightSettings(W, H, fight) -> S.settings    fight {kind 'raid'|'crossing'|'defend'|'lists', men [household ids],
                                                     foes {pids, later [pids]}, where {window | rect, from, near}, at, bell {at}, standing, swap}
   S.coastFighter(W, pid) -> fighter                  a person of the register (R's S.coastPerson) as a yard fighter
   S.coastFightRow(W, pid) -> row                     the row it read (S.coastRow is G's reader by register)
   S.coastWorth(W, captor, prisoner) -> {believed, claimed, seen [...], known}
   S.coastRaise(W, pid) -> l.t.                       the truth, R's ledger (coast.js): what he can raise in a year
   P.coastOutcome() -> {result, at, men, foes, yielded, down, left, items, witnesses, deeds, after, yields}
   sim.coast = {kind, team (the household's), exits, home, bell, arrivals, yields, left, deeds, wit, items, after, rows, din}
   u.coast = {pid, side ('household'|'parish'|'manor'), livery, kept, standing, gentle, ...}; u.coastLeave = {exit, since, out}
   Not touched: prisoners.js, medical.js, mode-duel.js, reorganisation.js, hold.js (all wrapped from outside). */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const FM=S.coastFightModel||(S.coastFightModel={on:true});
FM.parts=Object.assign({plan:true,break:true,leave:true,bell:true},FM.parts||{});
const YM=S.coastYieldModel||(S.coastYieldModel={on:true});
YM.parts=Object.assign({belief:true,sound:true,faith:true},YM.parts||{});
for(const k of ['coastFightModel','coastYieldModel'])for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes(k))L.push(k);
const fon=()=>FM.on===true&&!!(S.meleeModel&&S.meleeModel.on===true);
const yon=()=>YM.on===true&&fon();
const SALT=0x434f4153;
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;
const gone=(u     )=>!!(u&&u.coastLeave&&u.coastLeave.out!=null);
/* a man on the ground who cannot walk (injuries.js's mobility: a broken leg, a crawl) fights only what comes to him */
const lame=(u     )=>!!(u&&u.injury&&u.injury.mobility&&u.injury.mobility!=='walk');
/* ...and a man broken (breaking.js: fled, hidden, or sitting where he is, no use to anybody today) fights nobody either */
const unfit=(u     )=>lame(u)||!!(u&&u.broken);
const lying=(u     )=>!!(u&&(u.posture==='prone'||u.mbal&&(u.mbal.mode==='down'||u.mbal.mode==='falling')||u.bal&&u.bal.mode==='down'));
const r2=(x     )=>Math.round(x*100)/100;

/* ---- the numbers (EST unless cited) ------------------------------------------------------------------------------------ */
const N=FM.n=Object.assign(FM.n||{},{
 cap:1800,
 /* one rush the whole way in (ai-section.js's raid form), off: tried, it put raid seed 5's bills into the street but left
    the crossings standing off the causeway; the yard's short rushes close in most seeds (rush {leg, time} turns it on) */
 rush:null,
                       // s: the safety cap (EST 30 min), never a rule of the fight
 leave:{every:.5,range:15,back:1.5,way:.15,hyst:.1,edge:1.5,run:.2,
  /* what going costs him, by who he is, borne by (.5 + nerve). Sized so a man of middling nerve holds to an even fight (a
     share of .5 is the coin toss he came for): at .3 the manor's men at the crossing looked at ten of the household from ten
     metres and every one of them went before a blow (seed 1). A timid man still goes at worse odds than a bold one. */
  stake:{household:.6,parish:.6,manor:.55,hue:.45}},
 bell:{L1:115,ring:900,margin:6,react:[20,100],timid:.2,pace:1.5,every:1},    // dB at 1 m over a second (a tower bell, EST); s; dB over the country's quiet; s by nerve; m/s
 /* the country's own quiet (EST, as recalled 35-45 dB(A) by day in open country): not the town's 55 the battles hear over */
 quiet:{day:40,dusk:35,night:30},
 stats:{leaving:0,out:0,back:0,arrived:0,hid:0,heard:0}
});
const YN=YM.n=Object.assign(YM.n||{},{
 every:.5,shout:[72,88],visor:6,reach:30,margin:0,faith:1.5,again:3,worthMin:10,
 point:1.6,alone:3,spent:.62,clatter:{plate:62,transitional:62,mail:55,brigandine:55},din:1.2,
 price:{plate:1.2,coat:1,mail:.6,cloth:.25},weapon:{armingsword:2.5,longsword:3,poleaxe:1.5,halberd:1.2,mace:1,warhammer:1.2,messer:.8,rondel:.4},
 dress:4,                         // a man goes armed at about a quarter of a year's income
 trade:{knight:200,squire:40,manatarms:20,routier:12,fencer:10,master:30,archer:6},   // a household man's own belief of his worth (l.t.)
 stats:{tried:0,heard:0,unheard:0,taken:0,faith:0,noQuarter:0,poor:0}
});
FM.stats=N.stats;YM.stats=YN.stats;

/* ---- the register: a person of the land as the fight reads him (7.0 integration) ------------------------------------
   R's S.coastPerson (coast.js): G's row (coast-folk.js) with the world's deltas laid over it and his kit from what his
   house holds (its manifests). The stub register this file carried until G's and R's landed is gone. (S.coastRow is G's
   own reader of the register, by row; this is the fight's, by the world.) */
S.coastFightRow=function(W     ,pid     ){return S.coastPerson?S.coastPerson(W,pid):null;};
S.coastFighter=function(W     ,pid     ){
 const R=S.coastFightRow(W,pid);if(!R)return null;
 /* (7.0.1) by his hours and his own talent (the register's), as the same man hired at the post is: at talent 1 he was a
    third man, neither */
 const sk     ={};for(const c of ['edged','stick','bayonet','grappling','strikes','reading','harness'])sk[c]=r2(S.householdSkill?S.householdSkill((R.X&&R.X[c])||0,R.talent||1):.1);
 const k=R.kit||{},f     ={side:R.gentle||R.status==='servant'?'army':'civilian',body:Object.assign({},R.body),skill:sk,nerve:R.nerve,weapon:k.weapon||'fist',
  coast:{pid:R.pid,side:R.gentle||R.status==='servant'?'manor':'parish',gentle:!!R.gentle,name:R.name}};
 if(k.harness)f.harness=k.harness;if(k.sidearm)f.sidearm=k.sidearm;if(k.shield)f.shield=k.shield;
 return f;
};

/* ---- the truth, and what a captor believes ------------------------------------------------------------------------------ */
/* what he can raise (the truth) is R's ledger, S.coastRaise (coast.js): his lands' income for the months to the date,
   less what was driven off from his tenants this farming year, with his movables and his kin's help, less what he has
   paid this year. A fight carries the part of the world it needs (st.coast.W: the plan's seed, the deltas of its men,
   what was taken this year). */
/* what he can see of a man (6.8's pieces as harness.js records them, and the weapon in his hand), priced (EST) */
function seenOf(u     ){
 const out=[];let v=0;
 const H=u&&u.harness;
 if(H&&Array.isArray(H.pieces))for(const p of H.pieces){if(p.worn==='loose')continue;const pr=(YN.price[p.layer]||.2)*(p.kg||1)*(p.q||1);v+=pr;out.push(p.def||p.id);}
 else if(H&&H.key)out.push(H.key);
 const k=u&&u.meleeObj,w=k&&YN.weapon[k];if(w){v+=w;out.push(k);}
 return{v:r2(v),seen:out};
}
S.coastWorth=function(W     ,captor     ,prisoner     ){
 const C=prisoner&&prisoner.coast,pid=C&&C.pid,R=pid!=null&&!C.kept?S.coastFightRow(W,pid):null;
 const sv=seenOf(prisoner),seen=sv.seen.slice();
 if(R&&R.arms){seen.push(R.arms);}
 /* his lands are known to the captor when they lie on the captor's map: in 7.0 a man of the parish's lord's kin, whose arms
    the household knows from the plan (R, W.known), or any gentleman when the captor's side is the parish's own */
 const income=R?+R.estate||0:0,known=!!(R&&R.gentle&&income&&(W&&W.known&&W.known[pid]||captor&&captor.coast&&captor.coast.side!=='household'));
 const fromKit=sv.v*YN.dress,believed=r2(Math.max(fromKit,known?income:0,R&&R.arms?40:0));
 const truth=C&&C.kept?(YN.trade[C.trade]||3):pid!=null&&S.coastRaise?S.coastRaise(W,pid):0;
 const claimed=r2(Math.min(truth,Math.max(fromKit*.5,known?income*.8:0)));
 return{believed,claimed,seen,known,truth};
};

/* ---- the places: K's window (coast-raise.js, the Hold's place kind 'coast'), raised from the plan by the world's seed.
   The stub places this file carried until K's landed are gone. */
/* ---- the settings ------------------------------------------------------------------------------------------------------- */
/* the standing orders set in the hall (§11.2): TAKE FAITH, YIELD WHEN BEATEN, VISORS DOWN WHEN CLOSE, THE DOWN, STRIP WHAT WE
   CAN CARRY, PLUNDER. (CHURCHES, MATE AT GRIPS FIRST and KEEP THE INTERVAL wait for a church in the window, SQUAD's drilled GO
   and the station's interval term.) */
const STANDING={faith:true,yield:false,visors:true,down:'take',strip:true,plunder:'custom'};
S.coastStanding=STANDING;
S.coastFightSettings=function(W     ,H     ,fight     ){
 if(!fon()||!fight)return null;
 const kind=fight.kind||'raid',men=(fight.men||[]).map((id     )=>H&&H.men.find((m     )=>m.id===id)).filter((m     )=>m&&m.state!=='dead');
 const standing=Object.assign({},STANDING,fight.standing||{});
 const livery=H&&H.livery||'the English garrison';
 const mine=men.map((m     )=>{const f=S.householdFighter(m,'sharps');f.coast={pid:m.id,side:'household',kept:m.id,livery,trade:m.trade};return f;});
 const foes=((fight.foes&&fight.foes.pids)||[]).map((pid     )=>S.coastFighter(W,pid)).filter(Boolean);
 if(!mine.length||!foes.length)return null;
 if(kind==='lists'&&S.householdTrialSettings){
  /* the lists at Bayeux are 6.7's (household.js's lists, the judges' own end): the mode only names the fight */
  const st=S.householdTrialSettings(H,{kind:'lists',men:[men[0].id],rung:fight.rung||4,arms:fight.arms||'blunts'});
  if(st)st.coast={kind,lists:true,W:{seed:W&&W.seed},standing};
  return st;
 }
 /* who holds and who comes: the household raids a parish (it comes on), holds the ford or its post (it holds); fight.swap
    turns it round, for measures pooled both ways */
 const holds=(kind==='defend'||kind==='crossing')!==!!fight.swap;
 const A=holds?mine:foes,B=holds?foes:mine;
 /* the window (K's raise of the world's plan): the one the fight names (fight.where {window | rect}), at its date and hour
    (fight.at), the side that comes in on its road from where it came (fight.where.from, plan metres; near, how far off
    the holders it is when the fight begins) */
 const wh=fight.where||{};if(!S.holdPlaces.coast||!(wh.window||wh.rect))return null;
 const st=S.holdSettings({band:{people:'menatarms',kit:'armed',n:A.length},foe:{people:'menatarms',kit:'armed',n:B.length},place:'coast',timeOfDay:fight.light||'day'});
 const Pw=W&&W.plan||{seed:W&&W.seed,opts:W&&W.opts||{}};
 st.hold.coast={seed:Pw.seed>>>0||1,opts:Pw.opts||{},window:wh.window||null,rect:wh.rect||null,at:fight.at||null,from:wh.from||null,near:wh.near||null};
 /* the part of the world the fight reads (the truth of a ransom, who hears the bell): the plan's seed, its men's deltas,
    what was taken this year, what is known, and whether quarter was broken here */
 const pidsAll=foes.map((f     )=>f.coast.pid).concat((fight.foes&&fight.foes.later)||[]),reg     ={};
 for(const pid of pidsAll)if(W&&W.reg&&W.reg[pid])reg[pid]=W.reg[pid];
 const Wf={seed:W&&W.seed>>>0||1,date:W&&W.date||null,plan:Pw,reg,taken:W&&W.taken||{},known:W&&W.known||null,noQuarter:W&&W.noQuarter||null,kind:W&&W.kind||null};
 st.duelYard.a=A;st.duelYard.b=B;st.duelYardCap=Math.max(8,A.length,B.length+((fight.foes&&fight.foes.later)||[]).length);
 st.squads=Math.max(3,Math.ceil(Math.max(A.length,B.length)/8)+1);
 st.household={kind:'coast',arms:'sharps',foes:foes.map((f     )=>f.coast.pid)};
 st.coast={kind,team:holds?0:1,standing,livery,where:fight.where||null,at:fight.at||null,W:Wf,
  bell:fight.bell&&fight.bell.at!=null?{at:+fight.bell.at}:null,later:((fight.foes&&fight.foes.later)||[]).slice(),light:fight.lightLeft||null,
  sides:[A.map((f     )=>f.coast),B.map((f     )=>f.coast)]};
 return st;
};

/* ---- setup -------------------------------------------------------------------------------------------------------------- */
P.coRand=function(k     ){this._coN=(this._coN|0)+1;return S.livingDice((this.diceSeed>>>0)^SALT,k|0,this._coN);};
/* (at the end of the Hold's own setup, its men placed: the seal, seat-seal.js, is the last file to wrap P.setup, and
   test-frame-61 keeps it so)
   A coast fight is the settings' `coast` that S.coastFightSettings writes: an object with its two sides. The page's own
   form writes `coast` too, the landing's coast by name ('classic', 'random'), into every battle it launches, so a Hold
   from its own screen carried a string here and set up as a coast fight with no sides, and threw (Mending 7.0.21). */
const baseHoldSetup=P.holdSetup;
if(baseHoldSetup)P.holdSetup=function(){
 const r=baseHoldSetup.apply(this,arguments);
 const st=S.settings||{},C=st.coast;
 if(fon()&&C&&typeof C==='object'&&Array.isArray(C.sides)&&!C.lists&&this.scenario==='duel'&&this.hold)this.coastSetup(C);
 return r;
};
P.coastSetup=function(C     ){
 const G=this.hold.G,W=C.W;
 const exits=(G.exits&&G.exits.length?G.exits:G.gates.filter((g     )=>g.x<3||g.y<3||g.x>this.map.w-3||g.y>this.map.h-3)).map((e     ,i     )=>({i,x:e.x,y:e.y,road:e.label||e.road||'the way out'}));   // (K's exits name their road in label)
 const rows     ={};
 for(const t of [0,1])this.units.filter((u     )=>u.team===t).forEach((u     ,k     )=>{
  const c=C.sides[t][Math.min(k,C.sides[t].length-1)]||{};
  u.coast={pid:c.pid,side:c.side,livery:c.side==='household'?C.livery:null,kept:c.kept||null,standing:c.side==='household'?C.standing:null,gentle:!!c.gentle,trade:c.trade||null,
   yield:null,faith:null,act:null,saw:false};
  u.coastLeave=null;
  if(c.name&&!c.kept){const p=this.ensurePerson?this.ensurePerson(u):null;if(p)p.name=c.name;}
  if(c.pid!=null&&!c.kept)rows[c.pid]=S.coastFightRow(W,c.pid);
 });
 /* each side's road out: the exit nearest where it stood at the start (the household's is C.home) */
 const homes=[0,1].map(t=>{const L=this.units.filter((u     )=>u.team===t),cx=L.reduce((a     ,u     )=>a+u.x,0)/Math.max(1,L.length),cy=L.reduce((a     ,u     )=>a+u.y,0)/Math.max(1,L.length);
  return exits.slice().sort((a     ,b     )=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0]||{i:0,x:1,y:this.map.h/2,road:'the way out'};});
 const mine=this.units.filter((u     )=>u.team===C.team),home=homes[C.team];
 const bellAt=G.bells&&G.bells[0]||null;
 this.coast={kind:C.kind,team:C.team,W,standing:C.standing,livery:C.livery,exits,home,homes,rows,start:this.time,
  bell:C.bell&&FM.parts.bell?{at:C.bell.at,x:bellAt?bellAt.x:G.anchor.x,y:bellAt?bellAt.y:G.anchor.y,until:C.bell.at+N.bell.ring,next:C.bell.at}:null,
  arrivals:[],yields:[],left:[],deeds:[],wit:{},items:[],din:[],after:null,lightLeft:C.light,nextLeave:0,nextYield:0,nextSee:0,out:null};
 this.operationLimit=N.cap;
 if(this.coast.bell)this.coastHue(C.later);
 if(this.log)this.log('THE OLD COAST',({raid:'The raid',crossing:'The crossing',defend:'The post'}       )[C.kind]+': '+mine.length+' of the household against '+(this.units.length-mine.length)+
  (this.coast.later?'':'')+(this.coast.arrivals.length?'; '+this.coast.arrivals.length+' more will come in from the hamlets if they hear the bell.':'.'));
};

/* ---- the bell and the hue and cry -------------------------------------------------------------------------------------- */
P.coastQuiet=function(){const tod=this.timeOfDay||(S.settings&&S.settings.timeOfDay)||'day';return N.quiet[tod]??N.quiet.day;};
/* who hears it at home, when he sets out, and when he comes in at which exit (worked out once: nothing about the fight changes
   when a man hears a bell from his house; what changes is the window once he is in it) */
P.coastHue=function(later     ){
 const C=this.coast,B=C.bell;if(!B)return;
 const bg=this.coastQuiet();
 for(const pid of later||[]){
  const R=S.coastFightRow(C.W,pid);if(!R)continue;
  const hm=this.coastHomeOf(R),d=Math.max(50,hm.d),L=this.receivedLevel?this.receivedLevel(N.bell.L1,d,.05):N.bell.L1-20*Math.log10(d);
  if(L<bg+N.bell.margin)continue;
  N.stats.heard++;
  if(R.nerve<N.bell.timid){N.stats.hid++;continue;}           // the most timid hear it and keep indoors
  const react=N.bell.react[0]+N.bell.react[1]*(1-R.nerve),at=B.at+d/343+react+d/N.bell.pace;
  const ex=C.exits.length?C.exits[hm.exit%C.exits.length]:{x:1,y:this.map.h/2};
  C.arrivals.push({pid:R.pid,at:r2(at),d,exit:ex.i!=null?ex.i:0,x:ex.x,y:ex.y,row:R,done:false});
 }
 C.arrivals.sort((a     ,b     )=>a.at-b.at||(a.pid<b.pid?-1:1));
};
/* how far his house is from the window, and the way in nearest it (the plan's hearth, K's window and its exits) */
P.coastHomeOf=function(R     ){
 const C=this.coast,pl=this.coastPlace,g=S.coastParishPlan&&C.W.plan?S.coastParishPlan(C.W.plan.seed,C.W.plan.opts||{}):null,h=g&&R.hearth!=null?g.hearths[R.hearth]:null;
 if(!h||!pl||!pl.rect)return{d:300,exit:0};
 const q=pl.rect,hx=h.at[0],hy=h.at[1],cx=clamp(hx,q.x0,q.x1),cy=clamp(hy,q.y0,q.y1);
 let exit=0,bd=Infinity;C.exits.forEach((e     ,i     )=>{const d=Math.hypot(e.x+q.x0-hx,e.y+q.y0-hy);if(d<bd){bd=d;exit=i;}});
 return{d:Math.hypot(hx-cx,hy-cy),exit};
};
P.coastArrive=function(a     ){
 const C=this.coast,team=1-C.team,sq=this.squads&&this.squads.find((s     )=>s.team===team);
 /* (7.0 integration) a man whose time to come in fell before the window opened (the warning was long enough to rouse him
    and walk in) is already with his side at its place; any later comes in by the road nearest his house */
 const H0=this.hold,early=a.at<=C.start+.5&&H0&&H0.G&&team===0,k0=early?(C.early=(C.early|0)+1):0;
 const q0=early&&this.holdPlaceAt?this.holdPlaceAt(H0.G.anchor,8+k0):null;
 const p=q0?{x:q0.x,y:q0.y}:{x:clamp(a.x,1.2,this.map.w-1.2),y:clamp(a.y,1.2,this.map.h-1.2)};
 const u=this.newInfantry(team,'RIFLE',sq?sq.key:team?'RED SIDE':'BLUE SIDE',p);
 const f=S.coastFighter(C.W,a.pid);
 if(S.duelYardArm)S.duelYardArm(this,u,f,7000+C.arrivals.indexOf(a));
 u.coast={pid:a.pid,side:'parish',livery:null,kept:null,standing:null,gentle:!!a.row.gentle,trade:null,yield:null,faith:null,act:null,saw:false,hue:true,arrived:r2(this.time)};
 u.coastLeave=null;
 const pp=this.ensurePerson?this.ensurePerson(u):null;if(pp)pp.name=a.row.name;
 C.rows[a.pid]=a.row;
 /* he comes in to the fight, not to stand at the edge: his station's home (hold.js) is the place, if he holds with the Hold's band */
 const H=this.hold;u.angle=DM().atan2(H.G.anchor.y-u.y,H.G.anchor.x-u.x);u.path=[];u.goal=null;
 /* (the holders' station is the place: one come in at the window's edge walks there, not holds the road he came by) */
 if(team===0)u._hs={t:-1,home:{x:H.G.anchor.x,y:H.G.anchor.y},x:H.G.anchor.x,y:H.G.anchor.y,why:null};
 if(this.rebuildSpatial)this.rebuildSpatial();
 N.stats.arrived++;a.done=true;
 if(this.log)this.log('THE HUE AND CRY',(pp&&pp.name||'A man')+(early?' was roused by the bell and stands with them':' comes in by '+(C.exits[a.exit]&&C.exits[a.exit].road||'the road'))+' with his '+(u.meleeObj||'hands')+', '+Math.round(a.d)+' m from his house.');
};

/* ---- the step: the way out, the yields' acts, the bell, the hue and cry, what each saw -------------------------------- */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 const C=this.coast;
 if(C&&fon()&&!this.result&&!C.out)this.coastStep();
 return r;
};
P.coastStep=function(){
 const C=this.coast,t=this.time;
 /* the bell, each second while it rings: a sound the din and (7.3) the dead read */
 if(C.bell&&t>=C.bell.next&&t<C.bell.until){C.bell.next=t+N.bell.every;if(this.soundEvent)this.soundEvent('bell',C.bell.x,C.bell.y,{L1:N.bell.L1});}
 for(const a of C.arrivals)if(!a.done&&t>=a.at)this.coastArrive(a);
 /* faith taken: the act done, he is the taker's */
 for(const u of this.units){const F=u.coast&&u.coast.faith;if(!F||t<F.until)continue;
  const v=this.entity?this.entity(F.of):null;u.coast.faith=null;
  if(v&&alive(v)&&!v.pw&&up(u)){this.takePrisoner(v,u.team,'surrendered');v.coast.taken={by:u.coast.pid,t:r2(t),faith:true};YN.stats.taken++;
   C.yields.push({pid:v.coast.pid,by:u.coast.pid,t:r2(t),faith:true,worth:S.coastWorth(C.W,u,v)});this.coastDeed('faith',u,v);}}
 /* men gone by the window's edge */
 for(const u of this.units){const L=u.coastLeave;if(!L||L.out!=null||!up(u))continue;const e=C.exits[L.exit];
  if(e&&Math.hypot(u.x-e.x,u.y-e.y)<N.leave.edge){L.out=r2(t);u.lifted=true;u.editorRemoved=true;u.alive=false;u.path=[];u.goal=null;u.intent='Gone by '+e.road;N.stats.out++;
   C.left.push({pid:u.coast.pid,side:u.coast.side,exit:e.road,t:r2(t),since:L.since,saw:u.coast.saw,home:!!L.home});
   /* going home, he takes with him his own down brought to the road out (and the one on his back) */
   if(L.home)for(const v of this.units){if(v.team!==u.team||!v.incapacitated||v.dead||v.pw||v.lifted||!v.coast||Math.hypot(v.x-e.x,v.y-e.y)>5&&v.draggedBy!==u.id)continue;
    v.coastLeave={exit:L.exit,since:r2(t),out:r2(t),home:true,carried:true};v.lifted=true;v.editorRemoved=true;v.draggedBy=null;
    C.left.push({pid:v.coast.pid,side:v.coast.side,exit:e.road,t:r2(t),home:true,carried:true});}
   if(u.dragging!=null)u.dragging=null;
   if(this.log&&!L.home)this.log('THE WAY OUT',(this.ensurePerson?this.ensurePerson(u).name:'A man')+' gets away by '+e.road+'.');}}
 if(t>=C.nextSee){C.nextSee=t+1;this.coastSee();this.coastStandOff();}
 if(FM.parts.leave&&t>=C.nextLeave&&!(C.after&&!C.after.inFight)){C.nextLeave=t+N.leave.every;for(const u of this.units)if(up(u)&&u.coast&&!u.pw)this.coastWeighLeave(u);}
};
/* (7.0 integration) the side that comes, standing off: when none of its men on his feet has been within 15 m of one of
   theirs on his feet for two minutes (EST), it has done what it will do, and goes home by its own road (the raiders on
   G's land stood 200 m off a parish holding its place for twenty minutes, neither closing nor leaving, because nobody of
   either side was near enough to weigh the way out). The holders hold: it is their ground. */
P.coastStandOff=function(){
 const C=this.coast,t=this.time;if(C.after)return;
 if(C.closeAt==null)C.closeAt=C.start;
 const comers=this.units.filter((u     )=>u.team===1&&up(u)&&!gone(u)&&u.coast);
 for(const u of comers){for(const v of this.units)if(v.team!==1&&up(v)&&!gone(v)&&Math.hypot(v.x-u.x,v.y-u.y)<15){C.closeAt=t;return;}}
 if(t-C.closeAt<120||!comers.length)return;
 const H=C.homes[1]||C.home;let n=0;
 for(const u of comers)if(!u.coastLeave){u.coastLeave={exit:H.i!=null?H.i:0,since:r2(t),out:null,run:false,home:true,off:true};n++;}
 if(n&&this.log)this.log('THE OLD COAST',n+' of them have done what they came to do, and go home by '+(H.road||'their road')+'.');
};
/* the livery seen: a man of the parish who has had one of the household within 40 m (EST: a surcoat's colours known at that) */
P.coastSee=function(){
 const C=this.coast;
 for(const u of this.units){if(!up(u)||!u.coast||u.coast.side==='household'||u.coast.saw)continue;
  for(const v of this.units)if(v.team!==u.team&&up(v)&&v.coast&&v.coast.side==='household'&&Math.hypot(v.x-u.x,v.y-u.y)<40){u.coast.saw=true;break;}}
 void C;
};
/* a deed and who saw it (the men of either side on their feet within 30 m: EST, near enough to know who did it) */
P.coastDeed=function(kind     ,a     ,b     ){
 const C=this.coast;if(!C)return;
 const i=C.deeds.length,x=b?b.x:a.x,y=b?b.y:a.y;
 C.deeds.push({i,kind,t:r2(this.time),by:a&&a.coast?a.coast.pid:null,on:b&&b.coast?b.coast.pid:null,x:r2(x),y:r2(y)});
 for(const v of this.units){if(!up(v)||!v.coast||v===a||v===b||Math.hypot(v.x-x,v.y-y)>30)continue;(C.wit[v.coast.pid]||(C.wit[v.coast.pid]=[])).push(i);}
};

/* ---- the way out ------------------------------------------------------------------------------------------------------ */
P.coastWeighLeave=function(u     ){
 const C=this.coast,LV=N.leave,t=this.time;
 if(lying(u)||u._wr&&u._wr.phase||this.gripsOn&&this.gripsOn(u).length||u.arming||u.dragging!=null||u.coast.faith||u.coast.act)return;
 const p=this.ensurePerson?this.ensurePerson(u):null,nerve=clamp(p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5,0,1);
 /* each man by his skill and how near he is: a man five metres off counts half a man at his shoulder (EST: a few strides,
    a couple of seconds), himself in full. (At 1/(.5 + d) eight men bearing down from six metres weighed less than a lone
    villager's own arm, and he stood.) */
 const own=this.cqcSkillOf(u)+.15;let T=0,M=own,dn=Infinity,nf=null;
 for(const v of this.units){if(v===u||!up(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>LV.range)continue;
  const w=(this.cqcSkillOf(v)+.15)/(1+d/5);if(v.team===u.team)M+=w;else{T+=w;if(d<dn){dn=d;nf=v;}}}
 const L=u.coastLeave;
 if(!nf&&!L){
  /* a man left alone on their ground with them in sight (none of his own within 25 m, theirs within 60) goes after the
     rest at a walk: nobody to fight beside, and none of them near enough to weigh. (Raids 2 and 5: the last raiders stood
     20 m from sixteen villagers holding their street, for ten minutes, because none of them came within 15 m.) */
  let mate=false,seen=false;
  for(const v of this.units){if(v===u||!up(v)||gone(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(v.team===u.team){if(d<25){mate=true;break;}}else if(d<60)seen=true;}
  if(mate||!seen)return;
  let ex=null,ed=Infinity;for(const e of C.exits){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<ed){ed=d;ex=e;}}
  if(ex){u.coastLeave={exit:ex.i,since:r2(t),out:null,run:false,alone:true};N.stats.leaving++;}
  return;}
 const blood=u.vitals&&u.vitals.blood!=null?u.vitals.blood:1,hurt=clamp(1-blood,0,1)+.3*clamp(u.fatigue||0,0,1);
 /* his fright, not his effort: the beat that is not the work (heart.js bpmWork) and the fire he is under. meleeFear counts
    four tenths of the work too, and men come running up a causeway in mail were 'frightened' by their own hearts (P2) */
 const fear=u.bpm>0?clamp(Math.max(u.suppression||0,(u.bpm-(u.bpmWork||0)-115)/60),0,1):this.meleeFear?this.meleeFear(u):0,feel=T/(T+M)*(1+hurt)*(1+fear);
 /* the exit he would take: the nearest by the way, counting the men of theirs near the line to it */
 let best=null,bc=Infinity;
 for(const e of C.exits){const d=Math.hypot(e.x-u.x,e.y-u.y);let inWay=0;
  for(const v of this.units){if(v.team===u.team||!up(v))continue;const ax=e.x-u.x,ay=e.y-u.y,l2=ax*ax+ay*ay||1,s=clamp(((v.x-u.x)*ax+(v.y-u.y)*ay)/l2,0,1),q=Math.hypot(u.x+ax*s-v.x,u.y+ay*s-v.y);if(q<4&&s>.05)inWay++;}
  const c=d+12*inWay;if(c<bc){bc=c;best={e,inWay,d};}}
 if(!best)return;
 /* the blow in the back, the less the nearer he is to the way out than they are to him */
 const dd=isFinite(dn)?dn:99,go=clamp(LV.back/(.5+dd),0,1)*clamp(best.d/(best.d+dd),.2,1)+LV.way*best.inWay,stake=(LV.stake[u.coast.hue?'hue':u.coast.side]||.3)*(.5+nerve);
 if(L){
  /* once he has turned he keeps going (the farther he gets the safer he feels, and that is no reason to go back): he turns to
     stand only when every way out has men of theirs in it and standing is no worse than going */
  if(L.home?dn<3:best.inWay>0&&nf&&feel<go+stake-LV.hyst){u.coastLeave=null;N.stats.back++;u.path=[];return;}   // (going home, only one on him turns him)
  if(best.e.i!==L.exit&&best.inWay===0&&C.exits[L.exit]&&Math.hypot(C.exits[L.exit].x-u.x,C.exits[L.exit].y-u.y)>best.d+8)L.exit=best.e.i;
  L.run=feel>go+stake+LV.run||dn<5;return;
 }
 if(feel>go+stake){u.coastLeave={exit:best.e.i,since:r2(t),out:null,run:feel>go+stake+LV.run||dn<5,feel:r2(feel),go:r2(go),stake:r2(stake)};N.stats.leaving++;}
};
/* his thinking while he goes, takes faith or (coast-after.js) does an act after the fight */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const C=this.coast;
 if(!C||!fon()||!u||!u.coast||!up(u))return baseThink.apply(this,arguments);
 if(u.coast.faith){const v=this.entity?this.entity(u.coast.faith.of):null;u.path=[];u.goal=null;if(v)u.angle=DM().atan2(v.y-u.y,v.x-u.x);u.intent='Taking his faith';return;}
 const L=u.coastLeave;
 if(L&&L.out==null){const e=C.exits[L.exit];if(!e)return baseThink.apply(this,arguments);
  if(!u._coRoute||this.time-(u._coRoute.t||0)>2||!u.path||!u.path.length){
   const route=this.pathTo?this.pathTo(u,{x:e.x,y:e.y}):null;u.path=route&&route.length?route:[{x:e.x,y:e.y}];u._coRoute={t:this.time};}
  u.goal={x:e.x,y:e.y};u.slotPace=L.run?'run':'walk';u.posture='stand';
  u.intent=L.home?'Home by '+e.road:L.run?'Getting away by '+e.road+', running':'Getting away by '+e.road;return;}
 if(this.coastAct&&u.coast.act&&this.coastAct(u))return;
 return baseThink.apply(this,arguments);
};

/* ---- no company break-off in a coast fight ---------------------------------------------------------------------------- */
const baseBreak=P.checkBreakOff;
if(baseBreak)P.checkBreakOff=function(){if(this.coast&&fon()&&FM.parts.break)return;return baseBreak.apply(this,arguments);};
/* ...nor the company's posture (reorganisation.js's updatePosture: one army's believed strength against another's, a
   commander's reading). It told the raiders at 39 % to give ground before a blow, and they stood 70 m off for fifteen
   minutes (raid seed 5). Here each man's weighing (the way out) answers it; drills.js keeps its drills out the same way. */
const basePosture=P.updatePosture;
if(basePosture)P.updatePosture=function(){if(this.coast&&fon()&&FM.parts.break){this.forcePosture=['NORMAL','NORMAL'];return;}return basePosture.apply(this,arguments);};

/* ---- the sides' plans ------------------------------------------------------------------------------------------------ */
(S.missionHooks??=[]).push(function(           team     ){
 const C=this.coast;
 if(!C||!fon()||!FM.parts.plan||this.scenario!=='duel')return null;
 const comes=team!==0;           // the Hold's band (team 0) holds its place; the other side comes on
 return{type:'CUSTOM',press:{ordered:false},reason:comes?'They come on':'They hold',plan(           team     ,free     ,picture     ,tasks     ,why     ){
  const q=free[0];if(!q)return;
  const G=this.hold.G;
  /* after the fight the victors hold together where they are (their acts and the road home are coast-after.js's); a
     victor does not go after the hue and cry, he meets what comes at him */
  if(C.after&&C.after.win===team){const L=this.units.filter((u     )=>u.team===team&&u.alive&&!u.incapacitated&&!u.editorRemoved),n=Math.max(1,L.length);
   tasks[q.key]=S._newTask('DEFEND',{x:L.reduce((a     ,u     )=>a+u.x,0)/n,y:L.reduce((a     ,u     )=>a+u.y,0)/n},{reason:'The fight is over: holding together'});why.push('After');return;}
  if(!comes){tasks[q.key]=S._newTask('DEFEND',{x:G.anchor.x,y:G.anchor.y},{face:{x:G.anchor.x+G.front.x*10,y:G.anchor.y+G.front.y*10},reason:'Holding their place'});why.push('Holding');return;}
  const seen=picture.filter((r     )=>r.id!=null&&this.time-r.time<25).sort((a     ,b     )=>b.time-a.time)[0];
  const at=seen?{x:seen.x,y:seen.y}:{x:G.anchor.x,y:G.anchor.y};
  /* one rush the whole way in (ai-section.js's raid form): short rushes with a team down and firing are for men with
     something to fire, and bills going nine metres at a time against a wall corner stood 70 m off (raid seed 5) */
  tasks[q.key]=S._newTask('ATTACK',at,{goNow:true,...(N.rush?{rushLeg:N.rush.leg,rushTime:N.rush.time}:{}),label:seen?'them':'the place',reason:seen?'Go for them: last seen '+Math.round(this.time-seen.time)+' s ago':'To the place'});
  why.push(seen?'Going for them':'Going in');
 }};
});

/* ---- the end of the fight: by men -------------------------------------------------------------------------------------- */
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 const C=this.coast;
 if(!C||!fon())return baseResolve.apply(this,arguments);
 if(this.result||C.out)return;
 /* in the fight: on his feet in the window, or (lame or broken) with one of them within reach of him (a lame man nobody
    comes to is out of it: the holders stood 28 m from the last of a raid's men, broken-legged, for ten minutes). In the field
    after only a man on his feet makes it a fight again: a victor kneeling to take a lame man made it one every two seconds. */
 const inIt=(u     )=>{if(!up(u)||gone(u))return false;if(!unfit(u))return true;if(C.after)return false;for(const v of this.units)if(v.team!==u.team&&up(v)&&!unfit(v)&&Math.hypot(v.x-u.x,v.y-u.y)<2.5)return true;return false;};
 const outOf=(t     )=>!this.units.some((u     )=>u.team===t&&inIt(u));
 const o0=outOf(0),o1=outOf(1),t=this.time;
 if(C.after){if(this.coastAfterStep)this.coastAfterStep(o0,o1);return;}
 if(o0&&o1){this.coastEnd('DRAW','Nobody is left on his feet in the window.');return;}
 if(o0||o1){const win=o0?1:0;
  if(this.coastAfterBegin&&this.coastAfterBegin(win))return;
  this.coastEnd(win===0?'VICTORY':'DEFEAT',this.coastEndWords(win));return;}
 if(t-C.start>=N.cap)this.coastEnd('DRAW','The safety cap: '+Math.round(N.cap/60)+' minutes and neither side gone.');
};
P.coastEndWords=function(win     ){
 const C=this.coast,mine=win===C.team,L=this.units.filter((u     )=>u.team!==win);
 const gave=L.filter((u     )=>u.pw).length,left=L.filter(gone).length,down=L.filter((u     )=>!u.pw&&!gone(u)&&!u.dead&&u.incapacitated).length,dead=L.filter((u     )=>!u.pw&&!gone(u)&&u.dead).length;
 return(mine?'The household has the field: of theirs ':'The household is beaten: of the household ')+([dead&&dead+' dead',down&&down+' down',gave&&gave+' taken',left&&left+' got away'].filter(Boolean).join(', ')||'none down')+'.';
};
P.coastEnd=function(result     ,why     ){
 /* the result is the household's (the yard's is Blue's, team 0): VICTORY when the household has the field */
 const C=this.coast;if(C.team===1&&result!=='DRAW')result=result==='VICTORY'?'DEFEAT':'VICTORY';
 this.result=result;this.endReason=why;C.out={t:r2(this.time),result};
 if(this.hold)this.hold.over={t:this.time};
 if(this.log)this.log('THE OLD COAST',why);
};

/* ---- VISORS DOWN WHEN CLOSE: a weight on harness-body.js's own weighing ------------------------------------------------- */
/* The order adds to the harm he expects with his visor up while one of them is close (EST 8 m: two strides and a lunge),
   kept as far as his nerve lets him: a steady man keeps it, a frightened novice with his breath going lets it go (it
   weighs against the breath the closed visor costs him, as harness-body.js weighs it). No die. */
const VN=FM.n.visor={close:8,w:.3};
const baseVisor=P.visorWeigh;
if(baseVisor)P.visorWeigh=function(u     ){
 const w=baseVisor.apply(this,arguments);
 const C=this.coast,o=u&&u.coast&&u.coast.standing;
 if(!C||!fon()||!w||!o||!o.visors)return w;
 let near=false;for(const v of this.units){if(v.team===u.team||!up(v))continue;if(Math.hypot(v.x-u.x,v.y-u.y)<VN.close){near=true;break;}}
 if(!near)return w;
 const p=this.ensurePerson?this.ensurePerson(u):null,nerve=clamp(p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5,0,1);
 const fear=this.meleeFear?clamp(this.meleeFear(u),0,1):0,kept=clamp(.4+.6*nerve-.5*fear,0,1);
 w.open+=VN.w*kept;w.order=r2(VN.w*kept);
 return w;
};

/* ---- the yield --------------------------------------------------------------------------------------------------------- */
const baseSurrender=P.resolveSurrender;
if(baseSurrender)P.resolveSurrender=function(){
 if(!this.coast||!yon())return baseSurrender.apply(this,arguments);
 const C=this.coast;if(this.time<C.nextYield)return;C.nextYield=this.time+YN.every;
 for(const u of this.units)if(alive(u)&&u.coast&&!u.pw&&!gone(u))this.coastYieldWeigh(u);
};
/* does he reckon he dies if he fights on: and as what */
P.coastBeaten=function(u     ){
 if(u._wr&&u._wr.phase==='under')return'point';
 let foes=0,mates=0,over=false;
 for(const v of this.units){if(v===u||!up(v)||gone(v))continue;const d=Math.hypot(v.x-u.x,v.y-u.y);
  if(v.team!==u.team){if(d<4)foes++;if(d<YN.point)over=true;}else if(d<6)mates++;}
 if((u.incapacitated||lying(u))&&over)return'down';
 if(this.gripsOn&&this.gripsOn(u).some((g     )=>g&&g.held===u.id)&&(u.fatigue||0)>=YN.spent)return'held';
 if(foes>=YN.alone&&!mates)return'alone';
 return null;
};
/* does he believe these men take prisoners: the captors' side as he sees it */
P.coastQuarter=function(u     ){
 const C=this.coast;
 if(!YM.parts.belief)return true;
 /* the garrison's livery takes ransoms, unless its men killed men who had yielded in this parish (R's W.noQuarter) */
 if(u.coast.side!=='household')return!(C.W&&C.W.noQuarter);
 /* against the household: villagers take nobody; the manor's men take a man when a gentleman of theirs is there to take him */
 for(const v of this.units)if(v.team!==u.team&&up(v)&&v.coast&&v.coast.gentle&&Math.hypot(v.x-u.x,v.y-u.y)<20)return true;
 return false;
};
P.coastSelfWorth=function(u     ){
 const C=this.coast;
 if(u.coast.kept)return YN.trade[u.coast.trade]||3;
 return u.coast.pid!=null?S.coastRaise(C.W,u.coast.pid):0;   // (7.0.1: row 0 is a man too)
};
P.coastYieldWeigh=function(u     ){
 const C=this.coast,t=this.time,Y=u.coast.yield;
 if(Y&&(Y.heard||t<Y.next))return;
 if(u.coast.side==='household'&&!(u.coast.standing&&u.coast.standing.yield))return;
 const why=this.coastBeaten(u);if(!why)return;
 if(!this.coastQuarter(u)){if(!u.coast.nq){u.coast.nq=1;YN.stats.noQuarter++;}return;}
 if(YM.parts.belief&&this.coastSelfWorth(u)<YN.worthMin){if(!u.coast.poor){u.coast.poor=1;YN.stats.poor++;}return;}
 /* the shout: his breath and his visor */
 const visor=!!(u.harness&&u.harness.visor&&!u.harness.visorUp),L1=YN.shout[1]-(YN.shout[1]-YN.shout[0])*clamp(u.fatigue||0,0,1)-(visor?YN.visor:0);
 if(this.soundEvent)this.soundEvent('shout',u.x,u.y,{L1,by:u.id});
 YN.stats.tried++;
 const hear=[];let best=null,bd=Infinity,dinAt=null;
 for(const v of this.units){if(v.team===u.team||!up(v)||gone(v)||!v.coast)continue;const d=Math.hypot(v.x-u.x,v.y-u.y);if(d>YN.reach)continue;
  const rec=this.receivedLevel?this.receivedLevel(L1,d,0):L1-20*Math.log10(Math.max(1,d)),din=this.coastDinAt(v,u),ok=!YM.parts.sound?d<3:rec-din>=YN.margin;
  if(d<bd){bd=d;dinAt={rec:r2(rec),din:r2(din)};}
  if(ok){hear.push(v.coast.pid);if(!best||d<Math.hypot(best.x-u.x,best.y-u.y))best=v;}}
 const rec={pid:u.coast.pid,side:u.coast.side,t:r2(t),why,L1:r2(L1),heard:hear.length,by:best?best.coast.pid:null,near:dinAt};
 (C.tried||(C.tried=[])).push(rec);
 if(!best){YN.stats.unheard++;u.coast.yield={at:r2(t),heard:false,next:t+YN.again,tries:((Y&&Y.tries)|0)+1};
  if(this.log&&!(Y&&Y.tries))this.log('THE YIELD',(this.ensurePerson?this.ensurePerson(u).name:'A man')+' shouts his yield and nobody hears it.');return;}
 YN.stats.heard++;
 const faith=YM.parts.faith&&(best.coast.side!=='household'||best.coast.standing&&best.coast.standing.faith);
 u.coast.yield={at:r2(t),heard:true,by:best.coast.pid,next:Infinity};
 const nm=(x     )=>this.ensurePerson?this.ensurePerson(x).name:'a man';
 if(faith&&!best.coast.faith&&!best.coastLeave){best.coast.faith={of:u.id,until:t+YN.faith};YN.stats.faith++;
  u.path=[];u.goal=null;u.intent='Yielding: his right gauntlet held out to '+nm(best);
  if(this.log)this.log('THE YIELD',nm(u)+' yields to '+nm(best)+', who takes his faith.');return;}
 /* nobody stops for faith: he is out of it, and whoever's comes */
 this.takePrisoner(u,best.team,'surrendered');u.coast.taken={by:null,t:r2(t),faith:false};YN.stats.taken++;
 C.yields.push({pid:u.coast.pid,by:null,t:r2(t),faith:false,worth:S.coastWorth(C.W,best,u)});
 if(this.log)this.log('THE YIELD',nm(u)+' yields; '+nm(best)+' goes on to the next man.');
};
/* the din where he stands: the day's background, what the yard voiced near him in the last second (blows, falls, struggles,
   shouts), the clatter of harness on the move near him, the bell; the yielder's own shout is not his din */
P.coastDinAt=function(h     ,yielder     ){
 const C=this.coast,t=this.time,Ls=[this.coastQuiet()];
 for(const e of C.din){if(t-e.t>YN.din||yielder&&e.by===yielder.id)continue;const d=Math.hypot(e.x-h.x,e.y-h.y);if(d>40)continue;Ls.push(this.receivedLevel?this.receivedLevel(e.L1,d,0):e.L1-20*Math.log10(Math.max(1,d)));}
 for(const v of this.units){if(v===yielder||!up(v)||!v.harness||!(v._speed>.4||v.path&&v.path.length))continue;const L=YN.clatter[v.harness.key];if(!L)continue;
  const d=Math.max(.5,Math.hypot(v.x-h.x,v.y-h.y));if(d<10)Ls.push(L-20*Math.log10(Math.max(1,d)));}
 if(C.bell&&t>=C.bell.at&&t<C.bell.until)Ls.push(this.receivedLevel?this.receivedLevel(N.bell.L1,Math.hypot(C.bell.x-h.x,C.bell.y-h.y),0):60);
 return S.soundSum?S.soundSum(Ls):Math.max(...Ls);
};
/* what the yard voices, kept a moment for the din (sound-level.js's one door for sounds) */
const baseSound=P.soundEvent;
if(baseSound)P.soundEvent=function(kind     ,x     ,y     ,opts     ){
 const r=baseSound.apply(this,arguments);
 const C=this.coast;
 if(C&&opts&&opts.L1>0&&kind!=='bell'){C.din.push({x,y,t:this.time,L1:+opts.L1,by:opts.by!=null?opts.by:null,kind});if(C.din.length>240)C.din.splice(0,C.din.length-200);}
 return r;
};
/* deeds: a man killed, a man thrown, from the yard's own events */
const baseEvent=P.meleeEvent;
P.meleeEvent=function(ev     ){
 const r=baseEvent?baseEvent.apply(this,arguments):undefined;
 if(this.coast&&ev&&fon()){
  if(ev.kind==='contact'&&ev.out==='killed'||ev.kind==='throw'&&ev.out==='thrown'){const a=this.entity?this.entity(ev.a):null,b=this.entity?this.entity(ev.b):null;
   if(a&&b&&a.coast&&b.coast)this.coastDeed(ev.kind==='throw'?'throw':'kill',a,b);}
 }
 return r;
};

/* ---- the outcome ------------------------------------------------------------------------------------------------------- */
/* (wounds.js: a man down has alive false and incapacitated true; a man killed, dead true) */
/* (7.0.1) dead before yielded: a man taken down in the field after who bled out in their hands is dead, not a prisoner to
   be ransomed (his people were asked for, and paid, a ransom for his body); and the register's row 0 is a man (he was
   left out of the outcome, his death unrecorded) */
const stateOf=(u     )=>u.dead?'dead':u.pw?'yielded':gone(u)?(u.coastLeave.home?'home':'left'):u.incapacitated||lame(u)?'down':alive(u)?'up':'dead';
P.coastOutcome=function(){
 const C=this.coast;if(!C)return null;
 const men     ={},foes     ={},down=[];
 for(const u of this.units){if(!u.coast||u.coast.pid==null)continue;const s=stateOf(u);
  if(u.coast.side==='household')men[u.coast.pid]={state:s,wounds:(u.wounds||[]).filter((w     )=>!w.old).map((w     )=>({region:w.region,severity:r2(w.severity||0),cause:w.cause||null})),
   harness:S.harnessRecordOf?S.harnessRecordOf(u):null,carry:u.carry||null,leave:u.coastLeave||null};
  else foes[u.coast.pid]={state:s,side:u.coast.side,taken:u.coast.taken||null,hue:!!u.coast.hue};
  if(s==='down')down.push({pid:u.coast.pid,side:u.coast.side});}
 const A=C.after;
 return{result:this.result||null,at:C.out?C.out.t:r2(this.time),kind:C.kind,team:C.team,men,foes,yielded:C.yields.slice(),down,left:C.left.slice(),items:C.items.slice(),
  witnesses:Object.keys(C.wit).map(pid=>({pid,saw:C.wit[pid].map((i     )=>C.deeds[i])})),deeds:C.deeds.slice(),yields:(C.tried||[]).slice(),
  after:A?{at:A.at,win:A.win,ended:A.ended,again:A.again,taken:A.taken.slice(),tended:A.tended.slice(),left:A.leftDown.slice(),stripped:A.stripped,why:A.why||null}:null,
  arrivals:C.arrivals.map((a     )=>({pid:a.pid,at:a.at,d:a.d,came:a.done}))};
};
})(typeof globalThis!=='undefined'?globalThis:this);
