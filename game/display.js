/* GENERATED from src/display.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — what is drawn over the battle, and what is not.

   The overlay grew one helpful line at a time: where a fire mission is going to land and the dashed line
   down to it, an aircraft's run, the thread from a recovery team to its man, a section's plan, the ring
   round every report, the tags on the wounded, the fence round a minefield somebody has found. Each is
   worth having and all of them at once is a screen that is hard to look at. Each kind can now be put
   away, and the choice is remembered on this machine.

   Presentation only: nothing here is read by the simulation, and a thing not drawn is still there. */
(function(){
'use strict';
const KEY='cinderline.display';
const ITEMS=[
 {key:'support',label:'Fire support',note:'Where missions are aimed, rounds in the air and the dashed line down to where they will land, aircraft on their run.'},
 {key:'plans',label:'Plans and orders',note:'Routes of selected men, the marks where orders were given, the command overlay’s lines and report rings.'},
 {key:'labels',label:'Labels',note:'Names over buildings, sites being built and facilities.'},
 /* (Quarters) a gun on the floor is a speck from the map's height (gl-world.ts) */
 {key:'floorarms',label:'Weapons on the floor',note:'In a round with weapons lying about, a pale line under each one and under each magazine, so that they show from above. The men do not see the lines.'},
 {key:'medical',label:'Aid posts and triage',note:'The collection point’s marker and the coloured tags on the wounded in its rows.'},
 {key:'recovery',label:'Recovery and airborne',note:'The recovery team’s threads, landing sites, and the drop lines under parachutes.'},
 {key:'minefields',label:'Known mines',note:'Mines and lanes your side knows of, and ground it suspects.'},
 {key:'canopy',label:'Tree crowns',note:'Off, the crowns are drawn faint so the men under them can be seen. The leaves still hide them from the enemy.'},
 /* (Pristan 7.10) the roofs, and the lift that opens a building your side knows men are in (gl-world.js THE LIFT) */
 {key:'roofs',label:'Roofs',note:'Roofs over the buildings, lifted away (the walls cut to the waist) over men your side knows are inside. Off, every building is open from above, as before.'},
 {key:'power',label:'Power lines',note:'Poles, wires and street lamps.'},
 {key:'weather',label:'Rain and snow',note:'Falling precipitation. The weather itself is unchanged.'}
];
const state=(()=>{try{return JSON.parse(localStorage.getItem(KEY)       )||{};}catch(e){return{};}})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
const API     ={
 items:ITEMS,
 on(key     ){return state[key]!==false;},
 set(key     ,value     ){state[key]=!!value;save();API.version++;for(const f of listeners)try{f(key,!!value);}catch(e){}},
 version:0
};
const listeners       =[];API.listen=(f     )=>listeners.push(f);
window.CinderDisplay=API;
if(typeof document==='undefined')return;

/* ---- the panel ------------------------------------------------------------------------------------- */
const panel=document.createElement('aside');
panel.id='displayPanel';panel.className='hidden tactical-panel';
panel.innerHTML='<b>WHAT IS DRAWN</b><p class="dp-note">Overlays over the battle. Turning one off changes nothing in the battle.</p><div id="displayItems"></div>';
document.body.append(panel);
const css=document.createElement('style');
css.textContent=`
#displayPanel{right:14px;top:120px;width:300px}
#displayPanel .dp-note{font-size:9px;color:#7e8b78;margin:2px 0 8px;line-height:1.5}
#displayPanel label.dp-item{display:grid;grid-template-columns:18px 1fr;gap:4px 6px;align-items:start;padding:5px 0;border-top:1px solid #d3dcd8;cursor:pointer}
#displayPanel label.dp-item input{margin:2px 0 0}
#displayPanel label.dp-item span{font-size:11px;letter-spacing:.04em;color:#3d565e}
#displayPanel label.dp-item small{grid-column:2;font-size:9px;line-height:1.45;color:#7e8b78}
`;
document.head.append(css);
const list     =panel.querySelector('#displayItems');
for(const it of ITEMS){
 const row=document.createElement('label');row.className='dp-item';
 row.innerHTML='<input type="checkbox"><span></span><small></small>';
 row.querySelector('span') .textContent=it.label;row.querySelector('small') .textContent=it.note;
 const box     =row.querySelector('input');box.checked=API.on(it.key);
 box.onchange=()=>API.set(it.key,box.checked);
 list.append(row);
}
function open(){panel.classList.toggle('hidden');panel.classList.remove('ui-dismissed');}
/* Into the rail's DISPLAY group, beside "All panels". */
function place(){
 const groups=[...document.querySelectorAll('.ui-group-wrap')];
 const wrap=groups.find(g=>/DISPLAY/.test(g.querySelector('.ui-group-label')?.textContent||''));
 const body=wrap&&wrap.querySelector('.ui-group-body');
 if(!body)return false;
 const b=document.createElement('button');b.type='button';b.id='displayButton';b.title='What is drawn over the battle';
 b.setAttribute('aria-label','What is drawn');
 b.innerHTML='<span class="ui-dot">◐</span><span class="ui-text">What is drawn</span><span class="ui-key"></span>';
 b.onclick=open;body.prepend(b);
 return true;
}
if(!place()){const t=setInterval(()=>{if(place())clearInterval(t);},300);setTimeout(()=>clearInterval(t),5000);}
if(window.CinderPanels)window.CinderPanels.register({id:'display',el:panel,label:'What is drawn'});
})();
