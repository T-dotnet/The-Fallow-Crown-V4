import test from 'node:test';
import assert from 'node:assert/strict';
import {schools,rites} from './dist/shrine/callings.mjs';
import {icon} from './dist/shrine/icons.mjs';

function drawing(id){
 const svg=icon(id);
 assert.ok(svg.includes('class="sigil sigil-'+id+'"'),id+' resolved to a fallback');
 assert.match(svg,/aria-hidden="true".*focusable="false".*viewBox="0 0 32 32"/);
 assert.doesNotMatch(svg,/\bid=|url\(|href=|NaN|undefined|<image|<text|<script/i);
 const body=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
 assert.match(body,/<path |<circle /);
 assert.equal((body.match(/<g /g)||[]).length,(body.match(/<\/g>/g)||[]).length);
 return body;
}

test('The calling seals, Hour Regent, hidden seal and signature marks are distinct drawings',()=>{
 const seals=[...schools.map(job=>job.id),'regent','secret'];
 const seen=new Set(['job-warden','job-cantor','job-duelist','job-storm','job-saint','job-founder','crown','lock'].map(drawing));
 for(const id of seals){
  const badge=drawing('job-'+id);
  assert.equal(badge,drawing(id));
  assert.ok(!seen.has(badge),id);
  assert.match(badge,/currentColor/);
  assert.match(badge,/--sigil-(?:jade|ruby|highlight)/);
  seen.add(badge);
 }
 for(const id of Object.keys(rites)){
  const mark=drawing(id);
  assert.ok(!seen.has(mark),id);
  assert.match(mark,/currentColor/);
  seen.add(mark);
 }
});

test('Each school has marks for all its techniques without revealing either hidden school',()=>{
 const hidden=drawing('job-secret');
 const techniques=new Set();
 for(const job of schools){
  if(job.secret)assert.doesNotMatch(hidden,new RegExp(job.id+'|'+job.name,'i'));
  const marks=job.skills.map(({id,type})=>{
   const mark=drawing(id);
   if(type==='trait')techniques.add(mark);
   return mark;
  });
  assert.equal(new Set(marks).size,job.skills.length,job.id);
 }
 assert.equal(techniques.size,18);
 for(const invalid of ['job-missing','constructor','__proto__'])assert.equal(icon(invalid),icon('info'));
});

test('Opening Volley and Snow Blind have silhouettes independent of the basic commands',()=>{
 for(const [skill,base] of [['skirmish','arrow'],['snowblind','inspect']]){
  assert.equal(drawing(skill).includes(drawing(base)),false,skill);
 }
});

test('The mason’s defensive art keeps its own key separate from the boss summon',()=>{
 const ward=schools.find(s=>s.id==='mason').skills.find(k=>k.type==='active');
 assert.equal(ward.id,'masonward');
 assert.ok(drawing(ward.id).includes('--sigil-ruby'));
 assert.notEqual(icon('bastion'),icon(ward.id));
});
