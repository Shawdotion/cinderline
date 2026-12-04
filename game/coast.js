/* GENERATED from src/coast.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast 7.0 "The Parish" (HOUSEHOLD-ROGUE.md §16.3, builder R): the command and the hall. Under S.coastModel (the
   mode is offered at all) and S.coastRunModel (the run's ledgers), both in S.coastSwitches and S.livingSwitches. Nothing
   here fights and nothing a battle runs reads it: every wrapper below is of the Household's own S-level calls and asks
   for a household of the Old Coast (H.coast, m.coast) before it does anything; anything else goes straight to the base.

   THE WORLD is one Old Coast from one seed: the plan and the register regrown from it (coast-plan.js and coast-folk.js,
   builder G), plus an append-only record of what has been done on it, stamped with the land's date (Julian day numbers;
   the year is shown as it runs from January, though the period began it on 25 March). Any day's land is the plan with the
   record laid over it: who is dead, hired, held, what was taken from whose tenants, every item and whose it was.

   THE HOUSEHOLD AT THE POST is 6.7's H (household.js, called, never edited), grown: the post, the captain and the line of
   captains, the boy who arms the captain, the accounts (what each man is owed, what the post's pay will bring and when),
   the standing orders, the livery. Its cap is the mode's (12) through a wrapper of the hire; THE YARD's eight is untouched.

   THE WEEK has duties, each taking hours from the same waking week (EST 80 h): the watch (a man on the gate by day, two by
   night, the tower and the gate: EST), labour on the post, nursing the hurt, and the ride when there was one. Training
   fills what is left, through a wrapper of S.householdPlanOf: under the week's fifteen hours he works only at the pell and
   the drills, under their twelve he rests. A small household that rides every week trains little: nobody wrote that.

   WAGES are paid weekly from the purse, in the order the captain sets (else the most owed first); the post's own pay comes
   at the quarter days for the men present that day, as late as the treasury of the year is (EST). A man unpaid goes when
   his own circumstances say, never at once: what staying is worth to him (his wage as far as he believes it will be paid,
   from the weeks he has been paid and not; his share of the gains; the mates he has fought beside) against what he could
   get elsewhere (another garrison's pay for a soldier while posts are hiring; day labour for a ploughman far from home;
   his holding for a man of the parish), weighed over a couple of months against what going costs him (what he is owed,
   as far as he believes in it; his land within the captain's reach). No patience is drawn: the same man waits longer
   when he has nowhere to go.

   THE RANSOM is arithmetic on a real estate. What the prisoner can raise by a date is his lands' income less what was
   driven off from his tenants this year, for the months to the term, with his movables and his kin's help (S.coastRaise,
   builder F's; written here in that shape while it is absent). What his captor asks is about a year of what he believes
   from what he can see (S.coastWorth, F's; the same). The prisoner agrees when the asking is within what he believes his
   people can raise in a year; else he sits in the gatehouse at a shilling a week and the asking comes down towards what
   he says he is worth. Payment comes at the feast terms if, at that date, the truth can pay; a default stands as a debt.
   Kept, not sold (the broker is cut from 7.0: §16.12 C5). The gains go by the thirds (Hay 1954, Keen 1965, as recalled).

   KNIGHTHOOD IS KNOWLEDGE (§6). 6.7's bar stands (household.js S.householdWorthy: renown 100, a fight to the death won,
   his best weapon .7, his reading .6), with renown read as what the lord who would dub him knows: each deed counts as the
   beaten man's standing (his rank and renown, falling each time he is beaten), and only as far as a living witness who
   saw it reached the lord (at the quarter days and the Christmas court at Bayeux: the heralds and the prisoner's own word
   in full, the household's own report at half, EST), and the dubbing is only at an occasion where knights were made (the
   Christmas court; a feat of arms there). The harness made to his measure comes only with it (household.js's dub; the
   armoury never sells one). P7 (the before): 6.7's own career runner made 3 knights in 12 runs of up to 100 weeks, all
   by beating rung-8 routiers à outrance, one in week 19.

   THE RIDE goes along the plan's roads at the pace of the slowest (EST on foot 4.5 km/h, in harness 4, laden 3, beasts
   2.5; a horse doubles a man's), by the ford at the day's depth (closed past 1.25 m, waters.js's limit) or the bridge. The
   warning the land gives is sight over the walk: a tower's watch across open strips by day sees far, at dawn and in fog
   much less, a man in a lane between hedge banks a field's length (EST). The bell begins when the watch sees them. THE
   PURSUIT: word reaches the counterpart's head (the bell, if he is within its sound; else a runner), he reckons his men
   against what he believes of yours, gathers, and rides for the road home; the meeting point is where his time first
   comes under yours along it. The player is offered drop the beasts or turn. THE ARMING: how much goes on in the warning,
   from arming.js's own plan for each man (S.armingPlan), the boy arming the captain, the rest in pairs.

   THE COUNTERPART is a household (6.7's engine run headless on register people: the French manor's lord, his son, his men)
   whose men grow by practice as yours do; their hours go back into the register as deltas.

   SAVED in this browser's storage and exported as a file, as 6.7 does (IndexedDB is cut from 7.0: §16.12 C7).

   THE CONTRACT (R, §16.4)
   S.coastModel {on, n, stats}; S.coastRunModel {on, stats}; S.coastSwitches
   W = {v, kind, seed, date, opts, plan:{seed, opts}, reg:{pid: deltas}, log:[{d, kind, text, ...}], items:{id: provenance},
        prisoners:[...], held:[...], counterpart:{H}, households:[H], taken:{parish:{year: {beasts, lt}}}, king}
   S.coastNew(opts) -> W; S.coastSave(W) -> string; S.coastLoad(idOrString) -> W; S.coastExport(W) -> string;
   S.coastImport(str) -> W; S.coastDigest(W) -> hex; S.coastPerson(W, pid) -> row with its deltas
   S.coastWeek(W, opts) -> report; S.coastRide(W, ride) -> {legs, at, warning, by, depth}; S.coastPursuit(W, ride, after)
   S.coastArming(W, H, ids, secs, opts) -> {men:{id:{T, on, left, n, full}}, boy}
   S.coastApply(W, outcome) -> report; S.coastFromYard(save) -> H; S.coastHouse(W) -> H (the household in play)
   S.coastDate(J) -> {y, m, d, wd, text}; S.coastJDN(y, m, d) */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;void P;
if(!S.householdNew||!S.householdModel)return;
const HH=S.householdModel;
const CM=S.coastModel||(S.coastModel={on:true});
const RM=S.coastRunModel||(S.coastRunModel={on:true});
for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])for(const k of ['coastModel','coastRunModel'])if(!L.includes(k))L.push(k);
const on=()=>CM.on===true&&RM.on===true&&HH.on===true;
RM.stats=RM.stats||{weeks:0,rides:0,applied:0,saves:0};
const r2=(x     )=>Math.round(x*100)/100,r1=(x     )=>Math.round(x*10)/10;
const dice=(seed     ,a     ,b     )=>S.livingDice?S.livingDice(seed|0,a|0,b|0):(((Math.imul((seed^a)|0,2654435761)^Math.imul(b|0,40503))>>>0)/4294967296);

/* ---- the numbers (EST unless cited) ------------------------------------------------------------------------------- */
const N=CM.n=Object.assign(CM.n||{},{
 cap:12,                                   // the household of the Old Coast (§19: twelve)
 lt:20/6,                                  // shillings sterling to the livre tournois (EST 6 l.t. to the pound)
 week:{waking:80,train:15,drills:12,labour:6,watchDay:1,watchNight:2,nurse:21,rest:24},   // h; the watch in men on duty
 /* late: quarters after the quarter's end that its pay comes (-1: none, the truce); the indenture's terms paid in advance,
    so "a quarter late" in the 1420s is the pay at the quarter's end, two or three in the 1440s (as recalled; EST) */
 pay:{maa:7,other:3.5,late:[[1428,0],[1435,0],[1444,1],[1449,-1],[1451,2]],gen:[[1428,.85],[1435,.75],[1444,.6],[1449,.2],[1451,.6]],horizon:8,tie:.5,away:.8,labour:.5,
  holding:1,acre:.05,land:2,rich:300,prest:{men:8,maa:4}},   // s. a week (12 d. a day a man-at-arms, 6 d. an archer: as recalled); late in quarters (-1 none: the truce)
 /* his belief that what he is owed will be paid: the king's captain's name at first, then what he has seen (EST): a week
    unpaid takes a tenth off it, a week paid while arrears stand adds a little, arrears cleared add much */
 trust:{start:.9,fall:.9,some:.05,clear:.8},
 ransom:{ask:1,come:.1,keep:1,kin:{lord:.3,knight:.3,squire:.15},beast:.5,kit:{plate:40,gothic:60,transitional:25,brigandine:12,munition:10,mail:8,breastonly:5,jack:2,none:0},sword:3,arms:30},
 stand:{knight:30,lord:25,squire:12,manatarms:6,sergeant:3,archer:3,servant:2,laboureur:1,cottager:.5,priest:0,woman:0},
 deed:{took:1,down:.6,killed:.6,beat:1,fall:.6,heralds:1,prisoner:1,ours:.5},
 booty:{beast:8},
 pace:{foot:4.5,harness:4,laden:3,beasts:2.5,horse:2,fordSlow:120,closed:1.25,detour:1.3},
 sight:{tower:2000,gate:300,lane:60,dawn:.3,dusk:.3,night:.05,fog:.15,rain:.6},
 pursue:{bell:3000,run:2.5,gather:900,ratio:1.2,follow:.5},
 term:365
});
CM.stats=CM.stats||{};

/* ---- the Julian calendar ------------------------------------------------------------------------------------------ */
const jdn=(y     ,m     ,d     )=>{const a=Math.floor((14-m)/12),Y=y+4800-a,M=m+12*a-3;return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-32083;};
function fromJ(J     ){const c=J+32082,d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
 return{y:d-4800+Math.floor(m/10),m:m+3-12*Math.floor(m/10),d:e-Math.floor((153*m+2)/5)+1};}
const WD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],MO=['January','February','March','April','May','June','July','August','September','October','November','December'];
S.coastJDN=jdn;
const gDate=S.coastDate;   // (G's, coast-folk.js: the same Julian reckoning, with the day's feast)
S.coastDate=function(J     ){const o=gDate?Object.assign({},gDate(J)):fromJ(J);o.wd=WD[((J%7)+7)%7];o.text=o.wd+' '+o.d+' '+MO[o.m-1]+' '+o.y;return o;};
/* Easter by the Julian reckoning (the Alexandrian tables the period used) */
function easter(y     ){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,M=Math.floor((d+e+114)/31),D=((d+e+114)%31)+1;return jdn(y,M,D);}
/* the feasts that matter to the ledgers: the quarter days (the captain hears, the post is paid), the ransom terms */
function feasts(y     ){return[{k:'lady',name:'Lady Day',J:jdn(y,3,25),quarter:true},{k:'easter',name:'Easter',J:easter(y),term:true},
 {k:'midsummer',name:'Midsummer',J:jdn(y,6,24),quarter:true,term:true},{k:'michaelmas',name:'Michaelmas',J:jdn(y,9,29),quarter:true,term:true},
 {k:'martinmas',name:'Martinmas',J:jdn(y,11,11)},{k:'christmas',name:'Christmas',J:jdn(y,12,25),quarter:true,term:true,court:true}];}
const feastsIn=(a     ,b     )=>{const out=[];for(let y=fromJ(a).y;y<=fromJ(b).y;y++)for(const f of feasts(y))if(f.J>=a&&f.J<b)out.push(f);return out.sort((x,z)=>x.J-z.J);};
const nextTerm=(J     )=>{for(let y=fromJ(J).y;y<fromJ(J).y+2;y++)for(const f of feasts(y).filter(f=>f.term).sort((a,b)=>a.J-b.J))if(f.J>J)return f;return null;};
const END=jdn(1450,8,12);   // Cherbourg (12 August 1450, as recalled): Normandy is lost in every world
CM.n.end=END;

/* ---- the plan and the register: G's (coast-plan.js, coast-folk.js) ----------------------------------------------------
   The world's plan and register are regrown from its seed and kept beside the record (not saved: the seed makes them).
   The stand-in plan and register this file carried until G's landed are gone. (S.coastPlan is shores.js's landing coast
   since 5.9: G's parish plan has its own name, S.coastParishPlan.) A fight carries only the part of W it reads ({seed,
   plan, reg, taken}), and these read it the same. */
