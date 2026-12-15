/* GENERATED from src/gltf.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* A reader of glTF 2.0 binary files (.glb): the format the game's modelled assets come in (The rig 7.349: the men's
   skin, assets/body/man.glb), and the one Blender and every other tool writes. Headless: no canvas and no fetch here;
   whoever has the bytes hands them in.

   CinderGltf.parse(bytes) -> {
     json                    the file's JSON, as written
     accessor(i, asFloat)    an accessor's numbers, tightly packed, in a typed array of its own kind; with asFloat a
                             Float32Array, a normalised integer made the fraction it stands for (a byte 255 is 1)
     per(i)                  how many numbers an element of it has (3 for a VEC3)
     world(n)                where node n is in the scene: a 4 by 4 matrix, columns first as glTF writes them (so its
                             place is numbers 12, 13, 14): its own translation, rotation and scale, or matrix, under
                             its parents'
     node(name), mesh(name)  the index of the node or the mesh of that name, -1 if there is none
   }
   WHAT IS READ: the one binary chunk; bufferViews with or without a stride; every component type; nodes' transforms.
   WHAT IS NOT, and says so with an error where the file cannot be understood without it: sparse accessors, buffers
   kept outside the file, and anything listed in extensionsRequired (a compressed mesh). Animations, materials, cameras
   and morph targets are left in `json` for whoever wants them. */
(function(root     ){
'use strict';
const COMP     ={5120:[Int8Array,1],5121:[Uint8Array,1],5122:[Int16Array,2],5123:[Uint16Array,2],5125:[Uint32Array,4],5126:[Float32Array,4]};
const PER     ={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};
/* what a normalised integer's largest value is: the number it is divided by to be the fraction it stands for */
const WHOLE     ={5120:127,5121:255,5122:32767,5123:65535};
const GLTF=0x46546C67,JSON_=0x4E4F534A,BIN=0x004E4942;
function parse(bytes     ){
 const u8=bytes instanceof ArrayBuffer?new Uint8Array(bytes):new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
 if(u8.byteLength<20||dv.getUint32(0,true)!==GLTF)throw new Error('gltf: not a .glb file');
 if(dv.getUint32(4,true)!==2)throw new Error('gltf: version '+dv.getUint32(4,true)+' (version 2 is read)');
 const end=Math.min(u8.byteLength,dv.getUint32(8,true));
 let at=12,json     =null,bin     =null;
 /* the chunks, one after another: each says its own length (its padding counted in) and what it is */
 while(at+8<=end){
  const n=dv.getUint32(at,true),kind=dv.getUint32(at+4,true);
  if(at+8+n>end)throw new Error('gltf: a chunk runs past the end of the file');
  if(kind===JSON_&&!json)json=JSON.parse(new TextDecoder().decode(u8.subarray(at+8,at+8+n)));
  else if(kind===BIN&&!bin)bin=new DataView(u8.buffer,u8.byteOffset+at+8,n);
  at+=8+n;
 }
 if(!json)throw new Error('gltf: no JSON in the file');
 const need=json.extensionsRequired||[];
 if(need.length)throw new Error('gltf: the file needs '+need.join(', ')+', which is not read');
 const views=json.bufferViews||[],accs=json.accessors||[],nodes=json.nodes||[],meshes=json.meshes||[];
 function per(i        ){const a=accs[i];return a?PER[a.type]||0:0;}
 function accessor(i        ,asFloat          ){
  const a=accs[i];if(!a)throw new Error('gltf: no accessor '+i);
  if(a.sparse)throw new Error('gltf: a sparse accessor, which is not read');
  const C=COMP[a.componentType],p=PER[a.type];if(!C||!p)throw new Error('gltf: accessor '+i+' is of no known kind');
  const w=C[1],n=a.count*p,out     =asFloat?new Float32Array(n):new C[0](n);
  if(a.bufferView==null)return out;                       // none given: all noughts, as the format has it
  const v=views[a.bufferView];
  if(!v||v.buffer!==0||!bin)throw new Error('gltf: a buffer kept outside the file, which is not read');
  const base=(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||p*w,ct=a.componentType;
  if(base+(a.count-1)*stride+p*w>bin.byteLength)throw new Error('gltf: accessor '+i+' runs past the end of its buffer');
  const k=asFloat&&a.normalized&&WHOLE[ct]?1/WHOLE[ct]:0;
  /* a number at a time through the view: the file's bytes need not sit on a boundary a typed array could be laid on */
  for(let e=0,o=0;e<a.count;e++){
   const q0=base+e*stride;
   for(let c=0;c<p;c++,o++){
    const q=q0+c*w;
    const x=ct===5126?bin.getFloat32(q,true):ct===5123?bin.getUint16(q,true):ct===5121?bin.getUint8(q):ct===5125?bin.getUint32(q,true):ct===5122?bin.getInt16(q,true):bin.getInt8(q);
    out[o]=k?Math.max(x*k,-1):x;
   }
  }
  return out;
 }
 /* each node's parent, and its place under it */
 const parent=new Int32Array(nodes.length).fill(-1);
 nodes.forEach((nd     ,i        )=>{for(const c of nd.children||[])if(c>=0&&c<nodes.length)parent[c]=i;});
 function local(nd     ){
  if(nd.matrix)return Float64Array.from(nd.matrix);
  const t=nd.translation||[0,0,0],q=nd.rotation||[0,0,0,1],s=nd.scale||[1,1,1],x=q[0],y=q[1],z=q[2],w=q[3];
  return Float64Array.from([
   (1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,
   2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,
   2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,
   t[0],t[1],t[2],1]);
 }
 function mul(a     ,b     ){
  const o=new Float64Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return o;
 }
 const W       =[];
 function world(i        ,depth=0)     {
  if(W[i])return W[i];
  if(!nodes[i])throw new Error('gltf: no node '+i);
  if(depth>nodes.length)throw new Error('gltf: a node is its own ancestor');
  const l=local(nodes[i]);
  return W[i]=parent[i]<0?l:mul(world(parent[i],depth+1),l);
 }
 const find=(list       ,name        )=>{for(let i=0;i<list.length;i++)if(list[i]&&list[i].name===name)return i;return -1;};
 return{json,accessor,per,world,node:(name        )=>find(nodes,name),mesh:(name        )=>find(meshes,name)};
}
const api={parse};
root.CinderGltf=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
