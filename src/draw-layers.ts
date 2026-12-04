/* Neighbourhood 6.3 (Stage 2) — the draw-layer registry (STAGE2-PLAN.md §5.1 item 6a; D-S2-18). Browser only.

   G's era and pocket overlay, K's *head* overlay and O's groups' hulls each draw from their own file through this,
   so that nobody but V edits game.js or gl-world.js in Stage 2. A layer is registered once, at load:
     S.drawLayers.register(name, {map2d(ctx, sim, view), minimap(mc, sim, view), world(gl, sim, frame),
                                  card(sim, id) -> [lines], order})
   - map2d draws on the 2D map's canvas after the map is drawn (game.js's frame, after render()); view is
     {project(x, y, z), unproject(px, py), W, H}: battle metres to the canvas and back.
   - minimap draws on the minimap's canvas, after the map's own (same call); view is {sx, sy}, metres to its pixels.
   - world is called once a frame in the GPU renderer (gl-world.js's glRender, before the instances are uploaded),
     where it adds instances through the renderer's own box() and plane(); frame is {B} (its instance batches).
   - card adds lines to the inspect card of an entity (inspect.js asks S.drawLayers.cardLines(sim, id)).
   - order: lower first (default 0); equal orders draw in the order registered.
   Drawing reads the battle and never writes it (living.js's rule 2: handles are pure views). A layer that throws is
   switched off and named in the console once, so a broken overlay never stops the frame.
   With nothing registered the hooks draw nothing and the frame is the one it was (test-living-2-view.cjs, V's).
   Owner: the integrator at the gate; V owns the hooks in game.js and gl-world.js after M0. */
(function(root){
'use strict';
const S=root.CinderSim&&root.CinderSim.Simulation;
const layers: any[]=[];let sorted: any=null;
function list(){if(!sorted)sorted=layers.slice().sort((a,b)=>a.order-b.order||a.i-b.i);return sorted;}
function call(L: any,kind: any,args: any){
 if(L.off||typeof L.spec[kind]!=='function')return undefined;
 try{return L.spec[kind].apply(L.spec,args);}
 catch(e){L.off=true;console.warn('draw layer '+L.name+' ('+kind+') switched off:',e);return undefined;}
}
const API: any[]={
 register(name: any,spec: any){
  const old: any=layers.findIndex(L=>L.name===name);
  const L: any[]={name,spec:spec||{},order:+((spec&&spec.order)||0),i:old>=0?layers[old].i:layers.length,off:false} as any;
  if(old>=0)layers[old]=L;else layers.push(L);sorted=null;return L;
 },
 unregister(name: any){const k: any=layers.findIndex(L=>L.name===name);if(k>=0){layers.splice(k as any,1);sorted=null;}},
 names(){return list().map((L: any)=>L.name);},
 get count(){return layers.length;},
 /* game.js, once a frame after the map is drawn. */
 overlay(ctx: any,mc: any,sim: any,view: any,miniView: any){
  if(!layers.length||!sim)return;
  for(const L of list()){
   if(ctx){ctx.save();call(L,'map2d',[ctx,sim,view]);ctx.restore();}
   if(mc){mc.save();call(L,'minimap',[mc,sim,miniView]);mc.restore();}
  }
 },
 /* gl-world.js, once a frame before the instances are uploaded. */
 world(gl: any,sim: any,frame: any){
  if(!layers.length||!sim)return;
  for(const L of list())call(L,'world',[gl,sim,frame]);
 },
 /* inspect.js: every layer's lines about one entity. */
 cardLines(sim: any,id: any){
  const out=[];
  for(const L of list()){const r=call(L,'card',[sim,id]);if(Array.isArray(r))out.push(...r);}
  return out;
 }
} as any;
root.CinderDrawLayers=API;
if(S)S.drawLayers=API;
})(typeof globalThis!=='undefined'?globalThis:this);
