// The open-air encounters share the dungeon's action and save format.
// Give each its own daylight, shoreline and hand-painted scenery.
import {TAU,PI,sin,cos,shift,arc,zero,rng,smooth,mix,lerp,STONE,WOOD,METAL,GLOW,CLOTH,GLAZE,gold,gilt,brass} from '../../../shrine/forge.mjs';
import {stamp,strut,lily,rush} from '../../../shrine/road-craft.mjs';
import {hull} from '../../../v3/finale/craft.mjs';
import {vigil} from './stag.mjs';
import {sides,path,cord,seal,lamp,ivy,standard,disk} from './goldwork.mjs';

const settings={
 bloom:{
  light:{sun:[3.38,2.43,1.83],sky:[.49,.69,.81],ground:[.27,.22,.16],lamp:[3.29,1.72,.55],exposure:1.08},
  ground:{seed:925,back:.23,high:.12,flank:.24,rise:.21,cover:.81,stones:171},
  rocks:['314747','605347','827455'],water:{sky:'7cb795',haze:'f1af59',caustic:.08,foam:.48},
  cover:'658836',shore:'375545',lampPower:.87,
  plants:{
   'Orchard ferns':{kind:'fern',count:213,size:.31,level:[.02,9],away:.2},
   'Wild hyacinth':{kind:'heather',count:365,colours:['ffa9ae','ffd256','b68bef'],size:.3,level:[.04,9],thin:.35,away:.24},
   'Water lilies':{kind:'lilies',count:315,bloom:'ffdeaa',level:[-.37,-.08],away:.13,thin:.37,patch:16,float:true}
  }
 },
 swamp:{
  light:{sun:[1.42,1.97,2.25],sky:[.29,.55,.72],ground:[.13,.21,.23],lamp:[3.54,1.68,.37],exposure:1.13},
  ground:{seed:127,back:.27,high:.17,flank:.22,rise:.13,stones:140},
  rocks:['294445','526556','385553'],water:{sky:'598796',haze:'ebaa58',chop:.022,glint:1.65},
  cover:'477a4f',shore:'375040',lampPower:.97,
  plants:{
   'Peat sedge':{kind:'reeds',count:710,size:.52,level:[-.2,.1],thin:.38,away:.22},
   'Marsh candles':{kind:'cattail',count:240,size:.68,level:[-.17,.04],patch:7,away:.28},
   'Lotus beds':{kind:'lilies',count:310,bloom:'ffa5ac',level:[-.37,-.08],away:.11,thin:.35,patch:13,float:true},
   'Ghost caps':{kind:'mushrooms',count:115,colours:['6ed5b5','bce9ad','9bf8da'],level:[.01,9],thin:.48,patch:6}
  }
 },
 forest:{
  light:{sun:[3.41,2.59,1.62],sky:[.49,.73,.81],ground:[.26,.24,.14],lamp:[3.17,1.51,.36],exposure:1.05},
  ground:{seed:221,back:.47,high:.52,flank:.43,rise:.36,cover:.91,stones:230},
  rocks:['526447','78714e','534f38'],water:{sky:'98bea2',haze:'ddaa57',caustic:.055,foam:.64},
  cover:'69833c',shore:'66513c',lampPower:.62,
  plants:{
   'Wood sorrel':{kind:'grass',count:1210,size:.15,tones:['475c2b','779748','b37a32'],level:[.04,9],thin:.37},
   'Bronze bracken':{kind:'fern',count:230,size:.36,level:[.02,9],away:.22},
   'Bell heather':{kind:'heather',count:270,colours:['d66c6e','dea987','edc673'],size:.28,level:[.04,9],thin:.31,away:.29},
   'Mushroom rings':{kind:'mushrooms',count:121,colours:['cd5632','cb8732','b63318'],level:[.05,9],thin:.49,patch:5}
  }
 },
 desert:{
  light:{sun:[3.9,2.86,1.46],sky:[.48,.67,.95],ground:[.38,.22,.11],lamp:[3.16,1.13,.24],exposure:.99},
  ground:{seed:553,flank:.2,back:.48,high:.35,rise:.28,cover:.27,stones:161,tone:'ca904c',dry:.34},
  rocks:['9d6541','bf8540','916042'],water:{sky:'93cfd8',haze:'f6bc75',chop:.015,glint:1.55,clear:.43},
  cover:'c89851',shore:'a37041',lampPower:.54,
  plants:{
   'Wind polished stones':{kind:'rubble',count:220,space:.3,most:56,level:[-.14,.51],colours:['d79b5e','c99158','e5c290'],away:.21},
   'Tufts of barley':{kind:'wheat',count:130,size:.27,level:[.04,.28],thin:.38,patch:5},
   'Oasis rushes':{kind:'reeds',count:180,size:.33,level:[-.14,.04],thin:.42}
  }
 },
 ship:{
  light:{sun:[1.56,1.84,2.63],sky:[.37,.47,.86],ground:[.17,.15,.25],lamp:[1.06,2.72,2.54],exposure:1.23},
  ground:{seed:787,back:.1,high:.06,flank:.13,rise:.067,stones:120,cover:.21},
  rocks:['39415b','395061','524a61'],water:{sky:'58588b',haze:'ac75a5',chop:.068,foam:.87,glint:2.9,froth:'b8faf7'},
  cover:'2e635e',shore:'383858',lampPower:.82,
  plants:{
   'Ribbon kelp':{kind:'kelp',count:390,size:.37,tones:['26555a','386c63','6b5270'],level:[-.24,.03],thin:.46},
   'Shattered glass':{kind:'shards',count:160,colours:['708c96','649984','7acaae'],level:[-.19,.22],thin:.56}
  }
 }
};
export function fieldTheme(base,name){
 const {cover,shore,ground,water,...rest}=settings[name];
 return {...base,...rest,ground:{...base.ground,...ground},water:{...base.water,...water},
  cover:{...base.cover,colour:cover},shore:{...base.shore,colour:shore},
  weeds:{...base.weeds,rate:name==='desert'||name==='ship'?.04:.29},leaves:{...base.leaves,density:140}};
}