const hidden=(o     ,k     ,v     )=>{Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true});return v;};
function planOf(W     ){if(W._plan)return W._plan;const P=W.plan||{seed:W.seed,opts:W.opts||{}};return S.coastParishPlan?hidden(W,'_plan',S.coastParishPlan(P.seed,P.opts||{})):null;}
function regOf(W     ){if(W._reg)return W._reg;const pl=planOf(W);return pl&&S.coastFolk?hidden(W,'_reg',S.coastFolk(pl)):null;}
/* G's row in the run's terms: his standing by status and role, his trade as the Household's trades name it (for a man of
   the parish hired), his holding in acres (the head of a hearth holds its land), his lands' income and movables in
   l.t., his house (the manor whose household he is of), and his kit: what his house holds that is his (S.coastManifest:
   harness made to his measure; the lord the good sword, the manor's men its bills while they last, the first man of a
   hearth the watch's bill or staff in his chest; anyone else a staff, EST: a stick is in every house). */
const GTRADE     ={ecuyer:'squire',sergeant:'militia',steward:'militia',smith:'smith',craft:'apprentice'};
const KITS=new WeakMap();
function kitsOf(W     ,pl     ,reg     ){
 let K=KITS.get(reg);if(K)return K;K=new Map();hidden(K,'plan',pl);
 const W0={seed:W.seed,plan:W.plan||{seed:W.seed,opts:W.opts||{}}};
 for(const h of pl.hearths){
  const items=[];for(const c of pl.containers)if(c.household===h.id)for(const it of S.coastManifest(W0,c.id))items.push(it);
  const bills=items.filter(it=>it.kind==='weapon'&&it.key==='bill').reduce((a,it)=>a+(it.n||1),0),sword=items.find(it=>it.kind==='weapon'&&/sword/.test(it.key||''));
  let left=bills;const ids=S.coastHearthOf(reg,h.id);
  for(const pid of ids){const r=S.coastRow(reg,pid);if(r.sex!=='M'||r.age<14)continue;
   const mine=items.find(it=>it.kind==='harness'&&it.measure&&it.measure.pid===pid),kit     ={weapon:'staff',harness:mine?mine.preset:null};
   if(r.role==='lord'&&sword)kit.weapon=sword.key;
   else if(h.manor!=null&&left>0){kit.weapon='bill';left--;}
   else{const w=items.find(it=>it.kind==='weapon'&&(it.key==='bill'||it.key==='staff')&&ids.find((i     )=>{const q=S.coastRow(reg,i);return q.sex==='M'&&q.age>=18&&q.age<=60;})===pid);if(w)kit.weapon=w.key;}
   if(r.status==='gentle')kit.sidearm='rondel';
   K.set(pid,kit);}}
 KITS.set(reg,K);return K;
}
function landRow(W     ,reg     ,pid     ){
 const r=S.coastRow(reg,pid);if(!r)return null;
 const pl=planOf(W),h=pl.hearths[r.hearth]||{},role=r.role;
 const status=r.sex==='F'?'woman':role==='lord'?'lord':r.status==='gentle'?'squire':r.status==='clergy'?'priest':role==='servant'||role==='steward'||role==='groom'||role==='cook'||r.trade==='sergeant'||r.trade==='servant'?'servant':r.status==='laboureur'||r.status==='craft'?'laboureur':'cottager';
 const E=r.estate;
 return Object.assign(r,{gtrade:r.trade,trade:GTRADE[r.trade]||'ploughman',status,gentle:r.status==='gentle',arms:r.status==='gentle'?'the arms of '+r.family:null,
  house:h.manor!=null?h.manor:null,manorOf:role==='lord'?h.manor:null,holding:role==='head'&&h.ha?Math.round(h.ha*2.47):0,
  estate:E?+E.income||0:0,movables:E?+E.movables||0:0,kinHelp:E&&E.kinHelp!=null?+E.kinHelp:null,estateOf:E||null,
  kit:Object.assign({},kitsOf(W,pl,reg).get(pid)||{weapon:null,harness:null})});
}
/* (7.0.1) a pid is a row's number; a household man's id ('g53', 'cx0': the field after's panel and THE BOOK ask by whoever
   yielded or was stripped) is nobody of the register, where it read row NaN and threw */
function rowOf(W     ,pid     ){const reg=regOf(W),i=typeof pid==='number'?pid:/^\d+$/.test(String(pid))?+pid:NaN;if(!reg||!Number.isInteger(i)||i<0||i>=reg.n)return null;return landRow(W,reg,i);}
const pidsOf=(reg     )=>{const o=[];if(reg)for(let i=0;i<reg.n;i++)o.push(i);return o;};
S.coastPerson=function(W     ,pid     ){
 const row=rowOf(W,pid);if(!row)return null;
 const d=W.reg&&W.reg[pid];const o=JSON.parse(JSON.stringify(row));
 if(d){for(const k in d)if(k==='X')o.X=Object.assign({},o.X||{},d.X);else o[k]=JSON.parse(JSON.stringify(d[k]));}
 return o;
};
const delta=(W     ,pid     )=>W.reg[pid]||(W.reg[pid]={});
const log=(W     ,kind     ,text     ,x      )=>{W.log.push(Object.assign({d:W.date,kind,text},x||{}));return text;};

/* ---- geometry: where things are on the plan -------------------------------------------------------------------------- */
function at(t     )     {
 if(!t)return null;if(Array.isArray(t)&&typeof t[0]==='number')return t.length===4?[(t[0]+t[2])/2,(t[1]+t[3])/2]:[t[0],t[1]];   // (a rectangle, G's footprints and platforms: its middle)
 if(typeof t.x==='number')return[t.x+(t.w||0)/2,t.y+(t.h||0)/2];
 for(const k of ['at','centre','center','c','platform','fp','pts','poly'])if(t[k]){const a=t[k];
  if(Array.isArray(a)&&Array.isArray(a[0])){let x=0,y=0;for(const p of a){x+=p[0];y+=p[1];}return[x/a.length,y/a.length];}const p     =at(a);if(p)return p;}
 return null;
}
const dist=(a     ,b     )=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* (G's manors carry no name: a manor is called after its parish, the post's 'the post at' it) */
const manorOf=(pl     ,id     )=>{const m=(pl.manors||[]).find((m     )=>m.id===id);if(!m)return null;if(m.name!=null)return m;const p=(pl.parishes||[]).find((q     )=>q.id===m.parish);return Object.assign({},m,{name:p?(m.post?'the post at ':'the manor of ')+p.name:'the manor'});};   // (a copy: nobody writes into a plan)
function postAt(pl     ){const p=(pl.parishes||[]).find((x     )=>x.allegiance==='english')||pl.parishes[0];return at(manorOf(pl,p.manor))||at(p);}
/* (the river's own crossings, not the brooks'; the fords a road goes over first: the others are a farmer's way over, not a lane's) */
function crossings(pl     ){const out=[];for(const R of (pl.rivers||[]).filter((r     )=>r.kind!=='brook')){for(const f of (R.fords||[]).slice().sort((a     ,b     )=>((a.road==null)       )-((b.road==null)       )))out.push({kind:'ford',id:f.id||'ford',at:at(f),name:f.name||'the ford',river:R,road:f.road});
 for(const b of R.bridges||[])out.push({kind:'bridge',id:b.id||'bridge',at:at(b),name:b.name||'the bridge',river:R});}return out;}
/* The roads as a graph (their vertices, joined where they meet within 8 m) and the shortest way along them; where the
   roads do not join, the straight line at a detour (EST). */
function roadGraph(pl     ){
 if(pl._g)return pl._g;
 const V       =[],E       =[],key     =(p     )=>{for(let i=0;i<V.length;i++)if(dist(V[i],p)<8)return i;V.push(p);E.push([]);return V.length-1;};
 for(const R of pl.roads||[]){let prev=-1;for(const p of R.pts||[]){const i=key(p);if(prev>=0&&prev!==i){const d     =dist(V[prev],V[i]);E[prev].push([i,d,R.id]);E[i].push([prev,d,R.id]);}prev=i;}}
 return hidden(pl,'_g',{V,E});
}
function way(pl     ,a     ,b     ){
 const G=roadGraph(pl),near=(p     )=>{let k=-1,d=1e9;for(let i=0;i<G.V.length;i++){const x=dist(G.V[i],p);if(x<d){d=x;k=i;}}return[k,d];};
 const [s,ds]=near(a),[t,dt]=near(b);
 if(s<0||t<0||ds>150||dt>150)return{m:dist(a,b)*N.pace.detour,pts:[a,b],roads:false};
 const D=new Array(G.V.length).fill(Infinity),prev=new Array(G.V.length).fill(-1),done=new Uint8Array(G.V.length);D[s]=0;
 for(;;){let u=-1,best=Infinity;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<best){best=D[i];u=i;}if(u<0||u===t)break;done[u]=1;
  for(const [v,d] of G.E[u])if(D[u]+d<D[v]){D[v]=D[u]+d;prev[v]=u;}}
 if(!isFinite(D[t]))return{m:dist(a,b)*N.pace.detour,pts:[a,b],roads:false};
 const pts=[];for(let u=t;u>=0;u=prev[u])pts.unshift(G.V[u]);
 return{m:D[t]+ds+dt,pts:[a].concat(pts,[b]),roads:true};
}
/* the ford's depth today: G's river, or the stand-in's (a week's rain from the record's weather, as a linear reservoir) */
function depthAt(W     ,cr     ,J     ){
 if(!cr||cr.kind!=='ford')return 0;
 if(S.coastRiver){const R=S.coastRiver(W,J);const v=R&&R.fords&&R.fords[cr.id];if(v!=null)return v;}
 let store=0;for(let d=J-21;d<=J;d++){const w=S.coastWeather?S.coastWeather(W,d):null,rain=w?w.rainMm:(dice(W.seed,0x5241494e,d)<.35?4+14*dice(W.seed,0x5241494f,d):0);store=store*Math.exp(-1/4)+rain;}
 return r2((cr.river&&cr.river.depth0||.45)+store/220);
}

/* ---- the household of the Old Coast ------------------------------------------------------------------------------------ */
const TRADES=()=>S.householdTrades||{};
const SOLDIER     ={manatarms:1,routier:1,archer:1,squire:1,master:1,knight:1,fencer:1,militia:1};
function coastOf(H     ,m     ,J     ){
 if(!m.coast)m.coast={owed:0,belief:N.trust.start,paidW:0,unpaidW:0,purse:0,gains:0,joined:J,term:J+N.term,from:m.coast&&m.coast.from||(SOLDIER[m.trade]?'england':'england-labour'),
  holding:0,near:false,debt:0,ties:{},deeds:[],known:0,ending:null,pid:null,lastPaid:J};
 return m.coast;
}
function houseCoast(H     ,o     ){
 o=o||{};
 if(!H.coast)H.coast={post:o.post||'post',captain:null,boy:{name:'Benet',age:13,X:60,armed:0},line:[],livery:o.livery||{colours:['murrey','blue'],badge:'a white hart'},
  orders:{faith:true,yieldBeaten:false,visors:true,down:'worth',strip:true,plunder:'custom',churches:'spare',interval:true,thirds:'thirds'},
  act:{},duty:{},rideH:{},payOrder:[],pay:{due:[]},owing:{},ended:null,founded:o.J||0,weeks:0,fights:0};
 for(const m of H.men)coastOf(H,m,o.J||0);
 H.lord=o.lord||H.lord||'Sir Ralph Venables';
 return H;
}
const isCoast=(H     )=>!!(H&&H.coast);
const boyLore=(H     )=>S.householdSkill?S.householdSkill(H.coast.boy.X||0,1):.3;
/* the household in play: the newest that has not ended */
S.coastHouse=(W     )=>W&&W.households?W.households.slice().reverse().find((h     )=>!h.coast.ended)||W.households[W.households.length-1]:null;
const liveMen=(H     )=>H.men.filter((m     )=>m.state!=='dead'&&!(m.coast&&m.coast.held));
const fitMen=(H     )=>liveMen(H).filter((m     )=>!S.householdHurt(m));

/* the cap is the mode's: the hire is called with it set for that call only */
const baseHire=S.householdHire;
S.householdHire=function(H     ,id     ){
 if(!on()||!isCoast(H))return baseHire.apply(this,arguments);
 const keep=HH.n.cap;let r;
 try{HH.n.cap=N.cap;r=baseHire.apply(this,arguments);}finally{HH.n.cap=keep;}
 if(r&&r.man){const c=coastOf(H,r.man,H.coast.today||0);const m=r.man;if(m.landPid!=null){c.pid=m.landPid;c.from='parish';c.holding=m.landHolding||0;c.near=true;}}
 return r;
};
/* the week's training gives way to its duties: rest under the drills' hours, the pell and drills only under the week's */
const basePlan=S.householdPlanOf;
S.householdPlanOf=function(H     ,id     ){
 const pl=basePlan.apply(this,arguments);
 if(!on()||!isCoast(H)||!H.coast.act)return pl;
 const a=H.coast.act[id];
 if(a==='rest')pl.act='rest';else if(a==='drills'&&pl.act==='train')pl.arms='drills';
 return pl;
};
/* the captain is armed by the boy (arming.js's hook chose the best man not fighting; at the post it is the boy who does it,
   with what his practice has taught him) */
