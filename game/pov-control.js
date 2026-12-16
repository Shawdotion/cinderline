/* GENERATED from src/pov-control.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The man in your hands (The War 4.0; rebuilt for Air & Home Front 4.1).

   F, looking through one of your own men (pov.js), takes him: the simulation stops thinking for him
   (possess.js) and the keys and mouse are his. Click once to give him the mouse.

     W A S D     walk where you are looking; sideways and backwards are slower, as they are for anybody
     SHIFT       run (sprint straight ahead, the weapon down); still and in the sights: hold your breath
     MOUSE       look. The head turns as fast as a head turns, as far as the neck goes; the body follows
                 at the rate a body turns (slowly, lying down), and the weapon comes round with the body,
                 lagging a fast turn by its weight
     LEFT        fire. Semi-automatic: once a press. Automatic: as long as it is held, and it climbs
     RIGHT       into the sights — the iron sights, the reflex sight or the telescope ON the weapon:
                 the eye on the sight line, the world through the glass
     WHEEL       in the telescope: its power (a zoom's within its range, a SpecterDR's 1x or 4x)
                 PAGE UP / DOWN   the zero
     2           the optic on a flat-top carbine: its red dot, an M150 RCO, an ACOG, a SpecterDR
     L           through a telescope, how he looks: the picture on the glass with the world round the eyepiece;
                 the eye pressed to the glass, nothing round it
     X           semi / automatic         B   the bipod (lying down, or resting the weapon)
     R reload    C kneel / stand    Z lie down / kneel    Q E lean    G grenade    1 pistol / rifle
     H crosshair (off unless you want it)   M marks on men you have seen   O compass   - = sensitivity
     MIDDLE or `  held: the order wheel (Word of command 7.380). The mouse moves its pointer, not his head; let go
                 on an order and he says it (word-of-command.ts): his section acts on it if they heard it. Its top half
                 is what he is looking at (a house, a wagon, a known enemy, a thing to get behind, the ground); its
                 bottom half is always ON ME, HOLD, BACK, FORMATION (spacing and shape) and SAY AGAIN. A tap of it
                 leaves it open: a left click chooses, a right click or ESC puts it away.
     T Y U J K N his section, said aloud: on me · hold · rapid fire there · take it · take cover · back
     E at a vehicle  he gets in by its door, with his own body (embark.ts boardByHand); sat, the eye is his in his seat,
                 the mouse turns his head, E gets him out by his door again, the wheel's orders go to its driver and the
                 men in it (Word of command 7.380)
     F let him go (back to his drill)        ESC  back to the map        /  these keys

   The view is the man's head: it follows the mouse as fast as a head turns. The weapon is in his hands:
   it lags a quick turn by its weight and his handling, it sways with his breathing, his pulse, his
   tiredness and his fear, it kicks back and climbs with every round and part of the climb stays for the
   player to pull down. In the sights the eye is on the weapon's sight line, so everything that moves the
   weapon moves the sight picture — and the head lags the weapon a little, so the front post jumps in the
   aperture with each shot and the telescope's picture darkens at the edge until the eye is back behind it.

   The round goes where the BORE is pointing, not where the middle of the screen is, from the end of the
   barrel, with the weapon's own zero: set for three hundred metres, a rifle shoots a few centimetres
   high at a hundred and well low at six hundred, and a man has to hold over for it (possess.js).

   Living 2 FPS: the buttons are read from the pointer's own record of them, so the sights let go however the
   two buttons are pressed and released; his eyes are at his own height and a pistol at the end of his own
   arms (physique.js); holding a weapon up tires his arms by its weight against his strength; a pistol kicks
   and flips by its own figures (pistols.js) and is reloaded by its own system, a slide locking back empty, a
   cylinder turning a chamber a shot (pistolView); "1" keeps the pistol in his hand until the player puts it
   away (possess.js).

   Living 2 Scope: a magnified optic is an optic (pov-optics.js, gl-world.js). Its picture fills the view at the eye
   relief, or with both eyes open sits in the world at its own apparent size; and where his eye is in the optic's
   eyebox comes from him — the cheek weld he finds, which a skilled man finds again and corrects, his breathing and
   his pulse against the stock, tired arms, the head lagging the weapon, the recoil bringing the eyepiece back at him
   — so the scope shadow comes in when it would (scopeEye).

   Round the glass 7.37.12: with the other eye shut the view no longer closes in until the eyepiece fills the screen.
   His aiming eye, three or four inches behind the eyepiece, sees the magnified picture in a circle twenty-odd degrees
   across, the eyepiece's rim and the scope's body round it, and the world past them at its own size; so the screen
   keeps the sights' view, the scope is drawn solid, and the picture is only in its glass (picture in picture). The old
   close-in is one press of L away, as the eye pressed to the glass (wayOf).

   On the glass 7.147.7: the picture is no longer laid on the screen; it is on the drawn eyepiece (gl-world.js lens
   mode 5), each point of the glass showing what the ray from the eye through it shows, so the scope's body is round it
   and it moves, cants and kicks with the weapon. Where his eye is against the eyepiece is where the head's own
   offsets put it (scopeEye `head`): the eye of the hands' picture is moved by them, so the shadow is the drawn glass's.
   Both eyes open is gone: it laid a second picture over the world rather than in anything (a choice of it kept from
   before reads as the glass).

   Everything here is presentation and input. The camera follows the man smoothly between the
   simulation's steps (it is interpolated, not snapped), which is what took the judder out of it. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov||!window.CinderPOV)return;
const GL=window.CinderGL,POV=GL.pov,VMW=window.CinderViewmodels;
const PREF={cross:'cinderline.pov.crosshair',marks:'cinderline.pov.marks',sens:'cinderline.pov.sens',compass:'cinderline.pov.compass',fit:'cinderline.pov.fit',eyes:'cinderline.pov.eyes',help:'cinderline.pov.help'};
{const st=document.createElement('style');st.textContent='body.pov-control .view-tools,body.pov-control #warReturn,body.pov-control .tactical-panel,body.pov-control #unitInfoPanel,body.pov-control #soldierCard{display:none!important}body.pov-control #battlefield{cursor:none}';document.head.append(st);}
const getB=(k     ,d     )=>{try{const v=localStorage.getItem(k);return v==null?d:v==='1';}catch(e){return d;}};
const putB=(k     ,v     )=>{try{localStorage.setItem(k,v?'1':'0');}catch(e){}};
const getN=(k     ,d     )=>{try{const v=parseFloat(localStorage.getItem(k)       );return Number.isFinite(v)?v:d;}catch(e){return d;}};
let crosshair=getB(PREF.cross,false),marks=getB(PREF.marks,false),compassOn=getB(PREF.compass,false),sens=getN(PREF.sens,1);
/* (Edge to edge 7.299) the help kept up: / puts it up to stay and takes it down again, and it is remembered (before, / put
   it up for 60 s, and otherwise it went once the mouse was taken and 9 s had passed since he was) */
let helpPin=getB(PREF.help,false);
POV.marks=marks;
/* The optic on a flat-top carbine (Living 2 Scope: '' is the issued one), and how he looks through each optic (L, kept
   by the optic: wayOf). */
const getS=(k     ,d     )=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}};
let fitPref=getS(PREF.fit,'');
/* (On the rail 7.37.19) his magnifier swung in behind his red dot (2), for the man taken now */
let magIn=false;
let eyesPref     ={};try{eyesPref=JSON.parse(getS(PREF.eyes,'{}'))||{};}catch(e){eyesPref={};}
const FIT_ORDER=['','m150','ta31','specter'];
const clamp     =(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const wrap=(a     )=>Math.atan2(Math.sin(a),Math.cos(a));
const ease=(t     )=>t<=0?0:t>=1?1:t*t*(3-2*t);

/* ---- the man's body, for the camera --------------------------------------------------------------- */

/* Where his eyes are, by how he is: in front of his feet and how high. Lying down his head is well in
   front of his hips. */
const EYE     ={stand:{f:.14,h:1.6},crouch:{f:.3,h:1.2},prone:{f:.66,h:.33}};
/* How far the head turns off the trunk, and how far the weapon can be held off it before the body has
   to come round (radians). */
const NECK     ={stand:1.35,crouch:1.25,prone:.85};
const ARMS     ={stand:.55,crouch:.5,prone:.3};
const PITCH     ={stand:[-1.25,1.2],crouch:[-1.2,1.15],prone:[-.5,.62]};
/* Kick (m/s of the butt), climb (rad/s of the muzzle), the side-to-side — by weapon. */
const RECOIL     ={cls:{pistol:[1.1,6.5,.9],rifle:[2.6,1.9,.5],smg:[1.6,1.4,.45],mg:[3,2.2,.7],tube:[2,2.4,.3]},
 id:{ak103:[2.9,2.4,.6],m240b:[3.6,2.8,.8],pkm:[3.5,2.7,.8],m110:[3.4,3.4,.55],svd:[3.5,3.6,.6],sniper338:[4.5,7,.5],shotgun:[4.2,8,.7],gl40:[3,5,.5],rpg7:[2,2,.3],g3:[3.4,3.2,.6],dmr762:[3.4,3.2,.55],amr127:[6,8,.6],ak74:[2.4,1.7,.45],carbineSuppressed:[2.3,1.6,.4]}};
const SWAY     ={stand:.0062,crouch:.0042,prone:.0018};
/* How much the view closes in when the weapon comes up to the eye: none in life, a little on a screen,
   where the eye's own field is wider than the monitor's. Through a telescope with the world round it (`pip`), a little
   more, as his attention narrows to the glass (EST): the picture then fills 32-59% of the screen's height by the
   optic, its own apparent field against the view's (pov-optics.js apparent), and the world round it stays. */
/* (Same keys 7.295) the page's own font (ui.css --ui-font) spelt out: a canvas cannot read a CSS variable, and a font
   given as var(--ui-font,Arial) was dropped, so the HUD's lines came out in whatever font was set before them. */
const UIF='Inter,"Segoe UI",system-ui,Arial,sans-serif';
const ADS_ZOOM     ={iron:1.12,reflex:1.22,scope:1.12,pip:1.3,pistol:1.08};
const BASE_FOV=1.02;

/* ---- state --------------------------------------------------------------------------------------------- */

const keys=new Set();
const mouse={l:false,r:false,lEdge:false,dx:0,dy:0};
let C     =null,man     =null,lastNow=performance.now(),helpUntil=0,why     =null,whyUntil=0;
/* (Edge to edge 7.299) the build menu: open ({type: what E builds, acc: the wheel's turn}) or null, and the work chosen last */
let build     =null,lastBuild     =null;
const canvas=()=>document.querySelector('#battlefield');
function note(text     ,ms      ){why=text;whyUntil=performance.now()+(ms||1800);}
/* The command room 7.9.6: what he can use, and what his hands can be lent to. At a place a man with nothing in his hands
   uses things (E) rather than leaning, which is a firing position's: a plot table now, a set or a door later. Something
   he is working borrows the keys and the mouse while he works it (lend): he stands where he is, its keys are its own, and
   it may hold the camera (looking down at a table). E or ESC steps back from it. */
const USES       =[];let lent     =null;
/* (The range) what other pieces lend these keys and this view: keys they answer first (f(u, e, C) -> words, true, or
   nothing), the line over the view they say first (f(u, C) -> words or nothing), and the weapon's frame each frame
   (f(u, C, {O, F, R, U}, eye, dt) -> a frame or nothing: a gun coming up off a bench, held up to be looked over) */
const KEYH       =[],HINTH       =[],FRAMEH       =[];
/* (Word of command 7.380) what E does at a vehicle, and his getting in while he is at it */
function boardHint(u     ){
 if(u.board&&u.board.dir==='in'||u.mountTarget!=null&&u.embusUntil!=null)return'Getting in';
 if(u.board&&u.board.dir==='out')return'Getting out';
 if(u.carry||u.bagFill||!sim.boardableNear)return null;
 const v=sim.boardableNear(u);
 return v?'{E} get in the '+(sim.vehicleClass?sim.vehicleClass(v).name:'vehicle'):null;
}
function hintOf(u     ){for(const f of HINTH){let r=null;try{r=f(u,C);}catch(e){}if(r)return r;}return null;}
const bare=(u     )=>!!(u&&u.routine&&u.routine.unarmed);
function lend(dev     ){
 const was     =lent;lent=dev||null;keys.clear();mouse.dx=mouse.dy=0;
 if(was&&was!==lent&&was.end)try{was.end();}catch(e){console.warn('lend',e);}
}
function useHere(u     ){for(const f of USES){let r=null;try{r=f.use(u,C);}catch(e){console.warn('use',e);}if(r)return r;}return null;}
/* Take hold 7.43.2: his hands on things. What his eye's ray meets within a little more than his reach (the battle's own
   ray, handle.ts lookHit), the thing there he could take and what his hands would make of it, and the line saying so.
   E taken for this is not a lean: eUsed holds the lean off until E is let up. */
const LOOK_FAR=2.6;let eUsed=false;
function lookAt(){
 if(!C||!C.cam||typeof sim==='undefined'||!sim.lookHit)return null;
 const e=C.cam,cp=Math.cos(e.pitch);
 return sim.lookHit({x:e.x,y:e.y,z:e.z},{x:Math.cos(e.yaw)*cp,y:Math.sin(e.yaw)*cp,z:Math.sin(e.pitch)},LOOK_FAR);
}
function takeable(u     ){
 if(!u||u.carry||!sim.playerCanTake)return null;
 const L=lookAt();
 /* (At his knees 7.43.7) the thing he means: his ray's, or the one ahead of him nearest where his look meets the ground
    (a sack at his knees is under the lowest he can look) */
 const e     =C.cam,cp=Math.cos(e.pitch);
 const t=sim.thingLookedAt?sim.thingLookedAt(u,L,{x:e.x,y:e.y,z:e.z},{x:Math.cos(e.yaw)*cp,y:Math.sin(e.yaw)*cp,z:Math.sin(e.pitch)}):L&&L.thing;
 if(!t)return null;
 const c=sim.playerCanTake(u,t);
 return c&&c.words?{L,t,c}:null;
}
/* (Same keys 7.295) The words are keys.ts's: what E does now first, the state of things after it, the other keys in braces. */
function holdHint(u     ){
 const his=u.you?'your':'his',cap=(s     )=>s.charAt(0).toUpperCase()+s.slice(1);
 /* (Fill and lay 7.43.6) filling: how far on */
 if(u.bagFill){const F=u.bagFill;return'{E} stop filling · Filling a sandbag: '+Math.floor(F.t)+' of '+Math.round(F.need)+' s · a step stops it too';}
 if(u.carry&&u.carry.t){const t=u.carry.t;
  /* a sandbag with a place for it in reach: the wall's course and bag */
  const sl=t.kind==='sandbag'&&sim.playerSlot?sim.playerSlot(u,lookAt()):null;
  if(sl)return'{E} lay it in the wall: course '+(sl.q.c+1)+', bag '+(sl.q.k+1)+' of '+sl.W.slots.length+' · Sandbag, '+Math.round(t.m)+' kg · {G} throw it · {CLICK} let it fall';
  return'{E} put it down where you look · '+t.label+', '+Math.round(t.m)+' kg in '+his+' hands · {G} throw it there · {CLICK} let it fall';}
 const k=takeable(u);if(k)return takeWords(k.c);
 /* (Fill and lay 7.43.6) the ground he looks at: a bag to fill for the wall near, or a wall to mark */
 const G=groundAct(u);if(G&&G.words)return G.ok?G.words:cap(G.words);
 return null;
}
/* (Same keys 7.295) a thing he could take: what E does to it first (takes it up, or calls a mate to its other end), the thing
   after; a thing just out of his reach keeps its E, greyed, with the step it wants. The battle's words (handle.ts
   playerCanTake) are as they were: "…: too heavy for one man; E to call a mate to its other end" is read here as the call
   and the reason. */
function takeWords(c     ){
 const cap=(s     )=>s.charAt(0).toUpperCase()+s.slice(1);
 if(c.ok){const m=/^(.*?)[;:]\s*E to (.+)$/.exec(c.words);return m?'{E} '+m[2]+' · '+cap(m[1]):'{E} take '+c.words;}
 const far=/^(.*): out of his reach$/.exec(c.words||'');
 return far?'{E~} take '+far[1]+' · a step closer':cap(c.words);
}
/* (Fill and lay 7.43.6) E on the ground with his hands empty. (Edge to edge 7.299) Only with the build menu open, and
   what he chose in it: lying too, since E is no longer the lean there while he builds (the battle says what he cannot
   do lying: fill a bag). */
function groundAct(u     ){return build&&sim.playerGroundAct?sim.playerGroundAct(u,lookAt(),build.type):null;}
/* (Edge to edge 7.299) what his hands can build (sandbags.ts SB.playerKinds), or nothing with the models off */
function buildKinds(){const SB=CinderSim.Simulation.sandbagModel;return SB&&SB.on&&SB.playerKinds&&SB.playerKinds.length?SB.playerKinds:null;}
function openBuild(u     ){
 if(build){build=null;return;}
 if(!buildKinds()){note('Nothing to build with here.');return;}
 build={type:sim.playerBuildFirst?sim.playerBuildFirst(u,lastBuild):'sandbags',acc:0};
}
function chooseBuild(i     ){
 const K=buildKinds();if(!build||!K||!K[i])return;
 build.type=K[i].type;if(build.type!=='fill')lastBuild=build.type;
}
/* a row of the menu: the work, its length and what it costs the stores (the battle's own fixture); a bag, from where */
function buildRow(k     ,i     ){
 const F=CinderSim.Simulation.fixtures&&CinderSim.Simulation.fixtures[k.type];
 return'{'+(i+1)+'} '+k.name+(F?' · '+F.w+' m, '+F.cost+' of the stores':k.type==='fill'?' · from the soil where he kneels':'');
}
/* The works of his side near him drawn over his view from the battle's own plan: each one's ground plan (amber), the
   wall E would mark (dashed), and the place his sandbag would go (green), so he sees where the wall stands and where the
   next bag fits. Drawing only. */
function drawWorks(ctx     ,u     ){
 if(typeof sim==='undefined'||!POV.project)return;
 const P=(x     ,y     ,z     )=>{const p=POV.project(x,y,z);return p&&isFinite(p.x)&&isFinite(p.y)?p:null;};
 const gz=(x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0;
 const poly=(pts     ,col     ,w     ,dash      )=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();let on=false;
  for(const q of pts){const p=P(q[0],q[1],q[2]);if(!p){on=false;continue;}if(on)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);on=true;}ctx.stroke();ctx.setLineDash([]);};
 const plan=(x     ,y     ,w     ,d     ,col     ,wd     ,dash     )=>{const n=6,pts=[];const c=[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2],[x-w/2,y-d/2]];
  for(let i=0;i<4;i++)for(let k=0;k<=n;k++){const px=c[i][0]+(c[i+1][0]-c[i][0])*k/n,py=c[i][1]+(c[i+1][1]-c[i][1])*k/n;pts.push([px,py,gz(px,py)+.02]);}
  poly(pts,col,wd,dash);};
 for(const W of sim.bagWorks||[])if(!W.done&&(W.team===u.team||W.team===-1)&&Math.hypot(W.x-u.x,W.y-u.y)<25)plan(W.x,W.y,W.w,W.d,'rgba(242,196,107,.8)',2,null);
 const sl=u.carry&&u.carry.t&&u.carry.t.kind==='sandbag'&&sim.playerSlot?sim.playerSlot(u,lookAt()):null;
 if(sl){
  const q=sl.q,K=CinderSim.Simulation.thingsModel.kinds.sandbag,hl=K.l/2,hw=K.w/2,hh=K.h/2,c=Math.cos(q.yaw),s=Math.sin(q.yaw);
  const V=(a     ,b     ,h     )=>[q.x+c*a-s*b,q.y+s*a+c*b,q.z+h];
  const B=[V(-hl,-hw,-hh),V(hl,-hw,-hh),V(hl,hw,-hh),V(-hl,hw,-hh)],T=[V(-hl,-hw,hh),V(hl,-hw,hh),V(hl,hw,hh),V(-hl,hw,hh)];
  poly([...B,B[0]],'#5dff8a',2.5);poly([...T,T[0]],'#5dff8a',2.5);for(let i=0;i<4;i++)poly([B[i],T[i]],'#5dff8a',2.5);
 }
 const G=!u.carry&&!u.bagFill?groundAct(u):null;
 if(G&&G.act==='wall'&&G.ok&&G.box)plan(G.box.x,G.box.y,G.box.w,G.box.d,'rgba(242,196,107,.9)',2,[7,6]);
}
function hintHere(u     ){for(const f of USES){let r=null;try{r=f.hint&&f.hint(u,C);}catch(e){}if(r)return r;}return null;}
function mine(u     ){return u&&!u.vehicle&&!u.zombie&&u.alive&&!u.incapacitated&&(sim.autoplay||ours(u.team));}
/* ...the same of a man aboard, who is off the field until he is out (alive false: extraction.js putAboard) */
function mine1(u     ){return u&&!u.vehicle&&!u.zombie&&!u.dead&&!u.incapacitated&&(sim.autoplay||ours(u.team));}
/* the man F was pressed on while he sat in a cabin (river-cabin.js): taken on the frame he is let off */
let ARMED     =null;
function nameOf(u     ){const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.name?p.name:(u.weapon||'Soldier')+' '+u.id;}
/* `preview`: a weapon drawn in his hands that he is not carrying — for looking at the models (tests, the gallery). */
let preview     =null;
/* The weapon's model key: what he carries (or the preview), with the optic the player has put on it (VMW.fit). */
function gunKey(u     ){
 if(!VMW)return preview||'m4a1';
 if(preview){const [k,f]=String(preview).split('@');return f?VMW.fit(k,f):k;}
 /* (On the rail 7.37.19) the sight on his own weapon is his kit's in the battle (attach.ts fitOf), his magnifier as he has
    it swung (2); iron sights where he has none; the player's old choice of optic only where the battle keeps no kit */
 const k=VMW.key(u.weaponId,u.weapon),f=typeof sim!=='undefined'&&sim.fitOf?sim.fitOf(u):null;
 if(f)return VMW.fit(k,f.magnifier&&magIn?f.magnifier:f.optic||'iron');
 return VMW.fit(k,fitPref);
}
function spec(u     ){
 const sp=VMW?VMW.spec(gunKey(u)):{sightH:.068,eyeX:-.075,muzzle:.52,zero:300,zeros:[300],weight:3.4,cls:'rifle'};
 /* (By hand 7.37.9) what it weighs is the battle's (hands.js S.gunKg), the one number the hands' strokes and this view's
    lag, sights and hold all read; the model's own figure only where the battle has none (a preview) */
 const SM=window.CinderSim&&CinderSim.Simulation;
 if(SM&&SM.gunKg&&u&&!preview&&u.weaponId!=null){const kg=SM.gunKg(u.weaponId,u.weapon)+(typeof sim!=='undefined'&&sim.fitExtraKg?sim.fitExtraKg(u):0);if(kg>0&&kg!==sp.weight)return Object.assign({},sp,{weight:kg});}
 return sp;
}
function opticOf(u     ){return VMW?VMW.optic(gunKey(u)):{kind:'iron',mag:1};}
/* (On the rail 7.37.19) what else is on his weapon, for the line at the foot of the view */
function kitWords(u     ){
 const f=typeof sim!=='undefined'&&sim.fitOf?sim.fitOf(u):null;if(!f)return'';
 return(f.magnifier?' · G33'+(magIn?' in':' out'):'')+(f.light==='light'?' · light':f.light==='torch'?' · taped torch':'')+(f.laser?' · IR laser':'')+(f.grip?' · grip':'');
}
/* How he looks through a telescope (Round the glass 7.37.12, On the glass 7.147.7), by the optic, as the player last
   chose with L:
     'pip'   the picture on the eyepiece's glass, the scope's body round it, the world past them at the sights' own
             view (where every telescope starts)
     'full'  the eye pressed to the glass and attending to nothing else: the view closes in until the eyepiece's field
             fills the screen, nothing drawn past the scope (as every telescope was drawn before 7.37.12)
   A choice kept from before (true or 'both': both eyes open, a way no longer drawn; false: the other eye shut) reads as
   the glass. M is kept in the signature for the callers and the tests. */
