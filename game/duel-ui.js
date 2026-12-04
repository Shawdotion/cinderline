/* GENERATED from src/duel-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Melee Duel (Hands 6.4.1): the duel yard as a mode of its own. Browser only; composition only.

   One screen to set a fight up, quickly or to the last detail: MATCHUPS, fights worth watching that start at a click;
   and THE FIGHT, every field of the yard (duel-yard.js: each man's side, body, skill, weapon and nerve; one man a side,
   or as many as eight, each his own, Duel 6.4.3: + ADD and × on each side), the
   arena (duel-arenas.js: a yard, a living room, a hallway, a field, the combatives pit, an alley), the ground, the
   light, the seed and the slow motion.

   While it runs, a bar along the bottom:
   - SLOW MOTION at any moment (1, ½, ¼, ⅒: sim.timeScale, which game.js's frame clock reads; the battle steps the same
     steps at any speed, only the picture is slower), and SLOW ON BLOWS: the clock drops to an eighth for the last
     third of a second before every blow the contact engine has planned, and comes back after it.
   - HIGHLIGHTS: the blows that killed, snapped, stuck or landed hard, the falls and the bites, read from the melee log
     (melee-log.js), each with REPLAY. A battle is the same battle from the same seed and settings to the bit (the proof
     set says so, page and headless alike), so a replay is not a recording: it builds the fight again, runs it unseen to
     a second and a half before the moment, and plays that in slow motion. BACK TO LIVE builds it again to where it was.
     (Exact while the two are left to fight it out: an order given by hand is not in the seed.)
   - REMATCH (the same fight again), NEW SEED (the same two, another day), and the screen again.

   Writes nothing into a battle but what launchOperation and the yard's own settings already take. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.duelYardPresets||!SIM.duelArenas)return;
const PR=SIM.duelYardPresets,AR=SIM.duelArenas,FT=SIM.duelFootings;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

/* ---- what was launched, so that it can be built again ------------------------------------------------------------- */
const REC={seed:null,settings:null};
const baseLaunch=window.launchOperation;
window.launchOperation=function(seed     ,auto     ,overrides     ){
 if(seed==null)seed=typeof freshSeed==='function'?freshSeed():(Math.random()*1e8|0)+1;
 const r=baseLaunch.call(this,seed,auto,overrides);
 REC.seed=seed;REC.settings=JSON.parse(JSON.stringify(SIM.settings));
 ST.base=sim.timeScale>0&&sim.timeScale<1?sim.timeScale:1;ST.replay=null;ST.live=null;
 return r;
};

