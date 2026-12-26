// The underpainting is shared by the field, the villages and the wardrobe.
// Apply it in object space before weather, lanterns or a spell add light.
import {tint} from '../company/skins.mjs';
import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {paintSampling} from '../../shrine/paint-sampling.mjs';
import {nimbus} from './nimbus.mjs';
import {dressHero} from './vestments.mjs';
import {fitCompanion} from './companions.mjs';
import {fitStance} from './stance.mjs';
import {fitExpression} from './expressions.mjs';
import {paintFigure} from './figures.mjs';
export {figurePaint} from './figures.mjs';
export {weave} from './vestments.mjs';
import {vestFoes} from './foes.mjs';
import {basin,stageBoard} from './diorama.mjs';
export {panel} from './panel.mjs';
export {aperture} from './optics.mjs';

// Only reconstruct a magnified painting. Keep true mip filtering around
// the foreshortened temples and in wide shots. The Catmull-Rom footprint
// stays inside the margin of every portrait, even on the 443px sheets.
export const portraitDetail=`
#define CLOSE_PORTRAITS
${paintSampling}
vec3 resolvePigment(sampler2D plate,vec2 uv,vec3 original){
 if(reflection>.5||detailTier<=.58)return original;
 return magnifiedPaint(plate,uv,original);
}
`;

// Mirror each painted swatch independently. Keep its derivatives continuous
// at a fold so that a tiny, distant patch never samples a neighbouring dye.
export const paintMap=`
uniform sampler2D gouache,pigments;
vec3 layPaint(vec2 panel,vec2 uv){
 vec2 q=fract(uv*.5)*2.-1.;
 vec2 p=panel*.5+.015+.47*(1.-abs(q));
 vec2 slope=sign(q)*vec2(-.47,.47);
 return textureGrad(pigments,vec2(p.x,1.-p.y),dFdx(uv)*slope,dFdy(uv)*slope).rgb;
}
// Preserve each broad stroke and pick up the bristle ridges from a
// much finer pass through the same pigment. A short difference across
// the stroke leaves the mean colour of the glaze unchanged.
vec3 layDetail(vec2 panel,vec2 uv,float pressure){
 vec3 body=layPaint(panel,uv);
 if(pressure>0.){
  vec2 stroke=mat2(.96,.28,-.28,.96)*uv*4.+vec2(.372,.694);
  vec2 lift=vec2(.002,.004);
  vec3 ridge=layPaint(panel,stroke-lift)-layPaint(panel,stroke+lift);
  body+=pressure*clamp(.34*ridge,vec3(-.095),vec3(.095));
 }
 return body;
}
`;

