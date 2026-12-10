/* The stars' data (Stars 7.326): build game/stars-data.js, the catalogue the world's stars are read from (src/stars.ts).

   Playing never needs this step: the built file is kept in the project, as the atlas's data files are.

     node scripts/make-stars.cjs [folder of the three tables]      (default ../cinderline-builds/data/stars-raw)

   THE TABLES are fetched as tab-separated text from VizieR (the Strasbourg astronomical data centre's catalogue
   service, or one of its mirrors: `-source`, `-out` and the constraint are its ASU query's):
     hip-v8.tsv    I/239/hip_main, Vmag <= 8.0
     hip-near.tsv  I/239/hip_main, Plx >= 40 (every star it holds within 25 parsecs, whatever its brightness)
                   both with -out=HIP,Vmag,RAICRS,DEICRS,Plx,e_Plx,pmRA,pmDE,B-V,V-I,HD,SpType
     bsc5.tsv      V/50/catalog, all of it, with
                   -out=HR,Name,HD,VarID,Multiple,RAJ2000,DEJ2000,Vmag,B-V,SpType,pmRA,pmDE,Parallax,RadVel
   The Hipparcos Catalogue (ESA 1997, SP-1200) gives each star's place (ICRS, at the epoch J1991.25), its motion across
   the sky, its parallax, its V magnitude and its colour; the Bright Star Catalogue, 5th revised edition (Hoffleit and
   Warren 1991), gives the naked-eye stars their names (Bayer's letters and Flamsteed's numbers), their radial
   velocities and fuller spectral types. The two are joined by the Henry Draper number, and where that fails by place.

   WHAT IS KEPT, a star a row, brightest first (so the naked-eye stars are the file's head):
     ra, dec     its place at the epoch J2000.0, radians (the catalogue's J1991.25 place carried 8.75 years on by its
                 own motion), in the ICRS, which is J2000's frame to a few hundredths of an arc second
     pmRA, pmDE  its motion, mu_alpha cos(delta) and mu_delta, in half milliarcseconds a year
     plx         its parallax in fiftieths of a milliarcsecond, 0 where the catalogue's is not above nought
     snr         the parallax over its standard error, whole numbers to 255: how far the distance can be trusted
     v, bv       V and B-V in thousandths of a magnitude (bv -32768: none measured)
     hip         its Hipparcos number: the star's name where it has no other
     sp, lum     its spectral class and tenth (O B A F G K M, then W, C and D: class * 10 + tenth; 255 unknown) and its
                 luminosity class (1 to 5 for I to V, 6 a subdwarf, 7 a white dwarf, 0 unknown)
     hr, rv      (the head of the file only) its Bright Star number and its radial velocity, km/s (rv -32768: none)
   and the names: Bayer's and Flamsteed's from the Bright Star Catalogue as written there, the proper names the IAU's
   working group has approved for the bright stars (as recalled, each keyed by its Bayer letter, and checked here
   against the catalogue: a name whose star is missing stops the build), a few of the near stars' own names by their
   Hipparcos numbers, and which stars are the Nautical Almanac's fifty-seven and Polaris. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const RAW = process.argv[2] || path.join(ROOT, '..', 'cinderline-builds', 'data', 'stars-raw');
const OUT = path.join(ROOT, 'game', 'stars-data.js');
const RAD = Math.PI / 180, MAS = RAD / 3600e3;

function table(file) {
  const p = path.join(RAW, file);
  if (!fs.existsSync(p)) { console.error('missing ' + p + '\nsee the head of scripts/make-stars.cjs for where the tables come from'); process.exit(1); }
  const rows = fs.readFileSync(p, 'utf8').split(/\r?\n/).filter((l) => l && l[0] !== '#');
  const head = rows[0].split('\t');
  return rows.slice(3).map((l) => { const c = l.split('\t'), o = {}; head.forEach((h, i) => { o[h] = c[i] === undefined ? '' : c[i]; }); return o; });
}
const num = (s) => { const t = String(s).trim(); return t === '' ? NaN : +t; };

/* ---- Hipparcos ------------------------------------------------------------------------------------------------ */
const byHip = new Map();
for (const f of ['hip-v8.tsv', 'hip-near.tsv']) for (const r of table(f)) {
  const hip = num(r.HIP), ra = num(r.RAICRS), de = num(r.DEICRS), v = num(r.Vmag);
  if (!(hip > 0) || Number.isNaN(ra) || Number.isNaN(de) || Number.isNaN(v)) continue;
  if (byHip.has(hip)) continue;
  const pmRA = num(r.pmRA) || 0, pmDE = num(r.pmDE) || 0;
  /* from J1991.25 to J2000.0 by its own motion: on the sphere, along the tangent (the two differ by nothing an eye can
     see in 8.75 years, but Barnard's star moves a minute and a half of arc in them) */
  const a = ra * RAD, d = de * RAD, dt = 8.75;
  const u = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  const east = [-Math.sin(a), Math.cos(a), 0], north = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)];
  const p = [0, 1, 2].map((i) => u[i] + (east[i] * pmRA + north[i] * pmDE) * MAS * dt), n = Math.hypot(p[0], p[1], p[2]);
  const ra0 = (Math.atan2(p[1], p[0]) + 2 * Math.PI) % (2 * Math.PI), de0 = Math.asin(p[2] / n);
  byHip.set(hip, { hip, v, ra: ra0, dec: de0, pmRA, pmDE, plx: num(r.Plx), ePlx: num(r.e_Plx), bv: num(r['B-V']), hd: num(r.HD) || 0, sp: r.SpType.trim(), hr: 0, rv: NaN, name: '' });
}

