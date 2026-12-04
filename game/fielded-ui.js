/* GENERATED from src/fielded-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — putting men you keep into a fight, and bringing back what it did to them.

   From the cage (a prisoner who has said he will serve) or from Personnel (men of the company): THE SIEGE puts
   them in the zombie siege as its survivors, by name; A FIGHT puts them in an ordinary skirmish against a
   section or two of the other side. It is fought on the field like anything else — command them, watch them,
   look through their eyes — and when it ends, or whenever you leave it, every one of them is read back
   (fielded.js) and written onto his own record: what he learned, how many he put down, his wounds — and if
   he was killed, he is dead. A bar at the bottom of the field says whose fight it is and takes you back. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

const css=document.createElement('style');
css.textContent=`
#fieldedBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1500;display:none;gap:8px;align-items:center;
 padding:8px 10px;border-radius:6px;background:#2c3b33f2;border:1px solid #55705f;color:#eef1ea;font:600 11px var(--ui-font,system-ui);box-shadow:0 6px 20px #0006;max-width:92vw}
#fieldedBar.on{display:flex}
#fieldedBar button{font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 9px;border-radius:4px;border:1px solid #6f8a7c;background:#55705f;color:#fff;cursor:pointer}
#fieldedOut{position:fixed;inset:0;z-index:1960;display:none;align-items:center;justify-content:center;background:#1d2a24aa}
#fieldedOut.on{display:flex}
#fieldedOut .box{width:min(560px,calc(100vw - 32px));background:#f7f9f6;border:1px solid #c3cfc8;border-radius:8px;padding:16px 18px;color:#2f3f45;font:12px/1.5 var(--ui-font,system-ui)}
#fieldedOut h3{margin:0 0 4px;font:600 17px/1.2 var(--ui-font,system-ui)}
#fieldedOut .row{display:flex;gap:10px;align-items:center;padding:5px 0;border-bottom:1px dotted #c9d3cc}
#fieldedOut .row img{width:38px;height:44px;border-radius:4px;background:#dfe6df}
#fieldedOut .row b{flex:0 0 150px}
#fieldedOut .row .dead{color:#8a3a2c;font-weight:600}
#fieldedOut .row .hurt{color:#8a6a2c;font-weight:600}
#fieldedOut button{margin-top:10px;font:600 10.5px/1 var(--ui-font,system-ui);letter-spacing:.07em;padding:8px 12px;border-radius:5px;border:1px solid #3c7fa0;background:#3c7fa0;color:#fff;cursor:pointer}
`;
document.head.append(css);
const bar=el('div');bar.id='fieldedBar';document.body.append(bar);
const out=el('div');out.id='fieldedOut';document.body.append(out);

let running     =null;
function face(m     ){
 try{
  if(!window.CinderPortraits||!window.CinderPortraitUI)return null;
  const f=CinderPortraits.features(m.portraitKey||m.id,{team:m.team||0,role:m.role||'RIFLE'});
  return CinderPortraitUI.render(f,'face',76,88,m.state==='DEAD');
 }catch(e){return null;}
}

/* `spec`: {label, mode:'survival'|'skirmish', men:[soldier records with `id` the key whoever keeps him uses],
   from:'cage'|'personnel'}. */
function launch(spec     ){
 if(typeof launchOperation!=='function')return{error:'The battlefield is not loaded.'};
 const men=(spec.men||[]).slice(0,spec.mode==='survival'?12:12);
 if(!men.length)return{error:'Nobody to put in.'};
 const seed=(Math.random()*1e9)>>>0;
 const fielded={label:spec.label,men,team:0,only:true};
 const settings=spec.mode==='survival'
  ?{mode:'survival',scenario:'none',survivors:men.length,waves:spec.waves||10,fielded,timeOfDay:spec.night?'night':'day',weather:'seeded'}
  :{mode:'skirmish',scenario:'none',squads:Math.max(1,Math.ceil(men.length/6)),fielded,armour:'none',transport:'none',fireSupport:'none',timeOfDay:spec.night?'night':'day'};
 running={spec,men,done:false};
 /* The screens over the field go away for it. */
 window.CinderCageUI&&CinderCageUI.close();window.CinderPersonnelUI&&CinderPersonnelUI.close&&CinderPersonnelUI.close();
 launchOperation(seed,false,settings);
 if(typeof paused!=='undefined')try{paused=false;}catch(e){}
 bar.replaceChildren(el('span',null,spec.label+': '+men.map((m     )=>m.name.split(' ').pop()).join(', ')+'. Whatever happens to them is theirs.'));
 const b=el('button',null,spec.from==='cage'?'BACK TO THE CAGE':'BACK TO PERSONNEL');b.onclick=()=>finish(true);
 bar.append(b);bar.classList.add('on');
 return{ok:true};
}
/* Read them back, once, and write it where each man is kept. */
function finish(leaving     ){
 if(!running||running.done)return;
 const s=window.sim;
 const results=s&&s.fieldedOutcome?s.fieldedOutcome():null;
 running.done=true;bar.classList.remove('on');
 if(!results){running=null;return;}
 const C=window.CinderCampaign,camp=window.CinderCampaignUI&&CinderCampaignUI.campaign&&CinderCampaignUI.campaign();
 const cage=window.CinderCaptives&&CinderCaptives.store();
 for(const r of results){
  if(String(r.key).startsWith('cage:')&&cage)CinderCaptives.applyFielded(cage,String(r.key).slice(5),r);
 }
 if(cage)CinderCaptives.commit();
 if(camp&&C&&window.CinderCaptives){CinderCaptives.applyToCampaign(camp,results);try{C.save(camp);}catch(e){}}
 /* Say what happened to each of them. */
 const box=el('div','box');
 box.append(el('h3',null,running.spec.label+(leaving&&!(s&&s.result)?' — left before the end':'')));
 box.append(el('p',null,'What it did to them is on their records now.'));
 for(const r of results){
  const m=running.men.find((x     )=>x.id===r.key)||{};
  const row=el('div','row');
  const src=face({...m,state:r.state});if(src){const i=el('img');i.src=src;row.append(i);}
  row.append(el('b',null,r.name));
  row.append(el('span',r.state==='DEAD'?'dead':r.state==='WOUNDED'?'hurt':null,r.line));
  box.append(row);
 }
 const back=el('button',null,running.spec.from==='cage'?'TO THE CAGE':'TO PERSONNEL');
 const from=running.spec.from;
 back.onclick=()=>{out.classList.remove('on');if(from==='cage')window.CinderCageUI&&CinderCageUI.open();else window.CinderPersonnelUI&&CinderPersonnelUI.open({view:'men'});};
 box.append(back);
 out.replaceChildren(box);out.classList.add('on');
 running=null;
}
/* The fight ending is the moment, if they do not leave first. */
setInterval(()=>{if(running&&!running.done&&window.sim&&sim.result&&sim.fieldedLink)setTimeout(()=>finish(false),1500);},800);

window.CinderFieldedUI={launch,finish,running:()=>running};
})();
