import {companions} from '../shrine/chronicle.mjs';
import {winterCompanions} from '../shrine/winter-company.mjs';
import {icon} from '../shrine/icons.mjs';

const cast=[...companions,...winterCompanions];
const gifts={
 archer:['arrow','Arrow','Shoot a foe up to five tiles away.'],
 guard:['guard','Ward','Take the next blow meant for Mara.'],
 healer:['health','Mend','Heal Mara or a wounded ally within three tiles.'],
 mage:['frost','Frost','Freeze a channel of water or strike a foe with ice.'],
 smith:['mallet','Mill Hammer','Hit an enemy and catch the others beside it.'],
 scout:['spear','Ice Hook','Move five tiles and strike from two tiles away.']
};
const list=document.querySelector('.companions');
const panel=document.querySelector('.likeness');
const file=id=>'shrine/art/ally-'+id+'.jpg';
function show(actor){
 const [glyph,name,play]=gifts[actor.id];
 for(const item of list.children)item.setAttribute('aria-pressed',String(item.dataset.companion===actor.id));
 panel.querySelector('img').src=file(actor.id);
 panel.querySelector('h3').textContent=actor.name;
 panel.querySelector('.soldier').textContent=actor.title;
 panel.querySelector('blockquote').textContent='“'+actor.oath+'”';
 panel.querySelector('.gift').innerHTML=icon(glyph)+'<span><b>'+name+'</b> '+play+'</span>';
}
for(const actor of cast){
 const el=document.createElement('button');
 el.setAttribute('aria-label',actor.name+', '+actor.title);
 el.dataset.companion=actor.id;
 el.title=actor.name+' · '+actor.title;
 el.innerHTML='<img loading="lazy" decoding="async" alt="" width="90" height="90" src="'+file(actor.id)+'"><span>'+actor.name.split(' ')[0]+'</span>';
 el.addEventListener('click',()=>show(actor));
 list.append(el);
}
show(cast[0]);
list.addEventListener('keydown',e=>{
 const direction={ArrowRight:1,ArrowLeft:-1}[e.key];
 if(!direction)return;
 const i=cast.findIndex(c=>c.id===e.target.dataset.companion);
 if(i===-1)return;
 e.preventDefault();
 const b=list.children[(i+direction+cast.length)%cast.length];b.focus();b.click();
});