/* ---- the Bright Star Catalogue, joined ------------------------------------------------------------------------- */
const byHd = new Map();
for (const s of byHip.values()) if (s.hd) { if (!byHd.has(s.hd)) byHd.set(s.hd, []); byHd.get(s.hd).push(s); }
const hms = (t) => { const q = t.trim().split(/\s+/).map(Number); return (q[0] + q[1] / 60 + q[2] / 3600) * 15 * RAD; };
const dms = (t) => { const s = t.trim(), sg = s[0] === '-' ? -1 : 1, q = s.replace(/^[+-]/, '').split(/\s+/).map(Number); return sg * (q[0] + q[1] / 60 + q[2] / 3600) * RAD; };
const sep = (a1, d1, a2, d2) => Math.acos(Math.min(1, Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(a1 - a2)));
let joinedHd = 0, joinedPlace = 0; const unjoined = [];
const all = [...byHip.values()];
for (const b of table('bsc5.tsv')) {
  if (!b.RAJ2000.trim()) continue;                       /* the fourteen that are not stars (novae, clusters) */
  const hr = num(b.HR), hd = num(b.HD), v = num(b.Vmag), ra = hms(b.RAJ2000), de = dms(b.DEJ2000);
  let s = null;
  /* (a Henry Draper number can stand for both stars of a close pair: the one nearer the Bright Star place and brightness) */
  const cands = (hd && byHd.get(hd)) || [];
  let best = Infinity;
  for (const c of cands) { if (c.hr) continue; const q = sep(ra, de, c.ra, c.dec) / RAD * 3600 + 20 * Math.abs(c.v - v); if (q < best) { best = q; s = c; } }
  if (s) joinedHd++;
  else {
    for (const c of all) { if (c.hr || Math.abs(c.dec - de) > 0.0006) continue; const q = sep(ra, de, c.ra, c.dec) / RAD * 3600; if (q < 90 && Math.abs(c.v - v) < 0.8 && q < best) { best = q; s = c; } }
    if (s) joinedPlace++;
  }
  if (!s) { unjoined.push(hr + ' ' + b.Name.trim() + ' V ' + v); continue; }
  s.hr = hr; s.name = b.Name; s.rv = num(b.RadVel);
  if (b.SpType.trim()) s.sp = b.SpType.trim();
  if (Number.isNaN(s.bv) && !Number.isNaN(num(b['B-V']))) s.bv = num(b['B-V']);
}

/* ---- spectral types to two numbers ------------------------------------------------------------------------------ */
function spectral(t) {
  let s = String(t || '').trim(), lum = 0;
  if (!s) return [255, 0];
  const pre = /^(sd|d|g|c)(?=[OBAFGKM])/.exec(s);
  if (pre) { lum = { sd: 6, d: 5, g: 3, c: 1 }[pre[1]]; s = s.slice(pre[1].length); }
  if (/^D[ABCOQZ]?/.test(s) && !/^D[0-9]?[IV]/.test(s)) return [90, 7];
  const k = 'OBAFGKM'.indexOf(s[0]);
  let cls = k >= 0 ? k : s[0] === 'W' ? 7 : 'CRNS'.includes(s[0]) ? 8 : -1;
  if (cls < 0) return [255, lum];
  const m = /^[A-Z]([0-9](?:\.[0-9])?)/.exec(s), sub = m ? Math.min(9, Math.floor(+m[1])) : 5;
  if (!lum) {
    const r = /(VI|IV|V|III|II|I)(?![a-z]*[A-Z0-9]*\d)/.exec(s.slice(1).replace(/^[0-9.:+\-/]*/, ''));
    if (r) lum = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 }[r[1]];
  }
  return [cls * 10 + sub, lum];
}