// The lamps sit along the back of their squares, leaving the centres free.
// The lights follow the same frame as the order, including a failed puzzle.
function lanterns(ctx,k,ship){
 const {board,updates,make}=ctx;
 for(const [i,id] of board.controls.entries()){
  const p=shift(board.point(id),0,0,-.31);
  const height=ship?.82:1.16;
  const glass=make('Diorama · '+board.cell(id).name,p,m=>{
   for(const a of [0,PI/2,PI,PI*1.5]){
    const q=arc(zero,a,.215,height);
    strut(m,shift(q,0,-.25),shift(q,0,.24),.023,brass);
    m.rod(shift(q,0,.22),shift(q,0,.41),.047,.004,gilt,METAL,6);
   }
   for(const s of sides)m.lathe([0,height+.225*s,0],[[-.04,.25],[0,.284],[.037,.25]],j=>j?gold:brass,METAL,8);
   m.lathe([0,height+.253,0],[[0,.274],[.124,.126],[.184,.061],[.25,.04]],j=>j?k.edge[1]:k.ink,GLAZE,8);
   m.ring([0,height+.52,0],.078,.101,gold,METAL,14,'xy');
   if(!ship)bird(m,[0,height+.616,0],i,k);
   else for(const s of sides)strut(m,[s*.319,.05,0],[s*.128,.57,0],.025,brass);
  });
  const flame=make('Diorama · Lamp glass',shift(p,0,height),m=>{
   m.lathe(zero,[[-.215,.146],[-.11,.194],[.141,.194],[.219,.126]],ship?'64ffd7':'ffad32',GLOW,10);
   m.ring([0,.045,0],.19,.219,gilt,METAL,12);
  });
  const pulse=make('Diorama · Lamp halo',board.point(id),m=>{
   m.ring([0,.021,0],.332,.39,k.glint,GLOW,24);
   for(let j=0;j<8;j++)m.oval(arc([0,.024,0],j*PI/4,.412),[.031,.02,.031],gilt,METAL,5,3);
  });
  // Use the original animated core, enclosed by the new cage.
  const core=ctx.root.getObjectByName((ship?'Flame ':'Sigil ')+id);
  updates.push((time,state,view,still,clip)=>{
   const next=clip?.event?.frame??state;
   const lit=mix(+state.bells.includes(id),+next.bells.includes(id),smooth(.2,.7,clip?.progress??1));
   const flicker=still?0:.05*sin(time*4.3+i);
   pulse.visible=flame.visible=lit>.001;
   flame.scale.setScalar(lit*(1+flicker));
   pulse.scale.setScalar(lit*(1+.5*flicker));
   glass.rotation.y=.27;
   if(core&&ship)core.scale.multiplyScalar(.63);
   if(core&&!ship)core.position.y=p[1]+height;
   ctx.art.lamp?.(5+i,[p[0],p[1]+height,p[2]],(.23+lit*1.32)*(1+flicker));
  });
 }
}
function bird(m,p,i,k){
 // Owl, heron and hen. Each silhouette answers one part of the riddle.
 const h=i===1?.37:.217,head=shift(p,0,h,.067);
 m.oval(shift(p,0,.123),[.117,.132,.095],k.edge[1],GLAZE,9,6);
 if(i===1)m.tube([shift(p,0,.113),shift(p,-.083,.252),head],[.064,.035,.044],gilt,METAL,6);
 m.oval(head,[i===0?.139:.079,.097,.083],gold,METAL,10,6);
 for(const s of sides){
  const eye=shift(head,s*.052,.022,.071);
  disk(m,eye,i===0?.043:.023,k.ink);disk(m,shift(eye,0,0,.014),.012,k.glint,GLOW);
  m.rod(shift(p,s*.095,.198),shift(p,s*.16,.04,-.05),.058,.002,gold,METAL,6);
  if(!i)m.rod(shift(head,s*.075,.04),shift(head,s*.125,.158),.048,.002,gilt,METAL,5);
 }
 m.rod(shift(head,0,-.012,.07),shift(head,i===1?.143:0,-.053,i===1?.291:.139),.037,.002,gilt,METAL,6);
 if(i===2)for(let j=-1;j<=1;j++)m.oval(shift(head,0,.099,.048*j),[.034,.058,.031],'c43124',GLAZE,7,5);
}

