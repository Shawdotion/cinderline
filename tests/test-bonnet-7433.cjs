/* Under the bonnet 7.43.3: the performance card (stats.js), run in node against a stub page and a stub battle whose step
   runs the step frame's hooks as step-frame.js does.

   Shape and direction: that loading the card changes nothing (no timer is put in until it opens); that with it open the
   battle steps to exactly what it would without it; that it counts what happened (steps, pictures, hooks); that a window
   holding no pictures is kept open rather than read as nothing; and that shut, it counts nothing more.
   node tests/test-bonnet-7433.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
let n = 0; const test = (name, f) => { f(); console.log('ok   ' + name); n++; };

/* a page of stub elements: enough for the card to build, place and fill itself */
function el(id) {
  const kids = new Map();
  return { id, style: {}, hidden: false, innerHTML: '', textContent: '', title: '',
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    appendChild() {}, addEventListener() {}, getAttribute: () => null,
    getBoundingClientRect: () => ({ left: 600, bottom: 30 }),
    querySelector: (q) => q === '#statsGraph' ? null : (kids.get(q) || (kids.set(q, el(q)), kids.get(q))) };
}
function world() {
  let clock = 1000, interval = null;
  const ids = { state: el('state'), perf: el('perf') };
  const ctx = {
    performance: { now: () => clock }, navigator: { hardwareConcurrency: 8 }, innerWidth: 1440,
    setInterval: (f) => (interval = f, 1), clearInterval: () => { interval = null; }, setTimeout: () => 0,
    addEventListener() {},
    document: { readyState: 'complete', head: el('head'), body: el('body'), getElementById: (i) => ids[i] || null,
      createElement: (t) => el(t), getElementsByTagName: () => [], addEventListener() {} },
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  /* the battle: a step that runs its hooks round its own work, and a picture that takes a little time */
  vm.runInContext(`
    const FRAME={start:[],end:[]};
    class Simulation{constructor(){this.tick=0;this.units=[{alive:true,team:0},{alive:true,team:1},{alive:false,team:1}];this.x=0;}
      step(dt){for(const h of FRAME.start)h.fn.call(this,dt);this.tick++;this.x+=Math.sin(this.tick)*dt;for(const h of FRAME.end)h.fn.call(this,dt);}}
    Simulation.stepFrame=FRAME;
    FRAME.start.push({name:'menIndex',fn:function(){this.x+=1e-6;}});
    FRAME.end.push({name:'engine',fn:function(){}});
    var CinderSim={Simulation};
    var CinderEngine={profile:()=>[]};
    var sim=new Simulation(),paused=false,speed=1,simRate=1,simKept=1,simMs=0,frameMs=16;
    function render(){}
  `, ctx);
  vm.runInContext(fs.readFileSync(GAME + '/stats.js', 'utf8'), ctx);
  return { ctx, run: (s) => vm.runInContext(s, ctx), tick: (ms) => { clock += ms; }, sample: () => interval && interval() };
}

test('Loading the card puts no timer in: the step and the picture are the game\'s own', () => {
  const w = world();
  assert.equal(w.run('CinderSim.Simulation.prototype.step.__stats'), undefined);
  assert.equal(w.run('render.__stats'), undefined);
  assert.equal(w.run('CinderSim.Simulation.stepFrame.start[0].fn.__stats'), undefined);
  assert.equal(w.run('CinderStats.open()'), false);
});

test('Open, the battle steps to exactly what it does without the card', () => {
  const plain = world(), open = world();
  open.run('CinderStats.toggle(true,true)');
  assert.equal(open.run('CinderSim.Simulation.prototype.step.__stats'), true);
  for (const w of [plain, open]) for (let i = 0; i < 300; i++) w.run('sim.step(1/60)');
  assert.equal(open.run('sim.tick'), plain.run('sim.tick'));
  assert.equal(open.run('sim.x'), plain.run('sim.x'));
});

test('It counts the steps, the pictures and the hooks; a window with no pictures stays open', () => {
  const w = world();
  w.run('CinderStats.toggle(true,true)');
  w.tick(700); w.sample();
  const first = w.run('CinderStats.read()');
  for (let f = 0; f < 6; f++) { w.run('sim.step(1/60);sim.step(1/60)'); w.tick(16); w.run('render()'); }
  w.tick(200); w.sample();
  const s = w.run('CinderStats.read()');
  assert.notEqual(s, first, 'a window with six pictures closes');
  assert.equal(s.stepsInWindow, 12);
  assert.ok(Math.abs(s.stepsPerFrame - 2) < 1e-9, 'two steps a picture');
  assert.ok(s.hooks.some((h) => h.name === 'start · menIndex' && h.calls === 12));
  assert.equal(s.battle.alive, 2); assert.equal(s.battle.men, 3);
  w.tick(600); w.sample();
  assert.equal(w.run('CinderStats.read()'), s, 'no pictures in 0.6 s: the window is kept open, not read as nothing');
});

test('Shut, it passes straight through and counts nothing more', () => {
  const w = world();
  w.run('CinderStats.toggle(true,false)'); w.run('CinderStats.toggle(false)');
  assert.equal(w.run('CinderStats.open()'), false);
  const before = w.run('sim.tick');
  w.run('for(let i=0;i<10;i++)sim.step(1/60)');
  assert.equal(w.run('sim.tick'), before + 10);
  w.run('CinderStats.toggle(true,false)');
  w.tick(3100); w.sample();
  assert.equal(w.run('CinderStats.read()').stepsInWindow, 0, 'steps taken while shut are not counted');
});

test('index.html loads stats.js, after the files whose numbers it reads', () => {
  const h = fs.readFileSync(GAME + '/index.html', 'utf8');
  const at = (f) => h.indexOf('src="' + f + '"');
  assert.ok(at('stats.js') > 0 && at('stats.js') > at('game.js') && at('stats.js') > at('engine.js'));
});
console.log(n + ' of 5 passed');
