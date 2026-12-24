/* GENERATED from src/random-start.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Random skirmish — what the game opens on.

   The first thing on the screen used to be the same small fight every time: four squads a side,
   whatever carriers the seed happened to give, and nothing in support. It then opened on a random
   District Control operation: its own ground and weather as ever, force sizes drawn from three to
   eight squads a side on ground to match, its vehicles drawn — armour from none to a carrier and a
   tank a side, wheeled transport from none to the full package, never neither — and every
   supporting arm on both sides: mortars, a gun battery and an air pass.

   The draw (7.11). That was always the same two armies, the Compact against Zarechye, and always an
   even fight. Now a coin is thrown first. Heads, an even fight: the same draw of sizes, ground and
   vehicles as before, between any two armies of the game (the Foundry among them, on the same
   sections as the men: the player asked for that, and it is usually a massacre), the same sky of
   drones over both. Tails, an uneven one, drawn from a table of what the game can really field:

     THE FOUNDRY AGAINST THE GUNS   a few to a dozen frames of a drawn year of the war, on foot,
                                    against an army of men with two batteries of every arm and a
                                    swarm of drones overhead
     A SWARM                        one side's drones are its main arm, nine crews of them; the other
                                    has a few or none (rain, snow and a strong wind keep them all down)
     ARMOUR ON ONE SIDE             carriers and a tank against men with only their rockets
     ONE SIDE'S GUNS                two of every battery against no fire support at all
     ONE SIDE'S AIR                 three times the ground-attack passes, and none for the other
     A NIGHT RAID                   two or three sections of an army with goggles against six or
                                    eight of one with few, in the dark
     VETERANS AGAINST A LEVY        two or three sections of long-service men against eight of men
                                    called up weeks ago
     GUNSHIPS                       an attack-helicopter pair over one side (side-gunships.js)

   Which side has the twist is a second coin: the player commands it as often as he faces it.
   Nothing in any of it is sized for a winner. A massacre is one of the things that happens.

   Into contact (7.342). Before either coin, a third: half of all openings are an encounter (encounters.js), a fight
   that opens with the two sides already close on the country's own ground. An even or uneven fight starts on lines at
   the two edges of its ground, a kilometre or more apart, and its first shot could be a quarter of an hour away. An
   encounter is patrols meeting in a wood, two companies behind facing ridges or climbing either side of one hill, an
   attack with a wood on its flank, a village held against men 300 m out, a race for a crossing, or an ambush on a
   road. It is small: two to four sections a side of two different armies of men, on 800 to 1,500 m of ground,
   nothing on tracks, a Mule now and then (about one side in eight), no fire support or a company's mortars, a drone or
   none. Its coin and everything it draws are on a stream of their own, so a seed that draws no encounter keeps its
   old draw, and a seed whose armies the atlas sends back keeps its encounter.

   Each uneven fight is written as the settings of the battle, so it is the battle: what is one
   side's alone is in `settings.sides[team]` (its own supporting arms, drones, armour, wheels,
   length of service and gunships), read by the files that read the shared settings
   (fire-support.js, drones.js, drone-crews.js, operations.js, factions.js), each of which means
   "as before" when a side says nothing. What the draw was goes with them (`settings.draw`), so
   RESTART, which relaunches from the battle's own settings, replays the same fight and shows the
   same headline.

   The draw is a function of the operation seed, on streams of its own: the old draw on its old
   stream, so an even fight keeps each seed's sizes, ground and vehicles, and everything new on a
   second, so the coin moves nothing the old one drew and nothing in the battle. While RANDOM
   SKIRMISH is ticked on the setup screen every new operation draws again (NEXT OPERATION, the
   observer's loop, GENERATE); changing anything it draws unticks it, because then the player is
   the one choosing.

   Twelve squads a side stays on the setup screen and out of the draw: with every supporting arm
   and a tank a side it runs at about half real time on an ordinary machine, which is not the
   thing to open the game on. */
