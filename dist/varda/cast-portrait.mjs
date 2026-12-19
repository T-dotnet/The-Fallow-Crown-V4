// The 256 mm portrait card is cut to the same planes as the head. Features
// stay in the eye sockets when a character turns from the lamp into the sun.
import * as T from '../shrine/vendor/three.module.min.js';
import {TAU,cos,sin,clamp,mix,cross,sub,unit,rng,SKIN,ENEMY} from '../shrine/forge.mjs';

export const complexions={
 torch:{skin:'9d543b',shade:'532026',light:'ea995e',eye:'47664a',hair:'27151b',glint:'763625',lip:'ac3b2d'},
 marshal:{skin:'bc764a',shade:'763e2f',light:'eda763',eye:'285561',hair:'39221f',glint:'904f32',lip:'893831'}
};

export function features(m,lamp){
 // Model in millimetres. The jaw, cheeks and eye sockets differ in profile,
 // while the painted features share the same unscaled x and y coordinates.
 const skin=(lamp?complexions.torch:complexions.marshal).skin;
 const scale=lamp?.94:1.078;
 const profile=[[5,lamp?18:28,30,39],[14,lamp?34:48,42,40],[28,lamp?51:68,57,31],
  [48,lamp?70:79,72,20],[70,84,82,13],[89,92,86,9],[107,93,88,7],[127,93,93,5],
  [149,95,95,2],[178,92,93,0],[213,79,79,-4],[241,48,51,-14],[250,12,29,-22]];
 const portrait=(a,y)=>{
  let j=1;
  while(j<profile.length-1&&profile[j][0]<y)j++;
  const A=profile[j-1],B=profile[j],t=clamp((y-A[0])/(B[0]-A[0]));
  const r=i=>mix(A[i],B[i],t);
  const x=r(1)*sin(a),d=Math.abs(x),front=clamp(cos(a));
  const contour=(u,v,w,h)=>Math.exp(-(((d-u)/w)**2+((y-v)/h)**2));
  const eyes=(lamp?6:9)*contour(39,125,29,9)-10*contour(37,107,23,10)+3*contour(36,106,14,4);
  const bone=12*contour(55,89,23,12)-6*contour(59,66,20,14)+6*contour(0,23,19,9);
  const nose=(lamp?20:27)*contour(0,78,13,9)+19*contour(0,95,10,24)+11*contour(13,74,7,6);
  const lips=7*contour(0,55,21,4)+8*contour(0,47,19,5)-2*contour(0,39,19,4);
  return [x*scale*.001,y*.001,(r(3)+r(2)*cos(a)+front*(eyes+bone+nose+lips))*.001];
 };
 // Extra bands across the eyes, lips and nose. Spend fewer edges at the
 // back of the head where the fabric or the cheek guard covers the scalp.
 const heights=[5,10,15,21,28,34,40,44,48,51,55,59,64,69,73,77,81,86,92,98,102,106,110,115,
  120,125,131,139,149,163,178,197,213,228,241,250];
 const angle=i=>Math.sign(i)*TAU*(Math.abs(i)<=12?Math.abs(i)/48:.25+(Math.abs(i)-12)/24);
 const surface=heights.map(y=>Array.from({length:37},(_,i)=>{
  const a=angle(i-18),p=portrait(a,y);
  const n=unit(cross(sub(portrait(a+.014,y),portrait(a-.014,y)),sub(portrait(a,y+1),portrait(a,y-1))));
  return {p,n,uv:[.5+p[0]/(.256*scale),y/256]};
 }));
 for(let j=1;j<surface.length;j++)for(let i=0;i<36;i++){
  const q=[surface[j-1][i],surface[j-1][i+1],surface[j][i+1],surface[j][i]];
  m.quad(...q.map(o=>o.p),skin,i>=6&&i<30?ENEMY:SKIN,q.map(o=>o.n),q.map(o=>o.uv));
 }
 m.fan(surface[0].slice(0,-1).map(o=>o.p),skin,SKIN);
}

