/* The free camera 7.0.2: shapes and directions. free-cam.js is run in a stub page (no GL): it comes away from the map and
   from a man's eyes, its speed is its height, it never goes under the ground, its lens stays a camera's, and it goes back
   to the eye it came from. gl-world.js's side is read from the source: how near and how far is drawn set before it looks (it
   builds its picture from them), the free eye before a man's, and an eye asked for while it flies kept to go back to.
   node tests/test-freecam-702.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base=GAME+'/';
const tests=[];const test=(n,f)=>tests.push([n,f]);

/* a stub page: enough document for the strip and the button, the map's globals, and an eye that records what is asked */
function page(){
 const handlers={};let now=1000;
 const el=()=>({style:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},append(){},isConnected:false,innerHTML:'',textContent:''});
 const POV={on:false,target:null,mode:'eyes',eye:{x:0,y:0,z:0},yaw:0,pitch:0,fovY:1,F:[1,0,0],control:false,
  free:{on:false,x:0,y:0,z:0,yaw:0,pitch:0,fovY:.9,fx:0,fy:0,back:null,step:null},ground:(x,y)=>x*.01};
 const GL={pov:POV,active:true,available:true,setActive(){},
  setPOV(t,m){if(POV.free.on){POV.free.back=t?{target:t,mode:m||'eyes'}:null;return !!t;}POV.target=t||null;POV.mode=m||'eyes';POV.on=!!t;return !!t;}};
 const man={id:7,x:60,y:40,alive:true},sim={map:{w:200,h:120},operationSeed:4244,units:[man],vehicles:[],scenario:'skirmish'};
 const ctx={GL,man,handlers,
  document:{createElement:el,head:{append(){}},body:{append(){},classList:{add(){},remove(){},toggle(){},contains:()=>false},className:''},
   querySelector:()=>null,getElementById:()=>null,readyState:'complete',addEventListener(){}},
  addEventListener:(t,f)=>(handlers[t]=handlers[t]||[]).push(f),setInterval:()=>0,setTimeout:()=>0,
  performance:{now:()=>now},advance(ms){now+=ms;},
  CinderGL:GL,CinderSim:{Simulation:{settings:{}}},sim,W:1280,H:720,paused:false,canvas:{},
  unproject:(x,y)=>({x:100+(x-640)*.05,y:60+(y-353)*.05}),scale:()=>8,Math,console};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(base+'free-cam.js','utf8'),ctx,{filename:'free-cam.js'});
 const send=(type,code,key)=>{for(const f of handlers[type]||[])f({code,key,target:{},repeat:false,preventDefault(){},stopImmediatePropagation(){}});};
 const fly=(secs)=>{for(let i=0;i<secs*60;i++){ctx.advance(1000/60);POV.free.step(ctx.performance.now());}};
 return {ctx,POV,F:POV.free,send,fly};
}

