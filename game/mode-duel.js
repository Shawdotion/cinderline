/* GENERATED from src/mode-duel.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* One against one.

   A deliberately reduced scenario: two named men, a small walled yard, and whatever they were
   given to fight with. Everything that normally hides the model — twenty men firing, a
   command net, a mortar section — is taken away, so what is left is visible. A pistol duel is
   decided by who gets a sight picture first and whether his hands are steady. A knife fight is
   decided by reach, stamina and who ends up underneath. A bare-handed fight takes a long time
   and both men are ruined at the end of it.

   It is also the scenario where the individual layer is easiest to read: two men with the same
   service record, the same weapon and different quirks fight differently, and over a dozen
   runs the man who flinches on the first round loses more often than he should.

   Three arms sets: pistols, knives, bare hands. A mixed pairing puts a knife against a pistol,
   which is the one that is actually about distance. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,resolve=P.resolveObjectives,step=P.step;
/* Fair yard 6.7.1 (S.duelFairModel, listed with the melee switches in duel-yard.js): a man looking for another man in
   the yard looks for him from his own side of it (below, nearSide). Off, both are sent to the same place as before. */
const FAIR=S.duelFairModel||(S.duelFairModel={on:true});

const ARMSETS     ={
 pistol:{label:'Service pistols',weapon:'PISTOL',gun:'m9',magazines:1,arm:'pistolwhip',
  note:'One magazine each. Nobody is reloading twice.'},
 knife:{label:'Knives',weapon:'RIFLE',gun:null,magazines:0,arm:'knife',
  note:'No firearms. Reach, stamina, and whoever ends up on the ground.'},
 fists:{label:'Bare hands',weapon:'RIFLE',gun:null,magazines:0,arm:'hands',
  note:'It takes a long time and neither man walks away undamaged.'},
 mixed:{label:'Knife against pistol',weapon:null,gun:null,magazines:1,arm:null,
  note:'One pistol, one knife. Entirely a question of distance.'}
};
S.duelArms=ARMSETS;

const YARD={w:28,h:22};
/* How many the duel yard puts on a side (Duel 6.4.3): its fighter for that side may be a list of fighters, one to eight;
   more where a mode built on the yard asks for them (S.duelYardCap: the Hold's bands, Steel 6.6). */
const sideSize=(k     )=>{
 const st=S.settings||{},dy=st.duelArms==='yard'||st.duelYard?st.duelYard:null,f=dy&&dy[k];
 return Array.isArray(f)&&f.length?clamp(f.length,1,st.duelYardCap||S.duelYardCap||8):1;
};
S.duelSideSize=sideSize;

