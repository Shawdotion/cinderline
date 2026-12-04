/* Pristan 7.10: shapes and directions. A mission at Pristan is a night already going on, and a plan made from what our side
   believes of it: THE BARGE sets up the garrison asleep and at its posts, our boats cast off at the edge, and a plan read
   from the picture, not the truth. The place is a thing in the battle: its barge's deck is dry and a charge under her
   waterline floods her until she goes down. The other side lives by what reaches it: a shot wakes some sleepers by its
   level and each man's own draw, a suppressed one hardly any; a yard dog barks at a stranger and not at its own people.
   The kit does what each trade does: a boat lands its men, an H-60 ropes eight men down from a hover, an armed H-60 is not
   given fire close to our men unless the risk is accepted, a SEAL's carbine is quiet and still cracks (the subsonic load
   does not), and cold water takes a man's heat where a drysuit keeps it.
   node tests/test-pristan-710.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* THE BARGE on the map, by its own settings; `life` false leaves the night out (for the checks that only need the place and
   the kit, which are then cheap to step) */
function battle(seed,o){
 o=o||{};const was=S.lifeModel.on;
 if(o.life===false)S.lifeModel.on=false;
 try{S.settings=JSON.parse(JSON.stringify(S.pristanSettings({mission:'barge',trade:o.trade||'seal',seed})));const s=new S(seed);s.setAutoplay(true);return s;}
 finally{S.lifeModel.on=was;}
}
const run=(s,t,f)=>{const n=Math.round(t*30);for(let i=0;i<n&&!s.result;i++){s.step(1/30);if(f&&f(s))return true;}return false;};

test('THE BARGE: a night already going on, our boats at the edge, a plan read from what we believe',()=>{
 const s=battle(11),M=s.pristan,L=s.life;
 assert.equal(s.scenario,'pristan');assert.equal(M.mission,'barge');assert.ok(M.idsOk,'every man\'s id is his place in the list');
 /* the night: most of the garrison and the town asleep as rows, the guard awake at its posts, the island's two men */
 const asleep=L.people.filter(p=>p.state==='asleep').length,awake=L.units.length;
 assert.ok(asleep>awake*5,'asleep as rows '+asleep+', awake as units '+awake);
 assert.ok(L.posts.length>=5&&L.posts.every(p=>p.sentries.length>0),'every post manned');
 assert.equal(M.op.men.length,2,'the island post\'s two men');
 /* our side: eight in two boats they drive, the swimmers kitted; their launch at its mooring */
 const J=M.job,boats=J.boats.map(id=>s.rcById(id));
 assert.equal(J.team.length,8);assert.ok(boats.every(c=>c&&c.kind==='crrc'&&c.seats.filter(q=>q.id!=null).length===4),'four aboard each boat');
 for(const id of J.swimmers){const u=s.unitById(id);assert.ok(u.fins&&u.rebreather&&u.immersion==='drysuit'&&!u.armour.plate,'a SEAL swimmer on a rebreather, no plates');}
 assert.ok(M.launch&&s.rcById(M.launch.id).team===1,'their launch on the water');
 /* the plan: from the picture (the eyes it reckons are the posts we believe in, each with an age), not the truth */
 const P0=M.plan;
 assert.equal(P0.insertion,'water');assert.equal(P0.swim.side,'west','the swimmers to her river side');
 assert.ok(P0.swim.entry.y<J.hull.y0&&P0.swim.pickup.y>J.hull.y1,'in above her for the current to bring them on, the boats below');
 assert.equal(P0.eyes.filter(e=>e.kind==='post').length,M.believed.posts.length,'the planner\'s posts are the ones we believe in');
 assert.ok(M.believed.posts.every(p=>p.age>0),'each with its age');
 /* thirty steps a second, held there; the boats under way; the tally for the panel */
 run(s,20);
 assert.equal(s.stepSeconds,1/30,'still thirty a second after battle-scale.js would have looked again');
 assert.ok(boats.some(c=>c.y>J.start.y+5),'the boats are drifting down');
 const T=s.pristanTally();
 assert.equal(T.start,'03:20');assert.ok(T.traffic.length>0&&T.traffic.every(l=>l.source&&l.what&&l.old>=0),'our traffic with source and age');
 assert.ok(T.believed.posts.n===M.believed.posts.length&&T.believed.posts.oldest>=T.believed.posts.newest);
 assert.equal(T.result,null);assert.ok(T.measures&&T.measures.barge&&T.measures.team.men===8);
});

