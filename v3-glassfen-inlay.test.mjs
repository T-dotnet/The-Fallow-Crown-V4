import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from './dist/shrine/vendor/three.module.min.js';
import {freshCompany} from './dist/v2/acts/profile.mjs';

const previous=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {rules,cells,cell,board,iconEdition,journey}=await import('./dist/v2/edition.mjs');
const {inlay}=await import('./dist/v3/glassfen/inlay.mjs');
if(previous===undefined)delete globalThis.document;
else globalThis.document=previous;

function studio(){
 const art={hidden:new Group(),u:{sea:{value:.032},clockTime:{value:2.45},viewport:{value:{x:780}}},
  gl:{domElement:{clientWidth:390}}};
 const draw=inlay(art);
 const [grid,route]=art.hidden.children;
 return {art,draw,grid,route};
}
const fresh=()=>rules.start(freshCompany());
const play=(s,id,to)=>{
 const q=rules.apply(s,id,to);
 assert.ok(q.ok,q.reason);
 return q.state;
};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);

// UV is measured in the local square. It can identify the tile on a
// vertical face even when the point lies exactly on a shared boundary.
function sample(mesh){
 const {attributes:a,drawRange:{count}}=mesh.geometry;
 assert.ok(!(count%6)&&count<=a.position.count);
 for(const attr of Object.values(a))assert.ok(attr.array.subarray(0,count*attr.itemSize).every(Number.isFinite));
 const data=new Map(),v=a.position;
 for(let i=0;i<count;i+=6){
  const x=v.getX(i)-a.uv.getX(i)/2,z=v.getZ(i)-a.uv.getY(i)/2;
  const {id}=cells.find(c=>Math.abs(c.x-x)<1e-5&&Math.abs(c.z-z)<1e-5);
  const tuple=attr=>Array.from(attr.array.subarray(i*4,i*4+4));
  if(!data.has(id))data.set(id,{heights:new Set(),risers:0,...(a.course?{course:tuple(a.course)}:
    {marks:tuple(a.marks),sides:tuple(a.frontier),flags:a.marks.getY(i)})});
  const p=data.get(id);
  if(v.getY(i)!==v.getY(i+2))p.risers++;
  for(let j=i;j<i+6;j++)p.heights.add(v.getY(j));
 }
 return Object.fromEntries(data);
}

test('V3 · legal grid, cliff boundaries and overlapping attacks survive the route preview',()=>{
 assert.equal(iconEdition,true);
 assert.equal(journey,false);
 const s=fresh(),before=structuredClone(s),{grid,route,draw}=studio();
 assert.equal(s.units[0].ap,3);
 draw(s,'move','E5');
 const g=sample(grid),r=sample(route),legal=rules.targets(s,'move'),danger=rules.danger(s);
 assert.deepEqual(Object.keys(r),rules.path(s,'E5'));
 for(const {id,links} of cells){
  assert.equal(!!(g[id].flags&1),!!danger[id],id+' danger');
  assert.equal(!!(g[id].flags&2),legal.includes(id),id+' movement');
  assert.equal(!!g[id].marks[3],!!r[id],id+' path');
  if(legal.includes(id))assert.deepEqual(g[id].sides,[[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dz])=>{
   const p=board.near(id,dx,dz);
   return Number(!links.includes(p)||!legal.includes(p));
  }));
 }
 assert.equal(g.F6.marks[2],2);
 assert.deepEqual(r.E6.course,[1,0,0,-1]);
 assert.equal(r.C6.risers,1);
 assert.equal(r.E6.risers,1);
 assert.equal(g.E5.flags,3);
 assert.deepEqual(s,before);
});

test('V3 · all six flights climb and descend each actual stone tread',()=>{
 const {grid,route,draw}=studio();
 for(const [low,high] of board.stairs)for(const [from,to] of [[low,high],[high,low]]){
  const s=fresh(),hero=s.units[0],other=s.units.find(u=>[from,to].includes(u.at)&&u!==hero);
  if(other)other.at=hero.at;
  hero.at=from;
  assert.deepEqual(rules.path(s,to),[from,to]);
  draw(s,'move',to);
  for(const mesh of [grid,route]){
   const a=cell(low),b=cell(high),n=b.level-a.level===1?4:6;
   const strip=sample(mesh)[low];
   assert.equal(strip.risers,n,from+' → '+to);
   assert.equal(strip.heights.size,n+1);
   [...strip.heights].forEach((y,i)=>close(y,a.y+.049+i*(b.y-a.y)/n));
  }
 }
});

