import {companyLink} from '../v4/company/routes.mjs';
import {isV4} from '../v3/routes.mjs';
// Keep the notice separate from campaign data and manual slots.
export function welcome(ctx){
 const key='fallow.v4.varda.welcome.1';
 try{if(localStorage.getItem(key))return}catch{}
 const panel=document.createElement('dialog');
 panel.id='varda-welcome';
 panel.setAttribute('aria-labelledby','varda-news');
 panel.innerHTML='<small>ACT III · A QUEEN FOR AN HOUR</small><h2 id="varda-news">What’s new in Varda</h2>'+
  '<p><b>Steal.</b> Open Arts beside a foe to take silver. Wound or interrupt a guard to steal his shield, then take his sword.</p>'+
  '<p><b>Break shield.</b> Smash a guard’s shield instead. Further hits deal 3 extra damage.</p>'+
  '<p><b>Take hide.</b> Stand on or beside a fallen beast. Rams also yield a horn. Win to keep your loot, then craft gear at the Gilt Hide.</p>'+
  '<p><b>Gems.</b> Fit your four starting stones in '+(isV4()?'Company':'the Royal Vestry')+'. Weapons boost matching attacks and armour halves matching damage.</p>'+
  '<footer><button class="cut primary" autofocus>Enter Varda</button><a class="cut">Fit gems</a></footer>';
 panel.querySelector('a').href=isV4()?companyLink(ctx.link('jobs'),location.pathname+location.search)+'#gems':ctx.link('jobs')+'#gems';
 const dismiss=()=>{try{localStorage.setItem(key,'seen')}catch{}panel.remove()};
 panel.querySelector('button').onclick=()=>panel.close();
 panel.addEventListener('close',dismiss);
 panel.querySelector('a').onclick=()=>{try{localStorage.setItem(key,'seen')}catch{}};
 panel.onkeydown=e=>e.stopPropagation();
 document.body.append(panel);
 panel.showModal();
}
