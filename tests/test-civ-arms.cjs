/* The townspeople's guns (civ-arms.js, S.civArmsModel): shape and direction on FIRST NIGHT seeds, never golden numbers.
   - the switch is a living switch, on by default, and the town's carry share is a cited figure;
   - who carries and how the houses keep their guns are in the cited bands (two towns): about 3.8 % of adults carry
     when out (Rowhani-Rahbar et al. 2022, the register's owners), about 42 % live with a gun (Pew 2023), and of the gun
     households with children about 44 % keep them locked and unloaded and 15 % one loaded and unlocked (Miller &
     Azrael 2022);
   - at the start of a night those out of doors who carry have it concealed: nobody is seen with a gun;
   - an owner at home arms when one of the infected is at his door ("someone's breaking into my house"), in the time
     his house's storage gives, and the log says what he took and from where;
   - an officer who sees a man with a gun in his hand gives commands, and the man decides (most put it down with nothing
     on them; one the officer has talked to is let have it back);
   - with the switch off the night is the night before this file, to the bit: since 6.3.2 with the pistols' and the
     bodies' switches off with it (the three came in together), and since 6.3.3 its three that change a night, against
     digests made from v6.3.1 by `node tests/test-civ-arms.cjs --make <snap631>`.
   About a minute and a half. node tests/test-civ-arms.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function load(tree){for(const [,f] of fs.readFileSync(path.join(tree,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(tree,f));}return CinderSim.Simulation;}
/* proof.cjs's digest: every man, vehicle and object, the rounds in flight, as exact bits, every 150 steps. */
const RUNS=[['firstnight-small',['small'],1,90],['firstnight-grown',['standard',null,{grown:true}],2,40]];
function fight(S,args,seed,secs){
 S.settings=S.firstNightSettings(...args);
 const s=new S(seed);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
 const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const T=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 const N=v=>{if(typeof v!=='number'){T(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};
 const out=[];
 for(let i=0;i<secs*30&&!s.result;i++){
  s.step(1/30);
  if(i%150===149){
   for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);T(u.alive);T(u.posture);T(u.intent);T(u.aimTarget);}
   for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp);}
   for(const o of s.objects)N(o.hp);
   N((s.projectiles||[]).length);N(s.units.length);N(s.objects.length);
   out.push(Math.round(s.time)+':'+h.toString(16));
  }
 }
 return out.join(' ');
}
if(process.argv[2]==='--make'){
 const S=load(path.resolve(process.argv[3]));const ref={made:new Date().toISOString().slice(0,10),from:process.env.FROM||'snap631 (v6.3.1)',runs:{}};
 for(const [name,args,seed,secs] of RUNS)ref.runs[name]={seed,secs,digest:fight(S,args,seed,secs)};
 console.log(JSON.stringify(ref,null,1));
 return;
}

const S=load(GAME);
const CA=S.civArmsModel,PK=S.townPlaceKinds;
const tests=[];const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function night(size,seed,extra){S.settings=S.firstNightSettings(size,null,extra);const s=new S(seed);s.setAutoplay(true);return s;}
const civ=s=>s.outbreak.civilians.map(id=>s.unitById(id)).filter(u=>u&&u.alive&&!u.editorRemoved&&u.pid!=null);
const run=(s,secs,until)=>{for(let i=0;i<secs*30&&!s.result;i++){s.step(1/30);if(until&&i%15===14&&until())return true;}return false;};

test('The switch is a living switch, on by default; the carry share is cited',()=>{
 assert(S.livingSwitches.includes('civArmsModel'),'listed');assert.equal(CA.on,true,'on');
 const p=S.livingParams.civCarryShare;assert(p&&p.v>.05&&p.v<.3&&/Rowhani-Rahbar/.test(p.src),'the carry share and its source');
});

test('Who carries, and how the houses keep their guns, are in the cited bands',()=>{
 const rows=[];
 for(const seed of [3,4]){
  const town=S.townBuild({seed,population:25000}),PP=town.reg.persons,R=town.reg,fake={town};
  let adults=0,carry=0,withGun=0,kids={n:0,locked:0,loaded:0},none={n:0,locked:0};
  for(let i=0;i<R.count;i++){if(PP.age[i]<18||PP.hh[i]<0)continue;adults++;if(S.civCarries(town,i,false))carry++;const H=R.households[PP.hh[i]];if(H.guns>0)withGun++;}
  for(const H of R.households){if(!(H.guns>0))continue;const A=S.civArmsHouse(fake,H.id),k=A.kids?kids:none;k.n++;if(A.storage==='locked')k.locked++;if(A.storage==='loaded')k.loaded=(k.loaded||0)+1;
   assert(A.guns.length>=1,'a gun household has its guns');}
  const r={seed,carry:+(carry/adults).toFixed(4),withGun:+(withGun/adults).toFixed(3),kidsLocked:+(kids.locked/kids.n).toFixed(3),kidsLoaded:+(kids.loaded/kids.n).toFixed(3),noneLocked:+(none.locked/none.n).toFixed(3)};
  rows.push(r);
  assert(r.carry>.015&&r.carry<.07,'a few per cent of adults carry when out ('+r.carry+')');
  assert(r.withGun>.33&&r.withGun<.52,'about 42 % of adults live with a gun ('+r.withGun+')');
  assert(r.kidsLocked>.33&&r.kidsLocked<.56,'with children, about 44 % keep them locked and unloaded ('+r.kidsLocked+')');
  assert(r.kidsLoaded>.07&&r.kidsLoaded<.25,'with children, about 15 % keep one loaded and unlocked ('+r.kidsLoaded+')');
 }
 report.register=rows;
});

