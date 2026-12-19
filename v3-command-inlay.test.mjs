import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from './dist/shrine/vendor/three.module.min.js';
import {inlay} from './dist/v3/command/inlay.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {board as capitalMap,ids as districts} from './dist/varda/maps.mjs';
import {rules as capitalRules} from './dist/varda/combat.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import * as choir from './dist/v2/board.mjs';
import * as choirPlay from './dist/v2/rules.mjs';

function* journeys(){
 yield [choir,choirPlay,{contextActions:['ring','repair']}];
 for(const id of campaignIds){
  const b=campaignBoard(id);
  yield [b,initiative(b.boss?bossRules(b):roadRules(b)),{contextActions:['beacon','channel','repair']},freshCompany()];
 }
 for(const id of districts){
  const b=capitalMap(id),profile=restoreCompany({job:'regent',roster:['torch','marshal'],party:['torch','marshal']},districts);
  yield [b,capitalRules(b,'2'),{contextActions:['beacon','relay','channel','repair'],varda:true},profile];
 }
 for(const id of [...ids,...villageIds,...finalIds]){
  const b=finalIds.includes(id)?finalBoard(id):board(id);
  yield [b,rules(b),{contextActions:['use'],lantern:true},{cleared:[...ids,...finalIds]}];
 }
}

function studio(b,game,region){
 const art={hidden:new Group(),u:{sea:{value:.032},clockTime:{value:2.45},viewport:{value:{x:780}}},
  gl:{domElement:{clientWidth:390}}};
 const draw=inlay(art,b,game,region),[grid,route]=art.hidden.children;
 return {art,draw,grid,route};
}

// The projected UV gives the parent square even at a vertical riser.
function sample(mesh,b){
 const {attributes:a,drawRange:{count}}=mesh.geometry;
 assert.ok(count%6===0&&count<=a.position.count);
 for(const [name,attr] of Object.entries(a))
  assert.ok(attr.array.subarray(0,count*attr.itemSize).every(Number.isFinite),b.id+' '+name);
 const tiles=new Map(),table=new Map(b.cells.map(c=>[[c.x,c.z].join(),c.id]));
 for(let i=0;i<count;i+=6){
  const pos=a.position,uv=a.uv;
  const x=pos.getX(i)-uv.getX(i)/2,z=pos.getZ(i)-uv.getY(i)/2;
  const p=table.get([Math.round(x*2)/2,Math.round(z*2)/2].join());
  assert.ok(p,b.id+' has an off-board face');
  const vec=attr=>Array.from(attr.array.subarray(i*4,i*4+4));
  if(!tiles.has(p))tiles.set(p,{heights:new Set(),...(a.course?{course:vec(a.course)}:
   {marks:vec(a.marks),sides:vec(a.frontier),flags:a.marks.getY(i)})});
  for(let j=i;j<i+6;j++)tiles.get(p).heights.add(pos.getY(j));
 }
 return tiles;
}

const roads=[...journeys()];
const setup=(id,select=()=>true)=>{
 const [b,r,f,p]=roads.find(([b,,region])=>b.id===id&&select(region));
 return {b,r,s:r.start(p),...studio(b,r,f)};
};

test('The campaign gate loads the new inlay exclusively on marked V3 pages',async t=>{
 const old=globalThis.document;
 t.after(()=>old?globalThis.document=old:delete globalThis.document);
 for(const [edition,campaign,n] of [['v2','true',1],['v3','false',1],['v3','true',2]]){
  globalThis.document={documentElement:{dataset:{edition,campaign}}};
  const {inlay}=await import('./dist/v2/glass.mjs?layout='+edition+campaign);
  const art={hidden:new Group(),u:{sea:{value:.032},clockTime:{value:0}}};
  inlay(art)(choirPlay.start(),'move','G8');
  assert.equal(art.hidden.children.length,n);
 }
});

test('All campaign surveys use their own walk, stair links, threats and current objectives',()=>{
 for(const [b,r,f,p] of roads){
  const {draw,grid,route}=studio(b,r,f),s=r.start(p),before=structuredClone(s);
  const danger=r.danger(s),legal=r.targets(s,'move'),to=legal.at(-1),start=s.units.find(u=>u.id===s.active).at;
  assert.ok(to,b.id);
  draw(s,'move',to);
  const g=sample(grid,b),path=sample(route,b);
  const expected=r.path(s,to);
  assert.deepEqual([...path.keys()],f.lantern?[start,...expected]:expected,b.id);
  const sites=r.objectiveTiles?.(s)||r.stations?.(s)||b.bells;
  for(const a of b.cells){
   const tile=g.get(a.id),name=(b.id||'Choir')+' '+a.id;
   if(s.broken.includes(a.id)){assert.ok(!tile,name);continue}
   assert.equal(!!(tile.flags&1),!!danger[a.id],name+' warning');
   assert.equal(!!(tile.flags&2),legal.includes(a.id),name+' movement');
   assert.equal(!!tile.marks[3],path.has(a.id),name+' ribbon');
   if(sites.includes(a.id))assert.ok(tile.marks[0]&4,name+' objective');
   if(legal.includes(a.id)){
    const edges=[[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dz])=>{
     const adj=a.links.find(key=>b.cell(key).x===a.x+dx&&b.cell(key).z===a.z+dz);
     return +!legal.includes(adj);
    });
    assert.deepEqual(tile.sides,edges,name+' cliff');
   }
  }
  for(const mesh of [grid,route]){
   assert.ok(mesh.visible&&mesh.material.forceSinglePass&&mesh.material.depthTest);
   assert.equal(mesh.material.depthWrite,false);
   assert.equal(mesh.material.uniforms.resolution.value,2);
  }
  draw(s,'move',start);
  assert.equal(route.visible,false);
  assert.equal(route.geometry.drawRange.count,0);
  assert.deepEqual(s,before,b.id);
 }
});

