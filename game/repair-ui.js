/* GENERATED from src/repair-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — the repair block on the ARMOR panel (field-repair.js).

   Under the subsystems of the vehicle being inspected: what its crew is mending and how far they have got,
   what is next, whether it can only be recovered, what spares it has left — and for one of ours, a REPAIR
   order, which the crew carry out as soon as it is quiet round the vehicle. They will not get out to do it
   under fire; the panel says so rather than pretending otherwise. */
(function(){
'use strict';
const panel     =document.querySelector('#armorPanel');
const select     =document.querySelector('#inspectVehicle');
if(!panel||!select)return;
const block=document.createElement('div');block.id='repairBlock';
panel.append(block);
const css=document.createElement('style');
css.textContent=`
#repairBlock{margin-top:10px;border-top:1px solid #d3dcd8;padding-top:8px}
#repairBlock h4{margin:0 0 6px;font:9px Arial;letter-spacing:.12em;color:#7b8f91;font-weight:400}
#repairBlock .rp-line{font-size:10px;line-height:1.55;color:#445c63}
#repairBlock .rp-bar{height:5px;background:#d5ddd4;border-radius:3px;overflow:hidden;margin:4px 0}
#repairBlock .rp-bar>u{display:block;height:100%;background:#7c9a80}
#repairBlock button{margin-top:6px;padding:4px 10px;font:10px Arial;letter-spacing:.08em;background:#e3eae1;border:1px solid #9fb5a8;border-radius:3px;color:#3f5a4a;cursor:pointer}
#repairBlock button:disabled{opacity:.5;cursor:default}
#repairBlock .rp-note{font-size:9px;color:#7e8b78;margin-top:4px}
`;
document.head.append(css);
let note='',last='';
function vehicle(){const id=select.value;return (sim.vehicles||[]).find((v     )=>String(v.id)===String(id))||null;}
function draw(){
 if(panel.classList.contains('hidden')||!sim.repairReport)return;
 const v=vehicle();
 if(!v){block.innerHTML='';last='';return;}
 const r=sim.repairReport(v);
 const ours=v.team===0;
 const sig=JSON.stringify(r)+note+ours;
 if(sig===last)return;last=sig;
 const parts=['<h4>FIELD REPAIR</h4>'];
 if(r.working){
  parts.push('<div class="rp-line">Crew out '+r.working.label+' — '+r.working.men+(r.working.men===1?' man':' men')+' on it.</div>');
  parts.push('<div class="rp-bar"><u style="width:'+r.working.progress+'%"></u></div>');
 }else if(r.towedBy)parts.push('<div class="rp-line">Under tow to the start line.</div>');
 else if(r.towing)parts.push('<div class="rp-line">Recovering another vehicle.</div>');
 else if(r.wanted)parts.push('<div class="rp-line">Next: '+r.wanted.label+(r.wanted.engineers?' (engineers only)':'')+'.'+(r.ordered?' Ordered — the crew go out when it is quiet.':'')+'</div>');
 else if(r.recovery)parts.push('<div class="rp-line">Beyond a field repair: it needs recovering.</div>');
 else parts.push('<div class="rp-line">Nothing the crew can mend.</div>');
 parts.push('<div class="rp-note">Spares on the hull: '+(r.spares.track||0)+' track repair'+(r.spares.track===1?'':'s')+', '+(r.spares.optics||0)+' vision block set'+(r.spares.optics===1?'':'s')+'.</div>');
 if(ours&&!r.working&&(r.wanted||r.recovery))parts.push('<button type="button" id="repairOrder"'+(r.wanted?'':' disabled')+'>REPAIR</button>');
 if(note)parts.push('<div class="rp-note">'+note+'</div>');
 block.innerHTML=parts.join('');
 const b     =block.querySelector('#repairOrder');
 if(b)b.onclick=()=>{const said=sim.orderRepair(v.id);note=said||'The crew are out working on it.';draw();};
}
select.addEventListener('change',()=>{note='';last='';draw();});
setInterval(draw,500);
})();