const baseBefore=S.householdBeforeFight;
S.householdBeforeFight=function(H     ,ctx     ){
 const st=baseBefore.apply(this,arguments);
 if(!on()||!isCoast(H)||!st||!st.duelYard||!st.duelYard.arming||!H.coast.boy||!ctx||!ctx.trial)return st;
 const ids=ctx.trial.men||[];if(ids.length!==1||ids[0]!==H.coast.captain)return st;
 const AR=st.duelYard.arming,lore=boyLore(H);AR.a={lore,name:H.coast.boy.name};
 const hp=(st.duelYard.a||[]).find((f     )=>f&&f.armingHelper);if(hp)hp.skill=Object.assign({},hp.skill,{harness:lore});
 return st;
};
/* knighthood: the bar with renown as the lord knows it, at an occasion where knights were made */
const baseWorthy=S.householdWorthy;
let CTX     =null;
S.householdWorthy=function(m     ){
 if(!on()||!m||!m.coast)return baseWorthy.apply(this,arguments);
 const known=m.coast.known||0,W0=baseWorthy.call(this,Object.assign({},m,{renown:known}));
 const why     =W0.why.map((w     )=>/^renown /.test(w)?'renown known to '+(CTX&&CTX.H?CTX.H.lord:'the lord')+' '+Math.round(known)+' of '+HH.n.knight.renown:w);
 const occ     =!!(CTX&&CTX.occasion);
 if(W0.ok&&!occ)why.push('not at an occasion where knights are made (the Christmas court at Bayeux)');
 return{ok:W0.ok&&occ,why,known};
};

/* ---- standing and deeds ------------------------------------------------------------------------------------------------- */
function standingOf(W     ,pid     ){
 const p=S.coastPerson(W,pid);if(!p)return 1;
 const st=p.sex==='F'?'woman':p.status||'cottager';
 return r2((N.stand[st]!=null?N.stand[st]:1)*(1+(+p.renown||0)/100)*Math.pow(N.deed.fall,+p.lost||0));
}
/* the men's deeds as known: at a hearing, each deed not yet known is known as far as its best witness alive and present */
function hear(W     ,H     ,why     ){
 const out=[],alive=new Set(liveMen(H).map((m     )=>m.id)),held=new Set((W.prisoners||[]).filter((x     )=>x.state==='held'||x.state==='agreed').map((x     )=>x.pid));
 for(const m of liveMen(H)){
  for(const d of m.coast.deeds){if(d.known!=null&&d.known>=1)continue;
   let k=0;for(const w of d.witnesses||[]){
    if(w==='heralds')k=Math.max(k,N.deed.heralds);
    else if(typeof w==='number'&&held.has(w))k=Math.max(k,N.deed.prisoner);
    else if(typeof w==='string'&&alive.has(w))k=Math.max(k,N.deed.ours);}
   if(k>(d.known||0)){d.known=k;d.heard=W.date;out.push({id:m.id,name:m.name,text:d.text,worth:d.worth,known:k});}}
  m.coast.known=r1(m.coast.deeds.reduce((a     ,d     )=>a+(d.worth||0)*(d.known||0),0));
  m.renown=m.coast.known;                               // (6.7's renown bar shows what the lord knows)
 }
 if(out.length)log(W,'hear',H.lord+' hears at '+why+': '+out.map(o=>o.name+', '+o.text+' ('+(o.known>=1?'in full':'from his own household')+')').join('; ')+'.');
 return out;
}
function deedOf(W     ,m     ,kind     ,pid     ,text     ,witnesses     ,extra      ){
 const st=standingOf(W,pid),worth=r1(st*(N.deed[kind]||.5));
 const d=Object.assign({d:W.date,kind,of:pid,worth,text,witnesses:[...new Set(witnesses||[])],known:null},extra||{});
 m.coast.deeds.unshift(d);
 const D=delta(W,pid);D.lost=(D.lost||0)+1;             // his standing falls when he is beaten
 return d;
}

/* ---- the founding ---------------------------------------------------------------------------------------------------- */
const START     ={1424:'the long game: Verneuil, the high water',1435:'the land turns: Arras, the risings',1438:'the hungry years',1444:'the truce',1449:'seventeen months to the end'};
CM.starts=START;
function firstSunday(J     ){while(((J%7)+7)%7!==6)J++;return J;}
/* a man of the land as a man of the household: his body, his hours, his kit from his house (the register's row) */
function manOfRow(W     ,pid     ,fee      ){
 const p=S.coastPerson(W,pid),T=TRADES()[p.trade]||TRADES().ploughman||{label:'Labourer'};
 const m     ={id:'g'+pid,name:p.name,trade:p.trade||'ploughman',tradeLabel:(T.label||'Labourer')+' (of '+(planOf(W).parishes.find((x     )=>x.id===p.parish)||{name:p.parish}).name+')',age:p.age,from:p.parish,
  past:['Born in the parish of '+(planOf(W).parishes.find((x     )=>x.id===p.parish)||{name:p.parish}).name+'.',p.holding?'Holds '+p.holding+' acres of the lord.':'Has no land of his own.'],portraitKey:'oc:'+pid,
  /* (7.0.1) his talent is the register's (G's, drawn once with his body): a die of its own here made him another man when
     hired (Lucas Basire of world 1188: .88 in the parish, 1.09 at the post) */
  body:{pop:p.body&&p.body.pop||'eng1400',age:p.age,seed:p.body&&p.body.seed||pid,stature:1.68,mass:64,strength:1,fitness:1,grip:1},talent:p.talent!=null?+p.talent:r2(.7+.6*dice(W.seed,0x54414c,pid)),nerve:+p.nerve||.4,cond:1,
  X:Object.assign({},p.X||{}),X0:Object.assign({},p.X||{}),habits:{school:'none',lines:{down:0,diag:0,flat:0,up:0},thrust:0},kit:Object.assign({weapon:'staff'},p.kit||{}),
  wage:Math.max(1,Math.round((T.wage||2)*(.8+.4*dice(W.seed,0x57414745,pid)))),wounds:[],lasting:[],
  record:{weeks:0,hours:{pell:0,drill:0,spar:0,wrestle:0},fed:0,answered:0,lists:{fought:0,won:0,lost:0,drawn:0,outrance:0,best:0},melee:{fought:0,won:0},gauntlet:{fought:0,beaten:0},gap:{fought:0,waves:0},outrance:0,downed:0,slain:0,deadDown:0,saved:0,taken:0,deeds:[]},
  renown:0,state:'fit',knighted:null,landPid:pid,landHolding:p.holding||0};
 if(S.bodyDraw){const b=S.bodyDraw(m.body.pop,'M',m.age,lcg(m.body.seed));m.body.stature=r2(b.stature);m.body.mass=Math.round(b.mass);m.body.strength=r2(b.strength.index);m.body.fitness=r2(b.fitness.index);}
 if(m.kit.weapon==null)m.kit.weapon='staff';
 m.cqc={};for(const c of S.householdComps||[])m.cqc[c]=r2(S.householdSkill(m.X[c]||0,m.talent));   // (as the market shows him; his hire reads it again)
 m.fee=fee==null?m.wage:fee;
 return m;
}
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/* who of the land would take service this week: young men of the English parish without land (or with little), not hired,
   not dead, not taken; the youngest and the landless first (their circumstances, not a draw) */
function landMarket(W     ,H     ){
 const reg=regOf(W),out=[],pl=planOf(W),eng=new Set((pl.parishes||[]).filter((p     )=>p.allegiance==='english').map((p     )=>p.id));
 for(const pid of pidsOf(reg)){const p=S.coastPerson(W,pid);if(!p||p.sex==='F'||!eng.has(p.parish)||p.dead||p.hired||p.held||p.age<16||p.age>32||p.status==='priest'||(p.holding||0)>6)continue;
  if(H.men.some((m     )=>m.id==='g'+pid))continue;out.push(p);}
 out.sort((a,b)=>(a.holding||0)-(b.holding||0)||a.age-b.age||a.pid-b.pid);
 return out.slice(0,3).map(p=>manOfRow(W,p.pid));
}
function marketOf(W     ,H     ){
 const eng=(H.market||[]).filter((m     )=>m.landPid==null);
 H.market=eng.concat(landMarket(W,H));
}
function counterpartOf(W     ){
 const pl=planOf(W),reg=regOf(W),fr=(pl.parishes||[]).find((p     )=>p.allegiance==='french');if(!fr)return null;
 const H2=S.householdNew({seed:(W.seed^0x43505254)>>>0,name:(manorOf(pl,fr.manor)||{name:'the French manor'}).name,lord:'the lord of '+fr.name});
 H2.market=[];H2.purse=400;H2.parish=fr.id;
 const ppl=pidsOf(reg).map(pid=>S.coastPerson(W,pid)).filter(p=>p&&p.parish===fr.id&&p.sex!=='F'&&(p.house===fr.manor||p.status==='squire'||p.status==='servant'));
 for(const p of ppl){const m=manOfRow(W,p.pid,0);m.kit=Object.assign({},p.kit);H2.market=[m];S.householdHire(H2,m.id);}
 H2.market=[];H2.log=H2.log.slice(0,4);
 const head=ppl.slice().sort((a,b)=>(b.estate||0)-(a.estate||0))[0];
 return{H:H2,parish:fr.id,manor:fr.manor,head:head?head.pid:null};
}
S.coastNew=function(opts     ){
 if(!on())return null;
 opts=opts||{};
 const seed=(opts.seed>>>0)||1,year=START[opts.year]?+opts.year:1431,J=firstSunday(opts.date||jdn(year,9,29));
 const W     ={v:1,kind:'cinderline.coast',seed,date:J,opts:{year,tile:'two'},plan:{seed,opts:{tile:'two',year}},reg:{},log:[],items:{},prisoners:[],held:[],
  counterpart:null,households:[],taken:{},king:0,fights:[],gone:[],lists:{},driving:null};
 const pl=planOf(W);
 let H=opts.household?opts.household:S.householdNew({seed,name:opts.name||'The post at '+(pl.names&&pl.names.post||'Mesnil'),lord:opts.lord||'Sir Ralph Venables'});
 houseCoast(H,{J,lord:opts.lord});H.coast.today=J;H.coast.founded=J;
 for(const m of H.men){const c=coastOf(H,m,J);c.joined=J;c.term=J+N.term;}
 if(!H.men.length&&opts.captain!==false){
  /* the captain: a squire come over from England (6.7's squire; his name the player's) */
  const c=S.householdOpponent(H,6,77);c.id='c'+(seed>>>0).toString(36);c.fee=0;if(opts.captainName)c.name=opts.captainName;c.past=['A younger son come over from England to make his name in the king\'s wars.'].concat(c.past.slice(0,2));
  H.market=[c].concat(H.market||[]);S.householdHire(H,c.id);H.coast.captain=c.id;
 }else if(!H.coast.captain){const best=H.men.slice().sort((a     ,b     )=>(b.knighted?1:0)-(a.knighted?1:0)||b.renown-a.renown)[0];H.coast.captain=best?best.id:null;}
 H.coast.line=[{id:H.coast.captain,from:J}];
 /* the prest: a quarter's wages for the post's establishment, advanced at the indenture (as recalled; the figures EST) */
 const pr=N.pay.prest,prest=Math.round(13*(pr.maa*N.pay.maa+(pr.men-pr.maa)*N.pay.other));H.purse+=prest;
 H.coast.pay.prestTo=(feastsIn(J,J+120).find(f=>f.quarter)||{J}).J;
 marketOf(W,H);
 W.households.push(H);
 W.counterpart=counterpartOf(W);
 const D=S.coastDate(J),par=pl.parishes;
 log(W,'found',D.text+' (Julian). '+(H.coast.captain?(H.men.find((m     )=>m.id===H.coast.captain)||{}).name+' takes command of ':'The household takes ')+(manorOf(pl,par[0].manor)||{name:'the post'}).name+' for '+H.lord+', captain for the king. Across '+(pl.names&&pl.names.river||'the river')+' lies '+(par[1]?par[1].name:'the French parish')+', in the French obedience. '+(START[year]?year+': '+START[year]+'.':''));
 return W;
};
/* "Take this household to the Old Coast": THE YARD's save, its men with their records, wounds and harness records */
S.coastFromYard=function(save     ){
 const H=S.householdLoad(typeof save==='string'?save:JSON.stringify(save));
 const H2=JSON.parse(JSON.stringify(H));H2.fromYard={name:H.name,week:H.week};H2.plan={};
 for(const m of H2.men)m.coast=null;
 return houseCoast(H2,{});
};