function wayOf(o     ,M      ){
 if(!o||o.kind!=='scope')return null;
 return eyesPref[o.id||'']==='full'?'full':'pip';
}
/* L: the other way. */
function nextWay(o     ,M      ){return wayOf(o,M)==='full'?'pip':'full';}
function setWay(id     ,w     ){eyesPref[id||'']=w;try{localStorage.setItem(PREF.eyes,JSON.stringify(eyesPref));}catch(_){}}
function recoilOf(u     ){const s=spec(u);return s.fam==='pistolX'&&pistolRecoil(s.cat||s.id)||RECOIL.id[gunKey(u)]||RECOIL.cls[s.cls]||RECOIL.cls.rifle;}
/* Kick and port 7.125: kick.js's answer for a shot, written into one object; and the share of a round's climb that stays for
   the player to pull down, s (0.008 rad / the M4's 0.64 rad/s standing: what the table left an M4 on its sights) */
const POV_KICK={},KICK_STAY=.0125;

/* ---- his own body (Living 2 FPS) ----------------------------------------------------------------------------------- */
const bodyOf=(u     )=>typeof sim!=='undefined'&&sim.bodyOf?sim.bodyOf(u):null;
/* His eyes at his own height: EYE is the standard man's (1.6 m standing, of the 1.64 m Drillis and Contini's .936 of
   stature puts a 1.75 m man's eye at), so each posture's is scaled by his eye over the standard man's — half as much
   lying down, where it is his head and neck over the ground and not his legs. */
function eyeScale(u     ){const b=bodyOf(u),s=b&&b.seg;return s&&s.eye>0?clamp(s.eye/(.936*1.75),.8,1.2):1;}
function eyeH(u     ,posture     ){const k=eyeScale(u),h=(EYE[posture]||EYE.stand).h;return posture==='prone'?h*(1+(k-1)*.5):h*k;}
/* A pistol at arm's length: how far in front of his eye its rear sight is, from his own arms. Each arm reaches from its
   shoulder — a head's drop under the eye, a little behind it, half the shoulders' breadth out — to the hands at the
   height of the sights, the elbows a little bent (the isosceles, .95 of the straight reach, EST), the grip at .4 of the
   hand's length; the rear sight sits a few centimetres behind the middle of the grip. About 0.45 m for the standard man,
   0.5 for a long-armed one. */
function pistolReach(u     ){
 const b=bodyOf(u),s=b&&b.seg;
 const ua=s&&s.upperArm||.326,fa=s&&s.forearm||.256,hd=s&&s.hand||.189,drop=s&&s.eye&&s.shoulderH?Math.max(.12,s.eye-s.shoulderH):.207;
 const lat=Math.max(.13,(s&&s.shoulderW||.453)/2-.03),L=(ua+fa)*.95+hd*.4;
 return clamp(Math.sqrt(Math.max(.04,L*L-drop*drop-lat*lat))-.07-.035,.3,.7);
}
/* The share of his effort that holding the weapon up in the sights takes: its weight at its lever about the shoulder
   (a pistol's at the end of his arms, a launcher's sitting on the shoulder), his arms' own (EST), over his strength.
   1 for the standard man with a carbine. */
function holdLoad(u     ,S     ){
 const b=bodyOf(u),k=b&&b.strength&&b.strength.index>0?b.strength.index:1;
 const lever=S.cls==='pistol'?.55:S.cls==='tube'?.12:S.cls==='mg'?.36:.3,arms=S.cls==='pistol'?.7:.3;
 return((S.weight||3.4)*lever+arms)/1.32/clamp(k,.4,2);
}
/* A pistol's kick and flip from its own figures (pistols.js; Living 2 FPS): the push is its recoil speed (the impulse over
   the loaded gun); the flip is the impulse's moment about the hand (the bore's height over it, the catalogue's) over what
   resists the turn — the loaded gun's own inertia (at a 6 cm radius of gyration, EST) and the wrist's (EST 0.003 kg m²,
   less with two fingers on a pocket gun's grip); the sideways share grows as the grip shrinks. Scaled so that the
   Glock 17 keeps the old pistol figures: a .357 from four inches flips about twice as hard, a .22 about a quarter. */
const PREC=new Map();
function pistolRecoil(id     ){
 if(PREC.has(id))return PREC.get(id);
 const SS=window.CinderSim&&CinderSim.Simulation,G=SS&&SS.pistolCatalogue,W=SS&&SS.weaponProfiles;
 const raw=(k     )=>{const g=G&&G[k],w=W&&W[k],p=w&&w.pistol;if(!g||!p)return null;
  const I=p.loaded*.0036+.003*Math.min(1,g.grip/3);return{v:p.recoilSpeed,w:p.impulse*g.bore/1000/I,grip:g.grip};};
 const r=raw(id),ref=raw('g17'),base=RECOIL.cls.pistol;
 const out=r&&ref?[base[0]*r.v/ref.v,base[1]*r.w/ref.w,base[2]*Math.sqrt(r.w/ref.w)*(3/r.grip)]:null;
 PREC.set(id,out);
 return out;
}

/* Aboard 7.4.3: the eye a man's view comes from when it was somewhere else a moment before (his seat in a cabin, the drop
   from its door: river-cabin.js), for his body's camera to start from: the next fresh() for him takes its look and the
   height of its eye, and the camera is blended out of it over `blend` seconds, so the hand-off is not a jump. */
let SEED     =null;
function seedWatch(u     ,cam     ,blend      ){
 if(!u||!cam)return;
 SEED={u,cam,blend:blend||.35,t0:null};
 if(WATCH.u===u){WATCH.u=null;WATCH.C=null;}
}
function fresh(u     ){
 const C=freshBody(u),S     =SEED&&SEED.u===u?SEED:null;
 if(S){
  const c=S.cam,g=typeof sim!=='undefined'&&sim.heightAt?sim.heightAt(u.x,u.y):0;
  C.look.yaw=C.look.want=C.w.yaw=C.head.yaw=c.yaw;C.look.pitch=C.w.pitch=C.head.pitch=c.pitch;
  C.eyeH=clamp(c.z-g,.3,1.9);C.cam={x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,roll:0,fov:BASE_FOV};
  S.t0=performance.now();
 }
 return C;
}
/* ...and the blend, after each frame's camera is worked out; true while it holds the camera off his own eye */
function seedBlend(u     ,now     ){
 const S     =SEED;if(!S||S.u!==u||S.t0==null||!C||!C.cam)return false;
 const k=(now-S.t0)/1000/S.blend;
 if(k>=1){SEED=null;return false;}
 const e=k<=0?0:k*k*(3-2*k),c=S.cam,m=C.cam;
 m.x=c.x+(m.x-c.x)*e;m.y=c.y+(m.y-c.y)*e;m.z=c.z+(m.z-c.z)*e;m.yaw=c.yaw+wrap(m.yaw-c.yaw)*e;m.pitch=c.pitch+(m.pitch-c.pitch)*e;m.roll=(m.roll||0)*e;
 return true;
}
function freshBody(u     ){
 const s=spec(u),f=u.facing??u.angle??0,yaw=u.head??f;
 return{
  key:gunKey(u),spec:s,optic:opticOf(u),
  look:{yaw,pitch:-.03,want:yaw},
  /* The weapon's angles off the head (radians), and their springs. */
  iy:0,ip:0,viy:0,vip:0,ry:0,rp:0,vry:0,vrp:0,swayY:0,swayP:0,
  w:{yaw,pitch:-.03,roll:0},
  head:{yaw,pitch:-.03,vy:0,vp:0},
  ads:0,adsT:0,zoom:1,mag:magStart(opticOf(u)),zeroIdx:Math.max(0,(s.zeros||[s.zero]).indexOf(s.zero)),
  eyeH:eyeH(u,u.posture||'stand'),eyeV:0,eyeF:EYE[u.posture]?.f??.14,
  kick:0,kickV:0,lean:0,bobPhase:0,bob:0,bobX:0,run:0,lowered:0,obstruct:0,
  breath:0,breathDebt:0,holding:false,semiReady:true,fireMode:null,bipod:false,
  lastShot:-1e9,flash:0,brass:[],swap:0,swapFrom:null,
  hurt:0,lastHp:u.hp,lastSupp:u.suppression||0,shake:0,
  cam:{x:u.x,y:u.y,z:0,yaw,pitch:0,roll:0,fov:BASE_FOV},
  /* the sway's phase his own (Aboard 7.4.3): drawn at random, a gallery frame of a watched man was never the same twice */
  wf:null,scope:null,phase:((Math.imul((typeof u.id==='number'?u.id:0)+1,2654435761)>>>0)%10000)/1000
 };
}
function take(u     ){
 /* A hound is a hull on four legs with a gun in a turret: there is no man's body here for the keys to drive. */
 if(u&&u.mech&&u.form==='hound'){note('A hound is watched, not driven: its eyes are its turret\'s (I).',3000);return false;}
 if(!mine(u)||!sim.possess||!sim.possess(u))return false;
 man=u;document.body.classList.add('pov-control');
 C=fresh(u);mouse.l=mouse.r=mouse.lEdge=false;magIn=false;build=null;
 const w=sim.ensureWeapon?sim.ensureWeapon(u):null;C.fireMode=w&&w.cyclic?(u.weapon==='MG'?'auto':'semi'):'semi';
 POV.control=true;POV.ctrl=C;POV.mode='eyes';POV.yawOff=0;POV.pitchOff=0;POV.zoom=1;
 T.tick=-1;
 helpUntil=performance.now()+9000;
 note('You are '+nameOf(u)+'. Click to take the mouse.',4000);
 return true;
}
function letGo(quiet      ){
 if(lent)lend(null);
 document.body.classList.remove('pov-control');
 if(man&&sim.release)sim.release(man);
 POV.control=false;POV.ctrl=null;man=null;C=null;build=null;wheel=null;
 keys.clear();mouse.l=mouse.r=false;mouse.dx=mouse.dy=0;
 if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
 if(!quiet)note('Back with his section.');
}

/* ---- the keys ---------------------------------------------------------------------------------------- */

