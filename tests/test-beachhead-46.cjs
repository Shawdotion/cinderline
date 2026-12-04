/* Beachhead 4.6 — the men on the beach.

   What these check: that the lane cleared by night and what the reconnaissance found of the mines are on the company's
   map, and that the briefing and the plan agree — bounding by teams only under fire, and the stretch they make
   for not behind a plotted field; that a man off the ramp heads straight in, and waist-deep under fire wades on with
   his rifle up; that nobody but a medic goes back onto the sand for a casualty while the beach is being fought for,
   and nobody puts up a tent or goes for the dead; that a man with no way to a casualty leaves him and goes back to his
   section; that the landing's commander counts the men still in the craft, never gives ground into the sea, holds at
   the wall when there are more of them and goes when their fire slackens, by his army's habit; that an objective is
   covered, on a beach, only by what can see it; that a section crossing the sand goes round a field it knows of rather than
   waiting for a lane to be prodded; that at the wall a section spreads out along it; and that across the sand, in a
   whole landing, nobody bounds with nobody firing and almost nobody nurses.

   Shape and direction, not golden numbers: who wins a landing is odds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,B=S.beachModel,H=S.beachheadModel;
let n=0;const only=process.env.ONLY?new RegExp(process.env.ONLY):null;
function test(name,f){if(only&&!only.test(name))return;f();console.log('PASS '+name);n++;}
const run=(s,seconds,until)=>{for(let i=0;i<seconds*30&&!s.result;i++){s.step(1/30);if(until&&until())return true;}return false;};
function beach(seed,prep,squads,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:squads||6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:prep||{},...extra};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',...extra};
 return new S(seed);
}
const ashore=s=>s.units.filter(u=>u.team===0&&u.landedAt!=null&&u.alive&&!u.incapacitated&&!u.mounted);
const quiet=u=>{u.path=[];u.errand=null;u.treating=null;u.dragging=null;u.carryingFor=null;u.suppression=0;u.pinned=false;u.slot=null;};

/* ---- the plan and the map ------------------------------------------------------------------------------------ */
test('The lane cleared by night and what the swimmers found of the mines are on our map; bounding only under fire',()=>{
 const s=beach(2,{recon:true,lane:true},6);
 const lanes=(s.lanes||[]).filter(l=>l.team===0&&l.night);
 assert.equal(lanes.length,1,'the night lane is not on our map');
 assert(s.landing.plotted>=Math.ceil(s.minefields.length*.5),'the reconnaissance plotted '+s.landing.plotted+' of '+s.minefields.length+' fields');
 const G=S.mineGeometry;
 for(const c of s.landing.craft){
  const t=s.commandNet.squads[c.squad].order.task;
  assert.notEqual(t.bound,'always','a section briefed to bound across the sand whatever is happening');
  assert(!s.minefields.some(f=>f.known[0]&&(G.inField(f,t.at)||G.inField(f,{x:t.at.x-4,y:t.at.y}))),'briefed to a stretch of the wall behind a plotted field');
 }
 const onLane=s.landing.craft.find(c=>Math.abs(c.y-79)<3);
 if(onLane)assert(/lane/.test(s.commandNet.squads[onLane.squad].order.task.reason),'the craft grounding on the lane did not send its section up it');
 /* Without a reconnaissance nothing of the mines is known. */
 const blind=beach(2,{},6);
 assert.equal(blind.landing.plotted,0,'mines plotted with no reconnaissance');
 assert(blind.minefields.every(f=>!f.known[0]),'a field known with no reconnaissance');
});

test('Off the ramp he heads straight in; waist-deep under fire he wades on, rifle up',()=>{
 const s=beach(3,{recon:true},4);
 assert(run(s,40,()=>ashore(s).length>0),'nobody came off a ramp');
 const u=ashore(s)[0];
 assert(u.path.length>0||u.x>B.line(u.y),'he stood at the foot of the ramp');
 /* In the water to his waist, pinned. */
 let x=null;for(let t=10;t<40;t+=.5)if(s.seaDepth(t,u.y)>H.deep+.1){x=t;}
 assert(x!=null,'test set-up: no water that deep');
 Object.assign(u,{x,y:u.y,path:[],suppression:.95,pinned:true,posture:'stand',roe:'free'});
 assert.equal(s.reflex(u),true,'the reflex did not take him');
 assert(u.path.length>0,'he stopped in the water');
 assert.equal(u.posture,'stand');
 assert.equal(u.roe,'hold','firing from the water');
});