/* ---- the week --------------------------------------------------------------------------------------------------------- */
const RANK     ={none:0,jack:1,breastonly:2,brigandine:3,mail:3,munition:4,transitional:5,plate:6,gothic:6};
function duties(W     ,H     ){
 const men=liveMen(H),fit=men.filter((m     )=>!S.householdHurt(m)),hurt=men.filter((m     )=>S.householdHurt(m)),Wk=N.week;
 const watch=(Wk.watchDay*12+Wk.watchNight*12)*7,nurse=hurt.length*Wk.nurse,n=Math.max(1,fit.length);
 const each=(watch+nurse)/n+Wk.labour,act     ={},duty     ={};
 for(const m of men){
  if(S.householdHurt(m)){duty[m.id]=0;act[m.id]='rest';continue;}
  const h=r1(each+(H.coast.rideH[m.id]||0)),left=Wk.waking-h;duty[m.id]=h;
  act[m.id]=left>=Wk.train?'train':left>=Wk.drills?'drills':'rest';
 }
 /* (7.0.1) a man held across the river trains at nobody's pell (he paired at the post with men he was a mile from) */
 for(const m of H.men)if(m.coast&&m.coast.held){duty[m.id]=0;act[m.id]='rest';}
 H.coast.act=act;H.coast.duty=duty;
 return{watch,nurse,each:r1(each),act,duty};
}
const lateOf=(y     )=>{for(const [Y,q] of N.pay.late)if(y<Y)return q;return 2;};
/* how far any garrison of the year can be believed to pay (another post is no better than the treasury behind it: EST) */
const genOf=(y     )=>{for(const [Y,g] of N.pay.gen)if(y<Y)return g;return .6;};
/* the post's pay for the quarter, for the men present on the quarter day by what they have (EST: a man-at-arms with harness of
   mail or better and his weapon at 12 d. a day, any other at 6 d.), due when the treasury of the year pays (none in the truce) */
function quarterPay(W     ,H     ,f     ){
 /* (the first quarter was advanced at the indenture: the prest) */
 if(H.coast.pay.prestTo&&f.J<=H.coast.pay.prestTo)return;
 const men=liveMen(H),y=fromJ(f.J).y,q=lateOf(y+(fromJ(f.J).m-1)/12);
 const maa=men.filter((m     )=>RANK[m.kit.harness||'none']>=3&&m.kit.weapon),sum=Math.round(13*(maa.length*N.pay.maa+(men.length-maa.length)*N.pay.other));
 if(q<0){log(W,'pay','The quarter to '+f.name+': '+men.length+' men at the post, but in the truce the treasury at Rouen pays nothing.');return;}
 H.coast.pay.due.push({J:f.J+Math.round(q*91.3),sum,for:f.name+' '+y,men:men.length,maa:maa.length});
 log(W,'pay','The quarter to '+f.name+' '+y+': '+men.length+' men present ('+maa.length+' as men-at-arms); '+sum+' s. due '+(q?'in '+q+' quarter'+(q>1?'s':''):'now')+'.');
}
function wages(W     ,H     ,rep     ){
 const men=liveMen(H);let paidAll=0;const unpaid=[],left=[];
 for(const d of H.coast.pay.due.slice())if(d.J<=W.date){H.purse+=d.sum;H.coast.pay.due.splice(H.coast.pay.due.indexOf(d),1);rep.log.push('The pay for the quarter to '+d.for+' comes from Rouen: '+d.sum+' s.');}
 const order=men.slice().sort((a     ,b     )=>{const ia=H.coast.payOrder.indexOf(a.id),ib=H.coast.payOrder.indexOf(b.id);return(ia<0?1e3:ia)-(ib<0?1e3:ib)||b.coast.owed-a.coast.owed||a.wage-b.wage||(a.id<b.id?-1:1);});
 for(const m of order){const c=m.coast;
  if(m.id===H.coast.captain)continue;               // the captain is paid by the purse he keeps: he draws no wage from it
  const T=N.trust;
  if(H.purse>=m.wage){H.purse-=m.wage;paidAll+=m.wage;c.paidW++;c.lastPaid=W.date;
   const o0=c.owed;if(c.owed>0&&H.purse>0){const x=Math.min(c.owed,H.purse);H.purse-=x;c.owed-=x;paidAll+=x;}
   /* his arrears paid are what he has seen: the more of them cleared, the more he believes in the rest */
   c.belief=r2(c.belief+(1-c.belief)*(o0>0?T.clear*(o0-c.owed)/o0:T.clear)+(c.owed>0?(1-c.belief)*T.some:0));}
  else{c.owed+=m.wage;c.unpaidW++;unpaid.push(m);c.belief=r2(c.belief*T.fall);}
 }
 if(H.coast.boy&&H.purse>=1)H.purse-=1;               // the boy's keep (EST a shilling a week)
 rep.log.push('Wages paid '+Math.round(paidAll)+' s'+(unpaid.length?'.; unpaid this week: '+unpaid.map(m=>m.name.split(' ')[0]).join(', ')+' (owed '+unpaid.map(m=>Math.round(m.coast.owed)).join(', ')+' s.)':'')+'. The purse: '+Math.round(H.purse)+' s.');
 /* who goes: what staying is worth against what going is, over a couple of months, against what going costs him */
 for(const m of men){const c=m.coast;if(!(c.owed>0))continue;const why=leaveReckon(W,H,m);
  if(why.go){S.householdDismiss(H,m.id);c.ending={kind:'deserted',d:W.date,owed:Math.round(c.owed),to:why.to};H.coast.owing[m.id]=Math.round(c.owed);
   W.gone=W.gone||[];W.gone.push({man:m,d:W.date,to:why.to});if(c.pid!=null)delta(W,c.pid).hired=null;
   left.push(m);rep.log.push(log(W,'left',m.name+' leaves the post, owed '+Math.round(c.owed)+' s., unpaid '+c.unpaidW+' weeks in all: he goes to '+why.to+'.',{id:m.id}));}}
 return{paid:Math.round(paidAll),unpaid:unpaid.map(m=>m.id),left:left.map(m=>m.id)};
}
/* what staying and going are worth to him (s. a week), and what going costs him (s.) */
function leaveReckon(W     ,H     ,m     ){
 const c=m.coast,Np=N.pay,b=c.belief!=null?c.belief:N.trust.start,y=fromJ(W.date).y;
 const weeks=Math.max(4,(W.date-c.joined)/7),gain=c.gains/weeks;
 const ties=Object.keys(c.ties||{}).filter(id=>H.men.some((x     )=>x.id===id&&x.state!=='dead')).length*Np.tie;
 const stay=m.wage*b+gain+ties;
 const truce=y>=1444&&y<1449;
 let away,to;
 if(c.from==='parish'){away=Np.holding+Np.acre*(c.holding||0);to='his own people in the parish';}
 else if(SOLDIER[m.trade]&&!truce){away=Np.away*m.wage*genOf(y);to='another garrison';}
 else if(SOLDIER[m.trade]){away=Np.away*m.wage*.5;to='the free companies of the truce';}
 else{away=Np.labour;to='day labour in the towns, far from home';}
 const cost=c.owed*b+(c.debt||0)+(c.near?Np.land*(c.holding||0):0);
 const net=Np.horizon*(away-stay);
 return{go:net>cost,net:r1(net),cost:r1(cost),stay:r2(stay),away:r2(away),b:r2(b),to};
}
S.coastLeaveReckon=(W     ,m     )=>leaveReckon(W,S.coastHouse(W),m);
/* the counterpart's week: 6.7's engine, headless, its men's practice back into the register */
function counterpartWeek(W     ,opts     ){
 const C=W.counterpart;if(!C||!C.H)return null;
 if(opts&&opts.counterpart===false)return null;
 const keep=HH.n.pay.stipend;let rep;
 try{HH.n.pay.stipend=C.H.men.reduce((a     ,m     )=>a+m.wage,0);rep=S.householdWeek(C.H);}finally{HH.n.pay.stipend=keep;}
 C.H.market=[];
 for(const m of C.H.men)if(m.landPid!=null){const D=delta(W,m.landPid);D.X=Object.assign({},m.X);D.wounds=m.wounds.length?m.wounds.map((w     )=>({region:w.region,left:w.left})):null;}
 return{pairs:Object.keys(rep.men).length};
}
S.coastWeek=function(W     ,opts     ){
 if(!on()||!W)return null;
 opts=opts||{};
 const H=S.coastHouse(W);if(!H||H.coast.ended)return{ended:H&&H.coast.ended};
 const J0=W.date,J1=J0+7,F=feastsIn(J0,J1),court=F.some(f=>f.court);
 H.coast.today=J0;
 const rep     ={date:J0,text:S.coastDate(J0).text,log:[],feasts:F.map(f=>f.name)};
 /* (7.0.1) beasts still on the road when the week goes on: the pursuit came up with them and the household did not turn,
    so they were left to it (they had stayed driven for ever, never sold and never given back, their lord's year short) */
 if(W.driving&&W.driving.beasts>0){S.coastDrop(W);rep.log.push('The pursuers came up with the beasts on the road, and the household left them.');}
 CTX={W,H,occasion:false};
 try{
  /* the quarter days: the captain hears, the post's pay is reckoned */
  for(const f of F)if(f.quarter){rep.heard=(rep.heard||[]).concat(hear(W,H,f.name+(f.court?' (the Christmas court at Bayeux)':'')));quarterPay(W,H,f);}
  rep.duties=duties(W,H);
  /* training: 6.7's week, with the duties' plan; its wages netted to nothing (the coast pays its own, below) */
  const jobs=opts.train===false?[]:S.householdWeekJobs(H),res=[];
  for(const j of jobs){const r=j.run();r.pair=j.pair;res.push(r);}
  CTX.occasion=court;
  const keep=HH.n.pay.stipend;let wr;
  try{HH.n.pay.stipend=H.men.reduce((a     ,m     )=>a+m.wage,0);wr=S.householdWeekEnd(H,res);}finally{HH.n.pay.stipend=keep;}
  rep.training=wr;rep.log.push(...wr.log.filter((l     )=>!/^Wages /.test(l)));
  if(wr.knighted)for(const id of wr.knighted){const m=H.men.find((x     )=>x.id===id);if(m)log(W,'knight',m.knighted&&m.name+' is knighted by '+H.lord+' at the Christmas court at Bayeux, for deeds he knows of: '+m.coast.deeds.filter((d     )=>d.known).slice(0,3).map((d     )=>d.text).join(' ')+' A harness made to his measure comes with it.',{id});}
  rep.wages=wages(W,H,rep);
  rep.terms=ransomWeek(W,H,J0,J1);
  rep.counterpart=counterpartWeek(W,opts);
  for(const id in H.coast.rideH)H.coast.rideH[id]=0;
 }finally{CTX=null;}
 W.date=J1;H.coast.today=J1;H.coast.weeks++;RM.stats.weeks++;
 marketOf(W,H);
 endings(W,H,rep);
 log(W,'week','The week to '+S.coastDate(J1-1).text+'. '+rep.log.join(' '),{men:H.men.length,purse:Math.round(H.purse)});
 return rep;
};

