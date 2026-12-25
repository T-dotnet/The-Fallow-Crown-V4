// The cutting tools behind the dungeon and siege prints. Everything is drawn
// with five inks and a gold leaf, in the manner of the chapter prints:
// ink contours, engraved shading, worn gold and a quiet corner for the title.
export const W=1672,H=941;
export const ink='#04100f',petrol='#052022',deep='#08302f',teal='#17574b',jade='#2c7763',sage='#6d8d70',pale='#b3bf98',
 gold='#cf8f24',leaf='#eebb4c',shine='#ffe395',bole='#7a4a12',umber='#33210d',
 red='#bf230d',blaze='#ec4a14',wine='#6e1407',ivory='#f0daa8',bone='#cfae70',blue='#1c4a72',night='#0c2540',iron='#1d2321';
export let g;
let state=1;
export const rnd=()=>{state=state+0x6d2b79f5|0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const vary=(a,b)=>a+(b-a)*rnd();
export const pick=list=>list[Math.floor(rnd()*list.length)];
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function begin(ctx,seed){g=ctx;state=seed;g.lineJoin='round';g.lineCap='round'}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);
 return mix(mix(hash(i,j),hash(i+1,j),s),mix(hash(i,j+1),hash(i+1,j+1),s),t);
}

// ---- outlines
const probe=document.createElementNS('http://www.w3.org/2000/svg','path');
const board=document.createElementNS('http://www.w3.org/2000/svg','svg');
board.append(probe);board.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(board);
export function shape(d,closed=true){
 if(typeof d!=='string')d='M'+d.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+(closed?'Z':'');
 probe.setAttribute('d',d);const b=probe.getBBox();
 return {p:new Path2D(d),b:[b.x,b.y,b.width,b.height],d};
}
export const box=(x,y,w,h)=>shape([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
export const ring=(cx,cy,rx,ry=rx,a=0,b=Math.PI*2,n=72)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]});
export const disc=(cx,cy,rx,ry=rx)=>shape(ring(cx,cy,rx,ry));
// A smooth line through a few points.
export function curve(pts,n=14){
 const out=[];
 for(let i=0;i<pts.length-1;i++){
  const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  for(let k=0;k<n;k++){
   const t=k/n,t2=t*t,t3=t2*t;
   out.push([0,1].map(c=>.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t3)));
  }
 }
 out.push(pts.at(-1));return out;
}
export const flip=(pts,cx)=>pts.map(([x,y])=>[2*cx-x,y]);
export function mirrored(cx,fn){fn(1);g.save();g.translate(2*cx,0);g.scale(-1,1);fn(-1);g.restore()}
export function at(x,y,s,fn,turn=0){g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s);fn();g.restore()}
export function within(s,fn){g.save();g.clip(s.p);fn();g.restore()}
export const fill=(s,c)=>{g.fillStyle=c;g.fill(s.p)};
export const line=(s,c=ink,w=3)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(s.p)};
export function stroke(pts,c=ink,w=3){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}