(function(){
'use strict';
const Sim=globalThis.CinderSim&&CinderSim.Simulation;
const V=(Sim&&Sim.vehicleClasses)||{};
const name=(k     ,fallback     )=>V[k]&&V[k].name||fallback;

/* ---- the draw ------------------------------------------------------------------------------------ */

/* Independent of the battle's own random, like the armour and transport rolls in operations.js. The
   old draw keeps its salt; the coin and everything after it has its own. */
function stream(seed     ,salt=0x5bd1e995){
 let h=(Math.imul((seed>>>0)^salt,2654435761)>>>0)||1;
 return()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296;};
}
const pick=(r     ,table     )=>{
 let x=r()*table.reduce((a     ,t     )=>a+t[1],0);
 for(const [value,weight] of table){if((x-=weight)<0)return value;}
 return table[table.length-1][0];
};
const one=(r     ,list     )=>list[Math.min(list.length-1,Math.floor(r()*list.length))];
/* An uneven fight is between two armies, not one army split: "the Whistle against the Whistle, the Whistle with the
   air" is an even fight's mirror, not this. */
const other=(r     ,list     ,not     )=>one(r,list.filter((k     )=>k!==not));
const RANDOM     ={
 squads:[[3,20],[4,30],[6,30],[8,20]],
 ground:{3:[1000],4:[1000,1500],6:[1500,2000],8:[2000,3000]},  // metres; more men, more room (The country at scale: kilometres of country)
 armour:[['none',15],['carriers',45],['full',40]],
 transport:[['none',25],['utility',35],['full',40]],
 obstacles:[['none',45],['some',40],['heavy',15]]
};
/* The old draw, every field of it on the old stream: what an even fight is fought with. */
function ground(seed     ){
 const r=stream(seed);
 const squads=pick(r,RANDOM.squads);
 const maps=RANDOM.ground[squads];
 const mapSize=maps[Math.floor(r()*maps.length)];
 const armour=pick(r,RANDOM.armour);
 let transport=pick(r,RANDOM.transport);
 if(armour==='none'&&transport==='none')transport='utility';  // something on tracks or wheels, always
 const obstacles=pick(r,RANDOM.obstacles);
 return{mode:'skirmish',scenario:'none',compactLayout:'',squads,mapSize,armour,transport,obstacles,
  fireSupport:'full',vehicleLoadout:'varied',airborneHeld:0};
}

/* The armies of men: the game's own list of armies (factions.js, and any army added after it), less the Foundry, which
   the draw names where it wants it. The police and the Americans are not on that list and are not offered in a skirmish. */
const MEN=((Sim&&Sim.factionOrder)||['coalition','federation','legion','militia','baseline']).filter((k     )=>k!=='machines'&&k!=='police'&&k!=='usa');
const DRAW={
 salt:0x7f4a7c15,
 even:.5,                                    // the first coin: an even fight or an uneven one
 armies:[...MEN,'machines'],                 // an even fight's: any army, either side, the same twice
 sky:[[0,15],[1,40],[2,30],[3,15]],          // the drones over both sides of any fight: none to saturated
 years:['one','four','nine'],
 twists:[['foundry',1],['swarm',1],['armour',1],['guns',1],['air',1],['night',1],['veterans',1],['gunships',1]],
 /* the Foundry's count against the guns: a few frames to a dozen */
 frames:[3,4,6,8,12],
 /* a few sections against many */
 few:[2,3],many:{night:[6,8],veterans:[8]},
 /* months of service: the long-service few, and men called up weeks ago */
 service:{veterans:[72,150],levy:[1,4]},
 /* who carries goggles and who mostly does not (factions.js: nearly all of the Fifth, every man of the Compact; few in
    Zarechye's Line Army, almost none in the Whistle; Meridian's contractors all carry them, 7.10.1). A list names only
    armies the game has: one it does not know yet is passed over. */
 goggles:['legion','coalition','meridian'],dark:['militia','federation'],
 /* who flies gunships: the armies with an air arm (side-gunships.js gives each its type) */
 rotary:['coalition','federation','legion','baseline'],
 /* how many times a seed draws again when the atlas refuses a draw, before the last one stands as it is */
 placeTries:16
};
const TITLES     ={
 even:'An even fight',
 foundry:'The Foundry against the guns and the drones',swarm:'A swarm on one side',armour:'Armour on one side',
 guns:'One side\'s guns',air:'One side\'s air',night:'A night raid',veterans:'Veterans against a levy',gunships:'Gunships over one side'
};
/* (Into contact 7.342) An encounter: which, and what it is fought with. */
const MEET     ={
 salt:0x2545f491,
 share:.5,                                   // the first coin of all: an encounter, or the draw as before
 kinds:[['wood',2],['ridges',1],['crest',2],['flank',2],['hamlet',1.5],['crossing',1.5],['ambush',2]],
 /* each kind's ground (m): the close fights on 800 m, the wider ones on more */
 ground:{wood:[800],ridges:[1500],crest:[800,1000],flank:[1000,1500],hamlet:[800,1000],crossing:[1000,1500],ambush:[800,1000]},
 /* sections a side: [the side with the situation's active part (the attacker, the ambush; in an even one the west),
    the other] */
 sections:{wood:[[2,2],[3,3],[2,3]],ridges:[[3,3],[4,4]],crest:[[3,3],[3,4],[4,4]],flank:[[3,2],[4,2],[4,3]],
  hamlet:[[3,2],[4,2],[4,3]],crossing:[[2,2],[3,3],[2,3]],ambush:[[3,3],[2,3],[3,4]]},
 support:[['none',3],['mortars',1]],         // a fight of rifles; now and then a company's mortars, both sides
 sky:[[0,2],[1,1]],                          // a drone over each side, or none
 mule:.12,                                   // each side's chance of a Mule; none into a wood, where it could not follow
 noMule:['wood']
};
const known=(list     )=>list.filter((k     )=>MEN.includes(k));
function side(d     ,t     ,o     ){d.sides=d.sides||[{},{}];Object.assign(d.sides[t],o);}
function army(d     ,t     ,k     ){if(t)d.factionRed=k;else d.factionBlue=k;}
function sections(d     ,t     ,n     ){if(t)d.squadsRed=n;else d.squadsBlue=n;}

/* Each twist: the fight it is, written onto an even draw. `A` is the side it favours or is about (the side with the
   swarm, the guns, the goggles; the men against the Foundry). */
const TWISTS     ={
 foundry(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,'machines');
  d.foundryYear=one(r,DRAW.years);d.foundryFrames=one(r,DRAW.frames);
  side(d,A,{fireSupport:'full',batteries:2,drones:4});
  /* the works flies a few of its own; no guns behind it, and its frames on foot */
  side(d,1-A,{fireSupport:'none',drones:1,armour:'none',transport:'none'});
 },
 swarm(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  side(d,A,{drones:4});side(d,1-A,{drones:r()<.5?0:1});
 },
 armour(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  side(d,A,{armour:'full'});side(d,1-A,{armour:'none'});
 },
 guns(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  side(d,A,{fireSupport:'full',batteries:2});side(d,1-A,{fireSupport:'none'});
 },
 air(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  side(d,A,{fireSupport:'full',batteries:{mortar:1,gun:1,air:3}});side(d,1-A,{fireSupport:'combined'});
 },
 night(d     ,r     ,A     ){
  army(d,A,one(r,known(DRAW.goggles)));army(d,1-A,one(r,known(DRAW.dark)));
  d.timeOfDay='night';
  const few=one(r,DRAW.few),many=one(r,DRAW.many.night);
  sections(d,A,few);sections(d,1-A,many);
  d.squads=many;d.mapSize=one(r,RANDOM.ground[many]);
 },
 veterans(d     ,r     ,A     ){
  army(d,A,one(r,MEN));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  const few=one(r,DRAW.few),many=one(r,DRAW.many.veterans);
  sections(d,A,few);sections(d,1-A,many);
  d.squads=many;d.mapSize=one(r,RANDOM.ground[many]);
  side(d,A,{service:DRAW.service.veterans});side(d,1-A,{service:DRAW.service.levy});
 },
 gunships(d     ,r     ,A     ){
  army(d,A,one(r,known(DRAW.rotary)));army(d,1-A,other(r,MEN,A?d.factionRed:d.factionBlue));
  side(d,A,{gunships:2});
 }
};

