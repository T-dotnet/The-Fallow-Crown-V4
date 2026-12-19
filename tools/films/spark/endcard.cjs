/** The title reveal and matching 16:9 poster. Uses only the game's own art and Cinzel. */
const {createCanvas, loadImage, GlobalFonts} = require('@napi-rs/canvas');
const fs = require('node:fs');
const path = require('node:path');
const shrine = path.resolve(__dirname, '../../../dist/shrine');
const W = 1280, H = 720, center = 880;
const canvas = () => createCanvas(W, H);
const smooth = (a,b,t) => {const x = Math.max(0, Math.min(1, (t-a)/(b-a))); return x*x*(3-2*x);};
let seed = 1995;
const rand = () => ((seed = (1664525*seed+1013904223) >>> 0) / 4294967296);
function colors(gradient, steps) {
  for (const [stop,color] of steps) gradient.addColorStop(stop, color);
  return gradient;
}
function polygon(c, points, ink) {
  c.beginPath();
  points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}
function lozenge(c, x,y,w,h,ink) {
  polygon(c, [[x-w,y],[x,y-h],[x+w,y],[x,y+h]], ink);
}
function ring(c, x,y,rad,ink,width=1) {
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x,y,rad,0,Math.PI*2);
  c.stroke();
}
function ground() {
  const panel = canvas();
  const c = panel.getContext('2d');
  c.fillStyle = colors(c.createRadialGradient(center,370,0,center,370,620),[
    [0,'#1c3440'],[.47,'#102632'],[.86,'#06141e'],[1,'#040c14']
  ]);
  c.fillRect(0,0,W,H);
  // Fine incision around the seal repeats the fractured sun on Mara's buckler.
  c.save();
  c.translate(center,357);
  for (let i=0;i<180;i++) {
    c.rotate(Math.PI/90);
    const long = i%15 === 0;
    polygon(c,[[0,-(long?398:324+rand()*65)],[-1,-313],[2,-313]],
      long ? '#dbad6061' : '#dab37025');
    if (long) lozenge(c,0,-328,4,11,'#ebc06866');
    if (i%3 === 0) lozenge(c,0,-299,1.8,2.4,'#e5af6040');
  }
  for(const [r,a] of [[292,'20'],[306,'30'],[312,'65'],[315,'37'],[384,'20'],[388,'47']])
    ring(c,0,0,r,'#e9b65c'+a);
  c.restore();
  // Stable pigment, deliberately fixed to the plaque. No frame-to-frame noise.
  const bits = c.getImageData(0,0,W,H);
  for(let i=0;i<bits.data.length;i+=4) {
    const n = Math.round((rand()+rand()-1)*6);
    bits.data[i] += n;
    bits.data[i+1] += n;
    bits.data[i+2] += n;
  }
  c.putImageData(bits,0,0);
  return panel;
}
function gilding() {
  const layer = canvas(), c = layer.getContext('2d');
  c.translate(center,0);
  const gold = colors(c.createLinearGradient(0,97,0,188),[
    [0,'#ffe2a1'],[.43,'#ffecb3'],[.6,'#dd9b39'],[1,'#ffdf84']
  ]);
  // Three leaves, cut stone, and split band of the in-game crown.
  const crown = [[-53,125],[-25,152],[-13,142],[0,105],[13,142],[25,152],
                 [53,125],[39,165],[17,161],[10,156],[-4,164],[-41,166]];
  polygon(c,crown,gold);
  for (const dir of [-1,1]) {
    c.save();
    c.scale(dir,1);
    polygon(c,[[51,128],[34,156],[40,144]],'#9c5621');
    lozenge(c,52,124,5,7,gold);
    polygon(c,[[40,169],[38,176],[2,174],[14,167]],gold);
    c.restore();
  }
  lozenge(c,0,102,5,9,gold);
  lozenge(c,0,141,11,15,'#2d2421');
  lozenge(c,0,140,7,10,'#c13414');
  polygon(c,[[-7,140],[0,130],[0,144]],'#ffb957');
  // Paired willow leaves under the title; align their stems to the central gem.
  for (const dir of [-1,1]) {
    c.save();
    c.scale(dir,1);
    const ink = colors(c.createLinearGradient(0,541,155,541),[
      [0,'#ffe5a0'],[.44,'#daa050'],[1,'#ffdb9588']
    ]);
    polygon(c,[[15,550],[164,549],[28,552]],ink);
    for(let i=0;i<4;i++) {
      const x = 20 + i*19;
      for(const sign of [-1,1]) {
        c.save(); c.translate(x,550); c.scale(1,sign);
        c.beginPath(); c.moveTo(0,1);
        c.quadraticCurveTo(14,3,22,17-2*i);
        c.quadraticCurveTo(9,14-i,0,1); c.fillStyle=ink; c.fill();
        c.restore();
      }
    }
    lozenge(c,175,549,5,3,ink);
    polygon(c,[[72,228],[188,227],[75,230]],ink);
    lozenge(c,72,228,5,4,ink);
    c.restore();
  }
  lozenge(c,0,550,11,20,'#ebba60');
  lozenge(c,0,550,7,13,'#6f2718');
  lozenge(c,0,550,4,9,'#fe6c27');
  return layer;
}
function inscription() {
  const layer = canvas(), c=layer.getContext('2d');
  for(const [text,px,spacing,y] of [['THE',36,10,241],['FALLOW',120,5,365],['CROWN',125,6,490]]) {
    c.font = '600 '+px+'px Cinzel';
    const kern = { FA:-9, AL:-2, LO:-5, WN:-4 };
    const widths = [...text].map((l,i)=>c.measureText(l).width + (kern[l+text[i+1]] || 0));
    let x = center-(widths.reduce((a,b)=>a+b)+(text.length-1)*spacing)/2;
    const gradient = colors(c.createLinearGradient(0,y-px*.77,0,y+3),[
      [0,'#ffdb8d'],[.2,'#fff5cd'],[.50,'#f9d782'],[.67,'#d59742'],[.73,'#ffd77d'],[1,'#fff1c1']
    ]);
    for (const [i,ch] of [...text].entries()) {
      c.lineJoin='round';
      c.fillStyle='#64351c'; c.fillText(ch,x,y+2.7);
      c.fillStyle='#fff9df'; c.fillText(ch,x,y-1);
      c.fillStyle=gradient; c.fillText(ch,x,y);
      x += widths[i]+spacing;
    }
  }
  const pixels=c.getImageData(0,0,W,H);
  for(let i=0;i<pixels.data.length;i+=4) {
    if(!pixels.data[i+3])continue;
    const g = rand()<.014 ? -.31 : .12*(rand()-.5);
    for(let j=0;j<3;j++)pixels.data[i+j]*=1+g;
  }
  c.putImageData(pixels,0,0);
  return layer;
}
function portrait(mara) {
  const layer=canvas(), c=layer.getContext('2d');
  c.drawImage(mara,-130,-20,810,810);
  c.globalCompositeOperation='destination-in';
  c.fillStyle=colors(c.createLinearGradient(385,0,636,0),[
    [0,'#ffffff'],[.33,'#fffffff2'],[.67,'#ffffff55'],[1,'#ffffff00']
  ]);
  c.fillRect(0,0,W,H);
  return layer;
}
async function render(dir,count,preview) {
  const registered = GlobalFonts.registerFromPath(path.join(shrine,'vendor/cinzel.woff2'),'Cinzel');
  if(!registered)throw Error('Missing Cinzel');
  const panel=ground(), face=portrait(await loadImage(path.join(shrine,'art/mara.webp'))),
        crown=gilding(), lettering=inscription(), light=canvas(), out=canvas();
  const c=out.getContext('2d'), shine=light.getContext('2d');
  const fire=Array.from({length:86},()=>[rand()*W,rand()*H,rand()*1.6+.35,rand()*9,rand()*90]);
  fs.mkdirSync(dir,{recursive:true});
  for(let frame=0;frame<count;frame++) {
    if(preview && frame!==48)continue;
    const t = frame/count, reveal = smooth(0,13,frame), drift=1.018-t*.027;
    c.drawImage(panel,0,0);
    c.save(); c.translate(300,215); c.scale(drift,drift); c.translate(-300,-215);
    c.drawImage(face,0,0); c.restore();
    // The title resolves rapidly while the original portrait is held for recognition.
    c.globalAlpha = .3 + .7*reveal;
    c.drawImage(crown,0,0);
    c.save();
    const scale=1+.09*(1-reveal);
    c.translate(center,360); c.scale(scale,scale); c.translate(-center,-360);
    c.globalAlpha = .15+.85*reveal;
    c.shadowColor='#080a0f'; c.shadowBlur=10;c.shadowOffsetY=3;
    c.drawImage(lettering,0,0); c.restore(); c.globalAlpha=1;
    const x=410+960*smooth(10,55,frame);
    shine.clearRect(0,0,W,H); shine.drawImage(lettering,0,0);
    shine.globalCompositeOperation='source-atop';
    shine.fillStyle=colors(shine.createLinearGradient(x-110,322,x+110,390),[
      [0,'#fff1b300'],[.5,'#fffadcba'],[1,'#fffae000']
    ]);
    shine.fillRect(0,0,W,H);
    shine.globalCompositeOperation='source-over';
    if (frame>=13 && frame<55)c.drawImage(light,0,0);
    c.globalCompositeOperation='screen';
    for (const [u,v,r,p,speed] of fire) {
      const xx=u+Math.sin(t*4+p)*12, yy=(v-t*speed*2+H)%H;
      if(xx>200 && xx<518 && yy<375)continue;
      c.globalAlpha=.6*(.58+.42*Math.cos(t*7+p));
      lozenge(c,xx,yy,r,r*1.6,'#ffa33a');
    }
    c.globalAlpha=1;
    const flare=Math.exp(-frame*.32);
    if(flare>.001) {
      c.fillStyle=colors(c.createRadialGradient(753,380,0,753,380,920),[
        [0,'#fff9dc'],[.16,'#ffb537'],[.55,'#af341f'],[1,'#40150600']
      ]);
      c.globalAlpha=flare;
      c.fillRect(0,0,W,H);
    }
    c.globalAlpha=1; c.globalCompositeOperation='source-over';
    const filename=String(frame).padStart(6,'0')+'.jpg';
    fs.writeFileSync(path.join(dir,filename),out.toBuffer('image/jpeg',97));
  }
}
render(process.argv[2],Number(process.argv[3]),process.argv[4]==='--preview').catch(e=>{
  console.error(e);process.exitCode=1;
});