test('1 the page loads it after the renderer and before a man\'s eyes, so its keys are heard first',()=>{
 const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const at=f=>order.indexOf(f);
 assert.ok(at('gl-world.js')>=0&&at('gl-world.js')<at('free-cam.js')&&at('free-cam.js')<at('pov.js'),'gl-world.js, free-cam.js, pov.js');
 const src=fs.readFileSync(base+'gl-world.js','utf8');
 assert.match(src,/function camera\(\)\{\s*(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s*)?POV\.near=POV\.free\.on&&POV\.free\.near\|\|[^\n]*POV\.far=POV\.free\.on&&POV\.free\.far\|\|[^\n]*\n\s*if\(POV\.free\.on&&povFreeCamera\(\)\)return;\s*if\(POV\.target&&povCamera\(\)\)return;/,'its own near and far, then the free eye, and only then a man\'s');
 assert.match(src,/if\(POV\.free\.on\)\{POV\.free\.back=target\?/,'an eye asked for while it flies is kept to go back to');
});

test('2 from the map: back and above the middle of it, looking down the way the screen looks',()=>{
 const {POV,F,send}=page();
 send('keydown','Backslash','\\');
 assert.ok(F.on,'on');
 assert.ok(F.pitch<-.3&&F.pitch>-1,'looking down: '+F.pitch.toFixed(2));
 const up=F.z-POV.ground(F.x,F.y);
 assert.ok(up>10&&up<400,'well above the ground: '+up.toFixed(1)+' m');
 send('keydown','Escape','Escape');
 assert.ok(!F.on&&!POV.target,'ESC goes back to the map');
});

test('3 its speed is its height: a walk at a man\'s eye, a fast car fifty metres up, four times with SHIFT',()=>{
 const {POV,F,send,fly}=page();
 send('keydown','Backslash','\\');
 const at=(z,shift)=>{F.x=100;F.y=60;F.z=POV.ground(100,60)+z;F.pitch=0;F.vx=F.vy=F.vz=0;
  send('keydown','KeyW','w');if(shift)send('keydown','ShiftLeft','Shift');fly(.03);F.z=POV.ground(F.x,F.y)+z;fly(1.2);
  const v=F.speed;send('keyup','KeyW','w');send('keyup','ShiftLeft','Shift');return v;};
 const walk=at(1.7),high=at(50),fast=at(50,true);
 assert.ok(walk>1.2&&walk<2,'at 1.7 m about a walk: '+walk.toFixed(2)+' m/s');
 assert.ok(high>25&&high<50,'at 50 m a fast car: '+high.toFixed(1)+' m/s');
 assert.ok(Math.abs(fast/high-4)<.5,'SHIFT four times: '+(fast/high).toFixed(2));
 fly(1.5);assert.ok(F.speed<.5,'let go, it glides to a stop: '+F.speed.toFixed(2)+' m/s');
});

test('4 never under the ground, however hard it is flown at it; the lens stays 14-200 mm',()=>{
 const {ctx,POV,F,send,fly}=page();
 send('keydown','Backslash','\\');
 F.pitch=-1.5;send('keydown','KeyW','w');send('keydown','KeyQ','q');send('keydown','ShiftLeft','Shift');fly(20);
 assert.ok(F.z>=POV.ground(F.x,F.y)+.25-1e-9,'above the ground: '+(F.z-POV.ground(F.x,F.y)).toFixed(2)+' m');
 const wheel=dy=>{for(const f of ctx.handlers.wheel||[])f({deltaY:dy,target:ctx.canvas,preventDefault(){},stopImmediatePropagation(){}});};
 const mm=()=>12/Math.tan(F.fovY/2);
 for(let i=0;i<40;i++)wheel(-500);assert.ok(Math.abs(mm()-200)<1,'long end 200 mm: '+mm().toFixed(1));
 for(let i=0;i<40;i++)wheel(500);assert.ok(Math.abs(mm()-14)<.5,'wide end 14 mm: '+mm().toFixed(1));
});

test('5 from a man\'s eyes: where he looks, and back to him; an eye asked for meanwhile is the one it goes back to',()=>{
 const {ctx,POV,F,send}=page();
 ctx.GL.setPOV(ctx.man,'eyes');Object.assign(POV.eye,{x:60,y:40,z:2.3});POV.yaw=1.1;POV.pitch=-.1;POV.fovY=1;
 send('keydown','Backslash','\\');
 assert.ok(F.on&&!POV.target,'flying, nobody\'s');
 assert.deepEqual([F.x,F.y,F.z,F.yaw,F.pitch],[60,40,2.3,1.1,-.1],'from his eye, looking where he looked');
 assert.equal(F.back.target,ctx.man,'he is the one to go back to');
 const other={id:9,x:10,y:10,alive:true};ctx.sim.units.push(other);
 ctx.GL.setPOV(other,'cinema');
 assert.ok(F.on&&!POV.target&&F.back.target===other&&F.back.mode==='cinema','an eye asked for is only kept');
 send('keydown','Escape','Escape');
 assert.ok(!F.on&&POV.target===other&&POV.mode==='cinema','back to the eye asked for');
});

let fail=0;
for(const [n,f] of tests){try{f();console.log('ok   '+n);}catch(e){fail++;console.log('FAIL '+n+'\n     '+e.message);}}
console.log(fail?fail+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exitCode=fail?1:0;