// ---- the graver. A cut swells and thins along its length.
export function cut(pts,w,c){
 const n=pts.length;if(n<2)return;
 const width=typeof w==='function'?w:t=>w*Math.sin(Math.PI*clamp(t,.02,.98))**.6;
 const l=[],r=[];
 for(let i=0;i<n;i++){
  const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,h=width(i/(n-1),pts[i])/2;
  l.push([pts[i][0]-dy/m*h,pts[i][1]+dx/m*h]);r.push([pts[i][0]+dy/m*h,pts[i][1]-dx/m*h]);
 }
 g.fillStyle=c;g.beginPath();[...l,...r.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();
}
// Parallel cuts whose weight follows a tone from 0 to 1.
export function hatch(s,{angle=0,gap=6,w=3,tone=()=>.6,color=ink,rough=.55,wave=0,seed=0}={}){
 const [x,y,bw,bh]=s.b,cx=x+bw/2,cy=y+bh/2,R=Math.hypot(bw,bh)/2+gap,ca=Math.cos(angle),sa=Math.sin(angle),step=Math.max(3,Math.min(8,R/6));
 const off=seed||rnd()*900;
 within(s,()=>{
  for(let d=-R;d<R;d+=gap*vary(.8,1.2)){
   let run=[],ws=[];
   const flush=()=>{if(run.length>2){const m=ws;cut(run,t=>m[Math.min(m.length-1,Math.round(t*(m.length-1)))]*(t<.03||t>.97?.3:1),color)}run=[];ws=[]};
   for(let q=-R;q<=R;q+=step){
    const e=d+(wave?Math.sin(q/38+d/60)*wave:0)+(noise(q/40+off,d/9)-.5)*gap*.5;
    const px=cx+ca*q-sa*e,py=cy+sa*q+ca*e;
    if(px<x-9||py<y-9||px>x+bw+9||py>y+bh+9){flush();continue}
    const v=tone((px-x)/bw,(py-y)/bh,px,py)+(noise(q/17+off,d/3.3)-.5)*rough;
    if(v>.12){run.push([px,py]);ws.push(w*clamp(v*1.25,.15,1.15))}else flush();
   }
   flush();
  }
 });
}
export const shades={
 right:u=>u*1.15-.35,left:u=>.8-u*1.15,down:(u,v)=>v*1.1-.3,up:(u,v)=>.8-v*1.1,round:u=>Math.abs(u-.4)**1.3*2.3-.2,
 ball:(u,v)=>Math.hypot(u-.36,v-.32)*1.45-.32,even:()=>.55,thin:()=>.3
};
// Flecks where the ink did not take, or where the paper shows a nick.
export function nicks(s,n,c=ink,len=7,angle=null){
 const [x,y,w,h]=s.b;
 within(s,()=>{for(let i=0;i<n;i++){
  const a=angle==null?rnd()*3.14:angle+vary(-.25,.25),px=x+rnd()*w,py=y+rnd()*h,l=len*vary(.4,1.3);
  cut([[px,py],[px+Math.cos(a)*l/2,py+Math.sin(a)*l/2+vary(-.8,.8)],[px+Math.cos(a)*l,py+Math.sin(a)*l]],vary(.8,2),c);
 }});
}
// One carved form: ground, engraved shade and light, contour.
export function carve(s,{base=ivory,shade=bole,light=null,tone='right',angle=1.2,gap=6,w=2.6,lw=3.4,edge=ink,nick=0,trim=0,trimColor=leaf,wave=0}={}){
 const f=typeof tone==='function'?tone:shades[tone];
 fill(s,base);
 if(shade)hatch(s,{angle,gap,w,tone:f,color:shade,wave});
 if(light)hatch(s,{angle,gap:gap*1.15,w:w*.8,tone:(u,v,x,y)=>.62-f(u,v,x,y)*1.25,color:light,wave});
 if(nick)nicks(s,nick);
 if(trim)within(s,()=>line(s,trimColor,trim*2+lw));
 if(lw)line(s,edge,lw);
 return s;
}
export function gilt(s,{tone='ball',angle=.6,gap=5,lw=3,w=2.4,nick=0}={}){
 const f=typeof tone==='function'?tone:shades[tone];
 fill(s,gold);
 hatch(s,{angle,gap,w,tone:f,color:bole});
 hatch(s,{angle:angle+.12,gap:gap*1.1,w:w*1.1,tone:(u,v,x,y)=>.6-f(u,v,x,y)*1.4,color:leaf});
 hatch(s,{angle:angle+.12,gap:gap*2.1,w:w*.8,tone:(u,v,x,y)=>.3-f(u,v,x,y)*1.5,color:shine});
 const [x,y,bw,bh]=s.b,n=Math.min(260,bw*bh/260+nick);
 nicks(s,n*.5,shine,5);nicks(s,n*.4,umber,5);
 if(lw)line(s,ink,lw);
 return s;
}

// ---- ornament
export function star(x,y,r,c=leaf,points=8){
 for(let i=0;i<points;i++){
  const a=i*Math.PI*2/points,l=i%2?r*.45:r,w=r*.085+.7;
  g.fillStyle=c;g.beginPath();
  g.moveTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.lineTo(x+Math.cos(a+1.57)*w,y+Math.sin(a+1.57)*w);g.lineTo(x+Math.cos(a-1.57)*w,y+Math.sin(a-1.57)*w);g.fill();
 }
 g.fillStyle=shine;g.beginPath();g.arc(x,y,r*.13+.6,0,7);g.fill();
}
export function rosette(x,y,r,c=shine,back=bole,n=7){
 const petal=k=>{g.beginPath();for(let i=0;i<n;i++){const a=i*Math.PI*2/n;g.moveTo(x,y);g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.4*k,r*.27*k,a,0,7)}g.fill()};
 g.fillStyle=back;petal(1.35);g.fillStyle=c;petal(.92);
 g.fillStyle=back;g.beginPath();g.arc(x,y,r*.27,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r*.15,0,7);g.fill();
}
export function bead(x,y,r,c=leaf){g.fillStyle=ink;g.beginPath();g.arc(x,y,r+1.1,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=shine;g.beginPath();g.arc(x-r*.3,y-r*.3,r*.36,0,7);g.fill()}
export function walk(pts,gap,fn,start=gap/2){
 let need=start,i=0,k=0;
 for(let j=1;j<pts.length;j++){
  const [ax,ay]=pts[j-1],[bx,by]=pts[j],m=Math.hypot(bx-ax,by-ay);
  while(need<=m){fn(ax+(bx-ax)*need/m,ay+(by-ay)*need/m,Math.atan2(by-ay,bx-ax),k++);need+=gap}
  need-=m;
 }
}
const motifs={
 vine(x,y,a,i,r,c){at(x,y,r/10,()=>{
  g.strokeStyle=c;g.lineWidth=2;const s=i%2?1:-1;
  g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(0,s*9,10,0);g.stroke();
  g.fillStyle=c;for(const q of [-1,0,1]){g.beginPath();g.ellipse(q*4.4,s*(-4.5+Math.abs(q)*1.4),3.4,1.7,q*.8+1.57,0,7);g.fill()}
 },a)},
 rose(x,y,a,i,r,c){i%2?bead(x,y,r*.16,c):rosette(x,y,r*.62,c,'#0000',6)},
 gem(x,y,a,i,r,c){at(x,y,r/10,()=>{g.strokeStyle=c;g.lineWidth=1.8;g.beginPath();g.moveTo(-8,0);g.lineTo(0,-6);g.lineTo(8,0);g.lineTo(0,6);g.closePath();g.stroke();g.fillStyle=c;g.beginPath();g.arc(0,0,2,0,7);g.fill()},a)},
 bead(x,y,a,i,r,c){bead(x,y,r*.42,c)},
 none(){}
};
// A bordered ribbon of ornament that follows any line.
export function band(pts,w,{ground=red,edge=leaf,motif='vine',mark=leaf,step=w*.92,lw=2.6}={}){
 g.save();g.lineCap='butt';
 stroke(pts,ink,w+lw*2);stroke(pts,bole,w);stroke(pts,edge,w-1.6);stroke(pts,ink,w*.78);stroke(pts,ground,w*.78-1.8);
 g.restore();
 walk(pts,step,(x,y,a,i)=>motifs[motif](x,y,a,i,w*.34,mark));
}
// Cut stones laid around an arch.
export function voussoirs(cx,cy,r,w,{a=Math.PI,b=Math.PI*2,ry=1,n=Math.max(7,Math.round((b-a)*r/(w*.9))),color=ivory,shade=bone,alt=null}={}){
 for(let i=0;i<n;i++){
  const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n,o=ring(cx,cy,r+w,(r+w)*ry,p,q,6),m=ring(cx,cy,r,r*ry,q,p,6);
  const s=shape([...o,...m]);
  carve(s,{base:alt&&i%2?alt:color,shade:alt&&i%2?wine:shade,angle:(p+q)/2,gap:5,w:2,tone:()=>.18+.25*(i/n),lw:2,nick:w/6});
 }
}
export function halo(cx,cy,r,{rim=red,rays=0,core=false}={}){
 if(rays)for(let i=0;i<rays;i++){const a=i*Math.PI*2/rays,l=r*(i%2?1.2:1.36);cut([[cx+Math.cos(a)*r*1.04,cy+Math.sin(a)*r*1.04],[cx+Math.cos(a)*l*.6+Math.cos(a)*r*.5,cy+Math.sin(a)*l*.6+Math.sin(a)*r*.5],[cx+Math.cos(a)*l,cy+Math.sin(a)*l]],t=>5*(1-t)+.6,i%2?gold:leaf)}
 const s=disc(cx,cy,r);
 fill(s,gold);
 within(s,()=>{
  const n=Math.round(r*2.4);
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n+vary(-.01,.01),p=vary(.05,.8)*r,q=Math.min(r,p+vary(.08,.4)*r),lit=Math.cos(a+2.3);
   cut([[cx+Math.cos(a)*p,cy+Math.sin(a)*p],[cx+Math.cos(a)*(p+q)/2,cy+Math.sin(a)*(p+q)/2],[cx+Math.cos(a)*q,cy+Math.sin(a)*q]],vary(1.2,3),lit>vary(-.8,.8)?leaf:bole);
  }
  for(let i=0;i<r*r/55;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*r;g.fillStyle=pick([shine,leaf,bole,gold,umber]);g.globalAlpha=.55;g.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,vary(1,3.4),vary(.8,2));}
  g.globalAlpha=1;
 });
 for(const [k,w,c] of [[1,5,ink],[.985,4,rim],[.955,2,bole],[.94,2.4,shine],[.9,1.6,bole],[.66,2,bole],[.645,1.6,shine],[.4,1.5,bole],[.39,1.2,leaf]])line(disc(cx,cy,r*k),c,w);
 if(core){star(cx,cy,r*.36,bole,16);star(cx,cy,r*.34,shine,16)}
 const beads=Math.round(r*.46);
 for(let i=0;i<beads;i++){const a=i*Math.PI*2/beads;g.fillStyle=bole;g.beginPath();g.arc(cx+Math.cos(a)*r*.92+.7,cy+Math.sin(a)*r*.92+.9,2.2,0,7);g.fill();g.fillStyle=shine;g.beginPath();g.arc(cx+Math.cos(a)*r*.92,cy+Math.sin(a)*r*.92,1.7,0,7);g.fill()}
 const roses=Math.max(9,Math.round(r*.082));
 for(let i=0;i<roses;i++){const a=(i+.5)*Math.PI*2/roses;rosette(cx+Math.cos(a)*r*.79,cy+Math.sin(a)*r*.79,Math.min(17,r*.075));const b=i*Math.PI*2/roses;rosette(cx+Math.cos(b)*r*.79,cy+Math.sin(b)*r*.79,Math.min(7,r*.03),leaf,bole,4)}
}

