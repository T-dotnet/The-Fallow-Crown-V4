import {corners,paint} from './folios.mjs'
import {characterPanel} from './character.mjs'
import {formation} from './formation.mjs'
import {tint,colour,palettes,saveColour} from './skins.mjs'
import {company} from './campaign.mjs'
import {glyph} from '../../varda/hud-art.mjs'
import {job} from '../../varda/gear.mjs'
const campaign=company(new URLSearchParams(location.search)),{nav}=campaign
import {makePaint} from '../../shrine/lacquer.mjs'
import {createStage} from './model.mjs'
import {composition} from './theatre.mjs'
import {heroes,seconds} from '../../v2/show/rehearsal.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),params=new URLSearchParams(location.search)
const line=formation(campaign)
const ids=heroes.map(h=>h.id).filter(id=>id==='mara'||line.hired(id))
$('h1').insertAdjacentHTML('afterbegin',paint(8,50))
for(const selector of ['#wardrobe','#confirm','#character']){
 $(selector).insertAdjacentHTML('afterbegin',corners(62,1))
}
const back=$('#return-vestry')
back.innerHTML=glyph('left')+nav.title
back.href=nav.home
const tool=(key,name,mark)=>'<button data-view="'+key+'" aria-label="'+name+'" title="'+name+'">'+glyph(mark)+'</button>'
$('#views').innerHTML='<div class="tools cut">'+tool('left','Turn left · Q','replay')+tool('right','Turn right · E','replay')+tool('out','Zoom out · −','out')+tool('in','Zoom in · +','in')+tool('reset','Reset view · 0','reset')+'</div>'
$('#prev').innerHTML=glyph('left')
$('#next').innerHTML=glyph('right')
const inspectButton=$('#focus')
inspectButton.dataset.view='inspect'
inspectButton.onclick=()=>inspect()
$('#form').innerHTML=glyph('hire')+'Edit formation'
$('#bag').innerHTML=glyph('bag')+'Bag'
$('#forge').innerHTML=glyph('hammer')+'Gem forge'
$('#forge').hidden=nav.early
$('#skins').innerHTML=glyph('armor')+'Skin workshop'
const wardrobe=$('#wardrobe')
let swatch=0
const code=id=>heroes.find(h=>h.id===id)?.recruit||id
function applyColour(n){
 swatch=n
 if(stage)tint(stage.prepare(selected),n)
 $('#colour').textContent=palettes[n][0]
 $('#wear').disabled=colour(code(selected))===n
 for(const [i,btn] of [...$('.swatches').children].entries())btn.setAttribute('aria-pressed',n===i)
 schedule()
}
for(const [i,[name,hex]] of palettes.entries()){
 const b=document.createElement('button')
 b.title=name;b.textContent=name;b.setAttribute('aria-label',name);b.style.setProperty('--dye','#'+hex)
 b.onclick=()=>applyColour(i)
 $('.swatches').append(b)
}
function workshop(open){
 if(!open&&stage)tint(stage.prepare(selected),colour(code(selected)))
 wardrobe.hidden=!open
 document.body.classList.toggle('dyeing',open)
 solo=open
 zoom=1;pan=lift=0
 choose(selected)
 $('#skins').setAttribute('aria-pressed',open)
 $('#actions').hidden=true
 $('#wardrobe h2').textContent=$('#who').textContent
 applyColour(colour(code(selected)))
}
$('#skins').onclick=()=>workshop(wardrobe.hidden)
$('#cancel').onclick=()=>workshop(false)
$('#wear').onclick=()=>{
 if(!saveColour(code(selected),swatch)){$('#colour').textContent='Unable to save';return}
 applyColour(swatch);$('#colour').textContent+=' · Applied'
}