test('V3 · a fallen span disappears for walking, reappears for repairs, and conducts Storm below high water',()=>{
 const {art,grid,route,draw}=studio(),s=fresh();
 s.broken=['E6'];s.units[0].at='D6';
 draw(s,'move','E6');
 assert.equal(route.visible,false);
 assert.ok(!sample(grid).E6);
 draw(s,'repair','E6');
 const ghost=sample(grid).E6;
 assert.equal(ghost.flags&34,34);
 close([...ghost.heights][0],cell('E6').y+.049);
 const high={...s,tide:2,units:structuredClone(s.units)};
 high.units.find(u=>u.id==='mire').at='H6';
 art.u.sea.value=board.seaLevels[2];
 draw(high,'storm','E6');
 const current=sample(grid),event=rules.preview(high,'storm','E6').events[0];
 assert.ok(current.D6.flags&16,'Mara risks a shock');
 assert.ok(current.H6.flags&4,'enemy in the current');
 for(const {id} of cells)assert.equal(!!(current[id].flags&8),event.tiles.includes(id),id);
 for(const id of ['E6','F6','G6','F5'])close([...current[id].heights][0],art.u.sea.value+.049);
});

test('V3 · showing Frost at the end of a turn excludes the next fighter’s cleave',()=>{
 const {grid,draw}=studio(),s=play(fresh(),'move','F6');
 const before=structuredClone(s),q=rules.preview(s,'frost','E6');
 assert.ok(q.events.some(e=>e.kind==='cleave'));
 draw(s,'frost','E6');
 const g=sample(grid);
 for(const {id} of cells)assert.equal(!!(g[id].flags&8),q.events[0].tiles.includes(id),id);
 assert.equal(g.G6.flags&9,1);
 assert.deepEqual(s,before);
});

test('V3 · the Sentry’s hostile halo tracks real attack and AP eligibility',()=>{
 const {grid,draw}=studio();
 const ivo=play(play(fresh(),'guard'),'move','C7');
 assert.equal(ivo.active,'ivo');
 for(const mode of ['move','arts','strike','pin','ember']){
  draw(ivo,mode,'D3');
  assert.equal(sample(grid).D3.flags&4,4,mode);
 }
 const spent=play(ivo,'pin','D3');
 draw(spent,'move','D3');
 assert.equal(sample(grid).D3.flags&4,0);
});

test('V3 · clean frames, playback and results never retain a previous path or alter camera uniforms',()=>{
 const {art,grid,route,draw}=studio(),s=fresh();
 draw(s,'move','F6');
 const version=grid.geometry.attributes.position.version;
 assert.equal(grid.material.uniforms.resolution.value,2);
 assert.equal(grid.material.uniforms.clock,art.u.clockTime);
 assert.ok(grid.visible&&route.visible);
 for(const mesh of [grid,route]){
  assert.equal(mesh.material.depthTest,true);
  assert.equal(mesh.material.depthWrite,false);
  assert.equal(mesh.material.forceSinglePass,true);
 }
 draw(s,'move','F6',false,true);
 assert.ok(!grid.visible&&!route.visible);
 draw(s,'move','F6',true,false);
 assert.ok(!grid.visible&&!route.visible);
 art.u.viewport.value.x=390;
 draw(s,'move','F6');
 assert.equal(grid.material.uniforms.resolution.value,1);
 assert.ok(grid.visible&&route.visible);
 assert.equal(grid.geometry.attributes.position.version,version);
 draw(s,'move','K6');
 assert.equal(route.geometry.drawRange.count,0);
 assert.equal(route.visible,false);
 assert.equal(sample(grid).K6.flags&2,0);
 draw({...s,result:'win'},'move','F6');
 assert.ok(!grid.visible&&!route.visible);
 assert.equal(art.hidden.children.length,2);
});
