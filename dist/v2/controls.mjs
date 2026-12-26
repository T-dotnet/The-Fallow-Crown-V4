// The same semantic orders drive the HUD, direct picks and keyboard.
const bindings={
 m:'move',x:'strike',c:'arts',v:'bag',g:'guard',b:'context',z:'undo',end:'end',
 i:'details',t:'forecast',l:'list',f:'focus',home:'reset',q:'rotate-left',e:'rotate-right',
 pageup:'prev-hero',pagedown:'next-hero','[':'prev-target',']':'next-target',
 '+':'in','=':'in','-':'out','?':'guide',h:'controls'
};
export function keyOrder(e,{busy,pending,auto,turn}){
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented)return null;
 const el=e.target;
 if(el?.isContentEditable||el?.closest?.('input,textarea,select,dialog'))return null;
 const k=e.key.toLowerCase();
 if(auto&&k==='escape')return e.repeat?null:['stop-auto'];
 if(k==='a'&&e.shiftKey)return e.repeat||busy&&!auto?null:[auto?'stop-auto':'auto'];
 if(k===' '||k==='enter'){
  if(el?.closest?.('button,a,[role=button]')||e.repeat)return null;
  if(busy)return k===' '?['skip']:null;
  if(pending)return ['confirm'];
  return k==='enter'?['choose']:null;
 }
 if(k==='escape')return e.repeat?null:[busy?'skip':'cancel'];
 if(busy)return null;
 if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k))return ['cursor',e.key];
 if(['w','a','s','d'].includes(k))return ['pan',k];
 if(e.repeat)return null;
 if(['1','2','3'].includes(k))return ['hero',Number(k)-1];
 // The orchard adds a fourth seat, so its two Arts shortcuts follow it.
 const firstArt=turn?.units?.some(u=>u.seat==='guest')?5:4;
 if(k==='4'&&firstArt===5)return ['hero',3];
 if(k===String(firstArt)||k===String(firstArt+1))return ['art',Number(k)-firstArt];
 return Object.hasOwn(bindings,k)?[bindings[k]]:null;
}
// A tap through an overlapping label is ambiguous. It may show a
// forecast, but even a repeat tap through the label cannot commit it.
export function tileOrder(point,square){
 if(!square)return 'cancel';
 return point.plate&&point.tile!==square?'preview':'tile';
}
export function cycle(list,current,step){
 if(!list.length)return '';
 const i=list.indexOf(current);
 if(i<0)return step<0?list.at(-1):list[0];
 return list[(i+step+list.length)%list.length];
}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const threshold=p=>p.type==='touch'?9:5;
const centre=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5});

