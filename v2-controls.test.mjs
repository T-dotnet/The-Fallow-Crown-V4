import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,cells} from './dist/v2/board.mjs';
import {start,targets} from './dist/v2/rules.mjs';
import {gestures,keyOrder,cycle,bindControls,tileOrder} from './dist/v2/controls.mjs';
import {homeAngle,frameCourt,screenPoint,planePoint,panCourt,zoomCourt,turnCourt,
 frameSquare,stepSquare,readSquare} from './dist/v2/framing.mjs';

const devices=[
 [320,568,110,142],[390,844,110,135],[568,320,48,100],
 [844,390,51,100],[768,1024,65,136],[1380,840,84,157]
];
const camera=(yaw=homeAngle,zoom=1)=>({x:0,z:0,yaw,zoom});
const shots=devices.map(([w,h,top,bottom])=>({
 size:[w,h],bounds:{top,bottom,left:7,right:w<=535?7:51}
}));
const close=(p,q,what)=>assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6,
 what+' '+p.join(',')+' should equal '+q.join(','));

test('A pinch keeps a moving midpoint anchored to its own plank or stair',()=>{
 for(const {size,bounds} of shots)for(const yaw of [-2.4,-1.7,-.092,0,1.3,2.1])for(const id of ['E9','F7','J6','D4','G3']){
  const cam=camera(yaw,1.25),a=cell(id);
  const position=()=>screenPoint(a.p,frameCourt(...size,cam,bounds),...size);
  const [x,y]=position();
  zoomCourt(cam,size,bounds,1.37,a.y,{x,y},{x:x+7,y:y-4});
  close(position(),[x+7,y-4],id+' pinch');
  panCourt(cam,size,bounds,-11,6);
  close(position(),[x-4,y+2],id+' drag');
 }
});

test('Rotating while zoomed preserves the centre of the unobstructed court',()=>{
 for(const {size,bounds} of shots){
  const [w,h]=size,{left,right,top,bottom}=bounds;
  const x=(left+w-right)*.5,y=(top+h-bottom)*.5;
  const cam=camera(homeAngle,1.67);
  const [gx,gz]=planePoint(x,y,.62,frameCourt(...size,cam,bounds),...size);
  for(let i=0;i<8;i++){
   turnCourt(cam,size,bounds,Math.PI*.25);
   close(screenPoint([gx,.62,gz],frameCourt(...size,cam,bounds),...size),[x,y],'camera centre');
  }
  const full=camera();
  turnCourt(full,size,bounds,Math.PI*.5);
  assert.equal(full.x,0);assert.equal(full.z,0);
  zoomCourt(full,size,bounds,50);assert.equal(full.zoom,3.35);
  zoomCourt(full,size,bounds,.01);assert.equal(full.zoom,.72);
 }
});

test('Large drags, pinches and turns keep the battlefield in the overview',()=>{
 const desktop={size:[1632,1514],bounds:{left:7,right:51,top:96,bottom:225}};
 const land=cells.filter(a=>a.kind!=='water');
 for(const {size,bounds} of [desktop,...shots]){
  const [w,h]=size;
  const visible=cam=>{
   const v=frameCourt(w,h,cam,bounds);
   return land.filter(a=>{
    const [x,y]=screenPoint(a.p,v,w,h);
    return x>=bounds.left&&x<=w-bounds.right&&y>=bounds.top&&y<=h-bounds.bottom;
   }).length;
  };
  for(let i=0;i<8;i++){
   const cam=camera(homeAngle+i*Math.PI/4,.85),dx=w*(i%2?-4:4),dy=h*(i%3?-4:4);
   panCourt(cam,size,bounds,dx,dy);
   assert.equal(visible(cam),land.length,'overview after dragging');
   turnCourt(cam,size,bounds,Math.PI/4);
   assert.equal(visible(cam),land.length,'overview after rotation');
   zoomCourt(cam,size,bounds,4,.24,{x:w*.51,y:h*.49},{x:dx,y:dy});
   assert.ok(visible(cam)>0,'close pinch');
   panCourt(cam,size,bounds,-dx,-dy);
   assert.ok(visible(cam)>0,'close pan');
   turnCourt(cam,size,bounds,-Math.PI/3);
   assert.ok(visible(cam)>0,'rotated corner');
   zoomCourt(cam,size,bounds,.85/cam.zoom);
   assert.equal(visible(cam),land.length,'button zoom restores the court');
  }
 }
});

