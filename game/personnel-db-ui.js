/* GENERATED from src/personnel-db-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Personnel database 6.3.3, on screen: the Personnel screen's third tab (personnel-ui.js calls render).

   personnel-db.js does the work — the records and the query language — and this draws it, with the screen's own small
   state: the query, the columns shown, the men ticked to compare, the field charted. Saved views, and the last query
   and columns, are kept in this browser (localStorage), never with the campaign: they are how you like to look at the
   men, not anything about them.

     THE QUERY BAR    live: every key re-runs it over the records read when the tab was opened (REFRESH reads the game
                      again). A mistake is a sentence under the bar, and the last good results stay up meanwhile.
     THE TABLE        the columns you choose (COLUMNS: every field, with what it means); click a heading to sort by it
                      (it writes sort: into the query, so the query is always the whole of what you are looking at);
                      tick two to four men to COMPARE them; a name opens his file or his card.
     THE CHART        the spread of any number field across the results: a histogram, with the mean and the median.
     EXPORT CSV       the results as a file, made in the page (a Blob and an <a download>): nothing is sent anywhere. */
(function(){
'use strict';
const DB=window.CinderDB;
if(!DB||typeof document==='undefined')return;
const NS='http://www.w3.org/2000/svg';
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const svg=(tag     ,attrs     ,text      )=>{const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text!==undefined)n.textContent=text;return n;};
const button=(label     ,title     ,fn     ,cls      )=>{const b=el('button',cls||'pdb-btn',label);b.type='button';if(title)b.title=title;b.onclick=fn;return b;};
const FIELD=new Map(DB.FIELDS.map(([name,type,meaning]     )=>[name,{name,type,meaning}]));
const NUMBER_FIELDS=DB.FIELDS.filter((f     )=>f[1]==='number').map((f     )=>f[0]);
const SKILLS=new Set([...DB.SKILL_KEYS,'skill']),TALENT=new Set(DB.TALENT_KEYS);
const SHOW_MAX=300,COMPARE_MAX=4;
const VIEWS_KEY='cinderline.personnelDB.views',STATE_KEY='cinderline.personnelDB.state';
const EXAMPLES=[
 ['The best shots fit to fight','side:ours state:FIT sort:-marksmanship limit:10'],
 ['Steady men','nerve>=75 composure>=55 sort:-nerve'],
 ['The officers and their styles','has:style sort:rank,name'],
 ['Grieving, or bound to three or more','has:grief | closeBonds>=3'],
 ['The gun teams by size','role:MG,AT sort:-weight']
];
/* The browser's storage can be missing or refuse (a private window): the screen works without it. */
function load(key     ,fallback     ){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v;}catch(e){return fallback;}}
function store(key     ,v     ){try{localStorage.setItem(key,JSON.stringify(v));return true;}catch(e){return false;}}

const kept=load(STATE_KEY,{});
let queryText=typeof kept.query==='string'?kept.query:'side:ours sort:-skill';
let cols=Array.isArray(kept.cols)&&kept.cols.length&&kept.cols.every((c     )=>FIELD.has(c))?kept.cols:DB.DEFAULT_COLUMNS.slice();
let chart=NUMBER_FIELDS.includes(kept.chart)?kept.chart:'skill';
let records       =[],readAt='',ticked=new Set(),showCols=false,onlyDiff=true,lastRes     =null,timer     =null,ui     =null,note='';
function remember(){store(STATE_KEY,{query:queryText,cols,chart});}

/* Every person, read again from the game. */
function rebuild(){
 const t0=performance.now();
 records=DB.men();
 const ids=new Set(records.map((r     )=>r.id));
 for(const id of [...ticked])if(!ids.has(id))ticked.delete(id);
 const s=window.sim&&window.sim.units?window.sim:null;
 readAt='read '+new Date().toLocaleTimeString()+(s?', '+Math.floor((s.time||0)/60)+':'+String(Math.floor(s.time||0)%60).padStart(2,'0')+' into the battle on the screen':'')+
  ' · '+Math.round(performance.now()-t0)+' ms';
}

