/* Outfix 6.7.6: shape-and-direction checks for the relay (reckon.js: what has heard us already, a rate is what has been
   seen; outbreak.js: the platoon round the mast), the Hold's ask (hold.js, hold-ui.js) and a man who yields lying down
   (prisoners.js). No relay is fought to its end: a few seconds of one, and units of the rest. About half a minute.
   node tests/test-relay-676.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const withOff=(names,f)=>{const was=names.map(n=>S[n].on);names.forEach(n=>S[n].on=false);try{return f();}finally{names.forEach((n,i)=>S[n].on=was[i]);}};
const relay=seed=>{const M=S.outbreakModel.missions.hold,men=M.men[2];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'hold',men},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation'],aiProfile:'tactical'};
 const s=new S(seed||1);s.setAutoplay(true);for(let i=0;i<4*30;i++)s.step(1/30);return s;};
const ours=s=>s.units.filter(u=>u.team===0&&!u.zombie&&!u.civilian&&u.alive&&!u.editorRemoved);
const steady=(s,u,v)=>{const p=s.ensurePerson(u);p.training=v;p.traits.discipline=v;p.traits.composure=v;if(p.skills){p.skills.discipline=v;p.skills.composure=v;}p.reckonings=0;};

test('the eight switches, on, listed once',()=>{
 const want=['yieldPostureModel','relayRingModel','orderReachesModel','holdAskModel','rateSeenModel','alreadyHeardModel','outByAirModel','atWorkModel'];
 assert.deepStrictEqual(S.outFixSwitches.slice().sort(),want.slice().sort());
 for(const n of want){assert.strictEqual(S[n].on,true,n);assert.strictEqual(S.outFixSwitches.filter(x=>x===n).length,1,n);}
});

test('what has heard us already: a mate\'s shot a few seconds ago leaves little for his own to wake',()=>{
 const L=S.reckonLens;assert(Math.abs(L(0,10,10)-Math.PI*100)<1e-9&&L(25,10,10)===0&&Math.abs(L(7,10,6)-L(7,6,10))<1e-9,'the lens');
 const s=relay(1),[u,v]=ours(s);
 for(const m of ours(s)){m.shotAt=-10;m.lastShotAt=null;}s._ah=null;s._ahT=null;
 const none=s.rkHeardShare(u,600);
 v.shotAt=s.time-2;v.lastShotAt=v.shotAt;v.lastShotPos={x:u.x+10,y:u.y};s._ah=null;
 const near=s.rkHeardShare(u,600);
 v.shotAt=s.time-200;v.lastShotAt=v.shotAt;s._ah=null;
 const old=s.rkHeardShare(u,600);
 assert(none===0&&old===0&&near>.95,'none '+none+', 2 s ago 10 m off '+near.toFixed(3)+', 200 s ago '+old);
 /* the sum it feeds: the shot is cheaper than going quiet once the crowd it would wake has heard us */
 const base={rho:.0002,rFire:685,rQuiet:60,rScream:300,pBite:.1,pFail:.2,Hmiss:.01,nMen:5,team:1};
 const a=S.meleeQuietSum({...base,awake:near}),b=S.meleeQuietSum({...base,awake:.077});
 assert(a.Hfire<a.Hquiet&&b.Hfire>b.Hquiet,'heard: fire '+a.Hfire.toFixed(3)+' < quiet '+a.Hquiet.toFixed(3)+'; unheard: fire '+b.Hfire.toFixed(2)+' > quiet '+b.Hquiet.toFixed(2));
 v.shotAt=s.time-2;v.lastShotAt=v.shotAt;s._ah=null;
 const rq=s.reckonQuietTerms(u,{rho:.0002,rFire:600,first:null,killT:2,shotT:null});
 const rqOff=withOff(['alreadyHeardModel'],()=>s.reckonQuietTerms(u,{rho:.0002,rFire:600,first:null,killT:2,shotT:null}));
 assert(rq.awake>.95&&rqOff.awake<.2,'awake '+rq.awake.toFixed(2)+', off '+rqOff.awake.toFixed(2));
});