const plates=new Map(),dialog=$('#confirm')
let editing=false,solo=false,action='idle',started=0,lastMark=''
const hero=id=>heroes.find(h=>h.id===id)
function status(h){
 if(h.id==='mara')return 'Captain'
 const pos=line.party.indexOf(h.id)
 if(pos>=0)return 'In party · Place '+(pos+1)
 return 'Reserve'
}
function confirm(title,body,label,apply){
 dialog.querySelector('h2').textContent=title
 dialog.querySelector('p').textContent=body
 dialog.querySelector('[value=accept]').textContent=label
 dialog.returnValue=''
 dialog.onclose=()=>{if(dialog.returnValue==='accept')apply()}
 dialog.showModal()
}
// The panel and the selected reserve use the same party transaction.
function addToParty(id){
 if(!line.hired(id)||line.party.includes(id)||editing)return
 const name=hero(id).name,full=line.party.length===2
 const seats=document.createElement('div')
 seats.className='replace-options'
 const commit=i=>{
  line.seat(id,i)
  const ok=line.save()
  if(!ok)line.reset()
  choose(id)
  if(solo)panel.querySelector('.feedback').textContent=ok?'Formation saved':'Could not save party'
  $('#state').textContent=ok?'In party · Place '+(i+1):'Could not save party'
 }
 if(!full){
  confirm('Add '+name+' to the party?','Place '+(line.party.length+1)+' is open. The new formation applies to your next battle.','Add to party',()=>commit(line.party.length))
  return
 }
 dialog.querySelector('h2').textContent='Add '+name+' to the party'
 dialog.querySelector('p').textContent=nav.early?'Choose who goes into reserve.':'Choose who goes into reserve. Gems stay with each place.'
 for(const [i,out] of line.party.entries()){
  const b=document.createElement('button')
  b.type='button'
  b.dataset.replace=out
  b.innerHTML='<img alt="" src="/v4/art/cards/'+code(out)+'.webp"><span><small>Place '+(i+1)+'</small>Replace '+hero(out).name+'</span>'
  b.onclick=()=>dialog.close(String(i))
  seats.append(b)
 }
 const accept=dialog.querySelector('[value=accept]')
 accept.hidden=true
 dialog.querySelector('form').before(seats)
 dialog.returnValue=''
 dialog.onclose=()=>{
  seats.remove()
  accept.hidden=false
  if(['0','1'].includes(dialog.returnValue))commit(Number(dialog.returnValue))
 }
 dialog.showModal()
}
function editMode(on){
 if(solo){
  if(!wardrobe.hidden)workshop(false)
  else if(history.state?.detail){afterClose=()=>editMode(on);history.back();return}
  else inspect()
 }
 editing=on
 line.reset()
 document.body.classList.toggle('editing',on)
 $('#form').setAttribute('aria-pressed',on)
 $('#form').hidden=on
 $('#shelf-title').textContent=on?'Edit formation':'Battle party'
 $('#menus').hidden=$('#focus').hidden=on
 $('#edit').hidden=!on
 $('#skins').hidden=on
 $('#bag').hidden=on;$('#forge').hidden=on||nav.early
 $('#portrait').disabled=on
 zoom=1;pan=lift=0
 choose(selected)
}
function exitEdit(){
 if(line.changed)return confirm('Discard formation?','Your saved battle party will be restored.','Discard',()=>editMode(false))
 editMode(false)
}
$('#form').onclick=()=>editing?exitEdit():editMode(true)
back.addEventListener('click',e=>{
 if(solo){e.preventDefault();inspect();return}
 if(!editing)return
 e.preventDefault()
 exitEdit()
})
function moveTo(id,index){
 line.seat(id,index)
 choose(id)
}
function moves(){
 const party=line.party,box=$('#moves')
 const add=(text,fn,disabled=false,primary=false)=>{
  const b=document.createElement('button')
  b.className=primary?'cut primary':'cut'
  b.textContent=text;b.disabled=disabled;b.onclick=fn
  box.append(b)
 }
 box.replaceChildren()
 const active=party.includes(selected)
 const reserve=selected!=='mara'&&!active&&line.hired(selected)
 $('#hint').textContent=reserve?'Select a place above or use the buttons below.':line.changed?'Review your changes, then save.':ids.length>party.length+1?'Select a reserve, then choose who to replace.':'Select a companion to move them to reserve.'
 if(reserve){
  for(let i=0;i<2&&i<=party.length;i++){
   const id=party[i]
   add(id?'Replace '+hero(id).name:'Add to party',()=>moveTo(selected,i))
  }
 }else if(active){
  add('To reserve',()=>{line.bench(selected);choose(selected)})
 }
 if(party.length===2&&!reserve)add('Swap places',()=>moveTo(party[0],1))
 if(campaign.camp&&!line.changed)add('Supports',()=>location.assign(nav.menu(selected,'supports')))
 if(line.changed)add('Reset',()=>editMode(true))
 add('Save formation',()=>{
  if(!line.save())return $('#hint').textContent='Could not save. Reload to check the party.'
  editMode(false)
  $('#state').textContent='Formation saved'
 },!line.changed,true)
}
function selectFigure(id){
 const i=id.startsWith('open')?line.party.length:line.party.indexOf(id)
 if(editing&&i>=0&&line.hired(selected)&&!line.party.includes(selected))return moveTo(selected,i)
 if(id.startsWith('open')){
  if(!editing)editMode(true)
  $('#hint').textContent='Choose a reserve below to fill this place.'
  return
 }
 if(id!==selected)choose(id)
 if(editing||solo)return
 inspect()
}
for(const id of [...ids,'open1','open2']){
 const b=document.createElement('button')
 b.className='plate';b.hidden=true;b.dataset.id=id
 b.onclick=()=>selectFigure(id)
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&hero(id))setHover(id)}
 b.onpointerleave=()=>setHover('')
 $('#names').append(b)
 plates.set(id,b)
}
function labelFigures(){
 for(const [id,b] of plates){
  const h=hero(id),pos=line.party.indexOf(id)
  const label=!h?'Open place':status(h)
  b.innerHTML=!h?'+ Open':(id==='mara'?glyph('crown'):pos>=0?'<i></i>':'')+h.name+'<small>'+(id==='mara'?'Captain':pos>=0?'Place '+(pos+1):'Reserve')+'</small>'
  b.title=label
  b.setAttribute('aria-label',h?h.fullName+' · '+label:label)
  b.setAttribute('aria-pressed',id===selected)
  b.classList.toggle('deployed',pos>=0||id==='mara')
  b.classList.toggle('vacant',!h)
  b.classList.toggle('target',editing&&(!h||pos>=0)&&line.hired(selected)&&!line.party.includes(selected))
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
let selected=ids.includes(params.get('pick'))?params.get('pick'):'mara'
let previewProfile=null
let width,height,art,stage,hover='',frame,stations=[],zoom=1,pan=0,lift=0,raf=0,last=0,drag=null,pinch=null
const turns={},points=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const panel=$('#character')
const sheet=characterPanel(panel,campaign,{
 close:()=>inspect(),confirm,play,
 preview:profile=>{
  if(previewProfile===profile)return
  previewProfile=profile
  if(stage){
   stage.refit()
   tint(stage.prepare('mara'),colour('mara'))
   schedule()
  }
 },
 refresh:()=>{
  stage?.refit()
  if(stage)tint(stage.prepare('mara'),colour('mara'))
  choose(selected)
 },
 formation:active=>active?editMode(true):addToParty(selected)
})
const [previous,following]=panel.querySelectorAll('.step-person')
previous.onclick=()=>cycle(-1)
following.onclick=()=>cycle(1)
let initial=location.hash.slice(1)
function choose(id){
 if(id!==selected||!solo)sheet.clearPreview()
 if(stage&&!wardrobe.hidden)tint(stage.prepare(selected),colour(code(selected)))
 action='idle';setHover('');selected=id
 const at=new URL(location.href)
 at.searchParams.set('pick',id)
 if(!solo||!wardrobe.hidden)at.hash=''
 history.replaceState(history.state,'',at)
 const c=heroes.find(h=>h.id===id)
 $('#who').textContent=id==='mara'?'Mara Venn':c.fullName
 $('#role').textContent=id==='mara'?job(campaign.profile.job).name:c.role
 $('#portrait img').src='/v4/art/cards/'+(c.recruit||id)+'.webp'
 $('#state').textContent=status(c)
 const active=id==='mara'||line.party.includes(id)
 panel.hidden=!solo||!wardrobe.hidden
 document.body.classList.toggle('inspecting',!panel.hidden)
 $('#shelf-title').hidden=solo
 $('#shelf-title').textContent=editing?'Edit formation':'Battle party'
 $('#menus').replaceChildren()
 if(!panel.hidden){
  sheet.show(c,active,initial)
  initial=''
 }else if(!editing&&!solo){
  const note=document.createElement('span')
  note.textContent='Select a figure to view their settings.'
  $('#menus').append(note)
  if(!active){
   const b=document.createElement('button')
   b.className='cut'
   b.textContent='Add to party'
   b.onclick=()=>addToParty(id)
   $('#menus').append(b)
  }
 }
 if(editing)moves()
 $('#forge').href=nav.menu(id,'merge')
 $('#bag').href=nav.menu(id,'bag')
 if(!wardrobe.hidden){
  $('#wardrobe h2').textContent=c.fullName
  applyColour(colour(code(id)))
 }
 labelFigures()
 if(width)stations=composition(true,width,height,line.party,ids).stations
 inspectButton.innerHTML=glyph(solo?'overview':'focus')+(solo?'All figures':'Inspect')
 inspectButton.setAttribute('aria-pressed',solo)
 $('#actions').hidden=!solo||!wardrobe.hidden
 $('#portrait').setAttribute('aria-label',solo?'Show all figures':'Inspect '+c.fullName)
 lastMark=''
 back.innerHTML=glyph('left')+(solo?'Company':editing?'Cancel':nav.title)
 if(zoom>1)magnify(zoom)
 schedule()
}
let afterClose
window.addEventListener('popstate',()=>{
 if(!wardrobe.hidden)workshop(false)
 const pick=new URL(location.href).searchParams.get('pick')
 solo=!!history.state?.detail
 initial=location.hash.slice(1)
 zoom=1;pan=lift=0
 choose(solo&&ids.includes(pick)?pick:selected)
 if(!solo){
  const next=afterClose
  afterClose=null
  next?.()
  requestAnimationFrame(()=>plates.get(selected)?.focus({preventScroll:true}))
 }
})
function inspect(){
 sheet.clearPreview()
 if(editing)return
 if(solo&&!wardrobe.hidden)return workshop(false)
 if(solo&&history.state?.detail)return history.back()
 solo=!solo
 if(solo){
  history.pushState({detail:true},'',location.href)
  initial=selected==='mara'?'jobs':'profile'
  turns[selected]=0
 }
 zoom=1;pan=lift=0
 choose(selected)
 if(solo)panel.querySelector('.close-panel').focus({preventScroll:true})
 else requestAnimationFrame(()=>plates.get(selected)?.focus({preventScroll:true}))
}
$('#portrait').onclick=inspect
let artID
$('#actions').onclick=e=>play(e.target.closest('button')?.dataset.action)
function play(key,id){
 if(!key||!solo)return
 artID=id
 setHover('');action=key;started=performance.now()
 zoom=1;pan=lift=0;schedule()
}
function resize(){
 width=canvas.clientWidth;height=canvas.clientHeight
 if(!width||!height)return
 stations=composition(true,width,height,line.party,ids).stations
 art.resize(width,height,1,'auto')
 render()
}
function render(){
 let t=.08
 if(action!=='idle'){
  t=(performance.now()-started)/(1000*seconds(selected,action,artID))
  if(t>=1){action='idle';t=.08}
  else schedule()
 }
 frame=stage.frame({width,height,party:line.party,roster:ids,hero:solo?selected:'all',selected,hover,action,artID,turns,zoom,pan,lift,t})
 art.draw({...frame,redraw:true})
 mark()
}
function coords(p){
 const [x,y]=art.project(p),[cx,cy]=art.project(frame.look)
 return [x*width/(2*cx),y*height/(2*cy)]
}
function mark(){
 const key=[width,height,solo,...frame.look,frame.span].join('/')
 if(key===lastMark)return
 lastMark=key
 for(const b of plates.values())b.hidden=true
 for(const {p,id} of stations){
  const b=plates.get(id),[x,y]=coords(p)
  b.style.maxWidth=Math.max(56,1.92*width/frame.span)+'px'
  const top=y+.345*width/frame.span
  b.hidden=solo||x<32||x>width-32||top<22||top>height-8
  if(b.hidden)continue
  b.style.left=x+'px'
  b.style.top=Math.min(top,height-19)+'px'
 }
}
function hit(e){
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 let closest='',distance=Infinity
 const scale=width/frame.span
 for(const {p,id} of solo?[{p:[0,1,0],id:selected}]:stations){
  const [cx,cy]=coords(p),dx=Math.abs(x-cx)/scale,dy=(cy-y)/scale
  const d=dx*dx+(dy-.73)**2
  if(dx<(dy<.22?.92:.63)&&dy>-.22&&dy<1.77&&d<distance){distance=d;closest=id}
 }
 return closest
}
function schedule(){if(stage&&!raf)raf=requestAnimationFrame(tick)}
function tick(t){
 raf=0
 if(hover&&!drag&&!pinch&&!reduced.matches&&action==='idle'){
  turns[hover]=(turns[hover]||0)+Math.min(.07,(t-last)/1000)*.82
  schedule()
 }
 last=t;render()
}
function setHover(id){
 if(hover===id)return
 if(hover&&!solo&&!drag)turns[hover]=0
 plates.get(hover)?.classList.remove('lit')
 hover=id
 plates.get(id)?.classList.add('lit')
 schedule()
 canvas.style.cursor=id?'grab':zoom>1?'move':'default'
 if(id){last=performance.now();schedule()}
}
function magnify(z){
 zoom=Math.min(3,Math.max(1,z))
 pan=0;lift=0
 if(zoom>1&&!solo){
  const p=stations.find(x=>x.id===selected)?.p
  if(p){pan=p[0];lift=p[1]-1-(composition(true,width,height,line.party,ids).levels-1)*1.02}
 }
 schedule()
}
function control(k){
 setHover('')

 if(k==='reset'){for(const key of ids)turns[key]=0;magnify(1)}
 else if(k==='left'||k==='right'){turns[selected]=(turns[selected]||0)+(k==='left'?-.52:.52);schedule()}
 else magnify(zoom*(k==='in'?1.24:1/1.24))
}
$('#views').onclick=e=>{const key=e.target.closest('button')?.dataset.view;if(key)control(key)}
function cycle(d){
 const order=stations.length?stations.slice().sort((a,b)=>b.p[1]-a.p[1]||a.p[0]-b.p[0]).map(s=>s.id).filter(hero):ids
 choose(order[(order.indexOf(selected)+d+order.length)%order.length])
}
$('#prev').onclick=()=>cycle(-1)
$('#next').onclick=()=>cycle(1)
$('#wardrobe-prev').onclick=()=>cycle(-1)
$('#wardrobe-next').onclick=()=>cycle(1)
if(['jobs','profile','gear','skills','gems','summons'].includes(initial))solo=true
choose(selected)
if(params.get("edit")==="1"){
 const url=new URL(location.href);url.searchParams.delete("edit");history.replaceState(null,"",url);editMode(true)
}
const gap=()=>{const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
async function start(){
 art=await makePaint(canvas)
 // Glassfen stone, with the saturated ochre tempera limited to the apse.
 art.paint.fragmentShader=art.paint.fragmentShader.replace('gl_FragColor=vec4(mist(c,world)',`
 if(mode<.5&&figure<.5&&world.z> -1.95&&col.r>.55&&col.b>.38){
  float vein=dot(c,vec3(.27,.62,.11));
  float ash=.70+.17*vein+.045*tooth+.04*max(n.y,0.);
  c=vec3(ash+.035,ash+.018,ash);
 }
 gl_FragColor=vec4(mist(c,world)`)
 stage=createStage(art,()=>previewProfile||campaign.profile)
 await Promise.all(ids.map(id=>stage.prepare(id).ready))
 for(const id of ids)tint(stage.prepare(id),colour(code(id)))
 resize()
 $('#loading').remove()
 canvas.dataset.ready='true'
 new ResizeObserver(resize).observe(canvas)
 window.addEventListener('resize',resize)
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);setHover('')
  points.set(e.pointerId,[e.clientX,e.clientY])
  if(points.size===2){pinch=[gap(),zoom];drag=null;return}
  const id=hit(e)
  if(id&&(editing||!hero(id))){selectFigure(id);return}
  if(id&&id!==selected)choose(id)
  drag={id,x:e.clientX,y:e.clientY,angle:turns[id]||0,pan,lift}
 }
 canvas.onpointermove=e=>{
  if(points.has(e.pointerId))points.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&points.size===2){magnify(pinch[1]*gap()/Math.max(pinch[0],1));return}
  if(!drag){if(e.pointerType==='mouse')setHover(hit(e));return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<6)return
  drag.moved=true
  if(drag.id)turns[drag.id]=drag.angle+dx*frame.span/width*2.6
  else{pan=drag.pan-dx*frame.span/width;lift=drag.lift+dy*frame.span/width}
  schedule()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const open=e.type==='pointerup'&&drag&&!drag.moved&&!solo&&!editing&&drag.id
  points.delete(e.pointerId);drag=null;pinch=null;setHover('')
  if(open)selectFigure(open)
 }
 canvas.onpointerleave=()=>setHover('')
 window.addEventListener('blur',()=>setHover(''))
 canvas.onwheel=e=>{e.preventDefault();const id=hit(e);if(hero(id)&&zoom===1&&!editing)choose(id);setHover('');magnify(zoom*Math.exp(-.0016*e.deltaY)) }

 window.onkeydown=e=>{
 if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape'&&!panel.hidden)return sheet.back()
 if(editing&&e.key==='Escape')return exitEdit()
 if(e.key==='Escape'&&solo||e.key.toLowerCase()==='f')return inspect()
 if(!panel.hidden&&e.target.closest('.character-tabs')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  const tabs=[...panel.querySelectorAll('[data-tab]')]
  tabs[(tabs.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].click()
  return
 }
 const key={'-':'out','+':'in','=':'in','0':'reset',Escape:'reset',q:'left',e:'right'}[e.key]
 if(key)control(key)
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft')cycle(e.key==='ArrowRight'?1:-1)
 }
}
start().catch(error=>{console.error(error);$('#loading').dataset.error='true';$('#loading').textContent='3D unavailable. Reload with WebGL 2 enabled.'})
