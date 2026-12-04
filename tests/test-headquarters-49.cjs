/* Headquarters 4.9 — the staff's work is what happens, the base, the depot and the Wing are ground that can be
   walked, a vehicle can be driven by hand, and the cyber cell's room is empty.

   Shape and direction, not golden numbers: that a staff of men better built for the work does more of it and the
   campaign shows it, that an overloaded cell falls behind, that a man posted to the staff is not fielded, that the
   people of a place get to where their day has them and the lights follow them, that a lorry goes where the pedals
   and the wheel send it and stops at a wall, and that a hull turned across the map blocks the ground it is on. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'portraits.js');
const S=CinderSim.Simulation;
const C=globalThis.CinderCampaign;
if(C&&C.exerciseModel)C.exerciseModel.simulate=false;
if(C&&C.wingModel)C.wingModel.simulate=false;
let n=0;function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;f();console.log('PASS '+name);n++;}
const M=C.staffModel;

function campaign(seed,opts){
 const c=C.newCampaign({seed,strength:64,vehicles:3,...(opts||{})});
 const home=Object.values(c.theatre.nodes).find(x=>x.held===0);
 home.facilities.workshop={built:0,condition:1};home.facilities.hospital={built:0,condition:1};
 return c;
}
function week(c,opt){
 opt=opt||{};
 const fit=C.available(c);let i=0;
 return C.applyOutcome(c,{result:opt.result||'DRAW',kind:opt.kind,soldiers:fit.map(s=>{const st=i<(opt.dead||0)?'DEAD':i<(opt.dead||0)+(opt.wounded||0)?'WOUNDED':'FIT';i++;
  return{id:s.id,state:st,severity:st==='WOUNDED'?(opt.severity||'serious'):null,kills:0,wounds:[]};}),
  vehiclesLost:opt.lost||0,expenditure:{},abandoned:{},helped:[],interrogations:opt.interrogations||0});
}
function setTalent(c,f){for(const p of C.staffOf(c).people)for(const k of Object.keys(p.talent))p.talent[k]=f;}

/* ---- the staff --------------------------------------------------------------------------------------------- */

test('Every cell is staffed to its posts, and the cyber cell is a room with nobody in it',()=>{
 const c=campaign(11);
 const s=C.staffSummary(c);
 for(const [k,def] of Object.entries(M.cells))
  assert.equal(s.people.filter(p=>p.cell===k).length,def.posts(c),k+' is not at its establishment');
 assert(!M.cells.cyber,'a cyber cell has a work model');
 assert.equal(s.people.filter(p=>p.cell==='cyber').length,0,'somebody is posted to the cyber cell');
 assert.equal(s.cyber.staffed,false);
});

test('A man posted to the staff works in the headquarters and is not fielded',()=>{
 const c=campaign(12);
 const man=C.available(c)[5];
 assert.equal(C.staffPost(c,man.id,'intel'),null);
 assert.equal(man.hq,'intel');
 assert(!C.available(c).includes(man),'he is still on the fighting strength');
 const s=C.staffSummary(c);
 assert(s.people.some(p=>p.campaignId===man.id&&p.cell==='intel'),'he is not in the cell');
 assert.equal(s.people.filter(p=>p.cell==='intel').length,M.cells.intel.posts(c),'he did not take an attached man\'s post');
 C.staffPost(c,man.id,null);
 assert(C.available(c).includes(man),'back to the line did not put him back');
});

test('A staff of men built for the work keeps the other side\'s picture of us down; a weak one lets it grow',()=>{
 /* The mean of their picture over a dozen weeks, half of them quiet: run hard on one axis, it saturates whoever
    the staff are. */
 const run=f=>{let t=0,m=0;for(let k=0;k<8;k++){const c=campaign(300+k);setTalent(c,f);
  for(let w=0;w<12&&!c.over;w++){if(w%2)C.holdLine(c);else week(c,{wounded:2});C.staffOf(c).people.forEach(p=>{for(const q of Object.keys(p.talent))p.talent[q]=f;});t+=c.opfor.intel;m++;}}return t/m;};
 const weak=run(.2),strong=run(.85);
 assert(strong<weak-.04,'their picture should be clearer against a weak staff: weak '+weak.toFixed(3)+' strong '+strong.toFixed(3));
});

