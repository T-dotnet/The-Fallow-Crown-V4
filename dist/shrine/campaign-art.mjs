// Public builds split the high-density paintings and the game between the
// existing media and game sites. Offline builds keep every image in dist.
const hosted=new URL(import.meta.url).hostname==='fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site';
const media='https://fallow-crown-cinema.lagpostadi.chatgpt.site/atlas/';
export function campaignArt(key){
 const name='atlas-'+key+'.webp';
 if(hosted&&key!=='glassfen'&&key!=='reedmarket')return media+name;
 return new URL('./art/'+name,import.meta.url).href;
}