export const tempera=`
 {
  float value=dot(c,vec3(.26,.63,.11));
  float shadeWash=1.-smoothstep(.1,.61,value);
  vec3 ink=vec3(.042,.061,.142);
  vec3 cold=vec3(.102,.202,.384);
  vec3 vellum=vec3(.976,.845,.614);
  float pressure=detailTier>.58&&reflection<.5?smoothstep(168.,347.,unitPixels):0.;
  // Pale gesso on the upper planes, an ultramarine ground on cut stone.
  if(mode<.5){
   float chalk=smoothstep(.42,.75,col.r+.12*col.g+.12*tooth);
   float cut=value+.13*tooth+.024*broad;
   float midtone=smoothstep(.16,.46,cut);
   float height=smoothstep(.39,.75,cut);
   vec3 mineral=mix(ink,cold,midtone);
   mineral=mix(mineral,vec3(.517,.631,.704),height);
   vec3 gesso=mix(vec3(.271,.143,.109),vellum,smoothstep(.17,.77,cut));
   vec3 washStone=mix(mineral,gesso,chalk);
   // Pull a light, angular step along each bevel. Leave snow white.
   float raised=smoothstep(.54,.65,key+.113*tooth)*smoothstep(.2,.61,fres);
   washStone+=vec3(.18,.137,.065)*raised;
   float topPlane=smoothstep(.67,.98,n.y);
   // Keep the walking surface quieter than the relief on vertical faces.
   vec3 stone=col*(.65+.31*key+.045*tooth)+vec3(.012,.043,.079);
   c=mix(c,washStone,.56*(1.-smoothstep(.57,.93,col.b)));
   c=mix(c,stone,.69*topPlane);
   if(reflection<.5){
    // Flat, chisel-shaped strokes in the direction of the stone bed.
    // Larger and more colourful in the reveals between landings.
    vec2 cutUV=brush.xy*vec2(.316,.495)+col.gr*1.73;
    cutUV+=.036*sin(brush.yx*vec2(2.3,1.86));
    bool warm=col.r>.48&&col.r>col.b*1.02;
    vec3 loaded=layDetail(vec2(warm?1.:0.,0.),cutUV,pressure);
    float frost=smoothstep(.55,.87,col.b)*smoothstep(.54,.84,col.g);
    // Let whole dabs of the original paint show on large planes. The
    // raised edges catch a separate, light blue dry brush.
    float sunlit=smoothstep(.16,.62,key+.13*loaded.g);
    float gleam=smoothstep(.28,.62,loaded.b+.25*loaded.g);
    vec3 skylight=mix(vec3(.47,.52,.67),vec3(1.14,1.12,1.),.31*topPlane+.69*sunlit);
    vec3 flake=warm?vec3(.94,.6,.34):vec3(.32,.54,.6);
    vec3 body=loaded*skylight+flake*(.052+.11*gleam)*topPlane;
    body+=flake*smoothstep(.44,.79,loaded.g)*(.21+.26*raised);
    c=mix(c,body,(.86-.18*topPlane)*(1.-.86*frost));
    c+=vec3(.18,.114,.028)*raised*sunlit;
   }
   relief*=1.-.77*topPlane;
  }else if(abs(mode-1.)<.25){
   // Bands of ochre and cream on an undercoat of red bole.
   float gilt=smoothstep(.073,.34,col.r-col.b);
   vec3 ochre=layDetail(vec2(1.,0.),brush.xy*vec2(.37,.63)+col.rg,pressure);
   float buff=smoothstep(.19,.61,.34*value+.34*key+.42*ochre.g);
   vec3 foil=mix(vec3(.462,.164,.078),vec3(.98,.698,.274),buff);
   foil+=vec3(.117,.241,.256)*smoothstep(.64,.86,ochre.g+.28*key);
   c=mix(c,foil*(.59+.52*ochre),.84*gilt);
  }else if(abs(mode-7.)<.25){
   vec2 board=brush.xy*vec2(.244,.942);
   vec3 grain=layDetail(vec2(1.,0.),board+.09*sin(brush.xy),pressure);
   vec3 chestnut=vec3(.32,.135,.084)+vec3(.5,.49,.38)*grain*grain.g;
   c=mix(c,chestnut*(.65+.55*key),.66);
  }else if(abs(mode-2.)<.25||abs(mode-4.)<.25||mode>11.5){
   // Preserve heraldic colours. Build the folds out of two lighter tints
   // of the same pigment with a last narrow line of shell gold.
   float red=smoothstep(.08,.43,col.r-max(col.g,col.b));
   vec3 hue=mix(base,vec3(.754,.101,.075),.62*red);
   float line=smoothstep(.31,.46,key+.12*tooth);
   vec3 robe=hue*(vec3(.541,.483,.576)+vec3(.615,.528,.402)*line);
   robe+=vec3(.431,.281,.097)*smoothstep(.81,.957,fres+.072*tooth);
   c=mix(c,robe,mode<5.?.548:.24);
   if(abs(mode-2.)<.25&&reflection<.5){
    vec3 leaf=layDetail(vec2(1.),brush.xy*vec2(.4,-.32),pressure);
    c=mix(c,leaf*(.64+key*.63),red*.59);
   }
  }
  // One brush impression in the unposed coordinates of the sculpt.
  // Leave faces, icon paintings and the light of spells untouched.
  if(reflection<.5&&(mode<2.5||mode>11.5||abs(mode-4.)<.25||abs(mode-7.5)<.75)){
   c+=shadeWash*vec3(.021,.019,.054);
   c*=vec3(.962,.951,.982);
   bool robe=abs(mode-4.)<.25||mode>11.5;
   bool grainWood=abs(mode-7.)<.25;
   vec2 panel=brush.xy;
   if(robe||grainWood)panel=panel.yx;
   vec2 direction=mat2(.963,.269,-.269,.963)*panel;
   vec2 uvPaint=direction*(robe?vec2(.46,.72):grainWood?vec2(.228,.561):vec2(.293,.394));
   float mark=texture2D(gouache,uvPaint).g;
   float bristle=clamp((mark-.54)*4.,-1.,1.);
   float ridge=smoothstep(.626,.798,mark);
   // Thin ochre at the high edge and blue-grey in the exposed gaps.
   // Build colour from the local pigment to preserve the heraldry.
   float strength=abs(mode-1.)<.25?.39:robe?.86:.72;
   vec3 dry=vec3(.076,.061,.047)+.317*c;
   c+=strength*(dry*bristle+ridge*vec3(.109,.072,.027));
   c+=strength*vec3(.0,.011,.043)*max(0.,-bristle);
  }
 }
`;

