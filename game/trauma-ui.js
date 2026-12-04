/* GENERATED from src/trauma-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ const casualtyButton=document.createElement('button');casualtyButton.id='casualties';casualtyButton.textContent='CASUALTIES';document.querySelector('.top-right') .append(casualtyButton);
const casualtyPanel=document.createElement('aside');casualtyPanel.id='casualtyPanel';casualtyPanel.className='hidden';document.body.append(casualtyPanel);casualtyButton.onclick=()=>casualtyPanel.classList.toggle('hidden');
const casualtySummary=document.createElement('div');casualtySummary.id='casualtySummary';document.querySelector('.mission') .append(casualtySummary);
/* Aid posts are where casualties are dragged to, so they carry the one symbol everybody
   already reads. Drawn under the actors, over the ground. */
const priorTerrain=typeof terrain==='function'?terrain:null;
if(priorTerrain)terrain=function(){
 priorTerrain();
 for(const o of sim.objects){
  if(o.fixture!=='aid'||o.hp<=0)continue;
  const p=project(o.x,o.y,(o.h||2.2)+.5),k=Math.max(4,scale()*.9);
  ctx.fillStyle='#f2f4f0';ctx.fillRect(p.x-k*.75,p.y-k*.75,k*1.5,k*1.5);
  ctx.fillStyle='#b4483a';
  ctx.fillRect(p.x-k*.16,p.y-k*.6,k*.32,k*1.2);
  ctx.fillRect(p.x-k*.6,p.y-k*.16,k*1.2,k*.32);
 }
};
const priorSoldier=soldier;soldier=function(u     ){priorSoldier(u);
 if(visible(u)&&u.alive&&u.dragging!==undefined&&u.dragging!==null){
  const D=drawnAt(u),f=drawnAngle(u)||0,a=project(D.x,D.y,.9),b=project(D.x-Math.cos(f)*.75,D.y-Math.sin(f)*.75,.2);
  ctx.strokeStyle='#b8894f';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
 }
 if(!visible(u)||!u.wounds?.length)return;const D=drawnAt(u),p=project(D.x,D.y,.75);if(u.incapacitated){
  // A cross for a casualty; it goes green once somebody has stopped the bleeding.
  const stopped=u.vitals.bleed<=.00005;
  ctx.fillStyle=stopped?'#5d8463':u.vitals.bleed>.004?'#a1533c':'#ad7b3f';
  ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('+',p.x,p.y);}else if(u.dead&&selected.includes(u.id)){ctx.fillStyle='#8e6e66';ctx.font='8px Arial';ctx.fillText('KIA',p.x,p.y);}else if(u.alive&&selected.includes(u.id)){ctx.fillStyle='#ae8245';ctx.fillRect(p.x-3,p.y-10,6,2);}};
