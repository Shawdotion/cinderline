/* Personnel database 6.3.3 (personnel-db.js): every person the game knows, one record each, and its query language.

   Shape, not golden numbers:
   - every source (the roll, the depot, the detachments, the gone, the town's register, the battle) makes records with
     exactly the documented fields, each of its documented kind; a man of the company on the field is one record, and
     his body read off the roll is the body the battle drew for him;
   - the query language parses and filters as PERSONNEL-DB.md says, sorts with nulls last, and its mistakes are plain
     sentences with a suggestion;
   - CSV puts a cell with a comma, a quote or a line break in quotes and doubles its quotes;
   - reading the database changes nothing: the campaign is the same to the byte, and a battle read in the middle goes on
     exactly as the same battle not read.
   About half a minute. node tests/test-personnel-db.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,C=CinderCampaign,DB=CinderDB;
if(C.exerciseModel)C.exerciseModel.simulate=false;
const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

/* A company, its depot, and a battle of its own on a small field. */
function campaignBattle(seed){
 const c=C.newCampaign({seed,strength:32});
 C.academyEnsure(c);
 const settings=C.operationSettings(c);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:''};
 const s=new S(4100+seed);
 return{c,s};
}
const run=(s,secs)=>{for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);};
/* Every man's own state, field by field (the things he does and has; not the caches a reader fills, such as his body). */
function digest(s){
 const out=[];
 for(const u of s.units){
  const row=[u.id];
  for(const [k,v] of Object.entries(u))if(k!=='physique'&&(typeof v==='number'||typeof v==='boolean'||typeof v==='string'))row.push(k+'='+v);
  const p=u.person;
  if(p)for(const [k,v] of Object.entries(p))if(typeof v==='number'||typeof v==='boolean'||typeof v==='string')row.push('p.'+k+'='+v);
  if(p&&p.skills)row.push('sk='+JSON.stringify(p.skills));
  out.push(row.join(','));
 }
 return s.time+'|'+out.join('\n');
}
const KIND={text:v=>typeof v==='string',number:v=>typeof v==='number'&&isFinite(v),bool:v=>typeof v==='boolean',list:v=>Array.isArray(v)};
function checkShape(r,where){
 const keys=Object.keys(r).sort(),want=DB.FIELDS.map(f=>f[0]).sort();
 assert.deepEqual(keys,want,where+' '+r.id+': not the documented fields');
 for(const [name,type] of DB.FIELDS){
  const v=r[name];
  if(type==='list')assert(Array.isArray(v),where+' '+r.id+'.'+name+' is not a list');
  else if(v!=null)assert(KIND[type](v),where+' '+r.id+'.'+name+' should be '+type+', is '+JSON.stringify(v));
 }
 for(const k of [...DB.TALENT_KEYS,...DB.SKILL_KEYS,'skill'])if(r[k]!=null)assert(r[k]>=0&&r[k]<=100&&Number.isInteger(r[k]),where+' '+r.id+'.'+k+' = '+r[k]);
 for(const b of r.bonds)assert(typeof b.id==='string'&&typeof b.name==='string'&&typeof b.strength==='number','a bond '+JSON.stringify(b));
 assert(r.name&&r.id,where+': a record with no name or id');
}