const USED=new Set(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC','KeyZ','KeyQ','KeyE','KeyR','KeyG','KeyH','KeyM','KeyF','KeyT','KeyY','KeyU','KeyJ','KeyK','KeyN','Digit1','Digit2','KeyL','Slash','KeyX','KeyB','KeyO','PageUp','PageDown','Minus','Equal','Space']);
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 /* (Same keys 7.295) the air viewer full screen over the battle: the keys are its own (keys.ts) */
 if((window       ).CinderKeys&&(window       ).CinderKeys.covered())return;
 /* (Word of command 7.380) sat in a seat: E out, the wheel, the orders said from it; the rest is the vehicle view's own */
 if(RIDE&&POV.target===RIDE.v&&POV.mode==='seat'){
  const eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
  if(wheel&&e.code==='Escape'){eat();wheel=null;return;}
  if(e.code==='KeyE'){eat();if(!e.repeat)getOut();return;}
  if(e.code==='Backquote'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){eat();if(!e.repeat)wheelDown('key');return;}
  const q     =({KeyT:'follow',KeyY:'hold',KeyN:'withdraw'}       )[e.code];
  if(q){eat();if(!e.repeat)speak({kind:q});return;}
 }
 if(!POV.control){
  if(e.code==='KeyF'&&!e.repeat&&POV.target&&!POV.target.vehicle&&window.CinderPOV.active()){e.preventDefault();e.stopImmediatePropagation();
   /* Aboard 7.4.3: a man sat in a cabin cannot be moved, but he can be had the moment he is out of it (and F again lets him be) */
   const u=POV.target;
   if(u.aboardHost&&GL.cabin&&GL.cabin.wants(u)){if(!mine1(u))note('He is not yours to take.');else{ARMED=ARMED===u?null:u;note(ARMED?'He is yours the moment he is out.':'Not yours, then: his own man when he is out.',2400);}return;}
   if(!take(POV.target))note('He is not yours to take.');}
  return;
 }
 if(lent){
  const eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
  if(lent.key&&lent.key(e)){eat();return;}
  if(e.code==='Escape'||e.code==='KeyE'&&!e.repeat){eat();lend(null);return;}
  if(e.code!=='Space')eat();
  return;
 }
 /* (Word of command 7.380) ` holds the order wheel as the middle button does; ESC puts the wheel away first */
 if(wheel&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();wheel=null;return;}
 if(e.code==='Backquote'&&man&&C&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)wheelDown('key');return;}
 if(e.code==='Escape'){letGo(true);return;}         // pov.js takes the eye back to the map
 if(e.code==='BracketLeft'||e.code==='BracketRight'){letGo(true);return;}
 /* (Edge to edge 7.299) the build menu: TAB opens it and puts it away (in his eyes TAB did nothing but move the page's
    focus); while it is open its number keys choose, before any other piece hears them (1 the pistol, 2 the optic and
    3 the ears wait until it is put away) */
 if(man&&C&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(e.code==='Tab'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)openBuild(man);return;}
  if(build&&/^Digit[1-9]$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)chooseBuild(+e.code.slice(5)-1);return;}
 }
 /* Close Quarters 2 (cqb-calls.js; design/CQB2.md §5.4): V says the call the moment needs when he is in a clearing team
    ("GO!", "CLEAR!", "MOVE!", "MAN DOWN!"), a sound like anybody's: his mates answer it if they hear it, and so may the
    room. In the dark with a night sight V stays the tube's (nvg.js). */
 if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&man&&man.cqbt&&man.cqbt.team!=null&&sim.cqbPlayerCall&&!(sim.gogglesOn?sim.gogglesOn(man):man.nightSight&&sim.isDark&&sim.isDark())){
  e.preventDefault();e.stopImmediatePropagation();
  const w=sim.cqbPlayerCall(man);note(w?'“'+w+'”':'Nothing to call.');return;
 }
 /* The command room 7.9.6: over his shoulder, at a place only, where nothing hangs on what can be seen round a corner (in a
    fight the camera stays in his head). */
 if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&man&&sim.place){
  e.preventDefault();e.stopImmediatePropagation();
  POV.mode=POV.mode==='shoulder'?'eyes':'shoulder';note(POV.mode==='shoulder'?'Over the shoulder (V again: the eyes).':'Through the eyes.');return;
 }
 /* (The range) keys another piece answers first: a gun on a bench, a magazine, a sight's turrets */
 if(man&&C&&KEYH.length&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  for(const f of KEYH){let r     =null;try{r=f(man,e,C);}catch(err){console.warn('key',err);}
   if(r){e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyE')eUsed=true;if(typeof r==='string')note(r,2600);return;}}
 }
 if(!USED.has(e.code))return;
 /* Space still pauses the battle; everything else here is his. */
 if(e.code==='Space')return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat&&!/Key[WASDQE]|Shift/.test(e.code))return;
 keys.add(e.code);
 const u     =man;if(!u||!C)return;
 switch(e.code){
  case'KeyF':letGo();break;
  case'KeyE':{
   if(e.repeat)break;
   /* (Word of command 7.380) beside a vehicle with a seat for him, facing it, his hands free: E gets him in by its door
      (embark.ts boardByHand: his own way through it, or the door and its seconds) */
   if(!u.carry&&!u.bagFill&&sim.boardableNear&&sim.boardByHand){const v=sim.boardableNear(u);if(v){eUsed=true;const r=sim.boardByHand(u,v);note(r.error||r.said,2600);break;}}
   /* (Take hold 7.43.2) with a thing in his hands E puts it down where he looks; looking at one within his reach, E takes
      it up; at a place with nothing in his hands E uses what is there; otherwise E is still the lean, held */
   /* (Fill and lay 7.43.6) filling a bag, E stops it; a sandbag in his hands with a place for it in reach, E lays it there;
      his hands empty and the build menu open, E does what he chose in it (Edge to edge 7.299) */
   if(u.bagFill&&sim.playerStopFill){eUsed=true;sim.playerStopFill(u);note('He stops filling.');break;}
   if(u.carry&&u.carry.t&&u.carry.t.kind==='sandbag'&&sim.playerLayBag){const L=lookAt(),r=sim.playerLayBag(u,L);if(r.ok){eUsed=true;note(r.words+'.');break;}}
   if(u.carry&&sim.playerPut){eUsed=true;const r=sim.playerPut(u,lookAt());if(r.words)note(r.words+'.');break;}
   const k=takeable(u);
   if(k){eUsed=true;const r=sim.playerTake(u,k.t);if(r.words)note(r.words.charAt(0).toUpperCase()+r.words.slice(1)+'.');break;}
   const G=groundAct(u);
   /* (Edge to edge 7.299) what he chose in the build menu; a work marked, the menu goes on to filling its bags */
   if(G&&G.words){eUsed=true;if(!G.ok){note(G.words.charAt(0).toUpperCase()+G.words.slice(1)+'.');break;}const r=G.act==='fill'?sim.playerFill(u):sim.playerMarkWall(u,lookAt(),build.type);if(r.words)note(r.words+'.');if(r.ok&&G.act!=='fill')build.type='fill';break;}
   if(bare(u)&&sim.place)note(useHere(u)||'Nothing here to use.');
   break;}
  case'KeyC':sim.playerStance(u,u.posture==='crouch'?'stand':'crouch');C.bipod=false;break;
  case'KeyZ':{
   /* down on his belly with a crate in his arms: he lets it fall first */
   if(u.carry&&u.posture!=='prone'&&sim.playerLetFall){if(u.hands){note('His hands are busy.');break;}const r=sim.playerLetFall(u);if(r.ok)note(r.words+' and goes down.');}
   sim.playerStance(u,u.posture==='prone'?'crouch':'prone');C.bipod=false;break;}
  case'KeyR':if(u.carry){note('His hands are full.');break;}note(sim.playerReload(u)?'Reloading.':u.stoppage?'Clearing a stoppage — wait.':'Nothing to reload with, or full.');break;
  case'KeyG':if(e.shiftKey&&!u.carry&&sim.playerThrowWeapon){const at=aimPoint(14),r=at?sim.playerThrowWeapon(u,at):null;note(r&&r.words?r.words+'.':'Nowhere to throw it.');break;}   /* (In both hands 7.206) Shift+G: the gun in his hands */
  if(u.carry&&sim.playerThrowThing){const at=aimPoint(14),r=at?sim.playerThrowThing(u,at):null;note(r&&r.words?r.words+'.':'Nowhere to throw it.');break;}
  {const at=aimPoint(25);if(!at||Math.hypot(at.x-u.x,at.y-u.y)>32){note('Too far to throw.');break;}note(sim.playerThrow(u,at)?'Grenade!':'No grenade, or no throw from here.');break;}
  case'Digit1':{if(u.carry){note('His hands are full.');break;}if(sim.playerSwitch(u)){if(!handsOn())C.swap=1;C.swapFrom=C.key;note('Changing weapons.');}else note('Nothing to change to.');break;}
  case'Digit2':{
   /* The optic on his carbine: the issued red dot, an M150 RCO, an ACOG TA31F, a SpecterDR. Drawing only: the sight
      line stays where the red dot's is, so his zero and his rounds are as they were. */
   /* (On the rail 7.37.19) his sight is his kit's (attach.ts): 2 swings his magnifier in behind his red dot or out again, if
      he has one, and changes nothing he does not carry; the player's own choice below only where the battle keeps no kit. */
   const fk=typeof sim!=='undefined'&&sim.fitOf?sim.fitOf(u):null;
   if(fk){if(fk.magnifier){magIn=!magIn;note(magIn?'Magnifier in: three power behind the dot.':'Magnifier swung out: the dot alone.');}
    else{const od=fk.optic&&window.CinderOptics?CinderOptics.get(fk.optic):null;note('His sight is his own: '+(od?od.name:'iron sights')+'. Nothing else to put up.');}break;}
   if(!VMW||!VMW.fittable(String(C.key).split('@')[0])){note('No other optic for this weapon.');break;}
   fitPref=FIT_ORDER[(FIT_ORDER.indexOf(fitPref)+1)%FIT_ORDER.length]||'';try{localStorage.setItem(PREF.fit,fitPref);}catch(_){}
   const o=VMW.optic(gunKey(u));note('Optic: '+(o.def?o.def.name:'the issued sight')+'.');break;}
  case'KeyL':{
   /* L is one of two things by what he is doing (6.3.4). With the sights up on a telescope: the other eye open or shut
      (Scope). Otherwise: over, through or under what is in front of him (Traverse, traverse.js), and what happens is
      said. Nobody climbs with his eye in a scope, and nobody needs the other eye with the sights down. */
   const o=C.optic;
   if(!o||o.kind!=='scope'||C.ads<=.5){
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)break;
    note((sim.playerTraverse?sim.playerTraverse(u,C.look.yaw):null)||'Nothing here to get over.');break;
   }
   /* (Round the glass 7.37.12) the ways in turn */
   const next=nextWay(o,C.mag);setWay(o.id,next);
   note(next==='full'?'The eye to the glass: nothing but the picture.':'The picture on the glass, the world round it.');break;}
  case'KeyH':crosshair=!crosshair;putB(PREF.cross,crosshair);note('Crosshair '+(crosshair?'on':'off')+'.');break;
  case'KeyM':marks=!marks;POV.marks=marks;putB(PREF.marks,marks);note('Marks on men he has seen: '+(marks?'on':'off')+'.');break;
  case'KeyO':compassOn=!compassOn;putB(PREF.compass,compassOn);break;
  /* (Edge to edge 7.299) the help up to stay, or down: remembered */
  case'Slash':helpPin=!helpPin;helpUntil=0;putB(PREF.help,helpPin);note(helpPin?'The keys stay up (/ again: away).':'The keys put away (/ again: up).');break;
  case'KeyX':{const w=sim.ensureWeapon?sim.ensureWeapon(u):null;if(!w||!w.cyclic){note('Semi-automatic only.');break;}C.fireMode=C.fireMode==='auto'?'semi':'auto';note(C.fireMode==='auto'?'Automatic.':'Semi-automatic.');break;}
  case'KeyB':{const ok=u.posture==='prone'||restAhead(u);if(!C.bipod&&!ok){note('Nothing to rest it on.');break;}C.bipod=!C.bipod;note(C.bipod?(spec(u).bipod?'Bipod down.':'Weapon rested.'):'Weapon up.');break;}
  case'PageUp':case'PageDown':{const z=C.spec.zeros||[C.spec.zero];C.zeroIdx=clamp(C.zeroIdx+(e.code==='PageUp'?1:-1),0,z.length-1);note('Zeroed for '+z[C.zeroIdx]+' m.');break;}
  case'Minus':case'Equal':sens=clamp(sens*(e.code==='Equal'?1.12:1/1.12),.25,4);try{localStorage.setItem(PREF.sens,sens.toFixed(3));}catch(_){}note('Sensitivity ×'+sens.toFixed(2));break;
  /* (Word of command 7.380) said aloud, as the wheel's are (speak below) */
  case'KeyT':speak({kind:'follow'});break;
  case'KeyY':speak({kind:'hold'});break;
  case'KeyU':speak({kind:'suppress',at:aimPoint(400)});break;
  case'KeyJ':speak({kind:'assault',at:aimPoint(250)});break;
  case'KeyK':speak({kind:'cover',at:aimPoint(80)||{x:u.x+Math.cos(C.look.yaw)*30,y:u.y+Math.sin(C.look.yaw)*30}});break;
  case'KeyN':speak({kind:'withdraw'});break;
 }
},true);
/* Traverse's L (over, through or under a window, a wall, a fence, a car, a hedge, a gap) is in the switch above, shared
   with the telescope's both eyes by whether the sights are up (6.3.4). */
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyE')eUsed=false;if(e.code==='Backquote')wheelUp('key');},true);
addEventListener('blur',()=>{keys.clear();dropButtons();});
function order(kind     ,at     ,text      ){
 const u     =man;if(!u)return;
 const p     =at||{x:u.x-Math.cos(C.look.yaw)*3,y:u.y-Math.sin(C.look.yaw)*3};
 const r=sim.playerSectionOrder?sim.playerSectionOrder(u,kind,p):null;
 if(text)note(r==null?'Nobody left to hear it.':text);
}

/* ---- (Word of command 7.380) the order wheel ---------------------------------------------------------------------
   Orders are words he says (word-of-command.ts sayOrder): the battle decides who heard them. The page only chooses
   which, from what he is looking at (sim.wordContext), and shows what was said and who heard it. */
let wheel     =null,lastOrder     =null,btns=0,swallow=0;
const WHEEL_R=132,WHEEL_IN=34;
const TOP     ={
 ground:[['move','MOVE\nTHERE'],['rush','RUSH\nTHERE'],['watch','WATCH\nTHERE'],['cover','TAKE COVER,\nFACE THERE'],['suppress','RAPID FIRE\nTHERE']],
 enemy:[['suppress','RAPID FIRE'],['assault','TAKE IT'],['flank','FLANK IT'],['cover','TAKE COVER'],['watch','WATCH IT']],
 building:[['clear','CLEAR IT'],['stack','STACK ON\nTHAT DOOR'],['flankin','ROUND THE\nBACK, IN'],['guard','WATCH\nTHE DOOR'],['defend','IN THERE,\nHOLD IT']],
 cover:[['takecover','GET\nBEHIND IT'],['move','MOVE\nTHERE'],['rush','RUSH\nTHERE'],['suppress','RAPID FIRE\nTHERE'],['watch','WATCH\nTHERE']],
 ours:[['mount','MOUNT UP'],['dismount','DEBUS'],['takecover','GET\nBEHIND IT'],['watch','WATCH\nTHERE'],['move','MOVE\nTHERE']],
 theirs:[['suppress','RAPID FIRE'],['assault','TAKE IT'],['flank','FLANK IT'],['watch','WATCH IT'],['takecover','GET\nBEHIND IT']]
};
/* Ten sectors, clockwise from the top: the thing he looks at across the top (its first order straight up), the same
   five across the bottom (ON ME straight down). */
function mainItems(c     ){
 const T=c.kind==='vehicle'?(c.own?TOP.ours:TOP.theirs):TOP[c.kind]||TOP.ground;
 const top=T.map(([kind,label]     )=>({kind,label,off:(kind==='mount'&&!c.seats)||(kind==='dismount'&&!c.ours)}));
 return[top[0],top[1],top[2],{kind:'withdraw',label:'BACK'},{kind:'hold',label:'HOLD'},{kind:'follow',label:'ON ME'},
  {sub:'form',label:'FORMATION'},{again:true,label:'SAY AGAIN',off:!lastOrder},top[4],top[3]];
}
function formItems(){
 const sec=man&&sim.sectionAI?sim.sectionAI[man.squad]:null,w=sec&&sec.word||{},M=CinderSim.Simulation.wordModel||{spread:{}};
 const sp=w.spread||1,sh=w.shape||'wedge',near=(k     )=>Math.abs((M.spread[k]||1)-sp)<.01;
 return[{kind:'spread',spread:'close',label:'CLOSE UP',on:near('close')},{kind:'spread',spread:'normal',label:'NORMAL\nSPACING',on:near('normal')},
  {kind:'spread',spread:'open',label:'SPREAD OUT',on:near('open')},{kind:'spread',spread:'wide',label:'OPEN RIGHT\nOUT',on:near('wide')},
  {kind:'shape',shape:'file',label:'SINGLE\nFILE',on:sh==='file'},{kind:'shape',shape:'stagger',label:'STAGGERED',on:sh==='stagger'},
  {kind:'shape',shape:'wedge',label:'ARROWHEAD',on:sh==='wedge'},{kind:'shape',shape:'line',label:'EXTENDED\nLINE',on:sh==='line'}];
}
/* the man whose words they are: the one in his hands, on his feet or sat in a seat */
const speaker=()=>man||(RIDE&&RIDE.u)||null;
/* sat in a vehicle he speaks to its driver and the men in it (word-of-command.ts sayAboard), and gets out himself */
function rideItems(){
 const v=RIDE&&RIDE.v,ours=v&&(v.occupants||[]).some((o     )=>!o.dismounted&&o.unitId!==RIDE.u.id);
 return[{kind:'move',label:'DRIVER,\nTAKE US THERE'},{kind:'rush',label:'FOOT DOWN,\nTHERE'},{kind:'hold',label:'DRIVER,\nSTOP HERE'},
  {kind:'dismount',label:'EVERYBODY\nOUT',off:!ours},{getout:true,label:'HE GETS\nOUT'},{again:true,label:'SAY AGAIN',off:!lastOrder}];
}
function wheelDown(by     ){
 const u=speaker();if(!u||(!C&&!RIDE)||lent)return;
 if(wheel){if(!wheel.held)wheelPick();return;}
 if(!sim.sayOrder){note('Orders aloud are not in this battle.');return;}
 const at=aimPoint(400);
 if(RIDE){const v=RIDE.v;wheel={by,held:true,items:rideItems(),ctx:{kind:'ride',thing:(sim.vehicleClass?sim.vehicleClass(v).name:'vehicle'),d:at?Math.hypot(at.x-v.x,at.y-v.y):0},at,mx:0,my:0,sel:-1,t0:performance.now(),sub:null};return;}
 const c=at&&sim.wordContext?sim.wordContext(u,at):{kind:'ground',thing:'there',at:null,d:0};
 wheel={by,held:true,items:mainItems(c),ctx:c,at,mx:0,my:0,sel:-1,t0:performance.now(),sub:null};
}
function wheelUp(by     ){
 const w=wheel;if(!w||!w.held||w.by!==by)return;
 if(w.sel<0){if(performance.now()-w.t0<280)w.held=false;else wheel=null;return;}
 wheelPick();
}
function wheelPick(){
 const w=wheel;if(!w)return;
 const it=w.sel>=0?w.items[w.sel]:null;
 if(!it||it.off){wheel=null;return;}
 if(it.sub==='form'){wheel={...w,items:formItems(),sub:'form',held:false,mx:0,my:0,sel:-1};return;}
 wheel=null;
 if(it.again){if(lastOrder)speak(lastOrder);return;}
 if(it.getout){getOut();return;}
 speak({kind:it.kind,at:w.at,spread:it.spread,shape:it.shape});
}
function wheelSteer(dx     ,dy     ){
 const w=wheel;if(!w)return;
 w.mx+=dx;w.my+=dy;const l=Math.hypot(w.mx,w.my);
 if(l>WHEEL_R){w.mx*=WHEEL_R/l;w.my*=WHEEL_R/l;}
 const N=w.items.length;
 w.sel=Math.hypot(w.mx,w.my)<WHEEL_IN*.8?-1:((Math.round((Math.atan2(w.mx,-w.my)/(Math.PI*2))*N)%N)+N)%N;
}
/* He says it; the battle answers what was said, or why nothing was. */
function speak(o     ){
 const u=speaker();if(!u)return;
 if(!sim.sayOrder){const map     ={follow:'move',hold:'hold',suppress:'suppress',assault:'assault',cover:'cover',withdraw:'withdraw'};if(map[o.kind])order(map[o.kind],o.at,'Said.');return;}
 const r=sim.sayOrder(u,o);
 if(!r)return;
 if(r.error){note(r.error,2800);return;}
 lastOrder={kind:o.kind,at:o.at,spread:o.spread,shape:o.shape};
}
/* ---- (Word of command 7.380) riding ---------------------------------------------------------------------------------
   The man in his hands sat in a vehicle, by his own E at its door (embark.ts boardByHand) or with his section: the eye goes
   to his seat (gl-world.js, POV.mode 'seat'), the mouse turns his head as far as a neck turns, E gets him out by his door
   (getOutByHand), and the wheel's orders go to its driver and the men in it. He stays the player's (possessed) through it:
   out of the door, he is in the player's hands again; only a look elsewhere (the map, another view) lets him go. */
let RIDE     =null;
const SEAT_NECK={yaw:1.75,up:.85,down:.95};
function rideOn(u     ){
 const v=(sim.vehicles||[]).find((x     )=>x.id===u.mounted);
 if(!v)return false;
 RIDE={u,v};
 document.body.classList.remove('pov-control');
 POV.control=false;POV.ctrl=null;C=null;man=null;build=null;wheel=null;
 keys.clear();mouse.l=mouse.r=mouse.lEdge=false;mouse.dx=mouse.dy=0;btns=0;swallow=0;
 GL.setPOV(v,'seat');POV.seatOf=u.id;
 note('Sat in the '+(sim.vehicleClass?sim.vehicleClass(v).name:'vehicle')+'. E: out again · MIDDLE or `: orders',3200);
 return true;
}
function rideOff(release     ){
 const u=RIDE&&RIDE.u;RIDE=null;POV.seatOf=null;wheel=null;
 if(release&&u&&sim.release)sim.release(u);
}
function getOut(){
 if(!RIDE)return;
 const r=sim.getOutByHand?sim.getOutByHand(RIDE.u):null;
 if(r)note(r.error||r.said,2400);
}
function rideTick(){
 const R=RIDE,u=R.u;
 if(u.dead){rideOff(false);return;}
 /* out of his door: in his hands again, his eye going with his body down off the sill */
 if(u.alive&&!u.mounted){rideOff(false);GL.setPOV(u,'eyes');if(!take(u))note('He is not yours to take.');return;}
 /* looked away from his seat (the map, another of the vehicle's views): he is his section's again. Not POV.on: the
    camera sets that only when it draws a frame, and a tick can come before one (a hidden pane, a stepped battle) */
 if(POV.target!==R.v||POV.mode!=='seat'){rideOff(true);return;}
 if(wheel){wheelSteer(mouse.dx,mouse.dy);}
 else{const k=.0021*sens;POV.yawOff=clamp(POV.yawOff+mouse.dx*k,-SEAT_NECK.yaw,SEAT_NECK.yaw);POV.pitchOff=clamp(POV.pitchOff-mouse.dy*k,-SEAT_NECK.down,SEAT_NECK.up);}
 mouse.dx=0;mouse.dy=0;
}
/* sat: his name and his seat, and what he can do there */
function rideHud(ctx     ,W     ,H     ){
 const R=RIDE;if(!R)return;
 const u=R.u,v=R.v,name=sim.vehicleClass?sim.vehicleClass(v).name:'vehicle';
 const out=(v.egress&&v.egress.queue||[]).some((x     )=>x.unitId===u.id);
 ctx.save();ctx.font='bold 12px '+UIF;ctx.textAlign='left';ctx.fillStyle='#e9eef0';
 ctx.fillText(nameOf(u)+' · in the '+name+(u.seat!=null?', seat '+(u.seat+1):'')+(out?' · getting out':''),16,H-16);
 const CK=(window       ).CinderKeys,row='{E} get out · {MIDDLE} or {`} orders · {T} on me · {Y} hold · {N} back · {F} the wheel · {ESC} the map';
 if(CK&&CK.strip)CK.strip(ctx,W,H,[row],{bottom:H-14,left:300,right:W-16,above:H-60});
 else{ctx.font='10px '+UIF;ctx.textAlign='center';ctx.fillText(row.replace(/[{}]/g,''),W/2,H-30);}
 ctx.restore();
 drawWord(ctx,W,H,u);
 drawWheel(ctx,W,H);
}
function drawWheel(ctx     ,W     ,H     ){
 const w=wheel;if(!w)return;
 const cx=W/2,cy=H/2,R=WHEEL_R,r0=WHEEL_IN,N=w.items.length,step=Math.PI*2/N;
 ctx.save();
 /* the door the house orders are about (the nearest to where he looks: the thing itself is under the hub) */
 const door=w.ctx&&w.ctx.door;
 if(door&&POV.project&&!w.sub){const q=POV.project(door.x,door.y,(sim.heightAt?sim.heightAt(door.x,door.y):0)+1.1);
  if(q&&isFinite(q.x)&&Math.hypot(q.x-cx,q.y-cy)>R+8){ctx.strokeStyle='#f2c46b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(q.x,q.y-8);ctx.lineTo(q.x+8,q.y);ctx.lineTo(q.x,q.y+8);ctx.lineTo(q.x-8,q.y);ctx.closePath();ctx.stroke();
   ctx.fillStyle='#f2c46b';ctx.font='bold 10px '+UIF;ctx.textAlign='center';ctx.fillText('THAT DOOR',q.x,q.y-12);}}
 for(let i=0;i<N;i++){
  const it=w.items[i],a0=-Math.PI/2+(i-.5)*step,a1=a0+step;
  ctx.beginPath();ctx.arc(cx,cy,R,a0,a1);ctx.arc(cx,cy,r0,a1,a0,true);ctx.closePath();
  ctx.fillStyle=i===w.sel&&!it.off?'rgba(242,196,107,.36)':'rgba(14,20,24,.68)';ctx.fill();
  ctx.strokeStyle='rgba(233,238,240,.2)';ctx.lineWidth=1;ctx.stroke();
  const am=-Math.PI/2+i*step,lr=(R+r0)/2+5,lx=cx+Math.cos(am)*lr,ly=cy+Math.sin(am)*lr;
  ctx.font='bold 10px '+UIF;ctx.textAlign='center';
  ctx.fillStyle=it.off?'rgba(233,238,240,.25)':i===w.sel?'#fff6e0':it.sub||it.again?'#f2c46b':'#e9eef0';
  const lines=String(it.label).split('\n');
  lines.forEach((t     ,k     )=>ctx.fillText(t+(it.sub&&k===lines.length-1?' ▸':''),lx,ly+(k-(lines.length-1)/2)*12+3));
  if(it.on){ctx.fillStyle='#f2c46b';ctx.beginPath();ctx.arc(lx,ly+(lines.length*6)+6,2.5,0,Math.PI*2);ctx.fill();}
 }
 ctx.fillStyle='rgba(14,20,24,.85)';ctx.beginPath();ctx.arc(cx,cy,r0-2,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#f2c46b';ctx.font='bold 9px '+UIF;ctx.textAlign='center';
 const c=w.ctx||{};
 const what=w.sub==='form'?'HIS SECTION':c.kind==='ride'?'IN THE '+String(c.thing||'').toUpperCase():String(c.thing==='there'?'THE GROUND':c.thing||'').toUpperCase();
 ctx.fillText(what.length>16?what.slice(0,15)+'…':what,cx,cy-2);
 ctx.fillStyle='#cfd8dc';ctx.fillText(w.sub==='form'?'SPACING · SHAPE':c.d?Math.round(c.d)+' m':'',cx,cy+10);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx+w.mx,cy+w.my,3,0,Math.PI*2);ctx.fill();
 /* what he will say, in the words he would use now */
 const it=w.sel>=0?w.items[w.sel]:null;
 const who=speaker();
 let line=it&&!it.off&&!it.sub&&who?(it.again?(sim.wordLast&&sim.wordLast.by===who.id?sim.wordLast.text:''):it.getout||c.kind==='ride'?'':sim.wordText?sim.wordText(who,{kind:it.kind,spread:it.spread,shape:it.shape,thing:c.thing}):''):'';
 if(line){line='“'+line+'”';ctx.font='bold 12px '+UIF;const tw=ctx.measureText(line).width+22;
  ctx.fillStyle='rgba(14,20,24,.72)';ctx.fillRect(cx-tw/2,cy+R+12,tw,22);ctx.fillStyle='#f2c46b';ctx.fillText(line,cx,cy+R+27);}
 ctx.font='10px '+UIF;ctx.fillStyle='rgba(233,238,240,.7)';
 ctx.fillText(w.held?'let go on an order to say it · in the middle: say nothing':'LEFT say it · RIGHT or ESC put it away',cx,cy-R-12);
 ctx.restore();
}
/* What he said and who heard it: the words, how many of his section registered them and why the rest did not, and a
   mark over each of them in view (green heard, red not), for nine seconds. */