// Cobalt lakes with gold crests. Apply beneath the existing foam, wake,
// weather and damage cues, in the local coordinates of each water shader.
export const sea=`
 {
  float ripple=smoothstep(.239,.632,wave+chop*.63+.06*b.x);
  vec3 lake=mix(vec3(.018,.065,.171),vec3(.063,.322,.396),n.x+.17*wave);
  lake+=vec3(.22,.142,.044)*ripple*(.12+.61*left);
  c=mix(c,lake,.62*(1.-.48*edge)*(1.-mineral));
  vec2 pigmentUV=v*vec2(.137,.456)+vec2(.012,-.026)*t;
  float stroke=texture2D(gouache,pigmentUV+.032*n.xy).g;
  c+=vec3(.117,.219,.257)*(stroke-.51)*2.42*(1.-.7*edge);
  vec3 oil=layPaint(vec2(0.,1.),v*vec2(.121,.217)+.026*n.xy+vec2(.006,-.012)*t);
  c=mix(c,oil*(.66+.31*daylight),.64*(1.-.75*edge)*(1.-mineral));
 }
`;
const river=`
 {
  vec3 lake=mix(vec3(.033,.059,.193),vec3(.079,.307,.481),tideLight);
  c=mix(c,lake,.78-.44*shoal);
  vec2 pigmentUV=drift*vec2(.137,.456)+vec2(.012,-.026)*t;
  float stroke=texture2D(gouache,pigmentUV+.036*a.xy).g;
  c+=vec3(.113,.228,.276)*(stroke-.51)*2.62;
  vec2 bend=vec2(.012*slip,.018*roll+.041*sin(drift.x*.93+.37*t));
  vec3 oil=layPaint(vec2(0.,1.),drift*vec2(.146,.224)+bend+vec2(.009,-.011)*t);
  c=mix(c,oil*(.77+.29*lit),.83-.31*shoal);
 }
`;