export function portraitMaterial(paint,id){
 if(!paint?.isShaderMaterial||!globalThis.document?.createElement)return paint;
 const c=complexions[id],lamp=id==='torch',random=rng(lamp?19142:64209);
 const card=document.createElement('canvas');
 card.width=card.height=384;
 const g=card.getContext('2d');
 g.setTransform(1.5,0,0,-1.5,192,384);
 const stain=(color,d)=>{g.fillStyle='#'+color;g.fill(new Path2D(d))};
 const mark=(color,w,d)=>{g.lineWidth=w;g.strokeStyle='#'+color;g.stroke(new Path2D(d))};
 const dab=(color,x,y,w,h)=>{g.fillStyle='#'+color;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()};
 const veil=(color,x,y,w,h)=>{
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+color);a.addColorStop(1,'#'+color.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 };
 g.fillStyle='#'+c.shade;g.fillRect(-128,0,256,256);
 veil(c.skin,0,84,122,151);veil(c.light,-8,97,85,119);
 veil(c.light,-4,22,34,21);veil('5e231edd',0,38,24,6);
 veil('310d19c9',4,166,117,39);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  veil(lamp?'ab3c2bb9':'a64633b9',48,78,34,27);
  veil('f9bb73a0',52,90,21,13);
  veil('411322b9',56,65,19,19);
  stain('4c18233a','M21 70L50 75 65 87 78 85 67 67 51 62 29 43Z');
  stain('ffc57f60','M25 86Q48 87 72 100L60 89 40 82 53 88Z');
  mark('57221d80',1.4,'M17 74Q25 68 31 57 M14 69L11 61 M52 77L64 83');
  veil('51101bc7',12,94,9,28);
  stain('702624a4','M7 96L12 74 4 68 13 70 20 76 14 81Z');
  stain('441521','M3 71Q14 78 16 72L11 73 6 70Z');
  mark('ffe7aa90',1.4,'M11 77L16 76 M19 71L25 65');
  // Brow broken into locks. A drooping outer lid for Marko, a lifted
  // arch for Lida. Clip the iris and highlights to the actual lid opening.
  veil('431522eb',37,109,41,19);
  g.save();g.translate(0,side===1?1.1:-.5);
  stain(c.hair,lamp?'M10 119L19 123 43 132 65 127 71 122 48 127 27 119 13 116Z':
   'M9 120L17 119 13 124 24 121 43 129 62 128 74 122 57 124 35 119 24 114 12 115Z');
  mark(c.glint,1.1,'M18 119L26 121 M32 124L41 127 M43 129L56 127');
  g.restore();
  stain('481520c9','M14 103Q30 120 58 113L67 111 49 113 29 110Z');
  mark('f7ab6685',1.5,'M19 107Q36 121 55 113');
  const eye=new Path2D(lamp?'M17 104Q34 114 54 108Q39 99 17 104Z':'M17 104Q31 109 54 107Q39 100 17 104Z');
  g.save();g.clip(eye);
  g.fillStyle=lamp?'#f6ce9b':'#d5b98a';g.fillRect(12,96,48,21);
  const x=34-.8*side;
  dab('261928',x,106,6.6,6.4);dab(c.eye,x,106,5.5,6);
  dab(lamp?'91a455':'6cabaa',x,102,4.1,1.9);
  dab('170e1a',x,107,3.2,5);dab('fff4ce',x-2*side,107.5,1.4,1.1);
  g.restore();
  stain('28111b',lamp?'M15 103Q31 115 51 111L62 115 54 107Q36 111 15 103Z':
   'M15 103Q31 111 50 109L61 110 55 106Q31 109 15 103Z');
  mark('5b1c208f',1.55,'M15 104Q37 97 55 107 M41 97L61 102');
  mark('fad698a1',1.45,'M22 99Q37 96 43 99');
  if(lamp)for(let i=0;i<24;i++)dab(random.pick(['6021246c','fcaf6561','4e292368']),random(13,63),random(80,96),random(.4,1.35),random(.35,1));
  else{
   mark('4916229b',1.5,'M52 106L69 110 M54 103L70 100 M35 95L48 94 59 99 M25 67L34 50 M8 129L6 116');
   mark('ffde9270',1.4,'M9 124L9 118 M36 92L48 92 M57 104L63 103');
   veil('4929358d',47,40,41,32);
  }
  g.restore();
 }
 stain('ffcf8278','M-3 112L0 108 3 83 -7 80Z');
 dab('ffd594a5',-2,80,6,2.8);
 stain('712522','M-28 52L-9 58 0 56 7 58 29 53 0 51Z');
 stain(c.lip,'M-25 52L-3 53 24 52Q16 42 -3 44Q-17 44 -25 52Z');
 mark('37121a',2,'M-28 52L-10 53 0 51 10 53 27 52');
 mark('ffc885b8',1.8,'M-11 48L4 47 10 48');
 for(let i=0;i<1600;i++){
  g.fillStyle=i%2?'#290c1424':'#ffd5a121';
  g.fillRect(random(-86,86),random(7,164),random(.5,2.4),random(.45,1.2));
 }
 const map=new T.CanvasTexture(card);
 map.anisotropy=2;
 const material=new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  uniforms:{...paint.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 return material;
}
