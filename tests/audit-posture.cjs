/* Move 6.1 (M1) — the audit of everything that writes a man's posture.

   `posture` is an accessor from 6.1 (locomotion.js): written while the battle is being stepped it is a wish his body
   carries out over the next half second or so; written between steps it is a placement and holds at once. Code that
   was written when a write was the man's posture at once can go wrong three ways, and this lists every writer with
   the ones to look at marked:

   - READ-BACK: the same function reads `posture` again after writing it. In a step it reads the body, not the wish:
     the old class, until his body gets there.
   - GUARDED: the write is guarded by a test of `posture` ("unless prone, go prone and ..."). In a step the guard
     stays true until his body gets there, so whatever else the guard does may happen again on every think.
   - SELF: the value written reads `posture` itself (`u.posture = u.posture==='prone' ? ... : u.posture`). Written in a
     step, it writes back the class his body is in, which cancels a wish on its way.

   Also counted: `posture:` in object literals (mostly data: slots, plans, scene poses; `Object.assign(man,{posture})`
   is a write) and every mention of `.posture`. Files after portraits.js run on the page, outside the step, where a
   write would be a placement: none may write a man's posture (test-move-61.cjs, and test-frame-61.cjs's lint).

   node tests/audit-posture.cjs            the summary and every marked writer
   node tests/audit-posture.cjs --all      every writer
   node tests/audit-posture.cjs --json     the list as JSON (what the tests read) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
const order=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const pageFrom=order.indexOf('portraits.js');
const files=fs.readdirSync(base).filter(f=>/\.js$/.test(f)&&!/^test-/.test(f)).sort((a,b)=>{const i=order.indexOf(a),j=order.indexOf(b);return(i<0?1e9:i)-(j<0?1e9:j)||a.localeCompare(b);});

/* Code with strings, comments and regular expressions blanked to spaces (lengths kept), so braces and names are found
   only in code. Rough but enough for this code base: a slash starts a regular expression after an operator, an
   opening bracket, a comma, a colon or a keyword. */
