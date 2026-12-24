// Packs the campaign with its dioramas into one folder of plain files that
// can be opened from any path: V3's menu, map, chapters, films and towns, and
// the diorama battles, village and company in between.
//
//   ESBUILD=/path/with/node_modules node tools/stage-diorama.mjs <out>
//
// Nothing in dist/ changes. The game keeps using its own addresses; see
// dist/v4/diorama/campaign/compass.js.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const D=fileURLToPath(new URL('../dist',import.meta.url)),O=path.resolve(process.argv[2]||'crown-diorama');
const esbuild=createRequire(path.resolve(process.env.ESBUILD||process.cwd())+'/')('esbuild');
const P=path.posix,read=f=>fs.readFileSync(D+f,'utf8'),isFile=f=>{try{return fs.statSync(D+f).isFile()}catch{return false}};
if(fs.existsSync(O)&&fs.readdirSync(O).length&&!fs.existsSync(O+'/js/compass.js'))throw Error(O+' holds something else');
fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});
const put=(f,b)=>{fs.mkdirSync(path.dirname(O+f),{recursive:true});fs.writeFileSync(O+f,b)};
const flat=f=>'/css/'+f.slice(1).replaceAll('/','__');

// ---- Pages. Each becomes game/<name>.html ----
const V='/v4/diorama/';
const pages={
 menu:'/v3/menu/index.html',prologue:'/v3/prologue/index.html',map:'/v3/map/index.html',chapters:'/v3/acts/index.html',jobs:'/v3/jobs/index.html',
 diary:'/v3/diary/index.html',show:'/v3/show/index.html',scene:'/v3/scene/index.html',summons:'/v3/summons/index.html',varda:'/v3/varda/index.html',lantern:'/v3/lantern/index.html',
 first:V+'first/index.html',act:V+'acts/index.html',choir:V+'choir/index.html',ward:V+'varda/index.html',works:V+'lantern/index.html',phoenix:V+'phoenix/index.html',
 village:V+'village/index.html',company:V+'company/index.html'
};
// Everything that is not a battle shares its modules. The figures in it are
// the ones that stand on the dioramas.
const screens=['menu','prologue','map','chapters','jobs','diary','show','scene','summons','varda','lantern'];
const own=['motion','figures','companions'],same=Object.fromEntries(own.map(k=>['/shrine/'+k+'.mjs','/shrine/'+k+'.mjs']));
const screenSwap={imports:Object.fromEntries(own.map(k=>['/shrine/'+k+'.mjs',V+'campaign/'+k+'.mjs'])),scopes:{[V]:same}};
// A battle never opens inside these pages; its address leads to a diorama.
const closed=['/v2/main.mjs','/lantern/battle.mjs'];
const starts={
 '/v2/menu/menu.mjs':'menu','/prologue/player.mjs':'prologue','/v2/map/map.mjs':'map','/v2/acts/atlas.mjs':'chapters','/v2/jobs/jobs.mjs':'jobs','/v2/diary/book.mjs':'diary',
 '/v2/show/player.mjs':'show','/v2/scene/player.mjs':'scene','/v3/summons/gallery.mjs':'summons','/varda/main.mjs':'varda','/varda/loading.mjs':'curtain','/lantern/main.mjs':'lantern'
};
const swapOf=name=>{const m=read(pages[name]).match(/<script type="importmap">([^]*?)<\/script>/);return m?JSON.parse(m[1]):{}};

