/* GENERATED from src/household.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Household (6.7; the medieval brief MEDIEVAL.md §2, stage S2). Under S.householdModel with S.meleeModel. The
   people you keep, what they practise, the trials they are put through, and the record that makes a knight. Nothing here
   fights: every fight and every sparring bout is the duel yard's or the Hold's (duel-yard.js, hold.js), the same
   simulation as everywhere else, and this file sets them up, reads them back and keeps the book.

   A MAN IS HIS PRACTICE (melee M1c). Each man's close-combat skill is no longer a prior for who he is: it is a record of the
   hours he has put in at each kind of fighting (the sword and dagger, the staff weapons, the spear, wrestling, blows,
   reading a man, fighting in harness), counted as good practice, and the skill is read off that record through one
   learning curve (the power law of practice: fast at first, slower and slower towards mastery; Newell & Rosenbloom 1981,
   the shape; the hours EST). What he did before he came (a ploughman's wrestling at the fairs, a squire's years at the
   pell, a routier's war) is hours on the same record. So a man's skill is literally what he has done, and it moves only
   when he does something. P.cqcSkillOf reads it for a kept man by what is in his hands now: a man who drops his poleaxe and
   draws his rondel fights with what he knows of the dagger.

   THE WEEK. A man in training spends it at the pell, at paired drills, sparring and wrestling (about fifteen hours: two or
   three a day, EST). None of it is a roll:
   - the pell: his own blows, from his own body and weapon (melee-arms.js meleeDerive: how long each takes and how hard it
     lands), as many as fit the hours with a breath between; how cleanly the edge comes on is his skill's spread of edge
     alignment (the contact engine's), and a blow teaches him most when it could go either way (4p(1-p)), so the pell
     teaches a novice a great deal and a master almost nothing: its own ceiling, not one written in;
   - paired drills: his partner feeds blows from his own body and weapon; whether he answers each in time is the read of
     melee-men.js (his anticipation, the blow's telegraph, his reaction, the choice); fed at the edge of what he can answer
     he learns most, and a skilled feeder can slow and vary his feeding to keep him there, which a clumsy one cannot: so a
     better partner teaches more, from the model, not from a bonus;
   - sparring (wasters, or blunt steel feders) and wrestling: fought out in the full simulation, a bout each week, in the
     duel yard: the exchanges he threw and faced, what landed, what he answered, what he was taught by being hit, his grip
     changed against harness, a bind. Each man pulls his blows by what he can control (a trained man takes most of the
     power out; a novice hits harder than he means), so the wounds are fewer than a fight's, and the wounds are his. With
     feders at full intent, more is learnt and more is broken.
   A partner's habits pass to the man he trains with, the more the better he is: which lines he cuts on and how readily he
   thrusts, read by the line choice (melee-men.js meleeLineFor) and the weighing of cut against thrust (melee-steel.js).
   Wounds heal over weeks; a bad one leaves something the body carries (a weak hand is less grip, a limp an old wound on
   the leg). Training keeps a man's wind up; rest and wounds let it fall.

   TRIALS, all in the full simulation and all watchable: the lists (a ladder of real opponents, from a farm lad to a
   master, with blunts or sharps), the mêlée (a side of the household against a band), the gauntlet (one man against
   several, each stepping in as the last goes down, his breath and wounds carried), and the gap (the household holds the
   castle gate or the causeway against the dead for a number of waves: the Hold). Death is permanent: a man killed, or
   whose wound was mortal by the period's surgery, or whose skin the dead broke, is gone.

   KNIGHTHOOD is earned, never bought: renown from his own deeds as measured in play (the lists won, à outrance above all;
   opponents in a gauntlet; waves held at the gate; companions saved from under the dead), at least one fight to the death
   won, and the skill to match. The bar is high. The reward is the title, his own harness made to his measure, and his arms.

   THE CONTRACT
   S.householdModel = {on, n}; S.householdTrades, S.householdRungs, S.householdSchools, S.householdComps
   S.householdNew({seed, name}) -> H                    a new household (plain JSON: saved, exported, loaded as it is)
   S.householdSave(H) -> string; S.householdLoad(str) -> H | throws
   S.householdSkill(X, talent) -> 0..1                  the learning curve
   S.householdMarket(H) -> [person]                     this week's market (kept on H.market)
   S.householdHire(H, id) / S.householdDismiss(H, id)
   S.householdWeekJobs(H) -> [job]; job.run() -> result; S.householdWeekEnd(H, results) -> report   a week of training
   S.householdWeek(H) -> report                         the same, all at once (node, tests)
   S.householdTrialSettings(H, trial) -> S.settings     trial {kind 'lists'|'melee'|'gauntlet'|'gap', men [ids], rung,
                                                        arms 'blunts'|'sharps', n, waves, place, seed}
   P.householdOutcome() -> {result, men [...], foes [...]}   read at the end of a trial
   S.householdTrialApply(H, trial, outcome) -> report   the record, wounds, deaths, deeds, renown, knighthood
   S.settings.household = {kind, ...}                   a household fight (setup: the kept men made themselves)
   u.kept = person id; p.cqcRec (his skill is his record's); p.habits {lines {down, diag, flat, up}, thrust} */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const MM=S.meleeModel||(S.meleeModel={on:true});
const HH=S.householdModel||(S.householdModel={on:true});
/* (with every melee switch, in the living group too: test-hands-0 holds the two lists to each other) */
for(const L of [S.meleeSwitches,S.livingSwitches||(S.livingSwitches=[])])if(L&&!L.includes('householdModel'))L.push('householdModel');
const on=()=>MM.on===true&&HH.on===true;
const SALT=0x484f5553,VERSION=1;
const D=()=>root.CinderDMath;
const pw=(a     ,b     )=>a<=0?0:D().exp(b*D().ln(a));
const r2=(x     )=>Math.round(x*100)/100;
function erf(x     ){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);
 return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*D().exp(-x*x));}
const Phi=(x     )=>.5*(1+erf(x/Math.SQRT2));
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const up=(u     )=>alive(u)&&!u.incapacitated;

/* ---- the numbers (EST unless cited) ------------------------------------------------------------------------------- */
const N=HH.n=Object.assign(HH.n||{},{
 cap:8,
 /* skill = 1 - (1 - s0)(1 + X/X0)^-beta, X his hours of good practice: 60 h about a brawler's .25, 150 h a year of combatives
    (.4), 1,100 h a squire's years (.73), 10,000 h a master's (.92) */
 learn:{s0:.05,X0:120,beta:.55,top:.97,decay:.002},
 week:{pell:4,drill:6,spar:3,wrestle:2,sample:30},     // h a week at each; s of each sparring bout fought out in full
 pell:{duty:.5,recover:1.1,flat:.3,sd:[.37,.04],value:.55,floor:.08},  // a rep and a breath; the edge's alignment (rad)
 drill:{pace:1.6,tele:[.6,.5],value:.8,feeder:.2,aim:.65,adapt:[.3,.5],realism:[.4,.6]},   // fed at drill pace (EST: blows take 1.6 times as long)
 spar:{value:1.6,perMin:10,gap:[.55,1.4,.15,1.3],control:[.8,.18],feders:.5,touch:{head:12,F:1500},
  halt:{brain:.1,chest:.25,abdomen:.25,arms:.3,legs:.3},judges:{brain:.25,chest:.4,abdomen:.4,arms:.45,legs:.45},
  weigh:{thrownMiss:1.2,thrownLanded:.8,faced:1,taken:1.3,answered:1,grip:2,bind:1.5,grapple:1.5}},
 fight:{perEx:.08,value:2},
 wrestle:{pull:300,lev:[.6,.8],feet:.45,sd:[60,40],every:20,value:1.4},   // N (EST: 250-350 N, grapple.js), his footing, s a try
 habit:{rate:.02},
 heal:{weeks:14,lasting:.6,keep:.4,grip:.6},
 cond:{min:.9,max:1.15,gain:.012,loss:.02},
 pay:{stipend:25,start:200,prize:{lists:4,outrance:10,wave:15,melee:30}},
 knight:{renown:100,skill:.7,reading:.6},
 worth:{lists:.25,outrance:.5,beaten:.25,gauntletAll:10,wave:3,deadDown:.5,saved:8,melee:6,meleeDown:3},
 market:{n:5}
});
const COMPS=S.householdComps=['edged','stick','bayonet','grappling','strikes','reading','harness'];
const COMP_LABEL={edged:'Sword and dagger',stick:'Staff weapons',bayonet:'Spear',grappling:'Wrestling',strikes:'Blows',reading:'Reading a man',harness:'Fighting in harness'};
S.householdCompLabel=COMP_LABEL;

/* the people of c. 1400 (D3): men of England as their bones measure them (Towton's dead, 1461: mean 171.6 cm, Boylston,
   Knüsel, Roberts & Dawson 2000; the spread and BMI EST, leaner than today) */
if(S.bodyPopulations&&!S.bodyPopulations.eng1400)S.bodyPopulations.eng1400={label:'England, c. 1400 (Towton; skeletal studies, EST)',M:{h:[171.6,6.2],bmi:[22.6,.1]},hBand:[150,196],bmiBand:[17.5,32],age:[15,55],train:.6};

/* ---- the schools: the habits a teacher passes on (EST, from the manuals' emphasis) ------------------------------------
   lines: what is added to his weighing of each line (melee-men.js meleeLineFor), thrust: how much more readily he thrusts
   when cut and thrust are both open (melee-steel.js) */
const SCHOOLS     =S.householdSchools={
 none:{label:'Self-taught',lines:{down:0,diag:0,flat:0,up:0},thrust:0},
 german:{label:'The German art (Liechtenauer\'s)',lines:{down:.25,diag:.35,flat:-.1,up:-.15},thrust:.05,
  note:'cuts from above, the strong diagonal, winding in the bind'},
 italian:{label:'The Italian art (Fiore\'s)',lines:{down:.15,diag:.2,flat:0,up:-.05},thrust:.3,
  note:'the thrust above the cut, the guards, the grapple close in'},
 english:{label:'The English way (sword and buckler, the bill)',lines:{down:-.05,diag:.25,flat:.2,up:.1},thrust:.1,
  note:'the long cut and the quick return, the buckler\'s cover'}
};

