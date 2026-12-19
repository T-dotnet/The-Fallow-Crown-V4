/** The book of rents. Type and ornaments are drawn at delivery resolution. */
const {createCanvas,GlobalFonts} = require('@napi-rs/canvas');
const path = require('node:path');
const W=1280, H=720, GOLD='#ffd68a', WHITE='#fff2d6';
const paper=()=>createCanvas(W,H);
if(!GlobalFonts.registerFromPath(path.resolve(__dirname,'../../../dist/shrine/vendor/cinzel.woff2'),'Cinzel')) throw Error('Cinzel typeface missing');
function stops(g,array) {for (const [at,color] of array) g.addColorStop(at,color);return g;}
function fill(c,color) {c.fillStyle=color;c.fillRect(0,0,W,H);}
function pathTo(c,pts) {c.beginPath();for (let i=0;i<pts.length;i++) c[i?'lineTo':'moveTo'](...pts[i]);}
function stroke(c,pts,color,w=1) {pathTo(c,pts);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function shape(c,pts,color) {pathTo(c,pts);c.closePath();c.fillStyle=color;c.fill();}
function sun(c,x,y,r,color,w=1) {c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function gem(c,x,y,w,h,color) {shape(c,[[x-w,y],[x,y-h],[x+w,y],[x,y+h]],color);}
function font(c,size,weight=600) {c.font=weight+' '+size+'px Cinzel';c.textBaseline='alphabetic';c.textAlign='left';}
function run(c,txt,x,y,color,tracking=0,edge=false){
  const list=[...txt], width=tracking ? list.reduce((n,a)=>n+c.measureText(a).width+tracking,0)-tracking : c.measureText(txt).width;
  let left=x-width/2;
  for(const s of tracking ? list : [txt]){
    if(edge){
      c.strokeStyle='#030a0dd0';c.lineJoin='round';c.lineWidth=4;c.strokeText(s,left,y+1);
      c.fillStyle='#77461c';c.fillText(s,left,y+3);
      c.fillStyle='#f9eca8';c.fillText(s,left-.28,y-.65);
    }
    c.fillStyle=color;c.fillText(s,left,y);
    left+=c.measureText(s).width+tracking;
  }
  return width;
}
function foil(c,y,h){
  return stops(c.createLinearGradient(0,y-h,0,y+3),[[0,'#bf792d'],[.11,'#ffec9e'],[.23,'#fff6bc'],[.49,'#f1bd61'],[.57,'#deb054'],[.72,'#f4cb76'],[.91,'#ffc777'],[1,'#b5762d']]);
}
function label(c,txt,x,y) {
  font(c,23,700);
  let length=run(c,txt.toUpperCase(),x,y,GOLD,4.7);
  for(const sign of [-1,1]){
    let start=x+sign*(length/2+16);
    shape(c,[[start,y-9.5],[start+sign*64,y-8],[start,y-7]],'#d59542');
    gem(c,start,y-8,3.8,5.1,'#ffdc84');
  }
}
// Speaker, point size, target width and composition coordinates are individual
// to the shot. Leave room below the type for optional closed captions.
const set={
  door:[336,361,42,571],child:[337,330,47,575],rescue:[379,523,40,679],
  flood:[385,448,67,725],street:[640,522,43,1144],scar:[640,553,43,1140],
  queen:[353,340,40,607],light:[350,371,45,641],vow:[331,326,52,565],
  survey:[339,317,49,597],seal:[917,316,49,570],register:[640,285,49,1144],
  home:[947,330,51,555],echo:[640,325,49,1110]
};
function lettering([tag,,speaker,copy]) {
  const panel=paper(), c=panel.getContext('2d');
  if(tag==='title') {title(c);return panel;}
  const [x,y,size,maxWidth]=set[tag];
  c.shadowColor='#03070d';c.shadowBlur=10;c.shadowOffsetY=3;
  if(speaker) label(c,speaker,x,y-46);
  if(tag==='flood') {
    font(c,74);run(c,'Candle Row',x,y+27,foil(c,y+25,59),0,true);
    label(c,'Six years earlier',x,y+81);
    return panel;
  }
  let lines=copy.split('|');
  if(tag==='queen')lines=['Her mother,','Queen Vesna,','died before Mara','reached the frontier.'];
  let s=size;
  font(c,s);
  while(lines.some(line=>c.measureText(line).width>maxWidth)) font(c,--s);
  const gap=s*1.35;
  let base=y+(speaker?27:0)+s*.35-gap*(lines.length-1)/2;
  lines.forEach((line,i)=>{
    const loved=(tag==='queen'&&i===1)||(tag==='light'&&i===1)||(tag==='echo'&&i===1);
    const highlight=tag==='register'&&i===0;
    font(c,s*(loved||highlight?1.09:1),loved||highlight?700:600);
    const yy=base+i*gap;
    run(c,line,x,yy,loved||highlight?foil(c,yy,s*.93):WHITE,0);
  });
  return panel;
}
function house(c,x,y,i,lit) {
  const rising=lit>0;
  let width=[19,21,17,18,20][i%5], roof=[9,14,9,10,12,8][i%6];
  let h=[16,24,18,21,14,22,18][i%7], color=rising?'#dca759':'#876a49';
  c.save();c.translate(x,y);
  c.fillStyle='#0c1920';c.fillRect(-width/2,-h,width,h);
  stroke(c,[[-width/2,0],[-width/2,-h],[0,-h-roof],[width/2,-h],[width/2,0]],color,1.5);
  shape(c,[[-width/2-2,-h],[0,-h-roof-2],[width/2+2,-h]],rising?'#be7b3d':'#69472c');
  stroke(c,[[-width/2-3,-h],[0,-h-roof-2],[width/2+3,-h]],color,1.8);
  c.fillStyle=rising?'#edb75d':'#57452f';c.fillRect(-1.5,-h-5,3,3);
  c.fillStyle=rising?'#fce395':'#544832';c.beginPath();c.arc(0,-10,3.2,Math.PI,0);c.lineTo(3.2,-1);c.lineTo(-3.2,-1);c.fill();
  if (rising) {
    c.globalAlpha=lit;
    let light=stops(c.createRadialGradient(0,-5,0,0,-5,28),[[0,'#fff8df'],[.22,'#ffbd5b95'],[.49,'#e5852263'],[1,'#d7680000']]);
    c.fillStyle=light;c.fillRect(-29,-35,58,58);
  }
  c.restore();
}
function row(c,seconds) {
  c.save();c.translate(640,478);
  for(let i=0;i<18;i++){
    const t=seconds-.28-i*.127;
    const strength=t<0?0:Math.min(1,t*18)*(.42+.68*Math.exp(-t*3));
    house(c,(i-8.5)*29,0,i,strength);
  }
  for(const d of [0,5,12,19,24]) {
    const length=[316,275,250,195,181][[0,5,12,19,24].indexOf(d)];
    if(!d)stroke(c,[[-length,0],[length,0]],'#e4b665',1.8);
    else for(let j=0;j<9;j++){
      const left=-length+j*length*2/9;
      const len=(length*2/9)*(.45+.36*Math.sin(1.7*j+d));
      stroke(c,[[left,d],[left+len,d]],'#ce975991',1.2);
    }
  }
  for(const p of [-321,321]) gem(c,p,0,5.2,8,GOLD);
  c.restore();
}
function crown(c,x,y) {
  c.save();c.translate(x,y);
  for(let i=0;i<2;i++){
    c.save();c.scale(i?-1:1,1);
    shape(c,[[0,-46],[6,-19],[16,-6],[29,-24],[32,-3],[55,-19],[45,3],[41,11],[0,6]],'#c78939');
    stroke(c,[[0,-45],[6,-19],[16,-6],[29,-24],[32,-3],[55,-19],[44,6]],'#ffe59a',2);
    stroke(c,[[0,0],[14,2],[28,4],[40,9]],'#facd74',1.6);
    gem(c,29,-27,4,5,'#ffcf6e');
    gem(c,56,-19,3.5,4.2,'#ffedac');
    gem(c,28,0,2.4,3.6,'#702815');
    c.restore();
  }
  gem(c,0,-10,5.3,9,'#711318');gem(c,0,-10,2.9,6,'#e6664a');
  gem(c,0,-49,3.8,6.1,'#ffecae');c.restore();
}
function title(c) {
  const x=373,y=360;
  c.save();c.translate(x,y);
  for(const r of [259,265,280,283]) sun(c,0,0,r,r===265?'#ffcd7077':'#deb5753c',1.2);
  for(let i=0;i<144;i++){
    c.rotate(Math.PI/72);
    if(!(i%8))gem(c,0,-273,3,6,'#edb350ba');
    else gem(c,0,-273,1.3,2,'#ffd98f8a');
  }
  c.restore();
  crown(c,x,183);
  c.shadowColor='#04090f';c.shadowBlur=10;c.shadowOffsetY=1;
  font(c,35,600);run(c,'THE',x,257,GOLD,12);
  for(let sign of [-1,1]){
    shape(c,[[x+sign*79,243],[x+sign*196,245],[x+sign*79,246]],'#dbac61');
    gem(c,x+sign*76,245,4,5,GOLD);
  }
  font(c,109,600);run(c,'FALLOW',x,367,foil(c,367,84),.5,true);
  font(c,109,600);run(c,'CROWN',x,478,foil(c,478,84),2.1,true);
  c.shadowBlur=0;c.shadowOffsetY=0;
  c.save();c.translate(x,561);c.scale(.65,.65);
  for(let i=0;i<18;i++)house(c,30*(i-8.5),0,i,.6);
  stroke(c,[[-295,0],[295,0]],'#fbc774',2.2);
  stroke(c,[[-228,10],[228,10]],'#e1a5599e',1.75);
  for (const k of [-300,300])gem(c,k,0,6,8,GOLD);
  c.restore();
}
module.exports={paper,lettering,row,fill,stroke,stops,gem,sun,W,H};
