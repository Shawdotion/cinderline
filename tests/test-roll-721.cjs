/* The roll 7.21 — more names for each people, the common ones commoner.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(GAME+'/index.html','utf8');
for(const [,f] of html.matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,P=S.factionPools,NM=S.namesModel,MORE=CinderNamesMore;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const stream=seed=>{let s=seed>>>0||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
const draw=(people,count,seed)=>{const r=stream(seed),out=[];for(let i=0;i<count;i++)out.push(P[people].make(r,{}));return out;};
const family=m=>m.house||m.name.split(' ').slice(1).join(' ');
/* of `count` men drawn with nobody keeping count, the share who have a family name another of them has */
const sharing=(people,count,trials)=>{let s=0;for(let t=0;t<trials;t++){const f=new Map();for(const m of draw(people,count,977+t*31))f.set(family(m),(f.get(family(m))||0)+1);
 s+=[...f.values()].filter(v=>v>1).reduce((a,b)=>a+b,0)/count;}return s/trials;};
const off=f=>{NM.on=false;try{return f();}finally{NM.on=true;}};

test('The additions are loaded before the peoples, and every roll holds each name once',()=>{
 assert(html.indexOf('names-more.js')>0&&html.indexOf('names-more.js')<html.indexOf('"peoples.js"'),'names-more.js is not loaded before peoples.js');
 const lists=[P.slavic.FIRST,P.slavic.LAST,...Object.values(P.northsea.coasts).flatMap(c=>[c.FIRST,c.LAST])];
 for(const l of lists){assert(l.rank&&l.rank.length>l.length,'a list has no roll, or a roll no longer than itself');assert.equal(new Set(l.rank).size,l.rank.length,'a name is on a roll twice');}
 assert(P.slavic.LAST.rank.length>=400,'Zarechye has '+P.slavic.LAST.rank.length+' family names');
});

test('Switched off, every man is named from the lists as they were',()=>{
 off(()=>{
  for(const m of draw('slavic',300,5)){const [g,f]=m.name.split(' ');assert(P.slavic.FIRST.includes(g)&&P.slavic.LAST.includes(f),m.name+' is not from the old lists');}
  for(const m of draw('valleys',300,6))assert.equal(m.name.split(' ').length,2,'a man of the valleys has two given names with the model off: '+m.name);
 });
 const got=new Set(draw('slavic',600,5).map(m=>m.name.split(' ')[1]));
 assert([...got].some(f=>!P.slavic.LAST.includes(f)),'switched on, nobody has one of the new family names');
});

test('In a company of a hundred and twenty, fewer men share a family name than did, of every people that names by family',()=>{
 for(const people of ['slavic','northsea','basin']){
  const was=off(()=>sharing(people,120,40)),now=sharing(people,120,40);
  assert(now<was*.75,people+': '+(now*100).toFixed(0)+'% of men share a family name, against '+(was*100).toFixed(0)+'% before');
 }
});

test('The common names are commoner, and the rare ones are there: the commonest tenth of Zarechye\'s families names about a fifth of its men',()=>{
 const roll=P.slavic.LAST.rank,top=new Set(roll.slice(0,Math.round(roll.length/10)));
 const men=draw('slavic',4000,71),share=men.filter(m=>top.has(m.name.split(' ')[1])).length/men.length;
 assert(share>.15&&share<.3,'the commonest tenth names '+(share*100).toFixed(0)+'% of the men');
 const tail=new Set(roll.slice(Math.round(roll.length*.8)));
 assert(men.some(m=>tail.has(m.name.split(' ')[1])),'nobody in four thousand has one of the rarest fifth of the names');
});

test('The valleys keep their forty-four houses; two men in five have two given names, the first of them one of the few',()=>{
 const men=draw('valleys',2000,9),houses=new Set(P.valleys.LAST);
 let two=0;
 for(const m of men){
  assert(houses.has(m.house),m.name+' is of no house of the valleys');
  const given=m.name.slice(0,m.name.length-m.house.length-1).split(' ');
  assert(given.length===1||given.length===2,m.name);
  if(given.length===2){two++;assert(MORE.valleys.lead.includes(given[0]),given[0]+' leads a double name');assert.notEqual(given[0],given[1]);}
 }
 assert(two/men.length>.25&&two/men.length<.5,(two/men.length*100).toFixed(0)+'% have two given names');
});

test('Every given name on Zarechye\'s roll makes a patronymic the language would',()=>{
 for(const g of P.slavic.FIRST.rank){const p=S.patronymic(g);assert(/(ovich|evich|ich)$/.test(p)&&!/[aeiy]ovich$/.test(p.replace(/(Andre|Serge|Alekse|Matve|Timofe|Elise|Avde|Fadde)yevich$/,'')),g+' gives '+p);}
});

test('A battle still names every man once, by his own people',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',squads:6,scenario:'none',compactLayout:'',mapSize:360,armour:'none',transport:'none',fireSupport:'none',fires:'off',factions:['federation','coalition']};
 const s=new S(21),names=s.units.filter(u=>!u.editorRemoved).map(u=>s.ensurePerson(u).name);
 assert(names.length>60,'hardly anybody is there');
 assert.equal(new Set(names).size,names.length,'two men in one battle have the same name');
});

test('A name is only a name (7.22.1): with the roll on and off the men have other names and are the same men, and the battle is the same battle',()=>{
 const make=on=>{NM.on=on;S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',squads:4,scenario:'none',compactLayout:'',mapSize:240,armour:'none',transport:'none',fireSupport:'none',fires:'off',drones:0,factions:['coalition','federation']};const s=new S(1);s.setAutoplay(true);return s;};
 const a=make(true),b=make(false);
 try{
  let other=0;
  for(let i=0;i<a.units.length;i++){
   const pa=a.ensurePerson(a.units[i]),pb=b.ensurePerson(b.units[i]);
   if(pa.name!==pb.name)other++;
   assert.equal(pa.serviceMonths,pb.serviceMonths,pa.name+' has other service than '+pb.name);
   assert.deepEqual(pa.skills,pb.skills,pa.name+' has other skills than '+pb.name);
   const ta=a.talentOf(a.units[i]),tb=b.talentOf(b.units[i]);
   assert.equal(ta&&ta.key,tb&&tb.key,pa.name+' was dealt another talent than '+pb.name);
  }
  assert(other>a.units.length*.8,'the men do not have other names: '+other+' of '+a.units.length);
  for(let i=0;i<30*20;i++){
   NM.on=true;a.step(1/30);NM.on=false;b.step(1/30);
   for(let k=0;k<a.units.length;k++){const u=a.units[k],v=b.units[k];
    assert(u.x===v.x&&u.y===v.y&&u.hp===v.hp&&u.posture===v.posture,'at '+(i/30).toFixed(1)+' s man '+k+' is not where and as he is under the other name');}
  }
 }finally{NM.on=true;}
});

console.log(n+' checks passed');