/* ---- trades: what a man was before he came, as hours of practice and what he owns (EST) --------------------------- */
const TRADES     =S.householdTrades={
 ploughman:{label:'Ploughman',w:22,age:[17,34],nerve:.35,wage:2,hours:{strikes:20,grappling:60,stick:40},kit:{weapon:'staff'},school:'none',
  past:['Ploughed his father\'s strips at {place}.','Wrestled at {fair} for a ram, and lost his front teeth.','Broke heads at quarterstaff on the green on feast days.','Has never held a sword.']},
 smith:{label:'Smith\'s son',w:8,age:[17,30],nerve:.45,wage:2,hours:{strikes:40,grappling:45,stick:30},kit:{weapon:'warhammer'},school:'none',body:'strong',
  past:['Swung his father\'s hammer at {place} from the age of ten.','Strong in the arm, slow on his feet.','Fought in the alehouse more than once.']},
 poacher:{label:'Poacher',w:8,age:[18,36],nerve:.5,wage:2,hours:{edged:50,stick:70,reading:60,grappling:30},kit:{weapon:'messer'},school:'none',
  past:['Took deer in the {lord}\'s chase at {place} and was never caught.','Quiet, patient, quick with a knife.','Fought two keepers in the dark and walked away.']},
 apprentice:{label:'Apprentice',w:12,age:[16,24],nerve:.35,wage:2,hours:{strikes:30,edged:20,stick:20,reading:20},kit:{weapon:'messer'},school:'none',
  past:['Ran from a {craft}\'s indenture at {place}.','Brawled with the other apprentices in the lanes.','Has watched the fencing masters at the fair.']},
 militia:{label:'Watchman',w:14,age:[20,45],nerve:.45,wage:3,hours:{stick:120,bayonet:150,reading:50,grappling:30},kit:{weapon:'spear',harness:'jack'},school:'none',
  past:['Kept the watch at {town} gate for {years} years.','Drilled with the spear on Sundays at the butts.','Saw the dead come over the {town} fields once, and stood.']},
 archer:{label:'Archer',w:12,age:[19,38],nerve:.55,wage:4,hours:{edged:160,strikes:60,grappling:70,reading:90,stick:20},kit:{weapon:'armingsword',shield:'buckler',harness:'jack'},school:'english',
  past:['Drew a bow in the {lord}\'s retinue {war}.','Fought hand to hand when the arrows ran out.','Learnt sword and buckler from the old men at {place}.']},
 fencer:{label:'Fencing-school burgher',w:6,age:[20,40],nerve:.45,wage:4,hours:{edged:500,reading:450,grappling:250,stick:120},kit:{weapon:'longsword'},school:'german',
  past:['A {craft} of {town} who fenced at the Marxbrüder\'s school for {years} years.','Won a purse at the {town} fencing day.','Has never fought in earnest.']},
 squire:{label:'Squire',w:6,age:[17,24],nerve:.55,wage:5,hours:{edged:1100,grappling:700,stick:600,bayonet:350,reading:800,harness:450,strikes:200},kit:{weapon:'longsword',harness:'mail',sidearm:'rondel'},school:'italian',
  past:['A younger son of a house at {place}, trained from boyhood to be a knight.','His father could not pay for his harness.','Served {lord} at table and in the lists.']},
 manatarms:{label:'Man-at-arms',w:6,age:[24,42],nerve:.65,wage:7,hours:{edged:1300,stick:1300,bayonet:700,grappling:800,reading:1300,harness:900,strikes:300},kit:{weapon:'poleaxe',harness:'transitional',sidearm:'rondel'},school:'german',
  past:['Fought on foot {war}.','Has killed men with the poleaxe and lost friends to it.','Left {lord}\'s service when the pay stopped.']},
 routier:{label:'Routier (free company)',w:4,age:[26,45],nerve:.75,wage:8,hours:{edged:1600,stick:900,bayonet:500,grappling:1100,reading:1500,harness:500,strikes:500},kit:{weapon:'armingsword',shield:'heater',harness:'mail',sidearm:'rondel'},school:'english',
  past:['Rode with the free companies {war}.','Has burnt villages and will not talk of it.','Fights dirty and lives.']},
 master:{label:'Master-at-arms',w:2,age:[34,55],nerve:.7,wage:15,hours:{edged:9000,stick:5000,bayonet:2500,grappling:7000,reading:9000,harness:3500,strikes:900},kit:{weapon:'longsword',harness:'mail',sidearm:'rondel'},school:'any',
  past:['Taught the art at {town} for {years} years.','Holds the master\'s licence of his school.','Teaches for pay; fights only when he must.']},
 /* not in the market: the lists' own */
 knight:{label:'Knight',w:0,age:[24,45],nerve:.75,wage:20,hours:{edged:2600,grappling:1700,stick:1900,bayonet:800,reading:2300,harness:2200,strikes:300},kit:{weapon:'longsword',harness:'plate',sidearm:'rondel'},school:'any',
  past:['A knight of {place}, dubbed {war}.','Has fought in the lists a dozen times.']}
};
/* the lists' ladder: rung 1 a farm lad with a staff, rung 10 a master; each rung a real person of that trade */
const RUNGS=S.householdRungs=[null,
 {trade:'ploughman',label:'A farm lad'},{trade:'apprentice',label:'An apprentice'},{trade:'militia',label:'A watchman'},
 {trade:'archer',label:'An archer'},{trade:'fencer',label:'A fencing-school man'},{trade:'squire',label:'A squire'},
 {trade:'manatarms',label:'A man-at-arms'},{trade:'routier',label:'A routier'},{trade:'knight',label:'A knight'},{trade:'master',label:'A master'}];
/* the masters at the top of the ladder (FICTION: men of the world, not of history) */
const MASTERS=[{name:'Master Conrad Lew of Augsburg',school:'german',weapon:'longsword'},{name:'Master Bartolo Scarpa of Udine',school:'italian',weapon:'poleaxe'},
 {name:'Sir Walter Ashdown of Tonbridge',school:'english',weapon:'longsword'}];

const FIRST=['John','William','Thomas','Richard','Robert','Henry','Walter','Roger','Hugh','Nicholas','Geoffrey','Simon','Adam','Ralph','Peter','Stephen',
 'Gilbert','Philip','Alan','Edmund','Laurence','Matthew','Reynold','Humphrey','Gervase','Osbert','Piers','Jankin','Wat','Hob','Dickon','Miles','Giles','Ellis','Benet','Ranulf'];
const LAST=['Smith','Fletcher','Ward','Wright','Mason','Carter','Tanner','Thatcher','Webb','Baker','Cooper','Shepherd','Fowler','Turner','Fuller','Hayward',
 'Reeve','Bowyer','Marshal','Ashby','Thornton','Kirkby','Holme','Bradley','Wickham','Melton','Sutton','Langley','Hatfield','Norton','Oakham','Cleeve',
 'Selby','Marston','Brook','Atwood','Underhill','Lowe','Read','Pike','Scrope','Venables','Mallory','Kemp','Tolle','Hogge'];
const PLACES=['Ashby','Thornton','Kirkby','Holme','Bradley','Wickham','Melton','Sutton','Burton','Langley','Hatfield','Stoke','Norton','Repton','Oakham','Cleeve','Selby','Marston'];
const TOWNS=['Lincoln','Coventry','Nottingham','Shrewsbury','Ludlow','Bristol','York','Chester','Leicester','Norwich'];
const WARS=['in Normandy','at the siege of Rouen','in the Scottish March','in Gascony','with the free companies in Lombardy','in the Welsh rising','at sea off Sluys'];
const FAIRS=['Stourbridge fair','the Whitsun ales','Bartholomew fair','the hiring fair'];
const CRAFTS=['cutler','saddler','cordwainer','weaver','chandler','cooper'];
const LORDS=['the earl','Lord Ferrers','the abbot','the bishop','Sir Ralph'];

/* ---- dice: the household's own (its people, its market, its opponents), never a battle's --------------------------- */
const dice=(H     ,a     ,b     )=>S.livingDice((H.seed>>>0)^SALT,a|0,b|0);
function pick(L     ,r     ){return L[Math.min(L.length-1,Math.floor(r*L.length))];}

/* ---- the learning curve --------------------------------------------------------------------------------------------- */
S.householdSkill=function(X     ,talent     ){
 const L=N.learn,x=Math.max(0,+X||0)*(talent||1);
 return clamp(1-(1-L.s0)*pw(1+x/L.X0,-L.beta),0,L.top);
};
function skillsOf(m     ){const o     ={};for(const c of COMPS)o[c]=r2(S.householdSkill((m.X&&m.X[c])||0,m.talent));return o;}
/* Harness 6.8: his harness is a record (harness.js S.harnessRecordOf): which harness, to whose measure, and what has been
   done to it (dents, holes, broken rings, cut straps, pieces lost), carried from one fight to the next until the armourer
   mends it. A household saved before 6.8 has only m.kit.harness: the record is made here from it (his own kit, his own
   measure), so the save's version does not change. */
function harnessRec(m     ){
 const k=m.kit&&m.kit.harness;
 if(!k||k==='none'){if(m.harness&&!(m.harness.extra&&m.harness.extra.length))m.harness=null;return;}
 if(!m.harness||m.harness.key!==k)m.harness={key:k,preset:m.knighted&&k==='plate'?'gothic':k,measure:'own',state:{},lost:[],extra:m.harness&&m.harness.extra||[],mend:0};
}
function refresh(m     ){m.cqc=skillsOf(m);harnessRec(m);return m;}
/* the record as harness.js wears it: the preset's pieces and those bought for him, to its measure, as it has been left */
S.householdHarnessSpec=function(R     ){
 const pre=R.preset&&R.preset!=='none'&&S.harnessPresets&&S.harnessPresets[R.preset]&&S.harnessPresets[R.preset].pieces?R.preset:null;
 let pcs=pre?S.harnessPresets[pre].pieces.slice():[];for(const x of R.extra||[])if(!pcs.includes(x))pcs.push(x);
 /* one helm on a head: a helm bought for him is worn in place of the preset's (and what was laced to that one, a bascinet's
    aventail, comes off with it) */
 const HP=S.harnessPieces||{},isHelm=(x     )=>!!(HP[x]&&HP[x].helm);
 if((R.extra||[]).some(isHelm)){const off=pcs.filter((x     )=>isHelm(x)&&!R.extra.includes(x));pcs=pcs.filter((x     )=>!off.includes(x)&&!(HP[x]&&HP[x].hangsFrom&&off.includes(HP[x].hangsFrom)));}
 const sp     ={preset:pre||'none',pieces:pcs,measure:R.measure||'own',state:JSON.parse(JSON.stringify(R.state||{})),lost:(R.lost||[]).slice()};
 if(R.q!=null)sp.q=R.q;
 return sp;
};
const bestArm=(m     )=>Math.max(m.cqc.edged,m.cqc.stick,m.cqc.bayonet);