/* ---- the matchups: fights worth watching, each a whole spec (a side a fighter, or a list of them) -------------------- */
const F=(side     ,body      ,skill      ,weapon      ,nerve      )=>({side,body,skill,weapon,nerve});
const N=(n     ,f     )=>Array.from({length:n},()=>Object.assign({},f));
const MATCH=[
 {t:'The axe and the walker',l:'A trained soldier with a felling axe raises it and waits for one of them to come on.',arena:'yard',light:'day',a:F('army','average','trained','fellingaxe','steady'),b:F('walker')},
 {t:'Kitchen knife in the dark',l:'A frightened townsman, a kitchen knife, his own living room at night, and one of them already inside.',arena:'room',light:'night',a:F('civilian','average','untrained','kitchenknife','shaky'),b:F('walker')},
 {t:'Sledge under a ceiling',l:'An 8 ft ceiling and a 10 lb sledge: watch him look for a line the ceiling allows.',arena:'room',light:'day',a:F('army','big','trained','sledge','steady'),b:F('walker')},
 {t:'Bayonet in the hallway',l:'1.3 m of hallway and a runner: no room to swing, all the room in the world to thrust.',arena:'corridor',light:'dusk',a:F('army','average','trained','bayonet','steady'),b:F('runner')},
 {t:'Bar brawl',l:'Two townsmen in an alley, fists. One has done this before.',arena:'alley',light:'dusk',a:F('civilian','big','brawler','fist','steady'),b:F('civilian','average','untrained','fist','shaky')},
 {t:'Big man, small man',l:'118 kg who never fought against 70 kg of instructor, bare hands on the mat.',arena:'mat',light:'day',a:F('civilian','heavy','untrained','fist','steady'),b:F('army','wiry','expert','fist','cold')},
 {t:'Two instructors',l:'Expert against expert, combat knives, in the pit. Slow motion from the first step.',arena:'mat',light:'day',slow:.25,a:F('army','wiry','expert','combatknife','cold'),b:F('army','average','expert','combatknife','cold')},
 {t:'The wall-hanger',l:'A decorative katana off a living-room wall against one of them, in an open field. The tang is a rat tail.',arena:'field',light:'day',a:F('civilian','average','untrained','katanadeco','shaky'),b:F('walker')},
 {t:'The real thing',l:'A forged katana in an expert\'s hands against a runner, at night.',arena:'yard',light:'night',a:F('army','wiry','expert','katana','cold'),b:F('runner')},
 {t:'Brute on wet grass',l:'A fire axe against a brute in a wet field, where a shove and a slip are the same thing.',arena:'field',light:'dusk',footing:'wet',a:F('army','big','expert','fireaxe','cold'),b:F('brute')},
 {t:'Officer and the bat',l:'A police baton against a man with a baseball bat in a back alley at night.',arena:'alley',light:'night',a:F('police','average','trained','baton','steady'),b:F('civilian','big','brawler','batwood','steady')},
 {t:'Entrenching tools',l:'Two soldiers, two e-tools, the training compound: the oldest fight in the army.',arena:'mat',light:'day',a:F('army','average','trained','etool','steady'),b:F('army','average','trained','etool','steady')},
 /* sides of more than one (Duel 6.4.3) */
 {t:'One against three',l:'An expert with a real katana in an open field, three walkers coming on from different sides.',arena:'field',light:'dusk',a:F('army','wiry','expert','katana','cold'),b:N(3,F('walker'))},
 {t:'Two on one in the alley',l:'A lone officer with a baton against two brawlers, a bat and a pair of fists, in a dead end at night.',arena:'alley',light:'night',a:F('police','average','trained','baton','steady'),b:[F('civilian','big','brawler','batwood','steady'),F('civilian','average','brawler','fist','shaky')]},
 {t:'Pit brawl, four a side',l:'Four soldiers with e-tools against four with bayonets, the training compound. Watch who gets left alone.',arena:'mat',light:'day',a:N(4,F('army','average','trained','etool','steady')),b:N(4,F('army','average','trained','bayonet','steady'))},
 {t:'Living-room crowd',l:'Three townsmen and whatever was to hand against two officers, in a room 5 m across.',arena:'room',light:'night',a:[F('police','average','trained','baton','steady'),F('police','big','trained','fist','steady')],b:[F('civilian','big','brawler','batwood','steady'),F('civilian','average','untrained','kitchenknife','shaky'),F('civilian','slight','untrained','fist','shaky')]},
 {t:'Holdouts in the hallway',l:'Two soldiers in a 1.3 m hallway, bayonet and fire axe, five walkers coming through the door.',arena:'corridor',light:'dusk',a:[F('army','average','trained','bayonet','steady'),F('army','big','trained','fireaxe','steady')],b:N(5,F('walker'))}
];

/* ---- the film: the reference film, a sword duel in four brutalist places, filmed as it was (Hands 6.4.4) --------------- */
/* the film's two are the register's (notables.js): Daniel Kesler and Kaito Ishida, by name, as measured */
/* (named so as not to hide the screen's height H, which frameDuel reads: under that name it made the map's pan NaN and every
   duel opened on the map came up blank, Duel 6.5) */
const Hakama=(key     )=>({person:key,side:'army',weapon:'katana',dress:'hakama'});
const FILMS=[
 {t:'The snow field',l:'Daniel Kesler and Kaito Ishida in hakama on fresh snow before a wall of stacked slabs. Still camera, side-on, chest height.',arena:'snowfield',light:'day',a:Hakama('kesler'),b:Hakama('ishida')},
 {t:'The shallows',l:'Ankle-deep water to the horizon, a long wall behind. The camera low, at the water.',arena:'shallows',light:'day',a:Hakama('ishida'),b:Hakama('kesler')},
 {t:'A roof at dusk',l:'Two silhouettes on the edge of a roof against the towers, shot from the curb.',arena:'rooftop',light:'dusk',a:Hakama('kesler'),b:Hakama('ishida')},
 {t:'Under the tower',l:'Two small figures at the foot of a tower that fills the sky. Shot from well back, looking up.',arena:'ledge',light:'day',a:Hakama('ishida'),b:Hakama('kesler')},
 {t:'A place of its own',l:'The same two somewhere the seed makes: a roof, a ledge under a tower, snow, a pool or a quay over the sea. NEW SEED for another.',arena:'megablock',light:'day',a:Hakama('kesler'),b:Hakama('ishida')}
];

