/* Shores 5.9 — landings of every kind on coasts drawn for the battle.

   Shape and direction, not golden numbers: that every coast is built from its own plan and its shore is data the sight
   workers can be handed; that the tide moves; that each doctrine keeps its landing table, its first men ashore close to
   H-hour whatever they came in; that the carriers bring their sections ashore and the men count as landed; that the
   helicopters land with the first wave; that a coxswain steers for a gap in the obstacles he can see; that a burst is
   worked out against the man — safe in his hole and under a bunker's roof, in danger standing in the open; that under
   shellfire a man in his hole stays in it and a medic still goes; that what the swimmers found is in the company's
   picture when the boats go in; that a company commander goes by what he can see; that a lane goes through the gap in a
   wall, not into it, and is made by the section's own man; that a doctrine drawn at random is a doctrine and the
   coast suits it; and that the men of 1944 carry 1944's rifles. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,SH=S.shoreModel;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function landing(extra,seed){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'landing',
  compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',fires:'off',drones:1,factions:['coalition','federation'],
  squads:6,landingScale:'company',landingPrep:{recon:true},...extra};
 const s=new S(seed);s.setAutoplay(true);return s;
}
const run=(s,until,stop)=>{while(s.time<until&&!s.result){s.step(1/30);if(stop&&stop(s))break;}return s;};
const doctrine=(d,coast,seed)=>landing({coast,landingDoctrine:d,landingDefence:'period',landingWeight:'followon'},seed);

test('Every coast is built from its own plan, and its shore is data the sight workers can be handed',()=>{
 for(const kind of SH.order){
  const s=landing({coast:kind},3);
  assert(s.shore&&s.shore.rows,kind+': no shore rows');
  assert.equal(s.coastReport().kind,kind);
  assert.doesNotThrow(()=>structuredClone(s.shore),kind+': the shore cannot be cloned');
  for(const y of [10,s.map.h/2,s.map.h-10]){
   assert(s.shoreDeep(y)<s.shoreLine(y),kind+': deep water landward of the edge at '+y);
   assert(s.shoreLine(y)<s.beachCover(y),kind+': the water is over the top of the beach at '+y);
  }
  const e=s.beachFeatures.exits[0][0];
  assert(e,kind+': no way off the beach');
  const from={x:s.shoreLine(e.y)+3,y:e.y},to={x:s.beachCover(e.y)+30,y:e.y};
  assert(s.pathTo(from,to).length,kind+': no way on foot from the water through the '+s.beachExitWord());
 }
 const classic=landing({},3);
 assert.doesNotThrow(()=>structuredClone(classic.shore),'the first beach\'s shore cannot be cloned');
});

test('A man climbs a sea wall or a wall of logs; a vehicle goes round by a gap; nobody climbs a promenade',()=>{
 for(const [coast,climbs] of [['wall',true],['atoll',true],['town',false]]){
  const s=landing({coast},1),y=41,c=s.beachCover(y);
  const wall=s.objects.find(o=>o.climb&&Math.abs(o.y-y)<o.d/2&&Math.abs(o.x-c)<3);
  assert.equal(!!wall,climbs,coast+': '+(climbs?'no climbable cover at '+y:'a climbable wall where there should be none'));
  if(!climbs)continue;
  const man=s.pathTo({x:c-3,y},{x:c+6,y});
  assert(man.length&&man.every(p=>Math.abs(p.y-y)<3),coast+': a man went round instead of over');
  const truck=s.pathTo({x:c-6,y,navRadius:1.6},{x:c+8,y},true);
  assert(!truck.length||truck.some(p=>Math.abs(p.y-y)>=3),coast+': a vehicle drove through the wall');
  assert(s.blocked(Math.round(wall.x),Math.round(wall.y),1.6,true),coast+': the wall does not stop a vehicle');
 }
});

test('The tide comes in or goes out under the battle',()=>{
 const s=landing({coast:'wall'},2),was=s.shore.level,rising=s.shore.tide.rate>0;
 run(s,150);
 assert(Math.abs(s.shore.level-was)>.03,'the tide did not move: '+was+' → '+s.shore.level);
 assert.equal(s.shore.level>was,rising,'the tide went the wrong way');
});

test('Each doctrine keeps its table: its first men ashore close to H-hour, whatever they came in',()=>{
 const homes={neptune:'wall',pacific:'atoll',envelopment:'marsh',horizon:'town',vir:'marsh',next:'wall'};
 for(const [d,coast] of Object.entries(homes)){
  const s=doctrine(d,coast,4);
  const firstTroops=Math.min(...S.landingDoctrines[d].serials.filter(x=>x.sections).map(x=>x.at));
  assert.equal(s.landing.touchdown,S.landingHour+firstTroops,d+': the fire plan is not timed by the table');
  run(s,150,x=>x.units.some(u=>u.team===0&&u.landedAt!=null));
  const first=s.time;
  assert(first>=S.landingHour-15&&first<=S.landingHour+40,d+': the first men landed at '+first.toFixed(1)+' s');
  console.log('  '+d.padEnd(12)+coast.padEnd(7)+'first ashore at '+first.toFixed(1)+' s');
 }
});

test('The carriers bring their sections ashore, and the men out of them have landed',()=>{
 const s=doctrine('pacific','atoll',5);
 const serials=s.landing.vehicleSerials.filter(v=>v.men&&v.men.length);
 assert(serials.length,'no carrier has a section');
 run(s,8);
 const v=s.vehicles.find(x=>x.landingVehicle&&x.vehicleClass==='terrapin');
 assert(v,'no tractor in the water');
 const seated=(v.occupants||[]).filter(o=>!o.dismounted);
 assert(seated.length&&seated.every(o=>o.unitId!=null),'a tractor went in with seats filled by nobody: '+seated.length);
 run(s,140);
 const out=serials.flatMap(x=>x.men).map(id=>s.units[id]).filter(u=>u.landedAt!=null);
 assert(out.length>=12,'only '+out.length+' men out of the tractors by '+Math.round(s.time)+' s');
 const launched=serials.filter(x=>x.launched).flatMap(x=>x.men).map(id=>s.units[id]);
 assert(!launched.some(u=>/Waiting to go in/.test(u.intent||'')&&!u.dead),'a man of a launched tractor never left the ship');
});

test('The helicopters land with the first wave, not a minute before it',()=>{
 const s=doctrine('envelopment','marsh',4);
 /* ...and a section waiting for them, or for its carrier, is aboard: counted in its section and its side. */
 run(s,3);
 const waiting=[...s.landing.heliLifts.flatMap(l=>l.men),...s.landing.vehicleSerials.flatMap(v=>v.men||[])].map(id=>s.units[id]);
 assert(waiting.length&&waiting.every(u=>s.embarked(u)),'men waiting for their helicopters or carriers are not aboard anything');
 let landed=null;
 run(s,120,x=>{const h=(x.landing.helis||[]).find(h=>h.state==='LANDED');if(h&&landed==null)landed=x.time;return landed!=null;});
 assert(landed!=null,'no helicopter landed');
 assert(Math.abs(landed-s.landing.touchdown)<=18,'the helicopters landed at '+landed.toFixed(1)+' s against H-hour at '+s.landing.touchdown);
});

