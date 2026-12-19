import test from 'node:test';
import assert from 'node:assert/strict';
import {activePin,atlasFrame,atlasPins,openingBounds,riverAnchors} from './dist/shrine/atlas-view.mjs';
import {paintedAtlas,mapControls,mapKey} from './dist/shrine/painted-atlas.mjs';
import {winterAnchors} from './dist/shrine/winter-cartography.mjs';
import {coords as varda} from './dist/varda/atlas-paint.mjs';
import {chapters} from './dist/lantern/story.mjs';
import {paintingFor} from './dist/lantern/atlas-paint.mjs';
import {route,markup} from './dist/lantern/atlas.mjs';
import {bySeat} from './dist/lantern/companions.mjs';

test('Late maps show the deployed company in order and label the return to title',()=>{
 for(const act of [4,5])for(const edition of [1,2])for(const fielded of [[],['healer'],['smith','torch']]){
  const profile={travellers:['healer','smith','torch'],fielded};
  const html=markup(route({act,edition,profile,back:'title'}));
  assert.match(html,/data-page-link="back" aria-label="Title screen" title="Title screen"/);
  const portraits=Array.from(html.matchAll(/<img src="([^"]+)"/g),m=>m[1]);
  assert.equal(portraits.length,1+fielded.length);
  assert.deepEqual(portraits,['mara','ivo','sela'].map(seat=>bySeat(profile,seat)?.portrait).filter(Boolean));
 }
});

const late=act=>paintingFor(act,chapters.filter(c=>c.act===act));
const maps=[
 {first:'glassfen',coords:riverAnchors,bounds:openingBounds},
 {first:'scales',coords:winterAnchors,bounds:openingBounds},
 {first:'feast',coords:varda},
 {first:'quarry',...late(4)},
 {first:'rampart',...late(5)}
];
// CSS viewport, header and footer heights, including the compact and
// rotated phone layouts, a tablet and the default desktop presentation.
const screens=[[1366,768,88,100],[390,844,78,147],[390,844,66,147],[844,390,49,68],
 [320,480,91,178],[320,568,99,173],[360,740,83,166],[568,267,49,99],[667,375,49,82],
 [768,1024,84,157],[931,656,83,113],[1920,1080,91,115]];
function project(map,id,[width,height,head,foot]){
 const room=height-head-foot;
 const view=atlasFrame({width,height,room,anchor:map.coords[id],first:id===map.first,bounds:map.bounds?.[id]});
 const w=Math.min(width,room*1672/941)*view.zoom,h=w*941/1672;
 const x=(width-w)*.5+view.left,y=(room-h)*.5+view.top+head;
 return {w,h,x,y,point:([u,v])=>({x:x+w*u,y:y+h*v})};
}

test('Both landmarks stay in each opening shot and all later focus crops preserve their painted subject',()=>{
 for(const map of maps)for(const screen of screens){
  const [width,height,head,foot]=screen;
  function inside({x,y},id){
   assert.ok(x>=-.001&&x<=width+.001&&y>=head-.001&&y<=height-foot+.001,id+' '+width+'×'+height+' '+[x,y]);
  }
  for(const [id,coord] of Object.entries(map.coords)){
   const view=project(map,id,screen);
   inside(view.point(coord),id);
   if(id===map.first)inside(view.point(map.coords.town),id+' village');
   const bounds=map.bounds?.[id];
   if(!bounds)continue;
   const [l,t,r,b]=bounds;
   inside(view.point([l/1672,t/941]),id+' upper left');
   inside(view.point([r/1672,b/941]),id+' lower right');
  }
  const overview=project(map,'',screen);
  assert.ok(overview.w<=width+.001&&overview.h<=height-head-foot+.001);
 }
 // The approved opening frame remains unchanged on desktop.
 const first=project(maps[0],'glassfen',screens[0]);
 assert.deepEqual([Math.round(first.w),Math.round(first.x),Math.round(first.y)],[2451,0,-611]);
});

