import {jobs,skill,signature,rank,job} from './jobs.mjs';
import {icon} from './icons.mjs';
import {metal,pennant,arch,divider,gildedSun,brocade,judgment} from './battle-ornaments.mjs';
import {commandMetal,rim,hinge,halo,panel,tome,purse,endFrame,turnBanner} from '../v2/command-art.mjs';
import {cell,goal,mapId,thresher} from './board.mjs';
import {threat,sealed,issue} from './encounter.mjs';
import {town} from './chronicle.mjs';
import {winterTown} from './winter-index.mjs';

import {demo} from './edition.mjs';
const portrait = new URL('./art/mara.webp', import.meta.url).href;
// Transparent character paintings can extend onto the battlefield. Keep
// the buttons' hit areas inside the deck, even above a very tall plume.
const paintings={
  mara:new URL('./art/combat-mara.webp',import.meta.url).href,
  mire:new URL('./art/combat-warden.webp',import.meta.url).href,
  thorn:new URL('./art/combat-thorn.webp',import.meta.url).href,
  extra:new URL('./art/combat-sentry.webp',import.meta.url).href,
};
const inscription=(id,src)=>paintings[id]
  ? '<img class="bh-cutout" src="'+paintings[id]+'" alt="" draggable="false">'
  : '<img class="bh-fresco" src="'+src+'" alt="" draggable="false">';
const railFor=vm=>!vm.s.boss&&(innerWidth>=721&&innerHeight>=501||innerWidth<=720&&innerWidth<=innerHeight);
const names = {
  move:'Move', jump:'Leap', strike:'Strike', bash:'Bash', magic:'Magic', guard:'Guard',
  lightning:'Lightning', frost:'Frost', ember:'Ember', lantern:'Lantern',
  parry:'Parry', counter:'Counter', dodge:'Dodge', beacon:'Light beacon', end:'End turn',
  bag:'Bag',arts:'Arts',
};
const supplies={
  tonic:['Tonic','Restore 10 HP','tonic'],
  salt:['Salt','Restore 1 Lightning and 1 Frost charge','salt'],
  balm:['Balm','Restore 6 HP and cure venom','balm'],
};
const roles={
  smith:['Millwright','Hammer','bash','Hit a foe and those around it'],
  scout:['Ice Scout','Hook','spear','Strike within two tiles'],
  archer:['Archer','Arrow','arrow','Shoot a foe within 5 tiles'],
  guard:['Guard','Ward','guard','Protect Mara within 3 tiles'],
  healer:['Healer','Mend','health','Heal an ally within 3 tiles'],
  mage:['Mage','Frost','frost','Freeze a foe or water within 4 tiles'],
};
const symbol={};
for(const [id,[label,,mark]] of Object.entries(supplies)){
  names['use-'+id]=label;symbol['use-'+id]=mark;
}
for(const [id,[,art,mark]] of Object.entries(roles)){
  names['move-'+id]='Move';names['art-'+id]=art;
  symbol['move-'+id]='move';symbol['art-'+id]=mark;
}
const activeAlly=vm=>vm.s.allies?.find(a=>'move-'+a.id===vm.mode||'art-'+a.id===vm.mode);
const moving=mode=>mode==='move'||mode==='jump'||mode.startsWith('move-');
const allyReady=(vm,a)=>vm.actions['move-'+a.id]||vm.actions['art-'+a.id];
const allyRisk=(vm,a)=>(vm.review?.allyRisk??vm.allyRisk)?.find(r=>r.id===a.id)?.amount??0;
for(const entry of jobs){const k=signature(entry.id);names[k.id]=k.id==='vesna'?'Vesna':k.name}
const groups = {
  arts:jobs.map(j=>signature(j.id).id),
  magic:['lightning','frost','ember','lantern'],
  guard:['parry','dodge','counter'],
  bag:Object.keys(supplies).map(k=>'use-'+k),
};
const camera = [
  ['left','Rotate left'],['right','Rotate right'],['reset','Centre battlefield'],
  ['focus','Focus active fighter'],['in','Zoom in'],['out','Zoom out'],
];
const clearText = str => String(str ?? '').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
})[c]);
const seal = (label,cmd,art=cmd,value='',extra='') =>
  '<button class="bh-seal" type="button" data-do="'+cmd+'" data-value="'+value+'" aria-label="'+
  clearText(label)+'" title="'+clearText(label)+'" '+extra+'>'+icon(art)+'</button>';

