/* GENERATED from src/peoples.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Colours 4.4 — the peoples of the Vir, and how each of them names a man.

   A name was a first name and a surname drawn from a list. That is how a spreadsheet names people. A people names
   a man the way its history has taught it to, and the way it does it says where he is from before he says a word:

     THE COMPACT       six coasts in one battalion — Scots and Northumbrians, Dutch and Frisians, Danes and
                       Norwegians, Flemings and men from the German coast. A man is named as his own coast names
                       people, so a Frisian first name comes with a Frisian surname; his card says which coast.
     ZARECHYE          a first name, a patronymic from his father's, and a surname. A company is raised from one
                       district and keeps its name, so the men of a section are zemlyaki — from the same streets —
                       but for the odd man posted in from elsewhere.
     THE FOUR VALLEYS  a saint's name in the valley form, and the name of his family's tower-house: Ca'Tschierv, the
                       deer house. A third of the Fifth carries the name of a house in the Low Valley, on the other
                       side of the line; most of the young ones have never seen it.
     THE BASIN         a name as the coal towns give them — Ukrainian or Russian, Greek from the old steppe villages,
                       Tatar, a few of everyone the pits ever drew — and a callsign, which is what everybody calls
                       him. Nobody in the Whistle uses his own name on the radio.
     THE ESTABLISHMENT whoever was posted to the exercise enemy this year: a man of any of the above.

   Each pool keeps FIRST and LAST for anything that only wants a name, and `make(rand, ctx)` for the person: his
   name and whatever else his people's way of naming gives him. Presentation and record only — nothing here moves
   the battle. None of these is a real people; the naming customs are real ones, borrowed. */
