import {icon} from '../shrine/icons.mjs';
import {arch} from '../shrine/battle-ornaments.mjs';
import {callFor} from './honours.mjs';
import {heroicCalls} from '../v3/heroic/rewards.mjs';
import {emblem} from '../v3/heroic/choice-art.mjs';
import {colours} from './story.mjs';
import {likeness} from './companions.mjs';
export {likeness};

// Each hostile seal echoes a silhouette on the board. The broken crown and
// the firebird appear only in the centre of their respective triptychs.
const wing='M15 24Q6 24 2 5L12 11 5 10Q12 20 15 13L14 21 8 17Z';
const bird='M13 11 16 3 17 7 21 9 17 10 18 15 22 17 17 18 20 26 16 23 12 26 15 19 11 17 15 15Z';
const mirrored=path=>'<path d="'+path+'"/><path d="'+path+'" transform="translate(32 0) scale(-1 1)"/>';
const seal=inside=>'<svg viewBox="0 0 32 32" class="sigil" fill="currentColor" aria-hidden="true">'+inside+'</svg>';
const phoenix=seal(mirrored(wing)+'<path fill="#fff1bf" d="'+bird+'"/><path fill="#f8973e" d="M14 24 16 26 18 24 16 31Z"/>');
const feather=seal('<path d="M25 29Q24 20 25 13L2 3Q6 14 18 14L6 12Q9 19 18 19L10 18Q15 24 20 23L15 22Z"/>');
const wolf=seal(mirrored('M16 29 8 19 5 7 12 11 16 9V22L10 15 12 20 16 22Z')+'<path fill="#ffb870" d="M13 24H19L16 27Z"/>');
const claw='<path d="M26 3Q4 3 2 28Q10 10 25 11Z" fill="#ffe5a0"/>'+
 '<path d="M5 19Q12 6 25 7L23 10Q14 10 5 19Z" fill="#c94c23"/>'+
 '<path d="M12 28L22 7 25 9 16 30ZM23 2L30 8 24 15 17 9Z" fill="#ffc451"/>'+
 '<path d="M19 9L23 4 28 8 24 13Z" fill="#8f2233"/><circle cx="23.5" cy="8.5" r="2" fill="#fff1bf"/>';
const scythes={left:seal(claw),right:seal('<g transform="translate(32 0) scale(-1 1)">'+claw+'</g>')};
const ox=seal(mirrored('M16 12L10 13Q2 11 4 5Q-1 10 8 16L4 17 11 19 13 26 16 27V20L12 16 16 18Z')+'<path fill="#fff1bf" d="M16 7 18 13 16 16 14 13Z"/>');
const eel=seal('<path d="M11 8Q15 4 25 9L19 16Q9 9 7 16C7 21 28 11 27 22Q27 29 9 26Q29 22 15 22C-2 25 4 7 14 11Z"/><circle fill="#31142c" cx="19" cy="10" r="1.5"/>');
const signs={Hammerfall:'mallet','Rime lance':'frost','Forked arc':'lightning',Hammer:'mallet',Prism:'targets',Gore:ox,Hook:'spear',Hail:feather,Bite:wolf,Discharge:'lightning',
 'Sky lance':'armor',Arc:eel,Sunfall:phoenix,'Cinder wind':feather,Bastion:'guard',Winch:'replay',Reaper:'strike'};
const saints=new Map(heroicCalls.map(({order})=>[order,emblem(order).replace('class="hc-emblem"','class="sigil"')]));
const symbols={arts:'magic',pin:'arrow',mend:'health',use:'lantern',menu:'options',list:'quill',auto:'play',
 focus:'targets',writ:'quill',oath:'guard',dressing:'health',hammer:'mallet','rotate-left':'replay','rotate-right':'replay'};
export const glyph=id=>id==='summon'?phoenix:saints.get(id)||icon(symbols[id]||callFor(id)?.mark||id);
export function portrait(u){
 const boss=u.id==='boss'&&heroicCalls.find(c=>c.label===u.name);
 const paw=u.weapon==='Reaping arc'&&scythes[u.id];
 const sign=boss?glyph(boss.order):paw||(u.technique==='Spark'?phoenix:signs[u.weapon]||'crown');
 const face=u.side==='hero'?'<img alt="" draggable="false" src="'+likeness(u.id)+'">':
  '<span class="effigy" style="--enamel:'+colours[u.affinity]+'">'+(sign.startsWith('<')?sign:icon(sign))+'</span>';
 return '<span class="vault" data-face="'+u.id+'">'+face+arch+'</span>';
}