/* An encounter written onto the draw. Its kind, the side with the active part, its ground, sections, support, sky and
   wheels come from its own stream `m`; only the armies from the draw's `r`, so that `again` changes them alone. The
   two armies are armies of men and never the same one: an encounter is two forces of the war meeting. */
function meet(d     ,m     ,r     ){
 const kind=pick(m,MEET.kinds),A=m()<.5?0:1,B=1-A,[na,nb]=one(m,MEET.sections[kind]);
 Object.assign(d,{mapSize:one(m,MEET.ground[kind]),armour:'none',obstacles:'none',fireSupport:pick(m,MEET.support),
  drones:pick(m,MEET.sky),squads:Math.max(3,Math.min(4,Math.max(na,nb)))});
 sections(d,A,na);sections(d,B,nb);
 const mules=[0,1].map(()=>m()<MEET.mule&&!MEET.noMule.includes(kind));
 d.transport=mules[0]||mules[1]?'utility':'none';
 if(mules[0]!==mules[1])side(d,mules[0]?1:0,{transport:'none'});
 army(d,0,one(r,MEN));army(d,1,other(r,MEN,d.factionBlue));
 d.encounter={kind,A};d.encounterKind=kind;
 const K=(Sim&&Sim.encounterKinds||{})[kind]||{};
 d.draw={half:'encounter',twist:kind,side:A,title:K.title||kind};
}