/* ---- the screen ------------------------------------------------------------------------------------------------------- */
const css=`
#mdScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(236,241,238,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#mdScreen .md-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#mdScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#mdScreen .md-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:760px}
#mdScreen .md-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#mdScreen .md-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#mdScreen .md-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#mdScreen .md-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#mdScreen .md-card:hover{border-color:var(--ui-accent,#5c7d52);box-shadow:0 1px 4px rgba(0,0,0,.08)}
#mdScreen .md-card b{font-size:12px}#mdScreen .md-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#mdScreen .md-card i{font-style:normal;font:600 9px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);letter-spacing:.06em}
#mdScreen .md-fight{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#mdScreen .md-side-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
#mdScreen .md-man{position:relative;margin:6px 0 0;padding:6px 28px 4px 8px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:5px;background:var(--ui-bg,#f7f9f8)}
#mdScreen .md-man i{position:absolute;top:7px;right:7px;font:700 9px/1 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d)}
#mdScreen .md-man .md-rm{position:absolute;bottom:6px;right:5px;width:18px;height:18px;padding:0;border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:#fff;cursor:pointer;font:700 11px/1 system-ui;color:#a0442c}
#mdScreen .md-add{padding:3px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:#fff;cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em}
#mdScreen .md-add:disabled{opacity:.4;cursor:default}
#mdScreen .md-col,#mdScreen .md-place{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#mdScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#mdScreen select,#mdScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#mdScreen .md-place{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 16px}
#mdScreen .md-note{grid-column:1/-1;margin:2px 0 0;color:var(--ui-ink-2,#4d626b)}
#mdScreen button.md-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#mdScreen button.md-x,#mdBar button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:var(--ui-ink,#24343b)}
#mdBar{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:8500;display:none;gap:6px;align-items:center;flex-wrap:wrap;max-width:96vw;padding:6px 8px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(243,246,244,.95);font:11px/1.2 var(--ui-font,system-ui);color:var(--ui-ink,#24343b);box-shadow:0 2px 8px rgba(0,0,0,.15)}
#mdBar .on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#mdBar .md-sep{width:1px;align-self:stretch;background:var(--ui-line,#c3cfc8)}
#mdBar .md-tag{font:700 10px/1 var(--ui-mono,monospace);letter-spacing:.1em;color:#a0442c}
#mdHl{position:fixed;left:50%;bottom:52px;transform:translateX(-50%);z-index:8500;display:none;width:min(560px,94vw);max-height:46vh;overflow:auto;padding:6px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(255,255,255,.97);font:11px/1.35 var(--ui-font,system-ui);box-shadow:0 2px 10px rgba(0,0,0,.18)}
#mdHl div{display:flex;gap:8px;align-items:center;padding:4px 2px;border-bottom:1px solid #eef2ef}
#mdHl b{flex:0 0 46px;font:600 10px/1 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d)}#mdHl span{flex:1}
#mdHl button{padding:3px 8px;border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:#f3f6f4;cursor:pointer;font:600 9px/1 var(--ui-font,system-ui)}`;
let screen     =null,bar     =null,hlBox     =null;
const opts=(obj     ,pick     )=>Object.entries(obj).map(([k,v]     )=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+(v&&v.label||v)+'</option>').join('');
const wname=(k     )=>{const o=SIM.meleeObjects&&SIM.meleeObjects[k];return k==='fist'?'Bare hands':o&&o.name||k;};
/* Each side a list of fighters (Duel 6.4.3): one to eight, each with his own five fields; + ADD copies the last one, so a
   squad of the same man is a few clicks. The first fighter of each side keeps the old ids (mdAside ...). */
