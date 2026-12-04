/* GENERATED from src/hold-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Hold's screen (Steel 6.6; hold.js). Browser only; composition only: it builds S.settings through S.holdSettings
   and launches as the Melee Duel does (launchOperation), so a hold in the page and a hold headless with the same settings
   and seed are the same hold.

   THE SCREEN: stands that start at a click, and the band to the last detail: who they are (townsfolk, militia, soldiers
   out of rounds, men-at-arms, knights), what they carry (unarmed, lightly armed, armed, the best they could have), their
   skill (their own, or any from never fought to master), how many, where (the green, the churchyard, the castle court, the
   bridge), against the dead or another band, the light, the seed.

   IN THE FIGHT: the tally beside it, a line a man: what he holds and wears, what he has put down, his blows and what they
   did, what has reached him, his breath, and what he is doing now (his station's reason, hold.js); above them the wave,
   the time, how many are down, and how the dead found them (by scent, by sound, by following their own). At the end, the
   same by skill: untrained to elite, side by side.

   THE FILM'S LIGHT AND CAMERA: a hold is a duel's place, so watched through the film's still camera (or a man's eyes) it
   is lit as the film is (gl-world.js's duel light). L in a man's eyes turns that light on in any battle (S.settings.
   filmLight: drawing only, nothing in the battle reads it). */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const SIM=window.CinderSim&&CinderSim.Simulation;
if(!SIM||!SIM.holdSettings||!SIM.holdPeople)return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const q=(id     )     =>document.getElementById(id);
const opts=(obj     ,pick     )=>Object.entries(obj).map(([k,v]     )=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+(v&&v.label||v)+'</option>').join('');
const SKILLS=Object.assign({theirs:{label:'Their own'}},SIM.duelYardPresets.skill);
const css=`
#hdScreen{position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:rgba(236,241,238,.97);color:var(--ui-ink,#24343b);font:12px/1.4 var(--ui-font,system-ui)}
#hdScreen .hd-in{max-width:1080px;margin:0 auto;padding:18px 18px 40px}
#hdScreen h2{margin:0;font:700 18px/1.2 var(--ui-font,system-ui);letter-spacing:.06em}
#hdScreen .hd-sub{margin:4px 0 0;color:var(--ui-ink-2,#4d626b);max-width:780px}
#hdScreen .hd-head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#hdScreen .hd-g{margin:16px 0 6px;font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#hdScreen .hd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}
#hdScreen .hd-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff;cursor:pointer;text-align:left;font:inherit;color:inherit}
#hdScreen .hd-card:hover{border-color:var(--ui-accent,#5c7d52);box-shadow:0 1px 4px rgba(0,0,0,.08)}
#hdScreen .hd-card b{font-size:12px}#hdScreen .hd-card p{margin:0;color:var(--ui-ink-2,#4d626b)}
#hdScreen .hd-card i{font-style:normal;font:600 9px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);letter-spacing:.06em}
#hdScreen .hd-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#hdScreen .hd-col{padding:10px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#hdScreen label{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0}
#hdScreen select,#hdScreen input[type=number]{flex:0 0 58%;min-width:0;font:inherit;padding:2px 4px}
#hdScreen .hd-note{margin:6px 0 0;color:var(--ui-ink-2,#4d626b)}
#hdScreen button.hd-go{padding:8px 18px;border:0;border-radius:4px;background:var(--ui-accent,#5c7d52);color:#fff;font:700 11px/1 var(--ui-font,system-ui);letter-spacing:.1em;cursor:pointer}
#hdScreen button.hd-x,#hdTally button{padding:5px 10px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;color:var(--ui-ink,#24343b)}
#hdTally{position:fixed;right:10px;top:64px;z-index:8400;display:none;width:min(430px,46vw);max-height:76vh;overflow:auto;padding:8px 9px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:rgba(247,249,248,.94);font:11px/1.3 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
#hdTally h3{margin:0 0 2px;font:700 12px/1.2 var(--ui-font,system-ui);letter-spacing:.08em}
#hdTally .hd-top{display:flex;gap:10px;flex-wrap:wrap;font:600 10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);margin:2px 0 6px}
#hdTally table{width:100%;border-collapse:collapse}#hdTally td{padding:2px 3px;border-top:1px solid #e6ece8;vertical-align:top}
#hdTally td.n{text-align:right;font:600 10px/1.2 var(--ui-mono,monospace)}#hdTally .why{color:var(--ui-ink-3,#71858d);font-size:10px}
#hdTally .dn td{opacity:.45}#hdTally .br{display:inline-block;width:40px;height:5px;background:#dfe6e2;border-radius:3px;overflow:hidden;vertical-align:middle}
#hdTally .br i{display:block;height:100%;background:#a0442c}
#hdTally .hd-row{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
#hdTally .hd-ask{display:none;margin:2px 0 8px;padding:7px 8px;border:1px solid #c9a35f;border-left:4px solid #a0442c;border-radius:5px;background:#fbf6ea}
#hdTally .hd-ask .hd-ah{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font:700 11px/1.3 var(--ui-font,system-ui);letter-spacing:.04em}
#hdTally .hd-ask .hd-ac{font:700 13px/1 var(--ui-mono,monospace);color:#a0442c}
#hdTally .hd-ask .hd-aw{margin:2px 0 4px;color:var(--ui-ink-3,#71858d);font-size:10px}
#hdTally .hd-ask p{margin:2px 0;font-style:italic}
#hdTally .hd-ask .hd-row button.hd-yes{background:#a0442c;border-color:#a0442c;color:#fff}`;