test('the barge\'s deck is dry over the water, and two charges under her waterline flood her until she goes down',()=>{
 const s=battle(11,{life:false}),H=s.pristan.job.hull;
 /* on her deck beside the holds (a hold's floor is lower, and dry too) */
 const mid={x:H.x0+.6,y:(H.y0+H.y1)/2},hold=H.holds[1],deck0=H.deckZ;
 assert.ok(s.waterDepth(mid.x,mid.y)<.3,'dry on her deck');assert.ok(Math.abs(s.heightAt(mid.x,mid.y)-H.deckZ)<.3,'at her deck\'s height: '+s.heightAt(mid.x,mid.y).toFixed(2));
 assert.ok(s.waterDepth((hold.x0+hold.x1)/2,(hold.y0+hold.y1)/2)<.3,'dry in her hold');
 assert.ok(s.waterDepth(H.x0-6,mid.y)>3,'deep water off her river side');
 s.hullCharge(H,{x:H.x0-1,y:H.holds[0].y0+5},0,4,{depth:1.5});s.hullCharge(H,{x:H.x0-1,y:H.holds[2].y1-5},0,4,{depth:1.5});
 let st=null;
 run(s,30);st=s.rcHulls.find(q=>q.ref===H);
 assert.ok(st&&st.water>0&&st.draught>st.draught0,'water in through the holes: '+(st&&st.water.toFixed(0))+' m3');
 run(s,200,()=>st.sunkAt!=null);
 assert.ok(st.awashAt!=null&&st.sunkAt!=null,'awash at '+(st.awashAt&&st.awashAt.toFixed(0))+' s, gone down at '+(st.sunkAt&&st.sunkAt.toFixed(0))+' s');
 /* (the kit's retop moves the hull's own deckZ with her deck: the height she stood at is the one kept above) */
 assert.ok(s.heightAt(mid.x,mid.y)<deck0-1,'her deck lowered, once: '+deck0.toFixed(2)+' to '+s.heightAt(mid.x,mid.y).toFixed(2));
});

test('a shot wakes some sleepers by its level and each man\'s own draw; a suppressed one hardly any',()=>{
 const woken={};
 for(const supp of [false,true]){
  const s=battle(11),L=s.life,at=s.standable({x:540,y:840});
  const u=s.pristanMan(supp?'seal':'infantry','RIFLE','SHOT',at,900);u.x=at.x;u.y=at.y;u.roe='hold';s.resetCommandNet();
  run(s,3);s.sound('rifle',u);run(s,8);
  const near=L.people.filter(p=>p.role==='resident'&&p.bed&&p.b>=0&&Math.hypot(p.bed.x-at.x,p.bed.y-at.y)<150);
  const by=L.events.filter(e=>e.kind==='wake'&&(e.cause==='rifle'||e.cause==='suppressed'));
  woken[supp?'quiet':'loud']={by:by.length,near:near.length,still:near.filter(p=>p.state==='asleep').length};
 }
 const W=woken;
 assert.ok(W.loud.by>=5,'the shot wakes the street: '+W.loud.by);
 assert.ok(W.loud.still>0,'but not every sleeper in reach: '+W.loud.still+' of '+W.loud.near+' within 150 m sleep on (each his own draw)');
 assert.ok(W.quiet.by<W.loud.by/4,'the suppressed shot wakes '+W.quiet.by+' against '+W.loud.by);
});

test('a yard dog barks at a stranger and not at its own household',()=>{
 const s=battle(12),L=s.life;
 const d=s.dogs.find(d=>d.hh>=0&&d.chain!=null&&d.x>420&&d.x<650&&d.y>740&&L.households[d.hh].members.length)||s.dogs.find(d=>d.hh>=0&&d.chain!=null);
 const p=L.people[L.households[d.hh].members[0]];
 const v=s.lifeSend(p,{x:d.x+3,y:d.y},'out to the yard','walk'),a=s.standable({x:d.x+3,y:d.y+1});v.x=a.x;v.y=a.y;v.path=[];
 const w=s.pristanMan('seal','RIFLE','STRANGER',{x:d.x+60,y:d.y+40},901);s.resetCommandNet();
 let atMember=0,atStranger=null;
 run(s,12,()=>{if(d.stim&&d.stim.id===v.id)atMember++;});
 const b=s.standable({x:d.x-3,y:d.y-1});w.x=b.x;w.y=b.y;w.path=[];w.manual=true;
 run(s,12,s=>{if(d.stim&&d.stim.id===w.id&&atStranger==null)atStranger=s.time;});
 assert.equal(atMember,0,'twelve seconds of its own man in the yard: never its stranger');
 assert.ok(atStranger!=null,'a stranger where he stood: up at once');
 assert.ok(d.state==='barking'||d.barked>0,'and barking ('+d.why+')');
});