/* ---- endings ---------------------------------------------------------------------------------------------------------- */
const LEADER     ={squire:1,manatarms:1,routier:1,knight:1,master:1};
function endings(W     ,H     ,rep     ){
 const out     =rep.endings=[];
 for(const m of H.fallen){if(m.coast&&!m.coast.ending){m.coast.ending={kind:/wound|died/.test(m.died&&m.died.how||'')?'died of wounds':'killed',d:W.date,how:m.died&&m.died.how};out.push(m.name+': '+m.coast.ending.kind);}}
 /* the term of his indenture: he goes home if he is rich enough, else stays on */
 for(const m of liveMen(H).slice()){const c=m.coast;if(W.date<c.term)continue;
  if(c.purse>=N.pay.rich&&m.id!==H.coast.captain){S.householdDismiss(H,m.id);c.ending={kind:'gone home',d:W.date,purse:Math.round(c.purse)};out.push(log(W,'home',m.name+'\'s indenture is up and he goes home with '+Math.round(c.purse)+' s.',{id:m.id}));}
  else c.term+=N.term;}
 /* the captain dead: the next by his record and standing, if anyone is one; the dead man's harness to him as the will says */
 const cap=H.men.find((m     )=>m.id===H.coast.captain);
 if(!cap){
  const dead=H.fallen.find((m     )=>m.id===H.coast.captain);
  /* one of rank, or a man whose known deeds make him one (EST: 10 known), the best known first */
  /* (a man held by the other side can be confirmed: he commands when he is bought back) */
  const heir=H.men.filter((m     )=>m.state!=='dead').filter((m     )=>m.knighted||LEADER[m.trade]||(m.coast.known||0)>=10).sort((a     ,b     )=>(b.coast.known||0)-(a.coast.known||0)||(a.id<b.id?-1:1))[0];
  if(heir){H.coast.captain=heir.id;H.coast.line.push({id:heir.id,from:W.date});
   let will='';if(dead&&dead.harness&&RANK[dead.harness.preset]>RANK[heir.harness&&heir.harness.preset||'none']&&!(dead.coast&&dead.coast.stripped)){
    heir.kit.harness=dead.kit.harness;heir.harness=Object.assign(JSON.parse(JSON.stringify(dead.harness)),{measure:{H:dead.body.stature,M:dead.body.mass}});
    will=' By the will, '+dead.name.split(' ')[0]+'\'s harness goes to him: made to another man\'s measure.';}
   out.push(log(W,'captain',H.lord+' confirms '+heir.name+' as captain of the post.'+will,{id:heir.id}));}
  else if(H.men.length){H.coast.ended={kind:'broken',d:W.date,why:'the captain is dead and nobody here is one'};}
 }
 /* nobody at the post: the end, unless one of them held can still be bought back from the purse */
 const buy=H.men.some((m     )=>m.state!=='dead'&&m.coast&&m.coast.held&&H.purse>=m.coast.held.asked*N.lt);
 if(!liveMen(H).length&&!buy&&!H.coast.ended)H.coast.ended={kind:H.men.length||H.fallen.length>=((W.gone||[]).length)?'destroyed':'broken',d:W.date,why:H.men.length?'all taken':H.fallen.length>=((W.gone||[]).length)?'all dead':'the men gone with the pay'};
 if(W.date>=END&&!H.coast.ended)H.coast.ended={kind:'fallen with Normandy',d:W.date,why:'Cherbourg is given up on 12 August 1450'};
 if(H.coast.ended){out.push(log(W,'end','The household\'s story ends: '+H.coast.ended.kind+' ('+H.coast.ended.why+').'));}
 return out;
}
S.coastRetire=function(W     ){const H=S.coastHouse(W);if(!H||H.coast.ended)return null;H.coast.ended={kind:'home rich',d:W.date,why:'the captain goes home with '+Math.round(H.purse)+' s.'};log(W,'end','The captain goes home rich, with '+Math.round(H.purse)+' s.');return H.coast.ended;};

/* ---- the ransom ledger ------------------------------------------------------------------------------------------------- */
/* the truth: what he can raise by a date, in l.t. (S.coastRaise, which the fights read too) */
/* the farming year runs from Michaelmas, when rents were reckoned (as recalled): beasts taken in it lower that year's income */
const fyOf=(J     )=>{const y=fromJ(J).y;return J>=jdn(y,9,29)?y:y-1;};
function takenFrom(W     ,parish     ,a     ,b     ){let n=0;for(let y=a;y<=b;y++){const T=W.taken[parish]&&W.taken[parish][y];if(T)n+=T.beasts;}return n;}
/* (from: the day he was taken; his income comes in for the months from then to the term) */
function raise(W     ,pid     ,J     ,from     ){
 const p=S.coastPerson(W,pid);if(!p)return 0;
 const y=fromJ(J).y,f0=from==null?W.date:from,lost=Math.min(p.estate||0,takenFrom(W,p.parish,fyOf(Math.min(f0,J)),fyOf(J))*N.ransom.beast),months=clamp((J-f0)/30.4,0,12);
 /* his kin's help, a share of their means: an heir with no lands of his own is bought back from his father's (G's estate.father) */
 const fa=p.estateOf&&p.estateOf.father!=null&&!(p.estate>0)?S.coastPerson(W,p.estateOf.father):null;
 const kin=(p.kinHelp!=null?p.kinHelp:N.ransom.kin[p.status]||0)*((p.estate||0)||(fa&&fa.estate)||0);
 return r1(((p.estate||0)-lost)*months/12+(p.movables||0)+kin-(p.paid&&+p.paid[y]||0));
}
/* what the captor believes he is worth: as the fight priced it from what he saw (F's S.coastWorth at the yield), or from
   what the record says he wore */
function worth(W     ,by     ,pid     ,seen     ){
 if(seen&&seen.believed!=null)return{believed:seen.believed,claimed:seen.claimed,seen:seen.seen||[]};
 const p=S.coastPerson(W,pid)||{},K=N.ransom.kit,h=seen&&seen.harness||p.kit&&p.kit.harness||'none';
 const arms=p.status==='squire'||p.status==='lord'||p.status==='knight',sword=/sword/.test(p.kit&&p.kit.weapon||'');
 const kit=(K[h]||0)+(sword?N.ransom.sword:0),believed=r1(kit*2.5+(arms?N.ransom.arms:0));
 const onMap=(planOf(W).parishes||[]).some((x     )=>x.id===p.parish);
 const claimed=r1(Math.max(kit*1.5,onMap?.8*(p.estate||0):0));
 return{believed,claimed,seen:[h,sword?'a good sword':null,arms?'arms on his surcoat':null].filter(Boolean)};
}
function takePrisoner(W     ,H     ,pid     ,by     ,seen     ){
 const w=worth(W,by,pid,seen),p=S.coastPerson(W,pid)||{name:'a man'};
 const X={pid,name:p.name,by,d:W.date,believed:w.believed,claimed:w.claimed,seen:w.seen,asked:r1(N.ransom.ask*Math.max(w.believed,w.claimed)),state:'held',paid:0,owed:0,terms:[],cost:0};
 W.prisoners.push(X);delta(W,pid).held={by:H.name,d:W.date};
 agree(W,X);
 return X;
}
/* he agrees when the asking is within what he believes his people can raise in a year (he knows the truth) */
function agree(W     ,X     ){
 if(X.state!=='held')return false;
 const can=raise(W,X.pid,W.date+365,W.date);
 if(X.asked<=can){X.state='agreed';const t1     =nextTerm(W.date),t2     =t1&&nextTerm(t1.J);X.owed=X.asked;
  X.terms=[{J:t1.J,feast:t1.name,sum:r1(X.asked/2)},{J:t2.J,feast:t2.name,sum:r1(X.asked-X.asked/2)}];
  log(W,'ransom',X.name+' agrees a ransom of '+X.asked+' l.t. ('+Math.round(X.asked*N.lt)+' s.), half at '+t1.name+' and half at '+t2.name+'.',{pid:X.pid});return true;}
 return false;
}
function thirds(W     ,H     ,g     ,byId     ,what     ){
 const cap=H.coast.captain,tm=H.coast.orders.thirds==='chest';let man=0,captain=0,king=0;
 if(tm){king=g/9;captain=g-king;}
 else if(byId===cap||!H.men.some((m     )=>m.id===byId)){king=g/3;captain=g-king;}
 else{man=2*g/3;king=g/9;captain=g-man-king;}
 H.purse+=captain;W.king+=king;
 const m=H.men.find((x     )=>x.id===byId);if(m&&man){m.coast.purse+=man;m.coast.gains+=man;}
 const text=what+': '+Math.round(g)+' s.'+(man?' '+m.name.split(' ')[0]+' '+Math.round(man)+',':'')+' the captain '+Math.round(captain)+', '+H.lord+' for the king '+Math.round(king)+'.';
 return{man:r1(man),captain:r1(captain),king:r1(king),text};
}
function ransomWeek(W     ,H     ,J0     ,J1     ){
 const out=[];
 for(const X of W.prisoners){
  /* (7.0.1) a dead man's people pay no ransom for him (they had been paying his terms from his estate) */
  if((X.state==='held'||X.state==='agreed')&&(W.reg[X.pid]||{}).dead){X.state='dead';delta(W,X.pid).held=null;out.push(log(W,'ransom',X.name+' is dead: there is no ransom for him.',{pid:X.pid}));continue;}
  if(X.state==='held'){X.cost++;if(H.purse>=N.ransom.keep)H.purse-=N.ransom.keep;else H.coast.debt=(H.coast.debt||0)+N.ransom.keep;
   /* sitting in the gatehouse: once a month the asking comes down towards what he says he is worth */
   if((W.date-X.d)%28<7&&W.date>X.d){X.asked=r1(Math.max(X.claimed,X.asked*(1-N.ransom.come)));}
   if(agree(W,X))out.push(X.name+' agrees');}
  if(X.state!=='agreed')continue;
  for(const t of X.terms){if(t.paid||t.J>=J1)continue;
   /* what his people have raised by the term since he was taken, less what they have paid already */
   const can=raise(W,X.pid,t.J,X.d);
   if(can>=t.sum){t.paid=W.date;X.paid=r1(X.paid+t.sum);X.owed=r1(X.owed-t.sum);const D=delta(W,X.pid),py=fromJ(t.J).y;D.paid=Object.assign({},D.paid||{});D.paid[py]=r1((+D.paid[py]||0)+t.sum);
    const th=thirds(W,H,t.sum*N.lt,X.by,X.name+'\'s ransom, the term at '+t.feast);out.push(log(W,'ransom',th.text,{pid:X.pid}));}
   else{t.defaults=(t.defaults||0)+1;out.push(log(W,'ransom',X.name+' cannot pay his term at '+t.feast+' ('+t.sum+' l.t.): his people can raise '+Math.max(0,Math.round(can))+'. It stands as a debt, asked again at the next term.',{pid:X.pid}));
    const n=nextTerm(t.J);if(n){t.J=n.J;t.feast=n.name;}}}
  if(X.terms.every((t     )=>t.paid)){X.state='paid';delta(W,X.pid).held=null;out.push(log(W,'ransom',X.name+' is paid for and goes home.',{pid:X.pid}));}
 }
 return out;
}
S.coastTakePrisoner=(W     ,pid     ,by     ,seen     )=>takePrisoner(W,S.coastHouse(W),pid,by,seen);
/* one of ours held by the other side, bought back from the purse at what they ask (the captain's choice; kept, he stays held) */
S.coastRedeem=function(W     ,id     ){
 const H=S.coastHouse(W),m=H&&H.men.find((x     )=>x.id===id);if(!m||!m.coast||!m.coast.held)return{error:'He is not held.'};
 const s=Math.round(m.coast.held.asked*N.lt);if(H.purse<s)return{error:'The purse has '+Math.round(H.purse)+' s.; they ask '+s+' s.'};
 H.purse-=s;const X=W.held.find((x     )=>x.id===id&&!x.back);if(X)X.back=W.date;m.coast.held=null;
 return{ok:true,paid:s,text:log(W,'redeemed',m.name+' is bought back for '+s+' s. and comes home to the post.',{id})};
};
S.coastRansomTruth=(W     ,pid     ,J     ,from     )=>raise(W,pid,J==null?W.date:J,from);
/* (the fights' reading: what he believes his people can raise in a year from now) */
S.coastRaise=(W     ,pid     ,J     ,from     )=>raise(W,pid,J==null||typeof J!=='number'?(W.date||0)+365:J,from==null?W.date||0:from);
S.coastWorthOf=(W     ,by     ,pid     ,seen     )=>worth(W,by,pid,seen);
/* beasts driven off from a parish's tenants this year: their lord can raise less */
S.coastTake=function(W     ,parish     ,beasts     ,by     ){
 const y=fyOf(W.date),T=(W.taken[parish]||(W.taken[parish]={}))[y]||(W.taken[parish][y]={beasts:0});T.beasts+=beasts;
 log(W,'taken',beasts+' beasts driven off from the closes of '+((planOf(W).parishes.find((p     )=>p.id===parish)||{}).name||parish)+(by?' by '+by:'')+'.',{parish,beasts});
 return T;
};

