// V3 and V4 share the initiative campaign. Only document destinations
// change. Asset URLs, save keys, the v=3 protocol and V1 links stay intact.
export function campaign3(){
 return globalThis.document?.documentElement?.dataset?.campaign==='true';
}
export function isV4(){
 return globalThis.document?.documentElement?.dataset?.illumination==='v4';
}
// Version 4b is V4a with V5's figures. Only its pages have their own address.
export function isV4b(){
 return globalThis.document?.documentElement?.dataset?.cast==='v4b';
}
export function editionName(){
 return isV4b()?'Version 4b':'Version 4a';
}
export function illustratedRoot(){
 return !isV4()?'/v3/':isV4b()?'/v4b/':'/v4/';
}
export function saveEdition(edition){
 if(String(edition)==='1')return 'Version 1';
 if(isV4())return editionName()+' · Shares saves with V2 and V3';
 return campaign3()?'Version 3 · Shares saves with V2':'Version 2 · Shares saves with V3';
}
const destinations=/^\/(?:v2\/(?:menu|jobs|map|town|diary|acts|scene|show)\/(?:battle\.html|index\.html)?|varda\/|lantern\/|prologue\/)(?=[?#]|$)/;
export function route(href,third=campaign3()){
 if(!third||typeof href!=='string')return href;
 const root=illustratedRoot();
 if(/^\/v2\/glassfen\/(?=[?#]|$)/.test(href))return href.replace('/v2/glassfen/',root+'first/');
 if(/^\/v2\/(?=[?#]|$)/.test(href))return href.replace('/v2/',root+'choir/');
 if(!destinations.test(href)||/[?&]v=1(?:[&#]|$)/.test(href))return href;
 return href.startsWith('/v2/')?href.replace('/v2/',root):root+href.slice(1).replace(/([?&])v=2(?=[&#]|$)/,'$1v=3');
}

// For pages that need to identify the calling room in either edition.
export function campaignPath(path=globalThis.location?.pathname||''){
 return path.replace(/^\/v(?:3|4b?)\/(menu|map|jobs|town|acts|scene|diary|show)\//,'/v2/$1/');
}

// Acts I and II use the illustrated diary's own film index. The later
// books keep their local discovery rules and remember the referring act.
const fieldBooks={3:['varda','feast'],4:['lantern','quarry'],5:['lantern','rampart']};
export function fieldDiary(act,complete=false){
 if(!campaign3()||!Object.prototype.hasOwnProperty.call(fieldBooks,act))return '';
 const [area,battle]=fieldBooks[act];
 return illustratedRoot()+area+'/?v=3&screen=diary&battle='+battle+'&chronicle='+act+(complete?'&edition=complete':'');
}
export function chronicleReturn(area,query){
 if(!campaign3()||query.get('v')!=='3')return null;
 const act=query.get('chronicle');
 if(!Object.prototype.hasOwnProperty.call(fieldBooks,act)||fieldBooks[act][0]!==area)return null;
 const complete=query.get('edition')==='complete';
 return {href:illustratedRoot()+'diary/'+(complete?'?edition=complete':'')+'#act-'+act,
  params:{chronicle:act,...(complete?{edition:'complete'}:{})}};
}
