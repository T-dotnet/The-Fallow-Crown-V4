// The 256 mm portrait card is cut to the same planes as the head. Features
// stay in the eye sockets when a character turns from the lamp into the sun.
import {paintResident} from '../shrine/painted-head.mjs';
import {portraitInk} from '../shrine/portrait-ink.mjs';
import {TAU,rng,rgb,blend,tint,smooth,SKIN,cos,sin,unit,lerp} from '../shrine/forge.mjs';
import {sculpt,ear} from '../shrine/court-sculpt.mjs';
import {ear as foldedEar} from '../shrine/speaker-carving.mjs';

export const complexions={
 torch:{skin:'cb7841',shade:'693117',light:'ebac68',eye:'47664a',hair:'351608',glint:'ac5724',lip:'aa3d33'},
 marshal:{skin:'bd6d37',shade:'603016',light:'e9a15e',eye:'285561',hair:'39221f',glint:'904f32',lip:'893831'}
};
const residents={
 scribe:{skin:'986049',shade:'4f2426',light:'dc935e',eye:'31455b',hair:'251521',glint:'654039',lip:'973333'},
 baker:{skin:'b06743',shade:'702e26',light:'f5b372',eye:'7f491e',hair:'672c1a',glint:'ac5728',lip:'bc4733'},
 council:{skin:'bb774c',shade:'6e372b',light:'e7a976',eye:'39615a',hair:'62534e',glint:'d0bd99',lip:'97423d'},
 surveyor:{skin:'9c5331',shade:'592824',light:'d28350',eye:'513525',hair:'361f19',glint:'713b28',lip:'733023'}
};
// Skull width, jaw span, nose, cheek, eye opening and smile.
const faces={
 torch:[.94,52,.92,10,1.03,.3],marshal:[1.078,67,1.08,9,.97,-.52],
 scribe:[.916,48,1.078,8,.94,-.37],baker:[1.018,58,.86,14,1.12,.9],
 council:[1.025,64,1.24,7,.86,-.77],surveyor:[.975,57,1.12,13,.97,-.27]
};
const levels=[-30,-20,-13,-8,-4,-2,0,3,7,12,17,22,28,34,39,43,46,49,52,55,58,61,66,
 70,73,76,79,82,86,91,96,99,102,105,108,111,114,117,121,125,130,137,148,162,177,197,214,230,242,250];
// Both hats cover the entire crown. Spend the hidden rings on the crease of
// the eyelids, the cut of the nostril and the shadow under the bottom lip.
const watchLevels=[-30,-20,-13,-8,-4,-2,0,3,7,12,18,24,31,38,42,45,48,51,53,56,59,63,67,
 70,72,74,76,79,81,84,89,95,98,101,103,105,107,109,111,113,116,120,125,132,144,171,212,250];
