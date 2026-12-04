/* Engines 7.0.18: shapes and directions. A vehicle pulling away changes up through its gears, its revs falling at each
   change while its speed rises; a tank pivoting on the spot takes more throttle than one running straight (the old
   loop had them the other way about); a knocked-out engine runs down to nothing; the camera panning past a still engine
   leaves its pitch alone, and a source going by is bent by the Tap's own factor; every loop is a whole number of engine
   cycles, joins itself sample for sample, and no source is played outside a fifth of the speed it was made at; a far
   engine is heard as one moment of itself (the loop, the revs and the level all from when the sound left it), and a
   camera zooming out never plays its revs backwards; and reading the battle for all of it leaves the battle as it was.
   node tests/test-engines-718.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const VV=require(base+'vehicle-voice.js');
const tests=[];const test=(n,f)=>tests.push([n,f]);

/* The drivetrain fed a motion: speed v(t), yaw rate w(t), at ten updates a second, as the page feeds it. */
function run(cls,motion,secs,extra){
 const D=VV.DT[cls],m=VV.model(D),out=[];let vs=0;
 for(let i=0;i<=secs*10;i++){
  const t=i/10,[v,w]=motion(t),a=i?(v-vs)*10:0;vs=v;
  VV.drive(m,D,Object.assign({v,a,w,slope:0,crr:.06,mut:.5,mass:1000*(D.mass||S.vehicleClasses[cls]?.mass||10),len:S.vehicleClasses[cls]?.w||6,t,off:false,crank:false,pedal:null,alive:1},extra&&extra(t)),.1);
  out.push({t,v,rpm:m.rpm,gear:m.gear,th:m.th,mode:m.mode,kW:m.kW});
 }
 return out;
}

test('a vehicle pulling away changes up through its gears: at each change the revs fall while the speed rises',()=>{
 /* the battle's own pull-away for a wheeled vehicle (vehicle-drive.js, drive.js: 2.3 m/s² to road speed) and the sim's
    lorry and patrol car speeds */
 for(const [cls,top,acc] of [['lorry',10.6,2.3],['patrolcar',13,2.3],['utility',12.3,2.3]]){
  const r=run(cls,t=>[Math.min(top,acc*t),0],12,()=>({pedal:1})),ups=[];
  for(let i=1;i<r.length;i++)if(Math.abs(r[i].gear)>Math.abs(r[i-1].gear))ups.push(i);
  assert.ok(ups.length>=1,cls+' never changed up ('+r.map(x=>x.gear).join('')+')');
  /* the second after each change: the speed goes on rising, the revs come down (an automatic's across the change by the
     ratio of its gears; a lorry's less, in its clutch's gap, since the battle's hand-drive goes on gathering speed
     through it) */
  for(const i of ups){const w=r.slice(i,i+11),low=Math.min(...w.map(x=>x.rpm));
   assert.ok(w[w.length-1].v>=r[i-1].v,cls+': the speed did not rise through the change at '+r[i].t+' s');
   assert.ok(low<r[i-1].rpm*(cls==='lorry'?.92:.8),cls+': the revs did not fall at the change to '+r[i].gear+' ('+Math.round(r[i-1].rpm)+' → '+Math.round(low)+')');}
  assert.ok(r[r.length-1].rpm>VV.DT[cls].E.idle*1.2,cls+' settled at idle at speed');
 }
 /* and standing still with nothing asked, whatever its route: idle */
 const still=run('tank',()=>[0,0],5);
 assert.ok(Math.abs(still[still.length-1].rpm-VV.DT.tank.E.idle)<1&&still[still.length-1].th<.02,'a tank standing still is not idling');
});

test('a tank pivoting on the spot takes more throttle and revs than one running straight (the old loop: the other way about)',()=>{
 const steady=r=>r.slice(-10).reduce((s,x)=>s+x.th,0)/10,rev=r=>r.slice(-10).reduce((s,x)=>s+x.rpm,0)/10;
 const straight=run('tank',t=>[Math.min(2.2,1.3*t),0],8),pivot=run('tank',()=>[0,.48],8),faced=run('tank',()=>[0,.8],8);
 assert.ok(steady(pivot)>steady(straight)*1.5,'pivot '+steady(pivot).toFixed(3)+' against straight '+steady(straight).toFixed(3));
 assert.ok(rev(pivot)>VV.DT.tank.E.idle*1.8&&rev(faced)>rev(pivot),'the pivot is not run up: '+Math.round(rev(pivot))+', '+Math.round(rev(faced))+' rpm');
 /* soundscape.js's rule: load = 1 with a route, so a straight run on a route at work and a pivot to face the enemy (no
    route) at idle */
 const oldRate=route=>.82+(route?.4:0);
 assert.ok(oldRate(false)<oldRate(true),'the old rule');
});

