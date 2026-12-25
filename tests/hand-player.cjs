/* A simulated player at the hands (hand-play.ts): what a person at a mouse, or a touchpad and two keys, can and cannot do, so that
   whether a man in the player's hands can pick up, turn and juggle small things is measured and not hoped.

   He has nothing the player has not: he sends the pointer's counts, whole ones, every 8 thousandths of a second, and two buttons;
   he sees where things were a tenth of a second and more ago; and his own hand is as unsteady as people's are:
     a flick        a minimum-jerk stroke (Flash and Hogan 1985), its length out by cv of itself and its way by dir (Gordon, Ghilardi and
                    Ghez 1994: fast aimed strokes scatter some 7 to 12 in a hundred along their way and 3 to 5 degrees across it)
     a moment       out by tim (tapping to a beat scatters 10 to 30 thousandths: Repp 2005; the practised at the low end)
     what he sees   see late (a glance's correction takes 100 to 200 thousandths)
   The hands he has: novice, used (an evening's practice), good, and one with no scatter at all, to tell a fault of the game's from a
   fault of his. */
'use strict';
const HANDS = {
  sure: { cv: 0, dir: 0, tim: 0, see: 0.05, off: 0 },
  good: { cv: 0.07, dir: 3.5, tim: 0.014, see: 0.12, off: 0 },
  used: { cv: 0.1, dir: 5, tim: 0.022, see: 0.15, off: 0 },
  novice: { cv: 0.16, dir: 8, tim: 0.04, see: 0.2, off: 0 },
};
function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mj = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (10 + x * (-15 + 6 * x));

