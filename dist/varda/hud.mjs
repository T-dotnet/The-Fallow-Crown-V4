import {impactLabel} from '../v5/reactions.mjs';
import {dialogueButton} from '../v5/dialogue.mjs';
import {divider,gildedSun,metal,pennant} from '../shrine/battle-ornaments.mjs';
import {commandMetal,invokeCommand} from '../v2/command-art.mjs';
import {phoneCommands} from '../v2/phone-command.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {previewInset} from '../v4/ui/orders.mjs';
import {header,focusAfterDraw} from '../v3/command/field.mjs';
import {condition} from '../v3/command/weather.mjs';
import {esc,glyph,life,portrait} from './hud-art.mjs';
import {find,hasHide,initiative,clock,orders,parts,present,surface} from './hud-orders.mjs';
import {fieldArt} from './plunder.mjs';
import {page,tactic,serviceLink} from './hud-pages.mjs';

const mini=(id,title,word='')=>'<button data-do="'+id+'" title="'+title+'" aria-label="'+title+'">'+glyph(id)+word+'</button>';
const camera=mini('in','Zoom in')+mini('out','Zoom out')+mini('rotate-left','Turn left (Q)')+mini('rotate-right','Turn right (E)')+
 mini('reset','Full field')+mini('focus','Find target')+mini('list','Choose by square (L)')+mini('auto','Auto battle','Auto');
const level=['Low water','Rising tide','High water'];
// Prepare once per order. Camera pans and attack animations only read
// these strings, never run a combat preview.
export function warnings(s,board){
 const orders=s.intents.map(i=>tactic(s,i,board)).filter(Boolean);
 const units={},sites={};
 for(const {i,at,tip} of orders){
  units[i.actor]=tip;
  for(const p of new Set([...i.tiles,at].filter(Boolean)))sites[p]=parts([sites[p],tip]);
  for(const u of s.units)if(u.side!=='enemy'&&present(u)&&i.tiles.includes(u.at))units[u.id]=parts([units[u.id],tip]);
 }
 return {orders,units,sites};
}

function advise(vm,notes,top,dock){
 if(!notes.orders.length)return '';
 for(const button of top.querySelectorAll('button[data-key]')){
  const tip=notes.units[button.dataset.key];
  if(tip){
   button.title=parts([button.title,tip]);
   button.setAttribute('aria-label',parts([button.getAttribute('aria-label'),tip]));
  }
 }
 if(vm.pending||vm.message||vm.auto||!['','move','strike'].includes(vm.mode))return '';
 const s=vm.state,hero=find(s,s.active);
 const order=notes.orders.find(({i})=>i.tiles.includes(hero?.at));
 const advice=dock.querySelector('.advice > span');
 if(!order||!advice)return '';
 const {i,counter,tip}=order;
 const text=parts(['Inspect '+find(s,i.actor).name,tip]);
 advice.insertAdjacentHTML('beforebegin','<button data-do="details" data-key="'+esc(i.actor)+'" title="'+esc(text)+
  '" aria-label="'+esc(text)+'">'+glyph('enemy')+esc(i.label)+'</button>');
 advice.replaceWith(counter);
 return tip;
}

