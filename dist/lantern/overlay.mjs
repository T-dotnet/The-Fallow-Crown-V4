import {isV5} from '../v5/film/edition.mjs';
import {reactionHelp} from '../v5/reactions.mjs';
import {movementGuide} from '../v5/move-preview.mjs';
// Load ./overlay.css after ./hud.css. The caller owns ui.open and routing.
// Use one modal for the entire battle so a repaint never stacks dialogs.
import {breakdown,resultSheet,winnings} from '../shrine/battle-result.mjs';
import {purseFor} from './economy.mjs';
import {trainingReward} from './training.mjs';
import {job} from '../varda/gear.mjs';
import {details} from './details.mjs';
import {esc,parts} from './hud-orders.mjs';
import {glyph} from './hud-signs.mjs';
import {byId,names} from './story.mjs';
import {squad,unit} from './roster.mjs';
import {gems} from './gems-core.mjs';
import {prize} from './honours.mjs';
import {gemArt} from './gems-art.mjs';
import {choice,emblem,prizes} from '../v3/heroic/choice.mjs';
import {graphicsName,battleMapsName} from '../v5/graphics.mjs';
import {blurRow,blurNotice} from '../v3/lens/controls.mjs';
import {dialogueButton} from '../v5/dialogue.mjs';

const tactic=boss=>boss.order==='hunger'?
 'Each wheel interrupts one claw. Cast Storm along the running mill race. Once the wolf is exposed, dodge Devour. If it misses everyone, the wolf loses HP.':boss.challenge;
const act=c=>c.siege||c.diorama?c.subtitle:c.dungeon?'Floor '+c.number+' of 15':'Act '+(c.act===4?'IV':'V');
const route=(id,label,mark,attrs='')=>'<button type="button" data-go="'+id+'" '+attrs+'>'+glyph(mark)+label+'</button>';
const dismiss=label=>'<button type="button" data-close aria-label="'+esc(label)+'">'+glyph('close')+'</button>';
const top=(title,sub)=>'<header class="page-heading"><div><small>'+esc(sub)+'</small><h2 id="lo-title">'+esc(title)+'</h2></div>'+
 dismiss('Close')+'</header>';
const levels={auto:'Adaptive',high:'Ultra',low:'Low'};
const settings=[['sound','Sound','sound'],['reduce','Reduce motion','leaf'],['cinema','Camera cuts','video'],
 ['fast','Fast play','play'],['threats','Threats','enemy'],['grid','Grid','tiles']];
const switches=settings.map(([key])=>key),v3Switches=[...switches,'blur'];
const navigation=[['save','Save','save'],['load','Load','load'],['diary','Diary','quill'],
 ['jobs',isV5()?'Company':'Jobs','jobs'],['gems','Gems','magic'],['relics','Reliquary','crown'],['village','Village','home'],['atlas','Map','map']];

