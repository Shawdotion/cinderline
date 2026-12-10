/* Ground 6.2 (stage D1) — the page's renderer, headless, for tests and benches (a test helper, as chain-walk.cjs and
   edit-shadow.cjs are).

   load(base, opts) loads, into this process's one global context:
   - the battle (index.html's files up to portraits.js, as every test does);
   - the page globals the renderer reads, as district.js, battlefield-ui.js and game.js define them in the page (the
     map camera, the selection, the canvases), with district.js itself unless opts.district is false, so the minimap
     and the district's palette are the page's own;
   - draw-tween.js, and the drawing files (opts.draw, default gl-core.js, ragdoll.js, gl-world.js, gore-fx.js,
     places-fx.js) as page scripts;
   against a WebGL2 that draws nothing and counts everything: calls, draws, bytes sent to buffers and textures, copies
   on the GPU. With opts.mem it also keeps what every buffer and every float texture holds, so a test can read back
   what the renderer put there (R.bytes(buffer), R.texels(texture)). A 2D canvas of up to 100,000 pixels (the
   minimap's) is drawn into a grid of colour names, pixel centres in or out, through a clip: enough to tell whether
   two ways of painting it leave the same picture. Bigger canvases count calls and draw nothing.

   R.use(sim) puts a battle on the page; R.step(h) steps it as game.js does (the tween's before and after round
   the step); R.frame(alpha) draws one frame through render() (the tween's frame first) and gives its milliseconds.
   R.gl.stats has the counters; R.ctxStats the 2D calls.

   Everything here is page-side: the battle is never touched except through what the page itself calls. Tests
   compare a battle drawn every frame with the same battle stepped bare.

   Headroom 7.9 brought it into the game from the build's studies, for test-headroom-79.cjs: the draws count what they
   draw (stats.verts, the vertices of plain draws; stats.inst, the instances of instanced ones), and a 2D canvas drawn
   into another at a whole-pixel offset (the minimap's picture of what does not move) is copied pixel for pixel. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');

/* ---- WebGL2 ---------------------------------------------------------------------------------------------- */
function makeGL(mem){
 const K=Object.create(null);let kn=0x8000;
 const cst=n=>K[n]||(K[n]=++kn);
 const stats={calls:0,draws:0,verts:0,inst:0,bufBytes:0,texBytes:0,copyBytes:0,bufferData:0,bufferSubData:0,texImage:0,texSubImage:0,live:0};
 const bound=Object.create(null);let tex2d=null;
 const BPP={R32F:4,R16F:2,RGBA16F:8,RGBA32F:16,RGBA8:4,RGBA:4,R8:1,DEPTH24_STENCIL8:4};
 const nameOf=v=>{for(const k in K)if(K[k]===v)return k;return '';};
 const api={
  createBuffer(){stats.live++;return{kind:'buffer',size:0,bytes:null};},
  deleteBuffer(b){if(b&&!b.deleted){b.deleted=true;stats.live--;b.bytes=null;}},
  bindBuffer(t,b){bound[t]=b||null;},
  bufferData(t,a,usage){
   const b=bound[t];if(!b)return;stats.bufferData++;
   if(typeof a==='number'){b.size=a;b.bytes=mem?new Uint8Array(a):null;}
   else{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);b.size=u.length;b.bytes=mem?u.slice():null;stats.bufBytes+=u.length;}
  },
  bufferSubData(t,dst,src,off=0,len){
   const b=bound[t];if(!b)return;stats.bufferSubData++;
   const el=src.BYTES_PER_ELEMENT||1,n=len>0?len:src.length-off,bytes=n*el;
   if(dst+bytes>b.size)throw new Error('bufferSubData past the end: '+(dst+bytes)+' > '+b.size);
   stats.bufBytes+=bytes;
   if(b.bytes)b.bytes.set(new Uint8Array(src.buffer,src.byteOffset+off*el,bytes),dst);
  },
  copyBufferSubData(rt,wt,ro,wo,size){
   const r=bound[rt],w=bound[wt];stats.copyBytes+=size;
   if(ro+size>r.size||wo+size>w.size)throw new Error('copyBufferSubData past the end');
   if(r.bytes&&w.bytes)w.bytes.set(r.bytes.subarray(ro,ro+size),wo);
  },
  createTexture(){return{kind:'texture',w:0,h:0,fmt:'',ch:0,data:null};},
  deleteTexture(){},
  bindTexture(t,x){if(t===cst('TEXTURE_2D'))tex2d=x||null;},
  texImage2D(...a){
   stats.texImage++;const t=tex2d;
   if(a.length>=9){
    const [,,ifmt,w,h,,,,data]=a,f=nameOf(ifmt),bpp=BPP[f]||4;
    stats.texBytes+=data?data.byteLength:w*h*bpp;
    if(t){t.w=w;t.h=h;t.fmt=f;t.ch=f==='R32F'||f==='R16F'?1:4;
     t.data=mem&&(f==='R32F'||f==='RGBA16F'||f==='RGBA32F')?(data&&data.length?Float32Array.from(data):new Float32Array(w*h*t.ch)):null;}
   }else{const src=a[a.length-1];stats.texBytes+=(src&&src.width||1)*(src&&src.height||1)*4;if(t){t.w=src&&src.width||1;t.h=src&&src.height||1;t.data=null;}}
  },
  texSubImage2D(tg,lvl,x,y,w,h,fmt,type,data){
   stats.texSubImage++;const t=tex2d;
   stats.texBytes+=data&&data.byteLength!=null?data.byteLength:0;
   if(!t||!t.data||!data||!data.length)return;
   const ch=t.ch;
   if(x<0||y<0||x+w>t.w||y+h>t.h)throw new Error('texSubImage2D outside the texture');
   for(let j=0;j<h;j++)t.data.set(data.subarray(j*w*ch,(j+1)*w*ch),((y+j)*t.w+x)*ch);
  },
  getShaderParameter(){return true;},
  getProgramParameter(p,k){return k===cst('ACTIVE_UNIFORMS')?0:true;},
  getExtension(){return null;},
  getParameter(){return 4096;},
  checkFramebufferStatus(){return cst('FRAMEBUFFER_COMPLETE');},
  getShaderInfoLog(){return '';},getProgramInfoLog(){return '';}
 };
 api.drawArrays=(m,first,count)=>{stats.draws++;stats.verts+=count;};
 api.drawElements=(m,count)=>{stats.draws++;stats.verts+=count;};
 api.drawArraysInstanced=(m,first,count,n)=>{stats.draws++;stats.inst+=n;};
 api.drawElementsInstanced=(m,count,type,off,n)=>{stats.draws++;stats.inst+=n;};
 const gl=new Proxy(api,{get(t,k){
  if(typeof k!=='string')return undefined;
  if(/^[A-Z_0-9]+$/.test(k))return cst(k);
  if(k in t){const f=t[k];return typeof f==='function'?(...a)=>{stats.calls++;return f(...a);}:f;}
  if(/^create/.test(k))return()=>{stats.calls++;return{};};
  return()=>{stats.calls++;};
 }});
 return{gl,stats,cst};
}

