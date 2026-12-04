/* Supporting arms: the call-for-fire loop, its refusals, and the sounds it makes. */
const assert=require('node:assert/strict');
require('../game/gunaudio.js');
const A=require('../game/support-audio.js');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms','fire-support'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function make(pack,seed,size,squads){S.settings={squads:squads||2,mapSize:size||180,mode:'skirmish',fireSupport:pack||'full'};
 return new S(seed||741);}
function run(s,seconds){for(let i=0;i<Math.ceil(seconds*30);i++)s.step(1/30);return s;}
/* Somewhere with nobody of that side near it, so danger close is not the answer. The margin is
   the asset's own danger distance: measuring against a fixed 260 m found nothing on a map this
   size and silently returned a danger-close point instead. */
function clearGround(s,team,kind){
 const margin=(S.supportAssets[kind||'gun'].danger)+25;
 let best=null,bestClearance=-1;
 for(let x=10;x<s.map.w-10;x+=8)for(let y=10;y<s.map.h-10;y+=8){
  const p={x,y};
  let nearest=Infinity;
  for(const u of s.units)if(u.alive&&u.team===team)nearest=Math.min(nearest,dist(u,p));
  if(nearest>bestClearance){bestClearance=nearest;best=p;}
  if(nearest>margin)return p;
 }
 return best;
}

test('An operation without supporting arms has none, and says so',()=>{
 const s=make('none');
 assert.deepEqual(s.support[0].available,{});
 assert.equal(s.supportAvailable(0,'mortar'),false);
 assert.match(s.callForFire(0,'mortar',{x:60,y:60},null,{}),/nothing left/);
});

test('Each package releases exactly the assets it names',()=>{
 assert.deepEqual(Object.keys(make('mortars').support[0].available),['mortar']);
 assert.deepEqual(Object.keys(make('guns').support[0].available),['gun']);
 assert.deepEqual(Object.keys(make('combined').support[0].available).sort(),['gun','mortar']);
 assert.equal(Object.keys(make('full').support[0].available).length,3);
});

test('A mission runs request, ranging round, correction, effect, end of mission',()=>{
 const s=make('mortars');
 const point=clearGround(s,0,'mortar');
 assert.equal(s.callForFire(0,'mortar',point,null,{}),null);
 const mission=s.support[0].missions[0];
 assert.equal(mission.state,'REQUESTED');
 const seen=new Set();
 for(let i=0;i<30*150&&mission.state!=='COMPLETE';i++){s.step(1/30);seen.add(mission.state);}
 assert(seen.has('SHOT'),'a ranging round goes first');
 assert(seen.has('EFFECT'),'then the battery fires for effect');
 assert.equal(mission.state,'COMPLETE');
 assert(s.stats.blasts>0,'and something actually landed');
});

test('The first round is in the air for a real time of flight, with a warning before it lands',()=>{
 /* On open ground: a 122 mm battery's danger-close distance is 160 m, which cannot be
    satisfied anywhere on a 180 m map — that is a true property of the asset, not a defect. */
 const s=make('guns',741,300);
 assert.equal(s.callForFire(0,'gun',clearGround(s,0,'gun'),null,{}),null);
 for(let i=0;i<30*90&&!s.incoming.length;i++)s.step(1/30);
 assert(s.incoming.length,'a shell should be in the air');
 const shell=s.incoming[0];
 const flight=shell.at-s.time;
 assert(flight>20&&flight<45,'122 mm time of flight: '+flight.toFixed(1)+'s');
 assert(shell.whistleAt<shell.at&&shell.at-shell.whistleAt<3,'the warning is short');
});

test('Fire is refused onto our own people, and accepted only when they are already pinned',()=>{
 const s=make('mortars');
 const man=s.units.find(u=>u.alive&&u.team===0);
 const point={x:man.x+10,y:man.y};
 assert.match(s.callForFire(0,'mortar',point,null,{}),/Danger close/);
 assert.equal(s.support[0].available.mortar,S.supportAssets.mortar.missions,'a refusal costs nothing');
 assert.equal(s.callForFire(0,'mortar',point,null,{force:true}),null,'risk can be accepted deliberately');
 assert.equal(s.support[0].missions[0].dangerClose,true);
});

test('The allocation is finite and a battery needs time between missions',()=>{
 const s=make('mortars');
 const point=clearGround(s,0,'mortar');
 assert.equal(s.callForFire(0,'mortar',point,null,{}),null);
 assert.equal(s.support[0].available.mortar,S.supportAssets.mortar.missions-1);
 assert.match(s.callForFire(0,'mortar',point,null,{}),/already has a mission/);
 s.support[0].missions[0].state='COMPLETE';
 assert.match(s.callForFire(0,'mortar',point,null,{}),/reloading/,'and then it is still reloading');
 s.support[0].available.mortar=0;s.support[0].readyAt.mortar=0;
 assert.match(s.callForFire(0,'mortar',point,null,{}),/nothing left/,'and the allocation runs out');
});

