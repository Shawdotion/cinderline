/* GENERATED from src/mind-marks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The marks (On sight 7.395): every version of the soldiers' minds kept, and each side's chosen.

   A change to how men decide is a MARK, as a design's versions are: Mark 1, Mark 2. Each is registered here when its
   file loads, with the edition it came in, and the code it changes asks before it acts whether the man's side has it:

     S.mindMark({key:'onsight', edition:'7.395', date:'2026-12-20', what:'...', model:S.onSightModel})
     if (this.mindHas(u, 'onsight')) { ...the new way... } else { ...the way before... }

   A side's mind is an edition: it has every mark up to and including that edition and none after (sim.minds, from
   S.settings.minds [blue, red]; missing, both sides have every mark). So blue on 7.395 against red on 7.393 is the new
   mind against the old one in the same battle, on the same ground, from the same start: the bout tools/ai/bout.cjs
   runs, both ways round. Nothing is lost: the old way stays in the code beside the new, behind its mark, for as long as
   it is kept, and S.mindMarks says what each mark changed. A mark's model switch (model.on false) takes it from both
   sides at once, as every switch in the battle does.

   Older minds than the first mark (7.394 and before) are not in the code twice: they are whole trees, kept by git and
   frozen beside the builds (tools/ai/freeze.cjs), and measured, not fought, against a new one (tools/ai/why.cjs tree=).

   THE CONTRACT
   S.mindMark(spec)         registers a mark: {key, edition, date, what, model?}
   S.mindMarks              {key: spec}, in the order registered
   S.mindEditions()         the editions the marks name, oldest first, with 'before' (none of them) first
   P.mindHas(u, key)        whether the man's side has the mark (true for a mark nobody registered, and for a man of
                            neither side: civilians, the infected, police are the battle's newest)
   S.mindParse(text)        '7.395', 'new -danger', '7.393 +onsight' -> {edition, plus, minus}: a mark fought alone
   sim.minds                [blue, red]: each side's mind as parsed, or null for the newest */
(function(root     ){
'use strict';
if(!root.CinderSim)return;
const S=root.CinderSim.Simulation,P=S.prototype;
const MARKS     =S.mindMarks={};
/* '7.395' -> [7, 395]; '7.147.6' -> [7, 147, 6]; 'before' sorts before everything */
const parts=(e        )=>e==='before'?[-1]:String(e).split('.').map(Number);
const cmp=(a        ,b        )=>{const x=parts(a),y=parts(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return 0;};
S.mindEditionCmp=cmp;
S.mindMark=function(spec     ){
 if(!spec||!spec.key||!spec.edition)throw new Error('a mark needs a key and an edition');
 MARKS[spec.key]=Object.assign({date:'',what:'',model:null},spec);
 return MARKS[spec.key];
};
S.mindEditions=function(){
 const set=new Set        ();for(const k in MARKS)set.add(MARKS[k].edition);
 return['before',...[...set].sort(cmp)];
};
/* A mind as written: an edition, or 'new' for every mark, and any marks put in or left out by name, so one mark can be
   fought without the rest: '7.395', 'new -danger', '7.393 +onsight'. Read once, when the battle is set up. */
S.mindParse=function(m     ){
 if(m==null||m==='')return null;
 const o={edition:null               ,plus:new Set        (),minus:new Set        (),text:String(m)};
 for(const w of String(m).trim().split(/\s+/)){
  if(w[0]==='+')o.plus.add(w.slice(1));else if(w[0]==='-')o.minus.add(w.slice(1));else if(w!=='new')o.edition=w;
 }
 return o;
};
P.mindHas=function(u     ,key        ){
 const M=MARKS[key];if(!M)return true;
 if(M.model&&M.model.on===false)return false;
 const v=this.minds?this.minds[u&&u.team===1?1:u&&u.team===0?0:-1]:null;
 if(!v)return true;
 if(v.minus.has(key))return false;
 if(v.plus.has(key))return true;
 return !v.edition||cmp(M.edition,v.edition)<=0;
};
/* each side's mind from the settings, when the battle is set up; a page that does not say leaves both on the newest.
   Loaded after operations.js: its setup is the battle's own and calls none before it, so a wrap put on earlier is
   dropped, and both sides were the newest whatever the settings said. After cqb-contract.js, not straight after
   operations.js: men-index.js, fixtures.js and the contract hold the slots behind it (test-frame-61,
   test-cqb2-contract). */
const setup=P.setup;
P.setup=function(){
 const m=S.settings&&S.settings.minds;
 this.minds=Array.isArray(m)?[S.mindParse(m[0]),S.mindParse(m[1])]:null;
 return setup.apply(this,arguments);
};
})(typeof window!=='undefined'?window:globalThis);