test('a knocked-out engine runs down to nothing; a stalled one restarted cranks, then catches',()=>{
 const r=run('tank',t=>[t<3?Math.min(2.2,1.3*t):2.2,0],8,t=>({off:t>=4}));
 const at=t=>r.find(x=>x.t>=t-1e-9);
 assert.ok(at(3.9).rpm>800,'running before');
 assert.ok(at(4.3).rpm>0&&at(4.3).rpm<at(3.9).rpm&&at(4.3).mode==='down','not running down');
 const zero=r.find(x=>x.t>4&&x.rpm===0);
 assert.ok(zero&&zero.t-4<=2.6&&zero.mode==='off','not stopped within 2.6 s ('+(zero?zero.t:'never')+')');
 const c=run('tank',()=>[0,0],6,t=>({off:t<1,crank:t>=1&&t<3}));
 assert.ok(c[20].mode==='crank'&&c[20].rpm===VV.M.crank,'not cranking');
 assert.ok(c[32].mode==='catch'||c[32].mode==='run','not caught');
 assert.ok(Math.max(...c.slice(30,40).map(x=>x.rpm))>VV.DT.tank.E.idle*1.1,'no flare as it catches');
});

test('every loop is a whole number of cycles and joins itself, and no source is played outside a fifth of its own speed from idle to governed',()=>{
 for(const k of ['tank','carrier','lorry','patrolcar','saker','lcvp']){
  const D=VV.DT[k],pts=VV.pointsOf(D),made=pts.map(p=>VV.madeAt(D,p,48000));
  for(const p of pts){const g=VV.geometry(D.E,p.rpm,48000),cycles=g.L*g.fc/48000;assert.ok(Math.abs(cycles-Math.round(cycles))<1e-9,k+' at '+Math.round(p.rpm)+' is '+cycles+' cycles');
   assert.ok(Math.abs(g.fire/(g.rpm*D.E.cyl/60/(D.E.stroke===2?1:2))-1)<1e-12,'the firing rate');}
  for(let i=1;i<made.length;i++)assert.ok(made[i]/made[i-1]<=VV.M.point+1e-3,k+' points too far apart');
 }
 /* and the samples join: the step from a loop's last sample to its first is no bigger than the loop's own steps (its
    99th centile; a filter run once from rest left up to ten times that, a tick each time round) */
 const G0=require(base+'gunaudio.js');globalThis.CinderGunAudio=G0;
 for(const k of ['tank','carrier','lorry','patrolcar','lcvp','genset','lcac']){
  const D=VV.DT[k],pts=VV.pointsOf(D).map((p,i)=>i);if(D.E&&D.box!=='fixed')pts.push('off');
  for(const pt of pts){const x=VV.render({sampleRate:48000,spec:{cls:k,pt,mask:0,seed:1}})[0],L=x.length,st=[];
   for(let i=1;i<L;i++)st.push(Math.abs(x[i]-x[i-1]));st.sort((a,b)=>a-b);
   const p99=st[Math.floor(.99*(st.length-1))],j=Math.abs(x[0]-x[L-1]);
   assert.ok(j<=2*p99,k+' at point '+pt+': the join steps '+j.toFixed(4)+' against its own '+p99.toFixed(4));}
 }
 /* the old loops were not: a twelve at 1500 is 91.5 firing periods round, an eight at 1900 77.27 */
 const G=require(base+'gunaudio.js'),b=G.renderEngine({cylinders:12,rpm:1500,load:.4,sampleRate:48000,seed:42});
 assert.equal(+(b.length/48000*150).toFixed(2),91.5);
});

