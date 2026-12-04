/* Quiet glass 7.9.3: shapes and directions. A sound section on the net is a closed grey ring, and each loss breaks it in
   its own place (men down at the top, ammunition at the right, the pinned at the bottom, the net at the left, broken
   outright at NO COMMS; a leader aboard a vehicle is still on the net); the word in the middle is the section's drill;
   a changed sentence rises, and is news (a dot) only off the screen and only if the section has not said it in the last
   forty seconds; a place off the screen has a halo whose circle is tighter the nearer it is; and a battle read by the
   glass four times a second is the same battle to the bit as one nobody reads.
   node tests/test-glass-793.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=GAME+path.sep,html=fs.readFileSync(base+'index.html','utf8');
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
require(base+'ux-sections.js');require(base+'glass.js');
const S=CinderSim.Simulation,G=globalThis.CinderGlass,X=globalThis.CinderSections;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const man=o=>Object.assign({x:0,y:0,alive:true},o);
const sec=o=>Object.assign({key:'ALPHA',men:[man(),man(),man(),man(),man(),man(),man(),man()],initial:8,low:0,pinned:0,wounded:0,
 lost:false,leader:man(),reins:'auto',trouble:false,busy:false,sec:{drill:'TRAVEL'}},o);

test('a sound section on the net is a closed grey ring; each loss breaks it in its own quarter',()=>{
 const ok=G.ring(sec(),2,4);
 assert.ok(G.quiet(ok),'eight men up, none short or pinned, heard two seconds ago: '+JSON.stringify(ok));
 const down=G.ring(sec({men:sec().men.slice(0,6),wounded:1}),2,4);
 assert.ok(down.str<ok.str&&down.amm===1&&down.prs===1,'two men down shorten the top and nothing else');
 const ammo=G.ring(sec({low:5}),2,4),few=G.ring(sec({low:1}),2,4);
 assert.ok(ammo.amm<few.amm&&ammo.sev.amm==='bad'&&few.sev.amm==='warn','more men at RED or BLACK, a shorter right arc, red at half');
 const pinned=G.ring(sec({pinned:4}),2,4);
 assert.ok(pinned.prs===.5&&pinned.sev.prs==='bad','half the men pinned: half the bottom, in red');
 const late=G.ring(sec(),12,4),gone=G.ring(sec(),20,4),cut=G.ring(sec({lost:true}),1,4);
 assert.ok(ok.net===1&&late.net<1&&late.net>gone.net&&gone.net===0,'the net arc empties the longer the leader goes unheard: '+late.net.toFixed(2));
 assert.ok(cut.broken&&cut.sev.net==='bad','NO COMMS breaks it outright');
 const aboard=man({alive:false,mounted:'h1',embarkedUnit:true,dead:false});
 assert.equal(G.ring(sec({leader:aboard,men:[aboard]}),2,4).net,1,'a leader riding in a helicopter is still on the net');
 assert.ok(G.ring(sec({trouble:true}),2,4).tone==='bad'&&G.ring(sec({busy:true}),2,4).tone==='warn','trouble and contact tint the core');
});

test('the word in the middle is the drill',()=>{
 assert.equal(G.word(sec({sec:{drill:'BOUND'}}),10),'BOUND');
 assert.equal(G.word(sec({sec:{drill:'TRAVEL',reading:{due:12}}}),10),'READ','a leader reading the ground');
 assert.equal(G.word(sec({sec:{drill:'TRAVEL',reading:{due:12}}}),13),'MOVE','a reading left over after its due time is not read');
 assert.equal(G.word(sec({sec:{drill:'SUPPORT',phase:'firing'}}),1),'FIRE');
 assert.equal(G.word(sec({sec:{drill:'SUPPORT',phase:'moving'}}),1),'MOVE');
 assert.equal(G.word(sec({sec:{drill:'ASSAULT'}}),1),'ASLT');
 assert.equal(G.word(sec({sec:undefined,node:{order:{task:{type:'DEFEND'}}}}),1),'HOLD','before the drill has it, the task on the net');
 assert.equal(G.word(sec({crew:{doing:'Drone crew — Flying the FPV'}}),1),'FLY');
 assert.equal(G.word(sec({men:[]}),1),'','nobody left, no word');
});

test('a changed sentence rises; it is news only off the screen, and not when the section said it in the last 40 s',()=>{
 const W=new G.Watch(),n=(said,t,seen)=>W.note('A',said,8,false,t,seen);
 assert.deepEqual([n('Moving · plan',0,true).rise,W.state('A',0).dot],[false,false],'the first reading is not news');
 let s=n('Bounding · plan',10,false);assert.ok(s.rise&&s.dot,'a change off the screen rises and leaves a dot');
 s=n('Bounding · plan',13,true);assert.ok(s.rise&&!s.dot,'the camera there clears the dot; the line stands its six seconds');
 s=n('Moving · plan',20,false);assert.ok(!s.rise&&!s.dot,'back to what it said ten seconds ago: not news');
 s=n('Attacking · new plan',30,true);assert.ok(s.rise&&!s.dot,'on the screen it rises with no dot');
 s=n('Moving · plan',90,false);assert.ok(s.rise&&s.dot,'said seventy seconds ago, so news again');
 const V=new G.Watch();V.note('B','x',8,false,0,true);
 assert.ok(V.note('B','x',7,false,5,false).dot,'a man down off the screen is news');
 assert.ok(!V.note('B','x',7,false,6,false).rise,'and no sentence changed, so nothing rises');
});

test('a place off the screen has a halo whose circle reaches into the frame, tighter the nearer the place is',()=>{
 const f={l:0,t:0,r:1000,b:800};
 assert.equal(G.halo(500,400,f,22),null,'on the screen: no halo');
 const near=G.halo(-60,400,f,22),far=G.halo(-600,400,f,22);
 assert.ok(near&&far&&near.cx===-60&&near.r===82,'centred on the place, its edge 22 px in: '+JSON.stringify(near));
 assert.ok(near.r<far.r,'the nearer place has the smaller circle, so the tighter arc');
 const corner=G.halo(-30,-40,f,22);assert.equal(corner.r,72,'off a corner, measured to the corner');
 assert.ok(G.sizes(6,640).s===40&&G.sizes(16,640).s<40&&G.sizes(60,640).s===24,'rings shrink as the row fills, to 24 px');
});

test('a battle the glass reads four times a second is the same to the bit as one nobody reads',()=>{
 const SET={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
  environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars'};
 const run=read=>{
  S.settings=JSON.parse(JSON.stringify(SET));const s=new S(1);s.setAutoplay(true);
  const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
  const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0},T=v=>{v=String(v);for(let i=0;i<v.length;i++)U(v.charCodeAt(i));U(0x7f)},N=v=>{if(typeof v!=='number')return T(v);f64[0]=v;U(u32[0]);U(u32[1])};
  const W=new G.Watch();let looks=0;const out=[];
  for(let i=1;i<=300;i++){
   s.step(1/30);
   if(read&&i%8===0){looks++;
    for(const q of s.squads.filter(q=>!q.team&&!q.staff)){
     const r=X.read(q.key,s);if(!r)continue;const at=G.heardAt(s,q.key);
     const g=G.ring(r,at===null?null:s.time-at,S.netModel.sitrepEvery),c=G.centre(r);
     W.note(q.key,r.what+' · '+r.why,r.men.length,r.lost,s.time,!!c&&c.x>100);G.word(r,s.time);G.quiet(g);
    }}
   if(i%150===0){for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);T(u.alive);T(u.posture);T(u.intent);T(u.aimTarget)}
    for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp)}for(const o of s.objects)N(o.hp);N((s.projectiles||[]).length);N(s.units.length);N(s.objects.length);
    out.push(Math.round(s.time)+':'+h.toString(16));}
  }
  return {digest:out.join(' '),looks};
 };
 const a=run(false),b=run(true);
 assert.ok(b.looks>=35,'the glass looked: '+b.looks);
 assert.equal(b.digest,a.digest,'read by the glass or not, the same battle');
});

test('the page loads the glass after the cards and the levels, and the glass reads them as they are',()=>{
 const at=f=>html.indexOf('src="'+f+'"');
 assert.ok(at('ux-sections.js')>0&&at('clear-view.js')>0&&at('glass.js')>at('clear-view.js')&&at('glass.js')>at('ux-sections.js'),'glass.js after ux-sections.js and clear-view.js');
 assert.ok(at('glass.js')<at('notes.js'),'and before the notes');
 const src=fs.readFileSync(base+'glass.js','utf8');
 for(const call of ['ensurePerson','sectionState(','picture(','vehicleStatus(','ensureWeapon(','DS.update','.track('])
  assert.ok(!src.includes(call),'glass.js never calls '+call+', which makes or keeps something on first asking');
});

let pass=0,fail=0;
for(const [name,f] of tests){try{f();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n  '+(e&&e.message));}}
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