test('Our own picture is the collection as far as the intelligence cell worked it',()=>{
 const c=campaign(14);week(c,{interrogations:2});
 const W=C.staffWeek(c);
 assert(W.processed>0&&W.processed<=1,'processed '+W.processed);
 const f1=C.staffIntelFactor(c);
 c.staff.week.intelQuality=.3;
 assert(C.staffIntelFactor(c)<f1,'a poorly worked picture should count for less');
 assert(C.staffIntelFactor(c)>=M.effect.intelFloor);
});

test('The workshop makes a knocked-out vehicle good when the hours add up, faster with more and better fitters',()=>{
 const weeks=f=>{const c=campaign(21);setTalent(c,f);c.vehicles=2;c.vehicleWrecks=1;let w=0;
  while(c.vehicleWrecks>0&&w<20){week(c,{result:'HOLD'});w++;}return w;};
 const weak=weeks(.15),strong=weeks(.9);
 assert(strong<=weak,'better fitters should not be slower: weak '+weak+' strong '+strong);
 assert(strong>=1&&weak<20,'the vehicle should come back');
});

test('A fleet the fitters cannot keep up with breaks down more',()=>{
 const c=campaign(22);
 /* No workshop built: the company's own two fitters. */
 for(const node of Object.values(c.theatre.nodes))delete node.facilities.workshop;
 week(c);
 const fine=C.staffBreakdownFactor(c);
 c.transport.fleet.lorry=40;
 const W=C.staffPreview(c);
 assert(W.breakdownFactor>fine,'forty lorries on two fitters should be neglected: '+fine+' → '+W.breakdownFactor);
 assert(W.breakdownFactor<=M.workshop.neglect+1e-9);
});

test('An overloaded ward gives each man less, and less care is slower recovery',()=>{
 const c=campaign(31);
 /* Thirty men brought in at once. */
 const r=week(c,{wounded:30,severity:'critical'});
 const W=C.staffWeek(c);
 const short=W.care.filter(x=>x.share<.999).length;
 assert(short>0,'thirty critical cases on a ward of '+M.cells.medical.posts(c)+' orderlies should leave some short');
 assert(r.hospitalShort>0,'the report should say some were given less than they need');
});

test('A week of heavy casualty returns posts fewer men from the depot',()=>{
 const c=campaign(41);
 c.academy=c.academy||{};c.academy.posting=new Array(8).fill(null).map((_,i)=>({id:'x'+i}));
 setTalent(c,.2);
 C.staffSync(c);
 const quiet=C.staffPreview(c).postingCap;
 /* The orderly room's week with forty casualty returns and an attack's orders in it. */
 const before=c.operation;
 const report=week(c,{wounded:36,dead:4,result:'DEFEAT'});
 assert.equal(c.operation,before+1);
 const after=C.staffWeek(c).postingCap;
 assert(after<=quiet,'a week of returns should not post more: quiet '+quiet+' hard '+after);
 assert(report.staff&&report.staff.postings!=null,'the report should carry the staff\'s week');
});

test('A deception plan worked by a good operations room is harder to see through',()=>{
 const c=campaign(51);
 c.staff.week={op:c.operation,outcome:true,deceptionQuality:1.35,cells:{}};
 const good=C.staffDeceptionFactor(c);
 c.staff.week.deceptionQuality=.5;
 const poor=C.staffDeceptionFactor(c);
 assert(good<1&&poor>1,'good '+good+' poor '+poor);
});

/* ---- the places --------------------------------------------------------------------------------------------- */

function place(key,c,hour){S.settings=C.placeSettings(c,key,{hour});const sim=new S(4949);sim.setAutoplay(true);return sim;}
const run=(sim,s)=>{for(let i=0;i<s*30;i++)sim.step(1/30);};

