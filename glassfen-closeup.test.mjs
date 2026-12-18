import assert from 'node:assert/strict';
import * as G from './dist/glassfen-engine.mjs';
import {lensPlan} from './dist/glassfen-lens.mjs';
import {maraPose,paintMara} from './dist/glassfen-mara.mjs';
import {arm,react} from './dist/glassfen-reactions.mjs';
import {Mesh} from './dist/glassfen-world.mjs';
const lens={s:G.start(),fx:{kind:'strike',from:'start',at:'plank1'},inspect:'',zoom:false,cinema:true,reduce:false,aspect:1.6};
assert.equal(lensPlan({...lens,progress:0}).zoom,1);
assert.ok(lensPlan({...lens,progress:.4}).zoom<.5);
assert.ok(lensPlan({...lens,progress:.4}).impact>.8);
assert.equal(lensPlan({...lens,progress:1}).zoom,1);
assert.equal(lensPlan({...lens,progress:.4,reduce:true}).view,'board');
assert.equal(lensPlan({...lens,progress:.4,fx:{...lens.fx,kind:'move'}}).view,'board');
assert.equal(lensPlan({...lens,progress:1,inspect:'mara'}).view,'inspect');
assert.equal(lensPlan({...lens,progress:1,inspect:'thorn'}).view,'inspect');
const staged=()=>{const s=G.start();s.at='start';s.foes=[{...G.enemies.thorn,at:'stairs'}];return s;};
for(const mode of ['parry','dodge','counter']){
 const s=staged();assert.ok(arm(s,mode));assert.equal(arm(s,mode),false);
 const [e]=G.end(s,{frames:true,react});
 assert.equal(e.kind,mode);assert.equal(s.guard,null);
 if(mode==='counter'){assert.equal(s.foes[0].hp,11);assert.equal(s.hp,32);}
 else assert.equal(s.hp,35);
 if(mode==='dodge')assert.notEqual(s.at,'start');
}
const s=staged();s.foes[0].hp=4;arm(s,'counter');const e=G.end(s,{react})[0];assert.deepEqual(e.defeated,['thorn']);
const still=maraPose(),running=maraPose({path:true,phase:.30});
assert.notEqual(still.step(-1).z,running.step(-1).z);
const mesh=new Mesh();paintMara(mesh,[0,0,0],.4,{time:1,phase:.44,inspect:true});
assert.ok(mesh.data.length>15000&&mesh.data.every(Number.isFinite));
console.log('Verified character mesh, board-to-action camera, reduced motion and defensive reactions.');

{
 const state=G.start();
 const normal=lensPlan({s:state,inspect:'mara',progress:1,zoom:false,cinema:true,reduce:false,aspect:1.55});
 const portrait=lensPlan({s:state,inspect:'mara',portrait:true,progress:1,zoom:false,cinema:true,reduce:false,aspect:1.55});
 assert.ok(portrait.zoom<normal.zoom*.5&&portrait.target[1]>normal.target[1]);
}

{
 const m=new Mesh();paintMara(m,[0,0,0],.58,{paintedFace:true});
 let projected=0;
 for(let i=0;i<m.data.length;i+=11)if(m.data[i+9]===11){
  assert.ok(m.data.slice(i+6,i+9).every(n=>n>=0&&n<=1));
  projected++;
 }
 assert.ok(projected>1000);
}
