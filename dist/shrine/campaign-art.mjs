// Public builds split the high-density paintings and the game between the
// existing media and game sites. Offline builds keep every image in dist.
import {isV4} from '../v3/routes.mjs';

// Horizontal object-position for the subject of each wide painting.
// Narrow phones can display as little as a quarter of the canvas.
const paintings={
 glassfen:62,ford:59,ferry:54,archive:75,kiln:61,gate:76,bell:67,choir:72,
 scales:61,furrow:71,orchard:73,weir:61,mill:79,letter:55,rope:20,thresh:54,
 honey:60,saltroad:54,gorge:77,
 feast:67,witness:80,dye:48,cistern:75,glass:63,hospice:68,lastkey:44,
 courier:47,salvage:59,toll:62,
 quarry:71,rimeway:66,stormlift:62,firebird:76,rampart:81,seedvault:71,daybreak:68,mooring:43
};
export function chapterCrop({id,act}){
 if(id==='kiln'&&act===4)return '52% 45%';
 if(!Object.hasOwn(paintings,id))return 'center';
 // Keep the crane and the firebird's crest in frame on ultrawide screens.
 const top=id==='glassfen'?0:id==='firebird'?18:40;
 return paintings[id]+'% '+top+'%';
}
export function chapterPainting(chapter){
 return isV4()?chapterPrint(chapter):'';
}
export function chapterPrint({id,act}){
 if(!Object.hasOwn(paintings,id))return '';
 // The Kiln Steps and the Act IV village contract share a short ID.
 const name=id==='kiln'&&act===4?'broken-kiln':id;
 return '/v4/art/'+name+'.webp';
}

// Preserve the compact chapter prints for lists. The selected plate, films
// and battle arrivals use the full-size print at its original address.
const prints=new Set([...Object.keys(paintings),'broken-kiln','cover','frontispiece','valley','promise']
 .map(id=>'/v4/art/'+id+'.webp'));
export function paintingThumbnail(src){
 return prints.has(src)?src.replace('art/','art/thumbs/'):src;
}

const game='fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site';
const hosted=new URL(import.meta.url).hostname===game;
const media='https://fallow-crown-cinema.lagpostadi.chatgpt.site/atlas/';
export function campaignArt(key,base){
 const name='atlas-'+key+'.webp';
 if(base?new URL(base).hostname===game:hosted)return media+name;
 if(base)return new URL('../shrine/art/'+name,base).href;
 return '/shrine/art/'+name;
}