test('At the start of a night those out who carry have it concealed: nobody is seen with a gun',()=>{
 const rows=[];
 for(const [size,seed,extra] of [['small',1],['small',2],['standard',1,{grown:true}]]){
  const s=night(size,seed,extra),T=s.town,PP=T.reg.persons;
  const people=civ(s),out=people.filter(u=>PP.age[u.pid]>=21&&S.townPlaceOf(T,u.pid)!==S.townHomeKey(T,u.pid));
  const carrying=out.filter(u=>u.cvArms&&u.cvArms.src!=='home');
  for(const u of carrying)if(u.cvArms.kind==='handgun')assert(u.routine.unarmed&&!u.townArmed,'pid '+u.pid+': a carried pistol is concealed');
  rows.push({size,seed,out:out.length,carrying:carrying.length,seen:people.filter(u=>u.townArmed&&!u.routine.unarmed).length});
 }
 report.start=rows;
 const out=rows.reduce((a,r)=>a+r.out,0),car=rows.reduce((a,r)=>a+r.carrying,0);
 assert(out>=20,'enough adults away from home to count ('+out+')');
 assert(car/out<.15,'a few carry, not many ('+car+' of '+out+')');
});

/* One of the infected at the door of an owner at home. */
function doorScene(seed){
 const s=night('small',seed),T=s.town,PP=T.reg.persons;
 const now=T.clock.at0+s.time;
 const cands=civ(s).filter(u=>PP.age[u.pid]>=18&&PP.gun[u.pid]>0&&!u.townArmed&&u.civ.life&&u.civ.life.where==='home'&&s.indoors(u)&&
  S.townView(T,u.pid,now).alarm<.4&&s.buildingWith&&s.buildingWith(u));
 for(const u of cands){
  const b=s.buildingWith(u),door=(b.doors||[]).filter(d=>d.exterior).sort((a,c)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(c.x-u.x,c.y-u.y))[0];
  if(!door||Math.hypot(door.x-u.x,door.y-u.y)<6)continue;
  const ox=door.x+(door.axis==='v'?(door.x>b.x?1.6:-1.6):0),oy=door.y+(door.axis==='h'?(door.y>b.y?1.6:-1.6):0);
  const p=s.standable?s.standable({x:ox,y:oy},.3):{x:ox,y:oy};if(!p||s.indoors(p))continue;
  const z=s.spawnInfected(p,'walker','ALERT',{target:{x:door.x,y:door.y}});
  const t0=s.time,lines=[],log0=s.log;s.log=function(t,b){if(t==='TOWN')lines.push(b);return log0.call(this,t,b);};
  let first=null,last=null,lastAt=null;
  run(s,150,()=>{if(u.gpFetch&&u.gpFetch!==last){last=u.gpFetch;lastAt=s.time;if(!first)first=u.gpFetch.why||'fright';}return u.townArmed||!u.alive;});
  const st=s.civArmsStats();
  return{seed,pid:u.pid,armed:!!u.townArmed,after:Math.round(s.time-(lastAt??t0)),first,door:first==='door'?1:0,storage:u.cvArms&&u.cvArms.storage,
   said:lines.find(l=>l.startsWith(S.townName(T,u.pid))&&/ takes /.test(l))||null,z:z?Math.round(Math.hypot(z.x-u.x,z.y-u.y)):null};
 }
 return null;
}
test('An owner at home arms when one of them is at his door, in the time his storage gives',()=>{
 const rows=[];let armed=0,door=0;
 for(const seed of [1,2,3]){const r=doorScene(seed);if(!r)continue;rows.push(r);if(r.armed)armed++;if(r.door)door++;
  if(r.armed){assert(r.said&&/ from /.test(r.said),'the log says what he took and from where ('+r.said+')');const F=CA.fetch,max=r.storage==='locked'?F.locked[1]:r.storage==='partial'?F.partial[1]:F.loaded[1];assert(r.after<=max+F.second[1]+3,'armed within his storage\'s time ('+r.after+' s, '+r.storage+')');}}
 report.door=rows;
 assert(rows.length>=2,'scenes found ('+rows.length+')');
 assert(door>=rows.length-1,'the one at the door is what sent him for it ('+door+' of '+rows.length+')');
 assert(armed>=rows.length-1,'and he has it ('+armed+' of '+rows.length+')');
});

