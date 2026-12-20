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
const vesna=ring(16,14.4,10.45,1.6)+pair(f('M1.2 12.3 5.3 16.4 6 21.7 3.6 19.7ZM1.8 23.1 7.3 20.5 14.8 26.4 13 30.4 5.4 28.1Z'))+
 f('M16 9Q22.2 9.3 22 14.7L21 18.9 16 22.8 11 18.9 10 14.7Q9.8 9.3 16 9Z',light)+
 s('M11.9 15.4 14.3 16M20.1 15.4 17.7 16',1.3,ink)+f('M9 10 7 3 13 7 16 .3 19 7 25 3 23 10Z')+
 gem(16,7.8,1.9,3,ruby)+star(16,26.8,4,5.1,jade)+pair(gem(8.7,18.3,1.3,3.6,jade));

const icons={
 ...commandIcons(tools),...elementIcons(tools),...travelIcons(tools),...kit,
 ...reactionIcons(tools),...provisionIcons(tools),...traitIcons(tools),...vardaIcons(tools),vesna,
};
// Seals for the more advanced jobs borrow these same weapons and elements.
Object.assign(icons,callingIcons(icons,tools));

// Keep identical SVG markup between a menu entry, order and report. Only
// the outer class changes when a command fills an illuminated mount.
export function miniature(name,cls){
 const shape=Object.hasOwn(icons,name)?icons[name]:icons.info;
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 32 32" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
}
const stamps=new Map();
export function icon(name){
 const key=Object.hasOwn(icons,name)?name:'info';
 if(!stamps.has(key))stamps.set(key,miniature(key,'sigil sigil-'+key));
 return stamps.get(key);
}