// A contact becomes a gesture for the rest of its lifetime once it travels
// beyond the tap radius or meets another finger. No timer can rearm it.
export function gestures({pan,rotate,zoom,level}){
 const contacts=new Map();
 let press;
 function pair(){
  const [a,b]=contacts.values();
  return {span:Math.max(16,distance(a,b)),mid:centre(a,b),angle:Math.atan2(b.y-a.y,b.x-a.x)};
 }
 function down(p){
  if(contacts.size>=2||contacts.has(p.id)||![0,1,2].includes(p.button))return false;
  contacts.set(p.id,p);
  if(contacts.size===1){
   // Never change the drag tool under a hand as the zoom crosses 1×.
   const pan=p.button===1||p.button===0&&(!p.shift||p.alt);
   press={start:p,last:p,moved:false,pan};
  }else{
   press.moved=true;
   press.pinch=pair();
   press.twist=0;press.turning=false;
   press.y=level(press.pinch.mid);
  }
  return true;
 }
 function move(p){
  if(!contacts.has(p.id))return;
  contacts.set(p.id,p);
  if(press.pinch){
   const a=press.pinch,b=pair();
   const change=b.angle-a.angle;
   const delta=Math.atan2(Math.sin(change),Math.cos(change));
   if(Math.abs(b.span-a.span)<.25&&distance(b.mid,a.mid)<.25&&Math.abs(delta)<.003)return;
   zoom(b.span/a.span,a.mid,b.mid,press.y);
   // Ignore natural wrist wobble while pinching. Crossed contacts have
   // no reliable bearing, so start a fresh turn once they separate.
   if(Math.min(a.span,b.span)<36||Math.abs(delta)>Math.PI/2){
    press.turning=false;press.twist=0;
   }else if(press.turning){
    if(delta)rotate(0,delta);
   }else{
    press.twist+=delta;
    const slack=.113;
    if(Math.abs(press.twist)>slack){
     press.turning=true;
     rotate(0,press.twist-Math.sign(press.twist)*slack);
    }
   }
   press.pinch=b;
   return;
  }
  if(!press.moved&&distance(p,press.start)<threshold(press.start))return;
  press.moved=true;
  const dx=p.x-press.last.x,dy=p.y-press.last.y;
  if(press.pan)pan(dx,dy);else rotate(dx);
  press.last=p;
 }
 function up(p,cancelled=false){
  if(!contacts.delete(p.id))return null;
  if(contacts.size){
   // The survivor of a pinch may pan without a jump. It can never place
   // an order, even after the second finger was cancelled by the system.
   press.last=contacts.values().next().value;
   press.pinch=null;press.pan=true;return null;
  }
  const {moved,start}=press;
  press=null;
  if(cancelled||moved||distance(start,p)>=threshold(start))return null;
  if(start.button===2)return {cancel:true};
  if(start.button===0)return {point:start,tile:start.tile};
  return null;
 }
 return {down,move,up,has:id=>contacts.has(id),clear(){contacts.clear();press=null},
  get active(){return !!contacts.size},get dragging(){return !!press?.moved}};
}

