/* GENERATED from src/sound-settings.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Your sound 7.147.5: the SOUND panel, the player's own settings for what he hears. A small button by the header's level
   opens it at the side; nothing in it stops the game. It holds the master level (the header's slider, the same one), a
   level for each kind of sound (the battle and the world, the wind, the rain), whether the free camera is a
   microphone standing in the wind, and (On camera) whether what listens is an ear or a camera's microphone (On air 7.296: a
   camera by default, and an icon on the top bar beside the gear that swaps them). The settings live in the soundscape
   (soundscape.js CinderSoundscape.prefs) and are kept in this browser; this file only draws them. Nothing here touches a
   battle.
   (Both ears 7.300) And the radio's: the two sides' nets each in its own half of the head or not, whose half is the left,
   where a station is in its half, how much quieter a far one is, and the radio's level (the radio panel's own slider, the
   same one, as the master is the header's). */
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
 '#hearBtn{width:34px;padding:0;display:inline-flex;align-items:center;justify-content:center}#hearBtn svg{width:16px;height:16px;display:block}'+
 '#soundPanel{position:absolute;top:80px;right:24px;width:268px;max-height:calc(100vh - 100px);overflow:auto;padding:16px 18px;z-index:40;background:var(--panel);color:var(--text);border:1px solid var(--line);backdrop-filter:blur(10px);font-size:11px;line-height:1.5}'+
 '#soundPanel h4{margin:16px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:10px;letter-spacing:1.6px;font-weight:normal;color:var(--muted)}'+
 '#soundPanel h4+.check{margin-top:6px;padding-top:0;border-top:0}#soundPanel .off{opacity:.45}'+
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

/* (On air 7.296) What listens, on the top bar beside the gear: a camera (lit, the default) or an ear. One click swaps
   them; it is the panel's own check (SS.prefs.hearAs), so either shows what the other set. Drawn as small line pictures
   in the button's own colour, so the night pass and the hover colour reach them as they reach the text buttons. */
const HEAR_SVG     ={
 /* (2026-12-08) a microphone, not a camera: what is heard is the camera's microphone, and a microphone says so */
 camera:'<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5.6" y="1.4" width="4.8" height="8" rx="2.4"/><path d="M3.4 7.6a4.6 4.6 0 0 0 9.2 0"/><path d="M8 12.2v2.4M5.6 14.6h4.8"/></svg>',
 ear:'<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4.4 6.3a3.8 3.8 0 1 1 7.6 0c0 2.1-1.7 2.7-2.5 3.8-.7 1-.6 2.3-1.7 3.1a2.1 2.1 0 0 1-3.1-.9"/><path d="M6.7 6.5a1.5 1.5 0 0 1 3 0c0 1-.9 1.3-1.4 1.9"/></svg>'};
