// V3 is a second view of the same initiative campaign. Only document
// destinations change. Asset URLs, save keys and V1 links are left alone.
export function campaign3(){
 return globalThis.document?.documentElement?.dataset?.campaign==='true';
}
export function saveEdition(edition){
 if(String(edition)==='1')return 'Version 1';
 return campaign3()?'Version 3 · Shares saves with V2':'Version 2 · Shares saves with V3';
}
const destinations=/^\/(?:v2\/(?:menu|jobs|map|town|diary|acts|scene|show)\/(?:battle\.html|index\.html)?|varda\/|lantern\/|prologue\/)(?=[?#]|$)/;
export function route(href,third=campaign3()){
 if(!third||typeof href!=='string')return href;
 if(/^\/v2\/glassfen\/(?=[?#]|$)/.test(href))return href.replace('/v2/glassfen/','/v3/first/');
 if(/^\/v2\/(?=[?#]|$)/.test(href))return href.replace('/v2/','/v3/choir/');
 if(!destinations.test(href)||/[?&]v=1(?:[&#]|$)/.test(href))return href;
 return href.startsWith('/v2/')?href.replace('/v2/','/v3/'):'/v3'+href.replace(/([?&])v=2(?=[&#]|$)/,'$1v=3');
}

// For pages that need to identify the calling room in either edition.
export function campaignPath(path=globalThis.location?.pathname||''){
 return path.replace(/^\/v3\/(menu|map|jobs|town|acts|scene|diary|show)\//,'/v2/$1/');
}