/* ---- the page's side: a stub document and an audio context whose parameters remember what was asked of them ---- */
let PG=null;
function page(){
 if(PG)return PG;
 const log=[];
 const param=(v,tag)=>({value:v,tag,cancelScheduledValues(){},setValueAtTime(x){this.value=x;},setTargetAtTime(x){this.value=x;},linearRampToValueAtTime(x,t){this.value=x;if(this.tag)log.push([this.tag,x,t]);}});
 const node=o=>Object.assign({connect(){},disconnect(){}},o);
 const clock={now:0},cam={x:0,y:0,k:40};
 const ctx={get currentTime(){return clock.now;},sampleRate:48000,destination:{},
  createGain:()=>node({gain:param(1)}),createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
  createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>node({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node({buffer:null,normalize:true}),
  createBuffer:(c,n,sr)=>({numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,copyToChannel(){}}),
  createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1,'rate'),start(){},stop(){},onended:null})};
 globalThis.window=globalThis;
 globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
 /* the camera: where it looks and how close (pixels a metre: 40 the closest view, the listener about 16 m over it) */
 Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
  scale:()=>cam.k,unproject:()=>({x:cam.x,y:cam.y}),shotKey:()=>'m4a1_556'});
 for(const f of ['soundscape.js','sound-worker.js','sound-tap.js'])require(base+f);
 delete require.cache[require.resolve(base+'vehicle-voice.js')];require(base+'vehicle-voice.js');
 const T=globalThis.CinderTap,V=globalThis.CinderVehicleVoice;
 globalThis.sim={time:0,vehicles:[],transports:[],units:[],heightAt:()=>0};
 const pl=new CinderGunAudio.Player(ctx,{variations:5,maxVoices:44});globalThis.audio={ac:ctx,player:pl};T.attach(pl);
 return PG={log,clock,cam,ctx,T,V,pl};
}
const battle=(vehicles,transports,w)=>({time:0,map:{w:w||400,h:300},units:[],vehicles,transports:transports||[],buildings:[],objects:[],zones:[],roads:[],heightAt:()=>0,timeOfDay:'day',wind:{speed:0,gust:1},operationSeed:1});
test('the camera panning past a still engine leaves its pitch alone; a source going by is bent by the Tap\'s factor; the soundscape skips what this owns',()=>{
 const {log,clock,cam,T,V,pl}=page();
 assert.ok(T.ownsLoop('veh:7')&&T.ownsLoop('truck:3')&&T.ownsLoop('casevac')&&!T.ownsLoop('fire-2'),'the owned loops');
 assert.ok(V.chain&&V.aircraft,'the chain and the aircraft entry are exported');
 /* a battle of one still tank and one lorry driving past on a straight line */
 const tank={id:'t1',vehicle:true,vehicleClass:'tank',x:100,y:100,angle:0,w:7.6,d:3.6,hp:100,alive:true,path:[],systems:{engine:1}};
 const lorry={id:'l1',transport:true,truckClass:'truck',x:20,y:130,angle:0,w:5.5,d:2.5,hp:260,path:[{x:999,y:130}]};
 const s=battle([tank],[lorry]);globalThis.sim=s;
 const ratesOf=()=>log.filter(e=>e[0]==='rate').map(e=>e[1]);
 /* the camera over the tank, still and then panning at 30 m/s (the page pans at 400 px a second; 30 m/s on the closest view) */
 const go=(secs,camV,lorryV)=>{for(let i=0;i<secs*60;i++){s.time+=1/60;clock.now+=1/60;cam.x+=camV/60;lorry.x+=lorryV/60;V.frame(s,clock.now);}};
 Object.assign(cam,{x:105,y:100,k:40});go(3,0,0);
 const tankVoice=pl.__vv.voices.get('veh:t1');assert.ok(tankVoice,'the tank is heard');
 const playing=()=>[...tankVoice.pts.values()].map(p=>p.src.playbackRate.value.toFixed(9)).join(',');
 const still=new Set(ratesOf().map(r=>r.toFixed(9))),before=playing();log.length=0;
 go(3,30,0);
 const panned=new Set(ratesOf().map(r=>r.toFixed(9)));
 for(const r of panned)assert.ok(still.has(r),'the camera moved the pitch: '+r+' against '+[...still].join(', '));
 assert.equal(playing(),before,'the camera moved the rate playing');
 assert.equal(V.states().find(x=>x.id==='veh:t1').doppler,1,'a still engine has no Doppler under a moving camera');
 /* the lorry going by at 12 m/s, 30 m off the camera's line, against the exact factor worked out on its own: for each
    moment heard, when what is heard left the lorry (by bisection on t_r = t_e + r(t_e)/c), and the rate that time runs
    at against the hearer's, dt_e/dt_r */
 Object.assign(cam,{x:200,y:100});lorry.x=60;go(1,0,0);V.tracing=true;V.trace.length=0;
 const t0=s.time;go(20,0,12);
 const Lz=CinderSoundscape.listener().z,xAt=t=>60+.4*5.5+12*(t-t0);   // the engine is forward of the middle (DT.truck.deck)
 const emit=tr=>{let a=tr-5,b=tr;for(let k=0;k<80;k++){const m=(a+b)/2,r=Math.hypot(xAt(m)-200,30,Lz-2.6)/343;if(m+r>tr)b=m;else a=m;}return(a+b)/2;};
 const exact=tb=>{const d=1e-3;return(emit(tb+d)-emit(tb-d))/(2*d);};
 const tr=V.trace.filter(x=>x[1]==='truck:l1'&&x[2]>t0+1.5);
 assert.ok(tr.length>50,'the lorry was heard');
 let worst=0;for(const x of tr){const e=exact(x[2]+x[12]);worst=Math.max(worst,Math.abs(x[6]/e-1));}
 const dop=tr.map(x=>x[6]);
 assert.ok(Math.max(...dop)>1.02&&Math.min(...dop)<.98,'no pass-by: '+Math.min(...dop)+' to '+Math.max(...dop));
 assert.ok(worst<.005,'the factor is off the exact one by '+(worst*100).toFixed(3)+'%');
 console.log('  the pass-by: '+Math.min(...dop).toFixed(4)+' to '+Math.max(...dop).toFixed(4)+', at worst '+(worst*100).toFixed(4)+'% off the exact factor over '+tr.length+' updates');
 V.tracing=false;
});