test('A coxswain steers for a gap in the obstacles he can see, rather than drop his ramp in front of them',()=>{
 const s=doctrine('neptune','wall',2);
 const F=s.beachFeatures,craft=s.landing.craft.filter(c=>c.spec&&c.spec.beaches!=='over');
 const steered=craft.filter(c=>c.steerY!=null);
 assert(steered.length,'nobody had a gap to steer for');
 const lvl=s.shore.level+.15;
 for(const c of steered){
  const stop=s.craftStop(c),half=c.spec.length/2;
  const inLane=F.foreshore.filter(o=>o.hp>0&&Math.abs(o.y-c.steerY)<=c.spec.beam/2+1.4&&o.x-half-2<stop&&o.x+half>=c.x&&s.heightAt(o.x,o.y)+o.h>lvl);
  assert(!inLane.length,c.id+' steered into a lane with an obstacle standing in it');
  assert(s.seaDepth(stop+half+.9,c.steerY)<1.3,c.id+' would put its men off in water over their chests');
 }
});

/* A field of its own for the bursts. */
function field(seed){
 S.settings={mode:'sandbox',sandboxEnvironment:'barren',mapSize:120,environment:'barren',trees:'none'};
 const s=new S(seed||1);s.units=[];s.objects=[];s.rebuildSpatial?.();return s;
}
function burstOn(make,k,trials){
 let down=0;
 for(let t=0;t<trials;t++){
  const s=field(1000+t),u=make(s,t);
  s._reliefIdx=null;s._reliefMax=null;s.rebuildSpatial?.();
  s.blast({x:60,y:44,z:s.heightAt(60,44)+.3,blastScale:k,owner:null,team:1});
  for(let i=0;i<60;i++)s.updateProjectiles?.(1/30);
  if(u.dead||u.incapacitated)down++;
 }
 return down;
}
test('A burst against a man: safe in the bottom of his hole and under a bunker\'s roof, in danger standing in the open',()=>{
 const at=(s,d,t)=>{const a=t*.7;return{x:60+Math.cos(a)*d,y:44+Math.sin(a)*d};};
 const hole=burstOn((s,t)=>{const p=at(s,5,t),u=s.newInfantry(0,'RIFLE','A',p);u.posture='prone';s.relief.push({x:u.x,y:u.y,r:1.15,h:-.95,micro:'pit'});return u;},1.8,20);
 const open=burstOn((s,t)=>{const u=s.newInfantry(0,'RIFLE','A',at(s,10,t));u.posture='stand';return u;},1.8,20);
 const roof=burstOn((s,t)=>{s.buildings.push({id:900,x:60.4,y:44.3,w:4.6,d:4.6,roof:2.3});const u=s.newInfantry(0,'RIFLE','A',{x:60.4+(t%3-1)*.8,y:44.3});u.posture='prone';return u;},1.05,20);
 console.log('  naval shell: prone in a hole at 5 m '+hole+'/20 down; standing in the open at 10 m '+open+'/20; rocket on a bunker\'s roof '+roof+'/20');
 assert(hole<=2,'a man in his hole went down to a shell 5 m off '+hole+' times in 20');
 assert(open>=3,'a man standing in the open 10 m from a naval shell went down only '+open+' times in 20');
 assert(roof<=1,'men under a bunker\'s roof went down to a rocket on it '+roof+' times in 20');
});

