import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {jolt,impact} from './dist/v4/diorama/motion.mjs';
import {blows} from './dist/v4/diorama/realm/blows.mjs';

const dir=new URL('./dist/v4/diorama/',import.meta.url),read=p=>readFileSync(new URL(p,dir),'utf8');
const pages=['play','phoenix','village','company'];
const board={point:id=>[id.charCodeAt(0)-65,0,+id.slice(1)]};
const make=()=>{let mesh;const fx=blows({hidden:{add:m=>mesh=m}},board);return {fx,mesh}};
const strike=(progress,hits,kind='strike')=>({progress,event:{kind,order:kind,from:'C3',to:'D3',hits}});

test('Every diorama page exists, shares one stylesheet and keeps its own save',()=>{
 for(const page of pages){
  const html=read(page+'/index.html');
  assert.match(html,/realm\/gilding\.css/,page);
  assert.match(html,new RegExp('data-diorama'+(page==='play'?'>':'="'+page+'"')),page);
 }
 for(const page of ['phoenix','village','company'])assert.match(read(page+'/index.html'),/private-save\.js/,page);
});
test('Every scan the realm names is there with its relief',()=>{
 const names=read('realm/scans.mjs').match(/local=\[([^\]]+)\]/)[1].match(/\w+/g);
 for(const n of names)for(const f of [n+'.webp',n+'-relief.jpg'])assert.ok(existsSync(new URL('realm/scans/'+f,dir)),f);
 assert.equal(readdirSync(new URL('realm/scans/',dir)).filter(f=>f.endsWith('.webp')).length,names.length);
});
test('The stylesheet braces balance',()=>{
 const css=read('realm/gilding.css').replace(/\/\*[\s\S]*?\*\//g,'');
 assert.equal(css.split('{').length,css.split('}').length);
});
test('Blows wait for contact, scale with harm and respect reduced motion',()=>{
 const {fx,mesh}=make(),hit=d=>[{id:'x',at:'D3',damage:d,element:'fire'}];
 assert.equal(fx.tick(strike(impact-.02,hit(8))),null);assert.equal(mesh.visible,false);
 const small=fx.tick(strike(impact+.02,hit(4))),large=fx.tick(strike(impact+.02,hit(12)));
 assert.ok(mesh.visible&&large.k>small.k&&small.k>0);
 fx.tick(strike(impact+.02,hit(8)),true);assert.equal(mesh.visible,false);
 assert.equal(fx.tick(strike(impact+.02,hit(-8),'mend')),null);assert.equal(mesh.visible,true);
 fx.tick(null);assert.equal(mesh.visible,false);
});
test('Only harm shakes the camera',()=>{
 const peak=hits=>Math.max(...Array.from({length:60},(_,i)=>Math.abs([jolt(strike(i/60,hits))].flat()[0]||0)));
 assert.equal(peak([{damage:-8}]),0);assert.ok(peak([{damage:12}])>peak([{damage:3}]));
});
