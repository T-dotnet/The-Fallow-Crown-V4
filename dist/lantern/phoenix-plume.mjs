import {PI,TAU,sin,cos,add,mul,sub,cross,unit,lerp,dot,tint,blend,FUR,GLOW,METAL,ENAMEL} from '../shrine/forge.mjs';

// A quill has two unequal webs, each rising to a folded central ridge.
// Slits in the long vanes expose the next feather instead of black paint.
const outlines=[
 [[0,.28],[.34,1],[.67,.83],[.88,.42],[1,.017]],
 [[0,.23],[.19,.74],[.34,.97],[.54,1],[.68,.87],[.72,.82],[.81,.61],[.94,.29],[1,.012]],
 [[0,.19],[.13,.59],[.27,.85],[.41,1],[.52,.98],[.553,.965],[.572,.941],[.66,.86],
  [.76,.734],[.79,.687],[.807,.643],[.875,.47],[.95,.229],[1,.012]]
].map(shape=>shape.map(([u,r])=>({u,r,curve:sin(PI*u),slope:PI*cos(PI*u)})));
const shades=[[.888,1.07,.942,.763],[1.082,.886,.736,.945]];
const faces=[1,-1];
function vane(m,p,q,j,mat){
 // Each section alternates web and spine. The two neighbouring
 // triangles share both ends of the same painted diagonal.
 const k=(j+1)%4;
 const a=p.points[j],b=p.points[k],c=q.points[k],d=q.points[j];
 const ca=(j%2?p.spine:p.web)[j],cb=(j%2?p.web:p.spine)[j];
 const cc=(j%2?q.web:q.spine)[j],cd=(j%2?q.spine:q.web)[j];
 const n=unit(cross(sub(b,a),sub(d,a)));
 m.v(a,n,ca,mat);m.v(b,n,cb,mat);m.v(c,n,cc,mat);
 m.v(a,n,ca,mat);m.v(c,n,cc,mat);m.v(d,n,cd,mat);
}

export function plume(m,a,b,w,normal,{base='8d1423',mid='eb3417',tip='ff741e',bend=[0,0,0],detail=0,
 shaft=false,eye=false,twist=0,seed=0,mat=FUR}={}){
 const shape=outlines[detail],dir=sub(b,a),hand=seed%2?1:-1;
 const shade=shades[hand>0?1:0];
 const painted=mat===FUR&&w>=.09&&globalThis.document?.documentElement?.dataset?.edition==='v3';
 const rows=shape.map(({u,r,curve,slope},i)=>{
  const axis=unit(add(dir,mul(bend,slope)));
  const ref=Math.abs(dot(axis,normal))>.999?(Math.abs(axis[1])>.91?[1,0,0]:[0,1,0]):normal;
  const x=unit(cross(axis,ref)),z=cross(x,axis);
  const across=add(mul(x,cos(twist*u)),mul(z,sin(twist*u)));
  const n=cross(across,axis),p=add(lerp(a,b,u),mul(bend,curve));
  const col=u<.52?blend(base,mid,u/.52):blend(mid,tip,(u-.52)/.48);
  const side=s=>{
   const slit=detail===2&&((i===5&&s===hand)||(i===9&&s!==hand))||detail===1&&i===5&&s===hand;
   const offset=s*r*w*(1+.119*s*hand)*(slit?.585:1);
   return add(add(p,mul(across,offset)),mul(n,s*curve*w*.066));
  };
  const left=side(-1),right=side(1);
  const front=add(p,mul(n,w*r*.223)),back=add(p,mul(n,-w*r*.169));
  // Light the fold, shade the edge tucked under its neighbour and carry
  // a short gilded chevron across the split barbs. Use the existing
  // cross sections so that the paint stays registered on a turning wing.
  let ridge=col,edge=col;
  if(painted){
   const split=detail===1?i===5:detail===2&&(i===5||i===9);
   const burnish=split?.47:.155+.048*sin(seed*3.17+i*1.34);
   ridge=blend(col,tip,burnish);
   edge=blend(col,base,split?.076:.34-.229*u);
  }
  const spine=shade.map(f=>tint(ridge,painted?f*1.075:f));
  const web=painted?shade.map(f=>tint(edge,f*(.744+.234*u))):spine;
  return {u,n,spine,web,points:[left,front,right,back]};
 });
 for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++)vane(m,rows[i-1],rows[i],j,mat);
 if(!shaft&&!eye&&!detail)return;
 // Paint the quill, oblique barbs and enamel eye onto both bent webs.
 // Use the actual cross sections, including their twist and the torn edge.
 const at=(u,v,face=1,lift=.035)=>{
  let j=1;while(j<rows.length-1&&rows[j].u<u)j++;
  const p=rows[j-1],q=rows[j],f=(u-p.u)/(q.u-p.u);
  const point=row=>add(lerp(row.points[face>0?1:3],row.points[v<0?0:2],Math.abs(v)),mul(row.n,face*w*lift));
  return lerp(point(p),point(q),f);
 };
 for(const face of detail>1?faces:[1]){
  if(shaft){
   const stop=eye?.61:detail===0?.88:.95;
   let l=at(0,-.151,face),r=at(0,.151,face);
   for(let i=1;i<rows.length;i++){
    const u=Math.min(stop,rows[i].u),v=.021+(1-u)*.063;
    const nl=at(u,-v,face),nr=at(u,v,face);
    const gold=painted?(u<.34?'bd6923':u<.73?'ffbb37':'ffe29a'):'ffc458';
    m.quad(l,r,nr,nl,shaft===true?gold:shaft,detail>1&&u>.34?GLOW:METAL);
    l=nl;r=nr;
    if(u>=stop)break;
   }
  }
  if(detail){
   for(const s of faces)for(let i=0;i<(detail===2?6:3);i++){
    const u=.19+.09*i+.028*s+.02*sin(seed+3*i);
    if(eye&&u>.51)break;
    const v=.67+.26*sin(i*4+seed);
    m.tri(at(u,.055*s,face),at(u+.092,v*s,face),at(u+.029,.086*s,face),
     i===2?'eaa049':i%2?blend(base,mid,.32):blend(mid,tip,.71),i===2?METAL:mat);
   }
  }
  if(eye){
   const ring=(r,h)=>Array.from({length:10},(_,i)=>{
    const t=TAU*i/10;
    return at(.71+.129*r*cos(t),.796*r*sin(t)*(1-.24*cos(t)),face,h);
   });
   const border=ring(1,.066),lacquer=ring(.834,.091),iris=ring(.618,.113),pupil=ring(.323,.139);
   m.join(border,lacquer,'efac3c',METAL);
   m.join(lacquer,iris,'0b515f',ENAMEL);
   m.join(iris,pupil,i=>i<5?'15b1ad':'67eed0',ENAMEL);
   m.fan(pupil,'0b1839',ENAMEL,at(.71,0,face,.158));
   m.tri(at(.707,.16,face,.165),at(.736,.14,face,.182),at(.715,-.024,face,.187),'c4fff3',GLOW);
  }
 }
}
