// Compact the site's game modules, keeping the repository and offline build readable.
// Run against a fresh Sites staging tree with esbuild 0.25+ on NODE_PATH.
// The renderer and CSS keep their module URLs, relative asset paths and licenses.
// For an incremental release, pass only the freshly exported dist/ paths after
// the target. Re-running a minifier over earlier builds can change other modules.
const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('esbuild');
const target=process.argv[2]&&fs.realpathSync(process.argv[2]);
if(!target||path.basename(target)!=='dist'||!fs.existsSync(path.join(target,'..','.openai'))||
 target===fs.realpathSync(path.resolve(__dirname,'../dist'))){
 throw Error('Pass the dist directory of the game Sites staging tree.');
}
function* walk(folder){
 for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
  const file=path.join(folder,entry.name);
  if(entry.isDirectory()&&entry.name!=='vendor')yield* walk(file);
  else if(entry.isFile()&&/\.(mjs|css)$/.test(entry.name))yield file;
 }
}
const changed=new Set(process.argv.slice(3).map(p=>p.replace(/^dist\//,'')));
let bytes=0,files=0;
for(const folder of ['shrine','varda','v2','lantern','v3','prologue']){
 if(!fs.existsSync(path.join(target,folder)))continue;
 for(const file of walk(path.join(target,folder))){
  if(changed.size&&!changed.has(path.relative(target,file)))continue;
  const text=fs.readFileSync(file,'utf8');
  const {code,warnings}=esbuild.transformSync(text,{loader:file.endsWith('.css')?'css':'js',
   sourcefile:file,legalComments:'inline',target:'es2022',charset:'utf8',minify:true});
  if(warnings.length)console.warn(path.relative(target,file),warnings.map(w=>w.text));
  const saved=Buffer.byteLength(text)-Buffer.byteLength(code);
  if(saved<=0)continue;
  // Some staging trees share hard links to the original asset store.
  fs.writeFileSync(file+'.mini',code,{flag:'wx'});
  fs.renameSync(file+'.mini',file);
  files++;bytes+=saved;
 }
}
// The game and cinema archives each have a 256 MiB limit. The web
// gallery points at verified full-resolution cinema copies. The offline
// version retains all the films and captions next to the HTML.
const screen=path.join(target,'screens','index.html');
if(fs.existsSync(screen)){
 const doc=fs.readFileSync(screen,'utf8'),omit=[];
 let html=doc;
 for(const film of ['gameplay-teaser.mp4','story-trailer.mp4','story-teaser.mp4','map-motion.mp4']){
  const published='https://fallow-crown-cinema.lagpostadi.chatgpt.site/'+film;
  const staged=path.join(target,'screens',film);
  const original=fs.existsSync(staged)?staged:path.resolve(__dirname,'../dist/screens',film);
  const media=path.resolve(target,'..','..','fallow-crown-cinema','dist',film);
  if(!fs.existsSync(media)||!fs.readFileSync(original).equals(fs.readFileSync(media))){
   throw Error('Stage and verify the full-resolution cinema copy of '+film+' before shipping the game.');
  }
  html=html.replaceAll('"'+film+'"','"'+published+'"');
  if(!html.includes(published))throw Error('Cannot find '+film+' in the gallery');
  if(fs.existsSync(staged))omit.push(staged);
 }
 if(html!==doc){
  fs.writeFileSync(screen+'.stage',html,{flag:'wx'});
  fs.renameSync(screen+'.stage',screen);
 }
 for(const file of omit)fs.unlinkSync(file);
}
// The split viewer swaps both matching shots at once. Keep the first
// split local and only externalize the other four verified pairs.
const compare=path.join(target,'compare','index.html');
if(fs.existsSync(compare)){
 const root='https://fallow-crown-cinema.lagpostadi.chatgpt.site/compare/';
 const doc=fs.readFileSync(compare,'utf8'),omit=[];
 const html=doc.replace('<html lang="en">','<html lang="en" data-media-root="'+root+'">');
 if(!html.includes('data-media-root="'+root+'"')||!fs.readFileSync(path.join(target,'compare/compare.mjs'),'utf8').includes('mediaRoot'))
  throw Error('Stage the split viewer before externalizing images.');
 for(const v of [2,3])for(const key of ['apse','party','route','warden']){
  const file='v'+v+'-'+key+'.webp';
  const staged=path.join(target,'compare',file);
  const local=fs.existsSync(staged)?staged:path.resolve(__dirname,'../dist/compare',file);
  const verified=path.resolve(target,'../../fallow-crown-cinema/dist/compare',file);
  if(!fs.existsSync(verified)||!fs.readFileSync(local).equals(fs.readFileSync(verified)))
   throw Error('Verify the full-resolution cinema copy of '+file+' first.');
  if(fs.existsSync(staged))omit.push(staged);
 }
 if(html!==doc){
  fs.writeFileSync(compare+'.stage',html,{flag:'wx'});
  fs.renameSync(compare+'.stage',compare);
 }
 for(const file of omit)fs.unlinkSync(file);
}
console.log('Compacted',files,'files and saved',bytes,'bytes.');
