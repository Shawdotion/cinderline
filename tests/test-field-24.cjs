/* Field 2.4 — vehicles that drive, a company that trains together, a way out, and the man in the hands.

   What these check: that two hulls cannot occupy the same ground and a vehicle turns at a rate rather
   than snapping round; that only a launcher's rocket makes a crew smoke and move; that a two-man carry
   keeps the second man at the first man's back; that a weapon is held in the hands, the way its kind is
   held; that a company can break off an operation and carry its wounded out, and that the other side
   notices and decides from its own picture whether to follow; that a company raised through the depot
   is all men who passed out of it, organised by the syndicates they trained in; that the war starts
   with fewer vehicles on both sides; and that a starred man's record and the hospital follow him.
   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
/* The depot's force-on-force bouts are decided on paper in this file: what is checked here is
   courses, postings and the founding over hundreds of campaigns, and fighting every bout of every
   one of them in full took minutes. The fights themselves are test-exercise-26.cjs. */
if(globalThis.CinderCampaign&&CinderCampaign.exerciseModel)CinderCampaign.exerciseModel.simulate=false;
require('../game/ragdoll.js');
const S=CinderSim.Simulation,{dist}=CinderSim,C=globalThis.CinderCampaign,RD=globalThis.CinderRagdoll;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'full',fireSupport:'none',...extra};
 return new S(seed);
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
function campaignBattle(c,seed){
 const st=C.operationSettings(c);
 S.settings={...st,environment:st.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 return new S(seed||((c.seed+c.operation*7919)>>>0));
}
const quiet=s=>{for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}for(const v of s.vehicles)if(v.team===1)v.editorRemoved=true;};

/* ---- driving ------------------------------------------------------------------------------------ */

test('Two vehicles ordered to the same place do not end up in the same place',()=>{
 const s=field(4242,{transport:'full'});
 quiet(s);s.step(1/30);
 const mine=s.vehicles.filter(v=>v.team===0&&v.hp>0).slice(0,3);
 assert(mine.length>=2,'not enough vehicles to test with');
 const at={x:s.map.w/2,y:s.map.h/2};
 s.groupOrder(mine.map(v=>v.id),'move',at);
 let overlapFrames=0;
 for(let i=0;i<30*70;i++){
  s.step(1/30);
  for(let a=0;a<mine.length;a++)for(let b=a+1;b<mine.length;b++){
   const p=mine[a],q=mine[b];
   if(S.obbOverlap(p.x,p.y,p.angle||0,p.w/2,p.d/2,q.x,q.y,q.angle||0,q.w/2,q.d/2))overlapFrames++;
  }
 }
 assert.equal(overlapFrames,0,'hulls overlapped for '+overlapFrames+' frames');
 const near=mine.filter(v=>dist(v,at)<25).length;
 assert(near>=2,'only '+near+' of '+mine.length+' got anywhere near the ordered place');
});

test('A vehicle turns at a rate, and does not spin round in a frame',()=>{
 const s=field(4242,{transport:'full'});
 quiet(s);s.step(1/30);
 const v=s.vehicles.find(x=>x.team===0&&x.vehicleClass==='utility');
 for(const o of s.vehicles)if(o!==v)o.editorRemoved=true;
 s.groupOrder([v.id],'move',{x:v.x-Math.cos(v.angle)*40,y:v.y-Math.sin(v.angle)*40+20});
 let worst=0,prev=v.angle||0;
 for(let i=0;i<30*20;i++){
  s.step(1/30);
  const a=v.angle||0,d=Math.abs(Math.atan2(Math.sin(a-prev),Math.cos(a-prev)));
  worst=Math.max(worst,d);prev=a;
 }
 assert(worst<.08,'turned '+worst.toFixed(2)+' rad in one frame');
});