// Use the same punches on the far plane and the later cylindrical vault.
const stars=`
  vec2 cell=floor(chart);
  float mark=sin(dot(mod(cell,repeats),vec2(8.113,79.526)));
  vec2 point=abs(fract(chart)-.5-.287*vec2(mark,sin(mark*21.7)));
  float size=.027+.038*pow(abs(mark),4.);
  float diagonal=abs(point.x-point.y);
  float crossStar=min(max(point.x,point.y)+min(point.x,point.y)*4.6,
    1.17*(point.x+point.y)+3.63*diagonal);
  float gleam=1.-smoothstep(size*.73,size,crossStar);
  float distant=1.-smoothstep(.009,.024,length(point));
  vec3 leafTint=vec3(1.,.738,.324);
  pigment+=leafTint*(gleam*.468+distant*.186)*pulse*stain;
`;
const lateSky=`
 {
  float stain=smoothstep(.163,2.34,h+.3*scribble);
  vec3 dusk=mix(vec3(.149,.238,.349),vec3(.051,.084,.178),smoothstep(.783,4.8,h));
  vec3 pigment=mix(horizon,dusk+.11*scribble,stain);
  float skyPaint=texture2D(gouache,vec2(u*6.,h*.159)).g;
  pigment+=stain*vec3(.214,.204,.21)*(skyPaint-.51);
  float repeats=48.;
  vec2 chart=vec2(u*repeats,h*.68);
  float pulse=.839+.146*cos(clock*.711+5.*cloud.r);
  ${stars}
  c=pigment;
 }
`;
// Meet the water at its horizon tint. Keep only a few pinpoints of gold
// in the lapis so the character silhouettes stay distinct from the sky.
const sky=`
 {
  float stain=smoothstep(-.008,.229,h+.018*bark);
  vec3 dusk=mix(vec3(.158,.247,.362),vec3(.047,.073,.159),smoothstep(.114,.579,h));
  vec3 pigment=mix(horizon*.81,dusk,stain)+.043*(cloud.r-.5)+.019*(leaf.g-.5);
  float skyPaint=texture2D(gouache,p*vec2(2.,1.627)).g;
  pigment+=stain*vec3(.214,.204,.21)*(skyPaint-.51);
  float repeats=12.;
  vec2 chart=p*vec2(repeats,5.);
  ${stars}
  gl_FragColor.rgb=pigment;
 }
`;