P.setup=function(){
 setup.call(this);
 if((S.settings&&S.settings.scenario)!=='duel'||this.mode!=='skirmish')return;
 this.scenario='duel';
 this.duelSet=ARMSETS[S.settings.duelArms]?S.settings.duelArms:'pistol';
 this.map={w:YARD.w,h:YARD.h};
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];
 this.vehicles=[];this.transports=[];this.sites=[];this.facilityProjects=[];this.ammoCaches=[];

 // A walled yard with enough in it to break the line, and no way out of it.
 const w=YARD.w,h=YARD.h;
 this.object(w/2,.6,w,1.2,3.2,'brick',900);
 this.object(w/2,h-.6,w,1.2,3.2,'brick',900);
 this.object(.6,h/2,1.2,h,3.2,'brick',900);
 this.object(w-.6,h/2,1.2,h,3.2,'brick',900);
 for(const [x,y,pw,pd,ph,m] of [
  [w/2,h/2,1.4,1.4,1.9,'concrete'],
  [w*.28,h*.3,2.2,1,1.1,'wood'],[w*.72,h*.7,2.2,1,1.1,'wood'],
  [w*.75,h*.28,1.2,1.2,1.4,'concrete'],[w*.25,h*.72,1.2,1.2,1.4,'concrete']
 ])this.object(x,y,pw,pd,ph,m,m==='wood'?90:400);
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.sectors=[{name:'YARD',x:w/2,y:h/2,id:0,control:0,owner:-1,weight:1,contested:false}];
 this.bases=[3.5,w-3.5];

 // Two men, one each, and nobody else. The duel yard may ask for more on a side (Duel 6.4.3): a lone man against
 // three, two pairs, a brawl of eight a side. One a side is the old duel, to the bit.
 const nA=sideSize('a'),nB=sideSize('b');
 if(nA===1&&nB===1){
 const pick=(team     )=>this.units.find((u     )=>u.team===team&&!u.zombie&&!u.editorRemoved);
 const blue=pick(0),red=pick(1);
 this.units=[blue,red].filter(Boolean);
 this.units.forEach((u     ,i     )=>{
  u.id=i;u.squad=i?'RED DUELLIST':'BLUE DUELLIST';
  u.x=i?w-4:4;u.y=h/2+(i?1.5:-1.5);
  u.path=[];u.goal=null;u.angle=i?Math.PI:0;u.roe='free';u.manual=false;
  u.stanceOrder='stand';u.posture='stand';u.radio=false;
 });
 this.squads=this.units.map((u     ,i     )=>({key:u.squad,team:i,type:'ASSAULT',initial:1,index:0,
  aggression:1,flankSign:i?1:-1}));
 for(const [i,u] of this.units.entries())this.armDuellist(u,i);
 }else{
  /* each side one squad, so the company's one order ("go and get them") reaches every man on it; the men stand a
     pace and a half apart across their own end of the yard (the arena moves them to its own places after) */
  const take=(team     ,n     )=>this.units.filter((u     )=>u.team===team&&!u.zombie&&!u.editorRemoved).slice(0,n);
  const sides=[take(0,nA),take(1,nB)];
  this.units=sides[0].concat(sides[1]);
  sides.forEach((list,t)=>list.forEach((u     ,k     )=>{
   u.squad=t?'RED SIDE':'BLUE SIDE';
   u.x=t?w-4:4;u.y=clamp(h/2+(t?1.5:-1.5)+(k-(list.length-1)/2)*1.5,2,h-2);
   u.path=[];u.goal=null;u.angle=t?Math.PI:0;u.roe='free';u.manual=false;
   u.stanceOrder='stand';u.posture='stand';u.radio=false;
  }));
  this.units.forEach((u     ,i     )=>{u.id=i;});
  this.squads=sides.map((list,t)=>({key:t?'RED SIDE':'BLUE SIDE',team:t,type:'ASSAULT',initial:list.length,index:0,
   aggression:1,flankSign:t?1:-1}));
  for(const u of this.units)this.armDuellist(u,u.team);
 }
 this.operationLimit=240;
 this.rebuildSpatial();
 this.resetCommandNet?.();
 const set=ARMSETS[this.duelSet];
 this.log('DUEL',set.label+'. '+set.note);
};

P.armDuellist=function(u     ,index     ){
 const set=ARMSETS[this.duelSet];
 /* A mixed pairing gives the first man a pistol and the second a knife; everything else arms
    both the same. */
 const mine=this.duelSet==='mixed'?(index?ARMSETS.knife:ARMSETS.pistol):set;
 u.weapon=mine.weapon||'RIFLE';
 /* Each man's service pistol is his army's (pistols.js); the M9 with that switch off. */
 const gun=mine.gun==='m9'&&S.pistolsModel&&S.pistolsModel.on&&this.pistolIssue?this.pistolIssue(u):mine.gun;
 if(gun&&this.equipWeapon)this.equipWeapon(u,gun);
 if(this.initAmmunition){
  u.magazines=null;this.initAmmunition(u);
  u.magazines=u.magazines.slice(0,mine.magazines);
  if(!mine.gun){u.rounds=0;u.magazines=[];}
  this.syncReserve(u);
 }
 /* `false`, not null: the sidearm issue (combat-options.js) fills an empty holster, and a knife fighter's
    holster is not empty, it is not there. */
 if(!mine.gun){u.rounds=0;u.reserveRounds=0;u.sidearm=false;u.primaryWeapon=null;u.activeSlot='primary';}
 u.meleeArm=mine.arm||(mine.gun?'pistolwhip':'knife');
 u.duelArm=mine.label;
 /* A man with a knife carries no gun at all, which is not the same as having run out of rounds: nobody
    sends him back to replenish (ai-net.js readiness). And a duel is fought with what it says: no
    grenades — one knife fight was won with one. */
 u.noFirearm=!mine.gun;
 u.noGrenades=true;u.grenadeLoad={};u.grenades=0;u.smokeCharges=0;
};