test('Lantern draws one step from the actor and separates projected damage from warning count',()=>{
 const {b,s,r,draw,grid,route}=setup('quarry');
 assert.deepEqual(r.path(s,'C9'),['C9']);
 draw(s,'move','C9');
 const g=sample(grid,b),path=sample(route,b);
 assert.deepEqual([...path.keys()],['C10','C9']);
 assert.deepEqual(path.get('C10').course,[0,0,0,-1]);
 assert.deepEqual(path.get('C9').course,[0,-1,0,0]);
 assert.equal(g.get('C9').flags&3,3);
 assert.equal(g.get('C9').marks[2],1);
 draw({...s,fire:{C9:2}},'move','C9');
 assert.equal(sample(grid,b).get('C9').marks[2],2);
 const hidden={...s,intents:[]};
 draw(hidden,'move','C9');
 const version=grid.geometry.attributes.position.version;
 draw({...hidden,intents:[]},'move','C9');
 assert.equal(grid.geometry.attributes.position.version,version);
 assert.equal(sample(grid,b).get('C9').marks[2],0);
 draw(s,'ember','C6');
 const blast=sample(grid,b);
 assert.equal(route.visible,false);
 const tiles=r.preview(s,'ember','C6').tiles;
 assert.ok(tiles.length>1);
 for(const [p,tile] of blast)assert.equal(!!(tile.flags&8),tiles.includes(p),p);
 assert.equal(blast.get('C6').flags&70,70);
});

test('Varda’s Hour points to both old and new squares without pretending to walk there',()=>{
 const {b,s,r,draw,grid,route}=setup('courier');
 const q=r.apply(s,'move','B6');
 assert.ok(q.ok);
 assert.ok(r.targets(q.state,'hour').includes('B6'));
 draw(q.state,'hour','B6');
 const g=sample(grid,b);
 assert.equal(g.get('B6').flags&10,10);
 assert.equal(g.get('B7').flags&10,8);
 assert.equal(route.visible,false);
});

test('Legal repairs, AP, action forecasts, high tide and a cleared frame use independent marks',()=>{
 const {b,s,r,art,draw,grid,route}=setup('ford');
 const before=structuredClone(s);
 draw(s,'frost','B3');
 const g=sample(grid,b),event=r.preview(s,'frost','B3').events[0];
 for(const [p,t] of g)assert.equal(!!(t.flags&8),event.tiles.includes(p),p);
 assert.equal(route.visible,false);
 assert.deepEqual(s,before);
 const hero=s.units[0],bridge=b.bridges[0];
 hero.at=b.cell(bridge).links[0];s.broken.push(bridge);
 draw(s,'move',bridge);
 assert.equal(route.visible,false);
 assert.ok(!sample(grid,b).has(bridge));
 art.u.sea.value=b.seaLevels[2];
 draw(s,'repair',bridge);
 const ghost=sample(grid,b).get(bridge);
 assert.equal(ghost.flags&34,34);
 assert.ok([...ghost.heights].every(y=>y>art.u.sea.value));
 const next={...s,units:s.units.map(u=>u===hero?{...u,ap:0}:u)};
 draw(next,'repair',bridge);
 assert.ok(!sample(grid,b).has(bridge));
 for(const [clip,clean,result] of [[true,false],[false,true],[false,false,'win']]){
  draw(before,'move','D6');
  assert.ok(grid.visible&&route.visible);
  draw({...before,result},'move','D6',clip,clean);
  assert.ok(!grid.visible&&!route.visible);
 }
});

test('The ledge joins keep the route over the Quarry ramps and the Choir steps',()=>{
 for(const [id,from,to] of [['quarry','J9','J8'],['quarry','I2','H2'],[undefined,'G5','G4']]){
  const {b,s,r,draw,grid,route}=setup(id);
  s.units[0].at=from;
  assert.ok(r.targets(s,'move').includes(to),from+' → '+to);
  draw(s,'move',to);
  const g=sample(grid,b),p=sample(route,b);
  assert.deepEqual([...p.keys()],[from,to]);
  if(id){
   const [low,high]=[from,to].sort((a,c)=>b.cell(a).y-b.cell(c).y);
   assert.equal(g.get(low).heights.size,2);
   assert.deepEqual(p.get(low).heights,g.get(low).heights);
   assert.equal(Math.max(...p.get(low).heights),Math.max(...p.get(high).heights));
  }else assert.equal(g.get('G4').heights.size,5);
 }
});
