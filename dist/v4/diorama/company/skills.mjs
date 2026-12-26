// Skill setup and the three paths read the same campaign record. Looking at
// a different school's skills must never switch the job worn in battle.
import {skillSlots} from '../../company/setup.mjs';
import {tree,links} from '../../company/progress.mjs';
import * as rules from '../../../varda/gear.mjs';
import {skillText} from '../../../v2/acts/kit.mjs';
import {icon} from '../../../shrine/icons.mjs';
import {availableJobs} from './access.mjs';

const names={active:'Extra signature',trait:'Trait',finalSkill:'Final skill'};
const marks=[['','heart','sanctuary','leaf','lantern','sun','beacon','sunburst'],['','sword','warden','duelist','mason','lancer','sun','lightning'],['','ember','magic','censer','beacon','fireproof','sunburst','pyre']];
// The battle orders and the heraldic atlas use different names for these moves.
const artNames={pin:'arrow',mend:'heart',dressing:'balm',hammer:'mallet'};
export const artIcon=id=>icon(artNames[id]||id);
const coords=[[50,11],[27,37],[73,37],[17,63],[50,63],[83,63],[30,89],[70,89]];
const mark=s=>s.key?icon(marks[s.key.split('.')[1]][s.key.split('.')[2]]):icon(s.id);
const describe=s=>s.key?s.description:skillText(s.id)||s.description;
const choose=(act,val,on,content)=>'<button type="button" data-act="'+act+'" data-val="'+val+'" aria-pressed="'+on+'">'+content+'</button>';
const save=(camp,slot,id)=>slot==='finalSkill'?camp.setFinal(id):camp.equip(slot,id);

export function skillPanel(p,ui,camp){
 const toggle='<div class="c-switch" role="group" aria-label="Skills">'+
  choose('learn','',!ui.learn,'Skill setup')+choose('learn','1',ui.learn,'Learn skills')+'</div>';
 if(ui.learn)return study(p,ui,camp,toggle);
 const {j,signature,options}=skillSlots(p);
 const available=Object.keys(names).filter(k=>options[k].length);
 const signatureCard='<div class="s-native"><i>'+mark(signature)+'</i><div><small>'+j.name+' · Always equipped</small><h3>'+signature.name+'</h3><p>'+describe(signature)+'</p></div></div>';
 if(!available.length){
  const first=j.skills[1];
  return {html:toggle+signatureCard+'<div class="s-start"><h3>Choose a trait</h3><p>Learn a trait to equip it alongside '+signature.name+'. You can keep it when you change jobs.</p><div><i>'+mark(first)+'</i><span><b>'+first.name+' · '+first.cost+' JP</b>'+describe(first)+'</span></div></div>',
   hint:p.jp[j.id]+' JP available. '+(p.jp[j.id]<first.cost?'Earn JP in battle.':'Choose a skill to learn.'),train:true};
 }
 const key=available.includes(ui.slot)?ui.slot:available[0],list=options[key];
 const worn=k=>options[k].find(s=>s.id===p[k]),current=worn(key);
 const pick=list.find(s=>s.id===ui.choice)||current||list[0],removing=current===pick;
 const slots=available.map(k=>{
  const s=worn(k);
  return choose('slot',k,k===key,'<small>'+names[k]+'</small><b>'+(s?.name||'Choose skill')+'</b>');
 }).join('');
 const rows=[...list].sort((a,b)=>(b===current)-(a===current)).map(s=>{
  const school=s.key?j:rules.skillJob(s.id);
  return choose('choice',s.id,s===pick,'<i>'+mark(s)+'</i><span><b>'+s.name+'</b><small>'+school.name+'</small></span>'+(s===current?'<strong>Equipped</strong>':''));
 }).join('');
 return {slot:key,html:toggle+signatureCard+'<div class="s-slots" role="group" aria-label="Skill slots">'+slots+'</div>'+
  '<div class="s-options" role="group" aria-label="'+names[key]+' choices">'+rows+'</div>',
  detail:'<b>'+pick.name+'</b> '+describe(pick),
  hint:removing?'Equipped as '+names[key].toLowerCase()+'.':current?'Replaces '+current.name+'.':'Fills the '+names[key].toLowerCase()+' slot.',
  label:removing?'Remove':'Equip '+pick.name,quiet:removing,
  run:()=>save(camp,key,removing?'':pick.id),done:pick.name+(removing?' removed.':' equipped.')};
}

