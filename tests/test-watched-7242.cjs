/* Watched 7.242 — the guard on "the page never changes the battle" put back on.

   test-engine-60-parity.cjs fights the battles headless and again with the page's files loaded, and holds the two to the
   bit. On 7.233 to 7.241 it stopped at its own inventory, before any battle was compared: the page and the battle had
   grown past its reviewed lists. These are its two quick halves, shape and direction, with no battle fought twice:

     1. its reviewed lists are what its scans find, so its page runs load every page file that touches the battle;
     2. the battle's cry (cry.js, The wheat 7.30.2) reaches the ear as the battle's own sound of a scream would, with
        nothing of the page loaded, and a harder push is a louder cry. The page's cry, which the old check waited for,
        is not there headless at all. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const base=GAME+'/';
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}

test('The parity test\'s reviewed lists are what its scans find: every page file that touches the battle is fought with',()=>{
 const r=cp.spawnSync(process.execPath,[require('node:path').join(__dirname,'test-engine-60-parity.cjs')],{cwd:GAME,encoding:'utf8',env:{...process.env,ONLY:'^Every page file'}});
 assert.equal(r.status,0,'the inventory failed:\n'+(r.stdout||'')+(r.stderr||''));
 const m=/(\d+) page files put (\d+) methods on the battle and (\d+) read it through the tap.*?(\d+) battle files read the page/.exec(r.stdout);
 assert(m,'the inventory did not report: '+r.stdout);
 /* the boots (soundscape.js, among whatever else it reads: Clicks 7.246 added a reload's moves) and the calls for help
    (voices-out.js; from One way 7.247, as watches at the battle's outlet) are in it */
 const src=fs.readFileSync(base+'../tests/test-engine-60-parity.cjs','utf8');
 assert(/'soundscape\.js':\[[^\]]*'afterStep'/.test(src)&&/'voices-out\.js':\[[^\]]*'(watch:)?cryCall','(watch:)?cryTell'/.test(src),'the reviewed lists lack the boots or the calls');
 /* ...and the page runs make the page's frame call that has the boots listened for */
 assert(/globalThis\.updateVehicleAudio\(\)/.test(src),'the page runs never ask for the world\'s sound, so the boots reader hears nothing');
 console.log('  '+m[1]+' page files put '+m[2]+' methods on the battle, '+m[3]+' read it through the tap, '+m[4]+' battle files read the page');
});

test('Headless, the battle\'s cry reaches the ear as its own sound of a scream, and the page\'s cry is not there at all',()=>{
 const scripts=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]);
 for(const f of scripts.slice(0,scripts.indexOf('portraits.js')))require(base+f);
 const S=CinderSim.Simulation;
 assert.equal(S.cryModel.on,true,'the cry is the battle\'s in every battle');
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(5);s.setAutoplay(true);
 assert.equal(typeof s.cryOut,'undefined','headless there is no page cry to wait for');
 const got=[];s.onSound=(t,p)=>got.push([t,p]);
 const u=s.units.find(x=>x.alive&&!x.vehicle);
 const vol={};
 for(const kind of ['scream','gasp','moan'])for(const push of [.4,.9]){
  got.length=0;s.cryRaise(u,{kind,L1:90,push,len:.8,drive:1});
  const c=got.filter(g=>g[0]==='scream');
  assert.equal(c.length,1,'the battle\'s '+kind+' did not reach the ear once');
  const p=c[0][1];vol[kind+push]=p.volume;
  /* (Cut off 7.347) and marked as his, for the page to stop it when he can no longer make it */
  got.length=0;s.sound('scream',{x:u.x,y:u.y,indoor:s.indoors(u),voice:p.voice,rate:p.rate,volume:p.volume,by:u.id});
  const q=got[0][1];
  assert.deepEqual(Object.keys(p).sort(),Object.keys(q).sort());
  for(const k in p)assert(Object.is(p[k],q[k]),'the '+kind+'\'s '+k+' is not the scream\'s: '+p[k]+' against '+q[k]);
 }
 for(const kind of ['scream','gasp','moan'])assert(vol[kind+.9]>vol[kind+.4],'a harder push is not a louder '+kind);
 console.log('  scream '+vol['scream0.4'].toFixed(2)+' -> '+vol['scream0.9'].toFixed(2)+', gasp '+vol['gasp0.4'].toFixed(2)+' -> '+vol['gasp0.9'].toFixed(2)+
  ', moan '+vol['moan0.4'].toFixed(2)+' -> '+vol['moan0.9'].toFixed(2)+' (volume, push 0.4 -> 0.9)');
});

console.log(n+' Watched 7.242 checks passed');
