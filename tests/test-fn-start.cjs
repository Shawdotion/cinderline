/* FIRST NIGHT's opening (town-lod.js S.fnStartModel; UPDATE-FIRST-NIGHT-62.md §11): the district as it is living when the
   call comes, not a few people stood about in the roads.

   Shape, never golden numbers:
   - at the start (two seeds of the small town, one of the standard): the window's people are on the map; most are indoors,
     each at home inside his own dwelling's building, a few out of doors; the asleep lie down, the rest sit, stand or work;
     nobody out of doors is where the old opening dropped him (by the middle of his cell) and each has somewhere he is
     going;
   - calm, they go on: within ninety seconds some have gone to another room or a window, a walker has walked on, and
     nobody at home has gone back to his row;
   - one of the infected beside a man sat at home ends his evening there and then: People 5.5 has him;
   - off, the opening is as it was: nobody at home on the map, only the street's people;
   - Stage 2's grown windows (seed 1): on the 480 m one every household in its own unit's rooms, the people at a place in
     its own building, the asleep upstairs (where nobody can stand until G3) rows there and nobody else; on the 1 km one
     the ring: the nearest to the call on the map, the rest rows at home or walkers, and the rows and walkers drawn in the
     3D view, reading only.
   About twenty seconds. node tests/test-fn-start.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const FNS=S.fnStartModel,PK=S.townPlaceKinds;

/* A FIRST NIGHT as the hub launches it, with the opening on or off (off for the whole battle). */
function night(size,seed,on){
 const was=FNS.on;FNS.on=on;
 S.settings=S.firstNightSettings(size);
 const s=new S(seed);s.setAutoplay(true);
 s._fnWas=was;return s;
}
function done(s){FNS.on=s._fnWas;}
const civ=s=>s.outbreak.civilians.map(id=>s.units[id]).filter(u=>u&&u.alive&&!u.editorRemoved);
const inside=(u,B)=>B&&Math.abs(u.x-B.x)<B.w/2&&Math.abs(u.y-B.y)<B.d/2;
/* The window's people still rows (alive, at a place of the window). */
function rows(s){const T=s.town,P=T.reg.persons;let n=0;for(let i=0;i<T.reg.count;i++)if(P.tier[i]===2&&P.state[i]<=1&&S.townKeyInWindow(T,S.townPlaceOf(T,i)))n++;return n;}

test('The switch is a living switch, on by default',()=>{
 assert(S.livingSwitches.includes('fnStartModel'),'listed');assert.equal(FNS.on,true,'on');
});

test('At the start: on the map, most indoors at home, some out of doors walking somewhere, none where the old opening put him',()=>{
 const seen={};let outAll=0;
 for(const [size,seed] of [['small',1],['small',2],['standard',1]]){
  const s=night(size,seed,true),T=s.town,P=T.reg.persons,bind=T.plan.window.bind;
  const people=civ(s),n=people.length;
  assert(n>=20,size+' '+seed+': the window\'s people are on the map ('+n+')');
  assert(rows(s)<=Math.ceil(n*.05),size+' '+seed+': next to nobody of the window is left a row ('+rows(s)+' of '+n+')');
  const indoors=people.filter(u=>s.indoors(u)),out=people.filter(u=>!s.indoors(u));
  assert(indoors.length>=n*.75,size+' '+seed+': most indoors ('+indoors.length+' of '+n+')');
  outAll+=out.length;
  /* At home: inside his own dwelling's building; the asleep lying, the others sat, stood or at work. */
  const poses={};
  for(const u of people){
   const L=u.civ.life;assert(L,'pid '+u.pid+': calm at the start, with an evening');
   poses[L.pose]=(poses[L.pose]||0)+1;
   if(L.where==='home'){
    const B=s.buildings[bind.dwellings[L.dw].b];
    assert(inside(u,B),'pid '+u.pid+': inside his dwelling\'s building');
    assert.equal(S.townPlaceOf(T,u.pid),L.key,'pid '+u.pid+': at home in his row too');
    if(P.asleep[u.pid])assert(L.pose==='lie'&&u.posture==='prone','pid '+u.pid+': asleep, lying down');
   }else if(L.where==='site')assert(inside(u,s.buildings[L.b])||!s.indoors(u),'pid '+u.pid+': in his place\'s building, or at its door');
   else assert(L.where==='out'&&u.civ.goalKey!=null,'pid '+u.pid+': out of doors with somewhere to go');
  }
  assert(poses.sit>0&&Object.keys(poses).length>=3,size+' '+seed+': sat, and doing other things ('+JSON.stringify(poses)+')');
  /* The same night with the opening off: the street's people were dropped by their cells' middles. */
  const o=night(size,seed,false);
  const old=new Map(civ(o).map(u=>[u.pid,u]));
  for(const u of out){const v=old.get(u.pid);if(v)assert(Math.hypot(u.x-v.x,u.y-v.y)>1.5,'pid '+u.pid+': not where the old opening put him');}
  done(o);
  seen[size+seed]={people:n,indoors:indoors.length,out:out.length,poses};
  done(s);
 }
 assert(outAll>=1,'some are out of doors');
 report.start=seen;
});