/* ---- the tab ---------------------------------------------------------------------------------------------------- */
function render(pane     ){
 rebuild();
 const box=el('div','pdb');
 /* Forms, so that Enter works: the Personnel screen keeps every key press from the battlefield under it (it stops them
    on the way down), and a form's submit is what the key does, not a handler that would hear it. */
 const bar=el('form','pdb-bar');
 bar.onsubmit=(e     )=>{e.preventDefault();clearTimeout(timer);remember();update();};
 const input=el('input','pdb-query');
 input.type='text';input.spellcheck=false;input.autocomplete='off';input.value=queryText;
 input.placeholder='role:MG nerve>70 sort:-marksmanship     (a word matches names; spaces AND; | OR)';
 input.setAttribute('aria-label','Query the people');
 input.oninput=()=>{queryText=input.value;clearTimeout(timer);timer=setTimeout(()=>{remember();update();},120);};
 bar.append(el('span','pdb-prompt','QUERY'),input,button('REFRESH','Read every person again from the game',()=>{rebuild();update();}));
 const status=el('div','pdb-status');
 const views=el('div','pdb-views'),tools=el('div','pdb-tools'),colsPanel=el('div','pdb-cols hidden');
 const main=el('div','pdb-main'),left=el('div','pdb-results'),right=el('div','pdb-side');
 main.append(left,right);
 box.append(bar,status,views,tools,colsPanel,main);
 pane.append(box);
 ui={input,status,views,tools,colsPanel,left,right};
 update();
}

/* The query run again over the records, and everything under the bar drawn from it. */
function update(){
 if(!ui)return;
 const t0=performance.now();
 const res     =DB.query(queryText,records);
 if(!res.error)lastRes=res;
 const ms=Math.round(performance.now()-t0);
 ui.status.replaceChildren();
 ui.status.classList.toggle('error',!!res.error);
 if(res.error)ui.status.append(el('b',null,res.error),el('span',null,lastRes?'  (the results below are the last good query’s)':''));
 else{
  const shown=Math.min(res.rows.length,SHOW_MAX);
  ui.status.append(el('b',null,res.matched+' of '+res.total+' people'),
   el('span',null,(res.rows.length>shown?' · the first '+shown+' shown (EXPORT has them all)':'')+(res.plan.limit&&res.matched>res.plan.limit?' · limit '+res.plan.limit:'')+' · '+ms+' ms · '+readAt));
 }
 if(note){ui.status.append(el('em',null,'  '+note));note='';}
 drawViews();drawTools();drawCols();
 drawTable(lastRes);
 drawSide(lastRes);
}

/* ---- saved views and examples --------------------------------------------------------------------------------------- */
function views(){const v=load(VIEWS_KEY,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.query==='string'):[];}
function useView(v     ){
 queryText=v.query;
 if(Array.isArray(v.cols)&&v.cols.length&&v.cols.every((c     )=>FIELD.has(c)))cols=v.cols.slice();
 if(NUMBER_FIELDS.includes(v.chart))chart=v.chart;
 ui.input.value=queryText;remember();update();
}
function drawViews(){
 const box     =ui.views;box.replaceChildren();
 box.append(el('span','pdb-label','SAVED VIEWS'));
 const list=views();
 if(!list.length)box.append(el('span','pdb-dim','none yet'));
 for(const v of list){
  const chip=el('span','pdb-chip');
  const b=el('button',null,v.name);b.title=v.query;b.onclick=()=>useView(v);
  const x=el('button','pdb-x','×');x.title='Forget this view';
  x.onclick=()=>{store(VIEWS_KEY,views().filter(o=>o.name!==v.name));note='“'+v.name+'” forgotten.';update();};
  chip.append(b,x);box.append(chip);
 }
 const form=el('form','pdb-saveform');
 const name=el('input','pdb-name');name.type='text';name.placeholder='name this view';name.maxLength=40;
 const save=el('button','pdb-btn','SAVE VIEW');save.type='submit';save.title='Keep this query, its columns and its chart in this browser';
 form.onsubmit=(e     )=>{
  e.preventDefault();
  const n=(name.value.trim()||queryText.trim().slice(0,32)||'Everybody');
  const rest=views().filter(o=>o.name!==n);
  rest.push({name:n,query:queryText,cols:cols.slice(),chart});
  note=store(VIEWS_KEY,rest.slice(-24))?'Saved “'+n+'”.':'This browser would not keep it.';
  update();
 };
 form.append(name,save);
 box.append(form);
 const ex=el('span','pdb-examples');
 ex.append(el('span','pdb-label','TRY'));
 for(const [label,q] of EXAMPLES){const b=el('button','pdb-example',label);b.title=q;b.onclick=()=>{queryText=q;ui.input.value=q;remember();update();};ex.append(b);}
 box.append(ex);
}

