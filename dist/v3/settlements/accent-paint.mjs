// Chased foil, a dark bole under the rim, then ivory on the high points.
// Everything sits outside the likeness or emblem that earned the accent.
// The largest plate is under 360 CSS pixels and only exists for one turn
// of the ornament. The regular scene and the UI stay untouched.
const {PI,cos,sin,min,max}=Math,turn=PI*2;
const gold='#ffc44b',pale='#fff3b7',bole='#733415',red='#b22e1b',leaf='#17856e';
const sat=x=>min(1,max(0,x));
const rise=t=>1-(1-sat(t))**3;
const fade=(lo,hi,t)=>{const u=sat((t-lo)/(hi-lo));return u*u*(3-2*u)};
const at=(r,a)=>[r*cos(a),r*sin(a)];
export const lengths={hire:847,job:774,gear:558,skill:488,craft:699,buy:471,sell:471,gem:583,relic:631};

function pin(g,x,y,w,c=gold){
 g.beginPath();g.arc(x,y,w,0,turn);g.fillStyle=c;g.fill();
}
function polygon(g,points,fill,edge,width=1){
 g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
 g.closePath();g.fillStyle=fill;g.fill();
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
function rim(g,r,a,b,width,color){
 g.beginPath();g.arc(0,0,r,a,b);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
function glow(g,x,y,r,tone){
 const halo=g.createRadialGradient(x,y,0,x,y,r);
 halo.addColorStop(0,tone);halo.addColorStop(.33,tone+'62');halo.addColorStop(1,tone+'00');
 g.fillStyle=halo;g.fillRect(x-r,y-r,2*r,2*r);
}
function flare(g,x,y,r,a=0){
 if(r<.1)return;
 g.save();g.translate(x,y);g.rotate(a);
 glow(g,0,0,r*1.35,'#ffb631');
 for(let i=0;i<4;i++){
  const h=r*(i%2?.726:1);
  polygon(g,[[0,-h],[h*.18,0],[-h*.18,0]],gold);
  polygon(g,[[0,-h],[0,0],[-h*.12,0]],pale);
  g.rotate(PI/2);
 }
 pin(g,0,0,r*.141,'#fffde6');g.restore();
}
function stone(g,x,y,size,c){
 g.save();g.translate(x,y);g.scale(size,size);
 polygon(g,[[0,-1.23],[1,0],[0,1.23],[-1,0]],gold,bole,.119);
 polygon(g,[[0,-.872],[.674,0],[0,.872],[-.674,0]],c);
 polygon(g,[[-.666,0],[0,-.872],[.056,-.004]],'#ffeed484');
 g.restore();
}

// A pair of laurel sprays open from a garnet under the portrait.
function welcome(g,t){
 const grow=rise(t/.65),rev=rise(t/.52);
 const base=PI/2,r=64;
 for(let side of [-1,1]){
  g.save();g.scale(side,1);
  const a=base-2.773*rev;
  rim(g,r,a,base,6,bole);rim(g,r,a,base,3.8,gold);rim(g,r+1,a,base,1.34,pale);
  for(let i=0;i<10;i++){
   const k=i/10,theta=base-.133-2.542*k,span=rise((t-.271*k)/.311);
   if(span<=.02)continue;
   g.save();g.translate(...at(r,theta));g.rotate(theta-PI/2);
   for(const s of [-1,1]){
    g.save();
    const l=span*(1-.316*k);
    g.scale(l*(s<0?.85:1),s*l*(s<0?.71:1));g.rotate(.195+.234*span);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(8.7,-2.61,17,8.48);
    g.quadraticCurveTo(4.41,10,0,0);g.fillStyle=i%3||s<0?gold:leaf;
    g.fill();g.lineWidth=1.27;g.strokeStyle=bole;g.stroke();
    g.beginPath();g.moveTo(.4,1.2);g.quadraticCurveTo(5,5,16.3,8.06);
    g.lineWidth=1.74;g.strokeStyle=pale;g.stroke();
    g.restore();
   }
   if(i%3===0)pin(g,.571,.214,2.52,red);
   g.restore();
  }
  g.restore();
 }
 stone(g,0,64,10*grow,red);
 flare(g,0,-65,grow*(16+5*sin(PI*t)),0);
 for(const s of [-1,1])flare(g,58*s,-42,10*sin(PI*t),.161*s);
}

function vocation(g,t){
 const n=28,draw=rise(t/.48);
 const foil=g.createLinearGradient(-55,-46,42,63);
 for(const [u,c] of [[0,gold],[.217,pale],[.428,'#da8422'],[.654,'#ffda67'],[.879,pale],[1,gold]])foil.addColorStop(u,c);
 for(let i=0;i<n;i++){
  const k=i*turn/n;
  const r=62+draw*(i%2?12:i%7?23:33);
  g.save();g.rotate(k);
  polygon(g,[[62,-2.6],[r,0],[62,2.6]],i%2?gold:pale,bole,.84);
  polygon(g,[[62,0],[r,0],[62,2.4]],'#cd721d');
  if(i%2===0)pin(g,r+4,1.26,1.7);
  g.restore();
 }
 for(const s of [-1,1]){
  const a=PI/2-PI*draw;
  g.save();g.scale(s,1);
  rim(g,60.5,a,PI/2,8.4,bole);
  rim(g,60.5,a,PI/2,6.6,foil);
  rim(g,60.5,a,PI/2,2.6,'#a74d19');
  rim(g,52.61,a,PI/2,1.43,pale);
  for(let j=0;j<20*draw;j++)pin(g,...at(60.5,PI/2-PI*j/20),1.24,pale);
  g.restore();
 }
 for(let i=0;i<4;i++)stone(g,...at(60.5,PI*i/2),i%2?8.82:6.14,i%2?red:leaf);
 flare(g,...at(61,-PI/2-.514),5+17*sin(PI*t),-.31);
 flare(g,...at(61,1.029),12*sin(PI*t),.41);
}

// A blade catches the light on two edges in succession. A stone and a
// reliquary use the same setting with enamel at the four cardinal points.
function glint(g,t,kind){
 const tint=kind==='gem'?'#69e7ff':kind==='relic'?'#fcc162':kind==='skill'?'#77ffc5':'#fff4bf';
 const sweep=rise(t/.861);
 for(let i=0;i<2;i++){
  const head=-3.729+3.127*sweep+PI*i,lead=head-1.812*rise(t/.228);
  rim(g,62,lead,head,6.13,'#6b2e1bce');
  rim(g,62,lead,head,4.76,gold);
  rim(g,61,lead+.005,head,2.68,pale);
  rim(g,71,lead+.19,head+.031,1.69,tint);
  for(let j=0;j<6;j++)pin(g,...at(71,head-.046-.161*j),1.91-.146*j,tint);
  flare(g,...at(62,head),i?16:21,-.19+.44*t);
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  if(kind==='gem'||kind==='relic')stone(g,...at(65,a),7.4,kind==='gem'?leaf:red);
  flare(g,...at(79+j%2*4,a-.364),10*sin(PI*t),.142);
 }
}
function strike(g,t){
 const hit=rise(t/.235);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  const k=PI/2-2.274*hit;
  rim(g,58,k,PI/2,5.92,bole);
  rim(g,58,k,PI/2,3.83,gold);
  rim(g,54,k,PI/2,1.61,pale);
  for(let j=0;j<9;j++){
   const u=sat((t-j*.013)/.9),w=1-u;
   const x=38+j%3*8+u*(13+(j*29)%43),h=71+(j*37)%109;
   const y=4-u*h+96*u*u;
   polygon(g,[[x,y],[x+w*3,y+1],[x-11*w,y+21*w]],j%3?'#ffc348':'#fffed4');
   pin(g,x,y,2.74*w,j%2?'#ff8b23':pale);
  }
  g.restore();
 }
 flare(g,44,-31,24*sin(PI*t),.424);
 stone(g,0,58,8,red);
}

function crowns(g,t,mode){
 const path=mode==='buy'?1-t:t;
 for(const i of [-1,1]){
  g.save();
  g.translate(i*(26+32*path),13-66*path-35*sin(PI*path));
  g.rotate(i*.47*path);g.scale(.687+.313*Math.abs(cos(t*turn)),1);
  pin(g,0,0,17,bole);pin(g,0,-1,15,gold);pin(g,0,-1,10,'#b07532');
  rim(g,12,-PI,-.364,2.21,pale);
  polygon(g,[[-7,-6],[-3,-2],[0,-8],[3,-2],[7,-6],[5,4],[-5,4]],pale);
  pin(g,0,1,1.84,red);g.restore();
 }
 flare(g,0,-16,18*sin(PI*t),.17);
}

// Coordinates run from -125 to +125. A single light swells and leaves
// without replaying, including when a player enters several shops.
export function paint(g,kind,t){
 const scale=g.canvas.width/250;
 g.setTransform(scale,0,0,scale,125*scale,125*scale);
 g.clearRect(-125,-125,250,250);
 g.save();g.lineJoin=g.lineCap='round';
 g.globalAlpha=fade(0,.117,t)*(1-fade(.641,1,t));
 if(kind==='hire')welcome(g,t);
 else if(kind==='job')vocation(g,t);
 else if(kind==='craft')strike(g,t);
 else if(kind==='buy'||kind==='sell')crowns(g,t,kind);
 else glint(g,t,kind);
 g.restore();
}