/* The whole draw: the encounter's coin first; else the old draw, then the coin, then the sky and the armies, then the
   twist if the coin said so. `again` draws afresh for the same seed (on a stream salted once more), for a draw the atlas
   says cannot happen. */
function roll(seed     ,again=0){
 const d     ={...ground(seed),factionBlue:'coalition',factionRed:'federation',drones:1,timeOfDay:'day',
  squadsBlue:'',squadsRed:'',foundryFrames:'',foundryYear:'four',sides:null,where:null,when:null,encounter:null,encounterKind:'none'};
 const r=stream(seed,again?(DRAW.salt+Math.imul(again,0x9e3779b9))>>>0:DRAW.salt);
 const m=stream(seed,MEET.salt);
 if(Sim&&Sim.encounterKinds&&m()<MEET.share){meet(d,m,r);d.draw.line=describe(d);return d;}
 const even=r()<DRAW.even;
 d.drones=pick(r,DRAW.sky);
 if(even){
  army(d,0,one(r,DRAW.armies));army(d,1,one(r,DRAW.armies));
  if(d.factionBlue==='machines'||d.factionRed==='machines')d.foundryYear=one(r,DRAW.years);
  d.draw={half:'even',twist:null,side:null,title:TITLES.even};
 }
 else{
  const twist=pick(r,DRAW.twists),A=r()<.5?0:1;
  TWISTS[twist](d,r,A);
  d.draw={half:'uneven',twist,side:A,title:TITLES[twist]};
 }
 d.draw.line=describe(d);
 return d;
}

/* Where on the Vir and when. Every battle is to be placed on the map of the river and dated, and counted (the atlas,
   built beside this edition): the draw invents no place, date or season of its own. It leaves `where` and `when` for the
   atlas, and asks only for what its fight needs, night for the raid and a year of the war for the Foundry. With the atlas
   loaded, each draw is put to it: it comes back placed and dated, or refused as a fight that could not happen on the
   river, and then the same seed draws again. Without it, the draw is the draw and nobody has placed it yet. */
function placed(seed     ){
 const A=globalThis.CinderAtlas;
 let d=roll(seed);
 if(!A||typeof A.placeDraw!=='function')return d;
 for(let k=1;k<=DRAW.placeTries;k++){
  const p=A.placeDraw(d,seed);
  if(p)return p;
  d=roll(seed,k);
 }
 return d;
}

/* ---- saying what was drawn ------------------------------------------------------------------------ */
const ARMY_NAMES     ={coalition:'The Morland Compact',federation:'Zarechye',legion:'The Fifth',militia:'The Whistle',
 baseline:'The Establishment',machines:'The Foundry'};
