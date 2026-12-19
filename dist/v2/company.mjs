import {soldier} from '../shrine/figures.mjs';
import {recruit} from '../shrine/companions.mjs';
import {dressIvo} from './ivo.mjs';
import {dressSela} from './sela.mjs';

export function company(art){
 const mara=soldier('mara',art);
 const ivo=dressIvo(recruit('archer',art),art);
 const sela=dressSela(recruit('mage',art),art);
 mara.root.scale.setScalar(1);
 ivo.root.scale.setScalar(.985);
 sela.root.scale.setScalar(.975);
 return {mara,ivo,sela};
}
