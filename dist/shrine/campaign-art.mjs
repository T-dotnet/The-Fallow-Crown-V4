// Public builds split the high-density paintings and the game between the
// existing media and game sites. Offline builds keep every image in dist.
const game='fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site';
const hosted=new URL(import.meta.url).hostname===game;
const media='https://fallow-crown-cinema.lagpostadi.chatgpt.site/atlas/';
export function campaignArt(key,base){
 const name='atlas-'+key+'.webp';
 if(base?new URL(base).hostname===game:hosted)return media+name;
 if(base)return new URL('../shrine/art/'+name,base).href;
 return '/shrine/art/'+name;
}