/* The duel has no tactics of its own any more (Combined Arms 3.0). It used to override each man's
   thinking with a script of three rules — close if unarmed, back off if too close, step out if no
   line. Each man is now fought by the same soldier the rest of the game uses: his "company" is told,
   as any company is told, to go and get the other man — an attack on where he was last seen, or on
   the middle of the yard until he has been seen at all — and the man carries it out with the section
   drills, his senses and his reflexes. Closing with a blade, giving ground with a pistol, working round
   a pillar for a line: those are the general soldier's (ai-soldier.js handToHand, ai-section.js attack
   drill), and he does them in a battle too. */
(S.missionHooks??=[]).push(function(           team     ){
 if(this.scenario!=='duel')return null;
 return{type:'CUSTOM',press:{ordered:true},reason:'One against one',plan(           team     ,free     ,picture     ,tasks     ,why     ){
  const q=free[0];if(!q)return;
  const seen=picture.filter((r     )=>r.id!=null&&this.time-r.time<25).sort((a     ,b     )=>b.time-a.time)[0];
  let at=seen?{x:seen.x,y:seen.y}:{x:this.map.w/2,y:this.map.h/2};
  const co=this.companyNode(team);
  /* The brief says what each man carries. A man with a gun against a man with only a blade does not go
     looking for him round the pillar: he takes a place that sees the yard and lets him come. */
  const me=this.units.find((u     )=>u.team===team&&u.alive),foe=this.units.find((u     )=>u.team!==team);
  if(!seen&&me&&foe&&!foe.zombie&&FAIR.on)at=nearSide(this,at,me);
  if(me&&!me.noFirearm&&foe&&foe.noFirearm){
   const face=seen?{x:seen.x,y:seen.y}:{x:this.map.w/2,y:this.map.h/2};
   const hold=this.positionNear?this.positionNear(team,{x:me.x,y:me.y},face,{radius:6}):{x:me.x,y:me.y};
   tasks[q.key]=S._newTask('DEFEND',hold,{face,reason:'He has only a blade: holding where I can see him come'});
   why.push('Letting him come');return;
  }
  /* At the place he was seen, or heard, and he is not there: look where he could be. Only once he has got
     there and found it empty — the attack drill consolidating on nobody — or is standing on it; a place
     counts as looked at once he is at it or can see it. */
  let searching=false;
  const heard=picture.slice().sort((a     ,b     )=>b.time-a.time)[0];
  const sec=this.sectionAI?.[q.key];
  const from=heard?{x:heard.x,y:heard.y}:{x:this.map.w/2,y:this.map.h/2};
  const onIt=sec&&sec.phase==='consolidate'||me&&dist(me,from)<5;
  const reached=(p     )=>dist(me,p)<6||!!(this.viewFrom&&this.viewFrom(me,p,'stand'));
  if(me&&(!seen||this.time-seen.time>4)&&onIt){
   co.looked=(co.looked||[]).filter((l     )=>this.time-l.t<40);
   if(co.search&&reached(co.search))co.looked.push({x:co.search.x,y:co.search.y,t:this.time});
   if(!co.search||reached(co.search))co.search=this.searchPoint(team,me,from,co.looked);
   if(co.search){at=co.search;searching=true;}
  }else if(co&&co.search&&me&&!reached(co.search)&&(!seen||this.time-seen.time>4)){at=co.search;searching=true;}
  else co&&(co.search=null);
  /* A search point is its own objective, so that the order goes out even when the place is a few metres
     from the last one — an order within fourteen metres of the one before is not sent again. */
  tasks[q.key]=S._newTask('ATTACK',at,{goNow:true,forced:true,objectiveId:searching?'search:'+Math.round(at.x)+','+Math.round(at.y):null,label:seen?'him':'the yard',
   reason:searching?'Not where he was: searching round the cover':seen?'Go and get him: last seen '+Math.round(this.time-seen.time)+' s ago':'Find him'});
  why.push(searching?'Searching for him':seen?'Going for him':'Looking for him');
 }};
});

