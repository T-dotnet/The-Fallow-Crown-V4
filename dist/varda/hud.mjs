import {metal} from '../shrine/battle-ornaments.mjs';
import {standard,esc,glyph,life} from './hud-art.mjs';
import {find,initiative,clock,orders,parts,present,surface} from './hud-orders.mjs';
import {page} from './hud-pages.mjs';

const mini=(id,title,word='')=>'<button data-do="'+id+'" title="'+title+'" aria-label="'+title+'">'+glyph(id)+word+'</button>';
const camera=mini('in','Zoom in')+mini('out','Zoom out')+mini('rotate-left','Turn left (Q)')+mini('rotate-right','Turn right (E)')+
 mini('reset','Full field')+mini('focus','Find target')+mini('list','Choose by square (L)')+mini('auto','Auto battle','Auto');
const level=['Low water','Rising tide','High water'];
function heading(vm,ctx,rules){
 const s=vm.state;
 const link=(screen,mark,text)=>'<a href="'+esc(ctx.link(screen))+'">'+glyph(mark)+text+'</a>';
 const jp=vm.earned&&!s.result?' · +'+vm.earned+' JP':'';
 return '<div class="chapter"><button data-do="guide" aria-label="How to play">'+standard+'</button>'+
  '<div><h1>'+esc(ctx.chapter.title)+'</h1><p>'+esc(rules.objective(s).replace(/ · Round \d+\/\d+$/,''))+'</p><nav aria-label="Campaign">'+
  link('town','home','Town')+link('jobs','jobs','Jobs'+jp)+link('atlas','quill','Atlas')+'</nav></div></div>'+
  initiative(s)+'<div class="round"><button data-do="forecast" title="Round forecast (T)" aria-label="Forecast · '+clock(s)+'">'+
  '<strong>'+clock(s)+'</strong><small>'+level[s.tide]+'</small></button>'+mini('menu','Battle menu')+'</div>';
}

const offsets=[[0,0],[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1],[0,-2],[0,2],[2,0],[-2,0],[0,-3],[0,3]];
// Place labels in CSS pixels so a zoom or rotation cannot make their hit
// areas overlap. A leader joins displaced labels to their actual anchors.
export function labelPoint(anchor,box,w,h,taken,avoid){
 const [x,y]=anchor,half=w/2,high=h/2;
 if(!box||x<box.left-12||x>box.right+12||y<box.top-12||y>box.bottom+12||
  box.right-box.left<w||box.bottom-box.top<h)return;
 let best,score=Infinity;
 for(const [dx,dy] of offsets){
  const a=Math.max(box.left+half,Math.min(box.right-half,x+dx*(w+3)));
  const b=Math.max(box.top+high,Math.min(box.bottom-high,y+dy*(h+2)));
  if(taken.some(([u,v,r,t])=>Math.abs(a-u)<half+r+2&&Math.abs(b-v)<high+t+1))continue;
  const distance=Math.hypot(a-x,b-y);
  const cost=distance+(avoid.some(([u,v])=>Math.abs(a-u)<half+4&&Math.abs(b-v)<high+4)?45:0);
  if(cost<score){score=cost;best=[a,b]}
  if(!cost)break;
 }
 if(best)taken.push([...best,half,high]);
 return best;
}

const impact=h=>h.dodged?'Dodge':h.warded?'Ward':h.heal?'+'+h.heal:h.damage?'−'+h.damage:
 h.focus?(h.focus>0?'+':'')+h.focus+' Focus':h.sealed?'Sealed':'';