test('The base is built: its rooms, its people from the campaign, the company\'s lorries on the park',()=>{
 const c=campaign(61);week(c,{wounded:4});
 const sim=place('base',c,10);
 const PL=sim.place;
 for(const k of ['ops','intel','cyber','signals','orderly','ward','qmstore','workshop','dorm1','kitchen','dining','guardroom'])assert(PL.rooms[k],'no '+k);
 assert(!PL.stations.some(s=>s.room==='cyber'),'the cyber cell has somewhere to work');
 const wounded=c.roster.filter(s=>s.state==='WOUNDED').length;
 assert.equal(PL.people.filter(p=>p.kind==='patient').length,wounded,'the ward is not the campaign\'s wounded');
 const lorries=Object.values(c.transport.fleet).reduce((a,b)=>a+b,0);
 assert.equal(sim.vehicles.filter(v=>v.vehicleClass==='lorry'&&!/^bn-/.test(v.id)).length,Math.min(8,lorries),'the park is not the fleet');
 assert(sim.units.every(u=>u.editorRemoved||u.team===0),'somebody of the other side is here');
});

test('Every station at the base can be walked to from the gate',()=>{
 const c=campaign(62);
 const sim=place('base',c,10);
 /* (the airbase 7.23: the compound stands at its origin on the field's map, and every figure of it is from there) */
 const O=sim.place.origin||{x:0,y:0};
 const from={x:O.x+80,y:O.y+110,team:0};
 let bad=[];
 for(const s of sim.place.stations){
  const go=s.approach||s;
  const p=sim.placePath(from,go);
  if(!p.length)bad.push(s.room+':'+s.kind);
 }
 assert.equal(bad.length,0,'unreachable: '+bad.slice(0,8).join(', '));
});

test('At work by mid-morning, in the cookhouse at dinner, asleep after lights out',()=>{
 const c=campaign(63);
 const at=(h,s)=>{const sim=place('base',c,h);run(sim,s||70);return sim;};
 const morning=at(10.2);
 const staff=morning.place.people.filter(p=>p.kind==='staff'&&!p.nightDuty);
 const working=staff.filter(p=>p.want&&p.want.work&&p.state==='there').length;
 assert(working>=staff.length*.6,'most of the staff should be at work at ten: '+working+' of '+staff.length);
 const dinner=at(12.75,40);
 const eating=dinner.place.people.filter(p=>p.want&&/meal/.test(p.wantKey)).length;
 assert(eating>=staff.length*.6,'most of them should be at dinner: '+eating);
 const night=at(23.5,60);
 const asleep=night.place.people.filter(p=>p.kind==='staff'&&p.want&&p.want.key==='sleep').length;
 const watch=night.place.people.filter(p=>p.want&&p.want.key==='watch').length;
 assert(asleep>=staff.length*.6,'most should be asleep at half eleven: '+asleep);
 assert(watch>=2,'the operations room and signals keep a watch through the night: '+watch);
});

test('The lights follow the people: the barrack rooms go dark at lights out, the empty cyber cell stays dark',()=>{
 const c=campaign(64);
 const sim=place('base',c,21);run(sim,30);
 const lit=key=>sim.power.lights.filter(l=>l.roomKey===key&&l.lit).length;
 const dormBefore=lit('dorm1');
 assert(dormBefore>0,'the barrack room should be lit in the evening with men in it');
 assert.equal(lit('cyber'),0,'the cyber cell is lit');
 sim.placeSetHour(23.2);run(sim,40);
 assert.equal(lit('dorm1'),0,'lights out');
 assert(lit('ward')>0,'the ward keeps a light for the orderly');
});

test('The same week and the same seed are the same base',()=>{
 const c=campaign(65);
 const a=place('base',c,9),b=place('base',c,9);run(a,20);run(b,20);
 const pos=s=>s.place.people.map(p=>{const u=s.units[p.unit];return u.x.toFixed(3)+','+u.y.toFixed(3);}).join(';');
 assert.equal(pos(a),pos(b));
});

