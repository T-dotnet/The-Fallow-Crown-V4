import {Forge,group,rng,sin,cos,TAU,shift,arc,tint,GLAZE,METAL,CLOTH} from '../../shrine/forge.mjs';

const white='fff4d5',wing='e4e6d6',pearl='b7c8c0',slate='567987',ink='1a2e3b';
function wader(art,x,z,yaw,scale,index){
 const root=group(art.actors,[x,0,z]);root.scale.setScalar(scale);root.rotation.y=yaw;
 const legs=new Forge(),body=new Forge(),head=new Forge(),neck=new Forge();
 for(const sign of [-1,1]){
  const h=[.037*sign,.293,sign*.057],k=shift(h,.007*sign,-.129,-.063),ankle=shift(h,0,-.339,.029);
  legs.rod(h,k,.014,.009,ink,GLAZE,5);
  legs.rod(k,ankle,.012,.008,'6f5637',GLAZE,5);
  legs.oval(k,[.013,.018,.014],ink,GLAZE,5,3);
  for(const a of [-.54,0,.54])legs.rod(ankle,arc(ankle,a,.068,-.014),.008,.001,'8f6633',GLAZE,4,false);
 }
 root.name=index?'Little egret':'White heron';
 legs.bake(root,art.paint);
 body.oval([0,0,0],[.112,.105,.209],white,CLOTH,10,6);
 body.oval([0,.034,-.088],[.097,.081,.17],pearl,CLOTH,9,4);
 for(const s of [-1,1]){
  body.oval([.071*s,.026,-.058],[.052,.083,.176],wing,CLOTH,8,4);
  for(let i=0;i<6;i++){
   const p=[(.104-i*.007)*s,.065-i*.021,-.088-i*.008];
   const q=shift(p,-.04*s,.025,-.219+i*.016);
   body.tri(shift(p,-.012*s,.016),shift(p,.018*s,-.012),q,i>3?slate:i%2?white:pearl,CLOTH);
   body.tri(shift(p,.018*s,-.012),shift(q,.022*s,-.008,.017),q,i>3?ink:wing,CLOTH);
  }
  for(let i=0;i<3;i++){
   const q=[s*(.035+i*.011),.056,.094];
   body.tri(q,shift(q,.012*s,.024),shift(q,.006*s,-.121+i*.012,.082),i===2?pearl:white,CLOTH);
  }
 }
 const torso=body.bake(root,art.paint,[0,.318,0]);
 neck.tube([[0,0,0],[0,.071,.044],[0,.139,.032],[0,.21,-.019],[0,.285,-.029],[0,.344,.008],[0,.376,.057]],
  [.067,.068,.049,.036,.027,.035,.038],white,CLOTH,8);
 neck.oval([0,.008,.01],[.069,.102,.056],white,CLOTH,8,4);
 const throat=neck.bake(torso,art.paint,[0,.026,.097]);
 head.oval([0,0,0],[.057,.05,.083],white,CLOTH,9,5);
 head.rod([0,-.018,.052],[0,-.026,.251],.029,.001,'d98b2a',METAL,6);
 head.rod([0,-.006,.06],[0,-.025,.239],.019,.001,'ffe190',GLAZE,5);
 for(const s of [-1,1]){
  const p=[.048*s,.008,.027];
  head.oval(p,[.011,.011,.014],'e5a436',GLAZE,6,3);
  head.oval(shift(p,.007*s,0,.002),[.007,.008,.008],ink,GLAZE,5,3);
  head.tri([.031*s,.026,-.049],[.011*s,.036,-.047],[.039*s,.012,-.196],pearl,CLOTH);
 }
 const skull=head.bake(throat,art.paint,[0,.37,.056]);
 function tick(t,reduce){
  const phase=index*4.729;
  const lift=reduce?0:Math.pow(Math.max(0,cos(.748*t+phase+1.846)),8);
  root.position.y=art.u.sea.value-.018;
  torso.rotation.x=.021*sin(1.724*t+phase)+.409*lift;
  throat.rotation.x=.087*sin(1.277*t+phase)+1.342*lift;
  throat.rotation.z=.041*cos(1.44*t+phase);
  skull.rotation.y=.196*sin(1.154*t+phase);
  skull.rotation.x=.124+.071*cos(2.346*t+phase)-.413*lift;
 }
 return {root,tick};
}

export function shoals(art){
 const birds=[wader(art,-1.73,3.98,-.78,.873,0),wader(art,-2.323,4.14,.886,.716,1)];
 const leaves=[],r=rng(7744);
 const spots=[[-3.134,3.105,18],[-2.16,3.439,10],[.795,3.62,13],[1.317,4.047,6],
  [2.216,2.966,10],[-1.737,.333,14],[-.752,-.159,12],[.08,.22,6],[-.027,.738,4],[4.71,4.153,8]];
 for(const [x,z,n] of spots){
  const m=new Forge();
  for(let i=0;i<n;i++){
   const p=[r(-.36,.36),r(.005,.012),r(-.216,.216)],a=r(0,TAU);
   const length=r(.029,.086),color=r.pick(['b62614','f06923','c3311a','af2611','da4218','f5b136']);
   const stalk=arc(p,a,-length*.63,.002),end=arc(p,a,length,.014);
   for(const s of [-1,1]){
    const side=arc(p,a+s*1.41,length*.49,.004);
    m.tri(stalk,side,end,tint(color,s>0?.91:1.04),GLAZE);
    m.tri(stalk,arc(p,a+s*1.956,length*.344,.001),side,tint(color,.74),GLAZE);
   }
   m.tri(stalk,shift(p,.0035,.011,.003),end,'ffab41',GLAZE);
  }
  const mesh=m.bake(art.hidden,art.paint,[x,0,z]);
  mesh.name='Rowan leaves';
  leaves.push({mesh,x,z,phase:r(0,TAU)});
 }
 function tick(t,reduce){
  for(const b of birds)b.tick(t,reduce);
  for(const {mesh,x,z,phase} of leaves){
   const f=t*.556+phase;
   mesh.position.set(x+.047*sin(f),art.u.sea.value+.003*sin(4*f),z+.036*cos(.74*f));
   mesh.rotation.y=.154*sin(f*.547);
  }
 }
 return {birds,leaves,tick};
}