const elevation=u=>u.id==='boss'?2.35:u.id==='thorn'?1.08:u.side==='neutral'?1.26:1.46;
function markers(root,board,rules){
 const pool=new Map();
 let legal=[],sites=[],goal='',attacks=[];
 function prepare(vm){
  const {state:s,mode}=vm;
  legal=s.result||!mode||mode==='arts'||mode==='bag'?[]:rules.targets(s,mode);
  sites=s.result?[]:[...new Set([...rules.objectiveTiles(s),...s.broken])];
  goal=s.result?'':rules.actionLabel(s);
  attacks=s.result?[]:rules.targets(s,'strike');
 }
 function mark(id,type,at,origin,label,html,point){
  if(!point)return;
  let el=pool.get(id);
  if(!el){el=document.createElement(at?'button':'span');root.append(el);pool.set(id,el)}
  el.hidden=false;
  el.className=type;
  if(el.title!==label||el.dataset.key!==at){
   el.title=label;el.innerHTML=html;
   if(at){el.dataset.do='tile';el.dataset.key=at;el.setAttribute('aria-label',label)}
  }
  const [x,y]=point,dx=origin[0]-x,dy=origin[1]-y;
  el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
  el.style.setProperty('--length',Math.hypot(dx,dy)+'px');
  el.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad');
 }
 function place(vm,world,s,clip,box){
  for(const el of pool.values())el.hidden=true;
  if(vm.clean)return;
  const project=(id,height=0)=>{
   const c=board.cell(id);
   return world.art.project([c.x,c.y+height,c.z]);
  };
  if(clip){
   const t=clip.progress;
   if(t>.37&&t<.98)for(const h of clip.event.hits||[]){
    const text=impact(h);
    if(!text||!board.cell(h.at))continue;
    const point=project(h.at,1+t);
    mark('hit-'+h.id,'impact','',point,text,esc(text),point);
   }
   return;
  }
  if(s.result||!box)return;
  const taken=[],avoid=legal.map(id=>project(id,.04));
  const cue=vm.target||vm.cursor;
  const moving=vm.mode==='move'||vm.mode==='jump';
  const compact=box.small;
  if(vm.mode==='hour'){
   // Prioritize return squares over ordinary plates. The quill still
   // offers the complete target list in a crowded or zoomed view.
   for(const at of legal){
    const u=s.units.find(v=>present(v)&&v.at===at);
    const origin=project(at,elevation(u));
    const point=labelPoint([origin[0],origin[1]-17],box,87,36,taken,avoid);
    const path=at+' → '+u.echo;
    const stop=s.intents.some(i=>i.actor===u.id&&!i.interrupted);
    const label=parts(['Turn the Hour',u.name,path,stop&&'Cancel attack']);
    mark('hour-'+u.id,'echo '+u.side+(at===cue?' aimed':''),at,origin,label,
     glyph('hour')+esc(path),point);
   }
   return;
  }
  for(const u of s.units){
   if(!present(u))continue;
   const chosen=u.id===s.active;
   if(chosen&&moving&&cue&&legal.includes(cue))continue;
   const origin=project(u.at,elevation(u));
   const candidate=[origin[0],origin[1]-(compact?8:12)];
   const point=labelPoint(candidate,box,compact?30:40,compact?16:24,taken,avoid);
   if(!point)continue;
   const hit=legal.includes(u.at)||(vm.mode!=='relay'&&u.side==='enemy'&&attacks.includes(u.at));
   const cut=s.intents.some(i=>i.actor===u.id&&i.interrupted);
   const state=parts([u.yielded&&'Yielded',cut&&'Interrupted',u.ward&&'Warded',u.guard&&'Guarding',
    u.poison&&'Poisoned',u.light&&'Lantern',u.id===s.carrier&&'Carrying the packet']);
   const label=parts([u.name,u.hp+' / '+u.max+' HP',u.at,state]);
   const icon=u.poison?'leaf':u.ward||u.guard?'guard':u.id===s.carrier?'quill':u.light?'lantern':'';
   const badge=u.yielded?'✓':cut?'×':(icon?glyph(icon):'')+u.hp;
   mark('unit-'+u.id,'unit '+u.side+(chosen?' chosen':'')+(hit?' targetable':''),u.at,origin,label,
    '<span>'+badge+'</span>'+life(u),point);
  }
  const points=sites.slice();
  if(cue&&legal.includes(cue)&&!points.includes(cue)&&!s.units.some(u=>present(u)&&u.at===cue))points.unshift(cue);
  for(const at of points){
   if(!board.cell(at))continue;
   const broken=s.broken.includes(at),kind=broken?'repair':sites.includes(at)?'beacon':'';
   const label=parts([at,broken?'Broken span':kind?board.cell(at).name||goal:surface(s,at,board,rules)]);
   const origin=project(at,.08),candidate=[origin[0],origin[1]+(kind?20:-19)];
   const point=labelPoint(candidate,box,kind?46:33,22,taken,avoid);
   mark('site-'+at,'site'+(cue===at?' aimed':''),at,origin,label,(kind?glyph(kind):'')+esc(at),point);
  }
 }
 return {place,prepare};
}

