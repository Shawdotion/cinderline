/* On the rail 7.37.19: a weapon's sight and kit as the man's own, issued by his army, read by the battle. Shapes and
   directions only.

   THE MOUNTS      a thing goes on a weapon only if the weapon has its mount: no ACOG on an AK-74M, a PSO-1 on any
                   Warsaw side rail, a magnifier only behind a red dot, a laser only on a fore-end rail, no fitted bipod
                   where the gun has its own; every man's fit in every army is one his weapon can take.
   THE ARMIES      by their means and their leaders: the Compact sights every rifle, Zarechye leaves most on iron, the
                   Whistle's men carry their own choice most and the Establishment's never; a steadier man keeps his
                   issue more often than a careless one of the same army.
   THE GLASS       a still man with a four-power sight held on a half-seen man 400 m off becomes sure of him faster than
                   the same man with iron sights; on the move, or in goggles in the dark, he has no glass.
   THE AIM         a sight's own error falls from iron to a dot to a magnified sight, and is small beside his hold; in
                   goggles in the dark a laser aims best and a day scope worst.
   THE VIEW        the first person draws the sight his kit has and nothing his weapon cannot take.

   Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const order=[...fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,A=S.attachModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

test('The mounts: only what a weapon can take goes on it, and every army\'s fits are ones its weapons take',()=>{
 assert(!A.fits('ak74','ta31')&&!A.fits('m4a1','pso1')&&A.fits('ak74','pso1')&&A.fits('svd','p1p78')&&A.fits('g3','zf424')&&!A.fits('g3','compm4'));
 assert(A.fits('m4a1','g33','compm4')&&!A.fits('m4a1','g33','ta31')&&!A.fits('m4a1','g33',null),'a magnifier only behind a red dot');
 assert(A.fits('m4a1','laser')&&!A.fits('ak74','laser')&&!A.fits('ak74','light')&&A.fits('ak74','torch'),'a laser and a light need a rail; a torch can be taped on');
 assert(!A.fits('m249','bipod')&&A.fits('m110','bipod'),'no fitted bipod on a gun with its own');
 for(const k of ['coalition','federation','legion','militia','meridian','baseline']){
  S.settings={mode:'battle',squads:4,mapSize:240,environment:'temperate',factions:[k,k]};
  const sim=new S(5);
  for(const u of sim.units){if(!u.alive||u.vehicle)continue;sim.ensureWeapon&&sim.ensureWeapon(u);const f=sim.fitOf(u);if(!f)continue;
   const c=A.clean(f.gun,f);for(const key of ['optic','magnifier','light','laser','grip','bipod'])assert.equal(f[key],c[key],k+': '+u.weaponId+' '+key+' is one it can take');}
 }
});

function census(k,seeds){
 const c={men:0,iron:0,own:0,steady:[0,0],loose:[0,0]};
 for(const seed of seeds){
  S.settings={mode:'battle',squads:6,mapSize:240,environment:'temperate',factions:[k,k]};
  const sim=new S(seed);
  for(const u of sim.units){if(!u.alive||u.vehicle||u.zombie)continue;sim.ensureWeapon&&sim.ensureWeapon(u);const f=sim.fitOf(u);if(!f||!A.mounts[u.weaponId]||!A.mounts[u.weaponId].top)continue;
   c.men++;if(!f.optic)c.iron++;if(f.own)c.own++;
   const h=sim.fitHabits(u),b=h.discipline>.6?c.steady:h.discipline<.4?c.loose:null;if(b){b[0]++;if(f.own)b[1]++;}}
 }
 return c;
}
test('The armies: the rich army sights every rifle, the poor leaves most on iron, the committees choose and the control group never does',()=>{
 const C=census('coalition',[3,7]),F=census('federation',[3,7]),M=census('militia',[3,7]),B=census('baseline',[3,7]),L=census('legion',[3,7,11,13]);
 const pc=(c,k)=>c[k]/c.men;
 console.log('  iron sights: Compact '+(100*pc(C,'iron')).toFixed(0)+'%, Zarechye '+(100*pc(F,'iron')).toFixed(0)+'%; own choice: Whistle '+(100*pc(M,'own')).toFixed(0)+'%, Compact '+(100*pc(C,'own')).toFixed(0)+'%, Establishment '+(100*pc(B,'own')).toFixed(0)+'%');
 assert(pc(C,'iron')<.05&&pc(F,'iron')>.5,'the Compact sights its rifles, Zarechye leaves most on iron');
 assert(pc(M,'own')>pc(L,'own')&&pc(L,'own')>pc(C,'own')&&pc(B,'own')===0,'room to differ: the Whistle, then the Fifth, then the Compact; none in the Establishment');
 const st=L.steady[1]/Math.max(1,L.steady[0]),lo=L.loose[1]/Math.max(1,L.loose[0]);
 console.log('  the Fifth\'s own choice: steady men '+(100*st).toFixed(0)+'%, careless men '+(100*lo).toFixed(0)+'%');
 assert(st<lo,'a steadier man keeps his issue more often');
});

/* Two men on open ground, 400 m apart, the battle stepped round them; how long the watcher takes to be sure of the other. */
function sureAfter(fit,opts){
 S.settings={mode:'sandbox',mapSize:600,squads:0,environment:'temperate',timeOfDay:'day',weather:'CLEAR',fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none'};
 const sim=new S(9);
 for(let p=0;p<4;p++)for(const o of sim.objects.slice())if(o.hp>0&&!o.editorRemoved&&Math.abs(o.y-200)<40)sim.sandboxApply({kind:'erase',x:o.x,y:o.y});
 sim.sandboxApply({kind:'RIFLE',x:80,y:200,team:0,behavior:'static'});sim.sandboxApply({kind:'RIFLE',x:480,y:200,team:1,behavior:'static'});
 const u=sim.units.find(x=>x.team===0),v=sim.units.find(x=>x.team===1);
 sim.ensureWeapon(u);u.fit=A.clean(u.weaponId,{...fit});u.path=[];v.path=[];v.posture='stand';
 if(opts&&opts.moving)u.path=[{x:81,y:200}];
 u.spotted={[v.id]:.3};u.angle=0;
 for(let i=0;i<40;i++){u.lastPerception=sim.time;sim.time+=.25;if(opts&&opts.moving)u.path=[{x:81,y:200}];sim.perceive(u);if((u.spotted[v.id]||0)>=.9)return(i+1)*.25;}
 return 99;
}
test('The glass: a four-power held on a half-seen man at 400 m makes him sure faster than iron sights; not on the move',()=>{
 S.settings={mode:'battle',squads:2,mapSize:240,factions:['coalition','coalition']};
 const sim=new S(1),u=sim.units.find(x=>!x.vehicle&&x.weapon==='RIFLE');sim.ensureWeapon(u);
 u.fit=A.clean('m4a1',{optic:'ta31'});u.path=[];
 const G=sim.glassOf(u);
 assert(G&&G.Ms===4&&G.Mh===4&&G.search>.05&&G.search<.15,'an ACOG: four power, searching through 7 of the eye\'s 40 degrees half the time');
 u.path=[{x:u.x+5,y:u.y}];u._speed=1.5;assert.equal(sim.glassOf(u),null,'no glass on the move');
 const iron=sureAfter({optic:null}),acog=sureAfter({optic:'ta31'}),moving=sureAfter({optic:'ta31'},{moving:true});
 console.log('  sure of a man at 400 m: ACOG '+acog+' s, iron sights '+iron+' s, ACOG on the move '+moving+' s');
 assert(acog<iron,'the glass makes him sure sooner');
 assert(moving>=iron,'on the move the glass does nothing');
});

test('The aim: the sight\'s error falls from iron to a dot to the glass, small beside the hold; at night a laser aims best',()=>{
 const E=A.sightErr.of,i=E({optic:null}),d=E({optic:'compm4'}),g=E({optic:'ta31'}),h=E({optic:'pmii525'});
 assert(i>d&&d>g&&g>h,'iron > dot > 4x > 25x');
 assert(i<A.sightErr.steady/5,'a sight\'s error is a fraction of a steady man\'s hold');
 const N=A.nightShare;
 assert(N({laser:true,optic:'ta31'})<N({optic:'compm4'})&&N({optic:'compm4'})<N({optic:null})&&N({optic:null})<N({optic:'ta31'}),'in goggles: laser, then a goggle-ready dot, then iron, then a day scope');
 S.settings={mode:'battle',squads:2,mapSize:240,factions:['federation','federation']};
 const sim=new S(1),u=sim.units.find(x=>!x.vehicle&&x.weaponId==='ak74');
 u.fit=A.clean('ak74',{optic:null});const w0=sim.weaponSpec(u).spread;
 u.fit=A.clean('ak74',{optic:'p1p78'});const w1=sim.weaponSpec(u).spread;
 console.log('  an AK-74M\'s spread with a 1P78 against its iron sights: '+(100*(w1/w0-1)).toFixed(2)+'%');
 assert(w1<w0&&w1>w0*.95,'tighter, and by little');
});

test('The view: the first person draws the man\'s own sight, and never one his weapon cannot take',()=>{
 const POV={target:null,mode:'eyes',on:false,eye:{x:0,y:0,z:0},control:false,ctrl:null,auto:false,hud:null,zoom:1,yawOff:0,pitchOff:0};
 const store=new Map();
 Object.assign(globalThis,{window:globalThis,addEventListener(){},requestAnimationFrame(){},
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  document:{readyState:'complete',head:{append(){}},body:{classList:{add(){},remove(){}}},createElement:()=>({}),querySelector:()=>null,addEventListener(){},pointerLockElement:null},
  CinderGL:{pov:POV},CinderPOV:{active:()=>!!POV.target}});
 for(const f of ['pov-optics.js','pov-weapons.js'])require('../game/'+f);
 const V=CinderViewmodels;
 assert.equal(V.fit('ak74','ta31'),'ak74','no ACOG on an AK in the view either');
 for(const [g,o] of [['ak74','p1p78'],['ak74','kobra'],['g3','zf424'],['m249','ta31'],['m4a1','exps3'],['svd','hunter']]){
  const k=V.fit(g,o),op=V.optic(k);assert.equal(k,g+'@'+o);
  assert(o==='kobra'||o==='exps3'?op.kind==='reflex':op.kind==='scope'&&op.id===o,g+' shows its '+o);
  const lens=V.parts(k).filter(q=>q.k==='lens'&&(q.kind==='scope'||q.kind==='reflex'));
  assert(lens.length&&(o!=='exps3'||lens.some(q=>q.ring>0)),g+' is drawn with its '+o+(o==='exps3'?' and its ring':''));
 }
 assert(V.spec('ak74@pso1').sightH>V.spec('ak74').sightH,'a side-mounted sight stands higher over the bore than the iron sights');
 assert.equal(V.optic(V.fit('m4a1','iron')).kind,'iron','a flat-top with no sight is on its iron sights');
});

console.log(n+' checks passed');
