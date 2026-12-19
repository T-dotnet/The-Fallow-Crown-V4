// Titles and stone-carved ornaments, composed once at delivery resolution.
const path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const {root,width:W,height:H}=require('./timeline.cjs');
const paper=(w=W,h=H)=>createCanvas(w,h);
assert.ok(GlobalFonts.registerFromPath(path.join(root,'dist/shrine/vendor/cinzel.woff2'),'Cinzel'));
const gold='#ffc778',ivory='#fff4d9';
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const windowed=(t,a,b,d=.34)=>ramp(t,a,a+d)*ramp(t,b,b-d);
const stops=(paint,list)=>{for(const [p,c] of list)paint.addColorStop(p,c);return paint};
const fill=(c,color,x=0,y=0,w=W,h=H)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
function shape(c,color,...points){
 c.beginPath();c.moveTo(...points[0]);for(const point of points.slice(1))c.lineTo(...point);
 c.closePath();c.fillStyle=color;c.fill();
}
function ruby(c,x,y,w,h,color){shape(c,color,[x,y-h],[x+w,y],[x,y+h],[x-w,y])}
function ring(c,x,y,r,w,color){
 c.strokeStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=w;c.stroke();
}
function foil(c,y,h){
 return stops(c.createLinearGradient(0,y-h*.78,0,y+3),
  [[0,'#ffecad'],[.11,'#fff6ca'],[.4,'#ffda87'],[.56,'#e4ad55'],[.63,'#faca75'],[.88,'#ffda8b'],[1,'#e8aa53']]);
}
function type(c,size,weight=600){
 c.font=weight+' '+size+'px Cinzel';
 c.textBaseline='alphabetic';c.textAlign='left';c.lineJoin='round';
}
function span(c,text,track){
 return track?[...text].reduce((n,ch)=>n+c.measureText(ch).width+track,0)-track:c.measureText(text).width;
}
function print(c,text,center,y,color,track=0,bevel=false){
 const w=span(c,text,track);
 let x=center-w/2;
 for(const ch of track?[...text]:[text]){
  if(bevel){
   c.lineWidth=3.6;c.strokeStyle='#010a0fee';c.strokeText(ch,x,y+1);
   c.fillStyle='#774814';c.fillText(ch,x,y+1.6);
  }
  c.fillStyle=color;c.fillText(ch,x,y);x+=c.measureText(ch).width+track;
 }
 return w;
}
function label(c,words,x,y,spacing=4.45,size=24){
 type(c,size,600);
 const n=print(c,words.toUpperCase(),x,y,foil(c,y,size),spacing,true);
 for(const sign of [-1,1]){
  const from=x+sign*(n*.5+23),mid=y-size*.357;
  ruby(c,from,mid,4,6,gold);
  ruby(c,from+sign*7,mid,2,2.1,'#e78a3e');
  shape(c,'#f9c267',[from+sign*13,mid-1],[from+sign*91,mid],[from+sign*13,mid+1]);
 }
}
function shadow(c,blur=19,alpha=.84){
 c.shadowBlur=blur;c.shadowOffsetX=0;c.shadowOffsetY=3;c.shadowColor='rgba(2,7,10,'+alpha+')';
}
// The left or right edge of a shot is reserved at capture time. Dialogue
// never occludes a speaking face, a seal or a tactical control.
const voices={
 flood:['Fen Warden',['By order of the Queen,','the east light stays dark.'],640,449,50,1068],
 child:['Mara Venn',['My mother has','been dead','six years.'],923,226,56,556],
 order:['Fen Warden',['I heard her give','the order','this morning.'],315,229,50,510],
 rescue:['Tovin Reed',['One girl made me bring','her front door.'],419,427,43,735],
 ledger:['Mara Venn',['Candle Row. I lived there.','Why did the Crown','list it as fallow ground?'],856,358,42,737],
 vesna:['Queen Vesna',['He’s put me in','the bell, love.'],330,270,54,557]
};
function phrase(key){
 const [name,lines,x,y,size,room]=voices[key];
 const piece=paper(),c=piece.getContext('2d');
 c.save();shadow(c);
 label(c,name,x,y,4.5,24);
 let f=size;
 do{type(c,f,600);if(lines.every(line=>span(c,line,0)<=room))break;f--}while(f>32);
 assert.ok(f>=36,'Type too small in '+key);
 for(let i=0;i<lines.length;i++){
  const baseline=y+f*1.41+i*f*1.17;
  const accent=i===lines.length-1;
  print(c,lines[i],x,baseline,accent?foil(c,baseline,f):ivory,0,true);
 }
 c.restore();
 return piece;
}
const places={
 landing:['I','Glassfen',true],atlas:['','The Flood Ledger'],market:['','Reedmarket'],
 alder:['II','Alder Ford',true],lanterns:['III','Three Lanterns'],salt:['IV','The Salt Archive'],
 kiln:['V','The Kiln Steps'],gate:['VI','Lantern Gate'],monument:['VII','The Drowned Bell']
};
function medallion(c,number){
 const pi=Math.PI;
 const r=c.createRadialGradient(-5,-9,1,0,0,31);
 r.addColorStop(0,'#5b2919');r.addColorStop(1,'#071620');
 c.fillStyle=r;c.beginPath();c.arc(0,0,31,0,2*pi);c.fill();
 ring(c,0,0,30,1.8,gold);ring(c,0,0,25,.82,'#eab15f');
 for(let i=0;i<16;i++){
  c.save();c.rotate(i*pi/8);
  ruby(c,0,31.7,i%4?1.42:3.26,i%4?2.36:7.7,i%4?'#deab61':'#ffe6a1');
  c.restore();
 }
 if(number){
  type(c,number.length>=3?21:24,600);print(c,number,0,8,'#ffde91');
 }else{
  for(const a of [0,Math.PI/2,Math.PI*.25,Math.PI*.75]){
   c.save();c.rotate(a);ruby(c,0,0,4,a%1?14:18,gold);c.restore();
  }
  ruby(c,0,0,3.8,5.4,'#fff7dd');
 }
}
function geography(key){
 const [number,title,right]=places[key];
 const sheet=paper(768,158),c=sheet.getContext('2d');
 const size=key==='atlas'?47:43;
 type(c,size,600);
 const width=span(c,title,0);
 const start=right?768-width-99:69;
 c.save();c.translate(start,77);medallion(c,number);c.restore();
 c.save();shadow(c,9,.62);type(c,size,600);
 const x=start+52;
 print(c,title,x+width/2,89,ivory,0,true);
 c.restore();
 const line=stops(c.createLinearGradient(x,0,x+width+28,0),[[0,gold],[.8,'#f7b755bb'],[1,'#f7b75500']]);
 shape(c,line,[x,103],[x+width+28,104],[x,105]);
 ruby(c,x,104,4,4,gold);
 if(key==='atlas'){
  type(c,21,600);print(c,'ACT I',x+43,42,gold,5.35,true);
 }
 return {sheet,right};
}
async function lettering(){
 const dialogue=Object.fromEntries(Object.keys(voices).map(key=>[key,phrase(key)]));
 const locations=Object.fromEntries(Object.keys(places).map(key=>[key,geography(key)]));
 const title=paper(740,520),c=title.getContext('2d');
 const stamp=await loadImage(path.join(root,'art/masters/wordmark.png'));
 const wide=632;
 c.save();shadow(c,28);c.drawImage(stamp,52,55,wide,wide/2);c.restore();
 c.save();shadow(c);label(c,'Homecoming',368,444,8.52,31);c.restore();
 return {dialogue,locations,title};
}
function write(c,art,key,n,count){
 if(art.dialogue[key]){
  const opacity=windowed(n,4,count-3,key==='vesna'?12:10);
  if(opacity){
   c.save();c.globalAlpha=opacity;
   c.drawImage(art.dialogue[key],0,7*(1-ramp(n,3,24)));
   c.restore();
  }
 }else if(art.locations[key]){
  const {sheet,right}=art.locations[key];
  const opacity=windowed(n,1,count-2,7);
  if(opacity){
   c.save();c.globalAlpha=opacity;
   c.drawImage(sheet,right?W-sheet.width-40:30,528+4*(1-ramp(n,0,14)));
   c.restore();
  }
 }
}
module.exports={voices,places,paper,stops,fill,shape,ruby,ring,smooth,ramp,windowed,lettering,write};
