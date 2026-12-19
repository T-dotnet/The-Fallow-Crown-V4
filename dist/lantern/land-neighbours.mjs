// Warm coats and a pale headcloth distinguish the people waiting for help
// from the armored fighters. The tools are visible in a close inspection.
import {WOOD,METAL,GLAZE,GLOW,BROCADE,SKIN,ink,gold,gilt,brass,tint} from '../shrine/forge.mjs';
import {stamp,strut} from '../shrine/road-craft.mjs';

export function neighbour(m,p,angle,size,coat,scarf,smith=false){
 stamp(m,p,angle,size,t=>{
  const skin='ba7451',shadow=tint(coat,.53);
  for(const x of [-.083,.083])t.box([x,.075,.036],[.124,.147,.218],ink);
  t.lathe([0,0,0],[[.122,.209,.136],[.157,.208,.135],[.449,.127,.107],[.482,.136,.117],
   [.681,.194,.123],[.736,.109,.091]],(i,j)=>i===0?gold:i===2?brass:j%2?coat:tint(coat,.86),BROCADE,9);
  t.quad([-.112,.476,.118],[.077,.476,.131],[.119,.17,.138],[-.151,.17,.137],smith?'c8aa75':shadow,BROCADE);
  t.oval([0,.842,.016],[.132,.175,.121],shadow,GLAZE,8,5);
  t.oval([0,.834,.069],[.101,.129,.095],skin,SKIN,8,5);
  for(const x of [-.04,.04])t.box([x,.857,.156],[.035,.013,.009],ink);
  t.rod([0,.84,.152],[0,.818,.181],.016,.013,'df9966',SKIN,5);
  t.lathe([0,.918,.01],[[-.014,.136,.134],[.034,.147,.14],[.089,.087,.098,0,-.047],[.106,.023,.031,0,-.088]],
   i=>i?scarf:gilt,BROCADE,9);
  t.tube([[-.11,.911,.064],[-.132,.761,.068],[.025,.682,.133],[.118,.725,.083],[.133,.918,.058]],
   [.035,.056,.067,.061,.03],scarf,BROCADE,6);
  for(const s of [-1,1]){
   const hand=smith?[s*.159,s>0?.818:.586,.186]:[s*.036,.57,.222];
   t.tube([[s*.146,.663,0],[s*.222,.517,.123],hand],[.069,.076,.045],coat,BROCADE,6);
   t.oval(hand,[.047,.048,.042],skin,SKIN,6,3);
  }
  if(smith){
   strut(t,[.129,.68,.18],[.209,1.058,.198],.022,'67391e',WOOD);
   t.box([.197,1.024,.201],[.213,.089,.088],ink,METAL);
   t.box([.103,1.026,.201],[.05,.101,.099],gilt,METAL);
  }else{
   t.lathe([0,.433,.25],[[0,.078],[.087,.073],[.125,.035]],i=>i?brass:'ffbb60',GLOW,6);
   t.rod([0,.414,.25],[0,.439,.25],.086,.072,gold,METAL,6);
  }
 });
}