test('every source makes records of the documented shape; a man on the field is one record, with his own body',()=>{
 const {c,s}=campaignBattle(12);
 const a=c.academy;
 /* What a fresh campaign may not have yet: a detachment's operator and a man the depot let go. */
 a.cadre??={running:null,detachments:[],history:[]};
 a.cadre.detachments.push({name:'KESTREL',operators:[{id:'x9',name:'Operator Nine',portraitKey:'cand:x9:Operator Nine',
  skills:{marksmanship:.8,handling:.7,acquisition:.75,observation:.7,discipline:.8,fieldcraft:.85,composure:.8},tasks:3}]});
 if(!(a.intakes||[]).some(i=>(i.candidates||[]).length))(a.intakes??=[]).push({name:'Course 9',week:2,candidates:[{id:'a901',name:'Cand One',age:19,
  state:'TRAINING',syndicate:'1 Syndicate',measured:{marksmanship:.4,handling:.5},confidence:{marksmanship:.2},record:[{week:1,event:'Arrived'}]}]});
 (a.history??=[]).push({name:'Course 0',board:{roll:[{id:'a900',name:'Gone Man',state:'DISCHARGED',measured:{marksmanship:.3},record:[{week:3,event:'Discharged'}]}]}});
 run(s,3);
 const town=S.townBuild({seed:5,population:400});
 const ctxOff={campaign:c,sim:null};
 const by={};
 for(const [name,f] of Object.entries(DB.sources))by[name]=f(name==='town'?{campaign:null,sim:{town,units:[]}}:name==='battle'?{campaign:c,sim:s}:ctxOff);
 const prefix={register:'n:',roll:'r:',depot:/^(a|w):/,detachments:'op:',gone:'a:',town:'t:',battle:/^(r|u):/};
 for(const [name,list] of Object.entries(by)){
  assert(list.length,'no records from '+name);
  for(const r of list){
   checkShape(r,name);
   const p=prefix[name];
   assert(typeof p==='string'?r.id.startsWith(p):p.test(r.id),name+' made the id '+r.id);
  }
 }
 /* Shape in numbers that mean something. */
 const roll=by.roll;
 assert(roll.every(r=>r.height>150&&r.height<215&&r.weight>45&&r.weight<140&&r.age>=17&&r.age<=50),'a body off the roll out of its population');
 assert(roll.every(r=>r.skill!=null&&r.nerve!=null&&(r.skillsKnown==='his own'||r.skillsKnown==='expected')),'a man of the roll without skills or talent');
 assert(roll.some(r=>r.style)&&roll.some(r=>r.rank==='SGT'||r.rank==='LT'||r.rank==='CPT'),'no officer, or no style');
 if(Object.values((c.bonds&&c.bonds.pairs)||{}).some(v=>v>=.25))assert(roll.some(r=>r.bonds.length),'nobody on the roll is bonded, and there are bonds');
 assert(by.town.every(r=>r.age>=0&&r.height>40&&r.side!=null),'a townsperson without an age, a body or a side');
 assert(by.depot.some(r=>r.skillsKnown==='measured'),'no candidate with what the depot has measured');
 /* One man, two places: the battle's record of him takes the roll's place, and his body is the one the battle drew. */
 const all=DB.men({campaign:c,sim:s});
 const ids=all.map(r=>r.id);
 assert.equal(new Set(ids).size,ids.length,'two records with one id');
 const onField=s.units.filter(u=>u.person&&u.person.campaignId!=null&&!u.editorRemoved);
 assert(onField.length>=6,'too few of the company on the field ('+onField.length+')');
 for(const u of onField){
  const r=all.find(x=>x.id==='r:'+u.person.campaignId);
  assert(r&&r.source==='battle'&&r.place==='field','his record is not the field\'s');
  const off=roll.find(x=>x.id===r.id);
  assert.equal(off.height,r.height,'his body off the roll is not the body the battle drew ('+off.height+' / '+r.height+')');
  assert.equal(off.weight,r.weight);assert.equal(off.grip,r.grip);assert.equal(off.age,r.age);
 }
 assert(!all.some(r=>r.id.startsWith('u:')&&s.units[+r.id.slice(2)].person?.campaignId!=null),'a man of the company twice');
 assert(all.some(r=>r.side==='theirs'),'nobody of theirs on the map');
 console.log('   sources: '+Object.entries(by).map(([k,v])=>k+' '+v.length).join(', ')+'; men() '+all.length);
});