/* ---- 2D ---------------------------------------------------------------------------------------------------- */
const ctxStats={fillRect:0,drawImage:0,calls:0};
function rasterCtx(canvas){
 /* Pixel (i,j) is painted by a fill when its centre is inside the rectangle and inside every clip; a colour is its
    name, interned. */
 const W=canvas.width,H=canvas.height,px=new Int32Array(W*H),names=[''],ids=new Map([['',0]]);
 let clip=null;const stack=[];let path=[];
 const id=c=>{c=String(c);let v=ids.get(c);if(v==null){v=names.length;names.push(c);ids.set(c,v);}return v;};
 const span=(a,l,n)=>{if(l<0){a+=l;l=-l;}return[Math.max(0,Math.ceil(a-.5)),Math.min(n,Math.ceil(a+l-.5))];};
 const c={canvas,px,names,fillStyle:'#000',strokeStyle:'#000',lineWidth:1,font:'',textAlign:'',globalAlpha:1,
  fillRect(x,y,w,h){
   ctxStats.fillRect++;
   const [i0,i1]=span(x,w,W),[j0,j1]=span(y,h,H),v=id(this.fillStyle);
   for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*W+i;if(!clip||clip[k])px[k]=v;}
  },
  clearRect(x,y,w,h){const s=this.fillStyle;this.fillStyle='';this.fillRect(x,y,w,h);this.fillStyle=s;ctxStats.fillRect--;},
  save(){stack.push(clip);},restore(){clip=stack.length?stack.pop():null;},
  beginPath(){path=[];},rect(x,y,w,h){path.push([x,y,w,h]);},
  /* The union of the path's rectangles, within the clip already set. */
  clip(){
   const m=new Uint8Array(W*H);
   for(const [x,y,w,h] of path){const [i0,i1]=span(x,w,W),[j0,j1]=span(y,h,H);for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)m[j*W+i]=1;}
   if(clip)for(let k=0;k<m.length;k++)m[k]&=clip[k];
   clip=m;
  },
  drawImage(img,dx,dy){
   ctxStats.drawImage++;
   const S=img&&img._ctx&&img._ctx.px?img._ctx:null;if(!S||arguments.length!==3||dx!==(dx|0)||dy!==(dy|0))return;
   for(let j=0;j<img.height;j++)for(let i=0;i<img.width;i++){const x=i+dx,y=j+dy;if(x<0||y<0||x>=W||y>=H)continue;
    const k=y*W+x,v=S.px[j*img.width+i];if(v&&(!clip||clip[k]))px[k]=id(S.names[v]);}
  },
  colourAt(i,j){return names[px[j*W+i]];}
 };
 return new Proxy(c,{get:(t,k)=>k in t?t[k]:(k==='measureText'?()=>({width:10}):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>{ctxStats.calls++;}),set:(t,k,v)=>{t[k]=v;return true;}});
}
const noop=()=>{};
const nullCtx=new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='canvas'?{width:1,height:1}:k==='measureText'?()=>({width:10}):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop:noop}):k==='fillRect'?()=>{ctxStats.fillRect++;}:k==='drawImage'?()=>{ctxStats.drawImage++;}:noop),set:(t,k,v)=>{t[k]=v;return true;}});