/* ---- stands: holds worth watching, at a click ---------------------------------------------------------------------- */
const STANDS=[
 {t:'The village at the churchyard',l:'Ten townsfolk with what they had in the barns: forks, axes, a bill. Never fought. The dead come over the hill.',band:{people:'townsfolk',kit:'armed',n:10},place:'churchyard'},
 {t:'The militia\'s spears',l:'Twelve of the town\'s militia in jacks, spears and a few shields, a little drill between them, on the open green.',band:{people:'militia',kit:'armed',n:12},place:'green'},
 {t:'Out of rounds',l:'Eight soldiers with bayonets, entrenching tools and machetes. Trained to fight, not to this.',band:{people:'soldiers',kit:'armed',n:8},place:'green'},
 {t:'The gate',l:'Eight men-at-arms in plate and padding with poleaxes and halberds hold the court. Whatever comes, comes through the gate.',band:{people:'menatarms',kit:'heavy',n:8},place:'court'},
 {t:'Four on the bridge',l:'Four knights in full harness on a bridge four metres wide. They come from the far bank, as many as there are.',band:{people:'knights',kit:'heavy',n:4},place:'bridge'},
 {t:'The last knight',l:'One knight in full harness on the bridge. How long?',band:{people:'knights',kit:'heavy',n:1},place:'bridge'},
 {t:'The same kit, never fought',l:'Eight men in mail with swords, shields and poleaxes, who have never fought. Against the next card, their masters.',band:{people:'menatarms',kit:'armed',skill:'untrained',n:8},place:'churchyard'},
 {t:'The same kit, masters',l:'The same eight in the same mail with the same weapons, every one a master.',band:{people:'menatarms',kit:'armed',skill:'master',n:8},place:'churchyard'},
 {t:'Militia against men-at-arms',l:'Fifteen militia with spears against six men-at-arms in mail, on the green. No dead: just each other.',band:{people:'militia',kit:'armed',n:15},foe:{people:'menatarms',kit:'armed',n:6},place:'green'}
];