test('Only a rocket from a launcher makes a crew smoke and move; a shell does not',()=>{
 const s=field(4242);
 const v=s.vehicles.find(x=>x.team===0);
 const gun=s.vehicles.find(x=>x.team===1);
 const at=s.units.find(u=>u.team===1);
 const shell={kind:'rocket',round:'he',team:1,owner:gun.id,x:v.x+40,y:v.y,z:1.5,vx:-1100,vy:0,vz:0};
 const rocket={kind:'rocket',team:1,owner:at.id,x:v.x+40,y:v.y,z:1.5,vx:-115,vy:0,vz:0};
 at.weapon='AT';
 s.projectiles=[shell];
 assert.equal(s.incomingRocket(v),null,'a tank shell was taken for a rocket');
 s.projectiles=[rocket];
 assert(s.incomingRocket(v),'a launcher rocket was not noticed');
});

/* ---- the carry ------------------------------------------------------------------------------------ */

test('On a two-man carry the second man walks at the first man\'s back',()=>{
 const s=field(911);
 quiet(s);
 const blue=s.units.filter(u=>u.team===0&&u.alive);
 const [lead,partner,patient]=blue;
 for(const u of blue.slice(3)){u.alive=false;u.editorRemoved=true;}
 Object.assign(lead,{x:40,y:40,path:[]});Object.assign(partner,{x:42,y:43,path:[]});
 Object.assign(patient,{x:41,y:40.5,alive:false,incapacitated:true,posture:'prone'});
 patient.vitals.chest=.5;patient.vitals.bleed=0;
 s.findCarryPartner=()=>partner;
 s.dragDestination=()=>({x:40,y:10,rear:true});
 assert(s.beginDrag(lead,patient),'the carry did not start');
 assert.equal(lead.carryMethod,'pair');
 const lags=[];
 for(let i=0;i<30*50;i++){
  s.step(1/30);
  if(lead.dragging==null)break;
  if(!(lead.liftUntil>s.time))lags.push(s.pairLag(lead,partner));
 }
 lags.sort((a,b)=>a-b);
 assert(lags.length>100,'the carry did not go anywhere');
 assert(lags[Math.floor(lags.length*.9)]<1.4,'the second man was more than 1.4 m off his place a tenth of the time: '+lags[Math.floor(lags.length*.9)].toFixed(2));
});

test('A man already carrying for somebody is not recruited by somebody else',()=>{
 const s=field(911);
 const [a,b,c1,c2]=s.units.filter(u=>u.team===0&&u.alive);
 c1.incapacitated=true;c2.incapacitated=true;
 b.x=a.x+1;b.y=a.y;
 a.dragging=c1.id;a.carryMethod='pair';a.carryPartner=b.id;b.carryingFor=a.id;
 const other=s.units.find(u=>u.team===0&&u.alive&&u!==a&&u!==b&&u!==c1&&u!==c2);
 other.x=b.x+1;other.y=b.y;
 const picked=s.findCarryPartner(other,c2);
 assert.notEqual(picked,b,'the second man of one carry was taken for another');
});

/* ---- the weapon in his hands --------------------------------------------------------------------------- */

