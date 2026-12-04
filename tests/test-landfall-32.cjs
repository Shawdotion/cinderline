/* Landfall 3.2 — the beach, the foothold, the pulse, things going wrong, the detachments' record, faces
   that stay a man's own, the week's highlights and talent.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
require('../game/portraits.js');
const S=CinderSim.Simulation,C=CinderCampaign,T=CinderTalent,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const run=(s,seconds,until)=>{for(let i=0;i<seconds*30&&!s.result&&!s.decided;i++){s.step(1/30);if(until&&until())return true;}return false;};
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',...extra};
 return new S(seed);
}
function beach(seed,prep,squads){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:squads||6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:prep||{}};
 const s=new S(seed);s.setAutoplay(true);return s;
}

/* ---- the campaign's buttons ------------------------------------------------------------------------ */

test('Every kind of campaign week launches: attack, patrol, raid, deception (a name clash once broke them all)',()=>{
 for(const kind of ['attack','recon','raid','deceive']){
  const c=C.newCampaign({seed:5,strength:64});
  if(kind!=='attack')assert.equal(C.setOperationKind(c,kind),null,kind+' refused');
  const settings=C.operationSettings(c);
  S.settings={...settings,campaignState:c,scenario:'none',compactLayout:settings.compactLayout||'',fires:'off'};
  const s=new S((c.seed+c.operation*7919)>>>0);s.setAutoplay(true);
  run(s,5);
  assert(s.units.length>0,kind+' made no battle');
 }
});

/* ---- the beach ------------------------------------------------------------------------------------ */

test('The beach: a sea you wade into and cannot stand in past the deep line, sand, a wall, and a defence sized to the landing',()=>{
 const s=beach(7,{},6);
 assert(s.shore&&s.landing,'no shore or landing');
 assert(s.heightAt(12,80)<s.heightAt(28,80)&&s.heightAt(28,80)<s.heightAt(60,80)+.01,'the bottom does not shelve');
 assert(s.blocked(4,80,.3),'a man can stand past the deep line');
 assert.equal(s.shoreAt(50,80),'sand');
 const blue=s.units.filter(u=>u.team===0).length,red=s.units.filter(u=>u.team===1&&!u.editorRemoved).length;
 assert(red<blue,'the garrison is as big as the landing: '+red+' against '+blue);
 assert(s.units.filter(u=>u.team===0).every(u=>u.mounted&&u.landingCraft),'the company is not in its craft');
});

test('A landing: craft run in, the ramp goes down, men come off it into the water; the bombardment lifts as they do',()=>{
 const s=beach(3,{recon:true},4);
 run(s,40);
 const L=s.landing;
 assert(L.landed>0,'nobody came off a ramp');
 assert(L.bombard.done&&L.bombard.shells>3,'the bombardment did not fire and lift');
 const off=s.units.filter(u=>u.team===0&&u.landedAt!=null);
 assert(off.length>0&&off.every(u=>u.landedAt>=L.craft.find(c=>c.wave===0).touchdownAt),'men off before the craft touched down');
});

test('Engineers carry Bangalores, and a Bangalore blows a lane through wire and the mines along it',()=>{
 const s=beach(11,{},4);
 assert(s.units.some(u=>u.team===0&&u.bangalores>0),'nobody carries a Bangalore');
 const q=s.squads.find(x=>x.team===0),men=s.units.filter(u=>u.squad===q.key);
 for(const u of men){s.leaveCraft(u,s.landing.craft.find(c=>c.men.includes(u.id))||{});}
 const belt=s.belts[0];
 const gapsBefore=belt.gaps.length;
 const eng=men.find(u=>u.bangalores>0);
 const sec=s.sectionState(q.key);
 sec.task=S._newTask('MOVE',{x:110,y:60},{});sec.done=false;
 const entry={x:80,y:60},exit={x:92,y:60};
 sec.breach={kind:'wire',ref:belt,entry,exit,dir:{x:1,y:0},by:eng.id,phase:'charge',chargeUntil:s.time,since:s.time,s:0,length:12,cleared:0,cut:0,team:0};
 Object.assign(eng,{x:entry.x,y:entry.y,alive:true});
 s.mines.push({x:86,y:60,kind:'AP',team:1,found:[false,false],field:null,gone:false});
 s.indexMines?.();
 for(let i=0;i<30*12&&sec.breach;i++){s.sectionBreach(sec);s.step(1/30);}
 assert(belt.gaps.length>gapsBefore,'the wire was not blown');
 assert(s.mines.find(m=>m.x===86&&m.y===60).gone,'the mine in the lane is still there');
 assert((s.lanes||[]).some(l=>l.blown),'no lane marked');
});