/* ---- the tools: columns, compare, chart, export --------------------------------------------------------------------- */
function drawTools(){
 const box     =ui.tools;box.replaceChildren();
 box.append(button('COLUMNS ('+cols.length+')','Choose the columns, and read what every field means',()=>{showCols=!showCols;update();},'pdb-btn'+(showCols?' on':'')));
 const n=ticked.size;
 box.append(el('span','pdb-dim',n?n+' ticked to compare':'tick 2–4 men to compare'));
 if(n)box.append(button('CLEAR','Untick them all',()=>{ticked.clear();update();}));
 const lab=el('label','pdb-chartpick');lab.append(el('span','pdb-label','CHART'));
 const sel=el('select');sel.setAttribute('aria-label','The field to chart');
 for(const f of NUMBER_FIELDS){const o=el('option',null,f);o.value=f;if(f===chart)o.selected=true;sel.append(o);}
 sel.onchange=()=>{chart=sel.value;remember();update();};
 lab.append(sel);box.append(lab);
 box.append(button('EXPORT CSV','The results, with the columns shown, as a CSV file made here in the page',()=>exportCsv(false)),
  button('CSV, EVERY FIELD','The results with every field',()=>exportCsv(true)));
}
function exportCsv(all     ){
 if(!lastRes||!lastRes.rows.length){note='Nothing to export.';update();return null;}
 const text=DB.download(lastRes.rows,all?null:cols);
 note='Exported '+lastRes.rows.length+' row'+(lastRes.rows.length===1?'':'s')+'.';
 update();
 return text;
}
function drawCols(){
 const box     =ui.colsPanel;box.replaceChildren();
 box.classList.toggle('hidden',!showCols);
 if(!showCols)return;
 const head=el('div','pdb-colshead');
 head.append(el('b',null,'Columns, and what each field means'),
  button('DEFAULT',null,()=>{cols=DB.DEFAULT_COLUMNS.slice();remember();update();}),
  button('CLOSE',null,()=>{showCols=false;update();}));
 box.append(head);
 const grid=el('div','pdb-colgrid');
 for(const [name,type,meaning] of DB.FIELDS){
  const lab=el('label','pdb-col');
  const cb=el('input');cb.type='checkbox';cb.checked=cols.includes(name);
  cb.onchange=()=>{
   if(cb.checked&&!cols.includes(name))cols.push(name);
   else if(!cb.checked)cols=cols.filter((c     )=>c!==name);
   if(!cols.length)cols=['name'];
   remember();update();
  };
  lab.append(cb,el('b',null,name),el('i',null,type),el('span',null,meaning));
  grid.append(lab);
 }
 box.append(grid);
}

/* ---- the table -------------------------------------------------------------------------------------------------------- */
/* A heading clicked: sort by it, written into the query (the second click turns it round). */
function sortBy(f     ){
 const m=/(^|\s)sort:(\S+)/.exec(queryText),cur=m?m[2]:null;
 const next=cur===f?'-'+f:cur==='-'+f?f:NUMBER_FIELDS.includes(f)?'-'+f:f;
 queryText=(queryText.replace(/(^|\s)sort:\S+/g,' ').trim()+' sort:'+next).trim();
 ui.input.value=queryText;remember();update();
}
function openRecord(r     ){
 const k=r.id,C=window.CinderCampaignUI&&CinderCampaignUI.campaign&&CinderCampaignUI.campaign();
 if(/^(r|a|w|op):/.test(k)&&C&&window.CinderPersonnelUI){CinderPersonnelUI.open({key:k});return;}
 if(k.startsWith('u:')&&window.sim&&window.CinderSoldierCard&&CinderSoldierCard.showUnit){
  const u=sim.units[+k.slice(2)];
  if(u){if(window.CinderPersonnelUI)CinderPersonnelUI.close();CinderSoldierCard.showUnit(u);return;}
 }
 note=r.name+' has no file to open here.';update();
}
function drawTable(res     ){
 const box     =ui.left;box.replaceChildren();
 if(!res){box.append(el('p','pe-empty','Type a query.'));return;}
 if(!res.rows.length){box.append(el('p','pe-empty','Nobody matches.'));return;}
 const sortTerm=(/(^|\s)sort:(\S+)/.exec(queryText)||[])[2]||'';
 const t=el('table','pdb-table');
 const head=el('tr');
 head.append(el('th','pdb-tick',''));
 for(const c of cols){
  const on=sortTerm.split(',')[0].replace(/^-/,'')===c;
  const th=el('th','pdb-sort'+(on?' on':'')+((FIELD.get(c)       ).type==='number'?' num':''),c+(on?(sortTerm.startsWith('-')?' ▼':' ▲'):''));
  th.title=(FIELD.get(c)       ).meaning+' — click to sort';
  th.onclick=()=>sortBy(c);
  head.append(th);
 }
 const thead=el('thead');thead.append(head);t.append(thead);
 const body=el('tbody');
 for(const r of res.rows.slice(0,SHOW_MAX)){
  const tr=el('tr','pdb-row'+(ticked.has(r.id)?' ticked':'')+(r.alive===false?' dead':''));
  const td=el('td','pdb-tick');
  const cb=el('input');cb.type='checkbox';cb.checked=ticked.has(r.id);cb.title='Tick to compare';
  cb.onclick=()=>{
   if(cb.checked){if(ticked.size>=COMPARE_MAX){cb.checked=false;note='Four at a time.';update();return;}ticked.add(r.id);}
   else ticked.delete(r.id);
   update();
  };
  td.append(cb);tr.append(td);
  for(const c of cols){
   const v=r[c],type=(FIELD.get(c)       ).type;
   const cell=el('td',type==='number'?'num':type==='list'?'list':null);
   if(c==='name'){const b=el('button','pe-link',r.name||'—');b.title=r.id+' — open his file';b.onclick=()=>openRecord(r);cell.append(b);}
   else{
    cell.textContent=DB.show(v);
    if(type==='list'&&v&&v.length)cell.title=DB.show(v);
    /* A 0–100 figure carries its own bar. */
    if((SKILLS.has(c)||TALENT.has(c))&&v!=null){cell.classList.add('bar');cell.style.setProperty('--w',Math.max(0,Math.min(100,v))+'%');}
   }
   tr.append(cell);
  }
  body.append(tr);
 }
 t.append(body);box.append(t);
}

