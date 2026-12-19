import {gems} from './gems-core.mjs';

// A little table cut for each stone, with a broken girdle, an off-centre
// reflection and a different intaglio for each of the four elements.
const cuts=[
 [[28,10],[72,10],[94,32],[94,69],[72,90],[28,90],[6,69],[6,32]],
 [[50,3],[77,16],[91,47],[81,77],[50,97],[19,77],[9,47],[23,16]],
 [[33,7],[67,7],[83,29],[95,67],[69,83],[50,96],[5,67],[17,29]],
 [[50,3],[73,23],[89,50],[85,76],[63,94],[37,94],[15,76],[11,50]],
 [[50,4],[82,19],[96,50],[82,81],[50,96],[18,81],[4,50],[18,19]],
 [[36,2],[64,2],[85,28],[85,68],[50,98],[15,68],[15,28],[25,15]],
 [[24,13],[76,13],[96,44],[78,66],[50,94],[22,66],[4,44],[15,27]],
 [[22,14],[78,14],[93,30],[91,58],[50,96],[9,58],[7,30],[14,22]]
];
const colors={
 earth:['083737','116856','32b678','bcff9e','ffd978'],
 ice:['082158','115098','2ca9e3','c7ffff','dcfaff'],
 storm:['2d155c','6333a6','a075ed','fac7ff','fff0a5'],
 fire:['5d0a27','ac1a28','ff4a18','ffb25d','fff1ab']
};
const seals={
 earth:'M28 61 43 38 50 50 58 39 73 61ZM40 61 50 50 57 61',
 ice:'M50 29V72M32 40L68 61M32 61 68 40M43 35 50 42 57 35M43 66 50 59 57 66',
 storm:'M54 30 35 53H50L44 73 66 46H50Z',
 fire:'M50 35C50 47 34 48 35 62Q36 74 50 73T65 59Q66 52 61 45L56 53Q57 42 50 35Z'
};
const poly=(p,c)=>'<polygon points="'+p.join(' ')+'" fill="#'+c+'"/>';
const svg=(body,view='0 0 100 100')=>'<svg aria-hidden="true" focusable="false" viewBox="'+view+'">'+body+'</svg>';
function cut(g,k){
 const p=cuts[k],c=colors[g.element],q=p.map(([x,y])=>[Math.round(x*.56+21),Math.round(y*.56+23)]);
 let body='<polygon points="'+p.join(' ')+'" fill="#'+c[1]+'" stroke="#e9b963" stroke-linejoin="round" stroke-width="5"/>';
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  body+=poly([p[i],q[i],q[j]],c[[3,2,1,0,2,1,3,2][i]])+poly([p[i],p[j],q[j]],c[[2,1,2,1,0,2,1,3][i]]);
 }
 body+=poly(q,c[1])+poly([q[6],q[7],q[0],q[1],q[2]],c[2])+
  '<path d="'+seals[g.element]+'" fill="none" stroke="#'+c[4]+'" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<path d="M29 12 31 23 43 25 31 27 29 39 27 27 15 25 27 23Z" fill="#fffad4"/>';
 return svg(body);
}
const stones=Object.fromEntries(gems.map((g,i)=>[g.id,cut(g,i)]));
export const gemArt=id=>Object.hasOwn(stones,id)?stones[id]:'';

// The glass rests in a gilt sun, with one punched leaf for each hour.
export const setting=svg('<circle cx="50" cy="50" r="40" fill="#160f20" stroke="#d68e43" stroke-width="3"/>'+
 Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+' 50 50)">'+
 '<path fill="#c97e37" d="M50 0 56 10 50 20 44 10Z"/><path fill="#ffea9d" d="M50 0V14L44 10Z"/>'+
 '<circle cx="60" cy="11" r="1.65" fill="#ffeb9c"/></g>').join('')+
 '<circle cx="50" cy="50" r="32" fill="#29131e" stroke="#ffe5a0"/><circle cx="50" cy="50" r="29" fill="none" stroke="#ab7435" stroke-dasharray="1 2"/>');
const leaf='<path fill="#cf873d" d="M107 51Q83 32 65 44T32 48Q42 37 55 36 42 33 40 27 55 22 71 33 70 19 85 14 76 31 107 51Z"/>'+
 '<path fill="#ffdd87" d="M37 46Q58 32 76 36 63 24 44 27 66 28 70 34 53 32 37 46M86 38Q71 27 84 16 78 28 86 38"/>'+
 '<path fill="none" stroke="#cb954f" d="M6 50H88Q71 39 66 47M35 46 23 40 12 49"/>'+
 '<circle cx="2" cy="50" r="2" fill="#f7d38b"/>';
export const engraving=svg(['','translate(0 100) scale(1 -1)','translate(300) scale(-1 1)','translate(300 100) scale(-1)']
 .map(t=>'<g transform="'+t+'">'+leaf+'</g>').join(''),'0 0 300 100');
export const glyph={
 weapon:svg('<path d="M75 5H94V26L39 79 22 62Z" fill="#ffdf91"/><path d="M94 5V26L39 79 30 70Z" fill="#b67231"/><path d="M11 51 49 89M31 69 9 91" stroke="#ffdf91" stroke-width="9"/>'),
 armor:svg('<path d="M11 19Q33 19 50 6 67 19 89 19V48Q89 75 50 94 11 75 11 48Z" fill="#e2a85a"/><path d="M20 27 50 16 80 27V48Q80 69 50 84 20 69 20 48Z" fill="#533331"/><path d="M50 21 63 49 50 76 37 49Z" fill="#ffde89"/>'),
 lock:svg('<path d="M28 45V32A22 22 0 0 1 72 32V45" stroke="#f8d193" stroke-width="11" fill="none"/><rect x="14" y="40" width="72" height="53" fill="#f8d193" rx="8"/><path d="M50 56V77" stroke="#503030" stroke-width="10"/>')
};