/* ---- a person ------------------------------------------------------------------------------------------------------- */
function fillPast(t     ,r     ,k     ){
 return t.replace('{place}',pick(PLACES,r(k+1))).replace('{town}',pick(TOWNS,r(k+2))).replace('{town}',pick(TOWNS,r(k+2)))
  .replace('{war}',pick(WARS,r(k+3))).replace('{fair}',pick(FAIRS,r(k+4))).replace('{craft}',pick(CRAFTS,r(k+5)))
  .replace('{lord}',pick(LORDS,r(k+6))).replace('{years}',String(2+Math.floor(r(k+7)*12)));
}
function makePerson(H     ,tradeKey     ,key     ){
 const T=TRADES[tradeKey]||TRADES.ploughman,r=(k     )=>dice(H,key,k);
 const age=Math.round(T.age[0]+r(1)*(T.age[1]-T.age[0]));
 /* his body: drawn from the period's men; a smith's son is the strongest of three draws (EST: the work makes the arm) */
 let seed=(Math.floor(r(2)*4294967296)>>>0)||1;
 if(T.body==='strong'&&S.bodyDraw){let bs=-1;for(let i=0;i<3;i++){const sd=(Math.floor(r(30+i)*4294967296)>>>0)||1,b=S.bodyDraw('eng1400','M',age,lcg(sd));if(b.strength.index>bs){bs=b.strength.index;seed=sd;}}}
 const b=S.bodyDraw?S.bodyDraw('eng1400','M',age,lcg(seed)):null;
 const X     ={};for(const c of COMPS)X[c]=Math.round(((T.hours[c]||0)*(.5+r(10+COMPS.indexOf(c))))*(1+Math.max(0,age-T.age[0])*.04));
 const school=T.school==='any'?pick(['german','italian','english'],r(40)):T.school||'none';
 const S0=SCHOOLS[school],mix=tradeKey==='master'||tradeKey==='knight'?1:tradeKey==='squire'||tradeKey==='manatarms'||tradeKey==='fencer'||tradeKey==='routier'?.7:tradeKey==='archer'?.5:0;
 const habits     ={school,lines:{},thrust:r2(S0.thrust*mix)};for(const l in S0.lines)habits.lines[l]=r2(S0.lines[l]*mix);
 const name=pick(FIRST,r(3))+' '+pick(LAST,r(4)),past=[];
 const lines=T.past.slice();for(let i=0;i<Math.min(3,lines.length);i++){const j=Math.floor(r(50+i)*lines.length);past.push(fillPast(lines.splice(j,1)[0],r,60+i*10));}
 const m={id:'p'+(key>>>0).toString(36),name,trade:tradeKey,tradeLabel:T.label,age,from:pick(PLACES,r(5)),past,portraitKey:'hh:'+((key>>>0).toString(36)),
  body:{pop:'eng1400',age,seed,stature:b?r2(b.stature):1.72,mass:b?Math.round(b.mass):66,strength:b?r2(b.strength.index):1,fitness:b?r2(b.fitness.index):1,grip:1},
  talent:r2(.7+.6*r(6)),nerve:r2(clamp(T.nerve+.25*(r(7)-.5),.05,.95)),cond:1,X,X0:Object.assign({},X),habits,
  kit:Object.assign({},T.kit),wage:Math.max(1,Math.round(T.wage*(.8+.5*r(8)))),wounds:[],lasting:[],
  record:{weeks:0,hours:{pell:0,drill:0,spar:0,wrestle:0},fed:0,answered:0,lists:{fought:0,won:0,lost:0,drawn:0,outrance:0,best:0},
   melee:{fought:0,won:0},gauntlet:{fought:0,beaten:0},gap:{fought:0,waves:0},outrance:0,downed:0,slain:0,deadDown:0,saved:0,taken:0,deeds:[]},
  renown:0,state:'fit',knighted:null};
 return refresh(m);
}
/* an opponent of the lists: a real person of his rung's trade, his own every week (the same seed, the same man) */
function opponentOf(H     ,rung     ,k     ){
 const R     =RUNGS[clamp(rung|0,1,10)],key=Math.imul(H.week+1,7919)^Math.imul(rung,104729)^Math.imul(k+1,1299709)^0x5157;
 const o=makePerson(H,R.trade,key>>>0);o.id='o'+(key>>>0).toString(36);o.rung=rung;o.rungLabel=R.label;
 if(rung===10){const M=MASTERS[(H.week+k)%MASTERS.length];o.name=M.name;o.habits=Object.assign({school:M.school},JSON.parse(JSON.stringify(SCHOOLS[M.school])));delete o.habits.label;delete o.habits.note;o.kit.weapon=M.weapon;o.kit.harness='plate';
  harnessRec(o);}   // (6.8: his harness's record made again for the plate he fights in, not his trade's mail)
 return o;
}

/* ---- a new household ------------------------------------------------------------------------------------------------- */
S.householdNew=function(opt     ){
 opt=opt||{};
 const H     ={v:VERSION,name:opt.name||'The household',seed:(opt.seed>>>0)||1,week:1,purse:N.pay.start,men:[],fallen:[],log:[],market:[],plan:{},
  lord:opt.lord||'Sir Ralph Venables',made:opt.made||null,trials:0};
 H.market=S.householdMarket(H);
 H.log.unshift({week:1,text:'The household is founded. '+H.lord+' gives you the old hall, a yard, a pell and '+N.pay.start+' shillings.'});
 return H;
};
S.householdMarket=function(H     ){
 const out=[],tw=Object.values     (TRADES).reduce((a,t)=>a+t.w,0);
 for(let k=0;k<N.market.n;k++){
  const key=(Math.imul(H.week,48271)^Math.imul(k+1,69621)^0x4d4b)>>>0;let x=dice(H,key,99)*tw,trade='ploughman';
  for(const t in TRADES){x-=TRADES[t].w;if(x<0){trade=t;break;}}
  const m=makePerson(H,trade,key);m.fee=m.wage*2;out.push(m);
 }
 return out;
};
const find=(H     ,id     )=>H.men.find((m     )=>m.id===id);
S.householdHire=function(H     ,id     ){
 const i=H.market.findIndex((m     )=>m.id===id);if(i<0)return{error:'Not in the market.'};
 if(H.men.length>=N.cap)return{error:'The household is full ('+N.cap+').'};
 const m=H.market[i];if(H.purse<m.fee)return{error:'Not enough in the purse ('+m.fee+' s.).'};
 H.purse-=m.fee;H.market.splice(i,1);m.joined=H.week;delete m.fee;refresh(m);H.men.push(m);
 H.log.unshift({week:H.week,text:m.name+', '+m.tradeLabel.toLowerCase()+', joins the household for '+m.wage+' s. a week.'});
 return{man:m};
};
S.householdDismiss=function(H     ,id     ){
 const i=H.men.findIndex((m     )=>m.id===id);if(i<0)return{error:'Not one of yours.'};
 const m=H.men.splice(i,1)[0];H.log.unshift({week:H.week,text:m.name+' leaves the household.'});return{man:m};
};
S.householdSave=(H     )=>JSON.stringify(H);
S.householdLoad=function(str     ){
 const H=typeof str==='string'?JSON.parse(str):str;
 if(!H||H.v!==VERSION||!Array.isArray(H.men))throw new Error('Not a household record (version '+(H&&H.v)+').');
 /* (the market's men too: a save from before 6.8 has no harness record on them, and a man hired gets his own measure) */
 for(const m of H.men)refresh(m);for(const m of H.market||[])refresh(m);
 return H;
};

/* ---- his fighter: what the yard and the Hold are given ------------------------------------------------------------- */
/* What he fights with: his own kit, or for training and blunts the trainer of the same kind (wasters and feders for a
   blade, a staff for a pole, his fists for wrestling) */
const POLE     ={stick:1,bayonet:1},kindOf=(k     )=>S.meleeObjects&&S.meleeObjects[k]?S.meleeObjects[k].kind:null;
function compOfKey(k     ){
 if(!k||k==='fist')return'strikes';
 const W=S.meleeWayOf&&S.meleeWayOf[k];if(W&&W.base&&W.base!==k)k=W.base;
 if(k==='spear'||k==='pitchfork'||k==='bayonet'||k==='riflebutt')return'bayonet';
 const kd=kindOf(k);
 return kd==='blade'||kd==='knife'?'edged':kd==='shield'?'strikes':'stick';
}
S.householdCompOf=compOfKey;
function trainerFor(key     ,arms     ){
 const c=compOfKey(key);
 if(arms==='fists')return'fist';
 if(c==='edged'&&kindOf(key)==='blade')return arms==='wasters'?'waster':'feder';
 if(c==='edged')return key;                       // a dagger is trained with a wooden one (EST: the rondel stands for it)
 if(POLE[c])return'staff';
 return arms==='wasters'||arms==='feders'?'staff':key;
}
/* what is on him now, region by region: his wounds as far as they have healed, and what never will */
function loadOf(m     ){
 const L     ={};
 for(const w of m.wounds||[])if(w.left>0)L[w.region]=(L[w.region]||0)+w.severity*w.left/w.total;
 for(const x of m.lasting||[])if(x.region)L[x.region]=(L[x.region]||0)+x.severity;
 return L;
}
/* a man is hurt (no training, and he should not fight) while any region carries more than he can work through (EST: a
   concussion that has not cleared, a cracked rib, a leg he cannot trust) */
