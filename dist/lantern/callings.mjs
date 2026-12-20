// Mara carries a school, one learned signature and one learned trait.
// Keep the original five wardrobe keys separate from the two gem sockets.
// Old journals have no training snapshot and use the original Lantern deck.
import {job,item,skill} from '../varda/gear.mjs';
import {rite,ritePower,addForce,armour} from '../shrine/callings.mjs';
import {protection,winterBonus} from '../shrine/winter-gear.mjs';
import {signatureCost,skillText} from '../v2/acts/kit.mjs';

const specialPower={edict:3,keylance:2,watchblade:2,hornblade:3,sabre:2,vesper:2};
export function prepare(u,p){
 if(!p||typeof p!=='object'||Array.isArray(p))return;
 const learned=id=>Array.isArray(p.learned)&&p.learned.includes(id);
 const known=slot=>learned(p[slot])&&skill(p[slot])?.type===slot?p[slot]:'';
 const school=job(p.job)||job('warden'),native=school.skills.find(k=>k.type==='active');
 const weapon=item(p.weapon)?.slot==='weapon'?p.weapon:'sword';
 const shield=item(p.shield)?.slot==='shield'?p.shield:'sun';
 const trait=known('trait'),active=known('active');
 u.loadout={job:school.id,weapon,shield,trait,active};
 u.uses={[native.id]:native.uses};
 if(active)u.uses[active]=skill(active).uses;
 u.light=0;
 u.ward=shield==='ringguard';
 u.max+=(school.id==='regent'?2:0)+(trait==='raiment'?3:0)+(shield==='fenhide'?4:0);
 u.hp=u.max;
 u.power+=(specialPower[weapon]||0)+(trait==='valor'?1:0);
 if(weapon==='keylance'||weapon==='hornblade')u.range=2;
 if(school.id==='duelist')u.move=6;
 if(trait==='reservoir')u.focus=u.maxFocus;
 u.tactic='Guard to counter a close attacker. Strike or Guard restores 1 Focus.';
}

export const fireproof=u=>u.relic==='firebird'||u.loadout?.trait==='fireproof'||u.loadout?.shield==='reliquary';
const insulated=u=>u.loadout.trait==='grounded'||u.loadout.shield==='rime';
export function reduction(s,u,ranged){
 const k=u.loadout;
 if(!k)return 0;
 return armour(k,{...u,ranged})+protection({...u,moved:u.moved||u.lunged,ice:s.ice},ranged?'arrow':'spear')+
  (k.job==='warden'?1:0)+(k.shield==='rainshield'?2:k.shield==='watchshield'?1:k.shield==='ringguard'&&ranged?3:
   k.shield===(ranged?'mirror':'kite')?2:0);
}

const burns=['ember','pyre'],cold=['frost','whiteout'],sky=['storm','tempest','polestar'];
const elements=id=>burns.includes(id)?'fire':cold.includes(id)?'ice':sky.includes(id)?'storm':
 id==='strike'?'basic':'physical';
function passive(u,v,kind,distance){
 return addForce(u.loadout,{kind,distance,hp:u.hp,max:u.max,targetHP:v.hp,targetMax:v.max,light:u.light,ward:u.ward});
}
function force(b,s,u,id,to,v,soaked){
 const k=u.loadout,distance=b.dist(u.at,v.at),kind=id==='storm'?'lightning':id;
 const extra=passive(u,v,kind,distance)+
  winterBonus(u.lunged?{...u,moved:true}:u,{kind,actor:u.id,to},v);
 if(id==='counter')return extra+5+(k.trait==='vengeance'?5:k.trait==='riposte'?4:0);
 const charged=conducts(b,s,to);
 const power=rite(id)?ritePower(id,{distance,primary:v.at===to,wet:wet(b,s,v.at)||soaked?.(s,v),wounded:v.hp<v.max}):({
  strike:u.power,bash:6,lunge:10,ember:12,frost:11,sunburst:v.at===to?6:4,
  tempest:wet(b,s,v.at)?10:6,storm:(charged?10:7)+(k.job==='storm'?charged?2:3:0)
 })[id];
 const spell=k.weapon==='sceptre'&&(id==='sunburst'||[...burns,...cold,...sky].includes(id));
 return power+extra+(spell?2:0);
}
// The dam's running mill races are a continuous water network, including
// the wheel and the claw above it. Ice cuts the circuit one tile at a time.
export const wet=(b,s,q)=>(b.cell(q)?.kind==='water'||
 !!b.races?.some((row,i)=>s.bells.includes(b.wheels[i])&&row.includes(q)))&&!s.ice[q];
