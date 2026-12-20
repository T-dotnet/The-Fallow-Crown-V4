// One result sheet for every act. Each campaign keeps its own routes,
// settlement and retry rules. The sheet is never allowed to grant loot.
import {victory,defeat} from './result-seals.mjs';
import {icon} from './icons.mjs';
const text=value=>String(value??'').replace(/[&<>"']/g,c=>({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[c]);
// The battle pages use <base>. A self-contained image resolves the gilt
// gradients and mirrored laurels in its own document, even when offline.
const emblem=won=>'<img width="288" height="48" alt="" src="data:image/svg+xml,'+
 encodeURIComponent(won?victory:defeat)+'">';
const gem='<i aria-hidden="true"></i>';

// The numbers here are settled gains. A failed write must never look
// like an award. V1 has a running JP balance rather than a JP payout.
// The optional crest is local artwork from the Heroic field. Keep it
// separate from the saved record, whose labels are always plain text.
export function winnings({silver,jp,balance,special}={},crest){
 const amount=(svg,caption)=>'<span>'+svg+text(caption)+'</span>';
 return [silver>0&&amount(icon('coin'),'+'+silver+' silver'),jp>0?amount(icon('jp'),'+'+jp+' JP'):
  balance!=null&&amount(icon('jp'),balance+' JP available'),special&&amount(crest||icon('crown'),special)].filter(Boolean).join('');
}

export function breakdown(label,inside,summary='',cls=''){
 if(!inside)return '';
 return '<details class="fc-fold '+cls+'"><summary><span>'+text(label)+
  (summary?'<small>'+text(summary)+'</small>':'')+'</span></summary><div class="fc-inside">'+inside+'</div></details>';
}

// Only locally generated campaign controls, reward markup and the optional
// Heroic seal are passed as HTML. The chapter and warning are plain text.
export function resultSheet({won,id,title,chapter,caption,copy='',error='',gains='',highlight='',awardIcon='',close='',
 primary,secondary='',extra='',label='Battle details',challenge=''}){
 return '<div class="fc-result" data-outcome="'+(won?'win':'loss')+'">'+
  '<div class="fc-crest">'+emblem(won)+'</div>'+
  '<h2 id="'+id+'">'+text(title||(won?'Victory':'Defeat'))+'</h2>'+
  '<div class="fc-battle">'+gem+text(chapter)+gem+'</div>'+
  (caption?'<div class="fc-caption" id="ch-note">'+text(caption)+'</div>':'')+
  (error?'<div role="alert" class="fc-caution">'+text(error)+'</div>':'')+
  (copy?'<div class="fc-copy">'+text(copy)+'</div>':'')+
  (!error&&gains?'<div class="fc-gains" aria-label="Rewards">'+gains+'</div>':'')+
  (!error&&highlight?'<div class="fc-award">'+(awardIcon?icon(awardIcon):'')+'<span>'+text(highlight)+'</span></div>':'')+
  '<div class="fc-actions">'+primary+secondary+'</div>'+
  (error?'':challenge)+breakdown(label,extra)+
  (close?'<div class="fc-dismiss">'+close+'</div>':'')+'</div>';
}