// ---- air
export function sky({top=petrol,low='#07302f',stars=60,dust=170,tint=deep,floor=H}={}){
 const s=box(0,0,W,floor),q=g.createLinearGradient(0,0,0,floor);q.addColorStop(0,top);q.addColorStop(1,low);
 g.fillStyle=q;g.fillRect(0,0,W,floor);
 hatch(s,{angle:-.35,gap:7,w:3,tone:(u,v,x,y)=>noise(x/90,y/60)*.7-.08,color:tint,rough:.9});
 hatch(s,{angle:.5,gap:11,w:2.2,tone:(u,v,x,y)=>noise(x/60+9,y/90)*.6-.12,color:ink,rough:.9});
 for(let i=0;i<dust;i++){g.fillStyle=pick([gold,bole,leaf]);g.globalAlpha=vary(.4,.95);g.beginPath();g.arc(rnd()*W,rnd()*floor*.8,vary(.6,1.7),0,7);g.fill()}
 g.globalAlpha=1;
 const spots=[];
 for(let i=0;i<stars*8&&spots.length<stars;i++){
  const x=rnd()*W,y=rnd()*floor*.62,r=rnd()<.24?vary(17,34):vary(5,12);
  if(spots.every(p=>Math.hypot(p[0]-x,p[1]-y)>p[2]+r+16)){spots.push([x,y,r]);star(x,y,r)}
 }
}
// Scrolled cloud: a long wavering ribbon with curled heads along its back.
export function cloud(x,y,w,{h=70,color=sage,dark=teal,dir=1,edge=leaf}={}){
 at(x,y,1,()=>{
  g.scale(dir,1);
  const spine=u=>[u*w,Math.sin(u*7.4)*h*.16+(u-.5)*h*.2],body=(o,k,c,from=0,to=1)=>cut(Array.from({length:60},(_,i)=>{const u=mix(from,to,i/59),[a,b]=spine(u);return[a,b+o]}),t=>k*Math.sin(Math.PI*clamp(t,.01,.99))**.65,c);
  const curl=(u,r)=>{
   const [a,b0]=spine(u),b=b0-r*.72;
   fill(disc(a,b,r+4.6),ink);fill(disc(a,b,r+1.6),edge);fill(disc(a,b,r-1.4),color);
   const c=Array.from({length:44},(_,k)=>{const t=k/43*11.6+2.6,q=r*.84*(1-k/47);return[a+Math.cos(t)*q,b+Math.sin(t)*q]});
   cut(c,t=>r*.2*(1-t*.55),dark);cut(c,t=>r*.1*(1-t*.5),edge);
  };
  const trail=(o,l,x0)=>{const p=Array.from({length:40},(_,i)=>{const t=i/39;return[x0+t*l,o+Math.sin(t*8+o)*h*.08]});cut(p,t=>h*.2*Math.sin(Math.PI*t)**.6+5,ink);cut(p,t=>h*.2*Math.sin(Math.PI*t)**.6+1.6,edge);cut(p,t=>h*.2*Math.sin(Math.PI*t)**.6-2,color)};
  trail(h*.5,w*.5,w*.34);trail(-h*.42,w*.3,w*.02);
  for(const [u,r] of [[.3,.3],[.72,.27],[.42,.42],[.6,.37]])curl(u,h*r);
  body(0,h*.46+8,ink);body(0,h*.46+3,edge);body(0,h*.46-1,dark);
  body(-h*.07,h*.26,color,.02,.98);body(-h*.12,h*.045,pale,.1,.86);body(h*.05,h*.04,edge,.12,.9);body(h*.13,h*.03,edge,.2,.8);body(0,h*.03,ink,.06,.7);
 });
}
export function smoke(pts,w,{color='#4c5346',dark='#1b2a26',edge=gold,strands=5,alt='#5a4636'}={}){
 const mid=curve(pts,12);
 cut(mid,t=>w*(.25+t*1.1)*Math.min(1,(1-t)*5)+8,ink);cut(mid,t=>w*(.25+t*1.1)*Math.min(1,(1-t)*5)+2,edge);cut(mid,t=>w*(.25+t*1.1)*Math.min(1,(1-t)*5)-2,dark);
 for(let i=0;i<strands;i++){
  const o=(i+.5)/strands-.5;
  const l=mid.map(([x,y],k)=>{const t=k/mid.length,q=w*(.25+t*1.1)*Math.min(1,(1-t)*5);return[x+o*q*.86+Math.sin(t*13+i*1.7)*w*.07,y+Math.cos(t*11+i)*w*.06]});
  cut(l,t=>w*.13*Math.sin(Math.PI*t)**.5+1,i%2?color:alt);cut(l.map(([x,y])=>[x+w*.05,y]),1.8,edge);
 }
}

// ---- water
export function sea(y0,{y1=H,rows=9,amp=13,color=teal,dark=deep,light=jade,crest=leaf,curl=.5,x0=0,x1=W,foam=0}={}){
 for(let i=0;i<rows;i++){
  const t=i/(rows-1||1),y=mix(y0,y1-10,t**1.25),a=amp*(.35+t*1.15),L=mix(120,310,t),ph=rnd()*9,row=mix(12,40,t);
  const f=x=>y+Math.sin(x/L*6.283+ph)*a*.62+Math.sin(x/L*2.7+ph*2)*a*.45;
  const xs=[];for(let x=x0-10;x<=x1+10;x+=7)xs.push([x,f(x)]);
  const s=shape([...xs,[x1+10,y1+30],[x0-10,y1+30]]);
  fill(s,i%2?dark:'#0b3a37');
  g.save();g.clip(s.p);
  for(let k=1;k<7;k++){
   const c=[color,light,ink,color,gold,ink][k-1],q=k*row*.24;
   let from=vary(-90,40);
   while(from<x1-x0){const len=vary(.35,1.1)*L*1.2,p=[];for(let x=from;x<=from+len;x+=8)p.push([x0+x,f(x0+x)+q+Math.sin(x/33+k)*1.5]);cut(p,mix(2,5,t)*(c===gold?.5:1),c);from+=len+vary(10,L*.6)}
  }
  g.restore();
  cut(xs,()=>mix(3,6,t),ink);cut(xs.map(([x,b])=>[x,b+1]),(u,[x])=>mix(1.6,5.4,t)*(.25+noise(x/60,i*7)*1.3),crest);
  g.save();g.clip(s.p);for(let k=1;k<4;k++)cut(xs.map(([x,b])=>[x,b+k*mix(4,11,t)]),(u,[x])=>mix(1.2,3.4,t)*clamp(noise(x/70+k*9,i*5)*2.6-1.1),k%2?light:crest);g.restore();
  if(foam)for(let x=x0+rnd()*50;x<x1;x+=vary(22,70)){g.fillStyle=ivory;g.beginPath();g.arc(x,f(x)-vary(0,9),vary(1,3.2),0,7);g.fill()}
  if(rnd()<curl+.2)for(let k=0;k<3;k++){
   const x=x0+rnd()*(x1-x0),R=mix(8,36,t)*vary(.8,1.15),yy=f(x)+R*.35,d=rnd()<.5?1:-1;
   const c=Array.from({length:40},(_,m)=>{const b=m/39*9.6,r=R*(1-m/46);return[x+d*Math.cos(b-1.9)*r,yy+Math.sin(b-1.9)*r]});c.unshift(...curve([[c[0][0]-d*R*4.6,yy+R*.5],[c[0][0]-d*R*2.4,yy-R*.1],[c[0][0]-d*R*.9,yy-R*.72],c[0]],6));
   fill(disc(x,yy,R),color);cut(c,q=>mix(5,9,t)*(1-q*.6),ink);cut(c.map(([m,n])=>[m-1,n-1]),q=>mix(2.4,4.4,t)*(1-q*.6),crest);
  }
 }
}
export function calm(y0,{y1=H,x0=0,x1=W,base='#06292b',color=teal}={}){
 const s=box(x0,y0,x1-x0,y1-y0);fill(s,base);
 for(let y=y0+3;y<y1;y+=mix(5,15,(y-y0)/(y1-y0))){
  const t=(y-y0)/(y1-y0);
  for(let x=x0-rnd()*120;x<x1;){const l=vary(60,280)*(.5+t);const p=[];for(let k=0;k<=l;k+=12)p.push([x+k,y+Math.sin((x+k)/41+y)*1.6]);g.save();g.clip(s.p);cut(p,vary(1.4,3.6),pick([color,color,ink,ink,jade,'#0c4540']));g.restore();x+=l+vary(8,90)}
 }
}
// Light lying on the water in broken bars.
export function glint(x,y0,y1,w,{c=leaf,n=(y1-y0)/7}={}){
 for(let i=0;i<n;i++){
  const t=i/n,y=mix(y0,y1,t),q=w*(.45+.55*Math.sin(t*2.6+.4))*vary(.35,1),o=vary(-.18,.18)*w;
  cut([[x+o-q/2,y],[x+o-q*.1,y+vary(-1,1)],[x+o+q/2,y]],vary(2,4.6),rnd()<.25?shine:rnd()<.3?gold:c);
 }
}
export function ripples(x,y,r,{n=3,c=ivory}={}){for(let i=0;i<n;i++){const k=r*(1+i*.42);stroke(ring(x,y,k,k*.22,vary(-.1,.25),vary(2.8,3.3),40),i%2?leaf:c,2.2-i*.4)}}
export function fall(s,{n=60,slant=0}={}){
 fill(s,sage);const [x,y,w,h]=s.b;
 within(s,()=>{
  for(let i=0;i<n*2.4;i++){
   const u=rnd(),px=x+u*w,a=y+rnd()*h*.75-10,l=vary(.15,.6)*h,p=Array.from({length:12},(_,k)=>[px+Math.sin(k/2.6+u*20)*w*.006+slant*k/11*l,a+l*k/11]);
   cut(p,vary(2,Math.max(4,w/28)),pick([ivory,ivory,ivory,pale,teal,jade,bone]));
  }
  for(let i=0;i<n*.5;i++)nicks(s,1,ink,12,1.57);
 });
 line(s,ink,3);
}
export function spray(x,y,w,h,n=26){
 for(let i=0;i<n;i++){
  const a=vary(-1,1),px=x+a*w/2,py=y-vary(0,h)*(1-a*a*.7),R=vary(8,22);
  const c=Array.from({length:22},(_,m)=>{const b=m/21*6.4,r=R*(1-m/28);return[px+(a<0?-1:1)*Math.cos(b-2)*r,py+Math.sin(b-2)*r]});
  fill(disc(px,py,R*.94),pick([ivory,ivory,pale]));cut(c,3.2,ink);cut(c.map(([p,q])=>[p+1,q-1]),1.5,bone);
 }
 for(let i=0;i<n*2;i++){g.fillStyle=pick([ivory,shine]);g.beginPath();g.arc(x+vary(-.62,.62)*w,y-vary(0,1.6)*h,vary(1,3.3),0,7);g.fill()}
}

