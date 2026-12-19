// The crossing ends in a gilt lamp. Its sixteen-point rose is also set
// into the high road where the player can still the tide.
import {Forge,arc,shift,TAU,PI,sin,cos,smooth,clamp,rng,tint,
 METAL,ENAMEL,STONE,GLOW} from '../../shrine/forge.mjs';
import {point,goal,rune} from './board.mjs';

export const hearth=Object.freeze(shift(point(goal),.36,1.188,.35));
export const seal=Object.freeze(shift(point(rune),0,.033));
const base=shift(hearth,0,-1.188),zero=[0,0,0];
const bronze='8a4118',gold='e09a32',bright='ffda7a',lapis='112941',jade='256866';
const red='9a201a',honey='efaf4e',ochre='bf691f';
const up=(p,h)=>shift(p,0,h);

// Engraved lozenges are cut into four unequal faces. At board scale one
// facet catches the sun, leaving a narrow dark edge to separate the next.
function cut(m,b,l,t,r,peak,colors,finish=METAL){
 const p=[b,r,t,l];
 for(let i=0;i<4;i++)m.tri(p[i],p[(i+1)%4],peak,colors[i%colors.length],finish);
}
function jewel(m,a,r,h,w,d,colors){
 const xy=(x,y,z=0)=>arc(zero,a+x,r+z,h+y);
 cut(m,xy(0,-d),xy(-w,0),xy(0,d),xy(w,0),xy(.01,.004,.012),colors);
}

function pedestal(m){
 const turn=PI/8;
 const mould=(profile,colors,mul=16,material=METAL)=>{
  m.lathe(zero,profile,(i,j)=>tint(colors[i%colors.length],j%4===0?.89:1),material,mul,turn,0,null,false);
 };
 // Stepped foot, feet of red lacquer, chased knobs and the narrow flute.
 mould([[-.025,.209],[.008,.226],[.033,.226],[.051,.207],[.058,.173]],
  [bronze,ochre,bright,gold]);
 mould([[.056,.173],[.123,.133],[.149,.119]],['243938',jade],16,ENAMEL);
 mould([[.118,.135],[.13,.148],[.155,.145],[.168,.112],[.185,.1]],
  [ochre,gold,bright,bronze]);
 mould([[.174,.101],[.254,.079],[.438,.069],[.547,.084],[.611,.107]],
  ['69231f',red,'ba2820',red],8,ENAMEL);
 mould([[.251,.08],[.269,.093],[.284,.093],[.295,.077]], [ochre,honey,bright]);
 mould([[.511,.079],[.53,.1],[.553,.1],[.564,.085]], [bronze,gold,bright]);
 mould([[.591,.097],[.612,.126],[.637,.126],[.648,.098],[.688,.084],[.71,.105],[.749,.138]],
  [ochre,gold,bright,bronze,honey,ochre]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,spine=a+turn;
  const stroke=[[.175,.101],[.254,.08],[.438,.069],[.547,.084],[.603,.102]];
  m.tube(stroke.map(([h,r])=>arc(zero,spine,r,h)),.0085,i%2?gold:honey,METAL,5);
  jewel(m,a,.07,.386,.267,.079,[gold,bright,ochre,bronze]);
  jewel(m,a,.082,.39,.143,.05,[lapis,jade]);
  const leaf=(w,h)=>arc(zero,a+w,.229-h*.78,h);
  cut(m,leaf(0,.054),leaf(-.214,.078),leaf(0,.124),leaf(.214,.078),
   arc(zero,a,.18,.082),[gold,bright,ochre,bronze]);
 }
}

