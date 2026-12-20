import {arch} from '../shrine/battle-ornaments.mjs';
import {item,equip} from './gear.mjs';
import {glyph} from './hud-art.mjs';
import {fieldArts} from './plunder.mjs';
import {recipes,labels,craft} from './workshop.mjs';
import {inlay} from './town-inlay.mjs';
import {artisan} from './town-faces.mjs';

const active='.pattern[aria-pressed=true]';
const art=id=>fieldArts.find(a=>a.id===id).label;
const voices={
 fenhide:'“See the little sun at the throat? My mother punched it from a ferry penny.”',
 ringguard:'“I bind the rim with wet hide. By dawn it grips tighter than any rivet.”',
 hornblade:'“Run your thumb along the blue line. That was the curve of the horn.”'
};

export function materials(p){
 return '<div class="mn-materials">'+Object.entries(labels).map(([id,label])=>
  '<div>'+inlay(id)+'<span>'+label+'</span><b>× '+p.materials[id]+'</b></div>').join('')+'</div>';
}

function collection(p,go,link){
 const entries={
  hide:'On or beside a fallen beast, use <b>'+art('skin')+'</b> once.',
  horn:'Take a hide from a ram in The Covered Wells or The Salvage Bell. You get the horn too.',
  shield:'Wound or interrupt a shield bearer. Stand beside them and use <b>'+art('steal')+'</b> before the shield breaks.',
  blade:'Once the shield is stolen or broken, use <b>'+art('steal')+'</b> beside the same foe.'
 };
 return '<p>Choose <b>Arts</b> in an Act III battle. <b>Win the battle</b> to bring the spoils home.</p>'+
  Object.entries(entries).map(([id,entry])=>'<div class="mn-source">'+inlay(id)+'<div><b>'+labels[id]+' × '+p.materials[id]+'</b><p>'+entry+'</p></div></div>').join('')+
  '<p>Steal from an adjacent archer for silver. You can equip a stolen sword or shield in Gear until you use it in a pattern.</p>'+
  '<div class="mn-actions">'+go(link('jobs')+'#bag',glyph('bag')+'Bag')+go(link('atlas'),glyph('map')+'Act III map','cut primary')+'</div>';
}

export function workshop({press,go,link,commit,open,dialog,start}){
 let selected=recipes.find(r=>r.id===start);
 const pattern=p=>selected??=recipes.find(r=>craft(p,r.id).ok)||recipes.find(r=>!p.crafted.includes(r.id))||recipes[0];
 function outfit(p){
  const r=pattern(p);
  return {...p,[r.slot]:r.id};
 }
 function caption(p){
  const r=pattern(p);
  return (p[r.slot]===r.id?'Equipped':'Preview')+' · '+r.name;
 }
 function patterns(p){
  return '<div class="patterns" role="group" aria-label="Choose a pattern">'+recipes.map(r=>{
   const done=p.crafted.includes(r.id),ready=!done&&craft(p,r.id).ok;
   const label=done?(p[r.slot]===r.id?'Equipped':'Owned'):r.cost+' silver';
   return press('pattern',r.id,inlay(r.id)+'<b>'+r.name+'</b><small class="'+(ready||done?'mint':'')+'">'+
    glyph(done?'confirm':'coin')+label+'</small>','pattern','aria-pressed="'+(selected===r)+'"'+(ready?' title="Ready to craft"':''));
  }).join('')+'</div>';
 }
 function render(p){
  const r=pattern(p),worn=p[r.slot]===r.id,done=p.crafted.includes(r.id),quote=craft(p,r.id);
  const npc='<aside class="mn-artisan"><span class="cameo"><img alt="" src="'+artisan+'">'+arch+'</span>'+
   '<div><b>Anka Kova</b> <small>· Armorer</small><blockquote>'+voices[r.id]+'</blockquote></div>'+
   press('sources','',glyph('info')+'<span>Find materials</span>','cut','aria-haspopup="dialog" aria-label="Find materials"')+'</aside>';
  const info='<section class="roll" aria-label="Pattern details" tabindex="0">'+npc+
   '<div class="bio"><small>'+r.slot+' slot</small><h2>'+r.name+'</h2><p>'+r.description+'</p></div>';
  if(done){
   const equipButton=worn?go(link('jobs')+'#gear-'+r.id,glyph('jobs')+'Gear','cut primary'):
    press('equip',r.id,glyph('equip')+'Equip','cut apply');
   return patterns(p)+info+'<p class="fine">Anka has made this piece for Mara. You can change it in Gear.</p></section>'+
    '<footer><span class="mint">'+glyph('confirm')+(worn?'Equipped':'Crafted')+'</span>'+equipButton+'</footer>';
  }
  const needs=Object.entries(r.needs).map(([id,n])=>{
   const have=p.materials[id];
   return '<div class="mn-ingredient">'+inlay(id)+'<span>'+labels[id]+'</span><b class="'+(have>=n?'mint':'gate')+'">'+
    have+' / '+n+'</b></div>';
  }).join('');
  const details='<div class="mn-needs"><small>Materials · Held / needed</small>'+needs+'</div>';
  const status=quote.ok?'<span class="mint">'+glyph('confirm')+'Ready to craft</span>':'<span class="gate">'+quote.reason+'</span>';
  const action=press('review',r.id,'Craft · '+r.cost+' silver','cut primary','aria-haspopup="dialog"'+
   ' aria-label="Craft '+r.name+' for '+r.cost+' silver"'+(quote.ok?'':' disabled'));
  return patterns(p)+info+details+'</section><footer>'+status+action+'</footer>';
 }
 function review(p,r,quote){
  const old=item(p[r.slot]),used=old.material&&r.needs[old.material]&&!quote.next.materials[old.material];
  const what=Object.entries(r.needs).map(([key,n])=>'<div>'+inlay(key)+labels[key]+' × '+n+'</div>').join('');
  return open('Craft '+r.name+'?',
   '<p>Anka will use these materials and <b>'+r.cost+' silver</b>.</p><div class="mn-payment">'+what+
   '<div>'+glyph('coin')+p.silver+' → '+quote.next.silver+' silver</div></div>'+
   '<p>Mara will equip '+r.name+' in place of '+old.name+'.'+(used?' This uses your last '+old.name+'.':'')+'</p>'+
   '<div class="mn-actions">'+press('close','','Cancel')+press('craft',r.id,'Craft &amp; equip','cut primary')+'</div>');
 }
 function choose(action,id,p,refresh){
  if(action==='sources')return open('Find materials',collection(p,go,link));
  const r=recipes.find(r=>r.id===id);
  if(!r)return;
  if(action==='pattern'){selected=r;return refresh()}
  if(selected!==r)return;
  if(action==='equip'&&p.crafted.includes(id))return commit(equip(p,r.slot,id),r.name+' equipped.',active);
  const quote=craft(p,id);
  if(action==='review'&&quote.ok)return review(p,r,quote);
  if(action==='craft'&&dialog.open&&dialog.querySelector('[data-do="craft"]')?.dataset.id===id){
   dialog.close();
   if(quote.ok)return commit(quote.next,r.name+' crafted and equipped.',active);
   refresh({focus:active});
  }
 }
 return {outfit,caption,render,choose,illustration:p=>pattern(p).id,fragment:()=>selected?.id};
}
