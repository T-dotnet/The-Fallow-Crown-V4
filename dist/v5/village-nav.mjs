// One vocabulary for the village signs, the fixed destinations and the rooms.
// Leave the actual route, prices, party and saves to the host act.
export const services={
 tavern:['Tavern','Hire & swap'],market:['Market','Buy & sell'],contracts:['Contracts','Earn silver'],
 workshop:['Workshop','Craft gear'],inn:['Tavern','Party & camp'],shop:['Market','Buy & sell'],
 requests:['Request','Earn silver'],gems:['Gems','Fit gems'],relics:['Relics','Equip relics']
};
export function destination(id,mark='',hint=services[id][1]){
 return mark+'<span><strong>'+services[id][0]+'</strong><small>'+hint.replaceAll('&','&amp;')+'</small></span>';
}
export function localNav(current,ids,link){
 return '<nav class="v-local" aria-label="Village services">'+ids.map(id=>
  id===current?'<span aria-current="page">'+services[id][0]+'</span>':link(id,services[id][0])
 ).join('')+'</nav>';
}
export function returnLabel(road){
 if(road.backRoom)return road.backRoom==='jobs'?'Company':services[road.backRoom]?.[0]||'Village';
 if(road.back===road.map)return 'Map';
 if(road.back===road.menu)return 'Menu';
 if(road.back===road.battle)return 'Battle';
 if(road.back===road.closing)return 'Ending';
 return 'Chapters';
}

// Highlight both ways into the same building. Delegation survives a new
// profile, a village crossing and a freshly rendered list of services.
export function linkSigns(root){
 let hover='',focus='',front='';
 const key=node=>{
  const el=node?.closest?.('[data-anchor],[data-screen],[data-shop],[data-site],[data-service]');
  if(!el)return '';
  const d=el.dataset;
  return d.anchor||d.screen||d.shop||d.site||d.service;
 };
 function light(){
  const id=front||hover||focus;
  for(const node of root.querySelectorAll('[data-anchor],[data-screen],[data-shop],[data-site],[data-service]')){
   node.classList.toggle('lit',!!id&&key(node)===id);
  }
  const model=root.matches('[data-model]')?root:root.querySelector('[data-model]');
  model?.dispatchEvent(new CustomEvent('villagefocus',{detail:id}));
 }
 root.addEventListener('villagepoint',e=>{front=e.detail||'';light()});
 root.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||key(e.target)===hover)return;
  hover=key(e.target);light();
 });
 root.addEventListener('pointerleave',()=>{hover=front='';light()});
 root.addEventListener('focusin',e=>{focus=key(e.target);light()});
 root.addEventListener('focusout',()=>{focus='';light()});
}