class Player {
  /* o: { S, sim, u, hold (keeps the man standing), hand (a name of HANDS, or its figures), seed, eye (m over the ground), dt (the battle's step), every (s
     between two words of the pointer) } */
  constructor(o) {
    Object.assign(this, { yaw: 0, pitch: 0, dt: 1 / 60, eye: 1.62, every: 0.008 }, o);
    this.h = typeof o.hand === 'string' ? HANDS[o.hand] : o.hand || HANDS.sure;
    this.r = rand(o.seed || 1); this.strokes = []; this.ev = []; this.carry = [0, 0]; this.seen = []; this.last = [0, 0]; this.each = []; this.down = { L: false, R: false };
    this.L = this.sim.handPlay(this.u); this.look();
  }
  gauss() { const a = Math.max(1e-12, this.r()), b = this.r(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }
  get t() { return this.sim.time; }
  /* his look put somewhere (a player turns it with the pointer when he holds nothing; here it is put there) */
  look(yaw, pitch) { if (yaw != null) { this.yaw = yaw; this.pitch = pitch; } }
  /* he looks at a place: his look as he stands turned until, bent as he is, his eye is on it */
  lookAt(p) {
    for (let i = 0; i < 60; i++) {
      const V = this.view(), a = Math.atan2(p[1] - V.y, p[0] - V.x), b = Math.atan2(p[2] - V.z, Math.hypot(p[0] - V.x, p[1] - V.y)); let da = a - V.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      this.look(this.yaw + 0.5 * da, Math.max(-1.35, Math.min(1.2, this.pitch + 0.5 * (b - V.pitch)))); if (Math.abs(da) + Math.abs(b - V.pitch) < 1e-4) break;
    }
  }
  upright() { const u = this.u, g = this.sim.heightAt(u.x, u.y); return { x: u.x, y: u.y, z: g + this.eye }; }
  /* his eye and look as he is bent (the picture's: hand-play.ts handPlayEye) */
  view() { return this.sim.handPlayEye(this.u, Object.assign(this.upright(), { yaw: this.yaw, pitch: this.pitch })); }
  eyeNow() { const V = this.view(); return [V.x, V.y, V.z]; }
  /* a stroke of the pointer: dx, dy counts over T seconds, its middle (its quickest) at t; as he means it, and as his hand does it */
  stroke(t, dx, dy, T, sure) { const h = this.h, k = sure ? 1 : 1 + h.cv * this.gauss(), a = sure ? 0 : h.dir * Math.PI / 180 * this.gauss(), c = Math.cos(a), s = Math.sin(a), m = sure ? t : t + h.tim * 0.5 * this.gauss(); this.strokes.push({ t0: m - T / 2, T, dx: k * (c * dx - s * dy), dy: k * (s * dx + c * dy) }); }
  /* a button (or a key) down or up, meant for t */
  press(side, down, t) { const w = this.h.tim * this.gauss(); this.ev.push({ side, down, t: Math.max(this.t + 1e-4, (t == null ? this.t : t) + w) }); this.ev.sort((a, b) => a.t - b.t); }
  click(side, t) { t = t == null ? this.t + 0.02 : t; this.press(side, true, t); this.press(side, false, t + 0.09); }
  /* where things were when he saw them */
  sight() { const s = this.t - this.h.see; let b = this.seen[0]; for (const q of this.seen) if (q.t <= s) b = q; return b; }
  /* one step of the battle, with what he does in it */
  tick() {
    const { sim, u, dt } = this, t0 = this.t, E = this.upright();
    this.hold(); sim.handsView(u, Object.assign(E, { yaw: this.yaw, pitch: this.pitch }));
    { const V = this.view(); sim.handPlayLook(u, [V.x, V.y, V.z], V.yaw, V.pitch); }
    for (const f of this.each) f(this);
    for (const e of this.does(t0, t0 + dt)) {
      if (e.k === 'press') { sim.handPlayPress(u, e.side, e.down, e.t); continue; }
      const l = sim.handPlayMove(u, e.dx, e.dy, e.t), k = 0.0021; this.yaw += l[0] * k; this.pitch = Math.max(-1.35, Math.min(1.2, this.pitch - l[1] * k));
    }
    sim.step(dt); this.watch();
  }
  /* what his hand sends from one moment to another, in order: whole counts each 8 thousandths of a second (every), and the buttons that change */
  does(t0, t1) {
    const S = [], w = this.every; if (this.sent == null || this.sent < t0 - 0.5) this.sent = t0;
    for (; this.sent + w <= t1 + 1e-9; this.sent += w) {
      const t = this.sent + w; let x = 0, y = 0; for (const q of this.strokes) { const k = mj((t - q.t0) / q.T) - mj((t - w - q.t0) / q.T); x += q.dx * k; y += q.dy * k; }
      this.carry[0] += x; this.carry[1] += y; const dx = Math.round(this.carry[0]), dy = Math.round(this.carry[1]); this.carry[0] -= dx; this.carry[1] -= dy; if (dx || dy) S.push({ k: 'move', t, dx, dy });
    }
    for (const e of this.ev) if (e.t <= t1 && this.down[e.side] !== e.down) { this.down[e.side] = e.down; S.push(Object.assign({ k: 'press' }, e)); }
    this.ev = this.ev.filter(e => e.t > t1); this.strokes = this.strokes.filter(q => q.t0 + q.T > t0 - 0.01); return S.sort((a, b) => a.t - b.t);
  }
  /* how fast he goes over the ground himself: what he sees come to him, he sees against his own going */
  going() { const a = this.was, b = this.is; return a && b && b[2] > a[2] ? [(b[0] - a[0]) / (b[2] - a[2]), (b[1] - a[1]) / (b[2] - a[2])] : [0, 0]; }
  /* what he sees, kept (sight gives it back late) */
  watch() { if (!this.is || this.sim.time > this.is[2]) { this.was = this.is; this.is = [this.u.x, this.u.y, this.sim.time]; } const T = {}; for (const t of this.sim.things || []) T[t.id] = { p: [t.px, t.py, t.pz], v: [t.vx, t.vy, t.vz], held: !!t.held }; this.seen.push({ t: this.sim.time, T }); if (this.seen.length > 40) this.seen.shift(); }
  /* Juggling the things his hands have, hand to hand (one, two or three of them), for secs. One rule, the one every juggler is taught: when a
     thing is coming down to a hand that is full, throw what is in it, just before. What he knows of what is coming is where he saw it, late, and
     how things fall. o: { flick (counts of a stroke), lean (degrees in toward the other hand), T (s a stroke takes), vac (s his hand is empty
     before the next comes) } -> { catches, throws, time, end } */
  juggle(secs, o) { const J = this.juggling(secs, o); let r = J.next(); while (!r.done) { this.tick(); r = J.next(); } return r.value; }
  /* the same a step at a time, for whoever moves the battle himself (the page does) */
  *juggling(secs, o) {
    const P = Object.assign({ flick: 300, lean: 20, T: 0.17, vac: 0.3, first: 'R' }, o), { L, sim, u } = this, g = 9.81, t1 = this.t + secs, plan = { L: null, R: null }, press = { L: null, R: null };
    const other = s => s === 'L' ? 'R' : 'L', mine = new Set(); for (const s of 'LR') { const X = L[s].X; if (X.t) mine.add(X.t.id); if (X.tuck) mine.add(X.tuck.t.id); }
    const n = mine.size, n0 = L.log.length; let nextFree = this.t, end = 'time', began = this.t, lastThrow = P.first === 'R' ? 'L' : 'R', idle = this.t;
    /* the pointer's way back down, after a stroke, before the next: straight down (one hand's lean and the other's make each other good), all of it
       if the same hand threw twice */
    const back = (t, dx, dy, till) => this.stroke(t + P.T / 2 + (till - t - P.T) / 2, n > 1 ? 0 : -dx, -dy, Math.max(0.12, till - t - P.T), true);
    const throwNow = (s, t) => { const a = P.lean * Math.PI / 180 * (s === 'R' ? -1 : 1), dx = P.flick * Math.sin(a), dy = -P.flick * Math.cos(a); if (!this.down[s] && press[s] == null) this.press(s, true, t - 0.17); press[s] = null; this.stroke(t, dx, dy, P.T); back(t, dx, dy, t + 0.42); this.press(s, false, t); plan[s] = t; nextFree = t + 0.3; lastThrow = s; };
    while (this.t < t1) {
      const now = this.t, V = this.sight(), E = this.upright(), W = this.going(), zc = E.z - 0.33, in1 = { L: null, R: null }, age = V ? now - V.t : 0;
      let lost = false;
      for (const id of mine) {
        const q = V && V.T[id]; if (!q || q.held || 'LR'.split('').some(s => L[s].X.t && L[s].X.t.id === id || L[s].X.tuck && L[s].X.tuck.t.id === id)) continue;   // what he feels in his hand he does not look for
        if (q.p[2] < E.z - 0.75) { lost = true; continue; }
        /* when it comes down to his hands' height, and on which side of him */
        const T = (q.v[2] + Math.sqrt(Math.max(0, q.v[2] * q.v[2] + 2 * g * (q.p[2] - zc)))) / g, c = Math.cos(this.yaw), s = Math.sin(this.yaw), y = -s * (q.p[0] + (q.v[0] - W[0]) * T - E.x) + c * (q.p[1] + (q.v[1] - W[1]) * T - E.y), side = y < 0 ? 'L' : 'R', ta = V.t + T;
        if (ta > now - 0.05 && (!in1[side] || ta < in1[side])) in1[side] = ta;
      }
      if (lost) { end = 'dropped'; break; }
      for (const s of 'LR') {
        const X = L[s].X, full = !!X.t && plan[s] == null;
        if (plan[s] != null && now > plan[s] + 0.12) plan[s] = null;
        /* full, and one coming: throw it, just before; empty, and one coming: the button down for it */
        if (full && in1[s] && in1[s] - now < P.vac + 0.13 && now + 0.09 >= nextFree - 0.05) throwNow(s, Math.max(now + 0.09, in1[s] - P.vac, nextFree));
        if (!X.t && plan[s] == null && in1[s] && !this.down[s] && press[s] == null && in1[s] - now < 0.3) { press[s] = in1[s] - 0.15; this.press(s, true, press[s]); }
        if (this.down[s]) press[s] = null;
      }
      /* nothing in the air: begin (again), from the hand that has more, or that did not throw last */
      if (!in1.L && !in1.R && plan.L == null && plan.R == null) { if (now - idle > 0.35) { const a = L.R.X.tuck ? 'R' : L.L.X.tuck ? 'L' : n === 1 ? (L.L.X.t ? 'L' : 'R') : other(lastThrow); if (L[a].X.t) throwNow(a, now + 0.2); idle = now; } } else idle = now;
      yield;
    }
    const A = L.log.slice(n0); return { n, catches: A.filter(q => q.what === 'caught').length, throws: A.filter(q => q.what === 'thrown').length, time: this.t - began, end, log: A };
  }
  /* A thing picked up from where it lies, as a player does it: he looks at it (at its handle, if it has one), presses that hand's button, and waits for his
     hand to have it. A hand that has something already puts that in its heel first. -> how he has it, or null */
  pick(side, t, o) {
    const X = this.L[side].X, h = t.hilt, R = t.R, m = h ? [(h.a[0] + h.b[0]) / 2, (h.a[1] + h.b[1]) / 2, (h.a[2] + h.b[2]) / 2] : [0, 0, 0], has = () => X.t === t || !!(X.tuck && X.tuck.t === t); o = o || {};
    this.lookAt([t.px + R[0] * m[0] + R[1] * m[1] + R[2] * m[2], t.py + R[3] * m[0] + R[4] * m[1] + R[5] * m[2], t.pz + R[6] * m[0] + R[7] * m[1] + R[8] * m[2] + (o.dz || 0)]); this.run(0.2);
    const k = this.L.mark, seen = k && k.t === t ? k.what : null; this.click(side); if (!this.run(2, has)) return null; this.run(o.then == null ? 0.45 : o.then); return has() ? { kind: X.t === t ? X.kind : 'tucked', seen } : null;
  }
  run(s, until) { const e = this.t + s; while (this.t < e - 1e-6) { this.tick(); if (until && until()) return true; } return false; }
}
if (typeof module !== 'undefined') module.exports = { Player, HANDS, mj }; else window.HandPlayer = { Player, HANDS, mj };