/* ---- the names ---------------------------------------------------------------------------------------------------- */
/* The IAU's approved proper names for the bright stars (its Working Group on Star Names' list, as recalled), by the
   Bright Star Catalogue's own spelling of Bayer's letter and the constellation; a figure after the letter is Bayer's
   superscript. A star marked * is one of the Nautical Almanac's fifty-seven navigational stars (Polaris is the
   fifty-eighth, tabulated apart). */
const PROPER = `
Alp And Alpheratz*, Bet And Mirach, Gam1 And Almach, Alp Aql Altair*, Bet Aql Alshain, Gam Aql Tarazed, Alp Aqr Sadalmelik,
Bet Aqr Sadalsuud, Del Aqr Skat, Alp Ari Hamal*, Bet Ari Sheratan, Alp Aur Capella*, Bet Aur Menkalinan, The Aur Mahasim,
Alp Boo Arcturus*, Bet Boo Nekkar, Gam Boo Seginus, Eps Boo Izar, Eta Boo Muphrid, Alp CMa Sirius*, Bet CMa Mirzam,
Del CMa Wezen, Eps CMa Adhara*, Eta CMa Aludra, Zet CMa Furud, Alp CMi Procyon*, Bet CMi Gomeisa, Alp Car Canopus*,
Bet Car Miaplacidus*, Eps Car Avior*, Iot Car Aspidiske, Alp Cas Schedar*, Bet Cas Caph, Del Cas Ruchbah, Eps Cas Segin,
Eta Cas Achird, Alp1 Cen Rigil Kentaurus*, Alp2 Cen Toliman, Bet Cen Hadar*, The Cen Menkent*, Alp Cep Alderamin,
Bet Cep Alfirk, Gam Cep Errai, Alp Cet Menkar*, Bet Cet Diphda*, Omi Cet Mira, Alp Col Phact, Bet Col Wazn, Alp CrB Alphecca*,
Alp Crv Alchiba, Bet Crv Kraz, Gam Crv Gienah*, Del Crv Algorab, Alp1 Cru Acrux*, Bet Cru Mimosa, Gam Cru Gacrux*,
Del Cru Imai, Alp2 CVn Cor Caroli, Bet CVn Chara, Alp Cyg Deneb*, Bet1 Cyg Albireo, Gam Cyg Sadr, Eps Cyg Aljanah,
Del Cyg Fawaris, Alp Del Sualocin, Bet Del Rotanev, Alp Dra Thuban, Bet Dra Rastaban, Gam Dra Eltanin*, Del Dra Altais,
Iot Dra Edasich, Alp Eri Achernar*, Bet Eri Cursa, Gam Eri Zaurak, The1 Eri Acamar*, Eps Eri Ran, Alp Gem Castor,
Bet Gem Pollux*, Gam Gem Alhena, Del Gem Wasat, Eps Gem Mebsuta, Mu Gem Tejat, Eta Gem Propus, Alp Gru Alnair*,
Bet Gru Tiaki, Alp1 Her Rasalgethi, Bet Her Kornephoros, Del Her Sarin, Alp Hya Alphard*, Alp Leo Regulus*,
Bet Leo Denebola*, Gam1 Leo Algieba, Del Leo Zosma, The Leo Chertan, Zet Leo Adhafera, Alp Lep Arneb, Bet Lep Nihal,
Alp2 Lib Zubenelgenubi*, Bet Lib Zubeneschamali, Alp Lyr Vega*, Bet Lyr Sheliak, Gam Lyr Sulafat, Alp Oph Rasalhague*,
Bet Oph Cebalrai, Eta Oph Sabik*, Del Oph Yed Prior, Eps Oph Yed Posterior, Alp Ori Betelgeuse*, Bet Ori Rigel*,
Gam Ori Bellatrix*, Del Ori Mintaka, Eps Ori Alnilam*, Zet Ori Alnitak, Kap Ori Saiph, Lam Ori Meissa, Alp Pav Peacock*,
Alp Peg Markab*, Bet Peg Scheat, Gam Peg Algenib, Eps Peg Enif*, Zet Peg Homam, Eta Peg Matar, Alp Per Mirfak*,
Bet Per Algol, Alp Phe Ankaa*, Alp PsA Fomalhaut*, Zet Pup Naos, Alp Sco Antares*, Bet1 Sco Acrab, Del Sco Dschubba,
Lam Sco Shaula*, Ups Sco Lesath, The Sco Sargas, Alp Ser Unukalhai, Eps Sgr Kaus Australis*, Del Sgr Kaus Media,
Lam Sgr Kaus Borealis, Sig Sgr Nunki*, Zet Sgr Ascella, Alp Sgr Rukbat, Alp Tau Aldebaran*, Bet Tau Elnath*,
Eta Tau Alcyone, Zet Tau Tianguan, Alp TrA Atria*, Alp UMa Dubhe*, Bet UMa Merak, Gam UMa Phecda, Del UMa Megrez,
Eps UMa Alioth*, Zet UMa Mizar, Eta UMa Alkaid*, Iot UMa Talitha, Alp UMi Polaris, Bet UMi Kochab*, Gam UMi Pherkad,
Del UMi Yildun, Lam Vel Suhail*, Kap Vel Markeb, Alp Vir Spica*, Bet Vir Zavijava, Gam Vir Porrima, Eps Vir Vindemiatrix,
Zet Vir Heze, Alp Psc Alrescha, Alp Crt Alkes, Alp Equ Kitalpha, Bet Cap Dabih, Del Cap Deneb Algedi, Gam Cap Nashira,
Alp Cnc Acubens, Bet Cnc Tarf, Alp Tri Mothallah, Alp Vul Anser, Gam Dra Eltanin*`.split(',').map((t) => t.trim()).filter(Boolean);
/* by Flamsteed's number, for those with no letter (the Pleiades' sisters and Mizar's rider) */
const FLAM = { '17 Tau': 'Electra', '19 Tau': 'Taygeta', '20 Tau': 'Maia', '23 Tau': 'Merope', '27 Tau': 'Atlas', '28 Tau': 'Pleione', '80 UMa': 'Alcor' };
/* the near stars known by a name of their own, by their Hipparcos numbers (as recalled; each is checked below against
   the parallax it is known to have, within a tenth) */