test('a rate is what has been seen: the experienced man waits out the rush, the novice hardly at all',()=>{
 const s=relay(2),O=s.outbreak,lead=s.rkLeader(),SA=s.sectionAI,key=lead.squad;
 const rush={N:7,A:73,D:9,rounds:900,rpd:3};
 for(const k in SA)SA[k].wdPic=k===key?{...rush}:{N:0,A:0,D:0,rounds:900,rpd:3};
 O.rk.fights={};
 const fresh=s.rkPicture(lead,.8);
 O.rk.fights[key]=s.time-40;
 const seen=s.rkPicture(lead,.8);
 /* how long he waits is his experience (q of the window), not a cut at q 0.5: ten seconds in, the novice trusts it */
 O.rk.fights={[key]:s.time-10};const novice=s.rkPicture(lead,.3);
 O.rk.fights={[key]:s.time-10};const ten=s.rkPicture(lead,.8);
 const off=withOff(['rateSeenModel'],()=>{O.rk.fights={};return s.rkPicture(lead,.8);});
 assert(fresh.N===7&&fresh.A===0&&seen.A===73&&novice.A===73&&ten.A===0&&off.A===73,'fresh A '+fresh.A+' N '+fresh.N+', seen '+seen.A+', novice at 10 s '+novice.A+', experienced at 10 s '+ten.A+', off '+off.A);
 const v0=S.reckonVerdict(fresh),v1=S.reckonVerdict(seen);
 assert(v0.R<v1.R,'the rush read as a rate makes it look '+(v1.R/v0.R).toFixed(1)+'x worse');
 /* at the mast, no way left to it (S.atWorkModel) */
 O.held=1;const R=O.relay,m=ours(s)[0];m.x=R.x+3;m.y=R.y;
 const at=s.rkPicture(lead,.8),atOff=withOff(['atWorkModel'],()=>s.rkPicture(lead,.8));
 assert(at.Droute===0&&atOff.Droute>0,'at the mast: '+at.Droute+', off '+atOff.Droute.toFixed(0)+' m');
});

test('out by air weighed by the same man: near the site and far from our edge, the aircraft',()=>{
 const s=relay(5),O=s.outbreak,men=ours(s),lz=O.lz;
 men.forEach((u,i)=>{const p=s.standable({x:lz.x+(i%5)*1.5-3,y:lz.y+Math.floor(i/5)*1.5+12});u.x=p.x;u.y=p.y;});
 const slow=men[0],p=s.standable({x:lz.x+(O.exit.x<lz.x?55:-55),y:lz.y});slow.x=p.x;slow.y=p.y;slow.dragging=men[1].id;
 const pic={r:.3,c:{x:lz.x,y:lz.y+12}};
 const now=s.rkAirSooner(O,lz,pic);
 const old=(s.partyReach(lz)+60)<Math.abs(pic.c.x-O.exit.x);
 slow.dragging=null;
 assert(now===true,'the aircraft: '+now);assert(old===false,'the old sum walked them: '+old);
 const near={r:.3,c:{x:O.exit.x+6,y:lz.y}};men.forEach(u=>{u.x=O.exit.x+(O.exit.x<lz.x?6:-6);});
 assert(s.rkAirSooner(O,lz,near)===false,'at our edge, they walk');
 /* held at the mast the rate toward it is nothing (they stopped there on purpose); the pace out is the one seen on the way in */
 {const s2=relay(2),O2=s2.outbreak,lead=s2.rkLeader(),R2=O2.relay,t=s2.time;O2.rk.rWay=null;
  O2.held=0;O2.rk.track=[{t:t-60,d:100},{t,d:40}];const way=s2.rkPicture(lead,.8);
  O2.held=1;const m=ours(s2)[0];m.x=R2.x+3;m.y=R2.y;O2.rk.track=[{t:t-60,d:40},{t,d:40}];const at=s2.rkPicture(lead,.8);
  assert(Math.abs(way.r-1)<1e-9&&at.r===S.wayOutModel.r.least&&Math.abs(at.rOut-1)<1e-9,'on the way in '+way.r+'; at the mast '+at.r+', the pace out '+at.rOut);}
});

