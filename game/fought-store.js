/* GENERATED from src/fought-store.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought-store.ts (Already fought 7.407): where a fought battle comes from, and where it is kept.

   A battle's file (fought.ts) is a head and some hundred sections, each packed and checked by itself: eight seconds of the
   picture, eight seconds of the minds, a key, the seconds in outline. So nobody need have all of it: a battle is asked for a
   section at a time, by its place in the file (an HTTP Range), and played while it comes; it is taken down in the parts
   that are wanted (its first two minutes, the picture without the minds) and the rest later, or never; and a download that
   was stopped goes on from the section it stopped at.

   A SOURCE gives sections by name, whatever is behind it:
     an address   a section at a time where the server answers a Range; where it does not, the whole file as it arrives
     a file       opened from the disk or dropped on the page
     the store    what has been taken down, in this browser (IndexedDB); what it lacks it asks of the address
     a fight      a battle being fought on another core (fought-play.ts): its parts as they are done

   Every section is checked against the sum in the head before it is used or kept, and asked for once more if it came broken. */
(function (root     ) {
  'use strict';
  const FO = root.CinderFought;
  if (!FO || !FO.readHead) return;
  const ST      = FO.store = {};

  /* ---- this browser's store --------------------------------------------------------------------------------------- */
  let opened                              = null;
  const base = ()                       => opened || (opened = new Promise((ok, no) => {
    if (typeof indexedDB === 'undefined') { no(new Error('This browser keeps nothing.')); return; }
    const r = indexedDB.open('cinderline-fought', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('battles', { keyPath: 'id' }); r.result.createObjectStore('sections'); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opened = null; }; ok(r.result); };
    r.onerror = () => { opened = null; no(r.error || new Error('The store would not open.')); };
  }));
  const ask =    (r               )             => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const done = (t                )                => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onabort = t.onerror = () => no(t.error || new Error('The store is full.')); });

  /* the battles kept: { id, card, head, url, names (the sections here), bytes, when } */
  ST.list = async ()                 => { try { return await ask((await base()).transaction('battles').objectStore('battles').getAll()); } catch (e) { return []; } };
  ST.get = async (id        )               => { try { return (await ask((await base()).transaction('battles').objectStore('battles').get(id))) || null; } catch (e) { return null; } };
  ST.section = async (id        , name        )                             => { const b      = await ask((await base()).transaction('sections').objectStore('sections').get([id, name]       )); return b ? new Uint8Array(b) : null; };
  /* sections put in, and the battle's own record brought up to them in the same transaction, so that it never says it has what
     it has not */
  ST.put = async (rec     , got                        )               => {
    const t = (await base()).transaction(['battles', 'sections'], 'readwrite'), S = t.objectStore('sections'), B = t.objectStore('battles'), was      = await ask(B.get(rec.id)), names      = { ...(was ? was.names : null) };
    for (const [n, b] of got) { S.put(b.slice().buffer, [rec.id, n]       ); names[n] = b.length; }
    let bytes = 0; for (const n in names) bytes += names[n];
    const out = { ...was, ...rec, names, bytes, when: Date.now() }; B.put(out); await done(t); return out;
  };
  /* how often each has been removed since the page was opened: what was still being put in when it went is not put in after it */
  const gone = new Map                (), goneOf = (id        )         => gone.get(id) || 0;
  ST.remove = async (id        )                => {
    gone.set(id, goneOf(id) + 1);
    const t = (await base()).transaction(['battles', 'sections'], 'readwrite'); t.objectStore('battles').delete(id);
    t.objectStore('sections').delete(IDBKeyRange.bound([id, ''], [id, '\uffff'])); await done(t);
  };
  /* pieces that came to harm let go of, to be asked for again */
  ST.lose = async (id        , names          )                => {
    const t = (await base()).transaction(['battles', 'sections'], 'readwrite'), B = t.objectStore('battles'), rec      = await ask(B.get(id)); if (!rec) return;
    for (const n of names) { delete rec.names[n]; t.objectStore('sections').delete([id, n]       ); } rec.bytes = 0; for (const n in rec.names) rec.bytes += rec.names[n]; B.put(rec); await done(t);
  };
  /* what there is room for, and the browser asked not to clear it away when the disk runs short */
  ST.room = async ()                                                 => { try { const e = await navigator.storage.estimate(); return { free: (e.quota || 0) - (e.usage || 0), used: e.usage || 0 }; } catch (e) { return null; } };
  ST.keepSafe = async ()                   => { try { return (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { return false; } };

  /* ---- sources ------------------------------------------------------------------------------------------------------- */
  const HEAD = 1 << 16;
  const broken = (n        )        => new Error('A piece of this battle (' + n + ') came broken twice.');
  class Source {
                                                                                                                                      
    constructor(kind        , id        ) { this.kind = kind; this.id = id; this.head = null; this.at = 0; this.map = new Map(); this.card = null; }
    take(h     )      { this.head = h.head; this.at = h.at; this.map = new Map(h.head.sections.map((s       ) => [s[0], s])); return this.head; }
    /* whether a section can be had at all */
    can(n        )          { return this.map.has(n); }
    size(n        )         { const s = this.map.get(n); return s ? s[2] : 0; }
    async open()               { return this.head; }
    async raw(_n        , _s     , _stop              )                      { throw new Error('nothing here'); }
    /* a section's packed bytes, checked */
    async packed(n        , stop              )                      {
      const s = this.map.get(n); if (!s) throw new Error('This battle has no ' + n + '.');
      for (let i = 0; i < 2; i++) { const b = await this.raw(n, s, stop); if (b.length === s[2] && FO.sum(b) === s[3]) return b; }
      throw broken(n);
    }
    async section(n        , stop              )                      { return FO.unpack(await this.packed(n, stop)); }
    close()       { /* nothing held */ }
  }

  /* An address. `whole`: a server that answered a Range with everything (GitHub's raw files answer it; a plain one may not):
     the file is then taken as it comes, and each section waits for its last byte. */
  class AddressSource extends Source {
                                                                                                                                                                                   
    constructor(id        , url        ) { super('address', id); this.url = url; this.buf = new Uint8Array(0); this.n = 0; this.total = 0; this.whole = false; this.wait = []; this.over = null; this.quit = new AbortController(); }
             async open()               {
      if (this.head) return this.head;
      const r = await fetch(this.url, { headers: { Range: 'bytes=0-' + (HEAD - 1) }, signal: this.quit.signal }); if (!r.ok) throw new Error('The address answered ' + r.status + '.');
      if (r.status === 206) {
        this.total = +((r.headers.get('Content-Range') || '').split('/')[1] || 0); let b      = new Uint8Array(await r.arrayBuffer()), h = await FO.readHead(b);
        if (!h) { const n = new DataView(b.buffer).getUint32(4, true) + 8; b = await this.range(0, n); h = await FO.readHead(b); }
        this.buf = b; this.n = b.length; return this.take(h);
      }
      this.whole = true; this.total = +(r.headers.get('Content-Length') || 0); this.buf = new Uint8Array(this.total || 1 << 20); this.pull(r.body .getReader());
      for (;;) { const h = await FO.readHead(this.buf.subarray(0, this.n)); if (h) return this.take(h); if (this.over) throw this.over === true ? new Error('This is not a fought battle.') : this.over; await this.more(this.n + 1); }
    }
    async pull(R                                         )                {
      try { for (;;) { const { done: end, value } = await R.read(); if (end) break; if (this.n + value.length > this.buf.length) { const c = new Uint8Array(Math.max(this.buf.length * 2, this.n + value.length)); c.set(this.buf.subarray(0, this.n)); this.buf = c; } this.buf.set(value, this.n); this.n += value.length; this.tell(); } this.over = true; } catch (e) { this.over = e; }
      this.tell();
    }
    tell()       { this.wait = this.wait.filter((w) => { if (this.n >= w.to || this.over) { w.go(); return false; } return true; }); }
    more(to        )                { return this.n >= to || this.over ? Promise.resolve() : new Promise((go) => this.wait.push({ to, go })); }
    async range(a        , b        , stop              )                      {
      const r = await fetch(this.url, { headers: { Range: 'bytes=' + a + '-' + (b - 1) }, signal: stop || this.quit.signal }); if (r.status !== 206) throw new Error('The address answered ' + r.status + '.'); return new Uint8Array(await r.arrayBuffer());
    }
             async raw(_n        , s     , stop              )                      {
      const a = this.at + s[1], b = a + s[2]; if (this.n < b && !this.whole) return this.range(a, b, stop);
      await this.more(b); if (this.n < b) throw this.over instanceof Error ? this.over : new Error('The file ended early.'); return this.buf.slice(a, b);
    }
             close()       { this.quit.abort(); this.buf = new Uint8Array(0); this.n = 0; }
  }

  /* A file opened from the disk, or dropped on the page. */
  class FileSource extends Source {
                    
    constructor(f     ) { super('file', String(f.name || 'file').replace(/\.fought$/i, '')); this.f = f; }
             async open()               {
      if (this.head) return this.head; const cut = async (n        )                      => new Uint8Array(await this.f.slice(0, n).arrayBuffer());
      let b = await cut(HEAD), h = await FO.readHead(b); if (!h && b.length >= 8) { b = await cut(new DataView(b.buffer).getUint32(4, true) + 8); h = await FO.readHead(b); } if (!h) throw new Error('This is not a fought battle.'); return this.take(h);
    }
             async raw(_n        , s     )                      { return new Uint8Array(await this.f.slice(this.at + s[1], this.at + s[1] + s[2]).arrayBuffer()); }
  }

  /* A battle kept here, and its address for what is not. */
  class KeptSource extends Source {
                                                 
    constructor(rec     , far               ) { super('kept', rec.id); this.rec = rec; this.far = far; this.card = rec.card; this.take({ head: rec.head, at: 0 }); }
    here(n        )          { return this.rec.names[n] !== undefined; }
             can(n        )          { return this.map.has(n) && (this.here(n) || !!this.far); }
             async packed(n        , stop              )                      {
      if (this.here(n)) { const b = await ST.section(this.id, n), s = this.map.get(n); if (b && s && FO.sum(b) === s[3]) return b; }
      if (!this.far) throw new Error('This part of the battle was not taken down.'); await this.far.open(); return this.far.packed(n, stop);
    }
             close()       { if (this.far) this.far.close(); }
  }

  /* A battle still being fought: its sections as they are done. `grown` is called as they come. */
  class FightSource extends Source {
                                                                                                                                     
    constructor(id        , head     ) { super('fight', id); this.got = new Map(); this.grown = null; this.going = null; this.ended = false; this.over = []; this.head = { ...head, parts: [], keys: [], sections: [], pulse: { shots: [], hurt: [[], []], at: [] }, marks: [], steps: 0, seconds: 0, result: null }; }
    part(m     )       {
      for (const s of m.sections) { this.got.set(s.name, s.z); const r = [s.name, 0, s.z.length, s.sum]; this.map.set(s.name, r); this.head.sections.push(r); }
      if (m.part) { this.head.parts[m.i] = m.part; this.head.steps = m.part[1]; this.head.seconds = +(m.part[3] - this.head.zero.t).toFixed(2); } if (m.key) this.head.keys.push(m.key); if (this.grown) this.grown();
    }
    says(m     )       {
      this.going = m; if (m.over && m.over.length > 1) this.over = m.over.slice(); else if (m.over && m.over.length) this.over[m.sec] = m.over[0]; if (m.plan) this.head.plan = m.plan;
      Object.assign(this.head, { pulse: m.pulse, marks: m.marks, map: m.map, zero: m.zero, digest: m.digest, result: m.result, men: m.men, h: m.h }); if (this.grown) this.grown();
    }
             async packed(n        )                      { const b = this.got.get(n); if (!b) throw new Error('Not fought yet.'); return b; }
    /* fought to its end: the head as a file would have it */
    finish(meta     )      { this.ended = true; this.head = { ...this.head, ...meta, v: FO.version, parts: this.head.parts, keys: this.head.keys, sections: this.head.sections }; if (this.grown) this.grown(); return this.head; }
  }
  Object.assign(ST, { Source, AddressSource, FileSource, KeptSource, FightSource });

  /* what is kept of a battle, over its address; the address alone where nothing is */
  ST.source = async (card     )               => {
    const url = card.url || (card.file ? ST.shelf + card.file : null), rec = await ST.get(card.id), far = url ? new AddressSource(card.id, url) : null; if (far) far.card = card;
    if (rec && rec.head && rec.head.digest && (!card.sum || !rec.card || rec.card.sum === card.sum)) return new KeptSource(rec, far); if (!far) throw new Error('There is no address for this battle.'); return far;
  };

  /* ---- the catalogue --------------------------------------------------------------------------------------------------- */
  /* The battles that come with the game, and any shelf whose address the player has put in: each a list of cards (what a battle
     is, how long, how big, and the pulse of it), so that choosing one opens none. */
  ST.shelf = 'battles/';
  ST.shelves = ()           => { try { const a = JSON.parse(localStorage.getItem('cinderline.foughtShelves') || '[]'); return Array.isArray(a) ? a.filter((x     ) => typeof x === 'string') : []; } catch (e) { return []; } };
  ST.setShelves = (a          )       => { try { localStorage.setItem('cinderline.foughtShelves', JSON.stringify(a)); } catch (e) { /* not kept */ } };
  ST.catalogue = async (at         )                                                    => {
    const dir = at || ST.shelf, url = /\.json($|\?)/.test(dir) ? dir : dir.replace(/\/?$/, '/') + 'index.json', here = url.slice(0, url.lastIndexOf('/') + 1);
    try {
      const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return { battles: [], error: r.status === 404 ? 'There is no shelf of battles at this address.' : 'The shelf answered ' + r.status + '.' };
      const j = await r.json(); return { battles: (Array.isArray(j.battles) ? j.battles : []).filter((c     ) => c && c.id && c.file).map((c     ) => ({ ...c, url: here + c.file, shelf: at || null })), error: null };
    } catch (e     ) { return { battles: [], error: location.protocol === 'file:' ? 'Opened from a file, the page may not read the shelf: open a battle\'s own file instead.' : 'The shelf could not be reached.' }; }
  };

  /* ---- taking one down ------------------------------------------------------------------------------------------------- */
  /* The sections a choice comes to: the seconds from `from` to `to` (each part whole), with or without the minds, the keys in them and the
     one a start at `from` stands on; always the outline and the beginning whole, by which the battle can still be read by a later
     edition of the game. */
  ST.choose = (head     , c                                                  )                                     => {
    const o = c || {}, z = head.zero ? head.zero.t : 0, a = (o.from || 0) + z, b = o.to === undefined ? Infinity : o.to + z, S = new Map             (head.sections.map((s       ) => [s[0], s])), names           = [], add = (n        )       => { if (S.has(n) && !names.includes(n)) names.push(n); };
    add('o'); const on = head.parts.map((p       ) => p[3] > a + 1e-3 && p[2] < b - 1e-3), first = on.indexOf(true); let K = -1; for (const [i] of head.keys) if (i < first) K = i;
    if (K >= 0) { add('k' + K); for (let i = K + 1; i < first; i++) on[i] = true; }
    on.forEach((y         , i        ) => { if (y) add('p' + i); }); for (const [i] of head.keys) if (on[i]) add('k' + i);
    if (o.minds !== false) { if (K >= 0) add('n' + K); on.forEach((y         , i        ) => { if (y) add('m' + i); }); for (const [i] of head.keys) if (on[i]) add('n' + i); }
    add('z'); return { names, bytes: names.reduce((n, x) => n + S.get(x)[2], 0) };
  };

  /* A download. It takes the sections it was asked for that are not here yet, those that lie together in one request, three
     requests at a time, and puts each into the store as it comes: stopped at any moment, it has what it has. */
  const RUN = 3 << 20, AT_ONCE = 3;
  class Taking {
                                                                                                                                                                                                                                                                                                                                                                                             
    constructor(card     , choice     , on     ) { this.card = card; this.was = 0; (this       ).choice = choice; this.on = on || (() => {}); this.head = null; this.at = 0; this.names = []; this.left = new Set(); this.bytes = 0; this.got = 0; this.rate = 0; this.state = 'asked'; this.error = null; this.quit = null; this.src = null; this.seen = []; this.url = card.url; }
    say()       { this.on(this); }
    count(n        )       { this.got += n; const t = performance.now(); this.seen.push([t, this.got]); while (this.seen.length > 2 && t - this.seen[0][0] > 4000) this.seen.shift(); const a = this.seen[0]; this.rate = t - a[0] > 300 ? (this.got - a[1]) / (t - a[0]) * 1000 : 0; this.say(); }
    async go()                   {
      if (this.state === 'going' || this.state === 'done') return true; this.state = 'going'; this.error = null; this.seen = []; this.quit = new AbortController(); const stop = this.quit.signal; this.say(); let tries = 0;
      for (;;) try {
        const far = new AddressSource(this.card.id, this.url); far.quit = this.quit; this.src = far; this.head = await far.open(); this.at = far.at; const c = ST.choose(this.head, (this       ).choice), rec = await ST.get(this.card.id), S = new Map             (this.head.sections.map((s       ) => [s[0], s]));
        const have = rec && rec.card && rec.card.sum === this.card.sum ? rec.names : {}; if (rec && rec.card && rec.card.sum !== this.card.sum) await ST.remove(this.card.id);
        this.was = goneOf(this.card.id); await ST.put({ id: this.card.id, card: this.card, head: this.head, url: this.url }, []); this.names = c.names; this.bytes = c.bytes; this.left = new Set(c.names.filter((n        ) => have[n] === undefined)); this.got = 0; for (const n of c.names) if (!this.left.has(n)) this.got += S.get(n) [2]; this.say();
        const runs        = []; for (const s of this.head.sections) { if (!this.left.has(s[0])) continue; const r = runs[runs.length - 1]; if (r && !far.whole && r.b === s[1] && s[1] + s[2] - r.a <= RUN) { r.b = s[1] + s[2]; r.s.push(s); } else runs.push({ a: s[1], b: s[1] + s[2], s: [s] }); }
        const lane = async ()                => { for (;;) { const r = runs.shift(); if (!r) return; if (far.whole) { for (const s of r.s) { const b = await far.packed(s[0], stop); await this.keep([[s[0], b]]); this.count(b.length); } } else await this.fetchRun(r, stop); tries = 0; } };
        await Promise.all(Array.from({ length: far.whole ? 1 : AT_ONCE }, lane)); far.close = ()       => {}; this.state = 'done'; ST.keepSafe(); this.say(); return true;
      } catch (e     ) {
        if (stop.aborted) { this.state = 'paused'; this.rate = 0; this.say(); return false; }
        /* the line went: again, after a while and a longer while, from what is here */
        if (++tries > 5 || /answered 4|broken twice|full|Quota/i.test(String(e && e.message))) { this.state = 'stopped'; this.error = String((e && e.message) || e); this.rate = 0; this.say(); return false; }
        this.state = 'waiting'; this.rate = 0; this.say(); await new Promise((ok) => setTimeout(ok, 500 * 2 ** tries)); if (stop.aborted) { this.state = 'paused'; this.say(); return false; } this.state = 'going';
      }
    }
    /* a run of sections in one request, each checked and kept as its last byte comes */
    async fetchRun(run     , stop             )                {
      const r = await fetch(this.url, { headers: { Range: 'bytes=' + (this.at + run.a) + '-' + (this.at + run.b - 1) }, signal: stop }); if (r.status !== 206) throw new Error('The address answered ' + r.status + '.');
      const buf = new Uint8Array(run.b - run.a), R = r.body .getReader(); let n = 0, j = 0;
      for (;;) {
        const { done: end, value } = await R.read(); if (value) { buf.set(value.subarray(0, buf.length - n), n); n += value.length; this.count(value.length); }
        while (j < run.s.length && n >= run.s[j][1] + run.s[j][2] - run.a) { const s = run.s[j++]; let b = buf.slice(s[1] - run.a, s[1] + s[2] - run.a); if (FO.sum(b) !== s[3]) b = await this.src.packed(s[0], stop); await this.keep([[s[0], b]]); }
        if (end) break;
      }
      if (j < run.s.length) throw new Error('The line went.');
    }
    async keep(got                        )                { if (goneOf(this.card.id) !== this.was) return; await ST.put({ id: this.card.id }, got); for (const [n] of got) this.left.delete(n); }
    pause()       { if (this.quit && (this.state === 'going' || this.state === 'waiting')) this.quit.abort(); }
  }
  ST.taking = new Map                ();
  ST.take = (card     , choice     , on     )         => { let t = ST.taking.get(card.id); if (t && (t.state === 'going' || t.state === 'waiting')) return t; t = new Taking(card, choice, on); ST.taking.set(card.id, t); t.go(); return t; };

  /* ---- putting one together ---------------------------------------------------------------------------------------------- */
  /* The sections a source has at hand as one file again: all of a battle, or as much of it as was taken. */
  ST.file = async (src     , names           )                => {
    const head = await src.open(), want = head.sections.filter((s       ) => (names ? names.includes(s[0]) : src.here ? src.here(s[0]) : src.can(s[0]))), list        = []; let at = 0;
    const rank = (n        )         => { const c = n[0], i = +n.slice(1); return c === 'o' ? -1 : c === 'p' ? i * 2 : c === 'k' ? i * 2 + 1 : c === 'm' ? 1e6 + i * 2 : c === 'n' ? 1e6 + i * 2 + 1 : 3e6; };
    want.sort((a       , b       ) => rank(a[0]) - rank(b[0])); for (const s of want) { const z = await src.packed(s[0]); list.push(z); s[4] = at; at += z.length; }
    const h = { ...head, sections: want.map((s       ) => [s[0], s[4], s[2], s[3]]), bytes: at }; for (const s of want) s.length = 4;
    const j = await FO.pack(new TextEncoder().encode(JSON.stringify(h))), top = new Uint8Array(8 + j.length); top.set(new TextEncoder().encode(FO.magic), 0); new DataView(top.buffer).setUint32(4, j.length, true); top.set(j, 8);
    return new Blob([top, ...list], { type: 'application/octet-stream' });
  };
  /* A battle's card from its head: the shelf's (scripts/fight-ahead.cjs), one that came as a file, one fought here. */
  ST.cardOf = (head     , id        )      => {
    const kinds      = { p: 0, k: 0, m: 0, n: 0, o: 0, z: 0 }; for (const s of head.sections) kinds[s[0][0]] += s[2]; const P = head.pulse || { shots: [], hurt: [[], []] };
    const S = head.settings || {};
    return { id, title: head.title || 'A battle', line: head.line || '', about: head.about || '', men: head.men, sides: head.sides, left: head.left, names: head.names, vehicles: head.vehicles, seconds: head.seconds, map: head.map, ground: S.environment || null, mode: S.mode || null, hour: S.timeOfDay || null, weather: S.weather || null, factions: S.factions || null, seed: head.seed, edition: head.edition, bytes: head.bytes || kinds.p + kinds.k + kinds.m + kinds.n + kinds.o + kinds.z, picture: kinds.p + kinds.k, minds: kinds.m + kinds.n, rest: kinds.o + kinds.z,
      shots: P.shots, hurt: P.hurt, rounds: head.shots, marks: (head.marks || []).length, result: head.result, fought: head.fought, sum: head.digest ? FO.sum(new TextEncoder().encode(JSON.stringify([head.digest, head.steps, head.sections.length, head.shots]))) : null };
  };
  /* a file put into the store whole */
  ST.keepFile = async (f     , on                         )               => {
    const src = new FileSource(f), head = await src.open(), card = ST.cardOf(head, src.id), was = goneOf(src.id); let n = 0;
    for (const s of head.sections) { if (goneOf(src.id) !== was) return null; await ST.put({ id: src.id, card, head }, [[s[0], await src.packed(s[0])]]); n += s[2]; if (on) on(n / (head.bytes || 1)); } return ST.get(src.id);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