export function fieldDecor(ctx,k){
 const name=ctx.board.dungeon.diorama,r=rng(613);
 if(name==='swamp'||name==='ship')lanterns(ctx,k,name==='ship');
 // The orchard's lamps, trees and erupting roots share its field rig.
 if(name!=='bloom')scenery[name](ctx,k,r);
}
const scenery={swamp,forest,desert,ship};

function swamp({make,updates,root,board},k,r){
 // Lanterns under the eaves, a tiny balcony and its ladder. The chapel
 // sits on stilts above the stone bank, so the steps end at the bank.
 const hut=root.getObjectByName('The hut on hen’s legs');
 make('Diorama · Chapel landing',zero,m=>{
  for(let i=0;i<5;i++)m.box([0,.951,.942+i*.057],[1.14,.051,.05],'6f4031',WOOD);
  for(const s of sides){
   strut(m,[.51*s,.91,1.14],[.51*s,.36,.83],.04,'6b3b26',WOOD);
   strut(m,[.31*s,.941,1.14],[.34*s,.009,1.37],.035,'8e5838',WOOD);
   m.rod([s*.52,.941,1.136],[s*.52,1.3,1.136],.032,.04,brass,METAL,6);
   lamp(m,[s*.52,1.29,1.136],.58,{glint:'ffb844'});
   const beam=[s*1.168,2.088,1.025];
   strut(m,beam,shift(beam,0,-.496),.012,brass);
   lamp(m,shift(beam,0,-.61),.65,{glint:'ff9a27'});
   ivy(m,r,shift(beam,-.14*s,0,.026),.84,['617039','759446','acc967'],['f3b65e']);
  }
  for(const t of [.1,.27,.44,.61,.78])strut(m,[-.33,t,1.38-.24*t],[.33,t,1.38-.24*t],.023,brass);
 },hut);
 const boat=make('Diorama · Ferryman’s punt',[1.02,.024,4.264],m=>{
  hull(m,2.12,.73,k.edge[0]);
  for(const s of sides)m.box([s*.292,.326,0],[.111,.048,.593],'91603a',WOOD);
  lamp(m,[.63,.336,0],.85,{glint:'ffbb42'});
  strut(m,[-.64,.52,-.428],[.44,.39,.591],.031,'aa7448',WOOD);
  m.oval([.5,.356,.619],[.148,.033,.077],brass,METAL,8,4);
 });
 boat.rotation.y=-.23;
 updates.push((t,s,view,still)=>{boat.position.y=.024+(still?0:.027*sin(t*1.63));boat.rotation.x=still?0:.037*cos(1.63*t)});
 make('Diorama · Peat pools',zero,m=>{
  for(const p of [[2.52,.029,4.4],[-5.65,.029,3.21],[-5.94,.029,2.26],[5.16,.029,3.62],[-1.31,.029,3.52]]){
   for(let i=0;i<6;i++)lily(m,r,arc(p,i*2.39,.31),r(.21,.41));
   rush(m,r,shift(p,.29,-.06,-.18),.59,14,true);
   const q=shift(p,0,.071);
   for(let i=0;i<9;i++){
    const a=TAU*i/9;
    m.tri(q,arc(q,a-.32,.087,.042),arc(q,a,.149,.087),i%2?'f77979':'fdd1ad',GLAZE);
    m.tri(q,arc(q,a,.149,.087),arc(q,a+.32,.087,.042),'e35978',GLAZE);
   }
   m.oval(shift(q,0,.053),[.061,.031,.061],'ffdf78',GLOW,7,5);
  }
  for(const id of board.bridges){
   const tile=board.cell(id);
   for(const s of sides){
    const p=shift(tile.p,s*.349,.014,0);
    for(const z of [-.35,.35])m.oval(shift(p,0,0,z),[.027,.023,.027],brass,METAL,5,3);
   }
  }
  for(const [a,b] of [['D8','E8'],['E8','F8'],['F8','G8'],['G8','H8']]){
   const u=shift(board.point(a),0,0,.452),v=shift(board.point(b),0,0,.452);
   for(const p of [u,v])m.rod(shift(p,0,-.2),shift(p,0,.373),.061,.042,'543229',WOOD,7);
   cord(m,shift(u,0,.31),shift(v,0,.31),.117,'cc955f',.021);
   if(a==='D8'||a==='G8')lamp(m,shift(a==='D8'?u:v,0,.332),.74,{glint:'ffb340'});
  }
 });
}
function forest(ctx,k,r){
 const {make,root,board}=ctx;
 const shrine=root.getObjectByName('The stag gate');
 vigil(ctx,shrine);
 make('Diorama · Votive ribbons',zero,m=>{
  for(const s of sides){
   // Red silk caught on the tines, then looping under the outer bells.
   const at=(t,j)=>[s*(1.304+t*1.219),2.864-1.071*t-.41*sin(PI*t*1.32)+j*.071,.369+.084*cos(9*t)+j*.035];
   for(let i=0;i<21;i++){
    const a=i/21,b=(i+1)/21;
    m.quad(at(a,-1),at(b,-1),at(b,1),at(a,1),i%3?'b41d16':'cf331c',CLOTH);
   }
   for(const j of sides)m.tube(path(21,t=>at(t,j)),.013,gold,METAL,4);
   for(let i=0;i<5;i++)ivy(m,r,[s*(1.747-i*.123),.955+.31*i,.28],r(.48,.91),['214937','64852e','769737'],['e6421e','ffae25']);
   const p=[s*1.94,.046,.273];
   lamp(m,p,1.17,{glint:'ffb441'});
  }
 },shrine);
 make('Diorama · Ferns and foxgloves',zero,m=>{
  for(const id of ['A6','K7','J10','C10','B2','K2','L3','C1']){
   const {x,y,z}=board.solids.find(c=>c.id===id);
   for(let j=0;j<7;j++){
    const p=[x+r(-.37,.37),y,z+r(-.1,.4)],h=r(.25,.55);
    const top=shift(p,r(-.091,.091),h,r(-.098,.097));
    strut(m,p,top,.009,'496735',GLAZE);
    for(let i=0;i<5;i++){
     const a=i*2.4+j,q=lerp(p,top,.47+i*.129);
     m.rod(q,arc(q,a,.069-i*.006,-.028),.012,.037-.003*i,j%3?'ed8e81':'e8cc77',GLAZE,5);
    }
   }
  }
  for(const t of board.cells){
   if(t.kind==='water'||t.kind==='bridge')continue;
   for(let j=0;j<(t.paved?3:12);j++){
    const p=shift(t.p,r.pick(sides)*r(.29,.446),.021,r(-.424,.424)),a=r(0,TAU);
    const tip=arc(p,a,.119,.021),body=arc(p,a,.056,.031),c=r.pick(['ff9415','cd4814','cb8123','e5bb45']);
    for(const s of sides)m.tri(p,arc(body,a+s*1.65,.044),tip,c,GLAZE);
   }
  }
  // Old timber parapets follow the log bridge without closing its path.
  for(const s of sides){
   const p=shift(board.point('G7'),0,.011,s*.427);
   for(const x of [-.634,.634]){
    m.rod(shift(p,x,-.16),shift(p,x,.45),.048,.043,'7f4828',WOOD,7);
    m.lathe(shift(p,x,.399),[[0,.049],[.025,.058],[.064,.044]],brass,METAL,8);
   }
   m.tube(path(12,t=>shift(p,1.268*(t-.5),.393-.122*sin(t*PI))),.034,'6d3216',WOOD,6);
   cord(m,shift(p,-.63,.239),shift(p,.63,.239),.09,brass,.017);
  }
  for(const [y,z] of [[.055,-1.47],[.057,-1.067]])for(let j=0;j<31;j++){
   const w=r(.025,.146);
   m.oval([.5+r(-.514,.514),y+r(-.012,.092),z+r(-.191,.191)],[w,w*.64,w],'c9faf1',GLAZE,6,3);
  }
 });
}