function tools(vm){
  const {sound}=vm;
  return '<div class="bh-tools">'+(vm.profile?'<button type="button" class="bh-jobs" data-do="jobs" aria-keyshortcuts="Shift+J" aria-label="Jobs, skills and gear · '+vm.profile.jp[vm.profile.job]+' JP" title="Jobs, skills and gear · Shift+J">'+icon('jobs')+'<span>Jobs<em>'+vm.profile.jp[vm.profile.job]+' JP</em></span></button>':'')+seal(sound?'Mute audio':'Enable audio','sound',sound?'sound':'muted','',
      'aria-pressed="'+!!sound+'"')+seal('Options','options')+'</div>';
}
const mapLink='<small class="bh-map-link">Map</small>';
// These are the original campaign bindings. The enamel is shared artwork only.
const hotkeys={move:'M',jump:'J',strike:'S',bash:'B',lightning:'L',frost:'F',ember:'R',parry:'P',dodge:'D',counter:'C'};
function coin(mark,charge){
  return '<span class="bh-glyph" aria-hidden="true">'+rim+mark+(charge!=null?'<b>'+charge+'</b>':'')+'</span>';
}
function weatherDial(vm,compact=false){
  const {s,weather={}}=vm;
  const {phase='Dusk',weather:sky='Clear',next,remaining,text}=weather;
  const later=next&&Number.isFinite(remaining)?next+(remaining===1?' next turn':' in '+remaining+' turns'):'';
  const label=['Turn '+s.turn,phase,sky,later,text].filter(Boolean).join(' · ');
  const turn='<span class="bh-round">Turn '+s.turn+'</span>';
  if(compact)return '<span class="bh-bell-time" role="img" title="'+clearText(label)+'" aria-label="'+clearText(label)+'">'+turn+
    (later?'<span class="bh-sky">'+icon(sky.toLowerCase())+'<i>›</i>'+icon(next.toLowerCase())+'<span>in </span>'+remaining+'</span>':'')+'</span>';
  return '<div class="bh-weather" role="img" title="'+clearText(label)+'" aria-label="'+clearText(label)+'">'+(sky==='Clear'?gildedSun:icon(sky.toLowerCase()))+
    '<div>'+turn+'<span class="bh-climate"> · '+clearText(sky)+'</span>'+
    '<div class="bh-weathertext">'+clearText(later||text||phase)+'</div></div></div>';
}

