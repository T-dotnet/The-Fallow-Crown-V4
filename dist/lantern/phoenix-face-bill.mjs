import {DynamicDrawUsage} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,sub,unit,cross,lerp,shift,tint,blend,HORN,METAL,FUR} from '../shrine/forge.mjs';
import {sides,light,ink,brass} from './phoenix-gold.mjs';

// Two rails carry the section around the hook, from the broad cere
// (under the diadem) to the folded, dark tip. The lower rail turns first.
// Stations are [ridgeZ, ridgeY, shearingEdgeZ, shearingEdgeY, halfWidth].
const bill=[
 [.243,.139,.238,-.118,.186],[.369,.184,.351,-.114,.216],
 [.449,.189,.439,-.111,.214],[.537,.179,.514,-.111,.196],
 [.632,.153,.593,-.116,.172],[.723,.112,.681,-.126,.145],
 [.801,.056,.742,-.14,.117],[.866,-.013,.789,-.157,.088],
 [.911,-.091,.819,-.173,.066],[.934,-.167,.834,-.198,.048],
 [.937,-.231,.837,-.241,.033],[.924,-.286,.839,-.281,.023],
 [.898,-.331,.843,-.321,.013],[.861,-.368,.839,-.359,.006],
 [.817,-.396,.814,-.392,.0013]
];
const arch=[[-.979,.054],[-1,.207],[-.931,.464],[-.768,.717],[-.468,.922],[-.138,.996],
 [.138,.996],[.468,.922],[.768,.717],[.931,.464],[1,.207],[.979,.054],
 [.927,0],[.323,.047],[-.323,.047],[-.927,0]];
const amber=['b84a10','ee8717','ffb530','ffb340','fdac28','f8ab28','eda224',
 'de8520','bb5d1a','854024','50242a','371626','231220','201526','100f20'];

// A burnished highlight runs over the top. Blend normals away from the
// cutting lip, keeping its edge hard and the underside in warm shadow.
function loft(m,sections,shade,lip,closed=true){
 const normals=sections.map((row,i)=>row.map((p,j)=>{
  const u=sub(sections[Math.min(i+1,sections.length-1)][j],sections[Math.max(i-1,0)][j]);
  const v=sub(row[Math.min(lip,j+1)],row[Math.max(0,j-1)]);
  return unit(cross(u,v));
 }));
 for(let i=1;i<sections.length;i++){
  const prev=sections[i-1],row=sections[i];
  for(let j=0;j<row.length-(closed?0:1);j++){
   const k=(j+1)%row.length;
   const a=prev[j],b=row[j],c=row[k],d=prev[k];
   const face=unit(cross(sub(b,a),sub(d,a)));
   const emit=(p,h,r)=>{
    const [tone,mat]=shade(h,j);
    m.v(p,j<lip?unit(lerp(face,normals[h][r],.837)):face,tone,mat,0);
   };
   emit(a,i-1,j);emit(b,i,j);emit(c,i,k);
   emit(a,i-1,j);emit(c,i,k);emit(d,i-1,k);
  }
 }
}

export function upperBill(m){
 const rows=bill.map(([z,y,q,h,w])=>arch.map(([x,k])=>[x*w,h+(y-h)*k,q+(z-q)*k]));
 loft(m,rows,(i,j)=>{
  const c=amber[i];
  if(j===11||j===15)return [blend(c,light,i<8?.831:.297),METAL];
  if(j>11)return [ink,HORN];
  const k=Math.min(j,10-j);
  if(k===0)return [blend(c,'762114',.427),HORN];
  if(k===5)return [blend(c,light,i<9?.83:i<13?.511:.268),METAL];
  return [tint(c,[0,.818,.945,1.036,1.094][k]),HORN];
 },11);
 m.fan(rows.at(-1),ink,HORN);
 for(const s of sides){
  // Fit the nostril to the same curved loft so the lip is seated even
  // at a grazing angle. The aperture leans back toward the eye.
  const surface=(i,v,lift)=>{
   const j=Math.floor(i),f=i-j;
   const section=row=>lerp(row[s<0?1:10],row[s<0?2:9],v);
   return shift(lerp(section(rows[j]),section(rows[j+1]),f),s*lift,lift*.41,lift*.299);
  };
  const ring=(radius,height)=>Array.from({length:12},(_,i)=>{
   const a=TAU*i/12,x=radius*cos(a),y=radius*sin(a);
   return surface(3.914+.791*x,.451-.065*x+.397*y*(1-.129*x),height);
  });
  const low=ring(1.284,-.003),crest=ring(.979,.009),inner=ring(.776,.005);
  m.join(low,crest,i=>i<6?brass:light,HORN);
  m.join(crest,inner,i=>i<6?'381824':'a65613',HORN);
  m.fan(inner,ink,FUR,surface(3.914,.451,.003));
 }
}

export function lowerBill(m){
 // The hinge is set well back into the cheek. The thin edge stops
 // just short of the hook when the jaw is shut.
 const outline=[
  [0,.002,.162,.107],[.091,.014,.194,.128],[.174,.019,.198,.132],
  [.269,.019,.176,.123],[.353,.016,.157,.113],[.443,.006,.124,.091],
  [.503,-.008,.094,.067],[.55,-.022,.064,.052],[.574,-.038,.028,.026]
 ];
 const rows=outline.map(([z,y,w,h])=>Array.from({length:11},(_,j)=>{
  const t=PI*j/10;
  return [w*cos(t),y-h*sin(t),z];
 }));
 loft(m,rows,(i,j)=>{
  const k=Math.min(j,9-j);
  if(k===0)return [i<7?'ffd66c':'af5d1c',METAL];
  if(j===10)return ['481126',FUR];
  return [blend('8e2d17','ed9525',.89-.153*k),HORN];
 },10);
 m.fan(rows.at(-1),'541323',HORN);
 m.oval([0,.012,.322],[.104,.021,.163],'97152c',HORN,9,4);
 // The gape follows the cheeks in a shallow arc. Its upper edge is
 // anchored just inside the upper bill, the lower edge rides the jaw.
 const start=m.pos.length;
 const margin=(i,top)=>{
  const a=(i/12-.5)*PI,x=sin(a),z=cos(a);
  const p=top?[.198*x,.036,.201+.067*z]:[.188*x,.009,.188+.093*z];
  m.v(p,unit([.41*x,0,.42+.58*z]),top?'200e21':blend('4c1324','861c23',x*x),HORN);
 };
 for(let i=0;i<12;i++){
  margin(i,true);margin(i,false);margin(i+1,false);
  margin(i,true);margin(i+1,false);margin(i+1,true);
 }
 return start;
}

export function jawHinge(jaw,start){
 const p=jaw.geometry.attributes.position,rest=p.array.slice(start);
 p.setUsage(DynamicDrawUsage);
 const roof=[1,10,16];
 return angle=>{
  if(jaw.rotation.x===angle)return;
  jaw.rotation.x=angle;
  const s=sin(angle),c=cos(angle);
  for(let j=0;j<rest.length;j+=18)for(const k of roof){
   const y=rest[j+k],z=rest[j+k+1];
   p.array[start+j+k]=y*c+z*s;
   p.array[start+j+k+1]=z*c-y*s;
  }
  p.clearUpdateRanges();p.addUpdateRange(start,rest.length);p.needsUpdate=true;
 };
}
