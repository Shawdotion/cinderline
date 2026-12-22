/* Lit red 7.396: the button that lights the player's own men red, seen through everything. Shape and direction: who is
   lit (the side he holds, and while he watches the side he held last; not the dead, not the infected, never the other
   side), the button's picture, and the red laid over the finished picture (after the real light's grade, which at night
   would take the red out of it). The drawing itself is the page's; its frames are in showcase/FINDINGS.md. Seconds.
   node tests/test-litred-7396.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert');
/* the battle, and the page's renderer against a WebGL that draws nothing and counts everything (gl-stub.cjs) */
const log=console.log;console.log=()=>{};
const R=require('./gl-stub.cjs').load(GAME+'/',{draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
console.log=log;
const S=CinderSim.Simulation,GL=R.GL;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const village=seed=>{S.settings={mode:'battle',mapSize:240,environment:'summer',timeOfDay:'day',weather:'CLEAR',fires:'off'};
 const s=new S(seed);s.setAutoplay(true);return s;};
const men=(s,t)=>s.units.filter(u=>u.team===t&&!u.vehicle&&!u.zombie&&!u.civilian);

test('the switch: off until pressed, the button figure\'s red, a man far off still a mark',()=>{
 const M=S.litRedModel;
 assert(M&&M.on===false,'off by default');
 assert.strictEqual(M.colour,'#ed1c24');
 assert(M.alpha>0&&M.alpha<=1&&M.minPx>=1,'alpha '+M.alpha+', least width '+M.minPx+' px');
});

test('who is lit: the side held (blue while he watches), alive or down, never the other side, the dead or the infected',()=>{
 const s=village(7);
 const blue=men(s,0),red=men(s,1);
 assert(blue.length&&red.length,'both sides in the village');
 assert(blue.every(u=>S.litRedOf(s,u)),'watching: blue, the side held by default, lit');
 assert(red.every(u=>!S.litRedOf(s,u)),'watching: red not lit');
 const d=blue[0];d.alive=false;d.dead=true;assert(!S.litRedOf(s,d),'a dead man is not lit');
 const w=blue[1];w.alive=false;w.dead=false;assert(S.litRedOf(s,w),'a man down and not dead is still lit');
 assert(!S.litRedOf(s,Object.assign({},blue[2],{zombie:true})),'one of the infected is not lit');
 assert(!S.litRedOf(s,null),'no man, nothing lit');
 /* holding red: red lit, blue not; holding both: both; while he watches again, the side he held last */
 s.setAutoplay(false);s.held=[false,true];
 assert(red.every(u=>S.litRedOf(s,u))&&blue.slice(2).every(u=>!S.litRedOf(s,u)),'holding red: red lit, blue not');
 s.held=[true,true];
 assert(S.litRedOf(s,red[0])&&S.litRedOf(s,blue[2]),'holding both: both lit');
 s.setAutoplay(true);s.held=[false,true];
 assert(S.litRedOf(s,red[0])&&!S.litRedOf(s,blue[2]),'watching after holding red: red lit');
});

test('the picture only: a battle with the switch on is the battle with it off',()=>{
 const run=on=>{S.litRedModel.on=on;const s=village(3);while(s.time<20&&!s.result)s.step(1/30);
  return s.units.map(u=>[u.id,u.x.toFixed(4),u.y.toFixed(4),u.alive]).join(';');};
 const a=run(false),b=run(true);S.litRedModel.on=false;
 assert.strictEqual(a,b,'the men where they were, alive or not, either way');
});

test('drawn: on, every man of the side held who is drawn adds his red parts, the other side none; off, nothing',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
  environment:'woodland',mode:'skirmish',mapSize:240,squads:4,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(3);s.setAutoplay(true);R.use(s);
 for(let i=0;i<30;i++)R.step();
 const alive=t=>men(s,t).filter(u=>!u.dead).length;
 S.litRedModel.on=false;R.frame();
 assert.deepStrictEqual(GL.stats.lit,{men:0,parts:0},'off: nothing copied, nothing drawn');
 S.litRedModel.on=true;R.frame();
 const blue=GL.stats.lit;
 assert(blue.men>0&&blue.men<=alive(0),'watching: '+blue.men+' lit of '+alive(0)+' blue');
 assert(blue.parts>=blue.men*10,'each man his body, his head and what he carries: '+(blue.parts/blue.men).toFixed(1)+' parts a man');
 s.setAutoplay(false);s.held=[false,true];R.frame();
 const red=GL.stats.lit;
 assert(red.men>0&&red.men<=alive(1),'holding red: '+red.men+' lit of '+alive(1)+' red');
 s.held=[true,true];R.frame();
 assert.strictEqual(GL.stats.lit.men,blue.men+red.men,'holding both: both sides\' men, each once');
 S.litRedModel.on=false;R.frame();
 assert.deepStrictEqual(GL.stats.lit,{men:0,parts:0},'off again');
});

test('the button: its picture in the assets, its place the top bar, where closing the view tools cannot take it',()=>{
 const png=fs.readFileSync(path.join(GAME,'assets','icons','lit-red.png'));
 assert.strictEqual(png.subarray(1,4).toString(),'PNG','a PNG');
 assert(png.readUInt32BE(16)>=24&&png.readUInt32BE(20)>=24,'a picture a button can carry: '+png.readUInt32BE(16)+' x '+png.readUInt32BE(20));
 assert(/#uiTop \.ui-globals[\s\S]*bar\.prepend\(b\)/.test(fs.readFileSync(path.join(GAME,'lit-red.js'),'utf8')),'put in the top bar');
});

test('the red over the finished picture: after the real light\'s grade and the smoke, before nothing else',()=>{
 const src=fs.readFileSync(path.join(GAME,'gl-world.js'),'utf8');
 const fin=src.indexOf('if(post)postFinish();else if(vol)GL.volume.end();'),lit=src.indexOf('litDraw();',fin);
 assert(fin>0&&lit>fin&&lit-fin<400,'litDraw right after the picture is finished');
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
