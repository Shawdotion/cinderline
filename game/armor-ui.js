/* GENERATED from src/armor-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ARMOR panel: subsystem state, crew condition, and the arithmetic behind the last hit.

   The point of showing the resolution rather than a damage number is that every field here is
   the value the simulation actually used — plate, obliquity, effective thickness, penetration
   and the rolled chance — so a surprising outcome can be checked rather than guessed at. */
const armorButton=document.createElement('button');
armorButton.id='armorButton';armorButton.type='button';armorButton.textContent='ARMOR';
armorButton.title='Vehicle subsystems, crew and hit resolution';
document.querySelector('.top-right') .append(armorButton);

const armorPanel=document.createElement('aside');
armorPanel.id='armorPanel';armorPanel.className='hidden';
armorPanel.innerHTML='<b>ARMOR STATUS</b><label>Inspect vehicle<select id="inspectVehicle"></select></label><div id="armorBody"></div>';
document.body.append(armorPanel);
armorButton.onclick=()=>{armorPanel.classList.toggle('hidden');drawArmorPanel();};

const armorStyle=document.createElement('style');
armorStyle.textContent=`
#armorPanel{position:absolute;left:12px;top:180px;width:322px;max-height:calc(100vh - 290px);
 overflow:auto;padding:12px;background:#f5f7f2f7;border:1px solid #a4b9b5;border-radius:5px;
 z-index:25;font:11px Arial;color:#354e57}
#armorPanel b{display:block;margin-bottom:8px;letter-spacing:1px}
#armorPanel select{width:100%;margin:5px 0 10px;padding:5px;background:white;color:#354e57}
#armorPanel h4{margin:12px 0 6px;font:9px Arial;letter-spacing:.12em;color:#7b8f91;font-weight:400}
#armorPanel .arm-status{font:12px Arial;letter-spacing:.08em;padding:5px 7px;border-radius:3px;
 background:#e3eae1;color:#3f5a4a;display:block}
#armorPanel .arm-status.warn{background:#f0e4d2;color:#7a5a30}
#armorPanel .arm-status.bad{background:#eed7cf;color:#8a4633}
#armorPanel .arm-row{display:grid;grid-template-columns:104px 1fr 38px;gap:6px;align-items:center;
 margin:3px 0;font-size:10px}
#armorPanel .arm-row i{display:block;height:5px;background:#d5ddd4;border-radius:3px;overflow:hidden}
#armorPanel .arm-row i>u{display:block;height:100%;background:#7c9a80}
#armorPanel .arm-row.hurt i>u{background:#c39a5c}
#armorPanel .arm-row.gone i>u{background:#b4705c}
#armorPanel .arm-row span:last-child{text-align:right;color:#7b8f91}
#armorPanel table{width:100%;border-collapse:collapse;font-size:10px;margin:4px 0}
#armorPanel td,#armorPanel th{padding:3px 2px;text-align:left;border-bottom:1px solid #d3dcd8;font-weight:400}
#armorPanel th{color:#7b8f91;font-size:9px;letter-spacing:.06em}
#armorPanel td.num{text-align:right;font-variant-numeric:tabular-nums}
#armorPanel .arm-crew{display:grid;grid-template-columns:52px 1fr 74px;gap:5px;font-size:10px;
 padding:4px 0;border-bottom:1px solid #d3dcd8}
#armorPanel .arm-crew em{font-style:normal;color:#7b8f91}
#armorPanel .arm-crew .Able{color:#4d7355}
#armorPanel .arm-crew .Wounded{color:#9a7434}
#armorPanel .arm-crew .Unconscious{color:#7b6a9a}
#armorPanel .arm-crew .Dead{color:#a1533c}
#armorPanel .arm-note{font-size:9px;line-height:1.55;color:#7e8b78;margin-top:4px}
#armorPanel details{margin-top:10px}
#armorPanel summary{font-size:9px;letter-spacing:.1em;color:#7b8f91;cursor:pointer}
#armorPanel .arm-class{font-size:10px;color:#6c8079;margin:0 0 7px;letter-spacing:.06em}
#armorPanel .arm-gun{font-size:11px;color:#41575f;margin:2px 0 6px}
#armorPanel .arm-effect{display:block;font-size:9px;color:#82706a;margin-top:2px}
`;
document.head.append(armorStyle);