/* A handful of men made by hand, so that every answer is known. */
function men(){
 const mk=(id,o)=>Object.assign(DB.blank(),{id,source:'roll',side:'ours',alive:true},o);
 return[
  mk('r:1',{name:'Tom Hale',rank:'SGT',role:'RIFLE',section:'ALPHA',state:'FIT',nerve:82,kills:3,age:24,quirks:['cool','flinch'],
   bonds:[{id:'r:2',name:'Ben Ash',strength:55}],style:'Cautious'}),
  mk('r:2',{name:'Ben Ash',rank:'PTE',role:'MG',section:'ALPHA',state:'WOUNDED',nerve:61,kills:0,age:19,quirks:['steady'],
   bonds:[{id:'r:1',name:'Tom Hale',strength:55}]}),
  mk('r:3',{name:'Sam Hale',rank:'PTE',role:'AT',section:'BRAVO',state:'DEAD',alive:false,nerve:null,kills:1,age:31,quirks:[]}),
  mk('r:4',{name:'Joe Peel',rank:'LT',role:'RIFLE',section:'BRAVO',state:'FIT',nerve:90,kills:3,age:28,quirks:['cool','steady','fumbles']})
 ];
}
const names=rows=>rows.map(r=>r.name.split(' ')[0]).join(',');
test('the query language parses and filters as documented, and says what is wrong',()=>{
 const L=men(),q=s=>{const res=DB.query(s,L);assert(!res.error,s+': '+res.error);return names(res.rows);};
 assert.equal(q(''),'Tom,Ben,Sam,Joe','nothing is everybody');
 assert.equal(q('hale'),'Tom,Sam','a word matches names');
 assert.equal(q('"tom hale"'),'Tom','a quoted name');
 assert.equal(q('role:MG'),'Ben');
 assert.equal(q('role:mg,at'),'Ben,Sam','field:a,b is any of them, in any case');
 assert.equal(q('section:alph'),'Tom,Ben','the start of a word');
 assert.equal(q('rank=LT'),'Joe','= is exactly');
 assert.equal(q('rank:SG'),'Tom','while : is the start of a word (SGT)');
 assert.equal(q('rank:G'),'','and only the start');
 assert.equal(q('id:r:'),'Tom,Ben,Sam,Joe','typed with a stop in it, the text contains it');
 assert.equal(q('ale'),'','a word of the name has to start with it ("ale" is not "Hale")');
 assert.equal(q('role:A'),'Sam','role:A is AT, not RIFLE or a CANDIDATE');
 assert.equal(q('state!=DEAD'),'Tom,Ben,Joe');
 assert.equal(q('kills:3'),'Tom,Joe','a number equals');
 assert.equal(q('kills!=3'),'Ben,Sam');
 assert.equal(q('nerve>80'),'Tom,Joe');assert.equal(q('nerve>=82'),'Tom,Joe');assert.equal(q('nerve<82'),'Ben');assert.equal(q('age<=24'),'Tom,Ben');
 assert.equal(q('nerve!=61'),'Tom,Sam,Joe','!= is not field:value, and a man with no figure is not 61');
 assert.equal(q('quirks:cool'),'Tom,Joe','a list holds it');
 assert.equal(q('quirks!=cool'),'Ben,Sam');
 assert.equal(q('quirks>=2'),'Tom,Joe','a list against a number is its length');
 assert.equal(q('alive:no'),'Sam');
 assert.equal(q('has:style'),'Tom');assert.equal(q('has:quirks'),'Tom,Ben,Joe');
 assert.equal(q('bonded:hale'),'Ben');assert.equal(q('bonded:ash'),'Tom');
 assert.equal(q('role:RIFLE nerve>85'),'Joe','spaces are AND');
 assert.equal(q('role:MG | nerve>85'),'Ben,Joe','| is OR');
 assert.equal(q('role:MG |'),'Ben','a half-typed | is left out');
 assert.equal(q('sort:-kills,name'),'Joe,Tom,Sam,Ben','descending, then by name');
 assert.equal(q('sort:nerve'),'Ben,Tom,Joe,Sam','a man with no figure goes last');
 assert.equal(q('sort:-nerve'),'Joe,Tom,Ben,Sam','last both ways');
 assert.equal(q('sort:-nerve limit:2'),'Joe,Tom');
 assert.equal(q('mks>0'),'','a short name the list uses (MKS) is the field');
 const res=DB.query('sort:-kills limit:1',L);assert.equal(res.matched,4);assert.equal(res.rows.length,1);
 /* Mistakes, as sentences. */
 const err=s=>{const r=DB.query(s,L);assert(r.error,s+' should be a mistake');return r.error;};
 assert.equal(err('nerv>3'),"no field 'nerv' — did you mean nerve?");
 assert.match(err('kils:2'),/did you mean kills\?/);
 assert.match(err('marksmansip>50'),/did you mean marksmanship\?/);
 assert.match(err('zzqx:1'),/^no field 'zzqx' \(CinderDB\.fields\(\) lists them\)$/);
 assert.equal(err('nerve>abc'),"nerve>abc: 'abc' is not a number");
 assert.match(err('name>3'),/compares numbers; name is text/);
 assert.match(err('limit:0'),/whole number/);
 assert.match(err('sort:-nerv'),/did you mean nerve\?/);
 assert.match(err('name:"tom'),/quote is not closed/);
 assert.match(err('bonded:'),/needs a name/);
 assert.match(err('has:'),/has:style/);
 assert.match(err('alive:maybe'),/yes or no/);
 assert.throws(()=>DB.find('nerv>3',L),/did you mean nerve/,'find throws the same sentence');
 assert.equal(DB.get('r:4',L).name,'Joe Peel');assert.equal(DB.get('peel',L).id,'r:4');
});

