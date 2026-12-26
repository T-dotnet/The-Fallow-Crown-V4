// One filtered sheet per encounter. The marks are drawn in local square
// coordinates so that chips, joints and brush marks stay on their stones.
import {CanvasTexture} from '../../../shrine/vendor/three.module.min.js';
import {rng,TAU,cos,sin} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';

const black='141722',gold='d39949',gilt='ffe29c',chalk='f3efda';
const ink=(c,a=1)=>'#'+c+Math.round(255*a).toString(16).padStart(2,'0');
const path=(g,d,c,w=0,a=1)=>{
 const p=typeof d==='string'?new Path2D(d):d;
 if(w){g.strokeStyle=ink(c,a);g.lineWidth=w;g.stroke(p)}
 else{g.fillStyle=ink(c,a);g.fill(p)}
};
const rect=(g,x,y,w,h,c,a=1)=>{g.fillStyle=ink(c,a);g.fillRect(x,y,w,h)};
function ellipse(g,x,y,rx,ry,angle,c,a=1){
 g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);g.fillStyle=ink(c,a);g.fill();
}
function turn(g,x,y,angle,paint){
 g.save();g.translate(x,y);g.rotate(angle);paint();g.restore();
}
function wash(g,x,y,r,c,a){
 const fade=g.createRadialGradient(x,y,0,x,y,r);
 fade.addColorStop(0,ink(c,a));fade.addColorStop(1,ink(c,0));
 g.fillStyle=fade;g.fillRect(x-r,y-r,2*r,2*r);
}
// Split the fracture once or twice. A warm lip on the lower edge picks up
// the grazing light; only the deepest fissures take moss or molten iron.
function fracture(g,r,k,x,y,angle,len,deep,branch=true){
 const d=new Path2D();d.moveTo(x,y);
 let a=angle;
 for(let j=0;j<len;j++){
  const s=r(3,12);a=angle+r(-.65,.65);
  x+=s*cos(a);y+=s*sin(a);d.lineTo(x,y);
  if(branch&&j===Math.floor(len*.48))fracture(g,r,k,x,y,a+r(.7,1.25),Math.floor(len*.45),false,false);
 }
 g.save();g.translate(.6,1.25);path(g,d,chalk,1.9,.43);g.restore();
 path(g,d,k.ink,deep?3:1.2,.7);
 if(deep)path(g,d,k.edge[1],1.3,.76);
}
function stipple(g,r,tones,count,scale=1){
 for(let i=0;i<count;i++){
  const x=r(0,256),y=r(0,256),s=r(.3,1.7)*scale;
  ellipse(g,x,y,s*r(1,3.4),s,r(-.5,.12),r.pick(tones),r(.07,.38));
 }
}
function stone(g,r,k,index,name){
 const [low,mid,hi]=k.ground,hot=name==='foundry',royal=name==='court';
 const base=index===3||index===7?low:index===4?hi:mid;
 rect(g,0,0,256,256,base);
 for(let i=0;i<52;i++)wash(g,r(0,256),r(0,256),r(15,96),r.pick(k.ground),r(.18,.53));
 const border=15;
 for(let i=0;i<4;i++)turn(g,128,128,i*TAU/4,()=>{
  rect(g,-128,-128,256,border,black,.34);
  rect(g,-128,-113,256,2,hi,.48);
  for(let j=0;j<23;j++){
   const x=r(-115,115),h=r(1,9),s=r(2,13);
   path(g,'M'+x+' -114l'+s+' '+h+' 6 -'+h+'Z',r.pick([low,hi,k.ink]),0,.48);
  }
 });
 if(royal){
  for(let i=0;i<6;i++){
   const y=r(-15,290),d='M-16 '+y+'q80 -47 132 -31t160 -70';
   path(g,d,hi,8,.17);path(g,d,low,1.6,.35);
  }
 }
 for(let i=0;i<3;i++){
  const a=r(0,TAU),x=128+122*cos(a),y=128+122*sin(a);
  fracture(g,r,k,x,y,a+Math.PI,r(4,14),i===0&&index%2===1);
  if(!hot&&!royal)wash(g,x,y,68,r.pick(name==='desert'?['9c6034','c0732a','eece80']:['5a7941','3b6955','838644']),.32);
 }
 stipple(g,r,[low,k.ink,hi,chalk],430);
}

