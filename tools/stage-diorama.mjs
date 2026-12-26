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
import {execFileSync} from 'node:child_process';
import {studyGroups} from './battlegrounds.mjs';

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
 // The title is V4's painted cover, which names this edition itself.
 menu:'/v4/menu/index.html',prologue:'/v3/prologue/index.html',map:'/v3/map/index.html',chapters:'/v3/acts/index.html',jobs:'/v3/jobs/index.html',
 diary:'/v3/diary/index.html',show:'/v3/show/index.html',scene:'/v3/scene/index.html',summons:'/v3/summons/index.html',varda:'/v3/varda/index.html',lantern:'/v3/lantern/index.html',
 first:V+'first/index.html',act:V+'acts/index.html',choir:V+'choir/index.html',ward:V+'varda/index.html',works:V+'lantern/index.html',phoenix:V+'phoenix/index.html',
 village:V+'village/index.html',company:V+'company/index.html',dungeon:V+'dungeon/index.html',models:V+'models/index.html'
};
// Everything that is not a battle shares its modules. The figures in it, in
// films too, are the ones that stand on the dioramas.
const screens=['menu','prologue','map','chapters','jobs','diary','show','scene','summons','varda','lantern'];
const own={
 '/shrine/motion.mjs':'campaign/motion.mjs','/shrine/figures.mjs':'campaign/figures.mjs','/shrine/companions.mjs':'campaign/companions.mjs',
 '/shrine/colossus.mjs':'campaign/colossus.mjs','/shrine/thresher-rig.mjs':'campaign/thresher-rig.mjs',
 '/lantern/cast.mjs':'campaign/court.mjs','/lantern/foes.mjs':'lantern/foes.mjs','/lantern/bird-actor.mjs':'campaign/bird.mjs',
 '/lantern/phoenix.mjs':'phoenix/phoenix.mjs','/lantern/phoenix-plume.mjs':'phoenix/plume.mjs','/lantern/phoenix-wings.mjs':'phoenix/wings.mjs'
};
// The replacements build on the originals, so their own imports are left alone.
const same=Object.fromEntries(Object.keys(own).map(k=>[k,k]));
// Cut scenes, wherever they play, finish their figures like the company and
// stand on the diorama tabletop.
const films={'/v5/film/finish.mjs':V+'campaign/finish.mjs','/v5/film/table.mjs':V+'campaign/table.mjs'};
const screenSwap={imports:{...Object.fromEntries(Object.entries(own).map(([k,f])=>[k,V+f])),...films,
 '/v5/village-light.mjs':V+'village/harbour.mjs'},scopes:{[V]:same}};
const filmed=({imports,scopes})=>({imports:{...imports,...films,'/v5/terrain-source.mjs':V+'battleground/tabletop.mjs'},scopes});
// A battle never opens inside these pages; its address leads to a diorama.
const closed=['/v2/main.mjs','/lantern/battle.mjs'];
// The dungeon's halls and figures travel with its own page only. The chapter
// list reads the run and the plan of each floor.
const below=['land','strikes','lord','guise','bodies/index'].map(f=>'/dungeon/'+f+'.mjs');
// Castle and field scenery and the workshop for the halls only run in works.js.
below.push('/siege/land.mjs','/siege/fields/battle.mjs',V+'dungeon/studio.mjs');
const starts={
 '/v2/menu/menu.mjs':'menu','/v4/cover.mjs':'cover','/prologue/player.mjs':'prologue','/v2/map/map.mjs':'map','/v2/acts/atlas.mjs':'chapters','/v2/jobs/jobs.mjs':'jobs','/v2/diary/book.mjs':'diary',
 '/v2/show/player.mjs':'reels','/v2/scene/player.mjs':'reels','/v3/summons/gallery.mjs':'reels','/varda/main.mjs':'varda','/varda/loading.mjs':'curtain','/lantern/main.mjs':'lantern'
};
const swapOf=name=>{const m=read(pages[name]).match(/<script type="importmap">([^]*?)<\/script>/);return m?JSON.parse(m[1]):{}};

