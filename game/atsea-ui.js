/* GENERATED from src/atsea-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* AT SEA in the page (Open water, piece 1): the card, the sea's own numbers, the camera on the water.

   THE CHOICE   PLAY → Open water opens a small card: the wind (Beaufort's force), how long it has blown, a swell from
                far off or none, the hour. It launches the sandbox's empty field with S.settings.atSea (atsea.ts makes it
                open ocean and the sea is raised from the wind by waves.ts); the sandbox's editor is put away, it runs,
                and the free camera is put a few metres over the water looking across the waves.
   THE STRIP    A quiet line at the top left: the wind, the sea the battle has (its significant height, its peak
                period, the length and speed of its peak waves, what limits it), and the swell; folded with the rest of
                the interface.

   Reads sim.atSea and the sea's waves; writes nothing into the battle but what launchOperation and the free camera do. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function'||!window.CinderSim||!CinderSim.Simulation.atSea)return;
const S=CinderSim.Simulation,AS=S.atSea;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const live=()=>{try{return window.sim&&sim.atSea?sim:null;}catch(e){return null;}};

const css=document.createElement('style');
css.textContent=`
body.atsea-on #sandboxLab{display:none!important}
#seaPick{position:fixed;inset:0;z-index:2000;display:none;align-items:center;justify-content:center;background:#141a1c99}
#seaPick.on{display:flex}
#seaPick .cp{width:min(500px,calc(100vw - 32px));background:var(--ui-panel,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;
 box-shadow:var(--ui-shadow);padding:14px 16px;color:var(--ui-ink,#2f3f45);font:12px/1.45 var(--ui-font,system-ui)}
#seaPick h2{margin:0 0 2px;font:600 13px/1.3 var(--ui-font);letter-spacing:.12em}
#seaPick p{margin:4px 0 10px;color:var(--ui-ink-2,#4d626b)}
#seaPick h3{margin:10px 0 4px;font:600 9.5px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#seaPick .cp-row{display:flex;gap:4px;flex-wrap:wrap}
#seaPick button{font:600 9.5px/1 var(--ui-font);letter-spacing:.05em;padding:6px 8px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);
 background:var(--ui-panel-solid,#fff);color:var(--ui-ink,#2f3f45);cursor:pointer}
#seaPick button.on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#seaPick .cp-go{display:flex;gap:6px;justify-content:flex-end;margin-top:12px}
#seaPick .cp-go button{font-size:10px;padding:7px 12px}
#seaPick .cp-est{margin-top:8px;font:10.5px/1.4 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#seaStrip{position:fixed;left:14px;top:58px;z-index:37;display:none;max-width:min(560px,calc(100vw - 28px));background:#0e1416b0;color:#e6eef0;
 border-radius:5px;padding:5px 9px;font:10.5px/1.45 var(--ui-mono,monospace);pointer-events:none}
#seaStrip.on{display:block}
#seaStrip b{font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.12em;color:#9fd0d8;margin-right:6px}
`;
document.head.append(css);

/* ---- the choice ------------------------------------------------------------------------------------------------ */

const WINDS=[{f:2,label:'Force 2',title:'A light breeze: small wavelets.'},{f:4,label:'Force 4',title:'A moderate breeze: small waves, fairly frequent white horses.'},
 {f:6,label:'Force 6',title:'A strong breeze: large waves begin to form, white foam crests everywhere.'},{f:8,label:'Force 8',title:'A gale: moderately high waves of greater length, foam blown in streaks.'},
 {f:10,label:'Force 10',title:'A storm: very high waves with long overhanging crests; the sea white.'}];
const SPELLS=[{h:3,label:'3 hours'},{h:12,label:'12 hours'},{h:48,label:'2 days'}];
const SWELLS=[{k:'none',label:'None'},{k:'long',label:'A long swell',title:'Two metres at twelve seconds from the west-south-west: a storm far off.'},
 {k:'heavy',label:'A heavy swell',title:'Four metres at fourteen seconds.'}];
const HOURS=[{k:'day',label:'Day'},{k:'dusk',label:'Dusk'},{k:'night',label:'Night'}];
/* (piece 2) ships on it, each the battle's (hull.ts): put round the middle, steaming at their service speed, the first into
   the sea, the others on other headings so the same sea is seen meeting each from another side */
