import {recruit} from '../shrine/companions.mjs';
import {markSleeves} from '../shrine/companion-weave.mjs';
import {dressIvo} from './ivo.mjs';
import {dressSela} from './sela.mjs';
import {dressBorin} from './borin.mjs';
import {dressZora} from './zora.mjs';
import {dressTovin} from './tovin.mjs';
import {dressAna} from './ana.mjs';

// Recruit IDs survive job and roster changes. Use the rig ID for animation
// and tailoring, including a veteran carried forward to a later act.
const kits={archer:dressIvo,mage:dressSela,smith:dressBorin,scout:dressZora,guard:dressTovin,healer:dressAna};
const roles={ivo:'archer',sela:'mage'};
export function createCompanion(id,art){
 const role=Object.hasOwn(roles,id)?roles[id]:id;
 const unit=recruit(role,art);
 if(Object.hasOwn(kits,role))kits[role](unit,art);
 markSleeves(unit);
 if(role==='archer'||role==='mage')unit.root.scale.setScalar(role==='archer'?.985:.975);
 return unit;
}