function settingsMarkup(ui){
 return '<div class="lo-options" role="group" aria-label="Battle settings">'+settings.map(([key,label,icon])=>
  '<button type="button" data-toggle="'+key+'">'+glyph(icon)+'<span>'+label+'</span><b></b></button>').join('')+
  blurRow(ui,glyph('inspect'),true)+
  '<button type="button" data-toggle="quality">'+glyph('sun')+'<span>Detail</span><b aria-live="polite"></b>'+glyph('right')+'</button></div>';
}
function settingsState(dialog,ui){
 const third=typeof ui.blur==='boolean';
 if(third){
  const note=dialog.querySelector('#v3-blur-note'),text=blurNotice(ui);
  if(note.textContent!==text)note.textContent=text;
  const style=dialog.querySelector('[data-toggle="graphics"] b');
  if(style&&style.textContent!==graphicsName())style.textContent=graphicsName();
  const maps=dialog.querySelector('[data-toggle="battle-maps"] b');
  if(maps&&maps.textContent!==battleMapsName())maps.textContent=battleMapsName();
 }
 for(const key of third?v3Switches:switches){
  const button=dialog.querySelector('[data-toggle="'+key+'"]'),on=!!ui[key];
  if(button.getAttribute('aria-pressed')===String(on))continue;
  button.setAttribute('aria-pressed',String(on));
  button.querySelector('b').textContent=on?'On':'Off';
  if(key==='sound')button.querySelector('svg').outerHTML=glyph(on?'sound':'muted');
 }
 const level=Object.hasOwn(levels,ui.quality)?ui.quality:'auto';
 const next={auto:'high',high:'low',low:'auto'}[level],button=dialog.querySelector('[data-toggle="quality"]');
 if(button.dataset.level===level)return;
 button.dataset.level=level;
 button.title='Switch to '+levels[next];
 button.querySelector('b').textContent=levels[level];
}
const askRestart=()=>'<button type="button" data-ask>'+glyph('replay')+'Restart battle</button>';
function menu(s,c,rules,ui){
 const objective=rules.objective(s);
 const order=s.turnOrder==='party'?
  'Choose any ready hero by portrait, figure or number key. The crown marks who has command. Each diamond on a portrait shows 1 AP. Switching heroes closes Undo. Guard finishes one hero. End round sends the whole company to the enemy phase.':
  'Read the portraits from left to right. Now marks the hero in command. Tap another portrait or press its hero’s number to inspect without switching. Spend all AP, Guard or End turn to let the next fighter act.';
 return top(c.title,parts(act(c),'Round '+s.round+' / '+s.limit))+
  '<div class="page-body"><details class="lo-guide"'+(ui.guide?' open':'')+'><summary>'+esc(objective)+'</summary><p>'+esc(c.tip)+'</p>'+
   '<p>'+order+'</p><p>Choose an order and a lit tile, then tap it again or Confirm. Use Tiles to reach a crowded square. Strike or Guard to recover Focus.</p>'+
   movementGuide(s)+(s.reactions?'<p>'+reactionHelp+'</p>':'')+
   '<p>Press 1–'+(c.diorama==='bloom'?4:3)+' for your heroes and I to inspect the fighter under the cursor. Use the arrow keys to aim, Enter to preview and Enter again to confirm. Esc cancels an order. Shift+A starts Auto and Esc stops it.</p></details>'+
  (c.dungeon?'<nav aria-label="'+(c.siege||c.diorama?'Castle Siege':'Dungeon')+'">'+route('atlas','Leave and save','map')+'</nav>'+settingsMarkup(ui)+(c.fieldOnly?askRestart():''):
  '<nav aria-label="Campaign">'+navigation.map(args=>route(...args)).join('')+'</nav>'+settingsMarkup(ui)+
  askRestart())+'</div>'+
  '<footer><button type="button" data-close class="resolve" data-primary>'+glyph('play')+'Resume</button></footer>';
}
function check(c){
 return top('Restart battle?',c.title)+'<div class="page-body"><p>Restarting clears the orders you have given in this battle.</p></div>'+
  '<footer><button type="button" class="resolve" data-back data-primary>Keep playing</button>'+
  '<button type="button" data-restart>'+glyph('replay')+'Restart</button></footer>';
}
const reward=(icon,label,text)=>'<div class="lo-reward"><i>'+icon+'</i><div><b>'+esc(label)+'</b><p>'+esc(text)+'</p></div></div>';
function progress(s,win,settlement){
 const earned=settlement?.training;
 if(settlement&&!earned)return '';
 const school=job(earned?.id||unit(s,'mara')?.loadout?.job||'warden');
 const gain=earned?.gain??trainingReward(win?'win':'loss');
 const label=school.name+' · '+(gain?'+'+gain+' JP':'JP limit reached');
 const mark=glyph('job-'+school.id);
 if(!earned)return reward(mark,label,isV5()?'Open Company to learn skills.':'Open Jobs to learn skills.');
 const {from,to,remaining,opened}=earned;
 const level=to>from?'Rank up · '+from+' → '+to:'Rank '+to;
 const next=remaining?remaining+' XP to rank '+(to+1):'Highest rank';
 const unlocks=opened.length?'<p class="lo-unlocks"><strong>'+(opened.length===1?'New job':'New jobs')+'</strong> '+
  opened.map((id,i)=>'<span>'+esc(job(id).name)+(i<opened.length-1?',':'')+'</span>').join(' ')+'</p>':'';
 return '<div class="lo-reward lo-training"><i>'+mark+'</i><div><b>'+esc(label)+'</b><p>'+
  (to>from?'<strong>'+level+'</strong>':level)+' · '+next+'</p>'+unlocks+'</div></div>';
}
function honours(c,profile,first,points,loot){
 if(!profile.cleared?.includes(c.id))return '<p class="lo-alert">This victory has not been saved.</p>';
 const gem=gems.find(g=>g.district===c.id),gift=prize(c.id);
 const items=['hide','horn','shield','blade'].filter(k=>loot?.[k]).map(k=>loot[k]+' × '+k).join(' · ');
 if(items)points+=reward(glyph('bag'),'Field loot',items);
 const purse=reward(glyph('coin'),(purseFor(c.id,!first)+(loot?.silver||0))+' silver','Purse · '+profile.silver+' silver');
 const jewel=gem?reward(gemArt(gem.id),'Gem · '+gem.name,'Fit this '+names[gem.element].toLowerCase()+' gem at the Jeweller.'):'';
 const relic=gift?reward(glyph(gift.mark),'Relic · '+gift.relic,gift.perk)+
  reward(glyph(gift.order),'Summon · '+gift.label,gift.effect):'';
 return '<section class="lo-spoils"><h3>'+(first?'New rewards':'Rewards earned')+'</h3>'+points+purse+jewel+relic+'</section>';
}
function invitation(mode,first){
 if(!mode?.ready)return '';
 const {boss,won,id,alternate}=mode;
 const label=won?'Heroic victory recorded':first?'Heroic unlocked':'Heroic available';
 const story=alternate?'<p class="lo-alternate">The Standard ending and epilogue play first. Then face the wolf for an alternate ending. Your Standard story stays intact.</p>':'';
 const offer='<section class="lo-challenge">'+emblem(boss.order)+'<div><small>Optional battle</small>'+
  '<h3>'+esc(boss.name)+'</h3><p>'+esc(boss.objective)+'</p></div>'+story+
  route('challenge',alternate?'Challenge the wolf':'Challenge '+esc(boss.name.split(',')[0]),'crown')+
  '<details><summary>'+(won?'Heroic prizes earned':'Four Heroic prizes')+'</summary>'+prizes(id)+'</details></section>';
 return breakdown(label,offer,boss.name,'fc-challenge');
}
function trialResult(mode,win,first,caption,warning,points){
 const {id,boss,won,alternate}=mode;
 const saved=win&&won&&!warning;
 const earned=saved?'<section class="lo-spoils"><h3>'+(first?'Four Heroic prizes':'Heroic prizes earned')+'</h3>'+
  prizes(id)+points+'<p class="lo-next">'+(alternate?'Your Standard ending and epilogue are unchanged. ':'')+
  'Fit your prizes at the Reliquary after the ending.</p></section>':'';
 const retry='<button type="button" class="resolve" data-primary data-restart>'+glyph('replay')+'Retry Heroic</button>';
 const action=saved?route('ending',alternate?'Play alternate ending':'Play Heroic ending','video','class="resolve" data-primary data-ending'):
  win?route('atlas','Map','map','data-primary'):retry;
 return resultSheet({won:win,id:'lo-title',chapter:boss.name,title:win?'Heroic victory':'Heroic defeat',
  caption,copy:win?'':boss.objective,error:warning||(win&&!won?'This victory has not been saved.':''),
  gains:saved?winnings({special:first?'Four Heroic prizes':'Heroic prizes earned'},glyph(boss.order)):'',
  primary:action,secondary:win&&!saved?'':route('atlas','Map','map'),
  extra:win?earned:'<section class="lo-spoils"><p>'+esc(tactic(boss))+'</p>'+(warning?'':points)+'</section>',
  label:win?'View prizes':'Battle tips'});
}
// Below the river there is one way on. The hall keeps the spoils, the
// spare lamps and the choice of gifts.
function floorResult(s,c,win,settlement){
 const {floor,trial}=c.board,after=settlement?.after,failed=settlement?.saved===false;
 const heroes=squad(s).length,caption=win?parts('Round '+s.round,heroes+' '+(heroes===1?'hero':'heroes')+' standing'):
  s.round>s.limit?'Time ran out after '+s.limit+' rounds.':'The company fell in round '+s.round+'.';
 const alone=after?.stage==='floor',last=!alone&&win&&floor===15,ended=!win&&after?.stage==='lost';
 if(c.siege||c.diorama)return resultSheet({won:win,id:'lo-title',chapter:c.subtitle+' · '+c.title,caption,title:win?c.board.words.taken:'Driven back',
  error:failed?'Could not save this result. Check storage or other open tabs.':'',copy:win?'':'Your company is unhurt. Try again.',
  primary:c.fieldOnly?route('again',win?'Play again':'Try again','replay','class="resolve" data-primary'):
   route(win?'atlas':'again',win?'Choose a battle':'Try again',win?'play':'replay','class="resolve" data-primary'),
  secondary:c.fieldOnly?route('atlas','Castle Siege','map'):win?route('again','Play again','replay'):route('atlas','Leave','map'),
  extra:'<section class="lo-spoils"><p>'+esc(c.tip)+'</p></section>',label:'About this battle'});
 const label=alone?win?'Choose a floor':'Try again':last?'See your victory':win?'Continue':ended?'See your run':'Return to the stairs';
 return resultSheet({won:win,id:'lo-title',chapter:'Floor '+floor+' · '+c.title,caption,
  title:last?'Dungeon cleared':win?trial?'Boss defeated':'Floor cleared':ended?'The run is over':'Floor lost',
  error:failed?'Could not save this result. Check storage or other open tabs.':'',
  copy:alone?win?'':'Your company is unhurt. Try this floor again.':win?trial?'The company recovers fully. All summons are ready again.':'':
   ended?'No lamps are left to light the way back.':'A spare lamp lights the way back. Try this floor again.',
  primary:route(alone&&!win?'again':'atlas',label,win?'play':'replay','class="resolve" data-primary'),secondary:alone&&!win?route('atlas','Choose a floor','map'):'',
  extra:'<section class="lo-spoils"><p>'+esc(c.tip)+'</p></section>',label:'About this floor'});
}
function result(s,c,win,profile,first,rules,settlement,mode,heroic){
 if(c.dungeon)return floorResult(s,c,win,settlement);
 const heroes=squad(s).length,round=Math.min(s.round,s.limit),next=byId(c.next);
 const caption=win?parts('Round '+round,heroes+' '+(heroes===1?'hero':'heroes')+' standing'):
  c.contract&&heroes?rules.hint(s):s.round>s.limit?'Time ran out after '+s.limit+' rounds.':'The company fell in round '+round+'.';
 const warning=settlement?.saved===false?'Could not save this result. Job progress and rewards are unconfirmed.':'';
 const points=heroic&&!settlement?.training?'':progress(s,win,settlement);
 if(mode&&heroic)return trialResult(mode,win,first,caption,warning,points);
 const error=warning||(win&&!profile.cleared?.includes(c.id)?'This victory has not been saved.':'');
 const continuation=c.contract?'Return to '+c.subtitle:next?'Next · '+act(next)+' · '+next.title:'The final scene';
 const ferry=c.id==='seedvault'&&s.evacuated?'Ferries saved · '+s.evacuated+' of 2. Each hero gains '+(3*s.evacuated)+' HP at the dam.':'';
 const earned=settlement?.training,gift=prize(c.id);
 const jp=earned?.gain??(settlement?0:trainingReward(win?'win':'loss'));
 const extras=win?error?'':honours(c,profile,first,points,s.loot)+'<p class="lo-next">'+esc(continuation)+'</p>':
  '<section class="lo-spoils"><p>'+esc(c.tip)+'</p>'+(error?'':points)+'</section>';
 const primary=win?route('ending',c.contract?'Finish request':next?'Continue':'Watch finale','play','class="resolve" data-primary data-ending'+(!c.contract&&next?' aria-label="Continue to closing scene"':'')):
  '<button type="button" class="resolve" data-primary data-restart>'+glyph('replay')+'Retry</button>';
 const standout=win&&gift?{highlight:'Summon · '+gift.label,awardIcon:gift.order}:
  earned?.opened?.length?{highlight:'New job · '+job(earned.opened[0]).name,awardIcon:'job-'+earned.opened[0]}:{};
 return resultSheet({won:win,id:'lo-title',chapter:c.title,caption,error,
  copy:win?error?'':ferry:c.goal,gains:winnings({jp,silver:win?purseFor(c.id,!first)+(s.loot?.silver||0):0}),...standout,
  primary,secondary:c.contract?route('village','Village','home'):route('atlas','Map','map'),
  challenge:win&&!error?invitation(mode,first):'',extra:extras,label:win?'View rewards':'Battle tips & progress'});
}

