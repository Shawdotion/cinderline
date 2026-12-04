/* GENERATED from src/season.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living ground — the date of a battle.

   A battle had a biome and never a date. The biome says what the ground looks like and what the trees are (in leaf or
   bare), and that much the battle reads; but a wood in leaf is a wood in May and a wood in early October, and the two do
   not look alike: in May the grass is new and short, in October it stands long and the birches have turned. So every
   battle now has a day of the year, `sim.season`, chosen to agree with the biome it already has:

     winter    1 December to 28 February: snow lies, the deciduous trees are bare
     thaw      10 March to 25 April: the snow gone, the trees not yet in leaf; or 28 October to 25 November, the
               leaves down and the snow not yet come (the same bare trees and mud; one battle in three)
     summer    20 June to 10 September: the steppe, its grass dry by August
     woodland  15 May to 5 October: in leaf, as trees.js has it; past the first days of October the crowns thin, which
               the battle would have to know (its trees are in full leaf), so the woods stop there
     arid, tropical, ashen   the whole year (dry country, the tropics, burnt ground: none of them changes much)

   Where the date comes from, first that holds:
     0. the atlas's (sim.atlas.when {y, m, d, hh, mm, doy}: the place and the day the world's map gives every battle;
        work/atlas, its API provisional on 2026-11-06), read here and wherever the date is used (sward.js groundLook), so
        an atlas laid after this file's setup is still the battle's day;
     1. the Old Coast's own day (coast-raise.js `at`, the Julian calendar's month and day), when the battle is a window of it;
     2. S.settings.season: a month (1 to 12) or a campaign season's key (campaign-theatre.js SEASONS: deepwinter, thaw,
        summer, burning, earlywinter); a month asked for with the biome left to the seed chooses the biome from the month
        (rollBiome, below); a biome asked for keeps its look, and the date is the nearest day the biome holds true for;
     3. the operation seed, on a stream of its own, inside the biome's months.

   On its own stream (a salted hash of the operation seed), so asking for a date never moves the battle's dice. Nothing
   in the battle reads `sim.season`: it is what the drawing reads (ground-life.js: the grass, the leaves, their colours).
   The one way the date reaches the battle is a month set with the biome on 'auto': the biome then follows the month, as
   choosing a biome would; absent, every battle is the battle it was. S.seasonModel.on false: no date, as 7.10. */