/* An army as a sentence names it: "the Compact", "Zarechye". */
function called(k     ){
 const F=Sim&&Sim.factions&&Sim.factions[k];
 const full=F?F.name:ARMY_NAMES[k]||k,short=F?F.short:full.replace(/^The /,'');
 return /^The /.test(full)?'the '+short:full;
}
const cap=(s     )=>s.charAt(0).toUpperCase()+s.slice(1);
const N=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const count=(n     ,a     ,b     )=>(N[n]||String(n))+' '+(n===1?a:b);
function describe(d     ){
 const S0=d.sides||[{},{}],keys=[d.factionBlue,d.factionRed];
 const sec=(t     )=>{const v=t?d.squadsRed:d.squadsBlue;return v===''||v==null?d.squads:+v;};
 const men=(t     )=>keys[t]==='machines'?(d.foundryFrames!==''&&d.foundryFrames!=null?count(+d.foundryFrames,'frame','frames')+' of the Foundry, year '+d.foundryYear:
  count(sec(t),'section','sections')+' of the Foundry\'s frames, year '+d.foundryYear):count(sec(t),'section','sections')+' of '+called(keys[t]);
 const armour=(a     )=>({none:'no armour',carriers:'a '+name('carrier','carrier'),full:'a '+name('carrier','carrier')+' and a '+name('tank','tank')}       )[a];
 const wheeled=({none:[],utility:['a '+name('utility','utility vehicle')],
  full:['two '+name('utility','utility vehicle')+'s','a '+name('guntruck','gun truck'),'a '+name('recce','scout')]}       )[d.transport];
 /* what a side drives: "a Kestrel and a Mule a side", "a Kestrel a side, nobody driven" */
 const vehicles=(a     )=>{
  const tracked=a==='none'?[]:a==='carriers'?['a '+name('carrier','carrier')]:['a '+name('carrier','carrier'),'a '+name('tank','tank')];
  const all=[...tracked,...wheeled];
  const list=all.length>1?all.slice(0,-1).join(', ')+' and '+all[all.length-1]:all[0];
  return !all.length?'nothing on tracks or wheels':list+' a side'+(wheeled.length?'':', nobody driven');
 };
 const wheels=wheeled.length?vehicles('none'):'nobody driven';
 const ground=d.obstacles==='heavy'?' · the ground heavily mined and wired':d.obstacles==='some'?' · old minefields and wire':'';
 const sky=['no drones','a few drones over each side','many drones over each side','the sky full of drones on both sides'][d.drones];
 const D=d.draw||{};
 if(D.half==='encounter')return told(d,D,keys,sec);
 const many=(n     )=>cap(count(n,'section','sections'))+' a side';
 if(D.half!=='uneven'){
  const mirror=keys[0]===keys[1],year=(k     )=>k==='machines'?' in year '+d.foundryYear:'';
  return cap(called(keys[0]))+year(keys[0])+' against '+(mirror?'itself':called(keys[1])+year(keys[1]))+': '+count(d.squads,'section','sections')+' a side'+
   ' on '+d.mapSize+' m of ground · '+vehicles(d.armour)+ground+' · mortars, guns and air on both sides · '+sky+'.';
 }
 const A=D.side,B=1-A,a=cap(called(keys[A])),b=called(keys[B]);
 const tail=' On '+d.mapSize+' m of ground'+ground+'.';
 switch(D.twist){
  case'foundry':return cap(men(B))+', on foot, against '+men(A)+' with two batteries of every arm behind them and a swarm of drones overhead; the works flies a few of its own.'+tail;
  case'swarm':return a+'\'s drones are its main arm, nine crews, and several up at any time the weather lets them fly; '+b+' has '+(S0[B].drones?'a few':'none')+' of its own, and its jammers and shotguns. '+many(d.squads)+'.'+tail;
  case'armour':return a+' brings '+armour('full')+'; '+b+' has nothing on tracks, only its rockets. '+many(d.squads)+'; '+wheels+'.'+tail;
  case'guns':return a+' has two of every battery behind it, twice the missions and ready in half the time; '+b+' has no fire support at all. '+many(d.squads)+'.'+tail;
  case'air':return a+' has six ground-attack passes, three times its share, besides its mortars and guns; '+b+' has mortars and guns and nothing in the air. '+many(d.squads)+'.'+tail;
  case'night':return 'At night: '+men(A)+', goggles on most of them, against '+men(B)+', who have few.'+tail;
  case'veterans':return cap(men(A))+', long-service men of six to twelve years, against '+men(B)+' called up a few weeks ago.'+tail;
  case'gunships':return a+' has a pair of '+(keys[A]==='federation'?'Ka-52s':'armed H-60s')+' on station behind its line, coming back rearmed; '+b+' has only what it can shoot up at them. '+many(d.squads)+'.'+tail;
 }
 return '';
}
/* (Into contact 7.342) An encounter, as the card says it: who is where, and what they are about. */
function told(d     ,D     ,keys     ,sec     ){
 const A=D.side,B=1-A,of=(t     )=>count(sec(t),'section','sections')+' of '+called(keys[t]);
 const a=of(A),b=of(B),S0=d.sides||[{},{}];
 const say     ={
  wood:cap(a)+' and '+b+', each sent into the same wood from its own side to search it; neither knows the other is there.',
  ridges:cap(a)+' just behind one crest and '+b+' behind the other, a valley between them; both are sent to take its low ground.',
  crest:cap(a)+' and '+b+' climbing the two slopes of one hill, each a few hundred metres below its top and out of sight of the other.',
  flank:cap(b)+' hold a rise or a village, open ground in front of it; '+a+' come at it, a section out in front and the rest already in the wood on its flank.',
  hamlet:cap(b)+' hold a village; '+a+', who saw them go in, are formed up some 300 m out.',
  crossing:cap(a)+' and '+b+', each sent down its own road to take the same crossing first.',
  ambush:cap(a)+' lie in a wood beside a road; '+b+' are walking down it towards them.'
 };
 const mule=name('utility','utility vehicle'),wheels=d.transport==='none'?'':S0[0].transport==='none'||S0[1].transport==='none'?
  ' · a '+mule+' with '+called(keys[S0[0].transport==='none'?1:0]):' · a '+mule+' a side';
 const sup=d.fireSupport==='mortars'?' · mortars behind both sides':'',sky=d.drones?' · a drone over each side':'';
 if(!say[D.twist])return'';
 return say[D.twist]+' On '+d.mapSize+' m of ground'+wheels+sup+sky+'.';
}
globalThis.CinderRandomSkirmish={roll,placed,ground,describe,called,model:RANDOM,draw:DRAW,twists:TWISTS,titles:TITLES,meet:MEET};