export function createHud(send,ctx,board,rules){
 const $=q=>document.querySelector(q);
 const play=$('#play'),paper=$('#paper'),top=$('#top'),dock=$('#dock'),tools=$('#tools'),beats=$('#beats');
 const field=markers($('#marks'),board,rules),tile=$('#inspect-tile');
 let lastCursor='',zones={};
 play.insertAdjacentHTML('beforebegin',metal);
 play.insertAdjacentHTML('beforeend','<button hidden class="stop" data-do="stop-auto" aria-keyshortcuts="Escape Shift+A" title="Stop auto battle (Esc)">'+glyph('pause')+'Stop auto</button>');
 const stop=play.querySelector('.stop');
 tools.innerHTML=camera;
 let box=null;
 function actions(e){
  const button=e.target.closest('button[data-do]');
  if(!button||button.disabled)return;
  const {do:id,key}=button.dataset;
  if(paper.open&&id!=='details')paper.close();
  send(id,key);
 }
 play.addEventListener('click',actions);
 paper.addEventListener('click',e=>{
  if(e.target===paper){paper.close();send('close');return}
  actions(e);
 });
 function auto(enabled){
  stop.hidden=!enabled;
  play.classList.toggle('automatic',!!enabled);
 }
 function render(vm){
  play.classList.toggle('alternating',!!vm.state.timeline);
  play.classList.toggle('finished',!!vm.state.result);
  auto(vm.auto&&!vm.state.result);
  top.innerHTML=heading(vm,ctx,rules);
  const view=orders(vm,board,rules);
  dock.innerHTML=view.html;
  $('#voice').textContent=view.notice;
  field.prepare(vm);
  zones=rules.danger(vm.state);lastCursor=null;
 }
 function overlay(key,vm,who){
  paper.dataset.page=key;
  paper.innerHTML=page(key,vm,ctx,board,rules,who);
  paper.setAttribute('aria-labelledby','page-title');
  if(!paper.open)paper.showModal();
  const focus=paper.querySelector('[aria-pressed=true]')||paper.querySelector('button');
  focus?.focus({preventScroll:true});
  paper.scrollTop=0;
 }
 function busy(event){
  play.classList.toggle('performing',!!event);
  beats.innerHTML=event?'<span>'+esc(event.text)+'</span><button data-do="skip">Skip</button>':'';
 }
 function bounds(w,h){
  const stack=dock.querySelector('.stack');
  if(!stack||play.classList.contains('performing'))return null;
  const header=top.getBoundingClientRect();
  play.style.setProperty('--head',Math.ceil(header.bottom)+'px');
  const nav=tools.getBoundingClientRect(),bar=stack.getBoundingClientRect();
  const short=h<=510,small=w<680||short;
  const inset={top:Math.ceil(header.bottom+5),left:Math.ceil(header.left),
   right:Math.ceil(w-header.right),bottom:Math.ceil(h-bar.top+(short?39:small?55:65))};
  if(nav.width>nav.height)inset.top=Math.ceil(nav.bottom+4);
  else if(nav.width)inset.right=Math.ceil(w-nav.left+4);
  box={small,top:inset.top,left:inset.left,right:w-inset.right,bottom:Math.min(h-inset.bottom,dock.getBoundingClientRect().top-4)};
  return inset;
 }
 function place(vm,world,s,clip){
  field.place(vm,world,s,clip,box);
  if(!tile)return;
  const at=!s.result&&!vm.pending&&!clip&&!vm.clean&&board.cell(vm.cursor)?vm.cursor:'';
  if(at===lastCursor)return;
  lastCursor=at;tile.hidden=!at;
  if(!at)return;
  const u=s.units.find(v=>v.at===at&&present(v));
  const warnings=(zones[at]||[]).map(i=>i.label);
  tile.textContent=parts([at,u&&u.name,u&&u.hp+' HP',vm.mode==='hour'&&u?.echo&&'Return to '+u.echo,surface(s,at,board,rules),...warnings]);
 }
 return {render,busy,bounds,paper,overlay,auto,place};
}