const conducts=(b,s,q)=>wet(b,s,q)||!!s.steam[q];
export function network(b,s,q,depth=Infinity){
 const found=new Map([[q,0]]);
 const accepts=depth===Infinity?conducts:wet;
 if(accepts(b,s,q))for(const [at,n] of found){
  if(n>=depth)continue;
  for(const p of b.cell(at).edges)if(!found.has(p)&&!s.broken.includes(p)&&accepts(b,s,p))found.set(p,n+1);
 }
 return [...found.keys()];
}
function vacant(s,q,blocks){
 return !blocks(s,q)&&!s.units.some(v=>v.hp&&v.at===q);
}
function landing(b,s,u,to,blocks){
 return b.cell(u.at).links.find(q=>b.cell(q).links.includes(to)&&vacant(s,q,blocks));
}
const labels={
 bash:'Bash',ember:'Ember',storm:'Storm',frost:'Frost',lantern:'Lantern',jump:'Leap'
};
const turns=u=>u.loadout.trait==='longlight'?5:3;
const reach=u=>+(u.loadout.job==='cantor')+Number(!!u.light);
export function orders(b,s,u,foes,friends,blocks,put){
 const from=u.at,within=(q,n)=>b.dist(from,q)<=n;
 const marked=(n,check=()=>true)=>foes.filter(v=>within(v.at,n)&&check(v.at)).map(v=>v.at);
 const own=[from],nearby=b.cell(from).links,extra=reach(u);
 const offer=(id,range,focus,tiles,note,reason,ap=2)=>{
  const uses=u.uses[id],limited=uses!=null;
  const opt=put(id,labels[id]||skill(id).name,ap,uses===0?[]:tiles,
   uses===0?'No uses left':reason||'No enemy within '+range,focus,'art');
  opt.range=range;
  if(limited)opt.uses=uses;
  opt.description=(limited?uses+' left · ':'')+note;
 };
 for(const id of Object.keys(u.uses)){
  // The throne's seal and a trained Reprieve draw on the same charge.
  if(id==='vesna')continue;
  const r=rite(id),range=r?.range??({rally:2,lunge:2,sunburst:4})[id]??0;
  let tiles=range?marked(range):own,reason;
  if(id==='rally'){
   tiles=friends.filter(v=>within(v.at,2)).map(v=>v.at);
  }else if(id==='lunge'){
   tiles=marked(2,q=>b.dist(from,q)===2&&landing(b,s,u,q,blocks));
   reason='Need an open step to a foe 2 tiles away';
  }else if(id==='tempest'&&!foes.length){tiles=[];reason='No exposed foes'}
  // Light signatures can be paired with a Strike. A limited charge and
  // Focus still gate each cast, even with the Crown of Dawn equipped.
  const quick=['rally','lunge','sunburst','reedshot','pyre','whiteout','poultice','ransom','masonward'].includes(id);
  offer(id,range,id==='writ'?2:signatureCost(id),tiles,skillText(id)||skill(id).description,reason,quick?1:2);
 }
 offer('bash',1,1,marked(1,q=>nearby.includes(q)),'Interrupt an adjacent soldier. Boss parts keep their attacks.');
 offer('ember',4+extra,1,marked(4+extra),'Fire in a cross within '+(4+extra)+' tiles. Ignites dry ground.');
 const douse=b.cells.filter(c=>within(c.id,5+extra)&&(s.fire[c.id]||wet(b,s,c.id))&&!s.broken.includes(c.id));
 const frost=[...new Set([...marked(5+extra),...douse.map(c=>c.id)])];
 offer('frost',5+extra,1,frost,'Freeze a cross within '+(5+extra)+' tiles. Put out fires.','No enemy, fire or water in reach');
 const storm=new Set();
 for(const v of foes)for(const q of network(b,s,v.at))if(within(q,5+extra))storm.add(q);
 offer('storm',5+extra,2,[...storm],'Storm within '+(5+extra)+'. Water and steam carry it.'+
  (insulated(u)?' Mara is insulated.':' A current through Mara costs 5 HP.'));
 offer('lantern',0,1,u.light?[]:own,'+1 spell range for '+turns(u)+' turns.','Lantern already lit',1);
 if(u.loadout.trait==='vault'){
  const tiles=u.moved?[]:b.cells.filter(c=>b.dist(from,c.id)===2&&vacant(s,c.id,blocks)).map(c=>c.id);
  offer('jump',2,0,tiles,skillText('vault'),u.moved?'Already moved':'No free landing',1);
 }
}

const kindFor={rally:'rally',lantern:'mend',sanctuary:'mend',writ:'rally',sunburst:'storm',
 tempest:'storm',lunge:'strike',counter:'parry',reedshot:'storm',sunpike:'storm',ransom:'storm',
 whiteout:'frost',pyre:'ember',poultice:'mend',masonward:'mend',nightreel:'storm',polestar:'storm'};
function area(b,s,u,id,to,step){
 if(id==='storm')return network(b,s,to);
 if(id==='writ')return s.units.filter(v=>v.hp&&v.side==='hero').map(v=>v.at);
 if(id==='tempest'||id==='nightreel')return step.foes(s).filter(v=>id==='tempest'||b.dist(v.at,u.at)<=2).map(v=>v.at);
 if(['ember','frost','sunburst','rally'].includes(id)||rite(id)?.area==='cross'){
  const spread=id==='frost'&&u.loadout.trait==='deepfreeze'?network(b,s,to,3):[];
  return [...new Set([...step.zone(to),...spread])].filter(q=>!s.broken.includes(q));
 }
 return [to];
}

