// The open ground of the campaign's crossings, painted with the same brushes
// as the board. A map names the colour of its shore, its broken rock and what
// grows there. The squares and masonry keep the paint of V4.
import {rgb} from '../../../shrine/forge.mjs';
const vec=v=>'vec3('+v.map(n=>(+n).toFixed(4)).join()+')';

export function setting({light}){return '#define LAMPLIGHT '+vec(light.lamp)+'\n'}
export function stone(theme){
 const {wall,cover,shore,ground}=theme,n=v=>(+v).toFixed(3),dye=part=>vec(rgb(part.colour));
 return `
  // Banks only. Loose stones are masonry and are painted with the board.
  if(step(39.,st.x)*(1.-step(41.,st.x))*(1.-step(.5,st.y))>.5){
   float steep=1.-smoothstep(.62,.86,n.y+.18*(middle-.5));
   float grown=smoothstep(.03,.16,above+.20*(large-.5))*smoothstep(.62,.86,n.y+.12*(middle-.5))*smoothstep(${n(1-ground.cover)},${n(1.35-ground.cover)},large*.6+middle*.55);
   vec3 hue=mix(${dye(shore)},${dye(wall)},steep*.9);
   hue=mix(hue,${dye(cover)},grown);
   c=mWash(hue*(.86+.28*large),P,n,key);
   c*=1.-.25*(1.-smoothstep(.01,.12+.1*middle,above));
   if(${n(ground.heat||0)}>0.&&reflection<.5){
    // Slag still hot between the bricks of the bank.
    float net=abs(mNoise(P*4.6+1.6*mNoise(P*2.1))-.5),vein=1.-smoothstep(.010,.06,net);
    float heat=vein*smoothstep(.50,.80,large+.3*(middle-.5))*(.7+.3*sin(clockTime*1.5+P.x*3.))*${n(ground.heat||0)};
    c=mix(c,c*.4,heat);c+=mix(vec3(.85,.10,.01),vec3(1.,.62,.10),heat*heat)*heat;
   }
   relief=.5;
  }
`;}
