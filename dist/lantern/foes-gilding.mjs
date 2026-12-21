// The workshop paints in millimetres. A hand can therefore lay a stroke
// along a cut edge on the mesh, including the curve under each eye.
import {TAU,sin,cos,rng,ENEMY} from '../shrine/forge.mjs';
import {portraitInk} from '../shrine/portrait-ink.mjs';
import {sides,ice,cream} from './foes-work.mjs';

function sheet(paint,name,draw,grid,height,size,large,centre=0){
 const material=portraitInk(paint,name,g=>{
  if(centre)g.translate(0,centre);
  draw(g,brush(g));
 },{grid,height,size,large});
 // The same mesh works without a canvas (survey, low-level tests). In
 // that case retain the underlying metal and enamel, never the Warden map.
 const join=(m,a,b,c,tag)=>{
  if(material===paint)return m.join(a,b,c,tag,false);
  const uv=([x,y])=>[.5+x*1000/grid,(y*1000+centre)/height];
  for(let i=1;i<a.length;i++){
   const q=[a[i-1],a[i],b[i],b[i-1]];
   m.quad(...q,typeof c==='function'?c(i-1):c,ENEMY,null,q.map(uv));
  }
 };
 return {material,join};
}
function brush(g){
 function oval(c,x,y,w,h=w,a=0){
  g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
 }
 function wash(c,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+c);a.addColorStop(1,'#'+c.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 }
 function path(c,p){g.fillStyle='#'+c;g.fill(new Path2D(p))}
 function stroke(c,w,p){g.strokeStyle='#'+c;g.lineWidth=w;g.stroke(new Path2D(p))}
 return {oval,wash,path,stroke};
}

// A cut of purple fluorite, a river under ice, and the forked feathers
// of the lightning kite. The bevel on each leaf is separate from its ink.
function cheek(g,b,type,L){
 const {path,stroke,wash,oval}=b;
 const cold=type==='duelist',mason=type==='mason';
 const dark=cold?'092044':mason?'361831':'571029',light=cold?ice:cream;
 g.fillStyle='#'+dark;g.fillRect(-2,-1,188,194);
 wash(mason?'bd6941':cold?'208bac':'c44017',67,94,84,72);
 wash(mason?'78415b':cold?'16357d':'781336',33,64,51,48);
 path('180d2c9a','M7 134L35 88 65 66 50 91 138 126 149 159Z');
 path(light+'27','M27 126L54 94 128 142 66 124Z');
 path(L.hem+'8a','M7 120L37 82 71 66 51 74 23 66Z');
 if(cold){
  stroke('0d2041',5,'M10 95Q43 53 87 98Q99 113 82 118Q65 118 69 104Q77 97 86 105 M86 94Q112 103 112 126');
  stroke('73e4ea',3.2,'M10 96Q43 54 87 99Q99 113 82 118Q65 118 69 104Q77 97 86 105 M86 94Q112 103 112 126');
  stroke(ice,1.25,'M13 100Q47 61 82 99 M88 115Q79 121 72 114 M90 90Q116 102 118 129');
  path('b0f5ef','M31 90Q50 97 60 110L54 97 44 89Z M64 91Q60 96 61 102L69 92Z');
  for(let i=0;i<6;i++)oval(i%2?ice:'25bbd2',27+i*10,71+.009*(i*10-15)**2,1.3,2.1,.64);
 }else if(mason){
  stroke('331433',4,'M12 126L49 87 107 125 M29 126L51 104 80 123');
  stroke('ffbc56',2,'M12 128L49 89 107 127 M29 128L51 106 80 125');
  path('ffec9b','M37 119L51 110 67 120 51 119Z M57 81L75 102 97 111 74 95Z');
  path('cf70dc','M9 114L18 83 37 86Z M71 86L108 117 101 95Z');
  path('ffe5ad','M9 114L29 88 36 86Z M77 90L108 117 102 115Z');
  for(let i=0;i<6;i++)oval('fcb562',60+i*7,87+i*4.4,1.39);
 }else{
  for(let i=0;i<3;i++){
   g.save();g.translate(28+28*i,82+11*i);g.rotate(i*.123);
   path('321120','M-12 39Q12 22 21 0L41 -8Q7 24 -12 39Z');
   path('f38324','M-12 42Q10 22 20 3L38 -3Q4 27 -12 42Z');
   path('fff195','M-12 42L21 5 30 2Z');
   g.restore();
  }
  stroke('ffa834',1.41,'M14 103L36 73 98 104 M23 100L38 82');
 }
}