function drawWord(ctx     ,W     ,H     ,u     ){
 const L=sim.wordLast;if(!L||L.by!==u.id||sim.time-L.t>9)return;
 let s='“'+L.text+'”';
 if(!L.aboard){
  const told=L.done||L.heard||L.lost;
  s+=told?' · '+L.heard+' of '+L.of+' heard':' · saying it';
  if(L.radio)s+=L.radio.done?(L.radio.heard?' · '+L.radio.heard+' on the radio':' · nobody on the radio'):' · on the radio';
  if(L.passed)s+=' · passed on';
  if(L.lost&&L.heard<L.of){const p=[];if(L.lost.far)p.push(L.lost.far+' too far');if(L.lost.din)p.push(L.lost.din+' lost in the din');if(L.lost.fire)p.push(L.lost.fire+' under the firing');if(p.length)s+=' ('+p.join(', ')+')';}
 }
 ctx.save();ctx.font='bold 12px '+UIF;ctx.textAlign='center';
 const y=POV.glass?52:Math.round(H*.12),tw=ctx.measureText(s).width+24;
 ctx.fillStyle='rgba(14,20,24,.66)';ctx.fillRect(W/2-tw/2,y-15,tw,22);
 ctx.fillStyle=L.of&&L.heard===0&&(L.done||L.lost)?'#ff8a70':'#e9eef0';ctx.fillText(s,W/2,y);
 if(!L.aboard&&POV.project&&(L.done||L.lost||L.heard)){
  const heard=new Set(L.ids||[]);
  for(const v of sim.units){
   if(v===u||v.squad!==u.squad||v.team!==u.team||!v.alive||v.incapacitated)continue;
   const z=(sim.heightAt?sim.heightAt(v.x,v.y):0)+(v.posture==='prone'?.55:v.posture==='crouch'?1.45:2.05);
   const q=POV.project(v.x,v.y,z);if(!q||inGlass(q,10))continue;
   const ok=heard.has(v.id);
   ctx.strokeStyle=ok?'#8fd18f':'#e0856b';ctx.fillStyle=ok?'rgba(143,209,143,.85)':'rgba(0,0,0,0)';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(q.x-5,q.y-9);ctx.lineTo(q.x,q.y-3);ctx.lineTo(q.x+5,q.y-9);ctx.closePath();ctx.fill();ctx.stroke();
  }
 }
 ctx.restore();
}
/* Something in front of him at the height of his weapon to rest it on: a wall, a sill, sandbags. */
function restAhead(u     ){
 if(!sim.ray)return false;
 const e     =C.cam,f     ={x:Math.cos(C.w.yaw),y:Math.sin(C.w.yaw)};
 const z=e.z-.25;
 for(const d of [.45,.65]){
  try{const h=sim.ray({x:e.x,y:e.y,z},{x:e.x+f.x*d,y:e.y+f.y*d,z},null);if(h&&h.o)return true;}catch(_){}
 }
 return false;
}

/* ---- the mouse ----------------------------------------------------------------------------------------- */

/* Which buttons are held is read from the pointer's own record of them (`buttons`) on every pointer event (Living 2
   FPS). A second button pressed or let go while another is held fires no pointerdown and no pointerup — only a
   pointermove (the Pointer Events rule for chorded buttons) — and this read only the ups and downs: into the sights
   with the right, a shot with the left, the right let go before the left, and the sights stayed up for good (and a
   shot pressed while already in the sights was never seen). Anything that takes the pointer away — a cancelled pointer,
   lost capture or lock, the window losing focus or being hidden — lets go of both. */
function setButtons(l     ,r     ){
 if(l&&!mouse.l)mouse.lEdge=true;
 if(!l&&mouse.l&&C)C.semiReady=true;
 mouse.l=l;mouse.r=r;
}
function readButtons(e     ){
 if(!POV.control&&!RIDE)return;
 const b=document.pointerLockElement===canvas()?(e.buttons|0):0;
 /* (Word of command 7.380) the middle button holds the order wheel; while it is up the left chooses and the right puts it
    away, and neither fires nor raises the sights (a button that chose stays out of the weapon until it is let go) */
 const was=btns;btns=b;swallow&=b;
 if((b&4)&&!(was&4))wheelDown('mouse');
 if(!(b&4)&&(was&4))wheelUp('mouse');
 if(wheel){
  if((b&1)&&!(was&1)){swallow|=1;wheelPick();}
  if((b&2)&&!(was&2)){swallow|=2;wheel=null;}
  setButtons(false,false);return;
 }
 if(RIDE)return;
 setButtons(!!(b&1)&&!(swallow&1),!!(b&2)&&!(swallow&2));
}
function dropButtons(){setButtons(false,false);mouse.lEdge=false;btns=0;swallow=0;wheel=null;}
function wire(){
 const c     =canvas();if(!c||c._ctrlWired)return;c._ctrlWired=true;
 c.addEventListener('pointerdown',(e     )=>{
  if(!POV.control)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(document.pointerLockElement!==c){try{const p=c.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(_){}return;}
  if(lent){if(lent.click)lent.click(e.button);return;}
  readButtons(e);
 },true);
 c.addEventListener('pointermove',readButtons,true);
 c.addEventListener('pointerup',(e     )=>{if(!POV.control)return;e.stopImmediatePropagation();readButtons(e);},true);
 c.addEventListener('pointercancel',()=>{if(POV.control)dropButtons();},true);
 c.addEventListener('lostpointercapture',()=>{if(POV.control)dropButtons();},true);
 c.addEventListener('contextmenu',(e     )=>{if(POV.control)e.preventDefault();},true);
 c.addEventListener('mousedown',(e     )=>{if((POV.control||RIDE)&&e.button===1)e.preventDefault();},true);
 c.addEventListener('auxclick',(e     )=>{if((POV.control||RIDE)&&e.button===1)e.preventDefault();},true);
 c.addEventListener('wheel',(e     )=>{
  if(!POV.control)return;e.preventDefault();e.stopImmediatePropagation();
  if(lent){if(lent.wheel)lent.wheel(e.deltaY);return;}
  /* (Edge to edge 7.299) the build menu open: the wheel goes down and up its rows, a row a notch (a trackpad's small
     turns added up to one) */
  if(build){const K=buildKinds();if(!K)return;build.acc+=e.deltaY;if(Math.abs(build.acc)<50)return;
   const i=K.findIndex((k     )=>k.type===build.type),n=K.length;chooseBuild(((i<0?0:i)+(build.acc>0?1:-1)+n)%n);build.acc=0;return;}
  if(!C||C.optic.kind!=='scope'||C.optic.min===C.optic.max)return;
  /* A SpecterDR flips between its two powers; a zoom turns through its range. */
  const st=C.optic.steps;
  if(st){if(Math.abs(e.deltaY)>2)C.mag=e.deltaY<0?st[st.length-1]:st[0];}
  else C.mag=clamp(C.mag*Math.exp(-e.deltaY*.0018),C.optic.min,C.optic.max);
 },{capture:true,passive:false});
 document.addEventListener('mousemove',e=>{
  if(!(POV.control&&C||RIDE)||document.pointerLockElement!==c)return;
  mouse.dx+=e.movementX;mouse.dy+=e.movementY;
 });
}
addEventListener('DOMContentLoaded',wire);if(document.readyState!=='loading')setTimeout(wire,0);
document.addEventListener('pointerlockchange',()=>{if(POV.control&&document.pointerLockElement!==canvas())dropButtons();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();dropButtons();}});

/* Where the line from the eye along the view lands: the first thing it meets, or the ground. */
function aimPoint(maxRange     ,useWeapon      ){
 if(!C&&!(RIDE&&POV.eye))return null;
 /* (Word of command 7.380) sat in a seat, where his eye in it looks (gl-world.js povVehicleEye 'seat') */
 const e=C?C.cam:POV.eye,yaw=!C?POV.yaw:useWeapon?C.w.yaw:C.cam.yaw,pitch=!C?POV.pitch:useWeapon?C.w.pitch:C.cam.pitch,R=maxRange||600;
 const dir={x:Math.cos(yaw)*Math.cos(pitch),y:Math.sin(yaw)*Math.cos(pitch),z:Math.sin(pitch)};
 const far={x:e.x+dir.x*R,y:e.y+dir.y*R,z:e.z+dir.z*R};
 let hit=null;try{hit=sim.ray({x:e.x,y:e.y,z:e.z},far,null);}catch(_){}
 let t=hit?hit.t:1;
 if(hit&&hit.o&&hit.t*R<.6)t=1;
 /* The ground. */
 if(sim.heightAt){for(let k=1;k<=60;k++){const s=t*k/60,x=e.x+dir.x*R*s,y=e.y+dir.y*R*s,z=e.z+dir.z*R*s;if(z<sim.heightAt(x,y)){t=s;break;}}}
 const p={x:e.x+dir.x*R*t,y:e.y+dir.y*R*t,z:e.z+dir.z*R*t};
 p.x=Math.max(1,Math.min(sim.map.w-1,p.x));p.y=Math.max(1,Math.min(sim.map.h-1,p.y));
 return p;
}

/* ---- following the man between the simulation's steps ------------------------------------------------- */

/* The simulation steps sixty times a second of battle time; the screen draws whenever it draws. The
   camera is put between the last two steps by how far the clock has got towards the next — or every
   frame that falls between two steps would show the same place, and moving would judder. */
const T={tick:-1,px:0,py:0,cx:0,cy:0,pf:0,cf:0};
function follow1(u     ){
 if(sim.tick!==T.tick){
  const n=T.tick<0?99:sim.tick-T.tick;
  const f=u.facing??u.angle??0;
  if(n<1||n>8){T.px=u.x;T.py=u.y;T.pf=f;}
  else{const k=1-1/n;T.px=T.cx+(u.x-T.cx)*k;T.py=T.cy+(u.y-T.cy)*k;T.pf=T.cf+wrap(f-T.cf)*k;}
  T.cx=u.x;T.cy=u.y;T.cf=f;T.tick=sim.tick;
 }
 /* Engine 6.0: where the drawing has him (draw-tween.js), so that the eye is on the body that is drawn — it
    keeps where he was before the latest step rather than guessing it. Without it, how far through the step
    is `acc` over the step's length: `acc*60` reached 1 halfway through a big battle's thirtieth of a second
    (battle-scale.js), and the camera then stood still for the second half of every step. */
 const TW=window.CinderTween;
 if(TW&&TW.valid){const x=TW.x(u),y=TW.y(u),f=TW.angle(u);if(Number.isFinite(x+y+f))return{x,y,f};}
 const a=(typeof paused!=='undefined'&&paused)?1:typeof acc==='number'?clamp(acc/(sim.stepSeconds||1/60),0,1):1;
 return{x:T.px+(T.cx-T.px)*a,y:T.py+(T.cy-T.py)*a,f:T.pf+wrap(T.cf-T.pf)*a};
}

/* ---- every frame ---------------------------------------------------------------------------------------- */

/* Called by the renderer before it sets up the camera (gl-world.js), so the camera and the weapon are
   always this frame's; and by its own loop when the renderer is not drawing. */
let lastTick=0;
function tick(now     ){
 now=now||performance.now();
 const dt=Math.min(.05,Math.max(0,(now-lastNow)/1000));lastNow=now;lastTick=now;
 /* armed while he sat: his the frame he is let off, from the eye the ride last had, so the first thing the player does
    as him is get out of the wash */
 if(ARMED){
  const u=ARMED;
  if(u.dead||POV.target!==u||!GL.cabin)ARMED=null;
  else if(u.alive&&!u.aboardHost){ARMED=null;const c=GL.cabin.lastEye?GL.cabin.lastEye(u):null;if(c)seedWatch(u,c);if(!take(u))note('He is not yours to take.');}
 }
 /* (Word of command 7.380) sat down (by his own E, or with his section): the eye to his seat, not let go */
 if(POV.control&&man&&man.mounted!=null&&!man.alive&&!man.dead&&man.possessed&&POV.target===man){if(rideOn(man))return;}
 if(RIDE){rideTick();return;}
 if(POV.control&&(!man||!man.alive||man.incapacitated||!man.possessed||POV.target!==man)){letGo(true);return;}
 if(!POV.control){try{watch(dt,now);}catch(e){console.warn('POV watch',e);POV.auto=false;POV.ctrl=null;}return;}
 if(!C||!man||typeof sim==='undefined')return;
 try{step(dt,now);}catch(e){console.warn('POV control',e);}
}

/* ---- watching a man the simulation is driving (Hunters 4.2) -----------------------------------------------

   Looking through the eyes of a man nobody has taken, the camera was a point at his head turned to where his
   head was turned, and his weapon a stick of the right length somewhere under it: when he fired, nothing
   moved; when he aimed, there was no sight picture; when rounds cracked past him, he did not so much as
   blink. Helmet-camera footage of men in contact is nothing like that. The head is never still — it snaps
   round to a noise and holds, it drops to the ground in front of a man running, it comes down onto the
   stock when he aims; the weapon comes up into the eye and the sight picture jumps with every round; a near
   miss makes him flinch and duck before he knows he has; and the picture shakes with his running.

   So a man being watched is driven through the same body as a man being played — the head, the weapon's lag
   and weight, the sway with his breath and pulse and fear, the stride, the kick and the climb, the reload,
   the weapon pulled back from a wall — with what the simulation is doing in place of the keys and the
   mouse: his head where his attention is (senses.js), into the sights when he is laying his weapon on
   somebody, a round's recoil whenever he fires one. Presentation only: none of it touches him. */
const WATCH     ={u:null,C:null,shot:null};
/* Looking up and down off his sights: unhurried, about 0.65 s to settle where the old lag (5 a second) took 0.6. */
const LOOK_EASY={w:12,vmax:600*Math.PI/180};
/* (Not a hound of the Foundry: there is no man's body in it to carry the eye; it sees from its turret's sight,
   gl-world.js povUnitEye.) */