(function(root){
'use strict';
const Sim=root.CinderSim;
if(!Sim)return;
const S=Sim.Simulation;
const POOLS=S.factionPools||(S.factionPools={});
/* The roll 7.21. A list of names that has been given its roll (attach, at the foot of this file: the list's own names and
   the additions of names-more.js, commonest first) is drawn from the roll with the common names commoner: the k-th of
   n is reached by a draw u through n u^skew, so the commonest tenth of the families names about a fifth of the men
   (skew 1.5) and the commonest tenth of the given names about three in ten (skew 1.9; EST, after the long tails every
   register of names shows). One draw, as before. Off, or for a list with no roll (the houses, the callsigns, the
   districts), every name on the list is as likely as every other, as it was. */
const NM=S.namesModel||(S.namesModel={on:true,family:1.5,given:1.9,double:.4});
const pickOf=(list     ,r     )=>{
 if(NM.on&&list.rank){const n=list.rank.length;return list.rank[Math.min(n-1,Math.floor(n*Math.pow(r(),list.skew||1)))];}
 return list[Math.floor(r()*list.length)%list.length];
};
function weighted(table     ,r     ){let t=0;for(const k in table)t+=table[k].w;let x=r()*t;for(const k in table){x-=table[k].w;if(x<=0)return k;}return Object.keys(table)[0];}
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
/* A name nobody else in this battle (or this roster) already has, when the caller is keeping count. */
function unique(make     ,ctx     ){
 const taken=ctx&&ctx.taken;
 let got=null;
 for(let i=0;i<24;i++){got=make();if(!taken||!taken.has(got.name))break;}
 if(taken)taken.add(got.name);
 return got;
}

/* ---- the Compact: six coasts --------------------------------------------------------------------------------- */
const COASTS     ={
 scots:{w:.17,coast:'the Aird',
  FIRST:['Callum','Euan','Fraser','Angus','Ross','Lachlan','Hamish','Struan','Murray','Graeme','Alistair','Ruaridh','Finlay','Gregor',
   'Iain','Kenneth','Duncan','Neil','Gordon','Craig','Stuart','Ewan','Blair','Grant','Magnus','Sandy','Torquil','Innes'],
  LAST:['Rennie','Gilmour','Duthie','Mair','Buchan','Leask','Watt','Bain','Ritchie','Shearer','Gauld','Mackie','Strachan','Cowie',
   'Esson','Thain','Sinclair','Moodie','Robb','Garden','Ogston','Mutch','Tulloch','Flett','Rendall','Isbister','Spence','Linklater']},
 english:{w:.13,coast:'Fenmark',
  FIRST:['Tom','Harry','Joe','Sam','Ben','Luke','Josh','Danny','Ryan','Adam','Lewis','Jamie','Liam','Owen','Jack','Alfie','Ethan',
   'Kieran','Shaun','Dale','Craig','Michael','Robbie','Callum'],
  LAST:['Charlton','Milburn','Robson','Dodds','Elliott','Armstrong','Hetherington','Laidler','Brough','Coxon','Forster','Thirlwell',
   'Ridley','Teasdale','Wardle','Hepple','Bainbridge','Dinsdale','Pybus','Liddle','Stobbs','Tweddle','Errington','Rutherford']},
 dutch:{w:.18,coast:'Nederwaard',
  FIRST:['Joost','Bram','Daan','Ruben','Thijs','Stijn','Jeroen','Maarten','Wouter','Pieter','Klaas','Gerrit','Bas','Niels','Sander',
   'Koen','Luuk','Teun','Mees','Floris','Jasper','Rutger','Freek','Gijs'],
  LAST:['Bakker','Visser','Smit','Mulder','de Boer','Brouwer','Koopman','Schuurman','van Dam','de Vries','Akkerman','Wolters','Hekman',
   'Kroeze','Verhoeven','van Wijk','Dekker','Prins','Ruiter','Molenaar','Timmermans','Zwart','Hoogland','Kooistra']},
 frisian:{w:.1,coast:'Terpelân',
  FIRST:['Sjoerd','Jelle','Douwe','Hidde','Jorrit','Wybe','Sietse','Tjeerd','Auke','Bauke','Durk','Gerben','Hylke','Lolke','Rintje',
   'Sybren','Tsjalling','Wytse','Ype','Fokke'],
  LAST:['Hiemstra','Postma','Dijkstra','Hoekstra','Zijlstra','Wiersma','Veenstra','Bosma','Tuinstra','Algra','Bergsma','Feenstra',
   'Haitsma','Jelsma','Rienstra','Sijbesma','Terpstra','Wijbenga','Yntema','Brouwer']},
 danish:{w:.13,coast:'Klitmark',
  FIRST:['Rasmus','Mads','Søren','Jens','Anders','Mikkel','Kasper','Frederik','Emil','Asger','Morten','Troels','Bjarke','Esben','Jeppe',
   'Kristian','Niels','Palle','Ulrik','Villads'],
  LAST:['Kjær','Thomsen','Mortensen','Sørensen','Lauritsen','Juhl','Fogh','Bech','Dahlgaard','Kristoffersen','Overgaard','Kirkegaard',
   'Mølgaard','Skov','Holm','Bonde','Damgaard','Lund','Hvid','Brix']},
 norwegian:{w:.12,coast:'Brattland',
  FIRST:['Eirik','Håkon','Sindre','Torbjørn','Øystein','Vegard','Steinar','Magnus','Sigurd','Halvard','Ole','Knut','Arne','Geir',
   'Trond','Espen','Lars','Audun','Bjørnar','Ivar'],
  LAST:['Haugland','Solheim','Eide','Bakke','Strand','Vik','Nygaard','Aas','Lunde','Tveit','Haugen','Berge','Myklebust','Skjelbred',
   'Rønning','Fjeld','Lie','Sætre','Bjørkli','Grøtte']},
 flemish:{w:.08,coast:'Duinhoek',
  FIRST:['Pieter-Jan','Wout','Kobe','Jens','Seppe','Lowie','Wannes','Brecht','Stijn','Ward','Robbe','Arne','Jef','Lander','Bert'],
  LAST:['Claes','Vermeulen','Desmet','Peeters','Maes','Wouters','Goossens','De Smedt','Van Damme','Verbeke','Coppens','Lambrecht',
   'Demuynck','Vandenberghe','Ketels']},
 german:{w:.09,coast:'Kleiland',
  FIRST:['Hauke','Jannik','Fiete','Momme','Hinnerk','Keno','Tjark','Henning','Malte','Bendix','Lasse','Ocke','Thees','Brar','Jan-Ole'],
  LAST:['Brodersen','Petersen','Paulsen','Hansen','Carstensen','Martens','Jacobsen','Nissen','Feddersen','Ketelsen','Boysen',
   'Ingwersen','Thiessen','Lorenzen','Hinrichsen']}
};
POOLS.northsea={
 FIRST:Object.values     (COASTS).flatMap(c=>c.FIRST),LAST:Object.values     (COASTS).flatMap(c=>c.LAST),coasts:COASTS,
 make(r     ,ctx     ){
  return unique(()=>{
   const k=weighted(COASTS,r),C=COASTS[k];
   return{name:pickOf(C.FIRST,r)+' '+pickOf(C.LAST,r),coast:C.coast,people:'northsea'};
  },ctx);
 }
};

/* ---- Zarechye: a patronymic, and a district --------------------------------------------------------------------- */
const DISTRICTS=['Kamenny Brod','Krutoyar','Belaya Balka','Sukhoy Log','Nizhnyaya Pristan','Gorelovka','Ust-Lugovaya','Staroye Pole',
 'Pesochnaya','Verkhniy Ples','Kholmogorka','Zhuravlyovka','Lebyazhye','Rechnoye','Lugovoye','Tikhiye Vody','Sosnovka','Kurgany'];
/* The father's name made into his son's middle one, as the language does it, irregulars and all. */
const IRREGULAR     ={Pavel:'Pavlovich',Lev:'Lvovich',Pyotr:'Petrovich',Ilya:'Ilyich',Nikita:'Nikitich',Foma:'Fomich',Kuzma:'Kuzmich',
 Yakov:'Yakovlevich',Mikhail:'Mikhailovich',Fyodor:'Fyodorovich'};
function patronymic(father     ){
 if(IRREGULAR[father])return IRREGULAR[father];
 if(/[ae]i$/.test(father))return father.slice(0,-1)+'yevich';
 if(/i$/.test(father))return father+'yevich';
 if(/a$/.test(father))return father.slice(0,-1)+'ich';
 if(/y$/.test(father))return father.slice(0,-1)+'yevich';
 return father+'ovich';
}
S.patronymic=patronymic;
const slavic=POOLS.slavic;
if(slavic){
 slavic.districts=DISTRICTS;
 slavic.make=function(r     ,ctx     ){
  const sim=ctx&&ctx.sim,u=ctx&&ctx.u;
  /* A section is from one district; one man in six or so was posted in from somewhere else. */
  const own=sim&&u&&u.squad!=null?DISTRICTS[hash((sim.operationSeed||sim.seed||1)+':district:'+u.team+':'+u.squad)%DISTRICTS.length]:null;
  return unique(()=>{
   const first=pickOf(slavic.FIRST,r),father=pickOf(slavic.FIRST,r);
   return{name:first+' '+pickOf(slavic.LAST,r),patronymic:patronymic(father),
    hometown:own&&r()>.17?own:pickOf(DISTRICTS,r),people:'slavic'};
  },ctx);
 };
}

/* ---- the Four Valleys: a saint's name, and a house ----------------------------------------------------------------- */
const VALLEY_GIVEN     =['Duosch','Flurin','Gian','Jachen','Linard','Men','Not','Peder','Riet','Tumasch','Uorsin','Clo','Andri','Curdin',
 'Gieri','Mattias','Fadri','Placi','Rest','Sep','Balser','Chasper','Gudench','Lurench','Nuot','Schimun','Bistgaun','Ciril','Dumeni',
 'Luregn','Pieder','Risch','Vigeli','Zaccaria','Bartolome','Clau','Durich','Gaudenz','Mengiu','Ursin','Valentin','Silvester',
 'Benedetg','Gion','Martin','Paul','Toni','Jon'];
/* Houses, with what their names mean in the valley tongue. */
const HOUSES=[['Grisch','the grey house'],['Nova','the new house'],['Veglia','the old house'],['Sut','the lower house'],
 ['Sura','the upper house'],['Tschierv','the deer house'],['Lain','the timber house'],['Mür','the walled house'],['Tuor','the tower'],
 ['Clavau','the barn house'],['Fontauna','the house at the spring'],['Pradè','the meadow house'],['Aual','the house by the brook'],
 ['Larisch','the larch house'],['Dschember','the stone-pine house'],['Uors','the bear house'],['Luf','the wolf house'],
 ['Corv','the raven house'],['Pitschen','the little house'],['Grond','the big house'],['Sontga','the holy house'],['Glatsch','the ice house'],
 ['Plaz','the house on the square'],['Punt','the bridge house'],['Mulin','the mill'],['Fuorn','the bakehouse'],['Chalchera','the limekiln'],
 ['Vadret','the glacier house'],['Arsa','the burnt house'],['Nair','the black house'],['Alva','the white house'],['Cotschna','the red house'],
 ['Verda','the green house'],['Clüs','the house in the gorge'],['Spinatsch','the thorn house'],['Saletg','the willow house'],
 ['Sulom','the threshold house'],['Bargia','the hay barn'],['Muntanella','the house on the knoll'],['Vigna','the vineyard house'],
 ['Torcla','the press house'],['Tschuvetta','the owl house'],['Fö','the fire house'],['Crusch','the house at the cross']];
/* The Low Valley's own houses: its vineyards and wine presses among them, all on the far side of the line now. */
const LOW_ONLY=new Set(['Vigna','Torcla','Saletg','Punt','Mulin']);
POOLS.valleys={
 FIRST:VALLEY_GIVEN,LAST:HOUSES.map(([h])=>'Ca’'+h),houses:HOUSES,
 make(r     ,ctx     ){
  return unique(()=>{
   const [h,meaning]=pickOf(HOUSES,r);
   const lost=LOW_ONLY.has(h)||r()<.3;
   /* (The roll 7.21: the valleys have forty-four houses and no more, so it is the given names that tell two men of a
      house apart, as there: two names in five men (EST), the first of them one of a few, Gian Duri, Jon Peider) */
   let given=pickOf(VALLEY_GIVEN,r);
   if(NM.on&&VALLEY_GIVEN.lead){const two=r()<NM.double,lead=pickOf(VALLEY_GIVEN.lead,r);if(two&&lead!==given)given=lead+' '+given;}
   return{name:given+' Ca’'+h,house:'Ca’'+h,houseMeaning:meaning,houseLost:lost,people:'valleys'};
  },ctx);
 }
};

/* ---- the coal basin: a name, and a callsign ------------------------------------------------------------------------ */
const BASIN     ={
 slav:{w:.55,
  FIRST:['Mykola','Oleksandr','Serhiy','Vasyl','Yuriy','Bohdan','Taras','Petro','Ivan','Viktor','Anatoliy','Volodymyr','Hennadiy',
   'Valeriy','Ihor','Oleh','Roman','Dmytro','Andriy','Stepan','Yevhen','Vitaliy','Leonid','Arkadiy','Sergei','Gennadi','Yuri','Vova'],
  LAST:['Kravchenko','Bondar','Tkachuk','Moroz','Lysenko','Melnyk','Hnatyuk','Shevchuk','Zinchenko','Kucher','Panchenko','Hryhorenko',
   'Shapoval','Kovtun','Rudenko','Holub','Prykhodko','Chornyi','Dyachenko','Tarasenko','Ostapenko','Rybak','Bilous','Savchuk',
   'Bondarenko','Shevchenko','Kovalenko','Tkachenko','Boyko','Oliynyk','Kalinin','Dyomin','Shubin','Gromov']},
 greek:{w:.18,
  FIRST:['Kharlampiy','Feodosiy','Panteley','Khristofor','Anastas','Konstantin','Prokopiy','Savva','Dmitriy','Fyodor','Ilya','Yanis'],
  LAST:['Demerdzhi','Kalfa','Kiryakov','Papazov','Saltan','Topal','Yalanzhi','Kharakhash','Chakhov','Khadzhinov','Kurti','Bakhchi',
   'Khristoforov','Karakoz','Mitrofanidi']},
 tatar:{w:.17,
  FIRST:['Rinat','Ildar','Ruslan','Marat','Rustam','Ilshat','Damir','Azat','Rafael','Ilnur','Timur','Rafik','Aidar','Ramil'],
  LAST:['Khabibullin','Gataullin','Nurmukhametov','Valiullin','Sharipov','Yakupov','Gilmanov','Sadykov','Fattakhov','Zaripov',
   'Mingazov','Khairullin','Ibragimov','Galiev']},
 other:{w:.1,
  FIRST:['Ashot','Gevorg','Karen','Levan','Giorgi','Elchin','Rashad','Vardan','Zurab'],
  LAST:['Petrosyan','Sargsyan','Avakyan','Gelashvili','Beridze','Aliyev','Huseynov','Ter-Grigoryan','Chkheidze']}
};
/* Callsigns, and what they mean. Chosen by the man or given him by the others; nobody chooses "Monk". */
const CALLSIGNS=[['Tabak','tobacco'],['Shakhta','the pit'],['Lom','crowbar'],['Monakh','monk'],['Grek','the Greek'],
 ['Bibliotekar','librarian'],['Fonar','lamp'],['Kum','godfather'],['Dyadya','uncle'],['Pesok','sand'],['Zubilo','chisel'],
 ['Kotel','boiler'],['Shtrek','the drift'],['Lava','the coal face'],['Medved','bear'],['Tikhiy','quiet'],['Ryzhiy','ginger'],
 ['Dok','doc'],['Sedoy','grey'],['Beton','concrete'],['Kompas','compass'],['Batya','dad'],['Vint','screw'],['Dizel','diesel'],
 ['Babai','the bogeyman'],['Khudozhnik','the artist'],['Muzykant','musician'],['Uchitel','teacher'],['Pochtalyon','postman'],
 ['Kholod','cold'],['Kran','crane'],['Ugol','coal'],['Ogonyok','little flame'],['Domkrat','jack'],['Botsman','bosun'],
 ['Shaman','shaman'],['Gvozd','nail'],['Prorab','foreman'],['Lis','fox'],['Kot','tomcat'],['Tuman','fog'],['Veter','wind'],
 ['Sever','north'],['Bars','snow leopard'],['Kalina','guelder rose'],['Terrikon','the slag heap'],['Kopor','pick'],['Svist','whistle'],
 ['Skripach','fiddler'],['Starik','old man'],['Malyi','the kid'],['Pastukh','shepherd'],['Mayak','lighthouse'],['Klyuch','key']];
POOLS.basin={
 FIRST:Object.values     (BASIN).flatMap(b=>b.FIRST),LAST:Object.values     (BASIN).flatMap(b=>b.LAST),callsigns:CALLSIGNS,
 make(r     ,ctx     ){
  const got=unique(()=>{const k=weighted(BASIN,r),B=BASIN[k];return{name:pickOf(B.FIRST,r)+' '+pickOf(B.LAST,r),people:'basin',origin:k};},ctx);
  /* His callsign: his own in this fight, if the town has not run out of them. */
  const sim=ctx&&ctx.sim,used=sim?(sim._callsignsTaken??=new Set()):null;
  let pick=null;
  for(let i=0;i<20;i++){const c=pickOf(CALLSIGNS,r);if(!used||!used.has(c[0])){pick=c;break;}}
  if(!pick)pick=pickOf(CALLSIGNS,r);
  if(used)used.add(pick[0]);
  got.alias=pick[0];got.aliasMeaning=pick[1];
  return got;
 }
};

/* ---- the Establishment: anybody ------------------------------------------------------------------------------------ */
POOLS.all={
 get FIRST(){return [...POOLS.northsea.FIRST,...(slavic?slavic.FIRST:[]),...VALLEY_GIVEN,...POOLS.basin.FIRST];},
 get LAST(){return [...POOLS.northsea.LAST,...(slavic?slavic.LAST:[]),...POOLS.valleys.LAST,...POOLS.basin.LAST];},
 make(r     ,ctx     ){
  const from=pickOf(['northsea','slavic','valleys','basin'],r);
  const got=POOLS[from]&&POOLS[from].make?POOLS[from].make(r,{...ctx,u:null}):{name:'Pat Doe'};
  /* An exercise enemy is posted in from his own army: he keeps his name, not his army's habits. */
  delete got.alias;delete got.aliasMeaning;delete got.hometown;delete got.houseLost;
  got.postedFrom=from;
  return got;
 }
};

/* Meridian recruits across the corridor. A contractor keeps a name from one coherent home culture, and records
   the service he left. Membership is a job, not another invented nationality. */
POOLS.contractors={
 get FIRST(){return POOLS.all.FIRST;},get LAST(){return POOLS.all.LAST;},
 make(r     ,ctx     ){
  const from=pickOf(['northsea','northsea','slavic','valleys','basin'],r);
  const got=POOLS[from].make(r,{...ctx,u:null});
  delete got.alias;delete got.aliasMeaning;
  got.postedFrom=from;got.people='contractors';
  return got;
 }
};
/* The roll 7.21: each list of names is given its roll: its own names and the additions (names-more.js), commonest
   first, each name once. The list itself is left as it was, for whoever reads it whole and for the model switched off. */
{
 const MORE=root.CinderNamesMore;
 const attach=(list     ,more     ,front     ,skew     )=>{
  if(!list||!more||!more.length)return;
  const seen=new Set(),rank=[];
  for(const n of front?[...more,...list]:[...list,...more])if(!seen.has(n)){seen.add(n);rank.push(n);}
  list.rank=rank;list.skew=skew;
 };
 if(MORE){
  if(slavic&&MORE.slavic){attach(slavic.FIRST,MORE.slavic.FIRST,false,NM.given);attach(slavic.LAST,MORE.slavic.LAST,false,NM.family);}
  for(const k in COASTS){const m=MORE.coasts&&MORE.coasts[k];if(!m)continue;attach(COASTS[k].FIRST,m.FIRST,!!m.front,NM.given);attach(COASTS[k].LAST,m.LAST,!!m.front,NM.family);}
  for(const k in BASIN){const m=MORE.basin&&MORE.basin[k];if(!m)continue;attach(BASIN[k].FIRST,m.FIRST,false,NM.given);attach(BASIN[k].LAST,m.LAST,false,NM.family);}
  if(MORE.valleys){attach(VALLEY_GIVEN,MORE.valleys.GIVEN,false,NM.given);VALLEY_GIVEN.lead=MORE.valleys.lead;}
 }
}
S.peoples={coasts:COASTS,districts:DISTRICTS,houses:HOUSES,callsigns:CALLSIGNS,patronymic};
/* What a person can carry beyond his name, for anything that copies a man from a roll onto the field. */
S.personExtras=['alias','aliasMeaning','house','houseMeaning','houseLost','coast','patronymic','hometown','people','postedFrom','origin'];
})(typeof globalThis!=='undefined'?globalThis:this);