test('Prepared, the landing is usually won; either way it is fought out and never called off (Hunters 4.2)',()=>{
 /* Prepared landings are won most of the time, not every time: two of these three. An unprepared one is long
    odds, not a certainty (Factions 4.3: the men on the sand rush for the wall, and the ships find the guns that
    fire) — so what is asked of it is how it ends, not that it fails. */
 let wins=0;const why=[];
 for(const seed of [2,1,4]){
  const won=beach(seed,{recon:true,lane:true,battery:true,causeway:true},6);
  run(won,1000);
  if((won.decided?won.decided.result:won.result)==='VICTORY')wins++;else why.push(seed+': '+(won.endReason||''));
  if(wins>=2)break;
 }
 assert(wins>=2,'fully prepared landings failed: '+why.join('; '));
 const lost=beach(1,{},6);
 run(lost,1600);
 const r=lost.decided?lost.decided.result:lost.result;
 assert(r==='VICTORY'||r==='DEFEAT'||r==='DRAW','an unprepared landing did not end: '+r);
 assert(!/called off/.test(lost.endReason||''),'the landing was called off: '+lost.endReason);
 /* It ends only when it is won, when nobody is left on his feet ashore and nobody is left to send, or with men
    still ashore at the end of the day. */
 const standing=lost.units.filter(u=>u.team===0&&u.alive&&!u.incapacitated&&!u.pw&&!u.mounted&&u.landedAt!=null).length;
 if(r!=='VICTORY')assert(r==='DRAW'?standing>0:standing===0,'ended with '+standing+' men still on their feet ashore: '+lost.endReason);
 if(r==='DEFEAT')assert(lost.landing.craft.every(c=>!c.men.length||c.state==='SUNK'),'men were left at sea when it ended');
});

/* ---- the foothold ----------------------------------------------------------------------------------- */

test('After the founding, the campaign is the beach until it is won: night jobs, the landing and waiting',()=>{
 const c=C.newCampaign({seed:11,strength:64});
 c.founding={state:'RAISED'};
 const f=C.footholdOf(c);
 assert(f&&f.state==='PENDING','no foothold');
 const kinds=C.weekChoices(c).map(x=>x.kind);
 for(const k of ['beachrecon','beachlane','battery','causeway','landing','hold'])assert(kinds.includes(k),'no '+k+' on the week card: '+kinds);
 assert(!kinds.includes('attack'),'the theatre is open before the company is ashore');
 assert.equal(C.setOperationKind(c,'beachlane'),null);
 const st=C.operationSettings(c);
 assert.equal(st.compactLayout,'beach');assert.equal(st.timeOfDay,'night');
 assert.equal(st.campaign.kind,'beachlane');assert(st.campaign.onlyOrbat,'the whole company is going on a night job');
 /* A job done is on the foothold's record; a job seen warns them. */
 C.applyOutcome(c,{result:'HOLD',kind:'beachlane',soldiers:[],beachop:{done:true,compromised:true}});
 assert(f.prep.lane,'the lane is not recorded');
 assert(f.alert>0,'being seen told them nothing');
 /* Won: the campaign proper. */
 C.setOperationKind(c,'landing');
 C.applyOutcome(c,{result:'HOLD',kind:'landing',soldiers:[],landing:{won:true}});
 assert.equal(f.state,'WON');
 assert(C.weekChoices(c).some(x=>x.kind==='attack'),'the theatre did not open');
});

