/* A man in the wheat 7.30.2: shape-and-direction checks on the mission's own small battle.
   - the cry: past his mask he screams, a chest open to the air gasps, under it with a mate near he calls, out cold he is
     silent; the push falls with his blood;
   - the ear: a scream is heard 300 m across open country by day and not through a town's din, and not in a firefight's
     unbroken reports; what it tells a mate is that a man is down, about there;
   - knowing: a mate who neither saw, heard nor was told does not go; told, he does;
   - the gate: a shooter told to wound lays on the hips in the open; over July corn the hips are hidden and he lays on the
     lowest of him that shows; a man crouched in July corn is no shot at all;
   - the corn's sight: lying behind it nothing beyond is seen, standing the head and shoulders are;
   - the mission: the wheat as tall as its day, the sniper's hide one of his five, his order 'low', the section on the lane.
   node tests/test-wheat-7302.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
const S=CinderSim.Simulation;
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}
const mission=(month,day,seed)=>{
 S.settings={mode:'skirmish',scenario:'wheat',compactLayout:'wheat',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',
  fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none',squads:2,wheat:{date:{month,day}}};
 const s=new S(seed||3);s.setAutoplay(true);return s;
};
const s=mission(7,15);
const blue=s.units.filter(u=>u.team===0),red=s.units.filter(u=>u.team===1);
const put=(u,x,y,posture)=>{u.x=x;u.y=y;u.path=[];u.posture=posture||'stand';};

test('the mission: the wheat as tall as its day, the sniper in one of his hides with the order to wound, the section on the lane',()=>{
 assert.equal(s.wheat.cropH,1.35,'July wheat');
 assert.equal(mission(5,28).wheat.cropH,.75,'late May wheat');
 assert.equal(red.length,2);
 const sn=s.units[s.wheat.sniper];
 assert.equal(sn.aimFor,'low');assert.equal(sn.weapon,'SNIPER');
 assert.ok(S.wheatModel.hides.some(h=>h.key===s.wheat.hide),'a hide of his five');
 assert.ok(blue.every(u=>u.x<S.wheatModel.hedges.west),'the section behind the west hedge');
 assert.equal(s.stands.length,1);
});

test('who cries: past the mask a scream; a chest open to the air a gasp; under it with a mate near a call; out cold nothing',()=>{
 const u=blue[0];
 u.injury=u.injury||s.injuryOf(u);
 u.injury.pain=1.2;u.vitals.blood=1;u.injury.chest=null;
 assert.equal(s.cryVoice(u).kind,'scream');
 u.injury.chest={open:true,sealed:false,tension:false};
 assert.equal(s.cryVoice(u).kind,'gasp');
 u.injury.chest=null;
 const m=s.cryMask(u);u.injury.pain=m.pain*.8;u.suppression=0;
 assert.equal(s.cryVoice(u).kind,'call','a mate within a shout');
 u.injury.pain=1.2;u.vitals.blood=.6;
 assert.equal(s.cryVoice(u),null,'under the line of consciousness');
 u.vitals.blood=.8;const lo=s.cryVoice(u);u.vitals.blood=1;const hi=s.cryVoice(u);
 assert.ok(lo.L1<hi.L1-5,'a man who has lost a fifth of his blood screams quieter: '+lo.L1.toFixed(1)+' < '+hi.L1.toFixed(1));
 u.injury.pain=0;
});

test('the ear: a scream heard 300 m across a field by day, not through a town\'s din, not through unbroken fire',()=>{
 const [a,b]=blue,crier=a,friend=b;
 put(crier,60,120);put(friend,60,120-300>5?120:5);put(friend,60+300*Math.cos(.3),120+0);friend.x=Math.min(friend.x,S.wheatModel.W-5);
 put(friend,40,120);put(crier,40+280,120,'prone');crier.x=318;   // 278 m along the field
 friend.cries={};
 const ev={kind:'scream',x:crier.x,y:crier.y,L1:105,single:105,indoor:false,t:s.time,by:crier.id,len:2.2};
 s._cryReports=[];
 s.cryHear(crier,ev);
 assert.ok(friend.cries[crier.id],'heard at '+Math.round(Math.hypot(friend.x-crier.x,friend.y-crier.y))+' m');
 const kept=s.soundBackground;
 s.soundBackground=function(){return 55;};friend.cries={};
 s.cryHear(crier,ev);
 assert.ok(!friend.cries[crier.id],'not heard over a town\'s din at that range');
 s.soundBackground=kept;friend.cries={};
 s._cryReports=Array.from({length:12},(_,i)=>({x:friend.x+3,y:friend.y,L1:150,t:s.time-.05*i,drown:.25}));
 s.cryHear(crier,ev);
 assert.ok(!friend.cries[crier.id],'drowned by a burst of reports beside him');
 s._cryReports=[];
});

test('knowing: a mate who neither saw, heard nor was told does not go to him; told, he does',()=>{
 const [v,u]=blue;
 put(v,200,40,'prone');v.incapacitated=true;v.alive=false;
 put(u,190,40,'crouch');u.knowDown={};u.cries={};u._unseenAt={};
 assert.equal(s.knowsCasualty(u,v),false,'lying in July wheat 10 m off, silent: unknown');
 s.cryTell(blue[2],v,{x:v.x,y:v.y});
 put(blue[2],180,40,'stand');
 u.knowDown[v.id]={x:v.x,y:v.y,t:s.time,how:'told'};
 assert.equal(s.knowsCasualty(u,v),true,'told');
 v.incapacitated=false;v.alive=true;v.posture='stand';
});

test('the gate: hips in the open; over July corn the lowest that shows; a man crouched in it is no shot',()=>{
 const sn=s.units[s.wheat.sniper],t=blue[3];
 const g=x=>s.heightAt(x,120)||0;
 put(sn,340,120,'crouch');
 put(t,330,121,'stand');                                     // on the grass, out of the corn
 let a=s.aimPointFor(sn,t);
 assert.equal(a.part,'low');assert.ok(Math.abs(a.z-g(330)-.8)<.05,'hips at 0.8 m: '+(a.z-g(330)).toFixed(2));
 put(t,200,121,'stand');                                     // in the July wheat
 a=s.aimPointFor(sn,t);
 assert.equal(a.part,'low');assert.ok(a.z-g(200)>1.35,'over the ears: '+(a.z-g(200)).toFixed(2));
 put(t,200,121,'crouch');
 a=s.aimPointFor(sn,t);
 assert.equal(a.z,null,'nothing of him over the corn');
});

test('the corn\'s sight: lying behind it nothing beyond; standing, head and shoulders',()=>{
 const [u,v]=blue;
 put(v,150,120,'stand');put(u,60,120,'prone');
 const low=s.foliageSee(u,v);
 u.posture='stand';
 const high=s.foliageSee(u,v);
 assert.ok(low<.05,'lying: '+low.toFixed(3));
 assert.ok(high>.4,'standing: '+high.toFixed(3));
});

test('the battle fights the mission: rounds fired within three minutes, the voices looked at',()=>{
 /* (One eye 7.47.1) a kneeling eye is the battle's 1.1 m, level with 10 June's 1.1 m ears: the hedge corner then sees
    95% of the field, the sniper takes it, and the section meets him later (first shot 65-144 s over seeds 1-7, was
    26-32 s from the barn); so the check is a fight within three minutes, not one */
 const m=mission(6,10,4);
 for(let i=0;i<180*30&&!m.result&&!(m.stats.shots>0);i++)m.step(1/30);
 assert.ok(m.stats.shots>0,'shots '+m.stats.shots);
 assert.ok(S.cryModel.stats.looks>0);
});

console.log(n+' passed');
