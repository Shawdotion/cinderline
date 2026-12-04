/* GENERATED from src/mates-word.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mates 7.0.10, part 2 — THE CALL (design: SQUAD.md §2.4 and §2.5; the cause measured in DIAG-fire.md).

   The second cause of a man fighting alone with mates round him: each man had to find the enemy himself. A section's
   contact call ("CONTACT LEFT! 150, MACHINE GUN!") went once to the radio log at the section's react, and nothing read it;
   a mate who had not seen the enemy looked where his own ears had put a crack, and in a fire fight the eye needs nearly
   a second of looking in the right place to be sure. Now a man who sees the enemy says so, and the call is a sound
   (CQB2's core, cqb-calls.js: said at a shout, 82 dB at a metre, for its air time; heard or lost by every listener of
   every side within 30 m against the din, his ears and his arousal), and what it carries is the words he got out.

   WHO CALLS. A man who sees an enemy inside his weapon's reach, or was fired on and knows from where, when nothing he
   said or heard in the last thirty seconds was within fifteen metres of it, after a moment's taking it in (1.2 s drilled
   to 5 s, longer the more afraid the undrilled part of him is). He CALLS (drilled 1.0; naive 0.4 + 0.4·s: the frightened
   shout), SHOOTS ONLY (drilled 0.5; naive 0.8·(1 − s)), or says NOTHING (naive 0.5·s), by the contact drill as his army
   taught it (mates-firm.js's record, key `contact`). A man alone says nothing: one of his own must be within 30 m.

   WHAT HE SAYS, by what he was taught of indicating a target (key `indicate`: police 0.35, the 1944 infantry 0.7, whose
   recruits learnt fire orders, modern infantry 0.7, SWAT 0.7, operators 0.95; his observation beyond his months; SQUAD.md
   §2.2): with 0.8 of it, the clock, the range, a feature and what ("CONTACT, TWO O'CLOCK, 150, BY THE WALL, MACHINE
   GUN!"); 0.6, the clock, the range and what; 0.4, the clock and what; 0.2, a quarter ("CONTACT LEFT!"); below it,
   "THERE!", which gives nothing but the caller to look at.

   WHAT HEARING GIVES. A mate who hears it believes what the words say, never the truth: round a named feature, four
   metres; a clock word, the bearing to fifteen degrees, a quarter to forty-five; a range said, to a tenth of it, none
   said, half of it along the bearing; all widened by his own uptake (1.5 − 0.5·A of his `indicate`). He turns his eyes
   there (a sweep as wide as his error; a drilled man on an arc in a defence glances, a second and a half in four, and
   goes back to his arc), goes firm on it if he is walking (mates-firm.js), and fires on it if the place is close enough
   to be a position (fifteen metres or better). A man who heard it and knows to pass it on (drilled 0.8, naive 0.1), with
   a mate of his section near him who was too far from the caller, says it again once: the call goes down a section in
   open order at the speed of men shouting. The enemy hears it too, and turns to a voice (cqb-calls.js).

   S.mateWordModel.on is the switch; off, every wrapper hands straight to the code before. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const WM     =S.mateWordModel={on:true,stats:{calls:0,relays:0,heard:0,there:0,shoot:0,quiet:0,eyes:0,alone:0,lost:0}};
{const L=S.matesSwitches||(S.matesSwitches=[]);if(!L.includes('mateWordModel'))L.push('mateWordModel');}
const MM=S.mateModel||(S.mateModel={});
const C=MM.word=Object.assign(MM.word||{},{
 /* what each force teaches of indicating a target after a year in a unit (SQUAD.md §2.2; EST, anchors there) */
 indicate:{civ:.05,civGun:.25,police:.35,swat:.7,inf1944:.7,infCold:.7,infModern:.7,sof:.95,militia:.35},
 school:{inf1944:.6,def:.5},tauYears:1,
 callTau:[5,1.2],relayTau:[2,.5],   // s to say it: naive, drilled
 keep:30,near:15,told:10,range:30,   // s a call is remembered; m within which it is the same place; s a told point lasts; m earshot of his own
 err:{feature:4,clock:15,quadrant:45,range:.1},
 relayFar:15,relayNear:15,relayDepth:2,
 glance:{every:4,for:1.5},
 every:.5                            // s between a man's asking himself
});
if(MM.keys)MM.keys.indicate={k:C.indicate,school:C.school,tauYears:C.tauYears,N:(MM.firm&&MM.firm.N)||{},skill:'observation',salt:0x7c2};
const on=()=>WM.on===true;
function h01(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
function pick(A     ,opts     ){let best=null,bv=-Infinity;for(const o of opts){const v=A*o.d+(1-A)*o.n;if(v>bv+1e-12){bv=v;best=o.id;}}return best;}
const stressOf=(sim     ,u     )=>sim.cqbStress?sim.cqbStress(u):clamp(u.suppression||0,0,1);
const wrapA=(a     )=>DM.atan2(DM.sin(a),DM.cos(a));
const soldier=(u     )=>u&&u.alive&&!u.incapacitated&&!u.zombie&&!u.vehicle&&!u.civilian&&!u.hostage&&u.squad!=null;

/* The key a mates call goes by while it is being said: nothing in CQB2 answers it (no clearing team acts on "CONTACT"),
   and the core's radio list does not know it. */
let SAYING     =null;
const baseKey=S.cqbCallKey;
if(baseKey)S.cqbCallKey=function(text     ){return SAYING||baseKey(text);};

/* ---- saying it ------------------------------------------------------------------------------------------------------ */
P.mateSay=function(u     ,kind     ,text     ,mates     ){
 if(!on()||!this.cqbCall)return null;
 const R=C.range;let any=false;
 for(const v of this.units)if(v!==u&&v.team===u.team&&soldier(v)&&Math.abs(v.x-u.x)<R&&Math.abs(v.y-u.y)<R&&Math.hypot(v.x-u.x,v.y-u.y)<R){any=true;break;}
 if(!any){WM.stats.alone++;return null;}
 SAYING='MATES:'+kind;let call=null;
 try{call=this.cqbCall(u,text,{effort:'shouted',priority:'flash'});}finally{SAYING=null;}
 if(call)call.mates=Object.assign({kind,by:u.id,team:u.team},mates);
 return call;
};
/* The words: a clock from his own front, the range to 25 m, the nearest feature to his point, what it is. */
const HOURS=['TWELVE','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN'];
P.mateFeature=function(pt     ){
 const b=this.buildingWith?this.buildingWith(pt,6):null;
 if(b)return{x:b.x,y:b.y,name:'THE BUILDING'};
 let best=null,bd=6;
 for(const o of this.objects||[]){
  if(!(o.hp>0)||o.leaf||Math.abs(o.x-pt.x)>bd||Math.abs(o.y-pt.y)>bd)continue;
  const d=Math.hypot(o.x-pt.x,o.y-pt.y);if(d>=bd)continue;
  const name=o.tree?'THE TREE':o.material==='sand'?'THE SANDBAGS':o.material==='wood'?'THE FENCE':o.material==='steel'?'THE WRECK':o.material==='brick'||o.material==='concrete'||o.material==='stone'?'THE WALL':null;
  if(name){bd=d;best={x:o.x,y:o.y,name};}
 }
 return best;
};
P.mateWords=function(u     ,pt     ,E     ,q     ,fired     ,said     ){
 const face=u.facing??u.angle??0,rel=wrapA(DM.atan2(pt.y-u.y,pt.x-u.x)-face),d=dist(u,pt);
 const hour=((Math.round(rel/(Math.PI/6))%12)+12)%12;
 const what=said||(E?(E.vehicle?'VEHICLE':E.weapon==='MG'?'MACHINE GUN':E.weapon==='SNIPER'||E.weapon==='MARKSMAN'?'SNIPER':'ENEMY'):'FIRING');
 const rng=String(Math.max(25,Math.round(d/25)*25));
 const W={clock:false,range:false,feature:null,quad:false,there:false,d};
 let text;
 if(q>=.8){const f=this.mateFeature(pt);W.clock=W.range=true;if(f)W.feature=f;
  text='CONTACT, '+HOURS[hour]+' O\'CLOCK, '+rng+(f?', BY '+f.name:'')+', '+what+'!';}
 else if(q>=.6){W.clock=W.range=true;text='CONTACT, '+HOURS[hour]+' O\'CLOCK, '+rng+', '+what+'!';}
 else if(q>=.4){W.clock=true;text='CONTACT, '+HOURS[hour]+' O\'CLOCK, '+what+'!';}
 else if(q>=.2){W.quad=true;text='CONTACT '+(this.clockWord?this.clockWord(u,pt,face):'FRONT')+'!';}
 else{W.there=true;text=fired?'THEY\'RE SHOOTING AT US! THERE!':'THERE!';}
 return{text,W,what};
};
function secOf(sim     ,u     ){return sim.sectionAI&&sim.sectionAI[u.squad]||null;}
function calledList(sim     ,sec     ){const L=sec.called||(sec.called=[]);while(L.length&&sim.time-L[0].t>C.keep)L.shift();return L;}
/* Does he see an enemy, or know where he is being fired on from? */
function contactOf(sim     ,u     ){
 const reach=sim.weaponSpec?sim.weaponSpec(u,'range').range:200;
 for(const id of u.seen||[]){const e=sim.entity?sim.entity(id):null;
  if(e&&e.alive&&!e.incapacitated&&e.team!==u.team&&!e.zombie&&!e.civilian&&!e.hostage&&dist(u,e)<=reach)return{key:'e'+e.id,x:e.x,y:e.y,E:e,fired:false};}
 const m=u.memory;
 if(u.shotAtAt!=null&&sim.time-u.shotAtAt<3&&m&&sim.time-m.time<4)return{key:'f'+Math.round(m.x/10)+','+Math.round(m.y/10),x:m.x,y:m.y,E:null,fired:true};
 return null;
}
P.mateCallStep=function(u     ){
 const sec=secOf(this,u);if(!sec)return;
 const now=this.time;
 /* a relay he owes */
 const R=u._mwRelay;
 if(R&&now>=R.at){u._mwRelay=null;
  const call=this.mateSay(u,'contact',R.text.replace(/!$/,', PASS IT ON!'),{x:R.x,y:R.y,q:R.q,words:R.W,what:R.what,depth:R.depth,root:R.root});
  if(call){WM.stats.relays++;calledList(this,sec).push({x:R.x,y:R.y,t:now,by:u.id,heard:[]});}
 }
 const K=contactOf(this,u);
 if(!K){u._mwFirst=null;return;}
 const L=calledList(this,sec);
 if(L.some((c     )=>Math.hypot(c.x-K.x,c.y-K.y)<C.near&&(c.by===u.id||c.heard.includes(u.id))))return;
 if(!u._mwFirst||u._mwFirst.key!==K.key){u._mwFirst={key:K.key,t:now};return;}
 if(now-u._mwFirst.t<this.mateKeyTau(u,'contact',C.callTau))return;
 const A=this.mateKeyA(u,'contact'),s=stressOf(this,u);
 const ch=pick(A,[{id:'call',d:1,n:.4+.4*s},{id:'shoot',d:.5,n:.8*(1-s)},{id:'quiet',d:0,n:.5*s}]);
 const rec={x:K.x,y:K.y,t:now,by:u.id,heard:[]};L.push(rec);
 if(ch!=='call'){WM.stats[ch]++;return;}
 const q=this.mateKeyA(u,'indicate'),Wd=this.mateWords(u,K,K.E,q,K.fired);
 const call=this.mateSay(u,'contact',Wd.text,{x:K.x,y:K.y,q,words:Wd.W,what:Wd.what,depth:0,rec});
 if(call){WM.stats.calls++;if(Wd.W.there)WM.stats.there++;}
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const r=baseThink.apply(this,arguments);
 if(on()&&soldier(u)&&!u.possessed&&!(u.cqbt&&u.cqbt.team!=null)&&this.time>=(u._mwAt||0)){u._mwAt=this.time+C.every;this.mateCallStep(u);}
 return r;
};

/* ---- hearing it -------------------------------------------------------------------------------------------------------- */
/* A man of the caller's side listening in a fight gets the drill's margin for a mates call (0 dB, cqb-calls.js). */
const baseThr=P.cqbCallThreshold;
if(baseThr)P.cqbCallThreshold=function(v     ,call     ){
 const T=baseThr.apply(this,arguments);
 if(!on()||!call||!call.mates||v.team!==call.team)return T;
 const M=(S.cqbFlowParams&&S.cqbFlowParams.calls&&S.cqbFlowParams.calls.margin)||{drill:0,other:6};
 return T-(M.other-M.drill);
};
const baseHear=P.cqbHearCall;
if(baseHear)P.cqbHearCall=function(v     ,call     ,L     ){
 const r=baseHear.apply(this,arguments);
 const M=call&&call.mates;
 if(!on()||!M||v.team!==call.team||!soldier(v))return r;
 WM.stats.heard++;
 const now=this.time,by=this.entity?this.entity(call.by):null;
 if(M.rec)M.rec.heard.push(v.id);
 const sec=secOf(this,v);if(sec)calledList(this,sec).push({x:M.x,y:M.y,t:now,by:call.by,heard:[v.id]});
 const Al=this.mateKeyA(v,'indicate'),up=1.5-.5*Al,W=M.words||{};
 if(W.there){v.mk={told:{there:true,by:call.by,x:by?by.x:call.x,y:by?by.y:call.y,err:1e9,t:now}};return r;}
 /* what the words give him, set off by a hash of him and the call inside it */
 const n=v.id|0,c=call.id|0;
 let x,y,err;
 if(W.feature){err=C.err.feature*up;const a=h01(n,c,1)*Math.PI*2,e=h01(n,c,2)*err;x=W.feature.x+DM.cos(a)*e;y=W.feature.y+DM.sin(a)*e;}
 else{
  const ox=by?by.x:call.x,oy=by?by.y:call.y,b0=DM.atan2(M.y-oy,M.x-ox),d0=Math.hypot(M.x-ox,M.y-oy);
  const eb=(W.clock?C.err.clock:C.err.quadrant)*up*Math.PI/180,er=(W.range?C.err.range:.5)*d0*up;
  const b=b0+(h01(n,c,3)*2-1)*eb,d=Math.max(5,d0+(h01(n,c,4)*2-1)*er);
  x=ox+DM.cos(b)*d;y=oy+DM.sin(b)*d;err=Math.hypot(d0*DM.sin(eb),er);
 }
 v.mk={told:{x,y,err,t:now,by:call.by,what:M.what,kind:M.kind}};
 /* passing it on: a mate of his section near him who was too far from the caller to have heard */
 /* one man of a section passes a call on, the first who knows to: everybody passing it on was a section shouting itself hoarse */
 const root=M.root??call.id,R_=this._mwRelayed||(this._mwRelayed=new Map());
 if(R_.size>400)R_.clear();
 const done=R_.get(root)||new Set();
 if((M.depth||0)<C.relayDepth&&!v._mwRelay&&by&&!done.has(v.squad)){
  const ch=pick(Al,[{id:'relay',d:.8,n:.1},{id:'not',d:.2,n:.4}]);
  if(ch==='relay'){
   const mates=this.sectionMembers?this.sectionMembers(v.squad):[];
   if(mates.some((w     )=>w!==v&&soldier(w)&&dist(w,by)>C.relayFar&&dist(w,v)<C.relayNear)){
    const Wd=this.mateWords(v,{x,y},null,Al,false,M.what);
    v._mwRelay={at:now+this.mateKeyTau(v,'indicate',C.relayTau),text:Wd.text,x,y,q:Al,W:Wd.W,what:M.what,depth:(M.depth||0)+1,root};
    done.add(v.squad);R_.set(root,done);
   }
  }
 }
 return r;
};

/* ---- his eyes on it (SQUAD.md §2.5) ----------------------------------------------------------------------------------- */
const baseAttend=P.attend;
if(baseAttend)P.attend=function(u     ){
 const r=baseAttend.apply(this,arguments);
 if(!on()||!u||!u.mk||!u.mk.told||u.zombie||!u.alive)return r;
 const T=u.mk.told,now=this.time;
 if(now-T.t>C.told){u.mk.told=null;return r;}
 const k=u._lookKind;
 if(k==='aim'||k==='startle'||k==='sector')return r;
 /* a drilled man on an arc in a defence glances and goes back to it; the naive one stares */
 if(k==='arc'&&this.mateKeyA(u,'indicate')>.6){const ph=(now+h01(u.id|0,7)*C.glance.every)%C.glance.every;if(ph>=C.glance.for)return r;}
 const d=Math.max(1,dist(u,T));
 u._lookAt={x:T.x,y:T.y};u._lookRel=false;u._look=null;
 u._lookOff=T.there?0:this.sweep?this.sweep(u,clamp(T.err/d,.08,.8)):0;
 const moving=u._speed>.3&&!!(u.path&&u.path.length);
 if(!moving)u._bodyLook=DM.atan2(T.y-u.y,T.x-u.x);
 u._lookKind='told';WM.stats.eyes++;
 return r;
};
})();