/* ---- the setup screen ------------------------------------------------------------------------------ */

if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const q=(s     )=>document.querySelector(s);

/* Armour could not be chosen for a generated operation at all — it was rolled from the seed, a
   carrier a side and tanks about one time in four. It is now a choice like transport, and the
   draw above uses it. */
const transportLabel=q('#transport')&&q('#transport').closest('label');
if(transportLabel&&!q('#armour')){
 transportLabel.insertAdjacentHTML('beforebegin',
  '<label class="setup-label">ARMOUR<select id="armour">'+
  '<option value="auto" selected>Seeded &middot; a '+name('carrier','carrier')+' a side, tanks in about a quarter of operations</option>'+
  '<option value="none">None &middot; nothing on tracks</option>'+
  '<option value="carriers">Carriers &middot; a '+name('carrier','carrier')+' a side</option>'+
  '<option value="full">Carriers and tanks &middot; a '+name('carrier','carrier')+' and a '+name('tank','tank')+' a side</option>'+
  '</select></label>');
}
/* Obstacles: the ground can have been fought over before — marked minefields, wire, and mines nobody
   marked (mines.js). Offered for District Control, where the ground is generated. */
const mapLabel=q('#mapSize')&&q('#mapSize').closest('label');
if(mapLabel&&!q('#obstacles')){
 mapLabel.insertAdjacentHTML('afterend',
  '<label class="setup-label">OBSTACLES<select id="obstacles">'+
  '<option value="none" selected>None &middot; open ground</option>'+
  '<option value="some">Some &middot; old minefields, wire, and a few mines nobody marked</option>'+
  '<option value="heavy">Heavy &middot; the approaches mined and wired</option>'+
  '</select></label>');
}
/* (Into contact 7.342) The set-up: where the two sides start. The ground's own (start lines at its edges), or one of the
   encounters (encounters.js), each on ground of its size unless the size is changed after it. */
