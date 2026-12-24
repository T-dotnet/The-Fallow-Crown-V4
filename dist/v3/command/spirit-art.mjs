import {atan2,clamp,sin,cos,smooth,mix,add,mul,arc,sub,dot} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {pulse} from '../../v2/effects-strokes.mjs';
import {spiritModel} from './spirit-models.mjs';
import {apparition,aura,bolt,spiritHue} from './spirit-light.mjs';
export {spiritHue};

const cast={fire:[.39,-.384],ice:[1.71,.082],storm:[3.15,.338]};
const angle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
const free=(stream,count)=>stream.vertices+count<=stream.mesh.geometry.attributes.position.count;
function victim(board,e,rigs,sea){
 const hit=e.hits[0];
 if(hit?.anchor)return hit.anchor;
 const q=board.cell(e.to),root=rigs[e.target]?.root?.position;
 if(!q)return;
 return [root?.x??q.x,Math.max(root?.y??q.y,sea)+.837,root?.z??q.z];
}

// These visitors do not occupy a square. Fan them along the near edge
// when a fighter stands there. Keep the centre of a shrine readable too.
function perch(spirit,list,crowd,side){
 const at=list.filter(v=>v.at===spirit.at);
 const i=at.findIndex(v=>v.id===spirit.id),many=at.length;
 if(many>1){
  if(i===2)return [0,.374,.371,.523];
  return [i===0?-.316:.316,.213,many===3?.847:.683,many===3?.616:.675];
 }
 // The near arc clears the coat as a camera turn changes shoulders.
 return [.379*side*crowd,(.462-.201*side*side)*crowd,.619+.073*crowd,.972-.184*crowd];
}

// A companion one row nearer the camera can hide an entire visitor.
// Compare the projected silhouettes at the two shoulders before placing
// a lone spirit. Ties are stable across replays and at every zoom level.
function shoulder(f,s,board,q,element,sea){
 let left=0,right=0;
 const p=[q.x,Math.max(sea,q.y)+.779,q.z];
 for(const u of s.units){
  if(!u.hp||u.safe||u.yielded||u.at===q.id)continue;
  const c=board.cell(u.at);
  if(!c)continue;
  const d=sub([c.x,Math.max(sea,c.y)+.84,c.z],p);
  const front=dot(f.eye,d);
  if(front<=.17)continue;
  const h=dot(f.y,d),x=dot(f.x,d);
  const overlap=smooth(.17,.519,front)*(1-smooth(.39,1.091,Math.abs(h)));
  left+=overlap*(1-smooth(.164,.716,Math.abs(x+.379)));
  right+=overlap*(1-smooth(.164,.716,Math.abs(x-.379)));
 }
 return element==='ice'?1-2*smooth(.104,.354,right-left):2*smooth(.104,.354,left-right)-1;
}
function crowded(s,e,q,t){
 if(['beacon','rune','bell','shrine'].includes(q.kind))return 1;
 let held=0;
 for(const u of s.units){
  if(!u.hp||u.safe||u.yielded)continue;
  const moving=e?.kind==='move'&&e.actor===u.id;
  const h=e?.hits.find(h=>h.id===u.id);
  if(u.at===q.id){
   if(moving&&e.to!==q.id)held=Math.max(held,1-smooth(.16,.71,t));
   else if(h?.dead||h?.yielded)held=Math.max(held,1-smooth(.62,.95,t));
   else return 1;
  }
  if(moving&&e.to===q.id)held=Math.max(held,smooth(.21,.82,t));
 }
 return held;
}

// At most one rig per element. A clip can be sampled directly, without
// a previous update, including on the release frame of the last attack.
export function spiritArt(art,board){
 const small=mobileDisplay()||(art.gl?.domElement?.clientWidth||globalThis.innerWidth||Infinity)<=540;
 const models=new Map();
 return (f,s,units,clip,reduce,time)=>{
  for(const model of models.values())model.root.visible=false;
  const e=clip?.event,familiar=e?.spirit;
  if(s.weatherVersion!==1||s.result||(!s.spirits?.length&&!familiar))return;
  const sea=art.u.sea.value;
  const t=reduce?+(clip?.progress>=.46):clamp(clip?.progress??1);
  const spawn=e?.order==='spiritSpawn',strike=e?.order==='spiritStrike';
  let list=s.spirits||[];
  if(familiar&&!list.some(v=>v.id===familiar.id))list=[...list,familiar];
  const yaw=atan2(f.eye[0],f.eye[2]),pitch=Math.asin(clamp(f.eye[1],-1,1));
  for(const spirit of list){
   const {element,id}=spirit,q=board.cell(spirit.at);
   if(!q||!Object.hasOwn(cast,element))continue;
   const active=id===familiar?.id,appear=spawn&&active,attack=strike&&active;
   const expire=attack&&e.expired;
   const birth=appear?smooth(.095,.6,t):1,fade=expire?smooth(.562,.929,t):0;
   if(!models.has(element))models.set(element,spiritModel(art,element,{light:small}));
   const {root,pose}=models.get(element);
   const crowd=crowded(s,e,q,t);
   const side=crowd?shoulder(f,s,board,q,element,sea):1;
   const place=perch(spirit,list,crowd,side);
   // Make room for a neighbour and close up again as it fades.
   if(!active&&familiar?.at===q.id&&(spawn||e.expired)){
    const before=perch(spirit,list.filter(v=>v.id!==familiar.id),crowd,side);
    const step=spawn?smooth(.013,.529,t):1-smooth(.592,.947,t);
    place.forEach((v,i)=>{place[i]=mix(before[i],v,step)});
   }
   const [x,z,height,scale]=place;
   const level=Math.max(q.y,sea+(s.ice?.[q.id]?.057:0));
   const foot=arc(add([q.x,level+.088,q.z],mul(f.x,x)),yaw,z);
   const [phase,turn]=cast[element],clock=reduce?1.74+phase:time+phase;
   const target=attack&&victim(board,e,units,sea);
   const ready=target?pulse(t,.005,.154,.197,.278):0;
   const jump=target?pulse(t,.168,.261,.389,.685):0;
   const orient=target?pulse(t,.009,.196,.511,.889):0;
   const face=yaw+turn+.093*sin(clock*1.429);
   const heading=target?angle(face,atan2(target[0]-foot[0],target[2]-foot[2]),orient):face;
   const bob=.044*sin(clock*2.628)*scale;
   const p=arc(foot,heading,.093*jump-.057*ready,
    (height+bob)*birth+.112*sin(birth*Math.PI)+.106*jump+.206*fade);
   const size=scale*birth*(1-fade)*(1+.076*sin(birth*Math.PI));
   root.visible=size>.009;
   root.position.set(...p);
   root.scale.setScalar(Math.max(size,.001));
   root.rotation.set(-.26*pitch+.148*ready-.239*jump,heading,.053*cos(clock*2.126)+.292*fade,'YXZ');
   pose(clock,ready,jump);
   // Respect a full procession or a long conductive chain. The solid
   // miniature survives even if no secondary light fits this frame.
   if(!free(f.ink,96)||!free(f.light,942))continue;
   const life=attack?familiar.life-Number(t>=.46):spirit.life;
   if(root.visible)aura(f,spirit,foot,p,size,life,clock,reduce,small);
   if(reduce)continue;
   if(appear||expire)apparition(f,element,foot,p,t,expire,small);
   if(target){
    const origin=arc(p,heading,.259*size,.154*size);
    bolt(f,element,origin,target,t,small);
   }
  }
 };
}
