// Turns either village into a cased model. The buildings, boats and people
// are the game's own: this rounds them, lights their lamps and adds the case,
// the river it stands in and a few things out on the water.
import {Forge,rng,shift,WOOD,STONE,LEAF,METAL,GLOW,gold,gilt,sin,cos,TAU} from '../../../shrine/forge.mjs';
import {strut,lantern,lily,rush} from '../../../shrine/road-craft.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {spin,add} from '../../../shrine/forge.mjs';
import {inn,hall,west,east} from '../../../shrine/loafbridge-stalls.mjs';
import {round} from '../realm/round.mjs';
import {showcase} from '../realm/case.mjs';
import {riverDetails} from '../../../v5/village-river.mjs';
import {spruce} from '../../../shrine/winter-wilds.mjs';
const P=(x,y,z,w)=>[...add(inn,spin([x,y,z],west)),w],Q=(x,y,z,w)=>[...add(hall,spin([x,y,z],east)),w];
const places={
 reedmarket:{title:'Reedmarket',act:1,shape:{x:8.1,z0:-5.0,z1:6.25,cut:1.3},
  view:{look:[.05,1.15,.65],span:18.3,yaw:-.13,pitch:.43},
  river:{deep:[.022,.082,.112],pale:[.070,.235,.255],glint:[.86,.56,.20],haze:[.42,.30,.15]},
  lamps:[[-5.65,1.72,2.72,.42],[-1.59,1.72,-.6,.3],[5.87,1.72,3.12,.42],[1.64,1.72,2.59,.42],[6.63,1.72,.27,.34],
   [-3.55,1.55,1.25,.85],[3.30,1.55,1.75,.85],[-1.45,1.25,1.9,.3],[1.45,1.25,1.9,.3],[-4.75,1.35,1.2,.5]]},
 loafbridge:{title:'Loafbridge',act:2,shape:{x:8.1,z0:-5.0,z1:6.25,cut:1.3},
  view:{look:[.05,1.4,.65],span:18.3,yaw:.11,pitch:.42},
  river:{deep:[.030,.066,.135],pale:[.105,.200,.315],glint:[.62,.52,.48],haze:[.26,.29,.40]},
  lamps:[P(-1.85,1.32,1.7,.5),P(-.46,1.32,1.7,.45),P(1.77,1.32,1.7,.5),P(.63,.95,1.9,.85),Q(-1.62,1.71,1.5,.5),Q(1.62,1.71,1.5,.5),Q(0,1.4,1.9,.7),P(-2.1,1.1,.5,.3)]}
};
export function dress(art,name,built,layer=null){
 const plan=places[name],{root}=built,r=rng(2207),small=mobileDisplay();
 if(!small)round(root.parent,{level:2,crease:38});
 const set=showcase(art,plan.shape,{title:plan.title,river:plan.river,act:plan.act});
 const winter=layer&&plan.act===2;
 const animate=layer&&riverDetails(layer,plan.act,plan.shape);
 // The outlying shoals belong to the same season as the island.
 const m=new Forge(),y=-1.06;
 const islet=(x,z,k)=>{
  for(let i=0;i<7;i++){const a=TAU*i/7+r(0,.6),d=r(.1,.62)*k;
   const p=[x+d*cos(a),y+.02,z+d*.6*sin(a)],w=r(.26,.46)*k,h=r(.12,.30)*k,l=r(.22,.36)*k;
   m.oval(p,[w,h,l],r.pick(winter?['293a5a','485668','415772']:['6d6a5c','7d7560','5a5b57']),STONE,8,5);
   if(winter)m.oval(shift(p,0,h*.53),[w*.96,h*.59,l*.97],'e5f4fa',STONE,7,3);
  }
  const top=[x,y+.22*k,z];
  strut(m,shift(top,0,-.2),shift(top,.02,1.05*k),.045,'5c3423',WOOD);
  strut(m,shift(top,0,.98*k),shift(top,.30*k,.98*k),.022,gold,METAL);
  lantern(m,shift(top,.29*k,.60*k),.62*k,true);
  if(winter){
   spruce(m,r,[x-.35*k,y+.15,z-.11*k],k*r(1.05,1.64));
   spruce(m,r,[x-.04*k,y+.16,z-.35*k],k*r(.58,.88));
  }else for(let i=0;i<11;i++){const a=r(0,TAU);rush(m,r,[x+.72*k*cos(a),y,z+.42*k*sin(a)],r(.35,.8)*k,6)}
 };
 islet(-10.6,3.7,1.1);islet(10.9,-1.4,1.0);islet(10.1,6.9,.8);islet(-11.1,-3.2,.8);
 if(!winter)for(const [x,z] of [[-9.7,6.4],[-10.3,.6],[9.9,2.5],[4.8,8.6],[-5.4,8.4]])for(let i=0;i<7;i++)lily(m,r,[x+r(-.7,.7),y+.02,z+r(-.4,.4)],r(.10,.20));
 const isles=m.bake(art.hidden,art.paint);isles.name='Diorama · Islets';
 const show=set.show;
 const lamps=plan.lamps.slice();
 if(layer&&plan.act===1)lamps[9]=[.064,2.642,-3.76,.876];
 function setLamp(i,p=lamps[i]){art.lamp(i,p||[0,0,0],p?.[3]||0)}
 return {...built,view:plan.view,title:plan.title,shape:plan.shape,
  illuminate(id){
   const p=built.anchors[id];
   setLamp(8,p?[p[0],p[1]+.943,p[2]-.358,1.75]:undefined);
  },
  tick(t,view,reduce){built.tick(t,view,reduce);if(animate)animate(reduce?2.36:t)},
  show(on){show(on);isles.visible=on;if(on)for(let i=0;i<10;i++)setLamp(i)}
 };
}