test('Reversing a drag at the limit moves immediately and preserves the vertical position',()=>{
 const size=[1632,1514],bounds={left:7,right:51,top:96,bottom:225};
 const cam=camera(1.39,.85);
 const position=()=>screenPoint(cell('G8').p,frameCourt(...size,cam,bounds),...size);
 panCourt(cam,size,bounds,-9000,0);
 const [x,y]=position();
 panCourt(cam,size,bounds,13,0);
 close(position(),[x+13,y],'reverse drag');
});

test('Focusing a hero, the Knight or the edge of a stair keeps feet and head in view across turns',()=>{
 for(const {size,bounds} of shots)for(const id of ['D1','G3','J4','M6','A7','G10','J11']){
  const [w,h]=size,{left,right,top,bottom}=bounds;
  const cam=camera(),a=cell(id),focus={id,sea:.242,height:id==='G3'?2.29:1.77};
  frameSquare(cam,size,bounds,id,focus.sea,focus.height,true);
  for(let i=0;i<16;i++){
   const v=frameCourt(...size,cam,bounds);
   const y=Math.max(a.y,focus.sea);
   for(const level of [y,y+focus.height]){
    const [px,py]=screenPoint([a.x,level,a.z],v,w,h);
    assert.ok(px>=left&&px<=w-right&&py>=top&&py<=h-bottom,
     [id,w,h,cam.yaw,px,py].join(' '));
   }
   turnCourt(cam,size,bounds,Math.PI/8,focus);
  }
  const before=cam.zoom;
  frameSquare(cam,size,bounds,'G6',.242,0);
  assert.equal(cam.zoom,before);
  assert.equal(frameSquare(cam,size,bounds,'missing',0,1),false);
 }
});

test('Arrow keys follow camera rotation, skip holes and stop at the edge',()=>{
 for(let n=-2;n<=2;n++){
  const yaw=homeAngle+n*2*Math.PI;
  assert.equal(stepSquare('G10','ArrowUp',yaw),'G9');
  assert.equal(stepSquare('G10','ArrowUp',yaw+Math.PI*.5),'F10');
  assert.equal(stepSquare('G10','ArrowUp',yaw+Math.PI),'G11');
  assert.equal(stepSquare('G10','ArrowRight',yaw-Math.PI*.5),'G11');
  assert.equal(stepSquare('D4','ArrowRight',yaw),'F4');
  assert.equal(stepSquare('F4','ArrowLeft',yaw),'D4');
  assert.equal(stepSquare('A5','ArrowLeft',yaw),undefined);
 }
});

test('Actor picking uses four scene projections at all rotations and ignores fallen units',()=>{
 const s=start();
 for(const {size,bounds} of shots)for(let k=0;k<8;k++){
  const cam=camera(homeAngle+k*Math.PI*.25),v=frameCourt(...size,cam,bounds);
  for(const u of s.units){
   const a=cell(u.at),y=Math.max(a.y,.242)+(u.id==='knight'?1.5:.92);
   const xy=screenPoint([a.x,y,a.z],v,...size).map(Math.round);
   let count=0;
   const projected=p=>{count++;return screenPoint(p,v,...size)};
   assert.equal(readSquare(projected,...xy,.242,s),a.id,a.id+' '+size.join('x')+' angle '+k);
   assert.equal(count,4);
  }
 }
 const a=cell('G10'),size=[1200,900],v=frameCourt(...size,camera());
 const p=xyz=>screenPoint(xyz,v,...size),xy=p([a.x,a.y+1.19,a.z]);
 assert.equal(readSquare(p,...xy,.02,s),a.id);
 s.units.find(u=>u.at===a.id).hp=0;
 assert.notEqual(readSquare(p,...xy,.02,s),a.id);
});

