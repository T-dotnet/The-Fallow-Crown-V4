// The colour at each side of a portrait continues around the jaw into
// the turning neck. Samples run from the beard or chin up to the temple.
import {CatmullRomCurve3,Vector3} from './vendor/three.module.min.js';
import {PI,sin,cos,clamp,mix,smooth,add,sub,mul,unit,cross,dot,blend,tint,SKIN,ENEMY,GLAZE} from './forge.mjs';

const ochres={
 //        throat    lobe      chin     jaw      cheek    temple   hairline
 petar:   ['733719','b05a2a','3a1c0c','562b13','a15425','9e5024','703718'],
 scribe:  ['783e1f','a9592e','854820','98552a','964c25','92502a','733d20'],
 baker:   ['824321','b96839','904b22','ac6436','ac5629','a15c2e','844421'],
 council: ['844321','b36638','956c49','916747','93522b','98592e','90552b'],
 surveyor:['703819','a8572a','432413','693919','81481d','914f25','763f1c']
};

// Continue the watercolour beyond the projection, where the head turns
// towards the ear. The moving chin and fixed throat share the same shadow.
const watercolours={
 scribe:  ['944b2c','d27a47','c87642','d17d47','d16d3b','c87545','91421f'],
 baker:   ['a1542b','d97b42','d0804f','d37a47','cd6536','d27d47','a14c29'],
 council: ['935032','cb7745','c99963','b87f54','c56a3d','cd7842','9e5329'],
 surveyor:['834122','cc7645','522818','763a20','bb5d31','c8733d','87451e']
};

export function finishSkin(m,id,painted=false){
 const [base,,chin,jaw,cheek,temple,brow]=(painted?watercolours:ochres)[id];
 for(let i=0;i<m.tags.length;i++){
  if(m.tags[i]!==ENEMY&&m.tags[i]!==SKIN)continue;
  const k=i*3,x=m.pos[k],y=m.pos[k+1],z=m.pos[k+2];
  const low=blend(chin,jaw,smooth(.004,.046,y));
  const top=blend(temple,brow,smooth(.112,.156,y));
  const mid=blend(cheek,top,smooth(.082,.107,y));
  const side=blend(low,mid,smooth(.043,.078,y));
  const flank=smooth(-.029,.049,z)*smooth(-.008,.037,y+.14*z);
  const roll=.95+.075*smooth(.001,.058,z)-.082*smooth(.11,.173,y)
   -.12*smooth(.046,.069,y)*(1-smooth(-.018,.019,z));
  const wash=roll+.025*sin(x*415+y*308+z*175)+.016*sin(z*611-x*237);
  const c=tint(blend(base,side,flank),wash);
  for(let j=0;j<3;j++)m.tone[k+j]=c[j];
 }
}

export function finishNeck(mesh,id,pivot,painted=false){
 const {position:p,surface,pigment}=mesh.geometry.attributes;
 const [shadow,lit]=(painted?watercolours:ochres)[id];
 for(let i=0;i<p.count;i++){
  if(surface.getX(i)!==SKIN||p.getY(i)<pivot-.09)continue;
  const x=p.getX(i),y=p.getY(i)-pivot,z=p.getZ(i);
  const tendon=Math.exp(-(((Math.abs(x)-.021-y*.31)/.013)**2));
  const warmth=(.57+.29*tendon)*smooth(.014,-.046,y+.17*z);
  const c=tint(blend(shadow,lit,warmth),.89+.102*smooth(-.039,.018,z)+.051*tendon);
  pigment.setXYZ(i,...c);
 }
 pigment.needsUpdate=true;
}