test('A night job on the beach: the garrison asleep but for its sentries, the party in from the water, back to it',()=>{
 const c=C.newCampaign({seed:11,strength:64});c.founding={state:'RAISED'};C.footholdOf(c);
 C.setOperationKind(c,'beachlane');
 const st=C.operationSettings(c);
 S.settings={...st,campaignState:c,scenario:'none',fires:'off'};
 const s=new S((c.seed+c.operation*7919)>>>0);s.setAutoplay(true);
 assert(s.beachOp,'no night job');
 const red=s.units.filter(u=>u.team===1&&u.alive&&!u.editorRemoved);
 assert(red.filter(u=>u.resting).length>red.length/2,'the garrison is awake');
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 assert(ours.length<=6&&ours.every(u=>u.x<45),'the party did not come in from the water');
 run(s,1000);
 const out=s.campaignOutcome();
 assert.equal(out.kind,'beachlane');assert.equal(out.result,'HOLD');
 assert(out.beachop&&typeof out.beachop.done==='boolean','no job report');
});

/* ---- the pulse ------------------------------------------------------------------------------------ */

test('A pulse: up with running, up more with rounds cracking past; fear counts for more than effort in what it does',()=>{
 const s=field(4);s.resolveObjectives=function(){};
 const u=s.units.find(x=>x.team===0);
 for(const v of s.units)if(v!==u){v.alive=false;v.editorRemoved=true;}
 run(s,20);const rest=u.bpm;
 u.path=[{x:u.x+80,y:u.y}];u.pace='sprint';u.slotPace='sprint';u.posture='stand';
 for(let i=0;i<30*10;i++){u.path=[{x:u.x+10,y:u.y}];u.slotPace='sprint';u.pace='sprint';s.step(1/30);}
 const ran=u.bpm;
 assert(ran>rest+30,'sprinting did nothing to his heart: '+rest.toFixed(0)+' → '+ran.toFixed(0));
 assert(s.arousalBpm(u)<ran-15,'effort counts as fear');
 u.path=[];u.slotPace='walk';
 for(let i=0;i<30*10;i++){u.suppression=.9;u.shotAtAt=s.time;s.step(1/30);}
 const r=s.heartReport(u);
 assert(r.bpm>rest+25&&r.arousal>=rest+20,'being shot at did nothing: '+JSON.stringify(r));
 assert(['under fire','the enemy in sight','strain','in pain'].includes(r.why)||r.why,'no reason given');
});

/* ---- things going wrong ---------------------------------------------------------------------------- */

test('Stoppages grow with fouling; a broken rifle puts him on his pistol; trips happen at a believable rate on sand',()=>{
 const s=field(6);
 const u=s.units.find(x=>x.team===0&&x.weapon==='RIFLE');
 const clean=s.stoppageChance(u);u.fouling=2;const dirty=s.stoppageChance(u);
 assert(dirty>clean*1.5,'fouling does not matter: '+clean+' → '+dirty);
 u.fouling=0;
 s.startStoppage(u,['Broken extractor',1,5,9,true],0);
 assert(u.primaryBroken,'a broken rifle is still in use');
 const M=S.mishapModel.trip;
 const perMinute=M.base*1.6*M.sand*60;
 assert(perMinute>.05&&perMinute<.8,'trip rate implausible: '+perMinute);
});

/* ---- faces, detachments, highlights, talent --------------------------------------------------------- */

test('A soldier has the same face in every battle he fights',()=>{
 const c=C.newCampaign({seed:21,strength:64});
 const faces=[];
 for(let op=0;op<2;op++){
  const st=C.operationSettings(c);
  S.settings={...st,campaignState:c,scenario:'none',compactLayout:'',fires:'off',trees:'none'};
  const s=new S((c.seed+c.operation*7919)>>>0);s.setAutoplay(true);
  const m={};for(const u of s.units)if(u.team===0&&u.campaignId!=null)m[u.campaignId]=CinderPortraits.forUnit(u,s.ensurePerson(u)).seed;
  faces.push(m);
  run(s,240);C.applyOutcome(c,s.campaignOutcome());
 }
 const both=Object.keys(faces[0]).filter(id=>faces[1][id]!=null);
 assert(both.length>5,'too few men in both battles');
 assert(both.every(id=>faces[0][id]===faces[1][id]),'faces changed between battles');
});

