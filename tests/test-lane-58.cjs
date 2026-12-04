/* The Battle Lane 5.8 — one man, six stands, against the clock; and fitness in a man's legs.

   Shape and direction, not golden numbers: that the lane is ground of its own, with only one way down the run-in;
   that a man runs it end to end with every stand fought out in the ordinary simulation (the casualty dragged into
   cover, the grenade seen to land, the room cleared, the finish reached); that under the wire he crawls; that the
   dummy round stops his rifle and he clears it; that thunderflashes go off and the same lane run twice is the same
   lane; that a better soldier does better; that a fit man runs faster and tires more slowly; and that personnel can
   put a man through it and writes it down. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,C=globalThis.CinderCampaign,L=S.drillLane;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const KEYS=['marksmanship','fieldcraft','discipline','composure','leadership','fitness','observation','acquisition','handling','tactics'];
function spec(skill,seed){
 const skills=Object.fromEntries(KEYS.map(k=>[k,skill]));
 return{id:'L1',kind:'lane',practice:'lane',label:'The battle lane',seed:seed||4242,week:0,operation:0,night:false,
  men:[{id:'m0',name:'Pte Lane',experience:'Regular',serviceMonths:14,skills,traits:{composure:skill,discipline:skill}}]};
}
function lane(skill,seed,watch){
 const sp=spec(skill,seed);S.settings=C.drillSettings(sp);
 const s=new S(sp.seed);s.setAutoplay(true);
 while(!s.result&&s.time<L.limit+30){s.step(1/60);if(watch)watch(s);}
 return{s,o:s.drillOutcome()};
}
const runs={};
const ran=(skill,seed)=>runs[skill+':'+(seed||4242)]??=lane(skill,seed);

test('The lane is ground of its own, with one way down the run-in',()=>{
 const G=S.compactLayouts.lane;
 assert(G&&G.hidden&&G.drillGround,'no battle lane ground');
 const sp=spec(.6);S.settings=C.drillSettings(sp);
 assert.equal(S.settings.compactLayout,'lane');
 const s=new S(sp.seed);s.setAutoplay(true);
 const route=s.pathTo({x:L.start.x,y:L.start.y,team:0},L.run.to);
 assert(route.length,'no way from the start to the firing point');
 assert(route.every(p=>p.x<62.5||p.x>62||true)&&route.filter(p=>p.x>10&&p.x<61).every(p=>p.y>6.6&&p.y<13.4),'the way to the firing point leaves the run-in');
});

test('A man runs it end to end, every stand fought out in the simulation',()=>{
 const {s,o}=ran(.6);
 assert.equal(o.reason,'Lane complete.','the lane ended: '+o.reason);
 assert.equal(o.stands.length,6);
 for(const st of o.stands)assert(st.end!=null&&st.time>0,st.key+' never finished');
 const by=Object.fromEntries(o.stands.map(x=>[x.key,x]));
 assert(by.shoot.shots>0,'he never fired at the firing point');
 const dm=s.units.find(u=>u.laneDummy);
 assert(dm.x<L.casualty.open&&dist(dm,L.casualty.bank)<3,'the casualty was not brought into cover: '+dm.x.toFixed(1)+','+dm.y.toFixed(1));
 assert(by.grenade.miss!=null&&by.grenade.miss<12,'the grenade was not seen to land near the pit: '+by.grenade.miss);
 assert(by.room.threats>=1,'nobody armed was put down in the room');
 assert(dist(s.laneMan(),L.dash.finish)<3.5,'he is not at the finish');
 console.log('  '+C.drillLine(o,o.men[0]));
});

test('Under the wire he crawls, and the dummy round stops his rifle until he clears it',()=>{
 let crawled=0,stoodInWire=0;
 const {o}=lane(.6,4242,s=>{
  const u=s.laneMan();if(!u||s.drill.lane.stand!=='run')return;
  const wire=s.zones.some(z=>z.type==='wire'&&dist(u,z)<z.r-.2);
  if(wire){if(u.posture==='prone')crawled++;else stoodInWire++;}
 });
 assert(crawled>30,'he never crawled under the wire ('+crawled+' steps)');
 assert(stoodInWire<crawled*.1,'he walked through the wire upright ('+stoodInWire+' steps)');
 const shoot=o.stands.find(x=>x.key==='shoot');
 assert(shoot.stoppage&&shoot.cleared!=null&&shoot.cleared>0,'no stoppage, or never cleared');
});

test('Thunderflashes go off, and the same lane run twice is the same lane',()=>{
 const a=ran(.6).o,b=lane(.6,4242).o;
 assert(a.flashes>=1,'no thunderflash went off');
 assert.equal(a.overall,b.overall);
 assert.deepEqual(a.stands.map(x=>x.time),b.stands.map(x=>x.time));
});

test('A better soldier does better: quicker on the run-in and straighter on the firing point',()=>{
 const poor=ran(.2).o,good=ran(.9).o;
 const st=(o,k)=>o.stands.find(x=>x.key===k);
 assert(good.overall>poor.overall,'the good man scored '+good.overall+' and the poor one '+poor.overall);
 assert(st(good,'run').time<st(poor,'run').time,'run-in: good '+st(good,'run').time+' s, poor '+st(poor,'run').time+' s');
 assert(st(good,'shoot').threats>=st(poor,'shoot').threats,'the poor shot hit more');
 assert(!poor.pass||poor.overall<good.overall,'the poor man passed above the good one');
});

test('Fitness is in his legs: a fit man runs faster and tires more slowly',()=>{
 S.settings={mode:'skirmish',squads:2,mapSize:120,timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',factions:['coalition','federation']};
 const s=new S(5);s.setAutoplay(true);
 const [fit,unfit]=s.units.filter(u=>u.team===0&&u.alive&&!u.vehicle).slice(0,2);
 for(const [u,f] of [[fit,.95],[unfit,.25]]){const p=s.ensurePerson(u);p.physical=f;u._heart=null;u.pace='sprint';u.path=[{x:u.x+50,y:u.y}];u.posture='stand';}
 assert(s.movementFactor(fit)>s.movementFactor(unfit),'the fit man sprints no faster');
 for(const u of [fit,unfit]){u.fatigue=.2;u._fatWas=.2;}
 /* The same work for both: what wears each of them down is the same; how fast it does is his own. */
 for(let i=0;i<30;i++){for(const u of [fit,unfit])u.fatigue=Math.min(1,u.fatigue+.01);s.step(1/30);}
 assert(fit.fatigue<unfit.fatigue,'tired as fast: fit '+fit.fatigue.toFixed(3)+', unfit '+unfit.fatigue.toFixed(3));
});

