import {chapters as flood} from '../../shrine/chronicle.mjs';
import {northernChapters as winter} from '../../shrine/winter-story.mjs';
import {chapters as capital} from '../../varda/story.mjs';
import {chapters as heights,contracts} from '../../lantern/story.mjs';
import {legend} from '../../v3/heroic/legend.mjs';
import {catalogue} from '../../v3/summons/catalogue.mjs';

const choir={id:'choir',title:'The Sunken Choir',brief:'Ring both bells in the flooded sanctuary.'};
const stories=[...flood,choir,...winter,...capital,...heights,...contracts];
const numerals=['','I','II','III','IV','V'];
const art=id=>'/v4/art/'+id+'.webp';
const preview=id=>'./previews/'+id+'.webp';
function board(c,heroic=false){
 const {id:battle,act=1}=c;
 const group='Act '+numerals[act], panel=act===4&&battle==='kiln'?'broken-kiln':battle;
 const id=heroic?'heroic-'+battle:panel;
 const lord=heroic&&legend[battle];
 const kind=heroic?'Heroic':c.contract?'Contract':battle==='choir'?'Standalone':'Story';
 const name=lord?lord.name:c.title;
 const location=c.location||c.subtitle;
 const details=[['Act',numerals[act]],['Encounter',kind]];
 if(lord)details.push(['Battlefield',c.title],['Challenge',lord.challenge]);
 else if(location)details.push(['Location',location]);
 if(c.tip&&!lord)details.push(['Tactics',c.tip]);
 const encounter=battle==='glassfen'?'glassfen':battle==='choir'?'':act<=2?'campaign':act===3?'varda':'lantern';
 return {id,battle,encounter,heroic,category:'Battlefields',name,group,kind,
  description:lord?lord.objective:c.brief||c.goal,image:preview(id),painting:art(panel),
  stage:'field',details,tags:[kind,c.title,location].filter(Boolean)};
}
export const fields=stories.flatMap(c=>legend[c.id]?[board(c),board(c,true)]:[board(c)]).sort((a,b)=>
 numerals.indexOf(a.group.slice(4))-numerals.indexOf(b.group.slice(4))||Number(a.heroic)-Number(b.heroic));
export const summons=catalogue.map(s=>({
 category:'Summons',id:s.order,name:s.label,group:s.kind,description:s.effect,stage:'summon',
 image:preview('summon-'+s.order),href:'/v4/summons/#'+s.order,tags:['Act '+s.act,s.source,s.relic].filter(Boolean),
 details:[['Source','Act '+s.act+' · '+s.source],['Cost',s.ap+' AP · '+(s.note?'1–2':s.focus)+' Focus'],
  ['Unlock',s.unlock],...(s.relic?[['Relic',s.relic]]:[]),['Story',s.story]]
}));
export const paintings=[
 ...[['cover','The Fallow Crown'],['frontispiece','Frontispiece'],['valley','The valley'],['promise','The promise']].map(([id,name])=>({
  category:'Paintings',id,name,group:'Opening',image:art(id)})),
 ...fields.filter(f=>!f.heroic).map(f=>({id:f.id,category:'Paintings',group:f.group,
  image:f.painting,name:f.name,description:f.tags[2],field:f.id}))
];
