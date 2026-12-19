// Actual battle cameras supply every character movement. The illuminated
// leaves use independent effects at the positions of metal, water and flame.
const {paper,stops,fill,shape,ruby,ring,smooth,ramp,windowed,lettering,write}=require('./scriptorium.cjs');
const {width:W,height:H,fps}=require('./timeline.cjs');
const {sin,cos,exp,PI}=Math;
let seed=86102;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const gauss=(x,mean,width)=>exp(-((x-mean)**2)/(width*width));
const mod=(n,d)=>(n%d+d)%d;
const stars=Array.from({length:165},()=>[rand()*W,rand()*H,rand(),rand()*2*PI]);
const rain=Array.from({length:332},()=>[rand()*1670,rand()*780,rand(),rand()]);
const maples=Array.from({length:13},()=>[rand()*1660,rand()*1040,rand(),rand()*2*PI]);
const puffCache=new Map();
function halo(c,x,y,rx,ry,rgb,opacity){
 if(opacity<.003)return;
 let plate=puffCache.get(rgb);
 if(!plate){
  plate=paper(180,180);const p=plate.getContext('2d');
  const g=p.createRadialGradient(90,90,0,90,90,90);
  for(const [at,value] of [[0,1],[.21,.69],[.51,.21],[.83,.025],[1,0]])g.addColorStop(at,'rgba('+rgb+','+value+')');
  fill(p,g,0,0,180,180);puffCache.set(rgb,plate);
 }
 c.save();c.globalAlpha*=Math.min(opacity,1);c.globalCompositeOperation='screen';
 c.drawImage(plate,x-rx,y-ry,2*rx,2*ry);c.restore();
}
function flash(c,opacity,rgb='255,227,168'){
 if(opacity>.001)fill(c,'rgba('+rgb+','+opacity+')');
}
function flare(c,x,y,k,cool=false){
 if(k<.005)return;
 const tone=cool?'117,194,249':'255,169,61';
 halo(c,x,y,69,51,tone,.52*k);halo(c,x,y,79,4,tone,.62*k);
 halo(c,x,y,5,39,tone,.51*k);halo(c,x,y,13,13,'255,248,213',k);
}
function darken(c,points,...axis){fill(c,stops(c.createLinearGradient(...axis),points))}
function vignette(c,intensity=.53){
 const grad=c.createRadialGradient(644,314,230,644,316,773);
 grad.addColorStop(0,'#00000000');grad.addColorStop(.52,'rgba(2,8,16,'+intensity*.15+')');
 grad.addColorStop(1,'rgba(2,8,16,'+intensity+')');fill(c,grad);
}
function lower(c,alpha=.72){
 darken(c,[[0,'#08101a00'],[.47,'rgba(4,12,22,'+alpha*.54+')'],[1,'rgba(1,8,14,'+alpha+')']],0,467,0,720);
}
function dust(c,t,count=93,k=1,dir=1){
 c.save();c.globalCompositeOperation='screen';
 c.fillStyle='#ffcb73';
 for(let i=0;i<count;i++){
  const [x0,y0,r,phase]=stars[i];
  const slow=.3+r*r;
  const x=mod(x0+t*dir*26*slow+12*sin(.7*t+phase),W+52)-26;
  const y=mod(y0-t*16*slow+9*cos(t*.5+phase),H+52)-26;
  const a=k*(.21+.53*r)*(.5+.5*cos(t*(.95+r)+phase));
  c.globalAlpha=a;const size=r>.95?3:r>.61?1.77:1.04;
  c.fillRect(x,y,size,size*(.61+.56*sin(t*.71+phase)));
  if(i<14&&a>.27)halo(c,x,y,22,17,'255,163,53',.51);
 }
 c.restore();
}
function storm(c,t){
 c.save();c.globalCompositeOperation='screen';c.lineWidth=.85;
 c.strokeStyle='#ffedcd';c.globalAlpha=.46;
 for(const [x0,y0,r,a] of rain){
  const y=mod(y0+t*(480+r*652),780)-25;
  const x=mod(x0-y*.397,1610)-100;
  const k=6+14*r;
  c.globalAlpha=.061+a*.29;
  c.beginPath();c.moveTo(x,y);c.lineTo(x-.397*k,y+k);c.stroke();
 }
 c.restore();
 const bright=gauss(t,.042,.062)+.39*gauss(t,.217,.078);
 halo(c,866,56,548,413,'201,228,255',bright);
 flash(c,.53*bright,'201,229,255');
 // The same warning is struck three times at the tower in the upper right.
 const bell=gauss(t,2.6,.165)+.69*gauss(t,3.32,.132)+.46*gauss(t,4.12,.115);
 halo(c,1140,206,153,181,'255,185,69',.48*bell);
 flare(c,1137,253,bell*.73);
 for(const [x,y] of [[482,638],[731,541],[628,507]])halo(c,x,y,95,89,'255,133,26',.53+.22*sin(t*16+x)+.13*sin(t*4));
 for(const [x,y,at] of [[234,512,.47],[482,650,1.63],[1114,452,3.35]]){
  const q=(t-at)*1.57;if(q<0||q>1)continue;
  c.save();c.globalAlpha=(1-q)*.7;
  for(let i=0;i<36;i++){
   const [u,v,r]=stars[i];
   const sx=x+(u-640)*q*.33,sy=y-355*q*(1-q)*r+(v-360)*.064;
   c.fillStyle='#e2f5f3';c.fillRect(sx,sy,r*3,1.5+r*3);
  }
  c.restore();
 }
}
function boat(c,t){
 const wave=sin(2.07*t);
 // Small gold reflections, confined to the open water behind the ferryman.
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<74;i++){
  const [x,y,r,p]=stars[i];
  const px=447+x*.21+wave*1.6,py=204+y*.197;
  c.globalAlpha=.36*(.5+.5*sin(p+t*3.1));
  c.fillStyle='#ffdc8a';c.fillRect(px,py,1+9*r,.5+1.5*r);
 }
 c.restore();
 halo(c,793,361,232,193,'255,142,24',.51+.16*sin(2.1*t)+.06*sin(11*t)+.04*sin(20*t));
 flare(c,787,372,.61+.13*sin(t*4));
 halo(c,564,539,275,266,'255,178,38',.11*(1+sin(2.11*t)));
}
function archive(c,t){
 halo(c,147,365,192,273,'255,132,22',.47+.09*sin(t*8)+.11*sin(t*14.1)+.07*sin(t*4));
 halo(c,540,374,343,186,'255,207,98',.19+.03*sin(t*7.2));
 const strike=gauss(t,3.74,.178);
 halo(c,565,454,156,147,'75,146,238',.67*strike);
 flare(c,571,447,.99*strike,true);
 for(let i=0;i<4;i++)halo(c,523+i*16,417+i*12,43,33,'255,224,142',.42*gauss(t,1.21+.392*i,.103));
}
function falling(c,t){
 c.save();
 for(const [ox,oy,r,phase] of maples){
  const x=mod(ox-t*(87+r*73)+21*cos(phase+t*1.63),1490)-83;
  const y=mod(oy+t*(43+r*61)+9*sin(phase+t*2.7),1022)-132;
  if((x>785&&x<1198&&y<396)||(x<695&&y>147&&y<564))continue;
  c.save();c.translate(x,y);c.rotate(phase+t*1.24);
  const a=.39+r*.67;c.scale(a*(.26+.81*cos(phase+2.7*t)),a);c.globalAlpha=.72;
  shape(c,'#d94615',[-4,-3],[3,-12],[4,-5],[10,-5],[6,1],[13,4],[4,7],[1,15],[-3,9],[-8,10],[-5,3],[-13,0],[-7,-1],[-9,-9]);
  shape(c,'#f59634',[1,15],[-1,-5],[1,4],[8,1],[1,7]);
  c.restore();
 }
 c.restore();
}
function tears(c,t){
 // The two inlaid blue channels run down the painted icon. Glints travel at
 // slightly different speeds, from the eyelids to the edge of the cheek.
 for(const [x,delay,side] of [[855,.12,-1],[1043,.47,1]]){
  const u=ramp(t,delay,3.91+delay);
  const y=246+193*u;
  const px=x+side*(4*sin(u*8.6)-2*u);
  const alpha=windowed(t,delay,4.35,.53);
  halo(c,px,y,37,43,'107,194,255',alpha*.36);
  c.save();c.globalAlpha=alpha*.73;
  c.beginPath();c.ellipse(px,y,2.1,5.51,0,0,Math.PI*2);c.fillStyle='#d3eeff';c.fill();c.restore();
  flare(c,px,y,(.14+.66*gauss(u,.45,.087))*alpha,true);
 }
}
function portrait(c,im,key,t){
 const first=key==='child',x=first?0:448;
 fill(c,'#09131d');
 c.drawImage(im,x,0,832,720);
 const edge=first?832:448,dir=first?-1:1;
 darken(c,[[0,'#0b1720'],[.13,'#0b1720e6'],[.58,'#0b172049'],[1,'#0b172000']],edge,0,edge+dir*(first?285:328),0);
 halo(c,first?973:316,268,661,615,first?'70,86,87':'99,76,51',.29);
 halo(c,first?214:944,201,363,337,'218,132,64',.087+.021*sin(t*2.1));
 darken(c,[[0,'#020a1100'],[1,'#030912a6']],0,470,0,H);
 dust(c,t,91,.76,first?-1:1);
}
function shade(c,art,key,n,count){
 if(art.locations[key])lower(c,.83);
 if(['flood','rescue','ledger'].includes(key)){
  const side=key==='rescue'?285:key==='ledger'?1050:640;
  const base=key==='ledger'?139:206;
  darken(c,[[0,'#06101a00'],[.57,'#05101d62'],[1,'#06121eea']],0,base,0,720);
  const wash=c.createRadialGradient(side,565,86,side,565,key==='flood'?807:617);
  wash.addColorStop(0,'#040c16bc');wash.addColorStop(.45,'#040c168d');wash.addColorStop(1,'#040c1600');
  fill(c,wash);
 }
 write(c,art,key,n,count);
}
function coronation(c,art,t,im,poster=false){
 c.drawImage(im,-324,0,1656,720);
 darken(c,[[0,'#040f19ab'],[.49,'#06111bd3'],[.66,'#050e140e'],[1,'#02121b00']],0,0,1280,0);
 vignette(c,.4);falling(c,t);
 const k=poster?1:ramp(t,0,.68);
 halo(c,917,83,362,288,'255,162,28',.16+.09*sin(t*2));
 halo(c,201,87,312,253,'254,171,45',.19*gauss(t,.18,.51));
 for(const [x,y,at] of [[730,228,.87],[1056,69,1.9],[718,275,4.38],[986,444,4.77]])flare(c,x,y,.91*gauss(t,at,.21));
 dust(c,t,148,.84,-1);
 c.save();c.translate(390,347);c.scale(1.023-.023*k,1.023-.023*k);
 c.globalAlpha=poster?1:.32+.68*k;c.drawImage(art.title,-370,-260);
 const q=ramp(t,.55,2.91),spot=q*895-151;
 if(!poster&&q>0&&q<1){
  const accent=art.shine.getContext('2d');
  accent.clearRect(0,0,740,520);accent.drawImage(art.title,0,0);
  accent.save();accent.globalCompositeOperation='source-in';
  const metallic=stops(accent.createLinearGradient(spot,0,spot+179,61),[[0,'#fff6b100'],[.45,'#fffce886'],[.6,'#fff8cb71'],[1,'#ffc07500']]);
  fill(accent,metallic,0,0,740,520);accent.restore();
  c.drawImage(art.shine,-370,-260);
 }
 c.restore();
 for(const [x,y,at] of [[131,227,.995],[350,155,1.42],[478,322,2.09],[610,435,2.61]])flare(c,x,y,.77*gauss(t,at,.144));
}
const ui=new Set(['decision','hire','crew','armour','duelist','ford']);
async function prepare(){
 const art=await lettering();art.shine=paper(740,520);return art;
}
function shoot(c,art,shot,frame,image,next,mix=0,poster=false){
 const key=shot.name,n=frame-shot.start,t=n/fps,absolute=frame/fps;
 c.save();
 if(key==='silence'){fill(c,'#010509');c.restore();return}
 if(key==='title'){
  coronation(c,art,t,image,poster);
  if(!poster)flash(c,.97*ramp(t,5.77,6.98),'1,6,9');
  c.restore();return;
 }
 if(key==='child'||key==='order')portrait(c,image,key,t);
 else if(key==='vesna'){
  fill(c,'#040e17');c.drawImage(image,413,-147,1062,1062);
  darken(c,[[0,'#08131d'],[.41,'#08131d'],[.58,'#0b172000']],0,0,1280,0);
  halo(c,210,226,403,360,'180,117,43',.098);
  tears(c,t);dust(c,t,104,.58);
  flare(c,775,148,.74*gauss(t,2.69,.251));
 }else if(key==='atlas'){
  c.drawImage(image,101,172,1200,675,0,0,W,H);
 }else{
  c.drawImage(image,0,0,W,H);
  if(next&&mix>.01){c.save();c.globalAlpha=mix;c.drawImage(next,0,0,W,H);c.restore()}
  if(key==='flood')storm(c,t);
  if(key==='rescue'){boat(c,t);dust(c,t,73,.51)}
  if(key==='ledger'){archive(c,t);dust(c,t,79,.65)}
 }
 if(!ui.has(key)&&key!=='dawn')vignette(c,key==='order'||key==='child'?.71:.42);
 if(key==='hire'){
  const q=ramp(t,.72,1.441);
  c.save();c.globalAlpha=Math.sin(q*PI)*.89;
  ring(c,1108,566,12+q*43,2.7,'#ffecaa');ring(c,1108,566,4+q*38,1.13,'#fff5c7');c.restore();
 }
 shade(c,art,key,n,shot.n);
 // A few very short changes of exposure keep the attack contacts punctual.
 if(key==='shrine')flash(c,.51*(1-ramp(t,0,.24)),'8,13,19');
 if(key==='child')flash(c,.34*gauss(t,.036,.087),'221,239,255');
 if(key==='parry')flash(c,.116*gauss(absolute,33.4,.039),'235,251,255');
 if(key==='bolt')flash(c,.19*gauss(absolute,36.3,.048),'180,225,255');
 if(key==='incense')flash(c,.15*gauss(absolute,92.7,.117),'255,147,56');
 if(key==='fracture')flash(c,.14*gauss(absolute,94.4,.061),'183,228,255');
 if(key==='vesna')flash(c,.89*(1-ramp(t,-.024,.57))+.78*ramp(t,4.18,4.48),'1,6,9');
 c.restore();
}
module.exports={prepare,shoot};
