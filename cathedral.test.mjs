import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const root=new URL('./dist/',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const page=read('v4/cathedral/index.html');
const files=['main','church','mosaic','painter'].map(n=>`v4/cathedral/${n}.mjs`);

test('every file the church asks for is in the game',()=>{
 const wanted=[...page.matchAll(/(?:href|src)="(\/[^"]+)"/g)].map(m=>m[1]);
 for(const f of files){
  for(const [,p] of read(f).matchAll(/from '([^']+)'/g))wanted.push(p.startsWith('.')?'/v4/cathedral/'+p.slice(2):p);
 }
 for(const p of wanted)assert.ok(existsSync(new URL('.'+p,root)),p);
});
test('every view and hour button has a setting behind it',()=>{
 const main=read(files[0]);
 for(const [,kind,name] of page.matchAll(/data-(view|hour)="(\w+)"/g))assert.match(main,new RegExp(`[{ ,]${name}:\\{${kind==='view'?'look':'glass'}`),name);
});
test('a pen marks each shape in the region map with its own colour',async()=>{
 globalThis.Path2D=class{};
 const {pen,rng}=await import('./dist/v4/cathedral/painter.mjs'),used=[];
 const region={fill(){used.push(this.fillStyle)}},p=pen({fill(){}},region);
 for(let i=0;i<400;i++)p.fill('M0,0Z','#fff');
 assert.equal(new Set(used).size,400);
 const a=rng(5),b=rng(5);assert.deepEqual([a(),a(),a()],[b(),b(),b()]);
});
