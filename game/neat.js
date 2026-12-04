/* GENERATED from src/neat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — NEAT: networks that grow, for brains that are evolved rather than written.

   NeuroEvolution of Augmenting Topologies (Stanley and Miikkulainen, 2002), complete and small:

     GENOMES      node genes (input, bias, hidden, output) and connection genes, each connection with the
                  innovation number of the mutation that first made it, so that two genomes can be lined
                  up gene by gene however differently they have grown.
     MUTATION     weights nudged or replaced; a new connection between two unconnected nodes; a new node
                  splitting a connection in two (the old one disabled, the new ones weighted so the network
                  computes nearly what it did); a connection switched on or off.
     CROSSOVER    matching genes from either parent at random, disjoint and excess genes from the fitter.
     SPECIES      genomes grouped by compatibility distance (excess, disjoint, mean weight difference), each
                  species' fitness shared among its members so a new structure has time to find its weights
                  before it has to compete with the old ones; species that stop improving are retired; the
                  champion of every sizeable species is kept unchanged.
     NETWORKS     feed-forward by default (activated in topological order), or recurrent (one step per call,
                  state kept), which is what a brain that has to remember needs.

   Everything is deterministic from the population's seed, so a training run can be repeated exactly, and
   everything serialises to plain JSON, so an evolved brain is a file. Nothing here knows about soldiers —
   brains.js is where a network meets a decision. */
