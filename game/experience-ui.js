/* GENERATED from src/experience-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Skills, quirks and ammunition in the PERSON / EQUIPMENT panel.

   The point of showing the skill vector rather than one training number is that it is honest
   about what the simulation is doing: a man is good at some of this and not at others, what he
   has learned in this battle is a fraction of a per cent, and the quirks are labelled with
   whether training can do anything about them at all. */
(function(){
'use strict';

const css=document.createElement('style');
css.textContent=`
#unitInfoPanel .skill-row{display:grid;grid-template-columns:94px 1fr 34px;gap:6px;
 align-items:center;margin:3px 0;font-size:10px}
#unitInfoPanel .skill-bar{height:5px;background:#dde3dc;border-radius:3px;overflow:hidden;position:relative}
#unitInfoPanel .skill-bar i{display:block;height:100%;background:#7d9d86}
#unitInfoPanel .skill-bar u{position:absolute;top:0;height:100%;background:#c7a86a;text-decoration:none}
#unitInfoPanel .skill-value{text-align:right;color:#6d7f84;font-family:monospace}
#unitInfoPanel .quirk{border-top:1px solid #dbe2da;padding:5px 0;font-size:10px;line-height:1.5}
#unitInfoPanel .quirk b{display:inline;margin:0}
#unitInfoPanel .quirk.strength b{color:#41705a}
#unitInfoPanel .quirk.limitation b{color:#8a5b47}
#unitInfoPanel .quirk em{color:#6f8288;font-style:normal;font-size:9px;letter-spacing:.05em}
#unitInfoPanel .ammo-state{font-family:monospace;letter-spacing:.08em}
#unitInfoPanel .ammo-state.GREEN{color:#3f7355}#unitInfoPanel .ammo-state.AMBER{color:#8a6a33}
#unitInfoPanel .ammo-state.RED,#unitInfoPanel .ammo-state.BLACK{color:#9c4c3c}
#unitInfoPanel .mags{display:flex;gap:2px;flex-wrap:wrap;margin-top:4px}
#unitInfoPanel .mags i{width:7px;height:16px;border:1px solid #9fb0ac;border-radius:1px;
 display:block;position:relative;background:#eef2ee}
#unitInfoPanel .mags i b{position:absolute;bottom:0;left:0;right:0;background:#7d9d86;display:block}
`;
document.head.append(css);

function skillsHTML(profile     ){
 if(!profile)return'';
 const rows=profile.skills.map((s     )=>{
  const learned=Math.max(0,s.learned);
  const base=Math.max(0,s.value-learned);
  return`<div class="skill-row" title="${s.note}${learned>0.0005?' — learned '+(learned*100).toFixed(1)+'% here':''}">
   <span>${s.label}</span>
   <span class="skill-bar"><i style="width:${(base*100).toFixed(1)}%"></i>
    <u style="left:${(base*100).toFixed(1)}%;width:${(learned*100).toFixed(1)}%"></u></span>
   <span class="skill-value">${Math.round(s.value*100)}</span></div>`;
 }).join('');
 const quirks=profile.quirks.map((q     )=>
  `<div class="quirk ${q.kind}"><b>${q.label}</b> · <em>${q.trainable}</em><br>${q.note}</div>`).join('');
 return`<p><b>Ability</b><br><small>Each part is earned by doing that particular thing. The lighter
  segment is what this battle has taught him so far.</small></p>${rows}
  <p><b>Individual traits</b><br><small>Drawn from this man alone. Training mitigates some of them
  and removes none of them.</small></p>${quirks}`;
}

function ammunitionHTML(u     ){
 if(!u||!u.magazines)return'';
 const size=sim.magazineSize(u);
 const mags=u.magazines.slice().sort((a     ,b     )=>b.rounds-a.rounds).slice(0,14)
  .map((m     )=>`<i title="${m.rounds} rounds"><b style="height:${Math.round(m.rounds/size*100)}%"></b></i>`).join('');
 const spare=(u.spareMagazines||[]).length;
 return`<p><b>Ammunition</b> <span class="ammo-state ${u.ammoState||'GREEN'}">${u.ammoState||'GREEN'}</span><br>
  ${u.rounds} in the weapon · ${u.magazines.length} magazines in his pouches · ${u.reserveRounds} rounds
  ${spare?'<br>'+spare+' magazines carried as the section reserve':''}
  ${u.conserving?'<br>Conserving: short bursts, longer pauses':''}</p>
  <div class="mags">${mags}</div>`;
}

/* describePerson is a plain global in unit-info.js; portrait-ui.js wraps it for the pictures
   and this wraps that, so the panel reads picture, identity, ability, ammunition. */
if(typeof describePerson==='function'){
 const previous=describePerson;
 describePerson=function(u     ,p     ){
  const body=previous(u,p);
  if(!p||!sim.personProfile)return body;
  const extra=skillsHTML(sim.personProfile(u))+ammunitionHTML(u);
  // Slot it in before the closing rule the original writes.
  return body.replace(/<hr>\s*$/,'')+extra+'<hr>';
 };
}
})();