test('Keyboard orders respect confirmation, motion, native controls and modifiers',()=>{
 const press=(key,vm={},event={})=>keyOrder({key,...event},vm);
 for(const [key,cmd] of Object.entries({m:'move',X:'strike',c:'arts',G:'guard',b:'context',z:'undo',
  End:'end',l:'list',T:'forecast',Q:'rotate-left',e:'rotate-right',F:'focus',Home:'reset',
  '+':'in','=':'in','-':'out','?':'guide',h:'controls','[':'prev-target',']':'next-target',
  PageUp:'prev-hero',PageDown:'next-hero'})){
  assert.deepEqual(press(key),[cmd]);
  assert.equal(press(key,{busy:true}),null);
  assert.equal(press(key,{},{repeat:true}),null);
 }
 for(let i=1;i<=3;i++)assert.deepEqual(press(String(i)),['hero',i-1]);
 for(let i=4;i<=5;i++)assert.deepEqual(press(String(i)),['art',i-4]);
 assert.deepEqual(press('ArrowUp',{},{repeat:true}),['cursor','ArrowUp']);
 assert.deepEqual(press('W',{},{repeat:true}),['pan','w']);
 assert.deepEqual(press('Enter'),['choose']);
 assert.equal(press(' '),null);
 for(const key of ['Enter',' ']){
  assert.deepEqual(press(key,{pending:true}),['confirm']);
  assert.equal(press(key,{pending:true},{repeat:true}),null);
  assert.equal(press(key,{pending:true},{target:{closest:s=>s.includes('button')}}),null);
 }
 assert.equal(press('Enter',{busy:true,pending:true}),null);
 assert.deepEqual(press(' ',{busy:true}),['skip']);
 assert.deepEqual(press('Escape',{busy:true}),['skip']);
 assert.deepEqual(press('Escape',{pending:true}),['cancel']);
 for(const flag of ['ctrlKey','metaKey','altKey','isComposing','defaultPrevented'])
  assert.equal(press('z',{},{[flag]:true}),null);
 assert.equal(press('M',{},{target:{isContentEditable:true}}),null);
 assert.equal(press('M',{},{target:{closest:s=>s.includes('dialog')}}),null);
 const legal=targets(start(),'move');
 assert.equal(cycle(legal,legal[0],-1),legal.at(-1));
 assert.equal(cycle(legal,legal.at(-1),1),legal[0]);
 assert.equal(cycle(legal,'',-1),legal.at(-1));
 assert.equal(cycle([],null,1),'');
});

const contact=(id,x,y,extra={})=>({id,x,y,type:'touch',button:0,...extra});
function rig(){
 const calls=[];
 const g=gestures({pan:(...p)=>calls.push(['pan',...p]),rotate:(...p)=>calls.push(['rotate',...p]),
  zoom:(...p)=>calls.push(['zoom',...p]),level:p=>{calls.push(['height',p]);return 1.24}});
 return {g,calls};
}
test('A small wobble still taps a named marker, but drags never place orders',()=>{
 const {g,calls}=rig();
 const a=contact(3,60,80,{tile:'F7'}),b=contact(3,64,78),c=contact(3,99,70);
 g.down(a);g.move(b);assert.deepEqual(g.up(b),{point:a,tile:'F7'});
 g.down(a);g.move(c);g.move(a);assert.equal(g.up(a),null);
 assert.deepEqual(calls,[['pan',39,-10],['pan',-39,10]]);
 g.down(a);assert.equal(g.up(c),null);
 g.down(a);assert.equal(g.up(a,true),null);
 assert.equal(g.up(a),null);
 g.down(a);g.clear();assert.equal(g.active,false);assert.equal(g.up(a),null);
});

test('Primary, middle and Alt drags pan, while Shift and right drags orbit',()=>{
 const {g,calls}=rig();
 const start=(button,shift=false,alt=false)=>contact(1,60,80,{type:'mouse',button,shift,alt});
 const end=contact(1,70,75,{type:'mouse'});
 for(const p of [start(0),start(1),start(0,false,true),start(0,true),start(2)]){
  g.down(p);g.move(end);assert.equal(g.up(end),null);
 }
 assert.deepEqual(calls,[['pan',10,-5],['pan',10,-5],['pan',10,-5],['rotate',10],['rotate',10]]);
 g.down(start(2));assert.deepEqual(g.up(start(2)),{cancel:true});
 g.down(start(1));assert.equal(g.up(start(1)),null);
 assert.equal(g.down(start(4)),false);
});