test('The depot and the Wing are built and their people are the schools\' own',()=>{
 const c=C.newCampaign({seed:1007,strength:64,founding:true});C.foundingToBoard(c);
 for(let w=0;w<20&&!c.over;w++){if(w===3){for(const s of C.available(c))s.operations=(s.operations||0)+1;if(c.foothold)c.foothold.state='WON';}
  if(w>3)for(const s of C.available(c))if((s.id.charCodeAt(1)+w)%3===0)s.operations=(s.operations||0)+1;C.holdLine(c);}
 const depot=place('depot',c,10);
 const scene=C.academyScene(c);
 const cap=S.placeModel.maxPeople;
 if(scene.people.length+1<=cap)assert.equal(depot.place.people.filter(p=>p.kind==='candidate').length,scene.people.filter(p=>!p.staff).length,"the depot's candidates");
 else assert.equal(depot.place.people.length,cap,'a full depot should be filled to the cap');
 for(const k of ['square','class1','range','engineer','assault','lines1','dining'])assert(depot.place.rooms[k],'no '+k+' at the depot');
 run(depot,30);
 assert(depot.place.people.every(p=>{const u=depot.units[p.unit];return Number.isFinite(u.x)&&Number.isFinite(u.y);}));
 const wing=place('wing',c,11);
 const ws=C.wingScene(c);
 assert.equal(wing.place.people.length,Math.min(ws.people.length+1,cap),'the Wing\'s people, and its guard');
 for(const k of ['lines','planning','office','house1','demolitions','shed'])assert(wing.place.rooms[k],'no '+k+' at the Wing');
 assert(wing.relief.length>=3,'the Wing has no hills');
 run(wing,30);
});

test('A walker\'s route at the base goes through doors, not walls',()=>{
 const c=campaign(66);
 const sim=place('base',c,10);
 const O=sim.place.origin||{x:0,y:0};
 const p=sim.placePath({x:O.x+16,y:O.y+12},{x:O.x+14,y:O.y+25});            // from the operations room to signals
 assert(p.length>1,'no route');
 let at={x:O.x+16,y:O.y+12};
 for(const q of p){assert(sim.placeClear(at,q),'a leg of the route goes through something: '+JSON.stringify(at)+' → '+JSON.stringify(q));at=q;}
});

/* ---- driving ------------------------------------------------------------------------------------------------- */

test('A lorry goes where the pedals and the wheel send it, and stops against a wall',()=>{
 const c=campaign(71);
 const sim=place('base',c,10);
 const v=sim.vehicles.find(v=>v.vehicleClass==='lorry');
 assert(v&&sim.takeWheel(v),'cannot take the wheel');
 const x0=v.x,y0=v.y,a0=v.angle;
 v.hand.throttle=1;run(sim,3);
 assert(Math.hypot(v.x-x0,v.y-y0)>4,'it did not move');
 assert(v.speedNow>3,'it did not get up speed: '+v.speedNow);
 const a1=v.angle;v.hand.steer=1;run(sim,1.5);
 assert(v.angle>a1+.05,'steering right should turn it clockwise on the ground (ψ growing)');
 /* Now straight at the generator shed's wall, and keep the foot down. */
 const O=sim.place.origin||{x:0,y:0};
 v.hand.steer=0;v.x=O.x+126;v.y=O.y+42;v.angle=0;v.speedNow=0;run(sim,6);
 assert(v.x<O.x+131.5,'it drove through the wall: '+(v.x-O.x).toFixed(1));
 sim.leaveWheel(v);
 assert(!v.handDriven);
 void a0;
});

test('A man is blocked by a hull turned across the map where the hull is, not where it would be facing east',()=>{
 const s=new S(1);
 s.vehicles=[{id:'t',x:50,y:50,w:7.2,d:2.45,h:2.9,angle:Math.PI/2,hp:500,vehicle:true}];
 assert(s.blockedByVehicle(50,52.5,.25,false),'the length of a north-south hull should block');
 assert(!s.blockedByVehicle(52.6,50,.25,false),'beside a north-south hull should be free');
});

console.log(n+' Headquarters 4.9 checks passed');