const rect=(left,top,width,height)=>({left,right:left+width,top,bottom:top+height,width,height});
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
test('The selected caption, other seals and both rails stay apart across five fully revealed maps',()=>{
 for(const [i,map] of maps.entries())for(const screen of screens){
  const [width,height,head,foot]=screen,phone=width<700,side=height<550&&width>height;
  const edge=side?44:0,chip=height<301?30:36;
  const area={left:edge+3,right:width-edge-3,width,top:head+2,bottom:height-foot-4};
  const rails=[rect(edge+12,head+6,side?116:phone?129:158,side?106:phone?117:146),
   side&&height<=320?rect(width-edge-136,head+6,124,36):width<=980&&width<height&&width>360?
    rect(width-137,head+6,124,43):rect(width-edge-82,side||!phone?height*.5-48:head+6,68,101)];
  const locations=Object.keys(map.coords).filter(id=>!['courier','salvage','toll'].includes(id));
  for(const selected of locations)for(const focus of [selected,'']){
   const view=project(map,focus,screen);
   const pins=locations.map(id=>({id,selected:id===selected,...view.point(map.coords[id]),
    width:id==='town'?128:phone?148:176,height:36}));
   const positions=atlasPins(pins,area,rails,chip,view.w<665);
   const label='Act '+(i+1)+' '+selected+' '+width+'×'+height+' '+(focus||'overview');
   assert.ok(positions.has(selected),label);
   if(!focus)assert.equal(positions.size,locations.length,label);
   if(width>=375&&height>=375)assert.ok(!positions.get(selected).compact,label);
   const taken=rails.slice();
   for(const [id,p] of positions){
    const pin=pins.find(v=>v.id===id);
    const w=p.compact?chip:pin.width,h=p.compact?chip:pin.height;
    const box=rect(p.x-w/2,p.y-h*(p.compact?.30:.12),w,h);
    assert.ok(box.left>=area.left-.001&&box.right<=area.right+.001&&box.top>=area.top-.001&&box.bottom<=area.bottom+.001,label+' '+id);
    assert.ok(!taken.some(b=>overlap(box,b)),label+' '+id);
    taken.push(box);
   }
  }
 }
});

test('Two labeled view controls and the same keyboard navigation work in every edition',()=>{
 const html=mapControls('The Crown Dam');
 assert.equal(html.match(/<button/g).length,2);
 assert.match(html,/aria-label="Center on The Crown Dam"/);
 assert.match(html,/<span>Overview<\/span>/);
 assert.match(html,/<span>Center<\/span>/);
 const actions=[],camera={focus:id=>actions.push(id??'all'),magnify:step=>actions.push(step)};
 for(const key of ['Home','End','ArrowRight','ArrowDown','ArrowLeft','ArrowUp','+','-']){
  let done=false;
  assert.ok(mapKey({key,preventDefault(){done=true}},camera,'daybreak',step=>actions.push(step)));
  assert.ok(done);
 }
 assert.deepEqual(actions,['all','daybreak',1,1,-1,-1,1.28,1/1.28]);
 assert.equal(mapKey({key:'Home',ctrlKey:true},camera),false);
 assert.equal(mapKey({key:'Enter'},camera),false);
});

test('A paused battle takes precedence, and only its existing pin points back from the edge',()=>{
 const node=(id,state)=>({dataset:{anchor:id},classList:{contains:cls=>cls===state}});
 const nodes=[node('quarry','cleared'),node('town','quay'),node('rimeway','open'),
  node('stormlift','resumable'),node('firebird','resumable')];
 assert.equal(activePin(nodes,'firebird'),nodes[4]);
 assert.equal(activePin(nodes,'rampart'),nodes[3]);
 assert.equal(activePin(nodes.slice(0,3)),nodes[2]);
 assert.equal(activePin(nodes.slice(0,2)),undefined);
 const area={left:3,right:387,top:82,bottom:690,width:390};
 const pins=nodes.map((n,i)=>({id:n.dataset.anchor,x:i?520:109,y:260,width:140,height:36,
  selected:!i,objective:i===4}));
 const locations=atlasPins(pins,area,[],36,false);
 assert.deepEqual([...locations.keys()],['quarry','firebird']);
 assert.ok(locations.get('firebird').bearing<.1&&locations.get('firebird').bearing>-.1);
 assert.equal(locations.get('firebird').x,317);
 pins[4].x=240;
 assert.equal(atlasPins(pins,area,[],36,false).get('firebird').bearing,null);
});

