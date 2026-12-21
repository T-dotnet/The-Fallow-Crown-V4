import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {people} from '../dist/v4/gallery/people.mjs';
import {fields} from '../dist/v4/gallery/world.mjs';
import {heroes,subject} from '../dist/v2/show/rehearsal.mjs';
import {crew} from '../dist/lantern/economy.mjs';
import {start as choir} from '../dist/v2/rules.mjs';
import {start as glassfen} from '../dist/v2/glassfen/rules.mjs';
import {campaignIds,campaignBoard} from '../dist/v2/acts/boards.mjs';
import {roadRules} from '../dist/v2/acts/roads.mjs';
import {bossRules} from '../dist/v2/acts/bosses.mjs';
import {ids,board} from '../dist/varda/maps.mjs';
import {rules} from '../dist/varda/combat.mjs';
import {survey} from '../dist/lantern/survey.mjs';
import {rules as lanternRules} from '../dist/lantern/combat.mjs';
import {chapters,contracts} from '../dist/lantern/story.mjs';
import {legend} from '../dist/v3/heroic/legend.mjs';

const rows=await people();
const cast=rows.filter(p=>p.category==='Characters');
const enemies=rows.filter(p=>p.category==='Enemies');

test('unique entries, populated details and V4 artwork',()=>{
 assert.equal(new Set(rows.map(p=>p.category+'/'+p.id)).size,rows.length);
 for(const row of rows){
  for(const value of [row.id,row.name,row.group,row.description,row.image,...row.details.flat(),...(row.tags||[])]){
   assert.ok(typeof value==='string'&&value.trim(),row.id);
  }
  if(row.field)assert.ok(fields.find(f=>f.id===row.field),row.id);
  const file=row.image.startsWith('/')?'../dist'+row.image:'../dist/v4/gallery/'+row.image;
  assert.ok(existsSync(new URL(file,import.meta.url)),row.image);
 }
});

test('3D subjects, crew, story and rescue characters',()=>{
 assert.deepEqual(cast.filter(p=>p.heroId).map(p=>p.heroId),heroes.map(h=>h.id));
 for(const p of cast.filter(p=>p.heroId)){
  assert.equal(subject(p.heroId).fullName,p.name);
  assert.equal(p.href,'/v4/show/?hero='+p.heroId);
 }
 for(const name of [...crew.map(c=>c.name),'Sera','Queen Vesna','Anka Kova','Zlata','Katya','Petar',
  'Anya','Dima','Fedya','West ice cutter','East ice cutter','Patient 1','Patient 2','Yakov']){
  assert.ok(cast.find(p=>p.name===name),name);
 }
});

test('every game deployment, including repeated enemies, both kilns and heroic revisits',()=>{
 const battles=[['choir',choir()],['glassfen',glassfen()]];
 for(const id of campaignIds){
  const b=campaignBoard(id);
  battles.push([id,(b.boss?bossRules:roadRules)(b).start()]);
 }
 for(const id of ids)battles.push([id,rules(board(id)).start()]);
 for(const {id} of [...chapters,...contracts])battles.push([id==='kiln'?'broken-kiln':id,lanternRules(survey(id)).start()]);
 for(const id of Object.keys(legend))battles.push(['heroic-'+id,lanternRules(survey(id,true)).start()]);
 assert.deepEqual(new Set(enemies.map(p=>p.field)),new Set(battles.map(([id])=>id)));
 for(const [id,state] of battles){
  const targets=state.units.filter(u=>u.side==='enemy');
  const cards=enemies.filter(p=>p.field===id);
  const multipart=id==='bell'||id==='thresh';
  assert.equal(cards.length,targets.length+Number(multipart),id);
  if(multipart)assert.ok(cards.find(p=>p.group==='Bosses'));
  for(const u of targets){
   const p=cards.find(c=>c.id===id+'-'+u.id);
   assert.equal(p?.name,u.name,id+' / '+u.id);
   const info=Object.fromEntries(p.details);
   assert.equal(info['Starting tile'],u.at);
   assert.equal(Number.parseInt(info.Health,10),u.hp);
  }
 }
 for(const name of ['Exposed Heart','Exposed Drive','Sun chick','Crescent chick','Star chick']){
  assert.ok(enemies.some(p=>p.details.some(([,value])=>value.includes(name))),name);
 }
});
