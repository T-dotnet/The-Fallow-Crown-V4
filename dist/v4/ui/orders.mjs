// Combat instruments use live initiative, intent and targeting data. The
// existing controllers still validate every order, including confirmation.
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function turnCaption(u,intent){
 const plan=intent?.interrupted?'Interrupted':intent?.label||intent?.name;
 const detail=plan||[u.at,u.hp+' HP'].filter(Boolean).join(' · ');
 return '<span class="v4-caption" aria-hidden="true"><strong>'+esc(u.name)+'</strong>'+
  '<span>'+esc(detail)+'</span></span>';
}

// This is the first tap on a legal square. Never put a second tap in the
// prompt, since that would commit a pending move. For multiple attack
// targets let the player choose explicitly from the same Tiles list.
export function previewAction(vm,hint,targets,choice,suggestion){
 if(vm.pending||vm.state.result||!choice?.enabled)return '';
 if(suggestion&&vm.mode===suggestion.id){
  const action=suggestion.at?'data-do="tile" data-key="'+esc(suggestion.at)+'"':'data-do="guard"';
  return '<button type="button" class="v4-preview" '+action+'>Preview '+esc(choice.label)+'</button>';
 }
 let at;
 if(vm.mode==='move'){
  if(vm.message)return '';
  at=hint.match(/\b[A-Z]\d{1,2}\b/)?.[0];
  if(!at||!targets(vm.state,'move').includes(at))return '';
 }else if(vm.mode==='strike'||choice.group==='art'){
  const legal=targets(vm.state,vm.mode);
  if(!legal.length)return '';
  if(legal.length>1)return '<button type="button" class="v4-preview" data-do="list">Targets · '+legal.length+'</button>';
  at=legal[0];
 }else return '';
 return '<button type="button" class="v4-preview" data-do="tile" data-key="'+esc(at)+'">Preview '+esc(at)+'</button>';
}

// Reserve the same space while browsing and aiming. The narrow layout
// stacks its controls below the text and needs more room on short phones.
export function previewInset(w,h,base){
 if(h<=510)return Math.max(base,53);
 if(w<=620)return Math.max(base,Math.min(108,Math.max(0,825-h)));
 return base;
}

export function targetControls(targets,at,filter){
 const index=targets.indexOf(at);
 if(index<0||targets.length<2&&!filter)return '';
 const step=(id,label,key)=>targets.length<2?'':'<button type="button" data-do="'+id+'-target" title="'+label+' target ('+key+')" '+
  'aria-keyshortcuts="'+key+'" aria-label="'+label+' target"></button>';
 const position=(index+1)+' / '+targets.length;
 const counter=filter?'<button class="v5-filter" type="button" data-do="list" aria-keyshortcuts="L" '+
  'title="Change filter in Tiles (L)" aria-label="Tiles · '+esc(filter)+' · '+position+' · Change filter">'+
  esc(filter)+'<small>'+position+'</small></button>':'<span>'+position+'</span>';
 return '<nav class="v4-targets" aria-label="Preview targets">'+step('prev','Previous','[')+
  counter+step('next','Next',']')+'</nav>';
}