/* ---- the wounded ------------------------------------------------------------------------------------------------ */
test('Nobody stops for anybody on the beach: the man beside him, or along the wall; a medic a little way out; no tent and no dead',()=>{
 const s=beach(4,{recon:true},4);
 assert(run(s,60,()=>ashore(s).length>=4),'not enough men ashore');
 const men=ashore(s);
 const rifle=men.find(u=>u.weapon!=='MEDIC');
 const v=men.find(u=>u!==rifle&&u.weapon!=='MEDIC');
 assert(rifle&&v,'test set-up');
 quiet(rifle);
 const foot=s.standable({x:B.wall-1.5,y:60});
 Object.assign(rifle,{x:foot.x,y:foot.y});
 /* A man down out on the sand, twenty metres in front of the wall. */
 Object.assign(v,{x:62,y:60});s.addWound(v,'legs',1.5,'projectile',0,null);
 assert.equal(s.beachCareOk(rifle,v),false,'a rifleman at the wall would go back onto the sand for him');
 assert.notEqual(s.findCasualty(rifle),v,'a rifleman went back onto the sand');
 /* Beside him. */
 Object.assign(v,{x:foot.x-1.5,y:foot.y+1.5});
 assert.equal(s.beachCareOk(rifle,v),true,'not the man beside him either');
 /* Along the wall, in its lee. */
 Object.assign(v,{x:foot.x,y:foot.y+8});
 assert.equal(s.beachCareOk(rifle,v),true,'not the man along the wall');
 /* A medic goes out a little way, not to the water's edge. */
 const medic={...rifle,weapon:'MEDIC'};
 Object.assign(v,{x:B.wall-12,y:60});
 assert.equal(s.beachCareOk(medic,v),true,'a medic would not go a dozen metres out');
 Object.assign(v,{x:B.line(60)+2,y:60});
 assert.equal(s.beachCareOk(medic,v),false,'a medic went to the water\'s edge');
 assert.deepEqual(s.pitchParty(s.medService(0)),[],'a tent being put up in the middle of the assault');
 assert.equal(s.bodyToFetch(rifle,s.medService(0)),null,'a man sent for the dead in the middle of the assault');
});

test('A man with no way to a casualty leaves him to somebody else and goes back to his section',()=>{
 const s=field(9);
 const u=s.units.find(x=>x.team===0&&x.alive),v=s.units.find(x=>x.team===0&&x.alive&&x!==u);
 quiet(u);Object.assign(u,{x:60,y:60});
 /* A man down inside a box of concrete. */
 Object.assign(v,{x:72,y:60});
 for(const [dx,dy,w,d] of [[-2.2,0,.6,5],[2.2,0,.6,5],[0,-2.2,5,.6],[0,2.2,5,.6]])s.object(72+dx,60+dy,w,d,3,'concrete',99999);
 s.rebuildSpatial();
 s.addWound(v,'legs',1.6,'projectile',0,null);
 assert(v.incapacitated||v.vitals.bleed>.0009,'test set-up: he is not a casualty');
 /* (Cry 7.33: a man goes only to a casualty he knows of, seen, heard or told, cry.js knowsCasualty.) The concrete hides
    him, so he saw him go down before he lay inside it: his own eyes, the true place. */
 (u.knowDown??={})[v.id]={x:v.x,y:v.y,t:s.time,how:'seen'};
 u.careAt=0;
 const r=s.casualtyCare(u);
 assert.equal(r,false,'he stood on an errand to a man there is no way to');
 assert(u.careSkip&&u.careSkip[v.id]>s.time,'not left for somebody else');
 assert.notEqual(s.findCasualty(u),v,'sent straight back to him');
});

