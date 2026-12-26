// Work only on unlinked drops. A stair, a landing and a playable
// neighbour always take precedence over a niche in the retaining wall.
import {PI,shift,GLAZE,METAL,STONE,WOOD,GLOW,gold,brass,gilt} from '../../../shrine/forge.mjs';
import {strut,stamp} from '../../../shrine/road-craft.mjs';
import {ivy,sides,cord} from './goldwork.mjs';

function crypt(m,k,r,h){
 const span=Math.min(h-.279,1.064),w=.239;
 const p=[0,-.441,.018];
 m.box([0,-.449-span*.32,0],[.56,span*.66,.047],k.ink,GLAZE);
 m.rod(shift(p,0,0,-.036),shift(p,0,0,.009),w,w,k.ink,GLAZE,12);
 m.ring(shift(p,0,0,.019),.224,.305,k.ground[0],STONE,9,'xy',0,PI);
 for(const s of sides)m.box([s*.267,-.423-span*.33,.016],[.082,span*.7,.093],k.ground[0],STONE);
 for(const x of [-.122,0,.122])strut(m,[x,-.44-span*.648,.041],[x,-.24+Math.abs(x)*-.28,.041],.019,brass);
 if(r()<.45)ivy(m,r,[r()<.5?-.33:.33,-.154,.073],h*.724);
}
function vents(m,k,r,h){
 const y=-.479,hot=r()<.41;
 m.box([0,y,.018],[.81,.511,.062],k.ink,METAL);
 for(let i=-2;i<=2;i++){
  const x=i*.135;
  m.box([x,y,.056],[.072,.298,.016],hot?i%2?'f65d16':'ff9020':'6f4034',hot?GLOW:GLAZE);
 }
 for(const d of sides){
  m.box([0,y+d*.199,.064],[.812,.064,.053],brass,METAL);
  m.box([d*.377,-.056-h*.5,.04],[.088,h-.187,.082],'4d3430',METAL);
  for(const s of sides)m.box([d*.377,y+.198*s,.102],[.046,.045,.063],gold,METAL);
 }
}
function mosaic(m,k,r,h){
 const at=(x,y,z=.049)=>[x,-.456+y,z];
 for(const s of sides){
  m.tri(at(0,.237),at(s*.237,0),at(0,-.232),k.edge[s>0?1:0],GLAZE);
  m.tube([at(0,.237),at(s*.237,0),at(0,-.232)],.021,brass,METAL,4);
  m.tri(at(0,.125,.062),at(s*.083,0,.061),at(0,-.126,.062),s>0?k.glint:k.edge[2],GLAZE);
  m.box(at(s*.373,0),[.042,.376,.062],k.ground[1],STONE);
 }
 if(h>1.167)m.rod(at(0,-.46),at(0,-.24),.006,.071,gilt,METAL,6);
}
export function terraces(name,k,r){
 const inset={crypt,foundry:vents,court:mosaic}[name];
 return {
  edge(m,P,a,h){
   stamp(m,P(0,0,.532),a,1,f=>inset(f,k,r,h));
  },
  bridge(m,p,last){
   const iron=name==='foundry',cut=name==='court';
   for(let i=-2;i<=2;i++){
    const q=shift(p,0,-.05,i*.2),tone=cut?k.edge[i%2?0:1]:iron?'583b36':r.pick(['564039','786055','6d5144']);
    m.box(q,[.964,.095,.183],tone,cut?GLAZE:iron?METAL:WOOD);
    for(const s of sides){
     m.box(shift(q,s*.373,.051),[.112,.016,.186],brass,METAL);
     m.rod(shift(q,s*.373,.058),shift(q,s*.373,.082),.027,.024,gilt,METAL,6);
    }
   }
   for(const s of sides){
    const a=shift(p,s*.459,0,-.498);
    m.box(shift(a,0,-.102,.498),[.086,.152,.999],k.ink,METAL);
    for(const z of last?[0,.996]:[0])m.lathe(shift(a,0,0,z),[[0,.044],[.26,.044],[.311,.072],[.394,.068],[.464,.018]],j=>j===2?k.glint:brass,METAL,6);
    cord(m,shift(a,0,.349),shift(a,0,.349,.996),.123,gold,.018);
   }
  }
 };
}
