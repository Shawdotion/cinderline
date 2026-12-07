/* The brief 7.298: shapes and directions. The commander's brief is read from the battle it is opened on: its sides, its
   ground, its objectives and clock, its sections by callsign, its fire missions and vehicles by the battle's own names;
   the mission card's words win where the page has them, but not its minutes when the card is the last battle's. The
   orders run in the O Group's order, one headline a paragraph. The enemy is as our side knows him: nothing before
   contact, then the company commander's picture, never the other side's own records; opened again in the same battle,
   what changed leads. The camera's flight ends where it was asked to and rises between. The wind is named from where it
   blows. The keys are the order catalogue's, and the number keys are the cards in their places. Two objectives of one
   name (two hills of one height) are told apart by where they lie, and ground laid as country is named as country.
   node tests/test-brief-7298.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
require(base+'freight.js');require(base+'ux-sections.js');require(base+'brief.js');
const S=CinderSim.Simulation,B=CinderBrief;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};

S.settings={squads:3,mapSize:300,mode:'skirmish',fireSupport:'full',drones:2,armour:'full',transport:'full',vehicleLoadout:'varied'};
const s=new S(4242);s.setAutoplay(true);

ok('the brief is the battle\'s, and the card\'s words win where the page has them',()=>{
 const b=B.read(s),html=B.html(b);
 assert.equal(b.eyebrow,'SKIRMISH · '+s.map.w+' × '+s.map.h+' M');
 assert.equal(b.ours,s.sideName(0));assert.equal(b.theirs,s.sideName(1));
 assert.equal(b.mission.title,'Capture and hold three sectors');
 assert.deepEqual(b.mission.objectives,s.sectors.map(p=>p.name));
 assert.equal(b.mission.terms,Math.round(s.operationLimit/60)+' minute operation');
 const ours=s.squads.filter(q=>q.team===0&&!q.droneCrew&&!q.vehicleCrew);
 assert.deepEqual(b.execution.sections.map(x=>x.call),ours.map(q=>s.squadCallsign(q.key)),'every section by its callsign');
 for(const f of b.support.fires)assert.equal(f.n,s.support[0].available[f.key],f.key+' missions');
 const names=new Set(Object.values(CinderFreight.LOADS).filter(L=>L.battle&&L.battle.vehicle).map(L=>L.label));
 for(const v of s.vehicles.filter(v=>v.team===0))assert.ok(names.has(B.vehicleName(v)),v.id+' named '+B.vehicleName(v));
 for(const old of ['eastern relay','warehouse','placeholder','Two fireteams'])assert.ok(!html.includes(old),'the first map\'s brief: '+old);
 const card=B.read(s,{objective:{title:'Defend the keep',small:'Wave 1 / 3 · 40 construction supplies'}});
 assert.equal(card.mission.title,'Defend the keep');assert.equal(card.mission.terms,'Wave 1 / 3 · 40 construction supplies');
 /* the page's card still showed the last battle's 40 minutes when this one's 9 had begun (6 Dec 2026) */
 const stale=B.read(s,{objective:{title:'Capture and hold three sectors',small:'360 control points · 40 minute operation'}});
 assert.equal(stale.mission.terms,'360 control points · '+Math.round(s.operationLimit/60)+' minute operation','the minutes are this battle\'s');
 console.log('     '+b.ours+' against '+b.theirs+'; '+b.execution.sections.length+' sections; '+b.support.vehicles.join(', '));
});

const before=B.snapshot(s);
ok('the orders in the O Group\'s order, a headline each; the camera flies there and lands where it was asked',()=>{
 const b=B.read(s),beats=B.beatsOf(b,null);
 assert.deepEqual(beats.map(x=>x.key),['ground','situation','mission','execution','support','signals','questions']);
 for(const x of beats)assert.ok(x.lead&&x.lead.length<200&&!/undefined|NaN|null/.test(x.lead),x.key+': '+x.lead);
 const html=B.html(b,null,'mission');
 assert.equal((html.match(/class="cb-beat on"/g)||[]).length,1);assert.ok(html.includes('class="cb-beat on" data-beat="mission"'));
 for(const x of b.execution.sections)assert.ok(html.includes('data-k="sec:'+x.key+'"'),'a row for '+x.call+' to fly to');
 const f=B.flight(100,100,400),a=f.at(0),z=f.at(1),m=f.at(.5);
 assert.ok(Math.abs(a.u)<1e-9&&Math.abs(a.w-100)<1e-6&&Math.abs(z.u-1)<1e-9&&Math.abs(z.w-100)<1e-6,'from where it is to where it was asked');
 assert.ok(m.w>4*100&&Math.abs(m.u-.5)<1e-9,'it rises to see both ends between: '+m.w.toFixed(0)+' m wide');
 assert.ok(B.flight(100,100,1600).at(.5).w>m.w,'further away, higher');
 assert.ok(Math.abs(B.flight(400,100,0).at(1).w-100)<1e-6,'no distance: a zoom only');
});