// ---- Addresses of artwork and sound inside modules ----
const art='(?:shrine/(?:art|sound|vendor)|v4/(?:art|ui|diary/hd)|v3/(?:heroic|frames)|varda/portraits|lantern/(?:art|voices)|art)/(?!["\'`])|(?:[\\w.-]+/)+[\\w.-]+\\.(?:webp|png|jpe?g|svg|mp3|wav|woff2|json|bin|glb)\\b';
const assets=s=>s.replace(new RegExp('(["\'`(=])/(?='+art+')','g'),'$1../')
 .replace(/(["'`])\/(shrine\/(?:art|sound)|v4\/(?:art|ui)|v3\/frames|lantern\/(?:art|voices)|varda\/portraits)\/(?=\1)/g,'$1../$2/')
 .replace(/(["'`(])\.\/(?=shrine\/(?:art|sound)\/)/g,'$1../');
function module(s,f){
 // Specifiers keep their leading slash for the resolver below.
 s=s.replace(/((?:\bfrom|\bimport)\s*\(?\s*['"])\//g,'$1@@/')
  .replace(/import\.meta\.url/g,"new URL('.."+f+"',document.baseURI).href")
  .replace(/new URL\((['"])(\.[^'"]+\.css)\1,\s*new URL\([^)]*\)\.href/g,(m,q,t)=>"new URL('.."+flat(P.resolve(P.dirname(f),t))+"',document.baseURI")
  .replace(/(["'`])\/((?:[\w-]+\/)+[\w.-]+\.css)\1/g,(m,q,t)=>q+'..'+flat('/'+t)+q);
 // The prologue names its plates beside its own page.
 if(f==='/prologue/chronicle.mjs')s=s.replace("plate+'.webp'","'../prologue/'+plate+'.webp'");
 if(f==='/shrine/diary-render.mjs')s=s.replace('src="./${chroniclePaintings','src="../${chroniclePaintings');
 // A poster is written relative to a page, not to this module.
 if(f==='/shrine/cinema.mjs')s=s.replace(/new URL\(reel\.poster,new URL\('\.\.\/',.*?\)\);/,'new URL(reel.poster,document.baseURI);');
 if(f==='/varda/main.mjs')s=s.replace("link.href=id+'.css'","link.href=sheet('varda',id)").replace(/import\('\.\/'\+id\+'\.mjs'\)/,"({atlas:()=>import('./atlas.mjs'),records:()=>import('./records.mjs'),town:()=>import('./town.mjs'),book:()=>import('./book.mjs')})[id]()")+sheet;
 if(f==='/lantern/main.mjs')s=s.replace("link.href=file+'.css'","link.href=sheet('lantern',file)").replace("import('./'+moduleName+'.mjs')",'({'+['village','jobs','prelude','epilogue','battle','cutscene','atlas','gems','reliquary','ledger'].map(k=>k+":()=>import('./"+k+".mjs')").join(',')+'})[moduleName]()')+sheet;
 return assets(s).replaceAll('@@/','/');
}
const sheet="\nfunction sheet(room,name){const up=name.match(/^\\.\\.\\/(.*)$/);return '../css/'+(up?up[1]:room+'/'+name).replaceAll('/','__')+'.css'}\n";
const define={location:'__place','globalThis.location':'__place','window.location':'__place','document.location':'__place','document.referrer':'__place.from'};
const inline=s=>s.replace(/(?<![.\w'"/-])location\b(?![\w'"-])/g,'__place');
const bundle=(entryPoints,{imports={},scopes={}},{shut=[],...rest})=>esbuild.build({
 entryPoints:Object.fromEntries(Object.entries(entryPoints).map(([k,f])=>[k,D+f])),bundle:true,format:'esm',target:'es2022',minifyWhitespace:true,legalComments:'none',define,outdir:O+'/js',logLevel:'error',...rest,
 plugins:[{name:'crown',setup(b){
  b.onResolve({filter:/^[./]/},a=>{
   if(a.kind==='entry-point')return;
   let t=(a.path[0]==='/'?a.path:P.resolve(a.resolveDir.slice(D.length)||'/',a.path)).split('?')[0];const from=a.importer.slice(D.length);
   const scope=Object.keys(scopes).filter(s=>from.startsWith(s)).sort((x,y)=>y.length-x.length).find(s=>scopes[s][t]);
   t=scope?scopes[scope][t]:imports[t]||t;
   return shut.includes(t)?{path:t,namespace:'shut'}:{path:D+t};
  });
  b.onLoad({filter:/./,namespace:'shut'},()=>({contents:'throw Error("This battle opens on its own page")',loader:'js'}));
  b.onLoad({filter:/\.m?js$/},a=>({contents:module(fs.readFileSync(a.path,'utf8'),a.path.slice(D.length)),loader:'js',resolveDir:path.dirname(a.path)}));
 }}]});

// ---- Files that go along ----
const files=new Set(),absent=new Set();
const take=(f,by)=>{f=f.split(/[?#]/)[0];isFile(f)?files.add(f):absent.add(f+' < '+by)};
const media=/\.(webp|png|jpe?g|svg|mp3|wav|woff2|json|bin|glb|gif)$/;
const walk=(dir,skip=()=>false)=>{for(const e of fs.readdirSync(D+dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory()){if(!skip(f))walk(f,skip)}else if(media.test(e.name)&&!skip(f))files.add(f)}};
for(const dir of ['/shrine','/varda','/lantern','/prologue','/art','/v2'])walk(dir);
walk('/v3');walk('/v4/art',f=>f==='/v4/art/hd');walk('/v4/ui');walk('/v4/diorama',f=>/campaign/.test(f));

for(const [f] of read('/shrine/diary-render.mjs').match(/chroniclePaintings=\[(.*?)\]/)[1].matchAll(/(?<=')[^',]+(?=')/g))take('/'+f,'the diary');
const sheets=new Set();
function style(f){
 if(sheets.has(f)||!isFile(f))return;sheets.add(f);
 const dir=P.dirname(f);
 put(flat(f),read(f).replace(/@import\s+(?:url\()?(['"]?)([^'")\s;]+)\1\)?/g,(m,q,u)=>{const t=P.resolve(dir,u);style(t);return '@import "'+P.basename(flat(t))+'"'})
  .replace(/url\((['"]?)(?!data:|#|https?:)([^'")]+)\1\)/g,(m,q,u)=>{const [p,h]=u.split(/(?=[#?])/),t=P.resolve(dir,p);take(t,f);return 'url("..'+t+(h||'')+'")'}));
}
const sources=f=>/\.(mjs|js|css|html)$/.test(f);
const everyStyle=(dir)=>{for(const e of fs.readdirSync(D+dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory())everyStyle(f);else if(e.name.endsWith('.css'))style(f)}};
for(const dir of ['/shrine','/varda','/lantern','/prologue','/v2','/v3','/v4/ui','/v4/company','/v4/diorama'])everyStyle(dir);

function page(name){
 const src=pages[name];let s=read(src);
 const base=s.match(/<base href="([^"]+)">/)?.[1]||P.dirname(src)+'/',battle=!screens.includes(name)&&!['village','company'].includes(name);
 const at=u=>{const [p,h='']=u.split(/(?=[?#])/),t=P.resolve(base,p);if(t.endsWith('.css')){style(t);return '..'+flat(t)}take(t,src);return '..'+t+h};
 const script=t=>'../js/'+(screens.includes(name)?starts[t]:t==='/v2/acts/arrival.mjs'?'arrival':t==='/varda/loading.mjs'?'ward-curtain':name)+'.js';
 s=s.replace(/<base [^>]*>\n?/,'').replace(/,\s*viewport-fit=cover/,'').replace(/<noscript><link[^]*?<\/noscript>/g,'').replace(/<link rel="modulepreload"[^>]*>\n?/g,'')
  .replace(/<script type="importmap">[^]*?<\/script>\n?/,'').replace(/<script src="\/v4\/diorama\/realm\/(?:private-save|veteran)\.js"><\/script>\n?/g,'')
  // The studies' own doors and fixed addresses are the compass's work here.
  .replace(/<script>\s*\/\/ (?:Always the current edition|This page only ever opens)[^]*?<\/script>\n?/,'');
 s=s.replace(/<script\b([^>]*)>([^]*?)<\/script>/g,(m,attrs,code)=>{
  attrs=attrs.replace(/src="([^"]+)"/,(m,u)=>{
   const t=P.resolve(base,u.split('?')[0]);
   if(/type="module"/.test(attrs))return 'src="'+script(t)+'"';
   put('/js/'+P.basename(t),inline(assets(read(t))));return 'src="../js/'+P.basename(t)+'"';
  });
  if(code.trim())code=assets(inline(code)).replace(/(\bfrom\s*|\bimport\(\s*)(['"])([^'"]+)\2/g,(m,a,q,u)=>a+q+script(P.resolve(base,u))+q);
  return '<script'+attrs+'>'+code+'</script>';
 });
 s=s.replace(/<(link|img|audio|source|image)\b[^>]*>/g,m=>m.replace(/\s(href|src|poster)="(?!data:|https?:|#|\.\.\/(?:css|js)\/)([^"]+)"/g,(m,a,u)=>' '+a+'="'+at(u)+'"'))
  .replace(/url\((['"]?)(?!data:|#|https?:|\.\.\/)([^'")]+)\1\)/g,(m,q,u)=>'url('+q+at(u)+q+')');
 const lead='<script src="../js/compass.js"></script>\n'+(screens.includes(name)?'':'<script src="../js/study.js"></script>\n');
 s=s.replace(/(<meta charset="[^"]+">\n?)/i,'$1'+lead);
 put('/game/'+name+'.html',s);
}
for(const name in pages)page(name);
const C=V+'campaign/';
put('/js/compass.js',read(C+'compass.js'));
// The studies play on a sample company, in a drawer of their own.
put('/js/study.js','if(__place.study){\n'+read(V+'realm/private-save.js')+read(V+'realm/veteran.js')+read(C+'rematch.js')+'}\n');
put('/game/gallery.html','<!doctype html><title>Dioramas</title><script>{const go=window.parent===window?location:window.parent.location;try{window.parent===window?location.replace("../index.html#dioramas"):window.parent.postMessage({crown:"dioramas"},location.origin)}catch{}}</script>');
put('/index.html',read(C+'shell.html'));
for(const f of fs.readdirSync(D+C+'cards'))put('/cards/'+f,fs.readFileSync(D+C+'cards/'+f));

await bundle(Object.fromEntries(Object.entries(starts).map(([f,k])=>[k,f])),screenSwap,{shut:closed,splitting:true,chunkNames:'part-[hash]'});
await bundle({arrival:'/v2/acts/arrival.mjs'},{},{});
await bundle({'ward-curtain':'/varda/loading.mjs'},swapOf('ward'),{});
const entry={first:'/v2/main.mjs',act:'/v2/main.mjs',choir:'/v2/main.mjs',ward:'/varda/main.mjs',works:'/lantern/main.mjs',phoenix:'/lantern/main.mjs',village:V+'village/town.mjs',company:V+'company/company.mjs'};
await Promise.all(Object.entries(entry).map(([k,f])=>bundle({[k]:f},swapOf(k),{})));
for(const f of files)if(!f.startsWith(C))put(f,fs.readFileSync(D+f));

const sum={};let n=0,total=0;
const count=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory())count(f);else{const z=fs.statSync(f).size,k=f.slice(O.length+1).split('/').slice(0,2).join('/');n++;total+=z;sum[k]=(sum[k]||0)+z}}};
count(O);
console.log(n+' files, '+(total/1e6).toFixed(1)+' MB');
console.log(Object.entries(sum).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,z])=>(z/1e6).toFixed(1)+' '+k).join('\n'));
if(absent.size)console.log('Not in dist:\n '+[...absent].join('\n '));