function crown(m){
 const n=8,sector=TAU/n;
 const mould=(profile,colors,finish=METAL)=>m.lathe(zero,profile,
  (i,j)=>tint(colors[i],j%4===2?.87:1),finish,24,0,0,null,false);
 // A dark cup with a double rolled lip. The inside turns back down to a
 // shallow bed of charred wood, leaving the silhouette hollow until lit.
 mould([[.744,.133],[.763,.165],[.782,.166],[.821,.153],[.891,.203],[.917,.246]],
  [honey,bright,bronze,ochre,gold]);
 mould([[.914,.245],[.931,.263],[.95,.262],[.959,.251]],[ochre,gold,bright]);
 mould([[.954,.249],[1.048,.266]],[lapis],ENAMEL);
 mould([[1.042,.265],[1.058,.281],[1.073,.28],[1.082,.267],[1.079,.243],[1.058,.235],[1.02,.216]],
  [ochre,gold,bright,honey,bronze,'593424']);
 m.lathe(zero,[[1.015,.219],[1.034,.215]],'372529',STONE,24);
 const shade=[ochre,bright,gold,bronze];
 for(let i=0;i<n;i++){
  const a=i*sector;
  const at=(d,r,h)=>arc(zero,a+d,r,h);
  // Raised acanthus leaves surround the bowl's shoulder.
  cut(m,at(0,.159,.79),at(-.285,.198,.867),at(0,.245,.916),at(.285,.198,.867),
   at(.007,.229,.868),shade);
  jewel(m,a,.259,1.002,.171,.048,[bronze,bright,gold,ochre]);
  jewel(m,a,.271,1.002,.093,.027,i%2?['1b6c71','5fb19c']:['ad2619','ec4d25']);
  for(const s of [-1,1]){
   const vine=[[.067,.963],[.187,.989],[.258,1.027],[.345,1.03],[.393,1.006],[.369,.981],[.314,.979]];
   m.tube(vine.map(([w,h])=>at(w*s,.25+.188*(h-.955)+.005,h)),.007,honey,METAL,4);
  }
  // The main points are flanked by two curling leaves and a smaller
  // pendant between them. Open gaps frame the fire from every camera angle.
  const peak=i%2?1.224:1.266;
  const sweep=Array.from({length:11},(_,j)=>{
   const u=j/10;
   return at(u*sector,.294-.025*sin(PI*u),1.165-.074*sin(PI*u));
  });
  m.tube(sweep,.013,i%2?honey:bright,METAL,5);
  m.rod(at(0,.265,1.071),at(0,.302,peak-.033),.022,.01,gold,METAL,6,false);
  for(const s of [-1,1]){
   const p=(w,r,h)=>at(s*w,r,h);
   cut(m,p(.013,.281,1.116),p(.082,.304,1.137),p(.194,.317,1.178),p(.117,.292,1.119),
    p(.094,.316,1.144),shade);
  }
  jewel(m,a,.303,peak-.038,.074,.044,[honey,bright,gold,ochre]);
  jewel(m,a+sector*.5,.27,1.112,.054,.031,[bronze,gold,bright,honey]);
 }
 const rand=rng(616);
 for(let i=0;i<22;i++){
  const p=arc(zero,i*2.39,.17*Math.sqrt(i/22),rand(1.038,1.055));
  m.lathe(p,[[-.018,.043],[.008,rand(.03,.052)],[.026,.018]],
   (k,j)=>k===1&&j%3===0?'5c3c32':rand.pick(['281f24','322632','493031']),STONE,5,rand(0,PI),0,null,true);
 }
}

function rose(m,lit){
 // Leave the entire surface beneath the tactical inlay and caster's boots.
 const at=(a,r,h)=>arc(zero,a,r,h);
 m.lathe(zero,[[-.015,.429],[.006,.442],[.012,.43],[.014,.409]],
  i=>[bronze,gold,lapis][i],METAL,48);
 m.ring(up(zero,.015),.013,.405,lapis,ENAMEL,48);
 m.ring(up(zero,.017),.386,.402,honey,METAL,48);
 m.ring(up(zero,.018),.292,.308,ochre,METAL,48);
 m.ring(up(zero,.02),.135,.145,bright,METAL,32);
 m.ring(up(zero,.018),.16,.268,jade,ENAMEL,32);
 for(let i=0;i<16;i++){
  const a=i*TAU/16,top=i%2?.28:i%4?.34:.381;
  const between=a+PI/16;
  const fan=(x,y)=>at(a+x,y,.021);
  cut(m,fan(0,.134),fan(.165,.23),fan(0,top),fan(-.165,.23),
   at(a,.213,.027),i%2?[bronze,gold,ochre,honey]:[honey,bright,bronze,gold]);
  for(let j=0;j<3;j++){
   const k=between-.13+j*.13;
   m.quad(at(k-.056,.38,.018),at(k+.056,.38,.018),at(k+.056,.316,.018),
    at(k-.056,.316,.018),[jade,'214e61','2f5660'][(i+j)%3],ENAMEL);
  }
  const dot=(x,r,h=.022)=>at(between+x,r,h);
  cut(m,dot(0,.318),dot(.074,.348),dot(0,.378),dot(-.074,.348),
   dot(0,.349,.029),[ochre,honey,bright,gold]);
  lit.quad(dot(0,.32,.03),dot(-.056,.347,.03),dot(0,.373,.03),dot(.056,.347,.03),
   i%2?'37adbe':'8ee2cb',GLOW);
 }
 // Three strokes of water beneath a chased gold border.
 for(let i=-1;i<=1;i++){
  const wave=Array.from({length:11},(_,j)=>{
   const u=(j-5)/5;
   return [u*(i?.084:.11),.023,i*.052+.014*sin(u*PI*1.52+i*.37)];
  });
  m.tube(wave,.008,bright,METAL,4);
  lit.tube(wave.map(p=>up(p,.006)),.005,'97f4d8',GLOW,4);
 }
 lit.ring(up(zero,.024),.138,.144,'57dfd0',GLOW,32);
}