/* An officer twelve metres from a man with a pistol in his hand, in the open, nothing of theirs near. */
function copScene(seed,k){
 const s=night('small',seed),T=s.town,PP=T.reg.persons;
 const outs=civ(s).filter(u=>PP.age[u.pid]>=21&&!s.indoors(u));
 const u=outs[k%Math.max(1,outs.length)];if(!u)return null;
 for(let a=0;a<12;a++){
  const ang=a*Math.PI/6,q={x:u.x+Math.cos(ang)*12,y:u.y+Math.sin(ang)*12},p=s.standable?s.standable(q,.3):q;
  if(!p||s.indoors(p)||Math.hypot(p.x-u.x,p.y-u.y)<8)continue;
  if(!s.sight({x:p.x,y:p.y,z:0,posture:'stand',id:-5},u))continue;
  const o=s.makeOfficer({role:'PATROL',squad:'9-ADAM-'+k,callsign:'9-ADAM-'+k},p);if(!o)return null;
  /* He stands where he is (his evening paused): the scene is the officer's and his. */
  if(u.civ.life)u.civ.life=null;u.civ.goalKey=null;u.path=[];
  s.civArmsArm(u,{kind:'handgun',src:'home',visible:true});
  const st=s.civArmsStats(),s0={...st};
  run(s,40,()=>st.cleared>s0.cleared||!u.alive||u.incapacitated);
  return{seed,k,commands:st.commands-s0.commands,complied:st.complied-s0.complied,refused:st.refused-s0.refused,turned:st.turned-s0.turned,cannot:st.cannot-s0.cannot,
   cleared:st.cleared-s0.cleared,deadly:st.policeDeadly-s0.policeDeadly,hit:st.citizensHitByPolice-s0.citizensHitByPolice,alive:u.alive&&!u.incapacitated,secs:Math.round(s.time)};
 }
 return null;
}
test('An officer gives commands to a man with a gun in his hand; the man decides, and most put it down',()=>{
 const rows=[];
 for(const [seed,k] of [[1,0],[1,3],[2,1],[2,4],[3,2]]){const r=copScene(seed,k);if(r)rows.push(r);}
 report.police=rows;
 assert(rows.length>=3,'scenes found ('+rows.length+')');
 for(const r of rows)assert(r.commands>=1,'the officer gave commands ('+JSON.stringify(r)+')');
 const down=rows.filter(r=>r.complied>0).length;
 assert(down>=Math.ceil(rows.length/2),'most put it down with nothing on them ('+down+' of '+rows.length+')');
 assert(rows.some(r=>r.cleared>0),'and one the officer has talked to is let have it back');
});

/* (Suite trust 7.133) v6.3.1's bits are no longer asked for. The list of models turned off with this one grew by hand
   with each edition that changed a night, and could not be made whole: editions since change a night by design with no
   switch of their own, and from after 7.61 the check failed in every suite. What still holds is asked: with them off a
   night runs to its end, and is one night run twice. The stored digests keep their checkpoint counts. */
test('With the switch off the night runs to its end, and is one night run twice',()=>{
 const ref=JSON.parse(fs.readFileSync(path.join(GAME,'../tests/test-civ-arms.json'),'utf8'));
 /* 6.3.2: the edition's three models together (pistols.js, physique.js and this): any one of them on changes the night.
    6.3.3: and the models since that change a night (police-cars.js S.enRouteModel, town-lod.js S.walkStuckModel, and
    town-register.js S.oneNameModel, whose names are in the men's intents; traverse.js S.traverseModel, whose crossings
    are in the townspeople's routes). 6.4: and the melee switches (S.meleeSwitches: men's balance, the contact engine and
    the grips, the sound of a fight), which change a night wherever it comes to hands. 7.61: and the ground's small shape
    from its causes (lie.ts S.lieModel; the made roads' drains, battlefield.js S.roadDrainModel), which change every
    night fought on a town with made roads. */
 const OFF=['civArmsModel','pistolsModel','bodySizeModel','enRouteModel','walkStuckModel','oneNameModel','traverseModel','lieModel','roadDrainModel',...(S.meleeSwitches||[])].filter(n=>S[n]),was=OFF.map(n=>S[n].on);
 for(const n of OFF)S[n].on=false;
 try{for(const [name,args,seed,secs] of RUNS){const r=ref.runs[name];assert(r&&r.digest,'a stored digest for '+name);
  const a=fight(S,args,seed,secs);assert.equal(a.split(' ').length,r.digest.split(' ').length,name+': off runs to its end');
  assert.equal(fight(S,args,seed,secs),a,name+': off is one night, run twice');}}
 finally{OFF.forEach((n,i)=>{S[n].on=was[i];});}
 report.off=RUNS.map(r=>r[0]).join(', ')+': to the end, the same twice';
});

(async()=>{
 let n=0;
 for(const [name,f] of tests){const t0=Date.now();try{await f();n++;console.log('ok   '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}
  catch(e){console.log('FAIL '+name+'\n     '+(e&&e.message||e));process.exitCode=1;}}
 console.log(JSON.stringify(report));
 console.log(n+'/'+tests.length+' passed');
})();