export function workshop(art){
 const mounts=new Map();
 let disc,current;
 const fitted=new WeakSet();
 function sizeHead(actor,scale){
  if(!actor?.neck||fitted.has(actor.neck))return;
  // Enlarge the carved silhouette without moving any animation pivot.
  // In particular, battle contact points are measured on the neck.
  for(const part of actor.neck.children)if(part.isMesh)part.scale.multiplyScalar(scale);
  fitted.add(actor.neck);
 }
 // The lantern knights and the choir have their own rigs. Narrow their
 // armour piece by piece and draw the head in; no pivot moves.
 const girth={Cuirass:.88,Tassets:.88,'Split tabard':.88,Cuisses:.83,Greaves:.85,Pauldron:.84,Brace:.86,Boot:.92,
  Hauberk:.86,Breeches:.84,Sabatons:.86,'Lamellar shoulder':.84,Bracer:.87};
 function slimKnight(actor){
  const joint=actor?.limbs?actor.head:['mason','kite','duelist'].includes(actor?.type)?
   actor.root.getObjectByName('Visor'):null;
  if(!joint||fitted.has(joint))return;
  // The rigid visor is split from live eyelids during carving. Only
  // attached ornaments shrink here. The eye socket stays with its lids.
  for(const part of joint.children)if(part.isMesh&&!part.userData.visorShell)part.scale.multiplyScalar(.82);
  actor.root.traverse(part=>{
   const k=part.isMesh&&Object.hasOwn(girth,part.name)&&girth[part.name];
   if(k){part.scale.x*=k;part.scale.z*=k}
  });
  fitted.add(joint);
 }
 function costume(unit,job){
  fitCompanion(art,unit);
  dressHero(art,unit,job);
 }
 // Close-ups use the same clothes, but the director sets head sizes,
 // expressions and poses so eyes, props and hands line up in each shot.
 function dressForFilm(unit,job){
  // Residents borrow a healer or mage skeleton but have their own hair
  // and clothes. A second headpiece would cover the painted face.
  if(unit.civilian)return paintFigure(unit.neck);
  costume(unit,job);
  paintFigure(unit.root);
 }
 function dress(unit,job){
  costume(unit,job);
  // Equipment fitting happens after the job hook. Mark the finished rig
  // during field setup or when the rehearsal studio prepares the player.
  if(!job){
   fitStance(unit);
   fitExpression(unit,art.paint);
   // The whole company keeps the smaller head silhouette from the action study.
   const scale=(unit?.id==='mara'?1.38:1.28)*.88;
   sizeHead(unit,scale);
   paintFigure(unit?.root);
   tint(unit);
  }
 }
 // Offsets are local to the animated head. The engine's eye and the
 // mounted captain have independent pivots, well above the model roots.
 const pivots={
  mason:['Visor',.202,0,1.08],kite:['Visor',.174,0,1.04],duelist:['Visor',.174,0,1.04],
  sentinel:['Eye of the prison',0,0,1.1],coil:['Eye of the prison',0,0,1.1],
  crane:['Crimson poll',.068,.029,.79],eel:['Antennae',.096,.084,1.06],
  wolf:['Brow',.1,.091,.97],bull:['Brow',.149,.095,1.22]
 };
 function register(id,actor){
  if(!actor?.root)return;
  const {root,neck,head}=actor;
  function place(joint,y,z,scale){
   if(joint)mounts.set(id,{root,joint,offset:new Vector3(0,y,z),scale});
  }
  if(actor.mount)place(...actor.mount);
  else if(neck){
   if(actor.royalBoar)place(neck,.167,.114,1.34);
   else if(actor.fen&&!actor.ally)place(neck,.198,0,1.04);
   else place(neck,.145,-.011,.92);
  }else if(head){
   if(actor.limbs)place(head,.205,0,actor.stave?.96:1.22);
   else place(head,.116,0,.92);
  }else if(id==='boss')place(root.getObjectByName('Cavalry helmet'),.152,0,1.04);
  else if(Object.prototype.hasOwnProperty.call(pivots,actor.type)){
   const [name,y,z,scale]=pivots[actor.type];
   place(root.getObjectByName(name),y,z,scale);
  }
 }
 // The company shelf has a selection but no battle or turn order.
 function highlight(actor){
  if(!actor?.root){current=null;return}
  if(current?.root===actor.root)return;
  disc??=nimbus(art);
  register('selection',actor);
  current=mounts.get('selection');
 }
 function field(units,state,...bosses){
  vestFoes(art,units,state);
  for(const u of state.units){
   const actor=units[u.id];
   if(u.side==='hero')dress(actor);
   else{
    if(actor?.fen&&!actor.royalBoar){
     fitStance(actor);
     sizeHead(actor,1.18*.88);
    }else slimKnight(actor);
    paintFigure(actor?.root);
   }
  }
  for(const root of bosses)paintFigure(root);
  mounts.clear();
  for(const u of state.units)register(u.id,units[u.id]);
  disc??=nimbus(art);
  turn(state);
 }
 // The acting rig can differ from the incoming player's active id while
 // a turn is resolving. A cursor or inspection never changes ownership.
 function turn(state,event,bare=false){
  const id=event?.kind==='inspect'?state.active:event?.actor??state.active;
  const done=bare||state.result||event?.kind==='win'||event?.kind==='loss';
  const alive=!done&&state.units.some(u=>u.id===id&&u.hp>0&&!u.dead&&!u.safe&&!u.yielded);
  current=alive?mounts.get(id):null;
 }
 function frame(){
  if(!disc)return;
  disc.visible=!!(current?.root.parent&&current.root.visible&&current.joint.visible);
  if(!disc.visible)return;
  // One camera-facing halo, anchored to the animated head. It receives
  // scene depth but casts no shadow or reflection across the battlefield.
  const {joint,offset,scale}=current;
  joint.localToWorld(disc.position.copy(offset));
  disc.position.addScaledVector(art.u.eye.value,-.27*scale);
  disc.scale.setScalar(scale);
  disc.quaternion.copy(art.camera.quaternion);
 }
 const rimPoint=new Vector3();
 function haloBounds(project){
  if(!disc?.visible)return;
  const [x,y]=project(disc.position.toArray());
  const rim=disc.localToWorld(rimPoint.set(.314,0,0));
  const radius=Math.abs(project(rim.toArray())[0]-x);
  return [x,y,radius,radius];
 }
 return {sky,lateSky,river,paintMap,basin,stageBoard,dress,dressForFilm,highlight,field,turn,frame,haloBounds};
}
