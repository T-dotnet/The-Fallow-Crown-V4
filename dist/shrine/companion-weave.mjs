// Each household's embroidered wool, damask, leather and chased metal share one
// cloth sheet on a 512 × 768 grid. UVs belong to the cut of the garment, before either
// the skeleton or the wind moves it. No sprite overlays or extra draw calls.
import * as T from './vendor/three.module.min.js';
import {Forge,GLAZE,PI,TAU,sin,cos,rng,CLOTH,METAL,ENAMEL,STEEL,LEATHER} from './forge.mjs';
import {mobileDisplay} from './resolution.mjs';

const swatches={
 cloak:[0,0,512,512],brocade:[0,512,256,256],stole:[256,512,128,256],
 etch:[384,512,128,256],chasing:[384,512,128,212],binding:[384,728,128,40]
};
const third=()=>globalThis.document?.documentElement?.dataset?.edition==='v3';
const dye={
 // Ground, shade, border, silk, couching, stone and a second thread.
 archer:['265339','112f25','934824','9eb263','edc669','c75827','cc8143'],
 guard:['234361','112437','882f21','8faeb8','f8ca75','f47832','58989e'],
 healer:['e8d4a0','9f7243','972320','935135','fff3bb','b22218','b53c23'],
 mage:['163f7d','161a41','38858d','78cadd','f8d57d','43ede8','46aaba'],
 smith:['a72b15','531d1b','66291c','e88136','f7c95f','fa9b45','edbb63'],
 scout:['10534f','0b2736','d37a20','76afb0','ffe08c','ffc049','ef9d4c']
};
const cavity='#331416',glint='#fff5bd';
const speck=(ctx,x,y,r,c)=>{
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
};
function line(ctx,d,c,w=1){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(d));
}
function shape(ctx,d,c){
 ctx.fillStyle=c;ctx.fill(new Path2D(d));
}
function repeat(ctx,n,fn){
 for(let i=0;i<n;i++){ctx.save();ctx.rotate(TAU*i/n);fn(i);ctx.restore()}
}
function mirror(ctx,fn){
 for(const s of [-1,1]){ctx.save();ctx.scale(s,1);fn(s);ctx.restore()}
}
function lozenge(ctx,x,y,r,c){
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.71,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.71,y);ctx.closePath();
 ctx.fillStyle=c;ctx.fill();
}
function halo(ctx,r,c,w){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
}
function knot(ctx,x,y,c,d){
 ctx.save();ctx.translate(x,y);
 repeat(ctx,4,()=>{
  shape(ctx,'M0 -3C-6 -5 -4 -10 0 -12C4 -10 6 -5 0 -3',c);
  line(ctx,'M0 -3L0 -8',d,1.3);
 });
 lozenge(ctx,0,0,3.8,c);ctx.restore();
}
// The medallion on Borin's cape and the swallow on Zora's are already
// embossed in 3D. Their grounds leave the silhouette of the raised work clear.
function crest(ctx,id,colors){
 const [ground,shade,border,silk,gold,jewel,accent]=colors;
 const bright=id==='healer'?border:gold;
 const outline=(d,c,w)=>{line(ctx,d,shade,w+3);line(ctx,d,c,w)};
 const fill=(d,c)=>{line(ctx,d,shade,3.5);shape(ctx,d,c)};
 if(id==='archer'){
  // Rowan leaves and the arrow that once cut the bell rope.
  mirror(ctx,()=>{
   outline('M2 62Q80 13 45 -48',bright,3);
   for(let i=0;i<5;i++){
    ctx.save();ctx.translate([10,27,42,50,53][i],[55,38,19,-3,-26][i]);ctx.rotate(.91-.34*i);
    fill('M0 0Q-11 -15 -3 -28Q8 -16 0 0',i%2?bright:accent);
    fill('M2 -1Q10 -17 22 -21Q22 -7 2 -1',i%2?accent:bright);
    line(ctx,'M0 0L-2 -18 M1 -2L16 -15',shade,1.6);ctx.restore();
   }
   for(const [x,y] of [[22,3],[32,-7],[21,-16]]){
    speck(ctx,x,y,6,shade);speck(ctx,x,y,4.7,jewel);speck(ctx,x-1,y-2,1.6,gold);
   }
  });
  outline('M0 50L0 -53',glint,4);
  fill('M0 -82L-14 -44L0 -51L14 -44Z',bright);
  for(let i=0;i<4;i++)mirror(ctx,()=>{ctx.save();ctx.translate(0,i*7+25);
   shape(ctx,'M0 0L12 -8L12 -2L0 6Z',bright);ctx.restore()});
 }else if(id==='guard'){
  for(let i=0;i<3;i++){
   ctx.save();ctx.translate(0,37+i*11);ctx.scale(1-.17*i,1);
   outline('M-65 0 Q-49 -10 -32 0T0 0T32 0T65 0',i===1?glint:accent,4);ctx.restore();
  }
  mirror(ctx,()=>{
   outline('M-44 10L45 -39',gold,3.3);
   fill('M31 -33L49 -52L66 -51L58 -36L33 -30Z',gold);
   line(ctx,'M30 -31L58 -46',shade,1.9);
  });
  fill('M-77 -5Q0 21 77 -5L46 21Q0 33 -46 21Z',bright);
  line(ctx,'M-63 2Q0 24 63 2',shade,3.5);
  outline('M0 -7L0 -76',gold,4);
  fill('M3 -72L3 -21L37 -21Z',silk);
  fill('M-5 -59Q-41 -44 -35 -21L-4 -21Z',glint);
  shape(ctx,'M0 -75L32 -83L24 -73L33 -65L1 -64Z',jewel);
 }else if(id==='mage'){
  // Crescent moon and ripples of the tideglass.
  fill('M-54 -49C-56 34 56 34 54 -49C96 47 -96 47 -54 -49Z',glint);
  repeat(ctx,8,i=>{
   shape(ctx,i%2?'M-6 0L0 -29L6 0Z':'M-6 0L0 -45L6 0Z',i%2?gold:silk);
  });
  speck(ctx,0,0,13,shade);speck(ctx,0,0,8,jewel);speck(ctx,-2,-3,3,glint);
  for(const x of [-32,0,32]){
   ctx.save();ctx.translate(x,x===0?66:49);
   fill('M0 -17Q20 11 0 14Q-20 11 0 -17',silk);lozenge(ctx,0,4,6,glint);ctx.restore();
  }
  mirror(ctx,()=>{lozenge(ctx,29,-43,7,glint);lozenge(ctx,16,-61,4,jewel)});
 }else if(id==='healer'){
  // The cut pomegranate on Ana's medicine pouch.
  fill('M0 -31C-48 -54 -72 22 -31 45Q0 66 31 45C72 22 48 -54 0 -31Z',border);
  fill('M-11 -30L-25 -56L-7 -50L0 -73L7 -50L25 -56L11 -30Z',border);
  line(ctx,'M0 -26L0 46 M0 6L34 -16 M0 6L-34 -16',gold,3);
  mirror(ctx,()=>{
   for(const [x,y] of [[11,-14],[17,-27],[31,-23],[15,11],[31,2],[36,19],[15,32],[25,24]])lozenge(ctx,x,y,7,gold);
   outline('M3 62Q82 42 61 -26',bright,2);
   shape(ctx,'M55 27Q43 -6 75 -39Q79 -10 55 27',border);
   shape(ctx,'M45 42Q68 17 89 9Q83 28 45 42',accent);
   shape(ctx,'M22 58Q59 39 68 45Q52 64 22 58',border);
  });
 }else{
  repeat(ctx,8,()=>lozenge(ctx,0,70,6,accent));
  halo(ctx,77,silk,2);
 }
}
function field(ctx,id,p){
 const [,shade,,silk,gold,,accent]=p;
 const wave='M-32 31Q-32 0 0 -32Q32 0 32 31M-32 31Q0 12 32 31';
 // A repeat keyed to the body's seams. Brightest knots sit at the centre of
 // the diamonds and the herringbone dies away underneath them.
 ctx.save();ctx.globalAlpha=.37;
 for(let j=0;j<=4;j++)for(let i=-1;i<=4;i++){
  ctx.save();ctx.translate((i+(j%2)*.5)*64,j*64);
  line(ctx,wave,shade,4);line(ctx,wave,silk,1.7);
  mirror(ctx,()=>{
   line(ctx,'M0 24Q22 12 19 -1C16 -13 3 -5 8 3Q13 8 15 0',silk,2.1);
   shape(ctx,'M0 19Q10 10 4 3Q-3 9 0 19',accent);
  });
  if(id==='mage'||id==='scout')lozenge(ctx,0,-13,7,gold);
  else if(id==='guard'||id==='archer')shape(ctx,'M0 -6L-6 -15L0 -24L6 -15Z',gold);
  else {ctx.save();ctx.translate(0,-14);ctx.scale(.55,.55);knot(ctx,0,0,gold,shade);ctx.restore()}
  ctx.restore();
 }
 ctx.restore();
}
function border(ctx,width,h,p){
 const [,shade,edge,silk,bright,jewel]=p;
 ctx.save();ctx.fillStyle=edge;ctx.fillRect(-width/2,0,width,h);
 ctx.fillStyle=shade;ctx.globalAlpha=.45;ctx.fillRect(-width/2,0,width,h);ctx.globalAlpha=1;
 mirror(ctx,()=>{
  const x=width/2-3;
  for(const [d,c,w] of [[0,bright,3],[-3,shade,1.5],[-5,silk,1],[-9,bright,1]]){
   ctx.fillStyle=c;ctx.fillRect(x+d,0,w,h);
  }
  for(let k=0;k<h;k+=9)speck(ctx,x-6,k,1.2,bright);
 });
 const n=Math.max(2,Math.round(h/width)),l=h/n;
 for(let i=0;i<n;i++){
  ctx.save();ctx.translate(0,(i+.5)*l);ctx.scale((width-21)/30,l/42);
  mirror(ctx,()=>{
   line(ctx,'M0 -21 Q23 -9 0 4Q-4 -2 0 -8',bright,1.88);
   shape(ctx,'M1 14Q2 6 13 2L8 10Z',silk);
  });
  lozenge(ctx,0,0,6,bright);lozenge(ctx,0,0,3,jewel);
  ctx.restore();
 }
 ctx.restore();
}
function cloak(ctx,id,p){
 const [main,shade,edge,silk,gold,jewel,accent]=p;
 const mage=id==='mage',winter=id==='smith'||id==='scout';
 ctx.fillStyle=main;ctx.fillRect(0,0,512,512);
 // Broad shadows and highlights are tied to the pleats. These stay
 // attached underneath the shorter moving glints supplied by the shader.
 const r=rng(769+id.charCodeAt(0));
 ctx.save();
 for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
  ctx.save();ctx.translate((i+j%2*.5)*64,j*57);
  ctx.globalAlpha=.24;
  line(ctx,'M0 -54Q30 -33 32 0Q0 18 -32 0Q-30 -33 0 -54',shade,3.4);
  line(ctx,'M0 -55Q30 -34 32 -1Q0 17 -32 -1Q-30 -34 0 -55',silk,1.6);
  mirror(ctx,()=>{
   line(ctx,'M1 -3Q22 -9 16 -26Q5 -37 6 -17Q15 -15 12 -23',silk,2);
   shape(ctx,'M3 -5Q13 -16 22 -7Q13 -3 3 -5',accent);
  });
  if(mage)lozenge(ctx,0,-36,8,gold);
  else knot(ctx,0,-36,silk,shade);
  ctx.restore();
 }
 for(let i=0;i<80;i++){
  const stripe=Math.floor(i/20),x=stripe*128+r(3,104),y=r(-50,73),w=r(1.7,15);
  ctx.globalAlpha=r(.026,.102);ctx.fillStyle=i%3===0?silk:shade;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-4,188,x+28,297,x+20,512);
  ctx.lineTo(x+20+w,511);ctx.bezierCurveTo(x+13+w,348,x+w,168,x+w,y+35);ctx.fill();
 }
 const sweep=ctx.createLinearGradient(0,0,0,512);sweep.addColorStop(0,shade+'ee');sweep.addColorStop(.58,shade+'14');sweep.addColorStop(1,shade+'80');
 ctx.globalAlpha=1;ctx.fillStyle=sweep;ctx.fillRect(0,0,512,512);ctx.restore();
 for(const x of [22,490]){ctx.save();ctx.translate(x,0);border(ctx,44,512,p);ctx.restore()}
 ctx.save();ctx.translate(0,490);ctx.rotate(-PI/2);border(ctx,45,512,p);ctx.restore();
 ctx.save();ctx.translate(256,winter?230:250);
 ctx.scale(1,winter?.692:.666);
 // Radiating silk couching. Winter pieces remain open for their brasswork.
 const radius=winter?181:132;
 ctx.save();ctx.globalAlpha=.64;
 repeat(ctx,32,i=>{
  const y=radius+(i%2?8:28);
  ctx.strokeStyle=i%2?silk:gold;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(0,radius-6);ctx.lineTo(0,y);ctx.stroke();
  lozenge(ctx,0,y,i%2?3:5,gold);
 });
 ctx.restore();
 if(!winter){
  ctx.fillStyle=shade+'ce';ctx.beginPath();ctx.arc(0,0,117,0,TAU);ctx.fill();
  for(const [radius,color,w] of [[95,silk,1.6],[100,gold,3],[112,edge,11],[119,gold,3],[125,shade,2],[129,gold,1.4]])halo(ctx,radius,color,w);
  repeat(ctx,32,i=>lozenge(ctx,0,111,i%2?4:6.4,i%2?gold:glint));
 }else{halo(ctx,radius-9,shade,3);halo(ctx,radius-12,gold,2)}
 crest(ctx,id,p);ctx.restore();
 // Tied palms at each side, above the heavier embroidered bottom band.
 ctx.save();ctx.translate(256,0);
 mirror(ctx,()=>{
  line(ctx,'M12 428Q140 412 201 345',shade,5);
  line(ctx,'M12 428Q140 412 201 345',gold,2.5);
  for(let i=0;i<8;i++){
   ctx.save();ctx.translate(37+21*i,422-i*3-i*i*.77);ctx.rotate(-i*.118);
   shape(ctx,'M0 0Q-14 -8 -10 -17Q7 -12 0 0',i%2?silk:gold);
   shape(ctx,'M4 3Q14 5 17 14Q6 16 4 3',i%2?gold:accent);ctx.restore();
  }
  lozenge(ctx,0,426,12,gold);
 });
 ctx.restore();
 for(const x of [23,489])knot(ctx,x,490,gold,jewel);
}
function stole(ctx,id,p){
 const [,shade,border,silk,gold,jewel,accent]=p;
 ctx.globalAlpha=.91;ctx.fillStyle=id==='healer'?border:shade;ctx.fillRect(0,0,128,256);ctx.globalAlpha=1;
 ctx.save();ctx.translate(64,0);
 mirror(ctx,()=>{
  line(ctx,'M58 0L58 179L0 245',gold,3.8);
  line(ctx,'M49 0L49 172L0 229',id==='healer'?accent:silk,2);
  for(let j=0;j<20;j++)lozenge(ctx,53,j*8+9,3,gold);
  for(let i=0;i<6;i++)lozenge(ctx,8+i*7,225-i*8,3.5,gold);
  if(id==='archer'){
   // An upright shaft with arrow-shaped rowan leaves.
   for(let j=0;j<4;j++){
    ctx.save();ctx.translate(0,61+27*j);
    shape(ctx,'M0 17Q21 20 34 -15Q14 -13 0 17',j%2?silk:gold);
    line(ctx,'M0 17L26 -4',shade,2);ctx.restore();
   }
   line(ctx,'M0 49L0 155',gold,3);shape(ctx,'M0 11L13 57L0 47Z',accent);
  }else if(id==='mage'){
   line(ctx,'M28 0L28 69Q28 104 0 120',silk,2.1);
   line(ctx,'M12 0L12 87',gold,1.8);
   shape(ctx,'M0 145Q48 128 38 78Q32 125 0 126Z',gold);
   for(let j=0;j<3;j++)lozenge(ctx,20+5*j,91-22*j,7,glint);
   shape(ctx,'M0 74L16 99L0 106Z',jewel);
  }else if(id==='guard'){
   for(let i=0;i<4;i++){
    ctx.save();ctx.translate(0,56+i*21);
    line(ctx,'M0 16Q17 0 31 1Q36 -14 25 -15 Q16 -13 23 -6',i%2?gold:accent,3.1);ctx.restore();
   }
   lozenge(ctx,0,45,19,jewel);lozenge(ctx,0,45,12,gold);
  }else if(id==='healer'){
   line(ctx,'M4 13Q38 44 31 64Q23 88 17 122',gold,2.8);
   for(let i=0;i<3;i++){ctx.save();ctx.translate(5*i,-9*i);
    shape(ctx,'M16 123Q11 104 34 95Q37 109 16 123',i%2?accent:gold);ctx.restore()}
   lozenge(ctx,0,66,21,gold);lozenge(ctx,0,66,7,border);
  }else if(id==='smith'){
   line(ctx,'M38 0L38 102L0 142',accent,3.3);
   line(ctx,'M26 0L26 95L0 121',border,5.1);
   for(let i=0;i<4;i++)lozenge(ctx,0,38+i*20,7,i%2?gold:jewel);
   for(let i=0;i<6;i++)speck(ctx,33,i*16,2.8,gold);
  }else{
   line(ctx,'M0 62Q20 33 41 36',silk,3);
   for(let j=0;j<3;j++){
    ctx.save();ctx.translate(0,78+j*17);ctx.scale(1-j*.21,1);
    shape(ctx,'M0 7Q33 -18 44 -15Q33 -2 0 18',j%2?gold:accent);ctx.restore();
   }
   lozenge(ctx,0,51,17,gold);
  }
  line(ctx,'M3 145L28 171L0 204',silk,1.6);
 });
 lozenge(ctx,0,174,25,gold);lozenge(ctx,0,174,20,shade);
 ctx.restore();
}
// One repeat of each household's edge embroidery. A paired sprig bends
// around a jewel at the front seam, on the rolled cloth itself. Leave the
// ground transparent so each individual fold keeps its own dye and shade.
const braids={
 // Bow feather, ferry wake, healing bud and the two tides.
 archer:['M10 0Q34 -8 62 0','M12 -2L26 -12 21 -4 38 -13 32 -3 50 -10 44 -2 27 -1Z'],
 guard:['M9 2Q20 -11 31 1T54 0L63 0','M14 5Q25 12 33 3Q27 17 14 5M33 -6Q42 -14 51 -6L40 -5Z'],
 healer:['M8 0Q24 8 33 -1T62 0','M13 -3Q13 -15 25 -8Q21 -2 13 -3M24 -3Q30 -11 32 -4Q32 2 24 -3'],
 mage:['M8 0Q22 -12 31 -1C43 13 47 -11 62 0','M15 0Q27 14 31 3Q22 7 19 -2M34 -2Q42 -12 49 -5L42 -3Z'],
 // Hammer face, swallow wing, candle flame and bridge arches.
 smith:['M9 0L19 -6 31 1 43 -6 55 0H63','M18 -12L26 -6 19 -2 13 -6ZM26 5L33 2 39 7 32 10Z'],
 scout:['M9 0Q21 4 35 -2T63 0','M12 -3Q25 -12 43 -11L29 -5 38 -5 20 0ZM21 5L41 0 27 9Z'],
 torch:['M7 0Q23 10 36 0T62 0','M14 -1Q11 -9 23 -13Q18 -8 25 -7Q32 -9 30 -12Q34 1 20 1Z'],
 marshal:['M9 -2H62M12 6Q25 -9 36 6Q46 -7 58 6','M20 -6L25 -12 30 -6ZM33 2H39L37 10H35Z']
};
function binding(ctx,id,p){
 const [,dark,edge,silk,gold,jewel]=p;
 // Amber is the ground on Zora’s hood. Turn the thread over so the
 // swallow stays dark against the sunlit fold and the gold shines through.
 const shade=id==='scout'?gold:dark,thread=id==='healer'?edge:id==='scout'?dark:gold;
 const [vine,leaf]=braids[id];
 ctx.translate(64,20);
 ctx.globalAlpha=.85;
 for(const y of [-14,14]){
  ctx.fillStyle=shade;ctx.fillRect(-64,y,128,2);
  ctx.fillStyle=thread;ctx.fillRect(-64,y-1,128,1.35);
 }
 mirror(ctx,()=>{
  line(ctx,vine,shade,4.2);line(ctx,vine,thread,1.75);
  line(ctx,leaf,shade,1.5);shape(ctx,leaf,thread);
  speck(ctx,53,0,2.8,shade);speck(ctx,53,-.8,1.8,glint);
 });
 lozenge(ctx,0,0,14,shade);lozenge(ctx,0,0,12,thread);
 lozenge(ctx,0,0,8,id==='healer'?gold:jewel);lozenge(ctx,-1,-2,3,id==='healer'?silk:glint);
}
function etch(ctx){
 ctx.scale(1,2);
 // Dark and light lips of chasing. Fine lines fade to the local dye when
 // viewed from the combat camera.
 ctx.globalAlpha=.62;
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(i*32+16,24);ctx.scale(.75,.8);
  line(ctx,'M-21 -12Q-21 25 0 51Q21 25 21 -12',cavity,6);
  line(ctx,'M-21 -15Q-21 23 0 48Q21 23 21 -15',glint,3);
  lozenge(ctx,0,11,12,cavity);lozenge(ctx,0,9,7,glint);ctx.restore();
 }
 for(let i=0;i<=8;i++){lozenge(ctx,i*16,92,9,cavity);lozenge(ctx,i*16,90,6,glint)}
 ctx.fillStyle=cavity;ctx.fillRect(0,104,128,5);ctx.fillStyle=glint;ctx.fillRect(0,103,128,2);
 ctx.globalAlpha=1;
}
// The two river watch coats carry their seal as raised metal. Their
// brocade can occupy the full, otherwise unused cloak square. Redraw
// the paths at the new scale, keeping the same motif between the seams.
function raincoat(ctx,id,p){
 const scale=(swatches.cloak[2]-6)/(swatches.brocade[2]-6);
 ctx.translate(3,3);ctx.scale(scale,scale);ctx.translate(-3,-3);
 field(ctx,id,p);
}
export function raincoatChart(pattern){
 return (pattern==='torch'||pattern==='marshal')&&
  globalThis.document?.documentElement?.dataset?.illumination==='v4'?'cloak':'brocade';
}
function sheet(id,density=1,pattern=id){
 const canvas=document.createElement('canvas');
 canvas.width=512*density;canvas.height=768*density;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 ctx.scale(density,density);
 const p=dye[id].map(c=>'#'+c);
 ctx.lineCap=ctx.lineJoin='round';
 const panels=third()?{cloak,brocade:field,stole,chasing:etch,binding}:{cloak,brocade:field,stole,etch};
 if(raincoatChart(pattern)==='cloak')panels.cloak=raincoat;
 for(const [k,fn] of Object.entries(panels)){
  const [x,y,w,h]=swatches[k];
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  if(k==='chasing')ctx.scale(1,h/256);
  fn(ctx,k==='binding'?pattern:id,p);ctx.restore();
 }
 const result=new T.CanvasTexture(canvas);
 result.name=id+' · goldwork';result.flipY=false;result.anisotropy=4*density;
 return result;
}