const MAXSIDE=8;
const SIDES     ={A:[F('army','average','trained','fellingaxe','steady')],B:[F('walker','average','untrained','fist','steady')]};
const FIELDS=['side','body','skill','weapon','nerve'];
const toList=(f     )=>Array.isArray(f)?f.map(x=>Object.assign({},x)):[Object.assign({},f||{})];
function fighterRow(k     ,i     ,f     ){
 const id=(p     )=>'md'+k+(i?i+'_':'')+p,r=el('div','md-man');
 r.innerHTML=(SIDES[k].length>1?'<i>'+(i+1)+'</i>':'')+
  '<label>Who<select id="'+id('side')+'">'+opts(PR.side,f.side)+'</select></label>'+
  '<label>Body<select id="'+id('body')+'">'+opts(PR.body,f.body)+'</select></label>'+
  '<label>Skill<select id="'+id('skill')+'">'+opts(PR.skill,f.skill)+'</select></label>'+
  '<label>Weapon<select id="'+id('weapon')+'">'+PR.weapon.map((w     )=>'<option value="'+w+'"'+(w===f.weapon?' selected':'')+'>'+wname(w)+'</option>').join('')+'</select></label>'+
  '<label>Nerve<select id="'+id('nerve')+'">'+opts(PR.nerve,f.nerve)+'</select></label>';
 for(const p of FIELDS){const s=r.querySelector('#'+id(p));if(s)s.onchange=()=>{SIDES[k][i][p]=s.value;};}
 if(SIDES[k].length>1){const x=el('button','md-rm','×');x.title='Take this fighter out';x.onclick=()=>{SIDES[k].splice(i,1);drawSide(k);};r.append(x);}
 return r;
}
function drawSide(k     ){
 const c=q('mdSide'+k);if(!c)return;c.innerHTML='';
 const h=el('div','md-side-h'),n=SIDES[k].length;
 h.append(el('b',null,(k==='A'?'BLUE':'RED')+(n>1?' · '+n:'')));
 const add=el('button','md-add','+ ADD');add.title='Another fighter on this side (a copy of the last; up to '+MAXSIDE+')';add.disabled=n>=MAXSIDE;
 add.onclick=()=>{if(SIDES[k].length<MAXSIDE){SIDES[k].push(Object.assign({},SIDES[k][SIDES[k].length-1]));drawSide(k);}};
 h.append(add);c.append(h);
 SIDES[k].forEach((f     ,i     )=>c.append(fighterRow(k,i,f)));
}
function sideCol(k     ){const c=el('div','md-col');c.id='mdSide'+k;return c;}
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='mdScreen';
 const inner=el('div','md-in');screen.append(inner);
 const head=el('div','md-head');
 const hl=el('div');hl.append(el('h2',null,'MELEE DUEL'),el('p','md-sub','Two sides and a place: one man each, a lone man against a crowd, or up to eight a side. Every blow is timed and physical: the body behind it, the skill in it, the room around it and the ground under it. Pick a matchup, or set every detail below.'));
 const x=el('button','md-x','CLOSE');x.onclick=close;head.append(hl,x);inner.append(head);
 inner.append(el('div','md-g','MATCHUPS · ONE CLICK'));
 const grid=el('div','md-grid');
 for(const m of MATCH){const c=el('button','md-card');c.append(el('b',null,m.t),el('p',null,m.l),el('i',null,(AR[m.arena]?AR[m.arena].label:m.arena).toUpperCase()+' · '+m.light.toUpperCase()));c.onclick=()=>{fill(m);go();};grid.append(c);}
 inner.append(grid);
 inner.append(el('div','md-g','THE FILM · FOUR PLACES, ONE STILL CAMERA'));
 const fgrid=el('div','md-grid');
 for(const m of FILMS){const c=el('button','md-card');c.append(el('b',null,m.t),el('p',null,m.l),el('i',null,'FILM · '+m.light.toUpperCase()+' · B FOR HIS EYES, I FOR THE MAP'));c.onclick=()=>{fill(m);go();};fgrid.append(c);}
 inner.append(fgrid);
 inner.append(el('div','md-g','THE FIGHT · EVERY DETAIL'));
 const fight=el('div','md-fight');
 fight.append(sideCol('A'),sideCol('B'));
 const place=el('div','md-place');
 place.innerHTML='<label>Arena<select id="mdArena">'+opts(AR,'yard')+'</select></label>'+
  '<label>Ground<select id="mdFooting">'+opts(FT,'dry')+'</select></label>'+
  '<label>Light<select id="mdLight"><option value="day">Day</option><option value="dusk">Dusk</option><option value="night">Night</option></select></label>'+
  '<label>Slow motion<select id="mdSlow"><option value="1">Real time</option><option value="0.5">Half speed</option><option value="0.25">A quarter</option><option value="0.1">A tenth</option></select></label>'+
  '<label>Slow on blows<input type="checkbox" id="mdBullet" checked></label>'+
  '<label>Seed<input type="number" id="mdSeed" min="1" placeholder="a new one each time"></label>'+
  '<p class="md-note" id="mdArenaNote"></p>';
 fight.append(place);inner.append(fight);
 const row=el('div');row.style.cssText='margin-top:12px;display:flex;gap:8px;align-items:center';
 const goB=el('button','md-go','FIGHT');goB.onclick=go;
 const rnd=el('button','md-x','SHUFFLE');rnd.title='Two fighters, a place and a light at random';rnd.onclick=shuffle;
 row.append(goB,rnd);inner.append(row);
 document.body.append(screen);
 drawSide('A');drawSide('B');
 const note=()=>{const a=AR[q('mdArena') .value];q('mdArenaNote') .textContent=a?a.note:'';};
 q('mdArena') .addEventListener('change',note);note();
 /* the bar and the highlights */
 bar=el('div');bar.id='mdBar';document.body.append(bar);
 hlBox=el('div');hlBox.id='mdHl';document.body.append(hlBox);
}
const q=(id     )     =>document.getElementById(id);
function fill(m     ){
 /* a fighter's missing fields keep the defaults the screen shows (a walker needs only his side) */
 const D=F('army','average','trained','fist','steady');
 for(const [k,f] of [['A',m.a],['B',m.b]]){SIDES[k]=toList(f).slice(0,MAXSIDE).map(x=>Object.assign({},D,x));drawSide(k);}
 q('mdArena') .value=m.arena||'yard';q('mdFooting') .value=m.footing||'dry';q('mdLight') .value=m.light||'day';q('mdSlow') .value=String(m.slow||1);
 q('mdArena') .dispatchEvent(new Event('change'));
}
function shuffle(){
 const pick=(a     )=>a[Math.random()*a.length|0],keys=(o     )=>Object.keys(o);
 const man=()=>F(pick(['army','army','police','civilian']),pick(keys(PR.body)),pick(keys(PR.skill)),pick(PR.weapon),pick(keys(PR.nerve)));
 const b=Math.random()<.45?F(pick(['walker','walker','runner','brute'])):man();
 /* now and then a fight of more than one a side: a lone man against several, or a brawl */
 const n=()=>Math.random()<.65?1:1+(Math.random()*4|0);
 const nA=n(),nB=n(),A=Array.from({length:nA},man),B=Array.from({length:nB},()=>b.side==='walker'||b.side==='runner'||b.side==='brute'?Object.assign({},b):man());
 fill({a:nA===1?A[0]:A,b:nB===1?B[0]:B,arena:pick(keys(AR)),light:pick(['day','day','dusk','night']),footing:Math.random()<.2?pick(['wet','rubble']):'dry'});
}
function specOf(){
 /* one a side is the old spec, a fighter; more is a list */
 const f=(k     )=>{const L=SIDES[k].map((x     )=>Object.assign({},x));return L.length===1?L[0]:L;};
 return{a:f('A'),b:f('B'),arena:q('mdArena') .value,footing:q('mdFooting') .value,slow:+q('mdSlow') .value||1};
}
function go(){
 const spec=specOf(),seed=+q('mdSeed') .value||null;
 ST.bullet=q('mdBullet') .checked;
 close();
 const A=AR[spec.arena],ov     ={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:spec,timeOfDay:q('mdLight') .value};
 if(A&&A.env)ov.environment=A.env;
 if(A&&A.film)ov.weather='CLEAR';           // the film is shot in clear air (the weather's own fog and snow otherwise)
 launchOperation(seed,true,ov);
 frameDuel();
}
/* the camera on the fighters: close enough to see a blow, the whole of a small room in view; with sides of more than one,
   all of them (the picture scale falls as they spread, down to about 40 px to the metre) */
