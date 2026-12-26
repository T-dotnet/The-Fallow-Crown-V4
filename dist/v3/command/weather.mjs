import {miniature} from '../../shrine/icons.mjs';
// One weather readout for both sets of instruments. The schedule, terrain
// checks and numerical spell effects always come from the battle rules.
import {elemental,elementOf,outlook,soaked,weather,weatherEdition} from '../weather.mjs';
import {spiritName,spiritForecast} from '../spirits.mjs';
import {spiritOdds} from '../affinity.mjs';

const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const names={clear:'Clear',rain:'Rain',storm:'Storm',snow:'Snow',heat:'Heat'};
const skies=Object.fromEntries([...Object.keys(names),'wet'].map(id=>[id,miniature(id,'sky-art')]));
export const skyArt=id=>skies[id]||skies.clear;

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
 const label=condition(s,board,s.units.find(u=>u.hp&&!u.swallowed&&u.at===at),wet);
 return label&&!summary.includes(label)?label:'';
}

// Keep spoken text and the probability itself on the resolver's wording.
// Only add emphasis to the exact label present in the rendered prediction.
export function chanceLabel(text){
 if(!text?.includes('%')||!weatherEdition())return text;
 return text.replace(/\b\d{1,2}% (?:Fire|Ice|Storm) spirit(?: · \d{1,2}% friendly if summoned)?/,
  '<em class="sky-chance">$&</em>');
}