// A single, preallocated mesh for curved flame blades, glowing coals and
// loose embers. Every tongue has a separate lean and height. The tips lag
// behind the bases, keeping the fire dimensional during a full rotation.
function fire(art){
 const m=new Forge(),spines=[],rand=rng(273);
 for(let i=0;i<12;i++){
  const a=i*2.39,h=i?rand(.174,.393):.542;
  const p=arc(zero,a,i?.054+.104*Math.sqrt(i/11):0,0);
  const w=i?rand(.038,.074):.1;
  const tones=i%3?['ff9022','ffba3c','fa8313','f9570d','db330a','ba2012']:
   ['fff5bf','fff99a','ffdc42','ffae1a','ff8015','f24c0d'];
  const start=m.tags.length;
  m.lathe(p,[[0,w*.71],[h*.18,w],[h*.39,w*.737],[h*.61,w*.53],
   [h*.764,w*.287],[h*.896,w*.15],[h,.002]],
   (k,j)=>tint(tones[k],j%3===0?.85:1),GLOW,5,a,0,null,false);
  spines.push({start,end:m.tags.length,a,h,rate:rand(4.7,7.8)});
 }
 const bed=m.tags.length;
 m.lathe(zero,[[.008,.216],[.038,.171],[.066,.065]],k=>k?'ffbd21':'d63f0b',GLOW,16);
 for(let i=0;i<14;i++){
  const a=i*2.399,p=arc(zero,a,rand(.084,.217),0);
  const start=m.tags.length;
  m.rod(p,up(p,rand(.022,.048)),rand(.006,.013),0,i%3?'ffd94b':'ff740e',GLOW,4);
  spines.push({start,end:m.tags.length,a,p,rate:rand(.57,1.04)});
 }
 const mesh=m.bake(art.hidden||art.actors,art.paint,shift(hearth,0,-.153));
 mesh.name='K6 · Amber flame';
 mesh.geometry.boundingSphere.radius=1.5;
 const pos=mesh.geometry.attributes.position,rest=pos.array.slice();
 let last=-1;
 function animate(t){
  if(t===last)return;
  last=t;
  for(const s of spines){
   const {a,h,start,end,rate}=s;
   const beat=t*rate+a,scale=.938+.12*sin(beat)+.105*cos(1.742*beat);
   const v=beat-Math.floor(beat);
   const flying=start>bed;
   const sway=flying?v*v*.194+.047*sin(v*6+a):0;
   const ember=flying?.023+.977*sin(PI*v):0;
   for(let j=start*3;j<end*3;j+=3){
    const y=rest[j+1];
    if(flying){
     pos.array[j]=s.p[0]+(rest[j]-s.p[0])*ember+sway;
     pos.array[j+1]=y*ember+.037+v*.721;
     pos.array[j+2]=s.p[2]+(rest[j+2]-s.p[2])*ember+.057*sin(a+v*6);
    }else{
     const u=y/h,phase=beat-5.73*u;
     pos.array[j]=rest[j]+u*(.068*u+.058*sin(phase));
     pos.array[j+1]=y*scale;
     pos.array[j+2]=rest[j+2]+u*.048*cos(.8*phase+a*.331);
    }
   }
  }
  pos.needsUpdate=true;
 }
 return {mesh,animate};
}

export function build(art){
 const metal=new Forge(),baseWork=new Forge(),runeWork=new Forge(),lit=new Forge();
 pedestal(baseWork);crown(baseWork);rose(runeWork,lit);
 metal.stamp(baseWork,base);metal.stamp(runeWork,point(rune));
 const lamp=metal.bake(art.solids,art.paint);
 const water=lit.bake(art.hidden||art.actors,art.paint,point(rune));
 const flame=fire(art);
 lamp.name='Glassfen · The crown and still water';
 water.name='F3 · Quiet tide';
 const {u}=art;
 function tick(time,view,reduce,state,clip){
  const e=clip?.event,ritual=e?.kind==='ring'?e.target:null;
  const p=clamp(clip?.progress??0),t=reduce?2.45:time;
  const heat=state?.beacon?1:ritual==='beacon'&&p>=.46?
   reduce?1:.16+.84*smooth(.46,.632,p):0;
  water.visible=!!(state?.channelled||ritual==='channel'&&p>=.46);
  flame.mesh.visible=heat>0;
  if(u?.flame)u.flame.value.set(...hearth);
  if(u?.beacon)u.beacon.value=heat*(reduce?1:.963+.062*sin(t*5.15)+.045*sin(t*9.41));
  if(!heat)return;
  flame.mesh.scale.y=heat;
  flame.animate(t);
 }
 tick(0,null,false);
 function dispose(){
  for(const m of [lamp,water,flame.mesh]){
   m.removeFromParent();m.geometry.dispose();
  }
  if(u?.beacon)u.beacon.value=0;
 }
 return {tick,ready:Promise.resolve(),lamp,water,flame:flame.mesh,dispose};
}