function frameDuel(){
 /* a film place opens on the film's still camera (gl-world.js 'cinema'): I goes back to the map, B to his eyes */
 try{const A=AR[sim.duelArena],G=window.CinderGL;if(A&&A.film&&G&&G.available){if(!G.active)G.setActive(true);G.setPOV(sim.units[0],'cinema');document.body.classList.add('pov-on');return;}}catch(e){}
 /* any other place opens on the map: a man's eyes or the film's camera left on from the fight before were still on the
    man from that fight, standing where he stood, so the new place was out of sight and only I brought it back */
 try{if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();}catch(e){}
 try{
  const U=sim.units.filter((u     )=>u&&!u.editorRemoved);if(U.length<2)return;
  /* the map's own scale depends on its size: a fixed picture scale instead, about 85 px to the metre (a man some 150 px tall) */
  const x=U.reduce((s     ,u     )=>s+u.x,0)/U.length,y=U.reduce((s     ,u     )=>s+u.y,0)/U.length;
  const spread=Math.max(4,...U.map((u     )=>Math.hypot(u.x-x,u.y-y)*2+1.5));
  zoom=1;pan={x:0,y:0};const p0=project(x,y,0),p1=project(x+1,y+1,0),k1=Math.hypot(p1.x-p0.x,p1.y-p0.y)/Math.SQRT2;
  zoom=Math.max(.3,Math.min(8,Math.max(40,Math.min(85,85*6/spread))/Math.max(1e-3,k1)));
  const p=project(x,y,1);
  pan={x:W/2-p.x,y:(H-95)/2-p.y+40};
 }catch(e){}
}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}