function desert({make,board,root,landmark},k,r){
 // A ruined hypostyle at the back frames the church. Only the terrace
 // reserved for the scenery carries these columns.
 landmark('Diorama · Court of the sun',zero,m=>{
  const stones=['c98f56','b17146','e7b770','ab7749'];
  for(const s of sides){
   const p=[s===1?4.18:-3.71,s===1?1.71:.87,-5.831],h=s===1?2.12:2.63;
   m.box(p,[.756,.42,.71],stones[1],STONE);
   for(let j=0;j<6;j++){
    const q=shift(p,0,h*j/6),w=.253-.007*j;
    m.lathe(q,[[0,w],[.046,w+.032],[.074,w],[h/6,w-.014]],i=>i===0?stones[1]:r.pick(stones),GLAZE,12,0,.2);
    if(j===1||j===5)m.lathe(shift(q,0,.068),[[0,w+.011],[.055,w+.02],[.147,w+.018],[.176,w]],i=>i===1?k.edge[1]:gold,METAL,12);
   }
   m.box(shift(p,0,h),[.71,.205,.74],stones[2],STONE);
   const end=shift(p,-s*.566,h+.327);
   m.box(end,[1.73,.46,.639],stones[0],STONE);
   m.box(shift(end,0,.168,.34),[1.69,.062,.024],brass,METAL);
   for(let j=0;j<5;j++)disk(m,shift(end,(j-2)*.31,0,.331),.094,j%2?k.edge[1]:gold,GLAZE,8);
   standard(m,shift(end,-s*.51,-.188,.288),.52,1.14,k);
   lamp(m,shift(p,0,h+.56),.93,{glint:'ff992c'});
  }
 });
 const door=root.getObjectByName('Door leaf H2');
 make('Diorama · Lock of the Sun King',zero,m=>{
  m.box([.37,.757,.067],[.693,1.45,.034],'9c2413',GLAZE);
  for(const s of sides){
   m.box([.37+s*.31,.749,.092],[.038,1.457,.028],brass,METAL);
   for(const y of [.122,.75,1.344])m.box([.37+s*.22,y,.11],[.237,.071,.032],gold,METAL);
  }
  seal(m,[.37,.75,.154],.206,k,9);
  m.ring([.37,.864,.213],.057,.096,gilt,METAL,12,'xy',0,PI);
  m.box([.37,.779,.215],[.202,.157,.058],gold,METAL);
  disk(m,[.37,.789,.26],.039,k.ink,GLAZE,7);
 },door);
 make('Diorama · Processional mosaic',zero,m=>{
  for(const t of board.cells){
   if(!t.paved||t.col<4||t.col>8)continue;
   for(const s of sides){
    const p=shift(t.p,s*.436,.009,0);
    for(let i=0;i<8;i++){
     m.box(shift(p,0,0,i*.12-.418),[.068,.011,.106],i%2?k.edge[1]:'c99749',GLAZE);
    }
   }
  }
  // The keybearer stands by a scatter of offerings on the high ridge.
  for(const id of ['K3','L3','L4']){
   const p=board.point(id);
   for(let i=0;i<16;i++){
    const q=shift(p,r(.18,.358),.021,r(-.337,.336));
    m.lathe(q,[[0,.047],[.012+r(0,.046),.047]],i%2?gold:gilt,METAL,8);
   }
  }
 });
}

