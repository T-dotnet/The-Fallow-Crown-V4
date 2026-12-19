const acts=[
 ['I','The Flood Ledger','Glassfen','A shrine above the flooded marsh'],
 ['II','The Price of Bread','The Winter Scales','Granaries on a frozen river'],
 ['III','A Queen for an Hour','The Feast of Rain','Gilded towers overlooking Goldsmiths’ Square'],
 ['IV','The Uncounted Ward','Sunstone Quarry','Stonecutters working a seam of red gems'],
 ['V','The Fallow Crown','Granary Bridge','The lanterns of the granary bridge']
];
// Each study has a single native landscape frame. Replace its entry with
// a desktop and phone pair once the corresponding battle is in the game.
const studies={
 IV:['Lantern Gate','A gilded phoenix spreads its wings above the gate'],
 V:['The Crown Dam','Dask beneath the great wheel of the dam at sunrise']
};
const modes=['map','arrival','battlefield'],screens=['desktop','phone'];
const $=s=>document.querySelector(s),links=s=>[...document.querySelectorAll(s+' a')];
const pair=matchMedia('(min-width:820px) and (min-height:570px) and (orientation:landscape)');
const narrow=matchMedia('(orientation:portrait)');
const path=(i,mode)=>'#'+acts[(i+acts.length)%acts.length][0].toLowerCase()+'/'+mode;
let active=0,view='map',screen;
for(const frame of document.querySelectorAll('.frame')){
 frame.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#corner"/></svg>'.repeat(4));
}

function choose(nav,current,href){
 links(nav).forEach((a,i)=>{
  a.href=href(i);
  if(nav==='#acts')a.setAttribute('aria-label','Act '+acts[i][0]+' · '+acts[i][1]);
  if(i===current)a.setAttribute('aria-current','true');
  else a.removeAttribute('aria-current');
 });
}
function show(){
 const [which,mode]=location.hash.slice(1).toLowerCase().split('/');
 active=Math.max(0,acts.findIndex(([num])=>num.toLowerCase()===which));
 view=modes.includes(mode)?mode:'map';
 const [num,volume,battle,art]=acts[active];
 const study=view==='battlefield'&&studies[num];
 const layout=study?'desktop':pair.matches?'pair':screen||(narrow.matches?'phone':'desktop');
 const [place,subject]=study||[battle,art];
 const caption='Act '+num+' · '+(study?'In-engine preview':volume);
 const type=study?'In-engine preview':$('#scenes').children[modes.indexOf(view)].textContent;
 const book=$('#book');
 if(book.textContent!==caption)book.textContent=caption;
 if($('#place').textContent!==place)$('#place').textContent=place;
 document.title=place+' · '+type+' · The Five Acts';
 document.body.dataset.layout=layout;
 document.body.toggleAttribute('data-study',!!study);
 choose('#acts',active,i=>path(i,view));
 choose('#scenes',modes.indexOf(view),i=>path(active,modes[i]));
 $('#prev').href=path(active-1,view);
 $('#next').href=path(active+1,view);
 $('#devices').hidden=!!study||layout==='pair';
 for(const button of $('#devices').children)button.setAttribute('aria-pressed',String(button.value===layout));

 for(const [i,size] of screens.entries()){
  const frame=$('#'+size),link=$(i?'#tall':'#wide'),img=frame.querySelector('img');
  const visible=layout===size||layout==='pair';
  frame.hidden=link.hidden=!visible;
  if(!visible)continue;
  const name=i?'Phone':'Desktop';
  const dimensions=i?'390 × 844':study?'1200 × 750':'1440 × 900';
  const file=(active+1)+'-'+view+'-'+size+'.webp';
  const label='Open '+place+' · '+type+' · '+name+' at '+dimensions+' in a new tab';
  frame.href=link.href=file;
  frame.setAttribute('aria-label',subject+'. '+label);link.setAttribute('aria-label',label);
  link.firstElementChild.textContent=layout==='pair'?name+' · '+dimensions:'Full size';
  img.alt=subject+' · '+type+' · '+name;
  if(img.getAttribute('src')!==file)img.src=file;
 }
}

$('#devices').addEventListener('click',e=>{
 if(e.target.matches('button')){screen=e.target.value;show()}
});
window.addEventListener('hashchange',show);
pair.addEventListener('change',show);
narrow.addEventListener('change',()=>{screen=undefined;show()});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
 const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(step){e.preventDefault();location.hash=path(active+step,view)}
});

let drag;
const stage=$('.stage');
stage.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')drag=e.isPrimary?[e.clientX,e.clientY]:null;
});
stage.addEventListener('pointercancel',()=>{drag=null});
stage.addEventListener('pointerup',e=>{
 if(!drag)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
 drag=null;
 if(Math.abs(dx)<56||Math.abs(dx)<Math.abs(dy)*1.6)return;
 location.hash=path(active+(dx>0?-1:1),view);
});
show();
