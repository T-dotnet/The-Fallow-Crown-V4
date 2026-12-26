// The earth under the fortifications. Gameplay still uses the survey's
// original heights. Only the exposed edges run down to the moat.
import {zero,rng,shift,blend,tint,sin,GLAZE,STONE} from '../../../shrine/forge.mjs';
import {local,rush,lily} from '../../../shrine/road-craft.mjs';
import {drift,noise} from '../../../siege/fields/works.mjs';
import {blooms,sedge,fern,outcrop} from './wilds.mjs';
import {ivy,sides} from './goldwork.mjs';

const gardens={
 gate:{turf:['4b4b22','94833b','dab357'],rock:['473337','6e5942','b38b62'],bloom:['ffc74d','f65d37']},
 keep:{turf:['3f4925','7b7937','d0ab4a'],rock:['353341','6e6254','a39877'],bloom:['fa553b','fff1bc']},
 abbey:{turf:['264d32','588339','a0ae4f'],rock:['364047','737266','bdb193'],bloom:['f197b9','a083ed','ffebd4']},
 falls:{turf:['164643','427946','91ad40'],rock:['2c3948','56696b','92a398'],bloom:['b8e4ff','f9e48e','d897d3']}
};
const directions=[[0,1],[1,0],[0,-1],[-1,0]];

// Sample the relief in world space so the seams between straight runs
// disappear. The bottom two courses use the glistening wet stone chart.
function shore(m,r,P,h,pal,open){
 const rim=(u,j)=>{
  const [x,,z]=P(u,0,.5),a=drift(x*1.27,z*1.27),f=noise(x*6,z*6);
  const reach=(.182+.651*a+.16*f)*(open?1:.53);
  const d=[.39,.51,.51+reach*.31,.51+reach*.76,.55+reach][j];
  const y=[.008,.021+.108*a,.028+.08*f-.161*a,-h*(.38+.39*f),-h-.182][j];
  return {p:P(u,y,d),n:a*.68+f*.32};
 };
 let last;
 for(let i=0;i<=7;i++){
  const line=[0,1,2,3,4].map(j=>rim(i/7-.5,j));
  if(last)for(let j=0;j<4;j++){
   const a=last[j],b=line[j],c=line[j+1],d=last[j+1];
   const v=(a.n+b.n)*.5;
   const tone=j<2?blend(pal.turf[0],pal.turf[2],v*.87):blend(pal.rock[0],pal.rock[2],v);
   const upper=[46,j<2?.04:1],lower=[46,j<1?0:1];
   m.quad(a.p,d.p,c.p,b.p,tint(tone,1.05-.121*j),GLAZE,null,[upper,lower,lower,upper]);
  }
  last=line;
 }
 const foot=r(-.36,.32),w=r(.138,.367);
 outcrop(m,r,P(foot,-h-.06,.72),w,w*1.11,r(.213,.533),pal,{moss:r()<.57});
 for(let i=0;i<3;i++){
  const p=P(r(-.46,.46),-h-.046,r(.723,open?1.19:.889)),d=r(.054,.128);
  outcrop(m,r,p,d,d*.88,1.47*d,pal);
 }
 const top=P(r(-.4,.4),.026,.482);
 if(r()<.32)fern(m,r,top,r(.266,.506),pal);
 else sedge(m,r,top,r(.184,.371),pal);
 if(open){
  if(r()<.51)rush(m,r,P(-foot,.01-h,.84),r(.38,.754),10,r()<.5);
  if(r()<.36)for(let i=0;i<3;i++)lily(m,r,P(r(-.421,.421),.021-h,r(1.054,1.367)),r(.079,.139));
 }
}

