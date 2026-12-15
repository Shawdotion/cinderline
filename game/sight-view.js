/* GENERATED from src/sight-view.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* In hot 7.12: the sight's window, what the crew sees as they line up the shot.

   When one of our gunships runs in on a target, or one of our jets rolls in on its dive, a small window opens at the
   bottom left of the screen with what its crew is looking at, and how they are lining the shot up:

     A GUNSHIP   its sight in the ball on its nose (sights.ts), along the sight's own line, through its narrow field or its
                 wide one: by night the thermal camera's picture (white-hot: warm bodies white on the cooler ground; it sees
                 warmth, not light), by day the television camera's. The sight's marks: the cross on its line, the box on
                 its track (dashed while it coasts, LOST when it has gone), the laser's range, the weapon and its rounds,
                 where the fire control says the weapon must point (the diamond) and where it points now (the ring) with the
                 angle between them, where its rounds would land now (the pipper: the impact point the fire control flies
                 its rounds to), and the run's phase and the crew's words.
     A JET       its pilot's eye behind the head-up display (flight.ts WING.eye), looking along the airframe: the horizon
                 and the pitch ladder, the flight path marker (where the jet is actually going, not where its nose points:
                 in a dive at 30 degrees the two are the wing's angle of attack apart), the heading, the airspeed the pitot
                 reads (the true speed times the root of the air's density over sea level's), the height and the radar's
                 height, the g, the bomb's continuously computed impact point (passes.ts R.ccip) on its fall line from the
                 marker, the box on what he was talked on to, the release cue, and what is said on the net. An A-10's in
                 knots and feet, an Su-25's in km/h and metres.

   It is the battle itself, drawn again from the sight's own place in the aircraft (gl-world.js GL.camShot, called ahead of
   the frame's own picture), about eleven times a second, with the air's own clarity between (a thermal camera sees
   through a clear night's air further than an eye sees by day: sights.ts's extinction, by the weather). Every mark is read
   from the battle; nothing is written into it. It closes eight seconds of battle after the run or the dive is over, and
   the next one takes it. TAKE CONTROL puts the gunship in the player's hands (cockpit.js). ‹ › look through any of ours.
   Closing it in the panel menu keeps it closed, battle after battle, until the menu brings it back; while it is open, a
   pass flown by the forces on it is shown here rather than in the air viewer's staged film (battle-air.js), and FILM opens
   that film instead.

   Presentation only. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.camShot)return;
const GL=CinderGL,DEG=Math.PI/180;
const FLk=()=>window.CinderFlight,SGk=()=>window.CinderSights;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const RUN=new Set(['RUN','TRACK','FIRE','BREAK']),DIVE=new Set(['DIVE','RELEASE','PULL','RUNIN','OVER']);
/* how long it stays after the run or the dive (s of battle); how often a picture is taken (ms of the wall: the Director's
   helmet cams take one each 105) */
const LINGER=8,EVERY=90;
/* the air's extinction in the eye's band, per km (EST, as battle-air.js: Koschmieder, beta = 3.912 / visibility) */
const VIS     ={CLEAR:.16,RAIN:.8,SNOWFALL:1.3,STORM:1.6,FOG:18};
const W0=400,H0=300;

/* ---- the window ------------------------------------------------------------------------------------------------- */
const css=document.createElement('style');
css.textContent=`
:root{--sv-hud:#9cf0a6;--sv-hud-dim:#9cf0a699}
html.cv-night{--sv-hud:#6cc47a;--sv-hud-dim:#6cc47a88}
#sightView{position:fixed;left:12px;bottom:86px;z-index:70;display:none;width:min(${W0}px,46vw);padding:0;overflow:hidden;
 background:var(--ui-panel-solid,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:var(--ui-radius,4px);box-shadow:var(--ui-shadow,none)}
#sightView.on{display:block}
#sightView .sv-bar{display:flex;align-items:center;gap:4px;height:22px;padding:0 46px 0 16px;white-space:nowrap;
 font:600 var(--ui-xs,9px)/22px var(--ui-mono,monospace);letter-spacing:.08em;color:var(--ui-ink-2,#4d626b)}
#sightView .sv-title{flex:1;overflow:hidden;text-overflow:ellipsis}
#sightView button{font:600 var(--ui-xs,9px)/14px var(--ui-mono,monospace);letter-spacing:.06em;padding:0 5px;height:16px;cursor:pointer;
 border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:var(--ui-sunk,#e7ece7);color:var(--ui-ink-2,#4d626b)}
#sightView button:hover{color:var(--ui-ink,#2f3f45)}
#sightView button.sv-take{color:var(--ui-accent,#5c7d52);border-color:var(--ui-accent,#5c7d52)}
#sightView button[hidden]{display:none}
#sightView canvas{display:block;width:100%;height:auto;background:#0b0f10}`;
document.head.append(css);

const el=document.createElement('div');el.id='sightView';
el.innerHTML='<div class="sv-bar"><span class="sv-title">SIGHT</span><button class="sv-prev" title="The one before, of ours">‹</button>'+
 '<button class="sv-next" title="The next of ours">›</button><button class="sv-mode" title="Thermal (white-hot) or television">IR</button>'+
 '<button class="sv-film" title="The air viewer\'s film of this pass instead">FILM</button>'+
 '<button class="sv-face" title="The camera on the pilot\'s panel, looking at his face (every pilot, either side: ‹ ›)">FACE</button>'+
 '<button class="sv-hands" title="From where his eyes are, down to his hands: the stick, the throttle and the panel (every pilot, either side: ‹ ›)">HANDS</button>'+
 '<button class="sv-take" title="Fly it yourself (F)">TAKE CONTROL</button></div><canvas></canvas>';