/* ---- in the fight: the bar, slow motion, slow on blows ------------------------------------------------------------ */
const ST     ={base:1,bullet:true,replay:null,live:null,hlOpen:false,seen:-1,hlN:-1};
const isDuel=()=>{try{return !!(sim&&sim.scenario==='duel'&&sim.duelYard);}catch(e){return false;}};
function setSlow(v     ){ST.base=v;if(isDuel())sim.timeScale=v;drawBar();}
function drawBar(){
 if(!bar)return;
 if(!isDuel()){bar.style.display='none';hlBox.style.display='none';return;}
 bar.style.display='flex';bar.innerHTML='';
 if(ST.replay){const t=el('span','md-tag','REPLAY');bar.append(t);}
 for(const [v,l] of [[1,'1×'],[.5,'½'],[.25,'¼'],[.1,'⅒']]){const b=el('button',ST.base===v?'on':null,l);b.title='Slow motion';b.onclick=()=>setSlow(v);bar.append(b);}
 const bt=el('button',ST.bullet?'on':null,'SLOW ON BLOWS');bt.title='The last third of a second before every blow at an eighth of real time';bt.onclick=()=>{ST.bullet=!ST.bullet;drawBar();};bar.append(bt);
 bar.append(el('span','md-sep'));
 const hb=el('button',ST.hlOpen?'on':null,'HIGHLIGHTS ('+highlights().length+')');hb.onclick=()=>{ST.hlOpen=!ST.hlOpen;drawBar();drawHl();};bar.append(hb);
 if(ST.replay){const bk=el('button',null,'BACK TO LIVE');bk.onclick=backToLive;bar.append(bk);}
 bar.append(el('span','md-sep'));
 const re=el('button',null,'REMATCH');re.title='The same fight again, from the same seed';re.onclick=()=>{if(REC.seed!=null){SIM.settings=JSON.parse(JSON.stringify(REC.settings));launchOperation(REC.seed,true,REC.settings);frameDuel();}};bar.append(re);
 const ns=el('button',null,'NEW SEED');ns.title='The same two, the same place, another fight';ns.onclick=()=>{if(REC.settings){launchOperation(null,true,JSON.parse(JSON.stringify(REC.settings)));frameDuel();}};bar.append(ns);
 const mn=el('button',null,'DUEL MENU');mn.onclick=()=>{paused=true;open();};bar.append(mn);
}
/* what is worth seeing again, from the melee log */
function highlights(){
 const L=sim&&sim.meleeLog;if(!L||!L.events)return[];
 const out=[];
 for(const e of L.events){
  let w=0;
  if(e.kind==='contact'){
   if(e.out==='killed')w=5;else if(e.out==='snapped')w=4;else if(e.out==='stuck')w=3;
   else if(e.out==='landed'&&((e.F||0)>=4000||(e.E||0)>=120||(e.depth||0)>=.05))w=2;
   /* men against men (Hands 6.4.4): a blow turned aside, knocked away, or two blades bound */
   else if(e.out==='parried')w=e.why==='beat'?2:1.5;
  }else if(e.kind==='bind'&&e.out==='bound')w=1.5;
  else if(e.kind==='bite'&&e.out==='bit')w=1.5;
  else if(e.kind==='balance'&&e.out==='fell')w=2;
  else if(e.kind==='release'&&(e.tech==='haul'||e.tech==='shove'||e.tech==='strip'))w=1.5;
  else if(e.kind==='weapon'&&(e.out==='taken'||e.out==='dropped'))w=2;
  if(!w)continue;
  const last=out[out.length-1];
  if(last&&e.t-last.t<.6){if(w>last.w)out[out.length-1]={t:e.t,w,e};continue;}
  out.push({t:e.t,w,e});
 }
 return out.slice(-12);
}
function drawHl(){
 if(!hlBox)return;
 if(!ST.hlOpen||!isDuel()){hlBox.style.display='none';return;}
 const H_=highlights();hlBox.style.display='block';hlBox.innerHTML='';
 if(!H_.length){hlBox.append(el('div',null,'Nothing yet: the highlights are the blows that kill, snap, stick or land hard, the falls and the bites.'));return;}
 for(const h of H_){
  const r=el('div');const s=SIM.meleeNarrate?SIM.meleeNarrate(h.e,sim):h.e.kind;
  const b=el('button',null,'REPLAY');b.onclick=()=>replay(h.t);
  r.append(el('b',null,(Math.floor(h.t/60)+':'+String(Math.floor(h.t%60)).padStart(2,'0'))),el('span',null,s),b);hlBox.append(r);
 }
}
/* the fight built again from its seed and settings, run unseen to time t */
function rebuildTo(t     ){
 SIM.settings=JSON.parse(JSON.stringify(REC.settings));
 const s=new SIM(REC.seed);s.setAutoplay(true);
 const h=s.stepSeconds||1/60;let n=0;
 while(s.time<t-1e-9&&n<200000){s.step(h);n++;}
 s.onSound=typeof playSound==='function'?playSound:null;
 sim=s;acc=0;
 try{rebuildRoster();select([]);sync();}catch(e){}
 return s;
}
function replay(t     ){
 if(REC.seed==null||!REC.settings)return;
 if(!ST.replay)ST.live={t:sim.time,paused,base:ST.base};
 rebuildTo(Math.max(0,t-1.5));
 ST.replay={end:t+1.2};
 sim.timeScale=Math.min(ST.base,.2);paused=false;
 ST.hlOpen=false;drawHl();drawBar();
}
function backToLive(){
 const L     =ST.live;if(!L)return;
 rebuildTo(L.t);ST.replay=null;ST.live=null;ST.base=L.base;sim.timeScale=L.base;paused=L.paused;drawBar();
}
/* every frame: slow on blows, and the end of a replay */
function tick(){
 try{
  if(isDuel()){
   if(ST.replay&&sim.time>=ST.replay.end&&!paused){paused=true;try{sync();}catch(e){}}
   let ts=ST.replay?Math.min(ST.base,.2):ST.base;
   if(ST.bullet&&!paused){
    const M=sim._mc;
    if(M&&M.pairs)for(const p of M.pairs.values()){
     if(p.closed!=null||!p.plans)continue;
     for(const id in p.plans){const pl=p.plans[id];if(pl&&pl.tContact!=null&&pl.tContact-sim.time<.33&&pl.tContact-sim.time>-.12){ts=Math.min(ts,.125);break;}}
    }
   }
   sim.timeScale=ts;
   const n=highlights().length,k=(ST.replay?1:0)+(paused?2:0);
   if(n!==ST.hlN||k!==ST.seen){ST.hlN=n;ST.seen=k;drawBar();if(ST.hlOpen)drawHl();}
  }else if(bar&&bar.style.display!=='none'){bar.style.display='none';hlBox.style.display='none';}
 }catch(e){}
 requestAnimationFrame(tick);
}
function boot(){
 if(!screen)build();close();
 requestAnimationFrame(tick);
 /* the play screen's way in (play-hub.js: a way with `open` opens it) */
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways){const g=ways.find((x     )=>x.group==='CLOSE QUARTERS');
  if(g&&!g.items.some((w     )=>w.key==='meleeDuel'))g.items.unshift({key:'meleeDuel',title:'Melee Duel',isNew:true,open,
   line:'Two sides and a place: one man each or up to eight a side, in a yard, a living room, a hallway, a field, the combatives pit or an alley. Matchups or every detail, slow motion and replays of the best of it.'});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderDuelUI={open,close,matchups:MATCH,replay,backToLive,highlights,state:ST,rec:REC};
})();