/* ---- the ride, the warning, the pursuit ---------------------------------------------------------------------------------- */
const hourOf=(h     )=>h<5||h>=20?'night':h<7?'dawn':h>=18?'dusk':'day';
function weatherAt(W     ,J     ){if(S.coastWeather)return S.coastWeather(W,J);const x=dice(W.seed,0x57455448,J);return{regime:x<.12?'fog':x<.4?'rain':x<.7?'overcast':'fair',rainMm:x>=.12&&x<.4?6:0};}
function paceOf(H     ,ids     ,opt     ){
 let v=N.pace.foot;
 for(const id of ids){const m=H.men.find((x     )=>x.id===id);if(!m)continue;const w=RANK[m.kit.harness||'none']>=3?N.pace.harness:N.pace.foot;v=Math.min(v,w*(S.householdHurt(m)?.7:1));}
 if(opt&&opt.laden)v=Math.min(v,N.pace.laden);if(opt&&opt.beasts>0)v=Math.min(v,N.pace.beasts);
 if(opt&&opt.horse&&!(opt.beasts>0))v*=N.pace.horse;
 return v/3.6;   // m/s
}
S.coastRide=function(W     ,R     ){
 if(!on())return null;
 const H=S.coastHouse(W),pl=planOf(W),post=postAt(pl);R=Object.assign({by:'ford',hour:6,men:fitMen(H).map((m     )=>m.id),horse:false},R||{});
 const target=(pl.parishes||[]).find((p     )=>R.target!=null&&String(p.id)===String(R.target))||(pl.parishes||[]).find((p     )=>p.allegiance==='french');
 const tAt=at(target),CR=crossings(pl);let cr=CR.find(c=>c.kind===R.by)||CR[0];
 const depth=depthAt(W,cr,W.date);const notes=[];
 if(cr&&cr.kind==='ford'&&depth>N.pace.closed){const b=CR.find(c=>c.kind==='bridge');if(b){notes.push(cr.name+' is in spate ('+depth.toFixed(2)+' m): by '+b.name+'.');cr=b;}}
 const a=way(pl,post,cr.at),b=way(pl,cr.at,tAt),v=paceOf(H,R.men,{horse:R.horse});
 const slowF=cr.kind==='ford'?N.pace.fordSlow*clamp(depth/.5,0,2):0;
 const t0=R.hour*3600,tc=t0+a.m/v+slowF,ta=tc+b.m/v;
 /* the warning: the target's watch sees them come over the last of the open ground, or in the lane only at a field's length */
 const wx=weatherAt(W,W.date),light=N.sight[hourOf(ta/3600)]||1,fog=wx.regime==='fog'?N.sight.fog:wx.regime==='rain'?N.sight.rain:1;
 const lane=hollowOn(pl,b.pts);
 const sight=lane?N.sight.lane:Math.max(N.sight.lane,N.sight.tower*light*fog);
 const warn=Math.min(b.m,sight)/v;
 const ride={by:cr.kind,cross:cr.name,crossAt:cr.at,depth,legs:[{from:'the post',to:cr.name,m:Math.round(a.m),s:Math.round(a.m/v),pts:a.pts},{from:cr.name,to:target.name,m:Math.round(b.m),s:Math.round(b.m/v),pts:b.pts}],
  at:{depart:t0,cross:Math.round(tc),arrive:Math.round(ta),bell:Math.round(ta-warn)},warning:{sight:Math.round(sight),s:Math.round(warn),by:lane?'a man in the lane':'the tower\'s watch',light:hourOf(ta/3600),weather:wx.regime},
  v:r2(v),target:target.id,targetName:target.name,men:R.men.slice(),notes,horse:!!R.horse};
 for(const id of R.men)H.coast.rideH[id]=(H.coast.rideH[id]||0)+r1(2*(a.m+b.m)/v/3600+N.week.rest);
 RM.stats.rides++;
 return ride;
};
/* does the way come up a holloway (a road's sunken stretch, both its ends on the way)? its banks hide them from the tower */
function hollowOn(pl     ,pts     ){
 for(const R of pl.roads||[])for(const h of R.hollow||[]){const a=R.pts[h.a],b=R.pts[h.b];if(a&&b&&pts.some((p     )=>dist(p,a)<5)&&pts.some((p     )=>dist(p,b)<5))return true;}
 return false;
}
const fmtT=(s     )=>{const h=Math.floor(s/3600)%24,m=Math.floor(s%3600/60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
S.coastClock=fmtT;
/* strength as the other side believes it: each man by his best arm and what he wears (EST) */
const HF     ={none:1,jack:1.1,breastonly:1.2,brigandine:1.4,mail:1.4,munition:1.6,transitional:1.8,plate:2,gothic:2};
const strengthOf=(men     )=>r2(men.reduce((a     ,m     )=>a+(.3+Math.max(m.cqc.edged||0,m.cqc.stick||0,m.cqc.bayonet||0))*(HF[m.kit&&m.kit.harness||'none']||1),0));
S.coastPursuit=function(W     ,ride     ,after     ){
 if(!on()||!ride)return null;
 after=after||{};
 const H=S.coastHouse(W),pl=planOf(W),C=W.counterpart;if(!C||!C.H)return{pursue:false,why:'nobody to pursue'};
 const manor=at(manorOf(pl,C.manor))||at(pl.parishes.find((p     )=>p.id===C.parish));
 const church=at((pl.buildings||[]).find((b     )=>b.id===(pl.parishes.find((p     )=>p.id===C.parish)||{}).church))||at(pl.parishes.find((p     )=>p.id===C.parish));
 const dB=church&&manor?dist(church,manor):0;
 const word=ride.at.bell+(dB<=N.pursue.bell?0:dB/N.pursue.run);
 const theirs=C.H.men.filter((m     )=>{const r=m.landPid!=null&&W.reg[m.landPid]||{};return m.state!=='dead'&&!S.householdHurt(m)&&!r.held&&!r.dead&&!(r.down&&r.down.d===W.date);});
 const ours=(after.men||ride.men).map((id     )=>H.men.find((m     )=>m.id===id)).filter((m     )=>m&&m.state!=='dead'&&!(m.coast&&m.coast.held));
 /* (7.0.1) nobody of yours on the road home (all dead or taken): nobody to ride after, where he 'believed his eight more
    than your none' and the player was offered TURN AND HOLD with nobody to hold it */
 if(!ours.length)return{pursue:false,why:'none of yours is on the road home',theirs:theirs.length,strength:{theirs:r2(strengthOf(theirs)),ours:0},meet:null,drop:null};
 const sT=strengthOf(theirs)*(1+N.pursue.follow),sO=strengthOf(ours)*(after.seen!=null?after.seen:1);
 const pursue=sT>=N.pursue.ratio*sO&&theirs.length>0;
 const go=word+N.pursue.gather,vp=N.pace.foot*N.pace.horse/3.6;
 const leave=after.leaveAt!=null?after.leaveAt:ride.at.arrive+600;
 const meetOn=(beasts     )=>{
  const vh=paceOf(H,ours.map((m     )=>m.id),{beasts,laden:after.laden});
  const route=[].concat(ride.legs[1].pts.slice().reverse(),ride.legs[0].pts.slice().reverse());let s=0;
  for(let i=0;i<route.length;i++){if(i)s+=dist(route[i-1],route[i]);
   const steps=i?Math.max(1,Math.ceil(dist(route[i-1],route[i])/25)):1;
   for(let k=1;k<=steps;k++){const p=i?[route[i-1][0]+(route[i][0]-route[i-1][0])*k/steps,route[i-1][1]+(route[i][1]-route[i-1][1])*k/steps]:route[0];
    const sh=i?s-dist(route[i-1],route[i])*(1-k/steps):0,th=leave+sh/vh,tp=go+dist(manor,p)*N.pace.detour/vp;
    if(tp<=th){const atX=dist(p,ride.crossAt)<60;return{at:p,t:Math.round(th),where:atX?ride.cross:'the road home, '+Math.round(sh)+' m out',crossing:atX,v:r2(vh)};}}}
  return null;};
 const P0={pursue,word:Math.round(word),go:Math.round(go),theirs:theirs.length,strength:{theirs:r2(sT),ours:r2(sO)},
  why:pursue?'he believes his '+theirs.length+' and the parish that follows him are more than your '+ours.length:'he reckons your '+ours.length+' too strong for his '+theirs.length+' and stays behind his moat',
  meet:pursue?meetOn(after.beasts||0):null,drop:pursue&&after.beasts>0?meetOn(0):null};
 return P0;
};

/* ---- the arming: how much goes on in the time there is (arming.js's own plan for each man) ------------------------------- */
S.coastArming=function(W     ,H     ,ids     ,secs     ,opts     ){
 if(!on()||!S.armingPlan)return null;
 opts=opts||{};H=H||S.coastHouse(W);
 const men=ids.map((id     )=>H.men.find((m     )=>m.id===id)).filter(Boolean),out     ={men:{},boy:null};
 const HC=H.coast||{},boy=opts.boy===false||!HC.boy?null:{lore:boyLore(H),name:HC.boy.name};
 const planFor=(m     ,helper     )=>{
  const keep=S.settings;let s;
  try{S.settings=S.householdTrialSettings(H,{kind:'lists',men:[m.id],rung:1,arms:'sharps',arming:'none'});if(!S.settings)return null;s=new S((W.seed^0x41524d)>>>0||1);}finally{S.settings=keep;}
  const u=s.units.find((x     )=>x.kept===m.id);if(!u||!u.harness||!u.harness.pieces||!u.harness.pieces.length)return{T:0,pieces:[],undone:[],helper:null};
  return S.armingPlan(s,u,{pieces:u.harness.pieces},helper,{bare:true});};
 /* the captain by the boy; the rest in pairs, each arming the other in turn, the heavier harness first (EST) */
 const cap=men.find((m     )=>m.id===HC.captain);
 const rest=men.filter((m     )=>m!==cap).sort((a     ,b     )=>(RANK[b.kit.harness||'none']-RANK[a.kit.harness||'none'])||(a.id<b.id?-1:1));
 /* the acts in his plan's order, each on only if it is finished in the time there is (one begun and not finished is not on) */
 const fill=(m     ,plan     ,t0     )=>{let t=t0,acts=0;const got=[],left=[];for(const p of plan.pieces){if(t+p.T<=secs){t+=p.T;acts++;got.push(...p.ids);}else left.push(...p.ids);}
  out.men[m.id]={T:r1(plan.T),start:r1(t0),on:got,left,n:plan.pieces.length,done:acts,full:!left.length,undone:plan.undone.length,skipped:(plan.skipped||[]).length,helper:plan.helper&&plan.helper.name||null};return t0+plan.T;};
 if(cap){const pl=planFor(cap,boy);if(pl)fill(cap,pl,0);if(boy)out.boy={name:boy.name,lore:r2(boy.lore)};}
 for(let i=0;i<rest.length;i+=2){const a=rest[i],b=rest[i+1];
  const pa=planFor(a,b?{lore:b.cqc.harness||0,name:b.name}:null);if(!pa)continue;const t=fill(a,pa,0);
  if(b){const pb=planFor(b,{lore:a.cqc.harness||0,name:a.name});if(pb)fill(b,pb,Math.min(t,secs));}}
 if(boy&&cap&&opts.practise!==false){H.coast.boy.X=(H.coast.boy.X||0)+.5;H.coast.boy.armed++;}   // each arming is practice for the boy
 return out;
};
/* register people armed in the time they had: the counterpart's own men by the pairs of his household, anyone else of the
   parish in a household of a night (the man and the neighbour beside him), each from what his house holds */
function rowsArming(W     ,pids     ,secs     ){
 const out     ={},C=W.counterpart,byG=new Map(C&&C.H?C.H.men.filter((m     )=>m.landPid!=null).map((m     )=>[m.landPid,m.id]):[]);
 const mine=pids.filter((p     )=>byG.has(p)),rest=pids.filter((p     )=>!byG.has(p));
 if(mine.length){const A=S.coastArming(W,C.H,mine.map((p     )=>byG.get(p)),secs,{boy:false,practise:false});if(A)for(const p of mine)if(A.men[(byG.get(p)       )])out[p]=A.men[(byG.get(p)       )];}
 for(let i=0;i<rest.length;i+=8){
  const T=S.householdNew({seed:(W.seed^0x41524d52^i)>>>0||1,name:'the parish'});T.purse=1e6;
  for(const p of rest.slice(i,i+8)){const m=manOfRow(W,p,0);T.market=[m];S.householdHire(T,m.id);}
  const A=S.coastArming(W,T,T.men.map((m     )=>m.id),secs,{boy:false,practise:false});
  if(A)for(const m of T.men)if(A.men[m.id])out[m.landPid]=A.men[m.id];}
 return out;
}
/* What each side has on when a fight begins (R's reckoning for F's settings; the stand-in below applies it). A raid: the
   household armed in the hall at leisure, the parish in the warning the watch gave. Defending the post: the other way
   round. At a crossing both rode out armed, the pursuers in the time it took to gather. In the lists, each at his end. */
S.coastFightArming=function(W     ,fight     ){
 if(!on()||!W||!fight||!S.armingPlan)return null;
 const H=S.coastHouse(W),k=fight.kind,warn=fight.warning!=null?+fight.warning:k==='crossing'?N.pursue.gather:Infinity;
 const oursT=k==='defend'?warn:Infinity,foesT=k==='raid'?warn:k==='crossing'?N.pursue.gather:Infinity;
 const men=(fight.men||[]).filter((id     )=>H.men.some((m     )=>m.id===id&&m.state!=='dead'));
 const A=S.coastArming(W,H,men,oursT,{practise:false}),pids=(fight.foes&&fight.foes.pids||[]).slice();
 return{warning:isFinite(warn)?Math.round(warn):null,ours:A?A.men:{},boy:A&&A.boy,foes:isFinite(foesT)?rowsArming(W,pids,foesT):{},secs:{ours:isFinite(oursT)?Math.round(oursT):null,foes:isFinite(foesT)?Math.round(foesT):null}};
};

/* ---- a fight's outcome into the record ------------------------------------------------------------------------------------
   F's P.coastOutcome() (or the stand-in's, of the same shape): the men's states, the down, the yielded and by whom, those
   who left by which way and what they saw, items with provenance, witnesses and what each saw, deeds. The men's wounds,
   learning and harness go through 6.7's own trial apply (household.js), its prizes and renown kept out (the coast keeps
   its own); the rest is the ledgers'. */
S.coastApply=function(W     ,O     ){
 if(!on()||!W||!O)return null;
 const H=S.coastHouse(W),rep     ={log:[],deeds:[],prisoners:[],dead:[]};
 const ids=Object.keys(O.men||{}),kind=O.kind||'raid',pl=planOf(W);
 CTX={W,H,occasion:!!O.occasion};
 try{
  if(O.house){const purse=H.purse,ren     ={};for(const m of H.men)ren[m.id]=m.renown;
   const r=S.householdTrialApply(H,{kind:O.house.kind||'melee',men:ids,rung:O.rung||5,arms:'sharps'},O.house);
   H.purse=purse;for(const m of H.men)if(ren[m.id]!=null&&!m.knighted)m.renown=ren[m.id];
   rep.log.push(...(r.log||[]).filter((l     )=>!/^\+/.test(l)));H.log=H.log.filter((l     )=>!(l.week===H.week&&/^The mêlée: /.test(l.text)));}
  /* deeds: who did what to whom, and who saw it (the household's own men there and alive, the prisoner, F's witnesses) */
  const ours=ids.filter(id=>{const s=O.men[id];return s&&s.state!=='dead';});
  const saw     ={};for(const w of O.witnesses||[])for(const d of w.saw||[])(saw[d]=saw[d]||[]).push(w.pid!=null?w.pid:w.id);
  const deeds=(O.deeds||[]).slice();
  for(const y of O.yielded||[])if(!deeds.some((d     )=>d.of===y.pid&&d.by===y.by))deeds.push({by:y.by,of:y.pid,kind:'took'});
  /* (7.0.1) a deed's witnesses are the men the fight says saw it (F's, by the deed's own number: by its place in this list
     they were another deed's, a prisoner who saw nothing of it counted in full), and one 'killed' who lives was put down;
     a deed the fight did not place (a yield taken without faith, the field after's taking) keeps the household's word */
  deeds.forEach((d     )=>{const m=H.men.find((x     )=>x.id===d.by);if(!m||!m.coast||d.of==null)return;
   const p=S.coastPerson(W,d.of)||{name:'a man'},taken=(O.yielded||[]).some((y     )=>y.pid===d.of&&y.by===d.by);
   const fs=(O.foes||{})[d.of],dk=d.kind==='killed'&&fs&&fs.state!=='dead'?'down':d.kind;
   const text=(dk==='took'?'Took '+p.name+'\'s faith':dk==='killed'?'Killed '+p.name:'Put '+p.name+' down')+(kind==='raid'?' in the raid on '+((pl.parishes.find((x     )=>x.id===O.parish)||{}).name||'the parish'):kind==='crossing'?' at the crossing':' defending the post')+'.';
   const wit=(d.id!=null&&O.witnesses?(saw[d.id]||[]):ours).filter((x     )=>x!==m.id).concat(taken?[d.of]:[],kind==='lists'?['heralds']:[]);
   const dd=deedOf(W,m,dk==='took'?'took':dk==='killed'?'killed':'down',d.of,text,wit);rep.deeds.push({id:m.id,name:m.name,text,worth:dd.worth});
   if(O.result==='VICTORY'&&(O.men[m.id]||{}).state!=='down'&&standingOf(W,d.of)>=N.stand.sergeant)m.record.outrance++;
   for(const x of ours)if(x!==m.id)m.coast.ties[x]=(m.coast.ties[x]||0)+1;});
  /* the land's dead, and who saw them die */
  for(const pid in O.foes||{}){const s=O.foes[pid];if(s&&s.state==='dead'){const D=delta(W,+pid);D.dead={d:W.date,by:s.by||null,fight:kind};rep.dead.push(+pid);
   /* (7.0.1) one of the counterpart's own household killed is buried from it: he rode in the pursuit an hour after his
      death, was counted in its strength, armed for the crossing and trained in its weeks */
   const C=W.counterpart,k=C&&C.H?C.H.men.findIndex((m     )=>m.landPid===+pid):-1;
   if(k>=0){const m=C.H.men.splice(k,1)[0];m.state='dead';m.died={how:'killed in the '+kind,d:W.date};(C.H.fallen||(C.H.fallen=[])).unshift(m);}}
   /* (7.0.1) one put down is down that day: he does not ride in the pursuit an hour later */
   else if(s&&s.state==='down')delta(W,+pid).down={d:W.date,fight:kind};}
  /* prisoners into the gatehouse, believed worth from what was seen */
  for(const y of O.yielded||[]){const by=H.men.some((m     )=>m.id===y.by)?y.by:O.result==='VICTORY'?H.coast.captain:null;if(by==null)continue;
   if(((O.foes||{})[y.pid]||{}).state==='dead')continue;   // (7.0.1) he died in their hands: there is nobody to ransom
   const X=takePrisoner(W,H,y.pid,by,y.seen);rep.prisoners.push({pid:y.pid,name:X.name,believed:X.believed,claimed:X.claimed,asked:X.asked,state:X.state});}
  /* our own taken: held by the other side, priced the same way */
  for(const id of ids){const s=O.men[id];if(s&&s.state==='taken'){const m=H.men.find((x     )=>x.id===id);if(m){m.coast.held={by:O.parish||'the French',d:W.date,asked:r1(m.kit.harness&&N.ransom.kit[m.kit.harness]||1)*2};W.held.push({id,d:W.date,asked:m.coast.held.asked});rep.log.push(log(W,'held',m.name+' is taken and held for '+m.coast.held.asked+' l.t.',{id}));}}}
  /* beasts driven off and things carried home: each item with its provenance */
  /* the beasts are the band's who drove them: sold at Bayeux on the market day at the year's price (EST 8 s. a head in the
     1430s), each man's share by the thirds */
  if(O.beasts>0){S.coastTake(W,O.parish||'bosc',O.beasts,H.name);W.driving={beasts:O.beasts,parish:O.parish||'bosc',men:ours.filter(id=>H.men.some((m     )=>m.id===id))};}
  /* (7.0.1) the fight numbers its things from c1 each time: in the record each is the fight's own, or the second fight's
     c1 was written into the history of the first's, under the first's name */
  const fN=W.fights.length+1;
  for(const it of O.items||[]){const id=it.id?'f'+fN+'.'+it.id:'i'+Object.keys(W.items).length;const I=W.items[id]||(W.items[id]={id,kind:it.kind||'thing',def:it.def||null,kg:it.kg||0,measure:it.measure||null,history:[]});
   I.history.push({d:W.date,from:it.from!=null?it.from:null,by:it.by||null,where:kind,how:it.how||'taken'});I.holder=it.by||null;}
  for(const l of O.left||[])delta(W,l.pid).saw=(delta(W,l.pid).saw||[]).concat([{d:W.date,livery:H.coast.livery,kind}]);
  if(ids.includes(H.coast.captain)&&H.coast.boy&&kind!=='crossing'){H.coast.boy.X=(H.coast.boy.X||0)+.5;H.coast.boy.armed++;}   // the boy armed him for it: practice
  /* (7.0.1) the raid spends the week's ride: the same raid at the same hour on the same day, ridden again until it went
     well, was a rematch (THE PLAN reads it; the pursuit's crossing that follows is the same ride) */
  if(kind==='raid')H.coast.rodeOn=W.date;
  H.coast.fights++;W.fights.push({d:W.date,kind,seed:O.seed||null,settings:O.settings||null,result:O.result,reason:O.reason||'',parish:O.parish||null});
  rep.log.push(log(W,'fight',(kind==='raid'?'The raid on ':kind==='crossing'?'The fight at ':'The fight at ')+((pl.parishes.find((x     )=>x.id===O.parish)||{}).name||O.where||'the post')+': '+String(O.reason||O.result).replace(/([^.!?])\s*$/,'$1.')+(rep.prisoners.length?' Prisoners: '+rep.prisoners.map((x     )=>x.name).join(', ')+'.':'')+(O.beasts?' '+O.beasts+' beasts driven home.':''),{seed:O.seed||null}));
  if(O.occasion)hear(W,H,'the lists at Bayeux');
  endings(W,H,rep);
 }finally{CTX=null;}
 RM.stats.applied++;
 return rep;
};

/* ---- the fight: F's settings on K's window, from the world as it stands (7.0 integration) -------------------------------
   The run names the fight (its kind, our men, their pids, the ride it came from) and reckons what the warning let each
   side put on (S.coastFightArming). The window is the plan's (a raid: the bourg's street; a crossing: the ford or the
   bridge, or the road where they meet; defending: the post), at the day and the hour (the ride's arrival or the meeting),
   with the day's river; the side that comes starts on the road it came by. F's S.coastFightSettings makes the fight and
   its P.coastOutcome says how it ended; S.coastOutcomeOf reads that into the record's terms. (The stand-in fight this
   file carried until F's landed, 6.7's mêlée on the green, is gone.) */
const winOf=(f     )=>f.where&&(f.where.window||f.where.rect)?f.where.window||null:f.kind==='crossing'?(f.by||'ford'):f.kind==='defend'?'post':'street';
function atOf(W     ,f     ){
 const s=typeof f.at==='number'?f.at:f.at&&f.at.hour!=null?f.at.hour*3600:10*3600,J=W.date+Math.floor(s/86400),d=fromJ(J),R=S.coastRiver?S.coastRiver(W,J):null;
 return{year:d.y,month:d.m,day:d.d,hour:r2((s%86400)/3600),dow:((((J%7)+7)%7)+1)%7,river:R?{level:R.level,fords:R.fords}:undefined};   // (dow 0 Sunday, as the raise counts it)
}
S.coastFightSettingsOf=function(W     ,fight     ){
 if(!S.coastFightSettings||!W||!fight)return null;
 const H=S.coastHouse(W),pl=planOf(W);
 const men=(fight.men||[]).filter((id     )=>H.men.some((m     )=>m.id===id&&m.state!=='dead'&&!(m.coast&&m.coast.held)));if(!men.length)return null;
 const fr=(pl.parishes||[]).find((p     )=>p.allegiance==='french'),CR=crossings(pl);
 /* where they come from, in plan metres: a raid from the crossing it came over, the pursuers from their manor, an attack
    on the post from the French bank */
 const from=fight.from||(fight.kind==='crossing'?at(manorOf(pl,fr&&fr.manor)):fight.kind==='defend'?at(fr):((CR.find(c=>c.kind===(fight.by||'ford'))||CR[0])||{}).at)||null;
 const where=Object.assign({},fight.where||{});
 if(!where.rect&&!where.window){
  /* a crossing met away from the water: the road where they meet, a window of its own about the meeting point */
  if(fight.kind==='crossing'&&where.at&&where.crossing===false){const c=where.at;where.rect={x0:Math.round(c[0]-120),y0:Math.round(c[1]-90),x1:Math.round(c[0]+120),y1:Math.round(c[1]+90),kind:'road',anchor:[c[0],c[1]]};}
  else where.window=winOf(fight);}
 where.from=where.from||from;
 const hr=typeof fight.at==='number'?(fight.at%86400)/3600:10,light=hr<5||hr>=20.5?'night':hr<6.5?'dawn':hr>=19?'dusk':'day';
 const F=Object.assign({},fight,{men,where,at:atOf(W,fight),light:fight.light||light});
 /* A raid finds the parish where the hour has it (the raise's people at the hour, coast-raise.js): at mass on a Sunday
    morning they are all at the church; else at home, asleep or in the fields, and only the watch who saw them stand at the
    place (EST two, the guet the parish owes). The rest come at the bell, which began when the watch saw them (the ride's
    warning before the window opens), by nerve and distance (F's hue and cry); so do the parish's other men within its
    reach (EST the next thirty by the register's order). Before this the whole parish stood armed in a block at the place
    whatever the hour, and a household of a dozen never once held the street against it. */
 if(fight.kind==='raid'&&fight.foes&&!fight.foes.later){const D=atOf(W,fight),mass=D.dow===0&&D.hour>=8&&D.hour<11;
  const ps=fight.foes.pids.slice(),watch=ps.filter((pid     )=>{const p=S.coastPerson(W,pid);return p&&!p.gentle;}).slice(0,2),present=mass?ps:watch.length?watch:ps.slice(0,1);
  const tgt=fight.parish!=null?fight.parish:(fr||{}).id,more=pidsOf(regOf(W)).filter(pid=>{if(ps.includes(pid))return false;const p=S.coastPerson(W,pid);return p&&String(p.parish)===String(tgt)&&p.sex!=='F'&&!p.dead&&!p.held&&p.status!=='priest'&&p.age>=16&&p.age<=60;}).slice(0,30);
  F.foes={pids:present,later:ps.filter((p     )=>!present.includes(p)).concat(more),plan:fight.foes.plan};
  F.bell=fight.bell||{at:-Math.max(0,+fight.warning||0)};}
 const st=S.coastFightSettings(W,H,F);if(!st)return null;
 /* what the warning let them put on: only those pieces (arming.js's plan, S.coastFightArming); a preset named in a row is
    taken as its pieces, to his own measure (it is his) */
 const AR=fight.arming||(fight.warning!=null||fight.kind==='defend'||fight.kind==='crossing'?S.coastFightArming(W,Object.assign({},fight,{men})):null);
 const PM=S.harnessPiecesModel&&S.harnessPiecesModel.on,HP=S.harnessPresets||{};
 const trim=(f     ,A     )=>{if(!A||!A.left||!A.left.length||!PM||!f.harness)return f;
  const h=typeof f.harness==='string'?(HP[f.harness]&&HP[f.harness].pieces?{preset:f.harness,pieces:HP[f.harness].pieces.slice(),measure:'own'}:null):f.harness;if(!h||!h.pieces)return f;
  const want=new Set(A.on.map((x     )=>String(x).replace(/\.[LR]$/,'').replace(/#.*$/,'')));const pcs=h.pieces.filter((x     )=>want.has(typeof x==='string'?x:x&&x.id));
  const g=Object.assign({},f);g.harness=pcs.length?Object.assign({},h,{pieces:pcs}):null;if(!g.harness)g.harness=undefined;return g;};
 if(AR){const ours=AR.ours||{},foes=AR.foes||{},one=(f     )=>f&&f.coast?trim(f,f.coast.side==='household'?ours[f.coast.pid]:foes[f.coast.pid]):f;
  st.duelYard.a=st.duelYard.a.map(one);st.duelYard.b=st.duelYard.b.map(one);st.coastArming=AR.secs||null;}
 return JSON.parse(JSON.stringify(st));
};
/* F's outcome in the record's terms: our men's states (one who gave himself up is taken), the foes' states and who put
   them down, the prisoners (yielded and heard, and the down taken in the field after) with what the taker believed them
   worth, deeds by our men with who saw each, and 6.7's own reading of the fight for the men's wounds, learning and harness */
S.coastOutcomeOf=function(sim     ,fight     ){
 if(!sim||!sim.coast||!sim.coastOutcome)return null;
 const F=sim.coastOutcome(),ours=new Set(Object.keys(F.men));
 const O     ={kind:F.kind||fight.kind,parish:fight.parish!=null?fight.parish:null,result:F.result,reason:sim.endReason||'',at:F.at,men:{},foes:{},yielded:[],down:[],left:F.left,
  items:F.items,witnesses:[],deeds:[],after:F.after,yields:F.yields,arrivals:F.arrivals,beasts:0};
 for(const id in F.men){const s=F.men[id];O.men[id]=Object.assign({},s,{state:s.state==='yielded'?'taken':s.state==='left'||s.state==='home'?'up':s.state});}
 const killer     ={};for(const d of F.deeds)if(d.kind==='kill'&&d.on!=null)killer[d.on]=d.by;
 for(const pid in F.foes){const s=F.foes[pid];O.foes[pid]={state:s.state,by:killer[pid]!=null?killer[pid]:null,side:s.side,hue:s.hue};if(s.state==='down')O.down.push(+pid);}
 const seenOf=(y     )=>y.worth?{believed:y.worth.believed,claimed:y.worth.claimed,seen:y.worth.seen}:y.believed!=null?{believed:y.believed,claimed:y.claimed,seen:y.seen||[]}:null;
 for(const y of F.yielded)if(!ours.has(String(y.pid))&&y.pid!=null)O.yielded.push({pid:+y.pid,by:y.by!=null&&ours.has(String(y.by))?y.by:null,seen:seenOf(y),faith:!!y.faith,t:y.t});
 for(const y of (F.after&&F.after.taken)||[])if(!ours.has(String(y.pid))&&!O.yielded.some((x     )=>x.pid===+y.pid))O.yielded.push({pid:+y.pid,by:ours.has(String(y.by))?y.by:null,seen:seenOf(y),faith:true,down:true});
 for(const d of F.deeds){if(d.by==null||!ours.has(String(d.by))||d.on==null||ours.has(String(d.on)))continue;O.deeds.push({id:d.i,by:d.by,of:+d.on,kind:d.kind==='kill'?'killed':d.kind==='faith'?'took':'down',t:d.t});}
 O.witnesses=F.witnesses.map((w     )=>({pid:ours.has(String(w.pid))?w.pid:+w.pid,saw:w.saw.map((d     )=>d.i)}));
 /* 6.7's reading (household.js), its men the household's on whichever side they stood */
 const O6=sim.householdOutcome?sim.householdOutcome():null;
 /* (a man who got away by the window's edge is lifted off it, alive=false, and 6.7's reading takes that for killed
    outright: he is alive, out of it, and on his way home) */
 if(O6){const away=(x     )=>{const f=F.men[x.id];return f&&(f.state==='left'||f.state==='home')?Object.assign({},x,{dead:null,down:false}):x;};
  O.house=Object.assign({},O6,{result:F.result||O6.result,men:O6.men.concat(O6.foes).filter((x     )=>x.id!=null&&ours.has(String(x.id))).map(away),foes:[]});}
 return O;
};
/* a fight run headless: the settings, the steps, the outcome (the page runs the same settings with the same seed) */
S.coastFightRun=function(W     ,fight     ,seed     ,maxS     ){
 const st=S.coastFightSettingsOf(W,fight);if(!st)return null;
 const keep=S.settings;let s;
 try{S.settings=JSON.parse(JSON.stringify(st));s=new S(seed>>>0||1);s.setAutoplay(true);}finally{S.settings=keep;}
 /* (7.0.1) as long as the page would go: the fight's own cap, then the field after's light and its walk home. At 1800 s the
    run stopped before a long field after had ended (the page went on to its end) and wrote a fight with no result; one
    still going at the bound is ended here, never written without one */
 const FN=S.coastFightModel&&S.coastFightModel.n||{},AN=S.coastAfterModel&&S.coastAfterModel.n||{};
 const lim=maxS||(FN.cap||1800)+(AN.light||3600)+(AN.homeCap||600)+60;
 const t0=Date.now();for(let i=0;i<lim*30&&!s.result;i++)s.step(1/30);
 if(!s.result&&s.coast){if(s.coast.after&&s.coastAfterEnd)s.coastAfterEnd('the safety cap');if(!s.result&&s.coastEnd)s.coastEnd('DRAW','The safety cap: neither side gone.');}
 const O=S.coastOutcomeOf(s,fight);if(O){O.seed=seed;O.settings=st;O.ms=Date.now()-t0;O.steps=Math.round(s.time*30);}
 return O;
};

/* ---- the lists at Bayeux: 6.7's lists, with the heralds there to carry what is done ------------------------------------
   The man beaten counts as his standing (EST by rung: a knight 30, a squire 12, a man-at-arms or routier 6), and less each
   time a man of the household beats one of that rung (the land's champions at a rung are the same few men; their standing
   falls when they lose). The heralds' word is known at once; the dubbing waits for the Christmas court. */
const LSTAND=[0,.5,.5,1,3,2,12,6,6,30,12];
S.coastListsSettings=(W     ,T     )=>S.householdTrialSettings(S.coastHouse(W),Object.assign({kind:'lists'},T));
S.coastLists=function(W     ,T     ,O     ){
 if(!on()||!W||!O)return null;
 const H=S.coastHouse(W),m=H.men.find((x     )=>x.id===(T.men||[])[0]);if(!m)return null;
 const court=feastsIn(W.date,W.date+7).some(f=>f.court),rung=clamp(T.rung|0||3,1,10),sharp=T.arms==='sharps';
 CTX={W,H,occasion:court};let rep;
 try{
  if(O.result==='VICTORY'){const L=W.lists||(W.lists={}),n=L[rung]=(L[rung]||0)+1;
   const worth=r1(LSTAND[rung]*Math.pow(N.deed.fall,n-1)*(sharp?1:.5));
   m.coast.deeds.unshift({d:W.date,kind:'beat',of:null,rung,worth,text:'Beat '+String(S.householdRungs[rung]&&S.householdRungs[rung].label||'a man').toLowerCase()+' in the lists at Bayeux'+(sharp?', à outrance':'')+'.',witnesses:['heralds'],known:null});
   hear(W,H,'the lists at Bayeux');}
  rep=S.householdTrialApply(H,Object.assign({kind:'lists'},T),O);
  for(const x of H.men)if(x.coast)x.renown=x.coast.known;
  if(rep.knighted)for(const id of rep.knighted){const k=H.men.find((x     )=>x.id===id);if(k)log(W,'knight',k.name+' is knighted by '+H.lord+' at the Christmas court at Bayeux. A harness made to his measure comes with it.',{id});}
  log(W,'lists','The lists at Bayeux: '+m.name+' against '+String(S.householdRungs[rung]&&S.householdRungs[rung].label||'a man').toLowerCase()+(sharp?', à outrance':', à plaisance')+': '+(O.reason||O.result),{id:m.id});
  W.fights.push({d:W.date,kind:'lists',seed:O.seed||null,settings:O.settings||null,result:O.result,reason:O.reason||''});
 }finally{CTX=null;}
 return rep;
};

/* ---- the record: save, load, export, import ------------------------------------------------------------------------------ */
const KEY='cinderline.coast.v1';
CM.storeKey=KEY;
S.coastSave=function(W     ){RM.stats.saves++;const s=JSON.stringify(W);try{if(root.localStorage)root.localStorage.setItem(KEY+':'+(W.slot||'1'),s);}catch(e){}return s;};
function check(W     ){
 if(!W||W.kind!=='cinderline.coast'||W.v!==1||!Array.isArray(W.households))throw new Error('Not a record of the Old Coast (version '+(W&&W.v)+').');
 for(const H of W.households){S.householdLoad(JSON.parse(JSON.stringify(H)));houseCoast(H,{});}
 if(W.counterpart&&W.counterpart.H)S.householdLoad(JSON.parse(JSON.stringify(W.counterpart.H)));
 return W;
}
S.coastLoad=function(id     ){
 let s=null;
 if(typeof id==='string'&&/^\s*\{/.test(id))s=id;
 else{try{s=root.localStorage?root.localStorage.getItem(KEY+':'+(id||'1')):null;}catch(e){s=null;}}
 if(!s)return null;
 return check(JSON.parse(s));
};
S.coastExport=(W     )=>JSON.stringify(W,null,1);
S.coastImport=(str     )=>check(JSON.parse(str));
S.coastDigest=function(W     ){const s=JSON.stringify(W);let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');};
S.coastPlanOf=planOf;S.coastRegOf=regOf;S.coastPostAt=(W     )=>postAt(planOf(W));S.coastCrossings=(W     )=>crossings(planOf(W));S.coastDepth=(W     ,kind     )=>depthAt(W,crossings(planOf(W)).find(c=>c.kind===(kind||'ford')),W.date);
S.coastStanding=standingOf;S.coastHear=(W     ,why     )=>{const H=S.coastHouse(W);CTX={W,H,occasion:false};try{return hear(W,H,why||'a hearing');}finally{CTX=null;}};
S.coastFeastsIn=feastsIn;S.coastStrength=strengthOf;S.coastPidsOf=(W     )=>pidsOf(regOf(W));
/* the beasts left on the bank (or lost to the pursuit): back to their owners, so their lord's year is as it was */
S.coastDrop=function(W     ,parish     ,beasts     ){const D=W.driving;parish=parish||D&&D.parish;beasts=beasts==null?D&&D.beasts||0:beasts;W.driving=null;
 const y=fyOf(W.date),T=W.taken[parish]&&W.taken[parish][y];if(!T)return null;const n=Math.min(T.beasts,beasts);T.beasts-=n;log(W,'dropped',n+' beasts left for their owners to drive home.',{parish,beasts:n});return T;};
/* home with the beasts: they are the band's who drove them, sold at Bayeux on the market day at the year's price (EST 8 s. a
   head in the 1430s), each man's share by the thirds */
S.coastHome=function(W     ){
 const D=W.driving,H=S.coastHouse(W);if(!D||!H)return null;W.driving=null;
 const drove=D.men.filter((id     )=>H.men.some((m     )=>m.id===id&&m.state!=='dead')),g=D.beasts*N.booty.beast;if(!drove.length)return null;
 const th=drove.map((id     )=>thirds(W,H,g/drove.length,id,'x'));
 return log(W,'booty',D.beasts+' beasts sold at Bayeux for '+Math.round(g)+' s.: the men '+Math.round(th.reduce((a     ,t     )=>a+t.man,0))+', the captain '+Math.round(th.reduce((a     ,t     )=>a+t.captain,0))+', '+H.lord+' for the king '+Math.round(th.reduce((a     ,t     )=>a+t.king,0))+'.');
};
})(typeof globalThis!=='undefined'?globalThis:this);
