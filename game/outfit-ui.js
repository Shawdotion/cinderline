/* GENERATED from src/outfit-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* His outfit (7.210): the man you are with on the screen, what he wears and carries, where each thing is on him and what it
   weighs, and what that load does to his legs. Browser only; it reads the battle (outfit.ts S.outfitOf, S.outfitStd,
   S.outfitAt, kit.ts S.kitOf) and writes nothing to it.

   The man: the one whose eyes you are in (pov.ts), else the first of those you have selected. The panel is one of the
   PANELS menu's (panels.ts: closed there, it stays closed), and folds to its title line with a click on it, or Tab while you
   are in his eyes (the mouse is his look then). Folded, the title still says his name and his load.

   THE FIGURE: him from in front and from behind, a schematic of the standard man, and on it each thing he carries where his
   outfit puts it (outfit.ts S.outfitAt: the same places the drawing hangs it on, here on the standard man): seen from in
   front what is in front of his trunk's line, from behind what is behind it; a thing on his side at his side in both. A
   magazine's pouch is full or empty as it is; what is in his pack is the pack. THE LIST: each thing by where it is, how
   many, its mass; his magazines with the rounds in them. THE LOAD: what he carries over what he is, and the push his legs
   get off the ground for it, (body / (body + load))^2 of his own unladen push (locomotion.ts loadExp: Hunt's bounds). */