// Preview and execution share the whole transaction, including landing,
// equipment boosts, elemental scaling, seals, self-damage and healing caps.
export function techniques(b,step,{hit,heal,brand,soaked}){
 // Echoes are shared by the party. Only the caster's own school applies,
 // before gem scaling, without treating the Phoenix as an Ember spell.
 function echo(s,u,id,v,base,element){
  return hit(s,v,base+passive(u,v,id,b.dist(u.at,v.at)),element,u);
 }
 function recover(u,hits,n=0){
  if(u.loadout?.trait==='mercy')n+=4*hits.filter(h=>h.dead&&h.id!==u.id).length;
  if(!u.hp||!n)return;
  // Vesna and a lightning circuit can already have changed the caster's
  // health. Report one net change matching the final animation frame.
  const h=hits.find(h=>h.id===u.id),restored=heal(u,n);
  if(h){h.damage+=restored.damage;h.hp=u.hp}
  else hits.push(restored);
 }
 function cast(s,u,o,to,emit){
  const id=o.id,k=u.loadout,r=rite(id);
  if(u.uses[id]!=null)u.uses[id]--;
  if(id==='lunge'){
   const from=u.at;
   u.at=landing(b,s,u,to,step.blocks);
   u.lunged=true;
   u.face=b.aim(from,u.at);
   emit({kind:'move',order:id,actor:u.id,from,to:u.at,aim:to,tiles:[u.at],path:[from,u.at],text:'Lunge · '+u.at});
  }
  const tiles=area(b,s,u,id,to,step),hits=[],element=elements(id);
  const effect=[];
  if(to!==u.at)u.face=b.aim(u.at,to);
  const kind=kindFor[id]||id;
  if(kind!=='mend'&&kind!=='rally'){
   for(const v of step.foes(s))if(tiles.includes(v.at)){
    hits.push(hit(s,v,force(b,s,u,id,to,v,soaked),element,u,id));
    if(id==='bash'&&!b.boss&&s.intents.some(x=>x.actor===v.id)){
     s.intents=s.intents.filter(x=>x.actor!==v.id);effect.push('Interrupted');
    }
   }
   if(id==='strike')u.focus=Math.min(u.maxFocus,u.focus+1);
   if(id==='storm'&&conducts(b,s,to)&&tiles.includes(u.at)&&!insulated(u)){
    hits.push(hit(s,u,5,'physical'));
   }
   if(burns.includes(id))brand(s,id==='pyre'?[to]:tiles);
   if(cold.includes(id))for(const tile of tiles){
    if(s.fire[tile]){delete s.fire[tile];s.steam[tile]=2}
    s.ice[tile]=2;
   }
  }
  let recovery=r?.heal||0;
  if(id==='sanctuary')recovery=12;
  if(k.weapon==='vesper'&&id==='strike'&&hits.some(h=>h.damage))recovery+=2;
  if(id==='rally'||id==='writ'){
   for(const v of s.units)if(v.side==='hero'&&v.hp&&tiles.includes(v.at)){
    const h=heal(v,id==='rally'?8:6);
    if(id==='rally'){
     if(v.poison)v.poison=0;
     if(v!==u&&v.focus<v.maxFocus){v.focus++;h.focus=1}
    }
    hits.push(h);
   }
  }
  recover(u,hits,recovery);
  if(r?.cure&&u.poison){u.poison=0;effect.push('Venom cured')}
  if(id==='sanctuary'||r?.ward){u.ward=true;effect.push('Ward')}
  if(id==='lantern'||r?.light){
   u.light=Math.max(u.light,id==='lantern'?turns(u):r.light);
   effect.push('Lantern '+u.light);
  }
  const e={kind,actor:u.id,order:id,from:u.at,to,hits,tiles,element:elements(id),text:[o.label,...effect].join(' · ')};
  if(id==='strike')e.element=hits[0]?.element??null;
  if(e.element==='physical')e.element=null;
  emit(e);
  return e;
 }
 function preview(s,o,to){
  const copy=structuredClone(s),a=copy.units.find(u=>u.id===s.active);
  const e=cast(copy,a,o,to,()=>{});
  const target=e.hits.find(h=>h.at===to)||e.hits[0];
  const report=e.hits.map(h=>{
   const v=s.units.find(u=>u.id===h.id);
   const amount=h.damage>0?'−'+h.damage:h.damage<0?'+'+(-h.damage):'0';
   const status=h.dead?' · Defeat':h.focus?' · +1 Focus':!h.damage&&v.side==='enemy'?' · Protected':'';
   return v.name+' '+amount+' HP'+status;
  });
  if(o.id==='lunge')report.unshift('Step to '+a.at);
  if(!report.length&&cold.includes(o.id))report.push((s.fire[to]?'Douse fire at ':'Freeze water at ')+to);
  return {text:[e.text,...report,o.cost+' AP'].join(' · '),tiles:e.tiles,element:e.element,damage:Math.max(0,target?.damage||0)};
 }
 return {cast,preview,echo,recover};
}