if(mapLabel&&!q('#encounter')){
 const K=(Sim&&Sim.encounterKinds)||{};
 mapLabel.insertAdjacentHTML('beforebegin','<label class="setup-label">SET-UP<select id="encounter">'+
  '<option value="none" selected>At the edges &middot; each side on a start line at its own edge of the ground</option>'+
  Object.keys(MEET.ground).map((k)=>'<option value="'+k+'">'+(K[k]?K[k].short+' &middot; '+K[k].title.toLowerCase():k)+'</option>').join('')+
  '</select></label>');
 /* a kind chosen by hand brings its own ground; back at the edges, ground the generator lays at scale */
 q('#encounter').addEventListener('change',()=>{
  if(writing)return;
  const v=q('#encounter').value,ms=q('#mapSize');if(!ms)return;
  const size=MEET.ground[v]?MEET.ground[v][0]:Number(ms.value)<1000?1000:null;
  if(size){ms.value=String(size);ms.dispatchEvent(new Event('change',{bubbles:true}));}
 });
}
const mission=q('#gameMode')&&q('#gameMode').closest('section');
const heading=mission&&mission.querySelector('h3');
if(heading&&!q('#randomSkirmish')){
 heading.insertAdjacentHTML('afterend',
  '<label class="setup-label setup-toggle"><input id="randomSkirmish" type="checkbox" checked> RANDOM SKIRMISH'+
  '<span>Every new operation is drawn. Half are an even fight between any two armies of the game, with every supporting arm '+
  'on both sides; half are uneven: the Foundry against the guns and the drones, one side\'s swarm, armour, guns, air or '+
  'gunships, a night raid, veterans against a levy; and half of everything drawn is an encounter, the two sides already '+
  'close: patrols in a wood, ridges, a hill, a flank, a village, a crossing, an ambush. Change any of it to choose for yourself.</span></label>');
}
const style=document.createElement('style');
style.textContent='#operationSetup .setup-label.setup-toggle{cursor:pointer}'+
 '#operationSetup .setup-label.setup-toggle input{display:inline-block;width:auto;margin:0 8px 0 0;padding:0;vertical-align:middle}'+
 '#operationSetup .setup-label.setup-toggle span{display:block;margin-top:4px}';
document.head.append(style);

/* Armour is a District Control choice; the other modes field their own vehicles or none. */
function armourAllowed(){
 const sv=q('#scenario')?.value||'none';
 /* ...and on the escorts, which are fought on a generated district with whatever the operation has. */
 const plain=q('#gameMode').value==='skirmish'&&(sv==='none'||!!(window.CinderScenarioOnDistrict&&window.CinderScenarioOnDistrict(sv)));
 const a=q('#armour');if(a)a.disabled=!plain;
 const o=q('#obstacles');if(o)o.disabled=!plain||!!(q('#compactLayout')?.value);
 /* an encounter is laid on the generated country, without a scenario of its own */
 const e=q('#encounter');if(e)e.disabled=q('#gameMode').value!=='skirmish'||sv!=='none'||!!(q('#compactLayout')?.value);
}
for(const id of ['#gameMode','#scenario','#compactLayout'])q(id)?.addEventListener('change',armourAllowed);
armourAllowed();

/* What the draw writes, in the order the screen's own logic wants to hear about it: the mode
   first, then what depends on it; the armies before the Foundry's count and year, which the
   screen offers only once one side is the Foundry, and the year last, since writing it fills
   everything under it afresh. What has no control on the screen (a side's own guns, drones,
   armour, wheels, service and gunships) goes into the battle's settings beside them, at the
   launch. */