test('a far engine is heard as one moment of itself, and a camera zooming out never plays its revs backwards',()=>{
 const {clock,cam,V,pl}=page();
 /* the trace's columns: 2 the battle time, 3 the revs heard, 6 the Doppler factor, 7 the sources [point, weight, rate],
    10 the model's mode now, 12 the ramp's reach, 13-15 the engine, 18 the mode heard, 19 the battle time heard */
 const go=(s,secs,fn)=>{for(let i=0;i<secs*60;i++){s.time+=1/60;clock.now+=1/60;if(fn)fn(s.time);V.frame(s,clock.now);}};
 /* a Basilisk pulling away 345 m from the listener, knocked out at speed: for the second its sound takes it is heard
    running (the firing points, at the revs and level it had), then running down on the compression loop alone, then
    nothing; every firing point within a fifth of its own speed */
 const tank={id:'t2',vehicle:true,vehicleClass:'tank',x:445,y:100,angle:0,w:7.6,d:3.6,hp:100,alive:true,path:[],systems:{engine:1}};
 const s=battle([tank],[],900);globalThis.sim=s;Object.assign(cam,{x:100,y:100,k:40});
 V.tracing=true;V.trace.length=0;let vel=0;
 go(s,2);go(s,7,()=>{vel=Math.min(9,vel+1.3/60);tank.x+=vel/60;});
 const hit=s.time;tank.knockedOut=true;
 go(s,4,()=>{vel=Math.max(0,vel-3/60);tank.x+=vel/60;});
 const tr=V.trace.filter(x=>x[1]==='veh:t2'),L=CinderSoundscape.listener();
 for(let i=1;i<tr.length;i++)assert.ok(tr[i][19]>=tr[i-1][19],'the time heard went back at '+tr[i][2]);
 let lagged=0;
 for(const x of tr){
  const fired=x[7].filter(q=>q[0]!=='off'),cut=x[7].filter(q=>q[0]==='off');
  if(x[18]==='run')assert.ok(fired.length&&!cut.length,'heard running at '+x[2]+' on '+JSON.stringify(x[7]));
  else assert.ok(x[18]==='down'&&cut.length===1&&!fired.length,'heard '+x[18]+' at '+x[2]+' on '+JSON.stringify(x[7]));
  for(const q of fired){const r=q[2]/x[6];assert.ok(r>=VV.M.band[0]-1e-3&&r<=VV.M.band[1]+1e-3,'point '+q[0]+' played at '+r.toFixed(3)+' of its speed at '+x[2]);}
  if(x[10]!=='run'&&x[18]==='run')lagged++;
 }
 const down=tr.find(x=>x[18]==='down'),flight=Math.hypot(L.x-down[13],L.y-down[14],L.z-down[15])/343;
 assert.ok(down[19]>=hit&&Math.abs(down[2]-hit-flight)<.15,'the run-down heard '+(down[2]-hit).toFixed(2)+' s after the hit, its sound taking '+flight.toFixed(2));
 assert.ok(lagged>=7,'heard running for only '+lagged+' updates after the hit');
 assert.ok(!pl.__vv.voices.has('veh:t2'),'still heard after it stopped');
 /* the camera zooming out over a tank running up (40 pixels a metre to 1.5 in 0.4 s: the listener from 16 m to 415 m
    up): the revs heard only rise, and once the camera is still the time heard comes back to the retarded time */
 const t3={id:'t3',vehicle:true,vehicleClass:'tank',x:100,y:100,angle:0,w:7.6,d:3.6,hp:100,alive:true,path:[],systems:{engine:1}};
 const s2=battle([t3],[],900);globalThis.sim=s2;Object.assign(cam,{x:100,y:100,k:40});V.trace.length=0;vel=0;
 const pull=()=>{vel=Math.min(2.9,vel+1.3/60);t3.x+=vel/60;};
 go(s2,2);const t0=s2.time;go(s2,.35,pull);const tz=s2.time;
 go(s2,.4,t=>{pull();cam.k=40*Math.pow(1.5/40,(t-tz)/.4);});go(s2,3,pull);
 const up=V.trace.filter(x=>x[1]==='veh:t3'&&x[2]>t0&&x[2]<t0+2.2);
 for(let i=1;i<up.length;i++)assert.ok(up[i][3]>=up[i-1][3],'the revs heard fell from '+up[i-1][3]+' to '+up[i][3]+' at '+up[i][2]+' as the camera zoomed out');
 const end=V.trace.filter(x=>x[1]==='veh:t3').pop(),L2=CinderSoundscape.listener(),ret=end[2]+end[12]-Math.hypot(L2.x-end[13],L2.y-end[14],L2.z-end[15])/343;
 assert.ok(L2.z>300&&Math.abs(end[19]-ret)<.03,'the time heard '+end[19].toFixed(3)+' against the retarded '+ret.toFixed(3)+' (the listener '+L2.z.toFixed(0)+' m up)');
 console.log('  knocked out '+(flight*343).toFixed(0)+' m off: heard running '+lagged+' updates on, the run-down heard '+(down[2]-hit).toFixed(2)+' s after the hit; zoomed out to '+L2.z.toFixed(0)+' m: the revs heard rose '+up[0][3]+' → '+up[up.length-1][3]+' without a fall');
 V.tracing=false;
});