// The broad shapes survive the pullback. Fine engraving emerges on inspection.
function fillet(g,r,k,i,name){
 const hot=name==='foundry',royal=name==='court',deep=name==='crypt';
 for(let j=0;j<4;j++)turn(g,128,128,j*TAU/4,()=>{
  if(hot){
   path(g,'M-115 -115H114L101 -102H-102Z',k.ink);
   path(g,'M-100 -108H100',k.edge[1],4,.9);
   for(const x of [-90,-35,35,90]){
    rect(g,x-6,-116,12,21,'5c4440');
    ellipse(g,x,-109,4,4,0,gold,.75);
   }
   path(g,'M-110 -110h49l-49 49Z','382530');
   path(g,'M-107 -107h38l-38 38Z','a26437',3);
   ellipse(g,-95,-95,5,5,0,'cd9767');
  }else{
   const line=royal?'M-110 -110H-57L-41 -98H41L57 -110H110':'M-110 -110H110';
   path(g,line,k.edge[0],6,.74);path(g,line,royal?gold:chalk,1.7,.72);
   if(deep){
    path(g,'M-108 -108Q-54 -108 -82 -86Q-107 -69 -108 -108Z',k.edge[0],4,.75);
    ellipse(g,-94,-94,5,10,-.78,k.edge[2],.78);
    path(g,'M-99 -64Q-89 -76 -68 -69Q-76 -90 -64 -99',k.ink,2.5,.6);
   }else{
    path(g,'M-110 -110h39l-11 15 -10 3 -3 10 -15 11Z',k.edge[0],0,.77);
    path(g,'M-101 -101l14 6 -7 7Z',gilt);
   }
  }
 });
 if(i<6)return;
 const n=hot?8:royal?12:6;
 for(let j=0;j<n;j++)turn(g,128,128,j*TAU/n,()=>{
  if(hot)path(g,'M-17 -48L-12 -72H12L17 -48 -2 -38Z',gold,3,.55);
  else path(g,'M0 0Q-24 -30 0 -79Q24 -30 0 0Z',royal?gilt:k.edge[0],3,.48);
  path(g,'M0 -85l-4 9h8Z',k.edge[2],0,.85);
 });
 ellipse(g,128,128,11,11,0,k.edge[1],.85);
 ellipse(g,128,128,7,7,0,gilt,.62);
}

function cobbles(g,r,k){
 rect(g,0,0,256,256,k.ink);
 for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
  const x=14+(i+.5*(j%2))*76,y=14+j*38,c=r.pick(k.ground);
  turn(g,x,y,r(-.04,.04),()=>{
   const d='M2 9L10 2 68 1 75 8 74 28 68 36 7 35 1 28Z';
   path(g,d,c,0,r(.68,.94));
   path(g,'M2 26L4 9 12 4H65',chalk,3,.28);
   path(g,'M8 32L67 33 72 29',black,4,.25);
  });
 }
 for(let i=0;i<8;i++)wash(g,r(0,256),r(0,256),r(25,100),r.pick([k.ink,'87894d','a69265']),.4);
 stipple(g,r,[k.ink,chalk],600);
}
function grass(g,r,k,name){
 const dry=name==='gate',grey=name==='falls';
 const p=k.turf||(dry?['514a32','886a42','a99556','a3936d']:grey?['264637','495c39','5d8046','9ea355']:['35492e','546339','8c8d47','90935c']);
 rect(g,0,0,256,256,p[1]);
 for(let i=0;i<40;i++)wash(g,r(0,256),r(0,256),r(10,96),r.pick(p),.68);
 for(let j=0;j<130;j++){
  const x=r(0,256),y=r(0,256);
  for(let i=0;i<8;i++)ellipse(g,x+r(-13,13),y+r(-13,13),r(1,1.8),r(3,9),r(.24,1.25),r.pick(p),r(.3,.7));
 }
 for(let j=0;j<10;j++){
  const x=r(0,256),y=r(0,256),w=r(1,4);
  ellipse(g,x,y+1.8,w*2,w,-.18,k.ink,.6);ellipse(g,x,y,w*2,w,-.18,r.pick(['7b7561','b1b192','afa380']),.85);
 }
 stipple(g,r,[p[0],p[3],'ddc579'],540);
}

