// Run with sharp available to Node. The lossless originals never ship with
// the game. Only the smaller gallery and recruitment cards are resampled.
const {readdirSync,mkdirSync,renameSync}=require('node:fs');
const {resolve,dirname}=require('node:path');
const sharp=require('sharp');
const masters=resolve(__dirname,'../art/v4/masters');
const art=resolve(__dirname,'../dist/v4/art');
const files=dir=>readdirSync(resolve(art,dir)).filter(s=>s.endsWith('.webp'));
const prints=files('thumbs').filter(file=>!['cover.webp','glassfen.webp'].includes(file));
const company='mara archer mage guard healer smith scout torch marshal'.split(' ').map(id=>id+'.webp');
const cast=files('diary').map(file=>'diary/'+file);
const others='crew-mason crew-medic crew-pilot crew-signaller portrait-sima portrait-councillor portrait-surveyor portrait-petar'
 .split(' ').map(id=>id+'.webp');
async function write(image,file,quality=93){
 const out=resolve(art,file);
 mkdirSync(dirname(out),{recursive:true});
 await image.webp({quality,smartSubsample:true,effort:5}).toFile(out+'.tmp');
 renameSync(out+'.tmp',out);
}
async function run(){
 const cardsOnly=process.argv.includes('--cards');
 const requested=process.argv.slice(2).filter(arg=>arg!=='--cards');
 const variants=['cover-detail.webp','glassfen-detail.webp'];
 const all=[...prints,...company,...cast,...others,...variants];
 if(requested.some(id=>!all.includes(id+'.webp')))throw Error('Unknown print or portrait');
 for(const file of requested.length?requested.map(id=>id+'.webp'):all){
  const image=sharp(resolve(masters,file.replace(/\.webp$/,'.png')));
  const {width:w,height:h}=await image.metadata();
  const card=company.includes(file)||cast.includes(file);
  const portrait=card||others.includes(file);
  const valid=file==='glassfen-detail.webp'?h>=1600&&h>w:
   portrait||file==='cover-detail.webp'?w===h&&w>=1200:w>=1600&&h>=900&&Math.abs(w/h-16/9)<.02;
  if(!valid)throw Error(file+' unexpected master size '+w+'×'+h);
  if(!cardsOnly)await write(image,portrait?'hd/'+file:file);
  if(card)await write(image.clone().resize(768,768),'cards/'+file,86);
  console.log(file,w,h);
 }
}
run().catch(error=>{console.error(error);process.exitCode=1});
