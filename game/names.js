/* GENERATED from src/names.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* One name pool for the whole game.

   There were three lists — one in the campaign, one in the headquarters, one for battlefield
   people — of thirty given names and thirty surnames each. A company of sixty-four men drawn
   from thirty and thirty produces obvious collisions in the first platoon: three Reese Langs on
   one roster, two men with the same name in the same section. That is the birthday problem, and
   thirty names is well inside it.

   This is one pool, an order of magnitude larger, shared by every generator. The overwhelming
   majority are western — English, Irish, Scottish, Welsh, French, German, Italian, Spanish,
   Portuguese, Dutch, Nordic and the American surnames that came out of all of them — with a
   smaller tail from elsewhere, because a formation is not ethnically uniform and never was.

   Nothing here is a real person. They are ordinary names in ordinary proportions. */
(function(){

/* ---- given names ----------------------------------------------------------------------------

   Weighted by listing rather than by number: the common ones appear once each and the pool is
   drawn flat, which is close enough to a real distribution for a roster of this size and avoids
   a generator that produces eleven men called James. */
const FIRST=[
 // English and American
 'James','John','Robert','Michael','William','David','Richard','Joseph','Thomas','Charles',
 'Christopher','Daniel','Matthew','Anthony','Mark','Donald','Steven','Paul','Andrew','Joshua',
 'Kenneth','Kevin','Brian','George','Timothy','Ronald','Edward','Jason','Jeffrey','Ryan',
 'Jacob','Gary','Nicholas','Eric','Jonathan','Stephen','Larry','Justin','Scott','Brandon',
 'Benjamin','Samuel','Gregory','Alexander','Patrick','Frank','Raymond','Jack','Dennis','Jerry',
 'Tyler','Aaron','Jose','Adam','Nathan','Henry','Zachary','Douglas','Peter','Kyle',
 'Noah','Ethan','Jeremy','Walter','Christian','Keith','Roger','Terry','Austin','Sean',
 'Gerald','Carl','Harold','Dylan','Arthur','Lawrence','Jordan','Jesse','Bryan','Billy',
 'Bruce','Gabriel','Logan','Albert','Willie','Alan','Juan','Wayne','Elijah','Randy',
 'Roy','Vincent','Ralph','Eugene','Russell','Bobby','Mason','Philip','Louis','Riley',
 // Irish, Scottish and Welsh
 'Connor','Liam','Declan','Rory','Cillian','Eamon','Fergus','Niall','Ronan','Padraig',
 'Callum','Duncan','Ewan','Fraser','Hamish','Lachlan','Malcolm','Angus','Struan','Blair',
 'Gareth','Rhys','Owen','Idris','Emrys','Dafydd','Huw','Morgan','Griffith','Trevor',
 // French
 'Antoine','Julien','Mathieu','Olivier','Pascal','Thibault','Guillaume','Laurent','Remy','Etienne',
 'Gaspard','Florian','Bastien','Clement','Armand','Luc','Marcel','Didier','Gilles','Yves',
 // German, Dutch and Flemish
 'Lukas','Felix','Jonas','Sebastian','Maximilian','Stefan','Dieter','Klaus','Reinhard','Gunther',
 'Bastian','Matthias','Tobias','Hendrik','Willem','Bram','Joris','Maarten','Sander','Ruud',
 // Italian, Spanish and Portuguese
 'Marco','Luca','Matteo','Alessandro','Giovanni','Stefano','Riccardo','Fabio','Enzo','Salvatore',
 'Diego','Javier','Mateo','Rafael','Alejandro','Sergio','Ignacio','Tomas','Emilio','Santiago',
 'Duarte','Rui','Tiago','Nuno','Bruno',
 // Nordic
 'Erik','Anders','Bjorn','Magnus','Soren','Lars','Niels','Gustav','Rasmus','Henrik',
 'Mikkel','Espen','Torben','Halvard','Leif','Sigurd','Axel','Emil','Kasper','Odin',
 // The short unisex set the previous lists leaned on, kept because they read as service names
 'Casey','Avery','Ellis','Rowan','Quinn','Marlow','Sage','Reese','Arden','Drew',
 'Blake','Shane','Cody','Dale','Grant','Hale','Reid','Vance','Wade','Colt',
 // The smaller tail from elsewhere
 'Aleksy','Marek','Ilya','Nikita','Sorin','Janek','Rafal','Ondrej','Pavel','Bogdan',
 'Kacper','Milos','Anton','Ruslan','Teodor','Dara','Amir','Omar','Tariq','Hassan',
 'Kenji','Hiro','Jin','Wei','Arun','Ravi','Sanjay','Dev','Kofi','Tendai'
];

/* ---- surnames ------------------------------------------------------------------------------- */
const LAST=[
 // English and American
 'Smith','Johnson','Williams','Brown','Jones','Miller','Davis','Wilson','Anderson','Taylor',
 'Thomas','Moore','Jackson','Martin','Lee','Thompson','White','Harris','Clark','Lewis',
 'Robinson','Walker','Hall','Allen','Young','King','Wright','Scott','Green','Baker',
 'Adams','Nelson','Hill','Campbell','Mitchell','Roberts','Carter','Phillips','Evans','Turner',
 'Parker','Collins','Edwards','Stewart','Morris','Murphy','Cook','Rogers','Morgan','Cooper',
 'Peterson','Bailey','Reed','Kelly','Howard','Ward','Cox','Richardson','Wood','Watson',
 'Brooks','Bennett','Gray','James','Hughes','Price','Myers','Long','Foster','Sanders',
 'Ross','Powell','Barnes','Fisher','Henderson','Coleman','Simmons','Patterson','Jordan','Reynolds',
 'Hamilton','Graham','Wallace','Webb','Tucker','Porter','Hunter','Hicks','Crawford','Boyd',
 'Mason','Marshall','Dixon','Ellis','Hayes','Grant','Knight','Palmer','Shaw','Holmes',
 'Black','Burke','Ford','Gibson','Hart','Lane','Lawson','Newman','Page','Quinn',
 'Sharp','Stone','Vaughn','Walsh','Warren','Weaver','Wells','Barrett','Chandler','Doyle',
 // Irish and Scottish
 "O'Brien","O'Connor","O'Sullivan",'Kavanagh','Donnelly','Gallagher','Fitzgerald','Byrne','Nolan','Keane',
 'MacLeod','MacKenzie','Fraser','Cameron','Sinclair','Cunningham','Buchanan','Ferguson','Muir','Lockhart',
 // Welsh
 'Griffiths','Llewellyn','Pritchard','Vaughan','Bevan','Meredith','Powys','Rhys',
 // French
 'Laurent','Moreau','Fontaine','Marchand','Beaumont','Lefevre','Dubois','Rousseau','Gagnon','Thibault',
 'Girard','Bonnet','Perrin','Chevalier','Deschamps','Lambert','Renard','Mercier',
 // German, Dutch and Flemish
 'Bauer','Keller','Richter','Hoffmann','Brandt','Vogel','Kruger','Wagner','Fischer','Schuster',
 'Werner','Lindner','Reinhardt','Adler','Falk','Hess','Kohler','Neumann',
 'Vandenberg','de Vries','van Dijk','Bakker','Visser','Mulder','Dekker','Hendriks',
 // Italian, Spanish and Portuguese
 'Rossi','Ferrari','Bianchi','Romano','Ricci','Marino','Greco','Conti','Costa','Bruno',
 'Moreno','Navarro','Iglesias','Herrera','Castillo','Delgado','Vargas','Ramos','Ortega','Marquez',
 'Almeida','Pereira','Cardoso','Teixeira',
 // Nordic
 'Lindqvist','Bergstrom','Dahl','Nyholm','Halvorsen','Ryden','Sandvik','Aalto','Molvik','Ostberg',
 'Hallstrom','Ericsson','Nilsen','Lindgren','Svensson','Aaberg',
 // The smaller tail from elsewhere
 'Novak','Kowal','Bartos','Ferenc','Adamek','Strand','Havel','Mach','Duda','Lang',
 'Toth','Baran','Sedlak','Ivanek','Pola','Mraz','Wolski','Vasiliev','Petrov','Marek',
 'Singh','Patel','Malik','Khan','Rahman','Okafor','Mensah','Diallo','Kim','Chen',
 'Nakamura','Tanaka','Reyes','Rivera','Diaz','Flores','Santos','Cruz','Park','Nguyen'
];

/* A given name and a surname that do not collide with anything already issued, where the caller
   is keeping track. `taken` is optional: without it this is just a draw. With it, a roster of
   sixty-four comes out with sixty-four distinct names, which is what the old lists could not
   do — and if the pool is somehow exhausted it falls back to a draw rather than looping. */
function fullName(rand     ,taken     ){
 for(let attempt=0;attempt<24;attempt++){
  const name=FIRST[Math.floor(rand()*FIRST.length)]+' '+LAST[Math.floor(rand()*LAST.length)];
  if(!taken||!taken.has(name)){taken&&taken.add(name);return name;}
 }
 const name=FIRST[Math.floor(rand()*FIRST.length)]+' '+LAST[Math.floor(rand()*LAST.length)];
 taken&&taken.add(name);
 return name;
}

/* A name from one army's own people (Factions 4.3). The pools beyond this file's western one live with the
   factions (factions.js), which load later: looked up when asked, and this list when they are not there. */
function fullNameFor(culture     ,rand     ,taken     ){
 return personFor(culture,rand,taken).name;
}
/* The whole of what his people's way of naming gives a man (Colours 4.4, peoples.js): his name, and a callsign, a
   house, a coast, a patronymic and a district where his people have them. */
function personFor(culture     ,rand     ,taken     ){
 const P=typeof globalThis!=='undefined'&&globalThis.CinderSim&&globalThis.CinderSim.Simulation&&globalThis.CinderSim.Simulation.factionPools;
 const pool=culture&&culture!=='western'&&P?P[culture]:null;
 if(pool&&pool.make){
  /* Two draws from the caller's stream — what a first name and a surname always took — and everything else from
     those: a people with a richer way of naming a man does not move whatever the caller draws after it (a
     campaign's founding course, the depot's intake). */
  const a=rand(),b=rand();
  let s=((Math.floor(a*4294967296)>>>0)^Math.imul(Math.floor(b*4294967296)>>>0,2654435761))>>>0||1;
  const local=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  return pool.make(local,{taken});
 }
 return{name:namePlain(pool,rand,taken)};
}
function namePlain(pool     ,rand     ,taken     ){
 if(!pool)return fullName(rand,taken);
 for(let attempt=0;attempt<24;attempt++){
  const name=pool.FIRST[Math.floor(rand()*pool.FIRST.length)]+' '+pool.LAST[Math.floor(rand()*pool.LAST.length)];
  if(!taken||!taken.has(name)){taken&&taken.add(name);return name;}
 }
 return pool.FIRST[Math.floor(rand()*pool.FIRST.length)]+' '+pool.LAST[Math.floor(rand()*pool.LAST.length)];
}
/* The culture of a campaign's own army, from what it was raised as. */
function cultureOf(c     ){
 const F=typeof globalThis!=='undefined'&&globalThis.CinderSim&&globalThis.CinderSim.Simulation&&globalThis.CinderSim.Simulation.factions;
 const key=c&&c.factions&&c.factions[0];
 return F&&key&&F[key]?F[key].culture:'western';
}

const NAMES={FIRST,LAST,fullName,fullNameFor,personFor,cultureOf,
 /* How many distinct names this pool can produce, which is the figure that matters and the
    reason the old lists were replaced: 900 combinations against seventy thousand. */
 combinations:FIRST.length*LAST.length};

if(typeof globalThis!=='undefined')globalThis.CinderNames=NAMES;
if(typeof module!=='undefined'&&module.exports)module.exports=NAMES;
})();
