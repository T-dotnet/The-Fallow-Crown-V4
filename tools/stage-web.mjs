// Put the packaged Versions 4a, 4b and 5 side by side as installable web apps,
// for any static host. Each gets its own icon, manifest and offline copy.
//
//   node tools/stage-artifact.mjs <v4a build>        (on main)
//   node tools/stage-artifact.mjs <v4b build> v4b    (on main)
//   node tools/stage-diorama.mjs <v5 build>          (on the v5 branch)
//   FALLOW_BUILD_DEPS=/folder/with/sharp \
//    node tools/stage-web.mjs <new folder> <v4a build> <v4b build> <v5 build>
import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [out,v4a,v4b,v5]=process.argv.slice(2).map(p=>path.resolve(p));
if(!v5)throw Error('Give a new folder, the V4a build, the V4b build and the V5 build.');
if(existsSync(out))throw Error('Give a new folder to build into.');
for(const build of [v4a,v4b,v5])if(!existsSync(path.join(build,'index.html')))throw Error('No packaged game in '+build);
const need=createRequire(path.join(path.resolve(process.env.FALLOW_BUILD_DEPS||project),'package.json'));
const sharp=need('sharp');

const editions={
 v4a:{build:v4a,name:'The Fallow Crown · V4a',short:'Crown V4a',art:'v4/art/cover-detail.webp',scale:1},
 v4b:{build:v4b,name:'The Fallow Crown · V4b',short:'Crown V4b',art:'v4/art/firebird.webp',scale:1,fit:'cover'},
 // The seraph is a cut-out, so it sits inside the area every icon shape keeps.
 v5:{build:v5,name:'The Fallow Crown · V5',short:'Crown V5',art:'v4/diorama/realm/art/seraph.webp',scale:.76}
};
const ground='#101320';

function list(folder,under=''){
 return readdirSync(path.join(folder,under),{withFileTypes:true}).flatMap(entry=>{
  const name=under?under+'/'+entry.name:entry.name;
  return entry.isDirectory()?list(folder,name):[name];
 }).sort();
}

async function icon(art,scale,size,fit='contain'){
 const inner=Math.round(size*scale);
 const picture=await sharp(art).resize(inner,inner,{fit,background:'#0000'}).png().toBuffer();
 return sharp({create:{width:size,height:size,channels:4,background:ground}})
  .composite([{input:picture}]).flatten({background:ground}).png().toBuffer();
}

mkdirSync(out,{recursive:true});
for(const [app,{build,name,short,art,scale,fit}] of Object.entries(editions)){
 const at=path.join(out,app);
 cpSync(build,at,{recursive:true});
 // A build keeps most paintings inside packs. dist/ still has them whole.
 const picture=[at,path.join(project,'dist')].map(folder=>path.join(folder,art)).find(existsSync);
 for(const size of [180,192,512])writeFileSync(path.join(at,'icon-'+size+'.png'),await icon(picture,scale,size,fit));
 writeFileSync(path.join(at,'manifest.webmanifest'),JSON.stringify({
  name,short_name:short,id:'./',start_url:'./',scope:'./',display:'standalone',
  background_color:ground,theme_color:ground,
  icons:[192,512].map(size=>({src:'icon-'+size+'.png',sizes:size+'x'+size,type:'image/png',purpose:'any maskable'}))
 },null,1));

 const page=path.join(at,'index.html'),html=readFileSync(page,'utf8');
 if(!html.includes('</head>'))throw Error(app+' opens its page another way now');
 writeFileSync(page,html.replace('</head>',`<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="theme-color" content="${ground}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${short}">
<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>
</head>`));

 const hash=createHash('sha256'),files=list(at).map(file=>{
  const data=readFileSync(path.join(at,file));
  hash.update(file).update('\0').update(data);
  return [file.split('/').map(encodeURIComponent).join('/'),data.length];
 });
 const stamp=hash.digest('hex').slice(0,16);
 writeFileSync(path.join(at,'files.json'),JSON.stringify({build:stamp,files}));
 writeFileSync(path.join(at,'sw.js'),readFileSync(path.join(project,'tools/web/sw.js'),'utf8')
  .replace('__APP__',app).replace('__BUILD__',stamp));
 console.log(app+': '+files.length+' files, '+Math.round(files.reduce((sum,f)=>sum+f[1],0)/1048576)+' MiB');
}
copyFileSync(path.join(project,'tools/web/index.html'),path.join(out,'index.html'));

// GitHub Pages refuses a site over 1 GB.
const total=list(out).reduce((sum,file)=>sum+statSync(path.join(out,file)).size,0);
if(total>=1e9)throw Error('The site is '+Math.round(total/1e6)+' MB, over 1 GB.');
console.log('site: '+Math.round(total/1e6)+' MB');
