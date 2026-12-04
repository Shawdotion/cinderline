/* GENERATED from src/campaign-fortune.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Fortune 1.0 — what this particular war has to spare.

   Every campaign began identically: the same twelve hundred credits, the same allocation coming
   down the pipe, the same draft, the same four lorries. So every campaign was played the same
   way, because the correct opening is a function of the resources and the resources never
   changed. The economy was deep and it was also a fixed puzzle.

   A campaign now draws a THEATRE FORTUNE when it is raised, and it is drawn hard. At one end is
   a formation nobody is looking after: no credit, a draft that will not refill it, a pipe that
   delivers a third of what it asks for, one lorry, and artillery that is somebody else's. At the
   other is a formation at the sharp end of a well-run war, with a full establishment behind it
   and a battery on call. Most campaigns are in between, but the tails are real and they are
   reachable, because a war that is always winnable in the same way is not a war.

   This does not touch anything the player does. It sets the conditions he does it in, tells him
   plainly what they are on the brief, and gets out of the way. Every figure it produces is a
   multiplier on a number the economy already had. */
(function(){
const C=(typeof globalThis!=='undefined'&&globalThis.CinderCampaign)||null;
if(!C||!C.extend)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* The bands. `weight` is how often each comes up: the middle is common and the ends are not,
   but the ends are not rare enough to be a curiosity either — about one campaign in nine is
   fought on one tail or the other. */
const FORTUNES=[
 {key:'forsaken',label:'Forsaken',weight:5,
  note:'Nobody is coming. What you have is what there is.',
  detail:'A formation that has been written off by everybody above it. The pipe delivers a '+
   'third of what it asks for, the depot is nearly empty, there is almost no credit, and the '+
   'guns belong to somebody else. Every round is counted twice.',
  credit:[.15,.35],pipe:[.3,.45],draft:[.25,.45],transport:[.4,.6],
  support:0,vehicles:[0,0],facilities:0,scarcity:[1.5,2.2]},
 {key:'scraping',label:'Scraping',weight:16,
  note:'Short of everything, but somebody upstairs knows you exist.',
  detail:'Enough arrives to keep the company in the line and never enough to do anything with. '+
   'Mortars when the staff can spare them. Expect to build what you need.',
  credit:[.35,.6],pipe:[.5,.7],draft:[.5,.75],transport:[.6,.85],
  support:1,vehicles:[0,1],facilities:0,scarcity:[1.15,1.6]},
 {key:'ordinary',label:'Ordinary',weight:34,
  note:'A normally supplied formation in a normally run war.',
  detail:'The establishment is filled, the pipe works, and there is enough credit to make '+
   'choices with. This is the war as it was before fortune existed.',
  credit:[.8,1.25],pipe:[.85,1.1],draft:[.85,1.15],transport:[.85,1.15],
  support:1,vehicles:[1,1],facilities:0,scarcity:[.9,1.15]},
 {key:'favoured',label:'Favoured',weight:16,
  note:'Somebody wants this sector taken.',
  detail:'A generous allocation, a deep draft, spare transport and a battery that answers. '+
   'You will still lose men; you will not lose them for want of ammunition.',
  credit:[1.3,1.9],pipe:[1.1,1.35],draft:[1.15,1.5],transport:[1.2,1.6],
  support:2,vehicles:[1,2],facilities:1,scarcity:[.75,.95]},
 {key:'spearhead',label:'Spearhead',weight:5,
  note:'You are the main effort. Everything is behind you.',
  detail:'The theatre is arranged around this company: full allocation and then some, a depot '+
   'that refills faster than you can empty it, armour, and air on call. What you cannot buy '+
   'your way out of is the casualty list.',
  credit:[2,3.2],pipe:[1.35,1.7],draft:[1.5,2],transport:[1.6,2.2],
  support:3,vehicles:[2,3],facilities:2,scarcity:[.6,.85]}
];

/* Independent of the band: the individual awkwardnesses that make one campaign different from
   another at the same level of supply. A rich campaign with no transport is a different problem
   from a poor one with plenty, and both are more interesting than either end alone. */
const QUIRKS=[
 {key:'roads',label:'Bad roads',chance:.18,
  note:'The forward route is a track. Every convoy takes longer.',
  apply(f     ){f.transport*=.6;f.tripCost=1.5;}},
 {key:'railhead',label:'Good railhead',chance:.14,
  note:'The railhead is close and properly run.',
  apply(f     ){f.transport*=1.45;f.tripCost=.7;}},
 {key:'ammunition',label:'Ammunition shortage',chance:.16,
  note:'Small-arms ammunition is the thing the theatre has least of.',
  apply(f     ){f.item={r556:.5,r762:.5,link762:.45};f.scarcity*=1.2;}},
 {key:'gunners',label:'Generous gunners',chance:.13,
  note:'The battery likes you. Mortar and gun missions are plentiful.',
  apply(f     ){f.support=Math.min(3,f.support+1);f.item={...(f.item||{}),mort81:1.8,gun122:1.6};}},
 {key:'medical',label:'Forward hospital',chance:.12,
  note:'There is already a surgical team behind the railhead.',
  apply(f     ){f.startFacility='hospital';}},
 {key:'engineers',label:'Engineer detachment',chance:.12,
  note:'A field company is attached. Everything is built faster.',
  apply(f     ){f.labour=1.8;}},
 {key:'replacements',label:'Empty depot',chance:.15,
  note:'The draft behind you is thin and nobody can say when it will refill.',
  apply(f     ){f.draft*=.5;}},
 {key:'veterans',label:'Experienced draft',chance:.1,
  note:'The replacements coming forward have all been in action before.',
  apply(f     ){f.training=1.45;}}
];

function band(rng     ){
 const total=FORTUNES.reduce((a,f)=>a+f.weight,0);
 let roll=rng()*total;
 for(const f of FORTUNES){roll-=f.weight;if(roll<=0)return f;}
 return FORTUNES[2];
}
const span=(rng     ,r     )=>r[0]+rng()*(r[1]-r[0]);

function roll(c     ,rng     ){
 const b=band(rng);
 const f     ={
  key:b.key,label:b.label,note:b.note,detail:b.detail,
  credit:span(rng,b.credit),
  pipe:span(rng,b.pipe),
  draft:span(rng,b.draft),
  transport:span(rng,b.transport),
  scarcity:span(rng,b.scarcity),
  support:b.support,
  vehicles:Math.round(span(rng,b.vehicles)),
  facilities:b.facilities,
  tripCost:1,labour:1,training:1,item:null,startFacility:null,
  quirks:[]
 };
 /* Some of these contradict each other. A theatre cannot have both a track for a forward road
    and a well-run railhead two hundred metres away, and a campaign that claimed both read as a
    bug rather than as a quirk. */
 const opposes     ={roads:'railhead',railhead:'roads',replacements:'veterans',veterans:'replacements'};
 for(const q of QUIRKS){
  if(rng()>=q.chance)continue;
  if(f.quirks.some((x     )=>opposes[q.key]===x.key))continue;
  q.apply(f);
  f.quirks.push({key:q.key,label:q.label,note:q.note});
 }
 /* Two quirks is plenty. A campaign with five special conditions is not a campaign, it is a
    list of exceptions, and the player cannot hold it in his head. */
 if(f.quirks.length>2)f.quirks=f.quirks.slice(0,2);
 return f;
}

/* ---- applying it ------------------------------------------------------------------------------

   Every one of these is a multiplier on a figure the economy already carried, applied once at
   raise time. Nothing here runs per operation, so a campaign's conditions are a fact about the
   campaign rather than a die roll every week. */
function apply(c     ){
 const f=c.fortune;
 if(!f||c.fortuneApplied)return;
 c.fortuneApplied=true;

 // Credit and the pipe.
 if(c.stores){
  c.stores.credit=Math.round(c.stores.credit*f.credit);
  c.stores.pipeFactor=f.pipe;
  c.stores.itemFactor=f.item||null;
  for(const key of Object.keys(c.stores.scarcity||{}))
   c.stores.scarcity[key]=(c.stores.scarcity[key]||1)*f.scarcity;
 }
 // The depot behind the company.
 c.draft=Math.max(0,Math.round((c.draft||0)*f.draft));
 c.draftFactor=f.draft;
 c.trainingFactor=f.training;

 // Transport.
 if(c.transport){
  const fleet=c.transport.fleet||{};
  const scale=f.transport;
  for(const key of Object.keys(fleet))
   fleet[key]=Math.max(key==='lorry'?1:0,Math.round(fleet[key]*scale));
  c.transport.tripFactor=f.tripCost;
 }
 // Armour.
 c.vehicles=clamp(f.vehicles,0,C.RULES.vehicleCap);

 // Engineer labour.
 c.worksFactor=f.labour;

 /* Anything already standing on the ground when the company arrived. A forward hospital is the
    single most valuable thing a formation can be handed, and handing it to one campaign in
    eight is what makes the good tail feel different rather than merely richer. */
 if(c.works&&c.theatre){
  const home     =Object.values(c.theatre.nodes).find((n     )=>n.held===0&&n.key==='railhead')||
   Object.values(c.theatre.nodes).find((n     )=>n.held===0);
  const give=[];
  if(f.startFacility)give.push(f.startFacility);
  if(f.facilities>=1&&!give.includes('dump'))give.push('dump');
  if(f.facilities>=2&&!give.includes('workshop'))give.push('workshop');
  if(home)for(const what of give)(home.facilities??={})[what]={built:true,idle:false};
 }
}

C.fortuneBands=FORTUNES;
C.fortuneQuirks=QUIRKS;

/* What the brief says. A player must be able to see the conditions he is fighting under, in
   words, before he plans anything — otherwise a hard campaign is indistinguishable from bad
   play, which is the worst thing randomness can do to a game. */
C.fortuneSummary=function(c     ){
 const f=c&&c.fortune;
 if(!f)return null;
 const pct=(v     )=>Math.round(v*100)+'%';
 return{
  key:f.key,label:f.label,note:f.note,detail:f.detail,
  lines:[
   ['Allocation',pct(f.pipe)+' of a full issue'],
   ['Credit',pct(f.credit)+' of the usual opening'],
   ['Depot',pct(f.draft)+' of the usual draft'],
   ['Transport',pct(f.transport)+' of the usual fleet'],
   ['Prices',f.scarcity>1.05?'high ('+pct(f.scarcity)+')':f.scarcity<.95?'low ('+pct(f.scarcity)+')':'ordinary'],
   ['Fire support',['none — the guns are somebody else\'s','mortars only','mortars and guns',
     'mortars, guns and air'][clamp(f.support,0,3)]]
  ],
  quirks:f.quirks
 };
};

/* The support package an operation is handed follows from the fortune rather than from a fixed
   setting, which is what makes "no artillery at all" a thing that can happen to you. */
/* These are the keys `S.supportPackages` actually defines. 'light' and 'standard' are not among
   them, so the earlier list silently resolved to an empty package and every campaign below
   'full' went out with no guns at all. */
const PACKAGES=['none','mortars','combined','full'];
C.extend({
 onCreate(c     ,rng     ){c.fortune=roll(c,rng);apply(c);},
 onLoad(c     ){
  /* Campaigns raised before fortune existed get the ordinary band, so a save does not suddenly
     become a different war. */
  if(!c.fortune){
   c.fortune={key:'ordinary',label:'Ordinary',note:FORTUNES[2].note,detail:FORTUNES[2].detail,
    credit:1,pipe:1,draft:1,transport:1,scarcity:1,support:1,vehicles:c.vehicles||2,
    facilities:0,tripCost:1,labour:1,training:1,item:null,startFacility:null,quirks:[]};
   c.fortuneApplied=true;
  }
 },
 onSettings(c     ,settings     ){
  const f=c.fortune;
  if(!f)return null;
  return{
   fireSupport:PACKAGES[clamp(f.support,0,3)],
   campaign:{...settings.campaign,fortune:f.key,fortuneLabel:f.label}
  };
 }
});

if(typeof module!=='undefined'&&module.exports)module.exports={FORTUNES,QUIRKS};
})();