test('a boat lands its men: in at the beach, out one at a time onto dry ground',()=>{
 const s=battle(13,{life:false}),L=s.rcLandings().find(l=>l.key==='the north beach');
 const men=[0,1,2,3].map(i=>s.pristanMan('seal','RIFLE','TEST',{x:L.wx,y:L.wy-40},400+i));
 const c=s.rcLaunch('crrc',{x:L.wx-30,y:L.wy-40},{team:0,crew:1,men,callsign:'TEST BOAT'});s.resetCommandNet();
 assert.ok(men.every(u=>u.aboardHost===c));
 s.rcLand(c,L,{unload:true,throttle:'paddle'});
 run(s,90,()=>men.every(u=>!u.aboardHost));
 assert.equal(c.state,'BEACHED');
 assert.equal(men.filter(u=>!u.aboardHost&&s.waterDepth(u.x,u.y)<.3).length,4,'four ashore, dry, by '+Math.round(s.time)+' s');
});

test('an H-60 ropes eight men down from a hover onto the market square',()=>{
 const s=battle(12,{life:false}),at={x:964,y:632};
 const h=s.rotorMake('h60',0,{x:1300,y:632,h:20,angle:Math.PI,speed:30,state:'ENROUTE',callsign:'SUPER 61'});h.route=[];
 const men=[];for(let i=0;i<8;i++){const u=s.pristanMan('ranger','RIFLE','CHALK 1',{x:1300,y:632},300+i);s.rotorBoard(h,u);men.push(u);}
 s.resetCommandNet();
 assert.ok(s.rotorRope(h,{at}),'the rope ordered');
 let hung=0,high=0;
 run(s,70,s=>{for(const u of men)if(u.onRope){hung++;high=Math.max(high,u.onRope.z);}return s.time>5&&men.every(u=>!u.aboardHost&&!u.onRope);});
 assert.ok(hung>0&&high>8,'men on the ropes, up to '+high.toFixed(1)+' m over the ground');
 assert.equal(men.filter(u=>!u.aboardHost&&!u.onRope&&Math.hypot(u.x-at.x,u.y-at.y)<30).length,8,'all eight down by '+Math.round(s.time)+' s');
});

test('an armed H-60 is not given fire close to our men unless the risk is accepted',()=>{
 const s=battle(14,{life:false});
 const ctl=s.pristanMan('cct','RIFLE','BLOCK',{x:1250,y:715},3);
 const lead=s.pristanMan('ranger','RIFLE','BLOCK',{x:1254,y:719},4);
 const h=s.rotorMake('dap',0,{x:1250,y:300,h:45,state:'HOLDING',callsign:'BLACK SWORD 1',skill:.8});h.hold={x:1250,y:400,r:250};
 s.jtacTight(h);s.resetCommandNet();
 const near=s.jtacCall(ctl,{x:lead.x+45,y:lead.y,label:'the machine gun in the yard'},{by:lead});
 assert.equal(near.state,'refused',near.why);assert.ok(/danger close/.test(near.why));
 const ok=s.jtacCall(ctl,{x:lead.x+45,y:lead.y,label:'the machine gun in the yard'},{by:lead,accept:true});
 assert.notEqual(ok.state,'refused','accepted by the ground commander: the call goes on');assert.ok(ok.danger.accepted);
 const far=s.jtacCall(ctl,{x:lead.x+260,y:lead.y,label:'the lorry on the road'},{by:lead});
 assert.notEqual(far.state,'refused','well clear of us: no acceptance needed');
});