(function(){
'use strict';
const Wn     =window       ;
const Sim=()=>Wn.CinderSim&&Wn.CinderSim.Simulation;
const ORDER=['head','worn','front','side','strap','belt','back','hands','pack'];
const NAME     ={head:'head',worn:'worn',front:'front',side:'sides',strap:'straps',belt:'belt',back:'back panel',hands:'in his hands',pack:'in his pack'};
const COL     ={mag:'#c9b37a',grenade:'#7f9b5e',smoke:'#9aa59a',radio:'#6f8f4f',handset:'#2d3133',ptt:'#2d3133',tourniquet:'#b8453a',ifak:'#c9a27a',canteen:'#6f7b4f',
 charge:'#c4ad78',spade:'#7b6a4a',knife:'#5a4630',pmag:'#c9b37a',flare:'#b8453a',gp:'#b5a072',dump:'#8a8460'};
const STORE='cinderline.outfitFold';
let panel     =null,cv     =null,listEl     =null,titleEl     =null,bodyEl     =null,folded=false,lastSig='';
try{folded=localStorage.getItem(STORE)==='1';}catch(e){}
function manNow(){
 const GL=Wn.CinderGL,P=GL&&GL.pov;
 if(P&&P.target&&!P.target.vehicle&&P.target.alive!==false)return P.target;
 const s=Wn.sim,sel=typeof selected!=='undefined'?selected:[];
 if(!s||!sel||!sel.length)return null;
 for(const id of sel){const u=s.unitById?s.unitById(id):null;if(u&&!u.vehicle&&!u.zombie&&u.alive!==false)return u;}
 return null;
}
function build(){
 panel=document.createElement('div');panel.id='outfitPanel';
 panel.style.cssText='position:fixed;right:14px;top:96px;width:268px;padding:7px 9px;background:rgba(16,22,26,.82);color:#e9e6da;font:11px/1.4 Arial,sans-serif;z-index:38;border-left:3px solid #8fa07a;display:none';
 panel.innerHTML='<div class="of-t" style="font-weight:bold;letter-spacing:.06em;color:#b9c79f;cursor:pointer;user-select:none"></div>'
  +'<div class="of-b"><canvas width="250" height="150" style="display:block;margin:5px 0 3px"></canvas><div class="of-l"></div></div>';
 document.body.appendChild(panel);
 titleEl=panel.querySelector('.of-t');bodyEl=panel.querySelector('.of-b');cv=panel.querySelector('canvas');listEl=panel.querySelector('.of-l');
 titleEl.addEventListener('click',()=>fold(!folded));
 if(Wn.CinderPanels&&Wn.CinderPanels.register)Wn.CinderPanels.register({id:'outfitPanel',el:panel,label:'His outfit'});
 fold(folded);
}
function fold(v         ){folded=v;if(bodyEl)bodyEl.style.display=v?'none':'';try{localStorage.setItem(STORE,v?'1':'0');}catch(e){}lastSig='';}
/* the figure: the standard man front and back, his things where his outfit puts them */
function drawFigure(u     ,s     ){
 const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,S=Sim();ctx.clearRect(0,0,W,H);
 const k=150/1.0,top=8,feet=top+1.62*k*.86;   // a metre to 129 px: his head at the top, his feet at the foot
 const views=[{cx:W*.27,dir:1,label:'front'},{cx:W*.73,dir:-1,label:'back'}];
 const G=S&&S.outfitStd?S.outfitStd(!!(S.packOn&&S.packOn(u))):null;
 /* across: as he is, and as the battle now draws him (Right-handed): seen from in front, what is on his left is on the
    right of the figure; from behind, on its left. (The battle had drawn every man as his own mirror image, and this
    figure was drawn to match it.) */
 const pelZ=.95,Y=(z        )=>feet-z*k*.86,X=(v     ,l        )=>v.cx+v.dir*l*k*.86;
 for(const v of views){
  ctx.fillStyle='#46525a';ctx.strokeStyle='#6c7a82';ctx.lineWidth=1;
  /* head, trunk, arms, legs: the standard man's (hands.ts HM.joint0: chest 1.42, shoulders 1.39 at 0.19, hips 0.91 at 0.1) */
  ctx.beginPath();ctx.arc(v.cx,Y(1.64),.1*k*.86,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(X(v,-.19),Y(1.45));ctx.lineTo(X(v,.19),Y(1.45));ctx.lineTo(X(v,.16),Y(.95));ctx.lineTo(X(v,-.16),Y(.95));ctx.closePath();ctx.fill();
  ctx.lineWidth=8;ctx.strokeStyle='#46525a';ctx.lineCap='round';
  for(const sg of [-1,1]){ctx.beginPath();ctx.moveTo(X(v,.2*sg),Y(1.4));ctx.lineTo(X(v,.26*sg),Y(1.08));ctx.lineTo(X(v,.25*sg),Y(.85));ctx.stroke();
   ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(X(v,.09*sg),Y(.92));ctx.lineTo(X(v,.1*sg),Y(.5));ctx.lineTo(X(v,.1*sg),Y(.06));ctx.stroke();ctx.lineWidth=8;}
  ctx.fillStyle='#8d9a8f';ctx.font='10px Arial';ctx.textAlign='center';ctx.fillText(v.label,v.cx,H-2);
  if(!G)continue;
  /* his belt; his pack behind him */
  if(G.belt){ctx.fillStyle='#2f3a33';ctx.fillRect(Math.min(X(v,.16),X(v,-.16)),Y(pelZ+G.bTop),Math.abs(X(v,-.16)-X(v,.16)),(G.bTop-G.bFoot)*k*.86);}
  if(G.pk&&v.dir<0){ctx.fillStyle='rgba(98,110,80,.92)';const K=G.pk;ctx.fillRect(Math.min(X(v,K.W),X(v,-K.W)),Y(pelZ+K.Utop),Math.abs(X(v,K.W)-X(v,-K.W)),(K.Utop-K.Ub)*k*.86);
   ctx.fillStyle='#dfe5d0';ctx.fillText('pack',v.cx,Y(pelZ+(K.Utop+K.Ub)/2)+3);}
 }
 if(!G)return;
 /* each thing at its place: in front of his trunk's line in the front view, behind it in the back view, at his side in both */
 const list=S.kitOf?S.kitOf(u):[];
 for(const it of list){
  if(it.state==='hand'||/^hand|^grip|^hang|^back$/.test(it.site||''))continue;
  const kk=it.site==='handset'?it.id==='ptt'?'ptt':'handset':it.kind==='mag'&&it.site==='pouchBelt'?'pmag':it.kind,pl=S.outfitAt(G,it.site,kk,it.slot|0);
  if(!pl||pl.hide)continue;
  const z=S.outfitModel.size[pl.gp?'gp':kk]||[.03,.05,0,.03],side=Math.abs(Math.sin(pl.yaw))>.6;
  for(const v of views){
   if(!side&&(pl.f>=0)!==(v.dir>0))continue;
   const cz=pelZ+pl.u+(pl.top?-(z[1]+z[2]):z[2]),hw=side?z[0]:z[3],x=X(v,pl.l),w=Math.max(2,hw*2*k*.86),h=Math.max(2,z[1]*2*k*.86);
   const empty=it.state==='empty'||it.kind==='mag'&&!(it.n>0);
   ctx.fillStyle=COL[pl.gp?'gp':kk]||'#a9a58f';ctx.strokeStyle=COL[pl.gp?'gp':kk]||'#a9a58f';
   if(empty){ctx.lineWidth=1;ctx.strokeRect(x-w/2,Y(cz)-h/2,w,h);}else ctx.fillRect(x-w/2,Y(cz)-h/2,w,h);
  }
 }
}
const kgS=(v        )=>v>=10?v.toFixed(1):v.toFixed(2);
function render(){
 const s=Wn.sim,S=Sim();if(!panel||!s||!S||!S.outfitOf)return;
 const u=manNow();
 if(!u){panel.style.display='none';lastSig='';return;}
 panel.style.display='';
 const o=S.outfitOf(u,s),name=(u.person&&u.person.name)||u.name||('#'+u.id),body=s.bodyOf?s.bodyOf(u).mass:80;
 const carried=S.outfitCarries&&S.outfitCarries(u),load=s.locoLoad?s.locoLoad(u):o.kg,push=Math.pow(body/(body+load),2);
 const rounds=(u.magazines||[]).reduce((a        ,m     )=>a+(m?m.rounds|0:0),0)+(u.rounds|0);
 const ev=S.earsOf?S.earsOf(u,s):null;   // (Ear kit 7.284) a pair moved from neck to head weighs the same: its count says it moved
 const sig=u.id+'|'+o.kg+'|'+o.items.length+'|'+rounds+'|'+folded+'|'+load.toFixed(2)+'|'+(ev?(ev.v|0)+':'+ev.worn:'');
 if(sig===lastSig)return;lastSig=sig;
 titleEl.textContent=(folded?'▸ ':'▾ ')+'OUTFIT · '+name+' · '+kgS(o.kg)+' kg';
 if(folded)return;
 drawFigure(u,s);
 /* the list, by place */
 const by     ={};for(const it of o.items)(by[it.place]=by[it.place]||[]).push(it);
 let h='';
 for(const pl of ORDER){const L=by[pl];if(!L)continue;
  const sum=L.reduce((a        ,i     )=>a+i.kg,0);
  h+='<div style="margin-top:3px;color:#b9c79f">'+NAME[pl]+' <span style="color:#8d9a8f">'+kgS(sum)+' kg</span></div>';
  for(const it of L){let what=it.what;
   if(it.kind==='mag'&&it.place!=='belt'&&!/^rounds|^more rounds/.test(it.what)){const M=(u.magazines||[]),np=it.place==='front'?M.slice(0,it.n):M.slice(M.length-it.n);const r=np.reduce((a        ,m     )=>a+(m?m.rounds|0:0),0),sz=np.reduce((a        ,m     )=>a+(m?m.size|0:0),0);what+=' · '+r+'/'+sz+' rounds';}
   h+='<div style="display:flex;justify-content:space-between;color:#dcd9cd"><span>'+what+(it.n>1&&it.kind!=='mag'?' ×'+it.n:it.kind==='mag'?' ×'+it.n:'')+'</span><span style="color:#a9b0a8">'+kgS(it.kg)+'</span></div>';}
 }
 h+='<div style="margin-top:5px;border-top:1px solid #3c474d;padding-top:4px;color:#e9e6da">load '+kgS(load)+' kg on '+Math.round(body)+' kg of him ('+Math.round(100*load/body)+'%)</div>';
 h+='<div style="color:#a9b0a8">his push off the ground '+Math.round(100*push)+'% of his own unladen'+(carried?'':' (his own load, not his outfit\'s)')+'</div>';
 listEl.innerHTML=h;
}
function boot(){
 if(panel)return;build();setInterval(render,400);
 /* Tab in his eyes: folds it (the mouse is his look) */
 const PC=Wn.CinderPOVControl;if(PC&&PC.onKey)PC.onKey((m     ,e     )=>{if(e.code==='Tab'&&!e.repeat){fold(!folded);return folded?'Outfit folded':'Outfit open';}return null;});
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();
/* (Ear kit 7.284) the man the panel is about, for its ears row (ears-ui.ts) */
Wn.CinderOutfitUI={man:manNow};
})();
