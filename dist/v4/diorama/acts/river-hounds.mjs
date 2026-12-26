// Use the same rig and painted hound as the winter patrol. The two
// river companies keep their own regalia, fitted to the narrower saddle.
import {companies} from '../../../shrine/road-foes.mjs';
import {winterBeast} from '../../../shrine/winter-beasts.mjs';
import {gold,gilt,shift,lerp,METAL,LEATHER,FUR} from '../../../shrine/forge.mjs';
import {direct,engrave} from '../../../v2/glassfen/foes-craft.mjs';
import {paintFigure} from '../../scene/figures.mjs';

function briar(m){
 // The diary mentions a scrap of a brown ewe's fleece caught on one fork.
 const knot=[.352,.448,-.184];
 for(let i=0;i<5;i++){
  const p=shift(knot,.011*(i%3),-.014*i,.024*(i%2));
  const end=shift(p,.016,-.048,.006);
  m.tube([p,shift(p,.02,-.027,.016),end,shift(end,-.015,-.039,-.007)],
   [.014,.019,.009,.001],i%2?'d3a473':'845338',FUR,6);
 }
}
function fasten(m,p,base,tip,r){
 const edge=lerp(base,tip,.79);
 m.rod(base,tip,r,.68*r,p.dark,LEATHER,9);
 m.rod(edge,tip,.93*r,.84*r,gold,METAL,9,false);
 m.oval(tip,[.52*r,.58*r,.56*r],gilt,METAL,8,4);
}
export function riverHound(actor,id){
 if(!actor?.royalBoar||!(id==='ford'||id==='ferry'))return;
 const crest=actor.neck.getObjectByName(id+' skull'),saddle=actor.body.getObjectByName(id+' harness');
 if(!crest||!saddle||direct(actor.neck).name==='hound head')return;
 const ford=id==='ford',p=companies[id];
 winterBeast(actor,id,p);
 actor.neck.name=ford?'Briar Hound · forked antlers':'Ferry Hound · finned cheeks';
 actor.body.name=ford?'Alder mantle':'River signal lamps';
 crest.position.y=ford?-.017:.079;
 const plume=direct(actor.neck).getObjectByName('Herald plume');
 if(plume)plume.position.set(0,-.055,-.065);
 if(ford)engrave(crest,briar);
 saddle.position.y=ford?-.093:-.045;
 // Carry the old fittings into the new casting, with no extra draw.
 engrave(direct(actor.neck),m=>{
  for(const s of [-1,1]){
   if(ford)fasten(m,p,[s*.116,.108,.034],[s*.231,.232,-.027],.045);
   else fasten(m,p,[s*.12,.025,.061],[s*.186,.035,.095],.035);
  }
 });
 engrave(direct(actor.body),m=>{
  for(const s of [-1,1]){
   if(ford){
    for(let i=0;i<5;i++){
     const z=.245-i*.122;
     fasten(m,p,[s*.138,.154,z-.036],[s*.218,.218-.014*Math.abs(i-2),z],.019);
    }
   }else{
    fasten(m,p,[s*.186,.121,-.083],[s*.29,.16,-.083],.031);
    for(const z of [.111,-.192])fasten(m,p,[s*.168,.113,z],[s*.297,.175,z],.024);
    m.tube([.111,.01,-.091,-.192].map(z=>[s*.297,.175,z]),.012,gold,METAL,7);
   }
  }
 });
 paintFigure(actor.root);
}
