// node stage.cjs JOBS_DIR COMPANY_DIR PUBLIC_DIR/dressing [REGENT_JPG]
// Requires sharp. No game modules, source JPEGs or build tools ship with the page.
const {resolve,join}=require('node:path');
const {readFile,writeFile,mkdir}=require('node:fs/promises');
const sharp=require('sharp');
async function stage(){
 const [outfits,faces,out,regent]=process.argv.slice(2);
 if(!out)throw new Error('Expected JOBS_DIR COMPANY_DIR PUBLIC_DIR/dressing [REGENT_JPG]');
 if(resolve(out)===__dirname)throw new Error('Choose an export directory separate from the source.');
 const {jobs,company,views,source,miniature}=await import('./portraits.mjs');
 const files=new Map();
 for(const name of ['index.html','dressing.css','dressing.mjs','portraits.mjs']){
  files.set(name,await readFile(join(__dirname,name)));
 }
 const {renderCatalogue}=await import('./catalogue.mjs');
 files.set('guide.mjs',Buffer.from(renderCatalogue()));
 const renders=[];
 for(const item of [...jobs,...company]){
  const outfit=jobs.includes(item);
  for(const angle of outfit?['']:Object.keys(views)){
   const name=source(item,angle);
   const path=item.id==='regent'&&regent?regent:join(outfit?outfits:faces,name.replace(/webp$/,'jpg'));
   const data=await readFile(path);
   const {width,height}=await sharp(data).metadata();
   if(width<640||height<740)throw new Error('Small source portrait '+path);
   renders.push({name,data});
   if(outfit||angle==='face'){
    files.set(miniature(item),await sharp(data).resize(outfit?270:158).webp({quality:78}).toBuffer());
   }
  }
 }
 const size=()=>[...files.values()].reduce((n,bytes)=>n+bytes.length,0);
 for(const quality of [85,82,79,76]){
  for(const {name,data} of renders)files.set(name,await sharp(data).webp({quality}).toBuffer());
  if(size()<=8*1024**2){
   await mkdir(out,{recursive:true});
   for(const [name,buffer] of files)await writeFile(join(out,name),buffer);
   console.log(jobs.length+' jobs, '+company.length+' company portraits × '+Object.keys(views).length+' angles');
   console.log(files.size+' files · '+size()+' bytes · WebP quality '+quality+' · '+resolve(out));
   return;
  }
 }
 throw new Error('Portraits exceed 8 MiB at minimum quality');
}
stage().catch(error=>{console.error(error.message);process.exitCode=1});
