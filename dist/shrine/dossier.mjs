import {job,item,skill,activeSkills,rankProgress} from './jobs.mjs';
import {cell,dist,mapId} from './board.mjs';
import {describe,issue,reach,targets,threat,sealed} from './encounter.mjs';
import {icon} from './icons.mjs';

// Only the resolver knows who the sentry can see or where a beast can land.
// Simulate passing now, then discard the copy, just as the end-turn preview does.
export function readUnit(vm,u,role){
 const {s,profile}=vm,id=u.id,mara=id==='mara',ally=s.allies.some(a=>a.id===id);
 const enemy=!mara&&!ally,actor=mara?s:u,tile=cell(u.at),dead=!u.hp;
 const end=issue(s,'end'),events=end?.events||[];
 const future=mara?end?.state:end?.state?.[enemy?'foes':'allies'].find(f=>f.id===id);
 const changes=events.filter(e=>e.actor===id&&enemy||e.damage.some(d=>d.id===id));
 const watch=threat(s),locked=id==='heart'&&sealed(s);
 const profession=mara?job(s.loadout.job):null;
 const weapon=mara?item(s.loadout.weapon):null,shield=mara?item(s.loadout.shield):null;
 const progress=mara?rankProgress(profile,profession.id):null;
 const status=[];
 if(dead)status.push('Fallen');
 if(locked)status.push('Sealed');
 if(actor.poison)status.push('Venom ×'+actor.poison);
 if(mara&&s.guard)status.push(s.guard);
 if(mara&&s.ward)status.push('Warded');
 if(mara&&s.light)status.push('Lantern ×'+(s.light-s.turn));
 if(s.staggered&&s.intent?.part===id)status.push('Staggered');
 if(s.fire[u.at])status.push('Burning ground');
 if(s.ice[u.at])status.push('Ice');
 if(s.steam[u.at])status.push('Steam');
 const rows=[],stats=[];
 const row=(glyph,title,detail,tag='')=>rows.push({glyph,title,detail,tag});
 const stat=(title,value)=>stats.push({title,value});
 const risk=watch?.tiles.includes(u.at)&&!enemy;
 const outcome=changes.map(e=>e.kind==='enemy-move'?'Advance to '+e.to:e.text).filter(Boolean);
 const hp=future?.hp??u.hp;
 const count=k=>dead?0:Object.keys(targets(s,k)).length;
 const availability=k=>count(k)?'Ready':'Unavailable';
 const range=k=>reach(s,k);
 if(!enemy){
  const move=mara?'move':'move-'+id,art=mara?'strike':'art-'+id;
  stat('Move',actor.moved?'Spent':range(move)+' tiles');
  stat('Destinations',count(move));
  stat('Action',actor.acted?'Spent':dead?'Fallen':'Ready');
  if(mara){
   row('job-'+profession.id,profession.name,profession.perk,'Rank '+progress.rank);
   row('strike',weapon.name,weapon.description,'Weapon');
   row('guard',shield.name,shield.description,'Shield');
   const trait=skill(s.loadout.trait);
   if(trait)row('job',trait.name,trait.description,'Trait');
   for(const a of activeSkills({...profile,...s.loadout}))row(a.id,a.name,a.description,s.charge[a.id]+' left');
   for(const [key,name] of [['strike','Strike'],['bash','Shield bash'],['lightning','Lightning'],['ember','Ember'],['frost','Frost'],['lantern','Lantern']]){
    const r=range(key),uses=s.charge[key];
    row(key,name,(r?'Range '+r:'Self')+(uses!=null?' · '+uses+' left':''),availability(key));
   }
  }else{
   row('job',u.art,u.tactic,availability(art));
   row('targets','Range',range(art)+' tiles',count(art)+' targets');
   row('magic','Uses remaining',u.charges==null?'Unlimited':String(u.charges));
  }
 }else{
  const distance=dist(s.at,u.at);
  stat('From Mara',distance+' tiles');
  stat('Target',locked?'Sealed':dead?'Fallen':'Exposed');
  stat('Next square',future?.at||u.at);
  if(watch?.part===id)row('enemy',watch.name,watch.note,watch.damage+' damage');
  if(s.boss){
   const locks=s.foes.filter(a=>a.hp&&a.id!=='heart');
   row('guard',locked?'Core sealed':'Mechanism',locks.length?'Destroy '+locks.map(a=>a.name).join(', ')+' to expose the core.':'The core is vulnerable.');
  }
  if(u.tactic)row('enemy',role,u.tactic);
  const spells=['strike','bash','lightning','ember','frost',...activeSkills({...profile,...s.loadout}).map(a=>a.id)];
  const attacks=spells.filter(k=>!dead&&!locked&&targets(s,k)[u.at]).map(k=>skill(k)?.name||k[0].toUpperCase()+k.slice(1));
  row('strike','Mara’s options',attacks.join(' · ')||'No direct attack available from '+s.at+'.');
 }
 row('move',u.at+' · '+tile.name,describe(s,u.at),'Height '+tile.level);
 return {stats,rows,hp,status,enemy,role:profession?.name||role,progress,
  forecast:dead?'Fallen':outcome.join('  /  ')||(risk?watch.name:'No immediate threat'),
  art:new URL('./art/'+(mara?'mara.webp':ally?'ally-'+id+'.jpg':'diary/'+mapId+(s.boss?'':'-'+id)+'.webp'),import.meta.url).href};
}

const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function dossier(vm,u,role){
 const d=readUnit(vm,u,role),p=d.progress;
 return '<section class="di-record'+(d.enemy?' hostile':'')+'" aria-labelledby="di-name">'+
  '<div class="di-id"><div class="di-portrait"><img alt="" src="'+d.art+'"></div><div>'+
  '<div class="di-over">'+esc(d.role)+'</div><h2 id="di-name">'+esc(u.name)+'</h2>'+
  '<div class="di-health"><b>HP</b> '+u.hp+' / '+u.max+' <span>'+esc(u.at)+' · '+esc(cell(u.at).name)+'</span></div>'+
  '<div class="di-life"><i style="width:'+100*u.hp/u.max+'%"></i></div>'+
  '<div class="di-effects">'+esc(d.status.join(' · ')||'No active effects')+'</div></div></div>'+
  '<div class="di-stats">'+d.stats.map(q=>'<div>'+esc(q.title)+'<b>'+esc(q.value)+'</b></div>').join('')+'</div>'+
  '<div class="di-orders" tabindex="0" aria-label="Unit information">'+
  '<div class="di-watch"><b>Turn '+vm.s.turn+' · If you end now</b><strong class="'+(d.hp<u.hp?'loss':'')+'">'+d.hp+' HP</strong><p>'+esc(d.forecast)+'</p></div>'+
  (p?'<div class="di-xp">Experience <b>'+p.xp+(p.next?' / '+p.next:' · Master')+'</b> <span>'+vm.profile.jp[vm.s.loadout.job]+' JP</span></div>':'')+
  d.rows.map(r=>'<div class="di-entry">'+icon(r.glyph)+'<div><strong>'+esc(r.title)+'</strong><p>'+esc(r.detail)+'</p></div><small>'+esc(r.tag)+'</small></div>').join('')+
  '</div></section>';
}