test('What happens to an operator is on the record: the dead on the wall, the wounded mending, the long-serving rotated out',()=>{
 const c=C.newCampaign({seed:5,strength:64});
 const dets=C.academyDetachments(c);
 const mk=(id,name,tasks)=>({id,name,skills:{marksmanship:.8},tasks,recovered:1,history:Array.from({length:tasks},()=>({result:'RECOVERED',state:'FIT'}))});
 dets.push({name:'HALYARD',formed:1,operators:[mk('a1','A One',2),mk('a2','B Two',1),mk('a3','C Three',13),mk('a4','D Four',1)],tasks:4,recovered:2,lost:0,compromised:0,methods:{},lean:'foot'});
 C.applyOutcome(c,{result:'HOLD',soldiers:[],operators:[
  {id:'a1',detachment:'HALYARD',state:'DEAD',severity:3,casualty:'Pte X',result:'RECOVERED',kills:1},
  {id:'a2',detachment:'HALYARD',state:'WOUNDED',severity:2},
  {id:'a3',detachment:'HALYARD',state:'FIT',severity:0}]});
 const past=C.specOpsPast(c),d=dets[0];
 assert(past.fallen.some(m=>m.id==='a1'&&m.citation),'the dead man is not on the wall');
 assert(!d.operators.some(o=>o.id==='a1'),'the dead man is still on the detachment');
 assert(d.operators.find(o=>o.id==='a2').outFor>0,'the wounded man is fit to go');
 assert(past.alumni.some(m=>m.id==='a3'),'the long-serving man did not rotate out');
});

test('The week picks out what is worth watching, and the reel keeps the best of it watchable',()=>{
 const c=C.newCampaign({seed:9,strength:64});
 let any=0;for(let w=0;w<9;w++){C.holdLine(c);any+=C.weekHighlights(c).length;}
 assert(any>0,'no highlights in nine weeks');
 const reel=C.depotReel(c);
 assert(reel.length>0&&reel.every(h=>h.spec&&h.why&&h.score>=C.highlightsModel.min),'the reel is not kept whole');
 assert(C.highlightWatch(c,reel[0]),'the best of the reel cannot be watched');
});

test('Talent: most men near the middle, a few gifted, one in eighty exceptional; each skill grows to his own ceiling',()=>{
 let exc=0,gift=0;const N=4000;
 for(let i=0;i<N;i++){const t=T.make('t:'+i);if(t.exceptional)exc++;if(t.gifts.length)gift++;}
 assert(exc/N>.004&&exc/N<.03,'exceptional men: '+exc/N);
 assert(gift/N>.03&&gift/N<.1,'gifted men: '+gift/N);
 const s=field(8);
 const u=s.units.find(x=>x.team===0);
 const t=s.talentOf(u),p=s.ensurePerson(u);
 p.skills.handling=.2;
 for(let i=0;i<20000;i++)s.practise(u,'handling',5);
 assert(p.skills.handling<=t.ceiling.handling+1e-9,'practice went past his ceiling');
 assert(p.skills.handling>t.ceiling.handling-.1,'practice did not get him near it');
 /* The depot measures the man he is. */
 const early=T.make('x:1'),suits=T.suits(early);
 assert(suits.length===8&&suits[0].score>=suits[7].score,'no role grading');
});

test('Talent reaches the battle: a man with better legs and wind outruns and outlasts one without',()=>{
 const s=field(9);s.resolveObjectives=function(){};
 const [a,b]=s.units.filter(x=>x.team===0);
 const pa=s.ensurePerson(a),pb=s.ensurePerson(b);
 pa.portraitKey='fast';pb.portraitKey='slow';
 const ta=s.talentOf(a),tb=s.talentOf(b);
 ta.attr.speed=.95;ta.attr.endurance=.95;tb.attr.speed=.05;tb.attr.endurance=.05;
 a.pace=b.pace='run';a.path=[{x:a.x+5,y:a.y}];b.path=[{x:b.x+5,y:b.y}];
 assert(s.movementFactor(a)>s.movementFactor(b)*1.1,'speed does not show');
 a.fatigue=b.fatigue=0;
 for(const v of s.units)if(v!==a&&v!==b){v.alive=false;v.editorRemoved=true;}
 for(let i=0;i<30*8;i++){a.path=[{x:a.x+10,y:a.y}];b.path=[{x:b.x+10,y:b.y}];a.paceOrder=b.paceOrder='sprint';s.step(1/30);}
 assert(a.fatigue<b.fatigue,'endurance does not show: '+a.fatigue.toFixed(2)+' vs '+b.fatigue.toFixed(2));
});

console.log(n+' Landfall checks passed');
