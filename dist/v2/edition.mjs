// One immutable survey per page, shared by actions, input and rendering.
import {campaign3} from '../v3/routes.mjs';
const page=globalThis.document?.documentElement?.dataset?.encounter;
const params=new URLSearchParams(globalThis.location?.search);
export const illuminated=page==='glassfen'&&globalThis.document?.documentElement?.dataset?.edition==='v3';
export const iconEdition=illuminated&&!campaign3();
export const lantern=page==='lantern';
export const varda=page==='varda';
export const campaign=page==='campaign'||varda||lantern;
export const glassfen=page==='glassfen'||campaign;
export const journey=campaign||glassfen&&!iconEdition&&(campaign3()||params.has('journey'));
async function encounter(){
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
export const chapters=lantern?(await import('../lantern/story.mjs')).chapters:varda?(await import('../varda/story.mjs')).chapters:journey?[...(await import('../shrine/chronicle.mjs')).chapters,...(await import('../shrine/winter-story.mjs')).northernChapters]:[];
export const chapter=lantern?(await import('../lantern/story.mjs')).byId(mapId):chapters.find(c=>c.id===mapId);
export const titleOfBattle=chapter?.title||(glassfen?'Glassfen':'The Sunken Choir');
export const focusHeight=id=>varda&&id==='boss'?2.55:id==='knight'?2.04:id==='thorn'?1.31:id==='mire'?1.86:1.55;
