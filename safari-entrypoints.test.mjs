import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {bookPage,entries as chapters} from './tools/stage-book.cjs';
import {shells} from './tools/stage-journey.mjs';
import {pages,stagePage} from './tools/stage-battle.cjs';

const root=new URL('./dist/',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');

test('Inline imports reach the same local file from the page URL and the document base in WebKit',()=>{
 const check=(file,html)=>{
  const address=new URL(file,'https://game.test/');
  const base=new URL(html.match(/<base href="([^"]+)"/)?.[1]||address,address);
  for(const [,script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)){
   for(const [,ref] of script.matchAll(/(?:\bimport\s*\(\s*|\bfrom\s+)['"]([^'"]+)['"]/g)){
    const target=new URL(ref,address);
    assert.equal(target.href,new URL(ref,base).href,file+' → '+ref);
    if(['/v3/campaign-play.mjs','/v3/campaign-book.mjs'].includes(target.pathname))continue;
    assert.ok(existsSync(new URL(target.pathname.slice(1),root)),file+' → '+target.pathname);
   }
  }
 };
 const entries=new Set(['v2/index.html','v2/glassfen/index.html','v2/acts/battle.html','varda/index.html','lantern/index.html','prologue/index.html']);
 for(const {file} of shells())entries.add(file);
 for(const file of entries)check(file,read(file));
 for(const [file,kind] of pages)check(file,stagePage(read(file),kind,'/v3/campaign-play.mjs?r=safari'));
 for(const [file,section] of bookPages())check(file,bookPage(read(file),section,book));
});

const book='/v3/campaign-book.mjs?r=safari';
function* bookPages(){
 yield ['v3/index.html','menu'];
 for(const edition of ['v2','v3'])for(const key in chapters)yield [edition+'/'+key+'/index.html',key];
}

test('Each book opens once and can still start from source if the shared download fails',async()=>{
 for(const [file,section] of bookPages()){
  const page=bookPage(read(file),section,book);
  const script=page.match(/<script type="module">(import\('[^<]+)<\/script>/)[1].replaceAll('import(','load(');
  const calls=[];
  const run=mode=>runInNewContext(script,{async load(url){
   calls.push(url.split('?')[0]);
   if(url!==book)return 'source';
   if(mode==='interrupted')throw Error('network');
   return {[section](){
    calls.push(section);
    if(mode==='invalid')throw Error('bad state');
    return 'ready';
   }};
  }});
  assert.equal(await run('ok'),'ready');
  assert.deepEqual(calls.splice(0),['/v3/campaign-book.mjs',section]);
  assert.equal(await run('interrupted'),'source');
  assert.deepEqual(calls.splice(0),['/v3/campaign-book.mjs','/v2/'+chapters[section]]);
  await assert.rejects(run('invalid'),/bad state/);
  assert.deepEqual(calls,['/v3/campaign-book.mjs',section]);
 }
});

test('Cached WebKit pages have real entry points in the directories they used to request',async()=>{
 const old={
  'v3/prologue/player':'prologue/player','v3/varda/loading':'varda/loading',
  'v3/varda/main':'varda/main','v3/lantern/main':'lantern/main',
  'v3/first/main':'v2/main','v3/choir/main':'v2/main','v3/acts/main':'v2/main',
  'v2/glassfen/main':'v2/main','v2/acts/main':'v2/main'
 };
 for(const [entry,target] of Object.entries(old)){
  const ref=read(entry+'.mjs').match(/export \* from '([^']+)'/)[1];
  assert.equal(new URL(ref,new URL(entry+'.mjs',root)).href,new URL(target+'.mjs',root).href);
  assert.ok(existsSync(new URL(target+'.mjs',root)));
 }
 const fallback=await import('./dist/v3/prologue/player.mjs');
 const source=await import('./dist/prologue/player.mjs');
 assert.equal(fallback.playPrologue,source.playPrologue);
});