const bar     =el.firstChild,title=bar.querySelector('.sv-title'),cv     =el.querySelector('canvas');
const bPrev=bar.querySelector('.sv-prev'),bNext=bar.querySelector('.sv-next'),bMode=bar.querySelector('.sv-mode'),bFilm=bar.querySelector('.sv-film'),bTake=bar.querySelector('.sv-take'),bFace=bar.querySelector('.sv-face'),bHands=bar.querySelector('.sv-hands');
function mount(){
 if(el.isConnected)return;
 document.body.append(el);
 if(window.CinderPanels)CinderPanels.register({id:'sightView',el,label:'Sight view'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
const shown=()=>el.isConnected&&!el.classList.contains('ui-dismissed');
const folded=()=>el.classList.contains('cv-folded');
for(const b of [bPrev,bNext,bMode,bFilm,bTake,bFace,bHands])b.addEventListener('pointerdown',(e     )=>e.stopPropagation());

/* ---- whom it looks through ---------------------------------------------------------------------------------------- */
let subj     =null,pinned=false,until=-1,last=0,mode     =null,lastSim     =null,cam     =null,KX=0;
const isRotor=(o     )=>!!(o&&window.sim&&sim.rotors&&sim.rotors.includes(o));
const isJet=(o     )=>!!(o&&window.sim&&sim.aircraft&&sim.aircraft.includes(o));
const ours=(o     )=>!!o&&o.team===0;
const gunship=(h     )=>!!(h&&h.type&&h.type.role==='gunship'&&SGk()&&SGk().sightOf(h));
const flownJet=(p     )=>!!(p&&p.fm&&p.fm.owner===p);
const running=(h     )=>gunship(h)&&h.state==='ATTACK'&&!!h.run&&RUN.has(h.run.phase);
const diving=(p     )=>flownJet(p)&&!!p.run&&DIVE.has(p.run.phase);
/* (Overhead 7.29) A jet is watched one of two ways: through its pilot's head-up display (ours), or from the ground, by the
   eyes of the man who called it in, or for their jets the one of ours nearest where it is aimed (EYE): the battle's own
   jet, flown by its forces, coming in low over the site. Theirs are only ever watched from the ground. */
let jetCam='HUD';
function watcherOf(p     ){
 const m=sim.missionById?sim.missionById(p.mission):null,o=m&&sim.unitById?sim.unitById(m.observer):null;
 if(o&&o.alive&&o.team===0)return o;
 const T=p.aim||p;let best=null,bd=Infinity;
 for(const u of sim.units){if(!u.alive||u.team!==0||u.aboardHost||u.editorRemoved)continue;const d=Math.hypot(u.x-T.x,u.y-T.y);if(d<bd){bd=d;best=u;}}
 return best;
}
const eyeOn=(p     )=>isJet(p)&&(!ours(p)||jetCam==='EYE')&&!!watcherOf(p);
const there=(o     )=>isRotor(o)?o.state!=='GONE'&&o.state!=='WAITING'&&o.state!=='DOWN':isJet(o)&&!o.gone;
const flying=()=>window.CinderCockpit&&CinderCockpit.aircraft?CinderCockpit.aircraft():null;
function choose(){
 if(face){chooseFace();return;}
 const f=flying();
 if(f){subj=f;pinned=true;return;}
 if(subj&&!there(subj)){subj=null;pinned=false;}
 if(pinned&&subj)return;
 const now=sim.time;
 if(subj&&(isRotor(subj)?running(subj):diving(subj))){until=now+LINGER;return;}
 /* the next one takes it: a gunship running in, else a jet diving */
 let next=null;
 for(const h of sim.rotors||[])if(ours(h)&&running(h)){next=h;break;}
 if(!next)for(const p of sim.aircraft||[])if(ours(p)&&diving(p)){next=p;break;}
 /* (and theirs, from the ground under it, when none of ours is in a pass) */
 if(!next)for(const p of sim.aircraft||[])if(!ours(p)&&diving(p)&&watcherOf(p)){next=p;break;}
 if(next){subj=next;until=now+LINGER;return;}
 if(subj&&now>until)subj=null;
}
/* ‹ ›: every one of ours that has a sight or a head-up display */
function candidates(){
 const L=[];
 for(const h of sim.rotors||[])if(ours(h)&&gunship(h)&&there(h))L.push(h);
 for(const p of sim.aircraft||[])if(ours(p)&&flownJet(p))L.push(p);
 return L;
}
function step(k     ){
 if(face){stepFace(k);return;}
 if(!window.sim||flying())return;
 const L=candidates();if(!L.length)return;
 let i     =L.indexOf(subj);i=i<0?(k>0?0:L.length-1):(i+k+L.length)%L.length;
 subj=L[i];pinned=true;last=0;
}
bPrev.onclick=(e     )=>{e.preventDefault();bPrev.blur();step(-1);};
bNext.onclick=(e     )=>{e.preventDefault();bNext.blur();step(1);};
bMode.onclick=(e     )=>{e.preventDefault();bMode.blur();if(isJet(subj)){jetCam=jetCam==='HUD'?'EYE':'HUD';last=0;return;}mode=(mode||autoMode())==='IR'?'TV':'IR';last=0;};
bFilm.onclick=(e     )=>{e.preventDefault();bFilm.blur();if(isJet(subj)&&window.CinderBattleAir&&CinderBattleAir.film){CinderBattleAir.film(subj);subj=null;pinned=false;}};
bFace.onclick=(e     )=>{e.preventDefault();bFace.blur();if(face&&hands){hands=false;setFace(true);}else setFace(!face);};
bHands.onclick=(e     )=>{e.preventDefault();bHands.blur();if(face&&hands)setFace(false);else{hands=true;setFace(true);}};
bTake.onclick=(e     )=>{e.preventDefault();bTake.blur();
 const C=window.CinderCockpit;if(!C)return;
 if(C.aircraft())C.give();else if(isRotor(subj))C.take(subj);};
/* the crews choose: the thermal camera by night and in the half-light, the television by day */
const autoMode=()=>window.sim&&sim.timeOfDay==='day'?'TV':'IR';

/* ---- the camera --------------------------------------------------------------------------------------------------- */
/* A projector the marks share with the picture: povMatrix's own axes (gl-world.js), so a mark lands where the picture
   has the thing. Points in the battle's frame; null behind the eye. */
function projector(e     ,yaw     ,pitch     ,roll     ,fovY     ,w     ,h     ){
 const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const F=[cy*cp,sy*cp,sp];let R=[-sy,cy,0],U=[-sp*cy,-sp*sy,cp];
 if(roll){const c=Math.cos(roll),s=Math.sin(roll);const R2=[R[0]*c-U[0]*s,R[1]*c-U[1]*s,R[2]*c-U[2]*s],U2=[U[0]*c+R[0]*s,U[1]*c+R[1]*s,U[2]*c+R[2]*s];R=R2;U=U2;}
 const f=(h/2)/Math.tan(fovY/2);
 const at=(dx     ,dy     ,dz     )=>{const d=dx*F[0]+dy*F[1]+dz*F[2];if(d<=.05)return null;return{x:w/2+f*(dx*R[0]+dy*R[1]+dz*R[2])/d,y:h/2-f*(dx*U[0]+dy*U[1]+dz*U[2])/d,d};};
 return{e,F,R,U,f,w,h,yaw,pitch,roll,fovY,
  p:(x     ,y     ,z     )=>at(x-e.x,y-e.y,z-e.z),
  dir:(v     )=>at(v[0],v[1],v[2])};
}
const gAt=(x     ,y     )=>sim.heightAt?sim.heightAt(clamp(x,0,sim.map.w),clamp(y,0,sim.map.h)):0;
/* where a line from the eye first meets the ground (25 m steps, then halved down): what the picture is centred on */
function groundAlong(e     ,d     ,max     ){
 let lo=0,hi=0;
 for(let t=25;t<=max;t+=25){if(e.z+d[2]*t<=gAt(e.x+d[0]*t,e.y+d[1]*t)){hi=t;break;}lo=t;}
 if(!hi)return null;
 for(let i=0;i<10;i++){const m=(lo+hi)/2;if(e.z+d[2]*m<=gAt(e.x+d[0]*m,e.y+d[1]*m))hi=m;else lo=m;}
 return{x:e.x+d[0]*hi,y:e.y+d[1]*hi,z:e.z+d[2]*hi,r:hi};
}
/* The sight's line as the battle laid it: while a run or the player's hands step the sight, the ball's place and the
   line it worked out that step (sights.ts Sg.ball, Sg.dir: the line it holds the track on); otherwise from its angles on
   the airframe as it is now. (Its angles are the airframe's: laid before the aircraft moves in the step, they would be
   off the track by the turn the airframe makes in that step, 9 mrad in a 0.5 rad/s turn.) */
function lineOf(h     ){
 const SG=SGk(),Sg=h.sight;
 if(Sg&&Sg.ball&&Sg.dir&&(h.hands||h.state==='ATTACK'&&h.run))return{p:Sg.ball,d:Sg.dir};
 const B=SG.ballOf(sim,h),S=Sg||{az:0,el:-.12};
 return{p:B.p,d:SG.fromAngles(B.A,S.az||0,S.el||0)};
}
/* the gunship's sight: from its ball, along its line (its own az and el in the airframe; a sight not yet used looks a
   little down ahead), with its field. The picture is kept level: the ball derotates it (EST: the Ka-52's and the MX-15's
   pictures as their crews see them, the horizon level whatever the bank). */
function sightCam(h     ,w     ,hgt     ){
 const SG=SGk(),S=SG.sightOf(h),Sg=h.sight||{az:0,el:-.12,fov:'W'};
 const L0=lineOf(h),d=L0.d,e={x:L0.p[0],y:L0.p[1],z:L0.p[2]};
 const fovH=(h.hands?h.hands.wide:Sg.fov!=='N')?S.wfov:S.nfov,fovY=2*Math.atan(Math.tan(fovH/2)*hgt/w);
 /* what it looks at: the track, else what the laser last ranged, else where its line meets the ground; and the far plane
    past the ground its line meets (a sight laid on the horizon looks kilometres) */
 let L=null;
 const T=Sg.track,G=groundAlong(e,d,9000);
 if(T&&!T.lost&&Number.isFinite(T.x)){const r=Math.hypot(T.x-e.x,T.y-e.y,T.z-e.z);L={x:e.x+d[0]*r,y:e.y+d[1]*r,z:e.z+d[2]*r,r};}
 else if(Sg.range&&Sg.range.r)L={x:e.x+d[0]*Sg.range.r,y:e.y+d[1]*Sg.range.r,z:e.z+d[2]*Sg.range.r,r:Sg.range.r};
 else L=G;
 const R=L?L.r:3000;
 const P     =projector(e,Math.atan2(d[1],d[0]),Math.asin(clamp(d[2],-1,1)),0,fovY,w,hgt);
 P.look=L||{x:e.x+d[0]*R,y:e.y+d[1]*R,z:e.z+d[2]*R};P.R=R;P.fovH=fovH;P.S=S;P.Sg=Sg;
 P.far=Math.max(R*1.6,R+900,(G?G.r:12000)+400);
 /* (a field whose top edge looks above where the ground sits at that far plane sees the horizon: then the far plane is
    the far ground's, 25 km, or a band of flat sky stood below the horizon with a hard edge; the men still drawn only
    to the old reach) */
 P.menReach=P.far;
 const FL=FLk(),agl=Math.max(1,e.z-(FL?FL.ground(sim,e.x,e.y):0));
 if(Math.asin(clamp(d[2],-1,1))+fovY/2>-Math.atan(agl/P.far))P.far=25000;
 return P;
}
/* the jet's pilot: his eye in the airframe, looking along it, through about 40 degrees of the windscreen across */
function hudCam(p     ,w     ,hgt     ){
 const FL=FLk(),Wg=FL.WING[p.model]||FL.WING.hog,A=FL.wingAxes(p),eye=FL.toWorld({x:p.x,y:p.y,z:p.z},A,Wg.eye);
 const e={x:eye[0],y:eye[1],z:eye[2]},fovH=40*DEG,fovY=2*Math.atan(Math.tan(fovH/2)*hgt/w);
 const P     =projector(e,p.angle,p.pitch||0,p.roll||0,fovY,w,hgt);
 const L=groundAlong(e,P.F,12000);
 P.look=L||{x:e.x+P.F[0]*4000,y:e.y+P.F[1]*4000,z:e.z+P.F[2]*4000};P.R=L?L.r:4000;P.fovH=fovH;
 return P;
}

/* (Overhead 7.29) the jet from the ground: the watcher's eyes, turned onto it, the field narrowed as it is further off
   (a man watching a jet two kilometres out looks at it, not at the sky round it): 2 atan(250 m / range), 12 to 60 degrees */
function eyeCam(p     ,w     ,hgt     ){
 const u=watcherOf(p),e=sim.eyeAt(u,{x:0,y:0,z:0});   // through his eyes: the battle's eye (operations.js eyeAt)
 const dx=p.x-e.x,dy=p.y-e.y,dz=p.z-e.z,r=Math.hypot(dx,dy,dz)||1;
 const fovH=clamp(2*Math.atan(250/r),12*DEG,60*DEG),fovY=2*Math.atan(Math.tan(fovH/2)*hgt/w);
 const P     =projector(e,Math.atan2(dy,dx),Math.atan2(dz,Math.hypot(dx,dy)),0,fovY,w,hgt);
 P.look={x:p.x,y:p.y,z:p.z};P.R=r;P.fovH=fovH;P.watcher=u;
 return P;
}
function eyeMarks(c     ,P     ,p     ){
 const col=hud(),R=p.run||{};
 c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.2;c.font='600 10px ui-monospace,monospace';
 /* a box round the jet, its range, height over the ground and speed */
 const q=P.p(p.x,p.y,p.z);
 if(q&&q.x>-20&&q.x<W0+20&&q.y>-20&&q.y<H0+20){const s=Math.max(8,Math.min(40,16*P.f/Math.max(1,q.d)));c.strokeRect(q.x-s,q.y-s*.6,2*s,1.2*s);
  const agl=p.z-gAt(p.x,p.y);text(c,Math.round(P.R)+' m · '+Math.round(agl)+' m up · '+Math.round((p.speed||0)*3.6)+' km/h',q.x,q.y-s*.6-5,'center');}
 else if(q)edge(c,q.x,q.y);
 /* the bombs falling, as small rings, and where it is aimed */
 for(const b of sim.descending||[]){if(b.airRun!==p.id)continue;const k=P.p(b.x,b.y,b.z);if(k){c.beginPath();c.arc(k.x,k.y,3,0,Math.PI*2);c.stroke();}}
 if(p.aim){const a=P.p(p.aim.x,p.aim.y,gAt(p.aim.x,p.aim.y)+1);if(a){c.setLineDash([3,3]);c.strokeRect(a.x-6,a.y-6,12,12);c.setLineDash([]);}}
 const who=P.watcher?(sim.callsign?sim.callsign(P.watcher):P.watcher.name||'ours'):'';
 text(c,'EYES · '+who,8,14);
 text(c,(R.phase||'')+(p.stores!=null?'  '+p.stores+' left':''),W0-8,14,'right');
 const log=sim.radioLog||[],net='AIR:'+p.team;
 for(let i=log.length-1;i>=0&&i>log.length-40;i--){const m=log[i];if(m.net!==net)continue;if(sim.time-m.time<7&&m.time<=sim.time){text(c,m.text.slice(0,70),W0/2,H0-8,'center');}break;}
}

/* ---- warmth: what a thermal camera sees as white ---------------------------------------------------------------- */
/* Men warm (37 degrees against ground at a few), a man down cooling, an engine and its exhaust hot. Added to the picture
   as light, through the depth (a man behind a wall is behind it); the glows a speck at the least, so that a man a pixel
   wide in the wide field is a faint dot, as on the screen of the sight itself. Only men our side can see are drawn at
   all (the picture is of the battle as we know it, as every eye's is). */
function warmth(P     ){
 const RGBA=window.CinderGLCore.rgba,seen=typeof visible==='function'?visible:()=>true,FL=FLk();
 return (A     )=>{
  const glow=(x     ,y     ,z     ,r     ,a     )=>{
   const d=Math.hypot(x-P.e.x,y-P.e.y,z-P.e.z),px=r*P.f/Math.max(1,d);
   if(px<.9){a*=Math.max(.25,px/.9);r=.9*d/P.f;}
   A.glowParticle(x,y,z,r,RGBA(255,255,255,clamp(a,0,1)),1);
  };
  const box=Math.max(120,P.R*Math.tan(P.fovH/2)*1.7+60),Lk=P.look;
  const near=(x     ,y     )=>Math.abs(x-Lk.x)<box&&Math.abs(y-Lk.y)<box||Math.hypot(x-P.e.x,y-P.e.y)<300;
  for(const u of sim.units){
   if(u.editorRemoved||u.aboardHost||!near(u.x,u.y)||!seen(u))continue;
   const g=gAt(u.x,u.y);
   if(u.alive){
    const hz=u.posture==='prone'?.25:u.posture==='crouch'?.75:1.15;
    glow(u.x,u.y,g+hz,.32,.95);glow(u.x,u.y,g+hz+(u.posture==='prone'?.05:.48),.15,.9);
   }else glow(u.x,u.y,g+.2,.34,u.dead?.28:.5);
  }
  for(const t of sim.transports||[])if(t.hp>0&&near(t.x,t.y))glow(t.x,t.y,gAt(t.x,t.y)+1.3,1.1,.55);
  for(const v of sim.vehicles||[])if(!v.editorRemoved&&v.hp>0&&near(v.x,v.y))glow(v.x,v.y,gAt(v.x,v.y)+1.2,1.2,.5);
  for(const h of sim.rotors||[]){
   if(h===subj||h.state==='GONE'||h.state==='WAITING'||!FL)continue;
   const w=FL.toWorld({x:h.x,y:h.y,z:sim.rotorBase(h)},FL.axes(h.angle,h.pitch||0,h.roll||0),[-.6,0,2.8]);
   glow(w[0],w[1],w[2],.9,h.state==='DOWN'?.3:.9);
  }
 };
}

/* ---- (Face on) the camera on the pilot's panel -------------------------------------------------------------------- */
/* FACE: the camera bolted on the coaming in front of a pilot, looking back at his face (face-cam.js), for every pilot in
   the battle of either side (‹ › go through them seat by seat). Its picture is taken more often than the sight's (a face
   turns quickly), and every frame while a seat is going out (ejection.ts): the man is gone from the picture in a fifth of
   a second. */
let face=false,faceP     =null,faceKey     =null;
/* (In his hands 7.370) the same window from where his eyes are, down to his hands (face-cam.ts handsCamOf) */
let hands=false;
const FCk=()=>window.CinderFaceCam,PLk=()=>window.CinderPilotLook,EJk=()=>window.CinderEject;
const EVERY_FACE=55;
const pilotKey=(P     )=>P.craft.id+':'+P.seat;
function pilotsNow(){const PL=PLk();return PL&&window.sim?PL.pilots(sim):[];}
function setFace(on     ){
 face=!!on&&!!FCk();last=0;
 if(face){
  const L=pilotsNow(),c     =subj&&(isRotor(subj)||isJet(subj))?subj:null;
  faceP=(c&&L.find((P     )=>P.craft===c))||L.find((P     )=>P.team===0)||L[0]||null;faceKey=faceP?pilotKey(faceP):null;
  if(window.CinderPanels&&!shown())CinderPanels.set('sightView',true);
 }
 if(!face)hands=false;
 bFace.classList.toggle('sv-take',face&&!hands);bHands.classList.toggle('sv-take',face&&hands);
}
function chooseFace(){
 const L=pilotsNow();
 /* the same man while he is in his seat; when his seat goes (ejection.ts) the camera stays with the aircraft he left until
    it is gone, and then the next of the same side */
 let P     =faceKey?L.find((q     )=>pilotKey(q)===faceKey):null;
 const E=EJk();
 if(!P&&faceP&&E&&E.watching&&E.watching(sim,faceP.craft))P=faceP;
 if(!P){P=faceP&&L.find((q     )=>q.craft===faceP.craft)||faceP&&L.find((q     )=>q.team===faceP.team)||L[0]||null;faceKey=P?pilotKey(P):null;}
 faceP=P;subj=P?P.craft:null;pinned=true;
}
function stepFace(k     ){
 const L=pilotsNow();if(!L.length)return;
 let i     =faceP?L.findIndex((q     )=>pilotKey(q)===faceKey):-1;i=i<0?(k>0?0:L.length-1):(i+k+L.length)%L.length;
 faceP=L[i];faceKey=pilotKey(faceP);subj=faceP.craft;last=0;
}
function faceShot(w     ,h     ){
 const FC=FCk(),C     =hands&&FC.handsCamOf?FC.handsCamOf(faceP,w,h):FC.camOf(faceP,w,h);if(!C)return null;
 const L     =FC.lookOf(faceP,C.fr);
 const P     =projector(C.eye,C.yaw,C.pitch,C.roll,C.fovY,w,h);
 P.look=C.look;P.R=600;P.fovH=C.fovH;P.cam=C;P.L=L;
 return P;
}
/* a gaze in the airframe, in words */
const lr=(a     )=>Math.abs(a)<3*DEG?'ahead':Math.round(Math.abs(a)/DEG)+'° '+(a>0?'right':'left');
const ud=(a     )=>Math.abs(a)<3*DEG?'level':Math.round(Math.abs(a)/DEG)+'° '+(a>0?'up':'down');
function faceMarks(c     ,P     ,F     ){
 const col=hud(),dim=hudDim(),L=P.L,C=P.cam,craft=F.craft,E=EJk();
 c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.2;c.font='600 10px ui-monospace,monospace';
 const Y=L&&L.style,who=(Y&&Y.name)||'—',role=F.role==='commander'?'COMMANDER':F.role==='operator'?'OPERATOR':'PILOT';
 text(c,'CAM · '+role+' · '+who,8,14);
 const ej=E&&E.stateOf?E.stateOf(sim,craft):null;
 text(c,ej&&ej.phase?ej.phase:(craft.state||(craft.run&&craft.run.phase)||''),W0-8,14,'right');
 /* his seat going: what it is, how hard it is on him (its peak along his spine, his DRI against what his spine takes) */
 const me=ej&&ej.men.find((m     )=>m.seat===F.seat);
 if(me&&me.fire!=null&&sim.time>=me.fire-.05){
  const K=E.SEATS[ej.key];
  text(c,'THE SEAT: '+K.label+' · '+K.peak+' g · DRI '+E.dri(ej.key).toFixed(1)+' (HIS SPINE '+me.tol.toFixed(1)+')',8,H0-24);
  text(c,me.state==='firing'?'UP THE RAILS':'GONE: '+(me.state==='opening'?'HIS CANOPY '+Math.round(me.fill*100)+'%':me.state==='canopy'?'UNDER HIS CANOPY':me.state==='down'?'ON THE GROUND AT '+(me.hit||0).toFixed(1)+' M/S':'CLEAR OF HER'),8,H0-10);
  return;
 }
 if(!L||!L.what||ej&&ej.seatsGone)return;
 /* the eye line: from between his eyes, half a metre along his gaze */
 const fr=C.fr,neck=FCk().seatOf(F).neck;
 if(fr){
  const at=(l     )=>[fr.o[0]+fr.F[0]*l[0]+fr.R[0]*l[1]+fr.U[0]*l[2],fr.o[1]+fr.F[1]*l[0]+fr.R[1]*l[1]+fr.U[1]*l[2],fr.o[2]+fr.F[2]*l[0]+fr.R[2]*l[1]+fr.U[2]*l[2]];
  const ce=Math.cos(L.el),e0=[neck[0]+.1,neck[1],neck[2]+.1],d=[ce*Math.cos(L.az),ce*Math.sin(L.az),Math.sin(L.el)];
  const a=at(e0),b=at([e0[0]+d[0]*.5,e0[1]+d[1]*.5,e0[2]+d[2]*.5]),qa=P.p(a[0],a[1],a[2]),qb=P.p(b[0],b[1],b[2]);
  if(qa&&qb){c.strokeStyle='#f0b04a';c.setLineDash([4,3]);seg(c,qa.x,qa.y,qb.x,qb.y);c.setLineDash([]);c.strokeStyle=col;}
 }
 /* what he is looking at, why, and where it is for him */
 text(c,'LOOKING: '+L.what.toUpperCase()+(L.inside?' (INSIDE)':''),8,H0-36);
 c.fillStyle=dim;text(c,(L.why||'')+(L.seen===false?' · past his reach':''),8,H0-24);c.fillStyle=col;
 text(c,'HEAD '+lr(L.head.az)+', '+ud(L.head.el)+' · EYES '+lr(L.az)+', '+ud(L.el)+' · '+(L.g||1).toFixed(1)+' g'+(L.shifting?' · TURNING':''),8,H0-10);
 /* the inset: the airframe from above, nose up; his gaze (amber), his head (green), and the reach of his neck */
 const cx=W0-34,cy=44,r=22;
 c.strokeStyle=dim;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
 if(Y){c.beginPath();c.arc(cx,cy,r-4,-Math.PI/2-Y.reach,-Math.PI/2+Y.reach);c.stroke();}
 c.beginPath();c.moveTo(cx,cy-6);c.lineTo(cx+4,cy+5);c.lineTo(cx-4,cy+5);c.closePath();c.stroke();
 const ray=(a     ,k     ,s     )=>{c.strokeStyle=s;seg(c,cx,cy,cx+Math.sin(a)*r*k,cy-Math.cos(a)*r*k);};
 ray(L.head.az,.8,col);ray(L.az,1,'#f0b04a');c.strokeStyle=col;
}

/* (In his hands 7.370) what his hands are doing, in words, and where each control is in its travel: the stick's head in
   its square (its full throw at the square's edges: pull is down, as he sees it), the throttle in its slot (idle at the
   foot), each as the flight has it this moment (jet-pit.ts ctlOf: the load he asks for over its limit, the roll rate over
   her best, her throttle) */
const pct=(v     )=>Math.round(Math.abs(v)*100)+'%';
function handsMarks(c     ,P     ,F     ){
 const col=hud(),dim=hudDim(),craft=F.craft,JP=(window       ).CinderJetPit,FC=FCk(),PH=(window       ).CinderPilotHands;
 c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.2;c.font='600 10px ui-monospace,monospace';
 const L=FC&&FC.lookOf?FC.lookOf(F,null):null,Y=L&&L.style,who=(Y&&Y.name)||'—';
 text(c,'HANDS · PILOT · '+who,8,14);
 text(c,craft.state||(craft.run&&craft.run.phase)||'',W0-8,14,'right');
 const Q=JP&&craft.fm?JP.ctlOf(craft):null;if(!Q)return;
 /* the stick's square and the throttle's slot, top right (his hands are at the foot of the picture) */
 const sx=W0-72,sy=52,r=20;
 c.strokeStyle=dim;c.strokeRect(sx-r,sy-r,2*r,2*r);seg(c,sx-r,sy,sx+r,sy);seg(c,sx,sy-r,sx,sy+r);c.strokeStyle=col;
 const px=sx+Q.roll*r,py=sy+Q.pitch*r;c.beginPath();c.arc(px,py,3.2,0,Math.PI*2);c.fill();
 const tx=W0-30,t0=sy+r,t1=sy-r;c.strokeStyle=dim;seg(c,tx,t0,tx,t1);c.strokeStyle=col;
 const ty=t0+(t1-t0)*Q.thr;seg(c,tx-6,ty,tx+6,ty);
 c.fillStyle=dim;text(c,'STICK',sx,sy+r+11,'center');text(c,'THR',tx,sy+r+11,'center');c.fillStyle=col;
 /* the words: what each hand holds and what it is doing (pilot-hands.ts, when he is doing more than holding) */
 const A=PH&&PH.doing?PH.doing(craft,F.seat):null;
 const n=craft.fm.n,st=(Q.pitch>=0?'PULL ':'PUSH ')+pct(Q.pitch)+' ('+n.toFixed(1)+' G) · ROLL '+pct(Q.roll)+(Math.abs(Q.roll)<.02?'':Q.roll>0?' RIGHT':' LEFT');
 text(c,'RIGHT HAND: '+(A&&A.r?A.r.toUpperCase():'ON THE STICK')+' · '+st,8,30);
 text(c,'LEFT HAND: '+(A&&A.l?A.l.toUpperCase():'ON THE THROTTLE')+' · '+pct(Q.thr)+(Q.brake>.02?' · SPEED BRAKE '+pct(Q.brake):''),8,44);
}

/* ---- the picture -------------------------------------------------------------------------------------------------- */
function size(){
 const k=KX||Math.min(1.5,Math.max(1,devicePixelRatio||1)),gc     =document.getElementById('world3d')||document.querySelector('canvas');
 let w=Math.round(W0*k),h=Math.round(H0*k);
 if(gc&&gc.width&&(w>gc.width||h>gc.height)){const s=Math.min(gc.width/w,gc.height/h);w=Math.floor(w*s);h=Math.floor(h*s);}
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
 return k;
}
function shoot(){
 if(face&&faceP){shootFace();return;}
 const k=size(),w=cv.width,h=cv.height,rotor     =isRotor(subj);
 const eye     =!rotor&&eyeOn(subj),P     =rotor?sightCam(subj,w,h):eye?eyeCam(subj,w,h):hudCam(subj,w,h);
 const ir     =rotor&&(mode||autoMode())==='IR';
 const ext=ir?(((window.CinderSim&&CinderSim.Simulation.airAttackModel||{}).extinction||{})[sim.weather]??.1):(VIS[sim.weather]??VIS.CLEAR);
 const near=rotor?clamp(P.R/400,1,8):2;
 const spec     ={eye:P.e,yaw:P.yaw,pitch:P.pitch,roll:P.roll,fovY:P.fovY,near,far:rotor?P.far:20000,look:P.look,haze:ext/1000,
  hide:rotor||eye?null:subj,menReach:rotor?P.menReach:6000};
 if(ir){spec.thermal=true;spec.sky=[.16,.17,.17];spec.glows=warmth(P);spec.filter='grayscale(1) contrast(1.15)';}
 else if(rotor)spec.filter='grayscale(.35) contrast(1.06)';
 const ok=GL.camShot(spec,cv);
 cam=P;cam.ir=ir;cam.k=k;
 const c     =cv.getContext('2d');
 if(!ok){c.fillStyle='#0b0f10';c.fillRect(0,0,w,h);}
 c.save();c.scale(w/W0,h/H0);
 /* (a dark edge to every mark, so that a mark on snow or bright sky still reads) */
 c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=2.5;
 const Q     =projector(P.e,P.yaw,P.pitch,P.roll,P.fovY,W0,H0);Q.look=P.look;Q.R=P.R;Q.S=P.S;Q.Sg=P.Sg;Q.fovH=P.fovH;
 Q.watcher=P.watcher;
 try{if(rotor)sightMarks(c,Q,subj,ir);else if(eye)eyeMarks(c,Q,subj);else hudMarks(c,Q,subj);}catch(e){console.warn('Cinderline: the sight\'s marks',e);}
 if(!ok){c.fillStyle=hud();c.font='600 11px ui-monospace,monospace';c.textAlign='center';c.fillText('NO PICTURE: THE 3D VIEW IS OFF',W0/2,H0/2);}
 c.restore();
}

let faceRaw     =null,lensKey     =null;
function shootFace(){
 const k=size(),w=cv.width,h=cv.height,P     =faceShot(w,h);
 const c     =cv.getContext('2d');
 if(!P){c.fillStyle='#0b0f10';c.fillRect(0,0,w,h);return;}
 const ext=VIS[sim.weather]??VIS.CLEAR;
 /* (The face 7.365) through the camera's own lens and sensor (camera-lens.ts): the battle drawn once as a pinhole sees it,
    wide and fine enough for the lens (the camera's src), and taken through the lens onto this screen */
 const C=P.cam,LN=C&&C.lens&&C.src&&window.CinderCameraLens&&window.CinderCameraLens.pass?C:null;
 if(LN){if(!faceRaw)faceRaw=document.createElement('canvas');if(faceRaw.width!==LN.src.w)faceRaw.width=LN.src.w;if(faceRaw.height!==LN.src.h)faceRaw.height=LN.src.h;}
 const tb=window.CinderTween&&window.CinderTween.valid?window.CinderTween.time:sim.time;
 const ok     =GL.camShot({eye:P.e,yaw:P.yaw,pitch:P.pitch,roll:P.roll,fovY:LN?LN.src.fovY:P.fovY,near:.04,far:20000,look:P.look,haze:ext/1000,hide:null,inside:faceP.craft,menReach:2500,eyeOf:C&&C.hands?{craft:faceP.craft,seat:faceP.seat}:null,
  lens:LN?{L:LN.lens,src:LN.src,out:cv,t:tb,fresh:lensKey!==faceKey}:null},LN?faceRaw:cv);
 lensKey=faceKey;
 cam=P;cam.k=k;cam.face=faceP;
 if(!ok){c.fillStyle='#0b0f10';c.fillRect(0,0,w,h);}
 c.save();c.scale(w/W0,h/H0);c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=2.5;
 const Q     =projector(P.e,P.yaw,P.pitch,P.roll,P.fovY,W0,H0);Q.L=P.L;Q.cam=P.cam;
 /* (a mark over the lens's picture sits where the lens puts what it marks) */
 if(LN){const CLk=window.CinderCameraLens,e=P.e,at=(dx     ,dy     ,dz     )=>CLk.project(LN.lens,dx*Q.R[0]+dy*Q.R[1]+dz*Q.R[2],dx*Q.U[0]+dy*Q.U[1]+dz*Q.U[2],dx*Q.F[0]+dy*Q.F[1]+dz*Q.F[2],W0,H0);
  Q.p=(x     ,y     ,z     )=>at(x-e.x,y-e.y,z-e.z);Q.dir=(v     )=>at(v[0],v[1],v[2]);}
 try{if(C&&C.hands)handsMarks(c,Q,faceP);else faceMarks(c,Q,faceP);}catch(e){console.warn('Cinderline: the face camera\'s marks',e);}
 if(!ok){c.fillStyle=hud();c.font='600 11px ui-monospace,monospace';c.textAlign='center';c.fillText('NO PICTURE: THE 3D VIEW IS OFF',W0/2,H0/2);}
 c.restore();
}

/* ---- the marks ---------------------------------------------------------------------------------------------------- */
let HUD     =null,HUDat=0;
function hud(){const t=performance.now();if(!HUD||t-HUDat>2000){HUDat=t;const s=getComputedStyle(document.documentElement);HUD=[(s.getPropertyValue('--sv-hud')||'#9cf0a6').trim(),(s.getPropertyValue('--sv-hud-dim')||'#9cf0a699').trim()];}return HUD[0];}
function hudDim(){hud();return HUD[1];}
function seg(c     ,a     ,b     ,x     ,y     ){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();}
function text(c     ,s     ,x     ,y     ,al      ){c.textAlign=al||'left';c.fillText(s,x,y);}
/* a mark outside the picture: a chevron at its edge, pointing the way to it */
function edge(c     ,x     ,y     ){
 const cx=W0/2,cy=H0/2,dx=x-cx,dy=y-cy,k=Math.min((W0/2-14)/Math.max(1e-6,Math.abs(dx)),(H0/2-14)/Math.max(1e-6,Math.abs(dy))),ex=cx+dx*k,ey=cy+dy*k,a=Math.atan2(dy,dx);
 c.beginPath();c.moveTo(ex+Math.cos(a)*8,ey+Math.sin(a)*8);c.lineTo(ex+Math.cos(a+2.5)*8,ey+Math.sin(a+2.5)*8);c.lineTo(ex+Math.cos(a-2.5)*8,ey+Math.sin(a-2.5)*8);c.closePath();c.fill();
}
const words=(h     )=>{const L=h.log&&h.log[0];return L&&sim.time-L.t<7?L.text:'';};
function sightMarks(c     ,P     ,h     ,ir     ){
 const Sg=P.Sg||{},S=P.S,H=h.hands,R=h.run,col=hud();
 c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.2;c.font='600 10px ui-monospace,monospace';
 /* the cross on the sight's line */
 const cx=W0/2,cy=H0/2;
 seg(c,cx-46,cy,cx-9,cy);seg(c,cx+9,cy,cx+46,cy);seg(c,cx,cy-36,cx,cy-9);seg(c,cx,cy+9,cx,cy+36);
 /* the track's box: where the tracker has it (dashed while it coasts on its last seen motion, LOST when gone) */
 const T=Sg.track;
 if(T&&Number.isFinite(T.x)){
  const q=P.p(T.x,T.y,T.z);
  if(q){const s=10,coast=T.t>=0&&sim.time-T.t>.6;
   if(coast||T.lost)c.setLineDash([3,3]);c.strokeRect(q.x-s,q.y-s,2*s,2*s);c.setLineDash([]);
   if(T.lost)text(c,'LOST',q.x,q.y-s-4,'center');}
 }
 /* the fire control: where the weapon must point (the diamond), where it points (the ring), and where its rounds would
    land now (the pipper) */
 const sol=H?H.sol:R&&R.sol,ccip=H?H.ccip:sol&&sol.ccip;
 if(sol&&sol.from&&sol.line){
  const r=sol.range||P.R,f=sol.from,at=(v     )=>P.p(f[0]+v[0]*r,f[1]+v[1]*r,f[2]+v[2]*r);
  const a=at(sol.line),b=sol.actual?at(sol.actual):null,inside=(q     )=>q&&q.x>-2&&q.x<W0+2&&q.y>-2&&q.y<H0+2;
  if(inside(a)){c.beginPath();c.moveTo(a.x,a.y-6);c.lineTo(a.x+6,a.y);c.lineTo(a.x,a.y+6);c.lineTo(a.x-6,a.y);c.closePath();c.stroke();}
  else if(a)edge(c,a.x,a.y);
  if(inside(b)){c.beginPath();c.arc(b.x,b.y,4,0,Math.PI*2);c.stroke();if(inside(a)){c.strokeStyle=hudDim();seg(c,a.x,a.y,b.x,b.y);c.strokeStyle=col;}}
  if(sol.err)text(c,'ERR '+(sol.err.total*1000).toFixed(1)+' mr',W0-8,H0-36,'right');
  if(sol.tof)text(c,'TOF '+sol.tof.toFixed(1)+' s',W0-8,H0-24,'right');
 }
 if(ccip){const q=P.p(ccip[0],ccip[1],ccip[2]);if(q){c.beginPath();c.arc(q.x,q.y,7,0,Math.PI*2);c.stroke();c.fillRect(q.x-1,q.y-1,2,2);}}
 /* the readings: the field, the camera, the phase; the laser's range; the weapon and its rounds; the crew's words */
 const S0=S||{},fovDeg=(P.fovH/DEG);
 text(c,(fovDeg<5?'NAR ':'WIDE ')+(fovDeg<5?fovDeg.toFixed(1):Math.round(fovDeg))+'°  '+(ir?'IR WHT':'TV')+'  '+(S0.name||''),8,14);
 text(c,H?'YOU HAVE CONTROL':R?R.phase+(R.weapon?' · '+String(R.weapon).toUpperCase():''):(h.state||''),W0-8,14,'right');
 const rg=Sg.range&&Sg.range.r?Math.round(Sg.range.r):null;
 text(c,'RNG '+(rg!=null?String(rg).padStart(4,'0'):'----'),W0/2,H0-10,'center');
 const gi=H&&H.gi!=null?H.gi:R&&R.gi!=null?R.gi:0,g=h.type.guns[gi],Gd=h.guns&&h.guns[gi];
 if(g)text(c,String(g.key||'').toUpperCase()+' '+(Gd?Gd.ammo:'?')+(g.round?'  '+g.round:''),8,H0-10);
 text(c,Math.round((h.speed||0)*3.6)+' km/h  '+Math.round(h.h||0)+' m',8,28);
 const w=words(h);if(w)text(c,w.slice(0,64),W0/2,H0-24,'center');
}
/* compass bearing (degrees from north, clockwise) of a heading in the battle's frame (x east, y south) */
const bearing=(a     )=>{let b=Math.atan2(Math.cos(a),-Math.sin(a))/DEG;if(b<0)b+=360;return b;};
function hudMarks(c     ,P     ,p     ){
 const FL=FLk(),R=p.run||{},F=p.fm||{},col=hud(),imp=p.model!=='rook';
 c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.2;c.font='600 10px ui-monospace,monospace';
 const hdg=p.angle;
 /* the horizon and the pitch ladder: lines of one elevation either side of the heading */
 for(let el=-80;el<=80;el+=5){
  const a=el*DEG,span=el===0?14*DEG:4*DEG,gap=el===0?0:1.4*DEG;
  const pt=(az     )=>P.dir([Math.cos(az)*Math.cos(a),Math.sin(az)*Math.cos(a),Math.sin(a)]);
  const L0=pt(hdg-span),L1=pt(hdg-gap),R0=pt(hdg+gap),R1=pt(hdg+span);
  if(!L0||!R1)continue;
  if(Math.max(L0.y,R1.y)<-20||Math.min(L0.y,R1.y)>H0+20)continue;
  if(el<0)c.setLineDash([5,4]);
  if(el===0)seg(c,L0.x,L0.y,R1.x,R1.y);
  else if(L1&&R0){seg(c,L0.x,L0.y,L1.x,L1.y);seg(c,R0.x,R0.y,R1.x,R1.y);}
  c.setLineDash([]);
  if(el!==0&&el%10===0){text(c,String(Math.abs(el)),L0.x-4,L0.y+3,'right');text(c,String(Math.abs(el)),R1.x+4,R1.y+3,'left');}
 }
 /* the flight path marker: where the jet is going */
 const V=Math.hypot(F.vx||0,F.vy||0,F.vz||0)||1,fpm=P.dir([(F.vx||0)/V,(F.vy||0)/V,(F.vz||0)/V]);
 if(fpm){c.beginPath();c.arc(fpm.x,fpm.y,5,0,Math.PI*2);c.stroke();seg(c,fpm.x-14,fpm.y,fpm.x-5,fpm.y);seg(c,fpm.x+5,fpm.y,fpm.x+14,fpm.y);seg(c,fpm.x,fpm.y-5,fpm.x,fpm.y-11);}
 /* the bomb: its impact point now, on its fall line from the marker; the box on the target */
 const I=R.ccip;
 if(I&&Number.isFinite(I.x)){
  const q=P.p(I.x,I.y,I.z);
  if(q){if(fpm)seg(c,fpm.x,fpm.y+5,q.x,q.y-8);c.beginPath();c.arc(q.x,q.y,8,0,Math.PI*2);c.stroke();c.fillRect(q.x-1,q.y-1,2,2);}
 }
 if(p.aim){const g=sim.heightAt?sim.heightAt(clamp(p.aim.x,0,sim.map.w),clamp(p.aim.y,0,sim.map.h)):0,q=P.p(p.aim.x,p.aim.y,g+1);if(q)c.strokeRect(q.x-6,q.y-6,12,12);}
 /* the release cue: the pickle coming (his thumb), the bombs going */
 if(R.phase==='RELEASE'||R.pickleAt!=null){c.font='700 14px ui-monospace,monospace';text(c,'REL',W0/2,H0*.72,'center');c.font='600 10px ui-monospace,monospace';}
 else if(R.on)text(c,'SOL',W0/2,H0*.72,'center');
 /* the heading tape along the top */
 const b=bearing(hdg);
 c.save();c.beginPath();c.rect(W0/2-90,2,180,26);c.clip();
 for(let d=Math.floor((b-25)/5)*5;d<=b+25;d+=5){
  const x=W0/2+(d-b)*3.4,big=d%10===0;seg(c,x,4,x,big?11:8);
  if(big){const v=((d%360)+360)%360;text(c,String(Math.round(v/10)).padStart(2,'0'),x,22,'center');}
 }
 c.restore();seg(c,W0/2,12,W0/2,16);
 /* the airspeed the pitot reads, the height, the radar's height, the g */
 const rho=FL&&FL.rho?FL.rho(p.z,sim):1.225,cas=(p.speed||0)*Math.sqrt(rho/1.225),gz=sim.heightAt?sim.heightAt(clamp(p.x,0,sim.map.w),clamp(p.y,0,sim.map.h)):0;
 const spd=imp?Math.round(cas*1.94384):Math.round(cas*3.6),alt=imp?Math.round(p.z*3.28084/10)*10:Math.round(p.z/5)*5,ra=imp?Math.round((p.z-gz)*3.28084/10)*10:Math.round((p.z-gz)/5)*5;
 c.strokeRect(14,H0/2-9,44,16);text(c,String(spd),54,H0/2+3,'right');
 c.strokeRect(W0-62,H0/2-9,50,16);text(c,String(alt),W0-16,H0/2+3,'right');
 text(c,'R '+ra,W0-16,H0/2+20,'right');
 text(c,'G '+(F.n!=null?F.n.toFixed(1):'1.0'),14,H0/2+22);
 text(c,(R.phase||'')+'  '+(p.stores!=null?p.stores+' MK82':''),14,H0-34);
 text(c,(p.callsign||'')+(imp?' · A-10C':' · SU-25'),14,H0-22);
 /* what is said on the net, the last word in the last seven seconds */
 const log=sim.radioLog||[],net='AIR:'+p.team;
 for(let i=log.length-1;i>=0&&i>log.length-40;i--){const m=log[i];if(m.net!==net)continue;if(sim.time-m.time<7&&m.time<=sim.time){text(c,m.text.slice(0,70),W0/2,H0-8,'center');}break;}
}

/* ---- each frame, ahead of the frame's own picture ------------------------------------------------------------------ */
function title_(){
 if(!subj)return;
 if(face&&faceP){
  const c=faceP.craft,kind=isRotor(c)?(c.type.label||c.kind):(c.model==='rook'?'Su-25':c.model==='hog'?'A-10C':c.model==='viper'?'F-16C':c.model==='hornet'?'F/A-18C':c.model==='flanker'?'Su-27':String(c.model||'jet'));
  const t=(c.callsign||c.id)+' · '+kind+' · FACE'+(c.team?' · THEIRS':'');
  if(title.textContent!==t)title.textContent=t;
  for(const b of [bMode,bFilm,bTake])if(!b.hidden)b.hidden=true;
  return;
 }
 const rotor=isRotor(subj),C=window.CinderCockpit,mine=C&&C.aircraft()===subj;
 const kind=rotor?(subj.type.label||subj.kind):(subj.model==='rook'?'Su-25':subj.model==='hog'?'A-10C':String(subj.model||'jet'));
 const ph=rotor?(subj.hands?'FLOWN':subj.run?subj.run.phase:subj.state):(subj.run?subj.run.phase:'');
 const t=(subj.callsign||subj.id)+' · '+kind+' · '+(rotor?(SGk().sightOf(subj)||{}).name||'SIGHT':eyeOn(subj)?'FROM THE GROUND':'HUD')+(ph?' · '+ph:'');
 if(title.textContent!==t)title.textContent=t;
 /* (written only when they change: every frame they laid the panel out again) */
 const hm=!rotor&&!ours(subj),hf=rotor||!(window.CinderBattleAir&&CinderBattleAir.film);
 if(bMode.hidden!==hm)bMode.hidden=hm;if(bFilm.hidden!==hf)bFilm.hidden=hf;
 const take=rotor&&ours(subj)&&(mine||!!(C&&sim.stickable&&sim.stickable(subj))),tt=mine?'GIVE BACK':'TAKE CONTROL';
 if(bTake.hidden!==!take)bTake.hidden=!take;if(bTake.textContent!==tt)bTake.textContent=tt;
 const m     =rotor?mode||autoMode():jetCam==='HUD'?'HUD':'EYES';if(bMode.textContent!==m)bMode.textContent=m;
}
function tick(){
 if(!window.sim||!sim.rotors&&!sim.aircraft){el.classList.remove('on');return;}
 if(sim!==lastSim){lastSim=sim;subj=null;pinned=false;mode=null;faceP=null;faceKey=null;}
 mount();
 if(!shown()){if(!flying()){subj=null;pinned=false;}return;}
 choose();
 el.classList.toggle('on',!!subj);
 if(!subj)return;
 title_();
 if(folded()||!GL.active)return;
 const t=performance.now(),E=EJk(),going     =face&&faceP&&E&&E.going&&E.going(sim,faceP.craft);
 if(!going&&t-last<(face?EVERY_FACE:EVERY))return;
 last=t;
 shoot();
}
if(typeof render==='function'){
 const baseRender=render;
 render=function(         ){
  try{tick();}catch(e){console.warn('Cinderline: the sight view',e);}
  return baseRender.apply(this,arguments);
 };
}
window.CinderSightView={
 get on(){return shown();},
 /* a pass this window will show (battle-air.js asks, to leave its film for it): ours */
 takes:(p     )=>ours(p)||flownJet(p),
 show(o     ){if(!window.sim||!(isRotor(o)||isJet(o)))return false;subj=o;pinned=true;last=0;mount();if(window.CinderPanels&&!shown())CinderPanels.set('sightView',true);return true;},
 release(){pinned=false;},
 /* the player chose this one (‹ ›, or flies it): F takes it (cockpit.js) */
 get pinned(){return pinned;},
 get subject(){return subj;},get camera(){return cam;},
 get mode(){return mode||autoMode();},
 /* (Face on) the camera on a pilot's panel: on, and whose (a pilot record of CinderPilotLook.pilots) */
 get face(){return face;},set face(v){setFace(v);},get facing(){return faceP;},
 /* (In his hands 7.370) the same window from where his eyes are, down to his hands */
 get hands(){return hands;},set hands(v){hands=!!v;setFace(face||hands);},
 faceOn(P     ){if(!P)return false;setFace(true);faceP=P;faceKey=pilotKey(P);subj=P.craft;pinned=true;last=0;mount();if(window.CinderPanels&&!shown())CinderPanels.set('sightView',true);return true;},
 /* (Overhead 7.29) a jet of ours watched through its HUD or from the ground: 'HUD' or 'EYE' */
 get jetCam(){return jetCam;},set jetCam(v){jetCam=v==='EYE'?'EYE':'HUD';last=0;},eyeCam,watcherOf,set mode(v){mode=v==='IR'||v==='TV'?v:null;last=0;},
 /* (the next frame's render takes it: taken here, outside the render, the 3D view flashed its clear colour a frame) */
 shoot(){if(subj)last=0;},
 /* the picture's pixels to a pixel of the window (0: the screen's own, at most 1.5): larger for a frame to keep */
 get k(){return KX;},set k(v){KX=Math.max(0,Math.min(3,+v||0));last=0;},
 canvas:cv,projector,sightCam,hudCam,lineOf
};
})();
