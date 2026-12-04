/* trial-report.cjs [seed]: the trial, headless (src/trial.ts). The course (the pistol at 100 m, the throw, the sprint, the
   sandbag and the crate, the run through four things, the charge) and then the ring: each man of the course, carried fresh
   into the duel yard, against each frame, bare hands. Prints the book. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('fs'),path=require('path');
const SEED=+(process.argv[2]||1);
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
S.settings=S.trialSettings();
const s=new S(SEED);s.setAutoplay&&s.setAutoplay(false);
const T=s.trial;
for(let k=0;k<30*900&&!T.done;k++)s.step(1/30);
console.log(s.trialReport());
console.log('THE RING: bare hands, '+S.trialModel.ring.w+' x '+S.trialModel.ring.h+' m, '+S.trialModel.ring.limit+' s at most');
const out={seed:SEED,book:T.book,bouts:[]};
T.men.forEach((m,i)=>{
 if(m.who!=='meridian'&&m.who!=='army')return;
 for(const ser of [3,5,7]){
  S.settings=S.trialBoutSettings(T.snaps[i],ser,false);
  const y=new S(SEED);y.setAutoplay(true);
  for(let k=0;k<30*S.trialModel.ring.limit&&!y.result;k++)y.step(1/30);
  const r=y.trialBoutReport();out.bouts.push(r);
  const f=(x)=>x.landed+' of '+x.thrown+' landed ('+x.parried+' parried), hardest '+x.F+' N, '+x.E+' J'+(x.killed?', the last killed':'');
  console.log('  '+(m.label+' v S'+ser+'                ').slice(0,30)+r.secs+' s: man '+f(r.aBlows)+'; frame '+f(r.bBlows)+'; man '+r.aAfter+' (hand '+r.aHand+'), frame '+r.bAfter+(r.frameTrunk.length?' (trunk '+r.frameTrunk[0]+')':''));
 }
});
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