const armorSelect     =document.querySelector('#inspectVehicle');
/* Rebuilding the body every tick would reset the scroll position, any text selection and the
   open state of the chances table, so it is only rewritten when something in it changed. */
let armorRoster='',armorPick='',armorSignature='',chancesOpen=false;
armorSelect.onchange=()=>{armorPick=armorSelect.value;armorSignature='';drawArmorPanel();};

function armorVehicles(){return (sim.vehicles||[]).filter((v     )=>!v.editorRemoved);}
function armorMm(metres     ){return (metres*1000).toFixed(1)+' mm';}
function armorPct(value     ){return Math.round(value*100)+'%';}

function armorBar(label     ,value     ,note      ){
 const cls=value<=0?'gone':value<1?'hurt':'';
 return `<div class="arm-row ${cls}"><span>${label}</span><i><u style="width:${Math.max(0,Math.min(1,value))*100}%"></u></i><span>${note??armorPct(value)}</span></div>`;
}

/* What each plate stops, at a square hit, against the two threats on this battlefield. The
   numbers come from the same functions the projectile path calls. */
/* What each plate stops, at a square hit, against every threat on this battlefield. Every
   number comes from the same two functions the projectile path calls, so the table cannot
   drift away from what the simulation actually does. */
function threatTable(v     ){
 const M=CinderSim.Simulation.armorModel,W=CinderSim.Simulation.weaponProfiles;
 const round=(gun     ,nature     )=>{const a=W[gun].natures[nature];
  return{round:a.round,penetration:a.penetration,muzzle:a.speed,mass:a.mass,
   energy:.5*a.mass*a.speed*a.speed};};
 const threats=[
  ['5.56',{mass:.004,energy:1548}],
  ['7.62',{mass:.0095,energy:3351}],
  ['HEAT',{kind:'rocket'}],
  ['30 AP',round('falconet30','ap')],
  ['120 AP',round('culverin120','ap')]
 ];
 const rows=['front','side','rear','top'].map(face=>{
  const plate=(v.armor?.[face]??M.plate[face]);
  const cells=threats.map(([,p])=>{
   const c=sim.vehiclePerforationChance(sim.vehiclePenetration(p)/plate);
   return `<td class="num">${c<=0?'—':armorPct(c)}</td>`;}).join('');
  return `<tr><td>${face}</td><td class="num">${armorMm(plate)}</td>${cells}</tr>`;
 }).join('');
 return `<table><tr><th>Plate</th><th>RHA eq.</th>${threats.map(t=>'<th>'+t[0]+'</th>').join('')}</tr>${rows}</table>`
  +`<p class="arm-note">Perforation chance for a square hit at muzzle energy. Obliquity divides
    the plate by the cosine of the impact angle, so a glancing round sees considerably more
    armour than this, and a kinetic round that has flown a long way arrives with less.</p>`;
}

function hitRecord(hit     ){
 if(!hit)return '<p class="arm-note">No hits recorded on this vehicle.</p>';
 if(hit.outcome==='near burst')
  return `<p>Near burst at ${Math.round(hit.time)}s — ${hit.label}.</p>`
   +(hit.effects.length?`<span class="arm-effect">${hit.effects.join(' · ')}</span>`:'');
 const verdict=hit.outcome==='perforated'?'Perforated':hit.outcome==='ricochet'?'Deflected':
  hit.outcome==='dud'?'Warhead failed':'Stopped by the plate';
 return `<table>
  <tr><td>Struck</td><td class="num">${hit.face} ${hit.band} · ${hit.label}</td></tr>
  <tr><td>Impact angle</td><td class="num">${Math.round(Math.acos(Math.min(1,hit.cos))*180/Math.PI)}° off normal</td></tr>
  <tr><td>Plate</td><td class="num">${armorMm(hit.plate)}</td></tr>
  <tr><td>Effective</td><td class="num">${armorMm(hit.effective)}</td></tr>
  <tr><td>Penetration</td><td class="num">${armorMm(hit.penetration)}</td></tr>
  <tr><td>Chance</td><td class="num">${armorPct(hit.chance)}</td></tr>
  <tr><td>Result</td><td class="num">${verdict}</td></tr>
  </table>`+(hit.effects.length?`<span class="arm-effect">${hit.effects.join(' · ')}</span>`:'');
}