const FLEETS=[{k:'none',label:'None',ships:[]},
 {k:'freighter',label:'A freighter',title:'A laden general cargo ship of 112 m, 10,400 t, at 13.5 knots into the sea.',ships:[{cls:'freighter',cargoT:7000,off:[0,0],rel:0}]},
 {k:'convoy',label:'A convoy',title:'A freighter, a tanker and a ro-ro in line ahead, a destroyer on the bow.',
  ships:[{cls:'freighter',cargoT:7000,off:[0,0],rel:0,speed:11},{cls:'tanker',cargoT:5000,off:[-420,0],rel:0,speed:11},{cls:'roro',cargoT:5000,off:[-860,0],rel:0,speed:11},{cls:'destroyer',off:[300,-450],rel:0,speed:14}]},
 {k:'carrier',label:'A carrier',title:'A fleet carrier of 250 m and 36,500 t, her flight deck 11 m over her hangar deck, a destroyer on her bow.',
  ships:[{cls:'carrier',off:[0,0],rel:0,speed:20,jets:6},{cls:'destroyer',off:[600,-450],rel:0,speed:20}]},
 {k:'landing',label:'Transports',title:'Two attack transports with their landing craft in davits, and a destroyer ahead of them.',
  ships:[{cls:'transport',off:[0,0],rel:30,speed:14},{cls:'transport',off:[-520,260],rel:30,speed:14},{cls:'destroyer',off:[650,0],rel:30,speed:14}]},
 {k:'battle',label:'A battleship',title:'A fast battleship of 250 m and 54,500 t with a destroyer, on a course across the sea.',
  ships:[{cls:'battleship',off:[0,0],rel:90,speed:20},{cls:'destroyer',off:[-200,500],rel:90,speed:20}]},
 /* (Big guns) two sides: hers and the enemy's, each a battleship and a destroyer, the enemy 17 km off her starboard bow
    on a course that closes slowly; each fights by its own gunnery (gunnery.ts) */
 {k:'action',label:'A gunnery action',title:'A battleship and a destroyer against an enemy battleship and destroyer 17 km off her starboard bow, closing: the guns laid by their crews, the director’s plot and the spotter’s bracket.',
  ships:[{cls:'battleship',off:[0,0],rel:0,speed:20,team:0},{cls:'destroyer',off:[-700,-1600],rel:0,speed:20,team:0},
   {cls:'battleship',off:[6000,16000],rel:-15,speed:20,team:1},{cls:'destroyer',off:[4500,17600],rel:-15,speed:20,team:1}]}];
const pick     ={wind:WINDS[2],spell:SPELLS[1],swell:SWELLS[0],hour:HOURS[0],fleet:FLEETS[1]};
const scr=el('div');scr.id='seaPick';
const est=el('div','cp-est');
{
 const box=el('div','cp');
 box.append(el('h2',null,'OPEN WATER'),el('p',null,'A square kilometre of open ocean, its sea raised by the wind you choose over the time you choose, '+
  'the same sea the battle has wherever there is sea: every wave running at the speed its length gives it, its water going round, '+
  'crests sharper than troughs, white where they break. Fly over it with the free camera (W A S D, the mouse, Q E up and down).'));
 const row=(title     ,list     ,key     ,lab      )=>{box.append(el('h3',null,title));const r=el('div','cp-row');r.dataset.key=key;
  for(const o of list){const b=el('button',null,o.label);if(o.title)b.title=o.title;b.onclick=()=>{pick[key]=o;paint();};b._o=o;r.append(b);}box.append(r);};
 row('THE WIND',WINDS,'wind');row('IT HAS BLOWN FOR',SPELLS,'spell');row('A SWELL FROM FAR OFF',SWELLS,'swell');row('THE HOUR',HOURS,'hour');row('SHIPS',FLEETS,'fleet');
 box.append(est);
 const go=el('div','cp-go'),bClose=el('button',null,'CLOSE'),bGo=el('button','on','TO SEA →');
 bClose.onclick=close;bGo.onclick=launch;
 go.append(bClose,bGo);box.append(go);
 scr.append(box);
 scr.onclick=(e     )=>{if(e.target===scr)close();};
}
document.body.append(scr);
addEventListener('keydown',e=>{if(e.key==='Escape'&&scr.classList.contains('on')){e.preventDefault();close();}});
/* the sea the choice will raise, from the same law the battle uses (waves.ts windSea) */
function seaOf(){const W=window.CinderWaves;if(!W)return null;return W.windSea(AS.BEAUFORT[pick.wind.f],500,pick.spell.h);}
function paint(){
 for(const r of scr.querySelectorAll('.cp-row'))for(const b of r.children)b.classList.toggle('on',b._o===pick[r.dataset.key]);
 const s=seaOf();
 est.textContent=s?'The wind sea: significant height '+s.Hs.toFixed(1)+' m, peak period '+s.Tp.toFixed(1)+' s ('+(s.by==='full'?'as high as this wind can raise it':s.by==='duration'?'still growing: the wind has not blown long enough':'held by the fetch')+').':'';
}
function open(){paint();scr.classList.add('on');}
function close(){scr.classList.remove('on');}
function launch(){go({force:pick.wind.f,hours:pick.spell.h,swell:pick.swell.k,hour:pick.hour.k,fleet:pick.fleet.k});}
/* the ships of a choice, placed about the middle of a sea of size m, the first heading into the sea (from: where it comes
   from, compass degrees), each turned rel degrees from that and offset [ahead, to starboard] metres in its frame */
