import {icon} from '../shrine/icons.mjs';
import {campaign3} from '../v3/routes.mjs';
import {toolLayout,viewTools} from '../v3/command/field.mjs';

const moves=[
 ['in','Zoom in','in','+'],['out','Zoom out','out','-'],['focus','Focus','focus','F','Focus on hero or target'],
 ['rotate-left','Rotate left','rotate-left','Q'],['rotate-right','Rotate right','rotate-right','E'],['reset','Full view','overview','Home']
];
const lens='<svg class="sigil" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 16Q16-4 30 16 16 36 2 16Z" fill="#101927" stroke="currentColor" stroke-width="2"/>'+
 '<circle cx="16" cy="16" r="6.5" fill="#226b69" stroke="#ffcf72" stroke-width="1.8"/><path d="M16 1 18 3 16 6 14 3ZM16 26 18 29 16 31 14 29Z" fill="currentColor"/>'+
 '<path d="M16 10 17 15 22 16 17 17 16 22 15 17 10 16 15 15Z" fill="#fff3bb"/></svg>';
const button=(id,label,mark,key,title=label)=>
 '<button type="button" data-do="'+id+'" title="'+title+'" aria-label="'+title+'" aria-keyshortcuts="'+key+'">'+icon(mark)+label+'</button>';

export function phoneBar(finished=false){
 return '<button type="button" data-do="camera" aria-expanded="false" aria-controls="camera-tray">'+lens+'Camera</button>'+
  '<div id="camera-tray" role="group" aria-label="Camera controls" hidden>'+moves.map(args=>button(...args)).join('')+'</div>'+
  button('forecast','Threats','enemy','T','Threats · Enemy plans and tide')+button('list','Tiles','tiles','L','Tiles · Choose by square')+
  (finished?'':button('auto','Auto','play','Shift+A','Auto battle'));
}

// The flyout has no scrim. A press on a square closes it without consuming
// the first pointer of a tap, drag or two-finger gesture.
export function phoneCommands(tools,edition='2'){
 const doc=tools.ownerDocument,third=campaign3();
 const lensHost=third?doc.createElement('span'):null;
 if(lensHost){lensHost.id='v3-lens';tools.append(lensHost)}
 let phone=third,desktop='',finished=false,opened=null,painted=false;
 function outside(event){
  if(!opened?.contains(event.target)&&!event.target.closest?.('[data-do="camera"]'))close();
 }
 function escape(event){
  if(event.key!=='Escape'||event.defaultPrevented)return;
  event.preventDefault();
  close();
  tools.querySelector('[data-do="camera"]').focus({preventScroll:true});
 }
 function close(){
  if(!opened)return;
  doc.removeEventListener('pointerdown',outside,true);
  doc.removeEventListener('keydown',escape,true);
  tools.querySelector('[data-do="camera"]').setAttribute('aria-expanded','false');
  opened.hidden=true;opened=null;
 }
 function command(id){
  if(!phone)return false;
  if(id!=='camera'){
   if(opened&&!moves.some(([action])=>action===id))close();
   return false;
  }
  if(opened)close();
  else{
   opened=tools.querySelector('#camera-tray');
   opened.hidden=false;
   tools.querySelector('[data-do="camera"]').setAttribute('aria-expanded','true');
   doc.addEventListener('pointerdown',outside,{capture:true,passive:true});
   doc.addEventListener('keydown',escape,true);
  }
  return true;
 }
 function render(markup,done=false){
  close();
  if(third){
   // Keep the lens, its listeners and the current focus through every order.
   if(painted&&finished===!!done)return;
   finished=!!done;painted=true;
   tools.dataset.v3Tools='side';
   tools.innerHTML=viewTools(moves.map(([key,label,mark,...rest])=>[key,label,icon(mark),...rest]),finished);
   tools.append(lensHost);
   return;
  }
  desktop=markup;finished=!!done;
  tools.innerHTML=phone?phoneBar(finished):desktop;
 }
 function layout(w,h,header,stack){
  if(third){
   const {type,unit,y}=toolLayout(w,h,header,stack);
   tools.dataset.v3Tools=type;
   tools.style.setProperty('--v3-tool-h',unit+'px');
   tools.style.setProperty('--v3-tools-y',y+'px');
   const play=tools.closest('#play');
   const sky=Math.ceil(header.bottom)+(type==='row'?unit+10:5);
   play?.style.setProperty('--v3-sky',sky+'px');
   play?.style.setProperty('--v3-above',Math.max(84,Math.floor(stack.top-sky-10))+'px');
   // A narrow field puts the instruments in a row. Its order sheet can
   // use that row's space while the instruments are hidden.
   play?.style.setProperty('--v3-sheet',Math.max(84,Math.floor(stack.top-header.bottom-14))+'px');
   return;
  }
  if(edition!=='2')return;
  const small=w<=665||w<=980&&h<=510;
  if(small!==phone){
   phone=small;
   render(desktop,finished);
   if(!small){delete tools.dataset.phone;delete tools.dataset.compact}
  }
  if(!small)return;
  const side=h<=510&&w>=455||w>535;
  const top=Math.ceil(header.bottom+4);
  const available=Math.floor(stack.top-top-5);
  const height=side?Math.min(184,available):Math.min(41,Math.max(36,w/10));
  tools.dataset.phone=side?'side':'row';
  if(side&&height<150)tools.dataset.compact='';
  else delete tools.dataset.compact;
  tools.style.setProperty('--pc-y',(side?top+Math.floor((available-height)/2):top)+'px');
  tools.style.setProperty('--pc-h',height+'px');
 }
 return {command,render,layout};
}