function blank(src){
 const out=src.split('');let i=0;const n=src.length;
 const put=(a,b)=>{for(let k=a;k<b;k++)if(out[k]!=='\n')out[k]=' ';};
 let lastSig='';
 const tmpl=[];
 while(i<n){
  const c=src[i],d=src[i+1];
  if(c==='/'&&d==='/'){const e=src.indexOf('\n',i);const j=e<0?n:e;put(i,j);i=j;continue;}
  if(c==='/'&&d==='*'){const e=src.indexOf('*/',i+2);const j=e<0?n:e+2;put(i,j);i=j;continue;}
  if(c==='\''||c==='"'){let j=i+1;while(j<n&&src[j]!==c){if(src[j]==='\\')j++;if(src[j]==='\n')break;j++;}put(i+1,j);i=j+1;lastSig='a';continue;}
  if(c==='`'){let j=i+1;while(j<n&&src[j]!=='`'){if(src[j]==='\\'){j+=2;continue;}if(src[j]==='$'&&src[j+1]==='{'){let depth=1,k=j+2;while(k<n&&depth){if(src[k]==='{')depth++;else if(src[k]==='}')depth--;k++;}j=k;continue;}j++;}put(i+1,j);i=j+1;lastSig='a';continue;}
  if(c==='/'){
   const re=lastSig===''||/[(,=:[!&|?{};+\-*%<>~^]$/.test(lastSig)||/\b(return|typeof|case|do|else|in|of)$/.test(lastSig);
   if(re){let j=i+1,cls=false;while(j<n){const ch=src[j];if(ch==='\\'){j+=2;continue;}if(ch==='\n')break;if(cls){if(ch===']')cls=false;}else if(ch==='[')cls=true;else if(ch==='/')break;j++;}
    put(i+1,j);j++;while(j<n&&/[a-z]/.test(src[j]))j++;i=j;lastSig='a';continue;}
  }
  if(!/\s/.test(c)){lastSig=/[\w$]/.test(c)?(lastSig.length<12&&/[\w$]$/.test(lastSig)?lastSig+c:c):c;}
  i++;
 }
 return out.join('');
}
/* For each brace in the blanked code: its match, and whether it opens a function's body. */
function blocks(code){
 const open=[],spans=[];
 for(let i=0;i<code.length;i++){
  const c=code[i];
  if(c==='{'){
   const before=code.slice(Math.max(0,i-400),i);
   const fn=/=>\s*$/.test(before)||/\bfunction\b[^{};]*\)\s*$/.test(before)||/(?:^|[;{},\s])(?:get|set|async\s+)?[A-Za-z_$][\w$]*\s*\([^(){};]*\)\s*$/.test(before)&&!/\b(if|for|while|switch|catch|with)\s*\([^(){};]*\)\s*$/.test(before);
   open.push({at:i,fn});
  }else if(c==='}'){const o=open.pop();if(o)spans.push({from:o.at,to:i,fn:o.fn});}
 }
 return spans;
}
const ASSIGN=/([A-Za-z_$][\w$]*(?:\??\.[A-Za-z_$][\w$]*|\[[^\]\n]{1,40}\])*)\.posture\s*(?:\?\?)?=(?!=)/g;
const rows=[],per={};
let literals=0,mentions=0;
for(const f of files){
 const src=fs.readFileSync(path.join(base,f),'utf8');
 const code=blank(src);
 const all=blocks(code).sort((a,b)=>(a.to-a.from)-(b.to-b.from)),spans=all.filter(s=>s.fn);
 const lineAt=i=>src.slice(0,i).split('\n').length;
 const P=per[f]={writes:0,literals:0,mentions:0,marked:0,where:order.indexOf(f)<0?'not loaded':order.indexOf(f)>=pageFrom?'page':'battle'};
 P.mentions=(code.match(/\.posture\b/g)||[]).length;mentions+=P.mentions;
 P.literals=(code.match(/[{,]\s*posture\s*:/g)||[]).length;literals+=P.literals;
 for(const m of code.matchAll(ASSIGN)){
  const obj=m[1].replace(/\?\./g,'.'),at=m.index,eq=at+m[0].length;
  P.writes++;
  const fn=spans.find(s=>s.from<at&&s.to>at)||{from:0,to:code.length};
  /* the value written: to the end of the statement */
  let j=eq,depth=0;for(;j<code.length;j++){const c=code[j];if(c==='('||c==='['||c==='{')depth++;else if(c===')'||c===']'||c==='}'){if(!depth)break;depth--;}else if((c===';'||c===',')&&!depth)break;}
  const rhs=code.slice(eq,j);
  const esc=obj.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const self=new RegExp(esc+'\\.posture\\b').test(rhs);
  /* reads after the write, in the same function */
  const after=code.slice(j,fn.to);
  const readBack=new RegExp(esc+'\\.posture\\b(?!\\s*(?:\\?\\?)?=(?!=))').test(after);
  /* a test of posture guarding the write: the statement it is in, back to the last ; { or } at the same depth */
  let k=at-1;depth=0;for(;k>fn.from;k--){const c=code[k];if(c===')'||c===']')depth++;else if(c==='('||c==='['){if(!depth)continue;depth--;}else if((c===';'||c==='{'||c==='}')&&!depth)break;}
  const head=code.slice(k+1,at);
  /* ...or the block it is in: `if(u.posture!=='prone'){...;u.posture='prone';...}` (the innermost block that is not a
     function's body, when an if opens it) */
  let cond='';
  const blk=all.find(s=>s.from<at&&s.to>at);
  if(blk&&!blk.fn){
   let e=blk.from-1;while(e>fn.from&&/\s/.test(code[e]))e--;
   if(code[e]===')'){let s=e-1,dp=0;for(;s>fn.from;s--){const c=code[s];if(c===')')dp++;else if(c==='('){if(!dp)break;dp--;}}
    if(/\bif\s*$/.test(code.slice(Math.max(0,s-8),s)))cond=code.slice(s,e+1);}
  }
  const POST=/\.posture\s*[!=]==?|\.posture\s*\)/;
  const guarded=POST.test(head)||POST.test(cond);
  const line=lineAt(at);
  const text=src.split('\n')[line-1].trim();
  const r={file:f,line,where:P.where,obj,readBack,guarded,self,text:text.length>160?text.slice(0,157)+'...':text};
  if(readBack||guarded||self)P.marked++;
  rows.push(r);
 }
 /* Object.assign(man,{... posture: ...}) is a write too */
 for(const m of code.matchAll(/Object\.assign\(\s*([A-Za-z_$][\w$.]*)\s*,\s*\{[^{}]*?\bposture\s*:/g)){
  P.writes++;const line=lineAt(m.index);const text=src.split('\n')[line-1].trim();
  rows.push({file:f,line,where:P.where,obj:m[1],readBack:false,guarded:false,self:false,assign:true,text:text.length>160?text.slice(0,157)+'...':text});
 }
}
const writes=rows.length,writerFiles=Object.values(per).filter(p=>p.writes).length;
const out={files:files.length,writerFiles,writes,literals,mentions,
 marked:{readBack:rows.filter(r=>r.readBack).length,guarded:rows.filter(r=>r.guarded).length,self:rows.filter(r=>r.self).length},
 pageWriters:rows.filter(r=>r.where==='page').map(r=>r.file+':'+r.line),rows,per};
if(require.main===module){
 const arg=process.argv[2];
 if(arg==='--json'){console.log(JSON.stringify(out,null,1));return;}
 console.log('posture writers: '+writes+' writes in '+writerFiles+' files (of '+files.length+'); '+literals+' "posture:" literals; '+mentions+' mentions of .posture');
 console.log('marked: '+out.marked.readBack+' read back in the same function, '+out.marked.guarded+' guarded by a test of posture, '+out.marked.self+' writing a value read from posture');
 console.log('page files writing posture: '+(out.pageWriters.join(', ')||'none'));
 for(const r of rows)if(arg==='--all'||r.readBack||r.guarded||r.self)
  console.log((r.readBack?'R':'.')+(r.guarded?'G':'.')+(r.self?'S':'.')+(r.assign?'A':' ')+' '+(r.file+':'+r.line).padEnd(26)+' '+r.text);
}
module.exports=out;