// Each seal echoes its physical shape on the colossus, even when the camera
// has turned away from the part or an arm is obscured by the nave.
const cuts={
  bell:'<path d="M5 23h22l-3-4-1-8c-1-7-13-7-14 0l-1 8zM13 26q3 6 6 0M16 3V1M8 17h16"/><path fill="currentColor" d="m16 9 2 4-2 2-2-2Z"/>',
  hammer:'<path d="M5 17 4 9l2-3h4l2-2h4l2 1h4l1 2h3l2 2-2 11-4 4v5H10v-5l-4-4zM10 7v7m6-9v7m6-5v7m-12 10h12"/><path fill="currentColor" d="m5 17 2-3h10v3l-5 1-3 3Z"/>',
  censer:'<path d="M5 18 15 3h2l10 15m-11-3V4m-12 14h24l-4 6-8 4-8-4ZM13 30h6M10 23h12"/><path fill="currentColor" d="m16 11 4 5h-8Z"/>',
  halo:'<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="8"/><path d="M16 1v5m0 20v5M1 16h6m18 0h6M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4"/><path fill="currentColor" d="m16 12 3 4-3 4-3-4Z"/>',
  heart:'<path d="m16 29-8-9-5-8 2-6 7-1 4 4 4-4 7 1 2 6-5 8ZM9 13l7-4 7 4-7 14Z"/><path fill="currentColor" d="m16 12 3 4-3 7-3-7Z"/>',
};
if(thresher)Object.assign(cuts,(await import('./thresher-board.mjs')).thresherCuts);
export const partIcon=id=>'<svg width="1em" height="1em" class="sigil bh-relic" aria-hidden="true" focusable="false" viewBox="0 0 32 32" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">'+cuts[id]+'</svg>';
const partNames=thresher?{hammer:'Sickle',censer:'Furnace',halo:'Fan',heart:'Drive'}:{hammer:'Fist',censer:'Censer',halo:'Halo',heart:'Heart'};
const patterns={slam:'Cross',incense:'Fire sweep',toll:'Ring',judgment:'Beam'};
function bellPart(vm,f,w,locked){
  const hot=w?.part===f.id,broken=f.hp<=0,shut=f.id==='heart'&&locked;
  const state=broken?'Broken':shut?'Sealed':f.hp+' / '+f.max;
  const label=f.name+' · '+f.at+' · '+(broken?'Broken':(shut?'Sealed · ':'')+f.hp+' of '+f.max+' HP')+
    (hot?' · '+w.name+' next':'');
  return '<button class="bh-part" type="button" data-do="part" data-key="'+f.id+'" data-value="'+f.id+
    '" aria-label="'+clearText(label)+'" title="'+clearText(label)+'" aria-pressed="'+(vm.selected===f.at)+'"'+
    (hot?' data-next aria-current="true"':'')+(broken?' data-broken':'')+(shut?' data-sealed':'')+'>'+
    partIcon(f.id)+'<span><strong>'+partNames[f.id]+'</strong><small>'+(shut?icon('lock'):'')+state+'</small></span>'+
    '<i><b style="width:'+100*f.hp/f.max+'%"></b></i></button>';
}
function bellHeader(vm){
  const {s}=vm,w=threat(s),locked=sealed(s);
  const left=s.foes.filter(f=>f.id!=='heart'&&f.hp>0).length;
  const objective=s.thresher?(locked?'Break '+left+' tool'+(left===1?'':'s')+' to expose the Drive':'Shatter the Drive'):locked?'Break '+left+' seal'+(left===1?'':'s')+' to expose the heart':'Heart exposed · Destroy it';
  const marked=w?.tiles.includes(s.at),active=w?.part;
  const protectedNow=marked&&(s.ward||s.guard==='dodge'||w.kind==='slam'&&s.guard==='parry'||
    w.kind==='incense'&&s.ice[s.at]||w.kind==='judgment'&&s.steam[s.at]&&!s.light);
  const exposed=(s.allies||[]).filter(a=>a.hp&&w?.tiles.includes(a.at)&&vm.allyRisk?.some(r=>r.id===a.id&&r.amount));
  const danger=marked&&!protectedNow&&vm.risk>0||exposed.length>0;
  const condition=!w?'Stopped':exposed.length?'Party at risk':!marked?'Outside':protectedNow?'Protected':danger?'Danger':'Marked';
  const stop=w?(active==='heart'?'Step out or use steam':'Break '+partNames[active]+' to cancel'):'No attack this turn';
  const forecast=w?w.name+' · '+w.damage+' base damage · '+(w.pattern||patterns[w.kind])+'. '+stop+'. '+w.note:'Attack stopped';
  return '<div class="bh-bell-title">'+
    '<button class="bh-title" type="button" data-do="book" data-value="map" title="Open Act map"><span class="bh-standard" aria-hidden="true">'+partIcon('bell')+'</span>'+
    '<span class="bh-objective"><strong>'+clearText(vm.chapter?.title||'The Drowned Bell')+mapLink+'</strong><span>'+objective+'</span></span></button>'+
    weatherDial(vm,true)+'</div>'+
    '<div class="bh-seals" role="group" aria-label="Boss weak points">'+
      s.foes.map(f=>bellPart(vm,f,w,locked)).join('')+'</div>'+
    '<div class="bh-intent" role="status" aria-atomic="true" aria-label="'+clearText(condition+'. '+forecast)+
      '" title="'+clearText(forecast)+'"'+(danger?' data-danger':'')+'>'+
      '<span class="bh-intent-top"><strong>'+(w?clearText(w.name):'Attack stopped')+'</strong>'+
      (w?'<span class="bh-base">'+w.damage+' base dmg</span>':'')+'</span>'+
      '<span class="bh-intent-tip"><b>'+condition+'</b>'+(w?' · '+(w.pattern||patterns[w.kind]):'')+
      '<span class="bh-stop">'+stop+'</span></span></div>'+tools(vm);
}
const face=id=>id==='mara'?portrait:new URL('./art/ally-'+id+'.jpg',import.meta.url).href;
const enemyArt=f=>new URL('./art/diary/'+mapId+(['mire','extra','thorn'].includes(f.id)?'-'+f.id:'')+'.webp',import.meta.url).href;
const paintedId=f=>mapId==='glassfen'?f.id:'';
// Orders can be interleaved freely. Show readiness and living opponents,
// not an initiative sequence the turn resolver doesn't actually promise.
function phase(vm){
  if(!railFor(vm))return '';
  const {s}=vm,ally=activeAlly(vm);
  const available=Object.entries(vm.actions).some(([k,v])=>v&&!k.includes('-'));
  const ready=Number(available)+(s.allies||[]).filter(a=>a.hp&&allyReady(vm,a)).length;
  const foes=s.foes.filter(f=>f.hp>0);
  const medal=(unit,isEnemy=false)=>{
    const main=unit===s,id=main?'mara':unit.id,name=main?'Mara Venn':unit.name;
    const now=main?!ally:ally===unit;
    const can=main?available:allyReady(vm,unit);
    let command='details',value=id;
    if(!isEnemy&&!vm.review){
      if(main&&ally||!main&&now){command='cancel';value=''}
      else if(!main&&can){command='choose';value=(vm.actions['move-'+id]?'move-':'art-')+id}
    }
    const action=command==='cancel'?'Return to Mara':command==='choose'?'Give orders':isEnemy?'Enemy':!unit.hp?'Fallen':!can?'Orders spent':'Ready';
    const risk=main?vm.review?.risk??vm.risk:!isEnemy?allyRisk(vm,unit):0;
    const title=clearText(name+' · '+unit.at+' · '+unit.hp+' / '+(unit.max??35)+' HP · '+action+(risk?' · Incoming −'+risk+' HP':''));
    const active=isEnemy?vm.selected===unit.at:now;
    const art=paintings[isEnemy?paintedId(unit):id]||(isEnemy?enemyArt(unit):face(id));
    return '<button type="button" class="bh-medal '+(isEnemy?'bh-watch':'bh-ready')+'" data-face="'+id+
      '" data-do="'+command+'" data-value="'+value+'" title="'+title+'" aria-label="'+title+'"'+
      (!main&&!isEnemy?' data-person="'+id+'"':'')+(active?' aria-current="true"':'')+
      (!isEnemy&&!can?' data-spent':'')+(risk?' data-danger':'')+(!unit.hp?' disabled':'')+'>'+
      '<span class="bh-cameo" style="background-image:url('+art+')" aria-hidden="true"></span>'+arch+
      '<i style="--health:'+100*unit.hp/(unit.max??35)+'%"></i>'+(active&&!isEnemy?icon('crown'):'')+'</button>';
  };
  return '<div class="bh-phase"><div class="bh-watchline" role="group" aria-label="Your turn · '+ready+' ready · '+foes.length+' opponents">'+
    '<div class="bh-company">'+medal(s)+(s.allies||[]).map(a=>medal(a)).join('')+'</div>'+
    (foes.length?divider+'<div class="bh-opposition">'+foes.map(f=>medal(f,true)).join('')+'</div>':'')+'</div></div>';
}
function header(vm){
  const {s}=vm;
  if(s.boss)return bellHeader(vm);
  const objective=mapId==='glassfen'?'Light the beacon at '+goal:
    vm.objective?clearText(vm.objective):'Light the amber beacon';
  return (demo?'<button class="bh-title" type="button" data-do="options" title="Demo settings">':
    '<button class="bh-title" type="button" data-do="book" data-value="map" title="Open Act map">')+
    '<span class="bh-standard" aria-hidden="true">'+pennant+'</span>'+
    '<span class="bh-objective"><strong>'+clearText(vm.chapter?.title||'Glassfen')+(demo?' · Demo':mapLink)+'</strong><span>'+objective+'</span></span></button>'+
    phase(vm)+'<div class="bh-headend">'+weatherDial(vm)+tools(vm)+'</div>';
}
function roster(vm,menu,ally){
  const {s}=vm;
  if(!(s.allies?.length||s.bag)||vm.review)return '';
  const companions=railFor(vm)?'':(s.allies||[]).map(a=>{
    const active=ally===a,ready=allyReady(vm,a);
    const title=a.name+' · '+roles[a.id][0]+' · '+a.hp+' / '+a.max+' HP · '+a.at;
    const risk=allyRisk(vm,a);
    const state=!a.hp?'Fallen':!ready?'Orders spent':active?'Return to Mara':'Give orders';
    const label=title+' · '+state+(risk?' · Incoming −'+risk+' HP':'');
    const key=(vm.actions['move-'+a.id]?'move-':'art-')+a.id;
    return '<button class="bh-companion" type="button" aria-pressed="'+active+'" data-person="'+a.id+
      '" data-do="'+(active?'cancel':'choose')+'" data-value="'+(active?'':key)+'" aria-label="'+
      clearText(label)+'" title="'+clearText(label)+'"'+(!ready&&!active?' disabled':'')+'>'+
      '<span class="bh-crest" style="background-image:url('+face(a.id)+')" aria-hidden="true"></span>'+
      '<span class="bh-friend"><b>'+clearText(a.name.split(' ')[0])+'</b>'+
      '<small>'+(a.hp?a.hp+(risk?'':' HP'):'Fallen')+(risk?'<em>−'+risk+'</em>':'')+'</small></span>'+
      '<i><span style="width:'+100*a.hp/a.max+'%"></span></i></button>';
  }).join('');
  const count=Object.values(s.bag||{}).reduce((a,b)=>a+b,0);
  const contents=s.usedItem?'Item already used this turn':count+' item'+(count===1?'':'s')+' in your bag';
  const gather=!demo&&!s.allies?.length&&s.turn===1&&!s.moved&&!s.acted&&!s.usedItem&&vm.profile?.roster;
  const hireLabel='Hire or assign companions in '+clearText(vm.chapter?.act===2?winterTown.name:town.name);
  const hire=gather?'<button type="button" class="bh-hire" data-do="book" data-value="town" '+
    'aria-label="'+hireLabel+'" title="'+hireLabel+'">'+
    hinge+coin(icon('armor'))+'<span>'+(gather.length?'Party':'Hire')+'</span></button>':'';
  return '<div class="bh-roster'+(railFor(vm)?' bh-fieldkit':'')+'" role="group" aria-label="Party and supplies">'+companions+hire+
    (s.bag?'<button type="button" class="bh-pack" data-do="submenu" data-value="bag" aria-label="Bag · '+contents+
      '" title="'+contents+'" aria-expanded="'+(menu==='bag')+'">'+hinge+(menu==='bag'?panel:'')+coin(purse)+
      '<span>Bag<small>'+(s.usedItem?'✓':count)+'</small></span></button>':'')+'</div>';
}
function readout(vm,menu){
  const {s,review}=vm;
  const ally=menu==='bag'?null:activeAlly(vm),unit=ally||s;
  const details=clearText(ally?.name||'Mara Venn')+' details';
  const max=unit.max ?? 35, hp=Math.max(0,Math.min(max,unit.hp));
  const risk=Math.max(0,Math.min(hp,ally?allyRisk(vm,ally):review?.risk ?? vm.risk ?? 0));
  const node=cell(unit.at);
  const label=s.steam?.[unit.at]?'Steam':s.fire?.[unit.at]?'Fire':s.ice?.[unit.at]?'Ice':
    !s.boss && node?.kind==='=' && vm.weather?.weather==='Storm'?'Flood':node?.name ?? '';
  const badges = ally?[]:[
    s.poison>0?'Venom '+s.poison:'',
    s.guard?names[s.guard]:'',
    s.light?'Lantern':'',s.ward?'Ward':'',
  ].filter(Boolean);
  const who=ally?.id||'mara';
  const emblem='<button type="button" data-do="inspect" data-value="'+who+'" class="bh-mara" aria-label="'+
    details+'" title="'+details+'"><span class="bh-painted">'+(ally||review?'':halo)+inscription(who,face(who))+'</span>';
  const tile=clearText(unit.at)+' · '+clearText(label)+(node?' · Height '+node.level:'');
  const pipState=(unit.moved?'Move spent':'Move ready')+', '+(unit.acted?'Action spent':'Action ready');
  const remaining=unit.moved?unit.acted?'Done':'Act left':unit.acted?'Move left':'Ready';
  return '<div class="bh-unit">'+emblem+'</button>'+
    '<div class="bh-health"><button type="button" class="bh-details" data-do="details" data-value="'+(ally?.id||'mara')+'" aria-label="'+
    details+' · '+tile+' · '+pipState+'" title="'+details+' · '+tile+' · '+pipState+'"></button><div class="bh-person"><strong>'+
    clearText(ally?.name||'Mara Venn').replace(/ (.+)/,'<span> $1</span>')+'</strong><span class="bh-hp">'+icon('health')+
    hp+'<span> / '+max+'<small> HP</small></span></span></div>'+
    '<div class="bh-meter" role="meter" aria-label="'+(ally?clearText(ally.name):'Mara')+'’s health" aria-valuenow="'+hp+
    '" aria-valuemin="0" aria-valuemax="'+max+'"><span style="width:'+100*hp/max+'%"></span>'+
    '<i style="left:'+100*(hp-risk)/max+'%;width:'+100*risk/max+'%"></i></div>'+
    '<div class="bh-foot"><span class="bh-location">'+clearText(unit.at)+'<span> · '+clearText(ally?roles[ally.id][0]:label)+'</span></span>'+
    (badges.length?'<span class="bh-badges">'+clearText(badges.join(' · '))+'</span>':
      '<span class="bh-pips" aria-label="'+pipState+
      '"><i class="'+(unit.moved?'spent':'')+'"></i><i class="'+(unit.acted?'spent':'')+'"></i><span class="bh-remaining">'+remaining+'</span></span>')+
      '</div></div>'+roster(vm,menu,ally)+'</div>';
}
function actionButton(vm,key,menu){
  const category=groups[key], active=category?category.includes(vm.mode):key===vm.mode;
  const shown=active&&category?vm.mode:key;
  const emblem=shown==='arts'?'skill':symbol[shown]||shown;
  const item=key.startsWith('use-')?key.slice(4):'';
  const ally=key.startsWith('art-')?activeAlly(vm):null;
  const charge=item?vm.s.bag[item]:ally?ally.charges:vm.s.charge?.[shown];
  const unavailable=!category&&!vm.actions[key];
  const reason=item?vm.s.usedItem?'Item spent':!charge?'Empty':'Full':
    ally?ally.acted?'Spent':charge===0?'Empty':'No target':'Spent';
  const shortcut=key.startsWith('move-')?'M':ally?'S':hotkeys[key];
  const detail=item?supplies[item][1]:ally?roles[ally.id][3]:skill(shown)?.description||
    (category&&!active?category.filter(id=>vm.actions[id]).map(id=>names[id]).join(', '):'');
  const title=names[key]+(key!==shown?' · '+names[shown]+' selected':'')+(detail?' · '+detail:'')+
    (charge!=null?' · '+charge+' left':'')+(unavailable?' · '+reason:'');
  return '<button class="bh-command" type="button" data-do="'+(category?'submenu':'choose')+'" data-value="'+key+
    '" aria-label="'+clearText(title)+'" title="'+clearText(title)+(shortcut?' ('+shortcut+')':'')+'" '+
    (shortcut?'aria-keyshortcuts="'+shortcut+'" ':'')+(category?'aria-expanded="'+(key===menu)+'"':'aria-pressed="'+active+'"')+
    (active?' data-current':'')+(unavailable?' disabled':'')+(names[shown].length>7?' data-long':'')+'>'+hinge+(active?panel:'')+
    coin(shown==='magic'?tome:icon(emblem),charge)+
    '<span class="bh-label">'+names[shown]+'</span>'+
    (unavailable?'<small>'+reason+'</small>':item?'<small>'+['+10 HP','+1 spells','+6 · Cure'][groups.bag.indexOf(key)]+'</small>':'')+'</button>';
}