// Only dressed panels use the extra sampler. A whole mesh may have
// untreated metal, cloth, jewels, a painted face and hair, in a single draw.
// UV.x ∈ [2,3] indexes goldwork, [4,5] follows a swept hair curl.
const dyeLayer=`
 float giltThread=0.;
 if(st.x>3.5){
  float vane=st.x*50.2655+1.68*sin(st.y*5.7)+sin(st.y*17.3)*.52;
  float stria=sin(vane)+.52*sin(vane*2.+1.2);
  float mask=1.-smoothstep(.75,3.8,fwidth(vane));
  if(detailTier>.58){
   // Finer strands follow the authored curve, right through the curl.
   stria+=.41*fineCloth()*fibre(3.*vane+.93*st.y);
   if(detailTier>1.)stria+=.24*(detailTier-1.)*fibre(5.*vane-1.42*st.y);
  }
  float nap=.84+.18*sin(st.y*3.14159)+.22*mask*stria;
  float sheen=smoothstep(.57,.915,gloss+.069*stria)*sunValue;
  // Lift the warm edge of each lock, leaving a cool, narrow band just
  // under the sheen. Both survive the loss of individual strands on phones.
  float curl=smoothstep(.29,.73,gloss)*(.47+.53*sunValue);
  base*=nap;
  base+=vec3(.038,.048,.058)*curl*(1.-sheen)*(.46+.54*mask);
  base+=vec3(.205,.143,.094)*sheen*mask*(.93+.47*stria);
 }else if(st.x>1.5){
  vec4 thread=texture2D(vesture,st-vec2(2.,0.));
  float silk=smoothstep(.48,.94,thread.r)*smoothstep(.05,.41,thread.r-thread.b);
  giltThread=thread.a*silk;
  if(detailTier>.58){
   // Tie the two directions of satin stitch to the original pattern.
   // The silk folds with the cape instead of sliding over its surface.
   vec2 cloth=(st-vec2(2.,0.))*vec2(512.,768.);
   float lay=fibre(1.84*cloth.y+.71*cloth.x);
   float stitch=fibre(2.37*cloth.x-.92*cloth.y);
   float gold=lay*.117+stitch*.053;
   // A twist of bright wire at intervals along the satin. The two ends
   // move together when the underlying cape folds or is previewed in town.
   if(detailTier>1.){
    float twist=fibre(.62*cloth.x+1.08*cloth.y+.66*stitch);
    gold+=(detailTier-1.)*.083*twist*lay;
   }
   thread.rgb*=1.+fineCloth()*mix(.039*stitch,gold,silk);
   giltThread*=1.+max(0.,detailTier-1.)*.37*lay;
  }
  base=mix(base,thread.rgb,thread.a);
 }
 // The old dye settles in the coarse valleys of the weave, on the model
 // rather than the screen. A second fine pass catches worn leather edges.
 if(mode>.5&&mode<1.5||mode>3.5&&mode<4.5){
  vec3 slub=texture2D(grain,brush.xy*2.7+col.gb*1.63).rgb-.5;
  float leather=smoothstep(.022,.14,col.r-col.g)*smoothstep(.022,.12,col.g-col.b);
  if(mode<1.5){
   float pit=smoothstep(.15,.38,-slub.y-.26*slub.z);
   base*=1.+.26*slub.y+.12*slub.z-.35*pit;
   base+=vec3(.24,.159,.079)*smoothstep(.17,.34,slub.x+.63*slub.y);
  }else{
   float cord=(brush.x*511.+abs(fract(brush.y*79.)-.5)*8.8);
   float thread=cos(cord)*(1.-smoothstep(1.3,3.45,fwidth(cord)));
   base*=1.+.36*slub.y+.204*slub.z+.582*slub.x+.067*thread;
   base+=leather*vec3(.156,.071,.022)*smoothstep(.16,.3,slub.y+.36*slub.z);
  }
 }`;
