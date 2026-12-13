import * as E from './study-engine.mjs';
const view=document.querySelector('#view'),world=document.querySelector('#world'),stage=document.querySelector('.stage');
const fields=document.querySelector('#cells'),actors=document.querySelector('#actors'),effects=document.querySelector('#effects'),feedback=document.querySelector('#feedback');
const end=document.querySelector('#end'),commands=document.querySelector('#commands'),record=document.querySelector('#round'),meter=document.querySelector('#health');
const small=matchMedia('(max-width:600px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pt=id=>E.cells.get(id),xy=id=>{const {x,y}=pt(id);return x+' '+y};
let s=E.reset(),mode='move',anim=null,lock=false,notice='',timer,art={idle:'sentinel.webp',walk:'sentinel.webp',swing:'sentinel.webp',recoil:'sentinel.webp'};
fetch('art/poses.json').then(r=>r.ok?r.json():null).then(p=>{if(p){art=p;render();}}).catch(()=>{});
const polygon=t=>[t.x+','+(t.y-t.h),(t.x+t.w)+','+t.y,t.x+','+(t.y+t.h),(t.x-t.w)+','+t.y].join(' ');
function actor(v){
 const t=pt(v.at),enemy=v.id!=='mara',size=(enemy?(v.id==='levy'?105:101):105)*(1+(t.y-325)/1080);
 const w=size*1.28,foot=2,fx=anim?.id===v.id?anim:null,pose=fx?.pose??'idle';
 const file=enemy?v.sprite+'-bank.webp':art[pose]??art.idle;
 let movement='';
 if(fx?.path&&!reduced.matches)movement='<animateTransform attributeName="transform" type="translate" values="'+fx.path.map(xy).join(';')+'" dur="'+fx.duration+'ms" fill="freeze"/>';
 return '<g class="actor '+(enemy?'enemy ':'')+(fx?.hit?'hit':'')+'" transform="translate('+xy(v.at)+')">'+movement+'<ellipse aria-hidden="true" cx="4" cy="5" rx="'+(w*.38)+'" ry="9" fill="url(#shade)"/><image class="actorimage" href="art/'+file+'" x="'+(-w/2)+'" y="'+(-size+foot)+'" width="'+w+'" height="'+size+'" preserveAspectRatio="xMidYMax meet"/><path class="hp" d="M-15 '+(-size-5)+'h30"/><path class="hpfill" d="M-15 '+(-size-5)+'h'+(v.hp/(v.max??26)*30)+'"/></g>';
}
function render(){
 const moves=mode==='move'&&!lock?E.walkable(s):new Map();
 fields.innerHTML=[...E.cells.values()].map(t=>{
  const e=E.enemyAt(s,t.id),target=mode==='strike'&&!lock&&E.mayStrike(s,t.id),m=moves.has(t.id);
  const label=t.name+', level '+t.z+(t.id===s.at?', Mara':'')+(e?', '+e.name+' '+e.hp+' health':'')+(m?', reachable':'')+(target?', strike target':'');
  return '<polygon class="tile '+(t.id===s.at?'selected ':'')+(target?'target':'')+'" data-id="'+t.id+'" data-valid="'+m+'" points="'+polygon(t)+'" pointer-events="all" role="button" tabindex="'+((m||target)?'0':'-1')+'" aria-label="'+label+'"><title>'+label+'</title></polygon>';
 }).join('');
 actors.innerHTML=[{id:'mara',at:s.at,hp:s.hp},...s.foes.filter(e=>e.hp>0)].sort((a,b)=>pt(a.at).y-pt(b.at).y).map(actor).join('');
 effects.innerHTML=anim?.slash?'<path class="effects-blow" transform="translate('+xy(anim.slash)+')" d="M-26 -26Q6 -49 26 -41 8 -37 -18 -23Z" fill="#ffe3a6" opacity=".9"/>':'';
 record.textContent='TURN '+String(s.round).padStart(2,'0');meter.value=s.hp;
 for(const b of commands.querySelectorAll('[data-mode]')){b.setAttribute('aria-pressed',b.dataset.mode===mode);b.disabled=lock||!!s.result||(b.dataset.mode==='move'?(s.moved||s.acted):s.acted);}
 end.disabled=lock;end.innerHTML=s.result?'Try again <span aria-hidden="true">↻</span>':'End turn <span aria-hidden="true">›</span>';
 feedback.textContent=notice||(s.result==='win'?'Ford secured. The crossing is yours.':s.result==='loss'?'Mara is down. Try the terrace for an advantage.':mode==='strike'?'Tap a gold-highlighted enemy within reach.':'Tap a mint tile to move. Higher ground improves damage.');
}
function centre(){
 if(!small.matches){view.scrollLeft=0;return;}
 const t=pt(s.at);view.scrollLeft=Math.max(0,world.offsetWidth*t.x/1000-view.clientWidth*.49);
}
function animate(a,done){
 clearTimeout(timer);lock=true;anim=a;render();timer=setTimeout(()=>{anim=null;lock=false;done?.();render()},reduced.matches?0:a.duration);
}
function target(id){
 if(lock||s.result)return;
 if(mode==='move'){
  const p=E.move(s,id);
  if(!p){notice='That tile isn’t reachable this turn.';render();return;}
  notice='Move complete. Choose Strike or end your turn.';
  animate({id:'mara',path:p,pose:'walk',duration:160*(p.length-1)},()=>{mode='strike';if(!world.classList.contains('fitted'))centre()});
 }else{
  const hit=E.strike(s,id);
  if(!hit){notice='Move next to an enemy to strike.';render();return;}
  notice='Mara hit '+hit.enemy.name+' for '+hit.damage+'.';
  animate({id:'mara',pose:'swing',slash:id,duration:360});
 }
}
fields.addEventListener('click',e=>{const t=e.target.closest('[data-id]');if(t)target(t.dataset.id)});
fields.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const t=e.target.closest('[data-id]');if(t){e.preventDefault();target(t.dataset.id);}}});
commands.addEventListener('click',e=>{const x=e.target.closest('[data-mode]');if(x&&!x.disabled){mode=x.dataset.mode;notice='';render()}});
end.addEventListener('click',()=>{
 if(lock)return;
 if(s.result){s=E.reset();notice='';mode='move';render();centre();return;}
 const events=E.next(s),walk=events.find(e=>e.path),hits=events.filter(e=>e.hit);
 notice=hits.length?'The patrol struck for '+hits.reduce((a,c)=>a+c.damage,0)+' damage.':'The patrol moves closer.';
 mode='move';
 if(walk)animate({id:walk.id,path:walk.path,duration:160*(walk.path.length-1)},()=>{if(hits.length)animate({id:'mara',pose:'recoil',hit:true,duration:300})});
 else if(hits.length)animate({id:'mara',pose:'recoil',hit:true,duration:300});else render();
});
document.querySelector('#focus').addEventListener('click',()=>{world.classList.remove('fitted');centre()});
document.querySelector('#fit').addEventListener('click',()=>{world.classList.add('fitted');view.scrollLeft=0});
stage.dataset.variant='riverbank';render();requestAnimationFrame(centre);
