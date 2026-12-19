// An illuminated chapter heading for The Crossing. Particle coordinates,
// metal tesserae and rays are seeded so individual frames are reproducible.
const fs=require('node:fs'),path=require('node:path');
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const {width:W,height:H,reel,frameName}=require('./cut.cjs');
const root=process.env.CROSSING||'/tmp/films/crossing';
const game=process.env.GAME||path.resolve(__dirname,'../../../dist');
const raw=n=>path.join(root,'raw',frameName(n));
const canvas=(w=W,h=H)=>createCanvas(w,h);
const ctx=img=>img.getContext('2d');
const PI=Math.PI,TAU=2*PI;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=(t,a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const turns=(u,v,t)=>u+Math.sin(PI*t*.5)*(v-u);
const fade=(x,t,d=0)=>'rgba('+x+','+clamp(t+d).toFixed(4)+')';
function rng(state=481316){
 return ()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
}
function grad(g,colors){colors.forEach(([at,c])=>g.addColorStop(at,c));return g}
function wash(c,paint,x=0,y=0,w=W,h=H){c.fillStyle=paint;c.fillRect(x,y,w,h)}
function rect(c,x,y,w,h,paint,thickness=1){c.lineWidth=thickness;c.strokeStyle=paint;c.strokeRect(x,y,w,h)}
function gem(c,x,y,w,h,paint,stroke=0){
 c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();
 if(stroke){c.lineWidth=stroke;c.strokeStyle=paint;c.stroke()}else{c.fillStyle=paint;c.fill()}
}
function star(c,x,y,w,h,paint){
 const e=Math.min(w,h)*.13;
 c.fillStyle=paint;c.beginPath();c.moveTo(x,y-h);
 c.quadraticCurveTo(x+e,y-e,x+w,y);c.quadraticCurveTo(x+e,y+e,x,y+h);
 c.quadraticCurveTo(x-e,y+e,x-w,y);c.quadraticCurveTo(x-e,y-e,x,y-h);c.fill();
}
function arc(c,x,y,r,w,color,from=0,to=TAU){
 c.beginPath();c.arc(x,y,r,from,to);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function rays(c,x,y,r,outer,n,width,opacity,offset=0){
 c.save();c.translate(x,y);c.rotate(offset);const alpha=c.globalAlpha;
 for(let i=0;i<n;i++){
  const primary=i%6===0;
  c.globalAlpha=alpha*opacity*(primary?1:i%2?.28:.53);
  const end=primary?outer:i%2?r+(outer-r)*.17:r+(outer-r)*.47;
  gem(c,0,-(r+end)*.5,width*(primary?1:.6),(end-r)*.5,'#ffdb85');
  c.rotate(TAU/n);
 }c.restore()
}
const textGold=(c,y,h)=>grad(c.createLinearGradient(0,y-h*.85,0,y+h*.09),[
 [0,'#ffebae'],[.19,'#fff6d5'],[.52,'#ffe7a9'],[.78,'#f3c976'],[1,'#bd833d']]);
const lineGold=(c,x,y,w)=>grad(c.createLinearGradient(x,y,x+w,y),[
 [0,'#ac793e'],[.19,'#fbdf9d'],[.52,'#d7aa5d'],[.82,'#fff4bf'],[1,'#9b682d']]);
function font(c,size,name,weight,tracking){
 c.font=weight+' '+size+'px '+name;c.letterSpacing=tracking+'px';c.textBaseline='alphabetic'
}
function label(c,what,x,y,size,opts={}){
 const {face='Crown',weight=600,paint=textGold(c,y,size),anchor='left',track=0,shadow=true,deep=false}=opts;
 c.save();font(c,size,face,weight,track);c.textAlign=anchor;
 const w=c.measureText(what).width;
 if(shadow){
  c.shadowColor='rgba(0,0,0,.91)';c.shadowBlur=size*.117;c.shadowOffsetY=deep?4:2;
  c.fillStyle='#061219';c.fillText(what,x,y+(deep?2:1));
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
 }
 if(deep){
  c.strokeStyle='rgba(55,27,12,.92)';c.lineWidth=Math.max(.82,size*.011);
  c.lineJoin='round';c.strokeText(what,x,y);c.fillStyle='#67441d';c.fillText(what,x,y+1.66)
 }
 c.fillStyle=paint;c.fillText(what,x,y);c.restore();
 return w
}
function rule(c,x,y,w,k=1){
 const len=w*clamp(k);if(len<2)return;
 const t=lineGold(c,x,y,len);wash(c,t,x,y-.75,len,1.5);
 for (const q of [x,x+len]){
  gem(c,q,y,5.6,5.6,'#cf9b50',1.25);gem(c,q,y,2.4,2.4,'#ffedb4')
 }
}
function seal(c,icon,x,y,r){
 c.save();c.translate(x,y);
 const c1=grad(c.createRadialGradient(0,-r*.51,0,0,0,r),[[0,'#35413f'],[.65,'#10252c'],[1,'#0a161c']]);
 c.fillStyle=c1;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
 const metal=lineGold(c,-r,0,r*2);
 arc(c,0,0,r,1.73,metal);arc(c,0,0,r-3.8,.72,'#af8756');
 for (let i=0;i<4;i++){gem(c,0,-r,2.95,4.7,'#ebc97e');c.rotate(PI/2)}
 c.drawImage(icon,-r*.712,-r*.712,r*1.424,r*1.424);
 c.restore();
}
function spot(c,x,y,r,fill='251,178,78',a=.72){
 const g=grad(c.createRadialGradient(x,y,0,x,y,r),[
 [0,fade(fill,a)],[.25,fade(fill,a*.576)],[.6,fade(fill,a*.141)],[1,fade(fill,0)]]);
 wash(c,g,x-r,y-r,2*r,2*r)
}

// The title keeps the shape of the queen's halo. Individual chips change
// brightness at their own angle. The narrow ring is a procession of leaves.
function makeHalo(){
 const img=canvas(1090,1090),c=ctx(img),random=rng(88142);
 c.translate(545,545);
 rays(c,0,0,306,538,174,3.54,.35);
 for (const [radius,thick,space] of [[292,5.3,7],[300,6,6],[311,10,9],[322,5,7],[330,6,5]]){
  const n=Math.floor(TAU*radius/space),da=TAU/n;
  for(let i=0;i<n;i++){
   const angle=i*da;
   const alpha=(.57+random()*.43)*(.81+.19*Math.cos(angle*5.7));
   const pal=['241,181,87','201,125,49','255,227,149','171,104,41','225,161,67'];
   arc(c,0,0,radius+random()*.82,thick,fade(pal[Math.floor(random()*pal.length)],alpha),angle,angle+da*(.73+.16*random()))
  }
 }
 for(const r of [230,252,282,285,306,318,336,340,359])arc(c,0,0,r,r===285||r===336?2.36:.96,lineGold(c,-r,0,2*r));
 rays(c,0,0,236,266,144,2.25,.78);
 for(let i=0;i<64;i++){
  const even=i%2===0;
  gem(c,0,-271,even?5:3.1,even?10:5.7,even?'#f7d794':'#d19747',1.38);
  if(even)gem(c,0,-271,2.24,4.7,'#ef8e4c');
  if(i%4===0){
   gem(c,0,-349,7,9,'#f6df92',1.27);
   star(c,0,-349,5,7,'#efba66')
  }else gem(c,0,-349,2.2,3.4,'#d79340');
  c.rotate(TAU/64);
 }
 for(let i=0;i<32;i++){
  c.beginPath();c.moveTo(0,-389);c.quadraticCurveTo(10,-371,0,-362);
  c.quadraticCurveTo(-10,-372,0,-389);c.lineWidth=1.65;c.strokeStyle='#e3b46e';c.stroke();
  gem(c,0,-375,1.6,7,'#e1ab5b');
  c.rotate(TAU/32);
 }
 return img
}
function emberField(){
 const random=rng(18363);
 return Array.from({length:194},()=>({
  x:random()*1460-90,y:random()*900-90,r:.42+1.35*random()**1.8,a:.11+random()*.68,
  phase:TAU*random(),speed:8+54*random(),drift:-2+13*random(),star:random()<.121
 }))
}
function motes(c,list,t,gain){
 c.save();const opacity=c.globalAlpha;
 for(const p of list){
  const x=p.x+Math.sin(t*.85+p.phase)*p.drift;
  const y=(p.y+1000-p.speed*t)%920-75;
  if(x<-5||x>W+5||y<-5||y>H+5)continue;
  const bright=.5+.5*Math.sin(t*1.87+p.phase),v=(.48+bright*.52)*p.a;
  c.globalAlpha=opacity*v*gain;
  if(p.star&&bright>.45){
   star(c,x,y,p.r*2.7,p.r*(2.5+bright*1.4),'#ffedb3')
  }else gem(c,x,y,p.r,p.r*1.4,'#ffce79');
 }c.restore()
}
function makeDust(){
 const img=canvas(),c=ctx(img),random=rng(248);
 const data=c.createImageData(W,H);
 for(let i=0;i<data.data.length;i+=4){
  const v=12+random()*84;
  data.data[i]=v*1.23;data.data[i+1]=v;data.data[i+2]=v*.75;data.data[i+3]=18;
 }
 c.putImageData(data,0,0);
 return img
}
function veil(){
 const img=canvas(),c=ctx(img);
 const g=grad(c.createRadialGradient(640,314,250,640,344,777),[
  [0,'rgba(3,10,13,0)'],[.5,'rgba(3,10,13,.065)'],[.85,'rgba(1,8,13,.206)'],[1,'rgba(1,7,11,.42)']]);
 wash(c,g);return img
}
async function materials(){
 for(const [name,file] of [['Crown','cinzel'],['Ledger','source']]){
  if(!GlobalFonts.registerFromPath(path.join(game,'shrine/vendor/'+file+'.woff2'),name))throw Error('Missing '+name)
 }
 const {icon}=await import(path.join(game,'shrine/icons.mjs')),icons={};
 for(const k of ['crown','warden','storm','frost','ember','lightning','duelist','cantor','counter','beacon','arrow','sunburst','lunge','dodge','charge']){
  const svg=icon(k).replaceAll('1em','256').replaceAll('currentColor','#f5cd7a').replace(/var\(--[^,]+,([^)]+)\)/g,'$1');
  if(!svg.includes('sigil-'+k+'"'))throw Error('Unknown emblem '+k);
  icons[k]=await loadImage(Buffer.from(svg));
 }
 return {icons,halo:makeHalo(),ember:emberField(),grain:makeDust(),veil:veil(),queen:await loadImage(raw(41))}
}


// The film's lower thirds describe the accepted event. Timing is local to
// each shot. The lower-left plume is transparent well before the photograph's
// centre, leaving the characters and tiles visible throughout the edit.
const badges={
 shrine:['crown','ACT I   •   GLASSFEN','The Crossing'],
 heir:['warden','CROWN WARDEN','Mara Venn'],
 rain:['storm','TURN FOUR','The flood rises'],
 freeze:['frost','FROST','Two turns of ice'],
 sun:['cantor','VESPER CANTOR','Sunburst'],
 lunge:['duelist','ASH DUELIST','Lunge']
};
function lower(c,art,name,t,n){
 const badge=badges[name];if(!badge)return;
 const [glyph,note,what]=badge;
 const opening=name==='shrine';
 const a=t*(n-1),enter=opening?4:0;
 const k=ease(a,enter,enter+9)*ease(a,n-1,n-8);
 if(k<.005)return;
 const r=opening?33:27,x=57,ty=opening?626:634,fontSize=opening?54:41;
 const ox=x+r*2+21;
 c.save();c.globalAlpha=k;
 const soft=grad(c.createRadialGradient(174,624,26,174,624,494),[
  [0,'rgba(2,10,15,.88)'],[.45,'rgba(2,10,15,.71)'],[1,'rgba(2,10,15,0)']]);
 c.save();c.translate(0,630);c.scale(1,.49);c.translate(0,-630);wash(c,soft,0,295,678,800);c.restore();
 c.translate(-9*(1-ease(a,enter,enter+14)),4*(1-k));
 seal(c,art.icons[glyph],x+r,ty-fontSize*.61,r);
 const w=label(c,what,ox,ty,fontSize,{weight:600,track:.25});
 label(c,note,ox+2,ty-fontSize*.98,opening?20:17.5,{face:'Ledger',paint:'#ffe4a0',weight:600,track:3.34});
 rule(c,ox+5,ty+15,w-9,ease(a,enter-2,enter+19));
 c.restore();
}
function pointer(c,x,y,u,r=30,wide=false){
 if(u<0||u>1)return;
 c.save();c.globalAlpha=ease(u,0,.13)*ease(u,1,.65);
 const k=ease(u,0,.77),diam=r*(.48+.85*k);
 spot(c,x,y,diam*1.65,'255,226,149',.23*(1-k));
 c.shadowColor='#080a10';c.shadowBlur=2.31;
 const gold=lineGold(c,x-diam,y,diam*2);
 c.translate(x,y);if(wide)c.scale(1,.65);
 arc(c,0,0,diam,2.2,gold);
 for(let i=0;i<4;i++){
  gem(c,0,-diam,2.9,5.6,'#ffecb4');c.rotate(PI/2)
 }
 c.restore();
}
function interaction(c,name,t){
 // Points measured on the unmodified 1280×720 HUD. Each ring is an
 // editorial touch indicator centred on a real tile or button.
 const q=t;
 switch(name){
  case 'grid':pointer(c,544,511,(q-.41)/.64,28,true);break;
  case 'preview':pointer(c,546,511,q/.31,38,true);pointer(c,1036,659,(q-.62)/.41,31);break;
  case 'magic':pointer(c,591,660,(q-.17)/.84,33);break;
  case 'mark':pointer(c,824,409,q/.58,50);pointer(c,1036,659,(q-.55)/.49,31);break;
  case 'conduit':pointer(c,1036,659,(q-.61)/.42,30);break;
  case 'guard':pointer(c,885,659,(q-.17)/.84,33);break;
  case 'warden':pointer(c,930,174,(q-.61)/.42,33);break;
  case 'cantor':pointer(c,1186,666,(q-.62)/.41,34);break;
  case 'duelist':pointer(c,1020,174,q/.42,35);pointer(c,1186,666,(q-.62)/.41,34);break;
  case 'riposte':pointer(c,1036,659,(q-.21)/.85,31);break;
  case 'last':pointer(c,1036,659,(q-.58)/.44,30);break;
 }
}
function antiphon(c,art,x,y,scale,opacity=1){
 c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(scale,scale);
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  const gold=lineGold(c,42,0,298);
  c.fillStyle=gold;c.beginPath();c.moveTo(46,-1.7);c.lineTo(351,0);c.lineTo(46,1.7);c.fill();
  for(let i=0;i<3;i++){
   gem(c,26+8*i,0,2.25+i*.61,3+i,'#dfb363');
   gem(c,310+11*i,0,2.66+i*.43,3.8+i,'#e3bf77')
  }
  c.restore();
 }
 gem(c,0,0,11,11,'#deb065',1.25);
 star(c,0,0,14,17,'#ffe6ac');gem(c,0,0,2.2,3.2,'#aa4a2d');
 c.restore()
}
function heading(c,art,x,y,scale=1,time=1,opacity=1){
 const k=ease(time,0,1);
 c.save();c.translate(x,y+(1-k)*16);c.scale(scale,scale);c.globalAlpha*=opacity;
 const span=62*(1+.75*(1-k));
 for(const side of [-1,1]){
  c.save();c.scale(side,1);const g=lineGold(c,span,-84,113);
  gem(c,span+62,-84,60,1.61,g);gem(c,span,-84,3.33,4.87,'#e2af62');c.restore();
 }
 label(c,'The',0,-73,34,{anchor:'center',weight:600,track:6+(1-k)*3});
 label(c,'Fallow Crown',0,24,102,{anchor:'center',weight:600,track:3.1+(1-k)*2.8,deep:true});
 antiphon(c,art,0,62,.94,1);
 label(c,'THE CROSSING',0,125,32,{anchor:'center',face:'Ledger',track:10.1+(1-k)*4,weight:600,paint:'#f8e3b2'});
 c.restore()
}
function finalCard(c,art,t){
 const open=ease(t,-.06,.25),drift=1-.207*Math.exp(-t*7.8)+.052*t;
 const cy=272-12*open;
 wash(c,'#021118');
 c.save();c.globalAlpha=.22;
 c.drawImage(art.queen,-64+16*t,-46+9*t,W*1.1,H*1.1);
 c.restore();
 const backdrop=grad(c.createLinearGradient(0,0,0,H),[
  [0,'rgba(1,13,20,.14)'],[.31,'rgba(4,17,23,.46)'],[.58,'rgba(6,17,24,.82)'],[1,'#020d15']]);
 wash(c,backdrop);
 spot(c,640,138,601,'225,146,50',.188);
 c.save();c.translate(640,cy);c.rotate(-.083+.093*t);
 c.globalAlpha=.41+.28*(1-open);const size=1090*drift;
 c.drawImage(art.halo,-size/2,-size/2,size,size);c.restore();
 const shadow=grad(c.createLinearGradient(0,242,0,665),[
 [0,'rgba(1,13,20,0)'],[.23,'rgba(1,13,20,.66)'],[.51,'rgba(1,13,20,.84)'],[.83,'rgba(1,13,20,.62)'],[1,'rgba(1,13,20,.18)']]);
 wash(c,shadow);
 c.drawImage(art.grain,0,0);motes(c,art.ember,t*5.2,.88);
 const shine=.71+.29*Math.sin(t*7.45);
 spot(c,640,214,178,'252,167,61',.27*shine);
 c.save();c.translate(640,205);c.scale(.79+.21*open,.79+.21*open);
 rays(c,0,0,79,134,96,2.5,.57,t*.18);
 arc(c,0,0,75,1,'#d7ad60');
 seal(c,art.icons.crown,0,0,69);
 for(const sign of [-1,1]){star(c,sign*76,0,10,16,'#ffe5a7')}
 c.restore();
 heading(c,art,640,404,.993,(t-.01)/.35,ease(t,-.011,.168));
 c.drawImage(art.veil,0,0);
 if(t<.2)wash(c,fade('252,212,125',.91*ease(t,.18,-.034)));
 if(t>.85)wash(c,fade('1,7,10',ease(t,.887,1)));
}
async function poster(art,n=147){
 const img=canvas(),c=ctx(img),hero=await loadImage(raw(n));
 wash(c,'#071822');
 c.drawImage(art.queen,-321,-18,1376,774);
 wash(c,grad(c.createLinearGradient(0,0,0,720),[
 [0,'rgba(4,13,20,.21)'],[.44,'rgba(6,18,24,.53)'],[.79,'rgba(5,14,20,.86)'],[1,'#020d15']]));
 const overlay=canvas(),d=ctx(overlay);
 d.drawImage(hero,301,-10,1344,756);
 d.globalCompositeOperation='destination-in';
 wash(d,grad(d.createLinearGradient(319,0,858,0),[[0,'rgba(0,0,0,0)'],[.48,'rgba(0,0,0,.35)'],[1,'#000']]));
 c.drawImage(overlay,0,0);
 spot(c,346,175,394,'228,164,76',.096);
 const p=grad(c.createLinearGradient(0,0,W,0),[
  [0,'rgba(2,9,15,.52)'],[.36,'rgba(3,14,19,.23)'],[.669,'rgba(3,14,19,0)'],[1,'rgba(6,13,18,.12)']]);
 wash(c,p);
 c.save();c.globalAlpha=.42;c.drawImage(art.halo,12,-137,708,708);c.restore();
 wash(c,grad(c.createLinearGradient(0,211,0,H),[
 [0,'rgba(5,14,21,0)'],[.37,'rgba(3,13,19,.49)'],[1,'rgba(3,13,19,.16)']]));
 c.drawImage(art.veil,0,0);motes(c,art.ember,2.53,.61);
 seal(c,art.icons.crown,366,199,58);
 heading(c,art,366,375,.74);
 label(c,'ACT I     •     GLASSFEN',366,574,21,{face:'Ledger',anchor:'center',paint:'#f1cf8b',track:3.21,weight:600});
 return img
}
module.exports={root,game,raw,canvas,ctx,materials,poster,lower,interaction,finalCard,grad,spot,fade,clamp,ease,lerp,wash};

