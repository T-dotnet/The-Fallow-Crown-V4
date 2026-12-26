import {acts} from './chronicle.mjs';
import {campaign3,fieldDiary,illustratedRoot} from '../v3/routes.mjs';
import {sections,actName,tally} from './diary-pages.mjs';
import {flourish,corners,signature,glyph,medallion} from './diary-ink.mjs';
import {diaryArt} from './diary-art.mjs';

export const esc=value=>String(value??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const title=section=>sections.find(s=>s.id===section)?.name||'All pages';
const count=n=>String(n).padStart(2,'0');
const button=(action,body,cls='',attrs='')=>`<button type="button" class="di-${cls}" data-d="${action}" ${attrs}>${body}</button>`;
const name=text=>`aria-label="${esc(text)}" title="${esc(text)}"`;
const id=value=>`data-key="${esc(value)}"`;
const frame=(body,cls='')=>`<div class="di-paper ${cls}">${corners}${body}</div>`;
const newGem='<i class="di-gem" aria-label="New"></i>';
const complete=t=>t.total===t.found&&t.total>0;

export function shell(){
 return `<section class="diary" aria-label="Adventure diary">
  <header class="di-head">
   ${button('back',glyph('prev')+'<span>Main menu</span>','back')}
   <h1 tabindex="-1">Adventure Diary</h1>
   <div class="di-progress"></div>
  </header>
  <div class="di-book"></div>
  <div class="di-status" aria-live="polite" role="status"></div>
  <dialog class="di-glass" aria-label="Enlarged illustration">
   <div class="di-glass-image"><img alt=""></div>
   <footer><span></span>${button('zoom',glyph('in'),'zoom',name('Zoom in'))}
    ${button('close',glyph('close'),'close',name('Close illustration'))}</footer>
  </dialog>
 </section>`;
}

export function progress(pages,edition=false){
 const {found,total}=tally(pages);
 return `<span class="di-wheel" style="--pct:${100*found/total}%">${glyph('skill')}</span>
  <span><strong>${found}</strong> / ${total}<small> Pages</small>${edition?'<small class="di-edition">Complete edition</small>':''}</span>`;
}

function cover(enlarge=false){
 return `<div class="di-cover">
  <div class="di-plate">
   <img alt="A kingfisher on a gilded key, framed in gold, wheat and reeds" src="/shrine/art/diary.webp" draggable="false" fetchpriority="high">
   <i class="di-glint"></i><i class="di-glint"></i><i class="di-glint"></i>
  </div>
  ${button(enlarge?'enlarge-cover':'pocket',glyph(enlarge?'expand':'reliquary')+
    '<span>'+(enlarge?'View painting':'Keepsakes')+'</span>'+glyph('next'),'pocket-tab')}
 </div>`;
}

export function contents(pages,temporary,edition=false,gallery=true){
 const {found,unread}=tally(pages),pinned=pages.filter(p=>p.pinned).length;
 const rows=sections.map(s=>{
  const t=tally(pages.filter(p=>p.section===s.id));
  const tail=complete(t)?glyph('confirm'):glyph('next');
  return button('section',`${medallion(s.sign,complete(t))}<span class="di-chapter"><span>${s.name}${t.unread?newGem:''}</span>
   <i><i style="width:${t.found*100/t.total}%"></i></i></span>
   <span class="di-num"><strong>${t.found}</strong> / ${t.total}</span>${tail}`,'chapter-link',
    id(s.id)+' '+name(s.name+', '+t.found+' of '+t.total+' unlocked'+(t.unread?', '+t.unread+' new':'')));
 }).join('');
 const inscription=edition?'<strong>Complete edition</strong> · Your game stays unchanged.':
  temporary?'Device storage unavailable. New notes will last only on this page.':
  found?'Discoveries stay in this book across your saves.':'Watch the prologue or enter Glassfen to begin.';
 return cover()+frame(`<div class="di-contents">
  <div class="di-letter">
   <div class="di-label">From the hand of</div>
   <span role="img" aria-label="Mara Venn">${signature}</span>
   <p>I used to draw the river as a single line. This time I’ll put in the people on both banks.</p>
   ${flourish}
  </div>
  <nav aria-label="Table of contents">
   ${button('chronicles',medallion('seal',true)+'<span class="di-chapter"><span>Chronicles</span></span><span class="di-num">I – V</span>'+glyph('next'),'chapter-link',name('Chronicles'))}
   ${rows}
   ${campaign3()&&gallery?'<a class="di-chapter-link di-summons" href="'+illustratedRoot()+'summons/?back=diary'+(edition?'&amp;edition=complete':'')+'">'+
    medallion('crown',true)+'<span class="di-chapter"><span>Summon Gallery</span></span><span class="di-num">'+glyph('play')+'</span>'+glyph('next')+'</a>':''}
  </nav>
  <div class="di-quick">
   ${button('new',glyph('light')+'New <strong>'+unread+'</strong>','sift',name('New pages, '+unread))}
   ${button('pinned',glyph('bookmark')+'Bookmarks <strong>'+pinned+'</strong>','sift',name('Bookmarks, '+pinned))}
  </div>
  <p class="di-hint">${inscription}</p>
 </div>`,'di-home');
}

export function mementos(record,pages){
 const won=id=>record.victories.includes(id);
 return [
  ['key','Iron key',true,'','The painter gave my iron key a coat of gold. I asked him to leave the dent in the bow. It fits my left incisor exactly.'],
  ['amber','Amber bead',won('glassfen'),'Light the beacon at Glassfen.','A bead of glass rolled out of the beacon housing. Hold it up to the water and every boat on the fen has a lamp.'],
  ['shard','Blue glass',won('bell'),'Win the final battle of Act I.','On the steps I found a bit of blue glass the shape of my mother’s thumbnail. I have wrapped it in a corner of my old school scarf.'],
  ['nib','A shared nib',won('thresh'),'Win the final battle of Act II.','The point split before I finished my name. Where the ink should run in one stroke there are two fine lines, side by side.'],
  ['quill','Kingfisher feather',complete(tally(pages)),'Discover every page in the diary.','Sera tucked this between the last two pages. It changes colour if I turn the book in the sun. We spent a whole afternoon passing it back and forth.']
 ].map(([sign,title,earned,hint,note])=>({sign,title,earned,hint,note}));
}
export function keepsakes(items,index){
 const item=items[index];
 const list=items.map((m,i)=>button('token',medallion(m.earned?m.sign:'seal',m.earned),
  'token',id(i)+' '+name(m.earned?m.title:'Sealed keepsake '+(i+1))+' aria-pressed="'+(i===index)+'"')).join('');
 return cover(true)+
  frame(`<div class="di-pocket">
   <div class="di-label">Inside the cover</div>
   <h2 tabindex="-1">Keepsakes</h2>
   <nav aria-label="Keepsakes">${list}</nav>
   <article aria-live="polite">
    ${medallion(item.earned?item.sign:'seal',item.earned)}
    <h3>${item.earned?item.title:'A sealed pocket'}</h3>
    <p>${item.earned?item.note:item.hint}</p>
   </article>
   ${flourish}
   <div class="di-label">${items.filter(m=>m.earned).length} of ${items.length} collected</div>
  </div>`,'di-relics');
}

const select=(key,label,options,chosen)=>`<label class="di-choose">
 <select aria-label="${label}" data-d="${key}">${options.map(([value,text])=>`<option value="${value}"${chosen===value?' selected':''}>${text}</option>`).join('')}</select>
 ${glyph('arc')}</label>`;
export function tabs(scope){
 const all=[{id:'all',name:'All',sign:'skill'},...sections];
 return all.map(s=>button('section',glyph(s.sign)+'<span>'+s.name+'</span>','tab',
  id(s.id)+' '+name(s.name)+' aria-pressed="'+(scope===s.id)+'"')).join('');
}
export function indexPanel(state){
 const {section,act,filter,query,search}=state;
 return `<aside class="di-index" aria-label="Page index">
  <nav class="di-tabs" aria-label="Sections">${tabs(section)}</nav>
  <div class="di-tools">
   <div class="di-selects" ${search?'hidden':''}>
    ${select('act','Filter by act',[[0,'All acts'],[1,'Act I'],[2,'Act II']],act)}
    ${select('filter','Filter pages',[['all','All pages'],['found','Unlocked'],['new','New'],['pinned','Bookmarks'],['locked','Locked']],filter)}
   </div>
   <input type="search" aria-label="Search this section" placeholder="Search pages and notes" value="${esc(query)}" maxlength="80" ${search?'':'hidden'}>
   ${button('search',glyph(search?'close':'search'),'search',name(search?'Close search':'Search this section'))}
  </div>
  <div class="di-list" aria-label="${title(section)}"></div>
 </aside>`;
}
function img(p,priority='high',tier='leaf'){
 const src=diaryArt(p.src,tier);
 const fallback=src===p.src?'':' data-original="'+esc(p.src)+'"';
 return `<img draggable="false" alt="" src="${esc(src)}"${fallback} style="object-position:${esc(p.position||'50% 50%')}" ${priority==='lazy'?'loading="lazy" decoding="async"':'fetchpriority="'+priority+'"'}>`;
}
const tag=p=>p.section==='cutscenes'?p.duration:p.section==='enemies'?p.hp+' HP':p.biome||p.kind;
function thumbnail(p,priority='lazy'){
 return `<span class="di-thumb di-${p.section}">${p.found?glyph(p.sign)+img(p,priority,'thumb'):glyph('lock')}</span>`;
}
export const rowLabel=p=>(p.found?'':'Locked · ')+p.title+', '+p.route+(p.unread?', new':'')+(p.pinned?', bookmarked':'');
export const rowMarks=p=>(p.unread?newGem:'')+(p.pinned?glyph('marked'):'');
export function rows(list,selected){
 if(!list.length)return '';
 let last='';
 return list.map((p,i)=>{
  const group=p.found&&p.title!==p.site?p.route+' · '+p.site:p.route;
  const heading=last===group?'':`<div class="di-route">${esc(group)}</div>`;
  last=group;
  return heading+button('open',`${thumbnail(p,i<6||p.id===selected?'auto':'lazy')}<span class="di-row-name">
   <strong>${esc(p.title)}</strong><small>${p.found?esc(tag(p)):'Locked · '+title(p.section)}</small>
   <small class="di-mini-route">${esc(p.found?p.site:p.route)}</small></span>
   <span class="di-bits">${rowMarks(p)}</span>`,
   'row'+(p.found?'':' di-unknown'),id(p.id)+' aria-current="'+(p.id===selected)+'" '+
    name(rowLabel(p)));
 }).join('');
}
export function empty(state){
 const [head,text]=state.query?['No matching pages','Try a shorter word or clear your filters.']:
  state.filter==='pinned'?['No bookmarks here','Open a discovery and tap its ribbon to keep it here.']:
  state.filter==='new'?['No new pages here','A gold diamond marks each new entry in the index.']:
  ['No pages here','Clear the filters to see the rest of your diary.'];
 return `<div class="di-empty">${glyph('skill')}<strong>${head}</strong><p>${text}</p>${button('reset','Show all pages','reset')}</div>`;
}
function related(pages,page){
 const linked=pages.filter(p=>p.found&&p.id!==page.id&&p.battle===page.battle);
 if(!linked.length)return '';
 const links=linked.map(p=>button('related',thumbnail(p)+
  '<span><small>'+title(p.section)+'</small><strong>'+esc(p.title)+'</strong></span>',
  'link',id(p.id)+' '+name(title(p.section)+' · '+p.title))).join('');
 return `<nav class="di-links" aria-label="Related discoveries"><div class="di-label">On these pages</div><div>${links}</div></nav>`;
}
export function partChart(parts,active){
 const tabs=parts.map((p,i)=>button('part',`<span>${esc(p.name)}</span><small>${p.hp} HP</small>`,
  'part',id(i)+' aria-pressed="'+(active===i)+'"')).join('');
 return `<div class="di-label">Study the attacks</div>
  <div class="di-parts" role="group" aria-label="Choose a boss part to study">${tabs}</div>
  <p aria-live="polite">${esc(parts[active].tactic)}</p>`;
}
function note(p){
 if(!p.tactic)return '';
 const place=p.section==='biomes';
 return `<section class="di-advice">
  <h4>${glyph(place?'leaf':'guard')}${place?(p.kind==='Village'?'In town':'On this ground'):'Field tactics'}</h4>
  <p>${esc(p.tactic)}</p></section>`;
}
function sealed(p){
 return `<article class="di-sealed">
  <div class="di-label">${p.route} · ${title(p.section)}</div>
  ${medallion('seal')}
  <h2 tabindex="-1">${esc(p.title)}</h2>
  ${flourish}
  <p>${esc(p.reach)}</p>
  <div class="di-label">Undiscovered</div>
 </article>`;
}
function pageBody(p,pages,active){
 if(!p.found)return sealed(p);
 const movie=p.section==='cutscenes',foe=p.section==='enemies';
 const heading=p.section==='biomes'?p.route:actName(p.act)+' · '+(p.section==='bosses'?p.location:p.site);
 const label=movie?p.kind+' · '+p.duration:foe?p.kind+' · '+p.hp+' HP':
  p.section==='bosses'?p.won?'Boss defeated':'Boss encounter':p.biome;
 const action=movie?button('replay',img(p)+'<span class="di-play">'+glyph('play')+'Replay cutscene</span>',
  'picture di-screen',name('Replay cutscene · '+p.title)):
  button('enlarge',img(p)+'<span class="di-expand">'+glyph('expand')+'</span>',
   'picture',name('Enlarge illustration of '+p.title));
 return `<article class="di-entry di-${p.section}">
  <header><div class="di-label">${esc(heading)}</div>
   <h2 tabindex="-1">${esc(p.title)}</h2>
   <div class="di-caption">${glyph(p.sign)}${esc(label)}</div>
  </header>
  <div class="di-leaf">
   ${action}
   <div class="di-writing">
    <p class="di-prose">${esc(p.lore)}</p>
    ${note(p)}
   </div>
  </div>
  ${p.parts?'<section class="di-chart">'+partChart(p.parts,active)+'</section>':''}
  ${related(pages,p)}
  ${flourish}
 </article>`;
}
export function ribbon(p){
 return p?.found?button('pin',glyph(p.pinned?'marked':'bookmark'),'ribbon',
  name(p.pinned?'Remove bookmark':'Add bookmark')+' aria-pressed="'+p.pinned+'"'):'';
}
export function reader(p,pages,active=0){
 if(!p)return `<div class="di-idle">${medallion('key')}${flourish}</div>`;
 return `<div class="di-rollers" tabindex="0" role="region" aria-label="${esc(p.title)}">
  ${ribbon(p)}${pageBody(p,pages,active)}</div><footer class="di-pager"></footer>`;
}
export function paper(){
 return frame('<div class="di-pane"></div>','di-reader');
}
export function pager(index,total){
 const disabled=total<2?' disabled':'';
 return button('prev',glyph('prev')+'<span>Previous</span>','prev',name('Previous page')+disabled)+
  '<div>'+button('list',glyph('index')+'<span>'+count(index+1)+' / '+count(total)+'</span>','list-tab',name('Back to index'))+
  button('more',glyph('arc')+'<span>More</span>','more','hidden '+name('Read further down this page'))+'</div>'+
  button('next','<span>Next</span>'+glyph('next'),'next',name('Next page')+disabled);
}

const chroniclePaintings=['shrine/art/flood.webp','shrine/art/winter-atlas.webp','screens/last-key.jpg','screens/seventh-tooth.jpg','screens/keeper-of-grain.jpg'];
const numerals=['I','II','III','IV','V'];

export function chronicles(index,preview=false){
 const entry=acts[index];
 const outline=acts.map((a,i)=>button('chronicles',numerals[i],'era',
  id(String(i))+' '+name('Act '+numerals[i]+', '+a.title)+' aria-pressed="'+(i===index)+'"')).join('');
 const caption='Act '+numerals[index];
 const destination=fieldDiary(index+1,preview);
 const open=!campaign3()?'':destination?
  '<a class="di-field" href="'+esc(destination)+'">'+glyph('quill')+caption+' field diary'+glyph('next')+'</a>':
  button('act-films',glyph('play')+caption+' films'+glyph('next'),'field');
 return `<div class="di-cover di-illuminated">
    <img alt="${esc(entry.title)}" src="./${chroniclePaintings[index]}">
    <span>${caption}</span>
   </div>`+frame(`<div class="di-pocket di-chronicles">
   <h2 tabindex="-1">Chronicles</h2>
   <nav aria-label="Five acts">${outline}</nav>
   <article aria-live="polite">
    <div class="di-label">${caption}</div>
    <h3>${esc(entry.title)}</h3>
    ${open}
    <blockquote>“${esc(entry.epigraph)}”</blockquote>
    <p>${esc(entry.summary)}</p>
    ${flourish}
   </article>
  </div>`,'di-home');
}