function commands(vm,menu){
  const {actions,s}=vm;
  const ally=activeAlly(vm);
  const family=groups[menu] ?? [];
  const choices = menu==='bag'?family:family.length?family.filter(k=>actions[k]):ally?['move-'+ally.id,'art-'+ally.id]:
    [actions.beacon && 'beacon',actions.move && 'move',actions.jump && 'jump',
     actions.strike && 'strike',actions.bash && 'bash',...['arts','magic','guard'].filter(group=>
       !s.acted && groups[group].some(k=>actions[k])).map(group=>{
        const arts=groups.arts.filter(k=>actions[k]);
        return group==='arts'&&arts.length===1?arts[0]:group;
       })].filter(Boolean);
  const back=family.length?seal('Back to commands','back','left'):ally?
    '<button type="button" data-do="cancel" class="bh-command" aria-label="Return to Mara">'+
    coin(icon('crown'))+'<span class="bh-label">Mara</span></button>':'';
  const ready=!ally&&!menu&&(s.allies||[]).find(a=>a.hp&&allyReady(vm,a));
  const empty=!choices.length ? '<div class="bh-complete">Orders complete</div>' : '';
  return '<div class="bh-commands" role="group" aria-label="'+(names[menu] || 'Orders')+'">'+
    back+choices.map(k=>actionButton(vm,k,menu)).join('')+
    (empty&&ready?'<button class="bh-command" data-do="choose" data-value="'+
      (actions['move-'+ready.id]?'move-':'art-')+ready.id+'">'+coin(icon(roles[ready.id][2]))+
      '<span class="bh-label">Command '+clearText(ready.name)+'</span></button>':empty)+'</div>'+
    '<button class="bh-end" data-do="end" type="button" aria-keyshortcuts="Shift+Enter"'+(vm.endReview?.lethal?' data-lethal title="Ending the turn now loses this battle" aria-label="End turn · Defeat predicted"':' title="Preview the enemy turn · Shift+Enter"')+'>'+endFrame+turnBanner+'<span>End turn</span></button>';
}
// Use the same deterministic order resolver as combat. Only damage inflicted
// by this order belongs on the red health strip. Incoming retaliation and
// environmental damage remain in the separate rule-generated warning.
function opposition(vm){
  const {s,mode,selected,review}=vm;
  if(mode==='end'||!selected||!review||!s.foes.some(f=>f.hp&&(f.at===selected||review.tiles?.includes(f.at))))return null;
  const result=issue(s,mode,selected);
  if(!result)return null;
  const hits=s.foes.flatMap(f=>{
    if(!f.hp)return [];
    const after=result.state.foes.find(v=>v.id===f.id);
    const hp=Math.max(0,after?.hp??0);
    return hp<f.hp?[{foe:f,hp,loss:f.hp-hp}]:[];
  });
  return hits.find(v=>v.foe.at===selected)||hits[0]||null;
}
function duel(vm,hit,action,note){
  const {foe:f,hp,loss}=hit;
  const {review:r,mode}=vm;
  const title=f.name+' · '+f.at+' · '+f.hp+' to '+hp+' HP';
  // Keep the rules' own descriptions for multi-target spells, pushes,
  // interruptions, surfaces and overkill. Suppress only the exact duplicate.
  const extra=note===f.name+' −'+loss+' HP'?'':note;
  return '<div class="bh-summary bh-duel" aria-live="polite">'+
    '<div class="bh-impact" data-art="'+mode+'" aria-label="'+clearText(action)+' · −'+loss+' HP">'+judgment+
    '<span class="bh-skill">'+icon(symbol[mode]||mode)+clearText(action)+'</span>'+
    '<strong>'+loss+'</strong><small>Damage</small></div>'+
    '<div class="bh-opponent" aria-label="'+clearText(title)+'">'+
    '<span class="bh-enemy-art bh-painted">'+inscription(paintedId(f),enemyArt(f))+'</span>'+
    '<div class="bh-summary-title"><strong>'+clearText(f.name)+'</strong></div>'+
    '<div class="bh-after"><b>'+f.hp+'</b><i aria-hidden="true">→</i><b>'+hp+'</b>'+
      (hp?'':'<em>'+(vm.s.boss?'Break':'KO')+'</em>')+'</div>'+
    '<div class="bh-opponent-bar" aria-hidden="true" style="--start:'+100*f.hp/f.max+'%;--finish:'+100*hp/f.max+'%"></div>'+
    '<div class="bh-note">'+clearText(extra||(f.at+' · '+(cell(f.at)?.name||'Target')))+'</div></div>'+
    (r.warning?'<div class="bh-warning">'+clearText(r.warning)+'</div>':'')+'</div>';
}
function review(vm){
  const {review:r,mode}=vm;
  const ending=mode==='end'&&r.lethal;
  const target=String(vm.selected ?? '');
  const action=names[mode] || 'Order';
  const walking=moving(mode);
  const location=walking || !target || mode.startsWith('use-') ? '' : ' · '+target;
  const kind=groups.guard.includes(mode)?'Guard':mode==='beacon'?'Objective':
    groups.bag.includes(mode)?'Bag':groups.magic.includes(mode)&&r.title===action?'Magic':action;
  // The rules also describe the terrain in the movement note. Print its name only once.
  const terrain=cell(target)?.name;
  const note=walking&&terrain && r.title===terrain+' '+target
    ? r.note.split(' · ').filter(part=>part!==terrain).join(' · ')
    : r.note;
  const destination=walking&&cell(target);
  const height=destination?'<small class="bh-height">Height '+destination.level+'</small>':'';
  const hit=opposition(vm);
  const summary=hit?duel(vm,hit,action,note):'<div class="bh-summary" aria-live="polite">'+
    '<div class="bh-summary-title"><span>'+clearText(kind+location)+'</span>'+
    '<strong>'+clearText(r.title)+'</strong>'+height+'</div>'+
    (note?'<div class="bh-note">'+clearText(note)+'</div>':'')+
    (r.warning?'<div class="bh-warning">'+clearText(r.warning)+'</div>':
      walking?'<div class="bh-safe">No incoming damage</div>':'')+
    '</div>';
  return '<div class="bh-preview'+(ending?' bh-ending':'')+'">'+summary+'<div class="bh-decision">'+
    (vm.targetCount>1?'<div class="bh-cycle">'+
      '<button data-do="cycle" data-value="prev" aria-label="Previous target">'+icon('left')+'</button>'+
      '<button data-do="cycle" data-value="next" aria-label="Next target">'+icon('right')+'</button></div>':'')+
    '<button data-do="cancel" type="button" class="bh-cancel" aria-label="Cancel">'+icon('cancel')+'<span>Cancel</span></button>'+
    '<button data-do="confirm" type="button" class="bh-confirm" aria-label="'+(ending?'End turn and lose the battle':'Confirm '+clearText(action))+'">'+
    icon('confirm')+'<span>'+(ending?'End turn':'Confirm')+'</span></button></div></div>';
}
function hint(vm,menu){
  const {s,mode,risk,canUndo,status,targetCount}=vm;
  const cues={
    lunge:'Choose a foe two tiles away',sunburst:'Choose a foe within four tiles',move:'Choose a tile', jump:'Choose a landing', strike:'Choose an enemy', bash:'Choose an enemy to push',
    ember:'Ignite reeds or timber, or melt ice', frost:'Freeze water or douse fire', lightning:'Strike an enemy or electrify water',
  };
  if(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)cues.move='Tap or hold a tile';
  if(s.thresher)Object.assign(cues,{bash:'Bash the marked tool',ember:'Heat a tool or melt ice',frost:'Block the furnace with ice',lightning:'Electrify the channel'});
  else if(s.boss)Object.assign(cues,{bash:'Bash the marked part to interrupt',ember:'Burn an exposed part or melt ice',frost:'Freeze water or block incense',lightning:'Strike a part or electrify the pool'});
  const ally=activeAlly(vm);
  if(ally)cues[mode]=mode.startsWith('move-')?ally.name.split(' ')[0]+' · Choose a tile':roles[ally.id][3];
  if(moving(mode)&&mode!=='jump'){
    const strike=vm.attackTiles?.length;
    cues[mode]=strike?'Teal · Move   Red · Attack':'Move to a teal tile';
  }
  const inventory=s.usedItem?'One item used · More next turn':groups.bag.some(k=>vm.actions[k])?'One free item per turn':
    Object.values(s.bag||{}).some(Boolean)?'No supplies needed':demo?'Bag empty':'Bag empty · Restock in town';
  const msg=menu?menu==='bag'?inventory:menu==='magic'?'Choose a spell':menu==='arts'?'Choose a job ability':'Choose a reaction':
    status||cues[mode]||(s.guard?names[s.guard]+' ready':s.moved&&s.acted?'':'Choose an order');
  const list=!!(mode&&targetCount!==0&&!menu);
  const cost=(risk>0||vm.endReview?.lethal)&&!menu;
  if(!msg&&!cost&&!list&&!canUndo)return '';
  return '<div class="bh-hint">'+
    (canUndo?seal('Undo move','undo'):'')+
    (msg?'<span class="bh-message" role="status">'+clearText(msg)+'</span>':'')+
    (cost?'<strong class="bh-cost" title="Mara’s expected damage if you end the turn here">'+
      (vm.endReview?.lethal?'End → defeat':ally?'Mara −'+risk+' HP':'−'+risk+' HP<span class="bh-end-cost"> if you end here</span>')+'</strong>':'')+
    (list?'<button type="button" class="bh-targets" data-do="targets" aria-label="List available targets'+(targetCount?' · '+targetCount:'')+'" title="List available targets">'+
       icon('targets')+'<span>Targets'+(targetCount?' · '+targetCount:'')+'</span></button>':'')+
    '</div>';
}