function study(p,ui,camp,toggle){
 const open=availableJobs(p,rules),school=open.find(j=>j.id===ui.school)||rules.job(p.job);
 const {path,node:index}=ui,view={...p,job:school.id};
 const {title,rows}=tree(view,path),node=rows[index],bank=p.jp[school.id],rank=rules.rank(view);
 const base=school.skills[path],native=school.id===p.job;
 // The signature is free on its own job, even before buying its use elsewhere.
 // Its branch is available immediately. The other paths begin with a trait.
 const known=i=>i?rows[i].owned:p.learned.includes(base.id);
 const state=(r,i)=>known(i)?'Learned':!i&&!path&&native?'Job skill':rank<r.needed?'Rank '+r.needed:r.open?r.cost+' JP':'Locked';
 const wires=links.flatMap((from,k)=>from.map(a=>{
  const [x,y]=coords[a],[u,v]=coords[k],m=(y+v)/2;
  return '<path'+(rows[a].owned&&rows[k].open?' class="on"':'')+' d="M'+x+' '+y+'V'+m+'H'+u+'V'+v+'"/>';
 })).join('');
 const schools=open.map(j=>'<option value="'+j.id+'"'+(j===school?' selected':'')+'>'+j.name+'</option>').join('');
 const paths=[0,1,2].map(i=>choose('path',i,i===path,tree(view,i).title+'<small>'+(i?'Trait':'Signature')+'</small>')).join('');
 const nodes=rows.map((r,i)=>'<button type="button" data-act="node" data-val="'+i+'" aria-pressed="'+(i===index)+'" class="'+(known(i)?'known':r.open?'ready':'shut')+'" style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%"><i>'+icon(i?marks[path][i]:base.id)+'</i><b>'+r.name+'</b><small>'+state(r,i)+'</small></button>').join('');
 const html=toggle+'<div class="c-school"><label>'+icon('job-'+school.id)+'<select id="school" aria-label="Training job">'+schools+'</select></label><p>Rank '+rank+'</p><p><b>'+bank+'</b> JP</p></div>'+
  '<div class="c-paths" role="group" aria-label="Paths">'+paths+'</div>'+
  '<div class="c-tree" role="group" aria-label="'+title+'"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+wires+'</svg>'+nodes+'</div>';
 const slot=index>5?'finalSkill':index?'':base.type,id=index?node.key:base.id;
 const kind=index>5?'Final skill':index?'Job bonus':path?'Trait':'Signature';
 const detail='<b>'+node.name+' · '+kind+'</b> '+(index?node.description:describe(base));
 const applies=slot==='trait'||slot==='active'&&!native||slot==='finalSkill'&&native;
 const equipped=slot&&p[slot]===id;
 const automatic=slot==='active'?'Comes with '+school.name+'.':slot==='finalSkill'?'Equip as '+school.name+'.':'Automatic as '+school.name+'.';
 if(known(index)){
  if(!applies||equipped)return {html,detail,hint:applies?'Equipped.':automatic};
  const replaced=skillSlots(p).options[slot].find(s=>s.id===p[slot]);
  return {html,detail,hint:replaced?'Replaces '+replaced.name+'.':'Ready for the '+names[slot].toLowerCase()+' slot.',
   label:'Equip '+node.name,run:()=>save(camp,slot,id),done:node.name+' equipped.'};
 }
 const need=links[index].map(i=>rows[i].name).join(' or ');
 const transfer=!index&&!path&&native;
 const hint=rank<node.needed?'Reach rank '+node.needed+' with '+school.name+'.':!node.open?'Learn '+need+' first.':
  (transfer?'Already equipped. Learn to use with other jobs. ':!slot?automatic+' ':'')+
  (bank<node.cost?'Earn '+(node.cost-bank)+' more JP.':transfer?'':'Spend '+node.cost+' of '+bank+' JP.');
 const can=node.open&&bank>=node.cost;
 return {html,detail,hint,label:can?'Learn · '+node.cost+' JP':'',
  run:can?()=>index?camp.learn(path,index,school.id):camp.train(base.id):null,done:node.name+' learned.'};
}