test('Calm, they go on: rooms and windows change, walkers walk on, nobody at home goes back to his row',()=>{
 const s=night('small',1,true),P=s.town.reg.persons;
 const m0=FNS.stats.moves,home=civ(s).filter(u=>u.civ.life&&u.civ.life.where==='home').map(u=>u.pid);
 const walkers=civ(s).filter(u=>u.civ.life&&u.civ.life.where==='out').map(u=>[u,u.x,u.y]);
 while(s.time<90&&!s.result)s.step(1/30);
 assert(FNS.stats.moves-m0>=3,'some moved about the house ('+(FNS.stats.moves-m0)+')');
 const gone=home.filter(pid=>P.tier[pid]!==0&&P.state[pid]<=1);
 assert.equal(gone.length,0,'nobody at home went back to his row');
 for(const [u,x,y] of walkers)assert(!u.alive||u.editorRemoved||Math.hypot(u.x-x,u.y-y)>3,'pid '+u.pid+' walked on');
 report.calm={moves:FNS.stats.moves-m0,walkers:walkers.length};
 done(s);
});

test('One of the infected beside a man sat at home: his evening ends, People 5.5 has him',()=>{
 const s=night('small',2,true);
 const u=civ(s).find(v=>v.civ.life&&v.civ.life.where==='home'&&v.civ.life.pose==='sit'&&v.civ.life.room);
 assert(u,'a man sat at home');
 while(s.time<2)s.step(1/30);
 const r=u.civ.life.room,p={x:r.x0+1<u.x?u.x-.9:u.x+.9,y:u.y};
 const z=s.spawnInfected(p,'walker','HUNT');z.x=p.x;z.y=p.y;z.zs.target={x:u.x,y:u.y};
 s.menIndexStale?.();
 while(s.time<5)s.step(1/30);
 assert.equal(u.civ.life,null,'his evening is over');
 assert.notEqual(u.routine.pose,'sit','he is not sat there');
 done(s);
});

test('Off: the opening as it was, nobody at home on the map',()=>{
 const s=night('small',1,false),T=s.town;
 assert(!T.fnStart,'the town was not told');
 assert(civ(s).every(u=>!u.civ.life),'nobody has an evening');
 assert(civ(s).every(u=>S.townPlaceKind(S.townPlaceOf(T,u.pid))!==PK.dwelling),'only the street\'s people are on the map');
 assert(rows(s)>=20,'the window\'s households are rows ('+rows(s)+')');
 report.off={onMap:civ(s).length,rows:rows(s)};
 done(s);
});