test('the platoon round the mast: each section its own arc, inside the ring, facing out, in sight of the mast, the gun mid-arc; laid sooner the better the leader',()=>{
 const s=relay(3),O=s.outbreak,R=O.relay,lead=s.rkLeader();
 /* how soon he lays it is his reading of it, see·(1 − q)/q s after the relay is first held, not a cut at q 0.5 */
 O.held=1;
 const after=q=>{steady(s,lead,q);const qq=S.reckonQuality(s,lead);let lo=0;for(const h of [0,2,5,10,20,40,80,160,320,640]){O.ring={k:0,th0:null,of:{},at:{},first:s.time-h};if(s.relayRing(O)){lo=h;break;}lo=Infinity;}return{q:qq,lo};};
 const g=[.9,.6,.3].map(after);
 assert(g[0].lo<g[1].lo&&g[1].lo<g[2].lo&&g[2].lo<Infinity,'laid at '+g.map(x=>'q '+x.q.toFixed(2)+': '+x.lo+' s').join(', '));
 O.ring={k:0,th0:null,of:{},at:{},first:s.time-60};steady(s,lead,.9);
 const m=s.relayRing(O);assert(m&&m.type==='CUSTOM','a perimeter: '+(m&&m.type));
 const free=s.squads.filter(q=>q.team===0).map(q=>({key:q.key})),tasks={},why=[];
 m.plan.call(s,0,free,null,tasks,why);
 const T=Object.values(tasks);assert(T.length===free.length,'every section tasked: '+T.length+' of '+free.length);
 const arcs=new Set(T.map(t=>t.id));assert(arcs.size===T.length,'one arc each');
 const eye=p=>({x:p.x,y:p.y,z:(s.heightAt?s.heightAt(p.x,p.y)||0:0)+1.5});let blind=0,n=0;
 for(const t of T){assert(t.type==='DEFEND'&&t.positions&&t.positions.length,'positions');
  for(const p of t.positions){assert(Math.hypot(p.x-R.x,p.y-R.y)<R.r,'inside the ring: '+Math.hypot(p.x-R.x,p.y-R.y).toFixed(1));n++;if(s.ray(eye(p),eye(R)))blind++;}
  assert(Math.hypot(t.face.x-R.x,t.face.y-R.y)>Math.hypot(t.at.x-R.x,t.at.y-R.y)+20,'facing out');
  /* the first place, the gun's, is the arc's middle one by bearing */
  const c=Math.atan2(t.at.y-R.y,t.at.x-R.x),off=p=>Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-R.y,p.x-R.x)-c),Math.cos(Math.atan2(p.y-R.y,p.x-R.x)-c)));
  if(t.positions.length>2)assert(off(t.positions[0])<=Math.max(...t.positions.map(off))*.6,'the gun mid-arc: '+off(t.positions[0]).toFixed(2)+' rad off its centre');}
 assert(blind<=n*.1,'in sight of the mast: '+(n-blind)+' of '+n);
 steady(s,lead,.1);O.ring={k:0,th0:null,of:{},at:{},first:s.time-1};assert.strictEqual(s.relayRing(O),null,'the novice, a second in: the old single position');
 const hook=S.missionHooks.map(h=>h.call(s,0)).find(Boolean);assert(hook&&hook.type==='DEFEND'&&hook.positions.length===1,'and the hook gives it');
 /* the order reaches a section falling back (withdraw.js S.orderReachesModel); not with it off */
 const key=free[0].key,sec=s.sectionAI[key],node=s.commandNet.squads[key],t=tasks[key];
 const fallBack=()=>{sec.wdFall={to:{x:R.x+40,y:R.y},at:s.time,from:{x:R.x,y:R.y},why:'test',lastContact:s.time,arrived:false};node.order={squad:key,intent:'DEFEND',task:t,issued:s.time,received:s.time};};
 withOff(['orderReachesModel'],()=>{fallBack();s.drillSection(sec);});
 assert(sec.wdFall&&sec.task.id!==t.id,'off: still falling back on '+sec.task.id);
 fallBack();s.drillSection(sec);
 assert(!sec.wdFall&&sec.task.id===t.id,'on: the order taken: '+sec.task.id+(sec.wdFall?' (falling back)':''));
});