// ---- the quiet corner, where the title goes
export function quiet({y=640,x=780,base='#041b1e',low='#082b2c',high='#0d3b38'}={}){
 const edge=v=>x*clamp((v-y)/(H-y))**1.05*1.0+(v>y?40:0),pts=[[-5,y]];
 for(let v=y;v<=H+12;v+=9){const e=edge(v)*(1)+vary(-34,40);pts.push([e,v],[e+vary(-16,16),v+8])}
 const s=shape([...pts,[-5,H+12]]);fill(s,base);
 hatch(s,{angle:.03,gap:7,w:2.6,tone:(u,v,a,b)=>noise(a/120,b/22)*.8-.2,color:low,rough:.9});
 hatch(s,{angle:-.05,gap:13,w:1.6,tone:(u,v,a,b)=>noise(a/90+7,b/30)*.7-.25,color:high,rough:.9});
 for(let v=y+4;v<H;v+=vary(9,19)){
  const e=edge(v),l=vary(60,250);cut([[e-l*.75,v],[e-l*.2,v+vary(-1,1)],[e+l*.3,v]],vary(1.6,4),rnd()<.72?leaf:gold);
  if(rnd()<.35)cut([[e-l*1.7,v+5],[e-l*1.3,v+5],[e-l*.9,v+5]],1.7,gold);
 }
}

// ---- buildings
export function stones(s,{course=20,long=42,c=ink,w=1.8,skew=0,gaps=.3}={}){
 const [x,y,bw,bh]=s.b;
 within(s,()=>{let k=0;for(let v=y+course*.9;v<y+bh+course;v+=course*vary(.9,1.1)){
  for(let u=x-10;u<x+bw;){const l=vary(.4,1.3)*long;if(rnd()>gaps)cut([[u,v+skew*(u-x)],[u+l/2,v+skew*(u+l/2-x)+vary(-1,1)],[u+l,v+skew*(u+l-x)]],w*1.3,c);u+=l+vary(2,8)}
  for(let u=x+(k++%2?long*.5:0)+vary(-3,3);u<x+bw;u+=long*vary(.85,1.15))if(rnd()>gaps*.8)cut([[u,v-course*.92+skew*(u-x)],[u+vary(-1,1),v-course*.4+skew*(u-x)],[u,v-2+skew*(u-x)]],w*1.2,c);
 }});
}
export function wall(x,y,w,h,{base=ivory,shade=bone,course=18,long=38,tone='right',lw=3,trim=0,joint}={}){
 const s=box(x,y,w,h);
 carve(s,{base,shade,tone,angle:1.35,gap:7,w:2.6,lw:0});stones(s,{course,long,c:joint||(base===red?wine:umber),w:1.6});
 if(base===red){stones(s,{course,long,c:'#e8622c',w:1.5,gaps:.5});hatch(s,{angle:1.4,gap:9,w:4,tone:(u,v,x,y)=>noise(x/40,y/50)*1.2-.45+u*.3,color:wine})}
 nicks(s,w*h/900,base===red?ink:umber,6);if(trim)within(s,()=>line(s,leaf,trim*2));line(s,ink,lw);return s;
}
export function quoins(x,y,w,h,{size=20}={}){
 for(let i=0,v=y+h;v>y+size*.5;v-=size,i++)for(const u of [0,1]){const l=size*(i%2?1.5:.9),s=box(u?x+w-l:x,v-size,l,size);carve(s,{base:ivory,shade:bone,tone:u?'even':'thin',angle:1.3,gap:5,w:2,lw:2.6,nick:3})}
}
export function merlons(x,y,w,{size=16,base=ivory,shade=bone,tail=false}={}){
 const n=Math.max(2,Math.round(w/(size*1.75))),p=w/(n-.4);
 for(let i=0;i<n;i++){
  const a=x+i*p,b=p*.6;
  const s=tail?shape([[a,y+2],[a,y-size*1.3],[a+b*.25,y-size*1.5],[a+b/2,y-size*1.05],[a+b*.75,y-size*1.5],[a+b,y-size*1.3],[a+b,y+2]]):shape([[a,y+2],[a,y-size],[a+b,y-size],[a+b,y+2]]);
  carve(s,{base,shade,lw:2.2,gap:4,w:1.8});
 }
}
export function opening(x,y,w,h,{light=true,frame=0,pointed=false,bars=true}={}){
 const r=w/2,top=pointed?'Q'+(x-r)+' '+(y-h+r*.5)+' '+x+' '+(y-h)+'Q'+(x+r)+' '+(y-h+r*.5)+' '+(x+r)+' '+(y-h+r*1.4):'A'+r+' '+r+' 0 0 1 '+(x+r)+' '+(y-h+r);
 const s=shape('M'+(x-r)+' '+y+'V'+(y-h+r*(pointed?1.4:1))+top+'V'+y+'Z');
 if(frame){line(s,ink,frame*2+5);line(s,ivory,frame*2+1);line(s,ink,4)}
 fill(s,light?leaf:ink);
 if(light){hatch(s,{angle:.8,gap:5,w:2,tone:(u,v)=>v*.6,color:gold});if(bars)within(s,()=>{g.strokeStyle=umber;g.lineWidth=Math.max(1.4,w*.06);for(let k=1;k<4;k++){g.beginPath();g.moveTo(x-r+w*k/4,y);g.lineTo(x-r+w*k/4,y-h);g.stroke()}for(let v=y-w*.4;v>y-h;v-=w*.45){g.beginPath();g.moveTo(x-r,v);g.lineTo(x+r,v);g.stroke()}})}
 line(s,ink,2.6);return s;
}
export function cross(x,y,h,c=leaf){
 for(const [col,w] of [[ink,h*.13+4],[c,h*.13]]){stroke([[x,y],[x,y-h]],col,w);stroke([[x-h*.27,y-h*.66],[x+h*.27,y-h*.66]],col,w);stroke([[x-h*.14,y-h*.85],[x+h*.14,y-h*.85]],col,w*.85);stroke([[x-h*.16,y-h*.25],[x+h*.16,y-h*.37]],col,w*.85)}
}
export function onion(x,y,r,{color='gold',drum=r*1.1,lit=true,mast=r*.95}={}){
 if(drum){const d=box(x-r*.62,y-2,r*1.24,drum);carve(d,{base:ivory,shade:bone,tone:'right',lw:2.6,gap:5,nick:r/3});
  const n=r>34?3:r>16?2:1;for(let i=0;i<n;i++)opening(x+(i-(n-1)/2)*r*1.24/n,y+drum*.88,r*(n>1?.24:.32),drum*.66,{light:lit,bars:r>30});
  stroke([[x-r*.68,y+drum*.02],[x+r*.68,y+drum*.02]],ink,r*.16+3);stroke([[x-r*.68,y+drum*.02],[x+r*.68,y+drum*.02]],leaf,r*.13)}
 const d='M'+(x-r*.6)+' '+y+'C'+(x-r*1.35)+' '+(y-r*.55)+' '+(x-r*.95)+' '+(y-r*1.25)+' '+(x-r*.28)+' '+(y-r*1.55)+'Q'+(x-r*.05)+' '+(y-r*1.7)+' '+x+' '+(y-r*2.05)+'Q'+(x+r*.05)+' '+(y-r*1.7)+' '+(x+r*.28)+' '+(y-r*1.55)+'C'+(x+r*.95)+' '+(y-r*1.25)+' '+(x+r*1.35)+' '+(y-r*.55)+' '+(x+r*.6)+' '+y+'Z';
 const s=shape(d),c={gold:[gold,bole,leaf],red:[red,wine,blaze],teal:[teal,deep,sage],blue:[blue,night,'#5b8ca3']}[color];
 fill(s,c[0]);
 within(s,()=>{for(let i=-6;i<=6;i++){
  const u=i/6,q=curve([[x+u*r*.6,y],[x+u*r*1.12,y-r*.6],[x+u*r*.62,y-r*1.25],[x+u*r*.12,y-r*1.62],[x,y-r*2]],8);
  cut(q,r*.075,i%2?c[1]:ink);cut(q.map(([a,b])=>[a-r*.055,b]),r*(u<0?.09:.05),u<.35?c[2]:c[0]);
 }
 if(u0(r))for(let i=0;i<r;i++){g.fillStyle=c[2];g.fillRect(x+vary(-1,.4)*r,y-rnd()*r*1.5,2.4,1.4)}});
 if(color!=='gold')within(s,()=>line(s,leaf,Math.max(3,r*.09)));
 line(s,ink,Math.max(2.4,r*.07));
 bead(x,y-r*2.05,r*.12);if(mast)cross(x,y-r*2.12,mast);
}
const u0=r=>r>18;
export function tent(x,y,w,h,{color='teal'}={}){
 const c={teal:[teal,deep,sage],red:[red,wine,blaze],gold:[gold,bole,leaf],blue:[blue,night,'#5b8ca3']}[color];
 const s=shape([[x-w/2,y],[x-w*.1,y-h*.8],[x,y-h],[x+w*.1,y-h*.8],[x+w/2,y]]);fill(s,c[0]);
 within(s,()=>{
  fill(shape([[x+w*.16,y],[x,y-h],[x+w/2,y]]),c[1]);
  for(let v=y;v>y-h;v-=Math.max(7,h/14)){const q=(y-v)/h;walk([[x-w/2*(1-q),v],[x+w/2*(1-q),v]],Math.max(6,w/10),(a,b)=>stroke(ring(a,b-3,Math.max(3,w/20),Math.max(4,h/26),0,3.14,8),a<x?c[2]:c[0],1.6))}
  for(const u of [-.5,-.17,.17,.5]){stroke([[x+w*u,y],[x,y-h]],ink,4.4);stroke([[x+w*u,y],[x,y-h]],leaf,2.1)}
 });
 line(s,ink,3);stroke([[x-w*.54,y],[x+w*.54,y]],ink,7);stroke([[x-w*.54,y],[x+w*.54,y]],leaf,3.4);bead(x,y-h,Math.max(3,w*.05));
}
export function tower(x,y,w,h,{base=ivory,shade=bone,roof='tent',color='teal',windows=2,flare=1.16,course,lit=true,cap=1,mast}={}){
 wall(x-w/2,y-h,w,h,{base,shade,course:course||clamp(w/6,9,20),long:clamp(w/3,16,42)});
 for(let i=0;i<windows;i++)opening(x-(windows>2&&i%2?w*.18:0),y-h*(.25+i*.62/windows)-w*.12,w*.2,w*.42,{light:lit,frame:w>60?3:2,bars:w>90});
 const fw=w*flare,fy=y-h,fh=w*.36;
 for(let i=0;i<Math.round(fw/14);i++){const a=x-fw/2+7+i*fw/Math.round(fw/14);carve(shape([[a-5,fy],[a+5,fy],[a+3,fy+11],[a-3,fy+11]]),{base,shade,lw:1.8,gap:4})}
 wall(x-fw/2,fy-fh,fw,fh,{base,shade,course:11,long:22});
 stroke([[x-fw/2,fy],[x+fw/2,fy]],leaf,3);
 if(roof==='merlon'||cap)merlons(x-fw/2,fy-fh,fw,{size:clamp(w*.15,8,18),base,shade,tail:base===red});
 const ry=fy-fh;
 if(roof==='tent')tent(x,ry-2,fw*.94,w*1.45,{color});
 if(roof==='onion')onion(x,ry-w*.42,w*.42,{color,drum:w*.44,mast});
 return ry;
}
export function column(x,top,base,w,{shaft=ivory,wet=false}={}){
 const s=box(x-w/2,top,w,base-top),r=shaft===red;
 fill(s,shaft);hatch(s,{angle:1.57,gap:5,w:3,tone:shades.round,color:r?wine:bole});
 hatch(s,{angle:1.57,gap:8,w:2,tone:u=>.55-Math.abs(u-.3)*2.4,color:r?blaze:'#fff0c6'});
 if(!r)stones(s,{course:w*1.05,long:w*2,c:umber,w:2,gaps:.12});else{stones(s,{course:w*.8,long:w*1.3,c:leaf,w:1.2,gaps:.5});nicks(s,(base-top)*w/420,leaf,9)}
 nicks(s,(base-top)*w/520,ink,8);line(s,ink,3.4);
 const c=w*.62,ch=w*1.02;
 const cap=shape('M'+(x-w*.5)+' '+(top+2)+'C'+(x-w*.55)+' '+(top-ch*.4)+' '+(x-c*1.25)+' '+(top-ch*.6)+' '+(x-c*1.25)+' '+(top-ch)+'H'+(x+c*1.25)+'C'+(x+c*1.25)+' '+(top-ch*.6)+' '+(x+w*.55)+' '+(top-ch*.4)+' '+(x+w*.5)+' '+(top+2)+'Z');
 gilt(cap,{tone:'right',angle:1.4,gap:4.5});
 for(const u of [-1,-.5,0,.5,1]){const l=curve([[x+u*w*.42,top],[x+u*c*.92,top-ch*.42],[x+u*c*1.12,top-ch*.82]],8);cut(l,t=>w*.17*Math.sin(t*3)+1.4,ink);cut(l,t=>w*.12*Math.sin(t*3)+.4,u<.4?shine:leaf);
  const q=x+u*c*1.02;stroke(ring(q,top-ch*.82,w*.085,w*.085,0,5,14),ink,3);stroke(ring(q,top-ch*.82,w*.075,w*.075,0,5,14),shine,1.6)}
 const slab=box(x-c*1.42,top-ch*1.26,c*2.84,ch*.3);carve(slab,{base:ivory,shade:bone,tone:'right',lw:3,nick:9});
 walk([[x-c*1.4,top-ch*1.11],[x+c*1.4,top-ch*1.11]],w*.22,(a,b)=>{g.fillStyle=red;g.beginPath();g.arc(a,b,w*.045,0,7);g.fill()});
 for(const [dy,k] of [[0,1.18],[w*.1,1.1]]){stroke([[x-w*k/2,top+dy+2],[x+w*k/2,top+dy+2]],ink,w*.1+3);stroke([[x-w*k/2,top+dy+2],[x+w*k/2,top+dy+2]],leaf,w*.08)}
 if(!wet){const b=box(x-w*.66,base-w*.28,w*1.32,w*.3);gilt(b,{tone:'right'});carve(box(x-w*.8,base-w*.02,w*1.6,w*.26),{base:ivory,shade:bone,nick:6})}
 return top-ch*1.26;
}
// An ornamented round arch from one springing point to the other.
export function arch(x0,x1,y,{w=34,ground=red,motif='vine',rise=1,inner=true}={}){
 const cx=(x0+x1)/2,r=Math.abs(x1-x0)/2;
 if(inner)voussoirs(cx,y,r-w*1.02,w*.42,{ry:rise});
 band(ring(cx,y,r,r*rise,Math.PI,Math.PI*2,60),w,{ground,motif});
}

