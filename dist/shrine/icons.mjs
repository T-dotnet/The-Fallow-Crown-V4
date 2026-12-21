import {summonIcons} from './summon-icons.mjs';
import {reactionIcons} from './reaction-icons.mjs';
import {provisionIcons} from './provision-icons.mjs';
import {traitIcons} from './trait-icons.mjs';
import {vardaIcons} from './varda-icons.mjs';
import {callingIcons} from './calling-icons.mjs';
import {commandIcons} from './command-icons.mjs';
import {elementIcons} from './element-icons.mjs';
import {travelIcons} from './travel-icons.mjs';
import {kitIcons} from './kit-icons.mjs';
// The same three points, incised lozenges and split halo repeat on the shrine.
// No paint-server IDs. Multiple copies can be safely mounted in the same HUD.
const brass = 'currentColor';
const ink = 'var(--sigil-ink,#15232d)';
const light = 'var(--sigil-highlight,#fff2bf)';
const ruby = 'var(--sigil-ruby,#fa7043)';
const jade = 'var(--sigil-jade,#80dec9)';
const f = (d, c=brass, opacity=1) => `<path fill="${c}" opacity="${opacity}" d="${d}"/>`;
const s = (d, width=1.6, c=brass, opacity=1) => `<path fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}" d="${d}"/>`;
const g = (transform, content) => `<g transform="${transform}">${content}</g>`;
const ring = (cx,cy,r,w=1.5,c=brass) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const gem = (x,y,w,h=w,c=brass) => f(`M${x} ${y-h}l${w} ${h} -${w} ${h} -${w} -${h}Z`,c);
const star = (x,y,a,b=a,c=brass) => g(`translate(${x} ${y}) scale(${a/10} ${b/10})`,f('M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z',c));
const petals = (n,path,offset=0) => Array.from({length:n},(_,i)=>g(`rotate(${i*360/n+offset} 16 16)`,path)).join('');
const pair = shapes => shapes+g('translate(32 0) scale(-1 1)',shapes);

const tools={f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade};
const kit=kitIcons(tools);

const icons={
 ...commandIcons(tools),...elementIcons(tools),...travelIcons(tools),...kit,
 ...reactionIcons(tools),...provisionIcons(tools),...traitIcons(tools),...vardaIcons(tools),...summonIcons(tools),
};
// Seals for the more advanced jobs borrow these same weapons and elements.
Object.assign(icons,callingIcons(icons,tools));

// The two V4 sheets are read left to right, top to bottom. Store the
// coordinates on the mount so cached sigils work across editions. Only
// V4's stylesheet uses them, leaving the inline drawing as the default.
const tiles=new Map();
for(const [sheet,names] of Object.entries({
 orders:['move','strike','arts','bag','guard','end','beacon','tide',
  'camera','forecast','tiles','details','rally','tonic','mallet','crown'],
 arts:['bash','pin','lantern','heart','ember','frost','lightning','channel',
  'salt','balm','options','auto','map','book','village','coin']
})){
 names.forEach((name,i)=>tiles.set(name,` data-miniature="${sheet}" data-cell="${i%4}-${Math.floor(i/4)}"`));
}
for(const [name,key] of Object.entries({I:'beacon',V:'crown',arrow:'pin',health:'heart',
 healthPotion:'heart',home:'village',inspect:'details',storm:'lightning'}))tiles.set(name,tiles.get(key));
export const miniatureTile=name=>tiles.get(name)||'';

// Keep identical SVG markup between a menu entry, order and report. Only
// the outer class changes when a command fills an illuminated mount.
const hasIcon=name=>Object.prototype.hasOwnProperty.call(icons,name);
export function miniature(name,cls){
 const key=hasIcon(name)?name:'info';
 // Storm is a cloud on the weather dial and a bolt in the Arts palette.
 const tile=cls==='sky-art'?'':miniatureTile(key);
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 32 32" stroke-linecap="round" stroke-linejoin="round"${tile}>${icons[key]}</svg>`;
}
const stamps=new Map();
export function icon(name){
 const key=hasIcon(name)?name:'info';
 if(!stamps.has(key))stamps.set(key,miniature(key,'sigil sigil-'+key));
 return stamps.get(key);
}
