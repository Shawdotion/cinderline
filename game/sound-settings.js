/* GENERATED from src/sound-settings.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Your sound 7.147.5: the SOUND panel, the player's own settings for what he hears. A small button by the header's level
   opens it at the side; nothing in it stops the game. It holds the master level (the header's slider, the same one), a
   level for each kind of sound (the battle and the world, the wind, the rain), whether the free camera is a
   microphone standing in the wind, and (On camera) whether what listens is an ear or a camera's microphone. The settings live in the soundscape (soundscape.js CinderSoundscape.prefs) and are
   kept in this browser; this file only draws them. Nothing here touches a battle. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const SS=window.CinderSoundscape;
if(!SS||!SS.prefs||typeof SS.setPrefs!=='function')return;
const $=(s        )=>document.querySelector(s)       ;
const volume=$('#volume');
if(!volume||!volume.parentNode)return;

const css=document.createElement('style');
css.textContent='#soundBtn{font-size:13px;width:34px}'+
 '#soundPanel{position:absolute;top:80px;right:24px;width:268px;padding:16px 18px;z-index:40;background:var(--panel);color:var(--text);border:1px solid var(--line);backdrop-filter:blur(10px);font-size:11px;line-height:1.5}'+
 '#soundPanel h3{margin:0 0 10px;font-size:10px;letter-spacing:1.6px;font-weight:normal;color:var(--muted);display:flex;justify-content:space-between;align-items:center}'+
 '#soundPanel h3 button{border:0;padding:0 4px;font-size:14px;color:var(--muted)}'+
 '#soundPanel label{display:block;margin:9px 0 0}'+
 '#soundPanel .row{display:flex;justify-content:space-between}#soundPanel .row b{font-weight:normal;font-family:monospace;color:var(--accent)}'+
 '#soundPanel input[type=range]{width:100%;margin:3px 0 0;accent-color:var(--accent)}'+
 '#soundPanel .check{display:flex;gap:8px;align-items:flex-start;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}'+
 '#soundPanel .check input{margin:2px 0 0;accent-color:var(--accent)}'+
 '#soundPanel small{display:block;color:var(--muted);font-size:10px;line-height:1.45;margin-top:2px}';
document.head.appendChild(css);

const btn=document.createElement('button');
btn.id='soundBtn';btn.title='Sound settings';btn.setAttribute('aria-label','Sound settings');btn.setAttribute('aria-expanded','false');btn.textContent='⚙';
volume.parentNode.insertBefore(btn,volume.nextSibling);

/* each level 0 to 200 %: 100 % is the battle's own laws, so a slider can take a kind away or lift it over them */
const LEVELS=[['battle','Battle and world','shots, voices, engines, the place'],['wind','Wind','its noise at the ear, the leaves and grass, the streets\' whistle'],['rain','Rain','on what it falls on']];
const panel=document.createElement('div');
panel.id='soundPanel';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Sound settings');
panel.innerHTML='<h3>SOUND <button type="button" aria-label="Close">×</button></h3>'+
 '<label><span class="row">Master <b data-out="master"></b></span><input type="range" min="0" max="100" data-k="master" aria-label="Master level"></label>'+
 LEVELS.map(([k,name,what])=>'<label><span class="row">'+name+' <b data-out="'+k+'"></b></span><input type="range" min="0" max="200" step="5" data-k="'+k+'" aria-label="'+name+' level"><small>'+what+'</small></label>').join('')+
 /* (One ear) the ear's range: how many decibels the screen gives between the place's own quiet and a rifle beside you */
 '<label><span class="row">The ear&#39;s range <b data-out="range"></b></span><input type="range" min="30" max="100" step="5" data-k="range" aria-label="The ear&#39;s range"><small>The decibels your speakers give between the quiet of the place and a rifle beside you. An ear spans some 120; a screen about 50, so the quiet is lifted and every step of loudness above it shared out. At the top, the true decibels: rain under a rifle as it is, too quiet for most rooms.</small></label>'+
 '<label class="check"><input type="checkbox" data-k="micInWind"><span>Camera microphone in the wind<small>On: the free camera hears the wind\'s own noise at its height, as a microphone on a mast would; high over the map that is a strong wind. Off: sheltered, it hears only what the wind moves. A man\'s ears always hear the wind at his head.</small></span></label>'+
 /* (At the ear) the camera microphone's windshield */
 '<label><span class="row">Camera windshield <b data-out="shield"></b></span><select data-k="shield" aria-label="Camera windshield"><option value="none">None</option><option value="foam">Foam</option><option value="fur">Furred basket</option></select><small>What is round the camera&#39;s microphone in the wind: bare, it roars in a breeze; foam takes some 10 to 20 dB off the wind&#39;s noise, a furred basket some 25 to 35.</small></label>'+
 '<label class="check"><input type="checkbox" data-k="hearAs"><span>Hear through a camera<small>On: you hear what a camera at your place would record. Its microphone overloads on a close shot, so the field or the room answering is recorded as loud as the bang, and its automatic level turns down after it and creeps back over seconds, as in the clips people film. Off: an ear with nothing in it.</small></span></label>';
document.body.appendChild(panel);

const pct=(v        )=>Math.round(v*100)+'%';
function show(){
 const P=SS.prefs;
 const m=panel.querySelector('[data-k=master]')       ;m.value=volume.value;(panel.querySelector('[data-out=master]')       ).textContent=volume.value+'%';
 for(const [k] of LEVELS){(panel.querySelector('[data-k='+k+']')       ).value=Math.round(P[k]*100);(panel.querySelector('[data-out='+k+']')       ).textContent=pct(P[k]);}
 (panel.querySelector('[data-k=range]')       ).value=P.range;(panel.querySelector('[data-out=range]')       ).textContent=P.range>=100?'true':P.range+' dB';
 (panel.querySelector('[data-k=micInWind]')       ).checked=!!P.micInWind;
 (panel.querySelector('[data-k=hearAs]')       ).checked=P.hearAs==='camera';
 (panel.querySelector('[data-k=shield]')       ).value=P.shield||'none';(panel.querySelector('[data-out=shield]')       ).textContent=P.shield==='fur'?'furred':P.shield==='foam'?'foam':'bare';
}
panel.addEventListener('input',(e     )=>{
 const t=e.target,k=t&&t.dataset&&t.dataset.k;if(!k)return;
 /* the master is the header's own slider: set it and let game.js keep and apply it as it always has */
 if(k==='master'){volume.value=t.value;volume.dispatchEvent(new Event('input'));}
 else if(k==='micInWind')SS.setPrefs({micInWind:t.checked});
 else if(k==='hearAs')SS.setPrefs({hearAs:t.checked?'camera':'ear'});
 else if(k==='range')SS.setPrefs({range:+t.value});
 else if(k==='shield')SS.setPrefs({shield:t.value});
 else SS.setPrefs({[k]:t.value/100});
 show();
});
volume.addEventListener('input',()=>{if(!panel.classList.contains('hidden'))show();});
const open=(on         )=>{panel.classList.toggle('hidden',!on);btn.setAttribute('aria-expanded',String(on));if(on)show();};
btn.addEventListener('click',()=>open(panel.classList.contains('hidden')));
(panel.querySelector('h3 button')       ).addEventListener('click',()=>open(false));
document.addEventListener('keydown',(e     )=>{if(e.key==='Escape'&&!panel.classList.contains('hidden'))open(false);});
(window       ).CinderSoundPanel={open,show};
})();