/* ---- the commander --------------------------------------------------------------------------------------------- */
test('The landing\'s commander counts the men in the craft, never gives ground into the sea, holds when outnumbered and goes when the fire slackens',()=>{
 const s=beach(5,{recon:true},6);
 /* Before the first ramp: nobody lost. */
 assert(!['defensive','withdraw'].includes(s.commanderStance(0).key),'defensive before the first ramp went down');
 assert(run(s,60,()=>ashore(s).length>=8),'not enough men ashore');
 const real=s.believedStrength;
 for(const u of ashore(s))u.suppression=0;
 s.believedStrength=()=>200;
 assert.equal(s.commanderStance(0).key,'hold','outnumbered at the wall and not holding');
 s.believedStrength=()=>.5;
 const go=s.commanderStance(0).key;
 assert(['balanced','aggressive','concentrate'].includes(go),'their fire has gone and he is not going: '+go);
 /* The Compact's habit: careful — fire first, not a rush. */
 if(s.factionOf(0).doctrine.stance==='careful')assert.equal(go,'balanced','the Compact rushed it');
 /* Most of the company down: still not giving ground. */
 let k=0;for(const u of s.units)if(u.team===0&&!u.mounted&&u.alive&&k++%4){u.alive=false;u.dead=true;}
 s.believedStrength=()=>3;
 assert(!['defensive','withdraw'].includes(s.commanderStance(0).key),'giving ground into the sea');
 s.believedStrength=real;
 /* A Fifth landing goes in on the odds a careful army would fire first at. */
 const f=beach(5,{recon:true},6,{factions:['legion','federation']});
 run(f,60,()=>ashore(f).length>=8);
 for(const u of ashore(f))u.suppression=0;
 f.believedStrength=()=>Math.max(1,ashore(f).length/1.3);
 assert.equal(f.commanderStance(0).key,'aggressive','the Fifth did not go in');
});

test('A company still in its carriers is a company, not a beaten one',()=>{
 const s=field(11);
 for(const u of s.units)if(u.team===0){u.mounted=true;u.embarkedUnit=true;u.alive=false;}
 assert(!['defensive','withdraw'].includes(s.commanderStance(0).key),'a mounted company read as down to nothing');
});

test('On a beach an objective is covered only by what can see it',()=>{
 const s=field(13);
 /* A line across open ground, found rather than assumed. */
 let o=null,r=null;
 for(let y=12;y<s.map.h-12&&!o;y+=4){const a={x:40,y},b={x:110,y,r:12};if(s.coversObjective(a,b)){r=a;o=b;}}
 assert(o,'test set-up: no open line across this field');
 s.object(75,o.y,1,40,4,'concrete',99999);s.rebuildSpatial();
 assert.equal(s.coversObjective(r,o),false,'covered through a wall');
});

/* ---- the sand and the wall ----------------------------------------------------------------------------------------- */
test('A section crossing the sand to the wall goes round a field it knows of; it does not wait for a lane to be prodded',()=>{
 const s=beach(6,{recon:true},6);
 assert(run(s,80,()=>ashore(s).length>=10),'not enough men ashore');
 const sec=Object.values(s.sectionAI).find(x=>x.team===0&&x.task&&x.task.type==='MOVE'&&/^Off the sand/.test(x.task.reason||''));
 assert(sec,'test set-up: no section crossing the sand');
 const f=s.minefields[0];f.known[0]=true;
 /* Its men standing in it, the way they get there before anybody knows. */
 const men=s.sectionMembers(sec.key);
 men.forEach((u,i)=>Object.assign(u,{x:f.x+(i%2?-1:1),y:f.y+i*.6,path:[]}));
 sec.centre={x:f.x,y:f.y};sec.task={...sec.task,at:s.standable({x:B.wall-1.5,y:f.y})};sec.breachCheckAt=0;
 const r=s.sectionBreach(sec);
 assert(!r||r.kind==='wire','a section on the sand waiting for a lane to be prodded through a field: '+(r&&r.kind));
});