function classicWatch(s){
 const enemies=s.units.filter(u=>u.side==='enemy'&&present(u));
 const foes=enemies.map(u=>'<button data-do="details" data-key="'+esc(u.id)+'" aria-label="Inspect '+esc(u.name)+
  '" title="'+esc(parts([u.name,u.at,u.hp+' HP']))+'">'+portrait(u)+life(u)+'</button>').join('');
 return '<div class="classic-watch">'+initiative(s)+(foes?divider+foes:'')+'</div>';
}
function heading(vm,ctx,rules,board){
 const s=vm.state;
 if(campaign3())return header({s,board,wet:rules.wet,target:vm.pending&&vm.target,title:ctx.chapter.title,act:'III',objective:rules.objective(s).replace(/ · Round \d+\/\d+$/,''),
  level:level[s.tide],links:{atlas:serviceLink(ctx,s,'atlas'),village:serviceLink(ctx,s,'town'),jobs:serviceLink(ctx,s,'jobs')},
  picture:portrait,choose:u=>u.hp&&!(u.acted&&u.moved)?'select':'details',jp:vm.earned&&!s.result?'+'+vm.earned+' JP':''});
 const link=(screen,mark,text)=>'<a href="'+esc(serviceLink(ctx,s,screen))+'">'+glyph(mark)+text+'</a>';
 const jp=vm.earned&&!s.result?' · +'+vm.earned+' JP':'';
 return '<div class="chapter"><a class="atlas-mark" href="'+esc(serviceLink(ctx,s,'atlas'))+'" aria-label="Open Act III map" title="Open Act III map">'+pennant+'</a>'+
  '<div><h1>'+esc(ctx.chapter.title)+'</h1><p>'+esc(rules.objective(s).replace(/ · Round \d+\/\d+$/,''))+'</p><nav aria-label="Campaign">'+
  link('town','home','Town')+link('jobs','jobs','Jobs'+jp)+link('atlas','quill','Atlas')+'</nav></div></div>'+
  (s.timeline?initiative(s):classicWatch(s))+'<div class="round"><button data-do="forecast" title="Round forecast (T)" aria-label="Forecast · '+clock(s)+'">'+
  (s.timeline?'':gildedSun)+'<strong>'+clock(s)+'</strong><small>'+level[s.tide]+'</small></button>'+mini('menu','Battle menu')+'</div>';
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
 let legal=[],sites=[],goal='',attacks=[],hide,canSkin=false,notes;
 function prepare(vm,warnings){
  notes=warnings;
  const {state:s,mode}=vm;
  legal=s.result||!mode||mode==='arts'||mode==='bag'?[]:rules.targets(s,mode);
  sites=s.result?[]:[...new Set([...rules.objectiveTiles(s),...s.broken])];
  goal=s.result?'':rules.actionLabel(s);
  attacks=s.result?[]:rules.targets(s,'strike');
  hide=s.result?null:s.units.find(hasHide);
  canSkin=!!hide&&rules.targets(s,'skin').includes(hide.at);
 }
 function mark(id,type,at,origin,label,html,point,action='tile',key=at){
  if(!point)return;
  let el=pool.get(id);
  if(!el){el=document.createElement(at?'button':'span');root.append(el);pool.set(id,el)}
  el.hidden=false;
  el.className=type;
  if(el.title!==label||at&&(el.dataset.key!==key||el.dataset.do!==action)){
   el.title=label;el.innerHTML=html;
   if(at){el.dataset.do=action;el.dataset.key=key;el.setAttribute('aria-label',label)}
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
    const text=impactLabel(s,clip.event,h)||impact(h);
    if(!text||!board.cell(h.at))continue;
    const point=project(h.at,1+t);
    mark('hit-'+h.id,'impact','',point,text,esc(text),point);
   }
   return;
  }
  if(s.result||!box)return;
  const taken=[],avoid=legal.map(id=>project(id,.04));
  const counters=world.art.counters;
  if(counters)taken.push(...counters.values());
  const halo=world.art.illumination?.haloBounds(world.art.project);
  if(halo)taken.push(halo);
  const cue=vm.target||vm.cursor;
  const moving=vm.mode==='move'||vm.mode==='jump';
  const compact=box.small;
  if(fieldArt(vm.mode)){
   // Address the fallen beast by identity. A hero can stand on the very
   // same tile and must never be shown as the target of Take hide.
   for(const at of legal){
    const skin=vm.mode==='skin';
    const u=skin?hide:s.units.find(v=>present(v)&&v.side==='enemy'&&v.at===at);
    if(!u)continue;
    const origin=project(at,skin ? .12 : elevation(u));
    const point=labelPoint([origin[0],origin[1]+(skin?21:-19)],box,92,38,taken,avoid);
    const order=skin?'Take hide':vm.mode==='steal'?'Steal':'Break shield';
    const label=parts([order,u.name,at]);
    mark('pluck-'+u.id,'pluck '+(at===cue?'aimed':''),at,origin,label,
     glyph(vm.mode)+esc(skin?'Hide · '+at:at),point);
   }
   return;
  }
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
   const disc=counters?.get(u.id);
   const origin=disc?[disc[0],disc[1]-disc[3]-3]:project(u.at,elevation(u));
   const candidate=[origin[0],origin[1]-(compact?8:12)];
   const point=labelPoint(candidate,box,compact?30:40,compact?16:24,taken,avoid);
   if(!point)continue;
   const hit=legal.includes(u.at)||(vm.mode!=='relay'&&u.side==='enemy'&&attacks.includes(u.at));
   const cut=s.intents.some(i=>i.actor===u.id&&i.interrupted);
   const state=parts([u.yielded&&'Yielded',cut&&'Interrupted',condition(s,board,u,rules.wet),u.ward&&'Warded',u.guard&&'Guarding',
    u.poison&&'Poisoned',u.light&&'Lantern',u.id===s.carrier&&'Carrying the packet']);
   const inspect=notes.units[u.id]&&u.side==='enemy'&&!vm.pending&&!hit&&(!vm.mode||vm.mode==='move');
   const label=parts([(inspect?'Inspect ':'')+u.name,u.hp+' / '+u.max+' HP',u.at,state,notes.units[u.id]]);
   const icon=u.poison?'leaf':u.ward||u.guard?'guard':u.id===s.carrier?'quill':u.light?'lantern':'';
   const badge=u.yielded?'✓':cut?'×':(icon?glyph(icon):'')+u.hp;
   mark('unit-'+u.id,'unit '+u.side+(chosen?' chosen':'')+(hit?' targetable':''),u.at,origin,label,
    '<span>'+badge+'</span>'+life(u),point,inspect?'details':'tile',inspect?u.id:u.at);
  }
  if(hide&&!vm.pending&&(!vm.mode||vm.mode==='move'||vm.mode==='strike')){
   const at=hide.at,origin=project(at,.1);
   const point=labelPoint([origin[0],origin[1]+21],box,54,28,taken,avoid);
   const hint=canSkin?'Take hide · Preview':'Beast hide · Inspect '+hide.name;
   mark('hide','pelt'+(canSkin?' ready':''),at,origin,parts([hint,at]),glyph('skin')+esc(at),
    point,canSkin?'skin':'details',canSkin?at:hide.id);
  }
  const points=sites.slice();
  if(cue&&legal.includes(cue)&&!points.includes(cue)&&!s.units.some(u=>present(u)&&u.at===cue))points.unshift(cue);
  for(const at of points){
   if(!board.cell(at))continue;
   const broken=s.broken.includes(at),kind=broken?'repair':sites.includes(at)?'beacon':'';
   const label=parts([at,broken?'Broken span':kind?board.cell(at).name||goal:surface(s,at,board,rules),notes.sites[at]]);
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
 let lastCursor='',zones={},notes;
 play.insertAdjacentHTML('beforebegin',metal+commandMetal);
 play.insertAdjacentHTML('beforeend','<button hidden class="stop" data-do="stop-auto" aria-keyshortcuts="Escape Shift+A" title="Stop auto battle (Esc)">'+glyph('pause')+'Stop auto</button>');
 const stop=play.querySelector('.stop');
 const phone=phoneCommands(tools,ctx.edition);
 phone.render(camera);
 let box=null;
 const actions=e=>{
  const button=e.target.closest('button[data-do]');
  invokeCommand(button,paper,button?.dataset.sky?()=>send('forecast','weather'):send);
 };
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
  const focus=campaign3()?focusAfterDraw(document):null;
  play.classList.toggle('alternating',!!vm.state.timeline);
  play.classList.toggle('finished',!!vm.state.result);
  auto(vm.auto&&!vm.state.result);
  top.innerHTML=heading(vm,ctx,rules,board);
  const view=orders(vm,board,rules);
  dock.innerHTML=view.html;
  notes=warnings(vm.state,board);
  $('#voice').textContent=parts([view.notice,advise(vm,notes,top,dock)]);
  field.prepare(vm,notes);
  zones=rules.danger(vm.state);lastCursor=null;
  focus?.();
 }
 function overlay(key,vm,who){
  paper.dataset.page=key;
  paper.innerHTML=page(key,vm,ctx,board,rules,who,document.documentElement.clientHeight<=510);
  if(key==='menu')dialogueButton(paper.querySelector('[data-do="details"]'),ctx.chapter,board);
  paper.setAttribute('aria-labelledby','page-title');
  if(!paper.open)paper.showModal();
  const focus=paper.querySelector('[data-primary],[aria-pressed=true]')||paper.querySelector('button');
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
  const bar=stack.getBoundingClientRect();
  phone.layout(w,h,header,bar);
  const nav=tools.getBoundingClientRect();
  const short=h<=510,small=w<680||short;
  const margin=short?39:small?55:65;
  const inset={top:Math.ceil(header.bottom+5),left:Math.ceil(header.left),
   right:Math.ceil(w-header.right),bottom:Math.ceil(h-bar.top+(isV4()?previewInset(w,h,margin):margin))};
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
  const risks=(zones[at]||[]).filter(i=>!notes.units[i.actor]).map(i=>i.label);
  for(const {i,at:device,title,counter} of notes.orders){
   if(at===device||u?.id===i.actor||i.tiles.includes(at))risks.push(parts([title,counter]));
  }
  tile.textContent=parts([at,u&&u.name,u&&u.hp+' HP',condition(s,board,u,rules.wet),vm.mode==='hour'&&u?.echo&&'Return to '+u.echo,surface(s,at,board,rules),...risks]);
 }
 return {render,busy,bounds,paper,overlay,auto,place,phoneCommand:phone.command};
}
