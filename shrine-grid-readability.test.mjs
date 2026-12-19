import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProfile} from './dist/shrine/jobs.mjs';
import {start,targets,preview} from './dist/shrine/encounter.mjs';
import {createGrid} from './dist/shrine/grid.mjs';
import {group} from './dist/shrine/forge.mjs';
import {cell} from './dist/shrine/board.mjs';

function fixture(){
 const s=start({...createProfile(),party:['archer','mage']});
 const hidden=group(),grid=createGrid({hidden});
 const [tiles,path]=hidden.children;
 function draw(mode,options={}){
  const choices=targets(s,mode);
  grid.update({s,mode,choices,...options},3);
  return choices;
 }
 function mark(id){
  const {x,z}=cell(id),{position,mark}=tiles.geometry.attributes;
  for(let i=0;i<tiles.geometry.drawRange.count;i+=6){
   if(position.getX(i)===x-.5&&position.getZ(i)===z-.5)return mark.getX(i);
  }
 }
 return {s,draw,mark,tiles,path};
}

test('All legal landing squares remain distinct from the route, danger cross and destination',()=>{
 const {s,draw,mark,tiles,path}=fixture();
 const warning={tiles:['D6']};
 for(const id of Object.keys(draw('move',{warning})))assert.equal(mark(id),id==='D6'?11:1,id);
 assert.equal(mark(s.at),4);
 assert.equal(path.visible,false);
 draw('move',{warning,selected:'E6',review:preview(s,'move','E6'),reduce:true});
 assert.equal(mark('C6'),2);
 assert.equal(mark('D6'),12);
 assert.equal(mark('E6'),3);
 assert.equal(tiles.material.uniforms.current.value,0);
 const {position,pigment}=path.geometry.attributes,count=path.geometry.drawRange.count;
 assert.ok(path.visible&&count>0&&count<=position.count);
 assert.ok(position.array.subarray(0,count*3).every(Number.isFinite));
 assert.ok(new Set(pigment.array.subarray(0,count*3).filter((v,i)=>i%3===0)).size===2);
 draw('move',{busy:true});
 assert.ok(!tiles.visible&&!path.visible);
});

test('Spell targets distinguish legal foes from ground and untargetable enemies',()=>{
 const {s,draw,mark}=fixture();
 draw('lightning');
 assert.equal(mark('E5'),7);
 assert.equal(mark('D3'),5);
 assert.equal(mark('I6'),0);
 draw('lightning',{selected:'D3',review:preview(s,'lightning','D3')});
 assert.equal(mark('D3'),6);
});

test('Companion attack markers follow the available attack list even in movement mode',()=>{
 const {s,draw,mark}=fixture();
 const archer=s.allies[0];
 archer.at='C6';
 const attackTiles=Object.keys(targets(s,'art-archer'));
 assert.ok(attackTiles.includes('D3'));
 const moves=draw('move-archer',{attackTiles});
 assert.ok(!moves.D3);
 assert.equal(mark('D3'),5);
 assert.equal(mark(archer.at),4);
 assert.equal(mark('D6'),1);
 archer.acted=true;
 draw('move-archer',{attackTiles:Object.keys(targets(s,'art-archer'))});
 assert.equal(mark('D3'),0);
 s.foes.find(f=>f.at==='D3').hp=0;
 draw('move-archer',{attackTiles});
 assert.equal(mark('D3'),0);
});

test('A leap rises above the board and does not mark the skipped square as a step',()=>{
 const {s,draw,mark,path}=fixture();
 s.at='G1';
 draw('jump',{selected:'I1',review:preview(s,'jump','I1')});
 assert.equal(mark('G1'),4);
 assert.notEqual(mark('H1'),2);
 assert.equal(mark('I1'),3);
 const {position}=path.geometry.attributes;
 const heights=Array.from({length:path.geometry.drawRange.count},(_,i)=>position.getY(i));
 assert.ok(Math.max(...heights)-Math.min(...heights)>.5);
});
