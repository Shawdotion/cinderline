/* Command Post 2.2 — finding their headquarters and keeping yours.

   A headquarters team sets up a command post piece by piece, and each piece does a job the rest of
   the simulation feels: the station relays the net and carries fire missions, the table sets how
   often the commander plans, the computers turn bearings into fixes. It is found the way command
   posts are found — its transmissions give bearings, a mast is seen, men at it are seen close to —
   and it is lost by being overrun or by losing both its officers. Shape and direction, not golden
   numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,HQ=S.hqModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function battle(seed,extra){
 S.settings={mode:'hq',environment:'winter',mapSize:360,squads:4,fireSupport:'mortars',...extra};
 return new S(seed||7);
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result&&!s.decided;i++)s.step(1/30);};
/* Everything of a command post up, at once, with its men in it. */
function openUp(s,team){
 const cp=s.hq.cp[team];
 for(const k of HQ.order){cp.fittings[k].built=true;cp.fittings[k].progress=1;}
 cp.dug=1;cp.state='OPEN';cp.openedAt=s.time;
 for(const u of s.hqMen(team)){u.x=cp.site.x;u.y=cp.site.y;u.path=[];}
 return cp;
}
const decided=s=>s.decided||(s.result?{result:s.result,reason:s.endReason}:null);

test('Each side raises a headquarters team and picks a site in its own half that it can reach',()=>{
 const s=battle(7);
 for(const team of [0,1]){
  const men=s.hqMen(team);
  assert.deepEqual(men.map(u=>u.hqRole).sort(),['commander','ew','ops','runner','signaller']);
  assert.equal(s.companyCommander(team).hqRole,'commander','the company is not commanded from the headquarters');
  const cp=s.hq.cp[team];
  assert(Math.sign(cp.site.x-s.map.w/2)===Math.sign(s.bases[team]-s.map.w/2),'side '+team+' set up in the other half');
  assert(s.pathTo(men[0],cp.site).length||dist(men[0],cp.site)<2,'the headquarters cannot get to its own command post');
 }
});

test('A command post is set up piece by piece, and opens with its station and its table',()=>{
 const s=battle(7);
 let opened=null;
 for(let i=0;i<240*30&&!opened;i++){s.step(1/30);if(s.hq.cp[0].state==='OPEN')opened=s.time;}
 assert(opened,'our command post never opened');
 const cp=s.hq.cp[0];
 assert(cp.fittings.radio.built&&cp.fittings.table.built);
 assert(opened>20,'it went up in '+Math.round(opened)+' s, which is not setting anything up');
});

test('What it does: the station relays the net, carries fire missions, and the table sets the pace',()=>{
 const s=battle(8);
 s.weather='STORM';
 const cp=openUp(s,0);
 s.hq.mast[0]=true;s.hq.emcon[0]='free';
 /* Two of ours at opposite ends of the map, out of each other's range in a storm. (The sky wave 7.41: out of range in
    a storm is the old 600 m rule's, with radio-net.ts off; with it on, a VHF set crosses the map in any weather and the
    radio model's relays are test-wave-741.cjs's to check.) */
 const M=S.radioLinkModel,was=M&&M.on;if(M)M.on=false;
 const [a,b]=s.units.filter(u=>u.team===0&&!u.hqRole&&u.alive).slice(0,2);
 a.radio=b.radio=true;
 a.x=6;a.y=6;b.x=s.map.w-6;b.y=s.map.h-6;
 cp.site.x=s.map.w/2;cp.site.y=s.map.h/2;for(const u of s.hqMen(0)){u.x=cp.site.x;u.y=cp.site.y;}
 const relayed=s.radioLink(a,b);
 assert(relayed&&relayed.via==='cp','the command post station did not relay the net');
 cp.fittings.radio.destroyed=true;
 assert(!s.radioLink(a,b),'the net was relayed by a station that has been destroyed');
 if(M)M.on=was;
 const refused=s.callForFire(0,'mortar',{x:s.map.w*.8,y:s.map.h/2},null,{});
 assert(typeof refused==='string'&&/command post/.test(refused),'a fire mission went out with the station down: '+refused);
 cp.fittings.radio.destroyed=false;
 assert(s.tableWorking(0));
 const cdr=s.companyCommander(0);cdr.x=cp.site.x+30;
 assert(!s.tableWorking(0),'the commander is planning at a table he is thirty metres from');
});

