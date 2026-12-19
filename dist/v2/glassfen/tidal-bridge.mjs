// The crossing has three stone caissons and two sacrificial timber spans.
// Nothing spans the void once the last plank has gone under.
import {Forge,group,rng,sin,cos,TAU,PI,smooth,shift,tint,arc,
 WOOD,METAL,GLOW,GLAZE,CLOTH} from '../../shrine/forge.mjs';
import {cell,causeway,bridges} from './board.mjs';

const brass='bd7831',gold='df9d42',leaf='ffdf8a',iron='362f30',blue='194353',ink='142b38';
const grain=['a1663d','b97c45','945535','a5693a','bd7d43','93603d','ac7144'];
const peg=(m,p)=>m.lathe(p,[[0,.014],[.003,.022],[.012,.013]],(j,i)=>i%3?brass:leaf,METAL,5);

function plank(seed,i,fixed=false){
 const random=rng(seed),m=new Forge(),color=tint(grain[(i+seed)%7],fixed?.76:1.04);
 const cut=random(.483,.51),half=random(.063,.068);
 const corners=[[-half,-cut+.016],[-half,cut-.024],[-half+.014,cut],[half-.01,cut-.008],
  [half,cut-.021],[half,-cut+.006],[half-.015,-cut],[-half+.019,-cut+.004]];
 const edge=(y,q)=>corners.map(([x,z])=>[x*q,y,z*q]);
 const top=edge(0,.965),rim=edge(-.011,1),base=edge(-.085,1);
 m.fan(top,color,WOOD);m.join(top,rim,tint(color,1.19),WOOD);
 m.join(rim,base,tint(color,.57),WOOD);m.fan(base.reverse(),iron,WOOD);
 for(const side of [-1,1])peg(m,[.005*side,0,.369*side]);
 for(let j=0;j<6;j++){
  const x=random(-.047,.047),z=random(-.414,.27),d=random(.063,.263);
  m.tri([x,.002,z],[x+.004,.002,z+d],[x+random(.005,.012),.002,z+d*.52],
   tint(color,j%3?.71:1.215),WOOD);
 }
 if(i%3===0){
  const z=random(-.18,.18);
  m.lathe([0,.001,z],[[0,.011,.029],[.001,.016,.047],[.002,.007,.021]],
   j=>j?'905128':'d79852',WOOD,7);
 }
 // Fingers of old gilding on the two ends of each plank.
 for(const s of [-1,1]){
  if(!fixed)m.tri([-.031,.002,s*.304],[.031,.002,s*.304],[0,.002,s*(i===3?.18:.245)],s<0?gold:brass,METAL);
  m.box([0,.002,s*.433],[.112,.005,.014],gold,METAL);
 }
 return m;
}
function caisson(m,x){
 const q=(a,y,z)=>[x+a,y,2+z];
 // The fixed spans use the same seven-board rhythm as the removable
 // spans. Their open trestles let reflected light through at low water.
 for(const side of [-1,1]){
  m.box(q(0,.096,.337*side),[.983,.091,.088],'694332',WOOD);
  m.box(q(0,.084,.381*side),[.965,.017,.024],brass,METAL);
  m.box(q(.381*side,.093,0),[.094,.088,.917],'693e27',WOOD);
  m.box(q(.326*side,.055,0),[.135,.098,.727],'283b3c');
  m.tube(Array.from({length:11},(_,i)=>q((i-5)*.099,.345-.115*sin(PI*i*.1),.533*side)),.012,'d4b377',WOOD,5);
  for(const z of [-.372,.372])m.rod(q(.322*side,-.281,z),q(.324*side,.094,z),.054,.058,'4b3427',WOOD,7);
 }
 for(let i=0;i<7;i++){
  const seed=784+x*32+i*21;
  m.stamp(plank(seed,i,true),q((i-3)/7,.215+.0023*cos(seed),.008*sin(seed)),.004*sin(seed));
 }
 if(x){
  for(const side of [-1,1])for(const offset of [-.324,.324]){
   const p=q(offset,.22,.306*side);
   m.box(p,[.119,.005,.021],gold,METAL);
   m.box(shift(p,-Math.sign(offset)*.039,0,.026*side),[.029,.008,.029],leaf,METAL,PI/4);
  }
  return;
 }
 const center=q(0,.219,0);
 m.ring(center,.186,.244,ink,GLAZE,20);
 m.ring(shift(center,0,.001),.241,.254,brass,METAL,20);
 m.ring(shift(center,0,.002),.181,.194,leaf,METAL,20);
 m.lathe(center,[[0,.18],[.002,.171]],blue,GLAZE,16);
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=arc(center,a,i%2?.157:.218,.003);
  m.tri(p,arc(center,a-.42,.061,.0035),arc(center,a,.055,.004),leaf,METAL);
  m.tri(p,arc(center,a,.055,.004),arc(center,a+.42,.061,.0035),gold,METAL);
 }
 m.lathe(center,[[.0045,.055],[.0055,.043],[.006,.019]],j=>j?'cc4225':brass,METAL,8);

}
function capstan(m,p,large){
 m.lathe(p,[[-.39,.062],[.144,.056],[.16,.071],[.2,.073],[.212,.062]],'694537',WOOD,8,PI/8);
 for(let i=0;i<4;i++)m.lathe(p,[[.073+i*.019,.071],[.081+i*.019,.076],[.092+i*.019,.071]],
  i%2?'b38b51':'cfa569',WOOD,8,PI/8);
 for(const h of [.035,.151,.181])m.lathe(p,[[h-.01,.072],[h,.075],[h+.012,.071]],h>.14?gold:brass,METAL,8,PI/8);
 m.lathe(p,[[.211,.064],[.245,.049],[.264,.013]],(j,i)=>j?gold:i%3?blue:'247381',GLAZE,8,PI/8);
 if(large)m.oval(shift(p,0,.26),[.023,.036,.023],'ffb13e',GLOW,6,3);
}
function gear(){
 const m=new Forge(),center=[0,0,.012];
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  const tooth=t=>[cos(a+t)*.127,sin(a+t)*.127,.011];
  m.panel([tooth(-.103),tooth(.103),[cos(a+.14)*.09,sin(a+.14)*.09,.011],
   [cos(a-.14)*.09,sin(a-.14)*.09,.011]],i%2?gold:brass,METAL,.026);
  if(i%2===0)m.rod(center,[cos(a)*.098,sin(a)*.098,.013],.016,.009,gold,METAL,4,false);
 }
 m.ring([0,0,.019],.081,.105,gold,METAL,24,'xy');
 m.ring([0,0,.02],.085,.09,leaf,METAL,24,'xy');
 m.rod(center,[0,0,.046],.041,.033,blue,GLAZE,8);
 m.rod([0,0,.044],[0,0,.055],.023,.017,leaf,METAL,6);
 return m;
}
function span(art,root,staticDeck,id){
 const {x,y,z}=cell(id),seed=x<0?697:563;
 const origin=group(root,[x,y,z]);origin.name='Timber span '+id;
 const parts=[];
 for(let i=0;i<7;i++){
  const b=plank(seed+i*14,i),a=(i-3)/7;
  if(i===1||i===5){
   b.box([0,-.103,0],[.09,.068,1.04],'673821',WOOD);
   for(const s of [-1,1])b.box([0,-.1,.505*s],[.111,.08,.037],brass,METAL);
  }
  const mesh=b.bake(origin,art.paint,[a,0,0]);
  mesh.name=id+' plank '+(i+1);
  parts.push({mesh,a,num:i});
 }
 const rig=new Forge();
 for(const sign of [-1,1]){
  rig.box([0,-.118,.372*sign],[.994,.081,.078],'5e3826',WOOD);
  rig.box([0,-.078,.452*sign],[.991,.044,.036],brass,METAL);
  rig.tube(Array.from({length:11},(_,i)=>[-.5+i*.1,.118-.122*sin(PI*i*.1),.533*sign]),.011,'dcb276',WOOD,4);
 }
 const rails=rig.bake(origin,art.paint);rails.name='Lashings '+id;
 const gearwork=gear().bake(root,art.paint,[x+Math.sign(x)*.502,y-.029,z+.611]);
 gearwork.name='Ratchet '+id;
 const stump=new Forge();
 for(const side of [-1,1]){
  const p=[x+.5*side,y-.034,z];
  for(const dir of [-1,1]){
   const hub=shift(p,0,0,dir*.527);
   staticDeck.rod(shift(hub,0,0,-.077),shift(hub,0,0,.077),.076,.071,iron,METAL,8);
   staticDeck.rod(shift(hub,0,0,.077),shift(hub,0,0,.09),.043,.03,gold,METAL,6);
   // Charred ends live entirely on the banks, away from the missing centre.
   for(let j=0;j<4;j++){
    const root=[side*.49,-.068,dir*(.359+.024*j)];
    stump.rod(root,shift(root,-side*(.04+j*.022),-.016+.028*j,0),.021,.002,
     j%2?'382b27':'73503a',WOOD,4);
   }
  }
 }
 const remains=stump.bake(root,art.paint,[x,y,z]);remains.name='Burnt tenons '+id;
 function tick(time,reduce,state,clip){
  const e=clip?.event,active=e?.to===id;
  const falling=active&&e.kind==='break',repair=active&&e.kind==='repair';
  const p=clip?.progress??0,progress=reduce?+(p>=.5):p;
  const absent=!!state?.broken?.includes(id);
  const loss=falling?progress:repair?1-progress:absent?1:0;
  const drop=smooth(.04,.69,loss);
  remains.visible=loss>.17;
  rails.visible=loss<.72;
  rails.position.y=-drop*.67;
  rails.rotation.z=drop*.4*Math.sign(x);
  gearwork.rotation.z=progress>0&&progress<1?Math.sign(x)*(repair?TAU*1.5*smooth(.02,.85,progress):falling?-PI*loss:0):0;
  for(const {mesh,a,num} of parts){
   const f=smooth(.042+.088*Math.abs(num-3),.784+.054*(num%4),loss);
   const jump=sin(PI*f),parity=num%2?1:-1;
   mesh.visible=f<.997;
   if(!mesh.visible)continue;
   mesh.position.set(a+parity*.046*jump,(repair?.08:.17)*jump-.806*f*f,parity*jump*.098);
   mesh.rotation.set(parity*f*(.68+num*.085),a*jump*.34,(a*2.7+.18)*f);
  }
 }
 return {id,root:origin,parts,tick};
}
export function causewayWorks(art){
 const root=group(art.solids);root.name='Glassfen • The low road';
 const deck=new Forge();
 // Votive cloth is tied to the fixed rails and clears both falling spans.
 const cords=[];
 for(const x of [-2.276,-.299,.26,1.685,2.073]){
  const m=new Forge(),len= .24+.054*cos(x*13);
  const end=h=>[.038*sin(h*5+x),-len*h,.048*h+.018*cos(7*h)];
  const tip=(h,s)=>shift(end(h),.029*s*smooth(1.11,.57,h),0,.009*s);
  for(let i=0;i<5;i++){
   const k=i/5,v=(i+1)/5;
   m.quad(tip(k,-1),tip(k,1),tip(v,1),tip(v,-1),i===3?'b44b20':'ab2b19',CLOTH);
   m.quad(tip(k,-1),tip(k,-.76),tip(v,-.76),tip(v,-1),'f78a33',CLOTH);
  }
  const knot=shift(end(0),0,0,-.013);
  m.oval(knot,[.034,.021,.018],'c03718',CLOTH,5,3);
  const ribbon=m.bake(root,art.paint,[x,.336-.115*cos(PI*x),2.529]);
  ribbon.name='Tie at the crossing';cords.push(ribbon);
 }
 for(const id of causeway)if(!bridges.includes(id))caisson(deck,cell(id).x);
 for(const s of [-1,1])for(const x of [-2.46,-1.5,-.5,.5,1.5,2.46])
  capstan(deck,[x,.207,2+.523*s],Math.abs(x)>2);
 const spans=bridges.map(id=>span(art,root,deck,id));
 deck.bake(root,art.paint).name='Moored caissons';
 return {root,spans,tick(time,reduce,state,clip){
  for(const s of spans)s.tick(time,reduce,state,clip);
  cords.forEach((c,i)=>{
   c.rotation.z=.139+.1*sin(time*2.514+.835*i);
   c.rotation.x=-.21-.11*cos(time*2.056+i);
  });
 }};
}