const touch=`
 c+=giltThread*vec3(.92,.693,.372)*(.065+.23*gloss*gloss+.075*fres);
 c+=vec3(.064,.087,.124)*giltThread*(1.-sunValue)*fres;
`;
export function clothPaint(id,source,pattern=id){
 if(!globalThis.document||!source?.isShaderMaterial)return source;
 const level=source.uniforms.detailTier;
 const density=level?.value>1?2:1;
 const texture=sheet(id,density,pattern);
 if(!texture)return source;
 const civic=raincoatChart(pattern)==='cloak'?'#define CIVIC_BROCADE\n':'';
 const fragmentShader=civic+'uniform sampler2D vesture;\n'+source.fragmentShader
    .replace('vec3 c;\n float relief=1.;',dyeLayer+'\n vec3 c;\n float relief=1.;')
    .replace('// Roll off sunlit',touch+'\n // Roll off sunlit');
 const material=new T.ShaderMaterial({
  uniforms:{...source.uniforms,vesture:{value:texture}},
  vertexShader:source.vertexShader,fragmentShader,side:T.DoubleSide
 });
 // One costume owns one sheet. The head borrows its uniform, and a
 // wardrobe may evict several meshes sharing the same fabric at once.
 const original=material.onBeforeRender;
 function release(){
  material.removeEventListener('dispose',release);
  material.onBeforeRender=original;
  material.uniforms.vesture.value.dispose();
 }
 material.addEventListener('dispose',release);
 // Characters are often built before the first resize. Draw their
 // original vector work at double resolution once a large buffer needs
 // it, retaining its mip chain through later resizes. The face material
 // shares the same uniform and still samples the original painted face.
 if(level&&density===1&&!mobileDisplay()){
  material.onBeforeRender=()=>{
   // A small desktop viewport can still bring a single embroidered
   // collar right up to the lens. Follow the actual projection there.
   const near=source.uniforms.faceMap?.value?.userData?.closePortraits&&
    level.value>.58&&source.uniforms.unitPixels?.value>650;
   if(level.value<=1&&!near)return;
   material.onBeforeRender=original;
   const full=sheet(id,2,pattern);
   if(!full)return;
   material.userData.restitch?.(full);
   material.uniforms.vesture.value=full;
   texture.dispose();
  };
 }
 return material;
}
// Filter around the projected shadow texel with the stage's own bias.
// A phone can interpolate the four comparisons it already makes. A
// dense desktop panel resolves the longer shoulders of a quadratic kernel.
export const garmentShadow=(panel)=>`
 bool turned=${panel};
 float sunValue;
 if(turned&&reflection<.5){
  vec3 d=sunCoord.xyz*.5+.5;
  float test=d.z-.00029-(1.-ndl)*.00077;
  vec2 p=d.xy/bias;
  if(detailTier<=.58){
   vec2 phase=fract(p-.5),tap=(floor(p-.5)+.5)*bias;
   vec4 z=vec4(texture2D(shadowInk,tap).r,texture2D(shadowInk,tap+vec2(bias,0.)).r,
    texture2D(shadowInk,tap+vec2(0.,bias)).r,texture2D(shadowInk,tap+bias).r);
   vec4 visible=step(test,z);
   vec2 row=mix(visible.xz,visible.yw,phase.x);
   sunValue=mix(row.x,row.y,phase.y);
  }else{
   vec2 delta=fract(p)-.5;
   vec2 left=.5*(.5-delta)*(.5-delta),right=left+delta;
   vec2 mid=1.-left-right;
   vec3 wx=vec3(left.x,mid.x,right.x);
   vec3 wy=vec3(left.y,mid.y,right.y);
   vec2 texel=(floor(p)+.5)*bias;
   sunValue=0.;
   for(int j=0;j<3;j++)for(int i=0;i<3;i++){
    vec2 tap=texel+vec2(i-1,j-1)*bias;
    sunValue+=wx[i]*wy[j]*step(test,texture2D(shadowInk,tap).r);
   }
  }
  sunValue=mix(sunValue,1.,smoothstep(.48,.50,max(abs(d.x-.5),abs(d.y-.5))));
 }else sunValue=shade(sunCoord.xyz,ndl);
`;