export function createHUD(container,send){
  container.classList.add('battle-hud');
  const cameraButton=([v,label])=>seal(label,'camera',v,v,v==='focus'?'aria-keyshortcuts="Home"':'');
  container.innerHTML=metal+commandMetal+'<header class="bh-top"></header>'+
    '<div class="bh-lens" role="group" aria-label="Battle controls">'+
    camera.slice(2,4).map(cameraButton).join('')+
    seal('Camera rotation and zoom','lenses','inspect','','aria-expanded="false" aria-controls="bh-rack"')+
    '<button type="button" class="bh-seal bh-auto" data-do="auto" aria-keyshortcuts="Shift+A" aria-label="Auto battle" aria-pressed="false" title="Start auto battle" hidden><span>Auto</span>'+icon('play')+icon('pause')+'</button>'+
    '<div id="bh-rack" class="bh-rack" hidden>'+camera.filter(([v])=>v!=='reset'&&v!=='focus').map(cameraButton).join('')+'</div></div>'+
    '<section class="bh-bottom" aria-label="Battle commands"></section>';
  const head=container.querySelector('.bh-top'),bottom=container.querySelector('.bh-bottom'),
    lens=container.querySelector('.bh-lens');
  const toggle=lens.querySelector('[data-do=lenses]'),rack=lens.querySelector('.bh-rack'),auto=lens.querySelector('.bh-auto');
  function cameraPanel(show){
    toggle.setAttribute('aria-expanded',String(show));rack.hidden=!show;
  }
  window.addEventListener('pointerdown',e=>{if(!rack.hidden&&!lens.contains(e.target))cameraPanel(false)},{passive:true});
  let vm,menu='',lastHeader='',lastBottom='',inRail=false,paint;
  function replace(node,html){
    const focus=node.contains(document.activeElement)?document.activeElement?.dataset:null;
    node.innerHTML=html;
    if(focus){
      const buttons=[...node.querySelectorAll('button:not(:disabled)')];
      const next=buttons.find(b=>b.dataset.do===focus.do&&b.dataset.value===focus.value)
        ?? buttons.find(b=>b.hasAttribute('data-current')||b.dataset.do==='confirm')
        ?? buttons.find(b=>b.dataset.do==='choose')
        ?? buttons.find(b=>b.dataset.do==='end');
      if(next)next.focus({preventScroll:true});
    }
  }
  function draw(){
    inRail=railFor(vm);
    container.classList.toggle('has-rail',inRail);
    const nextHeader=header(vm);
    if(lastHeader!==nextHeader){replace(head,nextHeader);lastHeader=nextHeader}
    const reviewing=Boolean(vm.review);
    const markup=(reviewing?'':hint(vm,menu))+'<div class="bh-tray">'+
      brocade+readout(vm,menu)+(reviewing?review(vm):commands(vm,menu))+'</div>';
    if(lastBottom!==markup){
      container.classList.toggle('is-review',reviewing);
      container.classList.toggle('is-duel',reviewing&&markup.includes('bh-duel'));
      replace(bottom,markup);lastBottom=markup;paint=null;
    }
  }
  function update(model){
    vm=model;
    names.beacon=vm.actionLabel||'Light beacon';
    container.classList.toggle('is-bell',!!vm.s.boss);
    container.dataset.map=vm.s.road||(vm.s.boss?'bell':'glassfen');
    const hidden=!!(vm.busy||vm.inspect||vm.details||vm.s.result);
    // Keep Stop in the same place through a cut, even when the rest of the
    // instruments are hidden. The battle controller owns the mode and timing.
    const running=vm.auto===true,stoppable=running&&vm.busy&&!vm.inspect&&!vm.details&&!vm.s.result;
    auto.hidden=typeof vm.auto!=='boolean';
    if(auto.getAttribute('aria-pressed')!==String(running)){
      auto.setAttribute('aria-pressed',String(running));
      auto.title=running?'Stop auto battle (Esc)':'Start auto battle (Shift + A)';
      auto.firstElementChild.textContent=running?'Stop':'Auto';
    }
    container.classList.toggle('is-running',!!stoppable);
    container.hidden=hidden&&!stoppable;
    if(hidden||vm.review||!(menu==='bag'?vm.s.bag:groups[menu]?.some(key=>vm.actions[key])))menu='';
    if(hidden)cameraPanel(false);
    else draw();
  }
  function close(){
    if(!rack.hidden){cameraPanel(false);toggle.focus({preventScroll:true});return true}
    if(!menu)return false;
    const key=menu;menu='';draw();
    bottom.querySelector('[data-do="submenu"][data-value="'+key+'"]')?.focus({preventScroll:true});
    return true;
  }
  container.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||button.disabled||container.hidden)return;
    const {do:cmd,value}=button.dataset;
    if(vm.busy&&cmd!=='auto')return;
    if(cmd==='lenses'){cameraPanel(rack.hidden);return}
    if(cmd!=='camera')cameraPanel(false);
    if(cmd==='book'||cmd==='options'){if(menu){menu='';draw()}send(cmd,value);return}
    if(cmd==='submenu'){
      if(menu===value){close();return}
      menu=value;draw();
      bottom.querySelector('.bh-commands button[data-do=choose]:enabled')?.focus({preventScroll:true});
      return;
    }
    if(cmd==='back'){close();return}
    if(!['camera','sound','inspect','details'].includes(cmd))menu='';
    send(cmd,value);
  });
  // The lens sits at the right edge. Include its visible footprint, plus device cutouts.
  function insets(){
    if(container.hidden)return {top:0,bottom:0,left:0,right:0};
    if(inRail!==railFor(vm))draw();
    if(!vm.s.boss&&innerWidth<=720&&innerHeight>=innerWidth)container.style.setProperty('--bh-controls',Math.max(52,head.offsetHeight+6)+'px');
    const c=container.getBoundingClientRect(),h=head.getBoundingClientRect(),
      l=lens.getBoundingClientRect(),b=bottom.getBoundingClientRect();
    const tall=l.height>l.width;
    const style=getComputedStyle(container);
    const left=parseFloat(style.getPropertyValue('--bh-cutout-l'))||0;
    const right=parseFloat(style.getPropertyValue('--bh-cutout-r'))||0;
    const portrait=bottom.querySelector('.bh-mara')?.getBoundingClientRect();
    const roster=bottom.querySelector('.bh-roster');
    const party=roster&&getComputedStyle(roster).position==='absolute'?roster.getBoundingClientRect():null;
    const top=Math.ceil(Math.max(h.bottom,tall?0:l.bottom)-c.top);
    // The boss warning adds a row, and a phone rotation moves the lens.
    // Keep JP gains clear of both, including when a long title wraps.
    const growth=container.parentElement?.querySelector('#growth');
    if(growth){
      growth.style.top=top+6+'px';
      growth.style.right=Math.max(15,right,tall?Math.ceil(c.right-l.left)+8:0)+'px';
    }
    return {
      top,
      bottom:Math.ceil(c.bottom-Math.min(b.top,portrait?.height?portrait.top:b.top)),
      left:Math.max(left,Math.round(h.left-c.left)-12,party?Math.ceil(party.right-c.left)+4:0),
      right:Math.max(right,Math.round(c.right-(tall?l.left:h.right))+(tall?4:-12)),
    };
  }
  // Let a painted shoulder retreat when the board turns beneath it.
  // Cache the full-size silhouettes on a deck change. Scaling the inner
  // image leaves those bounds, the camera and every hit area stable.
  function clearPaint({view,poses},labels,project,tileAt){
    if(container.hidden)return;
    if(!paint||paint.w!==innerWidth||paint.h!==innerHeight){
      const edge=bottom.querySelector('.bh-tray').getBoundingClientRect().top;
      const wings=[...bottom.querySelectorAll('.bh-painted')].map(e=>({
        img:e.querySelector('img'),sun:e.querySelector('.solar'),rect:e.getBoundingClientRect(),size:0,
      })).filter(({rect})=>rect.height&&rect.top<edge-8);
      paint={w:innerWidth,h:innerHeight,wings,edge};
    }
    const {wings,edge}=paint;
    if(!wings.length)return;
    const frame=[view.yaw,view.pitch,view.span,...view.look];
    if(paint.model===vm.s&&paint.choices===vm.choices&&frame.every((n,i)=>n===paint.frame[i]))return;
    paint.model=vm.s;paint.choices=vm.choices;paint.frame=frame;
    const marks=labels.map(({x,y,w,h})=>[x,y+h/2+3,w/2]);
    for(const pose of Object.values(poses))if(pose.pos&&!pose.dead){
      const [x,y]=project(pose.pos);
      marks.push([x,y+4,11]);
    }
    for(const id of Object.keys(vm.choices))if(cell(id)){
      const [x,y]=tileAt(id);
      marks.push([x,y+12,12]);
    }
    for(const wing of wings){
      const {rect,img}=wing;
      let top=rect.top;
      for(const [x,y,r]of marks)if(y<edge+15&&x+r>rect.left&&x-r<rect.right)top=Math.max(top,y);
      const size=Math.max(0,Math.floor(rect.bottom-top));
      if(size!==wing.size||!img.style.maxHeight){
        img.style.maxHeight=size+'px';
        if(wing.sun)wing.sun.style.setProperty('--bh-height',size+'px');
        wing.size=size;
      }
    }
  }
  return {update,insets,close,clearPaint};
}