(function(root){
'use strict';
function rngOf(seed     ){let s=(seed>>>0)||0x2f6b7c1d;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const ACT     ={
 sigmoid:(x     )=>1/(1+CinderDMath.exp(-4.9*x)),
 tanh:(x     )=>CinderDMath.tanh(x),
 relu:(x     )=>x>0?x:0,
 identity:(x     )=>x,
 gauss:(x     )=>CinderDMath.exp(-x*x*2.5)
};

const DEFAULTS={
 population:120,
 inputs:2,outputs:1,
 outputActivation:'sigmoid',hiddenActivation:'tanh',activationMutate:.0,
 recurrent:false,
 c1:1,c2:1,c3:.4,threshold:3,targetSpecies:8,thresholdStep:.15,
 weightMutate:.8,weightPerturb:.9,weightPower:.5,weightRange:4,
 addConnection:.08,addNode:.03,toggle:.01,
 crossover:.75,interspecies:.002,
 elitism:1,survival:.25,stagnation:15,
 initialConnected:true
};

class Innovations{                                                            
 constructor(next      ){this.next=next||1;this.map=new Map();this.nodeNext=null;}
 conn(a     ,b     ){const k=a+'>'+b;if(!this.map.has(k))this.map.set(k,this.next++);return this.map.get(k);}
 /* Splitting the same connection in the same generation gives the same new node everywhere. */
 split(innov     ,makeNode     ){const k='split:'+innov;if(!this.map.has(k))this.map.set(k,makeNode());return this.map.get(k);}
 newGeneration(){for(const k of [...this.map.keys()])if(k.startsWith('split:'))this.map.delete(k);}
}

class Genome{                                                                                                           
 constructor(nodes     ,conns     ){this.nodes=nodes||[];this.conns=conns||[];this.fitness=0;this.adjusted=0;this.species=null;}
 clone(){const g=new Genome(this.nodes.map((n     )=>({...n})),this.conns.map((c     )=>({...c})));return g;}
 toJSON(){return{nodes:this.nodes,conns:this.conns,fitness:this.fitness};}
 static from(o     ){const g     =new Genome(o.nodes.map((n     )=>({...n})),o.conns.map((c     )=>({...c})));g.fitness=o.fitness||0;return g;}
 static minimal(cfg     ,inn     ,r     ){
  const nodes=[];let id=0;
  for(let i=0;i<cfg.inputs;i++)nodes.push({id:id++,type:'in'});
  nodes.push({id:id++,type:'bias'});
  for(let i=0;i<cfg.outputs;i++)nodes.push({id:id++,type:'out',act:cfg.outputActivation});
  const g     =new Genome(nodes,[]);
  if(cfg.initialConnected){
   for(const a of nodes)if(a.type==='in'||a.type==='bias')for(const b of nodes)if(b.type==='out')
    g.conns.push({in:a.id,out:b.id,w:(r()*2-1)*cfg.weightRange*.5,on:true,innov:inn.conn(a.id,b.id)});
  }
  return g;
 }
 maxNode(){let m=0;for(const n of this.nodes)if(n.id>m)m=n.id;return m;}
 /* Would a connection a→b make a cycle (feed-forward genomes refuse it)? */
 makesCycle(a     ,b     ){
  if(a===b)return true;
  const out=new Map();for(const c of this.conns){if(!out.has(c.in))out.set(c.in,[]);out.get(c.in).push(c.out);}
  const seen=new Set([b]),stack=[b];
  while(stack.length){const n=stack.pop();if(n===a)return true;for(const m of out.get(n)||[])if(!seen.has(m)){seen.add(m);stack.push(m);}}
  return false;
 }
 mutate(cfg     ,inn     ,r     ){
  if(r()<cfg.weightMutate)for(const c of this.conns){
   if(r()<cfg.weightPerturb)c.w+=(r()*2-1)*cfg.weightPower;else c.w=(r()*2-1)*cfg.weightRange;
   c.w=Math.max(-8,Math.min(8,c.w));
  }
  if(r()<cfg.addConnection)this.addConnection(cfg,inn,r);
  if(r()<cfg.addNode)this.addNode(cfg,inn,r);
  if(r()<cfg.toggle&&this.conns.length){const c=this.conns[Math.floor(r()*this.conns.length)];c.on=!c.on;}
  if(cfg.activationMutate&&r()<cfg.activationMutate){const hid=this.nodes.filter((n     )=>n.type==='hid');if(hid.length){const n=hid[Math.floor(r()*hid.length)];const keys=Object.keys(ACT);n.act=keys[Math.floor(r()*keys.length)];}}
 }
 addConnection(cfg     ,inn     ,r     ){
  const from=this.nodes.filter((n     )=>n.type!=='out'),to=this.nodes.filter((n     )=>n.type==='hid'||n.type==='out');
  for(let tries=0;tries<20;tries++){
   const a=from[Math.floor(r()*from.length)],b=to[Math.floor(r()*to.length)];
   if(!a||!b||a.id===b.id)continue;
   if(this.conns.some((c     )=>c.in===a.id&&c.out===b.id))continue;
   if(!cfg.recurrent&&this.makesCycle(a.id,b.id))continue;
   this.conns.push({in:a.id,out:b.id,w:(r()*2-1)*cfg.weightRange*.5,on:true,innov:inn.conn(a.id,b.id)});
   return true;
  }
  return false;
 }
 addNode(cfg     ,inn     ,r     ){
  const on=this.conns.filter((c     )=>c.on);if(!on.length)return false;
  const c=on[Math.floor(r()*on.length)];
  c.on=false;
  const id=inn.split(c.innov,()=>Math.max(this.maxNode(),inn.nodeNext||0)+1);
  inn.nodeNext=Math.max(inn.nodeNext||0,id);
  if(!this.nodes.some((n     )=>n.id===id))this.nodes.push({id,type:'hid',act:cfg.hiddenActivation});
  if(!this.conns.some((x     )=>x.in===c.in&&x.out===id))this.conns.push({in:c.in,out:id,w:1,on:true,innov:inn.conn(c.in,id)});
  if(!this.conns.some((x     )=>x.in===id&&x.out===c.out))this.conns.push({in:id,out:c.out,w:c.w,on:true,innov:inn.conn(id,c.out)});
  return true;
 }
 static crossover(a     ,b     ,r     ){
  /* `a` is the fitter (or equal). */
  if(b.fitness>a.fitness){const t=a;a=b;b=t;}
  const bi=new Map(b.conns.map((c     )=>[c.innov,c]));
  const conns=[];
  for(const c of a.conns){
   const m     =bi.get(c.innov);
   const pick=m&&r()<.5?m:c;
   const g={...pick};
   if(m&&(!c.on||!m.on))g.on=r()>.75;
   conns.push(g);
  }
  const need=new Set();for(const c of conns){need.add(c.in);need.add(c.out);}
  const nodes=a.nodes.filter((n     )=>n.type!=='hid'||need.has(n.id)).map((n     )=>({...n}));
  for(const id of need)if(!nodes.some((n     )=>n.id===id)){const n=b.nodes.find((x     )=>x.id===id);if(n)nodes.push({...n});}
  return new Genome(nodes,conns);
 }
 distance(o     ,cfg     ){
  const A     =new Map(this.conns.map((c     )=>[c.innov,c])),B     =new Map(o.conns.map((c     )=>[c.innov,c]));
  const maxA=this.conns.reduce((m     ,c     )=>Math.max(m,c.innov),0),maxB=o.conns.reduce((m     ,c     )=>Math.max(m,c.innov),0);
  let E=0,D=0,W=0,M=0;
  for(const [k,c] of A){const m     =B.get(k);if(m){W+=Math.abs(c.w-m.w);M++;}else if(k>maxB)E++;else D++;}
  for(const [k] of B)if(!A.has(k)){if(k>maxA)E++;else D++;}
  const N=Math.max(1,Math.max(this.conns.length,o.conns.length)<20?1:Math.max(this.conns.length,o.conns.length));
  return cfg.c1*E/N+cfg.c2*D/N+cfg.c3*(M?W/M:0);
 }
}

/* A network from a genome: ready to be activated over and over. */
class Network{                                                                                                                                                                       
 constructor(g     ,opts     ){
  opts=opts||{};
  this.recurrent=!!opts.recurrent;
  this.inputs=g.nodes.filter((n     )=>n.type==='in').map((n     )=>n.id);
  this.bias=g.nodes.filter((n     )=>n.type==='bias').map((n     )=>n.id);
  this.outputs=g.nodes.filter((n     )=>n.type==='out').map((n     )=>n.id);
  this.act=new Map(g.nodes.map((n     )=>[n.id,ACT[n.act||'sigmoid']||ACT.sigmoid]));
  this.incoming=new Map();
  for(const c of g.conns)if(c.on){if(!this.incoming.has(c.out))this.incoming.set(c.out,[]);this.incoming.get(c.out).push([c.in,c.w]);}
  this.value=new Map(g.nodes.map((n     )=>[n.id,0]));
  if(!this.recurrent){
   /* Topological order of the nodes that feed the outputs. */
   const order       =[],state=new Map();
   const visit=(id     )=>{if(state.get(id)===2)return;if(state.get(id)===1)return;state.set(id,1);for(const [i] of this.incoming.get(id)||[])visit(i);state.set(id,2);order.push(id);};
   for(const o of this.outputs)visit(o);
   this.order=order.filter(id=>!this.inputs.includes(id)&&!this.bias.includes(id));
  }else this.order=g.nodes.filter((n     )=>n.type==='hid'||n.type==='out').map((n     )=>n.id);
 }
 activate(x     ){
  const v=this.value;
  for(let i=0;i<this.inputs.length;i++)v.set(this.inputs[i],x[i]||0);
  for(const b of this.bias)v.set(b,1);
  if(this.recurrent){
   const next=new Map();
   for(const id of this.order){let s=0;for(const [i,w] of this.incoming.get(id)||[])s+=v.get(i)*w;next.set(id,this.act.get(id)(s));}
   for(const [k,val] of next)v.set(k,val);
  }else{
   for(const id of this.order){let s=0;for(const [i,w] of this.incoming.get(id)||[])s+=v.get(i)*w;v.set(id,this.act.get(id)(s));}
  }
  return this.outputs.map((o     )=>v.get(o));
 }
 reset(){for(const k of this.value.keys())this.value.set(k,0);}
}

/* A population, a generation at a time. Give it fitnesses; it gives back the next generation. */
class Population{                                                                                                                                                                                                               
 constructor(cfg     ){
  this.cfg={...DEFAULTS,...(cfg||{})};
  this.seed=(this.cfg.seed>>>0)||1;
  this.r=rngOf(this.seed);
  this.inn=new Innovations();
  this.generation=0;
  this.species=[];this.nextSpecies=1;
  this.best=null;this.history=[];
  this.genomes=[];
  for(let i=0;i<this.cfg.population;i++){
   const g=Genome.minimal(this.cfg,this.inn,this.r);
   if(i>0)g.mutate(this.cfg,this.inn,this.r);
   this.genomes.push(g);
  }
  this.inn.nodeNext=Math.max(...this.genomes.map((g     )=>g.maxNode()));
  this.speciate();
 }
 network(g     ){return new Network(g,{recurrent:this.cfg.recurrent});}
 speciate(){
  for(const s of this.species)s.members=[];
  for(const g of this.genomes){
   let home=null;
   for(const s of this.species){if(g.distance(s.rep,this.cfg)<this.cfg.threshold){home=s;break;}}
   if(!home){home={id:this.nextSpecies++,rep:g,members:[],best:-Infinity,since:this.generation,age:0};this.species.push(home);}
   home.members.push(g);g.species=home.id;
  }
  this.species=this.species.filter((s     )=>s.members.length);
  /* Keep the number of species near the target by moving the threshold. */
  if(this.species.length<this.cfg.targetSpecies)this.cfg.threshold=Math.max(.3,this.cfg.threshold-this.cfg.thresholdStep);
  else if(this.species.length>this.cfg.targetSpecies)this.cfg.threshold+=this.cfg.thresholdStep;
 }
 /* `evaluate(genome, network)` returns a fitness ≥ 0 (or set g.fitness yourself and call next()). */
 evaluateAll(evaluate     ){
  for(const g of this.genomes){g.fitness=Math.max(0,+evaluate(g,this.network(g))||0);}
  return this;
 }
 next(){
  const cfg=this.cfg,r=this.r;
  /* Record, retire the stale, share fitness. */
  let best=this.genomes[0];for(const g of this.genomes)if(g.fitness>best.fitness)best=g;
  if(!this.best||best.fitness>this.best.fitness)this.best=best.clone(),this.best.fitness=best.fitness;
  for(const s of this.species){
   s.age++;
   const top=Math.max(...s.members.map((g     )=>g.fitness));
   if(top>s.best){s.best=top;s.since=this.generation;}
   for(const g of s.members)g.adjusted=g.fitness/s.members.length;
  }
  const alive=this.species.filter((s     )=>this.generation-s.since<cfg.stagnation||s.members.includes(best));
  this.history.push({generation:this.generation,best:best.fitness,mean:this.genomes.reduce((a     ,g     )=>a+g.fitness,0)/this.genomes.length,species:this.species.length,nodes:best.nodes.length,conns:best.conns.filter((c     )=>c.on).length});
  const total=alive.reduce((a     ,s     )=>a+s.members.reduce((b     ,g     )=>b+g.adjusted,0),0)||1;
  const next=[];
  this.inn.newGeneration();
  for(const s of alive){
   s.members.sort((a     ,b     )=>b.fitness-a.fitness);
   const share=s.members.reduce((b     ,g     )=>b+g.adjusted,0)/total;
   let n=Math.round(share*cfg.population);
   if(s.members.length>=5&&cfg.elitism)for(let i=0;i<cfg.elitism&&n>0;i++,n--)next.push(s.members[i].clone());
   const pool=s.members.slice(0,Math.max(1,Math.ceil(s.members.length*cfg.survival)));
   while(n-->0){
    let child;
    if(r()<cfg.crossover&&pool.length>1){
     const a=pool[Math.floor(r()*pool.length)];
     let b=pool[Math.floor(r()*pool.length)];
     if(r()<cfg.interspecies&&alive.length>1){const o=alive[Math.floor(r()*alive.length)];b=o.members[0];}
     child=Genome.crossover(a,b,r);
    }else child=pool[Math.floor(r()*pool.length)].clone();
    child.mutate(cfg,this.inn,r);
    next.push(child);
   }
  }
  while(next.length<cfg.population){const g=(this.best||this.genomes[0]).clone();g.mutate(cfg,this.inn,r);next.push(g);}
  this.genomes=next.slice(0,cfg.population);
  this.species=alive;
  for(const s of this.species)s.rep=s.members[Math.floor(r()*s.members.length)];
  this.generation++;
  this.speciate();
  return this;
 }
 toJSON(){return{cfg:this.cfg,seed:this.seed,generation:this.generation,best:this.best?this.best.toJSON():null,history:this.history,
  genomes:this.genomes.map((g     )=>g.toJSON())};}
}

const NEAT={Genome,Network,Population,Innovations,ACT,DEFAULTS,rngOf,
 /* A network straight from a saved genome. */
 networkOf(json     ,opts     ){return new Network(Genome.from(json),opts);}};
root.CinderNEAT=NEAT;
if(typeof module!=='undefined'&&module.exports)module.exports=NEAT;
})(typeof globalThis!=='undefined'?globalThis:this);
