// Side chapels and merchants plant these trees in the joins between the
// stones. A fork carries the weight of each fan of folded leaves.
import {TAU,arc,shift,lerp,zero,tint,WOOD,GLAZE,METAL,brass,gold,gilt} from '../shrine/forge.mjs';
import {leaf} from '../shrine/garden.mjs';
import {both} from '../shrine/winter-trim.mjs';
import {oak,stamp,strut} from '../shrine/road-craft.mjs';

const amber=['852518','a43113','d04710','e9550a','ef821c','ffa833','ffc345'];
const spring=['9e3040','dc4450','e7756d','e89476','f9bb9b','ffe3ca'];
export function tree(batch,r,p,scale,blossom=false){
 const palette=blossom?spring:amber;
 stamp(batch,p,0,scale,m=>{
  const bark=['3b1d21','593124','6c3524','733622'];
  const paths=[
   [[0,-.093,0],[-.16,.51,.052],[.103,1.049,-.071],[-.066,1.549,0],[.071,1.914,-.063],[-.334,2.413,.072],[-.395,2.83,-.032]],
   [[.103,1.049,-.071],[-.577,1.336,.051],[-.927,1.848,.172],[-1.327,1.916,.015]],
   [[-.066,1.549,0],[.316,1.653,.199],[.719,2.074,.251],[1.128,2.266,.358]],
   [[.071,1.914,-.063],[.482,2.181,-.339],[.416,2.595,-.565]],
   [[-.066,1.549,0],[-.342,1.914,.492],[-.482,2.119,.776]],
   [[.103,1.049,-.071],[-.381,1.616,-.382],[-.761,1.771,-.691]]
  ];
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   m.tube([paths[0][1],arc(zero,a,.219,.213),arc(zero,a+.267,.498,.022),arc(zero,a+.23,.691,-.205)],
    [.078,.129,.092,.023],r.pick(bark),WOOD,5);
  }
  for(const [j,path] of paths.entries()){
   const widths=path.map((v,i)=>(j?.117:.217)*(1-i/path.length)+.009);
   m.tube(path,widths,r.pick(bark),WOOD,7);
   for(const s of both)m.tube(path.map((v,i)=>arc(v,s*1.32+i*.254,widths[i]*.91)),
    widths.map(w=>w*.104),s===1?'944729':'351d20',WOOD,3);
   for(const bud of path.slice(-2)){
    for(let i=0;i<3;i++){
     const a=i*2.4+j*.736,v=arc(bud,a,r(.222,.346),r(.132,.371));
     const tip=arc(v,a+.374,r(.184,.318),r(-.113,.183));
     m.tube([bud,v,tip],[.037,.019,.003],r.pick(bark),WOOD,4);
     const shade=Math.max(0,Math.floor(r(0,palette.length)-.9));
     for(let b=0;b<27;b++){
      const theta=b*2.399+a;
      const q=arc(lerp(v,tip,b/27),theta,.061,r(-.081,.088));
      const f=r(-.318,.197),tone=b%2?r.pick(palette):palette[shade];
      const end=arc(q,theta,r(.129,.377),f);
      leaf(m,q,end,r(.047,.116),r(-1.21,1.27),tint(tone,f<-.131?.88:1.092));
     }
     if(!blossom&&i===2&&tip[2]>.106){
      const q=shift(tip,.009,-r(.336,.568));
      strut(m,tip,q,.009,'a32a17',WOOD,3);
      m.ring(q,.04,.064,gilt,METAL,10,'xy');
      m.rod(shift(q,0,-.051),shift(q,.048,-.194),.021,.041,'b92b17',GLAZE,5);
     }
    }
   }
  }
 });
}

// Two iron hoops secure the shoulders and a narrow brass band catches
// light on the rolled lip. Open casks show the pitch or resin inside.
export function cask(m,r,p,w,open=false){
 stamp(m,p,0,w,b=>{
  const cuts=[[0,.816],[.18,.869],[1.116,1.002],[2.152,.874],[2.287,.845]];
  const tones=Array.from({length:10},()=>r.pick(oak));
  b.lathe(zero,cuts,(j,i)=>tones[i],WOOD,10,0,0,null,false);
  for(const [y,d] of [[.267,.918],[1.021,1.022],[1.981,.921],[2.219,.877]])
   b.rod([0,y,0],[0,y+.074,0],d,d,y>2?gold:brass,METAL,10,false);
  b.ring([0,2.281,0],0,.841,open?'1a2223':oak[1],open?GLAZE:WOOD,10);
  if(!open)b.box([.098,2.294,0],[.158,.037,1.6],oak[3],WOOD);
  else for(const s of both)b.ring([s*.343,2.307,0],.153,.192,gold,METAL,9);
 });
}