test('Under shellfire a man in his hole stays in it; a medic still goes',()=>{
 const s=field();
 const man=s.newInfantry(1,'RIFLE','R',{x:40,y:40});s.relief.push({x:40,y:40,r:1.1,h:-.95,micro:'pit'});
 const medic=s.newInfantry(1,'MEDIC','R',{x:50,y:40});
 s._reliefIdx=null;s._reliefMax=null;
 for(const u of [man,medic]){u.lastBurstNear=s.time;u.path=[{x:u.x+5,y:u.y},{x:u.x+10,y:u.y}];}
 s.thinkUnit(man);
 assert.equal(man.posture,'prone');
 assert(!man.path.length,'he walked out of his hole under the shellfire');
 medic.path=[{x:55,y:40},{x:60,y:40}];medic.lastBurstNear=s.time;
 s.thinkUnit(medic);
 assert(medic.path.length,'the medic stayed in his hole');
});

test('The defence\'s guns give themselves away by firing, and the fleet answers them',()=>{
 const s=doctrine('horizon','wall',3),sp=s.support[1];
 const kind=Object.keys(sp.available).find(k=>sp.available[k]>0);
 assert(kind,'the defence has no guns to answer');
 let found=0;
 for(let i=0;i<12;i++){
  sp.readyAt[kind]=0;sp.missions=[];
  const before=(s.landing.counter||[]).length;
  const said=s.callForFire(1,kind,{x:s.beachCover(60)-2,y:60},s.units.find(u=>u.team===1&&u.alive&&u.radio),{force:true});
  if(said==null&&(s.landing.counter||[]).length>before)found++;
  sp.available[kind]=Math.max(sp.available[kind],3);
 }
 assert(found>=3&&found<=11,'counter-battery found '+found+' of 12 missions');
 for(const c of s.landing.counter)c.at=s.time;
 const was=sp.available[kind];
 s.stepCounterBattery();
 assert(sp.readyAt[kind]>s.time+100,'answered, and still ready to fire in '+(sp.readyAt[kind]-s.time).toFixed(0)+' s');
 assert(sp.available[kind]<=was);
 assert((s.landing.fireLog||[]).some(e=>/found their (mortars|guns)/.test(e.text)),'nobody said so');
});

test('A company commander goes by what he can see, not by an old report from the boats',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'none',
  compactLayout:'',squads:3,mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(5);s.setAutoplay(true);run(s,25);
 const co=s.companyNode(0),cdr=s.companyCommander(0);
 assert(co&&cdr,'no company commander');
 co.readiness[cdr.squad]={time:0,men:0,x:0,y:0,pressure:0,ammo:1,status:null};
 const own=s.companySections(0).find(q=>q.key===cdr.squad);
 assert(own,'his own section is not on his list');
 const men=s.sectionMembers(cdr.squad);
 const cx=men.reduce((a,u)=>a+u.x,0)/men.length,cy=men.reduce((a,u)=>a+u.y,0)/men.length;
 assert(Math.hypot(own.at.x-cx,own.at.y-cy)<6,'he put his own section at '+own.at.x.toFixed(0)+','+own.at.y.toFixed(0)+', where an old report from nobody said, not with its men at '+cx.toFixed(0)+','+cy.toFixed(0));
});