function drawArmorPanel(){
 if(armorPanel.classList.contains('hidden')||!sim.vehicleReport)return;
 const all=armorVehicles();
 const signature=sim.operationSeed+':'+all.map((v     )=>v.id).join(',');
 if(signature!==armorRoster){
  armorRoster=signature;armorSelect.replaceChildren();
  for(const v of all){const o=document.createElement('option');o.value=String(v.id);
   o.textContent=`${(window.sideLabel?sideLabel(v.team):(v.team?'RED':'BLUE'))} / ${(sim.vehicleClass?sim.vehicleClass(v).name:'Armor')} / ${v.id}`;armorSelect.append(o);}
 }
 // Follow the selection when the player clicks a vehicle on the field.
 const chosen=selected.find((id     )=>all.some((v     )=>v.id===id));
 if(chosen!==undefined&&String(chosen)!==armorPick)armorPick=String(chosen);
 if(!all.some((v     )=>String(v.id)===armorPick))armorPick=all.length?String(all[0].id):'';
 armorSelect.value=armorPick;
 const v=all.find((x     )=>String(x.id)===armorPick);
 const body     =document.querySelector('#armorBody');
 if(!v){body.textContent='No vehicles on this battlefield.';return;}
 const r=sim.vehicleReport(v),M=CinderSim.Simulation.armorModel;
 const stamp=JSON.stringify(r);
 if(stamp===armorSignature)return;
 armorSignature=stamp;
 const severity=['DESTROYED','KNOCKED OUT','CREW INCAPACITATED','BURNING'].includes(r.status)?'bad':
  r.status==='OPERATIONAL'?'':'warn';
 body.innerHTML=
  `<p class="arm-class">${r.className} · ${r.role}</p>`
  +`<span class="arm-status ${severity}">${r.status}${r.fire>0?' · FIRE '+armorPct(r.fire):''}${r.buttoned?' · BUTTONED UP':''}</span>`
  +'<h4>CAPABILITY</h4>'
  +armorBar('Hull integrity',r.structure)
  +armorBar('Mobility',r.mobility)
  +armorBar('Armament',r.firepower)
  +armorBar('Observation',r.observation)
  +armorBar('Turret drive',r.systems.turretDrive,r.slewing?'SLEWING':armorPct(r.systems.turretDrive))
  +'<h4>ARMAMENT</h4>'
  +`<p class="arm-gun">${r.gun||'—'}</p>`
  +(r.ammo?Object.entries     (r.ammo).map(([k,left])=>{
    const nature=CinderSim.Simulation.weaponProfiles[v.weaponId].natures[k];
    return armorBar(nature.label,Math.min(1,left/Math.max(1,nature.rounds)),
     (k===r.nature?'▸ ':'')+left);}).join('')
   :armorBar('Ammunition',Math.min(1,r.rounds/40),r.rounds+' rds'))
  +(sim.loadoutNote&&sim.loadoutNote(v)?`<p class="arm-note">Loaded out: ${sim.loadoutNote(v)}</p>`:'')
  +`<p class="arm-note">${r.rounds?'In the breech: '+r.rounds+' × '+
    (r.nature&&CinderSim.Simulation.weaponProfiles[v.weaponId].natures?
     CinderSim.Simulation.weaponProfiles[v.weaponId].natures[r.nature].label:'rounds'):'Breech empty'}
    · ${r.totalAmmo} carried · turret ${(r.traverse*180/Math.PI).toFixed(0)}°/s</p>`
  +'<h4>CREW</h4>'
  /* What the crew's condition means for the vehicle, in a sentence. A status of DEGRADED tells
     the player nothing he can act on; "no loader: the commander is loading, at about two rounds
     a minute" tells him whether to keep this vehicle in the line. */
  +(r.crewNote?`<p class="arm-note">${r.crewNote}</p>`:'')
  +r.crew.map((c     )=>`<div class="arm-crew"><em>${c.station}</em><span>${c.name}${c.station!==c.role?' ('+c.role+')':''}</span>
    <span class="${c.condition}">${c.dismounted?'Dismounted':c.condition}</span>
    ${c.cause?`<em></em><span class="arm-effect">${c.cause}</span><span></span>`:''}</div>`).join('')
  +'<h4>SUBSYSTEMS</h4>'
  +M.systems.map((k     )=>armorBar(M.systemLabel[k],r.systems[k],r.systems[k]<=0?'OUT':armorPct(r.systems[k]))).join('')
  +'<h4>LAST HIT</h4>'+hitRecord(r.lastHit)
  +`<details ${chancesOpen?'open':''}><summary>ARMOUR AND PERFORATION CHANCES</summary>`+threatTable(v)
  +`<p class="arm-note">Plate values are scenario parameters in metres of rolled-homogeneous-armour
     equivalent, not a protection database. No spaced, slat, composite or reactive armour is
     modelled. Shaped-charge penetration is a fixed figure; kinetic penetration follows live
     impact velocity. Crew condition is a single severity per station, not a body model.</p></details>`;
 const details=body.querySelector('details');
 if(details)details.ontoggle=()=>{chancesOpen=details.open;};
}

