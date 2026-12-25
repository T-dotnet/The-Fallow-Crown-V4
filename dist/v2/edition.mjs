// One immutable survey per page, shared by actions, input and rendering.
import {campaign3,isV4} from '../v3/routes.mjs';
const page=globalThis.document?.documentElement?.dataset?.encounter;
const params=new URLSearchParams(globalThis.location?.search);
export const illuminated=page==='glassfen'&&globalThis.document?.documentElement?.dataset?.edition==='v3';
export const iconEdition=illuminated&&!campaign3();
export const dungeon=page==='dungeon';
export const lantern=page==='lantern'||dungeon;
export const varda=page==='varda';
export const campaign=page==='campaign'||varda||lantern;
export const glassfen=page==='glassfen'||campaign;
export const journey=campaign||glassfen&&!iconEdition&&(campaign3()||params.has('journey'));
async function encounter(){
 if(dungeon){
  // The run's seed and floor are the whole map. A preview may name both.
  const {rules}=await import('../lantern/combat.mjs');
  const {hall}=await import('../dungeon/run.mjs');
  const field=hall(params);
  return [field,rules(field)];
 }
 if(lantern){
  const {survey}=await import('../lantern/survey.mjs');
  const {rules}=await import('../lantern/combat.mjs');
  // The viewing room stages performances on a private copy of the
  // quarry. A return address must never swap out that survey.
  const {gallery,heroic}=globalThis.document?.documentElement?.dataset||{};
  const field=survey(gallery==='summons'?'quarry':params.get('battle'),
   campaign3()&&heroic==='true'&&gallery!=='summons');
  return [field,rules(field)];
 }
 if(varda){
  const {board,ids}=await import('../varda/maps.mjs');
  const {rules}=await import('../varda/combat.mjs');
  const id=params.get('battle'),survey=board(ids.includes(id)?id:'feast',document.documentElement.dataset.terrain==='1');
  return [survey,rules(survey,params.get('v')==='1'?'1':'2')];
 }
 if(campaign){
  const {campaignBoard,campaignIds}=await import('./acts/boards.mjs');
  const id=params.get('battle');
  const map=campaignBoard(campaignIds.includes(id)?id:'ford');
  const play=map.boss?(await import('./acts/bosses.mjs')).bossRules:(await import('./acts/roads.mjs')).roadRules;
  return [map,play(map)];
 }
 return glassfen?Promise.all([import('./glassfen/board.mjs'),import('./glassfen/rules.mjs')]):
  Promise.all([import('./board.mjs'),import('./rules.mjs')]);
}
const [survey,resolver]=await encounter();
export const board=survey;
export const rules=(journey||iconEdition)&&!varda&&!lantern?(await import('./acts/initiative.mjs')).initiative(resolver):resolver;
export const {cell,cells,point,aim,bells,bridges}=board;
export const {options,targets,danger,path,hint,objective,preview,wet}=rules;
export const contextActions=lantern?['use']:varda?['beacon','relay','channel','repair']:glassfen?['beacon','channel','repair']:['ring','repair'];
export const mapId=campaign?board.id:glassfen?'glassfen':'choir';
// The opening lesson can also be resumed or played with a different party.
// Only suggest a follow-up while it can still do what the lesson promises.
export function openingOrder(s,items){
 if(!isV4()||mapId!=='glassfen'||!s.timeline||s.round!==1||s.result)return;
 const actor=s.units.find(u=>u.id===s.active);
 if(!actor?.moved||actor.ap<2)return;
 const ready=id=>items.some(o=>o.enabled&&o.id===id);
 if(items.some(o=>o.enabled&&contextActions.includes(o.id)))return;
 const liveAttack=id=>s.intents.find(i=>i.actor===id&&!i.interrupted);
 if(actor.id==='mara'&&actor.at==='F6'&&liveAttack('mire')?.tiles.includes('F6')&&ready('guard'))
  return {id:'guard',text:'Parry the Warden with Guard.'};
 if(actor.id==='ivo'&&liveAttack('extra')&&ready('pin')){
  const at=s.units.find(u=>u.id==='extra'&&u.hp)?.at;
  if(at&&targets(s,'pin').includes(at))return {id:'pin',at,text:'Pin '+at+' to stop the arrow.'};
 }
 if(actor.id==='sela'&&actor.at==='E6'&&ready('frost')&&targets(s,'frost').includes('H6')){
  const warden=s.units.find(u=>u.id==='mire'&&u.hp);
  if(warden&&['H6',...cell('H6').edges].includes(warden.at))
   return {id:'frost',at:'H6',text:'Aim at H6 to hit the Warden.'};
 }
}
export const chapters=dungeon?[board.chapter]:lantern?(await import('../lantern/story.mjs')).chapters:varda?(await import('../varda/story.mjs')).chapters:journey?[...(await import('../shrine/chronicle.mjs')).chapters,...(await import('../shrine/winter-story.mjs')).northernChapters]:[];
export const chapter=board.chapter??(lantern?(await import('../lantern/story.mjs')).byId(mapId):chapters.find(c=>c.id===mapId));
export const titleOfBattle=chapter?.title||(glassfen?'Glassfen':'The Sunken Choir');
export const focusHeight=id=>varda&&id==='boss'?2.55:id==='knight'?2.04:id==='thorn'?1.31:id==='mire'?1.86:1.55;