// Anchor the silk pattern to the cut, including where a fold turns from
// a vertical plane onto the shoulder. Keep a fixed number of rosettes
// around each roll so the two ends meet without half a flower.
const roll=`
 bool scarf=abs(mode-14.)<.25&&st.x>.1&&st.x<1.;
 bool fur=abs(mode-16.)<.25&&restPoint.y>.24;
 float breadth=min(length(dFdx(restPoint)),length(dFdy(restPoint)));
 float fineNap=1.-smoothstep(.0017,.005,breadth);
 float spindle=(st.x-.125)/.75;
 if(scarf){
  // Undo the fan's contraction on the upper return. Otherwise every
  // wedge on the inside of the scarf ends in a separate radial stripe.
  float turn=spindle*32.;
  float slip=fract(turn)-.5;
  float fan=max(.14,1.-max(0.,st.y-.75)*4.);
  spindle+=(slip/fan-slip)/32.;
  brush.xy=vec2(spindle,.196*st.y);
 }
`;
// Comb the winter collar downwards across the individual tufts. Rotate
// the existing three-plane fur brush from the length of a beast's back
// onto the drop of the collar, keeping detail end-on and in profile.
const shear=`
 }else if(fur){
  relief=.58;
  vec3 plait=restPoint.xzy*vec3(1.85,1.85,1.54);
  if(st.x>.1)plait.x+=.0022*sin(6.283185*spindle+.62*st.y);
  float tufts=texture2D(grain,brush.xy*vec2(5.38,2.77)).y-.5;
  float tip=st.x>.1?smoothstep(.18,.95,st.y):.32;
  c=base*(light*.78+vec3(.116,.127,.152))*(.898+.116*tip+.79*tufts+.134*tooth);
  c+=vec3(.142,.121,.092)*fres*fres;
  if(reflection<.5){
   if(coatEnabled)c=combCoat(c,base,plait,key,fres);
   else c*=1.+fineNap*.134*fibre(1317.*brush.x+71.*brush.y+tooth*3.2);
  }
`;
const fibres=`
 if(turned&&reflection<.5){
  // Follow the roll, soften the contact with the neck and keep the
  // silk thread visible on pale linen even in direct light.
  if(scarf){
   float pressure=smoothstep(.046,.132,length(restPoint.xz));
   float thread=fibre(103.6726*spindle+st.y*14.2+2.8*sin(spindle*25.13274+st.y*7.));
   c*=mix(1.,.755+.218*pressure+.043*thread,fineNap);
  }
  if(detailTier>.58&&!fur){
   // Dry, broken strokes in the ground paint. Oblique silver scrapes
   // stay on the enamel as the arm lifts. Use the existing paper mipmap.
   bool hard=mode<1.5||abs(mode-13.)<.25||abs(mode-15.)<.25;
   vec2 p=vec2(restPoint.x+.49*restPoint.z,restPoint.y-.55*restPoint.z);
   if(scarf)p=brush.xy;
   vec2 q=vec2(p.x+.36*p.y,p.y-.36*p.x)*vec2(1.7,6.25);
   vec3 scrub=texture2D(grain,q).rgb-.5;
   float dry=scrub.y+.63*scrub.z+.42*scrub.x;
   float wet=smoothstep(.086,.395,dry);
   float pressure=fineNap*fineCloth();
   c*=1.+pressure*(.27*dry+.205*scrub.x);
   if(hard)c+=mix(vec3(.37,.274,.122),vec3(.173,.285,.361),step(14.,mode))*pressure*wet*(.21+.37*gloss);
  }
 }
`;
export function finishWool(material){
 const source=material.fragmentShader;
 const shade='float sunValue=shade(sunCoord.xyz,ndl);';
 if(!source?.includes(shade))return;
 material.fragmentShader=source
  .replace(shade,roll+garmentShadow('fineNap>0.&&(fur||st.x>.01&&st.x<3.5&&(st.x<1.5||mode>3.5)&&abs(mode-10.)>.25)'))
  .replace('}else if(mode>11.5){',shear+'}else if(mode>11.5){')
  .replace('// Roll off sunlit',fibres+'\n // Roll off sunlit');
}