// ---- Addresses of artwork and sound inside modules ----
const art='(?:shrine/(?:art|sound|vendor)|dungeon/portraits|v4/(?:art|ui|diary/hd)|v3/(?:heroic|frames)|varda/portraits|lantern/(?:art|voices)|art)/(?!["\'`])|(?:[\\w.-]+/)+[\\w.-]+\\.(?:webp|png|jpe?g|svg|mp3|wav|woff2|json|bin|glb)\\b';
const assets=s=>s.replace(new RegExp('(["\'`(=])/(?='+art+')','g'),'$1../')
 .replace(/(["'`])\/(shrine\/(?:art|sound)|dungeon\/portraits|v4\/(?:art|ui)|v3\/frames|lantern\/(?:art|voices)|varda\/portraits)\/(?=\1)/g,'$1../$2/')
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
 if(f==='/dungeon/hall.mjs')s=s.replaceAll('src="/dungeon/','src="../dungeon/');
 if(f==='/dungeon/main.mjs')s=s.replace('link.href=new URL(url,base).href',"link.href=sheet('dungeon',url.replace(/\\.css$/,''))")+sheet;
 return assets(s).replaceAll('@@/','/');
}
const sheet="\nfunction sheet(room,name){const up=name.match(/^\\.\\.\\/(.*)$/);return '../css/'+(up?up[1]:room+'/'+name).replaceAll('/','__')+'.css'}\n";
// The packaged battles can reuse the scans already carried for their 3D
// surfaces. Standalone editions have no dependency on the study artwork.
const define={'import.meta.tabletopRoot':JSON.stringify('..'+V),location:'__place','globalThis.location':'__place','window.location':'__place','document.location':'__place','document.referrer':'__place.from'};
const inline=s=>s.replace(/(?<![.\w'"/-])location\b(?![\w'"-])/g,'__place');
const filmLibrary='/v5/film/library.mjs';
const sharedFilmFiles=new Set([...read(filmLibrary).matchAll(/export \* from '([^']+)'/g)]
 .map(([,file])=>P.resolve(P.dirname(filmLibrary),file)));
const bundle=(entryPoints,{imports={},scopes={}},{shut=[],...rest})=>esbuild.build({
 entryPoints:Object.fromEntries(Object.entries(entryPoints).map(([k,f])=>[k,D+f])),bundle:true,format:'esm',target:'es2022',minifyWhitespace:true,minifySyntax:true,legalComments:'none',define,outdir:O+'/js',logLevel:'error',...rest,
 plugins:[{name:'crown',setup(b){
  b.onResolve({filter:/^[./]/},a=>{
   if(a.kind==='entry-point')return;
   let t=(a.path[0]==='/'?a.path:P.resolve(a.resolveDir.slice(D.length)||'/',a.path)).split('?')[0];const from=a.importer.slice(D.length);
   if(t==='/shrine/vendor/three.module.min.js')return {path:'./three.js',external:true};
   if(from!==filmLibrary&&sharedFilmFiles.has(t))return {path:'./film-library.js',external:true};
   // Bundle the sculpt and paint library once. Keep its own imports local
   // so the private geometry helpers stay inside the shared module.
   if(t.startsWith('/v5/foes/')&&!from.startsWith('/v5/foes/'))return {path:'./foes.js',external:true};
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
for(const dir of ['/shrine','/varda','/lantern','/dungeon','/siege','/prologue','/v2'])walk(dir);
for(const f of ['fen-warden-albedo','glassfen-storybook-materials'])take('/art/'+f+'.webp','the first battle');
walk('/v3');walk('/v4/art',f=>f==='/v4/art/hd');walk('/v4/ui');walk('/v4/diorama',f=>/campaign/.test(f));

for(const [f] of read('/shrine/diary-render.mjs').match(/chroniclePaintings=\[(.*?)\]/)[1].matchAll(/(?<=')[^',]+(?=')/g))take('/'+f,'the diary');
const sheets=new Set();
// Keep the illustrated assets at full resolution within the archive limit.
const compactStyles=new Set([
 '/shrine/ledger.css','/shrine/diary.css','/shrine/armoury.css',
 '/v2/map/map.css','/v2/acts/atlas.css','/v2/screen.css','/v2/illumination.css',
 '/v3/command/command.css','/v4/cover.css','/v4/icon.css','/v4/ui/combat.css',
 V+'realm/gilding.css',V+'company/company.css',V+'village/town.css',
 '/varda/hud.css','/varda/town.css','/lantern/village.css','/v5/village.css'
]);
// Two small ornaments of the title travel inside its style sheet.
const within=/^\/v4\/ui\/(?:leaf-grain|sash)\.svg$/;
// Encoded SVG filter references inside data URLs belong to that SVG.
function style(f){
 if(sheets.has(f)||!isFile(f))return;sheets.add(f);
 const dir=P.dirname(f);
 // Match the rewritten relative preload URL in the Glassfen curtain too.
 // All seven battle pages end with the gilding sheet. Keep V5's combat
 // controls here so the campaign stays within the 512-file limit.
 const css=read(f).replaceAll('[href="/v4/art/', '[href="../v4/art/')+
  (f===V+'realm/gilding.css'?'\n'+read('/v5/orders.css'):'');
 const packed=css.replace(/@import\s+(?:url\()?(['"]?)([^'")\s;]+)\1\)?/g,(m,q,u)=>{const t=P.resolve(dir,u);style(t);return '@import "'+P.basename(flat(t))+'"'})
  .replace(/url\((['"]?)(?!data:|#|%23|https?:)([^'")]+)\1\)/g,(m,q,u)=>{const [p,h]=u.split(/(?=[#?])/),t=P.resolve(dir,p);if(within.test(t))return 'url("data:image/svg+xml,'+encodeURIComponent(read(t))+'")';take(t,f);return 'url("..'+t+(h||'')+'")'});
 put(flat(f),compactStyles.has(f)?esbuild.transformSync(packed,{loader:'css',minify:true}).code:packed);
}
const sources=f=>/\.(mjs|js|css|html)$/.test(f);
const everyStyle=(dir)=>{for(const e of fs.readdirSync(D+dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory())everyStyle(f);else if(e.name.endsWith('.css'))style(f)}};
for(const dir of ['/shrine','/varda','/lantern','/dungeon','/siege','/prologue','/v2','/v3','/v4/ui','/v4/company','/v4/diorama'])everyStyle(dir);

function page(name){
 const src=pages[name];let s=read(src);
 // The films are V3's pages. Give them V4's washed paint, grain and texture.
 if(['prologue','scene','varda','lantern'].includes(name)){
  const tag='<html lang="en" data-edition="v3"';
  if(!s.includes(tag))throw Error(name+' opens its page another way now');
  s=s.replace(tag,tag+' data-paint="v4"');
 }
 // Put the packaged gallery beside Chapters. The main menu can also be
 // reached directly or when returning from a campaign battle.
 if(name==='menu'){
  s=s.replace('On the map, choose Company to change your party, equip gear and spend job points (JP) on skills.', 'On the map, choose Company, then Edit formation to change companions. Choose Change job to preview Mara in an unlocked job, then choose Equip. Earn 24 job points (JP) as Crown Warden to unlock two more jobs. Finish the battle to keep your JP. Companions have fixed roles.');
  const chapters=s.match(/<a id="chapters" [^>]*>Chapters<\/a>/)?.[0];
  if(!chapters)throw Error('The chapter link has moved on the title screen');
  s=s.replace(chapters,'<div class="files chapter-links">'+chapters+'<i aria-hidden="true"></i><a href="../index.html#dioramas">Map gallery</a></div>');
 }
 // Version 5 opens the prologue on a miniature of its own.
 if(name==='prologue'){
  if(!s.includes('</head>'))throw Error('the prologue opens its page another way now');
  s=s.replace('</head>','<link rel="stylesheet" href="/v5/film/overture.css">\n</head>');
 }
 if(['varda','lantern'].includes(name))s=s.replace('</head>','<link rel="stylesheet" href="/v5/village.css">\n</head>');
 // The viewer shares the existing studies' fonts and controls. Carry
 // their styles on its page so battles never request the viewer UI.
 if(name==='models')s=s.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f)+'</style>');
 // This package is Version 5: every cut scene gets its performance.
 if(!s.includes('<html '))throw Error(name+' opens its page another way now');
 s=s.replace('<html ','<html data-cinema="v5" ');
 const base=s.match(/<base href="([^"]+)">/)?.[1]||P.dirname(src)+'/',battle=!screens.includes(name)&&!['village','company'].includes(name);
 const at=u=>{const [p,h='']=u.split(/(?=[?#])/),t=P.resolve(base,p);if(t.endsWith('.css')){style(t);return '..'+flat(t)}take(t,src);return '..'+t+h};
 const script=t=>{
  // The packaged prologue has one player. Give its retry a fresh module URL.
  if(t==='/v3/prologue/player.mjs')return '../js/prologue.js?retry=1';
  const entry=screens.includes(name)?starts[t]:t==='/v2/acts/arrival.mjs'?'arrival':t==='/varda/loading.mjs'?'ward-curtain':t==='/dungeon/arrival.mjs'?'descent':name==='dungeon'||name==='models'?'works':name;
  if(!entry)throw Error('No packaged script for '+t+' on '+name);
  return '../js/'+entry+'.js';
 };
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
  .replace(/url\((['"]?)(?!data:|#|%23|https?:|\.\.\/)([^'")]+)\1\)/g,(m,q,u)=>'url('+q+at(u)+q+')');
 // Towns in Acts III–V also open from the gallery. The study script
 // isolates their sample company before any game code reads a save.
 const study=(!screens.includes(name)&&name!=='models')||name==='varda'||name==='lantern';
 const lead='<script src="../js/compass.js"></script>\n<script src="../js/packs.js"></script>\n<script src="../js/larder.js"></script>\n'+(study?'<script src="../js/study.js"></script>\n':'');
 s=s.replace(/(<meta charset="[^"]+">\n?)/i,'$1'+lead);
 put('/game/'+name+'.html',s);
}
for(const name in pages)page(name);
const C=V+'campaign/';
put('/js/compass.js',read(C+'compass.js'));put('/js/larder.js',read(C+'larder.js'));
// The studies play on a sample company, in a drawer of their own.
put('/js/study.js','if(__place.study){\n'+read(V+'realm/private-save.js')+read(V+'realm/veteran.js')+read(C+'rematch.js')+'}\n');
put('/game/gallery.html','<!doctype html><title>Dioramas</title><script>{const go=window.parent===window?location:window.parent.location;try{window.parent===window?location.replace("../index.html#dioramas"):window.parent.postMessage({crown:"dioramas"},location.origin)}catch{}}</script>');
const extraStudies=JSON.stringify(studyGroups()).replaceAll('<','\\u003c');
put('/index.html',read(C+'shell.html').replace('/* additional battlefields */[]',()=>extraStudies));
for(const f of fs.readdirSync(D+C+'cards'))put('/cards/'+f,fs.readFileSync(D+C+'cards/'+f));

// Use one local copy of Three across all scenes. Keeping the library out of
// each entry leaves room for full-size field previews and saves repeat loads.
await esbuild.build({entryPoints:{three:D+'/shrine/vendor/three.module.min.js'},
 bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'none',outdir:O+'/js',
 banner:{js:'/*! '+read('/shrine/vendor/three.LICENSE.txt')+' */'}});
await bundle({foes:'/v5/foes/index.mjs'},{},{minifyIdentifiers:true});
// These players share the same detailed cast. Store the cast once in the
// offline game. The dispatcher starts only the player for the current room.
// Campaign entries can play the same films. Moving between acts reuses
// the same 245 performance tracks and the same lighting and lens shaders.
await bundle({'film-library':filmLibrary},{},{minifyIdentifiers:true});
const screenEntries=Object.fromEntries(Object.entries(starts).map(([f,k])=>[k,f]));
screenEntries.reels='/v5/film/reels.mjs';
await bundle(screenEntries,screenSwap,{minifyIdentifiers:true,shut:[...closed,...below]});
await bundle({arrival:'/v2/acts/arrival.mjs',descent:'/dungeon/arrival.mjs'},{},{});
await bundle({'ward-curtain':'/varda/loading.mjs'},swapOf('ward'),{});
const entry={first:'/v2/main.mjs',act:'/v2/main.mjs',choir:'/v2/main.mjs',ward:'/varda/main.mjs',works:C+'works.mjs',phoenix:'/lantern/main.mjs',village:V+'village/town.mjs',company:V+'company/company.mjs'};
// The combat rules ship in each standalone battle bundle. Shorten local
// identifiers to keep the campaign under 256 MiB without shrinking artwork.
// The compass opens the village on its own page. Its WebGL scenery
// never needs to travel in the standalone battle or workshop bundles.
const townScenes=['/v3/settlements/relief.mjs','/varda/town-relief.mjs'];
await Promise.all(Object.entries(entry).map(([k,f])=>bundle({[k]:f},filmed(swapOf(k)),{
 minifyIdentifiers:true,shut:k==='works'?townScenes:[...below,...townScenes]
})));
// Artwork that no page or module here names.
const idle=/^\/(?:v2\/mountains|screens\/bell-face|v4\/ui\/(?:leaf-grain|regalia|sash)|v4\/art\/battle-portraits\/(?:healer|marshal|scout|smith|torch)\.png|v3\/frames\/)/;
// V5 uses cover-detail on the menu and the V3 prologue's own plates.
// Only chapter paintings need thumbnails. Keep all the original files in dist.
const galleryOnly=/^\/v4\/art\/(?:(?:thumbs\/)?(?:cover|promise|valley)|thumbs\/frontispiece)\.webp$/;
for(const f of files)if(!f.startsWith(C)&&!idle.test(f)&&!galleryOnly.test(f))put(f,fs.readFileSync(D+f));

// ---- Large paintings ----
// One page may hold 256 MiB, so the big PNG paintings travel as WebP.
{const big=['v4/company/illumination','v4/company/loading-apse','v4/art/battle-portraits/archer','v4/art/battle-portraits/guard','v4/art/battle-portraits/mage'];
 execFileSync('python3',['-c',"import sys\nfrom PIL import Image\nfor f in sys.argv[1:]:Image.open(f+'.png').save(f+'.webp','WEBP',quality=93,method=5)",...big.map(f=>O+'/'+f)]);
 for(const f of big)fs.rmSync(O+'/'+f+'.png');
 const names=/(illumination|loading-apse)\.png/g,choice=/\(\["archer",\s*"mage",\s*"guard"\]\.includes\(\w+\)\s*\?\s*"\.png"\s*:\s*"\.webp"\)/g;let found=0;
 for(const d of ['/js','/css','/game'])for(const e of fs.readdirSync(O+d)){const f=O+d+'/'+e,a=fs.readFileSync(f,'utf8'),b=a.replace(names,'$1.webp').replace(choice,()=>{found++;return '".webp"'});if(a!==b)fs.writeFileSync(f,b)}
 if(!found)throw Error('battle portraits are chosen another way now');
}

// ---- Packs ----
// Preserve the original WebP bytes, including all 25 full-size loading
// paintings. Use the same byte offsets as audio instead of encoding contact
// sheets and then re-encoding each picture on the player's device.
// CSS and static markup still need separate files.
// Style sheets nothing here asks for stay home, and so does their artwork.
{const all=[];const look=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory())look(f);else if(/\.(js|html|css)$/.test(f))all.push([f,fs.readFileSync(f,'utf8')])}};look(O);
 for(const f of fs.readdirSync(O+'/css'))if(!/^(lantern|varda|siege)__/.test(f)&&!all.some(([g,s])=>!g.endsWith('/'+f)&&s.includes(f))&&!all.some(([g,s])=>/\/js\/(lantern|varda)\.js$/.test(g)&&s.includes('../'+f.slice(0,-4).replaceAll('__','/')+"'")))fs.rmSync(O+'/css/'+f)}
const text=[];
const texts=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=dir+'/'+e.name;if(e.isDirectory())texts(f);else if(/\.(css|html)$/.test(f))text.push(fs.readFileSync(f,'utf8'))}};
texts(O);const named=text.join('\n'),packs={};
const shelf=(dir,group)=>{
 for(const e of fs.readdirSync(O+dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){
  const f=dir+'/'+e.name,ext=f.split('.').pop();if(!e.isFile()||!/^(webp|mp3)$/.test(ext)||named.includes(f.slice(1)))continue;
  const k=group(e.name.replace(/\.\w+$/,''));if(k)(packs['packs/'+k+'.'+(ext==='webp'?'bin':ext)]??=[]).push(f.slice(1));
 }
};
const every=(tag,n)=>{let i=0;return ()=>tag+'-'+Math.floor(i++/n)},first=n=>n.split('-')[0],weight=f=>fs.statSync(O+f).size;
shelf('/lantern/voices',n=>'voices-'+first(n));shelf('/v3/heroic/voices',n=>'heroic-'+first(n));shelf('/shrine/sound/dialogue',every('films',20));
shelf('/shrine/sound',n=>/ambient|music|theme/.test(n)||weight('/shrine/sound/'+n+'.mp3')>2e5?'':'effects');
shelf('/shrine/art/diary',every('diary',9));shelf('/v4/art/diary',every('faces',9));shelf('/v4/art/cards/diary',every('foes',9));shelf('/v4/art/thumbs',every('views',6));
// Keep all 66 battlefields and the two company views in five downloads.
shelf('/cards',every('cards',14));
// All stills share a request on devices without a 3D context.
shelf(V+'models/stills',()=>'models');
shelf('/dungeon/portraits',every('depths',24));
// Give both entry screens their own request so the selector never waits
// on unrelated floors or strongholds. Group neighbouring floors for a run.
shelf('/siege/art',()=>'battlefields');
shelf('/dungeon/arrivals',name=>name==='stairs'?name:'floors-'+Math.floor((Number(name.split('-')[1])-1)/3));
shelf('/siege/arrivals',name=>name==='sieges'?name:['swamp','forest','ship','desert','bloom'].includes(name)?'fields':'castles');
const list={};
for(const [pack,items] of Object.entries(packs)){
 let at=0;put('/'+pack,Buffer.concat(items.map(f=>fs.readFileSync(O+'/'+f))));
 list[pack]=items.map(f=>{const size=weight('/'+f),row=[f,at,size];at+=size;return row});
}
for(const items of Object.values(packs))for(const f of items)fs.rmSync(O+'/'+f);
put('/js/packs.js','window.__packs='+JSON.stringify(list)+';\n');
const bare=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true}))if(e.isDirectory())bare(dir+'/'+e.name);if(dir!==O&&!fs.readdirSync(dir).length)fs.rmdirSync(dir)};bare(O);

// Hosting checks the expanded tar, including headers and block padding.
// Count the Git revision record, .openai/ and its one-block manifest,
// dist/ and the two end markers before walking the build.
const sum={};let n=0,total=0,blocks=8;
function count(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const f=dir+'/'+e.name;
  blocks++;
  if(e.isDirectory()){count(f);continue}
  const z=fs.statSync(f).size,k=f.slice(O.length+1).split('/').slice(0,2).join('/');
  blocks+=Math.ceil(z/512);n++;total+=z;sum[k]=(sum[k]||0)+z;
 }
}
count(O);
const tarBytes=Math.ceil(blocks/20)*10240;
console.log(n+' files, '+(total/1e6).toFixed(1)+' MB');
console.log('Git archive with the static manifest: '+tarBytes+' bytes');
console.log(Object.entries(sum).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,z])=>(z/1e6).toFixed(1)+' '+k).join('\n'));
if(tarBytes>2**28)throw Error('The expanded archive exceeds 256 MiB by '+(tarBytes-2**28)+' bytes');
if(n>512)throw Error('One page may carry 512 files, this one has '+n);
if(absent.size)console.log('Not in dist:\n '+[...absent].join('\n '));