function shipsOf(key     ,from     ,size     ){
 const F=FLEETS.find(f=>f.k===key);if(!F)return[];
 const hd=((from%360)+360)%360,a=(hd-90)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return F.ships.map((o     )=>({cls:o.cls,cargoT:o.cargoT,speed:o.speed,team:o.team||0,jets:o.jets||0,heading:(hd+(o.rel||0))%360,
  x:size/2+c*o.off[0]-s*o.off[1],y:size/2+s*o.off[0]+c*o.off[1]}));
}
/* a sea by its numbers: {force, hours, swell, hour, seed, from, size, fleet} (the card's launch, and the gallery's) */
function go(o     ){
 close();
 const seed=o.seed||(typeof freshSeed==='function'?freshSeed():1),from=o.from!=null?o.from:247.5,fleet=o.fleet||'none',size=o.size||(fleet==='none'?1000:3000);
 launchOperation(seed,true,{mode:'sandbox',environment:'barren',weather:'CLEAR',timeOfDay:o.hour||'day',squads:2,mapSize:240,drones:0,atlas:false,season:'summer',
  atSea:{force:o.force!=null?o.force:6,hours:o.hours||24,swell:o.swell||'none',from,size,ships:shipsOf(fleet,from,size)}});
 try{labPlacing=false;}catch(e){}
 try{paused=false;}catch(e){}
 const op=document.getElementById('ccOpfor');if(op)op.classList.add('hidden');
 setTimeout(look,60);
}
/* the camera a few metres over the water in the middle, looking across the waves as they come */
function look(){
 const s=live();if(!s||!window.CinderFreeCam)return;
 try{
  if(!CinderFreeCam.active())CinderFreeCam.enter();
  const F=CinderFreeCam.state,w=s.wind||{x:1,y:0};
  const v=(s.vehicles||[]).find((q     )=>q.ship&&q.hull);
  if(v){
   /* off her bow on the quarter the sea comes from, a little over her deck, looking at her */
   const L=v.hull.H.L,a=v.angle||0,ox=Math.cos(a)*.55-Math.sin(a)*.75,oy=Math.sin(a)*.55+Math.cos(a)*.75;
   F.x=v.x+ox*L;F.y=v.y+oy*L;F.z=Math.max(12,L*.12);F.yaw=Math.atan2(v.y-F.y,v.x-F.x);F.pitch=-.12;
  }else{F.x=s.map.w/2;F.y=s.map.h/2;F.z=7;F.yaw=Math.atan2(-(w.y||0),-(w.x||1));F.pitch=-.1;}
  F.vx=F.vy=F.vz=0;
  helm.view='free';
 }catch(e){}
}

/* ---- the strip ----------------------------------------------------------------------------------------------------- */

