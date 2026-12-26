// Regenerate the in-game gallery cards from HUD-free views of each map.
// All 65 images share the V5 package budget with the rest of the campaign.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {records} from './battlegrounds.mjs';

const sharp=createRequire(import.meta.url)('sharp');
const [, ,frames,destination=fileURLToPath(new URL('../dist/v4/diorama/campaign/cards/',import.meta.url))]=process.argv;
if(!frames)throw Error('Pass the directory of complete game renders');
const absent=records.filter(r=>!fs.existsSync(path.join(frames,r.id+'.png')));
if(absent.length)throw Error('Missing frames for '+absent.map(r=>r.id).join(', '));

const cards=new Map();
for(const {id} of records){
 const image=sharp(path.join(frames,id+'.png'));
 const {width,height}=await image.metadata();
 if(width<864||Math.abs(width/height-1.6)>.01)throw Error('Expected a 16:10 render at least 864px wide for '+id);
 cards.set(id,await image.resize({width:864,height:540}).webp({quality:87,effort:5}).toBuffer());
}
const size=[...cards.values()].reduce((n,b)=>n+b.byteLength,0);
if(size>7350000)throw Error('Cards over the 7.35 MB art budget. Review the input resolution and compression.');
fs.mkdirSync(destination,{recursive:true});
for(const [id,data] of cards)fs.writeFileSync(path.join(destination,id+'.webp'),data);
console.log(cards.size+' campaign cards, '+(size/1e6).toFixed(2)+' MB');