const HURT     ={brain:.15,chest:.3,abdomen:.3,arms:.35,legs:.4};
const hurtNow=(m     )=>{const L     =loadOf(m);for(const r in L)if(L[r]>=(HURT[r]||.3))return true;return false;};
S.householdHurt=hurtNow;S.householdWoundLoad=loadOf;
/* carried into a fight as wounds are carried (never more than leaves him on his feet at the start: wounds.js's .35 brain) */
function oldWounds(m     ){
 const out=[],L     =loadOf(m);
 for(const r in L)if(L[r]>.01)out.push({region:r,severity:r2(Math.min(L[r],r==='brain'?.3:.6))});
 return out;
}
function fighterOf(m     ,arms     ,opt      ){
 opt=opt||{};
 const k=m.kit||{},sharp=arms==='sharps'||!arms;
 const weapon=opt.weapon||(sharp?k.weapon||'fist':trainerFor(k.weapon||'fist',arms==='blunts'?'feders':arms));
 const f     ={side:'army',skill:Object.assign({},m.cqc),nerve:m.nerve,weapon,
  kept:{id:m.id,name:(m.knighted?'Sir ':'')+m.name,portraitKey:m.portraitKey,habits:m.habits,old:oldWounds(m),
   body:{pop:m.body.pop||'eng1400',age:m.body.age,seed:m.body.seed,grip:m.body.grip||1,cond:m.cond||1}}};
 if(opt.harness!==false&&k.harness&&k.harness!=='none')f.harness=opt.harness||k.harness;
 else if(opt.harness&&opt.harness!=='none')f.harness=opt.harness;
 /* Harness 6.8: his own harness as it is (its dents and cut straps, to its measure, with the pieces he has bought), unless
    it is at the armourer's; with the pieces model off, the preset's name as before */
 const R=m.harness,PM=S.harnessPiecesModel;
 /* (only the record of the harness his kit says he has: a record left from other kit never stands in for it) */
 if(PM&&PM.on&&R&&opt.harness!==false&&(!f.harness||f.harness===k.harness)&&R.key===(k.harness||'none')&&(R.key!=='none'||R.extra&&R.extra.length)){
  if(R.mend>0){if(f.harness)f.harness='jack';}
  else f.harness=S.householdHarnessSpec(R);
 }
 if(arms!=='fists'&&(sharp||arms==='blunts')&&k.shield)f.shield=k.shield;
 if(sharp&&k.sidearm)f.sidearm=k.sidearm;
 return f;
}
S.householdFighter=fighterOf;
/* ---- the household's places (duel-arenas.js's table: built as the duel's places are) ------------------------------- */
if(S.duelArenas){
 const box=(s     ,x     ,y     ,w     ,d     ,h     ,m     ,hp     )=>s.object(x,y,w,d,h,m,hp);
 if(!S.duelArenas.hallyard)S.duelArenas.hallyard={label:'The yard behind the hall',note:'A walled yard behind the hall, 18 × 14 m of trodden earth: three pells, a shed and a water trough.',
  w:18,h:14,build(s     ){const w=18,h=14,t=.5,H=1.7;box(s,w/2,.25,w,t,H,'brick',4000);box(s,w/2,h-.25,w,t,H,'brick',4000);box(s,.25,h/2,t,h,H,'brick',4000);box(s,w-.25,h/2,t,h,H,'brick',4000);
   for(const [x,y] of [[3,3],[4.6,3],[6.2,3]])box(s,x,y,.22,.22,1.8,'wood',300);           // the pells
   box(s,w-2.6,h-2.4,4,3.4,2.6,'wood',900);box(s,w-2,3,2.2,.7,.6,'wood',200);},           // the shed, the trough
  spots:[[7.4,7.6,0],[10.6,7.6,Math.PI]],cinema:{yaw:Math.PI/2,dist:8.5,height:1.9,lookZ:1.05,fovY:.72,swing:.6}};
 if(!S.duelArenas.lists)S.duelArenas.lists={label:'The lists',note:'A champ clos: 30 × 18 m of sanded ground inside a palisade, a stand for the lord and the judges, a pavilion at each end.',
  w:30,h:18,build(s     ){const w=30,h=18,t=.3,H=1.3;box(s,w/2,.2,w,t,H,'wood',800);box(s,w/2,h-.2,w,t,H,'wood',800);box(s,.2,h/2,t,h,H,'wood',800);box(s,w-.2,h/2,t,h,H,'wood',800);
   box(s,w/2,h-1.8,10,2.4,2.8,'wood',2000);                                                 // the stand
   box(s,2.4,h/2,2.8,2.8,2.6,'wood',600);box(s,w-2.4,h/2,2.8,2.8,2.6,'wood',600);},           // the pavilions
  spots:[[11.5,8,0],[18.5,8,Math.PI]],cinema:{yaw:Math.PI/2,dist:12,height:2,lookZ:1.1,fovY:.62,swing:.5}};
}
const BASE={mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',
 fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation']};
function yardSettings(a     ,b     ,household     ,arena     ){
 return Object.assign(JSON.parse(JSON.stringify(BASE)),{duelYardCap:Math.max(8,a.length,b.length),squads:Math.max(3,Math.ceil(Math.max(a.length,b.length)/8)+1),
  duelYard:{a,b,slow:1,arena:arena||'hallyard',footing:'dry'},household});
}

/* ---- setup: the kept men make themselves ----------------------------------------------------------------------------- */
function applyKept(sim     ,u     ,f     ){
 const K=f&&f.kept;if(!K||!u)return;
 const p=sim.ensurePerson?sim.ensurePerson(u):u.person;if(!p)return;
 p.name=K.name;p.portraitKey=K.portraitKey;p.kept=K.id;u.kept=K.id;
 /* his skill is his record's, read by what is in his hands (P.cqcSkillOf below), not the yard's one number */
 p.cqcRec=true;delete u.cqcSkill;
 p.habits=K.habits?JSON.parse(JSON.stringify(K.habits)):null;
 const B=K.body;
 if(B&&S.bodyDraw){
  const rec=S.bodyDraw(B.pop||'eng1400','M',B.age,lcg(B.seed));
  if(B.grip&&B.grip!==1){rec.strength.grip*=B.grip;rec.strength.index*=B.grip;}
  if(B.cond&&B.cond!==1){rec.fitness.vo2max*=B.cond;rec.fitness.index*=B.cond;}
  rec._p=p;rec._nm=p.name;rec._pk=p.portraitKey;rec._tf=u.turnedFrom;rec._pid=u.pid;u.physique=rec;
 }
 /* what has not healed, and what never will, is on his body as wounds are (wounds.js: the vitals they load) */
 if(K.old&&K.old.length&&u.vitals){u.wounds=u.wounds||[];
  for(const w of K.old){const reg=w.region in u.vitals?w.region:null;if(!reg||!(w.severity>0))continue;
   u.vitals[reg]+=w.severity;u.wounds.push({region:reg,severity:w.severity,bleed:0,treated:true,cause:'an old wound',energy:0,time:-1,old:true});}}
}
const baseSetup=P.setup;
P.setup=function(){
 const r=baseSetup.apply(this,arguments);
 const st=S.settings||{},HS=st.household;
 if(!on()||!HS||this.scenario!=='duel'||!st.duelYard)return r;
 const Y=st.duelYard,FA=Array.isArray(Y.a)?Y.a:[Y.a],FB=Array.isArray(Y.b)?Y.b:[Y.b];
 const A=this.units.filter((u     )=>u.team===0),B=this.units.filter((u     )=>u.team===1);
 A.forEach((u     ,k     )=>applyKept(this,u,FA[Math.min(k,FA.length-1)]));
 B.forEach((u     ,k     )=>applyKept(this,u,FB[Math.min(k,FB.length-1)]));
 /* the Hold's tally was written before they were themselves */
 if(this.hold)for(const u of A){const L=this.hold.men[u.id];if(L&&u.person){L.name=u.person.name;L.skill=this.cqcSkillOf(u);}}
 this.household={kind:HS.kind,arms:HS.arms||null,control:HS.control||0,wn:{},ev:{},threat:new Set(),queue:(HS.queue||[]).slice(),waves:HS.waves||0,next:null,beaten:0,opp:[]};
 for(const u of this.units)if(u.kept){this.household.ev[u.id]=blankEv();this.household.wn[u.id]=u.wounds?u.wounds.length:0;}
 if(this.rebuildSpatial)this.rebuildSpatial();
 if(HS.kind==='lists'||HS.kind==='gauntlet'){const a=A[0],b=B[0];
  this.log(HS.kind==='lists'?'THE LISTS':'THE GAUNTLET',(a&&a.person?a.person.name:'He')+' against '+(b&&b.person?b.person.name:'his man')+(HS.arms==='sharps'?', with sharp weapons, à outrance.':', with blunts, à plaisance.')+(HS.kind==='gauntlet'?' '+(HS.queue||[]).length+' more wait their turn.':''));}
 return r;
};
const HEAD     ={brain:1,eye:1,face:1,jaw:1,neck:1,temple:1};
const blankEv=()=>({thrown:{},landed:0,parried:0,missed:0,faced:0,answered:0,taken:0,grip:0,bind:0,grapple:0,downed:0,deadDown:0,saved:0,slainIds:[]});

/* ---- M1c: his skill is his record --------------------------------------------------------------------------------- */
const baseSkill=P.cqcSkillOf;
P.cqcSkillOf=function(u     ){
 if(u&&u.cqcSkill==null&&u.person&&u.person.cqcRec&&u.person.cqc&&!u.zombie){
  const c=compOfKey(this.meleeObjOf?this.meleeObjOf(u):null),v=u.person.cqc[c];
  if(v!=null)return clamp(+v,0,1);
 }
 return baseSkill.apply(this,arguments);
};

/* ---- sparring: blows pulled by what a man can control ---------------------------------------------------------------- */
const baseWound=P.meleeWound;
P.meleeWound=function(key     ,tech     ,hit     ,part     ,cover     ,opts     ){
 const HS=this.household;
 if(HS&&HS.control&&!this._msImag&&opts&&opts.by&&hit){
  /* at the head he means to touch, not strike (EST): what he can withhold, he withholds twice over */
  const by=opts.by,sk=this.cqcSkillOf(by),C=N.spar.control,k0=1-clamp((C[0]+C[1]*sk)*HS.control,0,.95),k=HEAD[part]?k0*k0:k0;
  hit=Object.assign({},hit,{E:(hit.E||0)*k,v:(hit.v||0)*Math.sqrt(k)});
 }
 return baseWound.call(this,key,tech,hit,part,cover,opts);
};

/* A touch is not a wound. The contact engine gives every blunt blow to the head at least .03 (a floor meant for blows struck
   in earnest); in the yard a man touched on the helm ten times by a pulled waster would go down from touches. In a
   household fight a blunt touch below what bruises (EST: 12 J at the head, 1.5 kN elsewhere), or a waster's point that did
   not go in, is counted as a touch and leaves nothing on him. */
const baseWoundWith=P.woundWith;
if(baseWoundWith)P.woundWith=function(u     ,ctx     ,region     ,sev     ,cause     ,E     ,by     ){
 if(this.household&&ctx&&!ctx.bone&&(ctx.mech==='blunt'?(region==='brain'?(E||0)<N.spar.touch.head:(ctx.force||0)<N.spar.touch.F):
  ctx.mech!=='bite'&&(ctx.depth||0)<.001&&(ctx.force||0)<N.spar.touch.F))return;   // a blunt point that did not go in: a touch too
 return baseWoundWith.apply(this,arguments);
};

/* ---- what happened, as it happened -------------------------------------------------------------------------------- */
const baseEvent=P.meleeEvent;
P.meleeEvent=function(ev     ){
 const HS=this.household;
 if(HS&&ev){
  const A=HS.ev[ev.a],B=HS.ev[ev.b];
  if(ev.kind==='contact'){
   if(A){const c=compOfKey(ev.obj||this.meleeObjOf(this.entity?this.entity(ev.a):this.units[ev.a]));A.thrown[c]=(A.thrown[c]||0)+1;
    if(ev.out==='landed'||ev.out==='killed'||ev.out==='stuck'||ev.out==='glanced')A.landed++;else if(ev.out==='parried')A.parried++;else A.missed++;
    if(ev.out==='killed'){A.downed++;const v=this.entity?this.entity(ev.b):this.units[ev.b];if(v&&v.zombie)A.deadDown++;if(HS.threat.has(ev.b))A.saved++;}}
   if(B){B.faced++;if(ev.out==='parried')B.answered++;else if(ev.out==='landed'||ev.out==='killed'||ev.out==='glanced'||ev.out==='stuck')B.taken++;}
  }else if(ev.kind==='tech'){
   if(A&&ev.tech==='grip'&&ev.how&&ev.how!=='grip')A.grip++;
   else if(A&&ev.tech&&ev.out!=='missed'&&/^(parry|back|aside|counter|cover|stop)/.test(ev.tech))A.answered++;
  }else if(ev.kind==='bind'){if(A)A.bind++;if(B)B.bind++;}
  else if(/grip|grab|throw|ground|shove|pull|strip|slip|hold/.test(ev.kind||'')){if(A)A.grapple++;if(B)B.grapple++;}
 }
 return baseEvent?baseEvent.apply(this,arguments):undefined;
};

/* ---- the step: the gauntlet's next man, the gate held, who is under them ------------------------------------------- */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 const HS=this.household;if(!HS||!on())return r;
 /* who is on a mate of theirs: holding him, or over him where he lies (for "saved") */
 if(Math.floor(this.time)!==Math.floor(this.time-dt)){
  HS.threat.clear();
  const mates=this.units.filter((u     )=>u.team===0&&alive(u));
  for(const v of this.units){if(v.team===0||!up(v))continue;
   for(const m of mates){const d=Math.hypot(v.x-m.x,v.y-m.y);
    if(d<1.4&&(m.incapacitated||(this.gripsOn&&this.gripsOn(m).some((g     )=>g.holder===v.id&&g.held===m.id)))){HS.threat.add(v.id);break;}}}
 }
 /* a bout with blunts is stopped when a man is hurt: the master in the school (a blow past .15), the judges in the lists
    (past .25: the one who struck it has the bout); with sharps, they fight on */
 if((HS.kind==='spar'||HS.kind==='lists'&&HS.arms!=='sharps')&&!this.result){
  const bar=HS.kind==='spar'?N.spar.halt:N.spar.judges;   // by region
  for(const u of this.units){if(!u.kept||!u.wounds)continue;const n=HS.wn[u.id]|0;
   if(u.wounds.length>n){for(let i=n;i<u.wounds.length;i++){const w=u.wounds[i];if(!w.old&&(w.severity||0)>=(bar[w.region]||.3)){
    const who=u.person?u.person.name:'a man';
    if(HS.kind==='spar'){this.result='DRAW';this.endReason='The master stops the bout: '+who+' is hurt.';}
    else{this.result=u.team===0?'DEFEAT':'VICTORY';this.endReason='The judges throw down the warder: '+who+' is hurt.';}
    this.log(HS.kind==='spar'?'THE YARD':'THE LISTS',this.endReason);break;}}
    HS.wn[u.id]=u.wounds.length;}
   if(this.result)break;}
 }
 /* the gauntlet: when his man is down, the next steps in (after a few breaths: no rest) */
 if(HS.kind==='gauntlet'&&this.result==='VICTORY'&&HS.queue.length){
  this.result=null;this.endReason=null;
  if(HS.next==null){HS.beaten++;HS.next=this.time+6;}
 }
 if(HS.kind==='gauntlet'&&HS.next!=null&&this.time>=HS.next&&!this.result){
  HS.next=null;const f=HS.queue.shift(),man=this.units.find((u     )=>u.team===0);
  const sq=this.squads&&this.squads.find((s     )=>s.team===1),x=man&&man.x<this.map.w/2?this.map.w-5:5;
  const u=this.newInfantry(1,'RIFLE',sq?sq.key:'RED SIDE',{x,y:this.map.h/2-1});
  if(S.duelYardArm)S.duelYardArm(this,u,f,4000+HS.beaten);applyKept(this,u,f);if(u.kept){HS.ev[u.id]=blankEv();HS.wn[u.id]=u.wounds?u.wounds.length:0;}
  u.angle=man?Math.atan2(man.y-u.y,man.x-u.x):0;if(this.rebuildSpatial)this.rebuildSpatial();
  this.log('THE GAUNTLET',(u.person?u.person.name:'The next man')+' steps in. '+HS.queue.length+' more after him.');
 }
 /* the gap: when half of them are down the rest break and fall back behind the gate (those still on their feet live,
    unless the dead broke their skin); held for the waves asked, they fall back in good order */
 if(HS.kind==='gap'&&this.hold&&!this.result){
  const A=this.units.filter((u     )=>u.team===0),upN=A.filter(up).length;
  if(HS.n0==null)HS.n0=A.length;
  if(HS.n0>1&&upN<=Math.floor(HS.n0/2)&&upN<HS.n0){
   this.result='DEFEAT';this.endReason='Half of them down, the rest broke and fell back behind the gate in wave '+this.hold.wave+'.';
   this.hold.over={t:this.time};this.hold.queue=[];this.log('THE GAP',this.endReason);}
 }
 /* the gap: held for the waves asked, they fall back behind the gate */
 if(HS.kind==='gap'&&this.hold&&!this.result&&HS.waves&&this.hold.wave>HS.waves){
  this.result='VICTORY';this.endReason='They held the gate for '+HS.waves+' waves and fell back behind it.';
  this.hold.over={t:this.time};this.hold.queue=[];
  this.log('THE GAP','Held: '+HS.waves+' waves. The gate is barred behind them.');
 }
 return r;
};