const strip=el('div');strip.id='seaStrip';document.body.append(strip);
const compass=(d     )=>['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(((d%360)+360)%360/22.5)%16];
function stripPaint(){
 const s=live();
 document.body.classList.toggle('atsea-on',!!s);
 strip.classList.toggle('on',!!s);
 if(!s)return;
 const A=s.atSea,b=s.waterBodies&&s.waterBodies[0],sea=b&&b.waves,W=window.CinderWaves;
 strip.textContent='';
 strip.append(el('b',null,'AT SEA'));
 let t='Force '+A.force+' from the '+compass(A.from)+', '+A.ms.toFixed(1)+' m/s, blowing '+A.hours+' h';
 if(sea&&W){
  const wp=2*Math.PI/Math.max(.5,sea.Tp),k=W.k(wp,Infinity),L=2*Math.PI/k;
  t+=' · the sea: significant height '+sea.Hs.toFixed(1)+' m, peak period '+sea.Tp.toFixed(1)+' s, its waves '+Math.round(L)+' m long running at '+(wp/k).toFixed(1)+' m/s ('+sea.n+' waves summed)';
 }else t+=' · the sea is being raised';
 if(A.swell&&A.swell!=='none')t+=' · and '+(A.swell==='heavy'?'a heavy':'a long')+' swell';
 strip.append(document.createTextNode(t));
 /* (piece 2) each ship: her speed through the water, her heading, and how she is rolling and pitching now */
 for(const v of (s.vehicles||[]).filter((q     )=>q.ship&&q.hull)){
  const b=v._ch,R=b&&b.R,u=b?(R[0]*b.vx+R[3]*b.vy)/(1852/3600):0,d=(x     )=>(x*180/Math.PI).toFixed(1);
  const hdg=Math.round(((((v.angle||0)*180/Math.PI+90)%360)+360)%360);
  const line=document.createElement('div');
  line.textContent=(v.hull.C.name)+': '+u.toFixed(1)+' kn, heading '+hdg+'°, roll '+d(v.roll||0)+'°, pitch '+d(v.pitch||0)+'°, GM '+v.hull.GM.toFixed(2)+' m';
  strip.append(line);
 }
}
setInterval(stripPaint,500);

/* ---- (Afloat) aboard: her bridge, astern, the free camera, and her helm in your hands ---------------------------------
   A panel at the bottom: each ship by name, and for the one chosen FROM THE BRIDGE (pov.js's commander's eye: hull.ts's
   bridge wing, carried with her), ASTERN (a boom as long as she is), FREE CAMERA, and TAKE THE HELM. At the helm: A and D
   put the wheel over (the order moves 15 degrees a second; her steering gear follows at its own 2.5), X brings it
   amidships, W and S ring the telegraph up and down (the engine room takes up load at its own rate, hull.ts), F lets go
   (her helmsman steadies her on the course she is on). */
const hp=document.createElement('style');
hp.textContent=`#seaHelm{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:38;display:none;background:#0e1416d0;color:#e6eef0;
 border-radius:6px;padding:6px 10px;font:10.5px/1.5 var(--ui-mono,monospace);max-width:calc(100vw - 28px)}
#seaHelm.on{display:block}
#seaHelm .row{display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin:2px 0}
#seaHelm button{font:600 9px/1 var(--ui-font,system-ui);letter-spacing:.05em;padding:5px 7px;border-radius:4px;border:1px solid #5b6a70;background:#1c2427;color:#e6eef0;cursor:pointer}
#seaHelm button.on{background:#5c7d52;border-color:#5c7d52}
#seaHelm .bar{display:inline-block;width:140px;height:8px;background:#26313a;border-radius:3px;position:relative;vertical-align:middle;margin:0 4px}
#seaHelm .bar i{position:absolute;top:0;bottom:0;width:3px;background:#e8c36a}
#seaHelm .bar b{position:absolute;top:0;bottom:0;width:2px;background:#9fd0d8}`;
document.head.append(hp);
const helm     ={on:false,ship:null,sel:0,a:false,d:false,t:0};
const hb=el('div');hb.id='seaHelm';document.body.append(hb);
const shipsOn=()=>{const s=live();return s?(s.vehicles||[]).filter((q     )=>q.ship&&q.hull&&q.helm&&!q.editorRemoved):[];};
const HUm=()=>CinderSim.Simulation.hullModel;
function view(v     ,mode     ){
 try{
  if(mode==='fall'){fallOfShot(v);helm.view='fall';return;}
  if(mode==='free'){if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit&&CinderPOV.exit();if(window.CinderFreeCam&&!CinderFreeCam.active())CinderFreeCam.enter();helm.view='free';return;}
  if(window.CinderFreeCam&&CinderFreeCam.active())CinderFreeCam.exit();
  if(window.CinderPOV)CinderPOV.enter(v);
  if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.target===v)CinderGL.pov.mode=mode;
  helm.view=mode;
 }catch(e){}
}
/* (Big guns) THE FALL OF SHOT: the free camera 700 m from her target on the line from her, 45 m up, looking at the
   target, so her salvos are seen coming down about it (the drawing reaches 2.6 km; the enemy is far beyond her bridge's) */
