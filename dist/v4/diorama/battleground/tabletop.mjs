// The no-WebGL board uses the same small models. Draw only their silhouettes
// into local sprites, never the whole playfield. Panning and tide changes
// reuse the sprites. Turning the view updates their lighting and depth.
import {sin,cos,METAL,GLOW} from '../../../shrine/forge.mjs';
import {region} from './regions.mjs';
import {shoreline} from './layout.mjs';
import {skyline} from './landmarks.mjs';
export {scanURL} from '../realm/scans.mjs';

const pixels=106;
function miniature({pos,norm,tone,tags},angle,pitch){
 const C=cos(angle),S=sin(angle),cp=cos(pitch),sp=sin(pitch);
 const pts=new Float32Array(pos.length);
 let left=0,right=0,top=0,bottom=0;
 for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=Math.max(0,pos[i+1]),z=pos[i+2],d=x*S+z*C;
  const u=pts[i]=pixels*(x*C-z*S),v=pts[i+1]=pixels*(d*sp-y*cp);
  pts[i+2]=d*cp+y*sp;
  left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
 }
 const w=Math.ceil(right-left)+1,h=Math.ceil(bottom-top)+1;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d'),image=g.createImageData(w,h),depth=new Float32Array(w*h).fill(-Infinity);
 // Objects are at most a few hundred pixels wide. A local depth buffer is
 // needed for the hollow skiff, torn sails, overlapping petals and arches.
 for(let i=0;i<pts.length;i+=9){
  if(Math.max(pos[i+1],pos[i+4],pos[i+7])<=0)continue;
  const ax=pts[i]-left,ay=pts[i+1]-top,bx=pts[i+3]-left,by=pts[i+4]-top,cx=pts[i+6]-left,cy=pts[i+7]-top;
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(det)<.001)continue;
  const x0=Math.ceil(Math.min(ax,bx,cx)),x1=Math.floor(Math.max(ax,bx,cx));
  const y0=Math.ceil(Math.min(ay,by,cy)),y1=Math.floor(Math.max(ay,by,cy));
  const X=norm[i]*C-norm[i+2]*S,Y=norm[i+1],Z=norm[i]*S+norm[i+2]*C;
  const sign=Y*sp+Z*cp>0?1:-1,mat=tags[i/3];
  const light=Math.max(0,sign*(.77*Y-.56*X+.29*Z));
  const shine=mat===METAL?light**5*.55:0;
  const gain=mat===GLOW?1.65:.57+.75*light;
  const red=255*(tone[i]*gain+shine),green=255*(tone[i+1]*gain+shine*.81),blue=255*(tone[i+2]*gain+shine*.52+.044);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const a=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det;
   const b=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
   if(a<0||b<0||a+b>1)continue;
   const index=x+y*w,z=pts[i+2]*a+pts[i+5]*b+pts[i+8]*(1-a-b);
   if(z<depth[index])continue;
   depth[index]=z;
   const offset=index*4;
   image.data[offset]=red;image.data[offset+1]=green;image.data[offset+2]=blue;image.data[offset+3]=255;
  }
 }
 g.putImageData(image,0,0);
 return {canvas,left,top};
}

export function bankModels(profile,board){
 const palette=region(profile),props=[],rear=skyline(profile,palette);
 shoreline(profile,board,{height:()=>-.18},palette,false,(batch,site)=>props.push({batch,...site}));
 const parapet=profile.theme==='falls'?8.082:profile.theme==='gate'?3.522:profile.theme==='abbey'?2.76:profile.theme==='keep'?5.04:0;
 let last='';
 function backdrop(g,project,s,sea,yaw){
  if(!rear.length)return false;
  const [x,z]=profile.centre,[w,d]=profile.size;
  const quadrant=Math.round(yaw/(Math.PI*.5))*Math.PI*.5;
  const C=cos(quadrant),S=sin(quadrant);
  // A far-edge landmark is a painted cutout. Only the little sculptures in
  // the round have to be shaded again when the camera moves.
  for(const part of rear){
   const {angle,u,h,scale}=part;
   if(!part.sprite){
    part.sprite=miniature(part.batch,angle,.402);
    part.batch=null;
   }
   const {canvas,left,top}=part.sprite;
   // In the front view of a citadel the spires rise from its last terrace.
   // Beyond either flank, put them back on the waterline.
   const ledge=C>.99&&parapet>0;
   const [px,py]=project(ledge?[x+w*u*.754,parapet-.32,z-d*.688]:
    [x+w*(C*u-S*h),sea,z-d*(C*h+S*u)]);
   const k=s*scale/pixels;
   g.save();
   g.translate(px,py);
   g.scale(canvas.width*k*.59,s*.368*scale);
   const shadow=g.createRadialGradient(0,0,0,0,0,1);
   shadow.addColorStop(0,'#000c1bc4');shadow.addColorStop(1,'#000b1b00');
   g.fillStyle=shadow;g.fillRect(-1,-1,2,2);
   g.restore();
   g.drawImage(canvas,px+left*k,py+top*k,canvas.width*k,canvas.height*k);
  }
  return true;
 }
 function draw(g,project,s,sea,view){
  const key=[view.yaw,view.pitch].join();
  const sp=sin(view.pitch);
  if(key!==last){
   const depth=p=>p.x*sin(view.yaw)+p.z*cos(view.yaw);
   props.sort((a,b)=>depth(a)-depth(b));
  }
  for(const p of props){
   const relative=view.yaw-p.yaw;
   if(key!==last)p.sprite=miniature(p.batch,relative,view.pitch);
   const {canvas,left,top}=p.sprite;
   const [x,y]=project([p.x,p.float?sea:p.y,p.z]),k=s*p.scale/pixels;
   g.save();
   g.translate(x,y);
   g.scale(s,s*sp);g.rotate(relative);
   const a=p.width,b=p.depth;
   g.save();g.scale(a*1.39,b*1.39);
   const shadow=g.createRadialGradient(0,0,.2,0,0,1);
   shadow.addColorStop(0,'#010918d7');shadow.addColorStop(1,'#01112300');
   g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore();
   if(p.float){
    for(const [start,end,f] of [[.06,2.78,1],[3.03,4.21,1],[5.1,6.13,1],[.82,2.15,1.24],[3.6,5.01,1.24]]){
     g.beginPath();g.ellipse(0,0,a*f,b*f,0,start,end);
     g.strokeStyle=f===1?'#bcebe2a9':'#ebfdf16e';g.lineWidth=.025;g.stroke();
    }
   }
   g.restore();
   g.drawImage(canvas,x+left*k,y+top*k,canvas.width*k,canvas.height*k);
  }
  last=key;
 }
 return {palette,draw,backdrop};
}
