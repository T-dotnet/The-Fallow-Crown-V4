// Package Version 4a or 4b as a claude.ai artifact: a folder of plain files
// served from an address the game cannot know in advance.
//
//   npm i --prefix /some/folder esbuild acorn acorn-walk magic-string sharp
//   FALLOW_BUILD_DEPS=/some/folder node tools/stage-artifact.mjs <new folder> [v4a|v4b]
//
// Pages are flattened into game/, their modules bundled into js/, and every
// other asset the game names keeps its path under dist/. See
// tools/artifact/compass.js for how addresses are mapped at run time.
import {existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync,copyFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(project,'dist');
const out=path.resolve(process.argv[2]||'');
if(!process.argv[2]||existsSync(out))throw Error('Give a new folder to build into.');
const edition=process.argv[3]||'v4a';
if(!['v4a','v4b'].includes(edition))throw Error('The edition is v4a or v4b.');
const site=edition==='v4b'?'v4b/':'v4/';
const need=createRequire(path.join(path.resolve(process.env.FALLOW_BUILD_DEPS||project),'package.json'));
const esbuild=need('esbuild'),acorn=need('acorn'),walk=need('acorn-walk'),magic=need('magic-string'),sharp=need('sharp');
const MagicString=magic.default||magic.MagicString||magic;

const pages={
 menu:'v4/menu/index.html',prologue:'v4/prologue/index.html',map:'v4/map/index.html',acts:'v4/acts/index.html',
 jobs:'v4/jobs/index.html',diary:'v4/diary/index.html',show:'v4/show/index.html',scene:'v4/scene/index.html',
 summons:'v4/summons/index.html',town:'v4/town/index.html',first:'v4/first/index.html',battle:'v4/acts/battle.html',
 company:'v4/company/index.html',stone:'v4/company/stone.html',
 choir:'v4/choir/index.html',varda:'v4/varda/index.html',lantern:'v4/lantern/index.html',glassfen:'v4/glassfen/index.html',
 dungeon:'v4/dungeon/index.html'
};

for(const room of Object.keys(pages))pages[room]=pages[room].replace('v4/',site);

const everything=[];
(function scan(folder){
 for(const entry of readdirSync(path.join(dist,folder),{withFileTypes:true})){
  const name=folder?folder+'/'+entry.name:entry.name;
  entry.isDirectory()?scan(name):everything.push(name);
 }
})('');
const files=new Set(everything);
const ASSET=/\.(webp|jpe?g|png|svg|mp3|mp4|woff2|vtt|json)$/i;
const assets=new Set(),styles=new Set(),missing=new Set(),loose=new Set();
const bare=u=>u.replace(/[?#].*$/,'');
const resolve=(url,from)=>bare(new URL(url,'http://d/'+from).pathname.slice(1));
const relative=(fromFolder,to)=>path.posix.relative('/'+fromFolder,'/'+to)||'.';
const external=u=>/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u)||u.includes('${');

function take(name){
 if(name.endsWith('.css'))styles.add(name);else assets.add(name);
}
// A reference written in markup or a stylesheet, rewritten to be relative.
function point(url,from,folder){
 if(external(url))return url;
 const name=resolve(url,from);
 if(!files.has(name)){if(ASSET.test(name)||name.endsWith('.css'))missing.add(name+' (from '+from+')');return url}
 take(name);
 // Markup and stylesheets ask the browser directly, past the larder.
 loose.add(name);
 return relative(folder,name)+url.slice(bare(url).length);
}
// A url() held in a custom property resolves against whichever stylesheet
// later uses it, at any depth, so those small pictures travel inside the value.
const MIME={svg:'image/svg+xml',webp:'image/webp',png:'image/png'};
// The large cut-outs keep their names and pixels, with 256 colours.
async function shrunk(name){
 const data=readFileSync(path.join(dist,name));
 if(!name.endsWith('.png')||data.length<=5e5)return data;
 const small=await sharp(data).png({palette:true}).toBuffer();
 return small.length<data.length*.95?small:data;
}
// A picture carried inside a page is as small as the one that travels beside it.
const prints=new Map();
for(const page of Object.values(pages))
 for(const [,u] of readFileSync(path.join(dist,page),'utf8').matchAll(/--[\w-]+\s*:[^;{}"]*?url\(\s*["']?\/([^"')]+\.png)/g))
  if(files.has(u))prints.set(u,await shrunk(u));
