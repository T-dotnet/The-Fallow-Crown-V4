// Produce the single-document Glassfen demo from the real game. Use esbuild
// 0.25+ and sharp on NODE_PATH. Never replace the editable source checkout.
const fs=require('node:fs'),path=require('node:path');
const esbuild=require('esbuild'),sharp=require('sharp');
const dist=path.resolve(__dirname,'../dist'),source=path.join(dist,'v3/glassfen/index.html');
const read=name=>fs.readFileSync(path.join(dist,name));
const textures=['shrine/art/mara-face.webp','art/fen-warden-albedo.webp',
 'shrine/art/queen.webp','art/glassfen-storybook-materials.webp','shrine/art/visages-archer-mage.webp',
 'shrine/art/portrait-sentry.webp'];
const icons={mara:'mara.webp',ivo:'ally-archer.jpg',sela:'ally-mage.jpg',
 mire:'diary/glassfen-mire.webp',extra:'diary/glassfen-extra.webp',thorn:'diary/glassfen-thorn.webp'};
const inline=(bytes,type='image/webp')=>'data:'+type+';base64,'+bytes.toString('base64');
const moduleRoot='https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/';
function css(file){
 return read(file).toString().replace(/@import url\(['"]([^'"]+)['"]\);/g,
  (_,name)=>css(path.posix.join(path.posix.dirname(file),name)))
  .replace(/url\(\.\.\/shrine\/vendor\/(\w+\.woff2)\)/g,(_,name)=>'url('+inline(read('shrine/vendor/'+name),'font/woff2')+')');
}
async function stage(output){
 if(!output||!output.endsWith('.html')||path.resolve(output)===source)
  throw Error('Provide an output HTML path outside the source page.');
 const plates=Object.fromEntries(textures.map(file=>['/'+file,inline(read(file))]));
 // The in-scene textures above are byte-identical. Only the small rostrum
 // portraits get their own three-density thumbnail instead of a full painting.
 const faces={};
 for(const [id,file] of Object.entries(icons)){
  faces[id]=inline(await sharp(read('shrine/art/'+file)).resize(384,384,{fit:'outside',withoutEnlargement:true})
   .webp({quality:90}).toBuffer());
 }
 const modules={
  'v2/edition.mjs':"export * from '../v3/glassfen/field.mjs';",
  // The standalone scene supplies its own inlay. Keep the synchronous
  // bundle free from the campaign's asynchronous survey selection.
  'v2/glass.mjs':"export {inlay} from '../v3/glassfen/inlay.mjs';",
  'shrine/board.mjs':"export * from './glassfen-board.mjs';export const bell=false,road=null,winter=false,thresher=false,mapId='glassfen';",
  'shrine/encounter.mjs':"export * from './rules.mjs';",
  'v3/glassfen/plates.mjs':'export const plates='+JSON.stringify(plates)+',faces='+JSON.stringify(faces)+';'
 };
 const build=await esbuild.build({absWorkingDir:dist,entryPoints:['v3/glassfen/shell.mjs'],bundle:true,
  platform:'browser',format:'iife',target:'es2020',minify:true,write:false,metafile:true,
  legalComments:'inline',charset:'utf8',plugins:[{name:'single-encounter',setup(b){
   b.onLoad({filter:/\.m?js$/},args=>{
    const relative=path.relative(dist,args.path).split(path.sep).join('/');
    const contents=modules[relative]??read(relative).toString().replaceAll('import.meta.url',JSON.stringify(moduleRoot+relative));
    return {contents,loader:'js'};
   });
  }}]});
 if(build.outputFiles.length!==1||Object.values(build.metafile.outputs).some(out=>out.imports.length))
  throw Error('Glassfen must start without fetching additional code.');
 const code=build.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 const html=fs.readFileSync(source,'utf8')
  .replace(/<link rel="preload" [^>]+as="font"[^>]+>/g,'')
  .replace(/<link rel="stylesheet" href="(.+?)">/g,(_,href)=>{
   const file=path.posix.normalize('v2/'+href);
   return '<style>'+esbuild.transformSync(css(file),{loader:'css',minify:true,charset:'utf8'}).code+'</style>';
  })
  .replace(/<script id="glassfen-engine" [^>]+><\/script>/,()=>'<script id="glassfen-engine">'+code+'</script>');
 if(!html.includes(code)||/<script [^>]*src=|type="module"|<link rel="stylesheet"/.test(html))throw Error('Missing inline entry.');
 fs.writeFileSync(output+'.next',html,{flag:'wx'});
 fs.renameSync(output+'.next',output);
 console.log('Glassfen V3:',Object.keys(build.metafile.inputs).length,'modules,',textures.length,'original textures,',Buffer.byteLength(html),'bytes.');
}
if(require.main===module)stage(process.argv[2]).catch(e=>{console.error(e.message.slice(0,1000));process.exitCode=1});
module.exports={textures,stage};