function fallOfShot(v     ){
 const B=v&&v.battery,s=live(),t=B&&B.target!=null&&s?s.vehicles.find((q     )=>q.id===B.target):null;
 if(!t||!window.CinderFreeCam)return;
 if(window.CinderPOV&&CinderPOV.active&&CinderPOV.active())CinderPOV.exit&&CinderPOV.exit();
 if(!CinderFreeCam.active())CinderFreeCam.enter();
 const F=CinderFreeCam.state,dx=v.x-t.x,dy=v.y-t.y,L=Math.hypot(dx,dy)||1,ox=dx/L,oy=dy/L,sx=-oy,sy=ox;
 F.x=t.x+ox*700+sx*260;F.y=t.y+oy*700+sy*260;F.z=45;F.yaw=Math.atan2(t.y-F.y,t.x-F.x);F.pitch=Math.atan2(-35,Math.hypot(t.x-F.x,t.y-F.y));F.vx=F.vy=F.vz=0;
}
/* the telegraph's place nearest what her engine gives now */
function telegraphNow(v     ){
 const T=HUm().TELEGRAPH,mcr=v.hull.C.mcr,ps=(v.helm.astern?-v.helm.power:v.helm.power)/mcr;
 let best=3,bd=9;for(let k=0;k<T.length;k++){const d=Math.abs(T[k]-ps);if(d<bd){bd=d;best=k;}}return best-3;
}
function takeHelm(v     ){
 if(!v)return;
 if(helm.on&&helm.ship!==v)letGo();
 helm.on=true;helm.ship=v;v.helm.hand=v.helm.rudder;if(v.helm.telegraph==null)v.helm.telegraph=telegraphNow(v);
 view(v,'commander');paintHelm();
}
function letGo(){
 const v     =helm.ship;
 if(v&&v.helm){v.helm.hand=null;v.helm.course=v.angle||0;v.helm.why='steadied on her course';}
 helm.on=false;helm.ship=null;paintHelm();
}
/* (Same keys 7.295) whether F takes this ship's helm: one the board offers, with the eye on her */
const canHelm=(t     )=>!!(t&&t.ship&&t.helm&&shipsOn().includes(t));
addEventListener('keydown',(e     )=>{
 if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;
 /* (Same keys 7.295) the air viewer full screen over the battle: the keys are its own (keys.ts) */
 if((window       ).CinderKeys&&(window       ).CinderKeys.covered())return;
 /* (Same keys 7.295) F takes her helm with the eye on her, as F takes a man or a wheel; F again lets it go. Until now F
    only let go, and taking was the board's button. On the map F stays the map's. */
 if(!helm.on||!helm.ship){
  if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   const t=window.CinderGL&&CinderGL.pov?CinderGL.pov.target:null;
   if(canHelm(t)){e.preventDefault();e.stopImmediatePropagation();takeHelm(t);}
  }
  return;
 }
 const H=helm.ship.helm,k=e.code;let used=true;
 if(k==='KeyA')helm.a=true;else if(k==='KeyD')helm.d=true;
 else if(k==='KeyX')H.hand=0;
 else if(k==='KeyW'&&!e.repeat)H.telegraph=Math.min(4,(H.telegraph||0)+1);
 else if(k==='KeyS'&&!e.repeat)H.telegraph=Math.max(-3,(H.telegraph||0)-1);
 else if(k==='KeyF'&&!e.repeat)letGo();
 else used=false;
 if(used){e.preventDefault();e.stopImmediatePropagation();}
},true);
addEventListener('keyup',e=>{if(e.code==='KeyA')helm.a=false;else if(e.code==='KeyD')helm.d=false;},true);
/* the wheel while A or D is held, 15 degrees a second of order, to its stops */
setInterval(()=>{
 const now=performance.now(),dt=Math.min(.2,(now-(helm.t||now))/1000);helm.t=now;
 if(!helm.on||!helm.ship||!helm.ship.helm)return;
 const H=helm.ship.helm,mx=HUm().rudder.max,turn=(helm.d?1:0)-(helm.a?1:0);
 if(turn)H.hand=Math.max(-mx,Math.min(mx,(H.hand||0)+turn*15*Math.PI/180*dt));
},50);
let helmKey='';const hbLine=el('div'),gunLine=el('div'),floodLine=el('div'),deckLine=el('div');
function paintHelm(){
 const S=shipsOn(),s=live();
 hb.classList.toggle('on',!!s&&S.length>0);
 if(!s||!S.length){hb.textContent='';helmKey='';return;}
 if(helm.sel>=S.length)helm.sel=0;
 const v=helm.on&&helm.ship?helm.ship:S[helm.sel],b=v._ch,R=b&&b.R,H=v.helm,d=(x     )=>(x*180/Math.PI);
 /* the buttons only when what they offer changes (a click on a button being replaced is lost); the readout each time */
 const key=S.map((q     )=>q.id).join(',')+'|'+v.id+'|'+helm.view+'|'+helm.on;
 if(key===helmKey){paintLine(v,b,R,H,d);return;}
 helmKey=key;
 hb.textContent='';
 const r1=el('div','row');
 for(const [i,q] of S.entries()){const bt=el('button',q===v?'on':null,(q.shipName||q.hull.C.name).toUpperCase());bt.onclick=()=>{if(helm.on)takeHelm(q);else{helm.sel=i;view(q,helm.view==='chase'?'chase':'commander');}paintHelm();};r1.append(bt);}
 hb.append(r1);
 const r2=el('div','row');
 const mk=(t     ,on     ,fn     ,title     )=>{const bt=el('button',on?'on':null,t);bt.onclick=()=>{fn();paintHelm();};if(title)bt.title=title;r2.append(bt);};
 mk('FROM THE BRIDGE',helm.view==='commander',()=>view(v,'commander'),'Stand on her bridge wing, looking ahead over her bow.');
 mk('ASTERN',helm.view==='chase',()=>view(v,'chase'),'Follow her from astern.');
 mk('FREE CAMERA',helm.view==='free',()=>view(v,'free'),'Fly about: W A S D, the mouse, Q E.');
 if(v.battery){
  mk('THE FALL OF SHOT',helm.view==='fall',()=>view(v,'fall'),'A camera 700 m from her target, where her salvos come down.');
  mk(v.battery.hold?'OPEN FIRE':'HOLD FIRE',!!v.battery.hold,()=>{v.battery.hold=!v.battery.hold;helmKey='';},'Her gunnery officer holds his salvos, or fires them.');
 }
 /* (Holed) a contact charge on her side, as a torpedo's warhead or a mine would put there (the battle's hull-charge rule,
    craft.js: a 300 kg charge on her starboard side amidships, under her waterline) */
 /* (Flight deck) her catapult officer launches the next jet on her deck */
 if(s0Deck(v))mk('LAUNCH',false,()=>{const s=live();if(s&&s.launchFromDeck)s.launchFromDeck(v);},'The deck crew spot the next jet on a free catapult; it runs up and is thrown off her bow.');
 /* (Recovery) her jets in the air called down to her deck */
 if(s0Deck(v))mk('RECOVER',false,()=>{const s=live();if(s&&s.recoverJets)s.recoverJets(v);},'Her jets in the air are called down one by one, round her pattern, past her landing signal officer and onto her wires.');
 mk('A CHARGE ON HER SIDE',false,()=>{const s=live();if(s&&s.chargeOnHull)s.chargeOnHull(v,300,0.05,1,Math.min(4,(v.hull&&v.hull.T||6)*0.55));},'300 kg against her starboard side under her waterline: see her flood, list and her men fight it.');
 if(helm.on)mk('LET GO (F)',true,letGo,'Her helmsman steadies her on the course she is on.');
 else mk('TAKE THE HELM (F)',false,()=>takeHelm(v),'F, or this: A D the wheel, X amidships, W S the telegraph, F again to let go.');
 hb.append(r2,hbLine,gunLine,floodLine,deckLine);
 paintLine(v,b,R,H,d);
}
function paintLine(v     ,b     ,R     ,H     ,d     ){
 if(!R){hbLine.textContent='';return;}
 const u=(R[0]*b.vx+R[3]*b.vy)/(1852/3600),hdg=Math.round((((d(v.angle||0)+90)%360)+360)%360),rot=d(b.wz)*60;
 const tg=H.telegraph!=null?HUm().TELEGRAPH_NAMES[Math.max(0,Math.min(7,Math.round(H.telegraph)+3))]:'AS RUNG';
 hbLine.textContent=tg+' · '+(H.astern?'astern ':'')+(H.power/1e6).toFixed(1)+' MW · '+u.toFixed(1)+' kn · heading '+hdg+'° · turning '+rot.toFixed(0)+'°/min · roll '+d(v.roll||0).toFixed(1)+'° pitch '+d(v.pitch||0).toFixed(1)+'° · ';
 const bar=el('span','bar'),mx=HUm().rudder.max,pos=(x     )=>(50+50*x/mx).toFixed(1)+'%';
 const ord=el('b');ord.style.left=pos(H.order||0);const rud=el('i');rud.style.left=pos(H.rudder||0);bar.append(ord,rud);
 hbLine.append(document.createTextNode('rudder '),bar,document.createTextNode(d(H.rudder||0).toFixed(0)+'°'+(helm.on?' (yours)':'')));
 paintGuns(v);paintFlood(v);paintDeck(v);
}
/* (Flight deck) a carrier's flight deck: her jets on it and aloft, what each is doing, the wind over her deck */
const s0Deck=(v     )=>{const S=CinderSim.Simulation.deckModel;return !!(S&&S.deckOf&&S.deckOf(v));};
function paintDeck(v     ){
 const S=CinderSim.Simulation.deckModel,s=live();
 if(!S||!s||!s0Deck(v)){deckLine.textContent='';return;}
 const A=(s.aircraft||[]).filter((p     )=>p.carrier===v.id),J=A.filter((p     )=>!p.gone),on=J.filter((p     )=>p.fm&&p.fm.gnd&&p.fm.dk);
 const busy=J.filter((p     )=>p.deck&&/spot|run|cat/.test(p.deck.phase)).map((p     )=>p.callsign+' '+({spot:'to the catapult',run:'running up',cat:'on the stroke'}       )[p.deck.phase]);
 /* (Recovery) who is coming aboard: in her pattern, and who of them is in the groove; how many are aboard, round again
    off her deck (bolters), waved off. (A jet lost is gone: counted from all of hers, not those still about) */
 const pat=J.filter((p     )=>p.deck&&p.deck.phase==='pattern'),grv=pat.filter((p     )=>{const P=S.patternOf&&S.patternOf(v,p);return P&&p.deck.k>=P.kGroove;});
 const sum=(k     )=>A.reduce((n     ,p     )=>n+(p.deck?p.deck[k]||0:0),0),tr=sum('traps'),bo=sum('bolters'),wo=sum('waveoffs'),lost=A.filter((p     )=>p.crashed).length;
 const rec=(pat.length?' · in her pattern '+pat.length+(grv.length?' ('+grv.map((p     )=>p.callsign).join(', ')+' in the groove)':''):'')+(tr||bo||wo?' · aboard '+tr+(bo?' · bolters '+bo:'')+(wo?' · waved off '+wo:''):'');
 deckLine.textContent='FLIGHT DECK: '+on.length+' on deck · '+(J.length-on.length)+' aloft · wind over the deck '+Math.round(S.windOverDeck(s,v)/0.5144)+' kn'+(busy.length?' · '+busy.join(', '):'')+rec+(lost?' · lost '+lost:'');
}
/* (Holed) her flooding as her damage control has it: the water in her, her list and trim, her open holes, her pumps,
   her counter-flooding, the power her engine rooms still give */