// Positive U below one is reserved here for the interior of a roll and
// the nap of a tuft. Keep the register of the embroidered lip (U >= 2).
export function turnCloth(m,first,n){
 const uv=m.uv;
 for(let i=0;i<n;i++){
  const u=.125+.75*i/n,a=u+.75/n;
  for(let j=0;j<6;j++)rectangle(uv,first+(j*n+i)*6,u,j/8,a,(j+1)/8);
  // The fan closes under the throat. Carry the last ring inwards and
  // let the weave narrow as it disappears below the chin.
  const k=2*(first+6*6*n+3*n+3*i);
  uv[k]=(u+a)*.5;uv[k+1]=1;
  uv[k+2]=u;uv[k+3]=.75;uv[k+4]=a;uv[k+5]=.75;
 }
}

// A five-sided lock still has the same silhouette. Round the light over
// each sweep with its radial normal and comb the grain from root to tip.
export function combFleece(m,first,tuft,n){
 for(let row=0;row<tuft.length-1;row++)for(let i=0;i<n;i++){
  const k=first+(row*n+i)*6,u=.125+.75*i/n;
  rectangle(m.uv,k,u,(row+1)/2,u+.75/n,row/2);
  for(let j=0;j<6;j++){
   const p=tuft[row+(j===0||j===1||j===3?1:0)],t=3*(k+j);
   const x=m.pos[t]-p[0],y=m.pos[t+1]-p[1]+(p===tuft[0]?.0035:0),z=m.pos[t+2]-p[2];
   const w=1/Math.hypot(x,y,z);
   m.norm[t]=x*w;m.norm[t+1]=y*w;m.norm[t+2]=z*w;
  }
 }
}

