// Build the actual battle runtime from a clean dist tree, for distribution
// only. Avoid a chain of hundreds of imports in embedded browsers.
const fs=require('node:fs'),path=require('node:path');
const pages=[
 ['v3/first/index.html','early'],['v3/acts/battle.html','early'],['v3/choir/index.html','early'],
 ['v3/varda/index.html','city'],['v3/lantern/index.html','late'],['v3/summons/index.html','gallery']
];
const relative=(file)=>{
 const ref=path.posix.relative('v3',file);
 return ref.startsWith('.')?ref:'./'+ref;
};
const inlineEntry=[
 "export const early=()=>import('./v2/main.mjs');",
 "export const city=()=>import('./varda/main.mjs');",
 "export const late=()=>import('./lantern/main.mjs');",
 "export const gallery=()=>import('./v3/summons/gallery.mjs');"
].join('\n');

async function compile(dist){
 const esbuild=require('esbuild');
 const r=await esbuild.build({absWorkingDir:dist,stdin:{contents:inlineEntry,resolveDir:dist,sourcefile:'battles.mjs'},
  platform:'browser',format:'esm',target:'es2020',supported:{'top-level-await':true},bundle:true,
  legalComments:'inline',charset:'utf8',minify:true,write:false,metafile:true,
  plugins:[{name:'battle-surveys',setup(b){
   // Share THREE between the dioramas and the rest of the site.
   b.onResolve({filter:/\/vendor\/three\.module\.min\.js$/},()=>({path:'../shrine/vendor/three.module.min.js',external:true}));
   b.onLoad({filter:/\.mjs$/},a=>{
    const file=path.relative(dist,a.path).split(path.sep).join('/');
    const base='new URL('+JSON.stringify(relative(file))+',import.meta.url).href';
    let contents=fs.readFileSync(a.path,'utf8').replaceAll('import.meta.url',base).replaceAll('document.fonts.ready','document.fonts?.ready');
    // Editions III–V dispatch villages, the atlas and other non-combat
    // screens separately. Only the battlefield belongs in this pack.
    if(file==='varda/main.mjs')contents=contents.replace("import('./'+id+'.mjs')","import(new URL('./'+id+'.mjs',"+base+").href)");
    if(file==='lantern/main.mjs')contents=contents.replace("import('./'+moduleName+'.mjs')",
      "(moduleName==='battle'?import('./battle.mjs'):import(new URL('./'+moduleName+'.mjs',"+base+").href))");
    return {contents,loader:'js'};
   });
  }}]});
 if(r.outputFiles.length!==1)throw Error('Expected one battlefield module');
 const result=r.outputFiles[0];
 const compat=fs.readFileSync(path.join(__dirname,'battle-compat.js'),'utf8');
 const code=Buffer.from(esbuild.transformSync(compat,{minify:true,target:'es2020'}).code+result.text);
 const version=require('node:crypto').createHash('sha256').update(code).digest('hex').slice(0,14);
 return {code,modules:Object.keys(r.metafile.inputs).length,version};
}
// Keep a second way into the opening for cached pages and interrupted
// module transfers. Pack the controls, captions and score controller only.
// Fetch sets and WebGL lazily, so the illustrated player still works alone.
async function compileOpening(dist){
 const esbuild=require('esbuild');
 const r=await esbuild.build({absWorkingDir:dist,entryPoints:['prologue/player.mjs'],
  platform:'browser',format:'esm',target:'es2020',bundle:true,charset:'utf8',
  write:false,minify:true,metafile:true,legalComments:'inline',
  banner:{js:"const openingBase=new URL('/prologue/player.mjs',import.meta.url).href;"},
  define:{'import.meta.url':'openingBase'},
  plugins:[{name:'opening-sets',setup(build){
   build.onResolve({filter:/.*/},args=>{
    if(args.kind!=='dynamic-import')return;
    const file=path.relative(dist,path.resolve(args.resolveDir,args.path)).split(path.sep).join('/');
    if(file.startsWith('../')||!fs.existsSync(path.join(dist,file)))throw Error('Missing opening set '+file);
    return {path:'/'+file,external:true};
   });
  }}]});
 const [output]=Object.values(r.metafile.outputs);
 if(output.imports.some(i=>i.kind!=='dynamic-import'))throw Error('Opening still needs external startup modules');
 return r.outputFiles[0].contents;
}
function stagePage(page,kind,url){
 const load="import('"+url+"')";
 // Keep source modules as a recovery path for interruptions and old caches.
 const folder={early:'v2',city:'varda',late:'lantern'}[kind];
 const normal="import('/"+folder+"/main.mjs')";
 const start=load+".then(pack=>pack."+kind+"(),error=>{console.warn('Battle bundle unavailable',error);return "+normal+"})";
 let html=page;
 if(kind==='early'){
  html=html.replace(normal,start).replace('</head>','<link rel="modulepreload" href="'+url+'">\n</head>');
 }else if(kind==='gallery'){
  html=html.replace('<script type="module" src="gallery.mjs"></script>',
   '<script type="module">'+load+".then(pack=>pack.gallery(),()=>import('/v3/summons/gallery.mjs'))</script>");
 }else{
  const packed="params.get('screen')==='battle'"+(kind==='late'?"||params.get('heroic')==='1'":"");
  html=html.replace('<link rel="modulepreload" href="main.mjs">','')
   .replace(normal,"("+packed+"?"+start+":"+normal+")");
 }
 if(html===page||!html.includes(url))throw Error('Cannot mount '+kind);
 return html;
}
async function stage(dist,target){
 dist=fs.realpathSync(dist);
 if(path.resolve(target)===dist||path.resolve(target)===path.resolve(__dirname,'../dist'))throw Error('Supply a separate distribution folder');
 const {code,modules,version}=await compile(dist);
 const bundle='v3/campaign-play.mjs',url='/'+bundle+'?r='+encodeURIComponent(version);
 const output=(file,contents)=>{
  const out=path.join(target,file);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out+'.new',contents);fs.renameSync(out+'.new',out);
 };
 output(bundle,code);
 output('v3/prologue/player.mjs',await compileOpening(dist));
 await require('./stage-book.cjs').stageBook(dist,output);
 for(const [file,kind] of pages)output(file,stagePage(fs.readFileSync(path.join(dist,file),'utf8'),kind,url));
 console.log('Campaign field',modules,'modules',code.length,'bytes',url);
}
if(require.main===module)stage(process.argv[2],process.argv[3]).catch(e=>{console.error(e.message.slice(0,1000));process.exitCode=1});
module.exports={compile,compileOpening,stagePage,stage,pages};