test('reading the battle for every engine every tenth of a second leaves the battle as it was',()=>{
 S.settings={};
 const digest=(read)=>{
  const s=new S(12345),h=s.stepSeconds||1/60,models=new Map(),L=[];let x=0x811c9dc5;
  const mix=v=>{const f=new Float64Array([v]),u=new Uint32Array(f.buffer);for(const w of u){x^=w;x=Math.imul(x,16777619)>>>0;}};
  for(let i=0;i<20/h&&!s.result;i++){
   s.step(h);
   if(read&&i%6===0){VV.gather(s,L);for(const src of L){let m=models.get(src.id);if(!m){m=VV.model(src.D);m.t=s.time;models.set(src.id,m);}
    const dt=s.time-m.t,ob=VV.observe(s,src,m,dt);if(src.kind==='air')VV.airState(src.D,m,ob,dt);else VV.drive(m,src.D,ob,dt);m.t=s.time;}}
  }
  for(const u of s.units){mix(u.x);mix(u.y);mix(u.hp||0);mix(u.facing||0);}
  for(const v of s.vehicles||[]){mix(v.x);mix(v.y);mix(v.angle||0);mix(v.hp);}
  return x.toString(16)+':'+models.size;
 };
 const a=digest(false),b=digest(true);
 assert.equal(a.split(':')[0],b.split(':')[0],'the battle read by the drivetrain is not the battle');
 assert.ok(+b.split(':')[1]>=6,'not every vehicle was read');
});

(async()=>{let pass=0;for(const [n,f] of tests){try{await f();pass++;console.log('ok  '+n);}catch(e){console.log('FAIL '+n+'\n  '+(e&&e.stack||e));}}
 console.log(pass+' of '+tests.length);process.exitCode=pass===tests.length?0:1;})();
