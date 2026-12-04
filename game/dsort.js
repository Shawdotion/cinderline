/* GENERATED from src/dsort.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The deterministic sort (Stage 2's M0, beside the maths kit, dmath.js): Array.prototype.sort as the V8 in Node 24 does
   it, written out, so that a sort whose comparator is not a consistent order sorts the same in every engine.

   WHY. A sort is fully defined by the standard only when its comparator is a consistent order: then every correct sort
   gives the one stable answer, and the engines agree. When the comparator draws dice — `list.sort(() => rnd() - .5)`,
   a shuffle by sorting — the answer, and how many dice the sort draws, are whatever the engine's algorithm makes of
   them. V8 changed its algorithm between the V8 in Node 24.1 (13.6) and the one in Chrome 152: from the same seed the
   page and the headless proofs shuffled differently, drew a different number of dice, and from there built different
   towns (UPDATE-LIVING-2.md §7, the page check: the 360 m woodland skirmish parted before its first step, at the
   courtyard gate a district's building chose by such a shuffle). The battles of the First Night release are Node's,
   so this is Node's algorithm: V8's TimSort (third_party/v8/builtins/array-sort.tq, after CPython's listsort): runs
   found and reversed, short runs extended by binary insertion to the minimum run, the pending runs merged by the same
   rules, with galloping from a minimum of 7. Every comparison is made in the same order with the same two arguments
   as V8 makes it, so the dice drawn inside the comparator are the same dice too.

   CHECKED against Node's own Array.prototype.sort with comparators that draw dice, at every length from 0 to 300 and
   at lengths up to 5,000, and with consistent comparators full of ties: the same permutation and the same number of
   comparator calls every time (design-work/stage2/i/m0/dsort-check.cjs).

   CinderDSort.sort(array, comparator) -> array, sorted in place. As V8: undefined elements go to the end without being
   compared; a comparator's NaN counts as 0; with no comparator the engine's own sort is used (string order, consistent).
   Use it wherever a comparator is not a consistent order; a consistent comparator may keep Array.prototype.sort. */
