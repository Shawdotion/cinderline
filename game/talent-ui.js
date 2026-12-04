/* GENERATED from src/talent-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — a man's talent, on his datasheet (talent.js). One block, used on the soldier card, the
   personnel file and the special operations dossier: his attributes against the men in uniform, what is
   special about him, how he learns and when he will bloom, how far each skill can go, and what he is cut
   out for. Draws; changes nothing. */
(function(){
'use strict';
const T=window.CinderTalent;
if(!T||typeof document==='undefined')return;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=text;return n;};

const css=document.createElement('style');
css.textContent=`
.tl-block{font-size:11px}
.tl-tags{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 6px}
.tl-tag{font:600 9px/1 var(--ui-mono,monospace);letter-spacing:.08em;padding:3px 6px;border-radius:3px;background:#e7ede9;color:#3d5b4c}
.tl-tag.star{background:#f3e6c4;color:#7a5a12}.tl-tag.gift{background:#dcebe3;color:#2d5d45}.tl-tag.weak{background:#f1e2dc;color:#834634}
.tl-group{margin:5px 0 1px;font:600 8.5px/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-4,#95a4a9)}
.tl-row{display:grid;grid-template-columns:74px 1fr 92px;gap:7px;align-items:center;margin:1.5px 0}
.tl-row .bar{position:relative;height:6px;background:#e3e9e5;border-radius:3px;overflow:hidden}
.tl-row .bar i{position:absolute;left:0;top:0;bottom:0;background:#6d9a86;border-radius:3px}
.tl-row .bar i.hi{background:#b58a2f}.tl-row .bar i.lo{background:#b9785f}
.tl-row .bar b{position:absolute;top:-1px;bottom:-1px;width:1px;background:#8fa29a;left:50%}
.tl-row span{font:10px var(--ui-mono,monospace);color:var(--ui-ink-3,#6d818a);white-space:nowrap}
.tl-line{margin:6px 0 2px;color:var(--ui-ink-2,#4d626b)}
.tl-suits{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
.tl-suit{border:1px solid #d5dfd9;border-radius:4px;padding:2px 6px;font-size:10.5px;background:#fbfcfa}
.tl-suit b{font:600 10.5px var(--ui-mono,monospace);margin-right:4px}
.tl-suit.gA b{color:#7a5a12}.tl-suit.gB b{color:#2d5d45}
.tl-pot{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:3px}
.tl-pot div{text-align:center;font:9px var(--ui-mono,monospace);color:var(--ui-ink-3)}
.tl-pot i{display:block;height:26px;background:#e3e9e5;border-radius:2px;position:relative;overflow:hidden;margin-bottom:2px}
.tl-pot i u{position:absolute;left:0;right:0;bottom:0;background:#a9c3b6}
.tl-pot i s{position:absolute;left:0;right:0;bottom:0;background:#5f917a}
`;
document.head.append(css);

const SHORT     ={marksmanship:'MKS',handling:'HND',acquisition:'ACQ',observation:'OBS',discipline:'DSC',fieldcraft:'FLD',composure:'CMP'};
const pct=(v     )=>Math.round(v*100);

/* `t` a talent (CinderTalent.make), `skills` what he can do now (optional, drawn against his ceilings). */
function block(t     ,skills     ){
 const wrap=el('div','tl-block');
 if(!t)return wrap;
 const M=T.model.attributes;
 const tags=el('div','tl-tags');
 if(t.exceptional)tags.append(el('span','tl-tag star','EXCEPTIONAL — ONE IN EIGHTY'));
 for(const k of t.gifts||[])tags.append(el('span','tl-tag gift','A GIFT: '+(M[k]?M[k].label.toUpperCase():k)));
 for(const k of t.weak||[])tags.append(el('span','tl-tag weak','A WEAKNESS: '+(M[k]?M[k].label.toUpperCase():k)));
 tags.append(el('span','tl-tag',(t.learning>=1.2?'LEARNS FAST':t.learning<=.8?'LEARNS SLOWLY':'LEARNS AT THE USUAL RATE')));
 tags.append(el('span','tl-tag',t.bloom==='early'?'EARLY DEVELOPER':t.bloom==='late'?'LATE DEVELOPER':'STEADY DEVELOPER'));
 wrap.append(tags);
 let group=null;
 for(const k of T.keys){
  const a=M[k];
  if(a.group!==group){group=a.group;wrap.append(el('div','tl-group',group.toUpperCase()));}
  const row=el('div','tl-row');row.title=a.note;
  const bar=el('div','bar');const i=el('i',t.attr[k]>=.9?'hi':t.attr[k]<=.12?'lo':null);i.style.width=pct(t.attr[k])+'%';bar.append(i,el('b'));
  row.append(el('div',null,a.label),bar,el('span',null,T.band(t.attr[k])));
  wrap.append(row);
 }
 /* Potential: how far each skill can go (pale), and where it is now (dark). */
 wrap.append(el('div','tl-group','WHERE EACH SKILL CAN GO — AND WHERE IT IS'));
 const pot=el('div','tl-pot');
 for(const [k,cap] of Object.entries(t.ceiling)){
  const d=el('div');d.title=k+': can reach '+pct(cap)+'%'+(skills&&skills[k]!=null?', is at '+pct(skills[k])+'%':'');
  const i=el('i');const u=el('u');u.style.height=pct(cap)+'%';i.append(u);
  if(skills&&skills[k]!=null){const s=el('s');s.style.height=pct(Math.min(skills[k],cap       ))+'%';i.append(s);}
  d.append(i,document.createTextNode(SHORT[k]||k));pot.append(d);
 }
 wrap.append(pot);
 const suits=T.suits(t).slice(0,4);
 wrap.append(el('div','tl-group','CUT OUT FOR'));
 const list=el('div','tl-suits');
 for(const s of suits){const b=el('span','tl-suit g'+s.grade);b.append(el('b',null,s.grade),document.createTextNode(s.label));list.append(b);}
 wrap.append(list);
 return wrap;
}
window.CinderTalentUI={block};
})();