test('An observer who cannot see the fall of shot cannot correct it',()=>{
 const s=make('mortars');
 const point=clearGround(s,0,'mortar');
 assert.equal(s.callForFire(0,'mortar',point,null,{}),null);
 const mission=s.support[0].missions[0];
 /* Put the observer behind a wall he cannot see past. Moving him off the map instead does not
    work — there is nothing out there to block the ray, so he could still watch it land. */
 /* Wall him in completely. A single block between him and the target is not enough: the
    ranging round lands anywhere within 26 m of the aim point, and some of those places are on
    his side of it. Walls start below ground and run high because object z is relative to the
    terrain under it. */
 const observer=s.units[mission.observer];
 observer.x=Math.max(8,Math.min(s.map.w-8,observer.x));
 observer.y=Math.max(8,Math.min(s.map.h-8,observer.y));
 /* Held in place: a man walled in who is still being given movement orders makes the planner
    re-path him every tick, which costs more than the rest of this file put together. */
 observer.manual=true;observer.path=[];
 for(const [ox,oy,w,d] of [[-2,0,.6,4.6],[2,0,.6,4.6],[0,-2,4.6,.6],[0,2,4.6,.6]])
  s.object(observer.x+ox,observer.y+oy,w,d,40,'concrete',9000,-12);
 s.rebuildSpatial();
 assert.equal(s.sight(observer,point),false,'he must not be able to see out');
 for(let i=0;i<30*120&&mission.state!=='EFFECT';i++)s.step(1/30);
 assert.equal(mission.blind,true,'an unobserved mission stays unobserved');
});

test('An air mission is a pass, not a shell: it flies in, delivers and leaves',()=>{
 const s=make('air');
 assert.equal(s.callForFire(0,'air',clearGround(s,0,'air'),null,{}),null);
 let sawPlane=false,released=false;
 for(let i=0;i<30*200&&!(sawPlane&&!s.aircraft.length);i++){
  s.step(1/30);
  if(s.aircraft.length){sawPlane=true;released=released||s.aircraft[0].released;}
 }
 assert(sawPlane,'an aircraft should appear');
 assert(released,'and release on the target');
 assert.equal(s.aircraft.length,0,'and then be gone');
});

test('The AI only asks for fire on contacts it has actually been told about',()=>{
 const s=make('mortars',9001);
 s.setAutoplay(true);
 // With no reports delivered, nothing is requested however long it runs.
 s.supportDirector();
 assert.equal(s.support[1].missions.length,0);
 run(s,130);
 const used=S.supportAssets.mortar.missions-s.support[1].available.mortar;
 assert(used>0,'once reports arrive, missions are called');
});

test('Every mission produces radio traffic from the observer and from the battery',()=>{
 const s=make('mortars');
 assert.equal(s.callForFire(0,'mortar',clearGround(s,0,'mortar'),null,{}),null);
 run(s,90);
 const traffic=s.radioLog.filter(r=>r.type==='FIRE MISSION');
 assert(traffic.length>=2,'a mission is spoken, not silent');
 assert(traffic.some(r=>r.fromCall==='TUBES'),'the gun position answers on the net');
 assert(traffic.some(r=>/FIRE MISSION/.test(r.text)),'and the request is in voice procedure');
});

test('A long operation with everything firing stays finite',()=>{
 const s=make('full',3312);
 s.setAutoplay(true);
 run(s,140);
 for(const u of s.units)assert(Number.isFinite(u.x+u.y+u.hp));
 for(const shell of s.incoming)assert(Number.isFinite(shell.x+shell.y+shell.at));
 assert(s.incoming.length<200,'rounds in the air do not accumulate');
});

/* ---- audio ------------------------------------------------------------------------------- */

test('Each supporting-fire sound renders, and they are different sounds',()=>{
 const made={};
 for(const type of A.TYPES){
  const b=A.RENDER[type]({sampleRate:24000,size:1});
  assert(b.length>4000,type+' is too short');
  let e=0;for(const v of b){assert(Number.isFinite(v)&&Math.abs(v)<=1.001);e+=v*v;}
  made[type]=Math.sqrt(e/b.length);
 }
 assert(A.handles('support-launch')&&!A.handles('rifle'));
 // A distant battery is low; a rotary cannon is not.
 const zc=b=>{let c=0;for(let i=1;i<b.length;i++)if((b[i]<0)!==(b[i-1]<0))c++;return c/b.length;};
 const launch=A.RENDER['support-launch']({sampleRate:24000,size:1});
 const run=A.RENDER['support-gunrun']({sampleRate:24000,size:1});
 assert(zc(launch)<zc(run),'the battery is duller than the gun run');
});

test('A heavier round is a deeper sound',()=>{
 const zc=b=>{let c=0;for(let i=1;i<b.length;i++)if((b[i]<0)!==(b[i-1]<0))c++;return c/b.length;};
 const light=A.renderIncoming({sampleRate:24000,size:.6});
 const heavy=A.renderIncoming({sampleRate:24000,size:2.4});
 assert(zc(heavy)<zc(light),'a 122 mm shell arrives lower than an 81 mm bomb');
});

console.log(n+' fire support checks passed');