const hear=document.createElement('button');
hear.id='hearBtn';hear.type='button';
volume.parentNode.insertBefore(hear,btn);
function syncHear(){
 const cam=SS.prefs.hearAs==='camera';
 hear.innerHTML=HEAR_SVG[cam?'camera':'ear'];hear.classList.toggle('on',cam);hear.setAttribute('aria-pressed',String(cam));
 hear.title=cam?'Hearing through a camera: its microphone overloads on a close shot and its level pumps, as in filmed clips. Click: an ear':'Hearing as an ear, with nothing in it. Click: through a camera';
 hear.setAttribute('aria-label',cam?'Hearing through a camera':'Hearing as an ear');
}
hear.addEventListener('click',()=>{SS.setPrefs({hearAs:SS.prefs.hearAs==='camera'?'ear':'camera'});syncHear();if(!panel.classList.contains('hidden'))show();});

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
 '<label class="check"><input type="checkbox" data-k="hearAs"><span>Hear through a camera<small>On (the default, and the camera on the top bar): you hear what a camera at your place would record. Its microphone overloads on a close shot, so the field or the room answering is recorded as loud as the bang, and its automatic level turns down after it and creeps back over seconds, as in the clips people film. Off: an ear with nothing in it.</small></span></label>'+
 /* (Both ears 7.300) the radio: radio-ears.js reads these as it places each line, so a change is heard at once */
 '<h4>RADIO</h4>'+
 '<label class="check"><input type="checkbox" data-k="radioSplit"><span>Each side&#39;s net in its own ear<small>On: our net in one half of your head and theirs in the other, both at once, as a signaller wears two nets. Off: our own net only, one line at a time, in both ears alike. Honest (the director) keeps to our own net either way.</small></span></label>'+
 '<label data-radio><span class="row">On the left <b data-out="radioLeft"></b></span><select data-k="radioLeft" aria-label="Whose net is on the left"><option value="blue">Ours (blue)</option><option value="red">Theirs (red)</option></select></label>'+
 '<label data-radio><span class="row">Each station <b data-out="radioPlace"></b></span><select data-k="radioPlace" aria-label="Where each station is heard"><option value="placed">Where he stands</option><option value="middle">From its half&#39;s middle</option><option value="cups">In its earphone only</option></select><small>Where he stands: a man ahead of you (or under the middle of the view) a little off the middle, one off to the side at the ear, so two at once are two people in two places, and they move as he moves. From the middle: all of a side from one place. Earphone only: a side wholly in one earphone and nothing of it in the other, as a split headset gives it.</small></label>'+
 '<label data-radio><span class="row">Farther is quieter <b data-out="radioFar"></b></span><input type="range" min="0" max="12" step="1" data-k="radioFar" aria-label="How much quieter a far station is"><small>How much quieter a station ten times as far away is. A voice in the open falls 20 dB; the radio keeps every station readable, so 6 by default, and never more than two tenfolds&#39; worth. 0: distance changes nothing.</small></label>'+
 '<label><span class="row">Radio level <b data-out="radioLevel"></b></span><input type="range" min="0" max="100" data-k="radioLevel" aria-label="Radio level"><small>The radio panel&#39;s own slider (COMMS), kept between visits.</small></label>';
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
 const two=P.radioSplit!==false,out=(k        ,v        )=>{(panel.querySelector('[data-out='+k+']')       ).textContent=v;};
 (panel.querySelector('[data-k=radioSplit]')       ).checked=two;
 for(const el of panel.querySelectorAll('[data-radio]')       ){el.classList.toggle('off',!two);for(const c of el.querySelectorAll('select,input'))c.disabled=!two;}
 (panel.querySelector('[data-k=radioLeft]')       ).value=P.radioLeft==='red'?'red':'blue';out('radioLeft',P.radioLeft==='red'?'theirs':'ours');
 (panel.querySelector('[data-k=radioPlace]')       ).value=P.radioPlace||'placed';out('radioPlace',P.radioPlace==='middle'?'middle':P.radioPlace==='cups'?'earphone':'placed');
 (panel.querySelector('[data-k=radioFar]')       ).value=P.radioFar;out('radioFar',P.radioFar>0?P.radioFar+' dB':'none');
 const lv=Math.round((Number.isFinite(P.radioLevel)?P.radioLevel:.85)*100);(panel.querySelector('[data-k=radioLevel]')       ).value=lv;out('radioLevel',lv+'%');
}
panel.addEventListener('input',(e     )=>{
 const t=e.target,k=t&&t.dataset&&t.dataset.k;if(!k)return;
 /* the master is the header's own slider: set it and let game.js keep and apply it as it always has */
 if(k==='master'){volume.value=t.value;volume.dispatchEvent(new Event('input'));}
 else if(k==='micInWind')SS.setPrefs({micInWind:t.checked});
 else if(k==='hearAs'){SS.setPrefs({hearAs:t.checked?'camera':'ear'});syncHear();}
 else if(k==='range')SS.setPrefs({range:+t.value});
 else if(k==='shield')SS.setPrefs({shield:t.value});
 else if(k==='radioSplit')SS.setPrefs({radioSplit:t.checked});
 else if(k==='radioLeft'||k==='radioPlace')SS.setPrefs({[k]:t.value});
 else if(k==='radioFar')SS.setPrefs({radioFar:+t.value});
 /* the radio's level is the radio panel's slider: set it and let comms-ui.js apply and keep it */
 else if(k==='radioLevel'){const r=document.querySelector('#radioLevel')       ;if(r){r.value=t.value;r.dispatchEvent(new Event('input'));}else SS.setPrefs({radioLevel:t.value/100});}
 else SS.setPrefs({[k]:t.value/100});
 show();
});
volume.addEventListener('input',()=>{if(!panel.classList.contains('hidden'))show();});
const open=(on         )=>{panel.classList.toggle('hidden',!on);btn.setAttribute('aria-expanded',String(on));if(on)show();};
btn.addEventListener('click',()=>open(panel.classList.contains('hidden')));
(panel.querySelector('h3 button')       ).addEventListener('click',()=>open(false));
document.addEventListener('keydown',(e     )=>{if(e.key==='Escape'&&!panel.classList.contains('hidden'))open(false);});
syncHear();
(window       ).CinderSoundPanel={open,show,syncHear,isOpen:()=>!panel.classList.contains('hidden')};
})();