test('Two-finger twist ignores wobble, crosses the angle seam smoothly and releases into pan',()=>{
 const {g,calls}=rig(),p=a=>contact(2,130+90*Math.cos(a),100+90*Math.sin(a));
 g.down(contact(1,130,100));g.down(p(3.06));
 g.move(p(3.13));
 assert.equal(calls.filter(c=>c[0]==='rotate').length,0);
 g.move(p(3.21));g.move(p(3.34));
 const turns=calls.filter(c=>c[0]==='rotate');
 assert.equal(turns.length,2);
 assert.ok(turns.every(c=>c[1]===0&&c[2]>0&&c[2]<.14));
 assert.equal(g.up(p(3.34)),null);
 g.move(contact(1,136,96));assert.deepEqual(calls.at(-1),['pan',6,-4]);
 assert.equal(g.up(contact(1,136,96)),null);
});

test('A pinch never selects a tile, including cancellation or an extra finger',()=>{
 const {g,calls}=rig();
 const a=contact(1,40,70),b=contact(2,100,70),c=contact(3,80,40);
 g.down(a);assert.equal(g.down(a),false);
 g.down(b);assert.equal(g.down(c),false);assert.equal(g.up(c),null);
 g.move(contact(2,130,70));
 assert.deepEqual(calls,[['height',{x:70,y:70}],['zoom',1.5,{x:70,y:70},{x:85,y:70},1.24]]);
 assert.equal(g.up(b,true),null);
 g.move(contact(1,46,74));
 assert.deepEqual(calls.at(-1),['pan',6,4]);
 assert.equal(g.up(a),null);
 assert.equal(g.active,false);
 g.down(a);g.down(b);assert.equal(g.up(a),null);assert.equal(g.up(b),null);
});

function controller(dataset={},media={}){
 const events=()=>{
  const callbacks=new Map();
  return {
   addEventListener(type,fn){callbacks.set(type,fn)},
   fire(type,target,id=1,x=50,y=40,extra={}){
    const e={type,target,pointerId:id,clientX:x,clientY:y,pointerType:'touch',
     button:0,cancelable:true,detail:1,preventDefault(){this.defaultPrevented=true},
     stopImmediatePropagation(){this.stopped=true},...extra};
    callbacks.get(type)(e);return e;
   }
  };
 };
 const host=events(),view=events(),doc={...events(),defaultView:view};
 doc.documentElement={dataset};
 view.matchMedia=()=>media;
 const court={...events(),ownerDocument:doc,style:{},clientHeight:410,
  closest:s=>s==='#play'?host:null,getBoundingClientRect:()=>({left:8,top:12}),
  focus(){},setPointerCapture(){}};
 const node=(tile)=>({dataset:{key:tile},closest(s){
  if(s==='button[data-do]'||tile&&s.startsWith('#marks'))return this;
 }});
 const cue=node('F7'),confirm=node(),commands=[],zooms=[],pans=[];
 const state={busy:false,pending:false,zoom:1};
 bindControls(court,{enabled:()=>true,state,command:(...args)=>commands.push(args),
  zoom:(...args)=>zooms.push(args),pan:(...args)=>pans.push(args),rotate:()=>{},
  hover:()=>false,level:()=>.62});
 return {host,view,court,confirm,cue,state,commands,zooms,pans};
}