test('a SEAL\'s carbine is suppressed and its round still cracks; the subsonic load does not',()=>{
 const s=battle(15,{life:false});
 const seal=s.pristanMan('seal','RIFLE','Q',{x:900,y:600},1),line=s.pristanMan('infantry','RIFLE','Q',{x:902,y:600},2);
 const a=s.soundSourceLevel('rifle',seal),b=s.soundSourceLevel('rifle',line);
 assert.ok(seal.suppressor&&a.L1<=b.L1-15,'the report: '+a.L1+' dB against the line\'s '+b.L1);
 assert.ok(s.weaponSpec(seal).speed>340,'supersonic: the crack goes with the round ('+s.weaponSpec(seal).speed+' m/s)');
 assert.ok(s.sofQuietLoad(seal,true));
 assert.ok(s.weaponSpec(seal).speed<340&&s.soundSourceLevel('rifle',seal).L1<a.L1,'the .300 Blackout: '+s.weaponSpec(seal).speed+' m/s, '+s.soundSourceLevel('rifle',seal).L1+' dB');
});

test('the Vir at the thaw takes a man\'s heat; a drysuit keeps it',()=>{
 const s=battle(16,{life:false});
 assert.ok(s.coldWater&&s.coldWater.tempC<3,'the thaw: '+s.coldWater.tempC+' °C');
 const A=s.pristanMan('infantry','RIFLE','COLD',{x:190,y:300},500),B=s.pristanMan('infantry','RIFLE','COLD',{x:196,y:300},501);
 A.lpu='vest';s.sofKit(B,{immersion:'drysuit',lpu:'vest'});
 for(const [u,x] of [[A,190],[B,196]]){u.x=x;u.y=300;s.coldEnter(u,{fell:true});s.coldSwimTo(u,{x,y:900});}
 run(s,120);
 assert.ok(A.swimmer&&B.swimmer,'both still in the water');
 assert.ok(A.coreT<36.9,'in his uniform: '+A.coreT.toFixed(2)+' °C');
 assert.ok(37-B.coreT<(37-A.coreT)/3,'in a drysuit: '+B.coreT.toFixed(2)+' °C');
});

/* ---- THE BOOK (pristan-book.js): his night by his duties, the force by trade, the book by what he believes ---- */
function book(seed,o){
 o=o||{};S.settings=JSON.parse(JSON.stringify(S.pristanSettings({mission:'book',trade:o.trade||'delta',seed,hour:o.hour,readiness:o.readiness||'normal'})));
 const s=new S(seed);s.setAutoplay(true);return s;
}
test('THE BOOK: his night follows his duties, not a die; our force by trade; a plan from what we believe',()=>{
 /* 01:00: asleep at home, his clock set for the programme, the book in his safe; the same on another seed */
 for(const seed of [11,12]){const s=book(seed,{hour:1}),J=s.pristan.job;
  assert.equal(J.cmd.state,'ASLEEP');assert.equal(J.book.state,'SAFE');assert.equal(J.cmd.p.state,'asleep','a row in his bed');assert.equal(J.cmd.p.key,'batteryCommander');
  if(seed!==11)continue;
  const P0=s.pristan.plan;
  assert.equal(P0.insertion,'air');assert.equal(P0.lifts.length,4,'four MH-60s: the assault, the second team, the blocks');
  assert.equal(P0.objective.target.key,'batteryCommander','the man is Life\'s own person');
  assert.ok(P0.billets.includes(J.cpB),'his command post is believed a garrison, not a second house');
  for(const id of J.daps){const g=s.rotorById(id);assert.ok(g.type.role==='gunship'&&g.jtacTight,'a DAP, weapons tight');}
  assert.ok(P0.csar.includes(J.csar)&&s.rotorById(J.csar).state==='WAITING','the HH-60 on alert beyond our edge');
  assert.ok(J.elements.find(e=>e.key==='ASSAULT').men.some(id=>s.unitById(id).interpreter),'the interpreter with the assault');
  const R=P0.el.RECCE;assert.ok(P0.op&&R.men.every(id=>{const u=s.unitById(id);return u.posture==='prone'&&Math.hypot(u.x-P0.op.x,u.y-P0.op.y)<3;}),'Delta\'s pair in its post since dusk');
 }
 /* 02:54: on his way up to the bastion, the book in his map case */
 {const s=book(11,{hour:2.9,trade:'ranger'}),J=s.pristan.job,u=s.unitById(J.cmd.p.u);
  assert.equal(J.cmd.state,'WALKING');assert.equal(J.book.holder,u.id);
  assert.ok(Math.hypot(u.x-J.houseB.x,u.y-J.houseB.y)>50&&Math.hypot(u.x-J.cpPt.x,u.y-J.cpPt.y)>50,'in the street between his house and the bastion');
  assert.equal(s.pristan.plan.act,'callout','the Rangers call the household out');
  const blk=J.elements.find(e=>e.key==='BLOCK 1').men.map(id=>s.unitById(id));
  assert.ok(blk.filter(v=>v.weaponId==='m240b').length===2&&blk.some(v=>v.weapon==='AT'),'a block with two M240s and the 84 mm');}
 /* forewarned: the battalion rang him in the evening; at his guns, the book on the command post's table */
 {const s=book(11,{hour:1,readiness:'forewarned',trade:'infantry'}),J=s.pristan.job;
  assert.equal(J.cmd.state,'CP');assert.equal(J.book.state,'CP');}
});
test('THE BOOK: he holds the book while nothing comes for it, and burns it with a helicopter over his street',()=>{
 const s=book(13,{hour:1,trade:'ranger'}),J=s.pristan.job,C=J.cmd;
 /* the raid kept beyond our edge: nothing of ours comes */
 for(const h of s.rotors)if(h.team===0){h.state='WAITING';h.route=[];h.then=null;}
 const u=s.lifeSend(C.p,J.safePt,'awake in the night','walk');
 run(s,12);
 assert.equal(J.book.state,'SAFE','nothing he knows of: the book stays in its safe');assert.equal(C.choice,null);
 /* one of ours hanging low over his street */
 const h=s.rotorMake('h60',0,{x:J.houseB.x,y:J.houseB.y-22,h:20,state:'HOLDING',callsign:'TEST',speed:0});
 assert.ok(s.rotorHover(h,{x:J.houseB.x,y:J.houseB.y-22},18));
 run(s,60,()=>J.book.state==='BURNING'||J.book.state==='ASH');
 assert.equal(C.choice,'BURN','his choice: '+C.choice+' ('+(C.choiceWhy||'')+')');
 assert.ok(C.log.some(e=>/out of the safe/.test(e.what))&&(J.book.state==='BURNING'||J.book.state==='ASH'),'out of the safe and into the stove: '+J.book.state+'; '+C.log.map(e=>e.what).join('; '));
 assert.ok(u&&u.alive,'he is still on his feet');
});