// ---- land
export function hill(top,{base=teal,face=deep,cap=ivory,gildings=.35,slant=1.9,foot=H+20,capH=26}={}){
 const pts=curve(top,9),s=shape([...pts,[pts.at(-1)[0],foot],[pts[0][0],foot]]);
 fill(s,base);
 hatch(s,{angle:slant,gap:9,w:6,tone:(u,v,x,y)=>noise(x/34,y/140)*1.3-.28,color:face,rough:.7});
 hatch(s,{angle:slant,gap:15,w:4,tone:(u,v,x,y)=>noise(x/26+5,y/120)*1.1-.42,color:ink,rough:.9});
 hatch(s,{angle:slant+.04,gap:19,w:3,tone:(u,v,x,y)=>noise(x/30+40,y/70)*1.1-.86+gildings,color:gold,rough:.9});
 if(cap){
  const low=pts.map(([x,y],i)=>[x,y+capH*(.45+noise(x/19,3)*1.1)+(i%3?0:4)]);
  const c=shape([...pts,...low.reverse()]);fill(c,cap);nicks(c,c.b[2]/9,umber,9,.2);
  hatch(c,{angle:.3,gap:6,w:2,tone:(u,v,x,y)=>noise(x/20,y/9)*.8-.25,color:bone});
  line(shape(low,false),gold,2.2);line(shape(low.map(([x,y])=>[x,y+2.4]),false),ink,2.4);
 }
 line(shape(pts,false),ink,3.4);if(!cap)line(shape(pts.map(([x,y])=>[x,y+3]),false),leaf,2.2);
}
export function crag(pts,{base=teal,face=deep,cap=null,light=sage,slant=1.75}={}){
 const s=shape(pts);fill(s,base);
 hatch(s,{angle:slant,gap:10,w:6,tone:(u,v,x,y)=>noise(x/30,y/150)*1.3-.3+u*.2,color:face,rough:.7});
 hatch(s,{angle:slant-.1,gap:15,w:3.4,tone:(u,v,x,y)=>noise(x/24+8,y/100)*1.1-.4-u*.3,color:light,rough:.8});
 hatch(s,{angle:slant,gap:17,w:3.6,tone:(u,v,x,y)=>noise(x/28+5,y/90)*1.1-.42,color:ink,rough:.9});
 hatch(s,{angle:slant,gap:23,w:2.6,tone:(u,v,x,y)=>noise(x/30+40,y/60)*1.1-.55,color:leaf,rough:.9});
 line(s,ink,4);
}
export function cypress(x,y,h,w=h*.24){
 const n=9,l=[],r=[];
 for(let i=0;i<=n;i++){const t=i/n,q=w/2*Math.sin(Math.PI*(t*.86+.1))**.8*(1-t*.35);l.push([x-q-(i%2?0:w*.13),y-h*t]);r.push([x+q+(i%2?0:w*.13),y-h*t])}
 const s=shape([...l,[x,y-h*1.08],...r.reverse()]);fill(s,'#0a2320');
 within(s,()=>{for(let i=0;i<h/6;i++){const t=rnd(),q=vary(-.5,.5)*w;cut([[x+q*(1-t*.7),y-h*t],[x+q*1.15*(1-t*.7),y-h*t-h*.05],[x+q*.9*(1-t*.7),y-h*t-h*.1]],vary(1.2,2.6),pick([gold,teal,teal,ink]))}});
 line(s,ink,3.6);line(s,gold,1.5);
}
export function tree(x,y,s,{color=blaze,light=leaf,lean=0,leaves=150,dark=wine}={}){
 at(x,y,s,()=>{
  const limbs=[[[0,0],[-6,-50],[lean*30+4,-100],[lean*60-40,-160]],[[lean*18+2,-84],[lean*40+34,-130],[lean*60+70,-168]],[[lean*10-3,-66],[-44+lean*30,-104],[-84+lean*40,-126]],[[lean*30+4,-100],[lean*50+14,-150],[lean*66+10,-196]]];
  for(const l of limbs){const p=curve(l,10);cut(p,t=>mix(24,5,t)+5,ink);cut(p,t=>mix(24,5,t),umber);cut(p.map(([a,b])=>[a-3,b]),t=>mix(6,1.4,t),gold)}
  stroke(curve([[-22,6],[0,-8],[26,6]],8),ink,8);
  const mass=[[-90,-138,50],[-40,-176,58],[16,-206,56],[70,-178,52],[104,-138,38],[6,-150,46]];
  for(const pass of [0,1])for(const [a,b,r] of mass){
   for(let i=0;i<leaves/5;i++){
    const t=rnd()*6.28,d=Math.sqrt(rnd())*r*(pass?.96:1.1),px=a+lean*60+Math.cos(t)*d,py=b+Math.sin(t)*d*.78,q=vary(8,14);
    at(px,py,q/8,()=>{g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(0,-7,9,0);g.quadraticCurveTo(0,7,-8,0);g.fillStyle=pass?pick(Math.sin(t)<.3?[light,color,color,color]:[color,dark,color]):dark;g.strokeStyle=ink;g.lineWidth=2.6;g.stroke();g.fill();if(pass){g.strokeStyle=bole;g.lineWidth=1;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.stroke()}},vary(-1.2,1.2)+.6);
   }
  }
 });
}

