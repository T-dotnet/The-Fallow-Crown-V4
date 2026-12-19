// The 256 mm portrait card is cut to the same planes as the head. Features
// stay in the eye sockets when a character turns from the lamp into the sun.
import * as T from '../shrine/vendor/three.module.min.js';
import {TAU,rng,blend,smooth,SKIN} from '../shrine/forge.mjs';
import {sculpt,ear} from '../shrine/court-sculpt.mjs';

export const complexions={
 torch:{skin:'a86142',shade:'57252a',light:'e99b61',eye:'47664a',hair:'27151b',glint:'763625',lip:'aa3d33'},
 marshal:{skin:'b96e42',shade:'713830',light:'e9a15e',eye:'285561',hair:'39221f',glint:'904f32',lip:'893831'}
};
const residents={
 scribe:{skin:'986049',shade:'4f2426',light:'dc935e',eye:'31455b',hair:'251521',glint:'654039',lip:'973333'},
 baker:{skin:'b06743',shade:'702e26',light:'f5b372',eye:'7f491e',hair:'672c1a',glint:'ac5728',lip:'bc4733'},
 council:{skin:'bb774c',shade:'6e372b',light:'e7a976',eye:'39615a',hair:'62534e',glint:'d0bd99',lip:'97423d'},
 surveyor:{skin:'9c5331',shade:'592824',light:'d28350',eye:'513525',hair:'361f19',glint:'713b28',lip:'733023'}
};
// Skull width, jaw span, nose, cheek, eye opening and smile.
const faces={
 torch:[.94,52,.96,10,1.03,.3],marshal:[1.078,67,1.18,9,.83,-.52],
 scribe:[.916,48,1.078,8,.94,-.37],baker:[1.018,58,.86,14,1.12,.9],
 council:[1.025,64,1.24,7,.86,-.77],surveyor:[.975,57,1.12,13,.97,-.27]
};
const levels=[-30,-20,-13,-8,-4,-2,0,3,7,12,17,22,28,34,39,43,46,49,52,55,58,61,66,
 70,73,76,79,82,86,91,96,99,102,105,108,111,114,117,121,125,130,137,148,162,177,197,214,230,242,250];
export function features(m,id){
 const {skin,shade}=complexions[id]||residents[id];
 const [width,jaw,nose,cheek,opening,smile]=faces[id];
 const profile=[[-30,19,17,-9],[-20,31,29,-7],[-13,37,37,-5],[-8,40,45,-2],
  [-4,38,53,4],[0,26+.31*(jaw-48),58,15],[7,jaw*.61,64,17],[16,jaw*.78,70,16],
  [28,jaw,73,15],[48,jaw*.59+39,80,12],[70,84,84,10],[89,92,86,9],
  [107,93,88,7],[127,93,93,5],[149,95,95,2],[178,92,93,0],[213,79,79,-4],
  [241,48,51,-14],[250,12,29,-22]];
 const relief=(x,y)=>{
  const bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
  const brow=(14-7*opening)*bump(38,124,30,10)-10*bump(36,107,24,12);
  const lid=4*bump(35,106,14,5*opening)+1.7*bump(35,112,17,2.7);
  const bone=cheek*bump(55,89,24,18)-(14-cheek)*bump(60,65,20,15)+5*bump(0,21,21,9);
  const bridge=nose*(21*bump(0,79,14,11)+15*bump(0,96,12,25))+9*bump(13,74,7,6)-3*bump(10,71,4,2.5);
  const lips=6*bump(5,55,17,4)+6*bump(0,47,18,4.7)-2*bump(0,51,16,2)+smile*bump(25,52,7,4);
  return brow+lid+bone+bridge+lips;
 };
 sculpt(m,{grid:256,profile,levels,width,skin,shadow:shade,relief});
 for(const s of [-1,1])ear(m,s,.092*width,.09,.003,skin,shade);
}

