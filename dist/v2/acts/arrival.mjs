import {campaignArt} from '../../shrine/campaign-art.mjs';
import {isWinter,isContract,winterNames} from '../../shrine/winter-index.mjs';

// Follow the painted landmarks on the northern map. A portrait crop can
// show less than a quarter of the wide warning rope and thresher plates.
const crops={
 scales:'44% 45%',furrow:'66% 51%',orchard:'63% 52%',weir:'54% 41%',
 mill:'53% 36%',letter:'50% 42%',rope:'48% 61%',thresh:'59% 46%'
};

// Start independently of the 3D imports. An unavailable painting must
// never delay the first turn or replace the game's recovery controls.
export function arrival(load,id){
 if(!isWinter(id)){
  delete load.dataset.curtain;
  return;
 }
 const contract=isContract(id);
 const diary='/shrine/art/diary/'+id+'.webp';
 const image=load.ownerDocument.createElement('img');
 image.alt='';image.className='winter-paint';
 image.fetchPriority='high';image.decoding='async';
 image.style.objectPosition=crops[id]||'center';
 load.dataset.winter=id;
 delete load.dataset.curtain;
 load.querySelector('.crossing h1').textContent=winterNames[id];
 load.querySelector('.crossing p').textContent=contract?'Act II · Tavern contract':'Act II · The Price of Bread';
 const folio=()=>{
  if(load.hidden||!image.isConnected)return;
  load.dataset.folio='';
  image.onerror=()=>image.remove();
  image.src=diary;
 };
 load.prepend(image);
 if(contract)folio();
 else{
  image.onerror=folio;
  image.src=campaignArt(id);
 }
}