/* ---- the side: the chart, and the men compared ---------------------------------------------------------------------- */
function drawSide(res     ){
 const box     =ui.right;box.replaceChildren();
 /* Men ticked to compare are what he is looking at: they come first. */
 const chartBox=histogram(res?res.rows:[],chart),cmp=compare();
 if(ticked.size>=2)box.append(cmp,chartBox);else box.append(chartBox,cmp);
}
/* Bins: tens for a 0–100 figure, otherwise a round width giving about a dozen; whole numbers keep whole bins. */
function binsFor(values     ,f     ){
 if(SKILLS.has(f)||TALENT.has(f))return{lo:0,width:10,n:10};
 let lo=Math.min(...values);const hi=Math.max(...values);
 if(lo===hi)return{lo,width:1,n:1};
 const raw=(hi-lo)/12,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;
 let width=(m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p;
 if(values.every(Number.isInteger))width=Math.max(1,Math.round(width));
 lo=Math.floor(lo/width)*width;
 return{lo,width,n:Math.floor((hi-lo)/width)+1};
}
function histogram(rows     ,f     ){
 const wrap=el('section','pdb-chart');
 wrap.append(el('h4',null,'THE SPREAD OF '+f.toUpperCase()));
 const values=rows.map((r     )=>r[f]).filter((v     )=>typeof v==='number'&&isFinite(v));
 const missing=rows.length-values.length;
 if(!values.length){wrap.append(el('p','pe-empty','Nobody in the results has a '+f+'.'));return wrap;}
 const {lo,width,n}=binsFor(values,f);
 const counts=new Array(n).fill(0);
 for(const v of values)counts[Math.max(0,Math.min(n-1,Math.floor((v-lo)/width)))]++;
 const sorted=values.slice().sort((a     ,b     )=>a-b);
 const mean=values.reduce((s     ,v     )=>s+v,0)/values.length;
 const median=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
 const W=340,H=180,L=30,R=8,T=14,B=34,cw=(W-L-R)/n,top=Math.max(...counts);
 const g=svg('svg',{viewBox:'0 0 '+W+' '+H,class:'pdb-hist',role:'img','aria-label':'Histogram of '+f});
 const x=(v     )=>L+(v-lo)/(width*n)*(W-L-R),y=(c     )=>H-B-(c/top)*(H-B-T);
 g.append(svg('line',{x1:L,y1:H-B,x2:W-R,y2:H-B,class:'axis'}));
 counts.forEach((c,i)=>{
  if(!c)return;
  const bar=svg('rect',{x:L+i*cw+1,y:y(c),width:Math.max(1,cw-2),height:H-B-y(c),class:'bar'});
  bar.append(svg('title',{},(lo+i*width)+' to '+(lo+(i+1)*width)+': '+c));
  g.append(bar);
  g.append(svg('text',{x:L+i*cw+cw/2,y:y(c)-3,class:'count','text-anchor':'middle'},String(c)));
 });
 const step=n>12?Math.ceil(n/6):n>7?2:1;
 for(let i=0;i<=n;i+=step)g.append(svg('text',{x:L+i*cw,y:H-B+12,class:'tick','text-anchor':'middle'},String(Math.round((lo+i*width)*100)/100)));
 for(const [v,cls,label] of [[mean,'mean','mean'],[median,'median','median']]){
  const px=x(v);
  g.append(svg('line',{x1:px,y1:T-4,x2:px,y2:H-B,class:cls}));
  /* the mean's word to the right of its line and the median's to the left, a line apart, so that close together they
     still read */
  g.append(svg('text',{x:px+(cls==='mean'?3:-3),y:cls==='mean'?T+2:T+11,class:'mark '+cls,'text-anchor':cls==='mean'?'start':'end'},label));
 }
 const ends=SKILLS.has(f)?['untrained','elite']:TALENT.has(f)?['bottom of the intake','top']:null;
 if(ends){g.append(svg('text',{x:L,y:H-6,class:'end','text-anchor':'start'},'← '+ends[0]));g.append(svg('text',{x:W-R,y:H-6,class:'end','text-anchor':'end'},ends[1]+' →'));}
 wrap.append(g);
 const r1=(v     )=>Math.round(v*10)/10;
 wrap.append(el('p','pdb-dim',values.length+' with a '+f+' · mean '+r1(mean)+' · median '+r1(median)+' · '+sorted[0]+' to '+sorted[sorted.length-1]+(missing?' · '+missing+' without one':'')));
 wrap.append(el('p','pdb-dim',((FIELD.get(f)||{})       ).meaning||''));
 return wrap;
}
/* Two to four men side by side: a number's highest and lowest marked, words that differ from the first man's marked. */
function compare(){
 const wrap=el('section','pdb-compare');
 wrap.append(el('h4',null,'COMPARE'));
 const men       =[...ticked].map(id=>records.find(r=>r.id===id)).filter(Boolean);
 if(men.length<2){wrap.append(el('p','pe-empty',men.length?'Tick one to three more.':'Tick two to four men in the table to set them side by side.'));return wrap;}
 const tog=el('label','pdb-dim');const cb=el('input');cb.type='checkbox';cb.checked=onlyDiff;cb.onchange=()=>{onlyDiff=cb.checked;update();};
 tog.append(cb,document.createTextNode(' only where they differ'));wrap.append(tog);
 const t=el('table','pdb-cmp');
 const head=el('tr');head.append(el('th'));
 for(const m of men){const th=el('th');const x=el('button','pdb-x','×');x.title='Take him out';x.onclick=()=>{ticked.delete(m.id);update();};th.append(el('span',null,m.name),x);head.append(th);}
 t.append(head);
 for(const [name,type] of DB.FIELDS){
  if(name==='name'||name==='id')continue;
  const vals=men.map(m=>m[name]),shown=vals.map(v=>DB.show(v));
  if(shown.every(s=>s===''))continue;
  const same=shown.every(s=>s===shown[0]);
  if(onlyDiff&&same)continue;
  const tr=el('tr',same?'same':null);
  const th=el('th',null,name);th.title=(FIELD.get(name)       ).meaning;tr.append(th);
  const nums=type==='number'?vals.filter(v=>typeof v==='number'):[];
  const hi=nums.length>1?Math.max(...nums):null,lo=nums.length>1?Math.min(...nums):null;
  vals.forEach((v,i)=>{
   const td=el('td',type==='number'?'num':null,shown[i]||'—');
   if(!same){
    if(type==='number'&&typeof v==='number'&&hi!==lo){if(v===hi)td.classList.add('hi');else if(v===lo)td.classList.add('lo');}
    else if(type!=='number'&&i>0&&shown[i]!==shown[0])td.classList.add('diff');
   }
   tr.append(td);
  });
  t.append(tr);
 }
 const scroll=el('div','pdb-cmpscroll');scroll.append(t);wrap.append(scroll);
 return wrap;
}

window.CinderPersonnelDBUI={render,update,refresh:()=>{rebuild();update();},exportCsv,
 state:()=>({query:queryText,cols:cols.slice(),chart,ticked:[...ticked],records:records.length}),
 setQuery:(q     )=>{queryText=String(q||'');if(ui)ui.input.value=queryText;remember();update();},
 tick:(ids     )=>{ticked=new Set((ids||[]).slice(0,COMPARE_MAX));update();},
 chart:(f     )=>{if(NUMBER_FIELDS.includes(f)){chart=f;remember();update();}}};
})();
