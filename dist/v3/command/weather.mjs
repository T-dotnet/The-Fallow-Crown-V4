// One weather readout for both sets of instruments. The schedule, terrain
// checks and numerical spell effects always come from the battle rules.
import {elemental,elementOf,outlook,soaked,weather,weatherEdition} from '../weather.mjs';
import {spiritName,spiritForecast} from '../spirits.mjs';
import {spiritOdds} from '../affinity.mjs';

const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const names={clear:'Clear',rain:'Rain',storm:'Storm',snow:'Snow',heat:'Heat'};
const cloud='<path d="M7 17a5 5 0 1 1 2.5-9.3A7.1 7.1 0 0 1 23 10a4 4 0 1 1 1 7Z" fill="#6887ad" stroke="#dcf3ff"/>'+
 '<path d="M6 13q1-3 5-2 2-7 9-4" stroke="#bce8ff" stroke-width="1.5"/>';
const shapes={
 clear:'<path d="M16 1l3 8 8-4-4 8 8 3-8 3 4 8-8-4-3 8-3-8-8 4 4-8-8-3 8-3-4-8 8 4Z" fill="#e99c43" stroke="#ffdb7d" stroke-width="1"/>'+
  '<circle cx="16" cy="16" r="7" stroke="#b95725" stroke-width="1.4" fill="#fff098"/>',
 rain:cloud+'<path d="M10 21l-3 6m11-6-4 9m11-9-3 6" stroke="#77ddff" stroke-width="3"/>',
 storm:cloud+'<path d="M17 11l-7 11h5l-2 8 11-13h-6l3-6Z" fill="#ffca41" stroke="#fff4b8" stroke-width="1.25"/>',
 snow:'<path d="M16 2v28M4 9l24 14M4 23 28 9M12 5l4 4 4-4M12 27l4-4 4 4M4 14l6-1-2-6m16 18-2-6 6-1M8 25l2-6-6-1m24-4-6-1 2-6" stroke="#9fe6ff"/>'+
  '<path d="M16 11l5 5-5 5-5-5Z" fill="#d4f7ff" stroke="#fff"/>',
 heat:'<path d="M16 2v3M5 6l3 3m19-3-3 3M2 14h3m22 0h3" stroke="#ffe281"/>'+
  '<path d="M8 18A8.3 8.3 0 1 1 24 18Z" fill="#e66032" stroke="#ffae52"/>'+
  '<path d="M4 23q6-3 12 0t12 0M6 28q5-2.5 10 0t10 0" stroke="#ffd484"/>',
 wet:'<path d="M16 2C14 9 6 14 6 20a10 10 0 0 0 20 0C26 14 18 9 16 2Z" fill="#359de4" stroke="#a9edff"/>'+
  '<path d="M10 19q-1 5 5 7" stroke="#f3ffff"/>'
};
export const skyArt=id=>'<svg aria-hidden="true" focusable="false" class="sky-art" viewBox="0 0 32 32" fill="none" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+shapes[id]+'</svg>';

function forecast(s,board){
 if(!weatherEdition()||!board)return;
 const info=outlook(s,board);
 if(!names[info?.now])return;
 const {now,next,inRounds}=info,round=s.round+inRounds;
 const when=names[next]?names[next]+' in '+inRounds+(inRounds===1?' round':' rounds')+' (round '+round+')':'No further change';
 return {...info,title:names[now],round,when};
}

export function skyDial(s,board,pane=false,open=false){
 const info=forecast(s,board);
 if(!info)return '';
 const {now,title,next,round,when,description}=info;
 const count=!s.result&&s.spirits?.length;
 const label='Weather · '+title+' now. '+when+'. '+description+
  (count?' '+count+' active '+(count===1?'spirit.':'spirits.')+' Open the forecast for targets.':'');
 const action=pane?' data-do="weather" aria-expanded="'+open+'"'+(open?' aria-controls="sky-report"':''):
  ' data-do="forecast" aria-haspopup="dialog"';
 return '<button type="button" class="sky-dial" data-sky="'+now+'"'+action+' aria-label="'+escape(label)+'" title="'+escape(label)+'">'+
  (count?'<span class="sky-count" aria-hidden="true">'+count+'</span>':'')+
  '<span class="sky-now">'+skyArt(now)+'<b>'+title+'</b></span>'+
  (names[next]?'<span class="sky-next">'+skyArt(next)+'<span>'+names[next]+'</span> R'+round+'</span>':'')+'</button>';
}