(function(root,factory){
 const api=factory();
 root.CinderDSort=api;
 if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MIN_GALLOP=7;
function sort(arr     ,cmp     ){
 if(typeof cmp!=='function')return arr.sort();
 const n0=arr.length;
 /* the work array: the elements that are not undefined, in order; the undefined go to the end, uncompared */
 const w       =[];let undef=0;
 for(let i=0;i<n0;i++){const v=arr[i];if(v===undefined)undef++;else w.push(v);}
 const n=w.length;
 const compare=(a     ,b     )=>{const v=+cmp(a,b);return v!==v?0:v;};
 if(n>=2){
  let minGallop=MIN_GALLOP;
  const runBase       =[],runLen       =[];
  const binaryInsertionSort     =(low     ,startArg     ,high     )=>{
   let start=low===startArg?startArg+1:startArg;
   for(;start<high;++start){
    let left=low,right=start;const pivot       =w[start];
    while(left<right){const mid=left+((right-left)>>1);if(compare(pivot,w[mid])<0)right=mid;else left=mid+1;}
    for(let p=start;p>left;--p)w[p]=w[p-1];
    w[left]=pivot;
   }
  };
  const countAndMakeRun     =(lowArg     ,high     )=>{
   const low=lowArg+1;
   if(low===high)return 1;
   let runLength=2;
   const elementLow       =w[low],elementLowPre       =w[low-1];
   let order=compare(elementLow,elementLowPre);
   const descending=order<0;
   let previous=elementLow;
   for(let idx=low+1;idx<high;++idx){
    const current       =w[idx];
    order=compare(current,previous);
    if(descending){if(order>=0)break;}else{if(order<0)break;}
    previous=current;++runLength;
   }
   if(descending){let a=lowArg,b=lowArg+runLength-1;while(a<b){const t       =w[a];w[a]=w[b];w[b]=t;a++;b--;}}
   return runLength;
  };
  const gallopLeft=(arr2     ,key     ,base     ,length     ,hint     )=>{
   let lastOfs=0,offset=1,order=compare(arr2[base+hint],key);
   if(order<0){
    const maxOfs=length-hint;
    while(offset<maxOfs){order=compare(arr2[base+hint+offset],key);if(order>=0)break;lastOfs=offset;offset=(offset<<1)+1;if(offset<=0)offset=maxOfs;}
    if(offset>maxOfs)offset=maxOfs;
    lastOfs+=hint;offset+=hint;
   }else{
    const maxOfs=hint+1;
    while(offset<maxOfs){order=compare(arr2[base+hint-offset],key);if(order<0)break;lastOfs=offset;offset=(offset<<1)+1;if(offset<=0)offset=maxOfs;}
    if(offset>maxOfs)offset=maxOfs;
    const tmp=lastOfs;lastOfs=hint-offset;offset=hint-tmp;
   }
   lastOfs++;
   while(lastOfs<offset){const m=lastOfs+((offset-lastOfs)>>1);if(compare(arr2[base+m],key)<0)lastOfs=m+1;else offset=m;}
   return offset;
  };
  const gallopRight=(arr2     ,key     ,base     ,length     ,hint     )=>{
   let lastOfs=0,offset=1,order=compare(key,arr2[base+hint]);
   if(order<0){
    const maxOfs=hint+1;
    while(offset<maxOfs){order=compare(key,arr2[base+hint-offset]);if(order>=0)break;lastOfs=offset;offset=(offset<<1)+1;if(offset<=0)offset=maxOfs;}
    if(offset>maxOfs)offset=maxOfs;
    const tmp=lastOfs;lastOfs=hint-offset;offset=hint-tmp;
   }else{
    const maxOfs=length-hint;
    while(offset<maxOfs){order=compare(key,arr2[base+hint+offset]);if(order<0)break;lastOfs=offset;offset=(offset<<1)+1;if(offset<=0)offset=maxOfs;}
    if(offset>maxOfs)offset=maxOfs;
    lastOfs+=hint;offset+=hint;
   }
   lastOfs++;
   while(lastOfs<offset){const m=lastOfs+((offset-lastOfs)>>1);if(compare(key,arr2[base+m])<0)offset=m;else lastOfs=m+1;}
   return offset;
  };
  const copy=(src     ,srcPos     ,dst     ,dstPos     ,len     )=>{
   if(src===dst&&srcPos<dstPos){for(let i=len-1;i>=0;i--)dst[dstPos+i]=src[srcPos+i];}
   else for(let i=0;i<len;i++)dst[dstPos+i]=src[srcPos+i];
  };
  const mergeLow     =(baseA     ,lengthAArg     ,baseB     ,lengthBArg     )=>{
   let lengthA=lengthAArg,lengthB=lengthBArg;
   const t       =w.slice(baseA,baseA+lengthA);
   let dest=baseA,cursorTemp=0,cursorB=baseB;
   w[dest++]=w[cursorB++];
   let end='';
   if(--lengthB===0)end='succeed';
   else if(lengthA===1)end='copyB';
   else{
    outer:for(;;){
     let winsA=0,winsB=0;
     for(;;){
      if(compare(w[cursorB],t[cursorTemp])<0){
       w[dest++]=w[cursorB++];++winsB;--lengthB;winsA=0;
       if(lengthB===0){end='succeed';break outer;}
       if(winsB>=minGallop)break;
      }else{
       w[dest++]=t[cursorTemp++];++winsA;--lengthA;winsB=0;
       if(lengthA===1){end='copyB';break outer;}
       if(winsA>=minGallop)break;
      }
     }
     ++minGallop;
     let first=true;
     while(winsA>=MIN_GALLOP||winsB>=MIN_GALLOP||first){
      first=false;
      minGallop=Math.max(1,minGallop-1);
      winsA=gallopRight(t,w[cursorB],cursorTemp,lengthA,0);
      if(winsA>0){
       copy(t,cursorTemp,w,dest,winsA);dest+=winsA;cursorTemp+=winsA;lengthA-=winsA;
       if(lengthA===1){end='copyB';break outer;}
       if(lengthA===0){end='succeed';break outer;}
      }
      w[dest++]=w[cursorB++];
      if(--lengthB===0){end='succeed';break outer;}
      winsB=gallopLeft(w,t[cursorTemp],cursorB,lengthB,0);
      if(winsB>0){
       copy(w,cursorB,w,dest,winsB);dest+=winsB;cursorB+=winsB;lengthB-=winsB;
       if(lengthB===0){end='succeed';break outer;}
      }
      w[dest++]=t[cursorTemp++];
      if(--lengthA===1){end='copyB';break outer;}
     }
     ++minGallop;
    }
   }
   if(end==='succeed'){if(lengthA>0)copy(t,cursorTemp,w,dest,lengthA);}
   else{copy(w,cursorB,w,dest,lengthB);w[dest+lengthB]=t[cursorTemp];}
  };
  const mergeHigh     =(baseA     ,lengthAArg     ,baseB     ,lengthBArg     )=>{
   let lengthA=lengthAArg,lengthB=lengthBArg;
   const t       =w.slice(baseB,baseB+lengthB);
   let dest=baseB+lengthB-1,cursorTemp=lengthB-1,cursorA=baseA+lengthA-1;
   w[dest--]=w[cursorA--];
   let end='';
   if(--lengthA===0)end='succeed';
   else if(lengthB===1)end='copyA';
   else{
    outer:for(;;){
     let winsA=0,winsB=0;
     for(;;){
      if(compare(t[cursorTemp],w[cursorA])<0){
       w[dest--]=w[cursorA--];++winsA;--lengthA;winsB=0;
       if(lengthA===0){end='succeed';break outer;}
       if(winsA>=minGallop)break;
      }else{
       w[dest--]=t[cursorTemp--];++winsB;--lengthB;winsA=0;
       if(lengthB===1){end='copyA';break outer;}
       if(winsB>=minGallop)break;
      }
     }
     ++minGallop;
     let first=true;
     while(winsA>=MIN_GALLOP||winsB>=MIN_GALLOP||first){
      first=false;
      minGallop=Math.max(1,minGallop-1);
      let k     =gallopRight(w,t[cursorTemp],baseA,lengthA,lengthA-1);
      winsA=lengthA-k;
      if(winsA>0){
       dest-=winsA;cursorA-=winsA;copy(w,cursorA+1,w,dest+1,winsA);lengthA-=winsA;
       if(lengthA===0){end='succeed';break outer;}
      }
      w[dest--]=t[cursorTemp--];
      if(--lengthB===1){end='copyA';break outer;}
      k=gallopLeft(t,w[cursorA],0,lengthB,lengthB-1);
      winsB=lengthB-k;
      if(winsB>0){
       dest-=winsB;cursorTemp-=winsB;copy(t,cursorTemp+1,w,dest+1,winsB);lengthB-=winsB;
       if(lengthB===1){end='copyA';break outer;}
       if(lengthB===0){end='succeed';break outer;}
      }
      w[dest--]=w[cursorA--];
      if(--lengthA===0){end='succeed';break outer;}
     }
     ++minGallop;
    }
   }
   if(end==='succeed'){if(lengthB>0)copy(t,0,w,dest-(lengthB-1),lengthB);}
   else{dest-=lengthA;cursorA-=lengthA;copy(w,cursorA+1,w,dest+1,lengthA);w[dest]=t[cursorTemp];}
  };
  const mergeAt     =(i     )=>{
   const size=runLen.length;
   let baseA     =runBase[i],lengthA     =runLen[i];
   const baseB     =runBase[i+1];let lengthB     =runLen[i+1];
   runLen[i]=lengthA+lengthB;
   if(i===size-3){runBase[i+1]=runBase[i+2];runLen[i+1]=runLen[i+2];}
   runBase.length=size-1;runLen.length=size-1;
   const k     =gallopRight(w,w[baseB],baseA,lengthA,0);
   baseA+=k;lengthA-=k;
   if(lengthA===0)return;
   lengthB=gallopLeft(w,w[baseA+lengthA-1],baseB,lengthB,lengthB-1);
   if(lengthB===0)return;
   if(lengthA<=lengthB)mergeLow(baseA,lengthA,baseB,lengthB);else mergeHigh(baseA,lengthA,baseB,lengthB);
  };
  const established     =(k     )=>k<2||runLen[k-2]>runLen[k-1]+runLen[k];
  const mergeCollapse     =()=>{
   while(runLen.length>1){
    let k=runLen.length-2;
    if(!established(k+1)||!established(k)){if(runLen[k-1]<runLen[k+1])--k;mergeAt(k);}
    else if(runLen[k]<=runLen[k+1])mergeAt(k);
    else break;
   }
  };
  const mergeForceCollapse     =()=>{
   while(runLen.length>1){let k=runLen.length-2;if(k>0&&runLen[k-1]<runLen[k+1])--k;mergeAt(k);}
  };
  let minRun=n,r=0;while(minRun>=64){r|=minRun&1;minRun>>=1;}minRun+=r;
  let low=0,remaining=n;
  while(remaining!==0){
   let run=countAndMakeRun(low,low+remaining);
   if(run<minRun){const forced=Math.min(minRun,remaining);binaryInsertionSort(low,low+run,low+forced);run=forced;}
   runBase.push(low);runLen.push(run);
   mergeCollapse();
   low+=run;remaining-=run;
  }
  mergeForceCollapse();
 }
 for(let i=0;i<n;i++)arr[i]=w[i];
 for(let i=n;i<n0;i++)arr[i]=undefined;
 return arr;
}
return{sort};
});