test('A lane goes through the gap in a wall, not into the wall, and it is made by the section\'s own man',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'none',
  compactLayout:'',squads:3,mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(5);s.setAutoplay(true);run(s,3);
 const q=s.squads.find(x=>x.team===0),key=q.key,sec=s.sectionState(key);
 const men=s.sectionMembers(key).filter(u=>u.alive&&!u.incapacitated);
 const c={x:Math.round(men.reduce((a,u)=>a+u.x,0)/men.length),y:Math.round(men.reduce((a,u)=>a+u.y,0)/men.length)};
 const dir=c.x+40<s.map.w-4?1:-1,wx=c.x+dir*15;
 /* Open ground, and across it a wall with one gap in it, a little to one side of the straight way, in ground where a
    man has been lost to a mine. */
 s.objects=[];
 const wall=(y0,y1)=>s.objects.push({type:'wall',x:wx,y:(y0+y1)/2,w:1,d:y1-y0,h:3,z:0,hp:1e6,maxHp:1e6});
 wall(0,c.y+2);wall(c.y+4.5,s.map.h);
 s.rebuildSpatial();
 s.suspect[0].push({x:wx,y:c.y,r:10,time:s.time});
 sec.task={type:'MOVE',at:{x:c.x+dir*30,y:c.y},reason:'test'};sec.centre={...c};sec.breach=null;sec.breachCheckAt=0;sec.done=false;
 s.sectionBreach(sec);
 const b=sec.breach;
 assert(b,'no lane: the section did not see the suspect ground across its way');
 for(let k=0;k<=20;k++){
  const x=b.entry.x+(b.exit.x-b.entry.x)*k/20,y=b.entry.y+(b.exit.y-b.entry.y)*k/20;
  assert(!s.blocked(x,y,.3),'the lane runs into the wall at '+x.toFixed(1)+','+y.toFixed(1));
 }
 /* Its lane-maker goes off with another section: one of its own takes over, and he is not sent to the wounded. */
 const was=s.units[b.by],other=s.squads.find(x=>x.team===0&&x.key!==key);
 s.reassign(was,other.key);
 s.sectionBreach(sec);
 const now=s.units[sec.breach.by];
 assert(now!==was&&now.squad===key,'the section is still waiting on a man who has gone to '+other.key);
 const left=s.sectionMembers(key).filter(u=>u.alive&&!u.incapacitated&&u!==now&&u!==was&&!u.isCommander);
 const hurt=left[0],mate=left[1];
 Object.assign(hurt,{x:now.x+2,y:now.y});Object.assign(mate,{x:now.x,y:now.y+2});
 s.incapacitate(hurt,false,'test');
 assert.equal(s.findCasualty(mate),hurt,'nobody would go to the wounded man at all');
 assert(s.makingLane(now)&&s.findCasualty(now)===null,'the man making the lane is sent to the wounded');
});

test('What the swimmers found is in the company\'s picture when the boats go in',()=>{
 const s=landing({},2);
 assert(s.picture(0).length>0,'the reconnaissance reached nobody');
});

test('A doctrine drawn at random is a doctrine, the same for the same battle, and the coast is drawn to suit it',()=>{
 const set={scenario:'landing',landingDoctrine:'random',coast:'random'};
 for(let seed=1;seed<20;seed++){
  const k=S.doctrineKey(set,seed);
  assert(S.landingDoctrineOrder.includes(k),'not a doctrine: '+k);
  assert.equal(S.doctrineKey(set,seed),k);
 }
 let atoll=0;
 for(let seed=1;seed<=40;seed++)if(S.coastKey({scenario:'landing',landingDoctrine:'pacific',coast:'random'},seed)==='atoll')atoll++;
 assert(atoll>=20,'a storm landing drew a coral atoll '+atoll+' times in 40');
 assert.equal(S.coastKey({scenario:'none',coast:'atoll'},1),null,'a beach chosen as ground for something else is not the first beach');
});

test('The men of 1944 carry 1944\'s rifles, on both sides',()=>{
 const s=doctrine('neptune','wall',3);
 const blue=s.units.find(u=>u.team===0&&u.weapon==='RIFLE'),red=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 assert.equal(s.weaponOptions(blue)[0],'garand');
 assert.equal(s.weaponOptions(red)[0],'kar98');
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' Shores 5.9 checks passed');