const marker=e=>e.target.closest?.('#marks button[data-do="tile"]');
const button=e=>e.target.closest?.('button[data-do]');
export function bindControls(canvas,{enabled,state,command,zoom,pan,rotate,level,hover}){
 const root=canvas.closest('#play'),doc=canvas.ownerDocument,view=doc.defaultView;
 const page=doc.documentElement?.dataset;
 const phoneTags=page?.illumination==='v4'&&page.encounter==='glassfen'&&
  view.matchMedia('(max-width:535px),(max-height:510px)');
 const fingers=gestures({zoom,pan,rotate,level});
 const presses=new Map(),suppressed=new WeakSet();
 // An order, undo or hand-off replaces the immutable battle state. A
 // release from that earlier turn cannot choose a target for its successor.
 let boardTurn;
 const stale=press=>{
  const id=press.node.dataset.do;
  if(id==='auto'||id==='stop-auto')return press.auto!==state.auto;
  return !enabled()||press.turn!==state.turn||press.busy!==state.busy||press.pending!==state.pending;
 };
 const overBoard=e=>e.target===canvas||!!marker(e);
 const point=e=>{
  const r=canvas.getBoundingClientRect(),m=marker(e);
  // On a phone the larger shrine tags can overlap another lit tile.
  // Use the same projected-centre and preview safeguards as unit labels.
  const plate=m&&(['marker','ring','unit','site'].some(name=>m.classList?.contains(name))||
   phoneTags&&phoneTags.matches&&m.matches('.tile.candidate,.tile.post'));
  return {id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,type:e.pointerType,
   button:e.button,shift:e.shiftKey,alt:e.altKey,tile:m?.dataset.key,plate};
 };
 function stop(){
  for(const press of presses.values())suppressed.add(press.node);
  fingers.clear();presses.clear();boardTurn=undefined;canvas.style.cursor='';
  hover(null);
 }
 function down(e){
  if(!enabled())return;
  const p=point(e);
  if(!overBoard(e)){
   // HUD buttons keep normal browser focus and keyboard activation. A
   // swipe that starts and ends on the same wide button is not a click.
   const node=button(e);
   if(node){
    // Mixing a board gesture with a HUD press, or tapping two commands
    // simultaneously, must never confirm an order on release.
    for(const press of presses.values())press.moved=true;
    suppressed.delete(node);
    presses.set(p.id,{node,p,moved:fingers.active||!!presses.size,
     turn:state.turn,busy:state.busy,pending:state.pending,auto:state.auto});
    if(fingers.active){fingers.clear();boardTurn=undefined;canvas.style.cursor=''}
   }
   return;
  }
  if(presses.size){
   for(const press of presses.values())press.moved=true;
   if(e.cancelable)e.preventDefault();
   const node=button(e);
   if(node)presses.set(p.id,{node,p,moved:true});
   return;
  }
  if(state.busy)return;
  if(!fingers.active)boardTurn=state.turn;
  if(!fingers.down(p))return;
  hover(null);
  if(e.cancelable)e.preventDefault();
  canvas.focus({preventScroll:true});
  // Capturing even a marker to the court keeps pinches continuous across
  // a redraw that hides, moves or replaces the marker element.
  try{canvas.setPointerCapture(p.id)}catch{}
 }
 function move(e){
  const press=presses.get(e.pointerId);
  if(press){
   if(distance(press.p,point(e))>=threshold(press.p))press.moved=true;
   return;
  }
  if(!enabled()||state.busy)return;
  if(fingers.has(e.pointerId)){
   fingers.move(point(e));
   if(fingers.dragging)canvas.style.cursor='grabbing';
  }else if(!fingers.active&&!e.buttons&&e.pointerType!=='touch'){
   const p=overBoard(e)?point(e):null;
   canvas.style.cursor=hover(p)?'pointer':'';
  }
 }
 function up(e){
  const id=e.pointerId,press=presses.get(id);
  if(press){
   if(e.type!=='pointerup'||press.moved||stale(press)||distance(press.p,point(e))>=threshold(press.p))
    suppressed.add(press.node);
   presses.delete(id);
   return;
  }
  if(!fingers.has(id))return;
  const tap=fingers.up(point(e),e.type!=='pointerup'||boardTurn!==state.turn);
  if(!fingers.active){canvas.style.cursor='';boardTurn=undefined}
  if(!tap||!enabled()||state.busy)return;
  if(tap.cancel)command('cancel');
  else if(tap.tile&&!tap.point.plate)command('tile',tap.tile);
  else command('pick',tap.point);
 }
 function click(e){
  if(e.detail===0)return;
  // Marker taps are dispatched on pointerup. A synthetic click may
  // arrive well after a slow frame, so a millisecond timeout is unsafe.
  if(marker(e)||suppressed.has(button(e))){
   e.preventDefault();e.stopImmediatePropagation();
  }
 }
 root.addEventListener('pointerdown',down,true);
 view.addEventListener('pointermove',move,true);
 for(const type of ['pointerup','pointercancel'])view.addEventListener(type,up,true);
 canvas.addEventListener('lostpointercapture',up);
 root.addEventListener('pointerleave',()=>{if(!fingers.active)hover(null)});
 root.addEventListener('click',click,true);
 root.addEventListener('contextmenu',e=>{if(overBoard(e))e.preventDefault()});
 root.addEventListener('wheel',e=>{
  if(!enabled()||state.busy||!overBoard(e)||e.ctrlKey||e.metaKey||fingers.active)return;
  e.preventDefault();
  const p=point(e),scale=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
  // Retain fine trackpad deltas. A coarse mechanical detent or a page
  // scroll should never lurch halfway through the zoom range.
  const delta=e.deltaY*scale;
  if(!delta)return;
  const amount=.168*Math.tanh(delta*.0094);
  zoom(Math.exp(-amount),p,p,level(p),'wheel');
 },{passive:false});
 view.addEventListener('keydown',e=>{
  if(!enabled()||fingers.active||presses.size)return;
  const order=keyOrder(e,state);
  if(!order)return;
  e.preventDefault();
  if(!state.busy)canvas.focus({preventScroll:true});
  command(...order);
 });
 view.addEventListener('blur',stop);
 view.addEventListener('resize',stop);
 doc.addEventListener('visibilitychange',stop);
 return stop;
}
