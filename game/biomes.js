/* GENERATED from src/biomes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Where the battle is.

   Every map in this game has been the same February morning in the same grey district, because
   the renderer painted one snow texture and one palette and nothing ever asked it for anything
   else. The terrain generator was never the problem: it produces roads, groves, mud, rubble,
   buildings and relief perfectly happily. What was missing was somewhere to say what any of
   those things LOOK like.

   A biome is exactly that and nothing more: a set of colours, a ground-speckle rule, and three
   flags about whether the sky is bright, whether there is standing water and how dense the
   vegetation is. It changes no geometry, no cover, no visibility and no behaviour — a wall in
   the summer belt stops the same rounds as a wall in the snow. It is a paint job, deliberately,
   because the moment terrain colour starts changing what the simulation does, every seeded
   comparison between two runs stops meaning anything.

   Selection is `S.settings.biome`, or 'auto', which derives one from the operation seed and then
   agrees with the weather: it does not snow on the summer steppe, and the thaw is not white. */
(function(root){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const baseSetup=P.setup;

const BIOMES     ={
 winter:{
  key:'winter',label:'Winter district',note:'Snow over a grey industrial district. Hard light, long blue shadows.',
  ground:'#edf0f2',page:'#e9edf0',
  speckle:['#ffffff29','#7e89930b'],
  road:'#8e9697',roadEdge:'#e9edef',roadGrit:['#757f8180','#a5aaa98a','#69747666'],
  brick:'#cbd0d0',concrete:'#bcc4c8',
  grove:'#9caea135',mud:'#777e7866',rubble:'#929ca766',
  masonry:['#8d9297','#858b91','#989b9c','#7c858f'],sandbag:['#9b9c94','#92978f','#a0a29b'],
  timber:'#8d8068',timberLine:'#5e5b50',cap:'#f3f5f8',roof:'#e9edf1',wreck:'#85888b',wreckTop:'#ebeff4',
  tree:'#8290a34a',decor:'#929b9f',shadow:'#64748b38',
  snowCover:true,trees:1,weather:['SNOWFALL','CLEAR','FOG']
 },
 thaw:{
  key:'thaw',label:'Thaw',note:'The snow has gone off the fields and left mud. Everything is the colour of a wet road.',
  ground:'#b9b3a6',page:'#b2ada1',
  speckle:['#cdc7b81f','#6f685b18'],
  road:'#7d7972',roadEdge:'#a7a294',roadGrit:['#5f5b5480','#8d887c8a','#4c494266'],
  brick:'#a89c8c',concrete:'#9d9a93',
  grove:'#7d854f33',mud:'#5d564866',rubble:'#8e887c66',
  masonry:['#8f8779','#877f72','#9a9284','#7d7669'],sandbag:['#8b8371','#837c6c','#948c79'],
  timber:'#7a6c53',timberLine:'#4e463a',cap:'#a39b8c',roof:'#9a9384',wreck:'#75705f',wreckTop:'#a09884',
  tree:'#6a6a5348',decor:'#7f7a6e',shadow:'#4a463c3a',
  snowCover:false,trees:1.1,weather:['RAIN','CLEAR','FOG']
 },
 summer:{
  key:'summer',label:'Summer steppe',note:'Dry grass burnt pale by August. Dust rises off everything that moves.',
  ground:'#ccc194',page:'#c6bb8c',
  speckle:['#e3d9ac24','#8d834f14'],
  road:'#a99a72',roadEdge:'#d8cda1',roadGrit:['#8a7c5a80','#c0b28a8a','#6f634666'],
  brick:'#c2ab8d',concrete:'#b8b3a4',
  grove:'#8b953f38',mud:'#8d7f5566',rubble:'#aaa07d66',
  masonry:['#b3a887','#aaa080','#bdb290','#a0977b'],sandbag:['#b0a582','#a89e7c','#bab08c'],
  timber:'#9c8659',timberLine:'#665736',cap:'#ccc29e',roof:'#c3ba98',wreck:'#9d947a',wreckTop:'#c9c1a1',
  tree:'#6f7c3c50',decor:'#a2966f',shadow:'#6e653c33',
  snowCover:false,trees:.7,weather:['CLEAR','CLEAR','FOG']
 },
 woodland:{
  key:'woodland',label:'Woodland',note:'Wet temperate forest and cleared ground. Close country: half the map is inside 40 m.',
  ground:'#7f8a6a',page:'#798563',
  speckle:['#93a07c22','#4e574218'],
  road:'#6f6c5f',roadEdge:'#8e8c78',roadGrit:['#565345','#7d7a68','#43413a'],
  brick:'#9b9382',concrete:'#93968d',
  grove:'#4c6b3d45',mud:'#54513c66',rubble:'#7e8272 66',
  masonry:['#8d8c80','#85857a','#98978b','#7d7d73'],sandbag:['#7f8570','#787e6a','#8a8f7b'],
  timber:'#6d6144',timberLine:'#44402f',cap:'#8e9483',roof:'#868c7b',wreck:'#6e6f62',wreckTop:'#8f9382',
  tree:'#3d5a3360',decor:'#6d7358',shadow:'#39442e40',
  snowCover:false,trees:2.4,weather:['RAIN','CLEAR','FOG']
 },
 arid:{
  key:'arid',label:'Arid',note:'Stone, sand and heat shimmer. Nothing grows and nothing hides you.',
  ground:'#d6c3a0',page:'#d2bf9a',
  speckle:['#ebdcbb26','#a08d6a14'],
  road:'#b3a183',roadEdge:'#e2d5b6',roadGrit:['#97866880','#c8b9958a','#7c6d5166'],
  brick:'#cbb695',concrete:'#c3bcae',
  grove:'#9a9a5c30',mud:'#a0906866',rubble:'#bdae8c66',
  masonry:['#c0b291','#b7aa89','#cabd9c','#ada07f'],sandbag:['#c3b590','#bbad89','#ccbf9b'],
  timber:'#a68f62',timberLine:'#6f5d3c',cap:'#dccfae',roof:'#d2c5a5',wreck:'#a89d80',wreckTop:'#d5c9aa',
  tree:'#87874e44',decor:'#b3a display:none',shadow:'#8a795033',
  snowCover:false,trees:.35,weather:['CLEAR','CLEAR','FOG']
 },
 ashen:{
  key:'ashen',label:'Burnt ground',note:'A district that has already burned. Ash over rubble, everything grey on grey.',
  ground:'#7c7975',page:'#767370',
  speckle:['#9a969122','#3d3b3820'],
  road:'#5f5d5a',roadEdge:'#7e7b77',roadGrit:['#48464380','#6e6b688a','#35333166'],
  brick:'#85807a',concrete:'#7e7c79',
  grove:'#5f5e4e33',mud:'#4a474366',rubble:'#6c6a6666',
  masonry:['#6f6d69','#676562','#7a7874','#605e5b'],sandbag:['#6b6965','#63615e','#75736f'],
  timber:'#57524b',timberLine:'#36332e',cap:'#7b7975',roof:'#726f6b',wreck:'#5d5b57',wreckTop:'#7e7c78',
  tree:'#4a453f55',decor:'#6a6763',shadow:'#2e2c2a45',
  snowCover:false,trees:.5,weather:['FOG','CLEAR','RAIN']
 }
};
/* Shores 5.9: a coral island — white coral sand and coarse grass under coconut palms (shores.js chooses it for an atoll;
   it is never rolled for a district). */
BIOMES.tropical={
 key:'tropical',label:'Tropical',note:'Coral sand, coarse grass and coconut palms under a hard white sun: the Pacific.',
 ground:'#a7aa7a',page:'#a1a474',
 speckle:['#ddd6b026','#5a693a18'],
 road:'#d6cca8',roadEdge:'#e8dfc0',roadGrit:['#bcb08a80','#ebe3c78a','#9c916e66'],
 brick:'#cbc1a5',concrete:'#c6c3b6',
 grove:'#5c8a3a40',mud:'#8c886466',rubble:'#bfb89e66',
 masonry:['#c4bda5','#bab49c','#cec8b0','#b0aa93'],sandbag:['#cbc19f','#c2b897','#d3caa8'],
 timber:'#8a7350',timberLine:'#5a4a30',cap:'#d8d1b6',roof:'#bba97e',wreck:'#9f987f',wreckTop:'#d2cbb0',
 tree:'#4c7c3450',decor:'#bbb290',shadow:'#5a5a3433',
 snowCover:false,trees:1.3,weather:['CLEAR','CLEAR','RAIN']
};
// One typo in a colour string paints half a district transparent; fix the two known ones.
BIOMES.woodland.rubble='#7e827266';
BIOMES.arid.decor='#b3a483';

S.biomes=BIOMES;
S.biomeList=Object.keys(BIOMES);

/* Chosen on its own random stream, like the wind and the armour: asking for a biome must not
   move the combat sequence, or the same seed would mean two different battles in two builds. */
P.rollBiome=function(){
 const want=S.settings&&S.settings.biome;
 if(want&&want!=='auto'&&BIOMES[want])return BIOMES[want];
 const seed=(this.operationSeed||this.seed||1)>>>0;
 const n=(Math.imul(seed^0x6c078965,2246822519)>>>0)%1000/1000;
 /* Weighted so the winter district is still the house style and still the most common thing
    you see, without being the only thing. */
 const table=[['winter',.32],['thaw',.20],['summer',.17],['woodland',.14],['arid',.09],['ashen',.08]];
 let acc     =0;
 for(const [key,w] of table){acc+=w;if(n<acc)return BIOMES[key];}
 return BIOMES.winter;
};

P.setup=function(){
 baseSetup.call(this);
 if(this.compactLayout&&S.compactLayouts?.[this.compactLayout]?.biome)
  this.biome=BIOMES[S.compactLayouts[this.compactLayout].biome]||this.rollBiome();
 else this.biome=this.rollBiome();
 /* The weather has to agree with the ground. Snow lying on a summer steppe, or falling on it,
    is the single thing most likely to make a new biome look like a bug rather than a place. */
 if(!S.settings?.weather||S.settings.weather==='seeded'){
  const options=this.biome.weather;
  const seed=(this.operationSeed||this.seed||1)>>>0;
  const n=(Math.imul(seed^0x1b56c4e9,2654435761)>>>0)%options.length;
  this.weather=options[n];
 }else if(this.weather==='SNOWFALL'&&!this.biome.snowCover){
  // An explicit choice is honoured, but the ground is repainted to match it.
  this.biome=BIOMES.winter;
 }
 const opts=S.environmentOptions;
 if(opts&&opts.weather[this.weather]!==undefined&&opts.timeOfDay[this.timeOfDay]!==undefined)
  this.visibility=S.nightLit&&S.nightLit()&&this.skyVisibility?this.skyVisibility():opts.weather[this.weather]*opts.timeOfDay[this.timeOfDay];
};

/* The renderers ask for this rather than reaching into the table, so a biome can gain a field
   later without every caller having to learn about it. */
P.palette=function(){return this.biome||BIOMES.winter;};

root.CinderBiomes=BIOMES;
if(typeof module!=='undefined'&&module.exports)module.exports=BIOMES;
})(typeof globalThis!=='undefined'?globalThis:this);