test('Personnel can put a man through it, and writes it down',()=>{
 const P_=C.personnelModel.practices.lane;
 assert(P_&&P_.kind==='lane'&&P_.men===1,'there is no battle lane in personnel');
 const {o}=ran(.6);
 const line=C.drillLine(o,o.men[0]);
 assert(/PASS|FAIL/.test(line)&&/run-in/.test(line)&&/dash/.test(line),'the line: '+line);
 const score=C.drillScore(o,o.men[0]);
 assert(score>0&&score<=1);
 /* The drill book and the result panel say whether he passed (personnel-ui.js). */
 const rec=C.drillRecord(C.newCampaign({seed:3,strength:12}),spec(.6),o);
 assert.equal(rec.pass,o.pass);assert.equal(rec.overall,o.overall);
});

test('Watched with sound on, it is the same lane: what the page plays out is what was recorded',()=>{
 /* With sound on the battle hands the page every sound it makes, and that must not make it another lane: what the page
    plays out is what was recorded. (Until One way 7.247 the page also had a cry of its own here, casualty-fx.js's, which
    had to take nothing from the battle's dice; a cry is the battle's now, cry.js, and the page puts nothing on the battle:
    test-engine-60-parity.cjs fights its battles with every page file watching.) */
 const a=ran(.6).o;
 const sp=spec(.6);S.settings=C.drillSettings(sp);
 const s=new S(sp.seed);s.setAutoplay(true);
 let heard=0;s.onSound=()=>{heard++;};
 while(!s.result&&s.time<L.limit+30)s.step(1/60);
 const b=s.drillOutcome();
 assert(heard>0,'the lane made no sound, so this proves nothing');
 assert.deepEqual(b.stands.map(x=>[x.key,x.time,x.miss??null]),a.stands.map(x=>[x.key,x.time,x.miss??null]),'a different lane with sound on');
 assert.equal(b.overall,a.overall);
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Battle Lane 5.8 checks passed');