const carried=(text,from)=>text.replace(/(--[\w-]+\s*:[^;{}]*?)url\(\s*(["']?)\/([^"')]+\.(svg|webp|png))\2\s*\)/g,(all,before,q,u,kind)=>{
 const name=resolve('/'+u,from);
 if(!files.has(name))return all;
 return before+'url("data:'+MIME[kind]+';base64,'+(prints.get(name)||readFileSync(path.join(dist,name))).toString('base64')+'")';
});
const cssURLs=(text,from,folder)=>carried(text,from)
 .replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g,(all,q,u)=>/^data:/.test(u)?all:'url('+q+point(u,from,folder)+q+')')
 .replace(/@import\s+(["'])([^"']+)\1/g,(_,q,u)=>'@import '+q+point(u,from,folder)+q);

// Root-relative asset addresses inside code. Routes (/v4/map/, /varda/?v=2)
// are left for the compass to map.
const ROOTED=/(^|[\s"'(,=])\/((?:v[234]|shrine|lantern|varda|prologue|dungeon|siege|art|screens)\/[^\s"'()<>?#]*)/g;
const assetish=p=>ASSET.test(p)||/\.css$/.test(p)||/(^|\/)(art|portraits|sound|voices|hd|ui|cards|scans|thumbs|frames|dialogue|audio|screens)\//.test(p)&&!/\.(mjs|js|html)$/.test(p);

// What the code might ask for, as patterns. \0 stands for a computed part.
const patterns=new Map();
function note(text,from){
 if(!text||text.length>6000)return;
 for(const token of text.split(/["'`()\s,<>=;]+/)){
  const t=bare(token);
  if(!t||/^(https?|data|blob):/.test(t)||!(ASSET.test(t)||/\.css$/.test(t)))continue;
  (patterns.get(t)||patterns.set(t,new Set()).get(t)).add(from);
 }
}
const flatten=node=>node.type==='Literal'?String(node.value):
 node.type==='TemplateLiteral'?node.quasis.map(q=>q.value.cooked??'').join('\0'):
 node.type==='BinaryExpression'&&node.operator==='+'?flatten(node.left)+flatten(node.right):'\0';

function rewrite(code,from,isModule,load){
 const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:isModule?'module':'script',allowReturnOutsideFunction:true});
 const edit=new MagicString(code),imports=new Set();
 walk.full(ast,node=>{
  if(/^(Import|Export)/.test(node.type)&&node.source)imports.add(node.source);
  if(node.type==='ImportExpression')imports.add(node.source);
 });
 walk.fullAncestor(ast,(node,_,ancestors)=>{
  const parent=ancestors[ancestors.length-2];
  if(load&&node.type==='ImportExpression'&&typeof node.source.value==='string')
   edit.overwrite(node.start,node.end,load(node.source.value));
  if(node.type==='MetaProperty'&&parent?.type==='MemberExpression'&&parent.property.name==='url')
   edit.overwrite(parent.start,parent.end,'__at('+JSON.stringify(from)+')');
  if(imports.has(node))return;
  if(node.type==='BinaryExpression'&&node.operator==='+'&&parent?.type!=='BinaryExpression')note(flatten(node),from);
  if(node.type==='TemplateLiteral'){
   note(flatten(node),from);
   for(const quasi of node.quasis){
    const next=quasi.value.raw.replace(ROOTED,(m,before,p)=>assetish(p)?before+'${__root}'+p:m);
    if(next!==quasi.value.raw)edit.overwrite(quasi.start,quasi.end,next);
   }
  }
  if(node.type==='Literal'&&typeof node.value==='string'){
   note(node.value,from);
   const parts=[];let last=0;
   for(const m of node.value.matchAll(ROOTED)){
    if(!assetish(m[2]))continue;
    parts.push(JSON.stringify(node.value.slice(last,m.index+m[1].length)),'__root');
    last=m.index+m[1].length+1;
   }
   if(!parts.length)return;
   parts.push(JSON.stringify(node.value.slice(last)));
   let value='('+parts.filter(p=>p!=='""').join('+')+')';
   if(parent?.type==='Property'&&parent.key===node)value='['+value+']';
   // `return'x'` needs a space once the quote becomes a bracket.
   edit.overwrite(node.start,node.end,(/[\w$]/.test(code[node.start-1]||'')?' ':'')+value);
  }
 });
 return edit.toString();
}

const define={location:'__place','window.location':'__place','globalThis.location':'__place',
 'self.location':'__place','document.location':'__place','document.referrer':'__place.from'};

// Code edits that only the packaged copy needs.
const patches={
 // V4's sharper diary plates, at the size a leaf shows them. The 3200px
 // originals would more than double the size of the artifact.
 'shrine/diary-art.mjs':[["src.match(","src.replace(__root,'/').match("],["(tier?tier+'/':'')","(tier==='thumb'?'thumb/':'leaf/')"]],
 // Only the company screen borrows this painter here. The act themes it would
 // load for a battle are not part of this edition.
 'v4/diorama/realm/painter.mjs':[["(await import('../acts/themes.mjs')).plan","null"]]
};
function source(name){
 let code=readFileSync(path.join(dist,name),'utf8');
 for(const [find,swap] of patches[name]||[]){
  if(!code.includes(find))throw Error(name+' no longer contains '+find);
  code=code.replaceAll(find,swap);
 }
 return code;
}

mkdirSync(path.join(out,'js'),{recursive:true});
mkdirSync(path.join(out,'game'));

// ---- pages
const entries=new Map(),virtual=new Map(),classics=new Map(),swaps=new Map();
const flat=name=>name.replace(/\.(mjs|js)$/,'').replaceAll('/','__');
function classic(name){
 if(!classics.has(name))classics.set(name,flat(name)+'.js');
 return classics.get(name);
}
const bases=new Set(['']);
for(const [room,page] of Object.entries(pages)){
 let html=readFileSync(path.join(dist,page),'utf8');
 const own=page.replace(/index\.html$/,'').replace(/[^/]+\.html$/,'');
 const declared=html.match(/<base\s+href="([^"]*)"\s*\/?>/);
 const from=declared?resolve(declared[1],page):own;
 const folder=from.slice(0,from.lastIndexOf('/')+1);
 bases.add(folder);
 html=html.replace(/<base\s[^>]*>\n?/g,'').replace(/<link rel="modulepreload"[^>]*>\n?/g,'');
 // A bundle never consults an import map, so its swaps are made while building.
 html=html.replace(/<script type="importmap">([\s\S]*?)<\/script>\n?/,(_,map)=>{swaps.set(room,JSON.parse(map));return ''});

 // A page's module scripts become one bundle, so their shared modules keep
 // one state and the artifact keeps one script file per page.
 const holds=[],modules=[],lazy=new Map();
 // Plain scripts that import a module go through the page's bundle too.
 const load=spec=>{
  lazy.set(spec,resolve(spec,folder));
  const to=relative(folder,'js/'+room+'.js');
  return 'import('+JSON.stringify(to.startsWith('.')?to:'./'+to)+').then(m=>m.load['+JSON.stringify(spec)+']())';
 };
 const hold=text=>'\u0001'+(holds.push(text)-1)+'\u0001';
 html=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g,(tag,attributes,body)=>{
  const module=/type="module"/.test(attributes),src=attributes.match(/\ssrc="([^"]*)"/)?.[1];
  const rest=attributes.replace(/\s(src|type)="[^"]*"/g,'');
  if(src&&!files.has(resolve(src,folder)))throw Error('Missing script '+src+' on '+page);
  if(module){
   modules.push(src?'import '+JSON.stringify('/'+resolve(src,folder))+';':body);
   return modules.length>1?'':hold('<script'+rest+' type="module" src="../js/'+room+'.js"></script>');
  }
  if(src)return hold('<script'+rest+' src="../js/'+classic(resolve(src,folder))+'"></script>');
  if(/type=/.test(attributes))return hold(tag);
  for(const f of files)if(ASSET.test(f)&&body.includes('/'+f))loose.add(f);
  return hold('<script'+attributes+'>'+esbuild.transformSync(rewrite(body,page,false,load),{define,charset:'utf8'}).code+'</script>');
 });
 if(lazy.size)modules.push('export const load={'+[...lazy].map(([spec,name])=>JSON.stringify(spec)+':()=>import('+JSON.stringify('/'+name)+')').join()+'};');
 if(modules.length){virtual.set(room,{code:modules.join('\n'),folder});entries.set(room,'virtual:'+room)}
 html=html.replace(/<style>([\s\S]*?)<\/style>/g,(_,css)=>'<style>'+cssURLs(css,folder,folder)+'</style>');
 html=html.replace(/<(link|img|audio|video|source|image|track)\b[^>]*>/g,tag=>
  tag.replace(/\s(href|src|poster)="([^"]*)"/g,(_,key,url)=>' '+key+'="'+point(url,folder,folder)+'"'));
 // A carried picture brings double quotes, which would end the attribute.
 html=html.replace(/\sstyle="([^"]*)"/g,(_,css)=>' style="'+cssURLs(css,folder,folder).replaceAll('"','&quot;')+'"');
 html=html.replace(/\u0001(\d+)\u0001/g,(_,i)=>holds[+i]);
 const boot=['compass','packs','larder'].map(n=>'<script src="../js/'+n+'.js"></script>').join('\n');
 html=html.replace(/<meta charset="[^"]*">/i,m=>m+'\n'+boot+'\n<base href="../'+folder+'">');
 if(!html.includes('js/compass.js'))throw Error('No charset on '+page);
 // Scripts written before the base tag resolve against game/. Those after it
 // need the way back from the base folder.
 const cut=html.indexOf('<base href=');
 html=html.slice(0,cut)+html.slice(cut).replace(/(<script\b[^>]*?\ssrc=")\.\.\/js\//g,(_,a)=>a+relative(folder,'js')+'/');
 writeFileSync(path.join(out,'game',room+'.html'),html);
}

// ---- modules
const plugin=({imports={},scopes={}})=>({name:'fallow',setup(build){
 build.onResolve({filter:/.*/},args=>{
  if(args.path.startsWith('virtual:'))return {path:args.path.slice(8),namespace:'virtual'};
  const wanted=bare(args.path);
  const base=args.namespace==='virtual'?virtual.get(args.importer).folder:
   args.importer?path.relative(dist,args.importer).replaceAll(path.sep,'/'):'';
  let name=args.kind==='entry-point'?wanted:resolve(wanted,base);
  const importer=args.namespace==='virtual'?'':'/'+base;
  const scope=Object.keys(scopes).filter(s=>importer.startsWith(s)).sort((a,b)=>b.length-a.length).find(s=>scopes[s]['/'+name]);
  name=(scope?scopes[scope]['/'+name]:imports['/'+name]||'/'+name).slice(1);
  if(!files.has(name))return {errors:[{text:'Missing module '+args.path+' from '+args.importer}]};
  return {path:path.join(dist,name)};
 });
 build.onLoad({filter:/.*/,namespace:'virtual'},args=>{
  const {code,folder}=virtual.get(args.path);
  return {contents:rewrite(code,folder,true),loader:'js',resolveDir:dist};
 });
 build.onLoad({filter:/\.(mjs|js)$/},args=>{
  const name=path.relative(dist,args.path).replaceAll(path.sep,'/');
  const vendor=name.includes('/vendor/');
  return {contents:vendor?source(name):rewrite(source(name),name,true),loader:'js'};
 });
}});
// Pages that share their modules build together. Pages with another import map
// build apart, so its swaps reach no other page.
const groups=new Map();
for(const entry of entries){
 const map=swaps.get(entry[0])||{},key=JSON.stringify(map);
 (groups.get(key)||groups.set(key,{map,group:[]}).get(key)).group.push(entry);
}
for(const {group,map} of groups.values())
 await esbuild.build({
  entryPoints:group.map(([out,name])=>({out,in:name})),
  bundle:true,format:'esm',outdir:path.join(out,'js'),
  define,plugins:[plugin(map)],target:'es2022',charset:'utf8',legalComments:'inline',logLevel:'warning',
  minifyWhitespace:true,minifySyntax:true
 });
for(const [name,file] of classics)
 writeFileSync(path.join(out,'js',file),esbuild.transformSync(rewrite(source(name),name,false),{define,charset:'utf8'}).code);

// ---- assets the code names
// The gallery stays behind, and so do the full-size portraits only it opens.
// Five battle portraits are asked for as WebP, never as the PNG beside it.
const skipped=/^(v4\/(visit|gallery)\/|v4\/diary\/hd\/[^/]+$|v4\/art\/hd\/|v4\/art\/battle-portraits\/(healer|marshal|scout|smith|torch)\.png$|compare\/)/;
const candidates=everything.filter(f=>(ASSET.test(f)||f.endsWith('.css'))&&!skipped.test(f));
const folders=['','shrine/','shrine/art/','shrine/sound/','v4/art/','v4/ui/','lantern/art/','prologue/',...bases];
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const [pattern,users] of patterns){
 const computed=pattern.includes('\0'),last=pattern.slice(pattern.lastIndexOf('/')+1);
 // "\0.webp" alone says nothing about which pictures are meant.
 if(computed&&pattern.replace(/\0|\.\w+$|\.\.?\/|\//g,'').length<2)continue;
 const starts=new Set();
 if(pattern.startsWith('/'))starts.add(pattern.slice(1));
 else if(pattern.startsWith('\0/'))starts.add(pattern.slice(2));
 else for(const user of users)for(const folder of [user.slice(0,user.lastIndexOf('/')+1),...folders]){
  try{starts.add(decodeURIComponent(new URL(pattern.replaceAll('\0','__0__'),'http://d/'+folder).pathname.slice(1)).replaceAll('__0__','\0'))}catch{}
 }
 for(const start of starts){
  if(!start.includes('\0')){if(files.has(start)&&!skipped.test(start))take(start);continue}
  if(!start.includes('/')||/^\0[^/]*$/.test(last)&&!start.replace(last,'').replace(/\0|\//g,''))continue;
  const match=new RegExp('^'+start.split('\0').map(escape).join('[^/]*')+'$');
  for(const f of candidates)if(match.test(f))take(f);
 }
}
// Smaller prints of a picture are named by swapping a folder into its path.
for(const name of [...assets]){
 const m=name.match(/^(.*\/art)\/([^/]+)$/);
 if(m)for(const tier of ['thumbs','faces','detail','cards'])if(files.has(m[1]+'/'+tier+'/'+m[2]))assets.add(m[1]+'/'+tier+'/'+m[2]);
}
for(const f of candidates)if(/^v4\/(art|ui|diary\/hd\/(leaf|thumb))\//.test(f))take(f);

// Stylesheets are often named piece by piece, so the game folders' all travel.
for(const f of candidates)if(/^(shrine|lantern|varda|prologue|dungeon|siege|v2|v3|v4)\/.*\.css$/.test(f))styles.add(f);

// Recordings are named from parts too.
for(const f of candidates)if(/^(shrine\/sound|lantern\/voices|v3\/heroic\/voices|prologue)\/.*\.mp3$/.test(f))assets.add(f);

// ---- stylesheets, which may name further pictures and stylesheets
const written=new Set();
for(let more=true;more;){
 more=false;
 for(const name of [...styles]){
  if(written.has(name))continue;
  written.add(name);more=true;
  const folder=name.slice(0,name.lastIndexOf('/')+1);
  const to=path.join(out,name);mkdirSync(path.dirname(to),{recursive:true});
  writeFileSync(to,cssURLs(readFileSync(path.join(dist,name),'utf8'),name,folder));
 }
}
// Recordings the game fetches and pictures it asks for by script are joined
// into packs. The menu music, the ambience and the prologue play from their own
// addresses and stay loose, as does anything markup or a stylesheet names.
// A loading print is the first thing a battle shows, so it never waits for a
// pack to arrive.
const packable=f=>!loose.has(f)&&!/\/prints\//.test(f)&&(/\.(webp|jpg)$/.test(f)||
 /^(shrine\/sound|lantern\/voices|v3\/heroic\/voices)\/.*\.mp3$/.test(f)&&!/\/(music|ambient)\.mp3$/.test(f));
const shelves={},open=new Map();
let count=0;
// One version of an artifact holds at most 256 MiB, so the larger paintings are
// encoded again at the same size in pixels. dist/ keeps the originals.
async function bytes(name){
 if(name.endsWith('.png'))return shrunk(name);
 const data=readFileSync(path.join(dist,name));
 if(!name.endsWith('.webp')||data.length<40e3)return data;
 const small=await sharp(data,{animated:true}).webp({quality:85,effort:4}).toBuffer();
 return small.length<data.length*.95?small:data;
}
// The film players paint their posters as backgrounds in the same turn.
for(const f of assets)if(/(^|\/)cinema-[a-z-]+\.webp$/.test(f))loose.add(f);
mkdirSync(path.join(out,'packs'));
for(const name of [...assets].sort()){
 const data=await bytes(name);
 if(!packable(name)){
  const to=path.join(out,name);mkdirSync(path.dirname(to),{recursive:true});
  writeFileSync(to,data);
  continue;
 }
 // The standalone Glassfen page paints these before the larder can swap them
 // in, so they travel loose as well.
 if(/^v4\/art\/((archer|guard|healer|mage|scout|smith)|diary\/glassfen-[a-z]+)\.webp$/.test(name)){
  const to=path.join(out,name);mkdirSync(path.dirname(to),{recursive:true});
  writeFileSync(to,data);
 }
 const sound=name.endsWith('.mp3'),folder=path.posix.dirname(name);
 let pack=open.get(folder);
 if(!pack||pack.size+data.length>(sound?1.2e6:2.5e6)){
  // A pack is only ever read as bytes. Its extension just has to be served.
  pack={file:'packs/'+(sound?'sound-':'art-')+count++ +(sound?'.mp3':'.webp'),size:0,parts:[]};
  open.set(folder,pack);shelves[pack.file]=[];
 }
 shelves[pack.file].push([name,pack.size,data.length]);
 pack.size+=data.length;pack.parts.push(data);
 writeFileSync(path.join(out,pack.file),Buffer.concat(pack.parts));
}

copyFileSync(path.join(project,'tools/artifact/larder.js'),path.join(out,'js/larder.js'));
writeFileSync(path.join(out,'js/compass.js'),readFileSync(path.join(project,'tools/artifact/compass.js'),'utf8').replaceAll("'/v4/","'/"+site));
let cover=readFileSync(path.join(project,'tools/artifact/index.html'),'utf8');
if(edition==='v4b')for(const [find,swap] of [
 ['The Fallow Crown · V4a','The Fallow Crown · V4b'],
 ['This is Version 4a, the Version 4 campaign with the Version 5 interface and diorama company screen,',
  'This is Version 4b, the painted Version 4a campaign with the Version 5 character, enemy and boss models,']]){
 if(!cover.includes(find))throw Error('The cover page no longer says '+find);
 cover=cover.replace(find,swap);
}
writeFileSync(path.join(out,'index.html'),cover);
writeFileSync(path.join(out,'js/packs.js'),'window.__packs='+JSON.stringify(shelves)+';\n');

let count_=0,total=0;
(function weigh(folder){
 for(const entry of readdirSync(folder,{withFileTypes:true})){
  const at=path.join(folder,entry.name);
  if(entry.isDirectory())weigh(at);else{count_++;total+=statSync(at).size}
 }
})(out);
console.log({pages:Object.keys(pages).length,assets:assets.size,styles:written.size,files:count_,mebibytes:Math.round(total/1048576)});
if(total>=256*1048576)throw Error('Over the 256 MiB an artifact version can hold.');
if(missing.size)console.log('Missing:\n'+[...missing].join('\n'));