test('Marker capture sends one named square on release and leaves keyboard clicks native',()=>{
 const {host,view,court,cue,commands}=controller();
 host.fire('pointerdown',cue);
 view.fire('pointerup',court);
 assert.deepEqual(commands,[['tile','F7']]);
 assert.ok(host.fire('click',cue).stopped);
 assert.ok(!host.fire('click',cue,1,50,40,{detail:0}).stopped);
 host.fire('pointerdown',court);
 view.fire('pointerup',court);
 assert.equal(commands[1][0],'pick');
 assert.equal(commands[1][1].x,42);
 assert.equal(commands[1][1].y,28);
 host.fire('pointerdown',cue);
 court.fire('lostpointercapture',court);
 view.fire('pointerup',court);
 assert.equal(commands.length,2);
 host.fire('pointerdown',court);
 view.fire('blur',view);
 view.fire('pointerup',court);
 assert.equal(commands.length,2);
});

test('Swiping a HUD button or touching the court at the same time cannot confirm orders',()=>{
 const {host,view,court,confirm,commands}=controller();
 host.fire('pointerdown',confirm);
 view.fire('pointermove',confirm,1,80);
 view.fire('pointerup',confirm);
 assert.ok(host.fire('click',confirm).stopped);
 host.fire('pointerdown',confirm);
 view.fire('pointerup',confirm);
 assert.ok(!host.fire('click',confirm).stopped);
 for(const [a,b] of [[court,confirm],[confirm,court]]){
  host.fire('pointerdown',a,1);
  host.fire('pointerdown',b,2);
  view.fire('pointerup',a,1);
  view.fire('pointerup',b,2);
  assert.ok(host.fire('click',confirm).stopped);
 }
 assert.deepEqual(commands,[]);
});

test('A target or HUD press from the previous activation cannot spend the next hero’s AP',()=>{
 const {host,view,court,cue,confirm,state,commands}=controller();
 state.turn={active:'mara'};
 for(const target of [court,cue]){
  host.fire('pointerdown',target);
  state.turn={active:'ivo'};
  view.fire('pointerup',court);
 }
 assert.deepEqual(commands,[]);
 for(const interrupt of [
  ()=>{state.turn={active:'sela'}},()=>{state.pending=true},
  ()=>view.fire('pointercancel',confirm),()=>view.fire('resize',view)
 ]){
  host.fire('pointerdown',confirm);
  interrupt();
  view.fire('pointerup',confirm);
  assert.ok(host.fire('click',confirm).stopped);
 }
 host.fire('pointerdown',confirm);
 view.fire('keydown',court,1,50,40,{key:'Enter'});
 assert.deepEqual(commands,[],'a held HUD button cannot also confirm via shortcut');
 view.fire('pointerup',confirm);
 assert.ok(!host.fire('click',confirm).stopped);
 host.fire('pointerdown',cue);
 view.fire('pointerup',court);
 assert.deepEqual(commands,[['tile','F7']]);
});

test('A wheel zoom uses canvas pixels and preserves native modifiers and HUD scrolling',()=>{
 const {host,court,cue,confirm,state,zooms}=controller();
 const wheel=(target,flags={})=>host.fire('wheel',target,1,110,220,{deltaMode:1,deltaY:-2,...flags});
 assert.ok(wheel(cue).defaultPrevented);
 assert.ok(zooms[0][0]>1);
 assert.equal(zooms[0][1].x,102);assert.equal(zooms[0][1].y,208);
 assert.equal(zooms[0][2],zooms[0][1]);assert.equal(zooms[0][3],.62);
 assert.ok(!wheel(court,{ctrlKey:true}).defaultPrevented);
 assert.ok(!wheel(confirm).defaultPrevented);
 state.busy=true;
 assert.ok(!wheel(court).defaultPrevented);
 assert.equal(zooms.length,1);
});

test('Drag mode is stable across zoom levels and large wheel spikes stay bounded',()=>{
 const {host,view,court,state,pans,zooms}=controller();
 for(const zoom of [.72,1,1.09,1.1,2.6]){
  state.zoom=zoom;
  host.fire('pointerdown',court,1,10,10);
  view.fire('pointermove',court,1,34,24);
  view.fire('pointerup',court,1,34,24);
  assert.deepEqual(pans.at(-1),[24,14]);
 }
 assert.equal(pans.length,5);
 for(const deltaY of [-1,-120,-8000,8000]){
  host.fire('wheel',court,1,130,80,{deltaMode:0,deltaY});
 }
 const [fine,normal,big,out]=zooms.map(args=>args[0]);
 assert.ok(fine>1&&fine<normal&&normal<big&&big<1.19);
 assert.ok(Math.abs(big*out-1)<1e-8);
 assert.ok(zooms.every(args=>args[4]==='wheel'));
});