function ship({make,updates},k,r){
 // A double chain and an anchor slung against the gunwale. The flukes
 // hang clear of the leading row of deck squares.
 make('Diorama · Starboard anchor',[-3.61,1.84,-.578],m=>{
  const iron='28344b';
  for(let i=0;i<8;i++){
   const p=[.063*sin(i*.88),.384-.097*i,.06*i];
   stamp(m,p,i%2?.33:-1.17,1,f=>f.ring(zero,.049,.081,i%2?gold:brass,METAL,9,'xy'));
  }
  const p=[.02,-.358,.462];
  m.ring(p,.091,.143,gold,METAL,14,'xy');
  strut(m,p,shift(p,0,-.967,.066),.064,iron);
  strut(m,shift(p,-.36,-.226),shift(p,.36,-.226),.064,'724539',WOOD,7);
  for(const s of sides){
   const claw=shift(p,s*.481,-.652,.066);
   m.tube([shift(p,0,-.961,.066),shift(p,s*.283,-.88,.066),claw],[.081,.061,.041],iron,METAL,7);
   m.tri(shift(claw,-.12,-.031),shift(claw,.12,-.031),shift(claw,s*.038,.177),gold,METAL);
  }
 });
 // Short phosphorescent crests break round the reef. Each strip has its
 // own phase. The motion stops with reduced motion and when the beast dives.
 const crests=[];
 for(const [x,z,radius] of [[-5.96,2.664,.443],[-5.65,.23,.521],[6.06,.539,.43]]){
  const foam=make('Diorama · Undertow',[x,.052,z],m=>{
   for(let j=0;j<3;j++)for(let i=0;i<25;i++){
    if(r()<.26)continue;
    const a=TAU*i/25,d=radius+j*.111+r(-.027,.023);
    const q=arc(zero,a,d);
    m.quad(q,arc(zero,a+.23,d),arc(zero,a+.201,d+.088,.01),arc(zero,a+.023,d+.061,.012),j===0?k.glint:'499aa9',j===0?GLOW:GLAZE);
    if(!j)m.rod(q,arc(q,a,.045,r(.044,.231)),.028,.002,'b5fff8',GLAZE,4);
   }
  });
  crests.push(foam);
 }
 const pennons=[];
 for(const [i,p] of [[0,[-1.45,6.42,-5.217]],[1,[4.35,5.25,-5.4]]]){
  const pennon=make('Diorama · Torn pennant',p,m=>{
   for(let j=0;j<3;j++){
    const line=path(10,t=>[t*(1.231-.183*j),-.085*j+.117*sin(t*8+j*.27),.185*sin(t*6.4+j*.114)]);
    for(let i=0;i<10;i++){
     const a=line[i],b=line[i+1];
     m.quad(a,b,shift(b,0,-.083+.003*i),shift(a,0,-.09+.003*i),j===1?'a91022':'be3331',CLOTH);
    }
    if(!j)m.tube(line,.022,gold,METAL,4);
   }
  });
  pennons.push(pennon);
 }
 updates.push((t,state,view,still)=>{
  crests.forEach((o,j)=>{
   o.visible=!state.solved;
   o.scale.setScalar(still?1:1+.16*sin(2.97*t+j));
   o.rotation.y=still?0:.28*sin(2.14*t+j);
  });
  pennons.forEach((o,i)=>{o.rotation.y=still?-.134:-.134+.18*sin(2.42*t+i);o.rotation.x=still?0:.19*cos(2.49*t+i)});
 });
}