function load(base,opts={}){
 const order=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 for(const f of order){if(f==='portraits.js')break;require(path.join(base,f));}
 const G=globalThis,{gl,stats}=makeGL(!!opts.mem);
 const mkCanvas=()=>{const cv={style:{},width:300,height:150,setAttribute:noop,remove:noop,addEventListener:noop,parentNode:{insertBefore:noop},
  getBoundingClientRect:()=>({left:0,top:0,width:1920,height:1080}),_ctx:null,
  getContext(t){if(t==='webgl2')return gl;if(!this._ctx)this._ctx=this.width*this.height<=100000&&opts.raster!==false?rasterCtx(this):nullCtx;return this._ctx;}};return cv;};
 const field=mkCanvas(),minimap=mkCanvas();minimap.width=230;minimap.height=164;
 G.window=G;G.document={createElement:mkCanvas,querySelector:q=>q==='#battlefield'?field:q==='#minimap'?minimap:null,querySelectorAll:()=>[],
  readyState:'complete',addEventListener:noop,body:{append:noop,appendChild:noop},head:{append:noop}};
 G.location={search:''};G.localStorage={getItem:()=>null,setItem:noop};G.devicePixelRatio=1;G.addEventListener=noop;G.requestAnimationFrame=noop;
 G.__stubField=field;G.__stubMini=minimap;
 const district=opts.district!==false;
 vm.runInThisContext(`var sim,W=1920,H=1080,zoom=${+opts.zoom||1},rotation=0,pan={x:0,y:0},ctx=globalThis.__stubField.getContext('2d'),selected=[],debug=false,mouse=null,pointer=null,drag=null,simMs=0,frameMs=16,last=0,paused=false,speed=1;
var mini=globalThis.__stubMini,mc=mini.getContext('2d'),winterSprites=new Map();
${district?'':`var districtTexture={width:2048,height:1536,getContext:()=>ctx},districtKey='',districtDecor=[],districtTrees=[];
function palette(){return (sim.palette&&sim.palette())||(window.CinderBiomes&&CinderBiomes.winter)||{};}
function rebuildDistrict(){districtKey=sim.operationSeed+':'+(sim.biome?sim.biome.key:'winter');}
function scale(){return Math.min(W/(sim.map.w+sim.map.h)*1.16,H/((sim.map.w+sim.map.h)*.54))*1.14*zoom;}
function project(x,y,z=0){z+=sim.heightAt(x,y);const dx=x-sim.map.w/2,dy=y-sim.map.h/2,c=Math.cos(rotation),s=Math.sin(rotation),rx=dx*c-dy*s,ry=dx*s+dy*c,k=scale();return{x:W/2+(rx-ry)*k+pan.x,y:H*.49+(rx+ry)*k*.51-z*k*1.25+pan.y};}
function unproject(x,y){return{x:sim.map.w/2,y:sim.map.h/2};}
function onScreen(o){const p=project(o.x,o.y);return p.x>-150&&p.x<W+150&&p.y>-100&&p.y<H+150;}
function render(){} function terrain(){} function districtVehicle(v){drawTank(v);} function drawMini(){}`}
function soldier(){} function effects(){} function drawTank(){} function visible(){return true;}
function paths(){} function label(){} function line(){} function plane(){} function ring(){}
function drawRelief(){} function cachedWinterObject(){} function drawTree(){} function drawnAt(o){return o;}
function $(){return{textContent:'',innerHTML:'',style:{},classList:{toggle(){},remove(){},add(){}},querySelector(){return null;}};} function $$(){return[];}`,{filename:'page-globals'});
 const files=['draw-tween.js',...(fs.existsSync(path.join(base,'pose-carry.js'))?['pose-carry.js']:[]),...(fs.existsSync(path.join(base,'from-life.js'))?['from-life-data.js','from-life.js']:[]),...(district?['district.js']:[]),...(opts.draw||['gl-core.js','ragdoll.js','gl-world.js','gore-fx.js','places-fx.js'])];
 for(const f of files)vm.runInThisContext(fs.readFileSync(path.join(base,f),'utf8'),{filename:path.join(base,f)});
 const TW=G.CinderTween||null,GLW=G.CinderGL;
 const R={gl,stats,ctxStats,GL:GLW,TW,
  use(s){G.__stubSim=s;vm.runInThisContext('sim=globalThis.__stubSim;');R.sim=s;R.h=s.stepSeconds||1/30;return s;},
  step(h=R.h){const s=R.sim;if(TW)TW.before(s);s.step(h);if(TW)TW.after(s);},
  frame(alpha=1){if(TW&&TW.frame)TW.frame(R.sim,alpha,R.h);const a=process.hrtime.bigint();vm.runInThisContext('render()');return Number(process.hrtime.bigint()-a)/1e6;},
  run(code){return vm.runInThisContext(code);},
  bytes(b){return b&&b.bytes;},
  texels(t){return t&&t.data?{w:t.w,h:t.h,ch:t.ch,data:t.data}:null;}
 };
 return R;
}
module.exports={load,makeGL,rasterCtx};