// A small native event surface exercises the actual shared camera, including
// the capture-phase click guard. No browser, saves or rendering engine.
test('Pan from a seal, cancel a touch, pinch from the margin and recover the selected chapter after rotating',async t=>{
 function element(){
  const listeners={},classes=new Set();
  return {
   dataset:{},style:{setProperty(key,value){this[key]=value}},width:0,offsetWidth:133,offsetHeight:36,
   classList:{contains:key=>classes.has(key),remove:key=>classes.delete(key),
    toggle(key,on){if(on)classes.add(key);else classes.delete(key)}},
   addEventListener(name,fn){(listeners[name]??=[]).push(fn)},
   fire(name,props={}){
    const event={target:this,pointerType:'touch',pointerId:1,button:0,detail:1,
     preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true},...props};
    for(const fn of listeners[name]||[]){fn(event);if(event.stopped)break}
    return event;
   },
   getBoundingClientRect(){const s=this.style;return rect(...[s.left,s.top,s.width,s.height].map(parseFloat))},
   getAttribute(){},setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]},
   setPointerCapture(){},closest(){return this.dataset.anchor?this:null},
   append(child){this.child=child},contains(node){return this===node||this.child===node},after(){},
   decode(){return Promise.resolve()}
  };
 }
 const win=element(),root=element(),world=element(),tools=element(),body=element();
 body.classList.toggle('illuminated',true);
 const map=maps[3],pins=Object.keys(map.coords).map(anchor=>Object.assign(element(),{dataset:{anchor}}));
 const goal=pins.find(n=>n.dataset.anchor==='firebird');
 goal.classList.toggle('open',true);
 root.querySelectorAll=()=>pins;
 const els={'#world':world,'.map-zoom':tools,
  '.world-head':{getBoundingClientRect:()=>({bottom:innerWidth>900?88:49})},
  '.world-foot':{getBoundingClientRect:()=>({top:innerHeight-(innerWidth>900?100:68)})}};
 const globals={window:win,innerWidth:1366,innerHeight:768,devicePixelRatio:1,
  document:{body,createElement:element,querySelector:q=>els[q],fonts:{ready:Promise.resolve()}},
  getComputedStyle:()=>({getPropertyValue:()=>36}),cancelAnimationFrame(){}};
 for(const [key,value] of Object.entries(globals)){
  const old=globalThis[key];
  t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old});
  globalThis[key]=value;
 }
 const current={selected:'quarry',chapters:chapters.filter(c=>c.act===4),prefs:{reduce:true,quality:'low'},
  cleared:['quarry','rimeway','stormlift'],space:id=>id,roman:['I','II','III','IV']};
 const camera=paintedAtlas(root,()=>current,{first:map.first,bounds:map.bounds,src:map.src,
  create:()=>({coords:map.coords,place(){},hide(){}})});
 camera.edition(4);
 camera.focus(current.selected);
 assert.equal(world.child.width,0,'no intrinsic dimensions until the image arrives');
 assert.equal(tools.dataset.view,'center','map is navigable before decode');
 assert.equal(goal['aria-description'],'Current objective');
 assert.ok(goal.classList.contains('bearing'));
 await Promise.all([camera.ready,import('./dist/shrine/atlas-detail.mjs')]);
 const painted=()=>world.child.getBoundingClientRect(),initial=painted();
 assert.equal(tools.dataset.view,'center');
 const target=pins.find(n=>n.dataset.anchor==='town');
 const touch=(layer,event,x,id=1)=>layer.fire('pointer'+event,{target:layer===world?world:target,clientX:x,clientY:368,pointerId:id});
 touch(root,'down',890);touch(root,'move',888);touch(root,'up',888);
 assert.ok(!root.fire('click',{target}).stopped);
 assert.deepEqual(painted(),initial);
 touch(root,'down',890);touch(root,'move',83);touch(root,'up',83);
 assert.ok(root.fire('click',{target}).stopped);
 assert.ok(!root.fire('click',{target,detail:0}).stopped,'keyboard clicks remain available');
 assert.ok(tools.classList.contains('away'));
 assert.ok(painted().left<initial.left);
 camera.focus(current.selected);
 assert.deepEqual(painted(),initial);
 assert.ok(!tools.classList.contains('away'));
 camera.focus();
 assert.equal(tools.dataset.view,'overview');
 assert.ok(!goal.classList.contains('bearing'));
 assert.ok(goal.classList.contains('objective'));
 const overview=painted();
 touch(world,'down',60);touch(root,'down',660,2);touch(root,'move',1040,2);
 assert.ok(painted().width>overview.width);
 touch(root,'cancel',1040,2);touch(world,'up',60);
 assert.ok(root.fire('click',{target}).stopped);
 touch(root,'down',800);touch(root,'up',800);
 assert.ok(!root.fire('click',{target}).stopped);
 current.selected='firebird';camera.focus('firebird');
 assert.ok(!goal.classList.contains('objective'));
 assert.equal(goal['aria-description'],undefined);
 globalThis.innerWidth=844;globalThis.innerHeight=390;win.fire('resize');
 const after=project(map,'firebird',screens[3]);
 assert.ok(Math.abs(painted().width-after.w)<.01&&Math.abs(painted().top-after.y)<.01);
 assert.equal(pins.find(p=>p.dataset.anchor==='firebird').style.visibility,'');
 camera.hide();
});