export function makeOverlay(root,{edition,board,rules,go,toggle,restart,close,fieldOnly=false}){
 const standard=board.chapter?{...board.chapter,board:board.dungeon,fieldOnly}:byId(board.id);
 const boss=board.heroic&&Number(edition)!==1&&choice(board.id)?.boss;
 const chapter=boss?{...standard,title:boss.name,goal:boss.objective,tip:tactic(boss)}:standard;
 root.innerHTML='<dialog id="paper" aria-labelledby="lo-title" class="lo-paper" data-version="'+(Number(edition)===1?1:2)+'"></dialog>';
 const dialog=root.querySelector('dialog');
 let open='',lastState,lastUnit,lastProfile,lastFirst,checking=false;
 const outcome=()=>open==='win'||open==='loss';
 function hide(){
  if(dialog.open)dialog.close();
  open='';checking=false;lastState=lastProfile=null;
 }
 function show(html,mode){
  dialog.dataset.section=mode;
  dialog.innerHTML=html;
  if(mode==='menu')dialogueButton(dialog.querySelector('[data-ask]'),chapter,board);
  if(!dialog.open)dialog.showModal();
  const primary=dialog.querySelector('[data-primary]')||dialog.querySelector('button');
  primary?.focus({preventScroll:true});
  dialog.scrollTop=0;
 }
 function paint(s,ui,profile={}){
  if(!['win','loss','menu','details'].includes(ui.open)){if(open)hide();return}
  const key=ui.unit?.id||ui.unit||s.active;
  if(dialog.dataset.reduce!==String(!!ui.reduce))dialog.dataset.reduce=String(!!ui.reduce);
  const rebuild=open!==ui.open||s!==lastState||!dialog.open||ui.open==='details'&&key!==lastUnit||
   (ui.open==='win'&&(profile!==lastProfile||ui.firstWin!==lastFirst));
  open=ui.open;lastState=s;lastUnit=key;lastProfile=profile;lastFirst=ui.firstWin;
  if(rebuild){
   checking=false;
   if(outcome()){
    const mode=Number(edition)!==1&&choice(board.id,profile);
    show(result(s,chapter,open==='win',profile,ui.firstWin,rules,ui.settlement,mode,board.heroic===true||s.heroic===true),open);
   }
   else if(open==='details'){
    const person=unit(s,key)||unit(s,s.active)||s.units[0];
    show(top('Unit details',chapter.title)+'<div class="page-body">'+details(s,person.id,board,rules)+'</div>',open);
   }else show(menu(s,chapter,rules,ui),open);
  }
  if(open==='menu'&&!checking)settingsState(dialog,ui);
 }
 function cancel(e){
  e.preventDefault();
  if(open&&!outcome())close();
 }
 function press(e){
  const button=e.target.closest('button');
  if(!button||!dialog.contains(button)||!open)return;
  const d=button.dataset;
  if(d.go)go(d.go,board.id);
  else if('restart' in d)restart();
  else if('close' in d||'back' in d)close();
  else if(d.toggle)toggle(d.toggle);
  else if('ask' in d){checking=true;show(check(chapter),'check')}
 }
 dialog.addEventListener('click',press);
 dialog.addEventListener('cancel',cancel);
 function destroy(){
  hide();dialog.remove();dialog.removeEventListener('click',press);dialog.removeEventListener('cancel',cancel);
 }
 return Object.assign(paint,{destroy});
}