// ---- fire
export function tongue(x,y,h,w,{lean=0,phase=rnd()*6,inks=[ink,wine,red,blaze,'#f79a26',shine]}={}){
 const mid=(k,top)=>Array.from({length:26},(_,i)=>{const t=i/25*top;return[x+lean*h*t*t+Math.sin(t*5.2+phase)*w*.42*t,y-h*t]});
 const prof=t=>Math.sin(Math.PI*Math.min(1,t*.78+.2))**1.1*(1-t*.55);
 [[1.28,1.02],[1.12,1],[.98,.98],[.66,.86],[.4,.7],[.2,.5]].forEach(([k,top],i)=>cut(mid(k,top),t=>w*k*prof(t)*(t>.98?.1:1),inks[i]));
 const v=mid(1,.92).map(([a,b])=>[a-w*.24,b]);cut(v.slice(4),1.8,leaf);
}
export function fire(x,y,w,h,{n=9,wind=.12}={}){
 const t=Array.from({length:n},(_,i)=>{const u=(i+.5)/n*2-1;return{x:x+u*w*.4,h:h*(1-Math.abs(u)**1.6*.55)*vary(.75,1.05),w:w/n*vary(1.7,2.5),lean:u*.32+wind+vary(-.1,.1),o:Math.abs(u)+rnd()*.5}}).sort((a,b)=>b.o-a.o);
 // The tall tongues first, then a low bright row.
 t.sort((a,b)=>b.h-a.h);for(const q of t)tongue(q.x,y,q.h,q.w,{lean:q.lean});
 for(let i=0;i<n*.8;i++){const u=(i+.5)/(n*.8)*2-1;tongue(x+u*w*.42,y+3,h*vary(.22,.42),w/n*1.3,{lean:u*.2+wind,inks:[wine,red,blaze,'#f79a26',leaf,shine]})}
 sparks(x,y-h*.8,w*1.2,h*.9,n*3);
}
export function sparks(x,y,w,h,n){for(let i=0;i<n;i++){const px=x+vary(-.5,.5)*w,py=y+vary(-.5,.5)*h,l=vary(2,9);cut([[px,py],[px+l*.3,py-l*.6],[px+l*.2,py-l*1.3]],vary(1.5,3.2),pick([leaf,blaze,shine]))}}
export function candle(x,y,w,h,{wax=red,cold=false}={}){
 const s=box(x-w/2,y-h,w,h);carve(s,{base:wax,shade:wax===red?wine:bone,light:wax===red?blaze:null,tone:'right',angle:1.57,gap:3.4,lw:2.4});
 for(const u of [-.3,.12,.36])cut([[x+u*w,y-h],[x+u*w,y-h*.8],[x+u*w,y-h*vary(.5,.75)]],t=>w*.2*(1-t)+1.5,wax===red?blaze:'#fff3cf');
 glow(x,y-h-w*1.2,w*3.6,cold?'150,214,186':'238,170,66',.3);
 tongue(x,y-h+1,w*2.7,w*.95,{phase:0,inks:cold?[ink,teal,jade,pale,ivory,'#fffbe0']:[ink,red,blaze,leaf,shine,'#fffbe0']});
}
export function candles(x,y,n,{w=13,h=60,spread=w*2.1,cold=false,wax=red}={}){
 const l=Array.from({length:n},(_,i)=>[i-(n-1)/2,h*vary(.55,1.1)]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));
 for(const [i,q] of l)candle(x+i*spread,y,w*vary(.85,1.1),q,{cold,wax});
}
export function brazier(x,y,s,{lit=true,h=150}={}){
 at(x,y,s,()=>{
  for(const u of [-1,1]){const l=curve([[u*6,-h*.62],[u*14,-h*.3],[u*42,0]],10);cut(l,()=>11,ink);cut(l,()=>6,gold)}
  stroke([[0,-h*.65],[0,0]],ink,11);stroke([[0,-h*.65],[0,0]],leaf,5);
  if(lit)fire(0,-h*.92,104,150,{n:7});
  const b=shape('M-62 '+(-h*.95)+'Q-54 '+(-h*.5)+' 0 '+(-h*.5)+'Q54 '+(-h*.5)+' 62 '+(-h*.95)+'Z');gilt(b,{tone:'right',angle:1.3});
  for(let i=-4;i<=4;i++)cut(curve([[i*12,-h*.92],[i*9,-h*.65],[i*3,-h*.52]],6),4,i%2?bole:shine);
  band([[-66,-h*.96],[66,-h*.96]],15,{motif:'bead',step:12});
 });
}
export function lantern(x,y,s){at(x,y,s,()=>{glow(0,28,84);stroke(ring(0,-6,9),ink,6);stroke(ring(0,-6,9),leaf,3);gilt(shape([[-18,10],[0,-4],[18,10]]));const b=box(-14,10,28,34);fill(b,leaf);tongue(0,42,28,11,{phase:0,inks:[red,blaze,leaf,shine,'#fff','#fff']});for(const u of [-14,0,14])stroke([[u,10],[u,44]],ink,u?5:2.4);line(b,ink,4);gilt(box(-18,43,36,8))})}

