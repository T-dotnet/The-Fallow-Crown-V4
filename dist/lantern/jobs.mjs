// Keep the mosaic preview, directory, compare view and skill controls in
// one fitting room. Only the campaign book can change this expedition.
import {mount as fittingRoom} from '../varda/town.mjs';
import {glyph} from '../varda/hud-art.mjs';
import {allGear,available,workshopGear} from '../varda/gear.mjs';
import {trainingReward} from './training.mjs';
import {chapters} from './story.mjs';
import {crew,goods,inventory} from './economy.mjs';
import {heroes,gems,normalize} from './gems-core.mjs';
import {relics,prize} from './honours.mjs';
import {equipmentPlaces,openPlaceHint,returnLabel} from './kit-seats.mjs';

const badge=(icon,name,line,extra='')=>'<article class="talent">'+glyph(icon)+
 '<div><h3>'+name+'</h3>'+(extra?'<small>'+extra+'</small>':'')+'<p>'+line+'</p></div></article>';
const gemName=id=>gems.find(g=>g.id===id)?.name||'Empty';

export function fieldBag(p){
 const {goods:stock,party}=inventory(p),worn=relics(p),stones=normalize(p.gems,p.cleared);
 const places=equipmentPlaces(p);
 const provisions=goods.filter(g=>g.id!=='flask'&&stock[g.id]);
 const support=party.map(id=>crew.find(c=>c.id===id));
 return '<div class="bio"><h2>Company kit</h2><p>Ready for the next battle.</p></div>'+
  badge('tonic','Tonic × '+(2+stock.flask),'Each restores up to 16 HP. Flasks refill before battle.')+
  provisions.map(g=>badge(g.mark,g.name,g.description)).join('')+
  '<h3 class="band">Gems &amp; relics</h3>'+heroes.map(h=>{
   const relic=prize(worn[h]),member=places[h];
   const gems='Weapon · '+gemName(stones[h].weapon)+'<br>Armour · '+gemName(stones[h].armor);
   const label=member.empty?member.place+' · Open':member.name+' · '+member.place;
   return badge(member.mark,label,gems,relic?.relic||'No relic');
  }).join('')+
  (heroes.some(h=>places[h].empty)?'<p class="fine">'+openPlaceHint+'</p>':'')+
  '<h3 class="band">Camp crew</h3>'+(support.length?support.map(c=>badge(c.mark,c.name,c.description,c.role)).join(''):
   '<p class="fine">Visit the village inn to hire a specialist.</p>');
}

export function fittingFor({act,book,returnTo,returnHref,preparation}){
 const screen=returnLabel(returnTo);
 const link=id=>id==='town'?returnHref:preparation(id);
 return {
  title:'Jobs &amp; Gear',subtitle:'Act '+(act===5?'V':'IV')+' · Mara',target:screen,
  links:{gems:['magic','Gems'],relics:['crown','Relics']},
  tabs:{jobs:'Jobs',skills:'Skills',gear:'Gear',bag:'Kit'},
  gear:allGear.filter(g=>!workshopGear.includes(g)||available(book.profile.training,g.id)),
  cost:s=>s.id==='writ'?2:undefined,
  guide:'<p>Finish a battle to earn job points (JP) for the job Mara took into it. A victory gives '+
   trainingReward('win')+' JP and a defeat gives '+trainingReward('loss')+' JP.</p>'+
   '<p>Training and equipment carry between Acts IV and V. Your earlier campaigns keep their own records.</p>',
  bag:()=>fieldBag(book.profile),
  footer:go=>go(link('gems'),glyph('magic')+'Fit gems')+go(link('relics'),glyph('crown')+'Relics &amp; summons','cut primary'),
  link,
  save:(kind,slot,id)=>kind==='train'?book.train(slot):kind==='equip'&&book.equip(slot,id)
 };
}

export function mountJobs(root,ctx){
 const {book,heldIds,edition,capture}=ctx;
 const fitting=fittingFor(ctx);
 root.dataset.act=String(ctx.act);
 return fittingRoom(root,{
  screen:'jobs',edition,capture,fitting,chapters,link:fitting.link,
  deployed:heldIds,wins:book.profile.cleared,
  get profile(){return {...book.profile.training,silver:book.profile.silver}}
 });
}