function watch(dt     ,now     ){
 const u=POV.target;
 const ok=u&&!u.vehicle&&!u.zombie&&!(u.mech&&u.form==='hound')&&u.alive&&!u.incapacitated&&POV.mode==='eyes'&&!u.mounted&&typeof sim!=='undefined';
 if(!ok){if(POV.auto){POV.auto=false;POV.ctrl=null;}WATCH.u=null;WATCH.C=null;return;}
 if(WATCH.u!==u||!WATCH.C){WATCH.u=u;WATCH.C=fresh(u);WATCH.shot=u.shotAt;T.tick=-1;
  const w=sim.ensureWeapon?sim.ensureWeapon(u):null;WATCH.C .fireMode=w&&w.cyclic?(u.weapon==='MG'?'auto':'semi'):'semi';}
 const saveC     =C,saveMan     =man;
 C=WATCH.C;man=u;
 try{step(dt,now,autoInput(u));}finally{C=saveC;man=saveMan;}
 POV.ctrl=WATCH.C;POV.auto=true;
}
/* What the simulation has him doing, as the keys and the mouse would have said it. */
function autoInput(u     ){
 const moving=!!(u.path&&u.path.length)&&(u._speed||0)>.25;
 const pace=u.pace||'walk';
 const tgt=u.aimTarget!=null?sim.entity(u.aimTarget):null;
 const live=!!tgt&&tgt.x!=null&&(tgt.vehicle?tgt.hp>0:tgt.alive!==false);
 const g=(x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0;
 let yaw=u.head??u.facing??u.angle??0,pitch;
 const eyeZ=g(u.x,u.y)+((EYE[u.posture]||EYE.stand).h);
 const fired=sim.time-(u.shotAt??-99);
 const aiming=live&&!(moving&&pace==='sprint')&&sim.time>=(u.reloadUntil||0)&&(fired<2.5||!moving||(u._speed||0)<1.6);
 if(live){
  const tz=g(tgt.x,tgt.y)+(tgt.vehicle?1.3:tgt.posture==='prone'?.3:tgt.posture==='crouch'?.85:1.25);
  const d=Math.hypot(tgt.x-u.x,tgt.y-u.y)||1;
  pitch=Math.atan2(tz-eyeZ,d);
  /* On his sights the head and the weapon are on the man; off them, it is the head the senses turned. */
  if(aiming)yaw=Math.atan2(tgt.y-u.y,tgt.x-u.x);
 }else if(moving){
  /* A man moving over broken ground looks at it: further down the faster he goes. */
  pitch=pace==='sprint'?-.24:pace==='run'?-.17:-.09;
 }else pitch=u.posture==='prone'?-.01:-.045;
 return{moving,sprint:moving&&pace==='sprint',run:moving&&pace==='run',aiming,yaw,pitch,
  fired:u.shotAt!==WATCH.shot&&u.shotAt!=null&&fired<.2};
}
POV.beforeFrame=tick;
function loop(now     ){if(performance.now()-lastTick>40)tick(now);requestAnimationFrame(loop);}
requestAnimationFrame(loop);

/* A damped spring, stepped in pieces short enough to be stable whatever the frame took (a stiff spring
   stepped once over a long frame flies apart). */
function spring(x     ,v     ,target     ,w     ,z     ,dt     ){
 const n=Math.max(1,Math.ceil(dt*w/.35)),h=dt/n;
 for(let i=0;i<n;i++){const a=w*w*(target-x)-2*z*w*v;v+=a*h;x+=v*h;}
 if(!Number.isFinite(x)||!Number.isFinite(v))return[target,0];
 return[x,v];
}

/* The calls his own ears registered (cqb-calls.js): captioned, and only those (a call lost under a bang is lost to him). */
let heardLast     =null;
function captionCalls(){
 const H=sim.cqbHeardByPlayer;if(!H||!H.length)return;
 const h=H[H.length-1];if(h===heardLast)return;heardLast=h;
 if(sim.time-h.t<2)note('Heard: “'+h.text+'”',1600);
}
function step(dt     ,now     ,auto      ){
 const u     =man,s     =C.spec;
 captionCalls();
 const pausedNow=typeof paused!=='undefined'&&paused;
 /* A different weapon in his hands: the model, the optic, the zero go with it. */
 const key=gunKey(u);
 if(key!==C.key){C.key=key;C.spec=spec(u);C.optic=opticOf(u);C.mag=magStart(C.optic);C.weld=null;C.zeroIdx=Math.max(0,(C.spec.zeros||[C.spec.zero]).indexOf(C.spec.zero));
  const w=sim.ensureWeapon?sim.ensureWeapon(u):null;C.fireMode=w&&w.cyclic?(u.weapon==='MG'?'auto':'semi'):'semi';C.bipod=false;}
 const S     =C.spec;
 const skill=sim.skill?sim.skill(u,'handling'):.5,mk=sim.skill?sim.skill(u,'marksmanship'):.5;
 const posture=u.posture||'stand';
 const body=follow1(u);
 /* ---- input: the keys and the mouse, or what the simulation has him doing (watch) ---- */
 const moveF     =auto?(auto.moving?1:0):lent?0:(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),moveS     =auto||lent?0:(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
 const moving=!!(moveF||moveS)&&(auto?true:!pausedNow);
 const shift=auto?(auto.sprint||auto.run):keys.has('ShiftLeft')||keys.has('ShiftRight');
 const reloading=sim.time<(u.reloadUntil||0);
 /* Hands 6.7.2 (hands.js): the change of weapon and the magazine drawn on the battle's clock, from its phases: the gun
    goes out of view before the commit and the new one comes up after it, and a change the AI makes shows too. */
 const HP=handsOn()?CinderSim.Simulation.handsPoseAt(sim,u,sim.time):null,HSW=HP&&HP.act!=='reload';
 C.hp=HP;C.bodyF=body.f;   // (By hand 7.37.9) the act and the way his body faces, for his hands' strokes (handAt)
 const sprint=auto?auto.sprint&&posture!=='prone':shift&&moving&&moveF>0&&!moveS&&posture!=='prone'&&!mouse.r;
 const run=auto?auto.run&&posture!=='prone':shift&&moving&&!sprint&&posture!=='prone';
 /* ---- the head: the mouse, as far as the neck goes off the trunk ---- */
 if(auto){
  /* The head goes where his attention is at the rate a head goes there: a quick turn to something new,
     and held; a slow follow of something that is moving. */
  /* Engine 6.0: as a head turns (draw-tween.js headTurn) — from rest, at most about 600 degrees a second, into
     rest. The first-order lag it replaces turned at its fastest in the first frame, 783-939 degrees a second on
     recorded heads (UPDATE-ENGINE-60.md). The pitch the same way, slower off the sights as before. */
  const TW=window.CinderTween,P=clamp(auto.pitch,...(PITCH[posture]||PITCH.stand));
  if(TW){
   /* Started again from rest only where something else has moved the look (the half-turn limit below). */
   if(!C.look.ys||Math.abs(wrap(C.look.ys.x-C.look.want))>1e-3)C.look.ys=TW.headInit(C.look.want);
   if(!C.look.ps||Math.abs(C.look.ps.x-C.look.pitch)>1e-3)C.look.ps=TW.headInit(C.look.pitch);
   C.look.want=TW.headTurn(C.look.ys,auto.yaw,dt);
   C.look.pitch=TW.headStep(C.look.ps,P,dt,auto.aiming?TW.HEAD:LOOK_EASY);
  }else{
   const off     =wrap(auto.yaw-C.look.want);
   C.look.want+=off*Math.min(1,dt*(Math.abs(off)>.12?22:9));
   C.look.pitch+=(P-C.look.pitch)*Math.min(1,dt*(auto.aiming?14:5));
  }
 }else{
  /* Through a telescope the picture moves across the screen as the world did without it: the mouse is slowed by how
     much bigger the picture is on the screen than the bare world was (its power, and the view closed in on the
     eyepiece). */
  const adsSens     =C.optic.kind==='scope'?1/Math.max(1,C.zoom*Math.tan(BASE_FOV/2)/Math.tan((C.cam.fov||BASE_FOV)/2)*(C.adsT>.5?1:.85)):C.adsT>.5?.75:1;
  const k=.0021*sens*adsSens;
  if(lent){if(lent.look)lent.look(mouse.dx,mouse.dy);mouse.dx=0;mouse.dy=0;}
  if(wheel){wheelSteer(mouse.dx,mouse.dy);mouse.dx=0;mouse.dy=0;}
  C.look.want=C.look.want+mouse.dx*k;
  C.look.pitch=clamp(C.look.pitch-mouse.dy*k,...(PITCH[posture]||PITCH.stand));
  mouse.dx=0;mouse.dy=0;
 }
 /* Never more than half a turn wound up ahead of the body. */
 C.look.want=body.f+clamp(wrap(C.look.want-body.f),-Math.PI*.98,Math.PI*.98);
 const neck     =(NECK[posture]||1.3)*(C.bipod?.5:1);
 const prevYaw     =C.look.yaw;
 C.look.yaw=body.f+clamp(wrap(C.look.want-body.f),-neck,neck);
 const lookVel     =wrap(C.look.yaw-prevYaw)/Math.max(dt,1e-3);
 const prevPitch     =C.look.lastPitch??C.look.pitch;C.look.lastPitch=C.look.pitch;
 const pitchVel     =(C.look.pitch-prevPitch)/Math.max(dt,1e-3);
 /* ---- into the sights ---- */
 const wantAds     =(auto?auto.aiming:mouse.r)&&!sprint&&!reloading&&C.swap<=0&&!HSW;
 const L=Math.abs(S.muzzle-(S.eyeX||-.08));
 const adsTime=(.16+L*.12+(S.weight||3.5)*.012)*(1.25-skill*.5)*(S.cls==='tube'?1.35:1);
 C.ads+=Math.sign((wantAds?1:0)-C.ads)*Math.min(Math.abs((wantAds?1:0)-C.ads),dt/adsTime);
 C.adsT=ease(C.ads);
 /* ---- the weapon's lag behind the head: its weight, his hands, how he is lying ---- */
 const heavy     =(.02+(S.weight||3.5)*.0058)*(posture==='prone'?1.35:1)*(1.3-skill*.55)*(C.bipod?.5:1)*(1-.45*C.adsT);
 [C.iy,C.viy]=spring(C.iy,C.viy,clamp(-lookVel*heavy,-.16,.16),17,1,dt);
 [C.ip,C.vip]=spring(C.ip,C.vip,clamp(-pitchVel*heavy,-.12,.12),17,1,dt);
 /* ---- breath ---- */
 const hold     =!auto&&shift&&!moving&&C.ads>.6&&C.breathDebt<1;
 if(hold){C.breath+=dt;if(C.breath>4)C.breathDebt=Math.min(1,C.breathDebt+dt*.5);}
 else{C.breath=Math.max(0,C.breath-dt*2);C.breathDebt=Math.max(0,C.breathDebt-dt*.18);}
 C.holding=hold&&C.breath<=4;
 /* ---- the sway: posture, pulse, tiredness, fear, his hands; less in the sights, more on the move ---- */
 /* A heart the simulation has not yet stepped reads 0 (the battle's first moment): a resting 70 then, not a hand with
    no pulse in it and no breathing. */
 const bpm=(sim.arousalBpm?sim.arousalBpm(u):0)||u.bpm||70;
 const fear=Math.min(1.5,(u.suppression||0)*1.6);
 let A     =(SWAY[posture]||SWAY.stand)*(1+Math.max(0,bpm-75)/65)*(1+(u.fatigue||0))*(1.25-.55*skill)*(1+fear)
  *(1.6-.6*C.adsT)*(moving?(sprint?3:run?2.4:2):1)*(C.holding?.28:1)*(1+C.breathDebt*1.6);
 /* Living 2 FPS — what holding it up costs him. The weapon's moment about his shoulder, and his arms' own (out straight
    for a pistol), against his strength (physique.js: his grip against the standard man's) is the share of his effort the
    hold takes; a muscle's tremor grows with that share (EST, the shape of physiological tremor against load), so the
    standard man with a carbine is as before and the same man with a 12 kg M240 off the shoulder shakes nearly twice as
    much. Held up in the sights without support it tires his arms, the faster the heavier it is, and they come back
    when he lowers it, rests it or lies down. A pistol has no stock and no cheek on it — two points of contact, not
    three — and wobbles about twice a rifle's at the same load (EST). */
 const unsupported     =!C.bipod&&!u.braced&&posture!=='prone';
 const load=holdLoad(u,S);
 if(unsupported&&C.ads>.6)C.armFat=Math.min(1.5,(C.armFat||0)+dt*load*.035);else C.armFat=Math.max(0,(C.armFat||0)-dt*.08);
 if(unsupported)A*=(.7+.3*load)*(1+C.armFat*.8)*(S.cls==='pistol'?1.8:1);
 if(C.bipod)A*=.22;else if(u.braced||posture==='prone'&&S.bipod)A*=.6;
 const t     =now/1000+C.phase,br=2*Math.PI/Math.max(2.2,4.6-bpm/90),beat=2*Math.PI*bpm/60;
 const breathAmp     =C.holding?.12:1;
 C.swayY=A*(Math.sin(t*.83)+.55*Math.sin(t*1.91+1.3)+.25*Math.sin(t*3.7));
 C.swayP=A*(.65*Math.sin(t*1.17+.7)+.35*Math.sin(t*2.53))+A*.9*breathAmp*Math.sin(t*br)
  +A*.18*Math.pow(Math.max(0,Math.sin(t*beat)),12);
 /* ---- the stride ---- */
 if(moving&&posture!=='prone'){
  const rate=sprint?11:run?9:6.5,amp     =(sprint?.045:run?.03:.016)*(posture==='crouch'?.7:1)*(1-.65*C.adsT);
  C.bobPhase+=dt*rate;C.bob=Math.sin(C.bobPhase)*amp;C.bobX=Math.cos(C.bobPhase*.5)*amp*.6;
 }else{C.bob*=Math.exp(-dt*8);C.bobX*=Math.exp(-dt*8);}
 C.run+=((sprint?1:run?.45:0)-C.run)*Math.min(1,dt*6);
 C.lowered+=((sprint?1:0)-C.lowered)*Math.min(1,dt*7);
 /* ---- recoil springs ---- */
 /* Kick and port 7.125: the springs of the man's own hold once a round has been worked out by kick.js (C.sp), else as before */
 const KS     =C.sp;
 [C.kick,C.kickV]=spring(C.kick,C.kickV,0,KS?KS[0]:30,KS?KS[1]:.8,dt);
 [C.rp,C.vrp]=spring(C.rp,C.vrp,0,KS?KS[2]:14+8*skill,KS?KS[3]:.7,dt);
 [C.ry,C.vry]=spring(C.ry,C.vry,0,13,.8,dt);
 C.flash=Math.max(0,C.flash-dt);
 C.swap=Math.max(0,C.swap-dt*1.6);
 /* ---- lean ---- */
 if(!auto){const leanIn=bare(u)||u.carry?0:(keys.has('KeyE')&&!eUsed?1:0)-(keys.has('KeyQ')?1:0);sim.playerLean(u,leanIn);}
 C.lean+=((u.lean||0)/.45-C.lean)*Math.min(1,dt*9);
 /* ---- where his eyes are: between the last two steps, at his posture's height, eased ---- */
 const E=EYE[posture]||EYE.stand;
 /* (Take hold 7.43.2) bent or knelt to something low by an act of his hands (a lift, a put), his eyes go down with him:
    a full kneel takes a standing man's eyes to his kneeling height */
 const stoopDip=HP&&HP.stoop>0&&posture!=='prone'?HP.stoop*Math.max(0,eyeH(u,'stand')-eyeH(u,'crouch'))*(posture==='stand'?1:.4):0;
 [C.eyeH,C.eyeV]=spring(C.eyeH,C.eyeV,eyeH(u,posture)-stoopDip,posture==='prone'||C.eyeH<.6?7:10,1,dt);
 C.eyeF+=(E.f-C.eyeF)*Math.min(1,dt*6);
 /* (the cab 7.25) on a floor that is not the ground (the tower's cab: u.routine.z, which the figures are drawn by),
    his eyes are that much higher: until now the eye stood on the ground whatever floor its man was on */
 const g=(sim.heightAt?sim.heightAt(body.x,body.y):0)+(u.routine&&u.routine.z>0?u.routine.z:0);
 const fx=Math.cos(body.f),fy=Math.sin(body.f),rx=-fy,ry=fx;
 const leanM     =(u.leanX!=null?0:C.lean*.32);
 let ex     =body.x+fx*C.eyeF+(u.leanX!=null?u.leanX:rx*leanM)+rx*C.bobX,ey     =body.y+fy*C.eyeF+(u.leanY!=null?u.leanY:ry*leanM)+ry*C.bobX;
 let ez     =g+C.eyeH+C.bob-Math.abs(C.lean)*.06-Math.max(0,C.flinch||0)*.07;
 /* Hit and still on his feet: his head goes where the active body (ragdoll.js Reaction) has taken it. */
 const jolt=POV.headJolt;
 if(jolt){ex+=jolt[0];ey+=jolt[1];ez+=jolt[2];}
 /* Going over or through something (traverse.js), his eyes go up with him. */
 if(u._tv&&u._tv.go&&u._tv.lift>0)ez+=u._tv.lift;
 /* ---- reload, weapon change: the weapon cants, tips up and comes in to where his hands can work it ---- */
 const w=sim.ensureWeapon?sim.ensureWeapon(u):null;
 /* How far through the reload he is, on the reload's own length, read when it begins (Living 2 FPS): the simulation's,
    by the weapon's system and his hands — a revolver loaded a round at a time takes as long as its rounds — not the
    profile's figure for a magazine, which ran the hands ahead of (or behind) the rounds going in. */
 if(reloading){
  if(C.rlUntil!==u.reloadUntil){C.rlUntil=u.reloadUntil;C.rlDur=Math.max(.2,u.reloadUntil-sim.time);C.rlEmpty=(C.lastRounds??1)<=0;C.rlN=u.rounds;C.rlLoose=looseLoad(u,S,C.rlDur);C.rlEjected=false;}
 }else{C.rlUntil=null;C.lastRounds=u.rounds;}
 let rl=0;if(reloading)rl=HP&&HP.act==='reload'?HP.p:clamp(1-(u.reloadUntil-sim.time)/C.rlDur,0,1);
 C.reload=reloading?rl:0;
 C.pv=S.fam==='pistolX'?pistolView(u,S,dt,reloading,rl):null;
 const tilt=reloading?Math.sin(Math.min(1,rl*1.12)*Math.PI):0;
 const swapDown     =HSW?HP.down:C.swap>0?Math.sin(C.swap*Math.PI):0;
 /* ---- the weapon's direction: the head's, held off by the body's reach, the lag, the sway, the kick ---- */
 const reach=ARMS[posture]||.5;
 const baseYaw     =body.f+clamp(wrap(C.look.yaw-body.f),-reach,reach);
 const sprintDrop     =C.lowered*.55;
 /* A pistol's reload has its own pose (pistolView): turned to the support hand for a magazine, a revolver's muzzle up
    to punch the empties out and down to load. */
 const rPitch     =C.pv?C.pv.pitch:.16*tilt,rRoll     =C.pv?C.pv.roll:.55*tilt;
 C.w.yaw=wrap(baseYaw+C.iy+C.swayY+C.ry);
 C.w.pitch=clamp(C.look.pitch+C.ip+C.swayP+C.rp-sprintDrop+rPitch-.5*swapDown,-1.4,1.3);
 C.w.roll=C.lean*.22+C.lowered*.35+C.iy*1.2+rRoll;
 /* ---- the head follows the weapon when it is in the sights, lagging it a little ---- */
 [C.head.yaw,C.head.vy]=spring(C.head.yaw,C.head.vy,C.head.yaw+wrap(C.w.yaw-C.head.yaw),26,1,dt);
 [C.head.pitch,C.head.vp]=spring(C.head.pitch,C.head.vp,C.w.pitch,26,1,dt);
 /* ---- the camera ---- */
 const a     =C.adsT*(1-tilt*.9)*(1-swapDown);
 C.way=wayOf(C.optic,C.mag);C.both=false;
 let fov     =BASE_FOV/(1+((ADS_ZOOM[C.optic.kind==='scope'?(C.way==='pip'?'pip':'scope'):S.cls==='pistol'?'pistol':C.optic.kind]||1.12)-1)*a);
 /* Living 2 Scope: through a telescope with the eye pressed to the glass (`full`), the eyepiece's apparent field is all
    the eye is attending to, and the view closes in on it as the weapon comes up, until the field's edge is SCOPE_FILL
    of the way to the top and the bottom of the screen. With the world round the glass (`pip`) the bare eye's world
    stays as the sights have it. */
 if(C.optic.kind==='scope'&&C.optic.def&&OPT()&&C.way==='full'){
  /* As far as the eyepiece fills his view (last frame's: scopeEye cover). */
  const ta     =Math.tan(OPT().apparent(C.optic.def,C.mag)/2)/SCOPE_FILL,t0=Math.tan(fov/2),cv     =C.scope&&C.scope.def===C.optic.def?C.scope.cover:0;
  fov=2*Math.atan(t0+(ta-t0)*cv);
 }
 /* Hit: the head snaps; near misses shake it. */
 if(u.hp<C.lastHp-1){C.hurt=Math.min(1,C.hurt+(C.lastHp-u.hp)/40);C.shake=Math.max(C.shake,.05);}
 if((u.suppression||0)>C.lastSupp+.08)C.shake=Math.max(C.shake,.012+((u.suppression||0)-C.lastSupp)*.03);
 /* The startle (Hunters 4.2): a round cracking close past a man's head makes him blink and duck before he
    has decided anything — eyes shut for a tenth of a second, the head down and in, the shoulders up — and
    he comes back up onto what he was doing a moment later. Bigger the closer it was; less in a man who has
    been under fire a while, who still does it, but smaller. */
 const jump     =(u.suppression||0)-C.lastSupp;
 if(jump>.12){const k     =Math.min(1,jump*2.2)*(1-.45*Math.min(1,C.inured||0));C.flinchV+=k*2.6;if(jump>.25)C.blink=Math.max(C.blink,.07+.06*k);C.inured=Math.min(1,(C.inured||0)+.08);}
 [C.flinch,C.flinchV]=spring(C.flinch||0,C.flinchV||0,0,9,.9,dt);
 C.blink=Math.max(0,(C.blink||0)-dt);C.inured=Math.max(0,(C.inured||0)-dt*.01);
 C.lastHp=u.hp;C.lastSupp=u.suppression||0;
 C.hurt=Math.max(0,C.hurt-dt*.35);C.shake*=Math.exp(-dt*7);
 const shakeY     =C.shake*Math.sin(now*.071),shakeP     =C.shake*Math.sin(now*.057+1);
 const camYaw     =wrap(C.look.yaw+wrap(C.head.yaw-C.look.yaw)*a+shakeY);
 const camPitch     =C.look.pitch+(C.head.pitch-C.look.pitch)*a+shakeP-Math.max(0,C.flinch||0)*.09;
 C.cam={x:ex,y:ey,z:ez,yaw:camYaw,pitch:camPitch,roll:C.lean*.17*(1-.5*a)+C.bobX*.4,fov};
 if(lent&&lent.cam&&!auto){const c     =lent.cam(C,dt,now);if(c)C.cam=c;}
 const blended=seedBlend(u,now);
 /* ---- where the weapon is: at the hip, low and right; in the sights, its sight line is the eye's ---- */
 const cp     =Math.cos(C.w.pitch),sp     =Math.sin(C.w.pitch),cy     =Math.cos(C.w.yaw),sy     =Math.sin(C.w.yaw);
 let F=[cy*cp,sy*cp,sp],R=[-sy,cy,0],U=[-sp*cy,-sp*sy,cp];
 /* Canted: positive to the right, as the camera's roll is. */
 if(C.w.roll){const c     =Math.cos(C.w.roll),sn     =Math.sin(C.w.roll);const R2=[R[0]*c-U[0]*sn,R[1]*c-U[1]*sn,R[2]*c-U[2]*sn],U2=[U[0]*c+R[0]*sn,U[1]*c+R[1]*sn,U[2]*c+R[2]*sn];R=R2;U=U2;}
 /* The eye's own frame. */
 const ccp=Math.cos(camPitch),csp=Math.sin(camPitch),ccy=Math.cos(camYaw),csy=Math.sin(camYaw);
 const cF=[ccy*ccp,csy*ccp,csp],cR=[-csy,ccy,0],cU=[-csp*ccy,-csp*csy,ccp];
 /* At the hip: the origin of the weapon's frame (its rear sight) forward, right and down of the eye. */
 const pistol=S.cls==='pistol',tube=S.cls==='tube';
 /* The ready: the stock in his shoulder, his head up off it, the sights a hand's breadth under his eye and
    a little right; a pistol held out low in both hands; a tube on his shoulder. */
 const up     =C.pv?C.pv.up:0;
 const hip=pistol?[.3-.04*up,.05-.05*up,-.13+.055*up]:tube?[.06,.06,-.035]:[-(S.eyeX||-.08)+.045,.075,-.088];
 const rt     =C.pv?0:tilt,lowerZ     =-.08*C.lowered-.035*rt-.22*swapDown,lowerY=-.035*rt;
 const hipO=[ex+cF[0]*hip[0]+cR[0]*(hip[1]+lowerY)+cU[0]*(hip[2]+lowerZ),ey+cF[1]*hip[0]+cR[1]*(hip[1]+lowerY)+cU[1]*(hip[2]+lowerZ),ez+cF[2]*hip[0]+cR[2]*(hip[1]+lowerY)+cU[2]*(hip[2]+lowerZ)];
 /* In the sights: the eye on the sight line, eyeX behind the weapon's origin. */
 /* A pistol's at the end of his own arms (pistolReach); a long gun's where its stock puts his cheek. */
 const ex2=S.cls==='pistol'?pistolReach(u):-(S.eyeX||-.08);
 const adsO=[ex+F[0]*ex2,ey+F[1]*ex2,ez+F[2]*ex2];
 /* Its kick and, near a wall, it is pulled back and up. */
 const kickBack     =C.kick;
 let O=[hipO[0]+(adsO[0]-hipO[0])*a-F[0]*kickBack,hipO[1]+(adsO[1]-hipO[1])*a-F[1]*kickBack,hipO[2]+(adsO[2]-hipO[2])*a-F[2]*kickBack];
 /* (One gun 7.375) a pistol turns about his wrists, under and behind its sights, so as its muzzle climbs the whole gun
    comes back and up a little in his hands (the wrists' axis 7.5 cm under the rear sight and 3 cm behind it, EST) */
 if(S.cls==='pistol'&&C.rp>0){const q     =C.rp;O=[O[0]-F[0]*q*.075+U[0]*q*.03,O[1]-F[1]*q*.075+U[1]*q*.03,O[2]-F[2]*q*.075+U[2]*q*.03];}
 const muzzleLen=S.muzzle;
 C.obstruct+=(obstruction(O,F,muzzleLen)-C.obstruct)*Math.min(1,dt*12);
 if(C.obstruct>.01){const pull     =C.obstruct*Math.min(.35,muzzleLen*.4);O=[O[0]-F[0]*pull,O[1]-F[1]*pull,O[2]-F[2]*pull+C.obstruct*.06];}
 /* (The range) the frame as another piece has it this frame: a gun coming up off a bench into his hands, held up to be
    looked over */
 for(const f of FRAMEH){let r     =null;try{r=f(u,C,{O,F,R,U},{x:ex,y:ey,z:ez,F:cF,R:cR,U:cU,a},dt);}catch(err){console.warn('frame',err);}if(r){O=r.O;F=r.F;R=r.R;U=r.U;}}
 C.wf={O,F,R,U};
 /* Where the round leaves from and which way: the bore, a sight-height below the sight line. */
 const bz=-(S.sightH||.068);
 C.muzzle=[O[0]+F[0]*muzzleLen+U[0]*bz,O[1]+F[1]*muzzleLen+U[1]*bz,O[2]+F[2]*muzzleLen+U[2]*bz];
 /* While his eye is blended in from where it was (seedBlend: the sill of a cabin's door, Aboard 7.4.3), the weapon is drawn
    as far off his own eye as the camera is: drawn at his eye, it hung metres out in the view. Only as drawn: a round he
    fires leaves his own muzzle. */
 if(blended){const dx     =C.cam.x-ex,dy     =C.cam.y-ey,dz     =C.cam.z-ez;C.wfDraw={O:[O[0]+dx,O[1]+dy,O[2]+dz],F,R,U};C.muzzleDraw=[C.muzzle[0]+dx,C.muzzle[1]+dy,C.muzzle[2]+dz];}
 else{C.wfDraw=null;C.muzzleDraw=null;}
 /* ---- the telescope's own picture (Living 2 Scope) ---- */
 C.zoom=C.optic.kind==='scope'?C.mag:1;
 C.scope=C.optic.kind==='scope'&&C.optic.def&&OPT()?scopeView(u,O,F,skill,posture,bpm,now):null;
 if(auto){
  /* Watching: the round he fired, felt. */
  if(auto.fired){WATCH.shot=u.shotAt;kickFor(u,posture,skill,mk,F,R,U,O);}
  workBrass(u,F,R,U,O);
  stepBrass(dt);
  return;
 }
 /* ---- his legs ---- */
 const lf     =Math.cos(C.look.yaw),lfy     =Math.sin(C.look.yaw),lr=-lfy,lry=lf;
 /* (Word of command 7.380) not while his body is in a vehicle's door: the battle moves him through it (doorway.ts) */
 if(!u.board&&!(u.mountTarget!=null&&u.embusUntil!=null))sim.playerMove(u,lf*moveF+lr*moveS,lfy*moveF+lry*moveS,sprint?'sprint':run?'run':'walk');
 /* The body comes round towards where he wants to look; the weapon is in front of it. */
 sim.playerAim(u,C.w.yaw,C.w.pitch,C.ads>.6,C.look.yaw,C.look.want);
 /* ---- the trigger ---- */
 /* (Take hold 7.43.2) a click with a thing in his hands: he lets it fall, and the same click has him take his rifle up
    off its sling (the battle's own regrip: handsGate) */
 if(!pausedNow&&mouse.l&&mouse.lEdge&&u.carry&&!u.hands&&sim.playerLetFall){const r=sim.playerLetFall(u);if(r.ok)note(r.words+'.');}
 if(!pausedNow){
  const auto     =C.fireMode==='auto'&&!!(w&&w.cyclic);
  const blocked     =C.lowered>.4||C.obstruct>.55||tilt>.1||swapDown>.2;
  if(mouse.l&&(auto||C.semiReady)&&!blocked){
   const z     =(S.zeros||[S.zero])[C.zeroIdx]||S.zero;
   const r     =sim.playerFire(u,null,{ads:C.ads>.6,launch:{origin:{x:C.muzzle[0],y:C.muzzle[1],z:C.muzzle[2]},dir:{x:F[0],y:F[1],z:F[2]},up:{x:U[0],y:U[1],z:U[2]},right:{x:R[0],y:R[1],z:R[2]}},zero:z,sightH:S.sightH,braced:C.bipod,auto});
   if(r.fired){C.semiReady=false;kickFor(u,posture,skill,mk,F,R,U,O);}else if(r.click&&mouse.lEdge){note('Click — empty. R to reload.');}
   else if(mouse.lEdge&&r.why&&r.why!=='cycling')note(r.why.charAt(0).toUpperCase()+r.why.slice(1)+'.');
  }else if(mouse.l&&mouse.lEdge&&blocked&&C.obstruct>.55)note('The muzzle is against the wall.');
  mouse.lEdge=false;
 }
 workBrass(u,F,R,U,O);
 stepBrass(dt);
}
/* ---- a magnified optic at his eye (Living 2 Scope) ----------------------------------------------------------------------

   What gl-world.js needs to draw the optic as an optic: the picture's true field at this power (its own camera, from
   the objective along the weapon), the apparent field it fills, the exit pupil and the eye relief at this power, the
   eyepiece's clear radius, his eye's pupil by the light, where his eye is in the eyebox, the reticle's scale and
   light. Presentation only. */
const OPT=()=>window.CinderOptics||null;
/* How far towards the top and bottom of the screen the field's edge reaches, the other eye shut: a thin dark rim. */
const SCOPE_FILL=.95;
/* The eye's lever on the stock: the head turning against the weapon moves the eye across the eyepiece by the angle
   times this (EST: the eye is about 12 cm from where the cheek and the stock turn about each other). */
const EYE_LEVER=.12;
/* A zoom starts at its lowest power; a SpecterDR at its four (it is carried on 4x and flipped down for the room). */
function magStart(o     ){return o&&o.kind==='scope'?(o.steps?o.steps[o.steps.length-1]:o.min||1):1;}
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*2;
/* Where his eye is against the optic's eye point, mm: across (right, up) and along (positive: further back than the
   eye relief).
     THE WELD     every time the weapon comes up his cheek finds the stock a little differently: a few millimetres
                  across and a centimetre or two along for a raw man, under a millimetre for a practised one (EST),
                  less lying down or rested. Then he moves his head until the picture is full — quickly if he knows
                  how, and never quite all the way.
     THE HEAD     lagging the weapon on a quick turn or a shot's climb, it turns the eye across the eyepiece.
     THE BODY     his breathing and his pulse move the stock against his cheek (more out of breath, far less holding
                  it); tired arms shake it; a share of the sway is the weapon moving against the head (EST a third).
     THE WEAPON   where the weapon is against his eye, from the geometry: on the way up the sight line is still
                  below and to the side of the eye, and comes in to it; the recoil brings the eyepiece back at the eye;
                  a weapon pulled back off a wall brings it closer still.
     THE ZOOM     a zoom's eye relief is longer at its low power than at its high; it is mounted for the high one
                  (pov-optics.js mountRelief), so at the low end the eye starts closer than it should be — and he
                  moves his head for that as for his weld. */
function scopeEye(u     ,skill     ,posture     ,bpm     ,now     ){
 const o     =C.optic,M     =C.mag,k=1-skill,fr     =C.wf,cam     =C.cam;
 if(C.ads>.05&&!C.weld){const steady     =posture==='prone'||C.bipod?.6:u.braced?.8:1;C.weld={x:gauss()*(.5+2.5*k)*steady,y:gauss()*(.5+2.5*k)*steady,z:gauss()*(4+16*k)*steady,at:now,k};}
 else if(C.ads<=.02)C.weld=null;
 const Wd     =C.weld||{x:0,y:0,z:0,at:now,k};
 const tIn=Math.max(0,(now-Wd.at)/1000),tau=.4+1.6*Wd.k,keep=.15+.55*Wd.k,f=keep+(1-keep)*Math.exp(-tIn/tau);
 const L=EYE_LEVER*1000;
 /* The eye in the weapon's frame (metres): across the sight line, and along it from the rear sight. */
 const v=[cam.x-fr.O[0],cam.y-fr.O[1],cam.z-fr.O[2]],dot=(a     )=>v[0]*a[0]+v[1]*a[1]+v[2]*a[2];
 const gx=dot(fr.R)*1000,gy=dot(fr.U)*1000,gz=dot(fr.F);
 const zoomZ=(o.ocularX-o.eyeX)*1000-OPT().relief(o.def,M);
 let dx     =gx+Wd.x*f+wrap(C.head.yaw-C.w.yaw)*L+C.swayY*L*.33;
 let dy     =gy+Wd.y*f+(C.head.pitch-C.w.pitch)*L+C.swayP*L*.33;
 let dz=(Wd.z+zoomZ)*f+(o.eyeX-gz)*1000;
 const t     =now/1000+C.phase,br=2*Math.PI/Math.max(2.2,4.6-bpm/90);
 const ab     =.3*(1+2.5*(C.breathDebt||0)+Math.max(0,bpm-80)/45)*(C.holding?.3:1);
 dy+=ab*Math.sin(t*br);dx+=.4*ab*Math.sin(t*br*.5+1.1);
 const tr     =(C.armFat||0)*.45;dx+=tr*Math.sin(t*9.7);dy+=tr*Math.cos(t*8.3);
 /* How far the eyepiece's housing fills his view (0..1): from the eye's distance to it against the eye relief, and
    from how far off its axis the eye is (EST: from 60 mm further back than the relief, and 28 mm off, nothing; within
    10 mm of the relief and of the axis, all of it). */
 const D=(o.ocularX-gz)*1000,rel=OPT().relief(o.def,M);
 const cover=ease(clamp((rel+60-D)/50,0,1)*clamp((28-Math.hypot(gx,gy))/18,0,1));
 /* (On the glass 7.147.7) the part of that which is his head's own — the weld, the head lagging, his breathing, his
    pulse, tired arms — apart from where the camera already is against the weapon and the eye point at this power:
    the hands' picture is drawn from an eye moved by it (gl-world.js handsEye), so the glass's shadow is where the
    drawn eyepiece puts it. mm: across, up, back. */
 const head=[dx-gx,dy-gy,dz-zoomZ-(o.eyeX-gz)*1000];
 return{off:[dx,dy,dz],head,cover};
}
function scopeView(u     ,O     ,F     ,skill     ,posture     ,bpm     ,now     ){
 const o     =C.optic,d=o.def,P=OPT(),M     =C.mag,tod=typeof sim!=='undefined'?sim.timeOfDay:'day';
 const exit=P.exitPupil(d,M),pupil=P.eyePupil(tod),eye=scopeEye(u,skill,posture,bpm,now);
 return{on:C.ads>.2&&eye.cover>0,
  /* The picture's own camera: from the objective, along the weapon, the eye's roll (an erecting telescope turned about
     its axis does not turn the world in it; only its reticle turns: retRoll). */
  eye:[O[0]+F[0]*o.objX,O[1]+F[1]*o.objX,O[2]+F[2]*o.objX],yaw:C.w.yaw,pitch:C.w.pitch,roll:C.cam.roll||0,
  fov:P.trueField(d,M),near:.6,mag:M,id:o.id,def:d,
  afov:P.apparent(d,M),exit,pupil,relief:P.relief(d,M),rim:P.eyepieceR(d),eyeOff:eye.off,head:eye.head,ads:C.ads,
  /* Light: an exit pupil smaller than the eye's pupil dims the picture by the ratio of their areas, and the eye's own
     adaptation takes back most of it (EST: the square root of the ratio of the diameters is left); 94% through the
     glass (EST, the class's figures). */
  bright:.94*Math.sqrt(Math.min(1,exit/pupil)),
  both:!!C.both,way:C.way||'pip',cover:eye.cover,retRoll:(C.w.roll||0)-(C.cam.roll||0),retScale:P.retScale(d,M),
  illum:P.illumination(d,tod),bdc:P.bdcMarks(d),
  /* How far the picture reaches: men out to here are drawn while he is in it (the bare eye's view stops at 420 m). */
  reach:Math.min(1800,400+M*120)};
}
/* A round fired: the flash, the kick into the shoulder, the climb — what shows and comes back, and what stays
   for the player to pull down — the sideways, and the brass. The same for a man watched (watch). */
function kickFor(u     ,posture     ,skill     ,mk     ,F     ,R     ,U     ,O     ){
 C.lastShot=performance.now();C.flash=.06;
 /* Kick and port 7.125 (kick.js): the same push and the same hands as the man watched from outside (gl-world.js motionOf):
    the butt's speed back into his shoulder, the muzzle's climb, on his own springs. What stays for the player to pull
    down is a share of the climb (KICK_STAY: the M4's 0.008 rad a round standing on the sights, as before), more for a
    poor hand and from the hip. A pistol, a launcher, or the model off: the table. */
 const K     =window.CinderKick&&typeof sim!=='undefined'?CinderKick.shot(sim,u,posture,POV_KICK,!!C.bipod):null;
 if(K){
  const hip     =C.ads>.6?1:1.2;
  C.kickV+=K.kick;
  C.vrp+=K.rise*hip;
  const sp     =C.sp||(C.sp=[0,0,0,0]);sp[0]=K.fw;sp[1]=K.fz;sp[2]=K.rw;sp[3]=K.rz;
  const stay=K.rise*KICK_STAY*(1.25-.5*skill)*hip;
  C.look.pitch=clamp(C.look.pitch+stay,...(PITCH[posture]||PITCH.stand));
  C.vry+=(Math.random()-.5)*K.rise*.12*hip;
  if(mk<.4)C.vry+=(Math.random()-.5)*.05;
  /* (a pistol out at arm's length shakes his head less than a butt in his shoulder: nothing joins it to his face) */
  C.shake=Math.max(C.shake,.012*K.kick*(K.gun&&K.gun.pistol?.35:1));
 }else{
 C.sp=null;
 const [kick,climb,side]=recoilOf(u);
 const steady     =(posture==='prone'?.55:posture==='crouch'?.8:1)*(1.25-.5*skill)*(C.ads>.6?1:1.2)*(C.bipod?.4:u.braced?.7:1);
 C.kickV+=kick*.055*(C.bipod?.5:1);
 C.vrp+=climb*.09*steady;
 const stay=climb*.0042*steady;
 C.look.pitch=clamp(C.look.pitch+stay,...(PITCH[posture]||PITCH.stand));
 C.vry+=(Math.random()-.5)*side*.16*steady;
 if(mk<.4)C.vry+=(Math.random()-.5)*.05;
 C.shake=Math.max(C.shake,.004*kick);
 }
 /* A revolver turns its next chamber up (already turned, where the pull turned it before the shot: pistolView); anything
    else throws its case, a turn-bolt and a pump as the action is worked back (workBrass). */
 if(C.spec.rev&&C.pv){C.pv.cylWant+=Math.PI/3;if((C.pv.pull||0)>.9)C.pv.cyl=C.pv.cylWant;}
 const A=manualOf(u);
 if(!A)ejectBrass(F,R,U,O);
}
/* Working parts 7.7.1: the system of the gun in his hands where it is worked by hand (a turn-bolt, a pump), else null;
   its case leaves when the action is drawn back (actions.js `thrown`), checked every frame. */
function manualOf(u     ){
 const AP=window.CinderVmParts?CinderVmParts(u,gunKey(u)):null,A=AP&&AP.sys;
 return A&&(A.kind==='bolt'||A.kind==='pump')?AP:null;
}
function workBrass(u     ,F     ,R     ,U     ,O     ){
 const AP=manualOf(u);if(!AP)return;
 if(C.thrownAt===undefined){C.thrownAt=AP.thrown;return;}
 if(AP.thrown>C.thrownAt){C.thrownAt=AP.thrown;ejectBrass(F,R,U,O);}
}
/* ---- a pistol in his hands (Living 2 FPS) -----------------------------------------------------------------------------

   What the parts of his pistol are doing, frame by frame, for the drawing (gl-world.js pistolXf, drawPistolHands): the
   slide's (or the bolt's, or the Luger's toggle's) travel on a shot and its hold-open on the last round; the hammer, a
   single-action gun's cocked between shots, a double-action-then-single gun's cocked after a shot and let down after a
   lull (pistols.js decockAfter), a revolver's down; a revolver's cylinder turning a chamber a shot. And the reload by
   the gun's system, on the simulation's own clock for it (pistols.js reload): a magazine dropped free at the button,
   or pulled out past a heel catch, the next one from his belt, the slide let go or racked if it was empty, a Luger's
   toggle pulled up and let go; a swing-out cylinder opened, the gun muzzle up and the empties punched out, then muzzle
   down and a speedloader or a round at a time; a Webley broken open, its extractor throwing the empties, loaded a round
   at a time and snapped shut. Presentation only. */
const BELT=[.1,-.18,-.5];   // his pouches, low at his left side (camera frame: forward, right, up)
function pistolView(u     ,S     ,dt     ,reloading     ,rl     ){
 const pv     =C.pv||{cyl:0,cylWant:0,pull:0};
 const since=sim.time-(u.shotAt??-1e9);
 /* The slide's stroke on a shot: 7.0.9 ran it on the battle's own clock (back in 15 ms, home in 30), 7.6 on the drawn
    moment, each frame showing the most of it that its interval held. Working parts 7.7.1: it, the hammer and the trigger
    are this gun's own as actions.js has them (gl-world.js CinderParts): the hammer cocked by the slide and pushed a
    little past full cock, a revolver's drawn back by the pull with its cylinder turning as his next shot comes due, the
    trigger back through its own travel. */
 const AP=window.CinderParts?CinderParts(u,u.weaponId):null,A=AP&&AP.sys;
 const kick=AP?AP.stroke:since>=0&&since<.045?(since<.015?since/.015:1-(since-.015)/.03):0;
 /* The rims of the rounds show only with the cylinder open: closed, the recoil shield hides them. */
 pv.hand=null;pv.item=null;pv.mag=0;pv.magHide=false;pv.swing=0;pv.brk=0;pv.rims=0;pv.pitch=0;pv.roll=0;pv.held=false;
 /* The slide, back on a shot; held back on an empty magazine (not on a first LCP) until the reload lets it go. */
 let slide=reloading?0:kick;
 if(S.holdOpen&&(reloading?C.rlEmpty&&rl<(S.release==='button'?.8:.9):u.rounds<=0)){slide=1;pv.held=true;}
 pv.slide=S.pf==='luger'?0:slide;pv.toggle=S.pf==='luger'?slide:0;
 const decock=(window.CinderSim&&CinderSim.Simulation.pistolsModel||{}).decockAfter||5;
 if(A&&A.hammer)pv.hammer=A.hammer==='dasa'&&reloading&&C.rlEmpty?Math.max(1,AP.hammer):AP.hammer;
 else pv.hammer=S.hammer==='sa'?1:S.hammer==='dasa'&&(since<decock||reloading&&C.rlEmpty)?1:0;
 if(slide>.3&&S.hammer&&!S.rev)pv.hammer=Math.max(1,pv.hammer);
 pv.trig=AP?AP.trigger*A.trig:0;
 pv.pull=AP?AP.cyl:0;
 /* A man the player watches turns his cylinder with his pull, a chamber locked for every round and every pull let go
    (actions.js counts them); the player's own man turns it on the shot, eased round. */
 if(AP&&S.rev&&!u.possessed){pv.cylWant=AP.shots*Math.PI/3;pv.cyl=pv.cylWant;}
 else pv.cyl+=(pv.cylWant-pv.cyl)*Math.min(1,dt*28);
 /* A reload is done up in front of the chest, under the eyes, where he can see it (`up`, the hip position's share). */
 pv.up=reloading?ease(Math.min(1,rl/.1,(1-rl)/.08)):0;
 if(reloading){if(S.rev)revolverReload(pv,u,S,rl);else magReload(pv,S,rl,u);}
 return pv;
}
const lerp3=(a     ,b     ,t     )=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function handsOn(){const S=window.CinderSim&&CinderSim.Simulation;return !!(S&&S.handlingPoseModel&&S.handlingPoseModel.on&&S.handsPoseAt);}
function magReload(pv     ,S     ,p     ,u     ){
 const heel=S.release!=='button',d=S.magDir;
 const sup=[S.gx+.012,-.03,S.gz-.045],base=[S.gx+d[0]*(S.gl+.012),-.004,S.gz+d[2]*(S.gl+.012)];
 const at=(m     )=>[base[0]+d[0]*m,base[1],base[2]+d[2]*m];
 const sw=Math.sin(Math.min(1,p*1.08)*Math.PI);
 pv.pitch=.25*sw;pv.roll=.4*sw;
 /* By hand 7.37.9: the support hand on the battle's strokes, the names put on this pistol (supportAt), and the magazine
    with it (magWith); the phases below only where the battle gives no strokes */
 const HP     =C.hp;
 if(u&&HP&&HP.act==='reload'&&HP.mo&&C.wf){
  const T=S.toggle,W=(q     )=>frameAt(pv,S,q);
  const P={'rl:fore':W(sup),'rl:seated':W(base),'rl:well':W(at(.09)),'rl:down':W(at(.12)),
   'rl:rack':W(T?[T.k,-.022,T.z+.014]:[S.s0+.012,-.024,-S.f.blade-.008])};
  const w=supportAt(u,HP,P);
  if(w){
   pv.hand={world:w};
   const q     =magWith(HP,heel,w,C.wf,base,d);pv.mag=Math.min(.3,q.out);pv.magHide=q.hide;pv.item=q.item;
   if(T&&HP.ph==='rack'&&C.rlEmpty)pv.toggle=1+.1*Math.sin(clamp((HP.t-HP.t0)/Math.max(.05,HP.t1-HP.t0),0,1)*Math.PI);
   return;
  }
 }
 if(!heel){
  /* The button: the empty falls free as his hand goes for the next. */
  if(p<.12){pv.mag=.3*(p/.12)*(p/.12);pv.hand={frame:sup,cam:BELT,t:1-p/.12};}
  else if(p<.36){pv.magHide=true;pv.hand={cam:BELT};}
  else if(p<.46){pv.magHide=true;pv.hand={frame:at(.09),cam:BELT,t:(p-.36)/.1};pv.item='mag';}
  else if(p<.62){pv.mag=.09*(1-(p-.46)/.16);pv.hand={frame:at(pv.mag)};}
  else if(p<.7)pv.hand={frame:base};
  return;
 }
 /* At the heel: his hand takes the empty out past the catch. */
 if(p<.1)pv.hand={frame:lerp3(sup,base,p/.1)};
 else if(p<.32){pv.mag=.12*(p-.1)/.22;pv.hand={frame:at(pv.mag)};}
 else if(p<.52){pv.magHide=true;pv.hand={frame:at(.12),cam:BELT,t:Math.max(0,1-(p-.32)/.06)};}
 else if(p<.6){pv.magHide=true;pv.hand={frame:at(.1),cam:BELT,t:(p-.52)/.08};pv.item='mag';}
 else if(p<.76){pv.mag=.1*(1-(p-.6)/.16);pv.hand={frame:at(pv.mag)};}
 else if(p<.82)pv.hand={frame:base};
 /* Then the slide racked, or a Luger's toggle pulled up and let go, if it was empty. */
 else if(p<.94&&C.rlEmpty){
  const T=S.toggle;
  pv.hand={frame:T?[T.k,-.022,T.z+.014]:[S.s0+.012,-.024,-S.f.blade-.008]};
  if(T&&p<.9)pv.toggle=1+.1*Math.sin((p-.82)/.08*Math.PI);
 }
}
/* ---- By hand 7.37.9: his hands in first person on the battle's strokes ----------------------------------------------

   First person drew a magazine change from phases of its own (lines and arcs between points on the gun and one point
   by his belt) and the kit in his hand at one place before his eyes, while the map's figure drew the same change
   another way. Now both draw the battle's strokes (hands.js trackOf): each name put in the world here, a point on the
   gun through its frame (the fore-end, the well, the magazine home, the empty drawn out, the charging handle) or a site
   on his body (the pouch the magazine is in, his belt, a grenade's pouch) from his eyes by the way his body faces, never
   by his head's turn or pitch, for the pouch is on his chest; his hand off its mark at the well and corrected when the
   battle says so, shaking as his fear and tiredness make it (hands.js handsTremor), and the empty falling under gravity
   from the moment it is let go. */
const G_=9.81,TREM=[0,0,0];
const SIMH=()=>{const S=window.CinderSim&&CinderSim.Simulation;return S&&S.handsTrackAt&&S.handlingModel?S:null;};
/* A site on his body in the world: the standard man's eyes are 0.1 m forward and 1.638 m up (physique.js's eye height),
   and he is his own size (eyeScale). */
function bodyAt(u     ,site     ,out     ){
 const SM=SIMH();if(!SM||!C||!C.cam)return null;
 const s=Array.isArray(site)?site:SM.handlingModel.sites[site];if(!s)return null;
 const j=SM.handlingModel.joint0[s[0]]||SM.handlingModel.joint0.chest,k=eyeScale(u);
 const fx=(j[0]+s[1]-.1)*k,ly=(j[1]+s[2])*k,uz=(j[2]+s[3]-1.638)*k;
 const f=C.bodyF??C.cam.yaw,cy=Math.cos(f),sy=Math.sin(f);
 out=out||[0,0,0];out[0]=C.cam.x+cy*fx+sy*ly;out[1]=C.cam.y+sy*fx-cy*ly;out[2]=C.cam.z+uz;
 return out;
}
/* Hand X ('L' the support hand in a change) where the act's strokes have it, in the world, or null. P gives the names
   this view puts on its gun; the rest are sites on his body; a miss comes as [name, forward, left, up] (m, his frame). */
function handAt(u     ,HP     ,X     ,P     ){
 const SM=SIMH();if(!SM||!HP||!HP.mo||!C||!C.cam)return null;
 const f=C.bodyF??C.cam.yaw,cy=Math.cos(f),sy=Math.sin(f),memo     ={};
 const res=(n     )=>{
  if(Array.isArray(n)){
   if(P&&P[n[0]]){const b=P[n[0]];return[b[0]+cy*n[1]+sy*n[2],b[1]+sy*n[1]-cy*n[2],b[2]+n[3]];}
   return bodyAt(u,n,[0,0,0]);
  }
  if(P&&P[n])return P[n];
  if(memo[n])return memo[n];
  const nm=n==='rl:pouch'?(HP.pouch&&SM.handlingModel.sites[HP.pouch]?HP.pouch:'pouchChest'):n==='rl:belt'?'pouchBelt':n==='rl:dump'?'dump':n;
  /* (Using it 7.233) where his own outfit has it (the act's sites: the places the battle timed the reach to) */
  return memo[n]=bodyAt(u,HP.sites&&HP.sites[nm]||nm,[0,0,0]);};
 const w=SM.handsTrackAt(HP.mo,X,HP.t,res,null);
 if(w&&SM.handsTremor){const q=SM.handsTremor(sim,u,HP.t,TREM);w[0]+=q[0];w[1]+=q[1];w[2]+=q[2];}
 return w;
}
const supportAt=(u     ,HP     ,P     )=>handAt(u,HP,'L',P);
/* World to the gun's own frame (O, F, R, U orthonormal) */
function toLocal(fr     ,w     ){const x=w[0]-fr.O[0],y=w[1]-fr.O[1],z=w[2]-fr.O[2];
 return[x*fr.F[0]+y*fr.F[1]+z*fr.F[2],x*fr.R[0]+y*fr.R[1]+z*fr.R[2],x*fr.U[0]+y*fr.U[1]+z*fr.U[2]];}
/* The magazine in a change: home, out of the well with his hand (the empty pulled at a heel catch, the full one from the
   pouch until it is home), or let go: falling free at a button release (half g t squared from the moment the drop
   began), gone once it is out of sight or his hand is at the pouch. out: how far along the well's line it is out (m, the
   pistol's drawing); off: its offset in the gun's frame from home (the rifle's); item: 'mag' while one is in his hand
   away from the gun. */
function magWith(HP     ,heel     ,w     ,fr     ,home     ,d     ){
 const ph=HP.ph,tau=Math.max(0,HP.t-HP.t0),r     ={out:0,off:null,hide:false,item:null};
 if(ph==='drop'){const z=.5*G_*tau*tau;if(z>.4)r.hide=true;else{r.out=z;r.off=[d?d[0]*z:0,0,d?d[2]*z:-z];}return r;}
 if(ph==='pouch'){r.hide=true;return r;}
 if(ph==='stow'){r.item='mag';return r;}
 if(ph==='out'||ph==='index'||ph==='seat'){
  const L=toLocal(fr,w),o=[L[0]-home[0],L[1]-home[1],L[2]-home[2]];
  r.off=o;r.out=d?Math.max(0,o[0]*d[0]+o[2]*d[2]):Math.max(0,-o[2]);
  if(ph==='index'&&r.out>.1){r.hide=true;r.item='mag';}
  return r;
 }
 return r;
}
POV.handAt=handAt;POV.supportAt=supportAt;POV.magWith=magWith;POV.toLocal=toLocal;POV.bodyAt=bodyAt;

/* A point of a revolver's cylinder (weapon frame) where the drawing has it: out on its crane, or down with a Webley's
   barrel (the same turns as gl-world.js pistolXf). */
function cylLocal(pv     ,S     ,p     ){
 const Cy=S.cyl;if(!Cy||!pv)return p;
 let x=p[0],y=p[1],z=p[2];
 if(pv.swing){const a=1.4*pv.swing,c=Math.cos(a),s=Math.sin(a),dy=y-Cy.crane[0],dz=z-Cy.crane[1];y=Cy.crane[0]+dy*c-dz*s;z=Cy.crane[1]+dy*s+dz*c;}
 if(pv.brk){const a=1.05*pv.brk,c=Math.cos(a),s=Math.sin(a),dx=x-Cy.hinge[0],dz=z-Cy.hinge[1];x=Cy.hinge[0]+dx*c+dz*s;z=Cy.hinge[1]-dx*s+dz*c;}
 return[x,y,z];
}
function frameAt(pv     ,S     ,p     ){const q=cylLocal(pv,S,p),f     =C.wf;return[f.O[0]+f.F[0]*q[0]+f.R[0]*q[1]+f.U[0]*q[2],f.O[1]+f.F[1]*q[0]+f.R[1]*q[1]+f.U[1]*q[2],f.O[2]+f.F[2]*q[0]+f.R[2]*q[1]+f.U[2]*q[2]];}
/* Loaded a round at a time, or from a speedloader: the reload's length against what each would take him (pistols.js). */
function looseLoad(u     ,S     ,dur     ){
 if(!S.rev)return false;
 if(S.release==='break')return true;
 const W=window.CinderSim&&CinderSim.Simulation.weaponProfiles,k=S.cat||S.id,p=W&&W[k]&&W[k].pistol;if(!p)return false;
 const hf=sim.handlingFactor?sim.handlingFactor(u):1,n=Math.max(1,u.rounds|0);
 return Math.abs(dur-(p.openTime+n*p.perRound)*hf)<Math.abs(dur-(p.speedloader||4)*hf);
}
function revolverReload(pv     ,u     ,S     ,p     ){
 const Cy=S.cyl,brk=S.release==='break',n     =Math.max(0,C.rlN|0),bz=-S.sightH;
 const op=.1,ej=brk?.1:.16,l0=brk?.14:.22,l1=.86,cl=.96;
 const open=p<op?p/op:p<l1?1:p<cl?1-(p-l1)/(cl-l1):0;
 if(brk)pv.brk=ease(open);else pv.swing=ease(open);
 if(p>=ej&&!C.rlEjected){C.rlEjected=true;ejectCylinder(S.cap);}
 /* Muzzle up to punch the empties out, down to load (a Webley muzzle down throughout). */
 const k=p<op?p/op:1;
 if(brk)pv.pitch=-.6*(p<l1?k:Math.max(0,1-(p-l1)/(cl-l1)));
 else pv.pitch=p<ej?.95*k:p<l0?.95-1.4*(p-ej)/(l0-ej):p<l1?-.45:-.45*Math.max(0,1-(p-l1)/(cl-l1));
 pv.roll=brk?0:.35*open;
 const side=cylLocal(pv,S,[(Cy.x0+Cy.x1)/2,-Cy.r-.014,bz]),rear=cylLocal(pv,S,[Cy.x0-.014,0,bz]);
 pv.rims=S.cap;
 if(p<op){pv.hand={frame:side};return;}
 if(p<ej){pv.hand={frame:brk?side:cylLocal(pv,S,[Cy.x1+.07,0,bz-.0125])};return;}
 pv.rims=0;
 if(p<l0){pv.hand={frame:side,cam:BELT,t:1-(p-ej)/(l0-ej)};return;}
 if(p<l1){
  const q=(p-l0)/(l1-l0);
  if(!C.rlLoose){
   if(q<.45){pv.hand={frame:rear,cam:BELT,t:q/.45};pv.item='speedloader';}
   else if(q<.6){pv.hand={frame:rear};pv.item=q<.52?'speedloader':null;pv.rims=q>=.5?n:0;}
   else{pv.rims=n;pv.hand=q<.75?{frame:rear,cam:BELT,t:1-(q-.6)/.15}:{frame:side};}
   return;
  }
  const m=Math.max(1,n),kk=Math.min(m-1,Math.floor(q*m)),f=q*m-kk;
  const a=kk*Math.PI/3+pv.cyl,ch=cylLocal(pv,S,[Cy.x0-.012,Math.cos(a)*Cy.chamber,bz+Math.sin(a)*Cy.chamber]);
  pv.rims=Math.min(n,kk+(f>=.6?1:0));
  if(f<.5){pv.hand={frame:ch,cam:BELT,t:f/.5};pv.item='round';}
  else if(f<.7){pv.hand={frame:ch};pv.item='round';}
  else pv.hand={frame:ch,cam:BELT,t:1-(f-.7)/.3};
  return;
 }
 pv.rims=n;
 if(p<cl)pv.hand={frame:side};
}
/* How far the weapon is into a wall in front of it, 0..1. */
function obstruction(O     ,F     ,len     ){
 if(!sim.ray)return 0;
 try{
  const a={x:O[0]-F[0]*.1,y:O[1]-F[1]*.1,z:O[2]-F[2]*.1},b={x:O[0]+F[0]*(len+.06),y:O[1]+F[1]*(len+.06),z:O[2]+F[2]*(len+.06)};
  const h=sim.ray(a,b,null);
  if(!h||!h.o)return 0;
  const d=h.t*(len+.16);
  return clamp((len+.06-d)/Math.max(.2,len*.7),0,1);
 }catch(_){return 0;}
}
/* Brass out of the ejection port, to the right and forward, and down to the ground. Presentation. */
function ejectBrass(F     ,R     ,U     ,O     ){
 if(!C)return;
 const S=C.spec;if(S.cls==='tube'||S.rev)return;
 /* A plasma gun throws no case (the Lance's bolt leaves nothing in the chamber), whoever fires it. */
 const W=window.CinderSim&&CinderSim.Simulation.weaponProfiles,w     =W&&man&&W[man.weaponId];if(w&&w.plasma)return;
 /* (One gun 7.375) out of the gun's own port, the way that gun throws it (pov-weapons.ts caseOut: an AR's to the right,
    a PKM's to the left, a Beretta's up through its open slide, an M240's out of the bottom); a gun with none known, as
    it was (from beside the rear sight, to the right and up) */
 const co=S.caseOut,sp=1.6+Math.random()*.9;
 const at=co?co.at:[.03,.02,-(S.sightH||.06)*.6],e=co?co.dir:[.4/sp,1,1.1/sp],k=co?sp*1.15:sp,jit=()=>co?(Math.random()-.5)*.35:0;
 const p=[O[0]+F[0]*at[0]+R[0]*at[1]+U[0]*at[2],O[1]+F[1]*at[0]+R[1]*at[1]+U[1]*at[2],O[2]+F[2]*at[0]+R[2]*at[1]+U[2]*at[2]];
 /* A pistol's case is its own cartridge's (pistols.js caseLen), not a rifle's. */
 const cl=S.fam==='pistolX'?caseOf(S.cat||S.id):0;
 C.brass.push({x:p[0],y:p[1],z:p[2],vx:(F[0]*e[0]+R[0]*e[1]+U[0]*e[2])*k+jit(),vy:(F[1]*e[0]+R[1]*e[1]+U[1]*e[2])*k+jit(),vz:(F[2]*e[0]+R[2]*e[1]+U[2]*e[2])*k+(e[2]>0?.6:0)+jit(),life:.9,spin:Math.random()*6,belt:S.cls==='mg',len:cl?cl/2:undefined,w:cl?.0098:undefined});
 if(C.brass.length>10)C.brass.shift();
}
/* A pistol's case length, m; a revolver's from its cartridge (.38 Special 29.3 mm, .357 Magnum 33.0, .455 Webley 19.6,
   .38/200 19.7: as quoted, the cartridge drawings). */
const REV_CASE     ={sw10:.0293,sw686:.033,webley6:.0196,enfield2:.0197};
function caseOf(id     ){const W=window.CinderSim&&CinderSim.Simulation.weaponProfiles,w=W&&W[id];return REV_CASE[id]||w&&w.caseLen||.019;}
/* A revolver's empties out together: punched out by the ejector rod, or thrown by a Webley's extractor as it opens. */
function ejectCylinder(n     ){
 if(!C||!C.wf||!C.spec.cyl||n<=0)return;
 const S=C.spec,{O,F,R,U}=C.wf,cl=caseOf(S.cat||S.id);
 const p=frameAt(C.pv,S,[S.cyl.x0-.01,0,-S.sightH]);
 for(let k=0;k<Math.min(6,n);k++){const a=k*Math.PI/3,j=Math.cos(a)*.01,i=Math.sin(a)*.01;
  C.brass.push({x:p[0]+R[0]*j+U[0]*i,y:p[1]+R[1]*j+U[1]*i,z:p[2]+R[2]*j+U[2]*i,vx:-F[0]*.6+R[0]*(Math.random()-.5)*.6,vy:-F[1]*.6+R[1]*(Math.random()-.5)*.6,vz:-.5-Math.random()*.4,life:1.1,spin:Math.random()*6,len:cl/2,w:.0098});}
 while(C.brass.length>14)C.brass.shift();
}
function stepBrass(dt     ){
 for(const b of C.brass){
  b.vz-=9.81*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.life-=dt;b.spin+=dt*24;
  const g=sim.heightAt?sim.heightAt(b.x,b.y):0;
  if(b.z<g+.01){b.z=g+.01;b.vz*=-.3;b.vx*=.5;b.vy*=.5;}
 }
 C.brass=C.brass.filter((b     )=>b.life>0);
}

/* ---- what is drawn over his view ------------------------------------------------------------------------ */

const baseHud=POV.hud;
/* What his body does to his sight, for a man played or watched: hit, the edges go red; a blink is a blink. */
function bodyOverlay(ctx     ,W     ,H     ,c     ){
 if(!c)return;
 if(c.hurt>.02){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,'rgba(110,8,4,'+(.55*c.hurt).toFixed(3)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 if(c.blink>0){ctx.fillStyle='rgba(4,3,3,'+Math.min(.92,c.blink*14).toFixed(3)+')';ctx.fillRect(0,0,W,H);}
}
POV.hud=function(ctx     ,W     ,H     ){
 /* sat in his seat: his own few lines, not the vehicle view's panel and keys (they are the view's, not his) */
 if(RIDE&&POV.target===RIDE.v){rideHud(ctx,W,H);return;}
 if(!POV.control||!C||!man){if(POV.auto&&POV.ctrl)bodyOverlay(ctx,W,H,POV.ctrl);return baseHud.call(this,ctx,W,H);}
 const u=man,now=performance.now(),S=C.spec;
 /* Under fire the edges of his sight close in; hit, they go red. */
 const k=clamp(u.suppression||0,0,1);
 if(k>.02){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*(.55-.25*k),W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,4,4,'+(.78*k).toFixed(3)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 bodyOverlay(ctx,W,H,C);
 /* Through a telescope the eyepiece and what is round it are drawn by gl-world.js (the composite); here, only what is
    written over the view is kept out of the glass (POV.glass). */
 /* The crosshair, only if asked for and not in the sights: where the BORE points, not the middle. */
 if(crosshair&&C.adsT<.5&&POV.project){
  const e=C.cam,R=60,F=C.wf.F,M=C.muzzle;
  const p=POV.project(M[0]+F[0]*R,M[1]+F[1]*R,M[2]+F[2]*R);
  if(p){const gap=4+((C.rp||0)*600)+Math.hypot(C.swayY,C.swayP)*500;
   ctx.strokeStyle='rgba(240,240,240,.85)';ctx.lineWidth=1.3;ctx.beginPath();
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(p.x+dx*gap,p.y+dy*gap);ctx.lineTo(p.x+dx*(gap+7),p.y+dy*(gap+7));}
   ctx.stroke();ctx.fillStyle='rgba(240,240,240,.9)';ctx.fillRect(p.x-1,p.y-1,2,2);}
 }
 /* Marks on the men he has seen, only if asked for — and none inside the glass but one small one (glassMark). */
 if(marks){
  const gl=POV.glass;
  if(!(gl&&gl.dark))for(const id of u.seen||[]){const e=sim.entity(id);if(!e||e.x==null)continue;const p=POV.project(e.x,e.y,(sim.heightAt?sim.heightAt(e.x,e.y):0)+(e.posture==='prone'?.3:1));
   if(!p||inGlass(p,10))continue;ctx.strokeStyle='rgba(255,140,100,.7)';ctx.lineWidth=1;ctx.strokeRect(p.x-7,p.y-7,14,14);}
  glassMark(ctx,u);
 }
 if(compassOn)compass(ctx,W,C.cam.yaw);
 /* What he knows without looking: his weapon and what is in it, how he is lying, his breath. */
 const w=sim.ensureWeapon?sim.ensureWeapon(u):null;
 const mags=u.magazines?u.magazines.filter((m     )=>m.rounds>0):[];
 const fullMags=mags.filter((m     )=>m.rounds>=(m.size||30)*.9).length,partMags=mags.length-fullMags;
 const zero=(S.zeros||[S.zero])[C.zeroIdx]||S.zero;
 const recent=now-C.lastShot<2500||sim.time<(u.reloadUntil||0)||u.rounds<=Math.max(3,(w&&w.magazine||30)*.15)||u.stoppage;
 /* At the base (places.js) he has left his rifle in the rack: nothing to read off it. */
 const lines=u.routine&&u.routine.unarmed?[u.you?'Nothing in your hands':'Nothing in his hands: his rifle is in the rack',u.posture==='crouch'?'Kneeling':'Standing']:[
  (w&&w.name||u.weapon)+' · '+(C.fireMode==='auto'?'AUTO':'SEMI')+' · zero '+zero+' m'+(C.optic.kind==='scope'?' · '+(C.optic.def?C.optic.def.short+' ':'')+(+C.mag.toFixed(1))+'×'+(C.way==='full'?' · eye to the glass':''):'')+kitWords(u)+(C.bipod?' · RESTED':''),
  (u.stoppage?(u.stoppage.broken?'OUT OF ACTION':'STOPPAGE — clearing'):sim.time<(u.reloadUntil||0)?'RELOADING':(u.rounds>0?u.rounds+' in the '+(w&&w.revolver?'cylinder':(w&&w.magazine||30)>=100?'belt':'magazine'):'EMPTY'))+' · '+fullMags+' full'+(partMags?' + '+partMags+' part':''),
  (u.posture==='prone'?'Lying':u.posture==='crouch'?'Kneeling':'Standing')+(Math.abs(C.lean)>.3?(C.lean>0?' · leaning right':' · leaning left'):'')+(C.holding?' · holding his breath':C.breathDebt>.2?' · out of breath':'')+((C.armFat||0)>.6?' · arms tiring':'')+' · '+Math.round(sim.arousalBpm?sim.arousalBpm(u):(u.bpm||70))+' bpm'
 ];
 ctx.globalAlpha=recent||C.ads<.5?1:.55;
 ctx.font='bold 11px '+UIF;ctx.textAlign='right';
 /* (Same keys 7.295) how wide these lines are, so the help below keeps clear of them */
 let ammoW=0;for(const l of lines)ammoW=Math.max(ammoW,ctx.measureText(l).width);
 lines.forEach((l,i)=>{const y=H-58+i*15;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(l,W-15,y+1);ctx.fillStyle=i===1&&(u.rounds<=0||u.stoppage)?'#ff8a70':'#e9eef0';ctx.fillText(l,W-16,y);});
 ctx.globalAlpha=1;
 /* Breath: a thin bar under the middle while he holds it. */
 if(C.breath>.05||C.breathDebt>.05){const bw=120,left=Math.max(0,1-C.breath/4),g=POV.glass,x=g?16:W/2-bw/2,y=g?H-48:H*.62;ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x,y,bw,3);ctx.fillStyle=C.breathDebt>.2?'#e88':'#dfe8ea';ctx.fillRect(x,y,bw*(C.breath>0?left:1-C.breathDebt),3);}
 ctx.textAlign='left';ctx.font='11px '+UIF;
 /* (Word of command 7.380) whose the battle is, said where his name is: the switch on the map is out of sight here */
 const held     =sim.controlName?({watch:'WATCHING: his words are not orders',blue:'BLUE IS YOURS',red:'RED IS YOURS',both:'BLUE AND RED ARE YOURS'}       )[sim.controlName()]||'':'';
 const following=sim._wordFollow&&sim._wordFollow[u.squad]&&sim._wordFollow[u.squad].by===u.id;
 const name     =(u.you?'You · '+nameOf(u):nameOf(u)+' · '+(u.squad||''))+(following?' · section on him':'')+(held?' · '+held:'');
 const nameW=ctx.measureText(name).width;
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(name,17,H-26);ctx.fillStyle='#e9eef0';ctx.fillText(name,16,H-27);
 /* A word from the game: over the view, or above the glass when a telescope is up. */
 if(why&&now<whyUntil){const ny=POV.glass?28:H*.2,sp=(window       ).CinderKeys?(window       ).CinderKeys.clear(ctx.canvas,ny,W,H):{x0:0,x1:W},wx=(sp.x0+sp.x1)/2;ctx.font='bold 13px '+UIF;ctx.textAlign='center';const tw=ctx.measureText(why).width+24;ctx.fillStyle='rgba(18,26,30,.62)';ctx.fillRect(wx-tw/2,ny-16,tw,24);ctx.fillStyle='#fff';ctx.fillText(why,wx,ny);}
 const locked=document.pointerLockElement===canvas();
 /* What is in front of him to use, or the thing he is working and its own keys (the command room 7.9.6). */
 /* (Fill and lay 7.43.6) the walls near him and where his bag would go, under the words */
 if(!lent)drawWorks(ctx,u);
 const hint     =lent?(lent.hint?lent.hint():null):boardHint(u)||hintOf(u)||holdHint(u)||(bare(u)&&sim.place?hintHere(u):null);
 /* (Same keys 7.295) said the one way (keys.ts): what E does now as a cap and words, the state under it, the other keys
    under that, in the part of the view no panel covers. Without keys.ts (a test's partial page), the line as before. */
 const CK=(window       ).CinderKeys;
 if(hint){
  if(CK)CK.prompt(ctx,W,H,hint,{y:H*.62});
  else{ctx.font='bold 12px '+UIF;ctx.textAlign='center';const tw=ctx.measureText(hint).width+22;
   ctx.fillStyle='rgba(18,26,30,.62)';ctx.fillRect(W/2-tw/2,H*.62-15,tw,22);ctx.fillStyle='#f2c46b';ctx.fillText(hint,W/2,H*.62);}
 }
 /* (Edge to edge 7.299) the build menu while it is open: its rows down the left of the clear view, what E builds lit */
 if(build&&!lent&&CK&&CK.menu){const K=buildKinds();if(K)CK.menu(ctx,W,H,K.map(buildRow),K.findIndex((k     )=>k.type===build.type),{title:'BUILD · {TAB} put it away · {1 2 3 4 5} or {WHEEL} choose'});}
 /* The help: keys as caps, each row between his name and his rounds where it fits, else wrapped above them. (Edge to
    edge 7.299) Up to stay while / has pinned it, as well as for 9 s after he is taken and while the mouse is not his. */
 let rows     =null;
 const helpUp=helpPin||now<helpUntil||!locked,slash='{/} '+(helpPin?'put the keys away':'keep the keys up');
 if(lent&&lent.help)rows=lent.help().map((r     ,i     )=>(i||locked?'':'{CLICK} take the mouse · ')+r);
 else if(bare(u)&&helpUp&&!wheel)rows=[
  (locked?'':'{CLICK} take the mouse · ')+'{W A S D} walk · {SHIFT} run · {C} crouch · {Z} lie down · {L} climb over'+(sim.place?' · {V} over the shoulder':'')+' · {E} take, put down, use what you look at · {G} throw',
  '{TAB} build · {3} ear protection on/off · {SHIFT 3} down or in the pack · {F} let go · {ESC} the map · {- =} sensitivity · '+slash];
 else if(helpUp&&!wheel)rows=[
  (locked?'':'{CLICK} take the mouse · ')+'{W A S D} move · {SHIFT} run, sprint, hold breath · {LEFT} fire · {RIGHT} sights · {WHEEL} scope power · {PGUP PGDN} zero · {X} semi/auto · {B} rest/bipod',
  '{R} reload · {C} kneel · {Z} lie down · {Q E} lean · {E} take, put down, use what you look at · {TAB} build · {G} grenade, or throw what you hold · {1} pistol · {2} optic · {L} climb over (in a scope: the glass) · {H} crosshair · {M} marks · {O} compass · {- =} sensitivity',
  '{MIDDLE} or {`} held: orders · {T} on me · {Y} hold · {U} rapid fire there · {J} take it · {K} take cover · {N} back · {3} ears on/off · {SHIFT 3} down or in the pack · {F} let go · {ESC} the map · '+slash];
 if(rows){
  if(CK)CK.strip(ctx,W,H,rows,{bottom:H-14,left:16+nameW+10,right:W-16-ammoW-10,above:H-80});
  else{ctx.font='10px '+UIF;ctx.textAlign='center';ctx.fillStyle='rgba(230,236,238,.92)';rows.forEach((r     ,i     )=>ctx.fillText(String(r).replace(/[{}~]/g,''),W/2,H-42+i*14));}
 }
 /* (Word of command 7.380) what he said and who heard it, and the wheel over everything of his */
 drawWord(ctx,W,H,u);
 drawWheel(ctx,W,H);
};
/* Inside the glass (POV.glass, gl-world.js), with a margin in pixels. */
function inGlass(p     ,m     ){const g=POV.glass;return!!(g&&p&&Math.hypot(p.x-g.x,p.y-g.y)<g.r+(m||0));}
/* With marks asked for, inside the glass one small mark only: a thin open caret under the feet of the man he is aiming at
   or, failing that, the man he has seen nearest the middle of the picture — where the magnified picture has him, no box,
   no figures. */
function glassMark(ctx     ,u     ){
 const g=POV.glass;if(!g||!POV.ctrl||!POV.ctrl.scope)return;
 let best=null,bd=1e9;
 for(const id of u.seen||[]){const e=sim.entity(id);if(!e||e.x==null)continue;
  const z=sim.heightAt?sim.heightAt(e.x,e.y):0,p=POV.project(e.x,e.y,z);if(!p)continue;
  const M=g.mag||1,q={x:g.x+(p.x-g.x)*M,y:g.y+(p.y-g.y)*M};if(Math.hypot(q.x-g.x,q.y-g.y)>g.r*.92)continue;
  const d=(u.aimTarget===id?-1e6:0)+Math.hypot(q.x-g.x,q.y-g.y);if(d<bd){bd=d;best=q;}}
 if(!best)return;
 ctx.strokeStyle='rgba(255,170,120,.75)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(best.x-5,best.y+11);ctx.lineTo(best.x,best.y+6);ctx.lineTo(best.x+5,best.y+11);ctx.stroke();
}
POV.glassMark=glassMark;POV.inGlass=inGlass;
function compass(ctx     ,W     ,yaw     ){
 const w=Math.min(380,W*.36),x0=W/2-w/2,y=26,span=Math.PI*.8;
 ctx.fillStyle='rgba(18,26,30,.32)';ctx.fillRect(x0,y-9,w,20);
 ctx.strokeStyle='#dfe7ea';ctx.fillStyle='#dfe7ea';ctx.lineWidth=1;ctx.textAlign='center';ctx.font='10px Arial';
 const names     ={0:'E',90:'S',180:'W',270:'N',45:'SE',135:'SW',225:'NW',315:'NE'};
 for(let d=0;d<360;d+=15){const a=d*Math.PI/180,off=wrap(a-yaw);if(Math.abs(off)>span/2)continue;const x=W/2+off/(span/2)*w/2;
  ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x,y+(names[d]?1:5));ctx.stroke();if(names[d])ctx.fillText(names[d],x,y-1);}
 ctx.fillStyle='#f2c46b';ctx.beginPath();ctx.moveTo(W/2,y+11);ctx.lineTo(W/2-4,y+16);ctx.lineTo(W/2+4,y+16);ctx.fill();
}
window.CinderPOVControl={take,letGo,seedWatch,armed:()=>ARMED,active:()=>!!(POV.control&&man),man:()=>man,crosshair:()=>crosshair,tick,preview(id     ){preview=id||null;},previewing:()=>preview,
 /* The command room 7.9.6: things a man can use at a place ({hint(u,C), use(u,C)}), and his hands lent to one of them */
 onUse(dev     ){if(dev&&!USES.includes(dev))USES.push(dev);},lend,lent:()=>lent,wheelOpen:()=>!!wheel,riding:()=>RIDE?RIDE.u:null,note,
 /* (The range) keys, the line over the view and the weapon's frame lent to another piece (KEYH, HINTH, FRAMEH above);
    (Ear kit 7.284) `first`: asked before the others (a piece that answers only for what it alone knows) */
 onKey(f     ,first      ){if(f&&!KEYH.includes(f)){if(first)KEYH.unshift(f);else KEYH.push(f);}},onHint(f     ,first      ){if(f&&!HINTH.includes(f)){if(first)HINTH.unshift(f);else HINTH.push(f);}},onFrame(f     ){if(f&&!FRAMEH.includes(f))FRAMEH.push(f);},
 lookRay(){if(!C||!C.cam)return null;const e     =C.cam,cp=Math.cos(e.pitch);return{eye:{x:e.x,y:e.y,z:e.z},dir:{x:Math.cos(e.yaw)*cp,y:Math.sin(e.yaw)*cp,z:Math.sin(e.pitch)}};},
 /* How he looks through a telescope (Round the glass 7.37.12): the way for an optic at a power, the next one L gives,
    and setting it by the optic's id, as L does (tests, the gallery). */
 wayOf,nextWay,setWay,
 /* His body's figures as the hands use them (Living 2 FPS), for tests. */
 body:{pistolReach,eyeH,holdLoad,pistolRecoil},
 /* The held keys and buttons, and mouse movement, for tests and for other inputs (a pad) to drive. */
 input:{keys,mouse,look(dx     ,dy     ){mouse.dx+=dx;mouse.dy+=dy;}},state:()=>C};
})();