// Weathered flags pressed into the earth. The two ruts are formed from
// smaller, darker stones on the keep's long route from the encampment.
function flag(m,r,p,w,d,c){
 const edge=[[.63,1],[1,.55],[1,-.71],[.6,-1],[-.81,-1],[-1,-.6],[-1,.76],[-.62,1]];
 const rim=edge.map(([x,z])=>shift(p,x*w*r(.81,1.033),r(-.003,.005),z*d*r(.861,1.08)));
 m.fan(rim,c,STONE);
 m.join(rim,rim.map(q=>shift(q,0,-.037)),tint(c,.73),STONE);
}
function approach(m,r,t,pal,place){
 const {x,y,z}=t,abbey=place==='abbey',keep=place==='keep';
 const road=abbey?1.14:.934;
 for(let i=0;i<4;i++){
  const v=z+(i-1.5)*.25,dx=x-.128*sin(v*1.52);
  for(let j=0;j<3;j++){
   const u=(j-1)/3,q=[x+u+r(-.026,.026),y+r(.009,.021),v];
   const gap=Math.abs(dx+u),wheel=!abbey&&Math.abs(gap-.47)<.16;
   const side=keep&&Math.abs(v-10.87-.22*sin(x))<.32;
   if(gap>road+r(-.13,.14)&&!side)continue;
   if(!wheel&&!abbey&&r()<(side?.42:.21))continue;
   const c=abbey?blend('9b8063','e5c595',r()):wheel?'66503b':blend('725334','b89a6b',r());
   flag(m,r,q,r(.129,.177),r(.087,.132),tint(c,r(.87,1.13)));
  }
 }
 if(Math.abs(x)<road-.021)return;
 // Keep the staging area and the centre of every square clear of growth.
 for(const s of sides){
  const q=shift(t.p,r(-.417,.415),.006,s*r(.319,.414));
  if(abbey&&z>5){
   blooms(m,r,q,r(.244,.419),pal);
   fern(m,r,shift(q,.115),r(.161,.249),pal);
  }else if(r()<.741){
   sedge(m,r,q,r(.102,.216),pal);
   if(r()<.183)blooms(m,r,q,.187,pal);
  }
 }
}

// The waterfall's undercut ledges overhang the river. Keep the ladders
// and their landing squares free, even on the tallest cliff.
function ledge(m,r,t,next,pal){
 if(Math.abs(t.x)<1.9)return;
 const drop=t.y-(next?.y??0);
 if(drop<.71)return;
 const cap=shift(t.p,r(-.23,.23),-.115,.503);
 outcrop(m,r,cap,r(.309,.597),r(.176,.319),.198,pal,{moss:true});
 const top=shift(cap,0,.191);
 if(r()<.681)fern(m,r,top,r(.276,.537),pal);
 else blooms(m,r,top,.294,pal);
 for(const s of sides){
  const q=shift(top,s*r(.104,.266),-.022,.179);
  ivy(m,r,q,drop*r(.36,.958),pal.turf,pal.bloom);
 }
 if(r()<.584){
  const spur=shift(cap,r(-.16,.16),-.47*drop,.174);
  outcrop(m,r,spur,.346,.211,.211,pal);
  sedge(m,r,shift(spur,0,.187),.21,pal);
 }
}
export function verges({board:b,make}){
 const {place}=b.dungeon,pal=gardens[place],r=rng(3119);
 if(!pal)return;
 make('Diorama · River margins',zero,m=>{
  for(const t of b.cells){
   if(t.kind==='bridge')continue;
   if(t.zone==='ledge'||t.zone==='crown'){
    const next=b.cell(b.near(t.id,0,1));
    if(!next||!b.stair(t.id,next.id))ledge(m,r,t,next,pal);
   }
   if(t.zone!=='bank'&&t.zone!=='shore')continue;
   if(t.zone==='bank')approach(m,r,t,pal,place);
   for(const [dx,dz] of directions){
    if(b.cell(b.near(t.id,dx,dz)))continue;
    const P=local(t.p,Math.atan2(dx,dz));
    const [x,,z]=P(0,0,1.31);
    // Leave room for the moored boats and the plinth's gilded border.
    const open=dx!==0||dz!==1||place==='keep'&&Math.abs(x)<8.1&&z<14;
    shore(m,r,P,t.y,pal,open);
   }
  }
 });
}
