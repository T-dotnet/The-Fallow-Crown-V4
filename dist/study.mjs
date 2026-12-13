import * as E from './study-engine.mjs';
const view=document.querySelector('#view'),world=document.querySelector('#world'),stage=document.querySelector('.stage');
const fields=document.querySelector('#cells'),actors=document.querySelector('#actors'),effects=document.querySelector('#effects'),feedback=document.querySelector('#feedback');
const end=document.querySelector('#end'),commands=document.querySelector('#commands'),record=document.querySelector('#round'),meter=document.querySelector('#health');
const powers=document.querySelector('#powers'),terrain=document.querySelector('#terrain');
const small=matchMedia('(max-width:600px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pt=id=>E.cells.get(id),xy=id=>{const {x,y}=pt(id);return x+' '+y};
const powerNames={ember:'Ember',lightning:'Lightning',frost:'Frost',boulder:'Boulder',shove:'Shove',leap:'Leap Strike'};
const powerHints={ember:'Light dry grass. Fire spreads at the end of each turn.',lightning:'Strike a tree. Fire can spread from the woods.',frost:'Freeze deep water to open another route.',boulder:'Release a boulder from a terrace.',shove:'Push an adjacent patrol member away from Mara.',leap:'Strike from a higher terrace and land beside the target.'};
let s=E.reset(),mode='move',anim=[],lock=false,notice='',timer,zone=0,showPowers=false,fx=null;
let art={idle:'mara-idle.webp',walk:'mara-walk.webp',swing:'mara-swing.webp',recoil:'mara-recoil.webp'},patrol={};
fetch('art/patrol-poses.json').then(r=>r.ok?r.json():null).then(p=>{if(p){patrol=p;render();}}).catch(()=>{});
const polygon=t=>[t.x+','+(t.y-t.h),(t.x+t.w)+','+t.y,t.x+','+(t.y+t.h),(t.x-t.w)+','+t.y].join(' ');
const htmlImg=(file,cls,w,size,flip=false)=>'<image class="actorimage '+cls+'" href="art/'+file+'" x="'+(-w/2)+'" y="'+(-size+2)+'" width="'+w+'" height="'+size+'" '+(flip?' transform="scale(-1 1)"':'')+' preserveAspectRatio="xMidYMax meet"/>';
function actor(v){
 const t=pt(v.at),enemy=v.id!=='mara',size=(enemy?(v.sprite==='guard'?105:101):105)*(1+(t.y-325)/1080);
 const w=size*1.28,act=anim.find(a=>a.id===v.id),pose=act?.pose??'idle';
 const set=enemy?patrol[v.sprite]:art;
 const poseFile=key=>set?.[key]??set?.idle??v.sprite+'-bank.webp';
 const flip=act?.toward?((pt(act.toward).x<t.x)!==enemy):false;
 let movement='';
 if(act?.path?.length>1&&!reduced.matches){
  const p=act.path.map(xy);
  if(act.arc&&p.length===2){const [a,b]=act.path.map(pt);p.splice(1,0,(a.x+b.x)/2+' '+((a.y+b.y)/2-48));}
  movement='<animateTransform attributeName="transform" type="translate" values="'+p.join(';')+'" dur="'+act.time+'ms" fill="freeze"/>';
 }
 const painting=pose==='walk'?htmlImg(poseFile('walk'),'walkstep',w,size,flip)+htmlImg(poseFile('idle'),'walkidle',w,size,flip):htmlImg(poseFile(pose),'',w,size,flip);
 return '<g class="actor '+(enemy?'enemy ':'')+(act?.hit?'hit':'')+'" data-unit="'+v.id+'" transform="translate('+xy(v.at)+')">'+movement+'<ellipse aria-hidden="true" cx="4" cy="5" rx="'+(w*.38)+'" ry="9" fill="url(#shade)"/>'+painting+'<path class="hp" d="M-15 '+(-size-5)+'h30"/><path class="hpfill" d="M-15 '+(-size-5)+'h'+(v.hp/(v.max??s.max)*30)+'"/></g>';
}
const hazard=id=>s.ice[id]?' ice':s.fire[id]?' burning':s.ash[id]?' scorched':'';
function scenery(){
 const fire=Object.keys(s.fire).filter(id=>pt(id).zone===zone).map(id=>'<g transform="translate('+xy(id)+')"><path class="effect-fire" d="M-12 2Q-21 -4 -11 -20c2 9 6 10 7 1 8-7 7-18 9-20 1 18 11 24 9 37Q7 12-12 2Z"/><path class="effect-fire" d="M-4 6Q-8 0-1 -13q0 6 5 7l2-9q8 9 2 20Z" fill="#ffeab2"/></g>').join('');
 const ice=Object.keys(s.ice).filter(id=>pt(id).zone===zone).map(id=>'<polygon points="'+polygon(pt(id))+'" fill="#98d5dd70" stroke="#caece7" stroke-width="1.6"/>').join('');
 const dust=Object.keys(s.ash).filter(id=>pt(id).zone===zone).map(id=>'<ellipse transform="translate('+xy(id)+')" rx="21" ry="9" fill="#25271e65"/>').join('');
 let moment='';
 if(fx&&pt(fx.at)?.zone===zone){
  const {x,y}=pt(fx.at);
  if(fx.kind==='lightning')moment='<path class="fx-lightning" d="M'+(x-18)+' '+(y-114)+'l28 29 -11 4 14 25 -9 4 -4 50"/>';
  if(fx.kind==='strike'||fx.kind==='leap')moment='<path class="effects-blow" transform="translate('+xy(fx.at)+')" d="M-26 -26Q6 -49 26 -41 8 -37 -18 -23Z" fill="#ffe3a6" opacity=".9"/>';
  if(fx.kind==='boulder'&&fx.path)moment='<g transform="translate('+xy(fx.at)+')"><animateTransform attributeName="transform" type="translate" values="'+fx.path.map(xy).join(';')+'" dur="480ms" fill="freeze"/><ellipse cy="4" rx="18" ry="7" fill="#14221990"/><path d="M-16 2l-6-13 5-13 16-8 16 7 7 13-3 14-14 6Z" fill="#767b5d" stroke="#343e2b" stroke-width="2"/><path d="M-15-22 -1-28 10-21 2-14-14-13Z" fill="#aab599"/></g>';
 }
 const bolts=anim.filter(a=>a.archer&&pt(a.from)?.zone===zone&&pt(a.to)?.zone===zone).map(a=>{
  const f=pt(a.from),t=pt(a.to);
  return '<path class="fx-arrow" d="M'+f.x+' '+(f.y-56)+' Q'+((f.x+t.x)/2)+' '+((f.y+t.y)/2-80)+' '+t.x+' '+(t.y-42)+'" fill="none"/>';
 }).join('');
 return dust+ice+fire+moment+bolts;
}
function render(){
 const area=E.zones[zone],other=E.zones[1-zone];
 document.querySelector('#zone-title').textContent=area.name;
 document.querySelector('#mapzone').textContent=zone?'Ford':'Lookout';
 document.querySelector('#mapzone').setAttribute('aria-label','Scout '+other.name);
 document.querySelector('#terrain-art').setAttribute('href','art/'+area.art);
 document.querySelector('.water').style.display=zone?'none':'';
 const moves=mode==='move'&&!lock?E.walkable(s):new Map();
 fields.innerHTML=[...E.cells.values()].filter(t=>t.zone===zone).map(t=>{
  const e=E.enemyAt(s,t.id),target=!lock&&(mode==='strike'?E.mayStrike(s,t.id):mode!=='move'&&E.canCast(s,mode,t.id)),m=moves.has(t.id);
  const label=t.name+', level '+t.z+(t.id===s.at?', Mara':'')+(e?', '+e.name+' '+e.hp+' health':'')+hazard(t.id)+(m?', reachable':'')+(target?', '+(mode==='strike'?'strike target':'terrain target'):'');
  const gate=t.id==='w'||t.id==='aa';
  return '<polygon class="tile '+(t.id===s.at?'selected ':'')+(target?'target':'')+(gate?' exit-tile':'')+'" data-id="'+t.id+'" data-valid="'+m+'" points="'+polygon(t)+'" pointer-events="all" role="button" tabindex="'+((m||target)?'0':'-1')+'" aria-label="'+label+'"><title>'+label+'</title></polygon>';
 }).join('');
 const her={id:'mara',at:s.at,hp:s.hp};
 actors.innerHTML=[her,...s.foes.filter(e=>e.hp>0||anim.some(a=>a.id===e.id))].filter(v=>pt(v.at).zone===zone).sort((a,b)=>pt(a.at).y-pt(b.at).y).map(actor).join('');
 effects.innerHTML=scenery();
 record.textContent='TURN '+String(s.round).padStart(2,'0');meter.value=s.hp;
 for(const b of commands.querySelectorAll('[data-mode]')){b.setAttribute('aria-pressed',b.dataset.mode===mode);b.disabled=lock||!!s.result||(b.dataset.mode==='move'?(s.moved||s.acted):s.acted);}
 end.disabled=lock;end.innerHTML=s.result?'Try again <span aria-hidden="true">↻</span>':'End turn <span aria-hidden="true">›</span>';
 terrain.setAttribute('aria-expanded',showPowers);powers.hidden=!showPowers;
 if(showPowers)powers.innerHTML=Object.entries(powerNames).map(([k,n])=>'<button type="button" data-power="'+k+'" aria-pressed="'+(mode===k)+'" '+(s.acted||lock||s.result||s.magic[k]===0?'disabled':'')+'>'+n+(s.magic[k]===undefined?'':' · '+s.magic[k])+'</button>').join('');
 feedback.textContent=notice||(s.result==='win'?'Lookout secured. The crossing is yours.':s.result==='loss'?'Mara is down. Try the terrace for an advantage.':mode==='strike'?'Tap a gold-highlighted enemy within reach.':mode==='move'?(zone===pt(s.at).zone?'Tap mint tiles to move. The upper path reaches the lookout.':'Scouting the other area. Tap Focus to return to Mara.'):powerHints[mode]);
}
function centre(){
 if(!small.matches){view.scrollLeft=0;return;}
 const t=pt(s.at);view.scrollLeft=Math.max(0,world.offsetWidth*(zone===t.zone?t.x:500)/1000-view.clientWidth*.49);
}
function animate(list,time,done){
 clearTimeout(timer);lock=true;anim=list;render();timer=setTimeout(()=>{anim=[];fx=null;lock=false;done?.();render()},reduced.matches?0:time);
}
function travel(){
 let other=E.walkable(s);
 return [...other.keys()].find(id=>pt(id).zone!==zone);
}
function target(id){
 if(lock||s.result)return;
 if(mode==='move'){
  const p=E.move(s,id);
  if(!p){notice='That tile isn’t reachable this turn.';render();return;}
  const old=zone;zone=pt(id).zone;
  const path=p.filter(v=>pt(v).zone===zone);const time=Math.max(180,170*(path.length-1));
  notice=old!==zone?'Mara reaches '+E.zones[zone].name+'.':'Move complete. Strike, use terrain, or end your turn.';
  if(old!==zone)centre();
  animate([{id:'mara',path,pose:'walk',time,toward:id}],time,()=>{mode='strike';if(!world.classList.contains('fitted'))centre()});
 }else if(mode==='strike'){
  const hit=E.strike(s,id);
  if(!hit){notice='Move next to an enemy to strike.';render();return;}
  notice='Mara hit '+hit.enemy.name+' for '+hit.damage+'.';fx={kind:'strike',at:id};
  animate([{id:'mara',pose:'swing',toward:id},{id:hit.enemy.id,pose:'recoil',hit:true,toward:s.at}],365);
 }else{
  const r=E.cast(s,mode,id);
  if(!r){notice=powerHints[mode];render();return;}
  fx=r;notice=r.message;
  const list=r.targets.map(t=>({id:t.id,pose:'recoil',hit:true}));
  if(r.jump)list.push({id:'mara',path:r.jump,arc:true,time:420,pose:'swing'});
  if(r.push){let a=list.find(v=>v.id===r.push.id);if(a){a.path=r.push.path;a.time=300;}}
  animate(list,r.path||r.jump?500:390);
 }
}
fields.addEventListener('click',e=>{const t=e.target.closest('[data-id]');if(t)target(t.dataset.id)});
fields.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const t=e.target.closest('[data-id]');if(t){e.preventDefault();target(t.dataset.id);}}});
commands.addEventListener('click',e=>{const x=e.target.closest('[data-mode]');if(x&&!x.disabled){mode=x.dataset.mode;notice='';render()}});
terrain.addEventListener('click',()=>{showPowers=!showPowers;render()});
powers.addEventListener('click',e=>{const button=e.target.closest('[data-power]');if(button&&!button.disabled){mode=button.dataset.power;notice='';render();}});
end.addEventListener('click',()=>{
 if(lock)return;
 if(s.result){s=E.reset();zone=0;notice='';mode='move';render();centre();return;}
 const events=E.next(s),walk=events.filter(a=>a.path),hits=events.filter(a=>a.hit),burns=events.filter(a=>a.fire);
 const visibleWalk=walk.map(a=>({...a,path:a.path.filter(id=>pt(id).zone===zone),pose:'walk',toward:a.path.at(-1),time:325})).filter(a=>a.path.length>1);
 notice=hits.length?'The patrol struck for '+hits.reduce((a,c)=>a+c.damage,0)+' damage.':burns.length?'Fire burns units on affected tiles.':'The patrol moves closer.';
 mode='move';
 function fight(){
  const attacking=hits.filter(h=>pt(h.from).zone===zone).map(h=>({...h,pose:'swing',toward:h.to}));
  if(attacking.length||burns.length){
   if(hits.length||burns.some(x=>x.id==='mara'))attacking.push({id:'mara',pose:'recoil',hit:true});
   animate(attacking,360);
  }else render();
 }
 if(visibleWalk.length)animate(visibleWalk,325,fight);else fight();
});
document.querySelector('#focus').addEventListener('click',()=>{zone=pt(s.at).zone;world.classList.remove('fitted');notice='';render();centre()});
document.querySelector('#fit').addEventListener('click',()=>{world.classList.add('fitted');view.scrollLeft=0});
document.querySelector('#mapzone').addEventListener('click',()=>{
 if(lock)return;
 const via=mode==='move'?travel():null;
 if(via){target(via);return;}
 zone=1-zone;notice='';render();centre();
});
stage.dataset.variant='riverbank';render();requestAnimationFrame(centre);