(function(root){
'use strict';
const S=root.CinderSim&&CinderSim.Simulation;if(!S)return;
const P=S.prototype;
const SM=S.seasonModel||(S.seasonModel={on:true});

/* day of the year (1 to 365, no leap day: a battle's light and leaves do not need it) from a month and day, and back */
const DAYS=[31,28,31,30,31,30,31,31,30,31,30,31],START       =[];{let a=0;for(const d of DAYS){START.push(a);a+=d;}}
const doyOf     =(m     ,d     )=>START[Math.max(0,Math.min(11,(m|0)-1))]+Math.max(1,Math.min(DAYS[Math.max(0,Math.min(11,(m|0)-1))],d|0));
function dateOf(doy     ){doy=((Math.round(doy)-1)%365+365)%365+1;let m=0;while(m<11&&doy>START[m]+DAYS[m])m++;return{month:m+1,day:doy-START[m]};}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

/* The days each biome's look holds true for, [first, last] as day of the year (a range may run past the new year). */
const RANGE     ={
 winter:[[doyOf(12,1),doyOf(2,28)]],
 thaw:[[doyOf(3,10),doyOf(4,25),2],[doyOf(10,28),doyOf(11,25),1]],
 summer:[[doyOf(6,20),doyOf(9,10)]],
 woodland:[[doyOf(5,15),doyOf(10,5)]],
 arid:[[1,365]],tropical:[[1,365]],ashen:[[1,365]]
};
/* A campaign's seasons (campaign-theatre.js SEASONS), as days of the year: the theatre's year runs deep winter, the thaw,
   summer, the burning, the first frost. */
const CAMPAIGN     ={deepwinter:[doyOf(1,5),doyOf(2,20)],thaw:[doyOf(3,10),doyOf(4,20)],summer:[doyOf(6,1),doyOf(8,25)],
 burning:[doyOf(8,25),doyOf(9,20)],earlywinter:[doyOf(11,5),doyOf(12,10)]};
/* the biome a month gives, when the month is asked for and the biome is not: what that month looks like in the Line's
   country (a share of the seed's stream picks between two where the month has two) */
const BY_MONTH=[null,['winter'],['winter'],['thaw'],['thaw'],['woodland','summer'],['woodland','summer'],['summer','woodland'],
 ['summer','woodland'],['woodland','summer'],['woodland'],['thaw'],['winter']];
/* a campaign season's own biome (campaign-theatre.js SEASONS), when the biome is left to the seed */
const CAMPAIGN_BIOME     ={deepwinter:'winter',thaw:'thaw',summer:'summer',burning:'ashen',earlywinter:'winter'};

const inRange=(d     ,[a,b]     )=>a<=b?d>=a&&d<=b:d>=a||d<=b;
const span=([a,b]     )=>a<=b?b-a:b+365-a;
/* the nearest day of a biome's ranges to a day */
function nearest(d     ,ranges     ){
 let best=d,gap=Infinity;
 for(const r of ranges){
  if(inRange(d,r))return d;
  const toA=((r[0]-d)%365+365)%365,fromB=((d-r[1])%365+365)%365;
  if(toA<gap){gap=toA;best=r[0];}if(fromB<gap){gap=fromB;best=r[1];}
 }
 return best;
}
/* a day in a biome's ranges, from a share of the stream: a range by its length and its weight, then a day in it */
function within(ranges     ,r     ){
 let tot=0;for(const g of ranges)tot+=(span(g)+1)*(g[2]||1);
 let x=r()*tot;
 for(const g of ranges){const w=(span(g)+1)*(g[2]||1);if(x<w||g===ranges[ranges.length-1])return(g[0]-1+Math.min(span(g),Math.floor(x/w*(span(g)+1))))%365+1;x-=w;}
 return ranges[0][0];
}
/* the stream: a salted hash of the operation seed, never the battle's own generator */
function stream(seed     ,salt     ){let s=Math.imul((seed>>>0)^salt,2654435761)>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const seedOf=(s     )=>(s.operationSeed||s.seed||1)>>>0;
function asked(){const v=S.settings&&S.settings.season;if(v==null||v===''||v==='auto'||v==='seeded')return null;
 if(CAMPAIGN[v])return{campaign:v};const m=+v;return m>=1&&m<=12?{month:m|0}:null;}

/* rollBiome with a month asked for and the biome left to the seed: the biome the month gives */
const baseRoll=P.rollBiome;
if(baseRoll)P.rollBiome=function(){
 const want=S.settings&&S.settings.biome,a=SM.on!==false?asked():null;
 if(a&&a.month&&(!want||want==='auto')&&S.biomes){
  const list     =BY_MONTH[a.month],r=stream(seedOf(this),0x6d0e7a11);
  const key=list[list.length>1&&r()<.4?1:0];
  if(S.biomes[key])return S.biomes[key];
 }
 if(a&&a.campaign&&(!want||want==='auto')&&S.biomes&&S.biomes[CAMPAIGN_BIOME[a.campaign]])return S.biomes[CAMPAIGN_BIOME[a.campaign]];
 return baseRoll.call(this);
};

/* The date for this battle. */
function seasonOf(s     ){
 const key=s.biome&&s.biome.key||'winter',range=RANGE[key]||[[1,365]],r=stream(seedOf(s),0x5ea5017);
 let doy,source;
 const A=s.atlas&&s.atlas.when;
 if(A&&A.m>=1&&A.m<=12){doy=A.doy>=1&&A.doy<=365?Math.round(A.doy):doyOf(A.m,A.d||15);source='atlas';}
 else if(s._coastAt&&s._coastAt.month){doy=doyOf(s._coastAt.month,s._coastAt.day||15);source='coast';}
 else{
  const a=asked();
  if(a&&a.campaign){const c=CAMPAIGN[a.campaign];doy=nearest(Math.round(c[0]+r()*span(c))%365||365,range);source='campaign';}
  else if(a&&a.month){doy=nearest(doyOf(a.month,1+Math.floor(r()*DAYS[a.month-1])),range);source='set';}
  else{doy=within(range,r);source='seeded';}
 }
 const d=dateOf(doy);
 /* the season's name, as the country has it: spring from March, summer from June, autumn from September */
 const name=d.month>=3&&d.month<=5?'spring':d.month>=6&&d.month<=8?'summer':d.month>=9&&d.month<=11?'autumn':'winter';
 return{month:d.month,day:d.day,doy,name,label:d.day+' '+MONTHS[d.month-1],source,biome:key};
}
/* the biomes whose look holds true on a day (for the atlas, to choose ground that agrees with its date) */
S.seasonBiomeFor=function(month     ,day     ){const d=doyOf(month,day||15);return Object.keys(RANGE).filter(k=>RANGE[k].some((r     )=>inRange(d,r)));};
S.seasonOf=seasonOf;S.seasonRanges=RANGE;S.seasonDoy=doyOf;S.seasonDate=dateOf;

const baseSetup=P.setup;
P.setup=function(){
 baseSetup.apply(this,arguments);
 this.season=SM.on!==false?seasonOf(this):null;
};
/* the Old Coast's day: a window raised for its date keeps it */
const baseRaise=P.coastRaise;
if(baseRaise)P.coastRaise=function(plan     ,rect     ,at     ){
 const out=baseRaise.apply(this,arguments);
 if(SM.on!==false){this._coastAt={month:at&&at.month||10,day:at&&at.day||9};this.season=seasonOf(this);}
 return out;
};
})(typeof globalThis!=='undefined'?globalThis:this);
