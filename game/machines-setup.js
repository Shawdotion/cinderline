/* GENERATED from src/machines-setup.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — the machine files' setup, inside the seal.

   seat-seal.js is the last file to wrap the battle's setup: when setup has finished, every structure is given its seat,
   and nothing that runs after the seal may still be setting the battle up (test-frame-61's load slots). The machine
   files load late — after kit.js, whose acts they wrap, and the mates' and the coast's files — so their own setup work
   (the frames' bodies and kit, the battle's size and make-up, the men's 12.7s) cannot wrap setup where they stand.
   They hand it here instead, each as a layer over the setup it would have wrapped (S.machineSetupLayer), and this file,
   loaded just before the seal, lays them on in the order the files load: the same calls in the same order as the
   wrappers they were, run inside the seal. Every layer passes a battle without frames straight through. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S}=Sim,P=S.prototype;
const layers       =[];
let made     =null;
S.machineSetupLayer=function(L     ){layers.push(L);made=null;};
const base=P.setup;
P.setup=function(...args       ){
 if(!made){let f=base;for(const L of layers)f=L(f);made=f;}
 return made.apply(this,args);
};
})(typeof globalThis!=='undefined'?globalThis:this);
