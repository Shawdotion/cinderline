/* GENERATED from src/war-visit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — The War: going to see them.

   A unit on the war's map is a counter with a number of men on it. Click one and SEE THEM, and you are on the
   ground where it is (the same ground a fight there would be fought on: war-battle.js), with every man of it by
   name, and the units of its own side near it — doing what the war has them doing at that hour:

     ON THE MARCH    in file along the way they are going, five metres apart and staggered either side, at a
                     walk, the section commander up near the front and the gun in the middle.
     ON A POSITION   in their holes or along their trench, facing the way the position faces: one man in
                     three on sentry, the rest, by day, at the small jobs of a position — a weapon stripped and
                     cleaned, a hole made deeper, a meal heated, a letter written — and by night asleep in the
                     bottom of their holes, a sentry awake in each pair.
     RESTING         in a loose huddle off the road, under the trees if there are any, two sentries out; by
                     night asleep but for them.
     DIGGING         at the work, crouched over it.
     WORKING         a works party carrying between two points.
     FORMED UP       for an attack: in a line, down on one knee, waiting for the word.

   It is a look, not a fight: nobody of the other side is there and nothing that happens there goes back to
   the war, which stands still while you are with them. BACK TO THE WAR (or leaving the battle any other way)
   takes you back to the map. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

/* What a unit is doing, as the visit shows it. */
W.activityOf=function(war     ,u     ){
 const t=u.task||{type:'idle'};
 if(u.engaged)return{kind:'fighting',text:'in a fight'};
 /* On a route: the next point of it is the way they are walking; the end of it is where they are going. */
 const R=u.route,pts=R&&R.points;
 if(pts&&pts.length&&(R.i||0)<pts.length&&u.dest&&W.distance(u,u.dest)>100){
  const next=pts[Math.min(pts.length-1,R.i||0)],head=W.distance(u,next)>20?next:pts[Math.min(pts.length-1,(R.i||0)+1)];
  return{kind:'march',to:{x:head.x,y:head.y},text:'on the march to '+W.placeName(war,u.dest)};
 }
 if(t.type==='garrison')return{kind:'position',face:t.face||0,dug:(u.dug||0)>=1,text:(u.dug>=1?'dug in at ':'holding at ')+W.placeName(war,u)};
 if(t.type==='build')return{kind:'dig',text:'digging at '+W.placeName(war,u)};
 if(t.type==='operate'||t.type==='harvest')return{kind:'work',text:'at work at '+W.placeName(war,u)};
 if(t.type==='attack'&&t.phase==='stage')return{kind:'formup',face:CinderDMath.atan2((t.target||u).y-u.y,(t.target||u).x-u.x),text:'formed up for the attack on '+(t.name||'the objective')};
 if(t.type==='refit')return{kind:'rest',text:'refitting at '+W.placeName(war,u)};
 return{kind:'rest',text:'resting at '+W.placeName(war,u)};
};
/* The battle settings for a visit: the unit and its own side's units within a few hundred metres. */
W.visitSettings=function(war     ,u     ,opts     ){
 opts=opts||{};
 const size=opts.size||220;
 const near=war.units.filter((v     )=>v!==u&&v.team===u.team&&!v.gone&&!v.engaged&&W.distance(v,u)<size*.45&&W.fit(war,v)>0)
  .sort((a     ,b     )=>W.distance(a,u)-W.distance(b,u)).slice(0,3);
 const units=[u,...near];
 const e     ={id:'visit-'+u.id,x:u.x,y:u.y,attacker:1-u.team,kind:'visit',place:W.placeName(war,u),minutes:0,
  sides:[{units:[]},{units:[]}]};
 e.sides[u.team].units=units.map(v=>v.id);
 const L=W.localeFor(war,e,{size});
 /* Each where it really is relative to the one visited — not on a fight's axis. */
 const c0={x:size/2,y:size/2};
 for(const s of L.sides[u.team]){
  const wu=W.unit(war,s.wid);if(!wu)continue;
  s.x=Math.round(clamp(c0.x+(wu.x-u.x)*.5,16,size-16));s.y=Math.round(clamp(c0.y+(wu.y-u.y)*.5,16,size-16));
  const a=W.activityOf(war,wu);
  if(a.to)a.to={x:a.to.x-L.x0,y:a.to.y-L.y0};
  s.activity=a;
 }
 L.visit={unit:u.id,team:u.team,name:u.name,text:W.activityOf(war,u).text};
 L.sides[1-u.team]=[];
 const sq=L.sides[u.team].filter((s     )=>!s.vehicle).reduce((n     ,s     )=>n+Math.ceil(s.men.length/6),0);
 const armour=L.armour[u.team];
 return{mode:'skirmish',scenario:'none',compactLayout:'war',warLocale:L,mapSize:L.size,squads:Math.max(1,Math.min(12,sq)),
  timeOfDay:L.timeOfDay,weather:L.weather,lighting:'natural',biome:L.biome,environment:'barren',
  armour:armour==='full'?'full':armour==='carriers'?'auto':'none',transport:'none',fireSupport:'none',obstacles:'none',fires:'off',trees:'seeded',power:'none',grid:'none',
  /* (The world 7.20: no drone crews: the battle fielded one of the other side's on a visit where nobody else is) */
  drones:0,aftermath:false,warVisit:{unit:u.id,team:u.team,seed:war.seed}};
};