test('CSV escapes commas, quotes and line breaks, and reads back cell for cell',()=>{
 const r=Object.assign(DB.blank(),{id:'r:9',name:'O"Neil, Jim',role:'MG',history:['Op 2: wounded, badly','said "no"\nand went'],kills:2,alive:true,
  bonds:[{id:'r:1',name:'Hale, Tom',strength:61}],where:' spaced '});
 const text=DB.csv([r],['id','name','role','kills','alive','history','bonds','where','style']);
 const lines=text.split('\r\n');
 assert.equal(lines[0],'id,name,role,kills,alive,history,bonds,where,style');
 assert(text.startsWith('id,name')&&text.endsWith('\r\n'));
 assert(text.includes('"O""Neil, Jim"'),'the quote doubled and the cell quoted: '+text);
 assert(text.includes('"Op 2: wounded, badly; said ""no""\nand went"'),'a list with a comma, a quote and a line break');
 assert(text.includes('"Hale, Tom (61)"'));assert(text.includes('" spaced "'));
 /* Read back with RFC 4180's rules. */
 const cells=[];let cur='',row=[],inq=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(inq){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++;}else inq=false;}else cur+=ch;continue;}
  if(ch==='"')inq=true;else if(ch===','){row.push(cur);cur='';}
  else if(ch==='\r'){row.push(cur);cur='';cells.push(row);row=[];i++;}
  else cur+=ch;
 }
 assert.deepEqual(cells[1],['r:9','O"Neil, Jim','MG','2','yes','Op 2: wounded, badly; said "no"\nand went','Hale, Tom (61)',' spaced ','']);
});

test('reading the database changes nothing: the campaign to the byte, the battle step for step',()=>{
 const A=campaignBattle(21),B=campaignBattle(21);
 run(A.s,12);run(B.s,12);
 assert.equal(digest(A.s),digest(B.s),'the two battles are not the same battle to begin with');
 const before=JSON.stringify(A.c);
 /* Everything the screen and the console do. */
 const all=DB.men({campaign:A.c,sim:A.s});
 DB.query('side:ours sort:-skill',all);DB.query('has:style | closeBonds>=1',all);DB.query('nerv>3',all);
 DB.csv(all);DB.get(all[0].id,all);
 for(const f of Object.values(DB.sources))f({campaign:A.c,sim:A.s});
 assert.equal(JSON.stringify(A.c),before,'reading the database wrote the campaign');
 run(A.s,12);run(B.s,12);
 assert.equal(digest(A.s),digest(B.s),'the battle read in the middle went on differently');
 assert(A.s.time>20,'the battle ended early ('+A.s.time+' s)');
});

(async()=>{
 let failed=0;
 for(const [name,f] of tests){
  const t0=Date.now();
  try{await f();console.log('PASS '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}
  catch(e){failed++;console.log('FAIL '+name+'\n   '+(e&&e.stack||e));}
 }
 console.log(failed?failed+' of '+tests.length+' FAILED':'all '+tests.length+' passed');
 process.exit(failed?1:0);
})();