/* ---- the end: what the fight did to each of them ------------------------------------------------------------------- */
/* His wounds by the period's surgery (EST): a broken skull past .6, a deep wound in the chest, belly or throat from an edge or
   a point past .55, anything past .85, kill him in the days after; the bite of the dead kills him by turning him. */
const SHARP=/cut|stab|thrust|edge|point|slash|chop|pierc|blade/i;
function mortal(sim     ,u     ){
 const IN=S.infectionModel;
 if(IN&&IN.on&&(u.turned||u.exposure))return'bitten: the dead broke his skin, and he turned';
 if(u.prisoner||u.surrendered)return null;                                // he yielded: alive, and out of it
 if(u.dead||(!u.alive&&!u.incapacitated))return'killed outright';
 for(const w of u.wounds||[]){if(w.old)continue;const s=w.severity||0;
  if(w.region==='brain'&&s>=.6)return'his skull was broken: he died two days after';
  if((w.region==='chest'||w.region==='abdomen')&&s>=.55&&(SHARP.test(w.cause||'')||w.mech==='cut'||w.mech==='stab'))return'the wound went bad: he died within the week';
  if(s>=.85)return'he died of his wounds';}
 return null;
}
P.householdOutcome=function(){
 const HS=this.household;if(!HS)return null;
 /* at the gate, a man down when the rest broke is left under the dead */
 const left=(u     )=>HS.kind==='gap'&&this.result==='DEFEAT'&&u.team===0&&!up(u)&&!u.dead?'left behind under the dead when the rest broke':null;
 const one=(u     )=>{const p=u.person||{},E=HS.ev[u.id]||blankEv(),dead=mortal(this,u)||left(u);
  return{id:u.kept,name:p.name,team:u.team,dead,down:!up(u),wounds:(u.wounds||[]).filter((w     )=>!w.old).map((w     )=>({region:w.region,severity:r2(w.severity||0),cause:w.cause||null})),ev:E,
   fatigue:r2(u.fatigue||0),harness:S.harnessRecordOf?S.harnessRecordOf(u):null};};   // (6.8: what the fight did to his harness)
 const men       =[],foes       =[];
 for(const u of this.units){if(!u.kept)continue;(u.team===0?men:foes).push(one(u));}
 return{result:this.result||'DRAW',reason:this.endReason||'',time:Math.round(this.time),wave:this.hold?this.hold.wave:0,beaten:HS.beaten+(this.result==='VICTORY'&&HS.kind==='gauntlet'?1:0),men,foes};
};

/* ---- the week ------------------------------------------------------------------------------------------------------- */
/* the default plan: everyone fit trains (wasters), his own weapon, paired best with worst (the teacher with the novice) */
S.householdPlanOf=function(H     ,id     ){const m=find(H,id);const P0=H.plan[id]||{};return{act:P0.act||'train',arms:P0.arms||'wasters',focus:P0.focus||compOfKey(m&&m.kit&&m.kit.weapon),harness:!!P0.harness,partner:P0.partner||null};};
function focusKey(m     ,focus     ){
 const k=m.kit&&m.kit.weapon;if(k&&compOfKey(k)===focus)return k;
 return focus==='edged'?'longsword':focus==='bayonet'?'spear':focus==='grappling'||focus==='strikes'?'fist':'poleaxe';
}
function pairsOf(H     ){
 const tr=H.men.filter((m     )=>m.state!=='dead'&&!hurtNow(m)&&S.householdPlanOf(H,m.id).act==='train');
 const used=new Set(),pairs=[];
 for(const m of tr){const pl=S.householdPlanOf(H,m.id);if(used.has(m.id)||!pl.partner)continue;const o=tr.find((x     )=>x.id===pl.partner&&!used.has(x.id)&&x!==m);if(o){pairs.push([m,o]);used.add(m.id);used.add(o.id);}}
 const rest=tr.filter((m     )=>!used.has(m.id)).sort((a     ,b     )=>bestArm(b)-bestArm(a));
 while(rest.length>1)pairs.push([rest.shift(),rest.pop()]);
 /* a man left over drills with a fencing-school man of the town, hired for the week (EST: 1 s.) */
 if(rest.length)pairs.push([rest[0],null]);
 return pairs;
}
/* The pell: his blows from his body and his weapon, a breath between; how many come on clean is the spread of his edge's
   alignment; each teaches by how uncertain it was. Returns hours of good practice. */
function pellHours(sim     ,u     ,m     ,key     ,comp     ){
 const tech=compOfKey(key)==='bayonet'?'thrust':'swing',d=sim.meleeDerive?sim.meleeDerive(u,key,tech):null;
 const T=d&&d.T>0?d.T:.5,L=N.pell,h=N.week.pell,s=m.cqc[comp]||0;
 const reps=h*3600*L.duty/(T+L.recover),sd=L.sd[0]-(L.sd[0]-L.sd[1])*s,p=erf(L.flat/(sd*Math.SQRT2)),info=4*p*(1-p);
 return{reps:Math.round(reps),clean:r2(p),X:h*L.value*(info+L.floor),T:r2(T),E:d?Math.round(d.E):0};
}
/* Paired drills: the partner feeds his blows, the man answers. Answered in time is melee-men.js's read against the blow's own
   arrival; a skilled feeder slows and varies the feeding to keep him at his edge. */
function drillHours(sim     ,u     ,m     ,f     ,fm     ,key     ,comp     ){
 const MEN=S.meleeMenModel&&S.meleeMenModel.n||{readBase:.15,antic:.12,react:.19,choice:.07,sd:.03,tauErr:.06},L=N.drill,h=N.week.drill;
 const fs=fm?Math.max(fm.cqc[comp]||0,fm.cqc.reading*.8):.45;
 const tech=compOfKey(key)==='bayonet'?'thrust':'swing',d=f&&sim.meleeDerive?sim.meleeDerive(f,key,tech):null,T=(d&&d.T>0?d.T:.45)*L.pace;
 const sr=m.cqc.reading,reading=MEN.readBase+(1-MEN.readBase)*sr,tele=T*(L.tele[0]-L.tele[1]*fs);
 const tRead=-MEN.antic*sr+tele*(1-reading)+MEN.react+MEN.choice*(1-reading),sig=Math.hypot(MEN.sd,MEN.tauErr*(1-sr));
 let p=Phi((T-.03-tRead)/sig);
 const adapt=clamp((fs-L.adapt[0])/L.adapt[1],0,1);
 if(p<L.aim)p+=adapt*(L.aim-p);
 const info=4*p*(1-p),real=L.realism[0]+L.realism[1]*fs;
 return{fed:Math.round(h*300),answered:r2(p),X:{reading:h*L.value*info*real,[comp]:h*L.value*.6*info*real},feederX:h*L.feeder*(.15+.5*(1-(fm?fm.cqc[comp]||0:0))),fs};
}
/* Wrestling, reckoned from the two bodies (the yard does not yet throw a man: two men in a collar hold pull against each
   other and no more, grapple.js; throws come with the close-quarters work). Each try to unbalance him is his pull, from his
   grip and his strength and multiplied by his leverage (skill), against the other's weight on his feet and his balance
   (skill); a try teaches both most when it could go either way. Returns hours of good practice at wrestling. */