const SIM=root.CinderSim;
if(!SIM)return;
const {Simulation:S,dist}=SIM,P=S.prototype;
const baseSetup=P.setup,baseResolve=P.resolveObjectives,baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination,baseStep=P.step,baseAfter=P.aftermathApplies;
const JOBS={day:['Cleaning his rifle','Making his hole deeper','Heating a meal','Writing a letter','Checking his magazines','Asleep, with his helmet over his face','Smoking','Filling sandbags'],
 rest:['Eating','Asleep','Talking','Cleaning his rifle','Boots off, seeing to his feet','Smoking','Asleep','Brewing up']};

P.setup=function(...args       ){
 const r=baseSetup.apply(this,args);
 const V=S.settings&&S.settings.warVisit,L=this.warLocale;
 if(!V||!L||!L.visit)return r;
 this.warVisit={...V,text:L.visit.text,name:L.visit.name};
 /* Nobody of the other side is here. */
 for(const u of this.units)if(u.team!==V.team){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 for(const v of this.vehicles)if(v.team!==V.team){v.hp=0;v.editorRemoved=true;v.departed=true;}
 this.vehicles=this.vehicles.filter((v     )=>!v.editorRemoved);
 this.operationLimit=1e9;
 /* Nothing here to take or hold. */
 for(const p of this.sectors||[])p.hidden=true;
 this.sectors=[];
 const night=this.timeOfDay==='night';
 const rnd=W.rng((V.seed^0x51ed)>>>0);
 /* Each man to what his unit is doing. */
 for(const s of L.sides[V.team]){
  const men=(this.warLink||[]).filter((l     )=>l.wid===s.wid).map((l     )=>this.unitById(l.unit)).filter((u     )=>u&&!u.editorRemoved);
  const a=s.activity||{kind:'rest'};
  const n=men.length;
  men.forEach((u     ,i     )=>{
   u.manual=true;u.roe='hold';u.path=[];u.goal=null;u.visitJob=a.kind;
   const put=(x     ,y     )=>{let px=clamp(x,4,L.size-4),py=clamp(y,4,L.size-4);for(let k=0;k<30&&this.blocked(px,py,.35);k++){px+=(rnd()-.5)*3;py+=(rnd()-.5)*3;}u.x=px;u.y=py;};
   if(a.kind==='march'){
    const to=a.to||{x:s.x+60,y:s.y},ang=CinderDMath.atan2(to.y-s.y,to.x-s.x),fx=CinderDMath.cos(ang),fy=CinderDMath.sin(ang);
    /* In file, five metres apart, staggered, the head of it at the unit's place. */
    const back=i*5,side=(i%2?1:-1)*1.6;
    put(s.x-fx*back-fy*side,s.y-fy*back+fx*side);
    const far=Math.min(L.size*.9,150);
    u.path=[{x:clamp(u.x+fx*far,4,L.size-4),y:clamp(u.y+fy*far,4,L.size-4)}];u.visitGoal={...u.path[0]};
    u.pace='walk';u.stanceOrder='stand';u.posture='stand';u.angle=u.facing=u.head=ang;
    u.intent='On the march'+(a.text?': '+a.text.replace(/^on the march /,''):'');
   }else if(a.kind==='position'||a.kind==='formup'||a.kind==='dig'){
    const face=a.face||0,fx=CinderDMath.cos(face),fy=CinderDMath.sin(face);
    const across=((i%2?1:-1)*Math.ceil(i/2))*(a.kind==='formup'?3:4.5);
    put(s.x-fy*across,s.y+fx*across);
    u.angle=u.facing=u.head=face;
    if(a.kind==='formup'){u.posture='crouch';u.stanceOrder='crouch';u.intent='Down on one knee, waiting for the word';}
    else if(a.kind==='dig'){u.posture='crouch';u.stanceOrder='crouch';u.intent='Digging';}
    else{
     const sentry=i%3===0;
     if(sentry){u.posture=a.dug?'crouch':'prone';u.stanceOrder=u.posture;u.intent='On sentry, watching his front';}
     else if(night){u.posture='prone';u.stanceOrder='prone';u.resting=true;u.intent='Asleep in the bottom of his hole';}
     else{u.posture='crouch';u.stanceOrder='crouch';u.intent=JOBS.day[Math.floor(rnd()*JOBS.day.length)];}
    }
   }else if(a.kind==='work'){
    const ang=rnd()*Math.PI*2,r=4+rnd()*8;
    put(s.x+CinderDMath.cos(ang)*r,s.y+CinderDMath.sin(ang)*r);
    u.workA={x:u.x,y:u.y};u.workB={x:clamp(u.x+CinderDMath.cos(ang+1.3)*14,4,L.size-4),y:clamp(u.y+CinderDMath.sin(ang+1.3)*14,4,L.size-4)};
    u.path=[{...u.workB}];u.visitGoal=u.workB;u.pace='walk';u.posture='stand';u.stanceOrder='stand';u.intent='Carrying';
   }else{
    /* Resting: in a huddle, two sentries out. */
    const sentry=i<Math.min(2,Math.ceil(n/4));
    const ang=(i/Math.max(1,n))*Math.PI*2+rnd()*.4;
    if(sentry){put(s.x+CinderDMath.cos(ang)*18,s.y+CinderDMath.sin(ang)*18);u.angle=u.facing=u.head=ang;u.posture='crouch';u.stanceOrder='crouch';u.intent='On sentry';}
    else{const r=2.5+rnd()*4;put(s.x+CinderDMath.cos(ang)*r,s.y+CinderDMath.sin(ang)*r);u.angle=u.facing=u.head=ang+Math.PI;
     if(night){u.posture='prone';u.stanceOrder='prone';u.resting=true;u.intent='Asleep';}
     else{const job=JOBS.rest[Math.floor(rnd()*JOBS.rest.length)];u.posture=/Asleep/.test(job)?'prone':'crouch';u.stanceOrder=u.posture;u.resting=/Asleep/.test(job);u.intent=job;}}
   }
  });
 }
 this.rebuildSpatial?.();
 this.log&&this.log('THE WAR','With '+L.visit.name+', '+L.visit.text+'. Nobody else is here: this is a look, not a fight.');
 return r;
};
/* Nobody's orders but the visit's: the battle's planners do not have these men, whatever autoplay says — they
   only look about them (senses.js) and see what there is to see. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(this.warVisit&&u&&u.visitJob&&u.alive){
  if(this.perceive&&(this.tick+u.id)%6===0)this.perceive(u);
  if(this.attend)this.attend(u);
  return;
 }
 return baseThink.call(this,u);
};
/* ...and nobody is sent across to make up another section's numbers: they are where their unit is. */
const baseReorg=P.reorganiseForce;
if(baseReorg)P.reorganiseForce=function(team     ){if(this.warVisit)return;return baseReorg.apply(this,arguments);};
/* ...and no company plan: nobody here is being sent anywhere by the battle. */
(S.missionHooks??=[]).unshift(function(           team     ){
 if(!this.warVisit)return null;
 return{type:'CUSTOM',plan:function(t     ,free     ,picture     ,tasks     ,why     ){why.push('Not in contact: doing what the war has them doing');},reason:'A visit from The War'};
});
/* It is not a fight: it does not end on its own. */
P.resolveObjectives=function(dt     ){if(this.warVisit)return;return baseResolve.apply(this,arguments);};
if(baseBreak)P.checkBreakOff=function(){if(this.warVisit)return;return baseBreak.apply(this,arguments);};
if(baseCulm)P.checkCulmination=function(){if(this.warVisit)return;return baseCulm.apply(this,arguments);};
if(baseAfter)P.aftermathApplies=function(){return this.warVisit?false:baseAfter.call(this);};
/* The works party goes back and forth; the column, at the end of the field, halts by the side of the way. */
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.warVisit)return;
 for(const u of this.units){
  if(!u.alive||u.editorRemoved||!u.visitJob)continue;
  if(u.posture!==u.stanceOrder&&u.stanceOrder&&u.stanceOrder!=='auto')u.posture=u.stanceOrder;
  /* Where he is going is the visit's to say, and nobody else's: a section left with nothing to do closes
     its men up on each other, which is not what men in their holes do. */
  const goal=u.visitGoal;
  if(goal){const end=u.path&&u.path[u.path.length-1];if(!end||Math.hypot(end.x-goal.x,end.y-goal.y)>1)u.path=dist(u,goal)<1?[]:[{x:goal.x,y:goal.y}];}
  else if(u.path&&u.path.length)u.path=[];
  if(u.visitJob==='work'&&dist(u,goal||u)<1.2){const go=goal===u.workB?u.workA:u.workB;u.visitGoal=go;u.path=[{...go}];u.intent=go===u.workB?'Carrying':'Going back for another load';}
  /* (The world 7.22: a man keeping his place in a file the war is moving (world-walk.ts) is not at the end of his march
     when he is in his place: he stands in it until the file moves on) */
  if(u.visitJob==='march'&&goal&&!u.keepFile&&dist(u,goal)<1.2){u.visitGoal=null;u.path=[];u.stanceOrder='crouch';u.posture='crouch';u.intent='Halted: down by the side of the way, facing out';}
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
