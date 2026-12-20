export const views={
 crossing:['The flooded shrine','Look below the waterfalls. In V3, pale currents spread around the bridge and reeds break up the open water.',
   'A flooded shrine under a gold sky.','A crowned arch rises above a brighter river.'],
 apse:['The weeping queen','Sweep across the crown of the mosaic. The queen stays the same. V3 adds pointed gold arches, blue enamel, hanging lamps and two small domes.',
   'The weeping queen framed by a simple stone arch.','The queen under a gilded arch with blue domes and hanging lamps.'],
 route:['Across the bridge','Both parties are aiming for F6. V3 traces the route in gold and moves the red danger marks to the corners, leaving the planks visible.',
   'Teal outlines and red crosses mark the bridge to F6.','A gold arrow points to F6. Red corners mark danger.'],
 party:['Mara, Ivo and Sela','Watch the silhouettes against the gold sky. V3 adds swept hairpins to Mara, gold edging to Ivo’s shoulders and a crystal diadem to Sela.',
   'Ivo, Mara and Sela wait on the first terrace.','The same three allies with new gilded armour and headdresses.'],
 warden:['The Fen Warden','Follow the line from the shield to the helmet. V3 sets green stones into the rim and adds a fan of gilded leaves around the plume.',
   'The Fen Warden holds a shield painted with an icon.','The Warden’s shield and helmet carry green and gold ornament.']
};
export const viewKey=hash=>Object.hasOwn(views,hash.slice(1))?hash.slice(1):'crossing';
export function splitAmount(mode,value){
 if(mode==='v2')return 100;
 if(mode==='v3')return 0;
 const n=Number(value);
 return Number.isFinite(n)?Math.min(100,Math.max(0,Math.round(n))):50;
}
// The web edition keeps the first pair beside the page and the other
// full-size stills with the films. A checkout can open every pair locally.
export function plate(version,key,root=''){
 return (key==='crossing'?'':root)+'v'+version+'-'+key+'.webp';
}
export function attach(doc,win){
 const media=doc.documentElement?.dataset?.mediaRoot||'';
 const $=s=>doc.querySelector(s),frame=$('#frame'),range=$('#frame input'),panes=$('#panes');
 const modes=[...doc.querySelectorAll('[data-mode][type="button"]')],nav=[...doc.querySelectorAll('#views a')];
 const wait=$('#wait'),error=$('#error'),enlarge=$('#enlarge');
 let chosen='',request=0,displayed='',timer;
 function divide(mode,value){
  const n=splitAmount(mode,value);
  frame.dataset.mode=mode;
  frame.style.setProperty('--divider',n+'%');
  range.value=String(n);
  range.setAttribute('aria-valuetext',n+'% V2, '+(100-n)+'% V3');
  $('#hint').textContent=mode==='split'?'Drag the line to compare.':'Choose Split to compare.';
  for(const button of modes)button.setAttribute('aria-pressed',String(mode===button.dataset.mode));
 }
 modes.forEach(b=>b.onclick=()=>divide(b.dataset.mode,50));
 range.oninput=()=>divide('split',range.value);
 // A native range remains operable with a keyboard and a screen reader.
 // Map pointer movement to the full width, including the end pixels.
 const drag=e=>{
  const box=frame.getBoundingClientRect();
  divide('split',100*(e.clientX-box.left)/box.width);
 };
 range.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  range.setPointerCapture(e.pointerId);
  drag(e);
 };
 range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))drag(e)};
 function zoom(large){
  doc.body.classList.toggle('expanded',large);
  for(const el of doc.querySelectorAll('header,.head,aside,.about,footer'))el.inert=large;
  enlarge.title=large?'Close enlarged view':'Enlarge comparison';
  enlarge.setAttribute('aria-label',enlarge.title);
  enlarge.querySelector('path').setAttribute('d',large?'M4 4l16 16M20 4L4 20':'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5');
  if(large&&frame.dataset.mode!=='split')divide('split',50);
 }
 enlarge.onclick=()=>zoom(!doc.body.classList.contains('expanded'));
 doc.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&doc.body.classList.contains('expanded')){zoom(false);enlarge.focus()}
 });
 // Decode only the selected pair. Never reveal one new shot over an old one.
 async function select(key){
  chosen=key;
  const token=++request;
  win.clearTimeout(timer);
  wait.hidden=error.hidden=true;
  panes.style.visibility='visible';
  if(key===displayed){frame.setAttribute('aria-busy','false');return}
  frame.setAttribute('aria-busy','true');
  timer=win.setTimeout(()=>{if(token===request)wait.hidden=false},250);
  const [title,note,v2,v3]=views[key];
  try{
   const images=await Promise.all([2,3].map(async (v,i)=>{
    const img=key==='crossing'&&!displayed?$(i?'#new':'#old'):new win.Image();
    img.id=i?'new':'old';
    img.alt='V'+v+' Glassfen. '+(i?v3:v2);img.draggable=false;
    const url=plate(v,key,media);
    if(img.getAttribute('src')!==url||img.complete&&!img.naturalWidth)img.src=url;
    if(img.decode)await img.decode();
    else if(!img.complete)await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail});
    if(!img.naturalWidth)throw Error('Missing image');
    return img;
   }));
   if(token!==request)return;
   panes.replaceChildren(...images);
   displayed=key;
   $('#note h2').textContent=title;$('#note p').textContent=note;
   for(const a of nav){
    if(a.getAttribute('href')==='#'+key)a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
   }
   for(const v of [2,3])$('#raw'+v).href=plate(v,key,media);
  }catch{
   if(token!==request)return;
   error.hidden=false;
   if(!displayed)panes.style.visibility='hidden';
  }finally{
   if(token===request){
    win.clearTimeout(timer);wait.hidden=true;
    frame.setAttribute('aria-busy','false');
   }
  }
 }
 $('#error button').onclick=()=>select(chosen);
 nav.forEach(link=>link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
  e.preventDefault();
  const hash=link.getAttribute('href');
  try{win.history.replaceState(win.history.state,'',hash)}catch{win.location.hash=hash}
  select(viewKey(hash));
 });
 win.addEventListener('hashchange',()=>select(viewKey(win.location.hash)));
 divide('split',50);
 return select(viewKey(win.location.hash));
}
if(typeof document!=='undefined')attach(document,window);