function paintFlood(v     ){
 const F=v.flood,d=(x     )=>x*180/Math.PI;
 if(!F||!F.holes.length){floodLine.textContent='';return;}
 const open=F.holes.filter((h     )=>!h.valve&&h.A-h.made>1e-3),valves=F.holes.filter((h     )=>h.valve&&h.open).length,wet=F.comps.filter((c     )=>c.V>1).length;
 let t='FLOODING: '+Math.round(F.water*1.025).toLocaleString()+' t in '+wet+' compartment'+(wet===1?'':'s')+' · list '+Math.abs(d(F.list)).toFixed(1)+'° · trim '+Math.abs(F.trim).toFixed(1)+' m · holes open '+open.length+(open.length?' ('+open.reduce((a     ,h     )=>a+h.A-h.made,0).toFixed(1)+' m²)':'')+' · pumps '+F.pumping.toFixed(2)+' m³/s · power '+Math.round(F.power*100)+'%';
 if(valves)t+=' · counter-flooding '+valves;
 if(F.abandonAt!=null)t+=' · ABANDON SHIP';
 floodLine.textContent=t;
}
/* (Big guns) her gunnery as her director has it: the target, the plot's range, course and speed (what her men believe,
   not the truth), the spotter's last call and his correction, her salvos, her hits, her turrets in action */