const NEAR = [[70890, 'Proxima Centauri', 772], [87937, "Barnard's Star", 549], [54035, 'Lalande 21185', 392], [92403, 'Ross 154', 337],
  [114046, 'Lacaille 9352', 304], [57548, 'Ross 128', 299], [104214, '61 Cygni A', 287], [104217, '61 Cygni B', 285], [91768, 'Struve 2398 A', 281], [91772, 'Struve 2398 B', 285],
  [1475, 'Groombridge 34', 280], [36208, "Luyten's Star", 263], [24186, "Kapteyn's Star", 255], [105090, 'Lacaille 8760', 253], [110893, 'Kruger 60', 249],
  [80824, 'Wolf 1061', 234], [3829, "van Maanen's Star", 227], [113020, 'Gliese 876', 213], [57939, 'Groombridge 1830', 109]];

const bayerKey = (name) => { if (!name) return null; const b = name.slice(3, 6).trim(), sup = name.slice(6, 7).trim(), con = name.slice(7, 10).trim(); return b ? b + sup + ' ' + con : null; };
const flamKey = (name) => { if (!name) return null; const f = name.slice(0, 3).trim(), con = name.slice(7, 10).trim(); return f ? f + ' ' + con : null; };

/* ---- sorted, checked, packed --------------------------------------------------------------------------------------- */
all.sort((a, b) => a.v - b.v || a.hip - b.hip);
const N = all.length;
const byBayer = new Map(), byFlam = new Map();
all.forEach((s, i) => { s.i = i; const k = bayerKey(s.name); if (k && !byBayer.has(k)) byBayer.set(k, s); const f = flamKey(s.name); if (f && !byFlam.has(f)) byFlam.set(f, s); });
const proper = new Map(), nav = [];
const fail = [];
for (const t of PROPER) {
  const m = /^(\S+) (\S+) (.+?)(\*?)$/.exec(t), key = m[1] + ' ' + m[2], s = byBayer.get(key);
  if (!s) { fail.push('no star for ' + t); continue; }
  proper.set(s.i, m[3]); if (m[4] && !nav.includes(s.i)) nav.push(s.i);
}
for (const k of Object.keys(FLAM)) { const s = byFlam.get(k); if (!s) fail.push('no star for ' + k); else proper.set(s.i, FLAM[k]); }
for (const [hip, name, plx] of NEAR) {
  const s = byHip.get(hip);
  if (!s) { fail.push('no HIP ' + hip + ' for ' + name); continue; }
  if (!(Math.abs(s.plx - plx) < 0.1 * plx)) { fail.push(name + ': HIP ' + hip + ' has parallax ' + s.plx + ', not about ' + plx); continue; }
  if (!proper.has(s.i)) proper.set(s.i, name);
}
{ const p = byBayer.get('Alp UMi'); if (p && !nav.includes(p.i)) nav.push(p.i); }
if (nav.length !== 58) fail.push('the navigational stars are ' + nav.length + ', not 57 and Polaris');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }

const NH = all.reduce((m, s, i) => (s.hr || !Number.isNaN(s.rv) ? i + 1 : m), 0);
const ra = new Float32Array(N), dec = new Float32Array(N), pm = new Int16Array(2 * N), plx = new Uint16Array(N), snr = new Uint8Array(N);
const vm = new Int16Array(N), bv = new Int16Array(N), hip = new Uint32Array(N), sp = new Uint8Array(2 * N), hr = new Uint16Array(NH), rv = new Int16Array(NH);
const clampI = (x, a, b) => Math.max(a, Math.min(b, Math.round(x)));
let noBv = 0, noPlx = 0, fast = 0;
all.forEach((s, i) => {
  ra[i] = s.ra; dec[i] = s.dec;
  pm[2 * i] = clampI(s.pmRA * 2, -32767, 32767); pm[2 * i + 1] = clampI(s.pmDE * 2, -32767, 32767);
  if (Math.abs(s.pmRA * 2) > 32767 || Math.abs(s.pmDE * 2) > 32767) fast++;
  const ok = s.plx > 0 && s.ePlx > 0;
  plx[i] = ok ? clampI(s.plx * 50, 1, 65535) : 0; snr[i] = ok ? clampI(s.plx / s.ePlx, 0, 255) : 0; if (!ok) noPlx++;
  vm[i] = clampI(s.v * 1000, -32767, 32767);
  if (Number.isNaN(s.bv)) { bv[i] = -32768; noBv++; } else bv[i] = clampI(s.bv * 1000, -32767, 32767);
  hip[i] = s.hip;
  const q = spectral(s.sp); sp[2 * i] = q[0]; sp[2 * i + 1] = q[1];
  if (i < NH) { hr[i] = s.hr; rv[i] = Number.isNaN(s.rv) ? -32768 : clampI(s.rv, -32767, 32767); }
});
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const names = []; all.forEach((s, i) => { if (s.name && s.name.trim()) names.push([i, s.name]); });
const out = {
  n: N, nHead: NH, epoch: 2000,
  source: 'The Hipparcos Catalogue (ESA 1997, SP-1200), V <= 8.0 and every star with a parallax of 40 mas or more; names, radial velocities and spectral types from the Bright Star Catalogue, 5th rev. ed. (Hoffleit and Warren 1991); both through VizieR (CDS, Strasbourg).',
  ra: b64(ra), dec: b64(dec), pm: b64(pm), plx: b64(plx), snr: b64(snr), v: b64(vm), bv: b64(bv), hip: b64(hip), sp: b64(sp), hr: b64(hr), rv: b64(rv),
  names, proper: [...proper.entries()].sort((a, b) => a[0] - b[0]), nav: nav.sort((a, b) => a - b)
};
const text = '/* GENERATED by scripts/make-stars.cjs from the Hipparcos Catalogue (ESA 1997) and the Bright Star Catalogue (Hoffleit and Warren 1991): the\n   world\'s stars, brightest first (src/stars.ts reads it). Not written by hand. */\n(function(root){root.CinderStarsData=' + JSON.stringify(out) + ';})(typeof globalThis!==\'undefined\'?globalThis:this);\n';
fs.writeFileSync(OUT, text);

/* ---- what was made --------------------------------------------------------------------------------------------------- */
const count = (lim) => all.filter((s) => s.v <= lim).length;
console.log('stars ' + N + ' (to V 6.5: ' + count(6.5) + ', to 7: ' + count(7) + ', to 8: ' + count(8) + ', fainter near ones: ' + (N - count(8)) + ')');
console.log('Bright Star Catalogue joined: ' + joinedHd + ' by HD, ' + joinedPlace + ' by place, ' + unjoined.length + ' not found' + (unjoined.length ? ' (' + unjoined.slice(0, 12).join('; ') + (unjoined.length > 12 ? '; ...' : '') + ')' : ''));
console.log('named ' + names.length + ', proper names ' + proper.size + ', navigational ' + nav.length + '; no B-V ' + noBv + ', no parallax ' + noPlx + ', motion past the packing ' + fast + '; head ' + NH);
console.log('brightest: ' + all.slice(0, 12).map((s) => (proper.get(s.i) || s.name.trim() || 'HIP ' + s.hip) + ' ' + s.v.toFixed(2)).join(', '));
console.log('wrote ' + path.relative(ROOT, OUT) + ', ' + (text.length / 1024).toFixed(0) + ' KB');
