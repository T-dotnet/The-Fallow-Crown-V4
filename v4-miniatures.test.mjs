import test from 'node:test';
import assert from 'node:assert/strict';
import {icon} from './dist/shrine/icons.mjs';
import {enamel as field} from './dist/v3/command/enamel.mjs';
import {skyArt} from './dist/v3/command/weather.mjs';
import {enamel as glassfen} from './dist/v3/glassfen/hud-icons.mjs';

function tile(svg){
 const match=svg.match(/data-miniature="(orders|arts)" data-cell="([0-3]-[0-3])"/);
 assert.ok(match,'Expected a painted miniature');
 assert.match(svg,/aria-hidden="true"/);
 assert.match(svg,/<path /,'Keep an inline drawing for earlier editions and forced colours');
 return match[1]+'/'+match[2];
}

test('The two V4 sheets cover 32 distinct orders, abilities and travel signs',()=>{
 const marks=[
  ...['move','strike','arts','bag','guard','end','beacon','wave','camera','forecast','list','details','rally','tonic','repair'].map(glassfen),
  icon('crown'),
  glassfen('bash'),glassfen('pin'),glassfen('lantern'),field('heart'),
  ...['ember','frost','storm','channel','salt','balm','menu','auto'].map(glassfen),
  ...['map','book','home','coin'].map(icon)
 ];
 marks.forEach((svg,i)=>assert.equal(tile(svg),(i<16?'orders':'arts')+'/'+(i%4)+'-'+Math.floor(i%16/4)));
});

test('Both battle modes and inventory use the same paintings and leave the weather forecast distinct',()=>{
 for(const key of ['move','strike','arts','bag','guard','end','camera','forecast','list','menu','auto'])
  assert.equal(tile(glassfen(key)),tile(field(key)),key);
 for(const [action,key] of [['pin','arrow'],['storm','lightning'],['repair','mallet'],['details','inspect']])
  assert.equal(tile(glassfen(action)),tile(icon(key)),action);
 for(const [action,key] of [['I','beacon'],['V','crown'],['heart','health']])
  assert.equal(tile(field(action)),tile(icon(key)),action);
 for(const sky of ['clear','rain','snow','storm','wet','heat'])
  assert.doesNotMatch(skyArt(sky),/data-miniature/);
 for(const key of ['info','job-storm','tempest','no-such-icon'])
  assert.doesNotMatch(icon(key),/data-miniature/);
});