// The living eyes are set into a strip of warm skin. A dark arch cuts
// across the socket, kept clear of the coloured iris by the moving lid.
function orbit(g,b,type){
 const {path,stroke,wash}=b;
 const mason=type==='mason',kite=type==='kite';
 g.fillStyle='#351622';g.fillRect(0,0,160,76);
 wash(mason?'c16837':kite?'ae542c':'d8885d',49,7,86,72);
 wash('4f1d20',21,37,27,35);wash('572219',89,25,33,26);
 path('fdba7369','M6 17L22 8 70 11 40 29 8 23Z M67 19L74 12 112 25 76 26Z');
 path('3a111eed','M8 42Q41 14 89 33L111 48 87 70 12 67Z');
 path('d49255','M16 44Q50 56 83 49L99 54Q54 67 16 44Z');
 stroke('79301f',1.7,'M28 11Q45 2 71 13 M15 20L31 10 M78 15L93 27 M85 16L106 24');
 stroke('fcca8e',.86,'M27 11Q43 6 59 11 M80 17L93 24');
 path('23131a','M8 57Q36 58 61 66L100 59 79 71 98 69 79 78 37 72 12 68Z');
 path('5a281e','M15 61L59 68 79 67 67 72 26 68Z');
 stroke('c58353',1,'M14 59L24 64M25 61L44 67 M46 67L68 70 M75 66L87 64');
}
export function maskSheet(paint,type,L,slope){
 return sheet(paint,type+' · workshop mask',(g,b)=>{
  const r=rng(8316);
  for(const s of sides){
   g.save();g.scale(s,1);
   g.transform(1,slope,0,1,0,-slope*52);
   cheek(g,b,type,L);
   g.save();g.translate(0,119);orbit(g,b,type);g.restore();
   for(let i=0;i<1150;i++)b.oval(i%3?'fce2982a':'3a111e47',r(5,133),r(58,192),r(.086,.71),r(.12,1.62),r(-1.35,1.46));
   g.restore();
  }
 },368,244,460,1104);
}

// The salt lamp refracts through a purple rosette. The coil's inner
// copper spindles run almost to the pupil, against a pool of cold fire.
export function lensSheet(paint,coil){
 return sheet(paint,coil?'Storm glass':'Salt crystal',(g,{oval,wash})=>{
  const r=rng(coil?3176:5507);
  const dark=coil?'0a2141':'230e34',middle=coil?'1c819f':'8243ae';
  const glass=coil?'73fdfe':'ffb1fa',ink=coil?'103a58':'441c63';
  const dye=coil?'ffe792':'fff6cd';
  oval(dark,0,0,109);oval(ink,0,0,91);
  wash(glass,0,-14,117,105);
  wash(middle,0,43,73,54);
  const ring=(r1,r2,c)=>{
   g.strokeStyle='#'+c;g.lineWidth=r2-r1;
   g.beginPath();g.arc(0,0,(r1+r2)*.5,0,TAU);g.stroke();
  };
  for(let i=0;i<220;i++){
   const angle=r(0,TAU),d=r(.018,.129),u=r(33,62),v=r(64,90);
   const turn=coil?.126*sin(3*angle):.015;
   g.fillStyle='#'+(i%4?i%3?glass+'92':ink+'85':dye+'92');
   g.beginPath();
   g.moveTo(v*cos(angle+d),v*sin(angle+d));
   g.lineTo((v-6)*cos(angle-d*.3),(v-6)*sin(angle-d*.3));
   g.lineTo(u*cos(angle+turn),u*sin(angle+turn));
   g.lineTo(56*cos(angle+d+turn*.6),56*sin(angle+d+turn*.6));
   g.fill();
  }
  wash(glass,0,-8,64,65);
  ring(83,88,ink+'ac');ring(77,79,dye+'88');
  for(let i=0;i<32;i++){
   const a=TAU*i/32;
   g.save();g.rotate(a);
   const p=coil?i%2?62:43:i%4?59:37;
   g.fillStyle='#'+(coil?'773519':'6c2c75');
   g.beginPath();g.moveTo(-5,86);g.lineTo(0,p);g.lineTo(5,86);g.lineTo(0,79);g.fill();
   g.fillStyle='#'+dye;g.beginPath();g.moveTo(-3,80);g.lineTo(0,p+2);g.lineTo(0,75);g.fill();
   if(i%2===0)oval(glass,-7,71,1.2,2.7);
   g.restore();
  }
  for(let i=0;i<620;i++){
   const a=r(0,TAU),d=r(24,90);
   oval(i%2?'fff4cc72':'3225665d',d*cos(a),d*sin(a),r(.17,1.4),.46,a);
  }
  wash('fff4caa2',-22,37,29,14);
 },256,256,320,768,128);
}
