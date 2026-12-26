import * as field from '../../v2/edition.mjs';
import {frameCourt} from '../../v2/framing.mjs';
import {icon} from '../../shrine/icons.mjs';
import {briefing} from './battle-conditions.mjs';
import {dialogueButton} from '../../v5/dialogue.mjs';

// Frame the live miniature behind a native dialog without changing the
// player's camera, HUD measurements or saved formation.
export function battleIntro(canvas,ui,redraw){
 const root=canvas.closest('#play'),doc=canvas.ownerDocument;
 const dialog=doc.createElement('dialog');
 dialog.id='battle-intro';
 dialog.setAttribute('aria-labelledby','intro-order intro-title intro-site');
 dialog.setAttribute('aria-describedby','intro-goal intro-rule');
 dialog.innerHTML=`<div class="intro-text">
  <div class="intro-seal" aria-hidden="true"></div>
  <p id="intro-order"></p>
  <h1 id="intro-title"></h1>
  <p id="intro-site"></p>
  <div class="intro-divider" aria-hidden="true"></div>
  <div id="intro-goal"><h2></h2><p></p></div>
  <p id="intro-rule"></p>
  <button type="button" autofocus>Begin battle</button>
 </div>`;
 const get=selector=>dialog.querySelector(selector);
 const seal=field.board.heroic?'crown':field.chapter?.contract?'book':
  ({glassfen:'beacon',ferry:'lantern',archive:'book',gate:'guard',bell:'tide',
    scales:'guard',weir:'frost',hospice:'heart',lastkey:'heart',
    quarry:'mallet',rimeway:'frost',stormlift:'lightning',firebird:'ember',
    rampart:'guard',seedvault:'tide',daybreak:'crown'})[field.mapId]||'strike';
 get('.intro-seal').innerHTML=icon(seal);
 // Long Heroic names can wrap onto a second line on a phone. Reserve the
 // measured inscription, including after rotation or a late font swap.
 const text=get('.intro-text');
 let height=0;
 function measure(){
  height=text.offsetHeight;
  dialog.style.setProperty('--inscription',height+'px');
  redraw();
 }
 const observer=new ResizeObserver(measure);
 function show(){
  if(dialog.open)return;
  const {act,number,title,heroic,victory,limit,rule}=briefing(field,ui.state);
  get('#intro-order').textContent=act+'  ✦  '+number;
  get('#intro-title').textContent=title;
  get('#intro-site').textContent=[ui.state.hard&&'Hard',heroic&&'Heroic · '+heroic,canvas.dataset.renderer==='canvas'&&'2D tactical view'].filter(Boolean).join(' · ');
  get('#intro-goal h2').textContent=limit?'Win within '+limit+' rounds':'Victory condition';
  get('#intro-goal p').textContent=victory;
  get('#intro-rule').textContent=rule;
  dialog.dataset.reduce=String(ui.reduce);
  doc.body.append(dialog);
  root.classList.add('introducing');
  dialog.showModal();
  measure();
  observer.observe(text);
 }
 function hide(){
  observer.disconnect();
  dialog.close();
  dialog.remove();
  root.classList.remove('introducing');
 }
 function begin(){
  hide();
  canvas.focus({preventScroll:true});
  redraw();
 }
 const start=get('button[autofocus]');
 start.addEventListener('click',begin);
 dialogueButton(start,field.chapter,field.board,true);
 dialog.addEventListener('cancel',event=>{event.preventDefault();begin()});

 // frameCourt normally reserves at least 60% of the width for the board.
 // On a short landscape phone the inscription needs a little more space.
 function view([w,h],cam){
  const stacked=w<=h*1.1;
  const left=stacked?w*.035:w<900?w*.48:w*.4,right=w*.035;
  const zoom=Math.min(1,(w-left-right)/(.6*w));
  return frameCourt(w,h,{...cam,zoom,x:0,z:0},{
   left:right+(left-right)/zoom,right,top:h*.035,
   bottom:stacked?Math.min(h*.72,(height||h*.47)+h*.025):h*.035
  });
 }
 return {show,hide,view,get open(){return dialog.open}};
}
