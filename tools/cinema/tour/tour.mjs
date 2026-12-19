import {titles,acts,standalone} from './encounters.mjs';

const $ = selector => document.querySelector(selector);
const chapters = acts.flat();
const tour = [...chapters,standalone];
const tabs = [...document.querySelectorAll('.acts a')];
const versions = [...document.querySelectorAll('.edition button')];
const links = [$('#picture'),$('#full')];
const last = acts.map(group=>group[0]);
const hash = (scene,v) => '#' + scene.id + '-v' + v;
let active, edition, openBook, request;

function capture(scene,v){
 const stem = v + '-' + scene.id;
 const frame = $('.frame');
 const notice = $('#notice');
 const img = request = new Image();
 frame.setAttribute('aria-busy','true');
 notice.textContent = 'Loading capture…';
 links.forEach(link=>link.removeAttribute('href'));
 $('#picture').replaceChildren();
 img.alt = scene.title + ', ' + scene.location + '. The Fallow Crown V' + v + ' gameplay.';
 img.onload = ()=>{
  if(request !== img)return;
  document.documentElement.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
  $('#picture').replaceChildren(img);
  links.forEach(link=>{
   link.href = img.src;
   link.title = 'Open full size · ' + img.naturalWidth + ' × ' + img.naturalHeight;
  });
  notice.textContent = '';
  frame.setAttribute('aria-busy','false');
 };
 img.onerror = ()=>{
  if(request !== img)return;
  if(img.src.endsWith('.webp'))img.src = stem + '.jpg';
  else{
   notice.textContent = 'Capture unavailable. Choose another battlefield or edition.';
   frame.setAttribute('aria-busy','false');
  }
 };
 img.src = stem + '.webp';
}

function contents(group){
 $('#volume').textContent = titles[group];
 const index = $('#index');
 index.replaceChildren();
 let contract = 0;
 acts[group].forEach((scene,i)=>{
  if(scene.contract && ++contract === 1){
   const subheading = document.createElement('h3');
   subheading.textContent = 'Tavern contracts';
   index.append(subheading);
  }
  const link = document.createElement('a');
  link.className = 'entry';
  const number = document.createElement('span');
  number.textContent = String(contract || i+1).padStart(2,'0');
  link.append(number,scene.title);
  index.append(link);
 });
 openBook = group;
}

function mark(link,selected){
 if(selected)link.setAttribute('aria-current','page');
 else link.removeAttribute('aria-current');
}

function show(){
 const match = /^#([a-z]+)-v([12])$/.exec(location.hash);
 const scene = tour.find(scene=>scene.id === match?.[1]);
 const v = scene && scene !== standalone ? match[2] : '2';
 const current = scene || chapters[0];
 const canonical = hash(current,v);
 if(location.hash !== canonical)history.replaceState(null,'',canonical);
 if(active === current && edition === v)return;
 active = current;
 edition = v;
 const group = acts.findIndex(list=>list.includes(active));
 if(group >= 0)last[group] = active;
 const book = group >= 0 ? group : openBook ?? 0;
 if(book !== openBook)contents(book);

 tabs.forEach((link,i)=>{
  link.href = hash(last[i],v);
  mark(link,i === group);
 });
 document.querySelectorAll('#index .entry').forEach((link,i)=>{
  const scene = acts[book][i];
  link.href = hash(scene,v);
  mark(link,scene === active);
 });
 mark($('.bonus'),active === standalone);
 versions.forEach(button=>{
  button.disabled = active === standalone && button.dataset.v === '1';
  button.setAttribute('aria-pressed',button.dataset.v === v);
 });
 const list = v === '1' ? chapters : tour;
 const position = list.indexOf(active);
 for(const [id,step] of [['previous',-1],['next',1]]){
  const target = list[(position + step + list.length) % list.length];
  const link = $('#' + id);
  link.href = hash(target,v);
  link.title = (step < 0 ? 'Previous · ' : 'Next · ') + target.title;
 }
 const label = active.contract ? 'Contract' : active === standalone ? 'Standalone · V2' : tabs[group].textContent;
 $('#location').textContent = label + ' · ' + active.location;
 $('#name').textContent = active.title;
 $('#brief').textContent = active.brief;
 document.title = active.title + ' · V' + v + ' · Battlefields · The Fallow Crown';
 capture(active,v);
}

versions.forEach(button=>button.addEventListener('click',()=>{
 location.hash = hash(active,button.dataset.v);
}));
document.addEventListener('keydown',event=>{
 if(event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)return;
 if(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')return;
 event.preventDefault();
 location.hash = $(event.key === 'ArrowLeft' ? '#previous' : '#next').hash;
});
$('.book').addEventListener('click',event=>{
 if(event.target.closest('.entry') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
  window.scrollTo(0,0);
});
window.addEventListener('hashchange',show);
show();
