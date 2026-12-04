/* Incoming 7.264: shape and direction.
   - a round coming in is where its own flight puts it: back along the bearing to its guns, on its arc, going at its
     landing point; a round the landing pushes with no descent gets one, from its gun
   - the rush is heard from that flight: it ends as the burst arrives, a man off its line hears it first, a bigger and
     faster body louder, and a round faster than sound heard off its line folds into a crack, a slower one never
   - a burst digs the battle's ground: a 122 mm shell half a metre deep in a meadow, an 81 mm bomb less, nothing in the air
     or on a floor; a slanting round heaps its lip downrange; a man down in a deep one is down in a hole; off, nothing dug
   - a jet's 500 lb bomb bursts with its own charge (103 kg of TNT, scale 9.1), not the old pass's 2.6 kg
   node tests/test-incoming-7264.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
require(base+'crack-field.js');const R=require(base+'rush.js');
const S=CinderSim.Simulation,P=S.prototype;
let n=0,bad=0;const test=(name,f)=>{try{f();console.log('ok   '+name);n++;}catch(e){bad++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
const field=(seed,opt)=>{S.settings={mode:'skirmish',environment:'woods',mapSize:180,squads:2,fires:'off',fireSupport:'full',...(opt||{})};const s=new S(seed);
 for(const u of s.units){u.x=6+u.team*3;u.y=6;u.manual=true;}s.supportDirector=function(){};return s;};

test('a round coming in lies back along the bearing to its guns, on its arc, going at where it lands',()=>{
 const s=field(2262),aim={x:s.map.w*.55,y:s.map.h*.5};
 const m={id:77,team:0,kind:'gun',aim:{...aim},target:{...aim},observer:s.units[0].id,state:'SHOT',rounds:0,nextAt:Infinity,adjustments:0,opened:0};
 s.support[0].missions.push(m);s.scheduleShell(m,s.shellPoint(m,0),2.4);
 const sh=s.incoming[s.incoming.length-1],B=s.support[0].tubesOf.gun,bat={x:B.cx,y:B.cy};
 const p=s.shellPosition(sh,sh.at-.5,true),g=s.heightAt(sh.x,sh.y);
 const toBat=Math.atan2(bat.y-sh.y,bat.x-sh.x),toRound=Math.atan2(p.y-sh.y,p.x-sh.x),off=Math.abs(Math.atan2(Math.sin(toRound-toBat),Math.cos(toRound-toBat)));
 assert.ok(off<.05,'half a second out it is '+(off*180/Math.PI).toFixed(1)+' degrees off the bearing to its guns');
 const line=Math.sin(sh.descent.angle)*sh.descent.speed*.5;
 assert.ok(p.z-g<line&&p.z-g>line-2,'on its arc, a little under its line: '+(p.z-g).toFixed(2)+' m up against '+line.toFixed(2));
 const v=Math.hypot(p.vx,p.vy,p.vz),to=Math.hypot(sh.x-p.x,sh.y-p.y,g-p.z);
 assert.ok((p.vx*(sh.x-p.x)+p.vy*(sh.y-p.y)+p.vz*(g-p.z))/(v*to)>.999,'going at where it lands');
 /* the landing's gun: from where it stands */
 const L={x:40,y:40,at:s.time+5,team:1,kind:'gun',scale:1.8,mission:null,whistleAt:s.time+3,whistled:false,from:{x:40,y:400}};
 s.incoming.push(L);s.updateFireSupport(1/30);
 assert.ok(L.descent&&Math.abs(L.descent.bearing-Math.PI/2)<1e-6,'a landing round given its descent from its gun');
});

test('the rush ends as the burst arrives, comes first to a man off its line, louder for a bigger, faster body',()=>{
 const fake={time:0,heightAt:()=>0,shellPosition:P.shellPosition,shellArc:P.shellArc},c=343;
 const sh=(v,deg)=>({x:0,y:0,at:12,kind:'gun',descent:{speed:v,angle:deg*Math.PI/180,bearing:Math.PI}});
 const take=(s,L,d)=>R.render(R.shellPath(fake,s),L,{t0:0,t1:s.at,d,l:5*d,c,floor:25,seed:3});
 const L={x:0,y:150,z:1.7},a=take(sh(236,29),L,.122),burst=12+Math.hypot(L.x,L.y,L.z)/c;
 assert.ok(Math.abs(a.end-burst)<1e-3,'ends '+(a.end-burst).toFixed(4)+' s from the burst');
 assert.ok(a.at<burst-1,'heard '+(burst-a.at).toFixed(2)+' s before the burst');
 const small=take(sh(165,70),L,.081),big=take(sh(300,29),L,.155);
 assert.ok(small.peak<a.peak&&a.peak<big.peak,'81 mm at 165, 122 at 236, 155 at 300: '+[small,a,big].map(t=>t.peak.toFixed(1)).join(' < ')+' dB');
});

