import {Forge,group,rng,cos,sin,rgb} from './forge.mjs';
import {heavens} from './foreshore-bridge-sky.mjs';
import {torrent} from './foreshore-bridge-torrent.mjs';
import {weather} from './foreshore-bridge-weather.mjs';
import {chapels} from './foreshore-bridge-chapels.mjs';
import {deck} from './foreshore-bridge-stone.mjs';
import {winches} from './foreshore-bridge-machines.mjs';

// The Last Key, Act III. The lettered sections are the three courses of
// the bridge, with a breach under the western parapet. One cell = one pace.
const layout=[
 '      2222      ',
 '    22222222    ',
 ' 222222222222   ',
 ' 22222222222222 ',
 ' 11112222221112 ',
 '  111 111111111 ',
 '   1  1111111   ',
 '   111111111    ',
 ' 11111111111    ',
 '  1111111111    ',
 '    11111111    ',
 '     1111111    '
];
export const board={
 view:{look:[0,2.949,-.167],span:21.04,yaw:.114,pitch:.481},
 scenic:{look:[0,2.928,-.327],span:20.059,yaw:.138,pitch:.301},
 detail:{look:[1.081,3.54,-2.16],span:9.33,yaw:.334,pitch:.251},
 cells:layout.flatMap((line,row)=>Array.from(line,(level,col)=>level===' '?null:{
  id:String.fromCharCode(65+col)+(row+1),p:[col-7.5,level==='2'?2.63:2.13,row-5.5]
 }).filter(Boolean)),
 spawn:{mara:'H9',archer:'F10',mage:'J10',boss:'I4',mire:'E5',extra:'M5'},
 controls:['D6','M7'],exit:'B3',evacuees:['B9','C10'],
 charge:[5,6,7,8].flatMap(row=>['H'+row,'I'+row])
};

export function build(art){
 const {u}=art,root=group(art.solids),backdrop=group(art.hidden);
 const updates=[],pieces=[],lights=[],stone=new Forge();
 function make(name,p,draw,parent=root,yaw=0,scale=1,material=art.paint){
  const b=new Forge();draw(b);
  const object=b.bake(parent,material,p);
  object.name=name;object.rotation.y=yaw;object.scale.setScalar(scale);
  return object;
 }
 const ctx={art,board,root,backdrop,stone,updates,lights,pieces,make,r:rng(1857)};
 deck(ctx);
 winches(ctx);
 chapels(ctx);
 if(!art.diorama){
  heavens(ctx);
  torrent(ctx);
  weather(ctx);
 }
 const walk=stone.bake(root,art.paint);
 walk.name='Granary Bridge';
 function tick(time,view=board.view,reduce=false,state={}){
  const t=reduce?2.4:time;
  u.climate.value=16;
  u.horizon.value.set(...rgb('183451'));
  u.deepTint.value.set(...rgb('081830'));u.shoalTint.value.set(...rgb('136978'));
  u.sea.value=.038;
  u.night.value=.36;u.tide.value=.77;
  u.veil.value=.058;
  u.flame.value.set(-4.638,3.636,-4.25);u.beacon.value=1.27+.094*sin(t*4.891);
  for(const {obj,p,w,d,h} of pieces){
   const x=cos(view.yaw),z=-sin(view.yaw),slope=Math.tan(view.pitch);
   obj.visible=!board.cells.some(({p:q})=>{
    const a=p[0]-q[0],b=p[2]-q[2],side=Math.abs(a*x+b*z),forward=b*x-a*z;
    const edge=forward-(w*Math.abs(z)+d*Math.abs(x));
    return forward>.43&&side<w*Math.abs(x)+d*Math.abs(z)+.144&&q[1]+.077+Math.max(0,edge)*slope<p[1]+h;
   });
  }
  for(const fn of updates)fn(t,state,reduce,view);
 }
 return {root,backdrop,walk,tick};
}