test('A weapon is in his hands, at its own length, and held the way its kind is held',()=>{
 const pose=new Float32Array(RD.JOINTS*3),J=RD.J;
 const at=j=>[pose[j*3],pose[j*3+1],pose[j*3+2]];
 const lineDist=j=>{const a=at(J.butt),b=at(J.muzzle),p=at(j);const v=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
  const l2=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];let t=((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1]+(p[2]-a[2])*v[2])/l2;t=Math.max(0,Math.min(1,t));
  return Math.hypot(p[0]-a[0]-v[0]*t,p[1]-a[1]-v[1]*t,p[2]-a[2]-v[2]*t);};
 for(const [weapon,id] of [['RIFLE','m4a1'],['RIFLE','ak74'],['MG','pkm'],['MARKSMAN','svd'],['AT','rpg7'],['PISTOL','m9']])
  for(const posture of ['stand','crouch','prone'])for(const aiming of [true,false]){
   RD.livingPose(pose,{x:0,y:0,g:0,facing:0,posture,aiming,moving:!aiming,pace:'walk',weapon,weaponId:id});
   const len=Math.hypot(...at(J.muzzle).map((v,i)=>v-at(J.butt)[i]));
   assert(Math.abs(len-RD.GUNS[id].len)<1e-6,id+' is not its own length');
   assert(lineDist(J.rHa)<.1,id+' '+posture+(aiming?' aiming':'')+': the firing hand is off the weapon');
   if(!(weapon==='AT'&&!aiming&&posture!=='prone'))assert(lineDist(J.lHa)<.1,id+' '+posture+(aiming?' aiming':'')+': the other hand is off the weapon');
   // Aimed, the muzzle is out in front of him.
   if(aiming)assert(at(J.muzzle)[0]>at(J.chest)[0]+.2,id+' '+posture+': aimed and the muzzle is not in front of him');
  }
 // At the low ready a rifle points at the ground ahead, not the sky.
 RD.livingPose(pose,{x:0,y:0,g:0,facing:0,posture:'stand',aiming:false,moving:true,pace:'walk',weapon:'RIFLE',weaponId:'m4a1'});
 assert(at(J.muzzle)[2]<at(J.butt)[2]-.2,'a rifle at the low ready points up');
 // A pistol is out in the hands at arm's length, not held against the shoulder like a short rifle.
 RD.livingPose(pose,{x:0,y:0,g:0,facing:0,posture:'stand',aiming:true,weapon:'PISTOL',weaponId:'m9'});
 assert(at(J.butt)[0]>.4,'a pistol is fired from the shoulder');
});

/* ---- breaking off ------------------------------------------------------------------------------------- */

test('A company can break off an operation, and carries its wounded out as it goes',()=>{
 /* Campaign seed 12 since 7.9.1. On seed 11 the battle parts from 7.8's at 13 s (three men crossing to a new section are
    given their route once a second, not at every think, reorganisation.js), and that company, less hurt, is off the
    field in under four minutes having carried nobody. Over seeds 11 to 16 the withdrawal carried 30 wounded off in 7.8
    and 32 in 7.9.1, with a seed of none in each (UPDATE-ASKED-791.md). */
 const c=C.newCampaign({seed:12,strength:64});
 const s=campaignBattle(c);s.reinsDefault='auto';
 run(s,45);
 assert(!s.result&&!s.decided,'the operation was over before the test could withdraw from it');
 /* Wounded to carry, stated rather than rolled: since 2.5 the company starts the battle under its
    own commanders instead of a ten-second handover, and on this seed nobody has been hit by the
    time the order goes. Three men near our own start line go down, as men do. */
 const edge=s.bases[0];
 const rear=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved&&!u.incapacitated)
  .sort((a,b)=>Math.abs(a.x-edge)-Math.abs(b.x-edge)).slice(0,3);
 /* Down, however the leg wound's own roll falls (Minds 5.2 gave the dice to each man and moved it): a second wound
    for a man the first left on his feet. */
 for(const u of rear)for(let k=0;k<4&&!(u.incapacitated||u.injury&&u.injury.mobility!=='walk');k++)s.addWound(u,'legs',1.45,'projectile',0,null);
 /* Down: since Theatre 5.0 (injuries.js) a man whose leg will not hold him is down on the ground and fighting from
    it if he can, not out of the fight — and in a withdrawal he is one of the men to be carried out. */
 assert(rear.every(u=>u.incapacitated||u.injury&&u.injury.mobility!=='walk'),'the wounds did not put them down');
 const r=s.orderWithdrawal(0);
 assert(!r.error,r.error);
 assert(s.orderWithdrawal(0).error,'withdrawal was ordered twice');
 for(let i=0;i<30*600&&!s.result;i++)s.step(1/30);
 assert(s.result,'the withdrawal never finished');
 assert(/withdrew/i.test(s.endReason),'the operation did not end as a withdrawal: '+s.endReason);
 const st=s.retreatStatus();
 /* 18 (6.3.2): with bodies (physique.js) a carry goes at the bearers' strength against the weight of the man carried, and
    on this seed 19 get off where 20 and more did with the standard man. */
 assert(st.off>=18,'only '+st.off+' got off the field');
 assert(st.carriedOff>=1,'nobody was carried out');
 const out=s.campaignOutcome();
 const withdrew=out.soldiers.filter(x=>x.withdrew);
 assert(withdrew.length>=20,'the outcome does not know who withdrew');
 assert(withdrew.every(x=>x.state!=='DEAD'),'a man who walked off the field was recorded dead');
});

