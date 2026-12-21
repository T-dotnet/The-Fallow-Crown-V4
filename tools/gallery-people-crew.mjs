// Split the village's 2 x 2 portrait sheet using the positions in village.css.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
import {crew} from '../dist/lantern/economy.mjs';

const sharp=createRequire(import.meta.url)('sharp');
const root=new URL('../dist/v4/gallery/previews/',import.meta.url);
await mkdir(root,{recursive:true});
const sheet=sharp(fileURLToPath(new URL('../dist/lantern/art/crew.webp',import.meta.url)));
const metadata=await sheet.metadata();
const width=metadata.width/2,height=metadata.height/2;
for(const {id} of crew){
 const index=['mason','signaller','medic','pilot'].indexOf(id);
 if(index<0)throw Error('No portrait position for '+id);
 const left=(index%2)*width,top=Math.floor(index/2)*height;
 await sheet.clone().extract({left,top,width,height}).webp({quality:95})
  .toFile(fileURLToPath(new URL('crew-'+id+'.webp',root)));
}
