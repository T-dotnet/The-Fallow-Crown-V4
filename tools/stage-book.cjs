// Fold static dependencies of the title, atlas and films into a single
// cacheable module. Leave 3D sets and field notes lazy. Each entry starts
// on demand, and its original source remains a fallback on a failed transfer.
const fs=require('node:fs'),path=require('node:path');
const entries={
 menu:'menu/menu.mjs',scene:'scene/player.mjs',acts:'acts/atlas.mjs',
 map:'map/map.mjs',diary:'diary/book.mjs'
};
function bookPage(html,section,url){
 const file='/v2/'+entries[section];
 const source=html.match(/<script type="module" src="([^"]+)"><\/script>/);
 if(!source||!file.endsWith(source[1].split('?')[0]))throw Error('Unexpected script on '+section);
 const query=source[1].includes('?')?'?'+source[1].split('?')[1]:'';
 const entry="<script type=\"module\">import('"+url+"').then(book=>book."+section+"(),()=>import('"+file+query+"'))</script>";
 return html.replace(source[0],entry).replace('</head>','<link rel="modulepreload" href="'+url+'">\n</head>');
}
async function compileBook(dist){
 const esbuild=require('esbuild');
 const entry=Object.entries(entries).map(([name,file])=>"export const "+name+"=()=>import('./v2/"+file+"');").join('\n');
 const r=await esbuild.build({absWorkingDir:dist,stdin:{contents:entry,resolveDir:dist,sourcefile:'book-entry.mjs'},
  platform:'browser',format:'esm',target:'es2020',bundle:true,charset:'utf8',
  write:false,minify:true,metafile:true,legalComments:'inline',
  plugins:[{name:'book-assets',setup(build){
   build.onResolve({filter:/.*/},args=>{
    if(args.kind!=='dynamic-import'||args.importer.endsWith('book-entry.mjs'))return;
    const file=path.relative(dist,path.resolve(args.resolveDir,args.path)).split(path.sep).join('/');
    if(file.startsWith('../')||!fs.existsSync(path.join(dist,file)))throw Error('Missing book asset '+file);
    return {path:'/'+file,external:true};
   });
   build.onLoad({filter:/\.mjs$/},args=>{
    const file=path.relative(dist,args.path).split(path.sep).join('/');
    const base='new URL('+JSON.stringify('/'+file)+',import.meta.url).href';
    const contents=fs.readFileSync(args.path,'utf8').replaceAll('import.meta.url',base);
    return {contents,loader:'js'};
   });
  }}]});
 const [output]=Object.values(r.metafile.outputs);
 if(output.imports.some(i=>i.kind!=='dynamic-import'))throw Error('Book needs external startup scripts');
 const compat=fs.readFileSync(path.join(__dirname,'battle-compat.js'),'utf8');
 const code=Buffer.from(esbuild.transformSync(compat,{minify:true,target:'es2020'}).code+r.outputFiles[0].text);
 const version=require('node:crypto').createHash('sha256').update(code).digest('hex').slice(0,14);
 return {code,version,modules:Object.keys(r.metafile.inputs).length};
}
async function stageBook(dist,output){
 const {code,version,modules}=await compileBook(dist);
 const file='v3/campaign-book.mjs',url='/'+file+'?r='+version;
 output(file,code);
 for(const edition of ['v2','v3'])for(const section of Object.keys(entries)){
  const page=edition+'/'+section+'/index.html';
  output(page,bookPage(fs.readFileSync(path.join(dist,page),'utf8'),section,url));
 }
 output('v3/index.html',bookPage(fs.readFileSync(path.join(dist,'v3/index.html'),'utf8'),'menu',url));
 console.log('Campaign book',modules,'modules',code.length,'bytes',url);
}
module.exports={stageBook,bookPage,compileBook,entries};
