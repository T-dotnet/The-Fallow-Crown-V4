import * as G from './glassfen-engine.mjs';
import {createRenderer} from './glassfen-render.mjs';

const $=id=>document.getElementById(id);
const saveKey='fallow-crown:glassfen:3d:v1';
const activeMedia=matchMedia('(prefers-reduced-motion: reduce)');
const captions={move:'Move',jump:'Leap',strike:'Strike',lightning:'Lightning',frost:'Frost',ember:'Ember',lantern:'Lantern',beacon:'Light beacon'};
const hints={
 move:'Choose a mint ring or a location below.',jump:'Leap from floodwater or the ridge to a dry landing.',
 strike:'Pick an adjacent enemy.',lightning:'Choose an enemy or floodwater. Connected water can shock Mara too.',
 frost:'Freeze a flooded tile and its flooded neighbours for two turns.',
 ember:'Choose dry reeds. Fire cannot catch in a storm.',lantern:'Light Mara’s lantern. It makes her easier to spot.',
 beacon:'Light the amber beacon on the far bank.'
};
const timings={move:480,jump:580,strike:600,lightning:690,frost:620,ember:600,lantern:520,beacon:735,'enemy-move':415,charge:515,spit:480,poison:310,'enemy-burn':340,weather:475};
const effects=Object.fromEntries(['land','water','storm'].map(k=>[k,new Audio('art/sound/'+k+'.mp3')]));
for(const value of Object.values(effects)){value.volume=.26;value.preload='none';}
const read=()=>{
 try{
  const {s}=JSON.parse(localStorage.getItem(saveKey));
  if(G.nodes[s.at]&&Number.isInteger(s.turn)&&s.turn>0&&Number.isFinite(s.hp)&&Array.isArray(s.foes)&&s.foes.every(f=>G.nodes[f.at]&&Number.isFinite(f.hp))&&s.charge&&s.ice&&s.fire)return s;
 }catch{}
 return G.start();
};
let s=read(),mode=s.moved?'strike':'move',notice=s.result==='win'?'The beacon is lit.':s.result?'Mara fell before reaching the beacon.':'',busy=false,zoom=false,fx=null,targets={},renderer,sequence=0;
const save=state=>{try{localStorage.setItem(saveKey,JSON.stringify({s:state}));}catch{}};
const loc=id=>G.nodes[id]?.label??'Unknown';
function announce(text){if($('status').textContent!==text)$('status').textContent=text;}
function setText(id,text){if($(id).textContent!==text)$(id).textContent=text;}
function pin(text,kind){
 const e=document.createElement('span');e.className='pin '+kind;e.hidden=true;
 if(kind==='health'){const bar=document.createElement('i');bar.style.background='#df865d';e.append(bar);}
 else e.textContent=text;
 $('pins').append(e);return e;
}
const pins={mara:pin('Mara','player'),mire:pin('','health'),thorn:pin('','health'),extra:pin('','health'),beacon:pin('Amber beacon','goal')};
function fallback(){
 $('field').classList.add('no3d');$('fallback').hidden=false;
 for(const id of ['left','right','zoom','cinema'])$(id).disabled=true;
}
try{renderer=createRenderer($('diorama'),pins);if(!renderer)fallback();}catch(e){fallback();console.warn('3D renderer unavailable:',e.message);}
$('diorama').addEventListener('scene-fallback',fallback);
$('left').onclick=()=>renderer?.turn(-.23);
$('right').onclick=()=>renderer?.turn(.23);
$('zoom').onclick=()=>{zoom=!zoom;$('zoom').setAttribute('aria-pressed',String(zoom));$('zoom').textContent=zoom?'−':'+';};
function allTargets(key) {
 if(busy||s.result)return {};
 if(key==='move'||key==='jump')return Object.fromEntries(key==='move'?G.moves(s):G.jumpTargets(s));
 return Object.fromEntries(Object.keys(G.nodes).filter(at=>G.available(s,key,at)).map(at=>[at,[at]]));
}
function button(label,attr,onClick){
 const b=document.createElement('button');b.type='button';b.textContent=label;
 for(const [k,v] of Object.entries(attr))b.setAttribute(k,v);
 b.addEventListener('click',onClick);return b;
}
function update(){
 const {weather,phase,text}=G.forecast(s);
 $('field').dataset.weather=weather;
 setText('sky',phase+' · '+weather);setText('forecast',text);setText('round','Round '+s.turn);
 const turn=$('owner');let owner=s.result==='win'?'Mission complete':s.result?'Mission lost':busy&&turn.dataset.enemy==='true'?'Enemy turn':'Your turn';
 setText('owner',owner);$('owner').dataset.enemy=String(owner==='Enemy turn');
 setText('health',s.hp+' / 35 HP');$('meter').value=s.hp;
 setText('route',s.result==='win'?'Glassfen’s night crossing is secured.':s.result?'Restart the mission to try another route.':s.at==='beacon'?'Mara is at the beacon. Light it to finish.':weather==='Storm'?'The crossing is flooded. Take the ridge, freeze a route or leap to dry land.':'The boardwalk is shorter. The high ridge stays dry.');
 announce(notice||hints[mode]||'Choose an action or end the turn.');
 const list=$('resources');list.replaceChildren();
 for(const [text,ready] of [[s.moved?'Moved':'Move ready',!s.moved],[s.acted?'Action used':'Action ready',!s.acted],...(s.poison?[['Venom · '+s.poison+' rounds',false]]:[])]){
  const tag=document.createElement('span');tag.textContent=text;if(ready)tag.className='ok';list.append(tag);
 }
 targets=allTargets(mode);
 const cd=$('commands'),prev=document.activeElement?.dataset?.command,prevTarget=document.activeElement?.dataset?.location;
 const buttons=Object.keys(captions).filter(k=>k!=='beacon'||s.at==='beacon').map(k=>{
  const b=button(captions[k],{'data-command':k,'aria-pressed':String(mode===k)},()=>{notice='';mode=k;update();});
  if(k in s.charge){const tip=document.createElement('small');tip.textContent=s.charge[k]+' left';b.append(tip);}
  b.disabled=!Object.keys(allTargets(k)).length;return b;
 });
 cd.replaceChildren(...buttons);
 const locationButtons=Object.keys(targets).map(id=>button(loc(id)+(G.foeAt(s,id)?' · '+G.foeAt(s,id).name:''),{'data-location':id},()=>use(id)));
 $('targets').replaceChildren(...locationButtons);
 if(prev)buttons.find(x=>x.dataset.command===prev&&!x.disabled)?.focus({preventScroll:true});
 if(prevTarget)locationButtons.find(x=>x.dataset.location===prevTarget)?.focus({preventScroll:true});
 $('end').disabled=busy;
 if(s.result)$('end').textContent='Play again';
 else if($('end').textContent.trim()!=='End turn →')$('end').replaceChildren('End turn ',Object.assign(document.createElement('span'),{textContent:'→'}));
}
function audio(key){if(!$('sound').checked||!effects[key])return;const a=effects[key];a.currentTime=0;a.play().catch(()=>{});}
function visual(event,actor,duration=timings[event.kind]||310){
 const ms=activeMedia.matches?Math.min(duration,110):duration;
 fx={...event,actor,t0:performance.now(),duration:ms};
 return new Promise(resolve=>setTimeout(resolve,ms));
}
async function use(id){
 if(!Object.hasOwn(targets,id)||busy||s.result)return;
 const e=G.act(s,mode,id);if(!e)return;const ticket=++sequence;
 save(s);notice=e.text;busy=true;update();
 if(e.kind==='move'||e.kind==='jump')audio(id.startsWith('plank')?'water':'land');
 if(e.kind==='lightning')audio('storm');
 await visual(e,'mara');if(ticket!==sequence)return;
 busy=false;fx=null;mode=s.at==='beacon'&&!s.acted?'beacon':s.moved&&!s.acted&&Object.keys(G.nodes).some(id=>G.available(s,'strike',id))?'strike':s.moved?'':'move';
 update();if(!$('end').disabled&&Object.keys(targets).length===0&&document.activeElement===document.body)$('end').focus({preventScroll:true});
}
async function end(){
 if(busy)return;if(s.result){restart();return;}
 const ticket=++sequence;
 const old=G.forecast(s).weather,next=structuredClone(s),events=G.end(next,{frames:true});
 save(next);
 $('owner').dataset.enemy='true';busy=true;update();
 for(const e of events){
  if(e.frame)s=e.frame;
  const foe=s.foes.find(f=>f.id===e.id);
  notice=e.kind==='enemy-move'?(foe?.name??'Enemy')+' moves to '+loc(e.path.at(-1))+'.':
   e.kind==='poison'?'Venom costs Mara '+e.damage+' HP.':
   e.kind==='enemy-burn'?(foe?.name??'Enemy')+' takes '+e.damage+' fire damage.':
   (foe?.name??'Enemy')+(e.kind==='spit'?' spits Venom':' charges')+' for '+e.damage+' damage.';
  update();
  await visual(e,e.id);if(ticket!==sequence)return;
 }
 s=next;
 if(G.forecast(s).weather!==old){notice=G.forecast(s).text;update();if(old==='Clear')audio('storm');await visual({kind:'weather',at:s.at});if(ticket!==sequence)return;}
 else if(!events.length)notice='';
 fx=null;busy=false;mode='move';$('owner').dataset.enemy='false';update();
}
function restart(){
 sequence++;busy=false;s=G.start();mode='move';notice='';fx=null;$('owner').dataset.enemy='false';save(s);update();
}
$('end').addEventListener('click',end);
$('fresh').addEventListener('click',restart);
let down=null;
$('diorama').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
$('diorama').addEventListener('pointercancel',()=>{down=null;});
$('diorama').addEventListener('pointerup',e=>{
 if(!down)return;
 const [x,y]=down;down=null;
 const dx=e.clientX-x,dy=e.clientY-y;
 if(Math.hypot(dx,dy)>10){if(Math.abs(dx)>Math.abs(dy)*1.5) renderer?.turn(clampDrag(dx));return;}
 const b=e.currentTarget.getBoundingClientRect(),at=renderer?.pick(e.clientX-b.left,e.clientY-b.top);if(at)use(at);
});
const clampDrag=dx=>Math.min(.6,Math.max(-.6,dx*.005));
let last=0;
function frame(now){
 if(renderer&&now-last>31){
  const {phase,weather}=G.forecast(s);
  renderer.render({s,phase,weather,targets,mode,fx,now,zoom,cinema:$('cinema').checked,reduce:activeMedia.matches});last=now;
 }
 requestAnimationFrame(frame);
}
document.body.dataset.renderer=renderer?.kind??'fallback';
update();requestAnimationFrame(frame);