ok('the enemy as our side knows him: nothing before contact, then the company commander\'s picture',()=>{
 const k0=B.read(s).situation.known;
 assert.equal(k0.seen,0);assert.equal(B.knownText(k0),'Nothing seen or heard of them yet.');
 let k=null;
 for(let i=0;i<30*90&&!(k&&k.seen);i++){s.step(1/30);if(i%30===29)k=B.read(s).situation.known;}
 assert.ok(k&&k.seen>0,'a report by 90 s');
 const pic=s.picture(0),e=s.estimateNear(pic,{x:s.map.w/2,y:s.map.h/2},Math.hypot(s.map.w,s.map.h));
 assert.equal(k.seen,e.seen);assert.equal(k.men,Math.round(Math.max(k.seen*1.15,k.seen+1)),'a commander assumes more than he sees');
 const alive=s.units.filter(u=>u.team===1&&u.alive&&!u.vehicle).length;
 assert.ok(k.men<alive,'at first contact the picture is smaller than the truth: '+k.men+' of '+alive);
 console.log('     at '+s.time.toFixed(0)+' s: '+B.knownText(k)+' ('+alive+' standing in truth)');
 /* opened again: what changed since it was last closed leads, and only what the company knows */
 const up=B.since(before,s);
 assert.ok(up.items.some(i=>i.kind==='contact'&&/^first contact/.test(i.short)),'the first contact is news');
 assert.ok(/^In .+: .*first contact/.test(up.lead),up.lead);
 assert.equal(B.beatsOf(B.read(s),up)[0].key,'since');
 assert.equal(B.since({...before,sim:{}},s),null,'another battle\'s snapshot says nothing');
 console.log('     '+up.lead);
});

ok('the wind is named from where it blows',()=>{
 const w=(x,y,speed)=>B.windFrom({wind:{x,y,speed}});
 assert.equal(w(4,4,5.7),'wind 6 m/s from the north-west','air moving east and south (y is south)');
 assert.equal(w(-5,0,5),'wind 5 m/s from the east');
 assert.equal(w(0,-5,5),'wind 5 m/s from the south','air moving north');
 assert.equal(w(0,0,.2),'no wind to speak of');
});

ok('the keys are the catalogue\'s; the number keys are the cards in their places',()=>{
 const orders=Object.values(S.orderCatalog).filter(o=>o.key_);
 assert.deepEqual(B.read(s).keys.orders.map(([k])=>k),orders.map(o=>o.key_));
 const was=S.orderCatalog.move.key_;S.orderCatalog.move.key_='N';
 try{assert.ok(B.read(s).keys.orders.some(([k,d])=>k==='N'&&d==='move'),'a new key for an order is the brief\'s at once');}
 finally{S.orderCatalog.move.key_=was;}
 const game=fs.readFileSync(base+'game.js','utf8'),oc=fs.readFileSync(base+'operation-controls.js','utf8');
 assert.ok(!/data-squad="KESTREL"\]'\)\.click/.test(game)&&!/Digit[45]/.test(oc),'no number key names one map\'s card');
 assert.ok(/\$\$\('\.unit-card\[data-squad\]'\)\[\+digit\[1\]-1\]/.test(game),'1 to 9: the card in that place');
});

ok('two places of one name are told apart by where they lie',()=>{
 /* seed 6 at 1000 m: the window's two high points stand 30.27 and 30.15 m above the datum, 408 m apart, and both were
    HILL 30 (6 Dec 2026), so the brief's mission read "PRÉERN, HILL 30 and HILL 30" */
 S.settings={squads:2,mapSize:1000,mode:'skirmish'};
 const c=new S(6),names=c.sectors.map(p=>p.name);
 assert.equal(new Set(names).size,names.length,'no two sectors share a name: '+names.join(', '));
 const n=c.sectors.find(p=>p.name==='N. HILL 30'),so=c.sectors.find(p=>p.name==='S. HILL 30');
 assert.ok(n&&so,'both keep their height: '+names.join(', '));
 assert.ok(n.y<so.y,'the northern one is N. (y runs south)');
 assert.ok(Math.abs(n.y-so.y)>Math.abs(n.x-so.x),'told apart the way they are spread');
 /* and the brief names the ground as country, not as the district style the old plan drew first ("Factory belt") */
 const g=B.read(c).ground;
 assert.equal(g.style,'The country round '+c.countryWorld.place);assert.ok(!/district/i.test(g.note),g.note);
 console.log('     '+g.style+': '+names.join(' | '));
});

console.log(pass+' passed');