test('the Hold\'s ask: only a spec that says the player decides; the words; the step unchanged',()=>{
 const spec={band:{people:'townsfolk',kit:'armed',n:8},place:'bridge'};
 assert.deepStrictEqual(Object.keys(S.holdSettings(spec).hold),['band','foe','place'],'no decides without the spec');
 assert.strictEqual(S.holdSettings({...spec,decides:'player'}).hold.decides,'player');
 assert(!('decides' in withOff(['holdAskModel'],()=>S.holdSettings({...spec,decides:'player'}).hold)),'off: none');
 const run=(words,decides)=>{S.settings=S.holdSettings({...spec,...(decides===false?{}:{decides:'player'})});const s=new S(1);s.setAutoplay(true);let w=null,h=0x811c9dc5,away=null;
  for(let i=0;i<130*30&&!s.result;i++){s.step(1/30);if(words&&i%15===0&&s.hold.ask&&!w)w=s.holdAskWords();if(s.hold.away&&away==null)away=s.time;
   if(i%150===149)for(const u of s.units){h=Math.imul(h^Math.round(u.x*1e4),16777619)>>>0;h=Math.imul(h^Math.round(u.y*1e4),16777619)>>>0;}}
  return{s,w,h,away};};
 const a=run(true),b=run(false),c=run(false,false);
 assert(a.w,'he asked within 130 s');
 const HW=S.holdWayOutModel;
 assert(typeof a.w.who==='string'&&a.w.why.length===3&&a.w.lines.length===4&&a.w.left>=1&&a.w.left<=HW.lag[0]+HW.lag[1],JSON.stringify(a.w));
 assert(/of us on our feet/.test(a.w.lines[0])&&/We go by|keep/.test(a.w.lines[3]),a.w.lines.join(' | '));
 assert(!/; [A-Z][A-Za-z'-]+ hold it/.test(a.w.lines[3]),'one man holds it: '+a.w.lines[3]);
 assert.strictEqual(a.h,b.h,'reading his words changes nothing');
 /* the ask is his deliberation said aloud: unanswered, they go when they would have gone unasked, and the battle is the same */
 assert(c.away!=null&&a.away===c.away&&a.h===c.h,'unanswered, the same break-away: '+a.away+' s against '+c.away+' s unasked');
});

test('a man who yields lying down stays down; on his knees from a crouch; up when he is marched',()=>{
 S.settings={mode:'skirmish',mapSize:160,squads:2,environment:'woodland',armour:'none',transport:'none',fireSupport:'none',drones:0,aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',factions:['coalition','federation']};
 const s=new S(4);
 const them=s.units.filter(u=>u.team===1&&u.alive&&!u.vehicle).slice(0,5);
 const give=(u,posture,sup,comp)=>{u.posture=posture;u.suppression=sup;s.ensurePerson(u).traits.composure=comp;s.takePrisoner(u,0,'surrendered');return u;};
 const flat=give(them[0],'prone',.9,.5),knees=give(them[1],'prone',0,.9),crouched=give(them[2],'crouch',.5,.5),stood=give(them[3],'stand',.5,.5);
 const top=u=>Math.max(...s.bodyVolumes(u).map(b=>b.z+b.h-(s.heightAt?s.heightAt(u.x,u.y):0)));
 assert(flat.posture==='prone'&&flat.pw.low==='prone','under fire, flat: '+flat.posture);
 assert(knees.posture==='crouch'&&knees.pw.low==='knees','quiet round him, to his knees: '+knees.posture);
 assert(crouched.pw.low==='knees'&&stood.posture==='stand'&&stood.pw.low==null,'crouch '+crouched.pw.low+', stand '+stood.posture);
 assert(top(flat)<.6&&top(stood)>1.5&&top(knees)<top(stood),'what a stray round finds: flat '+top(flat).toFixed(2)+', knees '+top(knees).toFixed(2)+', stood '+top(stood).toFixed(2));
 const off=withOff(['yieldPostureModel'],()=>give(them[4],'prone',.9,.5));assert(off.posture==='stand'&&off.pw.low===undefined,'off: stood up');
 /* the escort's steps: on his knees for the search, up to walk */
 const escort=s.units.find(u=>u.team===0&&u.alive&&!u.vehicle);escort.x=flat.x+1;escort.y=flat.y;
 const party={id:'pwT',team:0,escort:escort.id,rear:null,members:[flat.id],state:'SECURING',since:s.time};
 s.stepPrisonerParty(party,1/30);assert(flat.posture==='crouch'&&flat.pw.low==='knees','searched on his knees: '+flat.posture);
 for(let i=0;i<12*30&&party.state==='SECURING';i++)s.stepPrisonerParty(party,1/30);
 assert(party.state==='MARCHING'&&flat.posture==='stand'&&flat.pw.low==null,'marched on his feet: '+party.state+' '+flat.posture);
 /* two flat 18 m apart in one party: the man at his captor's feet is searched; the other stays flat, and he walks to him */
 const more=s.units.filter(u=>u.team===1&&u.alive&&!u.vehicle&&!u.pw).slice(0,2);
 assert.strictEqual(more.length,2);{
  const n1=give(more[0],'prone',.9,.5),n2=give(more[1],'prone',.9,.5);n2.x=n1.x+18;n2.y=n1.y;
  const e2=s.units.find(u=>u.team===0&&u.alive&&!u.vehicle&&u!==escort);e2.x=n1.x-1;e2.y=n1.y;
  const p2={id:'pwT2',team:0,escort:e2.id,rear:null,members:[n1.id,n2.id],state:'SECURING',since:s.time};
  for(let i=0;i<12*30&&!n1.pw.searched;i++)s.stepPrisonerParty(p2,1/30);
  assert(n1.pw.searched&&n2.pw.low==='prone'&&n2.posture==='prone'&&p2.state==='SECURING','the far man flat till he is reached: '+n2.posture+' '+n2.pw.low);
  p2.routeAt=-1;s.stepPrisonerParty(p2,1/30);assert(e2.path&&e2.path.length>0&&/next prisoner/.test(e2.intent),'he walks to the next of them: '+e2.intent);
 }
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(fail?fail+' failed':'all passed');process.exit(fail?1:0);