test('COLD WATER: DAGGER 22 goes in by its own fall, its crew into the water; the JOLLYs turn in on the Mayday, not the truth',()=>{
 S.settings=JSON.parse(JSON.stringify(S.pristanSettings({mission:'cold',trade:'pj',seed:12})));
 const s=new S(12);s.setAutoplay(true);
 const M=s.pristan,J=M.job,h=s.rotorById(J.dagger);
 assert.equal(M.mission,'cold');assert.ok(M.idsOk);assert.equal(h.callsign,'DAGGER 22');
 assert.ok(s.sof.traffic.some(l=>l.source==='DAGGER 22'&&/Mayday/.test(l.what)),'the Mayday is our first news');
 assert.ok(J.maydayAt<0&&J.launchAt>0,'the JOLLYs wait for the commander\'s minute with the Mayday: '+J.launchAt+' s');
 /* still flying at the start: what fails, where and how hard it comes down are the fall's own */
 assert.ok(h.state!=='DOWN'&&!J.crash);
 run(s,J.launchAt-2);
 assert.ok(J.crash&&h.state==='DOWN','it went in at '+(J.crash&&J.crash.t)+' s ('+(J.crash&&J.crash.how)+', '+(J.crash&&J.crash.v)+' m/s)');
 assert.equal(J.crew.length,4,'four crew');
 for(const id of J.crew){const u=s.unitById(id);assert.ok(u.dead||u.swimmer&&u.cold,'each man in the water with the cold on him, or dead in the fall');}
 assert.ok(J.birds.length===2&&J.birds.every(b=>s.rotorById(b.id).state==='WAITING'),'not yet: JOLLY 11 and 12 still on airborne alert');
 /* the garrison heard it go in */
 assert.ok(s.life.alarm&&/helicopter coming down/.test(s.life.alarm.why||''),'the alarm: '+(s.life.alarm&&s.life.alarm.why));
 run(s,5);
 assert.ok(J.birds.every(b=>s.rotorById(b.id).state!=='WAITING'),'turned in');
 assert.ok(s.sof.traffic.some(l=>/JOLLY 1[12]/.test(l.source)&&/turning in/.test(l.what)));
});

let failed=0;
for(const [n,f] of tests){const t0=Date.now();try{f();console.log('ok  ',n,'('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){failed++;console.log('FAIL',n,'\n  ',e.message);}}
console.log(tests.length-failed+' of '+tests.length);
process.exitCode=failed?1:0;
