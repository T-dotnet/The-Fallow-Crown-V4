// Run serially. Each case starts with a new GL context. This keeps shadow
// maps, texture pools and the current game completely separate between shots.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {parseArgs} from 'node:util';
import {fileURLToPath} from 'node:url';

const cli=fileURLToPath(new URL('native-stage.cjs',import.meta.url));
const desktop='--size=1920x1080 --insets=88,200,112,82',phone='--phone --size=390x844 --dpr=2';
const cases={
 phone:        'glassfen '+phone+' --steady',
 mobileHigh:   'glassfen '+phone+' --quality=high --action=3',
 desktop:      'glassfen '+desktop+' --steady',
 retina:       'glassfen '+desktop+' --dpr=2 --action=3',
 frost:        'thresh --size=1280x720 --dpr=2 --diorama',
 arcade:       'feast '+desktop+' --action=3',
 phoenix:      'firebird '+phone+' --action=10 --progress=.46',
 finale:       'daybreak --heroic '+desktop+' --action=3',
 low:          'feast '+phone+' --quality=low --steady',
 tablet:       'lastkey --phone --quality=high --size=1024x768 --dpr=2',
 panorama:     'daybreak --size=2560x1440 --dpr=2 --steady',
 vesper:       'stormlift --heroic --size=1440x900 --dpr=2',
 winter:       'rimeway --heroic --size=1440x900 --dpr=2',
 sunstone:     'quarry --heroic --size=1440x900 --dpr=2',
 v2:           'glassfen '+desktop+' --edition=2 --action=3'
};
const {values:flags,positionals}=parseArgs({allowPositionals:true,options:{
 from:{type:'string'},out:{type:'string'},frames:{type:'string',default:'4'},
 compare:{type:'string'},images:{type:'boolean'},list:{type:'boolean'}
}});
if(flags.list){
 for(const [name,cmd] of Object.entries(cases))console.log(name.padEnd(12),cmd);
 process.exit(0);
}
const count=Number(flags.frames);
assert.ok(Number.isInteger(count)&&count>=1&&count<=180);
const selected=positionals.length?positionals:Object.keys(cases);
assert.ok(selected.every(name=>Object.hasOwn(cases,name)),'Use --list for names');
assert.ok(flags.out,'Choose a new results directory with --out=DIR');
const out=resolve(flags.out);
mkdirSync(out,{recursive:true});
for(const name of selected){
 const [id,...args]=cases[name].split(' ');
 const image=join(out,name+'.webp'),file=join(out,name+'.json');
 assert.ok(!existsSync(file)&&(!flags.images||!existsSync(image)),'Keep the prior capture at '+file);
 const cmd=[cli,'--battle='+id,'--detail','--frames='+count,...args];
 if(flags.from)cmd.push('--from='+resolve(flags.from));
 if(flags.images)cmd.push('--image='+image);
 const {status,stdout,stderr,error}=spawnSync(process.execPath,cmd,{encoding:'utf8'});
 if(error)throw error;
 assert.equal(status,0,name+' '+stderr);
 const data=JSON.parse(stdout.trim().split('\n').at(-1));
 assert.equal(data.passes.length,count);
 assert.equal(data.battle,id);
 assert.equal(data.heroic,args.includes('--heroic'));
 for(const [i,passes] of data.passes.entries()){
  assert.ok(passes.some(p=>p.pass==='surface'&&p.triangles>1000));
  assert.equal(passes.at(-1).pass,'finish');
  if(i===0)assert.ok(['shadow','mirror'].every(type=>passes.some(p=>p.pass===type)));
 }
 assert.ok(data.passes.flat().every(p=>p.triangles>0&&p.calls>0));
 writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
 const label=[name.padEnd(12),data.pixels.join('×'),data.drawCalls+' draws',data.triangles+' triangles',
  data.medianWarmMs===null?'first frame only':data.medianWarmMs+' ms warm'];
 if(flags.compare){
  const before=JSON.parse(readFileSync(join(flags.compare,name+'.json'),'utf8'));
  for(const key of ['pixels','battle','edition','heroic','shot','coarse','mode','renderer','redraw'])
   assert.deepEqual(data[key],before[key],name+' must match '+key);
  assert.equal(data.frameMs.length,before.frameMs.length);
  for(const [asset,[w,h]] of Object.entries(before.sources)){
   const current=data.sources[asset];
   assert.ok(current&&current[0]>=w&&current[1]>=h,name+' lost '+asset);
  }
  assert.ok(data.engraving>=before.engraving&&data.shadow>=before.shadow,name+' lost surface detail');
  for(const key of ['drawCalls','triangles','medianWarmMs']){
   if(before[key])label.push(key+' '+((data[key]/before[key]-1)*100).toFixed(1)+'%');
  }
 }
 console.log(...label);
}