let screen     =null,tally     =null;
const REC     ={seed:null,settings:null,spec:null};
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 screen=el('div');screen.id='hdScreen';
 const inner=el('div','hd-in');screen.append(inner);
 const head=el('div','hd-head'),hl=el('div');
 hl.append(el('h2',null,'THE HOLD'),el('p','hd-sub','A band holds a place against the dead, wave after wave, until it cannot; or against another band. Nobody tells the men where to stand: each takes his own station by what it would cost him, and the trained keep their interval while the untrained crowd and foul each other. The dead find them by sight, by scent on the wind and the smell of blood, by the sound of steel, and by following their own.'));
 const x=el('button','hd-x','CLOSE');x.onclick=close;head.append(hl,x);inner.append(head);
 inner.append(el('div','hd-g','STANDS · ONE CLICK'));
 const grid=el('div','hd-grid');
 for(const s of STANDS){const c=el('button','hd-card');const P=SIM.holdPeople[s.band.people],PL=SIM.holdPlaces[s.place];
  c.append(el('b',null,s.t),el('p',null,s.l),el('i',null,(PL?PL.label:s.place).toUpperCase()+' · '+s.band.n+' '+P.label.toUpperCase()+(s.foe?' · AGAINST MEN':' · AGAINST THE DEAD')));
  c.onclick=()=>{fill(s);go();};grid.append(c);}
 inner.append(grid);
 inner.append(el('div','hd-g','THE BAND · EVERY DETAIL'));
 const form=el('div','hd-form');
 const band=el('div','hd-col');
 band.innerHTML='<b>YOUR BAND</b>'+
  '<label>Who<select id="hdPeople">'+opts(SIM.holdPeople,'menatarms')+'</select></label>'+
  '<label>Kit<select id="hdKit">'+opts(SIM.holdKits,'armed')+'</select></label>'+
  '<label>Skill<select id="hdSkill">'+opts(SKILLS,'theirs')+'</select></label>'+
  '<label>How many<input type="number" id="hdN" min="1" max="60" value="8"></label>'+
  '<p class="hd-note" id="hdKitNote"></p>';
 const foe=el('div','hd-col');
 foe.innerHTML='<b>AGAINST</b>'+
  '<label>Them<select id="hdFoe"><option value="dead" selected>The dead, wave after wave</option><option value="band">Another band</option></select></label>'+
  '<label>Who<select id="hdFPeople">'+opts(SIM.holdPeople,'militia')+'</select></label>'+
  '<label>Kit<select id="hdFKit">'+opts(SIM.holdKits,'armed')+'</select></label>'+
  '<label>Skill<select id="hdFSkill">'+opts(SKILLS,'theirs')+'</select></label>'+
  '<label>How many<input type="number" id="hdFN" min="1" max="60" value="8"></label>';
 const place=el('div','hd-col');place.style.gridColumn='1/-1';
 place.innerHTML='<label>Where<select id="hdPlace">'+opts(SIM.holdPlaces,'churchyard')+'</select></label>'+
  '<label>Light<select id="hdLight"><option value="day">Day</option><option value="dusk">Dusk</option><option value="night">Night</option></select></label>'+
  '<label>Watch it<select id="hdView"><option value="film">The film\'s still camera and light</option><option value="map">The map</option></select></label>'+
  '<label>Seed<input type="number" id="hdSeed" min="1" placeholder="a new one each time"></label>'+
  '<p class="hd-note" id="hdPlaceNote"></p>';
 form.append(band,foe,place);inner.append(form);
 const row=el('div');row.style.cssText='margin-top:12px;display:flex;gap:8px;align-items:center';
 const goB=el('button','hd-go','HOLD');goB.onclick=go;row.append(goB);inner.append(row);
 document.body.append(screen);
 const note=()=>{const P=SIM.holdPlaces[q('hdPlace') .value];q('hdPlaceNote') .textContent=P?P.note:'';
  const K=SIM.holdPeople[q('hdPeople') .value],kit=K&&K.kits[q('hdKit') .value]||[];
  q('hdKitNote') .textContent='They carry: '+kit.map((k     )=>(k.weapon?wname(k.weapon):'bare hands')+(k.shield?' and a '+wname(k.shield).toLowerCase().replace(/ \(.*$/,''):'')+(k.harness?', '+SIM.harnessPresets[k.harness].label.toLowerCase().replace(/ \(.*$/,''):'')).join('; ')+'.';
  const band=q('hdFoe') .value==='band';for(const id of ['hdFPeople','hdFKit','hdFSkill','hdFN'])q(id) .parentNode .style.display=band?'':'none';};
 for(const id of ['hdPlace','hdPeople','hdKit','hdFoe'])q(id) .addEventListener('change',note);note();
 tally=el('div');tally.id='hdTally';document.body.append(tally);
}
const wname=(k     )=>{const o=SIM.meleeObjects&&SIM.meleeObjects[k];return k==='fist'?'Bare hands':o&&o.name?o.name.replace(/ \(.*$/,''):k;};
function fill(s     ){
 q('hdPeople') .value=s.band.people;q('hdKit') .value=s.band.kit;q('hdSkill') .value=s.band.skill||'theirs';q('hdN') .value=s.band.n;
 q('hdFoe') .value=s.foe?'band':'dead';
 if(s.foe){q('hdFPeople') .value=s.foe.people;q('hdFKit') .value=s.foe.kit;q('hdFSkill') .value=s.foe.skill||'theirs';q('hdFN') .value=s.foe.n;}
 q('hdPlace') .value=s.place;q('hdPlace') .dispatchEvent(new Event('change'));
}
function specOf(){
 const band={people:q('hdPeople') .value,kit:q('hdKit') .value,skill:q('hdSkill') .value,n:Math.max(1,Math.min(60,+q('hdN') .value||8))};
 const foe=q('hdFoe') .value==='band'?{people:q('hdFPeople') .value,kit:q('hdFKit') .value,skill:q('hdFSkill') .value,n:Math.max(1,Math.min(60,+q('hdFN') .value||8))}:'dead';
 /* Outfix 6.7.6 (hold.js S.holdAskModel): the player watching decides, so their best man asks before he breaks away */
 const asks=!!(SIM.holdAskModel&&SIM.holdAskModel.on===true);
 return{band,foe,place:q('hdPlace') .value,timeOfDay:q('hdLight') .value,...(asks?{decides:'player'}:{})};
}
function go(){
 const spec=specOf(),seed=+q('hdSeed') .value||(typeof freshSeed==='function'?freshSeed():(Math.random()*1e8|0)+1);
 close();
 const ov=SIM.holdSettings(spec);
 REC.seed=seed;REC.spec=spec;REC.settings=JSON.parse(JSON.stringify(ov));REC.view=q('hdView') .value;
 launchOperation(seed,true,ov);
 REC.settings=JSON.parse(JSON.stringify(SIM.settings));   // what the page actually launched (its own controls mixed in)
 frame();
}
/* the film's still camera on the band, set back to see the place (a duel's place has its own; a hold's, its width) */
/* a crane over the place: high enough to see over its walls into the fight (a still camera that glides only when the fight
   walks out of its picture, gl-world.js povCinemaEye) */
const CAM     ={green:{dist:16,height:6,lookZ:.6,fovY:.72},churchyard:{dist:15,height:7,lookZ:.5,fovY:.72},court:{dist:16,height:13,lookZ:.3,fovY:.78},bridge:{dist:13,height:5,lookZ:.6,fovY:.66}};
SIM.holdCameras=CAM;
function frame(){
 try{
  const H=sim.hold;if(!H)return;
  if(REC.view==='film'){const G=window.CinderGL;if(G&&G.available){sim.duelCinema=Object.assign({side:-1},CAM[H.place]||CAM.green);if(!G.active)G.setActive(true);
   const u=sim.units.find((x     )=>x.team===0);if(u){G.setPOV(u,'cinema');document.body.classList.add('pov-on');return;}}}
  if(window.CinderPOV&&CinderPOV.active())CinderPOV.exit();
  const a=H.G.anchor;zoom=1;pan={x:0,y:0};const p0=project(a.x,a.y,0),p1=project(a.x+1,a.y+1,0),k1=Math.hypot(p1.x-p0.x,p1.y-p0.y)/Math.SQRT2;
  zoom=Math.max(.3,Math.min(8,22/Math.max(1e-3,k1)));const p=project(a.x,a.y,1);pan={x:W/2-p.x,y:(H?0:0)+(window.innerHeight-95)/2-p.y+40};
 }catch(e){}
}
function open(){if(!screen)build();screen.style.display='block';}
function close(){if(screen)screen.style.display='none';}

/* ---- the tally ------------------------------------------------------------------------------------------------------- */
let lastDraw=-1;
function drawTally(){
 let H=null;try{H=sim&&sim.hold;}catch(e){}
 if(!H){if(tally)tally.style.display='none';return;}
 if(sim.time===lastDraw&&!sim.result)return;lastDraw=sim.time;
 const T=sim.holdTally();tally.style.display='block';
 /* the buttons are built once (a rebuild under a click swallowed it); the rest is drawn again each half second */
 if(!tally._row)buildRow();const body     =tally._body;body.textContent='';
 const HN=SIM.holdModel.n.stats,PL=SIM.holdPlaces[H.place];
 body.append(el('h3',null,(sim.result==='DEFEAT'?'THE HOLD FELL · ':sim.result==='VICTORY'?'HELD · ':'THE HOLD · ')+(PL?PL.label.toUpperCase():'')));
 const top=el('div','hd-top');
 const mm=(s     )=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 for(const s of [H.foeBand?'AGAINST MEN':'WAVE '+H.wave,mm(T.time),'PUT DOWN '+T.killed,'STANDING '+T.standing+'/'+T.of])top.append(el('span',null,s));
 if(!H.foeBand)top.append(el('span',null,'THEY FOUND THEM BY SCENT '+T.sensed.scent+' · SOUND '+T.sensed.heard+' · FOLLOWING '+T.sensed.followed));
 /* Reckoning 6.7.2: what their best man reckons, and the way out */
 const HW=SIM.holdWayOutModel,hw=!!(HW&&HW.on===true&&!H.foeBand);
 /* (with the ask's own panel, its HOLD ON is the one shown) */
 const askPanel=!!(SIM.holdAskModel&&SIM.holdAskModel.on===true&&sim.holdAskWords);
 if(tally._away){tally._away.style.display=hw&&!sim.result&&!H.away?'':'none';tally._holdOn.style.display=hw&&H.ask&&!sim.result&&!askPanel?'':'none';}
 /* (The Old Coast 7.0.1) a fight of the Old Coast has no rematch: a fight fought is fought, and AGAIN or NEW SEED under it
    threw away the raid the run was waiting to write (THE BOOK's WATCH IT AGAIN replays from the seed) */
 if(tally._again){const co=!!sim.coast;tally._again.style.display=co?'none':'';tally._nseed.style.display=co?'none':'';}
 if(hw&&H.away)top.append(el('span',null,H.away.keep?'FELL BACK TO THE KEEP IN WAVE '+H.away.wave:'BREAKING AWAY BY '+String(H.away.label||'').toUpperCase()+(T.away?' · '+T.away+' AWAY':'')));
 else if(hw&&H.ask)top.append(el('span',null,'HE WANTS TO BREAK AWAY · '+Math.max(0,Math.ceil(H.ask.actAt-sim.time))+' S'));
 else if(hw&&H.rk)top.append(el('span',null,'HE RECKONS ABOUT '+Math.max(0,Math.round(H.rk.Kp))+' OF '+H.rk.K+' AFTER THE NEXT WAVE'));
 body.append(top);void HN;
 paintAsk(hw&&!sim.result&&H.ask&&sim.holdAskWords?sim.holdAskWords():null);
 const tb=el('table');
 for(const L of T.men){
  const u=sim.units[L.id],dn=L.downAt!=null,tr=el('tr',dn?'dn':null);
  const who=el('td');who.append(el('b',null,(L.name||'').split(' ').slice(-1)[0]),el('div','why',wname(L.weapon)+(L.shield?' + '+wname(L.shield).toLowerCase():'')+(L.harness?' · '+L.harness:'')));
  const st=el('td');st.append(el('div','why',dn?'Down in wave '+L.wave+' ('+mm(L.downAt-H.start)+')':(u&&u.intent)||''));
  const br=el('span','br'),bi=el('i');bi.style.width=Math.round(100*Math.min(1,(u&&u.fatigue)||0))+'%';br.append(bi);st.append(br);
  tr.append(who,el('td','n',L.killed+' down'),el('td','n',L.landed+'/'+L.blows),el('td','n',L.hitsTaken+' hit'+(L.armourStopped?' · '+L.armourStopped+' on steel':'')),st);
  tb.append(tr);
 }
 body.append(tb);
 if(sim.result){
  body.append(el('div','hd-g','BY SKILL'));
  const t2=el('table');
  for(const [k,v] of Object.entries     (T.tiers))t2.append(Object.assign(el('tr'),{innerHTML:'<td><b>'+k+'</b></td><td class="n">'+v.n+' men</td><td class="n">'+v.killed+' put down</td><td class="n">'+(v.blows?Math.round(100*v.landed/v.blows):0)+'% landed</td><td class="n">'+v.alive+' standing</td>'}));
  body.append(t2);
 }
}
/* Outfix 6.7.6 — THE ASK (hold.js holdAskWords, S.holdAskModel): who wants out and why they look to him, what he reckons
   in his own words, the countdown, and the two answers. Built once above the tally's body (a button rebuilt under a
   click swallows it); its words are painted on each draw. */
function buildAsk(){
 const A=el('div','hd-ask'),head=el('div','hd-ah'),who=el('span'),left=el('span','hd-ac'),why=el('div','hd-aw'),said=el('div');
 head.append(who,left);
 const row=el('div','hd-row');
 const yes=el('button','hd-yes','BREAK AWAY NOW');yes.title='Do as he says, now';yes.onclick=()=>{if(sim.holdAnswer)sim.holdAnswer('away');};
 const no=el('button',null,'HOLD ON');no.title='Tell him to hold: he will not ask again unless it gets clearly worse';no.onclick=()=>{if(sim.holdAnswer)sim.holdAnswer('hold');};
 row.append(yes,no);A.append(head,why,said,row);
 Object.assign(A,{_who:who,_left:left,_why:why,_said:said,_yes:yes});
 tally.append(A);tally._ask=A;
}
function paintAsk(w     ){
 const A     =tally&&tally._ask;if(!A)return;
 A.style.display=w?'block':'none';if(!w)return;
 A._who.textContent=w.who+(w.keep?' wants to fall back to the keep':' wants to break away');
 A._left.textContent=w.left+' S';
 A._why.textContent='The one they look to: '+w.why.join(', ')+(w.wise?'':' · he reads only the wave in front of them');
 A._said.textContent='';for(const s of w.lines)A._said.append(el('p',null,'"'+s+'"'));
 A._yes.textContent=w.keep?'FALL BACK NOW':'BREAK AWAY NOW';
}
function buildRow(){
 buildAsk();
 tally._body=el('div');tally.append(tally._body);
 const row=el('div','hd-row');tally._row=row;
 const again=el('button',null,'AGAIN');again.title='The same hold, the same seed';again.onclick=()=>{launchOperation(REC.seed,true,JSON.parse(JSON.stringify(REC.settings)));frame();};
 const nseed=el('button',null,'NEW SEED');nseed.onclick=()=>{REC.seed=(Math.random()*1e8|0)+1;launchOperation(REC.seed,true,JSON.parse(JSON.stringify(REC.settings)));frame();};
 const scr=el('button',null,'THE HOLD');scr.onclick=open;
 /* Reckoning 6.7.2 (hold.js holdAnswer): BREAK AWAY is always the player's, two presses within four seconds; HOLD ON answers
    the best man when he says he means to go */
 const away=el('button',null,'BREAK AWAY');away.title='Get them out by the way out this place has (the keep, in the court). Press twice.';
 away.onclick=()=>{if(performance.now()-(away._armed||-1e9)>4000){away._armed=performance.now();away.textContent='BREAK AWAY? PRESS AGAIN';return;}
  away._armed=-1e9;away.textContent='BREAK AWAY';if(sim.holdAnswer)sim.holdAnswer('away');};
 const hold=el('button',null,'HOLD ON');hold.title='Tell him to hold: he will not ask again unless it gets clearly worse';hold.onclick=()=>{if(sim.holdAnswer)sim.holdAnswer('hold');};
 tally._away=away;tally._holdOn=hold;tally._again=again;tally._nseed=nseed;
 row.append(again,nseed,scr,away,hold);tally.append(row);
}
function tick(){try{drawTally();}catch(e){}setTimeout(()=>requestAnimationFrame(tick),500);}

/* L in a man's eyes: the film's light on any battle (drawing only) */
document.addEventListener('keydown',(e     )=>{
 if(e.key!=='l'&&e.key!=='L')return;if(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const G=window.CinderGL;if(!G||!G.active||!(window.CinderPOV&&CinderPOV.active&&CinderPOV.active()))return;
 SIM.settings=SIM.settings||{};SIM.settings.filmLight=!SIM.settings.filmLight;
 try{if(typeof flash==='function')flash(SIM.settings.filmLight?'The film\'s light':'The battle\'s own light');}catch(err){}
});

function boot(){
 if(!screen)build();close();tick();
 const ways=window.CinderPlayHub&&CinderPlayHub.ways;
 if(ways){const g=ways.find((x     )=>x.group==='CLOSE QUARTERS');
  if(g&&!g.items.some((w     )=>w.key==='theHold'))g.items.unshift({key:'theHold',title:'The Hold',isNew:true,open,
   line:'A band of townsfolk, militia, soldiers, men-at-arms or knights holds a churchyard, a castle gate, a bridge or the green against the dead, wave after wave, or against another band. Untrained to master, unarmed to full plate; every man\'s tally.'});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CinderHoldUI={open,close,stands:STANDS,rec:REC,frame};
})();