function paintGuns(v     ){
 const B=v.battery,s=live();
 if(!B){gunLine.textContent='';return;}
 const t=B.target!=null&&s?s.vehicles.find((q     )=>q.id===B.target):null,P=B.plot,Sp=B.spot,d=(x     )=>x*180/Math.PI;
 const inA=B.mounts.filter((m     )=>!m.out).length,hits=t&&t.holes?t.holes.filter((h     )=>h.by===v.id&&h.outcome!=='glanced').length:0;
 let txt='GUNS ('+(B.control==='local'?'local control':'director')+'): ';
 if(B.hold)txt+='holding fire · ';
 if(!t)txt+='no enemy in sight';
 else{
  txt+=(t.shipName||t.hull.C.name)+(B.seen?'':' (lost to sight)');
  if(P&&P.R)txt+=' · range '+(P.R/1000).toFixed(1)+' km · plotted '+Math.round(((d(P.course||0)+90)%360+360)%360)+'° at '+((P.speed||0)/(1852/3600)).toFixed(0)+' kn';
  if(Sp&&Sp.call)txt+=' · '+Sp.call+' · '+(Sp.off>=0?'up ':'down ')+Math.abs(Math.round(Sp.off))+' m'+(Sp.state==='effect'?' · firing for effect':'');
  if(B.why)txt+=' · '+B.why;
 }
 /* (Broadside) the last salvo's power: each shell's energy at the muzzle and the salvo's, each gun's kick, and what it does
    to her guns: their recoiling parts sent back their stroke and run out again (gunnery.ts B.power) */
 const PW=B.power;
 if(PW&&PW.n)txt+=' · last salvo '+PW.n+' gun'+(PW.n>1?'s':'')+': '+(PW.e1/1e6).toFixed(0)+' MJ a shell, '+(PW.E>=1e9?(PW.E/1e9).toFixed(2)+' GJ':(PW.E/1e6).toFixed(0)+' MJ')+' the salvo; a kick of '+(PW.j1/1e6).toFixed(2)+' MN s a gun, its barrel back '+PW.s.toFixed(1)+' m in '+PW.T.toFixed(2)+' s';
 txt+=' · salvos '+B.salvo+' · hits '+hits+' · turrets '+inA+'/'+B.mounts.length+(v.holes&&v.holes.length?' · she is hit '+v.holes.filter((h     )=>h.outcome!=='glanced').length:'');
 gunLine.textContent=txt;
}
setInterval(paintHelm,250);

window.CinderAtSeaUI={open,close,look,go,takeHelm,letGo,view,canHelm,helmOn:()=>!!helm.on};
})();