// Both pieces of the throat use the same light. Fade out the downward
// jaw normals as they meet the fixed neck behind the collar.
function neckLight({skin,shade},x,y,z){
 const front=smooth(-.033,.027,z),side=smooth(.012,.043,Math.abs(x));
 const rise=smooth(-.056,-.021,y)*(1-smooth(.012,.051,y));
 // A pair of oblique tendons fan out from the collar. Let the jaw
 // shade the centre of the throat without losing the reflected light.
 const tendon=1-smooth(.001,.017,Math.abs(z-.014+.61*y));
 const throat=1-smooth(.002,.02,Math.abs(x));
 const occlusion=smooth(-.03,.006,y)*(.14+.17*front);
 const tone=.18+.14*rise+.18*front+.21*side*tendon+.08*side-occlusion;
 const amber=blend(shade,skin,tone+.092*throat*rise*front);
 return tint(amber,.91+.04*side+.12*rise+.27*x);
}
export function features(m,id,model){
 const {skin,shade}=complexions[id]||residents[id];
 const [width,jaw,nose,cheek,opening,smile]=faces[id];
 const watch=!!complexions[id],lida=id==='torch';
 const profile=[[-30,19,17,-9],[-20,31,29,-7],[-13,37,37,-5],[-8,40,45,-2],
  [-4,38,53,4],[0,26+.31*(jaw-48),58,15],[7,jaw*.61,64,17],[16,jaw*.78,70,16],
  [28,jaw,73,15],[48,jaw*.59+39,80,12],[70,84,84,10],[89,92,86,9],
  [107,93,88,7],[127,93,93,5],[149,95,95,2],[178,92,93,0],[213,79,79,-4],
  [241,48,51,-14],[250,12,29,-22]];
 if(watch){
  // Give Marko a square advancing jaw and Lida a shorter, rounder chin.
  profile.splice(2,12,[-13,34,38,-3],[-8,34,44,2],[-4,34,55,10],[0,lida?33:38,63,16],[7,lida?42:49,69,17],
   [18,lida?53:62,lida?73:75,16],[30,lida?62:70,lida?76:78,13],[42,lida?69:77,79,12],
   [58,lida?73:82,81,10],[76,lida?81:85,83,8],[91,89,86,6],[106,91,88,4],[125,92,95,2]);
 }
 const relief=(x,y,signed)=>{
  const bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
  if(watch){
   // The tear duct lies below the outer corner. Carry both lid margins
   // over the globe before turning in to the crease and lower socket.
   const u=(x-35)/19,axis=106.2+1.6*u+(signed<0?-.44:.44);
   const upper=axis+opening*(4.7-4.4*u*u),lower=axis-opening*(4.4-4.1*u*u);
   const brow=(lida?6.5:9.3)*bump(36,124+2*sin((x-21)/12),29,9)
    +(lida?1.4:3.2)*bump(16,119,11,9)-12.7*bump(35,107,24,11.4);
   const eye=8.5*bump(35,axis,14,6.7)+4.1*bump(35,upper,17,2.2)-2.5*bump(35,upper+3,19,2.1)
    +3.6*bump(35,lower-.8,18,2.3)-1.6*bump(35,lower-5,17,2.4)-2.1*bump(17,104,5,3);
   const cheekbone=(lida?10.2:8.7)*bump(54,88+.18*(x-54),24,18)
    -(lida?2.9:4.7)*bump(58,63,19,17)+4*bump(22,75,15,17)
    -(lida?1.2:2.3)*bump(21+.52*(73-y),64,4,12);
   // Shape a rounded central lobe, then turn the side wings underneath
   // it. The dark nostril stroke falls in the hollow above the philtrum.
   const ridge=(lida?11:14.7)*bump(0,96,13.2,21);
   const tip=nose*(12.9*bump(0,79,14.3,9.5)+(lida?8:7.2)*bump(0,79,11.8,11))
    *smooth(67,76,y);
   const ala=12.1*bump(13.6,76,7.7,5.5)-5.1*bump(10.3,73,4.9,2.3)
    +5.5*bump(0,72,5.5,3.7)-1.9*bump(19,76,3.5,6.2);
   const bridge=ridge+tip+ala+1.8*bump(4.5,64,3.2,5)-2.1*bump(0,66,4,5.6);
   // The painted smile meets the mouth seam at 51 mm. The upper bow
   // parts the short whiskers, which run down to Marko's lip corners.
   const seam=50.8+(lida?2.4:-1.1)*Math.min(1,x*x/676)+.46*bump(8,51,6,8);
   const bow=seam+4.6+1.1*bump(6,56,4.6,8);
   const lip=(lida?6.9:6)*bump(0,bow,18,3.3)+(lida?7.6:6.8)*bump(0,seam-4.3,17,4.2)
    +2.6*bump(0,55,23,10)-3.7*bump(0,seam,21,1.85)-3.1*bump(25,seam,5.5,4);
   const whisker=lida?0:4.8*bump(11,64-.32*x,17,5.5)+2.6*bump(23,55,10,5);
   const chin=(lida?3.2:5.6)*bump(lida?0:6,18,26,12)-(lida?0:1.3)*bump(0,20,5,7)
    -2.6*bump(0,38,17,4.8);
   return brow+eye+cheekbone+bridge+lip+whisker+chin;
  }
  const brow=(14-7*opening)*bump(38,124,30,10)-10*bump(36,107,24,12);
  const lid=4*bump(35,106,14,5*opening)+1.7*bump(35,112,17,2.7);
  const bone=cheek*bump(55,89,24,18)-(14-cheek)*bump(60,65,20,15)+5*bump(0,21,21,9);
  const bridge=nose*(21*bump(0,79,14,11)+15*bump(0,96,12,25))+9*bump(13,74,7,6)-3*bump(10,71,4,2.5);
  const lips=6*bump(5,55,17,4)+6*bump(0,47,18,4.7)-2*bump(0,51,16,2)+smile*bump(25,52,7,4);
  return brow+lid+bone+bridge+lips;
 };
 const start=m.tags.length;
 sculpt(m,{grid:256,profile:model?.profile||profile,levels:model?.levels||(watch?watchLevels:levels),width,skin,shadow:shade,relief:model?.relief||relief});
 if(watch){
  // The head turns independently from the neck. Continue the shade from
  // the painted cheek to the side plane and into the hollow under the jaw.
  for(let i=start;i<m.tags.length;i++){
   const y=m.pos[3*i+1],z=m.pos[3*i+2];
   const x=m.pos[3*i],turn=smooth(.003,.056,z);
   const rise=smooth(-.006,.032,y+.098*z);
   const cheek=smooth(.02,.083,y)*(1-smooth(.097,.13,y));
   const wash=.14+.67*rise+.12*turn-.24*smooth(.119,.175,y);
   let c=tint(blend(shade,skin,wash),.89+.08*turn+.065*cheek+.08*x);
   const outer=smooth(.043,.082,Math.abs(x)/width);
   const temple=smooth(.044,.097,y)*(1-smooth(.015,.059,z));
   const hollow=smooth(.031,.061,y)*(1-smooth(.068,.091,y));
   const beard=lida?0:.19*smooth(.054,.02,y);
   c=lerp(c,blend(shade,'60352e',.54),outer*(.48*temple+.18*hollow+beard));
   const roll=1-smooth(.002,.028,Math.abs(z-.027-.32*(y-.067)));
   const lobe=1-smooth(.009,.04,Math.hypot(y-.079,z-.005));
   c=tint(c,1+outer*(.119*roll-.222*lobe-.128*smooth(.05,.11,y-.72*z)));
   const radius=Math.hypot(x,z+.01);
   const side=smooth(.23,.91,Math.abs(x)/(radius||1));
   const h=y-.031*side,blendJaw=smooth(.087,.05,radius)*smooth(.04,-.001,h);
   if(blendJaw){
    const local=unit([x,.003-.009*side,z+.01]);
    const n=unit(lerp(m.norm.slice(3*i,3*i+3),local,blendJaw));
    c=lerp(c,neckLight(complexions[id],x,y,z),blendJaw);
    for(let j=0;j<3;j++)m.norm[3*i+j]=n[j];
   }
   for(let j=0;j<3;j++)m.tone[3*i+j]=c[j];
  }
 }
 model?.tone?.(m);
 const earTone=watch?blend(skin,'86351f',.37):skin;
 const carveEar=model?.ear||(lida?foldedEar:ear);
 for(const s of [-1,1])carveEar(m,s,.092*width,.09,.003,earTone,shade);
}

