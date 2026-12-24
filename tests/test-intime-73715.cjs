/* In good time 7.37.15: the radio by hand keeps the net's own rules. Shape and direction:
   - a shout is his voice, not his set: it never takes his hands, and said again it is said again
   - a call that cannot start within the net's patience (routine 4 s, priority 9) is not sent, and what it carries goes
     as the net sends any call it drops; an order is never held behind his own reports for half a minute
   - a call put down for a magazine gives up its slot on the net, and is made after
   node tests/test-intime-73715.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,RM=S.radioHandsModel;
S.talkKitModel.on=false;   // (Press to talk 7.415: some armies' men have headsets now; these have handsets, which is what this is about)
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function scene(){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
  mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);for(const v of s.units)if(v.team!==0)v.alive=false;
 const R=s.units.filter(v=>v.team===0&&v.alive&&v.radio===true&&!v.vehicle);
 const u=R.find(v=>v.weapon==='RIFLE'&&R.some(w=>w!==v&&Math.hypot(w.x-v.x,w.y-v.y)>30)),to=R.find(w=>w!==u&&Math.hypot(w.x-u.x,w.y-u.y)>30);
 for(let i=0;i<30;i++)s.step(1/30);let k=0;while(u.hands&&k++<900)s.step(1/30);
 return{s,u,to};
}
const words=k=>'GAT ONE, THIS IS GAT TWO, SITREP NUMBER '+k+'. SIX EFFECTIVE, AMMUNITION GREEN, NO CONTACT. OVER.';

test('A shout is his voice: it never takes his hands, and said again it is said again',()=>{
 const {s,u,to}=scene();
 const a=s.transmit({from:u,to,net:'SQUAD:test',type:'SHOUT',priority:'priority',text:'ALPHA TEAM, MOVING!'});
 assert.ok(a,'shouted');assert.ok(!u.hands,'no handset for a shout, to a mate past a shout\'s 18 m');
 const b=s.transmit({from:u,to,net:'SQUAD:test',type:'SHOUT',priority:'priority',text:'ALPHA TEAM, MOVING!'});
 assert.ok(b,'the same cue again is shouted again');
});

test('A call that cannot start in the net\'s patience is not sent; its message goes as the net sends a dropped one',()=>{
 const {s,u,to}=scene();
 const a=s.transmit({from:u,to,net:'N1',type:'SITREP',priority:'routine',text:words(1)});
 assert.ok(a&&isFinite(a.time)&&u.hands&&u.hands.act==='radio','the first is said');
 const b=s.transmit({from:u,to,net:'N2',type:'SITREP',priority:'routine',text:words(2)});
 assert.ok(b&&b.dropped&&!isFinite(b.time),'a routine call queued behind '+a.seconds.toFixed(1)+' s of his words is not sent');
 const m=s.sendCommandMessage(u,to,'REPORT',{x:u.x+150,y:u.y,vehicle:false,time:s.time,source:'sight',id:'late'});
 const rec=s.radioLog[s.radioLog.length-1];
 if(rec&&rec.from===u.id&&rec.type==='CONTACT'&&rec.dropped){
  assert.ok(isFinite(m.at)&&m.at-m.sent<3,'a dropped report goes as the net sends one it drops ('+(m.at-m.sent).toFixed(2)+' s)');
 }else{
  assert.ok(isFinite(rec.time)&&rec.time-s.time<=RM.patience.priority+1e-6,'a report said starts within 9 s');
 }
});

test('An order is said within the net\'s patience or not held at all',()=>{
 const {s,u,to}=scene();
 for(let i=0;i<4;i++)s.transmit({from:u,to,net:'Q'+i,type:'SITREP',priority:'routine',text:words(10+i)});
 const t0=s.time,o=s.transmit({from:u,to,net:'QO',type:'ORDER',priority:'priority',text:'GAT TWO, THIS IS GAT ONE, ASSAULT SECTOR NORTH, GRID ONE TWO THREE FOUR. ACKNOWLEDGE. OVER.'});
 assert.ok(o.dropped||o.time-t0<=RM.patience.priority+1e-6,'started in '+(o.time-t0).toFixed(2)+' s, or not held');
});

test('A call put down for a magazine gives up its slot on the net, and is made after',()=>{
 const {s,u,to}=scene();
 s.sendCommandMessage(u,to,'REPORT',{x:u.x+150,y:u.y,vehicle:false,time:s.time,source:'sight',id:'mag'});
 const rec=s.radioLog[s.radioLog.length-1],net=rec.net;
 assert.ok(s.netBusy[net].until>s.time+1,'the net held for his words');
 u.rounds=0;u.cooldown=0;s.reloadWeapon(u);
 assert.equal(u.hands&&u.hands.act,'reload','the handset down for a magazine');
 /* (In turn 7.412: the net is busy for as long as the others talking on it make it, and not for his words) */
 const others=Math.max(s.time,...s.radioLog.filter(r=>r!==rec&&r.net===net&&isFinite(r.time)&&!r.cut).map(r=>S.airEnd(r)));
 assert.ok(s.netBusy[net].until<=others+1e-9,'its slot on the net given up');
 /* (In turn 7.412: the net may be busy when the magazine is in, and he waits for his gap with his hands free) */
 let k=0;while(!(u.hands&&u.hands.act==='radio')&&k++<900)s.step(1/30);s.step(1/30);
 assert.ok(isFinite(rec.time)&&u.hands&&u.hands.act==='radio','then he makes it');
});

console.log(n+' passed');