test('They notice from what their men see, and follow only if their own picture says they can',()=>{
 const strong=C.newCampaign({seed:7,strength:18});
 const s=campaignBattle(strong);s.reinsDefault='auto';
 /* Since Combined Arms 3.0 a carrier's crew reports what it sees on the company net, and a commander who
    can see that he is outnumbered three to two holds at his start line rather than attacking into it —
    and a company that has not left its start line is off the field before anybody sees it go. This is
    about noticing a withdrawal from contact, so the company is made to press on until it is in contact
    away from its own line, and then told to get out. */
 S.stances.pressOn={...S.stances.aggressive,key:'pressOn',attackRatio:.2};
 s.stances[0]='pressOn';
 const inContact=()=>s.units.some(u=>u.alive&&u.team===1&&(u.seen||[]).some(id=>{const b=s.units[id];return b&&b.team===0&&Math.abs(b.x-s.bases[0])>45;}));
 for(let i=0;i<30*120&&!s.result&&!inContact();i++)s.step(1/30);
 run(s,5);
 delete S.stances.pressOn;s.stances[0]='balanced';
 if(s.result||s.decided)return;                      // nothing to break off from on this seed
 s.orderWithdrawal(0);
 assert.equal(s.retreatStatus().noticed,false,'they knew at the instant of the order');
 for(let i=0;i<30*120&&s.retreat.pursuing==null&&!s.result;i++)s.step(1/30);
 assert(s.retreat.pursuing!=null,'they never decided anything');
 assert(s.retreat.why&&/of ours|men/.test(s.retreat.why),'the decision does not say why');
 // Against a force they believe is much bigger than theirs, they do not come.
 const t=campaignBattle(C.newCampaign({seed:7,strength:64}));t.reinsDefault='auto';
 run(t,30);
 if(t.result||t.decided)return;
 t.orderWithdrawal(0);
 t.retreat.noticedAt=t.time;
 for(const u of t.units)if(u.team===1&&u.alive&&t.units.filter(v=>v.team===1&&v.alive).indexOf(u)>2){u.alive=false;u.editorRemoved=true;}
 t.retreatDecide();
 assert.equal(t.retreat.pursuing,false,'three men chased a company');
});

/* ---- the company, raised through the depot ------------------------------------------------------------- */

test('Nobody is on the roll who has not passed out of the depot, and nothing happens until they have',()=>{
 const c=C.newCampaign({seed:21,strength:48,founding:true});
 assert.equal(c.roster.length,0,'men were on the roll before the course had passed out');
 assert(C.foundingPending(c));
 assert.equal(C.holdLine(c),null,'a week was held with no company');
 assert(c.founding.enlisted>48,'no more were enlisted than were wanted, on a course that costs men');
 C.foundingToBoard(c);
 assert(!C.foundingPending(c),'the course never finished');
 assert(c.roster.length>=36&&c.roster.length<=48,'raised '+c.roster.length+' of 48');
 assert(c.roster.every(m=>m.academy&&m.academy.founding&&m.academy.course&&m.academy.syndicate),'somebody on the roll did not pass out of the founding course');
 assert(C.holdLine(c),'the raised company cannot hold a week');
});

