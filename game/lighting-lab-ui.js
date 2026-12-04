/* GENERATED from src/lighting-lab-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ (function(){
const $=(id     )     =>document.getElementById(id),frame     =document.querySelector('iframe');let lab     =null,soundOn=true;
const message=(text     )=>{$('message') .textContent=text;};
function configure(){lab?.configure({weapon:$('weapon') .value,posture:$('posture') .value,time:$('time') .value,weather:$('weather') .value,lighting:$('lighting') .value,speed:$('speed') .value,holdLight:$('holdLight') .checked});}
async function action(fn     ){try{await fn();refresh();}catch(e){message('Could not start audio. Try Sound on again, or mute and fire silently.');console.error(e);}}
frame.addEventListener('load',()=>{
 const load=(src     )=>new Promise((resolve,reject)=>{const script=frame.contentDocument .createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;frame.contentDocument .body.append(script);});
 (async()=>{try{await load('lab-controller.js');await load('lighting-lab-scene.js');lab=frame.contentWindow .lightLab;configure();lab.zoom($('zoom') .value);for(const b of document.querySelectorAll('button'))b.disabled=false;message('Fire once to see and hear a shot. Try live fire, then switch posture.');refresh();}catch(e){message('The range could not load. Run node serve.cjs and reload this page.');console.error(e);}})();
});
for(const id of ['weapon','posture','time','weather','lighting','speed','holdLight'])$(id) .addEventListener('change',configure);
$('fire') .onclick=()=>action(()=>lab.fire());$('live') .onclick=()=>action(()=>lab.live());$('reload') .onclick=()=>action(()=>lab.reload());
$('freeze') .onclick=()=>{lab.freeze();refresh();};$('rotate') .onclick=()=>lab.rotate();$('reset') .onclick=()=>{lab.reset();refresh();};
$('cover') .onclick=()=>{$('cover') .textContent=lab.cover()?'Restore wall':'Remove wall';};
$('sound') .onclick=()=>action(async()=>{soundOn=!soundOn;await lab.sound(soundOn);$('sound') .textContent=soundOn?'Sound on':'Sound muted';$('sound') .setAttribute('aria-pressed',soundOn       );});
$('volume') .oninput=()=>lab?.volume(Number($('volume') .value)/100);$('zoom') .oninput=()=>lab?.zoom($('zoom') .value);
function refresh(){if(!lab)return;const s=lab.status();$('weaponTitle') .textContent=s.weapon+' / '+s.caliber;$('soundProfile') .textContent=s.sound+' · '+s.lights+' active lights';$('activity') .textContent=s.frozen?'Frozen':s.reload?'Reloading · '+s.reload.toFixed(1)+'s':s.action;$('pose') .textContent=({stand:'Standing',crouch:'Crouched',prone:'Prone'}       )[s.posture];$('ammo') .textContent=s.rounds+' / '+s.reserve+' reserve';$('shots') .textContent=s.shots;$('audioState') .textContent='Audio: '+s.audio;$('live') .textContent=s.continuous?'Stop firing':'Live fire';$('live') .setAttribute('aria-pressed',s.continuous);$('freeze') .textContent=s.frozen?'Resume':'Freeze';$('freeze') .setAttribute('aria-pressed',s.frozen);}
setInterval(refresh,100);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&lab){const s=lab.status();if(!s.frozen)lab.freeze();}});
})();
