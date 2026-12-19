import test from 'node:test';
import assert from 'node:assert/strict';
import {dot,sub,group,METAL,GLAZE,GLOW,CLOTH} from './dist/shrine/forge.mjs';
import {axes} from './dist/shrine/director.mjs';
import {anchors,buildTown} from './dist/varda/town-island.mjs';
import {townFrame,placard} from './dist/varda/town-relief.mjs';

test('Candle Arcade uses one painted district, one water wheel and two independently moving lantern skiffs',()=>{
 const art={solids:group(),actors:group()};
 const scene=buildTown(art);
 assert.deepEqual(Object.keys(scene.anchors),['workshop','jobs','tavern','market']);
 assert.equal(art.solids.children.length,1);
 assert.equal(art.actors.children.length,3);
 let triangles=0;
 for(const mesh of [...art.solids.children,...art.actors.children]){
  const attrs=mesh.geometry.attributes;
  triangles+=attrs.position.count/3;
  for(const [name,attr] of Object.entries(attrs)){
   assert.equal(attr.count,attrs.position.count);
   assert.ok(attr.array.every(Number.isFinite),mesh.name+' · '+name);
  }
 }
 assert.ok(triangles<=100000,'Keep the relief in four batches below 100k triangles');
 const surface=new Set(art.solids.children[0].geometry.attributes.surface.array);
 for(const mat of [METAL,GLAZE,GLOW,CLOTH])assert.ok(surface.has(mat));
 function seek(t){
  scene.tick(t);
  return art.actors.children.map(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
 }
 const still=seek(2.36),later=seek(7.32);
 assert.deepEqual(still,seek(2.36));
 for(let i=0;i<3;i++)assert.notDeepEqual(still[i],later[i]);
 // Keep the actual hulls, poles and oars out of the quay walls throughout
 // one complete cycle. The central skiff may pass beneath the high span.
 for(let t=0;t<51;t+=.25){
  scene.tick(t);
  for(const [i,o] of art.actors.children.slice(1).entries()){
   const box=o.geometry.boundingBox;
   if(!box)o.geometry.computeBoundingBox();
   o.updateMatrix();
   const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrix);
   if(!i){
    assert.ok(b.min.x>-1.46&&b.max.x<1.46);
    assert.ok(b.min.z>-2.54&&b.max.z<11.79);
   }else assert.ok(b.min.x>7.32);
  }
 }
});

const devices=[
 [320,480,58,366,62,149,49],[320,568,58,454,62,149,49],[390,844,59,730,62,181,55],
 [480,320,51,268,50,177,44],[568,267,51,215,50,177,44],
 [428,926,63,812,62,199,61],[568,320,51,268,50,177,44],
 [844,390,51,338,50,191,44],[768,1024,69,949,64,215,57],
 [1055,979,81,895,83,226,56],[1440,900,94,810,82,309,76]
];
function project(view,w,h,p){
 const {right,up}=axes(view.yaw,view.pitch),delta=sub(p,view.look),unit=w/view.span;
 return [w/2+dot(right,delta)*unit,h/2-dot(up,delta)*unit];
}

test('Every shop remains a separate tap target between the controls and party on phones, tablets and desktops',()=>{
 for(const [w,h,top,bottom,tools,width,height] of devices){
  const left=w<365?6:10;
  const lane={left,top:top+tools,width:w-2*left,height:bottom-top-tools-10};
  for(const zoom of [.79,1,1.213,2.72])for(const x of [-6.36,0,6.36])for(const y of [-3.14,0,3.14]){
   const view=townFrame({w,h,top,bottom},zoom,x,y);
   const seen=[];
   for(const [id,point] of Object.entries(anchors)){
    const projected=project(view,w,h,point);
    if(zoom===1&&x===0&&y===0){
     assert.ok(projected[0]>0&&projected[0]<w);
     assert.ok(projected[1]>top&&projected[1]<bottom);
    }
    const [cx,cy]=placard(id,projected,lane,width,height);
    assert.ok(cx>=width/2&&cx<=lane.width-width/2);
    assert.ok(cy>=height/2&&cy<=lane.height-height/2);
    for(const [otherX,otherY] of seen){
     assert.ok(Math.abs(cx-otherX)>=width+4||Math.abs(cy-otherY)>=height+4,w+' × '+h+' '+id);
    }
    seen.push([cx,cy]);
   }
  }
 }
});

test('The portrait framing brings the stalls closer and leaves the centre open between the shop rows',()=>{
 const desktop=townFrame({w:1440,h:900,top:94,bottom:810});
 const phone=townFrame({w:390,h:844,top:59,bottom:730});
 assert.ok(phone.span<desktop.span&&phone.pitch>desktop.pitch);
 const [a,b]=['workshop','market'].map(id=>placard(id,project(phone,390,844,anchors[id]),
  {left:10,top:121,width:370,height:599},181,55)[1]);
 assert.ok(b-a>380);
 const reset=townFrame({w:390,h:844,top:59,bottom:730},1,0,0);
 assert.deepEqual(reset,phone);
});

test('The apothecary stays inside its window when the stock panel moves below it',()=>{
 for(const bounds of [
  {w:390,h:844,top:61,bottom:844,trader:{left:0,top:61,width:390,height:227}},
  {w:844,h:390,top:54,bottom:390,trader:{left:0,top:54,width:379,height:336}},
  {w:1280,h:760,top:78,bottom:760,trader:{left:0,top:78,width:666,height:682}}
 ]){
  const {w,h,trader}=bounds,view=townFrame(bounds);
  const [x,y]=project(view,w,h,[4.72,1.49,4.16]);
  assert.ok(x>trader.left&&x<trader.left+trader.width);
  assert.ok(y>trader.top&&y<trader.top+trader.height);
 }
});
