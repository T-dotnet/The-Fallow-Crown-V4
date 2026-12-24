// The phoenix's quill, rebuilt with more geometry. It stands in for the game's
// own through this page's import map, so the bird, the chicks and the crests
// on the nests all grow from it. Outline, colours and proportions are kept.
import {PI,TAU,sin,cos,add,mul,sub,cross,unit,lerp,dot,tint,blend,FUR,GLOW,METAL,ENAMEL} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
const outlines=[
 [[0,.28],[.34,1],[.67,.83],[.88,.42],[1,.017]],
 [[0,.23],[.19,.74],[.34,.97],[.54,1],[.68,.87],[.72,.82],[.81,.61],[.94,.29],[1,.012]],
 [[0,.19],[.13,.59],[.27,.85],[.41,1],[.52,.98],[.553,.965],[.572,.941],[.66,.86],
  [.76,.734],[.79,.687],[.807,.643],[.875,.47],[.95,.229],[1,.012]]
];
const coarse=mobileDisplay();
// Hermite through the drawn stations, so the vane has no corners.
const curves=new Map();
function outline(detail,steps){
 const key=detail*100+steps;
 if(!curves.has(key)){
  const pts=outlines[detail],slope=i=>i===0?(pts[1][1]-pts[0][1])/(pts[1][0]-pts[0][0]):i===pts.length-1?(pts[i][1]-pts[i-1][1])/(pts[i][0]-pts[i-1][0]):(pts[i+1][1]-pts[i-1][1])/(pts[i+1][0]-pts[i-1][0]);
  curves.set(key,Array.from({length:steps+1},(_,k)=>{
   const u=k/steps;let i=0;while(i<pts.length-2&&u>pts[i+1][0])i++;
   const [a,p]=pts[i],[b,q]=pts[i+1],h=b-a,t=(u-a)/h,t2=t*t,t3=t2*t;
   const r=(2*t3-3*t2+1)*p+(t3-2*t2+t)*h*slope(i)+(3*t2-2*t3)*q+(t3-t2)*h*slope(i+1);
   return {u,r:Math.max(.008,r),curve:sin(PI*u),slope:PI*cos(PI*u)};
  }));
 }
 return curves.get(key);
}
const faces=[1,-1];
// Stations across one web: height of the vane above its flat chord.
const across=[-1,-.55,0,.55,1],arch=[0,.72,1,.72,0];

export function plume(m,a,b,w,normal,{base='8d1423',mid='eb3417',tip='ff741e',bend=[0,0,0],detail=0,
 shaft=false,eye=false,twist=0,seed=0,mat=FUR}={}){
 const dir=sub(b,a),size=Math.hypot(...dir),hand=seed%2?1:-1;
 const steps=(coarse?[4,6,9]:size<.45?[6,8,11]:[8,12,18])[detail];
 const shape=outline(detail,steps),wide=Math.round(Math.min(40,Math.max(1,w*100)))*16;
 const rows=shape.map(({u,r,curve,slope},i)=>{
  const axis=unit(add(dir,mul(bend,slope)));
  const ref=Math.abs(dot(axis,normal))>.999?(Math.abs(axis[1])>.91?[1,0,0]:[0,1,0]):normal;
  const x=unit(cross(axis,ref)),z=cross(x,axis);
  const flat=add(mul(x,cos(twist*u)),mul(z,sin(twist*u)));
  const n=cross(flat,axis),p=add(lerp(a,b,u),mul(bend,curve));
  const col=u<.52?blend(base,mid,u/.52):blend(mid,tip,(u-.52)/.48);
  // Outer barbs lift and curl a little, each quill by its own amount.
  const ripple=.10*sin(u*11.+seed*2.3)*u;
  const row=face=>across.map((v,j)=>add(add(p,mul(flat,v*r*w*(1+.119*Math.sign(v)*hand))),
   mul(n,face*w*r*(face>0?.223:.169)*arch[j]+Math.abs(v)*Math.sign(v)*curve*w*(.066+ripple))));
  const front=row(1),back=row(-1);
  const ridge=blend(col,tip,.155+.048*sin(seed*3.17+i*1.34)),edge=blend(col,base,.34-.229*u);
  const tone=across.map(v=>tint(blend(ridge,edge,Math.abs(v)),1.04-.20*Math.abs(v)*(1-u)));
  const lean=across.map(v=>unit(add(n,mul(flat,v*.42))));
  return {u,n,front,back,tone,lean,under:lean.map((q,j)=>unit(add(mul(n,-1),mul(flat,across[j]*.42))))};
 });
 const at_=(row,j)=>[wide+Math.min(15.5,row.u*size),across[j]];
 // The quill's own coordinates let the surface comb real barbs along it.
 const plain=mat!==FUR;
 for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){
  const p=rows[i-1],q=rows[i];
  const uv=plain?null:[at_(p,j),at_(p,j+1),at_(q,j+1),at_(q,j)];
  const put=(side,norm,flip)=>{
   const v=[[p,j,0],[p,j+1,1],[q,j+1,2],[q,j,3]];
   for(const k of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const [r,c,t]=v[k];m.v(r[side][c],r[norm][c],r.tone[c],mat,uv?.[t])}
  };
  put('front','lean',false);put('back','under',true);
 }
 if(!shaft&&!eye&&!detail)return;
 const at=(u,v,face=1,lift=.035)=>{
  let j=1;while(j<rows.length-1&&rows[j].u<u)j++;
  const p=rows[j-1],q=rows[j],f=(u-p.u)/(q.u-p.u);
  const point=row=>{
   const side=row[face>0?'front':'back'],k=Math.min(3.999,Math.max(0,v<-.55?(v+1)/.45:v<0?1+(v+.55)/.55:v<.55?2+v/.55:3+(v-.55)/.45)),c=Math.floor(k);
   return add(lerp(side[c],side[c+1],k-c),mul(row.n,face*w*lift));
  };
  return lerp(point(p),point(q),f);
 };
 for(const face of detail>1?faces:[1]){
  if(shaft){
   // A round rachis, tapering out before the tip.
   const stop=eye?.61:detail===0?.88:.95,path=[],width=[];
   for(const r of rows){if(r.u>stop)break;path.push(at(r.u,0,face,.03+.045*r.u));width.push(w*(.024+(1-r.u)*.052))}
   if(path.length>1)m.tube(path,width,shaft===true?blend('bd6923','ffd06a',.45):shaft,METAL,coarse?3:5);
  }
  if(eye){
   const n=coarse?10:20,ring=(r,h)=>Array.from({length:n},(_,i)=>{
    const t=TAU*i/n;
    return at(.71+.129*r*cos(t),.796*r*sin(t)*(1-.24*cos(t)),face,h);
   });
   const border=ring(1,.066),lacquer=ring(.834,.091),iris=ring(.618,.113),pupil=ring(.323,.139);
   m.join(border,lacquer,'efac3c',METAL);
   m.join(lacquer,iris,'0b515f',ENAMEL);
   m.join(iris,pupil,i=>i<n/2?'15b1ad':'67eed0',ENAMEL);
   m.fan(pupil,'0b1839',ENAMEL,at(.71,0,face,.158));
   m.tri(at(.707,.16,face,.165),at(.736,.14,face,.182),at(.715,-.024,face,.187),'c4fff3',GLOW);
  }
 }
}
