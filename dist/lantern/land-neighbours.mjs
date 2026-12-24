// Warm coats and a pale headcloth distinguish the people waiting for help
// from the armored fighters. The tools are visible in a close inspection.
// They share the company's grown proportions: long legs under a small head.
import {WOOD,CLOTH,LEATHER,METAL,GLOW,BROCADE,SKIN,ink,gold,gilt,brass,tint} from '../shrine/forge.mjs';
import {strut} from '../shrine/road-craft.mjs';
import {carvedFace} from '../shrine/miniatures.mjs';
import {Rounded} from '../v3/settlements/rounded.mjs';

export function neighbour(m,p,angle,size,coat,scarf,smith=false){
 const t=new Rounded(),skin='c27f57',shadow=tint(coat,.53),boot='502b24';
 for(const s of [-1,1]){
  t.rod([s*.064,.46,0],[s*.064,.21,.008],.05,.036,ink,CLOTH,7);
  t.lathe([s*.066,0,.008],[[0,.043],[.032,.051],[.06,.034],[.17,.045],[.22,.041],[.232,.047]],
   i=>i<1?ink:i===4?brass:boot,LEATHER,7);
  t.oval([s*.067,.03,.045],[.044,.032,.072],boot,LEATHER,8,3);
 }
 // The coat falls to the knee and is belted at a natural waist.
 t.lathe([0,0,0],[[.24,.15,.11],[.262,.146,.108],[.47,.094,.078],[.502,.1,.083],
  [.66,.137,.092],[.712,.14,.082],[.748,.062,.056]],
  (i,j)=>i===0?gold:i===2?brass:j%4<2?coat:tint(coat,.86),BROCADE,10);
 t.quad([-.075,.47,.082],[.058,.47,.088],[.092,.262,.115],[-.113,.262,.113],smith?'c8aa75':shadow,BROCADE);
 t.rod([0,.73,0],[0,.79,.004],.037,.033,skin,SKIN,7);
 // Headcloth behind the face, with its folds resting on the shoulders.
 t.oval([0,.853,-.02],[.086,.102,.077],scarf,CLOTH,10,6);
 t.oval([0,.858,-.002],[.073,.092,.064],shadow,CLOTH,10,6);
 carvedFace(t,[0,.848,.022],[.061,.075,.058],skin,'4a2519');
 t.lathe([0,.885,-.004],[[0,.084,.09],[.03,.087,.09],[.068,.055,.061,0,-.02],[.082,.014,.018,0,-.036]],
  i=>i?scarf:gilt,BROCADE,10);
 t.tube([[-.066,.882,.036],[-.084,.79,.046],[0,.724,.076],[.076,.762,.054],[.078,.884,.032]],
  [.021,.032,.04,.035,.018],scarf,BROCADE,7);
 for(const s of [-1,1]){
  const shoulder=[s*.125,.69,0],elbow=[s*.172,.55,smith?.05:.035];
  const hand=smith?[s*.135,s>0?.74:.455,.15]:[s*.04,.555,.165];
  t.tube([shoulder,elbow],[.044,.035],coat,BROCADE,8);
  t.tube([elbow,hand],[.035,.025],coat,BROCADE,8);
  t.oval(elbow,[.035,.035,.035],coat,BROCADE,8,4);
  t.oval(hand,[.027,.032,.027],skin,SKIN,8,4);
 }
 if(smith){
  strut(t,[.118,.62,.14],[.19,1.04,.165],.017,'67391e',WOOD);
  t.box([.18,1.008,.167],[.17,.07,.072],ink,METAL);
  t.box([.105,1.01,.167],[.04,.082,.082],gilt,METAL);
 }else{
  t.lathe([0,.42,.19],[[0,.058],[.064,.054],[.094,.026]],i=>i?brass:'ffbb60',GLOW,8);
  t.rod([0,.404,.19],[0,.424,.19],.064,.055,gold,METAL,8);
  strut(t,[0,.51,.19],[0,.56,.165],.006,brass,METAL);
 }
 m.stamp(t,p,angle,size);
}