// The supporting joints come from different companions. Return their
// exposed neck to the palette of the new face, retaining the tendon light.
export function shadeNeck(mesh,id,pivot){
 const {position:p,surface,pigment:c}=mesh.geometry.attributes;
 const {skin,shade}=complexions[id]||residents[id];
 for(let i=0;i<p.count;i++){
  if(surface.getX(i)!==SKIN||p.getY(i)<pivot-.09)continue;
  const y=p.getY(i)-pivot,light=.84+.27*c.getX(i);
  const rgb=blend(shade,skin,.91-.44*smooth(-.056,-.006,y));
  c.setXYZ(i,rgb[0]*light,rgb[1]*light,rgb[2]*light);
 }
 c.needsUpdate=true;
}
export function portraitMaterial(paint,id){
 if(!paint?.isShaderMaterial||!globalThis.document?.createElement)return paint;
 const c=complexions[id]||residents[id],lamp=['torch','scribe','baker'].includes(id);
 const [,,,,opening,smile]=faces[id];
 const random=rng(1201+id.charCodeAt(0)*651+id.charCodeAt(1));
 const card=document.createElement('canvas');
 card.width=card.height=512;
 const g=card.getContext('2d');
 if(!g)return paint;
 g.setTransform(2,0,0,-2,256,512);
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
 veil(c.skin,0,84,129,148);veil(c.light,-8,97,85,119);
 veil(c.light,-4,22,34,21);veil('5e231edd',0,38,24,6);
 veil(c.shade+'bc',2,-3,85,17);veil('ffc89089',-9,144,42,21);
 veil('310d19c9',4,166,117,39);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  veil(lamp?'ab3c2bb9':'a64633b9',48,78,34,27);
  veil('f9bb73a0',52,90,21,13);
  veil('41132285',56,65,23,17);
  stain('4c182330','M21 70L50 75 65 87 78 85 67 67 51 62 29 43Z');
  stain('ffc57f60','M25 86Q48 87 72 100L60 89 40 82 53 88Z');
  mark(id==='baker'?'57221d32':'57221d68',1.23,'M17 74Q25 68 31 57 M14 69L11 61 M52 77L64 83');
  veil('51101bc7',12,94,9,28);
  stain('702624a4','M7 96L12 74 4 68 13 70 20 76 14 81Z');
  stain('441521','M3 71Q14 78 16 72L11 73 6 70Z');
  mark('ffe7aa90',1.4,'M11 77L16 76 M19 71L25 65');
  // Brow broken into locks. A drooping outer lid for Marko, a lifted
  // arch for Lida. Clip the iris and highlights to the actual lid opening.
  veil('431522eb',37,109,41,19);
  g.save();g.translate(0,side*(id==='scribe'?2.7:1.04));
  const brow={
   scribe:'M11 118Q29 123 43 132Q61 130 67 124L48 127 23 118 13 116Z',
   baker:'M12 122Q39 141 65 121Q38 130 16 117Z',
   council:'M8 124L22 124 17 132 29 128 44 132 63 128 71 120 56 124 42 122 24 117 14 117Z',
   surveyor:'M11 124L18 122Q33 128 56 127L68 119 48 123Q31 120 15 116Z'
  }[id];
  stain(c.hair,brow||(lamp?'M10 119L19 123 43 132 65 127 71 122 48 127 27 119 13 116Z':
   'M9 120L17 119 13 124 24 121 43 129 62 128 74 122 57 124 35 119 24 114 12 115Z'));
  mark(c.glint,.93,'M18 119L26 121 M32 124L41 127 M43 129L56 127');
  g.restore();
  stain('481520c9','M14 103Q30 120 58 113L67 111 49 113 29 110Z');
  mark('f7ab6685',1.5,'M19 107Q36 121 55 113');
  g.save();g.translate(0,106);g.scale(1,opening);g.translate(0,-106);
  const eye=new Path2D(lamp?'M16 104Q34 116 55 108Q39 97 16 104Z':'M16 104Q32 113 55 107Q39 98 16 104Z');
  g.save();g.clip(eye);
  g.fillStyle=lamp?'#f6ce9b':'#d5b98a';g.fillRect(12,96,48,21);
  const x=35-(id==='scribe'?1.4:.65)*side;
  dab('261928',x,106,6.6,6.4);dab(c.eye,x,106,5.5,6);
  dab(id==='torch'?'91a455':['marshal','scribe','council'].includes(id)?'6cabaa':'c58134',x,103,4.2,2.4);
  dab('170e1a',x,106.4,3.16,4.45);dab('fff4ce',x-2*side,107.5,1.42,1.16);
  dab('ffda8c',x+2.61*side,103.7,.76,.72);
  g.restore();
  stain('28111b',lamp?'M15 103Q31 117 51 111L63 116 54 107Q36 114 15 103Z':
   'M15 103Q31 114 50 109L61 111 55 106Q31 112 15 103Z');
  mark('512021',1.08,'M21 102Q36 98 53 107');
  g.restore();
  mark('5b1c208f',1.55,'M15 104Q37 97 55 107 M41 97L61 102');
  mark('fad698a1',1.45,'M22 99Q37 96 43 99');
  if(id==='torch'||id==='baker')for(let i=0;i<31;i++)dab(random.pick(['6021246c','fcaf6561','4e292368']),random(13,63),random(80,96),random(.4,1.35),random(.35,1));
  if(!lamp){
   mark('4916229b',1.5,'M52 106L69 110 M54 103L70 100 M35 95L48 94 59 99 M25 67L34 50 M8 129L6 116');
   mark('ffde9270',1.4,'M9 124L9 118 M36 92L48 92 M57 104L63 103');
   veil('4929358d',47,40,41,32);
  }
  g.restore();
 }
 stain('ffcf8278','M-3 112L0 108 3 83 -7 80Z');
 dab('ffd594a5',-2,80,6,2.8);
 const left=52+smile*3,right=53+smile*3;
 stain('712522','M-28 '+left+'L-9 58 0 56 7 58 28 '+right+' 0 51Z');
 stain(c.lip,'M-27 '+left+'L-3 53 27 '+right+'Q16 42 -3 44Q-17 44 -27 '+left+'Z');
 mark('37121a',1.83,'M-28 '+left+'L-10 53 0 51 10 53 27 '+right);
 mark('ffc885b8',1.8,'M-11 48L4 47 10 48');
 for(let i=0;i<2400;i++){
  g.fillStyle=i%2?'#290c141a':'#ffd5a11f';
  g.fillRect(random(-86,86),random(7,164),random(.4,2.2),random(.28,1.08));
 }
 const map=new T.CanvasTexture(card);
 map.anisotropy=4;map.name=id+' · portrait';
 const material=new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  uniforms:{...paint.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 return material;
}
