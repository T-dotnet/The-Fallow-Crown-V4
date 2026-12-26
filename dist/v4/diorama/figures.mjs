// The detailed company from the model study, on the board. Same characters,
// same colours: rounder forms, finer cloth and hair, and Mara's new limbs.
import {refineGeometry,refineFigure} from '../scene/refine.mjs';
import {combHair,finishFigure} from '../scene/surfaces.mjs';
import {sculptLimbs} from '../scene/sculpt.mjs';
import {DynamicDrawUsage} from '../../shrine/vendor/three.module.min.js';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {fitBeast} from './realm/beast-motion.mjs';
import {carveThornback} from './realm/thornback.mjs';

// Before the costumes are fitted.
export function sculpt(units){if(units.mara)sculptLimbs(units.mara)}
// After them.
export function detail(units,state){
 const small=mobileDisplay();
 for(const {id,side,name} of state.units){
  // A figure is detailed once: subdividing it again would only cost.
  const unit=units[id];if(!unit||unit.detailed)continue;
  unit.detailed=true;
  if(side==='enemy'&&unit.royalBoar&&name==='Thornback')carveThornback(unit,small);
  if(side==='hero'){
   combHair(unit.root);
   // Phones keep every figure at its built count; level one only smooths.
   const plain={head:1,hair:1,cloth:1,body:1,limbs:1,legs:1,hands:1,arms:1};
   if(id==='mara')refineFigure(unit,small?plain:{head:2,cloth:3,limbs:2,legs:1});
   else refineFigure(unit,small?plain:{head:2,hair:2,cloth:2,body:2,limbs:2,hands:1,arms:1});
  }else if(!small&&!unit.wolf)unit.root.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.pigment||!o.geometry.attributes.surface)return;
   // The order clock writes the arrow's pigment and the wind writes
   // cloth vertices. Both must retain their original buffer attributes.
   const old=o.geometry;
   if(o===unit.nocked||old.attributes.position.usage===DynamicDrawUsage)return;
   o.geometry=refineGeometry(old,{level:2,crease:44,range:old.drawRange});old.dispose();
  });
  finishFigure(unit,unit.wolf?'cold':side==='enemy'?'warm':'');
  if(side==='enemy'&&unit.royalBoar&&!unit.wolf&&unit.tick)fitBeast(unit,name);
 }
}