// The outer steel and oversleeves are stamped on last. Tag only their
// unpainted surfaces, so the material can leave the hands and tools alone.
export function markSleeves(actor){
 if(!third())return;
 for(const {shoulder} of actor.arms){
  const {surface,uv}=shoulder.children.find(o=>o.isMesh).geometry.attributes;
  for(let i=0;i<uv.count;i++){
   if(uv.getX(i)!==0)continue;
   const s=surface.getX(i);
   if(s===CLOTH||s===METAL||s===STEEL||s===ENAMEL||s===LEATHER)uv.setX(i,.03125);
  }
 }
}

const panel=kind=>swatches[kind==='etch'&&third()?'chasing':kind];
export function textileUV(kind,u,v){
 const [x,y,width,height]=panel(kind);
 // A few pixels of bleed prevent a bright line at the back seam.
 return [2+(x+3+(width-6)*u)/512,(y+3+(height-6)*v)/768];
}
// A lathed panel and a hair tube both use the same two triangles. Write
// the shared diagonal directly, without allocating four tiny UV pairs per
// quad on every costume, including the thousands of swept hair segments.
function rectangle(uv,first,u,v,a,b,turn=false){
 const x=first*2+(turn?1:0),y=first*2+(turn?0:1);
 uv[x]=u;uv[y]=v;uv[x+2]=a;uv[y+2]=v;uv[x+4]=a;uv[y+4]=b;
 uv[x+6]=u;uv[y+6]=v;uv[x+8]=a;uv[y+8]=b;uv[x+10]=u;uv[y+10]=b;
}
export function coatGrid(m,first,n,rows,kind,{repeat=1,cape=false,stride=rows}={}){
 const [left,top,w,h]=panel(kind),width=n/repeat;
 // A rolled seam frames a complete jewel at the breast. Other garments
 // wrap across the spine so the painted front stays continuous.
 const front=kind==='binding'?width/2:Math.floor(n/2);
 for(let j=0;j<rows;j++){
  const y=(top+3+(h-6)*(cape?j/rows:1-j/rows))/768;
  const z=(top+3+(h-6)*(cape?(j+1)/rows:1-(j+1)/rows))/768;
  for(let i=0;i<n;i++){
   const k=first+(cape?i*stride+j:j*n+i)*6;
   const x=(cape&&kind!=='binding'?i:(i+front)%width)/width;
   const a=2+(left+3+(w-6)*x)/512,b=2+(left+3+(w-6)*(x+1/width))/512;
   rectangle(m.uv,k,a,y,b,z);
  }
 }
}
// Rolled collars are lathed in rows. The tucked ends of the hood were
// sewn down the length of each column, with an unembroidered selvedge.
export function edging(m,first,n,rows,repeat,stride=0){
 if(third())coatGrid(m,first,n,rows,'binding',{repeat,cape:!!stride,stride});
}
// The outer facet of a swept cord runs across the seam. Turn the repeat
// through a quarter circle as the thread follows the next ring of cloth.
export function cordEdge(m,first,n,repeat,stride){
 if(!third())return;
 const [x,y]=textileUV('binding',0,0),[r,b]=textileUV('binding',1,1);
 const width=n/repeat,step=(r-x)/width;
 for(let i=0;i<n;i++){
  const u=x+i%width*step;
  rectangle(m.uv,first+i*stride*6,b,u+step,y,u,true);
 }
}
export function tailored(m,kind,repeat,...args){
 const start=m.tags.length,result=m.lathe(...args);
 coatGrid(m,start,result[0].length,result.length-1,kind,{repeat});
 return result;
}
// The head sculpt still provides the facial UVs. Here we only unfold the
// tubes that form the locks, so a strand can run uninterrupted to its tip.
export class Coiffure extends Forge{
 tube(path,width,color,material,sides=6,closed=false){
  const first=this.tags.length;
  super.tube(path,width,color,material,sides,closed);
  if(material!==GLAZE||sides<5||closed||path.length<5)return;
  for(let i=0;i<path.length-1;i++)for(let j=0;j<sides;j++){
   const u=4+j/sides,v=4+(j+1)/sides,a=(i+1)/(path.length-1),b=i/(path.length-1);
   rectangle(this.uv,first+(i*sides+j)*6,u,a,v,b);
  }
 }
}
