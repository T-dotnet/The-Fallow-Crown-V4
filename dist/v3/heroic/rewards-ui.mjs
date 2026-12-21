import {icon} from '../../shrine/icons.mjs';
import {illustratedRoot} from '../routes.mjs';
import {byId} from '../../lantern/story.mjs';
import {openPlaceHint} from '../../lantern/kit-seats.mjs';
import {tablet} from '../summons/icons.mjs';
import {rewardPlate} from './rewards-plates.mjs';
import {normalizeRewards,heroicSet,rewardSeats,rewardSlots,rewardNote,sets} from './rewards.mjs';

const title=key=>key[0].toUpperCase()+key.slice(1);
const choose=(action,id,active,inner)=>'<button type="button" data-rq="'+action+'" data-key="'+id+'" aria-pressed="'+active+'">'+inner+'</button>';
const label=(key,name)=>'<div class="hq-'+key+'" role="group" aria-label="'+name+'">';
function cards(item,record,seat,members,earned){
 const {gear}=record;
 return '<div class="hq-trio">'+rewardSlots.map(slot=>{
  const owner=rewardSeats.find(s=>gear[s]?.[slot]===item.id);
  const worn=heroicSet(gear[seat]?.[slot])?.[slot];
  const same=owner===seat;
  const text=(same?'Remove from ':owner?'Move to ':'Equip on ')+members[seat].name;
  const note=owner?'Worn by '+members[owner].name:earned?'Available':'Locked';
  const swap=!same&&worn?'Replaces '+worn+'.':'';
  return '<article class="hq-item" data-piece="'+slot+'">'+
   '<div class="rq-icon hq-icon"><i class="rq-medal">'+rewardPlate(item.id,slot)+'</i></div>'+
   '<div class="hq-detail"><small>'+title(slot)+' · '+title(item.element)+'</small><h2>'+item[slot]+'</h2>'+
   '<p>'+rewardNote(item.id,slot)+'</p></div>'+
   '<div class="hq-action"><small>'+icon(earned?'confirm':'lock')+note+(earned&&swap?' · '+swap:'')+'</small>'+
   (earned?'<button type="button" data-rq="wear" data-key="'+slot+'" data-worn="'+same+'" aria-label="'+
    text+' · '+item[slot]+'">'+icon(same?'left':'confirm')+text+'</button>':'')+'</div></article>';
 }).join('')+'</div>';
}

export function cabinet(profile,id,seat,members,chapter){
 const item=heroicSet(id);
 if(!item||!rewardSeats.includes(seat))return '';
 const record=normalizeRewards(profile.heroic);
 const earned=record.cleared.includes(id);
 const source=byId(id).title;
 const viewer=illustratedRoot()+'summons/?back=relics&amp;from='+(byId(chapter)?.id||'quarry')+'&amp;panel=heroic&amp;reward='+id+'#'+item.order;
 const origin='Heroic · '+source;
 const hint=members[seat].empty?openPlaceHint:'Each place keeps one Heroic piece per slot alongside its usual gear.';
 return '<section class="hq-cabinet" aria-label="Heroic rewards" data-set="'+id+'">'+
  label('sets','Choose a Heroic battle')+sets.map(entry=>{
   const won=record.cleared.includes(entry.id);
   return choose('hunt',entry.id,entry.id===id,tablet(entry.order)+'<span>'+(entry.short||entry.title.split(',')[0])+
    '<small data-won="'+won+'">'+icon(won?'confirm':'lock')+(won?'Earned':'Locked')+'</small></span>');
  }).join('')+'</div>'+
  '<article class="hq-call" aria-live="polite"><div>'+
   '<small>'+origin+' · Summon</small><h2>'+item.title+'</h2>'+
   '<p>'+item.effect+'</p><strong>3 AP · 2 Focus · Once per battle</strong>'+
   (!earned?'<p class="hq-gate">'+icon('lock')+'Win this Heroic battle to claim all four rewards.</p>':'')+
  '</div><a class="hq-watch" aria-label="Watch '+item.title+'" href="'+viewer+'">'+icon('play')+'Watch</a></article>'+
  label('places','Choose a wearer')+rewardSeats.map(s=>{
   const {portrait,name,empty}=members[s];
   const count=Object.keys(record.gear[s]||{}).length;
   return choose('wearer',s,seat===s,(empty?'<b aria-hidden="true">+</b>':'<img alt="" src="'+portrait+'">')+
    '<span>'+name+'<small>'+count+' / 3</small></span>');
  }).join('')+'</div><p class="hq-hint">'+hint+'</p>'+
  cards(item,record,seat,members,earned)+'</section>';
}