/* The free ground at a point as he comes to it (Fair yard 6.7.1). The yard's pillar stands on its middle, where each man
   goes until he has seen the other, and a point that cannot be stood on is moved to the first free ground round it
   counted from the east (ai-section.js standable: the world's own axis, which is right for one man and wrong for two).
   Both men were sent to the pillar's east face. The man who started on that side was there first and stood; the other
   came round the corner onto his point, and the eastern man struck first in two fights out of three, whichever side he
   was. Each now goes to the free ground nearest the point on his own side of it: the same place, seen from either man. */
function nearSide(sim     ,p     ,me     ){
 const r=.32,cx=Math.round(p.x),cy=Math.round(p.y);
 if(!sim.blocked(cx,cy,r))return p;
 let best=null,bp=Infinity,bm=Infinity;
 for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){
  const x=cx+dx,y=cy+dy;
  if(x<=2||y<=2||x>=sim.map.w-2||y>=sim.map.h-2||sim.blocked(x,y,r))continue;
  const dp=Math.hypot(x-p.x,y-p.y),dm=Math.hypot(x-me.x,y-me.y);
  if(dp<bp-1e-6||dp<bp+1e-6&&dm<bm){best={x,y};bp=dp;bm=dm;}
 }
 return best||p;
}

P.resolveObjectives=function(dt     ){
 if(this.scenario!=='duel')return resolve.call(this,dt);
 const up=(u     )=>u&&u.alive&&!u.incapacitated;
 /* sides of more than one (Duel 6.4.3): a side is beaten when every man on it is down */
 if(this.units.length>2){
  const A=this.units.filter((u     )=>u.team===0),B=this.units.filter((u     )=>u.team===1),a=A.filter(up),b=B.filter(up);
  const near=A.length&&B.length?Math.min(...A.map((x     )=>Math.min(...B.map((y     )=>dist(x,y))))):YARD.w;
  this.capture=clamp(1-near/YARD.w,0,1);
  /* a man left alone against more can give himself up (prisoners.js: he is no longer a combatant), and the yard says so */
  const gave=(L     )=>{const n=L.filter((u     )=>u.prisoner&&u.surrendered).length;return n?' '+(n===1?(this.ensurePerson?this.ensurePerson(L.find((u     )=>u.prisoner&&u.surrendered)).name:'One man')+' gave himself up':n+' gave themselves up')+'.':'';};
  const who=(list     ,all     ,side     ,lost     )=>(list.length===1?(this.ensurePerson?this.ensurePerson(list[0]).name:side)+' is still standing'+(all.length>1?', the last of '+all.length:'')+'.':
   list.length+' of '+all.length+' on '+side+' are still standing.')+gave(lost);
  if(!a.length&&!b.length){this.result='DRAW';this.endReason='Everyone is down.'+gave(A)+gave(B);}
  else if(!b.length){this.result='VICTORY';this.endReason=who(a,A,'Blue',B);}
  else if(!a.length){this.result='DEFEAT';this.endReason=who(b,B,'Red',A);}
  else if(this.time>=this.operationLimit){this.result='DRAW';this.endReason='Neither side could finish it.';}
  return;
 }
 const blue=this.units[0],red=this.units[1];
 this.capture=blue&&red?clamp(1-dist(blue,red)/YARD.w,0,1):0;
 if(!up(blue)&&!up(red)){this.result='DRAW';this.endReason='Both men are down.';}
 else if(!up(red)){this.result='VICTORY';
  this.endReason=(this.ensurePerson?this.ensurePerson(blue).name:'Blue')+' is still standing.';}
 else if(!up(blue)){this.result='DEFEAT';
  this.endReason=(this.ensurePerson?this.ensurePerson(red).name:'Red')+' is still standing.';}
 else if(this.time>=this.operationLimit){this.result='DRAW';this.endReason='Neither man could finish it.';}
};

P.step=function(dt     ){if(this.result)return;step.call(this,dt);};
})(typeof globalThis!=='undefined'?globalThis:this);