/* Field overlay. A vehicle that has stopped for a reason should look like it. */
if(typeof districtVehicle==='function'){
 const priorVehicleDraw=districtVehicle;
 districtVehicle=function(v     ){
  priorVehicleDraw(v);
  if(!sim.vehicleStatus||v.editorRemoved)return;
  const status=sim.vehicleStatus(v),D=drawnAt(v);
  if(v.fire>0){
   const f=project(D.x,D.y,2.4);
   ctx.fillStyle='#8d5a3c'+(v.fire>.5?'cc':'88');
   ctx.beginPath();
   ctx.ellipse(f.x+Math.sin(sim.time*3)*3,f.y-8-v.fire*8,6+v.fire*6,10+v.fire*10,0,0,7);
   ctx.fill();
  }
  if(status==='OPERATIONAL')return;
  const p=project(D.x,D.y,3.1);
  ctx.textAlign='center';ctx.font='7px Arial';
  ctx.fillStyle=['DESTROYED','KNOCKED OUT','CREW INCAPACITATED','BURNING'].includes(status)?'#a1533c':'#8a6a33';
  ctx.fillText(status,p.x,p.y-6);
  // One pip per crewman, so losing people reads at a glance without opening a panel.
  if(v.crew){
   v.crew.forEach((c     ,i     )=>{
    ctx.fillStyle=c.dismounted?'#8fa0a8':c.condition==='Dead'?'#a1533c':
     c.condition==='Unconscious'?'#7b6a9a':c.condition==='Wounded'?'#b08a3c':'#5d8463';
    ctx.fillRect(p.x-9+i*7,p.y-2,5,3);
   });
  }
 };
}

setInterval(()=>{
 if(!sim.vehicleStatus)return;
 const tank=sim.tank;
 const label=document.querySelector('#tankStatus');
 if(label&&tank&&tank.vehicle){
  const r=sim.vehicleReport(tank);
  const down=r.crew.filter((c     )=>c.condition!=='Able'||c.dismounted).length;
  label.textContent=r.status+' · '+Math.round(r.structure*100)+'% HULL'+(down?' · '+down+' CREW DOWN':'');
 }
 drawArmorPanel();
},400);
