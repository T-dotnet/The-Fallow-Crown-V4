// Keep the individual heads, pelts and trappings of the winter and city
// companies. Change the animal's carriage under them without moving the
// tile origin or changing the route used to time a supporting step.
import {bearPaw} from './winter.mjs';
import {direct} from '../../v2/glassfen/foes-craft.mjs';
import {zero,HORN,METAL,STEEL,blend} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {fitStride,plantedLeg} from './stride.mjs';

const profiles={
 ram:{rise:.091,stance:.173,span:.243,width:.99,depth:.99},
 ibex:{rise:.139,stance:.15,span:.264,width:.83,depth:.92},
 stag:{rise:.195,stance:.151,span:.268,width:.81,depth:.92,spread:.051},
 bear:{plantigrade:true,rise:.049,stance:.227,span:.255,width:1.59,depth:1.21,spread:.029},
 ox:{rise:.127,stance:.215,span:.258,width:1.43,depth:1.17,spread:.046},
 hound:{rise:.09,stance:.158,span:.257,width:1.035,depth:1.02},
 'glassfen-thorn':{rise:.059,stance:.196,span:.247,width:1.31,depth:1.14,spread:.037}
};
export function fitHerd(actor,family,dye,small){
 const profile=profiles[family];
 if(!profile||!dye||actor.placeLegs)return;
 const [dark,half,mid,light]=dye;
 const fine=family==='stag'||family==='ibex'||family==='ram';
 const p={coat:half,light:mid,leg:fine?half:mid,pale:light,strap:dark,metal:'daaa51'};
 if(fine)p.pale=mid;
 if(family==='bear'||family==='stag')delete p.strap;
 for(const {foot,front} of actor.legs){
  const toe=direct(foot);
  toe.name=family==='hound'||family==='bear'?'Paw':'Hoof';
  if(family==='bear')bearPaw(toe,front);
  if(fine)toe.geometry.scale(.89,1,.92);
 }
 fitStride(actor,p,small,profile);
}

function cloven(m,small){
 const n=small?10:16;
 for(const s of [-1,1]){
  m.lathe([s*.042,0,0],[[0,.038,.084,s*.005,.036],[.01,.045,.092,s*.006,.032],
   [.021,.047,.095,s*.006,.03],[.027,.046,.094,s*.006,.028],
   [.052,.044,.084,0,.016],[.078,.039,.069,-s*.007,.003],[.105,.029,.048,-s*.009,-.012]],
   j=>['2a1d32','41233a','a0643b','955032','723739','412238'][j],HORN,n,0,.73);
  m.tube([[s*.034,.073,-.04],[s*.054,.052,-.073],[s*.056,.038,-.085]],
   [.021,.016,.001],'b68646',HORN,7);
 }
 m.lathe(zero,[[.067,.057,.067],[.076,.072,.081],[.087,.074,.083],[.111,.07,.074],
  [.122,.071,.075],[.128,.066,.07],[.146,.048,.052]],
  (j,i)=>j===1||j===4?'f7bf61':blend('3d2438','72303b',i%3*.25),STEEL,n,0,.67);
 for(let i=-2;i<=2;i++)m.oval([i*.024,.097,.08-.005*i*i],[.007,.008,.006],'ffd274',METAL,6,4);
}
export function oxLegs(r){
 const small=mobileDisplay(),p={coat:'3d2a42',light:'6b4454',leg:'643945',pale:'875348',strap:'462539',metal:'d39542'};
 return [-1,1].flatMap(s=>[true,false].map(fore=>{
  const foot=r.part(r.base,'Cloven shoe',zero,m=>cloven(m,small));
  return plantedLeg(foot,p,s,fore,small,{stance:1.34,span:.98,ankle:.092,width:1.39,depth:1.14,height:.92});
 }));
}