// ---- iron and gold
export function chain(pts,size,{c=leaf,d=bole}={}){
 walk(pts,size*.82,(x,y,a,i)=>at(x,y,size/20,()=>{
  if(i%2){g.strokeStyle=ink;g.lineWidth=9;g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.strokeStyle=d;g.lineWidth=5;g.stroke();g.strokeStyle=c;g.lineWidth=2;g.stroke()}
  else{for(const [q,w] of [[ink,8.4],[d,5],[c,3]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.ellipse(0,0,12,7.4,0,0,7);g.stroke()}}
 },a));
}
export function gear(x,y,r,{teeth=14,spokes=6,turn=0}={}){
 const p=[];for(let i=0;i<teeth*4;i++){const a=turn+i/(teeth*4)*6.283,q=i%4<2?r:r*.87;p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}
 const s=shape(shape(p).d+disc(x,y,r*.66).d);g.save();g.clip(s.p,'evenodd');gilt(disc(x,y,r*1.02),{lw:0});g.restore();
 line(s,ink,4);stroke(ring(x,y,r*.77),bole,3);
 for(let i=0;i<spokes;i++){const a=turn+i*6.283/spokes;const l=[[x+Math.cos(a)*r*.1,y+Math.sin(a)*r*.1],[x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68]];stroke(l,ink,r*.15+5);stroke(l,gold,r*.15);stroke(l,leaf,r*.05)}
 gilt(disc(x,y,r*.2));rosette(x,y,r*.13);
}
export function crown(x,y,w,{h=w*.62,points=5,gems=red}={}){
 const p=[[x-w/2,y]];for(let i=0;i<points;i++){const u=i/(points-1)-.5,px=x+u*w*1.16,top=y-h*(1-Math.abs(u)*.35);p.push([px,top]);if(i<points-1)p.push([x+(u+.5/(points-1))*w*1.05,y-h*.42])}
 p.push([x+w/2,y]);
 const back=shape(ring(x,y-h*.05,w*.5,w*.1));fill(back,umber);line(back,ink,3);
 const s=shape([...p,...ring(x,y,w/2,w*.09,0,Math.PI,20)]);gilt(s,{tone:'right',angle:1.3,nick:20});
 for(let i=0;i<points;i++){const u=i/(points-1)-.5;bead(x+u*w*1.16,y-h*(1-Math.abs(u)*.35),w*.034,shine);cut([[x+u*w*1.02,y-h*.24],[x+u*w*1.08,y-h*.5],[x+u*w*1.14,y-h*(.9-Math.abs(u)*.35)]],w*.02+1,bole)}
 const b=ring(x,y-w*.035,w*.5,w*.09,Math.PI*.985,Math.PI*.015,40);band(b,w*.13,{ground:wine,motif:'bead',step:w*.085});
 for(const u of [-.3,0,.3]){const gx=x+u*w,gy=y+w*.085*Math.sqrt(1-u*u*3.4)-w*.035;const j=shape([[gx-w*.05,gy],[gx,gy-w*.055],[gx+w*.05,gy],[gx,gy+w*.055]]);carve(j,{base:gems,shade:wine,light:blaze,tone:'ball',gap:3,lw:2.4})}
}
export function banner(x,y,w,h,{dir=1,c=red,d=wine}={}){
 const t=Array.from({length:20},(_,i)=>{const u=i/19;return[x+dir*u*w,y+Math.sin(u*6.5)*h*.2+u*h*.1]}),b=t.map(([a,q],i)=>[a,q+h*(1-i/19*.45)]).reverse();b[0][0]-=dir*w*.16;
 const s=shape([...t,...b]);carve(s,{base:c,shade:d,light:blaze,tone:(u,v,a)=>Math.sin((a-x)/w*6.5*dir)*.6+.1,angle:1.5,gap:5,lw:3});
 within(s,()=>line(s,leaf,6));line(s,ink,3);
}
export function pole(x,y,h,w=6){stroke([[x,y],[x,y-h]],ink,w+4);stroke([[x,y],[x,y-h]],gold,w);stroke([[x-w*.2,y],[x-w*.2,y-h]],shine,w*.25);bead(x,y-h,w*.9)}

// ---- people, seen from behind and small. Mara wears red and a long plait.
export function person(x,y,h,{cloak=red,dark=wine,light=blaze,hair=umber,braid=false,wind=.35,arm=null,hood=false,facing=1}={}){
 at(x,y,h/100,()=>{
  g.scale(facing,1);
  for(const u of [-7,6])carve(shape([[u-5,-22],[u+5,-22],[u+5,-2],[u+8,2],[u-6,2]]),{base:umber,shade:ink,lw:2.6,gap:4});
  if(arm){stroke([[22,2],[22,-116]],ink,7);stroke([[22,2],[22,-116]],gold,3.4);if(arm==='spear')carve(shape([[22,-134],[29,-114],[22,-108],[15,-114]]),{base:ivory,shade:bone,lw:2.4,gap:3});
   if(arm==='staff'){gilt(disc(22,-120,9),{lw:2.6});star(22,-120,17,shine)}
   if(arm==='lamp')lantern(22,-112,.55);
   if(arm==='bow'){stroke(curve([[30,-112],[46,-76],[46,-52],[30,-14]],8),ink,6);stroke(curve([[30,-112],[46,-76],[46,-52],[30,-14]],8),gold,3)}}
  const c=shape('M-9 -80C-22 -72 -24 -40 '+(-28-wind*18)+' '+(-12+wind*4)+'Q-14 -6 -4 -10Q8 -4 24 -12C22 -40 20 -72 9 -80Z');
  carve(c,{base:cloak,shade:dark,light,tone:(u,v)=>Math.abs(Math.sin(u*9+v*2))*.9-.25,angle:1.65,gap:4,w:2.6,lw:3});
  if(wind>.5){const f=shape('M-14 -66C-34 -60 -56 -66 '+(-60-wind*26)+' -52C-62 -40 -48 -34 -40 -26Q-26 -30 -20 -18Z');carve(f,{base:cloak,shade:dark,light,tone:(u,v)=>Math.sin(v*11)*.6,angle:.2,gap:4,lw:3});within(f,()=>line(f,leaf,4));line(f,ink,2.6)}
  within(c,()=>{line(c,leaf,5)});line(c,ink,2.8);for(const u of [-8,2,11])cut([[u*.4,-70],[u,-44],[u*1.5,-16]],2.4,dark);
  if(arm){const a=shape('M8 -72Q24 -66 25 -56L20 -50Q12 -56 6 -58Z');carve(a,{base:cloak,shade:dark,lw:2.6,gap:4})}
  if(hood){carve(shape('M-11 -76C-15 -98 -6 -104 1 -104C10 -104 14 -92 11 -76Z'),{base:cloak,shade:dark,light,tone:'right',gap:4,lw:2.8})}
  else{carve(disc(0,-89,9.6,11.4),{base:hair,shade:ink,light:bole,tone:'right',angle:1.3,gap:3.4,lw:2.6});stroke(ring(0,-93,9.6,4,.1,3.04,12),ink,4);stroke(ring(0,-93,9.6,4,.1,3.04,12),leaf,2.2)}
  if(braid){const b=curve([[0,-82],[-5-wind*6,-66],[-3-wind*20,-50],[-8-wind*26,-36]],9);cut(b,t=>8.4-t*3,ink);cut(b,t=>5.4-t*2,'#6b2a10');walk(b,4.4,(p,q,a)=>at(p,q,1,()=>stroke([[-1,-2.4],[2,0],[-1,2.4]],ink,1.3),a));bead(...b.at(-1),2.6)}
 });
}
export const company=(x,y,h,{gap=.62,wind=.6,lamp=false}={})=>{
 person(x-h*gap,y-h*.02,h*.95,{cloak:'#2d6a45',dark:deep,light:sage,arm:'bow',wind:.2,hair:umber});
 person(x+h*gap,y-h*.03,h*.97,{cloak:blue,dark:night,light:'#5b8ca3',arm:'staff',wind:.2,hair:bone});
 person(x,y,h*1.06,{braid:true,arm:lamp?'lamp':'spear',wind});
};
// ---- bone
export function skull(x,y,s,{eye=null,jaw=true,tilt=0,base=ivory}={}){
 at(x,y,s/100,()=>{
  if(jaw){const j=shape('M-30 28Q-34 62 -16 72Q0 78 16 72Q34 62 30 28Z');carve(j,{base,shade:bole,tone:'right',gap:6,lw:4})}
  const c=shape('M0 -62C-44 -62 -56 -30 -52 -4C-50 12 -42 16 -38 26Q-36 40 -24 40L-20 50H20L24 40Q36 40 38 26C42 16 50 12 52 -4C56 -30 44 -62 0 -62Z');
  carve(c,{base,shade:bole,tone:'ball',angle:1.1,gap:6,w:3,lw:4.4,nick:14});
  for(const u of [-1,1]){const e=shape('M'+u*8+' 2C'+u*10+' -14 '+u*38+' -18 '+u*39+' 0C'+u*39+' 18 '+u*14+' 20 '+u*8+' 2Z');fill(e,ink);line(e,ink,3);if(eye){g.fillStyle=eye;g.beginPath();g.arc(u*23,1,7,0,7);g.fill();g.fillStyle='#fff8d8';g.beginPath();g.arc(u*23,1,3,0,7);g.fill()}cut(curve([[u*6,-10],[u*24,-24],[u*44,-12]],7),4,bole)}
  fill(shape('M0 8C-4 14 -9 24 -8 28L-2 25L0 21L2 25L8 28C9 24 4 14 0 8Z'),ink);
  for(const u of [-1,1]){
   cut(curve([[u*12,24],[u*28,22],[u*44,12]],7),3.4,bole);cut(curve([[u*14,28],[u*26,29],[u*35,24]],7),2.4,bole);cut(curve([[u*47,-22],[u*42,-8],[u*46,6]],7),3,bole);
   for(let q=0;q<5;q++)cut([[u*(13+q*5),21-q*1.3],[u*(15+q*5),28-q],[u*(14+q*4.4),34-q*1.6]],1.5,bole);
   for(let q=0;q<4;q++)cut(curve([[u*(8+q*2),-14-q*3.6],[u*24,-28-q*3],[u*(42-q),-17-q*4.5]],7),1.3,bole);
  }
  for(const c of [[[-14,-60],[-9,-48],[-15,-42],[-8,-30]],[[26,-54],[21,-44],[27,-37]],[[-34,-46],[-28,-40],[-31,-33]]]){cut(c,2.2,ink);cut(c.map(([a,b])=>[a+1.4,b+.6]),1,'#fff2cd')}
  for(let i=-3;i<=3;i++){const t=box(i*6-2.8,36,5.6,13);fill(t,'#fff0c4');line(t,ink,2.2);if(jaw){const l=box(i*6-2.6,51,5.2,10);fill(l,ivory);line(l,ink,2)}}
 },tilt);
}

// Columns that carry painted arches, standing in the flood or on a floor.
export function arcade(xs,y,base,{w=44,ground=red,motif='vine',shaft=ivory,wet=true,rise=1}={}){
 for(let i=0;i<xs.length-1;i++)arch(xs[i],xs[i+1],y-w*1.2,{w:w*.86,ground,motif,rise});
 for(const x of xs)column(x,y,base,w,{shaft,wet});
}
// A dim gallery behind the figures: engraved in teal and thin gold only.
export function dim(xs,y,base,{w=26,light=true,rise=1.05,back='#07302f',color=teal,cap=sage,shade=deep,glass=null}={}){
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i],b=xs[i+1],cx=(a+b)/2,r=(b-a)/2;
  const s=shape([[a,base],...ring(cx,y,r,r*rise,Math.PI,Math.PI*2,30),[b,base]]);
  fill(s,back);hatch(s,{angle:1.5,gap:9,w:3.4,tone:(u,v)=>.62-v*.5,color:ink});
  if(light){const q=opening(cx,y+(base-y)*.62,r*.8,r*1.25+(base-y)*.2,{pointed:true,bars:false});if(glass)fill(q,glass);hatch(q,{angle:.75,gap:9,w:2,tone:()=>.5,color:bole});hatch(q,{angle:-.75,gap:9,w:2,tone:()=>.5,color:bole});stroke(ring(cx,y+(base-y)*.2,r*.62,r*.86,Math.PI*1.02,Math.PI*1.98,24),gold,1.8)}
  for(const [q,c,l] of [[1,ink,w*.9],[1,color,w*.62],[1.03,gold,2],[.955,gold,1.6]])stroke(ring(cx,y,r*q,r*rise*q,Math.PI,Math.PI*2,40),c,l);
  walk(ring(cx,y,r,r*rise,Math.PI,Math.PI*2,40),w*1.1,(x,z)=>{g.fillStyle=gold;g.beginPath();g.arc(x,z,2,0,7);g.fill()});
 }
 for(const x of xs){const s=box(x-w/2,y,w,base-y);fill(s,color);hatch(s,{angle:1.57,gap:5,w:3,tone:shades.round,color:ink});stones(s,{course:w,long:w*2,c:gold,w:1,gaps:.4});line(s,ink,3);const c=shape([[x-w*.5,y],[x-w*.95,y-w*.8],[x+w*.95,y-w*.8],[x+w*.5,y]]);carve(c,{base:cap,shade,lw:3,gap:4});line(c,gold,1.4)}
}
export function censer(x,y,s){at(x,y,s,()=>{for(const u of [-20,0,20])chain([[0,-120],[u,0]],8);gilt(shape('M-30 0Q-32 40 0 46Q32 40 30 0Z'),{gap:4});gilt(shape('M-30 0Q-20 -30 0 -34Q20 -30 30 0Z'),{gap:4});cross(0,-34,22);band([[-32,0],[32,0]],12,{motif:'bead',step:9})})}
// A figure on the far side of the dark: only its eyes catch the light.
export function eyes(x,y,s,c='#8fe6c6'){for(const u of [-1,1]){fill(shape('M'+(x+u*s*.3)+' '+y+'Q'+(x+u*s*.8)+' '+(y-s*.55)+' '+(x+u*s*1.35)+' '+(y-s*.3)+'Q'+(x+u*s*.9)+' '+(y+s*.35)+' '+(x+u*s*.3)+' '+y+'Z'),c);bead(x+u*s*.8,y-s*.1,s*.14,ink)}}