// Movement and earlier attacks can change the nearest fighter. Use exact
// damage where the act simulates defences and retargeting on a spare state.
function spirits(s,board,rules){
 const warnings=rules?.spiritForecast?.(s)??spiritForecast(s,board);
 const lines=warnings.map(({element,from,target,to,power,damage,life,friendly})=>{
  const u=s.units.find(u=>u.id===target);
  const cost=damage==null?power+' power':damage?'−'+damage+' HP':'Protected';
  return '<li data-element="'+element+'"><span>'+(friendly?'<b>Ally</b> ':'')+spiritName(element)+' · '+escape(from)+'</span>'+
   '<span data-side="'+u.side+'">→ '+escape(u.name)+' · '+escape(to)+'</span>'+
   '<span>'+cost+' · '+life+(life===1?' round':' rounds')+' left</span></li>';
 }).join('')+(s.spirits||[]).filter(v=>v.friendly&&!warnings.some(w=>w.id===v.id)).map(v=>
  '<li><span><b>Ally</b> '+spiritName(v.element)+'</span><span>Waiting for an exposed enemy</span><span>'+v.life+' left</span></li>').join('');
 const actor=s.units.find(u=>u.id===s.active&&u.side==='hero');
 const rates=s.spiritVersion===1&&actor?['fire','ice','storm'].map(element=>{
  const {chance,friendly}=spiritOdds(s,element,actor);
  return '<p>'+spiritName(element)+' · '+chance+'% summon · '+(friendly?friendly+'% friendly':'Neutral')+'</p>';
 }).join(''):'';
 return '<section class="sky-spirits" aria-label="Elemental spirits">'+
  (lines?'<strong>Nearest now · Spirits choose again at round end</strong><ul>'+lines+'</ul>':'')+
  '<details><summary>'+(s.spiritVersion===1?'Elemental spirits · 10% chance before bonuses':'Neutral spirits · 10% chance')+'</summary>'+
  (rates?'<strong>'+escape(actor.name)+' · Before skill bonuses</strong>'+rates:'')+
  '<p><b>Ember fox</b> · Aim fire at burning ground.</p>'+
  '<p><b>Crowned owl</b> · Aim ice at water, frozen ground or a Wet fighter.</p>'+
  '<p><b>Violet ram</b> · Cast lightning during a storm.</p>'+
  (s.spiritVersion===1?'<p>Matching jobs, weapons and skills raise the odds. The friendly percentage applies only when a spirit appears. A friendly spirit wears a green crown and automatically strikes the nearest exposed enemy, even during manual play.</p>':'')+
  '<p>One spirit of each kind can visit at once. Neutral spirits strike the nearest fighter on either side. Each light marks one strike left. They act at round end for three rounds.</p>'+
  '</details></section>';
}

export function skyReport(s,board,rules,pane=false){
 const info=forecast(s,board);
 if(!info)return '';
 const {now,title,next,when,description,nextDescription}=info;
 return '<section class="sky-report" id="sky-report" aria-label="Weather and spells"'+(pane?' tabindex="0"':'')+'>'+
  '<div>'+skyArt(now)+'<span><b>'+title+' now</b> '+escape(description)+'</span></div>'+
  (names[next]?'<div>'+skyArt(next)+'<span><b>'+escape(when)+'</b> '+escape(nextDescription)+'</span></div>':'')+
  spirits(s,board,rules)+
  '<p>Rain or water keeps a target Wet through the next round. Frozen foes miss one turn. Some bosses resist freezing.</p>'+
  '<p>Ice on frozen ground deals +2 damage. Fire on burning ground deals +2 to dry targets. Wet targets take 2 less fire damage.</p></section>';
}

export function condition(s,board,u,wet){
 if(!u?.hp||u.safe||s?.weatherVersion!==1||!weatherEdition())return '';
 if(u.frozen)return 'Frozen';
 return soaked(s,board,u,wet)?'Wet':'';
}

export function conditionSeal(value){
 return value?'<span class="sky-seal" data-condition="'+value+'" aria-hidden="true">'+skyArt(value==='Frozen'?'snow':'wet')+'</span>':'';
}

// The palette has no target yet. Ask about the sky alone, then let the
// resolver's actual preview supply terrain, immunities and the final total.
export function artCopy(s,board,o,text=o.reason||o.description){
 if(s?.weatherVersion!==1||!weatherEdition())return text;
 const type=elementOf(o.id);
 if(!type)return text;
 const effect=elemental(s,board,o.id,{});
 if(effect.blocked)return effect.note||text;
 if(!o.enabled||!effect.bonus&&!effect.freeze)return text;
 const sky=weather(s,board);
 const signed=(effect.bonus>0?'+':'−')+Math.abs(effect.bonus);
 const element=type==='storm'?'lightning':type==='fire'?'fire on dry foes':'ice';
 const note=effect.freeze?'Freezes Wet foes':signed+' '+element;
 return [names[sky],note,text].filter(Boolean).join(' · ');
}

export function targetState(s,board,at,wet,summary){
 if(!at||s?.weatherVersion!==1||!weatherEdition())return '';
 const label=condition(s,board,s.units.find(u=>u.hp&&u.at===at),wet);
 return label&&!summary.includes(label)?label:'';
}

// Keep spoken text and the probability itself on the resolver's wording.
// Only add emphasis to the exact label present in the rendered prediction.
export function chanceLabel(text){
 if(!text?.includes('%')||!weatherEdition())return text;
 return text.replace(/\b\d{1,2}% (?:Fire|Ice|Storm) spirit(?: · \d{1,2}% friendly if summoned)?/,
  '<em class="sky-chance">$&</em>');
}
