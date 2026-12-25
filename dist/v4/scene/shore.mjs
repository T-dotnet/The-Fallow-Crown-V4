// Smaller pieces from the flooded banks sit loose on the painted table.
// All positions are relative to the tray, never to the combat grid.
import {Forge,GLAZE,WOOD,CLOTH,gold,gilt,rng,shift,arc,zero} from '../../shrine/forge.mjs';
import {crag,rush,lily,lantern,pillar,pennon,strut} from '../../shrine/road-craft.mjs';
import {spruce,tooth,cypress} from '../../shrine/winter-wilds.mjs';
import {cottage,cupola,doorway,hull,ripple,sack} from '../../v3/finale/craft.mjs';
import {shard,firepot} from '../../lantern/land-tools.mjs';

const slate=['293a53','465069','6e7675','596478'];
const ice=['43799d','61b0c4','94def1','cdeaff','87bcd7','58a6d9'];
const jade=['137769','29a387','78eabb','439077','236775','25939a'];
const amethyst=['762f91','b183e6','ecb5f3','9550b3','552975','864fb1'];

// The summit is the local origin for the buildings. The lower rocks
// straddle table height, so the little banks have no visible underside.
function bank(m,r,snow=false){
 crag(m,r,[0,.22,0],1.36,1.14,.34,snow?'e2edf7':r.pick(slate));
 for(let i=0;i<7;i++){
  const p=arc(zero,2.4*i,r(.47,.71),r(.045,.181));
  crag(m,r,p,r(.34,.66),r(.28,.56),.24,snow&&i%2?'c5dcf1':r.pick(slate));
 }
}
function marsh(m,r){
 bank(m,r);
 rush(m,r,[0,.211,0],.887,17);
 for(let i=0;i<5;i++)rush(m,r,arc([0,.135,0],2.4*i,.415),r(.43,.88),14,i%2===0);
 for(let i=0;i<4;i++)lily(m,r,arc([0,.019,0],.31+.319*i,r(.84,1.02)),r(.115,.23));
}
function reeds(m,r){
 marsh(m,r);
 lantern(m,[.32,.211,.026],1.16);
}
function ruin(m,r){
 marsh(m,r);
 pillar(m,r,[-.09,.2,0],1.04,.226);
 lantern(m,[-.09,1.24,0],1.24);
 pillar(m,r,[.46,.102,.183],.45,.147,undefined,true);
}
function pines(m,r){
 bank(m,r,true);
 spruce(m,r,[-.16,.2,-.12],1.681);
 spruce(m,r,[.36,.15,.081],1.04);
 spruce(m,r,[-.51,.09,.303],.771);
}
function ridge(m,r){
 bank(m,r,true);
 tooth(m,r,[-.17,.06,-.07],.51,1.67);
 tooth(m,r,[.36,.07,.218],.37,.91);
 spruce(m,r,[-.568,.087,.266],.846);
}
function hamlet(m,r){
 bank(m,r,true);
 cottage(m,[.11,.201,.12],.464,'7f2c1f','b7d7ee','f1d090');
 spruce(m,r,[-.488,.12,-.268],1.618);
}
function spire(m,r){
 bank(m,r);
 const p=[-.12,.205,.031];
 m.lathe(p,[[0,.416],[.111,.422],[.18,.362],[.991,.333],[1.073,.398]],
  j=>['5d4151','f3bc66','eed1a6','bc7432'][j],0,8);
 for(const s of [-1,1])doorway(m,shift(p,0,.175,s*.35),.316,.621,'ffb53e','ab4326');
 cupola(m,shift(p,0,1.067),.391);
 cypress(m,r,[.412,.111,-.219],1.343,.165);
 cypress(m,r,[.601,.092,.162],.836,.12);
}
function harbour(m,r){
 bank(m,r);
 pennon(m,r,[-.23,.181,-.134],1.67,-.26);
 for(const [x,z] of [[-.233,.286],[.127,.23],[.37,-.13]])sack(m,[x,.213,z],.625);
 lantern(m,[.477,.1,.29],.817);
}
function skiff(m){
 hull(m,2.17,.66,'a3291a');
 strut(m,[-.189,.29,0],[-.189,1.71,0],.031,'77391d',WOOD);
 // A lateen sail with its lower edge bellying out over the gunwale.
 const a=[-.166,1.63,0],b=[-.166,.542,0],c=[.874,.702,0],d=[.221,.814,.181];
 m.tri(a,b,d,'f1ba65',CLOTH);
 m.tri(a,d,c,'d43e1e',CLOTH);
 m.tri(b,c,d,'9a1d18',CLOTH);
 strut(m,a,c,.023,gilt);
 lantern(m,[-.648,.321,0],.811);
}
function floes(m,r){
 for(let i=0;i<8;i++){
  const p=arc(zero,i*2.4,i?r(.43,.925):0,r(.042,.108));
  crag(m,r,p,i?r(.24,.632):.932,i?r(.218,.464):.683,.166,r.pick(ice.slice(2,5)));
 }
}
function seam(m,r,colours=jade){
 bank(m,r);
 for(let i=0;i<8;i++){
  const p=arc(zero,i*2.4,i?.48:0,.121);
  shard(m,p,i?r(.39,1.21):1.752,i?.19:.343,colours,p[0]*.61,i);
 }
}
function glacier(m,r){seam(m,r,ice)}
function storm(m,r){seam(m,r,amethyst)}
function brazier(m,r){
 bank(m,r);
 m.lathe([0,.182,0],[[0,.46],[.164,.463],[.278,.311],[.644,.317],[.704,.41]],
  j=>j%2?gold:'46212c',GLAZE,8);
 firepot(m,[0,.856,0],1.07);
 for(const s of [-1,1])firepot(m,[s*.556,.137,.143],.597);
}