// Tilt the auricle out at the top and fold its outer lip back into the
// concha. A single continuous surface keeps the cartilage in half light.
export function ear(m,s,x,y,z,skin,shadow){
 const P=(u,v,w)=>[s*(x+u+.105*v-.31*w),y+v,z+w];
 const warm=blend(skin,'ae4d26',.36),light=tint(warm,1.1);
 const hollow=blend(shadow,'7c321b',.41),fold=blend(hollow,warm,.6);
 const count=16;
 const rings=[[.55,-.007,hollow],[.9,-.002,fold],[1,.004,warm],[.942,.011,light],
  [.806,.0125,warm],[.69,.009,hollow],[.43,.006,fold],[.15,.005,hollow]];
 const rows=rings.map(([r,h,c])=>Array.from({length:count},(_,i)=>{
  const a=2*PI*i/count,v=.026*r*sin(a),w=.014*r*cos(a)*(1+.24*sin(a))-.2*v;
  const lobe=smooth(-.011,-.023,v);
  const p=P(h*(1-.25*lobe),v,w);
  const tone=tint(blend(c,warm,lobe),.95+.055*sin(a*3)+.027*cos(a*7));
  return {p,tone};
 }));
 for(let j=0;j<rows.length;j++){
  const row=rows[j];
  for(let i=0;i<count;i++){
   const edge=sub(row[(i+1)%count].p,row[(i+count-1)%count].p);
   const radial=sub((rows[j+1]||row)[i].p,(rows[j-1]||row)[i].p);
   row[i].n=mul(unit(cross(radial,edge)),s);
  }
  if(j===0)continue;
  for(let i=0;i<count;i++){
   const k=(i+1)%count,a=rows[j-1];
   for(const v of [a[i],a[k],row[k],a[i],row[k],row[i]])m.v(v.p,v.n,v.tone,SKIN);
  }
 }
 m.fan(rows[0].map(v=>v.p),hollow,SKIN);
 m.fan(rows.at(-1).map(v=>v.p),hollow,SKIN);
 // Forked antihelix and the short fold that guards the canal.
 m.tube([P(.01,-.016,.004),P(.011,-.01,-.002),P(.012,-.001,-.005),
  P(.012,.008,-.004),P(.01,.016,-.006)],[.0005,.0016,.0024,.002,.0004],warm,SKIN,5);
 m.tube([P(.011,.003,-.005),P(.011,.008,.001),P(.01,.014,.004)],
  [.001,.0018,.0003],warm,SKIN,5);
 m.tube([P(.009,-.009,.009),P(.011,-.004,.006),P(.01,.002,.009)],
  [.001,.0025,.0005],fold,SKIN,4);
}

// Paint a narrow broken light into a flattened lock. Its cross section
// follows the tangent through the wave instead of floating above it.
const cut=[0,.26,.41,1.57,3.13,4.64,5.73];
export function strand(m,path,widths,dye,lit,side,surface=GLAZE){
 const steps=lit?path.length*2:Math.max(6,path.length+2);
 const spine=new CatmullRomCurve3(path.map(q=>new Vector3(...q))).getPoints(steps);
 const points=spine.map(q=>q.toArray()),count=points.length-1;
 const phase=side*1.42+points[0][0]*178+points[0][2]*269;
 let previous,normal;
 for(let i=0;i<=count;i++){
  const p=points[i],t=i/count,h=t*(widths.length-1),j=Math.min(widths.length-2,Math.floor(h));
  const radius=mix(widths[j],widths[j+1],h-j);
  const tangent=unit(sub(points[i+1]||p,points[i-1]||p));
  // Parallel transport keeps the highlight on the same side when a
  // wisp loops back against the cheek or turns under the chin.
  const outward=unit(sub(p,[0,.115,-.031]));
  let span=cross(tangent,normal?add(normal,mul(outward,.17)):outward);
  if(dot(span,span)<.0001)span=cross(tangent,Math.abs(tangent[0])<.9?[side,0,0]:[0,1,0]);
  span=unit(span);
  normal=unit(cross(span,tangent));
  const wave=.47*sin(7*t+phase)+.28*cos(12*t-phase);
  const light=(.56+.37*cos(10*t+phase))*sin(PI*t);
  const row=cut.map((a,k)=>{
   const u=sin(a+wave),v=cos(a+wave);
   const point=add(p,add(mul(span,u*radius),mul(normal,v*.77*radius)));
   const n=unit(add(mul(span,.77*u),mul(normal,v)));
   const tone=tint(dye,.66+.26*clamp(v)+.14*light);
   const gleam=(k===1?.93:k===6?.43:.035)*light;
   return {point,n,c:lit?blend(tone,lit,gleam):tone};
  });
  if(previous)for(let k=0;k<row.length;k++){
   const next=(k+1)%row.length;
   for(const v of [previous[k],previous[next],row[next],previous[k],row[next],row[k]])m.v(v.point,v.n,v.c,surface);
  }
  previous=row;
 }
}