test('The grown windows: households in their own rooms, the asleep upstairs rows there; on the 1 km window the ring, and the rest drawn in 3D',()=>{
 const grown=win=>{const was=FNS.on;FNS.on=true;S.settings=S.firstNightSettings('standard',null,{grown:true,window:win});const s=new S(1);s.setAutoplay(true);s._fnWas=was;return s;};
 /* The 480 m window carries everybody: on the map, or upstairs. */
 const c=grown('compact'),T=c.town,P=T.reg.persons,bind=T.plan.window.bind,F=c._townLod.fn;
 assert(bind.grown,'raised from the grown plan');
 assert.equal(F.ring,null,'the 480 m window carries everybody');
 let home=0,own=0,site=0,ownSite=0;
 for(const u of civ(c)){const L=u.civ.life;if(!L)continue;
  if(L.where==='home'){home++;const B=c.buildings[bind.dwellings[L.dw].b];assert(inside(u,B),'pid '+u.pid+': in his own building');if(L.room&&L.room.unit===T.plan.dwellings[L.dw].unit)own++;}
  else if(L.where==='site'){site++;if(c.buildings[L.b].planId===T.plan.sites[L.site].building)ownSite++;}}
 assert(home>=100&&own>=home*.9,'at home in the rooms of his own unit ('+own+' of '+home+')');
 assert(site>0&&ownSite>=site*.9,'at a place in its own building ('+ownSite+' of '+site+')');
 const up=[...F.up.keys()];
 assert(up.length>0&&up.every(j=>P.tier[j]===2),'some upstairs, rows there ('+up.length+')');
 assert(rows(c)<=up.length+Math.ceil(home*.02),'nobody else is left a row ('+rows(c)+', upstairs '+up.length+')');
 done(c);
 /* The 1 km window: the ring. */
 const g=grown(undefined),G=g.town,GP=G.reg.persons,R=g._townLod.fn.ring,gb=G.plan.window.bind;
 assert(R&&R.R>50,'a ring ('+JSON.stringify(FNS.stats.ring)+')');
 const on=civ(g);
 assert(on.length<=FNS.most&&on.length>=FNS.most*.5,'about the most on the map ('+on.length+')');
 for(const u of on){const L=u.civ.life;if(L&&L.where==='home'){const B=g.buildings[gb.dwellings[L.dw].b];assert(R.has(B.x,B.y),'pid '+u.pid+': inside the ring');}}
 const far=Object.keys(gb.dwellings).map(Number).filter(d=>{const B=g.buildings[gb.dwellings[d].b];return B&&!R.has(B.x,B.y);});
 const farRows=far.reduce((n,d)=>n+S.townOcc(G,S.townPlace(PK.dwelling,d)).filter(j=>GP.tier[j]===2&&GP.state[j]<=1).length,0);
 assert(farRows>500,'beyond it, households at home as rows ('+farRows+')');
 /* Drawn in the GPU view (a stand-in for gl-world.js's kit): a head for every row and walker in the window; nothing changed. */
 while(g.time<20)g.step(1/30);
 const before=JSON.stringify([g.units.length,Array.from(GP.tier),Array.from(GP.placeId),g._townLod.fn.rooms,Object.keys(g._townLod.fn.homes).length]);
 const n={seg:0,disc:0};
 const K={seg(){n.seg++;},disc(){n.disc++;},decalCS(){},hAt:()=>0,col:()=>0,inView:()=>true,view:{k:20},dpr:1,dT:()=>g.time,SHADOW:0,SEG_ROUND:1,SEG_SHADED:4,DISC_SHADED:4};
 const had=globalThis.CinderGL;globalThis.CinderGL={zkit:K};
 try{S.tier1Layer.world(null,g);}finally{globalThis.CinderGL=had;}
 const walkers=g._tier1?g._tier1.size:0;
 assert(n.disc>=rows(g)*.9+walkers&&n.seg>=n.disc*5,'the rows and walkers drawn ('+n.disc+' figures; rows '+rows(g)+', walkers '+walkers+')');
 assert.equal(JSON.stringify([g.units.length,Array.from(GP.tier),Array.from(GP.placeId),g._townLod.fn.rooms,Object.keys(g._townLod.fn.homes).length]),before,'drawing reads only');
 report.grown={compact:{home,own,site,up:up.length,rows:rows(c)},ring:FNS.stats.ring,onMap:on.length,farRows,drawn:n.disc,walkers};
 done(g);
});

(async()=>{
 let n=0;
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify({...report,stats:FNS.stats}));
 console.log(n+' FIRST NIGHT opening checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