function wrestleHours(sim     ,u     ,m     ,v     ,o     ){
 const bu=sim.bodyOf?sim.bodyOf(u):null,bv=sim.bodyOf?sim.bodyOf(v):null,W=N.wrestle,h=N.week.wrestle;
 const su=m.cqc.grappling,sv=o?o.cqc.grappling:.4;
 const F=W.pull*(bu?bu.strength.index:1)*(W.lev[0]+W.lev[1]*su),R=9.81*(bv?bv.mass:70)*W.feet*(W.lev[0]+W.lev[1]*sv);
 const p=Phi((F-R)/(W.sd[0]+W.sd[1]*(1-(su+sv)/2)));
 const g=clamp(N.spar.gap[0]+N.spar.gap[1]*(sv-su),N.spar.gap[2],N.spar.gap[3]);
 return{tries:Math.round(h*3600/W.every),threw:r2(p),X:h*W.value*4*p*(1-p)*g};
}
/* What a bout taught: its exchanges weighed by what they were, shared among the kinds of fighting they were. */
function boutHours(E     ,hours     ,partnerSkill     ,own     ,focus     ,real     ){
 const W=N.spar.weigh,share     ={};let tot=0;
 const add=(c     ,x     )=>{if(x>0){share[c]=(share[c]||0)+x;tot+=x;}};
 for(const c in E.thrown)add(c==='strikes'&&focus!=='strikes'?'strikes':c,E.thrown[c]*(W.thrownMiss*(1-(E.landed/Math.max(1,sumOf(E.thrown)       )))+W.thrownLanded*(E.landed/Math.max(1,sumOf(E.thrown)       ))));
 add('reading',E.faced*W.faced+E.answered*W.answered+E.taken*(W.taken-1));
 add('harness',E.grip*W.grip);add(focus,E.bind*W.bind);add('grappling',E.grapple*W.grapple);
 const out     ={};if(!tot)return out;
 for(const c in share){const g=clamp(N.spar.gap[0]+N.spar.gap[1]*((partnerSkill[c]!=null?partnerSkill[c]:partnerSkill.reading||0)-(own[c]||0)),N.spar.gap[2],N.spar.gap[3]);
  out[c]=hours*(real?1:N.spar.value)*g*share[c]/tot;}
 return out;
}
const sumOf=(o     )=>Object.values     (o).reduce((a,b)=>a+b,0);
/* One pair's week: a yard with the two of them (the drills read their bodies there), and their bout fought out. */
function pairJob(H     ,pair     ,k     ){
 const [a,b0]=pair,b=b0||opponentOf(H,5,90+k),pa=S.householdPlanOf(H,a.id),pb=b0?S.householdPlanOf(H,b0.id):pa;
 return{pair:[a.id,b0?b0.id:null],run(){
  const arms=pa.arms==='feders'||pb.arms==='feders'?'feders':pa.arms==='drills'&&pb.arms==='drills'?'drills':'wasters';
  const kA=trainerFor(focusKey(a,pa.focus),arms==='drills'?'wasters':arms),kB=trainerFor(focusKey(b,pb.focus),arms==='drills'?'wasters':arms);
  /* in harness if he trains in it; else in a padded jack (EST: the fencing schools' padded coats and gloves) */
  const harn=(m     )=>S.householdPlanOf(H,m.id).harness&&m.kit&&m.kit.harness&&m.kit.harness!=='none'?m.kit.harness:'jack';
  const fa=fighterOf(a,'wasters',{weapon:kA,harness:harn(a)}),fb=fighterOf(b,'wasters',{weapon:kB,harness:b0?harn(b0):'jack'});
  const seed=((H.seed^Math.imul(H.week,2654435761)^Math.imul(k+1,40503))>>>0)||1;
  const keep=S.settings;let s,res     ;
  try{
   S.settings=yardSettings([fa],[fb],{kind:'spar',control:arms==='feders'?N.spar.feders:1},'hallyard');
   /* (6.8) before they fight: arming.js's hook (how they were armed, what was left untied), the settings as they are else */
   S.settings=S.householdBeforeFight(H,{kind:'spar',men:b0?[a,b0]:[a],fighters:[fa,fb],settings:S.settings});
   s=new S(seed);s.setAutoplay(true);
   const A=s.units.find((u     )=>u.kept===a.id),B=s.units.find((u     )=>u.kept===b.id);
   res={pell:{},drill:{},bout:{},wrestle:{},arms};
   res.wrestle[a.id]=wrestleHours(s,A,a,B,b);if(b0)res.wrestle[b.id]=wrestleHours(s,B,b,A,a);
   res.pell[a.id]=pellHours(s,A,a,kA,pa.focus);if(b0)res.pell[b.id]=pellHours(s,B,b,kB,pb.focus);
   res.drill[a.id]=drillHours(s,A,a,B,b,kA,pa.focus);if(b0)res.drill[b.id]=drillHours(s,B,b,A,a,kB,pb.focus);
   res.watch={seed,settings:JSON.parse(JSON.stringify(S.settings))};   // the same bout, to watch in the page
   if(arms!=='drills'){for(let i=0;i<N.week.sample*30&&!s.result;i++)s.step(1/30);res.bout=s.householdOutcome();res.bout.seed=seed;}
  }finally{S.settings=keep;}
  return res;
 }};
}
S.householdWeekJobs=function(H     ){return pairsOf(H).map((p,k)=>pairJob(H,p,k));};
S.householdWeek=function(H     ){return S.householdWeekEnd(H,S.householdWeekJobs(H).map((j     )=>Object.assign(j.run(),{pair:j.pair})));};

/* the record moves: hours of good practice, habits, wounds, wind */
function learn(m     ,X     ,why      ){for(const c in X){if(!(X[c]>0))continue;m.X[c]=(m.X[c]||0)+X[c];}refresh(m);}
function habitsFrom(m     ,teacher     ,hours     ){
 if(!teacher||!teacher.habits||!m.habits)return;
 const k=clamp(N.habit.rate*hours*clamp(bestArm(teacher)-bestArm(m)+.3,0,1),0,.5);if(!(k>0))return;
 for(const l in teacher.habits.lines)m.habits.lines[l]=r2((m.habits.lines[l]||0)+k*(teacher.habits.lines[l]-(m.habits.lines[l]||0)));
 m.habits.thrust=r2((m.habits.thrust||0)+k*((teacher.habits.thrust||0)-(m.habits.thrust||0)));
 if(teacher.habits.school&&teacher.habits.school!=='none'&&k>.05)m.habits.taughtBy=teacher.name;
}
function takeWounds(H     ,m     ,ws     ,where     ){
 /* one fight's blows to a region are one injury (their severities summed, as the vitals sum them) */
 const by     ={};for(const w of ws||[]){const b=by[w.region]||(by[w.region]={region:w.region,severity:0,cause:w.cause,top:0});b.severity=Math.min(1,b.severity+(w.severity||0));if((w.severity||0)>b.top){b.top=w.severity;b.cause=w.cause;}}
 for(const w of Object.values     (by)){if(!(w.severity>.04))continue;w.severity=r2(w.severity);
  const total=Math.max(1,Math.ceil(w.severity*N.heal.weeks));
  m.wounds.push({region:w.region,severity:w.severity,cause:w.cause,week:H.week,where,total,left:total});
  if(w.severity>=N.heal.lasting){
   const what=w.region==='arms'?'a weak hand':w.region==='legs'?'a limp':w.region==='brain'?'headaches and a slow eye':'a deep scar';
   m.lasting.push({what,region:w.region==='arms'||w.region==='legs'||w.region==='brain'?w.region:null,severity:r2(w.severity*N.heal.keep*.5),week:H.week});
   if(w.region==='arms')m.body.grip=r2((m.body.grip||1)*(1-N.heal.grip*w.severity*.5));
   H.log.unshift({week:H.week,text:m.name+' will carry '+what+' from '+where+'.'});
  }
 }
}
S.householdWeekEnd=function(H     ,results     ){
 const rep     ={week:H.week,men:{},log:[]},by=(id     )=>find(H,id);
 const add=(id     ,X     )=>{const m=by(id);if(m)learn(m,X);};
 for(const R of results){
  const ids=R.pair;
  for(const id of ids){if(!id)continue;const m=by(id),pl=S.householdPlanOf(H,id),o     =rep.men[id]={};
   const pe=R.pell[id],dr=R.drill[id];
   if(pe){add(id,{[pl.focus]:pe.X});o.pell=pe;m.record.hours.pell+=N.week.pell;}
   if(dr){add(id,dr.X);o.drill=dr;m.record.hours.drill+=N.week.drill;m.record.fed+=dr.fed;m.record.answered+=Math.round(dr.fed*dr.answered);}
  }
  /* the feeder learns a little from feeding */
  for(let i=0;i<2;i++){const id=ids[i],oid=ids[1-i],dr=oid&&R.drill[oid];if(id&&dr){const pl=S.householdPlanOf(H,id);add(id,{[pl.focus]:dr.feederX});}}
  const partnerOf=(id     )=>{const oid=ids[0]===id?ids[1]:ids[0];return oid?by(oid):null;};
  for(const id of ids){const w=id&&R.wrestle&&R.wrestle[id],m=id&&by(id);if(!w||!m)continue;
   learn(m,{grappling:w.X});m.record.hours.wrestle+=N.week.wrestle;(rep.men[id]||(rep.men[id]={})).wrestle=w;}
  for(const [kind,B,hours] of [['spar',R.bout,N.week.spar]]){
   if(!B||!B.men)continue;
   for(const side of [B.men,B.foes])for(const o of side){const m=by(o.id);if(!m)continue;
    const pm=partnerOf(o.id),pk=pm?pm.cqc:{edged:.5,stick:.45,bayonet:.4,grappling:.4,strikes:.4,reading:.45,harness:.2};
    const exPerMin=(o.ev.faced+sumOf(o.ev.thrown)+o.ev.grapple)/(Math.max(5,B.time||N.week.sample)/60),eng=clamp(exPerMin/N.spar.perMin,.1,1.2);
    const pl=S.householdPlanOf(H,o.id),X=boutHours(o.ev,hours*eng,pk,m.cqc,pl.focus,false);
    learn(m,X);m.record.hours[kind]+=hours;
    const r=rep.men[o.id]||(rep.men[o.id]={});r[kind]={ex:Math.round(exPerMin*10)/10,landed:o.ev.landed,taken:o.ev.taken,answered:o.ev.answered,X:Object.fromEntries(Object.entries(X).map(([k,v])=>[k,r2(v)])),wounds:o.wounds};
    if(!o.dead)takeWounds(H,m,o.wounds,'sparring');
    keepHarness(H,m,o,'sparring',rep.log);
    if(o.dead){m.state='dead';m.died={week:H.week,how:o.dead+', at sparring'};H.log.unshift({week:H.week,text:m.name+' died at sparring: '+o.dead+'.'});}
   }
  }
  for(let i=0;i<2;i++){const m=ids[i]&&by(ids[i]),t=partnerOf(ids[i]);if(m&&t)habitsFrom(m,t,N.week.drill+N.week.spar);}
 }
 return endWeek(H,rep);
};
/* the week's turn: wounds heal, wind follows work, practice not done fades a little, wages, the market, knighthood */
function endWeek(H     ,rep     ){
 const trained=new Set(Object.keys(rep.men));
 for(const m of H.men){
  if(m.state==='dead')continue;
  for(const w of m.wounds)if(w.left>0)w.left--;
  if(m.harness&&m.harness.mend>0)m.harness.mend--;          // (6.8) back from the armourer's
  m.wounds=m.wounds.filter((w     )=>w.left>0||w.week>H.week-2);
  const C=N.cond;m.cond=r2(clamp(m.cond+(trained.has(m.id)?C.gain:-C.loss),C.min,C.max));
  if(!trained.has(m.id))for(const c of COMPS)m.X[c]=(m.X[c]||0)*(1-N.learn.decay);
  m.record.weeks++;refresh(m);m.state=hurtNow(m)?'hurt':'fit';
 }
 bury(H);
 const wages=H.men.reduce((a     ,m     )=>a+m.wage,0);H.purse+=N.pay.stipend-wages;
 rep.log.push('Wages '+wages+' s.; '+H.lord+'\'s stipend '+N.pay.stipend+' s. The purse: '+H.purse+' s.');
 /* unpaid, the worst paid go first (they will not stay) */
 while(H.purse<0&&H.men.length){const m=H.men.slice().sort((a     ,b     )=>a.wage-b.wage)[0];H.purse+=m.wage;S.householdDismiss(H,m.id);rep.log.push(m.name+' leaves: he was not paid.');}
 dub(H,rep);
 H.week++;H.market=S.householdMarket(H);
 return rep;
}
function bury(H     ){
 for(const m of H.men.filter((x     )=>x.state==='dead')){H.men.splice(H.men.indexOf(m),1);H.fallen.unshift(m);delete H.plan[m.id];}
}

