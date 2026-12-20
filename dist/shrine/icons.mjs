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
const {sword}=kit;
const shield = f('M16 1.4Q21 5.2 28 6.4L27.2 15.3Q26.2 23.7 16 30.6Q5.8 23.7 4.8 15.3L4 6.4Q11 5.2 16 1.4Z') +
 f('M16 3.9Q21.2 7.4 25.8 8L25.3 15Q24.3 22 16 28Q7.7 22 6.7 15L6.2 8Q11.4 7 16 3.9Z',ink) +
 f('M16 5.1Q12 7.8 7.8 8.8L8.3 14.9Q9 21.1 16 26Z',brass,.24);
const lunge = f('M1.2 16.3 8.4 14.8 7.6 10.4 10.2 11.2 11.5 14.3 23.9 13.1 31.7 15.7 23.5 18.6 11.5 17.9 9.8 21.3 7.6 22 8.4 17.9Z')+
 f('M2.3 8.5 19 6.9 17.1 9.7ZM7.9 24.7 21.7 21.4 18.4 25.4Z',brass,.9)+
 s('M12.1 16.4 23.1 15.3',1,ink)+star(26,9.3,3.3,5.1,ruby);
const vesna=ring(16,14.4,10.45,1.6)+pair(f('M1.2 12.3 5.3 16.4 6 21.7 3.6 19.7ZM1.8 23.1 7.3 20.5 14.8 26.4 13 30.4 5.4 28.1Z'))+
 f('M16 9Q22.2 9.3 22 14.7L21 18.9 16 22.8 11 18.9 10 14.7Q9.8 9.3 16 9Z',light)+
 s('M11.9 15.4 14.3 16M20.1 15.4 17.7 16',1.3,ink)+f('M9 10 7 3 13 7 16 .3 19 7 25 3 23 10Z')+
 gem(16,7.8,1.9,3,ruby)+star(16,26.8,4,5.1,jade)+pair(gem(8.7,18.3,1.3,3.6,jade));
const loaf=f('M2 20C2 4 28 3 30 19L29 24Q16 30 3 24Z')+
 s('M3 22Q16 28 29 22M8 15 11 19M13 11 17 17M19 11 23 16',2,ink)+
 s('M5 15Q6 10 14 9',1.6,light)+gem(25,20,1.3,1.8,ruby);
const tonic=f('M11 3H21V6H11ZM12 7H20V11C32 18 27 29 21 30H11C5 29 0 18 12 11Z')+
 f('M14 8H18V12C28 17 27 26 20 28H12C5 25 6 17 14 12Z',ink)+
 f('M8 19Q12 17 16 19T24 19Q24 28 16 28T8 19',ruby)+star(16,20,5,6,light)+
 s('M10 16Q12 14 14 14M12 5H20',1.4,light);
const salt=f('M2 11 10 5 17 12 23 3 30 12 27 25 17 30 6 27Z')+
 f('M4 12 10 8 15 14 10 24ZM18 14 23 6 28 13 25 23 17 27Z',ink)+
 f('M11 9 10 23 5 13ZM24 8 27 13 23 22 17 26Z',jade)+
 f('M13 2H21L16 11H21L10 26 13 15H9Z',light)+gem(26,3,2,2.8);
const balm=f('M5 17H27L25 28Q16 32 7 28ZM3 14H29V18H3Z')+
 f('M8 19H24L23 26Q16 29 9 26Z',ink)+
 f('M15 14Q5 13 4 4 13 3 15 14ZM16 12Q18 2 28 2 26 12 16 12Z',jade)+
 s('M10 9 16 15 22 8M9 16H23',1.35,light)+gem(16,23,4,3.7)+gem(16,23,1.7,1.8,jade);

const icons={
 ...commandIcons(tools),...elementIcons(tools),...travelIcons(tools),...kit,
 loaf,tonic,salt,balm,vesna,lunge,
 jump:f('M3 25.1C3 8.9 16.7-3.1 26.2 10.8L29.3 7.1 27.4 20.8 16.4 12 22 12.5C14.3 3.8 6.4 15.5 3 25.1Z')+gem(5,26.3,4,2.4)+gem(26.5,26.3,4,2.4)+s('M11 26.3H13M17.5 26.3H20',1.4),
 bash:g('translate(-1 3) scale(.83)',shield)+f('M7 12.5 14.4 16.8 7 21.1 9.6 16.8ZM23.4 8.1 29.9 16.6 23.4 25.1 24.8 16.6Z')+s('M22.4 7.8 24.9 3.7M27 10.5 30.1 8.8M22.4 25.3 24.9 29.4',1.5),
 parry:g('rotate(42 16 16) translate(1.6 1.6) scale(.9)',sword)+f('M3.6 2.5 10.2 5.4 14.8 10.6 11.1 14.4 5.4 9.4ZM20.2 18.1 25.4 22.7 28 20.6 29.2 23 23 29.2 20.6 28 22.7 25.4 18.1 20.2Z')+star(15.8,12,6.1,6.1,light)+gem(16,4.3,1.4,2),
 dodge:f('M5 26.8C10.8 20.5 11.8 16.5 19.4 13.9L15.9 12.4C11.3 15.8 6.3 14.4 1 12.6Q11 12.8 14.9 8.9L21.1 10.3C22 7.1 20.2 5.4 17 2.8Q25.7 5.4 24.8 13.5L20.3 18.9 27.8 20.1 30 26.8 25.4 23.5 16.2 22.3 15.8 19.4Z')+f('M26 13.8A2.8 2.8 0 1 0 30.8 16.8A2.8 2.8 0 1 0 26 13.8Z')+s('M1.5 17.9H9.2M1.5 22.7H5.7',1.8),
 counter:g('rotate(-45 16 16) translate(1.6 1.6) scale(.9)',sword)+f('M19.1 3Q34 7.2 27.9 19.4L24.6 16.4Q29.8 9.8 19.1 3ZM4.4 13.8Q4.1 23.7 13 24L13 19.6 21.3 25.5 13 30.8 13 27Q1.9 26 4.4 13.8Z'),
 enemy:f('M3 3 12 11 16 5 20 11 29 3 26 17 24 24 16 30 8 24 6 17Z')+f('M7.5 12 14.3 15.6V21L9 18ZM24.5 12 17.7 15.6V21L23 18ZM12.3 23 16 21.1 19.7 23 16 27Z',ink),
 charge:f('M2 5.9 12.6 12.1 16 8.1 19.4 12.1 30 5.9 24.8 19.2 20 17.9 23 23.1 16 30 9 23.1 12 17.9 7.2 19.2Z')+f('M9.5 14 14.7 15 13.6 18ZM22.5 14 17.3 15 18.4 18ZM13 23.5 16 21 19 23.5 16 26.4Z',ink),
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