// Soft light on the ink, with a few scratched rays.
export function glow(x,y,r,c='238,170,66',a=.34){
 const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(.5,'rgba('+c+','+a*.36+')');q.addColorStop(1,'rgba('+c+',0)');
 g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 const n=Math.round(clamp(r/4,9,26));for(let i=0;i<n;i++){const t=(i+rnd()*.6)*6.283/n,d=r*vary(.42,.56),e=d+r*vary(.08,.26);g.globalAlpha=.6;cut([[x+Math.cos(t)*d,y+Math.sin(t)*d],[x+Math.cos(t)*(d+e)/2,y+Math.sin(t)*(d+e)/2],[x+Math.cos(t)*e,y+Math.sin(t)*e]],1.5,'rgb('+c+')');g.globalAlpha=1}
}
// A closed outline from its right half, listed from the top down.
export function sym(cx,half,n=10){const r=curve(half,n);return shape([...r,...flip(r,cx).reverse()])}
// Radial flames, for a mane or a sun.
export function blazeRing(cx,cy,r,h,n,{a=0,b=6.283,w=h*.42,sway=.18}={}){
 const l=Array.from({length:n},(_,i)=>i).sort(()=>rnd()-.5);
 for(const i of l){const t=a+(b-a)*(i+.5)/n;at(cx+Math.cos(t)*r,cy+Math.sin(t)*r,1,()=>tongue(0,0,h*vary(.72,1.16),w*vary(.85,1.2),{lean:vary(-sway,sway)}),t+Math.PI/2)}
}
export function plate(s,opt={}){return carve(s,{base:iron,shade:ink,light:'#4a5850',tone:'right',angle:1.35,gap:7,w:4,lw:4.6,nick:20,...opt})}
export function rivets(pts,gap=22,r=4){walk(pts,gap,(x,y)=>bead(x,y,r))}
export function beam(a,b,w,{c=bole,d=umber,l=gold}={}){stroke([a,b],ink,w+7);stroke([a,b],d,w);const n=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/n,ny=(b[0]-a[0])/n;for(const [o,k,col] of [[-.12,.62,c],[.3,.1,ink],[-.3,.12,l],[.05,.06,ink]])stroke([[a[0]+nx*o*w,a[1]+ny*o*w],[b[0]+nx*o*w,b[1]+ny*o*w]],col,w*k)}
export function flag(x,y,h,s,c){pole(x,y,h);banner(x+3,y-h+8,s,s*.36,{c,d:c===red?wine:night})}
