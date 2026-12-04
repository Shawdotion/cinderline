/* GENERATED from src/outbreak-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Outbreak 5.0 — what the player is told about a mission among the infected, and what is marked on the ground.

   The mission panel says what the job is; the scenario strip says how it stands — who is still standing, how
   many of the infected are about and how many of them are hunting or searching, where the aircraft is, and the
   work itself (the charges, the people, the relay, the nests). On the ground: the landing site, the building,
   the wreck, the relay, the square, the nests. And over any of the infected the player can see that has turned
   to look at one of ours without yet being sure of him, a question mark: the moment to go still. */
(function(){
'use strict';
if(!window.CinderSim)return;
const S=CinderSim.Simulation,OB=S.outbreakModel;
if(!OB)return;
const on=()=>window.sim&&sim.scenario==='outbreak'&&sim.outbreak;
const clock=(s     )=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};

/* ---- the mission panel ------------------------------------------------------------------------------------ */
const objectiveText=window.CinderObjectiveText;
window.CinderObjectiveText=()=>{
 if(!on())return objectiveText?objectiveText():null;
 const O=sim.outbreak,M=O.M,pct=(k     )=>Math.round(k*100)+'%';
 const job=({
  lone:'across the town to the landing site; he calls the aircraft when he is close',
  demolish:'into '+((O.target&&O.target.label)||'the target').toLowerCase()+', '+M.plant+' s of work, then out by air before the bang',
  rescue:'to '+((O.target&&O.target.label)||'the house').toLowerCase()+', then out by air with '+pct(M.need)+' of the people',
  recover:'to the wreck, and home with its crew',
  hold:'the relay held '+Math.round(M.hold/60)+' minutes, then out by air',
  nest:'all '+M.nests+' nests burned',
  evacuate:pct(M.need)+' of the town lifted out, then the perimeter back to our edge'
 }       )[O.mission]||'';
 /* Living 1b: how far the outbreak has gone (outbreak.js S.outbreakStageModel). */
 const SG=O.stage&&S.outbreakStageModel?S.outbreakStageModel.stages[O.stage]:null;
 return{title:M.title,detail:(O.men===1?'One man':O.men+' men')+' · '+M.tod+(SG?' · '+SG.label.toLowerCase()+', '+SG.when:'')+' · '+job};
};

/* ---- the scenario strip ----------------------------------------------------------------------------------- */
function aircraft(r     ){
 const h=r.helicopters[0];
 if(!h)return'';
 if(h.state==='INBOUND')return' · aircraft '+(h.eta!=null?h.eta+' s out':'inbound');
 if(h.state==='LANDING')return' · <span style="color:#e3d59a">aircraft coming down</span>';
 if(h.state==='DOWN')return' · <span style="color:#9fc3a5">aircraft down: '+h.aboard+' aboard, '+h.wait+' s</span>';
 if(h.state==='LIFT')return' · aircraft lifting';
 return'';
}
setInterval(()=>{
 if(!on())return;
 const hud     =document.querySelector('#scenarioHud');if(!hud)return;
 const body=hud.querySelector('.hud-body');if(!body)return;
 const O=sim.outbreak,M=O.M,r=sim.outbreakReport();if(!r)return;
 hud.style.display='block';
 let work='',bar=0,red=false;
 if(r.mission==='lone'){work=r.out?' · he is out':'';bar=r.out?1:0;}
 if(r.mission==='demolish'){
  work=r.blown?' · the target is down':r.fuse!=null?' · <span style="color:#e0a58a">charges set: '+r.fuse+' s</span>':' · charges '+Math.floor(r.planted)+' / '+r.plant+' s';
  bar=r.blown?1:r.fuse!=null?1-r.fuse/M.fuse:r.planted/r.plant;
 }
 if(r.mission==='rescue'||r.mission==='evacuate'){
  const need=Math.ceil(r.civilians*M.need);
  work=' · people '+(r.mission==='rescue'&&!O.found?'not yet reached':r.saved+' lifted of '+need+' needed')+(r.civDead?' · '+r.civDead+' dead':'')+(r.wave?' · wave '+r.wave:'');
  bar=need?r.saved/need:0;red=r.civilians-r.civDead<need;
 }
 if(r.mission==='recover'){work=' · crew '+(O.crewFound?'with them':'not yet reached')+(r.crew?' · '+r.crew+' out':'');bar=r.crew/2;}
 if(r.mission==='hold'){work=' · relay '+Math.floor(r.held)+' / '+r.hold+' s'+(r.wave?' · wave '+r.wave:'');bar=r.held/r.hold;}
 if(r.mission==='nest'){
  const burnt=r.nests.filter((n     )=>!n.alive).length;
  work=' · '+r.nests.map((n     )=>n.name.toLowerCase()+(n.alive?(n.burn>0?' '+Math.floor(n.burn)+' / '+M.burn+' s':''):' burnt')).join(', ');
  bar=burnt/r.nests.length;
 }
 const left=(sim.operationLimit||0)-sim.time;
 /* The county beyond the edge (horde-county.js): what is on its way in, and what waits at the edge (B's request). */
 const K=r.county,beyond=K&&(K.coming||K.held)?' · beyond the edge: '+(K.coming?'<span style="color:#e0a58a">'+K.coming+' coming</span>':'')+(K.coming&&K.held?', ':'')+(K.held?K.held+' at the edge':''):'';
 body.innerHTML='<b>'+M.title.toUpperCase()+(r.phase==='OUT'&&r.mission!=='lone'?' · GETTING OUT':'')+' · '+clock(left)+' LEFT</b>'+
  r.standing+' of '+r.men+' standing'+(r.out?' · '+r.out+' out by air':'')+' · '+r.infected+' infected about'+
  (r.hunting||r.alert?': <span style="color:#e0a58a">'+r.hunting+' hunting</span>, '+r.alert+' searching':'')+beyond+
  work+aircraft(r)+(r.rose?' · '+r.rose+' of ours have got up again':'')+(sim.result?' · '+sim.endReason:'')+
  '<div class="bar"><i class="'+(red?'red':'')+'" style="width:'+Math.round(Math.max(0,Math.min(1,bar))*100)+'%"></i></div>';
},250);

/* ---- the leader's reckoning (Reckoning 6.7.2, reckon.js) -------------------------------------------------------------
   Built once, beside the strip and outside it (the strip's innerHTML is rewritten four times a second, and a button
   rebuilt under a click swallows it: hold-ui.js's lesson). His notice when he wants out, with PULL OUT / PRESS ON; and the
   player's own CALL IT OFF, always there, two presses within four seconds (retreat-ui.js's). */
let rkBar     =null,rkArmed=-1e9;
function rkBuild(hud     ){
 rkBar=document.createElement('div');rkBar.id='rkBar';
 rkBar.style.cssText='margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:11px';
 const note=document.createElement('span');note.style.cssText='flex:1 1 220px;color:#e3d59a';
 const btn=(text     ,title     ,fn     )=>{const b=document.createElement('button');b.textContent=text;b.title=title;b.style.cssText='font:inherit;padding:2px 8px;cursor:pointer';b.onclick=fn;return b;};
 const go=btn('PULL OUT','Do what he says, now',()=>{sim.rkAnswer&&sim.rkAnswer('go');rkPaint();});
 const press=btn('PRESS ON','Go on with the job: he will not ask again unless it gets clearly worse',()=>{sim.rkAnswer&&sim.rkAnswer('press');rkPaint();});
 const off=btn('CALL IT OFF','Give the job up and get them out: by air if the aircraft can come, else on foot to our edge. Press twice.',()=>{
  if(performance.now()-rkArmed>4000){rkArmed=performance.now();rkPaint();return;}
  rkArmed=-1e9;sim.rkAnswer&&sim.rkAnswer('off');rkPaint();});
 rkBar._note=note;rkBar._go=go;rkBar._press=press;rkBar._off=off;
 rkBar.append(note,go,press,off);hud.append(rkBar);
}
function rkPaint(){
 if(!rkBar)return;
 const O=on()&&sim.outbreak,W=S.wayOutModel,show=!!(O&&O.rk&&W&&W.on===true&&!sim.result&&!O._fn&&O.side!=='police');
 rkBar.style.display=show?'flex':'none';if(!show)return;
 const R=O.rk,a=R.ask,v=R.verdict,clk=(s     )=>clock(s);
 rkBar._go.style.display=rkBar._press.style.display=a?'':'none';
 rkBar._go.textContent=a&&a.kind==='pull'?'PULL BACK':'PULL OUT';
 rkBar._off.style.display=O.abort?'none':'';
 rkBar._off.textContent=performance.now()-rkArmed<4000?'CALL IT OFF? PRESS AGAIN':'CALL IT OFF';
 let t='';
 if(O.abort)t='Called off by '+O.abort.by+': '+(O.abort.how==='air'?'out by air':'on foot to our edge');
 else if(a)t=(sim.ensurePerson?sim.ensurePerson(sim.unitById(a.by)||{}).name:'The leader')+' wants '+(a.kind==='pull'?'to pull back':'out')+': '+a.why+' · '+Math.max(0,Math.ceil(a.actAt-sim.time))+' s';
 else if(R.pull)t=R.pull.lay?'Lying up at the rally point, then on again':'Pulling back to lie up';
 else if(v)t='The job: needs '+clk(v.need)+(v.over!=null?' · overrun in about '+clk(v.over):'')+' · '+clk(v.clock)+' left · R '+v.R;
 rkBar._note.textContent=t;
}
setInterval(()=>{
 /* rkPaint is what hides the bar: an outbreak left before its end left it on the next scenario's readout */
 if(!on()){if(rkBar)rkBar.style.display='none';return;}
 const hud=document.querySelector('#scenarioHud');if(!hud)return;
 if(!rkBar||!hud.contains(rkBar))rkBuild(hud);
 rkPaint();
},250);

/* ---- on the ground -------------------------------------------------------------------------------------- */
const previousAppend=typeof appendTacticalEntries==='function'?appendTacticalEntries:null;
if(previousAppend)appendTacticalEntries=function(entries     ){
 previousAppend(entries);
 if(!on())return;
 const O=sim.outbreak,M=O.M;
 const mark=(p     ,draw     )=>entries.push({depth:project(p.x,p.y).y,draw});
 const box=(b     ,colour     ,text     )=>mark(b,()=>{plane(b.x,b.y,b.w,b.d,colour+'18',.05,colour);label(b.x,b.y-b.d/2-1.2,text,colour,8);});
 /* The landing site, and the aircraft on it. FIRST NIGHT (O._fn) has neither: its people go out to staging; nor has THE
    HORDE (O.hd, horde.js): nobody is coming for them. */
 if(O.lz&&!O._fn&&!O.hd)mark(O.lz,()=>{
  const h=O.helicopters.find((x     )=>x.state!=='GONE');
  ring(O.lz.x,O.lz.y,OB.heli.disc,'#9fc3a5','#9fc3a514');
  label(O.lz.x,O.lz.y-OB.heli.disc-1,h&&h.state==='DOWN'?'LANDING SITE · AIRCRAFT DOWN':'LANDING SITE','#9fc3a5',8);
 });
 if(O.target&&O.mission==='demolish'){
  const left=O.plantedAt!=null&&!O.blownAt?Math.max(0,Math.ceil(O.plantedAt+M.fuse-sim.time)):null;
  box(O.target,O.blownAt?'#7f7f7f':'#e0a58a',(O.target.label||'THE TARGET')+(O.blownAt?' · DOWN':left!=null?' · '+left+' S':O.planted>0?' · '+Math.floor(O.planted)+' / '+M.plant+' S':''));
 }
 if(O.target&&O.mission==='rescue')box(O.target,'#e3d59a',(O.target.label||'THE HOUSE')+(O.found?' · FOUND':''));
 if(O.crash)mark(O.crash,()=>{ring(O.crash.x,O.crash.y,6,'#e3d59a');label(O.crash.x,O.crash.y-7,O.crewFound?'THE WRECK · CREW WITH US':'THE WRECK','#e3d59a',8);});
 if(O.relay)mark(O.relay,()=>{ring(O.relay.x,O.relay.y,O.relay.r,'#8fc3a6','#8fc3a610');
  label(O.relay.x,O.relay.y-O.relay.r-1,'THE RELAY'+(O.held>0?' · '+Math.floor(O.held)+' / '+M.hold+' S':''),'#8fc3a6',8);});
 if(O.square)mark(O.square,()=>{ring(O.square.x,O.square.y,O.square.r,'#9fc3a5','#9fc3a50c');label(O.square.x,O.square.y-O.square.r-1,'THE SQUARE','#9fc3a5',8);});
 for(const n of O.nests)box(n.b,n.alive?'#c96f5f':'#7f7f7f',n.name+(n.alive?(n.burn>0?' · '+Math.floor(n.burn)+' / '+M.burn+' S':''):' · BURNT'));
 /* One of them has seen something and is looking at it. */
 for(const z of sim.units){
  if(!z.zombie||!z.alive||!z.zs||z.zs.mode==='HUNT'||z.zs.looking==null||!(z.zs.aware>OB.notice.freeze)||!visible(z))continue;
  mark(z,()=>label(z.x,z.y-2.3,'?','#e3d59a',11));
 }
 /* ...and one that is a row of the store (Stage 2): its mind is its handle's; where it is drawn (z-draw.js). */
 if(sim.Z&&window.CinderZDraw)CinderZDraw.eachRow(sim,(r     )=>{const z=r.h;
  if(!r.alive||!z||!z.zs||z.zs.mode==='HUNT'||z.zs.looking==null||!(z.zs.aware>OB.notice.freeze)||!(window.CinderGL&&CinderGL.sees&&CinderGL.sees(r.id)))return;
  const p={x:r.x,y:r.y};mark(p,()=>label(p.x,p.y-2.3,'?','#e3d59a',11));
 });
};
})();