test('Their transmissions give bearings, and two sites far apart cross them into a fix near the truth',()=>{
 const s=battle(9);
 const theirs=openUp(s,1);
 const mine=openUp(s,0);
 s.hq.mast[1]=true;s.hq.emcon[1]='free';
 const ew=s.hqMan(0,'ew');
 /* A hundred metres off to the side, the way an EW operator places himself for a cross. */
 ew.x=mine.site.x;ew.y=mine.site.y>s.map.h/2?mine.site.y-100:mine.site.y+100;ew.path=[];
 for(let i=0;i<12;i++){s.time+=1;s.emit(1,theirs.site,'mast',true);}
 const fix=s.computeFix(0);
 assert(fix,'no fix from two direction finders a hundred metres apart');
 const off=dist(fix,theirs.site);
 assert(off<Math.max(40,fix.err*1.5),'the fix is '+Math.round(off)+' m from their command post with a stated error of '+Math.round(fix.err));
 /* One site alone is a line, not a point. */
 const s2=battle(9);
 const t2=openUp(s2,1);s2.hq.mast[1]=true;
 const e2=s2.hqMan(0,'ew');e2.path=[];
 s2.hq.cp[0].fittings.computers.built=false;
 for(let i=0;i<12;i++){s2.time+=1;s2.emit(1,t2.site,'mast',true);}
 assert(s2.hq.intel[0].bearings.length>0,'the EW operator heard nothing');
 assert(!s2.computeFix(0),'a single direction finder produced a fix');
});

test('Radio discipline: silent puts nothing on the air and sends orders by runner; restricted cuts the returns',()=>{
 const s=battle(10);
 openUp(s,0);
 const cdr=s.companyCommander(0);
 /* A leader far enough off to need the radio and with a working link to the commander: radio range
    falls through every wall, and the 2.3 district has walls enough that the first man more than
    forty metres off may simply not be on the net. What is tested here is emission control. */
 /* ...judged with the station on the low power restricted working uses, because that is when his
    returns are sent. */
 s.hq.emcon[0]='restricted';
 const leader=s.units.find(u=>{
  if(u.team!==0||u.hqRole||!u.alive||dist(u,cdr)<=40)return false;
  const had=u.radio;u.radio=true;
  if(s.radioLink(u,cdr))return true;
  u.radio=had;return false;
 });
 s.hq.emcon[0]='free';
 assert(leader,'nobody far enough off had a radio link to the commander');
 s.hq.emcon[0]='silent';
 const before=s.hq.emissions.length;
 assert(s.sendCommandMessage(cdr,leader,'ORDER',{task:null}));
 const sent=s.commandNet.messages[s.commandNet.messages.length-1];
 assert.equal(sent.link,'runner');
 assert(sent.at-s.time>HQ.runner.base,'a runner covered the distance instantly');
 assert.equal(s.hq.emissions.length,before,'radio silence put something on the air');
 s.hq.emcon[0]='restricted';
 const out=[];for(let i=0;i<3;i++){out.push(s.sendCommandMessage(leader,cdr,'SITREP',{}));s.time+=2;}
 assert.deepEqual(out.map(Boolean),[true,false,false],'restricted did not hold back the routine returns');
});

test('A mast on the skyline is seen; men at a command post are only identified close to',()=>{
 const s=battle(11);
 const cp=openUp(s,1);
 const scout=s.units.find(u=>u.team===0&&!u.hqRole&&u.alive);
 for(const u of s.units)if(u!==scout&&u.team===0){u.alive=false;u.editorRemoved=true;}
 const clear=(d)=>{for(const a of [0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5]){const p={x:cp.site.x+Math.cos(a)*d,y:cp.site.y+Math.sin(a)*d};
  if(p.x<4||p.y<4||p.x>s.map.w-4||p.y>s.map.h-4||s.blocked(p.x,p.y,.4))continue;
  if(!s.ray({x:p.x,y:p.y,z:(s.heightAt(p.x,p.y)||0)+1.65},{x:cp.site.x,y:cp.site.y,z:s.cpRoof(cp)+5}))return p;}return null;};
 const spot=clear(150);
 assert(spot,'no open ground 150 m from their command post to look from');
 Object.assign(scout,spot);scout.posture='stand';
 s.hq.mast[1]=false;s.hqSightings(0);
 assert(!s.hq.intel[0].sighted,'a lowered mast was seen');
 s.hq.mast[1]=true;s.hqSightings(0);
 assert(s.hq.intel[0].sighted&&/mast/.test(s.hq.intel[0].sighted.how),'a mast in plain sight at 150 m was not seen');
 /* Their men, seen at a distance, are men. */
 s.hq.intel[0].sighted=null;s.hq.mast[1]=false;
 scout.seen=s.hqMen(1).map(u=>u.id);
 s.hqSightings(0);
 assert(!s.hq.intel[0].sighted,'men seen 150 m away were identified as a command post');
});