// Two principal silhouettes, a more distant echo, and a low foreground
// accent. A village contract can share an ID with an earlier river battle.
const shores={
 1:{
  glassfen:[ruin,reeds,spire,marsh],choir:[spire,ruin,ruin,marsh],
  ford:[marsh,harbour,marsh,marsh],ferry:[skiff,ruin,harbour,marsh],
  archive:[glacier,ruin,glacier,floes],kiln:[brazier,ruin,brazier,marsh],
  gate:[harbour,brazier,spire,marsh],bell:[ruin,spire,ruin,marsh]
 },
 2:{
  scales:[pines,hamlet,ridge,floes],furrow:[hamlet,pines,pines,floes],
  orchard:[pines,ridge,hamlet,floes],weir:[glacier,pines,ridge,floes],
  mill:[hamlet,ridge,pines,floes],letter:[harbour,pines,hamlet,floes],
  rope:[ridge,pines,spire,floes],honey:[hamlet,pines,hamlet,floes],
  saltroad:[glacier,harbour,ridge,floes],gorge:[ridge,hamlet,ridge,floes],
  thresh:[pines,spire,hamlet,floes]
 },
 3:{
  feast:[spire,skiff,harbour,reeds],witness:[harbour,spire,spire,reeds],
  dye:[skiff,harbour,skiff,reeds],cistern:[ruin,spire,ruin,marsh],
  glass:[reeds,spire,pines,marsh],hospice:[spire,ruin,harbour,reeds],
  lastkey:[spire,harbour,skiff,reeds],courier:[harbour,skiff,spire,reeds],
  salvage:[skiff,ruin,skiff,marsh],toll:[skiff,harbour,spire,reeds]
 },
 4:{
  quarry:[seam,storm,seam,seam],rimeway:[glacier,hamlet,glacier,floes],
  stormlift:[storm,harbour,storm,storm],firebird:[brazier,spire,brazier,brazier],
  kiln:[seam,brazier,seam,seam]
 },
 5:{
  mooring:[skiff,harbour,skiff,reeds],rampart:[harbour,spire,skiff,reeds],
  seedvault:[skiff,spire,harbour,marsh],daybreak:[spire,spire,harbour,reeds]
 }
};
const heroic={
 quarry:[storm,seam,ridge,storm],rimeway:[pines,glacier,ridge,floes],
 stormlift:[storm,storm,spire,storm],daybreak:[spire,brazier,spire,brazier]
};

const under={crypt:[ruin,glacier,ruin,marsh],foundry:[brazier,seam,storm,brazier],court:[spire,storm,spire,ruin],keep:[harbour,ruin,spire,reeds],
 swamp:[marsh,harbour,reeds,ruin],forest:[reeds,ruin,marsh,spire],desert:[spire,ruin,brazier,ruin],ship:[skiff,harbour,ruin,skiff],
 gate:[harbour,ruin,spire,reeds],abbey:[skiff,spire,ruin,reeds],falls:[ruin,harbour,spire,marsh],basilica:[spire,harbour,spire,reeds]};

export function outerShore(art,{act,id,theme,heroic:challenge,name,centre:[cx,cz],size:[w,d]},level){
 const motifs=theme?under[theme]:challenge?heroic[id]:shores[act][id];
 const seed=[...id].reduce((n,c)=>n*31+c.charCodeAt(0),act);
 const r=rng(seed),batch=new Forge(),shadows=[];
 // The Choir opens nearly square to the camera, with less room beside
 // its long arcades and the command rail than on the angled boards.
 const scale=(w+d)/14*(id==='choir'?.8:1);
 const sites=[
  [-w-2.29*scale,d*r(-.184,.445),1.08,r(-.93,-.36)],
  [w+2.47*scale,d*r(-.511,.247),1,r(.12,.54)],
  [-w*r(.61,.922),-d-2.71*scale,.836,r(-.21,.27)],
  [w*r(.474,.703),d+1.683*scale,.667,r(-.71,.74)]
 ];
 for(const [i,[x,z,size,yaw]] of sites.entries()){
  const p=[cx+x,level,cz+z],k=size*scale;
  const island=new Forge();
  motifs[i](island,r);
  ripple(island,[0,.016,0],1.091,.863,'c19a55');
  for(let j=0;j<7;j++){
   const q=arc(zero,r(.17,6.23),r(.961,1.279),.038);
   const radius=r(.055,.161);
   crag(island,r,q,radius,radius*1.27,.086,j%3?slate[2]:gold);
  }
  batch.stamp(island,p,motifs[i]===skiff?yaw-.37:yaw,k);
  // A broken line of scree, reeds or loose ice trails off the bank.
  // Extend along the long sides, keeping the chamfered corners open.
  if(i<2){
   const side=i?1:-1;
   for(let j=0;j<6;j++){
    const q=shift(p,r(-.46,.41)*k,0,side*k*(1.25+j*.271));
    const w=k*r(.26,.54)*(1-j*.107);
    const frozen=act===2&&!theme||id==='rimeway'||id==='archive';
    crag(batch,r,shift(q,0,w*.38),w*1.31,w,w*.5,frozen?r.pick(ice.slice(2,5)):r.pick(slate));
    if(!frozen&&act!==4&&j%2===0)rush(batch,r,shift(q,0,w*.29),w*1.32,9);
   }
  }
  shadows.push(p[0],p[2],1/k);
 }
 batch.bake(art.hidden,art.paint).name=name+' · Outer shore';
 return shadows;
}
