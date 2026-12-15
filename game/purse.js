/* GENERATED from src/purse.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* purse.ts (The Relief Column 7.366): a man's money. What he is paid, what he spends, what he owes and to whom, the
   arithmetic of paying it off, and the Compact's own ways out for a serving man in debt.

   A man had a body, a heart, a talent and a name, and nothing he owned but his kit. A soldier's debts are part of him
   all the same: the car from the lot outside the gate, the hospital's bill from a winter on his home coast, the card he
   opened at eighteen. They are dealt here from who he is (his name's key, as his talent is: talent.ts), so the same man
   owes the same wherever he is met, and the Relief Column (relief-column.ts) works them with him.

     THE PURSE   { rank, years, age, pay (take-home a month), gross, home ('in' barracks | 'out'), car (has one),
                   save (savings), drive (his application: talent.ts), score (his credit, 300-850), tier, debts }
     A DEBT      { key, kind, label, to, bal, apr (% a year), pay (an instalment a month; 0: a card's minimum), left
                   (instalments left), pre (taken before he enlisted), state, due, age (months since it began), note }
                 state 'live', 'quote' (a price he has been given: "2k dental, hopefully"), 'plan' (not bought yet:
                 "40k car, if bought"), and after the Column 'void', 'covered', 'closed'.

   THE ARITHMETIC (run). Month by month, as a bank keeps it. Each month a debt's interest is its balance times its rate
   over twelve; every debt is paid its minimum; what is left of his pay after his outgoings goes, under a plan, to one
   debt at a time in the plan's order, and when that one is cleared its minimum goes with the rest to the next: the
   ROLL, which is what makes both the avalanche (the dearest first) and the snowball (the smallest first) work. Without
   a plan he pays the minimums and spends most of the rest, as men do (a fifth of it saved: EST). A month he cannot
   cover goes on his card. Once a year an unplanned bill comes (a fare home, a repair: three fifths of a month's
   outgoings, EST): without a month's money kept aside, it goes on the card too.

       an instalment (amortised over n months):  pay = P r / (1 - (1 + r)^-n),   r = APR / 1200
       a card's minimum:                         max(25, 1% of the balance + the month's interest)   (EST, the common rule)

   (1 + r)^n is taken by squaring, plain multiplication, so the page and the battle's worker get the same bits.

   THE COMPACT'S WAYS OUT (PU: every figure EST unless it names its source; the institutions are the Compact's, their
   mechanisms the real ones they are modelled on):
     THE NINTH SCHEDULE   the annex to the Compact's treaty on a serving man's money. Part 1: a debt he took on before he
                          enlisted carries no more than 6% a year while he serves, the rest forgiven, not put off, from
                          the day the lender has a copy of his orders (the United States' SCRA, 50 USC 3937). Part 2: no
                          credit to a serving man may cost more than 36% a year all in, and a loan that does is void
                          (the Military Lending Act's MAPR, 10 USC 987). Part 3: nothing he bought before he served is
                          taken back without a court's order (SCRA 3952; noted, not worked here).
     THE FENCIBLES' FUND  the Compact's benevolent fund: interest-free loans for what a man cannot do without (a hospital,
                          a dentist, rent, a repair, a fare home), repaid by allotment within two years (as Army
                          Emergency Relief and the Navy-Marine Corps Relief Society lend). Over 2,500 the chief signs.
     THE CREDIT UNION     the garrison's own: a car or a loan at its rate for his credit, with no dealer's markup.
     THE DENTAL OFFICER   a serving man's own teeth are the force's to mend: a town dentist's price for them is not owed.
     A COAST'S HOSPITAL   a financial assistance policy (free under twice the coast's poverty line, sliding to nothing at
                          four times: the shape of United States non-profit hospitals' policies under IRC 501(r)), an
                          application window of eight months from the first bill (501(r)'s 240 days), a discount for a
                          lump sum, and an itemised bill on request.
     THE LOT BY THE GATE  marks up the rate it gets for him (dealer reserve, up to 2.5 points), rolls add-ons into the
                          loan and offers six years.
     A CARD'S ISSUER      a hardship plan for a man who cannot keep up, and a balance transfer for a man with good credit.

   THE COLUMN'S MOVES (counsel). The routine a counsellor works through, in the order the Column teaches it: the picture
   first, a contract not yet signed before anything else, then what the law and his entitlements give him free, then
   what can be asked for, then what can be moved, then the order of attack and how it is kept. Each move is known to a
   counsellor from a level of his knowledge (`know`, 0 to 1: a mate in the barrack room knows the budget, the chief
   knows the itemised bill); what he does not know he does not find. Each takes minutes, fewer for a man who knows his
   trade; and what each move saved is measured by running the man's month-by-month account with and without it.

     CinderPurse.make(spec)            a purse from a sheet, its gaps filled as they most often are for his pay
     CinderPurse.example(rank, years)  the sheet a soldier brought in, 2026-12-14
     CinderPurse.deal(key, man)        a man's own purse, from his key, rank, service and talent
     CinderPurse.run(purse, plan)      the month-by-month account: { months, interest, fees, paid, curve, cleared, ... }
     CinderPurse.counsel(purse, who)   a counsellor's work: { steps, purse, plan, before, after, mins, offers }
     sim.purseOf(u)                    a man of the battle's purse */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  const S = SIM && SIM.Simulation;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const hash = (t        ) => { let n = 2166136261; for (let i = 0; i < t.length; i++) n = Math.imul(n ^ t.charCodeAt(i), 16777619); return n >>> 0; };
  const rng = (seed        ) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  /* x^n for a whole n, by squaring */
  const powi = (x        , n        ) => { let r = 1, b = x, k = Math.max(0, Math.floor(n)); while (k) { if (k & 1) r *= b; b *= b; k >>= 1; } return r; };
  const cents = (v        ) => Math.round(v * 100) / 100;
  const whole = (v        ) => Math.round(v);
  const clone = (o     ) => JSON.parse(JSON.stringify(o));

  const PU      = {
    on: true,
    unit: 'cr',            // the Compact's crown
    /* Take-home a month at a rank's first increment (EST: a rich long-service volunteer army, between the British and
       the United States' scales), and a rise a year of service, for twelve years. */
    pay: { PTE: 2450, LCPL: 2700, CPL: 3050, SGT: 3600, SSGT: 4050, WO2: 4450, WO1: 4850, '2LT': 3100, LT: 3550, CAPT: 4350, MAJ: 5500, LTCOL: 6800, COL: 7900 },
    rise: 0.018, riseYears: 12,
    gross: 0.77,           // take-home over gross: tax, pension, insurance (EST)
    /* Outgoings a month (EST). Living in: his room and his meals are stopped from his pay at the Compact's rate. */
    out: { quarters: 360, rent: 950, bills: 180, food: 320, allowance: 700, phone: 40, kit: 45, subs: 30, going: [120, 480], home: [120, 420], homeShare: 0.25,
      car: { insYoung: 160, ins: 75, fuel: 130, upkeep: 55 } },
    /* His credit, as a bureau scores it (300-850, the tiers Experian's quarterly reports use). */
    score: { base: 640, perYear: 9, history: 110, late: 55, use: 180, loan: 20 },
    tiers: [[781, 'super'], [661, 'prime'], [601, 'near'], [501, 'sub'], [0, 'deep']],
    /* A car loan's rate by tier (new cars, after Experian's State of the Automotive Finance Market, 2025), the credit
       union's difference, the dealer's markup, a three-year-old car's extra, what the lot rolls in, and the Column's
       rule: the car all in no more than a fifth of what he takes home. */
    car: { super: 5.2, prime: 6.8, near: 9.8, sub: 13.2, deep: 15.8, cu: -0.9, reserve: 2.5, used: 1.8,
      addons: [['GAP cover', 950], ['a service plan', 1450], ['paint and fabric protection', 650]], gapCU: 350,
      term: 72, cuTerm: 60, terms: [48, 60, 72], cheaper: 0.62, rule: 0.2, deposit: 0.1 },
    card: { super: 20.9, prime: 22.9, near: 25.9, sub: 28.9, deep: 29.9, floor: 25, share: 0.01, limit: [1500, 6000], penalty: 29.99, late: 35 },
    loan: { super: 8.9, prime: 11.5, near: 16.9, sub: 23.9, deep: 23.9 },
    transfer: { fee: 0.03, months: 15, tiers: ['super', 'prime'] },
    hardship: { apr: 9.9, months: 12, burden: 0.25 },
    schedule: { cap: 6, max: 36, back: 12 },
    fund: { max: 8000, months: 24, sign: 2500, per: 150, essentials: ['medical', 'dental', 'rent', 'repair', 'travel', 'funeral'] },
    hospital: { line: 1300, free: 2, none: 4, window: 8, plan: 12, prompt: 0.25, collected: 0.45, slip: 1 / 3, slipShare: [0.06, 0.14] },
    shock: { every: 12, share: 0.6 },
    plan: { reserve: 0.08, buffer: 1 },
    self: { save: 0.2 },
    /* A man not on allotment misses a payment now and then: the month the money had gone before the bill came. How
       often, by his application (talent.ts drive): none at 0.5 and above, one month in twelve at 0.1 (EST). */
    miss: { at: 0.5, most: 1 / 12 },
    horizon: 360,
    /* (dealt) how often a man of the Compact carries each kind of debt, and how much (EST) */
    deal: { card: 0.55, car: 0.38, medical: 0.1, personal: 0.12, payday: 0.06, student: 0.08, family: 0.1, quote: 0.07, plan: 0.08 },
  };

  const RANKS                     = [[/^(lt\s*col|ltcol)/i, 'LTCOL'], [/^col/i, 'COL'], [/^maj/i, 'MAJ'], [/^ca?pt/i, 'CAPT'], [/^(2lt|2nd)/i, '2LT'],
    [/^lt/i, 'LT'], [/^wo1|^rsm/i, 'WO1'], [/^wo|^csm/i, 'WO2'], [/^(ssgt|csgt|staff)/i, 'SSGT'], [/^sgt|^serg/i, 'SGT'], [/^l\.?\s*cpl|^lcpl|^lance/i, 'LCPL'],
    [/^cpl|^corp/i, 'CPL']];
  function rankKey(r     )         { const t = String(r || '').trim(); for (const [re, k] of RANKS) if (re.test(t)) return k; return 'PTE'; }
  /* the service a man of a rank most often has (EST), for a sheet that gives only his rank */
  const TYPICAL      = { PTE: 3, LCPL: 4, CPL: 6, SGT: 10, SSGT: 13, WO2: 16, WO1: 19, '2LT': 1, LT: 3, CAPT: 7, MAJ: 13, LTCOL: 18, COL: 22 };
  function payOf(rank        , years        )         { const base = PU.pay[rankKey(rank)] || PU.pay.PTE; return whole(base * (1 + PU.rise * clamp(years, 0, PU.riseYears))); }
  function tierOf(score        )         { for (const [at, t] of PU.tiers) if (score >= (at          )) return t          ; return 'deep'; }

  /* ---- debts ------------------------------------------------------------------------------------------------------ */

  /* the instalment that clears `bal` in `n` months at `apr` */
  function amort(bal        , apr        , n        )         {
    if (bal <= 0 || n <= 0) return 0;
    const r = apr / 1200;
    if (r <= 0) return bal / n;
    return bal * r / (1 - 1 / powi(1 + r, n));
  }
  const REVOLVING = new Set(['card', 'transfer']);
  /* what a debt asks this month: a card its minimum on this month's interest, the rest their instalment */
  function minOf(d     , interest        )         {
    if (REVOLVING.has(d.kind)) return Math.min(d.bal, Math.max(PU.card.floor, PU.card.share * (d.bal - interest) + interest));
    return Math.min(d.bal, d.pay || 0);
  }
  /* The lot's offer for a car not yet bought: its rate for his credit with the dealer's markup, six years, the add-ons
     rolled in. The credit union's: its rate, five years, GAP cover from the union if he puts down little. */
  function carTerms(p     , d     , how        )      {
    const C = PU.car, tier = p.tier || 'near', used = d.used ? C.used : 0;
    const price = d.price || d.bal || 0, dep = d.deposit || 0;
    if (how === 'dealer') {
      const add = C.addons.reduce((a        , x     ) => a + x[1], 0);
      const apr = cents(C[tier] + C.reserve + used), n = d.term || C.term;
      const P = price - dep + add;
      return { apr, n, principal: P, add, pay: amort(P, apr, n), lender: 'dealer' };
    }
    const all = C.addons.reduce((a        , x     ) => a + x[1], 0);
    const add = d.stripped ? (dep < price * C.deposit ? C.gapCU : 0) : all;
    const apr = cents(C[tier] + C.cu + used), n = d.term || C.cuTerm;
    const P = price - dep + add;
    return { apr, n, principal: P, add, pay: amort(P, apr, n), lender: 'cu' };
  }
  /* what the car costs him a month to run, beside its payment */
  function carRun(p     )         { const R = PU.out.car; return (p.age < 25 ? R.insYoung : R.ins) + R.fuel + R.upkeep; }
  function outOf(p     , car         )         { return (p.outBase ?? 0) + (car ? carRun(p) : 0); }

  /* ---- a purse ---------------------------------------------------------------------------------------------------- */

  /* A purse from a sheet, its gaps filled. Rank and service give the pay; home and age the outgoings; his record his
     credit; and each debt its rate and payment where the sheet left them out, as a lender would set them for him. */
  function make(spec     )      {
    const p      = clone(spec || {});
    p.rank = rankKey(p.rank);
    p.years = clamp(Number.isFinite(+p.years) && p.years !== '' && p.years != null ? +p.years : TYPICAL[p.rank] ?? 3, 0, 40);
    const officer = /LT|CAPT|MAJ|COL/.test(p.rank);
    p.age = clamp(+p.age || Math.round((officer ? 22 : 18) + p.years + 1), 17, 64);
    p.home = p.home === 'out' ? 'out' : 'in';
    /* living out, the Compact pays him a housing allowance with his pay (EST, as the United States' BAH does) */
    p.pay = +p.pay > 0 ? whole(+p.pay) : payOf(p.rank, p.years) + (p.home === 'out' ? PU.out.allowance : 0);
    p.gross = whole(p.pay / PU.gross);
    p.drive = clamp(p.drive ?? 0.5, 0, 1);
    p.presence = clamp(p.presence ?? 0.5, 0, 1);
    p.save = Math.max(0, +p.save || 0);
    p.debts = (p.debts || []).map((d     , i        ) => ({ key: d.key || d.kind + ':' + i, kind: d.kind || 'card', label: d.label || d.kind, to: d.to || '', state: d.state || 'live',
      bal: Math.max(0, +d.bal || 0), apr: d.apr, pay: d.pay, left: d.left, pre: !!d.pre, due: Math.max(0, +d.due || 0), age: Math.max(0, +d.age || 0), note: d.note || '',
      price: d.price, deposit: d.deposit || 0, term: d.term, used: !!d.used, who: d.who || 'self', lender: d.lender, coll: !!d.coll, until: d.until, after: d.after, limit: d.limit }));
    /* his outgoings a month, without a car */
    const O = PU.out;
    if (!Number.isFinite(p.outBase)) {
      const going = O.going[0] + (O.going[1] - O.going[0]) * clamp(0.65 * p.presence + 0.35 * (1 - p.drive), 0, 1);
      const living = p.home === 'out' ? O.rent + O.bills + O.food : O.quarters;
      p.outBase = whole(living + O.phone + O.kit + O.subs + going + (+p.sends || 0));
    }
    p.car = !!p.car || p.debts.some((d     ) => d.kind === 'car' && d.state === 'live');
    /* his credit: history, late payments, how much of his cards he uses, a loan kept up */
    if (!Number.isFinite(p.score)) {
      const Sc = PU.score, hist = Math.max(0, p.age - 18);
      const lates = Math.round(Math.max(0, (0.45 - p.drive) * 6));
      const cards = p.debts.filter((d     ) => d.kind === 'card' && d.state === 'live'), bal = cards.reduce((a        , d     ) => a + d.bal, 0);
      const lim = cards.reduce((a        , d     ) => a + (d.limit || Math.max(PU.card.limit[0], d.bal * 1.6)), 0);
      const use = lim > 0 ? bal / lim : 0;
      const loan = p.debts.some((d     ) => (d.kind === 'car' || d.kind === 'personal' || d.kind === 'student') && d.state === 'live');
      p.score = whole(clamp(Sc.base + Math.min(Sc.history, Sc.perYear * hist) - Sc.late * lates - Sc.use * Math.max(0, use - 0.3) + (loan ? Sc.loan : 0), 300, 850));
    }
    p.tier = tierOf(p.score);
    for (const d of p.debts) fill(p, d);
    return p;
  }
  /* A debt's rate and payment, where the sheet does not give them: what a lender sets for a man of his credit. */
  function fill(p     , d     )       {
    const T = p.tier;
    if (d.kind === 'car' && d.state === 'plan') {
      const t = carTerms(p, d, d.lender === 'cu' ? 'cu' : 'dealer');
      if (!Number.isFinite(d.apr)) d.apr = t.apr;
      d.term = d.term || t.n; d.lender = t.lender;
      return;
    }
    if (!Number.isFinite(d.apr)) d.apr = d.kind === 'card' ? PU.card[T] : d.kind === 'car' ? cents(PU.car[T] + (d.lender === 'cu' ? PU.car.cu : PU.car.reserve)) :
      d.kind === 'personal' ? PU.loan[T] : d.kind === 'payday' ? 390 : d.kind === 'student' ? 5.5 : 0;
    if (REVOLVING.has(d.kind)) { d.pay = 0; if (!d.limit) d.limit = whole(Math.max(PU.card.limit[0], d.bal * 1.6)); return; }
    if (d.kind === 'medical' && !Number.isFinite(d.pay)) { d.left = d.left || PU.hospital.plan; d.pay = d.bal / d.left; return; }
    if (d.kind === 'payday' && !Number.isFinite(d.pay)) { d.left = d.left || 1; d.pay = d.bal * (1 + d.apr / 1200); return; }
    if (d.kind === 'family' && !Number.isFinite(d.pay)) { d.left = d.left || 12; d.pay = d.bal / d.left; return; }
    if (!Number.isFinite(d.pay) && d.state === 'live') { d.left = d.left || 60; d.pay = amort(d.bal, d.apr, d.left); }
    if (d.state === 'live' && !Number.isFinite(d.left)) d.left = d.pay > 0 ? Math.ceil(d.bal / Math.max(1, d.pay)) : 0;
  }

  /* The sheet a soldier brought in, 2026-12-14: "40k car (if bought (will be bought)), 5k medical, 2k dental (hopefully),
     1k credit card". As his purse: the car not bought yet, the dental a price he has been given for his own teeth, the
     medical a hospital's bill, the card a card. What the sheet does not say is filled in as it most often is for a man
     of his pay (EST), and the panel lets every part of it be changed. */
  function example(rank         , years         )      {
    return make({ rank: rank || 'PTE', years: years ?? 3, age: 22, home: 'in', save: 600, drive: 0.5, presence: 0.55,
      debts: [
        { key: 'car', kind: 'car', label: 'A car', to: 'the lot by the gate', state: 'plan', price: 40000, due: 0, note: 'if bought (will be bought)' },
        { key: 'medical', kind: 'medical', label: 'Medical', to: 'the hospital on his home coast', bal: 5000, age: 5, note: 'casualty and an ambulance, on leave' },
        { key: 'dental', kind: 'dental', label: 'Dental', to: 'a dentist in town', state: 'quote', bal: 2000, due: 1, who: 'self', note: 'hopefully' },
        { key: 'card', kind: 'card', label: 'Credit card', to: 'his card', bal: 1000, pre: true, age: 48, limit: 2500 },
      ] });
  }

  /* A man's own purse, dealt from his key (his name's, as his talent is) with his rank, his service and his talent: what
     a man of the Compact most often owes (EST), each debt its own size and age, before or after he enlisted. */
  function deal(key        , man      )      {
    const m = man || {}, r = rng(hash('purse:' + key)), D = PU.deal;
    const years = Number.isFinite(m.years) ? m.years : 1 + Math.floor(r() * 9);
    const age = Number.isFinite(m.age) ? m.age : Math.round(18 + years + r() * 4);
    const months = Math.round(years * 12);
    const debts        = [];
    const lognorm = (mid        , spread        ) => mid * Math.exp((r() + r() + r() - 1.5) * spread);
    const ageMo = (most        ) => 1 + Math.floor(r() * most);
    if (r() < D.card) { const a = ageMo(72); debts.push({ key: 'card', kind: 'card', label: 'Credit card', to: 'his card', bal: whole(lognorm(1900, 1.1)), age: a, pre: a > months }); }
    if (r() < D.car + 0.02 * Math.min(years, 6)) {
      const orig = whole(14000 + r() * 24000), n = r() < 0.6 ? 72 : 60, done = Math.floor(r() * n * 0.8);
      const cu = r() < 0.4;
      debts.push({ key: 'carloan', kind: 'car', label: 'Car loan', to: cu ? 'the credit union' : 'the lot by the gate', lender: cu ? 'cu' : 'dealer', orig, n, done, age: done, pre: done > months });
    }
    if (r() < D.medical) { const a = ageMo(30); debts.push({ key: 'medical', kind: 'medical', label: 'Medical', to: 'a hospital on his home coast', bal: whole(lognorm(1800, 0.9)), age: a, pre: a > months, coll: a > 6 && r() < 0.5 }); }
    if (r() < D.personal) { const n = 48, done = Math.floor(r() * 30); debts.push({ key: 'personal', kind: 'personal', label: 'A loan', to: 'a bank', orig: whole(2000 + r() * 7000), n, done, age: done, pre: done > months }); }
    if (r() < D.payday) debts.push({ key: 'payday', kind: 'payday', label: 'Payday loan', to: 'a shop in town', bal: whole(300 + r() * 600), age: 1, pre: false });
    if (r() < D.student) debts.push({ key: 'student', kind: 'student', label: 'Student loan', to: 'his coast\'s student loans', bal: whole(6000 + r() * 16000), age: months + 12, pre: true, left: 120 });
    if (r() < D.family) debts.push({ key: 'family', kind: 'family', label: 'Owed at home', to: 'his family', bal: whole(300 + r() * 2200), age: ageMo(24), pre: false, apr: 0 });
    if (r() < D.quote) debts.push({ key: 'dental', kind: 'dental', label: 'Dental', to: 'a dentist in town', state: 'quote', bal: whole(600 + r() * 1800), due: 1, who: r() < 0.8 ? 'self' : 'family' });
    if (!debts.some((d) => d.kind === 'car') && age < 30 && r() < D.plan) debts.push({ key: 'car', kind: 'car', label: 'A car', to: 'the lot by the gate', state: 'plan', price: whole(24000 + r() * 22000), due: 0, note: 'looking at one' });
    const sends = r() < PU.out.homeShare ? whole(PU.out.home[0] + r() * (PU.out.home[1] - PU.out.home[0])) : 0;
    const p0 = { rank: m.rank, years, age, home: years > 6 && r() < 0.5 ? 'out' : 'in', save: whole(lognorm(700, 1.0)), drive: m.drive ?? 0.5, presence: m.presence ?? 0.5, sends, debts };
    /* a loan part paid: its balance from its schedule, once his credit (and so its rate) is known */
    const p = make({ ...p0, debts: debts.map((d) => (d.orig ? { ...d, bal: d.orig } : d)) });
    for (const d of p.debts) {
      const o = debts.find((x) => x.key === d.key);
      if (!o || !o.orig) continue;
      const pay = amort(o.orig, d.apr, o.n);
      let b = o.orig; const r1 = d.apr / 1200;
      for (let i = 0; i < o.done; i++) b = b * (1 + r1) - pay;
      d.bal = whole(Math.max(0, b)); d.pay = pay; d.left = o.n - o.done;
    }
    p.debts = p.debts.filter((d     ) => d.state !== 'live' || d.bal > 0);
    p.key = key;
    return p;
  }

  /* ---- the account, month by month -------------------------------------------------------------------------------- */

  const total = (D       ) => D.reduce((a, d) => a + (d.state === 'live' ? d.bal : 0), 0);
  /* The month-by-month account. `plan` null: as he goes on by himself. A plan: { on, order ('avalanche' | 'snowball' |
     'listed'), reserve (a share of what is left kept as slack), buffer (months of outgoings kept aside), allot }. */
  function run(p0     , plan      )      {
    const p = clone(p0), D = p.debts, want = !!(plan && plan.on);
    const out = { months: 0, interest: 0, fees: 0, paid: 0, curve: []            , cleared: {}       , short: 0, peak: 0, service0: 0, worst: 0, onCard: 0, misses: 0, defaulted: 0, done: false, cost: 0 };
    let save = p.save, kept = 0, car = !!p.car;
    const bufWant = want ? (plan.buffer || 0) * outOf(p, false) : 0;
    const missR = rng(hash('miss:' + (p.key || '') + ':' + p.score));
    const missRate = !want || !plan.allot ? PU.miss.most * clamp((PU.miss.at - p.drive) / (PU.miss.at - 0.1), 0, 1) : 0;
    const card = () => { let c = D.find((d     ) => d.kind === 'card' && d.state === 'live' && !d.frozen); if (!c) { c = { key: 'card+', kind: 'card', label: 'Credit card', to: 'a new card', state: 'live', bal: 0, apr: PU.card[p.tier || 'near'], pay: 0, pre: false, limit: PU.card.limit[0] }; D.push(c); } return c; };
    /* in default: what he could neither pay nor borrow, with the collector, who adds a seventh as his fee once, charges
       no interest and takes a twentieth of it a month on his plan (EST) */
    const arrears = () => { let a = D.find((d     ) => d.kind === 'arrears'); if (!a) { a = { key: 'arrears', kind: 'arrears', label: 'In default', to: 'a collector', state: 'live', bal: 0, apr: 0, pay: 0, pre: false }; D.push(a); } return a; };
    /* money he has not got: his savings, then his card to its limit, then default */
    const cover = (x        ) => {
      const a = Math.min(save, x); save -= a; x -= a;
      if (x <= 0.005) return;
      const c = card(), room = Math.max(0, (c.limit || PU.card.limit[0]) - c.bal), on = Math.min(room, x);
      c.bal += on; out.onCard += on; x -= on;
      if (x > 0.005) { const A = arrears(); A.bal += x * (1 + 1 / 7); out.fees += x / 7; out.defaulted += x; }
    };
    for (let m = 0; m < PU.horizon; m++) {
      /* what falls this month: a car bought, a price that becomes a bill */
      for (const d of D) {
        if (d.state === 'plan' && d.due === m) {
          const t = carTerms(p, d, d.lender === 'cu' ? 'cu' : 'dealer');
          const dep = Math.min(save, d.deposit || 0); save -= dep;
          d.bal = t.principal + (d.deposit || 0) - dep; d.apr = t.apr; d.left = t.n; d.pay = amort(d.bal, t.apr, t.n); d.state = 'live'; d.bought = m; car = true;
        }
        if (d.state === 'quote' && d.due === m) { d.state = 'paidq'; cover(d.bal); }
      }
      let free = p.pay - outOf(p, car);
      /* the year's unplanned bill */
      if ((m + 1) % PU.shock.every === 0) {
        let b = PU.shock.share * outOf(p, false);
        const a = Math.min(kept, b); kept -= a; b -= a;
        if (b > 0) { const f = Math.min(Math.max(0, free), b); free -= f; b -= f; }
        if (b > 0) cover(b);
      }
      /* interest, and a rate that ends (a hardship plan, a transfer's months at nothing) */
      const live = D.filter((d     ) => d.state === 'live' && d.bal > 0.005);
      const ints = new Map             ();
      for (const d of live) {
        if (Number.isFinite(d.until) && m >= d.until) { d.apr = d.after; d.until = undefined; if (!REVOLVING.has(d.kind) && d.left > 0) d.pay = amort(d.bal, d.apr, d.left); }
        const i = d.bal * d.apr / 1200; d.bal += i; out.interest += i; ints.set(d, i);
      }
      /* the minimums, or a month missed (a fee, and on a card the penalty rate after a second within the year) */
      let service = 0;
      const missed = missRate > 0 && missR() < missRate;
      if (missed) out.misses++;
      for (const d of live) {
        if (missed && d === live[0]) {
          d.bal += PU.card.late; out.fees += PU.card.late;
          if (REVOLVING.has(d.kind)) { d.lates = (d.lates || 0) + 1; if (d.lates >= 2 && d.apr < PU.card.penalty) d.apr = PU.card.penalty; }
          continue;
        }
        const x = d.kind === 'arrears' ? Math.min(d.bal, Math.max(PU.card.floor, d.bal / 20)) : minOf(d, ints.get(d) || 0);
        d.bal -= x; free -= x; out.paid += x; service += x;
        if (!REVOLVING.has(d.kind) && d.left > 0) d.left--;
      }
      if (m === 0) out.service0 = service;
      out.worst = Math.max(out.worst, service / p.pay);
      /* a month he cannot cover */
      if (free < -0.005) { out.short++; cover(-free); free = 0; }
      /* what is left */
      if (want) {
        if (kept < bufWant) { const a = Math.min(free, bufWant - kept); kept += a; free -= a; if (kept < bufWant) { const b = Math.min(save, bufWant - kept); save -= b; kept += b; } }
        let extra = free * (1 - (plan.reserve ?? PU.plan.reserve)); free -= extra;
        const L = D.filter((d     ) => d.state === 'live' && d.bal > 0.005);
        const ord = plan.order === 'avalanche' ? L.sort((a     , b     ) => b.apr - a.apr || a.bal - b.bal) : plan.order === 'snowball' ? L.sort((a     , b     ) => a.bal - b.bal || b.apr - a.apr) : L;
        for (const d of ord) { if (extra <= 0.005) break; const x = Math.min(d.bal, extra); d.bal -= x; extra -= x; out.paid += x; if (!REVOLVING.has(d.kind) && d.pay > 0) d.left = Math.ceil(d.bal / d.pay); }
        save += extra + free;
      } else save += free * PU.self.save;
      /* cleared */
      for (const d of D) if (d.state === 'live' && d.bal <= 0.005 && out.cleared[d.key] == null) { d.bal = 0; out.cleared[d.key] = m + 1; }
      const T = total(D);
      out.curve.push(whole(T));
      if (T > out.peak) out.peak = T;
      const pending = D.some((d     ) => d.state === 'plan' || d.state === 'quote');
      if (T <= 0.005 && !pending) { out.months = m + 1; out.done = true; break; }
      out.months = m + 1;
    }
    out.interest = cents(out.interest); out.fees = cents(out.fees); out.paid = cents(out.paid); out.onCard = cents(out.onCard); out.peak = whole(out.peak); out.defaulted = cents(out.defaulted);
    out.service0 = cents(out.service0); out.worst = Math.round(out.worst * 1000) / 1000;
    /* what he paid out for his debts in all: the measure each move is judged by */
    out.cost = cents(out.paid);
    return out;
  }

  /* ---- the Column's moves ----------------------------------------------------------------------------------------- */

  const fmt = (v        ) => (v < 0 ? '-' : '') + Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cap = (t        ) => t.charAt(0).toUpperCase() + t.slice(1);
  const pct = (v        ) => (Math.round(v * 10) / 10).toString().replace(/\.0$/, '') + '%';
  const liveOf = (p     , kind        ) => p.debts.filter((d     ) => d.kind === kind && d.state === 'live' && d.bal > 0);
  const planCar = (p     ) => p.debts.find((d     ) => d.kind === 'car' && d.state === 'plan');
  /* the car, all in, a month: its payment and its running */
  const carMonth = (p     , t     ) => t.pay + carRun(p);
  /* what is left of his pay a month for his debts, before they are paid */
  const leftOf = (p     ) => p.pay - outOf(p, p.car || !!planCar(p));

  /* Each move: who knows it (the counsellor, or the legal officer or the Fund's almoner better), from what knowledge,
     how long it takes (minutes, at a middling counsellor's pace), whether it applies to this man, and what it does. */
  const MOVES        = [
    { key: 'budget', label: 'The picture', of: 'counsel', know: 0, mins: 14,
      test: () => true,
      apply(p     , c     ) {
        c.plan.on = true;
        /* the order he attacks in until the counsellor fits it to the man (the order move): what everybody's mate says
           (the smallest first), or the dearest first from a man who knows the arithmetic */
        c.plan.order = c.k >= 0.5 ? 'avalanche' : 'snowball';
        const left = leftOf(p), car = planCar(p);
        return { say: 'In ' + fmt(p.pay) + ' a month; out ' + fmt(outOf(p, p.car || !!car)) + (car ? ' with the car running' : '') + '. ' + fmt(left) + ' a month left for what he owes, before any of it is paid.',
          why: 'A plan starts from what is really left, not from what he hopes is left; and every crown of it goes somewhere on purpose.' };
      } },
    { key: 'payday', label: 'The Ninth Schedule, Part 2', of: 'legal', know: 0.4, mins: 8,
      test: (p     ) => liveOf(p, 'payday').some((d     ) => !d.pre && d.apr > PU.schedule.max),
      apply(p     ) {
        const L = liveOf(p, 'payday').filter((d     ) => !d.pre && d.apr > PU.schedule.max), sum = L.reduce((a        , d     ) => a + d.bal, 0);
        for (const d of L) { d.state = 'void'; d.was = d.bal; d.bal = 0; }
        return { say: 'The payday loan of ' + fmt(sum) + ' at ' + pct(L[0].apr) + ' a year: void. A letter goes to the shop with his orders; nothing more is owed on it.',
          why: 'No credit to a serving man may cost more than 36% a year all in, and a loan that does is void from the day it was made.' };
      } },
    { key: 'carrule', label: 'The car, as offered', of: 'counsel', know: 0.35, mins: 6,
      test: (p     ) => !!planCar(p),
      apply(p     , c     ) {
        const d = planCar(p), t = carTerms(p, d, 'dealer'), all = carMonth(p, t);
        c.car = { asOffered: { ...t, all, share: all / p.pay, total: t.pay * t.n } };
        return { say: 'As the lot offers it: ' + t.n + ' months at ' + pct(t.apr) + ', ' + fmt(t.add) + ' of add-ons rolled in: ' + fmt(t.pay) + ' a month, ' + fmt(all) + ' with his insurance and fuel. That is ' + pct(100 * all / p.pay) + ' of what he takes home; the Column\'s rule is a fifth. ' + fmt(t.pay * t.n - (d.price - (d.deposit || 0))) + ' over the price by the end.',
          why: 'The payment is not the price: a long loan makes a dear car look cheap a month and costs most in interest.' };
      } },
    { key: 'carcu', label: 'The credit union', of: 'counsel', know: 0.4, mins: 15,
      test: (p     ) => { const d = planCar(p); return !!d && d.lender !== 'cu'; },
      apply(p     ) {
        const d = planCar(p), was = carTerms(p, d, 'dealer');
        d.lender = 'cu'; d.term = PU.car.term;
        const t = carTerms(p, d, 'cu'); d.apr = t.apr;
        return { say: 'The credit union lends him the car at ' + pct(t.apr) + ' for his credit (' + p.tier + ', ' + p.score + '), where the lot marked its lender\'s rate up to ' + pct(was.apr) + '. Approved before he goes back to the lot: he buys as a cash buyer.',
          why: 'A dealer keeps up to two and a half points of the rate it arranges; the union lends at cost to its own members.' };
      } },
    { key: 'caraddons', label: 'The add-ons', of: 'counsel', know: 0.55, mins: 6,
      test: (p     ) => { const d = planCar(p); return !!d && d.lender === 'cu' && !d.stripped; },
      apply(p     ) {
        const d = planCar(p); d.stripped = true;
        const add = PU.car.addons.reduce((a        , x     ) => a + x[1], 0), gap = (d.deposit || 0) < d.price * PU.car.deposit ? PU.car.gapCU : 0;
        return { say: 'Out of the loan: ' + PU.car.addons.map((x     ) => x[0] + ' (' + fmt(x[1]) + ')').join(', ') + '. ' + (gap ? 'GAP cover from the union instead, ' + fmt(gap) + ', since he puts little down.' : 'No GAP cover needed with his deposit.') + ' ' + fmt(add - gap) + ' less borrowed.',
          why: 'Add-ons rolled into a car loan are bought on credit for six years; most are worth a fraction of their price, and the one that matters is cheaper from the union.' };
      } },
    { key: 'carterm', label: 'A shorter loan', of: 'counsel', know: 0.5, mins: 6,
      test: (p     ) => { const d = planCar(p); return !!d && d.lender === 'cu' && !d.termed; },
      apply(p     ) {
        const d = planCar(p); d.termed = true;
        const fits = PU.car.terms.map((n        ) => ({ n, t: carTerms(p, { ...d, term: n }, 'cu') })).filter((o     ) => carMonth(p, o.t) <= PU.car.rule * p.pay);
        const pick = fits.length ? fits[0] : { n: PU.car.terms[PU.car.terms.length - 1], t: carTerms(p, { ...d, term: PU.car.terms[PU.car.terms.length - 1] }, 'cu') };
        const long = carTerms(p, { ...d, term: PU.car.term }, 'cu');
        d.term = pick.n;
        return { say: fits.length ? pick.n + ' months: ' + fmt(pick.t.pay) + ' a month, inside the rule, and ' + fmt(long.pay * long.n - pick.t.pay * pick.n) + ' less paid than over ' + PU.car.term + '.'
            : 'No term keeps this car inside the rule on his pay: at ' + PU.car.terms[PU.car.terms.length - 1] + ' months it is ' + fmt(carMonth(p, pick.t)) + ' a month all in (' + pct(100 * carMonth(p, pick.t) / p.pay) + ' of his pay). The choice of car is the next question.',
          why: 'Every year added to a loan is a year more interest on a car that is worth less each of them.' };
      } },
    { key: 'carchoice', label: 'Which car', of: 'counsel', know: 0.5, mins: 8,
      test: (p     ) => { const d = planCar(p); return !!d && !d.chosen; },
      apply(p     , c     ) {
        const d = planCar(p); d.chosen = true;
        const left = Math.max(0, leftOf(p) - outOf(p, true) + outOf(p, false));
        const mk = (o     ) => { const t = carTerms(p, { ...d, ...o }, 'cu'); return { ...o, t, all: carMonth(p, t), total: t.pay * t.n + (o.deposit || 0) }; };
        const used = Math.round(d.price * PU.car.cheaper / 100) * 100;
        const wait = Math.max(1, Math.min(6, Math.ceil(d.price * PU.car.deposit / Math.max(200, left * 0.6))));
        const offers = [
          { key: 'new', label: 'The car he wants, new', ...mk({ price: d.price }) },
          { key: 'used', label: 'The same car, three years old', ...mk({ price: used, used: true }) },
          { key: 'wait', label: 'The new car, after ' + wait + ' months saving a tenth down', ...mk({ price: d.price, deposit: Math.round(d.price * PU.car.deposit), due: wait }) },
        ];
        c.offers.push({ key: 'car', label: 'The car', options: offers });
        /* his choice: the player's own, or a man's by himself: one who wants to be seen in it buys it new (EST) */
        const ch = c.opts.car || (p.presence > 0.62 || /will be bought/.test(d.note || '') ? 'new' : p.drive > 0.6 ? 'used' : 'wait');
        const o = offers.find((x) => x.key === ch) || offers[0];
        d.choice = o.key;
        if (o.key === 'used') { d.price = used; d.used = true; }
        if (o.key === 'wait') { d.deposit = Math.round(d.price * PU.car.deposit); d.due = wait; }
        return { say: offers.map((x) => x.label + ': ' + fmt(x.all) + ' a month all in, ' + fmt(x.total) + ' paid in all').join('. ') + '. His choice: ' + o.label.toLowerCase() + '.',
          why: 'The car is his to choose; the Column\'s part is that he chooses it knowing what each costs him a month and in all.' };
      } },
    { key: 'schedule', label: 'The Ninth Schedule, Part 1', of: 'legal', know: 0.45, mins: 10,
      test: (p     ) => p.debts.some((d     ) => d.state === 'live' && d.pre && d.apr > PU.schedule.cap && d.bal > 0),
      apply(p     ) {
        const L = p.debts.filter((d     ) => d.state === 'live' && d.pre && d.apr > PU.schedule.cap && d.bal > 0);
        const parts           = []; let back = 0;
        const served = p.years * 12;
        for (const d of L) {
          const b = d.bal * (d.apr - PU.schedule.cap) / 1200 * Math.min(PU.schedule.back, d.age || 0, served);
          parts.push(d.label.toLowerCase() + ' (' + pct(d.apr) + ')');
          back += b; d.bal = Math.max(0, d.bal - b); d.capped = d.apr; d.apr = PU.schedule.cap;
          if (!REVOLVING.has(d.kind) && d.left > 0) d.pay = amort(d.bal, d.apr, d.left);
        }
        return { say: 'Taken on before he enlisted: ' + parts.join(', ') + '. Six per cent from the day each lender has a copy of his orders, and ' + fmt(back) + ' of the interest charged over it this past year credited back.',
          why: 'A man who enlists does not carry the rate of the life he left at the rate he left it: the excess is forgiven, not put off.' };
      } },
    { key: 'dentist', label: 'The dental officer', of: 'counsel', know: 0.3, mins: 4,
      test: (p     ) => p.debts.some((d     ) => d.kind === 'dental' && d.who === 'self' && (d.state === 'quote' || d.state === 'live') && d.bal > 0),
      apply(p     ) {
        const L = p.debts.filter((d     ) => d.kind === 'dental' && d.who === 'self' && (d.state === 'quote' || d.state === 'live') && d.bal > 0);
        const sum = L.reduce((a        , d     ) => a + d.bal, 0);
        for (const d of L) { d.was = d.bal; d.bal = 0; d.state = 'covered'; }
        return { say: 'The ' + fmt(sum) + ' is a town dentist\'s price for his own teeth. A serving man\'s teeth are the force\'s to mend: the dental officer at the medical centre, at no charge. An appointment, not a bill.',
          why: 'What he is entitled to is the cheapest money there is.' };
      } },
    { key: 'fap', label: 'The hospital\'s assistance', of: 'counsel', know: 0.6, mins: 15,
      test: (p     , c     ) => liveOf(p, 'medical').some((d     ) => !d.fap && (d.age <= PU.hospital.window || (c.k >= 0.85 && !d.coll)) && discountOf(p, d) > 0),
      apply(p     ) {
        const L = liveOf(p, 'medical').filter((d     ) => !d.fap && discountOf(p, d) > 0), parts           = [];
        let off = 0;
        for (const d of L) {
          const k = discountOf(p, d), x = d.bal * k; off += x; d.fap = k;
          d.bal -= x; if (d.left > 0) d.pay = d.bal / d.left;
          parts.push(pct(100 * k) + ' off ' + d.to);
        }
        return { say: 'The hospital\'s own financial assistance: his income when he was treated, ' + incomeAt(p, L[0]).toFixed(1) + ' times his coast\'s poverty line. ' + parts.join('; ') + ': ' + fmt(off) + ' less owed. The form goes with his payslips.',
          why: 'A hospital that is a charity must give free and cut-price care by income, and must say so; most people who qualify never ask.' };
      } },
    { key: 'itemised', label: 'The itemised bill', of: 'counsel', know: 0.7, mins: 20,
      test: (p     ) => liveOf(p, 'medical').some((d     ) => !d.itemised),
      apply(p     ) {
        const L = liveOf(p, 'medical').filter((d     ) => !d.itemised), parts           = [];
        let off = 0;
        for (const d of L) {
          d.itemised = true;
          const s = slipOf(d);
          if (!s) { parts.push('The bill from ' + d.to + ' is right'); continue; }
          const x = d.bal * s.share; off += x; d.bal -= x; if (d.left > 0) d.pay = d.bal / d.left;
          parts.push(cap(s.what) + ': ' + fmt(x) + ' struck');
        }
        return { say: 'Asked for the itemised bill, line by line. ' + parts.join('; ') + '.' + (off > 0 ? ' The billing office corrects it on the call.' : ''),
          why: 'A hospital\'s bill is a summary until it is asked for in lines, and a coder\'s slip in one of them is the patient\'s to find.' };
      } },
    { key: 'fund', label: 'The Fund, and a lump sum', of: 'fund', know: 0.55, mins: 20,
      test: (p     ) => liveOf(p, 'medical').some((d     ) => d.bal > 50 && d.bal * (1 - (d.coll ? PU.hospital.collected : PU.hospital.prompt)) <= PU.fund.max),
      apply(p     ) {
        const L = liveOf(p, 'medical').filter((d     ) => d.bal > 50), F = PU.fund;
        let lump = 0, was = 0;
        for (const d of L) { const k = d.coll ? PU.hospital.collected : PU.hospital.prompt; was += d.bal; lump += d.bal * (1 - k); d.state = 'closed'; d.was = d.bal; d.bal = 0; }
        lump = Math.min(lump, F.max);
        const n = clamp(Math.ceil(lump / F.per), 6, F.months);
        p.debts.push({ key: 'fund', kind: 'fund', label: 'The Fund', to: 'the Fencibles\' Fund', state: 'live', bal: lump, apr: 0, pay: lump / n, left: n, pre: false, due: 0, age: 0, note: 'interest-free, by allotment' });
        return { say: 'The Fencibles\' Fund lends ' + fmt(lump) + ' at no interest; the hospital takes it as payment in full, ' + fmt(was - lump) + ' off for a lump sum. He repays the Fund ' + fmt(lump / n) + ' a month for ' + n + ' months by allotment.' + (lump > F.sign ? ' Over ' + fmt(F.sign) + ': the chief signs it.' : ''),
          why: 'A creditor who has waited months takes less today rather than all of it in a year; the Fund\'s money costs nothing and is paid back out of his pay before he sees it.', sign: lump > F.sign };
      } },
    { key: 'hardship', label: 'The card\'s hardship plan', of: 'counsel', know: 0.5, mins: 12,
      test: (p     , c     ) => liveOf(p, 'card').some((d     ) => d.apr > 15 && !d.capped) && (c.last.worst > PU.hardship.burden || c.last.short > 0),
      apply(p     ) {
        const L = liveOf(p, 'card').filter((d     ) => d.apr > 15 && !d.capped);
        for (const d of L) { d.after = d.apr; d.apr = PU.hardship.apr; d.until = PU.hardship.months; d.frozen = true; }
        return { say: 'The card\'s issuer puts him on its hardship plan: ' + pct(PU.hardship.apr) + ' for ' + PU.hardship.months + ' months, the card frozen while it runs.',
          why: 'An issuer would rather be paid slowly than written off, and has a plan for it that it does not advertise.' };
      } },
    { key: 'transfer', label: 'A balance transfer', of: 'counsel', know: 0.6, mins: 8,
      test: (p     ) => PU.transfer.tiers.includes(p.tier) && liveOf(p, 'card').some((d     ) => d.bal > 600 && d.apr > 10 && !d.capped && !d.until),
      apply(p     ) {
        const L = liveOf(p, 'card').filter((d     ) => d.bal > 600 && d.apr > 10 && !d.capped && !d.until), T = PU.transfer;
        const sum = L.reduce((a        , d     ) => a + d.bal, 0), fee = sum * T.fee;
        for (const d of L) { d.state = 'closed'; d.was = d.bal; d.bal = 0; }
        p.debts.push({ key: 'transfer', kind: 'transfer', label: 'Transfer card', to: 'a new card', state: 'live', bal: sum + fee, apr: 0, until: T.months, after: PU.card[p.tier], pay: 0, pre: false, due: 0, age: 0, limit: whole(sum * 1.3) });
        return { say: fmt(sum) + ' moved to a card at nothing for ' + T.months + ' months, ' + fmt(fee) + ' to move it. Cleared inside the months, it costs the fee and no more.',
          why: 'With good credit the cheapest lender for a card\'s balance is often another card, for a while.' };
      } },
    { key: 'buffer', label: 'A month aside', of: 'counsel', know: 0.35, mins: 5,
      /* a man with a month in the bank has it already; and a counsellor who knows his trade sees when what is left of a
         man's month would take the year's bill three times over, and ties up nothing */
      test: (p     , c     ) => p.save < outOf(p, false) && !(c.k >= 0.6 && leftOf(p) - (c.last.service0 || 0) > 3 * PU.shock.share * outOf(p, false)),
      apply(p     , c     ) {
        c.plan.buffer = PU.plan.buffer;
        return { say: 'A month of outgoings, ' + fmt(outOf(p, false)) + ', kept aside before anything extra goes to the debts, and put back after it is used.',
          why: 'The bill nobody planned for comes every year; with nothing aside it goes on the card at the card\'s rate, and the plan goes backwards.' };
      } },
    { key: 'order', label: 'The order of attack', of: 'counsel', know: 0.3, mins: 8,
      test: (p     ) => p.debts.filter((d     ) => d.state === 'live' || d.state === 'plan').length > 1,
      apply(p     , c     ) {
        const ava = run(p, { ...c.plan, order: 'avalanche' }), snow = run(p, { ...c.plan, order: 'snowball' });
        /* a counsellor who knows his trade fits the order to the man: one whose application is low needs to see one go
           (Gal and McShane, 2012: clearing whole accounts, not the sum paid, predicts getting clear); one who was only
           taught one way uses it */
        const pick = c.k >= 0.5 ? (p.drive < 0.4 && snow.interest - ava.interest < 0.03 * p.pay * 12 ? 'snowball' : 'avalanche') : 'snowball';
        c.plan.order = pick;
        const first = (r     ) => { let k = '', at = 1e9; for (const [kk, mm] of Object.entries     (r.cleared)) if (mm < at) { at = mm; k = kk; } const d = p.debts.find((x     ) => x.key === k); return d ? d.label.charAt(0).toLowerCase() + d.label.slice(1) + ' in month ' + at : ''; };
        return { say: pick === 'avalanche' ? 'The dearest first (the avalanche): ' + fmt(ava.interest) + ' of interest in all, ' + fmt(snow.interest - ava.interest) + ' less than the smallest first. The first to go: ' + first(ava) + '.'
            : 'The smallest first (the snowball): ' + fmt(snow.interest) + ' of interest' + (c.k >= 0.5 ? ', ' + fmt(snow.interest - ava.interest) + ' more than the dearest first, for an early win: ' + first(snow) : '') + '.',
          why: 'Each debt cleared hands its payment on to the next, so the order decides what the plan costs and how soon he sees a debt go.' };
      } },
    { key: 'allot', label: 'By allotment', of: 'counsel', know: 0.2, mins: 4,
      test: () => true,
      apply(p     , c     ) {
        c.plan.allot = true;
        return { say: 'Every payment by allotment from his pay on payday: the money goes before he sees it, and no month is missed.',
          why: 'A plan kept by willpower is kept until the first bad month; one kept by the paymaster is kept.' };
      } },
  ];
  /* The hospital's policy: his income at the time he was treated against the coast's poverty line. A man treated
     before he enlisted earned what a school leaver or a man in his first job earns (EST: nothing under nineteen, two
     fifths of his gross now after). */
  function incomeAt(p     , d     )         {
    const H = PU.hospital, before = d.pre || (d.age || 0) > p.years * 12;
    const ageThen = p.age - (d.age || 0) / 12;
    const inc = before ? (ageThen < 19 ? 0 : 0.4 * p.gross) : p.gross;
    return inc / H.line;
  }
  function discountOf(p     , d     )         {
    const H = PU.hospital, x = incomeAt(p, d);
    return x <= H.free ? 1 : x >= H.none ? 0 : Math.round((H.none - x) / (H.none - H.free) * 100) / 100;
  }
  /* A bill's own lines: whether a coder slipped in one, and what (a third of bills, a share of the bill: EST). Its own
     seed, so the same bill has the same slip whoever asks for it. */
  const SLIPS = ['theatre time charged twice', 'a kit charged that belongs in the room\'s charge', 'a drug never given', 'an X-ray read twice'];
  function slipOf(d     )      {
    const r = rng(hash('bill:' + d.key + ':' + whole(d.was || d.bal) + ':' + (d.to || '')));
    if (r() >= PU.hospital.slip) return null;
    const [a, b] = PU.hospital.slipShare;
    return { share: a + (b - a) * r(), what: SLIPS[Math.floor(r() * SLIPS.length)] };
  }

  /* A counsellor's work on a purse: his routine, the moves he knows, each measured by the account with and without it.
     `who`: { name, know (0-1), legal (his knowledge of the Schedule, if more), fund (of the Fund's rules, if more) };
     `opts`: { limit (minutes the appointment has), car (the man's choice of car, if he has made it) }; for a second
     appointment, { made: true (p0 is the purse the first left, taken as it is: its moves' marks kept), plan (the plan
     it left), skip (the keys of the moves done) }. */
  function counsel(p0     , who     , opts      )      {
    opts = opts || {};
    const k = clamp(who.know || 0, 0, 1), pace = 1.6 - 0.8 * k;
    const p = opts.made ? clone(p0) : make(p0);
    const before = run(p, null);
    const plan = opts.plan ? { ...opts.plan } : { on: false, order: 'listed', reserve: PU.plan.reserve, buffer: 0, allot: false };
    const c      = { k, who, plan, offers: [], opts, car: null, last: opts.plan ? run(p, plan) : before };
    const steps        = [], later        = [];
    let mins = 0;
    for (const M of MOVES) {
      if (opts.skip && opts.skip.indexOf(M.key) >= 0) continue;
      const kk = M.of === 'legal' ? Math.max(k, who.legal || 0) : M.of === 'fund' ? Math.max(k, who.fund || 0) : k;
      if (kk < M.know || !M.test(p, c)) continue;
      const t = Math.round(M.mins * pace * 10) / 10;
      if (opts.limit && mins + t > opts.limit && steps.length) { later.push({ key: M.key, label: M.label }); continue; }
      const r = M.apply(p, c);
      const now = run(p, c.plan);
      steps.push({ key: M.key, label: M.label, of: M.of, mins: t, at: cents(mins + t), say: r.say, why: r.why, sign: !!r.sign, siege: siege(p, c.plan),
        months: now.months, interest: now.interest,
        saved: { cost: cents(c.last.cost - now.cost), interest: cents(c.last.interest - now.interest), months: c.last.months - now.months } });
      mins += t; c.last = now;
    }
    return { who: who.name || '', k, steps, later, purse: p, plan: c.plan, before, after: c.last, mins: cents(mins), offers: c.offers, car: c.car };
  }

  /* The batteries round his keep, for the sheet the counsellor draws: each debt by its size and its interest a month
     (its rate of fire), in the plan's order, what each move did to it. */
  function siege(p     , plan      )      {
    const L = p.debts.filter((d     ) => d.state !== 'paidq');
    const live = L.filter((d     ) => d.state === 'live' || d.state === 'plan' || d.state === 'quote');
    let order        = live.slice();
    if (plan && plan.order === 'avalanche') order = order.sort((a, b) => (b.apr || 0) - (a.apr || 0) || (a.bal || a.price || 0) - (b.bal || b.price || 0));
    else if (plan && plan.order === 'snowball') order = order.sort((a, b) => (a.bal || a.price || 0) - (b.bal || b.price || 0) || (b.apr || 0) - (a.apr || 0));
    return { pay: p.pay, out: outOf(p, p.car || !!planCar(p)), unit: PU.unit,
      guns: L.map((d     ) => ({ key: d.key, label: d.label, to: d.to, kind: d.kind, state: d.state, bal: whole(d.state === 'plan' ? (d.price || 0) : d.bal), was: whole(d.was || 0),
        apr: d.apr || 0, capped: d.capped || 0, fire: cents(d.state === 'live' ? d.bal * (d.apr || 0) / 1200 : 0), rank: order.indexOf(d) + 1, note: d.note || '' })) };
  }

  const API = { model: PU, make, example, deal, run, counsel, siege, amort, carTerms, rankKey, payOf, tierOf, moves: MOVES, fmt };
  root.CinderPurse = API;

  /* ---- the battle ----------------------------------------------------------------------------------------------------- */

  /* A man of the battle's purse: his name's key (talent.ts's), his rank, his service and his talent. A pure function of
     who he is, kept by that key, so the page and the worker deal the same purse and nothing is counted on a module. */
  if (S) {
    S.purseModel = PU;
    const KEPT = new Map             ();
    S.prototype.purseOf = function (           u     )      {
      if (!u || !PU.on) return null;
      const per = this.ensurePerson ? this.ensurePerson(u) : u.person;
      if (!per) return null;
      if (u.you && u.purse) return u.purse;
      const key = per.portraitKey || ((per.nameKey ?? per.name) + ':' + per.id);
      let p = KEPT.get(key);
      if (!p) {
        const t = this.talentOf ? this.talentOf(u) : null, A = t && t.attr ? t.attr : {};
        p = deal(key, { rank: u.rank || per.rank, years: Number.isFinite(per.serviceMonths) ? per.serviceMonths / 12 : undefined, drive: A.drive, presence: A.presence });
        if (KEPT.size > 4000) KEPT.clear();
        KEPT.set(key, p);
      }
      return p;
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