/* ---- the armoury: what the purse can buy (EST, shillings c. 1400: a man-at-arms earned about 7 s. a week). A full harness
   is not for sale: it is made to a knight's measure, and comes with the title. -------------------------------------- */
const ARMOURY     =S.householdArmoury={
 jack:{slot:'harness',price:12},mail:{slot:'harness',price:60},transitional:{slot:'harness',price:160},
 staff:{slot:'weapon',price:1},spear:{slot:'weapon',price:3},bill:{slot:'weapon',price:4},messer:{slot:'weapon',price:8},mace:{slot:'weapon',price:12},
 warhammer:{slot:'weapon',price:14},armingsword:{slot:'weapon',price:15},halberd:{slot:'weapon',price:15},poleaxe:{slot:'weapon',price:20},longsword:{slot:'weapon',price:25},
 rondel:{slot:'sidearm',price:6},buckler:{slot:'shield',price:5},roundshield:{slot:'shield',price:4},heater:{slot:'shield',price:8},
 /* Harness 6.8: off the peg (made to the period's man, harness.js: it fits him as near as he is to that man), and piece by
    piece (EST prices); a piece bought goes with whatever harness he has, to its measure */
 munition:{slot:'harness',price:70},brigandine:{slot:'harness',price:50},breastonly:{slot:'harness',price:30},
 'piece:sallet':{slot:'piece',pieces:['sallet'],price:10,label:'a sallet and visor'},'piece:bevor':{slot:'piece',pieces:['bevor'],price:5,label:'a bevor'},
 'piece:gauntlet':{slot:'piece',pieces:['gauntlet'],price:10,label:'a pair of gauntlets'},'piece:cuirass':{slot:'piece',pieces:['breast','back'],price:40,label:'a breast and back'},
 'piece:arms':{slot:'piece',pieces:['rerebrace','couter','vambrace'],price:25,label:'arm harness'},'piece:legs':{slot:'piece',pieces:['cuisse','poleyn','greave'],price:30,label:'leg harness'},
 'piece:voider':{slot:'piece',pieces:['voider','doublet'],price:6,label:'an arming doublet with mail voiders'},'piece:coif':{slot:'piece',pieces:['coif'],price:5,label:'a mail coif'}
};
S.householdBuy=function(H     ,id     ,key     ){
 const m=find(H,id),A=ARMOURY[key];if(!m||!A)return{error:'Nothing to buy.'};
 if(A.slot!=='piece'&&m.kit[A.slot]===key)return{error:'He has one.'};
 /* (a piece goes with his own harness's record, to his measure: a man from a save before 6.8 is given his first) */
 if(A.slot==='piece')harnessRec(m);
 /* he has a piece if his harness has it and it is not lost (one of a pair lost, the pair is bought again) */
 const R0=m.harness,pre=R0&&S.harnessPresets&&S.harnessPresets[R0.preset],owns=(x     )=>!!(R0&&((R0.extra||[]).includes(x)||pre&&pre.pieces&&pre.pieces.includes(x)));
 const lostOf=(x     )=>!!(R0&&(R0.lost||[]).some((l     )=>l.replace(/\.[LR]$/,'')===x)),have=(x     )=>owns(x)&&!lostOf(x);
 if(A.slot==='piece'&&A.pieces.every(have))return{error:'He has that.'};
 if(H.purse<A.price)return{error:'Not enough in the purse ('+A.price+' s.).'};
 /* a shield goes on the other arm: not with a weapon held in two hands */
 const two=(k     )=>{const o=S.meleeObjects&&S.meleeObjects[k];return!!(o&&o.phys&&o.phys.hands===2);};
 if(A.slot==='shield'&&two(m.kit.weapon))return{error:'His weapon takes both hands.'};
 H.purse-=A.price;
 if(A.slot==='piece'){if(!m.harness)m.harness={key:m.kit.harness||'none',preset:m.kit.harness||'none',measure:'nobody',state:{},lost:[],extra:[],mend:0};
  for(const x of A.pieces)if(!owns(x))m.harness.extra.push(x);m.harness.lost=(m.harness.lost||[]).filter((l     )=>!A.pieces.includes(l.replace(/\.[LR]$/,'')));}
 else{m.kit[A.slot]=key;if(A.slot==='weapon'&&two(key))m.kit.shield=null;
  /* a harness bought is off the peg: the period's man's measure, not his */
  if(A.slot==='harness')m.harness={key,preset:key,measure:'nobody',state:{},lost:[],extra:m.harness&&m.harness.extra||[],mend:0};}
 H.log.unshift({week:H.week,text:'Bought '+(A.label||(S.meleeObjects&&S.meleeObjects[key]?S.meleeObjects[key].name.replace(/ \(.*$/,'').toLowerCase():S.harnessPresets&&S.harnessPresets[key]?S.harnessPresets[key].label.replace(/ \(.*$/,'').toLowerCase():key))+' for '+m.name+' ('+A.price+' s.).'});
 return{ok:true};
};

/* ---- the armourer (Harness 6.8): what a fight did to a harness, and mending it ---------------------------------------
   Each dent beaten out, each hole in plate patched, each hole in mail re-ringed, each strap and point made new: so many
   shillings and days (EST); a piece lost is a new one made (below). Away at the armourer's, the harness is not his
   to fight in (he trains and fights in a jack); a few days' work is back the week after, more takes two. */
const MEND={dent:.5,hole:3,rings:1,strap:1,days:{dent:.3,hole:1,rings:.5,strap:.2,lost:4}};
/* A piece lost is made new: at what the armoury asks for it new (its share by weight of what it is sold with: one gauntlet
   half the pair), or, for a piece it does not sell, by its weight at what the armoury's breast and back cost a kilogram;
   each to the measure the harness is made to (harness.js's mass) */
const msOfRec=(m     ,R     )=>R.measure==='nobody'?'nobody':R.measure&&typeof R.measure==='object'?R.measure:m.body?{H:m.body.stature,M:m.body.mass}:null;
function remakeOf(def     ,ms     ){
 const PC=S.harnessPieces||{},kgOf=(x     )=>S.harnessMassOf?S.harnessMassOf(x,ms)*(PC[x]&&PC[x].pair?2:1):1,kg=S.harnessMassOf?S.harnessMassOf(def,ms):1;
 for(const k in ARMOURY){const A=ARMOURY[k];if(A.slot!=='piece'||!A.pieces.includes(def))continue;return A.price*kg/Math.max(1e-6,A.pieces.reduce((a     ,x     )=>a+kgOf(x),0));}
 const C=ARMOURY['piece:cuirass'];return kg*C.price/Math.max(1e-6,C.pieces.reduce((a     ,x     )=>a+kgOf(x),0));
}
S.householdHarnessDamage=function(m     ){
 const R=m&&m.harness;if(!R)return null;
 let dents=0,deep=0,holes=0,rings=0,straps=0;
 for(const id in R.state||{}){const s=R.state[id];dents+=(s.dents||[]).length;deep+=(s.dents||[]).filter((d     )=>d.d>=.01).length;holes+=(s.holes||[]).length;rings+=(s.rings||[]).length;straps+=(s.cut||[]).length;}
 const lost=(R.lost||[]).length,ms=msOfRec(m,R);let remake=0;
 for(const l of R.lost||[])remake+=remakeOf(l.replace(/\.[LR]$/,''),ms);
 const cost=Math.round(dents*MEND.dent+holes*MEND.hole+rings*MEND.rings+straps*MEND.strap+remake);
 const days=dents*MEND.days.dent+holes*MEND.days.hole+rings*MEND.days.rings+straps*MEND.days.strap+lost*MEND.days.lost;
 return{dents,deep,holes,rings,straps,lost,cost,days:Math.round(days*10)/10,weeks:days<=0?0:days<=5?1:2,mending:R.mend||0};
};
S.householdMend=function(H     ,id     ){
 const m=find(H,id),D=S.householdHarnessDamage(m);if(!m||!D)return{error:'Nothing to mend.'};
 if(!D.cost&&!D.lost)return{error:'There is nothing wrong with it.'};
 if(H.purse<D.cost)return{error:'Not enough in the purse ('+D.cost+' s.).'};
 H.purse-=D.cost;m.harness.state={};m.harness.lost=[];m.harness.mend=D.weeks;
 H.log.unshift({week:H.week,text:m.name+'\'s harness goes to the armourer ('+D.cost+' s.; '+D.days+' days\' work): '+(D.weeks>1?'back in two weeks.':'back next week.')});
 return{ok:true,cost:D.cost,weeks:D.weeks};
};
/* what the fight did to it, onto his record (the harness he wore was his own: the same preset, and not the jack lent him
   while his own was at the armourer's). A piece of it he did not have on in the fight (left off at his arming, or lying
   in the lists) keeps what was done to it before: only what he wore is read off the fight. */
function keepHarness(H     ,m     ,o     ,where     ,log     ){
 const R=m.harness,X=o&&o.harness;if(!R||!X||R.mend>0||(X.preset!==R.preset&&!(R.preset==='none'&&X.preset==='none')))return;
 const before=S.householdHarnessDamage(m);
 const worn=new Set(X.worn||Object.keys(X.state||{})),lost=X.lost||[],st     ={};
 for(const id in R.state||{})if(!worn.has(id)&&!lost.includes(id))st[id]=R.state[id];
 R.state=Object.assign(st,X.state||{});R.lost=lost;
 const after=S.householdHarnessDamage(m);
 const bits=[];if(after.lost>before.lost)bits.push((after.lost-before.lost)+' piece'+(after.lost-before.lost>1?'s':'')+' lost');
 if(after.straps>before.straps)bits.push((after.straps-before.straps)+' strap'+(after.straps-before.straps>1?'s':'')+' cut');
 if(after.holes>before.holes)bits.push((after.holes-before.holes)+' hole'+(after.holes-before.holes>1?'s':'')+' in the plate');
 if(after.deep>before.deep)bits.push((after.deep-before.deep)+' deep dent'+(after.deep-before.deep>1?'s':''));
 if(bits.length&&log)log.push(m.name+'\'s harness from '+where+': '+bits.join(', ')+'.');
}
/* Before a household fight, the men are armed: arming.js wraps this (it has the settings and the men; it returns the
   settings). As it is, they come to the fight in what their record gives them. */
S.householdBeforeFight=S.householdBeforeFight||function(H     ,ctx     ){return ctx.settings;};

/* ---- trials ---------------------------------------------------------------------------------------------------------- */
const bluntOf=(k     )=>{const c=compOfKey(k);return c==='edged'&&kindOf(k)==='blade'?'feder':c==='edged'?k:POLE[c]&&kindOf(k)!=='club'&&kindOf(k)!=='hammer'?'staff':k;};
function foeFighter(o     ,arms     ){const f     =fighterOf(o,'sharps');if(arms!=='sharps'){f.weapon=bluntOf(f.weapon);delete f.sidearm;}return f;}
S.householdTrialSettings=function(H     ,T     ){
 const st=trialSettings(H,T);
 return st?S.householdBeforeFight(H,{kind:'trial',trial:T,men:(T.men||[]).map((id     )=>find(H,id)).filter(Boolean),settings:st}):st;
};
function trialSettings(H     ,T     ){
 const men=(T.men||[]).map((id     )=>find(H,id)).filter((m     )=>m&&m.state!=='dead');
 if(!men.length)return null;
 const arms=T.arms==='sharps'?'sharps':'blunts',mine=men.map((m     )=>{const f     =fighterOf(m,'sharps');if(arms!=='sharps'){f.weapon=bluntOf(f.weapon);delete f.sidearm;}return f;});
 const rung=clamp(T.rung|0||3,1,10);
 if(T.kind==='lists'){const o=opponentOf(H,rung,0);return yardSettings([mine[0]],[foeFighter(o,arms)],{kind:'lists',arms,rung,foes:[o.id]},'lists');}
 if(T.kind==='gauntlet'){const n=clamp(T.n|0||3,2,6),os=[];for(let k=0;k<n;k++)os.push(opponentOf(H,clamp(rung+Math.floor(k/2),1,10),k));
  const F=os.map(o=>foeFighter(o,arms));return yardSettings([mine[0]],[F[0]],{kind:'gauntlet',arms,rung,queue:F.slice(1),foes:os.map(o=>o.id)},'lists');}
 if(T.kind==='melee'){const n=clamp(T.n|0||men.length,1,12),os=[];for(let k=0;k<n;k++)os.push(opponentOf(H,rung,20+k));
  const ov=S.holdSettings({band:{people:'menatarms',kit:'armed',n:mine.length},foe:{people:'menatarms',kit:'armed',n},place:T.place||'green'});
  ov.duelYard.a=mine;ov.duelYard.b=os.map(o=>foeFighter(o,arms));ov.duelYardCap=Math.max(8,mine.length,n);ov.household={kind:'melee',arms,rung,foes:os.map(o=>o.id)};return ov;}
 if(T.kind==='gap'){const ov=S.holdSettings({band:{people:'menatarms',kit:'armed',n:mine.length},place:T.place||'court'});
  ov.duelYard.a=men.map((m     )=>fighterOf(m,'sharps'));ov.household={kind:'gap',arms:'sharps',waves:clamp(T.waves|0||5,1,20)};return ov;}
 return null;
};
/* the man he faced, for the log (the same seed makes the same man) */
S.householdOpponent=(H     ,rung     ,k     )=>opponentOf(H,rung,k||0);

/* The trial's outcome onto the record: wounds, deaths, what was learnt, deeds and renown, the purse, knighthood. */
S.householdTrialApply=function(H     ,T     ,O     ){
 const rep     ={kind:T.kind,result:O.result,log:[],deeds:[]},W=N.worth,win=O.result==='VICTORY',sharp=T.arms==='sharps'||T.kind==='gap';
 const rung=clamp(T.rung|0||3,1,10),where=({lists:'the lists',gauntlet:'the gauntlet',melee:'the mêlée',gap:'the gate'}       )[T.kind]||'the fight';
 H.trials=(H.trials||0)+1;
 const foeSkill=O.foes&&O.foes.length?null:null;void foeSkill;
 const opp=T.kind==='gap'?{edged:.05,stick:.05,bayonet:.05,grappling:.3,strikes:.1,reading:.1,harness:0}:opponentOf(H,rung,0).cqc;
 const deed=(m     ,worth     ,text     )=>{if(!(worth>0))return;worth=Math.round(worth*10)/10;m.renown=Math.round((m.renown+worth)*10)/10;m.record.deeds.unshift({week:H.week,worth,text,sharp});rep.deeds.push({id:m.id,name:m.name,worth,text});};
 for(const o of O.men){
  const m=find(H,o.id);if(!m)continue;const E=o.ev;
  /* a real fight teaches hard: its exchanges, weighed as a bout's, at a fight's value */
  const ex=E.faced+sumOf(E.thrown)+E.grapple;learn(m,boutHours(E,ex*N.fight.perEx*N.fight.value,opp,m.cqc,compOfKey(m.kit.weapon),true));
  m.record.taken+=E.taken;m.record.downed+=E.downed;m.record.deadDown+=E.deadDown;m.record.saved+=E.saved;
  if(!o.dead)takeWounds(H,m,o.wounds,where);
  keepHarness(H,m,o,where,rep.log);
  if(T.kind==='lists'){const L=m.record.lists;L.fought++;if(win){L.won++;L.best=Math.max(L.best,rung);if(sharp)m.record.outrance++;}else if(O.result==='DEFEAT')L.lost++;else L.drawn++;
   if(win){deed(m,rung*rung*(sharp?W.outrance:W.lists),'Beat '+RUNGS[rung] .label.toLowerCase()+' in the lists'+(sharp?', à outrance':'')+'.');H.purse+=rung*(sharp?N.pay.prize.outrance:N.pay.prize.lists);}}
  if(T.kind==='gauntlet'){const G=m.record.gauntlet;G.fought++;const nb=O.beaten||0;G.beaten+=nb;
   let w=0;for(let k=0;k<nb;k++){const r=clamp(rung+Math.floor(k/2),1,10);w+=r*r*W.beaten*(sharp?2:1);}
   const all=nb>=(T.n|0||3);if(all){w+=W.gauntletAll;if(sharp)m.record.outrance++;}
   deed(m,w,(all?'Ran the gauntlet: all '+nb+' beaten':'Beat '+nb+' in the gauntlet')+(sharp?', with sharps':'')+'.');H.purse+=nb*rung*N.pay.prize.lists;}
  if(T.kind==='melee'){m.record.melee.fought++;if(win)m.record.melee.won++;
   deed(m,(win&&!o.down?W.melee:0)+E.downed*W.meleeDown*(sharp?1:.5),(win?'Won the mêlée':'Fought in the mêlée')+(E.downed?', '+E.downed+' put down':'')+'.');}
  if(T.kind==='gap'){const held=win?T.waves:Math.max(0,(O.wave||1)-1);m.record.gap.fought++;m.record.gap.waves+=o.down?Math.max(0,held-1):held;
   deed(m,(o.down?Math.max(0,held-1):held)*W.wave+E.deadDown*W.deadDown,'Held the gate'+(win?' for '+T.waves+' waves':' '+held+' waves before it fell')+'; put down '+E.deadDown+' of the dead.');
   if(win)m.record.outrance++;}
  if(E.saved>0)deed(m,E.saved*W.saved,'Saved '+(E.saved===1?'a companion':E.saved+' companions')+' from under them.');
  if(o.dead){m.state='dead';m.died={week:H.week,how:o.dead+', in '+where};rep.log.push(m.name+' is dead: '+o.dead+'.');H.log.unshift({week:H.week,text:m.name+' died in '+where+': '+o.dead+'.'});}
  else{refresh(m);m.state=hurtNow(m)?'hurt':'fit';}
 }
 if(T.kind==='gap'&&win)H.purse+=T.waves*N.pay.prize.wave;
 if(T.kind==='melee'&&win)H.purse+=N.pay.prize.melee;
 for(const o of O.foes||[])if(o.dead){for(const m of O.men){const k=find(H,m.id);if(k&&m.ev.downed){k.record.slain++;break;}}rep.log.push((o.name||'His man')+' died of it: '+o.dead+'.');}
 bury(H);dub(H,rep);
 H.log.unshift({week:H.week,text:(T.kind==='lists'?'The lists':T.kind==='gauntlet'?'The gauntlet':T.kind==='melee'?'The mêlée':'The gate')+': '+(O.reason||O.result)});
 return rep;
};

/* ---- knighthood: earned, never bought -------------------------------------------------------------------------------- */
S.householdWorthy=function(m     ){
 const K=N.knight,why=[];
 if(m.renown<K.renown)why.push('renown '+Math.round(m.renown)+' of '+K.renown);
 if(!(m.record.outrance>0))why.push('no fight to the death won');
 if(bestArm(m)<K.skill)why.push('his best weapon '+Math.round(100*bestArm(m))+' of '+Math.round(100*K.skill));
 if(m.cqc.reading<K.reading)why.push('reading '+Math.round(100*m.cqc.reading)+' of '+Math.round(100*K.reading));
 return{ok:!why.length&&!m.knighted&&m.state!=='dead',why};
};
function dub(H     ,rep     ){
 for(const m of H.men){
  if(m.knighted||m.state==='dead'||!S.householdWorthy(m).ok)continue;
  const best=m.record.deeds.slice().sort((a     ,b     )=>b.worth-a.worth)[0];
  const arm=m.cqc.stick>m.cqc.edged+.05?'poleaxe':'longsword';
  m.knighted={week:H.week,by:H.lord,deed:best?best.text:''};
  m.kit=Object.assign({},m.kit,{weapon:arm,harness:'plate',sidearm:'rondel'});m.kit.shield=null;m.wage=Math.max(m.wage,10);
  /* (6.8) a Gothic harness of hardened steel, made to his own measure (harness.js): his record starts clean */
  m.harness={key:'plate',preset:'gothic',measure:'own',q:1.5,state:{},lost:[],extra:[],mend:0};
  const text=m.name+' is knighted by '+H.lord+'. His greatest deed: '+(best?best.text:'his record as a whole.')+' He is Sir '+m.name.split(' ')[0]+' now, in a harness made to his measure, with a '+(arm==='poleaxe'?'poleaxe':'longsword')+' and a rondel of his own.';
  H.log.unshift({week:H.week,text,knight:m.id});(rep.log||(rep.log=[])).push(text);rep.knighted=(rep.knighted||[]).concat(m.id);
 }
}
})(typeof globalThis!=='undefined'?globalThis:this);
