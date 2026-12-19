import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Box3,Vector3,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {MOSAIC} from './dist/shrine/forge.mjs';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

const wide={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
async function court(id,legacy=false){
 const map=board(id,legacy),u={};
 for(const key of ['horizon','flame','deepTint','shoalTint'])u[key]={value:new Vector3()};
 for(const key of ['climate','beacon','sea'])u[key]={value:0};
 const art={solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),u};
 const {root,update}=await buildLand(art,map);
 const get=name=>root.getObjectByName(name);
 const draw=(state={},clip=null,still=false,time=2.3,view=wide)=>{
  update(time,state,view,still,clip);
  root.updateMatrixWorld(true);
 };
 draw();
 return {map,root,get,draw,u};
}
const portrait='Feast of Rain · the public portrait',barge='Goldsmiths’ barge',hall='The eighteen houses';
const signal=(tile,fraction)=>({event:{kind:'ring',order:'beacon',to:tile},progress:fraction});

for(const legacy of [true,false])test('The courts rest above their own terraces on revision '+(legacy?1:2),async()=>{
 for(const [id,names] of [['feast',[portrait,barge,'Goldsmith’s table']],['witness',[hall,'Chancery of petitions']],
    ['courier',['Dovecote · B3','Dovecote · K3']]]){
  const {map,root,get,draw}=await court(id,legacy);
  for(const name of names)assert.ok(get(name).visible,name);
  const prop=get(names[0]);
  if(id!=='courier'){
   // The portrait and the council icon were formerly occluded by the
   // upper walkway when the playable terraces were rebuilt.
   const {surface,position}=prop.geometry.attributes;
   let lowest=Infinity;
   for(let i=0;i<position.count;i++)if(surface.getX(i)===MOSAIC)
    lowest=Math.min(lowest,position.getY(i));
   assert.ok(Number.isFinite(lowest)&&lowest>map.cell('G1').y,id+' icon must clear the crest');
  }
  for(const obj of root.children.filter(o=>names.includes(o.name)||o.name==='Eaves')){
   const {min,max}=new Box3().setFromObject(obj);
   assert.ok([...min.toArray(),...max.toArray()].every(Number.isFinite));
   for(const p of map.cells)assert.ok(
    p.x<min.x-.34||p.x>max.x+.34||p.z<min.z-.34||p.z>max.z+.34||p.y+.05>max.y,
    obj.name+' intersects '+p.id);
  }
  draw({},null,false,2,{...wide,yaw:Math.PI});
  assert.equal(prop.visible,false,id+' reverse');
  draw();
  assert.ok(prop.visible,id+' restore');
 }
});

test('The festival responds independently to the two gates and floats on the tide',async()=>{
 const {map,get,draw,u}=await court('feast');
 const left=get('Festival silk · -1'),right=get('Festival silk · 1'),ship=get(barge);
 const sail=get('Sun sail'),furled=sail.scale.y;
 draw({},signal(map.goals[0],.44));
 assert.ok(left.scale.x<1&&left.scale.x>.22);
 assert.equal(right.scale.x,1);
 assert.ok(sail.scale.y>furled);
 draw({bells:map.goals},null,true,1);
 assert.ok(left.scale.x<.23&&right.scale.x<.23&&sail.scale.y>.93);
 const y=ship.position.y,roll=ship.rotation.z;
 u.sea.value=.3;
 draw({bells:map.goals},null,true,391);
 assert.ok(Math.abs(ship.position.y-y-.3)<1e-6);
 assert.equal(ship.rotation.z,roll);
 draw();
 assert.equal(left.scale.x,1);
 assert.equal(sail.scale.y,furled);
});

test('The eighteen names light in banks of six, and the page can be scrubbed or skipped',async()=>{
 const {get,draw,map}=await court('witness');
 const names=[get('Names 1–6'),get('Names 7–12'),get('Names 13–18')];
 const page=get('A page of the rent ledger');
 const clip={event:{kind:'ring',order:'witness',signal:{readings:2}},progress:.45};
 draw({readings:1},clip);
 assert.ok(page.visible&&page.rotation.z>0&&page.rotation.z<Math.PI);
 const mid=page.rotation.z;
 assert.deepEqual(names.map(o=>o.visible),[true,true,false]);
 assert.ok(names[1].scale.y>0&&names[1].scale.y<1);
 draw({readings:3});
 assert.ok(names.every(o=>o.visible&&!page.visible));
 draw({readings:1},clip);
 assert.equal(page.rotation.z,mid);
 draw({readings:2},clip,true,11.1);
 assert.ok(!page.visible&&names[1].scale.y===1);
 draw({bells:map.controls,broken:[],ice:{},fire:{},tide:0},null,true);
 assert.ok(names.every(o=>o.visible)&&!page.visible);
 draw();
 assert.ok(names.every(o=>!o.visible));
});

test('The courier flies with the carrier, follows a handoff and perches again after delivery or undo',async()=>{
 const {get,root,draw,map}=await court('courier');
 const bird=get('Courier pigeon'),packets=root.children.filter(o=>o.name==='Sealed packet');
 const home=bird.position.clone();
 assert.deepEqual(packets.map(o=>o.visible),[true,false]);
 assert.ok(home.y>map.cell('B2').y);
 const s={bells:['B3'],carrier:'mara',units:[{id:'mara',at:'D3'}]};
 const relay={event:{kind:'ring',order:'relay',from:'D3',to:'I3'},progress:.16};
 draw(s,relay);
 const x=bird.position.x;
 assert.ok(x>home.x&&bird.position.y>home.y);
 relay.progress=.82;
 draw(s,relay);
 assert.ok(bird.position.x>x);
 assert.ok(packets.every(o=>!o.visible));
 draw({bells:map.goals},null,true,5);
 assert.deepEqual(packets.map(o=>o.visible),[false,true]);
 assert.ok(bird.position.x>3&&bird.position.y>map.cell('K1').y);
 const landed=bird.position.clone();
 draw({bells:map.goals},null,true,300);
 assert.deepEqual(bird.position,landed);
 draw();
 assert.deepEqual(bird.position,home);
});