const FIELDS=[['mode','#gameMode'],['scenario','#scenario'],['compactLayout','#compactLayout'],
 ['squads','#forceSize'],['airborneHeld','#airborneHeld'],['encounterKind','#encounter'],['mapSize','#mapSize'],['armour','#armour'],
 ['transport','#transport'],['vehicleLoadout','#vehicleLoadout'],['obstacles','#obstacles'],['fireSupport','#fireSupport'],
 ['timeOfDay','#timeOfDay'],['factionBlue','#factionBlue'],['factionRed','#factionRed'],['drones','#drones'],['halters','#halters'],
 ['squadsBlue','#squadsBlue'],['squadsRed','#squadsRed'],['foundryFrames','#foundryFrames'],['foundryYear','#foundryYear']];
let writing=false;
function write(d     ){
 writing=true;
 try{
  for(const [key,sel] of FIELDS){
   const el=q(sel);if(!el||d[key]===undefined)continue;
   el.value=String(d[key]);
   el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  /* The armies are the draw's now: the screen's "your army by default" (colours-ui.js formDefaults), which loads after
     this file and the opening's launch, would otherwise put the player's own army back over the one drawn, and in
     telling the screen so untick this box straight after the first battle. */
  const b=q('#factionBlue');if(b)b.dataset.ccDefaulted='1';
 }finally{writing=false;}
}
/* The player changing any of it is the player choosing — and so is anything the screen changes in
   answer to him, such as the mode a scenario he picked needs. Only the draw's own writes do not
   count. */
for(const [,sel] of FIELDS)q(sel)?.addEventListener('change',()=>{
 if(!writing&&q('#randomSkirmish'))q('#randomSkirmish').checked=false;
});

/* ---- launching -------------------------------------------------------------------------------------- */

/* Every launch that states nothing of its own — the first one, NEXT OPERATION, the loop, GENERATE —
   draws while the box is ticked. RESTART and the campaign say exactly what they want, and get it:
   RESTART relaunches from the battle's own settings, the draw's sides and headline among them. */
const baseLaunch=launchOperation;
window.launchOperation=function(seed=freshSeed(),auto=true,overrides={}){
 const box=q('#randomSkirmish');
 const d=box&&box.checked&&!(overrides&&Object.keys(overrides).length)?placed(seed):null;
 if(d)write(d);
 const extra=d?{draw:d.draw,...(d.sides?{sides:d.sides}:{}),where:d.where,when:d.when,encounter:d.encounter}:null;
 const out=baseLaunch(seed,auto,extra||overrides);
 if(d&&sim&&sim.operationSeed===seed){
  /* (7.342) an encounter the world could not give is laid as the next kind it could (encounters.ts): the card says
     what was laid */
  const E=sim.encounter;
  if(d.encounter&&E&&E.kind!==d.encounter.kind){
   d.draw.twist=E.kind;d.draw.title=E.title;
   const said=told(d,d.draw,[d.factionBlue,d.factionRed],(t     )=>{const v=t?d.squadsRed:d.squadsBlue;return v===''||v==null?d.squads:+v;});
   d.draw.line=said||cap(E.line)+'.';
  }
  sim.randomSkirmish=d;
  /* (Every word 7.419) kept with the draw: a battle fought on a thread of its own is told it as well (ghost-thread.ts) */
  d.said=['THE DRAW',d.draw.title.toUpperCase()+' · '+d.draw.line];
  sim.log?.(...d.said);
 }
 return out;
};

/* The opening: a random skirmish, on a battle of its own. It asks for the player's command, paused, as the game always
   opened; with AUTOPLAY ALWAYS on (7.103, the default) launchOperation starts it in autoplay, running. Its card of the opposing forces is shown once the
   page has loaded (colours-ui.js, which draws it, loads after this file). */
if(q('#randomSkirmish')?.checked){
 window.launchOperation(freshSeed(),false);
 addEventListener('load',()=>{
  if(typeof sim!=='undefined'&&sim&&sim.randomSkirmish&&!sim.time&&window.CinderColours&&CinderColours.showOpfor)
   setTimeout(()=>CinderColours.showOpfor(false),60);
 });
}
})();
