/* Render the whole weapon audio set to WAV files and fill in audio-manifest.json.

   The game does not need these files: it synthesises the same buffers at run time. They
   exist so the sounds can be auditioned outside the browser, pulled into an editor, or
   handed to another engine. Because every file is generated from gunaudio.js parameters,
   the licence field is ours and there is nothing to attribute.

   Usage:  node scripts/make-gun-assets.cjs [--out audio] [--rate 48000] [--variations 5] [--dry] */
const fs=require('node:fs'),path=require('node:path');
const G=require('../game/gunaudio.js');

const argv=process.argv.slice(2);
const flag=(name,fallback)=>{const i=argv.indexOf('--'+name);return i<0?fallback:argv[i+1];};
const OUT=path.resolve(__dirname,'..',flag('out','audio'));
const RATE=+flag('rate',48000);
const VARIATIONS=+flag('variations',5);
const DRY=argv.includes('--dry');

let files=0,bytes=0;
function write(rel,samples){
 const file=path.join(OUT,rel),wav=Buffer.from(G.toWav(samples,RATE));
 files++;bytes+=wav.length;
 if(!DRY){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,wav);}
 console.log((DRY?'would write ':'wrote ')+path.relative(__dirname,file).replace(/\\/g,'/')+
  '  '+(samples.length/RATE).toFixed(2)+'s  '+(wav.length/1024).toFixed(0)+'kB');
 return 'audio/'+rel.replace(/\\/g,'/');
}

const manifestPath=path.join(__dirname,'audio-manifest.json');
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const LICENCE='Generated procedurally by gunaudio.js. No third-party sample content.';

for(const [key,entry] of Object.entries(manifest.weapons)){
 if(!G.PRESETS[key]){console.log('skipped '+key+': no synthesis preset');continue;}
 entry.shotVariations=[];
 for(let v=0;v<VARIATIONS;v++)
  entry.shotVariations.push(write(key+'/shot-'+String(v+1).padStart(2,'0')+'.wav',
   G.renderShot(key,{sampleRate:RATE,seed:1+v*97,variation:v})));
 entry.reload=write(key+'/reload.wav',G.renderReload(key,{sampleRate:RATE,seed:13}));
 // The mechanical layer alone, for anyone wanting to re-balance action noise against blast.
 entry.mechanical=write(key+'/mechanical.wav',
  G.renderShot(key,{sampleRate:RATE,seed:31,override:{shock:{T:G.PRESETS[key].shock.T,amp:0},
   hi:Object.assign({},G.PRESETS[key].hi,{amp:0}),
   body:Object.assign({},G.PRESETS[key].body,{amp:0}),
   sub:Object.assign({},G.PRESETS[key].sub,{amp:0}),
   modes:[],tail:Object.assign({},G.PRESETS[key].tail,{amp:0})}}));
 // Near and distant perspectives, produced by running the shot through the playback
 // distance model so they match what the game does at those ranges.
 entry.nearTail=write(key+'/tail-near.wav',perspective(key,25,'urbanClose'));
 entry.distantTail=write(key+'/tail-distant.wav',perspective(key,200,'district'));
 entry.license=LICENCE;
 entry.source='gunaudio.js PRESETS.'+key;
 entry.notes='Rendered at '+RATE+' Hz from gunaudio.js. Burst cadence is NOT baked in: the '+
  'simulation schedules single shots. Modelling choices, not measured acoustics.';
}

/* Offline equivalent of Player.emit: distance gain, air absorption, then convolution with
   the environment impulse response. */
function perspective(key,distance,environment){
 const shot=G.renderShot(key,{sampleRate:RATE,seed:7}),prop=G.propagation(distance);
 const ir=G.renderIR(environment,{sampleRate:RATE,seed:17});
 const dry=shot.slice();
 G.dsp.filt(dry,G.dsp.bq('lp',prop.cutoff,.7,RATE));
 const out=new Float32Array(dry.length+ir.length);
 G.dsp.mix(out,dry,0,1);
 // Direct convolution: these buffers are short and this runs once, offline.
 const wet=new Float32Array(out.length);
 for(let i=0;i<dry.length;i++){const s=dry[i];if(Math.abs(s)<1e-5)continue;
  for(let k=0;k<ir.length;k++)wet[i+k]+=s*ir[k];}
 G.dsp.mix(out,wet,0,prop.tail*.35);
 G.dsp.filt(out,G.dsp.bq('hp',40,.7,RATE));
 G.dsp.fade(out,RATE,.05);
 return G.dsp.norm(out,.9);
}

const env=manifest.environment;
const IMPACTS={concreteImpact:'concrete',woodImpact:'wood',metalImpact:'steel',earthImpact:'earth'};
for(const [slot,material] of Object.entries(IMPACTS)){
 env[slot]=[];
 for(let v=0;v<3;v++)
  env[slot].push(write('impact/'+material+'-'+(v+1)+'.wav',
   G.renderImpact(material,{sampleRate:RATE,seed:3,variation:v})));
}
env.ricochet=[];
for(let v=0;v<3;v++)
 env.ricochet.push(write('impact/ricochet-'+(v+1)+'.wav',
  G.renderRicochet({sampleRate:RATE,seed:11,variation:v})));
env.explosion=[];
[['small',.7],['medium',1.4],['large',2.4]].forEach(([name,size],v)=>
 env.explosion.push(write('blast/explosion-'+name+'.wav',
  G.renderExplosion({sampleRate:RATE,seed:5,variation:v,size}))));
// Footsteps have no synthesis preset yet; leave their slots empty rather than inventing one.

manifest.version=2;
manifest.status='Procedurally generated from gunaudio.js. The running game synthesises these '+
 'same buffers in the browser; these files are an offline export, not a load-time dependency.';
manifest.generator={module:'gunaudio.js',command:'node scripts/make-gun-assets.cjs',
 sampleRate:RATE,bitDepth:16,channels:1,shotVariations:VARIATIONS,license:LICENCE};

if(!DRY)fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log('\n'+files+' files, '+(bytes/1048576).toFixed(1)+' MB'+
 (DRY?' (dry run: nothing written)':', audio-manifest.json updated'));