test('They fight in the syndicates they trained in, and start with a bond',()=>{
 const c=C.newCampaign({seed:21,strength:48,founding:true});
 C.foundingToBoard(c);
 const o=C.orbatOf(c);
 const sections=o.sections.filter(s=>s.type!=='depot'&&s.members.length);
 const home=sections.map(s=>s.members.filter(id=>{const m=c.roster.find(x=>x.id===id);
  return m&&m.academy.course+' · '+m.academy.syndicate===s.syndicate;}).length/s.members.length);
 const mostly=home.filter(h=>h>=.4).length;
 assert(mostly>=sections.length*.6,'only '+mostly+' of '+sections.length+' sections are mostly one syndicate');
 const [a,b]=o.sections[0].members;
 const ma=c.roster.find(x=>x.id===a),mb=c.roster.find(x=>x.id===b);
 if(ma.academy.syndicate===mb.academy.syndicate&&ma.academy.course===mb.academy.course)
  assert(C.bondBetween(c,a,b)>0,'two men from the same syndicate start as strangers');
 assert(Object.keys(c.bonds.pairs).length>c.roster.length,'hardly any bonds from fourteen weeks together');
 // The course picked some men for command; the sections are commanded by them where it can.
 const cmd=sections.filter(s=>{const m=c.roster.find(x=>x.id===s.commander);return m&&m.academy&&(m.academy.command||m.academy.commission);}).length;
 assert(cmd>=1,'no section is commanded by a man the course picked for it');
});

test('The war starts with fewer vehicles, on both sides',()=>{
 let total=0;
 for(let seed=1;seed<=30;seed++)total+=C.newCampaign({seed,strength:64}).vehicles;
 assert(total/30<=1.6,'a campaign starts with '+(total/30).toFixed(2)+' vehicles on average');
 const c=C.newCampaign({seed:11,strength:64});
 c.vehicles=3;
 const s=campaignBattle(c);
 const red=s.vehicles.filter(v=>v.team===1).length;
 assert(red<=C.opforOf(c).vehicles,'they fielded '+red+' vehicles with '+C.opforOf(c).vehicles+' on the front');
});

/* ---- the starred man, and after ------------------------------------------------------------------------ */

test('A starred man\'s record says who brought him out, and an invalided man can volunteer for a programme',()=>{
 const c=C.newCampaign({seed:3,strength:40});
 const [a,b]=c.roster;
 const soldiers=c.roster.map(s=>({id:s.id,state:'FIT'}));
 soldiers[0]={id:a.id,state:'WOUNDED',severity:'serious',extracted:true,extraction:{detachment:'HALYARD',method:'foot',seconds:90},
  wounds:[{region:'legs',severity:.9}]};
 soldiers[1]={id:b.id,state:'WOUNDED',severity:'light',wounds:[{region:'arms',severity:.3}]};
 C.applyOutcome(c,{result:'VICTORY',soldiers});
 assert.equal(a.starred&&a.starred.detachment,'HALYARD','the record does not say who went in for him');
 assert(C.offerResearch(c,a.id),'a man who is coming back anyway was put in the research ward');
 a.invalided=true;a.outFor=999;
 assert.equal(C.offerResearch(c,a.id),null);
 let guard=0;while(!a.research.result&&guard++<12)C.holdLine(c);
 assert(['RETURNED','FAILED','DIED'].includes(a.research.result),'the programme never ended');
 guard=0;while(b.state!=='FIT'&&guard++<6)C.holdLine(c);
 assert(C.hospitalRefreshable(c).includes(b),'a man back from a wound is not offered a refresher');
 assert.equal(C.sendToDepot(c,b.id),null);
 guard=0;while(b.retraining&&guard++<6)C.holdLine(c);
 assert(!b.retraining&&b.state==='FIT'&&b.academy.refresher,'the refresher did not come back to the company');
});

console.log(n+' vehicle, carry, weapon, withdrawal, founding and hospital checks passed');