// Carry one wash over the seam between the portrait and the bare skin.
// A slanted projection runs from the jaw up to the ear, independent of
// the changing axes of the facet brush. Keep the grain fixed to the rig.
function skinWash(material,head){
 const area=head?'mode>8.5&&mode<10.5':'mode>9.5&&mode<10.5&&restPoint.y>.35';
 const wash=`
 if(reflection<.5&&${area}){
  vec3 p=restPoint;
  float turn=mode>9.5?1.:1.-smoothstep(.019,.063,p.z)*smoothstep(.0,.023,p.y);
  vec3 soft=base*mix(light,vec3(1.03,1.01,.99),.73)+vec3(.021,.012,.007)*key;
  if(detailTier>.58){
   vec2 uv=vec2(abs(p.x)-.77*p.z+.37*p.y,p.y+.54*p.z-.27*abs(p.x));
   vec3 daub=texture2D(grain,uv*vec2(7.8,5.6)).rgb-.5;
   float crest=fibre(913.*uv.y+362.*uv.x+4.7*daub.x+3.3*daub.y);
   float strength=${head?'.63+.37*smoothstep(.024,.068,p.y)':'.63'};
   soft*=1.+strength*(.116*daub.x+.226*daub.y+.119*daub.z+.022*crest);
  }
  c=mix(c,soft,turn);
 }
`;
 material.fragmentShader=material.fragmentShader.replace('#ifdef PORTRAIT_GLAZE',wash+'#ifdef PORTRAIT_GLAZE');
}
// The supporting joints come from different companions. Return their
// exposed neck to the palette of the new face, retaining the tendon light.
export function shadeNeck(mesh,id,pivot){
 const {position:p,normal:n,surface,pigment:c}=mesh.geometry.attributes;
 const {skin,shade}=complexions[id]||residents[id];
 for(let i=0;i<p.count;i++){
  if(surface.getX(i)!==SKIN||p.getY(i)<pivot-.09)continue;
  const y=p.getY(i)-pivot,z=p.getZ(i),light=.84+.27*c.getX(i);
  if(complexions[id]){
   c.setXYZ(i,...neckLight(complexions[id],p.getX(i),y,z));
   n.setXYZ(i,...unit([p.getX(i),.003+.12*Math.abs(y),z+.006]));
   continue;
  }
  const rgb=blend(shade,skin,.91-.44*smooth(-.056,-.006,y));
  c.setXYZ(i,rgb[0]*light,rgb[1]*light,rgb[2]*light);
 }
 c.needsUpdate=true;
 if(complexions[id]){
  n.needsUpdate=true;
  if(mesh.material?.uniforms?.vesture)skinWash(mesh.material,false);
 }
}
// A cool crescent of sky in each iris and a low satin highlight on the lower lip.
const watchGlaze=`
 if(detailTier>.58&&reflection<.5&&mode>8.5&&mode<9.5){
  vec2 q=vec2(abs(st.x-.5),st.y)*256.;
  float detail=1.-smoothstep(.68,2.2,fwidth(q.x)+fwidth(q.y));
  vec2 gaze=q-vec2(35.,107.);
  float radius=length(gaze);
  float ring=smoothstep(2.2,3.5,radius)*(1.-smoothstep(5.5,6.9,radius));
  float lid=1.-smoothstep(3.2,5.3,abs(gaze.y));
  float lip=1.-smoothstep(.35,1.,length((q-vec2(0.,47.))*vec2(.057,.28)));
  c+=watchIris*detail*ring*lid*(.115-.012*gaze.y);
  c+=vec3(.091,.056,.041)*detail*lip*(.28+.72*gloss);
 }
`;
export function portraitMaterial(paint,id,details){
 // Paint the speaking cast's individual marks in the sculpt's coordinates
 // on every draw, including when a resize first enables the finer sheet.
 const material=portraitInk(paint,id,g=>{
  paintLikeness(g,id);
  details?.(g,id);
 },{large:details||complexions[id]?1024:512});
 paintResident(material,paint,id);
 if(material!==paint&&complexions[id]&&material.uniforms?.faceRows){
  // Each painting supplies its own landmarks. Only the fast canvas
  // portrait needs an extra feather at the jaw.
  material.uniforms.watchIris={value:rgb(complexions[id].eye)};
  skinWash(material,true);
  const sample='faceColour(enemyMap,temperaMap,st,restPoint,col)';
  material.fragmentShader='uniform vec3 watchIris;\n'+material.fragmentShader
   .replace(sample,'mix(col,'+sample+',max(tempera,smoothstep(.011,.061,restPoint.z)*smoothstep(.0,.029,restPoint.y)))')
   .replace('#ifdef PORTRAIT_GLAZE',watchGlaze+'#ifdef PORTRAIT_GLAZE');
 }
 return material;
}
function paintLikeness(g,id){
 const c=complexions[id]||residents[id],lamp=['torch','scribe','baker'].includes(id);
 const [,,,,opening,smile]=faces[id];
 const random=rng(1201+id.charCodeAt(0)*651+id.charCodeAt(1));
 const stain=(color,d)=>{g.fillStyle='#'+color;g.fill(new Path2D(d))};
 const mark=(color,w,d)=>{g.lineWidth=w;g.strokeStyle='#'+color;g.stroke(new Path2D(d))};
 const dab=(color,x,y,w,h)=>{g.fillStyle='#'+color;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()};
 const veil=(color,x,y,w,h)=>{
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+color);a.addColorStop(1,'#'+color.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 };
 if(complexions[id])return paintWatch(g,{c,lamp,opening,random,stain,mark,dab,veil});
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
  // Clip each resident's iris and highlights to the actual lid opening.
  veil('431522eb',37,109,41,19);
  g.save();g.translate(0,side*(id==='scribe'?2.7:1.04));
  const brow={
   scribe:'M11 118Q29 123 43 132Q61 130 67 124L48 127 23 118 13 116Z',
   baker:'M12 122Q39 141 65 121Q38 130 16 117Z',
   council:'M8 124L22 124 17 132 29 128 44 132 63 128 71 120 56 124 42 122 24 117 14 117Z',
   surveyor:'M11 124L18 122Q33 128 56 127L68 119 48 123Q31 120 15 116Z'
  }[id];
  stain(c.hair,brow);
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
  dab(['scribe','council'].includes(id)?'6cabaa':'c58134',x,103,4.2,2.4);
  dab('170e1a',x,106.4,3.16,4.45);dab('fff4ce',x-2*side,107.5,1.42,1.16);
  dab('ffda8c',x+2.61*side,103.7,.76,.72);
  g.restore();
  stain('28111b',lamp?'M15 103Q31 117 51 111L63 116 54 107Q36 114 15 103Z':
   'M15 103Q31 114 50 109L61 111 55 106Q31 112 15 103Z');
  mark('512021',1.08,'M21 102Q36 98 53 107');
  g.restore();
  mark('5b1c208f',1.55,'M15 104Q37 97 55 107 M41 97L61 102');
  mark('fad698a1',1.45,'M22 99Q37 96 43 99');
  if(id==='baker')for(let i=0;i<31;i++)dab(random.pick(['6021246c','fcaf6561','4e292368']),random(13,63),random(80,96),random(.4,1.35),random(.35,1));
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
}
// Lida in firelight and Marko in the blue shadow of his steel cap.
// The shoulders of the brush follow the same planes as the moving head.
function paintWatch(g,{c,lamp,opening,random,stain,mark,dab,veil}){
 g.fillStyle=lamp?'#67332e':'#81422e';g.fillRect(-128,0,256,256);
 veil(c.skin,0,83,114,124);
 veil(lamp?'f4ab70':'ed9961',-9,94,91,92);
 veil('ffd3939b',-16,126,60,37);
 veil(lamp?'351520c7':'331723cf',5,lamp?161:148,125,39);
 veil('481523b5',0,2,76,15);
 veil('eea572d3',-3,23,32,18);
 veil('511525e0',1,38,27,6);
 // Warm reflected colour at the cheekbone fades to a cool hollow.
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  const lit=side<0;
  veil('57202ba1',68,58,29,25);
  veil(lamp?'ce4b32ce':'b64131c9',47,77,32,25);
  veil(lit?'ffd18ad9':'f2a161a9',52,88,22,10);
  veil('4623375d',75,97,16,36);
  stain('ffe2a140','M31 84Q49 87 69 98L58 89L41 84L48 87Z');
  for(let i=0;i<30;i++){
   const x=random(26,69),y=76+.3*(x-26)+random(-7,6);
   mark(i%3?'ffe3b32d':'69213340',random(.25,.91),'M'+x+' '+y+'l'+random(1,6)+' 1.8');
  }
  veil('611e20b7',12,93,9,24);
  veil('6b1a20ac',16,70,10,5);
  mark('6520209a',1.23,'M15 81Q24 74 16 70');
  mark(lamp?'65202035':'65202094',1.07,'M18 72Q28 65 31 55');
  mark('ffc4829c',1,'M14 79Q20 77 19 74M21 71L26 66');
  stain('3c1820ee','M4 71Q14 78 17 72L13 73L7 70Z');
  mark('ffc58a86',.94,'M5 69L4 63M8 70Q14 73 17 71');
  veil('411523d1',36,107,38,20);
  veil('3b121b8b',25,115,22,10);
  veil(lit?'feb873ac':'e384609a',43,117,24,7);
  // Individual hairs with a tapered outer brow. Marko's brow descends
  // towards the glabella. Lida has a lifted outer arch and freckles.
  const brow=x=>lamp?119+9*sin(x*2.7):119+7*sin(x*2.33)-2*cos(5*x);
  const raised=side*(lamp?1.4:.75);
  stain(c.hair+'b2',lamp?'M11 119Q39 137 67 124Q43 131 15 117Z':
   'M12 116Q39 132 66 123Q41 127 14 114Z');
  for(let i=0;i<63;i++){
   const t=i/63,x=11+52*t,y=brow(t)+raised;
   const length=3+6*t,tilt=(lamp?4:6)-9*t;
   const h=y+random(-2,1.3)*(lamp?.92:1.55);
   mark(i%7?c.hair+'de':c.glint+'73',(lamp?1.42:1.85)-.56*t,
    'M'+x+' '+h+'q'+(length*.36)+' '+(tilt*.62+1)+' '+length+' '+tilt);
  }
  if(!lamp){
   mark('602323a1',1.4,'M9 118Q4 124 8 137M16 130L14 134M41 135Q26 130 19 134');
   mark('ffce8c8a',1.1,'M9 123L11 132M45 134L29 132');
  }
  g.save();g.translate(0,106+side*.44);g.scale(1,opening);g.translate(0,-106);
  const eye=new Path2D('M16 104Q32 116 54 108Q39 98 21 103Z');
  g.save();g.clip(eye);
  g.fillStyle='#bc8b73';g.fillRect(12,95,48,21);
  veil('ffe2b6',35,103,23,7);
  const x=35-.64*side;
  dab('261824',x,106,6.7,6.7);
  dab(c.eye,x,106,5.8,5.65);
  for(let i=0;i<24;i++){
   const a=TAU*i/24,v=sin(a),u=cos(a);
   mark(i%3?(lamp?'c3cc76a5':'84d1d1b3'):'1c2537b4',.59,
    'M'+(x+2.6*u)+' '+(106+2.6*v)+'l'+(2.61*u)+' '+(2.61*v));
  }
  dab('190f1b',x,106.4,3.38,3.9);
  veil('170e20d5',x,111,25,5.5);
  dab('fff6de',x-2.4*side,107.3,1.36,1.13);
  dab('ffdc8d',x+3.1*side,103.6,.79,.63);
  g.restore();
  mark('42111bd7',1.15,'M16 109Q34 121 56 113');
  mark('ffd697b0',1.41,'M20 109Q36 118 52 112');
  stain('27121a','M15 103Q32 120 53 110L62 113L54 107Q32 115 15 103Z');
  mark('552027',1.01,'M21 103Q40 98 54 108');
  mark('ffdfb4ca',1.1,'M24 101Q40 97 50 104');
  for(let i=0;i<(lamp?11:5);i++){
   const x=40+i*1.35;
   mark('291522db',.8,'M'+x+' '+(111-.15*(x-40))+'l'+(i*.35+1)+' 2');
  }
  g.restore();
  mark(lamp?'59202654':'592026a3',lamp?.91:1.31,'M19 100Q38 91 56 103 M53 104L66 104');
  mark(lamp?'ffdba46f':'ffdba496',1.18,'M28 96Q42 93 51 99');
  if(lamp)for(let i=0;i<46;i++){
   dab(random.pick(['60202385','ab4e298b','5222208e']),random(14,65),random(79,95),random(.34,1.21),random(.37,1.03));
  }else{
   mark('5e1b21b8',1.04,'M28 93Q45 89 53 98M54 103L69 100M50 93L65 96M52 106L67 111M25 67L36 51');
   veil('3926379a',46,38,42,30);
   for(let i=0;i<460;i++){
    const x=random(1,73),y=random(12,57);
    if(y>32&&x<31)continue;
    mark(i%5?'2b1a2363':'ffc28864',random(.38,1),'M'+x+' '+y+'l-.76 -1.32');
   }
  }
  g.restore();
 }
 veil('ffcb8ca9',-3,94,6,26);
 veil('ffe2a5da',-2,80,10,6);
 mark('ffe2a49d',1.19,'M-6 81L-3 82L1 81 M-4 86L-3 94');
 veil('601b22a4',0,64,5,7);
 stain('74292b','M-27 53Q-12 57 -7 59L0 56L7 58Q18 55 27 53L8 49L-5 49Z');
 stain(c.lip,'M-26 52Q-11 53 -2 50L9 52L26 52Q15 42 3 43Q-16 42 -26 52Z');
 veil('f7976fb9',0,47,18,4);
 for(let i=-9;i<=9;i++)mark(i%3?'4f142051':'ffbf9660',.67,'M'+(i*1.7)+' 50l'+(.09*i)+' -4');
 mark('40131c',1.62,'M-26 53Q-17 51 -9 52L0 50L11 52L26 53');
 mark('ffd599bd',1.07,'M-11 47L-5 47M-3 47L4 46M6 47L9 47');
 if(!lamp)for(const s of [-1,1]){
  // Keep Marko recognisable on the instant portrait while the tempera
  // loads. Comb the short hairs out from the part, clear of the lip.
  g.save();g.scale(s,1);
  stain('4a2318','M0 66Q7 67 16 62Q30 57 32 49Q22 53 11 55L2 57L0 61Z');
  for(let i=0;i<84;i++){
   const t=i/84,x=25*t+random(-.4,.35);
   const y=66.8-4.2*t-6.3*t*t+random(-1.2,.43);
   const length=9.2-3.8*t+random(-1,.5),dx=1.2+5.1*t;
   mark(random.pick(['2d1717c9','49211add','7b422591','c8814c70']),random(.31,.93),
    'M'+x+' '+y+'q'+(.78*dx)+' '+(-.38*length)+' '+dx+' '+(-length));
  }
  g.restore();
 }
 // Scumbled gold and umber. Reuse a seeded sequence at both densities.
 for(let i=0;i<5400;i++){
  g.fillStyle=i%2?'#290c1426':'#ffd5a129';
  g.fillRect(random(-87,87),random(8,157),random(.32,1.7),random(.3,1.08));
 }
}