test('faster than sound, heard off its line, the rush folds into a crack; slower, never',()=>{
 const fake={time:0,heightAt:()=>0,shellPosition:P.shellPosition,shellArc:P.shellArc},L={x:0,y:150,z:1.7};
 const take=v=>R.render(R.shellPath(fake,{x:0,y:0,at:12,kind:'gun',descent:{speed:v,angle:35*Math.PI/180,bearing:Math.PI}}),L,{t0:0,t1:12,d:.122,l:.56,c:343,floor:25,seed:5});
 const fast=take(480),slow=take(300);
 assert.ok(fast.crack&&fast.crack.M>1,'a 480 m/s shell cracks');
 assert.ok(fast.crack.t<12+150/343,'its crack before its burst');
 assert.equal(slow.crack,null,'a 300 m/s shell does not');
});

test('a burst digs the ground: by its charge and what it bursts on, its lip downrange, a hole to be down in; off, nothing',()=>{
 const s=field(741),CM=S.craterModel;
 const open=(x0)=>{for(let r=0;r<60;r+=3)for(let a=0;a<12;a++){const x=x0+Math.cos(a)*r,y=s.map.h*.5+Math.sin(a)*r,f=s.footingAt(x,y);if((f.ground==='meadow'||f.ground==='grass'||f.ground==='soil')&&!s.buildingAt?.(x,y)&&!f.water)return{x,y};}};
 const at=(p,k,fall)=>{const g=s.heightAt(p.x,p.y),n0=(s.craters||[]).length;s.blast({x:p.x,y:p.y,z:g+.4,blastScale:k,owner:null,team:1,fragments:0,fall});return{c:s.craters[n0],g};};
 const A=open(60),B=open(120);
 const big=at(A,2.4,{angle:29*Math.PI/180,bearing:Math.PI}),small=at(B,1,null);
 const deep=big.g-s.heightAt(big.c.cx,big.c.cy),shallow=small.g-s.heightAt(small.c.cx,small.c.cy);
 assert.ok(deep>.3&&deep<.8,'a 122 mm shell digs '+deep.toFixed(2)+' m');
 assert.ok(shallow>.1&&shallow<deep,'an 81 mm bomb '+shallow.toFixed(2)+' m');
 /* from the west (bearing back to the guns is pi): downrange is east, +x */
 /* what the crater itself put on the ground there (its own features), not the meadow's own rise and fall */
 const own=s.relief.slice(big.c.features[0],big.c.features[1]);
 const lip=(dx)=>{const x=big.c.cx+dx*1.2*big.c.Ra,y=big.c.cy;let h=0;for(const f of own){const q=((x-f.x)**2+(y-f.y)**2)/(f.r*f.r);if(q<1)h+=f.h*(1-q)**2;}return h;};
 assert.ok(lip(1)>lip(-1),'lip downrange '+lip(1).toFixed(2)+' m, uprange '+lip(-1).toFixed(2));
 const n=s.craters.length;
 s.blast({x:A.x+20,y:A.y,z:s.heightAt(A.x+20,A.y)+6,blastScale:2.4,owner:null,team:1,fragments:0});
 assert.equal(s.craters.length,n,'a burst six metres up digs nothing');
 const u=s.units[0];u.x=big.c.cx;u.y=big.c.cy;
 const bomb=at(open(30),Math.pow(103/.8,1/2.2),{vx:170,vy:0,vz:-100});u.x=bomb.c.cx;u.y=bomb.c.cy;
 assert.ok(s.dugIn(u),'down in a bomb crater '+bomb.c.H.toFixed(2)+' m deep, he is in a hole');
 CM.on=false;try{const m=s.craters.length;at({x:A.x+30,y:A.y},2.4,null);assert.equal(s.craters.length,m,'switched off, nothing dug');}finally{CM.on=true;}
});

test('a jet\'s bomb bursts with its own charge',()=>{
 const M=S.airAttackModel;
 assert.equal(M.jet.bombTnt,103);
 const k=Math.pow(103/S.blastThrowModel.charge.coefficient,1/S.blastThrowModel.charge.exponent);
 assert.ok(k>9&&k<9.3,'scale '+k.toFixed(2));
});

console.log((bad?bad+' failed, ':'')+n+' passed');
if(bad)process.exitCode=1;