test('At the foot of the wall a section spreads out along it: a row of men on the defence\'s mortar map is not a knot',()=>{
 const s=beach(7,{recon:true},4);
 const three=()=>[...new Set(ashore(s).map(u=>u.squad))].find(k=>ashore(s).filter(u=>u.squad===k).length>=3);
 assert(run(s,120,()=>!!three()),'no three men of a section ashore');
 const key=three(),sec=s.sectionState(key);
 const men=ashore(s).filter(u=>u.squad===key);
 const at=s.standable({x:B.wall-1.5,y:90});
 s.lineSlots(sec,men,at,{x:B.wall+40,y:90},{task:'test-wall',threat:{x:B.wall+40,y:90}});
 const slots=men.map(u=>u.slot);
 let closest=Infinity;
 for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++)closest=Math.min(closest,dist(slots[i],slots[j]));
 assert(closest>=S.beachheadModel.spread.gap-.6,'two men '+closest.toFixed(1)+' m apart at the wall');
});

test('A mine goes off: the men near it on the beach go still on their knees, not on their feet',()=>{
 const s=beach(8,{recon:true},4);
 assert(run(s,40,()=>ashore(s).length>0),'nobody ashore');
 const u=ashore(s)[0];quiet(u);
 Object.assign(u,{x:70,y:60,posture:'stand',freezeUntil:s.time+4});
 s.thinkUnit(u);
 assert.equal(u.posture,'crouch','stood up on the open beach after a mine');
});

/* ---- a landing ----------------------------------------------------------------------------------------------------- */
test('Across the sand, in a whole landing: nobody bounding with nobody firing, and almost nobody nursing on it',()=>{
 /* Three landings, pooled (Footing 6.0.1): one seed is one landing's luck. On seed 1 the defenders' machine gun at
    the north end of the beach can now fire over its own sandbags (the wall in front of it is stepped down the slope,
    where 6.0 held it level at the height of its middle, 5 cm higher), and the first wave dies on the sand. */
 let sand=0,bounding=0,care=0,down=0;
 for(const seed of [1,2,3]){
  const s=beach(seed,{recon:true,lane:true},6);
  for(let i=0;i<150*30&&!s.result;i++){
   s.step(1/30);
   if(i%15)continue;
   for(const v of s.units)if(v.team===0&&v.landedAt!=null&&!v.dead&&(v.incapacitated||v.wounds&&v.wounds.length)&&v.x<B.wall-2.2&&s.seaDepth(v.x,v.y)<=.6)down++;
   for(const u of ashore(s)){
    if(!(u.x<B.wall-2.2)||s.seaDepth(u.x,u.y)>.6)continue;
    sand++;
    /* Bounding is for under fire: with the enemy reported close in the last half minute (by anybody — the company's
       picture is the section's), and for twenty seconds after; with nothing reported for longer than that, it runs. */
    const sec=s.sectionAI[u.squad];
    if(/Bounding forward|covering the moving team/.test(u.intent||'')&&sec&&(!sec.threat||s.time-sec.threat.time>55))bounding++;
    if(u.treating!=null&&u.treating!==u.id||u.dragging!=null||u.errand&&u.errand.care!=null)care++;
   }
  }
 }
 assert(sand>200,'test set-up: hardly anybody on the sand ('+sand+')');
 assert(bounding<sand*.02,'bounding across the sand with nobody firing: '+bounding+' of '+sand);
 /* "Almost nobody", for the wounded there are to tend. The share of the landing's man-time spent tending somebody on
    the sand went with how many lay wounded on it, not with whether anybody stopped who should not: 6.0's landings ran
    4-18% over ten seeds, and with bodies under the men (Move 6.1), whose wounded lie longer on the sand, 6-21%, the
    same 0.1-0.6 man tending for each man lying there either way. So it is read against the wounded: fewer than three
    men in four tending (or going to) each man down on the sand; a landing that stopped for its casualties would have
    more than one at every one. */
 assert(care<down*.75,'nursing on the sand: '+care+' samples tending against '+down+' of men lying wounded on it ('+sand+' on it in all)');
});

console.log(n+' passed');