test('Orbiting a close view keeps a constant unit scale through a full turn',()=>{
 const size=[1440,900],bounds={left:7,right:52,top:84,bottom:154};
 const cam=camera(homeAngle,1.71),span=frameCourt(...size,cam,bounds).span;
 for(let i=0;i<64;i++){
  turnCourt(cam,size,bounds,Math.PI/32);
  assert.ok(Math.abs(frameCourt(...size,cam,bounds).span-span)<1e-7);
 }
});

test('The centre of a lit tile wins through health and bell labels only on legal targets',()=>{
 const s=start();
 const cases=[
  [390,844,'G8','G10'],[320,568,'H7','H10'],
  [844,390,'J3','J7'],[568,320,'D5','D4']
 ];
 for(const [w,h,id,plate] of cases){
  const v=frameCourt(w,h,camera());
  const project=p=>screenPoint(p,v,w,h),a=cell(id);
  const [x,y]=project([a.x,a.y+.047,a.z]).map(Math.round);
  assert.equal(readSquare(project,x,y,.02,s,[id],plate),id);
  assert.equal(readSquare(project,x,y,.02,s,[],plate),plate);
  assert.equal(readSquare(project,x+20,y+20,.02,s,[id],plate),plate);
 }
});

test('A named HP label keeps its pointer coordinates for an unambiguous preview',()=>{
 const {host,view,court,cue,commands}=controller();
 for(const kind of ['marker','ring','unit','site']){
  cue.classList={contains:k=>k===kind};
  host.fire('pointerdown',cue);
  view.fire('pointerup',court);
  const [order,p]=commands.at(-1);
  assert.equal(order,'pick');
  assert.equal(p.plate,true);
  assert.equal(p.tile,'F7');
  assert.deepEqual([p.x,p.y],[42,28]);
  assert.equal(tileOrder(p,'H7'),'preview');
  assert.equal(tileOrder(p,p.tile),'tile');
  assert.equal(tileOrder(p,''),'cancel');
  assert.equal(tileOrder({tile:''},'H7'),'tile');
 }
 assert.equal(commands.length,4);
});

test('Only mobile V4 Glassfen pennants defer to nearby legal squares, including after resize',()=>{
 for(const [illumination,encounter] of [['v4','glassfen'],['v3','glassfen'],['v4','campaign']]){
  const media={matches:true};
  const {host,view,court,cue,commands}=controller({illumination,encounter},media);
  for(const kind of ['candidate','post']){
   cue.matches=selector=>selector.includes('.'+kind);
   for(const mobile of [true,false]){
    media.matches=mobile;
    host.fire('pointerdown',cue);
    view.fire('pointerup',court);
    const [order,p]=commands.at(-1);
    if(mobile&&illumination==='v4'&&encounter==='glassfen'){
     assert.equal(order,'pick');
     assert.equal(tileOrder(p,p.tile),'tile');
     assert.equal(tileOrder(p,'H7'),'preview');
    }else assert.deepEqual([order,p],['tile','F7']);
   }
  }
 }
});

test('auto has an explicit shortcut and Escape stops it even during playback',()=>{
 const key=(key,state={},flags={})=>keyOrder({key,...flags},state);
 assert.deepEqual(key('a'),['pan','a']);
 assert.deepEqual(key('A',{}, {shiftKey:true}),['auto']);
 assert.equal(key('A',{busy:true},{shiftKey:true}),null);
 assert.deepEqual(key('A',{auto:true,busy:true},{shiftKey:true}),['stop-auto']);
 assert.deepEqual(key('Escape',{auto:true,busy:true}),['stop-auto']);
 assert.deepEqual(key('Escape',{busy:true}),['skip']);
 assert.equal(key('A',{auto:true},{shiftKey:true,repeat:true}),null);
 assert.equal(key('A',{}, {shiftKey:true,metaKey:true}),null);
});
