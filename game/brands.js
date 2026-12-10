/* GENERATED from src/brands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* brands.ts (Town lights 7.332): the shops of a town, and the names over them.

   A shop had no name. A grown town's main street was a row of buildings called "shop", its diner was "a diner", and
   nothing but a bar or a church was called anything; a town of the war's own country, eight hundred houses of it, had
   no shop at all. The only words on a wall were the ones a map's maker wrote there (Pristan's ХЛЕБ and СБЕРКАССА, the
   mall's ОДЕЖДА). Now a town has its shops, each is somebody's, and whose depends on where it stands.

     THE LANDS   Where the battle stands says whose shops these are and what tongue they keep shop in: the County's
                 town is the Union's (American English); the Vir's east bank is Zarechye's and its west bank
                 Porechye's (Russian both), its pit towns the Basin's (their Ukrainian) and its high valleys the Four
                 Valleys' (the valley tongue); each of the Compact's nine coasts its own (the tongues its men speak,
                 voice-tongue.ts: Scots and Northumbrian English, Dutch, Frisian, Flemish, Danish, Norwegian, German,
                 French). The battle's place on the atlas says which (atlas-place.ts); a battle with no place is on
                 its defenders' home ground; a map of the war's own country, which names its towns in a mix of those
                 tongues, is the land its town's name sounds like (Oakbrück: Kleiland; Lindgate: Fenmark).
     THE SHOPS   A planned town has its shops already (town-kinds.ts: the main street's rows, the pharmacy, the
                 diner). A town laid as houses alone gets them by the oldest rule there is: where houses stand thick
                 along a main road, the front rooms that open on it are shops, more of them the thicker the town
                 (BR.high; every figure EST).
     HOUSES      A land has its own houses, found in it and nowhere else: the Union's Maple Skillet diners and
                 Lodestar pumps, Zarechye's ЗАРЯ food shops and ЗАРНЕФТЬ, Porechye's ВИР-МАРКЕТ, the Compact's own
                 oil under one name on every coast (MORLAND) and each coast's own market and savings bank. One name
                 is in every land: the coffee shop Green Bean, in each land's own words for it (ЗЕЛЁНОЕ ЗЕРНО, De
                 Groene Boon, Den Grønne Bønne, Grüne Bohne, Le Grain Vert, Il Graun Verd). A town with half a dozen
                 shops has one.
     THE REST    Most shops are one family's, named as that land names a shop: KELLER'S BAKERY in the Union,
                 BAKKERIJ DE VRIES in Nederwaard, BOULANGERIE MARTIN in Haute-Grève (the family from the land's own
                 roll of names, peoples.ts and names.ts), a state's or a trust's plain word for the trade in Zarechye
                 (ХЛЕБ, ПАРИКМАХЕРСКАЯ) or one of the names such shops are given there (ЛАСТОЧКА, ОГОНЁК). A main
                 street's trades are drawn in the shares such a street has (EST).
     THE BOARD   The name goes on a board on the wall over the shop's front (the dressing's sign, dress-fx.ts, in
                 box-geom.ts's capitals), in the house's colours. Where the shop has a lit sign (power.ts) it is this
                 board, lit from within, and the light it gives is the board's colour.

   Which houses keep shop changes the battle only through the light they burn (power.ts). A name moves no man. Both
   are drawn on the building's own number and the battle's seed, never on the battle's dice.

     S.brandModel            the switch and the shares
     S.brandLand(sim)        the land the battle's shops are of (a key of S.brandLands), or null
     S.brandOf(sim, b)       a building's shop: {name, trade, house, text, bg, fg, rec} or null
     S.brandTown(sim)        every shop of the battle found, named and its board hung (once); how many
     S.brandHours(trade)     the hours a shop of a trade keeps, where its building's kind does not say
     S.brandHouse(id, key)   a house's name in a land or a tongue (for a map that hangs its own boards)
     S.brandLight(B)         a lit board's light as a lamp's colour
     S.brandLum(B)           how bright a lit board is against a white face (what its paint lets through) */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim;
  if (!Sim) return;
  const S      = Sim.Simulation;
  const BR      = S.brandModel || (S.brandModel = {});
  const HR = 3600;
  Object.assign(BR, {
    on: true,
    letters: 0.35,                           // the share of a board's face that is its letters (EST)
    /* a main street's trades, by share of its fronts (EST, after a small town's; the rest are gift shops) */
    main: { coffee: 0.07, diner: 0.06, bakery: 0.05, pizza: 0.04, barber: 0.07, clothes: 0.1, shoes: 0.04, books: 0.03, florist: 0.04, butcher: 0.03,
      electronics: 0.04, news: 0.04, jeweller: 0.03, thrift: 0.05, office: 0.14 },
    /* a town laid as houses alone: a house is a shop where its door opens within `reach` m of a road `road` m wide or
       more, by a chance that rises from nothing at `from` houses within `near` m to `share` at `full` (EST); and what
       such a street sells, by share (the rest are gift shops) */
    high: { road: 6.5, reach: 12, near: 120, from: 8, full: 45, share: 0.4,
      trades: { grocer: 0.1, bakery: 0.1, coffee: 0.08, diner: 0.09, butcher: 0.07, pharmacy: 0.05, bank: 0.04, clothes: 0.08, shoes: 0.04, books: 0.03, barber: 0.07,
        florist: 0.04, hardware: 0.05, news: 0.06, electronics: 0.03, jeweller: 0.02 } },
    /* how often a trade's shop is one of a house's and not a family's (EST) */
    house: { coffee: 0.35, diner: 0.3, grill: 0.6, supermarket: 0.9, grocer: 0.3, pharmacy: 0.7, bank: 0.8, fuel: 1, hardware: 0.5, motel: 0.5, bakery: 0.25 },
    /* the hours a trade keeps where its building's kind has none (seconds of the day; EST) */
    hours: { coffee: [7 * HR, 19 * HR], grocer: [7 * HR, 20 * HR], bakery: [6 * HR, 18 * HR], diner: [7 * HR, 22 * HR], grill: [11 * HR, 23 * HR], pizza: [11 * HR, 23 * HR], supermarket: [7 * HR, 21 * HR],
      pharmacy: [8 * HR, 20 * HR], bank: [9 * HR, 17 * HR], fuel: [5 * HR, 24 * HR], hardware: [7 * HR, 19 * HR], news: [6 * HR, 19 * HR], other: [9 * HR, 18 * HR] },
    stats: { named: 0, houses: 0, boards: 0, high: 0 },
  });

  /* ---- the lands ---------------------------------------------------------------------------------------------------- */
  /* tongue: the key voice-tongue.ts gives its people's first language (the two English coasts keep shop in British
     English, 'en-gb'); pool: the roll its families are drawn from (factions.ts's pools; a coast's own in peoples.ts) */
  const LANDS      = {
    union: { name: 'the Union', tongue: 'en', pool: 'western' },
    zarechye: { name: 'Zarechye', tongue: 'ru', pool: 'slavic' },
    porechye: { name: 'Porechye', tongue: 'ru', pool: 'slavic' },
    basin: { name: 'the Basin', tongue: 'uk', pool: 'basin' },
    valleys: { name: 'the Four Valleys', tongue: 'rm', pool: 'valleys' },
    aird: { name: 'the Aird', tongue: 'en-gb', coast: 'scots' },
    fenmark: { name: 'Fenmark', tongue: 'en-gb', coast: 'english' },
    nederwaard: { name: 'Nederwaard', tongue: 'nl', coast: 'dutch' },
    terpelan: { name: 'Terpelân', tongue: 'fy', coast: 'frisian' },
    duinhoek: { name: 'Duinhoek', tongue: 'nl', coast: 'flemish' },
    klitmark: { name: 'Klitmark', tongue: 'da', coast: 'danish' },
    brattland: { name: 'Brattland', tongue: 'no', coast: 'norwegian' },
    kleiland: { name: 'Kleiland', tongue: 'de', coast: 'german' },
    hautegreve: { name: 'Haute-Grève', tongue: 'fr', coast: 'french' },
  };
  const COASTS = ['aird', 'fenmark', 'nederwaard', 'terpelan', 'duinhoek', 'klitmark', 'brattland', 'kleiland', 'hautegreve'];
  /* an army with no place on the atlas is on its own depot's ground (atlas-place.ts DEPOTS: Ust-Vir and Starograd are
     Porechye's, Kurgansk Zarechye's, Tarnatsch the Valleys', Pokrovka the Basin's); the Union's trades fight at Pristan */
  const HOME      = { federation: 'zarechye', baseline: 'zarechye', machines: 'zarechye', usa: 'zarechye', coalition: 'porechye', meridian: 'porechye', legion: 'valleys', militia: 'basin',
    police: 'union' };
  /* a town of the war's own country by the end of its name (war-world.ts SYL.b) */
  const ENDS                       = [
    ['kleiland', ['brück', 'burg', 'heim', 'ingen', 'ach', 'ern', 'dorf']], ['klitmark', ['by', 'holm', 'dal']], ['nederwaard', ['haven', 'stok']],
    ['hautegreve', ['ville', 'ay']], ['porechye', ['ov', 'ow', 'ice', 'ec']],
    ['fenmark', ['ford', 'wick', 'stead', 'mere', 'ton', 'cross', 'gate', 'well', 'moor', 'ley', 'field', 'ham']],
  ];
  function landByName(name        )                {
    const n = String(name || '').toLowerCase().replace(/[\s\d]+$/, '');
    for (const [land, ends] of ENDS) for (const e of ends) if (n.length > e.length && n.endsWith(e)) return land;
    return null;
  }
  function landOf(sim     )                {
    if (!sim) return null;
    if (sim._brandLand !== undefined) return sim._brandLand;
    let land                = null;
    const A = typeof sim.atlasOf === 'function' ? sim.atlasOf() : sim.atlas || sim.atlasRecord, w = A && A.where;
    if (w) {
      if (w.land === 'county') land = 'union';
      else if (w.land === 'oldcoast') land = 'hautegreve';
      else if (!w.land || w.land === 'vir') {
        let kind = w.kind;
        try { const p = w.place && S.atlas && S.atlas.place ? S.atlas.place(w.place) : null; if (p && (p.kind === 'valley' || p.kind === 'pit')) kind = p.kind; } catch (e) { /* the record's own kind */ }
        const th = A.theatre && (A.theatre.key || A.theatre);
        land = kind === 'valley' || th === 'lowvalley' || w.riverKm >= 960 ? 'valleys' : kind === 'pit' || th === 'basin' || th === 'oneonce' ? 'basin' : w.bank === 'west' ? 'porechye' : 'zarechye';
      }
    }
    /* no place on the atlas: a grown town is the County's; a town of the war's country by its name (THE COUNTRY ROUND
       X); else the defenders' home ground */
    if (!land && sim.mapStyle === 'GROWN') land = 'union';
    if (!land && typeof sim.mapStyle === 'string') { const m = /ROUND\s+(\S+)\s*$/.exec(sim.mapStyle); if (m) land = landByName(m[1]) || 'fenmark'; }
    if (!land) { let k = null; try { k = typeof sim.factionKey === 'function' ? sim.factionKey(1) : null; } catch (e) { k = null; } land = HOME[k       ] || 'zarechye'; }
    return (sim._brandLand = land);
  }

  /* ---- the houses --------------------------------------------------------------------------------------------------- */
  /* id, trade, the lands it is found in ('*' every land), its name (one, or by land or tongue), its board's ground and
     letters, and its weight among a trade's houses */
  const HOUSES        = [
    { id: 'greenbean', trade: 'coffee', lands: '*', bg: '#2f5d3a', fg: '#f1ead6',
      name: { en: 'GREEN BEAN', 'en-gb': 'THE GREEN BEAN', ru: 'ЗЕЛЁНОЕ ЗЕРНО', uk: 'ЗЕЛЕНЕ ЗЕРНО', nl: 'DE GROENE BOON', fy: 'DE GRIENE BEAN', da: 'DEN GRØNNE BØNNE',
        no: 'DEN GRØNNE BØNNA', de: 'GRÜNE BOHNE', fr: 'LE GRAIN VERT', rm: 'IL GRAUN VERD' } },
    /* the Union */
    { id: 'mapleskillet', trade: 'diner', lands: ['union'], name: 'MAPLE SKILLET', bg: '#8c2f22', fg: '#f4e9c8' },
    { id: 'cometburger', trade: 'grill', lands: ['union'], name: 'COMET BURGER', bg: '#d8a51c', fg: '#7a1d16' },
    { id: 'harvestlane', trade: 'supermarket', lands: ['union'], name: 'HARVEST LANE', bg: '#2d6a45', fg: '#f3efdf', w: 3 },
    { id: 'fairacre', trade: 'supermarket', lands: ['union'], name: 'FAIRACRE FOODS', bg: '#c9302c', fg: '#fbf3d0', w: 2 },
    { id: 'wellspring', trade: 'pharmacy', lands: ['union'], name: 'WELLSPRING DRUG', bg: '#1f4e8c', fg: '#f2f2ee' },
    { id: 'unionprairie', trade: 'bank', lands: ['union'], name: 'UNION PRAIRIE BANK', bg: '#1d3557', fg: '#e8d9a8' },
    { id: 'lodestar', trade: 'fuel', lands: ['union'], name: 'LODESTAR', bg: '#b3261e', fg: '#f6f1e4', w: 3 },
    { id: 'tricounty', trade: 'fuel', lands: ['union'], name: 'TRI-COUNTY OIL', bg: '#2a4d8f', fg: '#f4d35e', w: 2 },
    { id: 'ridgeline', trade: 'hardware', lands: ['union'], name: 'RIDGELINE HARDWARE', bg: '#b5651d', fg: '#f7f1e1' },
    { id: 'resthaven', trade: 'motel', lands: ['union'], name: 'REST HAVEN MOTEL', bg: '#2e6f8e', fg: '#f6efd8' },
    /* Zarechye: the state's shops and the trusts' */
    { id: 'zarya', trade: 'supermarket', lands: ['zarechye', 'basin'], name: 'ЗАРЯ', bg: '#b0342a', fg: '#f4f0e6' },
    { id: 'zarneft', trade: 'fuel', lands: ['zarechye', 'basin'], name: 'ЗАРНЕФТЬ', bg: '#24324c', fg: '#f0cf4a' },
    { id: 'zarbank', trade: 'bank', lands: ['zarechye'], name: 'ЗАРЕЧБАНК', bg: '#2f4a6a', fg: '#efeae0' },
    { id: 'kolos', trade: 'bakery', lands: ['zarechye', 'porechye', 'basin'], name: 'КОЛОС', bg: '#c99a3a', fg: '#3a2a16' },
    { id: 'blindvor', trade: 'grill', lands: ['zarechye', 'porechye'], name: 'БЛИННЫЙ ДВОР', bg: '#7a3f30', fg: '#efe9dc' },
    /* Porechye: the old kingdom's west bank */
    { id: 'virmarket', trade: 'supermarket', lands: ['porechye'], name: 'ВИР-МАРКЕТ', bg: '#2d4f86', fg: '#f4f1e8' },
    { id: 'starneft', trade: 'fuel', lands: ['porechye'], name: 'СТАРНЕФТЬ', bg: '#2a2c30', fg: '#f2c94a' },
    { id: 'starbank', trade: 'bank', lands: ['porechye'], name: 'СТАРОГРАД-БАНК', bg: '#3f5f4a', fg: '#f0ead8' },
    { id: 'zdravnitsa', trade: 'pharmacy', lands: ['porechye'], name: 'ЗДРАВНИЦА', bg: '#2e7d5b', fg: '#f3f1e6' },
    /* the Basin */
    { id: 'vuglebank', trade: 'bank', lands: ['basin'], name: 'ВУГЛЕБАНК', bg: '#2a2c30', fg: '#e8d9a8' },
    { id: 'shakhtar', trade: 'diner', lands: ['basin'], name: 'ШАХТАР', bg: '#5a3a2e', fg: '#efe9dc' },
    /* the Four Valleys */
    { id: 'cuminonza', trade: 'supermarket', lands: ['valleys'], name: 'CUMINONZA', bg: '#7a2d2d', fg: '#f3ecd9' },
    { id: 'bancavals', trade: 'bank', lands: ['valleys'], name: 'BANCA DA LAS VALS', bg: '#274060', fg: '#eadfb8' },
    /* the Compact: its oil under one name on every coast, and a coast's own market and savings bank */
    { id: 'morland', trade: 'fuel', lands: COASTS, name: 'MORLAND', bg: '#1f3f5b', fg: '#f2efe4' },
    { id: 'coastmarket', trade: 'supermarket', lands: COASTS, bg: '#2f6b57', fg: '#f4f0e2',
      name: { aird: 'AIRD CO-OPERATIVE', fenmark: 'FENMARK CO-OP', nederwaard: 'WAARDMARKT', terpelan: 'TERPMERK', duinhoek: 'DUINMARKT', klitmark: 'KLITKØB', brattland: 'FJORDKJØP',
        kleiland: 'KLEIMARKT', hautegreve: 'MARCHÉ DE LA GRÈVE' } },
    { id: 'coastbank', trade: 'bank', lands: COASTS, bg: '#2b3a55', fg: '#e9dfc0',
      name: { aird: 'BANK OF THE AIRD', fenmark: 'FENMARK BANK', nederwaard: 'NEDERWAARDSE BANK', terpelan: 'TERPELÂNSKE BANK', duinhoek: 'DUINHOEKSE BANK', klitmark: 'KLITMARK SPAREKASSE',
        brattland: 'BRATTLAND SPAREBANK', kleiland: 'KLEILÄNDER SPARKASSE', hautegreve: 'CRÉDIT DE LA GRÈVE' } },
  ];

  /* ---- a tongue's words for a trade, and how it names one family's shop ----------------------------------------------- */
  /* word: the trade's plain word (what a state shop is called, and what a family's name goes with). own: a family's shop,
     F the family and T the word (none: the plain word alone, or one of `names`, which such shops are given there);
     alt: the other ways it is done there, A one of `adj`, what a shop is called after where it stands. */
  const TRADES = ['coffee', 'bakery', 'diner', 'grill', 'pizza', 'supermarket', 'pharmacy', 'bank', 'fuel', 'hardware', 'clothes', 'shoes', 'books', 'barber', 'florist', 'butcher',
    'electronics', 'news', 'jeweller', 'thrift', 'office', 'gifts', 'motel', 'guns', 'grocer'];
  const words = (s        )      => { const a = s.split('|'), o      = {}; TRADES.forEach((t, i) => { o[t] = a[i] || ''; }); return o; };
  const TONGUES      = {
    en: { own: "F'S T", alt: ['F T', 'A T'], adj: ['MAIN STREET', 'COUNTY', 'CORNER', 'DEPOT', 'CENTRAL', 'CITY', 'FALLS', 'CINDER FALLS'],
      word: words('COFFEE SHOP|BAKERY|DINER|BURGERS|PIZZA|SUPERMARKET|PHARMACY|SAVINGS BANK|GAS|HARDWARE|CLOTHING|SHOES|BOOKS|BARBER SHOP|FLOWERS|MEATS|TV AND RADIO|NEWS|JEWELERS|THRIFT STORE|INSURANCE|GIFTS|MOTEL|SPORTING GOODS|GROCERY') },
    'en-gb': { own: "F'S T", alt: ['F AND SON', 'F T', 'A T'], adj: ['HIGH STREET', 'MARKET', 'STATION', 'BRIDGE', 'HARBOUR'],
      word: words('TEA ROOM|BAKER|CAFE|FISH AND CHIPS|PIZZA|SUPERMARKET|CHEMIST|BANK|PETROL|IRONMONGER|OUTFITTER|SHOES|BOOKS|BARBER|FLORIST|BUTCHER|RADIO AND TV|NEWSAGENT|JEWELLER|CHARITY SHOP|SOLICITORS|GIFTS|HOTEL|GUNSMITH|GROCER') },
    ru: { own: '', names: 'ЛАСТОЧКА|ОГОНЁК|РОМАШКА|ЮБИЛЕЙНЫЙ|ЧАЙКА|ВСТРЕЧА|УЮТ|ТЕРЕМОК|БЕРЁЗКА|СПУТНИК'.split('|'),
      word: words('КОФЕЙНЯ|ХЛЕБ|СТОЛОВАЯ|ЗАКУСОЧНАЯ|ПЕЛЬМЕННАЯ|УНИВЕРСАМ|АПТЕКА|СБЕРКАССА|АЗС|ХОЗТОВАРЫ|ОДЕЖДА|ОБУВЬ|КНИГИ|ПАРИКМАХЕРСКАЯ|ЦВЕТЫ|МЯСО|ТЕХНИКА|ПЕЧАТЬ|ЧАСЫ|КОМИССИОННЫЙ|НОТАРИУС|СУВЕНИРЫ|ГОСТИНИЦА|ОХОТА|ПРОДУКТЫ') },
    uk: { own: '', names: 'ЛАСТІВКА|ВОГНИК|КАЛИНА|СВІТАНОК|ЗУСТРІЧ|ТЕРИКОН|ЗАТИШОК|ЧАЙКА'.split('|'),
      word: words('КАВ’ЯРНЯ|ХЛІБ|ЇДАЛЬНЯ|ЗАКУСОЧНА|ВАРЕНИЧНА|УНІВЕРСАМ|АПТЕКА|ОЩАДКАСА|АЗС|ГОСПТОВАРИ|ОДЯГ|ВЗУТТЯ|КНИГИ|ПЕРУКАРНЯ|КВІТИ|М’ЯСО|ТЕХНІКА|ПРЕСА|ГОДИННИКИ|КОМІСІЙНИЙ|НОТАРІУС|СУВЕНІРИ|ГОТЕЛЬ|ПОЛЮВАННЯ|ПРОДУКТИ') },
    nl: { own: 'T F',
      word: words('KOFFIEHUIS|BAKKERIJ|EETHUIS|SNACKBAR|PIZZERIA|SUPERMARKT|APOTHEEK|BANK|BENZINE|IJZERWAREN|KLEDING|SCHOENEN|BOEKHANDEL|KAPPER|BLOEMEN|SLAGERIJ|RADIO EN TV|KRANTEN|JUWELIER|KRINGLOOP|NOTARIS|CADEAUS|HOTEL|JACHT|KRUIDENIER') },
    fy: { own: 'T F',
      word: words('KOFJEHÛS|BAKKERIJ|KAFEE|SNACKBAR|PIZZERIA|SUPERMERK|APTEEK|BANK|BENZINE|IZERWAREN|KLEAN|SKUON|BOEKHANNEL|KAPPER|BLOMMEN|SLACHTERIJ|RADIO EN TV|KRANTEN|JUWELIER|TWADDEHÂNS|NOTARIS|KADO|HOTEL|JACHT|KRUDENIER') },
    da: { own: 'T F',
      word: words('KAFFEBAR|BAGERI|CAFETERIA|GRILLBAR|PIZZERIA|SUPERMARKED|APOTEK|SPAREKASSE|BENZIN|ISENKRAM|TØJ|SKO|BOGHANDEL|FRISØR|BLOMSTER|SLAGTER|RADIO OG TV|KIOSK|GULDSMED|GENBRUG|ADVOKAT|GAVER|HOTEL|JAGT|KØBMAND') },
    no: { own: 'T F',
      word: words('KAFFEBAR|BAKERI|KAFETERIA|GATEKJØKKEN|PIZZERIA|SUPERMARKED|APOTEK|SPAREBANK|BENSIN|JERNVARE|KLÆR|SKO|BOKHANDEL|FRISØR|BLOMSTER|SLAKTER|RADIO OG TV|KIOSK|GULLSMED|BRUKTHANDEL|ADVOKAT|GAVER|HOTELL|JAKT|KOLONIAL') },
    de: { own: 'T F',
      word: words('KAFFEEHAUS|BÄCKEREI|GASTSTÄTTE|IMBISS|PIZZERIA|SUPERMARKT|APOTHEKE|SPARKASSE|TANKSTELLE|EISENWAREN|BEKLEIDUNG|SCHUHE|BUCHHANDLUNG|FRISEUR|BLUMEN|FLEISCHEREI|RADIO UND TV|ZEITUNGEN|JUWELIER|TRÖDEL|NOTAR|GESCHENKE|HOTEL|JAGD|LEBENSMITTEL') },
    fr: { own: 'T F',
      word: words('CAFÉ|BOULANGERIE|BRASSERIE|FRITERIE|PIZZERIA|SUPERMARCHÉ|PHARMACIE|BANQUE|ESSENCE|QUINCAILLERIE|VÊTEMENTS|CHAUSSURES|LIBRAIRIE|COIFFEUR|FLEURS|BOUCHERIE|RADIO TÉLÉ|TABAC PRESSE|BIJOUTERIE|BROCANTE|NOTAIRE|CADEAUX|HÔTEL|CHASSE|ÉPICERIE') },
    rm: { own: 'T F',
      word: words('CAFÉ|PASTERNARIA|USTARIA|GRILL|PIZZERIA|SUPERMARCHÀ|APOTECA|BANCA|BENZIN|UTENSILS|VESTGIDS|CHALZERS|CUDESCHS|COIFFEUR|FLURS|MAZLARIA|RADIO E TV|GASETTAS|URAS|BROCANTA|NOTAR|REGALS|HOTEL|CHATSCHA|BUTIA') },
  };
  /* a grown town's buildings that are not shops but carry their name over the door (the Union's words) */
  const CIVIC      = { police: 'POLICE', townhall: 'CITY HALL', fire: 'FIRE DEPT', library: 'PUBLIC LIBRARY', postoffice: 'POST OFFICE', hospital: 'HOSPITAL', carehome: 'CARE HOME', bus: 'BUS DEPOT' };
  /* a family's board: ground and letters (the colours such fronts are painted: Pristan's and the mall's own) */
  const PAINT = [['#3f5f4a', '#f0ead8'], ['#6b4a3a', '#f2e6c9'], ['#2d4f86', '#f4f1e8'], ['#7a3f30', '#efe9dc'], ['#24324c', '#f0cf4a'], ['#2a2c30', '#f2c94a'], ['#b0342a', '#f4f0e6'], ['#e6dfcc', '#2a2d30'],
    ['#5a3a2e', '#efe9dc'], ['#2f4a6a', '#efeae0']];

  /* ---- drawing a name ------------------------------------------------------------------------------------------------- */
  function mix(a        , b        )         { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x165667b1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return (h ^ (h >>> 15)) >>> 0; }
  function stream(seed        )               { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const seedOf = (sim     )         => ((sim.operationSeed || sim.seed || 1) | 0);
  const keyOf = (b     )         => ((b.planId != null ? b.planId : b.id) | 0);
  const pickOf = (o     , u        , rest        )         => { let a = 0; for (const k in o) { a += o[k]; if (u < a) return k; } return rest; };
  function houseName(h     , land        )         {
    if (typeof h.name === 'string') return h.name;
    const L = LANDS[land];
    return h.name[land] || (L && h.name[L.tongue]) || h.name[land] || h.name.en || '';
  }
  /* a house's name in a land (a key of S.brandLands) or a tongue: for a map that hangs its own boards */
  function brandHouse(id        , key        )                {
    const h = HOUSES.find(q => q.id === id);
    if (!h) return null;
    return typeof h.name === 'string' ? h.name : h.name[key] || houseName(h, key);
  }
  /* a family of the land, from its own roll */
  function family(land        , r              )         {
    const L = LANDS[land] || LANDS.union, P = S.factionPools || {};
    let n = '';
    try {
      if (L.coast && P.northsea && P.northsea.coasts && P.northsea.coasts[L.coast]) { const A = P.northsea.coasts[L.coast].LAST; n = A[Math.floor(r() * A.length) % A.length]; }
      else if (S.factionNames) n = String(S.factionNames(L.pool || 'western', r)).trim().split(/\s+/).pop() || '';
    } catch (e) { n = ''; }
    /* a house of the valleys without its Ca', and nothing a board cannot carry */
    n = n.replace(/^Ca[’']/, '').replace(/["“”«»()]/g, '');
    return (n || 'Keller').toUpperCase();
  }
  /* which house a trade's shop is of in a land, or null for a family's */
  function houseFor(trade        , land        , r              , must          )      {
    const share = BR.house[trade] || 0, u = r(), pick = r();
    if (!must && !(u < share)) return null;
    /* a grocer's house is the land's food shops' (the co-operative's corner shop) */
    const tr = trade === 'grocer' ? 'supermarket' : trade, list = HOUSES.filter(h => h.trade === tr && (h.lands === '*' || h.lands.indexOf(land) >= 0));
    if (!list.length) return null;
    let tot = 0; for (const h of list) tot += h.w || 1;
    let x = pick * tot; for (const h of list) { x -= h.w || 1; if (x <= 0) return h; }
    return list[list.length - 1];
  }
  /* the trade a building is in, or null: a grown town's by its kind (town-kinds.ts), a house that keeps shop by the
     street's shares */
  function tradeOf(b     , r              )                {
    const t = b.type;
    if (t === 'mainstreet' || t === 'shop' || t === 'stripmall') return pickOf(BR.main, r(), 'gifts');
    if (t === 'restaurant') { const u = r(); return u < 0.5 ? 'diner' : u < 0.75 ? 'grill' : 'pizza'; }
    if (t === 'supermarket' || t === 'pharmacy' || t === 'bank' || t === 'fuel' || t === 'hardware' || t === 'motel' || t === 'bar') return t;
    if (t === 'gunshop') return 'guns';
    if (t && CIVIC[t]) return 'civic';
    if (!t && b.shop) return pickOf(BR.high.trades, r(), 'gifts');
    return null;
  }
  function make(sim     , b     , land        , force         )      {
    const r = stream(mix(seedOf(sim), keyOf(b) + 0xb7a2d)), L = LANDS[land] || LANDS.union, T = TONGUES[L.tongue] || TONGUES.en;
    const trade = force || tradeOf(b, r);
    if (!trade) return null;
    if (trade === 'civic') { const t = L.tongue === 'en' ? CIVIC[b.type] : null; return t ? { name: t, trade, house: null, text: t, bg: '#24324c', fg: '#f1eee4', civic: true, rec: null } : null; }
    const p = PAINT[Math.floor(r() * PAINT.length) % PAINT.length];
    /* a bar keeps the name its town gave it (town-grow.ts) */
    if (trade === 'bar') {
      const W = sim._townWindow, si = b.site != null && b.site >= 0 && W && W.plan && W.plan.sites ? W.plan.sites[b.site] : null;
      const n = si && si.label && !/^(a|the) bar$/i.test(si.label) ? String(si.label) : null;
      return n ? { name: n, trade, house: null, text: n.toUpperCase(), bg: p[0], fg: p[1], rec: null } : null;
    }
    const h = houseFor(trade, land, r, !!force);
    if (h) { const n = houseName(h, land); return { name: n, trade, house: h.id, text: n, bg: h.bg, fg: h.fg, rec: null }; }
    const word = T.word[trade] || TONGUES.en.word[trade] || '', pick = r();
    let text = word;
    if (T.own) {
      const pat = T.alt && pick < 0.45 ? T.alt[Math.floor(pick / 0.45 * T.alt.length) % T.alt.length] : T.own;
      const fam = family(land, r), adj = T.adj ? T.adj[mix(seedOf(sim), keyOf(b) + 0x3ad1) % T.adj.length] : '';
      /* a family whose name ends in S hangs it out without the 'S */
      text = (pat === 'A T' && adj ? adj + ' T' : pat === "F'S T" && /S$/.test(fam) ? fam + ' T' : pat.replace('F', fam)).replace(/\bT$|^T\b/, word);
    } else if (T.names && pick < 0.3 && (trade === 'coffee' || trade === 'diner' || trade === 'grill' || trade === 'gifts' || trade === 'clothes' || trade === 'florist')) text = T.names[Math.floor(r() * T.names.length) % T.names.length];
    return { name: text, trade, house: null, text, bg: p[0], fg: p[1], rec: null };
  }

  /* ---- a town laid as houses alone: which of them keep shop ------------------------------------------------------------- */
  const SIDE      = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
  function segDist(px        , py        , ax        , ay        , bx        , by        )         {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  }
  function highStreet(sim     )         {
    const H = BR.high, roads = (sim.roads || []).filter((r     ) => r && Array.isArray(r.points) && r.points.length > 1 && (r.width || 0) >= H.road && r.cls !== 'motorway' && r.class !== 'motorway' && !r.motorway && !r.deck);
    const houses = (sim.buildings || []).filter((b     ) => b && !b.type && b.kind === 'house' && !b.ruined && !b.roofless && Array.isArray(b.rooms) && b.rooms.length && Array.isArray(b.doors));
    if (!roads.length || houses.length < H.from) return 0;
    const cell = H.near, G = new Map               (), key = (i        , j        )         => i * 8191 + j;
    for (const b of houses) { const k = key(Math.floor(b.x / cell), Math.floor(b.y / cell)); let L = G.get(k); if (!L) G.set(k, L = []); L.push(b); }
    const seed = seedOf(sim);
    let n = 0;
    for (const b of houses) {
      /* the door that opens on a main road, and the side of the house it is in */
      let side                = null, best = Infinity;
      for (const d of b.doors) {
        if (!d || !d.exterior) continue;
        const sd = d.axis === 'v' ? (d.x < b.x ? 'w' : 'e') : (d.y < b.y ? 'n' : 's'), f = SIDE[sd], px = d.x + f[0] * 2, py = d.y + f[1] * 2;
        for (const r of roads) {
          const P = r.points, hw = (r.width || 0) / 2;
          for (let i = 0; i + 1 < P.length; i++) {
            const dist = segDist(px, py, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]) - hw;
            /* on its side of the house, not behind it */
            if (dist < best && dist <= H.reach && ((P[i][0] + P[i + 1][0]) / 2 - b.x) * f[0] + ((P[i][1] + P[i + 1][1]) / 2 - b.y) * f[1] > -hw) { best = dist; side = sd; }
          }
        }
      }
      if (!side) continue;
      let near = 0; const i0 = Math.floor(b.x / cell), j0 = Math.floor(b.y / cell);
      for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) for (const o of G.get(key(i, j)) || []) if (o !== b && Math.hypot(o.x - b.x, o.y - b.y) <= H.near) near++;
      const p = H.share * Math.max(0, Math.min(1, (near - H.from) / Math.max(1, H.full - H.from)));
      if (mix(seed, keyOf(b) + 0x51a09) / 4294967296 < p) { b.shop = { side }; n++; }
    }
    return n;
  }

  /* ---- the board ------------------------------------------------------------------------------------------------------ */
  /* The board over a shop's front, on the face of its wall: as wide as power.ts makes a shop's lit sign (POWER.shop.signW
     of the front, signH tall), in the band between the door's head and the floor above, so a lit sign's light and its
     board are one thing. Null where the front has no wall to carry it. */
  function board(sim     , b     , B     , by                    )      {
    const sd = b.shop && b.shop.side || b.front, f = SIDE[sd];
    if (!f || !B || !B.text) return null;
    const ns = !f[0], out = f[0] + f[1] > 0, edge = sd === 'n' ? b.y - b.d / 2 : sd === 's' ? b.y + b.d / 2 : sd === 'w' ? b.x - b.w / 2 : b.x + b.w / 2;
    const L = (by.get(b.id) || []).filter(o => (o.z || 0) < 2.5 && (ns ? o.w >= o.d && Math.abs(o.y - edge) < 1 : o.d >= o.w && Math.abs(o.x - edge) < 1));
    if (!L.length) return null;
    let face = out ? -Infinity : Infinity, lo = Infinity, hi = -Infinity, top = 0;
    for (const o of L) {
      const c = ns ? o.y : o.x, t = (ns ? o.d : o.w) / 2, a = ns ? o.x : o.y, l = (ns ? o.w : o.d) / 2;
      face = out ? Math.max(face, c + t) : Math.min(face, c - t);
      lo = Math.min(lo, a - l); hi = Math.max(hi, a + l); top = Math.max(top, (o.z || 0) + o.h);
    }
    const PM = S.powerModel || {}, SH = PM.shop || { signW: 0.6, signH: 0.6 }, front = hi - lo;
    if (b.upper && b.upper.length) top = Math.min(top, 3);
    const h = Math.min(SH.signH, top - 0.05 - 2.2), z = Math.min(2.4, top - 0.05 - h), wide = Math.min(8, front * SH.signW, front - 0.6);
    if (!(h >= 0.4) || !(wide >= 1.2)) return null;
    const mid = (lo + hi) / 2, x = ns ? mid : face, y = ns ? face : mid;
    return { k: 'sign', x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(2), a: Math.atan2(f[1], f[0]), w: +wide.toFixed(2), h: +h.toFixed(2), d: 0.16, c: B.bg, fg: B.fg, text: B.text, brand: b.id, lamp: null };
  }
  /* Every shop of the battle found, named, and its board hung (once: a building keeps its name). A town with half a
     dozen shops gets its Green Bean if the draw gave it none: the first of its coffee shops, else the first family's
     front. */
  function brandTown(sim     )         {
    if (BR.on === false || !sim || !sim.buildings) return 0;
    if (sim._brandsDone) return 0;
    sim._brandsDone = true;
    const land = landOf(sim);
    if (!land) return 0;
    BR.stats.high += highStreet(sim);
    const fresh        = [];
    let fronts = 0, bean = false;
    for (const b of sim.buildings) {
      if (!b || b.brand !== undefined) continue;
      /* a building that has its maker's own boards keeps them (Pristan's rows) */
      if (b.look && b.look.signs && b.look.signs.length) { b.brand = null; continue; }
      const B = (b.brand = make(sim, b, land));
      if (!B) continue;
      fresh.push(b);
      if (!B.civic) fronts++;
      if (B.house === 'greenbean') bean = true;
    }
    if (!bean && fronts >= 6) {
      const c = fresh.find(b => b.brand.trade === 'coffee') || fresh.find(b => (b.type === 'mainstreet' || b.type === 'shop' || b.shop) && !b.brand.house && !b.brand.civic);
      if (c) c.brand = make(sim, c, land, 'coffee');
    }
    const by = new Map               ();
    for (const o of sim.objects || []) { if (!o || o.building == null || o.furniture || o.slab || o.roofSlab || o.pane) continue; let L = by.get(o.building); if (!L) by.set(o.building, L = []); L.push(o); }
    for (const b of fresh) {
      const B = b.brand;
      BR.stats.named++; if (B.house) BR.stats.houses++;
      const rec = board(sim, b, B, by);
      if (rec) { (sim.dressing || (sim.dressing = [])).push(rec); B.rec = rec; BR.stats.boards++; }
    }
    /* the boards are hung at the battle's first step, and the page may have drawn the map before it: its squares are
       asked for again (dress-fx.ts touch), where there is a page */
    const DR = root.CinderDress;
    if (DR && typeof DR.touch === 'function') for (const b of fresh) { const rec = b.brand && b.brand.rec; if (rec) { try { DR.touch(rec); } catch (e) { /* no view up yet */ } } }
    return fresh.length;
  }
  function brandOf(sim     , b     )      {
    if (!b || !sim || BR.on === false) return null;
    if (b.brand === undefined && !sim._brandsDone) brandTown(sim);
    return b.brand || null;
  }
  const brandHours = (trade        )           => BR.hours[trade] || BR.hours.other;
  /* A lit board's face as light: its ground's paint and its letters', the ground the greater share (BR.letters is the
     letters' share of the face, EST), in linear light. */
  function face(B     )           {
    const hx = (s        )           => { const v = parseInt(String(s).replace('#', ''), 16) || 0; return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255].map(c => Math.pow(c, 2.2)); };
    const a = hx(B.bg), f = hx(B.fg || '#ffffff'), k = BR.letters;
    return [(1 - k) * a[0] + k * f[0], (1 - k) * a[1] + k * f[1], (1 - k) * a[2] + k * f[2]];
  }
  /* the light a lit board gives, as a lamp's colour */
  function brandLight(B     )                  {
    if (!B || !B.bg) return null;
    const c = face(B), m = Math.max(c[0], c[1], c[2], 1e-6);
    return [+(c[0] / m).toFixed(3), +(c[1] / m).toFixed(3), +(c[2] / m).toFixed(3)];
  }
  /* and how bright it is against a white face lit by the same tubes: what its paint lets through, by the eye's weights
     for red, green and blue (a dark green ground with cream letters shows about a third of a white face's light) */
  function brandLum(B     )         {
    if (!B || !B.bg) return 1;
    const c = face(B);
    return Math.max(0.05, Math.min(1, 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]));
  }

  S.brandLands = LANDS; S.brandHouses = HOUSES; S.brandTongues = TONGUES;
  S.brandLand = landOf; S.brandOf = brandOf; S.brandTown = brandTown; S.brandHouse = brandHouse; S.brandLight = brandLight; S.brandLum = brandLum; S.brandLandByName = landByName; S.brandHours = brandHours;
})(typeof globalThis !== 'undefined' ? globalThis : this);
