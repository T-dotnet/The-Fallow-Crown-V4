import {isV4} from '../v3/routes.mjs';

// Resolve only published early-campaign plates and reels. Keep the catalogue,
// locked rows, prologue, later acts and previous editions independent of V4.
export function diaryArt(src,tier=''){
 if(!isV4()||typeof src!=='string')return src;
 const plate=src.match(/^\.?\/shrine\/art\/(?:diary\/([a-z-]+)|(cinema-[a-z-]+))\.webp$/);
 if(!plate)return src;
 return '/v4/diary/hd/'+(tier?tier+'/':'')+(plate[1]||plate[2])+'.webp';
}