/* The battle lane's casualty is a dummy, not a man (battle-lane.js). */
setInterval(()=>{if(!sim.casualtyStats)return;const counts=[0,1].map(team=>({active:sim.units.filter((u     )=>u.team===team&&!u.laneDummy&&u.alive).length,wia:sim.units.filter((u     )=>u.team===team&&!u.laneDummy&&u.incapacitated).length,kia:sim.units.filter((u     )=>u.team===team&&!u.laneDummy&&u.dead).length}));/* The infected that are rows of the store (Stage 2) are no units: counted from it (z-draw.js tally: on their feet, out, killed), on their side; with no store, nothing is added (zfix). */{const zt=(window.CinderZDraw&&sim.Z?CinderZDraw.tally(sim):null);if(zt){counts[1].active+=zt.alive;counts[1].wia+=zt.down;counts[1].kia+=zt.killed;}}casualtySummary.innerHTML=counts.map((c,i)=>`<span class="${i?'red-score':'blue-score'}">${(window.sideLabel?sideLabel(i):(i?'RED':'BLUE'))} ${c.active} active · ${c.wia} down · ${c.kia} killed</span>`).join('<br>')+(sim.casualtyStats.recovered?`<br><span>${sim.casualtyStats.recovered} treated and returned</span>`:'');if(casualtyPanel.classList.contains('hidden'))return;const wounded=sim.units.filter((u     )=>u.wounds.length&&(sim.autoplay||!u.team));const CARE=CinderSim.Simulation.medicalModel?.care||{};
 const bleedWord=(u     )=>{
  if(u.dead)return 'fatal injury';
  const rate=u.vitals.bleed;
  const worst=(u.wounds||[]).reduce((a     ,w     )=>Math.max(a,w.bleed>0&&w.control<1?(w.vessel==='arterial'?3:w.vessel==='venous'?2:1):0),0);
  if(rate<=.00005)return 'bleeding stopped';
  if(worst===3)return 'ARTERIAL BLEEDING';
  return rate>.004?'bleeding heavily':rate>.0008?'bleeding':'oozing';
 };
 const carer=(u     )=>{
  const helper=sim.units.find((v     )=>v.alive&&(v.dragging===u.id||(v.treating===u.id&&v!==u)));
  if(helper)return (helper.dragging===u.id?'being dragged by ':'treated by ')+(helper.person?.name||helper.squad);
  if(u.treating===u.id)return 'treating himself';
  if(sim.atAidPost&&sim.atAidPost(u))return u.stabilised?'stabilised at the aid post':'at the aid post';
  return null;
 };
 casualtyPanel.innerHTML='<b>CASUALTY RECORD</b><small>Wound location, what is bleeding, and what has been done about it</small>'+(wounded.length?wounded.map((u     )=>`<button class="casualty-row" data-unit="${u.id}"><strong>${u.person?.name||u.squad} · ${u.weapon} · ${u.dead?'KIA':u.incapacitated?(sim.conscious&&!sim.conscious(u)?'UNCONSCIOUS':'INCAPACITATED'):u.injury&&u.injury.mobility&&u.injury.mobility!=='walk'?'DOWN, FIGHTING':sim.confused&&sim.confused(u)?'DAZED':'WOUNDED'}</strong><span>Blood reserve ${Math.round(u.vitals.blood*100)}% · ${bleedWord(u)}${carer(u)?' · '+carer(u):''}</span><span>${(()=>{
   /* A man with twenty capillary grazes is not twenty lines of reading. Worst first, and
      the rest as a count. */
   const sorted=[...u.wounds].sort((a,b)=>(b.bleed*(1-(b.control||0))-a.bleed*(1-(a.control||0)))||b.severity-a.severity);
   const shown=sorted.slice(0,4).map(w=>w.internal?`bleeding into the broken ${w.bone==='pelvis'?'pelvis':w.bone==='femur'?'thigh':'leg'}${w.control>0?' / splinted':''}`:`${w.region==='brain'?'head':w.region}${w.site&&w.site!=='head'?' ('+w.site+')':''} / ${w.vessel||'?'}${w.careTier?' / '+(w.careFailed?'failed ':'')+(CARE[w.careTier]?.label||w.careTier):w.bleed>0?' / untreated':''}`);
   if(sorted.length>4)shown.push(`+${sorted.length-4} more`);
   return shown.join(' · ');
  })()}</span>${(()=>{const w=sim.injuryWords?sim.injuryWords(u):[];return w.length?`<span class="casualty-injury">${w.join(' · ')}</span>`:'';})()}</button>`).join(''):'<p>No wounds recorded.</p>');for(const b of casualtyPanel.querySelectorAll('button')){b.title='INSPECT: select him, bring the camera to him and open the Field Inspector';b.onclick=()=>{const u=sim.units[Number(b.dataset.unit)];/* (6.3.1) A row is his INSPECT (tactical-ui.js). */if(window.CinderCardInspect&&CinderCardInspect.go(u))return;select([u.id]);const p=project(u.x,u.y);pan.x+=W/2-p.x;pan.y+=H*.49-p.y;};}},350);