test('Shelling wrecks what is in it; the headquarters moves and sets up again with what is left',()=>{
 const s=battle(12);
 const cp=openUp(s,0);
 const at=s.fittingAt(cp,'radio');
 /* The headquarters men are next door when it lands — otherwise the same shell ends the battle,
    which is true, and not what this is about. */
 const away=s.standable({x:cp.site.x,y:cp.site.y+14});
 for(const u of s.hqMen(0)){u.x=away.x;u.y=away.y;u.path=[];}
 s.blast({x:at.x,y:at.y,z:(s.heightAt(at.x,at.y)||0)+.4,blastScale:1.6,team:1,owner:null});
 /* ...and they come back once the fragments have stopped flying, not in the same instant: the
    casing is still in the air for a fraction of a second after the burst. */
 for(let i=0;i<30;i++){for(const u of s.hqMen(0)){u.x=away.x;u.y=away.y;u.path=[];}s.step(1/30);}
 for(const u of s.hqMen(0)){u.x=cp.site.x;u.y=cp.site.y;}
 assert(cp.fittings.radio.destroyed,'a shell on the radio did not destroy it');
 assert(!s.stationOnline(0));
 assert.equal(s.hqJump(0,null),null);
 assert.equal(s.hq.cp[0].state,'PACKING');
 /* A test of the move, not of the battle round it: with the other side on the field, whether the
    headquarters gets through to its new site is the fight's business — on this seed it walked into a
    firefight and lost three men to a burst, which is the fight working, and which changes with every
    change to how men fight. So the other side is taken off, and the battle is not allowed to end. */
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 for(const v of s.units)if(v.team===1){v.alive=false;v.editorRemoved=true;}
 for(const v of s.vehicles||[])if(v.team===1){v.alive=false;v.editorRemoved=true;}
 s.incoming=[];
 run(s,HQ.pack+1);
 assert.equal(s.hq.cp[0].state,'MOVING');
 for(let i=0;i<240*30&&s.hq.cp[0].state==='MOVING';i++)s.step(1/30);
 const next=s.hq.cp[0];
 assert.equal(next.state,'ESTABLISHING','the headquarters never set up again');
 assert(dist(next.site,cp.site)>=HQ.jump.away*.9,'it moved '+Math.round(dist(next.site,cp.site))+' m');
 assert(next.fittings.radio.destroyed,'a destroyed station came back to life at the new site');
});

test('Overrun: their men in it with none of ours there, for long enough, takes it and ends it',()=>{
 const s=battle(13);
 const cp=openUp(s,0);
 for(const u of s.units)u.roe='hold';
 for(const u of s.units.filter(u=>u.team===0&&dist(u,cp.site)<HQ.overrun.guard+2)){u.x=cp.site.x+40;u.path=[];}
 const reds=s.units.filter(u=>u.team===1&&!u.hqRole&&u.alive).slice(0,2);
 const hold=()=>{reds.forEach((u,i)=>{u.x=cp.site.x+i;u.y=cp.site.y;u.path=[];});for(const u of s.units)if(u.team===0&&dist(u,cp.site)<HQ.overrun.guard+1){u.x=cp.site.x+40;u.path=[];}};
 for(let i=0;i<(HQ.overrun.hold+2)*30&&!decided(s);i++){hold();s.step(1/30);}
 assert.equal(s.hq.cp[0].state,'OVERRUN');
 assert.equal(decided(s)?.result,'DEFEAT');
 assert.match(decided(s).reason,/overrun/);
});

test('Losing both its officers is losing the command',()=>{
 const s=battle(14);
 for(const role of ['commander','ops']){const u=s.hqMan(1,role);u.alive=false;u.dead=true;}
 run(s,1);
 assert.equal(decided(s)?.result,'VICTORY');
 assert.match(decided(s).reason,/commander and operations officer/);
 /* One of them is not enough: the operations officer takes over. */
 const s2=battle(15);
 const cdr=s2.hqMan(0,'commander');cdr.alive=false;cdr.dead=true;
 run(s2,15);
 assert(!decided(s2),'losing the commander alone lost the battle');
 assert.equal(s2.companyCommander(0)?.hqRole,'ops','the operations officer did not take over the company');
});

test('A whole battle stays finite, and the side knows only what it has found',()=>{
 const s=battle(16);
 s.setAutoplay(true);
 run(s,300);
 for(const u of s.units)assert([u.x,u.y,u.hp].every(Number.isFinite),'a man has a non-finite state');
 const st=s.hqStatus(0);
 assert(st&&st.cp&&st.fittings!==null);
 assert(s.stats.shots>0,'nobody fired');
 const t=s.huntTarget(0);
 if(t)assert(Number.isFinite(t.x)&&Number.isFinite(t.err));
});

console.log(n+' command post checks passed');