function sand(g,r){
 rect(g,0,0,256,256,'d49658');
 for(let i=0;i<36;i++)wash(g,r(0,256),r(0,256),r(15,86),r.pick(['bb7036','ffdd91','edba71']),.44);
 for(let j=0;j<20;j++){
  const y=j*19-118;
  const d='M-14 '+y+'q52 8 102 37t179 44';
  path(g,d,'894622',r(4,8),.17);
  g.save();g.translate(0,-3);path(g,d,'ffdfa0',r(1,3),.64);g.restore();
 }
 stipple(g,r,['8c502c','c57537','fff9b6'],950,.85);
}
// A galleon has no roof tiles. Spend that patch of the atlas on rosettes,
// capillaries and fine pigment cells that wrap round the mantle and arms.
function octopus(g,r){
 rect(g,0,0,256,256,'922433');
 for(let i=0;i<80;i++)wash(g,r(0,256),r(0,256),r(8,44),r.pick(['400f2b','f86238','ad1630']),.61);
 for(let i=0;i<112;i++){
  const x=r(8,248),y=r(8,248),s=r(1.7,7),a=r(0,TAU);
  ellipse(g,x,y,s,s*.8,a,'49142a',.91);
  ellipse(g,x,y,s*.79,s*.59,a,r.pick(['ff9348','f46a37','ffcf76']),.91);
  ellipse(g,x,y,s*.49,s*.36,a,'901638',.96);
 }
 stipple(g,r,['ffd997','3e0f2a','f45431'],2500,.68);
}
// Six physical planks per square. Line the grain up with the cuts even on
// the elbow of the boardwalk, including the 5.5% atlas gutter at each end.
function driftwood(g,r,ship){
 const knots=ship?'233441':'352325',light=ship?'d2dbb9':'e6ac64';
 rect(g,0,0,256,256,knots);
 for(let i=0;i<6;i++)turn(g,0,14+i*38,0,()=>{
  const x=r(41,210),y=r(11,26);
  rect(g,0,1,256,36,r.pick(ship?['6f8b90','758483','83978d','999c87']:['835538','643c24','805031','a77642']));
  for(let j=0;j<12;j++){
   const z=j*3.1+1,bend=(z<y?-1:1)*9*Math.exp(-Math.abs(z-y)/5);
   path(g,'M0 '+z+' Q'+(x-49)+' '+(z-1)+' '+(x-25)+' '+z+' q26 '+bend+' 50 0 T266 '+z,j%3?knots:light,r(.5,1.8),.46);
  }
  ellipse(g,x,y,8,2.7,.06,knots,.73);ellipse(g,x-1,y,4.2,1.2,.06,light,.57);
  rect(g,0,2,256,2,light,.63);rect(g,0,33,256,3,knots,.53);
 });
 stipple(g,r,[knots,light],510);
}
function boards(g,r,roof){
 const p=roof?['6e2e28','984839','ae5341','9b3b2f']:['583127','85503a','684234','956545'];
 rect(g,0,0,256,256,p[0]);
 for(let i=0;i<4;i++){
  const y=12+i*58;
  rect(g,0,y,256,56,r.pick(p.slice(1)));
  if(roof)for(let j=0;j<6;j++){
   const x=(j-.5*(i%2))*52;
   rect(g,x,y,3,56,black,.7);rect(g,x+4,y,4,56,'e9804a',.55);
   rect(g,x,y+42,52,10,p[0],.42);
  }else for(let j=0;j<17;j++)turn(g,0,y+r(0,56),0,()=>{
   path(g,'M0 0q65 '+r(-21,21)+' 140 0t116 -4',r.pick([black,'e6ad63']),r(.4,2),.44);
  });
  if(!roof)for(const x of [28,228])ellipse(g,x,y+27,3,3,0,black,.78);
  rect(g,0,y,256,3,'edb778',.51);rect(g,0,y+53,256,4,black,.47);
 }
 stipple(g,r,[black,'efc188'],350);
}

function damask(g,r,k,metal){
 const [low,c,high]=k.cloth;
 rect(g,0,0,256,256,metal?'977759':c);
 for(let j=-1;j<=5;j++)for(let i=-1;i<=4;i++)turn(g,12+i*58+(j%2)*29,12+j*58,0,()=>{
  const d='M0 -31C-3 -17 -29 -17 -29 0S-6 14 0 31C6 14 29 17 29 0S3 -17 0 -31Z';
  path(g,d,metal?'4d3021':low,4,.85);path(g,d,metal?gilt:high,1.65,.94);
  path(g,'M0 -21Q-10 -10 0 2Q10 -10 0 -21ZM0 19Q-7 -6 -17 -4Q-18 4 0 7Q18 4 17 -4Q7 -6 0 19Z',metal?gilt:gold,0,.85);
  ellipse(g,0,3,2.3,2.3,0,gilt);
 });
 for(let i=0;i<256;i+=3)rect(g,0,i,256,1,black,.12);
 stipple(g,r,[black,chalk],530);
}

export function sheet(name,k,siege){
 const canvas=document.createElement('canvas'),size=mobileDisplay()?128:256;
 canvas.width=canvas.height=4*size;
 const g=canvas.getContext('2d',{alpha:false}),r=rng(735);
 g.scale(size/256,size/256);
 g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<16;i++){
  g.save();g.translate((i%4)*256,(i>>2)*256);
  g.beginPath();g.rect(0,0,256,256);g.clip();
  if(i<8){
   if(siege&&i>=4&&i<6)cobbles(g,r,k);
   else{
    stone(g,r,k,i,name);
    if(!siege||i>5)fillet(g,r,k,i,name);
   }
  }else if(i===9&&name==='desert')sand(g,r);
  else if(i<10)grass(g,r,k,name);
  else if(i===10&&['swamp','forest','ship'].includes(name))driftwood(g,r,name==='ship');
  else if(i===11&&name==='ship')octopus(g,r);
  else if(i<12)boards(g,r,i===11);
  else if(i<14)damask(g,r,k,i===13);
  else{
   rect(g,0,0,256,256,i===14?'795248':'6d7879');
   for(let j=0;j<7;j++)fracture(g,r,k,r(0,256),r(0,256),r(0,TAU),r(3,16),false);
   stipple(g,r,[black,chalk],3200,1.42);
  }
  g.restore();
 }
 const map=new CanvasTexture(canvas);
 map.flipY=false;map.anisotropy=4;
 return map;
}
